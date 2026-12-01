"use client";

import { useRef, useState } from "react";
import type { Profile } from "@/types";
import { gsap, useGSAP, onIntroDone, prefersReducedMotion } from "@/lib/gsap";
import AmbientVideo from "@/components/ui/AmbientVideo";
import Button from "@/components/ui/Button";
import ShowreelModal from "@/components/ui/ShowreelModal";

function Letters({ text, className = "" }: { text: string; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[0.06em] ${className}`}>
      {text.split("").map((ch, i) => (
        <span key={i} data-char className="inline-block will-change-transform">
          {ch}
        </span>
      ))}
    </span>
  );
}

export default function Hero({ profile }: { profile: Profile }) {
  const root = useRef<HTMLElement>(null);
  const [reel, setReel] = useState(false);
  const [paused, setPaused] = useState(false);

  useGSAP(
    () => {
      if (prefersReducedMotion()) {
        gsap.set("[data-hero-fade]", { autoAlpha: 1 });
        return;
      }

      gsap.set("[data-hero-fade]", { autoAlpha: 0, y: 30 });
      gsap.set("[data-char]", { yPercent: 110 });
      gsap.set("[data-hero-media]", { scale: 1.25, clipPath: "inset(12% 12% 12% 12%)" });
      gsap.set(["[data-hero-media]", "[data-hero-title]"], { autoAlpha: 1 });

      const intro = gsap
        .timeline({ paused: true, defaults: { ease: "expo.out" } })
        .to("[data-hero-media]", { scale: 1, clipPath: "inset(0% 0% 0% 0%)", duration: 2.2, ease: "expo.inOut" })
        .to("[data-char]", { yPercent: 0, stagger: 0.06, duration: 1.6 }, "-=1.3")
        .to("[data-hero-fade]", { autoAlpha: 1, y: 0, stagger: 0.1, duration: 1.4 }, "-=1.1");

      const off = onIntroDone(() => intro.play());

      // Scroll: image sinks and darkens, title drifts up
      gsap
        .timeline({
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true },
        })
        .to("[data-hero-inner]", { yPercent: 18, scale: 1.08, ease: "none" }, 0)
        .to("[data-hero-shade]", { opacity: 0.85, ease: "none" }, 0)
        .to("[data-hero-title]", { yPercent: -30, ease: "none" }, 0);

      return off;
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-[100svh] min-h-[600px] overflow-hidden" aria-label="Introduction">
      <div data-hero-media data-reveal className="absolute inset-0">
        <div data-hero-inner className="absolute inset-0">
          {/* Poster paints first (LCP); the muted loop streams in after the intro, and only on capable connections */}
          <AmbientVideo
            src={profile.heroVideo?.src}
            mobileSrc={profile.heroVideo?.mobileSrc}
            poster={profile.heroImage}
            priority
            deferUntilIntro
            paused={paused || reel}
            imageClassName="object-[70%_center]"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-ink/40" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-transparent to-transparent" />
        <div data-hero-shade className="absolute inset-0 bg-ink opacity-0" />
      </div>

      {/* Letterbox lines */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[6vh] bg-gradient-to-b from-ink to-transparent" aria-hidden />

      <div className="container-x relative flex h-full flex-col justify-end pb-8 md:pb-12">
        <p data-hero-fade data-reveal className="eyebrow mb-6 flex items-center gap-3 text-paper/70">
          <span className="h-px w-10 bg-accent" aria-hidden />
          {profile.roles.join(" · ")} — {profile.location}
        </p>

        <h1 data-hero-title data-reveal className="font-display text-mega font-light">
          <Letters text={profile.firstName} />
          <Letters text={profile.lastName} className="pl-[0.6em] italic text-accent md:pl-[1.6em]" />
        </h1>

        <div className="mt-8 flex flex-col gap-8 md:mt-10 md:flex-row md:items-end md:justify-between">
          <p data-hero-fade data-reveal className="max-w-md text-lead text-paper/80">
            {profile.tagline}
          </p>
          <div data-hero-fade data-reveal className="flex flex-wrap items-center gap-3">
            <Button onClick={() => setReel(true)} variant="solid" cursor="Play">
              Watch showreel
            </Button>
            <Button href="/work" cursor="View">
              View work
            </Button>
          </div>
        </div>

        <div data-hero-fade data-reveal className="mt-10 hidden items-center justify-between border-t border-line pt-5 md:flex">
          <span className="eyebrow text-[0.65rem] text-muted">Scroll to explore</span>
          <span className="relative block h-10 w-px overflow-hidden bg-line" aria-hidden>
            <span className="absolute inset-x-0 top-0 h-1/2 animate-[scrollcue_2s_ease-in-out_infinite] bg-paper" />
          </span>
          {profile.heroVideo ? (
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              className="eyebrow flex items-center gap-2 text-[0.65rem] text-muted transition-colors hover:text-paper"
              aria-pressed={paused}
              aria-label={paused ? "Play background video" : "Pause background video"}
            >
              <span className="relative flex h-2 w-2" aria-hidden>
                {!paused && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />}
                <span className={`relative inline-flex h-2 w-2 rounded-full ${paused ? "bg-muted" : "bg-accent"}`} />
              </span>
              {paused ? "Play reel" : "Pause reel"}
            </button>
          ) : (
            <span className="eyebrow text-[0.65rem] text-muted">Official portfolio</span>
          )}
        </div>
      </div>

      <ShowreelModal open={reel} onClose={() => setReel(false)} video={profile.showreel.video} youtubeId={profile.showreel.youtubeId} title={`${profile.name} · Showreel`} />
    </section>
  );
}
