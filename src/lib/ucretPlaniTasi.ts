// meta "ucret_plani" okuma ve isim taşıma (routes/ucretPlani.ts, db/athletesMerge.ts, routes/milo/araclar.ts ortak)
export type Kayit = Record<string, string | number | boolean | null>;
export type Kayitlar = Record<string, Kayit>;

export async function ucretPlaniOku(db: D1Database): Promise<Kayitlar> {
  const r = await db.prepare("SELECT value FROM meta WHERE key = 'ucret_plani'").first<{ value: string | null }>();
  try { const d = JSON.parse(r?.value || "{}"); return d && typeof d === "object" && !Array.isArray(d) ? d : {}; } catch { return {}; }
}

// Kişinin adı değişince ya da iki kaydı birleşince plan kaydı (paket, onay) yeni isme geçer; yeni isimde kayıt varsa o kalır.
export async function ucretPlaniIsimTasi(db: D1Database, eski: string, yeni: string): Promise<void> {
  if (eski === yeni) return;
  await db.prepare("UPDATE OR IGNORE isletme SET k = ? WHERE k = ?").bind("n:" + yeni, "n:" + eski).run(); // şirket yönetimi: nereden geldi
  const m = await ucretPlaniOku(db), on = ["k:", "h:"].filter((x) => m[x + eski]); // h: = veliye haber kaydı
  if (!on.length) return;
  for (const x of on) { if (!m[x + yeni]) m[x + yeni] = m[x + eski]; delete m[x + eski]; }
  await db.prepare("UPDATE meta SET value = ?, updated_at = ? WHERE key = 'ucret_plani'").bind(JSON.stringify(m), Date.now()).run();
}
