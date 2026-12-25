import { z } from 'zod'
import { JENJANG } from './daftar.ts'

const teks = z.string().trim().min(3)
const kunci = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]

/** Teks Capaian Pembelajaran resmi satu mata pelajaran: isi/capaian/<kode>-<dasar|menengah>.json */
export const SkemaCapaian = z.strictObject({
  kode: z.string().regex(/^[A-Z]{2,5}$/),
  nama: teks,
  /** Id naskahnya di isi/acuan/acuan.json. */
  acuan: z.string(),
  capaian: z.array(z.strictObject({
    kode: z.string().regex(/^CP-[A-Z0-9-]+-[A-D]-\d{2}$/),
    fase: z.enum(['A', 'B', 'C', 'D']),
    cabang: teks.optional(),
    elemen: teks,
    subelemen: teks.optional(),
    /** Disalin apa adanya dari naskah, termasuk salah ketiknya. */
    teks,
  })).min(1),
})
export type Capaian = z.infer<typeof SkemaCapaian>

/** Jam intrakurikuler setahun menurut struktur kurikulum: isi/acuan/struktur.json */
export const SkemaStruktur = z.array(z.strictObject({
  acuan: z.string(),
  jenjang: z.array(z.enum(kunci(JENJANG))).min(1),
  /** Kode mata pelajaran, lalu jam untuk setiap kelas. */
  jam: z.record(z.string(), z.record(z.string().regex(/^[1-9]$/), z.number().int().positive())),
  /** Muatan lokal hanya dibatasi paling banyak. */
  paling: z.record(z.string(), z.record(z.string().regex(/^[1-9]$/), z.number().int().positive())).default({}),
}))
export type Struktur = z.infer<typeof SkemaStruktur>

export const JENIS_CATATAN = {
  'fase-lain': 'Milik fase lain',
  'di-luar': 'Tidak disebut di CP',
  'tanpa-cp': 'Belum ada CP',
} as const

/** Menyamakan spasi, tanda petik, dan huruf besar supaya kutipan bisa dibandingkan dengan naskah. */
export const ratakan = (t: string) => t.replace(/[’‘`]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim().toLowerCase()
