// ⚔️ Eleme 2.0 (v545, 2026-12-10). Kullanıcı: "eleme kısmının görünümlerini, eşleşmelerini geliştirelim; elenenler arasından da
// yenenler olabilir" → taslaktan "üçünü de koy": bağlantı çizgili tablo + şampiyon sütunu, telefonda tur sekmeleri, ✋ elle eşleşme,
// 🎲 TV kura açılışı, ↔️ tekrar eşleşme önleme, 🔁 elenenler: 🏅 Elenenler şampiyonu (A) · ↩️ İkinci şans (B) · 🔢 Her yer için maç (C).
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 });
  const O = 'tests/e2e/_cikti/215-';
  let yedek = null, sonEs = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => { window.__sonEs = localStorage.getItem('dag_yz_son_esles'); return localStorage.getItem(yzAnahtar()); });
    const sp = await p.evaluate(() => {
      const l = Object.keys(turnuvaDB.buyukler || {}).filter((ad) => !turnuvaDB.buyukler[ad].pasif).slice(0, 8);
      window.__yayYedek = l.map((ad) => turnuvaDB.buyukler[ad].yay);
      l.forEach((ad) => { turnuvaDB.buyukler[ad].yay = 'Klasik'; });
      _kmListe = l.map((ad) => ({ g: 'buyukler', ad }));
      localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_son_esles'); _yz.kurulum = null; yzModAyarla('siralama'); yzCiz();
      return l.map((ad) => 'buyukler|' + ad);
    });
    esit(sp.length, 8, '8 sporcu');
    await p.evaluate(() => { yzKurAyar('tur', 'eleme'); });
    await p.evaluate((sp) => { yzKurAyar('kayit', false); const t = yzKurulumTaslak(); t.katilimci = sp.slice(); yzCiz(); }, sp);
    dogrula(await p.locator('.yz-eleme-ayar button', { hasText: '↩️ İkinci şans' }).count() === 1, 'kurulumda "Elenenler ne olsun?" çipleri');
    await p.locator('button', { hasText: 'Elemeyi başlat' }).click();
    await p.waitForTimeout(500);

    // 1) yeni tablo: çizgi sınıfları + şampiyon sütunu
    const g = await p.evaluate(() => ({ cift: document.querySelectorAll('.yz-br-kol.cift').length, kupa: !!document.querySelector('.yz-br-kupa'), es: !!document.querySelector('.yz-es-serit'), sira: document.querySelectorAll('.yz-bm-rz.sira').length }));
    dogrula(g.cift >= 2 && g.kupa, 'bağlantı çizgili sütunlar + şampiyon kutusu: ' + JSON.stringify(g));
    dogrula(g.es, '✋ Eşleşmeyi düzenle şeridi'); esit(g.sira, 1, 'tek SIRADAKİ rozeti');

    // 2) ✋ elle eşleşme: ilk iki maçın b tarafları yer değiştirir, tohum numaraları aynı kalır
    const once = await p.evaluate(() => { const el = yzElemeHesapla(yzOku()); return { b0: el.maclar[0].b, b1: el.maclar[1].b, s0: el.seedOf[el.maclar[0].b] }; });
    await p.evaluate(() => yzEsDuzenAc(true));
    await p.locator('.yz-bm-s.duzen').nth(1).click(); await p.waitForTimeout(150);
    await p.locator('.yz-bm-s.duzen').nth(3).click(); await p.waitForTimeout(300);
    const sonra = await p.evaluate(() => { const el = yzElemeHesapla(yzOku()); return { b0: el.maclar[0].b, b1: el.maclar[1].b, s1: el.seedOf[el.maclar[1].b] }; });
    dogrula(sonra.b0 === once.b1 && sonra.b1 === once.b0, 'elle düzen: iki sporcu yer değiştirdi');
    esit(sonra.s1, once.s0, 'tohum numarası değişmedi');
    await p.screenshot({ path: O + 'duzen.png' });
    await p.evaluate(() => yzEsDuzenAc(false));

    // yardımcı: modu ayarla, tüm maçları "a kazanır" (koç kararı) ile bitir
    const oyna = (mod) => p.evaluate((mod) => {
      yzGuncelle((x) => { Object.keys(x).forEach((a) => { if (a.indexOf('m_') === 0) delete x[a]; }); x.eleme.elenen = mod; delete x.eleme.duzen; });
      const id = yzOku().eleme.id; let sayac = 0;
      for (;;) {
        const el = yzElemeHesapla(yzOku()), m = el.maclar.concat(el.ekMaclar || []).find((x) => x.oynanabilir);
        if (!m || ++sayac > 60) break;
        yzGuncelle((x) => { x[yzMacKey(id, m.id)] = { elle: 'a' }; });
      }
      const el = yzElemeHesapla(yzOku());
      return { bitti: el.bitti, ek: (el.ekMaclar || []).length, yerler: el.yerler.map((y) => y.yer), kisi: new Set(el.yerler.map((y) => y.k)).size, unvan: (el.unvan || []).map((u) => u.metin), bronz: !!el.bronzMac, gruplar: (el.ek || []).map((x) => x.baslik) };
    }, mod);

    // 3) C — her yer için maç: 5.–8. (2 + 1) ve 7. yer maçı → herkesin derecesi 1..8
    let r = await oyna('yer');
    esit(r.ek, 4, 'C: 4 yer maçı'); dogrula(r.bitti, 'C: eleme bitti');
    esit(r.yerler.join(','), '1,2,3,4,5,6,7,8', 'C: herkesin kesin derecesi'); esit(r.kisi, 8, 'C: 8 farklı sporcu');
    await p.evaluate(() => { _yz.aktifMac = null; yzCiz(); }); await p.waitForTimeout(300);
    await p.screenshot({ path: O + 'yer.png', fullPage: true });

    // 4) B — ikinci şans: normal bronz yok, iki bronz (judo usulü), 2 ikinci şans + 2 bronz maçı
    r = await oyna('ikinci');
    esit(r.ek, 4, 'B: 4 ek maç'); esit(r.bronz, false, 'B: normal bronz maçı yok'); dogrula(r.bitti, 'B: eleme bitti');
    esit(r.yerler.filter((y) => y === 3).length, 2, 'B: iki bronz madalya');

    // 5) A — elenenler şampiyonu
    r = await oyna('tablo');
    esit(r.ek, 3, 'A: elenenler tablosunda 3 maç'); dogrula(r.unvan.includes('Elenenler şampiyonu'), 'A: Elenenler şampiyonu unvanı');
    dogrula(r.yerler.includes(3), 'A: normal bronz yine oynandı');

    // 6) eleme ekranı şeridi + biten elemenin eşleşmeleri saklanır → ↔️ tekrar önleme
    await p.evaluate(() => { _yz.aktifMac = null; yzCiz(); }); await p.waitForTimeout(300);
    dogrula(await p.evaluate(() => !!localStorage.getItem('dag_yz_son_esles')), 'biten elemenin eşleşmeleri saklandı');
    const t = await p.evaluate(() => {
      localStorage.setItem('dag_yz_tekrar', '1');
      const e = yzOku().eleme, x = { id: 'yeni-test', tohumlar: e.tohumlar.slice() }; yzTekrarOnle(x);
      const onceki = new Set(JSON.parse(localStorage.getItem('dag_yz_son_esles')).p), n = 8, sl = x.duzen || yzTohum(n).map((s) => x.tohumlar[s - 1]);
      let cakisma = 0; for (let i = 0; i < n / 2; i++) if (onceki.has([sl[2 * i], sl[2 * i + 1]].sort().join('~'))) cakisma++;
      return { degisen: (x.tekrarOnlendi || []).length, cakisma };
    });
    dogrula(t.degisen > 0, 'tekrar önleme eşleşmeyi değiştirdi'); esit(t.cakisma, 0, 'yeni ilk turda geçen elemenin eşleşmesi yok');

    // 7) mod şeridinden değiştirme (girilmiş skor yoksa onaysız)
    await p.evaluate(() => { yzGuncelle((x) => { Object.keys(x).forEach((a) => { if (a.indexOf('m_') === 0) delete x[a]; }); x.eleme.elenen = 'yok'; }); _yz.aktifMac = null; yzCiz(); });
    await p.locator('.yz-elenen-serit button', { hasText: '🔢 Her yer için maç' }).click(); await p.waitForTimeout(300);
    esit(await p.evaluate(() => yzOku().eleme.elenen), 'yer', 'şeritten mod değişti');

    // 8) 🎲 TV kura açılışı
    await p.evaluate(() => yzKuraTv()); await p.waitForTimeout(3500);
    esit(await p.locator('.yz-tv-kura .yz-tv-kura-mac').count(), 4, 'TV kura: 4 ilk tur eşleşmesi');
    await p.screenshot({ path: O + 'kura.png' });
    await p.locator('.yz-tv-kura .yz-tv-kapat').click(); await p.waitForTimeout(300);
    esit(await p.locator('.yz-tv-kura').count(), 0, 'kura perdesi kapandı');
    dogrula(await p.locator('#yz-tv .yz-br-kupa').count() >= 1, 'TV tablosunda şampiyon sütunu');
    await p.evaluate(() => yzTvKapat());

    // 9) telefonda tur sekmeleri, yana taşma yok
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => { _yz.brTam = false; _yz.brSekme = null; yzCiz(); }); await p.waitForTimeout(500);
    const tel = await p.evaluate(() => ({ sekme: document.querySelectorAll('.yz-br-sekme').length, tasma: document.documentElement.scrollWidth - innerWidth, bracket: !!document.querySelector('.yz-kart .yz-bracket') }));
    dogrula(tel.sekme >= 4, 'telefon: tur sekmeleri (' + tel.sekme + ')'); dogrula(tel.tasma <= 1, 'telefon: yana taşma yok (' + tel.tasma + ')'); esit(tel.bracket, false, 'telefon: geniş tablo gizli');
    await p.locator('.yz-br-sekme', { hasText: 'Elenenler' }).click(); await p.waitForTimeout(300);
    dogrula(await p.locator('.yz-br-tel .yz-br-tel-ad').count() >= 3, 'telefon: Elenenler sekmesinde yer maçları');
    await p.evaluate(() => document.querySelector('.yz-br-sekmeler').scrollIntoView()); await p.screenshot({ path: O + 'tel.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('Eleme 2.0: çizgili tablo + şampiyon · elle eşleşme · C 1..8 · B iki bronz · A elenenler şampiyonu · tekrar önleme · TV kura · telefon sekmeleri');
  } finally {
    try { await p.evaluate((y) => { try { yzTvKapat(); } catch (e) {} const l = (_kmListe || []); (window.__yayYedek || []).forEach((v, i) => { const s = l[i] && turnuvaDB.buyukler[l[i].ad]; if (s) { if (v === undefined) delete s.yay; else s.yay = v; } }); if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar()); if (window.__sonEs) localStorage.setItem('dag_yz_son_esles', window.__sonEs); else localStorage.removeItem('dag_yz_son_esles'); _yz.brTam = false; }, yedek); } catch (e) {}
    await ctx.close();
  }
}
