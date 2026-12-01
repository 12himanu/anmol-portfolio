/**
 * Downloads free footage (CC0 / public domain / CC BY) from Wikimedia Commons into assets-src/video/.
 * These raw clips are turned into small web-ready loops and trailers by scripts/build-videos.mjs.
 * Sources and licences are written to public/video/CREDITS.json.
 *
 * Run: node scripts/fetch-free-videos.mjs
 */
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "assets-src", "video");
const pubDir = join(root, "public", "video");
mkdirSync(outDir, { recursive: true });
mkdirSync(pubDir, { recursive: true });

// local name -> Commons file title
export const CLIPS = {
  rain: "Raindrops against the window in the night city, Las Palmas.webm",
  monsoon: "Timelapse 2025 Kinnaur Monsoon.webm",
  clouds: "Time Lapse Clouds above Steens Mountain (36203941112).webm",
  peak: "Lenticular cloud over Longs Peak, Colorado (time lapse).ogv",
  himalaya: "Beautiful footage of the Himalayas.webm",
  candle: "Corona.Candle.webm",
  river: "Misty river 47 seconds.webm",
  lake: "Morning Fog on Lake BRoll 10s.webm",
  traffic: "92A Kaisermühlen-VIC.webm",
  leh: "A Short Video of Leh City from Tsemo Hill.webm",
};

const UA = { "User-Agent": "portfolio-demo/1.0 (static site demo)" };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const titles = Object.values(CLIPS).map((t) => "File:" + t).join("|");
const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(titles)}&prop=imageinfo&iiprop=url|size|extmetadata&iiextmetadatafilter=LicenseShortName|Artist`;
const info = await (await fetch(api, { headers: UA })).json();
const byTitle = {};
for (const p of Object.values(info.query.pages)) if (p.imageinfo) byTitle[p.title.slice(5)] = { ...p.imageinfo[0], page: p.title };
// The API normalises titles (e.g. "+" stays, "_" -> " "); match loosely.
const find = (t) => byTitle[t] ?? Object.entries(byTitle).find(([k]) => k.replace(/_/g, " ") === t.replace(/_/g, " "))?.[1];

const credits = {};
for (const [name, title] of Object.entries(CLIPS)) {
  const i = find(title);
  if (!i) { console.warn("not found:", title); continue; }
  const ext = title.endsWith(".ogv") ? "ogv" : "webm";
  const dest = join(outDir, `${name}.${ext}`);
  credits[name] = {
    title,
    page: i.descriptionurl,
    license: i.extmetadata?.LicenseShortName?.value,
    author: i.extmetadata?.Artist?.value?.replace(/<[^>]+>/g, "").trim(),
  };
  if (existsSync(dest) || existsSync(dest.replace(/.ogv$/, ".webm"))) { console.log("✓ have", name); continue; }
  // Prefer the 720p transcode (much smaller) and fall back to the original file.
  const src = i.url.split("?")[0];
  const tx = src.replace("/commons/", "/commons/transcoded/") + "/" + src.split("/").pop() + ".720p.vp9.webm";
  const urls = i.size > 25e6 ? [tx, src] : [src];
  for (let k = 0; k < urls.length; k++) {
    const url = urls[k];
    let res;
    for (let attempt = 0; attempt < 4; attempt++) {
      res = await fetch(url, { headers: UA });
      if (res.status !== 429) break;
      await sleep(15000 * (attempt + 1)); // rate limited: back off
    }
    if (!res.ok) { console.warn(`  ${res.status} ${url}`); continue; }
    writeFileSync(url === tx ? dest.replace(/\.ogv$/, ".webm") : dest, Buffer.from(await res.arrayBuffer()));
    console.log("↓", name, url === tx ? "(720p)" : "(original)");
    break;
  }
  await sleep(5000);
}
writeFileSync(join(pubDir, "CREDITS.json"), JSON.stringify(credits, null, 2));
console.log("credits written");
