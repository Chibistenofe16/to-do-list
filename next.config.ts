import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  turbopack: {},
  trailingSlash: false,
  compress: true,
  poweredByHeader: false,
};

export default nextConfig;
