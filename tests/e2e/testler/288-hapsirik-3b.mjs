// 🤧 Hapşırık 3B (2026-12-27, v649; kullanıcı: "diğer oyunları da geliştirelim, bunlardan biri de Hapşırık").
// Saf kurallar: karabiber sınırı, donma aralığı, uçuş metresi, zorluk (oran korunur, Zor'da dalar).
// 3B: sahne kurulur, seri gerçek kayda yazılır, karabiber, DONUN, hapşırık → sınıf uçar → yeni yaratık, rekor, ⏭ Geç, geri al,
// çocuğa dokununca sıra ona geçer, kitap, sade görünüm, 390 px taşmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__hp3 = 1; });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 9); const k = _kmAktifKonum || 'varsayilan'; ['dag_hp_2b', 'dag_km_hapsirikzor_' + k, 'dag_km_hapsirik_' + k].forEach((x) => localStorage.removeItem(x)); kmOyunListeDegisti(); kmOyunTemaSec('hapsirik');
    });
    const hazir = () => p.waitForFunction(() => window._hpIc && _hpIc.D() && document.getElementById('hp3') && !document.getElementById('hp3-yuk'), null, { timeout: 40000 });
    await hazir(); await p.waitForTimeout(800);
    const ayar = (f) => p.evaluate((f) => { const s = hpsAnlik(); new Function('s', f)(s); hpsGeriYukle(s); return new Promise((r) => setTimeout(r, 250)); }, f);
    const seri = (oklar, gec) => p.evaluate(async ([oklar, gec]) => {
      for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; }
      const s = _kmOyunRosterCache[_kmOyunAktifIndex], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length, t = Date.now(), yazilar = {}; sp.devamModu = true; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 400 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 80)); const y = document.getElementById('hp3-yazi'); if (y && y.classList.contains('ac')) yazilar[y.textContent] = 1; const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (_kmOyunKilit) { bos = 0; if (gec) { const b = document.getElementById('hp3-gec'); if (b) b.click(); } } else bos++; }
      return { eklendi: (sp.seriler || []).length - once, ms: Date.now() - t, st: JSON.parse(JSON.stringify(_hpIc.durum())), sahne: _hpIc.D().bilgi(), yazi: Object.keys(yazilar).join(' | ') };
    }, [oklar, gec]);

    const saf = await p.evaluate(() => {
      const I = _hpIc, st = { gidik: 500, gerekli: 1000, no: 0, seri: 4 }; I.zorYaz('normal'); const d0 = I.dalma(st, 9); const don = [I.donMu(st, 9), I.donMu({ ...st, seri: 5 }, 9), I.donMu({ ...st, gidik: 100 }, 9)];
      const s = hpsAnlik(); s.gidik = s.gerekli * .5; hpsGeriYukle(s); const g0 = I.durum().gerekli; I.zorYaz('usta'); const z = I.durum(); const oran = z.gidik / z.gerekli, kat = z.gerekli / g0; const d1 = I.dalma({ gidik: 500, gerekli: 1000, no: 0 }, 9); I.zorYaz('normal');
      return { d0, d1, don: don.join(), oran, kat, sinir: [I.biberSinir(2, 3), I.biberSinir(20, 3)].join(), iyi: I.metreHesap(600, 60, 1), kotu: I.metreHesap(360, 60, 0), bos: I.metreHesap(0, 0, 0), kiyas: I.kiyas3(210) };
    });
    esit(saf.d0, 0, 'Normal\'de dalma yok'); dogrula(saf.d1 > 5 && saf.d1 < 40, 'Usta\'da az az dalar: ' + saf.d1); esit(saf.don, 'true,false,false', 'donma ara ara ve yarıya yakınken');
    dogrula(Math.abs(saf.oran - .5) < .01 && Math.abs(saf.kat - 1.7) < .02, 'zorluk değişince oran korunur'); esit(saf.sinir, '4,8', 'karabiber sınırı'); dogrula(saf.iyi > saf.kotu && saf.bos === 90, 'iyi atış uzağa uçurur'); esit(saf.kiyas, '2 futbol sahası boyu', 'kıyas');

    // gerçek seri
    await ayar('s.gidik=0;s.biber=0;s.seri=0;s.oks=0;s.gt=0;s.bibS=0;s.katki={};s.hapsirtanlar=[];s.metre=0;s.bulan=null'); let r = await seri(['X', '4', 'M']);
    esit(r.eklendi, 1, 'seri kayda yazıldı'); dogrula(r.st.gidik > 0 && r.st.biber === 1 && r.st.oks === 3, 'gıdık + 1 sarı'); esit(r.sahne.kisi, 9, '9 karakter'); dogrula(r.ms < 6000, 'kısa: ' + r.ms);
    // karabiber
    await ayar('s.gidik=s.gerekli*.1;s.biber=_hpIc.biberSinir(9,3)-1;s.seri=0'); r = await seri(['9', '1', 'M']); dogrula(/KARABİBER/.test(r.yazi), 'karabiber: ' + r.yazi); esit(r.st.biber + '/' + r.st.bibS, '0/1', 'karabiber boşaldı');
    // donun
    await ayar('s.gidik=s.gerekli*.4;s.seri=_hpIc.donAra(9)-1;s.biber=0'); r = await seri(['3', 'M', 'M']); dogrula(/DONUN! 2/.test(r.yazi), 'donun: ' + r.yazi); dogrula(r.ms < 9000, 'donma kısa: ' + r.ms);
    // hapşırık
    const anlik = await p.evaluate(() => { const s = hpsAnlik(); s.gidik = s.gerekli - 2; s.sahte = true; s.oks = 30; s.gt = 300; s.bibS = 1; _kmOyunRosterCache.forEach((q) => { s.katki[q.g + '|' + q.ad] = 5; }); _hpIc.yolYaz({ en: 100, top: 100 }); hpsGeriYukle(s); return { tip: s.tip, no: s.no }; }); await p.waitForTimeout(300);
    const ic = await p.evaluate(() => { window.__geri = hpsAnlik(); return 1; }); r = await seri(['5', 'M', 'M']);
    dogrula(/HAPŞU/.test(r.yazi) && /Hep birlikte/.test(r.yazi) && /ÇOK YAŞA/.test(r.yazi) && /Yeni rekor/.test(r.yazi), 'tören: ' + r.yazi); esit(r.st.no, anlik.no + 1, 'yeni yaratık'); esit(r.sahne.tip, r.st.tip, 'sahne yeni yaratıkta'); dogrula(r.st.metre > 200, 'metre: ' + r.st.metre);
    const y1 = await p.evaluate(() => _hpIc.yolOku()); esit(y1.top, 100 + r.st.metre, 'toplam metre'); esit(r.st.hapsirtanlar[0].katkilar.length, 9, 'katkı veren herkes');
    await p.screenshot({ path: 'tests/e2e/_cikti/288-yeni.png' });
    // geri al: eski yaratık + metre
    await p.evaluate(() => hpsGeriYukle(window.__geri)); await p.waitForTimeout(900); const g = await p.evaluate(() => ({ tip: _hpIc.D().bilgi().tip, m: _hpIc.durum().metre || 0 })); esit(g.tip, anlik.tip, 'geri al: eski yaratık'); esit(g.m, 0, 'geri al: metre');
    // geç
    await ayar('s.gidik=s.gerekli-2;s.sahte=true'); r = await seri(['5', '5', 'M'], true); dogrula(r.ms < 4500, 'Geç bekletmez: ' + r.ms); esit(r.st.no, anlik.no + 1, 'Geç\'te kural aynı');
    // çocuğa dokun
    const sec = await p.evaluate(async () => { const D = _hpIc.D(), c = document.querySelector('#hp3 canvas'), b = c.getBoundingClientRect(), eski = _kmOyunAktifIndex; for (let y = b.height - 30; y > b.height * .55; y -= 14) for (let x = b.width * .4; x < b.width - 20; x += 16) { const k = D.kimVar(x, y); if (k && k !== D.bilgi().aktif) { c.dispatchEvent(new MouseEvent('click', { bubbles: true, clientX: b.left + x, clientY: b.top + y })); await new Promise((r) => setTimeout(r, 300)); const s = _kmOyunRosterCache[_kmOyunAktifIndex]; return { ok: s.g + '|' + s.ad === k, eski, yeni: _kmOyunAktifIndex }; } } return null; });
    dogrula(sec && sec.ok && sec.eski !== sec.yeni, 'dokununca sıra: ' + JSON.stringify(sec));
    // pencereler
    await p.locator('#hp3-nasil').click(); dogrula(/Karabiber/.test(await p.locator('#hp3-pen').textContent()), 'nasıl'); await p.locator('#hp3-pen .hp3-tamam').click();
    await p.locator('#hp3-zor').click(); await p.locator('#hp3-pen [data-zor="zor"]').click(); dogrula(/Zor/.test(await p.locator('#hp3-zor').textContent()), 'zorluk'); await p.evaluate(() => _hpIc.zorYaz('normal'));
    await p.locator('#hp3-harita').click(); esit(await p.locator('.hp3-har>div').count(), 12, '12 yaratık'); await p.locator('#hp3-pen .hp3-tamam').click();
    await p.locator('#hp3-menu').click(); await p.locator('#hp3-m-kitap').click(); await p.waitForSelector('#hps-kitap .hps-sayfa'); await p.locator('#hps-kitap-kapat').click();
    // telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1500); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/288-390.png' }); await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(600);
    // sade görünüm ve geri dönüş
    await p.locator('#hp3-menu').click(); await p.locator('#hp3-m-2b').click(); await p.waitForSelector('#hps-svg'); esit(await p.locator('#hp3').count(), 0, 'sade görünüm'); dogrula(await p.locator('#hps-3b-btn').isVisible(), '3B düğmesi'); await p.locator('#hps-3b-btn').click(); await hazir();
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' · ').slice(0, 300));
    log('karabiber · donun · metre + rekor · zorluk oranı · hapşırık töreni · geri al · Geç · dokunarak sıra · kitap · sade görünüm · 390 px');
  } finally {
    await p.evaluate((y) => { const k = _kmAktifKonum || 'varsayilan'; ['dag_hp_2b', 'dag_km_hapsirikzor_' + k, 'dag_km_hapsirik_' + k, 'dag_km_hapsirikyol_' + k].forEach((x) => localStorage.removeItem(x)); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti(); } }, yedek).catch(() => {});
    await ctx.close();
  }
}
