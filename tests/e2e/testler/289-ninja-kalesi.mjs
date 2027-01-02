// 🏯 Ninja Kalesi (2026-12-27, v650; kullanıcı: "Ninja olsun"). Eski "ninja" gizli (silinmedi), seçilmişse yenisi açılır.
// Saf kurallar: fener söner, ıska gürültü yapar, gürültü dolunca alarm (fener geri yanar), duman bombası alarmı önler, altı fener = Ay parçası, altıncı bölüm = Ay Taşı.
// 3B: gerçek seri kayda yazılır, çömel sahnesi, sızma → sıradaki bölüm + kalıcı yer, ⏭ Geç, geri al, dokunarak sıra, zorluk oranı, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const sec = await p.evaluate(() => { const y = localStorage.getItem('dag_km_oyun_sabit'); localStorage.setItem('dag_km_oyun_sabit', JSON.stringify({ l: ['baskin', 'hareketli', 'canavarlar', 'ninja', 'motor'], t: 5, s12: 1, s13: 1 })); const a = kmSecSabit().join(); localStorage.setItem('dag_km_oyun_sabit', JSON.stringify({ l: ['baskin', 'hareketli', 'canavarlar', 'dojo', 'gizlikelime', 'resimavi', 'firtina', 'saha', 'kup', 'parkur', 'motor', 'zombi'], t: 5, s12: 1, s13: 1 })); const b = kmSecSabit(); if (y) localStorage.setItem('dag_km_oyun_sabit', y); else localStorage.removeItem('dag_km_oyun_sabit'); return { a, n: b.length, i: b.indexOf('ninjakale'), m: b.includes('motor'), z: b.includes('zombi'), gizli: kmOyunGorunurMu('ninja') }; });
    dogrula(/ninjakale/.test(sec.a) && !/ninja(,|$)/.test(sec.a), 'eski ninja seçimi yenisine döner: ' + sec.a); esit([sec.n, sec.i, sec.m, sec.z, sec.gizli].join(), '12,4,false,false,false', 'ilk ekran: 12 kart, yeni oyunlar girer (v699: olta en başa, sondaki çıkar)');
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 9); const k = _kmAktifKonum || 'varsayilan'; ['dag_km_ninjakalezor_' + k, 'dag_km_ninjakale_' + k].forEach((x) => localStorage.removeItem(x)); kmOyunListeDegisti(); kmOyunTemaSec('ninjakale');
    });
    await p.waitForFunction(() => window._nkIc && _nkIc.D() && document.getElementById('nk') && !document.getElementById('nk-yuk'), null, { timeout: 40000 }); await p.evaluate(() => _nkIc.bolumeGit(0)); await p.waitForTimeout(700);
    const ayar = (f) => p.evaluate((f) => { const s = nkAnlik(); new Function('s', f)(s); nkGeriYukle(s); return new Promise((r) => setTimeout(r, 250)); }, f);
    const seri = (oklar, gec) => p.evaluate(async ([oklar, gec]) => {
      for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; }
      const s = _kmOyunRosterCache[_kmOyunAktifIndex], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length, t = Date.now(), yazilar = {}; let kilik = 0; sp.devamModu = true; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 400 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 80)); kilik = Math.max(kilik, _nkIc.D().bilgi().kilik); const y = document.getElementById('nk-yazi'); if (y && y.classList.contains('ac')) yazilar[y.textContent] = 1; const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (_kmOyunKilit) { bos = 0; if (gec) { const b = document.getElementById('nk-gec'); if (b) b.click(); } } else bos++; }
      return { eklendi: (sp.seriler || []).length - once, ms: Date.now() - t, st: JSON.parse(JSON.stringify(_nkIc.durum())), oran: _nkIc.oranOf(_nkIc.durum()), sahne: _nkIc.D().bilgi(), yazi: Object.keys(yazilar).join(' | '), kilik };
    }, [oklar, gec]);

    const saf = await p.evaluate(() => {
      const I = _nkIc, st = (o) => Object.assign({ no: 0, tas: 0, kar: 0, gerek: 12, gur: 0, dum: 0, seri: 0, katki: {}, fener: {} }, o); I.zorYaz('normal');
      const a = st(), r1 = I.seriUygula(a, 'g|a', ['X', '9', 'M'], 9); const b = st({ kar: 6, gur: I.gurSinir(9, 3) - 1 }), r2 = I.seriUygula(b, 'g|a', ['M'].concat(['7', '7']), 9); const c = st({ kar: 6, gur: 99, dum: 99 }), c2 = st({ kar: 6, gur: 99, dum: 99, sonDum: 1 }), r6 = I.seriUygula(c2, 'g|a', ['5'], 9), r3 = I.seriUygula(c, 'g|a', ['5', '5', '5'], 9);
      const d = st({ kar: 11.5, no: 2, gur: 99 }), r4 = I.seriUygula(d, 'g|a', ['9', 'M', 'M'], 9), e = st({ kar: 11.5, no: 5 }), r5 = I.seriUygula(e, 'g|a', ['9'], 9);
      return { ust: !r6.duman && !!r6.alarm, son: r1.oklar.filter((o) => o.sondu).length, gur: a.gur, dum: a.dum, kar: a.kar, fener: a.fener['g|a'], al: !!r2.alarm, alOran: r2.alarm && r2.alarm.oran, bGur: b.gur, du: r3.duman, dAl: r3.alarm, cDum: c.dum, gec: r4.gec.yeni + '/' + r4.gec.zafer + '/' + r4.alarm, zaf: r5.gec.yeni + '/' + r5.gec.zafer + '/' + e.tas };
    });
    esit([saf.son, saf.gur, saf.dum, saf.kar, saf.fener].join(), '1,3,2,2.5,1', 'X + 9 + ıska'); dogrula(saf.al && saf.alOran < .62 && saf.bGur === 0, 'alarm: ' + JSON.stringify(saf)); esit([saf.du, saf.dAl, saf.cDum].join(), 'true,,0', 'duman alarmı önler'); dogrula(saf.ust, 'duman üst üste iki kez olmaz'); esit(saf.gec, '3/false/null', 'bölüm bitince alarm olmaz'); esit(saf.zaf, '0/true/1', 'altıncı bölüm: Ay Taşı');

    let r = await seri(['X', '4', 'M']); esit(r.eklendi, 1, 'seri kayda yazıldı'); dogrula(r.oran > 0 && r.st.gur === 4 && r.sahne.kisi === 9, 'güç + gürültü: ' + JSON.stringify(r.st)); dogrula(r.ms < 6000, 'kısa: ' + r.ms);
    await ayar('s.kar=s.gerek*.5;s.gur=99;s.dum=0'); r = await seri(['5', 'M', 'M']); dogrula(/ÇÖMELİN/.test(r.yazi) && /KUTU OL! 2/.test(r.yazi), 'alarm: ' + r.yazi); esit(r.kilik, 9, 'dokuz çocuk da kılıkta'); dogrula(r.ms < 11000 && r.sahne.kilik === 0, 'alarm süresi: ' + r.ms);
    await ayar('s.gur=99;s.dum=99;s.sonDum=0'); r = await seri(['5', 'M', 'M']); dogrula(/DUMAN/.test(r.yazi) && !/ÇÖMELİN/.test(r.yazi) && r.st.dum === 0, 'duman: ' + r.yazi);
    // sızma
    await ayar('s.kar=s.gerek-.3;s.gur=0;_kmOyunRosterCache.forEach(q=>{s.katki[q.g+"|"+q.ad]=1})'); await p.evaluate(() => { window.__geri = nkAnlik(); }); r = await seri(['9', 'M', 'M']);
    dogrula(/KARANLIK/.test(r.yazi) && /Ay parçası/.test(r.yazi) && /Hep birlikte/.test(r.yazi) && /Kiraz/.test(r.yazi), 'sızma: ' + r.yazi); esit([r.st.no, r.sahne.bolum, r.sahne.bekci, r.sahne.yanan].join(), '1,1,aslan,6', 'yeni bölüm'); esit(await p.evaluate(() => _nkIc.yerOku().no), 1, 'yer kalıcı'); await p.screenshot({ path: 'tests/e2e/_cikti/289-bahce.png' });
    await p.evaluate(() => nkGeriYukle(window.__geri)); await p.waitForTimeout(700); esit(await p.evaluate(() => [_nkIc.D().bilgi().bekci, _nkIc.yerOku().no].join()), 'samuray,0', 'geri al');
    r = await seri(['9', 'M', 'M'], true); dogrula(r.ms < 4500 && r.st.no === 1, 'Geç bekletmez: ' + r.ms);
    // dokunarak sıra
    const dk = await p.evaluate(async () => { const D = _nkIc.D(), c = document.querySelector('#nk canvas'), b = c.getBoundingClientRect(), eski = _kmOyunAktifIndex; for (let y = b.height - 30; y > b.height * .55; y -= 14) for (let x = b.width * .4; x < b.width - 20; x += 16) { const k = D.kimVar(x, y); if (k && k !== D.bilgi().aktif) { c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + x, clientY: b.top + y })); await new Promise((r) => setTimeout(r, 300)); const s = _kmOyunRosterCache[_kmOyunAktifIndex]; return { ok: s.g + '|' + s.ad === k, eski, yeni: _kmOyunAktifIndex }; } } return null; });
    dogrula(dk && dk.ok && dk.eski !== dk.yeni, 'dokununca sıra: ' + JSON.stringify(dk));
    // zorluk oranı + pencereler
    await ayar('s.kar=s.gerek*.5'); const o0 = await p.evaluate(() => _nkIc.oranOf(_nkIc.durum())); await p.locator('#nk-zor').click(); await p.locator('#nk-pen [data-zor="usta"]').click(); const o1 = await p.evaluate(() => _nkIc.oranOf(_nkIc.durum())); dogrula(Math.abs(o0 - o1) < .02 && /Usta/.test(await p.locator('#nk-zor').textContent()), 'zorluk oranı korur'); await p.evaluate(() => _nkIc.zorYaz('normal'));
    await p.locator('#nk-harita').click(); esit(await p.locator('.nk-har>div').count(), 6, '6 bölüm'); await p.locator('#nk-pen .nk-tamam').click(); await p.locator('#nk-nasil').click(); dogrula(/Gürültü/.test(await p.locator('#nk-pen').textContent()), 'nasıl'); await p.locator('#nk-pen .nk-tamam').click();
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1400); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/289-390.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' · ').slice(0, 300));
    log('fener/gürültü/duman kuralları · çömel sahnesi · sızma + kalıcı bölüm · geri al · Geç · dokunarak sıra · zorluk · 390 px');
  } finally {
    await p.evaluate((y) => { const k = _kmAktifKonum || 'varsayilan'; if (window._nkIc) _nkIc.yerYaz({ no: 0, tas: 0 }); ['dag_km_ninjakalezor_' + k, 'dag_km_ninjakale_' + k].forEach((x) => localStorage.removeItem(x)); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti(); } }, yedek).catch(() => {});
    await ctx.close();
  }
}
