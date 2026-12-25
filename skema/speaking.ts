import { z } from 'zod'
import { JENJANG, faseDariKelas } from './daftar.ts'
import { STATUS_UJIAN } from './ujian.ts'

const teks = z.string().trim().min(3)
const kunci = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]

/** Batas satu rekaman. Dipakai halaman, API, dan pemeriksaan isi. */
export const DETIK_PALING_LAMA = 60
export const UKURAN_REKAMAN = 1536 * 1024

/** Satu latihan speaking: isi/speaking/<id>.json */
export const SkemaSpeaking = z
  .strictObject({
    id: z.string().regex(/^bing-[a-d]-[1-9]-[a-z0-9]+(-[a-z0-9]+)*$/, 'Pola id: bing-fase-kelas-nama'),
    judul: teks,
    ringkasan: teks,
    jenjang: z.array(z.enum(kunci(JENJANG))).min(1),
    kelas: z.number().int().min(1).max(9),
    status: z.enum(kunci(STATUS_UJIAN)),
    penulis: teks,
    peninjau: teks.nullable(),
    situasi: teks,
    /** Nama orang dan tempat yang tidak ikut dihitung saat dibaca. */
    nama: z.array(z.string().min(1)).default([]),
    baca: z.array(z.strictObject({ kalimat: teks, arti: teks })).min(3),
    jawab: z.array(z.strictObject({ tanya: teks, arti: teks, petunjuk: z.array(z.string().min(2)).min(2), contoh: teks, detik: z.number().int().min(10).max(DETIK_PALING_LAMA) })).min(1),
    rubrik: z.array(z.strictObject({ aspek: teks, perluBantuan: teks, cukup: teks, mahir: teks })).min(2),
    tanpaAi: teks,
    riset: z.array(z.string()).default([]),
    lisensi: z.enum(['CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC-SA 4.0']),
  })
  .superRefine((s, ctx) => {
    const salah = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    if (!s.id.startsWith(`bing-${faseDariKelas(s.kelas).toLowerCase()}-${s.kelas}-`)) salah(['id'], 'Fase atau kelas tidak cocok dengan id')
    const boleh = s.kelas <= 6 ? ['sd', 'mi'] : ['smp', 'mts']
    if (s.jenjang.some((j) => !boleh.includes(j))) salah(['jenjang'], `Kelas ${s.kelas} hanya untuk ${boleh.join(' dan ')}`)
    if (s.status === 'siap' && !s.peninjau) salah(['status'], 'Status siap butuh nama guru peninjau')
  })
export type Speaking = z.infer<typeof SkemaSpeaking>
