import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { goRoutes: true },
  images: {
    remotePatterns: [
      {
        hostname: "lh3.googleusercontent.com",
        pathname: "/a/*",
        port: "",
      },
    ],
  },
};

export default nextConfig;
