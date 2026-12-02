export const PROJECT_REF = 'pvpvgbxtgbowwjenuwmn';
export function publicConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (url !== `https://${PROJECT_REF}.supabase.co` || !key)
    throw new Error('Configure the dedicated Supabase project and publishable key.');
  return { url, key };
}
export function configured() {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_URL === `https://${PROJECT_REF}.supabase.co` &&
    !!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  );
}
export function appUrl() {
  const value = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const url = new URL(value);
  if (process.env.NODE_ENV === 'production' && url.protocol !== 'https:')
    throw new Error('Production APP_URL must use HTTPS');
  return url.origin;
}
