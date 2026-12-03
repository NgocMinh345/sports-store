// Kiểm tra quyền quản trị (dùng phía server, trong API route).
// Admin = email nằm trong danh sách dưới đây HOẶC profiles.is_admin = true.
// Đổi admin: sửa ADMIN_EMAILS ở đây, hoặc trong Supabase chạy:
//   update public.profiles set is_admin = true where email = '...';

import type { SupabaseClient } from "@supabase/supabase-js";

export const ADMIN_EMAILS = ["tranminh2022004@gmail.com"];

export async function isAdminUser(
  serviceClient: SupabaseClient,
  userId: string,
  email?: string | null
): Promise<boolean> {
  if (email && ADMIN_EMAILS.includes(email.trim().toLowerCase())) {
    return true;
  }
  const { data } = await serviceClient
    .from("profiles")
    .select("is_admin")
    .eq("id", userId)
    .single();
  return data?.is_admin === true;
}
