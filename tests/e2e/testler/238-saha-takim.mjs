// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v590: takım elemesi (2'şer / 3'er), takımlar elle.
// Kontroller: takım penceresi (çocuğa sonra takıma dokun, dolu takım uyarısı, kalanları dağıt), takım seti = üyelerin toplamı,
// aynı üye arkadaşları atmadan tekrar atarsa sayılmaz, set iki takım bitirince kapanır, sıra otomatik, 5'e ilk ulaşan, kürsü + sonuç kartı,
// 3'er takımda 6 hat, geri al, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/238-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'puan', hava: 'gunes', ruz: 1, tk: 2 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 6); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1500);
    // takım elemesine geç → takım penceresi açılır
    await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-a="tip"][data-v="takim"]'); await p.waitForSelector('#sh-pen .sh-tkl');
    const kim = await p.evaluate(() => _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]).map((x) => x.g + '|' + x.ad));
    esit(await p.locator('#sh-pen .sh-tk:not(.bos)').count(), 3, '6 kişi 2\'şer → 3 takım');
    const koy = async (k, no) => { await p.click('#sh-pen [data-sh="tkc"][data-k="' + k + '"]'); await p.click('#sh-pen [data-sh="tk"][data-n="' + no + '"]'); };
    await koy(kim[0], 1); await koy(kim[1], 1); await koy(kim[2], 1);
    dogrula(/dolu/.test(await p.locator('#sh-pen').textContent()), 'dolu takım uyarısı');
    await p.click('#sh-pen [data-sh="tkc"][data-k="' + kim[2] + '"]'); await koy(kim[2], 2); await koy(kim[3], 2);
    // 4 kişiyle iki takım: kalan 2 kişiyi takımsız bırak → 2 takım → doğrudan final
    let T = await p.evaluate(() => _shIc.takimAl(_shIc.gun()));
    esit(JSON.stringify(T.E.tur.map((t) => t.map((m) => [m.a, m.b].sort().join('-')))), JSON.stringify([['T1-T2']]), '2 dolu takım → final');
    await p.screenshot({ path: O + '1-takimlar.png' }); await p.click('#sh-pen [data-sh="kapat"]');
    const seri = (oklar, k) => p.evaluate(async ([oklar, k]) => {
      const i = _kmOyunRosterCache.findIndex((x) => x.g + '|' + x.ad === k); _kmOyunAktifIndex = i; _shIc.hizSec(4);
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let q = 0, bos = 0; q < 600 && bos < 4; q++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_shIc.durum().kilit) bos++; else bos = 0; }
      const R = _kmOyunRosterCache[_kmOyunAktifIndex], T = _shIc.takimAl(_shIc.gun()), m = T.E.tur[T.E.tur.length - 1][0], d = _shIc.takimDur(T.boy)(m);
      return { sira: R ? R.g + '|' + R.ad : '', d: d.pa + '-' + d.pb + (d.kaz ? '!' + d.kaz : ''), ta: (m.ta || []).map((q) => q.length), tb: (m.tb || []).map((q) => q.length), bant: (window.__bant || []).slice(), alt: document.getElementById('sh-simdi').textContent, sahne: _shIc.durum().d };
    }, [oklar, k]);
    await p.evaluate(() => { window.__bant = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'sh-bant') window.__bant.push(n.textContent); }))).observe(document.querySelector('.sh-sahne'), { childList: true }); });
    T = await p.evaluate(() => _shIc.takimAl(_shIc.gun())); const fm = T.E.tur[0][0], A = fm.a === 'T1' ? [kim[0], kim[1]] : [kim[2], kim[3]], B = fm.a === 'T1' ? [kim[2], kim[3]] : [kim[0], kim[1]];
    let r = await seri(['X', 'X', '9'], A[0]); esit(r.ta.join(), '1', 'takım setine ilk seri'); dogrula(/TAKIM ELEMESİ BAŞLIYOR/.test(r.bant.join('|')), 'açılış bandı'); dogrula(B.indexOf(r.sira) >= 0, 'sıra rakip takıma geçti'); esit(r.sahne.kisi, 4, 'sahnede 4 sporcu');
    r = await seri(['9', '9', '9'], A[0]); esit(r.ta.join(), '1', 'arkadaşı atmadan tekrar atan sayılmaz');
    r = await seri(['9', '9', '9'], A[1]); esit(r.ta.join(), '2', 'takım seti tamam'); esit(r.d, '0-0', 'rakip bitirmeden set kapanmaz'); dogrula(/atınca belli olacak/.test(r.alt) || /Sıradaki/.test(r.alt), 'alt yazı: ' + r.alt);
    await seri(['5', '5', '5'], B[0]); r = await seri(['5', '5', '5'], B[1]); esit(r.d, '2-0', 'set: 56 > 30'); dogrula(/SET /.test(r.bant.join('|')), 'set bandı');
    for (let n = 0; n < 2; n++) { await seri(['X', '9', '9'], A[0]); await seri(['9', '9', '9'], A[1]); await seri(['5', '5', '5'], B[0]); r = await seri(['5', '5', '5'], B[1]); }
    esit(r.d, '6-0!' + fm.a, 'takım 6–0 şampiyon'); await p.waitForSelector('#sh-son'); const son = await p.evaluate(() => ({ k: document.getElementById('sh-son').textContent, d: _shIc.durum().d }));
    dogrula(/şampiyon/.test(son.k), 'sonuç kartı: ' + son.k); esit([son.d.kursu, son.d.kutla].join(), 'true,true', 'kürsü'); await p.waitForTimeout(2000); await p.screenshot({ path: O + '2-sampiyon.png' });
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } const T = _shIc.takimAl(_shIc.gun()); return [T.E.bitti, T.E.tur[0][0].ta.length + T.E.tur[0][0].tb.length].join(); });
    if (ga !== 'kota') esit(ga, 'false,6', 'geri al takım serisini siler');
    // 3'er: 6 hat, kalanları dağıt
    await p.evaluate(() => { _shIc.yarisSifirla(); }); await p.click('[data-sh="takim"]'); await p.click('#sh-pen [data-a="tk"][data-v="3"]'); await p.click('#sh-pen [data-sh="tkdag"]');
    T = await p.evaluate(() => _shIc.takimAl(_shIc.gun())); esit([T.boy, Object.keys(T.uye).length, T.E.tur[0].length].join(), '3,6,1', '3\'er: 6 kişi 2 takım');
    await p.click('#sh-pen [data-sh="kapat"]'); r = await seri(['8', '8', '8'], kim[0]); esit([r.sahne.nh, r.sahne.kisi].join(), '6,6', '6 hat, 6 sporcu'); await p.waitForTimeout(1200); await p.screenshot({ path: O + '3-ucer.png' });
    await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-sh="takim"]'); await p.waitForTimeout(800); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '4-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('takım penceresi, takım seti, arkadaş kuralı, adil set, sıra, şampiyon, geri al, 3\'er 6 hat, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
