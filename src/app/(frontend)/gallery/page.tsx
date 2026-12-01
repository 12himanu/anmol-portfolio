import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import GalleryGrid from "@/components/sections/GalleryGrid";
import { getGallery } from "@/lib/data";

const defaults: PageDefaults = {
  eyebrow: "Gallery",
  heading: "Frames *&* faces",
  intro: "Headshots, stills and moments from on set and off. Tap any image to view it full screen.",
  title: "Gallery",
  description: "Headshots, film stills, behind-the-scenes and event photography.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("gallery", defaults);

export default async function GalleryPage() {
  const header = await pageHeader("gallery", defaults);
  const items = await getGallery();
  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={header.intro}
      />
      <GalleryGrid items={items} />
    </>
  );
}
