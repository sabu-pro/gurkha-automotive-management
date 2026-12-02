import { z } from 'zod';
import { apiStaff } from '@/lib/auth';
import { configured } from '@/lib/config';
import { generateJobPdf } from '@/lib/pdf';
import type { Job } from '@/lib/types';
export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!configured()) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const auth = await apiStaff();
  if (!auth) return Response.json({ error: 'Unauthorised' }, { status: 401 });
  const { id } = await params;
  if (!z.uuid().safeParse(id).success)
    return Response.json({ error: 'Not found' }, { status: 404 });
  const { data, error } = await auth.client.from('job_cards').select('*').eq('id', id).single();
  if (error || !data) return Response.json({ error: 'Not found' }, { status: 404 });
  const file = await generateJobPdf(data as Job, process.env.BUSINESS_ADDRESS);
  const attachment = new URL(request.url).searchParams.get('download') === '1';
  return new Response(new Uint8Array(file), {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${attachment ? 'attachment' : 'inline'}; filename="Gurkha-Automotive-Job-Card-${data.job_number}.pdf"`,
      'Cache-Control': 'private, no-store, max-age=0',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
