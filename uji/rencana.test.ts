import { describe, expect, it } from 'vitest'
import { bacaIsi } from '../skrip/isi.ts'
import { pdfRencana } from '../skrip/lihat-pdf.ts'
import { idPeta } from '../skema/peta.ts'
import { bagiMinggu, cabangTerpisah, jadiSusunan, jpSeminggu, jumlahMinggu, kalenderAwal, pindahTopik, susunRencana, totalJp } from '../skema/rencana.ts'
import { sebutanGuru, tahunPelajaran } from '../skema/pengajar.ts'
import type { KodeRencana } from '../skema/rencana.ts'

const isi = bacaIsi('isi')
const semua = isi.peta.flatMap((p) => [...new Set(p.topik.map((t) => t.kelas))].map((kelas) => ({ id: idPeta(p.kode, kelas), kelas, kode: p.kode, topik: p.topik.filter((t) => t.kelas === kelas) })))
const mtk4 = semua.find((p) => p.id === 'mtk-4')!.topik

it('menentukan pengajar dari mata pelajaran, kelas, dan tahun pelajaran', () => {
  expect(tahunPelajaran(undefined, new Date(2026, 11, 26))).toBe(2026)
  expect(tahunPelajaran(undefined, new Date(2027, 5, 30))).toBe(2026)
  expect(tahunPelajaran(undefined, new Date(2027, 6, 1))).toBe(2027)
  expect(sebutanGuru('mat', 4)).toBe('Guru kelas 4')
  expect(sebutanGuru('mat', 7, { peran: 'kelas' })).toBe('Guru mata pelajaran')
  expect([sebutanGuru('pjok', 4), sebutanGuru('agama', 1), sebutanGuru('fikih', 5)]).toEqual(Array(3).fill('Guru mata pelajaran'))
  expect(sebutanGuru('bing', 3, { tahun: '2026/2027' })).toBe('Guru mata pelajaran')
  expect(sebutanGuru('bing', 3, { tahun: '2027/2028' })).toBe('Guru kelas 3')
  expect(sebutanGuru('mat', 4, { peran: 'mapel' })).toBe('Guru mata pelajaran')
})

describe('susunan', () => {
  it('memindahkan topik, dan melewati batas semester lebih dulu', () => {
    const b = susunRencana(mtk4), terakhir1 = b.filter((x) => x.semester === 1).at(-1)!
    const pindah = pindahTopik(b, terakhir1.kode, 1)
    expect(pindah.map((x) => x.kode)).toEqual(b.map((x) => x.kode))
    expect(pindah.find((x) => x.kode === terakhir1.kode)!.semester).toBe(2)
    expect(pindahTopik(pindah, terakhir1.kode, -1)).toEqual(b)
    expect(pindahTopik(b, b[0]!.kode, 1).map((x) => x.kode).slice(0, 2)).toEqual([b[1]!.kode, b[0]!.kode])
    expect(pindahTopik(b, b[0]!.kode, -1)).toEqual(b)
    expect(pindahTopik(b, b.at(-1)!.kode, 1)).toEqual(b)
  })
  it('tetap utuh saat topik di peta bertambah atau hilang', () => {
    const simpan = jadiSusunan(susunRencana(mtk4)).filter((s) => s.kode !== mtk4[0]!.kode)
    const b = susunRencana(mtk4, [...simpan, { kode: 'MTK-K4-HILANG', semester: 1, jp: 9 }])
    expect(b.map((x) => x.kode).sort()).toEqual(mtk4.map((t) => t.kode).sort())
  })
})

describe('minggu', () => {
  it('membagi jam dari depan tanpa memakai minggu yang tidak efektif', () => {
    const h = bagiMinggu([{ kode: 'a', jp: 7 }, { kode: 'b', jp: 4 }], [false, true, true, true], 5)
    expect(h).toEqual({ isi: [{ kode: 'a', sel: [0, 5, 2, 0] }, { kode: 'b', sel: [0, 0, 3, 1] }], cadangan: [0, 0, 0, 4], sisa: 4, kurang: 0 })
    expect(bagiMinggu([{ kode: 'a', jp: 7 }], [true, false], 5)).toMatchObject({ sisa: 0, kurang: 2 })
  })
  it('memuat jam semua mata pelajaran dengan minggu awal', () => {
    for (const k of [4, 6]) expect([jumlahMinggu(kalenderAwal(k)[1]), jumlahMinggu(kalenderAwal(k)[2])]).toEqual([18, k === 6 ? 14 : 18])
    for (const p of semua) {
      const jam = isi.struktur.find((s) => s.jam[p.kode]?.[p.kelas])?.jam[p.kode]![p.kelas] ?? null
      const terpisah = cabangTerpisah(p.topik, jam)
      for (const c of terpisah.length ? terpisah : [undefined]) {
        const t = p.topik.filter((x) => !c || x.cabang === c), b = susunRencana(t), n = jpSeminggu(t, p.kelas)
        for (const s of [1, 2] as const) expect(bagiMinggu(b.filter((x) => x.semester === s), kalenderAwal(p.kelas)[s], n), `${p.id} ${c} ${s}`).toMatchObject({ kurang: 0, sisa: 0 })
        expect(totalJp(b)).toBe(jam ?? totalJp(b))
      }
    }
  })
})

it('membuat PDF rencana untuk contoh setiap bentuk mata pelajaran', async () => {
  for (const [id, cabang] of [['mtk-4'], ['bin-9'], ['big-1'], ['sb-2'], ['sb-8', 'Seni Tari'], ['pai-6'], ['ktb-3']] as [string, string?][])
    for (const kode of ['atp', 'prota', 'promes'] as KodeRencana[]) {
      const teks = (await pdfRencana(isi, id, kode, 'a4', 1, cabang)).toString('latin1')
      const halaman = [...teks.matchAll(/\/MediaBox \[0 0 ([\d.]+) ([\d.]+)\]/g)]
      expect(halaman.length, `${kode} ${id}`).toBeGreaterThan(0)
      if (kode !== 'atp') expect(halaman.length, `${kode} ${id}`).toBeLessThanOrEqual(2)
      expect(Number(halaman[0]![1]) > Number(halaman[0]![2])).toBe(kode === 'promes')
    }
}, 60_000)
