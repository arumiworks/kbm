-- Modul dengan inti yang sama adalah pilihan pendekatan untuk bahasan yang sama.
ALTER TABLE modul ADD COLUMN inti TEXT;
ALTER TABLE modul ADD COLUMN varian TEXT;
ALTER TABLE modul ADD COLUMN cocok TEXT;
CREATE INDEX modul_inti ON modul (inti);
