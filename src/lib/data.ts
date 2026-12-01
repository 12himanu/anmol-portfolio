/**
 * Data access layer.
 * Every page and component reads content ONLY through these functions.
 * Phase 2: replace the bodies with Payload CMS queries. The signatures stay the same.
 */
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { gallery } from "@/content/gallery";
import { brands } from "@/content/brands";
import { awards, press } from "@/content/press";
import { videos } from "@/content/videos";
import type { VideoItem } from "@/types";

const byYearDesc = <T extends { year: number }>(a: T, b: T) => b.year - a.year;

export async function getProfile() {
  return profile;
}

export async function getProjects() {
  return projects.filter((p) => p.status === "released").sort(byYearDesc);
}

export async function getFeaturedProjects() {
  return projects.filter((p) => p.featured && p.status === "released").sort(byYearDesc);
}

export async function getUpcomingProjects() {
  return projects
    .filter((p) => p.status === "upcoming")
    .sort((a, b) => (a.releaseDate ?? "").localeCompare(b.releaseDate ?? ""));
}

export async function getAllProjects() {
  return [...projects].sort(byYearDesc);
}

export async function getProjectBySlug(slug: string) {
  return projects.find((p) => p.slug === slug);
}

export async function getGallery() {
  return gallery;
}

export async function getBrands() {
  return brands;
}

export async function getAwards() {
  return [...awards].sort(byYearDesc);
}

export async function getPress() {
  return [...press].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getVideos() {
  return videos;
}

/** Curated mix for the home "Watch" section: reel, three trailers, a campaign and a teaser */
export async function getFeaturedVideos() {
  const pick = (c: VideoItem["category"], n: number, teaser = false) =>
    videos.filter((v) => v.category === c && v.featured && (v.subtitle === "Teaser") === teaser).slice(0, n);
  return [...pick("showreel", 1), ...pick("trailer", 3), ...pick("campaign", 1), ...pick("trailer", 1, true)];
}

export { categoryLabels } from "./labels";
