'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="panel empty">
      <h2>We couldn’t load these records</h2>
      <p>Check your connection and try again. No changes have been confirmed.</p>
      <button onClick={reset} className="button primary">
        Try again
      </button>
    </section>
  );
}
