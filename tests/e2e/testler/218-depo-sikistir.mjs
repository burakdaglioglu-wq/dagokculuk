// v548 Depo sıkıştırma: ana veri (okculuk_premium_data) tarayıcı deposunun ~5,2 M karakter sınırına dayanınca
// skor, yarışma turu ve kuyruk yazılamıyordu ("Kaydedilemedi — cihaz depolama alanı dolu"). Artık bu anahtar
// büyükse kayıpsız sıkıştırılarak yazılır. Test: eski (ham) kayıtlı, neredeyse dolu bir cihaz → açılış, kayıt,
// yeniden yükleme; veri bit bit aynı kalmalı, yarışma anahtarı yazılabilmeli.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 });
  await uygulamaAc(p);
  // 1) sıkıştırıcı kayıpsız: Türkçe, emoji, tek vekil karakter, sözlük sıfırlama
  const kayipsiz = await p.evaluate(() => {
    const ornek = ['', 'a', 'ĞÜŞİÖÇ ğüşıöç 🎯🏹 \uD83D', JSON.stringify(turnuvaDB).slice(0, 300000)];
    let b = ''; for (let i = 0; i < 200000; i++) b += String.fromCharCode(32 + ((i * 7919) % 3000)); ornek.push(b);
    return ornek.every((s) => dagDepoAc(dagDepoSikistir(s)) === s);
  });
  dogrula(kayipsiz, 'sıkıştır → aç kayıpsız değil');

  // 2) bugünkü cihaz: ham (eski biçim) ~3,9 M ana veri + başka kayıtlar → depo sınırında
  const ham = await p.evaluate(() => {
    const kes = {}; let n = 0;
    for (const g in turnuvaDB) { if (!turnuvaDB[g] || typeof turnuvaDB[g] !== 'object') { kes[g] = turnuvaDB[g]; continue; } kes[g] = {}; for (const ad in turnuvaDB[g]) { const s = JSON.stringify(turnuvaDB[g][ad]); if (n + s.length > 3.9e6) continue; n += s.length; kes[g][ad] = turnuvaDB[g][ad]; } }
    const json = JSON.stringify(kes);
    localStorage.removeItem('okculuk_premium_data');
    localStorage['okculuk_premium_data'] = json; // özellik ataması katmanı atlar → eski sürümün yazdığı ham kayıt
    let dolgu = 0, parca = 'x'.repeat(100000);
    try { for (let i = 0; i < 40; i++) { localStorage['__e2e_dolgu_' + i] = parca; dolgu = i + 1; } } catch (e) {}
    let yazilamaz = false; try { localStorage.setItem('__e2e_deneme', 'y'.repeat(200000)); localStorage.removeItem('__e2e_deneme'); } catch (e) { yazilamaz = e.name; }
    const adlar = []; for (const g in kes) if (kes[g] && typeof kes[g] === 'object') for (const ad in kes[g]) adlar.push(g + '|' + ad + '|' + ((kes[g][ad].kartGecmisi || []).length));
    return { uzunluk: json.length, sporcu: adlar.length, adlar, dolgu, yazilamaz };
  });
  dogrula(ham.yazilamaz === 'QuotaExceededError', 'test kurulumu: depo dolu hale getirilemedi (' + ham.yazilamaz + ')');
  log(`ham ana veri ${(ham.uzunluk / 1e6).toFixed(2)} M karakter, ${ham.sporcu} sporcu, depo dolu ✓`);

  // 3) yeniden aç: eski biçim okunur, kayıt sıkıştırılarak yazılır ve yer açılır
  await p.reload(); await p.waitForFunction(() => typeof turnuvaDB !== 'undefined' && typeof dagDepoBosalt === 'function', null, { timeout: 90000 });
  await p.waitForTimeout(2500);
  const sonra = await p.evaluate((adlar) => {
    dagDepoBosalt();
    const okunan = JSON.parse(localStorage.getItem('okculuk_premium_data'));
    const eksik = adlar.filter((x) => { const [g, ad, n] = x.split('|'); return !okunan[g] || !okunan[g][ad] || (okunan[g][ad].kartGecmisi || []).length < +n; });
    const ic = localStorage['okculuk_premium_data']; // ham depo içeriği (özellik okuma katmanı atlar)
    let yz = 'ok'; try { localStorage.setItem('__e2e_yz_tur', 'z'.repeat(200000)); localStorage.removeItem('__e2e_yz_tur'); } catch (e) { yz = e.name; }
    return { eksik: eksik.slice(0, 5), sikistirilmis: ic.charCodeAt(0) === 1, depoUzunluk: ic.length, hamUzunluk: JSON.stringify(okunan).length, yz };
  }, ham.adlar);
  esit(sonra.eksik.length, 0, 'eski biçimden okunan veride eksik sporcu/kart: ' + sonra.eksik.join(', '));
  dogrula(sonra.sikistirilmis, 'ana veri sıkıştırılmış yazılmadı');
  dogrula(sonra.depoUzunluk < sonra.hamUzunluk / 4, 'sıkıştırma yetersiz: ' + sonra.depoUzunluk);
  esit(sonra.yz, 'ok', 'yer açıldıktan sonra yarışma kaydı yazılabilmeli');
  log(`sıkıştırılmış ${(sonra.depoUzunluk / 1e6).toFixed(2)} M (${Math.round(sonra.hamUzunluk / sonra.depoUzunluk)} kat), yarışma kaydı yazılıyor ✓`);

  // 4) art arda yazma + yeniden yükleme: veri aynı, sayfa hatası yok
  const kartSay = () => { let n = 0, k = 0; for (const g in turnuvaDB) if (turnuvaDB[g] && typeof turnuvaDB[g] === 'object') for (const ad in turnuvaDB[g]) { n++; k += (turnuvaDB[g][ad].kartGecmisi || []).length; } return n + ' sporcu/' + k + ' kart'; };
  const t = await p.evaluate((ks) => { const say = eval(ks); const s = JSON.stringify(turnuvaDB); const t0 = performance.now(); for (let i = 0; i < 20; i++) localStorage.setItem('okculuk_premium_data', s); return { ms: performance.now() - t0, ozet: say() }; }, kartSay.toString());
  dogrula(t.ms < 300, '20 art arda yazma bekletmemeli (toplanmalı): ' + Math.round(t.ms) + ' ms');
  await p.waitForTimeout(600);
  await p.reload(); await p.waitForFunction(() => typeof turnuvaDB !== 'undefined' && typeof dagDepoBosalt === 'function', null, { timeout: 90000 });
  await p.waitForTimeout(2500);
  const geri = await p.evaluate((ks) => { const say = eval(ks); const yerel = JSON.parse(localStorage.getItem('okculuk_premium_data')); const b = turnuvaDB; turnuvaDB = yerel; const r = say(); turnuvaDB = b; return r; }, kartSay.toString());
  esit(geri, t.ozet, 'yeniden yüklemede yerel ana veri aynı değil');
  dogrula(await p.evaluate(() => Object.keys(turnuvaDB.buyukler || {}).length > 0), 'yeniden yüklemede sporcular yok');
  await p.evaluate(() => { for (let i = 0; i < 40; i++) localStorage.removeItem('__e2e_dolgu_' + i); });
  esit(hatalar.filter((h) => !/favicon|net::|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  log('20 yazma ' + Math.round(t.ms) + ' ms, yeniden yükleme aynı ✓');
}
