// 📥 v666 Video havuzu beklemesiz (2026-12-29; kullanıcı: "havuzdan çekmek derste biraz uzun sürecek"). Sunucu: çerezle parçalı (206) video,
// çerezsiz 404, çerez yalnız /ders-havuzu/; oynatıcı: boş cihazda Makaralı saniyeler içinde başlar ve yalnız kendi bölümünü indirir; yavaş
// internette inerken oynar; internet yokken cihazdakiler açılır; dersten önce sessiz indirme.
import { sayfaAc, uygulamaAc, B, oturumAl, dogrula, esit } from '../yardimci.mjs';
const V = '/ders-havuzu/tm01-elin-yeri-sirtla-tutma-makarali-sesli2.mp4';
export default async function ({ log }) {
  const tok = await oturumAl();
  const j = await fetch(B + '/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': tok } }), c = j.headers.get('set-cookie') || ''; dogrula(/^dag_havuz=/.test(c) && /HttpOnly/.test(c) && /SameSite=Strict/.test(c) && /Path=\/ders-havuzu\//.test(c), 'çerez: ' + c.replace(/=[^;]+/, '=…'));
  const ck = c.split(';')[0], p1 = await fetch(B + V, { headers: { cookie: ck, range: 'bytes=0-99' } }); esit(p1.status, 206, 'parçalı'); esit((await p1.arrayBuffer()).byteLength, 100, '100 bayt');
  esit((await fetch(B + V)).status, 404, 'çerezsiz kapalı'); esit((await fetch(B + V, { headers: { cookie: 'dag_havuz=' + 'x'.repeat(40) } })).status, 404, 'sahte çerez'); esit((await fetch(B + '/api/meta/video_odev', { headers: { cookie: ck } })).status, 401, 'çerez API açmaz');
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await ctx.addInitScript(() => { const c = document.createElement; window._vl = []; document.createElement = function (t) { const e = c.apply(document, arguments); if (/^video$/i.test(t)) window._vl.push(e); return e; }; /* oynatıcının videosu sayfada değil, tuvale çizilir */ }); await uygulamaAc(p);
    const ids = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('dagsk-video-ders', 1); r.onupgradeneeded = () => r.result.createObjectStore('klip', { keyPath: 'id' }); r.onsuccess = () => { const q = r.result.transaction('klip').objectStore('klip').getAllKeys(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; }));
    const istek = []; p.on('request', (r) => { if (/\.mp4/.test(r.url())) istek.push(decodeURIComponent(r.url().split('/').pop())); });
    // yavaş internet: 6 Mbit/sn — ilk video tam inmeden oynar
    const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 40, downloadThroughput: 6e6 / 8, uploadThroughput: 1e6 });
    const t0 = Date.now(); await p.evaluate(() => videoDersAc({ molaDongu: true, gruplar: ['Makaralı Teknik', 'Makaralı Yay'], sabit: true }));
    await p.waitForFunction(() => { return window._vl.some((v) => /ders-havuzu\/tm01/.test(v.currentSrc) && !v.paused && v.currentTime > 0.3) && /Elin yeri/.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'); }, null, { timeout: 20000 }); const sure = Date.now() - t0;
    dogrula(sure < 6000, 'yavaş internette başlama: ' + sure + ' ms'); await p.click('#vd-havuz-btn'); dogrula(/Bu cihazda hazır: \d+ \/ 16/.test(await p.textContent('.vd-havuz')), '16 video listede'); await p.click('#vd-havuz-btn');
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    let k = []; for (let d = 0; d < 80 && k.length < 5; d++) { await p.waitForTimeout(500); k = await ids(); } dogrula(k.length >= 5 && k.every((x) => /^sv_(tm|m0|a0)/.test(x)), 'yalnız makaralı iner: ' + k.join()); dogrula(istek.every((x) => /^(tm|m0|a0)/.test(x)), 'başka bölüm istenmez: ' + istek.join());
    await p.evaluate(() => vdKapat());
    // internet yok: cihazdakilerle açılır
    await ctx.setOffline(true); await p.evaluate(() => videoDersAc({ molaDongu: true, gruplar: ['Makaralı Teknik', 'Makaralı Yay'], sabit: true })); await p.waitForFunction(() => /Makaralı/.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 15000 }); await p.evaluate(() => vdKapat()); await ctx.setOffline(false);
    // dersten önce sessiz indirme
    await p.evaluate(() => { vdOnIndir(['Antrenman Bilgisi']); }); k = []; for (let d = 0; d < 60 && k.length < 3; d++) { await p.waitForTimeout(500); k = (await ids()).filter((x) => /^sv_b/.test(x)); } dogrula(k.length >= 3, 'ön indirme: ' + k.join());
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('📥 Video havuzu: yavaş internette ' + (sure / 1000).toFixed(1) + ' sn\'de başladı, yalnız kendi bölümü indi, internetsiz açıldı, ön indirme, çerez kapısı ✓');
  } finally { await ctx.close(); }
}
