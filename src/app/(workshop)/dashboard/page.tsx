import Link from 'next/link';
import { Users, Car, ClipboardList, CalendarClock, Plus, ArrowUpRight } from 'lucide-react';
import { staff } from '@/lib/auth';
import { today, formatDate } from '@/lib/validation';
import { PageHeading, JobsTable, Badge, Empty } from '@/components/ui';
import { GlobalSearch } from '@/components/GlobalSearch';
import type { Job, Reminder } from '@/lib/types';
export default async function Dashboard() {
  const { client, profile } = await staff();
  const results = await Promise.all([
    client.from('customers').select('id', { count: 'exact', head: true }).is('archived_at', null),
    client.from('vehicles').select('id', { count: 'exact', head: true }).is('archived_at', null),
    client.from('job_cards').select('id', { count: 'exact', head: true }),
    client
      .from('service_reminders')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'Pending'),
    client.from('job_cards').select('*').order('created_at', { ascending: false }).limit(6),
    client
      .from('job_cards')
      .select('*')
      .in('status', ['Pending', 'In Progress'])
      .order('date_in')
      .limit(5),
    client
      .from('service_reminders')
      .select('*,customers(*),vehicles(*)')
      .eq('status', 'Pending')
      .order('scheduled_date')
      .limit(4),
  ]);
  if (results.some((r) => r.error)) throw Error('Dashboard unavailable');
  const cards = [
    ['Customers', results[0].count, Users, 'Active customer records'],
    ['Vehicles', results[1].count, Car, 'Registered with your workshop'],
    ['Service records', results[2].count, ClipboardList, 'Every visit, safely recorded'],
    ['Upcoming reminders', results[3].count, CalendarClock, 'Pending scheduled emails'],
  ] as const;
  return (
    <>
      <PageHeading
        eyebrow={formatDate(today()).toUpperCase()}
        title={`Welcome back, ${profile.full_name.split(' ')[0]}`}
        description="Here’s what’s happening in your workshop."
        action={
          <Link className="button primary" href="/job-cards/new">
            <Plus size={17} /> Create job card
          </Link>
        }
      />
      <GlobalSearch />
      <div className="stats-grid">
        {cards.map(([label, count, Icon, detail]) => (
          <div className="stat-card" key={label}>
            <div>
              <span>{label}</span>
              <Icon size={19} />
            </div>
            <strong>{count || 0}</strong>
            <small>{detail}</small>
          </div>
        ))}
      </div>
      <div className="quick-actions">
        <span>QUICK ACTIONS</span>
        <Link href="/customers/new">
          <Users size={17} /> Add customer <Plus size={15} />
        </Link>
        <Link href="/vehicles/new">
          <Car size={17} /> Add vehicle <Plus size={15} />
        </Link>
        <Link href="/customers">
          <ArrowUpRight size={17} /> Find a customer
        </Link>
      </div>
      <section className="panel">
        <div className="panel-heading">
          <div>
            <h2>Recent job cards</h2>
            <p>Your latest service records</p>
          </div>
          <Link href="/history">
            View all records <ArrowUpRight size={15} />
          </Link>
        </div>
        <JobsTable jobs={results[4].data as Job[]} />
      </section>
      <div className="two-columns">
        <section className="panel">
          <div className="panel-heading">
            <h2>On the workshop floor</h2>
            <span className="muted">Open jobs</span>
          </div>
          {results[5].data?.length ? (
            <div className="compact-list">
              {(results[5].data as Job[]).map((j) => (
                <Link href={'/job-cards/' + j.id} key={j.id}>
                  <span className="vehicle-mark">
                    <Car size={20} />
                  </span>
                  <div>
                    <strong>
                      {j.vehicle_snapshot.registration} · {j.vehicle_snapshot.make}
                    </strong>
                    <small>
                      {j.job_number} · {j.customer_snapshot.full_name}
                    </small>
                  </div>
                  <Badge status={j.status} />
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              title="All caught up"
              description="Pending and in-progress jobs will appear here."
            />
          )}
        </section>
        <section className="panel">
          <div className="panel-heading">
            <h2>Next service reminders</h2>
            <Link href="/reminders">
              View all <ArrowUpRight size={15} />
            </Link>
          </div>
          {results[6].data?.length ? (
            <div className="compact-list">
              {(results[6].data as Reminder[]).map((r) => (
                <Link href="/reminders" key={r.id}>
                  <span className="vehicle-mark">
                    <CalendarClock size={20} />
                  </span>
                  <div>
                    <strong>{r.customers.full_name}</strong>
                    <small>
                      {r.vehicles.registration} · {r.vehicles.make} {r.vehicles.model}
                    </small>
                  </div>
                  <span className="date-label">{formatDate(r.scheduled_date)}</span>
                </Link>
              ))}
            </div>
          ) : (
            <Empty
              title="No reminders scheduled"
              description="Completing a service creates a six-month reminder."
            />
          )}
        </section>
      </div>
    </>
  );
}
