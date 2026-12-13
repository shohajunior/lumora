import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export function getSupabase(): SupabaseClient {
  client ??= createClient(import.meta.env.VITE_SUPABASE_URL || 'https://demo.invalid', import.meta.env.VITE_SUPABASE_ANON_KEY || 'demo', {
    auth: { persistSession: true, autoRefreshToken: true },
  })
  return client
}
