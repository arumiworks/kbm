import type { IsiModul } from './modul.ts'

/** Teks yang dibacakan guru. Di layar kelas isinya ditutup dulu, karena membacanya merusak kegiatan menyimak. */
export const dibacakan = (b: IsiModul['bahanAjar'][number]) => /simakan/i.test(b.judul) || /^dibacakan guru/i.test(b.isi)

const lepas = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Urutan bahan ajar yang disebut kegiatan. Yang tidak disebut tetap bisa dibuka lewat Semua bahan. */
export function bahanDisebut(isi: IsiModul, kegiatan: string): number[] {
  const umum = /^(materi|bacaan|komik|media|lkpd|lkpd digital)$/i
  // "di materi" atau "membuka bacaan" jelas maksudnya kalau bahan sejenis itu hanya satu.
  const jenis = [...kegiatan.matchAll(/\b(?:di|isi|membaca|membuka) (materi|bacaan)\b(?! bersama)/gi)].map((c) => c[1]!.toLowerCase())
  return isi.bahanAjar.flatMap((b, i) => {
    if (jenis.includes(b.jenis) && isi.bahanAjar.filter((x) => x.jenis === b.jenis).length === 1) return [i]
    const nama = [b.judul, ...b.judul.split(/:\s*/)].filter((n) => n.length > 3 && !umum.test(n))
    return nama.some((n) => new RegExp(`(?<![\\p{L}\\p{N}])${lepas(n)}(?![\\p{L}\\p{N}])`, 'iu').test(kegiatan)) ? [i] : []
  })
}

/** Nomor soal yang disebut kegiatan: "soal nomor 1", "nomor 2 sampai 5", "nomor 3, 4, dan 5a". */
export function soalDisebut(isi: IsiModul, kegiatan: string): number[] {
  const nomor = new Set<number>()
  for (const [, daftar] of kegiatan.matchAll(/\bsoal(?: evaluasi)?(?: nomor)? ((?:\d+[a-z]?(?:,? dan |, | sampai |-)?)+)/gi)) {
    for (const [, dari, , ke] of daftar!.matchAll(/(\d+)[a-z]?(?:( sampai |-)(\d+))?/gi))
      for (let n = Number(dari); n <= Number(ke ?? dari); n++) if (isi.evaluasi.soal[n - 1]) nomor.add(n)
  }
  return [...nomor].sort((a, b) => a - b)
}
