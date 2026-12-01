import type { GalleryItem } from "@/types";
import RevealImage from "@/components/ui/RevealImage";
import SectionLabel from "@/components/ui/SectionLabel";
import SplitHeading from "@/components/ui/SplitHeading";
import Button from "@/components/ui/Button";

/** Editorial, asymmetric grid of six frames. */
const layout = [
  "col-span-6 md:col-span-5 aspect-[4/5]",
  "col-span-6 md:col-span-4 md:col-start-7 md:mt-40 aspect-[3/4]",
  "col-span-12 md:col-span-3 md:mt-12 aspect-[4/3] md:aspect-[3/4]",
  "col-span-12 md:col-span-7 md:col-start-2 aspect-video",
  "col-span-6 md:col-span-3 md:col-start-10 md:-mt-24 aspect-[4/5]",
  "col-span-6 md:col-span-4 md:col-start-6 aspect-square md:-mt-10",
];

export default function GalleryPreview({ items, index = "06" }: { items: GalleryItem[]; index?: string }) {
  const frames = items.slice(0, 6);
  return (
    <section className="section-y container-x" aria-labelledby="gallery-title">
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <SectionLabel index={index}>Gallery</SectionLabel>
          <SplitHeading as="h2" className="mt-6 font-display text-display font-light">
            <span id="gallery-title">
              In <em className="text-accent">frame</em>
            </span>
          </SplitHeading>
        </div>
        <Button href="/gallery" cursor="Open">
          Open gallery
        </Button>
      </div>

      <div className="mt-16 grid grid-cols-12 gap-4 md:mt-24 md:gap-6">
        {frames.map((item, i) => (
          <figure key={item.id} className={layout[i]}>
            <RevealImage image={item.image} className="h-full w-full" from={i % 2 ? "top" : "bottom"} sizes="(min-width: 768px) 40vw, 100vw" hoverZoom />
          </figure>
        ))}
      </div>
    </section>
  );
}
