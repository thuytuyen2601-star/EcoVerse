import { createClient } from '@supabase/supabase-js';

/** Đọc biến môi trường công khai; an toàn cả khi chạy ngoài trình duyệt (kiểm thử Node). */
const env = (import.meta as { env?: Record<string, string | undefined> }).env ?? {};
const supabaseUrl = env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = env.VITE_SUPABASE_ANON_KEY?.trim();

/** Optional public client. Never put a service-role key in a Vite environment variable. */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;
