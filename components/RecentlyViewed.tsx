"use client";

import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { getRecentlyViewed } from "@/lib/recently-viewed";
import { getProductById, type Product } from "@/lib/data";

/** Mục "Đã xem gần đây" ở trang chủ — đọc từ localStorage trên máy. */
export default function RecentlyViewed() {
  const [products, setProducts] = useState<Product[]>([]);

  useEffect(() => {
    const list = getRecentlyViewed()
      .map((id) => getProductById(id))
      .filter((p): p is Product => Boolean(p));
    setProducts(list);
  }, []);

  if (products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="flex items-end justify-between gap-4">
        <h2 className="mt-1 text-2xl font-black sm:text-3xl">
          Đã xem gần đây
        </h2>
      </div>
      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {products.map((product, i) => (
          <ProductCard key={product.id} product={product} index={i} />
        ))}
      </div>
    </section>
  );
}
