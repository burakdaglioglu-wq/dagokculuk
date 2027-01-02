// 🥌 Buz Üstünde Tek Ok seçim kartı: resim (public/oyunlar/buz.webp) ve ~3 sn klip (public/oyunlar/klip/buz.webm). Yerel sunucu açıkken; adlar uydurma.
import { chromium } from 'playwright'; import { execFileSync } from 'child_process'; import fs from 'fs';
const G = 'tests/e2e/_cikti/buzklip'; fs.mkdirSync(G, { recursive: true }); const b = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist'] });
const c = await b.newContext({ viewport: { width: 1280, height: 720 }, recordVideo: { dir: G, size: { width: 1280, height: 720 } } }), p = await c.newPage(), t0 = Date.now();
await p.goto('http://localhost:8787/app.html'); await p.waitForFunction(() => typeof kmBuzAc === 'function' && typeof turnuvaDB !== 'undefined');
await p.evaluate(() => { turnuvaDB.kucukler = turnuvaDB.kucukler || {}; _kmListe = ['Ada', 'Efe', 'Can', 'Ela', 'Mert', 'Ece', 'Ali', 'Naz', 'Kaan', 'Zeynep'].map((a) => { turnuvaDB.kucukler[a + ' Örnek'] = { seriler: [] }; return { g: 'kucukler', ad: a + ' Örnek' }; }); });
await p.evaluate(() => kmBuzAc()); await p.click('[data-bz=basla]'); await p.addStyleTag({ content: '#bz .bz-alt,#bz .bz-ust2,#bz .bz-kim,.toast,#toast{display:none!important}' }); await p.waitForTimeout(1500);
for (const v of ['8', '5', '10', '7', '9', '4']) await p.evaluate((v) => _bzIc.at(v), v); await p.waitForTimeout(3200);
await p.evaluate(() => { _bzIc.D().carp = true; _bzIc.at('9'); }); const bas = (Date.now() - t0) / 1000; await p.waitForTimeout(1150); await p.screenshot({ path: G + '/k.png' }); await p.waitForTimeout(1500); await p.evaluate(() => _bzIc.at('X')); await p.waitForTimeout(2500);
const v = p.video(); await c.close(); const kr = 'crop=1280:544:0:60'; execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(bas), '-t', '3.2', '-i', await v.path(), '-an', '-vf', kr + ',scale=480:-2,fps=20', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', 'public/oyunlar/klip/buz.webm']);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', G + '/k.png', '-vf', kr + ',scale=960:-2', '-quality', '80', 'public/oyunlar/buz.webp']); await b.close();
