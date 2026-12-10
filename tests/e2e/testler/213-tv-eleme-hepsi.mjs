// 📺 TV eleme ekranında oynanabilir HER maç görünür (v543, 2026-12-10). Kullanıcı TV fotoğrafıyla: "eşleşme sonrası bazı kişilerin
// isimlerini puanlarını görebiliyoruz, bazılarını giremiyoruz — Erdem ve Nihal ilk başta çıkmamıştı". Sebep: TV yalnız SÜREN maçları
// (+ yay başına tek oynanabilir) kart yapıyordu; ikinci yarı final ancak başka ekrandan skor girilince çıkıyordu, TV tablosu dokunulmazdı.
// Senaryo fotoğraftaki gibi: 4 klasik (iki yarı final) + 3 makaralı (BAY + bir maç), yalnız ilk klasik yarı finale skor girilmiş.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/213-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => localStorage.getItem(yzAnahtar()));
    const sp = await p.evaluate(() => {
      const l = Object.keys(turnuvaDB.buyukler || {}).filter((ad) => !turnuvaDB.buyukler[ad].pasif).slice(0, 7);
      window.__yayYedek = l.map((ad) => turnuvaDB.buyukler[ad].yay);
      l.forEach((ad, i) => { turnuvaDB.buyukler[ad].yay = i >= 4 ? 'Makaralı' : 'Klasik'; });
      _kmListe = l.map((ad) => ({ g: 'buyukler', ad }));
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama'); yzCiz();
      return l.map((ad) => 'buyukler|' + ad);
    });
    esit(sp.length, 7, '7 sporcu');
    await p.evaluate(() => { yzKurAyar('tur', 'eleme'); });
    await p.evaluate((sp) => { yzKurAyar('kayit', false); const t = yzKurulumTaslak(); t.katilimci = sp.slice(); yzCiz(); }, sp);
    await p.locator('button', { hasText: 'Elemeyi başlat' }).click();
    // ilk klasik maçına bir set skor gir (diğerleri hiç başlamadı)
    const r = await p.evaluate(() => {
      _yz.siradaki = false; const el = yzElemeHesapla(yzOku()), oyn = el.maclar.filter((m) => m.oynanabilir);
      const k1 = oyn.find((m) => m.grup === 'Klasik'); yzMacSetGir(k1.id, 'a', 0); ['9', '9', '8'].forEach((v) => yzOkEkle(v)); yzGirisKaydet();
      return { oyn: oyn.map((m) => m.id), gruplar: oyn.map((m) => m.grup), k1: k1.id };
    });
    dogrula(r.oyn.length >= 3 && r.gruplar.filter((g) => g === 'Klasik').length >= 2, 'iki klasik + makaralı oynanabilir: ' + r.gruplar.join(','));
    await p.evaluate(() => yzTvAc()); await p.waitForTimeout(1200);
    const kartIdler = () => p.evaluate(() => [...document.querySelectorAll('.yz-tv-canli .yz-tv-mac')].map((k) => (/yzTvMacGir\('([^']+)'/.exec(k.innerHTML) || [])[1]));
    let ids = await kartIdler();
    dogrula(r.oyn.every((id) => ids.includes(id)), 'TV\'de oynanabilir her maç kart: beklenen ' + r.oyn.join(',') + ' gelen ' + ids.join(','));
    esit(ids[0], r.k1, 'süren maç en üstte');
    const tas = await p.evaluate(() => { const c = document.querySelector('.yz-tv-canli'); return { kayar: getComputedStyle(c).overflowY, sik: c.classList.contains('sik') }; });
    esit(tas.kayar, 'auto', 'kart sütunu kayar (alttaki kart kesilmez)'); esit(tas.sik, true, '3+ kartta sık görünüm');
    await p.screenshot({ path: O + 'tv.png' });
    // TV tablosunda başlamamış maça dokun → en üste gelir; kartına dokununca skor girişi açılır
    const hedef = r.oyn.find((id) => id !== r.k1);
    await p.locator('.yz-tv-br .yz-bm.oyn[onclick*="' + hedef + '"]').first().click();
    await p.waitForTimeout(400);
    ids = await kartIdler();
    esit(ids[0], hedef, 'tablodan dokunulan maç öne geldi');
    await p.locator('.yz-tv-canli .yz-tv-mac').first().locator('.yz-tv-mac-sat').first().click();
    await p.waitForTimeout(400);
    const g = await p.evaluate(() => _yz.giris && { mac: _yz.giris.mac || _yz.giris.macId || null, var: true });
    dogrula(g && g.var, 'karttan skor girişi açıldı');
    await p.screenshot({ path: O + 'giris.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('TV eleme: oynanabilir her maç kart (süren önce) · sütun kayar · tablodan dokununca öne gelir · karttan skor girişi');
  } finally {
    try { await p.evaluate((y) => { try { yzTvKapat(); } catch (e) {} const l = (_kmListe || []); (window.__yayYedek || []).forEach((v, i) => { const s = l[i] && turnuvaDB.buyukler[l[i].ad]; if (s) { if (v === undefined) delete s.yay; else s.yay = v; } }); if (y) localStorage.setItem(yzAnahtar(), y); else localStorage.removeItem(yzAnahtar()); _yz.tvOdak = null; }, yedek); } catch (e) {}
    await ctx.close();
  }
}
