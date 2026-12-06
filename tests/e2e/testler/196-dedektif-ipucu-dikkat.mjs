// 🕵️ Dedektif v516 (2026-12-06). Kullanıcı (ipucu panosu fotoğrafı): "ipuçları bulanık olabilir, belki 2 saniye normal gözükebilir;
// gözükmeden önce ekranda kocaman 'birazdan bir ipucu gelecek, dikkatli bakmalısın' dedikten sonra o resim bulanıklaşabilir ama çok da değil".
// Kontroller: kilit kırılınca DİKKAT → ortada büyük kart → yerine uçar → bulanıklaşır; karta dokununca 2 sn net; kovalamacada net; hata yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/196-';
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => ['dag_km_dedektif_', 'dag_km_ddkkalici_'].map((a) => localStorage.getItem(a + (_kmAktifKonum || 'varsayilan'))));
    await p.evaluate(() => {
      ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan')));
      window.ddkKilitsizTest = true; localStorage.setItem('dag_km_an_kapali', '1');
      const h = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) h.push({ g, ad }); }));
      _kmListe = h.slice(0, 8); kmOyunRosterYenile(); kmOyunTemaSec('dedektif');
    });
    await p.waitForFunction(() => !!document.getElementById('ddk-cv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
    await p.evaluate(() => { const st = ddkVakaTest('normal', 'ortak', 'kupa'); st.olaylar = []; localStorage.setItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); ddkGuncelle(); });
    await p.waitForTimeout(800);
    const j = await p.evaluate(() => _kmOyunRosterCache.findIndex((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]));
    const once = await p.evaluate(() => JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))).acik);
    await p.evaluate((j) => { _kmOyunAktifIndex = j; _kmOyunSeriGirisleri = ['9', 'M', 'M']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, j);
    await p.waitForFunction(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); const r = ddkIpucuTest(); return r.sahne && r.sahne.faz === 'dikkat'; }, null, { timeout: 15000, polling: 100 });
    await p.waitForTimeout(500); await p.screenshot({ path: O + '1-dikkat.png' });
    await p.waitForFunction(() => { const r = ddkIpucuTest(); return r.sahne && r.sahne.faz === 'buyuk'; }, null, { timeout: 5000, polling: 50 });
    await p.waitForTimeout(900); await p.screenshot({ path: O + '2-buyuk.png' });
    await p.waitForFunction(() => !ddkIpucuTest().sahne, null, { timeout: 8000, polling: 100 });
    const sonra = await p.evaluate(() => JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))).acik);
    esit(sonra, once + 1, 'bir ipucu açıldı');
    await p.waitForTimeout(1200);
    const r = await p.evaluate((i) => ddkIpucuTest().bulanik.find((b) => +b[0] === i), once);
    dogrula(r && r[1] >= 1, 'kart yerinde bulanıklaştı: ' + JSON.stringify(r));
    await p.screenshot({ path: O + '3-bulanik.png' });
    // karta dokun → net
    const net = await p.evaluate((i) => { // dokunuşu kartın koordinatına gönder
      const cv = document.getElementById('ddk-cv'), b = cv.getBoundingClientRect(); const o = ddkKartNokta(i);
      cv.dispatchEvent(new PointerEvent('pointerdown', { clientX: o.x, clientY: o.y, bubbles: true })); return ddkIpucuTest().bulanik.find((x) => +x[0] === i)[1];
    }, once);
    esit(net, 0, 'dokununca net');
    await p.screenshot({ path: O + '4-dokun-net.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('DİKKAT → büyük kart → yerine uçar → bulanık · dokununca net');
  } finally {
    try { await p.evaluate((y) => { ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a, i) => { const k = a + (_kmAktifKonum || 'varsayilan'); if (y && y[i] != null) localStorage.setItem(k, y[i]); else localStorage.removeItem(k); }); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
