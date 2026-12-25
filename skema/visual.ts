import { z } from 'zod'

const teks = z.string().trim().min(3)

/** Bentuk hasil yang diminta dari agent visual. */
export const BENTUK_VISUAL = {
  gambar: 'Gambar diam',
  'animasi-frame': 'Animasi dari beberapa frame',
  'animasi-svg': 'Animasi SVG',
} as const

/** Satu tugas untuk agent visual: visual/tugas/<id>.json. Prompt ditulis dalam bahasa Inggris. */
export const SkemaTugasVisual = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).refine((i) => !/-gerak$|-\d+$/.test(i) || /-panel-\d+$/.test(i), 'Id tidak boleh berakhir -gerak atau angka, kecuali -panel-<angka>'),
    judul: teks,
    prioritas: z.number().int().min(1).max(3),
    bentuk: z.enum(Object.keys(BENTUK_VISUAL) as [keyof typeof BENTUK_VISUAL, ...(keyof typeof BENTUK_VISUAL)[]]),
    /** Untuk agent apa prompt ini ditulis. Agent lain tetap boleh mengerjakan. */
    cocokUntuk: teks,
    /** null untuk gambar acuan yang tidak dipasang di modul. */
    letak: z.strictObject({ modul: z.string(), bahan: teks.optional(), panel: z.number().int().min(1).optional() }).nullable(),
    lebar: z.number().int().min(400).max(2000),
    tinggi: z.number().int().min(300).max(2000),
    tokoh: z.array(z.string()).default([]),
    referensi: z.array(z.string()).default([]),
    prompt: z.string().min(200, 'Prompt terlalu pendek, jelaskan adegan, susunan, dan detailnya'),
    gerak: z.string().min(150).optional(),
    frame: z.number().int().min(2).max(12).optional(),
    hindari: z.array(teks).min(1),
    syarat: z.array(teks).min(2),
    /** Teks pengganti berbahasa Indonesia, dipakai di aplikasi. */
    alt: z.string().min(20),
  })
  .superRefine((t, ctx) => {
    const salah = (path: string, message: string) => ctx.addIssue({ code: 'custom', path: [path], message })
    if ((t.bentuk !== 'gambar') !== !!t.gerak) salah('gerak', 'Wajib untuk animasi, dan hanya untuk animasi')
    if ((t.bentuk === 'animasi-frame') !== !!t.frame) salah('frame', 'Jumlah frame wajib untuk animasi-frame, dan hanya untuk itu')
    if (t.letak?.panel && !t.letak.bahan) salah('letak', 'Panel butuh nama bahan')
  })
export type TugasVisual = z.infer<typeof SkemaTugasVisual>

/** Boleh ada di visual/hasil/<id>/catatan.json. */
export const SkemaCatatanVisual = z.strictObject({ alat: teks, tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/), catatan: teks.optional() })

export const SkemaGayaVisual = z.strictObject({ gaya: z.string().min(100), tokoh: z.record(z.string(), z.string().min(50)) })
export type GayaVisual = z.infer<typeof SkemaGayaVisual>
