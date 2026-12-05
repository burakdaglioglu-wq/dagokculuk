// 🕵️ Dedektif v507 (2026-12-06). Kullanıcı: "görseller harika ama karakterleri en zordaki gibi çeşitli yap; ok atılınca her şey çok
// hızlı, ekran bir anda yenileniyor; sporculara da görev ver, ok attıktan sonra ekrana geliyorlar".
// Kontroller: her seviye × tür kadro karışık (en az 3 tür); seri yavaş akar (3 ok ≥ 4 sn); seri bitince atana görev kartı;
// yanlış dokunuş "bir daha bak", doğru dokunuş (ELE) şüpheliyi çizer + 👁 Keskin Göz; sıradaki seri görevi kapatır; sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => {
      ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan')));
      window.ddkKilitsizTest = true;
      const h = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) h.push({ g, ad }); }));
      _kmListe = h.slice(0, 12); kmOyunRosterYenile(); kmOyunTemaSec('dedektif');
    });
    await p.waitForFunction(() => !!document.getElementById('ddk-cv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
    // 1) kadro her seviyede karışık
    const tur = await p.evaluate(() => { const r = []; for (const z of ['kolay', 'normal', 'zor', 'karmasik', 'efsane']) for (const t of ['klasik', 'foto', 'sorgu']) { for (let k = 0; k < 4; k++) { let st; try { st = ddkVakaTest(z, t, 'kupa'); } catch (e) { continue; } const n = new Set(st.v.s.map((o) => o.tur)).size; r.push(z + '/' + st.tip + ':' + n); } } return r; });
    const az = tur.filter((x) => +x.split(':')[1] < 3);
    esit(az.length, 0, 'tek düze kadro: ' + az.slice(0, 5).join(' '));
    // 2) Normal klasik: ilk seri yavaş akar, sonunda görev
    await p.evaluate(() => { const st = ddkVakaTest('normal', 'klasik', 'kupa'); st.olaylar = []; localStorage.setItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); ddkGuncelle(); });
    await p.waitForTimeout(600);
    const sure = await p.evaluate(async () => {
      const t0 = performance.now(); _kmOyunAktifIndex = 0; _kmOyunSeriGirisleri = ['9', '10', '8']; _kmOyunSeriKonumlari = []; kmOyunIlerlet();
      await new Promise((r) => setTimeout(r, 300)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); await new Promise((r) => setTimeout(r, 200)); } while (_kmOyunKilit) await new Promise((r) => setTimeout(r, 100)); return (performance.now() - t0) / 1000;
    });
    dogrula(sure >= 4, 'seri çok hızlı bitti: ' + sure.toFixed(1) + ' sn');
    await p.waitForSelector('#ddk-gorev:not([hidden])', { timeout: 25000 });
    const yazi = await p.locator('#ddk-gorev').innerText();
    dogrula(/DEDEKTİF GÖREVİ/.test(yazi) && /ekrana gel/.test(yazi), 'görev kartı: ' + yazi.slice(0, 80));
    const sec = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))), E = ddkEslesTest, acik = st.v.ipucu.slice(0, st.acik), hep = st.v.s.map((_, j) => j); return { ele: /OLAMAYACAK/.test(document.getElementById('ddk-gorev').innerText), uyan: hep.filter((j) => acik.every((c) => E(st.v.s[j], c))), uymayan: hep.filter((j) => !st.x[j] && acik.some((c) => !E(st.v.s[j], c))) }; });
    dogrula(sec.ele && sec.uymayan.length > 0, 'ipucu açıkken ELE görevi: ' + JSON.stringify(sec));
    await p.evaluate((i) => ddkGorevTest(i), sec.uyan[0]); await p.waitForTimeout(300);
    dogrula(/Bir daha bak/.test(await p.locator('#ddk-gorev-n').innerText()), 'yanlışta "bir daha bak"');
    await p.evaluate((i) => ddkGorevTest(i), sec.uymayan[0]); await p.waitForTimeout(400); // tıklama noktası yan yana duranlarda komşuya düşebiliyor
    const sonra = await p.evaluate((i) => { const st = JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))); return { x: st.x[i], rz: JSON.stringify(st.vakaRozet || {}), n: document.getElementById('ddk-gorev-n').innerText }; }, sec.uymayan[0]);
    dogrula(sonra.x === 1 && /keskin/.test(sonra.rz) && /Doğru/.test(sonra.n), 'doğru dokunuş çizer + rozet: ' + JSON.stringify(sonra));
    // 3) sıradaki seri görevi kapatır
    await p.click('#ddk-gorev-gec').catch(() => {});
    await p.evaluate(async () => { _kmOyunAktifIndex = 1; _kmOyunSeriGirisleri = ['2', '3', '1']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); await new Promise((r) => setTimeout(r, 300)); const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); await new Promise((r) => setTimeout(r, 300)); });
    esit(await p.locator('#ddk-gorev').isHidden(), true, 'yeni seri başlayınca görev kapanmalı');
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 30000 });
    await p.screenshot({ path: 'tests/e2e/_cikti/191-dedektif.png' });
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('kadro karışık (' + tur.length + ' vaka) · seri ' + sure.toFixed(1) + ' sn · ELE görevi · bir daha bak · doğru = çizer + Keskin Göz · yeni seri kapatır');
  } finally {
    try { await p.evaluate(() => { ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan'))); }); } catch (e) {}
    await ctx.close();
  }
}
