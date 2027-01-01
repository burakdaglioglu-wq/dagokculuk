// 👉 Para sekmelerinde parmakla kaydırma (v684). Dokunma olayları CDP ile gerçek gönderilir (tarayıcının kendi kaydırması da işler).
import { sayfaAc, uygulamaAc, yoneticiAc, dogrula, esit, miloOturumAl, B } from '../yardimci.mjs';
export default async function ({ log }) {
  const parmak = async (ctx, p) => { const c = await ctx.newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 2 });
    return async (x, y, dx, dy = 0) => { const n = (t, q) => c.send('Input.dispatchTouchEvent', { type: t, touchPoints: q }); await n('touchStart', [{ x, y }]); for (let i = 1; i <= 8; i++) await n('touchMove', [{ x: x + dx * i / 8, y: y + dy * i / 8 }]); await n('touchEnd', []); await p.waitForTimeout(350); }; };
  { const { ctx, p, hatalar } = await sayfaAc({ genislik: 390, yukseklik: 844 });
    try {
      await uygulamaAc(p); await p.evaluate(() => { _aidatKilitAcikMi = true; _aidatSon = Date.now(); }); await yoneticiAc(p, 'aidat'); await p.locator('#pr-sek button', { hasText: 'Özet' }).click(); await p.waitForSelector('#pr-kok .kart');
      const k = await parmak(ctx, p), sek = () => p.evaluate(() => document.querySelector('#pr-sek button.on').textContent.replace(/^Yerler ve.*/, 'Yerler')), taze = () => p.evaluate(() => { _aidatSon = Date.now(); });
      for (const [w, h] of [[390, 844], [820, 1180]]) { await p.setViewportSize({ width: w, height: h }); await taze(); const X = w - 60, Y = h * .55, S = w > 800 ? 330 : 60; // 820: solda menü çubuğu
        await k(S, Y, 260); esit(await sek(), 'Özet', w + ' ilk sekmede sağa');
        for (const s of ['Aidat', 'Hareketler', 'Düzenli', 'Yerler']) { await k(X, Y, -(w - 130)); esit(await sek(), s, w + ' sola'); }
        await p.waitForSelector('#up-kok .up-sek'); await k(X, Y, -(w - 130)); esit(await p.evaluate(() => [document.querySelector('#pr-sek .on').textContent.includes('Yerler'), UP.s].join()), 'true,fiyat', w + ' içteki sekme'); await k(S, Y, 260); esit(await p.evaluate(() => UP.s), 'yer', 'içteki geri');
        for (const s of ['Düzenli', 'Hareketler', 'Aidat', 'Özet']) { await k(S, Y, 260); esit(await sek(), s, w + ' sağa'); } }
      await p.setViewportSize({ width: 390, height: 844 }); await p.locator('#pr-sek button', { hasText: 'Hareketler' }).click(); await p.waitForSelector('#pr-ara');
      await k(300, 600, -40); esit(await sek(), 'Hareketler', 'kısa'); await k(300, 700, -90, -300); esit(await sek(), 'Hareketler', 'dikey'); await k(8, 500, 260); esit(await sek(), 'Hareketler', 'kenar');
      await p.locator('#pr-ara').scrollIntoViewIfNeeded(); { const r = await p.locator('#pr-ara').boundingBox(); await k(r.x + r.width - 40, r.y + r.height / 2, -220); esit(await sek(), 'Hareketler', 'yazı alanı'); }
      await p.evaluate(() => { const e = document.createElement('div'); e.id = 'zz-kay'; e.style.cssText = 'overflow-x:auto;height:120px'; e.innerHTML = '<div style="width:1500px;height:100px">x</div>'; document.getElementById('pr-sek').after(e); e.scrollIntoView({ block: 'center' }); });
      { const r = await p.locator('#zz-kay').boundingBox(); await k(330, r.y + 50, -250); esit(await sek(), 'Hareketler', 'yana kayan tablo'); dogrula(await p.evaluate(() => document.getElementById('zz-kay').scrollLeft) > 50, 'tablo kaymıyor'); }
      await p.evaluate(() => { const e = document.getElementById('zz-kay'); e.id = 'uh-kart'; e.innerHTML = ''; }); { const r = await p.locator('#uh-kart').boundingBox(); await k(330, r.y + 50, -250); esit(await sek(), 'Hareketler', 'aile kartı'); }
      esit(hatalar.length, 0, 'DAĞ hata: ' + hatalar.join(' | '));
    } finally { await ctx.close(); } }
  { const tok = await miloOturumAl(), { ctx, p, hatalar } = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 });
    try {
      await ctx.addInitScript((x) => { try { localStorage.setItem('milo_oturum', x); localStorage.setItem('milo_kagit_aktarim_2026_10', '1'); } catch (e) {} }, tok);
      await p.goto(B + '/milo/'); await p.waitForFunction(() => typeof miloUygulamayaGir === 'function', null, { timeout: 30000 }); await p.evaluate(() => miloAntrenorGirisAc()); await p.waitForFunction(() => miloOturum && miloUyeler.length, null, { timeout: 20000 }); await p.waitForTimeout(800);
      await p.evaluate(() => { miloAidatAcik = true; miloSekme('aidat'); }); await p.waitForSelector('#milo-aidat-sek'); const k = await parmak(ctx, p), g = () => p.evaluate(() => miloAidatGorunum); await p.evaluate(() => { miloAidatGorunum = 'ozet'; miloAidatCiz(); }); await p.waitForSelector('#pr-g1');
      for (const [dx, s] of [[260, 'ozet'], [-260, 'panel'], [-260, 'hareket'], [-260, 'duzenli'], [-260, 'yerler'], [-260, 'yerler'], [260, 'yerler'], [260, 'duzenli'], [260, 'hareket'], [260, 'panel'], [260, 'ozet']]) { const x = dx < 0 ? 330 : 60; await p.waitForTimeout(400); await k(x, await p.evaluate((x) => { for (let y = 740; y > 220; y -= 9) if ([-16, 0, 16].every((d) => { const e = document.elementFromPoint(x, y + d); if (!e || e.closest(KY_YASAK)) return false; for (let q = e; q && q !== document.body; q = q.parentElement) if (q.scrollWidth > q.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(q).overflowX)) return false; return true; })) return y; return 0; }, x), dx); esit(await g(), s, 'Milo ' + dx); }
      await p.evaluate(() => miloSekme('uyeler')); await p.waitForTimeout(400); await k(330, 600, -260); esit(await g(), 'ozet', 'başka ekranda çalıştı'); esit(hatalar.length, 0, 'Milo hata: ' + hatalar.join(' | '));
    } finally { await ctx.close(); } }
  log('DAĞ 5 sekme 390 + 820, Milo 5 sekme, tablo / yazı / kenar / dikey / aile kartı karışmıyor');
}
