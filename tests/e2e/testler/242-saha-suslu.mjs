// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v595: okçu süsleri + kazanılan ödüller.
// Kontroller: sekmeli görünüm paneli (Giysi / Yüz / Yay / Ödüller), yeni seçenekler sahnede (aksesuar, alt, desen, ayakkabı, göz, ağız, yüz boyası, tüy),
// kilitli süs seçilemez (🔒 bandı), X sayacı ödülü açar + "YENİ ÖDÜL" bildirimi, geri al sayaçları geri alır, koç "hepsini aç",
// atış sonrası yüz ifadesi (X → gülen, ıska → şaşkın), çizim / üçgen bütçesi, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/242-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify({ l: _kmListe, gor: localStorage.getItem('dag_km_sh_gorunum'), odl: localStorage.getItem('dag_km_sh_odul') }));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor', 'dag_km_sh_gorunum', 'dag_km_sh_odul'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'puan', hava: 'gunes', ruz: 0 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 5); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1500);
    const d0 = await p.evaluate(() => _shIc.durum().d); dogrula(d0.cagri < 130, 'çizim: ' + d0.cagri);

    // 🧢 panel: 4 sekme
    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForSelector('#sh-pen.yan');
    esit(await p.locator('#sh-pen [data-sh="grt"]').count(), 5, '5 sekme');
    const key = await p.evaluate(() => document.querySelector('#sh-pen [data-sh="grk"][aria-pressed="true"]').dataset.k);
    const grs = async (a, v) => { await p.click('#sh-pen [data-sh="grs"][data-a="' + a + '"][data-v="' + v + '"]'); };
    const grk = async () => (await p.evaluate(() => _shIc.durum().d.grk[2]));
    await grs('tak', 'kedi'); await grs('alt', 'etek'); await grs('desen', 'yildiz'); await grs('ayk', 'neon'); await p.waitForTimeout(900);
    let g = JSON.parse(await grk()); esit([g.tak, g.alt, g.desen, g.ayk].join(), 'kedi,etek,yildiz,neon', 'giysi seçimleri sahnede');
    dogrula(await p.locator('#sh-pen .sh-gr button.kl[data-a="tak"]').count() >= 3, 'taç / pelerin / boynuz kilitli');
    await p.screenshot({ path: O + '1-giysi.png' });
    await p.click('#sh-pen [data-sh="grt"][data-t="yuz"]'); await grs('gozs', 'iri'); await grs('agiz', 'kocaman'); await grs('boya', 'kalp'); await grs('stil', 'iki'); await p.waitForTimeout(900);
    g = JSON.parse(await grk()); esit([g.gozs, g.agiz, g.boya, g.stil].join(), 'iri,kocaman,kalp,iki', 'yüz seçimleri sahnede'); await p.screenshot({ path: O + '2-yuz.png' });
    await p.click('#sh-pen [data-sh="grt"][data-t="yay"]'); await grs('tuy', 'pembe'); await grs('yay', 'buz'); await p.waitForTimeout(700);
    g = JSON.parse(await grk()); esit([g.tuy, g.yay].join(), 'pembe,buz', 'tüy + yay'); dogrula(!!(await p.evaluate(() => _shIc.durum().d.tuy[2])), 'tüy rengi okta');
    // 🔒 kilitli: altın yay seçilmez
    await grs('yay', 'altin'); await p.waitForTimeout(400); g = JSON.parse(await grk()); esit(g.yay, 'buz', 'kilitli altın yay seçilmedi');
    dogrula(/Altın yay/.test(await p.locator('#sh-bant').textContent()), 'kilit bandı'); await p.screenshot({ path: O + '3-yay.png' });

    // 🏆 sayaç → ödül + bildirim; geri al
    const an = await p.evaluate(() => shAnlik());
    await p.evaluate((k) => _shIc.odulSay(k, ['X', 'X', 'X', 'X', 'X', 'X', 'X', 'X', 'X', 'X']), key);
    esit((await p.evaluate((k) => _shIc.odAcikL(k), key)).join(), 'tuy:altin,yay:altin,sev:zipla', '10 X → altın tüy + altın yay + zıplama');
    await p.waitForSelector('.sh-odul', { timeout: 6000 }); const ts = await p.locator('.sh-odul').textContent(); dogrula(/YENİ ÖDÜL/.test(ts) && /Altın yay/.test(ts), 'bildirim: ' + ts); await p.screenshot({ path: O + '4-bildirim.png' });
    await p.evaluate((a) => shGeriYukle(a), an); esit((await p.evaluate((k) => _shIc.odSt(k).x, key)), 0, 'geri al sayacı sıfırladı');
    await p.evaluate((k) => _shIc.odulSay(k, Array(10).fill('X')), key);
    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForSelector('#sh-pen.yan');
    await p.click('#sh-pen [data-sh="grt"][data-t="yay"]'); await grs('yay', 'altin'); await p.waitForTimeout(700); g = JSON.parse(await grk()); esit(g.yay, 'altin', 'açılan altın yay seçildi');
    await p.click('#sh-pen [data-sh="grt"][data-t="odul"]'); esit(await p.locator('#sh-pen .sh-od').count(), 13, '13 ödül'); esit(await p.locator('#sh-pen .sh-od.ac').count(), 3, '3 ödül açık');
    await p.screenshot({ path: O + '5-oduller.png' });
    await p.click('#sh-pen [data-sh="grh"]'); esit(await p.locator('#sh-pen .sh-od.ac').count(), 13, 'koç: hepsi açık');
    await p.click('#sh-pen [data-sh="grt"][data-t="giysi"]'); await grs('tak', 'pelerin'); await grs('sapka', 'yok'); await p.waitForTimeout(500);
    await p.click('#sh-pen [data-sh="grt"][data-t="yay"]'); await grs('iz', 'gokkusagi'); await p.waitForTimeout(500);
    g = JSON.parse(await grk()); esit([g.tak, g.iz].join(), 'pelerin,gokkusagi', 'kilitsiz pelerin + gökkuşağı iz');
    await p.screenshot({ path: O + '6-yakin.png' });
    await p.click('#sh-pen [data-sh="grt"][data-t="odul"]'); await p.click('#sh-pen [data-sh="grh"]'); esit(await p.locator('#sh-pen .sh-od.ac').count(), 3, 'kilitler geri');
    await p.click('#sh-pen [data-sh="kapat"]'); await p.waitForTimeout(600);

    // 😊 / 😮 ifade: X → gülen, M → şaşkın (bu çocuğun hattında)
    const yuzler = await p.evaluate(async (k) => {
      const s = _kmOyunRosterCache.find((x) => x.g + '|' + x.ad === k); _shIc.hizSec(1); const gor = new Set(); let bitti = false;
      shSeri(s, 0, ['X', '7', 'M'], () => { bitti = true; });
      for (let i = 0; i < 160 && !bitti; i++) { await new Promise((r) => setTimeout(r, 100)); _shIc.durum().d.ifade.forEach((v) => v && gor.add(v)); }
      return { gor: [...gor].sort().join(), bitti, d: _shIc.durum().d };
    }, key);
    dogrula(/mutlu/.test(yuzler.gor) && /saskin/.test(yuzler.gor), 'ifadeler: ' + yuzler.gor);
    dogrula(yuzler.d.cagri < 130, 'çizim: ' + yuzler.d.cagri); log('çizim ' + yuzler.d.cagri + ' · üçgen ' + yuzler.d.ucgen);
    esit((await p.evaluate((k) => _shIc.odSt(k).seri, key)), 2, 'seri sayıldı (10 X + bu seri)');
    await p.waitForTimeout(800); await p.screenshot({ path: O + '7-sahne.png' });

    await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForTimeout(700);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '8-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('4 sekme, giysi/yüz/yay seçimleri, kilit, 10 X → ödül + bildirim, geri al, koç hepsini aç, ifade, telefon');
  } finally {
    try {
      if (yedek) await p.evaluate((y) => { const Y = JSON.parse(y); _kmListe = Y.l; kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); [['dag_km_sh_gorunum', Y.gor], ['dag_km_sh_odul', Y.odl]].forEach((q) => { if (q[1] == null) localStorage.removeItem(q[0]); else localStorage.setItem(q[0], q[1]); }); }, yedek);
    } catch (e) { }
    await ctx.close();
  }
}
