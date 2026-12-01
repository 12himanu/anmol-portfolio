"use client";

import { useEffect, useRef, useState } from "react";
import type { ImageAsset } from "@/types";
import Media from "./Media";

type Props = {
  src?: string;
  /** Lighter cut for screens ≤ 767px */
  mobileSrc?: string;
  /** Poster image under the video (omit when the parent already shows one) */
  poster?: ImageAsset;
  sizes?: string;
  priority?: boolean;
  className?: string;
  imageClassName?: string;
  /**
   * inview: loads when near the viewport, plays only while visible (default)
   * hover:  loads + plays while `active` is true (hover previews)
   */
  mode?: "inview" | "hover";
  active?: boolean;
  /** Pause from outside (e.g. a pause button) */
  paused?: boolean;
  /** Wait for the preloader to finish before fetching (keeps the first paint fast) */
  deferUntilIntro?: boolean;
};

/** Is ambient (decorative, autoplaying) video appropriate for this visitor? */
function ambientAllowed() {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
  if (c?.saveData || /(^|-)2g$/.test(c?.effectiveType ?? "")) return false;
  return true;
}

/**
 * Poster image with a muted looping video layered on top.
 * Performance: the poster renders immediately (good LCP); the video uses preload="none",
 * is only fetched when needed, and pauses whenever it is off-screen or inactive.
 * Visitors with reduced motion / data saver only ever see the poster.
 */
export default function AmbientVideo({
  src,
  mobileSrc,
  poster,
  sizes = "100vw",
  priority,
  className = "",
  imageClassName = "",
  mode = "inview",
  active = false,
  paused = false,
  deferUntilIntro = false,
}: Props) {
  const ref = useRef<HTMLVideoElement>(null);
  const [allowed, setAllowed] = useState(false);
  const [source, setSource] = useState<string>();
  const [visible, setVisible] = useState(false);
  const [playing, setPlaying] = useState(false);

  // Decide once on the client
  useEffect(() => {
    if (!src || !ambientAllowed()) return;
    const small = mobileSrc && window.matchMedia("(max-width: 767px)").matches;
    const chosen = small ? mobileSrc : src;
    setAllowed(true);
    if (mode === "hover") return; // fetched on first hover
    if (!deferUntilIntro) return setSource(chosen);
    const state = document.documentElement.dataset.intro;
    const load = () => {
      const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number }).requestIdleCallback;
      if (idle) idle(() => setSource(chosen));
      else window.setTimeout(() => setSource(chosen), 200);
    };
    if (state === "seen" || state === "done") load();
    else {
      window.addEventListener("intro:done", load, { once: true });
      return () => window.removeEventListener("intro:done", load);
    }
  }, [src, mobileSrc, mode, deferUntilIntro]);

  // Hover mode: fetch on first activation
  useEffect(() => {
    if (mode === "hover" && allowed && active && !source) setSource(src);
  }, [mode, allowed, active, source, src]);

  // Track visibility (in-view mode)
  useEffect(() => {
    const v = ref.current;
    if (!v || !allowed || mode !== "inview") return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    io.observe(v);
    return () => io.disconnect();
  }, [allowed, mode]);

  // Play / pause
  const shouldPlay = !!source && !paused && (mode === "hover" ? active : visible);
  useEffect(() => {
    const v = ref.current;
    if (!v || !source) return;
    if (shouldPlay) v.play().catch(() => {});
    else v.pause();
  }, [shouldPlay, source]);

  const show = playing && (mode === "hover" ? active : true);

  return (
    <div className={`absolute inset-0 overflow-hidden ${className}`}>
      {poster && <Media image={poster} sizes={sizes} priority={priority} className={imageClassName} />}
      {allowed && (
        <video
          ref={ref}
          src={source}
          muted
          loop
          playsInline
          preload="none"
          disablePictureInPicture
          aria-hidden
          tabIndex={-1}
          onPlaying={() => setPlaying(true)}
          onPause={() => mode === "hover" && setPlaying(false)}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${imageClassName}`}
          style={{ opacity: show ? 1 : 0 }}
        />
      )}
    </div>
  );
}
