import { AuthForm } from '@/components/AuthForm';
export default function Page() {
  return (
    <main className="auth-small">
      <span className="eyebrow">GURKHA AUTOMOTIVE</span>
      <h1>Choose a new password</h1>
      <AuthForm mode="update" />
    </main>
  );
}
