/** Membaca tugas dan hasil visual. Dipakai pemeriksaan, daftar prompt, dan pemasangan. */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { SkemaCatatanVisual, SkemaGayaVisual, SkemaTugasVisual } from '../skema/visual.ts'
import type { GayaVisual, TugasVisual } from '../skema/visual.ts'
import type { Modul } from './isi.ts'

export const BATAS_MENTAH = 8 * 1024 * 1024
export const BATAS_FOLDER = 40 * 1024 * 1024

export const STATUS_VISUAL = {
  menunggu: 'Menunggu gambar acuan',
  siap: 'Siap dikerjakan',
  terkirim: 'Hasil masuk, siap dipasang',
  terpasang: 'Terpasang',
  acuan: 'Acuan sudah ada',
} as const
export type StatusVisual = keyof typeof STATUS_VISUAL
export type Tugas = { tugas: TugasVisual; hasil: string[]; status: StatusVisual }

/** Alasan SVG ditolak, atau undefined kalau aman. */
export function svgTidakAman(isi: string): string | undefined {
  if (!isi.includes('<svg')) return 'isinya bukan SVG'
  if (/<script|\son\w+\s*=|javascript:|<foreignObject|<iframe|<!ENTITY/i.test(isi)) return 'SVG tidak boleh berisi skrip'
  if (/(?:href|src)\s*=\s*["'](?!\s*#)|url\((?!\s*["']?\s*#)|@import/i.test(isi)) return 'SVG tidak boleh memuat berkas dari luar'
}

export function jenisGambar(d: Buffer): 'png' | 'jpg' | 'webp' | 'svg' | undefined {
  if (d.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png'
  if (d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff) return 'jpg'
  if (d.toString('latin1', 0, 4) === 'RIFF' && d.toString('latin1', 8, 12) === 'WEBP') return 'webp'
  if (d.subarray(0, 2000).toString().includes('<svg')) return 'svg'
}

const periksaHasil = (t: TugasVisual, folder: string): { hasil: string[]; salah: string[] } => {
  if (!existsSync(folder)) return { hasil: [], salah: [] }
  const semua = readdirSync(folder).filter((n) => !n.startsWith('.')).sort()
  const hasil = semua.filter((n) => n !== 'catatan.json')
  const salah: string[] = []
  let jumlah = 0
  for (const nama of hasil) {
    const data = readFileSync(join(folder, nama))
    jumlah += data.length
    const jenis = jenisGambar(data)
    if (!jenis || !new RegExp(`\\.${jenis === 'jpg' ? 'jpe?g' : jenis}$`, 'i').test(nama)) salah.push(`${join(folder, nama)}: pakai PNG, JPG, WebP, atau SVG, dan akhiran yang sesuai isinya`)
    const bahaya = jenis === 'svg' && svgTidakAman(data.toString())
    if (bahaya) salah.push(`${join(folder, nama)}: ${bahaya}`)
    if (data.length > BATAS_MENTAH) salah.push(`${join(folder, nama)}: lebih dari 8 MB`)
  }
  if (jumlah > BATAS_FOLDER) salah.push(`${folder}: lebih dari 40 MB`)
  if (hasil.length) {
    if (t.bentuk === 'gambar' && hasil.length !== 1) salah.push(`${folder}: kirim tepat satu gambar`)
    if (t.bentuk === 'animasi-svg' && hasil.join() !== 'animasi.svg,diam.svg') salah.push(`${folder}: kirim animasi.svg dan diam.svg`)
    if (t.bentuk === 'animasi-frame') {
      const harus = Array.from({ length: t.frame! }, (_, i) => `frame-${String(i + 1).padStart(2, '0')}`)
      if (hasil.map((n) => n.replace(/\.(png|jpe?g|webp)$/i, '')).join() !== harus.join()) salah.push(`${folder}: kirim ${t.frame} frame bernama ${harus[0]} sampai ${harus.at(-1)}, berformat PNG, JPG, atau WebP`)
    }
  }
  if (semua.includes('catatan.json')) {
    try {
      const c = SkemaCatatanVisual.safeParse(JSON.parse(readFileSync(join(folder, 'catatan.json'), 'utf8')))
      if (!c.success) for (const i of c.error.issues) salah.push(`${join(folder, 'catatan.json')}: ${i.path.join('.')}: ${i.message}`)
    } catch {
      salah.push(`${join(folder, 'catatan.json')}: JSON rusak`)
    }
  }
  return { hasil, salah }
}

export function bacaVisual(akar: string, modul: Modul[]): { gaya: GayaVisual; tugas: Tugas[]; salah: string[] } {
  const salah: string[] = []
  const json = (p: string): unknown => {
    try {
      return JSON.parse(readFileSync(p, 'utf8'))
    } catch (e) {
      salah.push(`${p}: ${(e as Error).message}`)
    }
  }
  const g = SkemaGayaVisual.safeParse(json(join(akar, 'gaya.json')))
  if (!g.success) salah.push(`${join(akar, 'gaya.json')}: ${g.error.issues[0]?.message}`)
  const gaya = g.success ? g.data : { gaya: '', tokoh: {} }

  const daftar: TugasVisual[] = []
  for (const nama of readdirSync(join(akar, 'tugas')).sort()) {
    if (nama.startsWith('.')) continue
    const p = join(akar, 'tugas', nama)
    const t = SkemaTugasVisual.safeParse(json(p))
    if (!t.success) {
      for (const i of t.error.issues) salah.push(`${p}: ${i.path.join('.')}: ${i.message}`)
      continue
    }
    if (nama !== `${t.data.id}.json`) salah.push(`${p}: nama berkas berbeda dari id ${t.data.id}`)
    daftar.push(t.data)
  }
  const ada = new Map(daftar.map((t) => [t.id, t]))
  const hasil = new Map<string, string[]>()
  for (const t of daftar) {
    const p = `visual/tugas/${t.id}.json`
    for (const k of t.tokoh) if (!Object.hasOwn(gaya.tokoh, k)) salah.push(`${p}: tokoh ${k} tidak ada di gaya.json`)
    for (const r of t.referensi) if (!ada.has(r) || r === t.id) salah.push(`${p}: referensi ${r} tidak ada`)
    if (t.letak) {
      const isi = modul.find((m) => m.meta.id === t.letak!.modul)?.versi.at(-1)?.isi
      const bahan = isi?.bahanAjar.find((b) => b.judul === t.letak!.bahan)
      if (!isi) salah.push(`${p}: modul ${t.letak.modul} tidak ada`)
      else if (t.letak.bahan && !bahan) salah.push(`${p}: bahan "${t.letak.bahan}" tidak ada di versi terakhir`)
      else if (t.letak.panel && !bahan?.panel?.[t.letak.panel - 1]) salah.push(`${p}: panel ${t.letak.panel} tidak ada`)
    }
    const h = periksaHasil(t, join(akar, 'hasil', t.id))
    salah.push(...h.salah)
    hasil.set(t.id, h.hasil)
  }
  const folderHasil = join(akar, 'hasil')
  for (const nama of existsSync(folderHasil) ? readdirSync(folderHasil) : [])
    if (statSync(join(folderHasil, nama)).isDirectory() && !ada.has(nama)) salah.push(`${join(folderHasil, nama)}: tidak ada tugas dengan id ini`)

  const terpasang = new Set(modul.flatMap((m) => m.versi.at(-1)?.isi.gambar.flatMap((x) => x.tugas ?? []) ?? []))
  const tugas = daftar
    .map((t): Tugas => {
      const h = hasil.get(t.id)!
      const status = terpasang.has(t.id) ? 'terpasang' : h.length ? (t.letak ? 'terkirim' : 'acuan') : t.referensi.some((r) => !hasil.get(r)?.length) ? 'menunggu' : 'siap'
      return { tugas: t, hasil: h, status }
    })
    .sort((a, b) => a.tugas.prioritas - b.tugas.prioritas || a.tugas.referensi.length - b.tugas.referensi.length || a.tugas.id.localeCompare(b.tugas.id))
  return { gaya, tugas, salah }
}
