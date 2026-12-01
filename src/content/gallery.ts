/**
 * SAMPLE CONTENT. Temporary demo imagery (AI stand-ins + CC0 photos), to be replaced with real photography.
 * Categories with no items are hidden automatically. Add "bts" / "event" items once real photos exist.
 */
import type { GalleryItem } from "@/types";
import { img, still } from "./media";

const headshot = (n: number) =>
  img(`headshot-${String(n).padStart(2, "0")}`, `Headshot ${n}`, 1200, 1500);

export const gallery: GalleryItem[] = [
  { id: "h1", category: "headshot", image: headshot(1), caption: "Studio portrait, 2025" },
  { id: "s1", category: "still", image: still(1, "Still from The Last Monsoon"), caption: "The Last Monsoon" },
  { id: "b1", category: "bts", image: img("about", "On set between takes", 1200, 1500), caption: "On set, City Lights" },
  { id: "h2", category: "headshot", image: headshot(2), caption: "Editorial, 2024" },
  { id: "s2", category: "still", image: still(4, "Still from Kathmandu Nights"), caption: "Kathmandu Nights" },
  { id: "s3", category: "still", image: still(5, "Still from Paper Boats"), caption: "Paper Boats" },
  { id: "h3", category: "headshot", image: headshot(3), caption: "Commercial look" },
  { id: "s4", category: "still", image: still(7, "Still from Himal"), caption: "Himal" },
  { id: "h4", category: "headshot", image: headshot(4), caption: "Theatrical look" },
  { id: "s5", category: "still", image: still(3, "Still from Second Chance"), caption: "Second Chance" },
  { id: "b2", category: "bts", image: img("brand-01", "Campaign shoot in Kathmandu", 1200, 1500), caption: "Campaign shoot, Nordline" },
  { id: "s6", category: "still", image: still(6, "Still from Red Dust"), caption: "Red Dust" },
  { id: "h5", category: "headshot", image: headshot(5), caption: "Black & white series" },
  { id: "s7", category: "still", image: still(9, "Still from Echoes"), caption: "Echoes" },
  { id: "s8", category: "still", image: still(2, "Kathmandu valley"), caption: "Location, Kathmandu" },
];
