import type { Router } from "../router";
import type { Env } from "../env";
import { json, badRequest, readJson } from "../lib/json";
import { getMeta, setMeta } from "../db/meta";
import { sporcuKodDogru } from "./sporcuGiris";

// 🎬 Teknik video ödevi (v665). Antrenör oturumla meta video_odev / video_izle okur-yazar (meta.ts OTURUMLU_META).
// Sporcuda personel oturumu yok: her istek ad + giriş kodu taşır, sunucu yalnız o sporcunun kaydını verir.
//   POST /api/video-odev         { grup, ad, kod }                 → { ok, odev, izle }
//   POST /api/video-odev/izle    { grup, ad, kod, t, dogru? }      → { ok, izle }   (t = ödevin kimliği)
//   POST /api/video-odev/video   { grup, ad, kod }                 → mp4 (yalnız o an ödev olan teknik animasyonu)
export interface VideoOdev { v?: string; ad?: string; not?: string; kim?: string; tarih?: string; t: number; sil?: boolean }
export interface VideoIzle { od: number; t: number; n: number; ilk: number; d?: boolean }

type Istek = { grup: string; ad: string; kod: string; t?: number; dogru?: boolean };
async function sporcu(request: Request, env: Env): Promise<{ b: Istek; anahtar: string } | null> {
  const b = await readJson<Istek>(request);
  if (!b || typeof b.ad !== "string" || !(await sporcuKodDogru(env, b.grup, b.ad, b.kod))) return null;
  const anahtar = b.grup + "|" + b.ad;
  const r = await env.DB.prepare("SELECT kapali FROM sporcu_giris WHERE anahtar = ?").bind(anahtar).first<{ kapali: number }>();
  return r && r.kapali === 1 ? null : { b, anahtar };
}
async function oku<T>(env: Env, key: string): Promise<Record<string, T>> {
  try { return JSON.parse((await getMeta(env, key)) || "{}") || {}; } catch { return {}; }
}
// ödevde yalnız video kodu durur (k08); dosya adı havuzdan bulunur → video yeniden üretilip adı değişse de eski ödev çalışır
async function dosyaBul(env: Env, url: string, v: string): Promise<string | null> {
  if (!/^[km]\d\d$/.test(v)) return null;
  const r = await env.ASSETS.fetch(new Request(new URL("/ders-havuzu/havuz.json", url)));
  if (!r.ok) return null;
  const j = (await r.json()) as { videolar?: { dosya?: string }[] };
  return (j.videolar || []).map((x) => x.dosya || "").find((x) => x.startsWith("t" + v + "-") && /^[a-z0-9-]+\.mp4$/.test(x)) || null;
}
async function odevAl(env: Env, anahtar: string): Promise<VideoOdev | null> {
  const o = (await oku<VideoOdev>(env, "video_odev"))[anahtar];
  return o && !o.sil && o.v ? o : null;
}

export function registerVideoOdevRoutes(router: Router): void {
  router.post("/api/video-odev", async (request, env) => {
    const s = await sporcu(request, env);
    if (!s) return json({ ok: false });
    const odev = await odevAl(env, s.anahtar);
    if (!odev) return json({ ok: true, odev: null, izle: null });
    const izle = (await oku<VideoIzle>(env, "video_izle"))[s.anahtar + "|" + odev.v];
    return json({ ok: true, odev, izle: izle && izle.od === odev.t ? izle : null });
  });

  router.post("/api/video-odev/izle", async (request, env) => {
    const s = await sporcu(request, env);
    if (!s) return json({ ok: false });
    const odev = await odevAl(env, s.anahtar);
    if (!odev || odev.t !== s.b.t) return json({ ok: false, eski: true }); // ödev bu arada değişti
    const tum = await oku<VideoIzle>(env, "video_izle"), k = s.anahtar + "|" + odev.v, e = tum[k], now = Date.now();
    const ayni = e && e.od === odev.t ? e : null, cevap = typeof s.b.dogru === "boolean";
    // cevapsız istek = video sonuna kadar izlendi; cevap izlemeden sonra gelir, sayıyı artırmaz. Bir kez bilinen soru bilinmiş kalır.
    if (cevap && !ayni) return badRequest("once izlenmeli");
    const izle: VideoIzle = { od: odev.t, t: now, n: (ayni ? ayni.n : 0) + (cevap ? 0 : 1), ilk: ayni ? ayni.ilk : now };
    const d = cevap ? s.b.dogru === true || (ayni && ayni.d === true) : ayni ? ayni.d : undefined;
    if (typeof d === "boolean") izle.d = d;
    tum[k] = izle;
    await setMeta(env, "video_izle", JSON.stringify(tum));
    return json({ ok: true, izle });
  });

  router.post("/api/video-odev/video", async (request, env) => {
    const s = await sporcu(request, env);
    const odev = s && (await odevAl(env, s.anahtar)), dosya = odev && (await dosyaBul(env, request.url, odev.v || ""));
    if (!dosya) return new Response("Bulunamadı", { status: 404, headers: { "cache-control": "no-store" } });
    const r = await env.ASSETS.fetch(new Request(new URL("/ders-havuzu/" + dosya, request.url)));
    if (!r.ok || !/^video\//.test(r.headers.get("content-type") || "")) return new Response("Bulunamadı", { status: 404 });
    const h = new Headers(r.headers); h.set("cache-control", "private, no-store");
    return new Response(r.body, { status: 200, headers: h });
  });
}
