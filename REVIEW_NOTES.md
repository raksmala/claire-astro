# Rendy & Dinar · Implementation review notes

Implementation of the “In two hands” direction, 16 December 2026. Read with the six planning documents, which are unchanged. This file records what was built, how it was checked, where it departs from the plans and what still blocks a guest release.

**Status: private preview.** The page runs fully, but the photographs, film and music belong to the old demo couple and several facts are unconfirmed. Nothing was committed, deployed, published or sent.

## Run it locally

The project now builds with Astro (see `README.md`). Run `npm install`, then `npm run dev` and open `http://localhost:4321/?to=Ana+Putri&max=2`.

Useful URLs: `/` (no guest), `/?to=Ana+Putri&max=2`, `/?to=A%2BB%20100%25&max=1#rsvp`, `/#weddingevent`. Add `&notes=off` to hide the red review notes for a clean visual read (the top preview strip stays).

**Astro move, 16 December 2026.** The page was split into components with its content in `src/content/invitation.json`, styles moved to `src/styles/`, scripts to `src/scripts/`, and images, fonts and media to `public/assets/` (same URLs, now root-relative). Paths in the table below are the pre-move paths. The built page was checked against the static version: identical markup apart from attribute formatting, identical screenshots at 390 and 1440 wide in six positions, and the same 58 of 58 functional checks pass against `astro preview`. Replies can now go to Supabase (`PUBLIC_DATA_SOURCE=supabase`); that path was tested against a mocked Supabase API and the SQL against an in-memory Postgres (PGlite), not against a real Supabase project.

## Files

| Change | Path |
|---|---|
| Rewritten | `index.html`, `assets/css/reset.css`, `assets/css/fonts.css`, `assets/css/main.css`, `assets/css/components.css`, `assets/js/guest.js`, `assets/js/main.js`, `assets/js/rsvp.js`, `assets/js/gallery.js` |
| New | `assets/js/dialogs.js`, `assets/js/motion.js`, `assets/img/edit/` (64 art-directed WebP/JPEG derivatives), `REVIEW_NOTES.md` |
| Appended | `ASSETS.md` (redesign asset register; historical notes kept) |
| Unchanged | the six planning documents, every original image, font, media file, `flower.svg`, `wishes-data.json` |
| Removed | nothing. Bodoni Moda, Lausanne, `flower.svg`, `cover-00146.jpg`, `hero-00216.jpg`, `bride-00197.jpg`, `groom-00206.jpg` and `infinity.mp3` are no longer referenced but are still on disk. |

## What was built, by phase

- **P0 baseline.** The folder is not a Git repository, so there is no revision to record. Baseline captures of the old build at 1440 × 900 and 390 × 844 (cover and full page) were taken in headless Chrome before any change.
- **P1 usable document.** No body lock, timed intro, loader or montage. One `h1`. A skip link. A sticky paper rail with Menu, Details, RSVP and Music, measured for anchor offsets, which drops into flow when it would take over a quarter of the screen. Tokens, the three grids (4/8/12 columns) and all eleven type styles follow the creative direction. Focus rings are thread on paper and rose on night. Scripts are optional: without them the letter, schedule, album links and menu (via `:target`) still work.
- **P2 trustworthy actions.** Guest link parsing that decodes once and bounds counts. One dialog owner (native `<dialog>`) for menu, gifts and viewer, with exclusivity, Escape, backdrop close, scroll lock and focus return. RSVP with native labels, both attendance paths, inline errors, focus on the first problem, honest preview saving and a separate optional wish. Guestbook with Previous / “Page n of N” / Next and independent failure. Gift rows, copy controls and recipient choices from one list. One media controller for music and film.
- **P3 still edition.** All ten layout sections: closed and open letter, night spread with the reading between two portraits, story with color place image and ruled years, details with date block and event rows, RSVP before a quiet gift row, natural-ratio film, five paired prints plus the full viewer, and the small closing print with signature.
- **P4 motion.** O1–O3 on one Web Animations clock, S1 scroll-linked portraits, I1–I5 feedback, C1 closing print, full reduced-motion path.
- **P5 optional take (O4).** Skipped. There is no matched, approved 4-second shot, and the plans make the still edition complete without it.

## Verification

All checks below ran in headless Chrome 147 (Linux) by emulation against the local server. No physical phone, Safari, Firefox, Edge or screen reader was available, so those rows of the matrix are **not verified**.

**Automated functional suite: 58 of 58 checks pass.** It covers:

- Guest links: none; `Ana+Putri`; `A%2BB%20100%25` → “A+B 100%” with one option; whitespace; a malformed escape; `max` of 0, −4, 2.5 and 99999999999 (capped at 10); a 101-character name; an HTML injection attempt, rendered as text.
- A direct `#rsvp` visit opens settled, with the heading just below the rail.
- RSVP: empty submit, attending without an event, both events plus a party of 2 plus a shared wish, a double click (one record stored), declining (events and party hidden, disabled and saved as empty and zero), and four wishes per page.
- Menu: keyboard open, focus on Close, background not reachable, Escape returns focus, a destination closes the menu and focuses its heading, backdrop click closes it.
- Gifts: three rows, numbers withheld, no copy control, three recipients, validation, and no claim that anything was sent.
- Viewer: a print opens at its index (F01 is 7 of 16), a fast double Next gives 9 with a single layer, Escape restores focus, and the sequence wraps 1 ↔ 16.
- Opening: reduced motion opens instantly with no animations and no S1, Details pressed during O2 settles it, and switching motion preference mid-opening settles it.
- S1 at the specified window positions 816.4 / 544.7 / 273 px gives 16 / 7.98 / 0 px, and the portraits are level at the end.
- Schedule fixture: the weekday is computed in Asia/Jakarta, including from a Los Angeles browser. The countdown starts, ICS exports `DTSTART:20270821T010000Z`, RSVP choices come from the event rows, and an expired target shows zeros.
- Failures: a failed wishes feed shows a retry, and denied storage gives an honest error with the input kept.
- No-JS: one `h1`, fragment button, 16 album links, no overflow, and a working menu.
- 12 widths (320, 359, 360, 390, 430, 699, 700, 768, 1023, 1024, 1440, 1920): no horizontal overflow, one `h1`, and every visible control at least 44px high.

**Opening capture sheet** (animation clock paused and sampled, then screenshotted):

| D/T sample | Clip inset | M sample | Clip inset | Photo box |
|---:|---|---:|---|---|
| 0 | 7.5% 13% 17.5% 57%, letter visible | 0 | 25%, letter visible | D (96,143) 1248 × 624, M (20,161) 350 × 437.5, unchanged at every sample |
| 160 | unchanged, letter gone | 120 | unchanged, letter gone | same |
| 620 | 2.4% 4.2% 5.7% 18.5% | 460 | 8.1% | same |
| 760 | 0.8% 1.3% 1.8% 5.9%, caption starts | 560 | 2.7%, caption starts | same |
| 1,080 | 0 | 800 | 0 | same |
| 1,200 | caption at rest | 900 | caption at rest | same |

Declared timings: O1 0+160/0+120 Clear, O2 160+920/120+680 Open, O3 760+440/560+340 Settle, Y +12/+8. The image element never moves, so the face landmark is fixed to 0px. These are paused-clock samples. A real-time recording on a physical device was not made.

**Performance, measured locally** (3 cold runs each; localhost, so real CDN latency is not included):

- 390 × 844 with 1.6 Mbps down, 150ms latency and 4× CPU slowdown: about 405 KiB transferred, LCP 1.64–1.66s, CLS 0.0036. The budget was ≤650 KiB and LCP ≤2.5s.
- 1440 × 900, unthrottled: about 520 KiB transferred and CLS ≤0.0011. The budget was ≤950 KiB.
- For comparison, the old build requested eleven intro photos (about 6.2 MB of source files) and an autoplaying 7.4 MB film. Those figures are source file sizes from the audit, not measured transfers.

## Departures from the plans

1. **Placeholder photography in every slot.** The planned slots A–G have no approved files. Demo photos were cropped to the planned ratios, and every one is labeled as a placeholder in the alt text, a review note and `ASSETS.md`. The portraits show another couple under Dinar’s and Rendy’s names in this preview only.
2. **The A crop on M is tight.** The faces sit low in the placeholder, so the woman’s chin is about 5.5% from the print edge (plan: 6%), and hand contact is outside the smallest print. A commissioned matched pair would fix this.
3. **Dates are not shown.** The four draft sources disagree (R1), so the cover and caption read “August · date to be confirmed”, the big date reads “August”, and times read “Time to be confirmed”. The countdown and calendar export are fully built but stay off until rows are marked `data-confirmed="true"` with ISO start and end values.
4. **Voices and family lines omitted.** These are not supplied. The Lorem ipsum parent lines were removed, not restyled.
5. **Gift numbers withheld.** The draft numbers were identical samples, so the dialog shows holders and banks with “Account number to be confirmed” and no Copy control. The copy states (copied, unavailable, failed, then manual selection) are implemented and switch on when `#gift-data` has `approved: true` and real numbers.
6. **Film description.** The film keeps native controls plus one “Watch our film” action. There are no captions or description because none exist yet.
7. **The 2024 story title** still repeats “The first encounter”, per the plan’s rule not to replace it without a verified detail.
8. **Section headings.** The night spread has a visually hidden “Dinar and Rendy” heading, and the film a hidden “Our film”, to keep the outline complete without adding visible kickers.
9. **Preview strip and review notes** are additions for honesty. They show only while `<html data-edition="preview">`. Remove that attribute for a guest edition, once the blockers below are cleared.

## Before any guest release (blockers)

- **R1:** final dates, timezone, event times, venue and pins (both events currently share one address and one map link), calendar scope and stream.
- **R2:** language, family lines, whether to include the religious readings, three real milestones, each partner’s one sentence and the closing sentence.
- **R3:** a real reply destination. The preview saves only in the visitor’s browser, and nothing reaches the couple. Also needed: who may reply, party sizes and whether wishes are public. Remove `wishes-data.json` and the sample wishes from the guest package.
- **R4:** whether to include gifts at all, verified holders and numbers, and a confirmation destination.
- **R5:** cleared photographs for A–G, a film with captions and the music track and its credit. Remove the demo media from the public output.
- **R6:** web licences for Playfair Display and Inter, plus checks on a physical iPhone (Safari), Android Chrome, Firefox and Edge, and with VoiceOver and NVDA.
