"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  requestPasswordReset,
  signInWithEmail,
  signUpWithEmail,
} from "@/lib/auth";
import { useAuth } from "@/lib/auth-context";

type Mode = "login" | "register";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { user, configured } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  // Đã đăng nhập thì về trang chủ.
  useEffect(() => {
    if (user) router.push("/");
  }, [user, router]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setNotice("");
    setPassword("");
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
        setMode("login");
        setPassword("");
        setNotice(
          "Đăng ký thành công! Hãy mở email để xác nhận tài khoản rồi đăng nhập."
        );
        return;
      }
      router.push("/");
      return;
    }

    const result = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (!result.ok) {
      setError(result.error ?? "Đăng nhập thất bại. Vui lòng thử lại.");
      return;
    }
    router.push("/");
  };

  return (
    <div className="mx-auto flex max-w-7xl justify-center px-4 py-14 sm:px-6 lg:px-8">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="w-full max-w-md rounded-3xl border border-neutral-100 bg-white p-8 shadow-card"
      >
        <p className="text-center text-2xl font-black italic">
          VELO<span className="text-brand">CITY</span>
        </p>

        {!configured && (
          <p className="mt-5 rounded-lg bg-amber-50 px-3 py-2 text-center text-sm font-semibold text-amber-700">
            Chưa cấu hình database — đăng nhập sẽ không hoạt động cho tới khi
            điền biến môi trường Supabase (xem DYNAMIC_SETUP.md).
          </p>
        )}

        {/* Chuyển tab Đăng nhập / Đăng ký */}
        <div className="mt-6 grid grid-cols-2 gap-1 rounded-full bg-neutral-100 p-1">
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

        <h1 className="mt-6 text-center text-2xl font-black">
          {mode === "login" ? "Đăng nhập" : "Tạo tài khoản mới"}
        </h1>
        <p className="mt-1 text-center text-sm text-ink-muted">
          {mode === "login"
            ? "Đăng nhập bằng tài khoản bạn đã đăng ký để theo dõi đơn hàng và nhận ưu đãi thành viên."
            : "Đăng ký tài khoản để mua sắm, theo dõi đơn hàng và nhận ưu đãi thành viên."}
        </p>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4" noValidate>
          {mode === "register" && (
            <div>
              <label htmlFor="name" className="text-sm font-bold">
                Họ tên
              </label>
              <input
                id="name"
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
            <label htmlFor="email" className="text-sm font-bold">
              Email
            </label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ban@email.com"
              autoComplete="email"
              className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
            />
          </div>

          <div>
            <label htmlFor="password" className="text-sm font-bold">
              Mật khẩu
            </label>
            <div className="relative mt-1.5">
              <input
                id="password"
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

        <p className="mt-5 text-center text-xs leading-relaxed text-ink-muted">
          Tài khoản thật lưu trên máy chủ (Supabase Auth) — đăng nhập ở máy
          nào cũng thấy đơn hàng và yêu thích của bạn.
        </p>
        <p className="mt-2 text-center text-sm">
          {mode === "login" ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <button
            type="button"
            onClick={() =>
              switchMode(mode === "login" ? "register" : "login")
            }
            className="font-bold text-brand hover:underline"
          >
            {mode === "login" ? "Đăng ký ngay" : "Đăng nhập"}
          </button>
        </p>
        <p className="mt-3 text-center text-sm">
          <Link href="/" className="font-bold text-ink-muted hover:text-brand">
            ← Tiếp tục mua sắm
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
