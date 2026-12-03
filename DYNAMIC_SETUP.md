# VELOCITY — Hướng dẫn chạy web động (Next.js + Supabase + Vercel)

Bản web động đã xong code trên nhánh `dynamic-supabase` của repo
NgocMinh345/sports-store. TRAN chỉ cần làm 3 việc dưới đây là có web động
chạy thật — toàn bộ miễn phí, không cần nhập thẻ.

## 1. Tạo project Supabase (miễn phí)

1. Vào https://supabase.com → **Start your project** → đăng nhập bằng **GitHub** (tài khoản NgocMinh345).
2. **New project** → đặt tên `velocity-shop`, chọn mật khẩu database (ghi nhớ lại), chọn region **Singapore** (gần VN nhất) → **Create new project**. Chờ ~1 phút.
3. **Tắt xác nhận email** (để đăng ký xong đăng nhập được ngay, khỏi mở mail):
   Authentication → Providers → Email → tắt **Confirm email** → Save.
4. **Chạy schema + seed:** mở **SQL Editor** → **New query** →
   dán toàn bộ nội dung file `supabase/schema.sql` → **Run**.
   Chạy tiếp một query mới với toàn bộ file `supabase/seed.sql` → **Run**.
   Kiểm tra: Table Editor phải thấy 8 bảng (`profiles`, `products`,
   `product_variants`, `vouchers`, `orders`, `order_items`, `reviews`,
   `wishlist_items`); bảng `products` có 12 dòng, `product_variants` có 147 dòng.
5. **Lấy 3 key:** Project Settings → API → copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` (**secret** — chỉ điền vào Vercel, không gửi cho ai, không dán vào chat) → `SUPABASE_SERVICE_ROLE_KEY`

## 2. Deploy lên Vercel (miễn phí)

1. Vào https://vercel.com → đăng nhập bằng **GitHub** (NgocMinh345).
2. **Add New → Project** → Import repo **NgocMinh345/sports-store**.
3. Ở bước Import, chọn nhánh **dynamic-supabase** (không phải main).
   Framework Preset: Next.js (tự nhận). Không cần sửa Build Command.
4. **Environment Variables:** điền đúng 3 biến ở mục 1.5 (nhớ chọn cả 3 môi
   trường Production + Preview + Development).
5. **Deploy** → chờ build xong → Vercel cho link dạng
   `https://sports-store-xxx.vercel.app`. Mở link kiểm tra:
   - Trang chủ, /products, /products/velocity-pro, /cart tải được.
   - Đăng ký tài khoản mới → đăng nhập được ngay (đã tắt Confirm email).
   - Thêm giỏ → đặt COD → vào /orders thấy đơn, mã VEL-...; vào /admin
     (đăng nhập bằng tranminh2022004@gmail.com) thấy đơn + sửa được tồn kho.
   - Bấm tim ở sản phẩm → /wishlist thấy món; viết đánh giá ở trang chi tiết.
6. Mỗi lần push code mới lên nhánh `dynamic-supabase`, Vercel tự deploy lại.

## 3. Chạy thử trên máy (không bắt buộc)

```bash
cd ~/workspace/projects/sports-store   # (hoặc git clone nhánh dynamic-supabase)
cp .env.example .env.local             # điền 3 key thật vào .env.local
npm install
npm run dev                            # mở http://localhost:3000
```

Chưa có key thì web vẫn mở được: các trang hiện thông báo
"Chưa cấu hình database" gọn gàng thay vì crash, giỏ hàng và đã-xem-gần-đây
vẫn chạy bằng localStorage như bản tĩnh cũ.

## 4. Khi nào chuyển site live sang bản động?

Site live hiện tại https://velocity-shop-nm.netlify.app vẫn là bản tĩnh cũ
(nhánh main) — **không tự đổi**. Chỉ chuyển khi TRAN duyệt, bằng 1 trong 2 cách:

- **Cách A (khuyên dùng):** dùng luôn link Vercel mới, đăng link đó cho
  khách; site Netlify cũ giữ nguyên làm bản dự phòng.
- **Cách B:** đổi tên miền/link Netlify trỏ sang Vercel (cần sửa DNS hoặc
  redirect trong Netlify) — làm khi TRAN quyết.

## Những gì bản động làm được — và giới hạn còn lại

**Đã thật:** đăng nhập/đăng ký bằng Supabase Auth (mật khẩu hash ở server);
đơn hàng lưu DB + trừ kho theo từng màu/size (kiểm tra ở server, không tin
client); voucher kiểm tra ngưỡng + hạn dùng ở server (VELOCITY10 giảm 10%,
VEL50 giảm 50k đơn từ 1tr, VEL150 giảm 150k đơn từ 2tr); yêu thích + đánh giá
lưu DB theo tài khoản; trang /admin (đơn hàng, đổi trạng thái, sửa tồn kho);
form giao hàng (tên/SĐT/email/địa chỉ/tỉnh/quận/phường + ghi chú) lưu vào đơn.

**Chưa làm (ghi rõ để khỏi hiểu lầm):**
- Giỏ hàng vẫn lưu localStorage (chưa đồng bộ lên DB): đổi máy thì giỏ trống,
  nhưng đơn hàng và yêu thích thì theo tài khoản, máy nào cũng thấy.
- Thanh toán vẫn COD + QR demo như bản cũ — chưa có cổng thanh toán thật
  (cần tài khoản merchant MoMo/ZaloPay/thẻ + ký giao dịch ở server).
- Admin chưa thêm/xóa sản phẩm (thêm bằng cách chạy seed hoặc thêm trực tiếp
  trong Supabase Table Editor).
- Đăng nhập Google/Apple chưa có (Supabase hỗ trợ sẵn — bật thêm trong
  Authentication → Providers khi cần).
- Kho trừ theo từng đơn gọi API; nếu 2 người mua cùng lúc 1 biến thể sắp hết
  thì có thể 1 người báo hết hàng sau khi đã trừ món kia (hiếm, chấp nhận
  được ở quy mô này).

## Đổi tài khoản quản trị

Mặc định chỉ email `tranminh2022004@gmail.com` được vào /admin (xem
`lib/supabase/admin.ts` → `ADMIN_EMAILS`). Muốn thêm admin khác: trong
Supabase SQL Editor chạy:

```sql
update public.profiles set is_admin = true where email = 'email-khac@gmail.com';
```
