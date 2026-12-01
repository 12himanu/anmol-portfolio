"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import type { Project } from "@/types";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import Media from "@/components/ui/Media";
import AmbientVideo from "@/components/ui/AmbientVideo";
import { categoryLabels as labels } from "@/lib/labels";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";


export default function SelectedWorks({ projects, index = "03" }: { projects: Project[]; index?: string }) {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<string | null>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      const mm = gsap.matchMedia();

      // Desktop: pin the section and scroll the posters sideways
      mm.add("(min-width: 1024px)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - el.clientWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });
        // Posters settle into place as they slide in (no overscan, so poster artwork is never cropped)
        gsap.utils.toArray<HTMLElement>("[data-work-card]").forEach((card) => {
          gsap.fromTo(
            card.querySelector("[data-work-img]"),
            { scale: 0.9, rotate: 1.5 },
            {
              scale: 1,
              rotate: 0,
              ease: "none",
              scrollTrigger: { trigger: card, containerAnimation: tween, start: "left right", end: "center center", scrub: true },
            },
          );
        });
      });

      // All sizes: cards rise in
      gsap.from("[data-work-card]", {
        y: 80,
        autoAlpha: 0,
        stagger: 0.08,
        duration: 1.4,
        ease: "expo.out",
        scrollTrigger: { trigger: root.current, start: "top 75%", once: true },
      });

      return () => mm.revert();
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden py-24 lg:py-0" aria-labelledby="works-title">
      <div className="container-x mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between lg:mb-14">
        <div>
          <SectionLabel index={index}>Selected work</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="works-title">
              On <em className="text-accent">screen</em>
            </span>
          </SplitHeading>
        </div>
        <p className="max-w-xs text-paper/60">Feature films, streaming series and television, picked from more than a decade of work.</p>
      </div>

      <div
        ref={track}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] pb-4 [scrollbar-width:none] md:gap-8 lg:snap-none lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {projects.map((p, i) => (
          <Link
            key={p.slug}
            href={`/work/${p.slug}`}
            data-work-card
            data-cursor={p.trailer?.preview ? "Play" : "View"}
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p.slug)}
            onPointerLeave={() => setHover(null)}
            className="group w-[72vw] shrink-0 snap-start sm:w-[44vw] md:w-[34vw] lg:w-[26vw] 2xl:w-[22vw]"
          >
            <div className="relative aspect-[2/3] overflow-hidden bg-ink-3">
              <div data-work-img className="absolute inset-0">
                <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-105">
                  <Media image={p.poster} sizes="(min-width: 1024px) 26vw, 72vw" />
                </div>
                {/* Trailer preview on hover (desktop only, fetched on first hover) */}
                <AmbientVideo mode="hover" src={p.trailer?.preview} active={hover === p.slug} />
              </div>
              <span className="absolute left-4 top-4 eyebrow text-[0.6rem] text-paper/80">{String(i + 1).padStart(2, "0")}</span>
              {p.trailer && (
                <span className={`eyebrow absolute bottom-4 left-4 flex items-center gap-2 text-[0.55rem] text-paper/90 transition-opacity duration-500 ${hover === p.slug ? "opacity-100" : "opacity-0"}`}>
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-accent" aria-hidden /> Trailer
                </span>
              )}
            </div>
            <div className="mt-5 flex items-start justify-between gap-4 border-t border-line pt-4">
              <div>
                <h3 className="font-display text-title transition-colors duration-500 group-hover:text-accent">{p.title}</h3>
                <p className="mt-1 text-sm text-muted">as {p.role}</p>
              </div>
              <div className="text-right">
                <p className="text-sm">{p.year}</p>
                <p className="mt-1 eyebrow text-[0.6rem] text-muted">{labels[p.category]}</p>
              </div>
            </div>
          </Link>
        ))}

        <Link
          href="/work"
          data-work-card
          data-cursor="All"
          className="group flex w-[72vw] shrink-0 snap-start items-center justify-center border border-line sm:w-[44vw] md:w-[34vw] lg:w-[26vw] 2xl:w-[22vw]"
        >
          <span className="flex flex-col items-center gap-4 p-10 text-center">
            <span className="font-display text-headline font-light italic transition-colors group-hover:text-accent">Full filmography</span>
            <span className="eyebrow text-[0.65rem] text-muted">View all projects →</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
