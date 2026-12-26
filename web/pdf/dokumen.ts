import type { Content, ContentTable, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces'
import { DIMENSI, JENJANG, LEVEL, MAPEL, PRINSIP, TAHAP } from '../../skema/daftar.ts'
import type { Jenjang } from '../../skema/daftar.ts'
import { FORMAT, KERTAS } from '../../skema/format.ts'
import type { Bagian, KodeFormat, KodeKertas } from '../../skema/format.ts'
import { sebutanGuru } from '../../skema/pengajar.ts'
import type { Peran } from '../../skema/pengajar.ts'
import type { IsiModul } from '../../skema/modul.ts'
import { barisStrategi, gambarUntuk, namaBahan } from '../../skema/susun.ts'

export type Identitas = Partial<Record<'sekolah' | 'tahun' | 'semester' | 'guru' | 'nipGuru' | 'kepala' | 'nipKepala' | 'tempat', string>> & { peran?: Peran }
export type BahanPdf = { id: string; versi: string; status: string; isi: IsiModul; acuan: { judul: string }[]; /** Memuat perubahan guru. */ disesuaikan?: boolean }
/** Gambar yang sudah diubah menjadi data URL PNG atau JPEG, menurut nama berkasnya. */
export type GambarPdf = Record<string, string>

export const MM = 72 / 25.4
export const HITAM = '#0a0a0a', ABU = '#525252', GARIS = '#bdbdbd', LATAR = '#f5f5f5'
export const PINGGIR = { kiri: 25 * MM, atas: 24 * MM, kanan: 18 * MM, bawah: 20 * MM }

const garis = { hLineWidth: () => 0.5, vLineWidth: () => 0, hLineColor: () => GARIS, paddingLeft: (i: number) => (i === 0 ? 0 : 8), paddingRight: () => 8, paddingTop: () => 5, paddingBottom: () => 5 }
/** Tabel berkepala: kepala diulang di halaman berikutnya dan barisnya tidak terpotong. */
export const kotak = { hLineWidth: () => 0.5, vLineWidth: () => 0.5, hLineColor: () => GARIS, vLineColor: () => GARIS, paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 5, paddingBottom: () => 5 }

export const tebal = (text: string): Content => ({ text, font: 'GeistTebal' })
export const tabel = (kepala: string[], baris: TableCell[][], widths: (string | number)[]): ContentTable => ({
  table: { headerRows: 1, keepWithHeaderRows: 1, dontBreakRows: true, widths, body: [kepala.map((k) => ({ text: k, font: 'GeistTebal', fillColor: LATAR })), ...baris] },
  layout: kotak, margin: [0, 4, 0, 6],
})
const pasangan = (baris: [string, string][]): ContentTable => ({
  table: { widths: [118, '*'], dontBreakRows: true, body: baris.map(([a, b]) => [tebal(a) as TableCell, b]) },
  layout: garis, margin: [0, 2, 0, 6],
})
const butir = (isi: string[]): Content => ({ ul: isi.map((t) => ({ text: t, margin: [0, 0, 0, 2] })), margin: [0, 0, 0, 4] })
const sub = (text: string): Content => ({ text, style: 'sub', headlineLevel: 3 })
export const alinea = (text: string): Content => ({ text, margin: [0, 0, 0, 4] })

/** Teks bebas dari modul: baris bernomor menjadi daftar, baris menjorok tetap menjorok. */
export function teksBebas(teks: string): Content[] {
  const hasil: Content[] = []
  let daftar: { mulai: number; isi: string[] } | undefined
  const tutup = () => {
    if (daftar) hasil.push({ ol: daftar.isi.map((t) => ({ text: t, margin: [0, 0, 0, 3] })), start: daftar.mulai, margin: [0, 0, 0, 4] })
    daftar = undefined
  }
  for (const b of teks.split('\n')) {
    const nomor = /^(\d+)\. (.+)$/.exec(b)
    if (nomor && (!daftar || Number(nomor[1]) === daftar.mulai + daftar.isi.length)) {
      daftar ??= { mulai: Number(nomor[1]), isi: [] }
      daftar.isi.push(nomor[2]!)
      continue
    }
    tutup()
    if (!b.trim()) continue
    const jorok = b.length - b.trimStart().length
    hasil.push({ text: b.trim(), margin: [jorok * 6, 0, 0, jorok || b.endsWith(':') ? 2 : 4] })
  }
  tutup()
  return hasil
}

/** Huruf dan gaya yang sama untuk semua dokumen. */
export const GAYA = {
  defaultStyle: { font: 'Geist', fontSize: 10, lineHeight: 1.25, color: HITAM },
  styles: {
    kelompok: { font: 'GeistTebal', fontSize: 13, margin: [0, 16, 0, 4] },
    bagian: { font: 'GeistTebal', fontSize: 11, margin: [0, 8, 0, 3] },
    lampiran: { font: 'GeistTebal', fontSize: 15, lineHeight: 1.15, margin: [0, 2, 0, 8] },
    sub: { font: 'GeistTebal', margin: [0, 4, 0, 2] },
    kecil: { fontSize: 8.5, color: ABU },
  },
} satisfies Partial<TDocumentDefinitions>

export const TITIK = '.'.repeat(24)
type Butir = [label: string, isi: string]
/** Kotak identitas di awal dokumen: beberapa pasang label dan isi di setiap baris. */
export const tabelIdentitas = (baris: Butir[][], widths: (string | number)[] = [74, '*', 62, 104]): Content => ({
  table: { widths, body: baris.map((b) => b.flatMap(([label, isi]): TableCell[] => [{ text: label, color: ABU }, { text: isi, font: 'GeistTebal' }])) },
  layout: { hLineWidth: (i, n) => (i === 0 || i === n.table.body.length ? 1 : 0), vLineWidth: () => 0, hLineColor: () => HITAM, paddingLeft: () => 0, paddingRight: () => 8, paddingTop: (i) => (i === 0 ? 7 : 2), paddingBottom: (i, n) => (i === n.table.body.length - 1 ? 7 : 2) }, margin: [0, 12, 0, 0],
})

const pengesah = (ruang: number, atas: string, peran: string, nama?: string, nip?: string): Content => ({ stack: [
  atas || ' ', peran, { text: nama || '.'.repeat(36), font: nama ? 'GeistTebal' : 'Geist', margin: [0, ruang, 0, 0] }, ...(nip ? [`NIP ${nip}`] : []),
] })
export function tandaTangan(d: Identitas, jenjang: Jenjang[], guru: string, ruang = 52): Content {
  const madrasah = jenjang.some((j) => j === 'mi' || j === 'mts'), sekolah = jenjang.some((j) => j === 'sd' || j === 'smp')
  const kepala = madrasah && sekolah ? 'Kepala sekolah/madrasah' : madrasah ? 'Kepala madrasah' : 'Kepala sekolah'
  return { margin: [0, 24, 0, 0], columns: [pengesah(ruang, 'Mengetahui,', kepala, d.kepala, d.nipKepala), pengesah(ruang, d.tempat ?? '', guru, d.guru, d.nipGuru)], columnGap: 24 }
}

/** Baris nama, kelas, dan tanggal untuk diisi murid. */
export const barisIsian = (): Content => ({ table: { widths: ['auto', '*', 'auto', 60, 'auto', 80], body: [['Nama', '', 'Kelas', '', 'Tanggal', ''].map((x) => ({ text: x, border: [false, false, false, !x] }))] }, layout: { hLineWidth: () => 0.5, vLineWidth: () => 0, hLineColor: () => ABU, paddingLeft: (i) => (i % 2 ? 0 : i ? 12 : 0), paddingRight: () => 4, paddingTop: () => 2, paddingBottom: () => 1 }, margin: [0, 2, 0, 12] })

export function susunPdf(m: BahanPdf, kode: KodeFormat, d: Identitas, kertas: KodeKertas, gambar: GambarPdf): TDocumentDefinitions {
  const { isi } = m
  const f = FORMAT[kode]
  const { lebar, tinggi } = KERTAS[kertas]
  const ruang = lebar * MM - PINGGIR.kiri - PINGGIR.kanan
  const { perencanaan: p, evaluasi: e, strategi: s } = isi

  const foto = (g: IsiModul['gambar'][number], w: number, h: number): Content[] =>
    gambar[g.berkas] ? [{ unbreakable: true, margin: [0, 6, 0, 6], stack: [{ image: gambar[g.berkas]!, fit: [w, h] }, { text: `${g.sumber}, ${g.lisensi}`, style: 'kecil', margin: [0, 3, 0, 0] }] }] : [{ text: `Gambar: ${g.alt}`, style: 'kecil', margin: [0, 4, 0, 6] }]

  /** Judul bagian dan isinya. undefined kalau modul tidak punya bagian itu. */
  const bagian = (b: Bagian): [string, Content[]] | undefined => {
    switch (b) {
      case 'capaian': return ['Capaian pembelajaran', [alinea(p.capaian)]]
      case 'tujuan': return ['Tujuan pembelajaran', [p.tujuan.length > 1 ? { ol: p.tujuan.map((t) => ({ text: t.teks, margin: [0, 0, 0, 2] })), margin: [0, 0, 0, 4] } : alinea(p.tujuan[0]!.teks)]]
      case 'kesiapan': return ['Kesiapan murid', [sub('Yang sudah dikuasai'), butir(p.prasyarat), sub('Asesmen awal'), butir(p.asesmenAwal)]]
      case 'dimensi': return ['Dimensi profil lulusan', [alinea(`${p.dimensi.map((x) => DIMENSI[x]).join(', ')}.`)]]
      case 'kbc': return p.topikKbc ? ['Topik Kurikulum Berbasis Cinta', [alinea(p.topikKbc)]] : undefined
      case 'strategi': return s && ['Strategi dan konteks', [pasangan(barisStrategi(s))]]
      case 'materi': return p.karakteristikMateri || p.lintasDisiplin || p.miskonsepsi ? ['Materi', [
        ...(p.karakteristikMateri ? [alinea(p.karakteristikMateri)] : []),
        ...(p.lintasDisiplin ? [sub('Lintas disiplin'), alinea(p.lintasDisiplin)] : []),
        ...(p.miskonsepsi ? [tabel(['Kekeliruan yang sering muncul', 'Yang benar'], p.miskonsepsi.map((x) => [x.keliru, x.luruskan]), ['*', '*'])] : []),
      ]] : undefined
      case 'alat': return ['Alat dan bahan', [butir(p.alatBahan)]]
      case 'kerangka': return ['Kerangka pembelajaran', [pasangan([['Praktik pedagogis', p.praktikPedagogis], ['Kemitraan', p.kemitraan], ['Lingkungan belajar', p.lingkungan], ['Teknologi', p.teknologi]])]]
      case 'langkah':
      case 'langkah-lengkap': return ['Langkah pembelajaran', isi.pelaksanaan.flatMap((t, i): Content[] => [
        sub(`Pertemuan ${i + 1}: ${t.judul}`),
        tabel(['Tahap', 'Waktu', 'Kegiatan'], t.langkah.map((l) => [
          { stack: [tebal(TAHAP[l.tahap]), ...(b === 'langkah-lengkap' && l.prinsip ? [{ text: l.prinsip.map((x) => PRINSIP[x]).join(', '), style: 'kecil' }] : [])] },
          `${l.menit} menit`,
          { stack: [l.kegiatan,
            ...(b === 'langkah-lengkap' && l.dibantu ? [{ text: [tebal('Perlu bantuan: '), l.dibantu], margin: [0, 4, 0, 0] } as Content] : []),
            ...(b === 'langkah-lengkap' && l.menantang ? [{ text: [tebal('Siap lebih: '), l.menantang], margin: [0, 4, 0, 0] } as Content] : [])] },
        ]), [88, 48, '*']),
      ])]
      case 'penilaian': {
        const level = e.soal.some((x) => x.level), skor = e.soal.some((x) => x.skor)
        return ['Penilaian', [
          sub('Selama pembelajaran'), butir(e.formatif), sub('Soal'),
          tabel(['No.', 'Soal', ...(level ? ['Level'] : []), ...(skor ? ['Skor'] : [])],
            e.soal.map((x, i) => [String(i + 1), x.pertanyaan, ...(level ? [x.level ? LEVEL[x.level] : ''] : []), ...(skor ? [x.skor ? String(x.skor) : ''] : [])]),
            [22, '*', ...(level ? [82] : []), ...(skor ? [28] : [])]),
          ...(e.ketuntasan ? [sub('Mengolah nilai'), alinea(e.ketuntasan)] : []),
        ]]
      }
      case 'rubrik': return ['Rubrik', [tabel(['Kriteria', 'Perlu bantuan', 'Cukup', 'Mahir'], e.rubrik.map((r) => [tebal(r.kriteria) as TableCell, r.perluBantuan, r.cukup, r.mahir]), [90, '*', '*', '*'])]]
      case 'tindak-lanjut': return ['Tindak lanjut', [sub('Remedial'), butir(e.remedial), sub('Pengayaan'), butir(e.pengayaan)]]
      case 'refleksi': return ['Refleksi', [sub('Untuk guru'), butir(e.refleksiGuru), sub('Untuk murid'), butir(e.refleksiMurid)]]
      default: return undefined
    }
  }

  const huruf = (i: number) => String.fromCharCode(65 + i)
  const badan: Content[] = f.kelompok.flatMap((k, i): Content[] => {
    const ada = k.bagian.map(bagian).filter((x) => x !== undefined)
    if (!k.judul) return ada.flatMap(([judul, isinya], n): Content[] => [{ text: `${huruf(n)}. ${judul}`, style: 'kelompok', headlineLevel: 1 }, ...isinya])
    return [
      { text: `${huruf(i)}. ${k.judul}`, style: 'kelompok', headlineLevel: 1 },
      ...ada.flatMap(([judul, isinya]): Content[] => [...(ada.length > 1 || judul.toLowerCase() !== k.judul.toLowerCase() ? [{ text: judul, style: 'bagian', headlineLevel: 2 } as Content] : []), ...isinya]),
    ]
  })

  const komik = (b: IsiModul['bahanAjar'][number]): Content => {
    const w = (ruang - 12) / 2
    const sel = b.panel!.map((x, i): TableCell => ({ stack: [
      ...gambarUntuk(isi, b.judul, i + 1).flatMap((g) => (gambar[g.berkas] ? [{ image: gambar[g.berkas]!, width: w - 16, margin: [0, 0, 0, 6] } as Content] : [])),
      { text: `${i + 1}. ${x.adegan}`, color: ABU, fontSize: 9, margin: [0, 0, 0, 5] },
      ...x.dialog.map((y): Content => ({ text: [tebal(`${y.siapa}: `), y.kata], margin: [0, 0, 0, 3] })),
    ] }))
    if (sel.length % 2) sel.push('')
    return { table: { widths: ['*', '*'], dontBreakRows: true, body: Array.from({ length: sel.length / 2 }, (_, i) => sel.slice(i * 2, i * 2 + 2)) }, layout: { ...kotak, hLineWidth: () => 1, vLineWidth: () => 1, hLineColor: () => HITAM, vLineColor: () => HITAM, paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 8, paddingBottom: () => 6 }, margin: [0, 6, 0, 6] }
  }
  const lampiran: Content[] = !(f.lampiran as readonly Bagian[]).includes('bahan') ? [] : isi.bahanAjar.flatMap((b, i): Content[] => {
    const lembar = b.jenis === 'lkpd' || b.jenis === 'lkpd-digital'
    const sebelum = isi.bahanAjar[i - 1]
    // Lembar murid dan komik difotokopi sendiri, jadi selalu mulai di halaman baru.
    const baru = i === 0 || lembar || b.jenis === 'komik' || ['lkpd', 'lkpd-digital', 'komik'].includes(sebelum!.jenis)
    return [
      { stack: [{ text: `Lampiran ${i + 1}`, style: 'kecil' }, { text: namaBahan(b), style: 'lampiran' }], headlineLevel: 2, ...(baru ? { pageBreak: 'before' as const } : { margin: [0, 16, 0, 0] }) },
      ...(lembar ? [barisIsian()] : []),
      ...teksBebas(b.isi),
      ...(b.panel ? [komik(b)] : []),
      // Kolom yang punya sel kosong diisi murid, jadi dilebarkan.
      ...(b.tabel ? [tabel(b.tabel.kepala, b.tabel.baris, b.tabel.kepala.map((_, n) => (b.tabel!.kepala.length > 3 || b.tabel!.baris.some((r) => !r[n]) ? '*' : 'auto')))] : []),
      ...gambarUntuk(isi, b.judul).flatMap((g) => foto(g, ruang, 68 * MM)),
      ...(b.jenis === 'lkpd' ? [{ unbreakable: true, margin: [0, 8, 0, 0], stack: [{ text: 'Ruang kerja', style: 'kecil', margin: [0, 0, 0, 3] }, { canvas: [{ type: 'rect', x: 0, y: 0, w: ruang, h: 75 * MM, lineWidth: 0.5, lineColor: GARIS }] }] } as Content] : []),
    ]
  })
  const lepas: Content[] = lampiran.length && gambarUntuk(isi).length ? [{ text: 'Gambar pendukung', style: 'lampiran', headlineLevel: 2, pageBreak: 'before' }, ...gambarUntuk(isi).flatMap((g) => foto(g, ruang, 68 * MM))] : []
  const kunci: Content[] = !(f.lampiran as readonly Bagian[]).includes('kunci') ? [] : [
    { stack: [{ text: 'Untuk guru', style: 'kecil' }, { text: 'Kunci jawaban', style: 'lampiran' }], headlineLevel: 2, pageBreak: 'before' },
    tabel(['No.', 'Kunci soal'], e.soal.map((x, i) => [String(i + 1), x.kunci]), [22, '*']),
    ...isi.bahanAjar.flatMap((b): Content[] => (b.kunci ? [sub(namaBahan(b)), ...teksBebas(b.kunci)] : [])),
  ]

  const peringatan = m.status === 'terbit' ? (m.disesuaikan ? 'Sebagian isinya disesuaikan guru.' : undefined) : m.status === 'contoh' ? 'Contoh. Belum ditinjau guru.' : m.status === 'arsip' ? 'Arsip. Modul ini tidak dipakai lagi.' : 'Perlu ditinjau ulang karena acuannya berubah.'
  // Tanda tangan dibawa bersama bagian terakhir, supaya tidak sendirian di halaman baru.
  const mulai = [2, 3].map((n) => badan.findLastIndex((x) => typeof x === 'object' && 'headlineLevel' in x && x.headlineLevel! <= n))
    .find((i) => i > 0 && badan.slice(i).every((x) => typeof x === 'object' && !('table' in x)))
  const ekor = mulai ? badan.splice(mulai) : []
  // Tanpa lampiran, sumber ikut tanda tangan supaya tidak sendirian di halaman terakhir.
  const adaLampiran = lampiran.length + lepas.length + kunci.length > 0
  const sumber: Content = { unbreakable: true, margin: [0, 18, 0, 0], style: 'kecil', stack: [
    { canvas: [{ type: 'line', x1: 0, y1: 0, x2: ruang, y2: 0, lineWidth: 0.5, lineColor: GARIS }], margin: [0, 0, 0, 5] },
    `Acuan: ${m.acuan.map((a) => a.judul).join('; ')}.`, `Sumber: ${isi.sumber.map((x) => x.replace(/\.+$/, '')).join('; ')}.`, `Pusat Modul, ${m.id}, versi ${m.versi}${m.disesuaikan ? ', disesuaikan oleh guru' : ''}. Lisensi ${isi.lisensi}.`,
  ] }
  const ttd: Content = { unbreakable: true, stack: [...ekor.map((x) => ({ ...(x as object), headlineLevel: undefined }) as Content), tandaTangan(d, isi.jenjang, sebutanGuru(isi.mapel, isi.kelas, d)), ...(adaLampiran ? [] : [sumber])] }
  const kelas = `Kelas ${isi.kelas}, Fase ${isi.fase}`

  return {
    info: { title: `${f.nama} ${isi.judul} kelas ${isi.kelas}`, author: d.guru || 'Pusat Modul', subject: MAPEL[isi.mapel], creator: 'Pusat Modul' },
    language: 'id',
    pageSize: { width: lebar * MM, height: tinggi * MM },
    pageMargins: [PINGGIR.kiri, PINGGIR.atas, PINGGIR.kanan, PINGGIR.bawah],
    ...GAYA,
    header: (hal) => (hal === 1 ? null : { columns: [{ width: '*', text: `${f.nama}: ${isi.judul}` }, { width: 'auto', text: `${MAPEL[isi.mapel]}, kelas ${isi.kelas}` }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, 12 * MM, PINGGIR.kanan, 0] }),
    footer: (hal, jumlah) => ({ columns: [{ width: '*', text: d.sekolah || `Pusat Modul, ${m.id}, versi ${m.versi}` }, { width: 'auto', text: `Halaman ${hal} dari ${jumlah}` }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, 6 * MM, PINGGIR.kanan, 0] }),
    // Judul tidak boleh tertinggal sendirian di kaki halaman.
    pageBreakBefore: (simpul, q) => !!simpul.headlineLevel && !simpul.pageBreak && q.getFollowingNodesOnPage().filter((x) => !x.headlineLevel).length === 0,
    content: [
      { text: f.panjang, color: ABU, fontSize: 11 },
      { text: isi.judul, font: 'GeistTebal', fontSize: 20, lineHeight: 1.1, margin: [0, 2, 0, 0] },
      ...(peringatan ? [{ text: peringatan, margin: [0, 6, 0, 0] } as Content] : []),
      tabelIdentitas([
        [['Sekolah', d.sekolah || TITIK], ['Kelas', kelas]],
        [['Mata pelajaran', MAPEL[isi.mapel]], ['Semester', d.semester || '......']],
        [['Penyusun', d.guru || TITIK], ['Tahun', d.tahun || TITIK]],
        [['Alokasi waktu', `${isi.alokasi.pertemuan} pertemuan x ${isi.alokasi.menitPerPertemuan} menit`], ['Jenjang', isi.jenjang.map((j) => JENJANG[j]).join('/')]],
      ]),
      ...badan,
      ttd,
      ...lampiran, ...lepas, ...kunci,
      ...(adaLampiran ? [sumber] : []),
    ],
  }
}
