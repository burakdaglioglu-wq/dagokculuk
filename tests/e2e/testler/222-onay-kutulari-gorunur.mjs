// v551 (kullanıcı ekran görüntüsüyle: "bunlara tıklayamıyorum" — program › grup "nasıl yarışsın?" penceresindeki
// "Her tur başında bana sor" / "Bronz madalya maçı"). Tıklama çalışıyordu ama #yp-kok'ta appearance:none → işaret hiç görünmüyordu
// (Bronz işaretliyken boş görünüyordu). Artık işaretli kutu turuncu + tik; yarışma ekranındaki kutular da işaretli görünmeli.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 760, yukseklik: 1020 });
  let id;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz'); await p.waitForTimeout(800);
    id = await p.evaluate(() => { const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif) l.push(g + '|' + ad);
      const id = 'yp_test_kutu_' + Date.now().toString(36); const o = kyDepoOku('yarisma_programlari') || {}; o[id] = { id, ad: 'Kutu', tarih: bugunISO(), t: Date.now(), gruplar: [{ id: 'g1', ad: 'G', saat: '10:00', mesafe: '5m', yuz: '10k', seri: 10, ok: 3, sure: 90, sporcular: l.slice(0, 10).map((k) => ({ k, ad: k.split('|')[1] })) }] }; kyDepoYazYerel('yarisma_programlari', o); return id; });
    await p.evaluate((id) => yarismaProgramiAc(id), id); await p.waitForSelector('#yp-kok'); await p.waitForTimeout(600);
    await p.evaluate(() => ypBaslat('g1')); await p.waitForTimeout(300);
    await p.evaluate(() => { const b = [...document.querySelectorAll('.yp-pdf-ic button, .yp-pdf-ic [onclick]')].find((x) => /Sıralama \+ eleme/.test(x.textContent)); if (b) b.click(); }); await p.waitForTimeout(300);
    const gor = () => p.evaluate(() => [...document.querySelectorAll('.yp-bas-onay input')].map((i) => ({ c: i.checked, bg: getComputedStyle(i).backgroundColor, img: getComputedStyle(i).backgroundImage !== 'none' })));
    let k = await gor(); esit(k.length, 2, 'iki onay kutusu');
    dogrula(k[1].c && k[1].img && k[1].bg !== k[0].bg, 'işaretli Bronz kutusu işaretli görünmüyor: ' + JSON.stringify(k));
    dogrula(!k[0].img, 'işaretsiz kutuda tik var');
    await p.locator('.yp-bas-onay', { hasText: 'Her tur başında' }).click(); // etikete dokunmak da çalışmalı
    k = await gor(); dogrula(k[0].c && k[0].img, '"Her tur başında bana sor" dokununca işaretli görünmüyor');
    await p.locator('.yp-bas-onay', { hasText: 'Bronz' }).click();
    k = await gor(); dogrula(!k[1].c && !k[1].img, 'Bronz kaldırılınca hâlâ işaretli');
    await p.locator('.yp-pdf-ic').screenshot({ path: 'tests/e2e/_cikti/222-kutular.png' });
    log('program penceresi: işaretli kutular görünür, etikete dokunmak çalışır ✓');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((id) => { const o = kyDepoOku('yarisma_programlari') || {}; o[id] = { id, sil: true, t: Date.now() }; kyDepoYazYerel('yarisma_programlari', o); return kyDepoSenkron('yarisma_programlari', () => kyDepoOku('yarisma_programlari'), true); }, id).catch(() => {});
  }
}
