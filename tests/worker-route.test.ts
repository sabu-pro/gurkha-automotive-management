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
  it('rejects unauthorised requests before touching the database', async () => {
    expect((await POST(new Request('https://example.test', { method: 'POST' }))).status).toBe(401);
    expect(mock.from).not.toHaveBeenCalled();
  });
  it('records disabled invocation without claiming or sending reminders', async () => {
    const response = await POST(request());
    expect(await response.json()).toEqual({ disabled: true });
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
