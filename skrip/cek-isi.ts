import { IsiSalah, bacaIsi } from './isi.ts'

try {
  const { modul, acuan, ujian, riset, speaking } = bacaIsi('isi')
  console.log(`${modul.length} modul, ${acuan.length} acuan, ${riset.length} artikel riset, ${ujian.length} paket ujian, dan ${speaking.length} latihan speaking lolos pemeriksaan.`)
  for (const m of modul) console.log(`  ${m.meta.id} ${m.meta.versiTerbit} (${m.meta.status})`)
} catch (e) {
  if (!(e instanceof IsiSalah)) throw e
  console.error(e.message)
  process.exit(1)
}
