// Bir oyunu örnek isimlerle açar ve kare kare resmini çeker (yazmalar engelli). Görsel iş yaparken yakından bakmak için.
//   DAGSK_TEST_TOKEN=… node tests/e2e/_oyun-bak.mjs <tema> [betik.js] [kareSayısı] [aralıkMs]   → tests/e2e/_cikti/bak-<tema>-NN.png
// betik.js: sayfada çalışır (ör. bir seri attırır); window.__bekle(ms) hazır.
import fs from 'fs'; import { sayfaAc, uygulamaAc, karisikSinifArac, tarayiciKapat } from './yardimci.mjs';
const [tema, betik, kac = '1', ara = '400'] = process.argv.slice(2), AD = ['Ada', 'Can', 'Defne', 'Kerem', 'Ela', 'Mert'], EN = +(process.env.EN || 1280), BOY = +(process.env.BOY || 720);
const { ctx, p, hatalar } = await sayfaAc({ genislik: EN, yukseklik: BOY }); p.on('console', (m) => { if (m.type() === 'error' || /BAK/.test(m.text())) console.log(m.text().slice(0, 400)); });
await ctx.route('**/api/**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })));
await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
await p.evaluate(([t, AD, ayar]) => {
  window.__bekle = (ms) => new Promise((r) => setTimeout(r, ms)); const ornek = Object.values(turnuvaDB.minikler || {})[0] || Object.values(turnuvaDB.buyukler)[0]; if (ayar) Object.entries(JSON.parse(ayar)).forEach(([k, v]) => localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v)));
  AD.forEach((a) => { turnuvaDB.minikler[a] = Object.assign(JSON.parse(JSON.stringify(ornek)), { seriler: [], pasif: false }); }); _kmListe = AD.map((ad) => ({ g: 'minikler', ad })); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec(t);
  window.__seri = (i, l) => { _kmOyunAktifIndex = i; _kmOyunSeriGirisleri = l.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); };
}, [tema, AD, process.env.AYAR || '']);
if (!process.env.DOK) await p.addStyleTag({ content: '.km-oyun-dok,.km-oyun-topbar,#km-dinlenme-btn,[id*="dinlen"],.toast{display:none!important}' });
await p.waitForTimeout(+(process.env.ILK || 7000));
let bitti = false; if (betik && betik !== '-') p.evaluate(fs.readFileSync(betik, 'utf8')).then((x) => { bitti = true; if (x) console.log('BETİK', JSON.stringify(x).slice(0, 1500)); }, (e) => { bitti = true; console.log('BETİK HATA', e.message.slice(0, 500)); });
for (let i = 0; i < +kac; i++) { await p.waitForTimeout(+ara); await p.locator("#km-oyun-panel-" + tema).screenshot({ path: `tests/e2e/_cikti/bak-${tema}-${String(i).padStart(2, '0')}.png` }); }
for (let i = 0; i < 40 && betik && betik !== '-' && !bitti; i++) await p.waitForTimeout(250);
if (hatalar.length) console.log('SAYFA HATASI', hatalar.slice(0, 5).join(' | ').slice(0, 1200));
await ctx.close(); await tarayiciKapat();
