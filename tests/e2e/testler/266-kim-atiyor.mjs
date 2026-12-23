// 🎯 v628: kim atıyor belli olsun — aynı ilk adlar soyad harfiyle ayrılır, Skor Gir kutusunda atan yazar, Dojo'da çocuğa dokununca sıra ona geçer.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); y = await p.evaluate(() => JSON.stringify(_kmListe));
    // yalnız bellekte sahte sınıf (sunucuya yazılmaz)
    const adlar = ['ŞEKER BİR', 'DENİZ KAYA', 'EFE ÜÇ', 'ERTAN DÖRT', 'EZGİ BEŞ', 'SELİN ALTI', 'ÇINAR YEDİ', 'DENİZ KURT'];
    await p.evaluate((adlar) => { adlar.forEach((a) => { turnuvaDB.kucukler[a] = { seriler: [], cinsiyet: 'E' }; }); _kmListe = adlar.map((ad) => ({ g: 'kucukler', ad })); localStorage.setItem('dag_km_kural_dojo', bugunISO()); localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 4, boy: 'orta' })); Object.keys(localStorage).filter((k) => /dag_km_dojo|dag_km_dj_gun/.test(k)).forEach((k) => localStorage.removeItem(k)); kmOyunListeDegisti(); kmOyunTemaSec('dojo'); }, adlar);
    await p.waitForSelector('.dj-tuval, .dj-sahne canvas'); await p.waitForTimeout(2000);
    const r = await p.evaluate(() => ({ a: kmOyunIlkAd('DENİZ KAYA'), b: kmOyunIlkAd('DENİZ KURT'), c: kmOyunIlkAd('EFE ÜÇ') }));
    esit([r.a, r.b, r.c].join('|'), 'DENİZ Ka.|DENİZ Ku.|EFE', 'adaşlar ayrıldı');
    for (const j of [1, 7]) { await p.evaluate((j) => kmOyunSporcuSec(j), j); await p.waitForTimeout(900); esit(await p.textContent('#km-oyun-dok-kim b'), j === 1 ? 'DENİZ Ka.' : 'DENİZ Ku.', 'kutuda atan'); await p.screenshot({ path: 'tests/e2e/_cikti/266-dojo-' + j + '.png' }); }
    // sahnede dokunma: canvasın ayak hizasında soldan sağa gez, sıra değişmeli
    const once = await p.evaluate(() => _kmOyunAktifIndex), kt = await p.locator('.dj-sahne canvas').boundingBox(); let degisti = 0;
    for (let i = 1; i < 14; i++) { await p.mouse.click(kt.x + kt.width * i / 24, kt.y + kt.height * .72); await p.waitForTimeout(120); if (await p.evaluate(() => _kmOyunAktifIndex) !== once) { degisti = 1; break; } }
    dogrula(degisti, 'çocuğa dokununca sıra geçer'); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/266-tel.png' });
    esit(hatalar.filter((h) => !/favicon|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('adaş · atan yazısı · sahnede dokunma');
  } finally { try { await p.evaluate((y) => { ['ŞEKER BİR', 'DENİZ KAYA', 'EFE ÜÇ', 'ERTAN DÖRT', 'EZGİ BEŞ', 'SELİN ALTI', 'ÇINAR YEDİ', 'DENİZ KURT'].forEach((a) => delete turnuvaDB.kucukler[a]); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti(); } }, y); } catch (e) {} await ctx.close(); }
}
