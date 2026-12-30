// Milo · 📦 Paket takibi (v673): süzgeçler, programdan tahmini son ders + yeni paket günü, listeden "Bugün ödendi", mesaj penceresinden
// ve ✏️'den takibe dönüş, mesaj metnini düzenleme (alan ekleme, tanınmayan alan kaydedilmez, boş alanın satırı düşer, hazır metne dönüş),
// okuma hatasında metaya yazılmaz, eğitmende ödeme süzgeci yok, 390 px taşma yok. Test kayıtları ve eski metin sonunda geri konur.
import { miloApi, miloOturumAl, esit, dogrula, benzersiz, sayfaAc, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const G = benzersiz('E2E PkTakip '), A = 'YEDI ' + G, C = 'DOKUZ ' + G, gun = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const gA = [20, 17, 14, 11, 8, 5, 2].map(gun), gC = [26, 23, 20, 17, 14, 11, 8, 5, 2].map(gun), hg = (n) => new Date(gun(n) + 'T12:00:00').getDay(), O = 'tests/e2e/_cikti/307-';
  const metaOku = async (k) => { const r = await miloApi('/meta/' + k); return r.d && r.d.value ? JSON.parse(r.d.value) : {}; }, metaYaz = (k, v) => miloApi('/meta/' + k, { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(v) }) });
  const eskiMesaj = await metaOku('paket_mesaj'); let slot = null;
  try {
    await metaYaz('paket_mesaj', {});
    for (const [ad, l] of [[A, gA], [C, gC]]) {
      await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: G, ad, acilTelefon: '05321234567', dogumTarihi: '2023-03-03' }) });
      for (const t of l) await miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: t, ad, grup: G, saat: '10:00', elle: true, geldi: true }) });
    }
    slot = (await miloApi('/antrenman-programi', { method: 'POST', body: JSON.stringify({ grup: G, gunler: [hg(-1), hg(-4)], baslangicSaat: '10:00', bitisSaat: '10:45' }) })).d.id;
    for (const ad of [A, C]) await miloApi('/antrenman-programi/' + slot + '/katilimci', { method: 'POST', body: JSON.stringify({ grup: G, ad }) });
    const tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 860 });
    try {
      await ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof mptAc === 'function', null, { timeout: 30000 });
      await p.evaluate(() => { window.__acilan = []; window.open = (u) => { window.__acilan.push(u); return null; }; miloUygulamayaGir(); }); await p.waitForTimeout(600);
      await p.evaluate(() => miloSekme('defter')); await p.waitForSelector('.md-liste', { timeout: 20000 });
      await p.locator('.md-liste button', { hasText: 'Paket takibi' }).click(); await p.waitForSelector('.mpt-s'); await p.waitForTimeout(1200);
      await p.fill('.mpk-ara', G);
      const satir = (ad) => p.locator('.mpt-s', { hasText: ad }), suz = (s) => p.locator('.mpt-suz button[data-s="' + s + '"]').click();
      const yazi = (iso) => p.evaluate((i) => mptGunYazi(i), iso);
      const a = await satir(A).innerText(), c = await satir(C).innerText();
      dogrula(/1\. paket/.test(a) && /7\/8/.test(a) && a.includes('son ders ' + await yazi(gun(-1))) && a.includes('yeni paket ' + await yazi(gun(-4))), 'tahmin: ' + a);
      dogrula(/2\. paket/.test(c) && /1\/8/.test(c) && /Mesaj hazır/.test(c), 'dokuz: ' + c);
      await p.screenshot({ path: O + 'takip.png' });
      await suz('hafta'); esit(await satir(A).count() + ':' + await satir(C).count(), '1:0', '7 günde yenilenen');
      await suz('mesaj'); esit(await satir(A).count() + ':' + await satir(C).count(), '0:1', 'mesaj bekleyen');
      await suz('odeme'); esit(await satir(C).locator('.mpt-od').count(), 2, 'iki paketin ödemesi girilmemiş');
      // listeden ödeme
      await satir(C).locator('.mpt-od button', { hasText: '1. paket' }).click(); await satir(C).locator('.mpk-tutar').fill('1700'); await satir(C).locator('button', { hasText: 'Bugün ödendi' }).click(); await p.waitForTimeout(900);
      const od = (await metaOku('paket_odeme'))[G + '|' + C + '|1']; dogrula(od && od.odendi && od.tutar === 1700, 'ödeme: ' + JSON.stringify(od));
      esit(await satir(C).locator('.mpt-od').count(), 1, 'ödenen düştü, süzgeç yerinde');
      // ✏️ → vazgeç → takibe döner
      await satir(C).locator('button[title="Paketi elle değiştir"]').click(); await p.waitForSelector('.mpk-secler'); await p.locator('.mpk-ayak button', { hasText: 'Vazgeç' }).click(); esit(await p.locator('#mpt-l').count(), 1, 'takibe dönüş');
      // mesaj metni
      await p.locator('.mpt-sek button', { hasText: 'Mesaj metni' }).click(); await p.waitForSelector('#mpt-ta'); dogrula(await p.locator('#mpt-kaydet').isDisabled(), 'değişmeden kaydet kapalı');
      await p.screenshot({ path: O + 'metin.png' });
      await p.fill('#mpt-ta', 'Selam {isim}'); dogrula(/Tanınmayan alan: \{isim\}/.test(await p.locator('#mpt-hata').innerText()) && await p.locator('#mpt-kaydet').isDisabled(), 'tanınmayan alan');
      await p.fill('#mpt-ta', 'Selam! {telafi}\n{telafi}\nPaket {paket} başladı: '); await p.locator('.mpt-alanlar button', { hasText: 'Çocuğun adı' }).click();
      dogrula((await p.inputValue('#mpt-ta')).endsWith('başladı: {ad}'), 'alan imlece eklendi'); await p.locator('#mpt-kaydet').click(); await p.waitForTimeout(700);
      dogrula(/\{ad\}/.test((await metaOku('paket_mesaj')).basladi.metin), 'metin sunucuda');
      await p.locator('.mpt-sek button', { hasText: 'Takip' }).click(); await p.fill('.mpk-ara', G); await suz('mesaj'); await satir(C).locator('button', { hasText: 'Mesaj hazır' }).click(); await p.waitForSelector('.mpk-kart');
      const ilk = await p.evaluate(([g, x]) => mpkIlk(mdUye(g + '|' + x)), [G, C]);
      esit(await p.locator('.mpk-msj textarea').inputValue(), 'Paket 2 başladı: ' + ilk, 'yeni metin, boş alan satırı düşer');
      await p.locator('.mpk-kart .mpk-btn.ana').click(); await p.waitForTimeout(800); dogrula(decodeURIComponent(await p.evaluate(() => window.__acilan[0])).endsWith('Paket 2 başladı: ' + ilk), 'WhatsApp yeni metinle');
      await p.locator('.mpk-x').click(); await p.waitForSelector('#mpt-l'); esit(await satir(C).count(), 0, 'gönderilen mesaj bekleyenden düştü');
      // hazır metne dön
      await p.locator('.mpt-sek button', { hasText: 'Mesaj metni' }).click(); await p.locator('button', { hasText: 'Hazır metne dön' }).click(); await p.waitForTimeout(700); esit(await p.evaluate(() => mptMetin('basladi') === MPT_VARSAYILAN.basladi), true, 'hazır metin');
      // okuma hatasında yazma yok
      const once = JSON.stringify(await metaOku('paket_hatirlatma')); await p.route('**/api/milo/meta/paket_hatirlatma', (r) => r.request().method() === 'GET' ? r.fulfill({ status: 500, body: '{}' }) : r.continue());
      esit(await p.evaluate(() => mdMetaYaz('paket_hatirlatma', { zz: { t: 1 } }).then(() => 'yazdı', () => 'hata')), 'hata', 'okuma hatası'); await p.unroute('**/api/milo/meta/paket_hatirlatma'); esit(JSON.stringify(await metaOku('paket_hatirlatma')), once, 'kayıtlar yerinde');
      // eğitmen: ödeme yok
      esit(await p.evaluate(() => { let r = miloOturum; miloOturum = { ad: 'E', rol: 'egitmen' }; mptCiz(); let n = document.querySelectorAll('.mpt-suz button[data-s="odeme"], .mpt-od').length; miloOturum = r; return n; }), 0, 'eğitmende ödeme yok');
      await p.setViewportSize({ width: 390, height: 844 }); 
      for (const s of ['takip', 'mesaj', 'sayac']) { await p.evaluate((x) => mptSekme(x), s); await p.waitForTimeout(300); if (s !== 'sayac') await p.screenshot({ path: O + 'tel-' + s + '.png' }); dogrula(await p.evaluate(() => { let n = document.querySelector('.mpk-pen'), g = n.querySelector('.mpk-govde'); return n.scrollWidth <= n.clientWidth + 1 && g.scrollWidth <= g.clientWidth + 1; }), '390 px taşma: ' + s); }
      esit(hatalar.filter((h) => !/500/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
    log('süzgeçler · programdan tahmini günler · listeden ödeme · takibe dönüş · mesaj metni düzenle/uyarı/hazır metin · okuma hatasında yazmaz · eğitmende ödeme yok · 390 px');
  } finally {
    await metaYaz('paket_mesaj', eskiMesaj).catch(() => {});
    for (const k of ['paket_hatirlatma', 'paket_odeme', 'paket_baslangic']) { const v = await metaOku(k).catch(() => null); if (!v) continue; Object.keys(v).filter((x) => x.startsWith(G + '|')).forEach((x) => delete v[x]); await metaYaz(k, v).catch(() => {}); }
    if (slot) await miloApi('/antrenman-programi/' + slot, { method: 'DELETE' }).catch(() => {});
    for (const [ad, l] of [[A, gA], [C, gC]]) { for (const t of l) await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: t, ad }) }).catch(() => {}); await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(ad), { method: 'DELETE' }).catch(() => {}); }
  }
}
