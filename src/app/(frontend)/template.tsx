"use client";

import { motion } from "motion/react";
import { useEffect, useState, type ReactNode } from "react";

declare global {
  interface Window {
    __hasNavigated?: boolean;
  }
}

/**
 * Re-mounts on every navigation, so it plays a curtain wipe between routes.
 * The very first load is skipped, since the preloader handles that.
 * (Opacity only on the content wrapper: a transform would break GSAP pinning.)
 */
export default function Template({ children }: { children: ReactNode }) {
  const [isFirst] = useState(() => typeof window === "undefined" || !window.__hasNavigated);

  useEffect(() => {
    window.__hasNavigated = true;
  }, []);

  return (
    <>
      {!isFirst && (
        <motion.div
          aria-hidden
          className="pointer-events-none fixed inset-0 z-[150] origin-top bg-ink-3"
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
        />
      )}
      <motion.div
        initial={isFirst ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut", delay: isFirst ? 0 : 0.35 }}
      >
        {children}
      </motion.div>
    </>
  );
}
