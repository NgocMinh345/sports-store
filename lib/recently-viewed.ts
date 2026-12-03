// Sản phẩm đã xem gần đây, lưu localStorage trên máy cục bộ.
// Không gắn tài khoản — ai dùng máy này cũng thấy cùng danh sách.

const RECENT_KEY = "velocity-recently-viewed";
const MAX_ITEMS = 6;

export function getRecentlyViewed(): string[] {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as string[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/** Ghi một lượt xem: mới nhất lên đầu, không trùng, tối đa 6 món. */
export function recordView(productId: string): void {
  try {
    const list = getRecentlyViewed().filter((id) => id !== productId);
    list.unshift(productId);
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(list.slice(0, MAX_ITEMS))
    );
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
}
