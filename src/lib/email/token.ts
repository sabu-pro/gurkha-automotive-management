import { createHmac, timingSafeEqual } from 'node:crypto';
export function optOutToken(customerId: string, secret: string) {
  return createHmac('sha256', secret)
    .update('service-reminders:' + customerId)
    .digest('base64url');
}
export function validOptOut(customerId: string, token: string, secret: string) {
  if (!secret || token.length !== 43) return false;
  const expected = optOutToken(customerId, secret);
  return timingSafeEqual(Buffer.from(expected), Buffer.from(token));
}
export function validBearer(header: string | null, secret: string | undefined) {
  if (!secret || secret.length < 32 || !header) return false;
  const expected = Buffer.from('Bearer ' + secret),
    actual = Buffer.from(header);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}
