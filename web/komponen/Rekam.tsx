import { useEffect, useRef, useState } from 'react'

const BENTUK = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus']
type Tahap = 'siap' | 'izin' | 'merekam' | 'mengirim'

/** Merekam suara, mengirimnya untuk ditulis AI, dan menyediakan putar ulang. Rekamannya hanya ada di halaman ini. */
export function Rekam({ detik, label, selesai }: { detik: number; label: string; selesai: (teks: string, lama: number) => void }) {
  const [tahap, setTahap] = useState<Tahap>('siap')
  const [lama, setLama] = useState(0)
  const [pesan, setPesan] = useState<string>()
  const [rekaman, setRekaman] = useState<{ data: Blob; alamat: string; lama: number }>()
  const alat = useRef<MediaRecorder>(undefined)
  const pasang = useRef(true)

  useEffect(() => {
    pasang.current = true
    return () => { pasang.current = false; if (alat.current?.state === 'recording') alat.current.stop() }
  }, [])
  useEffect(() => () => { if (rekaman) URL.revokeObjectURL(rekaman.alamat) }, [rekaman])
  useEffect(() => {
    if (tahap !== 'merekam') return
    const mulai = Date.now()
    const jam = setInterval(() => {
      const kini = (Date.now() - mulai) / 1000
      setLama(Math.floor(kini))
      if (kini >= detik && alat.current?.state === 'recording') alat.current.stop()
    }, 200)
    return () => clearInterval(jam)
  }, [tahap, detik])

  const kirim = async (data: Blob, waktu: number) => {
    setTahap('mengirim')
    setPesan(undefined)
    try {
      const r = await fetch('/api/v1/speaking/dengar', { method: 'POST', headers: { 'Content-Type': data.type }, body: data })
      const isi = (await r.json()) as { teks?: string; pesan?: string }
      if (!pasang.current) return
      if (!r.ok) setPesan(isi.pesan)
      else if (!isi.teks) setPesan('Suaramu belum terdengar. Dekatkan mikrofon, lalu rekam lagi.')
      else selesai(isi.teks, waktu)
    } catch {
      if (pasang.current) setPesan('Rekaman belum terkirim. Periksa sambungan internet, lalu kirim lagi.')
    }
    if (pasang.current) setTahap('siap')
  }

  const mulai = async () => {
    setPesan(undefined)
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') return setPesan('Browser ini belum bisa merekam. Pakai Chrome, Edge, Firefox, atau Safari versi baru.')
    setTahap('izin')
    let suara: MediaStream
    try {
      suara = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
    } catch (e) {
      if (!pasang.current) return
      setTahap('siap')
      return setPesan((e as Error).name === 'NotFoundError' ? 'Mikrofon tidak ditemukan di perangkat ini.' : 'Mikrofon belum diizinkan. Izinkan lewat tombol di samping alamat halaman, lalu coba lagi.')
    }
    const lepas = () => suara.getTracks().forEach((t) => t.stop())
    if (!pasang.current) return lepas()
    const mimeType = BENTUK.find((b) => MediaRecorder.isTypeSupported(b))
    const m = new MediaRecorder(suara, { ...(mimeType && { mimeType }), audioBitsPerSecond: 32_000 })
    const potongan: Blob[] = []
    const awal = Date.now()
    m.ondataavailable = (e) => { if (e.data.size) potongan.push(e.data) }
    m.onstop = () => {
      lepas()
      if (!pasang.current) return
      const waktu = (Date.now() - awal) / 1000
      if (waktu < 0.7) { setTahap('siap'); return setPesan('Rekamannya terlalu pendek. Tekan berhenti setelah selesai berbicara.') }
      const data = new Blob(potongan, { type: m.mimeType || mimeType || 'audio/webm' })
      setRekaman({ data, alamat: URL.createObjectURL(data), lama: waktu })
      void kirim(data, waktu)
    }
    alat.current = m
    setLama(0)
    m.start()
    setTahap('merekam')
  }

  return (
    <>
      <div className="rekam">
        {tahap === 'merekam'
          ? <button className="tombol utama" onClick={() => alat.current?.stop()}>Berhenti</button>
          : <button className="tombol" disabled={tahap !== 'siap'} onClick={mulai} aria-label={`${rekaman ? 'Rekam ulang' : 'Rekam'}: ${label}`}>{rekaman ? 'Rekam ulang' : 'Rekam'}</button>}
        {tahap === 'merekam' && <span className="angka hitung">{lama} dari {detik} detik</span>}
        {tahap === 'izin' && <span>Izinkan mikrofon di browser</span>}
        {tahap === 'mengirim' && <span>AI sedang mendengarkan</span>}
        {rekaman && tahap !== 'merekam' && <audio controls src={rekaman.alamat} aria-label={`Rekamanmu: ${label}`} />}
        {rekaman && tahap === 'siap' && pesan && <button className="tombol" onClick={() => kirim(rekaman.data, rekaman.lama)}>Kirim lagi</button>}
      </div>
      <p className="salah" role="alert" style={pesan ? { marginTop: 12 } : undefined}>{pesan}</p>
    </>
  )
}
