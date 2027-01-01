-- 💰 Kulüp / Kişisel (v689, 2027-01-01): 1 = yöneticinin kişisel parası, kulüp raporlarına ve kasaya girmez. Eski kayıtlar Kulüp (kullanıcı kararı).
ALTER TABLE gider ADD COLUMN kisisel INTEGER NOT NULL DEFAULT 0;
ALTER TABLE gelir ADD COLUMN kisisel INTEGER NOT NULL DEFAULT 0;
