/** Memasang hasil agent visual ke modul. Pakai: npm run visual:pasang -- <id tugas> */
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import sharp from 'sharp'
import { urutVersi } from '../skema/modul.ts'
import type { IsiModul } from '../skema/modul.ts'
import { BATAS_GAMBAR, BATAS_GERAK, bacaIsi } from './isi.ts'
import { bacaVisual, jenisGambar } from './visual.ts'

/** Mengecilkan mutu sampai ukurannya di bawah batas. */
const muat = async (buat: (mutu: number) => Promise<Buffer>, batas: number, nama: string) => {
  for (const mutu of [84, 76, 68, 60, 50, 40]) {
    const hasil = await buat(mutu)
    if (hasil.length <= batas) return hasil
  }
  throw new Error(`${nama} tetap lebih dari ${Math.round(batas / 1024)} KB. Minta gambar yang lebih sederhana.`)
}

export async function pasangVisual(akar: string, id: string): Promise<string[]> {
  const isi = bacaIsi(join(akar, 'isi'))
  const { tugas, salah } = bacaVisual(join(akar, 'visual'), isi.modul)
  if (salah.length) throw new Error(salah.join('\n'))
  const satu = tugas.find((t) => t.tugas.id === id)
  if (!satu) throw new Error(`Tugas ${id} tidak ada.`)
  const { tugas: t, hasil } = satu
  if (!t.letak) throw new Error(`${id} hanya gambar acuan, tidak dipasang di modul.`)
  if (!hasil.length) throw new Error(`Belum ada hasil di visual/hasil/${id}.`)

  const m = isi.modul.find((x) => x.meta.id === t.letak!.modul)!
  const akhir = m.versi.at(-1)!
  if (!['draf', 'contoh'].includes(m.meta.status) && urutVersi(akhir.versi, m.meta.versiTerbit) <= 0)
    throw new Error(`Versi ${akhir.versi} sudah terbit. Buat versi baru dulu:\nnpm run modul:naik -- ${m.meta.id} tambah "Menambah visual ${t.judul}." "Nama penulis"`)

  const folder = join(akar, 'visual/hasil', id)
  const baca = (n: string) => readFileSync(join(folder, n))
  const cekRasio = async (d: Buffer, nama: string) => {
    const { width = 0, height = 0 } = await sharp(d).metadata()
    if (Math.abs(width / height / (t.lebar / t.tinggi) - 1) > 0.06) throw new Error(`${nama} berukuran ${width} x ${height}, seharusnya berbanding ${t.lebar} x ${t.tinggi}`)
  }
  const kecil = (d: Buffer, lebar: number) => sharp(d).rotate().resize({ width: lebar, height: Math.round((lebar * t.tinggi) / t.lebar), fit: 'cover' }).flatten({ background: '#ffffff' })
  const diam = async (d: Buffer, nama: string): Promise<[string, Buffer]> => {
    if (jenisGambar(d) === 'svg') {
      if (d.length > BATAS_GAMBAR) throw new Error(`${nama} lebih dari 200 KB`)
      return ['svg', d]
    }
    await cekRasio(d, nama)
    return ['webp', await muat((quality) => kecil(d, Math.min(t.lebar, 1200)).webp({ quality }).toBuffer(), BATAS_GAMBAR, nama)]
  }

  let gambar: [string, Buffer]
  let gerak: [string, Buffer] | undefined
  if (t.bentuk === 'gambar') gambar = await diam(baca(hasil[0]!), hasil[0]!)
  else if (t.bentuk === 'animasi-svg') {
    gambar = await diam(baca('diam.svg'), 'diam.svg')
    gerak = ['svg', baca('animasi.svg')]
    if (gerak[1].length > BATAS_GERAK) throw new Error('animasi.svg lebih dari 1,5 MB')
  } else {
    gambar = await diam(baca(hasil.at(-1)!), hasil.at(-1)!)
    for (const n of hasil) await cekRasio(baca(n), n)
    const frame = await Promise.all(hasil.map((n) => kecil(baca(n), Math.min(t.lebar, 800)).png().toBuffer()))
    const jeda = frame.map((_, i) => (i === frame.length - 1 ? 2500 : 1200))
    gerak = ['webp', await muat((quality) => sharp(frame, { join: { animated: true } }).webp({ quality, delay: jeda, loop: 0 }).toBuffer(), BATAS_GERAK, 'Animasi')]
  }

  // Nama lama tidak pernah dipakai ulang untuk isi yang berbeda, karena versi lama dan B2 masih memakainya.
  const simpan = ([jenis, d]: [string, Buffer], akhiran: string) => {
    for (let n = 1; ; n++) {
      const nama = `${id}${n > 1 ? `-${n}` : ''}${akhiran}.${jenis}`
      const p = join(akar, 'isi/bahan', nama)
      if (existsSync(p) && !readFileSync(p).equals(d)) continue
      writeFileSync(p, d)
      return nama
    }
  }
  const berkas = simpan(gambar, '')
  const berkasGerak = gerak && simpan(gerak, '-gerak')

  const catatan = join(folder, 'catatan.json')
  const alat = existsSync(catatan) ? (JSON.parse(readFileSync(catatan, 'utf8')) as { alat: string }).alat : 'bantuan AI'
  const { bahan, panel } = t.letak
  const p = join(akar, 'isi/modul', m.meta.id, 'versi', `${akhir.versi}.json`)
  const data = JSON.parse(readFileSync(p, 'utf8')) as IsiModul
  const baru: IsiModul['gambar'][number] = {
    berkas, ...(berkasGerak && { gerak: berkasGerak }), alt: t.alt, sumber: `Dibuat dengan ${alat} untuk Pusat Modul`, lisensi: data.lisensi,
    ...(bahan && { untuk: { bahan, ...(panel && { panel }) } }), tugas: id,
  }
  const daftar = data.gambar ?? []
  const di = daftar.findIndex((g) => g.tugas === id)
  if (di < 0) daftar.push(baru)
  else daftar[di] = baru
  data.gambar = daftar
  writeFileSync(p, JSON.stringify(data, null, 2) + '\n')
  bacaIsi(join(akar, 'isi'))
  return [berkas, ...(berkasGerak ? [berkasGerak] : [])]
}

if (import.meta.main) {
  const id = process.argv[2]
  if (!id) {
    console.error('Pakai: npm run visual:pasang -- <id tugas>')
    process.exit(1)
  }
  try {
    console.log(`Terpasang: ${(await pasangVisual('.', id)).join(', ')}. Jalankan npm run cek:isi, lalu lihat hasilnya dengan npm run pdf.`)
  } catch (e) {
    console.error((e as Error).message)
    process.exit(1)
  }
}
