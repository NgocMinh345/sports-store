"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import {
  ORDER_METHOD_LABELS,
  getMyOrders,
  type Order,
} from "@/lib/orders";
import { formatPrice } from "@/lib/data";

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export default function OrdersPage() {
  const { user, loading, configured, requireAuth } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fetching, setFetching] = useState(false);

  const load = useCallback(async () => {
    setFetching(true);
    const result = await getMyOrders();
    setFetching(false);
    if (result.ok) {
      setOrders(result.orders);
      setError("");
    } else {
      setOrders([]);
      setError(result.error ?? "Không tải được đơn hàng.");
    }
  }, []);

  useEffect(() => {
    if (user) void load();
  }, [user, load]);

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <p className="text-sm text-ink-muted">Đang tải...</p>
      </div>
    );
  }

  if (!configured) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">📦</span>
        <h1 className="mt-6 text-3xl font-black">Lịch sử đơn hàng</h1>
        <p className="mt-3 text-ink-muted">
          Chưa cấu hình database — đơn hàng sẽ hiện ở đây sau khi làm theo
          hướng dẫn trong DYNAMIC_SETUP.md.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">📦</span>
        <h1 className="mt-6 text-3xl font-black">Lịch sử đơn hàng</h1>
        <p className="mt-3 text-ink-muted">
          Đăng nhập để xem các đơn hàng bạn đã đặt tại VELOCITY.
        </p>
        <button
          onClick={() =>
            requireAuth("Đăng nhập để xem lịch sử đơn hàng", () => void load())
          }
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
        >
          Đăng nhập để xem đơn hàng
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black sm:text-4xl">Lịch sử đơn hàng</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {fetching
          ? "Đang tải đơn hàng..."
          : orders.length === 0
            ? "Bạn chưa có đơn hàng nào."
            : `${orders.length} đơn hàng — mới nhất trước.`}
      </p>
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
          {error}
        </p>
      )}

      {orders.length === 0 && !fetching ? (
        <div className="mt-10 rounded-2xl border border-neutral-100 bg-white p-8 text-center shadow-card">
          <p className="text-lg font-bold">Chưa có đơn hàng nào</p>
          <p className="mt-2 text-sm text-ink-muted">
            Đơn hàng bạn đặt sẽ xuất hiện ở đây, kèm mã đơn và tổng tiền.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          <AnimatePresence>
            {orders.map((order) => {
              const expanded = expandedId === order.id;
              return (
                <motion.li
                  key={order.id}
                  layout
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-card"
                >
                  <button
                    onClick={() =>
                      setExpandedId(expanded ? null : order.id)
                    }
                    className="flex w-full flex-wrap items-center justify-between gap-3 px-5 py-4 text-left"
                    aria-expanded={expanded}
                  >
                    <span>
                      <span className="block font-black">{order.id}</span>
                      <span className="mt-0.5 block text-xs text-ink-muted">
                        {formatDateTime(order.createdAt)} —{" "}
                        {ORDER_METHOD_LABELS[order.method]}
                      </span>
                    </span>
                    <span className="flex items-center gap-3">
                      <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-bold text-green-700">
                        {order.status}
                      </span>
                      <span className="font-black text-brand">
                        {formatPrice(order.total)}
                      </span>
                      <span className="text-ink-muted">
                        {expanded ? "▲" : "▼"}
                      </span>
                    </span>
                  </button>

                  {expanded && (
                    <div className="border-t px-5 py-4">
                      <ul className="space-y-3">
                        {order.items.map((item) => (
                          <li
                            key={`${item.productId}-${item.size}-${item.color}`}
                            className="flex items-center gap-3"
                          >
                            <Link
                              href={`/products/${item.productId}`}
                              className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-neutral-100"
                            >
                              <Image
                                src={item.image}
                                alt={item.name}
                                fill
                                sizes="64px"
                                className="object-cover"
                              />
                            </Link>
                            <div className="flex-1">
                              <Link
                                href={`/products/${item.productId}`}
                                className="font-bold leading-snug hover:text-brand"
                              >
                                {item.name}
                              </Link>
                              <p className="text-sm text-ink-muted">
                                {item.color} / Size {item.size} × {item.quantity}
                              </p>
                            </div>
                            <span className="font-bold">
                              {formatPrice(item.price * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 space-y-1 border-t pt-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-ink-muted">Người nhận</span>
                          <span className="font-semibold">
                            {order.customerName} — {order.phone}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="shrink-0 text-ink-muted">Giao tới</span>
                          <span className="text-right font-semibold">
                            {order.address}, {order.ward}, {order.district},{" "}
                            {order.province}
                          </span>
                        </div>
                        {order.note && (
                          <div className="flex justify-between gap-4">
                            <span className="shrink-0 text-ink-muted">Ghi chú</span>
                            <span className="text-right font-semibold">{order.note}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-ink-muted">Tạm tính</span>
                          <span className="font-semibold">
                            {formatPrice(order.subtotal)}
                          </span>
                        </div>
                        {order.discount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Giảm giá</span>
                            <span className="font-semibold">
                              −{formatPrice(order.discount)}
                            </span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-ink-muted">Phí vận chuyển</span>
                          <span className="font-semibold">
                            {order.shipping === 0
                              ? "Miễn phí"
                              : formatPrice(order.shipping)}
                          </span>
                        </div>
                        <div className="flex justify-between border-t pt-2 text-base font-black">
                          <span>Tổng cộng</span>
                          <span className="text-brand">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </motion.li>
              );
            })}
          </AnimatePresence>
        </ul>
      )}
    </div>
  );
}
