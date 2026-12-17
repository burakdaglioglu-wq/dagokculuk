// v553 (kullanıcı TV çubuğu ekran görüntüsüyle: "buraya bir yere seri ekle/uzat koymanı istiyorum; bitir deyince de belki eleme başlat
// demeni istiyorum — hepsi mi, ilk 8 mi, ilk 12 mi diye sorabilir"). TV kontrol çubuğunda ➕ Seri ve her seride 🏁 Bitir;
// Bitir penceresinde sayıya tek dokunuş → tur biter, eleme o sayıyla kurulur.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1600, yukseklik: 900 });
  await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz');
  const yd = await p.evaluate(() => localStorage.getItem(yzAnahtar()));
  try {
    await p.evaluate(() => {
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama');
      const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) l.push(g + '|' + ad);
      const t = yzKurulumTaslak(); t.katilimci = l.slice(0, 13); t.kayit = false; t.format = yzFormatAnahtar(10, 3); yzBaslat();
      // 1. seri: herkese farklı puan (sıralama belli olsun)
      yzOku().durum.katilimci.forEach((k, i) => { yzGirisAc(yzEnc(k), 0); [String(10 - (i % 10)), '9', '8'].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); yzGirisKapat(); });
      yzTvAc();
    });
    await p.waitForTimeout(800);
    await p.evaluate(() => yzTvDaha(true)); await p.waitForTimeout(300); const k = '#yz-tv .yzb-daha'; // v571: ⋯ Daha › Tur
    dogrula(await p.locator(k + ' .yz-tv-k', { hasText: '➕ Seri' }).count() === 1, 'TV çubuğunda ➕ Seri yok');
    dogrula(await p.locator(k + ' .yz-tv-k', { hasText: 'Turu bitir' }).count() === 1, 'TV çubuğunda (ara seride) 🏁 Bitir yok');
    await p.locator(k).first().screenshot({ path: 'tests/e2e/_cikti/223-tv-cubuk.png' });
    // ➕ Seri → 11 seri
    await p.locator(k + ' .yz-tv-k', { hasText: '➕ Seri' }).click(); await p.waitForTimeout(400);
    esit(await p.evaluate(() => yzFormat(yzOku().durum).seri), 11, 'seri eklenmedi');
    // 🏁 Bitir → sayı çipleri
    await p.evaluate(() => yzTvDaha(true)); await p.waitForTimeout(300); // panel işten sonra kapanır
    await p.locator(k + ' .yz-tv-k', { hasText: 'Turu bitir' }).click();
    await p.waitForSelector('#onay-modal #yz-bitir-eleme', { state: 'visible' });
    const cip = await p.$$eval('#onay-modal #yz-bitir-eleme .yz-cip', (b) => b.map((x) => x.textContent));
    esit(cip.join('|'), 'Herkes (13)|İlk 12|İlk 8|İlk 4', 'eleme sayı seçenekleri');
    dogrula(await p.locator('#onay-modal #yz-bitir-sira').count() === 1, 'sadece bitir seçeneği yok');
    await p.screenshot({ path: 'tests/e2e/_cikti/223-bitir-pencere.png' });
    const sira = await p.evaluate(() => yzSiralama(yzOku()).map((r) => r.k).slice(0, 12));
    await p.locator('#onay-modal #yz-bitir-eleme .yz-cip', { hasText: 'İlk 12' }).click(); await p.waitForTimeout(700);
    const el = await p.evaluate(() => { const o = yzOku(); return { asama: o.durum.asama, tohum: o.eleme && o.eleme.tohumlar, arsiv: yzArsivOku().some((r) => r.id === o.durum.id) }; });
    esit(el.asama, 'eleme', 'eleme başlamadı');
    esit(JSON.stringify(el.tohum), JSON.stringify(sira), 'ilk 12 sıralamaya göre tabloya girmeli');
    dogrula(el.arsiv, 'sıralama sonucu arşive kaydedilmedi');
    await p.screenshot({ path: 'tests/e2e/_cikti/223-tv-eleme.png' });
    log('TV: ➕ Seri (10→11), 🏁 Bitir → İlk 12 → eleme ✓');
    await p.evaluate(() => { try { yzTvKapat(); } catch (e) {} });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await p.evaluate((y) => { try { yzTvKapat(); } catch (e) {} if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar()); }, yd).catch(() => {}); }
}
