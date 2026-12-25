# Arsitektur

```
isi/ (GitHub) -> pemeriksaan -> D1 -> Hono di Workers -> halaman React
                                                      -> aplikasi ekosistem sekolah
isi/bahan/ (GitHub) -> B2 privat -> Hono di Workers -> /bahan/<berkas>
```

| Folder | Isinya |
|---|---|
| `isi/modul/<id>/` | `modul.json` berisi status dan catatan perubahan. `versi/<nomor>.json` berisi modulnya |
| `isi/peta/` | Daftar topik per mata pelajaran, untuk melihat yang belum punya modul |
| `isi/capaian/` | Teks CP resmi, disalin apa adanya |
| `isi/acuan/` | Daftar peraturan, dan `struktur.json` berisi jam pelajaran resmi |
| `isi/ujian/` | Paket soal ujian dan kuncinya |
| `isi/riset/` | Ringkasan artikel, topik pencarian, dan DOI yang ditolak |
| `isi/bahan/` | Gambar dan animasi yang dipakai modul |
| `visual/` | Tugas untuk agent visual dan hasil aslinya |
| `skema/` | Bentuk data, dipakai semua bagian |
| `api/` | API Hono |
| `web/` | Halaman React |
| `skrip/` | Pemeriksaan, pembuatan modul, dan pengiriman ke D1 |
| `migrasi/` | Tabel D1 |
| `uji/` | Uji API, isi, dan halaman |

## Keputusan

- **GitHub sebagai sumber isi.** Agent dan guru bekerja lewat pull request, jadi setiap perubahan punya riwayat dan peninjau. D1 bisa dibuat ulang kapan saja dari folder `isi/`, sehingga tidak perlu cadangan sendiri.
- **D1 untuk pencarian dan API.** Setiap penerbitan menyamakan D1 dengan `isi/`. Draf tidak ikut dikirim.
- **B2, bukan R2.** R2 harus diaktifkan lewat checkout. Bucket B2 dibuat **privat**, karena bucket publik meminta riwayat pembayaran. Worker menandatangani permintaan ke B2, jadi kuncinya tidak pernah sampai ke browser. Gambar disimpan browser selama setahun, dan juga oleh Cloudflare kalau aplikasinya memakai domain sendiri. Batas gratis B2 10 GB.
- **Agent visual tidak menyentuh modul.** Hasilnya masuk ke `visual/hasil/`, lalu agent kode memeriksa dan memasangnya. Animasi memakai WebP atau SVG, bukan video, supaya tetap kecil. Animasi baru bergerak setelah ditekan, dan cetakan memakai gambar diamnya.
- **Gambar tidak pernah diganti.** Versi lama modul masih memakainya, jadi perbaikan selalu memakai nama baru.
- **Kunci jawaban dan paket ujian tampil** di halaman dan API atas keputusan pemilik repositori. Paket berstatus `draf` tidak dikirim ke D1.
- **Riset dua tahap.** `skrip/cari-riset.ts` mencari judul di DOAJ dan Crossref setiap Senin tanpa AI dan tanpa kunci. Agent membaca, menilai, dan meringkasnya. Mesin pencari tidak pernah menambah artikel ke aplikasi sendiri.
- **Strategi di modul bersifat pilihan** di skema supaya versi lama tetap sah. Modul baru wajib mengisinya.

- **Satu isi, tiga format cetak.** RPP, RPM, dan modul ajar disusun dari modul yang sama. Urutan bagiannya di `skema/format.ts`, tata letaknya di `web/pdf/dokumen.ts`. Berkas PDF dibuat di browser dengan pdfmake, jadi hasilnya sama di semua perangkat dan server tidak terbebani. `npm run pdf -- <id modul>` membuat berkas yang sama untuk diperiksa agent. Hurufnya hanya memuat aksara Latin, jadi modul beraksara Arab atau Jawa butuh huruf tambahan. Identitas sekolah dan guru hanya disimpan di perangkat pengguna.
- **Topik peta kurikulum disalin dari SIGRAK** dengan izin pemiliknya: hanya topik, tujuan, jam, teks CP, dan kecocokannya. `node skrip/impor-peta.ts <folder>` menulis ulang semuanya, jadi jangan menyunting `isi/peta/` dengan tangan. Daftar SMP dan MTs masih ditinjau di sana, dan halamannya menyebutkan itu. Topik ditautkan di `modul.json`, bukan di berkas versi, supaya versi yang sudah terbit tidak berubah.
- **Yang wajib dan yang boleh disusun dipisahkan.** CP dan jumlah jam setahun berasal dari peraturan. Tujuan pembelajaran (TP) dan alurnya (ATP) disusun guru dari CP, dan susunan SIGRAK hanya salah satu contohnya. Halaman peta menyebutkan keduanya. `npm run cek:isi` menolak topik tanpa CP, jam yang berbeda dari struktur kurikulum, dan modul terbit yang tidak mengutip CP.
- **Guru kelas dan guru mapel dibedakan** di `skema/pengajar.ts`. Di SD dan MI, semua mata pelajaran diajarkan guru kelas kecuali PJOK dan agama. Bahasa Inggris masih guru mapel sampai 2026/2027, lalu pindah ke guru kelas mulai 2027/2028. Aturan ini keputusan pemilik repositori. Mata pelajaran agama dan Bahasa Arab di MI disamakan dengan agama di SD. Guru tetap bisa mengganti perannya di tanda tangan.
- **ATP, Prota, dan Promes disusun dari peta**, bukan ditulis terpisah. Aturannya di `skema/rencana.ts`, tata letaknya di `web/pdf/rencana.ts`. ATP memuat satu fase karena Panduan Pembelajaran dan Asesmen meminta alurnya tuntas satu fase. Pemerintah tidak menetapkan format bakunya. Urutan, jam, dan minggu efektif bisa diatur guru dan hanya disimpan di perangkatnya. Minggu awalnya perkiraan 2026/2027 sejumlah minggu di struktur kurikulum, jadi perbarui `kalenderAwal` setiap tahun pelajaran. `npm run pdf -- mtk-4 promes` membuat berkas yang sama.
- **Topik yang tidak cocok dengan CP ditandai**, tidak dihapus. Daftarnya di `skrip/catatan-cp.ts`. Kecocokan isi baru diperiksa untuk mata pelajaran umum SD dan PAI SD. Untuk yang lain, topiknya sudah tertaut ke CP tetapi tujuannya belum dibandingkan satu per satu.
- **Sinkronisasi satu arah tanpa kunci.** Aplikasi sekolah mengambil sendiri isi yang berubah. Aturannya di [sinkronisasi.md](sinkronisasi.md).
- **Speaking memakai Whisper di Workers AI.** Rekaman diubah menjadi teks, lalu halaman membandingkannya dengan kalimat latihan. Rekaman dan teksnya tidak disimpan. AI tidak memberi nilai, karena penelitian di `isi/riset` mencatat umpan balik pengucapannya lemah. Izin orang tua diurus tiap guru di luar aplikasi.
- **Jatah AI dipakai bersama.** API hanya menerima rekaman dari halaman sendiri, paling lama satu menit, dan dibatasi 60 rekaman per menit untuk satu alamat internet di satu lokasi Cloudflare.

## Batas paket gratis Cloudflare

Dicek 25 Desember 2026: 100.000 permintaan API dan 5 juta baris D1 dibaca per hari, 10 milidetik kerja prosesor per permintaan, 500 MB per database. Workers AI memberi 10.000 neuron per hari. `whisper-large-v3-turbo` memakai 46,63 neuron per menit audio, jadi sekitar 214 menit rekaman per hari untuk seluruh pengguna. Kalau habis, latihan berhenti sampai besok tanpa tagihan.

## Belum dibuat

Bagian penerima di aplikasi sekolah, masuk dengan Google, bantuan kecil Gemini, dan mode mengajar.
