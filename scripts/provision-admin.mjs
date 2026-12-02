import nextEnv from '@next/env';
import { createClient } from '@supabase/supabase-js';
import { randomBytes } from 'node:crypto';
nextEnv.loadEnvConfig(process.cwd());
if (process.env.NEXT_PUBLIC_SUPABASE_URL !== 'https://pvpvgbxtgbowwjenuwmn.supabase.co')
  throw Error('Wrong project');
const email = process.argv[2],
  name = process.argv[3];
if (!email || !name) throw Error('Provide the approved administrator email and display name');
const client = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { persistSession: false } },
);
let existing = null;
for (let page = 1; ; page++) {
  const { data, error } = await client.auth.admin.listUsers({ page, perPage: 100 });
  if (error) throw Error('Unable to inspect Auth accounts');
  existing = data.users.find((u) => u.email?.toLowerCase() === email.toLowerCase());
  if (existing || data.users.length < 100) break;
}
if (!existing) {
  const { data, error } = await client.auth.admin.createUser({
    email,
    password: randomBytes(48).toString('base64url'),
    email_confirm: true,
  });
  if (error) throw Error('Unable to provision administrator');
  existing = data.user;
}
const { data: profile } = await client
  .from('staff_profiles')
  .select('id,role')
  .eq('id', existing.id)
  .maybeSingle();
if (!profile) {
  const { error } = await client
    .from('staff_profiles')
    .insert({ id: existing.id, full_name: name, role: 'admin', active: true });
  if (error) throw Error('Unable to provision staff membership');
} else if (profile.role !== 'admin')
  throw Error('Existing membership requires explicit role review');
console.log(
  'Administrator provisioned. No password was printed or saved. Use the password-reset flow to choose a private password. No invitation email was sent.',
);
