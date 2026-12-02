import { z } from 'zod';
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => v || null);
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine(
    (v) => !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().slice(0, 10) === v,
    'Enter a valid date',
  );
export const customerSchema = z
  .object({
    full_name: z.string().trim().min(1).max(150),
    phone: z
      .string()
      .trim()
      .min(6)
      .max(40)
      .refine((v) => v.replace(/\D/g, '').length >= 6, 'Enter a valid phone'),
    email: z.union([z.email().max(254), z.literal('')]).transform((v) => v.toLowerCase() || null),
    address: optionalText(500),
    date_of_birth: z
      .union([date, z.literal('')])
      .transform((v) => v || null)
      .refine((v) => !v || (v >= '1900-01-01' && v <= today()), 'Invalid birth date'),
    reminder_consent: z.boolean(),
  })
  .refine((v) => !v.reminder_consent || !!v.email, {
    message: 'Email is required for reminder consent',
    path: ['email'],
  });
export const vehicleSchema = z.object({
  customer_id: z.uuid(),
  registration: z
    .string()
    .trim()
    .min(1)
    .max(15)
    .refine((v) => /[a-zA-Z0-9]/.test(v)),
  registration_state: z.enum(['VIC', 'NSW', 'QLD', 'SA', 'WA', 'TAS', 'ACT', 'NT']),
  make: z.string().trim().min(1).max(80),
  model: z.string().trim().min(1).max(80),
  year: z
    .union([z.coerce.number().int().min(1886).max(2100), z.literal('')])
    .transform((v) => (v === '' ? null : v)),
  vin: z
    .string()
    .trim()
    .max(40)
    .refine((v) => !v || /^[a-zA-Z0-9 -]{3,40}$/.test(v), 'Use a valid VIN or chassis number')
    .transform((v) => v.toUpperCase() || null),
  odometer: z.coerce.number().int().min(0).max(9999999),
  fuel_level: z.enum(['', 'Empty', '1/4', '1/2', '3/4', 'Full']).transform((v) => v || null),
});
export const jobSchema = z
  .object({
    request_id: z.uuid(),
    vehicle_id: z.uuid(),
    odometer: z.coerce.number().int().min(0).max(9999999),
    fuel_level: z.enum(['', 'Empty', '1/4', '1/2', '3/4', 'Full']),
    date_in: date,
    customer_request: z.string().trim().min(1).max(20000),
    technician_notes: z.string().trim().max(40000),
    technician_name: z.string().trim().max(150),
    status: z.enum(['Pending', 'In Progress', 'Completed']),
    completed_date: z.union([date, z.literal('')]),
  })
  .superRefine((v, ctx) => {
    if (
      v.status === 'Completed' &&
      (!v.completed_date ||
        v.completed_date < v.date_in ||
        v.completed_date > today() ||
        !v.technician_name ||
        !v.technician_notes)
    )
      ctx.addIssue({
        code: 'custom',
        message:
          'Completed jobs need technician, notes, and a completion date between arrival and today.',
      });
  });
export function today() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Australia/Melbourne',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}
export function normalisePhone(v: string) {
  const d = v.replace(/\D/g, '');
  return d.startsWith('61') ? '0' + d.slice(2) : d;
}
export function sixMonths(value: string) {
  const [y, m, d] = value.split('-').map(Number);
  const end = new Date(Date.UTC(y, m + 5 + 1, 0));
  return new Date(Date.UTC(y, m + 5, Math.min(d, end.getUTCDate()))).toISOString().slice(0, 10);
}
export function formatDate(v: string | null | undefined) {
  return v
    ? new Intl.DateTimeFormat('en-AU', {
        timeZone: 'Australia/Melbourne',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(new Date(v.length === 10 ? v + 'T00:00:00Z' : v))
    : '—';
}
export function escapeHtml(v: string) {
  return v.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );
}
