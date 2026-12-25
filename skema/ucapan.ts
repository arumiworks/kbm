/** Membandingkan kalimat yang harus dibaca dengan kata yang dikenali AI. Tidak menilai pengucapan. */

const SINGKATAN: Record<string, string> = {
  "can't": 'can not', cannot: 'can not', "won't": 'will not', "shan't": 'shall not', "let's": 'let us',
}
const AKHIRAN: Record<string, string> = { "'m": 'am', "'re": 'are', "'ve": 'have', "'ll": 'will', "n't": 'not' }
/** 's bisa berarti is atau kepunyaan, jadi hanya kata ini yang diurai. */
const DENGAN_IS = new Set(['it', 'he', 'she', 'that', 'there', 'here', 'what', 'who', 'where', 'how', 'name'])
const SATUAN = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ')
const PULUHAN = ' ten twenty thirty forty fifty sixty seventy eighty ninety'.split(' ')

const angka = (n: number): string =>
  n < 20 ? SATUAN[n]! : n < 100 ? PULUHAN[Math.floor(n / 10)]! + (n % 10 ? ` ${SATUAN[n % 10]}` : '')
  : n < 1000 ? `${SATUAN[Math.floor(n / 100)]} hundred${n % 100 ? ` ${angka(n % 100)}` : ''}` : String(n)

/** Satu kata tertulis bisa menjadi beberapa kata baku: I'm menjadi i am, 25 menjadi twenty five. */
function baku(kata: string): string[] {
  const k = kata.toLowerCase().replaceAll('’', "'").replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '')
  if (!k) return []
  if (Object.hasOwn(SINGKATAN, k)) return SINGKATAN[k]!.split(' ')
  if (/^\d{1,3}$/.test(k)) return angka(Number(k)).split(' ')
  for (const [a, b] of Object.entries(AKHIRAN)) if (k.endsWith(a) && k.length > a.length) return [k.slice(0, -a.length), b]
  if (k.endsWith("'s") && DENGAN_IS.has(k.slice(0, -2))) return [k.slice(0, -2), 'is']
  return [k.replaceAll("'", '')]
}
const pecah = (teks: string) => teks.split(/[\s\-–—/]+/).filter((k) => /[a-z0-9]/i.test(k))
export const kataBaku = (teks: string) => pecah(teks).flatMap(baku)

export type KataDibaca = { teks: string; keadaan: 'terdengar' | 'tidak' | 'nama' }

/** Nama orang dan tempat tidak dihitung, karena AI sering salah menulisnya walaupun dibaca benar. */
export function bandingkan(target: string, dengar: string, nama: string[] = []) {
  const kecualikan = new Set(nama.flatMap(kataBaku))
  const kata = pecah(target).map((teks) => ({ teks, bagian: baku(teks) }))
  const a = kata.flatMap((k, i) => k.bagian.map((b) => ({ b, i })))
  const d = kataBaku(dengar)
  // Urutan bersama terpanjang, supaya kata yang hilang atau tersisip tidak menggeser sisanya.
  const p = Array.from({ length: a.length + 1 }, () => new Uint16Array(d.length + 1))
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = d.length - 1; j >= 0; j--) p[i]![j] = a[i]!.b === d[j] ? p[i + 1]![j + 1]! + 1 : Math.max(p[i + 1]![j]!, p[i]![j + 1]!)
  const kena = kata.map(() => 0)
  for (let i = 0, j = 0; i < a.length && j < d.length; )
    if (a[i]!.b === d[j]) kena[a[i]!.i]!++, i++, j++
    else if (p[i + 1]![j]! >= p[i]![j + 1]!) i++
    else j++
  const hasil: KataDibaca[] = kata.map((k, i) => ({
    teks: k.teks,
    keadaan: k.bagian.every((b) => kecualikan.has(b)) ? 'nama' : kena[i] === k.bagian.length ? 'terdengar' : 'tidak',
  }))
  const dihitung = hasil.filter((k) => k.keadaan !== 'nama')
  return { kata: hasil, terdengar: dihitung.filter((k) => k.keadaan === 'terdengar').length, jumlah: dihitung.length }
}

/** Kata bantu yang terpakai di jawaban bebas. Bentuk weave, weaves, dan weaving dianggap sama. */
export function kataTerpakai(petunjuk: string[], dengar: string) {
  const inti = (k: string) => k.replace(/(ing|ed|es|s|e)$/, '')
  const d = kataBaku(dengar).map(inti)
  return petunjuk.filter((p) => {
    const cari = kataBaku(p).map(inti)
    return d.some((_, i) => cari.every((c, n) => d[i + n] === c))
  })
}
