export const site = {
  name: "Anmol KC",
  title: "Anmol KC | Actor",
  description:
    "Official website of actor Anmol KC: filmography, showreel, gallery, press and booking contacts.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://example.com",
  locale: "en_US",
};

export const nav = [
  { href: "/work", label: "Work" },
  { href: "/videos", label: "Videos" },
  { href: "/gallery", label: "Gallery" },
  { href: "/about", label: "About" },
  { href: "/press", label: "Press" },
  { href: "/contact", label: "Contact" },
];
