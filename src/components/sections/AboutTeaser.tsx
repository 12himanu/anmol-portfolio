import type { Profile } from "@/types";
import RevealImage from "@/components/ui/RevealImage";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import Counter from "@/components/ui/Counter";
import SectionLabel from "@/components/ui/SectionLabel";

export default function AboutTeaser({ profile, index = "01" }: { profile: Profile; index?: string }) {
  return (
    <section className="section-y container-x" aria-labelledby="about-title">
      <div className="grid gap-12 md:grid-cols-12 md:gap-8">
        <div className="md:col-span-5">
          <RevealImage image={profile.portrait} className="aspect-[4/5] w-full" sizes="(min-width: 768px) 40vw, 100vw" />
          <p className="mt-4 eyebrow text-[0.65rem] text-muted">Portrait · {profile.location}</p>
        </div>

        <div className="flex flex-col justify-between md:col-span-6 md:col-start-7">
          <div>
            <SectionLabel index={index}>About</SectionLabel>
            <SplitHeading as="h2" className="mt-8 font-display text-headline font-light" >
              <span id="about-title">
                Characters who carry <em className="text-accent">quiet storms</em>, played with honesty.
              </span>
            </SplitHeading>
            <Reveal className="mt-8 max-w-xl space-y-5 text-lead text-paper/70">
              <p>{profile.shortBio}</p>
            </Reveal>
            <Reveal className="mt-10" delay={0.1}>
              <Button href="/about">Full biography</Button>
            </Reveal>
          </div>

          <Reveal as="dl" stagger={0.08} className="mt-16 grid grid-cols-2 gap-x-6 gap-y-10 border-t border-line pt-10">
            {profile.stats.map((s) => (
              <div key={s.label}>
                <dd className="font-display text-display font-light">
                  <Counter value={s.value} suffix={s.suffix} />
                </dd>
                <dt className="mt-2 eyebrow text-[0.65rem] text-muted">{s.label}</dt>
              </div>
            ))}
          </Reveal>
        </div>
      </div>
    </section>
  );
}
