// 🧹 Yalın yarışma + yoklama (2026-12-17, v562). Kullanıcı: "karışık sınıfı biraz daha düzeltelim" → 11 madde → "YAP HEPSINI".
// Ders saati kartı (başlıyor → Başlat / açık ders → önce bitir / bitiş geçti → Dersi bitir, Şimdi değil susturur), yoklamada
// "Bu derse kayıtlı" + "Ders dışı gelenler" ve "yalnız bugün / bu derse kaydet" sorusu, yeni ders penceresinde Elle seç;
// yarışma turu: tek başlık (kırıntı yok), kartta ⋯ ve alttaki 6 düğme yok, hepsi üst ⋯ › "Bu tur", süre kutusu yalnız süre
// çalışırken, derste/turda sayıları ayrı, eski düzende eski ekran. Saat sabitlenir (17:35); tur ve ders kaydı sonda geri yüklenir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  await p.route('**/api/antrenman-programi/*/katilimci**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{"applied":true}' }));
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), liste: JSON.stringify(_kmListe), hat: localStorage.getItem(kmHatAnahtari()), slot: localStorage.getItem(kmDersSlotAnahtar()), sus: localStorage.getItem('dag_km_ds_sustur'), masa: localStorage.getItem('dag_yz_masa') }));
    await p.clock.setFixedTime(new Date('2026-12-17T17:35:00'));
    // ---- ders saati kararı (saf hesap)
    const k = await p.evaluate(() => {
      const sl = [{ id: 'a', gunler: [new Date().getDay()], baslangicSaat: '17:30', bitisSaat: '18:45', grup: 'Zirve', katilimcilar: [] }];
      localStorage.removeItem(kmDersSlotAnahtar()); localStorage.removeItem('dag_km_ds_sustur');
      const bos = _kmListe; _kmListe = [];
      const r = { once: (kmDersSaatiKarar(sl, 17 * 60 + 10) || {}).tur, basla: (kmDersSaatiKarar(sl, 17 * 60 + 20) || {}).tur, gec: kmDersSaatiKarar(sl, 18 * 60 + 5), simdi: kmDersSaatiKarar(sl, 17 * 60 + 35) };
      _kmListe = bos; r.acik = kmDersSaatiKarar(sl, 17 * 60 + 35).acik;
      localStorage.setItem(kmDersSlotAnahtar(), JSON.stringify({ id: 'a', grup: 'Zirve', bas: '17:30', bit: '18:45', tarih: bugunISO(), katilimcilar: [] }));
      r.bitir = (kmDersSaatiKarar(sl, 18 * 60 + 55) || {}).tur; r.icinde = kmDersSaatiKarar(sl, 17 * 60 + 40);
      kmDersSaatiSustur('bitir|a'); r.sus = kmDersSaatiKarar(sl, 18 * 60 + 55);
      localStorage.removeItem(kmDersSlotAnahtar()); localStorage.removeItem('dag_km_ds_sustur');
      return { once: r.once || null, basla: r.basla, gec: r.gec, simdiBasladi: r.simdi.basladi, acik: r.acik, bitir: r.bitir, icinde: r.icinde, sus: r.sus };
    });
    esit(k.once, null, '20 dk önce kart yok'); esit(k.basla, 'basla', '10 dk önce başlıyor'); esit(k.gec, null, '35 dk sonra kart yok');
    dogrula(k.simdiBasladi && k.acik > 0, 'başladı + açık ders'); esit(k.bitir, 'bitir', 'bitiş geçince Dersi bitir'); esit(k.icinde, null, 'bağlı ders sürerken kart yok'); esit(k.sus, null, 'Sonra susturur');
    // ---- ana ekran kartı (17:35, açık ders var → önce bitir)
    await p.evaluate(() => kmGeri()); await p.waitForTimeout(400);
    const sl = await p.evaluate(() => kmProgramSlotlariGetir().then((s) => kmBugunDersleri(s).some((x) => { const d = 17 * 60 + 35; return d >= x.bas - 15 && d < x.bas + 30; })));
    if (sl) {
      await p.waitForSelector('#ks-ders-saati .kds[data-kds="basla"]', { timeout: 8000 });
      dogrula(/Açık dersi bitir/.test(await p.textContent('#ks-ders-saati')), 'açık ders varken üzerine yazmadan önce bitirmeyi önermeli');
      await p.locator('#ks-ders-saati .kds-btn', { hasText: 'Şimdi değil' }).click(); await p.waitForTimeout(400);
      esit(await p.locator('#ks-ders-saati .kds').count(), 0, 'Şimdi değil kartı kapatır');
    } else log('(yerel programda 17:30 civarı ders yok — ana ekran kartı atlandı)');
    // ---- yoklama: bağlı ders, ilk 3 kayıtlı → ders dışı bölümü
    await p.evaluate(() => localStorage.setItem(kmDersSlotAnahtar(), JSON.stringify({ id: 'x', grup: 'Zirve', bas: '17:30', bit: '18:45', tarih: bugunISO(), katilimcilar: _kmListe.slice(0, 3) })));
    await p.evaluate(() => ksAc('yoklama')); await p.waitForSelector('.ks-liste .ks-sat', { timeout: 10000 });
    const y = await p.evaluate(() => ({ bas: [...document.querySelectorAll('.ks-bolum span:first-child')].map((x) => x.textContent), ph: document.getElementById('ks-ara').placeholder, n: _kmListe.length }));
    dogrula(/BU DERSE KAYITLI/.test(y.bas[0]) && (y.n <= 3 || /DERS DIŞI GELENLER · /.test(y.bas[1] || '')), 'yoklama bölümleri: ' + y.bas.join(' | '));
    esit(y.ph, 'Ders dışı gelen ekle — isim yaz', 'ekleme kutusu');
    const dis = await p.evaluate(() => { for (const g of ['buyukler', 'yildizlar', 'kucukler', 'minikler']) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !_kmListe.some((s) => s.g === g && s.ad === ad)) return { g, ad }; });
    await p.evaluate((d) => ksDersDisiSor(d.g, d.ad), dis); await p.waitForTimeout(300);
    dogrula(await p.isVisible('#onay-modal') && /kayıtlı değil/.test(await p.textContent('#onay-modal')) && /Bu derse kaydet/.test(await p.textContent('#onay-modal')) && /Yalnız bugün/.test(await p.textContent('#onay-modal')), 'ders dışı sorusu');
    await p.evaluate(() => { document.getElementById('onay-modal').style.display = 'none'; ksKapat(); localStorage.removeItem(kmDersSlotAnahtar()); });
    dogrula(await yataydaTasmaYok(p), 'yoklama taşma');
    // ---- yeni ders penceresi: bugünün dersleri varsa sporcu listesi Elle seç altında
    if (sl) {
      const eski = await p.evaluate(() => { const l = _kmListe; _kmListe = []; document.getElementById('karisik-modal').style.display = 'flex'; kmModalDoldur(); return JSON.stringify(l); });
      await p.waitForSelector('#karisik-modal.kmp-yalin .kmp-elle-btn', { timeout: 8000 });
      dogrula(!(await p.isVisible('#km-liste')) && await p.isVisible('.kmp-ders.simdi'), 'liste kapalı, şimdiki ders büyük');
      await p.click('.kmp-elle-btn'); dogrula(await p.isVisible('#km-liste') && await p.isVisible('#km-baslat-btn'), 'Elle seç listeyi açar');
      await p.evaluate((l) => { kmModalKapat(); _kmListe = JSON.parse(l); }, eski);
    }
    // ---- yarışma turu
    await p.evaluate(() => {
      let tum = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif && !turnuvaDB[g][ad].donduruldu) tum.push({ g, ad }); }));
      _kmListe = tum.slice(0, 6); localStorage.removeItem(kmHatAnahtari()); localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_masa'); _yz.kurulum = null; kmAracSec('yarisma');
    });
    await p.waitForTimeout(800); await p.evaluate(() => { yzModAyarla('siralama'); yzCiz(); });
    await p.locator('button:has-text("Turu başlat")').click(); await p.waitForSelector('#km-icerik .ya-hat', { timeout: 15000 });
    const t = await p.evaluate(() => ({ menu: document.querySelectorAll('.ya-hat-menu').length, is: document.querySelectorAll('.ya-hat-is').length, kucuk: !!document.querySelector('.ya-hat-sure.kucuk'), sayac: !!document.querySelector('.ya-hat #yz-sayac'), kirinti: [...document.querySelectorAll('#km-icerik .yz-ust-bar')].some((b) => b.offsetParent), baslik: document.getElementById('km-baslik').textContent, alt: document.getElementById('km-ders-sayac').textContent, bilgi: getComputedStyle(document.querySelector('.ya-hat-bilgi span')).whiteSpace }));
    esit(t.menu + t.is, 0, 'kartta ⋯ ve alt düğmeler olmamalı'); dogrula(t.kucuk && !t.sayac, 'süre çalışmıyorken küçük ⏱'); dogrula(!t.kirinti, 'kırıntı çubuğu gizli');
    esit(t.baslik, 'Sıralama Turu', 'başlık'); const tn = await p.evaluate(() => yzOku().durum.katilimci.length); dogrula(t.alt.includes('Derste 6 · turda ' + tn + ' sporcu'), 'alt başlık: ' + t.alt); esit(t.bilgi, 'normal', 'tur bilgisi kesilmez');
    await p.click('#km-menu-btn'); await p.waitForSelector('#km-menu-acilir .ya-km-tur');
    dogrula(await p.isVisible('#km-menu-acilir button[onclick*="kmDersiBitir"]'), 'Dersi Bitir menüde tek dokunuş kalmalı');
    await p.click('#km-menu-acilir .ya-km-tur'); await p.waitForSelector('#yz-mn .ya-bu-tur');
    const m = await p.evaluate(() => ({ yazi: [...document.querySelectorAll('#yz-mn .ya-bu-tur .yz-mn-y b')].map((b) => b.textContent).join(','), yok: [...document.querySelectorAll('#yz-mn .yz-mn-k')].map((b) => b.getAttribute('onclick').match(/yzMnYap\('([a-zA-Z]+)/)).filter(Boolean).map((x) => x[1]).filter((f) => typeof window[f] !== 'function') }));
    dogrula(/TV ekranı/.test(m.yazi) && /Süreyi başlat/.test(m.yazi) && /Mola/.test(m.yazi) && /Ayrıntılı ekran/.test(m.yazi), 'Bu tur: ' + m.yazi); esit(m.yok.join(), '', 'menüde çalışmayan düğme');
    await p.evaluate(() => yzMnKapat());
    await p.evaluate(() => yzSayacBaslat()); await p.waitForTimeout(300);
    dogrula(await p.isVisible('.ya-hat #yz-sayac') && !(await p.isVisible('.ya-hat-sure.kucuk')), 'süre çalışırken sayaç görünür');
    dogrula(await yataydaTasmaYok(p), 'tur ekranı taşma');
    await p.evaluate(() => kmDuzenSec(true)); await p.waitForTimeout(300); await p.evaluate(() => yzCiz());
    dogrula(await p.locator('.ya-hat-menu').count() === 1 && await p.locator('.ya-hat-is').count() === 1, 'eski düzende eski tur ekranı');
    await p.evaluate(() => kmDuzenSec(false));
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    if (yedek) await p.evaluate((y) => {
      const geri = (a, v) => { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, v); };
      try { yzMnKapat(); } catch (e) {}
      geri(yzAnahtar(), y.yz); geri(kmHatAnahtari(), y.hat); geri(kmDersSlotAnahtar(), y.slot); geri('dag_km_ds_sustur', y.sus); geri('dag_yz_masa', y.masa);
      _kmListe = JSON.parse(y.liste); try { _kmListeKaydet(); } catch (e) {} try { yzSunucuyaYaz && yzSunucuyaYaz(); } catch (e) {}
    }, yedek).catch(() => {});
    await ctx.close();
  }
  log('yalın yarışma + yoklama: ders saati kartı, ders dışı gelenler, Elle seç, tur ekranı tek ⋯ / süre / sayılar, eski düzen ✓');
}
