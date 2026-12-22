-- v612 (2026-12-23) Kim nerede: oturumun konumu (Cloudflare şehir + ağ), IP'si ve o cihazdan yapılan işlem sayıları.
ALTER TABLE oturumlar ADD COLUMN yer TEXT;
ALTER TABLE oturumlar ADD COLUMN ip TEXT;
ALTER TABLE oturumlar ADD COLUMN hareket TEXT;
ALTER TABLE oturumlar ADD COLUMN son_islem INTEGER;
