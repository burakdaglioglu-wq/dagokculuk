// 📅 Gün kartı + 🔒 yönetici kilidi (v651). Kullanıcı: "perşembe 20 seri attık, sporculara sadece 16 seri gitmiş" ve
// "yönetici sayfasında çok kaldığımda buraya atıyor". Sunucuya hiçbir şey yazılmaz (sahte sporcu yalnız sayfada).
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p } = await sayfaAc({ genislik: 390, yukseklik: 844 });
  try {
    await uygulamaAc(p);
    const r = await p.evaluate(() => {
      const seri = (gun, i, saat, dk) => ({ seriId: 'e2e291_' + gun + '_' + i, oklar: ['X', '9', 'M'], puan: 19, tarih: gun, t: new Date(gun + 'T' + saat + ':00').getTime() + i * (dk || 2) * 60000 });
      const dizi = (gun, bas, n, saat) => Array.from({ length: n }, (_, i) => seri(gun, bas + i, saat));
      const kart = (tarih, seriler, ek) => Object.assign({ tarih, seriler, detayliOklar: [], toplamSkor: seriler.length * 19, xAdet: seriler.length }, ek);
      const ozet = (sp) => sp.kartGecmisi.map((k) => k.tarih.slice(5) + ':' + k.seriler.length + ':' + k.toplamSkor);
      const oto = { otomatik: true }, out = {};
      // 1) canlıda görülen hâl: yeni günün ilk 5 serisi eski kartta, 16'sı kendi kartında
      let a = { seriler: [], kartGecmisi: [kart('2026-12-19', dizi('2026-12-19', 0, 5, '18:00').concat(dizi('2026-12-24', 0, 5, '18:30')), oto), kart('2026-12-24', dizi('2026-12-24', 5, 16, '18:30'), oto)] };
      _sporcuSkorTemizle(a); out.a = ozet(a); const bir = JSON.stringify(a.kartGecmisi); _sporcuSkorTemizle(a); out.kararli = bir === JSON.stringify(a.kartGecmisi);
      // 2) elle bitirilen iki kart birleşmez; arası uzun olan otomatik kartlar da
      let b = { seriler: [], kartGecmisi: [kart('2026-12-26', dizi('2026-12-26', 0, 3, '18:00')), kart('2026-12-26', dizi('2026-12-26', 3, 3, '18:00')), kart('2026-12-27', dizi('2026-12-27', 0, 3, '10:00'), oto), kart('2026-12-27', dizi('2026-12-27', 3, 3, '18:00'), oto)] };
      _sporcuSkorTemizle(b); out.b = ozet(b);
      // 3) yarısı çift olan kart atılmaz, fazlası kalır
      let c = { seriler: [], kartGecmisi: [kart('2026-12-20', dizi('2026-12-20', 0, 3, '18:00')), kart('2026-12-20', dizi('2026-12-20', 1, 5, '18:00'))] };
      _sporcuSkorTemizle(c); out.c = c.kartGecmisi.reduce((n, k) => n + k.seriler.length, 0);
      // 4) dün açık kalan kart, yeni seri yazılmadan kendi gününe kapanır
      const d0 = new Date(); d0.setDate(d0.getDate() - 1); const dun = bugunISO(d0);
      let d = { seriler: dizi(dun, 0, 4, '18:00').concat([seri(bugunISO(), 9, '00:01', 0)]), detayliOklar: [], kartGecmisi: [], toplamSkor: 95, xAdet: 5 };
      out.d = [_eskiGunuKapat(d), d.seriler.length, d.toplamSkor, d.kartGecmisi.length, d.kartGecmisi[0].tarih === dun, d.kartGecmisi[0].toplamSkor];
      // 5) aynı gün aynı puanlı ikinci kart "zaten var" sayılmaz
      let e = { seriler: dizi('2026-12-20', 10, 3, '19:00'), kartGecmisi: [kart('2026-12-20', dizi('2026-12-20', 0, 3, '18:00'))] };
      out.e = _kartZatenArsivde(e, '2026-12-20', 57);
      return out;
    });
    esit(r.a.join(' '), '12-19:5:95 12-24:21:399', 'günler ayrıldı, 5+16 = 21 seri');
    esit(r.kararli, true, 'ikinci geçiş değiştirmez');
    esit(r.b.join(' '), '12-26:3:57 12-26:3:57 12-27:3:57 12-27:3:57', 'elle biten ve arası uzun kartlar ayrı');
    esit(r.c, 6, 'kısmen çift kartın fazlası kalır');
    esit(r.d.join(' '), 'true 1 19 1 true 76', 'dünkü seriler dünün kartına');
    esit(r.e, false, 'aynı puanlı ikinci kart kaybolmaz');
    log('📅 her seri kendi gününde, 5+16 = 21, elle biten kart ayrı, hiçbir seri düşmez ✓');

    // 🔒 kilit: sayfa kapanmaz, PIN ekranı kilidin önünde, geri = kilide, doğrulama = kaldığın yer
    await p.evaluate(() => { _yoneticiPaneliAcIc(); yoneticiSekme('sistem'); });
    const sekme = await p.evaluate(() => yoneticiSekmeAktif);
    await p.evaluate(() => { _yonSonHareket = Date.now() - 11 * 60000; });
    esit(await p.evaluate(() => YON_KILIT_SURE / 60000), 30, 'süre 30 dk');
    await p.evaluate(() => yonKilitle());
    dogrula(await p.locator('#yon-kilit').isVisible(), 'kilit görünür');
    const ust = await p.evaluate(() => { let e = document.elementFromPoint(195, 400); return [!!e.closest('#yon-kilit'), yoneticiYetkiVarMi(), e.id + '.' + e.className].join(' '); });
    await p.screenshot({ path: 'tests/e2e/_cikti/291-kilit.png' });
    dogrula(ust.startsWith('true false'), 'kilit her şeyin üstünde, yetki kapalı: ' + ust);
    await p.screenshot({ path: 'tests/e2e/_cikti/291-kilit.png' });
    await p.evaluate(() => { window.__o = [_oturum, _oturumToken]; _oturum = { id: 1, ad: 'E2E', rol: 'yonetici' }; _oturumToken = 'x'; });
    await p.locator('#yon-kilit .ana').click(); await p.waitForTimeout(500);
    dogrula(await p.evaluate(() => !!document.elementFromPoint(195, 400).closest('#giris-ekrani')), 'PIN ekranı önde');
    await p.screenshot({ path: 'tests/e2e/_cikti/291-pin.png' });
    await p.evaluate(() => sifreGeri());
    dogrula(await p.locator('#yon-kilit').isVisible() && await p.evaluate(() => document.getElementById('giris-ekrani').style.display === 'none'), 'geri = kilit');
    await p.locator('#yon-kilit .ana').click(); await p.waitForTimeout(300);
    await p.evaluate(() => { let f = _girisDogrulaSonra; _yonYetkiSon = Date.now(); _girisDogrulaSonra = null; document.getElementById('giris-ekrani').style.display = 'none'; sifreGeri(); f(); [_oturum, _oturumToken] = window.__o; });
    esit(await p.locator('#yon-kilit').count(), 0, 'kilit kalktı');
    esit(await p.evaluate(() => yoneticiSekmeAktif), sekme, 'aynı sekme');
    dogrula(await p.evaluate(() => document.body.classList.contains('yon-acik')), 'yönetici sayfası açık');
    // gerçek zamanlayıcı yolu: kilitliyken "Ana ekrana dön"
    await p.evaluate(() => yonKilitle()); await p.locator('#yon-kilit button').last().click();
    esit(await p.evaluate(() => document.body.classList.contains('yon-acik') || document.body.classList.contains('yon-kilitli')), false, 'ana ekrana dönüldü');
    log('🔒 yönetici: atılmaz, kilit + PIN + kaldığın yer ✓');
  } finally { await ctx.close(); }
}
