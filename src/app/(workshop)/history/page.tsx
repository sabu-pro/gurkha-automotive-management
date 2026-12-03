import { staff } from '@/lib/auth';
import { PageHeading, JobsTable, Pagination } from '@/components/ui';
import { z } from 'zod';
import type { Job } from '@/lib/types';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const p = await searchParams,
    page = Math.max(1, Number(p.page) || 1),
    { client } = await staff();
  let request = client
    .from('job_cards')
    .select('*', { count: 'exact' })
    .order('date_in', { ascending: false })
    .order('created_at', { ascending: false })
    .range((page - 1) * 25, page * 25 - 1);
  if (p.archived !== '1') request = request.is('archived_at', null);
  if (z.uuid().safeParse(p.vehicle).success) request = request.eq('vehicle_id', p.vehicle);
  if (z.uuid().safeParse(p.customer).success) request = request.eq('customer_id', p.customer);
  if (['Pending', 'In Progress', 'Completed'].includes(p.status))
    request = request.eq('status', p.status as Job['status']);
  if (/^\d{4}-\d{2}-\d{2}$/.test(p.from || '')) request = request.gte('date_in', p.from);
  if (/^\d{4}-\d{2}-\d{2}$/.test(p.to || '')) request = request.lte('date_in', p.to);
  const q = p.q?.replace(/[^\p{L}\p{N} @+\-]/gu, '').slice(0, 100);
  if (q)
    request = request.or(
      `job_number.ilike.%${q}%,customer_snapshot->>full_name.ilike.%${q}%,vehicle_snapshot->>registration.ilike.%${q}%`,
    );
  const { data, error, count } = await request;
  if (error) throw Error('History unavailable');
  return (
    <>
      {p.deleted === '1' && (
        <p className="notice success" role="status">
          Record permanently deleted. Audit history retained.
        </p>
      )}
      <PageHeading
        title="Service history"
        description="A permanent record of every visit to your workshop."
      />
      <form className="filter-bar">
        <label className="checkbox">
          <input type="checkbox" name="archived" value="1" defaultChecked={p.archived === '1'} />
          Include archived
        </label>
        <input
          name="q"
          aria-label="Search service records"
          placeholder="Name, registration or job card"
          defaultValue={p.q}
        />
        <select name="status" aria-label="Job status" defaultValue={p.status || ''}>
          <option value="">All statuses</option>
          {['Pending', 'In Progress', 'Completed'].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label>
          From
          <input name="from" type="date" defaultValue={p.from} />
        </label>
        <label>
          To
          <input name="to" type="date" defaultValue={p.to} />
        </label>
        {p.vehicle && <input type="hidden" name="vehicle" value={p.vehicle} />}
        {p.customer && <input type="hidden" name="customer" value={p.customer} />}
        <button className="button primary">Filter records</button>
      </form>
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Service records <span className="count">{count}</span>
          </h2>
          <span className="muted">Newest first</span>
        </div>
        <JobsTable jobs={data as Job[]} />
        <Pagination base="/history" page={page} hasMore={(count || 0) > page * 25} params={p} />
      </section>
    </>
  );
}
