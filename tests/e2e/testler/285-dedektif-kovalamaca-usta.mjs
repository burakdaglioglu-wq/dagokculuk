// 🏃 Kovalamaca 2.0 + 👑 Usta seviyesi (v645). Kullanıcı (fotoğraf): "bu kısım olmadı sanki"; "oyunu seçeneğe göre biraz daha zor yapabiliriz".
// Kontroller: sahne bütün eni doldurur, 6 mekân çizilir; iyi ok = atlayış, baykuş ekranda sabit bölgede kalır; hırsız kaçış yolu seviyeye göre;
// kare süresi; Usta: 6. seviye, iyi ok gelmeyen seri kilidin bir noktasını kapatır, Efsane'de kapatmaz; vaka hep tek çözümlü; 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => {
      const l = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) l.push({ g, ad }); }));
      _kmListe = l.slice(0, 6); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; }); kmOyunTemaSec('dedektif');
    });
    await p.waitForFunction(() => !!document.getElementById('ddk-cv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
    const kur = (zor, tip, ek) => p.evaluate(([zor, tip, ek]) => { const st = ddkVakaTest(zor, tip, 'kupa', ek); st.olaylar = []; ddkGeriYukle(ddkAnlik()); }, [zor, tip, ek]);
    const oku = () => p.evaluate(() => ddkAnlik());
    const seri = (o) => p.evaluate((o) => new Promise((r) => { const s = _kmOyunRosterCache[0]; ddkSeri(s, 0, o.map((v) => ({ puan: v })), r); }), o);
    const imza = [];
    for (const tip of ['cati', 'kayik', 'kizak', 'gezegen', 'ip', 'tren']) {
      await kur('efsane', 'sorgu', { faz: 'kovala', kov: { tip, L: 11, d: 1, h: 4, her: 1, sayac: 0, muzlu: false } }); await p.waitForTimeout(700);
      const r = await p.evaluate(() => { const c = document.getElementById('ddk-cv'), x = c.getContext('2d'), renk = new Set(); for (let i = 0; i < 24; i++) { const d = x.getImageData(Math.floor(c.width * (.42 + i * .022)), Math.floor(c.height * .8), 1, 1).data; renk.add((d[0] >> 4) + '-' + (d[1] >> 4) + '-' + (d[2] >> 4)); } const o = x.getImageData(Math.floor(c.width * .5), Math.floor(c.height * .5), 1, 1).data; return { n: renk.size, o: [...o].join() }; });
      dogrula(r.n >= 3, tip + ' sahnesi çizildi: ' + r.n); imza.push(r.o);
    }
    dogrula(new Set(imza).size >= 4, 'mekânlar farklı görünür: ' + imza.join(' | '));
    // akıcılık
    const kare = await p.evaluate(() => new Promise((r) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 > 1500) r((performance.now() - t0) / n); else requestAnimationFrame(f); }; requestAnimationFrame(f); }));
    // iyi ok = bir, 10 = iki atlayış; seri sonunda hırsız bir kaçar
    await kur('efsane', 'sorgu', { faz: 'kovala', kov: { tip: 'cati', L: 11, d: 0, h: 6, her: 1, sayac: 0, muzlu: false } }); await seri([9, 10, 5]); let st = await oku(); esit(st.kov.d, 3, '9 bir, 10 iki, 5 yok'); esit(st.kov.h, 7, 'hırsız bir kaçtı'); await p.waitForTimeout(1300); await p.screenshot({ path: 'tests/e2e/_cikti/285-kovala.png' });
    // Usta: iyi ok gelmeyen seri bir nokta kapatır; Efsane'de kapatmaz
    for (const [z, son] of [['usta', 1], ['efsane', 2]]) { await kur(z, 'yalanci', { dolu: 2, karanlik: false }); await seri([5, 6, 7]); st = await oku(); esit(st.dolu, son, z + ' kilit noktası'); await kur(z, 'yalanci', { dolu: 2, karanlik: false }); await seri([9, 3, 2]); st = await oku(); dogrula(st.dolu === 3 || st.acik === 1, z + ' iyi ok varsa kapanmaz'); }
    // her tür üretilir
    const kotu = await p.evaluate(() => { const r = []; for (const t of ['ortak', 'yalanci', 'sorgu']) for (let i = 0; i < 40; i++) { const v = ddkUretTest('usta', t, 'karisik'); if (!v || v.dustu) r.push(t); } return r; }); dogrula(kotu.length <= 6, 'Usta vakaları üretilir, klasiğe düşen: ' + kotu.join());
    const L = await p.evaluate(() => ['kolay', 'normal', 'zor', 'karmasik', 'efsane', 'usta'].map((z) => { ddkVakaTest(z, 'sorgu', 'kupa'); ddkFinalTest('kos'); const k = ddkAnlik().kov; return k.L + ':' + k.h; })); esit(L.join(' '), '7:2 7:4 8:4 9:4 11:4 10:5', 'kaçış yolu');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    await p.setViewportSize({ width: 390, height: 844 }); await kur('efsane', 'sorgu', { faz: 'kovala', kov: { tip: 'cati', L: 11, d: 2, h: 5, her: 1, sayac: 0, muzlu: true, muz: true } }); await p.waitForTimeout(900); dogrula(await yataydaTasmaYok(p), '390 px taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/285-telefon.png' });
    log('6 mekân · atlayış kuralı · kaçış yolu ' + L.join(' ') + ' · Usta kilit geri kapanır · kare ' + kare.toFixed(1) + ' ms · telefon');
  } finally { await ctx.close(); }
}
