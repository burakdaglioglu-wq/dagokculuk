import type { Router } from "../router";
import type { Env } from "../env";
import { json, badRequest, readJson } from "../lib/json";
import {
  pinOzetle, pinDogruMu, kilitKalan, basarisizKaydet, basariliTemizle, istemciIp, cihazEtiketi, gunluk, bytesB64u, rastgele,
  b64uBytes, clientDataKontrol, passkeyImzaDogrula, authDataKontrol, type Oturum,
} from "../lib/giris";

/* 🔒 Aidat kilidini kolay açma (v681): Face ID / parmak izi + 9 noktalı desen; PIN yedek (aidat-dogrula). DAĞ ve Milo ortak.
 * giris_ayarlar: "aidat_desen:<kullanıcı>" = desenin PBKDF2 özeti · "aidat_pk:<passkey>" = aidatı açabilen passkey'in kullanıcısı.
 * İkisi de yalnız aidat PIN'i YENİ girilmişse kurulur (izin: giris_challenge tur 'aidat-izin', 10 dk) — açık kalmış yönetici
 * ekranından başkası kendi yüzünü ya da desenini ekleyemesin. PIN değişince hepsi silinir. */
export const DESEN_HAK = 5;
const IZIN_SURE = 10 * 60 * 1000;
const KOLAY = ["1235789", "1475963", "1478963", "3214789", "7415963", "123654789", "147258369", "321456987", "741852963", "123456789", "147852369"];

export function desenHatasi(d: unknown): string | null {
  if (typeof d !== "string" || !/^[1-9]{6,9}$/.test(d) || new Set(d).size !== d.length) return "Desen en az 6 farklı noktadan geçmeli";
  if (KOLAY.some((k) => k === d || [...k].reverse().join("") === d)) return "Bu desen çok kolay tahmin edilir, başka bir desen çiz";
  return null;
}
export async function aidatIzniAc(db: D1Database, kullaniciId: number): Promise<string> {
  const t = bytesB64u(rastgele(32));
  await db.prepare("INSERT INTO giris_challenge (challenge, tur, kullanici_id, bitis) VALUES (?, 'aidat-izin', ?, ?)").bind(t, kullaniciId, Date.now() + IZIN_SURE).run();
  return t;
}
export async function aidatIzniVarMi(db: D1Database, kullaniciId: number, izin: unknown): Promise<boolean> {
  if (typeof izin !== "string" || !izin) return false;
  const r = await db.prepare("SELECT bitis FROM giris_challenge WHERE challenge = ? AND tur = 'aidat-izin' AND kullanici_id = ?").bind(izin, kullaniciId).first<{ bitis: number }>();
  return !!r && r.bitis > Date.now();
}
// kullaniciId null → herkesinki (ayrı aidat PIN'i değişti)
export async function aidatHizliSil(db: D1Database, kullaniciId: number | null): Promise<void> {
  if (kullaniciId === null) await db.batch([db.prepare("DELETE FROM giris_ayarlar WHERE anahtar LIKE 'aidat\\_desen:%' ESCAPE '\\' OR anahtar LIKE 'aidat\\_pk:%' ESCAPE '\\'"), db.prepare("DELETE FROM giris_challenge WHERE tur = 'aidat-izin'")]);
  else await db.batch([
    db.prepare("DELETE FROM giris_ayarlar WHERE anahtar = ? OR (anahtar LIKE 'aidat\\_pk:%' ESCAPE '\\' AND deger = ?)").bind("aidat_desen:" + kullaniciId, String(kullaniciId)),
    db.prepare("DELETE FROM giris_challenge WHERE tur = 'aidat-izin' AND kullanici_id = ?").bind(kullaniciId),
  ]);
}

export function registerAidatKilitRoutes(
  router: Router, yol: (p: string) => string, dbSec: (env: Env) => D1Database,
  oturumGerekli: (request: Request, env: Env) => Promise<Oturum | Response>,
): void {
  async function kisi(request: Request, env: Env): Promise<Oturum | Response> {
    const o = await oturumGerekli(request, env);
    return o instanceof Response || o.kullaniciId > 0 ? o : json({ error: "hesap-yok" }, { status: 403 });
  }
  const pkListe = async (db: D1Database, id: number) =>
    (await db.prepare("SELECT p.id FROM passkeyler p JOIN giris_ayarlar a ON a.anahtar = 'aidat_pk:' || p.id WHERE p.kullanici_id = ? AND a.deger = ?").bind(id, String(id)).all<{ id: string }>()).results.map((r) => r.id);

  // Kilit ekranında ne gösterilecek + Face ID için hazır soru (düğmeye basınca ağ beklenmesin)
  router.get(yol("aidat-yontem"), async (request, env) => {
    const db = dbSec(env), o = await kisi(request, env);
    if (o instanceof Response) return o;
    const [desen, hak, pk] = await Promise.all([
      db.prepare("SELECT 1 AS v FROM giris_ayarlar WHERE anahtar = ?").bind("aidat_desen:" + o.kullaniciId).first(),
      db.prepare("SELECT sayi FROM giris_denemeleri WHERE anahtar = ?").bind("desen:" + o.kullaniciId).first<{ sayi: number }>(),
      pkListe(db, o.kullaniciId),
    ]);
    return json({ desen: !!desen, desenKapali: !!hak && hak.sayi >= DESEN_HAK, pk });
  });

  // Deseni kur / değiştir (izin gerekir) ya da sil
  router.put(yol("aidat-desen"), async (request, env) => {
    const db = dbSec(env), o = await kisi(request, env);
    if (o instanceof Response) return o;
    const b = await readJson<{ desen: string | null; izin?: string }>(request).catch(() => null);
    if (!b) return badRequest("eksik");
    if (!(await aidatIzniVarMi(db, o.kullaniciId, b.izin))) return json({ error: "aidat-izin" }, { status: 403 });
    const anahtar = "aidat_desen:" + o.kullaniciId;
    if (b.desen === null) await db.prepare("DELETE FROM giris_ayarlar WHERE anahtar = ?").bind(anahtar).run();
    else {
      const hata = desenHatasi(b.desen);
      if (hata) return badRequest(hata);
      await db.prepare("INSERT OR REPLACE INTO giris_ayarlar (anahtar, deger) VALUES (?, ?)").bind(anahtar, await pinOzetle(b.desen)).run();
    }
    await basariliTemizle(db, ["desen:" + o.kullaniciId]);
    await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "aidat-desen", b.desen === null ? "kaldırıldı" : "ayarlandı");
    return json({ ok: true });
  });

  // Desenle aç. Hak, kontrolden ÖNCE tek sorguda düşülür: aynı anda yollanan denemeler sınırı aşamaz. 5 yanlışta desen kapanır, PIN gerekir.
  router.post(yol("aidat-desen"), async (request, env) => {
    const db = dbSec(env), o = await kisi(request, env);
    if (o instanceof Response) return o;
    const b = await readJson<{ desen: string }>(request).catch(() => null);
    if (!b || typeof b.desen !== "string" || b.desen.length > 9) return badRequest("eksik");
    const kayit = await db.prepare("SELECT deger FROM giris_ayarlar WHERE anahtar = ?").bind("aidat_desen:" + o.kullaniciId).first<{ deger: string }>();
    if (!kayit) return json({ error: "desen-yok" }, { status: 404 });
    const a = "desen:" + o.kullaniciId;
    const hak = await db.prepare("INSERT INTO giris_denemeleri (anahtar, sayi, son_deneme, kilit_bitis) VALUES (?, 1, ?, 0) ON CONFLICT(anahtar) DO UPDATE SET sayi = sayi + 1, son_deneme = excluded.son_deneme WHERE sayi < ? RETURNING sayi").bind(a, Date.now(), DESEN_HAK).first<{ sayi: number }>();
    if (!hak) return json({ error: "desen-kapali" }, { status: 423 });
    if (!(await pinDogruMu(b.desen, kayit.deger))) {
      if (hak.sayi >= DESEN_HAK) { await gunluk(db, { kullaniciId: o.kullaniciId, ad: o.ad }, "aidat-desen", "5 yanlış, desen kapandı · " + cihazEtiketi(request)); return json({ error: "desen-kapali" }, { status: 423 }); }
      return json({ error: "yanlis-desen", kalan: DESEN_HAK - hak.sayi }, { status: 401 });
    }
    await basariliTemizle(db, [a]);
    return json({ ok: true });
  });

  router.post(yol("aidat-pk/baslat"), async (request, env) => {
    const db = dbSec(env), o = await kisi(request, env);
    if (o instanceof Response) return o;
    const b = await readJson<{ izin?: string }>(request).catch(() => null);
    const challenge = bytesB64u(rastgele(32));
    await db.prepare("INSERT INTO giris_challenge (challenge, tur, kullanici_id, bitis) VALUES (?, 'aidat', ?, ?)").bind(challenge, o.kullaniciId, Date.now() + IZIN_SURE).run();
    // izin varsa: girişte kullanılan Face ID kaydı aidata da tanıtılıyor
    const idler = (await aidatIzniVarMi(db, o.kullaniciId, b?.izin)) ? (await db.prepare("SELECT id FROM passkeyler WHERE kullanici_id = ?").bind(o.kullaniciId).all<{ id: string }>()).results.map((r) => r.id) : await pkListe(db, o.kullaniciId);
    return json({ challenge, rpId: new URL(request.url).hostname, idler });
  });

  router.post(yol("aidat-pk/bitir"), async (request, env) => {
    const db = dbSec(env), o = await kisi(request, env);
    if (o instanceof Response) return o;
    const b = await readJson<{ id: string; clientDataJSON: string; authenticatorData: string; signature: string; izin?: string }>(request).catch(() => null);
    if (!b || !b.id || !b.clientDataJSON || !b.authenticatorData || !b.signature) return badRequest("eksik");
    const anahtarlar = ["ip:" + istemciIp(request)];
    const kalan = await kilitKalan(db, anahtarlar);
    if (kalan) return json({ error: "cok-deneme", kalanSn: Math.ceil(kalan / 1000) }, { status: 429 });
    const basarisiz = async () => { await basarisizKaydet(db, anahtarlar); return json({ error: "passkey-gecersiz" }, { status: 401 }); };
    const cd = clientDataKontrol(b.clientDataJSON, "webauthn.get", new URL(request.url).origin);
    if (!cd) return basarisiz();
    const ch = await db.prepare("DELETE FROM giris_challenge WHERE challenge = ? AND tur = 'aidat' RETURNING kullanici_id, bitis").bind(cd.challenge).first<{ kullanici_id: number; bitis: number }>();
    if (!ch || ch.bitis < Date.now() || ch.kullanici_id !== o.kullaniciId) return json({ error: "sure-doldu" }, { status: 409 });
    const pk = await db.prepare("SELECT public_key, alg, sayac FROM passkeyler WHERE id = ? AND kullanici_id = ?").bind(b.id, o.kullaniciId).first<{ public_key: string; alg: number; sayac: number }>();
    if (!pk) return basarisiz();
    const izinli = (await pkListe(db, o.kullaniciId)).includes(b.id), tanit = !izinli && (await aidatIzniVarMi(db, o.kullaniciId, b.izin));
    if (!izinli && !tanit) return json({ error: "aidat-izin" }, { status: 403 });
    const authData = b64uBytes(b.authenticatorData);
    const ad = await authDataKontrol(authData, new URL(request.url).hostname);
    if (!ad || !ad.kimlikli) return basarisiz();
    let gecerli = false;
    try { gecerli = await passkeyImzaDogrula(pk.public_key, pk.alg, authData, b64uBytes(b.clientDataJSON), b64uBytes(b.signature)); } catch { gecerli = false; }
    if (!gecerli || (ad.sayac && pk.sayac && ad.sayac <= pk.sayac)) return basarisiz();
    const ek = [db.prepare("UPDATE passkeyler SET sayac = ?, son_kullanim = ? WHERE id = ?").bind(ad.sayac, Date.now(), b.id)];
    if (tanit) ek.push(db.prepare("INSERT OR REPLACE INTO giris_ayarlar (anahtar, deger) VALUES (?, ?)").bind("aidat_pk:" + b.id, String(o.kullaniciId)));
    await basariliTemizle(db, [...anahtarlar, "desen:" + o.kullaniciId], ek);
    return json({ ok: true });
  });
}
