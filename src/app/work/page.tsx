import type { Metadata } from "next";
import PageHeader from "@/components/ui/PageHeader";
import WorkGrid from "@/components/sections/WorkGrid";
import { getAllProjects } from "@/lib/data";

export const metadata: Metadata = {
  title: "Work",
  description: "Filmography of Anmol KC: feature films, web series, television and music videos.",
  alternates: { canonical: "/work" },
};

export default async function WorkPage() {
  const projects = await getAllProjects();
  return (
    <>
      <PageHeader
        eyebrow="Filmography"
        title={
          <>
            Selected <em className="text-accent">work</em>
          </>
        }
        intro="More than a decade of characters across cinema, streaming and television."
      />
      <WorkGrid projects={projects} />
    </>
  );
}
