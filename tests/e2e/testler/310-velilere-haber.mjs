// 💬 Velilere haber (v677): Yerler ve fiyat › Velilere haber. Milo'da gerçek tıklamayla bütün akış (onay yok → onay → numara → mesaj →
// gönderildi → cevap → hatırlat → geri al → ücret değişince yeniden), DAĞ'da açılış, mesaj ve numara. Gerçek mesaj gönderilmez (WhatsApp isteği kesilir).
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, miloApi, miloOturumAl, yataydaTasmaYok, benzersiz, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const im = benzersiz('EE'), G = 'E2E Grup ' + im, ELA = 'Ela ' + im, CAN = 'Can ' + im, MERT = 'Mert ' + im, cekim = process.env.E2E_EKRAN, bugun = new Date().toISOString().slice(0, 10);
  const cek = async (p, n) => { if (cekim) await p.screenshot({ path: cekim + '-' + n + '.png', fullPage: true }); };
  const yaz = (k) => miloApi('/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: k }) }), plan = async () => (await miloApi('/ucret-plani')).d.plan;
  for (const v of [{ dur: 'x' }, { gon: 'a' }, { notu: 'a'.repeat(301) }, { ay: '2027-13' }]) esit((await yaz({ ['h:' + ELA]: v })).s, 400, 'bozuk kayıt ' + JSON.stringify(v));
  const eski = await plan(), eskiD = (await api('/api/ucret-plani')).d.plan; let hepsi = [];
  try {
    const t = Date.now(); await yaz({ ayar: { ...eski.ayar, ind3: 5, ind6: 10, sinir: 30, kardes: 10, bas: '2027-02-01', t }, 'f:1': { yeni: 4000, eski: 4000, t }, 'f:2': { yeni: 6000, eski: 6000, t }, 'f:3': { yeni: 8000, eski: 8000, t }, mesaj: { metin: null, pesin: true, t } });
    for (const ad of [ELA, CAN, MERT]) {
      await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: G, ad, acilKisi: 'Veli ' + im, acilTelefon: ad === MERT ? null : '0555 000 00 01' }) });
      await miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: bugun, ad, grup: G, saat: '10:00', elle: true, geldi: true }) });
      await miloApi('/dues/' + encodeURIComponent(ad) + '/' + bugun.slice(0, 7), { method: 'PUT', body: JSON.stringify({ odendi: true, tutar: 5000, tarih: bugun, odemeTarihi: bugun }) });
    }
    const tok = await miloOturumAl(), { ctx, p: q, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
    try {
      await ctx.route('**/api.whatsapp.com/**', (r) => r.fulfill({ body: 'ok' }));
      await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await q.goto(B + '/milo/'); await q.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof upCiz === 'function', null, { timeout: 30000 });
      await q.evaluate(() => miloAntrenorGirisAc()); await q.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await q.waitForTimeout(800); await q.evaluate(() => { miloAidatAcik = true; miloSekme('aidat'); });
      await q.locator('#milo-icerik button', { hasText: 'Yerler ve fiyat' }).click(); await q.locator('#up-kok .up-sek [data-s="haber"]').click(); await q.waitForSelector('#uh-kart,#up-kok h3');
      const ac = async (ad) => { await q.locator('[data-up="uhv"][data-v="liste"]').click(); await q.fill('#uh-ara', ad); await q.locator('#uh-l [data-up="uhac"]').first().click(); await q.waitForSelector('#uh-kart'); }, kart = () => q.innerText('#uh-kart');
      const sun = async (ad) => (await plan())['h:' + ad] || {};
      // onaysız: mesaj açılmaz; kardeşler tek kart
      await ac(ELA); dogrula(/onaylanmamış/.test(await kart()) && (await kart()).includes(CAN) && await q.locator('#uh-wa').count() === 0, 'onaysız kart: ' + await kart()); await cek(q, 'onaysiz');
      await q.locator('[data-up="uhonay"]').click(); await q.waitForSelector('#uh-wa'); await cek(q, 'sirada');
      const m = await q.innerText('.uh-m'); for (const x of ['1 Mart 2027', '• Ela (8 ders): 6.000 TL', '• Can (8 ders): 6.000 TL', '3 ay: 34.200 TL', '6 ay: 64.800 TL', 'MILO FITT KIDS']) dogrula(m.includes(x), 'mesajda yok: ' + x + '\n' + m); dogrula(!/[{}]|5\.000/.test(m), 'eski ücret ya da boş alan');
      if (bugun.startsWith('2027-01')) { dogrula(/^Merhabalar, yeni yılınız kutlu olsun\./.test(m) && !/Merhaba,/.test(m) && m.includes('hedeflerimize doğru ilerlemeye devam ediyoruz.\n\n1 Mart 2027'), 'yeni yıl kutlaması: ' + m); const y = await q.evaluate(() => [uhYil('Merhaba,\n\nÖzel'), uhYil('Özel'), uhYil('Yeni yılınız kutlu olsun. X')]); dogrula(y[0] === y[1] && y[0].endsWith('ediyoruz.\n\nÖzel') && y[2] === 'Yeni yılınız kutlu olsun. X', 'kutlama kuralı ' + y); }
      { const r = await q.evaluate((a) => { const e = UP.plan.ayar.bas; UP.plan.ayar.bas = '2027-01-01'; const f = uhAileler().find((x) => x.c.some((c) => c.k.ad === a)), m = uhMesaj(f), h = uhMesaj({ ...f, d: 'bekle' }); UP.plan.ayar.bas = e; return [f.c.every((c) => c.taze && c.zamAy === '2027-01'), m, h]; }, ELA); dogrula(r[0] && r[1].includes('1 Ocak 2027 tarihinden itibaren') && !/değişmiyor/.test(r[1]) && /1 Ocak 2027 tarihinde başlayan yeni/.test(r[2]), '1 Ocak herkese: ' + r.join('\n')); }
      const href = await q.getAttribute('#uh-wa', 'href'); dogrula(href.startsWith('https://api.whatsapp.com/send?phone=905550000001&text=') && decodeURIComponent(href.split('text=')[1]) === m, 'WhatsApp bağlantısı');
      dogrula(await q.evaluate(() => upHaberBekleyen(miloUcretAdaptor(), UP.plan)) >= 1, 'ana ekran hatırlatması');
      // yalnız bu mesajı düzelt
      await q.locator('[data-up="uhduz"]').click(); await q.fill('#uh-ozel', 'Özel metin'); dogrula((await q.getAttribute('#uh-wa', 'href')).endsWith(encodeURIComponent('Özel metin')), 'düzeltilen mesaj bağlantıda');
      await q.locator('#uh-wa').click(); await q.waitForSelector('.uh-g'); { const e = await sun(ELA), c = await sun(CAN); dogrula(e.dur === 'bekle' && e.tut === 6000 && e.ay === '2027-03' && c.gon === e.gon, 'gönderildi kaydı ' + JSON.stringify([e, c])); }
      // geri al → yeniden gönder → cevap
      await q.locator('[data-up="uhgeri"]').click(); await q.waitForFunction(() => !document.querySelector('.uh-g')); dogrula(!(await sun(ELA)).gon, 'geri alınmadı');
      await ac(ELA); await q.locator('#uh-wa').click(); await q.waitForSelector('.uh-g'); await ac(CAN); dogrula(/yazmıştık/.test(await q.innerText('.uh-m')), 'hatırlatma metni'); await cek(q, 'bekle');
      await q.fill('#uh-not', 'akşam ara'); await q.press('#uh-not', 'Tab'); await q.waitForFunction((a) => (UP.plan['h:' + a] || {}).notu === 'akşam ara', CAN);
      await q.locator('#uh-wa').click(); await q.waitForFunction((a) => UP.plan['h:' + a].hat > 0, ELA); await ac(ELA);
      await q.locator('[data-c="konus"]').click(); await q.waitForFunction((a) => UP.plan['h:' + a].dur === 'konus', ELA); await ac(ELA); await cek(q, 'konus');
      await q.locator('[data-c="3ay"]').click(); await q.waitForFunction((a) => UP.plan['h:' + a].cev === '3ay', ELA); { const e = await sun(CAN); dogrula(e.dur === 'tamam' && e.notu === 'akşam ara' && e.tut === 6000, 'cevap kaydı ' + JSON.stringify(e)); }
      esit((await miloApi('/dues')).d.dues.find((d) => d.ad === ELA).tutar, 5000, 'aidat kaydı değişmemeli');
      // isim değişince kayıt taşınır
      await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(ELA) + '/rename', { method: 'POST', body: JSON.stringify({ yeniAd: ELA + ' Y' }) }); { const pl = await plan(); dogrula(pl['h:' + ELA + ' Y'].cev === '3ay' && !pl['h:' + ELA], 'isim taşıma'); } await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(ELA + ' Y') + '/rename', { method: 'POST', body: JSON.stringify({ yeniAd: ELA }) });
      // ücret değişir → onay ister → yeniden sırada
      await q.evaluate((a) => upYaz('k:' + a, { gun: 3 }), CAN); await ac(CAN); dogrula(/onaylanmamış/.test(await kart()), 'değişen ücret onay istemeli'); await q.locator('[data-up="uhonay"]').click(); await q.waitForSelector('#uh-wa'); dogrula(/yeniden yaz/.test(await kart()) && /Can \(12 ders\): 6\.500 TL/.test(await q.innerText('.uh-m')), 'yeniden haber ' + await kart());
      // numara yok → aynı yerde yaz, kardeşlerle birleşir
      await ac(MERT); await q.locator('[data-up="uhonay"]').click(); await q.waitForFunction((a) => (UP.plan['k:' + a] || {}).onay > 0, MERT); await ac(MERT); dogrula(/numarası yok/.test(await kart()), 'numara yok kartı'); await cek(q, 'numara');
      await q.fill('#uh-tel', '123'); await q.locator('[data-up="uhtel"]').click(); dogrula(/numarası yok/.test(await kart()), 'bozuk numara kabul edildi');
      await q.fill('#uh-tel', '0555 000 00 02'); await q.locator('[data-up="uhtel"]').click(); await q.waitForSelector('#uh-wa'); dogrula((await q.getAttribute('#uh-wa', 'href')).includes('905550000002') && /Mert/.test(await kart()), 'numara sonrası');
      esit((await miloApi('/members')).d.members.find((u) => u.ad === MERT).acilTelefon.replace(/\D/g, ''), '905550000002', 'numara sunucuda');
      // mesaj metni
      await q.locator('[data-v="metin"]').click(); await q.fill('#uh-metin', 'Selam {ad}'); await q.locator('[data-up="uhmkay"]').click(); await q.waitForTimeout(300); dogrula(!(await plan()).mesaj.metin, 'bilinmeyen alan kaydedildi');
      await q.fill('#uh-metin', 'Selam, {tarih}:\n{ucretler}\n\n{pesin}\n\nSon'); await q.locator('#uh-pesin').uncheck(); dogrula(!/Peşin/.test(await q.innerText('#uh-on')), 'peşin kapalı önizleme'); await cek(q, 'metin'); await q.locator('[data-up="uhmkay"]').click(); await q.waitForSelector('#uh-kart'); await ac(MERT); dogrula(/^Selam, 1 Mart 2027:/m.test(await q.innerText('.uh-m')) && !/Peşin|\n\n\n/.test(await q.innerText('.uh-m')), 'yeni metin');
      dogrula(await yataydaTasmaYok(q), '390 taşma'); for (const w of [360, 820, 1366]) { await q.setViewportSize({ width: w, height: 860 }); dogrula(await yataydaTasmaYok(q), w + ' taşma'); await cek(q, 'milo-' + w); }
      esit(hatalar.length, 0, 'Milo hata: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
    // ---- DAĞ
    await api('/api/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: { ayar: { ...eskiD.ayar, ind3: 5, ind6: 10, sinir: 30, t }, 'f:1': { yeni: 50000, eski: 50000, t }, 'f:2': { yeni: 50000, eski: 50000, t }, 'f:3': { yeni: 50000, eski: 50000, t } } }) });
    const d = await sayfaAc({ genislik: 390, yukseklik: 844 }), p = d.p;
    try {
      await uygulamaAc(p); await p.evaluate(() => { _aidatKilitAcikMi = true; _aidatSon = Date.now(); }); await yoneticiAc(p, 'aidat'); await p.evaluate(() => ucretOnayAc('haber')); await p.waitForSelector('#up-kok .up-sek', { timeout: 20000 });
      const r = await p.evaluate(() => { let l = upKisiler(), k = l[0] && l[0].k; return { n: l.length, a: uhAileler().length, h: k ? typeof UP.Y.veli(k).tel : 'string', m: k ? uhMesaj({ c: [l[0]], d: 'sira' }) : '' }; });
      dogrula(r.h === 'string' && (!r.n || /haftada \d gün/.test(r.m) && /DAĞ Spor Kulübü/.test(r.m)), 'DAĞ mesaj ' + JSON.stringify(r)); log('DAĞ: ' + r.n + ' kişi, ' + r.a + ' aile'); await cek(p, 'dag'); dogrula(await yataydaTasmaYok(p), 'DAĞ taşma');
      esit(d.hatalar.length, 0, 'DAĞ hata: ' + d.hatalar.join(' | '));
    } finally { await d.ctx.close(); }
  } finally {
    const t = Date.now() + 5, geri = (e) => Object.fromEntries(['ayar', 'f:1', 'f:2', 'f:3'].map((k) => [k, { ...e[k], t }])), bos = {};
    for (const ad of [ELA, CAN, MERT]) { bos['k:' + ad] = { onay: null, t }; bos['h:' + ad] = { gon: null, t };
      await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: bugun, ad }) }).catch(() => {}); await miloApi('/dues/' + encodeURIComponent(ad) + '/' + bugun.slice(0, 7), { method: 'PUT', body: JSON.stringify({ odendi: false, tutar: null }) }).catch(() => {}); await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(ad), { method: 'DELETE' }).catch(() => {}); }
    await yaz({ ...geri(eski), ...bos, mesaj: { metin: null, pesin: true, ...(eski.mesaj || {}), t } }).catch(() => {}); await api('/api/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: geri(eskiD) }) }).catch(() => {});
  }
}
