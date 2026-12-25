import { z } from 'zod'
import { BAHAN, DIMENSI, IFP, JENJANG, LEVEL, MAPEL, MAPEL_MADRASAH, MODE, PENDEKATAN, PRINSIP, STATUS, TAHAP, faseDariKelas } from './daftar.ts'

const kunci = <T extends Record<string, unknown>>(o: T) => Object.keys(o) as [keyof T & string, ...(keyof T & string)[]]
const teks = z.string().trim().min(3)
const daftar = z.array(teks).min(1)

export const POLA_VERSI = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/
const tanggal = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tulis tanggal sebagai 2026-12-25')

/** Cara mengajar yang dipilih dan alasannya. Boleh kosong hanya di modul lama. */
const SkemaStrategi = z.strictObject({
  pendekatan: z.array(z.enum(kunci(PENDEKATAN))).min(1),
  mode: z.strictObject({ pilihan: z.enum(kunci(MODE)), alasan: teks }),
  /** cadangan: yang dipakai saat papan mati, rusak, atau tidak ada. */
  ifp: z.strictObject({ pilihan: z.enum(kunci(IFP)), alasan: teks, cadangan: teks.optional() }),
  konteksLokal: z.strictObject({
    provinsi: teks,
    kabupaten: teks.optional(),
    budaya: teks,
    kaitan: teks,
    /** Cara guru di daerah lain mengganti konteksnya. */
    padanan: teks,
  }).optional(),
  ai: z.strictObject({ alat: teks, kegunaan: teks, batas: teks, tanpaAi: teks }).optional(),
  riset: z.array(z.strictObject({ id: z.string(), dipakaiUntuk: teks })).default([]),
})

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
      /** Kode CP di isi/capaian. Kalau diisi, `capaian` harus kutipan persis dari naskahnya. */
      kodeCapaian: z.array(z.string()).min(1).optional(),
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
      karakteristikMateri: teks.optional(),
      lintasDisiplin: teks.optional(),
      miskonsepsi: z.array(z.strictObject({ keliru: teks, luruskan: teks })).min(1).optional(),
    }),
    strategi: SkemaStrategi.optional(),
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
            prinsip: z.array(z.enum(kunci(PRINSIP))).min(1).optional(),
          }),
        ).min(3),
      }),
    ).min(1),
    evaluasi: z.strictObject({
      formatif: daftar,
      soal: z.array(z.strictObject({ tujuan: z.string(), pertanyaan: teks, kunci: teks, level: z.enum(kunci(LEVEL)).optional(), skor: z.number().int().positive().optional() })).min(1),
      rubrik: z.array(z.strictObject({ kriteria: teks, perluBantuan: teks, cukup: teks, mahir: teks })).min(1),
      ketuntasan: teks.optional(),
      observasi: daftar.optional(),
      remedial: daftar,
      pengayaan: daftar,
      refleksiGuru: daftar,
      refleksiMurid: daftar,
    }),
    bahanAjar: z.array(z.strictObject({
      judul: teks,
      jenis: z.enum(kunci(BAHAN)),
      isi: teks,
      tabel: z.strictObject({ kepala: z.array(z.string()).min(1), baris: z.array(z.array(z.string())).min(1) }).optional(),
      /** Khusus komik. */
      panel: z.array(z.strictObject({ adegan: teks, dialog: z.array(z.strictObject({ siapa: z.string().min(1), kata: z.string().min(1) })) })).min(2).optional(),
      kunci: teks.optional(),
    })).min(1),
    gambar: z.array(z.strictObject({
      berkas: z.string().regex(/^[a-z0-9-]+\.(webp|svg)$/, 'Pakai .webp atau .svg dengan nama huruf kecil'),
      /** Versi bergerak dari gambar yang sama. `berkas` tetap gambar diamnya. */
      gerak: z.string().regex(/^[a-z0-9-]+-gerak\.(webp|svg)$/, 'Nama animasi berakhir -gerak.webp atau -gerak.svg').optional(),
      alt: teks, sumber: teks, lisensi: teks,
      untuk: z.strictObject({ bahan: teks, panel: z.number().int().min(1).optional() }).optional(),
      /** Id tugas di visual/tugas yang menghasilkannya. */
      tugas: z.string().optional(),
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
    m.bahanAjar.forEach((b, i) => {
      if ((b.jenis === 'komik') !== !!b.panel) salah(['bahanAjar', i, 'panel'], 'Panel wajib untuk komik, dan hanya untuk komik')
      if (b.tabel?.baris.some((r) => r.length !== b.tabel!.kepala.length)) salah(['bahanAjar', i, 'tabel'], 'Jumlah kolom tidak sama dengan kepala tabel')
    })
    m.gambar.forEach((g, i) => {
      const b = m.bahanAjar.find((x) => x.judul === g.untuk?.bahan)
      if (g.untuk && (!b || (g.untuk.panel && !b.panel?.[g.untuk.panel - 1]))) salah(['gambar', i, 'untuk'], 'Bahan atau panel ini tidak ada')
    })
    const s = m.strategi
    if (s && s.ifp.pilihan !== 'tidak-perlu' && !s.ifp.cadangan) salah(['strategi', 'ifp', 'cadangan'], 'Tulis cadangan kalau papan interaktif dipakai')
    if (s?.pendekatan.some((p) => p.startsWith('etno') || p === 'budaya-lokal') && !s.konteksLokal) salah(['strategi', 'konteksLokal'], 'Pendekatan budaya butuh konteks lokal')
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

/**
 * Inti tetap yang sama di semua pendekatan satu bahasan: isi/inti/<id>.json.
 * Yang wajib menurut aturan hanya CP. Bagian lain dijaga aplikasi supaya semua pendekatan menuju hasil yang sama.
 */
export const SkemaInti = z.strictObject({
  id: z.string().regex(/^[a-z]+-[a-d]-[1-9]-[a-z0-9]+(-[a-z0-9]+)*$/),
  judul: teks,
  capaian: teks,
  kodeCapaian: z.array(z.string()).min(1),
  tujuan: SkemaIsi.shape.perencanaan.shape.tujuan,
  karakteristikMateri: teks,
  miskonsepsi: z.array(z.strictObject({ keliru: teks, luruskan: teks })).min(1),
  rubrik: SkemaIsi.shape.evaluasi.shape.rubrik,
})
export type Inti = z.infer<typeof SkemaInti>
export const BAGIAN_INTI = { capaian: 'capaian', kodeCapaian: 'kode CP', tujuan: 'tujuan', karakteristikMateri: 'konsep pokok', miskonsepsi: 'miskonsepsi', rubrik: 'rubrik' } as const
export const intiDari = ({ perencanaan: p, evaluasi: e }: IsiModul) => ({ capaian: p.capaian, kodeCapaian: p.kodeCapaian, tujuan: p.tujuan, karakteristikMateri: p.karakteristikMateri, miskonsepsi: p.miskonsepsi, rubrik: e.rubrik })

/** Keterangan modul: isi/modul/<id>/modul.json */
export const SkemaMeta = z
  .strictObject({
    id: z.string().regex(/^[a-z]+-[a-d]-[1-9]-[a-z0-9]+(-[a-z0-9]+)*$/, 'Pola id: mapel-fase-kelas-topik'),
    status: z.enum(kunci(STATUS)),
    versiTerbit: z.string().regex(POLA_VERSI),
    /** Kode topik di isi/peta yang diajarkan modul ini. */
    topik: z.array(z.string()).default([]),
    /** Id di isi/inti. Modul dengan inti yang sama adalah pilihan pendekatan untuk bahasan yang sama. */
    inti: z.string().optional(),
    varian: z.strictObject({ nama: z.string().trim().min(3).max(40), cocok: teks }).optional(),
    perubahan: z.array(z.strictObject({
      versi: z.string().regex(POLA_VERSI),
      tanggal,
      catatan: teks,
      penulis: teks,
      peninjau: teks.nullable(),
    })).min(1),
  })
  .superRefine((m, ctx) => {
    if (!m.inti !== !m.varian) ctx.addIssue({ code: 'custom', path: ['varian'], message: 'inti dan varian harus diisi bersama' })
    const kini = m.perubahan.find((p) => p.versi === m.versiTerbit)
    if (!kini) ctx.addIssue({ code: 'custom', path: ['versiTerbit'], message: 'Versi ini belum punya catatan di perubahan' })
    if (m.status === 'terbit' && kini && !kini.peninjau)
      ctx.addIssue({ code: 'custom', path: ['status'], message: 'Status terbit butuh nama guru peninjau' })
  })
export type MetaModul = z.infer<typeof SkemaMeta>

export const SkemaAcuan = z.array(z.strictObject({
  id: z.string().regex(/^[a-z0-9-]+$/),
  judul: teks,
  jenis: z.enum(['capaian', 'standar', 'kurikulum', 'panduan']),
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
