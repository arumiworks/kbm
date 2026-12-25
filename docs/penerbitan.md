# Penerbitan

Setiap perubahan di `main` diuji, lalu diterbitkan ke Cloudflare oleh GitHub Actions. Penyiapan ini cukup sekali.

1. Buat akun Cloudflare gratis. Paket gratisnya sudah memuat Workers dan D1.
2. Buka **Workers & Pages** satu kali supaya alamat `workers.dev` milikmu dibuat. Salin **Account ID** dari halaman itu.
3. Buka **My Profile**, **API Tokens**, lalu **Create Token**. Mulai dari templat **Edit Cloudflare Workers**, dan tambahkan izin **Account, D1, Edit**.
4. Di GitHub, buka **Settings**, **Secrets and variables**, **Actions**. Tambahkan dua rahasia:
   - `CLOUDFLARE_API_TOKEN`
   - `CLOUDFLARE_ACCOUNT_ID`
5. Siapkan B2 untuk gambar:
   1. Buat akun Backblaze B2 dan sebuah bucket. Pilih **Private**, karena bucket publik meminta riwayat pembayaran.
   2. Salin **Endpoint** di rincian bucket, misalnya `s3.us-west-004.backblazeb2.com`.
   3. Buka **Application Keys**, buat kunci baru yang hanya berlaku untuk bucket itu, dengan akses **Read and Write**. Kuncinya hanya tampil sekali.
   4. Tambahkan empat rahasia di GitHub: `B2_ENDPOINT`, `B2_BUCKET`, `B2_KEY_ID`, dan `B2_APP_KEY`.
6. Buka **Actions**, pilih **Terbitkan**, lalu **Run workflow**.

Database D1 dibuat otomatis pada penerbitan pertama. Selama rahasia Cloudflare belum diisi, uji tetap berjalan dan penerbitan dilewati dengan peringatan. Selama rahasia B2 belum diisi, aplikasi tetap terbit tanpa gambar.

Disarankan: di **Settings**, **Rules**, lindungi `main` supaya hanya menerima pull request yang lolos **Uji**. Di repositori privat, fitur ini mungkin butuh paket GitHub berbayar.

## Membatalkan penerbitan

Batalkan commit-nya dengan `git revert` lewat pull request. Modul yang sudah terbit tidak bisa dihapus, jadi ubah statusnya menjadi `arsip` atau buat versi perbaikan.
