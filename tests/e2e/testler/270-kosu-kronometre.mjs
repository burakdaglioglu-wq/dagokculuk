// ⏱️ v631 koşu kronometresi: sesli start ve elle, kayıt, rekor, erken dokunuş, silme, 20 m → fiziksel test, grafik, veli mesajı, ders akışından açılış, telefon.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 }), O = 'tests/e2e/_cikti/270-'; let yedek = null;
  try {
    await uygulamaAc(p); yedek = await p.evaluate(() => localStorage.getItem('dag_ozel_ders'));
    const k = await p.evaluate(async () => {
      loggedInSporcu = null; aktifPlatform = 'egitmen'; tablariPlatformaGoreAyarla(); const ge = document.getElementById('giris-ekrani'); if (ge) ge.style.display = 'none'; sekmeAc('ozelders'); await ozdSenkron(); window.kyDepoSenkron = () => Promise.resolve();
      const g = Object.keys(turnuvaDB).find((x) => turnuvaDB[x] && Object.keys(turnuvaDB[x]).some((a) => turnuvaDB[x][a] && turnuvaDB[x][a].seriler && !turnuvaDB[x][a].pasif)), ad = Object.keys(turnuvaDB[g]).find((a) => turnuvaDB[g][a] && turnuvaDB[g][a].seriler && !turnuvaDB[g][a].pasif);
      localStorage.setItem('dag_ozel_ders', '{}'); localStorage.removeItem('dag_kro_m'); localStorage.removeItem('dag_kro_elle'); window.kmSporcuYasi = () => 10; ozdOgrenciEkle(g, ad); ozaBolum('olcum'); return g + '|' + ad; });
    const kayit = () => p.evaluate((k) => ((ozdDepo()['kos|' + k + '|' + ozdBugun()] || {}).d || []).map((x) => x.s), k), dok = () => p.locator('.kro-buyuk').click();
    await p.click('text=Kronometreyi aç'); await p.waitForSelector('#kro'); await p.screenshot({ path: O + '1-ac.png' });
    // sesli start
    await dok(); await p.waitForSelector('#kro.bekle'); await dok(); await p.waitForSelector('#kro.hazir'); await p.waitForTimeout(5200); esit(await p.locator('#kro.hazir').count(), 1, 'vazgeçince start gelmez');
    await dok(); await p.waitForSelector('#kro.kosu', { timeout: 6000 }); await p.waitForTimeout(400); await dok(); dogrula(/erken/i.test(await p.textContent('#kro-uyari')), 'erken dokunuş sayılmaz'); await p.screenshot({ path: O + '2-kosu.png' }); await p.waitForTimeout(2400); await dok(); let l = await kayit(); esit(l.length, 1, 'kaydedildi'); dogrula(l[0] > 2.7 && l[0] < 3.8, 'süre: ' + l[0]);
    // elle, klavye + rekor
    await p.click('#kro >> text=Elle'); await dok(); await p.waitForSelector('#kro.kosu'); await p.waitForTimeout(2000); await p.locator('.kro-ust b').click(); await p.keyboard.press(' '); l = await kayit(); esit(l.length, 2, 'boşluk tuşu'); dogrula(l[1] < l[0], 'daha hızlı'); dogrula(/Yeni rekor/.test(await p.textContent('.kro-buyuk')), 'rekor'); await p.waitForTimeout(1200); await p.screenshot({ path: O + '3-rekor.png' });
    esit(await p.evaluate((k) => ozdDepo()['test|' + k + '|' + ozdBugun()].olcum['t-sprint20'], k), l[1], '20 m fiziksel teste yazıldı'); await p.locator('.kro-alt button').nth(1).click(); esit((await kayit()).length, 1, 'silindi'); esit(await p.evaluate((k) => ozdDepo()['test|' + k + '|' + ozdBugun()].olcum['t-sprint20'], k), l[0], 'test değeri geri döndü');
    dogrula(await p.evaluate(() => [...document.querySelectorAll('#kro button')].every((b) => { const r = b.getBoundingClientRect(); return r.height >= 43 && r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })), 'düğmeler ekranda ve büyük'); await p.click('#kro >> text=✕ Kapat'); esit(await p.locator('#kro').count(), 0, 'kapandı');
    // grafik + veli mesajı
    const v = await p.evaluate((k) => { const [g, ad] = ozdAyir(k); [[-28, 4.8], [-21, 4.61], [-14, 4.66], [-7, 4.42]].forEach((x) => ozdYaz('kos|' + k + '|' + ozdTarihEkle(ozdBugun(), x[0]), { g, ad, tarih: ozdTarihEkle(ozdBugun(), x[0]), d: [{ id: 'a' + x[0], m: 20, s: x[1] }] })); ozdCiz(); return ozdVeliMetni(k); }, k);
    dogrula(/20 metre: .* yeni rekor \(önceki 4,42\)/.test(v) && !/20 m sprint/.test(v), 'veli mesajı: ' + v); esit(await p.locator('.kro-gr .nk').count(), 5, 'grafikte 5 gün'); await p.locator('.kro-panel').scrollIntoViewIfNeeded(); await p.locator('.kro-panel').screenshot({ path: O + '4-panel.png' });
    // ders akışından
    await p.evaluate(() => ozaBolum('program')); await p.click('text=Programı kur'); await p.waitForTimeout(200); await p.evaluate((k) => { ozpBaslat(k); ozpHazir(); while (_ozp.ad[_ozp.i].z !== 'cikis' && _ozp.i < 20) _ozp.i++; ozpCiz(); }, k); await p.waitForTimeout(300); await p.screenshot({ path: O + '5-akis.png' }); await p.click('.ozp-kro'); await p.waitForSelector('#kro'); await p.keyboard.press('Escape'); esit(await p.locator('#ozp-akis').count(), 1, 'ders sürüyor');
    const h = hatalar.filter((x) => !/exceeded the quota/.test(x)); esit(h.length, 0, 'sayfa hatası: ' + h.join(' | ')); log('sesli start · elle · rekor · silme · test · grafik · veli mesajı · ders akışı');
  } finally { try { await p.evaluate((y) => { y == null ? localStorage.removeItem('dag_ozel_ders') : localStorage.setItem('dag_ozel_ders', y); }, yedek); } catch (e) {} await ctx.close(); }
}
