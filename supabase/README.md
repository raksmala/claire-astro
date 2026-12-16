# Supabase

Only used when the site is built with `PUBLIC_DATA_SOURCE=supabase`. The page talks to Supabase
from the browser with the public anon key; there is no server code.

## Set up

1. Create a project at https://supabase.com (region close to Jakarta, e.g. Singapore).
2. Run `migrations/20261216000000_rsvps.sql` once: paste it into **SQL Editor → New query → Run**,
   or with the CLI: `npx supabase link --project-ref <ref>` then `npx supabase db push`.
3. Copy **Project Settings → API → Project URL** and the **anon public** key into `.env`
   (local) and into the Cloudflare build environment:

   ```
   PUBLIC_DATA_SOURCE=supabase
   PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```

   Never use the `service_role` key in the site.

## Day to day

- Replies arrive in **Table editor → rsvps**.
- A wish shows on the page only when the guest ticked "Show my name and wish" **and** you set
  `approved` to `true` on that row.
- Guests can only insert. They cannot read, change or delete any reply, including their own.

## Known limits

- There is no spam protection beyond the database checks. If spam appears, add Cloudflare
  Turnstile with a small Worker endpoint in front of the insert.
- The event ids stored in `events` come from `acara[].id` in `src/content/undangan.json`; renaming an event
  there does not rename it in old replies.
