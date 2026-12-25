import type { KodeMapel } from './daftar.ts'

export const PENGAJAR = { 'guru-kelas': 'Guru kelas SD/MI', 'guru-mapel-dasar': 'Guru mapel SD/MI', 'guru-mapel-menengah': 'Guru mapel SMP/MTs' } as const
export type Pengajar = keyof typeof PENGAJAR

/** Di SD dan MI, mata pelajaran ini diajarkan guru mapel. Mata pelajaran agama madrasah disamakan dengan PABP. */
const MAPEL_KHUSUS: readonly KodeMapel[] = ['pjok', 'agama', 'quran', 'akidah', 'fikih', 'ski', 'arab']
/** Mulai tahun pelajaran 2027/2028, Bahasa Inggris di SD dan MI diajarkan guru kelas. */
export const INGGRIS_GURU_KELAS = 2027

/** Tahun awal tahun pelajaran: dari teks seperti "2026/2027", atau dari tanggal hari ini. Tahun pelajaran mulai bulan Juli. */
export function tahunPelajaran(teks?: string, kini = new Date()): number {
  const tertulis = /20\d\d/.exec(teks ?? '')
  return tertulis ? Number(tertulis[0]) : kini.getFullYear() - (kini.getMonth() < 6 ? 1 : 0)
}

export const mapelKhusus = (tahun = tahunPelajaran()): readonly KodeMapel[] => (tahun < INGGRIS_GURU_KELAS ? [...MAPEL_KHUSUS, 'bing'] : MAPEL_KHUSUS)

export function pengajarUntuk(mapel: KodeMapel, kelas: number, tahun = tahunPelajaran()): Pengajar {
  if (kelas > 6) return 'guru-mapel-menengah'
  return mapelKhusus(tahun).includes(mapel) ? 'guru-mapel-dasar' : 'guru-kelas'
}

/** Pilihan guru untuk tanda tangan. Kosong berarti mengikuti kebiasaan umum di atas. */
export const PERAN = { '': 'Ikuti mata pelajaran', kelas: 'Guru kelas', mapel: 'Guru mata pelajaran' } as const
export type Peran = keyof typeof PERAN
export function sebutanGuru(mapel: KodeMapel, kelas: number, d: { tahun?: string; peran?: string } = {}): string {
  const guruKelas = kelas <= 6 && (d.peran === 'kelas' || (d.peran !== 'mapel' && pengajarUntuk(mapel, kelas, tahunPelajaran(d.tahun)) === 'guru-kelas'))
  return guruKelas ? `Guru kelas ${kelas}` : 'Guru mata pelajaran'
}
