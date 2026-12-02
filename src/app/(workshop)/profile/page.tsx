import { staff } from '@/lib/auth';
import { PageHeading } from '@/components/ui';
import { StaffControls } from '@/components/ReminderControls';
export default async function Page() {
  const { client, profile } = await staff();
  const { data, error } =
    profile.role === 'admin'
      ? await client.from('staff_profiles').select('*').order('full_name')
      : { data: [], error: null };
  if (error) throw Error('Staff unavailable');
  return (
    <>
      <PageHeading
        title="Your profile"
        description={`${profile.full_name} · ${profile.role === 'admin' ? 'Administrator' : 'Staff member'}`}
      />
      <section className="panel form-panel">
        <h2>Account security</h2>
        <p>Use the password reset link on the sign-in page to change your password securely.</p>
      </section>
      {profile.role === 'admin' && (
        <section className="panel form-panel">
          <h2>Staff access</h2>
          <p className="muted">
            Provision new accounts through Supabase Auth using the administrator guide. Access can
            be adjusted below; you cannot change your own access.
          </p>
          <div className="stack">
            {data?.map((s) => (
              <div className="staff-row" key={s.id}>
                <strong>{s.full_name}</strong>
                {s.id !== profile.id ? (
                  <StaffControls id={s.id} role={s.role} active={s.active} />
                ) : (
                  <span>Your administrator account</span>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
