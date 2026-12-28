/**
 * Membuat PDF dan Word yang sama dengan di aplikasi, untuk diperiksa.
 * npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4]
 * npm run pdf -- <id peta> atp|prota|promes [a4|f4] [semester] [cabang]
 * npm run pdf -- <id ujian> soal|jawaban|kunci [a4|f4]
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
import { CETAK_UJIAN } from '../skema/ujian.ts'
import type { KodeCetakUjian, TempatJawab } from '../skema/ujian.ts'
import { susunUjianPdf } from '../web/pdf/ujian.ts'
import { buatWord } from '../web/pdf/word.ts'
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

async function bacaGambar(akar: string, berkas: string[]): Promise<GambarPdf> {
  const hasil: GambarPdf = {}
  for (const b of berkas) hasil[b] = `data:image/png;base64,${(await sharp(readFileSync(`${akar}/bahan/${b}`), { density: 150 }).resize({ width: 1200, withoutEnlargement: true }).png().toBuffer()).toString('base64')}`
  return hasil
}
export const gambarUjian = ({ ujian }: Isi, akar: string, id: string) => bacaGambar(akar, ujian.find((u) => u.id === id)?.rujukan.flatMap((r) => r.gambar?.berkas ?? []) ?? [])

export async function susunModul(isi: Isi, akar: string, id: string, kode: KodeFormat, kertas: KodeKertas, d: Identitas = {}) {
  const m = isi.modul.find((x) => x.meta.id === id)
  if (!m) throw new Error(`Modul ${id} tidak ada`)
  const v = m.versi.find((x) => x.versi === m.meta.versiTerbit)!
  const gambar = await bacaGambar(akar, v.isi.gambar.map((g) => g.berkas))
  const acuan = v.isi.acuan.map((a) => isi.acuan.find((x) => x.id === a)!)
  return susunPdf({ id, versi: v.versi, status: m.meta.status, isi: v.isi, acuan }, kode, d, kertas, gambar)
}
export const pdfModul = async (...a: Parameters<typeof susunModul>) => jadikanPdf(await susunModul(...a))

export function susunUjian({ ujian }: Isi, id: string, kode: KodeCetakUjian, kertas: KodeKertas, jawab: TempatJawab = 'lembar', gambar: GambarPdf = {}) {
  const u = ujian.find((x) => x.id === id)
  if (!u) throw new Error(`Ujian ${id} tidak ada`)
  return susunUjianPdf(u, kode, jawab, {}, kertas, gambar)
}

export function susunRencanaKelas({ peta, capaian }: Isi, id: string, kode: KodeRencana, kertas: KodeKertas, semester: Semester = 1, cabang?: string) {
  const kelas = Number(id.split('-').at(-1))
  const p = peta.find((x) => x.topik.some((t) => t.kelas === kelas) && idPeta(x.kode, kelas) === id)
  if (!p) throw new Error(`Peta ${id} tidak ada`)
  const fase = faseDariKelas(kelas)
  const topik = p.topik.filter((t) => !cabang || t.cabang === cabang)
  const sefase = [...new Set(topik.map((t) => t.kelas))].filter((k) => faseDariKelas(k) === fase).sort().map((k) => ({ kelas: k, baris: susunRencana(topik.filter((t) => t.kelas === k)) }))
  const cp = capaian.find((c) => c.kode === p.kode && c.capaian.some((b) => b.fase === fase))?.capaian.filter((b) => b.fase === fase) ?? []
  return susunRencanaPdf({ id, nama: p.nama, mapel: p.mapel, kelas, jenjang: p.jenjang, cabang, capaian: cp, naskah: [], baris: sefase.find((k) => k.kelas === kelas)!.baris, sefase, kalender: kalenderAwal(kelas), seminggu: jpSeminggu(topik.filter((t) => t.kelas === kelas), kelas), disesuaikan: false }, kode, semester, {}, kertas)
}
export const pdfRencana = async (...a: Parameters<typeof susunRencanaKelas>) => jadikanPdf(susunRencanaKelas(...a))

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [id, kode = 'rpm', kertas = 'a4', semester = '1', cabang] = process.argv.slice(2)
  const rencana = Object.hasOwn(RENCANA, kode)
  const ujian = Object.hasOwn(CETAK_UJIAN, kode)
  if (!id || !(rencana || ujian || Object.hasOwn(FORMAT, kode)) || !Object.hasOwn(KERTAS, kertas) || !['1', '2'].includes(semester)) throw new Error('Pakai: npm run pdf -- <id modul> [rpp|rpm|modul-ajar] [a4|f4], atau <id peta> atp|prota|promes [a4|f4] [semester] [cabang]')
  mkdirSync('.pdf', { recursive: true })
  const berkas = `.pdf/${kode}-${id}-${kertas}${rencana ? `-${semester}` : ''}`
  const isi = bacaIsi('isi')
  const dd = rencana ? susunRencanaKelas(isi, id, kode as KodeRencana, kertas as KodeKertas, Number(semester) as Semester, cabang)
    : ujian ? susunUjian(isi, id, kode as KodeCetakUjian, kertas as KodeKertas, 'lembar', await gambarUjian(isi, 'isi', id))
    : await susunModul(isi, 'isi', id, kode as KodeFormat, kertas as KodeKertas)
  writeFileSync(`${berkas}.docx`, Buffer.from(await (await buatWord(dd)).arrayBuffer()))
  writeFileSync(`${berkas}.pdf`, await jadikanPdf(dd))
  console.log(`${berkas}.pdf dan .docx`)
}
