"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  addReview,
  combinedRating,
  getReviews,
  type UserReview,
} from "@/lib/reviews";
import type { Product } from "@/lib/data";

function Stars({ value, size = "text-base" }: { value: number; size?: string }) {
  return (
    <span className={`${size} tracking-wide text-brand`} aria-label={`${value} trên 5 sao`}>
      {[1, 2, 3, 4, 5]
        .map((i) => (i <= Math.round(value) ? "★" : "☆"))
        .join("")}
    </span>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export default function Reviews({ product }: { product: Product }) {
  const { requireAuth } = useAuth();
  // Nạp sau mount (useEffect): đọc localStorage ngay lúc render sẽ làm
  // HTML client khác HTML server và gây lỗi hydration của React.
  const [reviews, setReviews] = useState<UserReview[]>([]);
  useEffect(() => {
    let alive = true;
    void getReviews(product.id).then((list) => {
      if (alive) setReviews(list);
    });
    return () => {
      alive = false;
    };
  }, [product.id]);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [justSent, setJustSent] = useState(false);

  const { average, count } = combinedRating(
    product.rating,
    product.reviews,
    reviews
  );

  const submitReview = () => {
    if (!text.trim()) {
      setError("Vui lòng viết vài dòng cảm nhận về sản phẩm.");
      return;
    }
    // Chưa đăng nhập thì mở modal đăng nhập; đăng nhập xong sẽ tự gửi
    // đánh giá vừa viết.
    requireAuth("Đăng nhập để viết đánh giá", () => {
      void addReview(product.id, rating, text).then((review) => {
        if (review) {
          void getReviews(product.id).then(setReviews);
          setText("");
          setRating(5);
          setError("");
          setJustSent(true);
        }
      });
    });
  };

  return (
    <section className="mt-16 border-t pt-10" aria-label="Đánh giá sản phẩm">
      <h2 className="text-2xl font-black">Đánh giá sản phẩm</h2>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-4xl font-black">{average.toFixed(1)}</span>
        <div>
          <Stars value={average} size="text-xl" />
          <p className="mt-1 text-sm text-ink-muted">
            Dựa trên {count.toLocaleString("vi-VN")} đánh giá
          </p>
        </div>
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 rounded-xl bg-neutral-50 px-4 py-3 text-sm text-ink-muted">
          Chưa có đánh giá nào được viết trên website — điểm {product.rating.toFixed(1)} ở
          trên là điểm đánh giá gốc của sản phẩm. Hãy là người đầu tiên chia sẻ
          cảm nhận của bạn!
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {reviews.map((r, i) => (
            <li
              key={`${r.email}-${r.createdAt}-${i}`}
              className="rounded-2xl border border-neutral-100 bg-white p-4 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold">{r.name}</span>
                <span className="text-xs text-ink-muted">
                  {formatDate(r.createdAt)}
                </span>
              </div>
              <div className="mt-1">
                <Stars value={r.rating} />
              </div>
              <p className="mt-2 text-sm leading-relaxed">{r.text}</p>
            </li>
          ))}
        </ul>
      )}

      {/* Form viết đánh giá */}
      <div className="mt-8 rounded-2xl border border-neutral-100 bg-white p-5 shadow-card">
        <h3 className="font-black">Viết đánh giá của bạn</h3>
        <div className="mt-3 flex items-center gap-1" role="group" aria-label="Chọn số sao">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              className={`text-2xl transition-transform hover:scale-110 ${
                star <= rating ? "text-brand" : "text-neutral-300"
              }`}
              aria-label={`${star} sao`}
            >
              ★
            </button>
          ))}
          <span className="ml-2 text-sm font-semibold">{rating}/5 sao</span>
        </div>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Chia sẻ cảm nhận của bạn về sản phẩm này..."
          rows={3}
          className="mt-3 w-full resize-none rounded-xl border border-neutral-300 px-4 py-3 text-sm outline-none focus:border-brand"
          aria-label="Nội dung đánh giá"
        />
        {error && (
          <p className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-semibold text-brand">
            {error}
          </p>
        )}
        {justSent && (
          <p className="mt-2 rounded-lg bg-green-50 px-3 py-2 text-sm font-semibold text-green-700">
            Cảm ơn bạn! Đánh giá của bạn đã được đăng.
          </p>
        )}
        <button
          type="button"
          onClick={submitReview}
          className="mt-4 rounded-full bg-ink px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand"
        >
          Gửi đánh giá
        </button>
      </div>
    </section>
  );
}
