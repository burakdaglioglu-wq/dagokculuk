import fs from 'node:fs';
// ✏️ v537 Video Ders sade sahne + anlatım (2026-12-09; kullanıcı: "durdurunca büyük işaret orada kalıp duruyor, çocuklara bir şey göstermek
// istiyorum; ekran çok büyük ve kalabalık, sadeleştir, önemli yerleri daha net gösterebilelim"). Durunca ortada büyük daire YOK (köşede küçük
// DURDU), araç çubuğu (Çiz / Spot / Büyüt / Temizle / Devam) açılır, oynarken gizli; üstte 3 düğme + ⋯ menü; tam ekranda durunca şerit gizlenir.
import { chromium } from 'playwright';
import { B, oturumAl, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const tok = await oturumAl();
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  try {
    const cx = await br.newContext({ viewport: { width: 1280, height: 720 } });
    await cx.addInitScript((tk) => { localStorage.setItem('dag_oturum', tk); window.VD_ARKA = false; }, tok);
    const p = await cx.newPage(); const hatalar = []; p.on('pageerror', (e) => hatalar.push(e.message));
    await p.goto(B + '/app.html'); await p.waitForFunction(() => typeof videoDersAc === 'function'); await p.waitForTimeout(800);
    await p.evaluate(() => kmAracSec('videoders'));
    await p.waitForFunction(() => document.querySelectorAll('#vd-kok .vd-yuk').length === 0 && (document.getElementById('vd-baslik') || {}).textContent !== 'Analizli video', null, { timeout: 90000 });
    // v663: ilk sıradaki anatomi videoları koyu zeminli; spot ışığı ölçümü için aydınlık bir salon videosu aç
    const dn = JSON.parse(fs.readFileSync('public/ders-havuzu/havuz.json', 'utf8')).videolar.findIndex((v) => v.grup === 'DAĞ Sporcuları');
    for (let d = 0; d < 180; d++) { await p.click('#vd-havuz-btn'); const ok = await p.evaluate((n) => { const e = document.querySelectorAll('.vd-havuz [data-i]')[n]; if (e) e.click(); return !!e; }, dn); if (ok) break; await p.click('#vd-havuz-btn'); await p.waitForTimeout(500); }
    await p.waitForFunction(() => /DAĞ Sporcuları/.test(document.getElementById('vd-baslik').textContent), null, { timeout: 30000 });
    await p.waitForTimeout(2500);
    // üst çubuk sade: Havuz, Tam ekran, ⋯, ✕ görünür; diğerleri menüde
    const ust = await p.$$eval('#vd-kok .vd-ust .sp > .vd-btn, #vd-kok .vd-ust .vd-menu-k > .vd-btn', (l) => l.filter((b) => b.offsetParent).length);
    esit(ust, 4, 'üstte 4 düğme');
    dogrula(!(await p.isVisible('#vd-kes-btn')), 'kesintisiz menüde gizli');
    await p.click('#vd-menu-btn'); dogrula(await p.isVisible('#vd-kes-btn') && await p.isVisible('#vd-cek-btn'), 'menü açılır'); await p.click('#vd-baslik'); await p.waitForTimeout(200);
    dogrula(!(await p.isVisible('.vd-araclar')), 'oynarken araç çubuğu gizli');
    // durdur: köşede küçük işaret, ortayı kapatmaz
    await p.keyboard.press(' '); await p.waitForTimeout(700);
    const ik = await p.evaluate(() => { const e = document.querySelector('#vd-sahne .vd-durdu-ik'), r = e.getBoundingClientRect(), s = document.getElementById('vd-sahne').getBoundingClientRect(); return { w: r.width, h: r.height, sol: r.left - s.left, ust: r.top - s.top, flas: getComputedStyle(document.querySelector('.vd-flas-ik')).opacity }; });
    dogrula(ik.h < 50 && ik.sol < 40 && ik.ust < 40, 'DURDU işareti köşede ve küçük: ' + JSON.stringify(ik));
    esit(ik.flas, '0', 'ortadaki işaret kendiliğinden kaybolur');
    dogrula(await p.isVisible('.vd-araclar'), 'durunca araç çubuğu');
    // spot + çiz → araç seçili, devam → temizlenir ve oynar
    const r = await p.locator('#vd-tuval').boundingBox();
    await p.click('.vd-araclar [data-arac="spot"]'); esit(await p.getAttribute('#vd-sahne', 'data-arac'), 'spot', 'spot seçili');
    await p.mouse.click(r.x + r.width * 0.4, r.y + r.height * 0.5); await p.waitForTimeout(200);
    dogrula(await p.evaluate(() => document.getElementById('vd-sahne').classList.contains('durdu')), 'spot dokunuşu devam ettirmez');
    // spot alanı dışındaki piksel karartılmış olmalı
    const kar = await p.evaluate(() => { const c = document.getElementById('vd-tuval'), x = c.getContext('2d'); const d = x.getImageData(Math.round(c.width * 0.4), Math.round(c.height * 0.5), 1, 1).data, d2 = x.getImageData(Math.round(c.width * 0.4), Math.round(c.height * 0.08), 1, 1).data; return [d[0] + d[1] + d[2], d2[0] + d2[1] + d2[2]]; });
    dogrula(kar[0] > kar[1], 'spot içi dışından aydınlık: ' + kar);
    await p.click('.vd-araclar [data-arac="ciz"]'); esit(await p.getAttribute('#vd-sahne', 'data-arac'), 'ciz', 'çiz seçili');
    await p.click('.vd-araclar [data-arac="devam"]'); await p.waitForTimeout(300);
    dogrula(await p.evaluate(() => !document.getElementById('vd-sahne').classList.contains('durdu') && !document.getElementById('vd-sahne').dataset.arac), 'devam: oynar, araç kapanır');
    // tam ekranda durunca şerit kendiliğinden gizlenir
    await p.keyboard.press('f'); await p.waitForTimeout(800); await p.keyboard.press(' '); await p.waitForTimeout(4200);
    dogrula(await p.evaluate(() => document.querySelector('.vd-fsbar').classList.contains('gizli')), 'tam ekranda durunca şerit gizlenir');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('✏️ Video Ders sade sahne: küçük DURDU, araç çubuğu (çiz/spot/büyüt), üstte 4 düğme + ⋯ ✓');
  } finally { await br.close(); }
}
