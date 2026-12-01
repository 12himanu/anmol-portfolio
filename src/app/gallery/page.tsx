import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import GalleryGrid from "@/components/sections/GalleryGrid";
import { getGallery } from "@/lib/data";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Headshots, film stills, behind-the-scenes and event photography of Anmol KC.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const items = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow="Gallery"
        title={
          <>
            Frames <em className="text-accent">&amp;</em> faces
          </>
        }
        intro="Headshots, stills and moments from on set and off. Tap any image to view it full screen."
      />
      <GalleryGrid items={items} />
    </>
  );
}
