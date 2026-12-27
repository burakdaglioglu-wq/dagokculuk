// 🏰 Kale Savunması › krallık seferi (2026-12-27, v647; kullanıcı: "Kale savunması oyununu da geliştir").
// Her dalga başka bölge (tuval gerçekten farklı çizilir); sırası gelen okçu burçta; 🪜 Merdivenli Ork tırmanır (+3 hasar, 2 seri, sonra
// -1 can); 💥 Kale Topu sarılarla dolar, bütün düşmanlara ateş eder; 🐲 kalbi açık ejderhaya sarı ×2,2; zorluk oyunun içinden seçilir
// ve süre seçimini bozmaz; törende harita; toplu girişte tören beklenir; 390 px taşmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => ({ ayar: localStorage.getItem('dag_km_oyun_ayar'), kale: localStorage.getItem('dag_km_kale_' + (_kmAktifKonum || 'varsayilan')) }));
    await p.evaluate(() => {
      localStorage.setItem('dag_km_kale_' + (_kmAktifKonum || 'varsayilan'), '{}'); localStorage.setItem('dag_km_oyun_ayar', JSON.stringify({ mod: 'standart', ozel: {}, sure: 'kisa' }));
      _kmOyunRosterCache.forEach((s) => { const sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; if (sp) sp.devamModu = true; }); kmOyunTemaSec('kale');
    });
    await p.waitForFunction(() => document.getElementById('kale-ark') && document.getElementById('kale-ark').width > 300, null, { timeout: 30000 });
    const K = 'dag_km_kale_';
    const oku = () => p.evaluate((a) => JSON.parse(localStorage.getItem(a + (_kmAktifKonum || 'varsayilan'))), K);
    const yaz = async (fn) => { await p.evaluate(([a, f]) => { const k = a + (_kmAktifKonum || 'varsayilan'), st = JSON.parse(localStorage.getItem(k)); new Function('st', f)(st); localStorage.setItem(k, JSON.stringify(st)); kmOyunSahneKurKale(); }, [K, fn]); await p.waitForTimeout(300); };
    const seri = async (oklar) => { await p.evaluate(async (oklar) => {
      for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; }
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0; k < 90 && _kmOyunKilit; k++) await new Promise((r) => setTimeout(r, 150));
    }, oklar); await p.waitForTimeout(1300); return oku(); };
    const tek = (d, ek) => `st.can = 3; st.mermi = null; st.donma = 0; st.sari = 0; st.atolye = {}; st.dusmanlar = [${d}]; ${ek || ''}`;

    // bölgeler
    esit(await p.evaluate(() => kaleYerler.length), 9, 'bölge sayısı');
    const renk = []; for (const d of [1, 4, 6, 9]) { await yaz(`st.dalga = ${d};`); renk.push(await p.evaluate(() => { const c = document.getElementById('kale-ark'), x = c.getContext('2d').getImageData(c.width * .7 | 0, c.height * .93 | 0, 1, 1).data; return [x[0], x[1], x[2]].join(); })); }
    esit(new Set(renk).size, 4, 'bölgeler aynı çiziliyor: ' + renk.join(' / '));
    dogrula(await p.evaluate(() => document.querySelector('#kale-onde [data-km-sporcu]').dataset.kmSporcu === String(_kmOyunAktifIndex)), 'burçta sıradaki okçu yok');

    // 🪜 merdivenli ork
    const G = (x, can) => `{ id: 902, tip: 'goblin', can: ${can}, max: ${can}, evre: 1, x: ${x}, y: 486, vuran: [] }`;
    await yaz(tek(`{ id: 901, tip: 'merdiven', can: 300, max: 300, evre: 1, x: 365, y: 486, vuran: [] }, ${G(1000, 300)}`));
    let st = await seri(['5', '5', '5']); let m = st.dusmanlar.find((d) => d.id === 901);
    esit(m && m.tirman, 1, 'merdiven kurulmadı'); esit(m.can, 285, 'merdiven kurulmadan +3 gelmemeli'); esit(st.can, 3, 'merdivenli ork kapıdan girmiş gibi can aldı');
    dogrula(await p.evaluate(() => !!document.querySelector('.kale-merdiven-g') && !!document.querySelector('.kale-tirman')), 'merdiven çizilmedi');
    // skor panelinin arkasında kalmasın
    const kutular = await p.evaluate(() => { const a = document.querySelector('.kale-tirman .kale-govde').getBoundingClientRect(), b = document.getElementById('km-oyun-dok').getBoundingClientRect(); return { ork: a.left + a.width / 2, dok: b.right }; });
    dogrula(kutular.ork > kutular.dok, 'tırmanan ork skor panelinin arkasında: ' + JSON.stringify(kutular));
    st = await seri(['5', '5', '5']); m = st.dusmanlar.find((d) => d.id === 901);
    esit(m.can, 285 - 24, 'tırmanırken her ok +3 olmalı'); esit(m.tirman, 2, 'ikinci basamağa çıkmadı');
    st = await seri(['5', '5', '5']); dogrula(!st.dusmanlar.some((d) => d.id === 901) && st.can === 2, 'tepeye varan ork can almadı');

    // 💥 Kale Topu
    const sinir = await p.evaluate(() => Math.max(8, Math.round(_kmOyunRosterCache.length * 1.3)));
    await yaz(tek(G(800, 200) + ',' + G(900, 200).replace('902', '903'), `st.sari = ${sinir - 1};`));
    st = await seri(['9', 'M', 'M']);
    esit(st.dusmanlar.find((d) => d.id === 903).can, 150, 'Kale Topu arkadaki düşmana dörtte bir vurmadı'); esit(st.sari, 0, 'top sıfırlanmadı'); esit(st.topAtis, 1, 'top atışı sayılmadı');

    // 🐲 kalp
    await yaz(tek("{ id: 905, tip: 'ejderha', renk: 1, can: 210, max: 600, evre: 1, x: 850, y: 486, cagirdi: true, vuran: [] }"));
    st = await seri(['9', '9', '5']);
    esit(st.dusmanlar[0].can, 210 - 14 - 20 - 5, 'kalbi açık ejderhaya sarı ×2,2 vurmadı');
    dogrula(await p.evaluate(() => document.querySelector('.kale-as3 .kale-kalp') && getComputedStyle(document.querySelector('.kale-as3 .kale-kalp')).display !== 'none'), 'kalp görünmüyor');

    // zorluk oyunun içinden
    await p.click('#kale-sev-btn'); await p.waitForTimeout(400); esit(await p.locator('#kale-atolye [data-sev="4"]').count(), 1, 'zorluk kartı yok');
    await p.click('#kale-atolye [data-sev="4"]'); await p.waitForTimeout(600); st = await oku();
    esit(st.mod, 4, 'Usta seçilmedi'); dogrula(st.can <= 2, 'Usta 2 can');
    const ay = await p.evaluate(() => ({ h: JSON.parse(localStorage.getItem('dag_km_oyun_ayar')), a: kmOyunAyar() }));
    dogrula(ay.h.mod === 'standart' && ay.h.sure === 'kisa' && ay.a.kaleMod === 4 && ay.a.kaleSeri === .5, 'zorluk seçimi süre ayarını bozdu: ' + JSON.stringify(ay.h));

    // tören: harita, toplu girişte beklenir
    await yaz('st.dalga = 2; st.dusmanlar = [' + G(700, 2) + '];');
    await p.evaluate(() => { for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; } _kmOyunSeriGirisleri = ['5', '5', '5']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); });
    await p.waitForFunction(() => document.querySelectorAll('#kale-dev .kale-harita i.bitti').length === 2, null, { timeout: 15000 });
    dogrula(await p.evaluate(() => kmTopluMesgul.kale() === true), 'tören sırasında toplu giriş beklemiyor');
    await p.waitForFunction(() => kmTopluMesgul.kale() === false, null, { timeout: 15000 });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= 391), '390 px yatay taşma');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('9 bölge · burçta sıradaki · merdivenli ork · Kale Topu · ejderha kalbi · Usta oyunun içinden · harita');
  } finally {
    if (yedek) await p.evaluate((y) => { const k = 'dag_km_kale_' + (_kmAktifKonum || 'varsayilan'); localStorage.setItem(k, y.kale || '{}'); if (y.ayar) localStorage.setItem('dag_km_oyun_ayar', y.ayar); else localStorage.removeItem('dag_km_oyun_ayar'); }, yedek).catch(() => {});
    await ctx.close();
  }
}
