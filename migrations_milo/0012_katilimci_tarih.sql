-- Milo v500 (2026-12-01): ders kaydına başlangıç / bitiş tarihi. Kullanıcı: "buradan sporcuları yönetebilmeliyim, oradan oraya
-- gönderebilmeliyim; bu tarihe kadar burada ya da bu tarihten sonra burada demeliyim" (Jackrabbit/iClassPro: enroll + drop date).
-- bas: bu tarihten itibaren derste (NULL = baştan beri) · bit: bu tarihten itibaren derste DEĞİL (hariç; NULL = devam ediyor).
ALTER TABLE antrenman_programi_katilimci ADD COLUMN bas TEXT;
ALTER TABLE antrenman_programi_katilimci ADD COLUMN bit TEXT;
