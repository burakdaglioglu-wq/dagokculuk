// ⚠️ Ceza sistemi v488 (2026-11-30; kullanıcı: "oyunlarda ceza sistemini ayarlamam için bir yer ver, kapatabileyim; ceza sistemini sınav falan da ekle").
// Oyun ayarları penceresinde "⚠️ Ceza sistemi": ana anahtar, yer yer (Fitil Hattı, Uyuyan Dev, Dev Tahta, Gerilim, Seviye Testi), görev listesi +
// kendi görevin, "oyunlar da bu listeyi kullansın", görev süresi. Seviye Testi: serisinde ıska olan sporcuya görev kartı; ceza kapalıyken kart yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => localStorage.getItem('dag_km_ceza'));
    await p.evaluate(() => { localStorage.removeItem('dag_km_ceza'); kmOyunAyarAc('ceza'); });
    await p.waitForSelector('#km-oyun-ayar-modal .kmoa-ceza', { timeout: 10000 });
    esit(await p.evaluate(() => ['bomba', 'timsah', 'tahta', 'gerilim', 'sinav'].every((y) => kmCezaAcik(y))), true, 'varsayılan: hepsi açık');
    // ana anahtar kapat → hiçbir yerde ceza yok, panel tek satır
    await p.locator('#km-oyun-ayar-modal .kmoa-ceza button', { hasText: 'AÇIK' }).first().click(); await p.waitForTimeout(200);
    esit(await p.evaluate(() => ['bomba', 'timsah', 'sinav'].some((y) => kmCezaAcik(y))), false, 'ana anahtar kapalıyken ceza olmamalı');
    dogrula(/KAPALI/.test(await p.locator('#km-oyun-ayar-modal .kmoa-ceza').textContent()), 'panel KAPALI yazmalı');
    await p.locator('#km-oyun-ayar-modal .kmoa-ceza button', { hasText: 'KAPALI' }).first().click(); await p.waitForTimeout(200);
    // yer yer: Fitil Hattı kapat
    await p.locator('#km-oyun-ayar-modal .kmoa-ceza button', { hasText: 'Fitil Hattı' }).click(); await p.waitForTimeout(200);
    esit(await p.evaluate(() => [kmCezaAcik('bomba'), kmCezaAcik('timsah')].join()), 'false,true', 'yalnız Fitil Hattı kapanmalı');
    // kendi görevin + ortak liste + süre
    await p.fill('#kmc-yeni', '3 tur salon yürüyüşü'); await p.locator('#km-oyun-ayar-modal button', { hasText: '+ Ekle' }).click(); await p.waitForTimeout(200);
    dogrula(await p.evaluate(() => kmCezaGorevListesi().some((g) => g.ad === '3 tur salon yürüyüşü')), 'kendi görevi listede yok');
    await p.locator('#km-oyun-ayar-modal .kmoa-ceza button', { hasText: 'Oyunlar da bu listeyi' }).click(); await p.waitForTimeout(150);
    dogrula(await p.evaluate(() => !!(kmCezaOyunGorevi() && kmCezaOyunGorevi().ad)), 'ortak liste açıkken oyuna görev gelmeli');
    await p.locator('#km-oyun-ayar-modal .kmoa-ceza button', { hasText: '30 sn' }).click(); await p.waitForTimeout(150);
    esit(await p.evaluate(() => kmCezaSure(20)), 30, 'görev süresi 30 sn');
    // listede yalnız kendi görevi kalsın → Seviye Testi onu seçmeli
    await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('dag_km_ceza')); h.gk = {}; KM_CEZA_GOREVLER.forEach((g) => { h.gk[g.id] = true; }); localStorage.setItem('dag_km_ceza', JSON.stringify(h)); kmOyunAyarKapat(); });
    // Seviye Testi: ıskalı seri → kart
    await p.evaluate(() => kmSekme('seviye')); await p.waitForFunction(() => typeof glTestBaslat === 'function', null, { timeout: 15000 });
    const sp = await p.evaluate(() => { for (const g of ['buyukler', 'yildizlar', 'kucukler', 'minikler']) { const ad = Object.keys(turnuvaDB[g] || {}).find((a) => !turnuvaDB[g][a].pasif); if (ad) return g + '|' + ad; } return null; });
    dogrula(!!sp, 'sporcu gerekli');
    await p.evaluate((k) => { glTestBaslat(encodeURIComponent(k)); }, sp);
    dogrula(/Ceza: açık/.test(await p.locator('#km-icerik .gl-ust').first().textContent()), 'test ekranında ceza düğmesi');
    await p.evaluate(() => { glTestOk('9'); glTestOk('8'); glTestOk('7'); }); await p.waitForTimeout(200);
    esit(await p.locator('#gl-ceza').count(), 0, 'ıskasız seride kart çıkmamalı');
    await p.evaluate(() => { glTestOk('9'); glTestOk('M'); glTestOk('8'); }); await p.waitForTimeout(300);
    dogrula(await p.locator('#gl-ceza').count() === 1, 'ıskalı seride görev kartı çıkmalı');
    const kart = await p.locator('#gl-ceza').textContent();
    dogrula(/3 tur salon yürüyüşü/.test(kart) && /1 ISKA/.test(kart) && /30/.test(kart), 'kart: kendi görevi, ıska sayısı, 30 sn: ' + kart.slice(0, 160));
    await p.locator('#gl-ceza-tamam').click(); await p.waitForTimeout(200);
    esit(await p.evaluate(() => _gl.giris && _gl.giris.ceza), 1, 'yapılan görev testte sayılmalı');
    // Seviye Testi yeri kapalı → kart yok
    await p.evaluate(() => { const h = JSON.parse(localStorage.getItem('dag_km_ceza')); h.yer = Object.assign(h.yer || {}, { sinav: false }); localStorage.setItem('dag_km_ceza', JSON.stringify(h)); glTestOk('M'); glTestOk('M'); glTestOk('9'); });
    await p.waitForTimeout(300);
    esit(await p.locator('#gl-ceza').count(), 0, 'sınav cezası kapalıyken kart çıkmamalı');
    await p.evaluate(() => { _gl.giris = null; kmSeviyeCiz(); });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('⚠️ Ceza sistemi: ana anahtar, yer yer, kendi görev, ortak liste, süre · Seviye Testi ıska kartı (yapıldı sayılır, kapalıyken yok) ✓');
  } finally {
    await p.evaluate((y) => { try { kmOyunAyarKapat(); } catch (e) {} const k = document.getElementById('gl-ceza'); if (k) k.remove(); if (y) localStorage.setItem('dag_km_ceza', y); else localStorage.removeItem('dag_km_ceza'); }, yedek).catch(() => {});
    await ctx.close();
  }
}
