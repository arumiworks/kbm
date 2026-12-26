---
name: buat-modul
description: Membuat modul ajar baru di folder isi/modul untuk SD, MI, SMP, atau MTs. Pakai saat diminta membuat modul ajar, RPP, RPM, LKPD, atau bahan ajar yang belum ada di repositori.
---

# Membuat modul baru

RPP, RPM, dan modul ajar berasal dari satu modul yang sama. Jangan membuat berkas terpisah untuk tiap format.

## Langkah

1. **Pilih topik dan pastikan belum ada.** `npm run peta:kosong -- 4 MTK` mendaftar topik kelas 4 Matematika yang belum punya modul. Tujuan dan jamnya ada di `isi/peta/`. Cari juga di `isi/modul/`. Kalau ada, pakai skill `perbarui-modul`.
2. **Tentukan kelas, mata pelajaran, dan topik.** Kalau salah satunya tidak disebut dan tidak bisa disimpulkan, tanyakan.
3. **Baca acuannya.** Buka `isi/acuan/acuan.json`, pilih acuan yang belum diganti. Teks CP resmi ada di `isi/capaian/`. Kutip persis bagian yang dipakai di `capaian`, dan tulis kodenya di `kodeCapaian`. Jangan menulis CP dari ingatan. Kalau topiknya punya `catatan`, sesuaikan tujuannya dengan CP dan jelaskan di pull request.
4. **Buat kerangka.**
   ```bash
   npm run modul:baru -- mat 4 bangun-datar "Nama penulis" SIGRAK-SD-2026-R1-MTK-K4-05
   ```
   Kode topik mengisi CP dan tujuan awalnya. Pilih tujuan yang muat di modul ini dan buang sisanya. Tautkan hanya topik yang benar-benar diajarkan. Satu topik besar boleh dibagi menjadi beberapa modul.
5. **Pilih strateginya** dengan skill `konteks-lokal`, dan cari dukungannya di `isi/riset/`. Kalau belum ada, pakai skill `riset-jurnal`. Bagian `strategi` wajib untuk modul baru.
6. **Isi berkas versinya.** Bentuknya dijelaskan di `docs/format-modul.md`. Contoh lengkap: `isi/modul/informatika-d-7-pola-tenun/versi/1.0.0.json`.
7. **Jalankan `npm run cek:isi`** sampai lolos.
8. **Periksa sendiri** dengan skill `tinjau-modul`.
9. **Minta visualnya** dengan skill `minta-visual` kalau ada bagian yang lebih mudah dipahami lewat gambar.
10. **Ajukan pull request.** Status tetap `draf` sampai guru memeriksanya.

## Pendekatan lain

Pakai kalau bahasannya sudah punya modul, tetapi guru butuh jalan yang berbeda, misalnya permainan, proyek, atau budaya lokal.

1. `npm run varian:baru -- <id modul> <nama-singkat> "<Nama pendekatan>" "<penulis>"` menyalin modul dan menjaga intinya.
2. Ganti strategi, kegiatan, alat, LKPD, remedial, pengayaan, dan refleksinya. Mengganti nama kegiatan saja tidak cukup untuk menjadi pendekatan baru.
3. Jangan mengubah capaian, tujuan, konsep pokok, miskonsepsi, atau rubrik. Semuanya ada di `isi/inti/`.
4. Soal boleh berbeda, tetapi setiap tujuan tetap punya soal dan jumlah skornya sama.
5. Tulis `varian.cocok` sebagai satu kalimat yang membantu guru memilih.

Contoh: `isi/modul/mat-b-4-bangun-datar`, `-permainan`, dan `-proyek`.

## Siapa yang mengajar

`skema/pengajar.ts` menentukannya. Sesuaikan kegiatan dengan gurunya:

- **Guru kelas SD/MI** bersama murid yang sama sepanjang hari. Kegiatan boleh menyambung ke mata pelajaran lain di kelas itu, dan `lintasDisiplin` menyebut mata pelajaran yang juga diajarkannya.
- **Guru mapel SD/MI** (PJOK, agama, dan Bahasa Inggris sampai 2026/2027) berpindah kelas. Alat harus mudah dibawa, persiapannya cepat, dan kegiatan selesai dalam jamnya sendiri.
- **Guru mapel SMP/MTs** mengajar banyak kelas paralel. Tulis kegiatan yang bisa diulang di beberapa kelas, dan sebut rekan mapel lain kalau butuh kerja sama.

## Mutu isi

- Mulai dari tujuan, lalu soal, baru kegiatan. Setiap tujuan harus punya soal.
- Sebut bahan dengan judulnya ("LKPD 1", "Empat garis putih") dan soal dengan nomornya ("soal nomor 2 sampai 4"). Tampilan kelas membuat tombolnya dari situ. Teks yang dibacakan guru diawali "Dibacakan guru" supaya tertutup dulu di layar.
- Tujuan memakai kata kerja yang bisa diamati: menunjukkan, menghitung, menjelaskan. Hindari "memahami" sebagai tujuan.
- Kegiatan ditulis sebagai apa yang dilakukan murid, bukan "guru menjelaskan materi".
- Pakai alat yang mudah didapat di sekolah mana pun. Sebut pengganti kalau alatnya khusus.
- Isi `dibantu` dan `menantang` pada langkah yang paling menentukan, tidak harus di semua langkah.
- Hitung ulang setiap kunci jawaban.
- Kalimat pendek, sapaan sesuai usia, contoh dari berbagai daerah.
- Kegiatan yang memakai panas, bahan kimia, atau air harus menyebut cara amannya.

## Madrasah

- Modul umum untuk MI dan MTs boleh memakai `topikKbc`.
- Mata pelajaran agama: sebut mazhab atau sumbernya, dan jangan menulis teks Al-Qur'an atau hadis dari ingatan. Arahkan guru ke mushaf dan kitab yang dipakai madrasah.

## Hak cipta

Tulis dengan kalimat sendiri. Jangan menyalin buku teks, soal terbitan, atau gambar dari internet. Setiap gambar mencatat sumber dan lisensinya, disimpan di `isi/bahan/` sebagai `.webp` atau `.svg`, paling besar 200 KB. GitHub Actions mengirimnya ke B2 saat terbit, jadi jangan mengunggah sendiri. Gambar yang sudah ada tidak boleh diganti: tambahkan dengan nama baru.
