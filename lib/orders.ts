// Lịch sử đơn hàng lưu localStorage (demo frontend, chưa có backend).
// Mỗi đơn gắn với email tài khoản đang đăng nhập, tài khoản khác
// đăng nhập sẽ chỉ thấy đơn của mình.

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
  id: string;
  email: string;
  createdAt: string; // ISO string
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  method: OrderMethod;
  status: string;
}

const ORDERS_KEY = "velocity-orders";

export const ORDER_METHOD_LABELS: Record<OrderMethod, string> = {
  momo: "MoMo (quét mã QR)",
  zalopay: "ZaloPay (quét mã QR)",
  cod: "COD — Thanh toán khi nhận hàng",
};

/** Mã đơn dạng VEL-YYYYMMDD-XXXX (ngày + 4 số ngẫu nhiên). */
export function generateOrderCode(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `VEL-${y}${m}${d}-${rand}`;
}

function readAllOrders(): Order[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Order[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Lưu một đơn hàng mới (thêm lên đầu danh sách). */
export function saveOrder(order: Order): void {
  try {
    const all = readAllOrders();
    all.unshift(order);
    localStorage.setItem(ORDERS_KEY, JSON.stringify(all));
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
}

/** Đơn của một email, mới nhất trước. */
export function getOrdersByEmail(email: string): Order[] {
  const normalized = email.trim().toLowerCase();
  return readAllOrders().filter(
    (o) => o.email.trim().toLowerCase() === normalized
  );
}
