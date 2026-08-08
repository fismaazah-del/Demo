import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';
import { getErrorMessage } from '../api/client';

export function LoginPage() {
  const { user, loadConfig, devLogin, googleEnabled, devLoginEnabled } = useAuthStore();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  useEffect(() => {
    if (user) navigate('/dashboard');
  }, [user, navigate]);

  async function handleDevLogin(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await devLogin(email, name);
      navigate('/dashboard');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col items-center px-4 py-20">
      <h1 className="text-2xl font-bold text-slate-900">Log in to the Purpose Discovery Platform</h1>
      <p className="mt-2 text-center text-sm text-slate-600">
        Your responses are used only to build your evidence-based Gift Discovery report.
      </p>

      <div className="mt-8 w-full rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        {googleEnabled && (
          <a
            href="/api/auth/google"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 font-medium text-slate-700 hover:bg-slate-50"
          >
            Continue with Google
          </a>
        )}

        {googleEnabled && devLoginEnabled && (
          <div className="my-5 flex items-center gap-3 text-xs text-slate-400">
            <div className="h-px flex-1 bg-slate-200" />
            OR
            <div className="h-px flex-1 bg-slate-200" />
          </div>
        )}

        {devLoginEnabled ? (
          <form onSubmit={handleDevLogin} className="flex flex-col gap-3">
            <p className="text-xs text-slate-500">
              Development login (Google OAuth credentials are not configured in this environment).
            </p>
            <input
              type="text"
              required
              placeholder="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
            <input
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-brand-700 px-4 py-2.5 font-semibold text-white hover:bg-brand-800 disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Continue'}
            </button>
          </form>
        ) : (
          !googleEnabled && (
            <p className="text-sm text-slate-500">
              No sign-in method is currently configured. Set GOOGLE_CLIENT_ID/SECRET or ENABLE_DEV_LOGIN.
            </p>
          )
        )}
      </div>
    </div>
  );
}
