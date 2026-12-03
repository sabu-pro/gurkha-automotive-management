import Link from 'next/link';
import { Plus } from 'lucide-react';
import { staff } from '@/lib/auth';
import { GlobalSearch } from '@/components/GlobalSearch';
import { PageHeading, Empty, Pagination } from '@/components/ui';
export default async function Vehicles({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams,
    page = Math.max(1, Number(query.page) || 1),
    { client } = await staff();
  let request = client
    .from('vehicles')
    .select('*,customers(full_name)', { count: 'exact' })
    .order('registration')
    .range((page - 1) * 25, page * 25 - 1);
  if (query.archived !== '1') request = request.is('archived_at', null);
  const { data, error, count } = await request;
  if (error) throw Error('Vehicles unavailable');
  return (
    <>
      {query.deleted === '1' && (
        <p className="notice success" role="status">
          Record permanently deleted. Audit history retained.
        </p>
      )}
      <PageHeading
        title="Vehicles"
        description="Vehicle details, ownership and service records."
        action={
          <Link href="/vehicles/new" className="button primary">
            <Plus size={17} /> Add vehicle
          </Link>
        }
      />
      <GlobalSearch />
      <section className="panel">
        <div className="panel-heading">
          <h2>
            Vehicle register <span className="count">{count}</span>
          </h2>
          <Link href={query.archived === '1' ? '/vehicles' : '/vehicles?archived=1'}>
            {query.archived === '1' ? 'Active only' : 'Include archived'}
          </Link>
        </div>
        {data.length ? (
          <div className="table-scroll" role="region" aria-label="Records" tabIndex={0}>
            <table>
              <thead>
                <tr>
                  <th>Registration</th>
                  <th>Vehicle</th>
                  <th>Customer</th>
                  <th>Year</th>
                  <th>Odometer</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {data.map((v) => (
                  <tr key={v.id}>
                    <td>
                      <Link className="registration" href={'/vehicles/' + v.id}>
                        {v.registration}
                      </Link>
                      <small>
                        {v.registration_state}
                        {v.archived_at ? ' · Archived' : ''}
                      </small>
                    </td>
                    <td>
                      {v.make} {v.model}
                    </td>
                    <td>
                      <Link href={'/customers/' + v.customer_id}>{v.customers.full_name}</Link>
                    </td>
                    <td>{v.year || '—'}</td>
                    <td>{v.odometer.toLocaleString()} km</td>
                    <td>
                      {!v.archived_at && (
                        <Link className="text-link" href={'/job-cards/new?vehicle=' + v.id}>
                          New job card →
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            title="No vehicles registered"
            description="Link each vehicle to its customer to start a service history."
            href="/vehicles/new"
            label="Add vehicle"
          />
        )}
        <Pagination
          page={page}
          hasMore={(count || 0) > page * 25}
          base="/vehicles"
          params={{ archived: query.archived || '' }}
        />
      </section>
    </>
  );
}
