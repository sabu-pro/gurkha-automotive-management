interface Env {
  APP_URL: string;
  CRON_SECRET: string;
}
const worker = {
  async scheduled(_event: unknown, env: Env) {
    // First daily run at 09:00; bounded retries and backlog processing during business hours, across DST.
    const hour = new Intl.DateTimeFormat('en-AU', {
      timeZone: 'Australia/Melbourne',
      hour: '2-digit',
      hourCycle: 'h23',
    }).format(new Date());
    if (Number(hour) < 9 || Number(hour) >= 17) return;
    const url = new URL(env.APP_URL);
    if (url.protocol !== 'https:') throw Error('HTTPS required');
    const response = await fetch(url.origin + '/api/cron/reminders', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + env.CRON_SECRET },
      signal: AbortSignal.timeout(55000),
    });
    if (!response.ok) throw Error('Reminder endpoint failed: ' + response.status);
    const result = (await response.json()) as { failed?: number };
    console.log(JSON.stringify({ event: 'reminder-run', ...result }));
    if (result.failed) throw Error('Reminder delivery failures require review');
  },
};
export default worker;
