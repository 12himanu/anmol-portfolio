import Button from "@/components/ui/Button";

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[90svh] flex-col items-start justify-center pt-24">
      <p className="eyebrow text-muted">Error 404</p>
      <h1 className="mt-6 font-display text-mega font-light">
        Scene <em className="text-accent">missing</em>
      </h1>
      <p className="mt-8 max-w-md text-lead text-paper/70">This page was cut in the edit. Let&rsquo;s get you back on set.</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Button href="/" variant="solid">
          Back home
        </Button>
        <Button href="/work">View work</Button>
      </div>
    </section>
  );
}
