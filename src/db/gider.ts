import type { Env } from "../env";

export interface GiderRow {
  id: string;
  tarih: string;
  kategori: string;
  aciklama: string | null;
  tutar: number;
  giren: string | null;
  t: number;
  yontem: string | null;
  personel: string | null; // personnel.id: eğitmene yapılan ödeme (yalnız yönetici görür)
  duzenli: string | null; // "<düzenli ödeme id>|YYYY-MM"
}
export type GiderAlan = Pick<GiderRow, "tarih" | "kategori" | "aciklama" | "tutar" | "yontem" | "personel" | "t">;

export async function listGiderler(env: Env, ay?: string): Promise<GiderRow[]> {
  const stmt = ay
    ? env.DB.prepare("SELECT * FROM gider WHERE tarih LIKE ? ORDER BY tarih DESC").bind(ay + "%")
    : env.DB.prepare("SELECT * FROM gider ORDER BY tarih DESC");
  const { results } = await stmt.all<GiderRow>();
  return results;
}

/** false: bu düzenli ödemenin bu ayı zaten yazılmış. */
export async function createGider(env: Env, row: GiderRow): Promise<boolean> {
  const r = await env.DB.prepare(
    "INSERT INTO gider (id, tarih, kategori, aciklama, tutar, giren, t, yontem, personel, duzenli) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING"
  )
    .bind(row.id, row.tarih, row.kategori, row.aciklama, row.tutar, row.giren, row.t, row.yontem, row.personel, row.duzenli)
    .run();
  return (r.meta?.changes ?? 0) > 0;
}

export async function deleteGider(env: Env, id: string): Promise<void> {
  await env.DB.prepare("DELETE FROM gider WHERE id = ?").bind(id).run();
}

export async function updateGider(env: Env, id: string, row: GiderAlan): Promise<boolean> {
  const r = await env.DB.prepare("UPDATE gider SET tarih = ?, kategori = ?, aciklama = ?, tutar = ?, yontem = ?, personel = ?, t = ? WHERE id = ?")
    .bind(row.tarih, row.kategori, row.aciklama, row.tutar, row.yontem, row.personel, row.t, id)
    .run();
  return (r.meta?.changes ?? 0) > 0;
}
