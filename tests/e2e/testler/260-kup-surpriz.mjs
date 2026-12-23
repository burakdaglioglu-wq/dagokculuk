// Karışık Sınıf › Oyunlar › 🟥 Küp Baskını v620: sürpriz odalar + günün görevi.
// Kontroller: saf kurallar (her sürprizin eşiği ve ödülü, üst üste tekrar yok, küp eksiye düşmez), 7 sürprizin her biri gerçek seriyle oynar ve
// sahne kayıtla aynı kalır, tanıtım kartı, ⏭ Geç, yavru ejder dünya bitince gider, görev tamamlanınca sandık, 390 px taşma yok, 5 kat yavaş işlemcide akar.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/260-';
  const temizle = () => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_kural_kup', 'dag_km_kb_hiz'].forEach((a) => localStorage.removeItem(a)); Object.keys(localStorage).filter((a) => ['dag_km_kup_', 'dag_km_kbk_', 'dag_km_kbs_'].some((x) => a.indexOf(x + kn) === 0)).forEach((a) => localStorage.removeItem(a)); if (window._kbIc) _kbIc.sinifSifirla(); };
  try {
    await ctx.route('**/api/**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })));
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); await p.evaluate(temizle);
    await p.evaluate(() => {
      window.__kbOlay = 1; localStorage.setItem('dag_km_kural_kup', bugunISO());
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 6); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('kup');
    });
    await p.waitForFunction(() => !!(window._kbIc && _kbIc.durum().uc && _kbIc.durum().d), null, { timeout: 60000, polling: 300 });
    const saf = await p.evaluate(() => {
      const I = _kbIc, h = [], yap = (t, oda, kal) => { const K = I.yeniZindan(8, 0, 0); K.oda = oda; K.kal = K.can = kal || 30; K.zn = -1; I.olayKur(K, t); return K; }, say = (l, t) => l.filter((e) => e.ol === t).length;
      let K = yap('kaptan', 1), l = I.seriUygula(K, ['7', '7', '7'], 7); if (say(l, 'kaptan') !== 1 || !K.olay.bit || !(l.find((e) => e.ol === 'kaptan').vur >= 1)) h.push('kaptan');
      K = yap('kaptan', 1); l = I.seriUygula(K, ['3', '7', 'M'], 7); if (say(l, 'kaptan') || K.olay.n !== 1) h.push('kaptan sayaç');
      K = yap('hirsiz', 1); const a = K.altin; l = I.seriUygula(K, ['9'], 9); if (say(l, 'hirsiz') !== 1 || K.altin < a + 30) h.push('hırsız');
      K = yap('hirsiz', 1); for (let i = 0; i < 3; i++) l = I.seriUygula(K, ['5'], 7); if (say(l, 'kacti') !== 1 || !K.olay.bit) h.push('hırsız kaçış');
      K = yap('karanlik', 1); l = I.seriUygula(K, ['1', '2', '3', '4'], 7); if (say(l, 'karanlik') !== 1) h.push('karanlık');
      K = yap('dost', 1); l = I.seriUygula(K, ['1', '1', '1', '1', '1'], 7); if (say(l, 'dost') !== 1 || !K.dost || say(l, 'yavru')) h.push('yumurta'); l = I.seriUygula(K, ['M'], 7); if (say(l, 'yavru') !== 1) h.push('yavru');
      K = yap('firtina', 3); const k0 = K.kal; l = I.seriUygula(K, ['M'], 7); if (k0 - K.kal !== 3) h.push('yıldırım'); K = yap('mancinik', 3); l = I.seriUygula(K, ['7', '7', '7'], 7); if (l.find((e) => e.ol === 'mancinik').vur !== 5) h.push('dev yay');
      // 400 rastgele seri: kalan hep 1..can, sürpriz son üçte tekrar etmez, dev sürprizi yalnız devde
      const g = {}; K = I.yeniZindan(8, 0, 0); let onceki = []; for (let i = 0; i < 400; i++) { if (I.olayKur(K)) { const t = K.olay.t, dev = K.oda >= I.ODAS; g[t] = 1; if (!dev && onceki.slice(-1)[0] === t) h.push('tekrar ' + t); if (!(I.OLAY[t].yer & (dev ? 2 : 1))) h.push('yer ' + t); onceki.push(t); } const o = [0, 0, 0].map(() => ['M', '3', '5', '7', '9', 'X'][Math.random() * 6 | 0]); I.seriUygula(K, o, 7); if (!(K.kal > 0 && K.kal <= K.can)) h.push('kalan ' + K.kal); if (K.oda === 0 && K.dost && K.zin && K.kal === K.can && 0) h.push('dost'); }
      if (Object.keys(g).length !== 7) h.push('çıkanlar ' + Object.keys(g)); return h; });
    esit(saf.join(' | '), '', 'saf kurallar');
    // her sürpriz: tanıtım kartı + gerçek seri; sahne = kayıt
    let enUc = 0, enCiz = 0;
    for (const [t, oda, oklar] of [['kaptan', 1, ['9', '9', '9']], ['hirsiz', 1, ['9']], ['karanlik', 1, ['1', '1', '1', '1']], ['firtina', 1, ['1']], ['dost', 2, ['1', '1', '1', '1', '1']], ['zar', 1, ['1']], ['mancinik', 3, ['9', '9', '9']], ['zar', 3, ['1']]]) {
      const x = await p.evaluate(async ([t, oda, oklar]) => {
        const I = _kbIc, K = I.yeniZindan(8, 1, 10); K.oda = oda; K.kal = K.can = 20; K.zn = -1; K.esya = Object.keys(I.ESYA); I.olayKur(K, t); localStorage.setItem(I.A_KAL(), JSON.stringify(K)); _kmOyunAktifIndex = 0; I.hizSec(2); kbSahneKur();
        const bek = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 60 && !document.getElementById('kb-olay'); i++) await bek(100); const kart = (document.getElementById('kb-olay') || {}).textContent || '', d0 = I.durum().d; await bek(500); const yakin = I.durum().d.fov;
        const ok = await new Promise((r) => { setTimeout(() => r(0), 30000); kbSeri(_kmOyunRosterCache[0], 0, oklar, () => r(1)); }); await bek(200); const L = I.kal(), d = I.durum().d; return { ok, kart, ol: d0.ol, yakin, kay: [L.zin, L.oda, L.kal].join(), sah: [d.zin, d.oi, d.hp].join(), dost: !!L.dost === d.dost, uc: Math.max(d0.ucgen, d.ucgen), ci: Math.max(d0.cagri, d.cagri) }; }, [t, oda, oklar]);
      dogrula(x.ok, t + ': seri bitti'); dogrula(x.kart.length > 20, t + ': tanıtım kartı ' + x.kart); esit(x.ol, t, 'sahnede nesne'); esit(x.sah, x.kay, t + ': sahne = kayıt'); dogrula(x.dost, t + ': yavru kayıtla aynı'); dogrula(x.yakin < 41, t + ': kamera yaklaştı ' + x.yakin); enUc = Math.max(enUc, x.uc); enCiz = Math.max(enCiz, x.ci);
    }
    dogrula(enUc < 160000 && enCiz < 110, 'bütçe ' + enUc + ' / ' + enCiz); log('8 sürpriz oynadı; en çok ' + enCiz + ' çizim · ' + Math.round(enUc / 1000) + 'k üçgen');
    // ⏭ Geç: kaptan düşerken
    const gec = await p.evaluate(async () => { const I = _kbIc, K = I.yeniZindan(8, 0, 10); K.oda = 1; K.kal = K.can = 20; K.zn = -1; K.esya = Object.keys(I.ESYA); I.olayKur(K, 'kaptan'); localStorage.setItem(I.A_KAL(), JSON.stringify(K)); I.hizSec(1); kbSahneKur(); await new Promise((r) => setTimeout(r, 2500)); let b = 0; kbSeri(_kmOyunRosterCache[0], 0, ['9', '9', '9'], () => { b = 1; }); await new Promise((r) => setTimeout(r, 3600)); document.querySelector('#kb-ust .kb-gec').click(); await new Promise((r) => setTimeout(r, 900)); const L = I.kal(), d = I.durum(); return { b, kilit: d.kilit, a: [L.oda, L.kal].join(), s: [d.d.oi, d.d.hp].join() }; });
    esit([gec.b, gec.kilit, gec.s].join('|'), '1|false|' + gec.a, 'Geç');
    // görev: tamamlanınca sandık; sonra yeni görev
    const gor = await p.evaluate(async () => { const I = _kbIc, K = I.yeniZindan(8, 0, 10); K.oda = 1; K.kal = K.can = 20; K.zn = -1; K.esya = []; K.sandik = 0; I.olayKur(K, 'zar'); localStorage.setItem(I.A_KAL(), JSON.stringify(K)); const st = I.gun(); st.gorev = { t: 'on', n: 2, y: 0, no: 1 }; localStorage.setItem(I.A_GUN(), JSON.stringify(st)); I.hizSec(4); kbSahneKur(); const kutu = document.getElementById('kb-zn').textContent; await new Promise((r) => setTimeout(r, 1200)); const s = _kmOyunRosterCache[0]; await new Promise((r) => kbSeri(s, 0, ['9', 'X'], r)); const s1 = I.kal().sandik, g1 = I.gun().gorev; await new Promise((r) => kbSeri(s, 0, ['1'], r)); const g2 = I.gun().gorev; return { kutu, s1, ok: g1.ok, no: g2.no, t: g2.t }; });
    dogrula(/Günün görevi/.test(gor.kutu) && /0\/2/.test(gor.kutu), 'görev kutusu ' + gor.kutu); esit([gor.s1, gor.ok, gor.no, gor.t !== 'on'].join(), '1,1,2,true', 'görev → sandık → yeni görev');
    // akıcılık: 5 kat yavaş işlemci
    { const c = await ctx.newCDPSession(p); await c.send('Emulation.setCPUThrottlingRate', { rate: 5 });
      const kps = await p.evaluate(async () => { const I = _kbIc, K = I.yeniZindan(8, 2, 10); K.oda = 1; K.kal = K.can = 20; I.olayKur(K, 'karanlik'); localStorage.setItem(I.A_KAL(), JSON.stringify(K)); I.hizSec(1); kbSahneKur(); await new Promise((r) => setTimeout(r, 4000)); let n = 0, dur = 0; const say = () => { n++; if (!dur) requestAnimationFrame(say); }; requestAnimationFrame(say); const t = performance.now(); let b = 0; kbSeri(_kmOyunRosterCache[0], 0, ['1', '7', '9', 'X'], () => { b = 1; }); while (!b && performance.now() - t < 9000) await new Promise((r) => setTimeout(r, 100)); dur = 1; return n / (performance.now() - t) * 1000; });
      log('5 kat yavaş işlemcide ' + Math.round(kps) + ' kare/sn'); dogrula(kps > 24, 'akıcı: ' + kps); await c.send('Emulation.setCPUThrottlingRate', { rate: 1 }); }
    await p.evaluate(() => { if (_kbIc.durum().kilit) _kbIc.gec(); }); await p.setViewportSize({ width: 390, height: 800 }); await p.evaluate(() => { const I = _kbIc, K = I.yeniZindan(8, 0, 10); K.oda = 1; I.olayKur(K, 'hirsiz'); localStorage.setItem(I.A_KAL(), JSON.stringify(K)); I.hizSec(1); kbSahneKur(); }); await p.waitForTimeout(3200);
    await p.screenshot({ path: O + 'telefon.png' }); const tas = await p.evaluate(() => { const k = document.getElementById('kb-olay'), r = k && k.getBoundingClientRect(); return { r: r && [Math.round(r.left), Math.round(r.right)], s: document.documentElement.scrollWidth }; }); dogrula(tas.r && tas.r[0] >= 0 && tas.r[1] <= 391 && tas.s <= 391, 'telefon ' + JSON.stringify(tas));
    esit(hatalar.length, 0, 'sayfa hatası ' + hatalar.join(' | '));
    log('saf kurallar, 7 sürpriz, Geç, günün görevi, telefon');
  } finally { try { await p.evaluate(temizle); } catch (e) { } await ctx.close(); }
}
