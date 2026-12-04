// Explicit owner authorisation required: creates/archives synthetic fixtures and sends one test email.
import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { randomBytes } from 'node:crypto';
import { spawn, spawnSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
nextEnv.loadEnvConfig(process.cwd());
const recipient = process.argv[2];
if (
  !recipient ||
  process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://pvpvgbxtgbowwjenuwmn.supabase.co'
)
  throw Error('Explicit recipient and correct project required');
const service = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
const session = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false } },
);
const tag = 'MAILQA' + randomBytes(3).toString('hex').toUpperCase(),
  password = randomBytes(32).toString('base64url');
let user, customer, vehicle, job, server, result;
function check(result, stage) {
  if (result.error) throw Error(stage + ' failed');
  return result.data;
}
try {
  user = check(
    await service.auth.admin.createUser({
      email: tag.toLowerCase() + '@example.test',
      password,
      email_confirm: true,
    }),
    'Test account',
  ).user;
  check(
    await service
      .from('staff_profiles')
      .insert({ id: user.id, full_name: tag + ' Synthetic staff', role: 'staff' }),
    'Test membership',
  );
  check(await session.auth.signInWithPassword({ email: user.email, password }), 'Test login');
  customer = check(
    await session
      .from('customers')
      .insert({
        full_name: tag + ' Fictional Customer',
        phone: '0400000000',
        email: 'fictional@example.test',
        reminder_consent: true,
      })
      .select('id')
      .single(),
    'Test customer',
  );
  vehicle = check(
    await session
      .from('vehicles')
      .insert({
        customer_id: customer.id,
        registration: tag,
        make: 'Toyota',
        model: 'Synthetic Test Vehicle',
        odometer: 12345,
      })
      .select('id')
      .single(),
    'Test vehicle',
  );
  job = check(
    await session.rpc('save_job', {
      p_data: {
        request_id: crypto.randomUUID(),
        vehicle_id: vehicle.id,
        odometer: 12345,
        fuel_level: '1/2',
        date_in: '2026-05-31',
        customer_request: 'Authorised synthetic reminder delivery test',
        technician_notes: 'No real service performed.',
        technician_name: 'Test technician',
        status: 'Completed',
        completed_date: '2026-05-31',
      },
    }),
    'Test job completion',
  );
  const due = check(
    await service
      .from('service_reminders')
      .select('id,job_card_id,scheduled_date')
      .in('status', ['Pending', 'Failed', 'Processing']),
    'Due queue inspection',
  );
  if (due.length !== 1 || due[0].job_card_id !== job)
    throw Error('Refusing test: queue contains other pending or retryable reminders');
  if (due[0].scheduled_date !== '2026-11-30') throw Error('Six-calendar-month scheduling failed');
  server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'dev', '--port', '3011'], {
    env: {
      ...process.env,
      EMAIL_DELIVERY_ENABLED: 'true',
      EMAIL_TEST_MODE: 'true',
      EMAIL_TEST_RECIPIENT: recipient,
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
    },
    stdio: 'ignore',
    windowsHide: true,
  });
  let ready = false;
  for (let i = 0; i < 45; i++) {
    try {
      const response = await fetch('http://localhost:3011/login');
      if (response.ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 1000));
  }
  if (!ready) throw Error('Local test endpoint did not start');
  const headers = { Authorization: 'Bearer ' + process.env.CRON_SECRET };
  const first = await fetch('http://localhost:3011/api/cron/reminders', {
    method: 'POST',
    headers,
  });
  const stats = await first.json();
  const record = check(
    await service
      .from('service_reminders')
      .select('status,provider_message_id,last_error,attempts')
      .eq('job_card_id', job)
      .single(),
    'Delivery state',
  );
  if (!first.ok || record.status !== 'Sent')
    throw Error(
      'Controlled email test did not succeed: ' +
        (record.last_error || 'Review configuration and provider dashboard'),
    );
  const repeat = await fetch('http://localhost:3011/api/cron/reminders', {
    method: 'POST',
    headers,
  });
  const repeated = await repeat.json();
  if (repeated.sent !== 0) throw Error('Duplicate-run check failed');
  const provider = await new Resend(process.env.RESEND_API_KEY).emails.get(
    record.provider_message_id,
  );
  result = {
    synthetic: true,
    recipient,
    providerAccepted: true,
    providerEvent: provider.error
      ? 'Unavailable with restricted sending key'
      : provider.data?.last_event,
    duplicateRunSent: repeated.sent,
    attempts: record.attempts,
    completedDate: '2026-05-31',
    scheduledDate: due[0].scheduled_date,
    execution: 'local worker with explicitly supplied production configuration',
    queue: stats,
    cleanup: 'pending',
    timestamp: new Date().toISOString(),
  };
  mkdirSync('output', { recursive: true });
  writeFileSync('output/email-test-result.json', JSON.stringify(result, null, 2));
} finally {
  if (server?.pid) {
    if (process.platform === 'win32')
      spawnSync('taskkill', ['/PID', String(server.pid), '/T', '/F'], {
        stdio: 'ignore',
        windowsHide: true,
      });
    else server.kill();
  }
  const cleanupErrors = [];
  async function cleanup(task, label) {
    try {
      const r = await task();
      if (r.error) cleanupErrors.push(label);
    } catch {
      cleanupErrors.push(label);
    }
  }
  if (vehicle)
    await cleanup(
      () =>
        service
          .from('vehicles')
          .update({ archived_at: new Date().toISOString() })
          .eq('id', vehicle.id),
      'archive vehicle',
    );
  if (customer)
    await cleanup(
      () =>
        service
          .from('customers')
          .update({ archived_at: new Date().toISOString(), reminder_consent: false })
          .eq('id', customer.id),
      'archive customer',
    );
  if (job)
    await cleanup(
      () =>
        service.from('job_cards').update({ archived_at: new Date().toISOString() }).eq('id', job),
      'archive job',
    );
  if (job)
    await cleanup(
      () =>
        service
          .from('service_reminders')
          .update({ archived_at: new Date().toISOString() })
          .eq('job_card_id', job),
      'archive reminder',
    );
  if (user) {
    await cleanup(
      () => service.from('staff_profiles').update({ active: false }).eq('id', user.id),
      'disable staff',
    );
    await cleanup(
      () => service.auth.admin.updateUserById(user.id, { ban_duration: '876000h' }),
      'disable login',
    );
  }
  if (result) {
    result.cleanup = cleanupErrors.length
      ? 'Incomplete: ' + cleanupErrors.join(', ')
      : 'Synthetic records archived; login disabled; delivery and audit history retained';
    writeFileSync('output/email-test-result.json', JSON.stringify(result, null, 2));
    console.log(JSON.stringify({ ...result, recipient: '[authorised test recipient]' }));
  }
  if (cleanupErrors.length)
    throw Error('Synthetic cleanup incomplete: ' + cleanupErrors.join(', '));
}
