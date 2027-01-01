// Milo · 🧑‍🏫 Eğitmen girişi (v546, 2026-12-11). Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin,
// yoklama alsın (ortak), yeni sporcu girip düzeltebilsin, ders saatlerini görüp düzeltebilsin; göremeyecekleri mali işler olsun."
// Akış: oturumsuz başvuru → yönetici onayı (personel kaydı açılır) → eğitmen PIN'le girer → aidat/ücret/paket ödemesi kapalı
// (okuma boş, yazma 403) · sporcu ekleyip silebilir · yoklama "giren" adıyla · ⏱ giriş/çıkış, elle ekle/düzelt, başkasınınkine
// dokunamaz · arayüz: aidat sekmesi yok, üstte ⏱ düğmesi, Saatlerim sekmesi, giriş ekranında "Kendini kaydet". Sonunda temizlenir.
import { miloApi, miloOturumAl, esit, dogrula, benzersiz, sayfaAc, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const AD = benzersiz('E2E Egitmen '), PIN = '482917', O = 'tests/e2e/_cikti/216-';
  const ham = async (yol, opt = {}, tok = null) => { const r = await fetch(B + '/api/milo' + yol, { ...opt, headers: { 'content-type': 'application/json', ...(tok ? { 'X-Dagsk-Oturum': tok } : {}) } }); let d = null; try { d = await r.json(); } catch (e) {} return { s: r.status, d }; };
  let egId = null, egTok = null, uye = null, saatIdler = [], perId = null;
  const bugun = new Date(Date.now() + 3 * 3600e3).toISOString().slice(0, 10);
  try {
    // 1) başvuru (oturumsuz) + tekrar engeli
    let r = await ham('/egitmen-kayit', { method: 'POST', body: JSON.stringify({ ad: AD, telefon: '0532 111 22 33', pin: PIN }) });
    esit(r.s, 200, 'başvuru: ' + JSON.stringify(r.d));
    r = await ham('/egitmen-kayit', { method: 'POST', body: JSON.stringify({ ad: AD, telefon: '0532 111 22 33', pin: PIN }) });
    esit(r.s, 400, 'aynı adla ikinci başvuru reddedilir');
    let durum = await ham('/giris/durum');
    dogrula(!(durum.d.kullanicilar || []).some((k) => k.ad === AD), 'onaysız başvuru giriş listesinde yok');

    // 2) yönetici onayı
    const tok = await miloOturumAl();
    r = await miloApi('/egitmen-basvurular'); const bv = (r.d.basvurular || []).find((b) => b.ad === AD);
    dogrula(bv, 'yönetici başvuruyu görüyor'); egId = bv.id;
    r = await miloApi('/egitmen-basvurular/' + egId, { method: 'POST', body: JSON.stringify({ onay: true }) }); esit(r.s, 200, 'onay');
    const per = (await miloApi('/personnel')).d.personnel.find((p) => p.ad === AD); dogrula(per, 'onayda personel kaydı açıldı'); perId = per.id;

    // 3) eğitmen PIN'le girer
    durum = await ham('/giris/durum'); dogrula((durum.d.kullanicilar || []).some((k) => k.id === egId), 'onaylı eğitmen giriş listesinde');
    r = await ham('/giris/giris', { method: 'POST', body: JSON.stringify({ kullaniciId: egId, pin: PIN, hatirla: true }) });
    egTok = r.d && r.d.token; dogrula(egTok && r.d.rol === 'egitmen', 'eğitmen girişi: ' + JSON.stringify(r.d && r.d.rol));

    // 4) mali işler kapalı
    esit(JSON.stringify((await ham('/dues', {}, egTok)).d), '{"dues":[]}', 'aidat okuması boş');
    esit((await ham('/dues/x/2026-12', { method: 'PUT', body: JSON.stringify({ odendi: true, tutar: 1 }) }, egTok)).s, 403, 'aidat yazma 403');
    const egPer = (await ham('/personnel', {}, egTok)).d.personnel; dogrula(egPer.length && egPer.every((p) => p.ucret == null), 'personel listesi ücretsiz');
    esit((await ham('/personnel', { method: 'POST', body: JSON.stringify({ id: 'p_x', ad: 'x', ucret: '1' }) }, egTok)).s, 403, 'personel yazma 403');
    for (const y of ['/isletme', '/gider', '/gelir']) { const o = (await ham(y, {}, egTok)).s; dogrula(o === 401 || o === 403, y + ' okuma ' + o); }
    esit((await ham('/meta/aidat_ayar', {}, egTok)).d.value, null, 'aidat tutarı gizli');
    esit((await ham('/meta/paket_odeme', { method: 'PUT', body: JSON.stringify({ value: '{}' }) }, egTok)).s, 403, 'paket ödemesi yazma 403');
    dogrula((await miloApi('/dues')).s === 200, 'yönetici aidatı okumaya devam ediyor');

    // 5) sporcu ekler / yoklama alır (giren adıyla)
    uye = { grup: benzersiz('E2E EgGrup '), ad: benzersiz('E2E EgSporcu ') };
    r = await ham('/members', { method: 'POST', body: JSON.stringify({ grup: uye.grup, ad: uye.ad, dogumTarihi: '2020-01-01' }) }, egTok); esit(r.s, 200, 'eğitmen sporcu ekledi');
    r = await ham('/members/' + encodeURIComponent(uye.grup) + '/' + encodeURIComponent(uye.ad), { method: 'PATCH', body: JSON.stringify({ antrenmanNotu: 'düzeltildi' }) }, egTok); esit(r.s, 200, 'eğitmen sporcuyu düzeltti');
    r = await ham('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: bugun, ad: uye.ad, grup: uye.grup, saat: '10:00', elle: true, geldi: true }) }, egTok); esit(r.s, 200, 'eğitmen yoklama aldı');
    const att = (await miloApi('/attendance/auto?tarih=' + bugun)).d.attendance.find((a) => a.ad === uye.ad);
    esit(att && att.giren, AD, 'yoklamada "giren" eğitmenin adı');

    // 6) ⏱ saatler
    r = await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'giris' }) }, egTok); esit(r.s, 200, 'giriş');
    r = await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'giris' }) }, egTok); esit(r.s, 400, 'ikinci giriş engellenir');
    r = await ham('/egitmen-saat', {}, egTok);
    dogrula(r.d.acik.length === 1 && r.d.salonda.some((s) => s.ad === AD), 'açık kayıt + şu an salonda');
    esit(r.d.egitmenler.length, 0, 'eğitmen diğer hesap listesini almaz');
    r = await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'cikis' }) }, egTok); esit(r.s, 200, 'çıkış');
    r = await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', tarih: bugun, giris: '12:00', cikis: '11:00' }) }, egTok); esit(r.s, 400, 'çıkış girişten önce olamaz');
    r = await ham('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', tarih: bugun, giris: '08:00', cikis: '09:30', not: 'telafi' }) }, egTok); esit(r.s, 200, 'elle ekleme');
    let ben = (await ham('/egitmen-saat', {}, egTok)).d.kayitlar; saatIdler = ben.map((x) => x.id);
    esit(ben.length, 2, 'eğitmen yalnız kendi 2 kaydını görür');
    const elleId = ben.find((x) => x.giris === '08:00').id;
    r = await ham('/egitmen-saat/' + elleId, { method: 'PUT', body: JSON.stringify({ tarih: bugun, giris: '08:15', cikis: '09:30' }) }, egTok); esit(r.s, 200, 'kendi kaydını düzeltir');
    // yöneticinin kendi kaydına dokunamaz
    r = await miloApi('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', tarih: bugun, giris: '07:00', cikis: '07:30' }) }); esit(r.s, 200, 'yönetici elle kayıt');
    const yonTum = (await miloApi('/egitmen-saat')).d; const yonKayit = yonTum.kayitlar.find((x) => x.giris === '07:00' && x.kullanici_id !== egId); saatIdler.push(yonKayit.id);
    dogrula(yonTum.kayitlar.some((x) => x.kullanici_id === egId), 'yönetici eğitmenin saatlerini görür');
    esit((await ham('/egitmen-saat/' + yonKayit.id, { method: 'PUT', body: JSON.stringify({ tarih: bugun, giris: '07:00', cikis: '08:00' }) }, egTok)).s, 403, 'başkasının kaydı 403');
    esit((await ham('/egitmen-saat/' + yonKayit.id, { method: 'DELETE' }, egTok)).s, 403, 'başkasının kaydını silemez');
    const pa = (await miloApi('/attendance/personnel?tarih=' + bugun)).d.attendance.find((x) => x.personel_id === perId);
    dogrula(pa && pa.geldi, 'girişte personel yoklaması işaretlendi');

    // 7) arayüz (eğitmen)
    const { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 860 });
    try {
      await ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, egTok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof megCiz === 'function', null, { timeout: 30000 });
      await p.evaluate(async () => { miloOturum = (await (await fetch('/api/milo/giris/ben', { headers: { 'X-Dagsk-Oturum': miloOturumToken } })).json()); miloUygulamayaGir(); }); await p.waitForTimeout(1500);
      esit(await p.evaluate(() => document.querySelectorAll('#milo-yan [onclick*="aidat"], #yon-bottom-nav [onclick*="aidat"], #yon-bottom-nav .ekle, #milo-icerik .pcb, #milo-icerik .kilit').length), 0, 'eğitmende Para yok');
      await p.waitForTimeout(1500);
      const genel = await p.evaluate(() => document.getElementById('milo-app').innerText);
      dogrula(!/₺/.test(genel), 'eğitmenin Genel Bakış ekranında para tutarı yok');
      await p.screenshot({ path: O + 'genel.png' });
      await p.evaluate(() => miloSekme('aidat')); await p.waitForTimeout(300);
      esit(await p.evaluate(() => miloAktifSekme), 'genel', 'aidata gitmek genel bakışa döner');
      { const m = await p.evaluate(() => miloBolumler().flatMap((x) => x[2]).map((x) => x[0]).join()); dogrula(!/aidat|egitmenler|__sirket/.test(m) && /saatler/.test(m), 'Menü: Para, Eğitmenler, Şirket yok; Saatlerim var: ' + m); }
      dogrula(/Giriş yap|İçeride/.test(await p.locator('#meg-saat-btn').innerText()), 'üstte ⏱ düğmesi');
      await p.evaluate(() => miloSekme('saatler')); await p.waitForSelector('.meg-sat', { timeout: 15000 });
      dogrula(await p.locator('.meg-sat').count() >= 2, 'Saatlerim listesi');
      await p.screenshot({ path: O + 'saatlerim.png', fullPage: true });
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400);
      dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma yok');
      await p.screenshot({ path: O + 'tel.png', fullPage: true });
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }

    // 8) arayüz: giriş ekranında "Kendini kaydet"
    const s2 = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
    try {
      await s2.p.goto(B + '/milo/'); await s2.p.waitForFunction(() => typeof miloAntrenorGirisAc === 'function' && typeof megKayitGonder === 'function', null, { timeout: 30000 });
      await s2.p.evaluate(() => { try { localStorage.removeItem('milo_oturum'); } catch (e) {} miloOturumToken = null; miloOturum = null; return miloAntrenorGirisAc(); }); await s2.p.waitForSelector('.meg-kayit-btn', { timeout: 15000 });
      await s2.p.locator('.meg-kayit-btn').click(); await s2.p.waitForSelector('#meg-k-ad');
      await s2.p.screenshot({ path: O + 'kayit.png' });
      dogrula(await s2.p.locator('#meg-k-tel').count() === 1, 'kayıt formu (ad, telefon, PIN)');
    } finally { await s2.ctx.close(); }

    // yönetici ekranı: Eğitmen Saatleri
    const s3 = await sayfaAc({ girisli: false, genislik: 1280, yukseklik: 860 });
    try {
      await s3.ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await s3.p.goto(B + '/milo/'); await s3.p.waitForFunction(() => typeof megCiz === 'function', null, { timeout: 30000 });
      await s3.p.evaluate(async () => { miloOturum = (await (await fetch('/api/milo/giris/ben', { headers: { 'X-Dagsk-Oturum': miloOturumToken } })).json()); miloUygulamayaGir(); miloSekme('saatler'); });
      await s3.p.waitForSelector('.dgy-kart', { timeout: 15000 }); await s3.p.evaluate(() => document.querySelectorAll('.dgy-kat').forEach((x) => { x.open = true; })); esit(await s3.p.evaluate(() => miloAktifSekme), 'egitmenler', 'yöneticide saatler = Eğitmenler');
      dogrula((await s3.p.locator('.meg-tablo').textContent()).includes(AD), 'yönetici tablosunda eğitmen toplamı');
      await s3.p.screenshot({ path: O + 'yonetici.png', fullPage: true });
    } finally { await s3.ctx.close(); }
    log('Eğitmen: başvuru → onay → giriş · mali kapalı · sporcu + yoklama (giren) · ⏱ giriş/çıkış/elle/düzelt · başkasına 403 · arayüz');
  } finally {
    for (const id of saatIdler) await miloApi('/egitmen-saat/' + id, { method: 'DELETE' }).catch(() => {});
    if (uye) { await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: bugun, ad: uye.ad }) }).catch(() => {}); await miloApi('/members/' + encodeURIComponent(uye.grup) + '/' + encodeURIComponent(uye.ad), { method: 'DELETE' }).catch(() => {}); }
    if (perId) await miloApi('/personnel/' + encodeURIComponent(perId), { method: 'DELETE' }).catch(() => {});
    if (egId) await miloApi('/giris/yonetim/kullanici/' + egId, { method: 'PUT', body: JSON.stringify({ aktif: false }) }).catch(() => {});
  }
}
