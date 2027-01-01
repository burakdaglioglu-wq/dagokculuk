// 🔎 v687 (kullanıcı: "yeni oluşturduğum sporcu ve arama sonuçları arama kutusunun hemen altında, kartların üstünde çıksın").
// DAĞ Sporcular & Skor ve Milo Üyeler, 390 px, gerçek yazma ve tıklama. DAĞ'da yazan istekler kesilir, Milo'daki test üyesi silinir.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, miloApi, miloOturumAl, yataydaTasmaYok, benzersiz, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const cek = (p, n) => process.env.E2E_EKRAN ? p.screenshot({ path: process.env.E2E_EKRAN + '-' + n + '.png' }) : 0;
  const ust = (p, ara, x, kart) => p.evaluate(([a, x, k]) => { const A = document.querySelector(a).getBoundingClientRect(), X = document.querySelector(x).getBoundingClientRect(), K = document.querySelector(k).getBoundingClientRect(); return { bosluk: X.top - A.bottom, once: X.bottom <= K.top + 1, ekranda: X.top > 0 && X.top < innerHeight - 120 }; }, [ara, x, kart]);
  { const AD = benzersiz('ZIRVE TEST '), { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
    try {
      await p.route('**/api/**', (r) => r.request().method() === 'GET' || /giris/.test(r.request().url()) ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true,"applied":true}' }));
      await uygulamaAc(p); await yoneticiAc(p, 'kullanicilar'); await p.waitForSelector('#ys-ekran .ys-sat:not(.bas)');
      await p.locator('#ys-ekran .ap-araclar .ana').click(); await p.fill('#yon-sporcu-ad', AD); await p.selectOption('#yon-sporcu-grup', 'minikler'); await p.locator('button', { hasText: 'Kalıcı olarak ekle' }).click(); await p.waitForSelector('#ys-yeni .ys-sat');
      let u = await ust(p, '#yonetici-arama', '#ys-yeni .ys-sat', '#ys-ekran .ap-kpi'); dogrula(u.once && u.ekranda && u.bosluk < 90, 'DAĞ yeni sporcu üstte değil ' + JSON.stringify(u)); esit(await p.locator('#yon-sporcu-ad').count(), 0, 'form kapanmadı'); await cek(p, 'dag-yeni');
      await p.locator('#ys-yeni .isl button').click(); esit(await p.locator('#ys-ekran .ys-skor').count(), 1, 'skorlar bir kez açılmalı'); await p.locator('#ys-yeni .isl button').click();
      await p.locator('#yonetici-arama').pressSequentially('zirve te'); await p.waitForSelector('#ys-sonuc .ys-sat:not(.bas)'); u = await ust(p, '#yonetici-arama', '#ys-sonuc .ys-sat:not(.bas)', '#ys-ekran .ap-kpi'); dogrula(u.once && u.ekranda && u.bosluk < 90, 'DAĞ sonuç üstte değil ' + JSON.stringify(u)); esit(await p.evaluate(() => document.activeElement.id), 'yonetici-arama', 'odak'); await cek(p, 'dag-ara');
      await p.evaluate(() => { _yonGrupFiltre = 'buyukler'; yoneticiPaneliCiz(); }); await p.locator('#ys-sonuc button', { hasText: 'Süzgeci kaldır' }).click(); await p.waitForSelector('#ys-sonuc .ys-sat:not(.bas)');
      await p.locator('#ys-sonuc .yn-isim').first().click(); await p.waitForSelector('#yn-kart-ic'); dogrula((await p.innerText('#yn-kart-ic')).includes(AD), 'profil açılmadı'); await p.evaluate(() => ynKartKapat());
      await p.fill('#yonetici-arama', ''); dogrula(await p.evaluate(() => document.querySelector('#ys-yeni').compareDocumentPosition(document.querySelector('.ap-kpi')) & 4), 'arama silinince yeni eklenen'); await p.locator('#ys-yeni button', { hasText: 'Gizle' }).click(); esit(await p.locator('#ys-yeni').count(), 0, 'gizle'); dogrula(await yataydaTasmaYok(p), 'DAĞ taşma');
      esit(hatalar.length, 0, 'DAĞ hata: ' + hatalar.join(' | '));
    } finally { await ctx.close(); } }
  { const AD = benzersiz('Zırve '), G = 'E2E Grup', tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
    try {
      await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof mufKaydet === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await p.waitForTimeout(800);
      await p.evaluate(() => miloSekme('uyeler')); await p.waitForSelector('.mul-sat'); await p.evaluate(([g, a]) => { miloUyeFormAc(); const o = mufDeger; window.mufDeger = (id) => ({ 'muf-ad': a, 'muf-grup': g }[id] ?? o(id)); _muf.grup = g; return Promise.resolve(mufKaydet(false)).finally(() => { window.mufDeger = o; }); }, [G, AD]);
      await p.waitForSelector('#mul-yeni .mul-sat', { timeout: 8000 }); const ad = await p.innerText('#mul-yeni .mul-ad'); let u = await ust(p, '.mul-ara', '#mul-yeni .mul-sat', '.mul-ozet'); dogrula(u.once && u.ekranda && u.bosluk < 90, 'Milo yeni üye üstte değil ' + JSON.stringify(u)); await cek(p, 'milo-yeni');
      await p.locator('.mul-ara').pressSequentially('zirve'); await p.waitForSelector('#mul-sonuc .mul-sat'); u = await ust(p, '.mul-ara', '#mul-sonuc .mul-sat', '.mul-ozet'); dogrula(u.once && u.bosluk < 90, 'Milo sonuç üstte değil ' + JSON.stringify(u)); esit(await p.inputValue('.mul-ara'), 'zirve', 'yazarken odak kayboldu'); dogrula((await p.innerText('#mul-sonuc')).includes(ad), 'ı/i araması'); await cek(p, 'milo-ara');
      dogrula(await yataydaTasmaYok(p), 'Milo taşma'); esit(hatalar.length, 0, 'Milo hata: ' + hatalar.join(' | '));
    } finally { await ctx.close(); for (const m of (await miloApi('/members')).d.members.filter((x) => x.ad.toLocaleUpperCase('tr') === AD.toLocaleUpperCase('tr'))) await miloApi('/members/' + encodeURIComponent(m.grup) + '/' + encodeURIComponent(m.ad), { method: 'DELETE' }); } }
  log('DAĞ + Milo: yeni kişi ve sonuçlar kutunun altında, ı/i, süzgeç, profil açılışı');
}
