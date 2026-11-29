// v480 (2026-11-29) TV Sahne: oklar hedefte işaretlenmese de puanlarına göre kendi halkalarına animasyonla düşer (temsili, analize girmez),
// sahne süre olmadan da herkesi sırayla dolaşır, altta SERİ SERİ şeridi (her seride ne attı, en iyi seri ⭐) + analiz çipleri.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1920, yukseklik: 1080 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), g: localStorage.getItem('dag_yz_tv_gorunum') }));
    await p.evaluate(() => {
      localStorage.setItem('dag_yz_tv_gorunum', 'sahne');
      const tum = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) tum.push({ g, ad }); }));
      const l = tum.slice(0, 8); _kmListe = l; localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama'); yzCiz();
      yzKurAyar('kayit', false); yzKurAyar('yuz', '6'); const t = yzKurulumTaslak(); t.katilimci = l.map((k) => k.g + '|' + k.ad); t.format = yzFormatAnahtar(6, 3); yzCiz(); yzBaslat();
      const S = [['X', '10', '8'], ['9', '7', 'M'], ['10', '9', '9']];
      yzGuncelle((o) => { const d = o.durum; d.katilimci.forEach((k, i) => { o[yzSKey(d.id, k)] = S.slice(0, 1 + (i % 3)); }); }); // konum yok
      yzCiz();
    });
    await p.evaluate(() => yzTvAc());
    await p.waitForSelector('#yz-tv .yzs-tv', { timeout: 15000 });
    await p.waitForSelector('#yzs-sahne .yzs-gecmis', { timeout: 5000 });
    await p.waitForTimeout(2600);
    // sahnedeki sporcunun bu serisi: her ok puanının halkasında
    const r = await p.evaluate(() => {
      const o = yzOku(), k = _yzs.spot, sk = yzSkor(o, k), si = +document.querySelector('#yzs-sahne .yzs-kim > small').textContent.match(/(\d+)\. SERİ/)[1] - 1, h = yzYuz(o.durum).halka;
      const pins = [...document.querySelectorAll('#yzs-sahne .yzs-pin')].map((g) => { const c = g.querySelector('circle'); return { x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), n: +g.querySelector('text').textContent }; });
      const yanlis = pins.filter((q) => yzKonumPuan(q.x, q.y, { halka: h, R: 1e9 }, false) !== String(sk[si][q.n - 1]).replace(/^10$/, '10'));
      return { n: pins.length, ok: sk[si].length, yanlis: yanlis.length, kart: document.querySelectorAll('.yzs-g').length, dolu: document.querySelectorAll('.yzs-g:not(.bos)').length, seri: sk.filter(Boolean).length, temsili: !!document.querySelector('.yzs-temsili'), ad: document.querySelector('#yzs-sahne .yzs-ad').textContent.trim() };
    });
    esit(r.n, r.ok, 'işaretsiz serinin okları hedefte yok');
    esit(r.yanlis, 0, 'temsili ok kendi puan halkasında değil');
    esit(r.kart, 6, 'SERİ SERİ şeridinde 6 seri kartı olmalı');
    esit(r.dolu, r.seri, 'dolu seri kartı sayısı');
    dogrula(r.temsili, '"yerleşim puana göre" notu yok');
    dogrula(await p.evaluate(() => { const s = document.getElementById('yzs-sahne').getBoundingClientRect(), g = document.querySelector('.yzs-gecmis').getBoundingClientRect(), k = document.querySelector('.yzs-tablo').getBoundingClientRect(); return g.bottom <= s.bottom + 4 && g.right <= k.left; }), 'SERİ SERİ şeridi sahneden taşıyor');
    dogrula(await p.evaluate(() => { const k = document.querySelector('#yzs-sahne .yzs-kim').getBoundingClientRect(), g = document.querySelector('.yzs-gecmis').getBoundingClientRect(); return k.bottom <= g.top + 2; }), 'kim bölümü şeritle çakışıyor');
    // temsili noktalar yön analizine girmez
    esit(await p.evaluate(() => yzsAnaliz(yzOku(), _yzs.spot, 24).yon), null, 'temsili noktalardan yön çıkarıldı');
    if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + '-analiz.png' });
    // süre yokken de sırayla dolaşır
    await p.waitForTimeout(9500);
    const ad2 = (await p.locator('#yzs-sahne .yzs-ad').textContent()).trim();
    dogrula(ad2 !== r.ad, 'süre yokken sporcular dolaşmadı: ' + r.ad);
    dogrula(/SIRAYLA/.test(await p.locator('#yzs-sahne .yzs-kim > small').textContent()), 'sırayla etiketi yok');
    // gerçek işaretli seri gerçek konumda kalır
    const ger = await p.evaluate(() => { const o = yzOku(), d = o.durum, k = d.katilimci[0]; yzGuncelle((q) => { q[yzPKey(d.id, k)] = [[{ x: 0.3, y: 0.3, n: 1 }, { x: 0.31, y: 0.29, n: 2 }, { x: 0.29, y: 0.32, n: 3 }]]; }); const n = yzsOkNoktalari(yzOku(), k, 6); return n.filter((q) => q.seri === 0 && !q.t).length; });
    esit(ger, 3, 'işaretli seri gerçek konumla gelmeli');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🎯 TV Sahne analiz: işaretsiz oklar puan halkasında, SERİ SERİ şeridi, süresiz dolaşma, temsili nokta yön analizine girmiyor ✓');
  } finally {
    if (yedek) await p.evaluate((y) => { try { yzTvKapat(); } catch (e) {} if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); if (y.g) localStorage.setItem('dag_yz_tv_gorunum', y.g); else localStorage.removeItem('dag_yz_tv_gorunum'); }, yedek).catch(() => {});
    await ctx.close();
  }
}
