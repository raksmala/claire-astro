# Supabase setup · RSVP and wishes

Plan and checklist for moving replies from "saved on the guest's phone" (`static`) to Supabase.
Steps marked **You** need your account or dashboard. Everything marked **Done** is already in the repo.

## 1. What is already built (Done)

| Piece | File | What it does |
|---|---|---|
| Table + security | `supabase/migrations/20261216000000_rsvps.sql` | `rsvps` table. Guests can only **insert**. They cannot read, edit or delete anything. `approved` can't be set by guests. |
| Public wishes | same file, `public_wishes()` | Returns only name + message of wishes the guest chose to share **and** you approved. |
| Dashboard views | `supabase/migrations/20261217000000_rsvp_views.sql` | `rsvp_latest` (newest reply per name), `rsvp_summary` (head count per event), `wishes_to_review`. Not readable by guests. |
| Browser client | `src/lib/data/supabase.ts` | Two `fetch` calls, no SDK shipped. Works with the new `sb_publishable_…` key (sent as `apikey` only) and with a legacy anon JWT. |
| Build switch | `src/lib/data/config.ts`, `.env.example` | `PUBLIC_DATA_SOURCE=supabase` turns it on. The build fails if the URL/key is missing, or if a **secret** key is pasted by mistake. |
| Form wording | `src/scripts/rsvp.js` | Says "sudah terkirim" only after Supabase accepted the reply; keeps the form filled on failure. |
| Guest links | `scripts/guest-links.mjs`, `npm run links` | Turns a guest list CSV into personal links (see §3). |

## 2. Guest link parameters

| Param | Example | Effect | Rules (`src/scripts/guest.js`) |
|---|---|---|---|
| `to` | `?to=Bapak+Budi+%26+Keluarga` | Name on the cover and closing; pre-fills **and locks** the RSVP name field. | Spaces collapsed, max 100 characters, must contain a letter or digit. An invalid or empty `to` falls back to "Bapak/Ibu/Saudara/i" and leaves the name field editable. No `to` at all shows the sample name `tamu.namaContoh` (set it to `""` before release). |
| `max` | `&max=4` | Options in "Jumlah tamu, termasuk Anda" run 1…max. | Whole number ≥ 1. Missing/invalid → `tamu.jumlahDefault` (2). Above `tamu.jumlahMaksimal` (10) → capped at 10. |

Both are optional. The name is always inserted as text, never as HTML.

`max` is a convenience, not a lock: anyone can edit the link. The database still refuses more than
10 per reply (`party_size` check). If you raise `jumlahMaksimal` above 10, raise that check too.

Replies are counted per **name**, so give each household one link with one name.

## 3. Step by step

### Step 1 · Create the project (You, ~5 min)
1. Sign in at https://supabase.com/dashboard → **New project**.
2. Name: `rendy-dinar` (anything). Region: **Southeast Asia (Singapore)**. Save the database password in your password manager. The site never uses it.
3. Wait until the project shows as healthy.

### Step 2 · Create the table and views (You, ~2 min)
1. **SQL Editor → New query**. Paste all of `supabase/migrations/20261216000000_rsvps.sql` → **Run**. Expect "Success. No rows returned".
2. New query again. Paste `supabase/migrations/20261217000000_rsvp_views.sql` → **Run**.
3. Check **Table editor → rsvps** exists and shows "RLS enabled". **Advisors → Security Advisor** should show no errors for `rsvps` or the three views.

(CLI alternative: `npx supabase link --project-ref <ref>` then `npx supabase db push`.)

### Step 3 · Copy the URL and the publishable key (You, ~1 min)
**Project Settings → API Keys**:
- Project URL: `https://<ref>.supabase.co`
- **Publishable key**: `sb_publishable_…`. If you only see legacy keys, click **Create new API keys**.

Never copy the `sb_secret_…` or `service_role` key into the site. The build refuses a secret key.

### Step 4 · Try it locally (You, ~10 min)
Create `.env` in the project root (it is git-ignored):

```
PUBLIC_DATA_SOURCE=supabase
PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
```

Then `npm run dev` and open `http://localhost:4321/?to=TEST+Satu&max=3`. Use test names only:

| Test | Expected |
|---|---|
| Hadir, Resepsi, 3 orang, wish + "tampilkan" ticked | "sudah terkirim" + wish will appear after review. New row in **Table editor → rsvps**. |
| `?to=TEST+Dua`, Tidak hadir | Row with `party_size 0`, `events {}`. |
| Turn Wi-Fi off, send | "Jawaban belum terkirim…", form still filled. |
| Set `approved = true` on TEST Satu's row, reload page | Wish shows in the guestbook. |
| SQL: `select * from rsvp_summary;` | `resepsi · 1 · 3` and `not_attending · 1 · 0`. |

Security check (should be refused with "permission denied", proving guests can't read replies):

```bash
curl "https://<ref>.supabase.co/rest/v1/rsvps?select=*" -H "apikey: sb_publishable_..."
```

### Step 5 · Put the same values in Cloudflare (You, ~3 min)
- Deploying with `npm run deploy` from your Mac: the `.env` above is used. Nothing else to do.
- Deploying from Git in Cloudflare: **Workers & Pages → claire → Settings → Build → Variables** → add the three variables → redeploy. `PUBLIC_*` values are baked in at build time, so a change needs a new build.

Open the live URL with `?to=TEST+Tiga`, send one reply, confirm the row arrives.

### Step 6 · Clear test data (You, 1 min)
SQL Editor:
```sql
delete from public.rsvps where guest_name ilike 'test %';
```

### Step 7 · Make guest links (You + script, ~10 min)
1. Copy `guests.example.csv` to `guests.csv` (git-ignored) and fill it: `name,max`, one row per invitation. Quote names that contain a comma.
2. `npm run links -- https://<your-live-domain>` writes `guest-links.csv` with `name,max,link`.
3. Read any warnings (duplicate names, max above 10, empty names) and fix them before sending.
4. Set `tamu.namaContoh` in `undangan.json` to `""` so a link without `to` greets "Bapak/Ibu/Saudara/i" instead of the sample "Ana Putri".

### Step 8 · Day to day (You)
```sql
select * from rsvp_summary;                       -- head count per event
select * from rsvp_latest order by created_at desc; -- one line per guest, newest reply
select * from wishes_to_review;                   -- shared wishes waiting
update public.rsvps set approved = true where id = '<id>';  -- show a wish
```
Or tick `approved` in **Table editor → rsvps**. Export: Table editor → rsvps → **Export → CSV**.

## 4. Known limits and options

- **Spam:** no CAPTCHA. Database checks cap the size of every field. If junk appears, add Cloudflare Turnstile plus a small Worker in front of the insert.
- **Free plan pausing:** Supabase can pause a free project after a period of inactivity. Open the dashboard shortly before sending invitations and check the project is active.
- **RSVP deadline** (`rsvp.batas` 2027-08-07) is shown but not enforced by the database. Ask if you want replies refused after that date.
- **Event ids** `akad` and `resepsi` (from `acara[].id`) are stored in each reply. Don't rename them once replies arrive.
