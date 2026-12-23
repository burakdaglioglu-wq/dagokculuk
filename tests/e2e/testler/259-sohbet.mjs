// 💬 Antrenör sohbeti (v617). Kullanıcı: "bütün oyunlarda konuşmaları geliştir; tavsiye verici de olsun moral verici de, bazen dostluğu övsün;
// gerçekçi ses tonu, eğlenceli ama gerçek". kisiSec ortak olduğundan bütün oyunlarda geçerli; gerilim katmanı da kayıtlı sesle konuşur.
import { sayfaAc, uygulamaAc, dogrula, esit, B } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p);
    const r = await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-an.js?v=15'); const K = window._anKisi, o = {}, v = await (await fetch('/ses/an/var.json?v=' + Date.now())).json();
      o.eksik = Object.keys(AN_CUMLE).filter((k) => /^[sg]_/.test(k)).filter((k) => !v[k] || v[k][0].length !== AN_CUMLE[k][0].length);
      o.havuz = ['s_ovgu', 's_tavsiye', 's_moral', 's_dost'].map((k) => AN_CUMLE[k][0].length).join();
      const tur = (kat, a) => [0, 0.6, 0.95].map((z) => K.sohbetTur(kat, a, z)).join();
      o.iyi = tur(null, [9, 8, 8]); o.orta = tur(null, [5, 6, 4]); o.zayif = tur(null, [1, 2, 3]);
      // 120 seri: sohbet çok gelir, dostluk üst üste gelmez, aynı cümle hemen tekrar etmez
      localStorage.removeItem('dag_km_an_kisi'); await new Promise((c) => setTimeout(c, 800)); const g = [];
      for (let i = 0; i < 120; i++) { const x = K.kisiSec({ g: 'test', ad: 'Ç' + (i % 6) }, i % 2 ? ['8', '9', '7'] : ['3', '5', 'M']); if (x && /^s_/.test(x.t)) g.push(x.t + x.j); }
      o.say = g.length; o.tur = new Set(g.map((x) => x.replace(/\d+$/, ''))).size; o.ustuste = g.some((x, i) => i && /^s_dost/.test(x) && /^s_dost/.test(g[i - 1])); o.tekrar = g.some((x, i) => g.slice(0, i).filter((y) => y.replace(/\d+$/, '') === x.replace(/\d+$/, '')).slice(-3).includes(x));
      window.__anSohbetKapali = true; o.kapali = [...Array(30)].some(() => K.sohbetSec(null, [5, 5, 5])); window.__anSohbetKapali = false;
      localStorage.removeItem('dag_km_an_kisi'); o.soyle = typeof window.anSoyle; return o;
    });
    esit(r.eksik.join(), '', 'kaydı eksik havuz'); esit(r.havuz, '12,12,12,12', 'havuz boyları');
    esit(r.iyi, 's_ovgu,s_ovgu,s_dost', 'iyi seri'); esit(r.orta, 's_tavsiye,s_moral,s_dost', 'orta seri'); esit(r.zayif, 's_moral,s_tavsiye,s_dost', 'zayıf seri');
    dogrula(r.say > 40 && r.tur === 4, `sohbet sıklığı ${r.say}, tür ${r.tur}`); dogrula(!r.ustuste, 'dostluk üst üste gelmemeli'); dogrula(!r.tekrar, 'cümle hemen tekrar etmemeli'); dogrula(!r.kapali, 'kapatılabilmeli'); esit(r.soyle, 'function', 'anSoyle');
    esit((await fetch(B + '/ses/an/s_dost-0-9.mp3')).status, 200, 'ses dosyası');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log(`💬 sohbet: 4 havuz × 12 kayıt + oyun içi 13 kayıt, 120 seride ${r.say} sohbet ✓`);
  } finally { await ctx.close(); }
}
