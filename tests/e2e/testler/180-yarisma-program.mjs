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
    await p.evaluate(() => { localStorage.setItem('dag_yp_gorunum', 'kart'); yarismaProgramiAc(); });
    await p.waitForSelector('#yp-kok .yp-grup', { timeout: 20000 }); await p.waitForTimeout(1500);
    // yarıda kalmış önceki koşudan "Test grubu" kaldıysa temizle
    await p.evaluate(() => { const c = window.confirm; window.confirm = () => true; try { [...document.querySelectorAll('#yp-kok .yp-grup')].filter((s) => s.querySelector('input.ad').value === 'Test grubu').forEach((s) => ypGrupSil(s.id.slice(5))); } finally { window.confirm = c; } });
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
    // 📊 v495 PANO: özet kutucuklar, grup listesi, toplu taşıma, arama, 🔎 Kontrol (çakışmayı tek dokunuşla düzelt), sürükle-bırak, telefon
    await p.evaluate(() => ypGorunum('pano')); await p.waitForSelector('#yp-kok .yp-kpi');
    const pn = await p.evaluate(() => ({ kpi: +document.querySelector('#yp-kok .yp-kpi b').textContent, gl: document.querySelectorAll('#yp-kok .yp-gl[data-g]').length, cz: document.querySelectorAll('#yp-kok .yp-cz-ray .bar').length }));
    const topSp = await p.evaluate(() => [...document.querySelectorAll('#yp-kok .yp-gl[data-g] em')].reduce((a, e) => a + +e.textContent, 0));
    dogrula(pn.kpi === topSp && pn.gl === ilk.grup + 1 && pn.cz >= ilk.grup, 'pano özet: ' + JSON.stringify(pn) + ' toplam ' + topSp);
    dogrula(/Saat çakışıyor:[^⛔⚠]*Test grubu/.test(await p.textContent('#yp-kt')), 'kontrol: test grubu Küçükler ile çakışıyor');
    // Yıldızlar'ı seç → ilk 2 sporcuyu toplu Büyükler'e taşı → geri al
    const gsay = (id) => p.evaluate((id) => +document.querySelector('#yp-kok .yp-gl[data-g="' + id + '"] em').textContent, id);
    await p.locator('#yp-kok .yp-gl[data-g="' + gid[1] + '"]').click();
    esit(await p.inputValue('#yp-kok .yp-pg input.ad'), 'Yıldızlar', 'seçili grup');
    const y0 = await gsay(gid[1]), b0 = await gsay(gid[3]);
    await p.locator('#yp-tb .yp-tr .c input').nth(0).check(); await p.locator('#yp-tb .yp-tr .c input').nth(1).check();
    dogrula(/2 seçili/.test(await p.textContent('#yp-kok .yp-toplu')), 'toplu çubuk 2 seçili');
    await p.locator('#yp-kok .yp-toplu button', { hasText: 'Büyükler' }).first().click();
    esit((await gsay(gid[1])) + '/' + (await gsay(gid[3])), (y0 - 2) + '/' + (b0 + 2), 'toplu taşıma');
    await p.locator('#yp-kok .yp-gl[data-g="' + gid[3] + '"]').click();
    const n3 = await p.locator('#yp-tb .yp-tr').count();
    await p.locator('#yp-tb .yp-tr .c input').nth(n3 - 2).check(); await p.locator('#yp-tb .yp-tr .c input').nth(n3 - 1).check();
    await p.locator('#yp-kok .yp-toplu button', { hasText: 'Yıldızlar' }).first().click();
    esit((await gsay(gid[1])) + '/' + (await gsay(gid[3])), y0 + '/' + b0, 'toplu geri taşıma');
    // satırdaki Grup kutusu ile taşı + ara
    await p.locator('#yp-kok .yp-gl.hepsi').click();
    esit(await p.locator('#yp-tb .yp-tr').count(), topSp, 'tüm sporcular listesi');
    const ad1 = await p.evaluate(() => document.querySelector('#yp-tb .yp-tr .ad b').firstChild.textContent);
    await p.fill('#yp-filtre', ad1.slice(0, 6)); await p.waitForTimeout(150);
    dogrula((await p.locator('#yp-tb .yp-tr').count()) >= 1 && (await p.locator('#yp-tb .yp-tr').count()) < topSp, 'arama süzer');
    await p.fill('#yp-filtre', ''); await p.evaluate(() => ypFiltre(''));
    // 🎂 v497 doğum yılına göre süz: bir yıl çipi → yalnız o yılın sporcuları; temizle → hepsi
    const yilCip = await p.evaluate(() => { const b = document.querySelector('#yp-kok .yp-yil-cip button'); return b && +b.textContent; });
    dogrula(yilCip > 1900, 'doğum yılı çipleri görünmeli');
    await p.evaluate((y) => ypYilTek(y), yilCip);
    const yillar = await p.evaluate(() => [...document.querySelectorAll('#yp-tb .yp-tr')].map((r) => +r.querySelector('input.yil').value || +r.querySelector('input.yil').placeholder));
    dogrula(yillar.length >= 1 && yillar.length < topSp && yillar.every((y) => y === yilCip), 'yıl süzgeci ' + yilCip + ': ' + JSON.stringify(yillar));
    await p.evaluate(() => ypYilTemizle());
    esit(await p.locator('#yp-tb .yp-tr').count(), topSp, 'süzgeç temizlenince hepsi');
    // 🔎 kontrol: "Test grubu Küçükler bitince başlasın" → çakışma kalkar
    await p.locator('#yp-kt .yp-ki.hata', { hasText: 'Test grubu' }).first().locator('.d').click();
    { const kt = await p.textContent('#yp-kt'); dogrula(!/Saat çakışıyor:[^⛔⚠]*Test grubu/.test(kt), 'çakışma tek dokunuşla düzeldi: ' + kt.slice(0, 600)); }
    // 🖐 sürükle-bırak: test grubundaki sporcuyu Yıldızlar'a, sonra geri
    await p.locator('#yp-kok .yp-gl[data-g="' + yeni + '"]').click();
    await p.locator('#yp-tb .yp-tr .ad').first().dragTo(p.locator('#yp-kok .yp-gl[data-g="' + gid[1] + '"]'));
    esit((await gsay(yeni)) + '/' + (await gsay(gid[1])), '0/' + (y0 + 1), 'sürükle-bırak taşıma');
    await p.evaluate((g) => ypTasi(g[0], +document.querySelector('#yp-kok .yp-gl[data-g="' + g[0] + '"] em').textContent - 1, g[1]), [gid[1], yeni]);
    esit(await gsay(yeni), 1, 'geri taşındı');
    // 📱 telefonda taşma yok
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    const tasma = await p.evaluate(() => { const k = document.getElementById('yp-kok'); return [...k.querySelectorAll('.yp-pano > *')].filter((e) => e.getBoundingClientRect().right > 391).map((e) => e.className); });
    esit(tasma.join(','), '', 'telefonda taşan alan');
    await p.setViewportSize({ width: 1280, height: 900 });
    await p.evaluate(() => ypGorunum('kart')); await p.waitForSelector('#yp-kok .yp-grup');
    // ▶ grubu Yarışma kurulumuna aktar
    // (yerel veride başka testten yarım kalmış tur varsa program "önce bitir" der — burada temizlenir)
    await p.evaluate(() => { if (yzOku().durum) yzYeniTur(); });
    await p.evaluate((g) => { ypG(g, 'mesafe', '15m'); ypG(g, 'seri', 12); }, yeni);
    await p.locator('#yp-g-' + yeni + ' button', { hasText: 'Yarışmayı başlat' }).click();
    // v502: önce biçim penceresi (Sıralama turu varsayılan)
    await p.locator('#yp-pdf button', { hasText: 'Yarışma kurulumuna geç' }).click();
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
