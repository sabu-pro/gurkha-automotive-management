import { Resend } from 'resend';
import { z } from 'zod';
import { adminDb } from '@/lib/supabase/admin';
import { appUrl } from '@/lib/config';
import { reminderEmail, type EmailPayload } from '@/lib/email/template';
import { optOutToken, validBearer } from '@/lib/email/token';
import { processQueue } from '@/lib/email/processor';
import { providerFailure } from '@/lib/email/provider-error';
import { emailReadiness } from '@/lib/email/readiness';
import type { Reminder } from '@/lib/types';
export const runtime = 'nodejs';
export const maxDuration = 60;
export async function POST(request: Request) {
  if (!validBearer(request.headers.get('authorization'), process.env.CRON_SECRET))
    return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const client = adminDb();
  const started = new Date().toISOString();
  const disabled = process.env.EMAIL_DELIVERY_ENABLED !== 'true';
  const heartbeatOnly = request.headers.get('x-reminder-heartbeat-only') === '1';
  const heartbeat = await client.from('reminder_scheduler_state').upsert({
    id: 'reminders',
    last_started_at: started,
    last_finished_at: disabled || heartbeatOnly ? started : null,
    outcome: disabled ? 'Disabled' : heartbeatOnly ? 'Succeeded' : 'Running',
    claimed: 0,
    sent: 0,
    failed: 0,
  });
  if (heartbeat.error)
    return Response.json(
      { error: 'Scheduler schema unavailable; apply the lifecycle migration before activation' },
      { status: 503 },
    );
  if (disabled)
    return Response.json({ disabled: true, configurationMissing: emailReadiness().missing });
  const test = process.env.EMAIL_TEST_MODE !== 'false',
    recipient = process.env.EMAIL_TEST_RECIPIENT,
    from = process.env.RESEND_FROM_EMAIL,
    secret = process.env.UNSUBSCRIBE_SECRET;
  if (emailReadiness().missing.length || !from || !secret) {
    await client
      .from('reminder_scheduler_state')
      .update({ outcome: 'Failed', last_finished_at: new Date().toISOString() })
      .eq('id', 'reminders')
      .eq('last_started_at', started);
    return Response.json({ error: 'Email configuration incomplete' }, { status: 503 });
  }
  if (heartbeatOnly) return Response.json({ heartbeatOnly: true });
  const resend = new Resend(process.env.RESEND_API_KEY);
  try {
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
        if (!z.email().safeParse(r.customers.email).success) throw Error('Customer email invalid');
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
          to: test ? recipient! : r.customers.email!,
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
    const recorded = await client
      .from('reminder_scheduler_state')
      .update({
        last_finished_at: new Date().toISOString(),
        outcome: stats.failed ? 'Failed' : 'Succeeded',
        claimed: stats.claimed,
        sent: stats.sent,
        failed: stats.failed,
      })
      .eq('id', 'reminders')
      .eq('last_started_at', started);
    if (recorded.error)
      return Response.json(
        { error: 'Worker finished but telemetry could not be saved' },
        { status: 503 },
      );
    return Response.json(stats, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    await client
      .from('reminder_scheduler_state')
      .update({ last_finished_at: new Date().toISOString(), outcome: 'Failed' })
      .eq('id', 'reminders')
      .eq('last_started_at', started);
    return Response.json(
      { error: 'Reminder worker failed; review queue before retrying' },
      { status: 503 },
    );
  }
}
