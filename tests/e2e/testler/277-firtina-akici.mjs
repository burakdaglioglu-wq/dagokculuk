// v637 ⛵ Fırtına Kupası "donuyor": seri gösterisi sürerken bütün verinin sıkıştırılması / tam yedek ekranı durdurmaz (ayrı iş parçacığı,
// sessiz an, küçük parçalar); kayıt yine kayıpsız; sayfa kapanırken hemen yazılır; tekneye ve sıralamadaki ada dokununca sıra geçer.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { window.__os = Storage.prototype.setItem; window.kyDepoSenkron = () => Promise.resolve(); });
    await karisikSinifArac(p, 'oyunlar'); await p.evaluate(() => { Storage.prototype.setItem = __os; });
    // parçalı metin = JSON.stringify
    dogrula(await p.evaluate(async () => { const o = [bulutVeriNesne(), turnuvaDB, {}, { a: undefined, b: null, c: { d: { e: { f: { g: [1, 'ğ🎯'] } } }, h: undefined }, 5: 1, 1: 2 }]; for (const x of o) if (await dagParcaliJSON(x) !== JSON.stringify(x)) return false; return true; }), 'parçalı metin JSON.stringify ile aynı');
    // gösteri sürerken bekler, bitince ayrı iş parçacığında yazar
    const r = await p.evaluate(async () => {
      const bek = (ms) => new Promise((r) => setTimeout(r, ms)), ham = () => localStorage['okculuk_premium_data'] || '', asil = window.dagMesgulMu, nesne = { buyukler: {}, isaret: 'T' + Date.now() }; for (let i = 0; i < 60; i++) nesne.buyukler['Ö' + i] = { ad: 'Ö' + i, d: Array.from({ length: 900 }, (_, j) => 'ok' + (i * j) % 977) };
      const eski = JSON.stringify(turnuvaDB); dagDepoBosalt(); let mesgul = true, sync = 0; window.dagMesgulMu = () => mesgul; const h0 = ham();
      dagDepoTembel(() => nesne); await bek(1500); const bekledi = ham() === h0, okunan = localStorage.getItem('okculuk_premium_data') === JSON.stringify(nesne);
      dagDepoTembel(() => nesne); mesgul = false; let n = 0; while (ham() === h0 && n++ < 80) await bek(100); const yazildi = ham() !== h0 && ham().charCodeAt(0) === 1, ayni = dagDepoAc(ham().slice(4)) === JSON.stringify(nesne);
      nesne.isaret = 'kapanis'; dagDepoTembel(() => nesne); window.dispatchEvent(new Event('pagehide')); const kapanis = dagDepoAc(ham().slice(4)) === JSON.stringify(nesne);
      window.dagMesgulMu = asil; localStorage.setItem('okculuk_premium_data', eski); dagDepoBosalt(); return { bekledi, okunan, yazildi, ayni, kapanis };
    });
    Object.keys(r).forEach((k) => dogrula(r[k], 'yerel kayıt: ' + k));
    // oyun
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.route('**/api/**', (q) => (q.request().method() === 'GET' ? q.continue() : q.fulfill({ status: 503, body: '{}' })));
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_fr_' + kn, 'dag_km_fr_hiz'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_firtina', bugunISO()); const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 4); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('firtina'); });
    await p.waitForFunction(() => !!(window._frIc && _frIc.durum().d && _frIc.durum().d.hazir), null, { timeout: 60000, polling: 200 }); await p.waitForTimeout(3000);
    esit(await p.locator('.fr-hazir').count(), 0, 'hazırlanıyor kartı kalktı');
    // tekneye dokununca sıra geçer
    const h = await p.evaluate(() => { _kmOyunAktifIndex = 0; const c = document.querySelector('.fr-tuval').getBoundingClientRect(); return _frIc.dunya().yerler().map((y) => ({ key: y.key, x: c.left + y.x, y: c.top + y.y })).filter((y) => document.elementFromPoint(y.x, y.y) && document.elementFromPoint(y.x, y.y).tagName === 'CANVAS'); });
    const hd = h[h.length - 1]; dogrula(hd, 'görünen tekne var'); await p.mouse.click(hd.x, hd.y); esit(await p.evaluate(() => { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; return s.g + '|' + s.ad; }), hd.key, 'dokunulan tekne sırada');
    await p.locator('.fr-sira [data-km-sec="1"]').click(); esit(await p.evaluate(() => _kmOyunAktifIndex), 1, 'sıralamadaki ada dokununca sıra geçer');
    // gösteri boyunca tam veri metne çevrilmez / sıkıştırılmaz
    const s = await p.evaluate(async () => {
      const o = window.bulutVeriNesne, js = JSON.stringify; let buyuk = 0; JSON.stringify = function (x) { const m = js.apply(this, arguments); if (_kmOyunKilit && m && m.length > 400000) { buyuk++; (window.__yer = window.__yer || []).push(new Error().stack.split('\n').slice(2, 6).map((x) => x.trim()).join(' < ')); } return m; };
      const n0 = turnuvaDB[_kmOyunRosterCache[1].g][_kmOyunRosterCache[1].ad].seriler ? turnuvaDB[_kmOyunRosterCache[1].g][_kmOyunRosterCache[1].ad].seriler.length : 0, sp = _kmOyunRosterCache[1]; turnuvaDB[sp.g][sp.ad].devamModu = true;
      ['X', '9', '8'].forEach((v) => kmOyunOkGir(v)); await new Promise((r) => setTimeout(r, 300)); kmOyunIlerlet(); await new Promise((r) => setTimeout(r, 1500)); const kilit = _kmOyunKilit; let i = 0; while (_kmOyunKilit && i++ < 300) await new Promise((r) => setTimeout(r, 100)); JSON.stringify = js;
      return { buyuk, kilit, artti: turnuvaDB[sp.g][sp.ad].seriler.length - n0, kuyruk: JSON.parse(localStorage.getItem('dag_seri_kuyruk') || '[]').length };
    });
    dogrula(s.kilit, 'gösteri oynandı'); esit(s.artti, 1, 'seri kaydedildi'); dogrula(s.kuyruk >= 1, 'skor kendi kuyruğunda'); esit(s.buyuk, 0, 'gösteri sürerken bütün veri hazırlanmadı: ' + await p.evaluate(() => (window.__yer || []).join(' | ')));
    const g = hatalar.filter((x) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(x)); esit(g.length, 0, 'sayfa hatası: ' + g.join(' | '));
    log('parçalı metin aynı, kayıt bekler + kayıpsız, kapanışta hemen yazılır, tekneye dokunma, gösteride 0 büyük iş');
  } finally { try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); }, yedek); } catch (e) { } await ctx.close(); }
}
