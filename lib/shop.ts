// Hằng số bán hàng + danh sách địa giới tĩnh cho form giao hàng
// (đủ dùng cho bản này, không gọi API địa giới ngoài).

export const SHIPPING_FEE = 30000;
export const FREE_SHIPPING_THRESHOLD = 1000000;

export interface DistrictData {
  name: string;
  wards: string[];
}

export interface ProvinceData {
  province: string;
  districts: DistrictData[];
}

/** 6 tỉnh/thành phổ biến — mỗi quận/huyện có 3 phường/xã mẫu. */
export const VIETNAM_ADDRESSES: ProvinceData[] = [
  {
    province: "Hà Nội",
    districts: [
      { name: "Quận Ba Đình", wards: ["Phường Phúc Xá", "Phường Trúc Bạch", "Phường Vĩnh Phúc"] },
      { name: "Quận Hoàn Kiếm", wards: ["Phường Hàng Bạc", "Phường Hàng Buồm", "Phường Cửa Đông"] },
      { name: "Quận Đống Đa", wards: ["Phường Cát Linh", "Phường Văn Miếu", "Phường Quốc Tử Giám"] },
      { name: "Quận Cầu Giấy", wards: ["Phường Dịch Vọng", "Phường Mai Dịch", "Phường Yên Hòa"] },
    ],
  },
  {
    province: "TP. Hồ Chí Minh",
    districts: [
      { name: "Quận 1", wards: ["Phường Bến Nghé", "Phường Bến Thành", "Phường Nguyễn Thái Bình"] },
      { name: "Quận 3", wards: ["Phường Võ Thị Sáu", "Phường 9", "Phường 10"] },
      { name: "Quận Bình Thạnh", wards: ["Phường 1", "Phường 2", "Phường 13"] },
      { name: "TP. Thủ Đức", wards: ["Phường Linh Xuân", "Phường Bình Thọ", "Phường Trường Thọ"] },
    ],
  },
  {
    province: "Đà Nẵng",
    districts: [
      { name: "Quận Hải Châu", wards: ["Phường Thuận Phước", "Phường Thạch Thang", "Phường Hải Châu I"] },
      { name: "Quận Sơn Trà", wards: ["Phường An Hải Bắc", "Phường Mân Thái", "Phường Thọ Quang"] },
      { name: "Quận Ngũ Hành Sơn", wards: ["Phường Mỹ An", "Phường Khuê Mỹ", "Phường Hòa Quý"] },
    ],
  },
  {
    province: "Hải Phòng",
    districts: [
      { name: "Quận Hồng Bàng", wards: ["Phường Hoàng Văn Thụ", "Phường Quán Toan", "Phường Hùng Vương"] },
      { name: "Quận Lê Chân", wards: ["Phường An Biên", "Phường Cát Dài", "Phường Đông Hải"] },
      { name: "Quận Ngô Quyền", wards: ["Phường Máy Chai", "Phường Cầu Đất", "Phường Lạc Viên"] },
    ],
  },
  {
    province: "Cần Thơ",
    districts: [
      { name: "Quận Ninh Kiều", wards: ["Phường An Hòa", "Phường Cái Khế", "Phường An Bình"] },
      { name: "Quận Bình Thủy", wards: ["Phường Bình Thủy", "Phường Long Hòa", "Phường Trà An"] },
      { name: "Quận Cái Răng", wards: ["Phường Lê Bình", "Phường Hưng Phú", "Phường Phú Thứ"] },
    ],
  },
  {
    province: "Bình Dương",
    districts: [
      { name: "TP. Thủ Dầu Một", wards: ["Phường Phú Cường", "Phường Hiệp Thành", "Phường Chánh Nghĩa"] },
      { name: "TP. Dĩ An", wards: ["Phường Dĩ An", "Phường Tân Bình", "Phường Đông Hòa"] },
      { name: "TP. Thuận An", wards: ["Phường Lái Thiêu", "Phường Bình Hòa", "Phường An Phú"] },
    ],
  },
];
