import { AuthForm } from '@/components/AuthForm';
export default function Page() {
  return (
    <main className="auth-small">
      <span className="eyebrow">GURKHA AUTOMOTIVE</span>
      <h1>Reset your password</h1>
      <p className="muted">We’ll email a secure reset link to your account.</p>
      <AuthForm mode="reset" />
    </main>
  );
}
