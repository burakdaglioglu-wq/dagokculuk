import type { Env } from "./env";
import { Router } from "./router";
import { yetkiliOturum } from "./auth";
import { hareketTuru, hareketYaz, gunluk } from "./lib/giris";
import { registerGirisRoutes, GIRIS_ACIK_YOLLAR } from "./routes/giris";
import { unauthorized } from "./lib/json";
import { registerAthleteRoutes } from "./routes/athletes";
import { registerSeriesRoutes } from "./routes/series";
import { registerTeamRoutes } from "./routes/teams";
import { registerBracketRoutes } from "./routes/brackets";
import { registerSeasonRoutes } from "./routes/season";
import { registerLockRoutes } from "./routes/locks";
import { registerResetSignalRoutes } from "./routes/resetSignal";
import { registerBackupRoutes } from "./routes/backups";
import { registerDuesRoutes } from "./routes/dues";
import { registerAttendanceRoutes } from "./routes/attendance";
import { registerPersonnelRoutes } from "./routes/personnel";
import { registerMetaRoutes } from "./routes/meta";
import { registerLiveRoutes } from "./routes/live";
import { registerVeliRaporRoutes } from "./routes/veliRapor";
import { registerVeliOdemeRoutes } from "./routes/veliOdeme";
import { registerVeliLinkRoutes } from "./routes/veliLink";
import { registerFizikselRoutes } from "./routes/fiziksel";
import { registerPushRoutes } from "./routes/push";
import { registerDuelloRoutes } from "./routes/duello";
import { registerDuyuruRoutes } from "./routes/duyuru";
import { registerWeatherRoutes } from "./routes/weather";
import { registerGiderRoutes } from "./routes/gider";
import { registerGelirRoutes } from "./routes/gelir";
import { registerAntrenmanProgramiRoutes } from "./routes/antrenmanProgrami";
import { registerDersIcerikleriRoutes } from "./routes/dersIcerikleri";
import { registerMiloMemberRoutes } from "./routes/milo/members";
import { registerMiloDuesRoutes } from "./routes/milo/dues";
import { registerMiloAttendanceRoutes } from "./routes/milo/attendance";
import { registerMiloPersonnelRoutes } from "./routes/milo/personnel";
import { registerMiloAntrenmanProgramiRoutes } from "./routes/milo/antrenmanProgrami";
import { registerMiloDersIcerikleriRoutes } from "./routes/milo/dersIcerikleri";
import { registerMiloMetaRoutes } from "./routes/milo/meta";
import { registerMiloMemberSkillsRoutes } from "./routes/milo/memberSkills";
import { registerMiloGunlukNotRoutes } from "./routes/milo/gunlukNot";
import { registerMiloSporcuGirisiRoutes } from "./routes/milo/sporcuGirisi";
import { registerMiloGruplarRoutes } from "./routes/milo/gruplar";
import { registerMiloAraclarRoutes } from "./routes/milo/araclar";
import { registerMiloBakimRoutes } from "./routes/milo/bakim";
import { miloGunlukYedek } from "./lib/miloYedek";
import { registerMiloEgitmenRoutes, registerDagEgitmenRoutes, miloMaliMi, miloMaliGizle, dagMaliMi, dagMaliGizle } from "./routes/milo/egitmen";
import { registerUcretPlaniRoutes } from "./routes/ucretPlani";
import { registerIsletmeRoutes } from "./routes/isletme";
import { registerTanitimRoutes } from "./routes/tanitim";
import { registerIhtiyacRoutes } from "./routes/ihtiyac";
import { registerTeknikAnalizRoutes } from "./routes/teknikAnaliz";
import { registerKmOrtakRoutes } from "./routes/kmOrtak";
import { registerYayinRoutes } from "./routes/yayin";
import { registerFotoRoutes } from "./routes/fotolar";
import { registerSporcuGirisRoutes } from "./routes/sporcuGiris";
import { registerVideoOdevRoutes } from "./routes/videoOdev";
import { registerInstagramRoutes } from "./routes/instagram";
import { checkAndSendReminders, checkAndSendAidatReminders, checkAndSendBelgeReminders, checkAndSendBirthdayReminders } from "./lib/reminders";
import { checkAndSendAidatYoneticiOzet, checkAndSendMiloAidatOzet } from "./lib/aidatYonetici";
import { checkAndSendYarismaReminders } from "./lib/yarismaHatirlatma";
import { archiveOldAttendance } from "./lib/attendanceArchive";
import { siteVideo, parcaliVideo } from "./lib/siteVideo";
import { OTURUM_BASLIGI } from "./lib/giris";

export { ClubSync } from "./durable-objects/ClubSync";

const router = new Router();
registerAthleteRoutes(router);
registerSeriesRoutes(router);
registerTeamRoutes(router);
registerBracketRoutes(router);
registerSeasonRoutes(router);
registerLockRoutes(router);
registerResetSignalRoutes(router);
registerBackupRoutes(router);
registerDuesRoutes(router);
registerAttendanceRoutes(router);
registerPersonnelRoutes(router);
registerMetaRoutes(router);
registerLiveRoutes(router);
registerVeliRaporRoutes(router);
registerVeliOdemeRoutes(router);
registerVeliLinkRoutes(router);
registerFizikselRoutes(router);
registerInstagramRoutes(router);
registerPushRoutes(router);
registerDuelloRoutes(router);
registerDuyuruRoutes(router);
registerWeatherRoutes(router);
registerGiderRoutes(router);
registerGelirRoutes(router);
registerAntrenmanProgramiRoutes(router);
registerDersIcerikleriRoutes(router);
registerMiloMemberRoutes(router);
registerMiloDuesRoutes(router);
registerMiloAttendanceRoutes(router);
registerMiloPersonnelRoutes(router);
registerMiloAntrenmanProgramiRoutes(router);
registerMiloDersIcerikleriRoutes(router);
registerMiloMetaRoutes(router);
registerMiloMemberSkillsRoutes(router);
registerMiloGunlukNotRoutes(router);
registerMiloSporcuGirisiRoutes(router);
registerMiloGruplarRoutes(router);
registerMiloAraclarRoutes(router);
registerMiloEgitmenRoutes(router);
registerMiloBakimRoutes(router);
registerDagEgitmenRoutes(router);
registerUcretPlaniRoutes(router);
registerIsletmeRoutes(router);
registerTanitimRoutes(router);
registerIhtiyacRoutes(router);
registerTeknikAnalizRoutes(router);
registerKmOrtakRoutes(router);
registerYayinRoutes(router);
registerFotoRoutes(router);
registerSporcuGirisRoutes(router);
registerVideoOdevRoutes(router);
registerGirisRoutes(router, "/api/giris", (env) => env.DB);
registerGirisRoutes(router, "/api/milo/giris", (env) => env.DB_MILO);

// Sunucu tarafında hiçbir yazma isteği (POST/PUT/PATCH/DELETE) doğrulanmıyordu — PIN sadece
// ekranda bir kilitti, API'nin kendisi açıktı (URL'i bilen biri PIN'i hiç bilmeden veri
// değiştirebilir/silebilirdi). Aşağıdaki yollar İSTİSNA: gerçekten PIN'siz/sporcu-taraflı akışlar
// (skor girişi, canlı atış yayını, düello, push aboneliği, hazır olma anketi vb.) — bunlar
// yönetici/eğitmen PIN'i olmadan da çalışmalı. "/api/athletes/:grup/:ad" özel: alan bazlı kontrol
// (sadece hazırOlma_json gibi öz-servis alanlar PIN'siz) doğrudan athletes.ts içinde yapılıyor.
const PUBLIC_YAZMA_YOLLARI = new Set<string>([
  "/api/series",
  "/api/series/:seriId",
  "/api/series/cancel-batch",
  "/api/canli-atis",
  "/api/attendance/auto",
  // Genel amaçlı anahtar/değer geçişi — düşük riskli ayarlar (Karışık Sınıf konumları/listesi,
  // gider bütçesi, kulüp şehri, sync.js'in "extra_blob" arka plan aynası) burada tutuluyor VE
  // Karışık Sınıf PIN'siz de açılabildiği (ana ekran "🎯 Karışık Sınıf" butonu) için bu anahtar
  // PIN'siz kalmalı — gerçek hassas veri (aidat, personel maaşı, sağlık belgesi) hep kendi özel
  // rotalarında ve onlar admin-only.
  "/api/meta/:key",
  // Karışık Sınıf ortak ders durumu (oyun/takım/araç) — aynı gerekçe: Karışık Sınıf PIN'siz açılabiliyor.
  "/api/km-ortak/:konum",
  "/api/athletes/:grup/:ad",
  "/api/athletes/:grup/:ad/gamification",
  "/api/duello/davet",
  "/api/duello/yanit",
  "/api/duello/ok",
  "/api/duello/iptal",
  "/api/push/subscribe",
  "/api/push/unsubscribe",
  "/api/tanitim/ziyaret",
  "/api/tanitim/talep",
  "/api/ihtiyac",
  "/api/milo/sporcu-girisi",
  "/api/egitmen-kayit", // 🧑‍🏫 Dağ Okçuluk eğitmen başvurusu (v547, Milo'dakiyle aynı kod)
  "/api/milo/egitmen-kayit", // 🧑‍🏫 eğitmen başvurusu (oturumsuz; hesap yönetici onayına kadar kapalı, IP başına sınırlı)
  "/api/milo/sporcu-foto", // 📷 sporcunun kendi fotoğrafı — ad + doğum yılı kontrolü içeride
  // Sporcu girişi bildirimi + sporcunun kendi fotoğrafı: oturum yok, sunucu ad + kodu athletes tablosundan kontrol eder.
  "/api/sporcu-giris",
  "/api/foto-sporcu",
  // 🎬 Teknik video ödevi (v665): sporcu ad + koduyla yalnız kendi ödevini okur/işaretler.
  "/api/video-odev",
  "/api/video-odev/izle",
  "/api/video-odev/video",
  // Veli ödeme ekranı: personel oturumu yok; kod + telefonun son 4 hanesi, deneme sınırı ve kendi oturumu routes/veliOdeme.ts içinde.
  "/api/veli-odeme/giris",
  "/api/veli-odeme/cikis",
  // Form Lab telefondan yayın: telefon sayfası (kamera.html) oturumsuz; her istek oda kodu + gizli anahtar ister.
  "/api/yayin",
  "/api/yayin/:kod/teklif",
  "/api/yayin/:kod/cevap",
  "/api/ders-icerikleri/:id/kullanim",
  "/api/ders-icerikleri/:id/degerlendir",
  "/api/milo/ders-icerikleri/:id/kullanim",
  "/api/milo/ders-icerikleri/:id/degerlendir",
  // Giriş uç noktaları kendi oturum/yetki kontrollerini içeride yapıyor (bkz. routes/giris.ts).
  ...GIRIS_ACIK_YOLLAR.map((p) => "/api/giris/" + p),
  ...GIRIS_ACIK_YOLLAR.map((p) => "/api/milo/giris/" + p),
]);

// GÜVENLİK (2026-09-28): router yalnızca yazmaları kilitliyordu — aşağıdaki OKUMALAR da oturumsuz açıktı
// (aidat tutarları/notları, personel ücretleri ve giriş günleri, giderler, yedek listesi, öneri/şikayet
// kayıtları, ziyaretçi özeti). Hepsi yalnızca yönetici/eğitmen ekranlarından, oturum başlığıyla okunuyor.
// sync.js bu okumalardan 401 alırsa ilgili alanı ATLAR (yerel veri silinmez), senkronun geri kalanı sürer.
const OTURUMLU_OKUMA_YOLLARI = new Set<string>([
  "/api/dues",
  "/api/veli-link",
  "/api/personnel",
  "/api/attendance/personnel",
  "/api/gider",
  "/api/gelir",
  "/api/backups",
  "/api/ihtiyac",
  "/api/tanitim/ziyaret-ozet",
  "/api/athlete-moves/kopuk",
  "/api/sporcu-girisler",
  // Fiziksel dosya: çocuk fotoğrafları, hiçbir zaman oturumsuz okunmaz.
  "/api/fiziksel-ozet",
  "/api/fiziksel/:grup/:ad",
  "/api/fiziksel-foto/:id",
  "/api/instagram/durum",
  "/api/milo/dues",
  "/api/milo/personnel",
  "/api/milo/attendance/personnel",
  // KVKK (2026-09-28): Milo üye kartları veli telefonu, doğum tarihi, kilo, sağlık notu içeriyor — yalnızca
  // antrenör girişinden sonra okunuyor (PIN'siz sporcu girişi kendi /sporcu-girisi ucunu kullanır).
  "/api/milo/members",
  "/api/milo/members/:grup/:ad",
  "/api/milo/member-skills",
  "/api/milo/gunluk-not/:tarih",
  "/api/milo/meta/:key",
]);

// "Kim ne yaptı" günlüğü: her yazma değil (senkron yüzlerce istek atıyor), yalnızca silmeler ve hassas
// bölümler (aidat, gider, personel, yedekten geri yükleme) kişi adıyla kaydedilir.
function gunlugeYazilsinMi(method: string, path: string): boolean {
  if (method === "DELETE") return !path.startsWith("/api/lock") && !path.startsWith("/api/push/");
  return path.startsWith("/api/dues") || path.startsWith("/api/milo/dues") || path.startsWith("/api/gider") || path.startsWith("/api/gelir") || path.startsWith("/api/personnel") || path.startsWith("/api/milo/personnel") || path.endsWith("/restore");
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Serve /app and /app/ as /app.html so the page (and its favicon) loads correctly
    if (url.pathname === "/app" || url.pathname === "/app/") {
      return env.ASSETS.fetch(new Request(`${url.origin}/app.html`, { method: "GET", headers: request.headers }));
    }

    // Serve /favicon.ico by redirecting to the existing /favicon.png (some browsers better follow redirects)
    if (url.pathname === "/favicon.ico") {
      return Response.redirect(`${url.origin}/favicon.png`, 302);
    }

    // 🎓 Video Ders havuzu (v483): public/ders-havuzu/* yalnız antrenör oturumuyla (x-dagsk-oturum başlığı) verilir — içinde telifli
    // profesyonel kesitler ve çocuk görüntüleri var, link bilen herkes açamasın. wrangler.toml run_worker_first bu yolu Worker'a getirir.
    if (url.pathname.startsWith("/ders-havuzu/")) {
      if (request.method !== "GET" && request.method !== "HEAD") return new Response("Bulunamadı", { status: 404 });
      // v666: <video src> başlık gönderemez → havuz.json başlıkla istenince aynı oturum yalnız bu klasöre giden, sayfanın okuyamadığı
      // (HttpOnly) bir çereze de yazılır; video böylece inerken oynar. Oturum kapanınca çerez de işe yaramaz (her istek sunucuda denetlenir).
      const baslik = request.headers.get(OTURUM_BASLIGI), cerez = /(?:^|;\s*)dag_havuz=([A-Za-z0-9_-]{20,100})(?:;|$)/.exec(request.headers.get("cookie") || "");
      const kapi = !baslik && cerez ? new Request(request, { headers: { ...Object.fromEntries(request.headers), [OTURUM_BASLIGI]: cerez[1] } }) : request;
      if (!(await yetkiliOturum(kapi, env, false))) return new Response("Bulunamadı", { status: 404, headers: { "cache-control": "no-store" } });
      const r = await env.ASSETS.fetch(new Request(url.origin + url.pathname));
      if (r.ok && /^video\//.test(r.headers.get("content-type") || "")) return parcaliVideo(request, r, "private, no-store");
      const h = new Headers(r.headers); h.set("cache-control", "private, no-store");
      if (baslik && /^[A-Za-z0-9_-]{20,100}$/.test(baslik)) h.append("set-cookie", `dag_havuz=${baslik}; Path=/ders-havuzu/; Max-Age=43200; HttpOnly; Secure; SameSite=Strict`);
      return new Response(r.body, { status: r.status, headers: h });
    }

    const video = /^\/video\/([^/]+)\.mp4$/.exec(url.pathname);
    if (video && (request.method === "GET" || request.method === "HEAD")) return siteVideo(request, env, video[1]);

    if (url.pathname === "/ws") {
      const id = env.CLUB_SYNC.idFromName("dagsk-club");
      return env.CLUB_SYNC.get(id).fetch(request);
    }

    const match = router.match(request.method, url.pathname);
    if (match) {
      try {
        // 💰 v546: Milo'da mali işler (aidat, personel ücreti, aidat tutarı, paket ödemeleri) yalnız yöneticiye — eğitmene boş/403
        if (url.pathname.startsWith("/api/milo/") && miloMaliMi(url.pathname)) {
          const o = await yetkiliOturum(request, env, true);
          if (!o) return unauthorized("oturum-yok");
          if (o.rol !== "yonetici") return await miloMaliGizle(request, env, url.pathname);
        }
        // 💰 v547: Dağ Okçuluk'ta da aidat, gider, gelir, personel ücreti yalnız yöneticiye (okuma 401 → senkron alanı atlar, cihazdaki veri bozulmaz)
        if (!url.pathname.startsWith("/api/milo/") && dagMaliMi(url.pathname)) {
          const o = await yetkiliOturum(request, env, false);
          if (!o) return unauthorized("oturum-yok");
          if (o.rol !== "yonetici") return await dagMaliGizle(request, env, url.pathname);
        }
        if (request.method === "GET" && OTURUMLU_OKUMA_YOLLARI.has(match.path)) {
          if (!(await yetkiliOturum(request, env, url.pathname.startsWith("/api/milo/")))) return unauthorized("oturum-yok");
        }
        if (request.method !== "GET" && !PUBLIC_YAZMA_YOLLARI.has(match.path)) {
          const milo = url.pathname.startsWith("/api/milo/");
          const oturum = await yetkiliOturum(request, env, milo);
          if (!oturum) return unauthorized("oturum-yok");
          match.params._oturumAd = oturum.ad || ""; // aidat ödemesinde "kim tahsil etti" (sunucu yazar, istemciye güvenilmez)
          const tur = hareketTuru(request.method, url.pathname); // v612 Kim nerede: bu cihazdan ne yapıldı
          if (tur && oturum.kullaniciId >= 0) ctx.waitUntil(hareketYaz(milo ? env.DB_MILO : env.DB, oturum.tokenOzet, tur).catch(() => {}));
          if (gunlugeYazilsinMi(request.method, match.path)) {
            ctx.waitUntil(gunluk(milo ? env.DB_MILO : env.DB, { kullaniciId: oturum.kullaniciId, ad: oturum.ad }, "islem", request.method + " " + url.pathname).catch(() => {}));
          }
        }
        return await match.handler(request, env, match.params);
      } catch (err) {
        return new Response(JSON.stringify({ error: (err as Error).message }), {
          status: 500,
          headers: { "content-type": "application/json" },
        });
      }
    }

    return env.ASSETS.fetch(request);
  },

  async scheduled(_event: ScheduledEvent, env: Env, ctx: ExecutionContext): Promise<void> {
    ctx.waitUntil(checkAndSendReminders(env));
    ctx.waitUntil(checkAndSendAidatReminders(env));
    ctx.waitUntil(checkAndSendAidatYoneticiOzet(env));
    ctx.waitUntil(checkAndSendMiloAidatOzet(env));
    ctx.waitUntil(miloGunlukYedek(env));
    ctx.waitUntil(checkAndSendBelgeReminders(env));
    ctx.waitUntil(checkAndSendBirthdayReminders(env));
    ctx.waitUntil(checkAndSendYarismaReminders(env));
    ctx.waitUntil(archiveOldAttendance(env));
  },
};
