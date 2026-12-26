# Pusat Modul

Sumber utama modul ajar, RPP, RPM, dan bahan ajar untuk guru SD, MI, SMP, dan MTs. Aplikasi ekosistem sekolah mengambil isinya dari sini.

## Cara kerjanya

1. Agent atau guru mengubah isi di GitHub lewat pull request.
2. GitHub menguji dan membuat alamat pratinjau.
3. Setelah digabungkan ke `main`, aplikasi terbit ke Cloudflare dan gambarnya terkirim ke Backblaze B2.

## Bekerja dengan agent

Agent membaca `AGENTS.md`, lalu memilih skill di `.claude/skills/`. Contoh permintaan:

> Buat modul IPAS kelas 5 tentang rantai makanan, tiga pertemuan.

> Riset cara memakai papan interaktif di kelas 5, lalu pakai hasilnya di modul rantai makanan.

> Buat modul etnomatematika kelas 7 dengan budaya Kabupaten Demak, tanpa komputer.

> Perbaiki soal nomor 2 di modul pecahan senilai.

> Capaian Pembelajaran IPS berubah. Catat acuannya dan tandai modul yang terpengaruh.

Hasilnya berupa pull request yang diperiksa guru sebelum terbit.

## Riset

Setiap Senin GitHub mencari artikel dua tahun terakhir di DOAJ dan Crossref, lalu menaruh calonnya di satu issue. Agent membaca dan memilihnya dengan skill `riset-jurnal`. Hasilnya tampil di halaman Riset dan bisa dirujuk modul.

## Gambar dan animasi

Tugas untuk agent visual ada di [visual/DAFTAR.md](visual/DAFTAR.md), lengkap dengan prompt Inggris. Alurnya ada di [visual/README.md](visual/README.md).

## Tampilan kelas

Tombol "Tampilkan di kelas" membuka modul di proyektor atau papan interaktif, satu langkah per layar dengan pengatur waktu. Bahan dan soal yang disebut kegiatan muncul sebagai tombol di langkahnya. Kunci jawaban dan teks simakan baru terlihat setelah guru menekannya. Catatan bantuan per murid tidak ditampilkan. Aturannya ada di `skema/tampil.ts`.

## Cetak dan unduh

Setiap dokumen bisa diunduh sebagai PDF atau Word: RPP, RPM, modul ajar, ATP, Prota, Promes, serta lembar soal, lembar jawaban, dan kunci ujian. Susunannya ditulis sekali di `web/pdf/`, lalu `web/pdf/word.ts` mengubahnya menjadi Word.

## Untuk aplikasi lain

Cara mengambil isi yang berubah ada di [docs/sinkronisasi.md](docs/sinkronisasi.md).

## Dokumen

- [Format modul](docs/format-modul.md)
- [Arsitektur](docs/arsitektur.md)
- [API](docs/api.md)
- [Penerbitan ke Cloudflare](docs/penerbitan.md)
- [Panduan desain](DESIGN.md)

## Kunci jawaban dan soal ujian

Soal, kunci, dan pedoman skor tampil di aplikasi dan API. Murid juga bisa membukanya, jadi jangan mengirim paket untuk ujian yang belum berlangsung ke repositori ini. Repositorinya publik, sehingga draf pun terbaca di GitHub.

## Catatan

Empat modul yang ada sekarang adalah contoh format. Belum ada guru yang meninjaunya.
