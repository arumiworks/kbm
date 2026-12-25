/** Menyalin versi terakhir menjadi versi baru. Pakai: npm run modul:naik -- <id> <besar|tambah|perbaikan> "<catatan>" "<penulis>" */
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { urutVersi } from '../skema/modul.ts'

const [id, jenis, catatan, penulis] = process.argv.slice(2)
const posisi = ['besar', 'tambah', 'perbaikan'].indexOf(jenis ?? '')
if (!id || posisi < 0 || !catatan || !penulis) {
  console.error('Pakai: npm run modul:naik -- <id> <besar|tambah|perbaikan> "<catatan>" "<penulis>"')
  process.exit(1)
}
const folder = `isi/modul/${id}`
const lama = readdirSync(`${folder}/versi`).map((n) => n.replace(/\.json$/, '')).sort(urutVersi).at(-1)!
const baru = lama.split('.').map((n, i) => (i < posisi ? Number(n) : i === posisi ? Number(n) + 1 : 0)).join('.')
copyFileSync(`${folder}/versi/${lama}.json`, `${folder}/versi/${baru}.json`)
const meta = JSON.parse(readFileSync(`${folder}/modul.json`, 'utf8'))
meta.perubahan.unshift({ versi: baru, tanggal: new Date().toISOString().slice(0, 10), catatan, penulis, peninjau: null })
writeFileSync(`${folder}/modul.json`, JSON.stringify(meta, null, 2) + '\n')
console.log(`${folder}/versi/${baru}.json siap diubah. versiTerbit masih ${meta.versiTerbit} sampai guru meninjau.`)
