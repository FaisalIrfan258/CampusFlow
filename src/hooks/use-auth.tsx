import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import type { PropsWithChildren } from 'react';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { supabase } from '@/lib/supabase';

interface AuthContextValue {
  isLoading: boolean;
  session: Session | null;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(supabase));

  useEffect(() => {
    if (!supabase) {
      return;
    }
    const client = supabase;
    void client.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setIsLoading(false);
    });
    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setIsLoading(false);
    });
    const handleUrl = async (url: string) => {
      const parsed = Linking.parse(url);
      const code =
        typeof parsed.queryParams?.code === 'string'
          ? parsed.queryParams.code
          : null;
      if (code) {
        await client.auth.exchangeCodeForSession(code);
        return;
      }
      const params = new URLSearchParams(url.split('#')[1] ?? '');
      const accessToken = params.get('access_token');
      const refreshToken = params.get('refresh_token');
      if (accessToken && refreshToken)
        await client.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken,
        });
    };
    void Linking.getInitialURL().then((url) => {
      if (url) void handleUrl(url);
    });
    const linkSubscription = Linking.addEventListener('url', ({ url }) => {
      void handleUrl(url);
    });
    return () => {
      data.subscription.unsubscribe();
      linkSubscription.remove();
    };
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      isLoading,
      session,
      signOut: async () => {
        if (supabase) await supabase.auth.signOut();
      },
    }),
    [isLoading, session],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth must be used inside AuthProvider.');
  return value;
}
