import { useEffect } from 'react'
import { useApi } from '../data.ts'
import { Keadaan, Memuat } from '../komponen/Dasar.tsx'

type Data = { acuan: { id: string; judul: string; tahun: number; digantikanOleh: string | null; catatan: string | null; dipakaiModul: number }[] }

export function Acuan() {
  const { data, galat, lama, cobaLagi } = useApi<Data>('/acuan')
  useEffect(() => { document.title = 'Acuan | Pusat Modul' }, [])
  return (
    <>
      <h1>Capaian dan peraturan yang dipakai. <span className="dua">Modul ditandai saat acuannya berubah.</span></h1>
      {galat ? <Keadaan judul="Acuan belum bisa dimuat" tindakan={{ label: 'Coba lagi', jalankan: cobaLagi }}>{galat.pesan}</Keadaan> : !data ? <Memuat tampil={lama} /> : (
        <ul className="daftar" style={{ marginTop: 48 }}>
          {data.acuan.map((a) => (
            <li key={a.id}><div className="baris"><div><h2>{a.judul}</h2>{a.catatan && <p className="dua" style={{ marginTop: 8 }}>{a.catatan}</p>}</div>
              <p className="kecil angka">{a.dipakaiModul ? `Dipakai ${a.dipakaiModul} modul` : 'Belum dipakai modul'}{a.digantikanOleh && <><br />Sudah diganti</>}</p></div></li>
          ))}
        </ul>
      )}
    </>
  )
}
