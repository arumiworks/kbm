import type { Content, TableCell, TDocumentDefinitions } from 'pdfmake/interfaces'
import { MAPEL, faseDariKelas } from '../../skema/daftar.ts'
import { KERTAS } from '../../skema/format.ts'
import type { KodeKertas } from '../../skema/format.ts'
import { BENTUK_SOAL, CETAK_UJIAN, JENIS_UJIAN, STATUS_UJIAN, untukSoal } from '../../skema/ujian.ts'
import type { KodeCetakUjian, TempatJawab, Ujian } from '../../skema/ujian.ts'
import { GARIS, GAYA, LATAR, MM, PINGGIR, TITIK, alinea, barisIsian, kotak, tabel, tabelIdentitas, tebal } from './dokumen.ts'
import type { GambarPdf, Identitas } from './dokumen.ts'

type Soal = Ujian['soal'][number]
type Kelompok = { bentuk: Soal['bentuk']; soal: { s: Soal; no: number }[] }

/** Soal yang bentuknya sama dan berurutan menjadi satu bagian. Nomornya tidak berubah, jadi cocok dengan halaman web dan kuncinya. */
function kelompokkan(soal: Soal[]): Kelompok[] {
  const hasil: Kelompok[] = []
  soal.forEach((s, i) => {
    if (hasil.at(-1)?.bentuk !== s.bentuk) hasil.push({ bentuk: s.bentuk, soal: [] })
    hasil.at(-1)!.soal.push({ s, no: i + 1 })
  })
  return hasil
}

/** Soal dengan tujuan dan bentuk yang sama menjadi satu baris kisi-kisi. */
function kisi(soal: Soal[]): Kelompok['soal'][] {
  const baris = new Map<string, Kelompok['soal']>()
  soal.forEach((s, i) => {
    const k = `${s.tujuan}|${s.bentuk}`
    baris.set(k, [...(baris.get(k) ?? []), { s, no: i + 1 }])
  })
  return [...baris.values()]
}

const polos = { hLineWidth: () => 0, vLineWidth: () => 0, paddingLeft: () => 0, paddingRight: () => 8, paddingTop: () => 1, paddingBottom: () => 1 }
const garisTulis = (banyak: number): Content => ({
  table: { widths: ['*'], heights: 22, body: Array.from({ length: banyak }, () => ['']) }, margin: [0, 0, 0, 4],
  layout: { hLineWidth: (i) => (i ? 0.5 : 0), vLineWidth: () => 0, hLineColor: () => GARIS, paddingTop: () => 0, paddingBottom: () => 0 },
})
/** Soal bernilai besar butuh jawaban lebih panjang. */
const banyakGaris = (s: Soal) => (s.bentuk === 'uraian' ? Math.min(10, Math.max(4, Math.ceil(s.skor) + 2)) : 1)

function pilihan(s: Extract<Soal, { bentuk: 'pilihan-ganda' }>): Content {
  const isi = Object.entries(s.pilihan).map(([k, v]) => `${k}. ${v}`)
  const pendek = isi.every((x) => x.length <= 32)
  if (!pendek) return { stack: isi.map((x) => ({ text: x, margin: [0, 0, 0, 2] })) }
  // Dibaca ke bawah: A dan B di kolom kiri, C dan D di kanan.
  const tinggi = Math.ceil(isi.length / 2)
  return { table: { widths: ['*', '*'], body: Array.from({ length: tinggi }, (_, i): TableCell[] => [isi[i]!, isi[i + tinggi] ?? '']) }, layout: polos }
}

export function susunUjianPdf(u: Ujian, jenis: KodeCetakUjian, jawab: TempatJawab, d: Identitas, kertas: KodeKertas, gambar: GambarPdf = {}): TDocumentDefinitions {
  const f = CETAK_UJIAN[jenis]
  const { lebar, tinggi } = KERTAS[kertas]
  const ruang = lebar * MM - PINGGIR.kiri - PINGGIR.kanan
  const skor = u.soal.reduce((n, s) => n + s.skor, 0)
  const kelompok = kelompokkan(u.soal)
  const ruangJawab = (s: Soal): Content => (s.bentuk === 'uraian' && s.jawab === 'gambar'
    ? { canvas: [{ type: 'rect', x: 0, y: 0, w: ruang - 32, h: 62 * MM, lineWidth: 0.5, lineColor: GARIS }], margin: [0, 2, 0, 4] } : garisTulis(banyakGaris(s)))
  const huruf = (i: number) => String.fromCharCode(65 + i)
  /** Judul bagian dan isi pertamanya selalu di halaman yang sama. */
  const bagian = (k: Kelompok, i: number, perintah: string | undefined, isi: Content[]): Content[] => [
    { unbreakable: true, stack: [{ text: `${huruf(i)}. ${BENTUK_SOAL[k.bentuk]}`, style: 'kelompok' }, ...(perintah ? [alinea(perintah)] : []), isi[0]!] }, ...isi.slice(1),
  ]
  /** Nomor di kolom sendiri, supaya pilihan dan garis jawaban sejajar dengan soalnya. */
  const bernomor = (no: number, isi: Content[]): Content => ({
    table: { widths: [24, '*'], dontBreakRows: true, body: [[`${no}.`, { stack: isi }]] }, layout: { ...polos, paddingRight: () => 0 }, margin: [0, 0, 0, 8],
  })

  const PERINTAH = {
    'pilihan-ganda': jawab === 'lembar' ? 'Lingkari huruf di depan jawaban yang benar.' : 'Pilih satu jawaban yang benar.',
    isian: 'Isi dengan jawaban singkat.',
    uraian: 'Jawab dengan langkah atau alasannya.',
  }
  const rujukan = (no: number): Content[] => u.rujukan.filter((r) => r.dari === no).map((r) => ({ stack: [
    { text: untukSoal(r), style: 'kecil', margin: [0, 6, 0, 1] },
    { text: r.judul, style: 'bagian', margin: [0, 0, 0, 4] },
    // Bait puisi dan paragraf dipisah baris kosong di isinya.
    ...(r.isi?.split('\n\n').map((t): Content => ({ text: t, margin: [0, 0, 0, 6] })) ?? []),
    ...(r.tabel ? [tabel(r.tabel.kepala, r.tabel.baris, r.tabel.kepala.map(() => 'auto'))] : []),
    ...(r.gambar ? [gambar[r.gambar.berkas] ? { image: gambar[r.gambar.berkas]!, fit: [ruang, 62 * MM], margin: [0, 2, 0, 4] } as Content : /* Keterangan gambarnya bisa memuat jawaban. */ { text: 'Gambarnya belum termuat. Muat ulang halaman sebelum mencetak.', style: 'kecil' } as Content] : []),
  ], margin: [0, 0, 0, 8] }))
  /** Rujukan selalu sehalaman dengan soal pertamanya. */
  const berujukan = (no: number, isi: Content, awal: boolean): Content => {
    const r = rujukan(no)
    return r.length ? { stack: [...r, isi], ...(awal ? {} : { unbreakable: true }) } : isi
  }
  const soal = () => kelompok.flatMap((k, i) => bagian(k, i, PERINTAH[k.bentuk], k.soal.map(({ s, no }, n) => berujukan(no, bernomor(no, [
    { text: [s.pertanyaan, { text: ` (skor\u00a0${s.skor})`, style: 'kecil' }], margin: [0, 0, 0, 4] },
    ...(s.bentuk === 'pilihan-ganda' ? [pilihan(s)] : jawab === 'lembar' ? [ruangJawab(s)] : []),
  ]), n === 0))))

  const jawaban = () => kelompok.flatMap((k, i): Content[] => {
    if (k.bentuk !== 'pilihan-ganda') return bagian(k, i, undefined, k.soal.map(({ s, no }) => bernomor(no, [ruangJawab(s)])))
    const opsi = [...new Set(k.soal.flatMap(({ s }) => (s.bentuk === 'pilihan-ganda' ? Object.keys(s.pilihan) : [])))].sort()
    const kepala: TableCell[] = [{ text: 'No.', font: 'GeistTebal', fillColor: LATAR }, { text: 'Jawaban', colSpan: opsi.length, font: 'GeistTebal', fillColor: LATAR, alignment: 'center' }, ...opsi.slice(1).map(() => '')]
    return bagian(k, i, 'Beri tanda silang pada satu huruf di setiap nomor.', [{ margin: [0, 4, 0, 6], layout: kotak, table: { headerRows: 1, dontBreakRows: true, widths: [28, ...opsi.map(() => 36)], body: [kepala, ...k.soal.map(({ s, no }) => [String(no), ...opsi.map((o): TableCell => ({ text: s.bentuk === 'pilihan-ganda' && o in s.pilihan ? o : '', alignment: 'center' }))])] } }])
  })

  const kunci = (): Content[] => [
    { text: 'A. Kunci dan pedoman skor', style: 'kelompok', headlineLevel: 1 },
    tabel(['No.', 'Kunci', 'Skor'], u.soal.map((s, i): TableCell[] => [
      String(i + 1),
      s.bentuk === 'pilihan-ganda' ? `${s.kunci}. ${s.pilihan[s.kunci]}` : s.bentuk === 'isian' ? s.kunci : { stack: [{ text: s.kunci, margin: [0, 0, 0, 4] }, { ul: s.pedomanSkor }] },
      { text: String(s.skor), alignment: 'right' },
    ]), [22, '*', 30]),
    { text: [tebal('Nilai'), ` = skor yang diperoleh : ${skor} x 100`], margin: [0, 2, 0, 0] },
    { text: 'B. Kisi-kisi', style: 'kelompok', headlineLevel: 1 },
    tabel(['Tujuan yang diukur', 'Bentuk', 'Nomor', 'Skor'], kisi(u.soal).map((x): TableCell[] => [
      x[0]!.s.tujuan, BENTUK_SOAL[x[0]!.s.bentuk], x.map(({ no }) => no).join(', '), { text: String(x.reduce((n, { s }) => n + s.skor, 0)), alignment: 'right' },
    ]), ['*', 82, 60, 30]),
  ]

  const murid = jenis !== 'kunci'
  const kelas = `Kelas ${u.kelas}, Fase ${faseDariKelas(u.kelas)}`
  const status = u.status === 'siap' ? '' : ` ${STATUS_UJIAN[u.status]}.`
  return {
    info: { title: `${f.nama} ${u.judul} kelas ${u.kelas}`, author: d.guru || 'Pusat Modul', subject: MAPEL[u.mapel], creator: 'Pusat Modul' },
    language: 'id',
    pageSize: { width: lebar * MM, height: tinggi * MM },
    pageMargins: [PINGGIR.kiri, 20 * MM, PINGGIR.kanan, PINGGIR.bawah],
    ...GAYA,
    // Soal dibaca murid, jadi hurufnya lebih besar daripada dokumen guru.
    defaultStyle: { ...GAYA.defaultStyle, fontSize: murid ? 11.5 : 10 },
    header: (hal) => (hal === 1 ? null : { columns: [{ width: '*', text: `${f.nama}: ${u.judul}` }, { width: 'auto', text: `${MAPEL[u.mapel]}, kelas ${u.kelas}` }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, 10 * MM, PINGGIR.kanan, 0] }),
    footer: (hal, jumlah) => ({ columns: [{ width: '*', text: `Pusat Modul, ${u.id}.${status}` }, { width: 'auto', text: `Halaman ${hal} dari ${jumlah}` }], columnGap: 16, style: 'kecil', margin: [PINGGIR.kiri, 6 * MM, PINGGIR.kanan, 0] }),
    pageBreakBefore: (simpul, q) => !!simpul.headlineLevel && !simpul.pageBreak && q.getFollowingNodesOnPage().filter((x) => !x.headlineLevel).length === 0,
    content: [
      { text: [d.sekolah, jenis === 'soal' ? JENIS_UJIAN[u.jenis] : f.nama].filter(Boolean).join(', '), fontSize: 11 },
      { text: u.judul, font: 'GeistTebal', fontSize: 18, lineHeight: 1.1, margin: [0, 2, 0, murid ? 10 : 0] },
      ...(murid ? [barisIsian()] : []),
      ...(jenis === 'jawaban' ? [] : [tabelIdentitas([
        [['Mata pelajaran', MAPEL[u.mapel]], ['Waktu', `${u.menit} menit`]],
        [['Kelas', kelas], ['Skor', `${skor}`]],
        ...(murid ? [] : [[['Penyusun', d.guru || TITIK], ['Tahun', d.tahun || TITIK]] as [string, string][]]),
      ], [86, '*', 50, 90])]),
      ...(jenis === 'soal' && jawab === 'terpisah' ? [{ text: 'Tulis semua jawaban di lembar jawaban.', margin: [0, 10, 0, 0] } as Content] : []),
      ...{ soal, jawaban, kunci }[jenis](),
      ...(murid ? [] : [{ margin: [0, 18, 0, 0], style: 'kecil', stack: [{ canvas: [{ type: 'line', x1: 0, y1: 0, x2: ruang, y2: 0, lineWidth: 0.5, lineColor: GARIS }], margin: [0, 0, 0, 5] }, ...(u.modul.length ? [`Diambil dari modul ${u.modul.join(', ')}.`] : []), 'Lembar ini untuk guru. Jangan dibagikan bersama soalnya.'] } as Content]),
    ],
  }
}
