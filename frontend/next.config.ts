import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Every page is static for now, so the site is plain files. When a page needs a server, remove both lines and
  // set cacheComponents and partialPrefetching to true again (a static export can't use them).
  output: "export",
  images: { unoptimized: true },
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
