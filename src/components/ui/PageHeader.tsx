import type { ReactNode } from "react";
import SplitHeading from "./SplitHeading";
import Reveal from "./Reveal";

export default function PageHeader({ eyebrow, title, intro, children }: { eyebrow: string; title: ReactNode; intro?: string; children?: ReactNode }) {
  return (
    <header className="container-x pb-12 pt-36 md:pb-20 md:pt-48">
      <Reveal trigger="intro">
        <p className="eyebrow flex items-center gap-3 text-muted">
          <span className="h-px w-10 bg-accent" aria-hidden />
          {eyebrow}
        </p>
      </Reveal>
      <SplitHeading as="h1" trigger="intro" by="chars" className="mt-8 font-display text-mega font-light">
        {title}
      </SplitHeading>
      {(intro || children) && (
        <Reveal trigger="intro" delay={0.3} className="mt-10 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          {intro && <p className="max-w-xl text-lead text-paper/70">{intro}</p>}
          {children}
        </Reveal>
      )}
    </header>
  );
}
