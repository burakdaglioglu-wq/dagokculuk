// 🐉 Ortak Canavar v514 (2026-12-06) — kullanıcı fikir sayfasından B ve F'yi seçti:
//   B canavarın yüzü değişir (10/X → sersem, ıska → güler, vuruş → sıkar, son can → korkar)
//   F karşı saldırıda sıradakilere büyük komut: EĞİL / ZIPLA / KALKAN; kahramanlar da yapar, mermi ıskalar.
// Kontroller: her canavar tipinde (22 + kral) göz bulunur ve yüz katmanı çizilir; gerçek seride (X,10,9) sersem yüz çıkar;
// üç komut görünür ve "ıskaladı / tuttu" ile biter; sayfa hatası yok. 1366 ve 390 px ekran görüntüleri.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/194-';
  let cnvYedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    cnvYedek = await p.evaluate(() => localStorage.getItem('dag_km_canavar_' + (_kmAktifKonum || 'varsayilan')));
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      localStorage.setItem('dag_km_an_kapali', '1'); localStorage.removeItem('dag_km_canavar_' + (_kmAktifKonum || 'varsayilan')); _kmCanavar = null;
      _kmListe = t.slice(0, 18); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('canavar');
    });
    await p.waitForSelector('#km-cnv-canavar-ic .km-cnv-tum', { timeout: 30000 }); await p.waitForTimeout(1500);
    const kur = (alan) => p.evaluate((alan) => { kmCanavarDurumEmin(); const c = _kmCanavar.aktif; Object.assign(c, alan); c.kalkan = false; c.kalkanEsik = []; kmCanavarKaydet(); kmOyunCanavarGovdeKur(false); kmOyunCanavarHudGuncelle(); }, alan);

    // ── B: her tipte göz bulunur, dört ifade çizilir
    const tipler = await p.evaluate(() => KM_CANAVAR_TIPLERI.map((t) => t.id));
    const eksik = [];
    for (const tip of tipler) {
      await kur({ tip, gizli: false, ek: null, ekDustu: null, form2: false });
      await p.waitForTimeout(120);
      for (const yz of ['sersem', 'gul', 'aci', 'korku']) {
        const r = await p.evaluate((yz) => kmCnvYuzTest(yz), yz);
        if (!r.goz || !r.katman) eksik.push(tip + ':' + yz + JSON.stringify(r));
      }
    }
    esit(eksik.length, 0, 'yüzü çizilemeyen canavar: ' + eksik.join(' | '));
    for (const [tip, yz] of [['ejder', 'sersem'], ['golem', 'gul'], ['tepegoz', 'korku'], ['kraken', 'aci']]) {
      await kur({ tip, gizli: false, ek: null }); await p.waitForTimeout(150);
      await p.evaluate((yz) => kmCnvYuzTest(yz), yz); await p.waitForTimeout(250);
      await p.screenshot({ path: O + 'yuz-' + tip + '-' + yz + '.png' });
    }
    await p.evaluate(() => kmCnvYuzTemizle());
    esit(await p.evaluate(() => document.querySelectorAll('.km-cnv-yuz-k').length), 0, 'temizlenince katman kalmaz');

    // ── B: gerçek seri X,10,9 → sersem yüz
    await kur({ tip: 'golem', gizli: false, ek: null, can: 900, maxCan: 1000 });
    const ix = await p.evaluate(() => _kmOyunRosterCache.findIndex((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]));
    await p.evaluate((j) => { _kmOyunAktifIndex = j; _kmOyunSeriGirisleri = ['X', '10', '9']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, ix);
    await p.waitForFunction(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); return !!document.querySelector('.km-cnv-yuz-sersem'); }, null, { timeout: 15000, polling: 100 }); // günlük seri sınırı penceresi çıkarsa onaylanır
    await p.screenshot({ path: O + 'seri-sersem.png' });
    for (let k = 0; k < 60; k++) { await p.waitForTimeout(100); const m = await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); return 1; } return _kmOyunKilit ? 1 : 0; }); if (!m) break; }

    // ── F: üç komut
    for (const k of ['egil', 'zipla', 'kalkan']) {
      await p.evaluate(() => kmCnvYuzTemizle());
      const v = await p.evaluate((k) => kmCnvKomutTest(k), k); esit(v, k, 'komut seçildi');
      await p.waitForTimeout(1500);
      const g = await p.evaluate(() => { const e = document.getElementById('km-cnv-komut'); return { goster: e.classList.contains('goster'), yazi: e.querySelector('b').textContent, hareket: document.querySelectorAll('.km-cnv-okcu-egil, .km-cnv-okcu-zipla').length }; });
      dogrula(g.goster && /EĞİL|ZIPLA|KALKAN/.test(g.yazi), k + ' komutu görünür: ' + JSON.stringify(g));
      if (k !== 'kalkan') dogrula(g.hareket > 0, k + ': kahramanlar hareket ediyor');
      await p.screenshot({ path: O + 'komut-' + k + '.png' });
      await p.waitForTimeout(1100);
      const b = await p.evaluate(() => document.getElementById('km-cnv-komut').querySelector('span').textContent);
      dogrula(/ıskaladı|tuttu/.test(b), k + ' sonucu: ' + b);
      await p.waitForTimeout(1400);
      esit(await p.evaluate(() => document.getElementById('km-cnv-komut').classList.contains('goster')), false, k + ' komutu kapanır');
    }
    // aynı komut arka arkaya gelmez
    const dizi = await p.evaluate(() => { const l = []; for (let i = 0; i < 12; i++) { l.push(kmCnvKomutSec()); _kmCnvKomutSon = l[l.length - 1]; } return l; });
    dogrula(dizi.every((x, i) => i === 0 || x !== dizi[i - 1]), 'komut tekrarlanmaz: ' + dizi.join(','));

    await p.setViewportSize({ width: 390, height: 800 }); await p.waitForTimeout(600);
    await p.evaluate(() => kmCnvKomutTest('egil')); await p.waitForTimeout(1500);
    await p.screenshot({ path: O + 'komut-390.png' });
    await p.waitForTimeout(2500);
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log(tipler.length + ' canavarda 4 yüz · seri X,10,9 → sersem · EĞİL/ZIPLA/KALKAN komutu + ıskaladı · 390 px');
  } finally {
    try { await p.evaluate((y) => { const k = 'dag_km_canavar_' + (_kmAktifKonum || 'varsayilan'); if (y != null) localStorage.setItem(k, y); else localStorage.removeItem(k); }, cnvYedek); } catch (e) {}
    await ctx.close();
  }
}
