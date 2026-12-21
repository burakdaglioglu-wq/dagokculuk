// Karışık Sınıf › Oyunlar › 🏹 Yarışma Sahası v591: saha oyunları (kuralı koç koyar), devrilen / uçan hedefler, okçu görünümü, klasik yay.
// Kontroller: oyun penceresi (5 oyun, hedef sayacı, takım değiştirme), zincir (eşik altı ok can götürür, can bitince hedef devrilir),
// tam sayı (geçen seri patlar, tam tutunca biter), kart oyunu yazısı, sonuç kartı + hedef gösterisi, görünüm penceresi (sahnede değişir), çizim sayısı, 390 px.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/239-';
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_saha_' + kn, 'dag_km_sh_hiz', 'dag_km_sh_rekor', 'dag_km_sh_gorunum'].forEach((a) => localStorage.removeItem(a)); localStorage.setItem('dag_km_kural_saha', bugunISO());
      localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 1, tip: 'oyun', oy: 'hedef', oyTk: 2, hava: 'gunes', ruz: 0, oyE: 5, oyC: 3 }));
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 6); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('saha');
    });
    await p.waitForFunction(() => !!(window._shIc && _shIc.durum().d && _shIc.durum().d.yer), null, { timeout: 40000, polling: 300 });
    await p.waitForTimeout(1500);
    const kim = await p.evaluate(() => _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]).map((x) => x.g + '|' + x.ad));
    esit(kim.length, 6, '6 sporcu');
    // 🎲 oyun penceresi
    await p.click('[data-sh="oyun"]'); await p.waitForSelector('#sh-pen .sh-oyl');
    esit(await p.locator('#sh-pen .sh-oyl button').count(), 5, '5 oyun');
    let O1 = await p.evaluate(() => { const O = _shIc.oyunAl(_shIc.gun()); return { tk: O.cfg.tk, uye: Object.values(O.uye).sort().join('') }; });
    esit(JSON.stringify(O1), JSON.stringify({ tk: 2, uye: '111222' }), '2 takım dengeli');
    const h0 = +(await p.locator('#sh-pen .oyh').textContent()); await p.click('#sh-pen [data-sh="oyh"][data-d="10"]'); esit(+(await p.locator('#sh-pen .oyh').textContent()), h0 + 10, 'hedef +10');
    await p.click('#sh-pen [data-sh="oyh"][data-d="0"]'); esit(+(await p.locator('#sh-pen .oyh').textContent()), h0, 'öneriye dön');
    await p.click('#sh-pen [data-sh="oyuy"][data-k="' + kim[0] + '"]');
    esit(await p.evaluate((k) => _shIc.oyunAl(_shIc.gun()).uye[k], kim[0]), 2, 'çocuğa dokununca takım değişir');
    await p.click('#sh-pen [data-sh="oyuy"][data-k="' + kim[0] + '"]');
    await p.click('#sh-pen [data-a="oy"][data-v="zincir"]'); await p.waitForSelector('#sh-pen [data-a="oyE"]');
    await p.screenshot({ path: O + '1-oyun-penceresi.png' }); await p.click('#sh-pen [data-sh="kapat"]');
    const takim = await p.evaluate(() => { const O = _shIc.oyunAl(_shIc.gun()), l = {}; Object.keys(O.uye).forEach((k) => { (l[O.uye[k]] = l[O.uye[k]] || []).push(k); }); return l; });
    const A = takim[1], B = takim[2];
    await p.evaluate(() => { window.__bant = []; new MutationObserver((m) => m.forEach((x) => x.addedNodes.forEach((n) => { if (n.id === 'sh-bant') window.__bant.push(n.textContent); }))).observe(document.querySelector('.sh-sahne'), { childList: true }); });
    const seri = (oklar, k, hiz) => p.evaluate(async ([oklar, k, hiz]) => {
      const i = _kmOyunRosterCache.findIndex((x) => x.g + '|' + x.ad === k); _kmOyunAktifIndex = i; _shIc.hizSec(hiz || 4);
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let q = 0, bos = 0; q < 700 && bos < 4; q++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit && !_shIc.durum().kilit) bos++; else bos = 0; }
      const O = _shIc.oyunAl(_shIc.gun()), D = _shIc.oyD(O), R = _kmOyunRosterCache[_kmOyunAktifIndex];
      return { sira: R ? R.g + '|' + R.ad : '', t: D.takimlar.map((T) => [T.no, T.can, T.deger, T.dustu, T.basari, T.bitti].join(':')), bitti: D.bitti, log: O.log.length, bant: (window.__bant || []).slice(), alt: document.getElementById('sh-simdi').textContent, sahne: _shIc.durum().d };
    }, [oklar, k, hiz]);
    // ilk seri normal hızda: yayın çekilişi kare kare
    let cek = true; const ara = (async () => { for (let n = 0; n < 14 && cek; n++) { await p.waitForTimeout(260); if (cek) await p.screenshot({ path: O + '2-cekis-' + String(n).padStart(2, '0') + '.png' }); } })();
    let r = await seri(['9', '4', '8'], A[0], 1); cek = false; await ara;
    dogrula(/ZİNCİR BAŞLIYOR/.test(r.bant.join('|')), 'açılış bandı: ' + r.bant.join('|')); esit(r.t[0].split(':')[1], '2', 'eşik altı ok 1 can götürdü'); dogrula(B.indexOf(r.sira) >= 0, 'sıra öteki takıma geçti');
    r = await seri(['8', '8', '8'], B[0]);
    r = await seri(['M', '3', '9'], A[1]); esit(r.t[0], '1:0:33:true:false:true', 'can bitti → takım düştü');
    dogrula(/CAN KALMADI/.test(r.bant.join('|')), 'can kalmadı bandı'); await p.waitForTimeout(2500);
    let d = await p.evaluate(() => _shIc.durum().d); dogrula(/1:(dus|yerde)/.test(d.dv), 'Kartalların hedefi devrildi: ' + d.dv); await p.screenshot({ path: O + '3-devrildi.png' });
    r = await seri(['9', '9', '9'], A[2]); esit(r.log, 3, 'düşen takımın serisi sayılmaz');
    r = await seri(['7', '6', '9'], B[1]); r = await seri(['5', '5', '5'], B[2]); esit(r.bitti, true, 'herkes attı → oyun bitti');
    await p.waitForSelector('#sh-son'); const son = await p.locator('#sh-son').textContent(); dogrula(/Kurtlar başardı/.test(son), 'sonuç kartı: ' + son);
    await p.waitForTimeout(3500); d = await p.evaluate(() => _shIc.durum().d); dogrula(/3:(zipla|ayakta)/.test(d.dv) && /1:(dus|yerde)/.test(d.dv), 'gösteri: ' + d.dv); await p.screenshot({ path: O + '4-sonuc.png' });
    // geri al: oyun bitmemiş hale döner, hedefler yerine gelir
    const ga = await p.evaluate(() => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } const O = _shIc.oyunAl(_shIc.gun()); return [O.log.length, _shIc.oyD(O).bitti, _shIc.durum().d.dv].join(); });
    if (ga !== 'kota') esit(ga, '4,false,', 'geri al: son seri silindi, hedefler yerinde');
    // 💥 tam sayı, hep birlikte (sert rüzgâr): geçen seri patlar, tam tutunca biter
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('dag_km_sh_ayar')); Object.assign(a, { oy: 'tam', oyTk: 1, oyH: { tam: 30 }, ruz: 2 }); localStorage.setItem('dag_km_sh_ayar', JSON.stringify(a)); _shIc.yarisSifirla(); window.__bant = []; });
    r = await seri(['X', '9', '8'], kim[0]); r = await seri(['5', '5', '5'], kim[1]); dogrula(/PATLADI/.test(r.bant.join('|')), 'patladı bandı'); esit(r.t[0].split(':')[2], '27', 'patlayan seri sayılmaz');
    r = await seri(['1', '1', '1'], kim[2]); esit(r.bitti, true, 'tam tuttu → oyun bitti'); dogrula(/TAM İSABET/.test(r.bant.join('|')), 'tam isabet bandı');
    await p.waitForSelector('#sh-son'); dogrula(/Sınıf başardı/.test(await p.locator('#sh-son').textContent()), 'sınıf başardı');
    // 🃏 kart oyunu: sıradakine kart söylenir; hedef sayı tutmazsa rüzgâr hedefleri götürür
    await p.evaluate(() => { const a = JSON.parse(localStorage.getItem('dag_km_sh_ayar')); Object.assign(a, { oy: 'kart', oyTk: 1, oyH: { kart: 500 } }); localStorage.setItem('dag_km_sh_ayar', JSON.stringify(a)); _shIc.yarisSifirla(); _kmOyunAktifIndex = 0; shGuncelle(); });
    dogrula(/Kart: /.test(await p.locator('#sh-simdi').textContent()), 'kart sıradakine söylenir');
    for (let i = 0; i < 6; i++) r = await seri(['5', '5', '5'], kim[i]);
    esit(r.bitti, true, 'kart oyunu bitti'); await p.waitForTimeout(4200); d = await p.evaluate(() => _shIc.durum().d); dogrula(/gitti|ucur/.test(d.dv), 'rüzgâr hedefleri götürdü: ' + d.dv); await p.screenshot({ path: O + '5-ruzgar.png' });
    // 🧢 okçu görünümü
    await p.evaluate(() => _shIc.yarisSifirla()); await p.click('[data-sh="ayar"]'); await p.click('#sh-pen [data-sh="gor"]'); await p.waitForSelector('#sh-pen.yan');
    await p.click('#sh-pen [data-sh="grs"][data-a="sapka"][data-v="balikci"]'); await p.click('#sh-pen [data-sh="grt"][data-t="yuz"]'); await p.click('#sh-pen [data-sh="grs"][data-a="stil"][data-v="at"]'); await p.click('#sh-pen [data-sh="grt"][data-t="giysi"]'); await p.click('#sh-pen [data-sh="grs"][data-a="forma"][data-v="turuncu"]'); await p.waitForTimeout(1800);
    d = await p.evaluate(() => _shIc.durum().d); dogrula(/balikci/.test(d.grk[2]) && /"at"/.test(d.grk[2]), 'görünüm sahnede: ' + d.grk[2]); await p.screenshot({ path: O + '6-gorunum.png' });
    await p.click('#sh-pen [data-sh="kapat"]'); await p.waitForTimeout(1200); d = await p.evaluate(() => _shIc.durum().d); dogrula(d.cagri < 130, 'çizim sayısı az: ' + d.cagri); log('çizim ' + d.cagri);
    await p.setViewportSize({ width: 390, height: 844 }); await p.click('[data-sh="oyun"]'); await p.waitForTimeout(800); esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok'); await p.screenshot({ path: O + '7-tel.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('oyun penceresi, zincir + devrilme, tam sayı patlama, kart + rüzgâr, sonuç, geri al, görünüm, telefon');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); ['dag_km_saha_' + (_kmAktifKonum || 'varsayilan'), 'dag_km_sh_ayar', 'dag_km_sh_rekor', 'dag_km_sh_gorunum'].forEach((a) => localStorage.removeItem(a)); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
