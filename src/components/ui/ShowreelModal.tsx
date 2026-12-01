"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";
import type { VideoAsset } from "@/types";
import { useScrollLock } from "@/components/layout/SmoothScroll";
import VideoPlayer from "./VideoPlayer";

type Props = {
  open: boolean;
  onClose: () => void;
  /** Self-hosted video (preferred) */
  video?: VideoAsset;
  /** YouTube fallback, privacy-enhanced, loaded only when opened */
  youtubeId?: string;
  title?: string;
};

/** Full-screen video modal. Nothing is downloaded until it opens. */
export default function ShowreelModal({ open, onClose, video, youtubeId, title = "Showreel" }: Props) {
  const lock = useScrollLock();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    lock(true);
    const prev = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !document.fullscreenElement && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      lock(false);
      window.removeEventListener("keydown", onKey);
      prev?.focus();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[160] flex items-center justify-center bg-ink/95 p-3 backdrop-blur-sm md:p-12"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          onClick={onClose}
          data-lenis-prevent
        >
          <div className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-5 py-5 md:px-10 md:py-8">
            <p className="eyebrow truncate pr-6 text-[0.65rem] text-paper/60">{title}</p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="eyebrow flex h-12 shrink-0 items-center gap-3 text-[0.7rem]"
              data-cursor="Close"
            >
              Close <span className="text-xl leading-none">×</span>
            </button>
          </div>

          <motion.div
            className="relative aspect-video w-full max-w-6xl overflow-hidden bg-ink-3 shadow-2xl"
            initial={{ clipPath: "inset(50% 0% 50% 0%)" }}
            animate={{ clipPath: "inset(0% 0% 0% 0%)" }}
            exit={{ clipPath: "inset(50% 0% 50% 0%)" }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {video ? (
              <VideoPlayer video={video} title={title} />
            ) : youtubeId ? (
              <iframe
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={title}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center">
                <p className="font-display text-headline">{title}</p>
                <p className="max-w-md text-muted">The video will play here once it is added in the content files.</p>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
