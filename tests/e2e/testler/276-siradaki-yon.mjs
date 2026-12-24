// v636 (2026-12-25) — kullanıcı: "Sıradaki ekranına yön seçimini ekle". Puandan sonra yön (isteğe bağlı) kaydedilir ve düşüş ipucu onu okur.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); const O = 'tests/e2e/_cikti/276-'; let yedek = null;
  await ctx.route(/\/api\/meta\/(km_kalici|performans_takimi)$/, (r) => r.fulfill({ json: r.request().method() === 'PUT' ? { applied: true } : { value: null } }));
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma'); await p.waitForFunction(() => window.yzUyariTest && window.kmKalici && typeof KC_HATALAR !== 'undefined' && typeof ymYon === 'function', null, { timeout: 20000 });
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), ars: localStorage.getItem('dag_yz_arsiv'), kk: localStorage.getItem('dag_km_kalici'), liste: JSON.stringify(_kmListe) }));
    const k = await p.evaluate(() => { const l = []; ['buyukler', 'yildizlar', 'kucukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const s = turnuvaDB[g][ad]; if (!s.pasif && s.yay !== 'Makaralı') l.push({ g, ad }); })); _kmListe = l.slice(0, 2); const k = _kmListe.map((s) => s.g + '|' + s.ad);
      localStorage.removeItem(yzAnahtar()); localStorage.removeItem('dag_yz_masa_genis'); _yz.kurulum = null; const tk = yzKurulumTaslak(); tk.katilimci = k; tk.kayit = false; tk.format = 's12o3'; tk.yuz = '6'; yzBaslat(); const d = yzOku().durum;
      yzGuncelle((x) => { k.forEach((a) => { x[yzSKey(d.id, a)] = Array.from({ length: 8 }, () => ['9', '9', '9']); }); x.durum.seri = 8; }); yzCiz(); return k; });
    const tus = (t) => p.locator('.ym-tus').filter({ hasText: new RegExp('^' + t + '$') }).click(), yon = (y) => p.locator('.ym-ped button', { hasText: y }).click();
    const kayit = (i, s) => p.evaluate(([a, s]) => { const o = yzOku(), d = o.durum; return { s: yzSkor(o, a)[s] || null, k: (o[yzPKey(d.id, a)] || [])[s] || null }; }, [k[i], s]);
    esit(await p.locator('.ym-ped button:not([disabled])').count(), 0, 'puan yokken yön kapalı');
    const ilk = await p.evaluate(() => _ym.k); const A = k.indexOf(ilk), B = 1 - A;
    await tus('7'); esit(await p.locator('.ym-ped button[disabled]').count(), 1, '7 için yalnız orta kapalı'); await yon('↓'); await tus('6'); await tus('X'); await yon('●');
    await p.locator('.ym-ok:not(.bos)').nth(1).click(); await yon('↘'); esit((await p.locator('.ym-ok i').allInnerTexts()).join(''), '↓↘●', 'ok kutularında yön'); await p.screenshot({ path: O + '1.png' });
    dogrula(await p.evaluate(() => { const g = document.querySelector('.ym-giris'); return g.scrollWidth <= g.clientWidth + 1 && document.querySelector('.ym-sira').getBoundingClientRect().bottom < 768; }), 'kart 768 ekrana sığar');
    await p.waitForFunction((a) => _ym.k !== a, ilk, { timeout: 5000 }); // kendiliğinden kaydeder
    let r = await kayit(A, 8); esit(r.s.join(','), 'X,7,6', 'seri'); dogrula(r.k[0].x === 0 && r.k[0].n === 3 && r.k[1].y > 0.4 && Math.abs(r.k[1].x) < 0.01 && r.k[1].n === 1 && r.k[2].x > 0.3 && r.k[2].y > 0.3 && r.k[2].n === 2, 'konumlar: ' + JSON.stringify(r.k));
    // yönsüz giriş aynen çalışır + geri al + klavye
    await tus('9'); await yon('←'); await p.locator('.ym-sira button', { hasText: 'Geri al' }).click(); esit(await p.locator('.ym-ok i').count(), 0, 'geri al yönü de siler');
    await p.keyboard.press('9'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('8'); await p.keyboard.press('8'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    r = await kayit(B, 8); dogrula(r.s.join(',') === '9,8,8' && r.k[0].y < 0 && r.k[1].x == null, 'klavye ve yönsüz: ' + JSON.stringify(r));
    // düşüş ipucu Sıradaki girişinden okunur
    for (const s of [9, 10]) { await p.evaluate((s) => { yzGuncelle((x) => { x.durum.seri = s; }); yzCiz(); }, s); await p.evaluate((a) => ymSporcu(yzEnc(a)), ilk); for (let i = 0; i < 3; i++) { await tus('6'); await yon('↓'); } await p.locator('.ym-sira button', { hasText: 'Kaydet' }).click(); await p.waitForTimeout(300); }
    await p.locator('#yzu-masa .yzu-sat').first().click(); const y = await p.innerText('.yzu-ip'); dogrula(/halka aşağıda/.test(y) && /Şunu söyleyin/i.test(y), 'ipucu: ' + y); await p.screenshot({ path: O + '2-ipucu.png' });
    await p.setViewportSize({ width: 700, height: 900 }); await p.waitForTimeout(500); await p.evaluate(() => yzCiz()); dogrula(await p.evaluate(() => { const g = document.querySelector('.ym-giris'); return g && g.scrollWidth <= g.clientWidth + 1 && document.documentElement.scrollWidth <= 701; }), '700 px taşma yok'); await p.locator('.ym-sira').screenshot({ path: O + '3-tablet.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('puan + yön, atla, düzelt, klavye, ipucu');
  } finally {
    if (yedek) await p.evaluate((y) => { const w = (a, v) => v == null ? localStorage.removeItem(a) : localStorage.setItem(a, v); w(yzAnahtar(), y.yz); w('dag_yz_arsiv', y.ars); w('dag_km_kalici', y.kk); _kmListe = JSON.parse(y.liste); }, yedek).catch(() => {});
    await ctx.close();
  }
}
