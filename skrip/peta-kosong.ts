/** Topik yang belum punya modul. Pakai: npm run peta:kosong -- [kelas] [kode mata pelajaran], misalnya 4 MTK */
import { bacaIsi } from './isi.ts'

const [kelas, kode] = process.argv.slice(2)
const { peta, modul } = bacaIsi('isi')
const terisi = new Set(modul.filter((m) => m.meta.status !== 'arsip').flatMap((m) => m.meta.topik))
let jumlah = 0
for (const p of peta) {
  if (kode && p.kode !== kode.toUpperCase()) continue
  for (const t of p.topik) {
    if (terisi.has(t.kode) || (kelas && t.kelas !== Number(kelas))) continue
    jumlah++
    console.log(`${t.kode}  ${p.mapel} kelas ${t.kelas}, semester ${t.semester}: ${t.judul}`)
  }
}
console.log(`${jumlah} topik belum punya modul.`)
