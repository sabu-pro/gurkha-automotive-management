'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Search, ArrowUpRight } from 'lucide-react';
type Result = {
  customer_id: string;
  customer_name: string;
  phone: string;
  vehicle_id: string | null;
  registration: string | null;
  make: string | null;
  model: string | null;
  job_id: string | null;
  job_number: string | null;
};
export function GlobalSearch() {
  const [query, setQuery] = useState(''),
    [rows, setRows] = useState<Result[]>([]),
    [state, setState] = useState('');
  useEffect(() => {
    const abort = new AbortController();
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) {
        setRows([]);
        setState('');
        return;
      }
      setState('Searching…');
      try {
        const response = await fetch('/api/search?q=' + encodeURIComponent(query), {
          signal: abort.signal,
          cache: 'no-store',
        });
        if (!response.ok) throw Error();
        setRows(await response.json());
        setState('done');
      } catch {
        if (!abort.signal.aborted) setState('Search unavailable. Check your connection.');
      }
    }, 300);
    return () => {
      clearTimeout(timer);
      abort.abort();
    };
  }, [query]);
  return (
    <section className="global-search">
      <div
        className="search-input"
        onKeyDown={(event) => {
          if (event.key === 'Escape') setQuery('');
        }}
      >
        <Search size={20} />
        <input
          aria-label="Search all workshop records"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setRows([]);
            setState('Searching…');
          }}
          placeholder="Search name, phone, email, registration, VIN or job card…"
        />
        {query && (
          <button className="text-button" onClick={() => setQuery('')} aria-label="Clear search">
            Clear
          </button>
        )}
      </div>
      {query.length >= 2 && (
        <div className="search-results" aria-live="polite">
          {state === 'done' ? (
            rows.length ? (
              rows.map((r, i) => (
                <div className="search-result" key={i}>
                  <div>
                    <Link href={'/customers/' + r.customer_id}>
                      <strong>{r.customer_name}</strong>
                    </Link>
                    <small>
                      {r.phone}
                      {r.registration && ` · ${r.registration} · ${r.make} ${r.model}`}
                    </small>
                  </div>
                  <div className="inline-actions">
                    {r.vehicle_id && (
                      <>
                        <Link href={'/vehicles/' + r.vehicle_id}>Vehicle</Link>
                        <Link href={'/history?vehicle=' + r.vehicle_id}>History</Link>
                        <Link href={'/job-cards/new?vehicle=' + r.vehicle_id}>
                          New job <ArrowUpRight size={14} />
                        </Link>
                      </>
                    )}
                    {r.job_id && <Link href={'/job-cards/' + r.job_id}>{r.job_number}</Link>}
                  </div>
                </div>
              ))
            ) : (
              <p className="muted">No records found. Try another name or registration.</p>
            )
          ) : (
            <p>{state}</p>
          )}
        </div>
      )}
    </section>
  );
}
