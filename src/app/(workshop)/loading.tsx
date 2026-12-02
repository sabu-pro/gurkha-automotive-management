export default function Loading() {
  return (
    <div className="stack" role="status" aria-live="polite">
      <div className="skeleton heading-skeleton" />
      <div className="skeleton" />
      <div className="skeleton" />
      <span className="muted">Loading workshop records…</span>
    </div>
  );
}
