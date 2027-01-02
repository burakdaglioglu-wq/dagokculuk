// v702 ⚡ Takım maçında toplu skor girişi: TV'de ve tablette düğme, iki takım tek ekranda, set kararı, ezmeme, seri sınırı, ek atış, maç sonu.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/332-'; let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma');
    yedek = await p.evaluate(() => ({ liste: JSON.stringify(_kmListe), mod: localStorage.getItem('dag_yz_mod'), ses: _yz.ses }));
    const kur = (n, boyut) => p.evaluate(([n, boyut]) => {
      _yz.ses = false; localStorage.removeItem('dag_yztk_toplu'); const l = []; window.__once = window.__once || {};
      ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (l.length < n && !turnuvaDB[g][ad].pasif) l.push({ g, ad }); }));
      l.forEach((s) => { const sp = turnuvaDB[s.g][s.ad], k = s.g + '|' + s.ad; if (!window.__once[k]) window.__once[k] = { n: (sp.seriler || []).length, t: sp.toplamSkor, d: sp.devamModu }; sp.devamModu = true; });
      _kmListe = l; kmYarismaSifirla(); _kmYarismaBracketGorunum = null; Object.assign(_yzK, { tur: 'takim', haric: {}, kaynak: 'rast', bicim: null, boyut }); _kmYarismaHedef = null; _kmYarismaOkTercih = 3;
      yzModAyarla('takim'); yzTakimlariKur(); yzSihirbazBaslat();
    }, [n, boyut]);
    const veri = () => p.evaluate(() => { const v = yzTkVeri(), d = v.deg; return { mod: v.mod, sp: d && d.setSonuc.setPuanlari.join(), d: d && d.durum, u: v.taraflar.map((x) => x.uyeler.map((u) => u.k)), s: v.taraflar.map((x) => x.uyeler.map((u) => u.seriler.join('+')).join()).join('/') }; });
    const bas = async (...t) => { for (const k of t) await p.keyboard.press(k); };
    const kapandi = () => p.waitForFunction(() => !document.getElementById('yt'));
    await kur(6, 3); await p.waitForTimeout(400); let v = await veri(); esit(v.mod, 'agac', '2 takımlı eleme maçı'); esit(v.u.map((x) => x.length).join(), '3,3', '3e3');
    esit(await p.locator('.yzam-toplu').count(), 1, 'tablette düğme'); await p.screenshot({ path: O + 'tablet.png', fullPage: true });
    await p.evaluate(() => yzTkTvAc()); await p.locator('#yz-tk-tv .yz-tk-toplu').waitFor(); dogrula(/\(6\)/.test(await p.textContent('.yz-tk-toplu')), '6 bekleyen'); await p.screenshot({ path: O + 'tv.png' });
    dogrula(await p.evaluate(() => { const r = document.querySelector('.yz-tk-toplu').getBoundingClientRect(); return r.bottom <= innerHeight && document.elementFromPoint(r.x + 20, r.y + r.height / 2).closest('.yz-tk-toplu'); }), 'düğme TV ekranında görünür');
    // biri tek tek girildi → listede yok; ötekinin yarım oku taşınır
    await p.evaluate((k) => { yzTkGirisAc(yzEnc(k), 3); ['9', '8', '7'].forEach(yzTkOk); yzTkGirisKaydet(); }, v.u[1][1]); await p.waitForTimeout(200);
    await p.click('.yz-tk-toplu'); await p.waitForSelector('#yt'); esit(await p.locator('.yt-s').count(), 5, '5 kişi'); esit(await p.locator('.yt-tk').count(), 2, 'iki takım başlığı'); esit(await p.locator('.yt-s .ok i').count(), 15, '3er ok'); dogrula(/1\. set/.test(await p.textContent('.yt-ust')), '1. set');
    await bas('x', '9', '9', '8'); await p.keyboard.press('Escape'); dogrula(await p.locator('#yz-tk-tv').count() === 1 && !(await p.locator('#yt').count()), 'Esc yalnız toplu girişi kapatır');
    await p.click('.yz-tk-toplu'); esit(await p.locator('.yt-s .ok i.d').count(), 4, 'taslak durdu'); await bas('8', '8', ...'999'.split(''), ...'777'.split(''), ...'666'.split('')); await p.screenshot({ path: O + 'toplu.png' });
    await p.evaluate((k) => { _kmYarismaAktifSporcuKey = k; _kmYarismaOkSayisi = 3; _kmYarismaSeriGirisleri = ['5', '5', '5']; kmYarismaSeriKaydet(); }, v.u[1][2]); // başka yerden girildi
    await p.keyboard.press('Enter'); await kapandi(); v = await veri(); esit(v.s, '28,24,27/21,24,15', 'skorlar; başka yerden girilen ezilmez'); esit(v.sp, '2,0', '1. set 1. takıma');
    esit(await p.evaluate(() => [localStorage.getItem('dag_yztk_toplu'), kmYarismaCiz.toString().length > 60, kmYarismaMacTamamlanmaKontrolEt.toString().length > 60, onayIste.toString().length > 60].join()), ',true,true,true', 'taslak silindi, işlevler geri geldi');
    // 2. set: seri sınırı dolu bir sporcu → tek soru
    await p.evaluate((k) => { const i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; sp.devamModu = false; window.__lim = document.getElementById('toplam-seri-ayar').value; const e = document.getElementById('toplam-seri-ayar'); if (e.tagName === 'SELECT') e.add(new Option('1', '1')); e.value = '1'; }, v.u[0][0]);
    await p.click('.yz-tk-toplu'); await bas(...'999999999888888888'.split('')); await p.keyboard.press('Enter'); await kapandi(); await p.waitForTimeout(200);
    esit((await veri()).s.split('/')[0].split(',')[0], '28', 'sınırdaki henüz yazılmadı'); await p.screenshot({ path: O + 'sinir.png' }); dogrula(/1 sporcunun/.test(await p.textContent('#onay-mesaj')), 'sınır sorusu'); await p.click('#onay-evet-btn'); await p.waitForTimeout(300);
    await p.evaluate(() => { document.getElementById('toplam-seri-ayar').value = window.__lim; }); v = await veri(); esit(v.s, '28+27,24+27,27+27/21+24,24+24,15+24', '2. set'); esit(v.sp, '4,0', '4-0');
    // 3. set → maç biter, düğme kalkar
    await p.click('.yz-tk-toplu'); await bas(...'999999999888888888'.split('')); await p.keyboard.press('Enter'); await kapandi(); await p.waitForTimeout(1500); dogrula(await p.evaluate(() => _kmYarismaBracketMaclar[0].durum === 'bitti'), 'maç kendiliğinden bitti'); esit(await p.locator('.yz-tk-toplu').count(), 0, 'biten maçta düğme yok'); await p.screenshot({ path: O + 'bitti.png' });
    // 3 takım birlikte → ek atışta yalnız eşitler, tek ok
    await p.evaluate(() => { yzTkTvKapat(); document.querySelectorAll('#yz-toren,.yz-toren').forEach((e) => e.remove()); }); await kur(9, 3); await p.waitForTimeout(400); await p.evaluate(() => yzTkTvAc()); await p.locator('.yz-tk-toplu').waitFor(); await p.screenshot({ path: O + 'tv-uc.png' });
    for (let s = 0; s < 4; s++) { await p.click('.yz-tk-toplu'); await p.waitForSelector('#yt'); await bas(...('9'.repeat(18) + '5'.repeat(9)).split('')); await p.keyboard.press('Enter'); await kapandi(); await p.waitForTimeout(100); }
    esit((await veri()).d, 'shootoff', 'eşitlik'); await p.click('.yz-tk-toplu'); esit(await p.locator('.yt-s').count(), 6, 'yalnız eşit iki takım'); esit(await p.locator('.yt-s .ok i').count(), 6, 'tek ok'); await bas(...'999888'.split('')); await p.screenshot({ path: O + 'ek.png' }); await p.keyboard.press('Enter'); await kapandi(); await p.waitForTimeout(400); esit(await p.evaluate(() => _kmYarismaAktif), false, 'ek atışla maç bitti');
    // telefon
    await p.evaluate(() => { yzTkTvKapat(); document.querySelectorAll('#yz-toren,.yz-toren').forEach((e) => e.remove()); }); await kur(6, 3); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(400); await p.screenshot({ path: O + 'telefon-mac.png' }); await p.evaluate(() => yzTkTopluAc()); await p.waitForSelector('#yt'); await p.screenshot({ path: O + 'telefon.png' });
    dogrula(await p.evaluate(() => document.querySelector('#yt').scrollWidth <= 390), 'telefonda taşma'); await p.keyboard.press('Escape');
    esit(hatalar.length, 0, 'JS hatası: ' + hatalar.join(' | ')); log('⚡ TV + tablet, iki takım, ezmeme, taslak, seri sınırı, maç sonu, 3 takım ek atış, telefon tamam');
  } finally {
    await p.evaluate((y) => {
      Object.keys(window.__once || {}).forEach((k) => { const i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)][k.slice(i + 1)], o = window.__once[k]; if (sp) { sp.seriler = (sp.seriler || []).slice(0, o.n); sp.toplamSkor = o.t; sp.devamModu = o.d; sp.lastModified = Date.now(); } });
      try { ytKapat(); yzTkTvKapat(); } catch (e) {} localStorage.removeItem('dag_yztk_toplu'); kmYarismaSifirla(); _kmYarismaBracketGorunum = null; Object.assign(_yzK, { bicim: null, tur: null, kaynak: null }); _kmYarismaOkTercih = null;
      if (y) { _yz.ses = y.ses; _kmListe = JSON.parse(y.liste); if (y.mod == null) localStorage.removeItem('dag_yz_mod'); else localStorage.setItem('dag_yz_mod', y.mod); } try { kaydet(); } catch (e) {}
    }, yedek).catch(() => {});
    await ctx.close();
  }
}
