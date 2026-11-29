import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-ink text-neutral-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <p className="text-xl font-black italic tracking-tight text-white">
            SPORT<span className="text-brand">ZONE</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed">
            Đồ thể thao chính hãng, phong cách tối giản, hiệu năng vượt trội.
            Đồng hành cùng bạn trên mọi hành trình vận động.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Mua sắm
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/products?category=running" className="hover:text-white">
                Giày chạy
              </Link>
            </li>
            <li>
              <Link href="/products?category=basketball" className="hover:text-white">
                Giày bóng rổ
              </Link>
            </li>
            <li>
              <Link href="/products?category=apparel" className="hover:text-white">
                Quần áo
              </Link>
            </li>
            <li>
              <Link href="/products?category=accessories" className="hover:text-white">
                Phụ kiện
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Hỗ trợ
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>
              <Link href="/cart" className="hover:text-white">
                Giỏ hàng
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-white">
                Đăng nhập
              </Link>
            </li>
            <li>
              <span>Chính sách đổi trả 30 ngày</span>
            </li>
            <li>
              <span>Hướng dẫn chọn size</span>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-white">
            Liên hệ
          </h3>
          <ul className="mt-4 space-y-2 text-sm">
            <li>Hotline: 1900 1234 (8:00 – 21:00)</li>
            <li>Email: hotro@sportzone.vn</li>
            <li>123 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-center text-xs text-neutral-400 sm:px-6 lg:px-8">
          © 2026 VELOCITY. Bản demo frontend — dữ liệu sản phẩm và đăng nhập
          chỉ mang tính minh họa, không có giao dịch thật.
        </p>
      </div>
    </footer>
  );
}
