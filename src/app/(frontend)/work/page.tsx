import type { Metadata } from "next";
import { pageHeader, pageMetadata, type PageDefaults } from "@/lib/page";
import Heading from "@/components/ui/Heading";
import PageHeader from "@/components/ui/PageHeader";
import WorkGrid from "@/components/sections/WorkGrid";
import { getAllProjects } from "@/lib/data";

const defaults: PageDefaults = {
  eyebrow: "Filmography",
  heading: "Selected *work*",
  intro: "More than a decade of characters across cinema, streaming and television.",
  title: "Work",
  description: "Filmography: feature films, web series, television and music videos.",
};

export const generateMetadata = (): Promise<Metadata> => pageMetadata("work", defaults);

export default async function WorkPage() {
  const header = await pageHeader("work", defaults);
  const projects = await getAllProjects();
  return (
    <>
      <PageHeader
        eyebrow={header.eyebrow}
        title={<Heading text={header.heading} />}
        intro={header.intro}
      />
      <WorkGrid projects={projects} />
    </>
  );
}
