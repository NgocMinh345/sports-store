# VELOCITY — Website bán đồ thể thao

Website bán đồ thể thao phong cách Nike/Adidas: giao diện premium, tối giản,
tone đen – trắng – đỏ, responsive cho điện thoại và máy tính.

Công nghệ: **React + Next.js 14 (App Router) + Tailwind CSS + Framer Motion**.

## Tính năng

- **Trang chủ**: banner hero lớn, danh mục, sản phẩm nổi bật, banner khuyến mãi, lợi ích mua sắm
- **Danh sách sản phẩm** (`/products`): lọc theo danh mục, tìm kiếm, sắp xếp theo giá / đánh giá
- **Chi tiết sản phẩm** (`/products/[id]`): chọn màu, chọn size, chọn số lượng, sản phẩm liên quan
- **Giỏ hàng**: drawer trượt từ phải + trang giỏ hàng đầy đủ (tăng/giảm số lượng, xóa, mã giảm giá `VELOCITY10` giảm 10%, miễn phí ship đơn từ 1.000.000 ₫), lưu vào localStorage
- **Thanh toán**: chọn MoMo QR, ZaloPay QR hoặc COD. Chọn MoMo/ZaloPay thì hiện mã QR đúng số tiền đơn hàng (xem mục "Thanh toán QR" bên dưới), bấm "Tôi đã chuyển khoản" để xác nhận rồi nhận mã đơn
- **Đăng nhập / Đăng ký** (`/login`): phải đăng ký tài khoản trước (tên, email, mật khẩu, lưu vào localStorage), đăng nhập chỉ thành công khi đúng email + mật khẩu đã đăng ký, sai thì báo lỗi rõ ràng. Nút Đăng xuất màu đỏ thấy rõ trên Navbar khi đã đăng nhập
- Hiệu ứng mượt với Framer Motion: hero, card sản phẩm, drawer giỏ hàng, chuyển trang danh sách

## Chạy project

```bash
npm install
npm run dev
```

Mở http://localhost:3000 trên trình duyệt.

Các lệnh khác:

```bash
npm run build   # Build production
npm run start   # Chạy bản production sau khi build
```

## Cấu trúc thư mục

```
sports-store/
├── app/
│   ├── layout.tsx            # Layout chung: Navbar, Footer, CartDrawer, CartProvider
│   ├── globals.css           # Tailwind + style chung
│   ├── page.tsx              # Trang chủ
│   ├── products/
│   │   ├── page.tsx          # Danh sách sản phẩm (lọc, tìm kiếm, sắp xếp)
│   │   └── [id]/page.tsx     # Chi tiết sản phẩm
│   ├── cart/page.tsx         # Trang giỏ hàng + thanh toán QR MoMo/ZaloPay/COD (demo)
│   └── login/page.tsx        # Trang đăng nhập / đăng ký (mock, localStorage)
├── components/
│   ├── Navbar.tsx            # Header + menu mobile + badge giỏ hàng
│   ├── Footer.tsx
│   ├── Hero.tsx              # Banner lớn trang chủ
│   ├── ProductCard.tsx       # Card sản phẩm
│   └── CartDrawer.tsx        # Drawer giỏ hàng trượt từ phải
├── lib/
│   ├── data.ts               # 12 sản phẩm thật + hàm format giá, tính giảm giá
│   ├── auth.ts               # Đăng ký/đăng nhập mock: tài khoản + phiên localStorage
│   └── cart-context.tsx      # CartProvider: thêm/xóa/sửa số lượng, lưu localStorage
├── package.json
├── next.config.js            # Cho phép ảnh remote từ images.unsplash.com
├── tailwind.config.js        # Màu brand đỏ #E11D2E, màu ink đen
├── postcss.config.js
└── tsconfig.json
```

## Thanh toán QR (demo)

Ở trang giỏ hàng, người mua chọn MoMo QR, ZaloPay QR hoặc COD. Khi chọn
MoMo/ZaloPay, trang hiện mã QR tạo từ API công khai
`api.qrserver.com` với nội dung `VELOCITY|ORDER:<mã đơn>|AMOUNT:<số tiền>|METHOD:<MOMO|ZALOPAY>`.
Người mua quét mã bằng app rồi bấm "Tôi đã chuyển khoản" để hoàn tất đơn.

**Đây là QR demo phía frontend, chưa thu tiền thật.** Muốn thu tiền thật
cần: tài khoản merchant MoMo/ZaloPay, backend tạo đơn và ký giao dịch
(MoMo payment API / ZaloPay order API), webhook xác nhận thanh toán rồi mới
đánh dấu đơn đã trả — không dùng mã QR tĩnh mã hóa chuỗi text như bản demo.

## Tài khoản (demo)

Đăng ký lưu tài khoản vào localStorage (`velocity-accounts`), phiên đăng
nhập lưu ở `velocity-user`. Mật khẩu đang lưu dạng text thuần chỉ để demo;
bản thật phải dùng backend + hash mật khẩu, không bao giờ lưu mật khẩu
dạng text thuần.

## Ghi chú

- Ảnh sản phẩm dùng ảnh thật từ Unsplash (`images.unsplash.com`).
- Toàn bộ dữ liệu là mock phía client, chưa có backend / API thật. Muốn mở rộng:
  thêm API route trong `app/api/`, thay `lib/data.ts` bằng fetch từ backend,
  thay form đăng nhập mock bằng NextAuth hoặc API đăng nhập thật.
- Mã giảm giá demo: `VELOCITY10` (giảm 10%).
