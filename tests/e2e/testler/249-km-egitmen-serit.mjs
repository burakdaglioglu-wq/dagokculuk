// ⏱ Karışık Sınıf ana ekranı · eğitmen giriş / çıkış şeridi (v601, kullanıcı: "eğitmen giriş saatlerini de ayarlayabileceğim bir şey yap, Karışık Sınıf'ta ana ekranda").
// Kontroller: şerit ana ekranda (araç açıkken gizli), pencerede ▶ Girdim (yönetici başka eğitmen için) → şeritte 🟢, ✏️ saat düzelt, ■ Çıktım, 🗑 sil.
// Yerel sunucuda gerçek /api/egitmen-saat; testin açtığı kayıtlar sonunda silinir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  let hedef = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => kmPlatformGoster());
    await p.waitForSelector('#kme-serit', { timeout: 10000 });
    await p.waitForFunction(() => !!(window._kmeIc && _kmeIc.KME.v), null, { timeout: 15000 });
    hedef = await p.evaluate(() => { const l = _kmeIc.kmeKisiler(), ben = _kmeIc.KME.v.ben; const x = l.find((k) => k.id !== ben.id && !k.acik && k.rol === 'egitmen') || l.find((k) => k.id !== ben.id && !k.acik); return x ? { id: x.id, ad: x.ad, once: x.kay.map((r) => r.id) } : null; });
    dogrula(hedef, 'başka bir eğitmen bulunmalı'); await p.screenshot({ path: 'tests/e2e/_cikti/249-1-serit.png' });
    await p.click('#kme-serit'); await p.waitForSelector('#kme-pen .kme-sat');
    const sat = () => p.locator('#kme-pen .kme-sat', { hasText: hedef.ad });
    await sat().locator('.kme-btn.gir').click(); await sat().locator('.kme-btn.cik').waitFor({ timeout: 10000 });
    const ilk = hedef.ad.split(/\s+/)[0]; dogrula(new RegExp('🟢 ' + ilk).test(await p.locator('#kme-serit').textContent()), 'şeritte içeride görünüyor');
    await p.screenshot({ path: 'tests/e2e/_cikti/249-2-pencere.png' });
    // ✏️ girişi 00:01'e çek, sonra Çıktım
    await sat().locator('.kme-ufak').first().click(); await p.fill('#kme-g', '00:01'); await p.locator('#kme-pen .kme-btn.ana').click();
    await p.waitForFunction((id) => _kmeIc.kmeKisiler().find((k) => k.id === id).acik.giris === '00:01', hedef.id, { timeout: 10000 });
    await sat().locator('.kme-btn.cik').click(); await sat().locator('.kme-btn.gir').waitFor({ timeout: 10000 });
    const r = await p.evaluate((h) => _kmeIc.kmeKisiler().find((k) => k.id === h.id).kay.filter((x) => h.once.indexOf(x.id) < 0), hedef);
    esit(r.length, 1, 'tek yeni kayıt'); esit(r[0].giris, '00:01', 'düzeltilen giriş'); dogrula(!!r[0].cikis, 'çıkış yazıldı: ' + r[0].cikis);
    // 🗑 sil
    await sat().locator('.kme-ufak').last().click(); await p.locator('#kme-pen .kme-btn.sil').click(); await p.evaluate(() => onayOnayla());
    await p.waitForFunction((h) => _kmeIc.kmeKisiler().find((k) => k.id === h.id).kay.filter((x) => h.once.indexOf(x.id) < 0).length === 0, hedef, { timeout: 10000 });
    // araç açıkken şerit görünmez
    await p.evaluate(() => { const d = document.getElementById('kme-pen'); if (d) d.remove(); kmAracSec('oyunlar'); }); await p.waitForTimeout(800);
    esit(await p.locator('#kme-serit').isVisible(), false, 'araç açıkken şerit gizli');
    esit(hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('şerit, Girdim (yönetici → ' + hedef.ad + '), ✏️ düzelt, Çıktım, sil, araçta gizli');
  } finally {
    if (hedef) await p.evaluate(async (h) => { try { await _kmeIc.kmeYukle(); const l = _kmeIc.kmeKisiler().find((k) => k.id === h.id); for (const r of (l ? l.kay : [])) if (h.once.indexOf(r.id) < 0) await megApi('/egitmen-saat/' + r.id, { method: 'DELETE' }); } catch (e) { } }, hedef).catch(() => {});
    await ctx.close();
  }
}
