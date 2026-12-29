-- 🏢 Şirket yönetimi (v669): DAĞ ile aynı tablo + Milo'nun gelir ve gider defteri (DAĞ'daki gider / gelir tablolarıyla aynı alanlar).
CREATE TABLE IF NOT EXISTS isletme (k TEXT PRIMARY KEY, v TEXT NOT NULL, t INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS gider (id TEXT PRIMARY KEY, tarih TEXT NOT NULL, kategori TEXT NOT NULL, aciklama TEXT, tutar REAL NOT NULL, giren TEXT, t INTEGER NOT NULL, yontem TEXT, personel TEXT, duzenli TEXT);
CREATE INDEX IF NOT EXISTS idx_gider_tarih ON gider(tarih);
CREATE UNIQUE INDEX IF NOT EXISTS idx_gider_duzenli ON gider(duzenli) WHERE duzenli IS NOT NULL;
CREATE TABLE IF NOT EXISTS gelir (id TEXT PRIMARY KEY, tarih TEXT NOT NULL, kategori TEXT NOT NULL, aciklama TEXT, tutar REAL NOT NULL, yontem TEXT, sporcu TEXT, giren TEXT, t INTEGER NOT NULL, personel TEXT);
CREATE INDEX IF NOT EXISTS idx_gelir_tarih ON gelir(tarih);
