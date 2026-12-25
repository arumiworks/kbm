import type { Topik } from './peta.ts'

/** Dokumen rencana setahun yang disusun dari peta kurikulum. */
export const RENCANA = {
  atp: { nama: 'ATP', panjang: 'Alur Tujuan Pembelajaran', keterangan: 'Tujuan pembelajaran berurutan dari awal sampai akhir fase, beserta CP yang dituju.' },
  prota: { nama: 'Prota', panjang: 'Program Tahunan', keterangan: 'Topik dan jam pelajaran untuk satu tahun, dibagi dua semester.' },
  promes: { nama: 'Promes', panjang: 'Program Semester', keterangan: 'Jam pelajaran setiap topik, dibagi ke minggu efektif.' },
} as const
export type KodeRencana = keyof typeof RENCANA

export type Semester = 1 | 2
export type BarisRencana = Pick<Topik, 'kode' | 'judul' | 'tujuan' | 'cabang' | 'cp' | 'catatan'> & { semester: Semester; jp: number }
/** Urutan, semester, dan jam yang dipilih guru. Topiknya sendiri tetap dari peta. */
export type Susunan = { kode: string; semester: Semester; jp: number }[]

export const BULAN = { 1: ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'], 2: ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'] } as const
export const MINGGU_SEBULAN = 5
/** Satu semester: 6 bulan, masing-masing 5 minggu. true berarti minggu efektif. */
export type Minggu = boolean[]
export type Kalender = Record<Semester, Minggu>

/** Kelas terakhir di jenjangnya punya semester 2 yang lebih pendek. */
export const kelasAkhir = (kelas: number) => kelas === 6 || kelas === 9

const dariBulan = (bulan: number[][]): Minggu => bulan.flatMap((b) => Array.from({ length: MINGGU_SEBULAN }, (_, i) => b.includes(i + 1)))
/**
 * Titik awal yang diubah guru menurut kalender daerahnya: 18 minggu tiap semester, atau 14 di semester 2 kelas akhir,
 * sama dengan hitungan struktur kurikulum. Letaknya mengikuti Senin tahun pelajaran 2026/2027.
 */
export const kalenderAwal = (kelas: number): Kalender => ({
  1: dariBulan([[3, 4], [1, 2, 3, 4, 5], [1, 2, 3, 4], [1, 2, 3, 4], [1, 2, 3], []]),
  2: dariBulan(kelasAkhir(kelas) ? [[1, 2, 3, 4], [1, 2, 3, 4], [1, 4, 5], [1, 2, 3], [], []] : [[1, 2, 3, 4], [1, 2, 3, 4], [1, 4, 5], [1, 2, 3, 4], [1, 2, 3], []]),
})
export const jumlahMinggu = (m: Minggu) => m.filter(Boolean).length

export const totalJp = (baris: { jp: number; semester: Semester }[], s?: Semester) => baris.reduce((n, b) => n + (s === undefined || b.semester === s ? b.jp : 0), 0)

/** Menggabungkan topik peta dengan susunan guru. Topik baru di peta masuk di akhir semesternya, topik yang hilang dibuang. */
export function susunRencana(topik: Topik[], susunan: Susunan = []): BarisRencana[] {
  const baku = (t: Topik): BarisRencana => ({ kode: t.kode, judul: t.judul, tujuan: t.tujuan, cabang: t.cabang, cp: t.cp, catatan: t.catatan, semester: t.semester, jp: t.jp ?? 0 })
  const peta = new Map(topik.map((t) => [t.kode, t]))
  const diatur = susunan.flatMap((s) => { const t = peta.get(s.kode); peta.delete(s.kode); return t ? [{ ...baku(t), semester: s.semester, jp: s.jp }] : [] })
  const semua = [...diatur, ...topik.filter((t) => peta.has(t.kode)).map(baku)]
  return ([1, 2] as const).flatMap((s) => semua.filter((b) => b.semester === s))
}

/** Memindahkan satu topik ke atas atau ke bawah. Di batas semester, topiknya pindah semester dulu. */
export function pindahTopik(baris: BarisRencana[], kode: string, arah: -1 | 1): BarisRencana[] {
  const i = baris.findIndex((b) => b.kode === kode), ini = baris[i]
  if (!ini) return baris
  const lawan = baris[i + arah]
  if (lawan?.semester === ini.semester) {
    const baru = [...baris]
    baru[i] = lawan
    baru[i + arah] = ini
    return baru
  }
  const semester: Semester = arah === 1 ? 2 : 1
  return ini.semester === semester ? baris : baris.map((b) => (b === ini ? { ...b, semester } : b))
}

export const jadiSusunan = (baris: BarisRencana[]): Susunan => baris.map(({ kode, semester, jp }) => ({ kode, semester, jp }))

/** Jam seminggu menurut peta: jumlah setahun dibagi minggu di struktur kurikulum. */
export const jpSeminggu = (topik: { jp?: number }[], kelas: number) => Math.max(1, Math.round(topik.reduce((n, t) => n + (t.jp ?? 0), 0) / (kelasAkhir(kelas) ? 32 : 36)))

/** Mengisi minggu efektif dari depan, topik demi topik. sisa dan kurang tidak pernah terisi bersamaan. */
export function bagiMinggu(baris: { kode: string; jp: number }[], minggu: Minggu, seminggu: number) {
  const ruang = minggu.map((efektif) => (efektif ? seminggu : 0))
  let m = 0, kurang = 0
  const isi = baris.map((b) => {
    const sel = ruang.map(() => 0)
    let sisa = b.jp
    while (sisa > 0 && m < ruang.length) {
      const ambil = Math.min(sisa, ruang[m]!)
      sel[m]! += ambil
      ruang[m]! -= ambil
      sisa -= ambil
      if (ruang[m] === 0) m++
    }
    kurang += sisa
    return { kode: b.kode, sel }
  })
  return { isi, cadangan: ruang, sisa: ruang.reduce((a, b) => a + b, 0), kurang }
}

/** Cabang yang diajarkan sendiri-sendiri, seperti Seni Tari di SMP. Kosong kalau semua cabang dijumlahkan dalam satu jatah jam. */
export function cabangTerpisah(topik: { cabang?: string; jp?: number }[], jamResmi: number | null): string[] {
  const cabang = [...new Set(topik.flatMap((t) => t.cabang ?? []))]
  return cabang.length > 1 && jamResmi !== null && topik.reduce((n, t) => n + (t.jp ?? 0), 0) !== jamResmi ? cabang : []
}
