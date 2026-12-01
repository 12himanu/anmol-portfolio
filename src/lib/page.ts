import "server-only";
import type { Metadata } from "next";
import { getPage, getSettings } from "./data";
import { buildMetadata } from "./seo";
import { PAGE_KEYS } from "@/payload/sections";

type PageKey = Exclude<(typeof PAGE_KEYS)[number]["value"], "home">;

export type PageDefaults = { eyebrow: string; heading: string; intro?: string; title: string; description: string };

const pathOf = (key: PageKey) => PAGE_KEYS.find((p) => p.value === key)!.path;

/** Metadata for an inner page: dashboard SEO fields → dashboard header → the defaults in code */
export async function pageMetadata(key: PageKey, defaults: PageDefaults): Promise<Metadata> {
  const [settings, page] = await Promise.all([getSettings(), getPage(key)]);
  return buildMetadata(settings, {
    path: pathOf(key),
    seo: page.seo,
    fallback: { title: defaults.title, description: page.header.intro || defaults.description },
  });
}

/** Header text for an inner page, falling back to the defaults for any field left empty in the dashboard */
export async function pageHeader(key: PageKey, defaults: PageDefaults) {
  const { header } = await getPage(key);
  return {
    eyebrow: header.eyebrow || defaults.eyebrow,
    heading: header.heading || defaults.heading,
    intro: header.intro || defaults.intro,
  };
}
