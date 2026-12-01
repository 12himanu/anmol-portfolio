"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { nav } from "@/lib/site";
import type { Social } from "@/types";
import { useScrollLock } from "./SmoothScroll";

export default function Navbar({ name, socials, email }: { name: string; socials: Social[]; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const lock = useScrollLock();

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 40);
      setHidden(y > 160 && y > last);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close menu on route change
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    lock(open);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[80] transition-transform duration-700 ease-[var(--ease-expo)] ${
          hidden && !open ? "-translate-y-full" : "translate-y-0"
        }`}
      >
        <div
          className={`absolute inset-0 -z-10 bg-gradient-to-b from-ink/85 to-transparent transition-opacity duration-500 ${
            scrolled && !open ? "opacity-100" : "opacity-0"
          }`}
        />
        <nav className="container-x flex h-20 items-center justify-between md:h-24" aria-label="Main">
          <Link href="/" className="group relative z-[90] flex items-baseline gap-3" aria-label={`${name}, home`}>
            <span className="font-display text-2xl tracking-tight md:text-[1.7rem]">{name}</span>
            <span className="eyebrow hidden text-[0.6rem] text-muted sm:inline">Actor</span>
          </Link>

          <ul className="hidden items-center gap-10 lg:flex">
            {nav.map((item) => {
              const active = pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link href={item.href} className="group relative eyebrow text-[0.7rem]" aria-current={active ? "page" : undefined}>
                    <span className={active ? "text-paper" : "text-paper/70 transition-colors group-hover:text-paper"}>
                      {item.label}
                    </span>
                    <span
                      className={`absolute -bottom-1.5 left-0 h-px w-full origin-left bg-accent transition-transform duration-500 ease-[var(--ease-expo)] ${
                        active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                      }`}
                    />
                  </Link>
                </li>
              );
            })}
          </ul>

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative z-[90] flex h-11 items-center gap-3 lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            <span className="eyebrow text-[0.65rem]">{open ? "Close" : "Menu"}</span>
            <span className="relative block h-3 w-7">
              <span
                className={`absolute left-0 top-0 h-px w-full bg-paper transition-transform duration-500 ease-[var(--ease-expo)] ${
                  open ? "translate-y-[6px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute bottom-0 left-0 h-px w-full bg-paper transition-transform duration-500 ease-[var(--ease-expo)] ${
                  open ? "-translate-y-[5px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
        </nav>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col justify-between bg-ink-2 pt-28 lg:hidden"
            initial={{ clipPath: "inset(0 0 100% 0)" }}
            animate={{ clipPath: "inset(0 0 0% 0)" }}
            exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.9, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <ul className="container-x flex flex-col gap-1">
              <MenuLink href="/" label="Home" index={0} active={pathname === "/"} />
              {nav.map((item, i) => (
                <MenuLink key={item.href} href={item.href} label={item.label} index={i + 1} active={pathname.startsWith(item.href)} />
              ))}
            </ul>

            <motion.div
              className="container-x flex flex-wrap items-end justify-between gap-6 border-t border-line py-8"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.6 } }}
              exit={{ opacity: 0, transition: { duration: 0.2 } }}
            >
              <a href={`mailto:${email}`} className="text-sm text-paper/80">
                {email}
              </a>
              <div className="flex gap-5">
                {socials.map((s) => (
                  <a key={s.platform} href={s.url} target="_blank" rel="noreferrer" className="eyebrow text-[0.65rem] text-muted">
                    {s.platform}
                  </a>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function MenuLink({ href, label, index, active }: { href: string; label: string; index: number; active: boolean }) {
  return (
    <li className="overflow-hidden">
      <motion.div
        initial={{ y: "110%" }}
        animate={{ y: 0, transition: { delay: 0.25 + index * 0.06, duration: 0.9, ease: [0.16, 1, 0.3, 1] } }}
        exit={{ y: "110%", transition: { duration: 0.3 } }}
      >
        <Link href={href} className="flex items-baseline gap-4 py-1">
          <span className="eyebrow w-6 text-[0.6rem] text-muted">0{index + 1}</span>
          <span className={`font-display text-[clamp(2.75rem,12vw,5rem)] leading-none tracking-tight ${active ? "italic text-accent" : "text-paper"}`}>
            {label}
          </span>
        </Link>
      </motion.div>
    </li>
  );
}
