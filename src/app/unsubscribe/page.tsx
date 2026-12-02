import { z } from 'zod';
import { validOptOut } from '@/lib/email/token';
import { optOut } from './unsubscribe-action';
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const p = await searchParams;
  if (p.done === '1')
    return (
      <main className="auth-small">
        <h1>Reminders stopped</h1>
        <p>You will no longer receive service reminder emails from Gurkha Automotive.</p>
        <p>For workshop enquiries, call 0422 960 735.</p>
      </main>
    );
  const valid =
    z.uuid().safeParse(p.id).success &&
    validOptOut(p.id, p.token || '', process.env.UNSUBSCRIBE_SECRET || '');
  return (
    <main className="auth-small">
      <span className="eyebrow">GURKHA AUTOMOTIVE</span>
      <h1>Service email preferences</h1>
      {valid ? (
        <form action={optOut} className="stack">
          <p>
            Confirm below to stop service reminder emails. Your service records will be retained.
          </p>
          <input type="hidden" name="id" value={p.id} />
          <input type="hidden" name="token" value={p.token} />
          <button className="button primary">Stop service reminders</button>
        </form>
      ) : (
        <p>This link is invalid. Please call 0422 960 735 to update your preferences.</p>
      )}
    </main>
  );
}
