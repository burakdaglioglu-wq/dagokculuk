import type { Router } from "../router";
import type { Env } from "../env";
import { ucretPlaniOku as oku, type Kayit, type Kayitlar } from "../lib/ucretPlaniTasi";
import { json, badRequest, readJson } from "../lib/json";

/* 🎯 Yerler ve fiyat (v658): yöneticinin ücret planı. Yalnız yönetici — index.ts mali kapısı (dagMaliMi / miloMaliMi).
 * meta "ucret_plani" = { "f:<paket>": {yeni, eski, t}, ayar: {ind3, ind6, sinir, kardes, bas, t}, "k:<ad>": {gun, simdi, kardes, onay, onayAy, onayT, t} }
 * "h:<ad>" = veliye haber (v677): {gon: yazıldığı an, tut + ay: bildirilen ücret ve ilk ayı, dur, cev, notu, hat: hatırlatma anı}; mesaj: {metin, pesin}.
 * elle = yöneticinin elle yazdığı yeni aylık (v678), hesabın yerine geçer; elleAy = yazıldığı zammın ayı.
 * onay = yöneticinin onayladığı yeni aylık ücret, onayAy = geçerli olduğu ilk ay (YYYY-MM), onayT = onay günü.
 * Fiyatlar burada durur, koda YAZILMAZ. Kayıtlar tek tek birleşir, yeni t kazanır. */
const AYAR: Kayit = { ind3: 0, ind6: 0, sinir: 0, kardes: 0, bas: "2027-02-01", t: 0 };
// Fiyat ve oran koda YAZILMAZ: yönetici ekrandan girer, yalnız veritabanında durur.
const BOS: Kayit = { yeni: 0, eski: 0, t: 0 };
const VARSAYILAN: Kayitlar = { ayar: AYAR, "f:1": BOS, "f:2": BOS, "f:3": BOS };
const ALAN: Record<string, (v: unknown) => boolean> = {
  yeni: tutar, eski: tutar, simdi: (v) => v === null || tutar(v), gun: (v) => v === null || v === 1 || v === 2 || v === 3, kardes: (v) => typeof v === "boolean" || oran(v),
  ind3: oran, ind6: oran, sinir: (v) => typeof v === "number" && v >= 0 && v <= 200, bas: (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v), t: (v) => typeof v === "number",
  elle: (v) => v === null || (tutar(v) && Number(v) > 0), elleAy: (v) => v === null || (typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)),
  onay: (v) => v === null || (tutar(v) && Number(v) > 0), onayAy: (v) => v === null || (typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)), onayT: (v) => v === null || (typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v)),
  gon: an, hat: an, tut: (v) => v === null || tutar(v), ay: (v) => v === null || (typeof v === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(v)),
  dur: (v) => v === null || v === "bekle" || v === "konus" || v === "tamam", cev: (v) => v === null || v === "aylik" || v === "3ay" || v === "6ay" || v === "ayril",
  notu: (v) => v === null || (typeof v === "string" && v.length <= 300), metin: (v) => v === null || (typeof v === "string" && v.length <= 1500), pesin: (v) => typeof v === "boolean",
};
function an(v: unknown): boolean { return v === null || (typeof v === "number" && v > 0 && v < 1e14); }
function tutar(v: unknown): boolean { return typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1e6; }
function oran(v: unknown): boolean { return typeof v === "number" && v >= 0 && v <= 60; }

function kur(router: Router, yol: string, dbSec: (env: Env) => D1Database): void {
  router.get(yol, async (_request, env) => json({ plan: { ...VARSAYILAN, ...(await oku(dbSec(env))) } }));
  router.put(yol, async (request, env) => {
    const { kayitlar } = await readJson<{ kayitlar: Kayitlar }>(request);
    if (!kayitlar || typeof kayitlar !== "object") return badRequest("kayitlar is required");
    const db = dbSec(env), m = await oku(db);
    for (const [k, v] of Object.entries(kayitlar)) {
      if (!/^(ayar|mesaj|f:[123]|[hk]:.{1,120})$/.test(k) || !v || typeof v !== "object") return badRequest("invalid key: " + k);
      for (const [a, d] of Object.entries(v)) if (!ALAN[a] || !ALAN[a](d)) return badRequest("invalid field: " + a);
      if (Number(v.t ?? 0) >= Number(m[k]?.t ?? 0)) m[k] = v;
    }
    await db.prepare("INSERT INTO meta (key, value, updated_at) VALUES ('ucret_plani', ?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at").bind(JSON.stringify(m), Date.now()).run();
    return json({ applied: true });
  });
}
export function registerUcretPlaniRoutes(router: Router): void {
  kur(router, "/api/ucret-plani", (env) => env.DB);
  kur(router, "/api/milo/ucret-plani", (env) => env.DB_MILO);
}
