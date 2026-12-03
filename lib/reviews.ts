// Đánh giá sản phẩm do người dùng tự viết, lưu localStorage theo id sản phẩm.
// KHÔNG sinh review giả: chỉ hiển thị đánh giá người dùng đã viết;
// điểm rating gốc của sản phẩm vẫn lấy từ lib/data.ts.
import { getSession } from "@/lib/auth";

export interface UserReview {
  name: string;
  email: string;
  rating: number; // 1-5
  text: string;
  createdAt: string; // ISO string
}

const REVIEWS_KEY = "velocity-reviews";

function readAll(): Record<string, UserReview[]> {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, UserReview[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function getReviews(productId: string): UserReview[] {
  const list = readAll()[productId];
  return Array.isArray(list) ? list : [];
}

export function addReview(
  productId: string,
  rating: number,
  text: string
): UserReview | null {
  const user = getSession();
  if (!user) return null;
  const review: UserReview = {
    name: user.name,
    email: user.email,
    rating,
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
  const all = readAll();
  const list = getReviews(productId);
  list.unshift(review);
  all[productId] = list;
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(all));
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
  return review;
}

/**
 * Điểm trung bình gộp: điểm gốc của sản phẩm (rating × reviews lượt)
 * cộng với các đánh giá người dùng đã viết. Chưa có đánh giá người dùng
 * thì trả đúng điểm gốc.
 */
export function combinedRating(
  baseRating: number,
  baseCount: number,
  userReviews: UserReview[]
): { average: number; count: number } {
  if (userReviews.length === 0) {
    return { average: baseRating, count: baseCount };
  }
  const sum =
    baseRating * baseCount +
    userReviews.reduce((s, r) => s + r.rating, 0);
  const count = baseCount + userReviews.length;
  return { average: sum / count, count };
}
