import Link from "next/link";
import type { Project } from "@/types";
import RevealImage from "@/components/ui/RevealImage";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import { formatDate } from "@/lib/format";

export default function Upcoming({ projects, index = "08" }: { projects: Project[]; index?: string }) {
  if (!projects.length) return null;
  return (
    <section className="section-y bg-ink-2" aria-labelledby="upcoming-title">
      <div className="container-x">
        <SectionLabel index={index}>Coming soon</SectionLabel>
        <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
          <span id="upcoming-title">
            What&rsquo;s <em className="text-accent">next</em>
          </span>
        </SplitHeading>

        <div className="mt-16 grid gap-12 md:mt-24 md:grid-cols-2 md:gap-8">
          {projects.map((p) => (
            <Link key={p.slug} href={`/work/${p.slug}`} className="group block" data-cursor="Soon">
              <div className="relative">
                <RevealImage image={p.backdrop} className="aspect-[16/10]" sizes="(min-width: 768px) 50vw, 100vw" hoverZoom />
                <span className="absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1.5 eyebrow text-[0.6rem] text-accent backdrop-blur">
                  {p.releaseDate ? formatDate(p.releaseDate) : "In production"}
                </span>
              </div>
              <div className="mt-6 flex items-start justify-between gap-6">
                <div>
                  <h3 className="font-display text-headline font-light transition-colors duration-500 group-hover:text-accent">{p.title}</h3>
                  <p className="mt-3 max-w-md text-paper/60">{p.logline}</p>
                </div>
                <p className="shrink-0 text-right eyebrow text-[0.6rem] text-muted">
                  {p.genre.join(" / ")}
                  <br />
                  as {p.role}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
