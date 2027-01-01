import type { Router } from "../router";
import { json, badRequest, readJson } from "../lib/json";
import { listGiderler, createGider, deleteGider, updateGider } from "../db/gider";

const YONTEMLER = ["nakit", "iban", "kart"];
interface GiderGovde { tarih: string; kategori: string; aciklama?: string | null; tutar: number; giren?: string | null; yontem?: string | null; personel?: string | null; duzenli?: string | null; kisisel?: boolean | number }

function kontrol(b: GiderGovde): string | null {
  if (!b.tarih || !b.kategori || typeof b.tutar !== "number") return "tarih, kategori and tutar are required";
  if (!(b.tutar > 0)) return "tutar must be positive";
  if (b.duzenli && !/^[\w-]{1,60}\|\d{4}-\d{2}$/.test(b.duzenli)) return "duzenli is invalid";
  return null;
}
const yontem = (b: GiderGovde) => (YONTEMLER.includes(b.yontem || "") ? b.yontem! : null);
const personel = (b: GiderGovde) => (b.personel ? String(b.personel).slice(0, 80) : null);

export function registerGiderRoutes(router: Router): void {
  router.get("/api/gider", async (request, env) => {
    const q = new URL(request.url).searchParams;
    const giderler = await listGiderler(env, q.get("ay") ?? undefined, q.get("kisisel") === "1");
    return json({ giderler });
  });

  router.post("/api/gider", async (request, env, params) => {
    const body = await readJson<GiderGovde>(request);
    const hata = kontrol(body);
    if (hata) return badRequest(hata);
    const id = "gd_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    const yazildi = await createGider(env, {
      id,
      tarih: body.tarih,
      kategori: body.kategori,
      aciklama: body.aciklama ?? null,
      tutar: body.tutar,
      giren: body.giren ?? (params._oturumAd || null),
      t: Date.now(),
      yontem: yontem(body),
      personel: personel(body),
      duzenli: body.duzenli || null,
      kisisel: body.kisisel ? 1 : 0,
    });
    // düzenli ödemenin bu ayı başka cihazdan yazılmış: ikinci kayıt açılmaz
    return yazildi ? json({ applied: true, id }) : json({ applied: false, zatenVar: true });
  });

  // v374 düzenleme: yanlış girilen gider silinip yeniden girilmek zorunda kalmasın. v652: gönderilmeyen yöntem / eğitmen korunur.
  router.put("/api/gider/:id", async (request, env, params) => {
    const body = await readJson<GiderGovde>(request);
    const hata = kontrol(body);
    if (hata) return badRequest(hata);
    const eski = await env.DB.prepare("SELECT yontem, personel, duzenli, kisisel FROM gider WHERE id = ?").bind(params.id).first<{ yontem: string | null; personel: string | null; duzenli: string | null; kisisel: number }>();
    if (!eski) return json({ applied: false });
    const degisti = await updateGider(env, params.id, {
      tarih: body.tarih, kategori: body.kategori, aciklama: body.aciklama ?? null, tutar: body.tutar, t: Date.now(),
      yontem: body.yontem === undefined ? eski.yontem : yontem(body),
      personel: body.personel === undefined ? eski.personel : personel(body),
      duzenli: body.duzenli === undefined ? eski.duzenli : body.duzenli || null,
      kisisel: body.kisisel === undefined ? eski.kisisel : body.kisisel ? 1 : 0,
    });
    return json({ applied: degisti });
  });

  router.delete("/api/gider/:id", async (_request, env, params) => {
    await deleteGider(env, params.id);
    return json({ applied: true });
  });
}
