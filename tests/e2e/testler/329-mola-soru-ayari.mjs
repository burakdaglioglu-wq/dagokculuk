// ☕ v698 (kullanıcı: "20 sn beklemek istemiyoruz", kapatıp açma ayarı): videolar arası soru/deneme varsayılan kapalı → video bitince doğrudan sıradaki video;
// mola ekranındaki anahtar açar, soruda "Hep kapat" kapatır. 390 ve 1280 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';
export default async function () {
  for (const [w, h] of [[390, 844], [1280, 720]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h });
    await ctx.addInitScript(() => { const o = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { if (this.tagName === 'VIDEO') window._v = this; return o.call(this); }; });
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'skor'); await p.evaluate(() => { localStorage.removeItem('dag_mola_soru'); kmGeri(); }); await p.waitForTimeout(500);
      await p.click('.kg-mola'); const A = p.locator('#ml [data-soru]'); await A.waitFor({ timeout: 15000 });
      const durum = () => A.getAttribute('aria-checked');
      esit(await durum(), 'false', 'varsayılan kapalı'); dogrula(await yataydaTasmaYok(p), 'taşma');
      dogrula(await A.evaluate((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.height >= 40 && !!document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2).closest('[data-soru]'); }), 'anahtar görünür');
      if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/mola-' + w + '.png' });
      const videoAc = async () => { await p.evaluate(() => { window._v = null; }); await p.click('#ml [data-hata="teknik"]'); await p.click('#ml [data-vid="oklar"]'); await p.waitForFunction(() => /Oklarım/.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 60000 }); await p.waitForFunction(() => (window._v || {}).duration > 1, null, { timeout: 30000 }); };
      const sonaSar = () => p.evaluate(() => { const v = window._v; v.currentTime = v.duration - .4; });
      const ad = () => p.textContent('#vd-baslik');
      // kapalı: soru çıkmadan sıradaki video
      await videoAc(); const ilk = await ad(); await p.evaluate(() => { window._kart = 0; new MutationObserver(() => { if (document.querySelector('.vd-soru,.vd-geri')) window._kart++; }).observe(document.getElementById('vd-kok'), { childList: true, subtree: true }); });
      await sonaSar(); await p.waitForFunction((a) => document.getElementById('vd-baslik').textContent !== a, ilk, { timeout: 9000 }); esit(await p.evaluate(() => window._kart), 0, 'kapalıyken soru çıkmaz');
      await p.click('#vd-kapat-btn'); await p.waitForTimeout(800); await p.click('#ml [data-hata="0"]');
      // aç → video bitince soru; Hep kapat → sıradaki video ve anahtar kapalı
      await A.click(); esit(await durum(), 'true', 'açıldı'); await videoAc(); const iki = await ad(); await sonaSar(); await p.waitForSelector('.vd-soru [data-hep]', { timeout: 15000 }); await p.waitForTimeout(500);
      if (process.env.EKRAN) await p.screenshot({ path: process.env.EKRAN + '/soru-' + w + '.png' });
      dogrula(await p.evaluate(() => [...document.querySelectorAll('.vd-soru .vd-gec')].every((b) => { const r = b.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight; })), 'Geç ve Hep kapat sığar');
      await p.click('.vd-soru [data-hep]'); await p.waitForFunction((a) => document.getElementById('vd-baslik').textContent !== a, iki, { timeout: 9000 });
      await p.click('#vd-kapat-btn'); await p.waitForTimeout(800); esit(await p.evaluate(() => localStorage.getItem('dag_mola_soru')), '0', 'kapalı saklandı');
      await p.evaluate(() => { mlKapat(); mlAc(); }); esit(await durum(), 'false', 'mola yeniden açılınca kapalı');
      esit(hatalar.length, 0, hatalar.join(' | '));
    } finally { await ctx.close(); }
  }
}
