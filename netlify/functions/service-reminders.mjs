// Netlify invokes scheduled functions only on the published production deploy.
export default async function serviceReminders() {
  // Contact the endpoint even while disabled so operators can verify the cloud schedule.
  // The endpoint checks the delivery flag before claiming any reminder.
  const hour = Number(
    new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Melbourne',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(new Date()),
  );
  const heartbeatOnly = hour < 9 || hour >= 17;
  const origin = new URL(process.env.NEXT_PUBLIC_APP_URL || '');
  if (origin.protocol !== 'https:' || origin.username || origin.password)
    throw new Error('Configure the production HTTPS application URL');
  const secret = process.env.CRON_SECRET;
  if (!secret || secret.length < 32) throw new Error('Configure CRON_SECRET');
  // Fit the scheduled-function 30-second limit. Never retry an ambiguous request here:
  // the database leases and provider idempotency rules own delivery recovery.
  const response = await fetch(new URL('/api/cron/reminders', origin), {
    method: 'POST',
    redirect: 'error',
    headers: {
      Authorization: 'Bearer ' + secret,
      ...(heartbeatOnly ? { 'X-Reminder-Heartbeat-Only': '1' } : {}),
    },
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error('Reminder endpoint failed: ' + response.status);
  const result = await response.json();
  if (result.failed) throw new Error('Reminder delivery failures require review');
}
