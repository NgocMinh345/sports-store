"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "@/lib/auth-context";
import {
  getWishlistIds,
  toggleWishlistInDb,
} from "@/lib/wishlist";

interface WishlistContextValue {
  ids: string[];
  count: number;
  isWishlisted: (productId: string) => boolean;
  toggle: (productId: string) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    if (!user) {
      setIds([]);
      return;
    }
    let alive = true;
    void getWishlistIds().then((list) => {
      if (alive) setIds(list);
    });
    return () => {
      alive = false;
    };
  }, [user]);

  const toggle = useCallback((productId: string) => {
    if (!user) return;
    void toggleWishlistInDb(productId).then((next) => {
      if (next === null) return;
      setIds((prev) =>
        next
          ? [...prev, productId]
          : prev.filter((id) => id !== productId)
      );
    });
  }, [user]);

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
