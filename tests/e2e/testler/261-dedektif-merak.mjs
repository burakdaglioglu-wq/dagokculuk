// 🕵️ Dedektif Okçular yenilendi (v621, 2026-12-23): gizli delil treni 1 seri geciktirir (bir kez) · yanlış suçlamada masum sırrını söyler ·
// suçlama ışığı + yakınlaşma, sonra kamera geri döner · vaka sonunda Tilki'nin mektubu 1 satır, düğme görünür · 10 yeni zemin hatasız · kare hızı.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/261-';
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
    const ANAH = await p.evaluate(() => 'dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'));
    const oku = () => p.evaluate((a) => JSON.parse(localStorage.getItem(a)), ANAH), g = () => p.evaluate(() => ddkGizliTest());
    const vaka = async (v) => { await p.evaluate(([a, v]) => { const st = ddkVakaTest('normal', 'klasik', v); st.olaylar = []; st.saat = 2; localStorage.setItem(a, JSON.stringify(st)); ddkGuncelle(); }, [ANAH, v]); await p.waitForTimeout(500); };
    const bas = (x, y) => p.evaluate(([x, y]) => document.getElementById('ddk-cv').dispatchEvent(new PointerEvent('pointerdown', { clientX: x, clientY: y, bubbles: true })), [x, y]);
    for (const v of ['altinok', 'pasta', 'papagan', 'kupa', 'tac', 'dondurma', 'roket', 'madalya', 'elmas', 'anahtar']) await vaka(v);
    // gizli delil
    const s0 = (await oku()).saat; let G = await g(); esit(G.bul, 0, 'delil gizli'); await bas(G.x, G.y); await p.waitForTimeout(700); await p.screenshot({ path: O + '1-delil.png' });
    G = await g(); esit(G.bul, 1, 'delil bulundu'); dogrula(G.an, 'delil büyüteçte'); esit((await oku()).saat, s0 - 1, 'tren 1 seri gecikti'); await p.waitForTimeout(3400); await bas(G.x, G.y); await p.waitForTimeout(200); esit((await oku()).saat, s0 - 1, 'ikinci dokunuş saymaz');
    // suçlama: ışık + yakınlaşma, masumun sırrı
    const sucla = async (i) => { await p.click('#ddk-sucla-btn'); const o = await p.evaluate((i) => ddkSupheliNokta(i), i); await p.mouse.click(o.x, o.y); await p.waitForSelector('#ddk-evet', { timeout: 5000 }); await p.click('#ddk-evet'); };
    let st = await oku(); await sucla((st.v.h + 1) % st.n); await p.waitForTimeout(700); dogrula((await g()).spot, 'spot ışığı'); await p.screenshot({ path: O + '2-spot.png' }); await p.waitForFunction(() => /^🤫/.test(ddkGizliTest().balon || ''), null, { timeout: 5000 }); await p.screenshot({ path: O + '3-sir.png' });
    await p.waitForTimeout(1500); G = await g(); dogrula(!G.spot && G.zoom < 1.1, 'ışık söndü, kamera döndü ' + G.zoom); st = await oku(); esit(st.faz, 'oyun', 'soruşturma sürer');
    // kare hızı
    const fps = await p.evaluate(() => new Promise((r) => { let n = 0; const t = performance.now(); (function f() { n++; performance.now() - t < 2000 ? requestAnimationFrame(f) : r(Math.round(n / 2)); })(); }));
    // vaka sonu: mektup + düğme
    await p.evaluate(() => { ddkFinalTest('kapi'); _kmOyunAktifIndex = 0; _kmOyunSeriGirisleri = ['10', '10', '9']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); });
    await p.waitForFunction(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); return !!document.querySelector('.ddk-mektup'); }, null, { timeout: 15000, polling: 200 }); await p.waitForTimeout(2200);
    const M = await p.evaluate(() => { const k = document.querySelector('.ddk-kart').getBoundingClientRect(), d = document.getElementById('ddk-dev').getBoundingClientRect(), e = document.querySelector('.ddk-mektup').getBoundingClientRect(); return { satir: document.querySelectorAll('.ddk-mektup p:not(.yok)').length, icte: d.bottom <= k.bottom + 1, ustuste: !(d.top >= e.bottom - 4 || d.right <= e.left || d.left >= e.right) }; });
    esit(M.satir, 1, 'mektubun ilk satırı'); dogrula(M.icte && !M.ustuste, 'düğme mektubu örtmüyor ' + JSON.stringify(M)); await p.screenshot({ path: O + '4-mektup.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('gizli delil, sır, ışık, mektup · ' + fps + ' kare/sn');
  } finally {
    try { await p.evaluate((y) => { ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a, i) => { const k = a + (_kmAktifKonum || 'varsayilan'); if (y && y[i] != null) localStorage.setItem(k, y[i]); else localStorage.removeItem(k); }); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
