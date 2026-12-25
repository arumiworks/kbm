// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { tanpaKunci } from '../skema/modul.ts'
import { bacaIsi } from '../skrip/isi.ts'
import { Katalog } from '../web/halaman/Katalog.tsx'
import { Modul } from '../web/halaman/Modul.tsx'

const { modul } = bacaIsi('isi')
const ringkas = (m: (typeof modul)[number]) => {
  const { isi, versi } = m.versi[0]!
  return { ...isi, id: m.meta.id, status: m.meta.status, versi, pertemuan: isi.alokasi.pertemuan, diperbarui: '2026-12-25' }
}
let balas: (url: string) => Response
beforeEach(() => {
  balas = (url) => {
    const m = modul.find((x) => url.includes(x.meta.id))
    if (!m) return Response.json({ modul: modul.map(ringkas), jumlah: 3, halaman: 1, perHalaman: 24 })
    const catatan = m.meta.perubahan[0]!
    if (url.endsWith('/versi')) return Response.json({ versi: m.meta.perubahan })
    return Response.json({ ...ringkas(m), ...catatan, versiTerbaru: '1.0.0', acuan: [], isi: tanpaKunci(m.versi[0]!.isi) })
  }
  vi.stubGlobal('fetch', async (url: string) => balas(url))
})
afterEach(() => (cleanup(), vi.unstubAllGlobals()))

const buka = (alamat: string) =>
  render(<MemoryRouter initialEntries={[alamat]}><Routes><Route path="/" element={<Katalog />} /><Route path="/modul/:id" element={<Modul />} /></Routes></MemoryRouter>)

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
