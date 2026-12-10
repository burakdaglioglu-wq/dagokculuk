// Milo · 📦 Paket takibi (2026-12-10, kullanıcı: "her sekiz derste bir yeni paket ama hangisi birinci ders hangisi sekizinci ders
// bilmiyorum; sekizinci ders tamamlandığında veliye 'Ders paketiniz bitmiştir, bugün itibarıyla yenilenmiştir' gitmeli").
// 7 kayıt → toplu "Paket sayaçları"nda 7/8; − ile 5 yapılır, kaydedilir (meta paket_baslangic: son ders = 5., öncesi tarihsiz);
// tekrar 7'ye; bugün yoklama girilince (miloApi üzerinden, hangi ekran olursa) "🎉 Paket tamamlandı" penceresi, mesaj
// (bitmiştir + bugün itibarıyla yenilenmiştir + 2. paket), WhatsApp veli no, gönderildi meta (|bitti), "Yeni paket ödendi";
// yoklama çipi 8/8; 💳 ödeme önerisi; 390 px taşma yok. Test üyesi, yoklamaları ve meta kayıtları sonunda silinir.
import { miloApi, miloOturumAl, esit, dogrula, benzersiz, sayfaAc, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const G = benzersiz('E2E PkSayac '), A = 'SAYAC ' + G, gun = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const tarihler = [24, 21, 17, 14, 10, 7, 4].map(gun), bugun = gun(0), anahtar = G + '|' + A, O = 'tests/e2e/_cikti/214-';
  const metaOku = async (k) => { const r = await miloApi('/meta/' + k); return r.d && r.d.value ? JSON.parse(r.d.value) : {}; };
  try {
    await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: G, ad: A, acilTelefon: '05321234567', dogumTarihi: '2023-03-03' }) });
    for (const [i, t] of tarihler.entries()) await miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: t, ad: A, grup: G, saat: '10:00', elle: true, geldi: i !== 3 }) });
    const tok = await miloOturumAl();
    const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 860 });
    try {
      await ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof mpkTopluAc === 'function', null, { timeout: 30000 });
      await p.evaluate(() => { window.__acilan = []; window.open = (u) => { window.__acilan.push(u); return null; }; miloUygulamayaGir(); }); await p.waitForTimeout(600);
      await p.evaluate(() => miloSekme('defter')); await p.waitForSelector('.md-liste', { timeout: 20000 });
      dogrula(await p.locator('.md-liste button', { hasText: 'Paket sayaçları' }).count() === 1, 'Defter listesinde Paket sayaçları düğmesi');
      await p.locator('.md-liste button', { hasText: 'Paket sayaçları' }).click();
      await p.waitForSelector('.mpk-tl');
      await p.fill('.mpk-ara', A); await p.waitForTimeout(200);
      const satir = () => p.locator('.mpk-ts', { hasText: A });
      dogrula(/1\. paket · 7\/8/.test(await satir().innerText()), 'başlangıçta 7/8: ' + await satir().innerText());
      await satir().locator('.mpk-adim button').first().click(); await satir().locator('.mpk-adim button').first().click();
      dogrula(/5\/8/.test(await satir().innerText()) && await satir().evaluate((e) => e.classList.contains('deg')), 'adım − iki kez → 5/8 (taslak)');
      await p.screenshot({ path: O + 'toplu.png' });
      await p.locator('#mpk-kaydet').click(); await p.waitForTimeout(900);
      let an = (await metaOku('paket_baslangic'))[anahtar];
      dogrula(an && an.bas === tarihler[6] && an.sira === 5 && an.no === 1, 'sayaç kaydı: ' + JSON.stringify(an));
      let hs = await p.evaluate((k) => { let o = mdHesap(mdUye(k)), s = o.paketler[o.paketler.length - 1]; return { n: s.dersler.length, o: s.dersler.filter((r) => r.s === 'o').length, no: s.no }; }, anahtar);
      esit(JSON.stringify(hs), JSON.stringify({ n: 5, o: 4, no: 1 }), 'son ders 5., öncesi 4 tarihsiz');
      // tekrar 7'ye (öğrenci penceresinden)
      await p.evaluate((k) => { mpkKapat(); mpkSayacAc(encodeURIComponent(k)); }, anahtar); await p.waitForSelector('.mpk-secler');
      await p.locator('.mpk-sec', { hasText: '7' }).click(); await p.locator('.mpk-ayak .mpk-btn.ana').click(); await p.waitForTimeout(900);
      an = (await metaOku('paket_baslangic'))[anahtar];
      esit(an && an.sira, 7, 'pencereden 7');
      // veli panosu (sunucu) aynı sayacı kullanır
      const vp = (await miloApi('/sporcu-girisi', { method: 'POST', body: JSON.stringify({ ad: A, dogumYili: '2023' }) }, true)).d;
      esit(vp && vp.sporcu && vp.sporcu.paket && vp.sporcu.paket.dersler.join(''), 'oooooog', 'veli panosu paketi (6 önceki + son ders)');
      const cip = await p.evaluate(([k, b]) => { let u = mdUye(k); return mpkCip({ grup: u.grup, ad: u.ad }, b); }, [anahtar, bugun]);
      dogrula(/sıradaki 8\/8/.test(cip) && /son ders/.test(cip), 'yoklama çipi sıradaki 8/8: ' + cip);
      // bugün yoklama → 8. ders → pencere
      await p.evaluate(([g, a, b]) => miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: b, ad: a, grup: g, saat: '10:00', elle: true, geldi: true }) }), [G, A, bugun]);
      await p.waitForSelector('.mpk-kart', { timeout: 10000 });
      const pen = await p.locator('.mpk-pen').innerText();
      dogrula(/Paket tamamlandı/.test(pen) && pen.includes(A) && /1\. paket bitti → 2\. paket başladı/.test(pen), 'pencere: ' + pen.slice(0, 200));
      const msg = await p.locator('.mpk-msj textarea').inputValue();
      dogrula(/Ders paketiniz bitmiştir/.test(msg) && /Bugün itibarıyla yenilenmiştir/.test(msg) && /2\. paket bir sonraki dersle başlıyor/.test(msg) && /ilk 6 ders önceki kayıtlardan/.test(msg), 'mesaj: ' + msg);
      await p.screenshot({ path: O + 'bitti.png' });
      await p.locator('.mpk-kart .mpk-btn.ana').click(); await p.waitForTimeout(900);
      const acilan = await p.evaluate(() => window.__acilan[0] || '');
      dogrula(acilan.startsWith('https://api.whatsapp.com/send?phone=905321234567&text=') && decodeURIComponent(acilan).includes('yenilenmiştir'), 'WhatsApp: ' + acilan.slice(0, 90));
      dogrula((await metaOku('paket_hatirlatma'))[anahtar + '|1|bitti'], 'gönderildi (|bitti) sunucuda');
      await p.fill('.mpk-tutar', '1500'); await p.locator('.mpk-kart .mpk-btn', { hasText: 'Yeni paket ödendi' }).click(); await p.waitForTimeout(900);
      const od = (await metaOku('paket_odeme'))[anahtar + '|2'];
      dogrula(od && od.odendi && od.tutar === 1500 && od.odemeTarihi === bugun, 'yeni paket ödemesi: ' + JSON.stringify(od));
      await p.evaluate(() => mpkKapat());
      const cip8 = await p.evaluate(([k, b]) => { let u = mdUye(k); return mpkCip({ grup: u.grup, ad: u.ad }, b); }, [anahtar, bugun]);
      dogrula(/8\/8/.test(cip8) && /paket bitti/.test(cip8), 'çip 8/8: ' + cip8);
      // bir sonraki 8. ders kaydı tekrar pencere açmaz (gönderildi)
      const oneri = await p.evaluate((k) => { let u = mdUye(k); return mpkOdemeOnerisi(u, mpkDurum(u)); }, anahtar);
      dogrula(oneri && oneri.tarih === bugun && oneri.sonra === 1, 'ödeme önerisi: ' + JSON.stringify(oneri));
      // Defter öğrenci sayfası: sayaç satırı
      await p.evaluate((k) => mdSec(encodeURIComponent(k)), anahtar); await p.waitForSelector('.mpk-dsat');
      dogrula(/Sayaç/.test(await p.locator('.mpk-dsat').innerText()), 'Defter sayaç satırı');
      await p.screenshot({ path: O + 'defter.png' });
      // telefon: toplu ekran taşmaz
      await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => mpkTopluAc()); await p.waitForSelector('.mpk-tl'); await p.waitForTimeout(300);
      dogrula(await p.evaluate(() => { let pn = document.querySelector('.mpk-pen'); return pn.scrollWidth <= pn.clientWidth + 1 && document.documentElement.scrollWidth <= innerWidth + 1; }), '390 px taşma');
      await p.screenshot({ path: O + 'telefon.png' });
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
    log('toplu sayaç 7→5→7 (paket_baslangic, tarihsiz önceki dersler) · çip sıradaki 8/8 · 8. ders → pencere + "bitmiştir / bugün itibarıyla yenilenmiştir" + WhatsApp + |bitti meta + yeni paket ödendi · 💳 öneri · 390 px');
  } finally {
    for (const k of ['paket_hatirlatma', 'paket_odeme', 'paket_baslangic']) { const v = await metaOku(k).catch(() => ({})); Object.keys(v).filter((x) => x === anahtar || x.startsWith(anahtar + '|')).forEach((x) => delete v[x]); await miloApi('/meta/' + k, { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(v) }) }).catch(() => {}); }
    for (const t of tarihler.concat([bugun])) await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: t, ad: A }) }).catch(() => {});
    await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(A), { method: 'DELETE' }).catch(() => {});
  }
}
