// v570 (2026-12-17) Motor Gösterisi hız — kullanıcı: "motor oyunu çok uzun sürüyor, tekrarlar falan çok gereksiz, hızlandırma seçeneği olsun".
// Kontroller: 📺 anın tekrarı varsayılan kapalı (eski kayıtlı "açık" ayar da bir kez kapanır); ⏩ Hız düğmeleri sahnede hep görünür,
// seçim cihazda kalır; Turbo bir seriyi belirgin kısaltır; ⏭ Geç yalnız hareket sürerken görünür, seriyi hemen bitirir, sonuç aynı;
// 390 px taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__mtTest = true; });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-motor.js?v=9');
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_hiz'].forEach((a) => localStorage.removeItem(a));
      localStorage.setItem('dag_km_mt_ayar', JSON.stringify({ kolay: true, oy: false, tekrar: true, gorev: false, istek: false, kac: false })); // eski cihaz: tekrar açık kayıtlı
      localStorage.setItem('dag_km_kural_motor', bugunISO());
      _kmListe = t.slice(0, 4); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); window.onayIste = (m, f) => f(); });
    esit(await p.evaluate(() => JSON.parse(localStorage.getItem('dag_km_mt_ayar')).tekrar), false, 'tekrar varsayılan kapalı (eski açık ayar da kapandı)');
    dogrula(await p.isVisible('#mt-hiz [data-mt="hiz"][data-h="4"]'), 'hız düğmeleri görünür');
    esit(await p.isVisible('#mt-hiz .mt-gec'), false, 'Geç yalnız hareket sürerken');
    esit(await p.getAttribute('#mt-hiz [data-h="1"]', 'aria-pressed'), 'true', 'varsayılan Normal (4 sporcu)');
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // aynı seri: Normal ve Turbo süreleri
    const kos = (h, j) => p.evaluate(async ([h, j]) => { _mtIc.hizSec(h); const s = _kmOyunRosterCache[j], t = performance.now(); await new Promise((ok) => mtSeri(s, j, ['8', '6', '4'], ok)); return performance.now() - t; }, [h, j]);
    const n = await kos(1, idx[0]);
    await p.click('#mt-hiz [data-h="4"]'); esit(await p.getAttribute('#mt-hiz [data-h="4"]', 'aria-pressed'), 'true', 'Turbo seçildi');
    esit(await p.evaluate(() => localStorage.getItem('dag_km_mt_hiz')), '4', 'hız cihazda kalır');
    const t = await kos(4, idx[1]);
    dogrula(t < n * 0.45, 'Turbo belirgin kısa: normal ' + Math.round(n) + ' ms, turbo ' + Math.round(t) + ' ms');
    // ⏭ Geç: hareket sürerken görünür, hemen biter, kayıt aynı
    const g = await p.evaluate(async (j) => { _mtIc.hizSec(1); const s = _kmOyunRosterCache[j], once = _mtIc.gun().seri, t0 = performance.now(); let bitti = false; const q = new Promise((ok) => mtSeri(s, j, ['X', '10', '9'], () => { bitti = true; ok(); }));
      await new Promise((r) => setTimeout(r, 700)); const gor = getComputedStyle(document.querySelector('#mt-hiz .mt-gec')).display; document.querySelector('#mt-hiz .mt-gec').click(); await q; return { gor, ms: performance.now() - t0, fark: _mtIc.gun().seri - once, kilit: _mtIc.kilit(), bitti }; }, idx[2]);
    esit(g.gor, 'block', 'hareket sürerken Geç görünür'); dogrula(g.ms < 1500 && g.bitti, 'Geç hemen bitirir: ' + Math.round(g.ms) + ' ms'); esit(g.fark, 1, 'seri sayıldı'); esit(g.kilit, false, 'kilit açıldı');
    await p.waitForTimeout(600); esit(await p.isVisible('#mt-hiz .mt-gec'), false, 'Geç sonra gizlenir');
    await p.screenshot({ path: 'tests/e2e/_cikti/233-motor-hiz.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    dogrula(await p.isVisible('#mt-hiz [data-h="2"]'), '390 px hız görünür'); await p.screenshot({ path: 'tests/e2e/_cikti/233-motor-hiz-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tekrar kapalı · hız düğmeleri · Turbo ' + Math.round(n) + '→' + Math.round(t) + ' ms · Geç · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_hiz', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
