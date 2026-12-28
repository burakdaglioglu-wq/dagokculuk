// 🖥️ iPad ana ekran uygulamasında Tam Ekran (v655). Kullanıcı: "tabletten açtığımda tam ekran yapamıyorum".
// Fullscreen API'nin çalışmadığı ana ekran uygulaması taklit edilir: düğme oyunu yine bütün ekrana yayar, ikinci dokunuş çıkarır.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, B } from '../yardimci.mjs';
import { webkit } from 'playwright';

const olc = (p) => p.evaluate(() => { const w = document.getElementById('km-oyun-wrap'), r = w.getBoundingClientRect(), x = innerWidth / 2, orta = [[x, 8], [x, innerHeight - 6], [6, innerHeight / 2], [innerWidth - 6, innerHeight / 2]].map(([a, b]) => { const e = document.elementFromPoint(a, b); return !!e && w.contains(e); }); const sc = w.querySelector('.km-oyun-scene').getBoundingClientRect(); return { r: [r.left, r.top, r.width, r.height].map(Math.round), ekran: [innerWidth, innerHeight], orta, tam: w.classList.contains('km-tam'), fe: document.fullscreenElement === w, btn: document.getElementById('km-oyun-tam-btn').textContent, sahne: Math.round(sc.height), toast: w.contains(document.getElementById('toast')) }; });

async function dene(p, ad, log) {
  for (const t of ['zombi', 'canavarlar', 'kup']) {
    await p.evaluate((t) => kmOyunTemaSec(t), t); await p.waitForTimeout(3500);
    await p.evaluate(() => { try { anKuralKapat(); } catch (e) { } });
    const once = await olc(p); await p.evaluate(() => kmOyunTamEkran()); await p.waitForTimeout(1500);
    const r = await olc(p); await p.screenshot({ path: `tests/e2e/_cikti/295-${ad}-${t}.png` });
    esit(r.r.join(), [0, 0, ...r.ekran].join(), `${ad} ${t}: bütün ekranı kaplamalı`); dogrula(r.orta.every(Boolean), `${ad} ${t}: üstünde başka şey kalmamalı ${r.orta}`);
    dogrula(r.tam && r.fe && /Çık/.test(r.btn), `${ad} ${t}: durum ${JSON.stringify(r)}`); dogrula(r.sahne > once.sahne, `${ad} ${t}: sahne büyümeli ${once.sahne} → ${r.sahne}`); dogrula(r.toast, 'bildirim tam ekranın içine taşınmalı');
    await p.evaluate(() => kmOyunTamEkran()); await p.waitForTimeout(600); const s = await olc(p);
    dogrula(!s.fe && !s.tam && /Tam Ekran/.test(s.btn) && s.r[3] !== s.ekran[1], `${ad} ${t}: çıkınca eski hâl ${JSON.stringify(s)}`);
    log(`${ad} ${t}: sahne ${once.sahne} → ${r.sahne} px ✓`);
  }
}
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1180, yukseklik: 820 });
  try {
    await p.addInitScript(() => { try { localStorage.setItem('dag_sahte_tam', '1'); } catch (e) { } });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); await dene(p, 'chromium', log);
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await ctx.close(); }
  // Safari motoru, iPad kimliği, ana ekran uygulaması; Fullscreen API hiç yok
  const b = await webkit.launch(), c = await b.newContext({ viewport: { width: 1180, height: 820 }, hasTouch: true, userAgent: 'Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148', serviceWorkers: 'block' });
  try {
    await c.addInitScript((tk) => { try { localStorage.setItem('dag_oturum', tk); localStorage.setItem('dag_km_an_kapali', '1'); localStorage.setItem('dag_yolculuk_ders_basi', '0'); } catch (e) { } Object.defineProperty(navigator, 'standalone', { get: () => true }); delete Element.prototype.requestFullscreen; delete Element.prototype.webkitRequestFullscreen; }, process.env.DAGSK_TEST_TOKEN);
    const q = await c.newPage(), h = []; q.on('pageerror', (e) => { if (!/fetch|Load failed|access control/i.test(e.message)) h.push(e.message); });
    await uygulamaAc(q); await karisikSinifArac(q, 'oyunlar'); await dene(q, 'ipad', log); esit(h.length, 0, 'iPad sayfa hatası: ' + h.join(' | '));
  } finally { await b.close(); }
}
