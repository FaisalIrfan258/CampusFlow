import { createClient } from '@supabase/supabase-js';

const url = (
  import.meta.env.PUBLIC_SUPABASE_URL ??
  import.meta.env.EXPO_PUBLIC_SUPABASE_URL ??
  import.meta.env.VITE_SUPABASE_URL
)?.trim();
const key = (
  import.meta.env.PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
)?.trim();

export const supabaseConfigurationError =
  !url || !key
    ? 'Supabase is not configured. Add the public project URL and publishable key to webapp/.env.'
    : null;

export const supabase =
  url && key
    ? createClient(url, key, {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      })
    : null;
