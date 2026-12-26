import {
  AlignmentType, BorderStyle, Document, Footer, Header, HeadingLevel, HeightRule, ImageRun, LevelFormat, LineRuleType, Packer, PageNumber, PageOrientation,
  Paragraph, Table, TableCell, TableLayoutType, TableRow, TabStopType, TextRun, WidthType,
} from 'docx'
import type { IBorderOptions, IParagraphOptions, IRunOptions } from 'docx'
import type { TDocumentDefinitions } from 'pdfmake/interfaces'

/**
 * Mengubah susunan PDF menjadi berkas Word, jadi isi keduanya selalu sama dan format baru tidak perlu ditulis dua kali.
 * Hanya bagian pdfmake yang dipakai dokumen kita yang dikenali. Yang lain sengaja membuat galat supaya ketahuan saat diuji.
 */
type Simpul = Record<string, any>
type Isi = string | number | Simpul | Isi[]
type Gaya = { ukuran: number; warna: string; tebal: boolean; baris: number; rata?: string }
type Ubahan<T> = { -readonly [K in keyof T]: T[K] }
type Alinea = { p: Ubahan<IParagraphOptions> & { spacing: { before: number; after: number; line: number; lineRule: (typeof LineRuleType)[keyof typeof LineRuleType] }; children: (TextRun | ImageRun)[] } }
type Blok = Alinea | { t: Table }

/** Geist tidak terpasang di komputer sekolah. Arial selalu ada, atau diganti yang selebar itu. */
const HURUF = 'Arial'
const HAL = '\u0001', JUMLAH = '\u0002'
const twip = (pt: number) => Math.round(pt * 20)
const warna = (w: string) => w.replace('#', '')
const JUDUL: Record<string, (typeof HeadingLevel)[keyof typeof HeadingLevel]> = { kelompok: HeadingLevel.HEADING_1, lampiran: HeadingLevel.HEADING_1, bagian: HeadingLevel.HEADING_2, sub: HeadingLevel.HEADING_3 }
const RATA: Record<string, (typeof AlignmentType)[keyof typeof AlignmentType]> = { right: AlignmentType.RIGHT, center: AlignmentType.CENTER }
const DIKENAL = ['text', 'stack', 'columns', 'ol', 'ul', 'table', 'image', 'canvas']

const tepi = (m: unknown): [number, number, number, number] =>
  Array.isArray(m) ? (m.length === 2 ? [m[0], m[1], m[0], m[1]] : (m as [number, number, number, number])) : typeof m === 'number' ? [m, m, m, m] : [0, 0, 0, 0]

/** Lebar dan tinggi asli PNG atau JPEG, dibaca dari kepalanya. */
export function ukuranGambar(d: Uint8Array): [number, number] {
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength)
  if (d[0] === 0x89) return [v.getUint32(16), v.getUint32(20)]
  for (let i = 2; i + 9 < d.length;) {
    const jenis = d[i + 1]!
    if (jenis >= 0xc0 && jenis <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(jenis)) return [v.getUint16(i + 7), v.getUint16(i + 5)]
    i += 2 + v.getUint16(i + 2)
  }
  throw new Error('Ukuran gambar tidak terbaca')
}

export function susunWord(dd: TDocumentDefinitions): Document {
  const gayaBernama = (dd.styles ?? {}) as Record<string, Simpul>
  const mulai = new Set<number>()
  let nomorDaftar = 0

  const turunkan = (g: Gaya, s: Simpul): Gaya => {
    const x = { ...(typeof s.style === 'string' ? gayaBernama[s.style] : {}), ...s }
    return { ukuran: x.fontSize ?? g.ukuran, warna: x.color ?? g.warna, tebal: x.font ? x.font === 'GeistTebal' : g.tebal, baris: x.lineHeight ?? g.baris, rata: x.alignment ?? g.rata }
  }
  const tulisan = (t: Isi, g: Gaya): TextRun[] => {
    if (Array.isArray(t)) return t.flatMap((x) => tulisan(x, g))
    if (typeof t === 'object') return tulisan(t.text, turunkan(g, t))
    const dasar: IRunOptions = { bold: g.tebal, size: Math.round(g.ukuran * 2), color: warna(g.warna) }
    return String(t).split('\n').flatMap((b, i) => {
      const potong = b.split(/([\u0001\u0002])/).filter(Boolean)
      const isi = potong.map((x) => (x === HAL ? PageNumber.CURRENT : x === JUMLAH ? PageNumber.TOTAL_PAGES : x))
      return isi.length || i ? [new TextRun({ ...dasar, children: isi, ...(i ? { break: 1 } : {}) })] : []
    })
  }
  const alinea = (children: (TextRun | ImageRun)[], g: Gaya, lain: Omit<Partial<IParagraphOptions>, 'spacing' | 'children'> = {}): Alinea =>
    ({ p: { children, spacing: { before: 0, after: 0, line: Math.round(240 * g.baris), lineRule: LineRuleType.AUTO }, ...(g.rata && RATA[g.rata] ? { alignment: RATA[g.rata]! } : {}), ...lain } })
  /** Jarak setinggi pt. Word juga butuh alinea di antara dua tabel supaya tidak menyatu. */
  const jarak = (pt: number): Alinea => ({ p: { children: [], spacing: { before: 0, after: 0, line: Math.max(20, twip(pt)), lineRule: LineRuleType.EXACT } } })

  const teksSaja = (x: Isi): string => (Array.isArray(x) ? x.map(teksSaja).join('') : typeof x === 'object' ? teksSaja(x.text ?? x.stack ?? '') : String(x))
  /** '*' membagi sisa ruang, 'auto' mengikuti teks terpanjangnya. */
  const bagiLebar = (minta: (string | number)[], ruang: number, ukuran: number, isiKolom: (i: number) => Isi[]): number[] => {
    const pasti = minta.map((w, i) => (typeof w === 'number' ? w : w === 'auto' ? Math.min(ruang / minta.length, 4 + ukuran * 0.6 * Math.max(1, ...isiKolom(i).map((x) => teksSaja(x).length))) : 0))
    const bintang = minta.filter((w) => w === '*').length
    const sisa = Math.max(0, ruang - pasti.reduce((a, b) => a + b, 0))
    return minta.map((w, i) => (w === '*' ? sisa / bintang : pasti[i]!))
  }

  const tabel = (s: Simpul, g: Gaya, ruang: number): Table => {
    const { body, headerRows = 0, dontBreakRows, heights } = s.table as { body: Isi[][]; headerRows?: number; dontBreakRows?: boolean; heights?: number }
    const l: Simpul = { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => '#000000', vLineColor: () => '#000000', paddingLeft: () => 4, paddingRight: () => 4, paddingTop: () => 2, paddingBottom: () => 2, ...(typeof s.layout === 'object' ? s.layout : {}) }
    const banyak = body[0]!.length
    const bantal = Array.from({ length: banyak }, (_, i) => l.paddingLeft(i, s) + l.paddingRight(i, s))
    const minta = (s.table.widths ?? Array(banyak).fill('*')) as (string | number)[]
    const lebar = bagiLebar(minta, ruang - bantal.reduce((a, b) => a + b, 0), g.ukuran, (i) => body.map((r) => r[i]!)).map((w, i) => w + bantal[i]!)
    const garis = (w: number, c: string): IBorderOptions => (w ? { style: BorderStyle.SINGLE, size: Math.max(2, Math.round(w * 8)), color: warna(c) } : { style: BorderStyle.NONE, size: 0, color: 'auto' })
    const tertutup = new Set<string>()
    const rows = body.map((r, y) => {
      const children: TableCell[] = []
      for (let x = 0; x < banyak; x++) {
        if (tertutup.has(`${y},${x}`)) continue
        const sel = r[x]!
        const o: Simpul = typeof sel === 'object' && !Array.isArray(sel) ? sel : {}
        const kolom: number = o.colSpan ?? 1, baris: number = o.rowSpan ?? 1
        for (let dy = 0; dy < baris; dy++) for (let dx = 0; dx < kolom; dx++) tertutup.add(`${y + dy},${x + dx}`)
        const w = lebar.slice(x, x + kolom).reduce((a, b) => a + b, 0)
        const kiri = l.paddingLeft(x, s), kanan = l.paddingRight(x + kolom - 1, s)
        const [bl, bt, br, bb] = (o.border ?? [true, true, true, true]) as boolean[]
        const isi = jadi(blok(sel, g, w - kiri - kanan))
        children.push(new TableCell({
          children: isi.length && !(isi.at(-1) instanceof Table) ? isi : [...isi, new Paragraph({ spacing: { line: 20, lineRule: LineRuleType.EXACT } })],
          columnSpan: kolom, rowSpan: baris, width: { size: twip(w), type: WidthType.DXA },
          margins: { left: twip(kiri), right: twip(kanan), top: twip(l.paddingTop(y, s)), bottom: twip(l.paddingBottom(y + baris - 1, s)) },
          borders: {
            top: garis(bt ? l.hLineWidth(y, s) : 0, l.hLineColor(y, s)), bottom: garis(bb ? l.hLineWidth(y + baris, s) : 0, l.hLineColor(y + baris, s)),
            left: garis(bl ? l.vLineWidth(x, s) : 0, l.vLineColor(x, s)), right: garis(br ? l.vLineWidth(x + kolom, s) : 0, l.vLineColor(x + kolom, s)),
          },
          ...(o.fillColor ? { shading: { fill: warna(o.fillColor) } } : {}),
        }))
      }
      return new TableRow({ children, tableHeader: y < headerRows, cantSplit: !!dontBreakRows, ...(heights ? { height: { value: twip(heights), rule: HeightRule.ATLEAST } } : {}) })
    })
    return new Table({ rows, layout: TableLayoutType.FIXED, columnWidths: lebar.map(twip), width: { size: twip(lebar.reduce((a, b) => a + b, 0)), type: WidthType.DXA } })
  }

  const gambar = (s: Simpul, g: Gaya): Alinea => {
    const [, jenis, data] = /^data:image\/(png|jpeg);base64,(.+)$/.exec(s.image)!
    const biner = Uint8Array.from(atob(data!), (c) => c.charCodeAt(0))
    const [w, h] = ukuranGambar(biner)
    const skala = s.fit ? Math.min(s.fit[0] / w, s.fit[1] / h) : (s.width ?? w) / w
    const px = (pt: number) => Math.round((pt * 96) / 72)
    return alinea([new ImageRun({ type: jenis === 'png' ? 'png' : 'jpg', data: biner, transformation: { width: px(w * skala), height: px(h * skala) } })], { ...g, baris: 1 })
  }

  const kolom = (s: Simpul, g: Gaya, ruang: number): Blok[] => {
    const c = s.columns as Isi[]
    const [a, b] = c as Simpul[]
    // Nomor dan kalimatnya, misalnya tujuan 1.2: cukup alinea menggantung.
    if (c.length === 2 && typeof a!.width === 'number' && b!.width === '*' && typeof a!.text === 'string')
      return [alinea([...tulisan(a!, g), new TextRun('\t'), ...tulisan(b!, g)], g, { indent: { left: twip(a!.width), hanging: twip(a!.width) }, tabStops: [{ type: TabStopType.LEFT, position: twip(a!.width) }] })]
    const sela = s.columnGap ?? 0
    return [{ t: tabel({ table: { widths: c.map((x) => (x as Simpul).width ?? '*'), body: [c], dontBreakRows: true }, layout: { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: (i: number) => (i < c.length - 1 ? sela : 0), paddingTop: () => 0, paddingBottom: () => 0 } }, g, ruang) }]
  }

  const daftar = (s: Simpul, g: Gaya, ruang: number): Blok[] => {
    const awal: number = s.start ?? 1
    if (s.ol) mulai.add(awal)
    const instance = nomorDaftar++
    return (s.ol ?? s.ul as Isi[]).flatMap((x: Isi) => {
      const isi = blok(x, g, ruang - 16)
      isi.forEach((b, i) => {
        if (!('p' in b)) return
        if (i === 0) b.p.numbering = { reference: s.ol ? `angka-${awal}` : 'titik', level: 0, ...(s.ol ? { instance } : {}) }
        else b.p.indent = { left: twip(16) }
      })
      return isi
    })
  }

  const kanvas = (s: Simpul, g: Gaya): Blok[] => (s.canvas as Simpul[]).flatMap((c): Blok[] => {
    const garis = { style: BorderStyle.SINGLE, size: Math.max(2, Math.round(c.lineWidth * 8)), color: warna(c.lineColor) }
    if (c.type === 'line') return [{ p: { ...jarak(1).p, border: { bottom: garis } } }]
    if (c.type === 'rect') return [{ t: tabel({ table: { widths: [c.w], heights: c.h, dontBreakRows: true, body: [['']] }, layout: { hLineWidth: () => c.lineWidth, vLineWidth: () => c.lineWidth, hLineColor: () => c.lineColor, vLineColor: () => c.lineColor, paddingLeft: () => 0, paddingRight: () => 0 } }, g, c.w) }]
    throw new Error(`Bentuk ${c.type} belum dikenal`)
  })

  function blok(s: Isi, induk: Gaya, ruang: number): Blok[] {
    if (Array.isArray(s)) return s.flatMap((x) => blok(x, induk, ruang))
    if (typeof s !== 'object') return [alinea(tulisan(s, induk), induk)]
    if (!DIKENAL.some((k) => k in s)) throw new Error(`Simpul PDF belum dikenal: ${Object.keys(s).join(', ')}`)
    const g = turunkan(induk, s)
    const [kiri, atas, , bawah] = tepi(s.margin ?? gayaBernama[s.style]?.margin)
    const dalam = ruang - kiri
    const isi: Blok[] = 'text' in s ? [alinea(tulisan(s, induk), g, JUDUL[s.style] ? { heading: JUDUL[s.style]!, keepNext: true } : {})]
      : s.stack ? (s.stack as Isi[]).flatMap((x) => blok(x, g, dalam))
      : s.columns ? kolom(s, g, dalam)
      : s.ol || s.ul ? daftar(s, g, dalam)
      : s.table ? [{ t: tabel(s, g, dalam) }]
      : s.image ? [gambar(s, g)]
      : kanvas(s, g)
    if (!isi.length) return isi
    if (atas || s.pageBreak === 'before') {
      if (!('p' in isi[0]!)) {
        // Judul di atas tabel ikut pindah halaman bersama tabelnya.
        const sela = jarak(atas || 1)
        sela.p.keepNext = true
        isi.unshift(sela)
      }
      else isi[0]!.p.spacing.before += twip(atas)
      if (s.pageBreak === 'before') (isi[0] as Alinea).p.pageBreakBefore = true
    }
    const akhir = isi.at(-1)!
    if ('p' in akhir) akhir.p.spacing.after += twip(bawah)
    else isi.push(jarak(bawah || 1))
    if (kiri) for (const b of isi) if ('p' in b && !b.p.numbering && !b.p.indent) b.p.indent = { left: twip(kiri) }
    if (s.unbreakable) for (const b of isi.slice(0, -1)) if ('p' in b) b.p.keepNext = true
    return isi
  }
  const jadi = (b: Blok[]) => b.map((x) => ('p' in x ? new Paragraph(x.p) : x.t))

  const dasar: Gaya = { ukuran: dd.defaultStyle?.fontSize ?? 10, warna: String(dd.defaultStyle?.color ?? '#000000'), tebal: false, baris: 1.15 }
  const { width, height } = dd.pageSize as { width: number; height: number }
  const [kiri, atas, kanan, bawah] = tepi(dd.pageMargins)
  const ruang = width - kiri - kanan
  const children = jadi(blok(dd.content as Isi, dasar, ruang))

  /** Kepala dan kaki halaman: kiri dan kanan di satu baris. */
  const lari = (f: unknown): [Paragraph[], number] => {
    const s = typeof f === 'function' ? (f(HAL, JUMLAH, dd.pageSize) as Simpul | null) : null
    if (!s) return [[], 0]
    const g = turunkan(dasar, s)
    const [a, b] = s.columns as Isi[]
    return [[new Paragraph({ children: [...tulisan(a!, g), new TextRun('\t'), ...tulisan(b!, g)], tabStops: [{ type: TabStopType.RIGHT, position: twip(ruang) }] })], tepi(s.margin)[1]]
  }
  const [kepala, jarakKepala] = lari(dd.header)
  const [kaki, jarakKaki] = lari(dd.footer)
  const tidur = width > height
  const judul = (ukuran: number) => ({ run: { font: HURUF, bold: true, color: warna(dasar.warna), size: ukuran * 2 } })
  return new Document({
    title: String(dd.info?.title ?? ''), creator: String(dd.info?.author ?? 'Pusat Modul'), subject: String(dd.info?.subject ?? ''),
    styles: { default: { document: { run: { font: HURUF, size: dasar.ukuran * 2, color: warna(dasar.warna), language: { value: 'id-ID' } } }, heading1: judul(13), heading2: judul(11), heading3: judul(10) } },
    numbering: { config: [
      { reference: 'titik', levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', style: { paragraph: { indent: { left: twip(16), hanging: twip(12) } } } }] },
      ...[...mulai].map((start) => ({ reference: `angka-${start}`, levels: [{ level: 0, start, format: LevelFormat.DECIMAL, text: '%1.', style: { paragraph: { indent: { left: twip(20), hanging: twip(18) } } } }] })),
    ] },
    sections: [{
      properties: {
        titlePage: kepala.length > 0,
        page: {
          size: { width: twip(Math.min(width, height)), height: twip(Math.max(width, height)), orientation: tidur ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
          margin: { left: twip(kiri), right: twip(kanan), top: twip(atas), bottom: twip(bawah), header: twip(jarakKepala || atas / 2), footer: twip(Math.max(18, bawah - jarakKaki - 10)) },
        },
      },
      headers: kepala.length ? { default: new Header({ children: kepala }), first: new Header({ children: [new Paragraph('')] }) } : {},
      // Paragraph dipakai sekali saja, jadi kaki halaman pertama dibuat sendiri.
      footers: kaki.length ? { default: new Footer({ children: kaki }), first: new Footer({ children: lari(dd.footer)[0] }) } : {},
      children,
    }],
  })
}

export const buatWord = (dd: TDocumentDefinitions) => Packer.toBlob(susunWord(dd))
