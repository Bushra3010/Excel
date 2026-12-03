import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // The admin image picker lists the built-in images from disk; make sure
  // they're bundled with the server functions when deployed (e.g. on Vercel).
  outputFileTracingIncludes: {
    "/admin/**": ["./public/images/**/*"],
  },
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
