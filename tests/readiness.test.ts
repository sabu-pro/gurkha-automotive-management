import { describe, expect, it } from 'vitest';
import { emailReadiness } from '../src/lib/email/readiness';
const env = {
  NODE_ENV: 'test',
  RESEND_API_KEY: 'synthetic',
  SUPABASE_SERVICE_ROLE_KEY: 'synthetic',
  NEXT_PUBLIC_SUPABASE_URL: 'https://example.test',
  RESEND_FROM_EMAIL: 'service@example.test',
  CRON_SECRET: 'x'.repeat(32),
  UNSUBSCRIBE_SECRET: 'y'.repeat(32),
  NEXT_PUBLIC_APP_URL: 'https://management.example.test',
  EMAIL_DELIVERY_ENABLED: 'false',
  EMAIL_TEST_MODE: 'true',
} as NodeJS.ProcessEnv;
describe('email readiness', () => {
  it('reports the missing test recipient without enabling delivery', () => {
    expect(emailReadiness(env)).toEqual({
      enabled: false,
      test: true,
      missing: ['EMAIL_TEST_RECIPIENT'],
    });
  });
  it('accepts complete live configuration while preserving disabled state', () => {
    expect(emailReadiness({ ...env, EMAIL_TEST_MODE: 'false' })).toEqual({
      enabled: false,
      test: false,
      missing: [],
    });
  });
  it('rejects malformed senders, short secrets and insecure origins', () => {
    expect(
      emailReadiness({
        ...env,
        RESEND_FROM_EMAIL: 'invalid',
        CRON_SECRET: 'short',
        NEXT_PUBLIC_APP_URL: 'http://example.test',
      }).missing,
    ).toEqual(expect.arrayContaining(['RESEND_FROM_EMAIL', 'CRON_SECRET', 'NEXT_PUBLIC_APP_URL']));
  });
});
