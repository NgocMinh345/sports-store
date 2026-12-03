"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { ORDER_METHOD_LABELS, ORDER_STATUSES, type Order } from "@/lib/orders";
import { formatPrice } from "@/lib/data";

interface AdminVariant {
  id: string;
  productId: string;
  productName: string;
  color: string;
  size: string;
  stock: number;
}

type Tab = "orders" | "stock";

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

export default function AdminPage() {
  const { user, isAdmin, loading, configured, requireAuth } = useAuth();
  const [tab, setTab] = useState<Tab>("orders");
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [variants, setVariants] = useState<AdminVariant[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [fetching, setFetching] = useState(false);
  const [stockEdits, setStockEdits] = useState<Record<string, string>>({});

  const loadOrders = useCallback(async (status: string) => {
    setFetching(true);
    const res = await fetch(
      `/api/admin/orders${status ? `?status=${encodeURIComponent(status)}` : ""}`
    );
    const data = await res.json().catch(() => ({}));
    setFetching(false);
    if (!res.ok) {
      setError(data?.error ?? "Không tải được đơn hàng.");
      setOrders([]);
      return;
    }
    setOrders(data.orders ?? []);
    setError("");
  }, []);

  const loadStock = useCallback(async () => {
    setFetching(true);
    const res = await fetch("/api/admin/stock");
    const data = await res.json().catch(() => ({}));
    setFetching(false);
    if (!res.ok) {
      setError(data?.error ?? "Không tải được tồn kho.");
      setVariants([]);
      return;
    }
    setVariants(data.variants ?? []);
    setError("");
  }, []);

  useEffect(() => {
    if (!user || !isAdmin) return;
    if (tab === "orders") void loadOrders(statusFilter);
    if (tab === "stock") void loadStock();
  }, [user, isAdmin, tab, statusFilter, loadOrders, loadStock]);

  const changeStatus = async (orderId: string, status: string) => {
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: orderId, status }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error ?? "Không cập nhật được trạng thái.");
      return;
    }
    setNotice(`Đã đổi trạng thái đơn thành “${status}”.`);
    void loadOrders(statusFilter);
  };

  const saveStock = async (variant: AdminVariant) => {
    const raw = stockEdits[variant.id];
    const next = raw === undefined ? variant.stock : Number(raw);
    if (!Number.isInteger(next) || next < 0) {
      setError("Số lượng tồn kho phải là số nguyên ≥ 0.");
      return;
    }
    const res = await fetch("/api/admin/stock", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantId: variant.id, stock: next }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      setError(data?.error ?? "Không cập nhật được tồn kho.");
      return;
    }
    setNotice(`Đã cập nhật tồn kho: ${variant.productName} (${variant.color} / ${variant.size}) = ${next}.`);
    setStockEdits((prev) => {
      const copy = { ...prev };
      delete copy[variant.id];
      return copy;
    });
    void loadStock();
  };

  const products = useMemo(() => {
    const map = new Map<string, { name: string; total: number; variants: number }>();
    for (const v of variants) {
      const entry = map.get(v.productId) ?? { name: v.productName, total: 0, variants: 0 };
      entry.total += v.stock;
      entry.variants += 1;
      map.set(v.productId, entry);
    }
    return Array.from(map.entries()).map(([id, info]) => ({ id, ...info }));
  }, [variants]);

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
        <span className="text-6xl">⚙️</span>
        <h1 className="mt-6 text-3xl font-black">Quản trị</h1>
        <p className="mt-3 text-ink-muted">
          Chưa cấu hình database — trang quản trị sẽ hoạt động sau khi làm
          theo hướng dẫn trong DYNAMIC_SETUP.md.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">⚙️</span>
        <h1 className="mt-6 text-3xl font-black">Quản trị</h1>
        <p className="mt-3 text-ink-muted">
          Đăng nhập bằng tài khoản quản trị để vào trang này.
        </p>
        <button
          onClick={() =>
            requireAuth("Đăng nhập để vào trang quản trị", () => {})
          }
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
        >
          Đăng nhập
        </button>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">🔒</span>
        <h1 className="mt-6 text-3xl font-black">Không có quyền truy cập</h1>
        <p className="mt-3 text-ink-muted">
          Tài khoản {user.email} không phải quản trị viên của shop.
        </p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
        >
          Về trang chủ
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black sm:text-4xl">Quản trị shop</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Đăng nhập: {user.email} — chỉ quản trị viên mới thấy trang này.
      </p>

      <div className="mt-6 flex gap-2">
        <button
          onClick={() => setTab("orders")}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === "orders" ? "bg-ink text-white" : "bg-neutral-100 hover:bg-neutral-200"
          }`}
        >
          Đơn hàng ({orders.length})
        </button>
        <button
          onClick={() => setTab("stock")}
          className={`rounded-full px-5 py-2.5 text-sm font-bold transition-colors ${
            tab === "stock" ? "bg-ink text-white" : "bg-neutral-100 hover:bg-neutral-200"
          }`}
        >
          Tồn kho &amp; sản phẩm
        </button>
      </div>

      {notice && (
        <p className="mt-4 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
          {notice}
        </p>
      )}
      {error && (
        <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
          {error}
        </p>
      )}

      {tab === "orders" && (
        <section className="mt-6">
          <div className="flex flex-wrap items-center gap-3">
            <label htmlFor="admin-status" className="text-sm font-bold">
              Lọc theo trạng thái:
            </label>
            <select
              id="admin-status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-brand"
            >
              <option value="">Tất cả</option>
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            {fetching && <span className="text-sm text-ink-muted">Đang tải...</span>}
          </div>

          {orders.length === 0 && !fetching ? (
            <p className="mt-6 rounded-2xl border border-neutral-100 bg-white p-6 text-center text-sm text-ink-muted">
              Chưa có đơn hàng nào.
            </p>
          ) : (
            <ul className="mt-6 space-y-4">
              {orders.map((order) => (
                <li
                  key={order.id}
                  className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-card"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-black">{order.id}</p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {formatDateTime(order.createdAt)} — {order.customerName} ({order.phone}) —{" "}
                        {ORDER_METHOD_LABELS[order.method]}
                      </p>
                      <p className="mt-0.5 text-xs text-ink-muted">
                        {order.address}, {order.ward}, {order.district}, {order.province}
                        {order.note ? ` — Ghi chú: ${order.note}` : ""}
                      </p>
                    </div>
                    <span className="font-black text-brand">{formatPrice(order.total)}</span>
                  </div>
                  <ul className="mt-3 space-y-1 border-t pt-3 text-sm">
                    {order.items.map((item) => (
                      <li key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between gap-3">
                        <span>
                          {item.name} — {item.color} / Size {item.size} × {item.quantity}
                        </span>
                        <span className="font-semibold">
                          {formatPrice(item.price * item.quantity)}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold">Trạng thái:</span>
                    <select
                      value={order.status}
                      onChange={(e) => void changeStatus(order.uuid, e.target.value)}
                      className="rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-semibold outline-none focus:border-brand"
                      aria-label={`Đổi trạng thái đơn ${order.id}`}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {tab === "stock" && (
        <section className="mt-6 space-y-8">
          <div>
            <h2 className="text-xl font-black">Sản phẩm ({products.length})</h2>
            <div className="mt-3 overflow-x-auto rounded-2xl border border-neutral-100 bg-white shadow-card">
              <table className="w-full min-w-[480px] text-left text-sm">
                <thead>
                  <tr className="border-b bg-neutral-50">
                    <th className="px-4 py-3">Sản phẩm</th>
                    <th className="px-4 py-3">Biến thể</th>
                    <th className="px-4 py-3">Tổng tồn kho</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b last:border-0">
                      <td className="px-4 py-3 font-semibold">{p.name}</td>
                      <td className="px-4 py-3">{p.variants}</td>
                      <td className="px-4 py-3 font-bold">{p.total}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-ink-muted">
              Bản này chưa thêm/xóa sản phẩm — thêm sản phẩm mới bằng cách chạy
              seed hoặc thêm trực tiếp trong Supabase.
            </p>
          </div>

          <div>
            <h2 className="text-xl font-black">Tồn kho theo biến thể</h2>
            {fetching && <p className="mt-2 text-sm text-ink-muted">Đang tải...</p>}
            <div className="mt-3 space-y-2">
              {variants.map((v) => (
                <div
                  key={v.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-100 bg-white px-4 py-3 shadow-card"
                >
                  <div>
                    <p className="font-bold">{v.productName}</p>
                    <p className="text-sm text-ink-muted">
                      {v.color} / Size {v.size}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={0}
                      value={stockEdits[v.id] ?? String(v.stock)}
                      onChange={(e) =>
                        setStockEdits((prev) => ({ ...prev, [v.id]: e.target.value }))
                      }
                      className="w-20 rounded-xl border border-neutral-300 px-3 py-2 text-sm font-bold outline-none focus:border-brand"
                      aria-label={`Tồn kho ${v.productName} ${v.color} ${v.size}`}
                    />
                    <button
                      onClick={() => void saveStock(v)}
                      className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand"
                    >
                      Lưu
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
