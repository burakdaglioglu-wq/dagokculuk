// 🎯 Yerler ve fiyat (v658, kullanıcı: "bunu da yönetici aidat kısmına ekleyelim, biz görelim, iki taraf için de"). DAĞ: Para › Yerler,
// Milo: Aidat › Yerler ve fiyat. GERÇEK tıklamayla: kişi sınırı yaz → boş yer, fiyat değiştir → 3/6 ay, kişiyi düzelt → yeni ücret.
// Bir derste iki gün varsa iki ayrı yer sayılır. Eğitmen ve oturumsuz okuyamaz. Test dersi, sporcusu ve plan kaydı sonunda silinir.
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, api, miloApi, miloOturumAl, yataydaTasmaYok, benzersiz, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const im = benzersiz('E2E'), cekim = process.env.E2E_EKRAN, bugun = new Date().toISOString().slice(0, 10);
  const cek = async (p, n) => { if (cekim) await p.screenshot({ path: cekim + '-' + n + '.png', fullPage: true }); };
  // yetki
  for (const y of ['/api/ucret-plani', '/api/meta/ucret_plani', '/api/milo/ucret-plani', '/api/milo/meta/ucret_plani']) esit((await api(y, {}, true)).s, 401, y + ' oturumsuz');
  if (process.env.DAGSK_TEST_EGITMEN_TOKEN) { const r = await fetch(B + '/api/ucret-plani', { headers: { 'X-Dagsk-Oturum': process.env.DAGSK_TEST_EGITMEN_TOKEN } }); dogrula(r.status === 401 || r.status === 403, 'eğitmen planı okudu ' + r.status); }
  esit((await api('/api/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: { 'f:1': { yeni: -5 } } }) })).s, 400, 'eksi fiyat kabul edildi');
  const eskiD = (await api('/api/ucret-plani')).d.plan, eskiM = (await miloApi('/ucret-plani')).d.plan;
  dogrula(eskiD['f:1'] && eskiM.ayar.ind3 >= 0, 'plan gelmedi');
  const planYaz = (f, k) => f(f === api ? '/api/ucret-plani' : '/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: k }) });
  const M = 'ZZ ' + im, G = 'E2E Grup ' + im; let mslot = null, t0 = 0, sure = 0;
  const sinirler = (await api('/api/antrenman-programi')).d.slots.map((s) => [s.id, s.kapasite]);
  try {
    { const t = Date.now(); await planYaz(api, { 'f:1': { yeni: 0, eski: 0, t }, 'f:2': { yeni: 0, eski: 0, t } }); await planYaz(miloApi, { ayar: { ...eskiM.ayar, sinir: 25, t }, 'f:1': { yeni: 110, eski: 100, t }, 'f:2': { yeni: 9000, eski: 8000, t }, 'f:3': { yeni: 9900, eski: 9000, t } }); }
    // ---- DAĞ
    const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
    try {
      await uygulamaAc(p); await p.evaluate(() => { _aidatKilitAcikMi = true; _aidatSon = Date.now(); }); await yoneticiAc(p, 'aidat');
      await p.locator('#pr-sek button', { hasText: 'Yerler' }).click(); await p.waitForSelector('#up-kok .up-d', { timeout: 20000 }); await cek(p, 'dag-yer-390');
      dogrula(await yataydaTasmaYok(p), 'DAĞ yerler taşma');
      const ilk = p.locator('#up-kok [data-sinir]').first(), id = +(await ilk.getAttribute('data-sinir'));
      await ilk.fill('23'); await ilk.press('Enter'); await p.waitForFunction((i) => UP.ders.find((x) => x.id === i).kapasite === 23, id);
      esit((await api('/api/antrenman-programi')).d.slots.find((s) => s.id === id).kapasite, 23, 'sınır sunucuya yazılmadı');
      dogrula(/\/23 · \d+ boş/.test(await p.locator('#up-kok .up-d').first().innerText()), 'boş yer hesaplanmadı');
      await p.locator('#up-kok [data-s="fiyat"]').click(); const f = p.locator('#up-kok [data-plan="f:1"][data-alan="yeni"]'); await f.fill('5.100'); await f.press('Enter');
      await p.waitForFunction(() => UP.plan['f:1'].yeni === 5100); esit((await api('/api/ucret-plani')).d.plan['f:1'].yeni, 5100, 'fiyat sunucuda'); await cek(p, 'dag-fiyat-390'); dogrula(await yataydaTasmaYok(p), 'DAĞ fiyat taşma');
      await p.locator('#up-kok .up-sek [data-s="kim"]').click(); await p.waitForSelector('#up-kl'); dogrula(await p.locator('#up-kok .up-uy .up-b').count() === 1, 'fiyat eksik uyarısı');
      { // DAĞ: onay ayından önceki borç eski tutardan, sonrası yeni tutardan; ana ekrandaki hatırlatma
        const r = await p.evaluate(() => { let A = aidatPanelAdaptor(), k = A.kisiler()[0], es = _ucretPlan, bu = bugunISO().slice(0, 7), e = A.aylik(k, '2027-01'); _ucretPlan = { ['k:' + k.ad]: { onay: 7700, onayAy: '2027-02' } }; let x = [A.aylik(k, '2027-01') === e, A.aylik(k, '2027-02'), A.aylik(k, '2027-06')].join(); _ucretPlan = es; return x; }); esit(r, 'true,7700,7700', 'DAĞ onay ayı'); } await cek(p, 'dag-kim-390'); dogrula(await yataydaTasmaYok(p), 'DAĞ kim taşma');
      esit(await p.evaluate(() => [upSigan([3, 1], 2), upSigan([7, 3, 6], 2), upSigan([7, 3, 6], 3), upSigan([4], 2)].join()), '1,8,3,0', 'sığan hesabı');
      for (const [w, h] of [[820, 1180], [1366, 860]]) { await p.setViewportSize({ width: w, height: h }); for (const s of ['yer', 'fiyat', 'kim']) { await p.locator(`#up-kok .up-sek [data-s="${s}"]`).click(); dogrula(await yataydaTasmaYok(p), w + ' ' + s + ' taşma'); await cek(p, 'dag-' + s + '-' + w); } }
      esit(hatalar.length, 0, 'DAĞ sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
    // ---- Milo: haftada 2 günlü grup, 4 kişilik, 1 çocuk yazılı → 2 ders × 4 yer, 3 yeni çocuk
    await miloApi('/members', { method: 'POST', body: JSON.stringify({ grup: G, ad: M }) });
    await miloApi('/attendance/auto', { method: 'POST', body: JSON.stringify({ tarih: bugun, ad: M, grup: G, saat: '10:00', elle: true, geldi: true }) });
    await miloApi('/dues/' + encodeURIComponent(M) + '/' + bugun.slice(0, 7), { method: 'PUT', body: JSON.stringify({ odendi: true, tutar: 4000, tarih: bugun, odemeTarihi: bugun }) });
    const y = await miloApi('/antrenman-programi', { method: 'POST', body: JSON.stringify({ grup: G, gunler: [2, 4], baslangicSaat: '10:00', bitisSaat: '10:45', kapasite: 4 }) });
    mslot = (await miloApi('/antrenman-programi')).d.slots.find((s) => s.grup === G); dogrula(mslot, 'Milo dersi açılmadı ' + JSON.stringify(y));
    await miloApi('/antrenman-programi/' + mslot.id + '/katilimci', { method: 'POST', body: JSON.stringify({ grup: G, ad: M }) });
    const tok = await miloOturumAl(), m = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 }), q = m.p;
    try {
      await m.ctx.addInitScript((t) => { try { localStorage.setItem('milo_oturum', t); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      t0 = Date.now(); for (let i = 0; i < 4; i++) { try { await q.goto(B + '/milo/', { timeout: 15000 }); break; } catch (e) { if (i === 3) throw e; } } sure = Date.now() - t0; // DAĞ bölümünün arka plan gönderimi yerel sunucuyu meşgul edebiliyor
      await q.waitForFunction(() => typeof miloUygulamayaGir === 'function' && typeof upCiz === 'function', null, { timeout: 30000 });
      await q.evaluate(() => miloAntrenorGirisAc()); await q.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await q.waitForTimeout(800); await q.evaluate(() => { miloAidatAcik = true; miloSekme('aidat'); });
      await q.locator('#milo-icerik button', { hasText: 'Yerler ve fiyat' }).click(); await q.waitForSelector('#up-kok .up-d', { timeout: 20000 }); await cek(q, 'milo-yer-390'); dogrula(await yataydaTasmaYok(q), 'Milo yerler taşma');
      const g = await q.evaluate((ad) => { let x = upGruplar(upDersler()).find((v) => v.ad === ad); return x && [x.d.length, x.dolu, x.top, x.s2, x.s3].join(); }, G); esit(g, '2,2,8,3,0', 'iki günlü grup');
      await q.locator('#up-kok [data-s="kim"]').click(); await q.fill('#up-ara', M.toLowerCase()); esit(await q.locator('#up-kl .up-p').count(), 1, 'isim arama');
      const bek = await q.evaluate(() => Math.min(UP.plan['f:2'].eski, upR(4000 * (1 + UP.plan.ayar.sinir / 100), 100)).toLocaleString('tr-TR')); dogrula((await q.innerText('#up-kl .up-pt')).includes(bek), 'yeni ücret ' + bek);
      // ✅ v668 onay: tek kişi → geri al → tümü (önce sorar) → tümünü geri al. Beklenen aidat onay ayından başlar, aidat kaydı değişmez.
      esit((await miloApi('/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: { ['k:' + M]: { onay: 5000, onayAy: '2027-13' } } }) })).s, 400, 'bozuk onay ayı');
      dogrula(await q.locator('#up-onay ol li').count() === 3 && await q.locator('#up-onay .dag-yeni').count() === 1, 'onay anlatımı');
      const ayl = () => q.evaluate((ad) => { let A = miloAidatPanelAdaptor(), k = A.kisiler().find((x) => x.ad === ad), z = (UP.plan['k:' + ad] || {}).onayAy || '2027-02'; return [A.aylik(k, bugunISO().slice(0, 7)), A.aylik(k, upAyEkle(z, -1)), A.aylik(k, z), A.aylik(k, upAyEkle(z, 5))].join(); }, M);
      const yeniU = await q.evaluate((ad) => upKisiler().find((x) => x.k.ad === ad).yeni, M), eskiler = '4000,4000,4000,4000', yeniler = '4000,4000,' + yeniU + ',' + yeniU;
      dogrula(yeniU > 4000 && yeniU % 100 === 0, 'yuvarlak yeni ücret ' + yeniU); esit(await ayl(), eskiler, 'onaysız beklenen');
      dogrula(await q.evaluate(() => upBekleyen(miloUcretAdaptor(), UP.plan)) >= 1 && await q.evaluate(() => miloUcretDikkat().length) === 1, 'yönetici hatırlatması');
      await q.locator('#up-kl [data-up="onayla"]').click(); await q.waitForSelector('#up-kl .up-ok:not(.bos)'); await cek(q, 'milo-onay-390'); esit(await ayl(), yeniler, 'tek onay');
      const o1 = (await miloApi('/ucret-plani')).d.plan['k:' + M]; dogrula(o1.onay === yeniU && o1.onayAy === '2027-03', 'yeni başlayan martta: ' + JSON.stringify(o1));
      await q.locator('#up-kl .up-ps').click(); await q.locator('#up-kl [data-up="geri"]').click(); await q.waitForSelector('#up-kl [data-up="onayla"]'); esit(await ayl(), eskiler, 'geri alındı'); await q.locator('#up-kl .up-ps').click();
      await q.locator('#up-onay [data-up="sorhep"]').click(); await q.waitForSelector('#up-onay .up-sor'); await cek(q, 'milo-sor-390'); dogrula((await miloApi('/ucret-plani')).d.plan['k:' + M].onay == null, 'sormadan onayladı');
      await q.locator('#up-onay [data-up="hepsi"]').click(); await q.waitForFunction(() => upBekleyen(miloUcretAdaptor(), UP.plan) === 0); esit(await ayl(), yeniler, 'toplu onay'); dogrula(await q.locator('#up-onay [data-up="sorhep"]').count() === 0, 'bekleyen kalmadı');
      await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(M) + '/rename', { method: 'POST', body: JSON.stringify({ yeniAd: M + ' Y' }) }); { const pl = (await miloApi('/ucret-plani')).d.plan; dogrula(pl['k:' + M + ' Y'].onay === yeniU && !pl['k:' + M], 'isim değişince onay taşınmadı'); }
      await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(M + ' Y') + '/rename', { method: 'POST', body: JSON.stringify({ yeniAd: M }) });
      await q.locator('#up-onay [data-up="sorgeri"]').click(); await q.locator('#up-onay [data-up="gerihep"]').click(); await q.waitForSelector('#up-kl [data-up="onayla"]'); esit(await ayl(), eskiler, 'toplu geri alma');
      dogrula(await yataydaTasmaYok(q), 'Milo onay taşma');
      await q.locator('#up-kl .up-ps').click(); await q.locator('#up-kl [data-up="gun"]', { hasText: '4 ders' }).click(); await q.waitForFunction((a) => (UP.plan['k:' + a] || {}).gun === 1, M);
      await q.fill('#up-kl [data-simdi]', '2.000'); await q.press('#up-kl [data-simdi]', 'Enter'); await q.waitForFunction((a) => UP.plan['k:' + a].simdi === 2000, M); await cek(q, 'milo-kim-390');
      const s = (await miloApi('/ucret-plani')).d.plan['k:' + M]; dogrula(s.gun === 1 && s.simdi === 2000, 'kişi kaydı sunucuda');
      // ✍️ v678: elle yazılan yeni tutar; Enter'a basmadan doğrudan Onayla → yazılan tutar onaylanır
      esit((await miloApi('/ucret-plani', { method: 'PUT', body: JSON.stringify({ kayitlar: { ['k:' + M]: { elle: -5 } } }) })).s, 400, 'eksi elle tutar');
      const kay = async () => (await miloApi('/ucret-plani')).d.plan['k:' + M], onayBekle = (n) => q.waitForFunction(([a, n]) => UP.plan['k:' + a].onay === n && !UP.mesgul, [M, n]);
      await q.fill('#up-kl [data-elle="yeni"]', '4.600'); esit(await q.inputValue('#up-kl [data-elle="fark"]'), '+2.600', 'fark anında');
      await q.locator('#up-kl [data-up="onayla"]').click(); await onayBekle(4600); { const k = await kay(); dogrula(k.elle === 4600 && k.onay === 4600 && k.simdi === 2000, 'elle tutar onayı ' + JSON.stringify(k)); } await cek(q, 'milo-elle-390'); dogrula(await yataydaTasmaYok(q), 'elle taşma');
      await q.fill('#up-kl [data-elle="fark"]', '1.500'); await q.press('#up-kl [data-elle="fark"]', 'Enter'); await q.waitForFunction((a) => UP.plan['k:' + a].elle === 3500, M); esit((await kay()).onay, 4600, 'onaysız değişti');
      await q.locator('#up-kl [data-up="onayla"]').click(); await onayBekle(3500);
      await q.fill('#up-kl [data-elle="yeni"]', '1.800'); await q.locator('#up-kl [data-up="onayla"]').click(); await onayBekle(1800);
      await q.route('**/ucret-plani', (r) => r.request().method() === 'PUT' ? r.abort() : r.continue()); await q.fill('#up-kl [data-elle="yeni"]', '5.000'); await q.locator('#up-kl [data-up="onayla"]').click({ noWaitAfter: true }); await q.waitForTimeout(600); await q.unroute('**/ucret-plani'); esit((await kay()).onay, 1800, 'kaydedilemeyen tutar onaylandı');
      await q.locator('#up-kl [data-up="elsil"]').click(); await q.waitForFunction((a) => UP.plan['k:' + a].elle === null, M); dogrula(await q.evaluate((a) => { let x = upKisiler().find((v) => v.k.ad === a); return !x.elle && x.yeni === x.hesap; }, M), 'otomatik hesaba dönmedi');
      esit((await miloApi('/dues')).d.dues.find((d) => d.ad === M).tutar, 4000, 'aidat kaydı değişmemeli');
      await q.setViewportSize({ width: 1366, height: 860 }); for (const x of ['yer', 'fiyat', 'kim']) { await q.locator(`#up-kok [data-s="${x}"]`).click(); dogrula(await yataydaTasmaYok(q), 'Milo ' + x); await cek(q, 'milo-' + x + '-1366'); }
      esit(m.hatalar.length, 0, 'Milo sayfa hatası: ' + m.hatalar.join(' | '));
    } finally { await m.ctx.close(); }
    log('Milo açılış ' + sure + ' ms (DAĞ bölümünden hemen sonra yerel sunucu meşgul olabilir)'); log('DAĞ + Milo: sınır, fiyat, kişi düzeltme, iki günlü grup, yetki, 390/820/1366');
  } finally {
    for (const [id, k] of sinirler) await api('/api/antrenman-programi/' + id, { method: 'PUT', body: JSON.stringify({ kapasite: k }) }).catch(() => {});
    const t = Date.now() + 5, geri = (e) => Object.fromEntries(['ayar', 'f:1', 'f:2', 'f:3'].map((k) => [k, { ...e[k], t }])); await planYaz(api, geri(eskiD)).catch(() => {}); await planYaz(miloApi, geri(eskiM)).catch(() => {});
    if (mslot) await miloApi('/antrenman-programi/' + mslot.id, { method: 'DELETE' }).catch(() => {});
    await miloApi('/attendance/auto', { method: 'DELETE', body: JSON.stringify({ tarih: bugun, ad: M }) }).catch(() => {});
    await miloApi('/dues/' + encodeURIComponent(M) + '/' + bugun.slice(0, 7), { method: 'PUT', body: JSON.stringify({ odendi: false, tutar: null }) }).catch(() => {});
    await miloApi('/members/' + encodeURIComponent(G) + '/' + encodeURIComponent(M), { method: 'DELETE' }).catch(() => {});
  }
}
