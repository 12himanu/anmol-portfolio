/**
 * SAMPLE CONTENT. Everything here is placeholder copy written for the demo.
 * Replace it with verified details supplied by the actor or his management.
 */
import type { Profile } from "@/types";
import { img, video } from "./media";

const heroImage = img("hero", "Anmol KC, cinematic portrait", 1920, 1080);
const reelPoster = img("still-01", "Showreel cover", 1600, 900);

export const profile: Profile = {
  name: "Anmol KC",
  firstName: "Anmol",
  lastName: "KC",
  tagline: "Stories told with stillness, fire and heart.",
  roles: ["Actor", "Performer", "Storyteller"],
  location: "Kathmandu, Nepal",
  shortBio:
    "An actor drawn to characters who carry quiet storms. Across film, streaming and the stage, his work moves between tender romance and high-stakes drama, and he brings honesty to every frame.",
  bio: [
    "Born and raised in Kathmandu, Anmol grew up around film sets and stage rehearsals, and fell in love with the quiet moments between lines, where a character reveals who they really are.",
    "Since his screen debut he has built a body of work that moves easily between romance, drama, action and comedy. He has led theatrical releases, streaming series and international brand campaigns.",
    "He is known for his discipline on set and generosity with fellow actors. Anmol prepares obsessively: he learns new skills, lives with his characters for weeks, and works closely with directors to find the truth of every scene.",
    "Off camera, he supports film education for young storytellers and uses his platform for causes close to home.",
  ],
  portrait: img("portrait", "Portrait of Anmol KC", 1200, 1500),
  aboutImage: img("about", "Anmol KC on set", 1200, 1500),
  heroImage,
  // Muted background loop (desktop + a lighter portrait cut for phones). Built by scripts/build-videos.mjs.
  heroVideo: video("hero", heroImage, { mobile: "hero-mobile" }),
  showreel: {
    // Self-hosted reel. Alternatively set youtubeId to play the official reel from YouTube.
    video: video("showreel", reelPoster, { preview: "showreel-preview", duration: "0:47" }),
    youtubeId: undefined,
    poster: reelPoster,
    duration: "0:47",
  },
  stats: [
    { label: "Feature films", value: 14 },
    { label: "Years on screen", value: 12, suffix: "+" },
    { label: "Awards & honours", value: 9 },
    { label: "Brand campaigns", value: 20, suffix: "+" },
  ],
  timeline: [
    { year: "2013", title: "Screen debut", text: "First lead role in a coming-of-age drama that became a surprise hit with young audiences." },
    { year: "2016", title: "Breakout", text: "A string of romantic leads made him one of the most in-demand names in the industry." },
    { year: "2019", title: "Range", text: "Took on a physically demanding sports drama, training for six months for the role." },
    { year: "2023", title: "Streaming", text: "Led his first crime-thriller series, reaching audiences across South Asia and the diaspora." },
    { year: "2026", title: "Next chapter", text: "New projects as actor and producer, with a focus on bold, original Nepali stories." },
  ],
  skills: [
    { group: "Languages", items: ["Nepali (native)", "English (fluent)", "Hindi (fluent)"] },
    { group: "Performance", items: ["Method & Meisner training", "Stage acting", "Voice & dubbing", "Improvisation"] },
    { group: "Physical", items: ["Contemporary dance", "Stage combat", "Martial arts", "Horse riding", "Swimming"] },
  ],
  contacts: [
    { label: "Management", name: "Talent Management Team", email: "management@example.com", phone: "+977 1 000 0000" },
    { label: "Brand & Endorsements", name: "Brand Partnerships", email: "brands@example.com" },
    { label: "Press & Media", name: "Press Office", email: "press@example.com" },
  ],
  socials: [
    { platform: "Instagram", handle: "@anmolkc", url: "https://instagram.com/" },
    { platform: "Facebook", handle: "Anmol KC", url: "https://facebook.com/" },
    { platform: "YouTube", handle: "Anmol KC", url: "https://youtube.com/" },
    { platform: "TikTok", handle: "@anmolkc", url: "https://tiktok.com/" },
  ],
  pressKitUrl: undefined, // e.g. "/press-kit.pdf"
  quote: {
    text: "Every character is a stranger I have to learn to love.",
    author: "Anmol KC",
  },
};
