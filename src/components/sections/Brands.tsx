import type { Brand } from "@/types";
import Marquee from "@/components/ui/Marquee";
import RevealImage from "@/components/ui/RevealImage";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";

export default function Brands({ brands, index = "05" }: { brands: Brand[]; index?: string }) {
  const featured = brands.filter((b) => b.featured && b.image);

  return (
    <section className="section-y relative bg-ink-2" aria-labelledby="brands-title">
      <div className="container-x grid gap-8 md:grid-cols-12">
        <div className="md:col-span-7">
          <SectionLabel index={index}>Brand & endorsements</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="brands-title">
              The face <em className="text-accent">behind</em> the brands
            </span>
          </SplitHeading>
        </div>
        <Reveal className="self-end text-lead text-paper/60 md:col-span-4 md:col-start-9">
          <p>Long-term partnerships with labels that share his values: craft, authenticity and a love of home.</p>
        </Reveal>
      </div>

      <div className="mt-16 border-y border-line py-8 md:mt-24 md:py-10">
        <Marquee duration={35}>
          {brands.map((b) => (
            <span key={b.id} className="flex items-center whitespace-nowrap font-display text-[clamp(2rem,5vw,4.5rem)] font-light">
              <span className="px-8 md:px-12">{b.name}</span>
              <span className="text-accent text-[0.5em]" aria-hidden>
                ✦
              </span>
            </span>
          ))}
        </Marquee>
      </div>

      <div className="container-x mt-16 grid gap-12 sm:grid-cols-2 md:mt-24 lg:grid-cols-3 lg:gap-8">
        {featured.map((b, i) => (
          <article key={b.id} className={i === 1 ? "lg:mt-24" : i === 2 ? "lg:mt-12" : ""}>
            <RevealImage image={b.image!} className="aspect-[4/5]" sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw" hoverZoom />
            <div className="mt-5 flex items-baseline justify-between gap-4">
              <h3 className="font-display text-title">{b.name}</h3>
              <span className="text-sm text-muted">{b.year}</span>
            </div>
            {b.campaign && <p className="mt-1 italic text-accent">&ldquo;{b.campaign}&rdquo;</p>}
            {b.description && <p className="mt-3 text-paper/60">{b.description}</p>}
          </article>
        ))}
      </div>
    </section>
  );
}
