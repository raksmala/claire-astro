# Rendy & Dinar · Wedding invitation

The "In two hands" invitation, built with [Astro](https://astro.build) as a fully static site.
It deploys to **Cloudflare Workers static assets**, and RSVP replies can go to **Supabase**.
The setup mirrors the `mayayoga` project.

**Status: private preview.** Photos, film and music are placeholders from the old demo and several
facts are unconfirmed. See [REVIEW_NOTES.md](REVIEW_NOTES.md) for what blocks a guest release.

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
  assets/fonts|img|media  original files and the 64 art-directed derivatives (img/edit/)
  assets/js/wishes-data.json  sample wishes, preview only
src/
  content/invitation.json   all wording, names, events, gifts, album: edit content here
  components/               one component per section (Opening, Couple, Story, Details, Rsvp,
                            Gifts, Film, Album, Closing) plus Dialogs, Rail, ReviewNote
  layouts/Base.astro        <head> and global styles
  lib/data/                 schema (Zod), content loader, delivery config, Supabase client
  pages/index.astro, 404.astro
  scripts/                  the page scripts (guest, dialogs, motion, main, rsvp, gallery)
  styles/                   reset, fonts, main, components
supabase/                   SQL migration and setup notes
tests/unit/                 Vitest
wrangler.jsonc              Cloudflare Workers static assets config
```

`src/content/invitation.json` is checked against `src/lib/data/schema.ts` on every build. The build
fails if, for example, an event is marked confirmed without a start and end, or gift details are
approved while an account number is missing. Review notes (`note` fields) show only while
`"edition": "preview"`.

## Replies and wishes

Chosen at build time with `PUBLIC_DATA_SOURCE` (see `.env.example`):

| Value | What happens |
|---|---|
| `static` (default) | No backend. A reply is saved in the guest's browser only and the page says so. |
| `supabase` | Replies are inserted into Supabase; approved, shared wishes are read back. The page wording switches to "Send reply" / "sent". |

Supabase setup is in [supabase/README.md](supabase/README.md). The browser uses only the public anon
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
`public/_headers` sends `noindex` while this is a private preview.
