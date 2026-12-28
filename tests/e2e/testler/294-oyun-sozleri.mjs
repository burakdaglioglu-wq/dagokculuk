// 💬 Oyunların kendi sözleri (v655). Kullanıcı: "oyundaki cümleleri geliştirelim, pekiştirelim".
// 14 oyunun 3 kademede (iyi, orta, zayıf) kendi antrenör sözü ve kaydı var; rekor / harika / bitiş anını robot ses değil kayıt söyler.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 800 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => { kmOyunTemaSec('blok'); return kmOyunAnHazir(); }); await p.waitForTimeout(1500);
    const r = await p.evaluate(async () => {
      const O = ['canavarlar', 'dojo', 'firtina', 'kup', 'parkur', 'gizlikelime', 'resimavi', 'baskin', 'kale', 'ninjakale', 'dedektif', 'hayalet', 'hapsirik', 'zombi', 'genel'], B = ['b_rekor', 'b_harika', 'b_bitis'];
      const v = await (await fetch('/ses/an/var.json?v=' + Date.now())).json(), o = { yok: [], eksik: [], uzun: [], tekrar: [] }, gor = {};
      for (const t of O.concat(B)) AN_CUMLE[t].forEach((h, k) => { if (!h.length) { if (O.includes(t)) o.yok.push(t + k); return; }
        if (((v[t] || [])[k] || []).length < h.length) o.eksik.push(t + '-' + k); h.forEach((m) => { if (m.length > 90) o.uzun.push(m); if (gor[m]) o.tekrar.push(m); gor[m] = 1; }); });
      o.on2 = Object.keys(gor).filter((m) => /on ?ikiden|12.den|yıldız kazan|zar at/i.test(m));
      // oyunun kendi sözü artık duyuluyor: 200 seride canavarlar sözü ≥ %25
      localStorage.removeItem('dag_km_oyun_sessiz'); localStorage.removeItem('dag_km_an_kisi'); const A = window.Audio, ses = []; window.Audio = function (s) { ses.push(String(s)); const a = new A(); a.play = () => { setTimeout(() => a.onended && a.onended(), 1); return Promise.resolve(); }; return a; };
      for (let i = 0; i < 200; i++) anSpikerSoyle('canavarlar', { g: 'test', ad: 'Ç' + (i % 6) }, i % 2 ? ['8', '9', '7'] : ['3', '5', 'M']);
      const an = ses.filter((s) => /\/ses\/an\//.test(s)); o.toplam = an.length; o.kendi = an.filter((s) => /canavarlar-/.test(s)).length; await new Promise((c) => setTimeout(c, 700));
      // afiş: robot değil kayıt
      const robot = []; window.speechSynthesis.speak = (u) => robot.push(u.text); ses.length = 0; o.afis = {}; _kmOyunSesliMod = true;
      for (const [k, b] of [['rekor', 'b_rekor'], ['bitis', 'b_bitis']]) { ses.length = 0; kmOyunBanner('DENEME', 'Deneme', k); await new Promise((c) => setTimeout(c, 300)); o.afis[b] = ses.some((s) => s.includes('/ses/an/' + b + '-0-')); }
      o.robot = robot.length; _kmOyunSesliMod = false; window.Audio = A; localStorage.removeItem('dag_km_an_kisi'); return o;
    });
    esit(r.yok.join(), '', 'sözü olmayan kademe'); esit(r.eksik.join(), '', 'kaydı eksik'); esit(r.uzun.join(' | '), '', 'çok uzun söz'); esit(r.tekrar.join(' | '), '', 'tekrar eden söz'); esit(r.on2.join(' | '), '', 'yasak söz');
    dogrula(r.kendi / r.toplam >= 0.25, `oyunun kendi sözü az duyuluyor: ${r.kendi}/${r.toplam}`);
    esit(JSON.stringify(r.afis), '{"b_rekor":true,"b_bitis":true}', 'afiş kaydı'); esit(r.robot, 0, 'afişte robot ses');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log(`💬 oyun sözleri: 14 oyun × 3 kademe kayıtlı, oyunun kendi sözü ${r.kendi}/${r.toplam}, afişte robot yok ✓`);
  } finally { await ctx.close(); }
}
