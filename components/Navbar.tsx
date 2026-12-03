"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { useWishlist } from "@/lib/wishlist-context";
import { useAuth } from "@/lib/auth-context";

const NAV_LINKS = [
  { href: "/", label: "Trang chủ" },
  { href: "/products", label: "Sản phẩm" },
  { href: "/products?category=running", label: "Giày chạy" },
  { href: "/products?category=basketball", label: "Bóng rổ" },
  { href: "/products?category=apparel", label: "Quần áo" },
];

export default function Navbar() {
  const { count, openDrawer } = useCart();
  const { count: wishlistCount } = useWishlist();
  const { user, isAdmin, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = () => {
    void signOut().then(() => {
      setMenuOpen(false);
      router.push("/");
    });
  };

  return (
    <header
      className={`sticky top-0 z-40 bg-white transition-shadow ${
        scrolled ? "shadow-md" : "shadow-sm"
      }`}
    >
      {/* Thanh thông báo */}
      <div className="bg-ink text-center text-xs font-medium tracking-wide text-white sm:text-sm">
        <p className="px-4 py-2">
          Miễn phí vận chuyển cho đơn từ 1.000.000 ₫ — Đổi trả trong 30 ngày
        </p>
      </div>

      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2" aria-label="Trang chủ">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-lg font-black italic text-white">
            S
          </span>
          <span className="text-xl font-black italic tracking-tight">
            VELO<span className="text-brand">CITY</span>
          </span>
        </Link>

        {/* Menu desktop */}
        <ul className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={`text-sm font-semibold transition-colors hover:text-brand ${
                  pathname === link.href ? "text-brand" : "text-ink"
                }`}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2 sm:gap-3">
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden text-sm font-semibold sm:inline">
                Xin chào, {user.name}
              </span>
              <Link
                href="/orders"
                className="hidden rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold transition-colors hover:border-brand hover:text-brand sm:block"
              >
                Đơn hàng
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="hidden rounded-full border border-brand bg-red-50 px-4 py-2 text-sm font-semibold text-brand transition-colors hover:bg-brand hover:text-white sm:block"
                >
                  Quản trị
                </Link>
              )}
              <button
                onClick={handleLogout}
                className="rounded-full bg-brand px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-brand-dark"
              >
                Đăng xuất
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="hidden rounded-full border border-neutral-300 px-4 py-2 text-sm font-semibold transition-colors hover:border-brand hover:text-brand sm:block"
            >
              Đăng nhập
            </Link>
          )}

          {/* Yêu thích */}
          <Link
            href="/wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 text-lg transition-colors hover:border-brand hover:text-brand"
            aria-label={`Sản phẩm yêu thích, ${wishlistCount} sản phẩm`}
          >
            ♥
            {wishlistCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Giỏ hàng */}
          <button
            onClick={openDrawer}
            className="relative flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white transition-transform hover:scale-105"
            aria-label={`Giỏ hàng, ${count} sản phẩm`}
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
              />
            </svg>
            <AnimatePresence>
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white"
                >
                  {count}
                </motion.span>
              )}
            </AnimatePresence>
          </button>

          {/* Nút menu mobile */}
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-300 lg:hidden"
            aria-label="Mở menu"
          >
            <svg
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"}
              />
            </svg>
          </button>
        </div>
      </nav>

      {/* Menu mobile */}
      <AnimatePresence>
        {menuOpen && (
          <motion.ul
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden border-t border-neutral-100 lg:hidden"
          >
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="border-b border-neutral-100 last:border-0">
                <Link
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="block px-6 py-3 text-sm font-semibold hover:text-brand"
                >
                  {link.label}
                </Link>
              </li>
            ))}
            {!user && (
              <li className="border-b border-neutral-100">
                <Link
                  href="/login"
                  onClick={() => setMenuOpen(false)}
                  className="block px-6 py-3 text-sm font-semibold text-brand"
                >
                  Đăng nhập
                </Link>
              </li>
            )}
            {user && (
              <>
                <li className="border-b border-neutral-100">
                  <Link
                    href="/orders"
                    onClick={() => setMenuOpen(false)}
                    className="block px-6 py-3 text-sm font-semibold hover:text-brand"
                  >
                    Đơn hàng của tôi
                  </Link>
                </li>
                <li className="border-b border-neutral-100">
                  <Link
                    href="/wishlist"
                    onClick={() => setMenuOpen(false)}
                    className="block px-6 py-3 text-sm font-semibold hover:text-brand"
                  >
                    Sản phẩm yêu thích
                  </Link>
                </li>
                {isAdmin && (
                  <li className="border-b border-neutral-100">
                    <Link
                      href="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="block px-6 py-3 text-sm font-semibold text-brand"
                    >
                      Quản trị
                    </Link>
                  </li>
                )}
              </>
            )}
            {user && (
              <li className="border-b border-neutral-100">
                <button
                  onClick={handleLogout}
                  className="block w-full px-6 py-3 text-left text-sm font-semibold text-brand"
                >
                  Đăng xuất ({user.name})
                </button>
              </li>
            )}
          </motion.ul>
        )}
      </AnimatePresence>
    </header>
  );
}
