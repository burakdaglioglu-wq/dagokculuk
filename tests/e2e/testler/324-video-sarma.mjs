// v695: ders videosunda sarma çubuğu (5 sn geri/ileri, sürükle, ½×/¼×; duraklatılmışken sarınca durmuş kalır) + kabza videosunun kendi Mola sorusu.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';
export default async function () {
  for (const [w, h] of [[390, 844], [1280, 720]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h });
    try {
      await p.addInitScript(() => { const o = document.createElement.bind(document); window.__vid = []; document.createElement = (t, x) => { const e = o(t, x); if (String(t).toLowerCase() === 'video') window.__vid.push(e); return e; }; });
      await ctx.addInitScript(() => localStorage.setItem('dag_mola_soru', '1')); // v698: soru arası varsayılan kapalı
      await uygulamaAc(p); await karisikSinifArac(p, 'skor'); await p.evaluate(() => kmGeri()); await p.waitForTimeout(500);
      await p.click('.kg-mola'); await p.waitForSelector('#ml .ml-sahne', { timeout: 15000 }); await p.click('#ml [data-hata="teknik"]'); await p.click('#ml [data-vid="teknik"]');
      await p.waitForFunction(() => window.__vid.some((v) => v.duration > 10 && !v.paused && v.currentTime > 0.5) && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 60000 });
      const t = () => p.evaluate(() => { const v = window.__vid.find((x) => x.duration > 10); return { t: v.currentTime, d: v.duration, dur: v.paused, h: v.playbackRate }; }), bas = (s, fs) => p.evaluate(([s, fs]) => document.querySelector((fs ? '.vd-fsbar' : '.vd-alt') + ' .vd-sar [data-s="' + s + '"]').click(), [s, fs]);
      const sar = (x) => p.evaluate((x) => { const g = document.querySelector('.vd-alt .vd-sar input'); g.value = x; g.dispatchEvent(new Event('input')); }, x);
      await sar(20); await p.waitForTimeout(700); let a = await t(); dogrula(a.t > 19.5 && a.t < 22.5 && !a.dur, 'çubuk 20. saniyeye götürür: ' + JSON.stringify(a));
      await bas('-5'); await p.waitForTimeout(400); let b = await t(); dogrula(b.t < a.t - 3.5 && b.t > a.t - 6, '5 sn geri: ' + JSON.stringify(b));
      await p.click('#vd-dur'); await p.waitForTimeout(300); await bas('5'); await p.waitForTimeout(600); const c = await t(); await p.waitForTimeout(500); const e = await t(); dogrula(c.dur && e.t === c.t && c.t > b.t + 4, 'durmuşken sarınca durmuş kalır: ' + JSON.stringify([b, c, e]));
      await p.click('#vd-dur'); await p.waitForTimeout(500); dogrula(!(await t()).dur, 'devam eder');
      await bas('hiz'); esit((await t()).h, 0.5, 'yarım hız'); await bas('hiz'); esit((await t()).h, 0.25, 'çeyrek hız'); await bas('hiz'); esit((await t()).h, 1, 'normal');
      const g = await p.evaluate(() => [...document.querySelectorAll('.vd-alt .vd-sar > *')].map((x) => x.getBoundingClientRect()).every((r) => r.left >= 0 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1)); dogrula(g, 'çubuk ekrana sığar'); dogrula(await yataydaTasmaYok(p), 'yatay taşma');
      await p.screenshot({ path: 'tests/e2e/_cikti/sarma-' + w + '.png' });
      await p.evaluate(() => document.getElementById('vd-fs-btn').click()); await p.waitForTimeout(700); await p.mouse.move(w / 2, h / 2); await p.mouse.move(w / 2 + 5, h / 2); await p.evaluate(() => document.querySelector('.vd-fsbar [data-s="-5"]').click()); await p.waitForTimeout(300);
      const f = await p.evaluate(() => { const r = document.querySelector('.vd-fsbar .vd-sar input').getBoundingClientRect(), u = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return [r.width > 80, r.bottom <= innerHeight, !!(u && u.closest('.vd-sar'))]; }); esit(f.join(), 'true,true,true', 'tam ekranda da çubuk'); await p.screenshot({ path: 'tests/e2e/_cikti/sarma-fs-' + w + '.png' });
      // videonun sonuna sarınca soru gelir; oradan 5 sn geri yine videoya döner
      await p.evaluate(() => vdIc.bastan(0)); await p.waitForTimeout(600); await sar(9999); await p.waitForSelector('.vd-soru, .vd-geri', { timeout: 20000 }); await bas('-5'); await p.waitForTimeout(700); a = await t(); dogrula(a.t > a.d - 7 && !(await p.locator('.vd-soru').count()), 'sorudan videoya geri');
      const s = await p.evaluate(() => { const m = { dosya: 'a10-kabza-a-mi-b-mi-sesli.mp4', grup: 'Klasik Teknik', faz: 'tutus' }, k = MOLA_DERS.konu(m), q = MOLA_DERS.soru(k); return [k, q.s, q.dogru, q.c.length, MOLA_DERS.dene(k) != null, MOLA_DERS.konu({ dosya: 'tk03-kabza-klasik-sesli.mp4', faz: 'tutus' })]; });
      esit(JSON.stringify(s), JSON.stringify(['kabza10', 'Baskı elinin neresinde olmalı?', 'Başparmağımın altındaki etli yerde', 3, true, 'tutus']), 'kabza sorusu');
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    } finally { await ctx.close(); }
  }
}
