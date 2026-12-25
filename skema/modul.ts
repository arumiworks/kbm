import { z } from 'zod'
import { DIMENSI, JENJANG, MAPEL, MAPEL_MADRASAH, STATUS, TAHAP, faseDariKelas } from './daftar.ts'

const kunci = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
const teks = z.string().trim().min(3)
const daftar = z.array(teks).min(1)

export const POLA_VERSI = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tulis tanggal sebagai 2026-12-25')

/** Isi satu versi modul: isi/modul/<id>/versi/<versi>.json */
export const SkemaIsi = z
  .strictObject({
    judul: teks,
    ringkasan: teks,
    mapel: z.enum(kunci(MAPEL)),
    jenjang: z.array(z.enum(kunci(JENJANG))).min(1),
    kelas: z.number().int().min(1).max(9),
    fase: z.enum(['A', 'B', 'C', 'D']),
    alokasi: z.strictObject({ pertemuan: z.number().int().min(1).max(20), menitPerPertemuan: z.number().int().min(30).max(240) }),
    acuan: z.array(z.string()).min(1),
    perencanaan: z.strictObject({
      capaian: teks,
      tujuan: z.array(z.strictObject({ id: z.string().regex(/^T\d+$/), teks })).min(1),
      prasyarat: daftar,
      asesmenAwal: daftar,
      dimensi: z.array(z.enum(kunci(DIMENSI))).min(1),
      praktikPedagogis: teks,
      kemitraan: teks,
      lingkungan: teks,
      teknologi: teks,
      alatBahan: daftar,
      topikKbc: teks.optional(),
    }),
    pelaksanaan: z.array(
      z.strictObject({
        judul: teks,
        langkah: z.array(
          z.strictObject({
            tahap: z.enum(kunci(TAHAP)),
            menit: z.number().int().positive(),
            kegiatan: teks,
            dibantu: teks.optional(),
            menantang: teks.optional(),
          }),
        ).min(3),
      }),
    ).min(1),
    evaluasi: z.strictObject({
      formatif: daftar,
      soal: z.array(z.strictObject({ tujuan: z.string(), pertanyaan: teks, kunci: teks })).min(1),
      rubrik: z.array(z.strictObject({ kriteria: teks, perluBantuan: teks, cukup: teks, mahir: teks })).min(1),
      remedial: daftar,
      pengayaan: daftar,
      refleksiGuru: daftar,
      refleksiMurid: daftar,
    }),
    bahanAjar: z.array(z.strictObject({ judul: teks, jenis: z.enum(['bacaan', 'lkpd', 'media']), isi: teks })).min(1),
    gambar: z.array(z.strictObject({
      berkas: z.string().regex(/^[a-z0-9-]+\.(webp|svg)$/, 'Pakai .webp atau .svg dengan nama huruf kecil'),
      alt: teks, sumber: teks, lisensi: teks,
    })).default([]),
    sumber: daftar,
    lisensi: z.enum(['CC BY 4.0', 'CC BY-SA 4.0', 'CC BY-NC-SA 4.0']),
  })
  .superRefine((m, ctx) => {
    const salah = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    if (m.fase !== faseDariKelas(m.kelas)) salah(['fase'], `Kelas ${m.kelas} termasuk Fase ${faseDariKelas(m.kelas)}`)
    const boleh = m.kelas <= 6 ? ['sd', 'mi'] : ['smp', 'mts']
    if (m.jenjang.some((j) => !boleh.includes(j))) salah(['jenjang'], `Kelas ${m.kelas} hanya untuk ${boleh.join(' dan ')}`)
    const madrasah = m.jenjang.some((j) => j === 'mi' || j === 'mts')
    if (MAPEL_MADRASAH.includes(m.mapel) && m.jenjang.some((j) => j === 'sd' || j === 'smp'))
      salah(['jenjang'], `${MAPEL[m.mapel]} hanya untuk madrasah`)
    if (m.perencanaan.topikKbc && !madrasah) salah(['perencanaan', 'topikKbc'], 'Topik KBC hanya untuk MI dan MTs')
    if (m.pelaksanaan.length !== m.alokasi.pertemuan)
      salah(['pelaksanaan'], `Alokasi menyebut ${m.alokasi.pertemuan} pertemuan, isinya ${m.pelaksanaan.length}`)
    m.pelaksanaan.forEach((p, i) => {
      const jumlah = p.langkah.reduce((n, l) => n + l.menit, 0)
      if (jumlah !== m.alokasi.menitPerPertemuan)
        salah(['pelaksanaan', i], `Jumlah menit ${jumlah}, seharusnya ${m.alokasi.menitPerPertemuan}`)
    })
    const semuaTahap = new Set(m.pelaksanaan.flatMap((p) => p.langkah.map((l) => l.tahap)))
    for (const t of ['memahami', 'mengaplikasi', 'merefleksi'] as const)
      if (!semuaTahap.has(t)) salah(['pelaksanaan'], `Belum ada langkah ${t}`)
    const tujuan = m.perencanaan.tujuan.map((t) => t.id)
    if (new Set(tujuan).size !== tujuan.length) salah(['perencanaan', 'tujuan'], 'Ada id tujuan yang sama')
    m.evaluasi.soal.forEach((s, i) => {
      if (!tujuan.includes(s.tujuan)) salah(['evaluasi', 'soal', i, 'tujuan'], `Tujuan ${s.tujuan} tidak ada`)
    })
    for (const t of tujuan)
      if (!m.evaluasi.soal.some((s) => s.tujuan === t)) salah(['evaluasi', 'soal'], `Tujuan ${t} belum punya soal`)
  })
export type IsiModul = z.infer<typeof SkemaIsi>

/** Keterangan modul: isi/modul/<id>/modul.json */
export const SkemaMeta = z
  .strictObject({
    id: z.string().regex(/^[a-z]+-[a-d]-[1-9]-[a-z0-9]+(-[a-z0-9]+)*$/, 'Pola id: mapel-fase-kelas-topik'),
    status: z.enum(kunci(STATUS)),
    versiTerbit: z.string().regex(POLA_VERSI),
    perubahan: z.array(z.strictObject({
      versi: z.string().regex(POLA_VERSI),
      tanggal,
      catatan: teks,
      penulis: teks,
      peninjau: teks.nullable(),
    })).min(1),
  })
  .superRefine((m, ctx) => {
    const kini = m.perubahan.find((p) => p.versi === m.versiTerbit)
    if (!kini) ctx.addIssue({ code: 'custom', path: ['versiTerbit'], message: 'Versi ini belum punya catatan di perubahan' })
    if (m.status === 'terbit' && kini && !kini.peninjau)
      ctx.addIssue({ code: 'custom', path: ['status'], message: 'Status terbit butuh nama guru peninjau' })
  })
export type MetaModul = z.infer<typeof SkemaMeta>

export const SkemaAcuan = z.array(z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  judul: teks,
  jenis: z.enum(['capaian', 'standar', 'kurikulum']),
  /** Mata pelajaran yang diatur. Kosong berarti semua. */
  mapel: z.array(z.enum(kunci(MAPEL))).default([]),
  tahun: z.number().int(),
  digantikanOleh: z.string().nullable(),
  /** Apa yang benar-benar dibaca saat mencatat acuan ini. */
  dicek: z.strictObject({ tanggal, lewat: z.enum(['naskah resmi', 'laman resmi', 'ulasan pihak lain']) }),
  catatan: teks.optional(),
}))
export type Acuan = z.infer<typeof SkemaAcuan>[number]

export function urutVersi(a: string, b: string): number {
  const [x, y] = [a.split('.').map(Number), b.split('.').map(Number)]
  for (let i = 0; i < 3; i++) if (x[i] !== y[i]) return x[i]! - y[i]!
  return 0
}

/** Kunci jawaban tidak pernah keluar lewat API umum. */
export function tanpaKunci(isi: IsiModul) {
  return { ...isi, evaluasi: { ...isi.evaluasi, soal: isi.evaluasi.soal.map(({ kunci: _, ...s }) => s) } }
}
export type IsiUmum = ReturnType<typeof tanpaKunci>
