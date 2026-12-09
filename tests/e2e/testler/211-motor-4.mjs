// v540 (2026-12-09) Motor Gösterisi 4.0 — kullanıcı "motor oyunu çok güzel onu geliştir" → seçtikleri: 🚲 yeni araçlar (garaj),
// 🏙️🌲🦖🎡 yeni mekânlar, 🎓 dublör kariyeri.
// Kontroller: araçlar 🔧 puanla açılır ve seçilir (uzay / BMX / jet-ski sahnede); dört yeni mekânda yeni engeller iyi okta tepki
// verir (patlama sayacı artar); günün ilk serisinde yeni imza hareketi öğrenilir (bant + en iyi okta imza adı), aynı gün ikinci
// seride yeni hareket yok, ertesi gün ikincisi; garajda araç seçimi + kariyer listesi; ayarlarda yeni mekânlar; 390 px; hata yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 720 });
  let yedek = null;
  const EK = 'tests/e2e/_cikti/211-';
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(async () => {
      await dagskEkYukle('dagsk-km-motor.js?v=7');
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); sessionStorage.removeItem('dag_km_mt_kare');
      localStorage.setItem('dag_km_mt_ayar', JSON.stringify({ kolay: true, oy: false, tekrar: false, gorev: false })); // bu test: tekrar/görev kapalı (hızlı)
      _kmListe = t.slice(0, 3); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('motor');
    });
    await p.waitForSelector('#km-oyun-panel-motor .mt-sahne canvas', { timeout: 30000 });
    await p.evaluate(() => { const k = document.querySelector('#mt-kart [data-k="kapat"]'); if (k) k.click(); window.onayIste = (m, f) => f(); });
    const idx = await p.evaluate(() => _kmOyunRosterCache.map((x, j) => (turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]) ? j : -1).filter((j) => j >= 0));
    const anahtar = (j) => p.evaluate((j) => { const s = _kmOyunRosterCache[j]; return s.g + '|' + s.ad; }, j);
    const k0 = await anahtar(idx[0]), k1 = await anahtar(idx[1]), k2 = await anahtar(idx[2]);
    // garaj: üç çocuk üç farklı araç (puanları yeterli)
    await p.evaluate(([k0, k1, k2]) => { const g = {}; g[k0] = { p: 20, arac: 'uzay' }; g[k1] = { p: 5, arac: 'bmx' }; g[k2] = { p: 12, arac: 'jetski' }; localStorage.setItem('dag_km_mtg', JSON.stringify(g)); }, [k0, k1, k2]);
    const arena = (id, engeller) => p.evaluate(([id, engeller]) => { const kn = _kmAktifKonum || 'varsayilan', i = _mtIc.ARENA.findIndex((a) => a.id === id); localStorage.setItem('dag_km_mtk_' + kn, JSON.stringify({ arena: i, acik: 2, cosku: 0, takla: 0 })); _mtIc.engelZorla(engeller); return i; }, [id, engeller]);
    const seri = (oklar, hedef, ekran) => p.evaluate(async ([oklar, hedef]) => {
      _kmOyunAktifIndex = hedef; const s = _kmOyunRosterCache[hedef];
      _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      for (let k = 0, bos = 0; k < 1200 && bos < 4; k++) { await new Promise((r) => setTimeout(r, 100)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); bos = 0; } else if (!_kmOyunKilit) bos++; else bos = 0; }
      return { gar: _mtIc.garaj()[s.g + '|' + s.ad], patlama: _mtIc.durum().G.patlama };
    }, [oklar, hedef]);
    const yakala = (kosul, ad, bekle) => p.waitForFunction(kosul, null, { timeout: 60000, polling: 80 }).then(async () => { await p.waitForTimeout(bekle || 250); await p.screenshot({ path: EK + ad + '.png' }); return true; }).catch(() => false);

    // 1) 🦖 Dinozor Vadisi, uzay motoru: günün ilk serisi → 🎓 YENİ HAREKET (KASIRGA), en iyi okta imza
    await arena('dino', ['dinozor', 'yumurta', 'balon']);
    const bant1 = yakala(() => { const d = _mtIc.durum().G; return d && /YENİ HAREKET/.test(d.bant || ''); }, 'ogrendi', 300);
    const imza1 = yakala(() => { const d = _mtIc.durum().G; return d && /KASIRGA/.test(d.yazi || ''); }, 'dino-uzay', 150);
    const r1 = await seri(['X', '10', '9'], idx[0]);
    dogrula(await bant1, 'yeni hareket bandı görünmedi');
    dogrula(await imza1, 'imza hareketi (KASIRGA) oynamadı');
    esit(r1.gar.kar.n, 1, 'ilk derste bir hareket öğrendi'); esit(r1.gar.kar.gs, 1, 'ders sayısı 1');
    dogrula(r1.patlama >= 3, 'dinozor/yumurta/balon tepki vermedi: ' + r1.patlama);
    // aynı gün ikinci seri: yeni hareket yok
    const r1b = await seri(['8', '8', '7'], idx[0]);
    esit(r1b.gar.kar.n, 1, 'aynı gün ikinci hareket olmamalı');

    // 2) 🏙️ Gökdelen Çatıları, BMX: helikopter + vinç
    await arena('cati', ['heli', 'vinc', 'otobus']);
    const cati = yakala(() => { const d = _mtIc.durum().G; return d && d.ak && /SÜPERMEN|MUM|UÇAN|KASIRGA|TAKLA|BURGU/.test(d.yazi || ''); }, 'cati-bmx', 120);
    const r2 = await seri(['10', '9', '7'], idx[1]);
    dogrula(await cati, 'çatılar ekran görüntüsü');
    dogrula(r2.patlama - r1b.patlama >= 3, 'helikopter/vinç tepki vermedi: ' + r2.patlama);

    // 3) 🌲 Orman, jet-ski (su kanalı): kütük, ayı, nehir
    await arena('orman', ['kutuk', 'ayi', 'nehir']);
    const orm = yakala(() => { const d = _mtIc.durum().G; return d && d.ak && !!d.yazi; }, 'orman-jetski', 200);
    const r3 = await seri(['9', '9', '8'], idx[2]);
    dogrula(await orm, 'orman ekran görüntüsü');
    dogrula(r3.patlama - r2.patlama >= 3, 'kütük/ayı/nehir tepki vermedi: ' + r3.patlama);

    // 4) 🎡 Lunapark + ertesi gün: ikinci imza (KALP İZİ)
    await arena('luna', ['balon', 'palyaco', 'cember']);
    await p.evaluate((k0) => { const g = _mtIc.garaj(); g[k0].kar.gun = '2000-01-01'; localStorage.setItem('dag_km_mtg', JSON.stringify(g)); }, k0);
    const kalp = yakala(() => { const d = _mtIc.durum().G; return d && /KALP/.test(d.yazi || ''); }, 'luna-kalp', 350);
    const r4 = await seri(['10', '8', '6'], idx[0]);
    esit(r4.gar.kar.n, 2, 'ertesi gün ikinci hareket'); esit(r4.gar.kar.gs, 2, 'ders sayısı 2');
    dogrula(await kalp, 'KALP İZİ imzası oynamadı');
    dogrula(r4.patlama - r3.patlama >= 2, 'balon/palyaço tepki vermedi: ' + r4.patlama);

    // 5) araç resimleri boş değil
    const pik = await p.evaluate(() => _mtIc.ARAC.map((a) => { const c = _mtIc.aracResmi(a.id, '#e84a3a', true), d = c.getContext('2d').getImageData(0, 0, 24, 30).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return a.id + ':' + n; }));
    dogrula(pik.every((x) => +x.split(':')[1] > 40), 'araç resmi boş: ' + pik.join(' '));

    // 6) garaj: araç seç + kariyer
    await p.evaluate((j) => { _kmOyunAktifIndex = j; mtGuncelle(); }, idx[0]);
    await p.click('button[data-mt="garaj"]'); await p.waitForSelector('#mt-kart .mt-arac');
    const g = await p.evaluate(() => ({ btn: document.querySelectorAll('#mt-kart .mt-arac button').length, on: (document.querySelector('#mt-kart .mt-arac button.on') || {}).dataset?.arac, kar: document.querySelectorAll('#mt-kart .mt-kar-l span.on').length, unvan: document.querySelector('#mt-kart .mt-kar b').textContent }));
    esit(g.btn, 5, 'beş araç düğmesi'); esit(g.on, 'uzay', 'seçili araç uzay'); esit(g.kar, 2, 'kariyerde iki hareket'); dogrula(/DUBLÖR/.test(g.unvan), 'unvan: ' + g.unvan);
    await p.screenshot({ path: EK + 'garaj.png' });
    await p.click('#mt-kart [data-arac="atv"]'); await p.waitForTimeout(200);
    esit(await p.evaluate((k0) => _mtIc.garaj()[k0].arac, k0), 'atv', 'ATV seçildi');
    await p.click('#mt-kart [data-k="kapat"]');
    // 7) ayarlarda yeni mekânlar
    await p.click('button[data-mt="ayar"]'); await p.waitForSelector('#mt-kart [data-ar]');
    const ar = await p.evaluate(() => [...document.querySelectorAll('#mt-kart [data-ar]')].map((b) => b.textContent).join('|'));
    dogrula(/Gökdelen/.test(ar) && /Orman/.test(ar) && /Dinozor/.test(ar) && /Lunapark/.test(ar), 'ayarlarda yeni mekânlar: ' + ar);
    await p.click('#mt-kart [data-k="kapat"]');
    // 8) telefon
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(800);
    esit(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, '390 px yana taşma yok');
    await p.screenshot({ path: EK + 'telefon.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota|WebGL|THREE|Failed to load resource/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('araçlar (uzay, BMX, jet-ski, ATV seçimi) · 4 yeni mekân + 9 yeni engel tepkisi · kariyer: ilk gün KASIRGA, ertesi gün KALP İZİ · garaj · ayarlar · 390 px');
  } finally {
    try { if (yedek) await p.evaluate((y) => { _mtIc.engelZorla(null); _kmListe = JSON.parse(y); kmOyunListeDegisti && kmOyunListeDegisti(); const kn = _kmAktifKonum || 'varsayilan'; ['dag_km_motor_' + kn, 'dag_km_mtk_' + kn, 'dag_km_mtg', 'dag_km_mt_ayar'].forEach((a) => localStorage.removeItem(a)); sessionStorage.removeItem('dag_km_mt_kare'); }, yedek); } catch (e) { }
    await ctx.close();
  }
}
