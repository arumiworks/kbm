import { useEffect, useState } from 'react'
import type { Status } from '../skema/daftar.ts'
import type { IsiModul } from '../skema/modul.ts'

export type RingkasModul = {
  id: string; judul: string; ringkasan: string; mapel: keyof typeof import('../skema/daftar.ts').MAPEL
  kelas: number; fase: string; jenjang: (keyof typeof import('../skema/daftar.ts').JENJANG)[]
  pertemuan: number; status: Status; versi: string; diperbarui: string
  mode: keyof typeof import('../skema/daftar.ts').MODE | null; pendekatan: (keyof typeof import('../skema/daftar.ts').PENDEKATAN)[]; daerah: string | null; inti: string | null; varian: string | null
}
export type DaftarModul = { modul: RingkasModul[]; jumlah: number; halaman: number; perHalaman: number }
export type AcuanRingkas = { id: string; judul: string; tahun: number; digantikanOleh: string | null }
export type ModulLengkap = RingkasModul & {
  versiTerbaru: string; tanggal: string; catatan: string; penulis: string; peninjau: string | null
  acuan: AcuanRingkas[]; topik: { kode: string; judul: string; peta: string }[]; pilihan: { id: string; judul: string; nama: string; cocok: string; pertemuan: number; status: Status }[]; isi: IsiModul
}
export type Riwayat = { versi: { versi: string; tanggal: string; catatan: string; penulis: string; peninjau: string | null }[] }

type Keadaan<T> = { data?: T; galat?: { pesan: string; status: number }; lama: boolean }

export function useApi<T>(jalur: string) {
  const [keadaan, setKeadaan] = useState<Keadaan<T> & { jalur?: string }>({ lama: false })
  const [ulang, setUlang] = useState(0)
  useEffect(() => {
    const batal = new AbortController()
    setKeadaan((k) => ({ ...k, galat: undefined, lama: false }))
    const tunda = setTimeout(() => setKeadaan((k) => ({ ...k, lama: true })), 300)
    fetch(`/api/v1${jalur}`, { signal: batal.signal })
      .then(async (r) => {
        const isi = await r.json()
        if (!r.ok) throw Object.assign(new Error(isi.pesan), { status: r.status })
        setKeadaan({ data: isi as T, lama: false, jalur })
      })
      .catch((e: Error & { status?: number }) => {
        if (batal.signal.aborted) return
        setKeadaan({ lama: false, galat: { pesan: e.status ? e.message : 'Periksa sambungan internet, lalu coba lagi.', status: e.status ?? 0 } })
      })
      .finally(() => clearTimeout(tunda))
    return () => { batal.abort(); clearTimeout(tunda) }
  }, [jalur, ulang])
  return { ...keadaan, cobaLagi: () => setUlang((n) => n + 1) }
}

export const tanggalIndonesia = (t: string) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${t}T00:00:00Z`))
