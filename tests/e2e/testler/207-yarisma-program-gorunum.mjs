// 🎨 v533 Yarışma Programı yeni görünüm (2026-12-09; kullanıcı: "yarışmayı düzenlediğim alanı çok daha iyi yap, hâlâ çok kötü, yazılar falan").
// Eskisi: adlar tabloda "ARA…" diye kesiliyordu, saat "10:0", üstte 9 emoji düğme telefonda taşıyordu, renkler kulübün değildi.
// Bu test: adlar kesilmez, saat kutusu sığar, üst çubuk 3 iş + ⋯ menü (Programlar, Metni kopyala, tema…), kulüp rengi, 1280/820/390 px'te taşma yok.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, ctx, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 860 });
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { localStorage.setItem('dag_yp_gorunum', 'pano'); localStorage.removeItem('dag_yp_tema'); yarismaProgramiAc('yp_2026_12_hafta_sonu'); });
    await p.waitForSelector('#yp-kok .yp-tr .ad', { timeout: 20000 }); await p.waitForTimeout(1200);
    const olc = () => p.evaluate(() => {
      const kes = [...document.querySelectorAll('#yp-tb .yp-tr .ad .n, #yp-kok .yp-gl b, #yp-kok .yp-gl small')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
      const saat = [...document.querySelectorAll('#yp-kok .yp-pg-ayar input[type=time]')].map((e) => e.getBoundingClientRect().width);
      const kok = document.getElementById('yp-kok'), ust = document.querySelector('#yp-kok .yp-ust');
      const disari = [...document.querySelectorAll('#yp-kok .yp-ust button, #yp-tb .yp-tr .ik button')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.right > window.innerWidth + 1 || r.left < -1); }).length;
      const cb = document.querySelector('#yp-tb .yp-tr .c input').getBoundingClientRect();
      return { kes, saat: Math.min(...saat), tasma: kok.scrollWidth - kok.clientWidth, ustTasma: ust.scrollWidth - ust.clientWidth, disari, cb: [Math.round(cb.width), Math.round(cb.height)], bg: getComputedStyle(kok).backgroundColor };
    });
    for (const [w, h] of [[1280, 860], [820, 1180], [390, 844]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
      const o = await olc();
      dogrula(!o.kes.length, w + ' px: kesilen yazı yok: ' + o.kes.slice(0, 4).join(' | '));
      dogrula(o.saat >= 100, w + ' px: saat kutusu sığar (' + o.saat + ')');
      dogrula(o.tasma <= 1 && o.ustTasma <= 1 && !o.disari, w + ' px: taşma yok ' + JSON.stringify(o));
      esit(o.cb.join('x'), '20x20', w + ' px: seçim kutusu');
      esit(o.bg, 'rgb(11, 16, 32)', 'kulüp koyu zemini (v548 gece mavisi)');
      await p.screenshot({ path: 'tests/e2e/_cikti/207-' + w + '.png' });
    }
    await p.setViewportSize({ width: 1280, height: 860 }); await p.waitForTimeout(300);
    // üst çubuk: 3 iş + ⋯ + ✕ ; menü
    const ust = await p.$$eval('#yp-kok .yp-ust-dug > .yp-b, #yp-kok .yp-menu-k > .yp-b', (l) => l.length);
    esit(ust, 5, 'üst çubukta 5 düğme (gün, PDF, Velilere, ⋯, ✕)');
    await p.click('#yp-kok .yp-menu-k > .yp-b');
    const mn = await p.$$eval('#yp-kok .yp-menu button', (l) => l.map((b) => b.firstChild.nextSibling ? b.querySelector('span').firstChild.textContent : ''));
    esit(mn.slice(0, 2).join(','), 'Programlar,Metni kopyala', 'menü maddeleri: ' + mn.join(','));
    await p.click('body', { position: { x: 600, y: 500 } }).catch(() => {}); await p.waitForTimeout(200);
    dogrula(!(await p.$('#yp-kok .yp-menu')), 'dışarı dokununca menü kapanır');
    await p.click('#yp-kok .yp-menu-k > .yp-b'); await p.locator('#yp-kok .yp-menu button', { hasText: 'Açık tema' }).click(); await p.waitForTimeout(200);
    dogrula(await p.evaluate(() => document.getElementById('yp-kok').classList.contains('acik')), 'menüden açık tema');
    await p.screenshot({ path: 'tests/e2e/_cikti/207-acik.png' });
    await p.evaluate(() => ypTema());
    // grup adı hâlâ düzenlenir, düğmeler yerinde
    dogrula(await p.$('#yp-kok .yp-pg-bas input.ad') && await p.locator('#yp-kok .yp-pg-dug button', { hasText: 'Yarışmayı başlat' }).count(), 'grup başlığı + Yarışmayı başlat');
    // v534 grup sırası: ↑↓ okları, sürükle-bırak, Saate göre diz
    const sira = () => p.$$eval('#yp-kok .yp-gl[data-g] b', (l) => l.map((b) => b.textContent));
    const ilk = await sira();
    await p.locator('#yp-kok .yp-gl[data-g]').nth(0).locator('.yp-gl-ok i[title="Aşağı al"]').click(); await p.waitForTimeout(300);
    const s1 = await sira(); esit(s1.slice(0, 2).join(','), [ilk[1], ilk[0]].join(','), '↓ ile ilk grup ikinci sıraya');
    await p.locator('#yp-kok .yp-gl[data-g]').nth(3).dragTo(p.locator('#yp-kok .yp-gl[data-g]').nth(0)); await p.waitForTimeout(300);
    await p.screenshot({ path: 'tests/e2e/_cikti/207-surukle.png' });
    const s2 = await sira(); esit(s2[0], s1[3], 'sürükle-bırak: 4. grup en üste');
    await p.click('#yp-kok .yp-saat-diz'); await p.waitForTimeout(300);
    esit((await sira()).join(','), ilk.join(','), 'Saate göre diz: saat sırasına döner');
    await p.evaluate(() => ypKapat()); await p.waitForTimeout(800);
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🎨 Yarışma Programı yeni görünüm: kesilen yazı yok, saat sığar, 3 iş + ⋯ menü, kulüp rengi, 1280/820/390 taşma yok ✓');
  } finally { await ctx.close(); }
}
