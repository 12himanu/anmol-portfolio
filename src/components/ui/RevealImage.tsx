"use client";

import { useRef } from "react";
import type { ImageAsset } from "@/types";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";
import Media from "./Media";

type Props = {
  image: ImageAsset;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Scroll-linked parallax on the inner image */
  parallax?: boolean;
  /** Direction the clip reveal opens from */
  from?: "bottom" | "top" | "left";
  hoverZoom?: boolean;
};

const clips = {
  bottom: "inset(100% 0% 0% 0%)",
  top: "inset(0% 0% 100% 0%)",
  left: "inset(0% 100% 0% 0%)",
};

/** Image that wipes in with a clip-path mask, with optional parallax. */
export default function RevealImage({ image, className = "", sizes, priority, parallax = true, from = "bottom", hoverZoom }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        wrap.current,
        { clipPath: clips[from] },
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.6,
          ease: "expo.inOut",
          scrollTrigger: { trigger: wrap.current, start: "top 88%", once: true },
        },
      );
      gsap.from(inner.current, {
        scale: 1.35,
        duration: 2,
        ease: "expo.out",
        scrollTrigger: { trigger: wrap.current, start: "top 88%", once: true },
      });
      if (parallax) {
        gsap.fromTo(
          inner.current!.firstElementChild,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: "none",
            scrollTrigger: { trigger: wrap.current, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      }
    },
    { scope: wrap },
  );

  return (
    <div ref={wrap} className={`group relative overflow-hidden bg-ink-3 ${className}`}>
      <div ref={inner} className="absolute inset-0">
        <div className={`absolute -inset-y-[8%] inset-x-0 ${hoverZoom ? "transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-[1.06]" : ""}`}>
          <Media image={image} sizes={sizes} priority={priority} />
        </div>
      </div>
    </div>
  );
}
