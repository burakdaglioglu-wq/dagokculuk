// 👻 Hayalet Avcıları 3B (v676): konak → kapı → oda; iki adım (bekleyenler bulur, atan yakalar), cevap beklemeden puan, geri al, kalıcı konak, sade görünüm.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const G = +(process.env.HY_G || 1366), Y = +(process.env.HY_Y || 768), N = +(process.env.HY_N || 12);
  const { ctx, p, hatalar } = await sayfaAc({ genislik: G, yukseklik: Y }); const CIKTI = process.env.E2E_CIKTI || null, foto = async (ad) => { if (CIKTI) await p.screenshot({ path: CIKTI + '/hy3-' + G + '-' + ad + '.png' }); };
  try {
    await p.addInitScript(() => { window.__hy3 = 1; });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    await p.evaluate((N) => {
      const k = _kmAktifKonum || 'varsayilan'; ['dag_km_hayalet_', 'dag_km_hayalet_3b_', 'dag_km_hylkalici_'].forEach((a) => localStorage.removeItem(a + k)); localStorage.removeItem('dag_km_kalici'); localStorage.removeItem('dag_hy_2b');
      const l = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) l.push({ g, ad }); }));
      _kmListe = l.slice(0, N); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; }); kmOyunTemaSec('hayalet');
    }, N);
    await p.waitForFunction(() => window._hy3Ic && _hy3Ic.D() && document.querySelector('#hy3-dug .ana'), null, { timeout: 60000 }).catch(async (e) => { await foto('hata'); throw new Error(e.message + JSON.stringify(await p.evaluate(() => ({ t: _kmOyunAktifTema, ic: !!window._hy3Ic, hy3: !!document.getElementById('hy3'), s: window._hy3Ic && _hy3Ic.S(), dug: (document.getElementById('hy3-dug') || {}).innerHTML, vis: document.hidden }))) + hatalar.join('|')); }); await p.waitForTimeout(1500); await foto('1-konak');
    const ic = (f, a) => p.evaluate(f, a), S = () => ic(() => JSON.parse(JSON.stringify(_hy3Ic.S())));
    const seri = (i, oklar) => p.evaluate(async ([i, oklar]) => { _kmOyunAktifIndex = i % _kmOyunRosterCache.length; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; const t0 = performance.now(); kmOyunIlerlet(); for (let k = 0; k < 220 && _kmOyunKilit; k++) await new Promise((r) => setTimeout(r, 150)); return Math.round(performance.now() - t0); }, [i, oklar]);
    const kur = (o) => p.evaluate((o) => { const s = _hy3Ic.S(); Object.assign(s, { faz: 'oda', oda: o.oda || 'hol', sira: [0, 1, 2, 3, 4], seri: 0, maks: o.maks || 9, bulundu: !!o.bulundu, zor: 'normal', h: o.h.map((x, i) => Object.assign({ id: 'biyikbey', yer: i, yak: false, gor: false, saskin: false, can: 1, canTop: 1, huy: '', uyur: false, pat: false }, x)) }); _hy3Ic.kaydet(); _hy3Ic.ciz(); }, o);
    const bekleCevap = () => p.waitForFunction(() => _hy3Ic.bekliyor(), null, { timeout: 30000 });
    // kalp/öfke şeridi yok, eski çizim yok
    dogrula(await ic(() => !document.getElementById('hyl-cv') && !document.querySelector('#gr-serit.ac')), 'eski çizim ve gerilim şeridi olmamalı');
    // 1) konak → koridor → kapı
    await p.click('#hy3-dug .ana'); await p.waitForFunction(() => document.querySelectorAll('#hy3 .kp').length === 3, null, { timeout: 8000 }); await p.waitForTimeout(900); await foto('2-koridor'); esit((await S()).faz, 'kor', 'koridor');
    await p.waitForFunction(() => document.querySelectorAll('#hy3 .kp').length === 3); await ic(() => document.querySelectorAll('#hy3 .kp')[0].click()); await p.waitForFunction(() => _hy3Ic.S().faz === 'oda' && _hy3Ic.D().mod === 'oda', null, { timeout: 8000 }); let s = await S(); esit(s.h.length, await ic((n) => _hy3Ic.hayaletSay(n, 'normal', _kmOyunOkSayisi || 3), Math.min(N, await ic(() => _kmOyunRosterCache.length))), 'hayalet sayısı');
    // 2) dinle → doğru cevap → şaşkın; zayıf ok bile yakalar
    await kur({ h: [{ id: 'biyikbey', yer: 1 }, { id: 'pit', yer: 3, huy: 'sakaci' }, { id: 'horhor', yer: 2, huy: 'uykucu', uyur: true }, { id: 'cicek', yer: 0, huy: 'utangac' }] });
    await bekleCevap(); await p.waitForTimeout(700); await foto('3-dinle'); esit(await p.locator(G < 620 ? '#hy3-dug .sc' : '#hy3-etler button').count(), 5, '5 seçenek'); esit(await p.locator('#hy3-a1.on').count(), 1, '1. adım');
    await ic(() => _hy3Ic.cevap(1)); await p.waitForFunction(() => document.querySelector('#hy3-a2.on'), null, { timeout: 8000 }); await p.waitForTimeout(500); await foto('4-atan'); s = await S(); dogrula(s.h[0].saskin && s.bulundu, 'doğru cevap: şaşkın');
    const once = await S(); let ms = await seri(0, ['1', '0', '0']); log('3 oklu seri ' + ms + ' ms'); s = await S(); dogrula(s.h[0].yak, 'şaşkın hayaleti zayıf ok yakalar'); esit(s.seri, 1, '1 seri'); esit(Object.values(s.katki)[0], 1, 'katkı'); esit(await ic(() => _hy3Ic.kal().album.biyikbey), 1, 'albüm');
    // geri al: hayalet kavanozdan çıkar
    await ic(() => { window.confirm = () => true; kmOyunSonGirisiGeriAl(); }); await p.waitForTimeout(1500); s = await S(); esit(s.seri, 0, 'geri al: seri'); dogrula(!s.h[0].yak && !(await ic(() => _hy3Ic.kal().album.biyikbey)), 'geri al: hayalet ve albüm'); esit(JSON.stringify(s.h.map((h) => h.id)), JSON.stringify(once.h.map((h) => h.id)), 'geri al: kadro aynı');
    // 3) cevap beklemeden puan: hayalet kendisi çıkar, iyi ok yakalar; sıradaki kalan oklara çıkar
    await kur({ h: [{ id: 'mirmir', yer: 1 }, { id: 'pit', yer: 3, huy: 'sakaci' }, { id: 'horhor', yer: 2, huy: 'uykucu', uyur: true }, { id: 'cicek', yer: 0, huy: 'utangac' }] }); await p.waitForTimeout(800);
    await seri(1, ['10', '4', '0']); s = await S(); esit(s.h.map((h) => +h.yak).join(''), '1000', 'ilk ok yakaladı, öteki kaçtı'); await foto('5-sonra');
    // 4) şakacı: karıştırma sonrası cevap
    await bekleCevap(); await foto('6-sakaci'); await ic(() => _hy3Ic.cevap(_hy3Ic.S().h[1].yer)); await p.waitForFunction(() => document.querySelector('#hy3-a2.on'), null, { timeout: 8000 }); await seri(2, ['10', '0', '0']); s = await S(); esit(s.h.map((h) => +h.yak).join(''), '1100', 'şakacı yakalandı'); 
    // 5) uykucu: düğmesiz; zayıf ok uyandırmaz
    await kur({ h: [{ id: 'mirmir', yer: 1, yak: true }, { id: 'pit', yer: 3, yak: true }, { id: 'horhor', yer: 2, huy: 'uykucu', uyur: true }, { id: 'cicek', yer: 0, huy: 'utangac' }] });
    await p.waitForFunction(() => document.querySelector('#hy3-a2.on') && _hy3Ic.S().bulundu, null, { timeout: 12000 }); await p.waitForTimeout(400); await foto('7-uykucu'); await seri(3, ['2', '2', '2']); s = await S(); dogrula(s.h[2].uyur && !s.h[2].yak, 'zayıf okta uyumaya devam'); await p.waitForTimeout(3200); await seri(4, ['10', '10', '10']); s = await S(); esit(s.faz, 'temiz', 'oda temiz'); await p.waitForTimeout(1200); await foto('8-temiz');
    let v = await ic(() => _hy3Ic.konagim()); esit(v.temiz.join(), 'hol', 'oda kalıcı aydınlık'); esit(v.dost.length, 4, '4 dost'); dogrula(v.uye.length >= 6, 'sınıf üyeleri');
    // 6) gün değişti: aynı sınıf aynı konak; başka sınıf yeni konak
    await ic(() => { localStorage.removeItem('dag_km_hayalet_3b_' + (_kmAktifKonum || 'varsayilan')); hylSahneKur(); }); await p.waitForTimeout(2200); await foto('9-konak'); v = await ic(() => _hy3Ic.konagim()); esit(v.temiz.join(), 'hol', 'ertesi ders ışık yanık'); esit(await ic(() => _hy3Ic.enUygun(['x|1', 'x|2'], _hy3Ic.konaklar())), null, 'başka sınıf: yeni konak');
    // 7) sabah: kavanozdaki kalır, kalan için yeniden
    await kur({ maks: 1, h: [{ id: 'mirmir', yer: 1, yak: true }, { id: 'dili', yer: 3 }, { id: 'jole', yer: 2 }] }); await p.waitForTimeout(900); await seri(5, ['0', '0', '0']); s = await S(); esit(s.faz, 'sabah', 'sabah oldu'); await p.waitForTimeout(600); await foto('10-sabah'); await seri(6, ['0', '0', '0']); s = await S(); esit(s.h.map((h) => +h.yak).join(''), '100', 'kavanozdaki kaldı'); esit(s.faz, 'oda', 'yeniden deneme');
    // 8) patron: her 3 odada bir; kalpli
    await ic(() => { const s = _hy3Ic.S(); const v = _hy3Ic.konagim(); v.temiz = ['hol', 'lab', 'banyo']; _hy3Ic.konakYaz(s.sinif, v); s.faz = 'kor'; s.kapilar = null; _hy3Ic.kaydet(); }); esit((await ic(() => _hy3Ic.kapilar())).join(), 'kral', 'patron kapısı'); await seri(7, ['10', '10', '0']); s = await S(); esit(s.oda, 'kral', 'patron odası'); esit(s.h[0].canTop - s.h[0].can, 2, '2 kalp gitti'); await p.waitForTimeout(500); await foto('11-patron');
    // 9) Geç düğmesi, pencereler
    await kur({ h: [{ id: 'balon', yer: 1 }, { id: 'astro', yer: 3 }, { id: 'ejdo', yer: 2 }] }); await p.waitForTimeout(900); { const sp = seri(8, ['10', '10', '4']); await p.waitForTimeout(1500); await ic(() => document.getElementById('hy3-gec').click()); const q = await sp; dogrula(q < 4500, 'Geç hızlı bitirmeli: ' + q); } s = await S(); esit(s.h.map((h) => +h.yak).join(''), '110', 'Geç sonucu bozmaz');
    await ic(() => document.getElementById('hy3-nasil').click()); await p.waitForTimeout(400); await foto('12-nasil'); esit(await p.locator('.hy3-pen .uc li').count(), 3, 'üç resimli kural'); await ic(() => document.querySelector('.hy3-pen .tamam').click()); await ic(() => document.getElementById('hy3-menu').click()); await p.waitForTimeout(300); await foto('13-menu'); await ic(() => document.querySelector('[data-is=album]').click()); await p.waitForTimeout(400); await foto('14-album'); esit(await p.locator('.hy3-pen .alb span').count(), 36, '36 hayalet');
    await ic(() => { document.querySelector('.hy3-pen .tamam').click(); document.getElementById('hy3-menu').click(); document.querySelector('[data-is="2b"]').click(); }); await p.waitForTimeout(900); dogrula(await ic(() => !!document.getElementById('hyl-cv') && !document.getElementById('hy3')), 'sade görünüm = eski oyun'); await ic(() => document.getElementById('hy3-don').click()); await p.waitForTimeout(1500); dogrula(await ic(() => !!document.getElementById('hy3')), '3B geri');
    // 10) WebGL bağlamı koparsa yeniden kurulur
    await ic(() => { const c = document.querySelector('.hy3-cv'), x = (c.getContext('webgl2') || c.getContext('webgl')).getExtension('WEBGL_lose_context'); x.loseContext(); }); await p.waitForTimeout(3000); dogrula(await ic(() => !!_hy3Ic.D() && !!document.querySelector('.hy3-cv')), 'bağlam kopunca yeniden');
    dogrula(!hatalar.length, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally { await ctx.close(); }
}
