/**
 * Generates photorealistic TEMPORARY stand-in images for the demo into /public/images (as .jpg).
 *
 * Providers (set one in .env.local or the shell):
 *   GEMINI_API_KEY        Google AI Studio key (best quality), optional GEMINI_IMAGE_MODEL
 *   (IMAGE_PROVIDER=gemini|pollinations picks one when both are set)
 *   POLLINATIONS_TOKEN    key from https://enter.pollinations.ai (sk_..., Flux, no watermark); optional POLLINATIONS_MODEL
 *
 * Run:   node scripts/generate-photos.mjs            (skips files that already exist)
 *        node scripts/generate-photos.mjs --force    (regenerate everything)
 *        node scripts/generate-photos.mjs hero poster-himal   (only these)
 *
 * NOTE: prompts describe a generic actor on purpose. They never name a real person.
 * These are AI-generated mock-ups for pitching only; replace them with real photography.
 */
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "public", "images");
mkdirSync(outDir, { recursive: true });

// Load .env.local if present (simple parser, no dependency)
for (const f of [".env.local", ".env"]) {
  const p = join(root, f);
  if (!existsSync(p)) continue;
  for (const line of readFileSync(p, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const POLL = process.env.POLLINATIONS_TOKEN;
// IMAGE_PROVIDER=gemini|pollinations forces a provider; otherwise Pollinations wins when its token is set.
const provider = process.env.IMAGE_PROVIDER ?? (POLL ? "pollinations" : "gemini");
const GEMINI = provider === "gemini" ? process.env.GEMINI_API_KEY : undefined;
if (!GEMINI && !POLL) {
  console.error("Set GEMINI_API_KEY or POLLINATIONS_TOKEN (see header of this file).");
  process.exit(1);
}

const ACTOR =
  "a handsome Nepali man in his late twenties, short dark textured hair swept back, light stubble, strong jawline, expressive dark eyes";
const STYLE =
  "photorealistic, cinematic, shot on ARRI Alexa with anamorphic lens, shallow depth of field, natural skin texture, subtle film grain, rich colour grading, high detail. No text, no letters, no logos, no watermark, no borders";

const L = { w: 1920, h: 1080 }; // landscape
const W = { w: 1600, h: 900 }; // still
const P = { w: 1200, h: 1500 }; // portrait 4:5
const T = { w: 1200, h: 1600 }; // tall 3:4
const S = { w: 1200, h: 1200 }; // square
const POSTER = { w: 800, h: 1200 }; // 2:3

const films = {
  "the-last-monsoon": ["standing in heavy monsoon rain in a misty Himalayan hill town, soaked white shirt, melancholic romantic drama, teal and slate blue tones", "a misty Himalayan hill town in monsoon rain at dusk, terraced houses, a dam lake in the valley, teal tones"],
  "kathmandu-nights": ["as a police inspector in a dark leather jacket in a narrow neon-lit Kathmandu alley at night, wet street reflections, crime thriller, magenta and cyan light", "a narrow neon-lit Kathmandu alley at night with wet cobblestones, old brick buildings, cyan and magenta signs, thriller mood"],
  himal: ["as a mountain guide in red winter expedition gear on a snowy Himalayan ridge, wind and blowing snow, determined look, epic adventure", "a vast snowy Himalayan ridge with towering peaks and a storm rolling in, tiny climbers in the distance, epic scale"],
  "second-chance": ["as a boxer with taped hands in a gritty dim boxing gym, sweat, red and orange practical light, fierce focus, sports drama", "an empty gritty boxing ring under a single hanging lamp, dust in the light, red and orange tones"],
  "paper-boats": ["smiling warmly in a sunny courtyard decorated with marigold garlands for a Nepali wedding, pastel colours, romantic comedy", "a colourful Nepali courtyard decorated with marigold garlands and string lights for a wedding, warm afternoon light"],
  echoes: ["at dawn on a river bank beside ancient temple steps, golden mist, contemplative, wearing a simple linen kurta", "ancient temple steps on a river bank at dawn with golden mist and soft sun rays"],
  "city-lights": ["inside an old single-screen cinema hall, projector light beam behind him, nostalgic family drama, warm amber tones", "an empty vintage single-screen cinema hall with red velvet seats and a projector light beam through dust"],
  "the-quiet-river": ["as a village schoolteacher in a wool sweater standing by a quiet green river in morning fog, mysterious drama, muted green tones", "a quiet green river winding through a foggy Nepali village at early morning, a small wooden boat"],
  "red-dust": ["in a dusty border town at sunset with red dust in the air, rugged jacket, intense stare, action thriller", "a dusty border town street at sunset, red dust in the air, trucks and old shopfronts, harsh backlight"],
};

const jobs = [
  ["hero", L, `${ACTOR}, moody cinematic portrait, positioned on the right third of the frame looking off into the distance, warm amber rim light, dark smoky background, large empty dark negative space on the left side of the frame`],
  ["portrait", P, `${ACTOR}, editorial studio portrait, black turtleneck, soft golden key light from the side, deep dark background, calm intense expression looking at camera`],
  ["about", P, `${ACTOR}, candid behind-the-scenes photo on a film set, sitting in a canvas director's chair reading a script, warm practical lights and film crew blurred in background`],
  ...Object.entries(films).flatMap(([slug, [scene, wide]]) => [
    [`poster-${slug}`, POSTER, `vertical movie poster key art, ${ACTOR} ${scene}, dramatic composition with space at the bottom, poster photography`],
    [`backdrop-${slug}`, L, `wide cinematic establishing shot, ${wide}`],
  ]),
  ["still-01", W, `film still, ${ACTOR} in the rain under a street lamp, looking at someone off-screen, emotional romantic scene, blue night tones`],
  ["still-02", W, `film still, ${ACTOR} sitting on a rooftop in Kathmandu at golden hour overlooking the city, reflective mood`],
  ["still-03", W, `film still, ${ACTOR} as a boxer in the ring mid-fight, sweat flying, dramatic overhead spotlight`],
  ["still-04", W, `film still, ${ACTOR} as a detective examining evidence on a wall in a dim police office, cigarette smoke, green-grey tones`],
  ["still-05", W, `film still, ${ACTOR} laughing with friends at a busy roadside tea stall, warm daylight, lively street`],
  ["still-06", W, `film still, ${ACTOR} driving an old jeep on a mountain road, side profile, dust and sunlight`],
  ["still-07", W, `film still, ${ACTOR} climbing in a snowstorm with ropes and ice axe, survival scene, cold blue tones`],
  ["still-08", W, `film still, ${ACTOR} sitting alone in a dark room lit by a single window, tear on his face, intimate drama`],
  ["still-09", W, `film still, ${ACTOR} walking through a crowded festival with colours and lanterns at night, bokeh lights`],
  ["headshot-01", P, `${ACTOR}, professional actor headshot, plain white shirt, clean light grey background, soft natural light, slight smile`],
  ["headshot-02", P, `${ACTOR}, fashion editorial portrait, tailored charcoal suit, moody studio light, confident gaze`],
  ["headshot-03", P, `${ACTOR}, commercial headshot, bright genuine smile, casual navy t-shirt, warm natural window light`],
  ["headshot-04", P, `${ACTOR}, theatrical character headshot, leather jacket, hard side light, serious intense expression`],
  ["headshot-05", P, `${ACTOR}, black and white fine-art portrait, profile view, dramatic chiaroscuro lighting, monochrome`],
  ["bts-01", T, `behind the scenes on a mountain film location, ${ACTOR} in costume talking with a director beside a cinema camera on a tripod, candid`],
  ["bts-02", T, `behind the scenes, ${ACTOR} in a makeup chair being prepared by a makeup artist, mirror bulbs, candid backstage moment`],
  ["bts-03", T, `behind the scenes, ${ACTOR} rehearsing lines with a script in hand in a rehearsal room, candid documentary photo`],
  ["bts-04", T, `behind the scenes night shoot on a city street, ${ACTOR} standing under large film lights with crew and cables around, candid`],
  ["event-01", S, `${ACTOR} in a black tuxedo on the red carpet at a film premiere, photographers' camera flashes, glamorous`],
  ["event-02", S, `${ACTOR} on stage at an awards night holding a golden trophy and smiling, spotlight, audience bokeh`],
  ["event-03", S, `${ACTOR} at a fan meet event smiling and signing autographs, happy crowd, warm lights`],
  ["brand-01", P, `luxury menswear fashion campaign photo, ${ACTOR} in a camel overcoat walking through an old Kathmandu street, editorial, warm tones`],
  ["brand-02", P, `luxury watch advertising campaign photo, ${ACTOR} adjusting a steel wristwatch on his wrist, dark elegant studio, gold accents`],
  ["brand-03", P, `sports drink advertising campaign photo, ${ACTOR} running on a mountain trail at sunrise in athletic wear, energetic, vibrant`],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function aspect({ w, h }) {
  const r = w / h;
  const options = { "16:9": 16 / 9, "4:5": 0.8, "3:4": 0.75, "2:3": 2 / 3, "1:1": 1 };
  return Object.entries(options).sort((a, b) => Math.abs(a[1] - r) - Math.abs(b[1] - r))[0][0];
}

async function viaGemini(prompt, size) {
  const model = process.env.GEMINI_IMAGE_MODEL ?? "gemini-2.5-flash-image";
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": GEMINI },
    body: JSON.stringify({
      contents: [{ parts: [{ text: `${prompt}. ${STYLE}` }] }],
      generationConfig: { responseModalities: ["IMAGE"], imageConfig: { aspectRatio: aspect(size) } },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const json = await res.json();
  const part = json.candidates?.[0]?.content?.parts?.find((p) => p.inlineData);
  if (!part) throw new Error("Gemini returned no image");
  return Buffer.from(part.inlineData.data, "base64");
}

/** Flux models require dimensions in multiples of 32. */
const r32 = (n) => Math.max(32, Math.round(n / 32) * 32);

async function viaPollinations(prompt, size, seed) {
  const model = process.env.POLLINATIONS_MODEL ?? "flux";
  const scale = Math.min(1, 1440 / Math.max(size.w, size.h));
  const url =
    `https://gen.pollinations.ai/image/${encodeURIComponent(`${prompt}. ${STYLE}`)}` +
    `?model=${encodeURIComponent(model)}&width=${r32(size.w * scale)}&height=${r32(size.h * scale)}&seed=${seed}&nologo=true`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${POLL}` } });
  if (!res.ok) throw new Error(`Pollinations ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return Buffer.from(await res.arrayBuffer());
}

const args = process.argv.slice(2);
const force = args.includes("--force");
const only = args.filter((a) => !a.startsWith("--"));
const todo = jobs.filter(([name]) => (only.length ? only.includes(name) : true));

let done = 0;
for (const [i, [name, size, prompt]] of todo.entries()) {
  const file = join(outDir, `${name}.jpg`);
  if (existsSync(file) && !force) {
    console.log(`skip  ${name}`);
    continue;
  }
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const raw = GEMINI ? await viaGemini(prompt, size) : await viaPollinations(prompt, size, 1000 + i);
      await sharp(raw).resize(size.w, size.h, { fit: "cover", position: "attention" }).jpeg({ quality: 84, mozjpeg: true }).toFile(file);
      console.log(`ok    ${name} (${++done}/${todo.length})`);
      break;
    } catch (e) {
      console.warn(`retry ${name} #${attempt}: ${e.message}`);
      if (attempt === 3) console.error(`FAIL  ${name}`);
      await sleep(4000 * attempt);
    }
  }
  await sleep(GEMINI ? 1500 : 3000);
}
console.log("Done.");
