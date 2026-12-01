/** SAMPLE CONTENT. Fictional awards and press items for layout purposes only. */
import type { Award, PressItem } from "@/types";

export const awards: Award[] = [
  { id: "a1", year: 2025, title: "Best Actor", event: "Silver Lens Film Awards", project: "The Last Monsoon", result: "won" },
  { id: "a2", year: 2024, title: "Best Actor (Streaming)", event: "National Screen Honours", project: "Kathmandu Nights", result: "won" },
  { id: "a3", year: 2023, title: "Best Actor", event: "Himalayan Film Festival", project: "Himal", result: "nominated" },
  { id: "a4", year: 2022, title: "Popular Actor of the Year", event: "Audience Choice Awards", result: "won" },
  { id: "a5", year: 2020, title: "Best Performance", event: "Silver Lens Film Awards", project: "Second Chance", result: "won" },
  { id: "a6", year: 2014, title: "Best Debut", event: "National Screen Honours", result: "won" },
];

export const press: PressItem[] = [
  {
    id: "p1",
    outlet: "The Film Journal",
    title: "Anmol KC on stillness, silence and The Last Monsoon",
    date: "2025-03-12",
    url: "#",
    kind: "interview",
    quote: "A performance of rare restraint. He doesn't act the grief, he carries it.",
  },
  {
    id: "p2",
    outlet: "Screen Weekly",
    title: "Kathmandu Nights review: a slick, gripping thriller",
    date: "2023-11-02",
    url: "#",
    kind: "article",
    quote: "Commanding from the first frame. KC anchors the series with quiet menace.",
  },
  {
    id: "p3",
    outlet: "Culture Desk",
    title: "The new face of Nepali cinema",
    date: "2024-06-20",
    url: "#",
    kind: "article",
    quote: "One of the most compelling screen presences of his generation.",
  },
  {
    id: "p4",
    outlet: "Morning Talk",
    title: "In conversation: training for Second Chance",
    date: "2019-08-15",
    url: "#",
    kind: "video",
  },
];
