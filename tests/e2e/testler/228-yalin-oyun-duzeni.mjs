// Karışık Sınıf › Oyunlar › 🧹 yalın düzen (2026-12-16, v559). Kullanıcı: "karmaşıklıktan uzaklaşmak istiyorum, oyunlardan başlayalım" → "hepsini yap".
// 6 oyunluk seçim ekranı + Tüm oyunlar (hiç oyun kaybolmaz), 📌 değiştirme, 3 üst düğme + üç başlıklı ⋯ menüsü, süre sorusu, tek YENİ,
// sabit Adil sıralama, tören → özet, Eski düzen dönüşü, 390 px taşma yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  try {
    // 6'lı liste kulüp geneline yazılır: testte sunucuya gitmesin
    const yazilan = [];
    await ctx.route('**/api/meta/km_oyun_sabit', (r) => { if (r.request().method() === 'GET') return r.fulfill({ status: 200, contentType: 'application/json', body: '{"value":null}' }); yazilan.push(JSON.parse(JSON.parse(r.request().postData()).value)); return r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }); });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => { localStorage.removeItem(kmHatAnahtari()); kmSekme('oyunlar'); kmOyunTemaSec('canavar'); }); // karma derste 4. düğme (📺 Yarışma TV) çıkar await p.waitForTimeout(800);
    const ust = await p.evaluate(() => [...document.querySelectorAll('.km-oyun-topbar button')].filter((b) => b.offsetParent && !b.closest('.km-oyun-diger-menu')).map((b) => b.textContent.trim()));
    esit(ust.length, 3, 'üstte 3 düğme: ' + ust.join(' | '));
    // ⋯ menüsü
    await p.click('#km-oyun-diger > button');
    esit(await p.locator('.km-oyun-mn-bas:visible').allTextContents().then((x) => x.join()), 'Sınıf,Ses ve süre,Oyun', 'menü başlıkları');
    dogrula(!(await p.isVisible('#km-oyun-takim-toggle-row')), 'Canavar\'da Bireysel/Takım yok');
    await p.mouse.click(400, 500); await p.waitForTimeout(150); dogrula(!(await p.isVisible('.km-oyun-diger-menu')), 'dışarı dokununca kapanır');
    esit(await p.locator('#km-oyun-wrap .dag-yeni:visible').count(), 0, 'oyun içinde YENİ rozeti yok');
    dogrula(!(await p.isVisible('.km-oyun-rail-diger')) && !(await p.isVisible('.km-oyun-lider-puan-btn')), 'sağda ikinci yeniden başlat ve sekmeler yok');
    esit(await p.evaluate(() => _kmOyunAdilMi), true, 'sıralama Adil');
    // seçim ekranı
    await p.click('#km-oyun-degistir');
    esit(await p.locator('.kmsc-kart:visible').count(), 12, '12 büyük kart (v583)'); await p.waitForTimeout(800); await p.screenshot({ path: 'tests/e2e/_cikti/228-ilk.png' });
    const eski6 = await p.evaluate(() => { localStorage.setItem('dag_km_oyun_sabit', JSON.stringify({ l: ['canavar', 'zirve', 'motor'], t: 5 })); const l = kmSecSabit(); localStorage.removeItem('dag_km_oyun_sabit'); return l.join(); });
    dogrula(eski6.startsWith('canavarlar,dojo,gizlikelime,resimavi,firtina,saha,zirve,motor,') && eski6.split(',').length === 12, 'eski 6’lı seçim korunur, yeniler ve popülerler eklenir: ' + eski6);
    dogrula((await p.locator('#km-oyun-secici .dag-yeni:visible').count()) <= 1, 'en çok bir YENİ rozeti'); // v574: en yeni oyun 6 sabitte olmayabilir
    dogrula(!(await p.isVisible('#kmsc-tum')), 'Tüm oyunlar kapalı başlar');
    const resim = await p.evaluate(async () => Promise.all(Object.values(KM_SEC_RESIM).map(async (u) => (await fetch(u)).headers.get('content-type'))));
    dogrula(resim.every((x) => /image/.test(x)), 'kart resimleri var: ' + resim);
    await p.click('#kmsc-tum-btn');
    esit(await p.locator('.kmsc-satir .dag-yeni:visible').count(), 1, 'Tüm oyunlarda tek YENİ rozeti');
    const eksik = await p.evaluate(() => { const v = [...document.querySelectorAll('.kmsc-satir')].map((x) => x.dataset.oyun), h = Object.keys(KM_OYUN_TEMALAR).filter(kmOyunGorunurMu).concat(Object.keys(KM_SEC_DIGER)); return { n: v.length, tek: new Set(v).size, yok: h.filter((x) => !v.includes(x)), diger: /<h4>Diğer/.test(kmOyunSeciciKartlari()) }; });
    esit(eksik.yok.length, 0, 'listede olmayan oyun: ' + eksik.yok); esit(eksik.n, eksik.tek, 'aynı oyun iki kez'); esit(eksik.diger, false, 'gruplanmamış oyun');
    // 📌 dolu listede yerini sorar
    await p.click('.kmsc-satir[data-oyun="zirve"] .kmsc-pin');
    esit(await p.locator('.kmsc-yer button:visible').count(), 12, 'hangisinin yerine?');
    await p.locator('.kmsc-yer button', { hasText: 'Canavar' }).click();
    const l = await p.evaluate(() => kmSecSabit()); dogrula(l.length === 12 && l[0] === 'zirve' && !l.includes('canavarlar'), 'Canavar yerine Zirve (v607: Arena ilk 12 dışında): ' + l);
    esit(yazilan.length, 1, 'kulüp geneline yazıldı'); esit(yazilan[0].l.join(), l.join(), 'yazılan liste');
    await p.click('.kmsc-satir[data-oyun="zirve"] .kmsc-pin'); esit(await p.locator('.kmsc-bos').count(), 1, 'çıkarınca boş yer');
    // Zirve: takım seçimi menüde, menüyü kapatmaz, başlıkta görünür
    await p.locator('.kmsc-satir[data-oyun="zirve"]').click(); await p.waitForTimeout(700);
    dogrula(!(await p.isVisible('#km-oyun-secici')), 'oyun seçilince ekran kapanır');
    dogrula(!(await p.isVisible('#km-oyun-takim-toggle-row')), 'Bireysel/Takım satırı ekranda yok');
    await p.click('#km-oyun-diger > button'); await p.click('[data-takim="1"]');
    dogrula(await p.isVisible('[data-takim="0"]'), 'menü açık kalır'); dogrula(/Takım/.test(await p.textContent('#km-oyun-mod-not')), 'başlıkta Takım yazar');
    await p.click('[data-takim="0"]'); esit(await p.textContent('#km-oyun-mod-not'), '', 'bireyselde yazmaz');
    // ayarlar: tek soru
    await p.locator('.km-oyun-diger-menu button', { hasText: 'Oyun süresi' }).click();
    dogrula(!(await p.isVisible('.kmoa-mod')), 'Gelişmiş kapalı başlar');
    await p.locator('#kmoa-sure button', { hasText: 'Kısa' }).click();
    let a = await p.evaluate(() => kmOyunAyar()); esit([a.yolSeri, a.canavarSeri, a.futbolSeri].join(), '6,1,4', 'Kısa'); dogrula(Math.abs(a.yolCarpan - 10 / 6) < 0.01, 'yol çarpanı');
    await p.locator('#kmoa-sure button', { hasText: 'Uzun' }).click(); a = await p.evaluate(() => kmOyunAyar()); esit([a.yolSeri, a.canavarSeri, a.zombiTur].join(), '15,3,2', 'Uzun');
    await p.locator('#kmoa-sure button', { hasText: 'Normal' }).click(); a = await p.evaluate(() => JSON.stringify(kmOyunAyar()) === JSON.stringify(Object.assign({}, KM_OYUN_AYAR_STANDART))); esit(a, true, 'Normal = eski standart');
    await p.evaluate(() => { kmOyunAyarKaydet({ mod: 'ozel', ozel: { yolSeri: 12 }, sure: 'kisa' }); }); esit(await p.evaluate(() => kmOyunAyar().yolSeri + ',' + kmOyunAyar().canavarSeri), '12,2', 'eski Özel ayarı aynen geçerli');
    await p.evaluate(() => { localStorage.removeItem('dag_km_oyun_ayar'); kmOyunAyarAc(); });
    await p.click('.kmoa-gelismis > summary'); await p.locator('.kmoa-satir button', { hasText: 'Puan' }).click();
    esit(await p.evaluate(() => _kmOyunAdilMi), false, 'Gelişmiş\'ten Puan'); dogrula(await p.isVisible('.kmoa-mod'), 'Gelişmiş açık kalır');
    // eski düzen ve dönüş
    await p.locator('#kmoa-duzen button', { hasText: 'Eski' }).click(); await p.waitForTimeout(900);
    dogrula(await p.evaluate(() => !document.querySelector('#km-oyun-wrap.yalin') && [...document.querySelectorAll('.km-oyun-topbar button')].filter((b) => b.offsetParent).length >= 7), 'eski düğmeler geri');
    dogrula(await p.isVisible('#km-oyun-takim-toggle-row'), 'eski takım satırı');
    await p.locator('.km-oyun-topbar button', { hasText: 'Değiştir' }).click(); esit(await p.locator('#km-oyun-secici > .card').count(), await p.evaluate(() => Object.keys(KM_OYUN_TEMALAR).filter(kmOyunGorunurMu).length + 4) /* + kelime, yuva, kurtarma, parti kartları */, 'eski düzende görünen her oyun bir kart (v563: 11 gizli)');
    await p.evaluate(() => { kmOyunDuzenSec(false); localStorage.removeItem('dag_km_oyun_siralama'); }); await p.waitForTimeout(900); dogrula(await p.isVisible('#km-oyun-degistir'), 'sade düzene dönüş');
    // 🏅 tören kapanınca özet
    const sira = await p.evaluate(async () => {
      const olay = []; const ov = window.gunSonuTorenVeri, oz = window.kmDersOzetiAc;
      window.gunSonuTorenVeri = async () => ({ ust: 'T', baslik: 'T', sahne: [{ ad: 'x', liste: [{ k: 'a|b', ad: 'Örnek', sira: 1, puan: '', alt: '' }] }], katilimci: [] });
      window.kmDersOzetiAc = () => olay.push('ozet');
      kmOyunTorenVeOzet(); for (let i = 0; i < 100 && !document.getElementById('yz-toren'); i++) await new Promise((r) => setTimeout(r, 100));
      olay.push(document.getElementById('yz-toren') ? 'toren' : 'yok'); yzTorenBitir(); await new Promise((r) => setTimeout(r, 900));
      window.gunSonuTorenVeri = ov; window.kmDersOzetiAc = oz; return olay.join();
    });
    esit(sira, 'toren,ozet', 'önce tören sonra özet');
    // telefon
    await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(2500); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
    await p.click('#km-oyun-diger > button'); const mn = await p.locator('.km-oyun-diger-menu').boundingBox(); dogrula(mn.x >= 0 && mn.x + mn.width <= 390, 'menü 390 px\'te sığar');
    await p.evaluate(() => { kmOyunDigerKapat(); kmOyunSeciciAc(); }); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= 391), '390 px taşma');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🧹 6 kart, görünen oyunlar eksiksiz, 3 düğme, süre, eski düzen, tören→özet, telefon tamam');
  } finally { await ctx.close(); }
}
