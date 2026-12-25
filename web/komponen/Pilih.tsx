/** Pilihan tunggal yang selalu terlihat. */
export function Pilih<K extends string>({ judul, nama, nilai, isi, ubah }: { judul: string; nama: string; nilai: K; isi: Record<K, { nama: string }>; ubah: (k: K) => void }) {
  return (
    <fieldset className="sakelar">
      <legend>{judul}</legend>
      <div>
        {(Object.keys(isi) as K[]).map((k) => (
          <label key={k}><input type="radio" name={nama} checked={k === nilai} onChange={() => ubah(k)} /><span>{isi[k].nama}</span></label>
        ))}
      </div>
    </fieldset>
  )
}
