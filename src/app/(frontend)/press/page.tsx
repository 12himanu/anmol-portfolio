import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import Reveal from "@/components/ui/Reveal";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import Button from "@/components/ui/Button";
import { getAwards, getPress, getProfile } from "@/lib/data";
import { formatDate } from "@/lib/format";

const defaults: PageDefaults = {
  eyebrow: "Press & recognition",
  heading: "In the *press*",
  title: "Press",
  description: "Awards, press coverage, interviews and press kit.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("press", defaults);

const kindLabel = { article: "Article", interview: "Interview", video: "Video" } as const;

export default async function PressPage() {
  const header = await pageHeader("press", defaults);
  const [awards, press, profile] = await Promise.all([getAwards(), getPress(), getProfile()]);
  const pressContact = profile.contacts.find((c) => c.label.toLowerCase().includes("press")) ?? profile.contacts[0];
  const wins = awards.filter((a) => a.result === "won").length;

  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={
          header.intro ??
          `${wins} ${wins === 1 ? "win" : "wins"} and ${awards.length - wins} ${awards.length - wins === 1 ? "nomination" : "nominations"} so far, plus interviews, reviews and features.`
        }
      >
        {profile.pressKitUrl ? (
          <Button href={profile.pressKitUrl} variant="solid" external>
            Download press kit
          </Button>
        ) : pressContact ? (
          <Button href={`mailto:${pressContact.email}?subject=Press%20kit%20request`} variant="solid" external>
            Request press kit
          </Button>
        ) : null}
      </PageHeader>

      {/* Awards */}
      <section className="container-x pb-24 md:pb-40" aria-labelledby="awards-list">
        <SectionLabel>Awards</SectionLabel>
        <h2 id="awards-list" className="sr-only">
          Awards
        </h2>
        <Reveal as="ul" stagger={0.06} className="mt-10">
          {awards.map((a) => (
            <li
              key={a.id}
              className="group grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-2 border-t border-line py-7 last:border-b sm:grid-cols-[6rem_1fr_1fr_auto] sm:items-center"
            >
              <span className="font-display text-xl text-muted">{a.year}</span>
              <p className="font-display text-title transition-colors duration-500 group-hover:text-accent">{a.title}</p>
              <p className="col-start-2 text-paper/60 sm:col-start-auto">
                {a.event}
                {a.project && <span className="italic"> · {a.project}</span>}
              </p>
              <span
                className={`col-start-2 w-fit rounded-full border px-3 py-1 eyebrow text-[0.6rem] sm:col-start-auto ${
                  a.result === "won" ? "border-accent/60 text-accent" : "border-line text-muted"
                }`}
              >
                {a.result === "won" ? "Winner" : "Nominee"}
              </span>
            </li>
          ))}
        </Reveal>
      </section>

      {/* Coverage */}
      <section className="section-y bg-ink-2" aria-labelledby="coverage-title">
        <div className="container-x">
          <SectionLabel>Coverage</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="coverage-title">
              Words <em className="text-accent">&amp;</em> reviews
            </span>
          </SplitHeading>
          <Reveal stagger={0.1} className="mt-16 grid gap-6 md:mt-24 md:grid-cols-2">
            {press.map((p) => (
              <a
                key={p.id}
                href={p.url}
                target={p.url.startsWith("http") ? "_blank" : undefined}
                rel="noreferrer"
                className="group flex flex-col justify-between gap-10 border border-line p-8 transition-colors duration-500 hover:border-paper/40 md:p-10"
                data-cursor="Read"
              >
                <div>
                  <div className="flex items-center justify-between eyebrow text-[0.6rem] text-muted">
                    <span>{p.outlet}</span>
                    <span>{kindLabel[p.kind]}</span>
                  </div>
                  <h3 className="mt-6 font-display text-title transition-colors duration-500 group-hover:text-accent">{p.title}</h3>
                  {p.quote && <p className="mt-6 italic text-paper/70">&ldquo;{p.quote}&rdquo;</p>}
                </div>
                <div className="flex items-center justify-between text-sm text-muted">
                  <time dateTime={p.date}>{formatDate(p.date)}</time>
                  <span className="transition-transform duration-500 group-hover:translate-x-1">Read →</span>
                </div>
              </a>
            ))}
          </Reveal>
        </div>
      </section>

      {/* Press contact */}
      {pressContact && (
        <section className="section-y container-x text-center">
          <p className="eyebrow text-muted">Media enquiries</p>
          <p className="mt-6 font-display text-headline font-light">{pressContact.name}</p>
          <a href={`mailto:${pressContact.email}`} className="mt-4 inline-block text-lead text-accent hover:underline">
            {pressContact.email}
          </a>
        </section>
      )}
    </>
  );
}
