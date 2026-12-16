# Claude handoff · Rendy & Dinar

**Start here.** This package plans a significant layout restructure of the existing static invitation. When asked to implement it, keep its useful interactions and the couple’s information. The design is called **In two hands**. A guest receives a personal letter on ivory paper. Opening it widens a small photograph until the place around Rendy and Dinar becomes visible. The faces never move within the frame. A second small print closes the letter.

At any point a guest can go straight to **Details** or **RSVP**. This is the most important usability test. The most important visual test is whether the photograph still feels like one continuous moment.

## Read in this order

| Order | Document | Use it for |
|---|---|---|
| 1 | [DESIGN_AUDIT.md](DESIGN_AUDIT.md) | Baseline at `628c24e`, observations of Claire, evidence limits, specific problems and R1–R6. Recheck current files if the revision has changed. |
| 2 | [CREATIVE_DIRECTION.md](CREATIVE_DIRECTION.md) | Type, color, grid, photo assignments, wording and fallbacks. |
| 3 | [LAYOUT_PLAN.md](LAYOUT_PLAN.md) | Storyboard, wireframes, exact crop bounds, section order, responsive placement and interaction states. |
| 4 | [MOTION_BLUEPRINT.md](MOTION_BLUEPRINT.md) | Triggers, offsets, durations, curves, cancellations, device adaptations and motion-free states. |
| 5 | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) | Exact file responsibilities, data contracts, delivery phases, budgets, test matrix and acceptance thresholds. |

Use the approved couple facts over demo content. Use the layout plan for composition, creative direction for tokens, motion blueprint for cue timing and implementation plan for state and validation. The audit describes the old experience. The [Claire reference](https://groovepublic.com/claire/) sets a quality benchmark. Use the couple’s own art, writing and media.

## Build order

1. **P0 — Establish the baseline.** Record the working tree, revision and current phone and desktop behavior. Preserve unrelated changes. The existing audit documents a reference browser review and local crop calculations. Local screenshots, interactions and measured performance still need verification.
2. **P0 — Make the page usable.** Remove the initial lock and timed loader. Put Details and RSVP on an always-available paper rail. Restore the readable document, query handling, focus, accurate dates, honest form states, dialog coordination and media control. Keep existing anchors and test without scripts.
3. **P1 — Compose a finished still edition.** Build the closed and open letter, paired portraits, years, schedule, reply, wishes, optional gifts, film, five visible photographs, complete viewer and closing. Check every state at 390 × 844 and 1440 × 900 before animating.
4. **P2 — Add the directed motion.** O1–O3 take 1,200ms on desktop/tablet and 900ms on phones. Use the same image throughout. S1 is limited to the two desktop portraits. C1 touches only the last print. Apply I1–I5 to the already working controls. Retest with motion reduced, interruptions and a slow device.
5. **P3 — Consider only the optional four-second matching take.** Default off. Skip it if a cut, delay, data cost or mismatch is perceptible. The still edition is complete without this shot.
6. **P0 — Review the guest build.** Run the full verification matrix, distinguish private fixtures from approved content and report evidence before release. Keep publication and sending invitations separate.

## Decisions already made

- Keep the current static stack. Use semantic HTML, CSS Grid, small classic scripts, Web Animations API, IntersectionObserver and frame scheduling. No framework migration, mandatory animation dependency or custom scroll engine.
- Use Playfair Display and Inter, warm paper and night surfaces, and a wine-red italic ampersand. No glass greeting card, loading percentage, marquee, moving background copy, repeated generic reveals or automatic music.
- One shared opening at `#home`. Desktop names left and print right, phone names above the print. At 390px the print is 175 × 218.75px inside a 350 × 437.5px final frame. Only the mask changes. Use the planned linear or text fallback when the crop fails.
- Keep Dinar Nur Izzah first in the profiles, then Rendy Kharisma Aksmala. Display “Rendy & Dinar” together. Preserve existing Instagram destinations pending confirmation. Use English as the working language. Never supply private memories, personal quotations, family details or faith language on the couple’s behalf.
- Keep `#profile`, `#groom`, `#lovestory`, `#weddingevent`, `#rsvp`, `#weddinggift`, `#gallery` and `#thanks` when the corresponding material is present. Move RSVP ahead of gifts in source order. Preserve `to`, `max`, the guest interface, both attendance paths, event selection, party size, optional wish, four-item pagination, copy, film and wraparound gallery behavior.
- Use direct paths for maps, calendar and replying. Never require guests to wait through the letter, install an app, play audio or share a public wish. Use fixture data only in a clearly identified private preview.

## What still needs a real answer

Keep work moving with the documented fallbacks. Ask the couple for the facts in the middle column before publishing the affected content.

| Audit risk | Confirmation needed | While unresolved |
|---|---|---|
| R1 · Day | Final year and dates, timezone, event labels and start/end times, venue and pins, calendar scope, dress guidance and stream. The cover says 21 August, details say 20 August. The script and calendar point to different days in 2026. | Keep discrepancies in review notes. No live countdown, calendar export or claim that either date is correct. |
| R2 · People and words | Preferred language, names and family lines, religious reading choices, roles, social links and three real milestones. Ask each partner for one small ordinary thing they would miss about the other. | Keep the original material in review. Omit unapproved passages and sample congratulations from the guest edition. |
| R3 · Replies | Where replies go, who can respond, how many guests each invitation covers, whether wishes are public and how to test delivery. | The current site stores replies in the visitor’s browser and drops event choices and party size. Label the preview. Require an approved reachable response method for release. |
| R4 · Gifts | Whether to include gifts, verified account holders and numbers, and any confirmation destination. | The sample bank records and recipient choices differ. Exclude from guest delivery until approved. Never make a test transfer. |
| R5 · Media | Cleared photos and alternatives, credits, film, captions and actual music. The page uses a different track from the asset notes. | Use the text edition or cleared stills. No demo photos of another couple, borrowed film or unapproved track in public output. |
| R6 · Type and access | Confirm font permissions and rendering with the actual guest text. | Use system fallbacks where needed. No invisible content awaiting fonts, a script or an observer. |

## Evidence to return after implementation

- List changed files, phase reached, retained behavior and any departures with reasons. Identify which data is private preview data and what is still needed for release.
- Supply matched desktop and phone captures of the closed letter, open frame, portraits, Details, RSVP, album and ending. Include a short timing record and reduced-motion check. Distinguish physical device tests from emulation.
- Report the guest-link cases, keyboard path, dialog restoration, two attendance branches, error recovery, timezone/calendar comparison, permission checks and measured performance. For a delivery claim, use evidence from an agreed test destination with fictitious data.
- Say what was skipped or could not be verified. Never report a saved local wish as a delivered RSVP or a visual change as a verified integration.

The planning package changes no application source. Begin implementation only under the separate implementation request.
