import { emailReadiness } from '@/lib/email/readiness';
import { RecordActions } from '@/components/RecordActions';
import { staff } from '@/lib/auth';
import { PageHeading, Badge, Empty, Pagination } from '@/components/ui';
import { ReminderControls } from '@/components/ReminderControls';
import { formatDate } from '@/lib/validation';
import type { Reminder } from '@/lib/types';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const readiness = emailReadiness();
  const p = await searchParams,
    page = Math.max(1, Number(p.page) || 1),
    { client, profile } = await staff();
  const heartbeat = await client
    .from('reminder_scheduler_state')
    .select('*')
    .eq('id', 'reminders')
    .maybeSingle();
  let query = client
    .from('service_reminders')
    .select('*,customers!inner(*),vehicles!inner(*)', { count: 'exact' })
    .order('scheduled_date', { ascending: false })
    .range((page - 1) * 25, page * 25 - 1);
  if (p.archived !== '1') query = query.is('archived_at', null);
  if (['Pending', 'Processing', 'Sent', 'Failed', 'Cancelled', 'Superseded'].includes(p.status))
    query = query.eq('status', p.status);
  if (p.q) {
    const { data, error } = await client.rpc('search_records', { p_query: p.q.slice(0, 100) });
    if (error) throw Error('Search unavailable');
    const ids = [
      ...new Set((data || []).map((x: { customer_id: string }) => x.customer_id)),
    ] as string[];
    query = query.in('customer_id', ids.length ? ids : ['00000000-0000-0000-0000-000000000000']);
  }
  const { data, error, count } = await query;
  if (error) throw Error('Reminders unavailable');
  return (
    <>
      {p.deleted === '1' && (
        <p className="notice success" role="status">
          Record permanently deleted. Audit history retained.
        </p>
      )}
      <PageHeading
        title="Email reminders"
        description="Keep customers on track for their next service."
      />
      <p className="notice">
        {process.env.EMAIL_DELIVERY_ENABLED === 'true'
          ? process.env.EMAIL_TEST_MODE !== 'false'
            ? 'Test mode: emails are redirected to the configured test recipient.'
            : 'Customer delivery is enabled. Only eligible, consented reminders are sent.'
          : 'Delivery is disabled. Reminders can be scheduled and reviewed; no emails will be sent.'}
      </p>
      {readiness.missing.length > 0 && (
        <p className="notice">
          Email configuration incomplete: {readiness.missing.join(', ')}. Delivery must remain
          disabled until resolved.
        </p>
      )}
      <p className="notice">
        Scheduler: Netlify checks every 15 minutes. Email processing runs 9am–5pm Melbourne time;
        outside those hours it records a health check only.{' '}
        {!readiness.enabled && 'Processing is paused while delivery is disabled.'}
      </p>
      <p className="notice">
        {heartbeat.error || !heartbeat.data
          ? 'No scheduler execution recorded. Deployment and scheduler verification are required.'
          : `Last worker contact: ${new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(heartbeat.data.last_started_at))} Melbourne — ${heartbeat.data.outcome}. Sent: ${heartbeat.data.sent}; failed: ${heartbeat.data.failed}. This records endpoint execution, including manual checks.`}
      </p>
      <form className="filter-bar">
        <label className="checkbox">
          <input type="checkbox" name="archived" value="1" defaultChecked={p.archived === '1'} />
          Include archived
        </label>
        <input
          name="q"
          aria-label="Search reminders"
          placeholder="Customer or registration"
          defaultValue={p.q}
        />
        <select name="status" aria-label="Reminder status" defaultValue={p.status || ''}>
          <option value="">All statuses</option>
          {['Pending', 'Processing', 'Sent', 'Failed', 'Cancelled', 'Superseded'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <button className="button primary">Filter reminders</button>
      </form>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Reminder schedule <span className="count">{count}</span>
          </h2>
        </div>
        {data.length ? (
          <div className="table-scroll" role="region" aria-label="Records" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Customer / vehicle</th>
                  <th>Scheduled</th>
                  <th>Status</th>
                  <th>Delivery details</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {(data as Reminder[]).map((r) => (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.customers.full_name}</strong>
                      <small>
                        {r.vehicles.registration} · {r.vehicles.make} {r.vehicles.model}
                      </small>
                    </td>
                    <td>{formatDate(r.scheduled_date)}</td>
                    <td>
                      <Badge status={r.status} />
                      {r.delivery_mode && <small>{r.delivery_mode}</small>}
                    </td>
                    <td>
                      <small>
                        {r.attempts} attempt(s){r.sent_at && ' · ' + formatDate(r.sent_at)}
                      </small>
                      {r.provider_message_id && <small>Provider ID: {r.provider_message_id}</small>}
                      {r.last_error && <small className="error-text">{r.last_error}</small>}
                    </td>
                    <td>
                      <ReminderControls reminder={r} />
                      {profile.role === 'admin' && (
                        <RecordActions
                          table="service_reminders"
                          id={r.id}
                          archived={!!r.archived_at}
                        />
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No reminders to show"
            description="Completing a service schedules the next reminder six months later."
          />
        )}
        <Pagination base="/reminders" page={page} hasMore={(count || 0) > page * 25} params={p} />
      </section>
    </>
  );
}
