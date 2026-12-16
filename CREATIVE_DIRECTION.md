# In two hands · Creative direction for Rendy & Dinar

**Make it feel like being handed a photograph with a personal invitation written underneath.** On ivory paper, Rendy and Dinar’s names share the page with a small print. Opening the invitation reveals more of the *same instant*. At the end, the picture is small again. We now know what the couple were looking at.

This direction answers the [audit](DESIGN_AUDIT.md). [Layout](LAYOUT_PLAN.md) fixes composition and reading order. [Motion](MOTION_BLUEPRINT.md) fixes timing. Values here are targets for the redesign.

## The image and the voices

Commission one scene twice, landscape and portrait. Rendy and Dinar are close together on the right of the landscape, turning toward one another, with their hands just visible. Keep the space to their left meaningful. A familiar room, an open doorway, or the edge of the gathering can supply that space. Ask them to choose a place they actually share. In the portrait take, bring both faces toward the center. Hold the camera still long enough to catch the glance after the pose.

On the cover we see the couple. The reveal lets us see the place. In the portraits, each person gets one sentence in their own voice about a small thing the other does. Use the couple’s words, including the ordinary details. At the close show a second frame from the same scene, ideally the moment their hands meet. The guest’s name, read once on entry, returns in the thank-you if it is a real supplied name.

A **wine-red italic ampersand** is the only ornamental mark. In the large title it joins two names. Between the paired portraits two short rules terminate on either side of it. In the signature the two names finally share a single baseline again. The fine red line and uncoated paper take their cue from wedding stationery. Keep any personal textile motif dependent on actual approved artwork. No stock monograms, fake handwriting, floating flowers, simulated paper curls, repeated seals, sparkles or distressed overlays.

### Rhythm and emotional intent

| Act | Light, scale and pace | Guest’s attention |
|---|---|---|
| Address | Ivory, a cropped color print, large upright names, a personal salutation. Immediately usable. | “This is for me.” |
| Open | One aperture widens to the real scene. The title settles beneath it. | The two people, then the place around them. |
| Meet | Deep warm black, one held reading, two equally important portraits, then a short chronology in warm color. | A voice for each person and a shared memory. |
| Arrive and reply | Return to ivory. A large fixed date, ruled rows, legible directions, then a signed reply and a quiet guestbook. | “I know where to go, and I can answer now.” |
| Remember | Optional gifts stay small. Film and a short sequence of images carry the emotion again. A small final print on paper closes the letter. | A memory of the couple and a convenient way back to the day. |

## Typography

Use the local Playfair Display roman and italic and Inter roman. Playfair roman carries names, major headings, the date and short quotations. Italic is reserved for the ampersand and attributed first-person words. Inter carries everything a guest must act on. No all-caps paragraphs, faux 300 weight, outlined type, tracking on long prose or split-character DOM.

Use `assets/fonts/playfair-display/400-normal.woff2`, `assets/fonts/playfair-display/400-italic.woff2` and `assets/fonts/inter/400-normal.woff2` after clearance. They contain variable weight ranges 400–900, 400–900 and 100–900 respectively. Declare one range per face, use only 400/500/600 in the design, `font-display: swap` and Georgia/serif or system-ui/sans-serif fallbacks. Retire the use of Bodoni and Lausanne. Do not delete originals as part of the visual pass.

**Type tokens.** CSS pixel equivalents at a 16px root. Use rem for sizes and bounds, unitless line height, and a relative component in fluid scaling. D, T and M are defined below. Leading is the multiplier after the size. Tracking is in em.

| Token | D | T | M | Face, weight, tracking and use |
|---|---:|---:|---:|---|
| `--type-cover` | clamp(88, 8.8vw, 128) / 1.04 | clamp(66, 8.6vw, 88) / 1.05 | clamp(38, 11.5vw, 58) / 1.12 | Playfair 400, −.035. Two lines on D/T, one on M when it fits. The & is italic .78em, thread color, same baseline. |
| `--type-signature` | 64 / 1.1 | 46 / 1.12 | 36 / 1.14 | Playfair 400, −.025. Open title and final signature. |
| `--type-date` | clamp(68, 6.2vw, 88) / 1.08 | 60 / 1.1 | clamp(40, 11vw, 52) / 1.12 | Playfair 400, −.025. Day number and unabbreviated month together when space permits. |
| `--type-chapter` | 56 / 1.12 | 44 / 1.15 | 36 / 1.16 | Playfair 400, −.02. Main chapter headings, no extra kicker repeating the title. |
| `--type-reading` | 48 / 1.24 | 38 / 1.28 | 28 / 1.32 | Playfair 400, −.012. Short reading, maximum 26ch. |
| `--type-name` | 40 / 1.15 | 32 / 1.16 | 32 / 1.16 | Playfair 400, −.018. Full names. Allow wrapping by word. |
| `--type-note` | 26 / 1.32 | 24 / 1.36 | 22 / 1.36 | Playfair 400. Guest, memory titles, events, one-sentence notes. |
| `--type-body` | 18 / 1.6 | 17 / 1.6 | 16 / 1.6 | Inter 400, normal. Prose 42–60ch maximum. |
| `--type-ui` | 16 / 1.45 | 16 / 1.45 | 16 / 1.45 | Inter 500 for actions, 400 fields and addresses, 600 selected text. |
| `--type-small` | 14 / 1.5 | 14 / 1.5 | 14 / 1.5 | Inter 400/500. Navigation, hints, citations, counters, inline links. |
| `--type-label` | 12 / 1.4 | 12 / 1.4 | 12 / 1.4 | Inter 500, +.12 uppercase for short roles, years or units only. |

The untracked roman title measures about 6.70em. At 390px, 44.85px × 6.70 ≈ 301px inside 350px. At 320px, 38px × 6.70 ≈ 255px inside 288px. “Rendy Kharisma Aksmala” measures about 11.37em, so it cannot reliably sit on one 320px line at 32px. Prefer breaks after Rendy and Dinar at narrow widths, keeping the remaining names together only when they fit. Never shrink an individual’s name to match a shorter one. Check diacritics and descenders with actual fonts. Do not clip line boxes with a mask.

## Color and material

| Variable | Value | Contract |
|---|---|---|
| `--paper` | `#F8F4EC` | Cover, schedule, reply, guestbook, gifts, album and close. |
| `--ink` | `#211D1B` | Primary on paper, about 15.2:1. |
| `--muted` | `#625A52` | Secondary on paper, about 6.2:1. |
| `--thread` | `#923337` | Ampersand, primary button, selected state, inline underlines and focus on paper, about 7.0:1 against paper. |
| `--night` | `#191817` | Reading, portraits, story and cinema mat. |
| `--milk` | `#FAF6EE` | Primary on night, about 16.4:1. |
| `--quiet` | `#C8BFB2` | Secondary on night, about 9.8:1. |
| `--rose` | `#E9ACA2` | Line, ampersand, links and focus on night, about 9.2:1. |
| `--rule` | `#D4CBBE` | Decorative 1px separators on paper. On night use milk at 22% only for decorative rules. |
| `--edge` | `#837970` | Essential field and unchecked control boundaries, about 3.9:1 against paper. |

Ratios are calculations from the proposed sRGB values. Recheck rendered combinations. Keep body text on a solid surface. No global grain layer. Preserve grain in actual photography. No gradients, drop shadows, glass or boxed sections. Frames are square-cornered. The single primary action uses paper text on thread, a 2px radius, 16px medium type, minimum 52px height and 24px inline padding. Use 2px radii on fields and square corners on panels. Underline actionable text. A border or icon accompanies every selected or error state. Use ink for primary hover, thread for error text with an explicit message, and ink plus a check and text for success.

## Grid and spacing

| Mode | Content width and columns | Rhythm |
|---|---|---|
| D · 1024px up | `--measure: 1248px` maximum. `--edge-space` = clamp(48px, 6.6667vw, 96px). Center the smaller of the measure or viewport minus twice the edge. 12 equal columns, `--gutter` 24px. | `--chapter` 120px, `--group` 64px, `--rail` 64px. |
| T · 700–1023px | 40px edges, 8 columns, 20px gutters. | 88px, 48px, 60px. |
| M · through 699px | 20px edges, 16px below 360px. 4 columns, 12px gutters. | 64px, 32px, 56px. |

At 1440 the grid begins at x=96 and ends at 1344. Each column is 82px, pitch 106px. At 390 the grid spans x=20–370. Each column is 78.5px, pitch 90.5px. Use `minmax(0,1fr)` tracks and allow descendants to shrink. At very wide sizes extend the backgrounds, hold the measure. Respect safe-area insets in addition to the usable rail height.

Use `--s-1` through `--s-8` for 4, 8, 12, 16, 24, 32, 48 and 64px. Default label to title 12, title to body 16, body to action 24, related actions 12. Adjacent chapters on the same surface share a single chapter gap. At a surface change use a group gap on the outgoing side and a chapter inset on the incoming side, unless the layout specifies an edge-to-edge cut. No blanket viewport minimum outside the opening composition.

## Art direction and asset brief

These are creative slot IDs. Actual approved filenames do not yet exist in this checkout. Technical derivatives and budgets belong to the [implementation plan](IMPLEMENTATION_PLAN.md).

| Slot | Edit, framing and use | Fallback if missing |
|---|---|---|
| A · The glance | Matched landscape and portrait takes of the same moment. D/T subject center at 72% x, 45% y of the **rendered frame**. M center 50% x, 50% y. Keep both faces plus hand contact inside the smallest aperture in [Layout](LAYOUT_PLAN.md). Quiet highlights, real skin, some spatial context beyond the opening. | If a matching wide or tall take lacks the safe area, use a complete inset print in that mode with instant opening. Without any approved A use the typographic invitation, no empty frame. |
| A-motion · optional | A 4.0s locked-off, silent take with the first frame matching A. Shoot the two orientations separately. A small turn or breath is enough. No compilation or unrelated B-roll. | Hold A. The hero composition is complete as a still. |
| B and C · Dinar, Rendy | Two equally sized 4:5 portraits, consistent eye line around 37% height and comparable head scale. Dinar looks slightly right and Rendy slightly left if available. Neutral monochrome with detail in shadows. Never mirror faces or text to manufacture eye lines. | Use named text and relationship lines, both with equal space. If just one portrait is cleared, use one joint picture above both names. |
| D · A shared place | One environmental photograph or an ordinary object from the approved story. Wide 2:1 on D/T and 4:3 on M. Keep the detail that dates the memory. Reintroduce color here. | Let the two voices lead directly into the timeline. |
| E · Film | A separately approved pre-wedding film, real duration, matched poster without baked-in UI, original aspect ratio, captions for speech and a transcript or description. | With no film remove its control and play surface. Keep access to the album. |
| F01–F16 · Album | Preserve all 16 current positions in the review fixture. Edit the approved set in order. The first five carry the on-page story, then the full set is browsable. Specific shots and aspect ratios are fixed in Layout. | Use only approved files, count dynamically and collapse missing cells. Never attribute the demo couple to Rendy and Dinar. |
| G · After the glance | Small 3:2 color frame from the same sitting as A. Hands, the edge of a sleeve, or the smile immediately after the opening take. | Return to the exact A print at small scale. If none is cleared use the two names and ampersand alone. |

Edit as one photographic series. Preserve warm neutrals, an actual dark point and restrained greens. Avoid sepia, artificial background replacement and blanket grayscale. Check each edit at final phone size. Keep prints free of embedded captions, other couples, location graphics and vendor watermarks. Do not remove someone else’s watermark to make a shot usable. Record the photographer, permission, crop, alt text, source dimensions and use in `ASSETS.md`. Only the main image may intentionally recur at the end.

## Words and interaction

English is the planning default because it is the language of the current HTML. Keep names as written, Dinar Nur Izzah and Rendy Kharisma Aksmala. Use “Rendy & Dinar” for the joint display. Use “Dinar” and “Rendy” only where a short name has a purpose. Preserve the existing profile order. Confirm any Indonesian edition and religious language with the couple. A language change needs a new wrap and pronunciation check.

| Place | Editorial instruction |
|---|---|
| Opening | “The wedding of”, the names, verified date, “Dear [guest]”, “Open invitation”. Use “Dear Guest” only as greeting fallback. Keep the courtesy about spelling as a quiet line. |
| Two voices | Ask each partner separately, “What small thing does the other person do that you would miss on an ordinary morning?” Use one approved sentence each, 8–24 words. Attribute by position and name. Do not write dialogue on their behalf. |
| Memories | Ask for one place, one concrete detail and the correct year for each milestone. Prefer 35–65 words per entry in their own language. Preserve the existing draft until replacements are approved. |
| Utilities | “Details”, “RSVP”, “Open map”, “Add to calendar”, “View gift details”, “Copy number”, “Watch our film” and “View all [count] photos”. State where a response goes before submission. |
| Close | Proposed guest copy for approval, “Thank you, [guest]” and “It would mean so much to have you with us.” Without a supplied name use “Thank you”. Retain the blessing sentiment if the couple approves it. |

**Interaction principle.** No loading theater, mandatory sound, scroll capture, automatic navigation or delayed form controls. One gesture can open the invitation. A direct tap can also take a guest to Details or RSVP. Music is available by choice, with a visible control when approved. Every hover has a keyboard equivalent and every touch action works without hover. Default controls are at least 44 × 44px. Long names, enlarged type and missing assets take priority over symmetry.

**Motion principle.** Reveal the space around a subject, then stop. The reading is the one place where scroll may alter the relative position of a pair of photographs. The schedule, reply, guestbook and gift information remain still. At the end the return to the small print is a compositional rhyme, with no forced reverse journey. See the [motion score](MOTION_BLUEPRINT.md) for exact cue values and the motion-free edition.
