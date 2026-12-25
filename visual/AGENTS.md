# Guide for visual agents

You make pictures and animations for Indonesian school modules (grades 1 to 9). You do not write application code. A separate coding agent installs your work in the app and uploads it to storage.

Repository language is Indonesian. Prompts and this guide are in English so that any image model or coding agent can use them.

## Workflow

1. Open `visual/DAFTAR.md`. Tasks are ordered by priority. Run `npm run visual:status` to see which ones are still open, or check whether `visual/hasil/<task id>/` already has files.
2. Do reference tasks first. Tasks that list a reference image must use the delivered reference.
3. Copy the whole prompt block. It already contains the style, characters, limits and output size.
4. Look at your result at full size and at 400 px wide. Go through the acceptance check line by line. Regenerate instead of delivering something that fails.
5. Save the files under `visual/hasil/<task id>/` with the names below.
6. Create a branch `visual/<task id>`, commit only files in `visual/hasil/`, and open a pull request. Say what you could not get right.

## File names

| Type | Files |
|---|---|
| `gambar` | exactly one image, for example `gambar.png` |
| `animasi-frame` | `frame-01.png`, `frame-02.png`, ... The app builds the animation from them. The last frame is also the still image |
| `animasi-svg` | `animasi.svg` and `diam.svg` |

Optional `catatan.json`, so that readers know how the picture was made:

```json
{ "alat": "Nano Banana", "tanggal": "2026-12-26", "catatan": "Left hand edited once." }
```

PNG, JPG and WebP up to 8 MB per file. Deliver the full-size original. Compression is done for you.

## Rules

- Change nothing outside `visual/hasil/`. Do not edit `isi/`, `web/` or `visual/DAFTAR.md`.
- Never overwrite a delivery that is already installed. Ask for a new task instead.
- No text inside raster images. Image models misspell it, and the app shows real text next to the picture. SVG tasks may contain the exact text given in the task.
- No real children, teachers or artisans as a likeness source, and no copyrighted characters.
- Local culture must be drawn from the description in the task. If you are unsure whether something is accurate or respectful, leave it out and mention it in the pull request.
- SVG files must be self-contained: no scripts, event attributes, links, external fonts or images.
- Animations must stay calm: no flashing, and never more than three changes of brightness per second.

## Making a new task

Tasks are written by the content agent with the skill `.claude/skills/minta-visual/SKILL.md`. If you see a module that needs a picture, propose it in your pull request.
