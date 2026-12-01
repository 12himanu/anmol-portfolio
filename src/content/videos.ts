/**
 * SAMPLE CONTENT. Video library shown on /videos and the home "Watch" section.
 * Demo files are built by scripts/build-videos.mjs; swap in the real reel, trailers and campaign films.
 * Each item can use a self-hosted MP4 (`video`) or a YouTube id (`youtubeId`, loaded only on play).
 */
import type { VideoItem } from "@/types";
import { projects } from "./projects";
import { img, video, videoFile } from "./media";
import { profile } from "./profile";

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

const film = (id: string, title: string, subtitle: string, category: VideoItem["category"], poster: ReturnType<typeof img>, year: number, duration: string): VideoItem => ({
  id,
  title,
  subtitle,
  category,
  year,
  video: video(`film-${id}`, poster, { preview: `preview-film-${id}`, duration }),
  poster,
  preview: videoFile(`preview-film-${id}`),
  duration,
  featured: true,
});

const all: VideoItem[] = [
  {
    id: "showreel",
    title: "Showreel 2026",
    subtitle: "Acting reel",
    category: "showreel" as const,
    year: 2026,
    video: profile.showreel.video,
    youtubeId: profile.showreel.youtubeId,
    poster: profile.showreel.poster,
    preview: profile.showreel.video?.preview,
    duration: profile.showreel.duration,
    featured: true,
  },
  ...trailers,
  film("nordline", "Nordline", "Made for the Journey · Campaign film", "campaign", img("brand-01", "Nordline campaign film", 1200, 1500), 2025, "0:13"),
  film("peak-energy", "Peak Energy", "Rise Higher · Campaign film", "campaign", img("brand-03", "Peak Energy campaign film", 1200, 1500), 2024, "0:13"),
  film("behind-the-scenes", "On Set", "Behind the scenes", "bts", img("about", "Behind the scenes on set", 1200, 1500), 2025, "0:13"),
];

export const videos = all.filter((v) => v.video || v.youtubeId);
