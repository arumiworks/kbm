/** Menulis visual/DAFTAR.md: prompt lengkap yang tinggal disalin. Dengan --cek hanya memeriksa, dengan --status menampilkan keadaan tiap tugas. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { BENTUK_VISUAL } from '../skema/visual.ts'
import type { GayaVisual, TugasVisual } from '../skema/visual.ts'
import { bacaIsi } from './isi.ts'
import { STATUS_VISUAL, bacaVisual } from './visual.ts'

const rasio = (a: number, b: number): string => {
  const fpb = (x: number, y: number): number => (y ? fpb(y, x % y) : x)
  const f = fpb(a, b)
  return `${a / f}:${b / f}`
}

export function susunPrompt(t: TugasVisual, g: GayaVisual): string {
  const hasil = {
    gambar: `One finished image, ${t.lebar} x ${t.tinggi} px (aspect ratio ${rasio(t.lebar, t.tinggi)}), PNG or WebP, no transparency.`,
    'animasi-frame': `${t.frame} separate images, one per frame, each ${t.lebar} x ${t.tinggi} px (aspect ratio ${rasio(t.lebar, t.tinggi)}), PNG or WebP. Same camera, same framing, same lighting and same objects in every frame. Only the parts named in MOTION may change.`,
    'animasi-svg': `Two hand-written SVG files, both with viewBox="0 0 ${t.lebar} ${t.tinggi}": animasi.svg (looping, animated only with CSS @keyframes or SMIL inside the file) and diam.svg (the same scene, still, showing the completed state). No JavaScript, no event attributes, no external fonts, images or links, no <foreignObject>. Use font-family="ui-sans-serif, system-ui, sans-serif". Paint a solid white background. Each file under 200 KB.`,
  }[t.bentuk]
  return [
    `TASK\n${t.prompt}`,
    ...(t.tokoh.length ? [`CHARACTERS (keep identical in every image)\n${t.tokoh.map((k) => `- ${g.tokoh[k]}`).join('\n')}`] : []),
    ...(t.gerak ? [`MOTION\n${t.gerak}`] : []),
    `STYLE\n${g.gaya}`,
    `AVOID\n${t.hindari.map((h) => `- ${h}`).join('\n')}`,
    `OUTPUT\n${hasil}`,
    `ACCEPTANCE CHECK (verify before delivering)\n${t.syarat.map((s) => `- ${s}`).join('\n')}`,
  ].join('\n\n')
}

const berkas = (t: TugasVisual) => {
  const f = `visual/hasil/${t.id}/`
  if (t.bentuk === 'gambar') return `\`${f}gambar.png\``
  if (t.bentuk === 'animasi-svg') return `\`${f}animasi.svg\` and \`${f}diam.svg\``
  return `\`${f}frame-01.png\` to \`${f}frame-${String(t.frame).padStart(2, '0')}.png\``
}

export function susunDaftar(tugas: TugasVisual[], g: GayaVisual): string {
  return [
    '# Visual task list',
    'Generated from `visual/tugas/` by `npm run visual:daftar`. Do not edit by hand. Read `visual/AGENTS.md` first.\n\nEvery block below is a complete prompt. Copy it as it is.',
    ['| # | Task | Type | Written for |', '|---|---|---|---|', ...tugas.map((t, i) => `| ${i + 1} | [${t.id}](#${t.id}) | ${t.bentuk} | ${t.cocokUntuk} |`)].join('\n'),
    ...tugas.map((t) => [
      `## ${t.id}`,
      `${t.judul}. ${BENTUK_VISUAL[t.bentuk]}, prioritas ${t.prioritas}.`,
      [`- **Deliver to:** ${berkas(t)}`, `- **Used in:** ${t.letak ? `\`${t.letak.modul}\`${t.letak.bahan ? `, "${t.letak.bahan}"` : ''}${t.letak.panel ? `, panel ${t.letak.panel}` : ''}` : 'reference only, not shown in the app'}`,
        ...(t.referensi.length ? [`- **Attach as reference image:** ${t.referensi.map((r) => `the result in \`visual/hasil/${r}/\``).join(', ')}`] : [])].join('\n'),
      '````text\n' + susunPrompt(t, g) + '\n````',
    ].join('\n\n')),
  ].join('\n\n') + '\n'
}

if (import.meta.main) {
  const { gaya, tugas, salah } = bacaVisual('visual', bacaIsi('isi').modul)
  if (salah.length) {
    console.error('Ada masalah di folder visual:\n' + salah.map((s) => `  ${s}`).join('\n'))
    process.exit(1)
  }
  if (process.argv.includes('--status')) {
    console.log('| Tugas | Status |\n|---|---|\n' + tugas.map((t) => `| ${t.tugas.id} | ${STATUS_VISUAL[t.status]} |`).join('\n'))
  } else {
    const teks = susunDaftar(tugas.map((t) => t.tugas), gaya)
    const sama = existsSync('visual/DAFTAR.md') && readFileSync('visual/DAFTAR.md', 'utf8') === teks
    if (!process.argv.includes('--cek')) writeFileSync('visual/DAFTAR.md', teks)
    else if (!sama) {
      console.error('visual/DAFTAR.md belum sesuai dengan tugasnya. Jalankan npm run visual:daftar.')
      process.exit(1)
    }
    console.log(`${tugas.length} tugas visual lolos pemeriksaan.`)
  }
}
