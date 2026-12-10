import type { Router } from "../../router";
import type { Env } from "../../env";
import { json, badRequest, unauthorized, readJson } from "../../lib/json";
import { yetkiliOturum } from "../../auth";
import { pinOzetle, pinKuraliHatasi, kilitKalan, basarisizKaydet, istemciIp, gunluk, type Oturum } from "../../lib/giris";

// 🧑‍🏫 Milo eğitmen girişi (v546, 2026-12-11). Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin,
// yoklama alsın (ortak), yeni sporcu girip düzeltebilsin, ders saatlerini görüp düzeltebilsin; göremeyecekleri yalnız mali işler."
// Jackrabbit / iClassPro'dan: kendi giriş-çıkış saati (unutursa elle), "şu an salonda" listesi, çıkışı girilmemiş kayıt uyarısı,
// yönetici onayı; ücret/aidat eğitmen hesabına sunucuda kapalı (index.ts miloMaliMi).
//  · POST /api/milo/egitmen-kayit (oturumsuz): başvuru → kullanicilar aktif=0 durum='bekliyor'; yönetici onaylayınca girebilir.
//  · GET/POST /api/milo/egitmen-basvurular[/:id] (yönetici): bekleyenler, onay/ret. Onayda aynı adla personel kaydı yoksa açılır.
//  · /api/milo/egitmen-saat: giriş/çıkış (Türkiye saati sunucuda), elle ekle/düzelt/sil (kendi kaydı ya da yönetici).

function trSimdi(): { tarih: string; saat: string } {
  const d = new Date(Date.now() + 3 * 3600 * 1000).toISOString(); // Türkiye UTC+3 (yaz saati yok)
  return { tarih: d.slice(0, 10), saat: d.slice(11, 16) };
}
const SAAT = /^([01]\d|2[0-3]):[0-5]\d$/, TARIH = /^\d{4}-\d{2}-\d{2}$/, AY = /^\d{4}-\d{2}$/;
function adTemizle(ad: unknown): string | null {
  if (typeof ad !== "string") return null;
  const t = ad.trim().replace(/\s+/g, " ");
  return t.length >= 2 && t.length <= 40 ? t : null;
}
async function oturum(request: Request, env: Env): Promise<Oturum | null> { return yetkiliOturum(request, env, true); }
const yasak = () => json({ error: "yetki-yok" }, { status: 403 });

interface SaatSatiri { id: number; kullanici_id: number; ad: string; tarih: string; giris: string; cikis: string | null; not_metin: string | null; elle: number; olusturma: number; guncelleyen: string | null }

export function registerMiloEgitmenRoutes(router: Router): void {
  router.post("/api/milo/egitmen-kayit", async (request, env) => {
    const db = env.DB_MILO;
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

  router.get("/api/milo/egitmen-basvurular", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return json({ basvurular: [] });
    const { results } = await env.DB_MILO.prepare("SELECT id, ad, telefon, olusturma FROM kullanicilar WHERE durum = 'bekliyor' AND aktif = 0 ORDER BY olusturma").all();
    return json({ basvurular: results });
  });

  router.post("/api/milo/egitmen-basvurular/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.rol !== "yonetici") return yasak();
    const db = env.DB_MILO, id = parseInt(params.id, 10);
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

  // ⏱ saatler
  router.get("/api/milo/egitmen-saat", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = env.DB_MILO, simdi = trSimdi(), ay = new URL(request.url).searchParams.get("ay") || simdi.tarih.slice(0, 7);
    if (!AY.test(ay)) return badRequest("ay YYYY-AA olmalı");
    const yon = o.rol === "yonetici";
    const kayit = yon
      ? await db.prepare("SELECT * FROM egitmen_saat WHERE tarih LIKE ? ORDER BY tarih DESC, giris DESC").bind(ay + "%").all<SaatSatiri>()
      : await db.prepare("SELECT * FROM egitmen_saat WHERE tarih LIKE ? AND kullanici_id = ? ORDER BY tarih DESC, giris DESC").bind(ay + "%", o.kullaniciId).all<SaatSatiri>();
    const salonda = await db.prepare("SELECT ad, giris, kullanici_id FROM egitmen_saat WHERE tarih = ? AND cikis IS NULL ORDER BY giris").bind(simdi.tarih).all();
    const acik = await db.prepare("SELECT * FROM egitmen_saat WHERE kullanici_id = ? AND cikis IS NULL ORDER BY tarih DESC, giris DESC LIMIT 5").bind(o.kullaniciId).all<SaatSatiri>();
    const egitmenler = yon ? (await db.prepare("SELECT id, ad, rol FROM kullanicilar WHERE aktif = 1 ORDER BY ad").all()).results : [];
    return json({ ay, bugun: simdi.tarih, saat: simdi.saat, ben: { id: o.kullaniciId, ad: o.ad, rol: o.rol }, kayitlar: kayit.results, salonda: salonda.results, acik: acik.results, egitmenler });
  });

  router.post("/api/milo/egitmen-saat", async (request, env) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    if (o.kullaniciId <= 0) return badRequest("Ortak eski PIN'le saat girilemez — kendi hesabınla gir");
    const db = env.DB_MILO, simdi = trSimdi();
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
      await db.prepare("INSERT INTO egitmen_saat (kullanici_id, ad, tarih, giris, cikis, not_metin, elle, olusturma, guncelleyen) VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?)")
        .bind(k.id, k.ad, b.tarih, b.giris, b.cikis || null, notTemizle(b.not), Date.now(), o.ad).run();
      return json({ ok: true });
    }
    return badRequest("islem giris | cikis | elle");
  });

  router.put("/api/milo/egitmen-saat/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = env.DB_MILO, id = parseInt(params.id, 10);
    const r = await db.prepare("SELECT * FROM egitmen_saat WHERE id = ?").bind(id).first<SaatSatiri>();
    if (!r) return badRequest("Kayıt bulunamadı");
    if (o.rol !== "yonetici" && r.kullanici_id !== o.kullaniciId) return yasak();
    const b = await readJson<{ tarih: string; giris: string; cikis?: string | null; not?: string }>(request).catch(() => null);
    if (!b) return badRequest("eksik");
    const h = saatKontrol(b.tarih, b.giris, b.cikis, trSimdi().tarih); if (h) return badRequest(h);
    await db.prepare("UPDATE egitmen_saat SET tarih = ?, giris = ?, cikis = ?, not_metin = ?, elle = 1, guncelleyen = ? WHERE id = ?")
      .bind(b.tarih, b.giris, b.cikis || null, notTemizle(b.not), o.ad, id).run();
    return json({ ok: true });
  });

  router.delete("/api/milo/egitmen-saat/:id", async (request, env, params) => {
    const o = await oturum(request, env); if (!o) return unauthorized("oturum-yok");
    const db = env.DB_MILO, id = parseInt(params.id, 10);
    const r = await db.prepare("SELECT kullanici_id, ad, tarih FROM egitmen_saat WHERE id = ?").bind(id).first<{ kullanici_id: number; ad: string; tarih: string }>();
    if (!r) return json({ ok: true });
    if (o.rol !== "yonetici" && r.kullanici_id !== o.kullaniciId) return yasak();
    await db.prepare("DELETE FROM egitmen_saat WHERE id = ?").bind(id).run();
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "egitmen-saat-sil", r.ad + " " + r.tarih);
    return json({ ok: true });
  });
}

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
  if (path.startsWith("/api/milo/dues") || path === "/api/milo/personnel" || path.startsWith("/api/milo/personnel/")) return true;
  if (path.startsWith("/api/milo/meta/")) { const k = decodeURIComponent(path.slice("/api/milo/meta/".length)); return k === "aidat_ayar" || k === "paket_odeme"; }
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
