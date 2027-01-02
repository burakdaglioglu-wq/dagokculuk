// 🥌 v696 Buz Üstünde Tek Ok: kurallar (eşitlik, sıra), bir tur baştan sona, çarpma, geri al, altın ok, kaldığı yerden devam, kayıt yalnız istenince, telefon.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';
export default async function ({ log }) {
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h }), D = () => p.evaluate(() => _bzIc.D()), v = async (x) => { await p.click('#bz [data-v="' + x + '"]'); };
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'skor');
      await p.evaluate(() => { window.__l = _kmListe; window.__yaz = []; window.__c = _skorKaydetCekirdek; _skorKaydetCekirdek = (g, ad, o) => { __yaz.push(ad + o[0].puan); return { ok: true }; }; _kmListe = ['Ada', 'Efe', 'Can', 'Ela', 'Naz'].map((a) => { turnuvaDB.kucukler[a + ' Buzdeneme'] = { seriler: [] }; return { g: 'kucukler', ad: a + ' Buzdeneme' }; }); ['dag_buz_durum', 'dag_buz_ayar'].forEach((k) => localStorage.removeItem(k)); });
      await p.evaluate(() => kmSecAc('buz')); await p.waitForSelector('#bz .bz-k', { timeout: 30000 });
      // saf kurallar
      const k = await p.evaluate(() => { const u = (l) => { const r = _bzIc.ucYer(l.map(([t, d]) => ({ t, d }))); return r.say.join('') + r.ortak; }; return [u([[0, 11], [1, 9], [0, 8], [1, 7]]), u([[0, 11], [1, 9], [0, 9], [1, 9]]), u([[0, 9], [1, 9]]), u([[0, 9], [1, 9], [0, 9], [1, 9]]), u([[0, 0], [1, 0]]), u([[1, 5]]), _bzIc.sirala([['a', 'b', 'c'], ['x', 'y']], 1).map((z) => z.s + z.t + (z.ek ? '+' : '')).join()]; });
      esit(k.join(' '), '210 120 110 111 000 010 x1,a0,y1,b0,x1+,c0', 'kurallar');
      await p.screenshot({ path: `tests/e2e/_cikti/325-${w}-kur.png` }); dogrula(await yataydaTasmaYok(p), 'kurulum taşma');
      const say = await p.evaluate(() => [0, 1].map((t) => Object.values(_bzIc.K().T).filter((x) => x === t).length)); dogrula(Math.abs(say[0] - say[1]) === 1, 'dengeli: ' + say);
      await p.click('[data-bz=basla]'); await p.waitForTimeout(700); let d = await D(); esit(d.sira.length, 6, 'beş çocuk, altı ok'); esit(d.sira.filter((x) => x.ek).length, 1, 'eksik takımda bir ek ok'); dogrula(await p.isDisabled('[data-hamle="1"]'), 'taş yokken çarpılmaz');
      const tus = await p.evaluate(() => [...document.querySelectorAll('#bz .bz-pad button')].map((b) => { const r = b.getBoundingClientRect(); return r.bottom <= innerHeight && r.right <= innerWidth && r.width >= 40 && r.height >= 44; })); esit(tus.join(), Array(12).fill(true).join(), 'on iki tuş sığar');
      await v('9'); await p.waitForTimeout(2300); await p.click('[data-hamle="1"]'); await v('8'); await p.waitForTimeout(2600); d = await D(); esit(d.taslar.map((t) => t.d).join(), '5,9', 'çarpan yerine geçer, rakip 4 halka kayar');
      await p.click('[data-bz=geri]'); d = await D(); esit(d.taslar.length + '/' + d.i, '1/1', 'geri al'); await p.click('[data-hamle="1"]'); await v('7'); d = await D(); esit(d.taslar.map((t) => t.d).join(), '9,0', '7 ıskalar');
      // sayfa yenilenir gibi: kapat, aç → kaldığı yer
      await p.click('[data-bz=kapat]'); esit(await p.locator('#bz').count(), 0, 'kapanır'); await p.evaluate(() => kmBuzAc()); await p.waitForSelector('#bz .bz-pad'); esit((await D()).i, 2, 'kaldığı yerden sürer');
      await p.evaluate(() => { const D = _bzIc.D(); D.kayit = true; D.taslar.length = 0; D.sira.slice(0, 2).forEach((x) => D.taslar.push({ s: x.s, t: x.t, v: 'M', d: 0, x: 0, z: 8.4 })); _bzIc.ciz(); });
      for (const x of ['9', '9', 'M', 'M']) await v(x); d = await D(); esit([d.bitti, d.altin, d.sira.length].join(), ',1,8', 'eşitlikte altın ok'); esit(await p.evaluate(() => __yaz.length), 0, 'bitmeden yazılmaz'); await p.waitForTimeout(3000); dogrula(/ALTIN OK/.test(await p.textContent('#bz .bz-kim')), 'altın ok yazısı');
      await v('6'); dogrula(!(await D()).bitti, 'iki takım da atmadan karar yok'); await v('10'); d = await D(); esit(d.bitti.t, d.sira[7].t, 'yüksek atan kazanır'); esit(await p.evaluate(() => __yaz.length), 8, 'istenince kayıt'); await p.waitForSelector('#bz .bz-son.ac'); await p.waitForTimeout(600); await p.screenshot({ path: `tests/e2e/_cikti/325-${w}-son.png` });
      dogrula(/TAKIM KAZANDI/.test(await p.textContent('#bz .bz-kart')), 'sonuç'); dogrula(await p.evaluate(() => { const r = document.querySelector('#bz .bz-kart').getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; }), 'sonuç kartı sığar');
      await p.click('[data-bz=yeni]'); await p.waitForTimeout(500); d = await D(); esit([d.i, d.taslar.length, d.tur[0] + d.tur[1]].join(), '0,0,1', 'yeni tur, tur sayısı durur');
      // tek başına + kayıt kapalı
      await p.click('[data-bz=kur]'); await p.click('[data-mod=tek]'); await p.evaluate(() => { const c = document.getElementById('bz-kayit'); if (c.checked) c.click(); }); await p.evaluate(() => { __yaz.length = 0; }); await p.click('[data-bz=basla]'); await p.waitForTimeout(400); for (const x of ['X', '9', '9', '4', 'M']) { await p.keyboard.press(x); } await p.waitForSelector('#bz .bz-son.ac', { timeout: 9000 }); esit(await p.locator('#bz .bz-bas').count(), 3, 'üç basamak, eşitler yan yana'); esit(await p.evaluate(() => __yaz.length), 0, 'kayıt kapalıyken yazılmaz');
      const ses = await p.evaluate(async () => (await Promise.all(Object.keys(_bzIc.SOZ).map((k) => fetch('/ses/buz/' + k + '.mp3').then((r) => r.ok && /audio/.test(r.headers.get('content-type')))))).every(Boolean)); dogrula(ses, 'sesler var');
      await p.click('#bz .bz-son [data-bz=kapat]'); const g = hatalar.filter((x) => !/favicon|Failed to load resource|NotSupported|AbortError|NotAllowed|quota/.test(x)); esit(g.length, 0, 'sayfa hatası: ' + g.join(' | '));
    } finally { await p.evaluate(() => { if (window.__c) _skorKaydetCekirdek = __c; _kmListe = window.__l || _kmListe; Object.keys(turnuvaDB.kucukler).filter((a) => / Buzdeneme$/.test(a)).forEach((a) => delete turnuvaDB.kucukler[a]); }).catch(() => { }); await ctx.close(); }
  }
}
