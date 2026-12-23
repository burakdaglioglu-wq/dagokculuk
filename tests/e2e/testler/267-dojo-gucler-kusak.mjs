// 🥋 v629 Gölge Dojo: seçilen karakter gölgeyi değiştirir, her gölgenin kendi X gücü var, biten maç kuşak verir, yüze dokununca sıra geçer, geri al kuşağı da döndürür.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
const AD = ['ŞEKER BİR', 'DENİZ KAYA', 'EFE ÜÇ', 'ERTAN DÖRT', 'EZGİ BEŞ', 'SELİN ALTI', 'ÇINAR YEDİ', 'DENİZ KURT'];
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null; const O = 'tests/e2e/_cikti/267-';
  const temiz = () => p.evaluate(() => Object.keys(localStorage).filter((k) => /^dag_km_(dojo_|dj_|kalici$)/.test(k)).forEach((k) => localStorage.removeItem(k)));
  const bitsin = () => p.waitForFunction(() => !_djIc.durum().kilit, null, { timeout: 25000 });
  const at = (j, l) => p.evaluate(([j, l]) => { djSeri(_kmOyunRosterCache[j], j, l, () => { }); }, [j, l]);
  try {
    await uygulamaAc(p); await p.evaluate(() => { window.kyDepoSenkron = () => Promise.resolve(); }); await karisikSinifArac(p, 'oyunlar'); await temiz(); // kuşaklar sunucuya gitmesin
    y = await p.evaluate(() => ({ l: JSON.stringify(_kmListe), h: Object.keys(localStorage).filter((k) => /^dag_km_oyun_hayvan/.test(k)).map((k) => [k, localStorage.getItem(k)]) }));
    await p.evaluate((AD) => { AD.forEach((a) => { turnuvaDB.kucukler[a] = { seriler: [], cinsiyet: 'E' }; }); _kmListe = AD.map((ad) => ({ g: 'kucukler', ad })); localStorage.setItem('dag_km_kural_dojo', bugunISO()); localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 4, boy: 'kisa' })); kmOyunListeDegisti(); kmOyunTemaSec('dojo'); }, AD);
    await p.waitForFunction(() => !!(window._djIc && _djIc.durum().d && _djIc.durum().d.n === 8), null, { timeout: 30000, polling: 300 });
    // karakter → gölge
    const g = await p.evaluate(() => { const t = (i) => { const s = _kmOyunRosterCache[i]; return _djIc.durum().d.kim.find((k) => k[0] === s.g + '|' + s.ad)[3]; }, r = []; [[0, 41], [1, 1], [2, 25], [3, 9], [4, 2], [5, 4], [6, 18], [7, 85]].forEach((x) => { kmOyunKarakterSec(x[0], x[1]); }); djGuncelle(); for (let i = 0; i < 8; i++) r.push(t(i)); return r.join(); });
    esit(g, 'ninja,kaplumbaga,timsah,penguen,kurbaga,kopek,tilki,kedi', 'karakter gölgeyi belirler'); esit(await p.locator('.dj-yz button').count(), 8, '8 yüz');
    await p.waitForTimeout(900); await p.screenshot({ path: O + '1-golgeler.png' });
    // yüze dokununca sıra geçer
    const k1 = await p.evaluate(() => { const s = _kmOyunRosterCache[5]; return s.g + '|' + s.ad; }); await p.locator('.dj-yz button[data-k="' + k1 + '"]').click(); esit(await p.evaluate(() => _kmOyunAktifIndex), 5, 'yüze dokununca sıra geçti'); dogrula(await p.locator('.dj-yz button[data-k="' + k1 + '"].at').count(), 'atan halkası');
    // her gölgenin X gücü: 1-1'de, tepe anının görüntüsü
    await p.evaluate(() => { localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 1, boy: 'uzun' })); _kmListe = _kmListe.slice(0, 2); kmOyunListeDegisti(); }); await temiz();
    const turler = await p.evaluate(() => Object.keys(_djIc.OZEL)); esit(turler.length, 17, '17 güç');
    for (const t of turler) {
      await p.evaluate((t) => { Object.keys(localStorage).filter((k) => /^dag_km_(dojo_|dj_kusak|kalici$)/.test(k)).forEach((k) => localStorage.removeItem(k)); const s = _kmOyunRosterCache[0], r = _kmOyunRosterCache[1], el = 'dag_km_oyun_hayvan_elle_' + (_kmAktifKonum || 'varsayilan'); localStorage.removeItem(el); localStorage.setItem('dag_km_dj_hayvan', JSON.stringify({ [s.g + '|' + s.ad]: t, [r.g + '|' + r.ad]: t === 'panda' ? 'ayi' : 'panda' })); document.getElementById('dj-band').classList.remove('ac'); kmOyunSporcuSec(0); djGuncelle(); }, t);
      await at(0, ['X']); await p.waitForFunction(() => (document.querySelector('#dj-band.ac') || {}).textContent, null, { timeout: 5000 }); const b = await p.textContent('#dj-band'); dogrula(b.includes(await p.evaluate((t) => _djIc.OZEL[t].ad, t)), t + ' adı: ' + b);
      await p.waitForTimeout(950); await p.screenshot({ path: O + 'x-' + t + '.png', clip: { x: 0, y: 130, width: 1366, height: 638 } }); await bitsin();
    }
    esit(await p.evaluate(() => { const m = _djIc.gun().mac[0]; return Math.max(m.hasar[0], m.hasar[1]); }), 12, 'güç her gölgede 12');
    // kuşak: 1 maç → kazanan sarı (2 puan), diğeri 1; geri al ikisini de siler
    await temiz(); await p.evaluate(() => { localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 1, boy: 'kisa' })); djGuncelle(); }); const once = await p.evaluate(() => JSON.stringify(djAnlik()));
    await at(0, ['X', 'X', 'X']); await bitsin(); await at(1, ['5', '5', '5']); await bitsin(); await p.waitForTimeout(600);
    const ku = await p.evaluate(() => [0, 1].map((i) => { const s = _kmOyunRosterCache[i]; return _djIc.kusakOf(s.g + '|' + s.ad)[0]; }).join()); esit(ku, 'Sarı,Beyaz', 'kuşak'); dogrula(/sarı kuşak/.test(await p.textContent('#dj-son')), 'kuşak yazısı'); await p.screenshot({ path: O + '2-kusak.png' });
    await p.evaluate((a) => djGeriYukle(JSON.parse(a)), once); esit(await p.evaluate(() => { const s = _kmOyunRosterCache[0]; return _djIc.kusakOf(s.g + '|' + s.ad)[0]; }), 'Beyaz', 'geri al kuşağı da döndürür');
    esit(await p.evaluate(() => [0, 1, 2, 5, 9, 14, 20, 27, 99].map(_djIc.kusakNo).join('')), '001234566', 'kuşak basamakları');
    // telefon, 4-4
    await p.evaluate((AD) => { localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 4, boy: 'orta' })); Object.keys(localStorage).filter((k) => /^dag_km_dojo_/.test(k)).forEach((k) => localStorage.removeItem(k)); _kmListe = AD.map((ad) => ({ g: 'kucukler', ad })); kmOyunListeDegisti(); }, AD);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px taşma yok'); await at(0, ['X']); await p.waitForTimeout(1500); await p.screenshot({ path: O + '3-tel.png' });
    const h = hatalar.filter((x) => !/favicon|quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(x)); esit(h.length, 0, 'sayfa hatası: ' + h.join(' | ')); log('karakter→gölge · 17 özel güç · yüzler · kuşak + geri al · telefon');
  } finally { try { await temiz(); await p.evaluate(([y, AD]) => { AD.forEach((a) => delete turnuvaDB.kucukler[a]); if (y) { Object.keys(localStorage).filter((k) => /^dag_km_oyun_hayvan/.test(k)).forEach((k) => localStorage.removeItem(k)); y.h.forEach((x) => localStorage.setItem(x[0], x[1])); _kmListe = JSON.parse(y.l); kmOyunListeDegisti(); } }, [y, AD]); } catch (e) {} await ctx.close(); }
}
