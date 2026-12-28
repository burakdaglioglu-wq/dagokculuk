// 🛡️ Kim nerede? (v612): yönetici menüsünde açık oturumlar kişi kişi — cihaz, konum (şehir + ağ), IP, "neler yaptı" sayaçları, tek tek / toplu çıkış.
// Kontroller: /yonetim yeni alanları verir; yazma isteği bu cihazın sayacına işlenir (aynı tür 20 sn içinde tek iş); toplu çıkış uç noktası
// (başka kişi süzgeci) çalışır ve kendi oturumu kapatmaz; ekran kartları çizer; 390 px taşma yok.
import { sayfaAc, uygulamaAc, yoneticiAc, yataydaTasmaYok, api, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  let r = await api('/api/giris/yonetim'); esit(r.s, 200, 'yönetim verisi');
  const ben = r.d.cihazlar.find((c) => c.benim); dogrula(ben, 'bu cihaz listede'); dogrula('yer' in ben && 'hareket' in ben && 'son_islem' in ben, 'yeni alanlar: ' + Object.keys(ben));
  const once = JSON.parse(ben.hareket || '{}').silme || 0;
  await api('/api/teams/kn-yok-1', { method: 'DELETE' }); await api('/api/teams/kn-yok-2', { method: 'DELETE' }); await new Promise((x) => setTimeout(x, 600));
  r = await api('/api/giris/yonetim'); const h = JSON.parse(r.d.cihazlar.find((c) => c.benim).hareket || '{}');
  dogrula(h.silme === once + 1 || (once === 0 && h.silme >= 1), 'art arda iki silme tek iş: ' + JSON.stringify(h)); esit(h._t, 'silme', 'son tür');
  r = await api('/api/giris/yonetim/cihazlar?kullanici=999999', { method: 'DELETE' }); esit(r.s, 200, 'toplu çıkış'); esit(r.d.n, 0, 'olmayan kişide 0 oturum');
  r = await api('/api/giris/ekran', { method: 'POST', body: JSON.stringify({ ekran: 'km' }) }); esit(r.s, 200, 'ekran bildirimi'); esit((await api('/api/giris/ekran', { method: 'POST', body: JSON.stringify({ ekran: 'x' }) })).s, 400, 'geçersiz ekran');
  r = await api('/api/giris/yonetim'); esit(r.s, 200, 'kendi oturumu açık kaldı'); dogrula(JSON.parse(r.d.cihazlar.find((c) => c.benim).hareket).km >= 1, 'karışık sınıf işaretlendi');
  dogrula(r.d.gunluk.some((g) => g.olay === 'cihaz-cikar' && /toplu/.test(g.detay || '')), 'toplu çıkış günlüğe yazıldı');
  r = await api('/api/giris/yonetim/cihazlar', { method: 'DELETE' }, true); esit(r.s, 401, 'oturumsuz toplu çıkış reddedilir');
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 860 });
  try {
    await uygulamaAc(p); await yoneticiAc(p, 'kimnerede'); await p.waitForSelector('#kn-panel .kn-kart', { timeout: 15000 });
    await p.locator('.yon-sidebar-btn', { hasText: 'Menü' }).click(); await p.locator('.ym-sayfa .ym-oge', { hasText: 'Kim nerede?' }).click(); await p.waitForSelector('#kn-panel .kn-kart', { timeout: 15000 }); // v652: Menü sayfasında
    dogrula(await p.locator('.kn-kart.canli', { hasText: 'bu cihaz' }).count() >= 1, 'bu cihaz yeşil'); dogrula(/silme/.test(await p.locator('.kn-kart.canli').first().innerText()), 'neler yaptı sayacı');
    dogrula(!(await p.locator('#yon-lig-bar').isVisible().catch(() => false)), 'grup çubuğu gizli');
    dogrula(await p.locator('.kn-kart.canli .gv-chip', { hasText: 'Karışık Sınıf' }).count() >= 1, 'Karışık Sınıf rozeti');
    const metin = await p.locator('#kn-panel').innerText(); dogrula(!metin.includes('/api/') && !/veli/i.test(metin), 'sporcu/veli adlı kayıtlar görünmez');
    await p.screenshot({ path: 'tests/e2e/_cikti/258-kim-nerede.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); dogrula(await yataydaTasmaYok(p), '390 px taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/258-telefon.png' });
    esit(hatalar.filter((x) => !/favicon|Failed to load resource/.test(x)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('yeni alanlar · ekran bildirimi (Karışık Sınıf) · sporcu/veli kaydı yok · silme sayacı (art arda tek iş) · toplu çıkış + günlük · oturumsuz 401 · ekran + 390 px');
  } finally { await ctx.close(); }
}
