/**
 * Builds the remaining TEMPORARY demo assets from images that already exist:
 *  - film posters: colour-graded photo + title typography (like real key art)
 *  - backdrops / brand shots: re-cropped, colour-graded variants of existing photos
 * Sources: public/images/*.jpg (AI stand-ins + CC0 photos) and assets-src/*.jpg.
 * Run: node scripts/compose-assets.mjs   (safe to re-run; it always reads from sources)
 */
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pub = (n) => join(root, "public", "images", `${n}.jpg`);
const src = (n) => (n.startsWith("src:") ? join(root, "assets-src", `${n.slice(4)}.jpg`) : pub(n));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");

/** Desaturate, then wash the image with a tint colour (cinematic grade). */
async function graded(input, w, h, tint, { sat = 0.55, strength = 0.55, flop = false, position = "attention" } = {}) {
  let img = sharp(input).rotate().resize(w, h, { fit: "cover", position });
  if (flop) img = img.flop();
  const base = await img.modulate({ saturation: sat }).toBuffer();
  const layer = Buffer.from(`<svg width="${w}" height="${h}"><rect width="100%" height="100%" fill="${tint}" opacity="${strength}"/></svg>`);
  return sharp(base).composite([{ input: layer, blend: "soft-light" }]).toBuffer();
}

const posters = {
  "the-last-monsoon": ["src:umbrella", "#2f7a86", "The Last Monsoon", "Some promises outlive the rain", "2024"],
  "kathmandu-nights": ["headshot-04", "#8a2d7e", "Kathmandu Nights", "The city never sleeps. Neither does he", "2023"],
  himal: ["still-07", "#2d5a8a", "Himal", "Every summit has a price", "2022"],
  "second-chance": ["still-03", "#a11f1f", "Second Chance", "One last round", "2019"],
  "paper-boats": ["headshot-03", "#c45a74", "Paper Boats", "Love was never part of the plan", "2021"],
  echoes: ["still-09", "#c08a2a", "Echoes", "A song for the ones we lost", "2020"],
  "city-lights": ["about", "#b06a1f", "City Lights", "Three brothers. One last show", "2018"],
  "the-quiet-river": ["backdrop-the-quiet-river", "#3d7a55", "The Quiet River", "Some secrets run deep", "2027"],
  "red-dust": ["headshot-02", "#b0401a", "Red Dust", "Blood is thicker than dust", "2027"],
};

async function poster(slug, [source, tint, title, tagline, year]) {
  const W = 800, H = 1200;
  const bg = await graded(src(source), W, H, tint, { sat: 0.5, strength: 0.7 });
  const words = title.toUpperCase().split(" ");
  // Two-line layout for long titles
  const lines = title.length > 11 && words.length > 1
    ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")]
    : [title.toUpperCase()];
  // Georgia caps ≈ 0.72em wide + 0.06em tracking; keep ~680px of the 800px width
  const size = Math.min(110, Math.floor(680 / (Math.max(...lines.map((l) => l.length)) * 0.8)));
  const startY = H - 250 - (lines.length - 1) * size * 0.95;
  const overlay = `
  <svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#000" stop-opacity="0.55"/>
        <stop offset="0.22" stop-color="#000" stop-opacity="0"/>
        <stop offset="0.5" stop-color="#000" stop-opacity="0.05"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.92"/>
      </linearGradient>
      <radialGradient id="v" cx="0.5" cy="0.45" r="0.75">
        <stop offset="0.6" stop-color="#000" stop-opacity="0"/>
        <stop offset="1" stop-color="#000" stop-opacity="0.55"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
    <rect width="100%" height="100%" fill="url(#v)"/>
    <text x="400" y="78" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="20" letter-spacing="9" fill="#efe8dc" opacity="0.9">ANMOL KC</text>
    ${lines
      .map((l, i) => `<text x="400" y="${startY + i * size * 0.98}" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif" font-size="${size}" letter-spacing="${size * 0.06}" fill="#f4eee4">${esc(l)}</text>`)
      .join("")}
    <text x="400" y="${H - 170}" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="26" fill="#e3c67f">${esc(tagline)}</text>
    <line x1="300" y1="${H - 128}" x2="500" y2="${H - 128}" stroke="#efe8dc" stroke-opacity="0.35"/>
    <text x="400" y="${H - 92}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" letter-spacing="4" fill="#efe8dc" opacity="0.65">A FILM BY DIRECTOR NAME · PRODUCTION HOUSE</text>
    <text x="400" y="${H - 62}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="13" letter-spacing="6" fill="#efe8dc" opacity="0.65">${year}</text>
  </svg>`;
  await sharp(bg).composite([{ input: Buffer.from(overlay) }]).jpeg({ quality: 86, mozjpeg: true }).toFile(pub(`poster-${slug}`));
  console.log(`poster   ${slug}`);
}

// Wide key art for project pages (flopped / regraded so it differs from the stills)
const backdrops = {
  "the-last-monsoon": ["still-01", "#2f7a86"],
  "kathmandu-nights": ["still-04", "#8a2d7e"],
  "second-chance": ["still-03", "#a11f1f"],
  "paper-boats": ["still-05", "#c45a74"],
  echoes: ["still-09", "#c08a2a"],
  "city-lights": ["still-08", "#b06a1f"],
  "red-dust": ["still-06", "#b0401a"],
};

async function backdrop(slug, [source, tint]) {
  if (!existsSync(src(source))) return console.log(`skip     backdrop-${slug} (no ${source})`);
  const buf = await graded(src(source), 1920, 1080, tint, { sat: 0.7, strength: 0.5, flop: true });
  await sharp(buf).jpeg({ quality: 84, mozjpeg: true }).toFile(pub(`backdrop-${slug}`));
  console.log(`backdrop ${slug}`);
}

// Brand campaign stand-ins (no logos, no text)
const brands = {
  "brand-02": ["headshot-02", "#c9a24a", { sat: 0.8, strength: 0.45 }],
  "brand-03": ["still-07", "#e07b2a", { sat: 1.1, strength: 0.35, position: "attention" }],
};

for (const [slug, v] of Object.entries(posters)) await poster(slug, v);
for (const [slug, v] of Object.entries(backdrops)) await backdrop(slug, v);
for (const [name, [source, tint, opts]] of Object.entries(brands)) {
  const buf = await graded(src(source), 1200, 1500, tint, opts);
  await sharp(buf).jpeg({ quality: 84, mozjpeg: true }).toFile(pub(name));
  console.log(`brand    ${name}`);
}
console.log("Done.");
