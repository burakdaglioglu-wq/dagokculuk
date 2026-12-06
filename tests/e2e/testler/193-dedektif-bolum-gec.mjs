// 🕵️ Dedektif v513 (2026-12-06). Kullanıcı (dersteyken, Kovalamaca ekranının fotoğrafı): "Bu oyunda bu bölümü geç yapabileyim olur mu".
// Kontroller: kovalamaca / kapı finalinde "⏭ Bölümü geç" görünür (normal oyunda gizli); ilk dokunuş "Emin misin?" sorar, ikinci
// dokunuş hırsızı yakalanmış sayar (vaka çözülür, parça +1); sayfa hatası yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => ['dag_km_dedektif_', 'dag_km_ddkkalici_'].map((a) => localStorage.getItem(a + (_kmAktifKonum || 'varsayilan'))));
    await p.evaluate(() => {
      ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan')));
      window.ddkKilitsizTest = true;
      const h = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) h.push({ g, ad }); }));
      _kmListe = h.slice(0, 8); kmOyunRosterYenile(); kmOyunTemaSec('dedektif');
    });
    await p.waitForFunction(() => !!document.getElementById('ddk-cv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
    // normal oyunda gizli
    await p.evaluate(() => { const st = ddkVakaTest('kolay', 'klasik', 'kupa'); st.olaylar = []; localStorage.setItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); ddkGuncelle(); });
    await p.waitForTimeout(400);
    esit(await p.locator('#ddk-kov-gec').isVisible(), false, 'normal oyunda "Bölümü geç" görünmemeli');
    for (const kov of [{ tip: 'cati', L: 7, d: 0, h: 2, her: 2, sayac: 0, muzlu: false }, { mod: 'kapi', N: 5, k: 0, kalan: 4, sure: 4 }]) {
      const once = await p.evaluate((kov) => { const st = ddkVakaTest('kolay', 'klasik', 'kupa', { faz: 'kovala', kov: kov, sonuc: null }); st.olaylar = []; localStorage.setItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); ddkGuncelle(); const k = JSON.parse(localStorage.getItem('dag_km_ddkkalici_' + (_kmAktifKonum || 'varsayilan')) || '{}'); return { parca: k.parca || 0, vaka: st.vaka }; }, kov);
      await p.waitForTimeout(500);
      dogrula(await p.locator('#ddk-kov-gec').isVisible(), (kov.mod || 'kos') + ': "Bölümü geç" görünmeli');
      await p.screenshot({ path: 'tests/e2e/_cikti/193-' + (kov.mod || 'kos') + '.png' });
      await p.click('#ddk-kov-gec');
      const ilk = await p.evaluate(() => ({ faz: JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))).faz, yazi: document.getElementById('ddk-kov-gec').textContent }));
      esit(ilk.faz, 'kovala', 'ilk dokunuş geçmemeli (emin misin)'); dogrula(/Emin/.test(ilk.yazi), 'emin misin yazısı: ' + ilk.yazi);
      await p.click('#ddk-kov-gec');
      await p.waitForFunction(() => JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))).faz === 'cozuldu', null, { timeout: 15000 });
      const son = await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))), k = JSON.parse(localStorage.getItem('dag_km_ddkkalici_' + (_kmAktifKonum || 'varsayilan')) || '{}'); return { parca: k.parca || 0, vaka: st.vaka, kazandi: st.parcaKazandi }; });
      dogrula(son.kazandi && son.parca === Math.min(5, once.parca + 1) && son.vaka === once.vaka + 1, (kov.mod || 'kos') + ': yakalanmış sayılmalı ' + JSON.stringify({ once, son }));
    }
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('kovalamaca + kapı finali: ⏭ Bölümü geç görünür (oyunda gizli) · 1. dokunuş emin misin · 2. dokunuş yakalandı, parça +1');
  } finally {
    try { await p.evaluate((y) => { ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a, i) => { const k = a + (_kmAktifKonum || 'varsayilan'); if (y && y[i] != null) localStorage.setItem(k, y[i]); else localStorage.removeItem(k); }); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
