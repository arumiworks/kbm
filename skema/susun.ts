import { BAHAN, IFP, MODE, PENDEKATAN } from './daftar.ts'
import type { IsiModul } from './modul.ts'

export type Strategi = NonNullable<IsiModul['strategi']>

/** Pasangan nama dan isi, dipakai halaman modul dan PDF. */
export function barisStrategi(s: Strategi): [string, string][] {
  const k = s.konteksLokal
  return [
    ['Pendekatan', s.pendekatan.map((p) => PENDEKATAN[p]).join(', ')],
    ['Perangkat murid', `${MODE[s.mode.pilihan]}. ${s.mode.alasan}`],
    ['Papan interaktif (IFP)', `${IFP[s.ifp.pilihan]}. ${s.ifp.alasan}${s.ifp.cadangan ? ` Kalau papannya tidak bisa dipakai: ${s.ifp.cadangan}` : ''}`],
    ...(k ? ([['Konteks lokal', `${k.budaya}, ${k.kabupaten ? `${k.kabupaten}, ` : ''}${k.provinsi}. ${k.kaitan}`], ['Untuk daerah lain', k.padanan]] as [string, string][]) : []),
    ...(s.ai ? ([['Bantuan AI', `${s.ai.alat}. ${s.ai.kegunaan} Batasnya: ${s.ai.batas} Tanpa AI: ${s.ai.tanpaAi}`]] as [string, string][]) : []),
  ]
}

export const namaBahan = (b: IsiModul['bahanAjar'][number]) => (b.judul.toLowerCase().startsWith(BAHAN[b.jenis].toLowerCase()) ? b.judul : `${BAHAN[b.jenis]}: ${b.judul}`)

export const gambarUntuk = (isi: IsiModul, bahan?: string, panel?: number) =>
  isi.gambar.filter((g) => g.untuk?.bahan === bahan && g.untuk?.panel === panel)
