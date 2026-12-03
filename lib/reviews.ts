// Đánh giá sản phẩm — lưu trong bảng reviews (database thật).
// KHÔNG sinh review giả: chỉ hiển thị đánh giá người dùng đã viết;
// điểm rating gốc của sản phẩm vẫn lấy từ lib/data.ts.
// Mỗi user chỉ có 1 đánh giá / sản phẩm (unique ở DB); viết lại sẽ cập nhật.

import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export interface UserReview {
  name: string;
  email: string;
  rating: number; // 1-5
  text: string;
  createdAt: string; // ISO string
}

export function isReviewsConfigured(): boolean {
  return isSupabaseConfigured();
}

export async function getReviews(productId: string): Promise<UserReview[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("reviews")
    .select("user_name, rating, content, created_at")
    .eq("product_id", productId)
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => ({
    name: row.user_name as string,
    email: "",
    rating: row.rating as number,
    text: row.content as string,
    createdAt: row.created_at as string,
  }));
}

export async function addReview(
  productId: string,
  rating: number,
  text: string
): Promise<UserReview | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const name =
    (user.user_metadata?.display_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Khách hàng";

  const { error } = await supabase.from("reviews").upsert(
    {
      product_id: productId,
      user_id: user.id,
      user_name: name,
      rating,
      content: text.trim(),
    },
    { onConflict: "product_id,user_id" }
  );
  if (error) return null;
  return {
    name,
    email: user.email ?? "",
    rating,
    text: text.trim(),
    createdAt: new Date().toISOString(),
  };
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
