/** Membuat pilihan pendekatan baru dari modul yang ada. Pakai: npm run varian:baru -- <id modul> <nama-singkat> "<Nama pendekatan>" "<penulis>" */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { SkemaInti, intiDari } from '../skema/modul.ts'
import { bacaIsi } from './isi.ts'

const [asal, singkat, nama, penulis] = process.argv.slice(2)
const berhenti = (pesan: string): never => { console.error(pesan); process.exit(1) }
if (!asal || !singkat || !/^[a-z0-9-]+$/.test(singkat) || !nama || !penulis) berhenti('Pakai: npm run varian:baru -- <id modul> <nama-singkat> "<Nama pendekatan>" "<penulis>"')
const modul = bacaIsi('isi').modul.find((m) => m.meta.id === asal) ?? berhenti(`Modul ${asal} tidak ada.`)
const { isi } = modul.versi.at(-1)!
const inti = modul.meta.inti ?? asal!
const id = `${inti}-${singkat}`
if (existsSync(`isi/modul/${id}`)) berhenti(`isi/modul/${id} sudah ada.`)
const tulis = (berkas: string, d: unknown) => writeFileSync(berkas, JSON.stringify(d, null, 2) + '\n')

if (!modul.meta.inti) {
  const hasil = SkemaInti.safeParse({ id: inti, judul: isi.judul, ...intiDari(isi) })
  if (!hasil.success) berhenti(`Modul ini belum punya inti yang lengkap:\n${hasil.error!.issues.map((i) => `  ${i.path.join('.')}: ${i.message}`).join('\n')}`)
  mkdirSync('isi/inti', { recursive: true })
  tulis(`isi/inti/${inti}.json`, hasil.data)
  tulis(`isi/modul/${asal}/modul.json`, { ...modul.meta, inti, varian: { nama: 'Pendekatan pertama', cocok: 'Tulis kapan pendekatan ini cocok dipakai.' } })
  console.log(`isi/inti/${inti}.json dibuat. Ganti nama dan keterangan varian di isi/modul/${asal}/modul.json.`)
}
mkdirSync(`isi/modul/${id}/versi`, { recursive: true })
tulis(`isi/modul/${id}/modul.json`, {
  id, status: 'draf', versiTerbit: '1.0.0', topik: modul.meta.topik, inti, varian: { nama, cocok: 'Tulis kapan pendekatan ini cocok dipakai.' },
  perubahan: [{ versi: '1.0.0', tanggal: new Date().toISOString().slice(0, 10), catatan: 'Versi pertama.', penulis, peninjau: null }],
})
tulis(`isi/modul/${id}/versi/1.0.0.json`, isi)
console.log(`isi/modul/${id} dibuat dari ${asal}. Ganti judul, ringkasan, strategi, kegiatan, LKPD, dan bahan pendukungnya. Jangan mengubah bagian yang ada di isi/inti/${inti}.json.`)
