/**
 * Membuat PDF yang sama dengan di aplikasi, untuk diperiksa.
 * npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4]
 * npm run pdf -- <id peta> atp|prota|promes [a4|f4] [semester] [cabang]
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { FORMAT, KERTAS } from '../skema/format.ts'
import type { KodeFormat, KodeKertas } from '../skema/format.ts'
import { faseDariKelas } from '../skema/daftar.ts'
import { idPeta } from '../skema/peta.ts'
import { RENCANA, jpSeminggu, kalenderAwal, susunRencana } from '../skema/rencana.ts'
import type { KodeRencana, Semester } from '../skema/rencana.ts'
import { susunRencanaPdf } from '../web/pdf/rencana.ts'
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

export function pdfRencana({ peta, capaian }: Isi, id: string, kode: KodeRencana, kertas: KodeKertas, semester: Semester = 1, cabang?: string) {
  const kelas = Number(id.split('-').at(-1))
  const p = peta.find((x) => x.topik.some((t) => t.kelas === kelas) && idPeta(x.kode, kelas) === id)
  if (!p) throw new Error(`Peta ${id} tidak ada`)
  const fase = faseDariKelas(kelas)
  const topik = p.topik.filter((t) => !cabang || t.cabang === cabang)
  const sefase = [...new Set(topik.map((t) => t.kelas))].filter((k) => faseDariKelas(k) === fase).sort().map((k) => ({ kelas: k, baris: susunRencana(topik.filter((t) => t.kelas === k)) }))
  const cp = capaian.find((c) => c.kode === p.kode && c.capaian.some((b) => b.fase === fase))?.capaian.filter((b) => b.fase === fase) ?? []
  return jadikanPdf(susunRencanaPdf({ id, nama: p.nama, mapel: p.mapel, kelas, jenjang: p.jenjang, cabang, capaian: cp, naskah: [], baris: sefase.find((k) => k.kelas === kelas)!.baris, sefase, kalender: kalenderAwal(kelas), seminggu: jpSeminggu(topik.filter((t) => t.kelas === kelas), kelas), disesuaikan: false }, kode, semester, {}, kertas))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, kode = 'rpm', kertas = 'a4', semester = '1', cabang] = process.argv.slice(2)
  const rencana = Object.hasOwn(RENCANA, kode)
  if (!id || !(rencana || Object.hasOwn(FORMAT, kode)) || !Object.hasOwn(KERTAS, kertas) || !['1', '2'].includes(semester)) throw new Error('Pakai: npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4], atau <id peta> atp|prota|promes [a4|f4] [semester] [cabang]')
  mkdirSync('.pdf', { recursive: true })
  const berkas = `.pdf/${kode}-${id}-${kertas}${rencana ? `-${semester}` : ''}.pdf`
  const isi = bacaIsi('isi')
  writeFileSync(berkas, await (rencana ? pdfRencana(isi, id, kode as KodeRencana, kertas as KodeKertas, Number(semester) as Semester, cabang) : pdfModul(isi, 'isi', id, kode as KodeFormat, kertas as KodeKertas)))
  console.log(berkas)
}
