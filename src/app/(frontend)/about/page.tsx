import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import RevealImage from "@/components/ui/RevealImage";
import Reveal from "@/components/ui/Reveal";
import SplitHeading from "@/components/ui/SplitHeading";
import SectionLabel from "@/components/ui/SectionLabel";
import Counter from "@/components/ui/Counter";
import QuoteScrub from "@/components/sections/QuoteScrub";
import ContactCTA from "@/components/sections/ContactCTA";
import { getProfile } from "@/lib/data";

const defaults: PageDefaults = {
  eyebrow: "Biography",
  heading: "The *story* so far",
  title: "About",
  description: "Biography, career timeline and skills.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("about", defaults);

export default async function AboutPage() {
  const header = await pageHeader("about", defaults);
  const profile = await getProfile();

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={header.intro}
      />

      {/* Bio */}
      <section className="container-x grid gap-12 pb-24 md:grid-cols-12 md:gap-8 md:pb-40">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-28">
            <RevealImage image={profile.aboutImage} className="aspect-[4/5] w-full" sizes="(min-width: 768px) 40vw, 100vw" priority />
          </div>
        </div>
        <div className="md:col-span-6 md:col-start-7">
          <Reveal className="font-display text-title font-light leading-snug">
            <p>{profile.shortBio}</p>
          </Reveal>
          <Reveal stagger={0.1} className="mt-10 space-y-6 text-lg leading-relaxed text-paper/70">
            {profile.bio.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </Reveal>

          <Reveal as="dl" stagger={0.08} className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10">
            {profile.stats.map((s) => (
              <div key={s.label}>
                <dd className="font-display text-headline font-light">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 eyebrow text-[0.6rem] text-muted">{s.label}</dt>
              </div>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Timeline */}
      <section className="section-y bg-ink-2" aria-labelledby="journey-title">
        <div className="container-x">
          <SectionLabel>Journey</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="journey-title">
              A decade <em className="text-accent">on screen</em>
            </span>
          </SplitHeading>

          <Reveal as="ol" stagger={0.1} className="relative mt-16 md:mt-24">
            {profile.timeline.map((t) => (
              <li key={t.year} className="grid gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-8 md:py-14">
                <span className="font-display text-display font-light text-accent md:col-span-3">{t.year}</span>
                <h3 className="font-display text-title md:col-span-3 md:pt-4">{t.title}</h3>
                <p className="text-lg leading-relaxed text-paper/70 md:col-span-5 md:col-start-8 md:pt-4">{t.text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Skills */}
      <section className="section-y container-x" aria-labelledby="skills-title">
        <SectionLabel>Skills</SectionLabel>
        <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
          <span id="skills-title">
            Craft <em className="text-accent">&amp;</em> range
          </span>
        </SplitHeading>
        <Reveal stagger={0.1} className="mt-16 grid gap-12 md:mt-24 md:grid-cols-3 md:gap-8">
          {profile.skills.map((g) => (
            <div key={g.group} className="border-t border-line pt-8">
              <h3 className="eyebrow text-muted">{g.group}</h3>
              <ul className="mt-6 space-y-3">
                {g.items.map((s) => (
                  <li key={s} className="font-display text-xl md:text-2xl">
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </Reveal>
      </section>

      <QuoteScrub text={profile.quote.text} author={profile.quote.author} />
      <ContactCTA profile={profile} />
    </>
  );
}
