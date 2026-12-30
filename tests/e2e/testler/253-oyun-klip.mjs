// v605 Oyun kartı önizlemesi: oyun seçme ekranında kartın üstüne fare gelince oyundan 3 sn'lik sessiz klip oynar,
// fare çıkınca durur; klip yalnız üstüne gelince yüklenir; bütün klip dosyaları sunucuda var.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  const O = 'tests/e2e/_cikti/253-';
  try {
    // 12'li liste sunucudan gelmesin: varsayılan kartlar
    await ctx.route('**/api/meta/km_oyun_sabit', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: r.request().method() === 'GET' ? '{"value":null}' : '{}' }));
    await p.addInitScript(() => { try { localStorage.removeItem('dag_km_oyun_sabit'); } catch (e) {} });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => { kmSekme('oyunlar'); kmOyunTemaSec('canavar'); }); await p.waitForTimeout(1500);
    await p.click('#km-oyun-degistir'); await p.waitForTimeout(800);
    const klipler = await p.evaluate(() => KM_SEC_KLIP.slice());
    for (const id of klipler) { const r = await fetch(B + '/oyunlar/klip/' + id + '.webm'); esit(r.status, 200, 'klip dosyası ' + id); }
    // v674: ekranda görünen her oyunun klibi ve resmi var
    const eksik = await p.evaluate(() => kmSecTumIdler().filter((x) => KM_SEC_KLIP.indexOf(x) < 0 || !KM_SEC_RESIM[x] && x.indexOf('hr-'))); esit(eksik.join(), '', 'klibi ya da resmi olmayan oyun');
    for (const id of await p.evaluate(() => KM_SEC_YENI_KLIP.slice())) { const r = await fetch(B + '/oyunlar/' + id + '.webp'); esit(r.status, 200, 'kart resmi ' + id); esit(r.headers.get('content-type'), 'image/webp', 'kart resmi türü ' + id); }
    dogrula((await p.locator('.kmsc-kart video').count()) <= 1, 'açılışta klipler topluca yüklenmez');
    await p.waitForFunction(() => document.querySelector('.kmsc-resim.oynuyor'), null, { timeout: 12000 }); const c1 = await p.evaluate(() => document.querySelector('.kmsc-resim.oynuyor').closest('.kmsc-kart').dataset.oyun); await p.waitForFunction((a) => { const l = document.querySelectorAll('.kmsc-resim.oynuyor'); return l.length === 1 && l[0].closest('.kmsc-kart').dataset.oyun !== a; }, c1, { timeout: 12000 }); // v638: kartlar sırayla canlanır, aynı anda bir tane
    const kart = p.locator('.kmsc-izgara .kmsc-kart[data-klip]').first(); const id = await kart.getAttribute('data-oyun');
    await kart.hover();
    await p.waitForFunction((id) => { const v = document.querySelector('.kmsc-izgara .kmsc-kart[data-oyun="' + id + '"] video'); return v && v.currentTime > 0.3 && !v.paused; }, id, { timeout: 15000 });
    dogrula(await p.evaluate((id) => document.querySelector('.kmsc-izgara .kmsc-kart[data-oyun="' + id + '"] .kmsc-resim').classList.contains('oynuyor'), id), 'oynuyor sınıfı');
    dogrula(await p.evaluate((id) => document.querySelector('.kmsc-izgara .kmsc-kart[data-oyun="' + id + '"] video').muted, id), 'klip sessiz');
    await p.waitForTimeout(700); await p.screenshot({ path: O + '1-uzerinde.png' });
    await p.mouse.move(5, 5); await p.waitForTimeout(400);
    dogrula(await p.evaluate((id) => { const v = document.querySelector('.kmsc-izgara .kmsc-kart[data-oyun="' + id + '"] video'); return v.paused && !v.parentNode.classList.contains('oynuyor'); }, id), 'fare çıkınca durdu');
    // başka karta geçiş
    const ikinci = p.locator('.kmsc-izgara .kmsc-kart[data-klip]').nth(3); const id2 = await ikinci.getAttribute('data-oyun'); await ikinci.hover();
    await p.waitForFunction((id) => { const v = document.querySelector('.kmsc-izgara .kmsc-kart[data-oyun="' + id + '"] video'); return v && v.currentTime > 0.2 && !v.paused; }, id2, { timeout: 15000 });
    await p.screenshot({ path: O + '2-ikinci.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log(klipler.length + ' klip; üstüne gelince oynar (' + id + ', ' + id2 + '), çıkınca durur, önceden yüklenmez');
  } finally { await ctx.close(); }
}
