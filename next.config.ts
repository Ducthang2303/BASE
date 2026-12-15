import type { NextConfig } from "next";

// cacheComponents (mặc định của create-next-app 16.5) đã tắt: nó chặn Math.random()
// trong createCache() của @ant-design/nextjs-registry khi prerender.
const nextConfig: NextConfig = {
  // Ẩn nút "N" (chỉ có khi chạy dev) ở góc trái dưới: che nội dung khi chụp ảnh đối chiếu thiết kế. Lỗi biên dịch/chạy vẫn hiện.
  devIndicators: false,
  // Thư mục route đã đổi sang tên tiếng Việt không dấu (quy ước URL trong CLAUDE.md). Gom chuyển hướng URL cũ
  // về một chỗ, 308 (permanent) để link đã chia sẻ và kết quả Google chuyển sang URL mới, không ra 404.
  // Chạy trước khi tìm route nên không cần giữ thư mục page rỗng chỉ để gọi permanentRedirect.
  async redirects() {
    return [
      // Bài blog mẫu của base không còn; slug cũ không trùng slug tin nên về danh sách tin.
      { source: "/blog/:path*", destination: "/tin-tuc", permanent: true },
      { source: "/about/:path*", destination: "/gioi-thieu/:path*", permanent: true },
      // Trang con biểu mẫu đổi tên luôn (edit → sua, submissions → bai-nop): đặt trước quy tắc chung /e-form/:path*.
      { source: "/e-form/:id/edit", destination: "/bieu-mau/:id/sua", permanent: true },
      { source: "/e-form/:id/submissions", destination: "/bieu-mau/:id/bai-nop", permanent: true },
      { source: "/e-form/:path*", destination: "/bieu-mau/:path*", permanent: true },
    ];
  },
};

export default nextConfig;
