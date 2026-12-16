// v554 🏅 Madalya Onur Köşesi (kullanıcı: "madalya alanları onurlandırma vakti; molalarda sporcuların isimleri ve attığı skor
// kartları dolansın; karışık sınıfa böyle bir köşe"). Arşivdeki günün turları → grup açılışı · katılımcılar · 🥉🥈🥇 · kürsü;
// oku olmayan gösterilmez; elemeli turda madalya eleme sonucundan; sözler olumlu; altta kayan şerit; kendiliğinden ilerler.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

const TARIH = '2031-01-04';
const sp = (k, sira, toplam, seriT, ek) => Object.assign({ k: 'buyukler|' + k, ad: k, sira, toplam, on: 2, x: 1, ok: seriT.length * 3, seriT, hp: null, dag: { X: 1, '10': 1, '9': 2, '8': 2, M: 0 }, eleme: null }, ek || {});
const KAYIT = [
  { id: 'onk_test_a', pg: { program: 'onk_yok', grup: 'g1', ad: 'Minikler Test' }, t: Date.parse(TARIH + 'T10:00:00'), g: 1, tarih: TARIH, mesafe: '10m', format: 's4o3', yuz: '6',
    sporcular: [sp('ONK ALİ', 1, 100, [24, 25, 25, 26]), sp('ONK BURCU', 2, 90, [20, 22, 24, 24]), sp('ONK CAN', 3, 80, [20, 20, 20, 20]), sp('ONK ZEYNEP', 4, 70, [16, 17, 18, 19]), sp('ONK DENİZ', 5, 60, [15, 15, 15, 15]), sp('ONK GELMEDİ', 6, 0, [], { ok: 0, on: 0, x: 0 })] },
  { id: 'onk_test_b', t: Date.parse(TARIH + 'T12:00:00'), g: 1, tarih: TARIH, mesafe: '18m', format: 's2o3', yuz: '6',
    sporcular: [sp('ONK EMRE', 1, 55, [27, 28], { eleme: 'Finalist' }), sp('ONK FERDA', 2, 50, [25, 25], { eleme: 'Şampiyon' }), sp('ONK GÜL', 3, 48, [24, 24], { eleme: 'Bronz madalya' }), sp('ONK HAKAN', 4, 40, [20, 20], { eleme: '4.' })] }
];

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1920, yukseklik: 1080 });
  await uygulamaAc(p);
  await karisikSinifArac(p, 'onur', 'onkSlaytlar');
  const eski = await p.evaluate((k) => { const e = localStorage.getItem('dag_yz_arsiv'); onurKosesiKapat(); const l = JSON.parse(e || '[]').concat(k); localStorage.setItem('dag_yz_arsiv', JSON.stringify(l)); return e; }, KAYIT);
  try {
    // v560: ana ekrandan kalktı; Tüm araçlar › Yarışma ekleri'nde (ve Yarışma giriş ekranında)
    const ana = await p.evaluate(() => ({ dugme: !!document.querySelector('#km-arac-ana .ks-yarisma-btn .onur'), arac: !!document.querySelector('#km-arac-govde [onclick*="onur"], #km-arac-govde [data-arac="onur"]') || (typeof kmAracBul === 'function' && !!kmAracBul('onur')) }));
    dogrula(!ana.dugme, 'ana ekranda Onur Köşesi düğmesi kalmamalı'); dogrula(ana.arac, 'Tüm araçlarda Onur Köşesi yok');

    const s = await p.evaluate((t) => { const h = onkSlaytlar(t, 'herkes'), i = onkSlaytlar(t, 'ilk3'); const ozet = (l) => l.slaytlar.map((x) => x.tip === 'sporcu' ? x.s.ad + ':' + x.der : x.tip + ':' + x.tur.ad); return { h: ozet(h), i: ozet(i), serit: h.hepsi.length }; }, TARIH);
    log('herkes: ' + s.h.join(' › '));
    esit(s.h.slice(0, 7).join(','), 'grup:Minikler Test,ONK DENİZ:0,ONK ZEYNEP:0,ONK CAN:3,ONK BURCU:2,ONK ALİ:1,podyum:Minikler Test', 'A grubu sırası');
    dogrula(!s.h.some((x) => /GELMEDİ/.test(x)), 'oku olmayan gösterildi');
    dogrula(s.h.includes('ONK FERDA:1') && s.h.includes('ONK EMRE:2') && s.h.includes('ONK GÜL:3') && s.h.includes('ONK HAKAN:0'), 'eleme madalyaları yanlış');
    esit(s.i.filter((x) => /:0$/.test(x)).length, 0, 'İlk 3 modunda katılımcı göründü');
    esit(s.serit, 9, 'şeritteki sporcu sayısı');

    // sözler: olumsuz kelime yok
    const soz = await p.evaluate((t) => onkSlaytlar(t, 'herkes').slaytlar.filter((x) => x.tip === 'sporcu').map((x) => x.s.ad), TARIH);
    dogrula(soz.length === 9, 'sporcu kartı sayısı ' + soz.length);

    // ekran: aç, kart çiz, şerit, otomatik ilerleme
    await p.evaluate((t) => { localStorage.setItem('dag_onk_ayar', JSON.stringify({ sure: 6, kim: 'herkes' })); onurKosesiAc({ tarih: t }); }, TARIH);
    await p.waitForSelector('#onk-kok .onk-slayt');
    await p.evaluate(() => onkAdim(1)); await p.waitForTimeout(1600);
    const kart = await p.evaluate(() => { const e = document.querySelector('#onk-kok .onk-slayt:not(.cikis)'); return { ad: e.querySelector('.onk-ad') && e.querySelector('.onk-ad').textContent, seri: e.querySelectorAll('.onk-seri').length, toplam: e.querySelector('.toplam b') && e.querySelector('.toplam b').textContent, soz: [...e.querySelectorAll('.onk-soz span')].map((x) => x.textContent), madalya: e.querySelector('.onk-madalya-ad').textContent, serit: document.querySelector('#onk-kok .onk-serit').textContent }; });
    esit(kart.ad, 'Onk Deniz', 'ilk sporcu kartı'); esit(kart.seri, 4, 'seri kutuları'); esit(kart.toplam, '60', 'toplam');
    dogrula(/KATILIM/.test(kart.madalya), 'katılım madalyası yazmıyor: ' + kart.madalya);
    dogrula(kart.soz.length >= 1 && !kart.soz.some((x) => /son|kötü|düşük|geride|sıra/i.test(x)), 'söz: ' + kart.soz.join(' | '));
    dogrula(/Onk Ferda/.test(kart.serit) && !/Gelmedi/.test(kart.serit), 'şerit');
    await p.screenshot({ path: 'tests/e2e/_cikti/225-onur-katilim.png' });
    await p.evaluate(() => { onkDurdur(); onkAdim(4); }); await p.waitForTimeout(1500);
    await p.screenshot({ path: 'tests/e2e/_cikti/225-onur-altin.png' });
    await p.evaluate(() => onkAdim(1)); await p.waitForTimeout(2600);
    await p.screenshot({ path: 'tests/e2e/_cikti/225-onur-kursu.png' });
    const pod = await p.evaluate(() => document.querySelectorAll('#onk-kok .onk-slayt:not(.cikis) .onk-pod-sut').length);
    esit(pod, 3, 'kürsü sütunları');
    // otomatik ilerleme (6 sn)
    await p.evaluate(() => onkDurdur());
    const once = await p.evaluate(() => document.querySelector('#onk-kok .onk-sayac').textContent);
    await p.waitForTimeout(9500);
    const sonra = await p.evaluate(() => document.querySelector('#onk-kok .onk-sayac').textContent);
    dogrula(once !== sonra, 'kendiliğinden ilerlemedi: ' + once);
    // telefon / dikey
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { onkDurdur(); onkGun(document.querySelector('#onk-kok .onk-sec').value); onkAdim(5); }); await p.waitForTimeout(1500);
    const tas = await p.evaluate(() => { const k = document.querySelector('#onk-kok .onk-slayt:not(.cikis) .onk-kart'); const r = k.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; });
    await p.screenshot({ path: 'tests/e2e/_cikti/225-onur-telefon.png' });
    dogrula(tas, 'telefonda kart taşıyor');
    await p.keyboard.press('Escape');
    esit(await p.evaluate(() => !!document.getElementById('onk-kok')), false, 'Esc kapatmadı');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((e) => { try { onurKosesiKapat(); } catch (x) { } localStorage.removeItem('dag_onk_ayar'); if (e == null) localStorage.removeItem('dag_yz_arsiv'); else localStorage.setItem('dag_yz_arsiv', e); }, eski).catch(() => { });
  }
}
