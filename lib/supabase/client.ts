// Supabase client chạy trên trình duyệt (dùng @supabase/ssr).
// Khi chưa cấu hình biến môi trường thì trả về null — các component phải
// tự hiện thông báo "chưa cấu hình database" thay vì crash.

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
  if (!url || !key) return false;
  // URL/key giả dùng lúc build hoặc chạy thử khi chưa có project thật
  // (vd placeholder.supabase.co, your-project-ref) thì coi như chưa cấu hình.
  if (
    url.includes("placeholder") ||
    url.includes("your-project-ref") ||
    key.includes("placeholder")
  ) {
    return false;
  }
  return true;
}

let browserClient: SupabaseClient | null = null;

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (!browserClient) {
    browserClient = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL as string,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string
    );
  }
  return browserClient;
}
