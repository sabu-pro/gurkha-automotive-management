import 'server-only';
import { db } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
export async function staff() {
  const client = await db();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !user) redirect('/login');
  const { data: profile, error: profileError } = await client
    .from('staff_profiles')
    .select('id,full_name,role,active')
    .eq('id', user.id)
    .eq('active', true)
    .single();
  if (profileError || !profile) redirect('/login?error=staff');
  return { client, profile, user };
}
export async function apiStaff() {
  const client = await db();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user) return null;
  const { data: profile } = await client
    .from('staff_profiles')
    .select('id,role,active')
    .eq('id', user.id)
    .eq('active', true)
    .single();
  return profile ? { client, profile } : null;
}
