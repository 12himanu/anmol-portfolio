import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryLabels, getAllProjects, getProfile, getProjectBySlug, getSettings } from "@/lib/data";
import { buildMetadata, projectJsonLd } from "@/lib/seo";
import { formatDate } from "@/lib/format";
import Media from "@/components/ui/Media";
import RevealImage from "@/components/ui/RevealImage";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";
import AmbientVideo from "@/components/ui/AmbientVideo";
import TrailerButton from "@/components/ui/TrailerButton";
import JsonLd from "@/components/ui/JsonLd";
import SectionLabel from "@/components/ui/SectionLabel";

type Params = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  const projects = await getAllProjects();
  return projects.map((p) => ({ slug: p.slug }));
}

// Projects added in the dashboard after a build render on first visit (then stay cached)
export const dynamicParams = true;

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const [project, settings] = await Promise.all([getProjectBySlug(slug), getSettings()]);
  if (!project) return {};
  return buildMetadata(settings, {
    path: `/work/${project.slug}`,
    seo: project.seo,
    fallback: { title: `${project.title} (${project.year})`, description: project.logline },
    image: project.backdrop,
    type: "video.movie",
  });
}

export default async function ProjectPage({ params }: Params) {
  const { slug } = await params;
  const [project, all, profile, settings] = await Promise.all([getProjectBySlug(slug), getAllProjects(), getProfile(), getSettings()]);
  if (!project) notFound();

  const index = all.findIndex((p) => p.slug === project.slug);
  const next = all[(index + 1) % all.length];

  const meta = [
    { k: "Year", v: String(project.year) },
    { k: "Role", v: project.role },
    { k: "Format", v: categoryLabels[project.category] },
    { k: "Genre", v: project.genre.join(", ") },
    ...(project.director ? [{ k: "Director", v: project.director }] : []),
    ...(project.production ? [{ k: "Production", v: project.production }] : []),
    ...(project.releaseDate ? [{ k: "Release", v: formatDate(project.releaseDate) }] : []),
  ];

  return (
    <article>
      <JsonLd data={projectJsonLd(project, profile.name, settings.siteUrl)} />

      {/* Backdrop hero */}
      <header className="relative flex min-h-[85svh] items-end overflow-hidden">
        <div className="absolute inset-0">
          <AmbientVideo src={project.trailer?.loop ?? project.trailer?.preview} poster={project.backdrop} priority />
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/40 to-ink/30" />
        </div>
        <div className="container-x relative pb-12 pt-40 md:pb-16">
          <Reveal trigger="intro">
            <Link href="/work" className="eyebrow text-[0.65rem] text-paper/70 transition-colors hover:text-accent">
              ← All work
            </Link>
          </Reveal>
          <SplitHeading as="h1" trigger="intro" by="chars" className="mt-6 font-display text-mega font-light">
            {project.title}
          </SplitHeading>
          <Reveal trigger="intro" delay={0.3} className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
            <p className="max-w-xl text-lead text-paper/80">{project.logline}</p>
            {project.trailer || project.trailerYoutubeId ? (
              <TrailerButton
                video={project.trailer}
                youtubeId={project.trailerYoutubeId}
                title={project.title}
                label={project.status === "upcoming" ? "Watch teaser" : "Watch trailer"}
              />
            ) : (
              <span className="eyebrow rounded-full border border-accent/60 px-5 py-3 text-[0.65rem] text-accent">Coming soon</span>
            )}
          </Reveal>
        </div>
      </header>

      {/* Details */}
      <section className="section-y container-x grid gap-16 md:grid-cols-12">
        <div className="md:col-span-4">
          <RevealImage image={project.poster} className="aspect-[2/3] w-full max-w-sm" sizes="(min-width: 768px) 30vw, 80vw" parallax={false} />
        </div>
        <div className="md:col-span-7 md:col-start-6">
          <SectionLabel>Synopsis</SectionLabel>
          <Reveal className="mt-8 space-y-6 font-display text-title font-light leading-snug">
            {project.synopsis.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </Reveal>
          <Reveal as="dl" stagger={0.05} className="mt-16 grid grid-cols-2 gap-x-6 gap-y-8 border-t border-line pt-10 sm:grid-cols-3">
            {meta.map((m) => (
              <div key={m.k}>
                <dt className="eyebrow text-[0.6rem] text-muted">{m.k}</dt>
                <dd className="mt-2">{m.v}</dd>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Stills */}
      {project.stills.length > 0 && (
        <section className="container-x pb-24 md:pb-40" aria-label="Stills">
          <SectionLabel>Stills</SectionLabel>
          <div className="mt-10 grid gap-4 md:grid-cols-2 md:gap-6">
            {project.stills.map((s, i) => (
              <RevealImage
                key={i}
                image={s}
                className={`aspect-video ${i === 0 && project.stills.length % 2 === 1 ? "md:col-span-2" : ""}`}
                sizes={i === 0 ? "100vw" : "(min-width: 768px) 50vw, 100vw"}
              />
            ))}
          </div>
        </section>
      )}

      {/* Next project */}
      {next && next.slug !== project.slug && (
        <Link href={`/work/${next.slug}`} className="group relative block overflow-hidden border-t border-line" data-cursor="Next">
          <div className="absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-40">
            <Media image={next.backdrop} sizes="100vw" />
          </div>
          <div className="container-x relative py-20 md:py-32">
            <p className="eyebrow text-muted">Next project</p>
            <p className="mt-6 font-display text-display font-light transition-transform duration-700 ease-[var(--ease-expo)] group-hover:translate-x-4">
              {next.title} <span className="text-accent">→</span>
            </p>
          </div>
        </Link>
      )}
    </article>
  );
}
