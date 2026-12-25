/** Membuat kerangka modul baru. Pakai: npm run modul:baru -- <mapel> <kelas> <topik-singkat> "<penulis>" [kode topik] */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { MAPEL, MAPEL_MADRASAH, faseDariKelas } from '../skema/daftar.ts'
import type { KodeMapel } from '../skema/daftar.ts'
import { bacaIsi } from './isi.ts'

const [mapel, kelasTeks, topik, penulis, kodeTopik] = process.argv.slice(2)
const kelas = Number(kelasTeks)
if (!mapel || !(mapel in MAPEL) || !(kelas >= 1 && kelas <= 9) || !topik || !/^[a-z0-9-]+$/.test(topik) || !penulis) {
  console.error('Pakai: npm run modul:baru -- <mapel> <kelas> <topik-singkat> "<penulis>" [kode topik]\nKode mapel: ' + Object.keys(MAPEL).join(', '))
  process.exit(1)
}
const fase = faseDariKelas(kelas)
const id = `${mapel}-${fase.toLowerCase()}-${kelas}-${topik}`
const folder = `isi/modul/${id}`
if (existsSync(folder)) {
  console.error(`${folder} sudah ada. Pakai npm run modul:naik untuk memperbaruinya.`)
  process.exit(1)
}
const { peta, capaian } = bacaIsi('isi')
const dariPeta = peta.filter((p) => p.mapel === mapel).flatMap((p) => p.topik).find((t) => t.kode === kodeTopik && t.kelas === kelas)
if (kodeTopik && !dariPeta) {
  console.error(`Topik ${kodeTopik} tidak ada di peta ${mapel} kelas ${kelas}. Lihat daftarnya dengan npm run peta:kosong -- ${kelas}`)
  process.exit(1)
}
const cp = capaian.flatMap((c) => c.capaian).filter((b) => dariPeta?.cp?.includes(b.kode))
const madrasah = MAPEL_MADRASAH.includes(mapel as KodeMapel)
const dasar = kelas <= 6
const langkah = (tahap: string) => ({ tahap, menit: 0, kegiatan: '' })
const isi = {
  judul: '', ringkasan: '', mapel,
  jenjang: madrasah ? [dasar ? 'mi' : 'mts'] : dasar ? ['sd', 'mi'] : ['smp', 'mts'],
  kelas, fase,
  alokasi: { pertemuan: 1, menitPerPertemuan: dasar ? 70 : 80 },
  acuan: [],
  perencanaan: {
    capaian: cp.map((b) => b.teks).join('\n'), ...(cp.length && { kodeCapaian: cp.map((b) => b.kode) }),
    tujuan: dariPeta ? dariPeta.tujuan.map((teks, i) => ({ id: `T${i + 1}`, teks })) : [{ id: 'T1', teks: '' }], prasyarat: [''], asesmenAwal: [''], dimensi: [],
    praktikPedagogis: '', kemitraan: '', lingkungan: '', teknologi: '', alatBahan: [''],
  },
  strategi: {
    pendekatan: [], mode: { pilihan: 'unplugged', alasan: '' }, ifp: { pilihan: 'tidak-perlu', alasan: '' },
    konteksLokal: { provinsi: '', kabupaten: '', budaya: '', kaitan: '', padanan: '' }, riset: [],
  },
  pelaksanaan: [{ judul: '', langkah: ['pembuka', 'memahami', 'mengaplikasi', 'merefleksi', 'penutup'].map(langkah) }],
  evaluasi: {
    formatif: [''], soal: [{ tujuan: 'T1', pertanyaan: '', kunci: '' }],
    rubrik: [{ kriteria: '', perluBantuan: '', cukup: '', mahir: '' }],
    remedial: [''], pengayaan: [''], refleksiGuru: [''], refleksiMurid: [''],
  },
  bahanAjar: [{ judul: '', jenis: 'lkpd', isi: '' }],
  gambar: [], sumber: [''], lisensi: 'CC BY-SA 4.0',
}
const meta = {
  id, status: 'draf', versiTerbit: '1.0.0', topik: dariPeta ? [dariPeta.kode] : [],
  perubahan: [{ versi: '1.0.0', tanggal: new Date().toISOString().slice(0, 10), catatan: 'Versi pertama.', penulis, peninjau: null }],
}
mkdirSync(`${folder}/versi`, { recursive: true })
writeFileSync(`${folder}/modul.json`, JSON.stringify(meta, null, 2) + '\n')
writeFileSync(`${folder}/versi/1.0.0.json`, JSON.stringify(isi, null, 2) + '\n')
console.log(`Kerangka ${id} dibuat. Isi ${folder}/versi/1.0.0.json, lalu jalankan npm run cek:isi.`)
