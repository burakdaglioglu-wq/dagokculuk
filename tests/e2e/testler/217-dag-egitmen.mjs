// Dağ Okçuluk · 🧑‍🏫 Eğitmen girişi + geliştirmeler (v547, 2026-12-11). Kullanıcı: "burayı (Milo eğitmen girişi) daha fazla geliştirelim,
// aynı şekilde Dağ Okçuluk'a da ekleyebiliriz". Ortak kod: src/routes/milo/egitmen.ts (registerEgitmenRoutes) + public/egitmen-saat.js.
// Akış: oturumsuz başvuru → yönetici onayı → eğitmen girer → mali kapalı (aidat/gider/personel okuma 401, yazma 403, personel ücreti yok sayılır)
// · ⏱ giriş/çıkış · ✅ ay onayı eğitmene kilit · 🌴 izin bildirimi + yönetici onayı + "bugün izinli" · arayüz: ana ekran şeridi, Saatlerim,
// unutulan çıkış sorusu, giriş ekranında "Kendini kaydet", yönetici menüsünde Eğitmen Saatleri. Sonunda temizlenir.
import { api, esit, dogrula, benzersiz, sayfaAc, uygulamaAc, yoneticiAc, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const AD = benzersiz('E2E Dag Egitmen '), PIN = '582917', O = 'tests/e2e/_cikti/217-';
  const ham = async (yol, opt = {}, tok = null) => { const r = await fetch(B + '/api' + yol, { ...opt, headers: { 'content-type': 'application/json', ...(tok ? { 'X-Dagsk-Oturum': tok } : {}) } }); let d = null; try { d = await r.json(); } catch (e) {} return { s: r.status, d }; };
  const yon = (yol, opt) => api('/api' + yol, opt);
  let egId = null, egTok = null, perId = null, izinIdler = [];
  const bugun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10), ay = bugun.slice(0, 7);
  const dun = new Date(Date.now() + 3 * 3600e3 - 864e5).toISOString().slice(0, 10);
  try {
    // 1) başvuru → onay → giriş
    let r = await ham('/egitmen-kayit', { method: 'POST', body: JSON.stringify({ ad: AD, telefon: '0532 222 33 44', pin: PIN }) });
    esit(r.s, 200, 'başvuru: ' + JSON.stringify(r.d));
    let durum = await ham('/giris/durum');
    dogrula(!(durum.d.kullanicilar || []).some((k) => k.ad === AD), 'onaysız başvuru giriş listesinde yok');
    const bv = ((await yon('/egitmen-basvurular')).d.basvurular || []).find((b) => b.ad === AD); dogrula(bv, 'yönetici başvuruyu görüyor'); egId = bv.id;
    esit((await yon('/egitmen-basvurular/' + egId, { method: 'POST', body: JSON.stringify({ onay: true }) })).s, 200, 'onay');
    const per = (await yon('/personnel')).d.personnel.find((p) => p.ad === AD); dogrula(per, 'onayda personel kaydı açıldı'); perId = per.id;
    r = await ham('/giris/giris', { method: 'POST', body: JSON.stringify({ kullaniciId: egId, pin: PIN, hatirla: true }) });
    egTok = r.d && r.d.token; dogrula(egTok && r.d.rol === 'egitmen', 'eğitmen girişi');

    // 2) mali kapalı
    esit((await ham('/dues', {}, egTok)).s, 401, 'aidat okuması 401 (senkron alanı atlar)');
    esit((await ham('/dues/x/' + ay, { method: 'PUT', body: JSON.stringify({ odendi: true, tutar: 1, tarih: new Date().toISOString() }) }, egTok)).s, 403, 'aidat yazma 403');
    esit((await ham('/gider', {}, egTok)).s, 401, 'gider okuma 401');
    esit((await ham('/gider', { method: 'POST', body: JSON.stringify({ id: 'x', tutar: 1 }) }, egTok)).s, 403, 'gider yazma 403');
    { const o = (await ham('/isletme', {}, egTok)).s; dogrula(o === 401 || o === 403, 'şirket yönetimi okuma ' + o); esit((await ham('/isletme', { method: 'PUT', body: JSON.stringify({ kayitlar: { 'y:2027': { t: 1 } } }) }, egTok)).s, 403, 'şirket yönetimi yazma 403'); }
    esit((await ham('/gelir', {}, egTok)).s, 401, 'gelir okuma 401');
    esit((await ham('/personnel', {}, egTok)).s, 401, 'personel (ücret) okuma 401');
    await yon('/personnel/' + encodeURIComponent(perId), { method: 'PATCH', body: JSON.stringify({ ucret: '777' }) });
    r = await ham('/personnel', { method: 'POST', body: JSON.stringify({ id: perId, ad: AD, ucret: '1' }) }, egTok); esit(r.s, 200, 'senkronun personel gönderimi hata vermez');
    esit((await ham('/personnel/' + encodeURIComponent(perId), { method: 'PATCH', body: JSON.stringify({ ucret: '2' }) }, egTok)).s, 200, 'ücret düzeltme sessizce yok sayılır');
    esit((await yon('/personnel')).d.personnel.find((p) => p.id === perId).ucret, '777', 'eğitmen ücreti değiştiremedi');
    esit((await ham('/personnel/' + encodeURIComponent(perId), { method: 'DELETE' }, egTok)).s, 403, 'personel silme 403');
    esit((await yon('/dues')).s, 200, 'yönetici aidatı okumaya devam ediyor');

    // 3) ⏱ saat + ✅ ay onayı
    esit((await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'giris' }) }, egTok)).s, 200, 'giriş');
    r = await yon('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay, kullaniciId: egId, onay: true }) }); esit(r.s, 400, 'çıkışsız kayıt varken ay onaylanamaz');
    esit((await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'cikis' }) }, egTok)).s, 200, 'çıkış');
    esit((await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', tarih: bugun, giris: '08:00', cikis: '09:30' }) }, egTok)).s, 200, 'elle');
    const kay = (await ham('/egitmen-saat', {}, egTok)).d.kayitlar; esit(kay.length, 2, 'iki kayıt');
    const elleId = kay.find((x) => x.giris === '08:00').id;
    esit((await ham('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay, kullaniciId: egId, onay: true }) }, egTok)).s, 403, 'eğitmen ay onaylayamaz');
    esit((await yon('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay, kullaniciId: egId, onay: true }) })).s, 200, 'yönetici ayı onayladı');
    r = await ham('/egitmen-saat/' + elleId, { method: 'PUT', body: JSON.stringify({ tarih: bugun, giris: '08:10', cikis: '09:30' }) }, egTok); esit(r.s, 400, 'onaylı ay eğitmene kilitli');
    dogrula(/onayland/.test(r.d.error), 'kilit mesajı: ' + r.d.error);
    esit((await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', tarih: bugun, giris: '06:00', cikis: '06:30' }) }, egTok)).s, 400, 'onaylı aya elle ekleme kilitli');
    esit((await yon('/egitmen-saat/' + elleId, { method: 'PUT', body: JSON.stringify({ tarih: bugun, giris: '08:05', cikis: '09:30' }) })).s, 200, 'yönetici düzeltebilir');
    let ev = (await ham('/egitmen-saat', {}, egTok)).d; dogrula(ev.onaylar.length === 1 && ev.onaylar[0].toplam_dk > 0, 'eğitmen onayını görüyor');
    esit((await yon('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay, kullaniciId: egId, onay: false }) })).s, 200, 'onay kaldırıldı');
    esit((await ham('/egitmen-saat/' + elleId, { method: 'PUT', body: JSON.stringify({ tarih: bugun, giris: '08:10', cikis: '09:30' }) }, egTok)).s, 200, 'onay kalkınca eğitmen düzeltir');

    // 4) 🌴 izin bildirimi
    esit((await ham('/egitmen-izin', { method: 'POST', body: JSON.stringify({ tur: 'gec', bas: bugun }) }, egTok)).s, 400, 'geç gelecek: saat yazmak zorunlu');
    r = await ham('/egitmen-izin', { method: 'POST', body: JSON.stringify({ tur: 'gec', bas: bugun, neden: '18:30, trafik' }) }, egTok); esit(r.d.durum, 'bekliyor', 'eğitmen bildirimi onay bekler');
    r = await ham('/egitmen-izin', { method: 'POST', body: JSON.stringify({ tur: 'izin', bas: bugun, bit: '2000-01-01' }) }, egTok); esit(r.s, 400, 'bitiş başlangıçtan önce olamaz');
    let yv = (await yon('/egitmen-saat')).d; const iz = yv.izinler.find((z) => z.kullanici_id === egId && z.tur === 'gec'); dogrula(iz && iz.durum === 'bekliyor', 'yönetici bekleyen izni görüyor'); izinIdler.push(iz.id);
    esit((await ham('/egitmen-izin/' + iz.id, { method: 'POST', body: JSON.stringify({ karar: 'tamam' }) }, egTok)).s, 403, 'eğitmen kendi iznini onaylayamaz');
    esit((await yon('/egitmen-izin/' + iz.id, { method: 'POST', body: JSON.stringify({ karar: 'tamam' }) })).s, 200, 'yönetici onayladı');
    ev = (await ham('/egitmen-saat', {}, egTok)).d;
    esit(ev.izinler.find((z) => z.id === iz.id).durum, 'tamam', 'eğitmen onayı görüyor');
    dogrula(ev.bugunIzinli.some((z) => z.ad === AD && z.tur === 'gec'), 'bugün izinli listesinde');

    // 5) arayüz — eğitmen: ana ekran şeridi, unutulan çıkış sorusu, Saatlerim
    r = await yon('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', kullaniciId: egId, tarih: dun, giris: '10:00' }) }); esit(r.s, 200, 'dün çıkışsız kayıt (yönetici)');
    const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 860 });
    try {
      await ctx.addInitScript((t) => { try { localStorage.setItem('dag_oturum', t); } catch (e) {} }, egTok);
      await uygulamaAc(p);
      // gerçek yol: Platform Seçin › Eğitmen (hatırlanan oturum) → EĞİTMEN PANELİ, şerit en üstte
      await p.evaluate(() => girisPlatformAc('egitmen'));
      await p.waitForSelector('#egt-ozet-ust .meg-dag-serit', { timeout: 15000 });
      // dünkü çıkışsız kayıt → "Çıkışı unuttun mu?" penceresi
      await p.waitForFunction(() => /Çıkışı unuttun/.test((document.getElementById('onay-mesaj') || {}).innerText || ''), null, { timeout: 15000 });
      await p.screenshot({ path: O + 'unutulan.png' });
      await p.fill('#meg-u-cikis', '12:15'); await p.click('#onay-evet-btn'); await p.waitForTimeout(1200);
      ev = (await ham('/egitmen-saat?ay=' + dun.slice(0, 7), {}, egTok)).d;
      esit((ev.kayitlar.find((x) => x.tarih === dun && x.giris === '10:00') || {}).cikis, '12:15', 'unutulan çıkış kaydedildi');
      dogrula(/Giriş yap|Salondasın/.test(await p.locator('#egt-ozet-ust .deg-s-ana').innerText()), 'panel şeridinde Giriş yap');
      await p.screenshot({ path: O + 'panel.png' });
      // antrenör ana ekranı
      await p.evaluate(() => { document.getElementById('giris-ekrani').style.display = 'none'; anaMenuAc(); });
      await p.waitForFunction(() => typeof kocAnaCiz === 'function' && document.getElementById('koc-ana'), null, { timeout: 20000 });
      await p.evaluate(() => kocAnaCiz(document.getElementById('icerik-ana')));
      await p.waitForSelector('#koc-ana .meg-dag-serit', { timeout: 15000 });
      dogrula((await p.locator('#koc-ana .ym-kart[onclick^="yoneticiPaneliAc"] small').innerText()) === 'yalnız yönetici', 'eğitmene aidat sayısı gösterilmez');
      await p.screenshot({ path: O + 'ana.png' });
      await p.locator('#koc-ana .deg-s-ik2').click(); await p.waitForSelector('#deg-ekran .meg-sat', { timeout: 15000 });
      dogrula(await p.locator('#deg-ekran .meg-sat').count() >= 2, 'Saatlerim listesi');
      dogrula((await p.locator('#deg-ekran').innerText()).includes('Geç gelecek'), 'izin listesi');
      await p.screenshot({ path: O + 'saatlerim.png', fullPage: true });
      await p.locator('#deg-ekran button:has-text("İzin bildir")').click(); await p.waitForSelector('#meg-i-bas');
      await p.screenshot({ path: O + 'izin.png' });
      await p.click('button[onclick="onayKapat()"]').catch(() => {});
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma yok');
      await p.screenshot({ path: O + 'tel.png' });
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }

    // 6) giriş ekranında "Kendini kaydet"
    const s2 = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
    try {
      await s2.p.goto(B + '/app.html'); await s2.p.waitForFunction(() => typeof degKayitGonder === 'function' && typeof girisPlatformAc === 'function', null, { timeout: 30000 });
      const kulup = s2.p.locator('button:has-text("DAĞ Okçuluk")'); if (await kulup.isVisible().catch(() => false)) { await kulup.click(); await s2.p.waitForTimeout(300); }
      await s2.p.evaluate(() => girisPlatformAc('egitmen')); await s2.p.waitForSelector('.deg-kayit-btn', { timeout: 15000 });
      await s2.p.locator('.deg-kayit-btn').click(); await s2.p.waitForSelector('#deg-k-ad');
      dogrula(await s2.p.locator('#deg-k-tel').count() === 1, 'kayıt formu');
      await s2.p.screenshot({ path: O + 'kayit.png' });
      esit(s2.hatalar.length, 0, 'sayfa hatası (giriş): ' + s2.hatalar.join(' | '));
    } finally { await s2.ctx.close(); }

    // 7) yönetici: VELİ & KULÜP › ⏱ Eğitmen Saatleri
    await ham('/egitmen-izin', { method: 'POST', body: JSON.stringify({ tur: 'izin', bas: bugun, neden: 'E2E aile' }) }, egTok);
    const s3 = await sayfaAc({ genislik: 1280, yukseklik: 900 });
    try {
      await uygulamaAc(s3.p); await yoneticiAc(s3.p, 'egitmensaat');
      // v573: tek Eğitmenler ekranı (eski 'egitmensaat' adı da buraya gelir): eğitmen kartları + ONAY BEKLİYOR + Ayı onayla
      await s3.p.waitForSelector('#yonetici-liste .dgy-kart', { timeout: 15000 });
      dogrula((await s3.p.locator('#yonetici-liste .dgy-kartlar').innerText()).includes(AD), 'Eğitmenler ekranında eğitmen kartı');
      dogrula((await s3.p.locator('#yonetici-liste').innerText()).includes('ONAY BEKLİYOR'), 'bekleyen izin kutusu');
      esit(await s3.p.evaluate(() => yoneticiSekmeAktif), 'egitmenler', 'eski egitmensaat → egitmenler');
      dogrula(await s3.p.locator('#yonetici-liste button:has-text("Ayı onayla")').count() >= 1, 'Ayı onayla düğmesi');
      await s3.p.screenshot({ path: O + 'yonetici.png', fullPage: true });
      esit(s3.hatalar.length, 0, 'sayfa hatası (yönetici): ' + s3.hatalar.join(' | '));
    } finally { await s3.ctx.close(); }
    log('Dağ eğitmen: başvuru → onay → giriş · mali 401/403, ücret korunur · ay onayı kilidi · izin onayı · arayüz (şerit, unutulan çıkış, Saatlerim, kayıt, yönetici)');
  } finally {
    if (egId) {
      const t = (await yon('/egitmen-saat?ay=' + ay)).d; const t2 = dun.slice(0, 7) !== ay ? (await yon('/egitmen-saat?ay=' + dun.slice(0, 7))).d : { kayitlar: [] };
      for (const x of (t.kayitlar || []).concat(t2.kayitlar || []).filter((x) => x.kullanici_id === egId)) await yon('/egitmen-saat/' + x.id, { method: 'DELETE' }).catch(() => {});
      for (const z of (t.izinler || []).filter((z) => z.kullanici_id === egId)) await yon('/egitmen-izin/' + z.id, { method: 'DELETE' }).catch(() => {});
      await yon('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay, kullaniciId: egId, onay: false }) }).catch(() => {});
      await yon('/giris/yonetim/kullanici/' + egId, { method: 'PUT', body: JSON.stringify({ aktif: false }) }).catch(() => {});
    }
    if (perId) await yon('/personnel/' + encodeURIComponent(perId), { method: 'DELETE' }).catch(() => {});
  }
}
