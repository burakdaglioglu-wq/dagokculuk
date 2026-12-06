// Karışık Sınıf › Oyunlar › 🧟 Zombi 3B (2026-12-04, v503): Kaçış Otobüsü + Sığınak Baskını + Kapı Nöbeti (dagsk-km-zombi3d.js).
// Kullanıcı: "hep aynı, çok kolay/çok zor, sıradakiler sıkılıyor" → taslaktan "hepsi çok güzel hepsini yap" + "görselleri daha iyi yap".
// Kontroller: temalar + 12 saat öneki + seçici; saf kurallar (iyi ok kendi seviyesine göre, kavşak, gürültü/uyanma, kapı seçimi);
// seri kayda yazılır + geri al; karar düğmeleri (kavşak, DEVAM/DÖN, kapı); herkes son turu atmadan bitmez; finalde herkesin adı;
// 18 sporcuyla oyun ortası ekran (E2E_3B=1 ile gerçek 3B), 1280 ve 390 px'te yana taşma yok, sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/186-';
  let yedek = null, kota = false;
  const TID = ['otobus', 'siginak', 'kapinobeti'];
  try {
    if (process.env.E2E_3B) await ctx.addInitScript(() => { window.__h3Zorla3B = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const tum = await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); window.__tum = t; return t.length; });
    dogrula(tum >= 9, 'en az 9 sporcu gerekli');
    const kur = await p.evaluate((TID) => ({ ad: TID.map((t) => KM_OYUN_TEMALAR[t] && KM_OYUN_TEMALAR[t].ad).join('|'), sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_z3_'), secici: ['Kaçış Otobüsü', 'Sığınak Baskını', 'Kapı Nöbeti'].every((a) => kmOyunSeciciKartlari().includes(a)), ucb: TID.every(kmOyun3BMi) }), TID);
    esit(kur.ad, 'Kaçış Otobüsü|Sığınak Baskını|Kapı Nöbeti', 'üç tema'); dogrula(kur.sifir, '12 saat kuralı'); dogrula(kur.secici, 'seçicide üç kart'); dogrula(kur.ucb, '3B listesi');
    // saf kurallar
    const saf = await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-zombi3d.js?v=2'); const I = _z3Ic, r = {};
      r.sinif = [I.sinifla(10, 9), I.sinifla(8, 9), I.sinifla(0, 9), I.sinifla(5, 5)].join(',');
      const o = I.yeniOyun('otobus'); I.kur(o, 9); const n0 = o.zs.length; I.otoOk(o, 'iyi'); r.oldu = o.zs.length === n0 - 1;
      o.zs = [{ id: 99, x: 0, z: -1.5, tip: 'n' }]; const s1 = I.otoSeriSonu(o); r.isirik = s1.isiran.length === 1 && o.kalp === 2 && s1.temiz && !!o.kavsak;
      const y = I.otoKavsakSec(o, 'b', 9); r.kavsak = !!y && !o.kavsak && o.zs.length > 0;
      const g = I.yeniOyun('siginak'); I.kur(g, 9); g.evler[g.i].tehlike = true; I.sigOk(g, 'iyi'); const c1 = g.canta.length; I.sigOk(g, 'iska'); I.sigOk(g, 'iska'); const u = I.sigOk(g, 'iska');
      r.uyandi = c1 === 1 && u.sonuc === 'uyandi' && g.canta.length === 0 && g.kacti;
      const k = I.yeniOyun('kapinobeti'); I.kur(k, 9); k.zs = [{ id: 1, s: 2, x: 6, z: -3, tip: 't', can: 2 }]; k.sec = 0; r.bos = I.kpOk(k, 'iyi').sonuc === 'bos'; k.sec = 2; r.zirh = I.kpOk(k, 'iyi').sonuc === 'zirh' && I.kpOk(k, 'iyi').sonuc === 'oldu';
      return r;
    });
    esit(saf.sinif, 'iyi,orta,iska,iyi', 'iyi ok kendi seviyesine göre');
    dogrula(saf.oldu && saf.isirik && saf.kavsak, 'otobüs: iyi ok düşürür, ısırık kalp götürür, yol temizse kavşak');
    dogrula(saf.uyandi, 'sığınak: ışıklı evde ıska 2 gürültü, 5te uyanır, çanta düşer');
    dogrula(saf.bos && saf.zirh, 'kapı: boş kapıya ok boşa, zırhlı 2 ok');

    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef;
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 250 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, st: JSON.parse(JSON.stringify(z3Durum(_kmOyunAktifTema))) };
    }, [oklar, hedef]);
    const ac = async (tid, n) => {
      await p.evaluate(([tid, n]) => { _kmListe = window.__tum.slice(0, n); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_z3_' + tid + '_' + kn); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec(tid); }, [tid, n]);
      await p.waitForSelector('#z3-hud #z3-serit .z3-k', { timeout: 30000 }); await p.waitForTimeout(800);
    };
    const idxler = () => p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    const karar = async (tid, k) => {
      const ne = tid === 'otobus' ? (k % 2 ? 'kavsak-b' : 'kavsak-a') : tid === 'siginak' ? (k % 3 === 2 ? 'don' : 'devam') : 'kapi-' + (k % 3);
      const b = p.locator('#z3-kararlar button[data-z3="' + ne + '"]');
      if (await b.count()) { await b.click(); await p.waitForTimeout(150); return ne; }
      return null;
    };
    const sonuclar = [];
    for (const tid of TID) {
      await ac(tid, 9);
      esit(await p.locator('#km-oyun-rightpanel').isVisible().catch(() => false), false, tid + ': puan sıralaması görünmemeli');
      const r1 = await seri(['X', '10', '10'], 0);
      esit(r1.sonra, r1.once + 1, tid + ': seri kayda yazılmadı'); esit(r1.st.atan[r1.key], 1, tid + ': atan');
      const ga = await p.evaluate((tid) => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return z3Durum(tid).atan; }, tid);
      if (ga === 'kota') { kota = true; await p.evaluate((tid) => { const st = z3Durum(tid); st.atan = {}; }, tid); } else esit(Object.keys(ga).length, 0, tid + ': geri al');
      const idx = await idxler(); let son = null, tiklanan = 0, kk = 0;
      const turSay = await p.evaluate((tid) => z3Durum(tid).turSay, tid);
      esit(turSay, 3, tid + ': 9 sporcuda 3 tur');
      for (let tur = 1; tur <= turSay; tur++) {
        for (let k = 0; k < idx.length; k++) {
          if (await karar(tid, kk++)) tiklanan++;
          son = await seri([['X', '10', '9'], ['4', '3', 'M'], ['6', '7', '5'], ['10', '9', 'M']][(k + tur) % 4], idx[k]);
          if (!(tur === turSay && k === idx.length - 1)) esit(son.st.faz, 'oyun', tid + ': herkes son turu atmadan bitmemeli (' + tur + '.' + k + ')');
        }
      }
      esit(son.st.faz, 'son', tid + ': oyun bitmeli');
      esit((son.st.finalAdlar || []).length, 9, tid + ': finalde herkesin adı');
      dogrula(tiklanan > 0, tid + ': karar düğmesi hiç çıkmadı');
      await p.waitForSelector('#z3-son', { timeout: 10000 });
      const yazi = await p.locator('#z3-son').innerText();
      dogrula(/Hep birlikte/.test(yazi) && /Yeniden oyna/.test(yazi), tid + ': sonuç kartı ' + yazi.slice(0, 60));
      await p.screenshot({ path: O + tid + '-son.png' });
      await p.locator('#z3-son button[data-z3="yeniden"]').click(); await p.waitForTimeout(600);
      const yeni = await p.evaluate((tid) => ({ atan: Object.keys(z3Durum(tid).atan).length, faz: z3Durum(tid).faz, son: !!document.getElementById('z3-son') }), tid);
      esit(JSON.stringify(yeni), JSON.stringify({ atan: 0, faz: 'oyun', son: false }), tid + ': Yeniden oyna');
      sonuclar.push(tid + ' ' + (son.st.sonuc && son.st.sonuc.yildiz) + '★ ' + tiklanan + ' karar');
    }
    // 18 sporcu: oyun ortası ekranlar
    for (const tid of TID) {
      await ac(tid, 18);
      const idx = await idxler();
      for (let k = 0; k < 11; k++) { await karar(tid, k); await seri([['X', '10', '9'], ['4', '3', '5'], ['6', '7', 'M'], ['10', '9', '9']][k % 4], idx[k]); }
      await p.waitForTimeout(1500);
      await p.screenshot({ path: O + tid + '.png' });
      dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), tid + ': 1280 yana taşma');
    }
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1200);
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px yana taşıyor');
    await p.screenshot({ path: O + 'telefon.png' });
    const mod = await p.evaluate(() => document.querySelector('.z3-sahne').classList.contains('duz') ? '2B' : '3B');
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('üç oyun: ' + sonuclar.join(' · ') + (kota ? ' · geri al: yerel kota dolu, denenemedi' : ' · geri al') + ' · baştan · 18 sporcu · 390 px · görünüm ' + mod);
  } finally {
    try {
      await p.evaluate(([y, TID]) => { const kn = _kmAktifKonum || 'varsayilan'; TID.forEach((t) => localStorage.removeItem('dag_km_z3_' + t + '_' + kn)); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); } }, [yedek, TID]);
    } catch (e) {}
    await ctx.close();
  }
}
