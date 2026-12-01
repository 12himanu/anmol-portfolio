/**
 * Builds the TEMPORARY demo videos in public/video/ with ffmpeg:
 *   hero.mp4 / hero-mobile.mp4   muted background loop for the home hero
 *   showreel.mp4 (+ -preview)    the showreel and its inline muted preview loop
 *   trailer-<slug>.mp4           a teaser per project, plus preview-<slug>.mp4 hover loops
 *   film-<id>.mp4                brand films / behind the scenes
 *
 * Ingredients: free footage in assets-src/video (scripts/fetch-free-videos.mjs) plus slow "Ken Burns"
 * camera moves over the stills in public/images, cut together with colour grading, cross-dissolves and title cards.
 * Replace with the actor's real reel and trailers when available.
 *
 * Run: node scripts/build-videos.mjs            (skip outputs that already exist)
 *      node scripts/build-videos.mjs --force    (rebuild everything)
 *      node scripts/build-videos.mjs trailer-himal hero   (rebuild named outputs)
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const SRC = join(root, "assets-src", "video");
const IMG = join(root, "public", "images");
const OUT = join(root, "public", "video");
const TMP = join(root, "assets-src", "video", ".tmp");
mkdirSync(OUT, { recursive: true });
mkdirSync(TMP, { recursive: true });

const args = process.argv.slice(2);
const FORCE = args.includes("--force");
const ONLY = args.filter((a) => !a.startsWith("--"));

const W = 1280, H = 720, FPS = 24, XF = 0.7; // crossfade length (s)
const SERIF = "C\\:/Windows/Fonts/georgia.ttf";
const SERIF_I = "C\\:/Windows/Fonts/georgiai.ttf";
const SANS = "C\\:/Windows/Fonts/segoeui.ttf";
const GOLD = "0xc9a24a", PAPER = "0xefe8dc";

// Shared "film" grade: lifted contrast, muted colour, warm highlights, cool shadows, soft vignette
const GRADE = "eq=contrast=1.08:saturation=0.82:gamma=0.96,colorbalance=rs=-0.03:bs=0.05:rh=0.05:bh=-0.04,vignette=PI/4.5";

// If a clip failed to download, fall back to one that exists.
const FALLBACK = { traffic: "rain", river: "peak", lake: "clouds", himalaya: "peak", leh: "clouds" };
const clipFile = (name) => {
  for (const n of [name, FALLBACK[name]]) {
    if (!n) continue;
    for (const ext of ["webm", "ogv", "mp4"]) {
      const f = join(SRC, `${n}.${ext}`);
      if (existsSync(f)) return f;
    }
  }
  throw new Error(`missing clip: ${name}`);
};

const run = (a) => execFileSync("ffmpeg", ["-v", "error", "-y", ...a], { stdio: "inherit" });
const esc = (s) => s.replace(/\\/g, "\\\\").replace(/:/g, "\\:").replace(/'/g, "\u2019").replace(/,/g, "\\,");
const fadeAlpha = (d, f = 0.45) => `'if(lt(t,${f}),t/${f},if(gt(t,${d - f}),(${d}-t)/${f},1))'`;
const INTER = ["-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p", "-r", String(FPS), "-an"];

let segN = 0;
const seg = () => join(TMP, `s${segN++}.mp4`);

/** Overlay text: a centred line (serif italic) used as a trailer intertitle / lower third */
const captionFilter = (text, d, pos = "center") =>
  text
    ? `,drawtext=fontfile='${SERIF_I}':text='${esc(text)}':fontsize=46:fontcolor=${PAPER}:alpha=${fadeAlpha(d, 0.6)}:x=(w-text_w)/2:y=${pos === "low" ? "h-text_h-90" : "(h-text_h)/2"}:shadowcolor=black@0.6:shadowx=0:shadowy=2`
    : "";

/** Real footage segment */
function clip(name, ss, d, caption, pos) {
  const out = seg();
  run(["-ss", String(ss), "-t", String(d), "-i", clipFile(name),
    "-vf", `scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},fps=${FPS},${GRADE}${captionFilter(caption, d, pos)},setsar=1`,
    ...INTER, out]);
  return { file: out, d };
}

/**
 * Ken Burns move over a still. fx/fy = focus point for the 16:9 crop (0..1),
 * z = [startZoom, endZoom], px = [startPanX, endPanX] (0..1 across the free space).
 */
function still(image, d, { fx = 0.5, fy = 0.3, z = [1, 1.1], px = [0.5, 0.5], py = [0.5, 0.5], caption, pos } = {}) {
  const out = seg();
  const n = Math.round(d * FPS);
  const k = `on/${n - 1}`;
  const zoom = `${z[0]}+(${z[1] - z[0]})*${k}`;
  const x = `(iw-iw/zoom)*(${px[0]}+(${px[1] - px[0]})*${k})`;
  const y = `(ih-ih/zoom)*(${py[0]}+(${py[1] - py[0]})*${k})`;
  run(["-i", join(IMG, `${image}.jpg`),
    "-vf",
    `crop='min(iw,ih*16/9)':'min(ih,iw*9/16)':'(iw-ow)*${fx}':'(ih-oh)*${fy}',scale=3840:2160,` +
      `zoompan=z='${zoom}':x='${x}':y='${y}':d=${n}:s=${W}x${H}:fps=${FPS},${GRADE}${captionFilter(caption, d, pos)},setsar=1`,
    "-frames:v", String(n), ...INTER, out]);
  return { file: out, d };
}

/** Title card on black: small gold line, big serif title, small line below */
function card(d, { over = "", title = "", under = "", size = 84 } = {}) {
  const out = seg();
  const a = fadeAlpha(d);
  const parts = [];
  if (over) parts.push(`drawtext=fontfile='${SANS}':text='${esc(over)}':fontsize=20:fontcolor=${GOLD}:alpha=${a}:x=(w-text_w)/2:y=h/2-${size * 0.5 + 56}`);
  if (title) parts.push(`drawtext=fontfile='${SERIF}':text='${esc(title)}':fontsize=${size}:fontcolor=${PAPER}:alpha=${a}:x=(w-text_w)/2:y=(h-text_h)/2`);
  if (under) parts.push(`drawtext=fontfile='${SANS}':text='${esc(under)}':fontsize=20:fontcolor=${PAPER}@0.7:alpha=${a}:x=(w-text_w)/2:y=h/2+${size * 0.5 + 34}`);
  run(["-f", "lavfi", "-i", `color=c=0x0b0a09:s=${W}x${H}:d=${d}:r=${FPS}`, "-vf", (parts.join(",") || "null") + ",setsar=1", ...INTER, out]);
  return { file: out, d };
}

/** Join segments with cross-dissolves and encode the final web file */
function assemble(name, segs, { crf = 26, size, fadeIn = true, fadeOut = true, crop } = {}) {
  const out = join(OUT, `${name}.mp4`);
  const inputs = segs.flatMap((s) => ["-i", s.file]);
  const f = [];
  let last = "[0:v]", t = segs[0].d;
  for (let i = 1; i < segs.length; i++) {
    const lab = `[x${i}]`;
    f.push(`${last}[${i}:v]xfade=transition=fade:duration=${XF}:offset=${(t - XF).toFixed(3)}${lab}`);
    last = lab;
    t += segs[i].d - XF;
  }
  const post = [];
  if (fadeIn) post.push("fade=t=in:st=0:d=0.6");
  if (fadeOut) post.push(`fade=t=out:st=${(t - 0.6).toFixed(2)}:d=0.6`);
  if (crop) post.push(crop);
  if (size) post.push(`scale=${size}`);
  post.push("format=yuv420p");
  f.push(`${last}${post.join(",")}[v]`);
  run([...inputs, "-filter_complex", f.join(";"), "-map", "[v]",
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-profile:v", "high", "-pix_fmt", "yuv420p",
    "-movflags", "+faststart", "-an", out]);
  console.log(`✓ ${name}.mp4  ${t.toFixed(1)}s`);
  return { out, duration: t };
}

/** Short hover/inline loop cut from a finished video */
function excerpt(from, name, ss, d, size = "640:360", crf = 30) {
  run(["-ss", String(ss), "-t", String(d), "-i", join(OUT, `${from}.mp4`),
    "-vf", `scale=${size},fade=t=in:st=0:d=0.3,fade=t=out:st=${d - 0.3}:d=0.3`,
    "-c:v", "libx264", "-preset", "slow", "-crf", String(crf), "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an",
    join(OUT, `${name}.mp4`)]);
  console.log(`✓ ${name}.mp4  ${d}s`);
}

const want = (name) => (ONLY.length ? ONLY.includes(name) : FORCE || !existsSync(join(OUT, `${name}.mp4`)));

// ───────────────────────── Recipes ─────────────────────────

if (want("hero") || want("hero-mobile")) {
  const s = [
    still("hero", 4.5, { fx: 0.5, fy: 0.5, z: [1.0, 1.1], px: [0.6, 0.65] }),
    clip("rain", 3, 3.5),
    still("portrait", 3.8, { fy: 0.28, z: [1.12, 1.02] }),
    clip("monsoon", 6, 3.5),
    still("headshot-02", 3.8, { fy: 0.25, z: [1.0, 1.1], px: [0.4, 0.6] }),
    clip("himalaya", 36, 3.5),
    still("brand-01", 3.8, { fy: 0.2, z: [1.05, 1.15] }),
  ];
  assemble("hero", s, { crf: 30 });
  // Portrait version for phones: centre crop, 540x960, only ~1/3 of the pixels
  assemble("hero-mobile", s, { crf: 30, crop: `crop=ih*9/16:ih:(iw-ow)*0.6:0`, size: "540:960" });
}

if (want("showreel")) {
  assemble("showreel", [
    card(3.2, { over: "S H O W R E E L   2 0 2 6", title: "Anmol KC", under: "ACTOR  ·  KATHMANDU" , size: 96 }),
    still("hero", 3.4, { fy: 0.5, z: [1.0, 1.08], px: [0.55, 0.65] }),
    clip("rain", 2, 3),
    still("headshot-04", 3, { fy: 0.25, z: [1.1, 1.0] }),
    still("still-01", 3, { fy: 0.5, z: [1.0, 1.12] }),
    clip("monsoon", 2, 3.2),
    still("about", 3.2, { fy: 0.3, z: [1.0, 1.1], px: [0.3, 0.6] }),
    still("still-07", 3, { fy: 0.5, z: [1.12, 1.0] }),
    clip("himalaya", 70, 3),
    still("headshot-02", 3, { fy: 0.25, z: [1.0, 1.1] }),
    still("still-03", 3, { fy: 0.5, z: [1.0, 1.1], px: [0.2, 0.7] }),
    clip("candle", 5, 3),
    still("still-05", 3.2, { fy: 0.4, z: [1.0, 1.08], px: [0.7, 0.5] }),
    clip("clouds", 8, 3),
    still("headshot-05", 3, { fy: 0.3, z: [1.1, 1.0] }),
    still("still-09", 3, { fy: 0.4, z: [1.0, 1.12] }),
    clip("leh", 3, 3),
    still("portrait", 3.4, { fy: 0.28, z: [1.0, 1.1] }),
    card(3.6, { over: "REPRESENTED BY", title: "Talent Management Team", under: "MANAGEMENT@EXAMPLE.COM", size: 54 }),
  ], { crf: 25 });
  excerpt("showreel", "showreel-preview", 4.5, 9, "960:540", 29);
}

const trailers = {
  "the-last-monsoon": { title: "The Last Monsoon", status: "IN CINEMAS", lines: ["Some promises", "outlast the rain"],
    a: ["monsoon", 3], b: ["rain", 6], s1: ["still-01", { fy: 0.5 }], s2: ["headshot-04", { fy: 0.25 }] },
  "kathmandu-nights": { title: "Kathmandu Nights", status: "NOW STREAMING", lines: ["The city keeps its secrets", "He will find them"],
    a: ["rain", 2], b: ["traffic", 4], s1: ["headshot-02", { fy: 0.25 }], s2: ["still-04", { fy: 0.5 }] },
  himal: { title: "Himal", status: "IN CINEMAS", lines: ["At four thousand metres", "the mountain decides"],
    a: ["himalaya", 35], b: ["clouds", 10], s1: ["still-07", { fy: 0.5 }], s2: ["headshot-01", { fy: 0.25 }] },
  "second-chance": { title: "Second Chance", status: "IN CINEMAS", lines: ["Banned from the ring", "One last fight"],
    a: ["candle", 4], b: ["rain", 10], s1: ["still-03", { fy: 0.5 }], s2: ["headshot-04", { fy: 0.25 }] },
  "paper-boats": { title: "Paper Boats", status: "NOW STREAMING", lines: ["They swore never to fall in love", "Then came the wedding"],
    a: ["lake", 1], b: ["clouds", 3], s1: ["still-05", { fy: 0.4 }], s2: ["headshot-03", { fy: 0.25 }] },
  echoes: { title: "Echoes", status: "MUSIC VIDEO", lines: ["Memory is a river", ""],
    a: ["river", 3], b: ["candle", 5], s1: ["still-09", { fy: 0.4 }], s2: ["headshot-05", { fy: 0.3 }] },
  "city-lights": { title: "City Lights", status: "TELEVISION", lines: ["Three brothers", "One last picture show"],
    a: ["traffic", 8], b: ["candle", 6], s1: ["still-08", { fy: 0.5 }], s2: ["about", { fy: 0.3 }] },
  "the-quiet-river": { title: "The Quiet River", status: "COMING APRIL 2027", lines: ["A quiet village", "A stranger arrives"],
    a: ["river", 12], b: ["lake", 2], s1: ["still-06", { fy: 0.5 }], s2: ["portrait", { fy: 0.28 }] },
  "red-dust": { title: "Red Dust", status: "COMING SEPTEMBER 2027", lines: ["Loyalty has a price", "Blood is thicker than dust"],
    a: ["leh", 5], b: ["clouds", 14], s1: ["still-06", { fy: 0.5, px: [0.8, 0.4] }], s2: ["headshot-02", { fy: 0.25 }] },
};

for (const [slug, t] of Object.entries(trailers)) {
  const name = `trailer-${slug}`;
  // Caption-free ambient loop (project page background) and the small hover preview cut from it
  if (want(`loop-${slug}`) || want(`preview-${slug}`)) {
    assemble(`loop-${slug}`, [
      clip(t.a[0], t.a[1], 3.6),
      still(t.s1[0], 3.2, { z: [1.0, 1.1], ...t.s1[1] }),
      clip(t.b[0], t.b[1], 3.4),
      still(t.s2[0], 3.2, { z: [1.1, 1.0], ...t.s2[1] }),
    ], { crf: 30 });
    excerpt(`loop-${slug}`, `preview-${slug}`, 0.4, 5.6);
  }
  if (want(name)) {
    assemble(name, [
      card(2.4, { over: "A N M O L   K C", size: 0 }),
      clip(t.a[0], t.a[1], 3.6, t.lines[0], "low"),
      still(t.s1[0], 3.2, { z: [1.0, 1.1], ...t.s1[1] }),
      clip(t.b[0], t.b[1], 3.4, t.lines[1], "low"),
      still(t.s2[0], 3.2, { z: [1.1, 1.0], ...t.s2[1] }),
      card(3.4, { over: "A N M O L   K C", title: t.title, under: t.status }),
    ], { crf: 27 });
  }
}

const films = {
  nordline: () => [
    card(2.4, { over: "N O R D L I N E", title: "Made for the Journey", size: 60 }),
    still("brand-01", 3.6, { fy: 0.2, z: [1.0, 1.12] }),
    clip("traffic", 3, 3.2),
    still("headshot-04", 3.2, { fy: 0.25, z: [1.1, 1.0] }),
    card(2.6, { over: "THE WINTER EDIT", title: "Nordline", size: 72 }),
  ],
  "peak-energy": () => [
    card(2.4, { over: "P E A K   E N E R G Y", title: "Rise Higher", size: 64 }),
    clip("peak", 6, 3),
    still("still-07", 3.2, { fy: 0.5, z: [1.0, 1.15] }),
    still("brand-03", 3.2, { fy: 0.4, z: [1.12, 1.0] }),
    card(2.6, { over: "ANMOL KC FOR", title: "Peak Energy", size: 72 }),
  ],
  "behind-the-scenes": () => [
    card(2.4, { over: "BEHIND THE SCENES", title: "On set", size: 72 }),
    still("about", 3.4, { fy: 0.3, z: [1.0, 1.1], px: [0.2, 0.6], caption: "Day 12, Kathmandu", pos: "low" }),
    still("still-04", 3, { fy: 0.5, z: [1.1, 1.0] }),
    still("headshot-03", 3, { fy: 0.25, z: [1.0, 1.1], caption: "Between takes", pos: "low" }),
    clip("candle", 6, 3),
  ],
};
for (const [id, segs] of Object.entries(films)) {
  const name = `film-${id}`;
  if (want(name)) assemble(name, segs(), { crf: 27 });
  if (want(`preview-film-${id}`) || want(name)) excerpt(name, `preview-film-${id}`, 2.4, 5.6);
}

rmSync(TMP, { recursive: true, force: true });
console.log("done");
