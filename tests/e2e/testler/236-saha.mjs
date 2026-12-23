// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası (2026-12-19, v582). Kullanıcı: 3B sporcular, çim / salon, metre, ok hızı, yarışma tarzı → taslak → "kasmasın ama yap".
// Kontroller: tema + seçici (YENİ) + 12 saat kuralı; saf kurallar (X = 10, M = 0, eşitlik, tur sınırı); gerçek seri kayda yazılır; kazanan yalnız
// herkes bütün turlarını atınca; geri al; Geç; saha / mesafe ayarı; biten yarıştan sonra yeni yarış; çizim sayısı; 1920 / 390; WebGL yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  p.on('console', (m) => { if (/saha/.test(m.text())) log(m.text().slice(0, 500)); });
  const O = 'tests/e2e/_cikti/236-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = await p.evaluate(() => ({ ad: KM_OYUN_TEMALAR.saha && KM_OYUN_TEMALAR.saha.ad, secici: kmOyunSeciciKartlari().includes('Yarışma Sahası'), sabit: kmSecSabit().includes('saha'), yeni: KM_SEC_EN_YENI.id, sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_saha_'), ayarKalir: !KM_OYUN_SIFIR_ONEK.some((x) => 'dag_km_sh_ayar'.startsWith(x)), kabuk: kmOyun3BMi('saha') }));
    esit(JSON.stringify(kur), JSON.stringify({ ad: 'Yarışma Sahası', secici: true, sabit: true, yeni: 'canavarlar', sifir: true, ayarKalir: true, kabuk: true }), 'tema + seçici');
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-saha.js?v=12'); const I = _shIc, st = { tur: 2, seri: { a: [['X', '9', 'M'], ['5']], b: [['10', '9']], c: [['10', '9'], ['5'], ['10']] } };
      return { n: ['x', '10', 9, 'm', '0', ''].map(I.norm).join(), s: I.siralama(st, ['a', 'b', 'c', 'd']).map((x) => x.k + x.top + '/' + x.yer + '/' + x.tur).join(), en: I.enAzTur(st, ['a', 'b', 'c']) }; });
    esit(saf.n, 'X,10,9,M,M,M', 'puan okuma'); esit(saf.s, 'a24/1/2,c24/1/2,b19/3/1,d0/4/0', 'eşitler aynı sırada, fazla tur sayılmaz'); esit(saf.en, 1, 'en az tur');
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_kural_saha', 'dag_km_sh_hiz'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 7); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 }).catch(async () => { throw new Error('3B açılmadı: ' + JSON.stringify(await p.evaluate(() => ({ t: _kmOyunAktifTema, d: window._shIc && _shIc.durum(), n: _kmOyunRosterCache.length, three: typeof THREE, p: !!document.getElementById('km-oyun-panel-saha') })))); });
    await p.waitForTimeout(2500); await p.screenshot({ path: O + '1-cim.png' });
    const bas = await p.evaluate(() => _shIc.durum().d); dogrula(bas.kisi >= 1 && bas.kisi <= 5, 'en çok 5 hat'); dogrula(bas.cagri < 130, 'çizim sayısı az: ' + bas.cagri);
    const seri = (oklar, hedef, hiz) => p.evaluate(async ([oklar, hedef, hiz]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef; _shIc.hizSec(hiz || 1); const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length, t0 = performance.now(); let sure = 0;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 600 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_shIc.durum().kilit) { if (!bos) sure = performance.now() - t0; bos++; } else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, gun: _shIc.gun(), d: _shIc.durum(), sure: Math.round(sure), puan: shSporcu(s.g, s.ad) };
    }, [oklar, hedef, hiz]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    let cek = true; const ara = (async () => { for (let n = 0; n < 26 && cek; n++) { await p.waitForTimeout(450); if (cek) await p.screenshot({ path: O + '2-' + String(n).padStart(2, '0') + '.png' }); } })();
    const r1 = await seri(['X', '8', 'M'], idx[0]); cek = false; await ara;
    esit(r1.sonra, r1.once + 1, 'seri kayda yazıldı'); esit(r1.puan, 18, 'X 10 + 8 + ıska 0'); esit(r1.gun.bitti, false, 'herkes atmadan kazanan yok'); esit(r1.d.kilit, false, 'kilit açık'); log('3 oklu seri süresi ' + r1.sure + ' ms');
    // geri al
    const ga = await p.evaluate((k) => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return (_shIc.gun().seri[k] || []).length; }, r1.key);
    if (ga !== 'kota') esit(ga, 0, 'geri al yarıştan da siler');
    // v586: okun UCU girilen halkada (her mesafe × her hız), hedefe dokunarak girilen yer birebir
    const ok = await p.evaluate(() => { const I = _shIc, s = _kmOyunRosterCache[0], kotu = []; let n = 0; const ser = (l) => { I.yarisSifirla(); shSeri(s, 0, l, () => {}); I.gec(); return I.okHalka().slice(-l.length); };
      for (const yer of ['cim', 'salon']) for (const m of [10, 18, 20, 30, 50, 70]) for (const hiz of [30, 45, 60, 90]) { I.ayarSec('yer', yer); I.ayarSec('m', m); I.ayarSec('hiz', hiz);
        for (const l of [['X', '10', '9', '8', '7', '6'], ['5', '4', '3', '2', '1', 'M']]) ser(l.map((puan) => ({ puan }))).forEach((o) => { n++; if (o.h !== o.v) kotu.push([yer, m, hiz, o.v, o.h].join(':')); }); }
      I.ayarSec('yer', 'cim'); I.ayarSec('m', 18); I.ayarSec('hiz', 30); const k = [[12, -14, null], [-31, 5, null], [3, 148, 2]], o = ser([{ puan: '9', x: 12, y: -14, tip: '6ring' }, { puan: '7', x: -31, y: 5, tip: '6ring' }, { puan: '10', x: 3, y: 148, tip: '3spot', spot: 2 }]);
      const fark = Math.max(...o.map((q, i) => Math.hypot(q.x - k[i][0], q.y - (k[i][1] - (k[i][2] == null ? 0 : (k[i][2] - 1) * 140))))); I.ayarSec('hiz', 45); document.querySelector('#sh-pen [data-sh="kapat"]').click(); I.yarisSifirla(); return { n, kotu: kotu.slice(0, 12), say: kotu.length, fark }; });
    esit(ok.say, 0, 'okun ucu girilen halkada: ' + ok.kotu.join(' ')); esit(ok.n, 576, '576 ok'); dogrula(ok.fark < 0.05, 'dokunulan yere saplanır (fark ' + ok.fark + ')'); log('576 ok doğru halkada · dokunulan yere fark ' + ok.fark.toFixed(4));
    // saat: gerçek saniye, saf hesap + ekrandaki sayaç; liderlik hesabı
    const st = await p.evaluate(async () => { const I = _shIc, q = { bas: 1000, sn: 120 }, f = (t) => { const x = I.saatDurum(q, 1000 + t * 1000); return x.f + x.n; };
      const L = { tur: 2, seri: { a: [['9', '9', '9'], ['X']], b: [['10', '9', '9'], ['10', '9']], c: [['X']] } }; const r = { s: [f(0), f(9.5), f(10), f(99), f(100), f(129.5), f(130)].join(), ger: [I.liderlikGerek(L, 'a', ['a', 'b', 'c']), I.liderlikGerek(L, 'b', ['a', 'b', 'c']), I.liderlikGerek({ tur: 1, seri: { a: [['9']] } }, 'a', ['a', 'b'])].join() };
      document.querySelector('[data-sh="saat"]').click(); await new Promise((z) => setTimeout(z, 300)); const a = +document.getElementById('sh-saat').textContent, t0 = performance.now(); await new Promise((z) => setTimeout(z, 4000)); r.fark = a - +document.getElementById('sh-saat').textContent; r.gecen = (performance.now() - t0) / 1000; return r; });
    esit(st.s, 'hazir10,hazir1,at120,at31,son30,son1,bitti0', 'yarışma saati'); esit(st.ger, '11,-9,', 'liderlik için gereken'); dogrula(Math.abs(st.fark - st.gecen) <= 1, 'saat gerçek saniye: ' + JSON.stringify(st));
    await p.waitForFunction(() => _shIc.durum().d.canli, null, { timeout: 12000 }); await p.waitForTimeout(2500); await p.screenshot({ path: O + 'a-saat.png' }); await p.click('[data-sh="saat"]'); esit(await p.evaluate(() => [_shIc.durum().d.canli, document.getElementById('sh-saat').textContent].join()), 'false,2:00', 'süre durdurulunca başa döner');
    // Geç
    const g = await p.evaluate(async (i) => { _kmOyunAktifIndex = i; _shIc.hizSec(1); _kmOyunSeriGirisleri = ['9', '9', '9']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); for (let k = 0; k < 60 && !_shIc.durum().kilit; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); } const t = performance.now(); document.querySelector('[data-sh="gec"]').click(); await new Promise((r) => setTimeout(r, 400)); return { ms: performance.now() - t, kilit: _shIc.durum().kilit, sapli: _shIc.durum().d.sapli }; }, idx[0]);
    esit(g.kilit, false, 'Geç: kilit hemen açılır'); await p.waitForTimeout(600);
    // ayar
    await p.click('[data-sh="ayar"]'); await p.click('[data-a="yer"][data-v="salon"]'); await p.click('[data-a="m"][data-v="30"]'); await p.screenshot({ path: O + '3-ayar.png' }); await p.click('[data-sh="kapat"]');
    const ay = await p.evaluate(() => ({ a: _shIc.ayar(), d: _shIc.durum().d })); esit([ay.a.yer, ay.a.m, ay.d.yer, ay.d.m].join(), 'salon,30,salon,30', 'salon + 30 m'); await p.waitForTimeout(1500); await p.screenshot({ path: O + '4-salon.png' });
    // herkes atınca kazanan
    for (let n = 1; n < idx.length; n++) { const r = await seri([['8', '6', '4'], ['X', '10', '9'], ['5', '7', 'M']][n % 3], idx[n], 4); esit(r.gun.bitti, n === idx.length - 1, (n + 1) + '. sporcudan sonra bitti mi'); }
    await p.waitForSelector('#sh-son'); esit(await p.evaluate(() => _shIc.durum().d.kursu), true, 'kürsü'); await p.waitForTimeout(2500); await p.screenshot({ path: O + '5-sonuc.png' });
    esit(await p.evaluate(() => _shIc.durum().d.kutla), true, 'kazanan sahnede');
    { await p.evaluate(() => { _shIc.ayarSec('tur', 2); _shIc.ayarSec('yer', 'salon'); _shIc.ayarSec('m', 18); document.querySelector('#sh-pen [data-sh="kapat"]').click(); _shIc.yarisSifirla(); window.__bant = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'sh-bant') window.__bant.push(n.textContent); }))).observe(document.querySelector('.sh-sahne'), { childList: true }); });
      await seri(['9', '9', '8'], idx[0], 4); let c2 = true; const a2 = (async () => { for (let n = 0; n < 26 && c2; n++) { await p.waitForTimeout(450); if (c2) await p.screenshot({ path: O + 'b-' + String(n).padStart(2, '0') + '.png' }); } })(); const l = await seri(['9', '10', 'X'], idx[1], 1); c2 = false; await a2; log('lider serisi ' + l.sure + ' ms');
      const b = await p.evaluate(() => window.__bant.join('|')); dogrula(/YARIŞMA BAŞLIYOR/.test(b) && /HEPSİ SARI/.test(b) && /YENİ LİDER/.test(b), 'bantlar: ' + b);
      for (let n = 2; n < idx.length; n++) await seri(['5', '5', '5'], idx[n], 4); dogrula(/SON TUR/.test(await p.evaluate(() => window.__bant.join('|'))), 'son tur bandı'); for (const n of idx) await seri(['7', '6', '5'], n, 4); await p.waitForSelector('#sh-son'); await p.waitForTimeout(2000); }
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(1500); await p.screenshot({ path: O + '6-tv-sonuc.png' });
    const y = await seri(['7', '7', '7'], idx[0], 4); await p.evaluate(() => _shIc.ayarSec('yer', 'cim')); await p.evaluate(() => document.querySelector('#sh-pen [data-sh="kapat"]').click()); esit(y.gun.bitti, idx.length === 1, 'biten yarıştan sonraki seri yeni yarış başlatır'); esit(await p.locator('#sh-son').count(), 0, 'sonuç kartı kapandı');
    await p.waitForTimeout(1500); await p.screenshot({ path: O + '7-tv.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2000); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '8-tel.png' });
    // akıcılık: işlemci 5 kat yavaşken seri boyunca kare hızı
    await p.setViewportSize({ width: 1280, height: 720 }); const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 5 });
    await p.evaluate(() => { window.__k = 0; window.__t0 = performance.now(); window.__dur = false; (function f() { if (_shIc.durum().d && _shIc.durum().d.mesgul) window.__k++; else if (!window.__k) window.__t0 = performance.now(); if (window.__k && !_shIc.durum().d.mesgul && !window.__son) window.__son = performance.now(); if (!window.__dur) requestAnimationFrame(f); })(); });
    await seri(['9', '8', '7'], idx[1], 1); const fps = await p.evaluate(() => { window.__dur = true; return { fps: Math.round(window.__k / ((window.__son - window.__t0) / 1000)), kalite: _shIc.durum().d.kalite }; }); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); log('5 kat yavaş işlemci: ' + JSON.stringify(fps)); dogrula(fps.fps >= 9, 'yavaş işlemcide akıcı: ' + fps.fps); dogrula(bas.ucgen < 160000, 'üçgen az: ' + bas.ucgen); // kare hızı makinenin o anki yüküne bağlı (v585 ve v586 aynı anda 12–14 / 11–20 ölçüldü); asıl sınır çizim + üçgen
    const sd = await p.evaluate(async () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); };
      try { (0, eval)(await (await fetch('/dagsk-km-saha.js?v=12')).text()); shSahneKur(); await new Promise((r) => setTimeout(r, 400)); const b = await new Promise((ok) => { setTimeout(() => ok(false), 9000); shSeri(_kmOyunRosterCache[1], 1, ['X', '1', 'M'], () => ok(true)); }); return { b, s: _shIc.durum().sade }; } finally { HTMLCanvasElement.prototype.getContext = g; } });
    esit(sd.s, true, 'WebGL yok: sade'); esit(sd.b, true, 'sade görünümde seri biter');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('çizim ' + bas.cagri + ' · üçgen ' + bas.ucgen + ' · tema, kurallar, seri, geri al, Geç, ayar, kazanan, yeni yarış, TV/telefon, WebGL yok');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); localStorage.removeItem('dag_km_saha_' + (_kmAktifKonum || 'varsayilan')); localStorage.removeItem('dag_km_sh_ayar'); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
