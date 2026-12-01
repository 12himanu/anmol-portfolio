import Link from "next/link";
import type { ReactNode } from "react";
import Magnetic from "./Magnetic";

type Props = {
  href?: string;
  onClick?: () => void;
  children: ReactNode;
  variant?: "solid" | "outline";
  external?: boolean;
  cursor?: string;
  className?: string;
};

const Arrow = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden className="transition-transform duration-500 ease-[var(--ease-expo)] group-hover:translate-x-1 group-hover:-translate-y-1">
    <path d="M1 13L13 1M13 1H3.5M13 1V10.5" stroke="currentColor" strokeWidth="1.3" />
  </svg>
);

/** Pill button / link with a fill-on-hover sweep and magnetic pull. */
export default function Button({ href, onClick, children, variant = "outline", external, cursor, className = "" }: Props) {
  const base =
    "group relative inline-flex h-14 items-center gap-3 overflow-hidden rounded-full px-7 text-[0.78rem] font-medium uppercase tracking-[0.2em] transition-colors duration-500";
  const styles =
    variant === "solid"
      ? "bg-paper text-ink hover:text-ink"
      : "border border-paper/30 text-paper hover:text-ink hover:border-paper";
  const inner = (
    <>
      <span
        aria-hidden
        className={`absolute inset-0 origin-bottom scale-y-0 rounded-full transition-transform duration-700 ease-[var(--ease-expo)] group-hover:scale-y-100 ${
          variant === "solid" ? "bg-accent" : "bg-paper"
        }`}
      />
      <span className="relative">{children}</span>
      <span className="relative">
        <Arrow />
      </span>
    </>
  );
  const cls = `${base} ${styles} ${className}`;

  return (
    <Magnetic>
      {href ? (
        external ? (
          <a href={href} target="_blank" rel="noreferrer" className={cls} data-cursor={cursor}>
            {inner}
          </a>
        ) : (
          <Link href={href} className={cls} data-cursor={cursor}>
            {inner}
          </Link>
        )
      ) : (
        <button type="button" onClick={onClick} className={cls} data-cursor={cursor}>
          {inner}
        </button>
      )}
    </Magnetic>
  );
}
