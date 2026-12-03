// API kiểm tra mã giảm giá (server kiểm tra ngưỡng + hạn dùng + trạng thái).
// Client KHÔNG tự tính giảm giá — số tiền giảm cuối cùng do /api/orders tính.

import { NextResponse } from "next/server";
import { getSupabaseServiceClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  let body: { code?: string; subtotal?: number };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const code = (body.code ?? "").trim().toUpperCase();
  const subtotal = body.subtotal ?? 0;
  if (!code) {
    return NextResponse.json({ error: "Chưa nhập mã giảm giá." }, { status: 400 });
  }

  const service = getSupabaseServiceClient();
  if (!service) {
    // Chưa cấu hình database: giữ đúng luật cũ của bản tĩnh cho mã
    // VELOCITY10 (giảm 10%) để giỏ hàng vẫn dùng thử được.
    if (code === "VELOCITY10") {
      return NextResponse.json({
        ok: true,
        code,
        discount: Math.round(subtotal * 0.1),
        discountType: "percent",
        configured: false,
      });
    }
    return NextResponse.json(
      { error: "Mã giảm giá không hợp lệ.", configured: false },
      { status: 400 }
    );
  }

  const { data: voucher } = await service
    .from("vouchers")
    .select("*")
    .eq("code", code)
    .single();
  const usable =
    voucher &&
    voucher.active === true &&
    (!voucher.expires_at || new Date(voucher.expires_at as string) > new Date()) &&
    subtotal >= ((voucher.min_order as number) ?? 0);
  if (!usable) {
    return NextResponse.json(
      { error: "Mã giảm giá không hợp lệ hoặc chưa đủ điều kiện." },
      { status: 400 }
    );
  }
  const discount =
    voucher.discount_type === "percent"
      ? Math.round((subtotal * (voucher.discount_value as number)) / 100)
      : Math.min(voucher.discount_value as number, subtotal);
  return NextResponse.json({
    ok: true,
    code,
    discount,
    discountType: voucher.discount_type,
    configured: true,
  });
}
