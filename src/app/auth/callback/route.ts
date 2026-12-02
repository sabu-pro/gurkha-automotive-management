import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/supabase/server';
import { appUrl } from '@/lib/config';
export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get('code');
  if (code) {
    const { error } = await (await db()).auth.exchangeCodeForSession(code);
    if (!error)
      return NextResponse.redirect(
        appUrl() +
          (request.nextUrl.searchParams.get('next') === '/update-password'
            ? '/update-password'
            : '/dashboard'),
      );
  }
  return NextResponse.redirect(appUrl() + '/login?error=expired');
}
