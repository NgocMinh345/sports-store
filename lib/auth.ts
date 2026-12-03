// Đăng nhập/đăng ký thật bằng Supabase Auth (email + mật khẩu).
// Tài khoản và phiên đăng nhập nằm trong Supabase (auth.users + cookie),
// KHÔNG còn lưu trong localStorage như bản demo cũ.
//
// Lưu ý: Supabase mặc định yêu cầu xác nhận email. Xem DYNAMIC_SETUP.md
// để tắt "Confirm email" nếu muốn đăng ký xong đăng nhập được ngay.

import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

const NOT_CONFIGURED =
  "Chưa cấu hình database. Làm theo hướng dẫn trong DYNAMIC_SETUP.md để tạo project Supabase và điền biến môi trường.";

function mapAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) {
    return "Email hoặc mật khẩu không đúng. Vui lòng thử lại.";
  }
  if (m.includes("user already registered") || m.includes("already exists")) {
    return "Email này đã được đăng ký. Hãy đăng nhập.";
  }
  if (m.includes("email not confirmed")) {
    return "Email chưa được xác nhận. Hãy kiểm tra hộp thư của bạn.";
  }
  if (m.includes("password should be at least")) {
    return "Mật khẩu phải có ít nhất 6 ký tự.";
  }
  if (m.includes("rate limit")) {
    return "Bạn thao tác quá nhanh. Hãy đợi một lát rồi thử lại.";
  }
  return message || "Đã xảy ra lỗi. Vui lòng thử lại.";
}

export function getAuthErrorMessage(error: { message?: string } | null): string {
  if (!error) return "";
  return mapAuthError(error.message ?? "");
}

/** Đăng ký tài khoản mới. Thành công ngay nếu Supabase tắt xác nhận email. */
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<{ ok: boolean; needsConfirmation?: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };
  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: { data: { display_name: name.trim() } },
  });
  if (error) return { ok: false, error: mapAuthError(error.message) };
  // Không có session trả về = Supabase đang bắt xác nhận email.
  if (!data.session) return { ok: true, needsConfirmation: true };
  return { ok: true };
}

/** Đăng nhập bằng email + mật khẩu. */
export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ ok: boolean; user?: SessionUser; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error || !data.user) {
    return { ok: false, error: mapAuthError(error?.message ?? "") };
  }
  const meta = data.user.user_metadata as Record<string, unknown> | null;
  const displayName =
    typeof meta?.display_name === "string" && meta.display_name
      ? meta.display_name
      : data.user.email?.split("@")[0] ?? "";
  return {
    ok: true,
    user: { id: data.user.id, name: displayName, email: data.user.email ?? "" },
  };
}

/** Đăng xuất (xóa session Supabase trong cookie). */
export async function signOut(): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;
  await supabase.auth.signOut();
}

/** Gửi email đặt lại mật khẩu (link Supabase mặc định). */
export async function requestPasswordReset(
  email: string
): Promise<{ ok: boolean; error?: string }> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return { ok: false, error: NOT_CONFIGURED };
  const { error } = await supabase.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    { redirectTo: `${window.location.origin}/login` }
  );
  if (error) return { ok: false, error: mapAuthError(error.message) };
  return { ok: true };
}

export function isAuthConfigured(): boolean {
  return isSupabaseConfigured();
}
