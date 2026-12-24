// 2026-11-29 (v479) Masa ekranı "A · Sıradaki odaklı" (kullanıcı A/B taslağından A'yı seçti): geniş ekranda tur ekranı
// SIRADA kartı + ekranda puan tuşları; son ok girilince kendiliğinden kaydeder ve sıradakine geçer; bekleyen sporcuya dokun →
// karta alınır; girmiş sporcuya dokun → düzeltme penceresi; klavyeyle giriş; "Ayrıntılı ekran" eski panel, geri dönüş;
// tema seçici yalnız Gece/Gündüz; telefonda (390) Hedef hattı aynen.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 860 });
  let yedek = null;
  const ekran = async (ad) => { if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + '-' + ad + '.png' }); };
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    await p.waitForFunction(() => typeof ymHTML === 'function', null, { timeout: 8000 });
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), genis: localStorage.getItem('dag_yz_masa_genis'), masa: localStorage.getItem('dag_yz_masa') }));
    await p.evaluate(() => {
      localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_masa_genis'); localStorage.removeItem('dag_yz_masa');
      _kmListe = Object.keys(turnuvaDB.buyukler || {}).slice(0, 6).map((ad) => ({ g: 'buyukler', ad }));
      _yz.kurulum = null; yzModAyarla('siralama'); yzKurAyar('kayit', false); yzKurulumTaslak().katilimci = _kmListe.map((s) => s.g + '|' + s.ad); yzBaslat();
    });
    await p.waitForSelector('#km-icerik .ym', { timeout: 4000 });
    esit(await p.locator('.yz-a-araclar').count(), 0, 'geniş ekranda eski araç ızgarası görünmemeli');
    dogrula(await p.locator('#yz-sayac').isVisible(), 'süre görünmüyor');
    const n = await p.evaluate(() => yzOku().durum.katilimci.length);
    esit(await p.locator('.ym-s').count(), n, 'her sporcu hedef listesinde');
    esit(await p.locator('.ym-r').count(), n, 'her sporcu canlı sıralamada');
    const [ilk, ikinci] = await p.evaluate(() => yzHedefSirasi(yzOku()).slice(0, 2));
    esit(await p.locator('.ym-s.sira').getAttribute('data-k'), ilk, 'SIRADA = hedef sırasındaki ilk sporcu');
    dogrula(await p.locator('.ym-tus').count() === 12, '12 puan tuşu ekranda');
    await ekran('1-masa');

    // tuşlarla giriş → kendiliğinden kaydet → sıradakine geç (açılır pencere yok)
    const okSay = await p.evaluate((k) => yzOkSayiK(yzOku().durum, k), ilk);
    const tus = ['X', '10', '9', '8', '7', '6'];
    for (let i = 0; i < okSay; i++) await p.locator('.ym-tus', { hasText: new RegExp('^' + tus[i] + '$') }).click();
    esit(await p.locator('#yz-giris').count(), 0, 'puan penceresi açılmamalı');
    await p.waitForFunction((k) => !!yzSkor(yzOku(), k)[0], ilk, { timeout: 4000 });
    const kayit = await p.evaluate((k) => yzSkor(yzOku(), k)[0], ilk);
    esit(kayit.length, okSay, 'kayıtlı ok sayısı');
    await p.waitForFunction((k) => { const el = document.querySelector('.ym-s.sira'); return el && el.getAttribute('data-k') === k; }, ikinci, { timeout: 3000 });
    esit(await p.locator('#yz-giris').count(), 0, 'kayıttan sonra da pencere yok');
    dogrula(await p.locator(`.ym-s.tamam[data-k="${ilk}"]`).count() === 1, 'ilk sporcu yeşil (girdi)');

    // geri al: tuşa bas, sil → boş
    await p.locator('.ym-tus', { hasText: /^9$/ }).click();
    esit(await p.locator('.ym-ok:not(.bos)').count(), 1, '1 ok girildi');
    await p.locator('.ym-sira button', { hasText: 'Geri al' }).click();
    esit(await p.locator('.ym-ok:not(.bos)').count(), 0, 'geri al oku sildi');

    // klavye: ikinci sporcu
    for (let i = 0; i < okSay; i++) await p.keyboard.press('9');
    await p.waitForFunction((k) => !!yzSkor(yzOku(), k)[0], ikinci, { timeout: 4000 });
    log('klavye ile kaydedildi');

    // bekleyen sporcuya dokun → SEÇİLDİ; girmiş sporcuya dokun → düzeltme penceresi
    const son = await p.evaluate(() => { const s = yzHedefSirasi(yzOku()); return s[s.length - 1]; });
    await p.locator(`.ym-s[data-k="${son}"]`).click();
    await p.waitForFunction((k) => { const el = document.querySelector('.ym-s.sira'); return el && el.getAttribute('data-k') === k; }, son, { timeout: 3000 });
    dogrula((await p.locator('.ym-et').first().textContent()).includes('SEÇİLDİ'), 'kartta SEÇİLDİ yazmalı');
    await p.locator(`.ym-s[data-k="${ilk}"]`).click();
    await p.waitForSelector('#yz-giris .yz-giris', { timeout: 3000 });
    await p.evaluate(() => yzGirisKapat());

    // canlı sıralama satırı → seriler penceresi
    await p.locator('.ym-r').first().click();
    await p.waitForSelector('#ya-pencere .ym-sb', { timeout: 3000 });
    await p.evaluate(() => yaPencereKapat());

    // ayrıntılı ekran ↔ sade masa
    await p.locator('.ym-alt-is .ym-link').click();
    await p.waitForSelector('.yz-a-araclar', { timeout: 3000 });
    esit(await p.locator('.ym').count(), 0, 'ayrıntılı ekranda yeni ekran yok');
    await p.locator('button', { hasText: 'Sade masa ekranına dön' }).click();
    await p.waitForSelector('#km-icerik .ym', { timeout: 3000 });

    // tema: yalnız Gece / Gündüz; Gündüz'de yeni ekran açık renk
    esit(await p.evaluate(() => YZ_ANA_TEMALAR.map((t) => t.ad).join(',')), 'Gece,Gündüz', 'iki tema');
    await p.evaluate(() => { localStorage.setItem('dag_yz_ana_tema', 'kagit'); yzCiz(); });
    dogrula(await p.locator('.ym.gunduz').count() === 1, 'Gündüz teması uygulanmadı');
    await ekran('2-gunduz');
    await p.evaluate(() => { localStorage.setItem('dag_yz_ana_tema', 'komur'); yzCiz(); });

    // telefon: Hedef hattı aynen
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForSelector('.ya-hat', { timeout: 4000 });
    esit(await p.locator('.ym').count(), 0, 'telefonda masa ekranı olmamalı');
    dogrula(hatalar.length === 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((y) => {
      if (!y) return; const geri = (a, v) => { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, v); };
      geri(yzAnahtar(), y.yz); geri('dag_yz_masa_genis', y.genis); geri('dag_yz_masa', y.masa);
    }, yedek).catch(() => {});
    await ctx.close();
  }
}
