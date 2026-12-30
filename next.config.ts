import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // The emulator serves images from localhost, which the optimizer won't fetch.
    unoptimized: process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true",
    // Product images uploaded through the admin panel live in Firebase Storage.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "firebasestorage.googleapis.com",
        pathname: "/v0/b/kirti-textiles.firebasestorage.app/**",
      },
    ],
  },
  turbopack: {
    root: process.cwd(),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
