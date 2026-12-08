// Karışık Sınıf › Oyunlar › 🏯 Bekçinin Gözü 2.0 (2026-12-05, v506). Taslak https://claude.ai/artifact/5oubbMnUXdeJoPZybDsKsa,
// kullanıcı dört sekmenin hepsini seçti: 1 anlaşılır (ŞİMDİ satırı, tehlikeye kamera, yolda yazı, nasıl oynanır turu),
// 2 ninjanı seç (sporcu başına kalıcı, seçmeyene hep aynı), 3 bakış anı (uyku çubuğu → kıpırdanma → poz kartı / dev göz),
// 4 her kale başka gece (parşömen → sıradaki gece). Kural aynı.
// Kontroller: parşömen geceyi ilerletir; ninja varsayılanı kararlı + seçim kaydedilir ve sahnedeki takım yenilenir; ŞİMDİ
// satırı atanın adını gösterir; koç baktırınca poz kartı (2B) açılır ve sonra heykel sorusu gelir; 3B'de (E2E_3B=1)
// uyku çubuğu, tur kartı, dev göz; 1280 ve 390 px'te yana taşma yok, sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  const O = 'tests/e2e/_cikti/190-';
  let yedek = null, njYedek = null;
  const uc = !!process.env.E2E_3B;
  try {
    if (uc) await ctx.addInitScript(() => { window.__h3Zorla3B = true; });
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    njYedek = await p.evaluate(() => localStorage.getItem('dag_km_ninja_' + (_kmAktifKonum || 'varsayilan')));
    // saf: parşömen geceyi ilerletir
    const saf = await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-macera3d.js?v=7'); const I = _m3Ic;
      const bk = I.yeniOyun('bekcigozu'); I.kur(bk, 9); const g0 = bk.gece;
      bk.konum = I.YOL_L - 1; bk.ozel = {}; I.bkOk(bk, 'iyi', 7);
      return { g0, g1: bk.gece, kale: bk.kale, gecerli: g0 >= 0 && g0 < 4 };
    });
    dogrula(saf.gecerli && saf.g1 === (saf.g0 + 1) % 4 && saf.kale === 2, 'parşömen sıradaki geceye geçmeli: ' + JSON.stringify(saf));

    await p.evaluate(() => {
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 9); const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_m3_bekcigozu_' + kn); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('bekcigozu');
    });
    await p.waitForSelector('#m3-hud #m3-serit .m3-k', { timeout: 30000 }); await p.waitForTimeout(uc ? 2500 : 800);
    // ŞİMDİ satırı
    const simdi = await p.evaluate(() => { const i = _kmOyunRosterCache.findIndex((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]); _kmOyunAktifIndex = i; m3Guncelle('bekcigozu'); return { y: document.getElementById('m3-simdi-y').innerText, ad: kmOyunIlkAd(_kmOyunRosterCache[i].ad) }; });
    dogrula(simdi.y.includes(simdi.ad) && /atıyor/.test(simdi.y), 'ŞİMDİ satırı atanı göstermeli: ' + simdi.y);
    if (uc) {
      const tur = await p.evaluate(() => document.getElementById('m3-tur').classList.contains('acik'));
      dogrula(tur, 'ilk açılışta nasıl oynanır turu başlamalı');
      await p.screenshot({ path: O + 'tur.png' });
      await p.click('#m3-tur button[data-m3="tur-gec"]'); await p.waitForTimeout(300);
      esit(await p.evaluate(() => document.getElementById('m3-tur').classList.contains('acik')), false, 'tur geçilebilmeli');
      dogrula(await p.locator('#m3-uyku').isVisible(), 'uyku çubuğu görünmeli');
    }
    // ninja seçici
    await p.click('#m3-ninja'); await p.waitForSelector('#m3-nsec .m3-nsec-sp button');
    const n1 = await p.evaluate(() => document.querySelectorAll('#m3-nsec-sp button').length);
    esit(n1, 9, 'seçicide her sporcu');
    await p.click('#m3-nsec-sp button[data-nj="sp:1"]');
    await p.click('#m3-nsec button[data-nj="kusak:7"]'); await p.click('#m3-nsec button[data-nj="bas:kask"]'); await p.click('#m3-nsec button[data-nj="silah:yay"]'); await p.click('#m3-nsec button[data-nj="amblem:🐉"]');
    if (uc) await p.waitForTimeout(600);
    await p.screenshot({ path: O + 'ninja-sec.png' });
    const kayit = await p.evaluate(() => { const m = JSON.parse(localStorage.getItem('dag_km_ninja_' + (_kmAktifKonum || 'varsayilan')) || '{}'); const l = _kmOyunRosterCache.filter((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]); return m[l[1].g + '|' + l[1].ad]; });
    esit(JSON.stringify(kayit), JSON.stringify({ kusak: 7, bas: 'kask', silah: 'yay', amblem: '🐉' }), 'ninja seçimi kaydedilmeli');
    await p.click('#m3-nsec button[data-nj="kapat"]');
    esit(await p.locator('#m3-nsec').count(), 0, 'seçici kapanmalı');
    // koç baktırır → (2B: poz kartı) → heykel sorusu
    await p.evaluate(() => m3BekciBak()); await p.waitForTimeout(1500);
    const bakis = await p.evaluate(() => ({ poz: document.getElementById('m3-poz').classList.contains('acik'), goz: document.getElementById('m3-goz').classList.contains('acik'), y: document.getElementById('m3-simdi-y').innerText }));
    dogrula(bakis.poz || uc, 'poz kartı açılmalı: ' + JSON.stringify(bakis));
    dogrula(/HEYKEL/.test(bakis.y), 'ŞİMDİ satırı heykel demeli: ' + bakis.y);
    await p.screenshot({ path: O + 'bakis1.png' });
    await p.waitForSelector('#m3-kararlar button[data-m3="heykel-ok"]', { timeout: 12000 });
    await p.click('#m3-kararlar button[data-m3="heykel-ok"]');
    if (uc) {
      // ikinci bakış dev göz
      await p.evaluate(() => m3BekciBak()); await p.waitForTimeout(2600);
      dogrula(await p.evaluate(() => document.getElementById('m3-goz').classList.contains('acik')), 'ikinci bakış dev göz olmalı');
      await p.screenshot({ path: O + 'bakis2-goz.png' });
      await p.waitForSelector('#m3-kararlar button[data-m3="heykel-kipir"]', { timeout: 12000 });
      await p.click('#m3-kararlar button[data-m3="heykel-kipir"]');
      // parşömen: sıradaki gece
      const g = await p.evaluate(async () => {
        const st = m3Durum('bekcigozu'), g0 = st.gece; st.konum = _m3Ic.YOL_L - 1; st.ozel = {}; localStorage.setItem('dag_km_m3_bekcigozu_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st));
        m3GeriYukle('bekcigozu', JSON.parse(JSON.stringify(st)));
        const i = _kmOyunRosterCache.findIndex((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]); _kmOyunAktifIndex = i;
        _kmOyunSeriGirisleri = ['X', '10', '9']; _kmOyunSeriKonumlari = []; kmOyunIlerlet();
        for (let k = 0, bos = 0; k < 250 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
        return { g0, g1: m3Durum('bekcigozu').gece, p: m3Durum('bekcigozu').parsomen };
      });
      dogrula(g.p >= 1 && g.g1 === (g.g0 + 1) % 4, 'parşömen sonrası yeni gece: ' + JSON.stringify(g));
      await p.waitForTimeout(1500);
      await p.screenshot({ path: O + 'yeni-gece.png' });
    }
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '1280 yana taşma');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(1000);
    await p.click('#m3-ninja'); await p.waitForSelector('#m3-nsec'); await p.waitForTimeout(400);
    await p.screenshot({ path: O + 'telefon-ninja.png' });
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px yana taşıyor');
    await p.click('#m3-nsec button[data-nj="kapat"]');
    await p.screenshot({ path: O + 'telefon.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('gece sırası · ŞİMDİ · ninja seçimi kalıcı · bakış → heykel sorusu' + (uc ? ' · tur · uyku çubuğu · dev göz · yeni gece (3B)' : ' (2B)') + ' · 390 px');
  } finally {
    try {
      await p.evaluate(([y, nj]) => { const kn = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_m3_bekcigozu_' + kn); if (nj == null) localStorage.removeItem('dag_km_ninja_' + kn); else localStorage.setItem('dag_km_ninja_' + kn, nj); if (y) { _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); } }, [yedek, njYedek]);
    } catch (e) {}
    await ctx.close();
  }
}
