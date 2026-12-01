/**
 * Fills MISSING image slots in /public/images with free real photos from Openverse
 * (https://openverse.org), restricted to CC0 / public-domain licences (no attribution required).
 * Sources are recorded in public/images/CREDITS.json anyway, for transparency.
 *
 * Run: node scripts/fetch-free-photos.mjs            (only slots without a .jpg)
 *      node scripts/fetch-free-photos.mjs still-02   (re-pick one slot, takes the next result)
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "public", "images");
const creditsFile = join(dir, "CREDITS.json");
const credits = existsSync(creditsFile) ? JSON.parse(readFileSync(creditsFile, "utf8")) : {};

const L = [1920, 1080, "wide"];
const W = [1600, 900, "wide"];
const P = [1200, 1500, "tall"];
const T = [1200, 1600, "tall"];
const S = [1200, 1200, "square"];
const PO = [800, 1200, "tall"];

const slots = {
  "poster-the-last-monsoon": [PO, "man rain umbrella"],
  "backdrop-the-last-monsoon": [L, "misty mountain village"],
  "poster-kathmandu-nights": [PO, "neon street night"],
  "backdrop-kathmandu-nights": [L, "kathmandu street night"],
  "poster-himal": [PO, "mountaineer snow"],
  "backdrop-himal": [L, "himalaya mountains"],
  "poster-second-chance": [PO, "boxer"],
  "backdrop-second-chance": [L, "boxing ring"],
  "poster-paper-boats": [PO, "marigold flowers"],
  "backdrop-paper-boats": [L, "colorful festival lights"],
  "poster-echoes": [PO, "temple river sunrise"],
  "backdrop-echoes": [L, "river sunrise mist"],
  "poster-city-lights": [PO, "old cinema"],
  "backdrop-city-lights": [L, "movie theater seats"],
  "poster-the-quiet-river": [PO, "foggy river"],
  "backdrop-the-quiet-river": [L, "river fog boat"],
  "poster-red-dust": [PO, "desert dust sunset"],
  "backdrop-red-dust": [L, "dusty road sunset"],
  "still-01": [W, "rain street night"],
  "still-02": [W, "kathmandu city view"],
  "still-03": [W, "boxing match"],
  "still-04": [W, "dark office desk lamp"],
  "still-06": [W, "mountain road jeep"],
  "still-07": [W, "climber snow"],
  "still-08": [W, "window light dark room"],
  "still-09": [W, "lanterns festival night"],
  "bts-01": [T, "film camera crew"],
  "bts-02": [T, "makeup artist"],
  "bts-03": [T, "theatre rehearsal"],
  "bts-04": [T, "film set lights"],
  "event-01": [S, "red carpet"],
  "event-02": [S, "award trophy"],
  "event-03": [S, "concert crowd lights"],
  "brand-02": [P, "wristwatch"],
  "brand-03": [P, "trail running mountain"],
};

const ALT = {
  "backdrop-the-last-monsoon": "misty hills|fog mountains|rainy mountains",
  "poster-kathmandu-nights": "man city night|night street rain|man silhouette night",
  "backdrop-kathmandu-nights": "night alley|city street night|old town night",
  "backdrop-second-chance": "boxing gloves|gym|punching bag",
  "poster-second-chance": "boxing gloves|athlete man|punching bag",
  "poster-paper-boats": "wedding couple|couple love|wedding",
  "backdrop-paper-boats": "string lights|wedding decoration|festival",
  "poster-echoes": "man river|sunrise silhouette|temple",
  "backdrop-echoes": "river sunrise|misty river|lake sunrise",
  "poster-city-lights": "cinema|projector|film reel",
  "backdrop-city-lights": "cinema|theater|auditorium",
  "poster-the-quiet-river": "river forest|lonely man nature|misty forest",
  "poster-red-dust": "desert man|sunset silhouette man|dust",
  "backdrop-red-dust": "desert road|sunset road|dusty landscape",
  "bts-01": "film camera|movie camera|camera operator",
  "bts-02": "makeup brushes|mirror lights|backstage",
  "bts-03": "script|stage theatre|actor",
  "bts-04": "studio lights|film set|spotlight",
  "event-01": "premiere|photographers|red carpet event",
  "event-02": "trophy|award|stage spotlight",
  "event-03": "concert crowd|crowd|audience",
  "brand-02": "watch wrist|man watch|wristwatch",
  "brand-03": "runner mountain|running|trail runner"
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const only = process.argv.slice(2);
const used = new Set(Object.values(credits).map((c) => c.id));

for (const [name, [[w, h, aspect], q0]] of Object.entries(slots)) {
  if (only.length ? !only.includes(name) : existsSync(join(dir, `${name}.jpg`))) continue;
  for (const q of [q0, ...(ALT[name]?.split("|") ?? [])]) {
  if (existsSync(join(dir, `${name}.jpg`)) && !only.length) break;
  const api =
    `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&license=cc0,pdm&category=photograph` +
    `&aspect_ratio=${aspect}&mature=false&page_size=20`;
  try {
    const res = await fetch(api, { headers: { "User-Agent": "portfolio-placeholder-script/1.0" } });
    if (!res.ok) throw new Error(`Openverse ${res.status}`);
    const { results = [] } = await res.json();
    let saved = false;
    for (const r of results) {
      if (used.has(r.id)) continue;
      try {
        const img = await fetch(r.url, { headers: { "User-Agent": "portfolio-placeholder-script/1.0" } });
        if (!img.ok) continue;
        const buf = Buffer.from(await img.arrayBuffer());
        const meta = await sharp(buf).metadata();
        if (!meta.width || meta.width < w * 0.6) continue; // too small
        await sharp(buf).rotate().resize(w, h, { fit: "cover", position: "attention" }).jpeg({ quality: 84, mozjpeg: true }).toFile(join(dir, `${name}.jpg`));
        used.add(r.id);
        credits[name] = { id: r.id, title: r.title, creator: r.creator, license: r.license, source: r.foreign_landing_url ?? r.url };
        console.log(`ok    ${name}  <- ${r.license} "${(r.title ?? "").slice(0, 50)}"`);
        saved = true;
        break;
      } catch {
        /* try next result */
      }
    }
    if (!saved) console.log(`none  ${name} (no usable result for "${q}")`);
    if (saved) { writeFileSync(creditsFile, JSON.stringify(credits, null, 2)); await sleep(800); break; }
  } catch (e) {
    console.log(`FAIL  ${name}: ${e.message}`);
  }
  writeFileSync(creditsFile, JSON.stringify(credits, null, 2));
  await sleep(1000);
}
}
console.log("Done.");
