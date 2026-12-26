// v641 (2026-12-27) — 🎭 Sporcu Karakterleri: izinli fotoğraftan toplu hazırlama (izinsiz fotoğrafa dokunmaz), elle düzeltme + kaydetme, sunucu anahtarı 'k:',
// başörtüsünde renk listesi değişir, yüz bulunamayan "sen seç" der, 390 px taşma yok. Fotoğraf dışarı gitmez (yalnız /api/foto PUT'a çizim).
// FOTO_DIR verilirse gerçek analiz denenir (yerel klasör, f0.jpg…); verilmezse analiz sahtedir, çizim gerçektir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
import fs from 'fs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 860 });
  const O = 'tests/e2e/_cikti/282-', FD = process.env.FOTO_DIR, yazilan = {}, disari = []; let fot = {}, sno = {}, meta = {};
  await ctx.route(/\/api\/meta\/km_kalici$/, (r) => { if (r.request().method() === 'PUT') { try { meta = JSON.parse(r.request().postData()).value || meta; } catch (e) {} } return r.fulfill({ json: { value: meta, applied: true } }); });
  await ctx.route(/\/api\/fotolar$/, (r) => r.fulfill({ json: { fotolar: fot } }));
  await ctx.route(/\/api\/foto\//, (r) => {
    const a = decodeURIComponent(r.request().url().split('/api/foto/')[1]).split('?')[0];
    if (r.request().method() === 'PUT') { const g = JSON.parse(r.request().postData()); yazilan[a] = g; fot[a] = { t: Date.now(), izin: g.izin, var: true }; return r.fulfill({ json: { applied: true, t: fot[a].t, izin: 1, var: true } }); }
    if (yazilan[a]) return r.fulfill({ body: Buffer.from(yazilan[a].veri.split(',')[1], 'base64'), contentType: 'image/webp' });
    return r.fulfill(FD ? { body: fs.readFileSync(`${FD}/f${sno[a]}.jpg`), contentType: 'image/jpeg' } : { body: fs.readFileSync('public/karakter/v-e.webp'), contentType: 'image/webp' });
  });
  p.on('request', (r) => { if (r.method() !== 'GET' && !/localhost/.test(r.url())) disari.push(r.url()); });
  try {
    await uygulamaAc(p); await p.evaluate(() => { const d = window.dagCins; window.dagCins = (g, a) => d(g, a) || 'K'; }); const K = await p.evaluate(() => { const l = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => (typeof ksAktifSporcular === 'function' ? ksAktifSporcular(g) : Object.keys(turnuvaDB[g] || {})).forEach((ad) => l.push(g + '|' + ad))); return l; });
    const N = Math.min(6, K.length - 1); K.slice(0, N).forEach((k, i) => { fot['s:' + k] = { t: 1, izin: 1, var: true }; sno['s:' + k] = [22, 11, 38, 33, 45, 0][i]; }); fot['s:' + K[N]] = { t: 1, izin: 0, var: true };
    await karisikSinifArac(p, 'karakter'); await p.waitForSelector('.krk-ana', { timeout: 15000 }); dogrula(new RegExp('\\(' + N + '\\)').test(await p.innerText('.krk-ana')), 'yalnız izinli fotoğraflar sayılır: ' + await p.innerText('.krk-ana'));
    if (!FD) await p.evaluate(async (son) => { await dagskEkYukle('dagsk-karakter-analiz.js?v=1'); let n = 0; window.kaAnaliz = async () => (n++ === son ? { bulundu: false } : { bulundu: true, ayar: { sac: ['uzunduz', 'kisa', 'kase', 'ortu', 'asker'][n % 5], sacRenk: '#2a1912', ten: '#f1c0a0', gozluk: n % 2, kirpik: 0, yuzEn: 1 } }); }, N - 1);
    await p.locator('.krk-ana').click(); await p.waitForFunction((n) => document.querySelectorAll('.krk-k.var').length >= n && !document.querySelector('#krk-is'), N - 1, { timeout: 90000 }); await p.waitForTimeout(500);
    const y = Object.keys(yazilan); esit(y.length, N - 1, 'yüzü bulunan kadar karakter'); dogrula(y.every((a) => /^k:/.test(a) && /^data:image\/webp/.test(yazilan[a].veri) && yazilan[a].veri.length < 200000 && yazilan[a].izin === 1), 'webp, küçük, k: anahtarı ' + y.map((a) => yazilan[a].veri.length)); dogrula(!yazilan['k:' + K[N]], 'izinsiz fotoğraf işlenmedi'); dogrula(/sen seç/.test(await p.innerText('.krk')), 'yüz görünmeyene not');
    await p.screenshot({ path: O + '1-liste.png' });
    await p.locator('.krk-k.var').first().click(); await p.waitForSelector('#krk-p h4'); await p.waitForTimeout(400); await p.screenshot({ path: O + '2-duzelt.png' }); const kk = await p.evaluate(() => document.querySelector('.krk-k.var').dataset.k), once = yazilan['k:' + kk].veri;
    await p.locator('#krk-p button', { hasText: 'Başörtüsü' }).click(); await p.waitForTimeout(200); dogrula(/Örtü rengi/.test(await p.innerText('#krk-p')), 'örtü renkleri'); await p.locator('#krk-p button', { hasText: 'Gözlüklü' }).click(); await p.waitForFunction(() => !document.querySelector('#krk-on.bek') && !document.querySelector('#krk-kay').disabled, null, { timeout: 15000 }); await p.waitForTimeout(1200); await p.screenshot({ path: O + '3-ortu.png' });
    await p.locator('#krk-kay').click(); await p.waitForFunction(() => !document.getElementById('krk-p'), null, { timeout: 8000 }); dogrula(yazilan['k:' + kk].veri !== once, 'düzeltme kaydoldu'); esit(await p.evaluate((k) => { const a = kmKalici.al('karakter', k); return a.v.sac + a.v.gozluk; }, kk).then((x) => x.slice(0, 4)), 'ortu', 'ayar ortak kayıtta');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); await p.locator('.krk-k').last().click(); await p.waitForSelector('#krk-p h4', { timeout: 15000 }); await p.waitForTimeout(1500); await p.screenshot({ path: O + '4-telefon.png' }); esit(await p.evaluate(() => Math.max(document.documentElement.scrollWidth - innerWidth, document.querySelector('.krk-pk').scrollWidth - document.querySelector('.krk-pk').clientWidth)), 0, 'telefonda taşma'); await p.evaluate(() => krkKapat());
    // sunucu: 'k:' anahtarı kabul, bilinmeyen anahtar ret (yazmadan: bozuk veri 400 metniyle ayrılır)
    await ctx.unroute(/\/api\/foto\//); const s = await p.evaluate(async () => { const f = (k) => fetch('/api/foto/' + encodeURIComponent(k), { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ veri: 'x' }) }).then((r) => r.text()); return [await f('k:minikler|TEST'), await f('q:minikler|TEST')]; }); dogrula(/gecersiz foto/.test(s[0]) && /anahtar/.test(s[1]), 'sunucu anahtarı ' + s);
    esit(disari.join(), '', 'dışarı istek (fotoğraf) yok'); esit(hatalar.filter((h) => !/net::|Failed to load|WebSocket|400/.test(h)).join(' | '), '', 'sayfa hatası'); log('✓ karakterler: toplu hazırlama, izin, düzeltme, sunucu anahtarı, telefon');
  } finally { await ctx.close(); }
}
