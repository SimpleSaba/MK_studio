# MK Studio website — project context

Portfolio website ("showroom") for MK Studio, an architecture / home design company in Tbilisi (owned by my sister).
I'm building it like a real client project. Full MVP plan: https://claude.ai/artifact/UonVezugULUz8D75GbdykM

## Scope

- **MVP (now):** public portfolio site only. The team adds projects, images and texts themselves in Strapi.
- **Phase 2 (later, not now):** internal admin / task management panel for employees, with invite-only login and Admin/Employee roles. Planned inside the same Next.js app under `/admin`. It gets no decorative animation; it should stay calm and fast.
- All content is placeholder for now (company name "MK Studio", invented texts, generated images). Real content comes later through Strapi.

## Stack and structure

```
apps/web   Next.js 16 (App Router, TypeScript), Tailwind CSS 4, GSAP (ScrollTrigger, SplitText, Flip) + @gsap/react, Lenis
apps/cms   Strapi 5, i18n (ka + en), Postgres in prod / SQLite locally, Cloudinary upload provider in prod
```

- Languages: Georgian (`ka`, default) and English (`en`). Routes are `/[locale]/...`. `src/proxy.ts` redirects (Next 16 renamed middleware to proxy).
- UI strings: `apps/web/src/i18n/dictionaries.ts`. Content: Strapi.
- Data layer: `apps/web/src/lib/strapi.ts`. If `STRAPI_URL` is not set, the site uses demo content from `src/lib/mock-data.ts`.
- Fetches are cached with tags. Strapi webhook → `POST /api/revalidate` (header `x-revalidate-secret`) → `revalidateTag(tag, 'max')`.
- Next 16 notes: `params` is a Promise; `next/image` uses `preload` (not `priority`); local-IP images need `images.dangerouslyAllowLocalIP` (dev only). Docs ship in `node_modules/next/dist/docs`.
- Strapi content types: Project (collection), Homepage, About, Site settings (single types), with components in `src/components`. Slug, type, year, area, images, featured and sortOrder are shared across locales; texts are localized.
- `SEED_DEMO=true` in `apps/cms/.env` imports demo content on first start (see `apps/cms/src/index.ts`).

## Design direction: retro luxury

- Colors (`globals.css` @theme): ink `#0e0b09`, espresso, cream `#efe6d4`, parchment, brass `#b8945a`, oxblood `#6e1f1c`, sage.
- Fonts via @fontsource (no Google Fonts requests): Bodoni Moda (display, with automatic fallback to Noto Serif Georgian for Georgian letters), Instrument Sans + Noto Sans Georgian (body), DM Mono (labels).
- Film grain + vignette, thin brass Art Deco lines, spec labels styled like EXIF photo metadata.
- Georgian letters are tall: give display text enough line height (see the `:lang(ka) .font-display` rule) and keep the SplitText mask padding (`.sl-mask`).

## Animation rules

- Animation reference: https://film.4wide.jp/ — "crazy" award-site animations are wanted, but only on the public site.
- Use only `transform` / `opacity` / `clip-path`. Do not delay the hero image (LCP).
- Wrap effects in `gsap.matchMedia()` with `(prefers-reduced-motion: no-preference)`. Use mouse-only effects (cursor, magnetic, hover images) only on `(hover: hover) and (pointer: fine)`.
- **Gotcha:** inside `gsap.matchMedia()` callbacks, string selectors are NOT scoped. Use `const q = gsap.utils.selector(ref)` or real element refs.
- Custom CSS classes go in `@layer components`. Unlayered CSS overrides Tailwind utilities.
- Use `TLink` (components/motion/Transition.tsx) for internal links so page transitions run. Put `data-transition-image` on an image wrapper to get the image-expand transition.

## Running locally

```bash
cd apps/web && npm install && npm run dev        # http://localhost:3000
cd apps/cms && cp .env.example .env              # fill in unique secrets; SEED_DEMO=true on first run
npm install && npm run develop                   # http://localhost:1337/admin
```

Connect them with `apps/web/.env.local`: `STRAPI_URL`, `STRAPI_API_TOKEN` (read-only token from Strapi), `REVALIDATE_SECRET`.

## Current status / open issues

- [ ] Strapi admin onboarding: after creating the admin user, the "Tell us a bit more about yourself" page gets stuck on Finish/Skip. The failing request is `analytics.strapi.io/register`, blocked by Brave Shields (DevTools throttling was also on 3G). Things to try: open `/admin` directly, `STRAPI_TELEMETRY_DISABLED=true` in `.env` + restart, Shields off, or another browser.
- [ ] Connect the web app to local Strapi with an API token.
- [ ] Replace placeholder content with real projects, photos, texts and contacts.
- [ ] Set up the Strapi webhook, then deploy (web → Vercel, Strapi → Railway/Render with Postgres + Cloudinary).

## Working with me

- English is my second language: explain in simple, clear English.
- I'm a frontend engineer (React, Next.js, Astro, Tailwind). No need to explain basics.
