// 🎯 v502 Eleme: tur tur kazanma puanı + her tur başında sor + programdan biçim seçimi (2026-12-03, kullanıcı: "isteğe göre eşleşmeli
// olsun, bütün sporcular ya da ilk 8 ilk 4 gibi seçenekler; yarı finale kadar 4 puanda biten diğerleri 6 puan gibi; her eleme başı
// sorabilir bunu da ayarlasın"). Kontroller: yzMacPuan H=4 (2 set = biter, 3–3 → shoot-off) ve H=6 (WA aynı); Yarışma Programı ▶
// Başlat penceresi (Doğrudan eleme · ilk 4 · "Yarı finale kadar 4, sonra 6" · her tur sor) kurulum taslağına taşınır; ilk maç açılınca
// soru gelir, seçilen puan maçta geçerli; başlamış tur kilitli.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 });
  let yedek = null, progGid = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => localStorage.getItem(yzAnahtar()));
    // 1) puan kuralı
    const pu = await p.evaluate(() => {
      const s = (a, b) => ({ a: [a, a, a], b: [b, b, b] });
      const r4 = yzMacPuan({ setler: [s('10', '5'), s('10', '5')] }, 'set', 4);
      const r4b = yzMacPuan({ setler: [s('10', '5'), s('5', '10'), s('8', '8'), s('9', '9')] }, 'set', 4);
      const r6 = yzMacPuan({ setler: [s('10', '5'), s('10', '5')] }, 'set', 6);
      const r6v = yzMacPuan({ setler: [s('10', '5'), s('10', '5')] }, 'set');
      return { r4: String(r4.kazanan) + r4.puanA, r4b: r4b.shootGerek + ':' + r4b.puanA + '-' + r4b.puanB, r6: String(r6.kazanan) + r6.puanA, r6v: String(r6v.kazanan) };
    });
    esit(pu.r4, 'a4', '4 puanlı maç 2 setle biter');
    esit(pu.r4b, 'true:3-3', '4 puanda 3–3 → shoot-off, 4. set sayılmaz');
    esit(pu.r6 + '/' + pu.r6v, 'null4/null', '6 puanda (WA, varsayılan) 2 set yetmez');
    // 2) Yarışma Programı → ▶ Başlat penceresi
    const sp = await p.evaluate(() => Object.keys(turnuvaDB.buyukler || {}).filter((ad) => !turnuvaDB.buyukler[ad].pasif).slice(0, 6).map((ad) => 'buyukler|' + ad));
    esit(sp.length, 6, '6 kayıtlı sporcu');
    await p.evaluate(() => { localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yarismaProgramiAc(); });
    await p.waitForSelector('#yp-kok .yp-pg', { timeout: 20000 }); await p.waitForTimeout(800);
    progGid = await p.evaluate(async (sp) => {
      const o = window.prompt; window.prompt = () => 'Eleme testi'; try { ypYeniGrup(); } finally { window.prompt = o; }
      await new Promise((r) => setTimeout(r, 200));
      const gid = [...document.querySelectorAll('#yp-kok .yp-gl[data-g]')].map((b) => b.dataset.g).pop();
      const c = window.confirm; window.confirm = () => true; try { sp.forEach((k) => ypEkle(gid, encodeURIComponent(k))); } finally { window.confirm = c; }
      return gid;
    }, sp);
    await p.evaluate((g) => ypBaslat(g), progGid);
    await p.waitForSelector('#yp-pdf .yp-bas');
    await p.locator('#yp-pdf .yp-bas-tur button', { hasText: 'Doğrudan eleme' }).click();
    await p.locator('#yp-pdf .yp-cip button', { hasText: 'İlk 4' }).click();
    await p.locator('#yp-pdf .yp-cip button', { hasText: 'Hepsi 4 (hızlı)' }).click();
    await p.locator('#yp-pdf .yp-cip button', { hasText: 'Yarı finale kadar 4, sonra 6' }).click();
    dogrula(await p.locator('#yp-pdf .yp-cip button.on', { hasText: 'Yarı finale kadar 4, sonra 6' }).count() === 1, 'hazır seçenek işaretli');
    await p.locator('#yp-pdf .yp-bas-onay', { hasText: 'Her tur başında' }).locator('input').check();
    await p.screenshot({ path: 'tests/e2e/_cikti/184-program-bicim.png' });
    await p.locator('#yp-pdf button', { hasText: 'Yarışma kurulumuna geç' }).click();
    await p.waitForFunction(() => { const t = _yz.kurulum; return t && t.programGrup && t.programGrup.ad === 'Eleme testi'; }, null, { timeout: 20000 });
    const t = await p.evaluate(() => { const t = yzKurulumTaslak(); return { tur: t.tur, boyut: t.eleme.boyut, h: [t.eleme.hedefler.erken, t.eleme.hedefler.ceyrek, t.eleme.hedefler.yari, t.eleme.hedefler.final].join('/'), sor: t.eleme.turSor, n: t.katilimci.length }; });
    esit(JSON.stringify(t), JSON.stringify({ tur: 'eleme', boyut: 4, h: '4/4/6/6', sor: true, n: 6 }), 'programdan kuruluma taşındı');
    dogrula(await p.locator('.yz-eleme-ayar', { hasText: 'Maç kaç puanda bitsin' }).count() > 0, 'kurulumda puan seçici');
    // ilk 4 → yarı final (6 puan) ama kullanıcı tur başında 4 seçer
    await p.evaluate(() => { yzKurAyar('kayit', false); yzDogrudanBaslat(); });
    const mid = await p.evaluate(() => { const m = yzElemeHesapla(yzOku()).maclar.find((x) => x.oynanabilir); return m.id + '|' + m.asama + '|' + m.hedef; });
    esit(mid.split('|').slice(1).join('|'), 'yari|6', 'ilk 4 → yarı final, 6 puan');
    const macId = mid.split('|')[0];
    await p.evaluate((id) => yzMacSec(id), macId);
    await p.waitForTimeout(300);
    dogrula(/Yarı final başlıyor/.test(await p.locator('#onay-mesaj').innerText()), 'tur başında soru');
    await p.screenshot({ path: 'tests/e2e/_cikti/184-tur-sor.png' });
    await p.locator('#onay-mesaj button', { hasText: '4 puan' }).click();
    await p.waitForTimeout(300);
    const sonra = await p.evaluate((id) => { const m = yzElemeHesapla(yzOku()).maclar.find((x) => x.id === id); return { h: m.hedef, ac: _yz.aktifMac === id }; }, macId);
    esit(JSON.stringify(sonra), JSON.stringify({ h: 4, ac: true }), 'seçilen 4 puan geçerli ve maç açıldı');
    dogrula(/4 PUAN/.test(await p.locator('.yz-mac .yz-ust-etiket').first().innerText()), 'maç başlığında 4 PUAN');
    // 2 set kazanınca biter; sonra aynı tur kilitli, final 6
    const r = await p.evaluate((id) => {
      _yz.siradaki = false;
      for (let i = 0; i < 2; i++) { yzMacSetGir(id, 'a', i); ['10', '10', '10'].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); yzMacSetGir(id, 'b', i); ['5', '5', '5'].forEach((v) => yzOkEkle(v)); yzGirisKaydet(); }
      const el = yzElemeHesapla(yzOku()), m = el.maclar.find((x) => x.id === id), fin = el.maclar.find((x) => x.asama === 'final' && x.turAd === 'Final');
      return { kaz: m.kazanan, p: m.puanA + '-' + m.puanB, kilit: yzAsamaBasladi(yzOku(), 'yari'), fin: fin && fin.hedef, sor: !!(yzOku().eleme.soruldu || {}).yari };
    }, macId);
    esit(JSON.stringify(r), JSON.stringify({ kaz: 'a', p: '4-0', kilit: true, fin: 6, sor: true }), '4 puanda bitti, yarı final kilitli, final 6');
    await p.screenshot({ path: 'tests/e2e/_cikti/184-mac.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h)); // yerel veri 5 MB kotayı aşıyor (bilinen yerel durum)
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('H=4/6 kuralı · programdan Doğrudan eleme ilk 4 + 4/4/6/6 + her tur sor · soru gelir, 4 puan seçilir, 2 setle biter · final 6');
  } finally {
    try {
      await p.evaluate(([y, g]) => { if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar()); _yz.kurulum = null;
        if (g && typeof yarismaProgramiAc === 'function') { yarismaProgramiAc(); setTimeout(() => { const c = window.confirm; window.confirm = () => true; try { ypGrupSil(g); } finally { window.confirm = c; } }, 800); } }, [yedek, progGid]);
      await p.waitForTimeout(2500);
    } catch (e) {}
    await ctx.close();
  }
}
