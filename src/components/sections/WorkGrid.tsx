"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Project, ProjectCategory } from "@/types";
import Media from "@/components/ui/Media";
import AmbientVideo from "@/components/ui/AmbientVideo";
import { categoryLabels as labels } from "@/lib/labels";


export default function WorkGrid({ projects }: { projects: Project[] }) {
  const [filter, setFilter] = useState<ProjectCategory | "all">("all");
  const [hover, setHover] = useState<string | null>(null);

  const categories = useMemo(() => {
    const present = new Set(projects.map((p) => p.category));
    return (Object.keys(labels) as ProjectCategory[]).filter((c) => present.has(c));
  }, [projects]);

  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);

  return (
    <div className="container-x pb-24 md:pb-40">
      <div role="tablist" aria-label="Filter projects" className="-mx-1 mb-12 flex flex-wrap gap-2 border-b border-line pb-6 md:mb-16">
        {(["all", ...categories] as const).map((c) => {
          const active = filter === c;
          const count = c === "all" ? projects.length : projects.filter((p) => p.category === c).length;
          return (
            <button
              key={c}
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(c)}
              className={`relative rounded-full px-5 py-2.5 text-sm transition-colors duration-500 ${active ? "text-ink" : "text-paper/70 hover:text-paper"}`}
            >
              {active && (
                <motion.span layoutId="work-pill" className="absolute inset-0 rounded-full bg-paper" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
              )}
              <span className="relative">
                {c === "all" ? "All" : labels[c]} <sup className="text-[0.6em] opacity-60">{count}</sup>
              </span>
            </button>
          );
        })}
      </div>

      <motion.ul layout className="grid grid-cols-1 gap-x-6 gap-y-14 xs:grid-cols-2 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-20">
        <AnimatePresence mode="popLayout">
          {visible.map((p, i) => (
            <motion.li
              key={p.slug}
              layout
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.8, delay: i * 0.05, ease: [0.16, 1, 0.3, 1] } }}
              exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.3 } }}
            >
              <Link
                href={`/work/${p.slug}`}
                className="group block"
                data-cursor={p.trailer?.preview ? "Play" : "View"}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(p.slug)}
                onPointerLeave={() => setHover(null)}
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-ink-3">
                  <div className="absolute inset-0 transition-transform duration-[1.4s] ease-[var(--ease-expo)] group-hover:scale-105">
                    <Media image={p.poster} sizes="(min-width: 1024px) 33vw, (min-width: 360px) 50vw, 100vw" />
                  </div>
                  <AmbientVideo mode="hover" src={p.trailer?.preview} active={hover === p.slug} />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/80 via-transparent to-transparent p-5 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                    <p className="line-clamp-3 text-sm text-paper/90">{p.logline}</p>
                  </div>
                  {p.status === "upcoming" && (
                    <span className="absolute left-4 top-4 rounded-full bg-accent px-3 py-1 eyebrow text-[0.55rem] text-ink">Upcoming</span>
                  )}
                </div>
                <div className="mt-5 flex items-start justify-between gap-4">
                  <div>
                    <h2 className="font-display text-title transition-colors duration-500 group-hover:text-accent">{p.title}</h2>
                    <p className="mt-1 text-sm text-muted">as {p.role}</p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm">{p.year}</p>
                    <p className="mt-1 eyebrow text-[0.55rem] text-muted">{labels[p.category]}</p>
                  </div>
                </div>
              </Link>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </div>
  );
}
