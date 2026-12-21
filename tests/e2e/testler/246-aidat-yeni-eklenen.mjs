// 🆕 Aidat › "Yeni eklenenler" filtresi (2026-12-22, kullanıcı: "burada yeni eklenenler diye filtre koymanı da istiyorum").
// Bu ay ya da geçen ay başlayanlar (katılma tarihi → ilk geliş → ilk ödeme); eski sporcu listede yok; satırda "… başladı".
// Bellekte geçici aidat kaydı (sunucuya yazmaz), sonunda eski hali.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const n = new Date(), ay = n.getFullYear() + '-' + String(n.getMonth() + 1).padStart(2, '0');
  const { ctx, p } = await sayfaAc({ genislik: 1280, yukseklik: 900 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    yedek = await p.evaluate(({ ay }) => {
      let g = AIDAT_GRUPLAR.find((x) => Object.keys(turnuvaDB[x] || {}).filter((ad) => !turnuvaDB[x][ad].pasif && !turnuvaDB[x][ad].donduruldu && yonKisiTuru(x, ad) === 'sporcu').length >= 2);
      let l = Object.keys(turnuvaDB[g]).filter((ad) => !turnuvaDB[g][ad].pasif && !turnuvaDB[g][ad].donduruldu && yonKisiTuru(g, ad) === 'sporcu').slice(0, 2);
      let y = { g, l, kayit: l.map((ad) => JSON.stringify(aidatDB[ad] || null)), sp: l.map((ad) => JSON.stringify({ m: turnuvaDB[g][ad].aidatMuaf || false, k: turnuvaDB[g][ad].katilmaTarihi || null })) };
      window.__eskiPut = _aidatDuesPut; _aidatDuesPut = function () {};
      l.forEach((ad) => { turnuvaDB[g][ad].aidatMuaf = false; aidatDB[ad] = {}; });
      turnuvaDB[g][l[0]].katilmaTarihi = ay + '-03'; turnuvaDB[g][l[1]].katilmaTarihi = '2020-01-01';
      _aidatKilitAcikMi = true; _aidatAltSekme = 'panel';
      let d = document.createElement('div'); d.id = 'tmp-aidat'; d.style.cssText = 'position:fixed;inset:0;z-index:30000;overflow:auto;background:#0b0d10;padding:12px'; document.body.appendChild(d);
      y.eskiHedef = renderHedefId; renderHedefId = 'tmp-aidat'; egitmenRenderAidat();
      return y;
    }, { ay });
    await p.waitForSelector('#tmp-aidat .ap .ap-kpi', { timeout: 20000 });
    await p.evaluate((g) => { AP.grup = g; AP.liste = 'bekleyen'; AP.sayfa = 0; apYenile(); }, yedek.g);
    const dug = p.locator('#tmp-aidat .ap-sekmeler button', { hasText: 'Yeni eklenenler' });
    await dug.waitFor({ timeout: 5000 }); await dug.click(); await p.waitForTimeout(400);
    const metin = await p.locator('#tmp-aidat .ap-satirlar').textContent();
    dogrula(metin.indexOf(yedek.l[0]) >= 0, 'yeni sporcu listede: ' + yedek.l[0]);
    dogrula(metin.indexOf(yedek.l[1]) < 0, 'eski sporcu listede yok: ' + yedek.l[1]);
    dogrula(/başladı/.test(metin), 'satırda başladığı ay yazıyor');
    esit(await p.evaluate(() => AP.liste), 'yeniek', 'filtre seçili');
    await p.screenshot({ path: 'tests/e2e/_cikti/246-yeni-eklenen.png' });
    log('yeni eklenenler: ' + (await dug.textContent()).replace(/\s+/g, ' ').trim());
  } finally {
    if (yedek) await p.evaluate((y) => { try { _aidatDuesPut = window.__eskiPut; y.l.forEach((ad, i) => { let k = JSON.parse(y.kayit[i]); if (k) aidatDB[ad] = k; else delete aidatDB[ad]; let s = JSON.parse(y.sp[i]); turnuvaDB[y.g][ad].aidatMuaf = s.m; turnuvaDB[y.g][ad].katilmaTarihi = s.k; }); renderHedefId = y.eskiHedef; let e = document.getElementById('tmp-aidat'); if (e) e.remove(); } catch (e) { } }, yedek);
    await ctx.close();
  }
}
