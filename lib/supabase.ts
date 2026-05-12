import { createClient, SupabaseClient } from '@supabase/supabase-js'

// Lazy singleton: created on first call, not at import time.
// This prevents build-time crashes when env vars are absent.
let _client: SupabaseClient | null = null

export function getSupabaseServer(): SupabaseClient {
  if (_client) return _client

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY

  if (!url || !key) {
    throw new Error('Missing Supabase env vars: NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
  }

  _client = createClient(url, key, {
    auth: { persistSession: false },
  })
  return _client
}
