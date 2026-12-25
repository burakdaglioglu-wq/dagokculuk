// ⛵ Fırtına Kupası akıcılık ölçümü (oturum gerekmez): node tests/e2e/_firtina-olcum.mjs [cpuYavaslatma=4] [genislik=1920] [yukseklik=1080] [dpr=1]
import { chromium } from 'playwright';
import http from 'http'; import fs from 'fs';
const [yv = 4, W = 1920, H = 1080, DPR = 1] = process.argv.slice(2).map(Number), KOK = process.env.FR_KOK || 'public';
const sv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html;charset=utf-8'); return r.end('<!doctype html><body style="margin:0;background:#000"><div id="km-oyun-wrap" style="position:fixed;inset:0"><div id="km-oyun-panel-firtina" style="position:absolute;inset:0"></div></div>'); } const f = q.url.split('?')[0]; const y = [KOK + f, 'public' + f].find((x) => fs.existsSync(x)); if (!y) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', 'text/javascript;charset=utf-8'); r.end(fs.readFileSync(y)); }).listen(0);
const b = await chromium.launch({ channel: 'chrome', headless: true, args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--disable-gpu-shader-disk-cache', '--disable-backgrounding-occluded-windows', '--autoplay-policy=no-user-gesture-required'].concat(process.env.GPU2 ? ['--force_low_power_gpu'] : []) });
const c = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: DPR }), p = await c.newPage(); p.on('pageerror', (e) => console.log('HATA', e.message)); p.on('console', (m) => { if (/error|warn/.test(m.type())) console.log('konsol:', m.text().slice(0, 300)); });
await p.goto('http://localhost:' + sv.address().port + '/');
await p.evaluate(() => {
  window._kmOyunRosterCache = Array.from({ length: 10 }, (_, i) => ({ g: 'g', ad: 'Sporcu' + i })); window._kmOyunAktifIndex = 0;
  window.K = { a: [], ev: [] }; let s = 0; const f = (t) => { if (s) K.a.push([t, t - s]); s = t; requestAnimationFrame(f); }; requestAnimationFrame(f);
  window.bol = (ad) => { K.ev.push([ad, performance.now()]); };
  window.ozet = () => K.ev.map((e, i) => { const son = (K.ev[i + 1] || [0, 1e12])[1], l = K.a.filter((x) => x[0] > e[1] && x[0] <= son).map((x) => x[1]), s2 = l.slice().sort((a, b) => a - b); if (!l.length) return e[0]; return e[0].padEnd(22) + ' ort ' + (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) + ' ms (' + (1000 / (l.reduce((a, b) => a + b, 0) / l.length)).toFixed(0) + ' kare/sn) · %95 ' + s2[Math.floor(s2.length * 0.95)].toFixed(0) + ' · en uzun ' + s2.slice(-4).reverse().map((x) => x.toFixed(0)).join(', ') + ' · >50ms: ' + l.filter((x) => x > 50).length; }).join('\n');
});
const S = ['vendor/three-r128.min.js', 'dagsk-km-firtina-tekne.js', 'dagsk-km-firtina.js']; for (const f of S) await p.addScriptTag({ url: '/' + f });
const cdp = await c.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: yv });
const pr = async (ad) => { if (!process.env.PROFIL) return; const { profile: q } = await cdp.send('Profiler.stop'), m = {}, id = {}; q.nodes.forEach((n) => { id[n.id] = n; }); q.samples.forEach((s, i) => { const n = id[s].callFrame, k = n.functionName + ':' + n.url.split('/').pop() + ':' + n.lineNumber + ':' + n.columnNumber; m[k] = (m[k] || 0) + q.timeDeltas[i] / 1000; }); console.log('-- ' + ad + '\n' + Object.entries(m).filter((x) => !/idle/.test(x[0])).sort((a, b) => b[1] - a[1]).slice(0, 18).map((x) => x[1].toFixed(0) + ' ms ' + x[0]).join('\n')); };
if (process.env.PROFIL) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.start'); }
await p.evaluate(() => { localStorage.setItem('dag_km_kural_firtina', new Date().toLocaleDateString('sv-SE')); localStorage.setItem('dag_km_fr_ayar', JSON.stringify({ boy: 'kisa' })); bol('açılış'); frSahneKur(); });
await p.waitForFunction(() => _frIc.durum().d && _frIc.durum().d.hazir !== false && _frIc.durum().d.n, null, { timeout: 60000 }); await p.waitForTimeout(300); await pr('açılış'); await p.waitForTimeout(6000);
console.log(await p.evaluate(() => { const g = document.querySelector('canvas').getContext('webgl2'), e = g.getExtension('WEBGL_debug_renderer_info'), t = document.querySelector('canvas'); return g.getParameter(e.UNMASKED_RENDERER_WEBGL) + ' · tuval ' + t.width + '×' + t.height; }));
await p.evaluate(() => bol('bekleme')); await p.waitForTimeout(5000);
if (process.env.PROFIL) await cdp.send('Profiler.start');
const seri = (j, l, ad) => p.evaluate(([j, l, ad]) => new Promise((r) => { bol(ad); _kmOyunAktifIndex = j; frSeri(_kmOyunRosterCache[j], j, l, r); }), [j, l, ad]);
await seri(0, ['X', '10', '9'], '1. seri (X 10 9)'); await seri(1, ['M', '5', '10'], '2. seri (M 5 10)');
await pr('seriler');
await p.evaluate(() => { bol('yunus'); _frIc.dunya().yunus(0); }); await p.waitForTimeout(4000);
for (const h of ['dalga', 'simsek']) { await p.evaluate((h) => { bol('hava ' + h); _frIc.dunya().havaAyarla(h); }, h); await p.waitForTimeout(6000); }
await p.evaluate(() => { bol('tekne seç açılış'); _frIc.tekneAc(); }); await p.waitForTimeout(1500);
await p.evaluate(() => { bol('tekne seç 3 dokunuş'); }); for (const q of ['[data-t=kopek]', '[data-r="#e5202b"]', '[data-a="🔥"]']) { await p.evaluate((q) => document.querySelector('.fr-tek ' + q).click(), q); await p.waitForTimeout(900); } await p.evaluate(() => document.querySelector('.fr-tek [data-fr=kapat]').click());
await p.evaluate(() => { bol('kutlama'); _frIc.dunya().kutlaAc(0); }); await p.waitForTimeout(5000);
console.log(await p.evaluate(() => ozet())); console.log(JSON.stringify(await p.evaluate(() => { const d = _frIc.durum().d; return { kalite: d.kalite, cagri: d.cagri, ucgen: d.ucgen, sinif: d.sinif }; })));
if (process.env.RESIM) await p.screenshot({ path: process.env.RESIM });
await b.close(); sv.close();
