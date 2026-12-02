'use client';
import { useActionState, useCallback, useState } from 'react';
import Link from 'next/link';
import { CustomerLookup } from '@/components/CustomerLookup';
import { saveJob } from '@/app/(workshop)/actions';
import { Feedback, Field, FuelSelect } from '@/components/RecordForms';
import { today } from '@/lib/validation';
import type { Customer, Vehicle, Job } from '@/lib/types';
export function JobForm({
  customers: initialCustomers,
  vehicles: initialVehicles,
  selectedVehicle,
  newRequestId,
  job,
  admin = false,
}: {
  customers: Customer[];
  vehicles: Vehicle[];
  selectedVehicle?: string;
  newRequestId?: string;
  job?: Job;
  admin?: boolean;
}) {
  const [customers, setCustomers] = useState(initialCustomers),
    [vehicles, setVehicles] = useState(initialVehicles);
  const [vehicleId, setVehicleId] = useState(job?.vehicle_id || selectedVehicle || ''),
    [customerId, setCustomerId] = useState(
      job?.customer_id || initialVehicles.find((v) => v.id === selectedVehicle)?.customer_id || '',
    );
  const [status, setStatus] = useState(job?.status || 'Pending'),
    [requestId] = useState(() => job?.request_id || newRequestId || ''),
    [refreshError, setRefreshError] = useState('');
  const [state, action, pending] = useActionState(saveJob, {});
  const receiveOptions = useCallback((data: { customers: Customer[]; vehicles: Vehicle[] }) => {
    setCustomers(data.customers);
    setVehicles(data.vehicles);
  }, []);
  const customer = job?.customer_snapshot || customers.find((c) => c.id === customerId),
    vehicle = job?.vehicle_snapshot || vehicles.find((v) => v.id === vehicleId);
  async function refresh() {
    try {
      const r = await fetch('/api/job-options' + (customerId ? '?customer=' + customerId : ''), {
        cache: 'no-store',
      });
      if (!r.ok) throw Error();
      const data = await r.json();
      setCustomers(data.customers);
      setVehicles(data.vehicles);
      setRefreshError('');
    } catch {
      setRefreshError('Unable to refresh records. Please try again.');
    }
  }
  return (
    <form action={action} className="job-form stack">
      <input type="hidden" name="id" value={job?.id || ''} />
      <input type="hidden" name="version" value={job?.version || ''} />
      <input type="hidden" name="request_id" value={requestId} />
      <input type="hidden" name="vehicle_id" value={vehicleId} />
      <section className="panel form-panel">
        <div className="section-title">
          <span>01</span>
          <h2>Customer details</h2>
        </div>
        {!job && (
          <>
            <CustomerLookup onResults={receiveOptions} customerId={customerId} />
            <Field label="Select customer" name="customer">
              <select
                value={customerId}
                onChange={(e) => {
                  setCustomerId(e.target.value);
                  setVehicleId('');
                }}
                required
              >
                <option value="">Choose an existing customer</option>
                {customers.map((c) => (
                  <option value={c.id} key={c.id}>
                    {c.full_name} · {c.phone}
                  </option>
                ))}
              </select>
            </Field>
            <div className="inline-actions form-hint">
              <Link href="/customers/new" target="_blank">
                + Add customer in a new tab
              </Link>
              <button type="button" className="text-button" onClick={refresh}>
                Refresh customer / vehicle list
              </button>
            </div>
            {refreshError && <p className="notice error">{refreshError}</p>}
          </>
        )}
        {customer && (
          <dl className="detail-grid snapshot">
            <div>
              <dt>Name</dt>
              <dd>{customer.full_name}</dd>
            </div>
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
          </dl>
        )}
      </section>
      <section className="panel form-panel">
        <div className="section-title">
          <span>02</span>
          <h2>Vehicle details</h2>
        </div>
        {!job && (
          <>
            <Field label="Select vehicle" name="vehicle">
              <select
                required
                value={vehicleId}
                onChange={(e) => setVehicleId(e.target.value)}
                disabled={!customerId}
              >
                <option value="">Choose this customer’s vehicle</option>
                {vehicles
                  .filter((v) => v.customer_id === customerId)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.registration} · {v.make} {v.model}
                    </option>
                  ))}
              </select>
            </Field>
            <div className="form-hint">
              <Link href={'/vehicles/new?customer=' + customerId} target="_blank">
                + Add vehicle in a new tab
              </Link>
            </div>
          </>
        )}
        {vehicle && (
          <dl className="detail-grid snapshot">
            <div>
              <dt>Registration</dt>
              <dd>{vehicle.registration}</dd>
            </div>
            <div>
              <dt>Make / model</dt>
              <dd>
                {vehicle.make} {vehicle.model}
              </dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>{vehicle.year || '—'}</dd>
            </div>
            <div>
              <dt>VIN / chassis</dt>
              <dd>{vehicle.vin || '—'}</dd>
            </div>
          </dl>
        )}
        <div className="form-grid three">
          <Field
            key={vehicleId}
            label="Service odometer (km)"
            name="odometer"
            type="number"
            required
            value={job?.odometer ?? vehicle?.odometer ?? 0}
          />
          <Field label="Fuel level" name="fuel_level">
            <FuelSelect key={vehicleId} value={job?.fuel_level ?? vehicle?.fuel_level} />
          </Field>
          <Field
            label="Date in"
            name="date_in"
            type="date"
            value={job?.date_in || today()}
            required
          />
        </div>
      </section>
      <section className="panel form-panel">
        <div className="section-title">
          <span>03</span>
          <h2>Customer request / reported faults</h2>
        </div>
        <label>
          Requested work and reported issues
          <textarea
            name="customer_request"
            required
            maxLength={20000}
            rows={5}
            defaultValue={job?.customer_request}
            placeholder="Record the customer’s request, reported faults and any instructions…"
          />
        </label>
      </section>
      <section className="panel form-panel">
        <div className="section-title">
          <span>04</span>
          <h2>Job done / technician notes</h2>
        </div>
        <label>
          Work performed and findings
          <textarea
            name="technician_notes"
            rows={7}
            maxLength={40000}
            defaultValue={job?.technician_notes}
            required={status === 'Completed'}
            placeholder="Work completed, inspection findings and recommendations…"
          />
        </label>
      </section>
      <section className="panel form-panel">
        <div className="section-title">
          <span>05</span>
          <h2>Job completion</h2>
        </div>
        <div className="form-grid three">
          <Field
            label="Technician name"
            name="technician_name"
            value={job?.technician_name}
            required={status === 'Completed'}
            maxLength={150}
          />
          <Field label="Job status" name="status">
            <select
              name="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Job['status'])}
            >
              {['Pending', 'In Progress', 'Completed']
                .filter((s) => job?.status !== 'Completed' || s === 'Completed')
                .map((s) => (
                  <option key={s}>{s}</option>
                ))}
            </select>
          </Field>
          <Field
            label="Date completed"
            name="completed_date"
            type="date"
            value={job?.completed_date}
            required={status === 'Completed'}
          />
        </div>
        {status === 'Completed' && (
          <p className="notice">
            Completion saves this visit and schedules the next service reminder six calendar months
            later. Delivery requires active customer consent. Completed records are locked against
            routine editing.
          </p>
        )}
        {job?.status === 'Completed' && admin && (
          <label>
            Reason for correction (required, at least 10 characters)
            <textarea name="reason" minLength={10} required rows={3} />
          </label>
        )}
      </section>
      <Feedback state={state} />
      <div className="form-footer sticky-footer">
        <p className="muted">Save before previewing or printing your job card.</p>
        <button className="button primary" disabled={pending || !vehicleId}>
          {pending
            ? 'Saving…'
            : status === 'Completed'
              ? 'Complete and save service'
              : 'Save job card'}
        </button>
      </div>
    </form>
  );
}
