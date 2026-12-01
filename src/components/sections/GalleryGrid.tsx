"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import Captions from "yet-another-react-lightbox/plugins/captions";
import "yet-another-react-lightbox/styles.css";
import "yet-another-react-lightbox/plugins/captions.css";
import type { GalleryCategory, GalleryItem } from "@/types";
import Media from "@/components/ui/Media";
import { galleryLabels } from "@/lib/labels";
import { useScrollLock } from "@/components/layout/SmoothScroll";

export default function GalleryGrid({ items }: { items: GalleryItem[] }) {
  const [filter, setFilter] = useState<GalleryCategory | "all">("all");
  const [index, setIndex] = useState(-1);
  const lock = useScrollLock();

  const categories = useMemo(
    () => (Object.keys(galleryLabels) as GalleryCategory[]).filter((c) => items.some((i) => i.category === c)),
    [items],
  );
  const visible = filter === "all" ? items : items.filter((i) => i.category === filter);

  const open = (i: number) => {
    lock(true);
    setIndex(i);
  };

  return (
    <div className="container-x pb-24 md:pb-40">
      <div role="tablist" aria-label="Filter photos" className="mb-12 flex flex-wrap gap-2 border-b border-line pb-6 md:mb-16">
        {(["all", ...categories] as const).map((c) => {
          const active = filter === c;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(c)}
              className={`relative rounded-full px-5 py-2.5 text-sm transition-colors duration-500 ${active ? "text-ink" : "text-paper/70 hover:text-paper"}`}
            >
              {active && <motion.span layoutId="gallery-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", stiffness: 380, damping: 32 }} />}
              <span className="relative">{c === "all" ? "All" : galleryLabels[c]}</span>
            </button>
          );
        })}
      </div>

      <div className="columns-1 gap-4 xs:columns-2 md:gap-6 lg:columns-3">
          {visible.map((item, i) => (
            <motion.figure
              key={`${filter}-${item.id}`}
              className="mb-4 break-inside-avoid md:mb-6"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.9, delay: (i % 6) * 0.06, ease: [0.16, 1, 0.3, 1] } }}
            >
              <button
                type="button"
                onClick={() => open(i)}
                className="group relative block w-full overflow-hidden bg-ink-3"
                style={{ aspectRatio: `${item.image.width} / ${item.image.height}` }}
                data-cursor="View"
                aria-label={`Open ${item.caption ?? item.image.alt}`}
              >
                <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-105">
                  <Media image={item.image} sizes="(min-width: 1024px) 33vw, (min-width: 360px) 50vw, 100vw" />
                </div>
                <div className="absolute inset-0 bg-ink/0 transition-colors duration-500 group-hover:bg-ink/20" />
              </button>
              {item.caption && (
                <figcaption className="mt-3 flex justify-between text-sm text-muted">
                  <span>{item.caption}</span>
                  <span className="eyebrow hidden text-[0.55rem] sm:inline">{galleryLabels[item.category]}</span>
                </figcaption>
              )}
            </motion.figure>
          ))}
      </div>

      <Lightbox
        open={index >= 0}
        index={index}
        close={() => {
          setIndex(-1);
          lock(false);
        }}
        slides={visible.map((v) => ({ src: v.image.src, alt: v.image.alt, width: v.image.width, height: v.image.height, title: v.caption }))}
        plugins={[Zoom, Captions]}
        styles={{ container: { backgroundColor: "rgba(11,10,9,0.97)" } }}
        controller={{ closeOnBackdropClick: true }}
      />
    </div>
  );
}
