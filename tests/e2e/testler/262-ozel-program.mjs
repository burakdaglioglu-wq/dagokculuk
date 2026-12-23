// 🎯 Özel ders programı (v622, 2026-12-23; kullanıcı: "kendi vücut ağırlığıyla, sprint gibi amaca yönelik antrenmanlar… içeriğini geliştirelim").
// Hedef → 6 haftalık program · 13 yaş altında ağırlık yok · ağrı seçilince o bölgenin hareketi çıkar · TV akışı baştan sona, set kaydı özel ders
// defterine · okçuluk kaydına yazılmaz · yarım ders sürer · geri al · 2 temiz ders → basamak önerisi · veli mesajı · bütün figürler hatasız · 390 px.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/262-'; let yedek = null, k = null;
  try {
    await uygulamaAc(p); yedek = await p.evaluate(() => localStorage.getItem('dag_ozel_ders'));
    k = await p.evaluate(async () => {
      loggedInSporcu = null; aktifPlatform = 'egitmen'; tablariPlatformaGoreAyarla(); const ge = document.getElementById('giris-ekrani'); if (ge) ge.style.display = 'none'; sekmeAc('ozelders'); await ozdSenkron();
      window.kyDepoSenkron = () => Promise.resolve(); // test kayıtları sunucuya gitmesin
      const g = Object.keys(turnuvaDB).find((x) => turnuvaDB[x] && typeof turnuvaDB[x] === 'object' && Object.keys(turnuvaDB[x]).some((a) => turnuvaDB[x][a] && turnuvaDB[x][a].seriler && !turnuvaDB[x][a].pasif)), ad = Object.keys(turnuvaDB[g]).find((a) => turnuvaDB[g][a] && turnuvaDB[g][a].seriler && !turnuvaDB[g][a].pasif);
      localStorage.setItem('dag_ozel_ders', '{}'); window.__yas = 10; window.kmSporcuYasi = () => window.__yas; ozdOgrenciEkle(g, ad); return g + '|' + ad;
    });
    await p.waitForTimeout(300);
    // 1) hedef seçimi: sprint + güç hazır seçili, 10 yaşında ağırlık hedefi yok
    esit(await p.locator('.ozp-amac button.aktif').count(), 2, 'sprint + güç seçili gelir'); esit(await p.locator('.ozp-amac button', { hasText: 'ağırlıkla' }).count(), 0, '10 yaşta ağırlık hedefi yok');
    await p.screenshot({ path: O + '1-hedef.png' }); await p.click('text=Programı kur'); await p.waitForTimeout(300);
    const li = await p.locator('.ozp-ders li').allInnerTexts(); esit(li.length, 5, 'A dersi 5 hareket: ' + li.join(' / ')); dogrula(/Kol salınımı/.test(li[0]), 'sprint işi önce: ' + li[0]); await p.locator('.ozp-panel').scrollIntoViewIfNeeded(); await p.screenshot({ path: O + '2-panel.png', fullPage: true });
    // yaş: ağırlık zinciri elle eklense bile 13 altında çıkmaz, 16'da kilosuyla gelir
    const yas = await p.evaluate((k) => { ozpYaz(k, (q) => { q.duzen = { A: ['goblet', 'squat'] }; }); const a = ozpAna(k, ozpPlan(k), 'A').map((x) => x.z); window.__yas = 16; const b = ozpAna(k, ozpPlan(k), 'A').map((x) => x.z + x.kg); window.__yas = 10; ozpYaz(k, (q) => { q.duzen = {}; }); return [a.join(), b.join()]; }, k); esit(yas[0], 'squat', '10 yaşta goblet yok'); esit(yas[1], 'goblet2,squat0', '16 yaşta goblet 2 kg');
    // 2) akış: ağrı
    const seri0 = await p.evaluate((k) => { const [g, a] = ozdAyir(k); const q = turnuvaDB[g][a]; return (q.seriler || []).length + (q.kartGecmisi || []).reduce((n, x) => n + (x.seriler || []).length, 0); }, k);
    dogrula(seri0 > 0, 'karşılaştırılacak okçuluk serisi yok'); // arşiv dahil: uygulama günün ilk açılışında eski kartı arşive taşır
    await p.click('.ozp-basla'); await p.waitForSelector('#ozp-akis h1'); await p.click('#ozp-akis button:has-text("Diz")'); let l = await p.locator('.ozp-liste').innerText(); dogrula(!/Sandalye|Kol salınımı/.test(l) && /şınav/i.test(l), 'diz ağrısında bacak hareketi yok: ' + l); await p.click('#ozp-akis button:has-text("Yok")');
    await p.click('#ozp-akis button:has-text("Yorgunum")'); dogrula(/1 ×/.test(await p.locator('.ozp-liste').innerText()), 'yorgunken 1 set'); await p.click('#ozp-akis button:has-text("Çok iyi")'); await p.screenshot({ path: O + '3-hal.png' });
    await p.click('text=Başlayalım'); await p.waitForTimeout(400); dogrula(/Hafif koşu/.test(await p.locator('#ozp-akis h1').innerText()), 'ısınma'); await p.click('#ozp-akis .ozp-ana'); await p.waitForTimeout(1400); await p.screenshot({ path: O + '4-isinma.png' });
    dogrula(+(await p.locator('#ozp-say').innerText()).replace('1:00', '60') < 60, 'süre akıyor');
    const adim = () => p.evaluate(() => ({ t: _ozp.ad[_ozp.i].t, z: _ozp.ad[_ozp.i].z, set: _ozp.set, faz: _ozp.faz, o: _ozp.ad[_ozp.i].o })), gec = () => p.locator('.ozp-a .ozp-yan').last().click();
    for (let i = 0; i < 9 && (await adim()).t === 'isin'; i++) { await gec(); await p.waitForTimeout(60); }
    // 3) ana bölüm: süreli hareket, set kaydı, dinlenme, geri al, tekrar düzeltme, kapat-devam
    let a = await adim(); esit(a.z, 'kosu', 'ilk ana hareket'); await p.click('text=Süreyi başlat'); await p.waitForTimeout(1200); await p.screenshot({ path: O + '5-sure.png' }); await p.click('text=⏹ Bitir'); await p.click('.ozp-r.temiz'); a = await adim(); esit(a.faz + a.set, 'din2', 'dinlenme, 2. set'); await p.waitForTimeout(500); await p.screenshot({ path: O + '6-dinlen.png' });
    const say = () => p.evaluate((k) => ozdDers(k).kayitlar.length, k); esit(await say(), 1, '1 set kayıtlı'); await p.click('text=↶ Geri al'); esit(await say(), 0, 'geri al'); esit((await adim()).set, 1, '1. sete döndü');
    const setle = async (s) => { for (let i = 0; i < 40; i++) { const x = await adim(); if (x.t !== 'ana') return; if (x.faz === 'din') { await p.keyboard.press(' '); } else { if (x.o === 's' && await p.locator('text=Süreyi başlat').count()) { await p.click('text=Süreyi başlat'); await p.click('text=⏹ Bitir'); } if (x.z === 'squat' && x.set === 1) await p.screenshot({ path: O + '7-squat.png' }); if (x.z === 'sinav' && x.set === 1) { await p.click('[aria-label="Tekrar azalt"]'); await p.screenshot({ path: O + '8-sinav.png' }); } await p.keyboard.press(s); } await p.waitForTimeout(50); } };
    await p.evaluate(() => { _ozp.sureBitti = 0; ozpCiz(); }); await p.click('text=✕ Kapat'); await p.waitForTimeout(200); dogrula(/Derse devam et/.test(await p.locator('.ozp-basla').innerText()), 'yarım ders sürer'); await p.click('.ozp-basla'); esit((await adim()).z, 'kosu', 'kaldığı yer');
    await setle('1'); esit((await adim()).t, 'oyun', 'oyun adımı'); await p.screenshot({ path: O + '9-oyun.png' }); await gec(); esit((await adim()).t, 'sogu', 'soğuma'); for (let i = 0; i < 4 && (await adim()).t === 'sogu'; i++) await gec(); await p.waitForTimeout(300); esit((await adim()).t, 'bitti', 'bitti'); await p.screenshot({ path: O + '10-bitti.png' });
    const d = await p.evaluate((k) => ozdDers(k), k); esit(d.kayitlar.length, 10, '5 hareket × 2 set'); dogrula(d.akis.bitti && d.akis.seans === 'A', 'ders bitti işaretli'); esit(d.kayitlar.find((r) => r.z === 'sinav').tk, 11, 'tekrar 12 → 11'); esit(await p.evaluate((k) => { const [g, a] = ozdAyir(k); const q = turnuvaDB[g][a]; return (q.seriler || []).length + (q.kartGecmisi || []).reduce((n, x) => n + (x.seriler || []).length, 0); }, k), seri0, 'okçuluk kaydına yazılmadı');
    await p.click('#ozp-akis button:has-text("Kapat")'); dogrula(!(await p.locator('#ozp-akis').count()), 'kapandı');
    // 4) basamak: aynı ders dün de temizse öneri; kabul → basamak artar, veli mesajında
    const on = await p.evaluate((k) => { const t = JSON.parse(JSON.stringify(ozdDers(k))); t.tarih = ozdTarihEkle(ozdBugun(), -2); ozdYaz('ders|' + k + '|' + t.tarih, t); ozdCiz(); return [ozpOneriler(k).map((x) => x.z + x.y).sort().join(), ozpSiradakiSeans(k)]; }, k); esit(on[0], 'cikisileri,kosuileri,plankileri,squatileri', 'şınavda eksik tekrar var, önerilmez'); esit(on[1], 'B', 'sıradaki B dersi');
    await p.locator('.ozp-oneri', { hasText: 'Sandalyeye' }).locator('text=Evet').click(); const v = await p.evaluate((k) => ({ b: ozpPlan(k).basamak.squat, m: ozdVeliMetni(k), n: ozpOneriler(k).some((x) => x.z === 'squat') }), k); esit(v.b, 1, 'squat 2. basamak'); dogrula(!v.n, 'öneri tekrar sormaz'); dogrula(/Sandalyeye otur-kalk → Squat/.test(v.m) && /1\. hafta/.test(v.m), 'veli mesajı: ' + v.m);
    await p.locator('.ozp-oneri', { hasText: 'Plank' }).locator('text=Biraz daha').click(); esit(await p.evaluate((k) => ozpPlan(k).basamak.plank || 0, k), 0, 'biraz daha: basamak aynı');
    // 5) 6 haftanın hepsi × A/B × bütün basamaklar: tanımsız figür / metin yok
    const bozuk = await p.evaluate(() => { const r = [], c = document.createElement('canvas'); c.style.cssText = 'position:fixed;width:300px;height:240px'; document.body.appendChild(c); Object.keys(OZP_Z).forEach((z) => { if (!OZD_HAREKETLER.some((h) => h.id === OZP_Z[z].h)) r.push(z + ' hareket'); OZP_Z[z].b.forEach((b) => { if (!OZP_F[b[4]] || b[3].length !== 3) r.push(z + ' ' + b[0]); }); }); OZP_ISIN.concat(OZP_SOGU).forEach((x) => { if (!OZP_F[x[2]]) r.push(x[0]); }); Object.keys(OZP_F).forEach((n) => { try { if (OZP_F[n].k.length !== OZP_F[n].t.length) r.push(n + ' süre'); for (let t = 0; t < 6000; t += 170) { const o = ozpNokta(OZP_F[n], t); if ([].concat(o.h, o.s, o.e1, o.a1, o.a2).some((q) => !isFinite(q))) r.push(n); ozpFigurCiz(c, n, t); } } catch (e) { r.push(n + ' ' + e.message); } }); c.remove(); return r; }); esit(bozuk.length, 0, 'bozuk: ' + bozuk.join(' | '));
    // DAĞ Kondisyon klibi oturumla iner ve oynar
    await p.evaluate((k) => { ozpYaz(k, (q) => { q.basamak.plank = 1; }); localStorage.removeItem('dag_ozp_akis_' + k); ozpBaslat(k); ozpHazir(); while (_ozp.ad[_ozp.i].z !== 'plank') _ozp.i++; ozpCiz(); }, k); await p.locator('.ozp-kl').click(); await p.waitForFunction(() => { const v = document.querySelector('.ozp-fg video'); return v && v.videoWidth > 0 && v.currentTime > 0; }, null, { timeout: 15000 }); await p.screenshot({ path: O + '13-klip.png' }); await p.locator('.ozp-kl').click(); dogrula(await p.locator('#ozp-fig').count(), 'çizime döndü'); await p.evaluate(() => ozpKapat());
    // 6) telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => ozdCiz()); await p.waitForTimeout(200); dogrula(await p.evaluate(() => document.querySelector('.ozp-panel').scrollWidth <= document.querySelector('.ozp-panel').clientWidth + 1), 'panel taşıyor'); await p.locator('.ozp-panel').scrollIntoViewIfNeeded(); await p.screenshot({ path: O + '11-tel.png' });
    await p.evaluate((k) => { localStorage.removeItem('dag_ozp_akis_' + k); ozpBaslat(k); ozpHazir(); while (_ozp.ad[_ozp.i].z !== 'sinav' && _ozp.i < 20) _ozp.i++; _ozp.faz = 'is'; ozpCiz(); }, k); await p.waitForTimeout(300); await p.screenshot({ path: O + '12-tel-akis.png' });
    dogrula(await p.evaluate(() => [...document.querySelectorAll('#ozp-akis button')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; })), 'telefonda düğmeler ekranda');
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log(seri0 + ' okçuluk serisi değişmedi · hedef · yaş · ağrı/yorgun · akış · geri al · devam · basamak önerisi · veli · ' + 'figürler · 390 px');
  } finally {
    try { await p.evaluate(([y, k]) => { if (y != null) localStorage.setItem('dag_ozel_ders', y); else localStorage.removeItem('dag_ozel_ders'); localStorage.removeItem('dag_ozp_akis_' + k); }, [yedek, k]); } catch (e) {}
    await ctx.close();
  }
}
