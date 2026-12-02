'use client';
import { useActionState } from 'react';
import { changeReminder, changeStaff } from '@/app/(workshop)/actions';
import { Feedback } from '@/components/RecordForms';
import type { Reminder } from '@/lib/types';
export function ReminderControls({ reminder: r }: { reminder: Reminder }) {
  const [state, action, pending] = useActionState(changeReminder, {});
  if (!['Pending', 'Failed'].includes(r.status)) return null;
  return (
    <details>
      <summary className="text-link">Manage</summary>
      <form action={action} className="stack reminder-control">
        <input type="hidden" name="id" value={r.id} />
        <label>
          Action
          <select name="action">
            <option value="cancel">Cancel reminder</option>
            {r.status === 'Pending' && r.attempts === 0 && (
              <option value="reschedule">Reschedule</option>
            )}
            {r.status === 'Failed' && r.retry_safe && r.attempts < 5 && (
              <option value="retry">Retry safely</option>
            )}
          </select>
        </label>
        <label>
          New date (reschedule only)
          <input type="date" name="date" defaultValue={r.scheduled_date} />
        </label>
        <label className="checkbox">
          <input name="confirm" type="checkbox" required /> Confirm this change
        </label>
        <Feedback state={state} />
        <button className="button secondary" disabled={pending}>
          Apply change
        </button>
      </form>
    </details>
  );
}
export function StaffControls({ id, role, active }: { id: string; role: string; active: boolean }) {
  const [state, action, pending] = useActionState(changeStaff, {});
  return (
    <form action={action} className="inline-actions">
      <input type="hidden" name="id" value={id} />
      <select aria-label="Staff role" name="role" defaultValue={role}>
        <option value="staff">Staff</option>
        <option value="admin">Admin</option>
      </select>
      <label className="checkbox">
        <input name="active" type="checkbox" defaultChecked={active} /> Active
      </label>
      <button disabled={pending} className="button secondary">
        Save access
      </button>
      <Feedback state={state} />
    </form>
  );
}
