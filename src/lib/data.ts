/**
 * Data access layer. Every page and component reads content ONLY through these functions.
 * Content comes from the dashboard (Payload CMS, local API: no HTTP round trip) and is mapped
 * to the plain types in src/types, so UI components never depend on the CMS.
 *
 * Pages are pre-rendered; saving anything in the dashboard re-renders them (see payload/hooks/revalidate.ts).
 */
import "server-only";
import { cache } from "react";
import { getPayload } from "payload";
import config from "@payload-config";
import type * as P from "@/payload-types";
import type {
  Award,
  Brand,
  GalleryItem,
  HomeSectionKey,
  ImageAsset,
  PageSettings,
  PressItem,
  Profile,
  Project,
  SiteSettings,
  VideoAsset,
  VideoItem,
} from "@/types";

const db = cache(() => getPayload({ config }));

// ───────────── mapping helpers ─────────────

type Rel<T> = number | T | null | undefined;
const doc = <T,>(r: Rel<T>): T | undefined => (r && typeof r === "object" ? r : undefined);

const PLACEHOLDER: ImageAsset = { src: "/images/placeholder.svg", alt: "", width: 1600, height: 900 };

function image(r: Rel<P.Media>, alt = ""): ImageAsset {
  const m = doc(r);
  if (!m?.url) return { ...PLACEHOLDER, alt };
  return { src: m.url, alt: m.alt || alt, width: m.width ?? 1600, height: m.height ?? 900 };
}
const optImage = (r: Rel<P.Media>, alt = "") => (doc(r)?.url ? image(r, alt) : undefined);
const fileUrl = (r: Rel<P.Media>) => doc(r)?.url ?? undefined;
const str = (v: string | null | undefined) => v ?? undefined;

type VideoGroup = {
  video?: Rel<P.Media>;
  preview?: Rel<P.Media>;
  loop?: Rel<P.Media>;
  mobile?: Rel<P.Media>;
  duration?: string | null;
};
function video(g: VideoGroup | null | undefined, poster: ImageAsset): VideoAsset | undefined {
  const src = fileUrl(g?.video);
  if (!src) return undefined;
  return { src, poster, preview: fileUrl(g?.preview), loop: fileUrl(g?.loop), mobileSrc: fileUrl(g?.mobile), duration: str(g?.duration) };
}

function toProject(p: P.Project): Project {
  const backdrop = image(p.backdrop, `${p.title} key art`);
  return {
    slug: p.slug ?? String(p.id),
    title: p.title,
    year: p.year,
    category: p.category,
    status: p.status,
    role: p.role,
    director: str(p.director),
    production: str(p.production),
    genre: p.genre ?? [],
    logline: p.logline,
    synopsis: (p.synopsis ?? []).map((s) => s.text),
    poster: image(p.poster, `${p.title} poster`),
    backdrop,
    stills: (p.stills ?? []).map((s, i) => image(s, `${p.title} still ${i + 1}`)),
    trailer: video(p.trailer, backdrop),
    trailerYoutubeId: str(p.trailer?.youtubeId),
    releaseDate: str(p.releaseDate)?.slice(0, 10),
    featured: p.featured ?? false,
    seo: { title: str(p.meta?.title), description: str(p.meta?.description), image: optImage(p.meta?.image) },
  };
}

// ───────────── queries ─────────────

const allProjects = cache(async () => {
  const res = await (await db()).find({ collection: "projects", depth: 1, limit: 200, sort: ["-year", "order"], pagination: false });
  return res.docs.map(toProject);
});

export const getProfile = cache(async (): Promise<Profile> => {
  const p = await (await db()).findGlobal({ slug: "profile", depth: 1 });
  // Before the profile is first saved (fresh database) the global is empty: fall back to neutral defaults
  const name = p.name || [p.firstName, p.lastName].filter(Boolean).join(" ") || "Portfolio";
  const heroImage = image(p.heroImage, name);
  const reelPoster = image(p.showreel?.poster, "Showreel cover");
  return {
    name,
    firstName: p.firstName || name.split(" ")[0],
    lastName: p.lastName || name.split(" ").slice(1).join(" "),
    tagline: p.tagline || "",
    roles: p.roles ?? [],
    location: p.location ?? "",
    shortBio: p.shortBio || "",
    bio: (p.bio ?? []).map((b) => b.text),
    portrait: image(p.portrait, `Portrait of ${name}`),
    aboutImage: image(p.aboutImage, name),
    heroImage,
    heroVideo: video(p.heroVideo, heroImage),
    showreel: {
      poster: reelPoster,
      video: video(p.showreel, reelPoster),
      youtubeId: str(p.showreel?.youtubeId),
      duration: str(p.showreel?.duration),
    },
    stats: (p.stats ?? []).map((s) => ({ label: s.label, value: s.value, suffix: str(s.suffix) })),
    timeline: (p.timeline ?? []).map((t) => ({ year: t.year, title: t.title, text: t.text })),
    skills: (p.skills ?? []).map((s) => ({ group: s.group, items: s.items ?? [] })),
    contacts: (p.contacts ?? []).map((c) => ({ label: c.label, name: c.name, email: c.email, phone: str(c.phone) })),
    socials: (p.socials ?? []).map((s) => ({ platform: s.platform, handle: s.handle ?? "", url: s.url })),
    pressKitUrl: fileUrl(p.pressKit),
    quote: { text: p.quote?.text ?? "", author: p.quote?.author || name },
  };
});

export const getSettings = cache(async (): Promise<SiteSettings> => {
  const s = await (await db()).findGlobal({ slug: "settings", depth: 1 });
  return {
    siteName: s.siteName || "Portfolio",
    siteUrl: (s.siteUrl || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
    footerNote: str(s.footerNote),
    metaTitle: s.metaTitle || s.siteName || "Portfolio",
    titleTemplate: s.titleTemplate || `%s | ${s.siteName}`,
    metaDescription: s.metaDescription || "",
    keywords: s.keywords ?? [],
    ogImage: optImage(s.ogImage),
    twitterHandle: str(s.twitterHandle),
    googleVerification: str(s.googleVerification),
    noIndex: s.noIndex ?? false,
    nav: (s.nav ?? []).map((n) => ({ label: n.label, href: n.href })),
    experience: {
      preloader: s.preloader ?? true,
      smoothScroll: s.smoothScroll ?? true,
      customCursor: s.customCursor ?? true,
      grain: s.grain ?? true,
      heroVideo: s.heroVideo ?? true,
    },
    web3formsKey: str(s.web3formsKey) ?? process.env.NEXT_PUBLIC_WEB3FORMS_KEY,
  };
});

const DEFAULT_SECTIONS: HomeSectionKey[] = ["about", "showreel", "works", "watch", "quote", "brands", "gallery", "recognition", "upcoming", "contact"];

export const getPage = cache(async (key: string): Promise<PageSettings> => {
  const res = await (await db()).find({ collection: "pages", where: { key: { equals: key } }, depth: 1, limit: 1 });
  const p = res.docs[0];
  return {
    key,
    header: { eyebrow: str(p?.header?.eyebrow), heading: str(p?.header?.heading), intro: str(p?.header?.intro) },
    sections: p?.sections?.length ? p.sections.filter((s) => s.enabled !== false).map((s) => s.section as HomeSectionKey) : DEFAULT_SECTIONS,
    seo: { title: str(p?.meta?.title), description: str(p?.meta?.description), image: optImage(p?.meta?.image) },
  };
});

export async function getProjects() {
  return (await allProjects()).filter((p) => p.status === "released");
}

export async function getFeaturedProjects() {
  return (await allProjects()).filter((p) => p.featured && p.status === "released");
}

export async function getUpcomingProjects() {
  return (await allProjects())
    .filter((p) => p.status === "upcoming")
    .sort((a, b) => (a.releaseDate ?? "").localeCompare(b.releaseDate ?? ""));
}

export async function getAllProjects() {
  return allProjects();
}

export async function getProjectBySlug(slug: string) {
  return (await allProjects()).find((p) => p.slug === slug);
}

export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  const res = await (await db()).find({ collection: "gallery", depth: 1, sort: "order", pagination: false });
  return res.docs.map((g) => ({ id: String(g.id), category: g.category, image: image(g.image, g.caption ?? ""), caption: str(g.caption) }));
});

export const getBrands = cache(async (): Promise<Brand[]> => {
  const res = await (await db()).find({ collection: "brands", depth: 1, sort: "order", pagination: false });
  return res.docs.map((b) => ({
    id: String(b.id),
    name: b.name,
    campaign: str(b.campaign),
    year: b.year ?? undefined,
    description: str(b.description),
    image: optImage(b.image, `${b.name} campaign`),
    featured: b.featured ?? false,
  }));
});

export const getAwards = cache(async (): Promise<Award[]> => {
  const res = await (await db()).find({ collection: "awards", sort: "-year", pagination: false });
  return res.docs.map((a) => ({ id: String(a.id), year: a.year, title: a.title, event: a.event, project: str(a.project), result: a.result }));
});

export const getPress = cache(async (): Promise<PressItem[]> => {
  const res = await (await db()).find({ collection: "press", sort: "-date", pagination: false });
  return res.docs.map((p) => ({ id: String(p.id), outlet: p.outlet, title: p.title, date: p.date.slice(0, 10), url: p.url, kind: p.kind, quote: str(p.quote) }));
});

/** Showreel (from the profile) + project trailers + the Videos collection */
export const getVideos = cache(async (): Promise<VideoItem[]> => {
  const [profile, projects, res] = await Promise.all([
    getProfile(),
    allProjects(),
    (await db()).find({ collection: "videos", depth: 1, sort: "order", pagination: false }),
  ]);

  const reel: VideoItem[] =
    profile.showreel.video || profile.showreel.youtubeId
      ? [
          {
            id: "showreel",
            title: "Showreel",
            subtitle: "Acting reel",
            category: "showreel",
            video: profile.showreel.video,
            youtubeId: profile.showreel.youtubeId,
            poster: profile.showreel.poster,
            preview: profile.showreel.video?.preview,
            duration: profile.showreel.duration,
            featured: true,
          },
        ]
      : [];

  const trailers: VideoItem[] = projects
    .filter((p) => p.trailer || p.trailerYoutubeId)
    .map((p) => ({
      id: `trailer-${p.slug}`,
      title: p.title,
      subtitle: p.status === "upcoming" ? "Teaser" : p.category === "music-video" ? "Music video" : "Official trailer",
      category: p.category === "music-video" ? "music-video" : "trailer",
      year: p.year,
      video: p.trailer,
      youtubeId: p.trailerYoutubeId,
      poster: p.backdrop,
      preview: p.trailer?.preview,
      duration: p.trailer?.duration,
      project: p.slug,
      featured: p.featured || p.status === "upcoming",
    }));

  const library: VideoItem[] = res.docs.map((v) => {
    const poster = image(v.poster, v.title);
    return {
      id: String(v.id),
      title: v.title,
      subtitle: str(v.subtitle),
      category: v.category,
      year: v.year ?? undefined,
      video: video(v, poster),
      youtubeId: str(v.youtubeId),
      poster,
      preview: fileUrl(v.preview),
      duration: str(v.duration),
      featured: v.featured ?? false,
    };
  });

  return [...reel, ...trailers, ...library].filter((v) => v.video || v.youtubeId);
});

/** Curated mix for the home "Watch" section: reel, three trailers, a campaign and a teaser */
export async function getFeaturedVideos() {
  const videos = await getVideos();
  const pick = (c: VideoItem["category"], n: number, teaser = false) =>
    videos.filter((v) => v.category === c && v.featured && (v.subtitle === "Teaser") === teaser).slice(0, n);
  const mix = [...pick("showreel", 1), ...pick("trailer", 3), ...pick("campaign", 1), ...pick("trailer", 1, true)];
  return mix.length ? mix : videos.slice(0, 6);
}

export { categoryLabels } from "./labels";
