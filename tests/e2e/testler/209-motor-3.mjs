// v538 (2026-12-09) Motor Gösterisi 3.0 — kullanıcı "motorsiklet oyununu geliştir" → seçtikleri: 🛝 Mega Rampa (sınıf ortak),
// 📺 anın tekrarı + 🖼️ günün karesi, 🎯 sınıf görevleri + hava olayları.
// Kontroller: tur görevi kutusu; X 10 X → takla görevi tamam, sürpriz hava (yağmur) + mega rampaya +3; seri sonunda TEKRAR oynar;
// günün karesi kaydedilir; ikinci seride mega rampa dolar → dev rampa uçuşu, artan parça sonraki rampaya; kareler kolajı;
// ayarlarda tekrar/görev düğmeleri; 390 px taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-motor.js?v=9');
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); sessionStorage.removeItem('dag_km_mt_kare'); localStorage.setItem('dag_km_kural_motor', bugunISO());
      localStorage.setItem('dag_km_mt_ayar', JSON.stringify({ tekrar: true, tkv: 570 })); localStorage.setItem('dag_km_mt_hiz', '1'); _mtIc.gorevZorla('takla'); _mtIc.havaZorla('yagmur');
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    try { await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 }); } catch (e) { throw new Error('sahne yok: ' + hatalar.join(' | ') + ' tema=' + await p.evaluate(() => _kmOyunAktifTema)); } await p.waitForTimeout(800);
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); window.onayIste = (m, f) => f(); });
    dogrula(/takla/.test(await p.textContent('.mt-gorev')), 'tur görevi kutusu (takla)');
    dogrula(/MEGA RAMPA 0\/12/.test(await p.textContent('.mt-cos')), 'mega rampa çubuğu 0/12');
    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      _kmOyunAktifIndex = hedef; const s = _kmOyunRosterCache[hedef];
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 1200 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, gun: _mtIc.gun() };
    }, [oklar, hedef]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    // 1) X 10 X: 6 takla → görev tamam → yağmur + mega 6 + 3 = 9; seri sonunda TEKRAR
    let tekrarGoruldu = false;
    const izT = p.waitForFunction(() => { const v = _mtIc.v538(); return v && v.tekrar; }, null, { timeout: 60000, polling: 100 }).then(async () => { tekrarGoruldu = true; await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/209-tekrar.png' }); }).catch(() => { });
    const r1 = await seri(['X', '10', 'X'], idx[0]); await izT;
    dogrula(tekrarGoruldu, 'seri sonunda TEKRAR oynadı');
    dogrula(r1.gun.gorev && r1.gun.gorev.tamam, 'takla görevi tamam');
    esit(r1.gun.hava && r1.gun.hava.tip, 'yagmur', 'sürpriz hava: yağmur');
    esit(r1.gun.mega.p, 9, 'mega rampa 6 + görev 3 = 9');
    esit(await p.evaluate(() => _mtIc.v538().hava), 'yagmur', 'sahnede yağmur');
    dogrula(/YAĞMURLU/.test(await p.textContent('.mt-gorev')), 'görev kutusunda hava');
    await p.waitForTimeout(400); await p.screenshot({ path: 'tests/e2e/_cikti/209-yagmur.png' });
    const k1 = await p.evaluate((k) => { const b = _mtIc.kareler().l[k]; return b ? b.img.slice(0, 22) + '|' + b.m : null; }, r1.key);
    dogrula(k1 && k1.startsWith('data:image/png'), 'günün karesi kaydedildi: ' + k1);
    // 2) 9 9 9: 6 parça → 15 ≥ 12 → MEGA UÇUŞ; artan 3 parça
    let megaGoruldu = false;
    const izM = p.waitForFunction(() => { const v = _mtIc.v538(); return v && v.mega; }, null, { timeout: 90000, polling: 100 }).then(async () => { megaGoruldu = true; await p.waitForTimeout(2600); await p.screenshot({ path: 'tests/e2e/_cikti/209-mega.png' }); }).catch(() => { });
    const r2 = await seri(['9', '9', '9'], idx[1]); await izM;
    dogrula(megaGoruldu, 'mega rampa doldu → dev uçuş');
    esit(r2.gun.mega.p, 3, 'artan 3 parça yeni rampada'); esit(r2.gun.megaSay, 1, 'bir mega uçuş');
    esit(await p.evaluate(() => _mtIc.v538().mega), false, 'uçuş bitti, kilit açık');
    // 3) kolaj
    await p.click('button[data-mt="kareler"]'); await p.waitForSelector('.mt-kareler figure');
    esit(await p.locator('.mt-kareler figure').count(), 2, 'iki çocuğun karesi');
    await p.screenshot({ path: 'tests/e2e/_cikti/209-kareler.png' }); await p.click('#mt-kart [data-k="kapat"]');
    // 4) ayarlar
    await p.click('button[data-mt="ayar"]'); dogrula(await p.isVisible('#mt-kart [data-k="tekrar"]') && await p.isVisible('#mt-kart [data-k="gorev"]'), 'ayarlarda tekrar + görev');
    await p.click('#mt-kart [data-k="gorev"]'); esit(await p.evaluate(() => _mtIc.ayar().gorev), false, 'görev kapatıldı'); await p.click('#mt-kart [data-k="gorev"]'); await p.click('#mt-kart [data-k="kapat"]');
    await p.screenshot({ path: 'tests/e2e/_cikti/209-ust.png' });
    // 5) telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    await p.screenshot({ path: 'tests/e2e/_cikti/209-telefon.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('tur görevi → yağmur + mega +3 · TEKRAR · günün karesi · mega rampa uçuşu · kolaj · ayarlar · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _mtIc.gorevZorla(null); _mtIc.havaZorla(null); _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); sessionStorage.removeItem('dag_km_mt_kare'); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
