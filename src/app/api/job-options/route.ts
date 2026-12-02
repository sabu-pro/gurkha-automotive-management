import { apiStaff } from '@/lib/auth';
import { configured } from '@/lib/config';
import { z } from 'zod';
export async function GET(request: Request) {
  if (!configured()) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const auth = await apiStaff();
  if (!auth) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const params = new URL(request.url).searchParams,
    q = params.get('q')?.trim().slice(0, 100),
    selected = params.get('customer');
  let ids: string[] | undefined;
  if (q && q.length >= 2) {
    const { data, error } = await auth.client.rpc('search_records', { p_query: q });
    if (error) return Response.json({ error: 'Unavailable' }, { status: 500 });
    ids = [...new Set(data.map((row) => row.customer_id))];
  }
  if (z.uuid().safeParse(selected).success) ids = [...new Set([...(ids || []), selected!])];
  let customerQuery = auth.client
    .from('customers')
    .select('*')
    .is('archived_at', null)
    .order('full_name')
    .limit(1000);
  let vehicleQuery = auth.client
    .from('vehicles')
    .select('*')
    .is('archived_at', null)
    .order('registration')
    .limit(1000);
  if (ids) {
    const filter = ids.length ? ids : ['00000000-0000-0000-0000-000000000000'];
    customerQuery = customerQuery.in('id', filter);
    vehicleQuery = vehicleQuery.in('customer_id', filter);
  }
  const [c, v] = await Promise.all([customerQuery, vehicleQuery]);
  if (c.error || v.error) return Response.json({ error: 'Unavailable' }, { status: 500 });
  return Response.json(
    { customers: c.data, vehicles: v.data },
    { headers: { 'Cache-Control': 'private, no-store' } },
  );
}
