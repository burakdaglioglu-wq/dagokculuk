// v530 (2026-12-08) — kullanıcı: "Motosiklet ve diğer yeni oyunlar sporcuları seçemiyorum". Kendi HUD'u olan oyunlarda (motor + 3B)
// sağ panel gizli, şerit tıklanmıyordu. Kontrol: her oyunda SIRADA kutusu "Kim atacak?" ızgarasını açar, seçilen çocuk sıraya geçer
// ve kutuda adı görünür; şeritteki çocuğa dokununca doğrudan seçilir; animasyon sırasında (kilit) seçim engellenir; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 8); kmOyunListeDegisti && kmOyunListeDegisti(); });
    const oyunlar = ['motor', 'siginak', 'hazineharita', 'catikosu', 'filo'];
    for (const t of oyunlar) {
      await p.evaluate((t) => kmOyunTemaSec(t), t);
      await p.waitForSelector('[data-km-secici]:visible', { timeout: 30000 }); await p.waitForTimeout(600);
      await p.evaluate(() => document.querySelectorAll('[data-k="kapat"]').forEach((b) => b.click()));
      const once = await p.evaluate(() => _kmOyunAktifIndex);
      await p.locator('[data-km-secici]:visible b').first().click();
      dogrula(await p.isVisible('#km-ss'), t + ': Kim atacak? açılır');
      const hedef = await p.evaluate((o) => [...document.querySelectorAll('#km-ss [data-ss]')].map((x) => +x.dataset.ss).filter((j) => j >= 0 && j !== o).pop(), once);
      await p.click('#km-ss [data-ss="' + hedef + '"]'); await p.waitForTimeout(300);
      esit(await p.evaluate(() => _kmOyunAktifIndex), hedef, t + ': seçilen çocuk sırada');
      esit(await p.locator('#km-ss').count(), 0, t + ': ızgara kapanır');
      dogrula(await p.evaluate((h) => { const el = [...document.querySelectorAll('[data-km-secici]')].find((x) => x.offsetParent), a = kmOyunIlkAd(_kmOyunRosterCache[h].ad); return !!el && (el.textContent.includes(a) || el.textContent.includes(a.toLocaleUpperCase('tr-TR'))); }, hedef), t + ': SIRADA kutusunda yeni ad');
      const sk = p.locator('[data-km-sec]:visible');
      if (await sk.count() > 1) { const j = +(await sk.nth(0).getAttribute('data-km-sec')); if (j !== hedef) { await sk.nth(0).click(); await p.waitForTimeout(200); esit(await p.evaluate(() => _kmOyunAktifIndex), j, t + ': şeritten seçim'); } }
    }
    // kilitliyken seçim yok
    const kilit = await p.evaluate(() => { const o = _kmOyunAktifIndex; _kmOyunKilit = true; kmOyunSporcuSeciciAc(); const acik = !!document.getElementById('km-ss'); _kmOyunKilit = false; return { acik, ayni: _kmOyunAktifIndex === o }; });
    esit(kilit.acik, false, 'animasyon sırasında ızgara açılmaz');
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log(oyunlar.join(', ') + ': SIRADA → Kim atacak? · şeritten seçim · kilitte engel');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
