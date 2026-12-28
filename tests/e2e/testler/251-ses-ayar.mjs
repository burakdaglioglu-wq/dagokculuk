// 🔊 Merkezi ses (v603, kullanıcı: "oyunların ses ayarlarını yapabileyim, çok ses geliyor ve bazen bazı sesler üst üste biniyor").
// Kontroller: Web Audio çıkışı ayar kazancından geçer (Genel × Efekt) ve kaydırıcıyla değişir; konuşma dosyaları sırayla çalar (ikincisi
// birincisi bitene kadar bekler), konuşma sırasında efekt kısılır; aynı efekt dosyası art arda iki kez çalmaz; ses düzeyi dosyaya uygulanır;
// Oyun ayarları › 🔊 Ses düzeyi paneli (kaydırıcı, aç/kapa), 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { localStorage.removeItem('dag_ses_ayar'); dagSes.varsayilan(); });
    // Web Audio kazancı
    const w = await p.evaluate(async () => { const c = new AudioContext(), d = c.destination; const v0 = d.gain && d.gain.value; dagSes.ayarla('genel', 0.5); await new Promise((r) => setTimeout(r, 400)); const v1 = d.gain.value; window.__c = c; return { tip: d.constructor.name, v0, v1 }; });
    esit(w.tip, 'GainNode', 'çıkış ayar kazancından geçiyor'); dogrula(Math.abs(w.v0 - 0.42) < 0.02, 'varsayılan 0.7 × 0.6: ' + w.v0); dogrula(Math.abs(w.v1 - 0.3) < 0.03, 'genel %50 → 0.3: ' + w.v1);
    // konuşmalar sırayla + efekt kısılır
    const k = await p.evaluate(async () => {
      const a = new Audio('/ses/ad/burak.mp3'), b = new Audio('/ses/an/blok-0-0.mp3'); a.muted = b.muted = true;
      a.play().catch(() => {}); await new Promise((r) => setTimeout(r, 150)); const pb = b.play().catch(() => {});
      await new Promise((r) => setTimeout(r, 300)); const ara = { aCal: !a.paused, bBek: b.paused, sira: dagSes.durum().sira, efekt: dagSes.durum().efekt, sesA: a.volume };
      await new Promise((r) => { a.addEventListener('ended', r); a.addEventListener('pause', r); setTimeout(r, 8000); }); await new Promise((r) => setTimeout(r, 400));
      const son = { bCal: !b.paused || b.ended }; a.pause(); b.pause(); await new Promise((r) => setTimeout(r, 300)); return Object.assign(ara, son, { sonra: dagSes.durum() });
    });
    dogrula(k.aCal && k.bBek && k.sira === 1, 'ikinci konuşma birincisini bekliyor: ' + JSON.stringify(k)); dogrula(k.bCal, 'birinci bitince ikinci çaldı');
    dogrula(Math.abs(k.efekt - 0.3 * 0.35) < 0.02, 'konuşurken efekt kısıldı: ' + k.efekt); dogrula(Math.abs(k.sesA - 0.5) < 0.02, 'konuşma ses düzeyi genel × konuşma: ' + k.sesA);
    esit(k.sonra.konusan, 0, 'konuşma bitti sayacı'); dogrula(Math.abs(k.sonra.efekt - 0.3) < 0.02, 'efekt eski düzeyine döndü');
    // aynı efekt art arda iki kez çalmaz
    const e = await p.evaluate(async () => { const x = new Audio('/ses/canavar/akrep.mp3'), y = new Audio('/ses/canavar/akrep.mp3'); x.muted = y.muted = true; x.play().catch(() => {}); y.play().catch(() => {}); await new Promise((r) => setTimeout(r, 250)); const s = { x: !x.paused, y: !y.paused }; x.pause(); y.pause(); return s; });
    dogrula(e.x && !e.y, 'aynı efekt bir kez: ' + JSON.stringify(e));
    // panel
    await karisikSinifArac(p, 'oyunlar'); await p.evaluate(() => kmOyunAyarAc('gelismis')); await p.waitForSelector('.kmses', { timeout: 10000 });
    esit(await p.locator('.kmses input[type=range]').count(), 4, '4 kaydırıcı'); esit(await p.locator('#kmses-genel').inputValue(), '50', 'genel %50 gösteriliyor');
    await p.locator('#kmses-efekt').fill('20'); await p.locator('#kmses-efekt').dispatchEvent('input'); dogrula(Math.abs((await p.evaluate(() => dagSes.ayar().efekt)) - 0.2) < 0.001, 'efekt kaydırıcısı kaydedildi');
    await p.locator('.kmses [role=switch][aria-label="Konuşmalar sırayla"]').click(); await p.waitForTimeout(300); esit(await p.evaluate(() => dagSes.ayar().sira), false, 'sırayla kapatıldı');
    await p.locator('.kmses').scrollIntoViewIfNeeded(); await p.screenshot({ path: 'tests/e2e/_cikti/251-panel.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px taşma yok');
    await p.locator('.kmses').scrollIntoViewIfNeeded(); await p.screenshot({ path: 'tests/e2e/_cikti/251-tel.png' });
    esit(hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('kazanç 0.42→0.3, konuşma sırası + kısma, efekt tekrarı, panel, telefon');
  } finally {
    await p.evaluate(() => { try { localStorage.removeItem('dag_ses_ayar'); dagSes.varsayilan(); } catch (e) { } }).catch(() => {});
    await ctx.close();
  }
}
