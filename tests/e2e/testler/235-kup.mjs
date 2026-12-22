// Karışık Sınıf › Oyunlar › 🟥 Küp Baskını (2026-12-18, v574). Kullanıcı: Cubros bağlantısı "SONRA BU OYUNU yap olur mu" → taslak → "yap".
// Kontroller: tema + seçici (6 sabitte DEĞİL, Tüm oyunlarda YENİ) + 12 saat kuralı + kabuk; saf kurallar (puan/seviye → küp, oda taşmaz,
// oda temizlenince güç teklifi, Dev Küp → yeni dünya, güçler sıfırlanır, altın kalır); gerçek seri kayda yazılır, kafesten kurtulanlar,
// sahne kayıtla eşit; geri al; güç seçimi (Buldozer dahil); hız + Geç; Dev Küp yıkılır; yeniden açınca kaldığı yer; tur; 1280/1920/390; WebGL yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/235-';
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__kbTest = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = await p.evaluate(() => ({ ad: KM_OYUN_TEMALAR.kup && KM_OYUN_TEMALAR.kup.ad, secici: kmOyunSeciciKartlari().includes('Küp Baskını'), sabit: kmSecSabit().includes('kup'), yeni: KM_SEC_EN_YENI.id,
      sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_kup_'), kalici: KM_OYUN_SIFIR_ONEK.some((x) => 'dag_km_kbk_x'.startsWith(x)), kabuk: kmOyun3BMi('kup') }));
    esit(kur.ad, 'Küp Baskını', 'tema'); dogrula(kur.secici, 'seçicide (Tüm oyunlar)'); esit(kur.sabit, true, 'ilk ekranda (v583)'); esit(kur.yeni, 'gizlikelime', 'YENİ rozeti en yeni oyunda (v607 Bil Bakalım)');
    dogrula(kur.sifir, 'günün turu 12 saat kuralında'); esit(kur.kalici, false, 'zindan 12 saatte silinmez'); dogrula(kur.kabuk, 'kabuk oyunu');
    // saf kurallar
    const saf = await p.evaluate(async () => { await dagskEkYukle('dagsk-km-kup.js?v=5'); const I = _kbIc;
      const tip = [['X', 9], ['9', 9], ['8', 9], ['8', 7], ['5', 5], ['4', 5], ['M', 5]].map((a) => I.tipOf(a[0], a[1])).join(',');
      const can = [I.odaCan(7), I.devCan(7), I.odaCan(2), I.devCan(2), I.odaCan(30), I.devCan(30)].join();
      const K = I.yeniZindan(7), e1 = I.okUygula(K, 'X', 7), e2 = I.okUygula(K, '10', 7), e3 = I.okUygula(K, '1', 7);
      const r = { tip, can, e: [e1.vur, e2.vur, e2.oda, e3.vur].join(), k: [K.oda, K.kal, K.altin].join(), teklif: (K.teklif || []).length };
      K.teklif = ['uc', 'doz']; const k1 = I.kartUygula(K, 'uc'); r.uc = [k1.tip, K.kart.uc, K.teklif, I.hasarOf('iyi', K.kart), I.hasarOf('az', K.kart)].join();
      K.teklif = ['doz', 'mik']; const k2 = I.kartUygula(K, 'doz'); r.doz = [k2.tip, k2.vur, K.kal].join(); r.bos = I.kartUygula(K, 'doz');
      K.oda = 3; K.kal = 2; K.can = 17; const a0 = K.altin, e4 = I.okUygula(K, '9', 7); r.dev = [e4.dev, K.zin, K.oda, K.kal, K.altin - a0, K.kart.uc].join(); return r; });
    esit(saf.tip, 'guc,cift,az,iyi,iyi,az,iska', 'puan + seviye → vuruş');
    esit(saf.can, '8,17,6,12,20,40', 'can sınıf büyüklüğüne göre');
    esit(saf.e, '5,3,0,1', 'X 5, 10 üç küp; oda temizlenir; fazlası sonraki odaya geçmez'); esit(saf.k, '1,7,9', '2. oda, 7 küp kaldı, 9 altın'); esit(saf.teklif, 2, 'oda temizlenince 2 güç teklifi');
    esit(saf.uc, 'kart,1,,3,1', 'Üçlü ok: iyi ok 3 küp, zayıf ok yine 1'); esit(saf.doz, 'doz,3,4', 'Buldozer 3 küp ezer'); esit(saf.bos, null, 'teklif yokken güç seçilmez');
    esit(saf.dev, '1,1,0,9,22,0', 'Dev Küp: yeni zindan (biraz daha kalabalık), +20 altın, güçler sıfır');
    // v584 seviyeler: oda = 1 seviye; altın / bomba / kalkan / lav; dev yarı canda kızar; her seviyede kayıt ile olay listesi tutarlı
    const sv = await p.evaluate(() => { const I = _kbIc, Z = (zin, oda, can) => Object.assign(I.yeniZindan(7, zin), { oda, can, kal: can }), r = {};
      r.no = [I.seviyeOf(Z(0, 0, 8)), I.seviyeOf(Z(0, 3, 17)), I.seviyeOf(Z(1, 0, 9)), I.seviyeOf(Z(4, 3, 20))].join();
      let K = Z(0, 1, 8), e = I.okUygula(K, '10', 7); r.altin = [e.vur, K.altin].join(); // 3. küp altın: 3 + 5
      K = Z(0, 2, 8); e = I.okUygula(K, '8', 7); r.bomba = [e.vur, e.l.filter((x) => x.z).length, K.kal].join(); // 2. küp bomba: 2 + 2
      K = Z(1, 0, 9); e = I.okUygula(K, '3', 7); const e2 = I.okUygula(K, '3', 7); r.kalkan = [e.vur, e.kir, e2.vur, K.kal, K.kir].join();
      K = Z(1, 0, 9); e = I.okUygula(K, 'X', 7); r.delen = [e.kir, e.vur].join();
      K = Z(1, 1, 10); K.kal = 7; r.golem = ['3', '3', '3', 'X'].map((v) => { const q = I.okUygula(K, v, 7); return q.kir + ':' + q.vur + ':' + (K.kir || 0); }).join(' '); { const Q = Z(1, 1, 10); Q.kal = 7; r.golemX = I.okUygula(Q, 'X', 7).kir; }
      r.mek = [I.MEKAD.length, new Set([0, 1, 2, 3, 4].flatMap((w) => [0, 1, 2].map((o) => I.mekNo(w, o)))).size, new Set([5, 6, 7, 8, 9].flatMap((w) => [0, 1, 2].map((o) => I.mekNo(w, o)))).size, [0, 1, 2, 3, 4].filter((w) => I.mekNo(w, 1) === I.mekNo(w + 5, 1)).length].join();
      K = Z(3, 0, 10); e = I.okUygula(K, '9', 7); r.lav = [e.vur, e.kir].join();
      K = Z(0, 3, 16); K.kal = 9; e = I.okUygula(K, '8', 7); r.kiz = [e.kiz, I.okUygula(K, '8', 7).kiz].join();
      let bozuk = 0, en = 0; for (const n of [2, 7, 13, 30]) { const Q = I.yeniZindan(n); for (let k = 0; k < 900; k++) { const a = Q.kal, o = I.seviyeOf(Q), x = I.okUygula(Q, ['X', '9', '7', '3', 'M'][(k * 7 + n) % 5], 7), bit = x.oda != null || x.dev; if (x.vur < 0 || Q.kal < 1 || (!bit && a - x.vur !== Q.kal) || (bit && x.vur !== a) || I.seviyeOf(Q) !== o + (bit ? 1 : 0)) bozuk++; } en = Math.max(en, I.seviyeOf(Q)); } r.bozuk = bozuk; r.en = en > 40; return r; });
    esit(sv.no, '1,4,5,20', 'seviye numarası'); esit(sv.altin, '3,8', 'altın küp +5'); esit(sv.bomba, '5,3,3', 'bomba 2, alev canavarı 1 küp daha patlatır'); esit(sv.kalkan, '0,1,1,8,0', 'kalkan önce kırılır, sonra küp patlar'); esit(sv.delen, '0,7', 'süper ok kalkanı deler (5 + bomba 2)');
    esit(sv.golem.split(' ').slice(0, 3).join(' '), '1:0:1 1:0:2 0:1:0', 'golem iki kez çatlar, üçüncüde patlar'); esit(sv.golemX, 0, 'süper ok golemi deler'); esit(sv.mek, '15,15,15,0', '15 ayrı mekân; ikinci turda sıra değişir');
    esit(sv.lav, '5,1', 'lav küpü zincirleme (kalkanı da kırar)'); esit(sv.kiz, '1,', 'dev yarı canda bir kez kızar'); esit(sv.bozuk, 0, '3600 okta kayıt tutarlı, seviye birer birer artar'); dogrula(sv.en, '40. seviyeden sonra da sürer');
    const temizle = () => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_kural_kup', 'dag_km_kb_hiz'].forEach((a) => localStorage.removeItem(a)); Object.keys(localStorage).filter((a) => ['dag_km_kup_', 'dag_km_kbk_', 'dag_km_kbs_'].some((x) => a.indexOf(x + kn) === 0)).forEach((a) => localStorage.removeItem(a)); if (window._kbIc) { try { _kbIc.sinifSifirla(); } catch (e) { } } };
    await p.evaluate(temizle);
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 7); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('kup');
    });
    await p.waitForFunction(() => !!(window._kbIc && _kbIc.durum().uc && _kbIc.durum().d), null, { timeout: 40000, polling: 300 }).catch(async () => { throw new Error('3B açılmadı: ' + JSON.stringify(await p.evaluate(() => ({ t: _kmOyunAktifTema, d: window._kbIc && _kbIc.durum(), n: _kmOyunRosterCache.length, three: typeof THREE })))); });
    await p.waitForTimeout(1500);
    if (!(await p.isVisible('#kb-nasil'))) await p.click('button[data-kb="nasil"]');
    dogrula(await p.isVisible('#kb-nasil .kb-tablo'), 'nasıl oynanır kartı'); await p.screenshot({ path: O + '1-nasil.png' });
    await p.click('#kb-nasil [data-k="kapat"]'); esit(await p.locator('#kb-nasil').count(), 0, 'kart kapanır');
    const bas = await p.evaluate(() => ({ K: _kbIc.kal(), d: _kbIc.durum().d }));
    esit([bas.K.oda, bas.K.kal, bas.K.n].join(), '0,8,7', 'zindan 7 sporcuya göre'); esit([bas.d.oi, bas.d.hp, bas.d.kup].join(), '0,8,8', 'sahnede 8 kırmızı küp');
    await p.waitForTimeout(800); await p.screenshot({ path: O + '2-bos.png' });
    const seri = (oklar, hedef, hiz) => p.evaluate(async ([oklar, hedef, hiz]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef; _kbIc.hizSec(hiz || 1);
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      window.__sevKart = []; if (!window.__sevGoz) { window.__sevGoz = new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'kb-sev') window.__sevKart.push(n.textContent); }))); window.__sevGoz.observe(document.body, { childList: true, subtree: true }); }
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 900 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_kbIc.durum().kilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, gun: _kbIc.gun(), kal: _kbIc.kal(), d: _kbIc.durum(), sayi: document.getElementById('kb-sayi').textContent, altin: document.getElementById('kb-altin').textContent, sev: document.getElementById('kb-sev-no').textContent, sevKart: window.__sevKart.slice(), kart: document.querySelectorAll('#kb-kart button').length };
    }, [oklar, hedef, hiz]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 10 1 → 1. oda temiz (5+3), kafesten 3 arkadaş kurtulur, 2. odada 1 küp
    let cek = true; const ara = (async () => { for (let n = 0; n < 10 && cek; n++) { await p.waitForTimeout(1200); if (cek) await p.screenshot({ path: O + '3-' + String(n).padStart(2, '0') + '.png' }); } })();
    const r1 = await seri(['X', '10', '1'], idx[0]); cek = false; await ara;
    esit(r1.sonra, r1.once + 1, 'seri kayda yazıldı'); esit(r1.gun.atan[r1.key], 1, 'atan sayıldı'); esit([r1.kal.oda, r1.kal.kal, r1.kal.altin].join(), '1,7,9', 'oda + küp + altın');
    esit(r1.gun.ozgur.length, 4, 'atan + kafesten kurtulan 3 arkadaş'); esit(r1.gun.kup[r1.key], 9, 'sporcunun patlattığı küp');
    esit(r1.d.kilit, false, 'kilit açık'); esit([r1.d.d.oi, r1.d.d.hp, r1.d.d.kup].join(), '1,7,7', 'sahne 2. odada, 7 küp'); esit(r1.sayi, '7', 'küp sayacı'); esit(r1.altin, '9', 'altın sayacı'); esit(r1.sev, '2', 'üstte SEVİYE 2'); esit(r1.sevKart.length, 1, 'seviye kartı bir kez çıktı'); dogrula(/SEVİYE ATLADINIZ.*12.*Altın küp/.test(r1.sevKart[0]), 'kartta 1 → 2 ve yenilik: ' + r1.sevKart[0]); esit(r1.kart, 2, 'bekleyenlere 2 güç düğmesi');
    dogrula(r1.d.d.ekip >= 4, 'ekipte kurtulanlar var (' + r1.d.d.ekip + ')');
    const ag = await p.evaluate(() => _kbIc.durum().d.ag); dogrula(ag < 160, 'sahnede ağ sayısı az (' + ag + ')');
    await p.screenshot({ path: O + '4-kart.png' });
    // 2) geri al: zindan, gün ve sahne geri döner
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } const K = _kbIc.kal(), d = _kbIc.durum().d; return { atan: Object.keys(_kbIc.gun().atan).length, k: [K.oda, K.kal, K.altin, !!K.teklif].join(), sahne: [d.oi, d.hp].join() }; });
    if (ga !== 'kota') { esit(ga.atan, 0, 'geri al: atan silinir'); esit(ga.k, '0,8,0,false', 'geri al: zindan geri döner'); esit(ga.sahne, '0,8', 'geri al: sahne de döner'); }
    const r1b = await seri(['X', '10', '1'], idx[0], 4); esit([r1b.kal.oda, r1b.kal.kal].join(), '1,7', 'yeniden: 2. oda');
    // 3) bekleyenler güç seçer
    const kt = await p.evaluate(async () => { const K0 = _kbIc.kal(), b = [...document.querySelectorAll('#kb-kart button')].find((x) => x.dataset.k !== 'doz') || document.querySelector('#kb-kart button'), k = b.dataset.k; b.click();
      for (let i = 0; i < 80 && _kbIc.durum().kilit; i++) await new Promise((r) => setTimeout(r, 100)); const K = _kbIc.kal(); return { k, teklif: K.teklif, guc: K.kart[k] || 0, kal: K.kal, kal0: K0.kal, kutu: document.querySelectorAll('#kb-kart').length, yazi: document.getElementById('kb-guc').textContent }; });
    esit(kt.teklif, null, 'güç seçildi, teklif kapandı'); esit(kt.kutu, 0, 'güç kutusu kalktı');
    if (kt.k === 'doz') esit(kt.kal, kt.kal0 - 3, 'Buldozer 3 küp ezdi'); else { esit(kt.guc, 1, 'güç ekipte'); dogrula(kt.yazi.length > 0, 'güç altın kutusunda yazılı: ' + kt.yazi); }
    // Buldozer: sahnede kısa hareket, kilit açılır, sahne kayıtla aynı
    const dz = await p.evaluate(async () => { const kn = _kmAktifKonum || 'varsayilan', K = _kbIc.kal(); K.teklif = ['doz', 'uc']; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); const k0 = K.kal; _kbIc.hizSec(4); document.querySelector('#kb-kart [data-k="doz"]').click();
      for (let i = 0; i < 80 && _kbIc.durum().kilit; i++) await new Promise((r) => setTimeout(r, 100)); const L = _kbIc.kal(), d = _kbIc.durum(); return { fark: k0 - L.kal, kilit: d.kilit, esit: d.d.hp === L.kal && d.d.oi === L.oda }; });
    esit(dz.fark, 3, 'Buldozer: 3 küp'); esit(dz.kilit, false, 'Buldozer sonrası kilit açık'); dogrula(dz.esit, 'Buldozer sonrası sahne kayıtla aynı');
    // 4) ıska: M M M → küp aynı
    const o2 = await p.evaluate(() => _kbIc.kal().kal);
    const r2 = await seri(['M', 'M', 'M'], idx[1], 2); esit(r2.kal.kal, o2, 'ıska küp patlatmaz, ceza da yok');
    // 5) hız: düğmeler görünür, Turbo kısa; ⏭ Geç hemen bitirir, sonuç aynı
    dogrula(await p.isVisible('#kb-ust [data-kb="hiz"][data-h="4"]'), 'hız düğmeleri görünür'); esit(await p.isVisible('#kb-ust .kb-gec'), false, 'Geç yalnız hareket sürerken');
    await p.click('#kb-ust [data-kb="hiz"][data-h="4"]'); esit(await p.getAttribute('#kb-ust [data-kb="hiz"][data-h="4"]', 'aria-pressed'), 'true', 'Turbo seçildi');
    const sure = await p.evaluate(async () => { const s = _kmOyunRosterCache[0], o = {}, sifir = () => { const kn = _kmAktifKonum || 'varsayilan', K = _kbIc.kal(); K.kal = 20; K.can = 20; K.oda = 0; K.teklif = null; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); };
      const kos = async (h) => { sifir(); _kbIc.hizSec(h); const t = performance.now(); await new Promise((ok) => kbSeri(s, 0, ['8', '8', '8'], ok)); return performance.now() - t; }; o.n = await kos(1); o.t = await kos(4);
      sifir(); const a = _kbIc.kal().kal, t = performance.now(), q = new Promise((ok) => kbSeri(s, 0, ['X', '7', '1'], ok)); await new Promise((r) => setTimeout(r, 400)); o.gor = getComputedStyle(document.querySelector('#kb-ust .kb-gec')).display; document.querySelector('#kb-ust .kb-gec').click(); await q; o.g = performance.now() - t;
      const L = _kbIc.kal(), d = _kbIc.durum(); o.fark = a - L.kal; o.sahne = d.d.hp === L.kal && d.d.oi === L.oda && !d.kilit;
      sifir(); { const kn = _kmAktifKonum || 'varsayilan', K = _kbIc.kal(); K.kal = 2; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); } const q2 = new Promise((ok) => kbSeri(s, 0, ['X'], ok)); await new Promise((r) => setTimeout(r, 300)); document.querySelector('#kb-ust .kb-gec').click(); await q2; o.gecKart = (document.getElementById('kb-sev') || {}).textContent || ''; return o; });
    dogrula(/SEVİYE ATLADINIZ/.test(sure.gecKart), 'Geç ile de seviye atladığı görünür');
    dogrula(sure.t < sure.n * 0.5, 'Turbo hızlı: ' + JSON.stringify(sure)); esit(sure.gor, 'block', 'hareket sürerken Geç görünür'); dogrula(sure.g < 1500, 'Geç hemen bitirir'); dogrula(sure.fark >= 7, 'Geç sonucu değiştirmez (' + sure.fark + ')'); dogrula(sure.sahne, 'Geç sonrası sahne kayıtla aynı');
    log('seri süresi sn: normal ' + (sure.n / 1000).toFixed(1) + ' · turbo ' + (sure.t / 1000).toFixed(1));
    // 6) Dev Küp: yıkılınca Buz mağarası, ekip yeni zindanın başında
    const dv = await p.evaluate(async () => { const kn = _kmAktifKonum || 'varsayilan', K = _kbIc.kal(); K.oda = 3; K.kal = 4; K.can = 17; K.teklif = null; K.kart = { uc: 1, bomba: 0, mik: 0 }; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbSahneKur();
      for (let i = 0; i < 60 && !(_kbIc.durum().d && _kbIc.durum().d.ad !== undefined); i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 400)); const once = _kbIc.durum().d; _kbIc.hizSec(2);
      const s = _kmOyunRosterCache[0], a0 = K.altin; await new Promise((ok) => kbSeri(s, 0, ['X'], ok)); const L = _kbIc.kal(), d = _kbIc.durum().d; return { once: [once.oi, once.hp].join(), k: [L.zin, L.oda, L.kal, L.kart.uc].join(), altin: L.altin - a0, sahne: [d.zin, d.oi, d.hp, d.tema].join(), sev: [d.sev, d.kademe].join(), cad: document.getElementById('kb-zad').textContent }; });
    esit(dv.once, '3,4', 'Dev Küp odası kuruldu'); esit(dv.k, '1,0,9,0', 'yeni zindan, güçler sıfır'); esit(dv.altin, 4 * 1 + 20, 'Dev Küp +20 altın'); esit(dv.sahne, '1,0,9,Buz mağarası', 'sahne Buz mağarasında'); esit(dv.sev, '5,1', 'seviye 5, ekip gümüş yay aldı'); dogrula(/Buz mağarası/.test(dv.cad), 'üstte zindan adı: ' + dv.cad);
    await p.waitForTimeout(1200); await p.screenshot({ path: O + '5-buz.png' });
    // 6b) her dünyada, her odada: gerçek oklar; sahne kayıtla aynı kalır (bomba, kalkan, lav, uçan, zıpzıp, devler)
    const gez = await p.evaluate(async () => { const kn = _kmAktifKonum || 'varsayilan', s = _kmOyunRosterCache[0], kotu = []; let enAg = 0, enCagri = 0; _kbIc.hizSec(4);
      for (let zin = 0; zin < 6; zin++) for (let oda = 0; oda < 4; oda++) { const K = _kbIc.yeniZindan(7, zin); K.oda = oda; K.can = K.kal = oda === 3 ? 17 : 10; if (oda === 3) K.kal = 11; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle();
        const ok = await new Promise((r) => { setTimeout(() => r(0), 25000); kbSeri(s, 0, oda === 3 ? ['9', '3'] : ['3', '8', '3'], () => r(1)); }); const L = _kbIc.kal(), d = _kbIc.durum(); enAg = Math.max(enAg, d.d.ag); enCagri = Math.max(enCagri, d.d.cagri);
        if (!ok || d.kilit || d.d.hp !== L.kal || d.d.oi !== L.oda || d.d.zin !== L.zin || (L.oda < 3 && d.d.kup !== L.kal)) kotu.push([zin, oda, ok, L.kal, d.d.hp, d.d.kup].join(':')); }
      return { kotu, enAg, enCagri }; });
    esit(gez.kotu.join(' '), '', '24 odada sahne = kayıt'); log('en çok ağ ' + gez.enAg + ' · çizim ' + gez.enCagri); dogrula(gez.enCagri < 190, 'çizim sayısı az (' + gez.enCagri + ')');
    for (const [zin, oda, ad] of [0, 1, 2, 3, 4].flatMap((w) => [0, 1, 2, 3].map((o) => [w, o, 'm' + (w * 4 + o + 1)]))) {
      await p.evaluate(([zin, oda]) => { const K = _kbIc.yeniZindan(7, zin, 120); K.oda = oda; K.can = K.kal = oda === 3 ? 20 : 12; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); }, [zin, oda]);
      await p.waitForTimeout(1200); await p.screenshot({ path: O + '9-' + ad + '.png' });
    }
    for (const [sev, yd, ad] of [[5, true, 'dunya'], [8, false, 'dev'], [10, false, 'oda']]) { await p.evaluate(([a, b]) => _kbIc.sevGoster(a, b, 3), [sev, yd]); await p.waitForTimeout(1300); await p.screenshot({ path: O + 'kart-' + ad + '.png' }); await p.waitForTimeout(2000); esit(await p.locator('#kb-sev').count(), 0, 'seviye kartı kendiliğinden kalkar'); }
    { await p.evaluate(() => { const K = _kbIc.yeniZindan(7, 3, 9); K.oda = 1; K.can = K.kal = 14; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); _kbIc.hizSec(1); window.__sb = 0; kbSeri(_kmOyunRosterCache[0], 0, ['3'], () => { window.__sb = 1; }); }); for (let n = 0; n < 30 && !(await p.evaluate(() => window.__sb)); n++) { await p.waitForTimeout(60); await p.screenshot({ path: O + 't-' + String(n).padStart(2, '0') + '.png' }); } await p.waitForFunction(() => window.__sb, null, { timeout: 15000 }); }
    await p.evaluate(() => { const K = _kbIc.yeniZindan(7, 1, 40); localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); kbGuncelle(); });
    // 6c) v585 sandık + harita
    const sd1 = await p.evaluate(() => { const I = _kbIc, K = I.yeniZindan(7, 0); const r = { yok: I.sandikAc(K) }; K.oda = 3; K.kal = 1; K.can = 17; const e = I.okUygula(K, '9', 7); r.dev = [e.sandik, K.sandik].join();
      const tur = []; K.altin = 0; tur.push(I.ESYA[I.sandikAc(K)][0]); K.altin = 450; while (I.sandikVar(K)) tur.push(I.ESYA[I.sandikAc(K)][0]); r.dort = new Set(tur).size; r.altin = K.altin; K.altin = 5000; while (I.sandikAc(K)); r.hepsi = [K.esya.length, new Set(K.esya).size, K.altin].join(); return r; });
    esit(sd1.yok, null, 'sandık yokken açılmaz'); esit(sd1.dev, '1,1', 'dev yenilince 1 sandık'); esit(sd1.dort, 4, 'ilk 4 sandık 4 ayrı tür'); esit(sd1.altin, 0, '150 altınla sandık'); esit(sd1.hepsi, '16,16,' + (5000 - 12 * 150), '16 eşya, tekrar yok, sonra altın harcanmaz');
    const kurK = (o) => p.evaluate((o) => { const K = Object.assign(_kbIc.yeniZindan(7, o.zin || 0, o.altin || 0), { esya: [] }, o); if (o.oda) K.can = K.kal = 12; localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); _kbIc.hizSec(1); kbGuncelle(); }, o);
    await kurK({ zin: 1, oda: 1, sandik: 1 }); await p.waitForTimeout(600); await p.screenshot({ path: O + 's1-hazir.png' }); await p.click('#kb-sandik button'); await p.waitForTimeout(1100); await p.screenshot({ path: O + 's2-sandik.png' });
    await p.waitForSelector('#kb-sev em', { timeout: 9000 }); await p.waitForTimeout(700); await p.screenshot({ path: O + 's3-kart.png' });
    await p.waitForFunction(() => !_kbIc.durum().kilit, null, { timeout: 9000 }); const s2 = await p.evaluate(() => { const K = _kbIc.kal(), d = _kbIc.durum().d; return { n: K.esya.length, sandik: K.sandik, kutu: document.querySelectorAll('#kb-sandik').length, giyili: !!(d.ek.replace('|', '') || d.evcil || d.iz) }; });
    esit([s2.n, s2.sandik, s2.kutu, s2.giyili].join(), '1,0,0,true', 'sandık açıldı, eşya sahnede');
    // Geç: eşya yine gelir, kart yine görünür; sandık sürerken seri gelirse takılmaz
    await kurK({ zin: 1, oda: 1, sandik: 2 }); await p.click('#kb-sandik button'); await p.waitForTimeout(300); await p.click('#kb-ust .kb-gec'); esit(await p.evaluate(() => [_kbIc.kal().esya.length, _kbIc.durum().kilit, document.querySelectorAll('#kb-sev em').length].join()), '1,false,1', 'Geç ile sandık');
    const ust = await p.evaluate(async () => { document.querySelector('#kb-sandik button').click(); await new Promise((r) => setTimeout(r, 300)); const ok = await new Promise((r) => { setTimeout(() => r(0), 20000); kbSeri(_kmOyunRosterCache[0], 0, ['8'], () => r(1)); }); const K = _kbIc.kal(), d = _kbIc.durum(); return [ok, K.esya.length, d.kilit, d.d.hp === K.kal].join(); }); esit(ust, '1,2,false,true', 'sandık sürerken gelen seri');
    for (const [ad, es] of [['a', ['tac', 'pkirmizi', 'igok', 'kedi', 'kopek', 'ejder', 'tavsan']], ['b', ['sihir', 'prenk', 'iates', 'ejder']], ['c', ['kovboy', 'pmor', 'kedi']], ['d', ['parti', 'tavsan']], ['e', ['pervane', 'pkirmizi']]]) { await kurK({ zin: 'abcde'.indexOf(ad), oda: 1, esya: es }); await p.waitForTimeout(1300); await p.screenshot({ path: O + 'e-' + ad + '.png' }); }
    await kurK({ zin: 1, oda: 2, esya: ['tac', 'kedi', 'igok'] }); await p.click('.kb-rozet'); await p.waitForTimeout(500); dogrula(/7\. seviye/.test(await p.textContent('#kb-nasil h3')), 'haritada 7. seviye'); esit(await p.locator('#kb-nasil .kb-dny i').count(), 20, 'haritada 20 seviye'); esit(await p.locator('#kb-nasil .kb-dny i.t').count(), 6, '6 seviye geçildi'); await p.screenshot({ path: O + 'h1.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1200); await p.screenshot({ path: O + 'h2-tel.png' }); await p.click('#kb-nasil [data-k="kapat"]'); await p.setViewportSize({ width: 1280, height: 720 });
    const oto = await p.evaluate(async () => { const a = _kbIc.A_GUN(), g = _kbIc.gun(); delete g.harita; g.bas = 7; localStorage.setItem(a, JSON.stringify(g)); kbSahneKur(); const h = (document.querySelector('#kb-nasil h3') || {}).textContent; kbSahneKur(); return [h, document.querySelectorAll('#kb-nasil').length]; });
    dogrula(/grubu: geçen ders 7\. seviyede kaldınız/.test(oto[0]), 'ders başında harita kendiliğinden: ' + oto[0]); esit(oto[1], 0, 'günde bir kez');
    await p.waitForFunction(() => !!_kbIc.durum().d, null, { timeout: 20000 }); await p.waitForTimeout(500);
    // 7) yeniden kurunca kaldığı yer
    const yn = await p.evaluate(async () => { kbSahneKur(); for (let i = 0; i < 60 && !_kbIc.durum().d; i++) await new Promise((r) => setTimeout(r, 100)); await new Promise((r) => setTimeout(r, 300)); const K = _kbIc.kal(), d = _kbIc.durum().d; return { ok: d.oi === K.oda && d.hp === K.kal && d.zin === K.zin, tuval: document.querySelectorAll('#km-oyun-panel-kup canvas').length }; });
    dogrula(yn.ok, 'yeniden açınca kaldığı yerden'); esit(yn.tuval, 1, 'tek tuval');
    // 8) herkes atınca tur
    await p.evaluate(() => { const g = _kbIc.gun(); g.tur = 1; g.atan = {}; g.ozgur = []; localStorage.setItem(_kbIc.A_GUN(), JSON.stringify(g)); kbGuncelle(); });
    for (const j of idx) await seri([['8', '6', '4'], ['9', '7', '3'], ['5', 'X', 'M']][j % 3], j, 4);
    esit(await p.evaluate(() => _kbIc.gun().tur), 2, 'herkes atınca 2. tur');
    await p.waitForTimeout(2500); await p.screenshot({ path: O + '6-tur2.png' });
    const cakis = await p.evaluate(() => { const d = document.querySelector('#km-oyun-wrap .km-oyun-dok').getBoundingClientRect(); return [...document.querySelectorAll('#kb-ust .kb-kutu, #kb-ust .kb-dug')].filter((k) => { const r = k.getBoundingClientRect(); return r.width && r.left < d.right - 2 && r.right > d.left + 2 && r.top < d.bottom - 2 && r.bottom > d.top + 2; }).length; });
    esit(cakis, 0, '1280×720: kutular Skor Gir panelinin altında değil');
    // 9) büyük ekran + telefon
    await p.setViewportSize({ width: 1920, height: 1080 }); await p.waitForTimeout(2500); await p.screenshot({ path: O + '7-tv.png' }); await p.evaluate(() => _kbIc.sevGoster(9, true, 2.5)); await p.waitForTimeout(1200); await p.screenshot({ path: O + '7-tv-kart.png' }); await p.waitForTimeout(1500);
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2500);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '8-tel.png' }); await p.evaluate(() => _kbIc.sevGoster(6, false, 2.5)); await p.waitForTimeout(1200); await p.screenshot({ path: O + '8-tel-kart.png' }); await p.waitForTimeout(1500);
    await p.setViewportSize({ width: 1280, height: 720 });
    // 10) WebGL yok → sade görünümde de seri işler
    const sd = await p.evaluate(async () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t) { return /webgl/.test(t) ? null : g.apply(this, arguments); };
      try { const kod = await (await fetch('/dagsk-km-kup.js?v=5')).text(); (0, eval)(kod); { const K = _kbIc.yeniZindan(7); localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); } kbSahneKur(); await new Promise((r) => setTimeout(r, 500)); const a = _kbIc.kal().altin; const bitti = await new Promise((ok) => { setTimeout(() => ok(false), 9000); kbSeri(_kmOyunRosterCache[0], 0, ['X', '1', 'M'], () => ok(true)); }); return { sade: _kbIc.durum().sade, uc: _kbIc.durum().uc, bitti, fark: _kbIc.kal().altin - a }; } finally { HTMLCanvasElement.prototype.getContext = g; } });
    esit(sd.sade, true, 'sade görünüm'); esit(sd.uc, false, '3B açılmadı'); esit(sd.bitti, true, 'sade görünümde seri biter'); dogrula(sd.fark >= 6, 'sade görünümde kurallar aynı (' + sd.fark + ' altın)');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tema + seçici · saf kurallar · gerçek seri + kafes · geri al · güç + Buldozer · ıska · hız/Geç · Dev Küp · kaldığı yer · tur · 1280/1920/390 · WebGL yok');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; Object.keys(localStorage).filter((a) => ['dag_km_kup_', 'dag_km_kbk_', 'dag_km_kbs_'].some((x) => a.indexOf(x + kn) === 0)).forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
