import { LockKeyhole, Mail, UserRound } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { authCallbackUrl } from '@/constants/auth';
import { supabase, supabaseConfigurationError } from '@/lib/supabase';

export function AuthPage() {
  const [mode, setMode] = useState<'forgot' | 'signIn' | 'signUp'>('signIn');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!supabase) {
      setMessage(supabaseConfigurationError ?? 'Supabase is not configured.');
      return;
    }
    if (!email.includes('@')) {
      setMessage('Enter a valid email address.');
      return;
    }
    if (mode === 'forgot') {
      setBusy(true);
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: authCallbackUrl,
      });
      setBusy(false);
      setMessage(
        error
          ? error.message
          : 'If an account exists, a reset link is on its way.',
      );
      return;
    }
    if (
      (mode === 'signIn' && password.length < 6) ||
      (mode === 'signUp' && password.length < 8)
    ) {
      setMessage(
        mode === 'signUp'
          ? 'Use a password of at least 8 characters.'
          : 'Enter your password.',
      );
      return;
    }
    if (mode === 'signUp' && name.trim().length < 2) {
      setMessage('Enter your full name.');
      return;
    }
    setBusy(true);
    const result =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({
            email,
            password,
            options: {
              data: { full_name: name.trim() },
              emailRedirectTo: authCallbackUrl,
            },
          });
    setBusy(false);
    if (result.error) {
      setMessage(result.error.message);
      return;
    }
    if (mode === 'signUp' && !result.data.session)
      setMessage('Check your email to confirm your account, then sign in.');
  };
  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="brand-mark">CF</span>
        <span className="eyebrow">CampusFlow</span>
        <h1>
          {mode === 'signIn'
            ? 'Welcome back.'
            : mode === 'signUp'
              ? 'Create your space.'
              : 'Reset your password.'}
        </h1>
        <p>
          {mode === 'forgot'
            ? 'We’ll email you a secure link to choose a new password.'
            : 'Your deadlines follow you securely across CampusFlow devices.'}
        </p>
        {mode === 'signUp' ? (
          <label>
            <span>Full name</span>
            <div>
              <UserRound size={18} />
              <input
                autoComplete="name"
                onChange={(event) => setName(event.target.value)}
                value={name}
              />
            </div>
          </label>
        ) : null}
        <label>
          <span>Email address</span>
          <div>
            <Mail size={18} />
            <input
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
              type="email"
              value={email}
            />
          </div>
        </label>
        {mode !== 'forgot' ? (
          <label>
            <span>Password</span>
            <div>
              <LockKeyhole size={18} />
              <input
                autoComplete={
                  mode === 'signIn' ? 'current-password' : 'new-password'
                }
                minLength={8}
                onChange={(event) => setPassword(event.target.value)}
                type="password"
                value={password}
              />
            </div>
          </label>
        ) : null}
        {mode === 'signIn' ? (
          <button
            className="text-button auth-forgot"
            onClick={() => {
              setMessage('');
              setMode('forgot');
            }}
            type="button"
          >
            Forgot password?
          </button>
        ) : null}
        {message ? (
          <div className="auth-message" role="status">
            {message}
          </div>
        ) : null}
        <button className="primary-button" disabled={busy} type="submit">
          {busy
            ? 'Please wait…'
            : mode === 'forgot'
              ? 'Send reset link'
              : mode === 'signIn'
                ? 'Sign in'
                : 'Create account'}
        </button>
        <button
          className="text-button auth-switch"
          onClick={() => {
            setMessage('');
            setMode(mode === 'signIn' ? 'signUp' : 'signIn');
          }}
          type="button"
        >
          {mode === 'signIn'
            ? 'New here? Create an account'
            : mode === 'signUp'
              ? 'Already registered? Sign in'
              : 'Back to sign in'}
        </button>
      </form>
    </main>
  );
}
