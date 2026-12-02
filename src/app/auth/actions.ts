'use server';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHmac } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/lib/supabase/server';
import { adminDb } from '@/lib/supabase/admin';
import { appUrl, configured } from '@/lib/config';
export type AuthState = { error?: string; success?: string };
async function limit(email: string) {
  const secret = process.env.CRON_SECRET;
  if (!secret) throw new Error('Authentication configuration incomplete');
  const h = await headers();
  const ip =
    h.get('x-nf-client-connection-ip') ||
    h.get('x-vercel-forwarded-for')?.split(',')[0] ||
    h.get('x-forwarded-for')?.split(',')[0] ||
    'local';
  for (const value of ['email:' + email.toLowerCase(), 'ip:' + ip]) {
    const key = createHmac('sha256', secret).update(value).digest('hex');
    const { data, error } = await adminDb().rpc('check_rate_limit', {
      p_key: key,
      p_max: value.startsWith('email:') ? 10 : 50,
      p_seconds: 900,
    });
    if (error || !data) throw new Error('Too many attempts. Please try again in 15 minutes.');
  }
}
export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  if (!configured()) return { error: 'Application setup is incomplete. Configure Supabase first.' };
  const email = String(form.get('email') || '').trim(),
    password = String(form.get('password') || '');
  if (!z.email().safeParse(email).success || !password)
    return { error: 'Enter your email and password.' };
  try {
    await limit(email);
  } catch (e) {
    return { error: e instanceof Error ? e.message : 'Unable to sign in' };
  }
  const client = await db();
  const { error } = await client.auth.signInWithPassword({ email, password });
  if (error) return { error: 'Unable to sign in. Check your email and password.' };
  const {
    data: { user },
  } = await client.auth.getUser();
  const { data } = await client
    .from('staff_profiles')
    .select('id')
    .eq('id', user!.id)
    .eq('active', true)
    .single();
  if (!data) {
    await client.auth.signOut();
    return { error: 'This account does not have active staff access. Contact the administrator.' };
  }
  redirect('/dashboard');
}
export async function resetPassword(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get('email') || '').trim();
  if (!z.email().safeParse(email).success) return { error: 'Enter a valid email address.' };
  try {
    await limit(email);
    const { error } = await (
      await db()
    ).auth.resetPasswordForEmail(email, {
      redirectTo: appUrl() + '/auth/callback?next=/update-password',
    });
    if (error) return { error: 'Unable to request a reset right now.' };
  } catch {
    return { error: 'Unable to request a reset. Try again later.' };
  }
  return { success: 'If this account exists, a password reset email will arrive shortly.' };
}
export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const password = String(form.get('password') || '');
  if (password.length < 12 || password.length > 128)
    return { error: 'Use a password of 12–128 characters.' };
  const client = await db();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return { error: 'This reset link has expired. Request a new one.' };
  const { error } = await client.auth.updateUser({ password });
  if (error) return { error: 'Unable to update your password.' };
  await client.auth.signOut();
  redirect('/login?reset=success');
}
export async function logout() {
  await (await db()).auth.signOut();
  redirect('/login');
}
