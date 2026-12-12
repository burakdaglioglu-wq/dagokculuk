// 🏁 v532 Yarışma günü (2026-12-09; kullanıcı: "hafta sonu yarışma için grupların yarışmalarını başlat gibi bir seçenek sunmanı istiyorum,
// yarışma sekmesine aktarabilir"). Program › 🏁 Yarışma gününü başlat → Yarışma sekmesinde gruplar saat sırasıyla; ▶ ile grup (sporcuları,
// mesafe, hedef yüzü, seri × ok, süre) kurulup tur başlar; bitince ✓ ve sıradaki grup öne çıkar.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, ctx, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  // test programını (ve yarıda kalmış eskilerini) sunucudan da sil
  const temizle = () => p.evaluate(() => { const o = kyDepoOku('yarisma_programlari') || {}; Object.keys(o).forEach((k) => { if (k.indexOf('yp_test_gun_') === 0) o[k] = { id: k, sil: true, t: Date.now() }; }); kyDepoYazYerel('yarisma_programlari', o); try { localStorage.removeItem('dag_yz_gun'); if (typeof _yz !== 'undefined') _yz.kurulum = null; } catch (e) {} return kyDepoSenkron('yarisma_programlari', () => kyDepoOku('yarisma_programlari'), true); }).catch(() => {});
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'yzCiz');
    await p.waitForTimeout(1500); await temizle();
    // yerel test programı: kayıtlı sporculardan iki grup, bugünün tarihi, saatler ters sırada yazılı (kart saate göre dizmeli)
    const kur = await p.evaluate(() => {
      yzGuncelle((x) => { x.durum = null; });
      const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) l.push(g + '|' + ad); // v548: bugün gelmedi olan alınmaz
      const sp = (k) => ({ k, ad: k.split('|')[1], yil: 2014 });
      const id = 'yp_test_gun_' + Date.now().toString(36);
      const prog = { id, ad: 'Test Yarışma Günü', tarih: bugunISO(), yer: 'Salon', t: Date.now(), gruplar: [
        { id: 'g2', ad: 'Büyük Test', saat: '11:30', bitis: '12:30', mesafe: '18m', yuz: '10k', seri: 6, ok: 3, sure: 120, renk: '#a78bfa', sporcular: l.slice(3, 6).map(sp) },
        { id: 'g1', ad: 'Küçük Test', saat: '10:00', bitis: '11:00', mesafe: '10m', yuz: '6', seri: 4, ok: 3, sure: 90, renk: '#38bdf8', sporcular: l.slice(0, 3).map(sp).concat([{ k: null, ad: 'Kayıtsız Çocuk', yil: 2015 }]) }
      ] };
      const o = kyDepoOku('yarisma_programlari') || {}; o[id] = prog; kyDepoYazYerel('yarisma_programlari', o);
      localStorage.removeItem('dag_yz_gun');
      return { id, n: l.length, g1: prog.gruplar[1].sporcular.slice(0, 3).map((s) => s.k), g2: prog.gruplar[0].sporcular.map((s) => s.k) };
    });
    dogrula(kur.n >= 6, 'en az 6 kayıtlı sporcu lazım: ' + kur.n);
    // Program ekranındaki düğme → Yarışma sekmesi + kart
    await p.evaluate((id) => { localStorage.setItem('dag_yp_gorunum', 'pano'); yarismaProgramiAc(id); }, kur.id);
    await p.waitForSelector('#yp-kok .yp-gun-b', { timeout: 20000 });
    await p.click('#yp-kok .yp-gun-b');
    await p.waitForSelector('#yz-gun', { timeout: 20000 });
    dogrula(!(await p.$('#yp-kok')), 'program ekranı kapanmalı');
    const sira = await p.$$eval('#yz-gun .yz-gun-sat b', (b) => b.map((x) => x.textContent));
    esit(sira.join(','), 'Küçük Test,Büyük Test', 'gruplar saat sırasıyla');
    dogrula(/İlk grubu başlat: Küçük Test · 10:00/.test(await p.textContent('#yz-gun .yz-gun-sonraki')), 'büyük düğme ilk grubu gösterir');
    dogrula(/0\/2 grup/.test(await p.textContent('#yz-gun')), 'sayaç 0/2');
    await p.screenshot({ path: 'tests/e2e/_cikti/206-gun-1.png' });
    // "Ne oynuyoruz?" giriş ekranında da kart var; oradan başlatılabilir
    const giris = await p.evaluate(() => { yzTurlereDon(); const k = document.querySelector('.yzr #yz-gun .yz-gun-sonraki'); return { kart: !!k, tek: document.querySelectorAll('#yz-gun').length }; });
    esit(JSON.stringify(giris), '{"kart":true,"tek":1}', 'giriş ekranında (Ne oynuyoruz?) tek yarışma günü kartı');
    await p.evaluate(() => yzCiz()); await p.waitForTimeout(300);
    // ▶ ilk grup: onay penceresi (3 sporcu, kayıtsız 1 kişi uyarısı) → tur başlar
    await p.click('#yz-gun .yz-gun-sonraki');
    await p.waitForSelector('#onay-modal', { state: 'visible' });
    const mt = await p.textContent('#onay-mesaj');
    dogrula(/Küçük Test başlasın mı/.test(mt) && /3 sporcu · 10m/.test(mt) && /Kulüp kaydı bulunamadı \/ pasif, alınmadı: Kayıtsız/.test(mt), 'onay metni: ' + mt.slice(0, 160));
    await p.click('#onay-evet-btn'); await p.waitForTimeout(600);
    const d1 = await p.evaluate(() => { const d = yzOku().durum; return { asama: d.asama, kat: d.katilimci, mesafe: d.ayar.mesafe, yuz: d.ayar.yuz, sure: d.ayar.sure, f: yzFormat(d).seri, pg: d.programGrup }; });
    esit(d1.asama, 'tur', 'tur başladı');
    esit(d1.kat.slice().sort().join(';'), kur.g1.slice().sort().join(';'), 'grubun sporcuları');
    esit([d1.mesafe, d1.yuz, d1.sure, d1.f].join(','), '10m,6,90,4', 'mesafe / yüz / süre / seri');
    esit(d1.pg && d1.pg.grup, 'g1', 'programGrup durumda');
    dogrula(/● Sürüyor/.test(await p.textContent('#yz-gun')) && !(await p.$('#yz-gun .yz-gun-sonraki')), 'sürerken: ● Sürüyor, başlat düğmesi yok');
    // tur bitince ✓ + sıradaki grup
    await p.evaluate(() => yzBitir(true)); await p.waitForTimeout(500);
    await p.waitForSelector('#yz-gun .yz-gun-sonraki');
    dogrula(/Sıradaki grubu başlat: Büyük Test · 11:30/.test(await p.textContent('#yz-gun .yz-gun-sonraki')), 'sıradaki = Büyük Test');
    dogrula(/1\/2 grup/.test(await p.textContent('#yz-gun')) && /✓ Bitti/.test(await p.textContent('#yz-gun')), '1/2 + ✓ Bitti');
    dogrula(await p.evaluate(() => yzArsivOku().some((r) => r.pg && r.pg.grup === 'g1')), 'arşivde pg');
    await p.click('#yz-gun .yz-gun-sonraki'); await p.waitForSelector('#onay-modal', { state: 'visible' }); await p.click('#onay-evet-btn'); await p.waitForTimeout(600);
    const d2 = await p.evaluate(() => { const d = yzOku().durum; return { asama: d.asama, kat: d.katilimci.length, yuz: d.ayar.yuz, mesafe: d.ayar.mesafe, f: yzFormat(d).seri }; });
    esit([d2.asama, d2.kat, d2.yuz, d2.mesafe, d2.f].join(','), 'tur,3,10k,18m,6', 'ikinci grup');
    await p.evaluate(() => yzBitir(true)); await p.waitForTimeout(500);
    dogrula(/Bütün gruplar yarıştı/.test(await p.textContent('#yz-gun')) && /2\/2 grup/.test(await p.textContent('#yz-gun')), 'hepsi bitti');
    // ⚙ = önce kurulumda göster (tur başlamaz)
    await p.locator('#yz-gun .yz-gun-sat').first().locator('button[title="Bu grubu yeniden yarıştır"]').count().then((n) => dogrula(n === 1, '↻ düğmesi'));
    await p.evaluate((id) => yzGunBaslat(id, 'g1', 1), kur.id); await p.waitForTimeout(400);
    const t = await p.evaluate(() => ({ d: yzOku().durum, k: _yz.kurulum && _yz.kurulum.katilimci.length, m: _yz.kurulum && _yz.kurulum.mesafe }));
    dogrula(!t.d && t.k === 3 && t.m === '10m', '⚙ kurulum doldu, tur başlamadı: ' + JSON.stringify({ d: !!t.d, k: t.k, m: t.m }));
    // telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.evaluate(() => yzCiz()); await p.waitForTimeout(300);
    const tasma = await p.evaluate(() => { const k = document.getElementById('yz-gun'); return k.scrollWidth - k.clientWidth; });
    dogrula(tasma <= 2, '390 px taşma yok: ' + tasma);
    await p.screenshot({ path: 'tests/e2e/_cikti/206-gun-telefon.png', fullPage: false });
    // ✕ gizle
    await p.click('#yz-gun button[title="Bu kartı gizle"]'); await p.waitForTimeout(300);
    dogrula(!(await p.$('#yz-gun')), 'kart gizlenir');
    // temizlik
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🏁 Yarışma günü: program › başlat, saat sırası, grup grup tur, ✓ bitti + sıradaki, ⚙ kurulum, 390 px ✓');
  } finally { await temizle(); await ctx.close(); }
}
