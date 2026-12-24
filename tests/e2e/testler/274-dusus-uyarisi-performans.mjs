// v634 (2026-12-24) — kullanıcı: "rutin atışı dışına çıkan sporcunun ismini büyük ve kırmızı göster; sürerse (eğitmeninden yardım al), hâlâ kötüyse kesin al" + Performans Takımı.
// Kontroller: hesap (2/3/4 düşük seri, toparlanma, tek düşük seride ve az geçmişte uyarı yok); TV'nin 5 görünümünde yalnız takımdaki sporcu boyanır;
// "Herkes" ve "Kapalı"; eğitmen ekranında herkes; Performans Takımı: program başlat, haftalık ok, ders işaretle, sporcu → beş sayı, takımdan çıkar; 390 px taşma yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/274-'; let yedek = null;
  // takım, plan ve ayar gerçek yerel veriye yazılmasın: meta istekleri testte bellekte yaşar
  const depo = {};
  await ctx.route(/\/api\/meta\/(km_kalici|performans_takimi)$/, async (r) => { const a = r.request().url().split('/').pop(); if (r.request().method() === 'PUT') { depo[a] = JSON.parse(r.request().postData()).value; return r.fulfill({ json: { applied: true } }); } return r.fulfill({ json: { value: depo[a] || null } }); });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma');
    await p.waitForFunction(() => window.yzUyariTest && window.kmKalici, null, { timeout: 20000 });
    const h = await p.evaluate(() => { const g = [9, 8.7, 9.2, 9, 8.8, 9.1, 9], f = (b) => yzUyariTest.hesap(g, b).sev; return [f([9, 9]), f([9, 7]), f([9, 7, 7]), f([9, 7, 7, 6.7]), f([7, 7, 7, 7]), f([7, 7, 7, 7, 7]), f([7, 7, 7, 9]), f([7, 7, 9, 9]), f([7, 9]), yzUyariTest.hesap([], [9, 9, 3, 3]).sev]; });
    esit(h.join(','), '0,0,1,2,3,3,4,0,0,0', 'uyarı basamakları');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), ars: localStorage.getItem('dag_yz_arsiv'), pt: localStorage.getItem('dag_performans_takimi'), kk: localStorage.getItem('dag_km_kalici'), liste: JSON.stringify(_kmListe), g: localStorage.getItem('dag_yz_tv_gorunum') }));
    const K = await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 6); localStorage.removeItem('dag_yz_masa_genis');
      const k = _kmListe.map((s) => s.g + '|' + s.ad); localStorage.setItem('dag_performans_takimi', JSON.stringify({ [k[0]]: { aktif: true, t: Date.now() }, [k[1]]: { aktif: true, t: Date.now() } })); localStorage.setItem('dag_km_kalici', '{}');
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; const tk = yzKurulumTaslak(); tk.katilimci = k; tk.kayit = false; tk.format = 's12o3'; yzBaslat();
      ['dag_yz_tv_v418', 'dag_yz_tv_v470'].forEach((a) => localStorage.setItem(a, '1')); localStorage.setItem('dag_yz_tv_gorunum', 'tablo');
      const iyi = ['9', '9', '9'], kotu = ['5', '5', '4'], d = yzOku().durum;
      // 0: takımda, 4 düşük · 1: takımda, 2 düşük · 2: takımda değil, 3 düşük · 3–5: düzgün
      const dz = [4, 2, 3, 0, 0, 0]; yzGuncelle((x) => { k.forEach((a, i) => { x[yzSKey(d.id, a)] = Array.from({ length: 10 }, (_, s) => (s >= 10 - dz[i] ? kotu : iyi).slice()); }); x.durum.seri = 10; });
      yzCiz(); return k;
    });
    // eğitmen ekranı: üçü de, en ağırı üstte
    const m = await p.evaluate(() => [...document.querySelectorAll('#yzu-masa .yzu-sat')].map((x) => x.className + '~' + x.textContent));
    esit(m.length, 3, 'eğitmen listesinde 3 sporcu'); dogrula(/s3/.test(m[0]) && /Yanına git/.test(m[0]) && /s1/.test(m[2]), 'en ağırı üstte: ' + m.join(' / '));
    dogrula(await p.evaluate(() => !!document.querySelector('.ym-sag #yzu-masa')), 'varsayılan Sıradaki ekranında liste'); await p.screenshot({ path: O + '1-masa.png' });
    await p.evaluate(() => ymSec('eski')); await p.waitForTimeout(400); dogrula(await p.evaluate(() => !!document.querySelector('.yz-a-sag #yzu-masa')), 'ayrıntılı ekranda liste'); await p.evaluate(() => ymSec('yeni'));
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await p.evaluate(() => yzCiz()); await p.waitForTimeout(300); esit(await p.locator('#yzu-masa .yzu-sat').count(), 3, 'telefonda liste'); await p.locator('#yzu-masa').scrollIntoViewIfNeeded(); await p.screenshot({ path: O + '1-telefon.png' }); await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(500);
    await p.evaluate(() => yzTvAc()); await p.waitForSelector('#yz-tv.yzb .yzb-yan'); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(600);
    const oku = () => p.evaluate(() => [...document.querySelectorAll('#yz-tv [data-yzu]')].map((x) => x.dataset.yzu + ':' + (x.querySelector('.yzu-y') || {}).textContent).sort().join(' / '));
    esit(await oku(), '1:Dikkat, ritmine dön / 3:Eğitmeninden kesin yardım al', 'tabloda yalnız takım');
    const tb = await p.evaluate(() => { const q = document.querySelector('#yz-tv .yz-tv-tablo'), a = (s) => parseFloat(getComputedStyle(document.querySelector(s)).fontSize); return { tas: q.scrollHeight - q.clientHeight, en: q.scrollWidth - q.clientWidth, b: a('#yz-tv tr[data-yzu="3"] td.ad'), n: a('#yz-tv tbody tr:not([data-yzu]) td.ad'), topBg: getComputedStyle(document.querySelector('#yz-tv tr[data-yzu="3"] td.top')).backgroundColor, satir: document.querySelectorAll('#yz-tv tbody tr').length }; });
    dogrula(tb.tas <= 2 && tb.en <= 2 && tb.b > tb.n * 1.3 && tb.satir === 6 && tb.topBg === 'rgba(0, 0, 0, 0)', 'tablo sığıyor, ad büyük: ' + JSON.stringify(tb));
    await p.screenshot({ path: O + '2-tablo.png' });
    for (const g of ['perde', 'hatlar', 'sahne', 'kartlar']) { await p.evaluate((g) => yzTvGorunumSec(g, false), g); await p.waitForTimeout(3000); const s = await oku(); dogrula(/3:(Eğitmeninden )?kesin yardım al/.test(s) && /1:(Dikkat, )?ritmine dön/.test(s) && !/2:/.test(s), g + ': ' + s); await p.screenshot({ path: O + '3-' + g + '.png' }); }
    await p.evaluate(() => yzTvGorunumSec('tablo', false)); await p.waitForTimeout(500);
    await p.evaluate(() => yzUyariAyar()); await p.waitForTimeout(500); dogrula(/2:Dikkat et \(eğitmeninden yardım al\)/.test(await oku()), 'Herkes'); await p.screenshot({ path: O + '4-herkes.png' });
    await p.evaluate(() => yzUyariAyar()); await p.waitForTimeout(500); esit(await oku(), '', 'Kapalı');
    await p.evaluate(() => yzUyariAyar()); await p.waitForTimeout(300); // takıma dön
    // toparlandı
    await p.evaluate((k) => { const d = yzOku().durum; yzGuncelle((x) => { x[yzSKey(d.id, k)][10] = ['9', '9', '9']; }); yzTvCiz(); }, K[0]); await p.waitForTimeout(400); dogrula(/4:Toparladı/.test(await oku()), 'toparladı: ' + await oku());
    await p.evaluate(() => { yzTvKapat(); }); await p.waitForTimeout(500);

    // ---- Performans Takımı
    await p.evaluate(() => kmAracSec('performans')); await p.waitForSelector('#pt-ok', { timeout: 15000 });
    await p.fill('#pt-ok', '140'); await p.locator('.pt-gun button', { hasText: 'Programı başlat' }).click(); await p.waitForSelector('.pt-dersler');
    dogrula(/1\. hafta, Ölçüm/.test(await p.innerText('.pt-gun')) && /Başlangıç testi/.test(await p.innerText('.pt-gun')), '1. hafta');
    esit(await p.evaluate(() => GL_PERF_PLAN_ORAN.map((_, i) => glPerfOk(i + 1)).join(',')), '140,150,165,180,195,210,230,250,275,220,200,90', 'haftalık ok');
    esit(await p.evaluate(() => glPerfHedef()), 140, 'Antrenman Yükü hedefi programdan');
    await p.locator('.pt-dersler button').first().click(); await p.waitForTimeout(200); dogrula(/2\. ders/.test(await p.innerText('.pt-gun h3')), 'ders işaretlendi, sıradaki geldi');
    await p.locator('.pt-ev button').nth(6).click(); dogrula(/7\. hafta, İsabet/.test(await p.innerText('.pt-gun')) && /İlk prova/.test(await p.innerText('.pt-gun')) && /230 ok/.test(await p.innerText('.pt-alt')), '7. hafta prova');
    esit(await p.evaluate(() => { let n = 0; [2, 3].forEach((g) => { for (let h = 1; h <= 12; h++) ptTest.dersler(h, g).forEach((d) => { if (!d[0] || !d[1].length || !KM_ARAC_LISTESI.some((a) => a.id === d[2])) n++; }); }); return n; }), 0, 'her dersin aracı var');
    // beş sayı: bilinen oklarla
    const s5 = await p.evaluate((kk) => { const [g, ad] = kk.split('|'), sp = turnuvaDB[g][ad], y = JSON.stringify({ d: sp.detayliOklar, s: sp.seriler, k: sp.kartGecmisi }), t = bugunISO(); sp.kartGecmisi = [];
      sp.detayliOklar = Array.from({ length: 24 }, (_, i) => ({ puan: i % 4 ? '9' : '6', x: i % 2 ? 10 : -10, y: 0, tarih: t, t: Date.now() + i })); sp.seriler = [27, 24, 27, 21].map((n, i) => ({ seriId: 'pt' + i, tarih: t, oklar: Array.from({ length: 6 }, () => String(n / 3)) }));
      const b = ptTest.besSayi(g, ad, ptTest.gunOnce(27), ptTest.gunOnce(-1)); const e = JSON.parse(y); sp.detayliOklar = e.d; sp.seriler = e.s; sp.kartGecmisi = e.k; return { grup: b.grup.v, seri: b.seri.v, kotu: b.kotu.v }; }, K[0]);
    dogrula(Math.abs(s5.grup - 1) < 1e-6 && Math.abs(s5.seri - 6) < 1e-6 && s5.kotu === 25, 'beş sayı: ' + JSON.stringify(s5));
    await p.locator('.pt-kisi').first().click(); esit(await p.locator('.pt-bes > div').count(), 5, 'beş kutu'); await p.screenshot({ path: O + '5-performans.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); dogrula(await p.evaluate(() => { const k = document.querySelector('.pt'); return k.scrollWidth <= k.clientWidth + 1 && document.documentElement.scrollWidth <= 391; }), '390 px taşma yok'); await p.locator('.pt').screenshot({ path: O + '6-telefon.png' }); await p.setViewportSize({ width: 1366, height: 768 });
    await p.locator('.pt-detay button', { hasText: 'Takımdan çıkar' }).click(); await p.waitForTimeout(300); await p.locator('#onay-modal button', { hasText: 'Takımdan çıkar' }).click(); await p.waitForTimeout(400);
    esit(await p.locator('.pt-kisi').count(), 1, 'takımdan çıktı');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('tablo + 4 görünüm, eğitmen listesi, program ve beş sayı');
  } finally {
    if (yedek) await p.evaluate((y) => { const k = yzAnahtar(), w = (a, v) => v == null ? localStorage.removeItem(a) : localStorage.setItem(a, v); w(k, y.yz); w('dag_yz_arsiv', y.ars); w('dag_performans_takimi', y.pt); w('dag_km_kalici', y.kk); w('dag_yz_tv_gorunum', y.g); _kmListe = JSON.parse(y.liste); }, yedek).catch(() => {});
    await ctx.close();
  }
}
