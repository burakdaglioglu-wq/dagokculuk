// v700 ⚡ Yarışmada toplu skor girişi: pencereden açılır, yarım ok taşınır, 3/6 ok, başka cihazdan girileni ezmez, taslak, kayıt, seri tamam.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    await p.waitForFunction(() => typeof ymHTML === 'function', null, { timeout: 8000 });
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), genis: localStorage.getItem('dag_yz_masa_genis') }));
    await p.evaluate(() => {
      localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_masa_genis'); localStorage.removeItem('dag_yz_toplu');
      _kmListe = Object.keys(turnuvaDB.buyukler || {}).slice(0, 6).map((ad) => ({ g: 'buyukler', ad }));
      _yz.kurulum = null; _yz.siradaki = true; yzModAyarla('siralama'); yzKurAyar('kayit', false); const t = yzKurulumTaslak(); t.katilimci = _kmListe.map((s) => s.g + '|' + s.ad); yzKurSeriOk('ok', 6); yzBaslat();
    });
    const sira = await p.evaluate(() => yzHedefSirasi(yzOku())); esit(sira.length, 6, '6 sporcu');
    const skor = (k) => p.evaluate((k) => (yzSkor(yzOku(), k)[0] || []).join(), k);
    // ilk sporcu tek tek, 3 okla; pencere ikinciye geçer
    await p.evaluate((k) => { yzGirisAc(yzEnc(k), 0); yzOkSayiSec(3); ['9', '8', '8'].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); }, sira[0]);
    await p.evaluate(() => { yzOkEkle('7'); });
    dogrula(/5 sporcu/.test(await p.textContent('.yz-toplu-ac')), 'düğmede bekleyen sayısı'); await p.screenshot({ path: 'tests/e2e/_cikti/331-pencere.png' });
    await p.click('.yz-toplu-ac'); await p.waitForSelector('#yt');
    esit(await p.locator('.yt-s').count(), 5, 'girilen sporcu listede yok'); esit(await p.locator('.yt-s').first().locator('.ok i').count(), 3, 'seride 3 ok atıldıysa 3 okla açılır');
    esit((await p.locator('.yt-s').first().locator('.ok').innerText()).trim(), '7', 'yarım ok taşındı'); dogrula(!(await p.locator('#yz-giris').count()), 'pencere kapandı');
    await p.keyboard.press('x'); await p.keyboard.press('0'); // 2. sporcu tamam → 3.'ye geçer
    dogrula(await p.locator('.yt-s').nth(1).evaluate((e) => e.classList.contains('a')), 'kendiliğinden sıradaki'); esit(await p.evaluate(() => _ym.oklar.length), 0, 'klavye arkadaki masaya gitmez');
    await p.click('.yt-pad [data-v="9"]'); dogrula(await p.locator('.yt-kaydet').isDisabled(), 'eksik ok varken kaydetmez');
    // kapat aç: taslak durur
    await p.click('[data-yt="kapat"]'); await p.evaluate(() => yzTopluAc()); await p.waitForSelector('#yt'); esit((await p.locator('.yt-s .ok i.d').count()), 4, 'taslak durdu');
    for (const v of ['8', '8']) await p.click(`.yt-pad [data-v="${v}"]`);
    for (let i = 0; i < 9; i++) await p.keyboard.press(String(9 - (i % 3)));
    esit(await p.textContent('.yt-say'), '5 / 5', 'hepsi doldu'); await p.screenshot({ path: 'tests/e2e/_cikti/331-toplu.png' });
    // bu arada son sporcu başka cihazdan girildi
    await p.evaluate((k) => yzGuncelle((o) => { o[yzSKey(o.durum.id, k)] = [['5', '5', '5']]; }), sira[5]);
    await p.keyboard.press('Enter'); await p.waitForFunction(() => !document.getElementById('yt'));
    esit(await skor(sira[1]), 'X,10,7', '2. sporcu, büyükten küçüğe'); esit(await skor(sira[2]), '9,8,8', '3.'); esit(await skor(sira[4]), '9,8,7', '5.'); esit(await skor(sira[5]), '5,5,5', 'başka cihazın skoru ezilmez'); esit(await skor(sira[0]), '9,8,8', 'ilk sporcu aynı');
    esit(await p.evaluate(() => localStorage.getItem('dag_yz_toplu')), null, 'taslak silindi'); esit(await p.evaluate(() => [_yz.siradaki, yzCiz.toString().length > 30, showToast.toString().length > 60].join()), 'true,true,true', 'işlevler geri geldi');
    dogrula(await p.locator('.ym-sira.tamam, .yd').count(), 'seri tamam');
    // 2. seri: masadaki düğme, 3/6 ok, telefon
    await p.evaluate(() => { yzGirisKapat(); yzGirisSeriGec(false); }); await p.waitForTimeout(300); await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; });
    esit(await p.evaluate(() => yzOku().durum.seri), 1, '2. seri'); if (await p.locator('.ym-tuslar').count() === 0) await p.evaluate(() => window.yyPuana && yyPuana());
    await p.screenshot({ path: 'tests/e2e/_cikti/331-masa.png' }); await p.locator('#km-icerik button', { hasText: 'Toplu gir' }).first().click(); await p.waitForSelector('#yt');
    esit(await p.locator('.yt-s').count(), 6, '2. seride herkes'); await p.click('.yt-n [data-n="6"]'); esit(await p.locator('.yt-s .ok i').count(), 36, '6 ok'); for (let i = 0; i < 8; i++) await p.keyboard.press('9');
    await p.keyboard.press('Escape');
    // TV ekranı: her görünümde düğme; Esc yalnız toplu girişi kapatır; kayıttan sonra TV durur
    await p.evaluate(() => yzTvAc());
    for (const g of ['tablo', 'perde', 'hatlar', 'sahne', 'yayin']) {
      await p.evaluate((g) => { yzTvGorunumSec(g); }, g); const dg = p.locator('#yz-tv .yz-tv-k', { hasText: 'Toplu gir' }); await dg.first().waitFor({ state: 'attached', timeout: 8000 }); esit(await dg.count(), 1, g + ': düğme'); await p.mouse.move(600, 400); await p.mouse.move(640, 430); await p.waitForTimeout(500); await p.screenshot({ path: `tests/e2e/_cikti/331-tv-${g}.png` });
      await dg.click(); await p.waitForSelector('#yt'); await p.keyboard.press('Escape'); dogrula(!(await p.locator('#yt').count()) && await p.locator('#yz-tv').count() === 1, g + ': Esc TV\'yi kapatmaz');
    }
    await p.evaluate(() => { yzTvKapat(); yzTopluAc(); }); await p.waitForSelector('#yt');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); await p.screenshot({ path: 'tests/e2e/_cikti/331-telefon.png' });
    dogrula(await p.evaluate(() => document.querySelector('#yt').scrollWidth <= 390 && [...document.querySelectorAll('.yt-s')].every((e) => e.scrollWidth <= e.clientWidth + 1)), 'telefonda taşma');
    await p.keyboard.press('Escape'); dogrula(!(await p.locator('#yt').count()), 'Esc kapatır');
    esit(hatalar.length, 0, 'JS hatası: ' + hatalar.join(' | ')); log('⚡ pencere, masa, taslak, ezmeme, 3/6 ok, telefon tamam');
  } finally {
    if (yedek) await p.evaluate((y) => { const k = (a, v) => v == null ? localStorage.removeItem(a) : localStorage.setItem(a, v); k(yzAnahtar(), y.yz); k('dag_yz_masa_genis', y.genis); localStorage.removeItem('dag_yz_toplu'); }, yedek).catch(() => {});
    await ctx.close();
  }
}
