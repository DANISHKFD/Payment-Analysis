import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(url && anonKey)

// Falls back to a placeholder so createClient never throws at module-eval
// time (which would crash the whole app with a blank page before React
// even mounts). AppShell checks isSupabaseConfigured and shows setup
// instructions instead of rendering pages that would fail to fetch.
export const supabase = createClient(
  url || 'https://placeholder.supabase.co',
  anonKey || 'placeholder-anon-key',
)
