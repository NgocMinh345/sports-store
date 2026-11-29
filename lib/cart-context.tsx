"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "./data";

export interface CartItem {
  product: Product;
  size: string;
  color: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  count: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (product: Product, size: string, color: string, quantity?: number) => void;
  removeItem: (productId: string, size: string, color: string) => void;
  updateQuantity: (
    productId: string,
    size: string,
    color: string,
    quantity: number
  ) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "sports-store-cart";

const itemKey = (productId: string, size: string, color: string) =>
  `${productId}__${size}__${color}`;

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [loaded, setLoaded] = useState(false);

  // Nạp giỏ hàng từ localStorage khi mount
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      // Dữ liệu hỏng thì bỏ qua, bắt đầu giỏ trống
    } finally {
      setLoaded(true);
    }
  }, []);

  // Lưu giỏ hàng xuống localStorage mỗi khi thay đổi
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Bộ nhớ đầy hoặc bị chặn thì bỏ qua
    }
  }, [items, loaded]);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (product: Product, size: string, color: string, quantity = 1) => {
      setItems((prev) => {
        const key = itemKey(product.id, size, color);
        const existing = prev.find(
          (i) => itemKey(i.product.id, i.size, i.color) === key
        );
        if (existing) {
          return prev.map((i) =>
            itemKey(i.product.id, i.size, i.color) === key
              ? { ...i, quantity: Math.min(i.quantity + quantity, 99) }
              : i
          );
        }
        return [...prev, { product, size, color, quantity }];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const removeItem = useCallback(
    (productId: string, size: string, color: string) => {
      const key = itemKey(productId, size, color);
      setItems((prev) =>
        prev.filter((i) => itemKey(i.product.id, i.size, i.color) !== key)
      );
    },
    []
  );

  const updateQuantity = useCallback(
    (productId: string, size: string, color: string, quantity: number) => {
      const key = itemKey(productId, size, color);
      if (quantity <= 0) {
        setItems((prev) =>
          prev.filter((i) => itemKey(i.product.id, i.size, i.color) !== key)
        );
        return;
      }
      setItems((prev) =>
        prev.map((i) =>
          itemKey(i.product.id, i.size, i.color) === key
            ? { ...i, quantity: Math.min(quantity, 99) }
            : i
        )
      );
    },
    []
  );

  const clearCart = useCallback(() => setItems([]), []);

  const { count, subtotal } = useMemo(() => {
    return {
      count: items.reduce((sum, i) => sum + i.quantity, 0),
      subtotal: items.reduce((sum, i) => sum + i.product.price * i.quantity, 0),
    };
  }, [items]);

  const value: CartContextValue = {
    items,
    count,
    subtotal,
    isDrawerOpen,
    openDrawer,
    closeDrawer,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart phải được dùng bên trong <CartProvider>");
  return ctx;
}
