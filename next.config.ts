import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // standalone-сборка для Docker-образа; Vercel её игнорирует
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
