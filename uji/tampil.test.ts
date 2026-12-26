import { expect, it } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { bahanDisebut, soalDisebut } from '../skema/tampil.ts'

const { modul } = bacaIsi('isi')
const isi = (id: string) => modul.find((m) => m.meta.id === id)!.versi[0]!.isi

it('menemukan nomor soal, termasuk rentang dan huruf', () => {
  const m = isi('mat-b-4-luas-volume')
  expect(soalDisebut(m, 'Murid menjawab soal nomor 1.')).toEqual([1])
  expect(soalDisebut(m, 'Murid mengerjakan soal nomor 2 sampai 4.')).toEqual([2, 3, 4])
  expect(soalDisebut(m, 'Murid mengerjakan soal nomor 1, 3, dan 4a.')).toEqual([1, 3, 4])
  expect(soalDisebut(m, 'Murid memilih tiga dari enam soal di LKPD 1.')).toEqual([])
  expect(soalDisebut(m, 'Murid menjawab soal nomor 99.')).toEqual([])
})

it('membedakan LKPD 1 dan LKPD 10, dan mengenali satu-satunya materi', () => {
  const m = isi('mat-b-4-luas-volume')
  expect(bahanDisebut(m, 'Kelompok mengerjakan LKPD 1.').map((i) => m.bahanAjar[i]!.judul)).toEqual(['LKPD 1: Berapa petak?'])
  expect(bahanDisebut(m, 'Kelompok mengerjakan LKPD 10.')).toEqual([])
  expect(bahanDisebut(m, 'Murid melihat gambar di materi.').map((i) => m.bahanAjar[i]!.jenis)).toEqual(['materi'])
})

it('setiap LKPD bernomor di kegiatan membuka bahannya', () => {
  for (const { meta, versi } of modul) for (const { isi } of versi) for (const p of isi.pelaksanaan) for (const l of p.langkah)
    for (const [nama] of l.kegiatan.matchAll(/LKPD \d+/g))
      expect(bahanDisebut(isi, l.kegiatan).some((i) => isi.bahanAjar[i]!.judul.startsWith(nama)), `${meta.id}: ${nama}`).toBe(true)
})
