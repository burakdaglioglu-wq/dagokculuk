// 👈 v688 (kullanıcı: "sol kenarından başlayan kaydırma geri götürsün, ortadan yapılan kaydırma sekme değiştirsin").
// Gerçek dokunuşla: profil geri/ileri, bölüm gezme, kaydedilmemiş yazı, Karışık Sınıf aracı/ana ekranı/oyunu, Milo profili.
import { sayfaAc, uygulamaAc, yoneticiAc, karisikSinifArac, dogrula, esit, miloOturumAl, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const hepsi = [];
  const kur = async (ctx, p) => { const c = await ctx.newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 }); const n = (t, q) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: q });
    return async (x, dx, y = 430, ara) => { await n('touchStart', [{ x, y }]); for (let i = 1; i <= 6; i++) await n('touchMove', [{ x: x + dx * i / 6, y }]); if (ara) await ara(); await n('touchEnd', []); await p.waitForTimeout(500); }; };
  const profil = async (p, kay, ad, cek) => {
    const kart = () => p.locator('#yn-kart').count(), kim = await p.evaluate(() => YN.kart), ust = () => p.evaluate(() => document.getElementById('yn-kart').scrollTop); await p.waitForTimeout(1200);
    const sec = () => p.evaluate(() => { const k = document.getElementById('yn-kart'); k.scrollTop = 0; });
    // ortadan: bölüm değişir, ekran kapanmaz
    const yer = () => p.evaluate(() => { for (let y = 250; y < innerHeight - 60; y += 11) { let t = false; for (const d of [-14, 0, 14]) for (const x of [70, 320]) { for (let q = document.elementFromPoint(x, y + d); q && q !== document.body; q = q.parentElement) if (q.matches(KY_YASAK) || (q.scrollWidth > q.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(q).overflowX))) t = true; } if (!t) return y; } return 0; });
    await sec(); let y = await yer(); dogrula(y > 0, ad + ' ortada yer yok'); await kay(320, -240, y); await p.waitForTimeout(700); const u1 = await ust(); dogrula(u1 > 30, ad + ' ortadan sola: sıradaki bölüme gitmedi'); esit(await kart(), 1, ad + ' ortadan kaydırma kapatmamalı');
    y = await yer(); if (y) { await kay(70, 240, y); await p.waitForTimeout(700); dogrula(await ust() < u1, ad + ' ortadan sağa: önceki bölüm'); } esit(await kart(), 1, ad + ' ortadan sağa kaydırma kapatmamalı');
    // kenardan: geri, sonra ileri, sonra yine geri
    await kay(12, 200, 430, async () => { esit(await p.locator('.ky-ok.sol.tamam').count(), 1, ad + ' geri oku'); if (cek) await cek(); }); esit(await kart(), 0, ad + ' kenardan geri gitmedi'); esit(await p.locator('.ky-ok').count(), 0, 'ok kaldı');
    await kay(380, -200); esit(await p.evaluate(() => YN.kart), kim, ad + ' ileri gitmedi'); await p.waitForTimeout(600);
    await kay(12, 30); esit(await kart(), 1, ad + ' kısa hareket geri gitmemeli'); await kay(12, 200); esit(await kart(), 0, ad + ' ikinci geri');
  };
  { const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await uygulamaAc(p); await yoneticiAc(p, 'kullanicilar'); await p.waitForSelector('#ys-ekran .ys-sat:not(.bas)'); const kay = await kur(ctx, p);
      const sk = await p.evaluate(() => yoneticiSekmeAktif); await kay(12, 200); esit(await p.evaluate(() => yoneticiSekmeAktif), sk, 'geri düğmesi olmayan yerde kenar bir şey yapmamalı');
      await p.locator('#ys-ekran .yn-isim').first().click(); await p.waitForSelector('#yn-kart-ic .yn-p-atla'); await profil(p, kay, 'DAĞ profil', () => process.env.E2E_EKRAN && p.screenshot({ path: process.env.E2E_EKRAN + '-kenar.png' }));
      // kaydedilmemiş yazı
      await p.locator('#ys-ekran .yn-isim').first().click(); await p.waitForSelector('#yn-kart-ic'); await p.evaluate(() => { const t = document.createElement('textarea'); t.id = 'zz'; document.getElementById('yn-kart-ic').prepend(t); t.value = 'yarım'; }); await kay(12, 200); esit(await p.locator('#yn-kart').count(), 1, 'yarım yazı varken kapanmamalı');
      await p.evaluate(() => { document.getElementById('zz').remove(); }); await kay(12, 200); esit(await p.locator('#yn-kart').count(), 0, 'yazı yokken geri');
      // başka düğmeye basınca ileri unutulur
      await p.locator('#ys-ekran .ap-araclar .ana').click(); await kay(380, -200, 600); esit(await p.locator('#yn-kart').count(), 0, 'ileri unutulmalı');
    } finally { await ctx.close(); } }
  { const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'yoklamaanaliz'); const kay = await kur(ctx, p), hal = () => p.evaluate(() => [document.getElementById('karisik-platform').style.display !== 'none', document.getElementById('km-icerik').style.display !== 'none', _kmAktifSekme]);
      await p.waitForTimeout(600); await kay(12, 200, 500); let h = await hal(); dogrula(h[0] && !h[1], 'KM araçtan geri ' + h); await kay(12, 200, 500); h = await hal(); dogrula(h[0], 'KM ana ekrandan çıkmamalı');
      await kay(380, -200, 500); h = await hal(); esit(h[1] && h[2], 'yoklamaanaliz', 'KM ileri'); await p.evaluate(() => kmAracSec('oyunlar')); await p.waitForTimeout(900); await kay(12, 200, 500); h = await hal(); dogrula(h[1] && h[2] === 'oyunlar', 'oyundan kazara çıkmamalı ' + h);
    } finally { await ctx.close(); } }
  { const tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 }); hepsi.push(hatalar);
    try {
      await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await p.waitForTimeout(900);
      const kay = await kur(ctx, p); await p.evaluate(() => miloSekme('uyeler')); await p.waitForSelector('.mul-sat'); const pr = () => p.locator('#milo-profil-modal').isVisible(); await p.locator('.mul-sat button', { hasText: 'Profil' }).first().click(); await p.waitForSelector('#milo-profil-modal', { state: 'visible' }); await p.waitForTimeout(500); await kay(320, -240, 500); dogrula(await pr(), 'Milo Profil ortadan kapanmamalı'); await kay(12, 200, 500); dogrula(!await pr(), 'Milo Profil kenardan geri'); await kay(380, -200, 500); dogrula(await pr(), 'Milo Profil ileri'); await kay(12, 200, 500);
      await p.locator('.mul-sat button', { hasText: 'Kart' }).first().click(); await p.waitForSelector('#yn-kart-ic .yn-p-atla'); await profil(p, kay, 'Milo profil');
      esit(await p.evaluate(() => miloAktifSekme), 'uyeler', 'Milo sekmesi yerinde kalmalı');
    } finally { await ctx.close(); } }
  esit(hepsi.flat().length, 0, 'sayfa hatası: ' + hepsi.flat().join(' | ')); log('DAĞ + Milo profil, Karışık Sınıf: kenar geri/ileri, orta bölüm');
}
