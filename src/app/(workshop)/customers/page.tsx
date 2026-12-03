import Link from 'next/link';
import { Plus } from 'lucide-react';
import { staff } from '@/lib/auth';
import { GlobalSearch } from '@/components/GlobalSearch';
import { PageHeading, Empty, Pagination, Badge } from '@/components/ui';
import { formatDate } from '@/lib/validation';
export default async function Customers({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams,
    page = Math.max(1, Number(query.page) || 1),
    { client } = await staff();
  let request = client
    .from('customers')
    .select('*', { count: 'exact' })
    .order('full_name')
    .range((page - 1) * 25, page * 25 - 1);
  if (query.archived !== '1') request = request.is('archived_at', null);
  const { data, error, count } = await request;
  if (error) throw Error('Customers unavailable');
  return (
    <>
      {query.deleted === '1' && (
        <p className="notice success" role="status">
          Record permanently deleted. Audit history retained.
        </p>
      )}
      <PageHeading
        title="Customers"
        description="Contact details, vehicles and reminder consent."
        action={
          <Link href="/customers/new" className="button primary">
            <Plus size={17} /> Add customer
          </Link>
        }
      />
      <GlobalSearch />
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Customer directory <span className="count">{count}</span>
          </h2>
          <Link href={query.archived === '1' ? '/customers' : '/customers?archived=1'}>
            {query.archived === '1' ? 'Active only' : 'Include archived'}
          </Link>
        </div>
        {data.length ? (
          <div className="table-scroll" role="region" aria-label="Records" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Reminders</th>
                  <th>Added</th>
                </tr>
              </thead>
              <tbody>
                {data.map((c) => (
                  <tr key={c.id}>
                    <td>
                      <Link className="record-link" href={'/customers/' + c.id}>
                        {c.full_name}
                      </Link>
                      {c.archived_at && <small>Archived</small>}
                    </td>
                    <td>{c.phone}</td>
                    <td>{c.email || '—'}</td>
                    <td>
                      <Badge status={c.reminder_consent ? 'Consented' : 'No consent'} />
                    </td>
                    <td>{formatDate(c.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="Start with your first customer"
            description="Add their contact details, then register their vehicle."
            href="/customers/new"
            label="Add customer"
          />
        )}
        <Pagination
          page={page}
          hasMore={(count || 0) > page * 25}
          base="/customers"
          params={{ archived: query.archived || '' }}
        />
      </section>
    </>
  );
}
