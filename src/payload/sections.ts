/** Shared between the CMS config, the admin UI and the website */
export const PAGE_KEYS = [
  { label: "Home", value: "home", path: "/" },
  { label: "Work", value: "work", path: "/work" },
  { label: "Videos", value: "videos", path: "/videos" },
  { label: "Gallery", value: "gallery", path: "/gallery" },
  { label: "About", value: "about", path: "/about" },
  { label: "Press", value: "press", path: "/press" },
  { label: "Contact", value: "contact", path: "/contact" },
] as const;

export const HOME_SECTIONS = [
  { label: "About teaser", value: "about" },
  { label: "Showreel", value: "showreel" },
  { label: "Selected work (horizontal scroll)", value: "works" },
  { label: "Watch: reels & trailers", value: "watch" },
  { label: "Quote", value: "quote" },
  { label: "Brands & endorsements", value: "brands" },
  { label: "Gallery preview", value: "gallery" },
  { label: "Awards & press", value: "recognition" },
  { label: "Coming soon", value: "upcoming" },
  { label: "Contact call to action", value: "contact" },
] as const;

export type HomeSection = (typeof HOME_SECTIONS)[number]["value"];

/** Topics a visitor can pick on the contact form */
export const ENQUIRY_TYPES = ["Casting / Film", "Brand partnership", "Press & media", "Event appearance", "Other"] as const;
