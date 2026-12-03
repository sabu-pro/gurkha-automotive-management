'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { staff } from '@/lib/auth';
import { customerSchema, vehicleSchema, jobSchema, normalisePhone } from '@/lib/validation';
export type FormState = {
  error?: string;
  success?: string;
  id?: string;
  duplicates?: { id: string; full_name: string }[];
};
const uuid = (v: FormDataEntryValue | null) => (z.uuid().safeParse(v).success ? String(v) : null);
function message(error: { code?: string; message?: string }) {
  if (error.code === '23505')
    return 'This vehicle registration or VIN already exists. Open the existing vehicle instead.';
  if (error.code === 'P0001') return error.message || 'This change is not permitted.';
  return 'Unable to save. Check your connection and entered details, then try again.';
}
export async function saveCustomer(_: FormState, form: FormData): Promise<FormState> {
  const { client } = await staff();
  const raw = Object.fromEntries(form);
  const parsed = customerSchema.safeParse({
    ...raw,
    reminder_consent: form.get('reminder_consent') === 'on',
  });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(' ') };
  const id = uuid(form.get('id'));
  const phoneQuery = client
    .from('customers')
    .select('id,full_name')
    .eq('phone_normalised', normalisePhone(parsed.data.phone))
    .is('archived_at', null)
    .limit(10);
  const emailQuery = parsed.data.email
    ? client
        .from('customers')
        .select('id,full_name')
        .eq('email', parsed.data.email)
        .is('archived_at', null)
        .limit(10)
    : Promise.resolve({ data: [], error: null });
  const matches = await Promise.all([phoneQuery, emailQuery]);
  if (matches.some((r) => r.error))
    return { error: 'Duplicate checks are unavailable. Please retry.' };
  const duplicates = [
    ...new Map(
      matches
        .flatMap((r) => r.data || [])
        .filter((c) => c.id !== id)
        .map((c) => [c.id, c]),
    ).values(),
  ];
  if (duplicates.length && form.get('duplicate_ack') !== 'on')
    return {
      error: 'Possible matching customer records found. Review them before continuing.',
      duplicates,
    };
  const result = id
    ? await client.from('customers').update(parsed.data).eq('id', id).select('id').single()
    : await client.from('customers').insert(parsed.data).select('id').single();
  if (result.error) return { error: message(result.error) };
  revalidatePath('/', 'layout');
  return { id: result.data.id, success: 'Customer saved.' };
}
export async function saveVehicle(_: FormState, form: FormData): Promise<FormState> {
  const { client } = await staff();
  const parsed = vehicleSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(' ') };
  const { data: owner } = await client
    .from('customers')
    .select('id')
    .eq('id', parsed.data.customer_id)
    .is('archived_at', null)
    .single();
  if (!owner) return { error: 'Choose an active customer.' };
  const id = uuid(form.get('id'));
  const result = id
    ? await client.from('vehicles').update(parsed.data).eq('id', id).select('id').single()
    : await client.from('vehicles').insert(parsed.data).select('id').single();
  if (result.error) return { error: message(result.error) };
  revalidatePath('/', 'layout');
  return { id: result.data.id, success: 'Vehicle saved.' };
}
export async function saveJob(_: FormState, form: FormData): Promise<FormState> {
  const { client } = await staff();
  const parsed = jobSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { error: parsed.error.issues.map((i) => i.message).join(' ') };
  const { data, error } = await client.rpc('save_job', {
    p_data: parsed.data,
    p_id: uuid(form.get('id')),
    p_version: Number(form.get('version')) || null,
    p_reason: String(form.get('reason') || '') || null,
  });
  if (error) return { error: message(error) };
  revalidatePath('/', 'layout');
  redirect('/job-cards/' + data + '?saved=1');
}
export async function changeReminder(_: FormState, form: FormData): Promise<FormState> {
  const { client } = await staff();
  const id = uuid(form.get('id'));
  if (!id || form.get('confirm') !== 'on') return { error: 'Confirm this reminder change.' };
  const { error } = await client.rpc('manage_reminder', {
    p_id: id,
    p_action: String(form.get('action')),
    p_date: String(form.get('date') || '') || null,
  });
  if (error) return { error: message(error) };
  revalidatePath('/reminders');
  return { success: 'Reminder updated.' };
}
export async function changeStaff(_: FormState, form: FormData): Promise<FormState> {
  const { client, profile } = await staff();
  if (profile.role !== 'admin') return { error: 'Administrator required' };
  const id = uuid(form.get('id'));
  if (!id) return { error: 'Invalid staff member' };
  const { error } = await client.rpc('set_staff_access', {
    p_id: id,
    p_role: String(form.get('role')),
    p_active: form.get('active') === 'on',
  });
  if (error) return { error: message(error) };
  revalidatePath('/profile');
  return { success: 'Staff access updated.' };
}

export async function reviewRecord(table: string, id: string) {
  const { client, profile } = await staff();
  if (profile.role !== 'admin') return { error: 'Administrator required' };
  if (!z.uuid().safeParse(id).success) return { error: 'Invalid record' };
  const { data, error } = await client.rpc('record_dependencies', { p_table: table, p_id: id });
  return error ? { error: message(error) } : { review: data };
}
export async function manageRecord(_: FormState, form: FormData): Promise<FormState> {
  const { client, profile } = await staff();
  if (profile.role !== 'admin') return { error: 'Administrator required' };
  const id = uuid(form.get('id')),
    table = String(form.get('table')),
    action = String(form.get('action'));
  if (!id || form.get('confirm') !== 'on')
    return { error: 'Review and confirm the affected record.' };
  let expected;
  try {
    expected = JSON.parse(String(form.get('expected')));
  } catch {
    return { error: 'Review dependencies first.' };
  }
  const { error } = await client.rpc('manage_record', {
    p_table: table,
    p_id: id,
    p_action: action,
    p_reason: String(form.get('reason') || ''),
    p_expected: expected,
    p_dummy: form.get('dummy') === 'on',
  });
  if (error) return { error: message(error) };
  revalidatePath('/', 'layout');
  if (action === 'delete')
    redirect(
      (
        {
          customers: '/customers',
          vehicles: '/vehicles',
          job_cards: '/history',
          service_reminders: '/reminders',
        } as Record<string, string>
      )[table] + '?deleted=1',
    );
  return {
    success:
      action === 'restore'
        ? 'Record restored. Cancelled reminders remain cancelled.'
        : 'Record archived. Historical information preserved.',
  };
}
