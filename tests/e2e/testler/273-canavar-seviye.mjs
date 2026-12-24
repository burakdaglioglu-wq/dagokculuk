// 🐉 Canavar v633: antrenörün seçtiği 5 seviye (güç + saldırı sıklığı, yarım kalan dev aynı oranda uyarlanır, kalıcı) ve sahnedeki çocuğa dokununca sıra ona geçer.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/273-'; let yedek = null;
  const temiz = () => p.evaluate(() => { const k = _kmAktifKonum || 'varsayilan'; ['dag_km_canavarlar_' + k, 'dag_km_cnilerleme_' + k, 'dag_km_cn_seviye_' + k].forEach((a) => localStorage.removeItem(a)); if (window.kmKalici) kmKalici.yaz('cnseviye', { [k]: { v: 3 } }); });
  const sec = async (v) => { await p.locator('[data-cn="devler"]').click(); await p.locator(`[data-cn="sevsec"][data-i="${v}"]`).click(); await p.waitForTimeout(250); };
  const dokun = async (n) => { const h = await p.evaluate((n) => { const s = _cnIc.yerler()[n], r = document.querySelector('.cn-sahne').getBoundingClientRect(); return { key: s.key, x: r.left + s.x, y: r.top + s.y, ust: document.elementFromPoint(r.left + s.x, r.top + s.y)?.tagName }; }, n); esit(h.ust, 'CANVAS', 'çocuğun üstü açık'); await p.mouse.click(h.x, h.y); await p.waitForTimeout(250); return h.key; };
  const aktif = () => p.evaluate(() => { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; return s.g + '|' + s.ad; });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => { localStorage.setItem('dag_km_kural_canavarlar', bugunISO()); const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 5); kmOyunListeDegisti && kmOyunListeDegisti(); });
    await p.evaluate(() => kmOyunTemaSec('canavarlar')); await p.waitForFunction(() => !!(window._cnIc && _cnIc.durum().d && _cnIc.durum().d.cagri > 5), null, { timeout: 40000, polling: 300 }); await temiz(); await p.evaluate(() => cnGuncelle()); await p.waitForTimeout(1500);
    // seviye
    const n = await p.evaluate(() => _cnIc.gun().max); esit(await p.evaluate(() => _cnIc.seviye()), 3, 'başlangıç Normal');
    await p.locator('[data-cn="devler"]').click(); esit(await p.locator('[data-cn="sevsec"]').count(), 5, 'beş seviye'); await p.waitForTimeout(300); await p.screenshot({ path: O + '1-seviye.png' }); await p.locator('.cn-pen [data-cn="kapat"]').click();
    await p.evaluate(() => { const st = _cnIc.gun(); st.can = Math.round(st.max / 2); localStorage.setItem('dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); cnGuncelle(); });
    const ol = []; for (const v of [1, 2, 4, 5]) { await sec(v); ol.push(await p.evaluate(() => { const s = _cnIc.gun(); return { max: s.max, oran: s.can / s.max, sal: _cnIc.saldiriSay(12), yazi: document.querySelector('[data-cn="devler"]').textContent }; })); }
    dogrula(ol[0].max < ol[1].max && ol[1].max < n && n < ol[2].max && ol[2].max < ol[3].max, 'güç seviyeyle artar: ' + ol.map((x) => x.max).join('/')); ol.forEach((x) => dogrula(Math.abs(x.oran - .5) < .04, 'yarım kalan dev yarım kalır: ' + x.oran)); esit(ol.map((x) => x.sal).join(), '11,9,5,3', 'zor seviyede dev daha sık saldırır'); dogrula(/Seviye 5/.test(ol[3].yazi), 'seviye düğmede yazar');
    await p.evaluate(() => { _cnIc.yeniOyun(['a|b']); cnSahneKur(); }); await p.waitForFunction(() => _cnIc.durum().d && _cnIc.durum().d.cagri > 5, null, { timeout: 40000 }); esit(await p.evaluate(() => _cnIc.seviye()), 5, 'seviye kalıcı'); await p.waitForTimeout(1500);
    // çocuğa dokununca sıra
    const dn = await p.evaluate(() => _cnIc.yerler().length); for (let j = 0; j < dn; j++) esit(await dokun(j), await aktif(), 'dokunulan çocuk sırada: ' + j); await p.screenshot({ path: O + '2-dokun.png' });
    // gökyüzüne dokunmak sırayı değiştirmez, atış sürerken değişmez
    const a = await aktif(); await p.evaluate(() => { const c = document.querySelector('.cn-tuval') || document.querySelector('.cn-sahne canvas'), r = c.getBoundingClientRect(); c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: r.left + 60, clientY: r.top + 120 })); }); esit(await aktif(), a, 'boş yere dokunmak sırayı değiştirmez');
    await p.evaluate(() => { const i = _kmOyunAktifIndex; cnSeri(_kmOyunRosterCache[i], i, ['7', '7', '7'], () => { }); }); await dokun(0); esit(await aktif(), a, 'atış oynanırken sıra değişmez'); await p.evaluate(() => _cnIc.gec()); await p.waitForFunction(() => !_cnIc.durum().kilit, null, { timeout: 30000 });
    // telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2200); esit(await dokun(1), await aktif(), 'telefonda dokunma'); await p.screenshot({ path: O + '3-telefon.png' }); await p.locator('[data-cn="devler"]').click(); await p.waitForTimeout(300); await p.screenshot({ path: O + '4-telefon-seviye.png' }); dogrula(await p.evaluate(() => { const r = document.querySelector('.cn-pen>div').getBoundingClientRect(); return document.documentElement.scrollWidth <= 392 && [...document.querySelectorAll('[data-cn="sevsec"]')].every((b) => { const q = b.getBoundingClientRect(); return q.right <= r.right && b.scrollWidth <= b.clientWidth + 1; }); }), '390 px taşma yok');
    esit(hatalar.filter((h) => !/favicon|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('5 seviye · oran korunur · kalıcı · dokununca sıra · kilitliyken değişmez · 390 px');
  } finally {
    try { await temiz(); if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); }, yedek); await p.waitForTimeout(1800); } catch (e) {}
    await ctx.close();
  }
}
