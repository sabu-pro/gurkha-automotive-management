import { escapeHtml } from '@/lib/validation';
export type EmailPayload = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
  headers: Record<string, string>;
};
export function reminderEmail({
  name,
  make,
  model,
  registration,
  unsubscribe,
  address,
  from,
  to,
  test = false,
}: {
  name: string;
  make: string;
  model: string;
  registration: string;
  unsubscribe: string;
  address: string;
  from: string;
  to: string;
  test?: boolean;
}): EmailPayload {
  const greeting = `Hello ${name.trim().split(/\s+/)[0]},`,
    vehicle = `${make} ${model}, registration ${registration}`;
  const text = `${greeting}\n\nWe hope you are doing well.\n\nThis is a friendly reminder that your ${vehicle} is due for its next service.\n\nIt has been approximately six months since your last service with us.\n\nPlease contact Gurkha Automotive to arrange your next service.\n\nGurkha Automotive\n${address}\nPhone: 0422 960 735\n\nThank you for choosing Gurkha Automotive.\n\nStop service reminders: ${unsubscribe}`;
  const e = escapeHtml;
  return {
    from,
    to: [to],
    subject:
      (test ? '[TEST] ' : '') + 'Your vehicle is due for its next service – Gurkha Automotive',
    text,
    html: `<!doctype html><html><body style="margin:0;background:#f4f6f2;font-family:Arial,sans-serif;color:#26382b"><table role="presentation" style="max-width:580px;width:100%;margin:24px auto;background:#fff;border:1px solid #dde3d9"><tr><td style="padding:28px;background:#173d2b;color:white;font-size:23px;font-weight:bold">GURKHA <span style="font-size:12px">AUTOMOTIVE</span></td></tr><tr><td style="padding:30px;line-height:1.8"><h1 style="font-size:21px">Time for your next service</h1><p>${e(greeting)}</p><p>We hope you are doing well.</p><p>This is a friendly reminder that your <strong>${e(vehicle)}</strong> is due for its next service.</p><p>It has been approximately six months since your last service with us.</p><p>Please contact Gurkha Automotive to arrange your next service.</p><p><a href="tel:0422960735" style="color:#173d2b;font-weight:bold">Call 0422 960 735</a></p><p>Thank you for choosing Gurkha Automotive.</p><hr style="border:0;border-top:1px solid #e1e5dc"><p style="font-size:12px">Gurkha Automotive<br>${e(address)}<br>Phone: 0422 960 735</p><p style="font-size:11px"><a href="${e(unsubscribe)}" style="color:#63715b">Stop receiving service reminders</a></p></td></tr></table></body></html>`,
    headers: { 'List-Unsubscribe': `<${unsubscribe}>` },
  };
}
