import { z } from 'zod'
import { JENJANG, MAPEL, faseDariKelas } from './daftar.ts'

const teks = z.string().trim().min(3)
const kunci = <T extends object>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
const dasar = { tujuan: teks, pertanyaan: teks, skor: z.number().positive() }

export const STATUS_UJIAN = { draf: 'Draf', contoh: 'Contoh, belum ditinjau guru', siap: 'Siap dipakai' } as const
export const JENIS_UJIAN = {
  harian: 'Ulangan harian', 'tengah-semester': 'Tengah semester', 'akhir-semester': 'Akhir semester', 'akhir-jenjang': 'Akhir jenjang',
} as const

export const BENTUK_SOAL = { 'pilihan-ganda': 'Pilihan ganda', isian: 'Isian singkat', uraian: 'Uraian' } as const
export const CETAK_UJIAN = {
  soal: { nama: 'Lembar soal', keterangan: 'Untuk murid, tanpa kunci.' },
  jawaban: { nama: 'Lembar jawaban', keterangan: 'Dipakai kalau murid menjawab di kertas terpisah.' },
  kunci: { nama: 'Kunci dan kisi-kisi', keterangan: 'Untuk guru: kunci, pedoman skor, dan tujuan yang diukur setiap soal.' },
} as const
export type KodeCetakUjian = keyof typeof CETAK_UJIAN
export const TEMPAT_JAWAB = { lembar: { nama: 'Di lembar soal' }, terpisah: { nama: 'Di lembar jawaban' } } as const
export type TempatJawab = keyof typeof TEMPAT_JAWAB

const nomor = z.number().int().min(1)
/** Bacaan, tabel, atau gambar yang dipakai beberapa soal berurutan. Letaknya di atas soal pertamanya. */
const SkemaRujukan = z.strictObject({
  judul: teks,
  dari: nomor,
  sampai: nomor,
  isi: teks.optional(),
  tabel: z.strictObject({ kepala: z.array(z.string()).min(1), baris: z.array(z.array(z.string())).min(1) }).optional(),
  gambar: z.strictObject({ berkas: z.string().regex(/^[a-z0-9-]+\.(webp|svg)$/, 'Pakai .webp atau .svg dengan nama huruf kecil'), alt: teks, sumber: teks, lisensi: teks }).optional(),
})
export type Rujukan = z.infer<typeof SkemaRujukan>
export const untukSoal = ({ dari, sampai }: Rujukan) => (dari === sampai ? `Untuk soal nomor ${dari}` : `Untuk soal nomor ${dari} ${sampai - dari === 1 ? 'dan' : 'sampai'} ${sampai}`)

/** Satu paket soal ujian: isi/ujian/<id>.json. Draf hanya ada di repositori. */
export const SkemaUjian = z
  .strictObject({
    id: z.string().regex(/^[a-z]+-[a-d]-[1-9]-[a-z0-9]+(-[a-z0-9]+)*$/, 'Pola id: mapel-fase-kelas-nama'),
    judul: teks,
    jenis: z.enum(kunci(JENIS_UJIAN)),
    mapel: z.enum(kunci(MAPEL)),
    jenjang: z.array(z.enum(kunci(JENJANG))).min(1),
    kelas: z.number().int().min(1).max(9),
    menit: z.number().int().min(10).max(240),
    status: z.enum(kunci(STATUS_UJIAN)),
    penulis: teks,
    peninjau: teks.nullable(),
    modul: z.array(z.string()).default([]),
    rujukan: z.array(SkemaRujukan).default([]),
    soal: z.array(z.discriminatedUnion('bentuk', [
      z.strictObject({ bentuk: z.literal('pilihan-ganda'), ...dasar, pilihan: z.record(z.string().regex(/^[A-E]$/), z.string().min(1)), kunci: z.string().regex(/^[A-E]$/) }),
      z.strictObject({ bentuk: z.literal('isian'), ...dasar, kunci: z.string().min(1) }),
      z.strictObject({ bentuk: z.literal('uraian'), ...dasar, kunci: teks, pedomanSkor: z.array(teks).min(1), /** Kotak kosong, bukan garis, karena murid menggambar. */ jawab: z.literal('gambar').optional() }),
    ])).min(1),
  })
  .superRefine((u, ctx) => {
    const salah = (path: (string | number)[], message: string) => ctx.addIssue({ code: 'custom', path, message })
    if (!u.id.startsWith(`${u.mapel}-${faseDariKelas(u.kelas).toLowerCase()}-${u.kelas}-`)) salah(['id'], 'Mapel, fase, atau kelas tidak cocok dengan id')
    const boleh = u.kelas <= 6 ? ['sd', 'mi'] : ['smp', 'mts']
    if (u.jenjang.some((j) => !boleh.includes(j))) salah(['jenjang'], `Kelas ${u.kelas} hanya untuk ${boleh.join(' dan ')}`)
    if (u.status === 'siap' && !u.peninjau) salah(['status'], 'Status siap butuh nama guru peninjau')
    let akhir = 0
    u.rujukan.forEach((r, i) => {
      if (!r.isi && !r.tabel && !r.gambar) salah(['rujukan', i], 'Isi dengan teks, tabel, atau gambar')
      if (r.tabel?.baris.some((b) => b.length !== r.tabel!.kepala.length)) salah(['rujukan', i, 'tabel'], 'Jumlah kolom tidak sama dengan kepala tabel')
      if (r.sampai < r.dari || r.sampai > u.soal.length) salah(['rujukan', i], `Nomor soal harus urut dan paling besar ${u.soal.length}`)
      if (r.dari <= akhir) salah(['rujukan', i, 'dari'], 'Rujukan harus urut dan tidak bertumpuk')
      if (new Set(u.soal.slice(r.dari - 1, r.sampai).map((s) => s.bentuk)).size > 1) salah(['rujukan', i], 'Semua soalnya harus berbentuk sama')
      akhir = r.sampai
    })
    u.soal.forEach((s, i) => {
      if (s.bentuk !== 'pilihan-ganda') return
      if (!(s.kunci in s.pilihan)) salah(['soal', i, 'kunci'], `Kunci ${s.kunci} tidak ada di pilihan`)
      const isi = Object.values(s.pilihan)
      if (isi.length < 3) salah(['soal', i, 'pilihan'], 'Paling sedikit tiga pilihan')
      if (new Set(isi).size !== isi.length) salah(['soal', i, 'pilihan'], 'Ada pilihan yang sama')
    })
  })
export type Ujian = z.infer<typeof SkemaUjian>
