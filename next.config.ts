import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export", // GitHub Pages serves static files only
  trailingSlash: true,
  images: { unoptimized: true },
  experimental: { optimizePackageImports: ["@phosphor-icons/react"] },
};

export default config;
