import type { Env } from "../env";
import { ucretPlaniIsimTasi } from "../lib/ucretPlaniTasi";
import { resolveAthleteRedirect } from "./moves";
import type { AthleteRow } from "./athletes";

// "Çift Kayıt Birleştir" (2026-09-20) — aynı kişi iki kez kayıtlıysa (ör. "Test Elif" / "TEST ELİF")
// kaynak kaydın TÜM çocuk satırları (seriler, aidat, yoklama, atış günlüğü, ders katılımcıları) hedefe
// taşınır, hedefin BOŞ skaler alanları kaynaktan doldurulur, JSON listeleri birleştirilir; kaynak
// satırı silinir ve moveAthlete ile AYNI tombstone + yönlendirme yazılır — böylece başka bir cihazdan
// eski anahtara gelen gecikmiş bir yazma, kopyayı diriltmek yerine hedefe akar.
export async function mergeAthlete(
  env: Env,
  fromGrup: string,
  fromAd: string,
  toGrup: string,
  toAd: string,
  zaman: number
): Promise<{ applied: boolean; reason?: string; moved?: Record<string, number> }> {
  const source = await resolveAthleteRedirect(env, { grup: fromGrup, ad: fromAd });
  const target = await resolveAthleteRedirect(env, { grup: toGrup, ad: toAd });
  if (source.grup === target.grup && source.ad === target.ad) return { applied: false, reason: "same-athlete" };
  const srcRow = await env.DB.prepare("SELECT * FROM athletes WHERE grup = ? AND ad = ?").bind(source.grup, source.ad).first<AthleteRow>();
  const dstRow = await env.DB.prepare("SELECT * FROM athletes WHERE grup = ? AND ad = ?").bind(target.grup, target.ad).first<AthleteRow>();
  // Sahipsiz isim (2026-10-02): sporcu kaydı yok ama o isimle yoklama/aidat/seri var (ör. "DENIZ TUNA YILMAZ"
  // düz I ile yazılmış yoklama) — kayıtları hedefe taşımak için boş bir kaynak satırıyla devam edilir.
  const kaynakSatir = srcRow || ({} as AthleteRow);
  if (!dstRow) return { applied: false, reason: "target-missing" };

  const say = async (sql: string, ...args: unknown[]) => {
    const r = await env.DB.prepare(sql).bind(...args).first<{ n: number }>();
    return r?.n ?? 0;
  };
  const moved = {
    seri: await say("SELECT COUNT(*) AS n FROM series WHERE grup = ? AND ad = ?", source.grup, source.ad),
    aidat: await say("SELECT COUNT(*) AS n FROM dues WHERE ad = ?", source.ad),
    yoklama: await say("SELECT COUNT(*) AS n FROM attendance_auto WHERE ad = ?", source.ad),
  };

  // JSON listeleri birleştir; skaler alanlarda hedef doluysa hedef kalır, boşsa kaynak gelir.
  const arr = (s: string | null | undefined): unknown[] => {
    try { const v = JSON.parse(s || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
  };
  const dedupe = (a: unknown[]) => {
    const seen = new Set<string>();
    return a.filter((x) => { const k = JSON.stringify(x); if (seen.has(k)) return false; seen.add(k); return true; });
  };
  const detayliOklar = dedupe(arr(dstRow.detayliOklar_json).concat(arr(kaynakSatir.detayliOklar_json)));
  const kartGecmisi = dedupe(arr(dstRow.kartGecmisi_json).concat(arr(kaynakSatir.kartGecmisi_json)));
  const gecmisSezonlar = dedupe(arr(dstRow.gecmisSezonlar_json).concat(arr(kaynakSatir.gecmisSezonlar_json)));
  const biyomotor = dedupe(arr(dstRow.biyomotorTestleri_json).concat(arr(kaynakSatir.biyomotorTestleri_json)));
  const dolu = (v: unknown) => v !== null && v !== undefined && v !== "" && v !== 0;
  const sec = <T,>(d: T, s: T): T => (dolu(d) || s === undefined ? d : s); // sahipsiz kaynakta alan yok (undefined) → hedefinki
  const coin = (dstRow.coin || 0) + (kaynakSatir.coin || 0);
  const xAdet = (dstRow.xAdet || 0) + (kaynakSatir.xAdet || 0);
  const toplamSkor = (dstRow.toplamSkor || 0) + (kaynakSatir.toplamSkor || 0);
  const sonSkorZamani = Math.max(dstRow.sonSkorZamani || 0, kaynakSatir.sonSkorZamani || 0) || null;

  await env.DB.batch([
    // çocuk satırlar: PK çakışmayanlar taşınır, çakışanlarda hedefinki kalır
    env.DB.prepare("UPDATE series SET grup = ?, ad = ? WHERE grup = ? AND ad = ?").bind(target.grup, target.ad, source.grup, source.ad),
    env.DB.prepare("UPDATE shot_log SET grup = ?, ad = ? WHERE ad = ?").bind(target.grup, target.ad, source.ad),
    env.DB.prepare("INSERT OR IGNORE INTO dues (ad, ay, odendi, tutar, tarih) SELECT ?, ay, odendi, tutar, tarih FROM dues WHERE ad = ?").bind(target.ad, source.ad),
    env.DB.prepare(
      `UPDATE dues SET odendi = 1,
         tutar = (SELECT s.tutar FROM dues s WHERE s.ad = ?1 AND s.ay = dues.ay),
         tarih = (SELECT s.tarih FROM dues s WHERE s.ad = ?1 AND s.ay = dues.ay)
       WHERE ad = ?2 AND odendi = 0 AND ay IN (SELECT ay FROM dues WHERE ad = ?1 AND odendi = 1)`
    ).bind(source.ad, target.ad),
    env.DB.prepare("DELETE FROM dues WHERE ad = ?").bind(source.ad),
    env.DB.prepare("INSERT OR IGNORE INTO aidat_hatirlatma_log (ad, ay, t) SELECT ?, ay, t FROM aidat_hatirlatma_log WHERE ad = ?").bind(target.ad, source.ad),
    env.DB.prepare("DELETE FROM aidat_hatirlatma_log WHERE ad = ?").bind(source.ad),
    env.DB.prepare("INSERT OR IGNORE INTO attendance_auto (tarih, ad, grup, saat) SELECT tarih, ?, ?, saat FROM attendance_auto WHERE ad = ?").bind(target.ad, target.grup, source.ad),
    env.DB.prepare("DELETE FROM attendance_auto WHERE ad = ?").bind(source.ad),
    env.DB.prepare("INSERT OR IGNORE INTO attendance_auto_archive (tarih, ad, grup, saat, elle, geldi) SELECT tarih, ?, ?, saat, elle, geldi FROM attendance_auto_archive WHERE ad = ?").bind(target.ad, target.grup, source.ad),
    env.DB.prepare("DELETE FROM attendance_auto_archive WHERE ad = ?").bind(source.ad),
    env.DB.prepare("INSERT OR IGNORE INTO antrenman_programi_katilimci (slotId, grup, ad, eklenme) SELECT slotId, ?, ?, eklenme FROM antrenman_programi_katilimci WHERE grup = ? AND ad = ?").bind(target.grup, target.ad, source.grup, source.ad),
    env.DB.prepare("DELETE FROM antrenman_programi_katilimci WHERE grup = ? AND ad = ?").bind(source.grup, source.ad),
    // hedef satırı: birleşik alanlar
    env.DB.prepare(
      `UPDATE athletes SET kod = ?, dogumYili = ?, sinif = ?, yay = ?, cinsiyet = ?, toplamSkor = ?, xAdet = ?, sonSkorZamani = ?, coin = ?,
         kartGecmisi_json = ?, gecmisSezonlar_json = ?, detayliOklar_json = ?, biyomotorTestleri_json = ?,
         acilKisi = ?, acilTelefon = ?, antrenmanNotu = ?, genelNot = ?, dogumTarihi = ?, katilmaTarihi = ?, aileMeslek = ?, veli2Kisi = ?, veli2Telefon = ?,
         saglikRaporuBitis = ?, lisansBitis = ?, fotoUrl = ?, lastModified = ?
       WHERE grup = ? AND ad = ?`
    ).bind(
      sec(dstRow.kod, kaynakSatir.kod), sec(dstRow.dogumYili, kaynakSatir.dogumYili), sec(dstRow.sinif, kaynakSatir.sinif), sec(dstRow.yay, kaynakSatir.yay), sec(dstRow.cinsiyet, kaynakSatir.cinsiyet),
      toplamSkor, xAdet, sonSkorZamani, coin,
      JSON.stringify(kartGecmisi), JSON.stringify(gecmisSezonlar), JSON.stringify(detayliOklar), JSON.stringify(biyomotor),
      sec(dstRow.acilKisi, kaynakSatir.acilKisi), sec(dstRow.acilTelefon, kaynakSatir.acilTelefon), sec(dstRow.antrenmanNotu, kaynakSatir.antrenmanNotu), sec(dstRow.genelNot, kaynakSatir.genelNot),
      sec(dstRow.dogumTarihi, kaynakSatir.dogumTarihi), sec(dstRow.katilmaTarihi, kaynakSatir.katilmaTarihi), sec(dstRow.aileMeslek, kaynakSatir.aileMeslek), sec(dstRow.veli2Kisi, kaynakSatir.veli2Kisi), sec(dstRow.veli2Telefon, kaynakSatir.veli2Telefon),
      sec(dstRow.saglikRaporuBitis, kaynakSatir.saglikRaporuBitis), sec(dstRow.lisansBitis, kaynakSatir.lisansBitis), sec(dstRow.fotoUrl, kaynakSatir.fotoUrl), zaman,
      target.grup, target.ad
    ),
    // profil fotoğrafı (fotolar, 2026-10-21): hedefte yoksa kaynağınki taşınır, varsa hedefinki kalır
    env.DB.prepare("UPDATE OR IGNORE fotolar SET anahtar = ? WHERE anahtar = ?").bind("s:" + target.grup + "|" + target.ad, "s:" + source.grup + "|" + source.ad),
    env.DB.prepare("DELETE FROM fotolar WHERE anahtar = ?").bind("s:" + source.grup + "|" + source.ad),
    env.DB.prepare("UPDATE OR IGNORE fotolar SET anahtar = ? WHERE anahtar = ?").bind("k:" + target.grup + "|" + target.ad, "k:" + source.grup + "|" + source.ad),
    env.DB.prepare("DELETE FROM fotolar WHERE anahtar = ?").bind("k:" + source.grup + "|" + source.ad),
    env.DB.prepare("UPDATE fiziksel_foto SET grup = ?, ad = ? WHERE grup = ? AND ad = ?").bind(target.grup, target.ad, source.grup, source.ad),
    // kaynak: sil + tombstone (tasindi=1, Silinenler listesinde görünmez) + yönlendirme
    env.DB.prepare("DELETE FROM athletes WHERE grup = ? AND ad = ?").bind(source.grup, source.ad),
    env.DB.prepare(
      `INSERT INTO deleted_athletes (grup, ad, tarih, tasindi) VALUES (?, ?, ?, 1)
       ON CONFLICT(grup, ad) DO UPDATE SET tarih = excluded.tarih, tasindi = 1`
    ).bind(source.grup, source.ad, zaman),
    env.DB.prepare(
      `INSERT INTO athlete_moves (eski_grup, eski_ad, yeni_grup, yeni_ad, tasindi_zaman) VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(eski_grup, eski_ad) DO UPDATE SET yeni_grup = excluded.yeni_grup, yeni_ad = excluded.yeni_ad, tasindi_zaman = excluded.tasindi_zaman`
    ).bind(source.grup, source.ad, target.grup, target.ad, zaman),
  ]);
  await ucretPlaniIsimTasi(env.DB, source.ad, target.ad);
  return { applied: true, moved };
}

// "İsim Düzelt" (2026-09-28) — kullanıcı: "bir harfle yanlış yazmış olabilirim, düzeltebilmeli, veri kaybı
// olmadan". Eski yol (moveAthlete ile satırı yeniden adlandırmak) SADECE athletes satırını değiştiriyordu:
// seriler/aidat/yoklama/atış günlüğü/ders kaydı eski isimde kalıyor, yeniden yüklemede yeni isme bağlanmıyordu.
// Burada yeni isimle BOŞ bir hedef satır açılır (toplam/sayaç/JSON listeleri sıfır, geri kalan alanlar
// kaynaktan kopya) ve mergeAthlete ile TÜM çocuk satırlar ona taşınır — birleştirmeyle birebir aynı, test
// edilmiş yol. Yeni ismin eski bir silinme işareti/yönlendirmesi varsa önce temizlenir (yoksa gizlenir ya da
// başka bir kayda yönlenirdi).
export async function renameAthlete(
  env: Env,
  grup: string,
  ad: string,
  yeniAd: string,
  zaman: number,
  yeniGrupIstek?: string
): Promise<{ applied: boolean; reason?: string; moved?: Record<string, number> }> {
  const source = await resolveAthleteRedirect(env, { grup, ad });
  const yeniGrup = yeniGrupIstek || source.grup;
  if (!["buyukler", "yildizlar", "kucukler", "minikler"].includes(yeniGrup)) return { applied: false, reason: "invalid-group" };
  if (source.ad === yeniAd && source.grup === yeniGrup) return { applied: false, reason: "same-name" };
  const varMi = await env.DB.prepare("SELECT 1 AS n FROM athletes WHERE grup = ? AND ad = ?").bind(yeniGrup, yeniAd).first();
  if (varMi) return { applied: false, reason: "target-exists" };
  const src = await env.DB.prepare("SELECT * FROM athletes WHERE grup = ? AND ad = ?").bind(source.grup, source.ad).first<Record<string, unknown>>();
  if (!src) return { applied: false, reason: "source-missing" };

  const satir: Record<string, unknown> = {
    ...src, grup: yeniGrup, ad: yeniAd, toplamSkor: 0, xAdet: 0, coin: 0, izleKodu: null, lastModified: zaman,
    kartGecmisi_json: "[]", gecmisSezonlar_json: "[]", detayliOklar_json: "[]", biyomotorTestleri_json: "[]",
  };
  const kolonlar = Object.keys(satir);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM deleted_athletes WHERE grup = ? AND ad = ?").bind(yeniGrup, yeniAd),
    env.DB.prepare("DELETE FROM athlete_moves WHERE eski_grup = ? AND eski_ad = ?").bind(yeniGrup, yeniAd),
    env.DB.prepare(`INSERT INTO athletes (${kolonlar.join(", ")}) VALUES (${kolonlar.map(() => "?").join(", ")})`).bind(...kolonlar.map((k) => satir[k] ?? null)),
  ]);
  const r = await mergeAthlete(env, source.grup, source.ad, yeniGrup, yeniAd, zaman);
  if (!r.applied) {
    await env.DB.prepare("DELETE FROM athletes WHERE grup = ? AND ad = ?").bind(yeniGrup, yeniAd).run();
    return r;
  }
  if (src.izleKodu) await env.DB.prepare("UPDATE athletes SET izleKodu = ? WHERE grup = ? AND ad = ?").bind(src.izleKodu, yeniGrup, yeniAd).run();
  return { applied: true, moved: r.moved };
}

// Kategori Taşı onarımı (2026-09-28) — eski taşıma yolu (moveAthlete) SADECE athletes satırını taşıyordu;
// seriler, atış günlüğü, ders kayıtları eski (grup, ad) anahtarında; isim de değiştiyse yoklama/aidat eski
// isimde kaldı → yeniden yüklemede sporcuya bağlanmıyordu. Her taşıma için zincirin SON hedefi bulunur ve
// kopuk satırlar ona taşınır (çakışanda hedefinki kalır). İsme bağlı tablolar (yoklama, aidat) yalnızca isim
// değiştiyse VE eski isim şu an başka hiçbir sporcuda kullanılmıyorsa taşınır.
export interface KopukTasima { eskiGrup: string; eskiAd: string; hedefGrup: string; hedefAd: string; seri: number; atis: number; ders: number; yoklama: number; aidat: number; }
export async function tasimaKopuklari(env: Env): Promise<KopukTasima[]> {
  // Yalnız eski adında hâlâ veri kalan taşımalar — eskiden HER taşıma için ~8 sorgu atılıyordu (yüzlerce taşımada
  // saniyeler sürüp aynı anda gelen birleştirme isteğini düşürüyordu). Kalan veri yoksa aşağıdaki döngü zaten atlıyordu.
  const { results } = await env.DB.prepare(
    `SELECT DISTINCT m.eski_grup, m.eski_ad FROM athlete_moves m WHERE
       EXISTS (SELECT 1 FROM series s WHERE s.grup = m.eski_grup AND s.ad = m.eski_ad)
       OR EXISTS (SELECT 1 FROM shot_log l WHERE l.grup = m.eski_grup AND l.ad = m.eski_ad)
       OR EXISTS (SELECT 1 FROM antrenman_programi_katilimci k WHERE k.grup = m.eski_grup AND k.ad = m.eski_ad)
       OR EXISTS (SELECT 1 FROM attendance_auto a WHERE a.ad = m.eski_ad)
       OR EXISTS (SELECT 1 FROM attendance_auto_archive r WHERE r.ad = m.eski_ad)
       OR EXISTS (SELECT 1 FROM dues d WHERE d.ad = m.eski_ad)`
  ).all<{ eski_grup: string; eski_ad: string }>();
  const say = async (sql: string, ...args: unknown[]) => (await env.DB.prepare(sql).bind(...args).first<{ n: number }>())?.n ?? 0;
  const out: KopukTasima[] = [];
  for (const m of results) {
    const hedef = await resolveAthleteRedirect(env, { grup: m.eski_grup, ad: m.eski_ad });
    if (hedef.grup === m.eski_grup && hedef.ad === m.eski_ad) continue;
    if (!(await say("SELECT COUNT(*) AS n FROM athletes WHERE grup = ? AND ad = ?", hedef.grup, hedef.ad))) continue;
    const adDegisti = hedef.ad !== m.eski_ad;
    const eskiAdKullanimda = adDegisti ? await say("SELECT COUNT(*) AS n FROM athletes WHERE ad = ?", m.eski_ad) : 1;
    const k: KopukTasima = {
      eskiGrup: m.eski_grup, eskiAd: m.eski_ad, hedefGrup: hedef.grup, hedefAd: hedef.ad,
      seri: await say("SELECT COUNT(*) AS n FROM series WHERE grup = ? AND ad = ?", m.eski_grup, m.eski_ad),
      atis: await say("SELECT COUNT(*) AS n FROM shot_log WHERE grup = ? AND ad = ?", m.eski_grup, m.eski_ad),
      ders: await say("SELECT COUNT(*) AS n FROM antrenman_programi_katilimci WHERE grup = ? AND ad = ?", m.eski_grup, m.eski_ad),
      yoklama: eskiAdKullanimda ? 0 : (await say("SELECT COUNT(*) AS n FROM attendance_auto WHERE ad = ?", m.eski_ad)) + (await say("SELECT COUNT(*) AS n FROM attendance_auto_archive WHERE ad = ?", m.eski_ad)),
      aidat: eskiAdKullanimda ? 0 : await say("SELECT COUNT(*) AS n FROM dues WHERE ad = ?", m.eski_ad),
    };
    if (k.seri || k.atis || k.ders || k.yoklama || k.aidat) out.push(k);
  }
  return out;
}
export async function tasimaOnar(env: Env): Promise<KopukTasima[]> {
  const liste = await tasimaKopuklari(env);
  const zaman = Date.now();
  for (const k of liste) {
    const e = [k.eskiGrup, k.eskiAd], h = [k.hedefGrup, k.hedefAd];
    const adimlar = [
      env.DB.prepare("UPDATE series SET grup = ?, ad = ? WHERE grup = ? AND ad = ?").bind(...h, ...e),
      env.DB.prepare("UPDATE shot_log SET grup = ?, ad = ? WHERE grup = ? AND ad = ?").bind(...h, ...e),
      env.DB.prepare("INSERT OR IGNORE INTO antrenman_programi_katilimci (slotId, grup, ad, eklenme) SELECT slotId, ?, ?, eklenme FROM antrenman_programi_katilimci WHERE grup = ? AND ad = ?").bind(...h, ...e),
      env.DB.prepare("DELETE FROM antrenman_programi_katilimci WHERE grup = ? AND ad = ?").bind(...e),
    ];
    if (k.yoklama) {
      adimlar.push(
        env.DB.prepare("INSERT OR IGNORE INTO attendance_auto (tarih, ad, grup, saat, elle, geldi) SELECT tarih, ?, ?, saat, elle, geldi FROM attendance_auto WHERE ad = ?").bind(k.hedefAd, k.hedefGrup, k.eskiAd),
        env.DB.prepare("DELETE FROM attendance_auto WHERE ad = ?").bind(k.eskiAd),
        env.DB.prepare("INSERT OR IGNORE INTO attendance_auto_archive (tarih, ad, grup, saat, elle, geldi) SELECT tarih, ?, ?, saat, elle, geldi FROM attendance_auto_archive WHERE ad = ?").bind(k.hedefAd, k.hedefGrup, k.eskiAd),
        env.DB.prepare("DELETE FROM attendance_auto_archive WHERE ad = ?").bind(k.eskiAd),
      );
    }
    if (k.aidat) {
      adimlar.push(
        env.DB.prepare("INSERT OR IGNORE INTO dues (ad, ay, odendi, tutar, tarih) SELECT ?, ay, odendi, tutar, tarih FROM dues WHERE ad = ?").bind(k.hedefAd, k.eskiAd),
        env.DB.prepare("DELETE FROM dues WHERE ad = ?").bind(k.eskiAd),
      );
    }
    adimlar.push(env.DB.prepare("UPDATE athletes SET lastModified = ? WHERE grup = ? AND ad = ?").bind(zaman, ...h));
    await env.DB.batch(adimlar);
  }
  return liste;
}
