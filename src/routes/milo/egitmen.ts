import type { Router } from "../../router";
import type { Env } from "../../env";
import { json, badRequest, unauthorized, readJson } from "../../lib/json";
import { oturumBul, pinOzetle, pinKuraliHatasi, kilitKalan, basarisizKaydet, istemciIp, gunluk, type Oturum } from "../../lib/giris";

// 🧑‍🏫 Eğitmen girişi — Milo v546 (2026-12-11), Dağ Okçuluk + geliştirmeler v547 (2026-12-11).
// Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin, yoklama alsın (ortak), yeni sporcu girip düzeltebilsin,
// ders saatlerini görüp düzeltebilsin; göremeyecekleri yalnız mali işler." → "burayı daha fazla geliştirelim, aynı şekilde Dağ Okçuluk'a da".
// Jackrabbit / iClassPro / Homebase / Deputy'den: tek dokunuş giriş-çıkış, unutulan saati elle ekleme, "şu an salonda", çıkışsız kayıt
// uyarısı, yönetici onayı, izin/mazeret talebi (onay/ret), ay sonu puantaj onayı (onaylanan ay eğitmene kilitlenir), ücret/aidat eğitmene kapalı.
// Aynı kod iki kulüpte: Milo /api/milo/* (DB_MILO), Dağ /api/* (DB).
//  · POST {onek}/egitmen-kayit (oturumsuz): başvuru → kullanicilar aktif=0 durum='bekliyor'; yönetici onaylayınca girebilir.
//  · GET/POST {onek}/egitmen-basvurular[/:id] (yönetici): bekleyenler, onay/ret. Onayda aynı adla personel kaydı yoksa açılır.
//  · {onek}/egitmen-saat: giriş/çıkış (Türkiye saati sunucuda), elle ekle/düzelt/sil (kendi kaydı ya da yönetici).
//  · {onek}/egitmen-izin: izin / geç geleceğim / erken çıkacağım / rapor bildirimi; yönetici onaylar ya da reddeder.
//  · {onek}/egitmen-saat-onay: yönetici ayı onaylar → eğitmen o ayın saatlerini artık değiştiremez (yönetici değiştirebilir).

function trSimdi(): { tarih: string; saat: string } {
  const d = new Date(Date.now() + 3 * 3600 * 1000).toISOString(); // Türkiye UTC+3 (yaz saati yok)
  return { tarih: d.slice(0, 10), saat: d.slice(11, 16) };
}
function gunEkle(iso: string, n: number): string { const d = new Date(iso + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
const SAAT = /^([01]\d|2[0-3]):[0-5]\d$/, TARIH = /^\d{4}-\d{2}-\d{2}$/, AY = /^\d{4}-\d{2}$/;
const IZIN_TUR = ["izin", "gec", "erken", "rapor"];
function adTemizle(ad: unknown): string | null {
  if (typeof ad !== "string") return null;
  const t = ad.trim().replace(/\s+/g, " ");
  return t.length >= 2 && t.length <= 40 ? t : null;
}
const yasak = (m = "yetki-yok") => json({ error: m }, { status: 403 });

interface SaatSatiri { id: number; kullanici_id: number; ad: string; tarih: string; giris: string; cikis: string | null; not_metin: string | null; elle: number; olusturma: number; guncelleyen: string | null }
interface IzinSatiri { id: number; kullanici_id: number; ad: string; bas: string; bit: string; tur: string; neden: string | null; durum: string; olusturma: number; karar_veren: string | null }

function sureDk(r: { giris: string; cikis: string | null }): number {
  if (!r.cikis) return 0;
  const dk = (s: string) => parseInt(s.slice(0, 2), 10) * 60 + parseInt(s.slice(3, 5), 10);
  return Math.max(0, dk(r.cikis) - dk(r.giris));
}

export function registerEgitmenRoutes(router: Router, onek: string, dbAl: (env: Env) => D1Database): void {
  const oturum = (request: Request, env: Env): Promise<Oturum | null> => oturumBul(request, dbAl(env));
  // ay onaylandıysa eğitmen o ayın saatlerine dokunamaz
  async function ayKilitli(db: D1Database, kullaniciId: number, tarih: string): Promise<boolean> {
    return !!(await db.prepare("SELECT 1 FROM egitmen_ay_onay WHERE ay = ? AND kullanici_id = ?").bind(tarih.slice(0, 7), kullaniciId).first());
  }
  const KILIT = "Bu ay yönetici tarafından onaylandı — düzeltme için yöneticiye haber ver";

  router.post(onek + "/egitmen-kayit", async (request, env) => {
    const db = dbAl(env);
    const anahtar = ["kayit-ip:" + istemciIp(request)];
    const kalan = await kilitKalan(db, anahtar);
    if (kalan) return json({ error: "Çok fazla başvuru — biraz sonra tekrar dene.", kalanSn: Math.ceil(kalan / 1000) }, { status: 429 });
    const b = await readJson<{ ad: string; telefon?: string; pin: string }>(request).catch(() => null);
    if (!b) return badRequest("eksik");
    const ad = adTemizle(b.ad);
    if (!ad) return badRequest("Ad soyad 2-40 karakter olmalı");
    const hata = pinKuraliHatasi(b.pin);
    if (hata) return badRequest(hata);
    const tel = typeof b.telefon === "string" ? b.telefon.replace(/[^\d+ ]/g, "").trim().slice(0, 20) : "";
    if (tel.replace(/\D/g, "").length < 10) return badRequest("Telefon numaranı yaz (yönetici seni tanısın)");
    const ayni = await db.prepare("SELECT id FROM kullanicilar WHERE ad = ? AND (aktif = 1 OR durum = 'bekliyor')").bind(ad).first();
    if (ayni) return badRequest("Bu adla bir hesap ya da bekleyen başvuru zaten var");
    const say = await db.prepare("SELECT COUNT(*) AS n FROM kullanicilar WHERE durum = 'bekliyor'").first<{ n: number }>();
    if (say && say.n >= 20) return badRequest("Bekleyen başvuru çok — yöneticiye haber ver");
    await basarisizKaydet(db, anahtar); // başvuru sayacı: aynı yerden art arda 5+ başvuru kısa süre kilitlenir
    await db.prepare("INSERT INTO kullanicilar (ad, rol, pin_ozet, aktif, olusturma, durum, telefon) VALUES (?, 'egitmen', ?, 0, ?, 'bekliyor', ?)")
      .bind(ad, await pinOzetle(b.pin), Date.now(), tel).run();
    await gunluk(db, { ad }, "egitmen-basvuru", ad + " · " + tel);
    return json({ ok: true });
  });

  router.get(onek + "/egitmen-basvurular", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return json({ basvurular: [] });
    const { results } = await dbAl(env).prepare("SELECT id, ad, telefon, olusturma FROM kullanicilar WHERE durum = 'bekliyor' AND aktif = 0 ORDER BY olusturma").all();
    return json({ basvurular: results });
  });

  router.post(onek + "/egitmen-basvurular/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return yasak();
    const db = dbAl(env), id = parseInt(params.id, 10);
    const k = await db.prepare("SELECT id, ad FROM kullanicilar WHERE id = ? AND durum = 'bekliyor' AND aktif = 0").bind(id).first<{ id: number; ad: string }>();
    if (!k) return badRequest("Başvuru bulunamadı (onaylanmış ya da silinmiş olabilir)");
    const b = await readJson<{ onay: boolean }>(request).catch(() => null);
    if (b && b.onay) {
      const ayni = await db.prepare("SELECT id FROM kullanicilar WHERE ad = ? AND aktif = 1").bind(k.ad).first();
      if (ayni) return badRequest("Bu adla aktif bir kullanıcı zaten var");
      await db.prepare("UPDATE kullanicilar SET aktif = 1, durum = NULL WHERE id = ?").bind(id).run();
      const p = await db.prepare("SELECT id FROM personnel WHERE ad = ?").bind(k.ad).first();
      if (!p) await db.prepare("INSERT INTO personnel (id, ad, ucret) VALUES (?, ?, NULL)").bind("p_" + Date.now(), k.ad).run();
      await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "egitmen-onay", k.ad);
      return json({ ok: true, onay: true });
    }
    await db.prepare("DELETE FROM kullanicilar WHERE id = ? AND durum = 'bekliyor'").bind(id).run();
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "egitmen-ret", k.ad);
    return json({ ok: true, onay: false });
  });

  // ⏱ saatler (+ aynı cevapta izinler ve ay onayları — ekran tek istekle çizilir)
  router.get(onek + "/egitmen-saat", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = dbAl(env), simdi = trSimdi(), ay = new URL(request.url).searchParams.get("ay") || simdi.tarih.slice(0, 7);
    if (!AY.test(ay)) return badRequest("ay YYYY-AA olmalı");
    const yon = o.rol === "yonetici";
    const kayit = yon
      ? await db.prepare("SELECT * FROM egitmen_saat WHERE tarih LIKE ? ORDER BY tarih DESC, giris DESC").bind(ay + "%").all<SaatSatiri>()
      : await db.prepare("SELECT * FROM egitmen_saat WHERE tarih LIKE ? AND kullanici_id = ? ORDER BY tarih DESC, giris DESC").bind(ay + "%", o.kullaniciId).all<SaatSatiri>();
    const salonda = await db.prepare("SELECT ad, giris, kullanici_id FROM egitmen_saat WHERE tarih = ? AND cikis IS NULL ORDER BY giris").bind(simdi.tarih).all();
    const acik = await db.prepare("SELECT * FROM egitmen_saat WHERE kullanici_id = ? AND cikis IS NULL ORDER BY tarih DESC, giris DESC LIMIT 5").bind(o.kullaniciId).all<SaatSatiri>();
    const egitmenler = yon ? (await db.prepare("SELECT id, ad, rol FROM kullanicilar WHERE aktif = 1 ORDER BY ad").all()).results : [];
    const ayBas = ay + "-01", ayBit = ay + "-31";
    const izinSql = "SELECT * FROM egitmen_izin WHERE ((bit >= ? AND bas <= ?) OR bit >= ? OR durum = 'bekliyor')";
    const izinler = yon
      ? await db.prepare(izinSql + " ORDER BY bas DESC LIMIT 100").bind(ayBas, ayBit, simdi.tarih).all<IzinSatiri>()
      : await db.prepare(izinSql + " AND kullanici_id = ? ORDER BY bas DESC LIMIT 100").bind(ayBas, ayBit, simdi.tarih, o.kullaniciId).all<IzinSatiri>();
    const bugunIzinli = await db.prepare("SELECT ad, tur, neden FROM egitmen_izin WHERE bas <= ? AND bit >= ? AND durum != 'red' ORDER BY ad").bind(simdi.tarih, simdi.tarih).all();
    const onaylar = yon
      ? await db.prepare("SELECT * FROM egitmen_ay_onay WHERE ay = ?").bind(ay).all()
      : await db.prepare("SELECT * FROM egitmen_ay_onay WHERE ay = ? AND kullanici_id = ?").bind(ay, o.kullaniciId).all();
    // 🗓 toplantı günleri ve açık kararlar (v670, Şirket yönetimi › Toplantılar): eğitmen de görür, para bilgisi içermez
    const toplanti: { gunler: unknown; kararlar: unknown[] } = { gunler: null, kararlar: [] };
    for (const r of (await db.prepare("SELECT k, v FROM isletme WHERE k = 'top' OR k LIKE 't:%'").all<{ k: string; v: string }>()).results) {
      try { const v = JSON.parse(r.v); if (v.sil) continue; if (r.k === "top") toplanti.gunler = v; else if (!v.bitti) toplanti.kararlar.push({ ne: v.ne, kim: v.kim, son: v.son }); } catch { /* bozuk kayıt atlanır */ }
    }
    return json({ toplanti, ay, bugun: simdi.tarih, saat: simdi.saat, ben: { id: o.kullaniciId, ad: o.ad, rol: o.rol }, kayitlar: kayit.results, salonda: salonda.results, acik: acik.results, egitmenler, izinler: izinler.results, bugunIzinli: bugunIzinli.results, onaylar: onaylar.results });
  });

  router.post(onek + "/egitmen-saat", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.kullaniciId <= 0) return badRequest("Ortak eski PIN'le saat girilemez — kendi hesabınla gir");
    const db = dbAl(env), simdi = trSimdi();
    const b = await readJson<{ islem: "giris" | "cikis" | "elle"; tarih?: string; giris?: string; cikis?: string | null; not?: string; kullaniciId?: number }>(request).catch(() => null);
    if (!b) return badRequest("eksik");
    if (b.islem === "giris") {
      const ac = await db.prepare("SELECT id, giris FROM egitmen_saat WHERE kullanici_id = ? AND tarih = ? AND cikis IS NULL").bind(o.kullaniciId, simdi.tarih).first<{ id: number; giris: string }>();
      if (ac) return badRequest("Bugün " + ac.giris + "'de giriş yapmışsın — önce çıkış yap");
      await db.prepare("INSERT INTO egitmen_saat (kullanici_id, ad, tarih, giris, cikis, not_metin, elle, olusturma) VALUES (?, ?, ?, ?, NULL, NULL, 0, ?)").bind(o.kullaniciId, o.ad, simdi.tarih, simdi.saat, Date.now()).run();
      const p = await db.prepare("SELECT id FROM personnel WHERE ad = ?").bind(o.ad).first<{ id: string }>();
      if (p) await db.prepare("INSERT INTO personnel_attendance (tarih, personel_id, elle, geldi) VALUES (?, ?, 1, 1) ON CONFLICT(tarih, personel_id) DO UPDATE SET elle = 1, geldi = 1").bind(simdi.tarih, p.id).run();
      return json({ ok: true, tarih: simdi.tarih, saat: simdi.saat });
    }
    if (b.islem === "cikis") {
      const ac = await db.prepare("SELECT id, tarih, giris FROM egitmen_saat WHERE kullanici_id = ? AND cikis IS NULL ORDER BY tarih DESC, giris DESC LIMIT 1").bind(o.kullaniciId).first<{ id: number; tarih: string; giris: string }>();
      if (!ac) return badRequest("Açık giriş yok — önce giriş yap");
      if (ac.tarih !== simdi.tarih) return badRequest(ac.tarih + " günü çıkış girilmemiş — o kaydı elle düzelt");
      const cikis = simdi.saat < ac.giris ? ac.giris : simdi.saat;
      await db.prepare("UPDATE egitmen_saat SET cikis = ? WHERE id = ?").bind(cikis, ac.id).run();
      return json({ ok: true, saat: cikis });
    }
    if (b.islem === "elle") {
      const kid = o.rol === "yonetici" && b.kullaniciId ? b.kullaniciId : o.kullaniciId;
      const k = await db.prepare("SELECT id, ad FROM kullanicilar WHERE id = ?").bind(kid).first<{ id: number; ad: string }>();
      if (!k) return badRequest("Eğitmen bulunamadı");
      const h = saatKontrol(b.tarih, b.giris, b.cikis, simdi.tarih); if (h) return badRequest(h);
      if (o.rol !== "yonetici" && (await ayKilitli(db, k.id, b.tarih!))) return badRequest(KILIT);
      await db.prepare("INSERT INTO egitmen_saat (kullanici_id, ad, tarih, giris, cikis, not_metin, elle, olusturma, guncelleyen) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)")
        .bind(k.id, k.ad, b.tarih, b.giris, b.cikis || null, notTemizle(b.not), Date.now(), o.ad).run();
      return json({ ok: true });
    }
    return badRequest("islem giris | cikis | elle");
  });

  router.put(onek + "/egitmen-saat/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = dbAl(env), id = parseInt(params.id, 10);
    const r = await db.prepare("SELECT * FROM egitmen_saat WHERE id = ?").bind(id).first<SaatSatiri>();
    if (!r) return badRequest("Kayıt bulunamadı");
    if (o.rol !== "yonetici" && r.kullanici_id !== o.kullaniciId) return yasak();
    const b = await readJson<{ tarih: string; giris: string; cikis?: string | null; not?: string }>(request).catch(() => null);
    if (!b) return badRequest("eksik");
    const h = saatKontrol(b.tarih, b.giris, b.cikis, trSimdi().tarih); if (h) return badRequest(h);
    if (o.rol !== "yonetici" && ((await ayKilitli(db, r.kullanici_id, r.tarih)) || (await ayKilitli(db, r.kullanici_id, b.tarih)))) return badRequest(KILIT);
    await db.prepare("UPDATE egitmen_saat SET tarih = ?, giris = ?, cikis = ?, not_metin = ?, elle = 1, guncelleyen = ? WHERE id = ?")
      .bind(b.tarih, b.giris, b.cikis || null, notTemizle(b.not), o.ad, id).run();
    return json({ ok: true });
  });

  router.delete(onek + "/egitmen-saat/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = dbAl(env), id = parseInt(params.id, 10);
    const r = await db.prepare("SELECT kullanici_id, ad, tarih FROM egitmen_saat WHERE id = ?").bind(id).first<{ kullanici_id: number; ad: string; tarih: string }>();
    if (!r) return json({ ok: true });
    if (o.rol !== "yonetici" && r.kullanici_id !== o.kullaniciId) return yasak();
    if (o.rol !== "yonetici" && (await ayKilitli(db, r.kullanici_id, r.tarih))) return badRequest(KILIT);
    await db.prepare("DELETE FROM egitmen_saat WHERE id = ?").bind(id).run();
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "egitmen-saat-sil", r.ad + " " + r.tarih);
    return json({ ok: true });
  });

  // ✅ ay onayı (puantaj): yönetici bir eğitmenin ayını onaylar ya da onayı kaldırır
  router.post(onek + "/egitmen-saat-onay", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return yasak();
    const db = dbAl(env);
    const b = await readJson<{ ay: string; kullaniciId: number; onay: boolean }>(request).catch(() => null);
    if (!b || !AY.test(b.ay || "") || !b.kullaniciId) return badRequest("ay ve kullaniciId gerekli");
    if (b.ay > trSimdi().tarih.slice(0, 7)) return badRequest("Gelecek ay onaylanamaz");
    if (b.onay) {
      const acik = await db.prepare("SELECT COUNT(*) AS n FROM egitmen_saat WHERE kullanici_id = ? AND tarih LIKE ? AND cikis IS NULL").bind(b.kullaniciId, b.ay + "%").first<{ n: number }>();
      if (acik && acik.n) return badRequest("Bu ayda çıkışı girilmemiş " + acik.n + " kayıt var — önce onları düzelt");
      const { results } = await db.prepare("SELECT giris, cikis, tarih FROM egitmen_saat WHERE kullanici_id = ? AND tarih LIKE ?").bind(b.kullaniciId, b.ay + "%").all<{ giris: string; cikis: string | null; tarih: string }>();
      const dk = results.reduce((t, r) => t + sureDk(r), 0), gun = new Set(results.map((r) => r.tarih)).size;
      await db.prepare("INSERT INTO egitmen_ay_onay (ay, kullanici_id, onaylayan, zaman, toplam_dk, gun) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(ay, kullanici_id) DO UPDATE SET onaylayan = excluded.onaylayan, zaman = excluded.zaman, toplam_dk = excluded.toplam_dk, gun = excluded.gun")
        .bind(b.ay, b.kullaniciId, o.ad, Date.now(), dk, gun).run();
    } else await db.prepare("DELETE FROM egitmen_ay_onay WHERE ay = ? AND kullanici_id = ?").bind(b.ay, b.kullaniciId).run();
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, b.onay ? "egitmen-ay-onay" : "egitmen-ay-onay-kaldir", b.ay + " #" + b.kullaniciId);
    return json({ ok: true });
  });

  // 🌴 izin / geç geleceğim / erken çıkacağım / rapor
  router.post(onek + "/egitmen-izin", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.kullaniciId <= 0) return badRequest("Ortak eski PIN'le izin bildirilemez — kendi hesabınla gir");
    const db = dbAl(env), bugun = trSimdi().tarih;
    const b = await readJson<{ bas: string; bit?: string; tur: string; neden?: string; kullaniciId?: number }>(request).catch(() => null);
    if (!b || !TARIH.test(b.bas || "")) return badRequest("Başlangıç tarihi seç");
    const bit = b.bit && TARIH.test(b.bit) ? b.bit : b.bas;
    if (bit < b.bas) return badRequest("Bitiş, başlangıçtan önce olamaz");
    if (b.bas < gunEkle(bugun, -30)) return badRequest("30 günden eski tarihe izin girilemez");
    if (bit > gunEkle(b.bas, 30)) return badRequest("En çok 31 günlük izin bildirilebilir");
    if (!IZIN_TUR.includes(b.tur)) return badRequest("tür: izin | gec | erken | rapor");
    const yon = o.rol === "yonetici";
    const kid = yon && b.kullaniciId ? b.kullaniciId : o.kullaniciId;
    const k = await db.prepare("SELECT id, ad FROM kullanicilar WHERE id = ?").bind(kid).first<{ id: number; ad: string }>();
    if (!k) return badRequest("Eğitmen bulunamadı");
    const neden = notTemizle(b.neden);
    if ((b.tur === "gec" || b.tur === "erken") && !neden) return badRequest("Kaçta geleceğini / çıkacağını yaz");
    const bekleyen = await db.prepare("SELECT COUNT(*) AS n FROM egitmen_izin WHERE kullanici_id = ? AND durum = 'bekliyor'").bind(k.id).first<{ n: number }>();
    if (bekleyen && bekleyen.n >= 10) return badRequest("Bekleyen 10 bildirimin var — yöneticinin bakmasını bekle");
    // yönetici girerse doğrudan onaylı
    await db.prepare("INSERT INTO egitmen_izin (kullanici_id, ad, bas, bit, tur, neden, durum, olusturma, karar_veren, karar_zaman) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(k.id, k.ad, b.bas, bit, b.tur, neden, yon ? "tamam" : "bekliyor", Date.now(), yon ? o.ad : null, yon ? Date.now() : null).run();
    return json({ ok: true, durum: yon ? "tamam" : "bekliyor" });
  });

  router.post(onek + "/egitmen-izin/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return yasak();
    const db = dbAl(env), id = parseInt(params.id, 10);
    const b = await readJson<{ karar: string }>(request).catch(() => null);
    if (!b || (b.karar !== "tamam" && b.karar !== "red")) return badRequest("karar: tamam | red");
    const r = await db.prepare("SELECT ad FROM egitmen_izin WHERE id = ?").bind(id).first<{ ad: string }>();
    if (!r) return badRequest("Bildirim bulunamadı");
    await db.prepare("UPDATE egitmen_izin SET durum = ?, karar_veren = ?, karar_zaman = ? WHERE id = ?").bind(b.karar, o.ad, Date.now(), id).run();
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "egitmen-izin-" + b.karar, r.ad + " #" + id);
    return json({ ok: true });
  });

  router.delete(onek + "/egitmen-izin/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = dbAl(env), id = parseInt(params.id, 10);
    const r = await db.prepare("SELECT kullanici_id, durum, bit FROM egitmen_izin WHERE id = ?").bind(id).first<{ kullanici_id: number; durum: string; bit: string }>();
    if (!r) return json({ ok: true });
    if (o.rol !== "yonetici") {
      if (r.kullanici_id !== o.kullaniciId) return yasak();
      if (r.durum !== "bekliyor" && r.bit < trSimdi().tarih) return badRequest("Geçmiş ve onaylanmış bildirim silinemez");
    }
    await db.prepare("DELETE FROM egitmen_izin WHERE id = ?").bind(id).run();
    return json({ ok: true });
  });
}

export function registerMiloEgitmenRoutes(router: Router): void { registerEgitmenRoutes(router, "/api/milo", (env) => env.DB_MILO); }
export function registerDagEgitmenRoutes(router: Router): void { registerEgitmenRoutes(router, "/api", (env) => env.DB); }

function notTemizle(n: unknown): string | null { return typeof n === "string" && n.trim() ? n.trim().slice(0, 200) : null; }
function saatKontrol(tarih?: string, giris?: string, cikis?: string | null, bugun?: string): string | null {
  if (!tarih || !TARIH.test(tarih)) return "Tarih seç";
  if (bugun && tarih > bugun) return "İleri bir tarihe saat girilemez";
  if (!giris || !SAAT.test(giris)) return "Giriş saati SS:DD olmalı";
  if (cikis && !SAAT.test(cikis)) return "Çıkış saati SS:DD olmalı";
  if (cikis && cikis <= giris) return "Çıkış saati girişten sonra olmalı";
  return null;
}

// 💰 Mali işler yalnız yöneticide (index.ts): aidat, personel ücreti, kulüp aidat tutarı, paket ödemeleri.
export function miloMaliMi(path: string): boolean {
  if (path.startsWith("/api/milo/dues") || path === "/api/milo/ucret-plani" || /^\/api\/milo\/(isletme|gider|gelir|yedek|silinen|bildirim)(\/|$)/.test(path) || path === "/api/milo/personnel" || path.startsWith("/api/milo/personnel/")) return true;
  if (path.startsWith("/api/milo/meta/")) { const k = decodeURIComponent(path.slice("/api/milo/meta/".length)); return k === "aidat_ayar" || k === "paket_odeme" || k === "ucret_plani" || k.startsWith("yedek") || k.startsWith("silinen:"); }
  return false;
}
// Eğitmene: okumalarda boş/ücretsiz cevap (ekranlar bozulmasın), yazmalarda 403.
export async function miloMaliGizle(request: Request, env: Env, path: string): Promise<Response> {
  if (request.method !== "GET") return yasak();
  if (path.startsWith("/api/milo/dues")) return json({ dues: [] });
  if (path === "/api/milo/personnel") { const { results } = await env.DB_MILO.prepare("SELECT id, ad, NULL AS ucret FROM personnel").all(); return json({ personnel: results }); }
  if (path.startsWith("/api/milo/meta/")) return json({ value: null });
  return yasak();
}

// 💰 Dağ Okçuluk (v547): aidat, gider, gelir, personel ücreti yalnız yöneticide.
// Okumalar eğitmene 401 döner: sync.js getYetkili bunu "alan yok" sayar ve cihazdaki veriyi OLDUĞU GİBİ bırakır — boş ya da
// ücretsiz liste dönseydik, aynı cihaza sonra yönetici girdiğinde bu eksik veri senkronla sunucuya geri yazılabilirdi.
// Personel yazmaları senkronun arka plan gönderimi (fanOutMasterPayload) hata vermesin diye kabul edilir ama ücret alanı yok sayılır.
// v652: eğitmenin ücreti, IBAN'ı, ödeme defteri ve kulübün kasa ayarı da yalnız yöneticide (kullanıcı: "yalnız ben göreyim").
const DAG_MALI_META = new Set(["personel_bilgi", "personel_odeme", "personel_ders_ucret", "para_ayar", "ucret_plani"]);
export function dagMaliMi(path: string): boolean {
  if (path.startsWith("/api/meta/")) { try { return DAG_MALI_META.has(decodeURIComponent(path.slice("/api/meta/".length))); } catch { return true; } }
  return path === "/api/ucret-plani" || path === "/api/isletme" || path.startsWith("/api/isletme/") || path === "/api/dues" || path.startsWith("/api/dues/") || path === "/api/gider" || path.startsWith("/api/gider/")
    || path === "/api/gelir" || path.startsWith("/api/gelir/") || path === "/api/personnel" || path.startsWith("/api/personnel/");
}
export async function dagMaliGizle(request: Request, env: Env, path: string): Promise<Response> {
  if (request.method === "GET") return json({ error: "mali-yalniz-yonetici" }, { status: 401 });
  if (path === "/api/personnel" && request.method === "POST") {
    const b = await readJson<{ id: string; ad: string }>(request).catch(() => null);
    if (!b || !b.id || !b.ad) return badRequest("id and ad are required");
    await env.DB.prepare("INSERT INTO personnel (id, ad, ucret) VALUES (?, ?, NULL) ON CONFLICT(id) DO UPDATE SET ad = excluded.ad").bind(b.id, b.ad).run();
    return json({ applied: true, ucretYoksayildi: true });
  }
  if (path.startsWith("/api/personnel/") && request.method === "PATCH") {
    const b = await readJson<{ ad?: string }>(request).catch(() => null);
    if (b && typeof b.ad === "string" && b.ad.trim()) await env.DB.prepare("UPDATE personnel SET ad = ? WHERE id = ?").bind(b.ad, decodeURIComponent(path.slice("/api/personnel/".length))).run();
    return json({ applied: true, ucretYoksayildi: true });
  }
  return yasak();
}
