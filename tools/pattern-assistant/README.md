# Pattern Assistant tools

Work for the thread "Automate photo-to-pattern cleanup for Luca-S team" (Cristian, 14–15 Nov 2026). The Luca-S team (about 5 people) cleans every converted design by hand. These tools measure what they change and prototype an automatic first draft.

The page is `assistant.html` at the repo root. The thread tables are inlined in it (`<script id="pa-threads">`, built from `LUCAS_RAW` / `DMC_RAW` / `ANCHOR_RAW` in `index.html`; rebuild them when threads change). Its engine is the `<script id="pa-engine">` block, run as a Web Worker.

Luca-S team only: the middleware answers 404 for the file itself on every live host (`assistantBlocked`, branch previews `<branch>.patternly.pages.dev` excepted) and hands it out through `GET partner/admin/assistant` to the owner or a team user with the `assistant` permission. Studio tab "Pattern Assistant" (`#tab-aassist`, `asLoad`) shows it from a blob address with `#studio` (no own title, light look, reports its height).

Engine v9 (2 Jan 2027, Cristian: "areas like a chess board, which is not ideal", the purple shell treatment everywhere, and "you can keep your suggested colors ... we will reduce them") = v8 with step 7c drawn as little strokes of 3 to 8 stitches (noise `br`) instead of a checker band, pieces of 1 or 2 stitches cleaned; the form pass may not move more than 4 dE away from the picture's own colour; suggested colours back to error 7.1 (about 60 for the crab picture).

Engine v8 (2 Jan 2027, Cristian: the crabs and beach took all the colours, "the color transaition should not be that sudden, has to be smooth") = v7 plus: step 5b colour families (12 clusters; a small object in its own colour weighs (average / its size)^0.6, and large colour errors count squared), so the purple shell gets 4 purples instead of 2; step 7c `dither:2` Smooth transitions, the new default: in soft areas two close shades (dE < 20) meet in a checker band, never where the picture is busy. Singles go up by 1 to 6 points, all diagonal pairs as in the team's own backgrounds. Per set also `tidy` 0..1 (fewer single stitches) and `share` (how much of the threads an area gets).

Engine v7 (2 Jan 2027, Cristian: rich areas "not be just a bunch of 1 single color", at 38-42 colours) = v6 plus: light pictures stay light (top of the tone stretch 98, was 92); step 4b brings out the shades of soft areas (sky, water) at a scale of about 9 stitches; neighbours pull less where the picture changes slowly (`gl`) and close shades may sit side by side (V 0.1, was 0.35); threads are shared out more evenly (calm areas count more, large colour errors count more, power 1.4). `soft` = how much of this per Detail setting (1 / 0.75 / 0.3). Suggested colours: accepted error 8.5 (was 7.1), so the crab picture says 40 instead of 59. Singles on the 4 kits +0.5 to +1.3 points. New options: `sets` + `area` = different style, detail and shading per stitch with one shared set of threads; `fixed` = keep the design's own threads.

Engine v6 (1 Jan 2027, Cristian: "details are missing ... reduce confetti where it does not impact the detail") replaces v5's settings. Background blur and bilateral smoothing are gone. `flow()` averages along each edge or stroke and sharpens across it; in the 3x3 block of a stitch the pixels that stand out count more, so thin lines survive; faint detail is lifted (target 12 L, at most 3.5x) without halos, shadows get richer instead of greyer; the thread choice is filled up to K and swapped until no better set is found; step 6c pulls only where the picture is calm (contrast-sensitive, `busy` map), steps 7/7b keep stitches that the picture asks for. Detail menu: As much as possible / Detailed / Calm. 4 kits, v5 then v6 then team: singles 2.1 / 8.5 / 11.9 %, patches per 1000 stitches 72 / 132 / 120, run 3.4 / 2.4 / 2.0. The correlation numbers ("detail", "fine") did not show the lost birds, tower top and petal lines: always look at close-ups as well.
The draft also carries `pic` (light and dark of the picture per stitch) for the Editor's Detail slider (tools/finish-tools/core3.js, kept only in the browser's IndexedDB `patternly_pics`, last 30).

Engine v5 (1 Jan 2027, replaced the same day) = v4 plus step 6c "easy to stitch": every stitch weighs its own colour error against the difference to its 8 neighbours (lam 2 Gentle / 4 Standard / 7 Strong), so runs grow where the picture does not ask for a change. No bilateral smoothing any more, fine contrast 1.1, clarity 0.1, chroma 1.1; Shading defaults to "Easy to stitch" (no checker bands), "Checker blend" is still in the menu. Average of the 4 kits at the team's size and colours, v4 then v5 then team: single stitches 7.3 / 2.1 / 11.9 %, patches per 1000 stitches 87 / 72 / 120, average run 2.7 / 3.4 / 2.0 stitches, fine detail agreeing with the team's chart 0.47 / 0.50. Stitches close to the team's final colour stay about 31 %: the plain picture itself is only 26-56 % close, because the team repaints it. No preparation filter and no style learnt from 3 kits beat that on the 4th.

Engine v4 (29 Dec) = v3 plus: clarity 0.3 and fine contrast 0.6; step 5a suggested colour count (average colour error of a quick k-means must fall in the band 4.2-7.1, measured on 4 finished team kits of about 60 colours; chart size hardly changes it); step 6b form pass (patches of 24+ stitches on objects whose picture has light and shade are re-shaded to the next threads, hue weighted 5x so colours stay clean). `prototype_v2.py` is still v3.

Engine v3 steps: plain border trimmed (`trimBox`); Lab + bilateral smoothing at 3x the grid; detail map -> subject mask S (smoothstep 0.08–0.3 of blurred detail / p90); background smoothed only where S is low; lightness stretch, clarity 0.25 x (L - wide blur) everywhere, fine contrast 0.45 x S, chroma x1.25 only for already strong colours (C 15–40 ramp) ("Lighter and fresher" also lightens and calms the background); k-means for K colours with detailed areas weighted 4x, centres snapped to real threads; nearest thread per stitch, plus a one-stitch checker band where a smooth area sits between two close shades (dE < 13); stray specks merged (Standard dE < 26); last pass: a single stitch with no same colour around it joins the closest neighbouring colour if dE < 22 (Strong 28, Gentle off); colours under 30 stitches merged.

## XSPro `.xsp` files (what we know)

- Width and height: two little-endian uint32 at byte 0x25 and 0x29.
- From 0x2D: one RGB preview colour per stitch, 4 bytes (R, G, B, 0), stored column by column (x outer, y inner).
- After that: the thread table (names such as `302 + 269` for blends) and the stitch data. Not decoded yet; the preview colours are enough to compare charts.

## Scripts (Python 3 + numpy + Pillow)

- `xsp_compare.py NAME raw.xsp edited.xsp` prints colours, single stitches, small blobs and what kind of changes the team made, and writes `NAME_raw.png`, `NAME_edited.png`, `NAME_changes.png`.
- `prototype.py` (engine v1 helpers) and `prototype_v2.py picture.jpg W H K out.png s0=0.08 s1=0.3 a1=0.25 cb=0.25 cmode=1 cd=26 fin=22 [fresh=1]` (those values = engine v3) are the Python version of the engine (need `pal.json` = `{lucas:[{r,g,b}],...}` next to them).

## Findings (B717 roses, BU5113 cat, BU5107 Paris, B707 magnolias)

- Team: colours 140–150 → 59–63, single stitches 35–39 % → 9–15 %, 83–88 % of stitches changed.
- They also make artistic changes (more contrast, crisp light edges, recoloured objects, added flowers). Those stay with people.
- Team charts: single stitches 9–15 %, of which stray (no diagonal partner, so not checker shading) 1.4–3.2 %. Engine v2: stray 3–4.5 %, 55–57 colours, 1–2 s per picture.
- The team shades with checker bands between close shades and keeps backgrounds to a few calm tones; v2 copies both.
- Engine v3 on the 4 kits at the team's size and colour count: stray 0.7–3.3 %, local contrast within about 10 % of the team's. Still for people: redrawing small shapes crisply (lamps, figures, basket weave), recolouring, and the lighter pinkish whites the team gives pale flowers.
