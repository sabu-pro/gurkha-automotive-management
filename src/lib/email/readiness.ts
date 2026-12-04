import { z } from 'zod';
/** Resend accepts one bare mailbox or a display name followed by <mailbox>. */
export function validSender(value: string | undefined) {
  if (!value || /[\x00-\x1f\x7f]/.test(value)) return false;
  const sender = value.trim();
  if (z.email().safeParse(sender).success) return true;
  const named = /^([^<>]+)\s*<([^<>]+)>$/.exec(sender);
  return !!named?.[1].trim() && z.email().safeParse(named?.[2]).success;
}
export function emailReadiness(env: NodeJS.ProcessEnv = process.env) {
  const missing: string[] = [];
  for (const key of ['RESEND_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_URL'])
    if (!env[key]) missing.push(key);
  if (!validSender(env.RESEND_FROM_EMAIL)) missing.push('RESEND_FROM_EMAIL');
  for (const key of ['CRON_SECRET', 'UNSUBSCRIBE_SECRET'])
    if (!env[key] || env[key]!.length < 32) missing.push(key);
  const test = env.EMAIL_TEST_MODE !== 'false';
  if (test && !z.email().safeParse(env.EMAIL_TEST_RECIPIENT).success)
    missing.push('EMAIL_TEST_RECIPIENT');
  try {
    if (new URL(env.NEXT_PUBLIC_APP_URL || '').protocol !== 'https:')
      missing.push('NEXT_PUBLIC_APP_URL');
  } catch {
    missing.push('NEXT_PUBLIC_APP_URL');
  }
  return { enabled: env.EMAIL_DELIVERY_ENABLED === 'true', test, missing };
}
