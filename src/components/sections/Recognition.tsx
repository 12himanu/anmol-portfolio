import type { Award, PressItem } from "@/types";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import Reveal from "@/components/ui/Reveal";
import Button from "@/components/ui/Button";

export default function Recognition({ awards, press, index = "07" }: { awards: Award[]; press: PressItem[]; index?: string }) {
  const quotes = press.filter((p) => p.quote).slice(0, 3);

  return (
    <section className="section-y container-x" aria-labelledby="awards-title">
      <div className="grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <SectionLabel index={index}>Recognition</SectionLabel>
            <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
              <span id="awards-title">
                Awards <em className="text-accent">&amp;</em> press
              </span>
            </SplitHeading>
            <Reveal className="mt-10">
              <Button href="/press">All press</Button>
            </Reveal>
          </div>
        </div>

        <Reveal as="ul" stagger={0.07} className="lg:col-span-8">
          {awards.map((a) => (
            <li
              key={a.id}
              className="group grid grid-cols-[4.5rem_1fr] gap-x-4 gap-y-1 border-t border-line py-6 transition-colors duration-500 last:border-b hover:bg-paper/[0.03] sm:grid-cols-[5rem_1fr_auto] md:py-8"
            >
              <span className="font-display text-xl text-muted">{a.year}</span>
              <div>
                <p className="font-display text-title transition-colors duration-500 group-hover:text-accent">{a.title}</p>
                <p className="mt-1 text-paper/60">
                  {a.event}
                  {a.project && <span className="italic"> · {a.project}</span>}
                </p>
              </div>
              <span
                className={`col-start-2 mt-2 w-fit self-center rounded-full border px-3 py-1 eyebrow text-[0.6rem] sm:col-start-auto sm:mt-0 ${
                  a.result === "won" ? "border-accent/60 text-accent" : "border-line text-muted"
                }`}
              >
                {a.result === "won" ? "Winner" : "Nominee"}
              </span>
            </li>
          ))}
        </Reveal>
      </div>

      <Reveal stagger={0.12} className="mt-24 grid gap-6 md:mt-32 md:grid-cols-3">
        {quotes.map((q) => (
          <figure key={q.id} className="flex flex-col justify-between gap-10 border border-line p-8 md:p-10">
            <blockquote className="font-display text-xl font-light leading-snug md:text-2xl">&ldquo;{q.quote}&rdquo;</blockquote>
            <figcaption className="eyebrow text-[0.65rem] text-muted">{q.outlet}</figcaption>
          </figure>
        ))}
      </Reveal>
    </section>
  );
}
