'use client';
import { useActionState, useEffect, useRef, useState, useCallback } from 'react';
import { CustomerLookup } from '@/components/CustomerLookup';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { saveCustomer, saveVehicle, archiveRecord, type FormState } from '@/app/(workshop)/actions';
import type { Customer, Vehicle } from '@/lib/types';
export function Feedback({ state }: { state: FormState }) {
  return (
    <>
      {state.error && (
        <p className="notice error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="notice success" role="status">
          {state.success}
        </p>
      )}
    </>
  );
}
export function Field({
  label,
  name,
  value,
  type = 'text',
  required = false,
  maxLength,
  children,
}: {
  label: string;
  name: string;
  value?: string | number | null;
  type?: string;
  required?: boolean;
  maxLength?: number;
  children?: React.ReactNode;
}) {
  return (
    <label>
      {label}
      {children || (
        <input
          name={name}
          type={type}
          defaultValue={value ?? ''}
          required={required}
          maxLength={maxLength}
          min={type === 'number' ? 0 : undefined}
        />
      )}
    </label>
  );
}
export function CustomerForm({ customer }: { customer?: Customer }) {
  const [state, action, pending] = useActionState(saveCustomer, {}),
    router = useRouter();
  const done = useRef(false);
  useEffect(() => {
    if (state.id && !customer && !done.current) {
      done.current = true;
      router.push('/customers/' + state.id + '?saved=1');
    }
  }, [state.id, customer, router]);
  return (
    <form action={action} className="panel form-panel stack">
      <input type="hidden" name="id" value={customer?.id || ''} />
      <div className="section-title">
        <span>01</span>
        <h2>Customer information</h2>
      </div>
      <div className="form-grid">
        <Field
          label="Full name"
          name="full_name"
          value={customer?.full_name}
          required
          maxLength={150}
        />
        <Field label="Phone number" name="phone" value={customer?.phone} required maxLength={40} />
        <Field label="Email address" name="email" type="email" value={customer?.email} />
        <Field
          label="Date of birth · optional"
          name="date_of_birth"
          type="date"
          value={customer?.date_of_birth}
        />
        <div className="full-width">
          <Field
            label="Address · optional"
            name="address"
            value={customer?.address}
            maxLength={500}
          />
        </div>
      </div>
      <div className="consent-box">
        <label className="checkbox">
          <input
            type="checkbox"
            name="reminder_consent"
            defaultChecked={customer?.reminder_consent}
          />{' '}
          Customer has agreed to receive service reminder emails
        </label>
        <p>Record consent only after the customer agrees. They can opt out at any time.</p>
      </div>
      <Feedback state={state} />
      {state.duplicates && (
        <div className="notice">
          <strong>Review possible matches</strong>
          {state.duplicates.map((c) => (
            <p key={c.id}>
              <Link href={'/customers/' + c.id} target="_blank">
                {c.full_name} ↗
              </Link>
            </p>
          ))}
          <label className="checkbox">
            <input type="checkbox" name="duplicate_ack" /> I reviewed these records; this is a
            separate customer.
          </label>
        </div>
      )}
      <div className="form-footer">
        <Link
          className="button secondary"
          href={customer ? '/customers/' + customer.id : '/customers'}
        >
          Cancel
        </Link>
        <button className="button primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save customer'}
        </button>
      </div>
    </form>
  );
}
export function VehicleForm({
  vehicle,
  customers,
  customerId,
}: {
  vehicle?: Vehicle;
  customers: Customer[];
  customerId?: string;
}) {
  const [state, action, pending] = useActionState(saveVehicle, {}),
    router = useRouter(),
    done = useRef(false);
  const [options, setOptions] = useState(customers);
  const receiveCustomers = useCallback(
    (data: { customers: Customer[] }) => setOptions(data.customers),
    [],
  );
  useEffect(() => {
    if (state.id && !vehicle && !done.current) {
      done.current = true;
      router.push('/vehicles/' + state.id + '?saved=1');
    }
  }, [state.id, vehicle, router]);
  return (
    <form action={action} className="panel form-panel stack">
      <input type="hidden" name="id" value={vehicle?.id || ''} />
      <div className="section-title">
        <span>01</span>
        <h2>Vehicle information</h2>
      </div>
      <CustomerLookup
        onResults={receiveCustomers}
        customerId={vehicle?.customer_id || customerId}
      />
      <Field label="Registered customer" name="customer_id">
        <select name="customer_id" required defaultValue={vehicle?.customer_id || customerId || ''}>
          <option value="">Select a customer</option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.full_name} · {c.phone}
            </option>
          ))}
        </select>
      </Field>
      <div className="form-grid">
        <Field
          label="Registration"
          name="registration"
          value={vehicle?.registration}
          required
          maxLength={15}
        />
        <Field label="Registration state" name="registration_state">
          <select name="registration_state" defaultValue={vehicle?.registration_state || 'VIC'}>
            {['VIC', 'NSW', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </Field>
        <Field label="Make" name="make" value={vehicle?.make} required maxLength={80} />
        <Field label="Model" name="model" value={vehicle?.model} required maxLength={80} />
        <Field
          label="Manufacturing year · optional"
          name="year"
          type="number"
          value={vehicle?.year}
        />
        <Field
          label="VIN / chassis number · optional"
          name="vin"
          value={vehicle?.vin}
          maxLength={40}
        />
        <Field
          label="Recorded odometer (km)"
          name="odometer"
          type="number"
          value={vehicle?.odometer || 0}
          required
        />
        <Field label="Fuel level · optional" name="fuel_level">
          <FuelSelect value={vehicle?.fuel_level} />
        </Field>
      </div>
      <p className="muted">
        Older chassis numbers are supported. Registration and VIN duplicates are checked when saved.
      </p>
      {vehicle && (
        <p className="notice">
          Changing ownership cancels outstanding reminders. Historical job cards retain their
          original customer and vehicle details.
        </p>
      )}
      <Feedback state={state} />
      <div className="form-footer">
        <Link href="/vehicles" className="button secondary">
          Cancel
        </Link>
        <button className="button primary" disabled={pending}>
          {pending ? 'Saving…' : 'Save vehicle'}
        </button>
      </div>
    </form>
  );
}
export function FuelSelect({ value }: { value?: string | null }) {
  return (
    <select name="fuel_level" defaultValue={value || ''}>
      <option value="">Not recorded</option>
      {['Empty', '1/4', '1/2', '3/4', 'Full'].map((v) => (
        <option key={v}>{v}</option>
      ))}
    </select>
  );
}
export function ArchiveForm({ id, table }: { id: string; table: 'customers' | 'vehicles' }) {
  const [state, action, pending] = useActionState(archiveRecord, {});
  return (
    <details className="archive-box">
      <summary>Archive this record</summary>
      <form action={action} className="stack">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="table" value={table} />
        <p>
          Hide this record from active lists and cancel outstanding reminders. Service history will
          remain available.
        </p>
        <label className="checkbox">
          <input name="confirm" type="checkbox" required /> I confirm this record should be
          archived.
        </label>
        <Feedback state={state} />
        <button disabled={pending} className="button danger">
          Archive record
        </button>
      </form>
    </details>
  );
}
