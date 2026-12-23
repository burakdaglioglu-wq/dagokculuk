// 🎭 v627: Canavar 3B içinden karakter seçimi — düğme, çocuk listesi, seçim, sahne baştan kurulmaz, listeye dönülür.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    y = await p.evaluate(() => ({ l: JSON.stringify(_kmListe), a: kmOyunHayvanKarakterAnahtari(), k: localStorage.getItem(kmOyunHayvanKarakterAnahtari()) }));
    await p.evaluate(() => { localStorage.setItem('dag_km_kural_canavarlar', bugunISO()); const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 7); kmOyunListeDegisti(); kmOyunTemaSec('canavarlar'); });
    await p.waitForFunction(() => !!(window._cnIc && _cnIc.durum().d && _cnIc.durum().d.cagri > 5), null, { timeout: 40000, polling: 300 });
    const can = await p.evaluate(() => { window.__tuval = document.querySelector('.cn-sahne canvas'); return _cnIc.gun().can; });
    for (const [w, h] of [[1366, 768], [390, 844]]) {
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1200);
      await p.locator('[data-cn="karakter"]').click(); esit(await p.locator('[data-cn="karsec"]').count(), await p.evaluate(() => _kmOyunRosterCache.length), 'listedeki herkes'); await p.screenshot({ path: 'tests/e2e/_cikti/265-liste-' + w + '.png' });
      const no = w > 500 ? 5 : 8;
      await p.locator('[data-cn="karsec"]').nth(2).click(); await p.waitForTimeout(500); await p.screenshot({ path: 'tests/e2e/_cikti/265-secici-' + w + '.png' });
      await p.locator('#km-oyun-karakter-modal .km-oyun-karakter-sec[onclick$=", ' + no + ')"]').click(); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const k = document.querySelectorAll('[data-cn="karsec"]')[2]; return { no: _kmOyunHayvanKarakterMap[k.dataset.k], src: k.querySelector('img').getAttribute('src'), ayni: window.__tuval === document.querySelector('.cn-sahne canvas'), can: _cnIc.gun().can, bek: kmOyunKarakterBilgi(_kmOyunHayvanKarakterMap[k.dataset.k]).src }; });
      esit(r.no, no, 'seçim kaydedildi'); esit(r.src, r.bek, 'liste tazelendi'); dogrula(r.ayni, 'sahne baştan kurulmadı'); esit(r.can, can, 'dev gücü aynı');
      await p.locator('.cn-pen [data-cn="kapat"]').click(); await p.waitForTimeout(500); await p.screenshot({ path: 'tests/e2e/_cikti/265-son-' + w + '.png' });
    }
    esit(hatalar.filter((h) => !/favicon|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('düğme · liste · seçim · sahne aynı · 1366 + 390');
  } finally {
    try { if (y) await p.evaluate((y) => { if (y.k == null) localStorage.removeItem(y.a); else localStorage.setItem(y.a, y.k); _kmListe = JSON.parse(y.l); kmOyunListeDegisti(); }, y); } catch (e) {}
    await ctx.close();
  }
}
