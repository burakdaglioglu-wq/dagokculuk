// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v597: sevinç hareketleri, maskot, yeni seyirciler.
// Kontroller: 🎉 Sevinç sekmesi (kazanınca hareketi, maskot + rengi), kilitli dans / zıpla / kartal, maskot sahnede,
// yarışı kazanan kürsüde seçtiği hareketi yapar ve maskotu zıplar, seyirciler çizgi film, çizim / üçgen bütçesi.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/244-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify({ l: _kmListe, gor: localStorage.getItem('dag_km_sh_gorunum'), odl: localStorage.getItem('dag_km_sh_odul') }));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor', 'dag_km_sh_gorunum', 'dag_km_sh_odul'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'puan', hava: 'gunes', ruz: 0 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1200);
    const d0 = await p.evaluate(() => _shIc.durum().d); dogrula(d0.cagri < 130, 'seyirci çizim: ' + d0.cagri); dogrula(d0.ucgen < 160000, 'seyirci üçgen: ' + d0.ucgen); await p.screenshot({ path: O + '1-seyirci.png' });

    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForSelector('#sh-pen.yan');
    const key = await p.evaluate(() => document.querySelector('#sh-pen [data-sh="grk"][aria-pressed="true"]').dataset.k);
    await p.click('#sh-pen [data-sh="grt"][data-t="sevinc"]');
    const grs = async (a, v) => { await p.click('#sh-pen [data-sh="grs"][data-a="' + a + '"][data-v="' + v + '"]'); };
    dogrula(await p.locator('#sh-pen .sh-gr button.kl[data-a="sev"]').count() === 2 && await p.locator('#sh-pen .sh-gr button.kl[data-v="kartal"]').count() === 1, 'dans, zıpla, kartal kilitli');
    await grs('sev', 'dans'); await p.waitForTimeout(300); let g = JSON.parse(await p.evaluate(() => _shIc.durum().d.grk[2])); esit(g.sev, 'kol', 'kilitli dans seçilmedi');
    await grs('sev', 'alkis'); await grs('pet', 'kopek'); await grs('petR', 'kahve'); await p.waitForTimeout(900);
    g = JSON.parse(await p.evaluate(() => _shIc.durum().d.grk[2])); esit([g.sev, g.pet, g.petR].join(), 'alkis,kopek,kahve', 'sevinç seçimleri');
    esit((await p.evaluate(() => _shIc.durum().d.pet))[2], 'kopek', 'maskot sahnede'); await p.screenshot({ path: O + '2-sekme.png' });
    await p.click('#sh-pen [data-sh="kapat"]'); await p.waitForTimeout(500);

    // 🏆 yarış: seçilen çocuk kazanır → kürsüde alkış + maskot
    const sonuc = await p.evaluate(async (k) => {
      _shIc.hizSec(4); const l = _kmOyunRosterCache.slice(); const sira = l.filter((x) => x.g + '|' + x.ad !== k).concat(l.filter((x) => x.g + '|' + x.ad === k));
      for (const s of sira) { let b = false; shSeri(s, l.indexOf(s), s.g + '|' + s.ad === k ? ['X', 'X', 'X'] : ['5', '5', '5'], () => { b = true; }); for (let i = 0; i < 120 && !b; i++) await new Promise((r) => setTimeout(r, 100)); }
      await new Promise((r) => setTimeout(r, 2500)); return _shIc.durum().d;
    }, key);
    esit(sonuc.kutla, true, 'kürsü açıldı'); dogrula(sonuc.sevT.indexOf('alkis') >= 0, 'kazanan alkışlıyor: ' + sonuc.sevT.join()); dogrula(sonuc.pet.indexOf('kopek') >= 0, 'kürsüde maskot: ' + sonuc.pet.join());
    dogrula(sonuc.cagri < 130, 'kürsü çizim: ' + sonuc.cagri); await p.screenshot({ path: O + '3-kursu.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('seyirci ' + d0.cagri + '/' + Math.round(d0.ucgen / 1000) + 'k · sevinç sekmesi, kilit, maskot, kürsüde alkış + köpek');
  } finally {
    try { if (yedek) await p.evaluate((y) => { const Y = JSON.parse(y); _kmListe = Y.l; kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); [['dag_km_sh_gorunum', Y.gor], ['dag_km_sh_odul', Y.odl]].forEach((q) => { if (q[1] == null) localStorage.removeItem(q[0]); else localStorage.setItem(q[0], q[1]); }); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
