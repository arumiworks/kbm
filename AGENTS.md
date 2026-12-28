# Panduan untuk agent

Repositori ini adalah sumber utama modul ajar SD, MI, SMP, dan MTs. Aplikasi ekosistem sekolah mengambil isinya lewat API.

## Yang harus diketahui dulu

- **Folder `isi/` adalah sumbernya.** D1 hanya salinan yang ditulis ulang setiap penerbitan. Jangan mengubah data langsung di D1.
- **Versi yang sudah terbit tidak boleh diubah.** Buat versi baru dengan `npm run modul:naik`.
- **Agent menulis, guru menyetujui.** Jangan mengisi `peninjau` atau mengubah status menjadi `terbit`, kecuali pemilik repositori menyebut nama guru yang sudah memeriksa.
- **Soal dan kunci jawaban tampil di halaman dan API.** Ini keputusan pemilik repositori. Jangan mengirim paket untuk ujian yang belum berlangsung.
- **CP dikutip persis dari `isi/capaian/`**, tidak pernah dari ingatan. TP dan ATP boleh disusun sendiri selama CP tercapai.
- **Inti di `isi/inti/` sama untuk semua pendekatan.** Jangan mengubahnya hanya supaya satu pendekatan cocok.
- **Guru kelas dan guru mapel berbeda.** Aturannya di `skema/pengajar.ts`. Modul SD untuk mata pelajaran umum ditulis untuk guru kelas.
- **Peta kurikulum di `isi/peta/`** ditulis oleh `skrip/impor-peta.ts`, jangan disunting dengan tangan.
- **Klaim tentang cara mengajar yang ampuh harus merujuk `isi/riset/`**, beserta batas buktinya.
- **Tidak ada data murid** di repositori ini, termasuk di contoh.

**Kalau tugasmu membuat gambar atau animasi, baca `visual/AGENTS.md` saja.** If your job is to make pictures or animations, read only `visual/AGENTS.md`.

## Pilih skill sesuai pekerjaan

| Pekerjaan | Baca |
|---|---|
| Membuat modul baru | `.claude/skills/buat-modul/SKILL.md` |
| Menambah pendekatan lain untuk modul yang ada | `.claude/skills/buat-modul/SKILL.md`, bagian Pendekatan lain |
| Memperbarui modul yang sudah ada | `.claude/skills/perbarui-modul/SKILL.md` |
| Mengisi strategi: budaya, STEM, perangkat, IFP, komik, AI | `.claude/skills/konteks-lokal/SKILL.md` |
| Mencari dan meringkas jurnal | `.claude/skills/riset-jurnal/SKILL.md` |
| Meminta gambar atau animasi | `.claude/skills/minta-visual/SKILL.md` |
| Memasang hasil agent visual | `.claude/skills/pasang-visual/SKILL.md` |
| Membuat latihan speaking | `.claude/skills/buat-speaking/SKILL.md` |
| Membuat soal ujian | `.claude/skills/buat-ujian/SKILL.md` |
| Memeriksa modul sebelum diajukan | `.claude/skills/tinjau-modul/SKILL.md` |
| Peraturan atau capaian berubah | `.claude/skills/perbarui-acuan/SKILL.md` |
| Mengubah kode aplikasi | `docs/arsitektur.md` |
| Mengubah tampilan atau teks antarmuka | `DESIGN.md`, mulai dari "Penyesuaian untuk Pusat Modul" |

## Perintah

| Perintah | Gunanya |
|---|---|
| `npm run modul:baru` | Membuat kerangka modul |
| `npm run varian:baru` | Membuat pendekatan baru dengan inti yang sama |
| `npm run modul:naik` | Membuat versi baru dari versi terakhir |
| `npm run cek:isi` | Memeriksa semua modul, acuan, dan tugas visual |
| `npm run pdf -- <id modul> rpm` | Membuat PDF di `.pdf/` untuk dilihat halaman demi halaman |
| `npm run pdf -- <id peta> atp` | Sama, untuk ATP, Prota, atau Promes |
| `npm run visual:status` | Keadaan setiap tugas visual |
| `npm run visual:daftar` | Menulis ulang daftar prompt |
| `npm run visual:pasang` | Memasang satu hasil visual ke modul |
| `npm run uji:semua` | Semua pemeriksaan yang juga dijalankan GitHub |

Pull request tidak punya alamat pratinjau. Periksa hasilnya dengan uji dan `npm run pdf`, lalu lihat halamannya di aplikasi setelah digabungkan.

## Cara bekerja

1. Buat cabang baru. Jangan langsung ke `main`, karena setiap perubahan di `main` langsung terbit.
2. Satu pull request untuk satu modul atau satu perubahan aplikasi.
3. Jalankan `npm run uji:semua` sebelum mengajukan.
4. Tulis di pull request apa yang belum bisa kamu pastikan.

## Kode

- Nama berkas, variabel, dan komentar memakai bahasa Indonesia. Istilah teknis yang umum tetap apa adanya.
- `skema/` dipakai API, halaman, dan skrip. Ubah bentuk data hanya di sana.
- Perubahan tabel selalu lewat berkas baru di `migrasi/`. Jangan mengubah migrasi lama.
- Gambar disimpan di bucket B2 privat dan disajikan lewat `/bahan/`. Jangan menambah R2 atau layanan lain yang meminta kartu pembayaran.
- Gemini hanya untuk bantuan kecil bagi guru, seperti menyederhanakan satu kalimat. Jangan memakainya untuk menulis modul utuh.
