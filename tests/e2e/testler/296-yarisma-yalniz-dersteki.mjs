// 👥 Yarışma kurulumunda YALNIZ dersteki sporcular (v656). Kullanıcı: "bir anda bütün kulüpteki sporcular karşıma çıkıyor, buradan düzeltemiyorum".
// Derste hiç minik / küçük yokken Minikler kartı kulübün tamamını seçiyordu. Ayrıca: ilk ekrandan Başlat, tek adım çubuğu.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    const kur = (gruplar) => p.evaluate((gruplar) => { const l = []; gruplar.forEach((g) => Object.keys(turnuvaDB[g] || {}).filter((ad) => !turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)).slice(0, 3).forEach((ad) => l.push({ g, ad }))); _kmListe = l; localStorage.setItem(kmHatAnahtari(), '{}'); localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzTurlereDon(); return l.length; }, gruplar);
    const sec = () => p.evaluate(() => ({ k: yzKurulumTaslak().katilimci.slice().sort().join(), d: _kmListe.map((s) => s.g + '|' + s.ad).sort().join(), yuz: document.querySelectorAll('.yzr-yuz').length, cubuk: document.querySelectorAll('.yzr-adimlar').length + document.querySelectorAll('.yz-mr').length }));
    const n = await kur(['yildizlar', 'buyukler']); dogrula(n >= 2, 'sporcu az');
    await p.locator('.yzr-k.yzr-minik').click(); await p.waitForTimeout(300); let r = await sec();
    esit(r.k, r.d, 'derste minik yok: yalnız dersteki ' + n); esit(r.yuz, n, 'ekranda yalnız dersteki yüzler'); esit(r.cubuk, 1, 'tek adım çubuğu');
    await p.screenshot({ path: 'tests/e2e/_cikti/296-kimler.png' });
    await kur([]); await p.locator('.yzr-k.yzr-minik').click(); await p.waitForTimeout(300); esit((await sec()).k, '', 'boş derste kimse seçilmez'); dogrula(await p.locator('.yzr-basla').isDisabled(), 'sporcu yokken Başlat kapalı');
    await kur(['yildizlar', 'buyukler']); await p.locator('.yzr-k', { hasText: 'Sıralama Turu' }).click(); await p.waitForTimeout(300);
    await p.evaluate(() => { yzKurulumTaslak().kayit = false; }); await p.locator('.yzr-yuz').first().click(); await p.waitForTimeout(150);
    dogrula((await p.textContent('.yzr-basla')).includes((n - 1) + ' sporcu'), 'düğmede sayı'); await p.screenshot({ path: 'tests/e2e/_cikti/296-siralama.png' });
    await p.locator('.yzr-basla').click(); await p.waitForTimeout(1000);
    const d = await p.evaluate(() => ({ a: yzOku().durum.asama, n: yzOku().durum.katilimci.length, tv: !!_yz.tv })); esit(JSON.stringify(d), JSON.stringify({ a: 'tur', n: n - 1, tv: true }), 'ilk ekrandan başladı');
    await p.evaluate(() => { yzTvKapat(true); localStorage.removeItem(yzAnahtar()); });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('yalnız dersteki ' + n + ' sporcu · tek çubuk · ilk ekrandan Başlat ✓');
  } finally { await ctx.close(); }
}
