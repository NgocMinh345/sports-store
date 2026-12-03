// API tồn kho: trả về stock của từng biến thể (màu + size) của 1 sản phẩm.
// Đọc công khai qua RLS (bảng product_variants cho select public).

import { NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase/server";

export interface VariantStock {
  color: string;
  size: string;
  stock: number;
}

export async function GET(req: Request) {
  const productId = new URL(req.url).searchParams.get("productId") ?? "";
  if (!productId) {
    return NextResponse.json(
      { error: "Thiếu productId." },
      { status: 400 }
    );
  }
  const server = getSupabaseServerClient();
  if (!server) {
    // Chưa cấu hình: client coi như "không rõ tồn kho", mọi size đều chọn được.
    return NextResponse.json({ configured: false, variants: [] });
  }
  const { data, error } = await server
    .from("product_variants")
    .select("color, size, stock")
    .eq("product_id", productId);
  if (error) {
    return NextResponse.json(
      { error: "Không đọc được tồn kho." },
      { status: 500 }
    );
  }
  const variants: VariantStock[] = (data ?? []).map((row) => ({
    color: row.color as string,
    size: row.size as string,
    stock: row.stock as number,
  }));
  return NextResponse.json({ configured: true, variants });
}
