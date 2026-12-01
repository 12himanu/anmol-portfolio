"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { VideoCategory, VideoItem } from "@/types";
import { videoLabels } from "@/lib/labels";
import AmbientVideo from "@/components/ui/AmbientVideo";
import ShowreelModal from "@/components/ui/ShowreelModal";

/**
 * Filterable video library. The first item is shown as a large feature that plays its muted preview
 * while on screen; every other card previews on hover (desktop). Full videos load only when opened.
 */
export default function VideoGrid({ videos }: { videos: VideoItem[] }) {
  const [filter, setFilter] = useState<VideoCategory | "all">("all");
  const [hover, setHover] = useState<string | null>(null);
  const [open, setOpen] = useState<VideoItem | null>(null);

  const categories = useMemo(() => {
    const present = new Set(videos.map((v) => v.category));
    return (Object.keys(videoLabels) as VideoCategory[]).filter((c) => present.has(c));
  }, [videos]);

  const [feature, ...rest] = videos;
  const visible = filter === "all" ? rest : videos.filter((v) => v.category === filter);

  return (
    <div className="pb-24 md:pb-40">
      {/* Feature */}
      {feature && (
        <div className="container-x mb-16 md:mb-24">
          <button
            type="button"
            onClick={() => setOpen(feature)}
            data-cursor="Play"
            className="group relative block aspect-[4/5] w-full overflow-hidden bg-ink-3 text-left sm:aspect-video"
            aria-label={`Play ${feature.title}`}
          >
            <AmbientVideo src={feature.preview} poster={feature.poster} paused={!!open} priority />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/10 to-transparent transition-opacity duration-700 group-hover:opacity-80" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-6 md:p-12">
              <div>
                <p className="eyebrow text-[0.65rem] text-accent">{videoLabels[feature.category]}</p>
                <p className="mt-3 font-display text-display font-light">{feature.title}</p>
                <p className="mt-2 text-paper/70">
                  {feature.subtitle} {feature.duration && <span className="text-paper/40">· {feature.duration}</span>}
                </p>
              </div>
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-paper/50 backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-110 md:h-24 md:w-24" aria-hidden>
                <svg width="18" height="22" viewBox="0 0 22 26" fill="currentColor"><path d="M22 13L0 25.9V0.1L22 13Z" /></svg>
              </span>
            </div>
          </button>
        </div>
      )}

      <div className="container-x">
        <div role="tablist" aria-label="Filter videos" className="-mx-1 mb-12 flex flex-wrap gap-2 border-b border-line pb-6 md:mb-16">
          {(["all", ...categories] as const).map((c) => {
            const active = filter === c;
            return (
              <button
                key={c}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(c)}
                className={`relative rounded-full px-5 py-2.5 text-sm transition-colors duration-500 ${active ? "text-ink" : "text-paper/70 hover:text-paper"}`}
              >
                {active && <motion.span layoutId="video-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
                <span className="relative">{c === "all" ? "All" : videoLabels[c]}</span>
              </button>
            );
          })}
        </div>

        <motion.ul layout className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16">
          <AnimatePresence mode="popLayout">
            {visible.map((v, i) => (
              <motion.li
                key={v.id}
                layout
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] } }}
                exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
              >
                <button
                  type="button"
                  onClick={() => setOpen(v)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(v.id)}
                  onPointerLeave={() => setHover(null)}
                  data-cursor="Play"
                  className="group block w-full text-left"
                >
                  <div className="relative aspect-video overflow-hidden bg-ink-3">
                    <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-105">
                      <AmbientVideo mode="hover" src={v.preview} poster={v.poster} active={hover === v.id} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    </div>
                    <div className="absolute inset-0 bg-ink/20 transition-opacity duration-500 group-hover:opacity-0" />
                    <span className="absolute bottom-3 right-3 rounded-sm bg-ink/70 px-2 py-1 text-[0.65rem] tabular-nums text-paper/90 backdrop-blur-sm">{v.duration}</span>
                    <span className="absolute left-3 top-3 flex h-10 w-10 items-center justify-center rounded-full border border-paper/40 bg-ink/30 backdrop-blur-sm transition-all duration-500 group-hover:scale-110 group-hover:border-accent group-hover:bg-accent group-hover:text-ink" aria-hidden>
                      <svg width="10" height="12" viewBox="0 0 22 26" fill="currentColor"><path d="M22 13L0 25.9V0.1L22 13Z" /></svg>
                    </span>
                  </div>
                  <div className="mt-4 flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-title transition-colors duration-500 group-hover:text-accent">{v.title}</h2>
                      <p className="mt-1 truncate text-sm text-muted">{v.subtitle}</p>
                    </div>
                    <div className="shrink-0 text-right">
                      {v.year && <p className="text-sm">{v.year}</p>}
                      <p className="mt-1 eyebrow text-[0.55rem] text-muted">{videoLabels[v.category]}</p>
                    </div>
                  </div>
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
      </div>

      <ShowreelModal
        open={!!open}
        onClose={() => setOpen(null)}
        video={open?.video}
        youtubeId={open?.youtubeId}
        title={open ? `${open.title} · ${open.subtitle ?? videoLabels[open.category]}` : ""}
      />
    </div>
  );
}
