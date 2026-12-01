"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const KEY = "intro-seen";

/** Inline script (runs before paint) so returning visitors never see the preloader flash. */
export const introScript = `(function(){var d=document.documentElement;d.classList.add('js');try{if(sessionStorage.getItem('${KEY}')||matchMedia('(prefers-reduced-motion: reduce)').matches){d.dataset.intro='seen'}}catch(e){}})();`;

function finish() {
  document.documentElement.dataset.intro = "done";
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {}
  window.dispatchEvent(new Event("intro:done"));
}

export default function Preloader({ name }: { name: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (document.documentElement.dataset.intro === "seen") return;
      const counter = { v: 0 };
      const num = root.current!.querySelector<HTMLSpanElement>("[data-count]")!;
      document.documentElement.style.overflow = "hidden";

      const tl = gsap.timeline({
        onComplete: () => {
          document.documentElement.style.overflow = "";
          if (root.current) root.current.style.display = "none";
        },
      });

      tl.from("[data-letter]", { yPercent: 110, stagger: 0.05, duration: 1, ease: "expo.out" })
        .to(counter, {
          v: 100,
          duration: 1.8,
          ease: "power2.inOut",
          onUpdate: () => {
            num.textContent = String(Math.round(counter.v)).padStart(3, "0");
          },
        }, 0)
        .to("[data-bar]", { scaleX: 1, duration: 1.8, ease: "power2.inOut" }, 0)
        .to("[data-letter]", { yPercent: -110, stagger: 0.03, duration: 0.7, ease: "expo.in" }, ">-0.1")
        .to("[data-meta]", { opacity: 0, duration: 0.4 }, "<")
        .to("[data-panel]", { yPercent: -100, duration: 1.1, ease: "expo.inOut", stagger: 0.08 }, ">-0.15")
        .call(finish, [], "<0.45");
    },
    { scope: root },
  );

  return (
    <div ref={root} className="preloader fixed inset-0 z-[200]" aria-hidden>
      <div data-panel className="absolute inset-0 bg-ink-3" />
      <div data-panel className="absolute inset-0 flex flex-col justify-between bg-ink p-6 md:p-10">
        <div data-meta className="flex justify-between eyebrow text-muted">
          <span>Official Portfolio</span>
          <span>Kathmandu</span>
        </div>

        <div className="overflow-hidden">
          <h2 className="flex font-display text-mega text-paper" aria-label={name}>
            {name.split("").map((ch, i) => (
              <span key={i} data-letter className="inline-block whitespace-pre">
                {ch}
              </span>
            ))}
          </h2>
        </div>

        <div data-meta className="flex items-end justify-between gap-6">
          <div className="h-px flex-1 bg-line">
            <div data-bar className="h-px origin-left scale-x-0 bg-accent" />
          </div>
          <span data-count className="font-display text-title tabular-nums text-paper">
            000
          </span>
        </div>
      </div>
    </div>
  );
}
