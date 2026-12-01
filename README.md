# Actor Portfolio: Anmol KC (Phase 1, static)

A cinematic, fully responsive portfolio and brand site for an actor.
Built with **Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · GSAP (ScrollTrigger + SplitText) · Lenis · Motion**.

> ⚠️ **All content is sample data.** Film titles, awards, press, brands and contacts are placeholders written for the demo, and the images are generated placeholder art. Replace everything with verified material from the actor or his management before going live.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all pages are pre-rendered static HTML)
npm start
```

## Editing content (Phase 1)

All content lives in typed files under `src/content/`:

| File | What it holds |
|---|---|
| `profile.ts` | name, tagline, bio, stats, timeline, skills, contacts, socials, showreel, quote |
| `projects.ts` | filmography (films, series, TV, music videos, upcoming releases) |
| `gallery.ts` | headshots, stills, behind-the-scenes, events |
| `videos.ts` | video library: showreel, trailers, campaign films, BTS (self-hosted MP4 or YouTube id) |
| `brands.ts` | brand partnerships & campaigns |
| `press.ts` | awards and press coverage |

- **Images:** drop real photos into `public/images/` (JPG/WEBP are best) and update the `src` paths. Next.js optimises them automatically.
- **Video (the site is video-first):** drop MP4s (H.264) into `public/video/` with the same names to replace the demo cuts:
  - `hero.mp4` (16:9, ~20s, muted loop) + `hero-mobile.mp4` (9:16 cut for phones)
  - `showreel.mp4` + `showreel-preview.mp4` (short muted loop shown inline)
  - `trailer-<slug>.mp4`, `loop-<slug>.mp4` (720p background loop) and `preview-<slug>.mp4` (360p hover preview)
  - Or use YouTube: set `profile.showreel.youtubeId` / a project's `trailerYoutubeId` (the iframe loads only when played).
  - Keep ambient loops small: 720p, no audio, `crf 28–30`, `-movflags +faststart`.
- **Press kit:** add `public/press-kit.pdf` and set `profile.pressKitUrl = "/press-kit.pdf"`.
- **Contact form:** copy `.env.example` to `.env.local` and add a free Web3Forms key.
- **Temporary demo imagery** (all to be replaced with the actor's real photos):
  - `scripts/generate-photos.mjs`: AI stand-in photos (Pollinations/Gemini key in `.env.local`). Prompts describe a generic actor, never a real person.
  - `scripts/fetch-free-photos.mjs`: free CC0 / public-domain photos from Openverse. Sources are listed in `public/images/CREDITS.json`.
  - `scripts/fetch-free-videos.mjs` + `scripts/build-videos.mjs`: free footage from Wikimedia Commons (credits in `public/video/CREDITS.json`) cut with Ken Burns moves over the photos into the hero loop, showreel, trailers and previews (needs ffmpeg).
  - `scripts/compose-assets.mjs`: builds the film posters (graded photo + title type), backdrops and brand shots from the images above.
  - Any slot without a `.jpg` falls back to the SVG art from `scripts/generate-placeholders.mjs`.
  - Real photos: drop `<name>.jpg` into `public/images/` with the same name. It's picked up automatically.

## Structure

```
src/
  app/            routes: /, /work, /work/[slug], /gallery, /about, /press, /contact, 404, sitemap, robots, OG image
  components/
    layout/       SmoothScroll (Lenis), Preloader, Navbar + mobile menu, Footer, custom Cursor
    sections/     Hero, AboutTeaser, Showreel, SelectedWorks (pinned horizontal scroll), Brands, GalleryPreview,
                  QuoteScrub, Recognition, Upcoming, ContactCTA, WorkGrid, GalleryGrid, ContactForm
    ui/           SplitHeading, Reveal, RevealImage, Magnetic, Button, Marquee, Counter, Media, ShowreelModal…
  content/        sample content (CMS-shaped)
  lib/            data.ts (data access layer), gsap.ts, seo.ts, site.ts, labels.ts
  types/          content types (mirror the future CMS collections)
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

Push to GitHub, import the repo on **Vercel**, and set `NEXT_PUBLIC_SITE_URL` (plus the Web3Forms key). No other config is needed.

## Phase 2: dashboard (planned)

1. Add **Payload CMS 3** inside this Next.js app (`/admin`), with **PostgreSQL** (Neon/Supabase) and **Cloudinary/S3** for media.
2. Create collections that match `src/types` (Profile, Projects, Gallery, Brands, Awards, Press).
3. Replace the function bodies in `src/lib/data.ts` with Payload queries. **No UI component needs to change.**
4. Point `ContactForm` at an API route that stores enquiries in the dashboard.
