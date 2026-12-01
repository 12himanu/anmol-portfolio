/** Small numbered section label: "(02) Selected Work" */
export default function SectionLabel({ index, children, className = "" }: { index?: string; children: React.ReactNode; className?: string }) {
  return (
    <p className={`eyebrow flex items-center gap-3 text-muted ${className}`}>
      {index && <span className="text-accent">({index})</span>}
      <span className="h-px w-8 bg-line" aria-hidden />
      <span>{children}</span>
    </p>
  );
}
