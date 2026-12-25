---
version: alpha
name: Pusat Modul, hitam putih
description: >-
  Sistem desain situs produk dan dasbor aplikasi web berbahasa Indonesia.
  Struktur halaman dan pola geraknya terinspirasi ruangsuara.app, dengan warna
  hitam, putih, dan abu-abu. Tidak terikat framework apa pun.
colors:
  primary: "#0a0a0a"
  on-primary: "#ffffff"
  primary-hover: "#333333"
  secondary: "#525252"
  tertiary: "#6b6b6b"
  surface: "#ffffff"
  surface-muted: "#f5f5f5"
  surface-raised: "#ffffff"
  line: "#e5e5e5"
  line-strong: "#8a8a8a"
  inverse-surface: "#0a0a0a"
  on-inverse: "#fafafa"
  inverse-muted: "#a3a3a3"
  inverse-line: "#2e2e2e"
  error: "#b42318"
  dark:
    primary: "#fafafa"
    on-primary: "#0a0a0a"
    primary-hover: "#d4d4d4"
    secondary: "#b5b5b5"
    tertiary: "#9a9a9a"
    surface: "#0a0a0a"
    surface-muted: "#141414"
    surface-raised: "#1a1a1a"
    line: "#2e2e2e"
    line-strong: "#757575"
    inverse-surface: "#fafafa"
    on-inverse: "#0a0a0a"
    inverse-muted: "#525252"
    inverse-line: "#d4d4d4"
    error: "#ff8a7a"
typography:
  headline-display:
    fontFamily: Geist
    fontSize: 56px
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: -0.04em
  headline-lg:
    fontFamily: Geist
    fontSize: 34px
    fontWeight: 400
    lineHeight: 1.15
    letterSpacing: -0.03em
  headline-md:
    fontFamily: Geist
    fontSize: 22px
    fontWeight: 400
    lineHeight: 1.25
    letterSpacing: -0.02em
  number-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: -0.05em
    fontFeature: '"tnum" 1'
  body-lg:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.55
  body-md:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label-lg:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: 500
    lineHeight: 1.55
  label-md:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1.55
  label-sm:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.5
  body-sm:
    fontFamily: Geist
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: Geist Mono
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.4
  sm:
    headline-display:
      fontFamily: Geist
      fontSize: 38px
      fontWeight: 400
      lineHeight: 1.08
      letterSpacing: -0.04em
    headline-lg:
      fontFamily: Geist
      fontSize: 26px
      fontWeight: 400
      lineHeight: 1.15
      letterSpacing: -0.03em
    number-lg:
      fontFamily: Geist
      fontSize: 40px
      fontWeight: 400
      lineHeight: 1.2
      letterSpacing: -0.05em
rounded:
  sm: 4px
  md: 8px
  lg: 20px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 64px
  gutter: 24px
  container: 1232px
  section: 128px
  bento-gap: 20px
  sm-screen:
    section: 80px
motion:
  state-change:
    duration: 160ms
    delay: 0ms
    timingFunction: ease
  control-move:
    duration: 320ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-enter:
    duration: 700ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: ease-in
  headline-word:
    duration: 600ms
    delay: 45ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  count-up:
    duration: 1200ms
    delay: 80ms
    timingFunction: ease-out
  demo-step:
    duration: 700ms
    delay: 2400ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  ambient-drift:
    duration: 18000ms
    delay: 0ms
    timingFunction: ease-in-out
  marquee:
    duration: 36000ms
    delay: 0ms
    timingFunction: linear
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: 0px 24px
    height: 48px
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
    textColor: "{colors.on-primary}"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    padding: 0px 24px
    height: 48px
  button-small:
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 0px 16px
    height: 40px
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.primary}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: 0px 14px
    height: 48px
  input-error-message:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.error}"
    typography: "{typography.label-md}"
  tag:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    padding: 2px 8px
  tag-solid:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.sm}"
    padding: 2px 8px
  card:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 28px
  card-lead-text:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.secondary}"
    typography: "{typography.headline-md}"
  app-window:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.primary}"
    rounded: "{rounded.md}"
    padding: 20px
  app-window-bar:
    backgroundColor: "{colors.surface-muted}"
    textColor: "{colors.tertiary}"
    height: 32px
  section-inverse:
    backgroundColor: "{colors.inverse-surface}"
    textColor: "{colors.on-inverse}"
  section-inverse-text:
    backgroundColor: "{colors.inverse-surface}"
    textColor: "{colors.inverse-muted}"
  section-inverse-divider:
    backgroundColor: "{colors.inverse-line}"
    height: 1px
  divider:
    backgroundColor: "{colors.line}"
    height: 1px
  control-border:
    backgroundColor: "{colors.line-strong}"
    width: 1px
  progress-track:
    backgroundColor: "{colors.line}"
    height: 6px
  progress-fill:
    backgroundColor: "{colors.primary}"
    height: 6px
  nav-item-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-lg}"
    rounded: "{rounded.sm}"
    height: 44px
---

# Panduan desain

## Penyesuaian untuk Pusat Modul

Bagian ini menang kalau berbeda dari bagian lain di dokumen ini.

- **Jenis aplikasi:** alat kerja guru, bukan halaman pemasaran. Pakai aturan dasbor: tanpa seksi miring, pita berjalan, garis kisi, atau judul kata demi kata.
- **Gerak:** hanya perubahan keadaan 160ms. Karena tidak ada gerak otomatis, tombol "Jeda animasi" belum diperlukan. Tambahkan kalau kelak ada demo yang bergerak.
- **Navigasi:** menu di atas, karena halamannya masih sedikit. Pindah ke menu samping 248px saat editor dan tinjauan dibuat.
- **Jenjang dan status** dibedakan dengan kata dan titik, tidak dengan warna.
- **Token** ada di `web/token.css`. Kode warna tidak boleh muncul di berkas lain.
- **Berkas rujukan** `@mockup/` dan `@referensi-react/` tidak ikut di repositori ini. Jangan mencarinya.
- **Paket gerak dan ikon** (`motion`, `gsap`, `lucide-react`) belum dipasang. Pasang hanya saat ada layar yang membutuhkannya.

- **Dokumen cetak** selalu di atas kertas putih, juga di mode gelap. Susunan bagiannya ada di `skema/format.ts`, gayanya di `web/cetak.css`. Warna kertas di sana adalah satu-satunya pengecualian dari aturan token.

Istilah yang dipakai di antarmuka:

| Istilah | Artinya | Jangan ditulis |
|---|---|---|
| modul | Satu paket rencana, bahan, dan evaluasi | modul ajar digital, konten, materi |
| versi | Isi modul pada satu waktu, misalnya 1.0.0 | revisi, rilis |
| acuan | Capaian atau peraturan yang dipakai modul | regulasi, referensi |
| riset | Ringkasan artikel jurnal dan cara memakainya | literatur, paper |
| tanpa perangkat | Kegiatan unplugged | unplugged, plugged |
| papan interaktif (IFP) | Papan digital di kelas | smartboard, panel |
| murid | Orang yang belajar | siswa, peserta didik |
| penulis, peninjau | Pembuat modul, guru yang memeriksanya | author, reviewer, editor |

## Overview

Tampilannya tenang, rapat, dan percaya diri. Hitam dan putih mengerjakan hampir semuanya. Yang membuat halaman terasa hidup adalah tiruan layar produk yang bergerak, bukan warna atau hiasan.

Tiga sifat yang harus terasa di setiap layar:

- **Jelas:** satu pesan utama per bagian, satu tombol utama per layar.
- **Nyata:** tunjukkan produknya sedang dipakai. Jangan memakai ilustrasi umum atau foto stok.
- **Tenang:** gerak menjelaskan sesuatu, lalu berhenti atau bisa dijeda.

Pembacanya orang Indonesia dengan perangkat, koneksi, dan pengalaman digital yang beragam. Halaman harus tetap terbaca di ponsel murah dan internet lambat.

### Cara memakai dokumen ini

Bagian ini untuk agent atau orang yang membangun aplikasi.

1. Salin berkas ini ke akar repo, lalu sebutkan di `AGENTS.md` atau `CLAUDE.md`: "Baca DESIGN.md sebelum membuat atau mengubah tampilan dan teks antarmuka."
2. Pindahkan nilai di bagian atas berkas ke token proyek, misalnya variabel CSS atau tema Tailwind. Jangan menulis kode warna langsung di komponen.
3. Lihat gambar mockup sebelum menulis kode. Kalau teks dan gambar berbeda, ikuti teks.
4. Pilih bagian halaman yang dibutuhkan aplikasinya. Jangan menyalin semuanya.
5. Ganti isi contoh dengan isi produk yang sebenarnya. Kalau datanya belum ada, tandai sebagai contoh.
6. Selesaikan daftar periksa di akhir dokumen sebelum melaporkan pekerjaan selesai.

Urutan kalau ada aturan yang bertabrakan: aksesibilitas, lalu kejelasan bahasa, lalu token, lalu gaya, lalu gerak.

### Yang ditiru dan yang tidak

Yang diambil dari ruangsuara.app hanya pola umumnya: susunan halaman, garis kisi, judul dua nada, tiruan produk, dan cara geraknya. Nilai ukuran diperkirakan dari tampilan situsnya pada 25 Desember 2026, lalu disesuaikan.

Jangan menyalin logo, nama, kalimat, ilustrasi, foto, testimoni, atau kode situs itu.

### Gambar rujukan

| Gambar | Isi |
|---|---|
| `@mockup/01-beranda-atas.png` | Bagian pembuka, terang |
| `@mockup/02-beranda-fitur.png` | Kartu fitur bento dan garis kisi |
| `@mockup/03-beranda-langkah.png` | Cerita langkah dengan gambar lengket |
| `@mockup/04-beranda-keamanan.png` | Seksi terbalik dan jalur terpisah |
| `@mockup/05-beranda-kelompok.png` | Tab per kelompok pengguna |
| `@mockup/06-beranda-harga.png` | Kalkulator harga |
| `@mockup/07-ponsel.png` | Enam layar ponsel |
| `@mockup/08-dasbor-terang.png` | Dasbor, terang |
| `@mockup/09-dasbor-gelap.png` | Dasbor, gelap |
| `@mockup/10-keadaan-teks.png` | Data kosong, salah isi, hapus, berhasil, memuat, gagal |
| `@mockup/11-beranda-gelap.png` | Bagian pembuka, gelap |
| `@mockup/12-beranda-penuh.png` | Seluruh beranda, terang |
| `@mockup/13-beranda-gelap-penuh.png` | Seluruh beranda, gelap |

## Colors

Semua warna netral, tanpa rona biru atau cokelat. Merah hanya untuk kesalahan.

| Token | Terang | Gelap | Dipakai untuk |
|---|---|---|---|
| `primary` | #0a0a0a | #fafafa | Teks utama, tombol utama, isi grafik |
| `on-primary` | #ffffff | #0a0a0a | Teks di atas `primary` |
| `primary-hover` | #333333 | #d4d4d4 | Tombol utama saat disorot |
| `secondary` | #525252 | #b5b5b5 | Kalimat kedua judul, paragraf |
| `tertiary` | #6b6b6b | #9a9a9a | Keterangan kecil |
| `surface` | #ffffff | #0a0a0a | Latar halaman |
| `surface-muted` | #f5f5f5 | #141414 | Seksi selang-seling, panggung gambar |
| `surface-raised` | #ffffff | #1a1a1a | Kartu dan jendela |
| `line` | #e5e5e5 | #2e2e2e | Garis pemisah dan garis kisi |
| `line-strong` | #8a8a8a | #757575 | Tepi isian, tombol garis, kontrol |
| `inverse-surface` | #0a0a0a | #fafafa | Satu seksi terbalik per halaman |
| `on-inverse` | #fafafa | #0a0a0a | Teks di seksi terbalik |
| `inverse-muted` | #a3a3a3 | #525252 | Paragraf di seksi terbalik |
| `inverse-line` | #2e2e2e | #d4d4d4 | Garis di seksi terbalik |
| `error` | #b42318 | #ff8a7a | Pesan dan tepi isian yang salah |

Aturan pemakaian:

- **Status tidak bergantung pada warna.** Bedakan dengan bentuk dan kata: titik penuh untuk "Hadir", titik kosong untuk "Belum hadir", teks dicoret untuk "Dibatalkan".
- **Grafik:** seri utama memakai `primary`, pembanding memakai `line-strong`. Kalau lebih dari dua seri, beri label langsung di garis atau batangnya, dan bedakan dengan pola garis.
- **Avatar:** bedakan dengan inisial dan tiga isian (putih bertepi, hitam, abu-abu).
- **Kontras:** teks minimal 4,5:1. Tepi kontrol minimal 3:1. Semua pasangan di tabel sudah memenuhi angka itu. `line` tidak memenuhinya, jadi jangan dipakai sebagai satu-satunya tepi isian.
- **Mode gelap** memakai nama token yang sama dengan nilai kolom "Gelap". Jangan membalik warna dengan filter.

### Raster titik

Situs asalnya memakai gradasi warna. Versi hitam putih menggantinya dengan titik cetak dan bayangan abu-abu. Pakai di balik tiruan produk, tidak di balik paragraf.

```css
.raster { position: absolute; inset: 0; pointer-events: none; color: var(--primary); }
.raster::before { /* bayangan lembut */
  content: ''; position: absolute; inset: 0; opacity: 0.1;
  background: radial-gradient(circle at 70% 60%, currentColor, transparent 62%);
}
.raster::after { /* titik berjarak 9px, memudar ke tepi */
  content: ''; position: absolute; inset: 0;
  background: radial-gradient(circle, currentColor 1.1px, transparent 1.4px) 0 0 / 9px 9px;
  mask-image: radial-gradient(circle at 70% 60%, rgb(0 0 0 / 0.6), transparent 58%);
}
```

## Typography

Satu keluarga huruf untuk semuanya: Geist, dengan cadangan `ui-sans-serif, system-ui, sans-serif`. Geist Mono hanya untuk kode tiket, token, dan bukti. Keduanya berlisensi OFL. Pasang dari proyek sendiri, bukan dari server huruf pihak ketiga.

- **Judul besar memakai ketebalan 400**, spasi huruf rapat, dan baris pendek. Kesan kuat datang dari ukuran, bukan dari huruf tebal.
- **Label dan tombol memakai 500.** Ketebalan 600 hanya untuk logo, nomor langkah, dan inisial.
- **Angka yang berubah** memakai angka selebar sama (`font-variant-numeric: tabular-nums`) supaya tidak bergoyang.
- **Lebar paragraf** paling besar 60 karakter. Judul paling besar tiga baris di desktop.
- **Pemenggalan judul:** `text-wrap: balance`.
- Di bawah 768px, pakai grup `sm`. Di antaranya, ukuran boleh mengalir, misalnya `clamp(2.375rem, 4.2vw, 3.5rem)` untuk judul pembuka.

### Judul dua nada

Ciri paling khas dari gaya ini. Satu judul berisi dua kalimat pendek. Kalimat pertama memakai `primary` dan membawa pesan utama. Kalimat kedua memakai `secondary` dan memberi satu alasan atau rincian.

> **Pendaftaran kegiatan yang rapi dari undangan sampai laporan.** Bayar per kegiatan, mulai Rp50.000.

Pakai untuk judul pembuka, judul seksi, dan judul kartu fitur. Kalau kalimat keduanya tidak menambah informasi, hapus.

## Layout

- **Wadah** paling lebar 1232px, tepi 24px di semua ukuran layar.
- **Jarak antarseksi** 128px, atau 80px di bawah 768px. Dari judul ke isi 64px.
- **Garis kisi:** empat kolom garis tegak setebal 1px di balik seksi `surface-muted`, memudar di atas dan bawah. Pakai di dua sampai empat seksi saja.
- **Seksi berselang** antara `surface` dan `surface-muted`. Satu seksi memakai `inverse-surface`.
- **Titik ubah:** 600px, 860px untuk menu, dan 1024px untuk tata dua kolom.

```css
.kisi::before { /* garis kisi empat kolom */
  content: ''; position: absolute; z-index: -1;
  inset: 0 max(24px, (100% - 1232px) / 2);
  background: linear-gradient(90deg, var(--line) 1px, transparent 1px) 0 0 / 25% 100%;
  border-right: 1px solid var(--line);
  mask-image: linear-gradient(transparent, #000 15% 85%, transparent);
}
```

### Susunan halaman produk

Pakai urutan ini sebagai titik awal. Setiap bagian menjawab satu pertanyaan pembaca. Lewati bagian yang belum punya isi nyata.

| No. | Bagian | Pertanyaan pembaca | Isi |
|---|---|---|---|
| 1 | Pembuka | Ini apa, untuk siapa? | Satu baris bukti, judul dua nada, dua tombol, tombol jeda, panggung produk |
| 2 | Logo | Siapa yang memakai? | Pita logo berjalan. Hanya logo yang diizinkan |
| 3 | Fitur | Bisa apa saja? | Bento enam kartu |
| 4 | Angka | Seberapa terbukti? | Empat angka dengan keterangan |
| 5 | Cara kerja | Bagaimana memulainya? | Tiga sampai lima langkah, gambar lengket |
| 6 | Keamanan | Apakah dataku aman? | Seksi terbalik, jalur terpisah, enam butir |
| 7 | Kelompok pengguna | Apakah cocok untukku? | Tab, tiga butir, satu gambar |
| 8 | Harga | Berapa biayanya? | Kalkulator, total, tombol |
| 9 | Testimoni | Apa kata pengguna lain? | Kutipan asli dengan nama dan izin |
| 10 | Pertanyaan | Apa yang masih mengganjal? | Tiga sampai enam akordeon |
| 11 | Penutup | Apa langkahku? | Satu judul, satu kalimat, dua tombol |
| 12 | Kaki halaman | Di mana sisanya? | Tautan, kebijakan, kontak |

Mockup sengaja tidak memuat testimoni karena belum ada kutipan nyata.

### Bento

Kisi 12 kolom dengan jarak 20px. Lebar tiga baris: 7 dan 5, 4 dan 8, 6 dan 6. Di bawah 1024px semua kartu selebar layar.

Setiap kartu berisi judul dua nada di atas dan tiruan layar di bawah. Tiruan boleh terpotong tepi bawah kartu, tetapi tidak boleh terpotong di tengah kata.

### Seksi terbalik

Pakai sekali per halaman, untuk hal yang paling butuh kepercayaan. Tepinya miring 7vw ke dua arah.

```css
.miring {
  clip-path: polygon(0 7vw, 100% 0, 100% calc(100% - 7vw), 0 100%);
  padding-block: calc(7vw + 96px);
  background: var(--inverse-surface); color: var(--on-inverse);
}
```

### Dasbor

- Menu samping 248px di desktop. Di bawah 1024px pindah ke bilah bawah dengan paling banyak lima menu, masing-masing berisi ikon dan kata.
- Isi memakai latar `surface-muted` dengan kartu `surface-raised`. Jarak antarkartu 16px, tepi 32px atau 24px di ponsel.
- Urutannya: judul dan tindakan, angka ringkas, lalu tabel dan rincian. Angka yang butuh tindakan harus punya tombolnya di dekatnya.
- Tabel di ponsel cukup memuat dua kolom terpenting. Sisanya dibuka di halaman rincian.
- Dasbor tidak memakai garis kisi, seksi miring, pita berjalan, atau judul kata demi kata.

## Elevation & Depth

Kedalaman datang dari garis 1px dan beda abu-abu, bukan dari banyak bayangan.

| Tingkat | Tanda | Dipakai untuk |
|---|---|---|
| 0 | Tanpa garis | Teks di latar halaman |
| 1 | Garis `line` | Kartu, tabel, isian |
| 2 | Garis `line` dan bayangan mengambang | Tiruan layar, dialog, kalkulator harga |

Bayangan mengambang: `0 24px 48px -16px rgb(0 0 0 / 0.22), 0 2px 6px rgb(0 0 0 / 0.06)`. Mode gelap: `0 24px 48px -16px rgb(0 0 0 / 0.8)`. Latar di balik dialog: hitam 55%.

Kepala halaman menempel di atas dengan latar 88% dan kabur 12px.

## Shapes

- **4px** untuk semua yang ditekan atau diisi: tombol, isian, tanda, nomor langkah.
- **8px** untuk kartu, jendela, dan panggung.
- **20px** hanya untuk kotak penutup.
- **Bulat penuh** hanya untuk avatar, titik status, dan pegangan penggeser. Jangan membuat tombol berbentuk pil.
- Ikon garis setebal 2px, ukuran 16 sampai 20px, dari satu set saja. Contoh memakai Lucide.

## Motion & Micro-interaction

Gerak dipakai untuk menunjukkan sebab akibat: peserta masuk, angka naik, data terpisah. Kalau geraknya dihapus dan tidak ada arti yang hilang, pertimbangkan untuk tidak memakainya.

### Aturan wajib

1. **Hormati setelan perangkat.** Saat `prefers-reduced-motion: reduce` aktif, tidak ada perpindahan tempat, putaran, atau pengulangan. Isi langsung tampil di keadaan akhir.
2. **Sediakan tombol "Jeda animasi"** di layar pertama. Gerak otomatis yang lebih dari 5 detik harus bisa dihentikan ([WCAG 2.2.2](https://www.w3.org/WAI/WCAG21/Understanding/pause-stop-hide.html)). Satu tombol menghentikan semuanya.
3. **Hanya ubah `transform`, `opacity`, dan `filter` ringan.** Jangan menganimasikan lebar, tinggi, atau posisi `top`. Pengecualiannya tinggi akordeon.
4. **Jalankan demo hanya saat terlihat,** paling sedikit 40% bagiannya di layar.
5. **Paling banyak satu panggung bergerak dan satu pita** dalam satu layar.
6. **Isi tetap ada tanpa JavaScript.** Keadaan awal yang tersembunyi dipasang oleh skrip, bukan oleh HTML dari server.
7. **Tiruan layar disembunyikan dari pembaca layar** dengan `aria-hidden="true"`. Artinya harus sudah ada di teks sebelahnya.

### Sebelas pola

"Diam" adalah keadaan saat dijeda atau saat perangkat meminta gerak minimal.

| Kode | Pola | Pemicu | Nilai | Diam |
|---|---|---|---|---|
| G1 | Judul kata demi kata | 30% terlihat, sekali | Tiap kata: opacity 0 ke 1, naik 0.25em, kabur 8px ke 0. 600ms, jeda antarkata 45ms | Langsung tampil |
| G2 | Isi muncul | 15% terlihat, sekali | Opacity 0 ke 1, naik 16px. 700ms, jeda antarbutir 80ms | Langsung tampil |
| G3 | Latar melayang | Terus | Dua bayangan radial 620px, geser 64px dan 48px, skala 1.1. 18 detik bolak-balik | Berhenti |
| G4 | Panggung miring | Kursor tetikus | `perspective` 1400px. Putar Y -14 sampai -8 derajat, X 6 sampai 2 derajat. Pegas 120, redam 20 | Miring tetap. Di ponsel datar |
| G5 | Demo berulang | 40% terlihat | Satu perubahan tiap 2,4 detik. Isian kode tiap 0,7 detik | Berhenti di hasil akhir |
| G6 | Tumpukan kabar | 40% terlihat | Tiap 2,8 detik. Kartu baru naik 40px. Kartu lama mundur 12px dan mengecil 6% per tingkat. Tiga kartu, hanya kartu depan yang bertulisan | Kartu terakhir tetap |
| G7 | Pita logo | Terus | Geser 50% dari jalur yang digandakan. 36 detik, linear. Berhenti saat disorot | Berhenti |
| G8 | Angka naik | Terlihat, sekali | 0 ke nilai akhir dalam 1,2 detik | Angka akhir |
| G9 | Cerita langkah | Posisi gulir | Langkah aktif saat melewati tengah layar. Garis tumbuh mengikuti gulir. Gambar berganti: opacity, naik 24px, skala 0.98. Di ponsel gambar masuk ke tiap langkah | Gambar berganti tanpa geser |
| G10 | Jalur terpisah | Terus | Titik masuk ke inti pada 0 sampai 40% waktu, lalu dua titik keluar sampai 92%. Putaran 4 detik | Titik di ujung jalur |
| G11 | Kontrol kecil | Klik, sorot, papan ketik | Garis tab dan jempol sakelar bergeser 320ms. Tanda tambah berputar 45 derajat. Panah tombol bergeser 3px dalam 160ms | Langsung berpindah |

Catatan agar tidak salah:

- **G1:** simpan spasi di luar elemen kata. Jangan memecah per huruf, karena pembaca layar bisa mengejanya.
- **G4:** jangan ikuti sentuhan, hanya tetikus.
- **G6:** kartu harus berlatar penuh. Kalau tembus pandang, tulisannya bertumpuk saat berganti.
- **G8:** tulis angka akhir di HTML untuk pembaca layar dan sembunyikan angka yang berjalan. Jangan pernah menampilkan angka negatif atau melewati nilai akhir.
- **G9:** jangan mengunci gulir. Pembaca tetap menentukan kecepatannya sendiri.
- **G11:** gunakan `radio`, `details`, dan `role="tablist"` asli supaya papan ketik tetap bekerja.

### Saklar jeda dan gerak minimal

Ini cukup untuk semua gerak CSS. Gerak dari pustaka JavaScript harus membaca saklar yang sama.

```css
[data-motion='off'] :is(*, *::before, *::after) {
  animation: none !important; transition: none !important;
}
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition-duration: 1ms !important; }
}
```

### Pilih alat paling ringan yang cukup

| Kebutuhan | Alat |
|---|---|
| G3, G7, G10, G11, sorot, akordeon | CSS |
| G2, G8, demo sederhana | CSS dan `IntersectionObserver`, atau pustaka |
| G4, G6, G9, tata letak yang berpindah | Pustaka animasi, misalnya Motion |
| Garis waktu panjang, gulir yang dikunci, teks rumit | GSAP |
| Pindah halaman | View Transitions |

Contoh kerja untuk semua pola ada di folder `referensi-react`. Mulai dari `@referensi-react/src/gerak/Gerak.tsx` untuk saklarnya, `@referensi-react/src/gerak/Panggung.tsx` untuk G4 dan G6, `@referensi-react/src/gerak/Langkah.tsx` untuk G9, `@referensi-react/src/gerak/Teks.tsx` untuk G1, G2, dan G8, serta `@referensi-react/src/gerak/JalurPisah.tsx` untuk G10. Kodenya React, tetapi nilai dan urutannya berlaku di framework lain.

## Voice & Content Strategy

Teks adalah bagian dari desain. Terapkan aturan ini pada setiap tombol, pesan, judul, email, dan dokumen berbahasa Indonesia.

Aturan di bagian ini ditulis ulang dan diringkas dari gagasan [bahasa-indonesia-plain karya orepras](https://gist.github.com/orepras/3e1ca8974fc51d11825f142fa6a66635), lalu disesuaikan untuk antarmuka.

- **Suara:** jelas, hangat, dan tenang. Seperti rekan kerja yang paham, bukan brosur dan bukan surat dinas.
- **Sapaan:** "kamu" untuk pembaca dan "kami" untuk tim. Kalau produkmu memilih "Anda", pakai "Anda" di semua tempat. Jangan mencampur keduanya.
- **Huruf besar:** hanya di awal kalimat dan nama. Berlaku untuk judul, tombol, menu, dan tab. Tulis "Buat kegiatan", bukan "Buat Kegiatan" atau "BUAT KEGIATAN".

### Cara menulis kalimat

1. Tentukan dulu apa yang ingin dilakukan pembaca. Taruh jawabannya di kalimat pertama.
2. Satu kalimat, satu gagasan. Usahakan 12 sampai 20 kata, paling panjang 25.
3. Pakai kalimat aktif dan sebut pelakunya. "Panitia memeriksa tiket", bukan "Dilakukan pemeriksaan tiket".
4. Pakai kata sehari-hari dan rincian nyata. Nama, angka, dan contoh lebih berguna daripada sifat.
5. Hapus kata yang tidak menambah arti, seperti "sangat", "tentunya", atau "secara".
6. Hindari kiasan dan slogan, seperti "solusi terbaik", "satu klik saja", atau "revolusioner".

| Hindari | Tulis |
|---|---|
| memanfaatkan, menggunakan fasilitas | memakai, gunakan |
| memfasilitasi | membantu |
| dalam rangka, guna | supaya, untuk |
| melakukan pendaftaran | mendaftar |
| apabila, jikalau | kalau, jika |
| telah berhasil dilakukan | sudah tersimpan |
| login, submit, upload, download | masuk, kirim, unggah, unduh |
| dashboard, dedicated, live | dasbor, khusus, langsung |

Istilah asing boleh dipakai kalau pembaca memang memakainya, misalnya "email", "Excel", atau "QRIS".

### Tulis satu istilah untuk satu hal

Buat daftar istilah produk di awal proyek, lalu pakai terus. Contoh untuk mockup:

| Istilah | Artinya | Jangan ditulis |
|---|---|---|
| kegiatan | Acara yang dibuat panitia | event, acara, agenda |
| peserta | Orang yang mendaftar | user, pengguna, member |
| panitia | Orang yang mengelola kegiatan | admin, operator |
| tiket | Bukti untuk masuk | token, pass |
| kode tiket | Lima huruf dan angka di tiket | PIN, kode unik |

### Teks antarmuka

| Tempat | Aturan | Contoh |
|---|---|---|
| Tombol | Kata kerja dan hasilnya, satu sampai tiga kata | "Terbitkan laporan" |
| Label isian | Di atas isian, selalu terlihat | "Nama lengkap" |
| Teks di dalam isian | Hanya contoh format | "Contoh: 0812 3456 7890" |
| Data kosong | Sebut keadaannya, lalu langkah pertama | "Belum ada peserta. Tambahkan satu per satu, atau impor daftar dari Excel." |
| Berhasil | Sebut apa yang terjadi dan apa berikutnya | "Pendaftaranmu tercatat. Tiket dikirim ke yosef@email.com." |
| Salah isi | Sebut yang kurang dan contohnya, dekat isiannya | "Alamat email belum lengkap. Contoh: nama@email.com" |
| Gagal | Apa yang terjadi, apakah data aman, lalu langkahnya | "Daftar belum bisa dimuat. Data kamu aman. Periksa sambungan internet, lalu coba lagi." |
| Hapus | Judul menyebut jumlah, isi menyebut akibat, tombol mengulang tindakan | "Hapus 12 peserta?" dengan tombol "Batal" dan "Hapus 12 peserta" |
| Memuat lama | Sebut yang sedang dikerjakan dan kemajuannya | "Mengimpor 150 dari 450" |
| Bantuan singkat | Satu kalimat | "Kode ini ada di email tiketmu." |
| Tautan | Sebut tujuannya | "Baca cara data dijaga", bukan "klik di sini" |
| Izin perangkat | Alasan dulu, baru minta izin | "Kamera dipakai untuk memindai tiket." |

Tulis kesalahan tanpa menyalahkan. Jangan memakai "Anda salah", "input tidak valid", "Oops", atau kode kesalahan tanpa penjelasan.

### Angka, tanggal, dan tanda baca

- **Rupiah:** `Rp75.000`, `Rp5 miliar`. Tanpa spasi setelah Rp dan tanpa `,00`.
- **Ribuan dan desimal:** `1.500.000` dan `4,5`.
- **Persen:** `50%`, disertai arti jumlahnya. "71%, atau 318 dari 450 peserta."
- **Tanggal:** `4 Juni 2026`. Jangan memakai `04/06/26`.
- **Jam:** `pukul 10.00`, tambahkan WIB, WITA, atau WIT kalau pesertanya lintas wilayah. Tulis "tengah hari" atau "tengah malam" untuk 12.00 dan 00.00 yang membingungkan.
- **Rentang:** "10 sampai 20", bukan "10-20".
- **Waktu:** "5 detik", bukan "5 dtk".
- **Kata hubung:** "dan", bukan "&". Tulis "misalnya" dan "dan lain-lain" secara utuh.
- **Tanda seru:** paling banyak satu dalam satu layar, dan jangan di pesan kesalahan.
- **Banyak angka:** jangan menumpuk lebih dari dua angka dalam satu kalimat. Pakai daftar atau tabel, dan tunjukkan hitungannya.

### Hormati pembaca

- Sebut orangnya dulu, bukan keadaannya. "Peserta dengan disabilitas netra", bukan "penderita".
- Untuk topik berat, seperti pengaduan atau kekerasan, tulis dengan tenang. Beri pilihan, jelaskan siapa yang membaca, dan jangan meminta rincian yang tidak perlu.
- Jangan membuat desakan palsu, seperti hitung mundur yang tidak nyata atau "Sisa 2 kursi" yang tidak benar.
- Pakai contoh nama dan tempat dari berbagai daerah, tidak hanya Jakarta.
- Jangan menganggap semua orang punya nama belakang, ponsel baru, atau internet cepat.

### Periksa dengan RASA

Baca teks empat kali, satu huruf setiap kali, sesuai urutan ini.

1. **Ritmis:** baca keras-keras. Potong kalimat yang membuatmu kehabisan napas, dan variasikan panjangnya.
2. **Akurat:** cocokkan fakta, angka, nama tombol, dan ejaan dengan produk yang sebenarnya.
3. **Sarat makna:** hapus setiap kalimat yang tidak membantu pembaca memutuskan atau bertindak.
4. **Alami:** ganti kalimat yang tidak akan kamu ucapkan kepada rekan kerja.

## Components

Semua yang bisa ditekan tingginya paling sedikit 44px di ponsel. Fokus papan ketik selalu terlihat: garis 2px `primary` dengan jarak 3px.

- **Tombol utama:** satu per layar. Panah kanan hanya untuk pindah halaman. Sorot memakai `primary-hover`. Saat mengirim, lebarnya tetap dan labelnya menjadi "Mengirim…". Jangan mematikan tombol tanpa alasan yang tertulis.
- **Tombol garis:** tindakan kedua, dengan tepi `line-strong`. Tinggi sama dengan tombol utama di sebelahnya.
- **Isian:** label di atas, tepi `line-strong`. Saat salah, tepi `error`, ikon, dan pesan di bawahnya. Hubungkan pesan dengan `aria-describedby` dan `aria-invalid`.
- **Tanda:** teks pendek dengan tepi 4px. Versi isi hitam hanya untuk "Baru" atau hitungan penting.
- **Kartu fitur:** judul dua nada, lalu tiruan layar di atas raster titik. Seluruh kartu tidak perlu bisa ditekan kalau tidak ada halaman tujuannya.
- **Jendela tiruan:** bilah 32px dengan tiga titik abu-abu dan alamat. Isinya dibuat dari HTML, bukan gambar, supaya tajam dan ikut mode gelap.
- **Ponsel tiruan:** 236 kali 470px, tepi hitam, sudut 36px. Tampilkan satu layar dengan satu tindakan.
- **Tab:** garis bawah 2px yang bergeser. Panah kiri dan kanan memindahkan fokus. Di ponsel barisnya bisa digulir ke samping.
- **Sakelar pilihan:** untuk dua atau tiga pilihan. Dibuat dari `radio` dengan jempol putih yang bergeser.
- **Penggeser:** `input` jenis `range` asli. Nilainya selalu tertulis, dan batas bawah serta atas terlihat.
- **Kalkulator harga:** jumlah, pilihan, lalu total dan harga per satuan. Umumkan total dengan `aria-live="polite"`.
- **Akordeon:** `details` dan `summary` asli, tinggi baris 76px. Jawaban pertama tidak perlu terbuka.
- **Batang dan cincin kemajuan:** tebal 6 dan 7px, selalu bersama angkanya.
- **Tabel:** garis mendatar saja, tinggi baris 60px, angka selebar sama. Sel kosong berisi kata, misalnya "Belum ada", bukan tanda hubung.
- **Dialog:** hanya untuk keputusan yang tidak bisa dibatalkan. Pakai `dialog` asli. Tombol "Batal" di kiri, tindakan di kanan.
- **Kerangka saat memuat:** bentuknya mengikuti isi aslinya. Tampilkan setelah 300ms supaya tidak berkedip.

Contoh kode: `@referensi-react/src/gaya/komponen.css` dan `@referensi-react/src/komponen/Dasar.tsx`.

## Do's and Don'ts

Lakukan:

- Pakai satu tombol utama dan satu panggung bergerak per layar.
- Tunjukkan produk dengan data contoh yang masuk akal dan saling cocok.
- Beri judul dua nada pada setiap seksi, lalu berhenti menjelaskan.
- Uji di lebar 390px, dengan papan ketik, dan dengan gerak minimal.
- Tulis "contoh" pada nama, angka, atau logo yang belum nyata.

Jangan:

- Jangan menambah warna aksen. Kalau butuh penekanan, pakai ukuran, isi hitam, atau ruang kosong.
- Jangan memakai abu-abu lebih muda dari `tertiary` untuk teks.
- Jangan membuat testimoni, logo pengguna, atau angka pencapaian karangan.
- Jangan menaruh teks penting di dalam gambar.
- Jangan mengunci gulir atau mengubah kecepatannya di dasbor dan formulir.
- Jangan mengulang kelemahan situs asalnya: gerak tanpa tombol jeda, angka negatif saat menghitung naik, gambar artikel yang memotong tulisan, dan sapaan yang bercampur.

## Kompatibilitas teknologi

Desain ini hanya butuh HTML, CSS, dan sedikit JavaScript. Versi di bawah dicek di npm pada 25 Desember 2026. Periksa lagi sebelum memasang.

### Pilihan utama untuk React

| Kebutuhan | Paket | Versi | Catatan |
|---|---|---|---|
| Dasar | `react` | 19.3.1 | `<ViewTransition>` sudah stabil sejak [19.3](https://react.dev/blog/2026/09/09/react-19-3) |
| Build | `vite` | 8.4.6 | Cocok untuk aplikasi dengan backend terpisah |
| Gerak | `motion` | 15.0.3 | Impor dari `motion/react`. Pakai ini dulu |
| Garis waktu rumit | `gsap`, `@gsap/react` | 3.15.1, 2.1.2 | Gratis termasuk komersial, bukan lisensi sumber terbuka |
| Gulir halus | `lenis` | 1.3.32 | Opsional, hanya untuk halaman pemasaran |
| Gaya | `tailwindcss` | 4.3.5 | Opsional. Token bisa diekspor dari berkas ini |
| Komponen dasar | `@base-ui/react` atau `radix-ui` | 1.10.0, 1.9.1 | Untuk dialog, menu, dan pilihan yang ramah papan ketik |
| Kumpulan komponen | `shadcn` | 4.24.1 | Ganti temanya dengan token ini |
| Ikon | `lucide-react` | 1.96.0 | Satu set ikon saja |
| Huruf | `@fontsource-variable/geist` | 5.3.1 | Dipasang di proyek sendiri |

Untuk Motion, bungkus aplikasi dengan `MotionConfig` dan setel `reducedMotion="user"`. Saat tombol jeda ditekan, ubah menjadi `"always"`. Setelan ini hanya mematikan perpindahan, jadi demo yang memakai pengatur waktu tetap harus dihentikan sendiri. Pakai Motion atau GSAP untuk satu elemen, jangan keduanya.

### Kerangka React

| Kerangka | Versi | Cocok untuk |
|---|---|---|
| Vite dengan React Router atau TanStack Router | 8.5.5, 1.172.1 | Dasbor dan aplikasi setelah masuk |
| Next.js | 16.5.3 | Situs yang butuh render di server. Komponen gerak diberi `'use client'` |
| TanStack Start | 1.170.3 | React penuh dengan server sendiri. Butuh Vite 8 dan Node 22.12 |
| Astro dengan React | 7.5.3 | Situs pemasaran yang sebagian besar diam |

Di kerangka yang merender di server, Motion menulis keadaan awal yang tersembunyi ke HTML. Tambahkan gaya di dalam `<noscript>` yang menampilkan semua isi, supaya halaman tetap terbaca tanpa JavaScript.

### Backend yang kamu pakai

[Inertia](https://laravel.com/inertia/docs) memungkinkan frontend React yang sama dipakai di ketiganya, tanpa membuat API terpisah untuk setiap halaman.

| Backend | Versi | Cara menyambung |
|---|---|---|
| Laravel | Inertia 3 | Starter kit React resmi, `@inertiajs/react` 3.12.0 |
| AdonisJS | 7.7.2 | `@adonisjs/inertia` 5.0.6. Butuh Node 24 |
| Hono | 5.0.5 | `@hono/inertia` 0.8.1, atau Vite sebagai aplikasi terpisah dengan API Hono. Butuh Node 22.12 |

Pilih API terpisah kalau aplikasi ponsel atau pihak lain juga memakai datanya.

### Framework lain

Token, CSS, dan nilai gerak berlaku tanpa perubahan di Vue 3.5, Svelte 5, Solid 2, Astro 7, Blade, atau HTML biasa. Yang berbeda hanya cara memasang geraknya. Vue bisa memakai Motion versi Vue, sedangkan Svelte dan HTML biasa bisa memakai CSS, Motion versi JavaScript, atau GSAP.

### Dukungan browser

- **Gerak mengikuti gulir dari CSS** tersedia di Chrome dan Edge 115, Safari 26, serta [Firefox 159](https://www.infoq.com/news/2026/12/firefox-159-scroll-animations/). Tulis di dalam `@supports (animation-timeline: view())` dan pastikan isi tetap terlihat tanpanya.
- **Tinggi akordeon yang halus** memakai `::details-content` dan `interpolate-size`. Di browser yang belum mendukung, akordeon langsung terbuka.
- Contoh React di paket ini diuji di Chromium. Safari dan Firefox belum diuji.

### Mengubah berkas ini menjadi token

```bash
npx @google/design.md lint DESIGN.md
npx @google/design.md export --format css-tailwind DESIGN.md
npx @google/design.md export --format dtcg DESIGN.md
```

Format berkas ini mengikuti spesifikasi DESIGN.md dari Google Labs, versi alpha. Pemeriksa akan memberi 15 peringatan `orphaned-tokens` untuk grup `dark`. Itu wajar, karena komponennya memakai nama token yang sama di kedua mode.

## Daftar periksa

Kerjakan semua sebelum melaporkan selesai. Tulis bagian yang tidak bisa diuji.

**Tampilan**

- [ ] Tidak ada kode warna di luar token, dan tidak ada warna selain netral serta `error`.
- [ ] Satu tombol utama per layar dan satu seksi terbalik per halaman.
- [ ] Tidak ada gulir ke samping di lebar 390px dan 1440px.
- [ ] Mode terang dan gelap sama-sama terbaca.

**Gerak**

- [ ] Tombol jeda menghentikan semua gerak, termasuk demo dan pita.
- [ ] Dengan gerak minimal, semua isi tampil dan tidak ada yang berulang.
- [ ] Tidak ada tulisan yang bertumpuk atau angka yang melewati nilai akhir.

**Akses**

- [ ] Semua fungsi bisa dipakai dengan papan ketik, dan fokusnya terlihat.
- [ ] Isian punya label, dan pesan kesalahan terhubung ke isiannya.
- [ ] Hanya ada satu `h1`, dan urutan judul tidak melompat.

**Bahasa**

- [ ] Sapaan dan istilah sama di semua layar.
- [ ] Setiap keadaan punya teks: kosong, memuat, berhasil, salah isi, gagal.
- [ ] Angka, tanggal, dan rupiah mengikuti format di dokumen ini.
- [ ] Teks sudah dibaca dengan empat langkah RASA.
- [ ] Tidak ada testimoni, logo, atau angka karangan yang tampak nyata.
