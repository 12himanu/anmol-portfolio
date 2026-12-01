import type { NextConfig } from "next";
import { withPayload } from "@payloadcms/next/withPayload";

const nextConfig: NextConfig = {
  images: {
    formats: ["image/avif", "image/webp"],
    // Uploaded media served from Vercel Blob in production
    remotePatterns: [{ protocol: "https", hostname: "*.public.blob.vercel-storage.com" }],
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

export default withPayload(nextConfig, { devBundleServerPackages: false });
