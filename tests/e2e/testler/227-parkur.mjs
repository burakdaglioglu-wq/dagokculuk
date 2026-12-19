// Karışık Sınıf › Oyunlar › 🥷 Ninja Parkur (2026-12-16, v556). Kullanıcı: "Ninja Obby Parkour'a benzer oyun yapalım" → taslak → "YAYINLA".
// Kontroller: tema + seçici + 12 saat kuralı + kabuk; saf kurallar (puan/seviye → tip, M geri götürmez, 3 engelde kapı);
// gerçek seri kayda yazılır, kapı kırılır, sahne kayıtla eşit; geri al; bekleyenler dünya seçer (aynı dünya iki kez olmaz);
// yeniden açınca kaldığı yer; herkes atınca tur; WebGL'siz sade görünüm; 1280 / 390 px taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/227-';
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__pkTest = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = await p.evaluate(() => ({ ad: KM_OYUN_TEMALAR.parkur && KM_OYUN_TEMALAR.parkur.ad, secici: kmOyunSeciciKartlari().includes('Ninja Parkur'), sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_parkur_'), kalici: KM_OYUN_SIFIR_ONEK.some((x) => 'dag_km_pkk_x'.startsWith(x)), kabuk: kmOyun3BMi('parkur') }));
    esit(kur.ad, 'Ninja Parkur', 'tema'); dogrula(kur.secici, 'seçicide kart'); dogrula(kur.sifir, 'günün turu 12 saat kuralında'); esit(kur.kalici, false, 'parkur 12 saatte silinmez'); dogrula(kur.kabuk, 'kabuk oyunu');
    // saf kurallar
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-parkur.js?v=6'); const I = _pkIc, K = I.yeniParkur();
      const tip = [['X', 9], ['9', 9], ['8', 9], ['8', 7], ['5', 5], ['4', 5], ['M', 5]].map((a) => I.tipOf(a[0], a[1])).join(',');
      I.okUygula(K, '8', 7); const a1 = K.adim; I.okUygula(K, 'M', 7); const a2 = K.adim; I.okUygula(K, '2', 7); const son = K.son.t, ev = I.okUygula(K, 'X', 7);
      return { tip, a1, a2, kapi: K.kapi, adim: K.adim, halka: K.halka, evKapi: ev.kapi, gecti: K.bol.t === son, fark: K.bol.t !== K.son.t }; });
    esit(saf.tip, 'guc,cift,pay,takla,takla,pay,dus', 'puan + seviye → hareket');
    // v575: 4. dünya Bambu ormanı, 3 yeni engel
    esit(await p.evaluate(() => Object.keys(_pkIc.TEMAD).join() + '|' + _pkIc.ENGEL.orman.map((e) => _pkIc.AD[e]).join()), 'gok,lav,tapinak,orman,buz,alev,firtina,neon|Bambu sırıkları,Yuvarlanan kütükler,Batan nilüferler,Halattan kayış', 'Bambu ormanı');
    const yn8 = await p.evaluate(() => { const I = _pkIc; let k = 0; for (let n = 0; n < 400; n++) { const K = I.yeniParkur(); K.kapi = n; K.bol = I.bolumUret(Object.keys(I.TEMAD)[n % 8]); K.son = I.bolumUret(Object.keys(I.TEMAD)[(n * 3 + 1) % 8]); if (K.son.t === K.bol.t) continue; const s = I.secenek(K); if (s.length !== 3 || new Set(s).size !== 3 || s.includes(K.bol.t) || !s.includes(K.son.t) || new Set(K.bol.e).size !== 3) k++; } return [k, I.devKapi(0), I.devKapi(3), I.devKapi(4), Object.keys(I.DEVAD).length].join(); });
    esit(yn8, '0,false,false,true,8', '3 dünya seçeneği · her 4. kapı bekçi · 8 dev');
    esit([saf.a1, saf.a2].join(), '1,1', 'M yolu geri götürmez'); esit([saf.kapi, saf.adim, saf.halka, saf.evKapi].join(), '1,0,4,1', '3 engel = 1 kapı, halkalar 1+0+0+3');
    dogrula(saf.gecti && saf.fark, 'kapıdan seçilen dünyaya geçilir, arkasındaki başka dünya');
    // v568 seviye + amaç: kapılar kuşak kazandırır
    const sv = await p.evaluate(() => { const I = _pkIc, a = I.seviyeOf(0), b = I.seviyeOf(7), c = I.seviyeOf(8), d = I.seviyeOf(8 + 10 + 12 + 14 + 16 + 18 + 20 + 24 + 5), K = I.yeniParkur(); K.kapi = 7; K.adim = 2; const ev = I.okUygula(K, '8', 7);
      return [a.no, a.hedef, a.gerek, a.kusak, b.kalan, c.no, c.hedef, c.kusakAd, c.yapilan, d.no, d.hedef, ev.kapi, ev.sev && ev.sev.ad, ev.sev && ev.sev.no].join('|'); });
    esit(sv, '1|Beyaz kuşak|8||1|2|Sarı kuşak|Beyaz kuşak|0|9|Siyah kuşak 2. dan|8|Beyaz kuşak|2', 'seviye kuralı');
    const temizle = () => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_parkur_' + kn, 'dag_km_pkk_' + kn, 'dag_km_kural_parkur', 'dag_km_pk_hiz'].forEach((a) => localStorage.removeItem(a)); };
    await p.evaluate(temizle);
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 7); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('parkur');
    });
    await p.waitForFunction(() => !!(window._pkIc && _pkIc.durum().uc), null, { timeout: 40000, polling: 300 }).catch(async (e) => { throw new Error("3B açılmadı: " + JSON.stringify(await p.evaluate(() => ({ t: _kmOyunAktifTema, d: _pkIc.durum(), n: _kmOyunRosterCache.length, three: typeof THREE, sh: document.querySelectorAll(".pk-sahne").length })))); }); await p.waitForTimeout(1500);
    if (!(await p.isVisible('#pk-kart'))) await p.click('button[data-pk="nasil"]');
    dogrula(await p.isVisible('#pk-kart .pk-tablo'), 'nasıl oynanır kartı'); await p.screenshot({ path: O + '1-nasil.png' });
    await p.click('#pk-kart [data-k="kapat"]'); esit(await p.locator('#pk-kart').count(), 0, 'kart kapanır');
    await p.waitForTimeout(1500); await p.screenshot({ path: O + '2-bos.png' });
    // bekleyenler dünya seçer: 3B sahnedeki sonraki dünya da değişir
    const oy = await p.evaluate(() => { const b = document.querySelector('button[data-pk="tema"][aria-pressed="false"]'), t = b.dataset.t; b.click(); return { t, son: _pkIc.kal().son.t, sahne: _pkIc.durum().d.bolum.join() }; });
    esit(oy.son, oy.t, 'dünya seçildi'); esit(oy.sahne, 'gok,' + oy.t, 'sahnede sonraki dünya değişti');
    const seri = (oklar, hedef, hiz) => p.evaluate(async ([oklar, hedef, hiz]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef; _pkIc.hizSec(hiz || 1);
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 900 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, gun: _pkIc.gun(), kal: _pkIc.kal(), d: _pkIc.durum(), kapiYazi: document.getElementById('pk-sev').textContent, halkaYazi: document.getElementById('pk-halka').textContent };
    }, [oklar, hedef, hiz]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 10 1 → 3 engel, 1 kapı, 3 + 2 + 0 halka
    let cek = true; const ara = (async () => { for (let n = 0; n < 12 && cek; n++) { await p.waitForTimeout(1300); if (cek) await p.screenshot({ path: O + '3-' + String(n).padStart(2, '0') + '.png' }); } })();
    const r1 = await seri(['X', '10', '1'], idx[0]); cek = false; await ara;
    esit(r1.sonra, r1.once + 1, 'seri kayda yazıldı'); esit(r1.gun.atan[r1.key], 1, 'atan sayıldı'); esit([r1.kal.kapi, r1.kal.adim, r1.kal.halka].join(), '1,0,5', 'kapı + halka');
    esit(r1.kal.bol.t, oy.t, 'seçilen dünyaya geçildi'); esit(r1.d.kilit, false, 'kilit açık'); esit(r1.d.d.tema, oy.t, 'sahne yeni dünyada'); dogrula(/Seviye 1 · Amaç: Beyaz kuşak/.test(r1.kapiYazi) && /1 \/ 8 kapı/.test(r1.kapiYazi), 'seviye kutusu: ' + r1.kapiYazi); esit(r1.halkaYazi, '5', 'halka sayacı');
    // v557 kasma: hareketli parçalar dışında her şey tek ağda (önce ~300 ayrı ağ vardı)
    const ag = await p.evaluate(() => _pkIc.durum().d.ag); dogrula(ag < 180, 'sahnede ağ sayısı az (' + ag + ')');
    // 2) geri al
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } const K = _pkIc.kal(); return { atan: Object.keys(_pkIc.gun().atan).length, k: [K.kapi, K.adim, K.halka, K.bol.t].join(), sahne: _pkIc.durum().d.tema }; });
    if (ga !== 'kota') { esit(ga.atan, 0, 'geri al: atan silinir'); esit(ga.k, '0,0,0,gok', 'geri al: parkur geri döner'); esit(ga.sahne, 'gok', 'geri al: sahne de döner'); }
    // 3) ıska: M M 1 → yalnız 1 engel
    const o2 = await p.evaluate(() => { const K = _pkIc.kal(); return K.kapi * 3 + K.adim; });
    const r2 = await seri(['M', 'M', '1'], idx[1], 2); esit(r2.kal.kapi * 3 + r2.kal.adim, o2 + 1, 'ıska ilerletmez, geri de götürmez');
    // v558 hız: düğmeler görünür, seçim kalır, Turbo belirgin kısa; ⏭ Geç seriyi hemen bitirir, sonuç aynı
    dogrula(await p.isVisible('#pk-ust [data-pk="hiz"][data-h="4"]'), 'hız düğmeleri görünür'); esit(await p.isVisible('#pk-ust .pk-gec'), false, 'Geç yalnız hareket sürerken');
    await p.click('#pk-ust [data-pk="hiz"][data-h="4"]'); esit(await p.getAttribute('#pk-ust [data-pk="hiz"][data-h="4"]', 'aria-pressed'), 'true', 'Turbo seçildi');
    const sure = await p.evaluate(async () => { const s = _kmOyunRosterCache[0], o = {}, kos = async (h) => { _pkIc.hizSec(h); const t = performance.now(); await new Promise((ok) => pkSeri(s, 0, ['8', '8', '8'], ok)); return performance.now() - t; }; o.n = await kos(1); o.t = await kos(4);
      const K = _pkIc.kal(), a = K.kapi * 3 + K.adim, t = performance.now(), q = new Promise((ok) => pkSeri(s, 0, ['8', '7', '1'], ok)); await new Promise((r) => setTimeout(r, 400)); o.gor = getComputedStyle(document.querySelector('#pk-ust .pk-gec')).display; document.querySelector('#pk-ust .pk-gec').click(); await q; o.g = performance.now() - t; const L = _pkIc.kal(), d = _pkIc.durum(); o.fark = L.kapi * 3 + L.adim - a; o.sahne = d.d.k % 3 === L.adim && d.d.tema === L.bol.t && !d.kilit; return o; });
    dogrula(sure.t < sure.n * 0.45, 'Turbo hızlı: ' + JSON.stringify(sure)); esit(sure.gor, 'block', 'hareket sürerken Geç görünür'); dogrula(sure.g < 1500, 'Geç hemen bitirir'); esit(sure.fark, 3, 'Geç sonucu değiştirmez'); dogrula(sure.sahne, 'Geç sonrası sahne kayıtla aynı');
    log('seri süresi sn: normal ' + (sure.n / 1000).toFixed(1) + ' · turbo ' + (sure.t / 1000).toFixed(1));
    await p.evaluate(() => { const g = _pkIc.gun(), s = _kmOyunRosterCache[0]; delete g.atan[s.g + '|' + s.ad]; g.tur = 1; localStorage.setItem('dag_km_parkur_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(g)); });
    // v568: kuşak kapısı altın, kırılınca ninjalar kuşak takar, seviye 2
    const ku = await p.evaluate(async () => { const kn = _kmAktifKonum || 'varsayilan', K = _pkIc.kal(); K.kapi = 7; K.adim = 2; localStorage.setItem('dag_km_pkk_' + kn, JSON.stringify(K)); pkSahneKur(); for (let i = 0; i < 60 && !_pkIc.durum().uc; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 300)); const once = _pkIc.durum().d.altin; _pkIc.hizSec(4);
      const s = _kmOyunRosterCache[0]; await new Promise((ok) => pkSeri(s, 0, ['8'], ok)); const d = _pkIc.durum().d; return { once, kus: d.kus, kapi: _pkIc.kal().kapi, yazi: document.getElementById('pk-sev').textContent }; });
    esit(ku.once, '10', 'sıradaki kapı altın kuşak kapısı'); esit(ku.kus, '#f4f4f4', 'ninjalar beyaz kuşak taktı'); esit(ku.kapi, 8, 'kapı 8'); dogrula(/Seviye 2 · Amaç: Sarı kuşak/.test(ku.yazi) && /0 \/ 10/.test(ku.yazi), 'seviye 2: ' + ku.yazi);
    await p.screenshot({ path: O + '4-kusak.png' });
    await p.evaluate(() => { const g = _pkIc.gun(), s = _kmOyunRosterCache[0]; delete g.atan[s.g + '|' + s.ad]; g.tur = 1; localStorage.setItem('dag_km_parkur_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(g)); });
    // v588: her dünyanın her engeli gerçek okla geçilir (iyi + zayıf), düşman kalkar, sahne kayıtla aynı; bekçi dev; görüntüler
    { const gez = await p.evaluate(async () => { const kn = _kmAktifKonum || 'varsayilan', s = _kmOyunRosterCache[0], kotu = [], I = _pkIc; let en = 0, ag = 0; I.hizSec(4); for (const t of Object.keys(I.TEMAD)) for (let r = 0; r < 2; r++) { const K = I.yeniParkur(); K.kapi = r ? 3 : 1; K.bol = { t, e: r ? I.ENGEL[t].slice(1) : I.ENGEL[t].slice(0, 3) }; K.son = I.bolumUret(Object.keys(I.TEMAD).find((x) => x !== t)); localStorage.setItem('dag_km_pkk_' + kn, JSON.stringify(K)); pkGuncelle(); const ok = await new Promise((z) => { setTimeout(() => z(0), 40000); pkSeri(s, 0, r ? ['2', '8', '2'] : ['9', '2', 'M', '8'], () => z(1)); }); const L = I.kal(), d = I.durum(); en = Math.max(en, d.d.cagri); ag = Math.max(ag, d.d.ag); if (!ok || d.kilit || d.d.k % 3 !== L.adim || d.d.tema !== L.bol.t || L.kapi !== (r ? 4 : 2) || d.d.dus.slice(0, 3) !== '111') kotu.push([t, r, ok, d.d.k, L.adim, d.d.tema, L.bol.t, d.d.dus].join(':')); } return { kotu, en, ag }; }); esit(gez.kotu.join(' '), '', '8 dünya × 4 engel: sahne = kayıt'); log('8 dünya · çizim ' + gez.en + ' · ağ ' + gez.ag); dogrula(gez.en < 190, 'çizim az: ' + gez.en); }
    for (const t of ['gok', 'lav', 'tapinak', 'orman', 'buz', 'alev', 'firtina', 'neon']) for (const r of [0, 1]) { await p.evaluate(([t, r]) => { const I = _pkIc, K = I.yeniParkur(); K.kapi = 2; K.bol = { t, e: r ? [I.ENGEL[t][3], I.ENGEL[t][2], I.ENGEL[t][1]] : I.ENGEL[t].slice(0, 3) }; K.son = I.bolumUret(t === 'gok' ? 'buz' : 'gok'); localStorage.setItem('dag_km_pkk_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(K)); pkGuncelle(); }, [t, r]); await p.waitForTimeout(1500); await p.screenshot({ path: O + 'd-' + t + r + '.png' }); }
    { await p.evaluate(() => { const I = _pkIc, K = I.yeniParkur(); K.kapi = 3; K.adim = 2; K.bol = { t: 'alev', e: ['ates', 'testere', 'ejder'] }; K.son = I.bolumUret('neon'); localStorage.setItem('dag_km_pkk_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(K)); pkGuncelle(); I.hizSec(1); window.__pb = 0; pkSeri(_kmOyunRosterCache[0], 0, ['8'], () => { window.__pb = 1; }); }); for (let n = 0; n < 60 && !(await p.evaluate(() => window.__pb)); n++) { await p.waitForTimeout(60); await p.screenshot({ path: O + 'v-' + String(n).padStart(2, '0') + '.png' }); } await p.waitForFunction(() => window.__pb, null, { timeout: 30000 }); }
    await p.evaluate(() => { const g = _pkIc.gun(), s = _kmOyunRosterCache[0]; delete g.atan[s.g + '|' + s.ad]; g.tur = 1; localStorage.setItem('dag_km_parkur_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(g)); });
    // 4) yeniden kurunca kaldığı yer
    const yn = await p.evaluate(async () => { pkSahneKur(); for (let i = 0; i < 60 && !_pkIc.durum().uc; i++) await new Promise((r) => setTimeout(r, 100)); const K = _pkIc.kal(), d = _pkIc.durum().d; return { ok: d.k % 3 === K.adim && d.tema === K.bol.t && d.bolum[1] === K.son.t, tuval: document.querySelectorAll('#km-oyun-panel-parkur canvas').length }; });
    dogrula(yn.ok, 'yeniden açınca kaldığı yerden'); esit(yn.tuval, 1, 'tek tuval');
    // 5) herkes atınca tur
    for (const j of idx) { const at = await p.evaluate((j) => { const s = _kmOyunRosterCache[j]; return _pkIc.gun().atan[s.g + '|' + s.ad] || 0; }, j); if (!at) await seri([['8', '6', '4'], ['9', '7', '3'], ['5', 'X', 'M']][j % 3], j, 4); }
    esit(await p.evaluate(() => _pkIc.gun().tur), 2, 'herkes atınca 2. tur');
    await p.waitForTimeout(2500); await p.screenshot({ path: O + '5-tur2.png' });
    // yazılar Skor Gir panelinin altında kalmaz
    const cakis = await p.evaluate(() => { const d = document.querySelector('#km-oyun-wrap .km-oyun-dok').getBoundingClientRect(); return [...document.querySelectorAll('#pk-ust .pk-kutu, #pk-ust .pk-dug')].filter((k) => { const r = k.getBoundingClientRect(); return r.width && r.left < d.right - 2 && r.right > d.left + 2 && r.top < d.bottom - 2 && r.bottom > d.top + 2; }).length; });
    esit(cakis, 0, '1280×720: kutular Skor Gir panelinin altında değil');
    // 6) büyük ekran + telefon
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(2500); await p.screenshot({ path: O + '6-tv.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2500);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '7-tel.png' });
    await p.setViewportSize({ width: 1280, height: 720 });
    // 7) WebGL yok → sade görünümde de seri işler
    const sd = await p.evaluate(async () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); };
      try { const kod = await (await fetch('/dagsk-km-parkur.js?v=6')).text(); (0, eval)(kod); pkSahneKur(); await new Promise((r) => setTimeout(r, 500)); const a = _pkIc.kal(), o = a.kapi * 3 + a.adim; const bitti = await new Promise((ok) => { setTimeout(() => ok(false), 9000); pkSeri(_kmOyunRosterCache[0], 0, ['8', '1', 'M'], () => ok(true)); }); const b = _pkIc.kal(); return { sade: _pkIc.durum().sade, uc: _pkIc.durum().uc, bitti, fark: b.kapi * 3 + b.adim - o }; } finally { HTMLCanvasElement.prototype.getContext = g; } });
    esit(sd.sade, true, 'sade görünüm'); esit(sd.uc, false, '3B açılmadı'); esit(sd.bitti, true, 'sade görünümde seri biter'); esit(sd.fark, 2, 'sade görünümde kurallar aynı');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tema + seçici · seviye kuralı · dünya seçimi · gerçek seri + kapı · geri al · ıska · kaldığı yer · tur · 1280/1920/390 · WebGL yok');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_parkur_' + kn); localStorage.removeItem('dag_km_pkk_' + kn); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
