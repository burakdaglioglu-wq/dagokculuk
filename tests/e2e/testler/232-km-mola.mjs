// ☕ Mola ekranı (2026-12-17, v566). Kullanıcı: "kulüpte kaç ok atılmış, kaç kişi sarı vurmuş, kaç seri; büyük buton; en iyiler ya da
// sınıf sınıf atış skalası; mola saniyesi; videoları döndür; bugün / şu ana kadar filtre; teknik ve antrenman videoları".
// Sayılar: bellekte geçici bir sporcu (bugün 2 seri: X,10,9 · 8,M,9) eklenince toplamlar tam o kadar artar; sayaç, dönem, slaytlar, video
// (yalnız seçilen gruplar + üstte sayaç şeridi), Esc; telefonda yatay taşma yok. Geçici sporcu kaydedilmez, sonda silinir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  for (const [w, h] of [[390, 844], [1280, 720]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h });
    try {
      await ctx.addInitScript(() => localStorage.setItem('dag_mola_soru', '1')); // v698: soru arası varsayılan kapalı
      await uygulamaAc(p);
      await karisikSinifArac(p, 'skor');
      await p.evaluate(() => kmGeri()); await p.waitForTimeout(500);
      dogrula(await p.isVisible('#km-sinif-karti .kg-mola'), 'ana ekranda MOLA düğmesi');
      await p.click('.kg-mola'); await p.waitForSelector('#ml .ml-sahne', { timeout: 15000 });
      // sayılar: geçici sporcu ile fark
      const f = await p.evaluate(() => {
        const once = mlVeri('bugun'), hepsiOnce = mlVeri('hepsi');
        turnuvaDB.minikler['__MOLA_TEST__'] = { seriler: [{ oklar: ['X', '10', '9'], tarih: bugunISO(), t: 1 }, { oklar: ['8', 'M', '9'], tarih: bugunISO(), t: 2 }, { oklar: ['10', '10', '10'], tarih: bugunISO(), t: 3, iptal: true }], kartGecmisi: [{ tarih: '2020-01-01', seriler: [{ oklar: ['5'], tarih: '2020-01-01' }] }] };
        const sonra = mlVeri('bugun'), hepsiSonra = mlVeri('hepsi');
        delete turnuvaDB.minikler['__MOLA_TEST__'];
        return { ok: sonra.ok - once.ok, sari: sonra.sari - once.sari, x: sonra.x - once.x, seri: sonra.seri - once.seri, kisi: sonra.kisi - once.kisi, sariKisi: sonra.sariKisi - once.sariKisi, hepsiOk: hepsiSonra.ok - hepsiOnce.ok };
      });
      esit(JSON.stringify(f), JSON.stringify({ ok: 6, sari: 4, x: 1, seri: 2, kisi: 1, sariKisi: 1, hepsiOk: 7 }), 'mola sayıları (iptal hariç, sarı = X/10/9)');
      // dönem + slaytlar
      await p.click('#ml [data-donem="hepsi"]');
      dogrula(/Şu ana kadar/.test(await p.textContent('#ml .ml-sb h2')) && /ok atıldı/.test(await p.textContent('#ml .ml-sahne')), 'şu ana kadar sayılar');
      const n = await p.evaluate(() => { const b = document.querySelector('#ml .ml-nok b'); return b ? +b.textContent.split('/')[1] : document.querySelectorAll('#ml .ml-nok i').length; }); dogrula(n >= 3, 'slayt sayısı: ' + n);
      await p.click('#ml [data-git="1"]'); dogrula(/En iyiler/.test(await p.textContent('#ml .ml-sb h2')), 'En iyiler slaytı');
      await p.click('#ml [data-git="1"]'); dogrula(await p.locator('#ml .ml-sat').count() >= 1, 'sınıf slaytında sporcu satırları');
      dogrula(await p.evaluate(() => { const s = document.querySelector('#ml .ml-sahne'); return [...s.querySelectorAll('.ml-sat')].every((r) => r.getBoundingClientRect().bottom <= s.getBoundingClientRect().bottom + 1); }), 'satırlar ekrana sığmalı');
      // sayaç
      await p.evaluate(() => document.querySelector('#ml [data-dk="3"]').click());
      esit(await p.textContent('#ml .ml-sure b'), '3:00', '3 dk');
      await p.click('#ml .ml-sure'); await p.waitForTimeout(1300); dogrula(/^2:5\d$/.test(await p.textContent('#ml .ml-sure b')), 'sayaç işliyor: ' + await p.textContent('#ml .ml-sure b'));
      await p.evaluate(() => document.querySelector('#ml [data-ek]').click()); dogrula(/^3:5\d$/.test(await p.textContent('#ml .ml-sure b')), '+1 dk');
      dogrula(await yataydaTasmaYok(p), 'yatay taşma');
      // video: teknik gruplar + sayaç şeridi
      await p.click('#ml [data-hata="teknik"]'); esit(await p.evaluate(() => [...document.querySelectorAll('#ml .ml-vids button')].map((b) => { const r = b.getBoundingClientRect(); return (b.dataset.vid || 'geri') + (r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1 && b.scrollWidth <= b.clientWidth + 1); }).join()), 'geritrue,teknik' + 'true,agirtrue,oklartrue', 'Teknik seçimi sığar (v696)'); await p.screenshot({ path: 'tests/e2e/_cikti/tekniksec-' + w + '.png' });
      await p.click('#ml [data-vid="teknik"]');
      await p.waitForFunction(() => /Klasik Teknik|Şampiyonlardan Teknik|Profesyoneller|Eğitim Animasyonları/.test((document.getElementById('vd-baslik') || {}).textContent || ''), null, { timeout: 30000 });
      // v643: saat videonun yanında büyük, tam ekranda da görünür ve işler; konu şeridi; soru + sen dene; "Mola bitti"
      const saat = () => p.evaluate(() => { const b = document.querySelector('#vd-saat b'), r = b.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { y: b.textContent, gor: !!(u && u.closest('#vd-saat')), alt: r.bottom <= innerHeight && r.right <= innerWidth }; });
      const sny = (y) => { const [a, b] = y.split(':').map(Number); return a * 60 + b; };
      const s1 = await saat(); await p.waitForTimeout(2200); const s2 = await saat();
      dogrula(s1.gor && s1.alt && sny(s2.y) < sny(s1.y), 'videoda mola saati görünür ve işler: ' + JSON.stringify([s1, s2]));
      await p.click('#vd-m-soru'); await p.waitForSelector('.vd-soru [data-c]'); esit(await p.locator('.vd-soru [data-c]').count(), 3, 'soru 3 şık');
      dogrula(!(await p.locator('.vd-soru .dogru').count()), 'cevap baştan açık değil'); await p.click('.vd-soru [data-c="0"]'); esit(await p.locator('.vd-soru .dogru').count(), 1, 'doğru şık yanar');
      await p.click('#vd-m-dene'); await p.waitForSelector('.vd-geri'); dogrula(/YAYSIZ/.test(await p.textContent('#vd-yan')) && !(await p.locator('.vd-soru').count()), 'şimdi sen dene');
      const d1 = +(await p.textContent('.vd-geri')); await p.evaluate(() => document.getElementById('vd-dur').click()); await p.waitForTimeout(1500); const d2 = +(await p.textContent('.vd-geri')); dogrula(d1 - d2 <= 1, 'durdurunca geri sayım durur'); await p.evaluate(() => document.getElementById('vd-dur').click());
      await p.keyboard.press('f'); await p.waitForTimeout(600); const s3 = await saat(); dogrula(s3.gor && s3.alt, 'tam ekranda mola saati: ' + JSON.stringify(s3)); await p.keyboard.press('f');
      dogrula(await yataydaTasmaYok(p), 'video: yatay taşma');
      await p.evaluate(() => { window._dn = Date.now; Date.now = () => window._dn() + 900000; }); await p.waitForSelector('.vd-mbitti'); await p.click('.vd-mbitti [data-b="ek"]'); await p.waitForTimeout(600);
      dogrula(/^(1:00|0:5\d)$/.test((await saat()).y) && !(await p.locator('.vd-mbitti').count()), '+1 dakika ile sürer'); await p.evaluate(() => { Date.now = window._dn; });
      await p.click('#vd-kapat-btn'); await p.waitForTimeout(800);
      dogrula(!(await p.isVisible('#vd-kok')) && await p.isVisible('#ml'), 'Molaya dön');
      // v576: Antrenman videoları = DAĞ Sporcuları + Antrenman Bilgisi (b01–b12)
      await p.click('#ml [data-hata="0"]'); await p.click('#ml [data-vid="antrenman"]');
      await p.waitForFunction(() => /DAĞ Sporcuları|Antrenman Bilgisi/.test((document.getElementById('vd-baslik') || {}).textContent || ''), null, { timeout: 30000 });
      await p.click('#vd-kapat-btn'); await p.waitForTimeout(800);
      // v661+v663: Makaralı bölümü; iki kez açılınca da sabitlenen video ile başlar, sorular makaralı
      const vids = await p.evaluate(() => [...document.querySelectorAll('#ml .ml-vid')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.vid, b.scrollWidth <= b.clientWidth + 1 && r.right <= innerWidth && r.height >= 44]; }));
      esit(JSON.stringify(vids), JSON.stringify([undefined, 'antrenman', 'makarali', undefined, 'hepsi'].map((x) => [x, true])), 'beş video düğmesi sığar');
      // v667: En Sık 12 Hata — sırayla h01'den başlar, soru izlenen videonun kendi hatası
      await p.click('#ml [data-hata="1"]'); // v671: üç deste, geri dönüş
      const sec = await p.evaluate(() => [...document.querySelectorAll('#ml .ml-vids button')].map((b) => { const r = b.getBoundingClientRect(); return [b.dataset.vid || 'geri', r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1]; })); esit(JSON.stringify(sec), JSON.stringify(['geri', 'hata1', 'hata2', 'hatam'].map((x) => [x, true])), 'Hatayı Bul seçimi');
      await p.screenshot({ path: 'tests/e2e/_cikti/hatasec-' + w + '.png' }); await p.click('#ml [data-hata="0"]'); await p.waitForSelector('#ml [data-hata="teknik"]'); await p.click('#ml [data-hata="1"]');
      const hv = await p.evaluate(async () => { const j = await (await fetch('/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || '' } })).json(), l = j.videolar.filter((v) => /^m?h\d\d-hata-/.test(v.dosya)); return { n: ['En Sık 12 Hata', '12 Hata Daha', 'Makaralı 12 Hata'].map((g) => l.filter((v) => v.grup === g).length), k: new Set(l.map((v) => MOLA_DERS.SORU[MOLA_DERS.konu(v)][0].s)).size, eski: j.videolar.filter((v) => /^tm.*-sesli\.mp4$/.test(v.dosya)).length }; }); esit(JSON.stringify(hv.n), '[12,12,12]', 'üç deste 12 video'); dogrula(hv.k >= 34, 'her videoya kendi sorusu: ' + hv.k); esit(hv.eski, 0, 'yanlış tetikli eski kayıt yok');
      if (w > 1000) { await p.click('#ml [data-vid="hatam"]'); await p.waitForFunction(() => /Makaralı 12 Hata · /.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 60000 }); await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/hatam.png' }); await p.click('#vd-m-soru'); await p.waitForSelector('.vd-soru [data-c]'); const ms = await p.evaluate(async () => { const j = await (await fetch('/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || '' } })).json(), b = document.getElementById('vd-baslik').textContent.split(' · ')[1], v = j.videolar.find((x) => x.grup === 'Makaralı 12 Hata' && x.giz === b); return !!v && /^mhata\d+$/.test(MOLA_DERS.konu(v)) && document.querySelector('.vd-soru').textContent.includes(MOLA_DERS.SORU[MOLA_DERS.konu(v)][0].s); }); dogrula(ms, 'makaralı hatanın kendi sorusu'); await p.click('#vd-kapat-btn'); await p.waitForTimeout(600); }
      await p.click('#ml [data-vid="hata1"]');
      await p.waitForFunction(() => /En Sık 12 Hata · /.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 60000 });
      await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/hata-' + w + '.png' });
      await p.click('#vd-m-soru'); await p.waitForSelector('.vd-soru [data-c]'); await p.waitForTimeout(600);
      const sig = await p.evaluate(() => { const h = document.querySelector('.vd-soru h2'), k = document.querySelector('.vd-soru').parentElement, o = []; const e = h.textContent; Object.values(MOLA_DERS.SORU).flat().forEach((x) => { h.textContent = x.s; const r = k.querySelector('.vd-gec').getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = [...k.querySelectorAll('[data-c]')].pop().getBoundingClientRect(); if (!u || !u.closest('.vd-gec') || r.bottom > k.getBoundingClientRect().bottom + 1 || s.bottom > r.top + 6) o.push(x.s + ' ' + Math.round(s.bottom - r.top)); }); h.textContent = e; return o; }); esit(sig.length, 0, 'uzun soruda Geç kesilmez: ' + sig.join(' | '));
      const hs = await p.evaluate(async () => { const j = await (await fetch('/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || '' } })).json().catch(() => null), b = document.getElementById('vd-baslik').textContent.split(' · ')[1], l = j && j.videolar.filter((v) => v.grup === 'En Sık 12 Hata'), v = l && l.find((x) => x.giz === b); return { acik: !!v && !document.getElementById('vd-kok').innerText.toLocaleUpperCase('tr').includes(v.ad.toLocaleUpperCase('tr')), n: l && l.length, k: v && MOLA_DERS.konu(v), uy: !!v && document.querySelector('.vd-soru').textContent.includes(MOLA_DERS.SORU[MOLA_DERS.konu(v)][0].s), dene: !!v && MOLA_DERS.dene(MOLA_DERS.konu(v)).m.length }; });
      esit(hs.n, 12, '12 hata videosu'); dogrula(hs.acik, 'ekran cevabı söylemez'); dogrula(/^hata\d+$/.test(hs.k) && hs.uy && hs.dene === 3, 'videonun kendi sorusu: ' + JSON.stringify(hs));
      await p.click('#vd-kapat-btn'); await p.waitForTimeout(800);
      await p.click('#ml [data-hata="0"]');
      for (let k = 0; k < 2; k++) {
        await p.click('#ml [data-vid="makarali"]');
        await p.waitForFunction(() => /Makaralı Teknik · Elin yeri ve sırtla tutma/.test((document.getElementById('vd-baslik') || {}).textContent || ''), null, { timeout: 60000 });
        if (!k) {
          await p.waitForFunction(() => [...document.querySelectorAll('#vd-kok canvas')].some((c) => { if (!c.width || !c.height) return false; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 400) if (d[i] > 180 && d[i + 2] < 110) n++; return n > 5; }), null, { timeout: 30000 }); // turuncu yay tuvalde çiziliyor
          await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/makarali-' + w + '.png' });
          // v662 sade tam ekran: bizim yazılar videonun altyazısını örtmez, saat üstte; Ayrıntı ile bütün düğmeler gelir
          await p.keyboard.press('f'); await p.waitForTimeout(500);
          const tam = () => p.evaluate(() => { const g = (q) => { const e = document.querySelector(q); return !!e && getComputedStyle(e).display !== 'none'; }; return { yazi: g('.vd-fs-yazi'), serit: g('#vd-fs-seritler'), dugme: [...document.querySelectorAll('.vd-fsbar .vd-btn')].filter((b) => !b.closest('.vd-sar') && getComputedStyle(b).display !== 'none').length, saat: document.querySelector('#vd-saat').getBoundingClientRect().bottom < innerHeight * .15 }; });
          esit(JSON.stringify(await tam()), JSON.stringify({ yazi: false, serit: false, dugme: 5, saat: true }), 'sade tam ekran');
          await p.evaluate(() => document.querySelector('[data-fs="sade"]').click()); const ay = await tam(); dogrula(!ay.yazi && ay.serit && ay.dugme > 9, 'ayrıntılı tam ekran: ' + JSON.stringify(ay));
          await p.evaluate(() => document.querySelector('[data-fs="sade"]').click()); await p.keyboard.press('f'); await p.waitForTimeout(400);
          await p.click('#vd-m-soru'); await p.waitForSelector('.vd-soru [data-c]');
          dogrula(await p.evaluate(() => MOLA_DERS.SORU.makarali.some((x) => document.querySelector('.vd-soru').textContent.includes(x.s))), 'makaralı sorusu');
          // v664 ✕ Geç: soruda ve denemede görünür, dokunulabilir; hemen sıradaki adıma geçer, durdurulmuşken de
          const gec = async (ad) => { await p.waitForTimeout(500); await p.screenshot({ path: 'tests/e2e/_cikti/gec-' + ad + '-' + w + '.png' }); const g = await p.evaluate(() => { const b = document.querySelector('#vd-kok .vd-gec'), r = b.getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { h: r.height, ust: u === b, u: u && (u.id || u.className), sig: r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight, i: vdIc.adim() }; }); dogrula(g.h >= 44 && g.ust && g.sig, ad + ' Geç düğmesi: ' + JSON.stringify(g)); await p.click('#vd-kok .vd-gec'); await p.waitForFunction((o) => { const n = vdIc.adim(); return n && (n.adim !== o.adim || n.i !== o.i); }, g.i, { timeout: 5000 }); const y = await p.evaluate(() => ({ i: vdIc.adim(), d: document.getElementById('vd-sahne').classList.contains('durdu') })); dogrula(!y.d && (y.i.adim !== g.i.adim || y.i.i !== g.i.i), ad + ' geçildi: ' + JSON.stringify([g.i, y])); };
          await gec('soru'); await p.click('#vd-m-dene'); await p.waitForSelector('.vd-geri'); await gec('dene');
          await p.keyboard.press('f'); await p.waitForTimeout(500); await p.evaluate(() => document.getElementById('vd-m-soru').click()); await p.waitForSelector('.vd-soru [data-c]'); await p.evaluate(() => document.getElementById('vd-dur').click()); await gec('tam-soru');
          await p.evaluate(() => document.getElementById('vd-m-dene').click()); await p.waitForSelector('.vd-geri'); await gec('tam-dene'); await p.keyboard.press('f'); await p.waitForTimeout(400);
        }
        await p.click('#vd-kapat-btn'); await p.waitForTimeout(800);
      }
      await p.screenshot({ path: 'tests/e2e/_cikti/makarali-mola-' + w + '.png' });
      await p.keyboard.press('Escape'); await p.waitForTimeout(200); dogrula(!(await p.isVisible('#ml')), 'Esc kapatır');
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally {
      await p.evaluate(() => { try { delete turnuvaDB.minikler['__MOLA_TEST__']; mlKapat(); localStorage.removeItem('dag_km_mola_dk'); localStorage.removeItem('dag_mola_video_Şampiyonlardan Teknik'); localStorage.removeItem('dag_mola_video_DAĞ Sporcuları'); localStorage.removeItem('dag_km_mola_donem'); } catch (e) {} }).catch(() => {});
      await ctx.close();
    }
  }
  log('☕ Mola: büyük düğme, kulüp sayıları (iptal hariç, sarı X/10/9), dönem, en iyiler + sınıf slaytları, sayaç 3 dk / +1, teknik videolar + şerit, Molaya dön, Esc; 390/1280 ✓');
}
