"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/data";

const SHIPPING_FEE = 30000;
const FREE_SHIPPING_THRESHOLD = 1000000;

export default function CartDrawer() {
  const {
    items,
    count,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    removeItem,
    updateQuantity,
  } = useCart();

  const shipping = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            className="fixed inset-0 z-50 bg-black/50"
            aria-hidden="true"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
            role="dialog"
            aria-label="Giỏ hàng"
          >
            <div className="flex items-center justify-between border-b px-5 py-4">
              <h2 className="text-lg font-black">
                Giỏ hàng{" "}
                <span className="text-brand">({count})</span>
              </h2>
              <button
                onClick={closeDrawer}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-neutral-100"
                aria-label="Đóng giỏ hàng"
              >
                ✕
              </button>
            </div>

            {items.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
                <span className="text-5xl">🛒</span>
                <p className="text-base font-semibold">Giỏ hàng của bạn đang trống</p>
                <p className="text-sm text-ink-muted">
                  Khám phá các sản phẩm mới nhất và thêm vào giỏ nhé.
                </p>
                <Link
                  href="/products"
                  onClick={closeDrawer}
                  className="rounded-full bg-brand px-6 py-3 text-sm font-bold text-white hover:bg-brand-dark"
                >
                  Mua sắm ngay
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 divide-y divide-neutral-100 overflow-y-auto px-5">
                  {items.map((item) => {
                    const key = `${item.product.id}-${item.size}-${item.color}`;
                    return (
                      <motion.li
                        key={key}
                        layout
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="flex gap-3 py-4"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                          <Image
                            src={item.product.image}
                            alt={item.product.name}
                            fill
                            sizes="80px"
                            className="object-cover"
                          />
                        </div>
                        <div className="flex flex-1 flex-col">
                          <p className="text-sm font-bold leading-snug">
                            {item.product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-ink-muted">
                            {item.color} / Size {item.size}
                          </p>
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="flex items-center rounded-full border">
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.size,
                                    item.color,
                                    item.quantity - 1
                                  )
                                }
                                className="px-2.5 py-1 text-sm font-bold"
                                aria-label="Giảm số lượng"
                              >
                                −
                              </button>
                              <span className="w-6 text-center text-sm font-semibold">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateQuantity(
                                    item.product.id,
                                    item.size,
                                    item.color,
                                    item.quantity + 1
                                  )
                                }
                                className="px-2.5 py-1 text-sm font-bold"
                                aria-label="Tăng số lượng"
                              >
                                +
                              </button>
                            </div>
                            <span className="text-sm font-black">
                              {formatPrice(item.product.price * item.quantity)}
                            </span>
                          </div>
                          <button
                            onClick={() =>
                              removeItem(item.product.id, item.size, item.color)
                            }
                            className="mt-1 self-start text-xs text-ink-muted underline hover:text-brand"
                          >
                            Xóa
                          </button>
                        </div>
                      </motion.li>
                    );
                  })}
                </ul>

                <div className="border-t px-5 py-4">
                  <div className="space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Tạm tính</span>
                      <span className="font-semibold">{formatPrice(subtotal)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Phí vận chuyển</span>
                      <span className="font-semibold">
                        {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t pt-2 text-base font-black">
                      <span>Tổng cộng</span>
                      <span className="text-brand">
                        {formatPrice(subtotal + shipping)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="mt-4 block rounded-full bg-brand py-3.5 text-center text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark"
                  >
                    Xem giỏ hàng &amp; Thanh toán
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
