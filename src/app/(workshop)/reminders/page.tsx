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
  const p = await searchParams,
    page = Math.max(1, Number(p.page) || 1),
    { client } = await staff();
  let query = client
    .from('service_reminders')
    .select('*,customers!inner(*),vehicles!inner(*)', { count: 'exact' })
    .order('scheduled_date', { ascending: false })
    .range((page - 1) * 25, page * 25 - 1);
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
      <form className="filter-bar">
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
                      {r.last_error && <small className="error-text">{r.last_error}</small>}
                    </td>
                    <td>
                      <ReminderControls reminder={r} />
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
