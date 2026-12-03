import { RecordActions } from '@/components/RecordActions';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { staff } from '@/lib/auth';
import { PageHeading, JobsTable, Badge } from '@/components/ui';
import { CustomerForm } from '@/components/RecordForms';
import { formatDate } from '@/lib/validation';
import type { Job } from '@/lib/types';
export default async function Page({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string>>;
}) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const query = await searchParams,
    { client, profile } = await staff();
  const [c, v, j] = await Promise.all([
    client.from('customers').select('*').eq('id', id).single(),
    client.from('vehicles').select('*').eq('customer_id', id),
    client
      .from('job_cards')
      .select('*')
      .eq('customer_id', id)
      .order('date_in', { ascending: false })
      .limit(10),
  ]);
  if (c.error || !c.data) notFound();
  if (v.error || j.error) throw Error('Records unavailable');
  const customer = c.data;
  return (
    <>
      <PageHeading
        title={customer.full_name}
        description={`Customer record · ${customer.id.slice(0, 8).toUpperCase()}`}
        action={
          <Link className="button primary" href={'/vehicles/new?customer=' + id}>
            Add vehicle
          </Link>
        }
      />
      {query.saved && <p className="notice success">Customer saved successfully.</p>}
      {query.edit === '1' ? (
        <CustomerForm customer={customer} />
      ) : (
        <section className="panel detail-panel">
          <div className="panel-heading">
            <h2>Contact details</h2>
            <Link href={'?edit=1'}>Edit details</Link>
          </div>
          <dl className="detail-grid">
            <div>
              <dt>Phone</dt>
              <dd>{customer.phone}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{customer.email || '—'}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{customer.address || '—'}</dd>
            </div>
            <div>
              <dt>Date of birth</dt>
              <dd>{formatDate(customer.date_of_birth)}</dd>
            </div>
            <div>
              <dt>Service reminders</dt>
              <dd>
                <Badge status={customer.reminder_consent ? 'Consented' : 'No consent'} />
              </dd>
            </div>
            <div>
              <dt>Consent last changed</dt>
              <dd>{formatDate(customer.consent_at)}</dd>
            </div>
          </dl>
        </section>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Registered vehicles</h2>
        </div>
        <div className="compact-list">
          {v.data.map((vehicle) => (
            <Link key={vehicle.id} href={'/vehicles/' + vehicle.id}>
              <div>
                <strong>
                  {vehicle.registration} · {vehicle.make} {vehicle.model}
                </strong>
                <small>
                  {vehicle.year || 'Year not recorded'}
                  {vehicle.archived_at ? ' · Archived' : ''}
                </small>
              </div>
              <span>View vehicle →</span>
            </Link>
          ))}
          {!v.data.length && <p className="muted">No vehicles registered yet.</p>}
        </div>
      </section>
      <section className="panel">
        <div className="panel-heading">
          <h2>Recent service history</h2>
          <Link href={'/history?customer=' + id}>View full history</Link>
        </div>
        <JobsTable jobs={j.data as Job[]} />
      </section>
      {profile.role === 'admin' && (
        <RecordActions table="customers" id={id} archived={!!customer.archived_at} />
      )}
    </>
  );
}
