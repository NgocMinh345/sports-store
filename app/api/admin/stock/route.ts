// API quản trị tồn kho: xem sản phẩm + biến thể, sửa số lượng stock.
// Chỉ admin mới gọi được.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";

export interface AdminVariant {
  id: string;
  productId: string;
  productName: string;
  color: string;
  size: string;
  stock: number;
}

export async function GET() {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { service } = auth;

  const { data: products, error: prodErr } = await service
    .from("products")
    .select("id, name, price")
    .order("name");
  if (prodErr || !products) {
    return NextResponse.json(
      { error: "Không tải được sản phẩm." },
      { status: 500 }
    );
  }
  const { data: variants, error: varErr } = await service
    .from("product_variants")
    .select("id, product_id, color, size, stock")
    .order("product_id")
    .order("color")
    .order("size");
  if (varErr) {
    return NextResponse.json(
      { error: "Không tải được tồn kho." },
      { status: 500 }
    );
  }
  const nameById = new Map(
    products.map((p) => [p.id as string, p.name as string])
  );
  const mapped: AdminVariant[] = (variants ?? []).map((v) => ({
    id: v.id as string,
    productId: v.product_id as string,
    productName: nameById.get(v.product_id as string) ?? v.product_id as string,
    color: v.color as string,
    size: v.size as string,
    stock: v.stock as number,
  }));
  return NextResponse.json({ variants: mapped });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { service } = auth;

  let body: { variantId?: string; stock?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const variantId = body.variantId ?? "";
  const stock = body.stock;
  if (!variantId || !Number.isInteger(stock) || (stock as number) < 0) {
    return NextResponse.json(
      { error: "Số lượng tồn kho không hợp lệ." },
      { status: 400 }
    );
  }
  const { error } = await service
    .from("product_variants")
    .update({ stock })
    .eq("id", variantId);
  if (error) {
    return NextResponse.json(
      { error: "Không cập nhật được tồn kho." },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}
