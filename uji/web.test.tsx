// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { Cetak } from '../web/halaman/Cetak.tsx'
import { Katalog } from '../web/halaman/Katalog.tsx'
import { Modul } from '../web/halaman/Modul.tsx'
import { DaftarPeta, Peta } from '../web/halaman/Peta.tsx'
import { DaftarSpeaking, Speaking } from '../web/halaman/Speaking.tsx'
import { Rencana } from '../web/halaman/Rencana.tsx'
import { Tampil } from '../web/halaman/Tampil.tsx'
import { CetakUjian } from '../web/halaman/CetakUjian.tsx'
import { Riset } from '../web/halaman/Riset.tsx'
import { DaftarUjian, Ujian } from '../web/halaman/Ujian.tsx'
import { buatPdf } from '../web/pdf/buat.ts'

vi.mock('../web/pdf/buat.ts', () => ({ buatPdf: vi.fn(), siapkanGambar: async () => ({}) }))

const { modul, riset, ujian, speaking, peta, capaian } = bacaIsi('isi')
const ringkas = (m: (typeof modul)[number]) => {
  const { isi, versi } = m.versi[0]!
  return { ...isi, id: m.meta.id, status: m.meta.status, versi, pertemuan: isi.alokasi.pertemuan, diperbarui: '2026-12-25', mode: isi.strategi?.mode.pilihan ?? null, pendekatan: isi.strategi?.pendekatan ?? [], daerah: isi.strategi?.konteksLokal?.kabupaten ?? null, inti: m.meta.inti ?? null, varian: m.meta.varian?.nama ?? null }
}
const mtk = peta.find((p) => p.kode === 'MTK' && p.jenjang.includes('sd'))!
const mat4 = { ...mtk, id: 'mtk-4', kelas: 4, topik: mtk.topik.filter((t) => t.kelas === 4) }
let dengarBalas: () => Response
let balas: (url: string) => Response
beforeEach(() => {
  balas = (url) => {
    if (url.endsWith('/peta')) return Response.json({ peta: [{ ...mat4, jumlah: 6, terisi: 1, terbit: 0 }] })
    if (url.endsWith('/fase')) return Response.json({ fase: 'B', kelas: [3, 4].map((k) => ({ id: `mtk-${k}`, kelas: k, topik: mtk.topik.filter((t) => t.kelas === k) })) })
    if (url.includes('/peta/')) return Response.json({ ...mat4, jumlah: 6, jamResmi: 180, naskah: ['Naskah uji'], capaian: capaian.find((c) => c.kode === 'MTK')!.capaian.filter((c) => c.fase === 'B'), topik: mat4.topik.map((t, i) => ({ ...t, modul: i === 1 ? [{ id: 'mat-b-4-pecahan-senilai', judul: 'Pecahan senilai', status: 'contoh' }] : [] })) })
    if (url.includes('/riset')) return Response.json({ riset: riset.map((r) => ({ ...r, modul: [] })) })
    if (url.endsWith('/ujian')) return Response.json({ ujian: ujian.map(({ soal, rujukan: _, ...u }) => ({ ...u, jumlahSoal: soal.length })) })
    if (url.endsWith('/speaking')) return Response.json({ speaking: speaking.map((x) => ({ ...x, jumlahBaca: x.baca.length, jumlahJawab: x.jawab.length })) })
    if (url.endsWith('/dengar')) return dengarBalas()
    if (url.includes('/speaking/')) return Response.json(speaking.find((x) => url.endsWith(x.id)))
    if (url.includes('/ujian/')) return Response.json(ujian.find((u) => url.endsWith(u.id)))
    const m = modul.find((x) => url.includes(x.meta.id))
    if (!m) return Response.json({ modul: modul.map(ringkas), jumlah: modul.length, halaman: 1, perHalaman: 24 })
    const catatan = m.meta.perubahan[0]!
    if (url.endsWith('/versi')) return Response.json({ versi: m.meta.perubahan })
    return Response.json({ ...ringkas(m), ...catatan, versiTerbaru: '1.0.0', acuan: [], topik: [], pilihan: m.meta.inti ? modul.filter((x) => x.meta.inti === m.meta.inti).map((x) => ({ id: x.meta.id, judul: x.versi[0]!.isi.judul, ...x.meta.varian!, pertemuan: 5, status: x.meta.status })) : [], isi: m.versi[0]!.isi })
  }
  vi.stubGlobal('fetch', async (url: string) => balas(url))
  localStorage.clear()
})
afterEach(() => (cleanup(), vi.unstubAllGlobals()))

const buka = (alamat: string) =>
  render(<MemoryRouter initialEntries={[alamat]}><Routes><Route path="/" element={<Katalog />} /><Route path="/riset" element={<Riset />} /><Route path="/peta" element={<DaftarPeta />} /><Route path="/peta/:id" element={<Peta />} /><Route path="/peta/:id/rencana/:jenis" element={<Rencana />} /><Route path="/speaking" element={<DaftarSpeaking />} /><Route path="/speaking/:id" element={<Speaking />} /><Route path="/ujian" element={<DaftarUjian />} /><Route path="/ujian/:id" element={<Ujian />} /><Route path="/ujian/:id/cetak/:jenis" element={<CetakUjian />} /><Route path="/modul/:id" element={<Modul />} /><Route path="/modul/:id/versi/:versi/tampil" element={<Tampil />} /><Route path="/modul/:id/versi/:versi/cetak/:format" element={<Cetak />} /></Routes></MemoryRouter>)

it('menampilkan katalog dengan tautan ke modul', async () => {
  buka('/')
  const tautan = await screen.findByRole('link', { name: /Pecahan senilai/ })
  expect(tautan.getAttribute('href')).toBe('/modul/mat-b-4-pecahan-senilai')
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
})

it('menjelaskan saat katalog kosong dan saat gagal', async () => {
  balas = () => Response.json({ modul: [], jumlah: 0, halaman: 1, perHalaman: 24 })
  buka('/?kelas=9')
  await screen.findByText('Belum ada modul yang cocok')
  cleanup()
  balas = () => Response.json({ pesan: 'Data belum bisa dimuat. Coba lagi sebentar lagi.' }, { status: 500 })
  buka('/')
  await screen.findByRole('button', { name: 'Coba lagi' })
})

it.each(modul.map((m) => m.meta.id))('membuka semua tab %s dengan papan ketik', async (id) => {
  buka(`/modul/${id}`)
  expect((await screen.findByRole('tab', { name: 'Perencanaan' })).getAttribute('aria-selected')).toBe('true')
  screen.getByText('Tujuan pembelajaran')
  const pindah = () => fireEvent.keyDown(screen.getByRole('tab', { selected: true }), { key: 'ArrowRight' })
  pindah(); screen.getByText(/Pertemuan 1/)
  pindah(); screen.getByText('Rubrik')
  pindah(); expect(screen.getByRole('tab', { selected: true }).textContent).toBe('Bahan ajar')
})

describe('pilihan pendekatan dan ruang guru', () => {
  const ID = 'mat-b-4-bangun-datar'
  it('menawarkan pendekatan lain dengan inti yang sama', async () => {
    buka(`/modul/${ID}`)
    const kini = await screen.findByRole('link', { name: /^Budaya lokal/ })
    expect(kini.getAttribute('aria-current')).toBe('page')
    expect(screen.getByRole('link', { name: /^Permainan/ }).getAttribute('href')).toBe(`/modul/${ID}-permainan`)
    cleanup()
    buka('/modul/ipa-d-7-suhu')
    await screen.findByText('Tujuan pembelajaran')
    expect(screen.queryByText('Pilih pendekatan')).toBeNull()
  })
  it('menyimpan perubahan guru di perangkat, memakainya lagi, dan menghapusnya setelah ditanya', async () => {
    buka(`/modul/${ID}`)
    fireEvent.click(await screen.findByRole('button', { name: 'Sesuaikan untuk kelasku' }))
    expect(screen.queryByRole('textbox', { name: 'Tujuan pembelajaran' })).toBeNull()
    fireEvent.change(screen.getByRole('textbox', { name: 'Kabupaten atau kota' }), { target: { value: 'Kabupaten Sumba Timur' } })
    fireEvent.change(screen.getByRole('textbox', { name: 'Alat dan bahan' }), { target: { value: 'Kardus bekas\n\nTali' } })
    screen.getByText(/^2 bagian kamu ubah/)
    fireEvent.click(screen.getByRole('button', { name: 'Selesai mengubah' }))
    cleanup()
    buka(`/modul/${ID}`)
    await screen.findByText(/Kabupaten Sumba Timur/)
    screen.getByText('Kardus bekas')
    fireEvent.click(screen.getByRole('button', { name: 'Hapus semua perubahanku' }))
    screen.getByText('Kardus bekas')
    fireEvent.click(screen.getByRole('button', { name: 'Ya, hapus 2 perubahan' }))
    expect(screen.queryByText('Kardus bekas')).toBeNull()
    expect(localStorage.length).toBe(0)
  })
  it('mengingatkan kalau jumlah menit berubah dan perubahan ada di versi lain', async () => {
    localStorage.setItem(`sesuaikan:${ID}@0.9.0`, '{"perencanaan.kemitraan":"Lama"}')
    buka(`/modul/${ID}`)
    expect((await screen.findByRole('link', { name: 'Buka perubahanmu' })).getAttribute('href')).toBe(`/modul/${ID}/versi/0.9.0`)
    fireEvent.click(screen.getByRole('button', { name: 'Sesuaikan untuk kelasku' }))
    fireEvent.click(screen.getByRole('tab', { name: 'Pelaksanaan' }))
    fireEvent.change(screen.getAllByRole('textbox', { name: 'Menit' })[0]!, { target: { value: '15' } })
    screen.getByText('Jumlahnya 75 menit, sedangkan satu pertemuan 70 menit.')
  })
  it('mencetak perubahan guru, dan bisa kembali ke aslinya', async () => {
    vi.mocked(buatPdf).mockResolvedValue(new Blob())
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:uji', revokeObjectURL: () => undefined }))
    localStorage.setItem(`sesuaikan:${ID}@1.0.0`, JSON.stringify({ 'perencanaan.kemitraan': 'Undang penenun Sumba.', 'perencanaan.tujuan': 'Diganti' }))
    buka(`/modul/${ID}/versi/1.0.0/cetak/rpm`)
    const terakhir = () => JSON.stringify(vi.mocked(buatPdf).mock.lastCall?.[0] ?? null)
    await waitFor(() => expect(terakhir()).toContain('Undang penenun Sumba.'), { timeout: 2000 })
    expect(terakhir()).toContain('disesuaikan oleh guru')
    expect(terakhir()).not.toContain('Diganti')
    fireEvent.click(screen.getByRole('radio', { name: 'Asli' }))
    await waitFor(() => expect(terakhir()).not.toContain('Undang penenun Sumba.'), { timeout: 2000 })
  })
})

it('menampilkan kunci, strategi, dan komik di modul lengkap', async () => {
  buka('/modul/informatika-d-7-pola-tenun')
  await screen.findByText(/Tenun ikat Troso/)
  screen.getByText('Papan interaktif (IFP)')
  fireEvent.click(screen.getByRole('tab', { name: 'Evaluasi' }))
  screen.getByText(/200 kotak hitam/)
  fireEvent.click(screen.getByRole('tab', { name: 'Bahan ajar' }))
  screen.getByText(/ketupatnya jatuh/)
  const gambar = screen.getByRole('img', { name: /Tujuh kode baris/ })
  expect(gambar.getAttribute('src')).toBe('/bahan/gerak-kode-baris.svg')
  fireEvent.click(screen.getByRole('button', { name: 'Putar animasi' }))
  expect(gambar.getAttribute('src')).toBe('/bahan/gerak-kode-baris-gerak.svg')
  fireEvent.click(screen.getByRole('button', { name: 'Hentikan animasi' }))
  expect(gambar.getAttribute('src')).toBe('/bahan/gerak-kode-baris.svg')
})

it('menampilkan peta kurikulum dan menyalin perintah untuk topik kosong', async () => {
  const writeText = vi.fn(async () => {})
  vi.stubGlobal('navigator', { ...navigator, clipboard: { writeText } })
  buka('/peta?jenjang=mi')
  expect((await screen.findByRole('link', { name: 'Matematika kelas 4: 1 dari 6 topik punya modul' })).getAttribute('href')).toBe('/peta/mtk-4')
  cleanup()
  buka('/peta/mtk-4')
  expect((await screen.findByRole('link', { name: 'Pecahan senilai' })).getAttribute('href')).toBe('/modul/mat-b-4-pecahan-senilai')
  screen.getByText(/180 jam pelajaran setahun, sama dengan struktur kurikulum resmi/)
  screen.getByText('Baca teks CP Fase B')
  expect(screen.getAllByText('CP: Bilangan').length).toBeGreaterThan(0)
  const tombol = screen.getAllByRole('button', { name: /Salin perintah/ })
  expect(tombol).toHaveLength(5)
  fireEvent.click(tombol[0]!)
  await screen.findByText('Perintah disalin')
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining('SIGRAK-SD-2026-R1-MTK-K4-01'))
})

it('menampilkan peta untuk guru kelas dan guru mapel SD', async () => {
  const lain = (id: string, nama: string, mapel: string, kelas = 4) => ({ ...mat4, id, kode: id.split('-')[0]!.toUpperCase(), nama, mapel, kelas, jumlah: 5, terisi: 0, terbit: 0 })
  balas = () => Response.json({ peta: [{ ...mat4, jumlah: 6, terisi: 1, terbit: 0 }, lain('mtk-3', 'Matematika', 'mat', 3), lain('pjok-4', 'PJOK', 'pjok')] })
  buka('/peta?jenjang=sd&sebagai=kelas&kelas=4')
  expect((await screen.findByRole('link', { name: 'Promes Matematika kelas 4' })).getAttribute('href')).toBe('/peta/mtk-4/rencana/promes')
  expect(screen.queryByText('PJOK')).toBeNull()
  expect(screen.queryByText('Kelas 3')).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: 'Guru mapel' }))
  await screen.findByRole('link', { name: /^PJOK kelas 4/ })
  expect(screen.queryByRole('link', { name: /^Matematika/ })).toBeNull()
  fireEvent.click(screen.getByRole('radio', { name: 'SMP' }))
  expect(screen.queryByText('Mengajar sebagai')).toBeNull()
})

it('menampilkan artikel riset beserta batasnya', async () => {
  buka('/riset')
  const judul = await screen.findByRole('link', { name: /Etnomatematika pada Kain Tenun Troso/ })
  expect(judul.getAttribute('href')).toBe('https://doi.org/10.24114/jfi.v7i1.71990')
  expect(screen.getAllByText('Batasnya')).toHaveLength(riset.length)
})

it('menampilkan paket ujian beserta kunci dan pedoman skor', async () => {
  buka('/ujian')
  expect((await screen.findByRole('link', { name: /Ulangan pecahan senilai/ })).getAttribute('href')).toBe('/ujian/mat-b-4-ulangan-pecahan')
  cleanup()
  buka('/ujian/mat-b-4-ulangan-pecahan')
  await screen.findByText(/B\. 3\/6/, { selector: '.kunci' })
  screen.getByText(/menyatakan Raka keliru/)
})

it('menaruh bacaan, tabel, dan gambar ujian di atas soalnya tanpa mengubah nomor', async () => {
  buka('/ujian/mat-b-4-akhir-semester-2')
  await screen.findByRole('img', { name: /Enam bangun bernomor/ })
  const kumpulan = screen.getByRole('region', { name: 'Untuk soal nomor 12 sampai 14' })
  expect(kumpulan.querySelector('ol')!.start).toBe(12)
  expect(kumpulan.querySelectorAll('ol.soal > li')).toHaveLength(3)
  screen.getByRole('region', { name: 'Tabel Olahraga kesukaan murid kelas 4' })
  expect(document.querySelectorAll('ol.soal > li')).toHaveLength(25)
})

describe('cetak', () => {
  const alamat = (id: string, format: string) => `/modul/${id}/versi/1.0.0/cetak/${format}`
  const terakhir = () => JSON.stringify(vi.mocked(buatPdf).mock.lastCall?.[0])
  beforeEach(() => {
    URL.createObjectURL = () => 'blob:pdf'
    URL.revokeObjectURL = () => {}
    vi.mocked(buatPdf).mockReset().mockResolvedValue(new Blob(['%PDF']))
  })
  it('menyusun PDF, menyediakan unduhan, dan menyusun ulang saat format berganti', async () => {
    buka(alamat('mat-b-4-pecahan-senilai', 'rpp'))
    await screen.findByText(/PDF siap, kertas A4/)
    const unduh = screen.getByRole('link', { name: 'Unduh PDF' })
    expect(unduh.getAttribute('href')).toBe('blob:pdf')
    expect(unduh.getAttribute('download')).toBe('RPP Pecahan senilai kelas 4.pdf')
    expect(terakhir()).not.toContain('Kerangka pembelajaran')
    fireEvent.click(screen.getByRole('radio', { name: 'RPM' }))
    await waitFor(() => expect(terakhir()).toContain('Kerangka pembelajaran'))
  })
  it('memasukkan identitas dan menyimpannya di perangkat', async () => {
    buka(alamat('ipa-d-7-suhu', 'rpm'))
    fireEvent.change(await screen.findByLabelText('Nama sekolah'), { target: { value: 'SMP Uji Coba' } })
    await waitFor(() => expect(terakhir()).toContain('SMP Uji Coba'))
    cleanup()
    vi.mocked(buatPdf).mockClear()
    buka(alamat('ipa-d-7-suhu', 'rpm'))
    await waitFor(() => expect(terakhir()).toContain('SMP Uji Coba'))
    localStorage.clear()
  })
  it('menawarkan coba lagi saat PDF gagal dibuat', async () => {
    const catat = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.mocked(buatPdf).mockRejectedValueOnce(new Error('putus'))
    buka(alamat('ipa-d-7-suhu', 'rpp'))
    fireEvent.click(await screen.findByRole('button', { name: 'Coba lagi' }))
    await screen.findByText(/PDF siap/)
    catat.mockRestore()
  })
  it('mengunduh Word dari isi yang sama', async () => {
    const unduhan: string[] = [], isi: Blob[] = []
    URL.createObjectURL = (b) => (isi.push(b as Blob), 'blob:berkas')
    const klik = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) { unduhan.push(this.download) })
    buka(alamat('mat-b-4-pecahan-senilai', 'rpp'))
    fireEvent.click(await screen.findByRole('button', { name: 'Unduh Word' }))
    await waitFor(() => expect(unduhan).toEqual(['RPP Pecahan senilai kelas 4.docx']), { timeout: 5000 })
    expect(isi.at(-1)!.type).toContain('wordprocessingml')
    klik.mockRestore()
  })
  it('mencetak lembar soal tanpa kunci, dan kuncinya terpisah', async () => {
    buka('/ujian/mat-b-4-ulangan-pecahan/cetak/soal')
    await waitFor(() => expect(terakhir()).toContain('Lingkari huruf'))
    expect(terakhir()).not.toContain('Raka keliru')
    fireEvent.click(screen.getByRole('radio', { name: 'Di lembar jawaban' }))
    await waitFor(() => expect(terakhir()).toContain('Tulis semua jawaban di lembar jawaban'))
    fireEvent.click(screen.getByRole('radio', { name: 'Kunci dan kisi-kisi' }))
    await waitFor(() => expect(terakhir()).toContain('Raka keliru'))
    expect(screen.queryByText('Tempat menjawab')).toBeNull()
  })
  it('menolak format yang tidak dikenal', async () => {
    buka(alamat('ipa-d-7-suhu', 'constructor'))
    await screen.findByText(/Dokumen tidak ditemukan/)
  })
})

describe('rencana setahun', () => {
  const terakhir = () => JSON.stringify(vi.mocked(buatPdf).mock.lastCall?.[0])
  beforeEach(() => {
    URL.createObjectURL = () => 'blob:pdf'
    URL.revokeObjectURL = () => {}
    vi.mocked(buatPdf).mockReset().mockResolvedValue(new Blob(['%PDF']))
  })
  const [satu, dua] = mat4.topik
  it('menyusun ATP satu fase, lalu Prota dan Promes', async () => {
    buka('/peta/mtk-4/rencana/atp')
    await waitFor(() => expect(terakhir()).toContain('Kelas 3, semester 1'))
    expect(terakhir()).toContain('Kelas 4, semester 2')
    expect(screen.queryByText('Atur minggu efektif')).toBeNull()
    fireEvent.click(screen.getByRole('radio', { name: 'Promes' }))
    await waitFor(() => expect(terakhir()).toContain('18 minggu efektif, 5 jam pelajaran (JP) seminggu'))
    expect(screen.getByRole('link', { name: 'Unduh PDF' }).getAttribute('download')).toBe('Promes Matematika kelas 4 semester 1.pdf')
  })
  it('menyimpan urutan dan jam pilihan guru, lalu mengembalikannya', async () => {
    buka('/peta/mtk-4/rencana/prota')
    fireEvent.click(await screen.findByLabelText(`Turunkan ${satu!.judul}`))
    fireEvent.change(screen.getByLabelText(`Jam pelajaran ${dua!.judul}`), { target: { value: '20' } })
    screen.getByText(/tambah 5 JP supaya sama/)
    await waitFor(() => expect(terakhir()).toContain('disesuaikan oleh guru'))
    expect(terakhir().indexOf(dua!.judul)).toBeLessThan(terakhir().indexOf(satu!.judul))
    cleanup()
    buka('/peta/mtk-4/rencana/prota')
    await screen.findByText(`1. ${dua!.judul}`)
    fireEvent.click(screen.getByRole('button', { name: 'Kembalikan susunan awal' }))
    screen.getByText(`1. ${satu!.judul}`)
    screen.getByText(/180 JP setahun, sama dengan peta/)
    expect(localStorage.length).toBe(0)
  })
  it('mengingatkan saat minggu efektif tidak cukup, dan memakai minggunya di kelas lain', async () => {
    buka('/peta/mtk-4/rencana/promes')
    fireEvent.click(await screen.findByLabelText('Agustus minggu ke-1'))
    expect(screen.getByRole('alert').textContent).toContain('5 JP di semester 1 belum mendapat minggu')
    expect(Object.keys(localStorage)).toEqual(['kalender:biasa'])
    fireEvent.click(screen.getByLabelText('November minggu ke-4'))
    expect(screen.queryByRole('alert')).toBeNull()
  })
  it('menolak dokumen yang tidak dikenal', async () => {
    buka('/peta/mtk-4/rencana/constructor')
    await screen.findByText(/Dokumen tidak ditemukan/)
  })
})

describe('speaking', () => {
  const lepas = vi.fn()
  class PerekamTiruan {
    static isTypeSupported = (t: string) => t.startsWith('audio/webm')
    state = 'inactive'; mimeType = 'audio/webm;codecs=opus'
    ondataavailable?: (e: { data: Blob }) => void; onstop?: () => void
    start() { this.state = 'recording' }
    stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new Blob(['suara']) }); this.onstop?.() }
  }
  const pasang = (izin = async (): Promise<unknown> => ({ getTracks: () => [{ stop: lepas }] })) => {
    vi.stubGlobal('MediaRecorder', PerekamTiruan)
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia: izin } })
    URL.createObjectURL = () => 'blob:uji'
    URL.revokeObjectURL = () => {}
  }
  const rekam = async (kalimat: RegExp) => {
    fireEvent.click(await screen.findByRole('button', { name: kalimat }))
    const henti = await screen.findByRole('button', { name: 'Berhenti' })
    const nyata = Date.now()
    vi.spyOn(Date, 'now').mockReturnValue(nyata + 6000)
    await act(async () => fireEvent.click(henti))
    vi.mocked(Date.now).mockRestore()
  }

  it('menandai kata yang belum terdengar dan menyusun hasil untuk guru', async () => {
    pasang()
    dengarBalas = () => Response.json({ teks: 'Many family here make cloth hand' })
    buka('/speaking/bing-d-7-welcome-to-my-village')
    await rekam(/^Rekam: Many families/)
    await screen.findByText('5 dari 7 kata terdengar.')
    screen.getByText('families, by')
    expect(lepas).toHaveBeenCalled()
    dengarBalas = () => Response.json({ teks: 'I live in a small village' })
    await rekam(/^Rekam: Where do you live/)
    await screen.findByText('live, village')
    fireEvent.change(screen.getByLabelText('Nama atau nomor absen'), { target: { value: 'Absen 7' } })
    screen.getByText(/Murid: Absen 7[^]*Membaca 3: 5 dari 7[^]*I live in a small village/)
  })
  it('menyimpan rekaman untuk dikirim lagi saat jatah habis', async () => {
    pasang()
    dengarBalas = () => Response.json({ pesan: 'Jatah AI gratis hari ini sudah habis.' }, { status: 503 })
    buka('/speaking/bing-c-5-my-school-day')
    await rekam(/^Rekam: I walk to school/)
    await screen.findByText('Jatah AI gratis hari ini sudah habis.')
    dengarBalas = () => Response.json({ teks: 'I walk to school with my friends.' })
    fireEvent.click(screen.getByRole('button', { name: 'Kirim lagi' }))
    await screen.findByText('Semua kata terdengar jelas.', { exact: false })
  })
  it('memberi tahu saat mikrofon ditolak', async () => {
    pasang(async () => { throw new DOMException('tidak', 'NotAllowedError') })
    buka('/speaking')
    fireEvent.click(await screen.findByRole('link', { name: /My school day/ }))
    fireEvent.click(await screen.findByRole('button', { name: /^Rekam: I walk/ }))
    await screen.findByText(/Mikrofon belum diizinkan/)
  })
})

describe('berkas belum tersedia sesaat setelah terbit', () => {
  const skrip = readFileSync('index.html', 'utf8').match(/<script>([^]*?)<\/script>/)![1]!
  const jalankan = (ke: string | null, gaya = 'Geist') => {
    const simpan = new Map(ke ? [['muat-ulang', ke]] : [])
    const pendengar: Record<string, (e: unknown) => void> = {}
    const muat = vi.fn()
    const akar = { textContent: '' }
    const jeda: number[] = []
    new Function('addEventListener', 'sessionStorage', 'location', 'setTimeout', 'document', 'getComputedStyle', skrip)(
      (n: string, f: (e: unknown) => void) => { pendengar[n] = f },
      { getItem: (k: string) => simpan.get(k) ?? null, setItem: (k: string, v: string) => simpan.set(k, v), removeItem: (k: string) => simpan.delete(k) },
      { reload: muat },
      (f: () => void, ms: number) => { jeda.push(ms); f() },
      { getElementById: () => akar, documentElement: {} },
      () => ({ getPropertyValue: () => gaya }),
    )
    return { simpan, pendengar, muat, akar, jeda }
  }
  it('memuat ulang sekali per halaman dengan jeda yang makin panjang', () => {
    const h = jalankan('2')
    h.pendengar.error!({ target: { src: 'https://contoh/assets/index-a.js' } })
    h.pendengar.error!({ target: { href: 'https://contoh/assets/index-a.css' } })
    h.pendengar.load!({})
    expect(h.muat).toHaveBeenCalledTimes(1)
    expect(h.jeda).toContain(6000)
    expect(h.simpan.get('muat-ulang')).toBe('3')
  })
  it('berhenti setelah delapan kali dan mengabaikan gambar yang gagal', () => {
    const h = jalankan('8')
    h.pendengar.error!({ target: { src: 'https://contoh/bahan/satu.svg' } })
    expect(h.akar.textContent).toBe('')
    h.pendengar.error!({ target: { src: 'https://contoh/assets/index-a.js' } })
    expect(h.muat).not.toHaveBeenCalled()
    expect(h.akar.textContent).toMatch(/belum bisa dimuat/)
  })
  it('memuat ulang saat gaya tidak terpasang walau browser tidak melaporkan galat', () => {
    const h = jalankan(null, '')
    h.pendengar.load!({})
    expect(h.muat).toHaveBeenCalledTimes(1)
    expect(h.jeda).toEqual([2000])
    expect(h.simpan.get('muat-ulang')).toBe('1')
  })
  it('menghapus hitungan saat halaman berhasil dimuat', () => {
    const h = jalankan('4')
    h.pendengar.load!({})
    expect(h.simpan.size).toBe(0)
  })
})

describe('tampilan kelas', () => {
  const alamat = (id: string, cari = '') => `/modul/${id}/versi/1.0.0/tampil${cari}`
  const tekan = (nama: string | RegExp) => fireEvent.click(screen.getByRole('button', { name: nama }))

  it('berjalan per langkah dengan tombol dan papan ketik', async () => {
    buka(alamat('mat-b-4-luas-volume', '?pertemuan=2'))
    const p = modul.find((m) => m.meta.id === 'mat-b-4-luas-volume')!.versi[0]!.isi.pelaksanaan[1]!
    await screen.findByRole('heading', { level: 1, name: p.judul })
    tekan('Mulai')
    screen.getByText(p.langkah[0]!.kegiatan)
    fireEvent.keyDown(window, { key: 'PageDown' })
    screen.getByText(p.langkah[1]!.kegiatan)
    fireEvent.keyDown(window, { key: 'ArrowLeft' })
    screen.getByText('Langkah 1 dari 5')
  })

  it('menutup kunci dan teks simakan sampai guru menekannya', async () => {
    buka(alamat('mat-b-4-luas-volume', '?pertemuan=2&langkah=3'))
    const b = modul.find((m) => m.meta.id === 'mat-b-4-luas-volume')!.versi[0]!.isi.bahanAjar.find((x) => x.judul.startsWith('LKPD 1'))!
    fireEvent.click(await screen.findByRole('button', { name: b.judul }))
    expect(document.querySelector('.kunci')).toBeNull()
    tekan('Tampilkan kunci')
    expect(document.querySelector('.kunci')!.textContent).toContain(b.kunci!)
    fireEvent.keyDown(window, { key: 'Escape' })
    screen.getByText('Langkah 3 dari 5')
    cleanup()
    buka(alamat('bindo-b-4-jalan-aman', '?pertemuan=2&langkah=2'))
    fireEvent.click(await screen.findByRole('button', { name: /Teks simakan/ }))
    expect(screen.queryByText(/Rute pertama/)).toBeNull()
    tekan('Tampilkan teks')
    screen.getByText(/Rute pertama/)
  })

  it('menampilkan soal dengan nomor aslinya', async () => {
    buka(alamat('mat-b-4-luas-volume', '?pertemuan=2&langkah=5'))
    fireEvent.click(await screen.findByRole('button', { name: 'Soal nomor 2' }))
    expect(screen.getAllByRole('listitem').map((l) => (l as HTMLLIElement).value)).toEqual([2])
  })

  it('menghitung waktu dan tetap berjalan saat bahan dibuka', async () => {
    buka(alamat('mat-b-4-luas-volume', '?langkah=1'))
    await screen.findByText('10.00')
    vi.useFakeTimers()
    try {
      tekan('Mulai waktu')
      tekan('Semua bahan')
      act(() => void vi.advanceTimersByTime(61_000))
      screen.getByText('8.59')
      act(() => void vi.advanceTimersByTime(539_000))
      screen.getByText('Waktu habis')
      tekan('Tambah 1 menit')
      screen.getByText('1.00')
    } finally { vi.useRealTimers() }
  })

  it('memakai perubahan guru dan tidak memajang catatan bantuan', async () => {
    const m = modul.find((x) => x.versi[0]!.isi.pelaksanaan[0]!.langkah.some((l) => l.dibantu))!
    const n = m.versi[0]!.isi.pelaksanaan[0]!.langkah.findIndex((l) => l.dibantu)
    localStorage.setItem(`sesuaikan:${m.meta.id}@${m.versi[0]!.versi}`, JSON.stringify({ [`pelaksanaan.0.langkah.${n}.kegiatan`]: 'Kegiatan buatanku sendiri.' }))
    buka(alamat(m.meta.id, `?langkah=${n + 1}`))
    await screen.findByText('Kegiatan buatanku sendiri.')
    expect(document.body.textContent).not.toContain(m.versi[0]!.isi.pelaksanaan[0]!.langkah[n]!.dibantu)
  })
})
