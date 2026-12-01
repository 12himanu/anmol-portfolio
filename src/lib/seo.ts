import type { Metadata } from "next";
import type { ImageAsset, Profile, Project, Seo, SiteSettings } from "@/types";

/**
 * Builds Next.js metadata for a page from, in order of priority:
 * the page's / project's own SEO fields (dashboard) → the page defaults passed in → Site settings defaults.
 */
export function buildMetadata(
  settings: SiteSettings,
  { path, seo, fallback, image, type = "website" }: { path: string; seo?: Seo; fallback?: { title?: string; description?: string }; image?: ImageAsset; type?: "website" | "article" | "video.movie" | "profile" },
): Metadata {
  const title = seo?.title || fallback?.title;
  const description = seo?.description || fallback?.description || settings.metaDescription;
  const ogImage = seo?.image ?? image ?? settings.ogImage;
  const isHome = path === "/";
  return {
    // Home uses the default title as-is; other pages go through the template ("Work | Anmol KC")
    title: isHome ? { absolute: title || settings.metaTitle } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: type === "video.movie" ? "video.movie" : type === "profile" ? "profile" : "website",
      url: path,
      title: title || settings.metaTitle,
      description,
      siteName: settings.siteName,
      ...(ogImage ? { images: [{ url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: ogImage.alt }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: title || settings.metaTitle,
      description,
      ...(ogImage ? { images: [ogImage.src] } : {}),
    },
  };
}

const abs = (siteUrl: string, path: string) => new URL(path, siteUrl).toString();

export function personJsonLd(profile: Profile, siteUrl: string) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.roles[0] || "Actor",
    url: siteUrl,
    image: abs(siteUrl, profile.portrait.src),
    description: profile.shortBio,
    ...(profile.location ? { homeLocation: { "@type": "Place", name: profile.location } } : {}),
    sameAs: profile.socials.map((s) => s.url),
  };
}

export function websiteJsonLd(settings: SiteSettings) {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: settings.siteName,
    url: settings.siteUrl,
  };
}

export function projectJsonLd(project: Project, actorName: string, siteUrl: string) {
  const type = project.category === "film" ? "Movie" : project.category === "web-series" || project.category === "tv" ? "TVSeries" : "CreativeWork";
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: project.title,
    url: abs(siteUrl, `/work/${project.slug}`),
    image: abs(siteUrl, project.poster.src),
    dateCreated: String(project.year),
    genre: project.genre,
    description: project.logline,
    ...(project.director ? { director: { "@type": "Person", name: project.director } } : {}),
    actor: { "@type": "Person", name: actorName, url: siteUrl },
    ...(project.trailer
      ? {
          trailer: {
            "@type": "VideoObject",
            name: `${project.title} trailer`,
            description: project.logline,
            thumbnailUrl: abs(siteUrl, project.backdrop.src),
            contentUrl: abs(siteUrl, project.trailer.src),
            uploadDate: `${project.year}-01-01`,
          },
        }
      : {}),
  };
}
