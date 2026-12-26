// v641 (2026-12-27) — kullanıcı: "erkek isimli olanlar kadın karakter olmasın, sınıfta alay konusu oluyor; bazılarının karakterini ben değiştirebileyim".
// İsimden kız/erkek, eğitmen seçimi öne geçer, erkek çocuğa kız figürü atanmaz/sunulmaz (ortak havuz, arena, hazine, zombi, 3B), sunucu cinsiyeti saklar ve silmez.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 860 }); let meta = {};
  await ctx.route(/\/api\/meta\/km_kalici$/, (r) => { if (r.request().method() === 'PUT') { try { meta = JSON.parse(r.request().postData()).value || meta; } catch (e) {} } return r.fulfill({ json: { value: meta, applied: true } }); });
  await ctx.route(/\/api\/fotolar$/, (r) => r.fulfill({ json: { fotolar: {} } }));
  await ctx.route(/\/api\/athletes/, (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ json: { applied: true } })));
  try {
    await uygulamaAc(p);
    esit(await p.evaluate(() => ['MEHMET OK', 'AYŞE OK', 'DENİZ OK', 'DENİZ TUNA OK', 'ALİ OK', 'ALI OK', 'NİSANUR OK', 'YİĞİT EYMEN ELA', 'IŞIL AY OK'].map((a) => dagCinsAd(a) || '-').join('')), 'EK-EEEKE-', 'isimden tahmin');
    // sahte sınıf: 40 erkek, 10 kız
    const r = await p.evaluate(async () => {
      const g = 'minikler', d = turnuvaDB[g] = turnuvaDB[g] || {}, E = [], K = []; for (let i = 0; i < 40; i++) E.push('MEHMET DENEME' + i); for (let i = 0; i < 10; i++) K.push('ZEYNEP DENEME' + i);
      E.concat(K).forEach((ad) => { d[ad] = { toplamSkor: 0, seriler: [], detayliOklar: [], cinsiyet: 'K', lastModified: 1 }; }); const S = (ad) => ({ g, ad, cinsiyet: dagCins(g, ad) || null });
      kmOyunHayvanKarakterYukle(); E.forEach((ad, i) => { _kmOyunHayvanKarakterMap[g + '|' + ad] = [11, 28, 33, 34, 38, 39, 40, 48, 51, 59, 68, 72][i % 12]; }); // eskiden kız figürü verilmiş
      const o = {}; o.havuz = E.filter((a) => KM_OYUN_KIZ_FIGUR.includes(kmOyunHayvanKarakterAta(S(a)))).length; o.arena = E.filter((a) => /okcu-k-/.test(_kmOyunArenaKarakterAta(S(a)))).length; o.hazine = E.filter((a) => /kiz/.test(kmOyunHazineKarakterAta(S(a)))).length; o.arenaK = K.filter((a) => /okcu-k-/.test(_kmOyunArenaKarakterAta(S(a)))).length;
      E.concat(K).forEach((ad) => { delete d[ad]; }); d['MEHMET DENEME0'] = { toplamSkor: 0, seriler: [], detayliOklar: [], lastModified: 1 }; d['DENİZ DENEME'] = { toplamSkor: 0, seriler: [], detayliOklar: [], lastModified: 1 }; return o;
    });
    esit(JSON.stringify(r), JSON.stringify({ havuz: 0, arena: 0, hazine: 0, arenaK: 10 }), 'erkeğe kız figürü yok');
    await karisikSinifArac(p, 'karakter'); await p.waitForSelector('.krk-k', { timeout: 15000 }); const kut = (ad) => p.locator('.krk-k[data-k="minikler|' + ad + '"]');
    dogrula(/Kız mı, erkek mi/.test(await kut('DENİZ DENEME').innerText()), 'belirsiz isim sorulur'); dogrula(!/Kız mı/.test(await kut('MEHMET DENEME0').innerText()), 'belli isim sorulmaz');
    await kut('DENİZ DENEME').click(); await p.waitForSelector('#krk-p .ce', { timeout: 15000 }); await p.waitForTimeout(1500); dogrula(await p.locator('#krk-kay').isDisabled(), 'seçmeden kaydedilmez');
    await p.locator('.ce button', { hasText: 'Erkek' }).click(); await p.waitForFunction(() => document.querySelector('.ce [aria-pressed=true]') && !document.querySelector('#krk-kay').disabled, null, { timeout: 20000 });
    esit(await p.evaluate(() => dagCins('minikler', 'DENİZ DENEME') + turnuvaDB.minikler['DENİZ DENEME'].cinsiyet), 'EE', 'seçim kayıtta'); await p.waitForTimeout(500); await p.screenshot({ path: 'tests/e2e/_cikti/283-1-pencere.png' });
    await p.locator('.krk-oy button').click(); await p.waitForSelector('.krk-og'); esit(await p.locator('.krk-og [data-no="68"],.krk-og [data-no="72"],.krk-og [data-no="51"]').count(), 0, 'erkeğe kız figürü sunulmaz'); await p.screenshot({ path: 'tests/e2e/_cikti/283-2-oyun.png' });
    await p.locator('.krk-og [data-no="62"]').click(); await p.waitForFunction(() => /T-Rex/.test((document.querySelector('.krk-oy') || {}).textContent || ''), null, { timeout: 8000 });
    esit(await p.evaluate(() => kmOyunHayvanKarakterAta({ g: 'minikler', ad: 'DENİZ DENEME' })), 62, 'oyunlar eğitmenin seçimini kullanır');
    await p.locator('.ce button', { hasText: 'Kız' }).click(); await p.waitForFunction(() => dagCins('minikler', 'DENİZ DENEME') === 'K'); await p.waitForTimeout(1500); await p.locator('.krk-oy button').click(); esit(await p.locator('.krk-og [data-no="68"]').count(), 1, 'kıza sunulur');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); await p.screenshot({ path: 'tests/e2e/_cikti/283-3-telefon.png' }); esit(await p.evaluate(() => document.querySelector('.krk-pk').scrollWidth - document.querySelector('.krk-pk').clientWidth), 0, 'telefonda taşma');
    // sunucu: cinsiyet saklanır, boş gönderim silmez
    await ctx.unroute(/\/api\/athletes/); const s = await p.evaluate(async () => { const a = 'E2E CINSIYET ' + Date.now(), t = Date.now(), y = (c, n) => fetch('/api/athletes', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ grup: 'minikler', ad: a, cinsiyet: c, lastModified: t + n, dogumYili: 2015 + n }) }).then((r) => r.json()).then((j) => j.athlete && j.athlete.cinsiyet); const l = [await y('E', 0), await y(null, 1), await y('K', 2)]; const sil = await fetch('/api/athletes/minikler/' + encodeURIComponent(a), { method: 'DELETE', headers: { 'content-type': 'application/json' }, body: '{}' }); return l.join() + ' ' + sil.status; });
    dogrula(/^E,E,K /.test(s), 'sunucu: ' + s);
    esit(hatalar.filter((h) => !/net::|Failed to load|WebSocket|40\d/.test(h)).join(' | '), '', 'sayfa hatası'); log('✓ kız/erkek karakter: isim, seçim, oyunlar, sunucu ' + s);
  } finally { await ctx.close(); }
}
