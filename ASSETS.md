# Claire Static Clone — Asset Notes

**Revisi undangan Rendy dan Dinar** · Daftar aset aktif ada di `undangan.json`. Sampul menggunakan `gallery-49756523.jpg` pada layar lebar dan `cover-00146.jpg` pada layar tegak. Bagian pertama setelah sampul memakai `a-mid-1560.webp` dan `a-tall-900.webp`. Nomor urut serta berkas foto unggulan diatur melalui `galeri`. Catatan potongan foto di bawah mendokumentasikan aset versi sebelumnya. Semua foto, musik, dan video saat ini masih untuk contoh lokal.

Source site: original live invitation build.  
Vendor: original invitation studio.  
Couple photos and demo content © original client / original creator.  
For local rebuild / offline demo only — not for redistribution.

## Remote → local mapping

| Original URL | Local path |
|---|---|
| `…/uploads/2025/01/dexter-hualin-00146-Large.jpeg` | `assets/img/cover-00146.jpg` |
| `…/uploads/2025/01/dexter-hualin-00197-Large.jpeg` | `assets/img/bride-00197.jpg` |
| `…/uploads/2025/01/dexter-hualin-00206.jpg` | `assets/img/groom-00206.jpg` |
| `…/uploads/2025/01/dexter-hualin-00216-Large.jpeg` | `assets/img/hero-00216.jpg` |
| `…/uploads/2025/03/dexter-hualin-00195-Large.jpeg` | `assets/img/story-00195.jpg` |
| `…/uploads/2025/01/dexter-hualin-00183-Large.jpeg` | `assets/img/story-00183.jpg` |
| `…/uploads/2025/03/dexter-hualin-00145-Large.jpeg` | `assets/img/story-00145.jpg` |
| `…/uploads/2025/03/dexter-hualin-00198.jpg` | `assets/img/gallery-00198.jpg` |
| `…/uploads/2025/03/dexter-hualin-00179.jpg` | `assets/img/gallery-00179.jpg` |
| `…/uploads/2025/03/dexter-hualin-00168.jpg` | `assets/img/gallery-00168.jpg` |
| `…/uploads/2025/03/dexter-hualin-00169.jpg` | `assets/img/gallery-00169.jpg` |
| `…/uploads/2025/03/dexter-hualin-00192.jpg` | `assets/img/gallery-00192.jpg` |
| `…/uploads/2025/03/dexter-hualin-00164.jpg` | `assets/img/gallery-00164.jpg` |
| `…/uploads/2025/03/dexter-hualin-00153-Large.jpeg` | `assets/img/gallery-00153.jpg` |
| `…/uploads/2025/03/dexter-hualin-00203-Large.jpeg` | `assets/img/gallery-00203.jpg` |
| `…/uploads/2025/03/dexter-hualin-00155.jpg` | `assets/img/gallery-00155.jpg` |
| `…/uploads/2025/03/dexter-hualin-00208.jpg` | `assets/img/gallery-00208.jpg` |
| `…/uploads/2025/03/dexter-hualin-00207.jpg` | `assets/img/gallery-00207.jpg` |
| `…/uploads/2025/03/dexter-hualin-4975645345rge523.jpg` | `assets/img/gallery-4975645a.jpg` |
| `…/uploads/2025/03/dexter-hualin-4975645fdfd345rge523.jpg` | `assets/img/gallery-4975645b.jpg` |
| `…/uploads/2025/03/dexter-hualin-49756523.jpg` | `assets/img/gallery-49756523.jpg` |
| `…/uploads/2025/03/dexter-hualin-00182-Largffe.jpeg` | `assets/img/gallery-00182.jpg` |
| `…/uploads/2025/02/Lausanne-300.ttf` | `assets/fonts/Lausanne-300.ttf` |
| `is3.cloudhost.id/.../japan vibe.mp4` | `assets/media/japan-vibe.mp4` |
| `is3.cloudhost.id/.../sød ven - infinity….mp3` | `assets/media/infinity.mp3` |
| Google Fonts: Playfair Display, Bodoni Moda, Inter | `assets/fonts/*` + `assets/css/fonts.css` |

## Audio credit

Background track used on the source invitation: *sød ven — infinity* (trimmed). Re-host locally for offline parity only.

---

## Redesign asset register · “In two hands” (16 December 2026)

**Status: every photograph, the film and the music below are placeholders from the offline demo of another couple. None of them may appear in a guest edition.** The derivatives were cut only so the layout and motion could be built and checked at the planned crops. Originals in `assets/img/` are untouched.

Derivatives live in `assets/img/edit/` (WebP plus JPEG fallback). Crop boxes are source pixels, left/top/right/bottom.

| Slot | Derivative | Source | Crop box | Widths | Ratio · use | Alt text (placeholder) |
|---|---|---|---|---|---|---|
| A · D | `a-wide-*` | gallery-00164.jpg | 7,546,1567,1326 | 1248, 1560 | 2:1 · opening ≥1024px | Couple in tall golden grass, hills behind |
| A · T | `a-mid-*` | gallery-00164.jpg | 7,332,1567,1372 | 1024, 1560 | 3:2 · opening 700–1023px | same |
| A · M | `a-tall-*` | gallery-00164.jpg | 696,247,1596,1372 | 440, 720, 900 | 4:5 · opening <700px | same |
| B · Dinar | `b-dinar-*` | story-00145.jpg | 0,0,700,875 | 400, 700 | 4:5 monochrome | placeholder portrait |
| C · Rendy | `c-rendy-*` | story-00183.jpg (converted to grey) | 340,158,900,858 | 400, 560 | 4:5 monochrome | placeholder portrait |
| D · place | `d-place-*`, `d-place-m-*` | gallery-4975645b.jpg | 0,348,2048,1372 / 0,0,1829,1372 | 800–2048 / 440, 720 | 2:1 D/T, 4:3 M | mountain and eaves |
| E · poster | `e-poster-1280` | frame at 4.0s of japan-vibe.mp4 | — | 1280 | 16:9 | — |
| F01 | `f01-*` | gallery-00169.jpg | 0,200,1372,1915 | 400, 800 | 4:5 | couple at a front door |
| F02 | `f02-*` | gallery-00179.jpg | 35,0,1338,1303 | 320, 640 | 1:1 | laughing against a wall |
| F03 | `f03-*` | gallery-00198.jpg | 86,548,1286,2048 | 400, 800 | 4:5 (crop excludes the baked-in caption) | eating on a street |
| F04 | `f04-*` | gallery-00153.jpg | 104,0,1176,858 | 400, 800, 1072 | 5:4 | smiling close together |
| F05 | `f05-*`, `f05-m-*` | gallery-49756523.jpg | 0,175,1197,773 / 83,0,1114,773 | 800, 1197 / 440, 720 | 2:1 D/T, 4:3 M | looking across a lake |
| G | `g-*` | gallery-00182.jpg | 0,60,1067,771 | 216, 432 | 3:2 closing print | smiling in golden grass |

The full viewer still uses the 16 originals in their original order (`#album-list`).

**Crop check for A.** Both faces sit inside every closed print with roughly 6% clearance. On M the woman's chin is about 5.5% from the lower print edge because the subjects sit low in the frame; a commissioned image should give more room. Hand contact is not inside the smallest aperture in this placeholder.

**Media.** `japan-vibe.mp4` (film placeholder, 30.8s, music only as far as checked) and `daylight.mp3` (music placeholder) are unlicensed for this couple. Music starts loading and playing when a guest presses **Buka Undangan** (`preload="none"`).

**Fonts.** Requested: Playfair Display roman and italic (variable 400–900) and Inter (variable 100–900). Bodoni Moda and Lausanne are no longer requested but are kept. Licence for web use still needs confirming for each retained file.

**Still needed before release:** photographer, permission and credit for every replacement image; matched landscape and portrait takes of slot A; two portraits (B, C); a real place photograph (D); a cleared film with captions (E); five album choices (F01–F05); a frame after the glance (G); a cleared music track.
