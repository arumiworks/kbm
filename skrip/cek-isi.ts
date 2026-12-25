import { IsiSalah, bacaIsi } from './isi.ts'

try {
  const { modul, acuan, ujian, riset } = bacaIsi('isi')
  console.log(`${modul.length} modul, ${acuan.length} acuan, ${riset.length} artikel riset, dan ${ujian.length} paket ujian lolos pemeriksaan.`)
  for (const m of modul) console.log(`  ${m.meta.id} ${m.meta.versiTerbit} (${m.meta.status})`)
} catch (e) {
  if (!(e instanceof IsiSalah)) throw e
  console.error(e.message)
  process.exit(1)
}
