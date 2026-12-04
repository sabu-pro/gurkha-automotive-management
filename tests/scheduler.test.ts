import { afterEach, describe, expect, it, vi } from 'vitest';
import serviceReminders from '../netlify/functions/service-reminders.mjs';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

function setup(date: string) {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(date));
  vi.stubEnv('EMAIL_DELIVERY_ENABLED', 'true');
  vi.stubEnv('NEXT_PUBLIC_APP_URL', 'https://management.example.test');
  vi.stubEnv('CRON_SECRET', 'synthetic-scheduler-secret-at-least-32-characters');
  const fetch = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ sent: 0, failed: 0 }) });
  vi.stubGlobal('fetch', fetch);
  return fetch;
}

describe('Netlify reminder scheduler', () => {
  it('contacts the protected endpoint for telemetry while delivery is disabled', async () => {
    const fetch = setup('2026-12-01T22:00:00Z');
    vi.stubEnv('EMAIL_DELIVERY_ENABLED', 'false');
    await serviceReminders();
    expect(fetch).toHaveBeenCalledOnce();
  });
  it.each(['2026-12-01T22:00:00Z', '2026-06-01T23:00:00Z'])(
    'runs at Melbourne 09:00 across DST: %s',
    async (date) => {
      const fetch = setup(date);
      await serviceReminders();
      expect(fetch).toHaveBeenCalledOnce();
      expect(fetch.mock.calls[0][0].href).toBe(
        'https://management.example.test/api/cron/reminders',
      );
      expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'POST', redirect: 'error' });
    },
  );
  it.each(['2026-12-01T21:59:00Z', '2026-12-02T06:00:00Z'])(
    'requests only a heartbeat outside business hours: %s',
    async (date) => {
      const fetch = setup(date);
      await serviceReminders();
      expect(fetch).toHaveBeenCalledOnce();
      expect(fetch.mock.calls[0][1].headers['X-Reminder-Heartbeat-Only']).toBe('1');
    },
  );
  it('rejects HTTP before transmitting the scheduler secret', async () => {
    const fetch = setup('2026-12-01T22:00:00Z');
    vi.stubEnv('NEXT_PUBLIC_APP_URL', 'http://management.example.test');
    await expect(serviceReminders()).rejects.toThrow('HTTPS');
    expect(fetch).not.toHaveBeenCalled();
  });
  it('reports queue failures without retrying requests', async () => {
    const fetch = setup('2026-12-01T22:00:00Z');
    fetch.mockResolvedValue({ ok: true, json: async () => ({ failed: 1, sent: 0 }) });
    await expect(serviceReminders()).rejects.toThrow('require review');
    expect(fetch).toHaveBeenCalledOnce();
  });
});
