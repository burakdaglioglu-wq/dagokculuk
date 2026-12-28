-- 💰 Para bölümü (v652, 2026-12-28): giderde ödeme yöntemi (kasa: nakit / banka), hangi eğitmene ödendiği (personnel.id) ve hangi
-- düzenli ödemenin hangi ayı olduğu ("<id>|YYYY-MM"; iki cihazdan aynı kira iki kez yazılamaz). Eğitmenden alınan para gelirde.
ALTER TABLE gider ADD COLUMN yontem TEXT;
ALTER TABLE gider ADD COLUMN personel TEXT;
ALTER TABLE gider ADD COLUMN duzenli TEXT;
ALTER TABLE gelir ADD COLUMN personel TEXT;
CREATE UNIQUE INDEX idx_gider_duzenli ON gider(duzenli) WHERE duzenli IS NOT NULL;
CREATE INDEX idx_gider_personel ON gider(personel);
