"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-ink text-white">
      <div className="absolute inset-0">
        <Image
          src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=1920&q=80"
          alt="Giày chạy thể thao"
          fill
          priority
          className="object-cover opacity-50"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/70 to-transparent" />
      </div>

      <div className="relative mx-auto flex min-h-[520px] max-w-7xl flex-col justify-center px-4 py-20 sm:px-6 lg:min-h-[620px] lg:px-8">
        <motion.span
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-brand px-4 py-1.5 text-xs font-bold uppercase tracking-widest"
        >
          Bộ sưu tập mới 2026
        </motion.span>

        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="mt-6 max-w-2xl text-5xl font-black italic leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl"
        >
          CHẠY NHANH HƠN.
          <br />
          <span className="text-brand">MẠNH MẼ HƠN.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-neutral-300 sm:text-lg"
        >
          Giày chạy, bóng rổ và trang phục thể thao thế hệ mới — nhẹ hơn,
          êm hơn, bền hơn. Giảm đến 25% cho bộ sưu tập Velocity Pro.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-8 flex flex-wrap gap-3"
        >
          <Link
            href="/products"
            className="rounded-full bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-all hover:bg-brand-dark hover:shadow-lg"
          >
            Mua ngay
          </Link>
          <Link
            href="/products?category=running"
            className="rounded-full border border-white/40 px-7 py-3.5 text-sm font-bold uppercase tracking-wide transition-colors hover:border-white hover:bg-white hover:text-ink"
          >
            Xem giày chạy
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-sm font-semibold"
        >
          <span>
            <span className="text-xl font-black text-brand">12k+</span> khách hàng
          </span>
          <span>
            <span className="text-xl font-black text-brand">4.8/5</span> đánh giá
          </span>
          <span>
            <span className="text-xl font-black text-brand">30 ngày</span> đổi trả
          </span>
        </motion.div>
      </div>
    </section>
  );
}
