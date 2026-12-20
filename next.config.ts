import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Cover images (up to 5 MB) are sent through a Server Action.
    serverActions: { bodySizeLimit: "6mb" },
    // Every page here is private and per-user, so instant-navigation checks
    // only run on segments that opt in with `export const instant = true`.
    instantInsights: { validationLevel: "manual-warning" },
  },
};

export default nextConfig;
