import { beforeAll, afterAll, describe, it, expect } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { pg_trgm } from '@electric-sql/pglite/contrib/pg_trgm';
import { readFileSync } from 'node:fs';
const db = new PGlite({ extensions: { pg_trgm } });
const admin = '10000000-0000-4000-8000-000000000001',
  staff = '10000000-0000-4000-8000-000000000002',
  outsider = '10000000-0000-4000-8000-000000000003';
let customer: string, vehicle: string, job: string, reminder: string;
async function identity(id: string | null, role = 'authenticated') {
  await db.exec(
    `reset role;set role ${role};select set_config('request.jwt.claim.sub','${id || ''}',false);`,
  );
}
const jobData = (overrides: Record<string, unknown> = {}) => ({
  request_id: crypto.randomUUID(),
  vehicle_id: vehicle,
  odometer: 123456,
  fuel_level: '1/2',
  date_in: '2025-08-31',
  customer_request: 'Synthetic test service',
  technician_notes: 'Synthetic work completed',
  technician_name: 'Test technician',
  status: 'Completed',
  completed_date: '2025-08-31',
  ...overrides,
});
async function save(
  data: Record<string, unknown>,
  id: string | null = null,
  version: number | null = null,
  reason: string | null = null,
) {
  return (
    await db.query<{ id: string }>(
      'select public.save_job($1::jsonb,$2::uuid,$3::int,$4::text) id',
      [JSON.stringify(data), id, version, reason],
    )
  ).rows[0].id;
}
beforeAll(async () => {
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated,anon,service_role;grant execute on function auth.uid() to authenticated,anon,service_role;`,
  );
  await db.exec(
    readFileSync('supabase/migrations/20261202050421_gurkha_management_initial.sql', 'utf8'),
  );
  await db.exec(
    readFileSync(
      'supabase/migrations/20261202050607_gurkha_security_and_search_indexes.sql',
      'utf8',
    ),
  );
  await db.exec(readFileSync('supabase/migrations/20261203090000_record_lifecycle.sql', 'utf8'));
  await db.exec(
    `insert into auth.users values('${admin}'),('${staff}'),('${outsider}');insert into public.staff_profiles(id,full_name,role) values('${admin}','Test Admin','admin'),('${staff}','Test Staff','staff');`,
  );
});
afterAll(() => db.close());
describe.sequential('PostgreSQL schema, RLS and workflows', () => {
  it('denies anonymous reads and mutations', async () => {
    await identity(null, 'anon');
    await expect(db.query('select * from public.customers')).rejects.toThrow();
    await expect(
      db.query('select public.save_job($1::jsonb)', [JSON.stringify(jobData())]),
    ).rejects.toThrow();
  });
  it('denies non-staff and privilege escalation', async () => {
    await identity(outsider);
    expect((await db.query('select * from public.customers')).rows).toHaveLength(0);
    await expect(
      db.query(
        `insert into public.staff_profiles(id,full_name,role) values('${outsider}','Intruder','admin')`,
      ),
    ).rejects.toThrow();
    await expect(
      db.query('select public.save_job($1::jsonb)', [JSON.stringify(jobData())]),
    ).rejects.toThrow('Staff access required');
  });
  it('allows staff customer and vehicle creation with consent timestamp', async () => {
    await identity(staff);
    customer = (
      await db.query<{ id: string }>(
        `insert into public.customers(full_name,phone,email,reminder_consent) values('Fictional Ã‰lodie Oâ€™Connor','+61 412 345 678','synthetic@example.test',true) returning id`,
      )
    ).rows[0].id;
    vehicle = (
      await db.query<{ id: string }>(
        `insert into public.vehicles(customer_id,registration,make,model,vin) values($1,'ABC 123','Toyota','Corolla','OLD123') returning id`,
        [customer],
      )
    ).rows[0].id;
    const c = (
      await db.query<{ consent_at: string; phone_normalised: string }>(
        'select * from public.customers where id=$1',
        [customer],
      )
    ).rows[0];
    expect(c.consent_at).toBeTruthy();
    expect(c.phone_normalised).toBe('0412345678');
  });
  it('rejects duplicate registration and hard deletion', async () => {
    await expect(
      db.query(
        `insert into public.vehicles(customer_id,registration,make,model) values($1,'abc123','Toyota','Other')`,
        [customer],
      ),
    ).rejects.toThrow();
    await expect(
      db.query('delete from public.customers where id=$1', [customer]),
    ).rejects.toThrow();
  });
  it('searches phone, registration, partial name and VIN', async () => {
    for (const q of ['0412345', 'abc123', 'Ã‰lodie', 'OLD123'])
      expect(
        (await db.query('select * from public.search_records($1)', [q])).rows.length,
      ).toBeGreaterThan(0);
  });
  it('completes atomically and clamps six calendar months', async () => {
    const data = jobData();
    job = await save(data);
    expect(await save(data)).toBe(job);
    const j = (
      await db.query<{ next_service_date: string; job_number: string }>(
        'select * from public.job_cards where id=$1',
        [job],
      )
    ).rows[0];
    expect(new Date(j.next_service_date).toISOString().slice(0, 10)).toBe('2026-02-28');
    expect(j.job_number).toMatch(/^GA-\d{4}-\d{6}$/);
    const reminders = (
      await db.query<{ id: string }>(
        'select * from public.service_reminders where job_card_id=$1',
        [job],
      )
    ).rows;
    expect(reminders).toHaveLength(1);
    reminder = reminders[0].id;
  });
  it('preserves snapshots after profile changes', async () => {
    await db.query(`update public.customers set full_name='Changed current profile' where id=$1`, [
      customer,
    ]);
    await db.query(`update public.vehicles set registration='NEW123' where id=$1`, [vehicle]);
    const row = (
      await db.query<{
        customer_snapshot: { full_name: string };
        vehicle_snapshot: { registration: string };
      }>('select customer_snapshot,vehicle_snapshot from public.job_cards where id=$1', [job])
    ).rows[0];
    expect(row.customer_snapshot.full_name).toContain('Ã‰lodie');
    expect(row.vehicle_snapshot.registration).toBe('ABC 123');
  });
  it('prevents staff edits to completed records and direct mutations', async () => {
    await expect(save(jobData(), job, 1)).rejects.toThrow('administrator');
    await expect(
      db.query(`update public.job_cards set technician_notes='bad' where id=$1`, [job]),
    ).rejects.toThrow();
  });
  it('allows audited admin correction but rejects stale updates', async () => {
    await identity(admin);
    await save(
      jobData({ technician_notes: 'Corrected test notes' }),
      job,
      1,
      'Correcting fictional test notes',
    );
    await expect(save(jobData(), job, 1, 'Correcting fictional test notes')).rejects.toThrow(
      'Reload',
    );
    expect(
      (
        await db.query(
          'select * from public.audit_logs where entity_id=$1 and reason is not null',
          [job],
        )
      ).rows,
    ).toHaveLength(1);
    await identity(staff);
  });
  it('supersedes older reminders on newer completion', async () => {
    await save(jobData({ date_in: '2025-09-01', completed_date: '2025-09-01' }));
    expect(
      (
        await db.query<{ status: string }>(
          'select status from public.service_reminders where id=$1',
          [reminder],
        )
      ).rows[0].status,
    ).toBe('Superseded');
  });
  it('does not replace a newer reminder with historical backfill', async () => {
    await save(jobData({ date_in: '2024-01-01', completed_date: '2024-01-01' }));
    expect(
      (await db.query(`select * from public.service_reminders where status='Pending'`)).rows,
    ).toHaveLength(1);
  });
  it('claim leases prevent concurrent duplicate acquisition', async () => {
    await identity(null, 'service_role');
    const a = await db.query<{ id: string; lease_token: string }>(
        'select * from public.claim_reminders(10)',
      ),
      b = await db.query('select * from public.claim_reminders(10)');
    expect(a.rows).toHaveLength(1);
    expect(b.rows).toHaveLength(0);
    reminder = a.rows[0].id;
    const token = a.rows[0].lease_token;
    const payload = { to: ['synthetic@example.test'], text: 'frozen' };
    const first = await db.query<{ payload: unknown }>(
      'select public.prepare_delivery($1,$2,$3::jsonb,$4) payload',
      [reminder, token, JSON.stringify(payload), 'test'],
    );
    expect(first.rows[0].payload).toEqual(payload);
    const second = await db.query<{ payload: unknown }>(
      'select public.prepare_delivery($1,$2,$3::jsonb,$4) payload',
      [reminder, token, JSON.stringify({ text: 'changed' }), 'test'],
    );
    expect(second.rows[0].payload).toEqual(payload);
    await db.query('select public.finish_delivery($1,$2,$3)', [reminder, token, 'provider-test']);
    expect(
      (
        await db.query<{ status: string }>(
          'select status from public.service_reminders where id=$1',
          [reminder],
        )
      ).rows[0].status,
    ).toBe('Sent');
  });
  it('withdrawal cancels unsent reminders and prevents claims', async () => {
    await identity(staff);
    await save(jobData({ date_in: '2025-10-01', completed_date: '2025-10-01' }));
    await db.query('update public.customers set reminder_consent=false where id=$1', [customer]);
    expect(
      (await db.query(`select * from public.service_reminders where status='Pending'`)).rows,
    ).toHaveLength(0);
    await identity(null, 'service_role');
    expect((await db.query('select * from public.claim_reminders(10)')).rows).toHaveLength(0);
  });
  it('denies worker APIs to staff', async () => {
    await identity(staff);
    await expect(db.query('select * from public.claim_reminders(10)')).rejects.toThrow();
    await expect(
      db.query('select public.set_staff_access($1,$2,$3)', [staff, 'admin', true]),
    ).rejects.toThrow();
  });
  it('rolls back invalid completion without a partial visit or reminder', async () => {
    const before = await db.query<{ count: number }>(
      'select count(*)::int count from public.job_cards',
    );
    await expect(save(jobData({ technician_name: '' }))).rejects.toThrow();
    expect(
      (await db.query<{ count: number }>('select count(*)::int count from public.job_cards'))
        .rows[0].count,
    ).toBe(before.rows[0].count);
  });
  it('saves pending visits, enforces versioning, and creates reminders only on completion', async () => {
    const input = jobData({
      status: 'Pending',
      completed_date: '',
      technician_name: '',
      technician_notes: '',
    });
    const id = await save(input);
    expect(
      (await db.query('select * from public.service_reminders where job_card_id=$1', [id])).rows,
    ).toHaveLength(0);
    await save({ ...input, status: 'In Progress' }, id, 1);
    await expect(save(input, id, 1)).rejects.toThrow('Reload');
  });
  it('reschedules and cancels only eligible reminders', async () => {
    await db.query('update public.customers set reminder_consent=true where id=$1', [customer]);
    const id = await save(jobData({ date_in: '2025-11-01', completed_date: '2025-11-01' }));
    reminder = (
      await db.query<{ id: string }>(
        'select id from public.service_reminders where job_card_id=$1',
        [id],
      )
    ).rows[0].id;
    await db.query(`select public.manage_reminder($1,'reschedule',current_date+1)`, [reminder]);
    await expect(
      db.query(`select public.manage_reminder($1,'reschedule',date '2000-01-01')`, [reminder]),
    ).rejects.toThrow();
    await db.query(`select public.manage_reminder($1,'cancel')`, [reminder]);
    await expect(
      db.query(`select public.manage_reminder($1,'retry')`, [reminder]),
    ).rejects.toThrow();
  });
  it('recovers abandoned leases within the safe window and refuses expired uncertain sends', async () => {
    await save(jobData({ date_in: '2025-12-01', completed_date: '2025-12-01' }));
    await identity(null, 'service_role');
    const first = (
      await db.query<{ id: string; lease_token: string }>(
        'select * from public.claim_reminders(10)',
      )
    ).rows[0];
    expect(first).toBeTruthy();
    await db.query(
      `update public.service_reminders set last_attempt_at=now()-interval '20 minutes' where id=$1`,
      [first.id],
    );
    const retry = (
      await db.query<{ id: string; lease_token: string }>(
        'select * from public.claim_reminders(10)',
      )
    ).rows[0];
    expect(retry.id).toBe(first.id);
    expect(retry.lease_token).not.toBe(first.lease_token);
    await db.query(
      `update public.service_reminders set first_attempt_at=now()-interval '25 hours' where id=$1`,
      [first.id],
    );
    expect((await db.query('select * from public.claim_reminders(10)')).rows).toHaveLength(0);
    const final = (
      await db.query<{ status: string; retry_safe: boolean }>(
        'select status,retry_safe from public.service_reminders where id=$1',
        [first.id],
      )
    ).rows[0];
    expect(final).toEqual({ status: 'Failed', retry_safe: false });
    await identity(staff);
    await expect(
      db.query(`select public.manage_reminder($1,'retry')`, [first.id]),
    ).rejects.toThrow();
  });
  it('requires admin and a fresh dependency review for record lifecycle actions', async () => {
    await identity(admin);
    const review = (
      await db.query<{ d: unknown }>('select public.record_dependencies($1,$2) d', [
        'customers',
        customer,
      ])
    ).rows[0].d;
    await identity(staff);
    await expect(
      db.query(
        "select public.manage_record('customers',$1,'archive','Synthetic lifecycle test',$2,false)",
        [customer, JSON.stringify(review)],
      ),
    ).rejects.toThrow('administrator');
    await expect(
      db.query('update public.customers set archived_at=now() where id=$1', [customer]),
    ).rejects.toThrow();
    await identity(admin);
    await expect(
      db.query(
        "select public.manage_record('customers',$1,'archive','Synthetic lifecycle test','{}',false)",
        [customer],
      ),
    ).rejects.toThrow('Dependencies changed');
    await db.query(
      "select public.manage_record('customers',$1,'archive','Synthetic lifecycle test',$2,false)",
      [customer, JSON.stringify(review)],
    );
    expect(
      (
        await db.query<{ archived_at: string }>(
          'select archived_at from public.customers where id=$1',
          [customer],
        )
      ).rows[0].archived_at,
    ).toBeTruthy();
    const next = (
      await db.query<{ d: unknown }>("select public.record_dependencies('customers',$1) d", [
        customer,
      ])
    ).rows[0].d;
    await db.query(
      "select public.manage_record('customers',$1,'restore','Synthetic restore test',$2,false)",
      [customer, JSON.stringify(next)],
    );
    expect(
      (
        await db.query<{ archived_at: string | null }>(
          'select archived_at from public.customers where id=$1',
          [customer],
        )
      ).rows[0].archived_at,
    ).toBeNull();
    await expect(
      db.query(
        "select public.manage_record('customers',$1,'delete','Synthetic deletion test',$2,true)",
        [customer, JSON.stringify(next)],
      ),
    ).rejects.toThrow('dependencies');
  });
  it('deletes only reviewed accidental leaves and retains an audit trail', async () => {
    await identity(admin);
    const id = (
      await db.query<{ id: string }>(
        "insert into public.customers(full_name,phone) values('Synthetic accidental record','0400000000') returning id",
      )
    ).rows[0].id;
    const review = (
      await db.query<{ d: unknown }>("select public.record_dependencies('customers',$1) d", [id])
    ).rows[0].d;
    await expect(
      db.query(
        "select public.manage_record('customers',$1,'delete','Synthetic cleanup test',$2,false)",
        [id, JSON.stringify(review)],
      ),
    ).rejects.toThrow('dummy');
    await db.query(
      "select public.manage_record('customers',$1,'delete','Synthetic cleanup test',$2,true)",
      [id, JSON.stringify(review)],
    );
    expect((await db.query('select id from public.customers where id=$1', [id])).rows).toHaveLength(
      0,
    );
    expect(
      (
        await db.query("select id from public.audit_logs where entity_id=$1 and action='DELETE'", [
          id,
        ])
      ).rows,
    ).toHaveLength(1);
  });
  it('protects completed jobs and delivery history from permanent deletion', async () => {
    await identity(admin);
    const attempted = (
      await db.query<{ id: string }>(
        'select id from public.service_reminders where attempts>0 limit 1',
      )
    ).rows[0].id;
    for (const [table, id] of [
      ['job_cards', job],
      ['service_reminders', attempted],
    ]) {
      const review = (
        await db.query<{ d: unknown }>('select public.record_dependencies($1,$2) d', [table, id])
      ).rows[0].d;
      await expect(
        db.query(
          "select public.manage_record($1,$2,'delete','Synthetic protection test',$3,true)",
          [table, id, JSON.stringify(review)],
        ),
      ).rejects.toThrow();
    }
  });
  it('archives and restores completed history without editing snapshots or reviving reminders', async () => {
    await identity(admin);
    const before = (
      await db.query<{ customer_snapshot: unknown }>(
        'select customer_snapshot from public.job_cards where id=$1',
        [job],
      )
    ).rows[0];
    for (const action of ['archive', 'restore']) {
      const review = (
        await db.query<{ d: unknown }>("select public.record_dependencies('job_cards',$1) d", [job])
      ).rows[0].d;
      await db.query(
        "select public.manage_record('job_cards',$1,$2,'Synthetic history lifecycle',$3,false)",
        [job, action, JSON.stringify(review)],
      );
      if (action === 'archive') {
        await expect(
          db.query("select public.save_job($1,$2,2,'Synthetic archived edit')", [
            JSON.stringify(jobData()),
            job,
          ]),
        ).rejects.toThrow();
      }
    }
    expect(
      (
        await db.query<{ customer_snapshot: unknown }>(
          'select customer_snapshot from public.job_cards where id=$1',
          [job],
        )
      ).rows[0],
    ).toEqual(before);
    expect(
      (
        await db.query(
          "select id from public.service_reminders where job_card_id=$1 and status in ('Pending','Processing')",
          [job],
        )
      ).rows,
    ).toHaveLength(0);
  });
  it('allows service maintenance of generated customer columns and restricts telemetry writes', async () => {
    await identity(null, 'service_role');
    await db.query('update public.customers set archived_at=now() where id=$1', [customer]);
    await db.query(
      "insert into public.reminder_scheduler_state(id,last_started_at,outcome) values('reminders',now(),'Disabled')",
    );
    await identity(staff);
    expect((await db.query('select * from public.reminder_scheduler_state')).rows).toHaveLength(1);
    await expect(
      db.query("update public.reminder_scheduler_state set outcome='Succeeded'"),
    ).rejects.toThrow();
  });
  it('revokes staff access immediately when inactive', async () => {
    await identity(admin);
    await db.query('select public.set_staff_access($1,$2,$3)', [staff, 'staff', false]);
    await identity(staff);
    expect((await db.query('select * from public.customers')).rows).toHaveLength(0);
    await expect(save(jobData())).rejects.toThrow('Staff access required');
    await expect(
      db.query("select public.record_dependencies('customers',$1)", [customer]),
    ).rejects.toThrow('Staff access required');
    expect((await db.query('select * from public.reminder_scheduler_state')).rows).toHaveLength(0);
  });
});
