// v539 (2026-12-09) Yarışma sekmesi tek pano — kullanıcı "Yarışma sekmesini ayarlayalım" → seçtikleri: açılış sorusu kalksın +
// her şey tek yerde. Kontroller: eğitmen sekmeyi açınca soru yok, pano var; kulüp içi program kartı (gruplar saat sırasıyla,
// ✓ Bitti / Bekliyor, 1/3, "Yarışma gününe devam et"); tur sürerken canlı şerit + ● Sürüyor, başlat düğmesi yok; ▶ düğmesi
// dag_yz_gun'u yazar ve Karışık Sınıf'ı açar; Diğer görünümlere çipler; ← Yarışma panoya döner; sporcu (yarışması yok) →
// doğrudan skorlar + 🎯 Benim yarışmam; 390 px taşma yok; sayfa hatası yok. Test programı yalnız sayfa belleğinde (sunucuya gitmez).
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  try {
    await uygulamaAc(p);
    await p.evaluate(() => { loggedInSporcu = null; aktifPlatform = 'egitmen'; tablariPlatformaGoreAyarla(); sekmeAc('yarisma'); });
    await p.waitForSelector('#icerik-yarisma .yrs-pano', { timeout: 15000, state: 'attached' });
    dogrula(!/Hangi skorlara/.test(await p.textContent('#icerik-yarisma')), 'açılış sorusu hâlâ var');

    await p.waitForTimeout(3000); // ilk senkron (_yrs.prog) bitsin, test programını ezmesin
    // Test programı: yalnız bellekte (_yrs.prog), senkron 45 sn kapalı; 2. grup (09:00) arşivde bitmiş
    const pid = await p.evaluate(() => {
      const t = [];
      ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push(g + '|' + ad); }));
      const sp = (a, b) => t.slice(a, b).map((k) => ({ k, ad: k.split('|')[1] }));
      const id = 'test-pano-' + Date.now();
      _yrs.senkron = Date.now();
      _yrs.prog = { [id]: { id, ad: 'TEST Pano Kupası', tarih: yrsBugun(), t: Date.now() + 1e9, gruplar: [
        { id: 'g1', ad: 'Minikler', saat: '10:00', mesafe: '10m', yuz: '6', seri: 10, ok: 3, renk: '#f59e0b', sporcular: sp(0, 2) },
        { id: 'g2', ad: 'Yıldızlar', saat: '09:00', mesafe: '18m', yuz: '10', seri: 10, ok: 3, renk: '#38bdf8', sporcular: sp(2, 5) },
        { id: 'g3', ad: 'Büyükler', saat: '11:30', mesafe: '18m', yuz: '3lu', seri: 10, ok: 3, sporcular: sp(5, 6) }] } };
      _yrs.arsiv = [{ id: 'test-ark', t: Date.now(), pg: { program: id, grup: 'g2' } }];
      localStorage.setItem('dag_yz_gun', JSON.stringify({ id, t: Date.now() }));
      yrsYonetCiz();
      return id;
    });
    await p.waitForSelector('#icerik-yarisma .yrs-pk-sat', { state: 'attached' });
    const k = await p.evaluate(() => {
      const e = document.querySelector('#icerik-yarisma .yrs-pk');
      return { saat: [...e.querySelectorAll('.yrs-pk-saat')].map((x) => x.textContent).join(','), et: [...e.querySelectorAll('.yrs-pk-et')].map((x) => x.textContent).join(','),
        say: e.querySelector('.yrs-pk-say').textContent, btn: (e.querySelector('.yrs-pk-baslat') || {}).textContent || '', metin: e.textContent };
    });
    esit(k.saat, '09:00,10:00,11:30', 'gruplar saat sırasıyla');
    esit(k.et, '✓ Bitti,Bekliyor,Bekliyor', 'grup durumları');
    esit(k.say, '1/3', 'biten grup sayısı');
    dogrula(/devam et/.test(k.btn), 'yarışma gününe devam düğmesi: ' + k.btn);
    dogrula(/TEST Pano Kupası/.test(k.metin) && /Bugün/.test(k.metin) && /6 sporcu/.test(k.metin), 'program başlığı: ' + k.metin.slice(0, 120));
    dogrula(await p.locator('#icerik-yarisma .yrs-pano .yrs-gun-cip button').count() === 4, 'görünüm çipleri');
    if (process.env.E2E_EKRAN) { await p.evaluate(() => { ['giris-ekrani', 'giris-platform'].forEach((i) => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); }); await p.locator('#icerik-yarisma').screenshot({ path: process.env.E2E_EKRAN + '-pano.png' }); };

    // Tur sürüyor: canlı şerit, ● Sürüyor, başlat düğmesi yok
    await p.evaluate((pid) => { window.__eskiTur = yrsKmTur; window.yrsKmTur = () => ({ asama: 'siralama', programGrup: { program: pid, grup: 'g1', ad: 'Minikler' } }); yrsYonetCiz(); }, pid);
    const s = await p.evaluate(() => ({ serit: (document.querySelector('#icerik-yarisma .yrs-pano-canli') || {}).textContent || '', et: [...document.querySelectorAll('#icerik-yarisma .yrs-pk-et')].map((x) => x.textContent).join(','), btn: document.querySelectorAll('#icerik-yarisma .yrs-pk-baslat').length }));
    dogrula(/Minikler/.test(s.serit), 'canlı tur şeridi: ' + s.serit);
    esit(s.et, '✓ Bitti,● Sürüyor,Bekliyor', 'sürerken durumlar');
    esit(s.btn, 0, 'tur sürerken başlat düğmesi olmamalı');
    await p.evaluate(() => { window.yrsKmTur = window.__eskiTur; yrsYonetCiz(); });

    // ▶ → dag_yz_gun yazılır, Karışık Sınıf açılır (ders yoksa ders seçimi)
    await p.evaluate(() => localStorage.removeItem('dag_yz_gun'));
    await p.evaluate(() => document.querySelector('#icerik-yarisma .yrs-pk-baslat').click());
    await p.waitForTimeout(600);
    const g = await p.evaluate(() => { const pl = document.getElementById('karisik-platform'), m = document.getElementById('karisik-modal'), ks = document.getElementById('km-konum-modal');
      return { gun: (JSON.parse(localStorage.getItem('dag_yz_gun') || '{}')).id, acik: !!((pl && getComputedStyle(pl).display !== 'none') || (m && m.style.display === 'flex') || document.querySelector('[id*="konum"][style*="flex"]')) }; });
    esit(g.gun, pid, 'yarışma günü seçimi yazılmalı');
    dogrula(g.acik, 'Karışık Sınıf / ders seçimi açılmalı');
    await p.evaluate(() => { clearInterval(_yrs.kmZ); });

    // Tüm yarışmalar → ← Yarışma panoya döner
    await p.goto(p.url()); await uygulamaAc(p);
    await p.evaluate(() => { loggedInSporcu = null; aktifPlatform = 'egitmen'; tablariPlatformaGoreAyarla(); sekmeAc('yarisma'); });
    await p.waitForSelector('#icerik-yarisma .yrs-pano', { timeout: 15000, state: 'attached' });
    await p.evaluate(() => yrsAcilisSec('liste'));
    await p.waitForSelector('#icerik-yarisma .yrs-geri-ust', { state: 'attached' });
    await p.evaluate(() => document.querySelector('#icerik-yarisma .yrs-geri-ust').click());
    await p.waitForSelector('#icerik-yarisma .yrs-pano', { state: 'attached' });

    // 390 px: taşma yok
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const tas = await p.evaluate(() => document.querySelector('#icerik-yarisma').scrollWidth - document.querySelector('#icerik-yarisma').clientWidth);
    dogrula(tas <= 2, '390 px yatay taşma: ' + tas);
    if (process.env.E2E_EKRAN) { await p.evaluate(() => { ['giris-ekrani', 'giris-platform'].forEach((i) => { const e = document.getElementById(i); if (e) e.style.display = 'none'; }); }); await p.locator('#icerik-yarisma').screenshot({ path: process.env.E2E_EKRAN + '-390.png' }); };

    // Sporcu (yaklaşan yarışması yok): soru yok, doğrudan skorlar + 🎯 Benim yarışmam
    const sp = await p.evaluate(() => { const l = yrsTumSporcular(); return l.find((x) => !yrsSporcununki(x.k).y) || null; });
    if (sp) {
      await p.evaluate((sp) => { const i = sp.k.indexOf('|'); _yrs.gorunum = null; loggedInSporcu = sp.k.slice(i + 1); aktifGrup = sp.k.slice(0, i); aktifPlatform = 'sporcu'; tablariPlatformaGoreAyarla(); sekmeAc('yarisma'); }, sp);
      await p.waitForSelector('#icerik-yarisma .yrs-gun-cip', { timeout: 15000, state: 'attached' });
      const t = await p.textContent('#icerik-yarisma');
      dogrula(!/Hangi skorlara/.test(t) && /Benim yarışmam/.test(t), 'sporcu görünümü');
    }
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🏆 Yarışma panosu: soru yok, kulüp içi program kartı (saat sırası, durum), canlı tur şeridi, ▶ Karışık Sınıf, ← Yarışma, sporcu varsayılanı, 390 px ✓');
  } finally {
    await ctx.close();
  }
}
