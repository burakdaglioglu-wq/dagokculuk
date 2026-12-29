// 🏢 Şirket yönetimi (v669, kullanıcı: "bir yılı Q1–Q4'e bölelim, gerçek bir satış firması gibi… eğitmenler paylarını eşit alsın… iki kulüp için de").
// GERÇEK tıklamayla, DAĞ ve Milo: hedef önerisi → kaydet, prim hesabı → Öde (iki kez yazılmaz), gider + tekrar eden, nereden geldi, sunum düzelt / .pptx / resim / sil.
// Ödeme defteri sayfa belleğinde sahte (gerçek aidat yazılmaz); yazılan her kayıt sonunda silinir.
import zlib from 'node:zlib';
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, miloApi, miloOturumAl, yataydaTasmaYok, benzersiz, B } from '../yardimci.mjs';

function zip(d) { // küçük .pptx: yalnız okuyucunun baktığı alanlar
  const p = [], m = []; let o = 0;
  for (const [ad, ic] of Object.entries(d)) { const a = Buffer.from(ad), z = zlib.deflateRawSync(Buffer.from(ic)), h = Buffer.alloc(30), c = Buffer.alloc(46); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(8, 8); h.writeUInt32LE(z.length, 18); h.writeUInt16LE(a.length, 26); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(8, 10); c.writeUInt32LE(z.length, 20); c.writeUInt16LE(a.length, 28); c.writeUInt32LE(o, 42); p.push(h, a, z); m.push(c, a); o += 30 + a.length + z.length; }
  const mb = Buffer.concat(m), s = Buffer.alloc(22); s.writeUInt32LE(0x06054b50, 0); s.writeUInt16LE(Object.keys(d).length, 10); s.writeUInt32LE(mb.length, 12); s.writeUInt32LE(o, 16); return Buffer.concat([...p, mb, s]);
}
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const SP = (tip, ...y) => `<p:sp><p:nvSpPr><p:nvPr>${tip ? `<p:ph type="${tip}"/>` : ''}</p:nvPr></p:nvSpPr><p:txBody>${y.map((t) => `<a:p><a:r><a:t>${t}</a:t></a:r></a:p>`).join('')}</p:txBody></p:sp>`;
const PPTX = zip({
  'ppt/presentation.xml': '<p:presentation xmlns:p="p" xmlns:r="r"><p:sldIdLst><p:sldId id="1" r:id="rId2"/><p:sldId id="2" r:id="rId1"/></p:sldIdLst></p:presentation>',
  'ppt/_rels/presentation.xml.rels': '<Relationships><Relationship Id="rId1" Target="slides/slide1.xml"/><Relationship Id="rId2" Target="slides/slide2.xml"/></Relationships>',
  'ppt/slides/slide1.xml': `<p:sld xmlns:p="p" xmlns:a="a">${SP('title', 'İkinci sırada')}</p:sld>`,
  'ppt/slides/slide2.xml': `<p:sld xmlns:p="p" xmlns:a="a">${SP('title', 'Çocuğu karşıla')}${SP('', 'Göz hizası', 'Adıyla seslen')}</p:sld>` });

export default async function ({ log }) {
  const im = benzersiz('E2E'), cekim = process.env.E2E_EKRAN, bugun = new Date(), ayE = (n) => { const d = new Date(bugun.getFullYear(), bugun.getMonth() + n, 1, 12); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); }, M = ayE(-3);
  for (const y of ['/api/isletme', '/api/isletme/gorsel/x', '/api/milo/isletme', '/api/milo/gider', '/api/milo/gelir']) esit((await api(y, {}, true)).s, 401, y + ' oturumsuz');
  for (const [k, onek] of [['DAGSK_TEST_EGITMEN_TOKEN', '/api/isletme'], ['DAGSK_MILO_EGITMEN_TOKEN', '/api/milo/isletme']]) if (process.env[k]) { const s = (await fetch(B + onek, { headers: { 'X-Dagsk-Oturum': process.env[k] } })).status; dogrula(s === 401 || s === 403, 'eğitmen okudu ' + onek + ' ' + s); }
  esit((await api('/api/isletme', { method: 'PUT', body: JSON.stringify({ kayitlar: { 'zz:1': { t: 1 } } }) })).s, 400, 'bozuk anahtar');
  esit((await miloApi('/gider', { method: 'POST', body: JSON.stringify({ tarih: '2026-12-01', kategori: 'Kira', tutar: -1 }) })).s, 400, 'eksi gider');

  for (const kulup of ['dag', 'milo']) {
    const cag = kulup === 'dag' ? (y, o) => api('/api' + y, o) : miloApi, post = (y, g) => cag(y, { method: 'POST', body: JSON.stringify(g) }), P = [1, 2].map((i) => 'p_' + im + kulup + i), cek = async (p, n) => { if (cekim) await p.screenshot({ path: `${cekim}-${kulup}-${n}.png` }); };
    const eski = (await cag('/isletme')).d.kayit, gOnce = new Set((await cag('/gider')).d.giderler.map((x) => x.id)), eskiPara = kulup === 'dag' ? (await cag('/meta/para_ayar')).d.value : null;
    const yaz = (k) => cag('/isletme', { method: 'PUT', body: JSON.stringify({ kayitlar: k }) }), yeniGider = async () => (await cag('/gider')).d.giderler.filter((x) => !gOnce.has(x.id));
    let ctx = null;
    try {
      for (const [i, id] of P.entries()) await post('/personnel', { id, ad: im + ' Eğitmen ' + (i + 1) });
      { const t = Date.now(), s = {}; Object.keys(eski).filter((k) => /^(ayar$|pot$|top$|[hmyubt]:)/.test(k)).forEach((k) => { s[k] = { sil: true, t }; }); s['h:' + M] = { n: 4, t }; s.ayar = { b50: .5, b100: 1.5, b150: 2, ceyrek: 1, yarim: true, basla: M, kim: P, t }; esit((await yaz(s)).s, 200, 'hazırlık'); }
      const s = await sayfaAc({ girisli: kulup === 'dag', genislik: 1280, yukseklik: 860 }), p = s.p; ctx = s.ctx;
      if (kulup === 'dag') { await uygulamaAc(p); await p.evaluate(() => { _aidatKilitAcikMi = true; _aidatSon = Date.now(); }); await yoneticiAc(p, 'aidat'); }
      else { const tok = await miloOturumAl(); await ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok); for (let i = 0; i < 4; i++) { try { await p.goto(B + '/milo/', { timeout: 15000 }); break; } catch (e) { if (i === 3) throw e; } }
        await p.waitForFunction(() => typeof miloAntrenorGirisAc === 'function' && typeof islAc === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler, null, { timeout: 20000 }); await p.waitForTimeout(800); await p.evaluate(() => { miloAidatAcik = true; miloSekme('aidat'); }); }
      // sahte defter: 9 ay önce başlayan kulüp; M ayında 4 yeni öğrenci (3'ü ikinci ayını ödedi), biri 60 gündür geliyormuş → yeni sayılmaz
      await p.evaluate(({ im, aylar, M, M1, kulup }) => {
        const od = [], ek = (ad, ay, g) => od.push({ ad, ay, rec: { odendi: true, tutar: 4000, odemeTarihi: ay + '-' + g } });
        aylar.forEach((a) => { for (let i = 0; i < 6; i++) ek(im + 'Eski' + i, a, '05'); }); for (let i = 0; i < 4; i++) { ek(im + 'Yeni' + i, M, '10'); if (i < 3) ek(im + 'Yeni' + i, M1, '10'); } ek(im + 'Gelen', M, '20');
        const ad = kulup === 'dag' ? 'sirketAdaptor' : 'miloSirketAdaptor', o = window[ad]; window[ad] = () => Object.assign(o(), { odemeler: () => od, gelisler: () => ({ [im + 'Gelen']: ['2020-01-01'] }), kisiler: () => od.map((x) => ({ ad: x.ad, katilma: '', dogum: '2018-05-05' })) });
      }, { im, aylar: [-9, -8, -7, -6, -5, -4].map(ayE), M, M1: ayE(-2), kulup });
      await p.locator('.sirket-bant').click(); await p.waitForSelector('#isl-kok .ima', { timeout: 20000 }); await cek(p, 'durum');
      const git = async (k) => { await p.locator(`#isl-kok .iml [data-s="${k}"]`).click(); };
      dogrula(/prim ödenmeyi bekliyor/.test(await p.innerText('#isl-kok main')), 'bekleyen prim ana ekranda');
      esit(await p.evaluate((m) => islYeni(m + '-01', m + '-31').length, M), 4, 'yeni kayıt sayısı');
      // ---- hedef: öneriyi tek dokunuşla al, bir ayı elle düzelt
      await git('hedef'); esit(await p.locator('#isl-kok .iya').count(), 12, '12 ay'); const yil = await p.evaluate(() => +ISL.yil);
      if (+yil === bugun.getFullYear()) await p.locator('#isl-kok [data-isl="yil"][data-n="1"]').click(); const Y = await p.evaluate(() => +ISL.yil);
      if (!await p.locator('#isl-kok [data-hedef="' + Y + '-01"]').count()) await p.locator('#isl-kok [data-isl="qac"][data-q="1"]').click();
      const on = await p.evaluate((y) => islQAy(y, 1).map((m) => islOneri(m)), Y); dogrula(on.every((x) => x >= 1), 'öneri'); await p.locator('#isl-kok [data-isl="uygula"][data-q="1"]').click();
      await p.waitForFunction((y) => islHedef(y + '-03') != null, Y); await p.fill(`#isl-kok [data-hedef="${Y}-02"]`, '7'); await p.press(`#isl-kok [data-hedef="${Y}-02"]`, 'Enter'); await p.waitForFunction((y) => islHedef(y + '-02') === 7, Y);
      { const k = (await cag('/isletme')).d.kayit; esit([1, 2, 3].map((i) => k[`h:${Y}-0${i}`].n).join(), [on[0], 7, on[2]].join(), 'hedef sunucuda'); } await cek(p, 'hedef');
      dogrula(await p.evaluate(() => islOneri('2027-09') > islOneri('2027-07')), 'yaz hedefi eylülden az olmalı');
      // ---- prim: 4/4 kayıt → 1,5 × 4000 = 6000; ilk yarı 3000 (kişi 1500), kalan yarı 3/4 → 2250 (kişi 1120)
      await git('prim'); const r = await p.evaluate((m) => islPrimAy(m).parca.map((x) => [x.k, x.kisi, x.hazir].join(':')).slice(0, 2).join(), M); esit(r, '1:1500:true,2:1120:true', 'prim hesabı'); await cek(p, 'prim');
      dogrula(await p.evaluate(() => { let a = ISL_PRIM; return [islPrimKat(1, 4, a), islPrimKat(2, 4, a), islPrimKat(4, 4, a), islPrimKat(6, 4, a), islPrimKat(0, 4, a), islPrimKat(3, null, a), islPrimKat(1, 1, a), islPrimKat(2, 2, a)].join() === '0,0.5,1.5,2,0,0,0.5,1'; }), 'prim basamakları');
      const ode = p.locator(`#isl-kok [data-isl="ode"][data-ay="${M}"][data-k="1"]`); await ode.click(); await ode.waitFor({ state: 'detached' });
      { const g = await yeniGider(); esit(g.length, 2, 'iki eğitmene ayrı satır'); dogrula(g.every((x) => x.tutar === 1500 && x.kategori === 'Eğitmen primi' && P.includes(x.personel)), 'prim gideri ' + JSON.stringify(g)); const t = await post('/gider', { tarih: g[0].tarih, kategori: 'Eğitmen primi', tutar: 1500, personel: g[0].personel, duzenli: g[0].duzenli }); dogrula(t.d.zatenVar === true, 'aynı prim iki kez yazıldı'); }
      await p.locator('#isl-kok [data-sim="n"]').fill('8'); dogrula(/8 öğrenci/.test(await p.innerText('#isl-sim')), 'deneme hesabı');
      // ---- para: gider + her ay tekrar eden
      await git('para'); await p.locator('#isl-kok [data-isl="yaz"][data-t="gider"]').first().click(); await p.locator('#isl-kok [data-isl="fkay"]').click(); dogrula(await p.locator('#isl-fh').isVisible(), 'boş tutar uyarısı');
      await p.fill('#isl-ft', '2.500'); await p.selectOption('#isl-fk', 'Reklam'); await p.fill('#isl-fa', im + ' reklam'); await p.locator('#isl-kok [data-isl="fkay"]').click(); await p.waitForFunction((a) => ISL.gider.some((x) => x.aciklama === a && x.tutar === 2500), im + ' reklam');
      await p.locator('#isl-kok [data-isl="yaz"][data-r="1"]').click(); await p.fill('#isl-ft', '9000'); await p.fill('#isl-fa', im + ' kira'); await p.locator('#isl-kok [data-isl="fkay"]').click(); await p.waitForFunction((a) => Object.values(ISL.duz).some((x) => x.ad === a) && ISL.gider.some((x) => x.aciklama === a), im + ' kira');
      dogrula(await p.locator('#isl-kok .ips', { hasText: im + ' kira' }).filter({ hasText: 'yazıldı' }).count() === 1, 'tekrar eden bu ay yazıldı görünmeli');
      await p.fill('#isl-kok [data-butce="Reklam"]', '2000'); await p.press('#isl-kok [data-butce="Reklam"]', 'Enter'); await p.waitForSelector('#isl-kok .asti'); await cek(p, 'para');
      // ---- nereden geldi + hamle
      await git('aile'); await p.locator(`#isl-kok [data-kanal="${im}Yeni0"]`).selectOption('instagram'); await p.waitForFunction((a) => (islK('n:' + a) || {}).kanal === 'instagram', im + 'Yeni0'); await cek(p, 'aile');
      await git('hamle'); await p.locator('#isl-kok [data-isl="hdur"][data-id="tavsiye"][data-d="yap"]').click(); await p.waitForFunction(() => (islK('m:tavsiye') || {}).d === 'yap');
      // ---- kütüphane: sun, düzelt, ilk hale dön, pptx, resim, sil
      await git('kitap'); dogrula(await p.locator('#isl-kok .isu').count() >= 8, 'hazır sunumlar'); await p.locator('#isl-kok .ib[data-isl="sun"]').first().click(); await p.waitForSelector('#isl-sun h2'); await p.keyboard.press('ArrowRight'); dogrula(/^2 \//.test(await p.innerText('#isl-sun nav span')), 'ileri ok'); await cek(p, 'sunum'); await p.locator('#isl-sun [data-isl="skap"]').click(); await p.waitForSelector('#isl-sun', { state: 'detached' });
      await p.locator('#isl-kok .ib[data-isl="duz"]').first().click(); await p.fill('#isl-kok [data-d="b"][data-i="0"]', im + ' başlık'); await p.locator('#isl-kok [data-isl="dkay"]').click(); await p.waitForSelector('#isl-kok .iso:text("' + im + ' başlık")');
      await p.locator('#isl-kok .ib[data-isl="duz"]').first().click(); await p.locator('#isl-kok [data-isl="dasil"]').click(); await p.waitForSelector('#isl-kok .isg'); dogrula(!(await p.innerText('#isl-kok main')).includes(im + ' başlık'), 'ilk haline dönmedi');
      await p.setInputFiles('#isl-dosya', { name: im + '.pptx', mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', buffer: PPTX }); await p.waitForSelector('#isl-kok .ids'); esit(await p.evaluate(() => JSON.stringify(ISL.duzen.slayt.map((x) => [x.b, x.m]))), '[["Çocuğu karşıla",["Göz hizası","Adıyla seslen"]],["İkinci sırada",[]]]', 'pptx sırası ve yazısı');
      await p.setInputFiles('#isl-kok [data-dres="1"]', { name: 'a.png', mimeType: 'image/png', buffer: PNG }); await p.waitForSelector('#isl-kok .ids img[src^="data:"]'); await p.locator('#isl-kok [data-isl="dkay"]').click(); const kart = p.locator('#isl-kok .isu', { hasText: im }); await kart.waitFor();
      { const k = (await cag('/isletme')).d.kayit, x = Object.values(k).find((v) => v.ad === im); dogrula(x && x.slayt[1].g && !Object.keys(k).some((a) => a.startsWith('g:')), 'görsel ayrı kayıtta'); dogrula(/^data:image\/jpeg/.test((await cag('/isletme/gorsel/' + x.slayt[1].g)).d.veri), 'görsel geri geliyor'); }
      await kart.locator('.ib[data-isl="duz"]').click(); await p.locator('#isl-kok [data-isl="dsil"]').click(); await kart.waitFor({ state: 'detached' });
      // ---- v670 Potansiyel: plan sayısı kaydolur, grafik ve kaldıraç çizilir
      await git('pot'); await p.waitForSelector('#isl-kok .igk svg'); esit(await p.locator('#isl-kok .igc > div').count(), 3, 'üç kaldıraç'); { const x = await p.evaluate(() => { const b = islBase(), g = islSimule(b).g; return [b.kayip > 0 && b.kayip < .6, islSimule({ ...b, kayip: b.kayip * .8 }).g > g, islSimule({ n0: 100, yeni: 0, kayip: .1, gelir: 1, tavan: null }).l[1]]; }); esit(x.join(), 'true,true,90', 'projeksiyon'); }
      await p.fill('#isl-kok [data-pot="yeni"]', '9'); await p.press('#isl-kok [data-pot="yeni"]', 'Enter'); await p.waitForFunction(() => islPlan().yeni === 9); await p.fill('#isl-kok [data-pot="kayip"]', '99'); await p.press('#isl-kok [data-pot="kayip"]', 'Enter'); await p.waitForTimeout(300); dogrula(await p.evaluate(() => islPlan().kayip < .61), 'olmayacak oran kabul edildi'); await cek(p, 'pot');
      // ---- v670 Toplantılar: gün belirle, karar yaz, slayt, eğitmen ucu para sızdırmaz
      await git('top'); await p.locator('#isl-kok [data-isl="topac"][data-tur="h"]').click(); await p.waitForFunction(() => islTopAyar('h').acik); await p.locator('#isl-kok [data-top="h"][data-al="gun"]').selectOption('3'); await p.waitForFunction(() => islTopAyar('h').gun === 3); await p.fill('#isl-kn', im + ' ara'); await p.locator('#isl-kok [data-isl="karekle"]').click(); await p.locator('#isl-kok .ips', { hasText: im + ' ara' }).waitFor(); await cek(p, 'top');
      { const v = (await cag('/egitmen-saat')).d, t = v.toplanti; esit(t.gunler.h.gun, 3, 'eğitmen ucunda gün'); dogrula(t.kararlar.some((x) => x.ne === im + ' ara'), 'eğitmen ucunda karar'); esit([...new Set(t.kararlar.flatMap((x) => Object.keys(x)))].filter((x) => !/^(ne|kim|son)$/.test(x)).length, 0, 'fazla alan'); dogrula(!/"(ayar|pot|b50|tutar|gelir)"/.test(JSON.stringify(t)), 'para sızdı'); }
      esit(await p.evaluate(() => { const T = { h: { acik: 1, gun: 3 }, a: { acik: 1, gun: 3 }, c: { acik: 1, gun: 1 } }; return [megTopSonraki(T, 'h', '2027-02-01'), megTopSonraki(T, 'a', '2027-02-01'), megTopSonraki(T, 'c', '2027-02-01'), megTopSonraki({ h: { acik: 0, gun: 3 } }, 'h', '2027-02-01')].join(); }), '2027-02-10,2027-02-03,2027-04-05,', 'toplantı tarihleri');
      dogrula(await p.evaluate(() => /RRULE:FREQ=WEEKLY;BYDAY=WE/.test(islTopIcs('h')) && /DTSTART;TZID=Europe\/Istanbul:\d{8}T\d{6}/.test(islTopIcs('h'))), 'takvim dosyası');
      for (const t of ['h', 'a', 'c']) { await p.locator('#isl-kok [data-isl="topbas"][data-tur="' + t + '"]').click(); await p.waitForSelector('#isl-sun h2'); const m = await p.evaluate(() => JSON.stringify(ISL.sunum.slayt)); dogrula(!/undefined|NaN|null/.test(m), 'slayt bozuk ' + m.slice(0, 200)); if (t !== 'a') dogrula(!/₺|\bTL\b/.test(m), t + ' toplantısında para'); await p.locator('#isl-sun [data-isl="skap"]').click(); }
      await p.locator('#isl-kok .ips', { hasText: im + ' ara' }).locator('[data-isl="karbit"]').click(); await p.waitForFunction((a) => Object.values(ISL.K).some((x) => x.ne === a && x.bitti), im + ' ara');
      // ---- v670 slayt grafiği: hepsi çizilir, düzenleyicide "ad: sayı" kaydolur
      await git('kitap'); { const k = await p.evaluate(() => islSunumlar().flatMap((x) => x.slayt.filter((s) => s.c).map((s) => [x.id, islGrafik(s.c)])).filter((x) => !x[1] || /NaN|undefined|Infinity/.test(x[1])).map((x) => x[0]).join()); esit(k, '', 'bozuk grafik'); }
      await p.locator('#isl-kok [data-isl="duz"][data-id="karsilama"]').click(); await p.locator('#isl-kok [data-gt="1"]').selectOption('sutun'); await p.fill('#isl-kok [data-gd="1"]', 'Bir: 3\nİki: 4,5'); await p.locator('#isl-kok [data-isl="dkay"]').click(); await p.waitForSelector('#isl-kok .isu'); esit(await p.evaluate(() => JSON.stringify(islK('s:karsilama').slayt[1].c.d)), '[["Bir",3],["İki",4.5]]', 'grafik kaydı');
      // ---- ekran boyları, kapat
      for (const [w, h] of [[390, 844], [820, 1180], [1366, 860]]) { await p.setViewportSize({ width: w, height: h }); for (const k of ['durum', 'hedef', 'pot', 'top', 'prim', 'para', 'aile', 'hamle', 'kitap']) { await git(k); const t = await p.evaluate(() => { const m = document.querySelector('#isl-kok main'); return m.scrollWidth - m.clientWidth; }); dogrula(t <= 1 && await yataydaTasmaYok(p), `${kulup} ${k} ${w} taşma ${t}`); if (w === 390) await cek(p, k + '-390'); } }
      await p.locator('#isl-kok [data-isl="kapat"]').click(); esit(await p.locator('#isl-kok').count(), 0, 'kapandı'); await p.waitForSelector('.sirket-bant');
      esit(s.hatalar.length, 0, kulup + ' sayfa hatası: ' + s.hatalar.join(' | '));
    } finally {
      if (ctx) await ctx.close().catch(() => {});
      for (const g of await yeniGider().catch(() => [])) await cag('/gider/' + g.id, { method: 'DELETE' }).catch(() => {});
      for (const id of P) await cag('/personnel/' + id, { method: 'DELETE' }).catch(() => {});
      const t = Date.now() + 10, s = {}, simdi = (await cag('/isletme')).d.kayit; for (const k of Object.keys(simdi)) if (JSON.stringify(simdi[k]) !== JSON.stringify(eski[k])) s[k] = eski[k] ? { ...eski[k], t } : { sil: true, t }; if (Object.keys(s).length) await yaz(s);
      if (kulup === 'dag') { const y = JSON.parse((await cag('/meta/para_ayar')).d.value || '{}'), e = JSON.parse(eskiPara || '{}'), g = {}; for (const k of Object.keys(y)) if (!e[k]) g[k] = { ...y[k], sil: true, t }; if (Object.keys(g).length) await cag('/meta/para_ayar', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(g) }) }); }
    }
    log(kulup + ': hedef, prim öde, gider, tekrar eden, kaynak, sunum, pptx, 390/820/1366');
  }
}
