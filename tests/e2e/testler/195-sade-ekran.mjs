// 🧹 Sade ekran v515 (2026-12-06). Kullanıcı: "ekranda bazen her atış sonrası çok yazılar çıkmaya başlıyor bütün oyunlarda…
// bazen çok sıkıcı oluyor". Varsayılan AÇIK: koçluk ipucu toast'ı, HARİKA SERİ, sürpriz hayvan, yolculuk +3, canavarda uçan puan
// çıkmaz; oyun açıkken 2,5 sn içinde ikinci bilgi yazısı çıkmaz (hata hep çıkar). Oyun Ayarları düğmesiyle kapatılınca eskisi gibi.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  let yedek = null;
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    yedek = await p.evaluate(() => localStorage.getItem('dag_km_sade_ekran'));
    await p.evaluate(() => {
      localStorage.removeItem('dag_km_sade_ekran'); localStorage.setItem('dag_km_an_kapali', '1');
      const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
      _kmListe = t.slice(0, 10); kmOyunListeDegisti && kmOyunListeDegisti(); kmOyunTemaSec('zirve');
      window.__y = []; const e = window.showToast; window.showToast = function (m, tip) { window.__y.push('toast:' + m); return e.apply(this, arguments); };
      new MutationObserver((ml) => ml.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && /km-oyun-surpriz|km-oyun-uculen-puan|yk-puf/.test(n.className || '')) window.__y.push('dom:' + n.className); }))).observe(document.body, { childList: true, subtree: true });
    });
    await p.waitForTimeout(5000);
    dogrula(await p.evaluate(() => kmOyunSadeEkran()), 'sade ekran varsayılan açık');
    const seri = async (oklar) => {
      await p.evaluate(() => { window.__y = []; });
      const j = await p.evaluate(() => _kmOyunRosterCache.findIndex((x) => turnuvaDB[x.g] && turnuvaDB[x.g][x.ad]));
      await p.evaluate(([j, o]) => { _kmOyunAktifIndex = j; _kmOyunSeriGirisleri = o.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, [j, oklar]);
      for (let w = 0, bos = 0; w < 120 && bos < 25; w++) { await p.waitForTimeout(100); const k = await p.evaluate(() => { const m = document.getElementById('onay-modal'); if (m && getComputedStyle(m).display !== 'none') { onayOnayla(); return 1; } return _kmOyunKilit ? 1 : 0; }); bos = k ? 0 : bos + 1; }
      return p.evaluate(() => window.__y.slice());
    };
    let y = await seri(['5', 'M', '3']);
    esit(y.filter((x) => /nefes|ritmi|fark büyük/.test(x)).length, 0, 'sade: koçluk ipucu yok ' + y.join(' | '));
    esit(y.filter((x) => /surpriz|yk-puf/.test(x)).length, 0, 'sade: süs yazısı yok ' + y.join(' | '));
    dogrula(y.some((x) => /uculen-puan/.test(x)), 'zirvede uçan puan kalır');
    // art arda iki bilgi yazısı → ikincisi çıkmaz; hata çıkar (önce önceki yazıların 2,5 sn'si geçsin)
    await p.waitForTimeout(2700);
    const t = await p.evaluate(() => { showToast('bir', 'success'); const a = document.getElementById('toast').innerText; showToast('iki', 'success'); const b = document.getElementById('toast').innerText; showToast('hata!', 'error'); return [a, b, document.getElementById('toast').innerText]; });
    esit(t.join(','), 'bir,bir,hata!', 'art arda yazı seyreltme');
    // ayardan kapat → eskisi gibi
    await p.waitForTimeout(2700);
    await p.evaluate(() => kmOyunAyarAc('gelismis')); await p.waitForTimeout(400);
    const dugme = p.locator('#km-oyun-ayar-modal button', { hasText: 'Sade ekran açık' });
    dogrula(await dugme.count() === 1, 'ayarda Sade ekran düğmesi');
    await p.screenshot({ path: 'tests/e2e/_cikti/195-ayar.png' });
    await dugme.click(); await p.waitForTimeout(300);
    esit(await p.evaluate(() => kmOyunSadeEkran()), false, 'kapatıldı');
    dogrula(await p.locator('#km-oyun-ayar-modal button', { hasText: 'Bütün yazılar açık' }).count() === 1, 'düğme yazısı değişti');
    await p.evaluate(() => kmOyunAyarKapat()); await p.waitForTimeout(2700);
    y = await seri(['5', 'M', '3']);
    dogrula(y.some((x) => /nefes/.test(x)), 'kapalıyken koçluk ipucu çıkar: ' + y.join(' | '));
    const gercek = hatalar.filter((h) => !/exceeded the quota/.test(h));
    esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('sade ekran varsayılan açık · ipucu/süs yok, uçan puan var · art arda yazı seyrelir, hata hep · ayardan kapatınca eski hâli');
  } finally {
    try { await p.evaluate((y) => { if (y == null) localStorage.removeItem('dag_km_sade_ekran'); else localStorage.setItem('dag_km_sade_ekran', y); }, yedek); } catch (e) {}
    await ctx.close();
  }
}
