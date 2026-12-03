import { RecordActions } from '@/components/RecordActions';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { z } from 'zod';
import { staff } from '@/lib/auth';
import { PageHeading, Badge } from '@/components/ui';
import { JobForm } from '@/components/JobForm';
import { JobCardPdfActions } from '@/components/job-cards/JobCardPdfActions';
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
  const { data, error } = await client.from('job_cards').select('*').eq('id', id).single();
  if (error || !data) notFound();
  const job = data as Job,
    canEdit = job.status !== 'Completed' || profile.role === 'admin';
  return (
    <>
      <PageHeading
        eyebrow="Job card"
        title={job.job_number}
        description={`${job.vehicle_snapshot.registration} · ${job.vehicle_snapshot.make} ${job.vehicle_snapshot.model}`}
        action={<Badge status={job.status} />}
      />
      {query.edit === '1' && canEdit ? (
        <JobForm job={job} customers={[]} vehicles={[]} admin={profile.role === 'admin'} />
      ) : (
        <>
          {query.saved && (
            <p className="notice success" role="status">
              Job card saved successfully.
            </p>
          )}
          <div className="job-toolbar">
            <JobCardPdfActions id={id} number={job.job_number} />
            {canEdit && (
              <Link className="button secondary" href="?edit=1">
                {job.status === 'Completed' ? 'Audited correction' : 'Edit job card'}
              </Link>
            )}
          </div>
          <section className="panel form-panel">
            <div className="section-title">
              <span>01</span>
              <h2>Customer details</h2>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>Name</dt>
                <dd>{job.customer_snapshot.full_name}</dd>
              </div>
              <div>
                <dt>Phone</dt>
                <dd>{job.customer_snapshot.phone}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{job.customer_snapshot.email || '—'}</dd>
              </div>
              <div>
                <dt>Address</dt>
                <dd>{job.customer_snapshot.address || '—'}</dd>
              </div>
            </dl>
          </section>
          <section className="panel form-panel">
            <div className="section-title">
              <span>02</span>
              <h2>Vehicle details</h2>
            </div>
            <dl className="detail-grid">
              {[
                ['Registration', job.vehicle_snapshot.registration],
                ['Make / model', job.vehicle_snapshot.make + ' ' + job.vehicle_snapshot.model],
                ['Year', job.vehicle_snapshot.year || '—'],
                ['VIN / chassis', job.vehicle_snapshot.vin || '—'],
                ['Odometer', job.odometer.toLocaleString() + ' km'],
                ['Fuel level', job.fuel_level || '—'],
                ['Date in', formatDate(job.date_in)],
              ].map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="panel form-panel">
            <div className="section-title">
              <span>03</span>
              <h2>Customer request / reported faults</h2>
            </div>
            <p className="pre-wrap">{job.customer_request}</p>
          </section>
          <section className="panel form-panel">
            <div className="section-title">
              <span>04</span>
              <h2>Job done / technician notes</h2>
            </div>
            <p className="pre-wrap">
              {job.technician_notes || 'No technician notes recorded yet.'}
            </p>
          </section>
          <section className="panel form-panel">
            <div className="section-title">
              <span>05</span>
              <h2>Job completion</h2>
            </div>
            <dl className="detail-grid">
              <div>
                <dt>Technician</dt>
                <dd>{job.technician_name || '—'}</dd>
              </div>
              <div>
                <dt>Date completed</dt>
                <dd>{formatDate(job.completed_date)}</dd>
              </div>
              <div>
                <dt>Next service reminder</dt>
                <dd>{formatDate(job.next_service_date)}</dd>
              </div>
            </dl>
          </section>
          <p className="muted">
            These details are saved historical snapshots for this visit.{' '}
            <Link href={'/history?vehicle=' + job.vehicle_id}>View complete vehicle history →</Link>
          </p>
        </>
      )}
      {profile.role === 'admin' && (
        <RecordActions table="job_cards" id={id} archived={!!data.archived_at} />
      )}
    </>
  );
}
