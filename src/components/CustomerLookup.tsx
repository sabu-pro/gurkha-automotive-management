'use client';
import { useEffect, useState } from 'react';
import type { Customer, Vehicle } from '@/lib/types';
export function CustomerLookup({
  onResults,
  customerId,
}: {
  onResults: (data: { customers: Customer[]; vehicles: Vehicle[] }) => void;
  customerId?: string;
}) {
  const [query, setQuery] = useState(''),
    [message, setMessage] = useState('');
  useEffect(() => {
    if (query.length < 2) return;
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      setMessage('Searching…');
      try {
        const response = await fetch(
          '/api/job-options?' + new URLSearchParams({ q: query, customer: customerId || '' }),
          { signal: abort.signal, cache: 'no-store' },
        );
        if (!response.ok) throw Error();
        const data = await response.json();
        onResults(data);
        setMessage(
          data.customers.length
            ? 'Choose a matching customer below.'
            : 'No matching customer found.',
        );
      } catch {
        if (!abort.signal.aborted) setMessage('Search unavailable. Try again.');
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query, customerId, onResults]);
  return (
    <div className="stack" style={{ gap: 6, marginBottom: 14 }}>
      <label>
        Find a customer
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search all customers by name, phone, email or registration"
        />
      </label>
      {message && (
        <small className="muted" role="status">
          {message}
        </small>
      )}
    </div>
  );
}
