// Karışık Sınıf › Oyunlar › 🟥 Küp Baskını v593: sınıf sınıf ilerleme + heyecan (zayıf nokta, kombo, takviye, son ok).
// Kontroller: SEVİYE kutusunda sınıf adı, 🎯 zayıf nokta + ⏳ takviye kutusu, zayıf nokta / kombo yazısı ve fazla küp, takviye (+3 küp),
// haritada sınıflar yarışı, yeni sınıf 1. seviyeden, eski sınıfa dönünce seviyesi yerinde, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/241-';
  let yedek = null;
  const temizle = () => { const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_kural_kup', 'dag_km_kb_hiz'].forEach((a) => localStorage.removeItem(a)); Object.keys(localStorage).filter((a) => ['dag_km_kup_', 'dag_km_kbk_', 'dag_km_kbs_'].some((x) => a.indexOf(x + kn) === 0)).forEach((a) => localStorage.removeItem(a)); if (window._kbIc) _kbIc.sinifSifirla(); };
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(temizle);
    await p.evaluate(() => {
      localStorage.setItem('dag_km_kural_kup', bugunISO());
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 6); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('kup');
    });
    await p.waitForFunction(() => !!(window._kbIc && _kbIc.durum().uc && _kbIc.durum().d), null, { timeout: 60000, polling: 300 });
    await p.waitForTimeout(1200);
    const ad1 = await p.evaluate(() => _kbIc.sinifAd());
    dogrula(/grubu$/.test(ad1), 'sınıf adı: ' + ad1); esit(await p.locator('#kb-ust .kb-snf').textContent(), ad1, 'SEVİYE kutusunda sınıf adı');
    // 4. seviye (Kral Küp: dev odasında küp cinsi yok), zayıf nokta sarı
    const kur = (o) => p.evaluate((o) => { const K = Object.assign(_kbIc.yeniZindan(6, 1, 30), o); localStorage.setItem(_kbIc.A_KAL(), JSON.stringify(K)); const g = _kbIc.gun(); g.tur = 1; g.atan = {}; g.ozgur = []; localStorage.setItem(_kbIc.A_GUN(), JSON.stringify(g)); kbGuncelle(); }, o);
    await kur({ zin: 0, oda: 3, zn: 0, can: 20, kal: 20 });
    const hz = await p.locator('#kb-zn').textContent(); dogrula(/SARI/.test(hz) && /Takviye/.test(hz), 'zayıf nokta + takviye kutusu: ' + hz);
    await p.evaluate(() => { window.__y = []; new MutationObserver(() => { const y = document.getElementById('kb-yazi'); if (y && y.textContent) window.__y.push(y.textContent); }).observe(document.getElementById('kb-yazi'), { childList: true, characterData: true, subtree: true }); });
    const seri = (oklar, hiz) => p.evaluate(async ([oklar, hiz]) => { _kmOyunAktifIndex = 0; _kbIc.hizSec(hiz || 4); window.__y = []; const k0 = _kbIc.kal().kal; await new Promise((ok) => kbSeri(_kmOyunRosterCache[0], 0, oklar, ok)); for (let i = 0; i < 80 && _kbIc.durum().kilit; i++) await new Promise((r) => setTimeout(r, 100)); const K = _kbIc.kal(); return { k0, kal: K.kal, can: K.can, yazi: window.__y.slice(), sab: K.sab }; }, [oklar, hiz]);
    let cek = true; const ara = (async () => { for (let n = 0; n < 7 && cek; n++) { await p.waitForTimeout(700); if (cek) await p.screenshot({ path: O + '1-atis-' + n + '.png' }); } })();
    let r = await seri(['9', '9', '9'], 1); cek = false; await ara;
    esit(r.k0 - r.kal, 3 * (3 + 2) + 2, 'sarı zayıf nokta 3 × (3 + 2) + kombo 2 = 17 küp');
    dogrula(r.yazi.some((t) => /ZAYIF NOKTA/.test(t)), 'zayıf nokta yazısı: ' + r.yazi.join('|')); dogrula(r.yazi.some((t) => /KOMBO/.test(t)), 'kombo yazısı');
    await kur({ zin: 0, oda: 3, zn: 2, can: 20, kal: 5 }); r = await seri(['1', '1']); dogrula(r.yazi.some((t) => /SON OK: 4 KÜP KALDI/.test(t)), 'son ok gerilimi: ' + r.yazi.join('|'));
    // takviye: sayaç biterken kötü seri
    await kur({ zin: 0, oda: 3, zn: 2, can: 20, kal: 20, sab: 1, sabSv: 4 });
    r = await seri(['M', 'M', 'M']); esit([r.kal, r.can].join(), '24,24', 'takviye: deve +4 can'); dogrula(r.yazi.some((t) => /TAKVİYE GELDİ/.test(t)), 'takviye yazısı: ' + r.yazi.join('|'));
    await p.screenshot({ path: O + '2-takviye.png' });
    // haritada sınıflar: yeni sınıf 1. seviyeden, sonra eski sınıfa dönüş
    await p.click('#kb-ust .kb-rozet'); await p.waitForSelector('#kb-nasil .kb-sinif');
    esit(await p.locator('#kb-nasil .kb-sinif [data-kb="sinif"][aria-pressed="true"]').count(), 1, 'şimdiki sınıf işaretli');
    await p.screenshot({ path: O + '3-harita.png' });
    const id1 = await p.evaluate(() => _kbIc.sid());
    await p.click('#kb-nasil [data-s="yeni"]'); await p.waitForTimeout(600);
    const yeni = await p.evaluate(() => ({ id: _kbIc.sid(), sv: _kbIc.seviyeOf(_kbIc.kal()), n: _kbIc.siniflar().length, ad: _kbIc.sinifAd() }));
    dogrula(yeni.id !== id1 && yeni.sv === 1 && yeni.n === 2, 'yeni sınıf 1. seviyede: ' + JSON.stringify(yeni));
    esit(await p.locator('#kb-nasil .kb-sinif [data-kb="sinif"]').count(), 3, 'haritada 2 sınıf + yeni düğmesi');
    await p.click('#kb-nasil [data-s="' + id1 + '"]'); await p.waitForTimeout(600);
    esit(await p.evaluate(() => [_kbIc.sid(), _kbIc.seviyeOf(_kbIc.kal()), _kbIc.kal().kal].join()), [id1, 4, 24].join(), 'eski sınıfa dönünce seviye ve küpler yerinde');
    // sahne yeniden kurulunca da aynı sınıf (koçun bugünkü seçimi)
    await p.evaluate(() => { kbSahneKur(); }); await p.waitForTimeout(800); esit(await p.evaluate(() => _kbIc.sid()), id1, 'yeniden açınca aynı sınıf');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('sınıf adı, zayıf nokta + kombo + son ok, takviye, sınıflar yarışı, yeni sınıf, geri dönüş, telefon');
  } finally {
    try { if (yedek) await p.evaluate(([y, t]) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); (0, eval)('(' + t + ')')(); }, [yedek, temizle.toString()]); } catch (e) { }
    await ctx.close();
  }
}
