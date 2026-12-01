/** SAMPLE CONTENT. Brand names are fictional placeholders. */
import type { Brand } from "@/types";
import { img } from "./media";

const campaign = (n: number, alt: string) =>
  img(`brand-${String(n).padStart(2, "0")}`, alt, 1200, 1500);

export const brands: Brand[] = [
  {
    id: "nordline",
    name: "Nordline",
    campaign: "Made for the Journey",
    year: 2025,
    description: "Brand ambassador for a national menswear label: a print, digital and outdoor campaign.",
    image: campaign(1, "Nordline campaign"),
    featured: true,
  },
  {
    id: "aurum",
    name: "Aurum Watches",
    campaign: "Every Second Counts",
    year: 2024,
    description: "Face of the festive collection: a TVC and a social-first film series.",
    image: campaign(2, "Aurum Watches campaign"),
    featured: true,
  },
  {
    id: "peak",
    name: "Peak Energy",
    campaign: "Rise Higher",
    year: 2024,
    description: "Sports drink campaign with a 60-second hero film shot in the Annapurna range.",
    image: campaign(3, "Peak Energy campaign"),
    featured: true,
  },
  { id: "velvet", name: "Velvet & Co.", year: 2023 },
  { id: "himtel", name: "HimTel", year: 2023 },
  { id: "kora", name: "Kora Coffee", year: 2022 },
  { id: "urbanfit", name: "UrbanFit", year: 2022 },
  { id: "luma", name: "Luma Skincare", year: 2021 },
];
