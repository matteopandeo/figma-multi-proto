import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  // Allow LAN IPs in dev (Next.js 16 blocks cross-origin dev assets by default)
  allowedDevOrigins: ['192.168.1.12', '192.168.*.*', '10.*.*.*'],
};

export default nextConfig;
