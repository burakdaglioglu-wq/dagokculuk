// v635 (2026-12-25) — taslaktan "1": yarışmada serisi düşen sporcuya dokununca okların yeri + eğitmenin söyleyeceği cümle.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 }); const O = 'tests/e2e/_cikti/275-'; let yedek = null;
  await ctx.route(/\/api\/meta\/(km_kalici|performans_takimi)$/, (r) => r.fulfill({ json: r.request().method() === 'PUT' ? { applied: true } : { value: null } }));
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma'); await p.waitForFunction(() => window.yzUyariTest && window.kmKalici && typeof KC_HATALAR !== 'undefined' && typeof ymSec === 'function', null, { timeout: 20000 });
    const t = await p.evaluate(() => { const g = (x, y, s) => [[-s, 0], [s, 0], [0, -s], [0, s], [s, s], [-s, -s]].map((a) => ({ x: x + a[0], y: y + a[1] })), f = (l, n, m) => { const r = yzUyariTest.teshis(l, n || l.length, m); return r.tur + (r.dar ? '-dar' : '') + (r.hata ? ':' + r.hata : ''); };
      return [f(g(0, 3, 1)), f(g(0, -3, 1)), f(g(-3, 0, 2)), f(g(-3, 0, 2), 6, true), f(g(3, 0, 2)), f(g(-3, 0, 0.5)), f(g(0.3, 0.2, 3)), f(g(0, 3, 1).slice(0, 3)), f(g(0, 3, 1), 20)].join(','); });
    esit(t, 'asagi:kol-dusme,yukari:omuz,sol:parmak,sol:sikma,sag:sikma,sol-dar,daginik,yok,yok', 'teşhis');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), ars: localStorage.getItem('dag_yz_arsiv'), kk: localStorage.getItem('dag_km_kalici'), pt: localStorage.getItem('dag_performans_takimi'), liste: JSON.stringify(_kmListe) }));
    const beklenen = await p.evaluate(() => {
      const l = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) l.push({ g, ad }); })); _kmListe = l.slice(0, 4); const k = _kmListe.map((s) => s.g + '|' + s.ad);
      localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_masa_genis'); _yz.kurulum = null; const tk = yzKurulumTaslak(); tk.katilimci = k; tk.kayit = false; tk.format = 's12o3'; tk.yuz = '6'; yzBaslat(); const d = yzOku().durum;
      yzGuncelle((x) => { k.forEach((a, i) => { x[yzSKey(d.id, a)] = Array.from({ length: 10 }, (_, s) => i < 3 && s >= 6 + i ? ['7', '7', '6'] : ['9', '9', '9']);
        x[yzPKey(d.id, a)] = Array.from({ length: 10 }, (_, s) => i === 0 && s >= 6 ? [{ n: 1, x: -0.1, y: 0.52 }, { n: 2, x: 0.12, y: 0.6 }, { n: 3, x: 0, y: 0.75 }] : i === 1 && s >= 7 ? [{ n: 1, x: 0.5, y: 0.1 }, { n: 2, x: -0.4, y: 0.35 }, { n: 3, x: 0, y: -0.65 }] : null); }); x.durum.seri = 10; });
      yzCiz(); return { c: KC_HATALAR.find((h) => h.id === 'kol-dusme').cumle[kcYasGrubu(_kmListe[0].g)], n: k.length }; });
    const sat = p.locator('#yzu-masa .yzu-sat'); esit(await sat.count(), 3, '3 sporcu'); esit(await p.locator('.yzu-ip').count(), 0, 'kapalı başlar');
    await sat.nth(0).click(); let y = await p.innerText('.yzu-ip'); dogrula(/3,7 halka aşağıda/.test(y) && y.includes(beklenen.c), 'aşağı: ' + y); esit(await p.locator('.yzu-ip svg').count(), 1, 'hedef'); await p.screenshot({ path: O + '1-sira.png' });
    await p.evaluate(() => yzCiz()); esit(await p.locator('.yzu-ip').count(), 1, 'yeniden çizimde açık kalır');
    await sat.nth(1).click(); y = await p.innerText('.yzu-ip'); dogrula(/Dağınık/.test(y) && /nefes al/.test(y), 'dağınık: ' + y);
    await sat.nth(2).click(); y = await p.innerText('.yzu-ip'); dogrula(/Okların yeri bilinmiyor/.test(y) && !/Şunu söyleyin/.test(y), 'yer yoksa tahmin yok: ' + y);
    await sat.nth(2).click(); esit(await p.locator('.yzu-ip').count(), 0, 'ikinci dokunuş kapatır');
    await p.evaluate(() => ymSec('eski')); await p.waitForTimeout(300); await p.locator('#yzu-masa .yzu-sat').nth(0).click(); await p.screenshot({ path: O + '2-ayrintili.png' }); await p.evaluate(() => ymSec('yeni'));
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await p.evaluate(() => yzCiz()); await p.waitForTimeout(300);
    dogrula(await p.evaluate(() => { const m = document.getElementById('yzu-masa'); return m && m.scrollWidth <= m.clientWidth + 1 && document.documentElement.scrollWidth <= 391; }), '390 px taşma yok'); await p.locator('#yzu-masa').screenshot({ path: O + '3-telefon.png' });
    await p.setViewportSize({ width: 1366, height: 768 }); await p.evaluate(() => yzTvAc()); await p.waitForSelector('#yz-tv'); esit(await p.locator('#yz-tv .yzu-ip').count(), 0, 'TV\'de ipucu yok'); await p.evaluate(() => yzTvKapat());
    await p.locator('#yzu-masa .yzu-an').click(); await p.waitForTimeout(1500); dogrula(await p.evaluate(() => typeof yzaAc === 'function'), 'analiz açılır');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('teşhis, 3 durum, 3 ekran, TV gizli');
  } finally {
    if (yedek) await p.evaluate((y) => { const w = (a, v) => v == null ? localStorage.removeItem(a) : localStorage.setItem(a, v); w(yzAnahtar(), y.yz); w('dag_yz_arsiv', y.ars); w('dag_km_kalici', y.kk); w('dag_performans_takimi', y.pt); _kmListe = JSON.parse(y.liste); }, yedek).catch(() => {});
    await ctx.close();
  }
}
