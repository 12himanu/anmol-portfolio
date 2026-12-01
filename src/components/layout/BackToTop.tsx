"use client";

import { useLenis } from "./SmoothScroll";

export default function BackToTop() {
  const lenis = useLenis();
  return (
    <button
      type="button"
      onClick={() => (lenis ? lenis.scrollTo(0, { duration: 2 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
      className="eyebrow text-[0.65rem] text-muted transition-colors hover:text-paper"
    >
      Back to top ↑
    </button>
  );
}
