/**
 * Generates cinematic placeholder artwork (SVG) into /public/images.
 * Run: node scripts/generate-placeholders.mjs
 * Replace these files with real photography (same names, or update src/content).
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "images");
mkdirSync(out, { recursive: true });

const palettes = {
  ember: ["#2a0f08", "#8a3a16", "#e9a25a"],
  dusk: ["#0d0b1f", "#3b2a5c", "#d58d6a"],
  steel: ["#07131a", "#1f4a5a", "#9fc6c9"],
  gold: ["#120d05", "#5a4314", "#e2c27a"],
  rose: ["#1a070c", "#6b1f33", "#f0a3a8"],
  forest: ["#06120b", "#1f4a33", "#b7d39a"],
  ash: ["#0b0b0c", "#3a3836", "#d9d2c5"],
  crimson: ["#140405", "#7a1414", "#f2b36b"],
  ocean: ["#040d1a", "#123a6b", "#86b8e8"],
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

function silhouette(w, h, scale = 1, offsetX = 0) {
  const cx = w * 0.5 + offsetX;
  const u = Math.min(w * 0.9, h * 0.62) * scale;
  const headCy = h - u * 0.82;
  const rx = u * 0.19;
  const ry = u * 0.24;
  const neckTop = headCy + ry * 0.7;
  const sy = h - u * 0.42;
  return `
    <g fill="#050404">
      <ellipse cx="${cx}" cy="${headCy}" rx="${rx}" ry="${ry}"/>
      <path d="M ${cx - u * 0.085} ${neckTop} L ${cx - u * 0.1} ${sy - u * 0.06}
               C ${cx - u * 0.35} ${sy - u * 0.02} ${cx - u * 0.66} ${sy + u * 0.04} ${cx - u * 0.74} ${h}
               L ${cx + u * 0.74} ${h}
               C ${cx + u * 0.66} ${sy + u * 0.04} ${cx + u * 0.35} ${sy - u * 0.02} ${cx + u * 0.1} ${sy - u * 0.06}
               L ${cx + u * 0.085} ${neckTop} Z"/>
    </g>
    <path d="M ${cx - rx} ${headCy} A ${rx} ${ry} 0 0 1 ${cx + rx * 0.6} ${headCy - ry * 0.8}" fill="none" stroke="url(#rim)" stroke-width="${u * 0.008}" opacity="0.8"/>`;
}

function svg({ name, w, h, palette, figure = "none", title, label, figureScale = 1, figureX = 0 }) {
  const [dark, mid, light] = palettes[palette];
  const titleSize = Math.round(w * (title && title.length > 12 ? 0.085 : 0.11));
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0.4" y2="1">
      <stop offset="0" stop-color="${mid}"/>
      <stop offset="1" stop-color="${dark}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${0.5 + figureX / w}" cy="0.35" r="0.6">
      <stop offset="0" stop-color="${light}" stop-opacity="0.55"/>
      <stop offset="1" stop-color="${light}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${light}"/>
      <stop offset="1" stop-color="${light}" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="0.75"/>
    </radialGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
    </filter>
  </defs>
  <rect width="100%" height="100%" fill="url(#bg)"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  ${figure === "portrait" ? silhouette(w, h, figureScale, figureX) : ""}
  ${
    figure === "landscape"
      ? `<path d="M0 ${h * 0.72} L ${w * 0.18} ${h * 0.5} L ${w * 0.3} ${h * 0.62} L ${w * 0.5} ${h * 0.38} L ${w * 0.68} ${h * 0.6} L ${w * 0.82} ${h * 0.48} L ${w} ${h * 0.66} L ${w} ${h} L 0 ${h} Z" fill="${dark}" opacity="0.85"/>
         <path d="M0 ${h * 0.82} L ${w * 0.25} ${h * 0.7} L ${w * 0.45} ${h * 0.78} L ${w * 0.7} ${h * 0.68} L ${w} ${h * 0.8} L ${w} ${h} L 0 ${h} Z" fill="#050404"/>`
      : ""
  }
  <rect width="100%" height="100%" fill="url(#vig)"/>
  <rect width="100%" height="100%" filter="url(#grain)" opacity="0.09"/>
  ${
    title
      ? `<text x="50%" y="${h * 0.86}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${titleSize}" fill="${light}" letter-spacing="${titleSize * 0.02}">${esc(title.toUpperCase())}</text>
         <text x="50%" y="${h * 0.13}" text-anchor="middle" font-family="Helvetica, Arial, sans-serif" font-size="${w * 0.024}" fill="${light}" opacity="0.8" letter-spacing="${w * 0.012}">ANMOL KC</text>`
      : ""
  }
  ${
    label
      ? `<text x="${w * 0.04}" y="${h - w * 0.04}" font-family="Menlo, Consolas, monospace" font-size="${Math.max(14, w * 0.014)}" fill="#ffffff" opacity="0.45" letter-spacing="2">${esc(label)}</text>`
      : ""
  }
</svg>`;
  writeFileSync(join(out, `${name}.svg`), body);
}

// Hero & profile
svg({ name: "hero", w: 1920, h: 1080, palette: "ember", figure: "portrait", figureScale: 1.1, figureX: 420, label: "PLACEHOLDER · HERO" });
svg({ name: "portrait", w: 1200, h: 1500, palette: "gold", figure: "portrait", figureScale: 1.05, label: "PLACEHOLDER · PORTRAIT" });
svg({ name: "about", w: 1200, h: 1500, palette: "ash", figure: "portrait", figureScale: 0.95, figureX: -120, label: "PLACEHOLDER · ABOUT" });

// Projects
const projects = [
  ["the-last-monsoon", "The Last Monsoon", "steel"],
  ["kathmandu-nights", "Kathmandu Nights", "dusk"],
  ["himal", "Himal", "ocean"],
  ["second-chance", "Second Chance", "crimson"],
  ["paper-boats", "Paper Boats", "rose"],
  ["echoes", "Echoes", "gold"],
  ["city-lights", "City Lights", "ember"],
  ["the-quiet-river", "The Quiet River", "forest"],
  ["red-dust", "Red Dust", "crimson"],
];
for (const [slug, title, palette] of projects) {
  svg({ name: `poster-${slug}`, w: 800, h: 1200, palette, figure: "portrait", figureScale: 0.85, title });
  svg({ name: `backdrop-${slug}`, w: 1920, h: 1080, palette, figure: "landscape", label: `PLACEHOLDER · ${title.toUpperCase()}` });
}

// Stills
const stillPalettes = ["steel", "dusk", "ember", "ocean", "rose", "forest", "gold", "crimson", "ash"];
stillPalettes.forEach((p, i) => {
  const n = String(i + 1).padStart(2, "0");
  svg({ name: `still-${n}`, w: 1600, h: 900, palette: p, figure: i % 2 ? "landscape" : "portrait", figureScale: 0.9, figureX: i % 3 === 0 ? -380 : 360, label: `FILM STILL ${n}` });
});

// Gallery
["gold", "ash", "rose", "steel", "ember"].forEach((p, i) => {
  const n = String(i + 1).padStart(2, "0");
  svg({ name: `headshot-${n}`, w: 1200, h: 1500, palette: p, figure: "portrait", figureScale: 1, figureX: (i - 2) * 60, label: `HEADSHOT ${n}` });
});
["ash", "dusk", "forest", "ember"].forEach((p, i) => {
  const n = String(i + 1).padStart(2, "0");
  svg({ name: `bts-${n}`, w: 1200, h: 1600, palette: p, figure: i % 2 ? "landscape" : "portrait", figureScale: 0.8, label: `BEHIND THE SCENES ${n}` });
});
["gold", "crimson", "ocean"].forEach((p, i) => {
  const n = String(i + 1).padStart(2, "0");
  svg({ name: `event-${n}`, w: 1200, h: 1200, palette: p, figure: "portrait", figureScale: 0.75, label: `EVENT ${n}` });
});

// Brand campaigns
["gold", "steel", "rose", "ash"].forEach((p, i) => {
  const n = String(i + 1).padStart(2, "0");
  svg({ name: `brand-${n}`, w: 1200, h: 1500, palette: p, figure: "portrait", figureScale: 0.9, figureX: i % 2 ? 140 : -140, label: `CAMPAIGN ${n}` });
});

console.log("Placeholders written to", out);
