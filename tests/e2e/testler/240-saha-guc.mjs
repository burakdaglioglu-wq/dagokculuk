// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v592: ⚡ güçler (son ok ×3 / ×2, ilk ok ×2, sürpriz ok, X ×3, sarıya +5, kalkan, ateş serisi, son seri ×2).
// Kontroller: güç penceresi (9 güç, son ok ×2 / ×3 birbirini kapatır), üst şeritte ⚡ kutusu, bireysel puan yarışında güçlü toplam + sıralama,
// yarış başlayınca güçler donar, boş kutuda ikon, güçlü ok büyük puanı, son seri ×2 bandı, çekilişte tek güç, saha oyununda güçlü hedef, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/240-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor', 'dag_km_sh_gorunum'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 2, tip: 'puan', hava: 'gunes', ruz: 0 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1200);
    const kim = await p.evaluate(() => _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]).map((x) => x.g + '|' + x.ad));
    esit(kim.length, 3, '3 sporcu');
    esit(await p.locator('.sh-gc').count(), 0, 'güç yokken ⚡ kutusu yok');
    // ⚡ güç penceresi: ⚙ Saha › ⚡ Güçler
    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gucler"]'); await p.waitForSelector('#sh-pen .sh-gcl');
    esit(await p.locator('#sh-pen .sh-gcl button').count(), 9, '9 güç');
    await p.click('#sh-pen [data-sh="gc"][data-v="son2"]'); await p.click('#sh-pen [data-sh="gc"][data-v="son3"]');
    esit(await p.evaluate(() => _shIc.ayar().gc.join()), 'son3', 'son ok ×2 / ×3 birbirini kapatır');
    await p.click('#sh-pen [data-sh="gc"][data-v="final"]');
    esit(await p.locator('#sh-pen [data-sh="gc"][aria-pressed="true"]').count(), 2, '2 güç seçili');
    await p.screenshot({ path: O + '1-guc-penceresi.png' }); await p.click('#sh-pen [data-sh="kapat"]');
    dogrula(/Son ok ×3/.test(await p.locator('.sh-gc').textContent()), '⚡ kutusu: ' + await p.locator('.sh-gc').textContent());
    await p.evaluate(() => { window.__bant = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'sh-bant') window.__bant.push(n.textContent); }))).observe(document.querySelector('.sh-sahne'), { childList: true }); });
    const seri = (oklar, k, hiz) => p.evaluate(async ([oklar, k, hiz]) => {
      const i = _kmOyunRosterCache.findIndex((x) => x.g + '|' + x.ad === k); _kmOyunAktifIndex = i; _shIc.hizSec(hiz || 4); window.__puan = []; window.__kutu = [];
      const ob = new MutationObserver(() => { const y = document.getElementById('sh-puan'); if (y && y.textContent) window.__puan.push(y.textContent); }); ob.observe(document.getElementById('sh-puan'), { childList: true, subtree: true });
      const ob2 = new MutationObserver(() => { window.__kutu.push(document.getElementById('sh-simdi').innerHTML); }); ob2.observe(document.getElementById('sh-simdi'), { childList: true, subtree: true });
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let q = 0, bos = 0; q < 700 && bos < 4; q++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_shIc.durum().kilit) bos++; else bos = 0; }
      ob.disconnect(); ob2.disconnect(); const st = _shIc.gun();
      return { top: Object.fromEntries(Object.keys(st.seri).map((x) => [x, _shIc.toplamOf(st, x)])), gc: st.gc, bant: (window.__bant || []).slice(), puan: window.__puan.slice(), kutu: window.__kutu.slice(), bitti: st.bitti };
    }, [oklar, k, hiz]);
    // ilk seri normal hızda: kutucuklarda 🔥, son ok 21 (7 ×3)
    let cek = true; const ara = (async () => { for (let n = 0; n < 8 && cek; n++) { await p.waitForTimeout(450); if (cek) await p.screenshot({ path: O + '2-atis-' + n + '.png' }); } })();
    let r = await seri(['9', '8', '7'], kim[0], 1); cek = false; await ara;
    esit(r.top[kim[0]], 38, 'son ok ×3: 9 + 8 + 21');
    dogrula(r.kutu.some((h) => /class="g">🔥/.test(h)), 'boş kutuda 🔥');
    dogrula(r.puan.some((t) => /^21/.test(t) && /×3/.test(t)), 'büyük puan 21 · 7 ×3: ' + r.puan.join('|'));
    dogrula(/⚡ 🔥 SON OK ×3/.test(r.bant.join('|')), 'güç bandı: ' + r.bant.join('|'));
    esit(JSON.stringify(r.gc.l), '["son3","final"]', 'yarış başlayınca güçler dondu');
    // yarış sürerken güç değişse de bu yarış etkilenmez
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('dag_km_sh_ayar')); a.gc = ['ilk2']; localStorage.setItem('dag_km_sh_ayar', JSON.stringify(a)); shGuncelle(); });
    r = await seri(['X', 'X', 'X'], kim[1]); esit(r.top[kim[1]], 50, 'X X X: 10 + 10 + 30 (donmuş güç)');
    r = await seri(['5', '5', '5'], kim[2]); esit(r.top[kim[2]], 25, '5 5 15');
    // son seri ×2
    r = await seri(['5', '5', '5'], kim[0]); esit(r.top[kim[0]], 38 + 50, 'son seri ×2: (5 + 5 + 15) × 2');
    dogrula(/🏁 SON SERİ ×2 · 50/.test(r.bant.join('|')), 'son seri bandı: ' + r.bant.join('|'));
    r = await seri(['M', 'M', 'M'], kim[1]); r = await seri(['1', '1', '1'], kim[2]); esit(r.bitti, true, 'yarış bitti');
    await p.waitForSelector('#sh-son'); { const h3 = await p.locator('#sh-son h3').textContent(), ilk = await p.evaluate((k) => kmOyunIlkAd(k.split('|')[1]), kim[0]); dogrula(h3.indexOf(ilk) >= 0, 'güçlü toplamla birinci: ' + h3 + ' / ' + ilk + ' / ' + JSON.stringify(r.top)); }
    esit(await p.evaluate((k) => { const R = _shIc.rekor(); return Object.values((R.k || {})[k] || {})[0]; }, kim[1]), 30, 'rekor güçsüz puan (X X X = 30)');
    await p.screenshot({ path: O + '3-sonuc.png' });
    // çekiliş: ⚡ kutusunda tek güç
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('dag_km_sh_ayar')); Object.assign(a, { gc: ['son3', 'ilk2', 'sari'], gcM: 'kura' }); localStorage.setItem('dag_km_sh_ayar', JSON.stringify(a)); _shIc.yarisSifirla(); _kmOyunAktifIndex = 0; shGuncelle(); });
    esit(await p.locator('.sh-gc i').count(), 1, 'çekilişte sıradakine tek güç'); dogrula(/çekiliş/.test(await p.locator('.sh-gc small').textContent()), 'çekiliş yazısı');
    r = await seri(['9', '9', '9'], kim[0]); dogrula(/⚡ GÜÇ: /.test(r.bant.join('|')), 'çekiliş bandı: ' + r.bant.join('|')); dogrula(r.top[kim[0]] > 27, 'çekilen güç puanı büyüttü: ' + r.top[kim[0]]);
    // 🎲 saha oyunu: hedef sayıda güç sayılır
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('dag_km_sh_ayar')); Object.assign(a, { tip: 'oyun', oy: 'hedef', oyTk: 1, tur: 1, oyH: { hedef: 500 }, gc: ['son3'], gcM: 'hep' }); localStorage.setItem('dag_km_sh_ayar', JSON.stringify(a)); _shIc.yarisSifirla(); shGuncelle(); });
    await p.click('[data-sh="oyun"]'); await p.waitForSelector('#sh-pen [data-sh="gucler"]'); dogrula(/🔥/.test(await p.locator('#sh-pen [data-sh="gucler"]').textContent()), 'oyun penceresinde ⚡ Güçler (🔥)'); await p.click('#sh-pen [data-sh="kapat"]');
    r = await p.evaluate(() => 0); const so = await seri(['9', '8', '7'], kim[0]);
    esit(await p.evaluate(() => { const O = _shIc.oyunAl(_shIc.gun()); return _shIc.oyD(O).takimlar[0].top; }), 38, 'oyunda son ok ×3');
    dogrula(so.puan.some((t) => /^21/.test(t)), 'oyunda büyük puan 21');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gucler"]'); await p.waitForTimeout(500); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('güç penceresi, son ok ×3, donma, son seri ×2, rekor güçsüz, çekiliş, oyunda güç, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor', 'dag_km_sh_gorunum'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
