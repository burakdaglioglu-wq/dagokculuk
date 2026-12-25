// ⛵ Fırtına Kupası (v604): yağmurlu gecede yelkenli yarışı. Kontroller: tema açılır, 3B sahne kurulur (deniz, tekneler), seri teknesini
// ilerletir (X +14, 10 +12, ıska −2), seri sırasında kamera tekneye geçer, ⏭ Geç seriyi bitirir, kısa yarışta biri finiş geçince tur
// herkes atana kadar sürer, eşit turda en uzak kazanır (kutlama + sonuç kartı), geri al, çizim / üçgen bütçesi, 390 px.
// v615: tur havası (1. tur sakin, art arda aynısı yok), rüzgâr kapısı +3, yunus yardımı +4 (en geride ve uzakta), geçiş, tur kartı, fişek, 12 tekne bütçesi.
// v616: 10 tekne + renk + amblem seçimi (pencere, kalıcılık, Skor Gir altında kalmama, seri sırasında kilit), hepsi kurulur.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/252-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { window.kyDepoSenkron = () => Promise.resolve(); }); await karisikSinifArac(p, 'oyunlar'); // tekne seçimi sunucuya gitmesin
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_fr_' + kn, 'dag_km_fr_hiz', 'dag_km_fr_ayar', 'dag_km_fr_tekne', 'dag_km_kalici'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_firtina', bugunISO());
      localStorage.setItem('dag_km_fr_ayar', JSON.stringify({ boy: 'kisa' }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(); const vr = kmOyunListe().map((x) => ({ g: x.g, ad: x.ad })); _kmListe = vr.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('firtina');
    });
    await p.waitForFunction(() => !!(window._frIc && _frIc.durum().d && _frIc.durum().d.n), null, { timeout: 40000, polling: 300 });
    await p.evaluate(() => { const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'); if (d) { d.style.left = 'auto'; d.style.right = '12px'; d.style.top = 'auto'; d.style.bottom = '12px'; } }); await p.waitForTimeout(1500);
    let d = await p.evaluate(() => _frIc.durum().d); esit(d.n, 3, '3 tekne'); dogrula(d.cagri < 130, 'çizim: ' + d.cagri); dogrula(d.ucgen < 160000, 'üçgen: ' + d.ucgen);
    await p.screenshot({ path: O + '1-genel.png' });
    esit(await p.evaluate(() => _frIc.gun().hedef), 60, 'kısa yarış 60 mil');
    // tekne seçimi
    esit(new Set(d.tekneler.map((x) => x.split('|')[0])).size, 3, 'seçmeyenlere ayrı tekneler: ' + d.tekneler.join(' '));
    await p.locator('[data-fr=tekneler]').click(); await p.waitForSelector('.fr-tek .fr-grid img'); esit(await p.locator('.fr-grid [data-fr=tur]').count(), 9, '9 tekne'); esit(await p.locator('.fr-grid img').count(), 9, '9 önizleme');
    await p.locator('.fr-kisi button').nth(1).click(); await p.locator('.fr-grid [data-t=kopek]').click(); await p.locator('.fr-sec [data-r="#e5202b"]').click(); await p.locator('.fr-sec [data-a="🔥"]').click(); await p.waitForTimeout(500);
    d = await p.evaluate(() => _frIc.durum().d); esit(d.tekneler[1], 'kopek|#e5202b|🔥', 'seçim sahnede'); await p.screenshot({ path: O + '7-secim.png' });
    const ort = await p.evaluate(() => { const a = document.querySelector('.fr-tek > div').getBoundingClientRect(), k = document.querySelector('#km-oyun-wrap .km-oyun-dok').getBoundingClientRect(); return a.right > k.left + 1 && a.bottom > k.top + 1 && a.left < k.right; }); dogrula(!ort, 'pencere Skor Gir altında kalmıyor');
    await p.locator('.fr-tek [data-fr=kapat]').click(); await p.evaluate(() => frSahneKur()); await p.waitForFunction(() => !!(_frIc.durum().d && _frIc.durum().d.n), null, { timeout: 20000, polling: 200 }); esit(await p.evaluate(() => _frIc.durum().d.tekneler[1]), 'kopek|#e5202b|🔥', 'seçim kalıcı'); await p.waitForTimeout(2500); await p.screenshot({ path: O + '8-secili.png' });
    // saf kurallar: hava kartları
    const saf = await p.evaluate(() => { const I = _frIc, st = { tohum: 12345 }, h = []; for (let t = 1; t <= 20; t++) h.push(I.havaOf(st, t)); return { h, x: I.milOf('X', 'simsek'), on: I.milOf('10', 'simsek'), m: I.milOf('M', 'dalga'), m0: I.milOf('M'), a: I.milOf('8', 'arka'), a2: I.milOf('5', 'arka'), k: I.milOf('3', 'akinti'), k2: I.milOf('7', 'akinti'), b: [I.bolumOf(0, 60), I.bolumOf(15, 60), I.bolumOf(44, 60), I.bolumOf(59, 60)].join() }; });
    esit(saf.h[0], 'sakin', '1. tur sakin'); dogrula(saf.h.every((x, i) => i === 0 || x !== saf.h[i - 1]), 'art arda aynı hava yok: ' + saf.h.join()); dogrula(new Set(saf.h).size >= 4, 'havalar çeşitli');
    esit([saf.x, saf.on, saf.m, saf.m0, saf.a, saf.a2, saf.k, saf.k2].join(), '20,15,-5,-2,10,5,5,7', 'hava mil kuralları'); esit(saf.b, '0,1,2,3', 'bölümler');
    const ser = (j, l, bekle) => p.evaluate(async ([j, l, bekle]) => { const s = _kmOyunRosterCache[j]; let b = false; frSeri(s, j, l, () => { b = true; }); if (!bekle) return true; for (let i = 0; i < 200 && !b; i++) await new Promise((r) => setTimeout(r, 100)); return b; }, [j, l, bekle]);
    // 1. seri normal hızda, kareler
    await p.evaluate(() => { localStorage.setItem('dag_km_fr_hiz', '1'); }); await ser(0, ['X', '10', 'M'], false);
    for (let n = 0; n < 8; n++) { await p.waitForTimeout(n ? 600 : 250); if (n) await p.screenshot({ path: O + '2-seri-' + n + '.png' }); if (!n) { dogrula(await p.locator('[data-fr=tekneler]').isDisabled(), 'seri sırasında tekne değişmez'); esit(await p.evaluate(() => _frIc.durum().d.mod), 'tanit', 'ilk seride tekne tanıtılır'); } }
    await p.waitForFunction(() => !_frIc.durum().kilit, null, { timeout: 30000 });
    const k0 = await p.evaluate(() => _kmOyunRosterCache[0].g + '|' + _kmOyunRosterCache[0].ad).catch(() => null);
    esit(await p.evaluate((k) => _frIc.gun().mil[k], k0), 27, 'X + 10 (+ 15 mil kapısı) + ıska = 14 + 12 + 3 − 2');
    esit(await p.evaluate(() => _frIc.son().ev.map((e) => e.tip).join()), 'hamle,guclu,kapi,dalga', 'olaylar: kapı 10 okundan sonra');
    esit(await p.evaluate((k) => (_frIc.gun().kapi[k] || []).join(), k0), '0', '1. kapı geçildi');
    // Geç
    await p.evaluate(() => localStorage.setItem('dag_km_fr_hiz', '4')); await ser(1, ['5', '5', '5'], false); await p.waitForTimeout(400);
    await p.evaluate(() => _frIc.gec()); await p.waitForFunction(() => !_frIc.durum().kilit, null, { timeout: 8000 });
    await ser(2, ['9', '9', '9'], true);
    dogrula(await p.evaluate(() => { const k = document.getElementById('fr-kart'); return !!(k && k.classList.contains('ac') && /2\. TUR/.test(k.textContent)); }), '2. tur hava kartı açıldı');
    const hv2 = await p.evaluate(() => _frIc.havaOf(_frIc.gun(), 2)); dogrula(hv2 !== 'sakin', '2. tur havası: ' + hv2);
    dogrula(await p.evaluate(() => /Sakin|rüzgâr|dalga|Şimşek|Akıntı/i.test((document.querySelector('.fr-hava') || {}).textContent || '')), 'hava kutusu');
    await p.waitForTimeout(500); esit(await p.evaluate(() => _frIc.durum().d.hava), hv2, 'sahne havası');
    // 2. tur: 0 finiş geçer ama 1 ve 2 atmadan bitmez
    const an = await p.evaluate(() => frAnlik());
    const k2 = await p.evaluate(() => _kmOyunRosterCache[2].g + '|' + _kmOyunRosterCache[2].ad);
    await p.evaluate(() => localStorage.setItem('dag_km_fr_hiz', '1')); await ser(0, ['X', 'X', 'X'], false);
    for (let n = 0; n < 6; n++) { await p.waitForTimeout(900); await p.screenshot({ path: O + '5-tur2-' + n + '.png' }); }
    await p.waitForFunction(() => !_frIc.durum().kilit, null, { timeout: 30000 }); await p.evaluate(() => localStorage.setItem('dag_km_fr_hiz', '4'));
    let st = await p.evaluate(() => _frIc.gun()); dogrula(st.finis[k0] && !st.bitti, 'finiş geçti ama tur bitmedi');
    let son = await p.evaluate(() => _frIc.son()); dogrula(son.ev[0].gecti.indexOf(k2) !== -1, 'geçiş: ' + JSON.stringify(son.ev[0])); esit(son.hava, hv2, 'seri o turun havasıyla');
    esit((st.kapi[k0] || []).length, 3, 'üç kapı da geçildi');
    await ser(1, ['X', 'X', 'X'], true); son = await p.evaluate(() => _frIc.son()); esit(son.ev[0].tip, 'yunus', 'en geride ve uzaktaki tekneye yunus yardımı'); esit(son.ev[0].d, 4, 'yunus +4'); await ser(2, ['1', '1', '1'], true);
    st = await p.evaluate(() => _frIc.gun()); dogrula(st.bitti, 'eşit turda yarış bitti'); esit(st.kazanan.join(), k0, 'en uzak kazandı: ' + JSON.stringify(st.mil));
    await p.waitForTimeout(1200); d = await p.evaluate(() => _frIc.durum().d); dogrula(d.kutla > 0, 'kutlama'); dogrula(d.fisek, 'havai fişek'); dogrula(await p.locator('#fr-son').isVisible(), 'sonuç kartı');
    await p.screenshot({ path: O + '3-kazanan.png' });
    // geri al
    await p.evaluate((a) => frGeriYukle(a), an); st = await p.evaluate(() => _frIc.gun()); dogrula(!st.bitti && !st.finis[k0], 'geri al: 2. tur geri alındı');
    // 12 tekneyle çizim bütçesi
    await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 12); kmOyunListeDegisti && kmOyunListeDegisti(); frGuncelle(); });
    await p.waitForTimeout(5000); const d12 = await p.evaluate(() => _frIc.durum().d); dogrula(d12.cagri < 130, '12 tekne çizim: ' + d12.cagri); dogrula(d12.ucgen < 160000, '12 tekne üçgen: ' + d12.ucgen);
    await p.screenshot({ path: O + '6-on-iki.png' }); const ust = await p.evaluate(() => { const t0 = performance.now(); let n = 0; return new Promise((r) => { const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else r(Math.round(n / 2)); }; requestAnimationFrame(f); }); });
    log('12 tekne: ' + d12.n + ' tekne, çizim ' + d12.cagri + ' · üçgen ' + Math.round(d12.ucgen / 1000) + 'k · ' + ust + ' kare/sn (test tarayıcısı)');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800); await p.locator('[data-fr=tekneler]').click(); await p.waitForTimeout(600); await p.screenshot({ path: O + '9-tel-secim.png' }); await p.locator('.fr-tek [data-fr=kapat]').click(); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px taşma yok'); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('hava ' + saf.h.slice(0, 6).join('/') + ' · 3 tekne, çizim ' + d.cagri + ' · üçgen ' + Math.round(d.ucgen / 1000) + 'k, mil kuralı, Geç, adil bitiş, kutlama, geri al, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_fr_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_fr_ayar', 'dag_km_fr_hiz', 'dag_km_fr_tekne', 'dag_km_kalici'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
