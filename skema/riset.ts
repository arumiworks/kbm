import { z } from 'zod'
import { MAPEL, TEMA } from './daftar.ts'

const teks = z.string().trim().min(3)
const kunci = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tulis tanggal sebagai 2026-12-25')

export const KEKUATAN = {
  kuat: 'Bukti kuat',
  sedang: 'Bukti sedang',
  awal: 'Bukti awal',
} as const

/** Paling lama dua tahun sebelum tanggal dicek. */
export const batasRiset = (dicek: string) => `${Number(dicek.slice(0, 4)) - 2}${dicek.slice(4)}`

/** Satu artikel: isi/riset/artikel/<id>.json */
export const SkemaRiset = z
  .strictObject({
    id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    judul: teks,
    penulis: z.array(teks).min(1),
    jurnal: teks,
    jenis: z.enum(['jurnal', 'prosiding']),
    /** Boleh hanya tahun atau bulan kalau tanggalnya tidak ditulis jurnal. */
    terbit: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'Tulis 2026, 2026-12, atau 2026-12-25'),
    doi: z.string().regex(/^10\.\d{4,9}\/\S+$/).nullable(),
    alamat: z.url({ protocol: /^https$/ }),
    tema: z.array(z.enum(kunci(TEMA))).min(1),
    mapel: z.array(z.enum(kunci(MAPEL))).default([]),
    daerah: teks.optional(),
    metode: teks,
    subjek: teks,
    temuan: teks,
    batasan: teks,
    pemakaian: teks,
    kekuatan: z.enum(kunci(KEKUATAN)),
    dicek: z.strictObject({ tanggal, lewat: z.enum(['naskah lengkap', 'abstrak']) }),
  })
  .superRefine((r, ctx) => {
    if (r.terbit < batasRiset(r.dicek.tanggal)) ctx.addIssue({ code: 'custom', path: ['terbit'], message: 'Terbit lebih dari dua tahun sebelum dicek' })
    if (r.terbit > r.dicek.tanggal) ctx.addIssue({ code: 'custom', path: ['terbit'], message: 'Tanggal terbit setelah tanggal dicek' })
    if (r.kekuatan === 'kuat' && r.dicek.lewat === 'abstrak') ctx.addIssue({ code: 'custom', path: ['kekuatan'], message: 'Bukti kuat hanya boleh ditulis setelah membaca naskah lengkap' })
  })
export type Riset = z.infer<typeof SkemaRiset>
