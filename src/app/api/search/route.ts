import { apiStaff } from '@/lib/auth';
import { configured } from '@/lib/config';
export async function GET(request: Request) {
  if (!configured()) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const auth = await apiStaff();
  if (!auth) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const q = new URL(request.url).searchParams.get('q')?.trim().slice(0, 100) || '';
  if (q.length < 2) return Response.json([]);
  const { data, error } = await auth.client.rpc('search_records', { p_query: q });
  return Response.json(error ? { error: 'Search unavailable' } : data, {
    status: error ? 500 : 200,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
