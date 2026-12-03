/** @type {import('next').NextConfig} */
const nextConfig = {
  // Static export: build ra thư mục out/ để deploy lên host tĩnh
  // (GitHub Pages / Netlify) mà không cần Node server.
  output: "export",
  images: {
    // Export tĩnh không chạy được Image Optimization server,
    // nên dùng URL ảnh gốc (Unsplash) thay vì ảnh đã tối ưu.
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/photo-**",
      },
    ],
  },
};

module.exports = nextConfig;
