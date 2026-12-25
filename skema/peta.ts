import { z } from 'zod'
import { JENJANG, MAPEL } from './daftar.ts'
import { JENIS_CATATAN } from './capaian.ts'

const teks = z.string().trim().min(3)
const kunci = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]

export const JENIS_MAPEL = { wajib: 'Wajib', pilihan: 'Pilihan', mulok: 'Muatan lokal' } as const

/** Topik satu mata pelajaran untuk kelas 1 sampai 6 atau 7 sampai 9: isi/peta/<kode>-<dasar|menengah>.json */
export const SkemaPeta = z
  .strictObject({
    kode: z.string().regex(/^[A-Z]{2,5}$/),
    nama: teks,
    /** Kode mata pelajaran di aplikasi ini, dipakai di awal id modul. */
    mapel: z.enum(kunci(MAPEL)),
    jenis: z.enum(kunci(JENIS_MAPEL)),
    jenjang: z.array(z.enum(kunci(JENJANG))).min(1),
    /** false berarti urutan topiknya masih ditinjau dan bisa berubah. */
    dikurasi: z.boolean(),
    sumber: teks,
    topik: z.array(z.strictObject({
      kode: z.string().regex(/^[A-Z0-9-]+-K[1-9]-[A-Z0-9-]+$/),
      kelas: z.number().int().min(1).max(9),
      semester: z.union([z.literal(1), z.literal(2)]),
      urutan: z.number().int().positive(),
      judul: teks,
      cabang: teks.optional(),
      jp: z.number().int().nonnegative().optional(),
      tujuan: z.array(teks).min(1),
      /** Kode capaian resmi di isi/capaian yang menjadi dasar topik ini. */
      cp: z.array(z.string()).optional(),
      /** Bagian topik yang tidak cocok dengan CP di fasenya. */
      catatan: z.strictObject({ jenis: z.enum(kunci(JENIS_CATATAN)), teks }).optional(),
    })).min(1),
  })
  .superRefine((p, ctx) => {
    const boleh = p.jenjang.some((j) => j === 'sd' || j === 'mi') ? [1, 6] : [7, 9]
    p.topik.forEach((t, i) => {
      if (t.kelas < boleh[0]! || t.kelas > boleh[1]!) ctx.addIssue({ code: 'custom', path: ['topik', i, 'kelas'], message: `Kelas ${t.kelas} bukan untuk ${p.jenjang.join(' dan ')}` })
      if (!t.kode.includes(`-K${t.kelas}-`)) ctx.addIssue({ code: 'custom', path: ['topik', i, 'kode'], message: 'Kelas di kode berbeda dari kelas topiknya' })
    })
  })
export type Peta = z.infer<typeof SkemaPeta>
export type Topik = Peta['topik'][number]

/** Alamat halaman satu mata pelajaran di satu kelas, misalnya mtk-4. */
export const idPeta = (kode: string, kelas: number) => `${kode.toLowerCase()}-${kelas}`
