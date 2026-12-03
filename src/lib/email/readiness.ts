import { z } from 'zod';
export function emailReadiness(env: NodeJS.ProcessEnv = process.env) {
  const missing: string[] = [];
  for (const key of ['RESEND_API_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'NEXT_PUBLIC_SUPABASE_URL'])
    if (!env[key]) missing.push(key);
  if (!z.email().safeParse(env.RESEND_FROM_EMAIL).success) missing.push('RESEND_FROM_EMAIL');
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
