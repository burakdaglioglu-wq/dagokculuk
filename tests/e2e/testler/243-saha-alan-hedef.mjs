// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v596: yeni alanlar (karlı dağ, çöl, kale, uzay) + özel hedefler (balon, dönen, canavar, elma, karışık).
// Kontroller: her alan kurulur (kar yağar, uzayda rüzgâr yok), ayar penceresinde seçenekler, çizim / üçgen bütçesi her alanda,
// karışık hedeflerde seri: balon patlar, X elmayı ikiye ayırır, canavar "AH!" der; puan girilen halka (okHalka), 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/243-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify({ l: _kmListe, odl: localStorage.getItem('dag_km_sh_odul') }));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'puan', hava: 'gunes', ruz: 0 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 5); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1200);
    // ⚙ ayar penceresi: 6 alan + 6 hedef
    await p.click('[data-sh="ayar"]'); await p.waitForSelector('#sh-pen');
    esit(await p.locator('#sh-pen [data-a="yer"], #sh-pen [data-ad="yer"], #sh-pen button[data-v="uzay"]').count() >= 1, true, 'uzay seçeneği var');
    esit(await p.locator('#sh-pen button[data-v="karisik"]').count() >= 1, true, 'karışık hedef seçeneği var');
    await p.click('#sh-pen [data-sh="kapat"]');
    const bilgi = [];
    for (const y of ['kar', 'col', 'kale', 'uzay']) {
      await p.evaluate((y) => { _shIc.ayarSec('yer', y); const k = document.querySelector('#sh-pen [data-sh="kapat"]'); if (k) k.click(); }, y);
      await p.waitForTimeout(1500); const d = await p.evaluate(() => _shIc.durum().d); esit(d.yer, y, 'alan kuruldu: ' + y);
      if (y === 'kar') esit(d.kar, true, 'kar yağıyor');
      dogrula(d.cagri < 130, y + ' çizim: ' + d.cagri); dogrula(d.ucgen < 170000, y + ' üçgen: ' + d.ucgen); bilgi.push(y + ' ' + d.cagri + '/' + Math.round(d.ucgen / 1000) + 'k');
      await p.screenshot({ path: O + '1-' + y + '.png' });
    }
    esit(await p.evaluate(() => { _shIc.ayarSec('yer', 'uzay'); return document.querySelector('#sh-pen') ? document.querySelector('#sh-pen').textContent.indexOf('Rüzgâr') : -2; }), -1, 'uzayda rüzgâr seçeneği yok');
    // 🎲 karışık hedefler, çimde
    await p.evaluate(() => { _shIc.ayarSec('yer', 'cim'); _shIc.ayarSec('hd', 'karisik'); const k = document.querySelector('#sh-pen [data-sh="kapat"]'); if (k) k.click(); }); await p.waitForTimeout(1500);
    let d = await p.evaluate(() => _shIc.durum().d); esit(d.hd, 'karisik', 'karışık hedef'); dogrula(/balon:8/.test(d.ozel) && /donen/.test(d.ozel) && /canavar/.test(d.ozel) && /elma/.test(d.ozel), 'özel hedefler: ' + d.ozel);
    dogrula(d.cagri < 130, 'karışık çizim: ' + d.cagri); await p.screenshot({ path: O + '2-hedefler.png' });
    const ser = async (j, l) => p.evaluate(async ([j, l]) => { _shIc.hizSec(4); const s = _kmOyunRosterCache[j]; let b = false; shSeri(s, j, l, () => { b = true; }); for (let i = 0; i < 150 && !b; i++) await new Promise((r) => setTimeout(r, 100)); return { b, d: _shIc.durum().d, h: _shIc.okHalka() }; }, [j, l]);
    // hat sırası: kişi i → hat i (5 kişi, 1 tur)
    for (const j of [2, 3]) { await p.evaluate((j) => { _shIc.hizSec(1); window.__bb = false; shSeri(_kmOyunRosterCache[j], j, ['X', '10', '9'], () => { window.__bb = true; }); }, j);
      for (let n = 0; n < 12; n++) { await p.waitForTimeout(450); await p.screenshot({ path: O + '5-yakin-' + j + '-' + String(n).padStart(2, '0') + '.png' }); }
      await p.waitForFunction(() => window.__bb, null, { timeout: 30000 }); }
    let r = await ser(0, ['9', '8', '7']); dogrula(r.b, 'seri 1 bitti'); dogrula(/balon:5/.test(r.d.ozel.split(',')[0]), 'balon: 3 ok 3 balon patlattı: ' + r.d.ozel);
    r = await ser(3, ['X', '9', '9']); dogrula(/elma:kesik/.test(r.d.ozel), 'X elmayı kesti: ' + r.d.ozel);
    r = await ser(2, ['5', '5', '5']); dogrula(/canavar:ah/.test(r.d.ozel), 'canavar ah dedi: ' + r.d.ozel);
    dogrula(r.h.slice(-3).every((q) => q.h === '5'), 'puan girilen halkada: ' + JSON.stringify(r.h.slice(-3).map((q) => q.h)));
    await p.screenshot({ path: O + '3-vurus.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-sh="ayar"]'); await p.waitForTimeout(600);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log(bilgi.join(' · ') + ' · karışık hedef: balon, elma, canavar, dönen');
  } finally {
    try { if (yedek) await p.evaluate((y) => { const Y = JSON.parse(y); _kmListe = Y.l; kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); if (Y.odl == null) localStorage.removeItem('dag_km_sh_odul'); else localStorage.setItem('dag_km_sh_odul', Y.odl); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
