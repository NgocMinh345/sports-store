"use client";

import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import { getProductById, type Product } from "@/lib/data";

export default function WishlistPage() {
  const { user, loading, configured, requireAuth } = useAuth();
  const { ids, toggle } = useWishlist();

  const products = ids
    .map((id) => getProductById(id))
    .filter((p): p is Product => Boolean(p));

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
        <span className="text-6xl">♥</span>
        <h1 className="mt-6 text-3xl font-black">Sản phẩm yêu thích</h1>
        <p className="mt-3 text-ink-muted">
          Chưa cấu hình database — yêu thích sẽ lưu vào tài khoản của bạn sau
          khi làm theo hướng dẫn trong DYNAMIC_SETUP.md.
        </p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center sm:px-6">
        <span className="text-6xl">♥</span>
        <h1 className="mt-6 text-3xl font-black">Sản phẩm yêu thích</h1>
        <p className="mt-3 text-ink-muted">
          Đăng nhập để xem và lưu các sản phẩm bạn đã thích.
        </p>
        <button
          onClick={() =>
            requireAuth("Đăng nhập để xem sản phẩm yêu thích", () => {})
          }
          className="mt-8 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
        >
          Đăng nhập để xem yêu thích
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-black sm:text-4xl">Sản phẩm yêu thích</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {products.length === 0
          ? "Bạn chưa thích sản phẩm nào."
          : `${products.length} sản phẩm bạn đã thích.`}
      </p>

      {products.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-neutral-100 bg-white p-8 text-center shadow-card">
          <p className="text-lg font-bold">Chưa có sản phẩm yêu thích</p>
          <p className="mt-2 text-sm text-ink-muted">
            Bấm vào biểu tượng tim ở sản phẩm để lưu lại xem sau.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-full bg-brand px-8 py-3.5 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
          >
            Khám phá sản phẩm
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product, i) => (
            <div key={product.id} className="relative">
              <ProductCard product={product} index={i} />
              <button
                onClick={() => toggle(product.id)}
                className="absolute bottom-4 right-4 rounded-full border border-neutral-300 bg-white px-4 py-2 text-sm font-bold text-brand transition-colors hover:border-brand"
                aria-label={`Xóa ${product.name} khỏi yêu thích`}
              >
                Bỏ thích
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
