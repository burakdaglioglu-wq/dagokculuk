-- 🧑‍🏫 Eğitmen girişi (v546, 2026-12-11): kendi kaydı (başvuru → yönetici onayı), giriş/çıkış saatleri, yoklamayı kim aldı.
ALTER TABLE kullanicilar ADD COLUMN durum TEXT;      -- 'bekliyor' = başvuru (aktif=0), onayda NULL
ALTER TABLE kullanicilar ADD COLUMN telefon TEXT;
ALTER TABLE attendance_auto ADD COLUMN giren TEXT;   -- yoklamayı işaretleyen hesap adı
CREATE TABLE IF NOT EXISTS egitmen_saat (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  kullanici_id  INTEGER NOT NULL,
  ad            TEXT NOT NULL,
  tarih         TEXT NOT NULL,      -- YYYY-AA-GG (Türkiye)
  giris         TEXT NOT NULL,      -- SS:DD
  cikis         TEXT,               -- NULL = salonda / çıkış girilmemiş
  not_metin     TEXT,
  elle          INTEGER NOT NULL DEFAULT 0,
  olusturma     INTEGER NOT NULL,
  guncelleyen   TEXT
);
CREATE INDEX IF NOT EXISTS idx_egitmen_saat_tarih ON egitmen_saat (tarih);
CREATE INDEX IF NOT EXISTS idx_egitmen_saat_kisi ON egitmen_saat (kullanici_id, tarih);
