import type { Router } from "../router";
import type { Env } from "../env";
import { json, badRequest, notFound, readJson } from "../lib/json";

/* 🏢 Şirket yönetimi (v669): DAĞ ve Milo ortak. Yalnız yönetici — index.ts mali kapısı (dagMaliMi / miloMaliMi).
 * isletme tablosu: ayar · h:YYYY-MM hedef · y:YYYY yıl hedefi · n:<ad> nereden geldi · b:YYYY-MM soran/deneme · u:<kategori> aylık bütçe
 *   · d:<id> düzenli gider (Milo) · m:<id> hamle · s:<id> sunum · g:<id> sunum görseli (listeye girmez, tek tek istenir).
 *   · pot potansiyel planı · top toplantı günleri · t:<id> toplantı kararı (son ikisini eğitmen de görür: egitmen.ts /egitmen-saat).
 *   · acilis Milo kasa sayımı (Para bölümü).
 * TUTAR ve İSİM koda yazılmaz. */
const ANAHTAR = /^(ayar|acilis|pot|top|h:\d{4}-\d{2}|y:\d{4}|b:\d{4}-\d{2}|n:.{1,120}|u:.{1,40}|[dmsgt]:[\w-]{1,60})$/;
const BOY = (k: string) => (k.startsWith("g:") ? 900_000 : k.startsWith("s:") ? 120_000 : 4_000);

function kur(router: Router, onek: string, dbSec: (env: Env) => D1Database): void {
  router.get(onek + "/isletme", async (_q, env) => {
    const { results } = await dbSec(env).prepare("SELECT k, v FROM isletme WHERE k NOT LIKE 'g:%'").all<{ k: string; v: string }>();
    const kayit: Record<string, unknown> = {};
    for (const r of results) { try { kayit[r.k] = JSON.parse(r.v); } catch { /* bozuk kayıt atlanır */ } }
    return json({ kayit });
  });
  router.get(onek + "/isletme/gorsel/:id", async (_q, env, p) => {
    const r = await dbSec(env).prepare("SELECT v FROM isletme WHERE k = ?").bind("g:" + p.id).first<{ v: string }>();
    return r ? json(JSON.parse(r.v)) : notFound("gorsel yok");
  });
  router.put(onek + "/isletme", async (request, env) => {
    const { kayitlar } = await readJson<{ kayitlar: Record<string, Record<string, unknown>> }>(request);
    if (!kayitlar || typeof kayitlar !== "object") return badRequest("kayitlar is required");
    const db = dbSec(env), l = Object.entries(kayitlar);
    if (!l.length || l.length > 200) return badRequest("1-200 kayit");
    const adim: D1PreparedStatement[] = [];
    for (const [k, v] of l) {
      if (!ANAHTAR.test(k) || !v || typeof v !== "object" || Array.isArray(v)) return badRequest("invalid key: " + k);
      const s = JSON.stringify(v), t = Number(v.t);
      if (!Number.isFinite(t) || t <= 0) return badRequest("t is required");
      if (s.length > BOY(k)) return badRequest("too large: " + k);
      if (k.startsWith("g:") && !v.sil && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(v.veri))) return badRequest("invalid image");
      adim.push(db.prepare("INSERT INTO isletme (k, v, t) VALUES (?, ?, ?) ON CONFLICT(k) DO UPDATE SET v = excluded.v, t = excluded.t WHERE excluded.t >= isletme.t").bind(k, s, t));
    }
    await db.batch(adim);
    return json({ applied: true });
  });
}

// Milo gelir / gider defteri. DAĞ'ınki routes/gider.ts ve routes/gelir.ts (aynı cevap biçimi).
interface Govde { tarih?: string; kategori?: string; aciklama?: string | null; tutar?: number; yontem?: string | null; personel?: string | null; duzenli?: string | null; kisisel?: boolean | number }
const metin = (v: unknown, n: number) => (v ? String(v).slice(0, n) : null);
function defter(router: Router, tablo: "gider" | "gelir", liste: string): void {
  const yol = "/api/milo/" + tablo, gider = tablo === "gider";
  const hata = (b: Govde) => !/^\d{4}-\d{2}-\d{2}$/.test(b.tarih || "") || !b.kategori ? "tarih and kategori are required" : typeof b.tutar !== "number" || !(b.tutar > 0) || b.tutar > 1e8 ? "tutar must be positive"
    : b.duzenli && !/^[\w-]{1,60}\|\d{4}-\d{2}$/.test(b.duzenli) ? "duzenli is invalid" : null;
  const ortak = (b: Govde) => [b.tarih!, String(b.kategori).slice(0, 60), metin(b.aciklama, 200), b.tutar!, ["nakit", "iban", "kart"].includes(b.yontem || "") ? b.yontem! : null, metin(b.personel, 80)];
  router.get(yol, async (q, env) => json({ [liste]: (await env.DB_MILO.prepare(`SELECT * FROM ${tablo} WHERE kisisel <= ? ORDER BY tarih DESC`).bind(new URL(q.url).searchParams.get("kisisel") === "1" ? 1 : 0).all()).results }));
  router.post(yol, async (request, env, params) => {
    const b = await readJson<Govde>(request), h = hata(b);
    if (h) return badRequest(h);
    const id = (gider ? "gd_" : "gl_") + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    const r = await env.DB_MILO.prepare(`INSERT INTO ${tablo} (id, tarih, kategori, aciklama, tutar, yontem, personel, giren, t, kisisel${gider ? ", duzenli" : ""}) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?${gider ? ", ?" : ""}) ON CONFLICT DO NOTHING`)
      .bind(id, ...ortak(b), params._oturumAd || null, Date.now(), b.kisisel ? 1 : 0, ...(gider ? [b.duzenli || null] : [])).run();
    return (r.meta?.changes ?? 0) > 0 ? json({ applied: true, id }) : json({ applied: false, zatenVar: true });
  });
  router.put(yol + "/:id", async (request, env, params) => {
    const b = await readJson<Govde>(request), h = hata(b);
    if (h) return badRequest(h);
    const r = await env.DB_MILO.prepare(`UPDATE OR IGNORE ${tablo} SET tarih = ?, kategori = ?, aciklama = ?, tutar = ?, yontem = ?, personel = ?, kisisel = COALESCE(?, kisisel)${gider ? ", duzenli = CASE WHEN ? THEN duzenli ELSE ? END" : ""}, t = ? WHERE id = ?`)
      .bind(...ortak(b), b.kisisel === undefined ? null : b.kisisel ? 1 : 0, ...(gider ? [b.duzenli === undefined ? 1 : 0, b.duzenli || null] : []), Date.now(), params.id).run();
    return json({ applied: (r.meta?.changes ?? 0) > 0 });
  });
  router.delete(yol + "/:id", async (_q, env, params) => { await env.DB_MILO.prepare(`DELETE FROM ${tablo} WHERE id = ?`).bind(params.id).run(); return json({ applied: true }); });
}

export function registerIsletmeRoutes(router: Router): void {
  kur(router, "/api", (env) => env.DB);
  kur(router, "/api/milo", (env) => env.DB_MILO);
  defter(router, "gider", "giderler");
  defter(router, "gelir", "gelirler");
}
