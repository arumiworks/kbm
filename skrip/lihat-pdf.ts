/** npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4]: membuat PDF yang sama dengan di aplikasi, untuk diperiksa. */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { FORMAT, KERTAS } from '../skema/format.ts'
import type { KodeFormat, KodeKertas } from '../skema/format.ts'
import { susunPdf } from '../web/pdf/dokumen.ts'
import type { GambarPdf, Identitas } from '../web/pdf/dokumen.ts'
import { bacaIsi } from './isi.ts'
import type { Isi } from './isi.ts'

const minta = createRequire(import.meta.url)
const HURUF = (n: string) => fileURLToPath(new URL(`../web/pdf/huruf/Geist-${n}.ttf`, import.meta.url))

export async function jadikanPdf(dd: TDocumentDefinitions): Promise<Buffer> {
  const pdfmake = minta('pdfmake')
  pdfmake.setFonts({ Geist: { normal: HURUF('Regular') }, GeistTebal: { normal: HURUF('SemiBold') } })
  pdfmake.setUrlAccessPolicy(() => false)
  pdfmake.setLocalAccessPolicy((jalur: string) => jalur.endsWith('.ttf'))
  return pdfmake.createPdf(dd).getBuffer()
}

export async function pdfModul(isi: Isi, akar: string, id: string, kode: KodeFormat, kertas: KodeKertas, d: Identitas = {}) {
  const m = isi.modul.find((x) => x.meta.id === id)
  if (!m) throw new Error(`Modul ${id} tidak ada`)
  const v = m.versi.find((x) => x.versi === m.meta.versiTerbit)!
  const gambar: GambarPdf = {}
  for (const g of v.isi.gambar) gambar[g.berkas] = `data:image/png;base64,${(await sharp(readFileSync(`${akar}/bahan/${g.berkas}`), { density: 150 }).resize({ width: 1200, withoutEnlargement: true }).png().toBuffer()).toString('base64')}`
  const acuan = v.isi.acuan.map((a) => isi.acuan.find((x) => x.id === a)!)
  return jadikanPdf(susunPdf({ id, versi: v.versi, status: m.meta.status, isi: v.isi, acuan }, kode, d, kertas, gambar))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, kode = 'rpm', kertas = 'a4'] = process.argv.slice(2)
  if (!id || !Object.hasOwn(FORMAT, kode) || !Object.hasOwn(KERTAS, kertas)) throw new Error('Pakai: npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4]')
  mkdirSync('.pdf', { recursive: true })
  const berkas = `.pdf/${kode}-${id}-${kertas}.pdf`
  writeFileSync(berkas, await pdfModul(bacaIsi('isi'), 'isi', id, kode as KodeFormat, kertas as KodeKertas))
  console.log(berkas)
}
