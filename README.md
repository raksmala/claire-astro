# Rendy & Dinar · Wedding invitation

The claire invitation (Indonesian edition, with `undangan.json`, the loading intro and the
curtain opening), moved to [Astro](https://astro.build) as a fully static site. It deploys to
**Cloudflare Workers static assets**, and RSVP replies can go to **Supabase**. The tooling mirrors
the `mayayoga` project; the page, styles, scripts and content are claire's own.

What changed in the move:

- `undangan.json` now lives in `src/content/undangan.json`. It is checked against
  `src/lib/data/schema.ts` on every build and bundled into the page, so there is no `fetch`, and
  `offline.js` / `scripts/offline.mjs` are no longer needed. Edit the JSON and the dev server
  reloads.
- The scripts in `src/scripts/` are the same code, now ES modules (`export` / `import` instead of
  globals), bundled and cache-busted by Astro.
- Styles are in `src/styles/`, images, fonts and media in `public/assets/` (same `assets/…` paths).
- Opening `dist/index.html` straight from disk (`file://`) does not work; use `npm run dev` or
  `npm run preview`.

## Run it

Needs Node 22.23.4 or newer (`nvm use` reads `.nvmrc`).

```bash
npm install
npm run dev        # http://localhost:4321/?to=Ana+Putri&max=2
npm run build      # astro check + unit tests + build into dist/
npm run preview    # serve dist/ locally
npm run cf:dev     # build, then serve dist/ the way Cloudflare will (wrangler dev)
```

Other scripts: `npm run lint`, `npm run format`, `npm test`.

## Where things live

```
public/
  _headers              Cloudflare response headers (security, caching, noindex)
  assets/fonts|img|media  images, fonts, music and film (img/edit/ holds the cropped versions)
src/
  content/undangan.json     all wording, names, events, gifts, album: edit content here
  components/               one component per part of the page (Cover, Prologue, Couple, Story,
                            Details, Rsvp, Gifts, Film, Album, Closing, Dialogs)
  layouts/Base.astro        <head> and global styles
  lib/data/                 schema (Zod), content loader, delivery config, Supabase client
  pages/index.astro, 404.astro
  scripts/                  data, guest, dialogs, motion, intro, rsvp, gallery, main (entry)
  styles/                   reset, fonts, main, opening, components
supabase/                   SQL migration and setup notes
tests/unit/                 Vitest
wrangler.jsonc              Cloudflare Workers static assets config
```

The build fails if `undangan.json` is wrong, for example an event that ends before it starts, an
event pointing at a `lokasi` that does not exist, `terverifikasi: true` with an account number
that is not plain digits, or an `assets/…` path that is not in `public/` (unit test).

## Replies and wishes

Chosen at build time with `PUBLIC_DATA_SOURCE` (see `.env.example`):

| Value | What happens |
|---|---|
| `static` (default) | No backend. A reply is saved in the guest's browser only ("Simpan di perangkat ini"), and the guestbook shows `rsvp.ucapan` from `undangan.json` plus wishes saved on that device. |
| `supabase` | Replies are inserted into Supabase ("Kirim jawaban" / "sudah terkirim"). The guestbook shows only wishes the guest chose to share and you approved; `rsvp.ucapan` is not shown. |

Supabase setup is in [SUPABASE_SETUP.md](SUPABASE_SETUP.md) (step by step) and [supabase/README.md](supabase/README.md).
Personal guest links: `npm run links -- https://<site>` turns `guests.csv` into `guest-links.csv`. The browser uses only the public anon
key; row level security lets it insert replies and nothing else.

## Deploy to Cloudflare

Either from this machine:

```bash
npx wrangler login
npm run deploy           # builds, then uploads dist/ as the "claire" Worker
```

or connect the Git repository in the Cloudflare dashboard (**Workers & Pages → Create → Import a
repository**) with build command `npm run build` and deploy command `npx wrangler deploy`, and add the
`PUBLIC_*` variables under **Settings → Build → Variables**. `PUBLIC_*` values are baked in at build
time, so redeploy after changing them.

The site is served at `https://claire.<your-subdomain>.workers.dev` until a custom domain is added.
`public/_headers` sends `noindex`; remove that line when the invitation may be found by search.
