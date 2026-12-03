-- ============================================================================
-- VELOCITY — Seed dữ liệu (chạy SAU schema.sql, trong SQL Editor)
-- 12 sản phẩm lấy đúng từ lib/data.ts (tên/giá/giá cũ/rating/lượt đánh giá/
-- danh mục/ảnh Unsplash). Chạy lại nhiều lần vẫn an toàn (ON CONFLICT).
-- ============================================================================

insert into public.products
  (id, name, description, price, old_price, discount_percent, rating, review_count, category, images)
values
  ('velocity-pro', 'Giày Chạy Velocity Pro',
   'Đế giữa bọt nitrogen siêu nhẹ, hoàn trả năng lượng 85%. Thiết kế thoáng khí, ôm chân, tối ưu cho chạy đường dài và luyện tập mỗi ngày.',
   2490000, 3290000, 24, 4.9, 1284, 'running',
   array['https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80']),
  ('court-dominator', 'Giày Bóng Rổ Court Dominator',
   'Cổ cao khóa mắt cá, đế bám sân vượt trội với vân herringbone. Đệm Zoom Air giúp bật nhảy cao và tiếp đất êm ái trong mọi pha tranh chấp.',
   3190000, 3990000, 20, 4.8, 976, 'basketball',
   array['https://images.unsplash.com/photo-1608231387042-66d1773070a5?auto=format&fit=crop&w=800&q=80']),
  ('flex-air', 'Giày Chạy Flex Air',
   'Nhẹ như không, linh hoạt theo từng bước chân. Lớp lưới engineered mesh thoáng mát, phù hợp chạy bộ buổi sáng và dạo phố.',
   1890000, null, null, 4.7, 842, 'running',
   array['https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80']),
  ('street-classic', 'Giày Sneaker Street Classic',
   'Phong cách đường phố kinh điển, da cao cấp kết hợp đế cao su bền bỉ. Dễ phối đồ, đi cả ngày vẫn thoải mái.',
   2190000, 2590000, 15, 4.8, 1103, 'running',
   array['https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80']),
  ('ultra-speed', 'Giày Chạy Ultra Speed',
   'Tấm carbon full-length tăng lực đẩy, đế siêu nhẹ chỉ 210g. Sinh ra cho tốc độ — lựa chọn của các vận động viên marathon.',
   2790000, null, null, 4.9, 654, 'running',
   array['https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80']),
  ('court-white', 'Giày Thể Thao Court White',
   'Trắng tinh khôi, tối giản, phối được với mọi outfit. Đế cupsole êm chân, da tổng hợp cao cấp chống nhăn hiệu quả.',
   1690000, 1990000, 15, 4.6, 731, 'basketball',
   array['https://images.unsplash.com/photo-1605348532760-6753d2c43329?auto=format&fit=crop&w=800&q=80']),
  ('dry-fit-tee', 'Áo Thun Thể Thao Dry-Fit',
   'Vải Dry-Fit thấm hút mồ hôi nhanh, khô thoáng cả buổi tập. Co giãn 4 chiều, đường may phẳng không gây cọ xát.',
   490000, 650000, 25, 4.7, 2105, 'apparel',
   array['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80']),
  ('training-hoodie', 'Áo Hoodie Training Pro',
   'Nỉ bông dày dặn, giữ ấm tốt, mũ trùm có dây rút. Logo thêu tinh tế — vừa tập gym vừa dạo phố đều hợp.',
   990000, 1290000, 23, 4.8, 689, 'apparel',
   array['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80']),
  ('windbreaker', 'Áo Khoác Gió Windbreaker',
   'Chống gió, chống nước nhẹ, gấp gọn bỏ túi. Lớp lót lưới thoáng khí — bạn đồng hành cho chạy bộ ngoài trời mùa mưa.',
   1290000, null, null, 4.6, 412, 'apparel',
   array['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80']),
  ('gym-backpack', 'Balo Thể Thao Gym Pro 25L',
   'Ngăn giày riêng thông thoáng, ngăn laptop 15.6 inch chống sốc, cổng sạc USB ngoài. Chất liệu chống nước, quai đeo êm vai.',
   890000, 1190000, 25, 4.8, 958, 'accessories',
   array['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80']),
  ('sport-cap', 'Mũ Lưỡi Trai Sport',
   'Vải cotton thoáng khí, quai điều chỉnh phía sau, logo thêu 3D nổi bật. Chống nắng hiệu quả khi tập luyện ngoài trời.',
   390000, null, null, 4.5, 387, 'accessories',
   array['https://images.unsplash.com/photo-1556306535-0f09a537f0a3?auto=format&fit=crop&w=800&q=80']),
  ('pro-basketball', 'Bóng Rổ Pro Indoor',
   'Da PU cao cấp, độ nảy chuẩn thi đấu, rãnh sâu bám tay. Dùng tốt cả sân trong nhà và sân ngoài trời.',
   690000, 890000, 22, 4.7, 523, 'accessories',
   array['https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=800&q=80'])
on conflict (id) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  old_price = excluded.old_price,
  discount_percent = excluded.discount_percent,
  rating = excluded.rating,
  review_count = excluded.review_count,
  category = excluded.category,
  images = excluded.images;

-- ---------------------------------------------------------------------------
-- Biến thể (màu × size) — tồn kho mẫu 15 mỗi biến thể.
-- Dữ liệu cũ không có size nào "hết hàng" nên mọi biến thể đều có hàng.
-- ---------------------------------------------------------------------------
do $$
declare
  p record;
  c text;
  s text;
begin
  for p in
    select 'velocity-pro' as id, array['Đỏ','Đen','Trắng'] as colors, array['40','41','42','43','44','45'] as sizes
    union all select 'court-dominator', array['Đen','Đỏ','Trắng'], array['40','41','42','43','44','45']
    union all select 'flex-air', array['Trắng','Xám','Xanh'], array['39','40','41','42','43','44']
    union all select 'street-classic', array['Trắng','Đen','Nâu'], array['40','41','42','43','44']
    union all select 'ultra-speed', array['Xanh','Đen','Đỏ'], array['40','41','42','43','44','45']
    union all select 'court-white', array['Trắng','Đen'], array['39','40','41','42','43','44']
    union all select 'dry-fit-tee', array['Trắng','Đen','Đỏ'], array['S','M','L','XL','XXL']
    union all select 'training-hoodie', array['Đen','Xám','Xanh navy'], array['S','M','L','XL','XXL']
    union all select 'windbreaker', array['Đen','Đỏ','Xanh'], array['S','M','L','XL']
    union all select 'gym-backpack', array['Đen','Xám'], array['25L']
    union all select 'sport-cap', array['Đen','Trắng','Đỏ'], array['Free size']
    union all select 'pro-basketball', array['Cam'], array['Size 7']
  loop
    foreach c in array p.colors loop
      foreach s in array p.sizes loop
        insert into public.product_variants (product_id, color, size, stock)
        values (p.id, c, s, 15)
        on conflict (product_id, color, size) do nothing;
      end loop;
    end loop;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Voucher
-- VELOCITY10: giữ đúng mã cũ — giảm 10%, không yêu cầu đơn tối thiểu.
-- VEL50 / VEL150: mã theo ngưỡng đơn (mẫu cho nhóm voucher nhiều mức).
-- ---------------------------------------------------------------------------
insert into public.vouchers
  (code, discount_type, discount_value, min_order, expires_at, active)
values
  ('VELOCITY10', 'percent', 10, 0, '2026-12-31T23:59:59+07:00', true),
  ('VEL50', 'fixed', 50000, 1000000, '2026-12-31T23:59:59+07:00', true),
  ('VEL150', 'fixed', 150000, 2000000, '2026-12-31T23:59:59+07:00', true)
on conflict (code) do update set
  discount_type = excluded.discount_type,
  discount_value = excluded.discount_value,
  min_order = excluded.min_order,
  expires_at = excluded.expires_at,
  active = excluded.active;
