"use client";

import { useRef, useState } from "react";
import type { Profile } from "@/types";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import AmbientVideo from "@/components/ui/AmbientVideo";
import ShowreelModal from "@/components/ui/ShowreelModal";
import SectionLabel from "@/components/ui/SectionLabel";

export default function Showreel({ profile, index = "02" }: { profile: Profile; index?: string }) {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      // Frame grows from a letterbox to full width as it scrolls in
      gsap.fromTo(
        "[data-reel-frame]",
        { clipPath: "inset(14% 10% 14% 10% round 4px)" },
        {
          clipPath: "inset(0% 0% 0% 0% round 0px)",
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 85%", end: "center center", scrub: true },
        },
      );
      gsap.fromTo(
        "[data-reel-img]",
        { scale: 1.3 },
        { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
      );
      gsap.fromTo(
        "[data-reel-word]",
        { xPercent: (i) => (i === 0 ? -30 : 30) },
        { xPercent: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "center center", scrub: true } },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative pb-[clamp(5rem,12vw,11rem)]" aria-label="Showreel">
      <div className="container-x mb-8 flex items-end justify-between">
        <SectionLabel index={index}>Showreel</SectionLabel>
        <span className="eyebrow text-[0.65rem] text-muted">{profile.showreel.duration}</span>
      </div>

      <button
        type="button"
        onClick={() => setOpen(true)}
        data-cursor="Play"
        className="group relative block aspect-[4/5] w-full overflow-hidden sm:aspect-video"
        aria-label="Play showreel"
      >
        <div data-reel-frame className="absolute inset-0 overflow-hidden">
          <div data-reel-img className="absolute inset-0">
            <AmbientVideo src={profile.showreel.video?.preview} poster={profile.showreel.poster} paused={open} />
          </div>
          <div className="absolute inset-0 bg-ink/45 transition-colors duration-700 group-hover:bg-ink/25" />
        </div>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-6 font-display text-mega font-light italic">
          <span data-reel-word className="block">Show</span>
          <span className="flex h-20 w-20 items-center justify-center rounded-full border border-paper/50 backdrop-blur-sm transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-110 md:h-28 md:w-28" aria-hidden>
            <svg width="22" height="26" viewBox="0 0 22 26" fill="currentColor">
              <path d="M22 13L0 25.9V0.1L22 13Z" />
            </svg>
          </span>
          <span data-reel-word className="block not-italic">reel</span>
        </div>
      </button>

      <ShowreelModal open={open} onClose={() => setOpen(false)} video={profile.showreel.video} youtubeId={profile.showreel.youtubeId} title={`${profile.name} · Showreel`} />
    </section>
  );
}
