/**
 * Content types.
 * These shapes intentionally mirror the future CMS collections (Phase 2: Payload CMS),
 * so swapping the data source later does not require touching UI components.
 */

export interface ImageAsset {
  src: string;
  alt: string;
  width: number;
  height: number;
}

/** Self-hosted video (MP4, H.264). `preview` is a tiny muted loop used for hover / ambient playback. */
export interface VideoAsset {
  src: string;
  /** Lighter portrait cut for phones (optional) */
  mobileSrc?: string;
  preview?: string;
  /** Larger muted loop (720p) for full-bleed ambient backgrounds */
  loop?: string;
  poster: ImageAsset;
  duration?: string;
}

export type VideoCategory = "showreel" | "trailer" | "campaign" | "bts" | "music-video";

export interface VideoItem {
  id: string;
  title: string;
  subtitle?: string;
  category: VideoCategory;
  year?: number;
  /** Self-hosted file, or a YouTube id (YouTube loads only when played) */
  video?: VideoAsset;
  youtubeId?: string;
  poster: ImageAsset;
  preview?: string;
  duration?: string;
  /** Related project slug */
  project?: string;
  featured?: boolean;
}

export type ProjectCategory = "film" | "web-series" | "tv" | "ad" | "music-video";
export type ProjectStatus = "released" | "upcoming";

export interface Project {
  slug: string;
  title: string;
  year: number;
  category: ProjectCategory;
  status: ProjectStatus;
  role: string;
  director?: string;
  production?: string;
  genre: string[];
  logline: string;
  synopsis: string[];
  poster: ImageAsset;
  backdrop: ImageAsset;
  stills: ImageAsset[];
  trailerYoutubeId?: string;
  /** Self-hosted trailer / teaser (takes priority over YouTube) */
  trailer?: VideoAsset;
  /** ISO date, used for upcoming releases */
  releaseDate?: string;
  featured?: boolean;
  /** Per-project SEO overrides from the dashboard */
  seo?: Seo;
}

export type GalleryCategory = "headshot" | "still" | "bts" | "event";

export interface GalleryItem {
  id: string;
  category: GalleryCategory;
  image: ImageAsset;
  caption?: string;
}

export interface Brand {
  id: string;
  name: string;
  campaign?: string;
  year?: number;
  description?: string;
  image?: ImageAsset;
  featured?: boolean;
}

export interface Award {
  id: string;
  year: number;
  title: string;
  event: string;
  project?: string;
  result: "won" | "nominated";
}

export interface PressItem {
  id: string;
  outlet: string;
  title: string;
  date: string;
  url: string;
  kind: "article" | "interview" | "video";
  quote?: string;
}

export interface Stat {
  label: string;
  value: number;
  suffix?: string;
}

export interface TimelineEntry {
  year: string;
  title: string;
  text: string;
}

export interface SkillGroup {
  group: string;
  items: string[];
}

export interface Contact {
  label: string;
  name: string;
  email: string;
  phone?: string;
}

export interface Social {
  platform: string;
  handle: string;
  url: string;
}

export interface Profile {
  name: string;
  firstName: string;
  lastName: string;
  tagline: string;
  roles: string[];
  location: string;
  shortBio: string;
  bio: string[];
  portrait: ImageAsset;
  aboutImage: ImageAsset;
  heroImage: ImageAsset;
  /** Optional muted background loop for the hero */
  heroVideo?: VideoAsset;
  showreel: { youtubeId?: string; video?: VideoAsset; poster: ImageAsset; duration?: string };
  stats: Stat[];
  timeline: TimelineEntry[];
  skills: SkillGroup[];
  contacts: Contact[];
  socials: Social[];
  /** Optional link to a downloadable EPK / press kit PDF */
  pressKitUrl?: string;
  quote: { text: string; author: string };
}

export interface Seo {
  title?: string;
  description?: string;
  image?: ImageAsset;
}

export interface NavItem {
  label: string;
  href: string;
}

/** Site-wide settings (dashboard → Site settings) */
export interface SiteSettings {
  siteName: string;
  siteUrl: string;
  footerNote?: string;
  metaTitle: string;
  titleTemplate: string;
  metaDescription: string;
  keywords: string[];
  ogImage?: ImageAsset;
  twitterHandle?: string;
  googleVerification?: string;
  noIndex: boolean;
  nav: NavItem[];
  experience: { preloader: boolean; smoothScroll: boolean; customCursor: boolean; grain: boolean; heroVideo: boolean };
  web3formsKey?: string;
}

export type HomeSectionKey = "about" | "showreel" | "works" | "watch" | "quote" | "brands" | "gallery" | "recognition" | "upcoming" | "contact";

/** Per-page settings (dashboard → Page settings) */
export interface PageSettings {
  key: string;
  header: { eyebrow?: string; heading?: string; intro?: string };
  sections: HomeSectionKey[];
  seo: Seo;
}
