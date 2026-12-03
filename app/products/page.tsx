"use client";

import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, PRODUCTS, type Category } from "@/lib/data";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

const SORT_OPTIONS: { id: SortKey; label: string }[] = [
  { id: "featured", label: "Nổi bật" },
  { id: "price-asc", label: "Giá: thấp → cao" },
  { id: "price-desc", label: "Giá: cao → thấp" },
  { id: "rating", label: "Đánh giá cao nhất" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = (searchParams.get("category") ?? "all") as
    | Category
    | "all";

  const [category, setCategory] = useState<Category | "all">(initialCategory);
  const [sort, setSort] = useState<SortKey>("featured");
  const [query, setQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const hasActiveFilters =
    category !== "all" ||
    query.trim() !== "" ||
    minPrice !== "" ||
    maxPrice !== "" ||
    sort !== "featured";

  const clearFilters = () => {
    setCategory("all");
    setQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSort("featured");
  };

  const filtered = useMemo(() => {
    let list = [...PRODUCTS];
    if (category !== "all") {
      list = list.filter((p) => p.category === category);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    const min = minPrice.trim() === "" ? null : Number(minPrice);
    const max = maxPrice.trim() === "" ? null : Number(maxPrice);
    if (min !== null && !Number.isNaN(min)) {
      list = list.filter((p) => p.price >= min);
    }
    if (max !== null && !Number.isNaN(max)) {
      list = list.filter((p) => p.price <= max);
    }
    switch (sort) {
      case "price-asc":
        list.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        list.sort((a, b) => b.price - a.price);
        break;
      case "rating":
        list.sort((a, b) => b.rating - a.rating);
        break;
      default:
        list.sort(
          (a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)
        );
    }
    return list;
  }, [category, sort, query, minPrice, maxPrice]);

  return (
    <>
      <h1 className="mt-1 text-3xl font-black sm:text-4xl">Tất cả sản phẩm</h1>
      <p className="mt-2 text-sm text-ink-muted">
        {filtered.length} sản phẩm — giày chạy, bóng rổ, quần áo và phụ kiện
        chính hãng.
      </p>

      {/* Thanh lọc + tìm kiếm */}
      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setCategory(cat.id)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                category === cat.id
                  ? "bg-ink text-white"
                  : "bg-neutral-100 text-ink hover:bg-neutral-200"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sản phẩm..."
            className="w-full rounded-full border border-neutral-300 px-4 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-brand sm:w-56"
            aria-label="Tìm sản phẩm"
          />
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="rounded-full border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold outline-none focus:border-brand"
            aria-label="Sắp xếp sản phẩm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lọc theo giá */}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm font-bold">Khoảng giá:</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={minPrice}
          onChange={(e) => setMinPrice(e.target.value)}
          placeholder="Giá từ (₫)"
          className="w-36 rounded-full border border-neutral-300 px-4 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-brand"
          aria-label="Giá tối thiểu"
        />
        <span className="text-sm text-ink-muted">—</span>
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          placeholder="đến (₫)"
          className="w-36 rounded-full border border-neutral-300 px-4 py-2.5 text-sm outline-none placeholder:text-neutral-500 focus:border-brand"
          aria-label="Giá tối đa"
        />
        {hasActiveFilters && (
          <button
            onClick={clearFilters}
            className="rounded-full border border-brand px-4 py-2.5 text-sm font-bold text-brand transition-colors hover:bg-brand hover:text-white"
          >
            Xóa lọc
          </button>
        )}
      </div>

      {/* Lưới sản phẩm */}
      {filtered.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-4xl">🔍</p>
          <p className="mt-4 text-lg font-bold">Không tìm thấy sản phẩm nào</p>
          <p className="mt-1 text-sm text-ink-muted">
            Thử từ khóa khác hoặc chọn danh mục khác nhé.
          </p>
        </div>
      ) : (
        <motion.div
          layout
          className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {filtered.map((product, i) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.25 }}
              >
                <ProductCard product={product} index={i} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </>
  );
}

export default function ProductsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Suspense
        fallback={
          <p className="py-20 text-center text-sm text-ink-muted">
            Đang tải sản phẩm...
          </p>
        }
      >
        <ProductsContent />
      </Suspense>
    </div>
  );
}
