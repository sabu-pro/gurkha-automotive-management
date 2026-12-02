import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { publicConfig } from '@/lib/config';
import type { Database } from './database';
export function adminDb() {
  const { url } = publicConfig();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error('Server configuration incomplete');
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
