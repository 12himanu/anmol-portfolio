import Link from "next/link";
import type { NavItem, Profile } from "@/types";
import BackToTop from "./BackToTop";

export default function Footer({ profile, nav, note }: { profile: Profile; nav: NavItem[]; note?: string }) {
  const year = new Date().getFullYear();
  const primary = profile.contacts[0];

  return (
    <footer className="relative overflow-hidden border-t border-line bg-ink-2">
      <div className="container-x grid gap-14 pb-10 pt-20 md:grid-cols-12 md:pt-28">
        <div className="md:col-span-5">
          {primary && (
            <>
          <p className="eyebrow text-muted">Representation</p>
          <p className="mt-5 font-display text-title">{primary.name}</p>
          <a href={`mailto:${primary.email}`} className="mt-3 block text-paper/80 transition-colors hover:text-accent">
            {primary.email}
          </a>
          {primary.phone && (
            <a href={`tel:${primary.phone.replace(/\s/g, "")}`} className="mt-1 block text-paper/60 transition-colors hover:text-accent">
              {primary.phone}
            </a>
          )}
            </>
          )}
        </div>

        <nav aria-label="Footer" className="md:col-span-3">
          <p className="eyebrow text-muted">Explore</p>
          <ul className="mt-5 space-y-2">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-paper/80 transition-colors hover:text-accent">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="md:col-span-4">
          <p className="eyebrow text-muted">Follow</p>
          <ul className="mt-5 space-y-2">
            {profile.socials.map((s) => (
              <li key={s.platform}>
                <a href={s.url} target="_blank" rel="noreferrer" className="group flex items-baseline justify-between border-b border-line pb-2 text-paper/80 transition-colors hover:text-accent">
                  <span>{s.platform}</span>
                  <span className="text-sm text-muted transition-colors group-hover:text-accent">{s.handle}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="container-x" aria-hidden>
        <p className="select-none whitespace-nowrap font-display text-[clamp(4rem,19vw,22rem)] leading-[0.78] tracking-[-0.05em] text-paper/[0.06]">
          {profile.name}
        </p>
      </div>

      <div className="container-x flex flex-col items-start justify-between gap-4 border-t border-line py-6 text-xs text-muted sm:flex-row sm:items-center">
        <p>{note || `© ${year} ${profile.name}. All rights reserved.`}</p>
        <BackToTop />
      </div>
    </footer>
  );
}
