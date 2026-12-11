-- 🧑‍🏫 Dağ Okçuluk eğitmen girişi (v547, 2026-12-11) — Milo'daki (migrations_milo/0013 + 0014) ile aynı tablolar.
ALTER TABLE kullanicilar ADD COLUMN durum TEXT;      -- 'bekliyor' = başvuru (aktif=0), onayda NULL
ALTER TABLE kullanicilar ADD COLUMN telefon TEXT;
CREATE TABLE IF NOT EXISTS egitmen_saat (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  kullanici_id  INTEGER NOT NULL,
  ad            TEXT NOT NULL,
  tarih         TEXT NOT NULL,
  giris         TEXT NOT NULL,
  cikis         TEXT,
  not_metin     TEXT,
  elle          INTEGER NOT NULL DEFAULT 0,
  olusturma     INTEGER NOT NULL,
  guncelleyen   TEXT
);
CREATE INDEX IF NOT EXISTS idx_egitmen_saat_tarih ON egitmen_saat (tarih);
CREATE INDEX IF NOT EXISTS idx_egitmen_saat_kisi ON egitmen_saat (kullanici_id, tarih);
CREATE TABLE IF NOT EXISTS egitmen_izin (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  kullanici_id  INTEGER NOT NULL,
  ad            TEXT NOT NULL,
  bas           TEXT NOT NULL,
  bit           TEXT NOT NULL,
  tur           TEXT NOT NULL,      -- izin | gec | erken | rapor
  neden         TEXT,
  durum         TEXT NOT NULL DEFAULT 'bekliyor',  -- bekliyor | tamam | red
  olusturma     INTEGER NOT NULL,
  karar_veren   TEXT,
  karar_zaman   INTEGER
);
CREATE INDEX IF NOT EXISTS idx_egitmen_izin_tarih ON egitmen_izin (bit, bas);
CREATE TABLE IF NOT EXISTS egitmen_ay_onay (
  ay            TEXT NOT NULL,
  kullanici_id  INTEGER NOT NULL,
  onaylayan     TEXT,
  zaman         INTEGER NOT NULL,
  toplam_dk     INTEGER,
  gun           INTEGER,
  PRIMARY KEY (ay, kullanici_id)
);
