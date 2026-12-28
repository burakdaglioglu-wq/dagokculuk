// 🥋 v657 (kullanıcı: "Gölge Dojo oyununda vuruşları daha şekilli yap"): her puanın birden çok hareketi var, üst üste aynısı gelmez; her
// hareketin vuruş şekli var; kurallar ve süre aynı kalır. DOJO_CEK=1 → her hareketin vuruş anı fotoğrafı.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let yedek = null;
  const temiz = () => p.evaluate(() => ['dag_km_dojo_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_dj_ayar', 'dag_km_dj_hiz'].forEach((a) => localStorage.removeItem(a)));
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); yedek = await p.evaluate(() => JSON.stringify(_kmListe)); await temiz();
    await p.evaluate(() => { localStorage.setItem('dag_km_kural_dojo', bugunISO()); const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 2); kmOyunListeDegisti(); kmOyunTemaSec('dojo'); });
    await p.waitForFunction(() => !!(window._djIc && _djIc.durum().d && _djIc.durum().d.n), null, { timeout: 30000, polling: 300 }); await p.waitForTimeout(900);
    const k = await p.evaluate(() => { const I = _djIc, P = []; Object.keys(I.ES).forEach((h) => I.ES[h].forEach((x) => { const H = I.HAR[x]; if (!H || !H.ad || !(H.v < H.k.length - 1) || !I.SEKIL[x]) P.push(x); const s = H.k.reduce((a, q) => a + q[1], 0); if (s > 1.35) P.push(x + ' uzun ' + s); const son = H.k[H.k.length - 1]; if ((son[4] || 0) % 1 || (son[5] || 0) % 1) P.push(x + ' yarım dönüşte bitiyor'); })); return P.join(); }); esit(k, '', 'hareket tablosu');
    // aynı seri: üç 9 → art arda aynı hareket yok, puan değişmez
    const g = await p.evaluate(async () => { const I = _djIc, s = _kmOyunRosterCache[0]; const band = document.getElementById('dj-band'), ad = []; const m = new MutationObserver(() => { const t = band.querySelector('div'); if (t) ad.push(t.firstChild.textContent); }); m.observe(band, { childList: true }); let b = false; djSeri(s, 0, ['9', '9', '9'], () => { b = true; }); for (let i = 0; i < 200 && !b; i++) await new Promise((r) => setTimeout(r, 100)); m.disconnect(); const st = I.gun(), y = I.yeri(st, s.g + '|' + s.ad); return { ad, h: st.mac[y.i].hasar[1 - y.t] }; });
    esit(g.h, 30, '9 + 9 + 9 + kombo 3'); dogrula(g.ad[0] !== g.ad[1] && g.ad[1] !== g.ad[2], 'üst üste aynı hareket: ' + g.ad.join(', '));
    if (process.env.DOJO_CEK) for (const [v, h] of [['3', 'itis'], ['6', 'yumruk'], ['8', 'tekme'], ['9', 'donen'], ['10', 'ucan']]) for (const x of await p.evaluate((h) => _djIc.ES[h], h)) {
      await p.evaluate(([h, x, v]) => { _djIc._l = _djIc._l || JSON.parse(JSON.stringify(_djIc.ES)); _djIc.ES[h].splice(0, 9, x); const s = _kmOyunRosterCache[0]; djSeri(s, 0, [v], () => { }); }, [h, x, v]);
      const sure = await p.evaluate((x) => { const H = _djIc.HAR[x]; return H.k.slice(0, H.v + 1).reduce((a, q) => a + q[1], 0); }, x);
      await p.waitForTimeout(700 + sure * 1000 + 20); await p.screenshot({ path: 'tests/e2e/_cikti/298-' + x + '.png' });
      await p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 20000 }); await p.evaluate(([h]) => { _djIc.ES[h].splice(0, 9, ..._djIc._l[h]); }, [h]);
    }
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | ')); log(g.ad.join(', '));
  } finally { try { await temiz(); if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti(); }, yedek); } catch (e) { } await ctx.close(); }
}
