// 🤖 v630 "botlar çok kötü": Düello Arena botu kendi robotuyla çizilir (çocuk okçu değil), Hayali Rakip figürleri yeni, Dojo'da Usta Baykuş her oka karşılık verir,
// Fırtına teknelerinde çocuğun karakteri güvertede ve parçalar kıpırdar.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null; const O = 'tests/e2e/_cikti/268-';
  const sinif = (n) => p.evaluate((n) => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, n); kmOyunListeDegisti && kmOyunListeDegisti(); }, n);
  const ANA = /^dag_km_(dojo_|dj_|fr_|arena|oyun_hayvan|kural_)/;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    y = await p.evaluate((r) => ({ l: JSON.stringify(_kmListe), h: Object.keys(localStorage).filter((k) => new RegExp(r).test(k)).map((k) => [k, localStorage.getItem(k)]) }), ANA.source);
    // figürler açılıyor mu (bozuk SVG sessizce boş kalır)
    const f = await p.evaluate(async () => { const r = []; for (const t of ['caylak', 'dengeli', 'usta', 'ejderha', 'korsan', 'uzayli']) for (const o of [{}, { yay: 1 }, { sv: 5, kizgin: 1 }, { yuz: 1 }]) { const i = new Image(); i.src = kmRakipSrc(t, o); try { await i.decode(); if (i.naturalWidth) r.push(1); } catch (e) { r.push(t); } } return r.filter((x) => x !== 1).join() + '|' + r.length; }); esit(f, '|24', 'bütün figürler çizildi');
    // ⚔️ arena
    await sinif(3); await p.evaluate(() => { kmOyunTemaSec('arena'); }); await p.waitForTimeout(1500);
    for (const [z, t] of [['rookie', 'caylak'], ['dengeli', 'dengeli'], ['usta', 'usta']]) {
      const r = await p.evaluate(([z, t]) => { const h = kmOyunArenaOkcuSVG(kmOyunArenaTarafBilgi('bot:' + z), 100, 'x', false, 'a', 1, 0, 0); return [h.includes(kmRakipSrc(t, { yay: 1 })), /okcu-karakterler/.test(h), kmOyunAvatarHTML(kmOyunArenaTarafBilgi('bot:' + z)).includes('data:image/svg')]; }, [z, t]); esit(r.join(), 'true,false,true', z + ' robotu');
    }
    await p.evaluate(() => { _kmOyunArenaMaclar = []; _kmOyunArenaEslesmeler = [{ a: 0, b: 'bot:usta' }, { a: 1, b: 'bot:rookie' }]; kmOyunArenaTuruBaslat(); }); await p.waitForTimeout(1200); await p.screenshot({ path: O + '1-arena.png' });
    // 🥋 dojo: tek çocuk
    await p.evaluate(() => { Object.keys(localStorage).filter((k) => /^dag_km_(dojo_|dj_)/.test(k)).forEach((k) => localStorage.removeItem(k)); ['dojo', 'firtina'].forEach((t) => localStorage.setItem('dag_km_kural_' + t, bugunISO())); localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 1, boy: 'orta' })); }); await sinif(1); await p.evaluate(() => kmOyunTemaSec('dojo'));
    await p.waitForFunction(() => !!(window._djIc && _djIc.durum().d && _djIc.durum().d.n === 2), null, { timeout: 30000, polling: 300 }); await p.waitForTimeout(1500); await p.screenshot({ path: O + '2-usta.png' });
    const d = await p.evaluate(() => { const I = _djIc, ol = (o) => { const st = { bir: 60, kisi: 1, galibiyet: {}, mac: [I.yeniMac([['a|1'], [I.BOT]])] }, l = []; let n = 0; while (!st.mac[0].bitti && n++ < 30) l.push(I.seriUygula(st, 'a|1', o)); return { k: st.mac[0].kazanan, n, s: l[0].ev.map((e) => (e.key === I.BOT ? 'u' : 'c')).join('') }; }; const r = Array.from({ length: 200 }, () => ol(['7', '8', '6'])); return { s: r[0].s, c: r.filter((x) => x.k === 0).length, tur: Math.max(...r.map((x) => x.n)) }; });
    esit(d.s, 'cucucuc', 'her oka hemen karşılık'); dogrula(d.c > 100 && d.c < 200, 'çocuk çoğunlukla yener ama hep değil: ' + d.c + '/200'); dogrula(d.tur < 30, 'maç biter');
    await p.evaluate(() => { djSeri(_kmOyunRosterCache[0], 0, ['9', 'X', '7'], () => { }); }); for (let i = 0; i < 6; i++) { await p.waitForTimeout(900); await p.screenshot({ path: O + '2-usta-' + i + '.png' }); } await p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 30000 });
    // ⛵ fırtına: kaptanlar
    await sinif(5); await p.evaluate(() => { const k = ['ejder', 'korsan', 'ahtapot', 'balina', 'kopek'], m = {}; _kmListe.forEach((s, i) => { m[s.g + '|' + s.ad] = { t: k[i] }; }); localStorage.setItem('dag_km_fr_tekne', JSON.stringify(m)); localStorage.setItem('dag_km_fr_hiz', '1'); Object.keys(localStorage).filter((x) => x === 'dag_km_fr_' + (_kmAktifKonum || 'varsayilan')).forEach((x) => localStorage.removeItem(x)); kmOyunTemaSec('firtina'); });
    await p.waitForFunction(() => !!(window._frIc && _frIc.durum().d && _frIc.durum().d.n === 5), null, { timeout: 40000, polling: 300 }); await p.evaluate(() => { const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'); if (d) { d.style.left = 'auto'; d.style.right = '12px'; d.style.top = 'auto'; d.style.bottom = '12px'; } });
    await p.waitForFunction(() => _frIc.durum().d.kaptan === 5, null, { timeout: 15000, polling: 300 }); await p.waitForTimeout(2500); await p.screenshot({ path: O + '3-firtina.png' });
    for (let j = 0; j < 3; j++) { await p.evaluate((j) => { window.__fb = 0; kmOyunSporcuSec(j); frSeri(_kmOyunRosterCache[j], j, ['X', '9', '8'], () => { window.__fb = 1; }); }, j); await p.waitForTimeout(1500); await p.screenshot({ path: O + '4-seri-' + j + 'a.png' }); await p.waitForTimeout(2200); await p.screenshot({ path: O + '4-seri-' + j + 'b.png' }); await p.waitForFunction(() => window.__fb, null, { timeout: 40000 }); }
    const h = hatalar.filter((x) => !/favicon|quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(x)); esit(h.length, 0, 'sayfa hatası: ' + h.join(' | ')); log('24 figür · arena robotları · usta ' + d.c + '/200 · 5 kaptan');
  } finally { try { await p.evaluate(([y, r]) => { Object.keys(localStorage).filter((k) => new RegExp(r).test(k)).forEach((k) => localStorage.removeItem(k)); if (y) { y.h.forEach((x) => localStorage.setItem(x[0], x[1])); _kmListe = JSON.parse(y.l); kmOyunListeDegisti(); } }, [y, ANA.source]); } catch (e) {} await ctx.close(); }
}
