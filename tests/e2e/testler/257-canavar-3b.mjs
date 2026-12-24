// 🐉 Canavar 3B (v611, v614: on dev, Devler listesi, gelecek derse taşıma). Kontroller: kurallar (puan = güç, 10/X kristal, hep birlikte biter, saldırı aralığı,
// sonradan gelen), sahne çizilir, seri + geri al, Geç, dost olma + sıradaki bölüm, "Beklemeden kır", eski Canavar listede yok, 390 px, çizim bütçesi, yavaş işlemci.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/257-'; let yedek = null;
  const A = () => p.evaluate(() => 'dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan'));
  const temiz = () => p.evaluate(() => ['dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_cnilerleme_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_cn_hiz'].forEach((a) => localStorage.removeItem(a)));
  const sinif = (n) => p.evaluate((n) => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(); const v = kmOyunListe().map((x) => ({ g: x.g, ad: x.ad })); t.splice(0, t.length, ...v); for (let i = 1; t.length < n; i++) { const ad = 'CN DENEME ' + i; turnuvaDB.kucukler[ad] = turnuvaDB.kucukler[ad] || JSON.parse(JSON.stringify(turnuvaDB[t[0].g][t[0].ad])); t.push({ g: 'kucukler', ad }); } _kmListe = t.slice(0, n); kmOyunListeDegisti && kmOyunListeDegisti(); }, n);
  const ser = (j, l) => p.evaluate(([j, l]) => { cnSeri(_kmOyunRosterCache[j], j, l, () => { window.__cnBitti = (window.__cnBitti || 0) + 1; }); }, [j, l]);
  const bekle = () => p.waitForFunction(() => !_cnIc.durum().kilit, null, { timeout: 30000 });
  const gec = async (j, l) => { await ser(j, l); await p.waitForTimeout(60); await p.evaluate(() => _cnIc.gec()); await bekle(); };
  const ayarla = (x) => p.evaluate((x) => { const st = _cnIc.gun(); Object.assign(st, x); localStorage.setItem('dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); cnGuncelle(); }, x);
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar'); yedek = await p.evaluate(() => JSON.stringify(_kmListe)); await temiz();
    await p.evaluate(() => localStorage.setItem('dag_km_kural_canavarlar', bugunISO())); await sinif(6); await p.evaluate(() => kmOyunTemaSec('canavarlar'));
    await p.waitForFunction(() => !!(window._cnIc && _cnIc.durum().d && _cnIc.durum().d.cagri > 5), null, { timeout: 40000, polling: 300 }); await p.waitForTimeout(1500);
    const k = await p.evaluate(() => {
      const I = _cnIc, kim = ['g|1', 'g|2'], y = (max) => Object.assign(I.yeniOyun(kim), { max, can: max });
      const s1 = y(90), r1 = I.seriUygula(s1, 'g|1', ['X', '10', '5'], kim), a = [s1.can, s1.kr, r1.ev.map((e) => e.kirilan).join()];
      const s2 = y(20), e1 = I.seriUygula(s2, 'g|1', ['X', 'X', 'X'], kim), b1 = [e1.kurtuldu, s2.kr, I.bekleyen(s2, kim).join()], e2 = I.seriUygula(s2, 'g|2', ['M', 'M', 'M'], kim);
      const s3 = y(500), sal = []; for (let i = 0; i < 6; i++) sal.push(I.seriUygula(s3, kim[i % 2], ['1', '1', '1'], kim).saldiri ? 1 : 0);
      I.seriUygula(s2, 'g|1', ['5', '5', '5'], kim);
      return { a: a.join('/'), b1: b1.join('/'), b2: [e2.kurtuldu, s2.no].join(), sal: sal.join(''), oran: I.maksHesap(['a', 'b', 'c', 'd'], 3) > I.maksHesap(['a', 'b', 'c', 'd'], 0), say: [I.saldiriSay(4), I.saldiriSay(12)].join() };
    });
    esit(k.a, '65/7/1,1,0', 'puan kadar güç düşer, 10 ve X kristal kırar'); esit(k.b1, 'false/1/g|2', 'tek kişi bitiremez, son kristal durur'); esit(k.b2, 'true,1', 'herkes atınca kurtulur, sonraki seri yeni dev'); esit(k.sal, '001001', 'saldırı aralığı'); dogrula(k.oran, 'ikinci tur daha güçlü'); esit(k.say, '3,6', 'saldırı sayısı');
    // eski oyun listede yok, kayıtlı seçim yeniye döner
    const l = await p.evaluate(() => { const eski = localStorage.getItem('dag_km_oyun_sabit'); localStorage.setItem('dag_km_oyun_sabit', JSON.stringify({ l: ['canavar', 'zirve'], t: 5 })); const r = kmSecSabit(); if (eski == null) localStorage.removeItem('dag_km_oyun_sabit'); else localStorage.setItem('dag_km_oyun_sabit', eski); return [kmOyunGorunurMu('canavar'), r.includes('canavar'), r.includes('canavarlar'), typeof kmCanavarKoleksiyon]; }); esit(l.join(), 'false,false,true,function', 'eski Canavar gizli, koleksiyon duruyor');
    let d = await p.evaluate(() => _cnIc.durum().d); esit([d.no, d.kristal, d.cocuk].join(), '0,9,6', 'sahne: Ponpon, 9 kristal, 6 çocuk'); await p.screenshot({ path: O + '1-ponpon.png' });
    // gerçek seri + geri al
    const once = await p.evaluate(() => JSON.stringify(cnAnlik())), c0 = JSON.parse(once).gun.can; await ser(0, ['10', 'X', '9']);
    for (let n = 0; n < 6; n++) { await p.waitForTimeout(450); await p.screenshot({ path: O + '2-seri-' + n + '.png' }); } await bekle();
    esit(await p.evaluate(() => _cnIc.gun().can), c0 - 29, 'güç 29 azaldı'); dogrula((await p.evaluate(() => _cnIc.durum().d.kristal)) <= 7, 'kristaller kırıldı'); esit(await p.evaluate(() => window.__cnBitti), 1, 'seri bir kez biter');
    await p.evaluate((a) => cnGeriYukle(JSON.parse(a)), once); await p.waitForTimeout(500); esit(await p.evaluate(() => _cnIc.gun().can + '/' + _cnIc.durum().d.kristal), c0 + '/9', 'geri al kristalleri de getirir');
    // saldırı: 3. seri (6 çocuk)
    await gec(0, ['7', '7', '6']); await gec(1, ['7', '7', '6']); await ser(2, ['7', '7', '6']); await p.waitForSelector('.cn-yazi.komut.ac', { timeout: 25000 }); dogrula(/EĞİL|ZIPLA/.test(await p.textContent('#cn-yazi')), 'komut'); await p.waitForTimeout(400); await p.screenshot({ path: O + '3-komut.png' }); for (let n = 0; n < 3; n++) { await p.waitForTimeout(550); await p.screenshot({ path: O + '3-saldiri-' + n + '.png' }); } await bekle();
    // güç biter → son kristal bekler → "Beklemeden kır"
    await ayarla({ can: 5, kr: 1 }); await gec(3, ['10', '10', '10']); dogrula(await p.locator('[data-cn="bitir"]').isVisible(), 'son kristal bekliyor'); await p.screenshot({ path: O + '4-bekle.png' });
    await gec(4, ['5', '5', '5']); await ser(5, ['8', '8', '8']); for (let n = 0; n < 6; n++) { await p.waitForTimeout(800); await p.screenshot({ path: O + '5-dost-' + n + '.png' }); } await bekle(); esit(await p.evaluate(() => _cnIc.gun().bitti + '/' + _cnIc.durum().d.dost), 'true/1', 'herkes atınca dost oldu');
    // bölüm 2 ve 3
    await p.locator('[data-cn="ileri"]').click(); await p.waitForTimeout(2500); esit(await p.evaluate(() => _cnIc.durum().d.no), 1, 'Neon Dino'); await p.screenshot({ path: O + '6-dino.png' }); const b1 = await p.evaluate(() => _cnIc.durum().d);
    await ayarla({ can: 4, kr: 1 }); await gec(0, ['9', '9', '9']); await p.locator('[data-cn="bitir"]').click(); await p.waitForTimeout(100); await p.evaluate(() => _cnIc.gec()); await bekle(); await p.waitForTimeout(400); await p.screenshot({ path: O + '7-dino-dost.png' }); esit(await p.evaluate(() => _cnIc.gun().bitti), true, 'beklemeden kır');
    await gec(1, ['6', '6', '6']); await p.waitForTimeout(1800); esit(await p.evaluate(() => _cnIc.durum().d.no), 2, 'sonraki seri Kaya Devi’ni açar'); await p.screenshot({ path: O + '8-kaya.png' }); const b2 = await p.evaluate(() => _cnIc.durum().d);
    // on dev: sırayla güçlenir, Devler listesi, ertesi gün kaldığı yer
    const g = await p.evaluate(() => { const I = _cnIc, kim = ['a', 'b', 'c', 'd'], m = []; for (let i = 0; i < I.N; i++) m.push(I.maksHesap(kim, i)); return { n: I.N, art: m.every((x, i) => !i || x >= m[i - 1]) && m[9] > m[0], kr: I.DEV.every((x, i) => !i || x.kr >= I.DEV[i - 1].kr), yer: new Set(I.DEV.map((x) => x.yer)).size }; }); esit(JSON.stringify(g), '{"n":10,"art":true,"kr":true,"yer":10}', 'on dev, giderek güçlü, ayrı yerler');
    await ayarla({ seri: 0 }); await p.locator('[data-cn="devler"]').click(); esit(await p.locator('[data-cn="devsec"]').count(), 10, 'Devler listesi'); dogrula(await p.evaluate(() => [...document.querySelectorAll('[data-cn="devsec"],.cn-pen [data-cn="kapat"]')].every((b) => { const r = b.getBoundingClientRect(), e = document.elementFromPoint(r.right - 6, r.top + r.height / 2); return b.contains(e); })), 'kartlar skor panelinin altında kalmaz'); await p.waitForTimeout(300); await p.screenshot({ path: O + '8b-devler.png' }); await p.locator('[data-cn="devsec"][data-i="8"]').click(); await p.waitForTimeout(1500); esit(await p.evaluate(() => _cnIc.durum().d.no + '/' + _cnIc.durum().d.kristal), '8/12', 'listeden Ejder seçilir');
    esit(await p.evaluate((a) => { const st = JSON.parse(localStorage.getItem(a)); st.tarih = '2020-01-01'; localStorage.setItem(a, JSON.stringify(st)); return _cnIc.gun().no; }, await A()), 8, 'ertesi gün kaldığı devden'); await p.evaluate(() => cnGuncelle());
    // kalabalık + 2. tur renkleri + kaynak sızıntısı yok
    await sinif(20); await p.evaluate(() => kmOyunSporcuSec(17)); await p.waitForTimeout(1800); esit(await p.evaluate(() => _cnIc.durum().d.cocuk), 16, 'kalabalıkta 16 çocuk'); esit(await p.evaluate(() => _cnIc.yerler().filter((k) => _cnIc.kimVar(k.x, k.y) !== k.key).length), 0, 'kalabalıkta da dokunulan çocuk bulunur (v633)'); await p.screenshot({ path: O + '9-kalabalik.png' }); const b3 = await p.evaluate(() => _cnIc.durum().d);
    const hep = []; for (const no of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 18]) { await ayarla({ no, kr: await p.evaluate((n) => _cnIc.krSay(n), no), can: 100, max: 100, bitti: false }); await p.waitForTimeout(1500); await p.screenshot({ path: O + '10-dev-' + no + '.png' }); hep.push(await p.evaluate(() => _cnIc.durum().d)); }
    const cek = [d, b1, b2, b3, ...hep].map((x) => x.cagri + ' çizim/' + Math.round(x.ucgen / 1000) + 'k'); log('bütçe: ' + cek.join(' · '));
    [d, b1, b2, b3, ...hep].forEach((x) => dogrula(x.cagri < 130 && x.ucgen < 160000, 'çizim bütçesi ' + x.cagri + '/' + x.ucgen));
    // yavaş işlemci
    const cdp = await ctx.newCDPSession(p); const ms = []; for (const no of [0, 5, 8]) { await ayarla({ no, kr: 9, bitti: false }); await p.waitForTimeout(700); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await p.waitForTimeout(5000); ms.push(await p.evaluate(() => _cnIc.durum().d.js)); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); } log('4× yavaş işlemci kare başına hesap (ms; çizim test tarayıcısında yazılımla olduğu için kare hızı ölçülmez): ' + ms.join(' / '));
    ms.forEach((x) => dogrula(x < 14, 'yavaş işlemcide akar: ' + x));
    // telefon
    await sinif(6); await ayarla({ no: 0, kr: 9, bitti: false }); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(2200); await p.screenshot({ path: O + '11-telefon.png' }); await p.locator('[data-cn="devler"]').click(); await p.waitForTimeout(300); await p.screenshot({ path: O + '12-telefon-devler.png' }); await p.locator('[data-cn="kapat"]').click(); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= 392), '390 px taşma yok');
    esit(hatalar.filter((h) => !/favicon|Failed to load resource/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('kurallar · 10 dev + 2. tur renkleri · Devler listesi · ertesi gün · geri al · saldırı · son kristal · Geç · 20 kişi · 390 px');
  } finally {
    try { await temiz(); if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); Object.keys(turnuvaDB.kucukler).forEach((ad) => { if (/^CN DENEME /.test(ad)) delete turnuvaDB.kucukler[ad]; }); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
