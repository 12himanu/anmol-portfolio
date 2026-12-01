import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import VideoGrid from "@/components/sections/VideoGrid";
import { getVideos } from "@/lib/data";

const defaults: PageDefaults = {
  eyebrow: "Videos",
  heading: "In *motion*",
  intro: "The showreel, trailers, campaign films and moments from set. Hover to preview, click to watch.",
  title: "Videos",
  description: "Showreel, trailers, campaign films and behind-the-scenes videos.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("videos", defaults);

export default async function VideosPage() {
  const header = await pageHeader("videos", defaults);
  const videos = await getVideos();
  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={header.intro}
      />
      <VideoGrid videos={videos} />
    </>
  );
}
