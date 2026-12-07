// Karışık Sınıf › Oyunlar › ⚔️ Düello Arena 3.0 (2026-12-08, v521). Kullanıcı: "eşleşmelere tema, karakter; üç kişiyse üçlü takım
// halinde başka biriyle ya da birebir gibi seçenekler; 3'e 3 ise ortak canavarlardan üç tanesini karşıya ver (bağlantılı olsun);
// görevler ver ama açıp kapatabilelim — ör. 3. ya da 4. seride tek atarsanız karşıya vereceğiniz hasar ×1,30 artar".
// v524 4.0: tek büyük maç + kuyruk, iki taraf girince ÇARPIŞMA (hazır rozeti), geri al hazırlığı kaldırır.
// Kontroller: görev kuralları (saf); görev ×1,3 hasar + açılıp kapanma; 3'e 3 otomatik denk takım, sıra takımda döner, can ×3;
// canavarlara karşı (Ortak Canavar çizimi, canavar kendi saldırır, ok sayısı dersinki, düşen canavar sıradan çıkar); 1'e 1 bozulmadı;
// karakter seçimi + sahne seçimi; takım şampiyonu; 1280 ve 390 px'te yana taşma yok; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/199-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    // --- saf görev kuralları
    const g = await p.evaluate(() => {
      const G = {}; KM_ARENA_GOREVLER.forEach((x) => { G[x.id] = x.test; });
      return [G.tek(['9', '7', '3']), G.tek(['9', '8', '3']), G.tek(['9', 'M', '3']), G.cift(['X', '8', '2']), G.cift(['10', '7', '2']),
        G.seviye(['7', '8', '9'], 7), G.seviye(['7', '6', '9'], 7), G.seviye(['5', '6', '5'], 5), G.ortaya(['X', '2', '1']), G.ortaya(['9', '9', '9']),
        G.ikiz(['9', '9', '1']), G.ikiz(['M', 'M', '1']), G.iskasiz(['1', '2', '3']), G.iskasiz(['9', 'M', '9']), G.merdiven(['5', '7', '7']), G.merdiven(['7', '5', '9'])].map((v) => v ? 1 : 0).join('');
    });
    esit(g, '1001010110101010', 'görev kuralları (tek/çift/seviye/ortaya/ikiz/ıskasız/merdiven)');
    const esik = await p.evaluate(() => [kmArenaUyeEsik('bot:dengeli'), kmArenaCarpanYazi(1.3), kmArenaCarpanYazi(2)].join('|'));
    esit(esik, '7|×1,3|×2', 'bot eşiği 7, çarpan yazısı');
    // görev ×1,3: aynı oklar, görev açık/kapalı
    const carp = await p.evaluate(() => {
      localStorage.removeItem('dag_arena_ayar_v1'); _kmArenaAyar = null;
      const a = kmArenaAyar(); a.gorevTurlar = [1]; a.gorevler = { tek: 1 }; a.gorevCarpan = 1.3;
      const yap = () => { const m = kmArenaMacAlanSifirla({ aIndex: 0, bIndex: 1, durum: 'etkin' }); m.nesil = 4; return kmArenaSeriPlani(m, 0, true, ['9', '7', '3'], 3); };
      const p1 = yap(); a.gorevAcik = false; const p2 = yap(); a.gorevAcik = true; a.gorevler = { cift: 1 }; const p3 = yap();
      const top = (pl) => pl.hasarlar.reduce((t, x) => t + x, 0);
      return { acik: top(p1), kapali: top(p2), tutmadi: top(p3), gorev: p1.gorev && p1.gorev.id, tamam: p1.gorevTamam, t3: p3.gorevTamam };
    });
    dogrula(carp.gorev === 'tek' && carp.tamam === true && carp.t3 === false, 'görev seçildi, tutunca tamam, tutmayınca değil: ' + JSON.stringify(carp));
    dogrula(Math.abs(carp.acik / carp.kapali - 1.3) < 0.12, 'görev tutunca hasar ×1,3 (' + carp.acik + ' / ' + carp.kapali + ')');
    esit(carp.tutmadi, carp.kapali, 'görev tutmazsa ceza yok (hasar aynı)');
    // --- sahne: 6 sporcu, Düello Arena
    await p.evaluate(() => {
      localStorage.removeItem('dag_arena_ayar_v1'); _kmArenaAyar = null;
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 6); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('arena');
    });
    await p.waitForSelector('.km-arena-kurulum', { timeout: 30000 });
    esit(await p.locator('.km-arena-kurulum .km-arena-kur-satir').first().locator('.km-arena-cip').count(), 4, 'maç türü: 1\'e 1 / 2\'ye 2 / 3\'e 3 / canavar');
    // --- 3'e 3
    await p.evaluate(() => { kmArenaModSec('takim3'); kmOyunArenaOtomatikEslestir(); });
    const t3 = await p.evaluate(() => ({ n: _kmOyunArenaEslesmeler.length, a: _kmOyunArenaEslesmeler[0].a.length, b: _kmOyunArenaEslesmeler[0].b.length, etiket: document.querySelector('.km-arena-liste').textContent }));
    dogrula(t3.n === 1 && t3.a === 3 && t3.b === 3, '6 kişi → bir 3\'e 3 maç: ' + JSON.stringify(t3));
    await p.screenshot({ path: O + '1-kurulum-3e3.png' });
    await p.evaluate(() => kmOyunArenaTuruBaslat());
    await p.waitForSelector('.km-arena-mac-kart.takim-kart', { timeout: 10000 });
    const m0 = await p.evaluate(() => { const m = _kmOyunArenaMaclar[0]; return { max: m.maxCan, a: m.aCan, akt: _kmOyunAktifIndex === m.aTakim[0], uye: document.querySelectorAll('#km-arena-saha-0 .km-arena-uye').length }; });
    dogrula(m0.max === 390 && m0.a === 390 && m0.akt && m0.uye === 6, 'takım canı 3×130, ilk atan A1, sahada 6 okçu: ' + JSON.stringify(m0));
    const seri = (oklar) => p.evaluate(async (oklar) => {
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 300 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_kmOyunArenaMesgulSayisi) bos++; else bos = 0; }
      const m = _kmOyunArenaMaclar[_kmOyunArenaAktifMac]; return { aCan: m.aCan, bCan: m.bCan, aSira: m.aSira, bSira: m.bSira, sira: m.siradaki, akt: _kmOyunAktifIndex, a: m.aTakim, b: m.bTakim, durum: m.durum };
    }, oklar);
    // v524 ÇARPIŞMA: A1 girince kimse vurulmaz, A HAZIR; B1 girince iki tarafın okları birlikte uçar
    let r = await seri(['9', '9', '8']);
    dogrula(r.bCan === 390 && r.aCan === 390 && r.aSira === 1 && r.sira === 'b' && r.akt === r.b[0], 'A1 girdi → kimse vurulmadı, A sırası A2, şimdi B1: ' + JSON.stringify(r));
    dogrula(await p.isVisible('.km-arena-hazir.a') && /hazır/.test(await p.textContent('.km-arena-sira-buyuk')), 'A tarafında ✓ HAZIR, altta "hazır — oklar birlikte uçacak"');
    await p.screenshot({ path: O + '1b-hazir.png' });
    r = await seri(['7', '7', '6']);
    dogrula(r.aCan < 390 && r.bCan < 390 && r.bSira === 1 && r.sira === 'a' && r.akt === r.a[1], 'B1 girdi → çarpışma: iki taraf da hasar aldı, sıra A2: ' + JSON.stringify(r));
    esit(await p.locator('.km-arena-hazir').count(), 0, 'çarpışmadan sonra hazır rozeti yok');
    dogrula(await p.isVisible('#km-arena-saha-0 .km-arena-uye.sirada'), 'sahada sıradaki okçu işaretli');
    // görev şeridi (3. seri) kartta
    await p.evaluate(() => { const a = kmArenaAyar(); a.gorevAcik = true; a.gorevTurlar = [2]; a.gorevler = { tek: 1, cift: 1 }; kmOyunArenaCiz(); });
    dogrula(/GÖREV · 2\. seri/.test(await p.textContent('.km-arena-mac-kart')), 'kartta görev şeridi (2. seri)');
    await p.screenshot({ path: O + '2-takim-gorev.png' });
    await p.evaluate(() => { kmArenaGorevAcKapa(); });
    esit(await p.locator('.km-arena-gorev.aktif').count(), 0, 'görevler kapatılınca şerit yok');
    // ikisinin de canı 1: A2 girer (maç bitmez), B2 girer → ikisi de düşer → o turda çok hasar veren (A) kazanır
    await p.evaluate(() => { _kmOyunArenaMaclar[0].aCan = 1; _kmOyunArenaMaclar[0].bCan = 1; });
    r = await seri(['9', '8', '7']);
    dogrula(r.durum !== 'bitti' && r.bCan === 1 && r.sira === 'b', 'canı az olsa da tek taraf girince maç bitmez: ' + JSON.stringify(r));
    r = await seri(['3', '2', 'M']);
    esit(r.durum, 'bitti', 'iki taraf da girince maç bitti');
    esit(await p.evaluate(() => _kmOyunArenaMaclar[0].kazanan), 'a', 'ikisi de düştü → o turda çok hasar veren A kazandı');
    await p.waitForTimeout(400);
    dogrula(await p.isVisible('#km-oyun-arena-tur-sonu .km-arena-sampiyon-takim'), 'takım şampiyonu ekranı (üç avatar)');
    await p.screenshot({ path: O + '3-sampiyon.png' });
    // --- canavarlara karşı
    await p.evaluate(() => { kmOyunArenaYenidenEslestir(); kmArenaModSec('canavar'); kmArenaAyarSec('cnvKisi', 3); kmOyunArenaOtomatikEslestir(); });
    const cv = await p.evaluate(() => ({ n: _kmOyunArenaEslesmeler.length, b: _kmOyunArenaEslesmeler.map((e) => e.b.join(',')), not: !!document.querySelector('.km-arena-cnv-not') }));
    dogrula(cv.n === 2 && cv.b.every((x) => x.split(',').length === 3 && /^bot:denk:/.test(x)) && cv.b[0] !== cv.b[1] && cv.not, '6 kişi → 2 takım, karşılarında 3\'er farklı Ortak Canavar: ' + JSON.stringify(cv));
    await p.evaluate(() => kmOyunArenaTuruBaslat());
    await p.waitForSelector('#km-arena-saha-0 .km-arena-cnv', { timeout: 10000 });
    const cz = await p.evaluate(() => ({ cnv: document.querySelectorAll('.km-arena-cnv').length, ic: document.querySelector('#km-arena-saha-0 .km-arena-cnv-govde').innerHTML.length, defs: !!document.querySelector('#kar-cnv-defs linearGradient'), bb: (() => { const b = document.querySelector('#km-arena-saha-0 .km-arena-cnv-govde').getBoundingClientRect(); return Math.round(b.width) + 'x' + Math.round(b.height); })() }));
    dogrula(cz.cnv === 3 && cz.ic > 400 && cz.defs, 'canavarlar Ortak Canavar çizimiyle (renk tanımları kopyalandı): ' + JSON.stringify(cz));
    await p.screenshot({ path: O + '4-canavar.png' });
    await p.evaluate(() => { _kmOyunOkSayisi = 3; });
    r = await seri(['8', '8', '8']);
    dogrula(r.sira === 'b', 'çocuk attı, sıra canavarda');
    await p.waitForFunction(() => { const m = _kmOyunArenaMaclar[0]; return m.siradaki === 'a' && !_kmOyunArenaMesgulSayisi; }, null, { timeout: 15000 });
    const sald = await p.evaluate(() => { const m = _kmOyunArenaMaclar[0]; return { aCan: m.aCan, bOk: m.bOk, bSira: m.bSira }; });
    dogrula(sald.bOk === 3 && sald.bSira === 1, 'canavar kendisi saldırdı, dersin ok sayısı kadar (3) ve sıra sonraki canavarda: ' + JSON.stringify(sald));
    const dus = await p.evaluate(() => { const m = _kmOyunArenaMaclar[0]; m.bCan = Math.round(m.maxCan * 0.6); kmArenaSiraDuzelt(m, 'b'); kmOyunArenaCiz(); return { d2: kmArenaUyeDustu(m, 'b', 2), d1: kmArenaUyeDustu(m, 'b', 1), yenik: document.querySelectorAll('#km-arena-saha-0 .km-arena-cnv.yenildi').length }; });
    dogrula(dus.d2 && !dus.d1 && dus.yenik === 1, 'can %60 → arkadaki canavar devrildi: ' + JSON.stringify(dus));
    // --- 1'e 1 hâlâ çalışır + karakter + sahne
    await p.evaluate(() => { kmOyunArenaYenidenEslestir(); kmArenaModSec('tekli'); kmArenaAyarSec('sahne', 'uzay'); });
    await p.evaluate(() => { kmArenaKarakterModTikla(); kmOyunArenaHavuzTikla(0); });
    dogrula(await p.isVisible('.km-arena-karakter-secici'), 'karakter seçici açıldı');
    await p.screenshot({ path: O + '5-karakter.png' });
    const kr = await p.evaluate(() => { kmArenaKarakterSec('okcu-e-tilki'); const s = _kmOyunRosterCache[0]; kmArenaKarakterModTikla(); return _kmOyunArenaKarakterAta(s); });
    esit(kr, 'okcu-e-tilki', 'seçilen karakter kaydedildi');
    await p.evaluate(() => { kmOyunArenaOtomatikEslestir(); kmOyunArenaTuruBaslat(); });
    const tk = await p.evaluate(() => ({ n: _kmOyunArenaMaclar.length, tek: _kmOyunArenaMaclar.every((m) => m.aTakim.length === 1 && m.maxCan === 130), sahne: kmArenaSahneAdi(0), takimKart: document.querySelectorAll('.takim-kart').length }));
    dogrula(tk.n === 3 && tk.tek && tk.sahne === 'uzay' && tk.takimKart === 0, '1\'e 1: 3 düello, can 130, uzay sahnesi: ' + JSON.stringify(tk));
    r = await seri(['10', '9', '9']);
    dogrula(r.bCan === 130 && r.sira === 'b', '1\'e 1: A girdi, hazır, sıra B');
    r = await seri(['8', '8', '8']);
    dogrula(r.bCan < 130 && r.aCan < 130 && r.sira === 'a', '1\'e 1 çarpışma: iki taraf da hasar aldı');
    esit(await p.locator('.km-arena-mac-kart').count(), 1, 'tek büyük maç kartı');
    esit(await p.locator('.km-arena-kuyruk-cip').count(), 3, 'altta 3 maçlık kuyruk');
    // başka maçtaki çocuğa skor girilince o maç öne gelir
    await p.evaluate(() => { _kmOyunAktifIndex = _kmOyunArenaMaclar[2].aIndex; });
    r = await seri(['7', '7', '7']);
    esit(await p.evaluate(() => _kmOyunArenaAktifMac), 2, 'skor girilen çocuğun maçı (3.) öne geldi');
    dogrula(await p.isVisible('.km-arena-hazir.a'), '3. maçta A hazır');
    // geri al: hazır olan seri silinince hazırlık kalkar, sıra geri döner
    await p.evaluate(() => { window.confirm = () => true; kmOyunSonGirisiGeriAl(); });
    const ga = await p.evaluate(() => { const m = _kmOyunArenaMaclar[2]; return { b: m.bekleyen, s: m.siradaki }; });
    dogrula(!ga.b && ga.s === 'a', 'geri al → hazırlık kalktı, sıra yine A: ' + JSON.stringify(ga));
    await p.screenshot({ path: O + '6-tekli-uzay.png' });
    // --- telefon
    for (const w of [1280, 390]) {
      await p.setViewportSize({ width: w, height: w > 500 ? 720 : 844 }); await p.waitForTimeout(300);
      await p.evaluate(() => { kmOyunArenaYenidenEslestir(); kmArenaModSec('takim3'); });
      const tas = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      dogrula(tas <= 1, w + ' px kurulumda yana taşma yok (' + tas + ')');
      await p.screenshot({ path: O + '7-kurulum-' + w + '.png' });
      await p.evaluate(() => { kmOyunArenaOtomatikEslestir(); kmOyunArenaTuruBaslat(); });
      const tas2 = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      dogrula(tas2 <= 1, w + ' px takım kartında yana taşma yok (' + tas2 + ')');
      await p.screenshot({ path: O + '8-takim-' + w + '.png' });
    }
    esit(hatalar.length, 0, 'sayfa hatası yok: ' + hatalar.join(' | '));
    log('Düello Arena 3.0 tamam');
  } finally {
    try { await p.evaluate((y) => { localStorage.removeItem('dag_arena_ayar_v1'); _kmArenaAyar = null; if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); } }, yedek); } catch (e) {}
    await ctx.close();
  }
}
