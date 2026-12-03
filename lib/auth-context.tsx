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
import { AUTH_EVENT, getSession, type SessionUser } from "@/lib/auth";

interface AuthContextValue {
  user: SessionUser | null;
  /**
   * Chạy `action` chỉ khi đã đăng nhập. Chưa đăng nhập thì mở modal đăng
   * nhập với lý do `reason`; đăng nhập thành công sẽ tự chạy `action`.
   * Phiên đăng nhập đã lưu sẵn trong localStorage (key `velocity-user`)
   * nên qua refresh trang vẫn còn, không cần lưu thêm.
   */
  requireAuth: (reason: string, action: () => void) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [reason, setReason] = useState("");
  const pendingRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const read = () => setUser(getSession());
    read();
    window.addEventListener(AUTH_EVENT, read);
    return () => window.removeEventListener(AUTH_EVENT, read);
  }, []);

  const requireAuth = useCallback((reasonText: string, action: () => void) => {
    if (getSession()) {
      action();
      return;
    }
    pendingRef.current = action;
    setReason(reasonText);
    setModalOpen(true);
  }, []);

  const handleSuccess = useCallback(() => {
    const action = pendingRef.current;
    pendingRef.current = null;
    setModalOpen(false);
    setUser(getSession());
    if (action) action();
  }, []);

  const handleClose = useCallback(() => {
    pendingRef.current = null;
    setModalOpen(false);
  }, []);

  return (
    <AuthContext.Provider value={{ user, requireAuth }}>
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
