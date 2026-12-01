import "server-only";
import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ImageAsset, VideoAsset } from "@/types";

/**
 * Resolves /images/<name> to the real photo (.jpg / .webp) if one exists,
 * otherwise to the generated .svg placeholder.
 */
export function asset(name: string): string {
  for (const ext of ["jpg", "webp", "png"]) {
    if (existsSync(join(process.cwd(), "public", "images", `${name}.${ext}`))) return `/images/${name}.${ext}`;
  }
  return `/images/${name}.svg`;
}

/** Describe a local image by its base name (no extension). */
export const img = (name: string, alt: string, width: number, height: number): ImageAsset => ({
  src: asset(name),
  alt,
  width,
  height,
});

export const poster = (slug: string, title: string) => img(`poster-${slug}`, `${title} poster`, 800, 1200);

export const backdrop = (slug: string, title: string) => img(`backdrop-${slug}`, `${title} key art`, 1920, 1080);

export const still = (n: number, alt = "Film still") => img(`still-${String(n).padStart(2, "0")}`, alt, 1600, 900);

/** /video/<name>.mp4 if the file exists (built by scripts/build-videos.mjs), else undefined */
export function videoFile(name: string): string | undefined {
  return existsSync(join(process.cwd(), "public", "video", `${name}.mp4`)) ? `/video/${name}.mp4` : undefined;
}

/** Describe a self-hosted video; returns undefined when the file has not been built yet. */
export function video(
  name: string,
  poster: ImageAsset,
  opts: { preview?: string; loop?: string; mobile?: string; duration?: string } = {},
): VideoAsset | undefined {
  const src = videoFile(name);
  if (!src) return undefined;
  return {
    src,
    poster,
    preview: opts.preview ? videoFile(opts.preview) : undefined,
    loop: opts.loop ? videoFile(opts.loop) : undefined,
    mobileSrc: opts.mobile ? videoFile(opts.mobile) : undefined,
    duration: opts.duration,
  };
}
