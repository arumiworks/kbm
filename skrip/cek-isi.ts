import { IsiSalah, bacaIsi } from './isi.ts'

try {
  const { modul, acuan, ujian, riset, speaking, peta } = bacaIsi('isi')
  console.log(`${modul.length} modul, ${acuan.length} acuan, ${riset.length} artikel riset, ${ujian.length} paket ujian, ${speaking.length} latihan speaking, dan ${peta.reduce((n, p) => n + p.topik.length, 0)} topik lolos pemeriksaan.`)
  for (const m of modul) console.log(`  ${m.meta.id} ${m.meta.versiTerbit} (${m.meta.status})`)
} catch (e) {
  if (!(e instanceof IsiSalah)) throw e
  console.error(e.message)
  process.exit(1)
}
