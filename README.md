# Actor Portfolio: Anmol KC

A cinematic, fully responsive portfolio and brand site for an actor.
Built with **Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger + SplitText) · Lenis · Motion**, with a **Payload CMS 3** dashboard at `/admin`.

> ⚠️ **All content is sample data.** Film titles, awards, press, brands and contacts are placeholders written for the demo, and the images are generated placeholder art. Replace everything with verified material from the actor or his m## Run it

```bash
npm install
cp .env.example .env.local   # set PAYLOAD_SECRET (and SEED_ADMIN_* for a first admin account)
npm run migrate              # create / update the database tables
npm run seed                 # optional: import the demo content and media
npm run dev                  # site: http://localhost:3000 · dashboard: http://localhost:3000/admin
npm run build && npm start   # production
```

After changing a collection or global in `src/payload/`: `npm run generate:types`, `npm run generate:importmap` (if admin components changed) and `npm run migrate:create -- <name>`, then commit the new file in `src/migrations/`.

## Editing content (dashboard)

Everything on the site is edited at `/admin`. Saving re-renders the affected pages within seconds (`src/payload/hooks/revalidate.ts`); pages stay pre-rendered and fast.

| Dashboard | What it holds |
|---|---|
| **Inbox → Enquiries** | messages from the contact form (status: new / replied / archived, private notes, one-click reply) |
| **Profile** | name, tagline, bio, stats, timeline, skills, contacts, socials, hero video, showreel, quote, press kit |
| **Projects** | filmography (films, series, TV, music videos, upcoming releases), trailers, stills, per-project SEO |
| **Videos / Gallery / Brands / Awards / Press** | the video library, photos, partnerships, awards and coverage |
| **Pages** | the header (eyebrow, heading, intro) and SEO of each page; the order and visibility of home sections |
| **Site settings** | default SEO, Open Graph image, menu, effects (preloader, smooth scroll, cursor, grain, hero video), Web3Forms key, "hide from search engines" |
| **Users** | admins (everything) and editors (content only) |

- Page headings support `*word*` for the gold italic accent, e.g. `Selected *work*`. Empty fields fall back to the defaults in each page file.
- **Video (the site is video-first):** upload MP4s (H.264) to a project's trailer, the profile's hero/showreel, or the Videos collection. Each has slots for the full video, a short muted **preview** (360p, hover) and a background **loop** (720p); the hero also takes a 9:16 **mobile** cut. Or paste a YouTube id (the iframe loads only when played). Keep ambient loops small: 720p, no audio, `crf 28–30`, `-movflags +faststart`.
- **Contact form:** every message is saved in **Inbox → Enquiries** (validated server-side, honeypot, 5 messages per 10 minutes per visitor). Add a free Web3Forms key in Site settings to also get each message by email.
- **Search engines:** the demo seed turns on *Hide the whole site from search engines* (robots.txt disallows everything). Turn it off in Site settings at launch.
- **Temporary demo imagery** (imported by `npm run seed` from `public/images` and `public/video`; all to be replaced with the actor's real material):
  - `scripts/generate-photos.mjs`: AI stand-in photos (Pollinations/Gemini key in `.env.local`). Prompts describe a generic actor, never a real person.
  - `scripts/fetch-free-photos.mjs`: free CC0 / public-domain photos from Openverse. Sources are listed in `public/images/CREDITS.json`.
  - `scripts/fetch-free-videos.mjs` + `scripts/build-videos.mjs`: free footage from Wikimedia Commons (credits in `public/video/CREDITS.json`) cut with Ken Burns moves into the hero loop, showreel, trailers and previews (needs ffmpeg).
  - `scripts/compose-assets.mjs`: builds the film posters, backdrops and brand shots from the images above.

## Structure

```
src/
  app/
    (frontend)/   the website: /, /work, /work/[slug], /videos, /gallery, /about, /press, /contact, 404, OG image
    (payload)/    the dashboard (/admin) and its REST + GraphQL API (/api)
    sitemap.ts, robots.ts
  components/
    layout/       SmoothScroll (Lenis), Preloader, Navbar + mobile menu, Footer, custom Cursor
    sections/     Hero, AboutTeaser, Showreel, SelectedWorks (pinned horizontal scroll), VideoWall, Brands, GalleryPreview,
                  QuoteScrub, Recognition, Upcoming, ContactCTA, WorkGrid, VideoGrid, GalleryGrid, ContactForm
    ui/           SplitHeading, Heading, Reveal, RevealImage, Magnetic, Button, Marquee, Counter, Media, ShowreelModal…
  payload/        CMS collections, globals, access rules, hooks and admin components
  payload.config.ts
  migrations/     database migrations (run automatically on production start)
  seed/           demo content + the import script
  lib/            data.ts (data access layer: CMS → plain types), page.ts (page headers/SEO), seo.ts, gsap.ts
  types/          plain content types used by the UI (components never import CMS types)
```

 future CMS collections)
```

## Video performance

- Posters render first (fast LCP). Ambient videos use `preload="none"` and are fetched only when needed: hero after the intro, sections when they scroll near, hover previews on first hover.
- Videos pause whenever they are off-screen, and only the active preview in the Watch section ever loads.
- Visitors with *reduced motion*, *Data Saver* or a 2G connection get posters only. Phones get a lighter portrait hero cut.
- Full videos load only when the player opens. The custom player supports Space/K, ←/→, M and F, and the hero loop has a pause control.

## Animation & accessibility notes

- The preloader plays once per browser session; route changes use a curtain transition (`app/template.tsx`).
- Custom cursor, magnetic buttons and pinned horizontal scroll are **desktop-only**. Touch devices get native swipe carousels.
- `prefers-reduced-motion` turns off smooth scroll, the preloader, grain and all GSAP effects. Content is shown immediately.
- Without JavaScript, all content is still visible.

## Deploy

Push to GitHub and import the repo on **Vercel**. Set these environment variables:

- `NEXT_PUBLIC_SITE_URL`: the public URL (canonical links, sitemap, Open Graph). Can also be set in Site settings.
- `PAYLOAD_SECRET`: a long random string.
- `DATABASE_URI` + `DATABASE_AUTH_TOKEN`: a **Turso / libSQL** database (`libsql://<db>.turso.io`). Migrations run on start.
- `BLOB_READ_WRITE_TOKEN`: **Vercel Blob** storage for uploads (large videos upload straight from the browser).

Then open `/admin` to create the first admin account (or run `npm run seed` against the production database once).
