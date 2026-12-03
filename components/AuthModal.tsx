"use client";

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from "@/lib/auth";

type Mode = "login" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface Props {
  open: boolean;
  /** Lý do hiện ở đầu modal, vd "Đăng nhập để thêm vào giỏ hàng". */
  reason: string;
  onClose: () => void;
  /** Gọi khi đăng nhập thành công (cha sẽ chạy tiếp hành động đang chờ). */
  onSuccess: () => void;
}

/**
 * Modal đăng nhập/đăng ký dùng cho cổng đăng nhập (thêm giỏ, thanh toán).
 * Tài khoản thật qua Supabase Auth (email + mật khẩu), không còn demo localStorage.
 */
export default function AuthModal({ open, reason, onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
  };

  const handleClose = () => {
    setError("");
    setNotice("");
    onClose();
  };

  const handleForgotPassword = async () => {
    if (!EMAIL_RE.test(email.trim())) {
      setError("Nhập email vào ô trên rồi bấm “Quên mật khẩu?” để nhận link đặt lại.");
      return;
    }
    setLoading(true);
    const result = await requestPasswordReset(email.trim());
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? "Không gửi được email đặt lại mật khẩu.");
      return;
    }
    setNotice("Đã gửi link đặt lại mật khẩu vào email của bạn. Hãy kiểm tra hộp thư.");
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setNotice("");

    if (mode === "register" && !name.trim()) {
      setError("Vui lòng nhập họ tên.");
      return;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setError("Email không hợp lệ. Ví dụ: ban@email.com");
      return;
    }
    if (password.length < 6) {
      setError("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    setLoading(true);
    if (mode === "register") {
      const result = await signUpWithEmail(name.trim(), email.trim(), password);
      setLoading(false);
      if (!result.ok) {
        setError(result.error ?? "Đăng ký thất bại. Vui lòng thử lại.");
        return;
      }
      if (result.needsConfirmation) {
        setNotice(
          "Đăng ký thành công! Hãy mở email để xác nhận tài khoản rồi đăng nhập."
        );
        setMode("login");
        setPassword("");
        return;
      }
      // Đăng ký xong đã có session → chạy tiếp hành động đang chờ.
      onSuccess();
      return;
    }

    const result = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? "Đăng nhập thất bại. Vui lòng thử lại.");
      return;
    }
    onSuccess();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label="Đăng nhập để tiếp tục"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: 0.25 }}
            className="w-full max-w-md rounded-3xl bg-white p-8 shadow-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between">
              <p className="text-xl font-black italic">
                VELO<span className="text-brand">CITY</span>
              </p>
              <button
                type="button"
                onClick={handleClose}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-300 text-lg font-bold text-ink-muted hover:border-brand hover:text-brand"
                aria-label="Đóng"
              >
                ×
              </button>
            </div>

            {reason && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-center text-sm font-semibold text-brand">
                {reason}
              </p>
            )}

            {/* Chuyển tab Đăng nhập / Đăng ký */}
            <div className="mt-4 grid grid-cols-2 gap-1 rounded-full bg-neutral-100 p-1">
              <button
                type="button"
                onClick={() => switchMode("login")}
                className={`rounded-full py-2.5 text-sm font-bold transition-colors ${
                  mode === "login"
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                className={`rounded-full py-2.5 text-sm font-bold transition-colors ${
                  mode === "register"
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                Đăng ký
              </button>
            </div>

            <h2 className="mt-5 text-center text-xl font-black">
              {mode === "login" ? "Đăng nhập" : "Tạo tài khoản mới"}
            </h2>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
              {mode === "register" && (
                <div>
                  <label htmlFor="auth-name" className="text-sm font-bold">
                    Họ tên
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    autoComplete="name"
                    className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                  />
                </div>
              )}

              <div>
                <label htmlFor="auth-email" className="text-sm font-bold">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@email.com"
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>

              <div>
                <label htmlFor="auth-password" className="text-sm font-bold">
                  Mật khẩu
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ít nhất 6 ký tự"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                    className="w-full rounded-xl border border-neutral-300 px-4 py-3 pr-12 text-sm outline-none focus:border-brand"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-ink-muted hover:text-brand"
                  >
                    {showPassword ? "Ẩn" : "Hiện"}
                  </button>
                </div>
              </div>

              {mode === "login" && (
                <p className="text-right">
                  <button
                    type="button"
                    onClick={handleForgotPassword}
                    disabled={loading}
                    className="text-xs font-bold text-brand hover:underline disabled:opacity-60"
                  >
                    Quên mật khẩu?
                  </button>
                </p>
              )}

              {notice && (
                <p className="rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
                  {notice}
                </p>
              )}
              {error && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-brand py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
              >
                {loading
                  ? mode === "login"
                    ? "Đang đăng nhập..."
                    : "Đang đăng ký..."
                  : mode === "login"
                    ? "Đăng nhập"
                    : "Đăng ký"}
              </button>
            </form>

            <p className="mt-4 text-center text-xs leading-relaxed text-ink-muted">
              Tài khoản thật lưu trên máy chủ (Supabase Auth) — đăng nhập ở
              máy nào cũng thấy đơn hàng và yêu thích của bạn.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
