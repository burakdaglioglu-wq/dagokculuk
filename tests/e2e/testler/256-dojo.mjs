// 🥋 Gölge Dojo (v610): her ok bir hamle. Kontroller: eşleştirme (1-1…4-4, tek sayı, tek çocuk), kurallar (kombo, enerji, eksik taraf çarpanı,
// adil bitiş), tuval oynar, ekran sporcunun karşılaşmasına geçer, Geç, eşleşme paneli (yer değiştir, hayvan), geri al, 390 px, kare süresi.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/256-'; let yedek = null;
  const temiz = () => p.evaluate(() => ['dag_km_dojo_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_dj_ayar', 'dag_km_dj_hiz', 'dag_km_dj_hayvan'].forEach((a) => localStorage.removeItem(a)));
  const sinif = (n) => p.evaluate((n) => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, n); kmOyunListeDegisti && kmOyunListeDegisti(); }, n);
  const ser = (j, l, bekle) => p.evaluate(async ([j, l, bekle]) => { const s = _kmOyunRosterCache[j]; let b = false; djSeri(s, j, l, () => { b = true; }); if (!bekle) return true; for (let i = 0; i < 250 && !b; i++) await new Promise((r) => setTimeout(r, 100)); return b; }, [j, l, bekle]);
  const gec = async (j, l) => { await ser(j, l, false); await p.waitForTimeout(60); await p.evaluate(() => _djIc.gec()); await p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 9000 }); };
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); yedek = await p.evaluate(() => JSON.stringify(_kmListe)); await temiz();
    await p.evaluate(() => localStorage.setItem('dag_km_kural_dojo', bugunISO())); await sinif(4); await p.evaluate(() => kmOyunTemaSec('dojo'));
    await p.waitForFunction(() => !!(window._djIc && _djIc.durum().d && _djIc.durum().d.n), null, { timeout: 30000, polling: 300 }); await p.waitForTimeout(1200);
    // eşleştirme + kurallar (saf)
    const k = await p.evaluate(() => {
      const I = _djIc, ab = (n) => Array.from({ length: n }, (_, i) => 'g|' + i), boy = (n, t) => I.bolustur(ab(n), t).map((m) => m[0].length + '-' + m[1].length).join(' ');
      const st = { bir: 60, kisi: 2, galibiyet: {}, mac: [I.yeniMac([['a|1', 'a|2'], ['b|1']])] }, r1 = I.seriUygula(st, 'b|1', ['10', 'X', '5']), h = st.mac[0].hasar.slice();
      const s2 = { bir: 20, kisi: 1, galibiyet: {}, mac: [I.yeniMac([['a|1'], ['b|1']])] }; const e1 = I.seriUygula(s2, 'a|1', ['X', 'X', 'M']), e2 = I.seriUygula(s2, 'b|1', ['X', 'X', 'X']);
      const s3 = { bir: 200, kisi: 1, galibiyet: {}, mac: [I.yeniMac([['a|1'], ['b|1']])] }; for (let i = 0; i < 2; i++) { I.seriUygula(s3, 'a|1', ['X', '10', '10']); } const e3 = I.seriUygula(s3, 'a|1', ['5', '5', 'M']);
      const s4 = { bir: 60, kisi: 1, galibiyet: {}, mac: [I.yeniMac([['a|1'], [I.BOT]])] }, e4 = I.seriUygula(s4, 'a|1', ['7', '7', '7']);
      const s5 = { bir: 60, kisi: 1, galibiyet: {}, mac: [I.yeniMac([['a|1'], ['b|1']])] }; I.seriUygula(s5, 'a|1', ['5']); I.uyarla(s5, ['a|1', 'b|1', 'c|1']); const j1 = JSON.stringify(s5.mac.map((m) => m.t)); I.uyarla(s5, ['a|1', 'c|1']); const j2 = JSON.stringify(s5.mac.map((m) => m.t));
      return { b: [boy(2, 1), boy(5, 1), boy(8, 4), boy(10, 4), boy(3, 1), boy(7, 2), boy(12, 3)], h, vur: r1.ev.map((e) => e.d).join(), e1: e1.bitti, e2: [e2.bitti, e2.kazanan], e3: e3.ev.map((e) => e.h).join(), e4: [e4.ev.length, e4.ev.filter((e) => e.key === I.BOT).length], j1, j2, tek: JSON.stringify(I.bolustur(['g|1'], 1)) };
    });
    esit(k.b.join(' / '), '1-1 / 2-1 1-1 / 4-4 / 3-2 3-2 / 2-1 / 2-2 2-1 / 3-3 3-3', 'eşleştirme'); esit(k.tek, '[[["g|1"],["bot|Usta Baykuş"]]]', 'tek çocuk ustayla');
    esit(k.vur, '20,24,10,6', '1 kişi 2 kişiye karşı ×2 (kombo dahil)'); esit(k.h[0], 60, 'hasar yazıldı');
    esit(k.e1, false, 'güç bitse de rakip atmadan bitmez'); esit(k.e2.join(), 'true,1', 'eşit turda az hasar alan kazanır'); esit(k.e3, 'yumruk,yumruk,kay,birlik', 'enerji dolunca birlikte güç'); esit(k.e4.join(), '7,3', 'usta karşılık verir');
    dogrula(/c\|1/.test(k.j1), 'sonradan gelen eklendi ' + k.j1); esit(k.j2, '[[["a|1"],["c|1"]]]', 'giden çıkınca maç sürer');
    // sahne: 4 çocuk 1-1 → 2 karşılaşma
    let d = await p.evaluate(() => _djIc.durum()); esit(d.d.n, 2, '1-1 sahnede 2 gölge'); esit(await p.locator('.dj-m').count(), 2, '2 karşılaşma kartı'); await p.screenshot({ path: O + '1-acilis.png' });
    const once = await p.evaluate(() => JSON.stringify(djAnlik())); await ser(0, ['10', 'X', '9'], false);
    for (let n = 0; n < 9; n++) { await p.waitForTimeout(620); await p.screenshot({ path: O + '2-seri-' + n + '.png' }); }
    await p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 20000 });
    const g0 = await p.evaluate(() => { const s = _kmOyunRosterCache[0], st = _djIc.gun(), y = _djIc.yeri(st, s.g + '|' + s.ad); return { h: st.mac[y.i].hasar[1 - y.t], bar: document.querySelectorAll('.dj-cu em')[1 - y.t].textContent }; }); esit(g0.h, 34, '10 + 12 + 9 + kombo 3'); esit(g0.bar, '26 güç', 'güç çubuğu');
    // geri al
    await p.evaluate((a) => djGeriYukle(JSON.parse(a)), once); esit(await p.evaluate(() => _djIc.gun().mac[0].hasar.join()), '0,0', 'geri al');
    // sporcu değişince ekran onun karşılaşmasına geçer
    const ac = await p.evaluate(() => { const r = []; for (let j = 0; j < 2; j++) { kmOyunSporcuSec(j); djGuncelle(); const s = _kmOyunRosterCache[j], y = _djIc.yeri(_djIc.gun(), s.g + '|' + s.ad); r.push(_djIc.durum().acik === y.i); } return r.join(); }); esit(ac, 'true,true', 'ekran sporcunun karşılaşmasında');
    // Geç + bitiş
    for (let t = 0; t < 2; t++) for (let j = 0; j < 4; j++) await gec(j, j % 2 ? ['X', 'X', '10'] : ['X', 'X', 'X']);
    const son = await p.evaluate(() => _djIc.gun().mac.map((m) => m.bitti).join()); esit(son, 'true,true', 'karşılaşmalar bitti'); await p.waitForTimeout(500); dogrula(await p.locator('#dj-son').isVisible(), 'sonuç'); await p.screenshot({ path: O + '3-son.png' });
    // eşleşme paneli: 4-4, yer değiştir, hayvan
    await sinif(8); await p.locator('[data-dj="es"]').click(); await p.locator('#dj-pen [data-dj="kisi"][data-n="4"]').click(); esit(await p.evaluate(() => _djIc.durum().d.n), 8, '4-4 sahnede 8 gölge');
    const t0 = await p.evaluate(() => JSON.stringify(_djIc.gun().mac[0].t)); await p.locator('#dj-pen [data-dj="sec"]').nth(0).click(); await p.locator('#dj-pen [data-dj="sec"]').nth(5).click(); dogrula(await p.evaluate(() => JSON.stringify(_djIc.gun().mac[0].t)) !== t0, 'yer değişti');
    const hv = await p.locator('#dj-pen [data-dj="hayvan"]').first().textContent(); await p.locator('#dj-pen [data-dj="hayvan"]').first().click(); dogrula(await p.locator('#dj-pen [data-dj="hayvan"]').first().textContent() !== hv, 'hayvan değişti'); await p.screenshot({ path: O + '4-eslesme.png' });
    await p.locator('#dj-pen [data-dj="kapat"]').click(); await p.waitForTimeout(700); await p.screenshot({ path: O + '5-dort.png' });
    await p.evaluate(() => { const st = _djIc.gun(), s = _kmOyunRosterCache[3], y = _djIc.yeri(st, s.g + '|' + s.ad), m = st.mac[y.i]; m.enerji[y.t] = 999; localStorage.setItem('dag_km_dojo_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); });
    await ser(3, ['7', '10', 'M'], false); for (let n = 0; n < 12; n++) { await p.waitForTimeout(620); await p.screenshot({ path: O + '6-takim-' + String(n).padStart(2, '0') + '.png' }); } await p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 20000 });
    const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.waitForTimeout(2500); const ms = await p.evaluate(() => _djIc.durum().d.ms); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); dogrula(ms < 14, '4 kat yavaş işlemcide 8 gölge kare süresi ' + ms + ' ms');
    // telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px taşma yok'); await p.screenshot({ path: O + '7-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('eşleştirme, kombo/enerji/çarpan, adil bitiş, Geç, geri al, eşleşme paneli, 4-4, telefon; 4x yavaş kare ' + ms + ' ms');
  } finally {
    try { await temiz(); if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
