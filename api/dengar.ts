import type { Context } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { UKURAN_REKAMAN } from '../skema/speaking.ts'

export type IkatanSpeaking = { AI: Ai; BATAS_SPEAKING: RateLimit }

/** Mengubah rekaman menjadi teks. Rekaman dan teksnya tidak disimpan dan tidak dicatat di log. */
export async function dengar(c: Context<{ Bindings: IkatanSpeaking }>) {
  // Hanya dari halaman sendiri, supaya jatah gratisnya tidak dipakai situs lain.
  if (c.req.header('Origin') !== new URL(c.req.url).origin) throw new HTTPException(403, { message: 'Latihan ini hanya bisa dipakai dari halaman aplikasi.' })
  if (!/^audio\/(webm|mp4|ogg|wav)\b/.test(c.req.header('Content-Type') ?? '')) throw new HTTPException(415, { message: 'Bentuk rekaman ini belum didukung.' })
  const besar = new HTTPException(413, { message: 'Rekamannya terlalu besar. Rekam paling lama satu menit.' })
  if (Number(c.req.header('Content-Length') ?? 0) > UKURAN_REKAMAN) throw besar
  // Satu sekolah sering memakai satu alamat internet, jadi batasnya longgar.
  const { success } = await c.env.BATAS_SPEAKING.limit({ key: c.req.header('CF-Connecting-IP') ?? 'tanpa-alamat' })
  if (!success) throw new HTTPException(429, { message: 'Terlalu banyak rekaman sekaligus. Tunggu satu menit, lalu kirim lagi.' })
  const suara = await c.req.arrayBuffer()
  if (suara.byteLength > UKURAN_REKAMAN) throw besar
  if (suara.byteLength < 500) throw new HTTPException(400, { message: 'Rekamannya kosong. Coba rekam lagi.' })
  let teks: string
  try {
    const hasil = await c.env.AI.run('@cf/openai/whisper-large-v3-turbo', {
      audio: new Uint8Array(suara).toBase64(),
      language: 'en',
      // Tanpa ini, rekaman sunyi sering ditulis sebagai kalimat karangan.
      vad_filter: true,
      condition_on_previous_text: false,
    })
    teks = (hasil.text ?? '').trim()
  } catch (e) {
    const pesan = e instanceof Error ? e.message : ''
    if (/3036|daily free allocation/i.test(pesan)) throw new HTTPException(503, { message: 'Jatah AI gratis hari ini sudah habis. Besok bisa dipakai lagi. Sementara itu, pakai latihan berpasangan di bawah.' })
    if (/3040|capacity/i.test(pesan)) throw new HTTPException(503, { message: 'AI sedang penuh. Tunggu sebentar, lalu kirim lagi.' })
    console.error('Speaking gagal:', pesan.slice(0, 200))
    throw new HTTPException(502, { message: 'Rekaman belum bisa dibaca. Coba kirim lagi.' })
  }
  c.header('Cache-Control', 'no-store')
  return c.json({ teks })
}
