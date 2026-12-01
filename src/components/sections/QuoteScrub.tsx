"use client";

import { useRef } from "react";
import { gsap, useGSAP, prefersReducedMotion } from "@/lib/gsap";

/** Large quote whose words light up one by one as you scroll. */
export default function QuoteScrub({ text, author }: { text: string; author: string }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (prefersReducedMotion()) return;
      gsap.fromTo(
        "[data-word]",
        { opacity: 0.12 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: { trigger: root.current, start: "top 75%", end: "bottom 55%", scrub: true },
        },
      );
    },
    { scope: root },
  );

  return (
    <section ref={root} className="section-y container-x" aria-label="Quote">
      <figure className="mx-auto max-w-6xl text-center">
        <blockquote className="font-display text-headline font-light leading-[1.1]">
          <span className="text-accent" aria-hidden>
            &ldquo;
          </span>
          {text.split(" ").map((w, i) => (
            <span key={i} data-word className="inline-block whitespace-pre">
              {w}{" "}
            </span>
          ))}
          <span className="text-accent" aria-hidden>
            &rdquo;
          </span>
        </blockquote>
        <figcaption className="mt-10 eyebrow text-muted">— {author}</figcaption>
      </figure>
    </section>
  );
}
