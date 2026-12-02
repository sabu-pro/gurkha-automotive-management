import Link from 'next/link';
import { FileText, ArrowUpRight } from 'lucide-react';
import { formatDate } from '@/lib/validation';
import type { Job } from '@/lib/types';
export function PageHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p className="muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
export function Badge({ status }: { status: string }) {
  return <span className={`badge ${status.toLowerCase().replaceAll(' ', '-')}`}>{status}</span>;
}
export function Empty({
  title,
  description,
  href,
  label,
}: {
  title: string;
  description: string;
  href?: string;
  label?: string;
}) {
  return (
    <div className="empty">
      <FileText size={30} />
      <h3>{title}</h3>
      <p>{description}</p>
      {href && (
        <Link href={href} className="button primary">
          {label}
        </Link>
      )}
    </div>
  );
}
export function JobsTable({ jobs }: { jobs: Job[] }) {
  return jobs.length ? (
    <div className="table-scroll" role="region" aria-label="Job cards" tabIndex={0}>
      <table>
        <thead>
          <tr>
            <th>Job card</th>
            <th>Customer / vehicle</th>
            <th>Date in</th>
            <th className="numeric">Odometer</th>
            <th>Status</th>
            <th>
              <span className="sr-only">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((j) => (
            <tr key={j.id}>
              <td>
                <Link className="record-link" href={'/job-cards/' + j.id}>
                  {j.job_number}
                </Link>
              </td>
              <td>
                <strong>{j.customer_snapshot.full_name}</strong>
                <small>
                  {j.vehicle_snapshot.registration} · {j.vehicle_snapshot.make}{' '}
                  {j.vehicle_snapshot.model}
                </small>
              </td>
              <td>{formatDate(j.date_in)}</td>
              <td className="numeric">{j.odometer.toLocaleString()} km</td>
              <td>
                <Badge status={j.status} />
              </td>
              <td>
                <Link href={'/job-cards/' + j.id} aria-label={'Open ' + j.job_number}>
                  <ArrowUpRight size={17} />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  ) : (
    <Empty
      title="No service records yet"
      description="Your saved job cards will appear here."
      href="/job-cards/new"
      label="Create a job card"
    />
  );
}
export function Pagination({
  page,
  hasMore,
  base,
  params = {},
}: {
  page: number;
  hasMore: boolean;
  base: string;
  params?: Record<string, string>;
}) {
  const url = (n: number) => base + '?' + new URLSearchParams({ ...params, page: String(n) });
  return (
    <div className="pagination">
      <span>Page {page}</span>
      <div>
        {page > 1 && (
          <Link className="button secondary" href={url(page - 1)}>
            Previous
          </Link>
        )}
        {hasMore && (
          <Link className="button secondary" href={url(page + 1)}>
            Next
          </Link>
        )}
      </div>
    </div>
  );
}
