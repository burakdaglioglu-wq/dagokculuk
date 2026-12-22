// ⛵ Fırtına teknelerinin örnek sayfası (oturum gerekmez): node tests/e2e/_firtina-tekne.mjs → tests/e2e/_cikti/tekneler-on.png, tekneler-arka.png
import { chromium } from 'playwright';
import fs from 'fs';
const b = await chromium.launch({ args: ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] }), p = await b.newPage({ viewport: { width: 1500, height: 540 } });
p.on('console', (m) => { if (m.type() === 'error') console.log(m.text()); }); p.on('pageerror', (e) => console.log('HATA', e.message));
await p.setContent('<body style="margin:0;display:grid;grid-template-columns:repeat(5,300px);font:700 15px system-ui"></body>');
for (const f of ['vendor/three-r128.min.js', 'dagsk-km-firtina-tekne.js']) await p.addScriptTag({ content: fs.readFileSync('public/' + f, 'utf8') });
for (const on of [1, 0]) {
  const u = await p.evaluate((on) => {
    if (!window.R) { window.R = new THREE.WebGLRenderer(); R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; window.F = frTekneKit.fabrika(THREE); }
    const K = frTekneKit; document.body.innerHTML = K.TEKNELER.map((t, i) => '<div><img width=300 src="' + F.onizle(R, t[0], K.RENKLER[i], K.AMBLEM[i], on) + '"><br>' + t[1] + '</div>').join('');
    return K.TEKNELER.map((t) => { const x = F.kur(t[0], '#ff0000', '⭐'), n = x.g.children[0].geometry.attributes.position.count / 3; x.at(); return t[0] + ' ' + n; }).join(' · ');
  }, on);
  await p.waitForTimeout(300); await p.screenshot({ path: 'tests/e2e/_cikti/tekneler-' + (on ? 'on' : 'arka') + '.png' }); if (on) console.log(u);
}
await b.close();
