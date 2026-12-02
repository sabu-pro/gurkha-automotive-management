import { describe, it, expect } from 'vitest';
import {
  sixMonths,
  normalisePhone,
  customerSchema,
  vehicleSchema,
  jobSchema,
  escapeHtml,
} from '@/lib/validation';
import { optOutToken, validOptOut, validBearer } from '@/lib/email/token';
import { reminderEmail } from '@/lib/email/template';
import { processQueue } from '@/lib/email/processor';
import { providerFailure } from '@/lib/email/provider-error';
describe('calendar dates and normalisation', () => {
  it.each([
    ['2026-12-02', '2027-06-02'],
    ['2023-08-31', '2024-02-29'],
    ['2024-08-31', '2025-02-28'],
    ['2026-03-31', '2026-09-30'],
  ])('six calendar months after %s', (input, expected) => expect(sixMonths(input)).toBe(expected));
  it('normalises Australian phone forms', () =>
    expect(normalisePhone('+61 422 960 735')).toBe(normalisePhone('0422-960-735')));
});
describe('validation', () => {
  const customer = {
    full_name: 'Fictional Test',
    phone: '0412345678',
    email: '',
    date_of_birth: '',
    address: '',
    reminder_consent: false,
  };
  it('accepts optional DOB and email', () =>
    expect(customerSchema.safeParse(customer).success).toBe(true));
  it('requires email for consent', () =>
    expect(customerSchema.safeParse({ ...customer, reminder_consent: true }).success).toBe(false));
  it('rejects impossible dates', () =>
    expect(customerSchema.safeParse({ ...customer, date_of_birth: '2024-02-31' }).success).toBe(
      false,
    ));
  it('allows older chassis numbers', () =>
    expect(
      vehicleSchema.safeParse({
        customer_id: crypto.randomUUID(),
        registration: 'ABC 123',
        registration_state: 'VIC',
        make: 'Toyota',
        model: 'Corolla',
        year: 1980,
        vin: 'OLD-123',
        odometer: 100,
        fuel_level: '',
      }).success,
    ).toBe(true));
  it('rejects incomplete completed jobs', () =>
    expect(
      jobSchema.safeParse({
        request_id: crypto.randomUUID(),
        vehicle_id: crypto.randomUUID(),
        odometer: 1,
        fuel_level: '',
        date_in: '2020-01-01',
        customer_request: 'Service',
        technician_notes: '',
        technician_name: '',
        status: 'Completed',
        completed_date: '2020-01-02',
      }).success,
    ).toBe(false));
});
describe('email security and queue behaviour', () => {
  it('classifies restricted senders without exposing provider addresses', () => {
    const result = providerFailure({
      message: 'This API key is not authorized to send emails from example.test',
      statusCode: 403,
    });
    expect(result.error).toContain('not permitted');
    expect(result.error).not.toContain('example.test');
    expect(result.retrySafe).toBe(false);
    expect(providerFailure({ name: 'rate_limit_exceeded', statusCode: 429 }).retrySafe).toBe(true);
    expect(providerFailure({ name: 'application_error', statusCode: 500 }).retrySafe).toBe(true);
  });
  const secret = 'a'.repeat(48),
    id = crypto.randomUUID();
  it('binds unsubscribe token to customer', () => {
    const t = optOutToken(id, secret);
    expect(validOptOut(id, t, secret)).toBe(true);
    expect(validOptOut(crypto.randomUUID(), t, secret)).toBe(false);
    expect(validOptOut(id, 'x', secret)).toBe(false);
  });
  it('requires exact strong bearer credentials', () => {
    expect(validBearer('Bearer ' + secret, secret)).toBe(true);
    expect(validBearer('Bearer bad', secret)).toBe(false);
    expect(validBearer(null, secret)).toBe(false);
  });
  it('escapes dynamic HTML and excludes private notes', () => {
    const mail = reminderEmail({
      name: '<script>alert(1)</script>',
      make: 'A&B',
      model: 'Test',
      registration: 'TEST01',
      unsubscribe: 'https://example.test/stop',
      address: 'Fictional address',
      from: 'test@example.test',
      to: 'test@example.test',
    });
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('&lt;script&gt;');
    expect(mail.html).toContain('A&amp;B');
    expect(mail.text).toContain('0422 960 735');
    expect(escapeHtml('"')).toBe('&quot;');
  });
  it('uses stable keys and preserves uncertain leases', async () => {
    const keys: string[] = [],
      finished: string[] = [];
    const payload = reminderEmail({
      name: 'Test',
      make: 'Toyota',
      model: 'Test',
      registration: 'TEST',
      unsubscribe: 'https://example.test',
      address: 'Test',
      from: 'a@example.test',
      to: 'b@example.test',
    });
    const stats = await processQueue({
      claim: async () => [
        { id: 'a', lease_token: '1' },
        { id: 'b', lease_token: '2' },
        { id: 'c', lease_token: '3' },
      ],
      prepare: async (x) => (x.id === 'b' ? null : payload),
      send: async (_p, key) => {
        keys.push(key);
        if (key.endsWith('/c')) throw Error('timeout');
        return { id: 'provider-1' };
      },
      finish: async (x) => {
        finished.push(x.id);
      },
    });
    expect(keys).toEqual(['gurkha-reminder/a', 'gurkha-reminder/c']);
    expect(finished).toEqual(['a']);
    expect(stats).toEqual({ claimed: 3, sent: 1, skipped: 1, failed: 1 });
  });
});
