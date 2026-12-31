// Karışık Sınıf › Oyunlar › 🎒 Sığınak Baskını (v675): evin içi, gözcü, beş gece, dersten derse büyüyen sığınak.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  try {
    await ctx.addInitScript(() => { try { sessionStorage.setItem('dag_h3_2b', '1'); } catch (e) {} });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 4); window.confirm = () => true; });
    const saf = await p.evaluate(async () => {
      await kmOyunZ3Hazir(); const I = _z3Ic, r = {}, yeni = (h, parca) => { const s = I.yeniOyun('siginak'); s.harita = h; s.yuvaElle = true; I.kur(s, 9); s.parca = parca || []; if (s.savun) { s.savun = null; I.savKur(s); } return s; };
      const isk = (s, k) => { I.odaSec(s, k); return I.sigOk(s, 'iska'); };
      r.gur = [0, 1, 2].map((k) => isk(yeni('mahalle'), k).g).join(','); r.hast = [0, 1, 2].map((k) => isk(yeni('hastane'), k).g).join(',');
      let s = yeni('hastane'); I.odaSec(s, 2); r.iki = I.sigOk(s, 'iyi').adet;
      s = yeni('mahalle', ['kopek']); r.kopek = [isk(s, 0).sonuc, isk(s, 0).sonuc].join(',');
      s = yeni('mahalle', ['lamba']); s.karanlik = true; r.lamba = isk(s, 2).sonuc;
      s = yeni('panayir'); s.heykel = true; r.heykel = isk(s, 2).sonuc;
      s = yeni('mahalle', ['duvar']); isk(s, 2); isk(s, 2); r.duvar = [I.sigSeriSonu(s).kova, I.sigSeriSonu(s).kova, I.sigSeriSonu(s).kova].join(',');
      s = yeni('mahalle'); s.canta = Array(11).fill('🥫'); s.karar = true; s.gurultu = 4; const d = I.sigKarar(s, 'don'); r.don = [d.kayit, d.hediye, s.kasa, s.gurultu, s.canta.length].join(',');
      s = yeni('mahalle'); s.faz = 'oyun'; s.gozHak = true; s.gurultu = 2; const g1 = I.gozVar(s); I.gozBitir(s, true); r.goz = [g1, s.gurultu, I.gozVar(s)].join(','); s.gozHak = true; I.gozBitir(s, false); r.gozYanlis = s.gurultu;
      s = yeni('yuva', ['duvar', 'kule']); r.kalkan = s.savun.kalkan; const a = I.sigOk(s, 'iyi'); s.savun.zs = [{ id: 50, d: 1 }]; const so = I.sigSeriSonu(s, 1); r.sav = [a.sonuc, s.kasa, so.sav.vuran.length, s.savun.kalkan, s.savun.zs.length >= 2].join(',');
      s.savun.kalkan = 0; s.savun.zs = [{ id: 51, d: 1 }]; r.kapti = I.sigSeriSonu(s, 1).sav.kapti + ',' + s.kasa;
      const L = [{ id: 'a', v: { uye: ['1', '2'] } }, { id: 'b', v: { uye: ['3', '4', '5'] } }]; r.uygun = [I.yuvaEnUygun(['3', '4', '9'], L), I.yuvaEnUygun(['1', '8', '9'], L), I.yuvaEnUygun(['8'], L)].map(String).join(',');
      return r;
    });
    esit(saf.gur, '1,2,3', 'ıska = odadaki uyuyan'); esit(saf.hast, '2,3,4', 'hastane ıska +1'); esit(saf.iki, 2, 'hastanede iyi ok 2 malzeme');
    esit(saf.kopek, 'kopek,gurultu', 'köpek turda bir ıska'); esit(saf.lamba, 'duyulmadi', 'lamba'); esit(saf.heykel, 'duyulmadi', 'heykel');
    esit(saf.duvar, 'surer,surer,yakalandi', 'duvar kovalamacayı bir seri uzatır'); esit(saf.don, '13,2,13,0,0', 'DÖN hediyesi');
    esit(saf.goz, 'true,1,false', 'gözcü'); esit(saf.gozYanlis, 1, 'gözcü yanlışta ceza yok'); esit(saf.kalkan, 5, 'kalkan 3 + parça'); esit(saf.sav, 'geri,1,1,4,true', 'savunma'); esit(saf.kapti, '1,0', 'kalkan yoksa malzeme'); esit(saf.uygun, 'b,null,null', 'hangi sınıfın sığınağı');

    // gerçek akış: 4 sporcu, yeni sığınak
    await p.evaluate(() => { const kn = _kmAktifKonum || 'varsayilan'; window.__eski = Object.keys(kmKalici.hepsi('siginak')); localStorage.removeItem('dag_km_z3_siginak_' + kn); kmOyunListeDegisti(); kmOyunTemaSec('siginak'); });
    await p.waitForSelector('#z3-kararlar .z3-harita', { timeout: 30000 }); esit(await p.locator('#z3-kararlar .bes button').count(), 5, 'beş gece');
    await p.evaluate(() => { const st = z3Durum('siginak'); st.yuva = null; st.yuvaElle = true; });
    await p.click('[data-z3="harita-mahalle"]'); await p.waitForSelector('[data-z3="oda-0"]'); esit(await p.locator('[data-z3="don"]').isDisabled(), true, 'boş çantayla DÖN kapalı');
    const seri = (o, i) => p.evaluate(async ([o, i]) => { _kmOyunAktifIndex = i; _kmOyunSeriGirisleri = o; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); for (let k = 0, b = 0; k < 250 && b < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); b = 0; } else if (!_kmOyunKilit) b++; else b = 0; } return JSON.parse(JSON.stringify(z3Durum('siginak'))); }, [o, i]);
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    await p.click('[data-z3="oda-2"]'); let st = await seri(['X', 'X', 'X'], idx[0]); dogrula(st.canta.length >= 3, 'çanta doldu');
    await p.click('[data-z3="don"]'); st = await p.evaluate(() => z3Durum('siginak')); dogrula(st.kasa >= 3 && st.yuva, 'DÖN sığınağa yatırdı');
    const mal1 = await p.evaluate(() => _z3Ic.yuvaAl(z3Durum('siginak').yuva).mal); esit(mal1, st.kasa, 'kalıcı kayıt = kasa');
    await p.evaluate(() => { const s = z3Durum('siginak'); s.gurultu = 2; s.gozHak = true; z3Guncelle('siginak'); }); await p.click('#z3-sessiz'); await p.waitForSelector('.z3-pencereler .parla', { timeout: 5000 });
    const k = await p.evaluate(() => [...document.querySelectorAll('.z3-pencereler button')].findIndex((b) => b.classList.contains('parla')));
    await p.waitForFunction(() => /Hangi/.test(document.getElementById('z3-goz-yazi').textContent)); await p.click('[data-z3="gozp-' + k + '"]'); esit(await p.evaluate(() => z3Durum('siginak').gurultu), 1, 'gözcü gürültüyü azalttı'); await p.waitForSelector('#z3-goz', { state: 'detached' });
    const turSay = st.turSay; for (let t = 1; t <= turSay; t++) for (const i of idx) { if (t === 1 && i === idx[0]) continue; const d = p.locator('[data-z3="don"]'); if (await d.count() && await d.isEnabled()) await d.click(); st = await seri(['X', 'X', '9'], i); }
    esit(st.faz, 'son', 'oyun bitti'); await p.waitForSelector('#z3-son [data-z3="yuva"]');
    let y = await p.evaluate(() => _z3Ic.yuvaAl(z3Durum('siginak').yuva)); esit(y.mal, st.kasa, 'bütün malzeme sığınakta'); esit(y.gece, 1, 'sıradaki gece açıldı'); esit(y.ders, 1, 'bir baskın');
    const kota = await p.evaluate(() => { try { kmOyunSonGirisiGeriAl(); } catch (e) { return /quota/i.test(String(e)); } return false; });
    if (!kota) { y = await p.evaluate(() => _z3Ic.yuvaAl(z3Durum('siginak').yuva)); esit(y.gece, 0, 'geri al geceyi geri aldı'); dogrula(y.mal < st.kasa, 'geri al malzemeyi çekti'); st = await seri(['X', 'X', '9'], idx[idx.length - 1]); esit(st.faz, 'son', 'yeniden bitti'); await p.waitForSelector('#z3-son [data-z3="yuva"]'); }
    await p.click('#z3-son [data-z3="yuva"]'); await p.waitForSelector('#z3-yuva .olur'); esit(await p.locator('#km-oyun-dok').isVisible(), false, 'puan paneli kapanmalı');
    const once = (await p.evaluate(() => _z3Ic.yuvaAl(z3Durum('siginak').yuva))).mal; await p.click('[data-z3="parca-lamba"]'); y = await p.evaluate(() => _z3Ic.yuvaAl(z3Durum('siginak').yuva)); esit(y.p.join(), 'lamba', 'parça kuruldu'); dogrula(y.mal < once, 'malzeme harcandı');
    await p.click('[data-z3="yuva-kapat"]'); await p.click('#z3-son [data-z3="yeniden"]'); await p.waitForSelector('#z3-kararlar .z3-harita');
    const s2 = await p.evaluate(() => z3Durum('siginak')); esit([s2.harita, s2.parca.join()].join(), 'orman,lamba', 'yeni baskın: 2. gece, parça duruyor');
    // otomatik tanıma: aynı çocuklar gelince aynı sığınak
    const oto = await p.evaluate(() => { const s = z3Durum('siginak'), e = s.yuva; s.yuvaElle = false; z3Guncelle('siginak'); return z3Durum('siginak').yuva === e; }); dogrula(oto, 'sınıf kendi sığınağına kavuşur');
    esit(hatalar.filter((h) => !/quota/.test(h)).length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('kurallar · 5 gece · oda · gözcü · DÖN · sığınak +' + st.kasa + ' · parça · geri al' + (kota ? ' (kota dolu, denenemedi)' : ''));
  } finally {
    try { await p.evaluate((y) => { const kn = _kmAktifKonum || 'varsayilan', d = JSON.parse(localStorage.getItem('dag_km_kalici') || '{}'), b = {}; Object.keys(d).forEach((k) => { if (/^siginak\|/.test(k) && !(window.__eski || []).includes(k.slice(8))) b[k.slice(8)] = { v: null }; }); kmKalici.yaz('siginak', b); localStorage.removeItem('dag_km_z3_siginak_' + kn); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti(); } }, yedek); await p.waitForTimeout(2500); } catch (e) {}
    await ctx.close();
  }
}
