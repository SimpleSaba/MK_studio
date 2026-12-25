# MK Studio website (MVP)

The public website for MK Studio, an architecture and interior design studio. The site is in Georgian and English, uses a retro-luxury design, and has scroll-driven animations.

```
apps/
  web/   Next.js 16 site (App Router, Tailwind 4, GSAP + Lenis)
  cms/   Strapi 5 CMS (content types, i18n ka/en, Cloudinary uploads, demo seed)
```

All names, texts and images are placeholders. Replace them in Strapi.

---

## 1. Run the website on demo content (no CMS needed)

```bash
cd apps/web
npm install
npm run dev          # http://localhost:3000  → redirects to /ka
```

When `STRAPI_URL` is not set, the site uses the built-in demo content in `src/lib/mock-data.ts`.

## 2. Run Strapi locally and import the demo content

```bash
cd apps/cms
cp .env.example .env
# Fill in the secrets in .env (the command to generate them is in the file), then set SEED_DEMO=true
npm install
npm run develop      # http://localhost:1337/admin
```

1. Create your admin account in the browser the first time you open the admin panel.
2. On the first start with `SEED_DEMO=true`, Strapi adds the `ka` and `en` locales and imports 8 demo projects, 4 demo team members, the homepage, about and settings in both languages, with images. Set `SEED_DEMO=false` afterwards.
3. Create a read-only API token in **Settings → API Tokens → Create new API Token**, with type **Read-only** and duration **Unlimited**.

## 3. Connect the website to Strapi

`apps/web/.env.local`:

```
STRAPI_URL=http://localhost:1337
STRAPI_API_TOKEN=<the read-only token>
REVALIDATE_SECRET=<any long random string>
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Restart `npm run dev`.

## 4. Make Publish update the live site (webhook)

In Strapi, go to **Settings → Webhooks → Create new webhook**:

- URL: `https://<your-site>/api/revalidate` (locally: `http://localhost:3000/api/revalidate`)
- Header: `x-revalidate-secret` = the same `REVALIDATE_SECRET`
- Events: Entry create, update, delete, publish and unpublish

When an editor publishes, the route refreshes only the cache tags that changed (`projects`, `project:<slug>`, `homepage`, `about`, `people`, `site-setting`). As a safety net, pages also refresh once a day.

---

## Content model (Strapi)

| Type | Kind | Notes |
| --- | --- | --- |
| Project | Collection | `title`, `location`, `shortDescription`, `description` and `seo` are translated. `slug`, type, year, area, services, images, `featured` and `sortOrder` are shared by both languages. |
| Homepage | Single | Hero title, subtitle and image, the statement, and services (title + text) |
| About | Single | Title, lead, story (rich text), image, approach steps |
| Person | Collection | A team member with a page at `/people/<slug>`. Name, role, quote, bio, focus, education, languages and achievements are translated. `slug`, photo, joined year and `sortOrder` are shared. Empty fields are hidden on the site. |
| Site settings | Single | Phone, email, address, hours, map coordinates, social links, default SEO |

Editors should use the built-in **Editor** role (Settings → Administration panel → Users → Invite new user), not Super Admin.

Each new project needs a **cover image** (horizontal, about 2500–3000 px on the long side). Gallery images can be any orientation. Tick **featured** to show a project in the horizontal "Selected works" section on the homepage. Projects with a lower **sortOrder** appear first.

## Production setup

- **Website:** Vercel (or Netlify / Cloudflare Pages). Set the env vars from `apps/web/.env.example`.
- **Strapi:** Railway, Render or Strapi Cloud, with `DATABASE_CLIENT=postgres` and `DATABASE_URL`, and the `CLOUDINARY_*` variables so images are stored on Cloudinary, not on the server disk.
- Remote image hosts are allowed in `apps/web/next.config.ts`: `res.cloudinary.com` and the `STRAPI_URL` host.
- **Contact form:** set `RESEND_API_KEY`, `CONTACT_TO_EMAIL` and `CONTACT_FROM_EMAIL` (the sender domain must be verified in Resend). Without a key, messages are logged in development; the live site shows an error instead of losing them.

## Animations: where things live

| Effect | File |
| --- | --- |
| Smooth scroll (Lenis synced with GSAP ScrollTrigger) | `components/motion/SmoothScroll.tsx` |
| Preloader: counter, monogram drawing, shutters (once per session) | `components/motion/Preloader.tsx` |
| Page transitions: curtain, and project image expanding into the next page's cover | `components/motion/Transition.tsx` (`TLink`) |
| Custom cursor with "View" label | `components/motion/Cursor.tsx` |
| Split-text reveals, scroll-scrubbed words, clip-path image reveals with parallax | `components/motion/Reveal.tsx` |
| Magnetic buttons, velocity marquee, fade-ups | `components/motion/Extras.tsx` |
| Hero clip-path opening | `components/home/Hero.tsx` |
| Pinned horizontal "Selected works" | `components/home/Featured.tsx` |
| Index list with a floating photo that follows the cursor | `components/home/ProjectIndex.tsx` |
| Filters with GSAP Flip, cover that shrinks into a frame, lightbox, next-project grow | `components/project/*` |

Every effect is off when the visitor has **reduced motion** turned on. The cursor, magnetic buttons and hover images only run on mouse or trackpad devices. The pinned horizontal section becomes a vertical list on phones.

## Design tokens

Colors and fonts are in `apps/web/src/app/globals.css` (`@theme`):

- Colors: ink `#0e0b09`, espresso, cream `#efe6d4`, parchment, brass `#b8945a`, oxblood `#6e1f1c`, sage
- Display font: Bodoni Moda, which falls back to Noto Serif Georgian for Georgian letters
- Body font: Instrument Sans with Noto Sans Georgian
- Labels: DM Mono

Fonts are self-hosted through `@fontsource` packages, so the site makes no requests to Google Fonts.

## Placeholder images

The demo artworks were generated by a script. Replace them by uploading real photos in Strapi. The demo copies are in `apps/web/public/images/projects` (used by the demo mode) and `apps/cms/database/seed/images` (used by the seed). You can delete both once real content is in.
