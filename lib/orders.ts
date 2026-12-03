// Lịch sử đơn hàng — đọc/ghi qua API route /api/orders (database thật).
// Đơn chỉ lưu ở server; client không bao giờ tự ghi vào bảng orders.

export type OrderMethod = "momo" | "zalopay" | "cod";

export interface OrderItem {
  productId: string;
  name: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  image: string;
}

export interface Order {
  id: string; // mã đơn hiển thị, dạng VEL-YYYYMMDD-XXXX
  uuid: string;
  createdAt: string; // ISO string
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  method: OrderMethod;
  status: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  province: string;
  district: string;
  ward: string;
  note: string;
}

export const ORDER_METHOD_LABELS: Record<OrderMethod, string> = {
  momo: "MoMo (quét mã QR)",
  zalopay: "ZaloPay (quét mã QR)",
  cod: "COD — Thanh toán khi nhận hàng",
};

export const ORDER_STATUSES = [
  "Đã đặt",
  "Đang giao",
  "Hoàn thành",
  "Đã hủy",
] as const;

export interface CreateOrderInput {
  items: {
    productId: string;
    color: string;
    size: string;
    quantity: number;
  }[];
  voucherCode?: string;
  paymentMethod: OrderMethod;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  province: string;
  district: string;
  ward: string;
  note?: string;
}

/** Gửi đơn lên server: kiểm tra kho + voucher ở server rồi mới ghi DB. */
export async function createOrder(
  input: CreateOrderInput
): Promise<{ ok: boolean; orderCode?: string; total?: number; error?: string }> {
  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return { ok: false, error: data?.error ?? "Đặt hàng thất bại." };
    }
    return { ok: true, orderCode: data.orderCode, total: data.total };
  } catch {
    return { ok: false, error: "Không kết nối được tới máy chủ. Thử lại sau." };
  }
}

/** Đơn của tài khoản đang đăng nhập, mới nhất trước. */
export async function getMyOrders(): Promise<{
  ok: boolean;
  orders: Order[];
  configured: boolean;
  error?: string;
}> {
  try {
    const res = await fetch("/api/orders");
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        ok: false,
        orders: [],
        configured: data?.configured !== false,
        error: data?.error ?? "Không tải được đơn hàng.",
      };
    }
    return { ok: true, orders: data.orders ?? [], configured: true };
  } catch {
    return {
      ok: false,
      orders: [],
      configured: true,
      error: "Không kết nối được tới máy chủ. Thử lại sau.",
    };
  }
}
