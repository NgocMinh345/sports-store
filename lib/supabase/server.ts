// Supabase client chạy phía server (API route / Server Component).
// - getSupabaseServerClient(): dùng session trong cookie của user (RLS áp dụng).
// - getSupabaseServiceClient(): dùng service role key, bypass RLS — CHỈ dùng
//   ở API route phía server, KHÔNG BAO GIỜ import file này vào component client.

import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export function isServerSupabaseConfigured(): boolean {
  return Boolean(url && anonKey);
}

export function getSupabaseServerClient(): SupabaseClient | null {
  if (!isServerSupabaseConfigured()) return null;
  const cookieStore = cookies();
  return createServerClient(url as string, anonKey as string, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          );
        } catch {
          // setAll gọi từ Server Component thì bỏ qua (middleware đã refresh)
        }
      },
    },
  });
}

export function getSupabaseServiceClient(): SupabaseClient | null {
  if (!url || !serviceKey) return null;
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
