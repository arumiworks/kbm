/** Membuat kerangka modul baru. Pakai: npm run modul:baru -- <mapel> <kelas> <topik-singkat> "<penulis>" */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { MAPEL, MAPEL_MADRASAH, faseDariKelas } from '../skema/daftar.ts'
import type { KodeMapel } from '../skema/daftar.ts'

const [mapel, kelasTeks, topik, penulis] = process.argv.slice(2)
const kelas = Number(kelasTeks)
if (!mapel || !(mapel in MAPEL) || !(kelas >= 1 && kelas <= 9) || !topik || !/^[a-z0-9-]+$/.test(topik) || !penulis) {
  console.error('Pakai: npm run modul:baru -- <mapel> <kelas> <topik-singkat> "<penulis>"\nKode mapel: ' + Object.keys(MAPEL).join(', '))
  process.exit(1)
}
const fase = faseDariKelas(kelas)
const id = `${mapel}-${fase.toLowerCase()}-${kelas}-${topik}`
const folder = `isi/modul/${id}`
if (existsSync(folder)) {
  console.error(`${folder} sudah ada. Pakai npm run modul:naik untuk memperbaruinya.`)
  process.exit(1)
}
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
    capaian: '', tujuan: [{ id: 'T1', teks: '' }], prasyarat: [''], asesmenAwal: [''], dimensi: [],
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
  id, status: 'draf', versiTerbit: '1.0.0', topik: [],
  perubahan: [{ versi: '1.0.0', tanggal: new Date().toISOString().slice(0, 10), catatan: 'Versi pertama.', penulis, peninjau: null }],
}
mkdirSync(`${folder}/versi`, { recursive: true })
writeFileSync(`${folder}/modul.json`, JSON.stringify(meta, null, 2) + '\n')
writeFileSync(`${folder}/versi/1.0.0.json`, JSON.stringify(isi, null, 2) + '\n')
console.log(`Kerangka ${id} dibuat. Isi ${folder}/versi/1.0.0.json, lalu jalankan npm run cek:isi.`)
