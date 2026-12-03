// API đơn hàng (database thật).
// POST: tạo đơn — kiểm tra kho + voucher ở server, trừ kho, ghi orders +
//   order_items. Giá lấy từ DB, không tin giá client gửi lên.
// GET: đơn của tài khoản đang đăng nhập (RLS chỉ cho xem đơn của mình).

import { NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import {
  getSupabaseServerClient,
  getSupabaseServiceClient,
} from "@/lib/supabase/server";
import { FREE_SHIPPING_THRESHOLD, SHIPPING_FEE } from "@/lib/shop";
import type { Order, OrderItem, OrderMethod } from "@/lib/orders";

const PAYMENT_METHODS: OrderMethod[] = ["momo", "zalopay", "cod"];
const PHONE_RE = /^[0-9\s.+()-]{9,15}$/;

function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VEL-${y}${m}${d}-${rand}`;
}

function mapOrder(row: Record<string, unknown>, items: OrderItem[]): Order {
  return {
    id: row.order_code as string,
    uuid: row.id as string,
    createdAt: row.created_at as string,
    items,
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
}

/** Hoàn lại kho cho các biến thể đã trừ (khi đơn tạo không thành công). */
async function restoreStock(
  service: SupabaseClient,
  items: OrderItemInput[]
): Promise<void> {
  for (const done of items) {
    const { data: cur } = await service
      .from("product_variants")
      .select("stock")
      .eq("product_id", done.productId)
      .eq("color", done.color)
      .eq("size", done.size)
      .single();
    if (cur) {
      await service
        .from("product_variants")
        .update({ stock: (cur.stock as number) + done.quantity })
        .eq("product_id", done.productId)
        .eq("color", done.color)
        .eq("size", done.size);
    }
  }
}

export async function GET() {
  const server = getSupabaseServerClient();
  if (!server) {
    return NextResponse.json(
      { error: "Chưa cấu hình database.", configured: false },
      { status: 503 }
    );
  }
  const {
    data: { user },
  } = await server.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn chưa đăng nhập." }, { status: 401 });
  }

  const { data: orders, error } = await server
    .from("orders")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  if (error || !orders) {
    return NextResponse.json(
      { error: "Không tải được đơn hàng." },
      { status: 500 }
    );
  }

  const ids = orders.map((o) => o.id as string);
  const { data: items } = ids.length
    ? await server.from("order_items").select("*").in("order_id", ids)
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

  return NextResponse.json({
    orders: orders.map((o) =>
      mapOrder(o as Record<string, unknown>, byOrder.get(o.id as string) ?? [])
    ),
  });
}

interface OrderItemInput {
  productId: string;
  color: string;
  size: string;
  quantity: number;
}

export async function POST(req: Request) {
  const server = getSupabaseServerClient();
  if (!server) {
    return NextResponse.json(
      { error: "Chưa cấu hình database.", configured: false },
      { status: 503 }
    );
  }
  const {
    data: { user },
  } = await server.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Bạn chưa đăng nhập." }, { status: 401 });
  }
  const service = getSupabaseServiceClient();
  if (!service) {
    return NextResponse.json(
      { error: "Chưa cấu hình database.", configured: false },
      { status: 503 }
    );
  }

  let body: {
    items?: OrderItemInput[];
    voucherCode?: string;
    paymentMethod?: string;
    customerName?: string;
    phone?: string;
    email?: string;
    address?: string;
    province?: string;
    district?: string;
    ward?: string;
    note?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Dữ liệu gửi lên không hợp lệ." }, { status: 400 });
  }

  const items = body.items ?? [];
  const paymentMethod = body.paymentMethod ?? "";
  const customerName = (body.customerName ?? "").trim();
  const phone = (body.phone ?? "").trim();
  const email = (body.email ?? "").trim().toLowerCase();
  const address = (body.address ?? "").trim();
  const province = (body.province ?? "").trim();
  const district = (body.district ?? "").trim();
  const ward = (body.ward ?? "").trim();
  const note = (body.note ?? "").trim();
  const voucherCode = (body.voucherCode ?? "").trim().toUpperCase();

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: "Giỏ hàng trống." }, { status: 400 });
  }
  if (!PAYMENT_METHODS.includes(paymentMethod as OrderMethod)) {
    return NextResponse.json(
      { error: "Phương thức thanh toán không hợp lệ." },
      { status: 400 }
    );
  }
  if (
    !customerName ||
    !PHONE_RE.test(phone) ||
    !email.includes("@") ||
    !address ||
    !province ||
    !district ||
    !ward
  ) {
    return NextResponse.json(
      { error: "Vui lòng điền đầy đủ thông tin giao hàng." },
      { status: 400 }
    );
  }
  for (const it of items) {
    if (
      !it.productId ||
      !it.color ||
      !it.size ||
      !Number.isInteger(it.quantity) ||
      it.quantity < 1 ||
      it.quantity > 99
    ) {
      return NextResponse.json(
        { error: "Giỏ hàng có món không hợp lệ." },
        { status: 400 }
      );
    }
  }

  // 1. Lấy giá + tên + ảnh từ DB (không tin giá client gửi).
  const productIds = Array.from(new Set(items.map((i) => i.productId)));
  const { data: products, error: prodErr } = await service
    .from("products")
    .select("id, name, price, images")
    .in("id", productIds);
  if (prodErr || !products) {
    return NextResponse.json(
      { error: "Không đọc được thông tin sản phẩm." },
      { status: 500 }
    );
  }
  const productById = new Map(products.map((p) => [p.id as string, p]));
  for (const it of items) {
    if (!productById.has(it.productId)) {
      return NextResponse.json(
        { error: `Sản phẩm ${it.productId} không tồn tại.` },
        { status: 400 }
      );
    }
  }

  // 2. Trừ kho từng biến thể bằng hàm SQL nguyên tử. Nếu món nào hết hàng
  // thì hoàn lại số đã trừ cho các món trước rồi báo lỗi.
  const decremented: OrderItemInput[] = [];
  for (const it of items) {
    const { data, error } = await service.rpc("decrement_stock", {
      p_product_id: it.productId,
      p_color: it.color,
      p_size: it.size,
      p_qty: it.quantity,
    });
    if (error || data === null) {
      await restoreStock(service, decremented);
      const product = productById.get(it.productId);
      return NextResponse.json(
        {
          error: `Sản phẩm "${product?.name ?? it.productId}" (${it.color} / Size ${it.size}) chỉ còn ít hơn ${it.quantity} món. Vui lòng giảm số lượng.`,
        },
        { status: 400 }
      );
    }
    decremented.push(it);
  }

  // 3. Tính tiền từ giá DB.
  const orderItems: OrderItem[] = items.map((it) => {
    const p = productById.get(it.productId) as {
      name: string;
      price: number;
      images: string[];
    };
    return {
      productId: it.productId,
      name: p.name,
      color: it.color,
      size: it.size,
      quantity: it.quantity,
      price: p.price,
      image: p.images?.[0] ?? "",
    };
  });
  const subtotal = orderItems.reduce(
    (sum, i) => sum + i.price * i.quantity,
    0
  );

  // 4. Kiểm tra voucher ở server.
  let discount = 0;
  if (voucherCode) {
    const { data: voucher } = await service
      .from("vouchers")
      .select("*")
      .eq("code", voucherCode)
      .single();
    const usable =
      voucher &&
      voucher.active === true &&
      (!voucher.expires_at || new Date(voucher.expires_at as string) > new Date()) &&
      subtotal >= ((voucher.min_order as number) ?? 0);
    if (!usable) {
      // Hoàn kho vì đơn không tạo được.
      await restoreStock(service, decremented);
      return NextResponse.json(
        { error: "Mã giảm giá không hợp lệ hoặc chưa đủ điều kiện." },
        { status: 400 }
      );
    }
    discount =
      voucher.discount_type === "percent"
        ? Math.round((subtotal * (voucher.discount_value as number)) / 100)
        : Math.min(voucher.discount_value as number, subtotal);
  }

  const shipping =
    subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = Math.max(0, subtotal + shipping - discount);

  // 5. Ghi đơn + chi tiết đơn.
  const orderCode = generateOrderCode();
  const { data: order, error: orderErr } = await service
    .from("orders")
    .insert({
      order_code: orderCode,
      user_id: user.id,
      customer_name: customerName,
      phone,
      email,
      address,
      province,
      district,
      ward,
      note,
      payment_method: paymentMethod,
      subtotal,
      discount,
      shipping_fee: shipping,
      total,
      status: "Đã đặt",
    })
    .select("id")
    .single();
  if (orderErr || !order) {
    return NextResponse.json(
      { error: "Không tạo được đơn hàng. Thử lại sau." },
      { status: 500 }
    );
  }
  const { error: itemsErr } = await service.from("order_items").insert(
    orderItems.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      product_name: i.name,
      color: i.color,
      size: i.size,
      quantity: i.quantity,
      unit_price: i.price,
      image: i.image,
    }))
  );
  if (itemsErr) {
    await service.from("orders").delete().eq("id", order.id);
    return NextResponse.json(
      { error: "Không tạo được đơn hàng. Thử lại sau." },
      { status: 500 }
    );
  }

  return NextResponse.json({ orderCode, total });
}
