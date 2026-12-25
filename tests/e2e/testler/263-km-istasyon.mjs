// 🔄 Kondisyon İstasyonu (v625). Kullanıcı: "17.30 dersinin 25 dakikası kondisyon, istasyon şeklinde; yoklamaya göre oluştur;
// saniye bitince istasyondaki sporcular bir kayarak yer değiştirir."
// Bellekte 13 geçici sporcu (yaşları belli) + yoklama: yalnız gelenler girer, yaşa göre gruplanır, süre 25 dk'ya sığar, her grup kendi
// seviyesini görür, süre bitince HERKES bir sonraki istasyona geçer ve bir turda bütün istasyonları dolaşır; geç gelen; devam; hiçbir şey kaydedilmez.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

const hazirla = () => {
  const y = new Date().getFullYear(), yas = [7, 8, 8, 9, 10, 10, 11, 12, 13, 14, 15, 16, 11], ad = ['Ada', 'Efe', 'Can', 'Ela', 'Mert', 'Ece', 'Ali', 'Naz', 'Deniz', 'Kaan', 'Zeynep', 'Emir', 'Gec'];
  window.__ki = { liste: _kmListe, yok: JSON.stringify(otomatikYoklamaDB[bugunISO()] || null), kay: otomatikYoklamaKaydet }; otomatikYoklamaKaydet = () => {};
  const t = otomatikYoklamaDB[bugunISO()] = {}; _kmListe = ad.map((a, i) => { const n = a + ' Kitest'; turnuvaDB.kucukler[n] = { seriler: [], dogumTarihi: (y - yas[i]) + '-01-01' }; if (i < 12) t[n] = { saat: '17:30', grup: 'kucukler', elle: true, geldi: i !== 11 }; return { g: 'kucukler', ad: n }; });
};
const temizle = () => { try { if (document.getElementById('ki')) kiYeni(1); } catch (e) {} Object.keys(turnuvaDB.kucukler).filter((a) => / Kitest$/.test(a)).forEach((a) => delete turnuvaDB.kucukler[a]); const k = window.__ki; if (!k) return; _kmListe = k.liste; const y = JSON.parse(k.yok); if (y) otomatikYoklamaDB[bugunISO()] = y; else delete otomatikYoklamaDB[bugunISO()]; otomatikYoklamaKaydet = k.kay; localStorage.removeItem('dag_ki_ayar'); };

export default async function ({ log }) {
  for (const [w, h] of [[1280, 720], [390, 844]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h }), cek = (n) => p.screenshot({ path: `tests/e2e/_cikti/263-${w}-${n}.png` });
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'skor'); await p.evaluate(() => kmGeri()); await p.waitForTimeout(400);
      await p.evaluate(() => kmTumAc()); await p.click('.ks-acar[data-grup="ders"] .ks-acar-bas');
      await p.evaluate(hazirla); const once = await p.evaluate(() => JSON.stringify(turnuvaDB.kucukler));
      await p.click('.km-arac:has-text("Kondisyon İstasyonu")'); await p.waitForSelector('#ki .ki-g', { timeout: 15000 }).catch(async (e) => { await cek('hata'); throw new Error(hatalar.join(' | ') + ' / ' + await p.evaluate(() => (document.getElementById('ki') || {}).innerHTML + ' ' + (() => { try { document.getElementById('ki').remove(); kiAc(); return 'ok'; } catch (x) { return x.stack; } })()) + ' ' + e.message); });
      // kurulum: 11 geldi, 1 gelmedi, 1 işaretsiz
      const k = await p.evaluate(() => { const K = kiDurum(); return { n: [].concat(...K.grup).length, S: K.S, tur: K.tur, is: K.is, ist: K.ist, dk: K.toplam, enBuyuk: Math.max(...K.grup.map((g) => g.length)), enKucuk: Math.min(...K.grup.map((g) => g.length)), ilk: K.grup[0], son: K.grup[K.S - 1], ozet: document.querySelector('.ki-ozet').textContent, uyari: document.querySelector('.ki-uyari').textContent }; });
      esit(k.n, 11, 'yalnız gelenler'); esit(k.S, 6, 'istasyon sayısı'); dogrula(k.enBuyuk - k.enKucuk <= 1, 'gruplar dengeli'); dogrula(/Ada|Efe/.test(k.ilk.join()) && /Zeynep/.test(k.son.join()), 'yaşa göre: ' + JSON.stringify([k.ilk, k.son]));
      const dk = Number(k.ozet.match(/Toplam (\d+)/)[1]); dogrula(dk >= 22 && dk <= 25, 'süre 25 dakikaya sığar: ' + k.ozet); dogrula(/1 kişi/.test(k.uyari), 'işaretsiz uyarısı'); esit(new Set(k.ist).size, 6, 'istasyonlar farklı'); dogrula(!k.ist.some((x) => ['kb', 'goblet', 'row', 'press'].includes(x)), 'karma yaşta ağırlık yok: ' + k.ist);
      dogrula(await yataydaTasmaYok(p), 'kurulum yatay taşma'); await cek('kurulum');
      for (const d of [15, 20, 30]) { const t = await p.evaluate((x) => { kiToplam(x); return Number(document.querySelector('.ki-ozet').textContent.match(/Toplam (\d+)/)[1]); }, d); dogrula(t <= d && t >= d - 4, d + ' dk → ' + t); }
      await p.evaluate(() => kiToplam(25));
      // aletsiz salon: hiçbir istasyon alet istemez
      const al = await p.evaluate(() => { const a = Object.assign({}, kiDurum().alet); ['bant', 'kutu', 'trx', 'ip', 'halat', 'kurek', 'disk', 'top', 'kb', 'db'].forEach(kiAlet); const r = { hazirla: /Hazırla:/.test(document.getElementById('ki').textContent), n: document.querySelectorAll('.ki-ik').length, havuz: kiHavuz().length }; ['bant', 'kutu', 'trx', 'ip', 'halat', 'kurek', 'disk', 'top', 'kb', 'db'].forEach(kiAlet); return r; });
      dogrula(!al.hazirla && al.n === 6, 'aletsiz: ' + JSON.stringify(al));
      dogrula(al.havuz >= 15, 'aletsiz salonda da bol hareket: ' + al.havuz);
      // v638: geniş havuz, hazır setler, resimli seçim, yaşa göre kilo
      const hv = await p.evaluate(() => { const l = kiHavuz(), g = kiDurum().grup.length - 1; return { n: l.length, kb: l.includes('kb'), minik: kiHareket('curl', 0), buyuk: kiHareket('curl', g), eksik: l.filter((id) => kiDurum().grup.some((x, i) => { const h = kiHareket(id, i); return !h || !OZP_F[h.fig]; })) }; });
      dogrula(hv.n >= 34, 'havuz: ' + hv.n); esit(hv.kb, false, 'karma yaşta kettlebell yok'); esit(hv.minik.kg + '|' + hv.minik.fig, 'ağırlıksız|curlBos', '9 yaş altı ağırlıksız'); dogrula(/kg/.test(hv.buyuk.kg), 'büyük grup kilolu: ' + hv.buyuk.kg); esit(hv.eksik.join(), '', 'figürü olmayan hareket');
      for (const k of ['okcu', 'minik', 'nefes', 'db', 'karisik']) { await p.evaluate((k) => kiSet(k), k); const t = await p.evaluate(() => kiDurum().ist); esit(new Set(t).size, 6, k + ' seti'); if (k === 'db') { dogrula(t.includes('row') && t.includes('goblet'), 'dumbbell seti: ' + t); await cek('set-db'); } }
      await p.locator('.ki-ik').nth(1).click(); await p.waitForTimeout(300); await cek('har'); dogrula(await yataydaTasmaYok(p), 'seçim taşma'); await p.click('#ki-har [data-har="yengec"]'); esit(await p.evaluate(() => kiDurum().ist[1]), 'yengec', 'resme dokununca değişir'); await p.evaluate(() => { kiHarAc(0); kiHarSec('yengec'); }); dogrula(await p.evaluate(() => kiDurum().ist[0] === 'yengec' && new Set(kiDurum().ist).size === 6), 'başka istasyondaki seçilince yer değiştirir'); await p.evaluate(() => kiSet('karisik'));
      // taşı + çıkar + geri al
      await p.locator('.ki-g').first().locator('button').first().click(); const sec = await p.evaluate(() => kiDurum().sec); await p.locator('.ki-g').nth(2).click({ position: { x: 5, y: 5 } }); dogrula(await p.evaluate((s) => kiDurum().grup[2].includes(s) && !kiDurum().grup[0].includes(s), sec), 'taşındı');
      await p.evaluate((s) => { kiSec(s); kiCikar(); }, sec); esit(await p.evaluate(() => [].concat(...kiDurum().grup).length), 10, 'katılmıyor'); await p.evaluate(() => kiCikanGeri()); esit(await p.evaluate(() => [].concat(...kiDurum().grup).length), 11, 'geri alındı');
      await p.evaluate(() => { kiKaris(true); kiKaris(false); });
      // ders
      await p.click('#ki .ki-ana'); await p.waitForSelector('#ki.f-isin'); await p.waitForTimeout(500); await cek('isinma');
      while (await p.evaluate(() => kiDurum().ad[kiDurum().i].t !== 'yer')) await p.click('#ki button:has-text("Geç")');
      const oku = () => p.evaluate(() => ({ t: kiDurum().ad[kiDurum().i].t, yer: [...document.querySelectorAll('.ki-eti')].map((x) => +x.dataset.g), har: [...document.querySelectorAll('.ki-y h2')].map((x) => x.textContent) }));
      const y0 = await oku(); esit(y0.yer.join(), '0,1,2,3,4,5', 'başlangıç yerleri'); await p.click('#ki button:has-text("Geç")'); await p.waitForTimeout(500); await cek('calis');
      { const b0 = await p.evaluate(() => kiDurum().bitis); await p.locator('.ki-kart').nth(2).click({ position: { x: 60, y: 40 } }); await p.waitForTimeout(400); await cek('ders-har'); dogrula(await p.evaluate(() => kiDurum().calis), 'seçerken süre durmaz'); await p.click('#ki-har [data-har="kurbaga"]'); esit(await p.evaluate(() => kiDurum().ist[2] + '|' + kiDurum().calis + '|' + (kiDurum().bitis)), 'kurbaga|true|' + b0, 'ders sürerken hareket değişti, süre aynen'); }
      dogrula(await p.evaluate(() => [...document.querySelectorAll('.ki-kart')].every((x) => x.scrollWidth <= x.clientWidth + 1 && [...x.querySelectorAll('h2,p,.ki-eti')].every((y) => y.getBoundingClientRect().bottom <= x.getBoundingClientRect().bottom + 1))), 'kart içi taşma');
      // süre kendiliğinden bitince kayar
      await p.evaluate(() => { kiDurum().bitis = Date.now() + 900; }); await p.waitForSelector('#ki.f-gec', { timeout: 4000 }); await p.waitForTimeout(650); await cek('gecis'); const y1 = await oku(); esit(y1.yer.join(), '5,0,1,2,3,4', 'herkes bir sonraki istasyona');
      // bir tur: her grup her istasyonu bir kez görür, sonunda başa döner
      const gez = await p.evaluate(() => { const K = kiDurum(), g = Array.from({ length: 6 }, () => []); kiBasDur(); while (K.i > 0) kiGit(-1); K.ad.forEach((a, i) => { if (i) kiGit(1); if (a.t === 'is' && a.tur === 1) document.querySelectorAll('.ki-eti').forEach((x, n) => g[+x.dataset.g].push(n)); }); return { g: g.map((x) => new Set(x).size), son: K.ad[K.i].t, yazi: document.querySelector('.ki-son').textContent }; });
      esit(gez.g.join(), '6,6,6,6,6,6', 'her grup her istasyonda'); esit(gez.son, 'bitti', 'sona varır'); await cek('bitti');
      dogrula(new Set(y0.har.concat(y1.har)).size >= 6, 'grubun seviyesine göre hareket değişir: ' + y0.har + ' / ' + y1.har);
      // geç gelen + devam
      await p.evaluate(() => { kiDurum().bittiMi = false; while (kiDurum().ad[kiDurum().i].t !== 'is') kiGit(-1); otomatikYoklamaDB[bugunISO()]['Gec Kitest'] = { grup: 'kucukler', geldi: true, elle: true }; kiDuzen(); });
      esit(await p.evaluate(() => [].concat(...kiDurum().grup).length), 12, 'geç gelen gruba girdi'); await p.click('#ki .ki-ana');
      const i = await p.evaluate(() => kiDurum().i); await p.click('#ki button:has-text("Kapat")'); dogrula(!(await p.isVisible('#ki')), 'kapandı ' + hatalar.join('/') + await p.evaluate(() => (document.getElementById('ki') || {}).className + JSON.stringify(kiDurum()).slice(0, 200))); await p.evaluate(() => kiAc()); esit(await p.evaluate(() => kiDurum().i + '|' + kiDurum().calis), i + '|false', 'kaldığı yerden, durmuş');
      await p.click('#ki button:has-text("Devam")'); await p.waitForTimeout(1300); dogrula(await p.evaluate(() => kiDurum().calis && kiDurum().bitis - Date.now() < kiDurum().ad[kiDurum().i].sn * 1000), 'sayaç işler'); dogrula(await yataydaTasmaYok(p), 'ders yatay taşma');
      // herkes 13+ ise ağırlık seçilebilir; 8 istasyon
      await p.evaluate(() => { Object.keys(turnuvaDB.kucukler).filter((a) => / Kitest$/.test(a)).forEach((a) => { turnuvaDB.kucukler[a]._d = turnuvaDB.kucukler[a].dogumTarihi; turnuvaDB.kucukler[a].dogumTarihi = (new Date().getFullYear() - 15) + '-01-01'; }); kiYeni(); });
      const ag = await p.evaluate(() => { return kiHavuz(); }); dogrula(ag.includes('kb') && ag.includes('goblet'), '13+ ağırlık: ' + ag);
      await p.evaluate(() => { kiAyar('S', 1); kiAyar('S', 1); kiBasla(); while (kiDurum().ad[kiDurum().i].t !== 'is') kiGit(1); }); await p.waitForTimeout(400); await cek('sekiz');
      dogrula(await p.evaluate(() => [...document.querySelectorAll('.ki-kart')].every((x) => [...x.querySelectorAll('h2,.ki-eti')].every((y) => y.getBoundingClientRect().bottom <= x.getBoundingClientRect().bottom + 1))), '8 istasyon taşma');
      if (w === 1280) { const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 5 }); const ms = await p.evaluate(() => new Promise((r) => { const t = performance.now(); let n = 0; const f = () => { n++; if (performance.now() - t < 2000) requestAnimationFrame(f); else r(n / 2); }; requestAnimationFrame(f); })); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); log('5× yavaş işlemcide kare/sn: ' + ms); }
      await p.evaluate(() => { Object.keys(turnuvaDB.kucukler).filter((a) => / Kitest$/.test(a)).forEach((a) => { turnuvaDB.kucukler[a].dogumTarihi = turnuvaDB.kucukler[a]._d; delete turnuvaDB.kucukler[a]._d; }); });
      esit(await p.evaluate(() => JSON.stringify(turnuvaDB.kucukler)), once, 'sporcu kayıtları değişmedi'); esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await p.evaluate(temizle).catch(() => {}); await ctx.close(); }
  }
  log('yoklama → yaşa göre grup → 25 dk · aletsiz · taşı/çıkar · süre bitince kayma, tam tur · geç gelen · devam · 13+ ağırlık · 8 istasyon · 1280/390');
}
