/** @type {import('next').NextConfig} */
const nextConfig = {
  // Web động (nhánh dynamic-supabase): chạy bằng Node server (Vercel),
  // KHÔNG còn static export. Image Optimization chạy lại được nên bỏ
  // `unoptimized`; ảnh Unsplash vẫn qua remotePatterns.
  images: {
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
