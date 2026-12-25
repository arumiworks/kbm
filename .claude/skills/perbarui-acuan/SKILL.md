---
name: perbarui-acuan
description: Mencatat Capaian Pembelajaran, standar, atau pedoman kurikulum yang baru atau diganti di isi/acuan, lalu menandai modul yang terpengaruh.
---

# Memperbarui acuan

1. **Baca naskah resminya** di laman kementerian atau jaringan dokumentasi hukum. Berita dan blog hanya petunjuk. Isi `dicek.lewat` dengan jujur: `naskah resmi`, `laman resmi`, atau `ulasan pihak lain`.
2. **Tentukan apa yang berubah.** Peraturan baru sering hanya mengubah sebagian mata pelajaran.
3. Tambahkan acuan baru di `isi/acuan/acuan.json`. Isi `mapel` kalau hanya berlaku untuk mata pelajaran tertentu.
4. Isi `digantikanOleh` pada acuan lama **hanya kalau seluruhnya diganti**. Kalau hanya sebagian, keluarkan mata pelajaran itu dari daftar `mapel` acuan lama.
5. Cari modul yang memakainya: `grep -rl '"id-acuan-lama"' isi/modul`.
6. Untuk modul yang terpengaruh, ubah `status` di `modul.json` menjadi `perlu_ditinjau`. Jangan mengubah isi versinya.
7. Kalau CP berubah, perbarui teksnya di `isi/capaian/` dari naskah resmi. Kalau jam berubah, perbarui `isi/acuan/struktur.json`.
8. Jalankan `npm run cek:isi` dan ajukan pull request yang memuat daftar modul terpengaruh.

Pembaruan isi modulnya dikerjakan terpisah dengan skill `perbarui-modul`, jenis `besar`.
