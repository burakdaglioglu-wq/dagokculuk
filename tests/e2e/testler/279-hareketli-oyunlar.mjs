// 🏃 Hareketli Oyunlar (v638, v642): 23 oyun açılır, önce anlatılır (yazı + ses, ⏭ Geç), lav süresi eğitmende, hatırlatma gelir, zar yok, adımlar akar, 10 dakikalık akış gerçekten ~10 dakika, takım puanı, hazır programlar, telefon; sporcu kaydı değişmez.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';
const AD = ['Ada', 'Efe', 'Can', 'Ela', 'Mert', 'Ece', 'Ali', 'Naz', 'Deniz', 'Kaan', 'Zeynep', 'Emir'];
export default async function ({ log }) {
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h }), cek = (n) => p.screenshot({ path: `tests/e2e/_cikti/279-${w}-${n}.png` });
    await ctx.route('**/api/meta/km_kalici**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })));
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'skor'); await p.evaluate((AD) => { window.__l = _kmListe; localStorage.removeItem('dag_hr_ayar'); const y = new Date().getFullYear(); _kmListe = AD.map((a, i) => { const n = a + ' Hrdeneme'; turnuvaDB.kucukler[n] = { seriler: [], dogumTarihi: (y - 6 - i % 7) + '-01-01' }; return { g: 'kucukler', ad: n }; }); }, AD);
      const once = await p.evaluate(() => JSON.stringify(turnuvaDB.kucukler)); await p.evaluate(() => kmAracSec('hareketli')); await p.waitForSelector('#hr .hr-m', { timeout: 20000 }); await p.waitForTimeout(900); await cek('menu'); dogrula(await yataydaTasmaYok(p), 'menü taşma');
      const ids = await p.evaluate(() => Object.keys(hrDurum().OY)); esit(ids.length, 23, 'oyun sayısı'); esit(await p.evaluate(() => KM_SEC_HR.length), 23, 'seçimde de 23'); dogrula(!(await p.evaluate(() => document.getElementById('hr').innerHTML + JSON.stringify(KM_SEC_HR))).match(/🎲|[Zz]ar[ıi]?\b/), 'zar yok'); dogrula(await p.evaluate(() => Object.keys(hrDurum().OY).every((x) => HR_ANLAT[x] && HR_ANLAT[x].length === 3 && hrDurum().OY[x].bolum.length === 5)), 'her oyunun anlatımı var'); dogrula(await p.evaluate(() => KM_SEC_HR.every((x) => hrDurum().OY[x[0]] && hrDurum().OY[x[0]].ad === x[2])), 'seçim ekranındaki adlar aynı');
      const resim = await p.evaluate(async (ids) => Promise.all(ids.map(async (i) => (await fetch('/oyunlar/hareket/' + i + '.webp')).headers.get('content-type'))), ids); dogrula(resim.every((x) => /image/.test(x)), 'kart resimleri: ' + resim);
      for (const id of w === 1280 ? ids : ['renkkos', 'soru', 'lav', 'mat', 'harf', 'hafiza', 'ritim', 'xox']) {
        await p.evaluate((id) => hrAcOyun(id), id); await p.waitForTimeout(1500); await p.evaluate(() => hrBasla()); esit(await p.evaluate(() => hrDurum().O.faz + document.querySelectorAll('.hr-komut.anlat h2').length), 'anlat1', id + ' önce anlatır'); await p.evaluate(() => { hrGec(); hrDurum().O.bitis = Date.now() + 50; }); await p.waitForTimeout(700); const n = await p.evaluate(() => hrDurum().O.faz); esit(n, 'oyun', id + ' başladı'); if (await p.evaluate(() => hrDurum().OY[hrDurum().O.id].yer === 'kos')) dogrula(await p.evaluate(() => !!hrDurum().O.a.uyari), id + ' koşudan önce hatırlatma');
        for (let i = 0; i < 6; i++) { await p.evaluate(() => hrGec()); await p.waitForTimeout(160); } dogrula(await yataydaTasmaYok(p), id + ' taşma'); if (w === 390) await cek(id); await p.evaluate(() => hrMenu());
      }
      // lav süresi: varsayılan 3, eğitmen değiştirir, tempo etkilemez, hatırlanır
      const lav = await p.evaluate(() => { const v = hrDurum().A.lavSn; hrAcOyun('lav'); hrLav(7); hrBasla(1); hrDurum().A.tempo = 'yavas'; hrGec(); hrDurum().O.uyT = Date.now(); for (let i = 0; i < 12 && !(hrDurum().O.a || {}).lav; i++) hrGec(); const r = [v, hrDurum().O.a.sn, JSON.parse(localStorage.getItem('dag_hr_ayar')).lavSn]; hrDurum().A.tempo = 'normal'; hrLav(3); hrMenu(); return r.join(); }); esit(lav, '3,7,7', 'lav süresi');
      await p.evaluate(() => hrKapat()); esit(await p.locator('#hr').count(), 0, 'kapanır'); esit(await p.evaluate(() => JSON.stringify(turnuvaDB.kucukler)), once, 'sporcu kaydı değişmedi');
      const g = hatalar.filter((x) => !/favicon|Failed to load resource|NotSupported|AbortError|NotAllowed/.test(x)); esit(g.length, 0, 'sayfa hatası: ' + g.join(' | '));
    } finally { await p.evaluate(() => { try { hrKapat(); } catch (e) { } _kmListe = window.__l || _kmListe; Object.keys(turnuvaDB.kucukler).filter((a) => / Hrdeneme$/.test(a)).forEach((a) => delete turnuvaDB.kucukler[a]); }).catch(() => { }); await ctx.close(); }
  }
  log('23 oyun · anlatım · hatırlatma · lav süresi · menü · telefon · kayıt değişmez');
}
