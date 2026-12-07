import type { NextConfig } from "next";

// cacheComponents (mặc định của create-next-app 16.5) đã tắt: nó chặn Math.random()
// trong createCache() của @ant-design/nextjs-registry khi prerender.
const nextConfig: NextConfig = {};

export default nextConfig;
