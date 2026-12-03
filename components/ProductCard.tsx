"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { discountPercent, formatPrice, type Product } from "@/lib/data";

interface Props {
  product: Product;
  index?: number;
}

export default function ProductCard({ product, index = 0 }: Props) {
  const discount = discountPercent(product);
  const { requireAuth } = useAuth();
  const { isWishlisted, toggle } = useWishlist();
  const wished = isWishlisted(product.id);

  const handleWishlist = () => {
    // Chưa đăng nhập thì mở modal đăng nhập; đăng nhập xong sẽ tự
    // lưu/bỏ lưu món vừa bấm.
    requireAuth("Đăng nhập để lưu sản phẩm yêu thích", () =>
      toggle(product.id)
    );
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.4, delay: (index % 4) * 0.08 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl bg-white shadow-card transition-shadow duration-300 hover:shadow-card-hover"
    >
      <Link href={`/products/${product.id}`} className="relative block overflow-hidden">
        <div className="relative aspect-square w-full bg-neutral-100">
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
          />
        </div>
        {product.badge && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white ${
              product.badge === "Giảm giá" ? "bg-brand" : "bg-ink"
            }`}
          >
            {product.badge}
            {discount ? ` -${discount}%` : ""}
          </span>
        )}
      </Link>

      {/* Nút yêu thích — nằm ngoài Link ảnh để bấm không chuyển trang */}
      <button
        onClick={handleWishlist}
        className={`absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full text-lg shadow transition-transform hover:scale-110 ${
          wished ? "bg-brand text-white" : "bg-white/90 text-ink hover:text-brand"
        }`}
        aria-label={wished ? `Bỏ thích ${product.name}` : `Thích ${product.name}`}
        aria-pressed={wished}
      >
        {wished ? "♥" : "♡"}
      </button>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
          {product.categoryLabel}
        </span>
        <Link href={`/products/${product.id}`}>
          <h2 className="mt-1 line-clamp-2 text-base font-bold leading-snug transition-colors group-hover:text-brand">
            {product.name}
          </h2>
        </Link>

        <div className="mt-2 flex items-center gap-1 text-sm">
          <span className="text-brand" aria-label={`Đánh giá ${product.rating} trên 5`}>
            ★
          </span>
          <span className="font-semibold">{product.rating.toFixed(1)}</span>
          <span className="text-ink-muted">({product.reviews.toLocaleString("vi-VN")})</span>
        </div>

        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-black text-ink">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-sm text-ink-muted line-through">
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>

        <Link
          href={`/products/${product.id}`}
          className="mt-4 rounded-full bg-ink py-2.5 text-center text-sm font-bold text-white transition-colors hover:bg-brand"
        >
          Xem chi tiết
        </Link>
      </div>
    </motion.article>
  );
}
