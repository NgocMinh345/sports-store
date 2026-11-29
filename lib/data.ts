export type Category = "running" | "basketball" | "apparel" | "accessories";

export interface Product {
  id: string;
  name: string;
  category: Category;
  categoryLabel: string;
  price: number;
  oldPrice?: number;
  description: string;
  colors: string[];
  sizes: string[];
  rating: number;
  reviews: number;
  image: string;
  badge?: "Mới" | "Bán chạy" | "Giảm giá";
  featured?: boolean;
}

export const CATEGORIES: { id: Category | "all"; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "running", label: "Giày chạy" },
  { id: "basketball", label: "Giày bóng rổ" },
  { id: "apparel", label: "Quần áo" },
  { id: "accessories", label: "Phụ kiện" },
];

const img = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=80`;

export const PRODUCTS: Product[] = [
  {
    id: "velocity-pro",
    name: "Giày Chạy Velocity Pro",
    category: "running",
    categoryLabel: "Giày chạy",
    price: 2490000,
    oldPrice: 3290000,
    description:
      "Đế giữa bọt nitrogen siêu nhẹ, hoàn trả năng lượng 85%. Thiết kế thoáng khí, ôm chân, tối ưu cho chạy đường dài và luyện tập mỗi ngày.",
    colors: ["Đỏ", "Đen", "Trắng"],
    sizes: ["40", "41", "42", "43", "44", "45"],
    rating: 4.9,
    reviews: 1284,
    image: img("photo-1542291026-7eec264c27ff"),
    badge: "Bán chạy",
    featured: true,
  },
  {
    id: "court-dominator",
    name: "Giày Bóng Rổ Court Dominator",
    category: "basketball",
    categoryLabel: "Giày bóng rổ",
    price: 3190000,
    oldPrice: 3990000,
    description:
      "Cổ cao khóa mắt cá, đế bám sân vượt trội với vân herringbone. Đệm Zoom Air giúp bật nhảy cao và tiếp đất êm ái trong mọi pha tranh chấp.",
    colors: ["Đen", "Đỏ", "Trắng"],
    sizes: ["40", "41", "42", "43", "44", "45"],
    rating: 4.8,
    reviews: 976,
    image: img("photo-1608231387042-66d1773070a5"),
    badge: "Mới",
    featured: true,
  },
  {
    id: "flex-air",
    name: "Giày Chạy Flex Air",
    category: "running",
    categoryLabel: "Giày chạy",
    price: 1890000,
    description:
      "Nhẹ như không, linh hoạt theo từng bước chân. Lớp lưới engineered mesh thoáng mát, phù hợp chạy bộ buổi sáng và dạo phố.",
    colors: ["Trắng", "Xám", "Xanh"],
    sizes: ["39", "40", "41", "42", "43", "44"],
    rating: 4.7,
    reviews: 842,
    image: img("photo-1549298916-b41d501d3772"),
    featured: true,
  },
  {
    id: "street-classic",
    name: "Giày Sneaker Street Classic",
    category: "running",
    categoryLabel: "Giày chạy",
    price: 2190000,
    oldPrice: 2590000,
    description:
      "Phong cách đường phố kinh điển, da cao cấp kết hợp đế cao su bền bỉ. Dễ phối đồ, đi cả ngày vẫn thoải mái.",
    colors: ["Trắng", "Đen", "Nâu"],
    sizes: ["40", "41", "42", "43", "44"],
    rating: 4.8,
    reviews: 1103,
    image: img("photo-1595950653106-6c9ebd614d3a"),
    badge: "Giảm giá",
    featured: true,
  },
  {
    id: "ultra-speed",
    name: "Giày Chạy Ultra Speed",
    category: "running",
    categoryLabel: "Giày chạy",
    price: 2790000,
    description:
      "Tấm carbon full-length tăng lực đẩy, đế siêu nhẹ chỉ 210g. Sinh ra cho tốc độ — lựa chọn của các vận động viên marathon.",
    colors: ["Xanh", "Đen", "Đỏ"],
    sizes: ["40", "41", "42", "43", "44", "45"],
    rating: 4.9,
    reviews: 654,
    image: img("photo-1606107557195-0e29a4b5b4aa"),
    badge: "Mới",
    featured: true,
  },
  {
    id: "court-white",
    name: "Giày Thể Thao Court White",
    category: "basketball",
    categoryLabel: "Giày bóng rổ",
    price: 1690000,
    oldPrice: 1990000,
    description:
      "Trắng tinh khôi, tối giản, phối được với mọi outfit. Đế cupsole êm chân, da tổng hợp cao cấp chống nhăn hiệu quả.",
    colors: ["Trắng", "Đen"],
    sizes: ["39", "40", "41", "42", "43", "44"],
    rating: 4.6,
    reviews: 731,
    image: img("photo-1605348532760-6753d2c43329"),
    badge: "Giảm giá",
  },
  {
    id: "dry-fit-tee",
    name: "Áo Thun Thể Thao Dry-Fit",
    category: "apparel",
    categoryLabel: "Quần áo",
    price: 490000,
    oldPrice: 650000,
    description:
      "Vải Dry-Fit thấm hút mồ hôi nhanh, khô thoáng cả buổi tập. Co giãn 4 chiều, đường may phẳng không gây cọ xát.",
    colors: ["Trắng", "Đen", "Đỏ"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    rating: 4.7,
    reviews: 2105,
    image: img("photo-1521572163474-6864f9cf17ab"),
    badge: "Bán chạy",
    featured: true,
  },
  {
    id: "training-hoodie",
    name: "Áo Hoodie Training Pro",
    category: "apparel",
    categoryLabel: "Quần áo",
    price: 990000,
    oldPrice: 1290000,
    description:
      "Nỉ bông dày dặn, giữ ấm tốt, mũ trùm có dây rút. Logo thêu tinh tế — vừa tập gym vừa dạo phố đều hợp.",
    colors: ["Đen", "Xám", "Xanh navy"],
    sizes: ["S", "M", "L", "XL", "XXL"],
    rating: 4.8,
    reviews: 689,
    image: img("photo-1556821840-3a63f95609a7"),
  },
  {
    id: "windbreaker",
    name: "Áo Khoác Gió Windbreaker",
    category: "apparel",
    categoryLabel: "Quần áo",
    price: 1290000,
    description:
      "Chống gió, chống nước nhẹ, gấp gọn bỏ túi. Lớp lót lưới thoáng khí — bạn đồng hành cho chạy bộ ngoài trời mùa mưa.",
    colors: ["Đen", "Đỏ", "Xanh"],
    sizes: ["S", "M", "L", "XL"],
    rating: 4.6,
    reviews: 412,
    image: img("photo-1591047139829-d91aecb6caea"),
    badge: "Mới",
  },
  {
    id: "gym-backpack",
    name: "Balo Thể Thao Gym Pro 25L",
    category: "accessories",
    categoryLabel: "Phụ kiện",
    price: 890000,
    oldPrice: 1190000,
    description:
      "Ngăn giày riêng thông thoáng, ngăn laptop 15.6 inch chống sốc, cổng sạc USB ngoài. Chất liệu chống nước, quai đeo êm vai.",
    colors: ["Đen", "Xám"],
    sizes: ["25L"],
    rating: 4.8,
    reviews: 958,
    image: img("photo-1553062407-98eeb64c6a62"),
    badge: "Bán chạy",
    featured: true,
  },
  {
    id: "sport-cap",
    name: "Mũ Lưỡi Trai Sport",
    category: "accessories",
    categoryLabel: "Phụ kiện",
    price: 390000,
    description:
      "Vải cotton thoáng khí, quai điều chỉnh phía sau, logo thêu 3D nổi bật. Chống nắng hiệu quả khi tập luyện ngoài trời.",
    colors: ["Đen", "Trắng", "Đỏ"],
    sizes: ["Free size"],
    rating: 4.5,
    reviews: 387,
    image: img("photo-1556306535-0f09a537f0a3"),
  },
  {
    id: "pro-basketball",
    name: "Bóng Rổ Pro Indoor",
    category: "accessories",
    categoryLabel: "Phụ kiện",
    price: 690000,
    oldPrice: 890000,
    description:
      "Da PU cao cấp, độ nảy chuẩn thi đấu, rãnh sâu bám tay. Dùng tốt cả sân trong nhà và sân ngoài trời.",
    colors: ["Cam"],
    sizes: ["Size 7"],
    rating: 4.7,
    reviews: 523,
    image: img("photo-1546519638-68e109498ffc"),
    badge: "Giảm giá",
  },
];

export const getProductById = (id: string): Product | undefined =>
  PRODUCTS.find((p) => p.id === id);

export const formatPrice = (value: number): string =>
  value.toLocaleString("vi-VN") + " ₫";

export const discountPercent = (p: Product): number | null =>
  p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : null;
