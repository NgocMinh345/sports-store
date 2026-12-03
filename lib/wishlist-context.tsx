"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { AUTH_EVENT, getSession } from "@/lib/auth";
import {
  WISHLIST_EVENT,
  getWishlist,
  toggleWishlist as toggleStored,
} from "@/lib/wishlist";

interface WishlistContextValue {
  ids: string[];
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggle: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  const reload = useCallback(() => {
    const email = getSession()?.email;
    setIds(email ? getWishlist(email) : []);
  }, []);

  useEffect(() => {
    reload();
    window.addEventListener(AUTH_EVENT, reload);
    window.addEventListener(WISHLIST_EVENT, reload);
    return () => {
      window.removeEventListener(AUTH_EVENT, reload);
      window.removeEventListener(WISHLIST_EVENT, reload);
    };
  }, [reload]);

  const toggle = useCallback((productId: string) => {
    const email = getSession()?.email;
    if (!email) return;
    toggleStored(email, productId);
    // reload chạy qua WISHLIST_EVENT; cập nhật ngay cho mượt
    setIds(getWishlist(email));
  }, []);

  const value: WishlistContextValue = {
    ids,
    count: ids.length,
    isWishlisted: useCallback((id: string) => ids.includes(id), [ids]),
    toggle,
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist(): WishlistContextValue {
  const ctx = useContext(WishlistContext);
  if (!ctx) {
    throw new Error("useWishlist phải được dùng bên trong <WishlistProvider>");
  }
  return ctx;
}
