// Hareketli Oyunlar görsel önizleme (girişsiz, 12 uydurma çocuk). node tests/e2e/_hareketli-onizle.mjs [oyun,oyun] [genişlik] [yükseklik] [tohum: kaçıncı bölüm]
import { chromium } from 'playwright'; import fs from 'fs';
const B = 'http://localhost:8787', [ids, w, h, bol] = [process.argv[2] || '', +(process.argv[3] || 1280), +(process.argv[4] || 720), process.argv[5]]; const O = 'tests/e2e/_cikti/hr'; fs.mkdirSync(O, { recursive: true });
const b = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: w, height: h } })).newPage(), hata = []; p.on('pageerror', (e) => hata.push(e.message)); p.on('console', (m) => { if (m.type() === 'error' && !/401|404|Failed to load/.test(m.text())) hata.push(m.text()); });
await p.goto(B + '/app.html'); await p.waitForFunction(() => typeof dagskEkYukle === 'function' && typeof turnuvaDB !== 'undefined');
await p.evaluate(() => { const y = new Date().getFullYear(); turnuvaDB.kucukler = turnuvaDB.kucukler || {}; _kmListe = ['Ada', 'Efe', 'Can', 'Ela', 'Mert', 'Ece', 'Ali', 'Naz', 'Deniz', 'Kaan', 'Zeynep', 'Emir'].map((a, i) => { turnuvaDB.kucukler[a + ' Örnek'] = { seriler: [], dogumTarihi: (y - 6 - i % 7) + '-01-01' }; return { g: 'kucukler', ad: a + ' Örnek' }; }); return dagskEkYukle('dagsk-km-hareketli.js?t=' + Date.now()).then(() => hrAc()); });
await p.waitForSelector('#hr .hr-m'); await p.waitForTimeout(700); if (!ids) await p.screenshot({ path: `${O}/menu-${w}.png` });
for (const id of ids ? ids.split(',') : []) {
  await p.evaluate((id) => hrAcOyun(id), id); await p.waitForTimeout(3500); await p.screenshot({ path: `${O}/${id}-${w}-0.png` });
  if (bol) await p.evaluate((n) => { hrDurum().O.bi = +n; }, bol);
  await p.evaluate(() => { hrBasla(); const q = hrDurum().O; q.bitis = Date.now() + 50; }); await p.waitForTimeout(2600);
  for (let i = 1; i <= 4; i++) { await p.screenshot({ path: `${O}/${id}-${w}-${i}.png` }); await p.evaluate(() => hrGec()); await p.waitForTimeout(2300); }
  console.log(id, await p.evaluate(() => JSON.stringify({ ciz: hrDurum().W && hrDurum().W.ciz.render.calls, tri: hrDurum().W && hrDurum().W.ciz.render.triangles, pr: hrDurum().W && hrDurum().W.oran(), tasma: document.querySelector('#hr').scrollWidth > innerWidth })));
}
console.log(hata.length ? 'HATA ' + [...new Set(hata)].join(' | ') : 'hata yok'); await b.close();
