-- Sidik SHA-256 dari isi, supaya aplikasi penerima tahu apa yang berubah tanpa mengunduh semuanya.
ALTER TABLE ujian ADD COLUMN sidik TEXT NOT NULL DEFAULT '';
ALTER TABLE speaking ADD COLUMN sidik TEXT NOT NULL DEFAULT '';
