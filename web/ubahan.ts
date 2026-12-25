import { useState } from 'react'
import type { Ubahan } from '../skema/sesuaikan.ts'

const AWALAN = 'sesuaikan:'
const kunci = (id: string, versi: string) => `${AWALAN}${id}@${versi}`

export function bacaUbahan(id: string, versi: string): Ubahan {
  try {
    const d: unknown = JSON.parse(localStorage.getItem(kunci(id, versi)) ?? '{}')
    return typeof d === 'object' && d !== null && !Array.isArray(d) ? Object.fromEntries(Object.entries(d).filter(([, v]) => typeof v === 'string')) : {}
  } catch {
    return {}
  }
}

/** Mengembalikan false kalau penyimpanan perangkat penuh atau dimatikan. */
function simpan(id: string, versi: string, u: Ubahan): boolean {
  try {
    if (Object.keys(u).length) localStorage.setItem(kunci(id, versi), JSON.stringify(u))
    else localStorage.removeItem(kunci(id, versi))
    return true
  } catch {
    return false
  }
}

/** Versi lain dari modul ini yang pernah diubah guru di perangkat ini. */
export function versiLainDiubah(id: string, kini: string): string[] {
  try {
    const awal = `${AWALAN}${id}@`
    return Object.keys(localStorage).filter((k) => k.startsWith(awal) && k !== awal + kini).map((k) => k.slice(awal.length)).sort()
  } catch {
    return []
  }
}

export function useUbahan(id: string, versi: string | undefined) {
  const [keadaan, setKeadaan] = useState<{ untuk?: string; ubahan: Ubahan; tersimpan: boolean }>({ ubahan: {}, tersimpan: true })
  const untuk = versi && kunci(id, versi)
  // Dibaca lagi saat modul atau versinya berganti.
  if (versi && keadaan.untuk !== untuk) setKeadaan({ untuk, ubahan: bacaUbahan(id, versi), tersimpan: true })
  const ganti = (u: Ubahan) => versi && setKeadaan({ untuk, ubahan: u, tersimpan: simpan(id, versi, u) })
  return { ubahan: keadaan.untuk === untuk ? keadaan.ubahan : {}, tersimpan: keadaan.tersimpan, ganti }
}
