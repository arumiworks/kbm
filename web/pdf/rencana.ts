import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces'
import { JENJANG, faseDariKelas } from '../../skema/daftar.ts'
import type { Jenjang, KodeMapel } from '../../skema/daftar.ts'
import type { Capaian } from '../../skema/capaian.ts'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import { BULAN, MINGGU_SEBULAN, RENCANA, bagiMinggu, jumlahMinggu, totalJp } from '../../skema/rencana.ts'
import type { BarisRencana, Kalender, KodeRencana, Semester } from '../../skema/rencana.ts'
import { sebutanGuru } from '../../skema/pengajar.ts'
import { ABU, GARIS, GAYA, LATAR, MM, PINGGIR, TITIK, alinea, kotak, tabel, tabelIdentitas, tandaTangan, tebal } from './dokumen.ts'
import type { Identitas } from './dokumen.ts'

export type BahanRencana = {
  id: string; nama: string; mapel: KodeMapel; kelas: number; jenjang: Jenjang[]; cabang?: string
  capaian: Capaian['capaian']; naskah: string[]
  baris: BarisRencana[]
  /** Semua kelas dalam satu fase, untuk ATP. */
  sefase: { kelas: number; baris: BarisRencana[] }[]
  kalender: Kalender; seminggu: number
  /** Memuat susunan guru. */
  disesuaikan: boolean
}

const angka = (n: number): TableCell => ({ text: String(n), alignment: 'right' })
const judulTopik = (b: BarisRencana, cabang?: string) => (b.cabang && !cabang ? `${b.judul} (${b.cabang})` : b.judul)
/** Nomor topik berlanjut dari semester 1 ke semester 2, dan nomor tujuannya sama di ketiga dokumen. */
const nomorTujuan = (no: number, banyak: number) => (banyak > 1 ? `${no}.1 sampai ${no}.${banyak}` : `${no}.1`)
/** Baris lebih rapat supaya rencana satu mata pelajaran muat di satu halaman. */
const rapat = { ...kotak, paddingTop: () => 3.5, paddingBottom: () => 3.5 }

export function susunRencanaPdf(r: BahanRencana, kode: KodeRencana, semester: Semester, d: Identitas, kertas: KodeKertas): TDocumentDefinitions {
  const f = RENCANA[kode]
  const tidur = kode === 'promes'
  const { lebar, tinggi } = KERTAS[kertas]
  const [w, h] = tidur ? [tinggi, lebar] : [lebar, tinggi]
  const ruang = w * MM - PINGGIR.kiri - PINGGIR.kanan
  const fase = faseDariKelas(r.kelas)
  const mapel = r.cabang ? `${r.nama}, ${r.cabang}` : r.nama
  const kelasFase = r.sefase.map((k) => k.kelas)
  const kelas = kode === 'atp' && kelasFase.length > 1 ? `Kelas ${kelasFase[0]} sampai ${kelasFase.at(-1)}` : `Kelas ${r.kelas}`
  const judul = `${mapel}, ${kelas.toLowerCase()}${tidur ? `, semester ${semester}` : ''}`

  const elemen = (b: BarisRencana) => [...new Set(r.capaian.filter((c) => b.cp?.includes(c.kode)).map((c) => [c.elemen, c.subelemen].filter(Boolean).join(', ')))].join('; ')
  const berkepala = (text: string): Content => ({ text, style: 'kelompok', headlineLevel: 1 })

  /** ekor dibawa bersama tanda tangan, supaya tanda tangan tidak sendirian di halaman terakhir. */
  type Badan = { isi: Content[]; ekor: Content[] }

  const atp = (): Badan => {
    const cp = r.capaian.filter((c) => !r.cabang || !c.cabang || c.cabang === r.cabang)
    const adaCp = r.sefase.some((k) => k.baris.some((b) => elemen(b)))
    const lebarKolom = [20, 92, '*', ...(adaCp ? [76] : []), 22]
    const bagian = r.sefase.flatMap((k) => ([1, 2] as const).flatMap((s) => {
      const baris = k.baris.flatMap((b, i): TableCell[][] => (b.semester !== s ? [] : [[
        String(i + 1), tebal(judulTopik(b, r.cabang)) as TableCell,
        { stack: b.tujuan.map((t, n): Content => ({ columns: [{ width: 26, text: `${i + 1}.${n + 1}` }, { width: '*', text: t }], margin: [0, 0, 0, 2] })) },
        ...(adaCp ? [elemen(b)] : []), angka(b.jp),
      ]]))
      return baris.length ? [{ judul: `Kelas ${k.kelas}, semester ${s}`, baris }] : []
    }))
    // Topik terakhir menyambung tabelnya kalau muat, atau pindah bersama tanda tangan.
    const akhir = bagian.at(-1)
    const penutup = akhir && akhir.baris.length > 1 ? akhir.baris.pop() : undefined
    const kepala = ['No.', 'Topik', 'Tujuan pembelajaran', ...(adaCp ? ['Elemen CP'] : []), 'JP']
    return {
      isi: [
        berkepala(`Capaian Pembelajaran Fase ${fase}`),
        cp.length ? tabel(['Elemen', 'Capaian'], cp.map((c) => [tebal([r.cabang ? undefined : c.cabang, c.elemen, c.subelemen].filter(Boolean).join(', ')) as TableCell, c.teks]), [110, '*']) : alinea('Tidak ada CP nasional di fase ini untuk mata pelajaran ini. Cocokkan tujuannya dengan aturan daerah atau sekolah.'),
        ...bagian.flatMap((b): Content[] => [berkepala(b.judul), { ...tabel(kepala, b.baris, lebarKolom), ...(b === akhir && penutup ? { margin: [0, 4, 0, 0] } : {}) }]),
      ],
      ekor: penutup ? [{ table: { widths: lebarKolom, body: [penutup] }, layout: kotak }] : [],
    }
  }

  const prota = (): Badan => {
    const penuh = (text: string): TableCell[] => [{ text, colSpan: 4, font: 'GeistTebal', fillColor: LATAR }, '', '', '']
    const minggu = { 1: jumlahMinggu(r.kalender[1]), 2: jumlahMinggu(r.kalender[2]) }
    return {
      isi: [{ ...tabel(['No.', 'Topik', 'TP', 'JP'], ([1, 2] as const).flatMap((s): TableCell[][] => [
        penuh(`Semester ${s}`),
        ...r.baris.flatMap((b, i) => (b.semester === s ? [[String(i + 1), judulTopik(b, r.cabang), nomorTujuan(i + 1, b.tujuan.length), angka(b.jp)]] : [])),
        [{ text: `Jumlah semester ${s}`, colSpan: 3, font: 'GeistTebal' }, '', '', { text: String(totalJp(r.baris, s)), alignment: 'right', font: 'GeistTebal' }],
      ]), [20, '*', 82, 24]), layout: rapat, margin: [0, 12, 0, 0] }],
      ekor: [
        { margin: [0, 8, 0, 0], text: [tebal(`Jumlah setahun: ${totalJp(r.baris)} jam pelajaran (JP).`), ` Tersedia ${minggu[1]} minggu efektif di semester 1 dan ${minggu[2]} di semester 2, masing-masing ${r.seminggu} JP seminggu.`] },
        { text: 'Bunyi setiap tujuan pembelajaran (TP) ada di ATP dengan nomor yang sama.', style: 'kecil', margin: [0, 4, 0, 0] },
      ],
    }
  }

  const promes = (): Badan => {
    const minggu = r.kalender[semester]
    const isi = r.baris.flatMap((b, i) => (b.semester === semester ? [{ ...b, no: i + 1 }] : []))
    const bagi = bagiMinggu(isi, minggu, r.seminggu)
    const sel = (nilai: number, i: number, tebalkan = false): TableCell => ({ text: nilai ? String(nilai) : '', alignment: 'center', ...(tebalkan ? { font: 'GeistTebal' } : {}), ...(minggu[i] ? {} : { fillColor: '#dedede' }) })
    const kepala = (text: string, lain: object = {}): TableCell => ({ text, font: 'GeistTebal', fillColor: LATAR, ...lain })
    const kosong = Array.from({ length: MINGGU_SEBULAN - 1 }, (): TableCell => '')
    return {
      isi: [{ margin: [0, 12, 0, 0], fontSize: 8, table: {
        headerRows: 2, keepWithHeaderRows: 1, dontBreakRows: true, widths: [14, '*', 20, ...minggu.map(() => 11)],
        body: [
          [kepala('No.', { rowSpan: 2 }), kepala('Topik', { rowSpan: 2 }), kepala('JP', { rowSpan: 2, alignment: 'right' }), ...BULAN[semester].flatMap((b): TableCell[] => [kepala(b, { colSpan: MINGGU_SEBULAN, alignment: 'center' }), ...kosong])],
          ['', '', '', ...minggu.map((_, i) => kepala(String((i % MINGGU_SEBULAN) + 1), { alignment: 'center' }))],
          ...isi.map((b, n): TableCell[] => [String(b.no), { text: [judulTopik(b, r.cabang), { text: `  TP ${nomorTujuan(b.no, b.tujuan.length)}`, color: ABU, fontSize: 7 }] }, angka(b.jp), ...bagi.isi[n]!.sel.map((x, i) => sel(x, i))]),
          ...(bagi.sisa ? [['', 'Cadangan', angka(bagi.sisa), ...bagi.cadangan.map((x, i) => sel(x, i))]] : []),
          ['', tebal('Jumlah') as TableCell, { text: String(totalJp(isi) + bagi.sisa), alignment: 'right', font: 'GeistTebal' }, ...minggu.map((m, i) => sel(m ? bagi.isi.reduce((n, b) => n + b.sel[i]!, bagi.cadangan[i]!) : 0, i, true))],
        ],
      }, layout: { ...kotak, paddingLeft: (i: number) => (i < 3 ? 4 : 1.5), paddingRight: (i: number) => (i < 3 ? 4 : 1.5), paddingTop: () => 4, paddingBottom: () => 4 } }],
      ekor: [{ style: 'kecil', margin: [0, 6, 0, 0], text: `${jumlahMinggu(minggu)} minggu efektif, ${r.seminggu} jam pelajaran (JP) seminggu. Kolom abu-abu bukan minggu efektif. Bunyi setiap tujuan pembelajaran (TP) ada di ATP dengan nomor yang sama.` },
      ...(bagi.kurang ? [{ margin: [0, 4, 0, 0], text: tebal(`${bagi.kurang} jam pelajaran belum mendapat minggu.`) } as Content] : [])],
    }
  }

  const badan = { atp, prota, promes }[kode]()
  const sumber: Content = { margin: [0, 12, 0, 0], style: 'kecil', stack: [
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: ruang, y2: 0, lineWidth: 0.5, lineColor: GARIS }], margin: [0, 0, 0, 5] },
    ...(r.naskah.length ? [`Acuan: ${r.naskah.join('; ')}.`] : []),
    `Topik, tujuan, dan jamnya dari peta kurikulum Pusat Modul, susunan SIGRAK${r.disesuaikan ? ', disesuaikan oleh guru' : ''}.`,
  ] }
  return {
    info: { title: `${f.nama} ${judul}`, author: d.guru || 'Pusat Modul', subject: r.nama, creator: 'Pusat Modul' },
    language: 'id',
    pageSize: { width: w * MM, height: h * MM },
    pageMargins: [PINGGIR.kiri, tidur ? 18 * MM : PINGGIR.atas, PINGGIR.kanan, tidur ? 16 * MM : PINGGIR.bawah],
    ...GAYA,
    header: (hal) => (hal === 1 ? null : { columns: [{ width: '*', text: f.panjang }, { width: 'auto', text: judul }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, (tidur ? 9 : 12) * MM, PINGGIR.kanan, 0] }),
    footer: (hal, jumlah) => ({ columns: [{ width: '*', text: d.sekolah || 'Pusat Modul' }, { width: 'auto', text: `Halaman ${hal} dari ${jumlah}` }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, 5 * MM, PINGGIR.kanan, 0] }),
    pageBreakBefore: (simpul, q) => !!simpul.headlineLevel && !simpul.pageBreak && q.getFollowingNodesOnPage().filter((x) => !x.headlineLevel).length === 0,
    content: [
      { text: f.panjang, font: 'GeistTebal', fontSize: 20, lineHeight: 1.1 },
      tidur
        ? tabelIdentitas([
            [['Sekolah', d.sekolah || TITIK], ['Mata pelajaran', mapel], ['Kelas', `${r.kelas}, Fase ${fase}`]],
            [['Penyusun', d.guru || TITIK], ['Tahun', d.tahun || TITIK], ['Semester', String(semester)]],
          ], [52, '*', 74, '*', 50, 60])
        : tabelIdentitas([
            [['Sekolah', d.sekolah || TITIK], ['Kelas', `${kelas}, Fase ${fase}`]],
            [['Mata pelajaran', mapel], ['Tahun', d.tahun || TITIK]],
            [['Penyusun', d.guru || TITIK], ['Jenjang', r.jenjang.map((j) => JENJANG[j]).join('/')]],
          ]),
      ...badan.isi,
      { unbreakable: true, stack: [...badan.ekor, tandaTangan(d, r.jenjang, sebutanGuru(r.mapel, r.kelas, d), kode === 'atp' ? 52 : 40), sumber] },
    ],
  }
}
