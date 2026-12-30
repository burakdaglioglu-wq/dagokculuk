// Milo · 📦 Paket takibi (2026-12-10, kullanıcı: "her sekiz derste bir yeni paket ama hangisi birinci ders hangisi sekizinci ders
// bilmiyorum; sekizinci ders tamamlandığında veliye 'Ders paketiniz bitmiştir, bugün itibarıyla yenilenmiştir' gitmeli").
// 7 kayıt → toplu "Paket sayaçları"nda 7/8; − ile 5 yapılır, kaydedilir (meta paket_baslangic: son ders = 5., öncesi tarihsiz);
// tekrar 7'ye; v672: 8. ders girilince MESAJ PENCERESİ AÇILMAZ, Defter'de "Bitmediyse değiştir" → "1 dersi daha var" 7/8 yapar;
// dün 8. ders, bugün yeni paketin 1. dersi → "🆕 Yeni paket başladı" penceresi, mesaj, WhatsApp veli no, meta (|basladi), "Paket
// ödendi"; elle düzeltince önceki paket ve ödemesi kaybolmaz (uygulama + veli panosu); 💳 ödeme önerisi; 390 px taşma yok. Test üyesi, yoklamaları ve meta kayıtları sonunda silinir.
import { miloApi, miloOturumAl, esit, dogrula, benzersiz, sayfaAc, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const G = benzersiz('E2E PkSayac '), A = 'SAYAC ' + G, gun = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const tarihler = [24, 21, 17, 14, 10, 7, 4].map(gun), bugun = gun(0), dun = gun(1), anahtar = G + '|' + A, O = 'tests/e2e/_cikti/214-';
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
      dogrula(await p.locator('.md-liste button', { hasText: 'Paket takibi' }).count() === 1, 'Defter listesinde Paket takibi düğmesi');
      await p.locator('.md-liste button', { hasText: 'Paket takibi' }).click(); await p.locator('.mpt-sek button', { hasText: 'Sayaçları' }).click();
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
      // dün yoklama → 8. ders → pencere YOK, yalnız bilgi
      const post = (t) => p.evaluate(([g, a, b]) => miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: b, ad: a, grup: g, saat: '10:00', elle: true, geldi: true }) }), [G, A, t]);
      const durum = () => p.evaluate((k) => { let o = mdHesap(mdUye(k)); return o.paketler.map((x) => x.no + ':' + x.dersler.length).join(' '); }, anahtar);
      await post(dun); await p.waitForTimeout(2600);
      esit(await p.locator('.mpk-kart').count(), 0, '8. derste veli penceresi açılmaz'); esit(await durum(), '1:8', 'paket 8/8');
      const cip8 = await p.evaluate(([k, b]) => { let u = mdUye(k); return mpkCip({ grup: u.grup, ad: u.ad }, b); }, [anahtar, dun]);
      dogrula(/8\/8/.test(cip8) && /paket bitti/.test(cip8) && /mpkSayacAc/.test(cip8), 'çip 8/8, dokununca değişir: ' + cip8);
      await p.evaluate((k) => mdSec(encodeURIComponent(k)), anahtar); await p.waitForSelector('.md-uyari.paket');
      dogrula(/yeni paketin ilk dersinde/.test(await p.locator('.md-uyari.paket').innerText()), 'biten paket uyarısı'); dogrula(await p.evaluate((ad) => { let x = [...document.querySelectorAll('.md-ph-s')].find((q) => q.textContent.includes(ad)); return x && /bitti/.test(x.textContent) && !/Hatırlat|Mesaj/.test(x.textContent) && /Değiştir/.test(x.textContent); }, A), 'listede mesaj yok, Değiştir var');
      // ✋ bitmedi → 7/8; sonra geri 8
      await p.locator('.md-uyari.paket button').click(); await p.waitForSelector('.mpk-secler'); await p.screenshot({ path: O + 'degistir.png' });
      await p.locator('.mpk-btn', { hasText: '1 dersi daha var' }).first().click(); await p.locator('.mpk-ayak .mpk-btn.ana').click(); await p.waitForTimeout(900); esit(await durum(), '1:7', 'elle 7/8');
      await p.evaluate((k) => mpkSayacAc(encodeURIComponent(k)), anahtar); await p.waitForSelector('.mpk-secler'); await p.locator('.mpk-sec', { hasText: '8' }).click(); await p.locator('.mpk-ayak .mpk-btn.ana').click(); await p.waitForTimeout(900); esit(await durum(), '1:8', 'yine 8/8');
      await p.evaluate(async (k) => { MD.odeme = await mdMetaYaz('paket_odeme', { [k + '|1']: { odendi: true, tutar: 1400, odemeTarihi: mdIso(new Date()), t: 1 } }); }, anahtar);
      // bugün → yeni paketin 1. dersi → pencere
      await post(bugun); await p.waitForSelector('.mpk-kart', { timeout: 10000 });
      const pen = await p.locator('.mpk-pen').innerText();
      dogrula(/Yeni paket başladı/.test(pen) && pen.includes(A) && /2\. paket başladı · 1\/8/.test(pen), 'pencere: ' + pen.slice(0, 200));
      const msg = await p.locator('.mpk-msj textarea').inputValue();
      dogrula(/yeni ders paketiniz \(2\. paket\) bugün başlamıştır/.test(msg) && !/bitmiştir/.test(msg) && /Paket ücreti: 1400/.test(msg), 'mesaj: ' + msg);
      await p.screenshot({ path: O + 'basladi.png' });
      await p.locator('.mpk-kart .mpk-btn.ana').click(); await p.waitForTimeout(900);
      const acilan = await p.evaluate(() => window.__acilan[0] || '');
      dogrula(acilan.startsWith('https://api.whatsapp.com/send?phone=905321234567&text=') && decodeURIComponent(acilan).includes('başlamıştır'), 'WhatsApp: ' + acilan.slice(0, 90));
      dogrula((await metaOku('paket_hatirlatma'))[anahtar + '|2|basladi'], 'gönderildi (|basladi) sunucuda');
      await p.fill('.mpk-tutar', '1500'); await p.locator('.mpk-kart .mpk-btn', { hasText: 'Paket ödendi' }).click(); await p.waitForTimeout(900);
      const od = (await metaOku('paket_odeme'))[anahtar + '|2'];
      dogrula(od && od.odendi && od.tutar === 1500 && od.odemeTarihi === bugun, 'yeni paket ödemesi: ' + JSON.stringify(od));
      await p.evaluate(() => mpkKapat());
      // elle 3/8 yapılınca 1. paket ve ödemesi durur; veli panosu aynı
      await p.evaluate((k) => mpkSayacAc(encodeURIComponent(k)), anahtar); await p.waitForSelector('.mpk-secler'); dogrula(await p.locator('.mpk-btn', { hasText: 'Yeni paket başlamadı' }).count() === 1, 'başlamadı düğmesi'); await p.locator('.mpk-sec', { hasText: '3' }).click(); await p.locator('.mpk-ayak .mpk-btn.ana').click(); await p.waitForTimeout(900);
      esit(await durum(), '1:8 2:3', 'önceki paket kaybolmaz'); esit(await p.evaluate((k) => mdOzet(mdUye(k)).odemeler.length, anahtar), 2, 'iki ödeme görünür');
      const vp2 = (await miloApi('/sporcu-girisi', { method: 'POST', body: JSON.stringify({ ad: A, dogumYili: '2023' }) }, true)).d.sporcu; esit(vp2.paket.no + ':' + vp2.paket.dersler.length + ' ' + vp2.odemeler.length, '2:3 2', 'veli panosu: ' + JSON.stringify(vp2.odemeler));
      await p.evaluate((k) => mpkSayacAc(encodeURIComponent(k)), anahtar); await p.waitForSelector('.mpk-secler'); await p.locator('.mpk-sec', { hasText: '1' }).click(); await p.locator('.mpk-ayak .mpk-btn.ana').click(); await p.waitForTimeout(900); esit(await durum(), '1:8 2:1', 'yine 1/8');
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
    log('toplu sayaç 7→5→7 (paket_baslangic, tarihsiz önceki dersler) · çip sıradaki 8/8 · 8. derste mesaj yok, elle bitmedi · yeni paketin 1. dersi → pencere + WhatsApp + |basladi meta + ödendi · düzeltince geçmiş durur · 💳 öneri · 390 px');
  } finally {
    for (const k of ['paket_hatirlatma', 'paket_odeme', 'paket_baslangic']) { const v = await metaOku(k).catch(() => ({})); Object.keys(v).filter((x) => x === anahtar || x.startsWith(anahtar + '|')).forEach((x) => delete v[x]); await miloApi('/meta/' + k, { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(v) }) }).catch(() => {}); }
    for (const t of tarihler.concat([dun, bugun])) await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: t, ad: A }) }).catch(() => {});
    await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(A), { method: 'DELETE' }).catch(() => {});
  }
}
