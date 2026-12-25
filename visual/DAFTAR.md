# Visual task list

Generated from `visual/tugas/` by `npm run visual:daftar`. Do not edit by hand. Read `visual/AGENTS.md` first.

Every block below is a complete prompt. Copy it as it is.

| # | Task | Type | Written for |
|---|---|---|---|
| 1 | [gerak-kode-baris](#gerak-kode-baris) | animasi-svg | Coding agent such as Codex |
| 2 | [tokoh-ning-bu-sri](#tokoh-ning-bu-sri) | gambar | Image model such as Nano Banana |
| 3 | [komik-tenun-panel-1](#komik-tenun-panel-1) | gambar | Image model such as Nano Banana |
| 4 | [komik-tenun-panel-2](#komik-tenun-panel-2) | gambar | Image model such as Nano Banana |
| 5 | [komik-tenun-panel-3](#komik-tenun-panel-3) | gambar | Image model such as Nano Banana |
| 6 | [komik-tenun-panel-4](#komik-tenun-panel-4) | gambar | Image model such as Nano Banana |
| 7 | [gerak-batang-persegi](#gerak-batang-persegi) | animasi-svg | Coding agent such as Codex |
| 8 | [gerak-dua-segitiga](#gerak-dua-segitiga) | animasi-svg | Coding agent such as Codex |
| 9 | [gerak-jawaban-jadi-batang](#gerak-jawaban-jadi-batang) | animasi-svg | Coding agent such as Codex |
| 10 | [gerak-lapis-kubus](#gerak-lapis-kubus) | animasi-svg | Coding agent such as Codex |
| 11 | [gerak-lipat-pecahan](#gerak-lipat-pecahan) | animasi-svg | Coding agent such as Codex |
| 12 | [gerak-tangan-tiga-wadah](#gerak-tangan-tiga-wadah) | animasi-frame | Image model such as Nano Banana |
| 13 | [gerak-tiga-termometer](#gerak-tiga-termometer) | animasi-svg | Coding agent such as Codex |
| 14 | [gerak-tukar-sepuluh](#gerak-tukar-sepuluh) | animasi-svg | Coding agent such as Codex |
| 15 | [gerak-ulang-motif](#gerak-ulang-motif) | animasi-svg | Coding agent such as Codex |
| 16 | [wudu-hemat-air](#wudu-hemat-air) | gambar | Image model such as Nano Banana |

## gerak-kode-baris

Kode baris berubah menjadi motif. Animasi SVG, prioritas 1.

- **Deliver to:** `visual/hasil/gerak-kode-baris/animasi.svg` and `visual/hasil/gerak-kode-baris/diam.svg`
- **Used in:** `informatika-d-7-pola-tenun`, "Materi: Membaca motif sebagai kode"

````text
TASK
Explain visually how seven lines of row code become a diamond motif. Left side: a 7 by 7 grid of 48 px cells with thin grey lines (#BDBDBD), top-left corner at x=60, y=72. Right side, aligned with each grid row: the code of that row in 24 px text. The codes from top to bottom are 3P 1H 3P, 2P 3H 2P, 1P 5H 1P, 7H, 1P 5H 1P, 2P 3H 2P, 3P 1H 3P. P means white cell, H means black cell. A small legend at the bottom right shows one white square labelled P = putih and one black square labelled H = hitam. Text in this file is allowed because it is real SVG text, in Indonesian exactly as written here.

MOTION
One loop lasts 16 seconds. Rows appear from top to bottom, about 1.6 seconds each. For each row: first the code text turns from light grey to black and a terracotta outline marks the current grid row, then its black cells fill from left to right, one cell at a time, and the outline moves on. After row seven, hold the finished diamond for 3 seconds without any outline, then fade the black cells back to white within 0.6 seconds and repeat. Movement is calm: only opacity and colour change, nothing slides or bounces.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the codes and the two legend labels
- Colours outside black, white, grey and terracotta #C2410C
- Flashing, shaking or bouncing

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 480": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Filled cells per row are 1, 3, 5, 7, 5, 3, 1, always centred, 25 in total
- Each code lines up with its own row
- diam.svg shows the finished diamond with all seven codes
- The loop restarts without a flash
````

## tokoh-ning-bu-sri

Lembar acuan tokoh Ning dan Bu Sri. Gambar diam, prioritas 1.

- **Deliver to:** `visual/hasil/tokoh-ning-bu-sri/gambar.png`
- **Used in:** reference only, not shown in the app

````text
TASK
Create a character reference sheet that will be attached to every later comic panel. Left half: Ning shown twice, once full body from the front and once from a three-quarter angle, standing relaxed. Right half: Bu Sri shown twice, once full body from the front and once seated on a low wooden bench in three-quarter view. Under each pair, place a row of three head-and-shoulder expressions: neutral, laughing, puzzled. Keep both characters at correct relative height on the same ground line. Leave clear space between figures so each one can be cropped.

CHARACTERS (keep identical in every image)
- Ning: Indonesian girl, 13 years old, seventh grade. Medium brown skin, round face, dark brown eyes, plain white school hijab covering hair and neck, white long-sleeved school shirt, navy blue long skirt, canvas school bag. Curious, slightly clumsy, expressive eyebrows. About 150 cm tall.
- Bu Sri: Indonesian weaver from Jepara, Central Java, about 50 years old. Medium brown skin with soft smile lines, dark hair with a few grey strands tied in a low bun, plain terracotta long-sleeved kebaya-style blouse without ornaments, long dark indigo woven skirt. Strong hands, patient and amused expression. About 155 cm tall.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters

OUTPUT
One finished image, 1600 x 900 px (aspect ratio 16:9), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Exactly two characters, each recognisable as the same person in all of her poses
- Clothing colours match the character descriptions
- All hands have five fingers
- No text anywhere
````

## komik-tenun-panel-1

Komik tenun, panel 1: Ning duduk di samping Bu Sri. Gambar diam, prioritas 1.

- **Deliver to:** `visual/hasil/komik-tenun-panel-1/gambar.png`
- **Used in:** `informatika-d-7-pola-tenun`, "Benang yang tertukar", panel 1
- **Attach as reference image:** the result in `visual/hasil/tokoh-ning-bu-sri/`

````text
TASK
Panel 1 of 4, opening shot. Interior of a small home weaving workshop in Troso village, daytime, light from a window on the left. Bu Sri sits at a wooden non-machine floor loom (Indonesian ATBM: sturdy timber frame, foot treadles, horizontal warp threads, a hand-thrown shuttle). A half-finished cloth on the loom shows a simple stepped diamond motif made of square cells, dark indigo on off-white. Ning sits beside her on a low stool, leaning forward with interest, holding a sheet of squared paper on her lap. Medium-wide shot from slightly above eye level: Bu Sri on the right two thirds, Ning on the left third. Keep the upper 15 percent of the image quiet. Leave the dialogue out completely; the app shows it as real text under the panel.

CHARACTERS (keep identical in every image)
- Ning: Indonesian girl, 13 years old, seventh grade. Medium brown skin, round face, dark brown eyes, plain white school hijab covering hair and neck, white long-sleeved school shirt, navy blue long skirt, canvas school bag. Curious, slightly clumsy, expressive eyebrows. About 150 cm tall.
- Bu Sri: Indonesian weaver from Jepara, Central Java, about 50 years old. Medium brown skin with soft smile lines, dark hair with a few grey strands tied in a low bun, plain terracotta long-sleeved kebaya-style blouse without ornaments, long dark indigo woven skirt. Strong hands, patient and amused expression. About 155 cm tall.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Copying an actual protected Troso pattern; use only the simple diamond described here
- A backstrap loom, a European tapestry frame or an industrial machine loom

OUTPUT
One finished image, 1200 x 900 px (aspect ratio 4:3), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Ning and Bu Sri match the attached reference sheet
- The loom is a wooden ATBM floor loom with visible warp threads
- The diamond is built from square steps, not smooth diagonals
- No text, digits or speech bubbles
````

## komik-tenun-panel-2

Komik tenun, panel 2: Ning menunjuk satu baris. Gambar diam, prioritas 1.

- **Deliver to:** `visual/hasil/komik-tenun-panel-2/gambar.png`
- **Used in:** `informatika-d-7-pola-tenun`, "Benang yang tertukar", panel 2
- **Attach as reference image:** the result in `visual/hasil/tokoh-ning-bu-sri/`

````text
TASK
Panel 2 of 4, same workshop, same light. Medium close-up. Ning holds up a sheet of squared paper towards Bu Sri and points with her index finger at one row in the middle of a 7 by 7 grid; the grid shows a stepped diamond of filled black squares. Ning's mouth is open as if reading aloud and she looks unsure. Bu Sri has stopped weaving, one hand resting on the loom, head tilted, one eyebrow raised in a friendly question. The paper is large enough for the viewer to count the squares: rows of 1, 3, 5, 7, 5, 3, 1 filled squares, centred. Leave the dialogue out completely; the app shows it as real text under the panel.

CHARACTERS (keep identical in every image)
- Ning: Indonesian girl, 13 years old, seventh grade. Medium brown skin, round face, dark brown eyes, plain white school hijab covering hair and neck, white long-sleeved school shirt, navy blue long skirt, canvas school bag. Curious, slightly clumsy, expressive eyebrows. About 150 cm tall.
- Bu Sri: Indonesian weaver from Jepara, Central Java, about 50 years old. Medium brown skin with soft smile lines, dark hair with a few grey strands tied in a low bun, plain terracotta long-sleeved kebaya-style blouse without ornaments, long dark indigo woven skirt. Strong hands, patient and amused expression. About 155 cm tall.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Copying an actual protected Troso pattern; use only the simple diamond described here
- A backstrap loom, a European tapestry frame or an industrial machine loom

OUTPUT
One finished image, 1200 x 900 px (aspect ratio 4:3), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Ning and Bu Sri match the attached reference sheet
- The loom is a wooden ATBM floor loom with visible warp threads
- The diamond is built from square steps, not smooth diagonals
- No text, digits or speech bubbles
````

## komik-tenun-panel-3

Komik tenun, panel 3: Belah ketupat yang miring. Gambar diam, prioritas 1.

- **Deliver to:** `visual/hasil/komik-tenun-panel-3/gambar.png`
- **Used in:** `informatika-d-7-pola-tenun`, "Benang yang tertukar", panel 3
- **Attach as reference image:** the result in `visual/hasil/tokoh-ning-bu-sri/`

````text
TASK
Panel 3 of 4, the joke. Close view of the cloth on the loom in the lower half: the stepped diamond has gone wrong, its middle rows are shifted sideways by two squares, so the shape looks as if it is sliding off to the right. Above the cloth, Ning and Bu Sri both laugh warmly, Ning covering her mouth with one hand, Bu Sri holding the shuttle. The mistake must be obvious at first glance but the rest of the cloth is neat. Nobody looks ashamed or angry. Leave the dialogue out completely; the app shows it as real text under the panel.

CHARACTERS (keep identical in every image)
- Ning: Indonesian girl, 13 years old, seventh grade. Medium brown skin, round face, dark brown eyes, plain white school hijab covering hair and neck, white long-sleeved school shirt, navy blue long skirt, canvas school bag. Curious, slightly clumsy, expressive eyebrows. About 150 cm tall.
- Bu Sri: Indonesian weaver from Jepara, Central Java, about 50 years old. Medium brown skin with soft smile lines, dark hair with a few grey strands tied in a low bun, plain terracotta long-sleeved kebaya-style blouse without ornaments, long dark indigo woven skirt. Strong hands, patient and amused expression. About 155 cm tall.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Copying an actual protected Troso pattern; use only the simple diamond described here
- A backstrap loom, a European tapestry frame or an industrial machine loom

OUTPUT
One finished image, 1200 x 900 px (aspect ratio 4:3), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Ning and Bu Sri match the attached reference sheet
- The loom is a wooden ATBM floor loom with visible warp threads
- The diamond is built from square steps, not smooth diagonals
- No text, digits or speech bubbles
````

## komik-tenun-panel-4

Komik tenun, panel 4: Ning menulis kode yang benar. Gambar diam, prioritas 1.

- **Deliver to:** `visual/hasil/komik-tenun-panel-4/gambar.png`
- **Used in:** `informatika-d-7-pola-tenun`, "Benang yang tertukar", panel 4
- **Attach as reference image:** the result in `visual/hasil/tokoh-ning-bu-sri/`

````text
TASK
Panel 4 of 4, resolution. Ning sits at a small wooden table beside the loom and writes on squared paper with a pencil, focused and proud. On the paper one single row of seven squares is clearly visible: two white, three black, two white. Do not draw letters or digits; show only the squares. Bu Sri stands behind her, leaning in and nodding, one hand on the back of the chair. On the loom in the background a correct, symmetric stepped diamond is now visible. Warm, satisfied mood. Leave the dialogue out completely; the app shows it as real text under the panel.

CHARACTERS (keep identical in every image)
- Ning: Indonesian girl, 13 years old, seventh grade. Medium brown skin, round face, dark brown eyes, plain white school hijab covering hair and neck, white long-sleeved school shirt, navy blue long skirt, canvas school bag. Curious, slightly clumsy, expressive eyebrows. About 150 cm tall.
- Bu Sri: Indonesian weaver from Jepara, Central Java, about 50 years old. Medium brown skin with soft smile lines, dark hair with a few grey strands tied in a low bun, plain terracotta long-sleeved kebaya-style blouse without ornaments, long dark indigo woven skirt. Strong hands, patient and amused expression. About 155 cm tall.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Copying an actual protected Troso pattern; use only the simple diamond described here
- A backstrap loom, a European tapestry frame or an industrial machine loom

OUTPUT
One finished image, 1200 x 900 px (aspect ratio 4:3), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Ning and Bu Sri match the attached reference sheet
- The loom is a wooden ATBM floor loom with visible warp threads
- The diamond is built from square steps, not smooth diagonals
- No text, digits or speech bubbles
````

## gerak-batang-persegi

Persegi berikutnya hanya butuh tiga batang. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-batang-persegi/animasi.svg` and `visual/hasil/gerak-batang-persegi/diam.svg`
- **Used in:** `mat-b-4-pola`, "Materi: Apa yang berubah?"

````text
TASK
Show why a row of squares made of sticks grows as 4, 7, 10, 13. Draw a horizontal row of four squares, each side 110 px, sticks are lines 9 px thick with round caps and small gaps at the corners. Neighbouring squares share one stick. Existing sticks are dark grey #404040, the sticks being added are terracotta #C2410C and turn dark grey when the next square begins. Under each square, show its running total in 28 px text: 4, 7, 10, 13. Above each added square show '+3' in terracotta. Text allowed: 4, 7, 10, 13 and +3.

MOTION
One loop lasts 14 seconds. 0 to 2 s: four sticks appear one at a time and form the first square, counter reaches 4. 2 to 5 s: the shared side pulses once in terracotta, then three new sticks appear one at a time, counter 7. 5 to 8 s: the same for square three, counter 10. 8 to 11 s: the same for square four, counter 13. 11 to 13 s: hold. Then fade out within 1 s. Only opacity and colour change.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the exact labels given in the prompt
- Colours outside black, white, grey, terracotta #C2410C and its light tint #FDBA74
- Flashing, shaking, bouncing or 3D rotation

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 360": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Square one has 4 sticks and every next square adds exactly 3
- 13 sticks are visible at the end
- Shared sides are drawn once
- diam.svg shows all four squares and the four totals
- The loop restarts without a flash
````

## gerak-dua-segitiga

Dua segitiga menjadi tiga bentuk. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-dua-segitiga/animasi.svg` and `visual/hasil/gerak-dua-segitiga/diam.svg`
- **Used in:** `mat-b-4-bangun-datar`, "Materi: Ciri dan potongan"

````text
TASK
Show that the same two congruent right isosceles triangles can form three different shapes. Each triangle has two sides of 180 px that meet at a right angle. One triangle is #FDBA74, the other #E5E5E5, both with 2 px black outlines and a small right-angle mark. Shape 1: longest sides joined, making a square. Shape 2: one short side joined as a mirror image, making a larger right isosceles triangle. Shape 3: one short side joined after a half turn, making a parallelogram. Show the name of the finished shape below in 28 px text: Persegi, Segitiga, Jajar genjang. Text allowed: only these three names.

MOTION
One loop lasts 15 seconds, 5 seconds per shape. In each part the two triangles start 80 px apart, slide and turn slowly within their own plane for 2 s until the matching sides touch, hold for 2.5 s with the shape name visible, then separate in 0.5 s. Order: square, large triangle, parallelogram.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the exact labels given in the prompt
- Colours outside black, white, grey, terracotta #C2410C and its light tint #FDBA74
- Flashing, shaking, bouncing or 3D rotation

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 420": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Both triangles keep the same size in all three shapes
- Joined sides match along their full length with no gap or overlap
- The three shapes are a true square, right isosceles triangle and parallelogram
- diam.svg shows the three finished shapes side by side with their names
- The loop restarts without a flash
````

## gerak-jawaban-jadi-batang

Setiap jawaban menjadi satu petak. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-jawaban-jadi-batang/animasi.svg` and `visual/hasil/gerak-jawaban-jadi-batang/diam.svg`
- **Used in:** `mat-b-4-piktogram-batang`, "Materi: Dari tabel ke diagram"

````text
TASK
Show how single answers become a bar graph with a scale of one. Vertical axis from 0 to 10 with thin grey grid lines, one step is 34 px. Four columns labelled Pisang, Pepaya, Jeruk, Salak, each 80 px wide with 60 px between them. Every tile is 80 by 34 px, #FDBA74 with a 1.5 px black outline. Final heights are 8, 6, 10 and 4 tiles. Axis title at the left, rotated: Banyak anak. Values above the bars in terracotta. Text allowed: the four fruit names, Banyak anak and the numbers 0 to 10.

MOTION
One loop lasts 18 seconds. 0 to 1 s: empty axes. 1 to 13 s: 28 answer tiles drop one at a time, about 0.43 s apart, each falling 40 px into the next free place of its column; the order is mixed, not column by column. 13 to 14 s: the lines between tiles fade so that each stack becomes one bar, and the value appears above it. 14 to 17 s: hold. 17 to 18 s: fade to empty axes.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the exact labels given in the prompt
- Colours outside black, white, grey, terracotta #C2410C and its light tint #FDBA74
- Flashing, shaking, bouncing or 3D rotation

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 500": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Final heights are 8, 6, 10 and 4, 28 tiles in total
- The axis starts at 0 and every tile is exactly one step
- All bars have the same width and spacing
- diam.svg shows the finished graph with values
- The loop restarts without a flash
````

## gerak-lapis-kubus

Volume dihitung lapis demi lapis. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-lapis-kubus/animasi.svg` and `visual/hasil/gerak-lapis-kubus/diam.svg`
- **Used in:** `mat-b-4-luas-volume`, "Materi: Petak dan kubus"

````text
TASK
Show that volume counts every cube, including hidden ones. Isometric view of a box made from unit cubes: 4 long, 3 wide, 2 layers high, cube edge 60 px. Bottom layer in three greys (#F5F5F5 top, #D4D4D4 front, #A3A3A3 side). Top layer in three tints (#FED7AA top, #FDBA74 front, #FB923C side). Every cube has a 1.5 px black outline. Draw cubes back to front so that they overlap correctly. Place the current label under the box in 30 px text. Text allowed: 4, 4 x 3 = 12 and 2 x 12 = 24.

MOTION
One loop lasts 16 seconds. 0 to 3 s: the first row of 4 cubes appears one by one, label 4. 3 to 6 s: rows two and three appear as whole rows, label 4 x 3 = 12. 6 to 9 s: the second layer lowers gently 60 px onto the first layer, label 2 x 12 = 24. 9 to 14 s: hold. 14 to 15 s: the top layer lifts 60 px to reveal that the hidden cubes are really there, then lowers. 15 to 16 s: fade out.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the exact labels given in the prompt
- Colours outside black, white, grey, terracotta #C2410C and its light tint #FDBA74
- Flashing, shaking, bouncing or 3D rotation

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 520": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Each layer has exactly 12 cubes
- The finished box has 24 cubes and correct overlap
- The lifted layer shows that the bottom layer is complete
- diam.svg shows the finished box with 2 x 12 = 24
- The loop restarts without a flash
````

## gerak-lipat-pecahan

Kertas dilipat, luasnya tetap. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-lipat-pecahan/animasi.svg` and `visual/hasil/gerak-lipat-pecahan/diam.svg`
- **Used in:** `mat-b-4-pecahan-senilai`, "LKPD 1: Kertas lipat"

````text
TASK
Show grade 4 pupils why 1/2, 2/4 and 4/8 are the same amount. Draw one horizontal paper strip, 720 px wide and 200 px high, centred, white with a thin black outline. The left half is always shaded warm grey #BDBDBD. Fold lines are dashed vertical lines. Below the strip show the current fraction as real SVG text, 44 px, centred: 1/2, then 2/4, then 4/8, drawn as numerator above a horizontal bar above denominator. The shaded area must never change size.

MOTION
One loop lasts 12 seconds. Start with one solid centre line and the fraction 1/2 for 3 seconds. Then draw two new dashed lines from top to bottom over 0.8 seconds, giving 4 equal parts, and cross-fade the fraction to 2/4; hold 3 seconds. Then draw four more dashed lines, giving 8 equal parts, and cross-fade to 4/8; hold 3 seconds. Fade the added lines out over 0.6 seconds and repeat. The shading stays completely still the whole time, so the eye sees that only the number of parts changes.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the three fractions
- Changing the size or position of the shaded area
- 3D paper effects

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 900 420": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- The shaded region is exactly the left 360 px in every moment
- Fold lines divide the strip into 2, then 4, then 8 equal parts
- The fraction always matches the number of parts
- diam.svg shows eight parts with four shaded and the fraction 4/8
````

## gerak-tangan-tiga-wadah

Tangan di tiga wadah air. Animasi dari beberapa frame, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-tangan-tiga-wadah/frame-01.png` to `visual/hasil/gerak-tangan-tiga-wadah/frame-04.png`
- **Used in:** `ipa-d-7-suhu`, "LKPD 1: Rasa dan angka"

````text
TASK
A clear step-by-step view of the classic three-bowl experiment for grade 7 science. Straight-on view from slightly above onto a plain school table. Three identical transparent bowls half filled with water stand in a row: left bowl cold (three ice cubes, a faint indigo tint), middle bowl room temperature (clear), right bowl comfortably warm (a very faint terracotta tint, two thin gentle steam curls, clearly not boiling). A pupil's two bare forearms with white rolled-up school sleeves enter from the bottom edge. No face is visible.

MOTION
Frame 1: both hands are held above the table in front of the bowls, palms down, not touching water. Frame 2: the left hand is in the cold bowl and the right hand is in the warm bowl, both up to the wrist. Frame 3: both hands are lifted just above their bowls, dripping a few drops, moving towards the middle. Frame 4: both hands are side by side in the middle bowl, up to the wrist. Generate frame 1 first, then edit that same image for frames 2 to 4 so nothing else changes.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Boiling water, bubbles, thick steam, flames or anything that looks dangerous
- Gloves, jewellery or a watch

OUTPUT
4 separate images, one per frame, each 1200 x 800 px (aspect ratio 3:2), PNG or WebP. Same camera, same framing, same lighting and same objects in every frame. Only the parts named in MOTION may change.

ACCEPTANCE CHECK (verify before delivering)
- The three bowls, table and camera are identical in all four frames
- Left hand and right hand are never swapped
- The warm water looks safe to touch
- Hands are anatomically correct
````

## gerak-tiga-termometer

Tiga skala untuk satu suhu. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-tiga-termometer/animasi.svg` and `visual/hasil/gerak-tiga-termometer/diam.svg`
- **Used in:** `ipa-d-7-suhu`, "Bacaan: Tiga skala suhu"

````text
TASK
Compare three temperature scales side by side. Draw three identical vertical thermometers, evenly spaced, each with a bulb at the bottom and a 360 px high tube. All three always show the same physical temperature, so the terracotta liquid is at the same height in each. Label them with real SVG text at the top: Celsius, Fahrenheit, Kelvin. Every tube has two marked levels at the same heights: water freezes (0, 32, 273) and water boils (100, 212, 373). A thin dashed line across all three connects each pair of levels, with the labels air membeku and air mendidih on the far left. Under each bulb show the current reading in 28 px text. Use Indonesian text exactly as written.

MOTION
One loop lasts 14 seconds with three stops. Stop 1, 3 seconds: liquid at the freezing mark, readings 0, 32, 273. Over 1.5 seconds the liquid rises in all three tubes together to one quarter of the way to boiling, readings change to 25, 77, 298; hold 3 seconds. Over 2 seconds it rises to the boiling mark, readings 100, 212, 373; hold 3 seconds. Then it falls back to freezing within 1.5 seconds. Readings switch only at the stops; while the liquid moves, show an empty reading instead of false intermediate numbers.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Different liquid heights between thermometers
- Decorative icons
- Any other numbers than the ones listed in the task and motion

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 900 560": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Readings always satisfy F = C x 9/5 + 32 and K = C + 273
- Freezing and boiling marks sit at identical heights in all three tubes
- diam.svg shows 100, 212 and 373 at the boiling mark
````

## gerak-tukar-sepuluh

Sepuluh satuan ditukar menjadi satu puluhan. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-tukar-sepuluh/animasi.svg` and `visual/hasil/gerak-tukar-sepuluh/diam.svg`
- **Used in:** `mat-b-4-nilai-tempat`, "Materi: Setiap angka punya tempat"

````text
TASK
Explain regrouping in base ten: ten ones are exchanged for one ten. Draw a two-column place value chart on white. The left column is headed 'Puluhan', the right column 'Satuan', 24 px text, each column 340 px wide with thin grey borders. Unit squares are 28 px, filled #FDBA74 with a 1.5 px black outline, first arranged as 5 rows of 2 in the right column. After sliding together they form a bar exactly 28 px wide and 280 px tall with nine thin lines still visible, so pupils can see it is made of the same ten squares. Under each column show the current digit in 40 px terracotta text. Text allowed: Puluhan, Satuan and the digits 0 to 10.

MOTION
One loop lasts 14 seconds. 0 to 5 s: ten unit squares appear one by one in the right column, 0.5 s apart, while the counter under that column counts 1 to 10. 5 to 7 s: the ten squares slide together into one vertical stack without gaps. 7 to 9 s: the stack slides left into the tens column and becomes one bar; the units counter changes to 0 and the tens counter to 1. 9 to 13 s: hold. 13 to 14 s: fade back to the empty chart. Use only opacity and straight, eased movement.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any text other than the exact labels given in the prompt
- Colours outside black, white, grey, terracotta #C2410C and its light tint #FDBA74
- Flashing, shaking, bouncing or 3D rotation

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 800 480": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Exactly ten unit squares are exchanged for one bar
- The bar keeps ten visible sections and the same total area
- The final digits read 1 and 0
- diam.svg shows the final state with 1 and 0
- The loop restarts without a flash
````

## gerak-ulang-motif

Satu motif diulang menjadi kain. Animasi SVG, prioritas 2.

- **Deliver to:** `visual/hasil/gerak-ulang-motif/animasi.svg` and `visual/hasil/gerak-ulang-motif/diam.svg`
- **Used in:** `informatika-d-7-pola-tenun`, "LKPD 2: Motif dari daerahku"

````text
TASK
Show how one motif repeats across a cloth using two nested loops. Draw a cloth outline that holds 4 motifs across and 2 motifs down. Each motif is a 7 by 7 grid of 26 px cells containing a stepped diamond with 1, 3, 5, 7, 5, 3, 1 black cells per row, centred. The whole cloth is 28 by 14 cells, centred horizontally, with 60 px of white space above it. In that space show a real SVG text counter in 24 px: Motif 1 dari 8, counting up to Motif 8 dari 8. Use Indonesian text exactly as written.

MOTION
One loop lasts 14 seconds. The first motif is visible from the start for 2 seconds. Then a copy appears to its right every 1.2 seconds until the first row has four motifs, then the second row fills from left to right in the same rhythm. Every new motif fades in within 0.3 seconds with a terracotta outline that disappears when the next one starts. Hold the finished cloth for 3 seconds, then fade back to the single first motif and repeat.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any other text
- Gaps between neighbouring motifs
- Easing that overshoots or bounces

OUTPUT
Two hand-written SVG files, both with viewBox="0 0 960 560": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.

ACCEPTANCE CHECK (verify before delivering)
- Eight motifs in a 4 by 2 arrangement, no gaps, no overlap
- The counter always matches the number of visible motifs
- diam.svg shows all eight motifs and the text Motif 8 dari 8
````

## wudu-hemat-air

Berwudu dengan air secukupnya. Gambar diam, prioritas 3.

- **Deliver to:** `visual/hasil/wudu-hemat-air/gambar.png`
- **Used in:** `fikih-d-7-wudu`, "Daftar periksa wudu"

````text
TASK
Respectful instructional scene at an Indonesian madrasah washing area (tempat wudu): a clean tiled wall with a low row of simple metal taps and a non-slip floor. A 13-year-old boy in a white long-sleeved shirt with sleeves rolled above the elbows, dark trousers rolled to mid-calf and a plain black peci washes his right forearm up to and including the elbow. The tap is opened only slightly, giving a thin steady stream. On the ledge beside him stands one plain transparent 600 ml bottle filled with water, to suggest how little is needed. A classmate of the same age stands one step away with a clipboard, observing kindly. Medium shot, eye level, focus on the arm and the thin stream.

STYLE
Flat editorial illustration for Indonesian school material. Clean dark outlines (#0A0A0A) of even weight, simple shapes, calm composition, generous white space. Background plain white (#FFFFFF) unless the task says otherwise. Limited palette: black #0A0A0A, white #FFFFFF, warm grey #E5E5E5 and #8A8A8A, terracotta #C2410C as the single accent, deep indigo #312E81 for cloth and water shadows, natural brown skin tones. Even, soft light. It must stay readable when printed in black and white on a cheap printer and when shown 400 px wide on a phone. Friendly and respectful, never caricature.

AVOID
- Any readable or fake text, letters, numbers, captions, speech bubbles, logos or watermarks
- Photorealism, 3D render look, glossy gradients, neon colours
- Extra fingers, extra limbs, duplicated objects
- Real brands, real people, copyrighted characters
- Water splashing or a fully opened tap
- Girls and boys washing in the same area
- Verses, calligraphy or religious symbols
- Bare feet on a wet, slippery-looking floor

OUTPUT
One finished image, 1200 x 800 px (aspect ratio 3:2), PNG or WebP, no transparency.

ACCEPTANCE CHECK (verify before delivering)
- Water visibly reaches the elbow
- The stream is thin
- The mood is calm and respectful
- A teacher of Fikih would accept the posture as correct
````
