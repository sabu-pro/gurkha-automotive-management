import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
const mock = vi.hoisted(() => ({
  upsert: vi.fn(),
  update: vi.fn(),
  from: vi.fn(),
  rpc: vi.fn(),
  queue: vi.fn(),
}));
vi.mock('@/lib/supabase/admin', () => ({ adminDb: () => ({ from: mock.from, rpc: mock.rpc }) }));
vi.mock('@/lib/email/processor', () => ({ processQueue: mock.queue }));
import { POST } from '../src/app/api/cron/reminders/route';
const secret = 'synthetic-secret-at-least-thirty-two-characters';
const request = () =>
  new Request('https://example.test/api/cron/reminders', {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + secret },
  });
beforeEach(() => {
  vi.stubEnv('CRON_SECRET', secret);
  vi.stubEnv('EMAIL_DELIVERY_ENABLED', 'false');
  mock.upsert.mockResolvedValue({ error: null });
  const chain = {
    eq: vi.fn(),
    then: (resolve: (v: unknown) => unknown) => Promise.resolve(resolve({ error: null })),
  };
  chain.eq.mockReturnValue(chain);
  mock.update.mockReturnValue(chain);
  mock.from.mockReturnValue({ upsert: mock.upsert, update: mock.update });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.clearAllMocks();
});
describe('protected worker activation and telemetry', () => {
  it('uses the same sender validation as readiness before claiming work', async () => {
    for (const [key, value] of Object.entries({
      EMAIL_DELIVERY_ENABLED: 'true',
      EMAIL_TEST_MODE: 'true',
      EMAIL_TEST_RECIPIENT: 'authorised@example.test',
      RESEND_API_KEY: 'synthetic',
      RESEND_FROM_EMAIL: 'Gurkha Automotive <service@example.test>',
      UNSUBSCRIBE_SECRET: secret,
      SUPABASE_SERVICE_ROLE_KEY: 'synthetic',
      NEXT_PUBLIC_SUPABASE_URL: 'https://example.test',
      NEXT_PUBLIC_APP_URL: 'https://management.example.test',
    }))
      vi.stubEnv(key, value);
    mock.queue.mockResolvedValue({ claimed: 0, sent: 0, failed: 0, skipped: 0 });
    expect((await POST(request())).status).toBe(200);
    expect(mock.queue).toHaveBeenCalledOnce();
    mock.queue.mockClear();
    const heartbeat = await POST(
      new Request('https://example.test/api/cron/reminders', {
        method: 'POST',
        headers: { Authorization: 'Bearer ' + secret, 'X-Reminder-Heartbeat-Only': '1' },
      }),
    );
    expect(await heartbeat.json()).toEqual({ heartbeatOnly: true });
    expect(mock.queue).not.toHaveBeenCalled();
    vi.stubEnv('RESEND_FROM_EMAIL', 'Name <not-an-email>');
    expect((await POST(request())).status).toBe(503);
    expect(mock.queue).not.toHaveBeenCalled();
  });
  it('rejects unauthorised requests before touching the database', async () => {
    expect((await POST(new Request('https://example.test', { method: 'POST' }))).status).toBe(401);
    expect(mock.from).not.toHaveBeenCalled();
  });
  it('records disabled invocation without claiming or sending reminders', async () => {
    const response = await POST(request());
    expect(await response.json()).toEqual({
      disabled: true,
      configurationMissing: expect.any(Array),
    });
    expect(mock.upsert).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'Disabled' }));
    expect(mock.queue).not.toHaveBeenCalled();
    expect(mock.rpc).not.toHaveBeenCalled();
  });
  it('fails closed when the required telemetry migration is missing', async () => {
    mock.upsert.mockResolvedValue({ error: { code: '42P01' } });
    expect((await POST(request())).status).toBe(503);
    expect(mock.queue).not.toHaveBeenCalled();
  });
  it('blocks incomplete test-mode configuration before queue mutation', async () => {
    vi.stubEnv('EMAIL_DELIVERY_ENABLED', 'true');
    vi.stubEnv('EMAIL_TEST_MODE', 'true');
    vi.stubEnv('EMAIL_TEST_RECIPIENT', '');
    expect((await POST(request())).status).toBe(503);
    expect(mock.queue).not.toHaveBeenCalled();
    expect(mock.update).toHaveBeenCalledWith(expect.objectContaining({ outcome: 'Failed' }));
  });
});
