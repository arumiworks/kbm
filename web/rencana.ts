import { useState } from 'react'
import { BULAN, MINGGU_SEBULAN, kalenderAwal, kelasAkhir } from '../skema/rencana.ts'
import type { Kalender, Minggu, Susunan } from '../skema/rencana.ts'

/** Pilihan guru untuk satu mata pelajaran di satu kelas. Hanya disimpan di perangkat ini. */
export type Pilihan = { susunan?: Susunan; seminggu?: number }

const baca = (kunci: string): unknown => {
  try { return JSON.parse(localStorage.getItem(kunci) ?? 'null') } catch { return null }
}
const simpan = (kunci: string, nilai: unknown): boolean => {
  try {
    if (nilai === undefined) localStorage.removeItem(kunci)
    else localStorage.setItem(kunci, JSON.stringify(nilai))
    return true
  } catch { return false }
}

export const JP_MAKS = 200, SEMINGGU_MAKS = 20
const bulat = (x: unknown, dari: number, sampai: number): x is number => Number.isInteger(x) && (x as number) >= dari && (x as number) <= sampai
const kunciPilihan = (id: string, cabang: string) => `rencana:${id}:${cabang}`

export function bacaPilihan(id: string, cabang: string): Pilihan {
  const d = baca(kunciPilihan(id, cabang)) as { susunan?: unknown; seminggu?: unknown } | null
  if (typeof d !== 'object' || d === null) return {}
  const susunan = Array.isArray(d.susunan) ? (d.susunan as Susunan).filter((s) => typeof s?.kode === 'string' && (s.semester === 1 || s.semester === 2) && bulat(s.jp, 0, JP_MAKS)) : undefined
  return { ...(susunan?.length ? { susunan } : {}), ...(bulat(d.seminggu, 1, SEMINGGU_MAKS) ? { seminggu: d.seminggu } : {}) }
}

/** Kalender berlaku untuk semua mata pelajaran, tetapi kelas 6 dan 9 punya kalender sendiri. */
const kunciKalender = (kelas: number) => `kalender:${kelasAkhir(kelas) ? 'akhir' : 'biasa'}`
const PANJANG = BULAN[1].length * MINGGU_SEBULAN
const mingguSah = (m: unknown): m is Minggu => Array.isArray(m) && m.length === PANJANG && m.every((x) => typeof x === 'boolean')

export function bacaKalender(kelas: number): { minggu: Kalender; diatur: boolean } {
  const d = baca(kunciKalender(kelas)) as Partial<Kalender> | null
  return mingguSah(d?.[1]) && mingguSah(d?.[2]) ? { minggu: { 1: d[1], 2: d[2] }, diatur: true } : { minggu: kalenderAwal(kelas), diatur: false }
}

export function useRencana(id: string, kelas: number, cabang: string) {
  const untuk = `${id}:${kelas}:${cabang}`
  const muat = () => ({ untuk, pilihan: bacaPilihan(id, cabang), kalender: bacaKalender(kelas), tersimpan: true })
  const [keadaan, setKeadaan] = useState(muat)
  // Dibaca lagi saat kelas atau cabangnya berganti.
  let kini = keadaan
  if (keadaan.untuk !== untuk) setKeadaan(kini = muat())
  return {
    ...kini,
    gantiPilihan: (p: Pilihan) => setKeadaan({ ...kini, pilihan: p, tersimpan: simpan(kunciPilihan(id, cabang), Object.keys(p).length ? p : undefined) }),
    gantiKalender: (k: Kalender | undefined) => setKeadaan({ ...kini, kalender: k ? { minggu: k, diatur: true } : { minggu: kalenderAwal(kelas), diatur: false }, tersimpan: simpan(kunciKalender(kelas), k) }),
  }
}
