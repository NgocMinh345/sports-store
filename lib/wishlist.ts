// Sản phẩm yêu thích — lưu trong bảng wishlist_items (database thật).
// Mọi thao tác đều qua Supabase client, RLS chỉ cho xem/sửa hàng của mình.

import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export function isWishlistConfigured(): boolean {
  return isSupabaseConfigured();
}

export async function getWishlistIds(): Promise<string[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .order("created_at", { ascending: false });
  if (error || !data) return [];
  return data.map((row) => row.product_id as string);
}

export async function isWishlistedInDb(productId: string): Promise<boolean> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return false;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return false;
  const { data } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();
  return Boolean(data);
}

/** Bấm tim: chưa có thì thêm, có rồi thì bỏ. Trả về trạng thái mới. */
export async function toggleWishlistInDb(
  productId: string
): Promise<boolean | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: existing } = await supabase
    .from("wishlist_items")
    .select("product_id")
    .eq("user_id", user.id)
    .eq("product_id", productId)
    .maybeSingle();

  if (existing) {
    const { error } = await supabase
      .from("wishlist_items")
      .delete()
      .eq("user_id", user.id)
      .eq("product_id", productId);
    return error ? null : false;
  }
  const { error } = await supabase
    .from("wishlist_items")
    .insert({ user_id: user.id, product_id: productId });
  return error ? null : true;
}
