// v696: a11–a28 havuzda, oynar, her birinin kendi sorusu var; 37 düzeltilmiş klasik yalnız kendileri yeniden iner (s alanı); Mola › Teknik › Oklar nereye? açılır.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function () {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'skor'); await p.evaluate(() => dagskEkYukle('dagsk-mola-ders.js?v=6'));
    const r = await p.evaluate(async () => { const H = { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || '' }, j = await (await fetch('/ders-havuzu/havuz.json', { headers: H })).json(), y = j.videolar.filter((v) => /^a(1[1-9]|2[0-8])-/.test(v.dosya)), sure = []; for (const m of y) { const b = await (await fetch('/ders-havuzu/' + m.dosya, { headers: H })).blob(), v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(b); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error(m.dosya)); }); sure.push(v.duration > 20 && v.duration < 60 && m.anlar.every((a) => a.t < v.duration)); URL.revokeObjectURL(v.src); } return { g: ['Bırakış ve Sırt', 'Oklarım Nereye?'].map((g) => y.filter((v) => v.grup === g).length).join(), n: y.length, sure: sure.every(Boolean), soru: new Set(y.map((m) => MOLA_DERS.SORU[MOLA_DERS.konu(m)][0].s)).size, dene: y.every((m) => MOLA_DERS.dene(MOLA_DERS.konu(m)).m.length === 3), s: j.videolar.filter((v) => v.s === 5 && /^(tk|h)\d\d-/.test(v.dosya)).length, surum: j.surum }; });
    esit(JSON.stringify(r), JSON.stringify({ g: '10,6', n: 18, sure: true, soru: 18, dene: true, s: 37, surum: 4 }), 'havuz');
    await p.evaluate(() => kmMolaAc()); await p.waitForSelector('#ml .ml-sahne'); await p.click('#ml [data-hata="teknik"]'); await p.click('#ml [data-vid="oklar"]'); await p.waitForFunction(() => /Oklarım Nereye\? · /.test((document.getElementById('vd-baslik') || {}).textContent || '') && !document.querySelector('#vd-kok .vd-yuk'), null, { timeout: 60000 }); await p.waitForTimeout(1500); await p.screenshot({ path: 'tests/e2e/_cikti/326-oklar.png' });
    const g = hatalar.filter((x) => !/favicon|Failed to load resource|NotSupported|AbortError|NotAllowed|quota/.test(x)); esit(g.length, 0, 'sayfa hatası: ' + g.join(' | '));
  } finally { await ctx.close(); }
}
