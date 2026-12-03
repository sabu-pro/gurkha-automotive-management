import { RecordActions } from '@/components/RecordActions';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { staff } from '@/lib/auth';
import { PageHeading, JobsTable } from '@/components/ui';
import { VehicleForm } from '@/components/RecordForms';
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
  const [v, j, c] = await Promise.all([
    client.from('vehicles').select('*,customers(full_name)').eq('id', id).single(),
    client
      .from('job_cards')
      .select('*')
      .eq('vehicle_id', id)
      .order('date_in', { ascending: false })
      .limit(10),
    query.edit === '1'
      ? client.from('customers').select('*').is('archived_at', null).order('full_name').limit(1000)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (v.error || !v.data) notFound();
  if (j.error || c.error) throw Error('Records unavailable');
  const vehicle = v.data;
  return (
    <>
      <PageHeading
        title={`${vehicle.registration} · ${vehicle.make} ${vehicle.model}`}
        description={`${vehicle.registration_state} registration · ${vehicle.year || 'Year not recorded'}`}
        action={
          !vehicle.archived_at && (
            <Link className="button primary" href={'/job-cards/new?vehicle=' + id}>
              Create job card
            </Link>
          )
        }
      />
      {query.saved && <p className="notice success">Vehicle saved successfully.</p>}
      {query.edit === '1' ? (
        <VehicleForm vehicle={vehicle} customers={c.data || []} />
      ) : (
        <section className="panel">
          <div className="panel-heading">
            <h2>Vehicle details</h2>
            <Link href="?edit=1">Edit vehicle</Link>
          </div>
          <dl className="detail-grid">
            <div>
              <dt>Current customer</dt>
              <dd>
                <Link href={'/customers/' + vehicle.customer_id}>
                  {vehicle.customers.full_name}
                </Link>
              </dd>
            </div>
            <div>
              <dt>VIN / chassis</dt>
              <dd>{vehicle.vin || '—'}</dd>
            </div>
            <div>
              <dt>Recorded odometer</dt>
              <dd>{vehicle.odometer.toLocaleString()} km</dd>
            </div>
            <div>
              <dt>Fuel level</dt>
              <dd>{vehicle.fuel_level || 'Not recorded'}</dd>
            </div>
          </dl>
        </section>
      )}
      <section className="panel">
        <div className="panel-heading">
          <h2>Service history</h2>
          <Link href={'/history?vehicle=' + id}>View full history</Link>
        </div>
        <JobsTable jobs={j.data as Job[]} />
      </section>
      {profile.role === 'admin' && (
        <RecordActions table="vehicles" id={id} archived={!!vehicle.archived_at} />
      )}
    </>
  );
}
