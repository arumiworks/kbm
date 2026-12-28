import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import type { IsiModul } from '../../skema/modul.ts'
import type { GambarPdf } from './dokumen.ts'
import biasa from './huruf/Geist-Regular.ttf?url'
import tebal from './huruf/Geist-SemiBold.ttf?url'

type PdfMake = { addFonts: (f: Record<string, { normal: string }>) => void; createPdf: (d: TDocumentDefinitions) => { getBlob: () => Promise<Blob> } }
let alat: Promise<PdfMake> | undefined

/** Pembuat PDF cukup besar, jadi baru diunduh saat halaman cetak dibuka. */
function muat() {
  alat ??= import('pdfmake/build/pdfmake.min.js').then((m) => {
    const p = ((m as { default?: unknown }).default ?? m) as PdfMake
    const url = (u: string) => new URL(u, location.href).href
    p.addFonts({ Geist: { normal: url(biasa) }, GeistTebal: { normal: url(tebal) } })
    return p
  }).catch((e) => { alat = undefined; throw e })
  return alat
}

/** PDF tidak mengenal WebP, dan SVG digambar lebih rapi oleh browser. Keduanya diubah menjadi PNG atau JPEG. */
async function ubahGambar(berkas: string): Promise<string> {
  const r = await fetch(`/bahan/${berkas}`)
  if (!r.ok) throw new Error(`Gambar ${berkas} belum bisa dimuat`)
  const svg = berkas.endsWith('.svg')
  let data = await r.blob()
  if (svg) {
    // Sebagian browser butuh lebar dan tinggi yang tertulis.
    const dok = new DOMParser().parseFromString(await data.text(), 'image/svg+xml')
    const [, , w, h] = (dok.documentElement.getAttribute('viewBox') ?? '0 0 800 600').split(/[\s,]+/).map(Number)
    dok.documentElement.setAttribute('width', '1200')
    dok.documentElement.setAttribute('height', String(Math.round((1200 * h!) / w!)))
    data = new Blob([new XMLSerializer().serializeToString(dok)], { type: 'image/svg+xml' })
  }
  const alamat = URL.createObjectURL(data)
  try {
    const g = new Image()
    g.src = alamat
    await g.decode()
    const skala = Math.min(1, 1200 / g.naturalWidth)
    const k = document.createElement('canvas')
    k.width = Math.round(g.naturalWidth * skala)
    k.height = Math.round(g.naturalHeight * skala)
    const c = k.getContext('2d')!
    c.fillStyle = '#ffffff'
    c.fillRect(0, 0, k.width, k.height)
    c.drawImage(g, 0, 0, k.width, k.height)
    return svg ? k.toDataURL('image/png') : k.toDataURL('image/jpeg', 0.88)
  } finally {
    URL.revokeObjectURL(alamat)
  }
}

/** Gambar yang gagal dimuat diganti keterangannya di PDF, jadi dokumennya tetap jadi. */
export async function siapkanGambar(isi: { gambar: { berkas: string }[] }): Promise<GambarPdf> {
  const hasil = await Promise.allSettled(isi.gambar.map(async (g) => [g.berkas, await ubahGambar(g.berkas)] as const))
  return Object.fromEntries(hasil.flatMap((h) => (h.status === 'fulfilled' ? [h.value] : [])))
}

export const buatPdf = async (dd: TDocumentDefinitions) => (await muat()).createPdf(dd).getBlob()
