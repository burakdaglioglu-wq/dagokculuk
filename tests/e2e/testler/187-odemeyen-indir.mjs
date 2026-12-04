// ⬇ Ödemeyenler listesi indir (2026-12-05, kullanıcı: "ödemeyenlerin listesini çıkartmak istiyorum, en son ne zaman ödemiş,
// ne kadar ödemiş, aidat kısmından indirebileyim"). Aidat paneli › Ödemeyenler sekmesi › ⬇ Excel (CSV) / 🖨 PDF.
// Bellekte geçici aidat kaydı (sunucuya yazmaz), sonunda eski hali.
import fs from 'node:fs';
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const n = new Date(), ay = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0');
  const ayEkle = (a, k) => { let p = a.split('-').map(Number), d = new Date(p[0], p[1] - 1 + k, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
  const { ctx, p } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    yedek = await p.evaluate(({ ay }) => {
      let ek = (a, k) => { let q = a.split('-').map(Number), d = new Date(q[0], q[1] - 1 + k, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
      let g = AIDAT_GRUPLAR.find((x) => Object.keys(turnuvaDB[x] || {}).filter((ad) => !turnuvaDB[x][ad].pasif && !turnuvaDB[x][ad].donduruldu && yonKisiTuru(x, ad) === 'sporcu').length >= 2);
      let l = Object.keys(turnuvaDB[g]).filter((ad) => !turnuvaDB[g][ad].pasif && !turnuvaDB[g][ad].donduruldu && yonKisiTuru(g, ad) === 'sporcu').slice(0, 2);
      let y = { g, l, kayit: l.map((ad) => JSON.stringify(aidatDB[ad] || null)), sp: l.map((ad) => JSON.stringify({ m: turnuvaDB[g][ad].aidatMuaf || false, k: turnuvaDB[g][ad].katilmaTarihi || null })) };
      window.__eskiPut = _aidatDuesPut; _aidatDuesPut = function () {};
      l.forEach((ad) => { turnuvaDB[g][ad].aidatMuaf = false; turnuvaDB[g][ad].katilmaTarihi = '2020-01-01'; aidatDB[ad] = {}; });
      // l0: 3 ay önce 1750 ödedi, sonra hiç → bu ay + 2 ay = 3 ay borçlu
      aidatDB[l[0]][ek(ay, -3)] = { odendi: true, tutar: 1750, odemeTarihi: ek(ay, -3) + '-07', notMetin: 'Havale' };
      // l1: 2 ay önce 3 aylık paket (tutar 4500), geçen ay "dahil" (tutar 0) → son ödeme geçen ay, tutar paketten 4500
      aidatDB[l[1]][ek(ay, -2)] = { odendi: true, tutar: 4500, odemeTarihi: ek(ay, -2) + '-04', notMetin: '📦 3 aylık paket' };
      aidatDB[l[1]][ek(ay, -1)] = { odendi: true, tutar: 0, notMetin: '… ödemesine dahil' };
      _aidatKilitAcikMi = true; _aidatAltSekme = 'panel';
      let d = document.createElement('div'); d.id = 'tmp-aidat'; d.style.cssText = 'position:fixed;inset:0;z-index:30000;overflow:auto;background:#0b0d10;padding:12px'; document.body.appendChild(d);
      y.eskiHedef = renderHedefId; renderHedefId = 'tmp-aidat'; egitmenRenderAidat();
      return y;
    }, { ay });
    await p.waitForSelector('#tmp-aidat .ap .ap-kpi', { timeout: 20000 });
    await p.evaluate((g) => { AP.grup = g; AP.liste = 'bekleyen'; AP.sayfa = 0; apYenile(); }, yedek.g);
    await p.waitForSelector('#ap-odemeyen-indir', { timeout: 5000 });
    const L = await p.evaluate(() => window._apIc.odemeyenSatirlari());
    const a = L.find((x) => x.ad === yedek.l[0]), b = L.find((x) => x.ad === yedek.l[1]);
    dogrula(a && b, 'iki sporcu da ödemeyenler listesinde olmalı');
    esit(a.kacAy, 3, 'l0 kaç aydır ödemedi');
    esit(a.so && a.so.ay, ayEkle(ay, -3), 'l0 son ödeme ayı'); esit(a.so.tutar, 1750, 'l0 son ödenen tutar'); esit(a.so.gun, ayEkle(ay, -3) + '-07', 'l0 son ödeme günü');
    esit(b.so && b.so.ay, ayEkle(ay, -1), 'l1 son ödeme ayı (paket dahil ay)'); esit(b.so.tutar, 4500, 'l1 paket tutarı'); dogrula(b.so.paket, 'l1 paket olarak işaretlenmeli');
    dogrula(L.indexOf(a) < L.indexOf(b), 'en uzun gecikme üstte olmalı');
    // Excel (CSV) indirme
    const [dl] = await Promise.all([p.waitForEvent('download'), p.click('#ap-odemeyen-indir button:has-text("Excel")')]);
    esit(dl.suggestedFilename(), 'odemeyenler-' + ay + '.csv', 'dosya adı');
    const csv = fs.readFileSync(await dl.path(), 'utf8');
    dogrula(csv.includes('Son ödeme tarihi') && csv.includes('Son ödenen tutar'), 'CSV başlıkları yok');
    const satir = csv.split('\r\n').find((r) => r.startsWith(yedek.l[0] + ';'));
    dogrula(satir && satir.includes('1750') && satir.includes(';3;') && satir.includes('07.' + ayEkle(ay, -3).slice(5, 7)), 'CSV satırı yanlış: ' + satir);
    // PDF / yazdır: açılan pencereye yazılan HTML
    const html = await p.evaluate(() => { let yaz = ''; let eski = window.open; window.open = () => ({ document: { write: (h) => { yaz += h; }, close() {} } }); try { apOdemeyenIndir('pdf'); } finally { window.open = eski; } return yaz; });
    dogrula(html.includes(yedek.l[0]) && html.includes('Son ödeme') && /1\.750/.test(html), 'PDF içeriği eksik');
  } finally {
    if (yedek) await p.evaluate((y) => { try { _aidatDuesPut = window.__eskiPut; y.l.forEach((ad, i) => { let k = JSON.parse(y.kayit[i]); if (k) aidatDB[ad] = k; else delete aidatDB[ad]; let s = JSON.parse(y.sp[i]); turnuvaDB[y.g][ad].aidatMuaf = s.m; turnuvaDB[y.g][ad].katilmaTarihi = s.k; }); renderHedefId = y.eskiHedef; let e = document.getElementById('tmp-aidat'); if (e) e.remove(); } catch (e) {} }, yedek).catch(() => {});
    await ctx.close();
  }
  log('⬇ ödemeyenler listesi: son ödeme ayı/günü/tutarı (paket dahil ayda paket tutarı), kaç aydır, Excel + PDF ✓');
}
