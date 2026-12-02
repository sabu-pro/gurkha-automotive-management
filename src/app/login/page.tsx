import { AuthForm } from '@/components/AuthForm';
import { Wrench, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { configured } from '@/lib/config';
export default async function Login({
  searchParams,
}: {
  searchParams: Promise<Record<string, string>>;
}) {
  const query = await searchParams;
  return (
    <main className="login-layout">
      <section className="login-brand">
        <div className="brand">
          <span>GURKHA</span>
          <small>AUTOMOTIVE</small>
        </div>
        <div>
          <span className="eyebrow">YOUR WORKSHOP. IN ORDER.</span>
          <h1>
            Good service starts
            <br />
            with the details.
          </h1>
          <p>
            One place for your customers, their vehicles,
            <br />
            and every service along the way.
          </p>
          <div className="login-detail">
            <Wrench size={20} /> SERVICE · REPAIR · MAINTAIN
          </div>
        </div>
        <footer>
          Sunshine North, Victoria <ArrowUpRight size={16} />
        </footer>
      </section>
      <section className="login-panel">
        <div className="login-form">
          <div className="icon-tile">
            <ShieldCheck />
          </div>
          <span className="eyebrow">STAFF WORKSPACE</span>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to manage your workshop records.</p>
          {!configured() && (
            <p className="notice">
              Setup required: add the project credentials to your local environment. Staff access is
              closed until configured.
            </p>
          )}
          {query.error && (
            <p role="alert" className="notice error">
              {query.error === 'staff'
                ? 'Your account needs active staff access.'
                : 'Your sign-in link has expired. Please try again.'}
            </p>
          )}
          {query.reset && (
            <p role="status" className="notice success">
              Password updated. Sign in with your new password.
            </p>
          )}
          <AuthForm />
          <p className="login-help">
            Authorised staff only. Need access?
            <br />
            Contact your workshop administrator.
          </p>
        </div>
        <footer>Gurkha Automotive · Workshop management</footer>
      </section>
    </main>
  );
}
