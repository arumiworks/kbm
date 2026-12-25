# Pusat Modul

Sumber utama modul ajar, RPP, RPM, dan bahan ajar untuk guru SD, MI, SMP, dan MTs. Aplikasi ekosistem sekolah mengambil isinya dari sini.

## Mulai

Butuh Node 22.18 atau lebih baru.

```bash
npm install
npm run dev
```

Buka http://localhost:5173. Database lokal dan tiga modul contoh disiapkan otomatis.

## Bekerja dengan agent

Agent membaca `AGENTS.md`, lalu memilih skill di `.claude/skills/`. Contoh permintaan:

> Buat modul IPAS kelas 5 tentang rantai makanan, tiga pertemuan.

> Perbaiki soal nomor 2 di modul pecahan senilai.

> Capaian Pembelajaran IPS berubah. Catat acuannya dan tandai modul yang terpengaruh.

Hasilnya berupa pull request yang diperiksa guru sebelum terbit.

## Dokumen

- [Format modul](docs/format-modul.md)
- [Arsitektur](docs/arsitektur.md)
- [API](docs/api.md)
- [Penerbitan ke Cloudflare](docs/penerbitan.md)
- [Panduan desain](DESIGN.md)

## Kunci jawaban dan soal ujian

Kunci jawaban ada di berkas modul dan tidak dikirim lewat API umum. Soal ujian ada di `isi/ujian/` dan tidak tampil di aplikasi. Selama repositori ini publik, siapa pun bisa membaca keduanya di GitHub.

## Catatan

Tiga modul yang ada sekarang adalah contoh format. Belum ada guru yang meninjaunya.
