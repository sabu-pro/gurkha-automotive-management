import { AuthForm } from '@/components/AuthForm';
import { BrandLogo } from '@/components/BrandLogo';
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
          <BrandLogo />
        </div>
        <div>
          <span className="eyebrow">Gurkha Automotive · Staff access</span>
          <h1>
            Your workshop.
            <br />
            Every service, recorded.
          </h1>
          <p>
            Customers, vehicles and job cards,
            <br />
            together in one workspace.
          </p>
          <div className="login-detail">Service / Repair / Maintenance</div>
        </div>
        <footer>23 Whitehill Avenue · Sunshine North, Victoria</footer>
      </section>
      <section className="login-panel">
        <div className="login-form">
          <div className="login-mobile-brand">
            <BrandLogo />
          </div>
          <span className="eyebrow">Staff sign in</span>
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
