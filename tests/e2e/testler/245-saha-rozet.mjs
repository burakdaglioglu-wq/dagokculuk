// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v598: rozet duvarı + turnuva yolu (🧢 panel › 🏆 Ödül).
// Kontroller: 12 rozet, 6 duraklı yol (başta köy kupası), 3 X → İlk X + Ateş serisi rozeti ve bildirim, galibiyet → İlçe kupası + Şampiyon,
// 3 kişisel rekor → Rekor kıran, gece galibiyeti → Gece okçusu, panel 390 px'te taşmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/245-';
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
    await p.waitForTimeout(1000);
    const ac = async () => { await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForSelector('#sh-pen.yan'); await p.click('#sh-pen [data-sh="grt"][data-t="odul"]'); };
    await ac();
    const key = await p.evaluate(() => document.querySelector('#sh-pen [data-sh="grk"][aria-pressed="true"]').dataset.k);
    esit(await p.locator('#sh-pen .sh-rz > div').count(), 12, '12 rozet'); esit(await p.locator('#sh-pen .sh-rz > div.ac').count(), 0, 'başta rozet yok');
    esit(await p.locator('#sh-pen .sh-yol .d').count(), 6, '6 durak'); dogrula(/Köy/.test(await p.locator('#sh-pen .sh-yol .d.su').textContent()), 'başta köy kupası');
    await p.click('#sh-pen [data-sh="kapat"]');
    // 3 X → rozet + bildirim
    await p.evaluate((k) => _shIc.odulSay(k, ['X', 'X', 'X']), key);
    esit((await p.evaluate((k) => _shIc.rozAcikL(k), key)).join(), 'ilkx,ates', 'İlk X + Ateş serisi');
    await p.waitForSelector('.sh-odul', { timeout: 6000 }); let ts = await p.locator('.sh-odul').last().textContent(); dogrula(/İlk X/.test(ts) && /Ateş serisi/.test(ts), 'rozet bildirimi: ' + ts);
    await p.waitForTimeout(5000);
    // galibiyet → turnuva yolu
    await p.evaluate((k) => _shIc.odulKaz(k, 'deneme1'), key); esit(await p.evaluate((k) => _shIc.yolDurak(k), key), 1, 'İlçe kupası');
    await p.waitForSelector('.sh-odul', { timeout: 6000 }); ts = await p.locator('.sh-odul').last().textContent(); dogrula(/İlçe kupası/.test(ts) && /Şampiyon/.test(ts), 'yol bildirimi: ' + ts);
    await p.evaluate((k) => { _shIc.odulKaz(k, 'deneme1'); _shIc.odulRek(k); _shIc.odulRek(k); _shIc.odulRek(k); }, key);
    esit(await p.evaluate((k) => _shIc.odSt(k).kaz, key), 1, 'aynı yarış iki kez sayılmaz'); dogrula((await p.evaluate((k) => _shIc.rozAcikL(k), key)).indexOf('rekor') >= 0, 'Rekor kıran');
    await p.evaluate((k) => { _shIc.ayarSec('hava', 'gece'); const c = document.querySelector('#sh-pen [data-sh="kapat"]'); if (c) c.click(); _shIc.odulKaz(k, 'gece1'); _shIc.ayarSec('hava', 'gunes'); const c2 = document.querySelector('#sh-pen [data-sh="kapat"]'); if (c2) c2.click(); }, key);
    dogrula((await p.evaluate((k) => _shIc.rozAcikL(k), key)).indexOf('gece') >= 0, 'Gece okçusu'); esit(await p.evaluate((k) => _shIc.yolDurak(k), key), 1, '2 galibiyet: hâlâ ilçe (şehir 3)');
    await p.waitForTimeout(5000); await ac();
    dogrula(await p.locator('#sh-pen .sh-rz > div.ac').count() >= 5, 'panelde açık rozetler'); dogrula(/İlçe/.test(await p.locator('#sh-pen .sh-yol .d.su').textContent()), 'panelde ilçe'); dogrula(/1 daha/.test(await p.locator('#sh-pen .sh-rzh').nth(1).textContent()), 'şehir için 1 daha');
    await p.screenshot({ path: O + '1-panel.png' });
    await p.evaluate(() => { const y = document.querySelector('#sh-pen .sh-yol'); y.scrollIntoView({ block: 'center' }); }); await p.waitForTimeout(300); await p.screenshot({ path: O + '1b-yol.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '2-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('12 rozet, 6 durak, rozet + yol bildirimleri, rekor, gece, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { const Y = JSON.parse(y); _kmListe = Y.l; kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); [['dag_km_sh_gorunum', Y.gor], ['dag_km_sh_odul', Y.odl]].forEach((q) => { if (q[1] == null) localStorage.removeItem(q[0]); else localStorage.setItem(q[0], q[1]); }); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
