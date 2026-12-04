// Explicitly opt-in hosted synthetic verification. Never sends email or touches existing records.
import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import assert from 'node:assert/strict';
nextEnv.loadEnvConfig(process.cwd());
assert.equal(process.env.RUN_LIVE_TESTS, 'true');
assert.equal(process.env.NEXT_PUBLIC_SUPABASE_URL, 'https://pvpvgbxtgbowwjenuwmn.supabase.co');
const options = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  options,
);
const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  options,
);
const file = 'output/lifecycle-fixture.json';
const check = ({ data, error }) => {
  if (error) throw Error(error.message);
  return data;
};
const mode = process.argv[2];
mkdirSync('output', { recursive: true });
let f;
if (mode === 'setup') {
  const tag = 'LIFE' + randomBytes(3).toString('hex').toUpperCase();
  f = {
    tag,
    email: tag.toLowerCase() + '@example.test',
    password: randomBytes(32).toString('base64url'),
  };
  const user = check(
    await service.auth.admin.createUser({
      email: f.email,
      password: f.password,
      email_confirm: true,
    }),
  ).user;
  f.user = user.id;
  writeFileSync(file, JSON.stringify(f));
  check(
    await service
      .from('staff_profiles')
      .insert({ id: f.user, full_name: tag + ' Synthetic Admin', role: 'admin' }),
  );
  check(await client.auth.signInWithPassword(f));
  f.customer = check(
    await client
      .from('customers')
      .insert({
        full_name: tag + ' Synthetic Customer',
        phone: '0400000000',
        reminder_consent: false,
      })
      .select('id')
      .single(),
  ).id;
  writeFileSync(file, JSON.stringify(f));
  f.vehicle = check(
    await client
      .from('vehicles')
      .insert({
        customer_id: f.customer,
        registration: tag,
        registration_state: 'VIC',
        make: 'Synthetic',
        model: 'Fixture',
        odometer: 100,
      })
      .select('id')
      .single(),
  ).id;
  f.job = check(
    await client.rpc('save_job', {
      p_data: {
        request_id: crypto.randomUUID(),
        vehicle_id: f.vehicle,
        odometer: 100,
        fuel_level: '1/2',
        date_in: '2026-12-04',
        customer_request: 'Synthetic lifecycle verification',
        status: 'Pending',
      },
    }),
  );
  writeFileSync(file, JSON.stringify(f));
  console.log(
    JSON.stringify({ customer: f.customer, vehicle: f.vehicle, job: f.job, synthetic: true }),
  );
  process.exit(0);
}
f = JSON.parse(readFileSync(file, 'utf8'));
check(await client.auth.signInWithPassword({ email: f.email, password: f.password }));
async function manage(table, id, action) {
  const review = check(await client.rpc('record_dependencies', { p_table: table, p_id: id }));
  return client.rpc('manage_record', {
    p_table: table,
    p_id: id,
    p_action: action,
    p_reason: 'Synthetic lifecycle verification only',
    p_expected: review,
    p_dummy: action === 'delete',
  });
}
if (mode === 'verify') {
  const evidence = [];
  for (const [table, id] of [
    ['customers', f.customer],
    ['vehicles', f.vehicle],
    ['job_cards', f.job],
  ]) {
    for (const action of ['archive', 'restore']) {
      check(await manage(table, id, action));
      const all = check(await client.from(table).select('id,archived_at').eq('id', id));
      const active = check(
        await client.from(table).select('id,archived_at').eq('id', id).is('archived_at', null),
      );
      assert.equal(all.length, 1);
      assert.equal(active.length, action === 'archive' ? 0 : 1);
      evidence.push({
        table,
        action,
        activeCondition: 'archived_at IS NULL',
        active,
        includeArchivedCondition: 'no archive predicate',
        includeArchived: all,
      });
    }
  }
  const blocked = await manage('customers', f.customer, 'delete');
  assert.match(blocked.error?.message || '', /dependencies/);
  check(await service.from('staff_profiles').update({ role: 'staff' }).eq('id', f.user));
  try {
    assert.match(
      (await manage('customers', f.customer, 'archive')).error?.message || '',
      /administrator/,
    );
  } finally {
    check(await service.from('staff_profiles').update({ role: 'admin' }).eq('id', f.user));
  }
  writeFileSync('output/lifecycle-query-evidence.json', JSON.stringify(evidence, null, 2));
  console.log(JSON.stringify(evidence, null, 2));
}
if (mode === 'delete') {
  assert.equal(
    process.env.APPROVED_SYNTHETIC_DELETE,
    f.customer,
    'Exact fixture approval required',
  );
  for (const [table, id] of [
    ['job_cards', f.job],
    ['vehicles', f.vehicle],
    ['customers', f.customer],
  ]) {
    check(await manage(table, id, 'delete'));
    assert.deepEqual(check(await client.from(table).select('id').eq('id', id)), []);
    console.log(JSON.stringify({ table, id, active: [], includeArchived: [], deleted: true }));
  }
}
if (mode === 'disable') {
  check(await service.from('staff_profiles').update({ active: false }).eq('id', f.user));
  check(await service.auth.admin.updateUserById(f.user, { ban_duration: '876000h' }));
  console.log('Synthetic staff disabled and login banned.');
}
