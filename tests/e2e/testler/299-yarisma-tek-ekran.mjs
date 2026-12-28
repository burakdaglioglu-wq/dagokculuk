// 🏆 v657 tek ekranda yarışma kurulumu (kullanıcı: "benim dışımda kimse yapamıyor" → taslak, "Evet uygula"): kart + dersteki yüzler + ayar cümlesi + Başlat.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
const O = 'tests/e2e/_cikti/299-';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let y = null;
  const tur = (t) => p.locator('.yz1-tur [data-tur=' + t + ']').click(), basla = () => p.locator('.yzr-basla'), gir = () => p.evaluate(() => { window._yzGiris = true; kmYarismaGiris(); });
  const ayar = async (a, yazi) => { await p.locator('.yz1-cumle [data-ayar=' + a + ']').click(); await p.locator('.yz1-sec button', { hasText: new RegExp('^' + yazi + '$') }).click(); };
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma');
    y = await p.evaluate(() => ({ tur: localStorage.getItem(yzAnahtar()), l: JSON.stringify(_kmListe), ok: _kmYarismaOkTercih }));
    await p.evaluate(() => { yzGelmediMi = () => false; localStorage.setItem(kmHatAnahtari(), '{}'); /* önceki testin gelmedi / oyun tarafı kaydı karışmasın */  yzGunKartHTML = () => ''; const l = []; ['minikler', 'yildizlar', 'buyukler', 'kucukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).slice(0, 3).forEach((ad) => { if (l.length < 7 && !turnuvaDB[g][ad].pasif) l.push({ g, ad }); })); _kmListe = l; _yz.ses = false; localStorage.removeItem('dag_yz_tv_v657'); localStorage.setItem('dag_yz_tv_gorunum', 'perde'); localStorage.removeItem(yzAnahtar()); kmYarismaSifirla(); _yz.kurulum = null; _yz1.tur = 'tek'; window._yzGiris = true; kmYarismaGiris(); });
    const N = await p.evaluate(() => _kmListe.length); dogrula(N >= 6, 'en az 6 sporcu gerekli: ' + N);
    esit(await p.locator('.yz1-yuz').count(), N, 'yalnız dersteki yüzler'); esit(await p.locator('.yz1-yuz.yok').count(), 0, 'hepsi seçili'); esit(await basla().count(), 1, 'tek Başlat'); await p.screenshot({ path: O + 'tek.png' }); esit(await p.evaluate(() => yzTvGorunum() + localStorage.getItem('dag_yz_masa_genis')), 'yayinnull', 'Yayın + sade masa varsayılan'); dogrula(await p.evaluate(() => document.querySelector('.yz1-cumle').getBoundingClientRect().bottom <= document.querySelector('.yz1-alt').getBoundingClientRect().top), 'ayar cümlesi dizüstünde kaydırmadan görünür');
    await p.locator('.yz1-yuz').first().click(); esit(await p.locator('.yz1-yuz.yok').count(), 1, 'dokun: çıkar'); esit((await p.locator('.yz1-ust h3').textContent()).trim(), (N - 1) + ' sporcu yarışıyor', 'sayı');
    // takım: eşit olmayan sayı uyarısı, takas, taşıma
    await tur('takim'); let b = await p.evaluate(() => _kmTakimlar.map((t) => t.uyeler.length)); esit(b.length, 2, '2 takım'); esit(b[0] + b[1], N - 1, 'çıkarılan takımda yok');
    await p.screenshot({ path: O + 'takim.png' }); const once = await p.evaluate(() => _kmTakimlar.map((t) => t.uyeler[0].ad)); await p.locator('.yz1-takim').nth(0).locator('.yz1-yuz').first().click(); await p.locator('.yz1-takim').nth(1).locator('.yz1-yuz').first().click();
    esit(await p.evaluate(() => _kmTakimlar.map((t) => t.uyeler[0].ad).reverse().join()), once.join(), 'takas');
    await p.locator('.yz1-dis button').first().click(); esit(await p.evaluate(() => _kmTakimlar.reduce((a, t) => a + t.uyeler.length, 0)), N, 'geri eklendi'); esit(await p.evaluate(() => _kmTakimlar.some((t) => t.uyeler[0].ad)), true, 'takımlar durdu');
    dogrula(N % 2 === 0 || /kişi başı ortalama/.test(await p.textContent('.yz1')), 'eşit değil notu');
    await ayar('n', '3 takım'); esit(await p.evaluate(() => _kmTakimlar.length), 3, '3 takım'); await ayar('n', '2 takım'); await ayar('tok', '3 ok');
    // kişi başı ortalama
    const ort = await p.evaluate(() => { const u = (n) => Array.from({ length: n }, () => ({})), r = kmYarismaMacSonucDegerlendir([{ t: { uyeler: u(3) }, turlar: [60, 60, 60] }, { t: { uyeler: u(2) }, turlar: [50, 50, 50] }]); return r.setSonuc.setPuanlari.join() + r.kazananIdx; }); esit(ort, '0,61', 'eşit olmayan takımda ortalama kazanır');
    await basla().click(); await p.waitForTimeout(500); dogrula(await p.evaluate(() => yzTakimSuren()), 'takım maçı başladı'); await p.screenshot({ path: O + 'takim-mac.png' });
    // süren maç korunur
    await p.evaluate(() => yzTurlereDon()); const im = await p.evaluate(() => JSON.stringify(_kmTakimlar)); await tur('tek'); await tur('bire'); esit(await p.evaluate(() => JSON.stringify(_kmTakimlar)), im, 'süren maçın takımları değişmez'); esit((await basla().textContent()).trim(), 'Süren maça dön', 'düğme');
    await p.evaluate(() => { onayIste = (m, f) => f(); }); await p.locator('#yz-mac-serit button', { hasText: 'Kapat' }).click();
    // bire bir: ekrandaki eşler aynen maç olur
    await tur('bire'); const es = await p.evaluate(() => _kmTakimlar.map((t) => t.uyeler[0].ad)); await p.screenshot({ path: O + 'bire.png' }); await basla().click(); await p.waitForTimeout(500);
    const mac = await p.evaluate(() => _kmYarismaBracketMaclar.filter((m) => m.tur === 1).map((m) => [_kmTakimlar[m.aIdx].uyeler[0].ad, m.bIdx == null ? null : _kmTakimlar[m.bIdx].uyeler[0].ad])); esit(JSON.stringify(mac.flat().filter(Boolean)), JSON.stringify(es), 'eşler'); await p.screenshot({ path: O + 'bire-mac.png' });
    await p.evaluate(() => { kmYarismaSifirla(); _yz1.imza = ''; yzTurlereDon(); });
    // tek: ayar cümlesi, minik hazır ayarı, başlat → masa
    await tur('tek'); await ayar('seri', '3 seri'); await ayar('mesafe', '10 metre'); esit(await p.evaluate(() => { const t = yzKurulumTaslak(), f = yzFormatBul(t.format); return t.mesafe + f.seri + f.ok; }), '10m33', 'ayar');
    if (await p.locator('[data-minik]').count()) { const tv = await p.evaluate(() => yzTvGorunum()); await p.locator('[data-minik]').click(); esit(await p.evaluate(() => !!yzKurulumTaslak().minik), true, 'minik ayarı'); await p.screenshot({ path: O + 'minik.png' }); await p.locator('[data-minik]').click(); esit(await p.evaluate(() => !!yzKurulumTaslak().minik), false, 'minik kapandı'); esit(await p.evaluate(() => yzTvGorunum()), tv, 'TV görünümü geri'); await ayar('seri', '3 seri'); }
    await p.locator('.yz1-ust button', { hasText: 'Sporcu ekle' }).click(); await p.waitForSelector('#yz-secici'); await p.locator('.yz-sec-kapat').click(); esit(await p.locator('.yz1').count(), 1, 'kapatınca aynı ekran');
    await p.locator('.yz1-diger summary').click(); dogrula(await p.locator('.yz1-dg button').count() === 4, 'diğer yarışmalar');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300); for (const t of ['tek', 'takim', 'bire']) { await tur(t); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 taşma ' + t); await p.screenshot({ path: O + 'tel-' + t + '.png' }); }
    const kucuk = await p.evaluate(() => [...document.querySelectorAll('.yz1 button')].filter((b) => b.offsetHeight && b.offsetHeight < 44 && !b.closest('details')).map((b) => b.textContent)); esit(kucuk.join(), '', 'küçük düğme');
    await p.setViewportSize({ width: 1024, height: 768 }); await p.evaluate(() => document.body.classList.add('light-theme')); await tur('tek'); await p.waitForTimeout(300); await p.screenshot({ path: O + 'acik.png' }); await p.evaluate(() => document.body.classList.remove('light-theme'));
    await basla().click(); await p.waitForTimeout(900); esit(await p.evaluate(() => { const d = yzOku().durum; return d.asama + d.katilimci.length; }), 'tur' + N, 'yarışma başladı'); await p.waitForSelector('.yd-ust', { timeout: 8000 }); await p.screenshot({ path: O + 'masa.png' });
    await gir(); esit(await p.evaluate(() => _yz.mod), 'siralama', 'süren yarışmaya döner');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | ')); log('tek ekran, takım, bire bir, ayar cümlesi, süren maç, telefon');
  } finally { if (y) await p.evaluate((y) => { try { kmYarismaSifirla(); } catch (e) {} _kmYarismaOkTercih = y.ok; if (y.tur) localStorage.setItem(yzAnahtar(), y.tur); else localStorage.removeItem(yzAnahtar()); _kmListe = JSON.parse(y.l); document.body.classList.remove('light-theme'); }, y).catch(() => {}); await ctx.close(); }
}
