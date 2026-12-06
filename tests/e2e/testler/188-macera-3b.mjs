// Karışık Sınıf › Oyunlar › 🗺️⚔️🏯 Macera 3B (2026-12-05, v504): Hazine Haritası + Abordaj + Bekçinin Gözü (dagsk-km-macera3d.js).
// Kullanıcı: "hep aynı, sıradakiler sıkılıyor" → ikinci taslak "TAMAM YAYINLA BUNU".
// Kontroller: temalar + 12 saat öneki + seçici; saf kurallar (iyi ok kendi seviyesine göre, sarı 2 taş, yol ayrımı, yılan, korsan parçası
// kırılınca teslim, korsan ateşi/kaçış, alarm 3 = 3 taş geri, gizli geçit); seri kayda yazılır + geri al; karar düğmeleri (yol, hedef,
// heykel); herkes son turu atmadan bitmez; finalde herkesin adı;
// 18 sporcuyla oyun ortası ekran (E2E_3B=1 ile gerçek 3B), 1280 ve 390 px'te yana taşma yok, sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/188-';
  let yedek = null, kota = false;
  const TID = ['hazineharita', 'abordaj', 'bekcigozu'];
  try {
    if (process.env.E2E_3B) await ctx.addInitScript(() => { window.__h3Zorla3B = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const tum = await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); window.__tum = t; return t.length; });
    dogrula(tum >= 9, 'en az 9 sporcu gerekli');
    const kur = await p.evaluate((TID) => ({ ad: TID.map((t) => KM_OYUN_TEMALAR[t] && KM_OYUN_TEMALAR[t].ad).join('|'), sifir: KM_OYUN_SIFIR_ONEK.includes('dag_km_m3_'), secici: ['Hazine Haritası', 'Abordaj', 'Bekçinin Gözü'].every((a) => kmOyunSeciciKartlari().includes(a)), ucb: TID.every(kmOyun3BMi) }), TID);
    esit(kur.ad, 'Hazine Haritası|Abordaj|Bekçinin Gözü', 'üç tema'); dogrula(kur.sifir, '12 saat kuralı'); dogrula(kur.secici, 'seçicide üç kart'); dogrula(kur.ucb, '3B listesi');
    // saf kurallar
    const saf = await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-macera3d.js?v=4'); const I = _m3Ic, r = {};
      r.sinif = [I.sinifla(10, 9), I.sinifla(8, 9), I.sinifla(0, 9), I.sinifla(5, 5)].join(',');
      const h = I.yeniOyun('hazineharita'); I.kur(h, 9); const H = I.harita(h.seed);
      I.hhOk(h, 'iyi', 10); r.sari2 = h.konum === 2;
      for (let k = 0; k < 6 && !h.catal; k++) I.hhOk(h, 'iyi', 7); r.catal = h.catal && H.N[h.konum].next.length === 2;
      const b0 = I.hhSeriBasi(h); r.otoYol = !h.catal && (h.karar === 0 || b0.ev.length > 0);
      // yılan: bir iyi ok kovar, orta ok yürütmez
      h.yilan = true; const y1 = I.hhOk(h, 'orta', 5), y2 = I.hhOk(h, 'iyi', 7); r.yilan = y1.sonuc === 'bos' && y2.sonuc === 'yilanKacti' && !h.yilan;
      // hazineye kadar yürü → yeni ada
      const s0 = h.seed; for (let k = 0; k < 60 && h.hazine === 0; k++) { if (h.catal) { h.karar = 1; h.catal = false; I.hhYuru(h); } h.tuzak = false; h.yilan = false; I.hhOk(h, 'iyi', 10); }
      r.hazine = h.hazine === 1 && h.seed !== s0 && h.konum === 0;
      const ab = I.yeniOyun('abordaj'); I.kur(ab, 9); ab.kaptan = 1; ab.sis = null; const m = ab.max;
      ab.hedef = 'toplar'; for (let k = 0; k < 20 && ab.hp.toplar > 0; k++) I.abOk(ab, 'iyi', 10); r.toplar = ab.hp.toplar === 0 && ab.hedef !== 'toplar';
      ab.sayac = ab.F - 1; const at = I.abSeriSonu(ab, 9); r.topsuz = at.ates === 0 && ab.kalp === 3;
      for (let k = 0; k < 60 && ab.esir === 0; k++) I.abOk(ab, 'iyi', 10); r.teslim = ab.esir === 1 && ab.hp.toplar > 0 && ab.korsanNo === 2;
      ab.kaptan = 1; ab.sayac = ab.F - 1; ab.kalp = 2; const at2 = I.abSeriSonu(ab, 9); r.kacti = at2.ates === 2 && at2.kacti && ab.kacan === 1 && ab.kalp === 3; void m;
      const bk = I.yeniOyun('bekcigozu'); I.kur(bk, 9); bk.ozel = { 2: 'gecit' }; bk.kul = []; I.bkOk(bk, 'iyi', 7); I.bkOk(bk, 'iyi', 7); r.gecit = bk.konum === 4;
      bk.alarm = 2; const al = I.bkAlarm(bk); r.alarm = al.geri === 3 && bk.konum === 1 && bk.alarm === 0;
      bk.konum = I.YOL_L - 1; bk.ozel = {}; I.bkOk(bk, 'iyi', 7); r.parsomen = bk.parsomen === 1 && bk.konum === 0 && bk.kale === 2;
      return r;
    });
    esit(saf.sinif, 'iyi,orta,iska,iyi', 'iyi ok kendi seviyesine göre');
    dogrula(saf.sari2 && saf.catal && saf.otoYol, 'harita: sarı 2 taş, yol ayrımında durur, seçilmezse sol: ' + JSON.stringify(saf));
    dogrula(saf.yilan && saf.hazine, 'harita: yılanı iyi ok kovar, hazine → yeni ada: ' + JSON.stringify(saf));
    dogrula(saf.toplar && saf.topsuz && saf.teslim && saf.kacti, 'abordaj: toplar kırılınca ateş yok, üç parça = teslim, kalp biterse direk sağlamsa kaçar: ' + JSON.stringify(saf));
    dogrula(saf.gecit && saf.alarm && saf.parsomen, 'bekçi: gizli geçit +2, 3 alarm 3 taş geri, parşömen → yeni kale: ' + JSON.stringify(saf));

    const seri = (oklar, hedef) => p.evaluate(async ([oklar, hedef]) => {
      if (typeof hedef === 'number') _kmOyunAktifIndex = hedef;
      const i = _kmOyunAktifIndex, s = _kmOyunRosterCache[i], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length;
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 250 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { key: s.g + '|' + s.ad, once, sonra: (sp.seriler || []).length, st: JSON.parse(JSON.stringify(m3Durum(_kmOyunAktifTema))) };
    }, [oklar, hedef]);
    const ac = async (tid, n) => {
      await p.evaluate(([tid, n]) => { _kmListe = window.__tum.slice(0, n); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_m3_' + tid + '_' + kn); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec(tid); }, [tid, n]);
      await p.waitForSelector('#m3-hud #m3-serit .m3-k', { timeout: 30000 }); await p.waitForTimeout(800);
    };
    const idxler = () => p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    const karar = async (tid, k) => {
      const l = tid === 'hazineharita' ? ['yol-' + (k % 2), 'tuzak-ok', 'tahmin'] : tid === 'abordaj' ? ['hedef-' + ['toplar', 'direk', 'dumen'][k % 3], 'hedef-direk', 'hedef-dumen', 'hedef-toplar'] : (k % 4 === 1 ? ['heykel-' + (k % 8 === 1 ? 'kipir' : 'ok')] : []);
      if (tid === 'bekcigozu' && k % 4 === 1) { await p.evaluate(() => m3BekciBak()); await p.waitForSelector('#m3-kararlar button[data-m3^="heykel-"]', { timeout: 12000 }); }
      for (const ne of l) { const b = p.locator('#m3-kararlar button[data-m3="' + ne + '"]:not([disabled])'); if (await b.count()) { await b.click(); await p.waitForTimeout(150); return ne; } }
      return null;
    };
    const sonuclar = [];
    for (const tid of TID) {
      await ac(tid, 9);
      esit(await p.locator('#km-oyun-rightpanel').isVisible().catch(() => false), false, tid + ': puan sıralaması görünmemeli');
      const r1 = await seri(['X', '10', '10'], 0);
      esit(r1.sonra, r1.once + 1, tid + ': seri kayda yazılmadı'); esit(r1.st.atan[r1.key], 1, tid + ': atan');
      const ga = await p.evaluate((tid) => { window.confirm = () => true; try { kmOyunSonGirisiGeriAl(); } catch (e) { if (/quota/i.test(String(e))) return 'kota'; throw e; } return m3Durum(tid).atan; }, tid);
      if (ga === 'kota') { kota = true; await p.evaluate((tid) => { const st = m3Durum(tid); st.atan = {}; }, tid); } else esit(Object.keys(ga).length, 0, tid + ': geri al');
      const idx = await idxler(); let son = null, tiklanan = 0, kk = 0;
      const turSay = await p.evaluate((tid) => m3Durum(tid).turSay, tid);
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
      await p.waitForSelector('#m3-son', { timeout: 10000 });
      const yazi = await p.locator('#m3-son').innerText();
      dogrula(/Hep birlikte/.test(yazi) && /Yeniden oyna/.test(yazi), tid + ': sonuç kartı ' + yazi.slice(0, 60));
      await p.screenshot({ path: O + tid + '-son.png' });
      await p.locator('#m3-son button[data-m3="yeniden"]').click(); await p.waitForTimeout(600);
      const yeni = await p.evaluate((tid) => ({ atan: Object.keys(m3Durum(tid).atan).length, faz: m3Durum(tid).faz, son: !!document.getElementById('m3-son') }), tid);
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
    const mod = await p.evaluate(() => document.querySelector('.m3-sahne').classList.contains('duz') ? '2B' : '3B');
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('üç oyun: ' + sonuclar.join(' · ') + (kota ? ' · geri al: yerel kota dolu, denenemedi' : ' · geri al') + ' · baştan · 18 sporcu · 390 px · görünüm ' + mod);
  } finally {
    try {
      await p.evaluate(([y, TID]) => { const kn = _kmAktifKonum || 'varsayilan'; TID.forEach((t) => localStorage.removeItem('dag_km_m3_' + t + '_' + kn)); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); } }, [yedek, TID]);
    } catch (e) {}
    await ctx.close();
  }
}
