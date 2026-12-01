import type { GalleryCategory, ProjectCategory, VideoCategory } from "@/types";

export const categoryLabels: Record<ProjectCategory, string> = {
  film: "Film",
  "web-series": "Web Series",
  tv: "Television",
  ad: "Commercial",
  "music-video": "Music Video",
};

export const galleryLabels: Record<GalleryCategory, string> = {
  headshot: "Headshots",
  still: "Film stills",
  bts: "Behind the scenes",
  event: "Events",
};

export const videoLabels: Record<VideoCategory, string> = {
  showreel: "Showreel",
  trailer: "Trailers",
  campaign: "Campaigns",
  "music-video": "Music videos",
  bts: "Behind the scenes",
};
