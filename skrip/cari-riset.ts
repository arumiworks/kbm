/** Mencari calon artikel riset di Crossref dan DOAJ. Hanya mendaftar, agent yang membaca dan memilih. */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { TEMA } from '../skema/daftar.ts'
import type { KodeTema } from '../skema/daftar.ts'
import { batasRiset } from '../skema/riset.ts'
import { bacaIsi } from './isi.ts'

export type Topik = { tema: KodeTema; kueri: string; wajib: string[] }
type Calon = { doi: string; judul: string; jurnal: string; terbit: string; tema: KodeTema }
export type Hasil = { calon: Calon[]; gagal: string[] }

const PER_TOPIK = 6
const dua = (n: number) => String(n).padStart(2, '0')
const polos = (t: string) => t.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const cocok = (judul: string, kata: string[]) => {
  const j = ` ${judul.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `
  return kata.some((k) => j.includes(` ${k.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ')} `))
}

const crossref = async (t: Topik, sejak: string, ambil: typeof fetch): Promise<Calon[]> => {
  const u = new URL('https://api.crossref.org/works')
  u.search = new URLSearchParams({ 'query.bibliographic': t.kueri, filter: `from-pub-date:${sejak},type:journal-article`, rows: '40', select: 'DOI,title,container-title,published' }).toString()
  const r = await ambil(u.href, { signal: AbortSignal.timeout(30_000) })
  if (!r.ok) throw new Error(`status ${r.status}`)
  const d = (await r.json()) as { message: { items: { DOI: string; title?: string[]; 'container-title'?: string[]; published?: { 'date-parts': number[][] } }[] } }
  return d.message.items.map((i) => ({
    doi: i.DOI.toLowerCase(), judul: polos(i.title?.[0] ?? ''), jurnal: polos(i['container-title']?.[0] ?? ''),
    terbit: (i.published?.['date-parts'][0] ?? []).map((n, x) => (x ? dua(n) : String(n))).join('-'), tema: t.tema,
  }))
}

const doaj = async (t: Topik, _sejak: string, ambil: typeof fetch): Promise<Calon[]> => {
  const r = await ambil(`https://doaj.org/api/search/articles/${encodeURIComponent(t.kueri)}?pageSize=50&sort=created_date:desc`, { signal: AbortSignal.timeout(30_000) })
  if (!r.ok) throw new Error(`status ${r.status}`)
  const d = (await r.json()) as { results: { bibjson: { title?: string; year?: string; month?: string; journal?: { title?: string }; identifier?: { type: string; id?: string }[] } }[] }
  return d.results.map(({ bibjson: b }) => ({
    doi: (b.identifier?.find((x) => x.type.toLowerCase() === 'doi')?.id ?? '').toLowerCase(), judul: polos(b.title ?? ''), jurnal: polos(b.journal?.title ?? ''),
    terbit: [b.year, /^\d{1,2}$/.test(b.month ?? '') ? dua(Number(b.month)) : ''].filter(Boolean).join('-'), tema: t.tema,
  }))
}

export async function cariRiset(topik: Topik[], sudahAda: Set<string>, hariIni: string, ambil: typeof fetch = fetch, jeda = 1100): Promise<Hasil> {
  const sejak = batasRiset(hariIni)
  const dilihat = new Set(sudahAda)
  const calon: Calon[] = []
  const gagal: string[] = []
  for (const t of topik) {
    const temuan: Calon[] = []
    for (const [nama, cari] of [['DOAJ', doaj], ['Crossref', crossref]] as const) {
      try {
        temuan.push(...(await cari(t, sejak, ambil)))
      } catch (e) {
        gagal.push(`${nama}, ${TEMA[t.tema]}: ${(e as Error).message}`)
      }
      await new Promise((s) => setTimeout(s, jeda))
    }
    let n = 0
    for (const c of temuan) {
      if (n >= PER_TOPIK) break
      if (!/^10\.\d{1,9}\/[^\s<>"]+$/.test(c.doi) || dilihat.has(c.doi) || !c.jurnal || !cocok(c.judul, t.wajib)) continue
      if (c.terbit < sejak.slice(0, c.terbit.length) || c.terbit.slice(0, 4) > hariIni.slice(0, 4)) continue
      dilihat.add(c.doi)
      calon.push(c)
      n++
    }
  }
  if (gagal.length === topik.length * 2) throw new Error(`Semua sumber gagal. ${gagal[0]}`)
  return { calon, gagal }
}

/** Judul berasal dari luar, jadi tanda yang punya arti di GitHub dibuang. */
const jinak = (t: string) => t.replace(/[@#[\]<>`*_|\\]/g, ' ').replace(/https?:\/\/\S*/g, '').replace(/\s+/g, ' ').trim().slice(0, 220)

export function tulisCalon({ calon, gagal }: Hasil, hariIni: string): string {
  const tema = [...new Set(calon.map((c) => c.tema))]
  return [
    `Dicari ${hariIni}, terbit sejak ${batasRiset(hariIni)}. Ada ${calon.length} calon artikel dari DOAJ dan Crossref.`,
    'Daftar ini belum dibaca siapa pun. Minta agent menjalankan skill `riset-jurnal` untuk memilih dan meringkasnya.',
    ...tema.flatMap((t) => [`## ${TEMA[t]}`, calon.filter((c) => c.tema === t).map((c) => `- ${jinak(c.judul)}. ${jinak(c.jurnal)}, ${c.terbit}. https://doi.org/${encodeURI(c.doi)}`).join('\n')]),
    ...(gagal.length ? ['## Belum bisa dicari', gagal.map((g) => `- ${jinak(g)}`).join('\n')] : []),
  ].join('\n\n') + '\n'
}

if (import.meta.main) {
  const topik = JSON.parse(readFileSync('isi/riset/topik.json', 'utf8')) as Topik[]
  const ditolak = existsSync('isi/riset/ditolak.json') ? (JSON.parse(readFileSync('isi/riset/ditolak.json', 'utf8')) as { doi: string }[]) : []
  const ada = new Set([...bacaIsi('isi').riset.flatMap((r) => (r.doi ? [r.doi.toLowerCase()] : [])), ...ditolak.map((d) => d.doi.toLowerCase())])
  const hariIni = new Date().toISOString().slice(0, 10)
  const hasil = await cariRiset(topik, ada, hariIni)
  writeFileSync('calon-riset.md', tulisCalon(hasil, hariIni))
  console.log(`${hasil.calon.length} calon, ${hasil.gagal.length} pencarian gagal.`)
}
