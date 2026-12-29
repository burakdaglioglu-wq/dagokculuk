// 💰 Para bölümü + Bugün (v652, kullanıcı: "gelir gidere daha fazla önem", "giderde eğitmene tıklayınca para eğitmenin kendi sayfasına
// işlensin, şu ana kadar kaç para vermişim göster, yalnız ben göreyim"). GERÇEK tıklamayla: kasa sayımı, gider → eğitmen seçimi → profil
// toplamı, Eğitmenler kartı, geri al, düzenli ödeme + Ödendi (iki kez yazılmaz), gelir, düzelt, ara, göz kapanınca gizli, 3 ekran boyu.
// Eğitmen hesabı mali uçları okuyamaz (DAGSK_TEST_EGITMEN_TOKEN verilirse). Bütün test kayıtları sonunda silinir.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, yataydaTasmaYok, benzersiz, B } from '../yardimci.mjs';

const sayi = (s) => { const m = String(s).replace(/−\s*/g, '-').match(/-?[\d.]+/); return m ? +m[0].replace(/\./g, '') : NaN; };
export default async function ({ log }) {
  const im = benzersiz('E2E'), pid = 'psn_e2e_' + im, ad = 'Melek ' + im, cekim = process.env.E2E_EKRAN;
  const eskiAyar = ((await api('/api/meta/para_ayar')).d || {}).value;
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  const cek = async (n) => { if (cekim) await p.screenshot({ path: cekim + '-' + n + '.png' }); };
  const giderler = async () => (await api('/api/gider')).d.giderler, bekle = (ms) => p.waitForTimeout(ms);
  try {
    await uygulamaAc(p);
    await p.evaluate(({ pid, ad }) => { personelDB.push({ id: pid, ad, ucret: '' }); _aidatKilitAcikMi = true; _aidatSon = Date.now(); }, { pid, ad });
    await yoneticiAc(p, 'panel');
    await p.waitForSelector('#pr-bugun .kasa', { timeout: 30000 }); await bekle(800); await cek('bugun-390');
    dogrula(await yataydaTasmaYok(p), 'Bugün yatay taşma');
    esit(await p.locator('#yon-bottom-nav button').count(), 5, 'alt çubuk 5 düğme');
    // Para › kasayı yaz
    await p.locator('#yon-bottom-nav button', { hasText: 'Para' }).click();
    await p.waitForSelector('#pr-kok .kasa'); 
    await p.locator('#pr-kok [data-pr="kasa"]').first().click();
    await p.fill('#pr-kn', '10.000'); await p.fill('#pr-kb', '50.000'); await cek('kasa-form'); await p.locator('#pr-ort .btn.a').click();
    await p.waitForFunction(() => /60\.000/.test((document.querySelector('#pr-kok .dev') || {}).textContent || ''), null, { timeout: 8000 });
    // ＋ → Eğitmen → kime?
    await p.locator('#yon-bottom-nav .ekle').click(); await p.waitForSelector('#pr-t');
    await p.fill('#pr-t', '3.500'); await p.locator('#pr-ort .cip button', { hasText: /^Eğitmen$/ }).click();
    esit(await p.inputValue('#pr-t'), '3.500', 'kategori değişince tutar kaybolmamalı');
    await p.locator('#pr-ort .btn.a').click(); dogrula(/Hangi eğitmene/.test(await p.innerText('#pr-h')), 'eğitmen seçmeden kaydetmemeli');
    await p.locator('#pr-ort .kimler button', { hasText: ad }).click(); await p.locator('#pr-ort .cip button', { hasText: 'Nakit' }).click();
    await p.fill('#pr-a', im + ' maaş'); await cek('gider-egitmen'); dogrula(await yataydaTasmaYok(p), 'form taşma');
    await p.locator('#pr-ort .btn.a').click(); await p.waitForFunction((a) => ((document.querySelector("#pr-tost") || {}).textContent || "").includes(a), ad, { timeout: 8000 });
    await p.waitForFunction(() => /56\.500/.test((document.querySelector('#pr-kok .dev') || {}).textContent || ''), null, { timeout: 8000 });
    let g = (await giderler()).find((x) => x.personel === pid); dogrula(g && g.tutar === 3500 && g.kategori === 'Eğitmen' && g.yontem === 'nakit', 'gider eğitmene bağlanmadı: ' + JSON.stringify(g));
    // Para nereye gitti › Eğitmen › kişi → profil: bugüne kadar verdiğim
    await p.locator('#pr-kok .kisi button', { hasText: ad }).click(); await p.waitForSelector('#ps-toplam');
    dogrula(/3\.500/.test(await p.innerText('#ps-toplam .ps-top b')), 'profilde toplam yok'); await cek('profil-390');
    // profilden ikinci ödeme
    await p.locator('#ps-toplam .ap-btn.ana').click(); await p.waitForSelector('#pr-t'); await p.fill('#pr-t', '1500'); await p.locator('#pr-ort .btn.a').click();
    await p.waitForFunction(() => /5\.000/.test((document.querySelector('#ps-toplam .ps-top b') || {}).textContent || ''), null, { timeout: 8000 });
    // geri al
    await p.locator('#pr-tost button', { hasText: 'Geri al' }).click();
    await p.waitForFunction(() => /3\.500/.test((document.querySelector('#ps-toplam .ps-top b') || {}).textContent || ''), null, { timeout: 8000 });
    // göz kapanınca toplam görünmez, açınca gelir
    await p.evaluate(() => { yoneticiSekmeAktif = 'panel'; paraGoster(false); }); dogrula(!(await p.locator('#ps-toplam').count()) && !/3\.500/.test(await p.innerText('#ps-profil')), 'göz kapalıyken tutar görünüyor');
    await p.evaluate(() => paraGoster(true)); await p.waitForSelector('#ps-toplam');
    await p.evaluate(() => psProfilKapat());
    // eski gider: adı geçiyor, bağlı değil → Bağla
    await api('/api/gider', { method: 'POST', body: JSON.stringify({ tarih: g.tarih, kategori: 'Diğer', aciklama: ad + ' avans', tutar: 700 }) });
    await p.evaluate(async (id) => { await prYukle(true); psProfilAc(id); }, pid); await p.locator('#ps-bagla button', { hasText: 'Bağla' }).click();
    await p.waitForFunction(() => /4\.200/.test((document.querySelector('#ps-toplam .ps-top b') || {}).textContent || ''), null, { timeout: 8000 });
    await p.evaluate(() => psProfilKapat());
    // düzenli ödeme: bugün başlayan kira → bekleyen, Ödendi → gider; ikinci kez yazılamaz
    await p.evaluate(() => yonParaGit('duzenli')); await p.locator('#pr-kok .btn', { hasText: 'Yeni düzenli ödeme' }).click();
    const yarin = await p.evaluate(() => prEkle(prBugunIso(), 1));
    await p.fill('#pr-t', '15000'); await p.fill('#pr-a', im + ' kira'); await p.fill('#pr-d', yarin); await p.locator('#pr-ort .btn.a').click();
    const sat = p.locator('#pr-kok .sat', { hasText: im + ' kira' }).first(); await sat.waitFor(); dogrula(/yarın/.test(await sat.innerText()), 'yarın yazmalı'); await cek('duzenli-390');
    await sat.locator('.btn', { hasText: 'Ödendi' }).click(); await bekle(1200);
    const k = (await giderler()).filter((x) => x.aciklama === im + ' kira'); esit(k.length, 1, 'kira gidere bir kez yazılmalı');
    esit((await api('/api/gider', { method: 'POST', body: JSON.stringify({ tarih: g.tarih, kategori: 'Kira', aciklama: im + ' kira', tutar: 15000, duzenli: k[0].duzenli }) })).d.zatenVar, true, 'aynı ay ikinci kez yazıldı');
    // gelir + hareketler + arama (Türkçe harf) + düzelt
    await p.evaluate(() => yonParaGit('hareket')); await p.locator('#pr-kok .telb .btn', { hasText: 'Gelir ekle' }).click(); await p.waitForSelector('#pr-t'); dogrula(await p.locator('#pr-ort .yon .on.g').count() === 1, 'Gelir ekle gelir formunu açmalı'); await p.fill('#pr-t', '2.000,50'); await p.locator('#pr-ort .cip button', { hasText: 'Forma' }).click(); await p.fill('#pr-a', im + ' şört'); await p.locator('#pr-ort .btn.a').click(); await bekle(1000);
    await p.evaluate(() => yonParaGit('hareket')); await p.fill('#pr-ara', im.toLowerCase() + ' sort'); await p.locator('#pr-hl .sat').first().waitFor(); esit(await p.locator('#pr-hl .sat').count(), 1, 'aramada tek kayıt'); await cek('hareket-390');
    await p.locator('#pr-hl .sat').click(); await p.fill('#pr-t', '1800'); await p.locator('#pr-ort .btn.a').click(); await bekle(1000);
    esit((await api('/api/gelir')).d.gelirler.find((x) => x.aciklama === im + ' şört').tutar, 1800, 'gelir düzeltilmedi');
    // 3 boyutta taşma + Eğitmenler kartı + Menü
    for (const [w, h] of [[390, 844], [820, 1180], [1366, 860]]) {
      await p.setViewportSize({ width: w, height: h });
      for (const s of ['ozet', 'panel', 'hareket', 'duzenli']) { await p.evaluate((x) => yonParaGit(x), s); await bekle(700); dogrula(await yataydaTasmaYok(p), w + ' ' + s + ' yatay taşma'); if (s === 'ozet' || s === 'panel') await cek(s + '-' + w); }
      await p.evaluate(() => yoneticiSekme('panel')); await bekle(700); dogrula(await yataydaTasmaYok(p), w + ' bugün taşma'); await cek('bugun-' + w);
      await p.evaluate(() => yoneticiSekme('egitmenler')); await bekle(1500); dogrula(await yataydaTasmaYok(p), w + ' eğitmenler taşma'); await cek('egitmenler-' + w);
    }
    await p.locator('#yon-sidebar-nav button', { hasText: 'Menü' }).click(); await p.waitForSelector('.ym-sayfa .ym-kart'); await cek('menu-1366');
    await p.fill('#ym-ara', 'kira'); await p.locator('.ym-oge', { hasText: 'Para' }).click(); await p.waitForSelector('#pr-kok .kasa');
    if (process.env.DAGSK_TEST_EGITMEN_TOKEN) for (const u of ['/api/gider', '/api/gelir', '/api/meta/personel_odeme', '/api/meta/personel_bilgi', '/api/meta/personel_ders_ucret', '/api/meta/para_ayar'])
      esit((await fetch(B + u, { headers: { 'x-dagsk-oturum': process.env.DAGSK_TEST_EGITMEN_TOKEN } })).status, 401, 'eğitmen okuyabiliyor: ' + u);
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('para: kasa, gider → eğitmen → profil toplamı, geri al, göz, bağla, düzenli ödeme tek kayıt, gelir düzelt, arama, 3 boyut');
  } finally {
    await p.evaluate((id) => { const i = personelDB.findIndex((x) => x.id === id); if (i >= 0) personelDB.splice(i, 1); try { personeliKaydet(); } catch (e) {} }, pid).catch(() => {});
    await bekle(3000).catch(() => {}); await api('/api/personnel/' + pid, { method: 'DELETE' });
    for (const x of await giderler()) if (x.personel === pid || String(x.aciklama || '').includes(im)) await api('/api/gider/' + x.id, { method: 'DELETE' });
    for (const x of (await api('/api/gelir')).d.gelirler) if (String(x.aciklama || '').includes(im)) await api('/api/gelir/' + x.id, { method: 'DELETE' });
    const a = JSON.parse((await api('/api/meta/para_ayar')).d.value || '{}'), es = JSON.parse(eskiAyar || '{}'), y = {};
    Object.keys(a).forEach((x) => { if (JSON.stringify(a[x]) !== JSON.stringify(es[x])) y[x] = Object.assign({}, es[x] || a[x], { sil: es[x] ? es[x].sil : true, t: Date.now() + 5 }); });
    await api('/api/meta/para_ayar', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(y) }) });
    await ctx.close();
  }
}
