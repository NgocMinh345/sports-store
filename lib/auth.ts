// Quản lý tài khoản mock phía client (demo frontend, chưa có backend).
// Tài khoản đăng ký và phiên đăng nhập đều lưu trong localStorage.
//
// CẢNH BÁO BẢO MẬT: mật khẩu đang lưu dạng text thuần chỉ để demo.
// Bản thật phải dùng backend + hash mật khẩu (bcrypt/argon2), không bao giờ
// lưu mật khẩu dạng text thuần ở client hay server.

export interface Account {
  name: string;
  email: string;
  password: string;
}

export interface SessionUser {
  name: string;
  email: string;
}

const ACCOUNTS_KEY = "velocity-accounts";
const SESSION_KEY = "velocity-user";

/** Tên sự kiện phát ra mỗi khi phiên đăng nhập thay đổi (đăng nhập/đăng xuất). */
export const AUTH_EVENT = "velocity-auth";

function readAccounts(): Account[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Account[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeAccounts(accounts: Account[]): void {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
}

/** Đăng ký tài khoản mới. Thất bại nếu email đã được đăng ký trước đó. */
export function registerAccount(
  name: string,
  email: string,
  password: string
): { ok: boolean; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const accounts = readAccounts();
  if (
    accounts.some((a) => a.email.toLowerCase() === normalizedEmail)
  ) {
    return {
      ok: false,
      error: "Email này đã được đăng ký. Hãy đăng nhập.",
    };
  }
  accounts.push({ name: name.trim(), email: normalizedEmail, password });
  writeAccounts(accounts);
  return { ok: true };
}

/**
 * Đăng nhập. Chỉ thành công khi email đã đăng ký và đúng mật khẩu
 * của tài khoản đó.
 */
export function loginAccount(
  email: string,
  password: string
): { ok: boolean; user?: SessionUser; error?: string } {
  const normalizedEmail = email.trim().toLowerCase();
  const account = readAccounts().find(
    (a) => a.email.toLowerCase() === normalizedEmail
  );
  if (!account) {
    return {
      ok: false,
      error: "Email chưa được đăng ký. Hãy đăng ký tài khoản trước.",
    };
  }
  if (account.password !== password) {
    return { ok: false, error: "Mật khẩu không đúng. Vui lòng thử lại." };
  }
  const user: SessionUser = { name: account.name, email: account.email };
  saveSession(user);
  return { ok: true, user };
}

/** Lưu phiên đăng nhập và báo cho Navbar cập nhật. */
export function saveSession(user: SessionUser): void {
  try {
    localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}

/** Đọc phiên đăng nhập hiện tại (null nếu chưa đăng nhập). */
export function getSession(): SessionUser | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

/** Đăng xuất: xóa phiên và báo cho Navbar cập nhật. */
export function logout(): void {
  try {
    localStorage.removeItem(SESSION_KEY);
  } catch {
    // localStorage bị chặn thì bỏ qua
  }
  window.dispatchEvent(new Event(AUTH_EVENT));
}
