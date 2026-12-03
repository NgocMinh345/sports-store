"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import AuthModal from "@/components/AuthModal";
import { ADMIN_EMAILS } from "@/lib/supabase/admin";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import type { SessionUser } from "@/lib/auth";

interface AuthContextValue {
  user: SessionUser | null;
  isAdmin: boolean;
  /** Đang nạp session lần đầu (tránh hiện cổng đăng nhập nhầm). */
  loading: boolean;
  /** Supabase đã được cấu hình chưa (biến môi trường). */
  configured: boolean;
  /**
   * Chạy `action` chỉ khi đã đăng nhập. Chưa đăng nhập thì mở modal đăng
   * nhập với lý do `reason`; đăng nhập thành công sẽ tự chạy `action`.
   */
  requireAuth: (reason: string, action: () => void) => void;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [reason, setReason] = useState("");
  const pendingRef = useRef<(() => void) | null>(null);
  const configured = isSupabaseConfigured();

  const loadProfile = useCallback(
    async (userId: string, email: string, fallbackName: string) => {
      const supabase = getSupabaseBrowserClient();
      let displayName = fallbackName;
      let admin = ADMIN_EMAILS.includes(email.trim().toLowerCase());
      if (supabase) {
        const { data } = await supabase
          .from("profiles")
          .select("display_name, is_admin")
          .eq("id", userId)
          .single();
        if (data?.display_name) displayName = data.display_name;
        if (data?.is_admin === true) admin = true;
      }
      setUser({ id: userId, name: displayName, email });
      setIsAdmin(admin);
    },
    []
  );

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setLoading(false);
      return;
    }

    let alive = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!alive) return;
      const u = data.session?.user;
      if (u?.email) {
        const meta = u.user_metadata as Record<string, unknown> | null;
        const fallback =
          typeof meta?.display_name === "string" && meta.display_name
            ? meta.display_name
            : u.email.split("@")[0];
        void loadProfile(u.id, u.email, fallback).finally(() =>
          setLoading(false)
        );
      } else {
        setLoading(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        const u = session?.user;
        if (u?.email) {
          const meta = u.user_metadata as Record<string, unknown> | null;
          const fallback =
            typeof meta?.display_name === "string" && meta.display_name
              ? meta.display_name
              : u.email.split("@")[0];
          void loadProfile(u.id, u.email, fallback);
        } else {
          setUser(null);
          setIsAdmin(false);
        }
      }
    );

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const requireAuth = useCallback((reasonText: string, action: () => void) => {
    if (getSupabaseBrowserClient() === null) {
      // Chưa cấu hình Supabase: vẫn mở modal để hiện hướng dẫn.
      pendingRef.current = null;
      setReason(reasonText);
      setModalOpen(true);
      return;
    }
    // Kiểm tra session thật (tránh dùng state cũ sau khi hết hạn).
    void getSupabaseBrowserClient()
      ?.auth.getSession()
      .then(({ data }) => {
        if (data.session?.user) {
          action();
        } else {
          pendingRef.current = action;
          setReason(reasonText);
          setModalOpen(true);
        }
      });
  }, []);

  const handleSuccess = useCallback(() => {
    const action = pendingRef.current;
    pendingRef.current = null;
    setModalOpen(false);
    if (action) action();
  }, []);

  const handleClose = useCallback(() => {
    pendingRef.current = null;
    setModalOpen(false);
  }, []);

  const signOut = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAdmin, loading, configured, requireAuth, signOut }}
    >
      {children}
      <AuthModal
        open={modalOpen}
        reason={reason}
        onClose={handleClose}
        onSuccess={handleSuccess}
      />
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth phải được dùng bên trong <AuthProvider>");
  return ctx;
}
