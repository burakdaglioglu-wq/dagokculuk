// Milo v500 (2026-12-01) ders penceresinden öğrenci yönetimi: kullanıcı — "Hira 2 YAŞ GRUP 4'te ama Defter 2 YAŞ GRUP 1 gösteriyor;
// buradan sporcuları yönetebilmeliyim, oradan oraya gönderebilmeliyim, bu tarihe kadar burada / bu tarihten sonra burada demeliyim."
// (1) kayıt grubu farklı rozeti + "Kayıt grubunu … yap" (rename); (2) Gelecek Pzt'den başka derse taşı → bugün eski derste, yeni derste
// "yakında"; (3) tarih ver / kaldır; (4) sunucu ters tarihi reddeder; geçmiş gün yoklama listesi tarihe göre; (5) 0002 doğum yılı yaş göstermez; telefon.
import { miloApi, sayfaAc, B, dogrula, esit, miloOturumAl } from '../yardimci.mjs';

export default async function ({ log }) {
  const tok = await miloOturumAl();
  const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 900 });
  await ctx.addInitScript((t) => { localStorage.setItem('milo_oturum', t); }, tok);
  const n = Date.now() % 100000, A = 'TestTasiA' + n, Bd = 'TestTasiB' + n, G1 = 'TestTasiKayit' + n, UYE = 'TEST TASI ' + (n % 1000);
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const pzt = (() => { let d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return iso(d); })();
  let sa, sb, grup = G1;
  const slotlar = async () => (await miloApi('/antrenman-programi')).d.slots;
  const ac = async (id) => { await p.evaluate(async (id) => { miloProgram = (await miloApi('/antrenman-programi')).slots; miloDersRosterAc(id); }, id); await p.waitForSelector('.mdp-kisi'); };
  try {
    sa = (await miloApi('/antrenman-programi', { method: 'POST', body: JSON.stringify({ grup: A, gunler: [2, 4], baslangicSaat: '11:00', bitisSaat: '11:45', kapasite: 6 }) })).d.id;
    sb = (await miloApi('/antrenman-programi', { method: 'POST', body: JSON.stringify({ grup: Bd, gunler: [3], baslangicSaat: '12:00', bitisSaat: '12:45', kapasite: 6 }) })).d.id;
    await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: G1, ad: UYE, dogumTarihi: '0002-06-21' }) });
    await miloApi('/antrenman-programi/' + sa + '/katilimci', { method: 'POST', body: JSON.stringify({ grup: G1, ad: UYE }) });
    await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof mdpTasi === 'function');
    await p.evaluate(() => miloUygulamayaGir()); await p.waitForTimeout(600);
    await p.evaluate(() => miloSekme('program')); await p.waitForTimeout(1500);
    // (5) hatalı doğum yılı
    esit(await p.evaluate(() => miloYasMetin('0002-06-21')), null, '0002 doğum yılı yaş gösteriyor');
    // (1) kayıt grubu rozeti + düzelt
    await ac(sa);
    const sat = p.locator('.mdp-kisi', { hasText: UYE });
    dogrula(await sat.locator('.mdp-rz.grup').count() === 1, 'kayıt grubu farklı rozeti yok');
    await sat.locator('.mdp-kisi-ac').click();
    await p.locator('.mdp-islemler button', { hasText: 'Kayıt grubunu' }).click(); await p.waitForTimeout(1500);
    const uyeler = (await miloApi('/members')).d.members;
    dogrula(uyeler.some((u) => u.grup === A && u.ad === UYE), 'kayıt grubu ders adına dönmedi'); grup = A;
    esit(await p.locator('.mdp-kisi', { hasText: UYE }).locator('.mdp-rz.grup').count(), 0, 'düzeltmeden sonra rozet duruyor');
    // (2) Gelecek Pzt'den B'ye taşı (grup düzeltmeden sonra panel açık kalır)
    if (!(await p.locator('.mdp-islemler').count())) await p.locator('.mdp-kisi', { hasText: UYE }).locator('.mdp-kisi-ac').click();
    await p.locator('.mdp-islemler button', { hasText: 'Başka derse taşı' }).click();
    await p.locator('.mdp-hedefler button', { hasText: Bd }).click();
    await p.locator('.mdp-panel .mdp-cipler button', { hasText: 'Gelecek Pzt' }).click();
    const kutu = p.locator('#mdp-tasi-grup'); if (await kutu.count()) await kutu.uncheck();
    await p.locator('.mdp-panel .mdp-kucuk', { hasText: 'Taşı' }).click(); await p.waitForTimeout(1500);
    let s = await slotlar(), a = s.find((x) => x.id === sa), b = s.find((x) => x.id === sb);
    esit(a.katilimciTum.find((k) => k.ad === UYE).bit, pzt, 'eski derste bitiş Pzt değil');
    dogrula(a.katilimcilar.some((k) => k.ad === UYE), 'bugün hâlâ eski derste olmalı');
    esit(b.katilimciTum.find((k) => k.ad === UYE).bas, pzt, 'yeni derste başlangıç Pzt değil');
    dogrula(!b.katilimcilar.some((k) => k.ad === UYE), 'yeni derste bugünden görünmemeli');
    dogrula(await p.locator('.mdp-kisi', { hasText: UYE }).locator('.mdp-rz.son').count() === 1, 'eski derste "son ders" rozeti yok');
    await ac(sb);
    dogrula(await p.locator('.mdp-ara-bas', { hasText: 'Yakında' }).count() === 1, 'yeni derste "Yakında başlayacak" yok');
    // (4) yoklama listesi tarihe göre (MA): Pzt'den önceki gün yok, Pzt'de var
    const liste = await p.evaluate(async ([id, pzt]) => { await maYukle(true); let s = MA.slotlar.find((x) => x.id === id); let once = new Date(pzt + 'T12:00:00'); once.setDate(once.getDate() - 1); return [maSlotUyeler(s, mdIso(once)).length, maSlotUyeler(s, pzt).length]; }, [sb, pzt]);
    esit(JSON.stringify(liste), '[0,1]', 'yoklama listesi ders kaydı tarihine uymuyor');
    // (3) tarihleri kaldır → bugünden derste
    await p.locator('.mdp-kisi', { hasText: UYE }).locator('.mdp-kisi-ac').click();
    await p.locator('.mdp-islemler button', { hasText: 'tarih ver' }).click();
    await p.locator('.mdp-panel .mdp-kucuk2', { hasText: 'Tarihleri kaldır' }).click(); await p.waitForTimeout(1200);
    b = (await slotlar()).find((x) => x.id === sb);
    dogrula(b.katilimcilar.some((k) => k.ad === UYE), 'tarih kaldırınca bugünden derste değil');
    // (4b) sunucu ters tarih reddi
    const ters = await miloApi('/antrenman-programi/' + sb + '/katilimci', { method: 'PATCH', body: JSON.stringify({ grup: A, ad: UYE, bas: '2026-12-10', bit: '2026-12-05' }) });
    esit(ters.s, 400, 'ters tarih kabul edildi');
    // telefon
    await p.setViewportSize({ width: 375, height: 760 });
    if (!(await p.locator('.mdp-islemler').count())) await p.locator('.mdp-kisi', { hasText: UYE }).locator('.mdp-kisi-ac').click();
    await p.locator('.mdp-islemler button', { hasText: 'Başka derse taşı' }).click(); await p.waitForTimeout(300);
    const tas = await p.evaluate(() => { let m = document.querySelector('.mdp'); return m.scrollWidth <= m.clientWidth + 1; });
    dogrula(tas, 'telefonda pencere yatay taşıyor'); await p.screenshot({ path: 'tests/e2e/_cikti/182-tasi-telefon.png' });
    dogrula(!hatalar.length, 'sayfa hatası: ' + hatalar.join(' | '));
    log('kayıt grubu düzelt, ileri tarihli taşıma, yakında/son ders, tarihe göre yoklama listesi, tarih kaldır, ters tarih reddi, telefon ✓');
  } finally {
    for (const id of [sa, sb]) if (id) await miloApi('/antrenman-programi/' + id, { method: 'DELETE' }).catch(() => {});
    for (const g of [G1, A]) await miloApi('/members/' + encodeURIComponent(g) + '/' + encodeURIComponent(UYE), { method: 'DELETE' }).catch(() => {});
    await ctx.close();
  }
}
