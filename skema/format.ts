/** Susunan dokumen cetak. Menambah format atau mengubah urutannya cukup di sini. */
export type Bagian =
  | 'capaian' | 'tujuan' | 'kesiapan' | 'dimensi' | 'kbc' | 'kerangka' | 'alat'
  | 'langkah' | 'langkah-lengkap' | 'penilaian' | 'rubrik' | 'tindak-lanjut' | 'refleksi' | 'bahan' | 'strategi' | 'materi' | 'kunci'

/** Judul kosong berarti bagian-bagiannya langsung diberi huruf. */
type Kelompok = { judul: string; bagian: Bagian[] }
type Format = { nama: string; panjang: string; keterangan: string; kelompok: Kelompok[]; lampiran: Bagian[] }

export const FORMAT = {
  rpp: {
    nama: 'RPP',
    panjang: 'Rencana Pelaksanaan Pembelajaran',
    keterangan: 'Ringkas: tujuan, langkah, dan penilaian.',
    kelompok: [{ judul: '', bagian: ['tujuan', 'kbc', 'langkah', 'penilaian'] }],
    lampiran: [],
  },
  rpm: {
    nama: 'RPM',
    panjang: 'Rencana Pembelajaran Mendalam',
    keterangan: 'Identifikasi, desain, pengalaman belajar, asesmen, lampiran bahan ajar, dan kunci.',
    kelompok: [
      { judul: 'Identifikasi', bagian: ['kesiapan', 'materi', 'dimensi', 'kbc'] },
      { judul: 'Desain pembelajaran', bagian: ['capaian', 'tujuan', 'kerangka', 'strategi', 'alat'] },
      { judul: 'Pengalaman belajar', bagian: ['langkah-lengkap'] },
      { judul: 'Asesmen', bagian: ['penilaian', 'rubrik', 'tindak-lanjut'] },
    ],
    lampiran: ['bahan', 'kunci'],
  },
  'modul-ajar': {
    nama: 'Modul ajar',
    panjang: 'Modul Ajar',
    keterangan: 'Paling lengkap, ditambah lembar refleksi guru dan murid.',
    kelompok: [
      { judul: 'Informasi umum', bagian: ['capaian', 'kesiapan', 'dimensi', 'kbc', 'alat'] },
      { judul: 'Komponen inti', bagian: ['tujuan', 'materi', 'kerangka', 'strategi', 'langkah-lengkap'] },
      { judul: 'Asesmen dan refleksi', bagian: ['penilaian', 'rubrik', 'tindak-lanjut', 'refleksi'] },
    ],
    lampiran: ['bahan', 'kunci'],
  },
} as const satisfies Record<string, Format>
export type KodeFormat = keyof typeof FORMAT

/** F4 di Indonesia berukuran 215 x 330 mm. */
export const KERTAS = { a4: { nama: 'A4', lebar: 210, tinggi: 297 }, f4: { nama: 'F4', lebar: 215, tinggi: 330 } } as const
export type KodeKertas = keyof typeof KERTAS
