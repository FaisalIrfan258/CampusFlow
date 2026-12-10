import { LockKeyhole, Mail } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { supabase, supabaseConfigurationError } from '@/lib/supabase';

export function AuthPage() {
  const [mode, setMode] = useState<'signIn' | 'signUp'>('signIn');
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
    if (!email.includes('@') || password.length < 6) {
      setMessage(
        'Enter a valid email and a password of at least 6 characters.',
      );
      return;
    }
    setBusy(true);
    const result =
      mode === 'signIn'
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password });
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
        <h1>{mode === 'signIn' ? 'Welcome back.' : 'Create your space.'}</h1>
        <p>Your deadlines follow you securely across CampusFlow devices.</p>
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
        <label>
          <span>Password</span>
          <div>
            <LockKeyhole size={18} />
            <input
              autoComplete={
                mode === 'signIn' ? 'current-password' : 'new-password'
              }
              minLength={6}
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              value={password}
            />
          </div>
        </label>
        {message ? (
          <div className="auth-message" role="status">
            {message}
          </div>
        ) : null}
        <button className="primary-button" disabled={busy} type="submit">
          {busy
            ? 'Please wait…'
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
            : 'Already registered? Sign in'}
        </button>
      </form>
    </main>
  );
}
