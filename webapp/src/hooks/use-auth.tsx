import type { Session } from '@supabase/supabase-js';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/lib/supabase';

interface AuthValue {
  finishPasswordRecovery: () => void;
  isLoading: boolean;
  isPasswordRecovery: boolean;
  session: Session | null;
  signOut: () => Promise<void>;
}
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
  useEffect(() => {
    if (!supabase) {
      return;
    }
    void supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setIsPasswordRecovery(true);
      setIsLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  const value = useMemo<AuthValue>(
    () => ({
      finishPasswordRecovery: () => setIsPasswordRecovery(false),
      isLoading,
      isPasswordRecovery,
      session,
      signOut: async () => {
        if (supabase) await supabase.auth.signOut();
      },
    }),
    [isLoading, isPasswordRecovery, session],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
