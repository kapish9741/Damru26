// the Supabase client that carries the multiplayer campus (Supabase Realtime)
import { createClient } from '../../lib/supabase.js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';

let client = null;
export function supabase() {
  if (!client && SUPABASE_URL && SUPABASE_KEY) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      realtime: { params: { eventsPerSecond: 10 } },
    });
  }
  return client;
}
