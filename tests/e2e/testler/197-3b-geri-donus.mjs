// 🎮 v517 (2026-12-06). Kullanıcı (Sığınak Baskını sade emoji görünümü fotoğrafı): "sığınak baskını oyunu neden böyle bozuldu, bu oyun çok güzeldi".
// Sebep: ilk 3 sn'lik hız ölçümü bir takılmada cihaza KALICI 'dag_h3_2b' yazıyordu → bütün 3B oyunlar o cihazda hep 2B.
// Kontroller: eski kalıcı bayrak temizlenir ve okunmaz; oturum bayrağında 2B + "🎮 3B görünümü dene" düğmesi; düğme bayrağı siler ve
// sahneyi yeniden kurar; takım şeridi 3B oyunda görünmez. (E2E_3B=1 ile 3B zorlanırsa gerçek 3B tuvali de beklenir.)
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  await ctx.addInitScript(() => { try { if (!sessionStorage.getItem('__ilk')) { sessionStorage.setItem('__ilk', '1'); localStorage.setItem('dag_h3_2b', '1'); } } catch (e) {} });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    esit(await p.evaluate(() => localStorage.getItem('dag_h3_2b')), null, 'eski kalıcı 2B bayrağı temizlendi');
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 10); kmOyunListeDegisti && kmOyunListeDegisti();
      sessionStorage.setItem('dag_h3_2b', '1'); kmOyunTemaSec('siginak');
    });
    await p.waitForSelector('#km-oyun-panel-siginak .z3-sahne.duz', { timeout: 30000 });
    const d = p.locator('#km-oyun-panel-siginak .dag3b-dene');
    dogrula(await d.isVisible(), '2B görünümde "3B görünümü dene" düğmesi');
    esit(await p.evaluate(() => { const r = document.getElementById('km-oyun-cp-rail'); return !!(r && r.style.display !== 'none' && r.offsetParent); }), false, 'takım şeridi 3B oyunda yok');
    await p.screenshot({ path: 'tests/e2e/_cikti/197-2b.png' });
    await d.click(); await p.waitForTimeout(2500);
    esit(await p.evaluate(() => sessionStorage.getItem('dag_h3_2b')), null, 'düğme oturum bayrağını sildi');
    if (process.env.E2E_3B) {
      await p.waitForSelector('#km-oyun-panel-siginak .z3-sahne canvas', { timeout: 30000 });
      await p.screenshot({ path: 'tests/e2e/_cikti/197-3b.png' });
    }
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('eski kalıcı 2B bayrağı temizlendi · 2B\'de "3B görünümü dene" · düğme bayrağı siler · takım şeridi yok' + (process.env.E2E_3B ? ' · 3B tuval geldi' : ''));
  } finally { await ctx.close(); }
}
