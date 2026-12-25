import type { Topik } from '../skema/peta.ts'

const lain = (teks: string) => ({ jenis: 'fase-lain', teks }) as const
const luar = (teks: string) => ({ jenis: 'di-luar', teks }) as const
const tajwid = (apa: string, fase: string) => luar(`Hukum bacaan ${apa} tidak disebut di CP Fase ${fase}. CP-nya meminta membaca dan membedakan huruf hijaiah bersambung.`)
const TEMPO = lain('Tempo baru disebut di CP Fase C, dan birama tidak disebut. CP Fase A menyebut nada dan irama.')

/**
 * Bagian topik yang tidak cocok dengan CP resmi di fasenya, dibaca satu per satu pada 26 Desember 2026.
 * Yang diperiksa baru mata pelajaran umum SD serta PAI SD.
 */
export const CATATAN_CP: Record<string, NonNullable<Topik['catatan']>> = {
  'BIG-A': { jenis: 'tanpa-cp', teks: 'Bahasa Inggris belum punya CP Fase A dan tidak ada di struktur kurikulum kelas 1 dan 2. Topik ini hanya pilihan sekolah.' },
  'SIGRAK-SD-2026-R1-PP-K3-04': lain('Meneladani perumus Pancasila ada di CP Fase C. CP Fase B meminta murid mengenal karakternya.'),
  'SIGRAK-SD-2026-R1-PP-K4-04': lain('Meneladani perumus Pancasila ada di CP Fase C. CP Fase B meminta murid mengenal karakternya.'),
  'SIGRAK-SD-2026-R1-PP-K6-02': lain('Pancasila sebagai ideologi ada di CP Fase D. CP Fase C menyebut dasar negara dan pandangan hidup bangsa.'),
  'SIGRAK-SD-2026-R1-MTK-K2-06': luar('Membaca jam analog dan digital tidak disebut di CP Fase A. CP-nya meminta membandingkan durasi waktu.'),
  'SIGRAK-SD-2026-R1-MTK-K6-03': luar('Menentukan jarak pada sistem berpetak tidak disebut di CP Fase C. CP-nya hanya meminta menentukan lokasi.'),
  'SIGRAK-SD-2026-R1-MTK-K6-04': lain('Peluang sebagai bilangan ada di CP Fase D. CP Fase C hanya meminta menentukan kejadian yang lebih mungkin atau kurang mungkin.'),
  'SIGRAK-SD-2026-R1-PAI-K1-01': luar('Makharijul huruf tidak disebut di CP Fase A. CP-nya meminta membaca dan membedakan huruf hijaiah berharakat.'),
  'SIGRAK-SD-2026-R1-PAI-K3-01': tajwid("mad tabi'i", 'B'),
  'SIGRAK-SD-2026-R1-PAI-K3-06': tajwid('izhar halqi', 'B'),
  'SIGRAK-SD-2026-R1-PAI-K4-01': tajwid('idgam', 'B'),
  'SIGRAK-SD-2026-R1-PAI-K4-06': tajwid('iqlab dan ikhfa', 'B'),
  'SIGRAK-SD-2026-R1-PAI-K5-01': tajwid('mim sukun', 'C'),
  'SIGRAK-SD-2026-R1-PAI-K5-06': tajwid('qalqalah', 'C'),
  'SIGRAK-SD-2026-R1-PAI-K6-01': tajwid('gunnah', 'C'),
  'SIGRAK-SD-2026-R1-PAI-K6-06': tajwid('tafkhim dan tarqiq', 'C'),
  'SIGRAK-SD-2026-R1-MUS-K1-02': TEMPO,
  'SIGRAK-SD-2026-R1-MUS-K1-04': TEMPO,
  'SIGRAK-SD-2026-R1-SM-K2-01': TEMPO,
  'SIGRAK-SD-2026-R1-SM-K2-05': TEMPO,
  'SIGRAK-SD-2026-R1-SMU-K5-02': luar('Nilai not, tanda birama, interval, dan tangga nada tidak dirinci di CP Fase C. CP-nya menyebut nada, irama, melodi, dan notasi musik.'),
  'SIGRAK-SD-2026-R1-KKA-K6-08': lain('Memakai perangkat AI ada di CP Fase D. CP Fase C hanya meminta menyimulasikan cara kerjanya dengan benda konkret.'),
}
