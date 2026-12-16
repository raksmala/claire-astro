# Implementation plan · Rendy & Dinar

**Build a fully usable, still invitation first.** The expanding photograph, timed in the [motion blueprint](MOTION_BLUEPRINT.md), is the central design enhancement. Directions, replies, media choices and keyboard access must work even if that enhancement never runs.

This is a plan for Claude. Nothing below describes completed application work. Use [the audit](DESIGN_AUDIT.md) for the starting code and open facts, [creative direction](CREATIVE_DIRECTION.md) for tokens and assets and [layout](LAYOUT_PLAN.md) for visual placement.

## Technical decisions

Keep the static HTML, four stylesheets, local media and small classic scripts. The one time-based opening needs three synchronized tracks, the scroll passage needs one normalized number, and the rest is native interaction. Use CSS for layout and control feedback, the Web Animations API for O1–O3 and C1, IntersectionObserver for proximity and a single requested frame per scroll update for S1. A timeline library, scroll replacement, canvas, framework conversion or build pipeline would add more lifecycle management than these effects require.

Use semantic HTML as the durable source for guest-facing facts. Write the approved schedule once in `#weddingevent` using stable event keys, machine-readable start and end instants with explicit offsets, display timezone, venue, address, map and stream if applicable. Derive enhanced labels, RSVP choices, target and calendar records from those rows. Keep ordinary text and real links in the document. Where static copies are necessary for the cover or no-script calendar, verify parity automatically before release. Do not use an arbitrary browser timezone to determine the weekday.

### Ownership and file changes

All paths are relative to the project. **Proposed new** means the file does not exist at baseline `628c24e`. No production service is present in this checkout.

| Path | Change and boundary |
|---|---|
| `index.html` | Restructure the page in layout order. Add a skip link, persistent rail, one heading, responsive pictures with intrinsic dimensions, verified event rows, labeled fields, optional sharing choice, static gallery links and dialog content. Retain the existing fragments and personal link behavior. Replace placeholder metadata. Remove the slideshow, duplicate marquees, duplicate film and hidden default body state. |
| `assets/css/reset.css` | Keep box sizing and readable defaults. Remove forced smooth scrolling and initial lock. Restore strong surface-aware focus, default link indication, safe-area and scroll offsets. Only a live modal can lock the page. |
| `assets/css/fonts.css` | One variable declaration each for cleared Playfair roman, Playfair italic and Inter roman, no duplicate requests or synthetic light weight. Use fallbacks immediately. |
| `assets/css/main.css` | Own type, surfaces, grid, rail, cover geometry, reading, profiles, story, date, form, guestbook, gifts, film, album and close. Replace the overlapping legacy media queries with the three layout modes. Remove `[data-reveal]` defaults, marquees and intro keyframes. |
| `assets/css/components.css` | Own dialog sizing, lightbox, fields, focus, selection, errors, result messages and transient visual states. Put the reduced-motion overrides last and cover the motion applied from script too. |
| `assets/js/guest.js` | Retain `window.ClaireGuest` and the guest and count fields. Normalize the link once, validate guest data and distinguish a personal name from greeting fallback. Keep text insertion safe. |
| `assets/js/main.js` | Coordinate initialization, opening intent and fragment paths. Keep countdown arithmetic, explicit music control, film, copy and gift behavior. Remove intro clocks, `splitIntroText`, `initHeroTheme`, blanket `initReveal` and independent popup locks. No animation callbacks control availability. |
| `assets/js/dialogs.js` · proposed new | One owner for menu, bank and viewer. Accept a target and opener, isolate the background, contain focus, manage scroll and restore the correct destination. Expose open, dismiss and active-layer state to main and gallery. |
| `assets/js/motion.js` · proposed new | Own optional visual effects, motion preferences, observers, geometry reads, cancellation and cleanup. Receive semantic state from main. Failure leaves the still layout intact. |
| `assets/js/rsvp.js` | Keep branch values, counters, validation, safe text and paging. Separate reply submission, loading wishes and writing an optional public wish. Handle unavailable storage and delivery errors independently. |
| `assets/js/wishes-data.json` | Retain as a private fixture only. Exclude it and its sample entries from guest delivery. |
| `assets/js/gallery.js` | Preserve the current 16-item order in review. Enhance the ordered links rather than generating a second set. Open by index, decode on demand, handle errors and wrap keys within the active viewer. Delegate focus and locking to dialogs. |
| `ASSETS.md` | During implementation record rights, crops, renditions, sizes, alt text and the actual chosen music. Preserve historical attribution. Exclude offline-only files from release output. |

Load classic scripts in dependency order at the end of the body or all deferred in order. Guest, dialogs, motion, main, RSVP, gallery. Keep entry points independent so a failed optional module cannot prevent form binding. Do not delete original media or fonts as part of the refactor. Remove stale selectors, bindings and imports once a search confirms no active consumers.

### Tokens and resizing

Use the values in [Creative direction](CREATIVE_DIRECTION.md) verbatim as design inputs. Maintain `--paper`, `--ink`, `--muted`, `--thread`, `--night`, `--milk`, `--quiet`, `--rose`, `--rule` and `--edge`. Use all eleven type sizes from `--type-cover` to `--type-label` with their paired unitless leading and specified tracking. Use `--s-1` through `--s-8`, `--measure`, `--edge-space`, `--gutter`, `--chapter`, `--group` and `--rail`. Keep one set of motion curves named for Clear, Open, Settle and Direct. Read the current CSS geometry for motion so script cannot select a different crop from CSS.

| Mode | Width | Columns | Gutter | Edge | Chapter / group / minimum rail |
|---|---|---:|---:|---|---|
| M | Below 700 | 4 | 12 | 16 below 360, otherwise 20 | 64 / 32 / 56 |
| T | 700 to below 1024 | 8 | 20 | 40 | 88 / 48 / 60 |
| D | 1024 and above | 12 | 24 | 6.6667vw, bounded at 48 and 96. Center within 1248 maximum. | 120 / 64 / 64 |

Use mobile defaults with min-width overrides to avoid fractional gaps. Track actual rail height separately from its minimum. Measure fit again after fonts, language or orientation change. Reserve both cover states. Switch to the linear version before text touches the print. Respect text enlargement, safe insets and native scrolling with a virtual keyboard. Do not size the page against a changing browser address bar.

## State and data contracts

### Entry and navigation

1. Default markup shows the letter and all sections in document flow. Provide native links to Details, RSVP and the chapter following the letter. Provide simple expanded or disclosure navigation and album links without scripting. With no verified form action, default to an honest explanation and no active send control. Prevent accidental transmission of names or messages in the page URL.
2. Bind guest, form and navigation behavior synchronously before awaiting images, audio, fonts or a feed. Inspect the incoming fragment and restoration state. A direct section visit uses the settled open layout. Initialize visual enhancements only when their prerequisites are met.
3. A normal activation commits opening once. The visual sequence may finish, skip or be interrupted. Always converge on the same accessible open state. A new destination overrides every outstanding effect. On page restoration remeasure and preserve browser position. No duplicate listeners or timers.
4. Keep menu, gift and viewer mutually exclusive. Prefer a native modal dialog and an explicit Close control. On open save the trigger and position, place focus on Close, retain tab containment and block background interaction. On dismissal restore scrolling and focus to the actual opener. On destination choice close and focus the named heading below the rail instead. If a trigger disappeared, use its nearest surviving heading. With no reliable modal behavior, use in-flow menu and gift disclosures and the real gallery links.

### Guest links and reply delivery

Read `to` and `max` once through URLSearchParams. Trim whitespace, preserve encoded literal plus signs and percent characters. Use text nodes. Keep a valid personalized name read-only and update the counter on fill. A missing, malformed or over-100 name uses a neutral greeting and never silently identifies a respondent as Guest. For preview allow manual correction of invalid or absent names. For real delivery use the host-approved rule for open entry or a replacement invitation link. Do not truncate a real person’s name silently.

Accept only positive, whole, bounded counts. In preview default to the current two options for missing or invalid values and use a provisional ceiling of 10 to avoid unbounded rendering. A larger legitimate party needs its approved allocation. In production treat the link as a hint, with limits checked by the confirmed collection method. A URL is editable. Preserve the existing key names and shape for consumers.

| Condition | Expected behavior |
|---|---|
| No attendance selected | Require a choice. No dependent values sent. |
| Attending | Require at least one allowed event and a party size in range. Preserve all selected event keys, count, name, status and optional message in the private response. |
| Declining | Hide and disable event and party controls. Submit no selected events and zero attendees in the agreed representation. A wish remains optional. |
| Private preview | Clearly state that the couple receives nothing. Use isolated test data. Read legacy `claire_wishes` defensively only in review. Never migrate stored wishes into a public feed automatically. Keep sample feed failure separate from local save failure. |
| Confirmed delivery | Display the destination before sending. Prevent repeat submissions while pending. Clear fields only after explicit acceptance. When the result is unknown, avoid claiming either success or certain failure. Reconcile the existing attempt before retry. |
| Wish sharing | Separate consent and public display name/message from the private reply. Share only approved fields. If wish publication fails after the RSVP succeeds, retain the successful RSVP and retry the wish separately. |
| Unavailable delivery | Keep the rest of the invitation usable. Present only an approved alternative contact or response link in a guest build. With no usable method, report a release blocker. No invented endpoint. |

Any real integration needs the agreed destination, supported fields, name policy, allocation rule, duplicate handling, visibility and an authorized test path. Test with fictitious names. Do not send real confirmations or perform transfers to verify a control.

### Time, gifts, media and error paths

- **Dates.** Require the approved event name, local day, timezone, start, end, venue, pin and calendar scope. Compute the countdown to the intended start and verify the exported UTC instants by importing a test calendar in two timezones. Include a stable calendar event identifier and correct summary, venue and end. Stop at zero and refresh after visibility changes. If the time is unverified or invalid, omit the ticking element and export in review. No guessing at the 20/21 August discrepancy.
- **Gifts.** Generate the account row, displayed number, clipboard string and recipient choice from the same approved record. Treat the number as text to preserve leading zeroes. On denied copy expose manual selection and an honest status. Offer the confirmation form only with approved handling or conspicuous private demo status. Do not collect sensitive gift information in the demo.
- **Playback.** One controller tracks explicit music choice, active film, temporary focus loss and outstanding play requests. Keep all media paused on arrival. A music gesture requests play. Update the indicator from real media events. Pause on blur or hiding and resume only a previously playing, still requested track when visible and focused. Starting film through either control cancels music resume. Film pause, end or failure leaves music off until explicitly requested. A newer request wins over an old promise. Never mix two audible sources.
- **Album.** One ordered list supplies both featured indices and the complete viewer. New navigation invalidates pending decode callbacks. On failure keep position, navigation and a retry. On dismissal discard pending results. Use alt descriptions written from approved frames and hide decorative duplicates. Keep the index independent from the first five visible entries.

## Asset preparation and performance

The source files in `ASSETS.md` are for local review. Match the proposed slots to permitted assets before export. The following are production targets, not existing filenames or measured transfers. Use art-directed responsive sources, explicit dimensions or reserved aspect ratios, a modern compressed format with a compatible fallback and a correct `sizes` value. Never enlarge a small master to meet a nominal target.

| Asset | Preparation | Delivery target |
|---|---|---|
| A | Create a 4:5 M crop at widths 440, 720, 880, a 3:2 T crop at 768, 1280, 1888 and a 2:1 D crop at 1280, 1920, 2496 where originals permit. Check all closed masks and full frames. | Only high-priority image. Load one selected candidate, budget 250 KiB M, 450 KiB T/D. Avoid competing duplicate preload. |
| B and C | 4:5 at 400, 640 and 800, matched head scale and eye level. | Lazy, ≤150 KiB per chosen portrait on M. |
| D, F and G | D and F05 have separate wide and phone compositions. F01–F04 use the layout ratios. Prepare grid sizes from 320 through 1280, large versions up to 2000px long edge and G at 216/432. | Lazy thumbnails ≤120 KiB each on M, G ≤50 KiB. Request the chosen full image on demand. At most one neighbor after idle on an unconstrained connection. |
| E and music | Separate licensed film, poster, accurate captions for spoken content and a description or transcript. Verify phone decode and native controls. Confirm actual track and credit. | Poster near viewport, ≤180 KiB on M. No transfer of music or film bodies before the corresponding request. Omit inaccessible or unlicensed material. |
| A-motion | Optional 4s silent shot with identical first-frame alignment. | P3 only, ≤1 MiB chosen rendition, off on M, reduced data or reduced motion. Abandon if it misses O4. |
| Type | Approved local variable files per creative direction. Test accented names, fallback faces and all text styles. | Three current intended files total 125,780 bytes before any reprocessing. Preload at most the critical roman if profiling justifies it. |

**Proposed budgets.** On a cold 390px visit target ≤650 KiB transferred through first useful render with no input, including the letter, essential CSS, scripts and fonts. Through that same point on D target ≤950 KiB. Log any lazy reads started by the browser as part of actual transfer. If native lazy loading reaches too far, defer only nonessential enhancements, keep real links and preserve dimensions. Avoid an oversized animated layer, layout reads in a write loop and persistent `will-change`. A static mask is acceptable if a representative device cannot paint the reveal smoothly.

## Delivery roadmap

P0 covers truthful behavior and access. P1 produces the finished static composition. P2 carries the signature motion. P3 is expendable. The following phases are independently reviewable. Receipt of final content gates publication only. Continue engineering with labeled private fixtures.

### Phase 0 · P0 · Record the baseline and decisions

**Inputs and work.** At the actual starting revision inspect `index.html`, all four CSS files and scripts, fixture and `ASSETS.md`. Compare with the [audit](DESIGN_AUDIT.md) R1–R6. Capture current behavior at 1440 × 900 and 390 × 844 over an available local HTTP preview. Record the exact revision, browser, viewport and any unavailable check. Keep local and reference evidence distinct.

**Expected result and check.** No visual change. Preserve a guest-link example, event and map inventory, fixture order, media provenance and list of unconfirmed facts. Compare the date in the cover, details, script and imported calendar. Document contradictions even when creative work continues.

### Phase 1 · P0 · Restore a usable document

**Dependencies and files.** Phase 0. Use `index.html`, reset, fonts, main CSS, guest and main scripts. Remove the initial lock, timer montage and hiding defaults. Set the heading order, anchor offsets, essential rail, semantic schedule, named controls, visible focus and safe no-script behavior. Introduce token values and the three grids. Keep existing destinations.

**Expected result and check.** A quiet, legible letter and a readable schedule. With scripts disabled or a font blocked, scroll to the end, use Details and find the response method. With scripts on, try a direct RSVP link and a long name. Confirm the rail covers no target and refresh does not start a timer or sound.

### Phase 2 · P0 · Make the guest actions trustworthy

**Dependencies and files.** Phase 1. Use guest, main, RSVP, gallery, proposed dialogs, form and dialog markup, components CSS and review data. Implement the data contracts above, standardized layers and media coordination. Preserve all 16 fixture indices in review. Add a confirmed delivery integration only once its contract is known.

**Expected result and check.** Immediate usable form and schedule, clear preview status and working close and return controls. Test both attendance branches, unavailable feed, denied storage and clipboard, calendar parity on a known test event, a rejected play request, arrow wrap and Escape. No accidental request, false receipt or stuck lock. Log unresolved production transport separately.


### Phase 3 · P1 · Compose every still frame

**Dependencies and files.** Phases 1–2. Apply [layout sections 01–10](LAYOUT_PLAN.md) in HTML, main and components CSS, gallery and guest bindings. Prepare approved assets and update the asset register when available. Implement the letter and instant open state, paired profiles, memories, event rows, RSVP before gifts, natural-ratio cinema, five prints and signed closing. Preserve the functional tests from phase 2.

**Expected result and check.** The complete invitation stands on its own without motion. Compare both opening states with the coordinate table, test desktop side-by-side and mobile source order, inspect each face at the narrowest crop, verify the proposed type and color values and read the page with all imagery unavailable. Test both long and short guest names. Review in grayscale for hierarchy. Accept the still version before adding motion.

### Phase 4 · P2 · Choreograph the opening and reading

**Dependencies and files.** Phase 3 and a crop-safe picture or private test image. Use proposed motion, main, dialogs, gallery and scoped component styles. Add O1–O3 first, then S1, I1–I5 visual feedback and C1. Keep the functional portions of interaction cues from phase 2. Make cancellation, dynamic motion preference changes and page restoration work in the same change as each cue.

**Expected result and check.** The subject stays fixed as its surroundings appear. The paired prints align softly. Controls respond without a wait. Record at normal and reduced motion, sample the [capture sheet](MOTION_BLUEPRINT.md) and interrupt at each stage. Confirm the still version remains the fallback on a slow device or a failed API.

### Phase 5 · P3 · Evaluate the optional moving take

**Dependencies and files.** Phase 4, approved matched A-motion and transfer headroom. Use motion, media coordination, asset register and optional video markup. Compare an enabled and disabled recording on D/T. No other new effect belongs in this phase.

**Expected result and check.** A small natural movement in an otherwise settled scene. Reject the option on any visible cut, delayed start, audio, repeat, simultaneous film, unexpected network request or performance regression. The still image remains the default. Skipping this phase is a complete design.

### Phase 6 · P0 release check · Verify and package

**Dependencies and files.** Phases 0–4 and any retained optional work. Check the final served files, every URL, data path and permission record. Verify with approved test data through the actual integration or record the missing evidence. Compare against prior screenshots and the matrix below. Test the actual guest package independently of the demo. A static host can expose unlinked files, so exclude the fixtures, raw demo media and internal planning documents from public output without deleting repository originals.

**Expected result and check.** No visible test content, unapproved dates or claims of delivery. Explain any failed or unavailable check, its effect and the fallback. Provide a review report with dated evidence. Publishing, sending invitations and making transfers are separate actions outside this plan.

## Verification matrix

These are acceptance targets for later work. They are not results. Record passes, failures and unavailable checks separately.

| Area | Reproducible check | Pass condition |
|---|---|---|
| Browser and size | Exercise current Safari on an iPhone and macOS, Android Chrome on a real phone, desktop Chrome, Firefox and Edge. Record versions. Include an in-app browser used by invitees when available. Test 320 × 568, 390 × 844, 430 × 932, 768 × 1024, 1024 × 768, 1440 × 900 and 1920 × 1080. Rotate once with the keyboard open. | Core visit, Details, RSVP, media and dismissal work. Disclose emulation separately. No clipped controls, hidden address or horizontal page scrolling. |
| Breakpoints and type | Inspect 359/360, 699/700 and 1023/1024. Try 200% text, browser zoom to 400% from a 1280px-wide viewport, fallback fonts, accented and 100-character names and a long unbroken word. | Body at least 16px at normal settings, field text at least 16px, controls ≥44 × 44px, primary button ≥52px high. Names wrap, no collisions, visible keyboard focus. |
| Visual regression | Freeze the clock and fixture, wait for fonts and relevant image decode. Capture letter, open, profiles, story, schedule, both RSVP branches, menu, gifts, film, paired album, viewer and close at phone and desktop sizes. | At 1440 content x=96–1344, at 390 x=20–370. Opening boundaries within 1px at default scale. Other grid starts and gaps within 2px. Compare subsequent renders with the approved still baseline in the same browser. Inspect and explain changed regions. Never mask the layout to hide a regression. |
| Keyboard and reading order | Use Tab, Shift+Tab, Enter, Space, arrows and Escape. Spot check VoiceOver with Safari and NVDA with Firefox or equivalent. Check heading outline, field names, status and error announcements. | One main heading, no hidden focus stops, no focus behind an active dialog, focus returned on dismissal, no per-second spoken clock. Contrast targets ≥4.5:1 normal text, ≥3:1 large text, essential boundaries and focus. |
| Motion | Record D/T 1,200ms and M 900ms openings. Check intermediate samples, reverse S1 at three positions, interrupt with Details, resize, hide tab, change preference and restore history. | Timing within one display frame on an idle device. Fixed landmark within 1px. No automatic scroll, endless loops or cues on direct links. Reduced motion shows final states immediately. |
| Links | Try no query, `?to=Ana+Putri&max=2`, `?to=A%2BB%20100%25&max=1#rsvp`, whitespace, malformed escapes, `max=0`, negative, decimals and enormous counts. | “Ana Putri” with 1–2 options. “A+B 100%” with only 1 and direct RSVP. Bad data never throws, creates an unbounded list or produces a false named reply. Back retains query and destination. |
| Events | Test the clock before, at and after a known fixture instant. Import the calendar in the venue timezone and a second one. Open each map and compare its pin with the confirmed venue. | Same intended instant, correct local day and weekday, end after start, correct scope, timezone and destination. Expired clocks stop. No unresolved date is presented as final. |
| RSVP and guestbook | Test empty choices, either or both events, decline after selecting both, party changes, 500-character wish, empty wish, sharing off/on, double click, timeout, error, retry, slow or broken JSON, corrupted or denied storage. | Exactly one verified record per accepted test response, all selected fields correct, no private fields in public feed. Four wishes per page when available. Preserve drafts on failure. Preview only reports local outcome. |
| Gifts and media | Compare holder, account and select. Test copy success and denial with dummy data. Reject playback, pause music manually, background, play film, return. Open F01 and move left, step right, navigate rapidly and dismiss during decode. | Correct text including leading zeros. No real transfer. No surprise resume. Full images fit. Fixture wraps 1 → 16 → 1. Failed resources leave recovery and Close available. |
| Performance | Log three cold runs at 390 × 844 with 1.6 Mbps down, 150ms latency and 4× CPU slowdown. Measure first render transfer and median LCP and CLS. Profile opening and scroll separately at native speed on a representative phone. | Aim for median LCP ≤2.5s and CLS ≤0.1, input feedback within 200ms, no recurring main-thread work over 50ms in the motion path. Report measured values and settings. Lab feedback timing is not a field INP result. |
| Resilience and release | Block JS, image, font, observer, Web Animations API, media and network independently. Inspect served paths and actual outgoing requests. Recheck R1–R6 in the audit. | Readable facts and navigation survive. No stale overlay, missing essential action without explanation, demo data, uncontrolled audio, guest data in unrelated URLs or falsely claimed submission. Record any remaining release blocker. |

If the opening performs poorly, keep the still composition, remove O4 and S1, then use instant opening if necessary. On a content or delivery failure, keep unaffected sections working and identify the missing fact or integration. Do not use a visual effect to hide a failed operation.
