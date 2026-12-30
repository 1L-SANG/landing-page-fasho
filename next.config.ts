import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 배포 서비스가 붙인 옛 주소로 들어와도 진짜 주소로 보낸다. 검색에는 www 하나만 남긴다.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "landing-page-fasho.vercel.app" }],
        destination: "https://www.wearless.kr/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
