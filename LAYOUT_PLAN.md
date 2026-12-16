# In two hands · Layout plan

The first photograph answers two questions. The small crop shows **who**. The open frame shows **where they are together**. The guest who only needs an address can reach it before either photograph loads.

Use [Creative direction](CREATIVE_DIRECTION.md) for exact type, color and spacing tokens, [Motion blueprint](MOTION_BLUEPRINT.md) for cue IDs and [Implementation plan](IMPLEMENTATION_PLAN.md) for data, performance and tests. These are design targets. The [audit](DESIGN_AUDIT.md) records the current page and its unresolved facts.

## A guest’s journey

| Moment | Picture and point of attention | Movement and transition | Feeling to aim for |
|---|---|---|---|
| The address | A small slice of a color photograph on paper, the two names, then the guest’s own name | No wait. On a phone the print sits between the names and the salutation. | Someone thought to invite me. |
| The room | The two faces stay in exactly the same place as more of their surroundings come into view | The letter clears. Four edges open. The names settle below the scene. | I have been let into this moment. |
| Two people | The paper ends. The eye finds a short reading between two monochrome portraits, then a sentence from each partner. | On a wide screen only the pictures shift slightly relative to the text. On a phone read down, one person at a time. | I recognize something of them. |
| A place they share | Color returns with one wide detail, then three years on a common line | The eye goes from landscape to words. The last memory ends on dark paper. | I understand how they got here. |
| The day | A large date, the two event rows, addresses and a reply | A hard cut to ivory. Everything stays still while the guest makes plans. | I know where to go. |
| A reply | A personal name, a short response, an optional note, then other guests’ words | Native controls respond immediately. Gift details sit behind a separate text action. | I know what happened to my reply. |
| The album | Film if available, then five selected pictures, from two people in a place to a quiet detail | The visitor decides when to play, browse or stop. The last wide frame gives way to paper. | I want to linger. |
| A signature | A small picture of the next instant, then a thank-you in the guest’s name | One final small movement. The names and links stay fixed. | The couple has signed the invitation. |

The short path is **Details → Open map / Add to calendar** or **RSVP → attendance → response**. Both start at first paint. Neither depends on opening, music, scrolling through the story or visiting the gift section.

## Reading the plans

D means 1024px and above, T means 700–1023px, M means below 700px. Column numbers include both ends. Measurements are CSS px at the default root size. Use the matching `--type-*` token for each named text style. Group and chapter mean `--group` and `--chapter`. Do not add adjacent chapter gaps together. Use real headings and logical source order in every mode. Optional material leaves no empty strip, link or offscreen stop.

### Desktop wireframe · 1440 × 900

Each pair below spans two of the twelve columns. Adjacent cells with the same label form one uninterrupted area. This is a placement guide. Exact bounds for the opening follow below.

| Band | 1–2 | 3–4 | 5–6 | 7–8 | 9–10 | 11–12 |
|---|---|---|---|---|---|---|
| Rail | Menu |  |  | Details | RSVP | Sound |
| Closed | Rendy | Rendy |  |  | Print A |  |
|  | & Dinar | & Dinar |  |  | Print A |  |
|  | Date, guest | Guest |  |  | Print A |  |
|  | Open |  |  |  |  |  |
| Open, same space | A | A | A | A | A | A |
|  | Signature | Signature | Signature |  | Date | Date |
| Night | Dinar | Dinar | Reading | Reading | Rendy | Rendy |
|  | Voice B | Voice B | & | & | Voice C | Voice C |
|  | Place D | Place D | Place D | Place D | Place D | Place D |
|  | Year | Title | Title | Memory | Memory | Memory |
| Paper | Date | Date | Date | Time | Address | Address |
|  | Reply | Reply | Reply |  | Wishes | Wishes |
|  | Gift | Gift | Gift |  | Gift action | Gift action |
| Night |  | Film | Film | Film | Film |  |
| Paper | F01 | F01 | F01 |  | F02 | F02 |
|  | F03 | F03 |  | F04 | F04 | F04 |
|  | F05 | F05 | F05 | F05 | F05 | F05 |
| Close |  |  | Print G | Print G |  |  |
|  |  | Thanks | Thanks | Thanks | Thanks |  |
|  |  |  | Signature | Signature |  |  |

### Phone wireframe · 390 × 844

| Band | Left half | Right half | Reading order and measure |
|---|---|---|---|
| Paper | Menu | Details · RSVP · sound | One 56px rail. Flex layout, actions sized to content. |
| Cover | Rendy & Dinar |  | Centered across 350px. A small centered print, date, salutation, courtesy and button follow. |
| Open | A | A | Same 350 × 437.5px image box, then centered signature and date. |
| Night | Reading |  | Full measure. B, Dinar, her words, divider, C, Rendy, his words. |
| Story | D | D | One 350 × 262.5px print. Year, title and text on three stacked lines or groups. |
| Paper | Date |  | Both events stack. Time before address. Map and calendar wrap. |
| Reply | Form |  | Full measure before wishes and gifts. No image to pass first. |
| Cinema | E | E | Play on demand, natural proportions. |
| Album | F01 | F02 | Pair, then F03 and F04 with emphasis reversed, then F05 across both. |
| Close | G |  | Centered print, thank-you, signature, Details and RSVP. |

## 01 · One opening in two states

Replace the current timed `#section-intro`, frosted `#section-cover` and film marquee at `#home` with a single in-flow opening. Keep `#home` as its outer destination and `#section-cover` as an inner target. Keep `#btn-lets-open`. Route any old intro fragment to the top. There is one accessible `h1`, one guest greeting, one date source and one responsive photograph. The paper behind the small print is also the paper behind the open picture.

**Composition.** Put an image at its final size from the outset. The small print is a rectangular window onto it. The percentages below describe the displayed image box, after art direction. Inset order is top, right, bottom, left. Image position and scale remain fixed during the reveal.

| Mode | Full image W × H | Closed inset | Print center | Top gap below rail |
|---|---|---|---|---|
| D | Grid width × 0.5W | 7.5%, 13%, 17.5%, 57% | 72%, 45% | 40 |
| T | Grid width × ⅔W | 11.25%, 10%, 21.25%, 54% | 72%, 45% | 32 |
| M | W = min(440px, grid width), H = 1.25W, centered | 25% on all edges | 50%, 50% | 24 |

**Crop checks.** At 1440 the final image runs from (96,104) to (1344,728). The print runs from (807.36,150.8) to (1181.76,618.8). At 768 it is 247.68 × 309.6 within 688 × 458.67. At 390 the full scene runs from (20,80) to (370,517.5), with the 175 × 218.75 print at (107.5,189.375). At 320 the print is 144 × 180. These are geometry checks, independent of any still to be supplied. Keep faces and hand contact at least 6% inside each print edge. Reject a crop that loses a face, even on a single breakpoint.

**Closed letter.** D uses columns 1–6 and T 1–4, vertically centered against A. Left align the label “The wedding of”, then 12px, the cover heading split after Rendy, 16px, the date in UI type, 24px, the greeting in note type, 8px, the spelling courtesy in small muted type, 24px, then the primary button “Open invitation”. Wrap the greeting by word. At M place the label and single-line cover heading with 8px between them on the paper above the print. Center them horizontally and leave at least 12px clear above the photo. Start the date 20px below the print. Use 16px to the guest, then the same courtesy and button gaps. Use a full-width button through 359px, intrinsic width above. Let the last lines use the space reserved below A.

**Open letter.** The caption starts 24px below the full image. On D/T set the signature left and date right, aligned on the last baseline. Stack at an 8px gap if they cannot share a line. On M center and stack them. Reserve the larger of the closed and open compositions in normal flow with shared grid tracks. Keep one group of paper below the taller state. No height animation, fixed page overlay or forced scroll. The warm black reading starts immediately after this margin. See cues O1–O4.

**Fit takes priority.** Leave at least 12px between any letter content and the cutout. If font changes, long text or zoom would break this clearance, switch to the linear version. Stack heading, whole inset photo, date, greeting, courtesy and action with 16px gaps. Opening then shows the whole approved picture instantly with the caption. With no usable A keep a centered letter and let the action continue to the first available reading or profile. No blank box or fake animation. A short phone may scroll to the button. The two rail shortcuts stay available.

## 02 · Navigation and sound

The floating menu currently changes contrast against only one section. Replace both floating controls with a sticky paper rail, ink text and one bottom rule. Give it the page measure and edge spacing, height at least 64/60/56 plus the top safe area. At left put Menu. At right place underlined Details, RSVP and, when licensed, a 44px music control with a visible on/off mark and an accessible action label. Gaps 24/16/8. Never abbreviate RSVP further or hide Details inside Menu. Allow wrapping and use the measured height for anchor offsets, plus 16px. In short landscape or at zoom where the rail occupies over one quarter of the visible height, let it scroll in flow.

Keep `#btn-menu` and `#popup-nav`. Use a centered paper panel up to 560px, 32px padding on D/T, 20px on M. Heading “Menu” in note type, Close at top right. One 52px minimum ruled row per target, in document order, with an ink label and a decorative arrow. Link to Home, Couple, Story, Details, RSVP, Gifts, Film, Photos and Thanks when present. Couple goes to `#profile`. Preserve `#groom`. Give the existing film section a new `#film` target. No extra instructions or duplicate menu header. The whole row is the link. Use the shared overlay and focus rules in [Motion blueprint](MOTION_BLUEPRINT.md), cues I1, I2 and I5. Music stays off until explicitly requested.

## 03 · The reading and two voices

The hero quotation competes with a film and a second strip while each person takes a full screen. Put both people in one dark spread. Keep both existing readings available for review. Use a single approved short reading as the center, ideally 12–22 words. An approved second or unusually long passage follows the spread in an ordinary blockquote at body size, max 52ch, with a small citation. Preserve the exact approved wording. If neither is wanted, keep the divider alone.

- **D** — After one chapter of night, place B in columns 1–4, the reading in 5–8 and C in 9–12. At 1440 each area is 400px. Center the reading at the mid-height of the photos in milk, with a quiet citation 16px below. Follow with 32px, then a rose italic ampersand at 40px flanked by 40px hairlines, each 12px away. Keep it decorative. If the text grows, allow the row to grow. Keep the outer frames aligned at the top. Cue S1 moves the prints inside reserved space and never into the reading.
- **T** — Center the reading above the two equal 4-column portraits with a group gap. Put the divider under the citation. No relative travel. If either portrait column falls below 280px of usable width, stack as on M.
- **M** — Center the reading above Dinar. Stack the complete profiles in source order. Center the divider between them with one group of space on either side. Allow 100% width up to 400px for each portrait. At 390 each is 350 × 437.5. No title printed over a face.
- **Both people** — Use matching 4:5 frames. Below each allow 24px, role in label type, 8px, full name in name type, 12px, approved family lines in small quiet type and a named, underlined Instagram link with a 44px target. Retain the corresponding destinations in `index.html`. Use the first name on its own line for both when either full name wraps. Left-align the profiles under their images. Add each partner’s approved sentence in italic note type 24px below the biographical text, at most 28ch. No invented quotations or filler for one missing voice.
- **Fallback** — Keep `#profile` and `#groom` on the corresponding profile groups. With one approved shared portrait in place of B/C, put it above both bios at natural ratio, max 720px, and keep the reading above it. With no portraits, use the same two text columns and a centered reading above. No unused image tracks. One shared chapter gap leads to the story.

## 04 · The place and the years

Replace the repeated square portrait, staggered alignment and oversized background word. Bring the current adjacent timeline inside `#lovestory`. Head it “Our story” in chapter type. After 24px use D, a color photograph of the actual setting or object the first memory mentions. Give it all columns, 2:1 on D/T and 4:3 on M. If approved, put a place caption 8px below in quiet small type. Use the image’s real location only. Let the change from monochrome to color do the work. No overlay, parallax or animated counter.

After one group, present the three reviewed milestones as an ordered list on night. Use a thin rule above each row and 32/24/24 vertical padding. D uses columns 1–2 for year, 3–6 for title and 7–12 for prose. T uses 1–2 for year and 3–8 for title plus prose. M stacks all three with 8px then 12px gaps. Align starts. Use rose label years, milk note headings and body text up to 55ch. Preserve the 2023, 2024 and 2025 draft entries in review. Replace the duplicate title only with a verified detail. If none are approved, omit the chapter and its menu item. After one group, cut cleanly to paper.

## 05 · Details and countdown

The oversized looping prompt currently separates a detached clock from conflicting event dates. Make `#weddingevent` the first place where time matters. Start with one chapter of paper. Anchor the heading itself below the rail. No entrance animation. Use one source for the cover, date block, event rows, RSVP choices, countdown and calendar exports. See R1 in the audit before assigning any date.

| Component | D | T and M |
|---|---|---|
| Heading and date | Columns 1–5, with 6 as space. “Wedding details” in note type, 16px, weekday in UI, day and month in date type, year and timezone in UI. | Full width. Use the same hierarchy. Break between day and month when necessary. |
| Clock | 32px below date. Four even tracks, tabular 26px numbers, 12px units. | 24px below date. At 320 use 22px numbers and short labels. At large text reflow to two pairs. |
| Events | Columns 7–12. Start level with heading. Inside each ruled row give two of six columns to time, four to venue and actions. | Start one group below clock. T uses 2 + 6. M stacks title, time, venue, address and actions. |
| Further details | Continue in the event column. | Continue full width in the same order. |

Each event gets a note heading across the row, 12px, a timezone-qualified start and end in UI medium and the approved venue followed by a selectable, wrapping address in UI. Allow 8px between the time and venue when stacked. Give each row 24px top and bottom. Use **Open map** and **Add to calendar** as text actions with 12px gap and 44px hit height. Include the event name in accessible labels. If one approved combined calendar file covers both events, put a single clearly scoped control below the pair instead. Repeat dates in rows for multiple days. Recompute weekday from the agreed local date.

Keep the two current event slots. Preserve the dress note with text names for approved colors and optional 20px flat samples 8px apart. The virtual attendance row follows, with time and a real stream action or an approved availability note. Never publish a guessed link. If details are unknown, identify them explicitly in private review. At the target time stop the clock. Keep date, times and links visible. Use no animated digits. One chapter gap leads to RSVP.

## 06 · The reply and guestbook

Put `#rsvp` before `#weddinggift`. The current tiny cards, colored attendance badges and URL instructions compete with the decision. Keep the form on paper. D uses columns 1–6 for the reply and 8–12 for the guestbook, aligned at the first heading. T stacks within columns 2–7. M uses all columns. On stacked layouts leave one group after the form. When there is no public guestbook, keep the form left aligned, max 612px, with no second heading.

**Form.** “RSVP” in chapter type, then 16px to one body sentence about the reply destination and any verified deadline. Leave 24px before the first field. Use visible UI labels 8px above the control, 24px between fields, 48px minimum field height, 12px internal padding, a 1px edge boundary and a 120px minimum resizable message area. Use the same paper ground. Show small counters aligned to the end without covering labels. Make the primary action full width on M.

1. Full name, up to 100. Keep the name from a valid personalized link read-only. Avoid displaying the URL mechanics. Resolve missing or invalid names per the handoff before enabling a real reply.
2. Attendance, with the existing attending and declining values and an unselected initial state. Use a native select. When attending, show a labeled checkbox group and party size immediately below. At least one event is required. Align boxes to the first line, make each entire row a native label, and show each change once. When declining, hide and disable both dependent fields.
3. Optional wishes, up to 500. Explain who can see them. Where public posting is enabled require an explicit unchecked sharing choice. Keep attendance, event choices and party size private.
4. Show a delivery-specific action and an inline result. Use “Save on this device” in the private demo with an explicit local-only explanation. Reserve “Send RSVP” for a confirmed delivery path. Keep input on failure, mark the relevant field, and focus the first invalid control. Provide a retry without duplicating an accepted response.

**Guestbook.** Use “Wishes” in name type, then 24px. Keep four entries per page. Separate them by a rule with 16px padding, an Inter 600 name, 8px and a wrapping body message. No public attendance pills. Keep working pagination with explicit Previous, current page of total and Next. A page change updates the count and leaves focus in the guestbook. Show distinct empty, loading and retry states as ordinary text. The feed may fail independently. Nothing in this section waits for animation or an image. A group gap and rule lead to gifts.

## 07 · Optional gifts

Replace the standalone solicitation with a short, quiet row below the response. D uses columns 1–7 for a note heading and a single approved sentence, 9–12 for an end-aligned **View gift details** button styled as a link. T uses 5 + 3. M puts the action 16px below the copy, left aligned. Keep 24px above and below on paper. If unapproved, leave this section out of guest builds. Retain the feature and fixtures in private review.

Retain `#btn-open-gift`, `#popup-bank` and `#gift-confirm-form`. Use a 960px maximum paper dialog, 32px inset, two equal tracks with a 32px gap when the inner width is at least 720px. Otherwise stack with 20px padding and 24px gap. Put Close in the persistent dialog header. For each account list holder, bank, then the selectable number in tabular UI text. Use one **Copy number** control with recipient-specific accessible text. Feedback must distinguish copied, unavailable and failed. On failure leave manual selection available. Generate both the rows and select choices from one approved list.

Keep name, recipient, amount and optional note only where confirmation has an agreed destination or in clearly labeled preview. Preserve data across failure. Never imply a transfer or confirmation succeeded based on a click. Use the reply field dimensions. Cue I2 handles the panel. Closing returns to the trigger. One group of paper leads to the cinema, or one chapter to the album if film is absent.

## 08 · Film

Retire the second cover crop of the hero loop. Place `#film` on a full-width night mat with one group above and below. Use columns 2–11 on D, all on T/M. Keep E in its true aspect ratio, no cropping. Under the frame at 16px place **Watch our film** and the actual duration in UI type on the left, with captions or descriptive transcript access on the right. Stack at 8px on M. Use real controls, one play path per state and no duplicate focus stop over the poster. Leave native controls usable if enhancement fails. Playback is intentional. Request music separately after the film if the guest wants it again. Cue I5. If E is unavailable, omit this band and continue to the gallery without a black spacer.

## 09 · Five prints and a complete album

Replace the uniform masonry run in `#gallery-masonry`. Start `#gallery` with one chapter of paper, “Photographs” in chapter type and 32px before the first pair. Keep 32/24/16px between rows. Each pair is a grid with bottom edges aligned in the first row and top edges aligned in the second. Keep photo and optional ordinal together. No text over photography. Numbers are small muted, 8px below the print. Use a count from the actual collection.

| Slot and proposed approved subject | D columns | T columns | M | Crop |
|---|---|---|---|---|
| F01 · Both people in their surroundings | 1–6 | 1–4 | First 58% of usable pair width | 4:5 |
| F02 · A gesture or personal detail | 9–12 | 6–8 | Remaining 42% | 1:1 |
| F03 · A quiet look away | 1–4 | 1–3 | First 42% | 4:5 |
| F04 · A shared laugh | 7–12 | 5–8 | Remaining 58% | 5:4 |
| F05 · A departure or wide view of the place | 1–12 | 1–8 | All columns | 2:1 on D/T, 4:3 on M |

On M divide the available width **after** one 12px gap. At 390 the first pair measures 196.04 and 141.96px. At 320 keep the pair unless a subject becomes illegible, then stack at natural proportions. Preserve order with fewer photos, center an unpaired image up to 520px, and drop empty rows. F06–F16 continue in the viewer at original proportions. Slot descriptions guide new photography. They make no claims about the subjects in the current 16-file fixture.

24px below F05 align **View all [count] photos** left. It opens position 1. Activating a print opens that index. Each link has a direct image destination without JavaScript. Provide the remaining links in an expandable list when the viewer cannot initialize. Keep `#lightbox`, wraparound, arrow keys, visible Previous and Next, Close, Escape and backdrop dismissal. Use a night surface, a 56px top control row with Close and “n of N”, and a 56px bottom row for Previous and Next. Fit the entire photo inside the remaining height, including safe areas, max width 1440px. No gesture is required. On error leave navigation and the counter usable. Cues I2–I4. One chapter of paper leads to the closing print.

## 10 · The signature

The current ending is almost entirely type. At `#thanks` return to the small scale of the opening. Center G at 216 × 144, 180 × 120 or 144 × 96 on D/T/M. If only A is approved, use its original opening crop in a 4:5 print with the same target width. If neither is cleared, start with the message. Cue C1 applies only to the print.

Leave 32px to “Thank you, [guest]” in chapter type and 16px to one approved sentence in body type up to 40ch. Use “Thank you” without the comma when there is no personal name. Wrap long names. Leave 32px to the signature, then 24px to underlined Details and RSVP links with 24px between them. Finish with one group plus the safe area. No vendor sign-off, automatic return to the cover or replay of the opener. The last thing the guest can do is get directions or answer.
