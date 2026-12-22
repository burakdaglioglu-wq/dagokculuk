// ⛵ Fırtına Kupası (v604): yağmurlu gecede yelkenli yarışı. Kontroller: tema açılır, 3B sahne kurulur (deniz, tekneler), seri teknesini
// ilerletir (X +14, 10 +12, ıska −2), seri sırasında kamera tekneye geçer, ⏭ Geç seriyi bitirir, kısa yarışta biri finiş geçince tur
// herkes atana kadar sürer, eşit turda en uzak kazanır (kutlama + sonuç kartı), geri al, çizim / üçgen bütçesi, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/252-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_fr_' + kn, 'dag_km_fr_hiz', 'dag_km_fr_ayar'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_firtina', bugunISO());
      localStorage.setItem('dag_km_fr_ayar', JSON.stringify({ boy: 'kisa' }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('firtina');
    });
    await p.waitForFunction(() => !!(window._frIc && _frIc.durum().d && _frIc.durum().d.n), null, { timeout: 40000, polling: 300 });
    await p.evaluate(() => { const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'); if (d) { d.style.left = 'auto'; d.style.right = '12px'; d.style.top = 'auto'; d.style.bottom = '12px'; } }); await p.waitForTimeout(1500);
    let d = await p.evaluate(() => _frIc.durum().d); esit(d.n, 3, '3 tekne'); dogrula(d.cagri < 130, 'çizim: ' + d.cagri); dogrula(d.ucgen < 160000, 'üçgen: ' + d.ucgen);
    await p.screenshot({ path: O + '1-genel.png' });
    esit(await p.evaluate(() => _frIc.gun().hedef), 60, 'kısa yarış 60 mil');
    const ser = (j, l, bekle) => p.evaluate(async ([j, l, bekle]) => { const s = _kmOyunRosterCache[j]; let b = false; frSeri(s, j, l, () => { b = true; }); if (!bekle) return true; for (let i = 0; i < 200 && !b; i++) await new Promise((r) => setTimeout(r, 100)); return b; }, [j, l, bekle]);
    // 1. seri normal hızda, kareler
    await p.evaluate(() => { localStorage.setItem('dag_km_fr_hiz', '1'); }); await ser(0, ['X', '10', 'M'], false);
    for (let n = 0; n < 8; n++) { await p.waitForTimeout(600); await p.screenshot({ path: O + '2-seri-' + n + '.png' }); }
    await p.waitForFunction(() => !_frIc.durum().kilit, null, { timeout: 30000 });
    const k0 = await p.evaluate(() => _kmOyunRosterCache[0].g + '|' + _kmOyunRosterCache[0].ad).catch(() => null);
    esit(await p.evaluate((k) => _frIc.gun().mil[k], k0), 24, 'X + 10 + ıska = 14 + 12 − 2');
    // Geç
    await p.evaluate(() => localStorage.setItem('dag_km_fr_hiz', '4')); await ser(1, ['5', '5', '5'], false); await p.waitForTimeout(400);
    await p.evaluate(() => _frIc.gec()); await p.waitForFunction(() => !_frIc.durum().kilit, null, { timeout: 8000 });
    await ser(2, ['9', '9', '9'], true);
    // 2. tur: 0 finiş geçer ama 1 ve 2 atmadan bitmez
    const an = await p.evaluate(() => frAnlik());
    await ser(0, ['X', 'X', 'X'], true); let st = await p.evaluate(() => _frIc.gun()); dogrula(st.finis[k0] && !st.bitti, 'finiş geçti ama tur bitmedi');
    await ser(1, ['X', 'X', 'X'], true); await ser(2, ['1', '1', '1'], true);
    st = await p.evaluate(() => _frIc.gun()); dogrula(st.bitti, 'eşit turda yarış bitti'); esit(st.kazanan.join(), k0, 'en uzak kazandı: ' + JSON.stringify(st.mil));
    await p.waitForTimeout(800); d = await p.evaluate(() => _frIc.durum().d); dogrula(d.kutla > 0, 'kutlama'); dogrula(await p.locator('#fr-son').isVisible(), 'sonuç kartı');
    await p.screenshot({ path: O + '3-kazanan.png' });
    // geri al
    await p.evaluate((a) => frGeriYukle(a), an); st = await p.evaluate(() => _frIc.gun()); dogrula(!st.bitti && !st.finis[k0], 'geri al: 2. tur geri alındı');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px taşma yok'); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('3 tekne, çizim ' + d.cagri + ' · üçgen ' + Math.round(d.ucgen / 1000) + 'k, mil kuralı, Geç, adil bitiş, kutlama, geri al, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_fr_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_fr_ayar', 'dag_km_fr_hiz'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
