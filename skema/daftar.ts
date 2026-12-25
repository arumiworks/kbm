/** Kode mata pelajaran. Kode ini menjadi awal id modul. */
export const MAPEL = {
  pancasila: 'Pendidikan Pancasila',
  agama: 'Pendidikan Agama dan Budi Pekerti',
  bindo: 'Bahasa Indonesia',
  mat: 'Matematika',
  ipas: 'IPAS',
  ipa: 'IPA',
  ips: 'IPS',
  bing: 'Bahasa Inggris',
  pjok: 'PJOK',
  seni: 'Seni dan Prakarya',
  informatika: 'Informatika',
  kka: 'Koding dan Kecerdasan Artifisial',
  mulok: 'Muatan Lokal',
  quran: "Al-Qur'an Hadis",
  akidah: 'Akidah Akhlak',
  fikih: 'Fikih',
  ski: 'Sejarah Kebudayaan Islam',
  arab: 'Bahasa Arab',
} as const
export type KodeMapel = keyof typeof MAPEL

/** Mata pelajaran yang hanya ada di madrasah. */
export const MAPEL_MADRASAH: readonly KodeMapel[] = ['quran', 'akidah', 'fikih', 'ski', 'arab']

export const JENJANG = { sd: 'SD', mi: 'MI', smp: 'SMP', mts: 'MTs' } as const
export type Jenjang = keyof typeof JENJANG

export const DIMENSI = {
  keimanan: 'Keimanan dan ketakwaan',
  kewargaan: 'Kewargaan',
  'penalaran-kritis': 'Penalaran kritis',
  kreativitas: 'Kreativitas',
  kolaborasi: 'Kolaborasi',
  kemandirian: 'Kemandirian',
  kesehatan: 'Kesehatan',
  komunikasi: 'Komunikasi',
} as const

export const TAHAP = {
  pembuka: 'Pembuka',
  memahami: 'Memahami',
  mengaplikasi: 'Mengaplikasi',
  merefleksi: 'Merefleksi',
  penutup: 'Penutup',
} as const

/** draf hanya ada di repositori. Status lain ikut diterbitkan. */
export const STATUS = {
  draf: 'Draf',
  contoh: 'Contoh, belum ditinjau guru',
  terbit: 'Terbit',
  perlu_ditinjau: 'Perlu ditinjau ulang',
  arsip: 'Arsip',
} as const
export type Status = keyof typeof STATUS

export function faseDariKelas(kelas: number): 'A' | 'B' | 'C' | 'D' {
  if (kelas <= 2) return 'A'
  if (kelas <= 4) return 'B'
  if (kelas <= 6) return 'C'
  return 'D'
}
