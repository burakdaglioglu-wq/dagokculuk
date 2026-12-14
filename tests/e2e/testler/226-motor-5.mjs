// v555 (2026-12-15) Motor Gösterisi 5.0 — kullanıcı "motor oyununu daha da geliştirelim" → seçtikleri: 🎤 Şov isteği (risk seçimi)
// + 🦖 Kanyon kaçışı (hikâye). Kontroller: istek şartı çocuğun ortalamasına göre; tutunca 🔧 +p ve bant, tutmayınca ceza yok (yalnız
// bant); seri bitince istek düşer; kovalayan her seride yaklaşır, sınıf okları motoru taşır; yetişince "KAÇ" düğmesi, basınca geri
// düşer; tur bitince yol ayrımı, kısa yol bitişi yaklaştırır; bitişe varınca bölüm tamam + ertesi gün yeni bölüm; final kartı
// "devamı gelecek"; HUD 1280 + 390 px; hata yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  const EK = 'tests/e2e/_cikti/226-';
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-motor.js?v=8');
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); sessionStorage.removeItem('dag_km_mt_kare');
      localStorage.setItem('dag_km_mt_ayar', JSON.stringify({ kolay: true, oy: false, tekrar: false, gorev: false }));
      _kmListe = t.slice(0, 2); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 });
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); window.onayIste = (m, f) => f(); });
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    const seri = (oklar, hedef, istek) => p.evaluate(async ([oklar, hedef, istek]) => {
      _kmOyunAktifIndex = hedef; mtGuncelle(); const s = _kmOyunRosterCache[hedef];
      if (istek) document.querySelector('#mt-ust [data-mt="istek-' + istek + '"]').click();
      const sec = _mtIc.istek();
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      const bantlar = new Set();
      for (let k = 0, bos = 0; k < 1500 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const d = _mtIc.durum().G; if (d && d.bant) bantlar.add(d.bant); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { sec, gar: _mtIc.garaj()[s.g + '|' + s.ad], bantlar: [...bantlar], kac: _mtIc.kacDurum(), istekSonra: _mtIc.istek() };
    }, [oklar, hedef, istek || null]);

    // 0) şart çocuğun seviyesine göre
    const sart = await p.evaluate(() => ({ k3: _mtIc.istekSart('kolay', 3), c9: _mtIc.istekSart('cilgin', 9), c4: _mtIc.istekSart('cilgin', 4), ce: _mtIc.istekSart('cesur', 6), t1: _mtIc.istekTuttu({ tur: 'ok', v: 10 }, ['X', '1', '1']), t2: _mtIc.istekTuttu({ tur: 'top', v: 20 }, ['6', '6', '6']) }));
    esit(sart.k3.v, 3, 'kolay şart 3'); esit(sart.c9.v, 10, 'çılgın en çok 10'); esit(sart.c4.v, 7, 'çılgın 4+3'); esit(sart.ce.v, 20, 'cesur 3×6+2');
    dogrula(sart.t1 && !sart.t2, 'istekTuttu');

    // HUD: istek + kaçış kutuları
    await p.waitForSelector('#mt-ust .mt-istek [data-mt="istek-cilgin"]');
    await p.waitForSelector('#mt-ust .mt-kac-yol');
    await p.waitForTimeout(600); await p.screenshot({ path: EK + 'hud.png' });
    const k0 = await p.evaluate(() => _mtIc.kacDurum());
    dogrula(k0 && k0.B === 0 && k0.C < 0 && k0.L > 0, 'kaçış başlamadı: ' + JSON.stringify(k0));

    // 1) çılgın istek tuttu → 🔧 +3 (+1 seri +1 takla), bant
    const shot = p.waitForFunction(() => { const d = _mtIc.durum().G; return d && /İSTEK YERİNE/.test(d.bant || ''); }, null, { timeout: 60000, polling: 80 }).then(async () => { await p.waitForTimeout(400); await p.screenshot({ path: EK + 'istek.png' }); }).catch(() => { });
    const r1 = await seri(['10', '10', '9'], idx[0], 'cilgin');
    await shot;
    esit(r1.sec && r1.sec.tip, 'cilgin', 'istek seçilmedi');
    dogrula(r1.bantlar.some((b) => /ŞOV İSTEĞİ/.test(b)), 'seri başında istek bandı yok');
    dogrula(r1.bantlar.some((b) => /İSTEK YERİNE GELDİ/.test(b)), 'tuttu bandı yok: ' + r1.bantlar.join(' | '));
    dogrula(r1.gar.p >= 1 + 3 + 3, 'çılgın 🔧 ödülü: ' + r1.gar.p);
    esit(r1.istekSonra, null, 'istek seriden sonra düşmeli');
    dogrula(r1.kac.B > 0, 'motor ilerlemedi');

    // 2) tutmayan istek: ceza yok
    const r2 = await seri(['1', '2', 'M'], idx[1], 'cilgin');
    dogrula(r2.bantlar.some((b) => /İSTEK DENENDİ/.test(b)), 'denendi bandı yok');
    esit(r2.gar.p, 1, 'tutmayan istek yalnız seri puanı');

    // 3) yetişme: kovalayanı motora yaklaştır → zayıf seri → YETİŞTİ + KAÇ düğmesi
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', K = JSON.parse(localStorage.getItem('dag_km_mtk_' + kn)); K.kac.C = K.kac.B - 2; localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify(K)); mtGuncelle(); });
    const r3 = await seri(['1', '1', '1'], idx[0]);
    dogrula(r3.kac.yak, 'yetişmedi'); dogrula(r3.bantlar.some((b) => /YETİŞTİ/.test(b)), 'yetişti bandı');
    await p.waitForSelector('#mt-ust [data-mt="kac-kac"]');
    await p.waitForTimeout(400); await p.screenshot({ path: EK + 'yetisti.png' });
    await p.click('#mt-ust [data-mt="kac-kac"]');
    const k3 = await p.evaluate(() => _mtIc.kacDurum());
    dogrula(!k3.yak && k3.B - k3.C > 5, 'KAÇ sonrası geri düşmedi: ' + JSON.stringify(k3));

    // 4) tur bitti (2 sporcu) → yol ayrımı; kısa yol bitişi yaklaştırır
    const r4 = await seri(['5', '5', '5'], idx[1]);
    dogrula(r4.kac.yolSor === (await p.evaluate(() => _mtIc.gun().tur)), 'yol ayrımı sorulmadı: ' + JSON.stringify(r4.kac));
    await p.waitForSelector('#mt-ust [data-mt="kac-kisa"]');
    const L0 = r4.kac.L; await p.click('#mt-ust [data-mt="kac-kisa"]');
    const k4 = await p.evaluate(() => _mtIc.kacDurum());
    dogrula(k4.yol === 'kisa' && k4.L < L0, 'kısa yol uygulanmadı');
    esit(await p.evaluate(() => !!document.querySelector('#mt-ust [data-mt="kac-kisa"]')), false, 'yol seçimi bir kez');

    // 5) bitiş: motoru bitişin dibine koy → bölüm tamam; ertesi gün yeni bölüm (tır)
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', K = JSON.parse(localStorage.getItem('dag_km_mtk_' + kn)); K.kac.B = K.kac.L - 3; localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify(K)); mtGuncelle(); });
    const r5 = await seri(['9', '9', '9'], idx[0]);
    dogrula(r5.kac.bitti, 'bölüm bitmedi'); dogrula(r5.bantlar.some((b) => /BÖLÜM 1 TAMAM/.test(b)), 'bölüm tamam bandı');
    await p.waitForSelector('#mt-ust [data-mt="kac-sonraki"]');
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', K = JSON.parse(localStorage.getItem('dag_km_mtk_' + kn)); K.kac.gun = '2000-01-01'; localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify(K)); mtGuncelle(); });
    const k5 = await p.evaluate(() => _mtIc.kacDurum());
    dogrula(k5.no === 1 && !k5.bitti && k5.B === 0, 'ertesi gün yeni bölüm açılmadı');
    dogrula(await p.evaluate(() => /DEV TIR/i.test(document.querySelector('#mt-ust .mt-kac-bas').textContent)), 'bölüm 2 tır değil');

    // 6) kovalayan tuvalde (yakınken q > 0)
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan', K = JSON.parse(localStorage.getItem('dag_km_mtk_' + kn)); K.kac.C = K.kac.B - 3; localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify(K)); mtGuncelle(); });
    await p.waitForTimeout(2500);
    const q = await p.evaluate(() => _mtIc.kacG());
    dogrula(q && q.q > 0.5 && q.tip === 'tir', 'kovalayan çizilmiyor: ' + JSON.stringify(q));
    await p.screenshot({ path: EK + 'tir.png' });

    // 7) final kartı: devamı gelecek
    await p.evaluate(() => { _mtIc.finalBaslat(); _mtIc.buyukAtlayis(() => { }); });
    await p.waitForFunction(() => /Devamı gelecek/i.test((document.getElementById('mt-kart') || {}).textContent || ''), null, { timeout: 60000, polling: 200 });

    // 390 px HUD
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(900);
    await p.screenshot({ path: EK + 'telefon.png' });
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'telefonda yatay taşma');
    log('istek 🔧 ' + r1.gar.p + ' · kaçış L ' + L0 + '→' + k4.L + ' · bölüm 2 ' + k5.L);
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((y) => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); if (y) { _kmListe = JSON.parse(y); try { kmOyunListeDegisti(); } catch (e) { } } }, yedek).catch(() => { });
  }
}
