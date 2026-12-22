// 🔦 Gölge Avı (v606; eski Resim Avı v447, tema kimliği hâlâ 'resimavi'). Kullanıcı: "resim bulma oyununu tamamen değiştirelim,
// çocukların ilgisini çeksin" → 3 taslaktan A · Gölge Avı. 24 sporcu, 1366×768.
// Kontroller: başlangıç kartı, iyi ok okun yönünde ışık yakar (gölgenin dolu yerine), zayıf ok yakmaz, X büyük ışık, ŞİMDİ ATIYOR + yüz seçimi,
// yanlış tahmin can götürür, doğru tahmin → gölge renklenir + dans + koleksiyon, 3 yanlış → kaçtı (kim olduğu görünür), sıradaki gölge, koleksiyon kartı, geri al.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const KON = "(_kmAktifKonum || 'varsayilan')";
  const O = 'tests/e2e/_cikti/154-';
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => {
      ['dag_km_resimavi_', 'dag_km_rsmgolge_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan')));
      const hepsi = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) hepsi.push({ g, ad }); }));
      _kmListe = hepsi.slice(0, 24); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; });
      kmOyunTemaSec('resimavi');
    });
    const oku = (a) => p.evaluate(([a, k]) => JSON.parse(localStorage.getItem(a + eval(k)) || 'null'), [a, KON]);
    const seri = (i, oklar, kon) => p.evaluate(async ([i, oklar, kon]) => { _kmOyunAktifIndex = i % _kmOyunRosterCache.length; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = kon || []; kmOyunIlerlet(); for (let k = 0; k < 100 && _kmOyunKilit; k++) await new Promise((r) => setTimeout(r, 100)); }, [i, oklar, kon]);
    const R = 'dag_km_resimavi_', RK = 'dag_km_rsmgolge_';
    await p.waitForFunction(() => !!document.getElementById('rsm-sahne') && !document.getElementById('rsm-perde').hidden, null, { timeout: 30000 });
    let st = await oku(R); esit(st.faz, 'basla', 'başlangıç kartı'); esit(st.secenek.length, 4, 'Normal: 4 şık'); esit(st.can, 2, '2 can (v608)'); esit(st.isik.length, 0, 'karanlık');
    dogrula(st.secenek.includes(st.ad), 'doğru cevap şıklarda');
    await p.screenshot({ path: O + '0-kart.png' });
    await p.click('#rsm-bas'); await p.waitForTimeout(300);
    // v608: karanlıkta şekil görünmez, ilk ışık yanmadan şıklar kilitli
    dogrula(await p.evaluate(() => getComputedStyle(document.getElementById('rsm-golge')).opacity === '0'), 'gölgenin şekli görünmez');
    esit(await p.locator('#rsm-sik [data-s]:disabled').count(), 4, 'ışık yokken şıklar kilitli');
    // gölge haritası yüklensin (resmin dolu yerleri)
    await p.waitForFunction(() => rsmKaplamaTest() === 0, null, { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(800);
    // sağ üste giden kırmızı ok → gölgenin sağ üst yarısında ışık; zayıf oklar yakmaz
    await seri(0, ['7', '2', '1'], [{ x: 45, y: -45, tip: '10ring' }, null, null]); await p.waitForTimeout(900);
    st = await oku(R); esit(st.isik.length, 1, 'bir iyi ok bir ışık'); dogrula(st.isik[0].x > 0.5 && st.isik[0].y < 0.62, 'ışık sağ üstte olmalı: ' + JSON.stringify(st.isik[0]));
    // sarı → ortaya yakın
    const orta = await p.evaluate(() => rsmIsikYeriTest(Object.assign({}, JSON.parse(localStorage.getItem('dag_km_resimavi_' + (_kmAktifKonum || 'varsayilan'))), { isik: [] }), { p: 10, x: 2, y: 2 }));
    dogrula(Math.abs(orta.x - 0.5) < 0.2 && Math.abs(orta.y - 0.52) < 0.25, 'sarı ortayı aydınlatmalı: ' + JSON.stringify(orta));
    // X → büyük ışık
    await seri(1, ['X', '1', '1'], [{ x: -50, y: 50, tip: '10ring' }]); await p.waitForTimeout(900);
    st = await oku(R); esit(st.isik.length, 2, 'X ışığı'); dogrula(st.isik[1].r > st.isik[0].r * 1.3, 'X ışığı büyük');
    dogrula(await p.evaluate(() => { const m = getComputedStyle(document.getElementById('rsm-renk')).webkitMaskImage || getComputedStyle(document.getElementById('rsm-renk')).maskImage; return (m.match(/radial-gradient/g) || []).length === 2; }), 'renk katmanında 2 ışık maskesi');
    esit(await p.evaluate(() => rsmSporcu(_kmOyunRosterCache[0].g, _kmOyunRosterCache[0].ad)), '💡1', 'ilerleme: ışık sayısı');
    await p.screenshot({ path: O + '1-isik.png' });
    // v609 yakın çekim: resim kutudan büyük, şıklarda emoji yok
    dogrula(await p.evaluate(() => document.getElementById('rsm-renk').getBoundingClientRect().width > document.getElementById('rsm-resim').getBoundingClientRect().width * 1.5), 'yakın çekim');
    esit(await p.locator('#rsm-sik [data-s] span').count(), 0, 'şıklarda emoji yok');
    // ŞİMDİ ATIYOR kartı + yüz seçimi
    dogrula(await p.evaluate(() => !document.getElementById('rsm-kim').hidden), 'ŞİMDİ ATIYOR kartı');
    await p.click('#rsm-kim .kk-ana'); await p.waitForTimeout(300); esit(await p.locator('.kk-yuzler button').count(), 24, '24 yüz');
    await p.locator('.kk-yuzler button[data-j="9"]').click(); await p.waitForTimeout(300); esit(await p.evaluate(() => _kmOyunAktifIndex), 9, 'yüz seçimi');
    // yanlış tahmin → can; doğru tahmin → renklenir, dans, koleksiyon
    const cevap = await p.evaluate(() => rsmCevapTest());
    const yanlis = st.secenek.findIndex((x) => x !== cevap);
    await p.click('#rsm-sik [data-s="' + yanlis + '"]'); await p.waitForTimeout(400);
    st = await oku(R); esit(st.can, 1, 'yanlış → bir can'); dogrula(await p.locator('#rsm-sik [data-s="' + yanlis + '"].elendi').count() === 1, 'yanlış şık çizildi');
    await p.click('#rsm-sik [data-s="' + st.secenek.indexOf(cevap) + '"]'); await p.waitForTimeout(900);
    st = await oku(R); esit(st.faz, 'bildi', 'doğru → bildi');
    dogrula(await p.evaluate(() => document.getElementById('rsm-resim').classList.contains('dans') && !document.getElementById('rsm-ad').hidden), 'karakter dans eder + adı yazar');
    esit((await oku(RK)).bulunan[cevap], 1, 'koleksiyona girdi');
    await p.screenshot({ path: O + '2-bildi.png' });
    // sıradaki gölge (düğme) → yeni gölge, karanlık
    await p.click('#rsm-dev'); await p.waitForTimeout(400);
    st = await oku(R); esit(st.faz, 'oyun', 'sıradaki gölge'); esit(st.isik.length, 0, 'yeni gölge karanlık'); dogrula(st.ad !== cevap, 'bulunan karakter tekrar gelmez'); esit(st.no, 2, '2. gölge');
    // 3 yanlış → kaçtı, kim olduğu görünür
    const c2 = await p.evaluate(() => rsmCevapTest());
    await seri(2, ['9', '1', '1']); await p.waitForTimeout(500);
    for (let k = 0; k < 3; k++) { const s2 = await oku(R); if (s2.faz !== 'oyun') break; const j = s2.secenek.findIndex((x) => x !== c2 && !s2.elenen.includes(x)); await p.click('#rsm-sik [data-s="' + j + '"]'); await p.waitForTimeout(350); }
    st = await oku(R); esit(st.faz, 'kacti', '2 yanlış → kaçtı'); dogrula(await p.evaluate(() => document.getElementById('rsm-resim').classList.contains('tam')), 'kaçınca kim olduğu görünür');
    dogrula(!(await oku(RK)).bulunan[c2], 'kaçan koleksiyona girmez');
    // yeni seri → kendiliğinden sıradaki gölge
    await seri(2, ['9', '9', '9']); await p.waitForTimeout(600);
    st = await oku(R); esit(st.faz, 'oyun', 'seri girilince yeni gölge'); esit(st.no, 3, '3. gölge'); esit(st.isik.length, 3, 'üç iyi ok üç ışık');
    // koleksiyon kartı
    await p.click('#rsm-kol-btn'); await p.waitForTimeout(300);
    esit(await p.locator('.gl-kol > div').count(), await p.evaluate(() => rsmKarakterler.length), 'koleksiyonda bütün karakterler'); esit(await p.locator('.gl-kol > div.b').count(), 1, '1 bulundu');
    await p.screenshot({ path: O + '3-koleksiyon.png' });
    await p.click('#rsm-kapat'); await p.waitForTimeout(200);
    // geri al
    await seri(3, ['8', '8', '8']); await p.waitForTimeout(400); esit((await oku(R)).isik.length, 6, '6 ışık');
    await p.evaluate(() => { window.confirm = () => true; kmOyunSonGirisiGeriAl(); }); await p.waitForTimeout(500);
    esit((await oku(R)).isik.length, 3, 'geri al ışıkları söndürür');
    // seri sırasında: spot huzmesi + balon (görsel)
    await p.evaluate(() => { _kmOyunAktifIndex = 4; _kmOyunSeriGirisleri = ['X', '9', '9']; _kmOyunSeriKonumlari = [{ x: 30, y: -60, tip: '10ring' }]; kmOyunIlerlet(); }); await p.waitForTimeout(650); await p.screenshot({ path: O + '5-seri.png' });
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 15000 });
    // telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); await p.screenshot({ path: O + '4-tel.png' });
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma yok');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('Gölge Avı: yön → ışık, X büyük ışık, can, bildi + dans + koleksiyon, kaçtı, sıradaki, geri al, telefon');
  } finally { await ctx.close(); }
}
