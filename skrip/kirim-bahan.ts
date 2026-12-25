/** Mengirim gambar baru dari isi/bahan ke bucket B2. Gambar yang sudah ada dilewati. */
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import { AwsClient } from 'aws4fetch'

type Konfig = { endpoint: string; bucket: string; keyId: string; appKey: string }

export async function kirimBahan(folder: string, k: Konfig, kirim: typeof fetch = fetch) {
  const aws = new AwsClient({ accessKeyId: k.keyId, secretAccessKey: k.appKey, service: 's3', region: k.endpoint.split('.')[1] })
  const alamat = `https://${k.endpoint}/${k.bucket}`
  const minta = async (url: string, opsi?: RequestInit) => {
    const r = await kirim(await aws.sign(url, opsi))
    if (!r.ok) throw new Error(`B2 menjawab ${r.status} untuk ${opsi?.method ?? 'GET'} ${new URL(url).pathname}: ${(await r.text()).slice(0, 300)}`)
    return r
  }

  const ada = new Set<string>()
  let lanjut: string | undefined
  do {
    const xml = await (await minta(`${alamat}?list-type=2${lanjut ? `&continuation-token=${encodeURIComponent(lanjut)}` : ''}`)).text()
    for (const [, kunci] of xml.matchAll(/<Key>([^<]+)<\/Key>/g)) ada.add(kunci!)
    lanjut = xml.match(/<NextContinuationToken>([^<]+)</)?.[1]
  } while (lanjut)

  const baru = readdirSync(folder).filter((n) => /\.(webp|svg)$/.test(n) && !ada.has(n))
  for (const nama of baru)
    await minta(`${alamat}/${nama}`, {
      method: 'PUT',
      body: readFileSync(join(folder, nama)),
      headers: { 'Content-Type': nama.endsWith('.svg') ? 'image/svg+xml' : 'image/webp', 'Cache-Control': 'public, max-age=31536000, immutable' },
    })
  return baru
}

if (import.meta.main) {
  const { B2_ENDPOINT, B2_BUCKET, B2_KEY_ID, B2_APP_KEY } = process.env
  if (!B2_ENDPOINT || !B2_BUCKET || !B2_KEY_ID || !B2_APP_KEY) throw new Error('Isi B2_ENDPOINT, B2_BUCKET, B2_KEY_ID, dan B2_APP_KEY dulu')
  const baru = await kirimBahan('isi/bahan', { endpoint: B2_ENDPOINT, bucket: B2_BUCKET, keyId: B2_KEY_ID, appKey: B2_APP_KEY })
  console.log(baru.length ? `Terkirim: ${baru.join(', ')}` : 'Tidak ada gambar baru.')
}
