// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v589: eleme (1'e 1, olimpik set), hava / rüzgâr, kişisel + kulüp rekoru.
// Kontroller: set puanı (2 / 1–1 / 6'ya ilk), 5–5 altın ok (X > 10), set ancak iki taraf atınca kapanır, önde atan bekler (sayılmaz),
// rakip otomatik sıraya gelir, tur → final + bronz, "gelmedi", kürsü + sonuç kartı, geri al (eleme + rekor), rekor bantları,
// sert rüzgârda ok yine girilen halkada, gece / yağmur sahnesi, 390 px, çizim sayısı.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/237-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    // saf kurallar
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-saha.js?v=10'); const I = _shIc, M = (sa, sb, x) => Object.assign({ a: 'A', b: 'B', sa, sb }, x || {}), y = ['9', '9', '9'], d = ['1', '1', '1'], e = ['5', '5', '5'];
      const r = [I.macDurum(M([y, d, y], [d, y, y])), I.macDurum(M([y, d, y, d, e, ['X']], [d, y, d, y, e, ['10']])), I.macDurum(M([y, d, y, d, e, ['9']], [d, y, d, y, e, ['9']])), I.macDurum(M([y, y, y], [d, d, d]))];
      const E = { kisi: ['1', '2', '3', '4', '5', '6'], tur: I.elemeKur(['1', '2', '3', '4', '5', '6']) };
      return { s: r.map((x) => x.pa + '-' + x.pb + ':' + (x.kaz || '') + (x.so ? 'so' : '')).join(' '), t: I.tohumSira(8).join(), e: E.tur[0].map((m) => m.a + 'v' + m.b).join(' ') }; });
    esit(saf.s, '3-3: 6-5:Aso 5-5:so 6-0:A', 'set puanı + altın ok'); esit(saf.t, '1,8,4,5,2,7,3,6', 'tohum sırası'); esit(saf.e, '1vnull 4v5 2vnull 3v6', '6 kişi: 1 ve 2 bay');

    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_kural_saha', 'dag_km_sh_hiz', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'eleme', hava: 'gece', ruz: 2 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 4); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(2000);
    const d0 = await p.evaluate(() => ({ d: _shIc.durum().d, tablo: document.querySelectorAll('#sh-tablo .sh-m').length, dug: !!document.querySelector('[data-sh="tablo"]'), bitir: !!document.querySelector('[data-sh="bitir"]'), E: _shIc.elemeAl(_shIc.gun()) }));
    esit([d0.d.hava, d0.d.ruz, d0.d.bayrak > 12].join(), 'gece,2,true', 'gece + sert rüzgâr + bayraklar'); esit(d0.tablo, 2, 'tabloda 2 yarı final'); esit([d0.dug, d0.bitir].join(), 'true,false', 'Tablo düğmesi var, Bitir yok'); esit(d0.E.tohum, 'kura', 'puan yarışı yok → kura');
    dogrula(d0.d.cagri < 140, 'çizim: ' + d0.d.cagri); await p.screenshot({ path: O + '1-gece-eleme.png' });

    // gerçek seri: kısayol
    const seri = (oklar, kim, hiz) => p.evaluate(async ([oklar, kim, hiz]) => {
      const i = _kmOyunRosterCache.findIndex((x) => x.g + '|' + x.ad === kim); _kmOyunAktifIndex = i; _shIc.hizSec(hiz || 4); const s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 600 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_shIc.durum().kilit) bos++; else bos = 0; }
      const R = _kmOyunRosterCache[_kmOyunAktifIndex]; return { kayit: (sp.seriler || []).length - once, E: _shIc.elemeAl(_shIc.gun()), sira: R ? R.g + '|' + R.ad : '', bant: (window.__bant || []).slice(), alt: (document.getElementById('sh-simdi') || {}).textContent || '' };
    }, [oklar, kim, hiz]);
    await p.evaluate(() => { window.__bant = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'sh-bant') window.__bant.push(n.textContent); }))).observe(document.querySelector('.sh-sahne'), { childList: true }); });
    const E0 = d0.E.tur[0], [m1, m2] = E0;
    // yarı final 1: A önde atar, set kapanmaz; A yine atarsa sayılmaz; B atınca set kapanır, sıra otomatik rakibe geçer
    let r = await seri(['X', 'X', '9'], m1.a); esit(r.kayit, 1, 'seri kayda yazıldı'); esit(r.E.tur[0][0].sa.length, 1, 'A seti yazıldı'); esit(r.sira, m1.b, 'sıra otomatik rakibe geçti'); dogrula(/29 attı/.test(r.alt), 'alt yazı rakibin setini söyler: ' + r.alt); dogrula(/ELEME BAŞLIYOR/.test(r.bant.join('|')), 'eleme başlıyor bandı');
    r = await seri(['9', '9', '9'], m1.a); esit(r.E.tur[0][0].sa.length, 1, 'önde atan beklerken attığı sayılmaz'); esit(r.kayit, 1, 'ama kayda yazılır');
    r = await seri(['1', '1', '1'], m1.b);
    const durum = () => p.evaluate(() => { const E = _shIc.elemeAl(_shIc.gun()); return E.tur.map((t) => t.map((m) => { const d = _shIc.macDurum(m); return d.pa + '-' + d.pb + (d.kaz ? '!' : ''); }).join(' ')).join(' | '); });
    esit(await durum(), '2-0 0-0', 'yarı final 1: 2–0');
    for (let k = 0; k < 2; k++) { await seri(['X', '10', '9'], m1.a); await seri(['5', '5', '5'], m1.b); }
    esit(await durum(), '6-0! 0-0', 'A 6–0 turu geçti, final yok (öteki maç sürüyor)');
    // yarı final 2: berabere setler + B kazanır
    await seri(['8', '8', '8'], m2.a); await seri(['8', '8', '8'], m2.b); esit(await durum(), '6-0! 1-1', 'berabere set 1–1');
    for (let k = 0; k < 3; k++) { await seri(['5', '5', '5'], m2.a); r = await seri(['9', '9', '9'], m2.b); }
    esit(await durum(), '6-0! 1-7! | 0-0 0-0', 'final + bronz kuruldu');
    dogrula(/TURU GEÇTİ/.test(r.bant.join('|')) && /FİNAL/.test(r.bant.join('|')), 'tur bantları: ' + r.bant.join('|'));
    const E1 = r.E.tur[1]; esit([E1[0].a, E1[0].b, E1[1].bronz, E1[1].a, E1[1].b].join(), [m1.a, m2.b, true, m1.b, m2.a].join(), 'final kazananlar, bronz kaybedenler');
    await p.click('[data-sh="tablo"]'); await p.waitForSelector('#sh-pen .sh-agac'); esit(await p.locator('#sh-pen .sh-mac').count(), 4, 'eşleşme tablosunda 4 maç'); await p.screenshot({ path: O + '2-tablo.png' });
    // bronz: biri gelmedi
    await p.click('#sh-pen [data-sh="ver"][data-m="1"][data-t="b"]'); await p.waitForTimeout(300); await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); }); await p.waitForTimeout(300);
    esit(await durum(), '6-0! 1-7! | 0-0 0-0!', 'bronz: gelmeyen kaybetti'); await p.evaluate(() => { const k = document.querySelector('#sh-pen [data-sh="kapat"]'); if (k) k.click(); });
    // final: 5–5 → altın ok
    const F = [m1.a, m2.b], setler = [[['9', '9', '9'], ['8', '8', '8']], [['8', '8', '8'], ['9', '9', '9']], [['7', '7', '7'], ['7', '7', '7']], [['X', '9', '9'], ['9', '9', '9']], [['6', '6', '6'], ['7', '7', '7']]];
    for (const q of setler) { await seri(q[0], F[0]); r = await seri(q[1], F[1]); }
    esit(await durum(), '6-0! 1-7! | 5-5 0-0!', 'final 5–5'); dogrula(/ALTIN OK/.test(r.bant.join('|')), 'altın ok bandı');
    r = await seri(['X', '1', '1'], F[0]); esit(r.E.tur[1][0].sa[5].join(), 'X', 'altın okta yalnız ilk ok sayılır');
    r = await seri(['10', '10', '10'], F[1]); esit(r.E.bitti, true, 'eleme bitti'); esit(await durum(), '6-0! 1-7! | 6-5! 0-0!', 'X 10\'u geçer');
    await p.waitForSelector('#sh-son'); const son = await p.evaluate(() => ({ kart: document.getElementById('sh-son').textContent, d: _shIc.durum().d, kur: _shIc.elemeKursu(_shIc.elemeAl(_shIc.gun())).map((x) => x.yer).join() }));
    dogrula(/şampiyon/.test(son.kart), 'sonuç kartı: ' + son.kart); esit([son.d.kursu, son.d.kutla, son.kur].join(), 'true,true,1,2,3', 'kürsü'); await p.waitForTimeout(2200); await p.screenshot({ path: O + '3-sampiyon.png' });
    // geri al: son seri geri gelir (eleme açılır, rekor da geri)
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } const E = _shIc.elemeAl(_shIc.gun()); return [E.bitti, E.tur[1][0].sb.length].join(); });
    if (ga !== 'kota') esit(ga, 'false,5', 'geri al eleme serisini siler');

    // rekor: puan yarışında kişisel + kulüp rekoru
    await p.evaluate(() => { _shIc.ayarSec('tip', 'puan'); _shIc.ayarSec('tur', 5); document.querySelector('#sh-pen [data-sh="kapat"]').click(); _shIc.yarisSifirla(); window.__bant = []; });
    const k0 = m1.b; await seri(['5', '5', '5'], k0); r = await seri(['6', '6', '6'], k0); const rek = await p.evaluate(() => _shIc.rekor());
    dogrula(/KİŞİSEL REKOR/.test(r.bant.join('|')), 'kişisel rekor bandı: ' + r.bant.join('|')); esit(rek.k[k0]['18|3'], 18, 'kişisel rekor 18'); esit(rek.u['18|3'].p, 29, 'kulüp rekoru (elemeden) 29');
    await p.evaluate(() => { window.__bant = []; }); r = await seri(['X', 'X', 'X'], m2.a); dogrula(/KULÜP REKORU/.test(r.bant.join('|')), 'kulüp rekoru bandı: ' + r.bant.join('|'));
    await p.click('[data-sh="ayar"]'); dogrula(/Kulüp rekorları/.test(await p.locator('#sh-pen').textContent()), 'ayarda kulüp rekorları'); await p.screenshot({ path: O + '4-ayar.png' }); await p.click('#sh-pen [data-sh="kapat"]');

    // sert rüzgâr + yağmur: ok yine girilen halkada
    const ok = await p.evaluate(() => { const I = _shIc, s = _kmOyunRosterCache[0], kotu = []; let n = 0; I.ayarSec('hava', 'yagmur'); I.ayarSec('ruz', 2); const ser = (l) => { I.yarisSifirla(); shSeri(s, 0, l, () => {}); I.gec(); return I.okHalka().slice(-l.length); };
      for (const m of [10, 30, 70]) for (const hiz of [30, 90]) { I.ayarSec('m', m); I.ayarSec('hiz', hiz); for (const l of [['X', '10', '9', '8', '7', '6'], ['5', '4', '3', '2', '1', 'M']]) ser(l.map((puan) => ({ puan }))).forEach((o) => { n++; if (o.h !== o.v) kotu.push([m, hiz, o.v, o.h].join(':')); }); }
      I.ayarSec('m', 18); I.ayarSec('hiz', 45); document.querySelector('#sh-pen [data-sh="kapat"]').click(); return { n, kotu, d: I.durum().d }; });
    esit(ok.kotu.join(' '), '', 'sert rüzgârda ok doğru halkada (' + ok.n + ' ok)'); esit([ok.d.hava, ok.d.yagmur].join(), 'yagmur,true', 'yağmur sahnesi');
    await p.waitForTimeout(1500); await p.screenshot({ path: O + '5-yagmur.png' });
    // telefon
    await p.evaluate(() => { _shIc.ayarSec('tip', 'eleme'); document.querySelector('#sh-pen [data-sh="kapat"]').click(); });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2000); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '6-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('eleme (set, altın ok, bronz, gelmedi, kürsü, geri al), rekor, sert rüzgâr ' + ok.n + ' ok, gece/yağmur, çizim ' + d0.d.cagri);
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
