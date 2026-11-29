"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import Hero from "@/components/Hero";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS } from "@/lib/data";

const BENEFITS = [
  {
    icon: "🚚",
    title: "Giao hàng nhanh",
    text: "Miễn phí vận chuyển cho đơn từ 1.000.000 ₫, giao trong 1–3 ngày.",
  },
  {
    icon: "↩️",
    title: "Đổi trả 30 ngày",
    text: "Đổi size, đổi mẫu miễn phí trong 30 ngày, không cần lý do.",
  },
  {
    icon: "🛡️",
    title: "Chính hãng 100%",
    text: "Sản phẩm chính hãng, bảo hành theo tiêu chuẩn nhà sản xuất.",
  },
  {
    icon: "💳",
    title: "Thanh toán an toàn",
    text: "COD, chuyển khoản, thẻ và ví điện tử — bảo mật tuyệt đối.",
  },
];

export default function HomePage() {
  const featured = PRODUCTS.filter((p) => p.featured);

  return (
    <>
      <Hero />

      {/* Danh mục nổi bật */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-brand">
              Danh mục
            </p>
            <h2 className="mt-1 text-2xl font-black sm:text-3xl">
              Mua sắm theo danh mục
            </h2>
          </div>
          <Link
            href="/products"
            className="hidden text-sm font-bold text-brand hover:underline sm:block"
          >
            Xem tất cả →
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {CATEGORIES.filter((c) => c.id !== "all").map((cat, i) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
            >
              <Link
                href={`/products?category=${cat.id}`}
                className="group flex h-full flex-col justify-between rounded-2xl bg-ink p-5 text-white transition-transform hover:-translate-y-1"
              >
                <span className="text-3xl">
                  {cat.id === "running" && "👟"}
                  {cat.id === "basketball" && "🏀"}
                  {cat.id === "apparel" && "👕"}
                  {cat.id === "accessories" && "🎒"}
                </span>
                <span className="mt-8 text-lg font-bold">{cat.label}</span>
                <span className="mt-1 text-sm text-neutral-400 group-hover:text-white">
                  Khám phá ngay →
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Sản phẩm nổi bật */}
      <section className="bg-neutral-50">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-brand">
                Được yêu thích nhất
              </p>
              <h2 className="mt-1 text-2xl font-black sm:text-3xl">
                Sản phẩm nổi bật
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden text-sm font-bold text-brand hover:underline sm:block"
            >
              Xem tất cả →
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* Banner khuyến mãi */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="relative overflow-hidden rounded-3xl bg-brand px-6 py-14 text-center text-white sm:px-12"
        >
          <p className="text-xs font-bold uppercase tracking-widest">
            Ưu đãi có hạn
          </p>
          <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-black italic sm:text-4xl">
            GIẢM ĐẾN 25% — BỘ SƯU TẬP VELOCITY PRO
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/90 sm:text-base">
            Nhập mã VELOCITY10 khi thanh toán. Áp dụng đến hết 31/12/2026.
          </p>
          <Link
            href="/products?category=running"
            className="mt-7 inline-block rounded-full bg-white px-8 py-3.5 text-sm font-bold uppercase tracking-wide text-brand transition-transform hover:scale-105"
          >
            Săn ưu đãi ngay
          </Link>
        </motion.div>
      </section>

      {/* Lợi ích */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b, i) => (
            <motion.div
              key={b.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.08 }}
              className="rounded-2xl border border-neutral-100 p-5 shadow-card"
            >
              <span className="text-3xl">{b.icon}</span>
              <h3 className="mt-3 font-bold">{b.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                {b.text}
              </p>
            </motion.div>
          ))}
        </div>
      </section>
    </>
  );
}
