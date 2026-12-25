-- CP resmi untuk fase kelas itu, jam menurut struktur kurikulum, dan nama naskahnya.
ALTER TABLE peta ADD COLUMN capaian TEXT NOT NULL DEFAULT '[]';
ALTER TABLE peta ADD COLUMN jam_resmi INTEGER;
ALTER TABLE peta ADD COLUMN naskah TEXT NOT NULL DEFAULT '[]';
