"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { createOrder } from "@/lib/orders";
import { formatPrice } from "@/lib/data";
import {
  FREE_SHIPPING_THRESHOLD,
  SHIPPING_FEE,
  VIETNAM_ADDRESSES,
} from "@/lib/shop";

type PaymentMethod = "momo" | "zalopay" | "cod";
type CheckoutStep = "summary" | "qr" | "done";

const PAYMENT_METHODS: {
  id: PaymentMethod;
  label: string;
  desc: string;
}[] = [
  { id: "momo", label: "MoMo", desc: "Quét mã QR bằng app MoMo" },
  { id: "zalopay", label: "ZaloPay", desc: "Quét mã QR bằng app ZaloPay" },
  { id: "cod", label: "COD", desc: "Thanh toán khi nhận hàng" },
];

const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  momo: "MoMo (quét mã QR)",
  zalopay: "ZaloPay (quét mã QR)",
  cod: "COD — Thanh toán khi nhận hàng",
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, clearCart } = useCart();
  const { user, requireAuth } = useAuth();
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoDiscount, setPromoDiscount] = useState(0);
  const [appliedCode, setAppliedCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoLoading, setPromoLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("summary");
  const [orderCode, setOrderCode] = useState("");
  const [paidTotal, setPaidTotal] = useState(0);
  const [paidMethod, setPaidMethod] = useState<PaymentMethod>("cod");
  const [placing, setPlacing] = useState(false);
  const [checkoutError, setCheckoutError] = useState("");

  // Thông tin giao hàng (lưu vào đơn trong DB)
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [province, setProvince] = useState("");
  const [district, setDistrict] = useState("");
  const [ward, setWard] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState("");

  // Điền sẵn tên + email từ tài khoản đang đăng nhập.
  useEffect(() => {
    if (user) {
      setCustomerName((v) => v || user.name);
      setEmail((v) => v || user.email);
    }
  }, [user]);

  const districts = useMemo(
    () =>
      VIETNAM_ADDRESSES.find((p) => p.province === province)?.districts ?? [],
    [province]
  );
  const wards = useMemo(
    () => districts.find((d) => d.name === district)?.wards ?? [],
    [districts, district]
  );

  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : SHIPPING_FEE;
  const discount = promoApplied ? promoDiscount : 0;
  const total = subtotal + shipping - discount;

  const validateVoucher = async (code: string, amount: number) => {
    setPromoLoading(true);
    try {
      const res = await fetch("/api/vouchers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, subtotal: amount }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setPromoApplied(false);
        setPromoDiscount(0);
        setPromoError(data?.error ?? "Mã giảm giá không hợp lệ.");
        return false;
      }
      setPromoApplied(true);
      setPromoDiscount(data.discount ?? 0);
      setAppliedCode(code.trim().toUpperCase());
      setPromoError("");
      return true;
    } catch {
      setPromoApplied(false);
      setPromoDiscount(0);
      setPromoError("Không kiểm tra được mã. Thử lại sau.");
      return false;
    } finally {
      setPromoLoading(false);
    }
  };

  const applyPromo = () => {
    const code = promoCode.trim();
    if (!code) {
      setPromoError("Vui lòng nhập mã giảm giá.");
      return;
    }
    void validateVoucher(code, subtotal);
  };

  // Giỏ thay đổi thì kiểm tra lại mã đã áp (ngưỡng đơn có thể đổi).
  useEffect(() => {
    if (promoApplied && appliedCode) {
      void validateVoucher(appliedCode, subtotal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal]);

  const validateDeliveryForm = (): boolean => {
    const digits = phone.replace(/\D/g, "");
    if (!customerName.trim()) {
      setFormError("Vui lòng nhập họ tên người nhận.");
      return false;
    }
    if (digits.length < 9 || digits.length > 11) {
      setFormError("Số điện thoại không hợp lệ (9–11 chữ số).");
      return false;
    }
    if (!EMAIL_RE.test(email.trim())) {
      setFormError("Email không hợp lệ.");
      return false;
    }
    if (!address.trim()) {
      setFormError("Vui lòng nhập địa chỉ (số nhà, tên đường).");
      return false;
    }
    if (!province || !district || !ward) {
      setFormError("Vui lòng chọn tỉnh/thành, quận/huyện và phường/xã.");
      return false;
    }
    setFormError("");
    return true;
  };

  const handleCheckout = () => {
    if (items.length === 0) return;
    if (!validateDeliveryForm()) return;
    // Chưa đăng nhập thì mở modal đăng nhập thay vì cho qua bước QR/COD;
    // đăng nhập xong sẽ tự chạy tiếp bước thanh toán đã chọn.
    requireAuth("Đăng nhập để thanh toán", () => void proceedCheckout());
  };

  const proceedCheckout = async () => {
    setPlacing(true);
    setCheckoutError("");
    const result = await createOrder({
      items: items.map((i) => ({
        productId: i.product.id,
        color: i.color,
        size: i.size,
        quantity: i.quantity,
      })),
      voucherCode: promoApplied ? appliedCode : undefined,
      paymentMethod,
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim(),
      province,
      district,
      ward,
      note: note.trim(),
    });
    setPlacing(false);
    if (!result.ok || !result.orderCode) {
      setCheckoutError(result.error ?? "Đặt hàng thất bại. Vui lòng thử lại.");
      return;
    }
    setOrderCode(result.orderCode);
    setPaidTotal(result.total ?? total);
    setPaidMethod(paymentMethod);
    if (paymentMethod === "cod") {
      // COD: đặt hàng xong ngay, làm trống giỏ
      setCheckoutStep("done");
      clearCart();
    } else {
      // MoMo / ZaloPay: sang bước quét mã QR (đơn đã tạo + trừ kho ở server);
      // bấm "Tôi đã chuyển khoản" để sang màn hoàn tất.
      setCheckoutStep("qr");
    }
  };

  const confirmQrPayment = () => {
    setCheckoutStep("done");
    clearCart();
  };

  // QR DEMO phía frontend: mã QR chỉ mã hóa chuỗi text gồm tên shop,
  // mã đơn, số tiền và phương thức. Thu tiền thật cần tài khoản merchant
  // MoMo/ZaloPay và backend tạo + ký giao dịch (MoMo payment API /
  // ZaloPay order API) — chưa có trong bản động này.
  const qrPayload = `VELOCITY|ORDER:${orderCode}|AMOUNT:${total}|METHOD:${paymentMethod.toUpperCase()}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(
    qrPayload
  )}`;

  if (checkoutStep === "qr") {
    const method = PAYMENT_METHODS.find((m) => m.id === paymentMethod);
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="rounded-3xl border border-neutral-100 bg-white p-8 shadow-card"
        >
          <h1 className="text-2xl font-black sm:text-3xl">
            Quét mã để thanh toán
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Mở app {method?.label} trên điện thoại và quét mã bên dưới
          </p>

          <div className="mx-auto mt-6 w-fit rounded-2xl border border-neutral-100 bg-white p-4 shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={qrUrl}
              alt={`Mã QR thanh toán ${method?.label}`}
              width={240}
              height={240}
              className="h-60 w-60"
            />
          </div>

          <div className="mx-auto mt-6 max-w-sm space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">Phương thức</span>
              <span className="font-bold">{method?.label}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Mã đơn hàng</span>
              <span className="font-bold">{orderCode}</span>
            </div>
            <div className="flex justify-between text-base font-black">
              <span>Số tiền cần chuyển</span>
              <span className="text-brand">{formatPrice(total)}</span>
            </div>
          </div>

          <p className="mt-4 text-xs leading-relaxed text-ink-muted">
            Nội dung chuyển khoản: {qrPayload}. Đây là mã QR demo — chưa trừ
            tiền thật, thu tiền thật cần tài khoản merchant và backend ký
            giao dịch.
          </p>

          <button
            onClick={confirmQrPayment}
            className="mt-6 w-full rounded-full bg-brand py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark"
          >
            Tôi đã chuyển khoản
          </button>
          <button
            onClick={() => setCheckoutStep("summary")}
            className="mt-3 w-full rounded-full border border-neutral-300 py-3 text-sm font-bold transition-colors hover:border-brand hover:text-brand"
          >
            Quay lại đổi phương thức
          </button>
        </motion.div>
      </div>
    );
  }

  if (checkoutStep === "done") {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
        >
          <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-brand text-3xl text-white">
            ✓
          </span>
          <h1 className="mt-6 text-3xl font-black">Đặt hàng thành công!</h1>
          <p className="mt-3 text-ink-muted">
            Cảm ơn bạn đã mua sắm tại VELOCITY. Đơn hàng đã được lưu vào hệ
            thống — bạn có thể xem lại trong lịch sử đơn hàng, và giỏ hàng đã
            được làm trống.
          </p>

          <div className="mx-auto mt-6 max-w-sm space-y-2 rounded-2xl border border-neutral-100 bg-white p-5 text-left text-sm shadow-card">
            <div className="flex justify-between">
              <span className="text-ink-muted">Mã đơn hàng</span>
              <span className="font-bold">{orderCode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Phương thức</span>
              <span className="font-bold">{PAYMENT_LABELS[paidMethod]}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ink-muted">Tổng tiền</span>
              <span className="font-black text-brand">
                {formatPrice(paidTotal)}
              </span>
            </div>
            {paidMethod === "cod" && (
              <p className="border-t pt-2 text-xs text-ink-muted">
                Vui lòng chuẩn bị đủ tiền mặt khi nhận hàng.
              </p>
            )}
            {paidMethod !== "cod" && (
              <p className="border-t pt-2 text-xs text-ink-muted">
                Đã ghi nhận thanh toán qua {PAYMENT_LABELS[paidMethod]} (demo,
                chưa trừ tiền thật).
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/orders"
              className="inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
            >
              Xem lịch sử đơn hàng
            </Link>
            <Link
              href="/products"
              className="inline-block rounded-full bg-ink px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand"
            >
              Tiếp tục mua sắm
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">🛒</span>
        <h1 className="mt-6 text-3xl font-black">Giỏ hàng trống</h1>
        <p className="mt-3 text-ink-muted">
          Bạn chưa thêm sản phẩm nào vào giỏ. Khám phá ngay bộ sưu tập mới nhất.
        </p>
        <Link
          href="/products"
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
        >
          Mua sắm ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black sm:text-4xl">Giỏ hàng của bạn</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {items.reduce((s, i) => s + i.quantity, 0)} sản phẩm trong giỏ
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* Danh sách sản phẩm */}
          <ul className="space-y-4">
            <AnimatePresence>
              {items.map((item) => {
                const key = `${item.product.id}-${item.size}-${item.color}`;
                return (
                  <motion.li
                    key={key}
                    layout
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -40 }}
                    className="flex gap-4 rounded-2xl border border-neutral-100 bg-white p-4 shadow-card"
                  >
                    <Link
                      href={`/products/${item.product.id}`}
                      className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-neutral-100 sm:h-28 sm:w-28"
                    >
                      <Image
                        src={item.product.image}
                        alt={item.product.name}
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    </Link>
                    <div className="flex flex-1 flex-col">
                      <Link
                        href={`/products/${item.product.id}`}
                        className="font-bold leading-snug hover:text-brand"
                      >
                        {item.product.name}
                      </Link>
                      <p className="mt-1 text-sm text-ink-muted">
                        {item.color} / Size {item.size}
                      </p>
                      <p className="mt-1 text-sm font-semibold">
                        {formatPrice(item.product.price)}
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-3">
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
                            className="px-3 py-1.5 text-sm font-bold"
                            aria-label="Giảm số lượng"
                          >
                            −
                          </button>
                          <span className="w-7 text-center text-sm font-semibold">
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
                            className="px-3 py-1.5 text-sm font-bold"
                            aria-label="Tăng số lượng"
                          >
                            +
                          </button>
                        </div>
                        <div className="flex items-center gap-4">
                          <span className="font-black">
                            {formatPrice(item.product.price * item.quantity)}
                          </span>
                          <button
                            onClick={() =>
                              removeItem(item.product.id, item.size, item.color)
                            }
                            className="text-sm text-ink-muted underline hover:text-brand"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>

          {/* Thông tin giao hàng */}
          <section className="rounded-2xl border border-neutral-100 bg-white p-6 shadow-card">
            <h2 className="text-lg font-black">Thông tin giao hàng</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="ship-name" className="text-sm font-bold">
                  Họ và tên
                </label>
                <input
                  id="ship-name"
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label htmlFor="ship-phone" className="text-sm font-bold">
                  Số điện thoại
                </label>
                <input
                  id="ship-phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0901234567"
                  autoComplete="tel"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ship-email" className="text-sm font-bold">
                  Email
                </label>
                <input
                  id="ship-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ban@email.com"
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ship-address" className="text-sm font-bold">
                  Địa chỉ (số nhà, tên đường)
                </label>
                <input
                  id="ship-address"
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Nguyễn Huệ"
                  autoComplete="street-address"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>
              <div>
                <label htmlFor="ship-province" className="text-sm font-bold">
                  Tỉnh / Thành phố
                </label>
                <select
                  id="ship-province"
                  value={province}
                  onChange={(e) => {
                    setProvince(e.target.value);
                    setDistrict("");
                    setWard("");
                  }}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand"
                >
                  <option value="">Chọn tỉnh / thành phố</option>
                  {VIETNAM_ADDRESSES.map((p) => (
                    <option key={p.province} value={p.province}>
                      {p.province}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ship-district" className="text-sm font-bold">
                  Quận / Huyện
                </label>
                <select
                  id="ship-district"
                  value={district}
                  onChange={(e) => {
                    setDistrict(e.target.value);
                    setWard("");
                  }}
                  disabled={!province}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand disabled:opacity-50"
                >
                  <option value="">Chọn quận / huyện</option>
                  {districts.map((d) => (
                    <option key={d.name} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ship-ward" className="text-sm font-bold">
                  Phường / Xã
                </label>
                <select
                  id="ship-ward"
                  value={ward}
                  onChange={(e) => setWard(e.target.value)}
                  disabled={!district}
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 bg-white px-4 py-3 text-sm outline-none focus:border-brand disabled:opacity-50"
                >
                  <option value="">Chọn phường / xã</option>
                  {wards.map((w) => (
                    <option key={w} value={w}>
                      {w}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ship-note" className="text-sm font-bold">
                  Ghi chú đơn hàng (tùy chọn)
                </label>
                <input
                  id="ship-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: giao giờ hành chính"
                  className="mt-1.5 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
                />
              </div>
            </div>
            {formError && (
              <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
                {formError}
              </p>
            )}
          </section>
        </div>

        {/* Tóm tắt đơn hàng */}
        <aside className="h-fit rounded-2xl border border-neutral-100 bg-white p-6 shadow-card lg:sticky lg:top-32">
          <h2 className="text-lg font-black">Tóm tắt đơn hàng</h2>

          <div className="mt-4 flex gap-2">
            <input
              value={promoCode}
              onChange={(e) => setPromoCode(e.target.value)}
              placeholder="Nhập mã giảm giá"
              className="min-w-0 flex-1 rounded-full border border-neutral-300 px-4 py-2.5 text-sm outline-none focus:border-brand"
              aria-label="Mã giảm giá"
            />
            <button
              onClick={applyPromo}
              disabled={promoLoading}
              className="shrink-0 rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-white hover:bg-brand disabled:opacity-60"
            >
              {promoLoading ? "Đang kiểm..." : "Áp dụng"}
            </button>
          </div>
          {promoApplied && (
            <p className="mt-2 text-sm font-semibold text-green-600">
              Đã áp dụng mã {appliedCode} — giảm {formatPrice(promoDiscount)}.
            </p>
          )}
          {promoError && (
            <p className="mt-2 text-sm font-semibold text-brand">{promoError}</p>
          )}

          <div className="mt-5 space-y-2 border-t pt-4 text-sm">
            <div className="flex justify-between">
              <span className="text-ink-muted">Tạm tính</span>
              <span className="font-semibold">{formatPrice(subtotal)}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Giảm giá ({appliedCode})</span>
                <span className="font-semibold">−{formatPrice(discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-ink-muted">Phí vận chuyển</span>
              <span className="font-semibold">
                {shipping === 0 ? "Miễn phí" : formatPrice(shipping)}
              </span>
            </div>
            {shipping > 0 && (
              <p className="text-xs text-ink-muted">
                Thêm {formatPrice(FREE_SHIPPING_THRESHOLD - subtotal)} nữa để
                được miễn phí vận chuyển.
              </p>
            )}
            <div className="flex justify-between border-t pt-3 text-base font-black">
              <span>Tổng cộng</span>
              <span className="text-brand">{formatPrice(total)}</span>
            </div>
          </div>

          {/* Phương thức thanh toán */}
          <fieldset className="mt-6">
            <legend className="text-sm font-black">
              Phương thức thanh toán
            </legend>
            <div className="mt-3 space-y-2">
              {PAYMENT_METHODS.map((method) => {
                const selected = paymentMethod === method.id;
                return (
                  <label
                    key={method.id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 transition-colors ${
                      selected
                        ? "border-brand bg-red-50"
                        : "border-neutral-200 hover:border-neutral-400"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment-method"
                      value={method.id}
                      checked={selected}
                      onChange={() => setPaymentMethod(method.id)}
                      className="h-4 w-4 accent-[#E11D2E]"
                    />
                    <span>
                      <span className="block text-sm font-bold">
                        {method.label}
                      </span>
                      <span className="block text-xs text-ink-muted">
                        {method.desc}
                      </span>
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <button
            onClick={handleCheckout}
            disabled={placing}
            className="mt-6 w-full rounded-full bg-brand py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
          >
            {placing
              ? "Đang đặt hàng..."
              : paymentMethod === "cod"
                ? "Đặt hàng"
                : "Thanh toán bằng QR"}
          </button>
          {checkoutError && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
              {checkoutError}
            </p>
          )}
          <p className="mt-3 text-center text-xs text-ink-muted">
            Đơn hàng được lưu vào hệ thống và trừ kho ngay khi đặt. Mã QR
            MoMo/ZaloPay chỉ để minh họa, chưa kết nối cổng thanh toán thật.
          </p>
        </aside>
      </div>
    </div>
  );
}
