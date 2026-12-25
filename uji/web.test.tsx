// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { Cetak } from '../web/halaman/Cetak.tsx'
import { Katalog } from '../web/halaman/Katalog.tsx'
import { Modul } from '../web/halaman/Modul.tsx'
import { Riset } from '../web/halaman/Riset.tsx'
import { DaftarUjian, Ujian } from '../web/halaman/Ujian.tsx'

const { modul, riset, ujian } = bacaIsi('isi')
const ringkas = (m: (typeof modul)[number]) => {
  const { isi, versi } = m.versi[0]!
  return { ...isi, id: m.meta.id, status: m.meta.status, versi, pertemuan: isi.alokasi.pertemuan, diperbarui: '2026-12-25', mode: isi.strategi?.mode.pilihan ?? null, pendekatan: isi.strategi?.pendekatan ?? [], daerah: isi.strategi?.konteksLokal?.kabupaten ?? null }
}
let balas: (url: string) => Response
beforeEach(() => {
  balas = (url) => {
    if (url.includes('/riset')) return Response.json({ riset: riset.map((r) => ({ ...r, modul: [] })) })
    if (url.endsWith('/ujian')) return Response.json({ ujian: ujian.map(({ soal, ...u }) => ({ ...u, jumlahSoal: soal.length })) })
    if (url.includes('/ujian/')) return Response.json(ujian[0])
    const m = modul.find((x) => url.includes(x.meta.id))
    if (!m) return Response.json({ modul: modul.map(ringkas), jumlah: modul.length, halaman: 1, perHalaman: 24 })
    const catatan = m.meta.perubahan[0]!
    if (url.endsWith('/versi')) return Response.json({ versi: m.meta.perubahan })
    return Response.json({ ...ringkas(m), ...catatan, versiTerbaru: '1.0.0', acuan: [], isi: m.versi[0]!.isi })
  }
  vi.stubGlobal('fetch', async (url: string) => balas(url))
})
afterEach(() => (cleanup(), vi.unstubAllGlobals()))

const buka = (alamat: string) =>
  render(<MemoryRouter initialEntries={[alamat]}><Routes><Route path="/" element={<Katalog />} /><Route path="/riset" element={<Riset />} /><Route path="/ujian" element={<DaftarUjian />} /><Route path="/ujian/:id" element={<Ujian />} /><Route path="/modul/:id" element={<Modul />} /><Route path="/modul/:id/versi/:versi/cetak/:format" element={<Cetak />} /></Routes></MemoryRouter>)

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

describe('cetak', () => {
  const alamat = (id: string, format: string) => `/modul/${id}/versi/1.0.0/cetak/${format}`
  const kertas = async (format: string) => (await screen.findByRole('article', { name: `Pratinjau ${format}` })).textContent!

  it('memberi isi yang berbeda untuk tiap format', async () => {
    buka(alamat('mat-b-4-pecahan-senilai', 'rpp'))
    const rpp = await kertas('RPP')
    for (const wajib of ['Tujuan pembelajaran', 'Langkah pembelajaran', 'Penilaian', 'Belum ditinjau guru']) expect(rpp).toContain(wajib)
    expect(rpp).not.toContain('Kerangka pembelajaran')
    expect(rpp).not.toContain('LKPD 1: Kertas lipat')
    fireEvent.click(screen.getByRole('radio', { name: 'RPM' }))
    const rpm = await kertas('RPM')
    expect(rpm).toContain('Kerangka pembelajaran')
    expect(rpm.indexOf('Mengetahui')).toBeLessThan(rpm.indexOf('Lampiran: LKPD 1: Kertas lipat'))
    expect(rpm).not.toContain('Untuk guru')
    expect(rpm.indexOf('Kunci jawaban, untuk guru')).toBeGreaterThan(rpm.indexOf('Lampiran:'))
    expect(rpp).not.toContain('Kunci jawaban')
    fireEvent.click(screen.getByRole('radio', { name: 'Modul ajar' }))
    expect(await kertas('Modul ajar')).toContain('Untuk guru')
  })
  it('menampilkan topik KBC hanya untuk modul madrasah', async () => {
    buka(alamat('fikih-d-7-wudu', 'rpp'))
    expect(await kertas('RPP')).toContain('Kurikulum Berbasis Cinta')
  })
  it('memasukkan identitas dan menyimpannya di perangkat', async () => {
    buka(alamat('ipa-d-7-suhu', 'rpm'))
    fireEvent.change(await screen.findByLabelText('Nama sekolah'), { target: { value: 'SMP Uji Coba' } })
    expect(await kertas('RPM')).toContain('SMP Uji Coba')
    cleanup()
    buka(alamat('ipa-d-7-suhu', 'rpm'))
    expect(await kertas('RPM')).toContain('SMP Uji Coba')
    localStorage.clear()
  })
  it('mencetak gambar diam tanpa tombol animasi', async () => {
    buka(alamat('informatika-d-7-pola-tenun', 'rpm'))
    await kertas('RPM')
    expect(screen.getByRole('img', { name: /Tujuh kode baris/ }).getAttribute('src')).toBe('/bahan/gerak-kode-baris.svg')
    expect(screen.queryByRole('button', { name: /animasi/ })).toBeNull()
  })
  it('menolak format yang tidak dikenal', async () => {
    buka(alamat('ipa-d-7-suhu', 'constructor'))
    await screen.findByText(/Dokumen tidak ditemukan/)
  })
})
