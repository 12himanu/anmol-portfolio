import type { MetadataRoute } from "next";
import { getSettings } from "@/lib/data";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const s = await getSettings();
  return {
    // "Hide from search engines" in Site settings blocks everything (staging / pre-launch)
    rules: s.noIndex ? [{ userAgent: "*", disallow: "/" }] : [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${s.siteUrl}/sitemap.xml`,
  };
}
