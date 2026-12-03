"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import Reviews from "@/components/Reviews";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { recordView } from "@/lib/recently-viewed";
import {
  discountPercent,
  formatPrice,
  PRODUCTS,
  type Product,
} from "@/lib/data";

export default function ProductDetail({ product }: { product: Product }) {
  const { addItem } = useCart();
  const { requireAuth } = useAuth();
  const { isWishlisted, toggle } = useWishlist();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [error, setError] = useState("");
  // Tồn kho thật theo từng biến thể (màu + size), đọc từ /api/stock.
  // null = chưa cấu hình database hoặc chưa tải xong → mọi size đều chọn được.
  const [stockMap, setStockMap] = useState<Record<string, number> | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/stock?productId=${product.id}`)
      .then((r) => r.json())
      .then((d) => {
        if (!alive || !d?.configured || !Array.isArray(d.variants)) return;
        const map: Record<string, number> = {};
        for (const v of d.variants as { color: string; size: string; stock: number }[]) {
          map[`${v.color}__${v.size}`] = v.stock;
        }
        setStockMap(map);
      })
      .catch(() => {
        // Không đọc được kho thì vẫn cho mua như cũ.
      });
    return () => {
      alive = false;
    };
  }, [product.id]);

  /** Số lượng còn lại của 1 size (theo màu đã chọn; chưa chọn màu thì lấy max các màu). */
  const sizeStock = (size: string): number | null => {
    if (!stockMap) return null;
    if (selectedColor) return stockMap[`${selectedColor}__${size}`] ?? 0;
    return product.colors.reduce(
      (max, c) => Math.max(max, stockMap[`${c}__${size}`] ?? 0),
      0
    );
  };

  // Ghi lượt xem để hiện mục "Đã xem gần đây" ở trang chủ
  useEffect(() => {
    recordView(product.id);
  }, [product.id]);

  const wished = isWishlisted(product.id);

  const handleWishlist = () => {
    requireAuth("Đăng nhập để lưu sản phẩm yêu thích", () =>
      toggle(product.id)
    );
  };

  /** Số lượng tối đa cho phép mua của biến thể đang chọn (theo kho thật). */
  const selectedStock =
    stockMap && selectedColor && selectedSize
      ? stockMap[`${selectedColor}__${selectedSize}`] ?? 0
      : null;
  const maxQty =
    selectedStock === null ? 99 : Math.max(1, Math.min(99, selectedStock));

  const discount = discountPercent(product);
  const related = PRODUCTS.filter(
    (p) => p.category === product.category && p.id !== product.id
  ).slice(0, 4);

  const handleAddToCart = () => {
    if (!selectedSize) {
      setError("Vui lòng chọn size trước khi thêm vào giỏ.");
      return;
    }
    if (!selectedColor) {
      setError("Vui lòng chọn màu trước khi thêm vào giỏ.");
      return;
    }
    const stock = stockMap
      ? stockMap[`${selectedColor}__${selectedSize}`] ?? 0
      : null;
    if (stock !== null && quantity > stock) {
      setError(
        stock === 0
          ? "Biến thể này đã hết hàng. Vui lòng chọn màu/size khác."
          : `Biến thể này chỉ còn ${stock} món trong kho. Vui lòng giảm số lượng.`
      );
      return;
    }
    setError("");
    // Chưa đăng nhập thì mở modal đăng nhập thay vì thêm giỏ;
    // đăng nhập xong sẽ tự thêm món vừa bấm.
    requireAuth("Đăng nhập để thêm vào giỏ hàng", () =>
      addItem(product, selectedSize, selectedColor, quantity)
    );
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="text-sm text-ink-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-brand">
          Trang chủ
        </Link>
        {" / "}
        <Link href="/products" className="hover:text-brand">
          Sản phẩm
        </Link>
        {" / "}
        <span className="font-semibold text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-2">
        {/* Ảnh sản phẩm */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="relative aspect-square overflow-hidden rounded-3xl bg-neutral-100"
        >
          <Image
            src={product.image}
            alt={product.name}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
          {product.badge && (
            <span className="absolute left-4 top-4 rounded-full bg-brand px-3 py-1 text-xs font-bold text-white">
              {product.badge}
              {discount ? ` -${discount}%` : ""}
            </span>
          )}
        </motion.div>

        {/* Thông tin mua hàng */}
        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <h1 className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <span className="text-lg text-brand">★★★★★</span>
            <span className="font-bold">{product.rating.toFixed(1)}</span>
            <span className="text-ink-muted">
              ({product.reviews.toLocaleString("vi-VN")} đánh giá)
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-black">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="text-lg text-ink-muted line-through">
                  {formatPrice(product.oldPrice)}
                </span>
                <span className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand">
                  Tiết kiệm {discount}%
                </span>
              </>
            )}
          </div>

          <p className="mt-5 leading-relaxed text-ink-muted">
            {product.description}
          </p>

          {/* Chọn màu */}
          <div className="mt-7">
            <p className="text-sm font-bold">
              Màu sắc:{" "}
              <span className="font-normal text-ink-muted">
                {selectedColor ?? "chưa chọn"}
              </span>
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.colors.map((color) => (
                <button
                  key={color}
                  onClick={() => setSelectedColor(color)}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${
                    selectedColor === color
                      ? "border-brand bg-brand text-white"
                      : "border-neutral-300 hover:border-ink"
                  }`}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>

          {/* Chọn size */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="text-sm font-bold">
                Size:{" "}
                <span className="font-normal text-ink-muted">
                  {selectedSize ?? "chưa chọn"}
                </span>
              </p>
              <span className="text-xs text-ink-muted underline">
                Hướng dẫn chọn size
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => {
                const stock = sizeStock(size);
                const outOfStock = stock !== null && stock === 0;
                return (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    disabled={outOfStock}
                    title={outOfStock ? "Hết hàng" : undefined}
                    className={`min-w-12 rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors ${
                      outOfStock
                        ? "cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through"
                        : selectedSize === size
                          ? "border-brand bg-brand text-white"
                          : "border-neutral-300 hover:border-ink"
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Số lượng + nút mua */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-full border border-neutral-300">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="px-4 py-3 text-lg font-bold"
                aria-label="Giảm số lượng"
              >
                −
              </button>
              <span className="w-8 text-center font-bold">{quantity}</span>
              <button
                onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                className="px-4 py-3 text-lg font-bold"
                aria-label="Tăng số lượng"
              >
                +
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              className="flex-1 rounded-full bg-brand py-3.5 text-sm font-bold uppercase tracking-wide text-white transition-colors hover:bg-brand-dark sm:flex-none sm:px-10"
            >
              Thêm vào giỏ
            </button>
            <button
              onClick={handleWishlist}
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border text-xl transition-transform hover:scale-105 ${
                wished
                  ? "border-brand bg-brand text-white"
                  : "border-neutral-300 text-ink hover:border-brand hover:text-brand"
              }`}
              aria-label={wished ? `Bỏ thích ${product.name}` : `Thích ${product.name}`}
              aria-pressed={wished}
            >
              {wished ? "♥" : "♡"}
            </button>
          </div>

          {error && (
            <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
              {error}
            </p>
          )}

          <ul className="mt-7 space-y-2 border-t pt-5 text-sm text-ink-muted">
            <li>✓ Miễn phí vận chuyển cho đơn từ 1.000.000 ₫</li>
            <li>✓ Đổi trả miễn phí trong 30 ngày</li>
            <li>✓ Hàng chính hãng, bảo hành 12 tháng</li>
          </ul>
        </motion.div>
      </div>

      {/* Đánh giá sản phẩm */}
      <Reviews product={product} />

      {/* Sản phẩm liên quan */}
      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="text-2xl font-black">Có thể bạn cũng thích</h2>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
