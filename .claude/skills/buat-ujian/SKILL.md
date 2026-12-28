---
name: buat-ujian
description: Membuat atau memperbaiki paket soal ujian, ulangan harian, sumatif tengah semester, atau sumatif akhir semester di isi/ujian, lengkap dengan kunci dan pedoman skor.
---

# Membuat soal ujian

1. Tentukan kelas, mata pelajaran, jenis ujian, waktu, dan modul yang diujikan. Baca tujuan pembelajaran di modul itu.
2. Susun kisi-kisi dulu: tujuan mana diukur oleh soal nomor berapa. Tulis kisi-kisinya di pull request.
3. Tulis paketnya di `isi/ujian/<id>.json`. Bentuknya ada di `docs/format-modul.md`, bagian "Soal ujian".
4. Kerjakan semua soal tanpa melihat kunci, lalu cocokkan.
5. Jalankan `npm run cek:isi` dan ajukan pull request dengan status `draf`.

## Mutu soal

- Jangan memakai ulang soal latihan di modul. Ubah konteks dan angkanya.
- Pengecoh pilihan ganda berasal dari kekeliruan yang wajar, bukan jawaban yang jelas salah.
- Panjang semua pilihan kira-kira sama, dan letak kuncinya tersebar.
- Soal uraian punya pedoman skor per langkah, bukan hanya jawaban akhir.
- Soal yang butuh bacaan, tabel, atau gambar memakai `rujukan`. Tulis bacaan baru, jangan mengambil bacaan dari modul.
- Ujian akhir semester mencakup semua topik semester itu di `isi/peta`, dan banyak soalnya sebanding dengan jam pelajarannya.
- Kompetensi yang tidak bisa diukur di kertas, seperti menyimak dan berbicara, disebut di pull request supaya guru menilainya terpisah.
- Bacaan dan konteks mudah dipahami murid dari daerah mana pun.

Soal dan kunci tampil di aplikasi, dan repositorinya publik. Kalau paketnya untuk ujian yang belum berlangsung, jangan kirim ke GitHub dulu. Katakan hal itu kepada pemintanya.
