import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Add remote hosts here when media moves to a CDN (Phase 2: Cloudinary / S3).
    remotePatterns: [],
  },
  poweredByHeader: false,
  // Videos are large and rarely change: let browsers and the CDN cache them (revalidated daily).
  async headers() {
    return [
      {
        source: "/video/:file*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
  // Lets a production build run alongside `next dev` without sharing a folder.
  distDir: process.env.NEXT_DIST_DIR ?? ".next",
};

export default nextConfig;
