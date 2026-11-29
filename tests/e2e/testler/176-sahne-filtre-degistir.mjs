// v481 (2026-11-29) TV Sahne: 🔎 Filtre (tek yaş grubu / yaş grupları ayrı / klasik-makaralı / yaylar ayrı) sıralamayı ve dolaşmayı süzer;
// "İlk 4 kalsın"da ilk 4 madalya renkleri (altın, gümüş, bronz, mavi); ⇄ Değiştir: turdaki sporcunun serileri ve hedefi yenisine geçer.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1920, yukseklik: 1080 });
  let yedek = null;
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), g: localStorage.getItem('dag_yz_tv_gorunum'), gr: localStorage.getItem('dag_yz_gorunum') }));
    const kur = await p.evaluate(() => {
      localStorage.setItem('dag_yz_tv_gorunum', 'sahne'); localStorage.removeItem('dag_yz_gorunum'); _yz.gorunum = null;
      const lig = {}; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => { lig[g] = Object.keys(turnuvaDB[g] || {}).filter((ad) => !turnuvaDB[g][ad].pasif && !turnuvaDB[g][ad].donduruldu).map((ad) => ({ g, ad })); });
      const iki = Object.keys(lig).filter((g) => lig[g].length >= 4).slice(0, 2);
      const l = lig[iki[0]].slice(0, 4).concat(lig[iki[1]].slice(0, 3)), yedekK = lig[iki[1]][3];
      _kmListe = l; localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama'); yzCiz();
      yzKurAyar('kayit', false); yzKurAyar('yuz', '6'); const t = yzKurulumTaslak(); t.katilimci = l.map((k) => k.g + '|' + k.ad); t.format = yzFormatAnahtar(6, 3); yzCiz(); yzBaslat();
      const S = [['X', '10', '10'], ['10', '9', '9'], ['9', '9', '8'], ['8', '8', '7'], ['7', '7', '6'], ['6', '6', '5'], ['5', '5', 'M']];
      yzGuncelle((o) => { const d = o.durum; d.katilimci.forEach((k, i) => { o[yzSKey(d.id, k)] = [S[i]]; }); d.ayar.siraModu = 'ilk4'; });
      yzCiz();
      // ikinci gruptan birini geçici makaralı yap (yalnız bellekte, sonda geri alınır)
      const mk = l[5], sp = turnuvaDB[mk.g][mk.ad]; window.__yay = { g: mk.g, ad: mk.ad, yay: sp.yay }; sp.yay = 'Makaralı';
      return { lig1: iki[0], lig2: iki[1], yedek: yedekK.g + '|' + yedekK.ad, ilk: l[0].g + '|' + l[0].ad };
    });
    await p.evaluate(() => yzTvAc());
    await p.waitForSelector('#yz-tv .yzs-tv', { timeout: 15000 }); await p.waitForTimeout(800);
    // 🏅 ilk 4 madalya renkleri
    const md = await p.evaluate(() => ['m1', 'm2', 'm3', 'm4'].map((c) => document.querySelectorAll('.yzs-tsat.' + c).length));
    esit(md.join(','), '1,1,1,1', 'İlk 4 modunda altın/gümüş/bronz/mavi birer tane');
    dogrula(await p.evaluate(() => getComputedStyle(document.querySelector('.yzs-tsat.m1 .r')).backgroundColor === 'rgb(255, 204, 51)'), '1. altın değil');
    // 🔎 tek yaş grubu
    await p.evaluate((l) => yzsFiltreAyarla('lig', l), kur.lig2); await p.waitForTimeout(700);
    const f1 = await p.evaluate(() => ({ n: document.querySelectorAll('.yzs-tsat').length, bas: document.getElementById('yzs-tbas').textContent, spot: _yzs.spot, modal: document.getElementById('onay-modal').style.display }));
    esit(f1.n, 3, 'tek yaş grubu filtresi: 3 sporcu');
    dogrula(f1.spot.indexOf(kur.lig2 + '|') === 0, 'sahnedeki sporcu filtre dışında: ' + f1.spot);
    dogrula(/·|[A-ZÇĞİÖŞÜa-zçğıöşü]/.test(f1.bas.replace('SIRALAMA', '')), 'başlıkta filtre yazmıyor: ' + f1.bas);
    dogrula(f1.modal !== 'none', 'filtre penceresi açık kalmalı');
    esit(await p.evaluate(() => [...document.querySelectorAll('.yzs-tsat')].sort((x, y) => parseFloat(x.style.top) - parseFloat(y.style.top))[0].querySelector('.r').textContent), '1', 'filtrede sıra kendi içinde 1den başlamalı');
    // yaş grupları ayrı
    await p.evaluate(() => { yzsFiltreAyarla('lig', ''); yzsFiltreAyarla('grup', 'ayri'); }); await p.waitForTimeout(700);
    esit(await p.locator('.yzs-tgrup').count(), 2, 'yaş grupları ayrı: 2 başlık');
    esit(await p.locator('.yzs-tsat').count(), 7, 'ayrıda herkes görünür');
    // yay: makaralı / ayrı
    await p.evaluate(() => { yzsFiltreAyarla('grup', 'birlikte'); yzsFiltreAyarla('yay', 'Makaralı'); }); await p.waitForTimeout(700);
    esit(await p.locator('.yzs-tsat').count(), 1, 'makaralı filtresi: 1 sporcu');
    await p.evaluate(() => yzsFiltreAyarla('yay', 'ayri')); await p.waitForTimeout(700);
    esit(await p.locator('.yzs-tgrup').count(), 2, 'klasik/makaralı ayrı: 2 başlık');
    if (process.env.E2E_EKRAN) await p.screenshot({ path: process.env.E2E_EKRAN + '-yay-ayri.png' });
    await p.evaluate(() => { yzsFiltreAyarla('yay', 'tumu'); document.getElementById('onay-modal').style.display = 'none'; }); await p.waitForTimeout(500);
    esit(await p.locator('.yzs-tgrup').count(), 0, 'filtre kalkınca başlık kalmamalı');
    // ⇄ Değiştir
    const once = await p.evaluate((k) => { const o = yzOku(); return { s: JSON.stringify(yzSkor(o, k)), h: o.durum.hedefler[k], i: o.durum.katilimci.indexOf(k) }; }, kur.ilk);
    await p.evaluate((k) => { yzSporcuSecici('tur'); yzSecDegisSec(yzEnc(k)); }, kur.ilk); await p.waitForTimeout(300);
    dogrula(await p.locator('.yz-sec-degis').count() === 1, 'değiştir şeridi yok');
    await p.evaluate((k) => yzSecEkle(yzEnc(k)), kur.yedek); await p.waitForTimeout(300);
    await p.locator('#onay-modal button', { hasText: 'Değiştir' }).click(); await p.waitForTimeout(500);
    const sonra = await p.evaluate((a) => { const o = yzOku(), d = o.durum; return { s: JSON.stringify(yzSkor(o, a.yedek)), eski: yzSkor(o, a.ilk).length, h: d.hedefler[a.yedek], i: d.katilimci.indexOf(a.yedek), var: d.katilimci.indexOf(a.ilk) }; }, kur);
    esit(sonra.s, once.s, 'seriler yeni sporcuya geçmedi');
    esit(sonra.eski, 0, 'eski sporcuda seri kalmamalı');
    esit(sonra.h, once.h, 'hedef geçmedi'); esit(sonra.i, once.i, 'sıra yeri değişmemeli'); esit(sonra.var, -1, 'eski sporcu turda kalmış');
    await p.evaluate(() => yzSeciciKapat());
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🔎 Sahne filtre: tek yaş grubu, yaş ayrı, makaralı, yay ayrı · 🏅 ilk 4 madalya renkleri · ⇄ Değiştir seriler/hedef geçer ✓');
  } finally {
    await p.evaluate(() => { try { const y = window.__yay; if (y) turnuvaDB[y.g][y.ad].yay = y.yay; } catch (e) {} }).catch(() => {});
    if (yedek) await p.evaluate((y) => { try { yzTvKapat(); } catch (e) {} if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); if (y.g) localStorage.setItem('dag_yz_tv_gorunum', y.g); else localStorage.removeItem('dag_yz_tv_gorunum'); if (y.gr) localStorage.setItem('dag_yz_gorunum', y.gr); else localStorage.removeItem('dag_yz_gorunum'); _yz.gorunum = null; }, yedek).catch(() => {});
    await ctx.close();
  }
}
