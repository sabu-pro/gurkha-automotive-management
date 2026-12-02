import { Resend } from 'resend';
import { z } from 'zod';
import { adminDb } from '@/lib/supabase/admin';
import { appUrl } from '@/lib/config';
import { reminderEmail, type EmailPayload } from '@/lib/email/template';
import { optOutToken, validBearer } from '@/lib/email/token';
import { processQueue } from '@/lib/email/processor';
import { providerFailure } from '@/lib/email/provider-error';
import type { Reminder } from '@/lib/types';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(request: Request) {
  if (!validBearer(request.headers.get('authorization'), process.env.CRON_SECRET))
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  if (process.env.EMAIL_DELIVERY_ENABLED !== 'true') return Response.json({ disabled: true });
  const test = process.env.EMAIL_TEST_MODE !== 'false',
    recipient = process.env.EMAIL_TEST_RECIPIENT,
    from = process.env.RESEND_FROM_EMAIL,
    secret = process.env.UNSUBSCRIBE_SECRET;
  if (
    !process.env.RESEND_API_KEY ||
    !from ||
    !secret ||
    secret.length < 32 ||
    (test && !z.email().safeParse(recipient).success)
  )
    return Response.json({ error: 'Email configuration incomplete' }, { status: 503 });
  const client = adminDb(),
    resend = new Resend(process.env.RESEND_API_KEY);
  const stats = await processQueue({
    async claim() {
      const { data, error } = await client.rpc('claim_reminders', { p_limit: 10 });
      if (error) throw Error('Queue unavailable');
      return data.map((r) => {
        if (!r.lease_token) throw Error('Missing delivery lease');
        return { id: r.id, lease_token: r.lease_token };
      });
    },
    async prepare(item) {
      const { data, error } = await client
        .from('service_reminders')
        .select('*,customers(*),vehicles(*)')
        .eq('id', item.id)
        .single();
      if (error) throw Error('Record unavailable');
      const r = data as Reminder;
      if (!r.customers.email) return null;
      const unsubscribe =
        appUrl() +
        '/unsubscribe?id=' +
        r.customer_id +
        '&token=' +
        optOutToken(r.customer_id, secret);
      const payload = reminderEmail({
        name: r.customers.full_name,
        make: r.vehicles.make,
        model: r.vehicles.model,
        registration: r.vehicles.registration,
        unsubscribe,
        address: process.env.BUSINESS_ADDRESS || '23 Whitehill Avenue, Sunshine North',
        from,
        to: test ? recipient! : r.customers.email,
        test,
      });
      const prepared = await client.rpc('prepare_delivery', {
        p_id: r.id,
        p_lease: item.lease_token,
        p_payload: payload,
        p_mode: test ? 'test' : 'live',
      });
      if (prepared.error) throw Error('Eligibility unavailable');
      return prepared.data as EmailPayload | null;
    },
    async send(payload, key) {
      try {
        const { data, error } = await resend.emails.send(payload, { idempotencyKey: key });
        if (error) return providerFailure(error);
        return { id: data?.id };
      } catch {
        return {
          error: 'Delivery response uncertain; retry only within idempotency window.',
          retrySafe: true,
        };
      }
    },
    async finish(item, result) {
      const { error } = await client.rpc('finish_delivery', {
        p_id: item.id,
        p_lease: item.lease_token,
        p_provider_id: result.id || null,
        p_error: result.error || null,
        p_retry_safe: result.retrySafe !== false,
      });
      if (error) throw Error('Delivery status unavailable');
    },
  });
  return Response.json(stats, { headers: { 'Cache-Control': 'no-store' } });
}
