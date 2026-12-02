'use server';
import { z } from 'zod';
import { redirect } from 'next/navigation';
import { validOptOut } from '@/lib/email/token';
import { adminDb } from '@/lib/supabase/admin';
export async function optOut(form: FormData) {
  const id = String(form.get('id')),
    token = String(form.get('token'));
  if (
    !z.uuid().safeParse(id).success ||
    !validOptOut(id, token, process.env.UNSUBSCRIBE_SECRET || '')
  )
    redirect('/unsubscribe');
  const { error } = await adminDb().rpc('unsubscribe_customer', { p_id: id });
  if (error) throw Error('Unable to update preferences. Please contact the workshop.');
  redirect('/unsubscribe?done=1');
}
