import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import VideoGrid from "@/components/sections/VideoGrid";
import { getVideos } from "@/lib/data";

export const metadata: Metadata = {
  title: "Videos",
  description: "Showreel, trailers, campaign films and behind-the-scenes videos of Anmol KC.",
  alternates: { canonical: "/videos" },
};

export default async function VideosPage() {
  const videos = await getVideos();
  return (
    <>
      <PageHeader
        eyebrow="Videos"
        title={
          <>
            In <em className="text-accent">motion</em>
          </>
        }
        intro="The showreel, trailers, campaign films and moments from set. Hover to preview, click to watch."
      />
      <VideoGrid videos={videos} />
    </>
  );
}
