'use client';
import { useActionState } from 'react';
import Link from 'next/link';
import { login, resetPassword, updatePassword } from '@/app/auth/actions';
export function AuthForm({ mode = 'login' }: { mode?: 'login' | 'reset' | 'update' }) {
  const [state, action, pending] = useActionState(
    mode === 'login' ? login : mode === 'reset' ? resetPassword : updatePassword,
    {},
  );
  return (
    <form action={action} className="stack">
      {mode !== 'update' && (
        <label>
          Email address
          <input
            name="email"
            type="email"
            autoComplete="email"
            required
            placeholder="you@gurkhaautomotive.com.au"
          />
        </label>
      )}
      {mode !== 'reset' && (
        <label>
          {mode === 'update' ? 'New password' : 'Password'}
          <input
            name="password"
            type="password"
            autoComplete={mode === 'update' ? 'new-password' : 'current-password'}
            minLength={mode === 'update' ? 12 : undefined}
            required
          />
        </label>
      )}
      {state.error && (
        <p className="notice error" role="alert">
          {state.error}
        </p>
      )}
      {state.success && (
        <p className="notice success" role="status">
          {state.success}
        </p>
      )}
      <button disabled={pending} className="button primary">
        {pending
          ? 'Please wait…'
          : mode === 'login'
            ? 'Sign in to your workspace'
            : mode === 'reset'
              ? 'Send reset link'
              : 'Save new password'}
      </button>
      <Link className="text-link" href={mode === 'login' ? '/reset-password' : '/login'}>
        {mode === 'login' ? 'Forgot your password?' : 'Back to sign in'}
      </Link>
    </form>
  );
}
