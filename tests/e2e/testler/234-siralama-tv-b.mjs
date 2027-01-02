// v571 (2026-12-17) Sıralama Turu TV — kullanıcı ekran fotoğrafıyla "çok karışık bir arayüz ve çirkin" → 3 taslaktan "B olsun".
// Kontroller: tur sürerken TV tablo görünümü B düzeni (solda tablo, sağda kontrol sütunu); sütunda yalnız süre + Başlat, seri,
// Skor gir, sonraki seri, Mola · Hedef/Oyun · Daha; eski kontrol satırı yok; tabloda HEDEF sütunu yok (isim yanında), ORT (ok başı) var;
// ⋯ Daha paneli Tur / Ara / Süre / Sıralama ve gruplar / Ekran düğmelerini taşır, Esc ve arka plan kapatır; Skor gir çalışır;
// son seride "🏁 Turu bitir"; 1366×768 ve 1920×1080'de sütun taşmaz; tur bitince eski sonuç ekranı; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/234-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma');
    await p.waitForFunction(() => typeof yzAnahtar === 'function' && typeof yzBaslat === 'function', null, { timeout: 20000 });
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), liste: JSON.stringify(_kmListe), g: localStorage.getItem('dag_yz_tv_gorunum') }));
    await p.evaluate(() => {
      const tum = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) tum.push({ g, ad }); }));
      _kmListe = tum.slice(0, 6); localStorage.removeItem(yzAnahtar()); _yz.kurulum = null;
      const t = yzKurulumTaslak(); t.katilimci = _kmListe.map((s) => s.g + '|' + s.ad); t.kayit = false;
      yzBaslat(); localStorage.setItem('dag_yz_tv_gorunum', 'tablo'); localStorage.setItem('dag_yz_tv_v418', '1'); localStorage.setItem('dag_yz_tv_v470', '1');
      // ilk iki sporcu 1. seriyi girmiş olsun
      const o = yzOku(), d = o.durum; yzGuncelle((x) => { x.durum.katilimci.slice(0, 3).forEach((k, i) => { x[yzSKey(d.id, k)] = [[['X', '10', '9', '9', '8', '8'], ['10', '9', '9', '8', '7', '7'], ['9', '8', '8', '7', '6', '5']][i]]; }); });
      yzCiz();
    });
    // skor girişini gerçek fonksiyonla yap (yzSkorKaydet yoksa bu adım atlanır)
    await p.evaluate(() => yzTvAc()); await p.waitForSelector('#yz-tv.yzb .yzb-yan', { timeout: 15000 });
    await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(500);
    const b = await p.evaluate(() => {
      const yan = document.querySelector('#yz-tv .yzb-yan'), metin = (q) => [...document.querySelectorAll(q)].map((x) => x.textContent.trim());
      const th = metin('#yz-tv .yz-tablo thead th');
      const r = yan.getBoundingClientRect(), tv = document.getElementById('yz-tv').getBoundingClientRect();
      return { dug: metin('#yz-tv .yzb-yan .yz-tv-k'), eskiKontrol: document.querySelectorAll('#yz-tv .yz-tv-kontrol').length, hedefSut: th.includes('HEDEF'), ort: th.includes('ORT'), hdf: document.querySelectorAll('#yz-tv .yzb-hdf').length, sigdi: r.bottom <= tv.bottom + 1 && yan.scrollHeight <= yan.clientHeight + 1, kapat: !!document.querySelector('#yz-tv .yz-tv-kapat') };
    });
    dogrula(b.dug.some((x) => /Başlat/.test(x)) && b.dug.some((x) => /Skor gir/.test(x)) && b.dug.some((x) => /2\. seriye geç/.test(x)) && b.dug.some((x) => /Daha/.test(x)) && b.dug.some((x) => /Mola/.test(x)), 'sağ sütun düğmeleri: ' + b.dug.join(' | '));
    dogrula(b.dug.length <= 7, 'sağ sütunda en çok 7 düğme: ' + b.dug.length);
    esit(b.eskiKontrol, 0, 'eski kontrol satırı yok'); esit(b.hedefSut, false, 'HEDEF sütunu yok'); dogrula(b.ort, 'ORT sütunu var'); dogrula(b.hdf > 0, 'hedef isim yanında'); dogrula(b.sigdi, '1366×768 sütun sığıyor'); dogrula(b.kapat, 'kapat düğmesi');
    await p.screenshot({ path: O + '1-b-1366.png' });
    { const t0 = await p.evaluate(() => yzTvTema()); await p.evaluate(() => { if (yzTvTema() === 'kagit') yzTvTemaDegis(); }); await p.waitForTimeout(500); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(300); await p.screenshot({ path: O + '1-b-koyu.png' }); await p.evaluate((t0) => { if (yzTvTema() !== t0) yzTvTemaDegis(); }, t0); await p.waitForTimeout(300); }
    // v572 yeni bilgiler: FARK sütunu + öne çıkanlar kartı
    const yb = await p.evaluate(() => ({ fark: [...document.querySelectorAll('#yz-tv .yz-tablo thead th')].some((x) => x.textContent === 'FARK'), lider: !!document.querySelector('#yz-tv .yz-tablo .fark .lid'), one: (document.querySelector('#yz-tv .yzb-one') || {}).textContent || '' }));
    dogrula(yb.fark && yb.lider, 'FARK sütunu ve lider'); dogrula(/BU SERİNİN EN İYİSİ/.test(yb.one) && /54/.test(yb.one) && /EN ÇOK 10\+X/.test(yb.one), 'öne çıkanlar kartı: ' + yb.one);
    // v572 diğer TV görünümleri de sade: kontrol çubuğunda en çok 7 düğme (v701 Toplu gir) + Daha paneli açılır
    for (const g of ['perde', 'hatlar', 'sahne', 'kartlar']) {
      await p.evaluate((g) => yzTvGorunumSec(g, false), g); await p.waitForTimeout(2500);
      const r = await p.evaluate(() => { const k = document.querySelector('#yzp-kontrol, #yzh-kontrol, #yzs-kontrol, .yzik-alt'); return k ? { n: k.querySelectorAll('button').length, daha: !!k.querySelector('.yzb-daha-btn'), yazi: [...k.querySelectorAll('button')].map((b) => b.textContent.trim()).join(' | ') } : null; });
      dogrula(r && r.daha && r.n <= 8, g + ' sade kontrol: ' + JSON.stringify(r));
      await p.evaluate(() => document.querySelector('.yzb-daha-btn').click()); await p.waitForTimeout(400);
      dogrula(await p.evaluate(() => !!document.querySelector('#yz-tv > .yzb-daha')), g + ': Daha paneli açıldı');
      await p.screenshot({ path: O + 'g-' + g + '.png' });
      await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    }
    await p.evaluate(() => yzTvGorunumSec('tablo', false)); await p.waitForTimeout(800);
    // Daha paneli
    await p.locator('#yz-tv .yzb-daha-btn').click(); await p.waitForSelector('#yz-tv .yzb-daha', { timeout: 5000 });
    const dh = await p.evaluate(() => ({ bol: [...document.querySelectorAll('#yz-tv .yzb-daha section > small')].map((x) => x.textContent), dug: [...document.querySelectorAll('#yz-tv .yzb-daha .yz-tv-k')].map((x) => x.textContent.trim()) }));
    esit(dh.bol.join(','), 'TUR,ARA,SÜRE,SIRALAMA VE GRUPLAR,EKRAN', 'Daha bölümleri');
    for (const w of ['Sporcular', 'Seri ekle', 'Turu bitir', 'Tur menüsü', 'Kişisel hedefler', 'Video', 'sn', 'Büyük sayaç', 'Normal', 'Gerçek', 'İki perde', 'Tablo', 'Koyu']) dogrula(dh.dug.some((x) => w === 'Koyu' ? /Koyu|Açık/.test(x) : x.includes(w)), 'Daha panelinde: ' + w);
    await p.screenshot({ path: O + '2-daha.png' });
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    esit(await p.locator('#yz-tv .yzb-daha').count(), 0, 'Esc paneli kapatır'); esit(await p.locator('#yz-tv').count(), 1, 'Esc TV\'yi kapatmadı');
    await p.locator('#yz-tv .yzb-daha-btn').click(); await p.locator('#yz-tv .yzb-daha-arka').click({ position: { x: 40, y: 300 } }); await p.waitForTimeout(300);
    esit(await p.locator('#yz-tv .yzb-daha').count(), 0, 'arka plana dokununca kapanır');
    // Skor gir → giriş penceresi açılır
    await p.locator('#yz-tv .yzb-skor').first().click(); await p.waitForTimeout(600);
    dogrula(await p.evaluate(() => !!_yz.giris || !!document.querySelector('.yz-giris, #yz-giris')), 'Skor gir penceresi açıldı');
    await p.evaluate(() => { try { yzGirisKapat && yzGirisKapat(); } catch (e) { } _yz.giris = null; const g = document.querySelector('#yz-giris'); if (g) g.remove(); });
    // son seri → Turu bitir
    await p.evaluate(() => { yzGuncelle((x) => { x.durum.seri = yzFormat(x.durum).seri - 1; }); yzTvCiz(); }); await p.waitForTimeout(300);
    dogrula(await p.evaluate(() => [...document.querySelectorAll('#yz-tv .yzb-yan .yz-tv-k')].some((x) => /Turu bitir/.test(x.textContent))), 'son seride Turu bitir');
    // TV boyu
    await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(400); await p.setViewportSize({ width: 1920, height: 1080 }); await p.evaluate(() => yzTvCiz()); await p.waitForTimeout(500);
    dogrula(await p.evaluate(() => { const y = document.querySelector('#yz-tv .yzb-yan'); return y.scrollHeight <= y.clientHeight + 1; }), '1920×1080 sütun sığıyor');
    await p.screenshot({ path: O + '3-tv-1920.png' });
    await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await p.waitForTimeout(400); await p.setViewportSize({ width: 1366, height: 768 });
    // tur bitince eski sonuç ekranı (B düzeni yok)
    await p.evaluate(() => { yzGuncelle((x) => { x.durum.asama = 'bitti'; x.durum.bitis = Date.now(); }); yzTvCiz(); }); await p.waitForTimeout(400);
    esit(await p.evaluate(() => document.getElementById('yz-tv').classList.contains('yzb')), false, 'sonuç ekranı eski düzende');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('B düzeni · sağ sütun · Daha paneli (5 bölüm) · Esc · Skor gir · Turu bitir · 1366/1920 · sonuç ekranı');
  } finally {
    try { await p.evaluate(() => { try { yzTvKapat(); } catch (e) { } }); if (yedek) await p.evaluate((y) => { if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); _kmListe = JSON.parse(y.liste); if (y.g) localStorage.setItem('dag_yz_tv_gorunum', y.g); else localStorage.removeItem('dag_yz_tv_gorunum'); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
