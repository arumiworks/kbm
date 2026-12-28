import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'
import { afterAll, describe, expect, it } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { gambarUjian, jadikanPdf, susunModul, susunRencanaKelas, susunUjian } from '../skrip/lihat-pdf.ts'
import { FORMAT } from '../skema/format.ts'
import type { KodeFormat } from '../skema/format.ts'
import { CETAK_UJIAN } from '../skema/ujian.ts'
import type { KodeCetakUjian } from '../skema/ujian.ts'
import { susunPdf } from '../web/pdf/dokumen.ts'
import { buatWord, ukuranGambar } from '../web/pdf/word.ts'

const isi = bacaIsi('isi')
const map = mkdtempSync(join(tmpdir(), 'word-'))
afterAll(() => rmSync(map, { recursive: true }))

let nomor = 0
async function xml(dd: TDocumentDefinitions, bagian = 'word/document.xml') {
  const berkas = join(map, `${nomor++}.docx`)
  writeFileSync(berkas, Buffer.from(await (await buatWord(dd)).arrayBuffer()))
  return execFileSync('unzip', ['-p', berkas, bagian], { maxBuffer: 1e8 }).toString()
}
const rapat = (t: string) => t.replace(/[\s\u0001\u0002]+/g, '')
const teksWord = (x: string) => rapat(x.replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'))
/** Semua tulisan di susunan PDF. */
function tulisan(s: unknown): string[] {
  if (typeof s === 'string' || typeof s === 'number') return [String(s)]
  if (Array.isArray(s)) return s.flatMap(tulisan)
  if (!s || typeof s !== 'object') return []
  const o = s as Record<string, any>
  return [o.text, o.stack, o.columns, o.ol, o.ul, o.table?.body].flatMap(tulisan)
}
const samaIsi = async (dd: TDocumentDefinitions, nama: string) => {
  const word = teksWord(await xml(dd))
  for (const t of tulisan(dd.content).map(rapat)) if (!word.includes(t)) expect.fail(`${nama}: "${t.slice(0, 80)}" tidak ada di Word`)
}

describe('word', () => {
  it('memuat semua tulisan PDF untuk setiap modul dan format', async () => {
    for (const { meta, versi } of isi.modul) for (const kode of Object.keys(FORMAT) as KodeFormat[]) {
      const v = versi.at(-1)!
      await samaIsi(susunPdf({ id: meta.id, versi: v.versi, status: meta.status, isi: v.isi, acuan: [] }, kode, { guru: 'Guru <Uji> & Co' }, 'a4', {}), `${kode} ${meta.id}`)
    }
  }, 60_000)
  it('memuat ATP, Prota, dan Promes yang mendatar', async () => {
    for (const kode of ['atp', 'prota', 'promes'] as const) await samaIsi(susunRencanaKelas(isi, 'mtk-4', kode, 'a4'), kode)
    expect(await xml(susunRencanaKelas(isi, 'mtk-4', 'promes', 'f4'))).toMatch(/<w:pgSz w:w="18709" w:h="12189" w:orient="landscape"/)
  })
  it('menyertakan gambar dengan perbandingan sisi aslinya', async () => {
    const x = await xml(await susunModul(isi, 'isi', 'bindo-b-4-jalan-aman', 'rpm', 'a4'))
    const [, w, h] = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(x)!
    expect(Number(w) / Number(h)).toBeGreaterThan(1)
    expect(ukuranGambar(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 4, 0, 0, 0xff, 0xc0, 0, 17, 8, 0, 90, 0, 160, 3]))).toEqual([160, 90])
  })
  it('menomori halaman dan menandai judulnya', async () => {
    const dd = susunUjian(isi, 'mat-b-4-ulangan-pecahan', 'kunci', 'a4')
    expect(await xml(dd)).toContain('w:val="Heading1"')
    expect(await xml(dd, 'word/footer1.xml')).toMatch(/PAGE[\s\S]+NUMPAGES/)
  })
  it('menolak simpul yang belum dikenal, bukan menghilangkannya', async () => {
    await expect((async () => buatWord({ content: [{ qr: 'x' }], pageSize: { width: 500, height: 800 }, pageMargins: 40 }))()).rejects.toThrow('belum dikenal')
  })
})

describe('ujian', () => {
  const bersih = (kode: KodeCetakUjian, jawab: 'lembar' | 'terpisah' = 'lembar', id = 'mat-b-4-ulangan-pecahan') => tulisan(susunUjian(isi, id, kode, 'a4', jawab).content).join('\n')
  it('bisa dibuat sebagai PDF dan Word', async () => {
    for (const u of isi.ujian) for (const kode of Object.keys(CETAK_UJIAN) as KodeCetakUjian[]) {
      const dd = susunUjian(isi, u.id, kode, 'f4')
      await samaIsi(dd, `${kode} ${u.id}`)
      expect((await jadikanPdf(dd)).toString('latin1').slice(0, 5)).toBe('%PDF-')
    }
  })
  it('tidak membocorkan kunci di lembar murid', () => {
    for (const u of isi.ujian) for (const s of u.soal) if (s.bentuk === 'uraian') for (const kode of ['soal', 'jawaban'] as const) {
      const lembar = bersih(kode, 'lembar', u.id)
      expect(lembar).not.toContain(s.kunci)
      for (const p of s.pedomanSkor) expect(lembar).not.toContain(p)
    }
  })
  it('menaruh rujukan sebelum soal pertamanya, dan gambarnya ikut ke Word', async () => {
    const id = 'mat-b-4-akhir-semester-2'
    const u = isi.ujian.find((x) => x.id === id)!
    const dd = susunUjian(isi, id, 'soal', 'a4', 'lembar', await gambarUjian(isi, 'isi', id))
    const teks = tulisan(dd.content).join('\n')
    const tanpa = tulisan(susunUjian(isi, id, 'soal', 'a4').content).join('\n')
    for (const r of u.rujukan) {
      if (r.gambar) expect(tanpa).not.toContain(r.gambar.alt)
      expect(teks.indexOf(r.judul)).toBeGreaterThan(-1)
      expect(teks.indexOf(r.judul)).toBeLessThan(teks.indexOf(u.soal[r.dari - 1]!.pertanyaan))
    }
    expect((await xml(dd)).match(/<wp:extent/g)).toHaveLength(u.rujukan.filter((r) => r.gambar).length)
  })
  it('memakai nomor yang sama di soal dan kisi-kisi', () => {
    expect(bersih('kunci')).toContain('1, 2')
    expect(bersih('soal', 'terpisah')).toContain('Tulis semua jawaban di lembar jawaban.')
    expect(bersih('soal')).toMatch(/5\.\n[\s\S]*Raka berkata/)
  })
})
