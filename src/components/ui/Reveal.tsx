"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, useGSAP, onIntroDone, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  /** Animate direct children one after another instead of the wrapper */
  stagger?: number;
  trigger?: "scroll" | "intro";
  start?: string;
};

/** Fade-and-rise on scroll (or after the intro). */
export default function Reveal({ as: Tag = "div", children, className = "", delay = 0, y = 40, stagger, trigger = "scroll", start = "top 90%" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      gsap.set(el, { autoAlpha: 1 });
      if (prefersReducedMotion()) return;

      const targets = stagger ? Array.from(el.children) : el;
      const tween = gsap.from(targets, {
        y,
        autoAlpha: 0,
        duration: 1.3,
        ease: "expo.out",
        delay,
        stagger: stagger ?? 0,
        paused: trigger === "intro",
        scrollTrigger: trigger === "scroll" ? { trigger: el, start, once: true } : undefined,
      });
      if (trigger === "intro") return onIntroDone(() => tween.play());
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-reveal className={className}>
      {children}
    </Tag>
  );
}
