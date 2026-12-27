// ⚡ Toplu skor girişi (v644). Kullanıcı (Dedektif, kalabalık sınıf): "skorları girerken çok zaman geçiyor".
// Kontroller: dock'ta düğme; klavye + dokunma ile giriş, dolunca sıradaki çocuk; yanlış ok silinir; eksik ok varken gönderilmez; atmayan
// çocuk atlanır; gönderince skorların HEPSİ hemen ve YALNIZ BİR KEZ yazılır; oyunda sırayla oynar; bütün ipuçları açılınca durup sorar;
// bitince dock, pad ve zaman (setTimeout hızı) normale döner; 390 px'te taşma yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  let sureler = [];
  for (const [w, h] of [[1366, 768], [390, 844]]) {
    const { ctx, p, hatalar } = await sayfaAc({ genislik: w, yukseklik: h });
    try {
      await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
      const N = await p.evaluate(() => {
        ['dag_km_dedektif_', 'dag_km_ddkkalici_', 'dag_km_toplu_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan'))); localStorage.removeItem('dag_km_toplu_hiz');
        const l = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) l.push({ g, ad }); }));
        _kmListe = l.slice(0, 12); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; }); kmOyunTemaSec('dedektif'); return _kmOyunRosterCache.length;
      });
      await p.waitForFunction(() => !!document.getElementById('ddk-cv'), null, { timeout: 30000 }); await p.waitForTimeout(800);
      await p.evaluate(() => { const st = ddkVakaTest('normal', 'klasik', 'kupa'); st.olaylar = []; st.maxSaat = 40; localStorage.setItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'), JSON.stringify(st)); ddkGuncelle(); });
      await p.evaluate(() => { _kmOyunAktifIndex = 0; if (!_kmOyunDokAcikMi) kmOyunDokAcikKapatDegistir(); });
      const say = () => p.evaluate(() => _kmOyunRosterCache.map((s) => (turnuvaDB[s.g][s.ad].seriler || []).length));
      const once = await say();
      dogrula(await p.isVisible('#km-oyun-toplu-btn'), 'dock\'ta toplu düğmesi'); if (w > 700) await p.screenshot({ path: 'tests/e2e/_cikti/284-dok.png' });
      await p.evaluate(() => document.getElementById('km-oyun-toplu-btn').click()); await p.waitForSelector('#kt .kt-s'); esit(await p.locator('#kt .kt-s').count(), N, 'bütün çocuklar listede');
      // klavye: 0 = 10, X, M; üç ok dolunca sıradaki
      await p.keyboard.type('0x'); await p.keyboard.press('Backspace'); await p.keyboard.type('95'); esit(await p.evaluate(() => ktDurum().G.l[0][1].join()), '10,9,5', 'klavye + silme'); esit(await p.evaluate(() => ktDurum().G.a), 1, 'sıradaki çocuk');
      await p.click('#kt [data-v="8"]'); dogrula(await p.isDisabled('#kt .kt-gonder'), 'eksik ok varken gönderilmez'); await p.click('#kt [data-v="M"]'); await p.click('#kt [data-v="X"]');
      await p.click('#kt [data-kt="atla"]'); // 3. çocuk atmadı
      for (let i = 3; i < N; i++) await p.keyboard.type(i % 3 ? '123' : '998');
      await p.screenshot({ path: `tests/e2e/_cikti/284-giris-${w}.png` }); dogrula(await yataydaTasmaYok(p), 'yatay taşma'); dogrula(await p.evaluate(() => { const g = document.querySelector('#kt .kt-gonder').getBoundingClientRect(); return g.bottom <= innerHeight && g.right <= innerWidth; }), 'gönder ekranda');
      // kapat-aç: girilenler durur
      await p.click('#kt [data-kt="kapat"]'); await p.evaluate(() => ktAc()); esit(await p.evaluate(() => ktDurum().G.l.filter((x) => x[1].length === 3).length), N - 1, 'taslak kalır');
      const t0 = Date.now(); await p.keyboard.press('Enter'); await p.waitForTimeout(150);
      const s1 = await say(); s1.forEach((n, i) => esit(n - once[i], i === 2 ? 0 : 1, i + '. çocuk hemen kayıtlı'));
      await p.waitForSelector('#kt-serit'); await p.waitForTimeout(2500); await p.screenshot({ path: `tests/e2e/_cikti/284-oyna-${w}.png` });
      // karar anında durur, Devam ile sürer
      let karar = 0; for (let k = 0; k < 900 && await p.evaluate(() => !!ktDurum().O); k++) { if (await p.evaluate(() => { const O = ktDurum().O; if (O && O.karar) { document.querySelector('#kt-serit [data-s="dur"]').click(); return true; } return false; })) karar++; await p.waitForTimeout(100); }
      sureler.push(((Date.now() - t0) / 1000).toFixed(0));
      dogrula(!(await p.evaluate(() => ktDurum().O)), 'oynatma bitmeli'); dogrula(karar <= 3, 'aynı karar tekrar tekrar sorulmasın: ' + karar);
      esit(JSON.stringify(await say()), JSON.stringify(s1), 'ikinci kez yazılmadı');
      esit(await p.evaluate(() => { const st = JSON.parse(localStorage.getItem('dag_km_dedektif_' + (_kmAktifKonum || 'varsayilan'))); return st.toplamOk; }), (N - 1) * 3, 'bütün oklar oyuna işlendi');
      dogrula(!(await p.locator('#kt-serit').count()) && await p.isVisible('#km-oyun-pad'), 'dock geri geldi');
      const ms = await p.evaluate(async () => { const a = Date.now(); await new Promise((r) => setTimeout(r, 600)); return Date.now() - a; }); dogrula(ms >= 550, 'zaman normale döndü: ' + ms);
      esit(await p.evaluate(() => _kmOyunKilit), false, 'kilit açık');
      esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
      // test serilerini geri al
      await p.evaluate((once) => { _kmOyunRosterCache.forEach((s, i) => { const sp = turnuvaDB[s.g][s.ad]; sp.seriler.splice(once[i]).forEach((x) => { try { fetch('/api/series/' + encodeURIComponent(x.seriId), { method: 'DELETE', headers: { 'X-Dagsk-Oturum': localStorage.getItem('dag_oturum') } }); } catch (e) {} }); }); }, once); await p.waitForTimeout(500);
    } finally { await ctx.close(); }
  }
  log('⚡ Toplu giriş: klavye/dokunma, taslak, eksik/atmadı, hemen ve bir kez kayıt, sırayla hızlı oynatma (11 seri ' + sureler.join(' / ') + ' sn), karar durağı, normale dönüş ✓');
}
