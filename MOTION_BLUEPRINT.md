# In two hands · Motion blueprint

**Keep the couple still while the frame opens.** In the closed print, remember the distance between the two faces. In the full scene that distance must be unchanged. A small shift beside the reading and a single settling print at the end are the only other narrative movements. The guest sets the pace everywhere else.

These are proposed timings for the [layout](LAYOUT_PLAN.md). Measurements of the existing site and reference are in the [audit](DESIGN_AUDIT.md). All times below are milliseconds. D, T and M use the [creative direction](CREATIVE_DIRECTION.md) breakpoints.

## Motion vocabulary

| Name | Curve | Use |
|---|---|---|
| Clear | `cubic-bezier(.4,0,1,1)` | Remove the letter quickly, with the print held. |
| Open | `cubic-bezier(.65,0,.2,1)` | Slow first change of the edges, decisive middle, soft arrival. |
| Settle | `cubic-bezier(.22,1,.36,1)` | Caption, last photograph and dialog entrance. |
| Direct | `cubic-bezier(.2,0,0,1)` | Small pointer feedback. |
| Linear | `linear` | Crossfades, backdrops and position linked to scroll. |

Translation values are CSS px. Positive Y is down. Unlisted transforms are identity, rotation is always zero, opacity defaults to 1, delays and stagger default to 0. No blur, spring, letter splitting, flashing cursor, bouncing prompt, custom wheel handling or perpetual animation. All controls work as soon as they appear. Set functional state first. Visual completion never grants permission to read or act.

## O · The same instant, wider

**Arrival.** Show the addressed letter as soon as the HTML is readable. No entrance cue, automatic sound, timer, dimmer or percentage. Reserve the image dimensions before download. Use an ordinary fragment link to continue into the invitation when enhancement is unavailable. With full motion, a valid crop, a decoded still, stable dimensions and a supported inset animation, enable the reveal on explicit activation only. The whole page remains scrollable in both states.

**Time zero** is a click, tap, Enter or native button Space activation of Open invitation. Use one activation listener. In the enhanced version give the control native button behavior. Let the unenhanced link retain link keyboard behavior. Mark opening as requested immediately. Repeated activations are harmless. Do not add a history entry for an animation.

| Cue and intent | Initial → final | D/T delay + duration | M delay + duration | Curve and implementation |
|---|---|---|---|---|
| O1 · Make space on the paper | Closed label, cover title, date, guest, courtesy and action as one group. Opacity 1 → 0 with no translation. Print and rail unaffected. | 0 + 160 | 0 + 120 | Clear. One opacity animation on a presentation layer. Remove its tab stops at activation. |
| O2 · Reveal the surroundings | A stays at its final size. Animate only the rectangular inset below to zero on every side. | 160 + 920 | 120 + 680 | Open. Web Animations API on the single clipping wrapper. The last visible letter pixel clears before expansion. |
| O3 · Sign the scene | Caption group at opacity 0, Y +12 on D/T or +8 on M → opacity 1, Y 0. Signature and date together. | 760 + 440 | 560 + 340 | Settle. One group animation beneath A. The edges are still finishing as the eye drops to the names. |
| O4 · Optional breath | Matching silent take at frame zero above the identical still → one natural 4,000ms playback, hold last frame. No opacity transition. | 1,200 + 4,000 | Off on M | Native 1× playback only if already ready at the cue. Optional P3. No delay to O1–O3 for film. |

**O2 geometry.** Use `inset(top right bottom left)` relative to the final box. D begins at `7.5% 13% 17.5% 57%`, T at `11.25% 10% 21.25% 54%`, M at `25% 25% 25% 25%`. End at `0% 0% 0% 0%`. Interpolate all four values using the same eased progress. No zoom, pan, change of `object-position`, change of source, corner radius, shadow or scroll during the cue. Keep the rail and the first night boundary stationary.

### Capture sheet for the opener

| D/T | M | Expected picture |
|---:|---:|---|
| 0 | 0 | Whole letter, small print. The visual response begins in the next frame. |
| 160 | 120 | Letter clear. The original print remains fully opaque with unchanged bounds. |
| 620 | 460 | Half of the allotted expansion time. The easing is nonlinear. The subjects hold position and the surrounding place is visible. |
| 760 | 560 | Caption begins. No closed-state lettering remains. |
| 1,080 | 800 | Corners of the open scene reach the grid. |
| 1,200 | 900 | Caption is fully at rest. Core opening finished. |
| 5,200 | — | Only where O4 was enabled, the matching silent shot has stopped. |

**Staging and semantics.** Use a stable outer grid that reserves both states. Keep one real heading. At activation commit the open heading and date to the accessible tree. If a visual copy of the closing letter is needed, make it transient, inert, hidden from assistive technology, free of duplicate IDs and pointer-transparent. Never clone a working form or a second image request. Move focus from the retiring trigger to a stable named opening region with `preventScroll`. Give keyboard focus a visible outline outside the crop from the first frame. Never move focus again at animation end. Remove transient layers when completed or interrupted.

**Continuity rules.**

- Use one common animation clock for O1–O3. Schedule the offsets above together with the final CSS state beneath them. The layer for A must keep the starting inset throughout O1. Use backwards fill until each delayed start. Remove the temporary O1 letter as soon as its fade ends so it cannot flash back into view. Clear remaining effects after the final frame. No nested countdowns or dependence on a single finish event.
- If a cue is running, settle immediately on Details, RSVP, a menu target, an incoming deep link, Back/Forward restoration, focus leaving the opening or deliberate scrolling away. Honor the chosen target and native scroll position. Never replay this opening on scrolling back. A guest can scroll past a still-closed letter without triggering an animation.
- A fresh unfragmented visit can show the letter again. A deep link into the invitation starts with the open layout already committed, no animation. Preserve the guest query. On resize that changes the image box, orientation change, font reflow that breaks the cutout, tab hiding, cancellation or motion preference change, settle to a readable open state. Release listeners and temporary style hints.
- If A has not decoded when the button is pressed, make the final caption and content immediately available. Show the still in its reserved box when ready with no late reveal. On error collapse to the typographic version. A composition without a safe crop opens instantly. No mask support, reduced motion or failed animation initialization also means instant opening.
- O4 is decorative. Keep it off by default. Never fetch it on first paint. Only consider a matched, approved shot after explicit opening on a capable D/T device with no data or motion constraint. If it cannot start at the cue, skip it. A late decode must never startle a reader. Stop on leaving the opening, hiding the page or starting other media. On rejection keep A. Do not repurpose the existing film, reverse the take or loop it.

## S · The reading

**S1 — Both portraits come to rest beside one reading.** This is the sole scrubbed passage. On D, with two cleared portraits and enough room, let B enter 16px lower and C 16px higher than their final top edges. They meet on one line while the words remain still in their column. Each frame travels as a whole, including its crop. Text, divider, profile names and focus targets follow normal document flow. Keep at least 24px between a moving frame and text by reserving 16px of extra travel on each exposed side. No clipping of a face. Never pin the reading.

| Property | S1 specification |
|---|---|
| Trigger and coordinates | Use the untransformed top of the paired image row. Let H be the visible layout height below the sticky rail and y the row top measured from that rail’s lower edge. If the rail is in flow, use the viewport top. |
| Range | Start at y = 0.90H and finish at 0.25H. Progress p = clamp((0.90H − y) / (0.65H), 0, 1). |
| Mapping | B translates by +16 × (1 − p) px and C by −16 × (1 − p) px. At 0.575H they are +8 and −8. No scale or opacity change. |
| Duration and repeat | Driven strictly by distance. Zero delay, stagger and smoothing. Linear both ways, clamped beyond the range. No trailing animation when scrolling stops. |
| Conditions | D only with H ≥ 600px and both photos. T, M, stacked, missing media, zoom collision or reduced motion all use Y 0. Restore the static spacing when the effect is disabled. |
| Implementation | Observe proximity with IntersectionObserver. Within one viewport of the row, coalesce passive scroll and resize notifications into one requested frame. Read geometry once, write both transforms, stop. Reset on layout changes and page restoration. If observers fail, use the aligned static composition. |

At 1440 × 900 with a 64px rail, H is 836px. Measured from the **window top**, the start, midpoint and finish are 816.4, 544.7 and 273px. Do not subtract the rail twice. Confirm that both photographs are level at the last sample in either direction.

## Still passages

Cut between paper and night at the physical section edge. No fixed overlay changes the background. The divider and ampersands never draw themselves. The color print in the story, the years, event headings, clock, links, reply, guestbook, gift row, film poster, gallery grid and thank-you text are visible whenever reached. Remove generic `[data-reveal]` hiding. No cascade on the way down and no re-hiding on the way up.

Change countdown digits in place using tabular numbers, at most once a second, without announcing every tick. A paused or hidden page recomputes on return. Show attendance fields, errors, submitted results, copy feedback, new pages of wishes and selection marks immediately. Do not animate input height, scroll a guest away from an error or shift focus to decorative content.

## I · Interaction feedback

| Cue | Trigger, target and purpose | State, time and curve | Scope and fallback |
|---|---|---|---|
| I1 · Intent | Fine pointer enters or leaves a primary button or text action | Button background thread ↔ ink with constant paper text. Paper links ink ↔ thread, night links milk ↔ rose. 140ms Direct both ways. Underline stays. | CSS color transition, no delay. On touch use instant pressed color. Apply a 2px contrasting focus ring with 3px offset immediately. No scale. Disabled and busy states change immediately. |
| I2 · Enter a layer | Activate Menu, View gift details or a photograph. Keep the origin visible behind the first two. | Menu/gift backdrop opacity 0 → .48 over 160ms Linear. Paper panel opacity 0 → 1 and Y +8 → 0 over 200ms Settle. M uses +4 and 160ms. Viewer uses only night backdrop 0 → 1 over 160ms Linear and immediately usable controls. | On each open, delay 0. No row stagger. Call modal behavior and place focus first. Initial photo appears fully when decoded. On Close, Escape, true backdrop click or destination choice, dismiss immediately, cancel pending effects and restore focus or follow the link. No fading locked page. |
| I3 · Look closer | Fine pointer hovers a selected print | Image only, scale 1 → 1.025 around its approved focal point over 360ms Settle. Exit to 1 over 220ms Direct. Clip to the print. | Repeat on hover, never on coarse touch. No scaling where it would clip a face. Keyboard has an immediate visible frame on the link. Touch opens on first tap. |
| I4 · Turn one page | Previous, Next or an arrow key in the open viewer | Hold the old complete image while the requested one decodes. Crossfade in a fixed contain box over 160ms Linear, 120ms on M. Incoming opacity 0 → 1 over the previous layer, which is removed on completion. | No autoplay, slide or wraparound flyback. The latest index wins. Clear the outgoing layer on interruption. Announce the actual position once the current image or its explicit error is ready. Keep focus on the requesting control. |
| I5 · Media | Guest enables music or plays the film via custom or native controls | No tween. Poster remains until playback. Use actual play, pause, ended and error events to set controls immediately. Return to an available replay action on end. | All modes. No unsolicited audio. Film takes precedence over music. User pause persists through focus changes. A blocked play request leaves a usable control and explanation. |

Animation in dialogs and viewers is decorative. Native modal focus containment or its equivalent, focus return, scroll restoration, a visible close button, background isolation and normal keyboard navigation must work at 0ms. Preserve the viewer and form controls even if the visual effect throws. Set copy confirmation immediately and keep it readable until a new copy action or dialog close. Never animate success for an unconfirmed result.

## C · The small print returns

**C1 — The last frame settles.** When the top of G first enters the upper 85% of the usable area below the rail while scrolling forward, animate the print once from Y +8px to 0 over 420ms Settle. On M use +4px and 300ms. Opacity stays 1. No delay, stagger, scale, reverse or movement of the signature. Create the effect only when triggered. Use an observer with a bottom inset equal to 15% of usable **height in pixels**, recalculated after resize. Unobserve on first entry. If G is missing, A is reused, the visitor jumps straight to the closing, the image is late or the observer is unavailable, leave the print still. After this there is no further narrative motion.

## Reduced motion and verification

With `prefers-reduced-motion: reduce` from load or at runtime, set all decorative durations and delays to zero, disable smooth scrolling, skip O4, S1, C1, image scaling and transitions, and swap viewer images immediately on decode. The closed letter may still open with one action. Show its final frame in the same event turn. A visitor can still play the film or choose music. On changing back, do not restart completed cues. Install only eligible future effects.

Test on a cold page, warm page and direct `#rsvp` visit. Compare the capture sheet with a slowed recording using page-relative frame times. Check the same face landmark before, during and after O2 to within 1 CSS px. Check the rail and night boundary to within 1px. Verify offsets and durations within one display frame on an idle trace. In a throttled run prioritize immediate access and clean completion. Test cancellation during O1, O2 and O3, reverse scrolling through S1, fast double Next followed by Escape, a failed image decode and toggling reduced motion mid-opening. The page must end with one accessible title, no abandoned layer, focus loss, permanent clipping or background lock.
