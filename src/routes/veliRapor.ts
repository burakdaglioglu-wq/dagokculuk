import { veliAcildi } from "./veliLink";
import type { Router } from "../router";
import { json, badRequest, notFound } from "../lib/json";
import { resolveIzleKodu } from "../db/athletes";
import { listByGrupWithKatilimcilar } from "../db/antrenmanProgrami";
import { getMeta } from "../db/meta";

/** Veliye aylık rapor (2026-09-28) — public/rapor.html. Canlı İzleme ile AYNI tahmin edilemez sporcu kodunu
 * (athletes.izleKodu) kullanır; kod tek bir sporcuya çözülür ve YALNIZCA onun o ayki devamı, kayıtlı olduğu
 * derslerin saatleri ve seri özetleri döner. Telefon, not, aidat gibi hiçbir kişisel/iç bilgi dönmez. */
export function registerVeliRaporRoutes(router: Router): void {
  router.get("/api/veli-rapor/:kod", async (request, env, params) => {
    const hedef = await resolveIzleKodu(env, params.kod);
    if (!hedef) return notFound("invalid code");
    const ay = new URL(request.url).searchParams.get("ay") || "";
    if (!/^\d{4}-\d{2}$/.test(ay)) return badRequest("ay=YYYY-MM required");
    if (new URL(request.url).searchParams.get("onizle") !== "1") await veliAcildi(env, params.kod); // antrenörün "Karneyi gör"ü veli açtı sayılmaz · 💌 Velilere Gönder: linki açtı
    const like = ay + "-%";

    const { results: yoklama } = await env.DB.prepare(
      `SELECT tarih, saat, geldi, grup FROM attendance_auto WHERE ad = ?1 AND tarih LIKE ?2
       UNION ALL SELECT tarih, saat, geldi, grup FROM attendance_auto_archive WHERE ad = ?1 AND tarih LIKE ?2`
    ).bind(hedef.ad, like).all<{ tarih: string; saat: string | null; geldi: number; grup: string | null }>();

    const { results: seriler } = await env.DB.prepare(
      "SELECT tarih, puan, oklar_json FROM series WHERE grup = ? AND ad = ? AND tarih LIKE ? AND iptal = 0 ORDER BY t ASC"
    ).bind(hedef.grup, hedef.ad, like).all<{ tarih: string; puan: number; oklar_json: string }>();

    const slots = await listByGrupWithKatilimcilar(env);
    const dersler = slots
      .filter((s) => (s.katilimcilar || []).some((k) => k.grup === hedef.grup && k.ad === hedef.ad))
      .map((s) => ({
        ad: s.grup,
        gunler: s.gunler,
        baslangicSaat: s.baslangicSaat,
        bitisSaat: s.bitisSaat,
        iptaller: (s.istisnalar || []).filter((i) => (i.tarih || "").startsWith(ay)).map((i) => i.tarih),
      }));

    // 2026-10-05 veli sayfası genişletmesi: aidat DURUMU (tutar yok; muafsa hiç gösterilmez), son 6 ay devam + ok ortalaması,
    // Form Lab karnesinin son kayıtları (puan + bulgu başlıkları), o ay skor girilen günler (yoklamaya işlenmemiş gelişler).
    const ayEkle = (a: string, n: number) => { const [y, m] = a.split("-").map(Number); const d = new Date(Date.UTC(y, m - 1 + n, 1)); return d.getUTCFullYear() + "-" + String(d.getUTCMonth() + 1).padStart(2, "0"); };
    const aylar = [-5, -4, -3, -2, -1, 0].map((n) => ayEkle(ay, n)), ilk = aylar[0] + "-01", son = ay + "-31";
    const sp = await env.DB.prepare("SELECT aidatMuaf FROM athletes WHERE grup = ? AND ad = ?").bind(hedef.grup, hedef.ad).first<{ aidatMuaf: number }>();
    const due = await env.DB.prepare("SELECT odendi, notMetin FROM dues WHERE ad = ? AND ay = ?").bind(hedef.ad, ay).first<{ odendi: number; notMetin: string | null }>();
    const aidat = sp?.aidatMuaf || (!due?.odendi && due?.notMetin?.startsWith("❄️")) ? null : { durum: due?.odendi ? "odendi" : "bekleniyor", paket: due?.odendi && due.notMetin && due.notMetin.startsWith("📦") ? due.notMetin.split(" · ")[0] : null };
    // 2026-10-30: son 12 ayın aidat durumu (yine TUTAR YOK). İlk ödemeden önceki aylar gösterilmez (o zaman kulüpte değildi);
    // dondurulmuş ay "dondu". Muaf sporcuda hiç dönmez.
    let aidatGecmis: { ay: string; durum: "odendi" | "bekleniyor" | "dondu" }[] | null = null;
    if (aidat) {
      const { results: d12 } = await env.DB.prepare("SELECT ay, odendi, notMetin FROM dues WHERE ad = ? AND ay BETWEEN ? AND ?")
        .bind(hedef.ad, ayEkle(ay, -11), ay).all<{ ay: string; odendi: number; notMetin: string | null }>();
      const m: Record<string, { odendi: number; notMetin: string | null }> = {};
      d12.forEach((r) => { m[r.ay] = r; });
      const ilkOdeme = d12.filter((r) => r.odendi).map((r) => r.ay).sort()[0];
      if (ilkOdeme) aidatGecmis = Array.from({ length: 12 }, (_, i) => ayEkle(ay, i - 11)).filter((a) => a >= ilkOdeme)
        .map((a) => ({ ay: a, durum: m[a]?.odendi ? "odendi" : (m[a]?.notMetin || "").startsWith("❄️") ? "dondu" : "bekleniyor" }));
    }
    const { results: y6 } = await env.DB.prepare(
      `SELECT tarih, geldi, grup FROM attendance_auto WHERE ad = ?1 AND tarih BETWEEN ?2 AND ?3
       UNION ALL SELECT tarih, geldi, grup FROM attendance_auto_archive WHERE ad = ?1 AND tarih BETWEEN ?2 AND ?3`
    ).bind(hedef.ad, ilk, son).all<{ tarih: string; geldi: number; grup: string | null }>();
    const { results: s6 } = await env.DB.prepare("SELECT tarih, puan, oklar_json FROM series WHERE grup = ? AND ad = ? AND tarih BETWEEN ? AND ? AND iptal = 0")
      .bind(hedef.grup, hedef.ad, ilk, son).all<{ tarih: string; puan: number; oklar_json: string }>();
    const gun: Record<string, Set<string>> = {}, ok: Record<string, { p: number; n: number }> = {};
    y6.forEach((r) => { if (r.geldi === 0 || (r.grup && r.grup !== hedef.grup)) return; (gun[r.tarih.slice(0, 7)] ??= new Set()).add(r.tarih); });
    s6.forEach((s) => {
      const a = s.tarih.slice(0, 7); (gun[a] ??= new Set()).add(s.tarih);
      let n = 0; try { n = (JSON.parse(s.oklar_json || "[]") as unknown[]).length; } catch { n = 0; }
      const o = (ok[a] ??= { p: 0, n: 0 }); o.p += s.puan || 0; o.n += n;
    });
    const gelisim = aylar.map((a) => ({ ay: a, gun: gun[a]?.size ?? 0, okOrt: ok[a]?.n ? Math.round((ok[a].p / ok[a].n) * 10) / 10 : null, ok: ok[a]?.n ?? 0 }));
    let formLab: { tarih: string; puan: number; n: number; bulgular: string[]; takipSn: number | null }[] = [];
    try {
      const v = await getMeta(env, "form_lab"), o = (v ? JSON.parse(v) : {}) as Record<string, { t?: number; sil?: boolean; tarih: string; puan: number; n: number; bulgular?: string[]; takipSn?: number | null }>, on = hedef.grup + "|" + hedef.ad + "|";
      formLab = Object.keys(o).filter((k) => k.startsWith(on) && o[k] && !o[k].sil).map((k) => o[k]).sort((a, b) => (b.t || 0) - (a.t || 0)).slice(0, 5)
        .map((r) => ({ tarih: r.tarih, puan: r.puan, n: r.n, bulgular: (r.bulgular || []).slice(0, 2), takipSn: r.takipSn ?? null }));
    } catch { formLab = []; }

    // 📈 v631 aylık karne: Dojo kuşağı (oyun), antrenörün VELİYE yazdığı not (veli_karne; iç not değil), özel derste ölçülen koşu süreleri
    const oku = async <T>(k: string): Promise<Record<string, T>> => { try { return (JSON.parse((await getMeta(env, k)) || "{}") || {}) as Record<string, T>; } catch { return {}; } };
    const kim = hedef.grup + "|" + hedef.ad;
    const kusak = (await oku<{ p?: number }>("km_kalici"))["kusak|" + kim]?.p ?? null;
    const kNot = String((await oku<{ not?: string }>("veli_karne"))[ay + "|" + kim]?.not || "").slice(0, 400);
    const oz = await oku<{ tarih?: string; d?: { m: number; s: number }[] }>("ozel_ders"), kos: Record<string, { tarih: string; s: number }[]> = {};
    Object.keys(oz).filter((k) => k.startsWith("kos|" + kim + "|")).map((k) => oz[k]).filter((r) => r && r.tarih && r.tarih <= son).sort((a, b) => (a.tarih! < b.tarih! ? -1 : 1))
      .forEach((r) => { const e: Record<string, number> = {}; (r.d || []).forEach((x) => { if (x.s > 0) e[x.m] = Math.min(e[x.m] ?? 1e9, x.s); }); Object.keys(e).forEach((m) => (kos[m] ??= []).push({ tarih: r.tarih!, s: e[m] })); });
    const kosu = Object.keys(kos).map((m) => ({ m: +m, ilk: kos[m][0], enIyi: kos[m].reduce((a, b) => (b.s < a.s ? b : a)), gun: kos[m].length })).sort((a, b) => a.m - b.m);

    return json({
      karne: { kusak, not: kNot, kosu },
      ad: hedef.ad,
      grup: hedef.grup,
      ay,
      aidat,
      aidatGecmis,
      gelisim,
      formLab,
      skorGunleri: [...new Set(seriler.map((s) => s.tarih))],
      // aynı isimde başka gruptan bir sporcunun kaydı karışmasın
      yoklama: yoklama.filter((y) => !y.grup || y.grup === hedef.grup).map((y) => ({ tarih: y.tarih, saat: y.saat, geldi: y.geldi !== 0 })),
      seriler: seriler.map((s) => {
        let okSay = 0;
        try { okSay = (JSON.parse(s.oklar_json || "[]") as unknown[]).length; } catch { okSay = 0; }
        return { tarih: s.tarih, puan: s.puan, okSay };
      }),
      dersler,
    });
  });
}
