// Oyun seçim kartlarının resimlerini çeker (örnek isimler, yazmalar engelli): DAGSK_TEST_TOKEN=… node tests/e2e/_oyun-kart-resim.mjs saha kup …  → tests/e2e/_cikti/kart-<tema>.png
import { sayfaAc, uygulamaAc, karisikSinifArac, tarayiciKapat } from './yardimci.mjs';
const AD = ['Ada', 'Can', 'Defne', 'Kerem', 'Ela', 'Mert'];
const { ctx, p } = await sayfaAc({ genislik: 1500, yukseklik: 860 });
await ctx.route('**/api/**', (r) => (r.request().method() === 'GET' ? r.continue() : r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' })));
await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
for (const t of process.argv.slice(2)) {
  try {
    await p.evaluate(([t, AD]) => {
      const ornek = Object.values(turnuvaDB.minikler || {})[0] || Object.values(turnuvaDB.buyukler)[0];
      AD.forEach((a) => { turnuvaDB.minikler[a] = Object.assign(JSON.parse(JSON.stringify(ornek)), { seriler: [], pasif: false }); });
      if (t === 'saha') localStorage.setItem('dag_km_sh_ayar', JSON.stringify({ yer: 'cim', m: 18, hiz: 45, tur: 2 }));
      _kmListe = AD.map((ad) => ({ g: 'minikler', ad })); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec(t);
    }, [t, AD]);
    await p.waitForTimeout(9000);
    await p.addStyleTag({ content: '.km-oyun-dok,.km-oyun-topbar,#km-dinlenme-btn,[id*="dinlen"],.toast,[id*="toast"],.sh-hiz,.sh-dug,.kb-hiz,.kb-dug,.kb-simdi,.sh-simdi{display:none!important}' });
    await p.waitForTimeout(1200);
    if (t === 'saha') { await p.evaluate(() => { _shIc.hizSec(1); shSeri(_kmOyunRosterCache[2], 2, ['9', 'X', '8'], () => {}); }); await p.waitForTimeout(950); }
    if (t === 'resimavi') { await p.locator('#km-oyun-panel-resimavi button', { hasText: 'Başla' }).first().click(); await p.waitForTimeout(1500); await p.evaluate(() => { _kmOyunAktifIndex = 0; _kmOyunSeriGirisleri = ['X', '9', '10', '9', '8', '10']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }); for (let k = 0; k < 12; k++) { await p.waitForTimeout(1000); await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') onayOnayla(); }); } }
    await p.locator('#km-oyun-panel-' + t).screenshot({ path: `tests/e2e/_cikti/kart-${t}.png` }); console.log('ok', t);
  } catch (e) { console.log('HATA', t, e.message.slice(0, 300)); }
}
await ctx.close(); await tarayiciKapat();
