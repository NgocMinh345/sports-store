// API quản trị đơn hàng: xem tất cả đơn + đổi trạng thái.
// Chỉ admin (email trong ADMIN_EMAILS hoặc profiles.is_admin) mới gọi được.

import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/supabase/require-admin";
import { ORDER_STATUSES, type Order, type OrderItem, type OrderMethod } from "@/lib/orders";

export async function GET(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { service } = auth;

  const status = new URL(req.url).searchParams.get("status") ?? "";
  let query = service
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);

  const { data: orders, error } = await query;
  if (error || !orders) {
    return NextResponse.json(
      { error: "Không tải được đơn hàng." },
      { status: 500 }
    );
  }
  const ids = orders.map((o) => o.id as string);
  const { data: items } = ids.length
    ? await service.from("order_items").select("*").in("order_id", ids)
    : { data: [] as Record<string, unknown>[] };

  const byOrder = new Map<string, OrderItem[]>();
  for (const it of items ?? []) {
    const list = byOrder.get(it.order_id as string) ?? [];
    list.push({
      productId: it.product_id as string,
      name: it.product_name as string,
      color: it.color as string,
      size: it.size as string,
      quantity: it.quantity as number,
      price: it.unit_price as number,
      image: (it.image as string) ?? "",
    });
    byOrder.set(it.order_id as string, list);
  }

  const mapped: Order[] = orders.map((o) => {
    const row = o as Record<string, unknown>;
    return {
      id: row.order_code as string,
      uuid: row.id as string,
      createdAt: row.created_at as string,
      items: byOrder.get(row.id as string) ?? [],
      subtotal: row.subtotal as number,
      discount: row.discount as number,
      shipping: row.shipping_fee as number,
      total: row.total as number,
      method: row.payment_method as OrderMethod,
      status: row.status as string,
      customerName: row.customer_name as string,
      phone: row.phone as string,
      email: row.email as string,
      address: row.address as string,
      province: row.province as string,
      district: row.district as string,
      ward: row.ward as string,
      note: (row.note as string) ?? "",
    };
  });
  return NextResponse.json({ orders: mapped });
}

export async function PATCH(req: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;
  const { service } = auth;

  let body: { id?: string; status?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu không hợp lệ." }, { status: 400 });
  }
  const id = body.id ?? "";
  const status = body.status ?? "";
  if (!id || !(ORDER_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json(
      { error: "Trạng thái không hợp lệ." },
      { status: 400 }
    );
  }
  const { error } = await service
    .from("orders")
    .update({ status })
    .eq("id", id);
  if (error) {
    return NextResponse.json(
      { error: "Không cập nhật được trạng thái." },
      { status: 500 }
    );
  }
  return NextResponse.json({ ok: true });
}
