"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { VideoItem } from "@/types";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import { videoLabels } from "@/lib/labels";
import AmbientVideo from "@/components/ui/AmbientVideo";
import Media from "@/components/ui/Media";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import ShowreelModal from "@/components/ui/ShowreelModal";

const CYCLE = 6500; // ms per item when auto-playing

/**
 * "Watch" section: a large stage that plays the selected video's muted preview,
 * and an index list. Hovering / focusing a row switches the stage; it auto-advances while in view.
 * Only the active preview is ever downloaded or playing.
 */
export default function VideoWall({ videos, index = "04" }: { videos: VideoItem[]; index?: string }) {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [open, setOpen] = useState<VideoItem | null>(null);
  const items = videos.slice(0, 6);
  const current = items[active];

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Auto-advance while visible and not being interacted with
  const auto = inView && !hovering && !open && !prefersReducedMotion();
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => setActive((a) => (a + 1) % items.length), CYCLE);
    return () => window.clearTimeout(id);
  }, [auto, active, items.length]);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.from("[data-wall-stage]", {
        clipPath: "inset(10% 10% 10% 10%)",
        duration: 1.6,
        ease: "expo.inOut",
        scrollTrigger: { trigger: root.current, start: "top 70%", once: true },
      });
      gsap.from("[data-wall-row]", {
        y: 40,
        autoAlpha: 0,
        stagger: 0.07,
        duration: 1.2,
        scrollTrigger: { trigger: "[data-wall-list]", start: "top 80%", once: true },
      });
    },
    { scope: root },
  );

  if (!items.length) return null;

  return (
    <section ref={root} className="section-y relative" aria-labelledby="watch-title">
      <div className="container-x mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index={index}>Watch</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="watch-title">
              Reels &amp; <em className="text-accent">trailers</em>
            </span>
          </SplitHeading>
        </div>
        <Link href="/videos" className="eyebrow link-underline self-start text-[0.7rem] text-paper/80 md:self-auto" data-cursor="All">
          All videos →
        </Link>
      </div>

      <div className="container-x grid gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Stage */}
        <button
          type="button"
          data-wall-stage
          data-cursor="Play"
          onClick={() => setOpen(current)}
          className="group relative aspect-video w-full overflow-hidden bg-ink-3 lg:col-span-8"
          aria-label={`Play ${current.title}`}
        >
          {items.map((v, i) => (
            <div
              key={v.id}
              className="absolute inset-0 transition-opacity duration-700"
              style={{ opacity: i === active ? 1 : 0 }}
              aria-hidden={i !== active}
            >
              <AmbientVideo mode="hover" src={v.preview} poster={v.poster} active={i === active && inView && !open} sizes="(min-width: 1024px) 66vw, 100vw" />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 p-5 text-left md:p-8">
            <div>
              <p className="eyebrow text-[0.6rem] text-accent">{videoLabels[current.category]}</p>
              <p key={current.id} className="mt-2 animate-[fadeup_0.8s_var(--ease-expo)_both] font-display text-headline font-light">
                {current.title}
              </p>
              {current.subtitle && <p className="mt-1 text-sm text-paper/60">{current.subtitle}</p>}
            </div>
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-paper/50 backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-110 md:h-20 md:w-20" aria-hidden>
              <svg width="16" height="19" viewBox="0 0 22 26" fill="currentColor"><path d="M22 13L0 25.9V0.1L22 13Z" /></svg>
            </span>
          </div>
        </button>

        {/* Index */}
        <ol data-wall-list className="lg:col-span-4" onMouseLeave={() => setHovering(false)}>
          {items.map((v, i) => {
            const on = i === active;
            return (
              <li key={v.id} data-wall-row className="border-t border-line last:border-b">
                <button
                  type="button"
                  onMouseEnter={() => (setHovering(true), setActive(i))}
                  onFocus={() => setActive(i)}
                  onClick={() => setOpen(v)}
                  data-cursor="Play"
                  className="group relative flex w-full items-center gap-4 py-4 text-left md:py-5"
                >
                  <span className="relative hidden aspect-video w-20 shrink-0 overflow-hidden bg-ink-3 sm:block">
                    <Media image={v.poster} sizes="80px" className={`transition-[filter] duration-500 ${on ? "" : "grayscale"}`} />
                  </span>
                  <span className={`eyebrow w-6 text-[0.6rem] ${on ? "text-accent" : "text-muted"}`}>{String(i + 1).padStart(2, "0")}</span>
                  <span className="min-w-0 flex-1">
                    <span className={`block truncate font-display text-xl leading-tight transition-colors md:text-2xl lg:text-xl xl:text-2xl duration-500 ${on ? "text-paper" : "text-paper/50 group-hover:text-paper/80"}`}>
                      {v.title}
                    </span>
                    <span className="block truncate text-xs text-muted">{v.subtitle}</span>
                  </span>
                  <span className="text-xs tabular-nums text-muted">{v.duration}</span>
                  {/* progress line for the auto-advance */}
                  <span className="absolute inset-x-0 -top-px h-px overflow-hidden" aria-hidden>
                    {on && (
                      <span
                        key={`${v.id}-${auto}`}
                        className="block h-full origin-left bg-accent"
                        style={{ animation: auto ? `wallprogress ${CYCLE}ms linear forwards` : "none", transform: auto ? undefined : "scaleX(1)" }}
                      />
                    )}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <ShowreelModal
        open={!!open}
        onClose={() => setOpen(null)}
        video={open?.video}
        youtubeId={open?.youtubeId}
        title={open ? `${open.title} · ${open.subtitle ?? videoLabels[open.category]}` : ""}
      />
    </section>
  );
}
