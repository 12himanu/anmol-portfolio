import type { Profile } from "@/types";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";
import Magnetic from "@/components/ui/Magnetic";

export default function ContactCTA({ profile }: { profile: Profile }) {
  const email = profile.contacts[0]?.email;
  return (
    <section className="relative overflow-hidden section-y" aria-labelledby="cta-title">
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 h-[60vw] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/10 blur-[120px]"
        aria-hidden
      />
      <div className="container-x relative text-center">
        <p className="eyebrow text-muted">Bookings · Collaborations · Press</p>
        <SplitHeading as="h2" by="chars" className="mx-auto mt-8 max-w-[14ch] font-display text-mega font-light">
          <span id="cta-title">
            Let&rsquo;s make <em className="text-accent">magic</em>
          </span>
        </SplitHeading>
        <Reveal className="mt-12 flex flex-col items-center gap-8">
          {email && (
            <Magnetic strength={0.2}>
              <a href={`mailto:${email}`} className="group relative font-display text-title italic text-paper/90" data-cursor="Write">
                {email}
                <span className="absolute -bottom-2 left-0 h-px w-full origin-right scale-x-100 bg-paper/30 transition-transform duration-700 ease-[var(--ease-expo)] group-hover:origin-left group-hover:bg-accent" />
              </a>
            </Magnetic>
          )}
          <Button href="/contact" variant="solid">
            Start a conversation
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
