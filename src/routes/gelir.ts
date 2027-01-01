import type { Router } from "../router";
import { json, badRequest, readJson } from "../lib/json";

// 💵 Aidat dışı gelir (2026-10-30): kayıt ücreti, forma, ekipman satışı… gider.ts ile aynı desen; Net = aidat + gelir − gider.
// "giren" oturumdaki kişi (sunucu yazar). v652: düzeltme (PUT) ve eğitmenden alınan para (personel).
interface GelirRow { id: string; tarih: string; kategori: string; aciklama: string | null; tutar: number; yontem: string | null; sporcu: string | null; giren: string | null; t: number; personel: string | null; kisisel: number }
interface GelirGovde { tarih: string; kategori: string; aciklama?: string | null; tutar: number; yontem?: string | null; sporcu?: string | null; personel?: string | null; kisisel?: boolean | number }
const YONTEMLER = ["nakit", "iban", "kart"];

function kontrol(b: GelirGovde): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.tarih || "") || !b.kategori || typeof b.tutar !== "number") return "tarih, kategori and tutar are required";
  return b.tutar > 0 ? null : "tutar must be positive";
}
const alanlar = (b: GelirGovde) => [b.tarih, String(b.kategori).slice(0, 60), b.aciklama ? String(b.aciklama).slice(0, 200) : null, b.tutar, YONTEMLER.includes(b.yontem || "") ? b.yontem! : null];

export function registerGelirRoutes(router: Router): void {
  router.get("/api/gelir", async (request, env) => {
    const q = new URL(request.url).searchParams; // kisisel=1 yoksa yalnız kulüp geliri
    const stmt = env.DB.prepare("SELECT * FROM gelir WHERE tarih LIKE ? AND kisisel <= ? ORDER BY tarih DESC").bind((q.get("ay") ?? "") + "%", q.get("kisisel") === "1" ? 1 : 0);
    const { results } = await stmt.all<GelirRow>();
    return json({ gelirler: results });
  });

  router.post("/api/gelir", async (request, env, params) => {
    const body = await readJson<GelirGovde>(request);
    const hata = kontrol(body);
    if (hata) return badRequest(hata);
    const id = "gl_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    await env.DB.prepare("INSERT INTO gelir (id, tarih, kategori, aciklama, tutar, yontem, sporcu, personel, giren, t, kisisel) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(id, ...alanlar(body), body.sporcu ? String(body.sporcu).slice(0, 120) : null, body.personel ? String(body.personel).slice(0, 80) : null, params._oturumAd || null, Date.now(), body.kisisel ? 1 : 0)
      .run();
    return json({ applied: true, id });
  });

  router.put("/api/gelir/:id", async (request, env, params) => {
    const body = await readJson<GelirGovde>(request);
    const hata = kontrol(body);
    if (hata) return badRequest(hata);
    const r = await env.DB.prepare("UPDATE gelir SET tarih = ?, kategori = ?, aciklama = ?, tutar = ?, yontem = ?, kisisel = COALESCE(?, kisisel), t = ? WHERE id = ?").bind(...alanlar(body), body.kisisel === undefined ? null : body.kisisel ? 1 : 0, Date.now(), params.id).run();
    return json({ applied: (r.meta?.changes ?? 0) > 0 });
  });

  router.delete("/api/gelir/:id", async (_request, env, params) => {
    await env.DB.prepare("DELETE FROM gelir WHERE id = ?").bind(params.id).run();
    return json({ applied: true });
  });
}
