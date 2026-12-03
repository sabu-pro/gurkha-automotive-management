'use client';
import { useActionState, useState } from 'react';
import { manageRecord, reviewRecord } from '@/app/(workshop)/actions';
import { Feedback } from './RecordForms';
type Review = {
  record: string;
  label: string;
  vehicles: { id: string; label: string }[];
  jobs: { id: string; label: string }[];
  reminders: { id: string; label: string }[];
};
export function RecordActions({
  id,
  table,
  archived = false,
}: {
  id: string;
  table: string;
  archived?: boolean;
}) {
  const [state, action, pending] = useActionState(manageRecord, {});
  const [review, setReview] = useState<Review | null>(null);
  const [error, setError] = useState('');
  return (
    <details className="archive-box">
      <summary>Record actions</summary>
      <p>
        Archive preserves history and cancels pending reminders. Restore does not restart cancelled
        emails. Permanent deletion is only for dummy or accidental entries without dependencies.
      </p>
      <button
        type="button"
        className="button secondary"
        onClick={async () => {
          try {
            const r = await reviewRecord(table, id);
            setReview((r.review as unknown as Review) ?? null);
            setError(r.error || '');
          } catch {
            setReview(null);
            setError('Review unavailable. Check your connection and try again.');
          }
        }}
      >
        Review affected records
      </button>
      {error && <p role="alert">{error}</p>}
      {review && (
        <form
          action={action}
          className="stack"
          onSubmit={(event) => {
            const selected = new FormData(event.currentTarget).get('action');
            if (
              !window.confirm(
                `${selected}: ${review.label} (${review.record})? Linked records: ${review.vehicles.length} vehicles, ${review.jobs.length} job cards, ${review.reminders.length} reminders. ${selected === 'delete' ? 'Deletion is permanent; dependencies will block deletion.' : 'History is preserved. Cancelled reminders are not restarted.'}`,
              )
            )
              event.preventDefault();
          }}
        >
          <div>
            <strong>{review.label}</strong>
            <small style={{ overflowWrap: 'anywhere' }}>Record ID: {review.record}</small>
            {(['vehicles', 'jobs', 'reminders'] as const).map((kind) => (
              <div key={kind}>
                <p>
                  {kind === 'jobs' ? 'Job cards' : kind === 'vehicles' ? 'Vehicles' : 'Reminders'}:{' '}
                  {review[kind].length}
                </p>
                {review[kind].map((item) => (
                  <p key={item.id} style={{ overflowWrap: 'anywhere' }}>
                    {item.label} <small>{item.id}</small>
                  </p>
                ))}
              </div>
            ))}
          </div>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="table" value={table} />
          <input type="hidden" name="expected" value={JSON.stringify(review)} />
          <label>
            Action
            <select name="action">
              <option value={archived ? 'restore' : 'archive'}>
                {archived ? 'Restore' : 'Archive'}
              </option>
              <option value="delete">Permanently delete</option>
            </select>
          </label>
          <label>
            Reason
            <textarea name="reason" minLength={10} maxLength={1000} required />
          </label>
          <label className="checkbox">
            <input type="checkbox" name="dummy" />
            This is a confirmed dummy or accidental entry (required for deletion).
          </label>
          <label className="checkbox">
            <input type="checkbox" name="confirm" required />I confirm the action for the record and
            dependencies above.
          </label>
          <button className="button danger" disabled={pending}>
            Apply record action
          </button>
          <Feedback state={state} />
        </form>
      )}
    </details>
  );
}
