// Sản phẩm yêu thích lưu localStorage, theo từng tài khoản đăng nhập.
// Dạng lưu: { [email]: productId[] }.

const WISHLIST_KEY = "velocity-wishlist";

/** Tên sự kiện phát ra mỗi khi danh sách yêu thích thay đổi. */
export const WISHLIST_EVENT = "velocity-wishlist";

function readAll(): Record<string, string[]> {
  try {
    const raw = localStorage.getItem(WISHLIST_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, string[]>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeAll(all: Record<string, string[]>): void {
  try {
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(all));
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
}

export function getWishlist(email: string): string[] {
  const all = readAll();
  const list = all[email.trim().toLowerCase()];
  return Array.isArray(list) ? list : [];
}

export function isWishlisted(email: string, productId: string): boolean {
  return getWishlist(email).includes(productId);
}

/** Bấm tim: chưa có thì thêm, có rồi thì bỏ. Trả về trạng thái mới. */
export function toggleWishlist(email: string, productId: string): boolean {
  const key = email.trim().toLowerCase();
  const all = readAll();
  const list = getWishlist(key);
  const exists = list.includes(productId);
  all[key] = exists
    ? list.filter((id) => id !== productId)
    : [...list, productId];
  writeAll(all);
  return !exists;
}
