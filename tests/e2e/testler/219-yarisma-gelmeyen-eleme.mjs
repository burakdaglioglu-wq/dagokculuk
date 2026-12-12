// v548 (2026-12-12, büyük yarışmadan bir gün önce). Kullanıcı: "yoklama aldım, sporcu gelmemiş, bakıyorum yarışmada ismi var — ne alaka";
// "gruplar belli, direkt yarışma başlat diyebileyim; seri bittikten sonra eleme başlat kısmını doğru ve kolay yap".
// 1) Bugün yoklamada "gelmedi" olan sporcu ne kurulum listesinde (yzRoster) ne 🏁 grubu başlatta; onay penceresi adını söyler.
// 2) Programda kulüp kaydına bağlanmamış ad, kulüpte tek eşleşme varsa bağlanır.
// 3) Seriler bitince "⚔️ Elemeye geç" penceresi: tek soru (kaç sporcu) + kapalı "⚙ Diğer ayarlar"; tek dokunuşla eleme kurulur.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  const temizle = () => p.evaluate(() => { const o = kyDepoOku('yarisma_programlari') || {}; Object.keys(o).forEach((k) => { if (k.indexOf('yp_test_gel_') === 0) o[k] = { id: k, sil: true, t: Date.now() }; }); kyDepoYazYerel('yarisma_programlari', o); try { localStorage.removeItem('dag_yz_gun'); _yz.kurulum = null; } catch (e) {} return kyDepoSenkron('yarisma_programlari', () => kyDepoOku('yarisma_programlari'), true); }).catch(() => {});
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'yzCiz');
    await p.waitForTimeout(1500); await temizle();
    const kur = await p.evaluate(() => {
      const yd = { yz: localStorage.getItem(yzAnahtar()), liste: JSON.stringify(_kmListe), yok: JSON.stringify((otomatikYoklamaDB || {})[bugunISO()] || null) };
      yzGuncelle((x) => { x.durum = null; });
      const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif) l.push(g + '|' + ad);
      // adı kulüpte TEK olan biri (bağlantısız satır için)
      const say = {}; l.forEach((k) => { const a = k.split('|')[1]; say[a] = (say[a] || 0) + 1; });
      const tekAd = l.slice(6).find((k) => say[k.split('|')[1]] === 1);
      const grup = l.slice(0, 5), gelmeyen = grup[1];
      // bugünkü yoklama: gelmeyen "gelmedi", diğerleri "geldi" (yalnız bellekte; test sonunda geri alınır)
      otomatikYoklamaDB[bugunISO()] = Object.assign({}, otomatikYoklamaDB[bugunISO()] || {});
      grup.forEach((k) => { const [g, ad] = k.split('|'); otomatikYoklamaDB[bugunISO()][ad] = { saat: '10:00', grup: g, elle: true, geldi: k !== gelmeyen }; });
      const id = 'yp_test_gel_' + Date.now().toString(36);
      const ad = tekAd.split('|')[1], kucuk = ad.toLocaleLowerCase('tr-TR').replace(/\s+/g, '  ');
      const prog = { id, ad: 'Test Gelmeyen', tarih: bugunISO(), t: Date.now(), gruplar: [
        { id: 'g1', ad: 'Grup Bir', saat: '10:00', mesafe: '18m', yuz: '6', seri: 2, ok: 3, sure: 90, sporcular: grup.map((k) => ({ k, ad: k.split('|')[1] })).concat([{ k: null, ad: kucuk }, { k: null, ad: 'Hiç Olmayan Çocuk' }]) }
      ] };
      const o = kyDepoOku('yarisma_programlari') || {}; o[id] = prog; kyDepoYazYerel('yarisma_programlari', o);
      localStorage.setItem('dag_yz_gun', JSON.stringify({ id, t: Date.now() }));
      return { yd, grup, gelmeyen, tekAd, id };
    });
    yedek = kur.yd;
    // 1a) kurulum listesi: gelmeyen yok
    const ros = await p.evaluate((grup) => { _kmListe = grup.map((k) => ({ g: k.split('|')[0], ad: k.split('|')[1] })); _yz.kurulum = null; return yzRoster().map((r) => r.g + '|' + r.ad); }, kur.grup);
    esit(ros.length, 4, 'kurulum listesinde gelmeyen olmamalı');
    dogrula(!ros.includes(kur.gelmeyen), 'gelmeyen kurulum listesinde');
    // 1b + 2) grubu başlat penceresi
    await p.evaluate(() => yzCiz()); await p.waitForSelector('#yz-gun .yz-gun-sonraki', { timeout: 20000 });
    await p.click('#yz-gun .yz-gun-sonraki');
    await p.waitForSelector('#onay-modal', { state: 'visible' });
    await p.waitForTimeout(300); await p.screenshot({ path: 'tests/e2e/_cikti/219-grup-baslat.png' });
    const mt = await p.textContent('#onay-mesaj');
    dogrula(/5 sporcu/.test(mt), 'pencerede 5 sporcu (4 gelen + bağlanan): ' + mt.slice(0, 200));
    dogrula(/Yoklamada gelmedi, alınmadı/.test(mt), 'gelmeyen uyarısı yok: ' + mt.slice(0, 300));
    dogrula(/Kulüp kaydı bulunamadı .*Hiç Olmayan/.test(mt), 'kayıtsız uyarısı yok');
    await p.click('#onay-evet-btn'); await p.waitForTimeout(600);
    const kat = await p.evaluate(() => yzOku().durum.katilimci);
    dogrula(!kat.includes(kur.gelmeyen), 'gelmeyen tura girdi');
    dogrula(kat.includes(kur.tekAd), 'bağlantısız ad kulüp kaydına bağlanmadı: ' + kur.tekAd);
    esit(kat.length, 5, 'tur katılımcı sayısı');
    dogrula(!(await p.evaluate((g) => yzDersYenileri(yzOku()).includes(g), kur.gelmeyen)), 'gelmeyen "Derse yeni geldi" şeridinde önerildi');
    log('gelmeyen dışarıda, "' + kur.tekAd.split('|')[1] + '" adla bağlandı ✓');
    // 3) iki seri gir → son seride "Elemeye geç" → tek soru
    await p.evaluate(() => {
      for (let s = 0; s < 2; s++) { yzGuncelle((o) => { o.durum.seri = s; }); yzOku().durum.katilimci.forEach((k, i) => { yzGirisAc(yzEnc(k), s); ['10', String(9 - i % 5), '8'].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); yzGirisKapat(); }); }
      yzCiz();
    });
    await p.evaluate(() => yzBitirEleme());
    await p.waitForSelector('#onay-modal', { state: 'visible' });
    const em = await p.evaluate(() => { const m = document.getElementById('onay-mesaj'); const d = m.querySelector('details.yz-be-diger'); return { metin: m.textContent, details: !!d, acik: d && d.open, cip: [...m.querySelectorAll('.yz-cipler')[0].querySelectorAll('.yz-cip')].map((b) => b.textContent), btn: document.getElementById('onay-evet-btn').textContent }; });
    await p.waitForTimeout(300); await p.screenshot({ path: 'tests/e2e/_cikti/219-eleme-pencere.png' });
    dogrula(/Seriler bitti — elemeye geç/.test(em.metin) && /1\. ↔ son/.test(em.metin), 'eleme penceresi özeti: ' + em.metin.slice(0, 160));
    dogrula(em.details && !em.acik, 'diğer ayarlar kapalı bölümde olmalı');
    dogrula(em.cip.includes('İlk 4') && em.cip.includes('Herkes (5)'), 'kaç sporcu çipleri: ' + em.cip.join('|'));
    dogrula(/Elemeyi başlat/.test(em.btn), 'onay düğmesi: ' + em.btn);
    await p.click('#onay-modal .yz-cip:has-text("İlk 4")');
    await p.click('#onay-evet-btn'); await p.waitForTimeout(600);
    const el = await p.evaluate(() => { const o = yzOku(); return { asama: o.durum.asama, tohum: o.eleme && o.eleme.tohumlar, sira: yzSiralama(o).map((r) => r.k).slice(0, 4), arsiv: yzArsivOku().filter((r) => r.id === o.durum.id).length }; });
    esit(el.asama, 'eleme', 'eleme başlamadı');
    esit(JSON.stringify(el.tohum), JSON.stringify(el.sira), 'tohumlar = ilk 4 sıralama');
    dogrula(await p.locator('.yz-tur-bas', { hasText: 'ELEME MAÇLARI' }).count() > 0, 'eleme ekranı açılmadı');
    log('seriler bitti → İlk 4 → eleme ekranı ✓');
    await p.screenshot({ path: 'tests/e2e/_cikti/219-eleme.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    if (yedek) await p.evaluate((y) => { if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); _kmListe = JSON.parse(y.liste); const v = JSON.parse(y.yok); if (v) otomatikYoklamaDB[bugunISO()] = v; else delete otomatikYoklamaDB[bugunISO()]; _yz.kurulum = null; }, yedek).catch(() => {});
    await temizle();
  }
}
