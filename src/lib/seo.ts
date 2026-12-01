import type { Profile, Project } from "@/types";
import { site } from "./site";

const abs = (path: string) => new URL(path, site.url).toString();

export function personJsonLd(profile: Profile) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: "Actor",
    url: site.url,
    image: abs(profile.portrait.src),
    description: profile.shortBio,
    homeLocation: { "@type": "Place", name: profile.location },
    sameAs: profile.socials.map((s) => s.url),
  };
}

export function projectJsonLd(project: Project, actorName: string) {
  const type = project.category === "film" ? "Movie" : project.category === "web-series" || project.category === "tv" ? "TVSeries" : "CreativeWork";
  return {
    "@context": "https://schema.org",
    "@type": type,
    name: project.title,
    url: abs(`/work/${project.slug}`),
    image: abs(project.poster.src),
    dateCreated: String(project.year),
    genre: project.genre,
    description: project.logline,
    ...(project.director ? { director: { "@type": "Person", name: project.director } } : {}),
    actor: { "@type": "Person", name: actorName, url: site.url },
  };
}
