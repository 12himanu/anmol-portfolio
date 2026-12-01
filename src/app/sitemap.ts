import type { MetadataRoute } from "next";
import { getAllProjects, getSettings } from "@/lib/data";
import { PAGE_KEYS } from "@/payload/sections";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, s] = await Promise.all([getAllProjects(), getSettings()]);
  const now = new Date();
  const pages = PAGE_KEYS.map(({ path }) => ({
    url: `${s.siteUrl}${path === "/" ? "" : path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "/" ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...projects.map((p) => ({ url: `${s.siteUrl}/work/${p.slug}`, lastModified: now, changeFrequency: "yearly" as const, priority: 0.6 })),
  ];
}
