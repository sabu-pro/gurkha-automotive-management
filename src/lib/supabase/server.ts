import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { publicConfig } from '@/lib/config';
import type { Database } from './database';
export async function db() {
  const jar = await cookies();
  const { url, key } = publicConfig();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(values) {
        try {
          values.forEach(({ name, value, options }) =>
            jar.set(name, value, {
              ...options,
              sameSite: 'lax',
              secure: process.env.NODE_ENV === 'production',
            }),
          );
        } catch {
          /* Server components refresh through proxy. */
        }
      },
    },
  });
}
