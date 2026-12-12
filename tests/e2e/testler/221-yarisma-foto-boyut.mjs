// v550 (kullanıcı: "sporcuların fotoğrafları büyük görünebilir, onu da ben ayarlayayım, hepsinde ama bütün temalarda"):
// ⋯ menüsünde 📷 Fotoğraf boyutu (Normal/Büyük/Çok büyük/Dev) → tablo, skor girişi, TV'deki yüzler büyür; yeniden yüklemede kalır.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 900 });
  await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz');
  const yd = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), fb: localStorage.getItem('dag_yz_foto_boyut') }));
  try {
    await p.evaluate(() => {
      localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzModAyarla('siralama');
      const l = []; for (const g of Object.keys(turnuvaDB)) for (const ad of Object.keys(turnuvaDB[g] || {})) if (!turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) l.push(g + '|' + ad);
      const t = yzKurulumTaslak(); t.katilimci = l.slice(0, 4); t.kayit = false; yzBaslat();
    });
    await p.waitForTimeout(500);
    const olc = () => p.evaluate(() => { const e = document.querySelector('.yz-tablo .yz-yuz'); return e ? Math.round(e.getBoundingClientRect().width) : 0; });
    const w0 = await olc(); dogrula(w0 > 0, 'tabloda yüz yok');
    // menü kartı → pencere → "Çok büyük"
    await p.evaluate(() => yzMenu()); await p.waitForSelector('#yz-mn');
    await p.locator('#yz-mn .yz-mn-k', { hasText: 'Fotoğraf boyutu' }).click();
    await p.waitForSelector('#onay-modal .yz-fb', { state: 'visible' });
    await p.locator('#onay-modal .yz-cip', { hasText: /^Çok büyük$/ }).click();
    await p.waitForTimeout(300);
    esit(await p.evaluate(() => document.documentElement.classList.contains('yz-foto-2')), true, 'sınıf uygulanmadı');
    dogrula(/Çok büyük/.test(await p.locator('#onay-modal .yz-cip.aktif').textContent()), 'pencerede seçili görünmüyor');
    await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; });
    const w2 = await olc(); dogrula(w2 >= w0 * 1.6, `tablodaki yüz büyümedi: ${w0} → ${w2}`);
    // skor giriş penceresi
    const gw = await p.evaluate(() => { yzGirisAc(yzEnc(yzOku().durum.katilimci[0]), 0); const e = document.querySelector('.yz-giris-bas .yz-sp-hedef, .yz-giris-bas .yz-yuz'); const r = e ? e.getBoundingClientRect().width : 0; yzGirisKapat(); return r; });
    dogrula(gw > 0, 'giriş penceresinde yüz/rozet yok');
    // TV
    const tv = await p.evaluate(async () => { yzTvAc(); await new Promise((r) => setTimeout(r, 700)); const e = document.querySelector('#yz-tv .yz-yuz'); const z = e ? getComputedStyle(e).zoom : null; try { yzTvKapat(); } catch (x) {} return z; });
    esit(String(tv), '1.8', 'TV yüzü büyümedi');
    // yeniden yükleme → ayar kalır
    await p.reload(); await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'yzCiz');
    esit(await p.evaluate(() => document.documentElement.classList.contains('yz-foto-2')), true, 'yeniden yüklemede ayar kalmadı');
    log(`yüz ${w0}px → ${w2}px (Çok büyük), giriş + TV + yeniden yükleme ✓`);
    if (process.env.E2E_EKRAN || true) await p.screenshot({ path: 'tests/e2e/_cikti/221-foto-buyuk.png' });
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
  } finally {
    await p.evaluate((y) => { if (y.yz) localStorage.setItem(yzAnahtar(), y.yz); else localStorage.removeItem(yzAnahtar()); if (y.fb == null) localStorage.removeItem('dag_yz_foto_boyut'); else localStorage.setItem('dag_yz_foto_boyut', y.fb); try { yzFotoBoyutUygula(); } catch (e) {} }, yd).catch(() => {});
  }
}
