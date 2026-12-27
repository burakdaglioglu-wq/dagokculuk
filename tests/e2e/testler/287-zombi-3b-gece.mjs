// 🧟 Zombi Salgını 3B (2026-12-27, v648; kullanıcı: "zombiyi de yeni nesil ve ilgi çekici olsun").
// Saf kurallar: ışık bombası dolunca kurtarır ve baş zombiyi geri iter; koşucu durdurulmazsa ısırır, şişko ısırmaz; Zor'da baş zombi hızlı.
// 3B: sahne kurulur, çocuk sayısı kadar karakter, ısırılan karakter zombi olur, seri gerçek kayda yazılır, ⏭ Geç bekletmez, geri al,
// kazanınca sıradaki geceye geçilir (kalıcı), kaybedince aynı gece, harita, sade görünüm, 390 px taşmaz.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await ctx.addInitScript(() => { window.__zb3 = 1; });
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    const kur = (no, mod, n) => p.evaluate(([no, mod, n]) => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, n); const k = _kmAktifKonum || 'varsayilan', y = { no, tur: 1 }; localStorage.removeItem('dag_zb_2b'); localStorage.setItem('dag_km_zombimod_' + k, mod); localStorage.setItem('dag_km_zombiyer_' + k, JSON.stringify(y)); if (window.kmKalici) kmKalici.yaz('zombiyer', { [k]: y });
      localStorage.removeItem('dag_km_zombi_' + k); kmOyunListeDegisti(); kmOyunTemaSec('zombi');
    }, [no, mod, n]);
    const hazir = (no) => p.waitForFunction((no) => window._zbIc && _zbIc.D() && document.getElementById('zb-uc') && zbDurum().yer === no && zbDurum().basladi, no, { timeout: 40000 });
    const yaz = (f) => p.evaluate((f) => { const s = zbDurum(); new Function('st', f)(s); localStorage.setItem('dag_km_zombi_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(s)); zbGuncelle(); }, f);
    const seri = (oklar, gec) => p.evaluate(async ([oklar, gec]) => {
      for (let k = 0; k < _kmOyunRosterCache.length; k++) { const s = _kmOyunRosterCache[_kmOyunAktifIndex]; if (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]) break; _kmOyunAktifIndex = (_kmOyunAktifIndex + 1) % _kmOyunRosterCache.length; }
      const s = _kmOyunRosterCache[_kmOyunAktifIndex], sp = turnuvaDB[s.g][s.ad], once = (sp.seriler || []).length, t = Date.now(); sp.devamModu = true; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 250 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 80)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (_kmOyunKilit) { bos = 0; if (gec) { const b = document.getElementById('zb3-gec'); if (b) b.click(); } } else bos++; }
      return { key: s.g + '|' + s.ad, eklendi: (sp.seriler || []).length - once, ms: Date.now() - t, st: JSON.parse(JSON.stringify(zbDurum())), sahne: _zbIc.D() ? _zbIc.D().bilgi() : null };
    }, [oklar, gec]);

    await kur(0, 'normal', 8); await hazir(0); await p.waitForTimeout(1500);
    const saf = await p.evaluate(() => {
      const I = _zbIc, h = Array.from({ length: 16 }, (_, i) => 'g|' + i), sec = (l) => l[0], yeni = (m) => ({ mod: m || 'normal', zombi: { 'g|3': 1, 'g|4': 1, 'g|5': 1 }, zamani: { 'g|3': 2, 'g|4': 1, 'g|5': 3 }, isirik: {}, seri: 5, kral: { d: 12 }, sarj: 0 });
      const n = I.bombaSinir(16, 3), a = yeni(); const r0 = I.bombaAdim(a, n - 1, h, [], 3), r1 = I.bombaAdim(a, 2, h, [], 3);
      const b = yeni(); b.olay = { tip: 'kosucu', can: 2, kalan: 1, sure: 3 }; const k1 = I.olayAdim(b, 1, h, [], sec, 9, 3); const c = yeni(); c.olay = { tip: 'sisko', can: 3, kalan: 1, sure: 3 }; const k2 = I.olayAdim(c, 0, h, [], sec, 9, 3); const d = yeni(); d.olay = { tip: 'sisko', can: 2, kalan: 2, sure: 3 }; const k3 = I.olayAdim(d, 3, h, [], sec, 9, 3);
      const e = yeni(); e.seri = 2; const k4 = I.olayAdim(e, 0, h, [], sec, 2, 3), k5 = I.olayAdim(e, 0, h, [], sec, 9, 3); const z = yeni('zor'), hz = [1, 2, 3, 4, 5].reduce((t) => t + I.kralHiz(z, 3), 0), nz = yeni(), hn = [1, 2, 3, 4, 5].reduce((t) => t + I.kralHiz(nz, 3), 0);
      return { r0, bomba: r1.iyilesen.join(), d: r1.d, sarj: a.sarj, kac: [k1.sonuc, k1.isirilan.length].join(), sis: [k2.sonuc, k2.isirilan.length].join(), pat: [k3.sonuc, k3.iyilesen.join('+')].join(), erken: k4.yeni, yeni: k5.yeni, hz, hn };
    });
    esit(saf.r0, null, 'dolmadan bomba atılmaz'); esit(saf.bomba, 'g|4,g|3', 'bomba en eski iki zombiyi kurtarır'); esit(saf.d, 5, 'baş zombi yolun yarısı geri'); esit(saf.sarj, 1, 'artan ok yanmaz');
    esit(saf.kac, 'kacti,1', 'koşucu geçerse 1 ısırık'); esit(saf.sis, 'kacti,0', 'şişko ısırmaz'); esit(saf.pat, 'yenildi,g|4+g|3', 'şişko patlarsa 2 kişi'); esit(saf.erken, null, 'atacak çocuk kalmadıysa özel zombi gelmez'); esit(saf.yeni, 'kosucu', 'ilk özel zombi koşucu');
    esit([saf.hn, saf.hz].join(), '10,13', 'Zor modda baş zombi hızlı');

    // 3B sahne
    esit(await p.evaluate(() => Object.keys(_zbIc.D()._k).length), 8, 'sekiz karakter'); esit(await p.evaluate(() => document.querySelectorAll('#zb-kalabalik').length), 0, '3B açıkken eski sahne yok');
    await yaz("st.ozelKarar = st.seri; st.zombi = {}; st.zamani = {}; const k = Object.keys(_zbIc.D()._k); st.zombi[k[6]] = 1; st.zamani[k[6]] = 0; st.kral.d = 0;");
    const s1 = await seri(['X', 'X', 'M']); esit(s1.eklendi, 1, 'seri gerçek kayda yazılır'); esit(s1.sahne.zombi.slice().sort().join(), Object.keys(s1.st.zombi).sort().join(), 'sahnedeki zombiler = kayıt');
    dogrula(s1.ms < 9000, 'bir seri uzun sürüyor: ' + s1.ms); await p.screenshot({ path: 'tests/e2e/_cikti/287-seri.png' });
    await yaz('st.ozelKarar = st.seri;'); const s2 = await seri(['1', '2', 'M'], true); dogrula(s2.ms < s1.ms, 'Geç kısaltmıyor: ' + s2.ms + ' / ' + s1.ms); esit(s2.sahne.zombi.slice().sort().join(), Object.keys(s2.st.zombi).sort().join(), 'Geç sonrası sahne = kayıt');
    // geri al
    await p.evaluate(() => { try { kmOyunSonGirisiGeriAl(); } catch (e) {} }); await p.waitForTimeout(600); await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); }); await p.waitForTimeout(900);
    const ga = await p.evaluate(() => ({ seri: zbDurum().seri, z: Object.keys(zbDurum().zombi).sort().join(), s: _zbIc.D().bilgi().zombi.sort().join() })); esit(ga.z, ga.s, 'geri al sonrası sahne = kayıt');
    // harita + kazanma → sıradaki gece
    await p.locator('#zb3-harita').click(); esit(await p.locator('#zb3-pen [data-yer]').count(), 6, 'haritada altı gece'); await p.locator('#zb3-pen .zb3-tamam').click();
    await yaz("st.zombi = {}; st.zombi[Object.keys(_zbIc.D()._k)[7]] = 1; const l = _kmOyunRosterCache; l.forEach((x) => { st.atan[x.g + '|' + x.ad] = 1; });"); await p.evaluate(() => zbFinalZorla());
    await p.waitForSelector('#zb-son', { timeout: 20000 }); dogrula(/Köprü geçildi/.test(await p.locator('#zb-son').innerText()) && /Lunapark/.test(await p.locator('#zb-yeni-son').innerText()), 'kazanınca sıradaki gece Lunapark'); await p.screenshot({ path: 'tests/e2e/_cikti/287-kazandi.png' });
    await p.locator('#zb-yeni-son').click(); await hazir(1); esit(await p.evaluate(() => _zbIc.yerOku().no), 1, 'gece kalıcı');
    // kaybetme → aynı gece
    await p.waitForTimeout(900); await yaz("Object.keys(_zbIc.D()._k).slice(0, 6).forEach((k) => { st.zombi[k] = 1; }); _kmOyunRosterCache.forEach((x) => { st.atan[x.g + '|' + x.ad] = 1; });"); await p.evaluate(() => zbFinalZorla()); await p.waitForSelector('#zb-son', { timeout: 20000 });
    dogrula(/Rövanş.*Lunapark/s.test(await p.locator('#zb-yeni-son').innerText()), 'kaybedince aynı gece'); await p.locator('#zb-yeni-son').click(); await hazir(1);
    // öbür yerler hatasız kurulur
    for (const no of [2, 3, 4, 5]) { await kur(no, no === 4 ? 'dost' : 'zor', 8); await hazir(no); await p.waitForTimeout(700); }
    // telefon + sade görünüm
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1400); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/287-telefon.png' }); await p.setViewportSize({ width: 1366, height: 768 }); await p.waitForTimeout(700);
    await p.locator('#zb3-menu').click(); await p.locator('#zb3-m-2b').click(); await p.waitForSelector('#zb-kalabalik .zb-kisi', { timeout: 10000 }); esit(await p.evaluate(() => !!_zbIc.D()), false, 'sade görünümde 3B kapalı');
    esit(hatalar.join(' | '), '', 'sayfa hatası');
    log('bomba + özel zombi + hız kuralları · 3B seri/geç/geri al · 6 gece, kazan/kaybet · 390 px · sade görünüm');
  } finally {
    try { await p.evaluate((y) => { const k = _kmAktifKonum || 'varsayilan'; ['dag_km_zombi_', 'dag_km_zombimod_', 'dag_km_zombiyer_'].forEach((a) => localStorage.removeItem(a + k)); localStorage.removeItem('dag_zb_2b'); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti(); } }, yedek); } catch (e) { }
    await ctx.close();
  }
}
