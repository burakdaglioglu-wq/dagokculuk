// v694: anatomili "Kabza tutuşu: A mı, B mi?" videosu havuzda (Klasik Teknik, tk03'ün arkasında), Mola teknik videolarında açılır ve görüntü gelir.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function () {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  try {
    await p.addInitScript(() => { const o = document.createElement.bind(document); window.__vid = []; document.createElement = (t, x) => { const e = o(t, x); if (String(t).toLowerCase() === 'video') window.__vid.push(e); return e; }; });
    await uygulamaAc(p); await karisikSinifArac(p, 'skor');
    const l = await p.evaluate(async () => (await (await fetch('/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || sessionStorage.getItem('dag_oturum') || '' } })).json()).videolar.map((v) => [v.grup, v.dosya, v.altyazi, v.ses]));
    const i = l.findIndex((v) => /^a10-/.test(v[1])); dogrula(i > 0 && /^tk03/.test(l[i - 1][1]), 'havuzda tk03 ardında'); esit(l[i][0] + l[i][2] + l[i][3], 'Klasik Tekniktruetrue', 'kayıt');
    const r = await p.evaluate(async (d) => { const h = { 'x-dagsk-oturum': localStorage.getItem('dag_oturum') || sessionStorage.getItem('dag_oturum') || '' }, b = await (await fetch('/ders-havuzu/' + d, { headers: h })).blob(), v = document.createElement('video'); v.muted = true; v.src = URL.createObjectURL(b); await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = no; }); return [v.videoWidth, v.videoHeight, Math.round(v.duration), (await fetch('/ders-havuzu/' + d, { credentials: 'omit' })).status]; }, l[i][1]);
    esit(r.slice(0, 3).join(), '720,1280,47', 'video oynar'); dogrula(r[3] >= 400, 'oturumsuz açılmaz');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await ctx.close(); }
}
