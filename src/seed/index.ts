/**
 * Imports the demo content (src/seed/content + public/images + public/video) into the dashboard database.
 *
 *   npm run seed            only seeds an EMPTY database
 *   npm run seed -- --force wipes all content first (users are kept)
 *
 * Optional: SEED_ADMIN_EMAIL + SEED_ADMIN_PASSWORD in .env.local create the first admin account.
 * Otherwise create it yourself on the /admin welcome screen.
 */
import path from "node:path";
import { existsSync } from "node:fs";
import { getPayload, type Payload } from "payload";
import { sql } from "@payloadcms/db-sqlite";
import config from "@payload-config";
import type { ImageAsset, VideoAsset } from "@/types";
import { profile } from "./content/profile";
import { projects } from "./content/projects";
import { gallery } from "./content/gallery";
import { brands } from "./content/brands";
import { awards, press } from "./content/press";
import { videos } from "./content/videos";

// `payload run` does not pass CLI flags through, so SEED_FORCE=1 works too
const FORCE = process.argv.includes("--force") || process.env.SEED_FORCE === "1";
const PUBLIC = path.resolve(process.cwd(), "public");
// Copied into each call ({ ...ctx }): Payload uses the object as the request context, and the storage
// plugin caches the uploaded file on it, so a shared object would re-upload the first file every time.
const ctx = { disableRevalidate: true };

const CONTENT = ["projects", "videos", "gallery", "brands", "awards", "press", "pages", "media"] as const;

const media = new Map<string, number | string>();

/** Upload a file from /public once and return its media id */
async function upload(payload: Payload, src: string | undefined, alt = ""): Promise<number | string | undefined> {
  if (!src) return undefined;
  if (media.has(src)) return media.get(src);
  const filePath = path.join(PUBLIC, src);
  if (!existsSync(filePath)) {
    console.warn("  missing file", src);
    return undefined;
  }
  const doc = await payload.create({ collection: "media", data: { alt }, filePath, context: { ...ctx } });
  media.set(src, doc.id);
  return doc.id;
}

const image = (p: Payload, i?: ImageAsset) => upload(p, i?.src, i?.alt);
const vid = (p: Payload, src?: string, title = "") => upload(p, src, title);

async function videoFields(p: Payload, v: VideoAsset | undefined, title: string, youtubeId?: string) {
  return {
    video: await vid(p, v?.src, `${title} video`),
    preview: await vid(p, v?.preview, `${title} preview`),
    loop: await vid(p, v?.loop, `${title} loop`),
    mobile: await vid(p, v?.mobileSrc, `${title} mobile`),
    youtubeId,
    duration: v?.duration,
  };
}

async function main() {
  const payload = await getPayload({ config });

  const existing = await payload.count({ collection: "projects" });
  if (existing.totalDocs > 0 && !FORCE) {
    console.log("Database already has content. Run with SEED_FORCE=1 (e.g. `npx cross-env SEED_FORCE=1 npm run seed`) to replace it.");
    process.exit(0);
  }
  if (FORCE) {
    // The Profile (and its history) requires a portrait image, so the database refuses to delete that image.
    // Remove the Profile record first; it is recreated below. Child tables go with it (ON DELETE CASCADE).
    await payload.db.deleteVersions({ globalSlug: "profile", where: {} });
    await payload.db.drizzle.run(sql`DELETE FROM \`profile\``);
    // Bulk delete works one page at a time: repeat until each collection is empty
    for (const c of CONTENT) {
      while ((await payload.count({ collection: c })).totalDocs > 0) {
        const res = await payload.delete({ collection: c, where: { id: { exists: true } }, context: { ...ctx } });
        if (res.errors.length) throw new Error(`Could not clear ${c}: ${res.errors[0].message}`);
      }
    }
    console.log("Cleared existing content");
  }

  // First admin
  const users = await payload.count({ collection: "users" });
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (users.totalDocs === 0 && email && password) {
    await payload.create({ collection: "users", data: { email, password, name: "Admin", role: "admin" } });
    console.log(`Created admin ${email}`);
  }

  // Projects (with trailers)
  const projectIds: Record<string, number | string> = {};
  for (const [i, p] of projects.entries()) {
    const backdrop = await image(payload, p.backdrop);
    const doc = await payload.create({
      collection: "projects",
      context: { ...ctx },
      data: {
        title: p.title,
        slug: p.slug,
        order: i,
        featured: p.featured ?? false,
        year: p.year,
        category: p.category,
        status: p.status,
        role: p.role,
        director: p.director,
        production: p.production,
        genre: p.genre,
        releaseDate: p.releaseDate,
        logline: p.logline,
        synopsis: p.synopsis.map((text) => ({ text })),
        poster: (await image(payload, p.poster)) as number,
        backdrop: backdrop as number,
        stills: (await Promise.all(p.stills.map((s) => image(payload, s)))).filter(Boolean) as number[],
        trailer: (await videoFields(payload, p.trailer, p.title, p.trailerYoutubeId)) as never,
        meta: { title: p.title, description: p.logline, image: backdrop as number },
      },
    });
    projectIds[p.slug] = doc.id;
    console.log("✓ project", p.title);
  }

  // Videos (campaign films, BTS…). The showreel lives on the profile and trailers on projects.
  for (const [i, v] of videos.filter((v) => v.category !== "showreel" && !v.project).entries()) {
    await payload.create({
      collection: "videos",
      context: { ...ctx },
      data: {
        title: v.title,
        subtitle: v.subtitle,
        category: v.category,
        year: v.year,
        duration: v.duration,
        order: i,
        featured: v.featured ?? false,
        poster: (await image(payload, v.poster)) as number,
        video: (await vid(payload, v.video?.src, v.title)) as number,
        preview: (await vid(payload, v.preview, `${v.title} preview`)) as number,
        youtubeId: v.youtubeId,
      },
    });
    console.log("✓ video", v.title);
  }

  for (const [i, g] of gallery.entries()) {
    await payload.create({
      collection: "gallery",
      context: { ...ctx },
      data: { image: (await image(payload, g.image)) as number, caption: g.caption, category: g.category, order: i },
    });
  }
  console.log(`✓ gallery (${gallery.length})`);

  for (const [i, b] of brands.entries()) {
    await payload.create({
      collection: "brands",
      context: { ...ctx },
      data: { name: b.name, campaign: b.campaign, year: b.year, description: b.description, featured: b.featured ?? false, order: i, image: (await image(payload, b.image)) as number },
    });
  }
  for (const a of awards) await payload.create({ collection: "awards", context: { ...ctx }, data: { title: a.title, event: a.event, year: a.year, project: a.project, result: a.result } });
  for (const p of press) await payload.create({ collection: "press", context: { ...ctx }, data: { title: p.title, outlet: p.outlet, date: p.date, kind: p.kind, url: p.url, quote: p.quote } });
  console.log("✓ brands, awards, press");

  // Profile
  await payload.updateGlobal({
    slug: "profile",
    context: { ...ctx },
    data: {
      name: profile.name,
      firstName: profile.firstName,
      lastName: profile.lastName,
      tagline: profile.tagline,
      roles: profile.roles,
      location: profile.location,
      shortBio: profile.shortBio,
      bio: profile.bio.map((text) => ({ text })),
      quote: profile.quote,
      stats: profile.stats,
      timeline: profile.timeline,
      skills: profile.skills,
      contacts: profile.contacts,
      socials: profile.socials,
      heroImage: (await image(payload, profile.heroImage)) as number,
      portrait: (await image(payload, profile.portrait)) as number,
      aboutImage: (await image(payload, profile.aboutImage)) as number,
      heroVideo: (await videoFields(payload, profile.heroVideo, "Hero")) as never,
      showreel: {
        poster: (await image(payload, profile.showreel.poster)) as number,
        video: (await vid(payload, profile.showreel.video?.src, "Showreel")) as number,
        preview: (await vid(payload, profile.showreel.video?.preview, "Showreel preview")) as number,
        youtubeId: profile.showreel.youtubeId,
        duration: profile.showreel.duration,
      },
    },
  });
  console.log("✓ profile");

  // Site settings
  await payload.updateGlobal({
    slug: "settings",
    context: { ...ctx },
    data: {
      siteName: "Anmol KC",
      siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "",
      metaTitle: "Anmol KC | Actor",
      titleTemplate: "%s | Anmol KC",
      metaDescription: "Official website of actor Anmol KC: filmography, showreel, videos, gallery, press and booking contacts.",
      keywords: ["Anmol KC", "actor", "Nepali actor", "filmography", "showreel", "Kathmandu"],
      nav: [
        { label: "Work", href: "/work" },
        { label: "Videos", href: "/videos" },
        { label: "Gallery", href: "/gallery" },
        { label: "About", href: "/about" },
        { label: "Press", href: "/press" },
        { label: "Contact", href: "/contact" },
      ],
      preloader: true,
      smoothScroll: true,
      customCursor: true,
      grain: true,
      heroVideo: true,
      web3formsKey: process.env.NEXT_PUBLIC_WEB3FORMS_KEY || "",
      noIndex: true, // demo content: keep out of search engines until the real content is in
    },
  });
  console.log("✓ settings");

  // Page settings
  const pages = [
    { key: "home", label: "Home", seo: ["Anmol KC | Actor", profile.shortBio] },
    { key: "work", label: "Work", h: ["Filmography", "Selected *work*", "More than a decade of characters across cinema, streaming and television."], seo: ["Work", "Filmography of Anmol KC: feature films, web series, television and music videos."] },
    { key: "videos", label: "Videos", h: ["Videos", "In *motion*", "The showreel, trailers, campaign films and moments from set. Hover to preview, click to watch."], seo: ["Videos", "Showreel, trailers, campaign films and behind-the-scenes videos of Anmol KC."] },
    { key: "gallery", label: "Gallery", h: ["Gallery", "Frames *&* faces", "Headshots, stills and moments from on set and off. Tap any image to view it full screen."], seo: ["Gallery", "Headshots, film stills, behind-the-scenes and event photography of Anmol KC."] },
    { key: "about", label: "About", h: ["Biography", "The *story* so far", ""], seo: ["About", "Biography, career timeline and skills of actor Anmol KC."] },
    { key: "press", label: "Press", h: ["Press & recognition", "In the *press*", ""], seo: ["Press", "Awards, press coverage, interviews and press kit for Anmol KC."] },
    { key: "contact", label: "Contact", h: ["Contact", "Let’s *talk*", "For casting, collaborations, brand partnerships and press, reach the right team below or send a note."], seo: ["Contact", "Booking, brand partnership and press contacts for Anmol KC."] },
  ] as const;
  const sections = ["about", "showreel", "works", "watch", "quote", "brands", "gallery", "recognition", "upcoming", "contact"] as const;
  for (const pg of pages) {
    await payload.create({
      collection: "pages",
      context: { ...ctx },
      data: {
        key: pg.key,
        label: pg.label,
        header: "h" in pg ? { eyebrow: pg.h[0], heading: pg.h[1], intro: pg.h[2] } : undefined,
        sections: pg.key === "home" ? sections.map((section) => ({ section, enabled: true })) : undefined,
        meta: { title: pg.seo[0], description: pg.seo[1] },
      },
    });
  }
  console.log("✓ page settings");

  console.log(`Done. ${media.size} media files uploaded.`);
  process.exit(0);
}

try {
  await main();
} catch (e) {
  console.error(e);
  process.exit(1);
}
