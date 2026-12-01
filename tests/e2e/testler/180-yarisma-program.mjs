// 📋 v492 Yarışma Programı (2026-12-01; kullanıcı: "kulüp içi yarışma; yer değiştirebileyim, yeni grup oluşturabileyim, saatleri, serileri,
// kaç metre, hangi hedef yüzü — her şeyi düzeltebilmeliyim; Karışık Sınıf ya da Yarışma sekmesinde"). Bu hafta sonunun listesi hazır gelir
// (4 grup, 55 sporcu); mesafe değişir, sporcu başka gruba taşınır, yeni grup + kayıttan sporcu eklenir, sunucuya yazılır, grup Yarışma kurulumuna aktarılır.
import { sayfaAc, uygulamaAc, karisikSinifArac, api, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, ctx, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'yzCiz');
    // Yarışma ekranındaki 📋 Program düğmesi ya da KM aracı → program
    await p.evaluate(() => yarismaProgramiAc());
    await p.waitForSelector('#yp-kok .yp-grup', { timeout: 20000 });
    const ilk = await p.evaluate(() => ({ grup: document.querySelectorAll('#yp-kok .yp-grup').length, sporcu: document.querySelectorAll('#yp-kok .yp-sp').length, ad: [...document.querySelectorAll('#yp-kok .yp-grup input.ad')].map((i) => i.value) }));
    dogrula(ilk.grup >= 4 && ilk.sporcu >= 55, 'hazır program 4 grup / 55 sporcu: ' + JSON.stringify(ilk));
    esit(ilk.ad.slice(0, 4).join(','), 'Küçükler,Yıldızlar,Büyük Makaralı,Büyükler', 'grup adları');
    const gid = await p.evaluate(() => [...document.querySelectorAll('#yp-kok .yp-grup')].map((s) => s.id.slice(5)));
    // mesafe + hedef yüzü + seri değişir
    await p.locator('#yp-g-' + gid[0] + ' select').first().selectOption('15m');
    await p.locator('#yp-g-' + gid[0] + ' input[type=number]').first().fill('12'); await p.locator('#yp-g-' + gid[0] + ' input[type=number]').first().dispatchEvent('change');
    dogrula(/15m .* 12 seri × 3 ok = 36 ok/.test(await p.textContent('#yp-g-' + gid[0] + ' .yp-ozet')), 'özet 15m · 12 seri');
    // ilk sporcuyu Yıldızlar'a taşı
    const say = (i) => p.evaluate((id) => document.querySelectorAll('#yp-g-' + id + ' .yp-sp').length, gid[i]);
    const a0 = await say(0), a1 = await say(1);
    await p.locator('#yp-g-' + gid[0] + ' .yp-sp').first().locator('button[title="Başka gruba taşı"]').click();
    await p.locator('#yp-g-' + gid[0] + ' .yp-tasi button', { hasText: 'Yıldızlar' }).click();
    esit([await say(0), await say(1)].join('/'), (a0 - 1) + '/' + (a1 + 1), 'taşıma');
    // yeni grup (istem penceresine ad yazılır) + kayıttan sporcu ekle
    const gOnce = await p.evaluate(() => document.querySelectorAll('#yp-kok .yp-grup').length);
    await p.evaluate(() => { const o = window.prompt; window.prompt = () => 'Test grubu'; try { document.querySelector('#yp-kok .yp-yeni').click(); } finally { window.prompt = o; } }); await p.waitForTimeout(300);
    esit(await p.evaluate(() => document.querySelectorAll('#yp-kok .yp-grup').length), gOnce + 1, 'yeni grup açılmalı');
    const yeni = await p.evaluate(() => { const l = document.querySelectorAll('#yp-kok .yp-grup'); return l[l.length - 1].id.slice(5); });
    const hedef = await p.evaluate(() => { for (const g of ['buyukler', 'yildizlar', 'kucukler', 'minikler']) { const ad = Object.keys(turnuvaDB[g] || {}).find((a) => !turnuvaDB[g][a].pasif && a.length > 3); if (ad) return ad; } return null; });
    await p.locator('#yp-g-' + yeni + ' button', { hasText: 'Sporcu ekle' }).click();
    await p.fill('#yp-ara', hedef.slice(0, 4)); await p.waitForTimeout(200);
    await p.locator('#yp-g-' + yeni + ' .yp-ekle .sonuc button').first().click();
    esit(await p.evaluate((id) => document.querySelectorAll('#yp-g-' + id + ' .yp-sp').length, yeni), 1, 'yeni gruba sporcu eklendi');
    // saat ayarı + çakışma uyarısı
    await p.locator('#yp-g-' + yeni + ' input[type=time]').first().fill('10:30'); await p.locator('#yp-g-' + yeni + ' input[type=time]').first().dispatchEvent('change');
    await p.locator('#yp-g-' + yeni + ' input[type=time]').nth(1).fill('10:45'); await p.locator('#yp-g-' + yeni + ' input[type=time]').nth(1).dispatchEvent('change');
    dogrula(await p.evaluate((id) => document.getElementById('yp-g-' + id).classList.contains('cak'), yeni), 'Küçükler ile çakışan saat işaretlenmeli');
    // sunucuya yazıldı mı (oturumsuz okunamaz)
    let sv = null; for (let d = 0; d < 20; d++) { await p.waitForTimeout(500); const r = await api('/api/meta/yarisma_programlari'); try { sv = JSON.parse(r.d.value || '{}').yp_2026_12_hafta_sonu; } catch (e) { } if (sv && sv.gruplar.length === ilk.grup + 1) break; }
    dogrula(sv && sv.gruplar.length === ilk.grup + 1 && sv.gruplar[0].mesafe === '15m', 'sunucuda güncel program: ' + (sv && sv.gruplar.length));
    esit((await api('/api/meta/yarisma_programlari', {}, true)).s, 401, 'oturumsuz okunamamalı');
    // 🖨 v493 PDF: yarışma listesi (doğuma göre, ders günü/saati) + kişi skor kartları iner
    for (const fn of ['ypPdfListe', 'ypPdfKart']) {
      await p.evaluate(() => ypPdfMenu(null));
      const [dl] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.evaluate((f) => window[f](), fn)]);
      dogrula(/\.pdf$/.test(dl.suggestedFilename()), fn + ' PDF inmeli: ' + dl.suggestedFilename());
    }
    // ☀️ tema değişir, hatırlanır
    await p.evaluate(() => ypTema()); dogrula(await p.evaluate(() => document.getElementById('yp-kok').classList.contains('acik') && localStorage.getItem('dag_yp_tema') === 'acik'), 'açık tema');
    await p.evaluate(() => ypTema());
    // ▶ grubu Yarışma kurulumuna aktar
    // (yerel veride başka testten yarım kalmış tur varsa program "önce bitir" der — burada temizlenir)
    await p.evaluate(() => { if (yzOku().durum) yzYeniTur(); });
    await p.evaluate((g) => { ypG(g, 'mesafe', '15m'); ypG(g, 'seri', 12); }, yeni);
    await p.locator('#yp-g-' + yeni + ' button', { hasText: 'Yarışmayı başlat' }).click();
    await p.waitForFunction(() => !document.getElementById('yp-kok'), null, { timeout: 15000 });
    await p.waitForTimeout(1200);
    const kur = await p.evaluate(() => { const t = yzKurulumTaslak(); return { n: t.katilimci.length, mesafe: t.mesafe, format: t.format }; });
    esit(kur.mesafe + ' ' + kur.format, '15m s12o3', 'kurulum ayarları: ' + JSON.stringify(kur));
    esit(kur.n, 1, 'kuruluma 1 sporcu aktarılmalı');
    // temizlik: test grubu sil, 15m geri al
    await p.evaluate(() => yarismaProgramiAc()); await p.waitForSelector('#yp-kok .yp-grup');
    await p.evaluate((id) => ypGrupSil(id), yeni);
    await p.evaluate((g) => { ypG(g, 'mesafe', '10m'); ypG(g, 'seri', 10); }, gid[0]);
    await p.evaluate((g) => { ypTasi(g[1], document.querySelectorAll('#yp-g-' + g[1] + ' .yp-sp').length - 1, g[0]); }, gid);
    await p.evaluate(() => ypKapat()); await p.waitForTimeout(1500);
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('📋 Yarışma Programı: hazır 4 grup/55 sporcu, mesafe+seri, taşıma, yeni grup + sporcu, saat çakışması, sunucu (oturumlu), ▶ kuruluma aktarma ✓');
  } finally { await ctx.close(); }
}
