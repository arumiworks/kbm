/** Susunan dokumen cetak. Menambah format atau mengubah urutannya cukup di sini. */
export type Bagian =
  | 'capaian' | 'tujuan' | 'kesiapan' | 'dimensi' | 'kbc' | 'kerangka' | 'alat'
  | 'langkah' | 'langkah-lengkap' | 'penilaian' | 'rubrik' | 'tindak-lanjut' | 'refleksi' | 'bahan' | 'strategi' | 'materi' | 'kunci'

type Format = { nama: string; panjang: string; keterangan: string; bagian: Bagian[] }

export const FORMAT = {
  rpp: {
    nama: 'RPP',
    panjang: 'Rencana Pelaksanaan Pembelajaran',
    keterangan: 'Ringkas: tujuan, langkah, dan penilaian.',
    bagian: ['tujuan', 'kbc', 'langkah', 'penilaian'],
  },
  rpm: {
    nama: 'RPM',
    panjang: 'Rencana Pembelajaran Mendalam',
    keterangan: 'Ditambah dimensi profil lulusan, kerangka pembelajaran, strategi, rubrik, lampiran bahan ajar, dan kunci.',
    bagian: ['kesiapan', 'materi', 'dimensi', 'kbc', 'capaian', 'tujuan', 'kerangka', 'strategi', 'langkah-lengkap', 'penilaian', 'rubrik', 'tindak-lanjut', 'bahan', 'kunci'],
  },
  'modul-ajar': {
    nama: 'Modul ajar',
    panjang: 'Modul Ajar',
    keterangan: 'Paling lengkap, ditambah daftar alat dan lembar refleksi.',
    bagian: ['capaian', 'tujuan', 'dimensi', 'kbc', 'kesiapan', 'materi', 'alat', 'kerangka', 'strategi', 'langkah-lengkap', 'penilaian', 'rubrik', 'tindak-lanjut', 'refleksi', 'bahan', 'kunci'],
  },
} as const satisfies Record<string, Format>
export type KodeFormat = keyof typeof FORMAT

/** F4 di Indonesia berukuran 215 x 330 mm. */
export const KERTAS = { a4: { nama: 'A4', lebar: 210, tinggi: 297 }, f4: { nama: 'F4', lebar: 215, tinggi: 330 } } as const
export type KodeKertas = keyof typeof KERTAS
