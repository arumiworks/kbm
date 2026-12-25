import type { IsiModul } from './modul.ts'

/** Perubahan guru: alamat bagian di isi modul, lalu teks barunya. Daftar ditulis satu butir per baris. */
export type Ubahan = Record<string, string>

/** Hanya bagian ini yang boleh diubah guru. Tujuan, capaian, konsep pokok, soal, dan rubrik tidak pernah masuk. */
const TERBUKA = [
  /^perencanaan\.(asesmenAwal|alatBahan|praktikPedagogis|kemitraan|lingkungan|teknologi)$/,
  /^strategi\.konteksLokal\.(budaya|kabupaten|provinsi|kaitan)$/,
  /^pelaksanaan\.\d+\.(judul|langkah\.\d+\.(menit|kegiatan|dibantu|menantang))$/,
  /^evaluasi\.(formatif|remedial|pengayaan)$/,
  /^bahanAjar\.\d+\.(isi|kunci)$/,
]
/** Boleh kosong, karena tidak semua langkah punya bagian ini. */
const PILIHAN = /\.(dibantu|menantang)$/
export const PANJANG = 6000

type Wadah = Record<string, unknown>
const telusuri = (isi: IsiModul, k: string): [Wadah, string] | undefined => {
  const jalan = k.split('.')
  const ujung = jalan.pop()!
  let w: unknown = isi
  for (const j of jalan) {
    if (typeof w !== 'object' || w === null || !Object.hasOwn(w, j)) return
    w = (w as Wadah)[j]
  }
  return typeof w === 'object' && w !== null ? [w as Wadah, ujung] : undefined
}

export function bolehDiubah(isi: IsiModul, k: string): boolean {
  if (!TERBUKA.some((p) => p.test(k))) return false
  const t = telusuri(isi, k)
  if (!t || (!Object.hasOwn(t[0], t[1]) && !PILIHAN.test(k))) return false
  return !k.startsWith('bahanAjar.') || String(t[0].jenis).startsWith('lkpd')
}

export function nilaiAsli(isi: IsiModul, k: string): string {
  const t = telusuri(isi, k)
  const v = t?.[0][t[1]]
  return Array.isArray(v) ? v.join('\n') : v === undefined ? '' : String(v)
}

/** Nilai yang benar-benar dipakai, atau undefined kalau isian ini belum bisa dipakai dan teks asli tetap berlaku. */
function olah(isi: IsiModul, k: string, teks: string): unknown {
  const bersih = teks.trim().slice(0, PANJANG)
  if (k.endsWith('.menit')) return /^\d{1,3}$/.test(bersih) && Number(bersih) > 0 && Number(bersih) <= 240 ? Number(bersih) : undefined
  const t = telusuri(isi, k)!
  if (Array.isArray(t[0][t[1]])) {
    const butir = [...new Set(bersih.split('\n').map((b) => b.trim()).filter(Boolean))]
    return butir.length ? butir : undefined
  }
  return bersih || undefined
}

/** Isi modul dengan perubahan guru di dalamnya. Aslinya tidak berubah. */
export function terapkan(asli: IsiModul, ubahan: Ubahan): IsiModul {
  const isi = structuredClone(asli)
  for (const [k, teks] of Object.entries(ubahan)) {
    if (typeof teks !== 'string' || !bolehDiubah(asli, k)) continue
    const [w, ujung] = telusuri(isi, k)!
    const baru = olah(asli, k, teks)
    if (baru !== undefined) w[ujung] = baru
    else if (PILIHAN.test(k)) delete w[ujung]
  }
  return isi
}

/** Mencatat satu perubahan. Kembali ke teks asli berarti catatannya dihapus. */
export function catat(asli: IsiModul, ubahan: Ubahan, k: string, teks: string): Ubahan {
  const { [k]: _, ...sisa } = ubahan
  return !bolehDiubah(asli, k) || teks === nilaiAsli(asli, k) ? sisa : { ...sisa, [k]: teks.slice(0, PANJANG) }
}

export const jumlahBerlaku = (asli: IsiModul, ubahan: Ubahan) => Object.keys(ubahan).filter((k) => bolehDiubah(asli, k)).length
