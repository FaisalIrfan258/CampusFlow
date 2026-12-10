import { LockKeyhole } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';

import { useAuth } from '@/hooks/use-auth';
import type { AppRoute } from '@/hooks/use-route';
import { supabase } from '@/lib/supabase';

interface PasswordPageProps {
  navigate: (route: AppRoute) => void;
  recovery?: boolean;
}

export function PasswordPage({
  navigate,
  recovery = false,
}: PasswordPageProps) {
  const { finishPasswordRecovery, signOut } = useAuth();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (password.length < 8) {
      setMessage('Use at least 8 characters.');
      return;
    }
    if (password !== confirmation) {
      setMessage('The passwords do not match.');
      return;
    }
    if (!supabase) {
      setMessage('Supabase is not configured.');
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      setMessage(error.message);
      return;
    }
    finishPasswordRecovery();
    if (recovery) {
      await signOut();
      return;
    }
    navigate('tasks');
  };
  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <span className="brand-mark">
          <LockKeyhole size={20} />
        </span>
        <span className="eyebrow">Account security</span>
        <h1>{recovery ? 'Choose a new password.' : 'Change your password.'}</h1>
        <p>Use a unique password with at least eight characters.</p>
        <label>
          <span>New password</span>
          <div>
            <LockKeyhole size={18} />
            <input
              autoComplete="new-password"
              onChange={(event) => setPassword(event.target.value)}
              type="password"
              value={password}
            />
          </div>
        </label>
        <label>
          <span>Confirm new password</span>
          <div>
            <LockKeyhole size={18} />
            <input
              autoComplete="new-password"
              onChange={(event) => setConfirmation(event.target.value)}
              type="password"
              value={confirmation}
            />
          </div>
        </label>
        {message ? (
          <div className="auth-message" role="alert">
            {message}
          </div>
        ) : null}
        <button className="primary-button" disabled={busy} type="submit">
          {busy ? 'Updating…' : recovery ? 'Reset password' : 'Change password'}
        </button>
        {!recovery ? (
          <button
            className="text-button auth-switch"
            onClick={() => navigate('tasks')}
            type="button"
          >
            Cancel
          </button>
        ) : null}
      </form>
    </main>
  );
}
