import type { Router } from "../../router";
import { json, badRequest, readJson } from "../../lib/json";

interface MiloSlotRow {
  id: number;
  grup: string;
  gun: number; // LEGACY, artık OKUNMUYOR — bkz. antrenman_programi_gun (migrations_milo/0007)
  baslangicSaat: string;
  bitisSaat: string;
  hatirlatmaAktif: number;
  hatirlatmaDakika: number;
  sonHatirlatmaTarihi: string | null;
  dersPlani: string | null;
  kapasite: number | null;
  olusturulma: number;
  guncelleme: number;
}

/** MILO FITT KIDS antrenman programi — okculuktaki antrenmanProgrami.ts ile AYNI ozellik seti
 * (2026-08-20 genisleme: roster/katilimci, tek-seferlik iptal/istisna, kapasite, ders plani; aynı gün
 * "haftada birden fazla gün" desteği eklendi) — ayri DB_MILO'da, Milo'nun kendi kurulu deseniyle (DB
 * erisimi ayri bir db/ dosyasina degil, dogrudan bu route dosyasinin icinde — Milo'nun DIGER TUM
 * modulleri ayni sekilde). v1'de hatirlatma cron'u yok (bkz. plan — push/reminder kapsam disi), bu
 * turda da eklenmedi — bu yüzden ana app'teki reminders.ts'e karşılık gelen bir güncelleme burada YOK. */
/** Türkiye günü (UTC+3, yaz saati yok) — ders kaydının bugün geçerli olup olmadığı buna göre. */
export function miloBugun(): string { return new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10); }
/** Ders kaydı o gün geçerli mi: bas ≤ gün < bit (boşlar sınırsız). */
export function miloKatAktif(k: { bas?: string | null; bit?: string | null }, gun: string): boolean { return (!k.bas || k.bas <= gun) && (!k.bit || gun < k.bit); }
const TARIH = /^\d{4}-\d{2}-\d{2}$/;
const tarihMi = (v: unknown): v is string | null => v === null || (typeof v === "string" && TARIH.test(v));

export function registerMiloAntrenmanProgramiRoutes(router: Router): void {
  router.get("/api/milo/antrenman-programi", async (request, env) => {
    const grup = new URL(request.url).searchParams.get("grup");
    const stmt = grup
      ? env.DB_MILO.prepare("SELECT * FROM antrenman_programi WHERE grup = ? ORDER BY gun, baslangicSaat").bind(grup)
      : env.DB_MILO.prepare("SELECT * FROM antrenman_programi ORDER BY grup, gun, baslangicSaat");
    const { results: slots } = await stmt.all<MiloSlotRow>();
    if (!slots.length) return json({ slots: [] });

    // Ana app'teki listByGrupWithKatilimcilar ile AYNI "tek istekte hepsi" deseni — N+1 fetch olmasin.
    const { results: katilimcilar } = await env.DB_MILO.prepare(
      `SELECT slotId, grup, ad, bas, bit FROM antrenman_programi_katilimci`
    ).all<{ slotId: number; grup: string; ad: string; bas: string | null; bit: string | null }>();
    // v500: katilimcilar = BUGÜN derste olanlar (eski kodun hepsi bunu kullanır); katilimciTum = tarihleriyle hepsi (ders penceresi, geçmiş yoklama)
    const bugun = miloBugun();
    const bySlot = new Map<number, { grup: string; ad: string }[]>();
    const tumBySlot = new Map<number, { grup: string; ad: string; bas: string | null; bit: string | null }[]>();
    for (const k of katilimcilar) {
      if (!tumBySlot.has(k.slotId)) tumBySlot.set(k.slotId, []);
      tumBySlot.get(k.slotId)!.push({ grup: k.grup, ad: k.ad, bas: k.bas ?? null, bit: k.bit ?? null });
      if (!miloKatAktif(k, bugun)) continue;
      if (!bySlot.has(k.slotId)) bySlot.set(k.slotId, []);
      bySlot.get(k.slotId)!.push({ grup: k.grup, ad: k.ad });
    }
    const { results: istisnalar } = await env.DB_MILO.prepare(
      `SELECT slotId, tarih, sebep FROM antrenman_programi_istisna`
    ).all<{ slotId: number; tarih: string; sebep: string | null }>();
    const istisnaBySlot = new Map<number, { tarih: string; sebep: string | null }[]>();
    for (const i of istisnalar) {
      if (!istisnaBySlot.has(i.slotId)) istisnaBySlot.set(i.slotId, []);
      istisnaBySlot.get(i.slotId)!.push({ tarih: i.tarih, sebep: i.sebep });
    }
    const { results: gunRows } = await env.DB_MILO.prepare(`SELECT slotId, gun FROM antrenman_programi_gun`).all<{ slotId: number; gun: number }>();
    const gunBySlot = new Map<number, number[]>();
    for (const g of gunRows) {
      if (!gunBySlot.has(g.slotId)) gunBySlot.set(g.slotId, []);
      gunBySlot.get(g.slotId)!.push(g.gun);
    }
    return json({
      slots: slots.map((s) => ({
        ...s,
        katilimcilar: bySlot.get(s.id) ?? [],
        katilimciTum: tumBySlot.get(s.id) ?? [],
        istisnalar: istisnaBySlot.get(s.id) ?? [],
        gunler: (gunBySlot.get(s.id) ?? [s.gun]).slice().sort((a, b) => a - b),
      })),
    });
  });

  router.post("/api/milo/antrenman-programi", async (request, env) => {
    const body = await readJson<{
      grup: string; gunler: number[]; baslangicSaat: string; bitisSaat: string; dersPlani?: string | null; kapasite?: number | null;
    }>(request);
    if (!body.grup || !Array.isArray(body.gunler) || !body.gunler.length || !body.baslangicSaat || !body.bitisSaat) {
      return badRequest("grup, gunler (non-empty array), baslangicSaat, bitisSaat are required");
    }
    const now = Date.now();
    const gunLegacy = Math.min(...body.gunler);
    const res = await env.DB_MILO.prepare(
      `INSERT INTO antrenman_programi (grup, gun, baslangicSaat, bitisSaat, hatirlatmaAktif, hatirlatmaDakika, sonHatirlatmaTarihi, dersPlani, kapasite, olusturulma, guncelleme)
       VALUES (?, ?, ?, ?, 0, 30, NULL, ?, ?, ?, ?)`
    )
      .bind(body.grup, gunLegacy, body.baslangicSaat, body.bitisSaat, body.dersPlani ?? null, body.kapasite ?? null, now, now)
      .run();
    const id = res.meta.last_row_id as number;
    for (const gun of body.gunler) {
      await env.DB_MILO.prepare(`INSERT OR IGNORE INTO antrenman_programi_gun (slotId, gun) VALUES (?, ?)`).bind(id, gun).run();
    }
    return json({ applied: true, id });
  });

  const MILO_SLOT_UPDATABLE_FIELDS = ["grup", "baslangicSaat", "bitisSaat", "dersPlani", "kapasite"] as const;

  router.put("/api/milo/antrenman-programi/:id", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const body = await readJson<Partial<Pick<MiloSlotRow, (typeof MILO_SLOT_UPDATABLE_FIELDS)[number]>> & { gunler?: number[] }>(request);
    const { gunler, ...rest } = body;
    if (gunler !== undefined && !gunler.length) return badRequest("gunler cannot be empty");
    const columns = Object.keys(rest);
    const invalid = columns.filter((c) => !(MILO_SLOT_UPDATABLE_FIELDS as readonly string[]).includes(c));
    if (invalid.length > 0) return badRequest(`invalid field(s): ${invalid.join(", ")}`);
    if (!columns.length && !gunler) return badRequest("no fields to update");

    if (columns.length || gunler) {
      const setCols = columns.map((c) => `${c} = ?`);
      const values: unknown[] = columns.map((c) => (rest as Record<string, unknown>)[c]);
      if (gunler !== undefined) {
        setCols.push("gun = ?");
        values.push(Math.min(...gunler));
      }
      setCols.push("guncelleme = ?");
      values.push(Date.now());
      values.push(id);
      await env.DB_MILO.prepare(`UPDATE antrenman_programi SET ${setCols.join(", ")} WHERE id = ?`)
        .bind(...values)
        .run();
    }
    if (gunler !== undefined) {
      await env.DB_MILO.prepare(`DELETE FROM antrenman_programi_gun WHERE slotId = ?`).bind(id).run();
      for (const gun of gunler) {
        await env.DB_MILO.prepare(`INSERT OR IGNORE INTO antrenman_programi_gun (slotId, gun) VALUES (?, ?)`).bind(id, gun).run();
      }
    }
    return json({ applied: true });
  });

  router.delete("/api/milo/antrenman-programi/:id", async (_request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    // D1/SQLite'ta ON DELETE CASCADE PRAGMA foreign_keys=ON olmadikca garanti degil — ana app'teki
    // deleteSlot() ile AYNI sekilde katilimci/istisna/gun satirlari burada ACIKCA temizleniyor.
    await env.DB_MILO.prepare("DELETE FROM antrenman_programi_katilimci WHERE slotId = ?").bind(id).run();
    await env.DB_MILO.prepare("DELETE FROM antrenman_programi_istisna WHERE slotId = ?").bind(id).run();
    await env.DB_MILO.prepare("DELETE FROM antrenman_programi_gun WHERE slotId = ?").bind(id).run();
    await env.DB_MILO.prepare("DELETE FROM antrenman_programi WHERE id = ?").bind(id).run();
    return json({ applied: true });
  });

  router.post("/api/milo/antrenman-programi/:id/katilimci", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const body = await readJson<{ grup: string; ad: string; bas?: string | null; bit?: string | null }>(request);
    if (!body.grup || !body.ad) return badRequest("grup, ad are required");
    const bas = body.bas ?? null, bit = body.bit ?? null;
    if (!tarihMi(bas) || !tarihMi(bit) || (bas && bit && bit <= bas)) return badRequest("invalid dates");
    // yeniden eklemek kaydı tarihleriyle yeniler (eski: INSERT OR IGNORE — tarihsiz eklemede aynı sonuç)
    await env.DB_MILO.prepare(
      `INSERT INTO antrenman_programi_katilimci (slotId, grup, ad, eklenme, bas, bit) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(slotId, grup, ad) DO UPDATE SET bas = excluded.bas, bit = excluded.bit`
    )
      .bind(id, body.grup, body.ad, Date.now(), bas, bit)
      .run();
    return json({ applied: true });
  });

  // v500: bir ders kaydının tarihlerini değiştir (gönderilen alanlar değişir; null = sınırsız)
  router.patch("/api/milo/antrenman-programi/:id/katilimci", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const body = await readJson<{ grup: string; ad: string; bas?: string | null; bit?: string | null }>(request);
    if (!body.grup || !body.ad) return badRequest("grup, ad are required");
    const r = await env.DB_MILO.prepare("SELECT bas, bit FROM antrenman_programi_katilimci WHERE slotId = ? AND grup = ? AND ad = ?").bind(id, body.grup, body.ad).first<{ bas: string | null; bit: string | null }>();
    if (!r) return json({ error: "not-found" }, { status: 404 });
    const bas = "bas" in body ? body.bas ?? null : r.bas, bit = "bit" in body ? body.bit ?? null : r.bit;
    if (!tarihMi(bas) || !tarihMi(bit) || (bas && bit && bit <= bas)) return badRequest("invalid dates");
    await env.DB_MILO.prepare("UPDATE antrenman_programi_katilimci SET bas = ?, bit = ? WHERE slotId = ? AND grup = ? AND ad = ?").bind(bas, bit, id, body.grup, body.ad).run();
    return json({ applied: true, bas, bit });
  });

  // v500: öğrenciyi başka derse taşı — tarih: yeni derste ilk gün. Eski derste kayıt o günden itibaren biter (tarihçe kalır;
  // tarih eski kaydın başlangıcından önce/aynıysa eski kayıt silinir). İkisi tek seferde (batch).
  router.post("/api/milo/antrenman-programi-tasi", async (request, env) => {
    const b = await readJson<{ grup: string; ad: string; kaynak: number; hedef: number; tarih: string }>(request);
    if (!b.grup || !b.ad || !b.kaynak || !b.hedef || b.kaynak === b.hedef || !tarihMi(b.tarih) || !b.tarih) return badRequest("grup, ad, kaynak, hedef, tarih required");
    const db = env.DB_MILO;
    const hedef = await db.prepare("SELECT id FROM antrenman_programi WHERE id = ?").bind(b.hedef).first();
    if (!hedef) return json({ error: "hedef-yok" }, { status: 404 });
    const eski = await db.prepare("SELECT bas, bit FROM antrenman_programi_katilimci WHERE slotId = ? AND grup = ? AND ad = ?").bind(b.kaynak, b.grup, b.ad).first<{ bas: string | null; bit: string | null }>();
    const adim = [];
    if (eski) {
      if (eski.bas && b.tarih <= eski.bas) adim.push(db.prepare("DELETE FROM antrenman_programi_katilimci WHERE slotId = ? AND grup = ? AND ad = ?").bind(b.kaynak, b.grup, b.ad));
      else if (!eski.bit || b.tarih < eski.bit) adim.push(db.prepare("UPDATE antrenman_programi_katilimci SET bit = ? WHERE slotId = ? AND grup = ? AND ad = ?").bind(b.tarih, b.kaynak, b.grup, b.ad));
    }
    adim.push(db.prepare(
      `INSERT INTO antrenman_programi_katilimci (slotId, grup, ad, eklenme, bas, bit) VALUES (?, ?, ?, ?, ?, NULL)
       ON CONFLICT(slotId, grup, ad) DO UPDATE SET bas = excluded.bas, bit = NULL`
    ).bind(b.hedef, b.grup, b.ad, Date.now(), b.tarih));
    await db.batch(adim);
    return json({ applied: true });
  });

  router.delete("/api/milo/antrenman-programi/:id/katilimci", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const url = new URL(request.url);
    const grup = url.searchParams.get("grup");
    const ad = url.searchParams.get("ad");
    if (!grup || !ad) return badRequest("grup, ad are required");
    await env.DB_MILO.prepare(`DELETE FROM antrenman_programi_katilimci WHERE slotId = ? AND grup = ? AND ad = ?`)
      .bind(id, grup, ad)
      .run();
    return json({ applied: true });
  });

  router.post("/api/milo/antrenman-programi/:id/istisna", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const body = await readJson<{ tarih: string; sebep?: string }>(request);
    if (!body.tarih) return badRequest("tarih is required");
    await env.DB_MILO.prepare(
      `INSERT INTO antrenman_programi_istisna (slotId, tarih, sebep, olusturulma) VALUES (?, ?, ?, ?)
       ON CONFLICT(slotId, tarih) DO UPDATE SET sebep = excluded.sebep`
    )
      .bind(id, body.tarih, body.sebep ?? null, Date.now())
      .run();
    return json({ applied: true });
  });

  router.delete("/api/milo/antrenman-programi/:id/istisna", async (request, env, params) => {
    const id = Number(params.id);
    if (!id) return badRequest("invalid id");
    const tarih = new URL(request.url).searchParams.get("tarih");
    if (!tarih) return badRequest("tarih is required");
    await env.DB_MILO.prepare(`DELETE FROM antrenman_programi_istisna WHERE slotId = ? AND tarih = ?`).bind(id, tarih).run();
    return json({ applied: true });
  });
}
