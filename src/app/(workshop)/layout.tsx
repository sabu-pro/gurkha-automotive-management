import { staff } from '@/lib/auth';
import { configured } from '@/lib/config';
import { redirect } from 'next/navigation';
import { Shell } from '@/components/Shell';
export const dynamic = 'force-dynamic';
export default async function Layout({ children }: { children: React.ReactNode }) {
  if (!configured()) redirect('/login');
  const { profile } = await staff();
  return (
    <Shell name={profile.full_name} role={profile.role}>
      {children}
    </Shell>
  );
}
