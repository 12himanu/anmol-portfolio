"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, SplitText, useGSAP, onIntroDone, prefersReducedMotion } from "@/lib/gsap";

type Props = {
  as?: ElementType;
  children: ReactNode;
  className?: string;
  delay?: number;
  /** "scroll" animates when in view, "intro" waits for the preloader to finish */
  trigger?: "scroll" | "intro";
  /** split into lines (default) or characters */
  by?: "lines" | "chars";
};

/** Masked line/character reveal for headings (GSAP SplitText). */
export default function SplitHeading({ as: Tag = "h2", children, className = "", delay = 0, trigger = "scroll", by = "lines" }: Props) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      if (prefersReducedMotion()) {
        gsap.set(el, { autoAlpha: 1 });
        return;
      }

      let introReady = trigger === "scroll";
      let current: gsap.core.Tween | null = null;

      const split = SplitText.create(el, {
        type: by === "chars" ? "lines,chars" : "lines",
        mask: "lines",
        linesClass: "split-line",
        autoSplit: true,
        onSplit(self) {
          gsap.set(el, { autoAlpha: 1 });
          const targets = by === "chars" ? self.chars : self.lines;
          current = gsap.from(targets, {
            yPercent: 115,
            rotate: by === "chars" ? 6 : 2,
            transformOrigin: "0% 100%",
            stagger: by === "chars" ? 0.035 : 0.09,
            duration: 1.4,
            ease: "expo.out",
            delay,
            paused: !introReady,
            scrollTrigger: trigger === "scroll" ? { trigger: el, start: "top 88%", once: true } : undefined,
          });
          return current;
        },
      });

      const off =
        trigger === "intro"
          ? onIntroDone(() => {
              introReady = true;
              current?.play();
            })
          : undefined;

      return () => {
        off?.();
        split.revert();
      };
    },
    { scope: ref },
  );

  return (
    <Tag ref={ref} data-reveal className={className}>
      {children}
    </Tag>
  );
}
