import type { Env } from "../env";
import { turkiyeSaatBilgisi } from "./reminders";

/** 💾 Milo günlük yedeği (v693): DAĞ'daki daily_backups'ın karşılığı. Ayrı tablo yok; DB_MILO.meta içinde durur:
 *   yedek_bas:<gün> = { t, uye, parca } · yedek:<gün>:<000> = yedeğin parçaları. Gün = YYYY-MM-DD; sonundaki "o" = geri yüklemeden hemen önceki hal.
 * Girmeyenler: giriş hesapları, oturumlar, PIN'ler (geri yükleme kimseyi dışarıda bırakmasın), üye fotoğrafları (foto:) ve sunum görselleri (g:).
 * Bu girmeyenlere geri yükleme de dokunmaz. Sıra önemli: antrenman_programi, ona bağlı tablolardan önce. */
const TABLOLAR: [string, string?][] = [
  ["members"], ["dues"], ["attendance_auto"], ["personnel"], ["personnel_attendance"], ["antrenman_programi"], ["antrenman_programi_gun"],
  ["antrenman_programi_katilimci"], ["antrenman_programi_istisna"], ["ders_icerikleri"], ["ders_kullanim_log"], ["ders_degerlendirme"], ["custom_classes"],
  ["member_skills"], ["gunluk_ders_notu"], ["yas_kategorileri"], ["gruplar"], ["egitmen_saat"], ["egitmen_izin"], ["egitmen_ay_onay"], ["gider"], ["gelir"],
  ["isletme", "k NOT LIKE 'g:%'"], ["meta", "key NOT LIKE 'yedek%' AND key NOT LIKE 'silinen:%' AND key NOT LIKE 'foto:%'"],
];
type Satir = Record<string, string | number | null>;
export type MiloYedek = Record<string, Satir[]>;
const SAKLA_GUN = 14, PARCA = 500_000;

async function cek(env: Env): Promise<MiloYedek> {
  const y: MiloYedek = {};
  const r = await env.DB_MILO.batch<Satir>(TABLOLAR.map(([t, kosul]) => env.DB_MILO.prepare(`SELECT * FROM ${t}${kosul ? " WHERE " + kosul : ""}`)));
  TABLOLAR.forEach(([t], i) => { y[t] = r[i].results; });
  return y;
}

export async function miloYedekAl(env: Env, gun: string): Promise<void> {
  const y = await cek(env), metin = JSON.stringify(y), parca: string[] = [], db = env.DB_MILO, t = Date.now();
  for (let i = 0; i < metin.length; ) { // emoji ortadan bölünmesin
    let son = Math.min(i + PARCA, metin.length); const c = metin.charCodeAt(son - 1);
    if (son < metin.length && c >= 0xd800 && c <= 0xdbff) son--;
    parca.push(metin.slice(i, son)); i = son;
  }
  const yaz = (k: string, v: string) => db.prepare("INSERT OR REPLACE INTO meta (key, value, updated_at) VALUES (?, ?, ?)").bind(k, v, t);
  await db.batch([
    db.prepare("DELETE FROM meta WHERE key LIKE ?").bind("yedek:" + gun + ":%"),
    ...parca.map((p, i) => yaz("yedek:" + gun + ":" + String(i).padStart(3, "0"), p)),
    yaz("yedek_bas:" + gun, JSON.stringify({ t, uye: y.members.length, parca: parca.length })),
  ]);
}

export async function miloYedekOku(env: Env, gun: string): Promise<MiloYedek | null> {
  const { results } = await env.DB_MILO.prepare("SELECT value FROM meta WHERE key LIKE ? ORDER BY key").bind("yedek:" + gun + ":%").all<{ value: string }>();
  return results.length ? (JSON.parse(results.map((r) => r.value).join("")) as MiloYedek) : null;
}

export async function miloYedekListe(env: Env) {
  const { results } = await env.DB_MILO.prepare("SELECT key, value FROM meta WHERE key LIKE 'yedek_bas:%'").all<{ key: string; value: string }>();
  return results.map((r) => { const b = JSON.parse(r.value) as { t: number; uye: number }; return { gun: r.key.slice(10), t: b.t, uye: b.uye }; }).sort((a, b) => b.t - a.t);
}

/** Üzerine yazar (birleştirmez); tek işlem: ya hepsi ya hiçbiri. Önce şimdiki hal "o" ekiyle saklanır, geri dönülebilir. */
export async function miloYedekYukle(env: Env, y: MiloYedek): Promise<string | null> {
  if (!y || !Array.isArray(y.members) || !y.members.length || !Array.isArray(y.dues)) return "Bu dosya bir Milo yedeği değil.";
  const db = env.DB_MILO, var_ = TABLOLAR.filter(([t]) => Array.isArray(y[t]));
  const kol = await db.batch<{ name: string }>(var_.map(([t]) => db.prepare(`SELECT name FROM pragma_table_info('${t}')`)));
  await miloYedekAl(env, turkiyeSaatBilgisi(new Date()).tarih + "o");
  const sil = [...var_].reverse().map(([t, kosul]) => db.prepare(`DELETE FROM ${t}${kosul ? " WHERE " + kosul : ""}`));
  const ekle: D1PreparedStatement[] = [];
  var_.forEach(([t, kosul], i) => {
    const ilk = y[t][0]; if (!ilk) return;
    const k = kol[i].results.map((c) => c.name).filter((c) => c in ilk); if (!k.length) return; // yalnız tabloda gerçekten olan sütunlar
    const sql = `INSERT INTO ${t} (${k.map((c) => `"${c}"`).join(", ")}) SELECT ${k.map((c) => `json_extract(value, '$."${c}"')`).join(", ")} FROM json_each(?)`;
    const koru = kosul ? (s: Satir) => { const a = String(s.k ?? s.key); return t === "isletme" ? !a.startsWith("g:") : !/^(yedek|silinen:|foto:)/.test(a); } : () => true;
    let grup: string[] = [], boy = 0;
    const bosalt = () => { if (grup.length) ekle.push(db.prepare(sql).bind("[" + grup.join(",") + "]")); grup = []; boy = 0; };
    for (const s of y[t]) { if (!koru(s)) continue; const m = JSON.stringify(s); if (boy + m.length > PARCA) bosalt(); grup.push(m); boy += m.length; }
    bosalt();
  });
  await db.batch([...sil, ...ekle]);
  return null;
}

/** Her gün 03:00'ten sonraki ilk cron turunda (o günün yedeği yoksa); 14 günden eskiler silinir. */
export async function miloGunlukYedek(env: Env): Promise<void> {
  const su = turkiyeSaatBilgisi(new Date()); if (su.saat < 3 || su.saat > 23) return;
  if (await env.DB_MILO.prepare("SELECT 1 AS v FROM meta WHERE key = ?").bind("yedek_bas:" + su.tarih).first()) return;
  await miloYedekAl(env, su.tarih);
  const sinir = new Date(Date.parse(su.tarih + "T00:00:00Z") - (SAKLA_GUN - 1) * 86400000).toISOString().slice(0, 10);
  await env.DB_MILO.prepare("DELETE FROM meta WHERE (key >= 'yedek:' AND key < ?) OR (key >= 'yedek_bas:' AND key < ?)").bind("yedek:" + sinir, "yedek_bas:" + sinir).run();
}
