import type { Router } from "../../router";
import { json, badRequest, notFound, readJson } from "../../lib/json";
import { miloYedekAl, miloYedekListe, miloYedekOku, miloYedekYukle, type MiloYedek } from "../../lib/miloYedek";
import { MILO_YONETICI_GRUP, miloBildirimGunu, miloOzetBildirim, yoneticiAboneSayisi } from "../../lib/aidatYonetici";
import { saveSubscription } from "../../db/push";
import { sendPushToGroup } from "../../lib/push";
import { turkiyeSaatBilgisi } from "../../lib/reminders";

/** 🧰 Milo bakım (v693, DAĞ'dakilerin karşılığı): Silinenler, Yedek, aylık aidat bildirimi. Hepsi yalnız yönetici (egitmen.ts miloMaliMi).
 * Silinen üye: members.ts DELETE kartı meta silinen:<grup>|<ad> altına koyar; aidat, yoklama ve beceri kayıtları zaten isimle durduğu için
 * kart geri gelince hepsi yerine oturur. */
const GUN = /^\d{4}-\d{2}-\d{2}o?$/;

export function registerMiloBakimRoutes(router: Router): void {
  router.get("/api/milo/silinen", async (_r, env) => {
    const { results } = await env.DB_MILO.prepare("SELECT value FROM meta WHERE key LIKE 'silinen:%'").all<{ value: string }>();
    const v = await env.DB_MILO.prepare("SELECT grup, ad FROM members").all<{ grup: string; ad: string }>(), varOlan = new Set(v.results.map((m) => m.grup + "|" + m.ad));
    const l = results.map((r) => JSON.parse(r.value) as { uye: { grup: string; ad: string }; t: number; kim: string })
      .map((x) => ({ grup: x.uye.grup, ad: x.uye.ad, t: x.t, kim: x.kim })).filter((x) => !varOlan.has(x.grup + "|" + x.ad)).sort((a, b) => b.t - a.t);
    return json({ silinenler: l });
  });
  router.post("/api/milo/silinen/:grup/:ad/restore", async (_r, env, p) => {
    const k = "silinen:" + p.grup + "|" + p.ad, db = env.DB_MILO;
    const r = await db.prepare("SELECT value FROM meta WHERE key = ?").bind(k).first<{ value: string }>(); if (!r) return notFound("yok");
    if (await db.prepare("SELECT 1 AS v FROM members WHERE grup = ? AND ad = ?").bind(p.grup, p.ad).first()) return json({ error: "ayni-isim" }, { status: 409 });
    const uye = { ...JSON.parse(r.value).uye, lastModified: Date.now() }, { results } = await db.prepare("SELECT name FROM pragma_table_info('members')").all<{ name: string }>();
    const kol = results.map((c) => c.name).filter((c) => c in uye);
    await db.batch([
      db.prepare(`INSERT INTO members (${kol.join(", ")}) VALUES (${kol.map(() => "?").join(", ")})`).bind(...kol.map((c) => uye[c])),
      db.prepare("DELETE FROM meta WHERE key = ?").bind(k),
    ]);
    return json({ applied: true });
  });
  router.delete("/api/milo/silinen/:grup/:ad", async (_r, env, p) => {
    await env.DB_MILO.prepare("DELETE FROM meta WHERE key = ?").bind("silinen:" + p.grup + "|" + p.ad).run();
    return json({ applied: true });
  });

  router.get("/api/milo/yedek", async (_r, env) => json({ yedekler: await miloYedekListe(env) }));
  router.post("/api/milo/yedek", async (_r, env) => { await miloYedekAl(env, turkiyeSaatBilgisi(new Date()).tarih); return json({ yedekler: await miloYedekListe(env) }); });
  router.get("/api/milo/yedek/:gun", async (_r, env, p) => {
    if (!GUN.test(p.gun)) return badRequest("gun");
    const y = await miloYedekOku(env, p.gun); return y ? json({ uygulama: "MILO_FITT_KIDS", gun: p.gun, tablolar: y }) : notFound("yok");
  });
  // gun = "dosya": daha önce indirilen yedek dosyası gövdede gelir
  router.post("/api/milo/yedek/:gun/restore", async (request, env, p) => {
    let y: MiloYedek | null;
    if (p.gun === "dosya") { const b = await readJson<{ uygulama?: string; tablolar?: MiloYedek }>(request); y = b.uygulama === "MILO_FITT_KIDS" ? b.tablolar ?? null : null; if (!y) return json({ error: "Bu dosya bir Milo yedeği değil." }, { status: 400 }); }
    else { if (!GUN.test(p.gun)) return badRequest("gun"); y = await miloYedekOku(env, p.gun); if (!y) return notFound("yok"); }
    const hata = await miloYedekYukle(env, y); return hata ? json({ error: hata }, { status: 400 }) : json({ applied: true });
  });

  router.get("/api/milo/bildirim", async (_r, env) => json({ gun: await miloBildirimGunu(env), anahtar: env.VAPID_PUBLIC_KEY }));
  router.put("/api/milo/bildirim", async (request, env) => {
    const g = Math.trunc(Number((await readJson<{ gun: number }>(request)).gun)); if (!(g >= 0 && g <= 28)) return badRequest("gun");
    await env.DB_MILO.prepare("INSERT OR REPLACE INTO meta (key, value, updated_at) VALUES ('aidat_bildirim', ?, ?)").bind(String(g), Date.now()).run();
    return json({ gun: g });
  });
  router.post("/api/milo/bildirim/abone", async (request, env, p) => {
    const s = (await readJson<{ subscription?: { endpoint?: string; keys?: { p256dh: string; auth: string } } }>(request)).subscription;
    if (!s?.endpoint || !/^https:\/\//.test(s.endpoint) || !s.keys?.p256dh || !s.keys.auth) return badRequest("subscription");
    await saveSubscription(env, { endpoint: s.endpoint, grup: MILO_YONETICI_GRUP, ad: p._oturumAd || "yonetici", p256dh: s.keys.p256dh, auth: s.keys.auth, createdAt: Date.now() });
    return json({ applied: true });
  });
  router.post("/api/milo/bildirim/deneme", async (_r, env) => {
    const cihaz = await yoneticiAboneSayisi(env, MILO_YONETICI_GRUP), su = turkiyeSaatBilgisi(new Date());
    if (cihaz) await sendPushToGroup(env, MILO_YONETICI_GRUP, await miloOzetBildirim(env, su.tarih.slice(0, 7), Number(su.tarih.slice(8)), true));
    return json({ cihaz });
  });
}
