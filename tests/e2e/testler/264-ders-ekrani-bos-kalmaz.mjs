// v626 (2026-12-23, kullanıcı: "özel ders… ekranda bir şey gözükmüyor"): ders ekranı boş kalmaz + tam ekranda ortak pencereler silinmez.
import { sayfaAc, uygulamaAc, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let yedek = null;
  const KAT = ['toast', 'onay-modal', 'seri-tamamlandi-modal', 'islem-yukleniyor-overlay', 'buyuk-hata'], var_ = () => p.evaluate((l) => l.filter((i) => !document.getElementById(i)).join(), KAT);
  try {
    await uygulamaAc(p); yedek = await p.evaluate(() => localStorage.getItem('dag_ozel_ders'));
    await p.evaluate(() => { window.kyDepoSenkron = () => Promise.resolve(); localStorage.setItem('dag_ozel_ders', '{}'); egitmenOzelDersAc(); ozdOgrenciEkle('minikler', 'TEST DERS'); ozaBolum('program'); ozpKur(); });
    // 1) ortak pencereler: tam ekranda çizim yenilenince ve kapanınca duruyor
    await p.locator('.ozp-basla').click(); await p.waitForFunction(() => document.fullscreenElement && document.fullscreenElement.id === 'ozp-akis'); await p.waitForTimeout(300); esit(await var_(), '', 'tam ekranda');
    await p.click('text=Yorgunum'); await p.click('text=Başlayalım'); await p.waitForTimeout(200); esit(await var_(), '', 'çizim yenilenince pencereler silindi');
    await p.evaluate(() => { document.getElementById('ozp-akis').innerHTML = '<div id="ozp-ic"></div>'; ozpCiz(); }); await p.waitForTimeout(100); esit(await var_(), '', 'kökün içi silinse de geri konur'); await p.evaluate(() => showToast('deneme'));
    await p.click('#ozp-akis >> text=✕ Kapat'); await p.waitForTimeout(500); esit(await var_(), '', 'kapanınca pencereler silindi'); esit(await p.evaluate(() => document.getElementById('onay-modal').parentNode.tagName), 'BODY', 'body\'ye döndü'); await p.evaluate(() => showToast('deneme'));
    // 2) bozuk yarım kayıt → kendiliğinden baştan kurulur
    await p.evaluate(() => { const an = ozpAnahtar(_ozdSecili), a = JSON.parse(localStorage.getItem(an)); a.ad = [{ t: 'ana', bol: 'Ana bölüm', z: 'yok' }, { t: 'bitti' }]; a.i = 0; localStorage.setItem(an, JSON.stringify(a)); }); await p.locator('.ozp-basla').click(); await p.waitForTimeout(400);
    dogrula(/Bugün nasılsın/.test(await p.locator('#ozp-akis').innerText()), 'bozuk kayıtta ders baştan kurulmadı: ' + (await p.locator('#ozp-akis').innerText())); await p.click('text=Başlayalım'); dogrula(await p.locator('#ozp-fig').isVisible(), 'onarımdan sonra ders sürüyor');
    // 3) çizim hep hata verirse boş değil, açıklama var
    await p.evaluate(() => { window.__e = ozpAna; ozpAna = () => { throw new Error('deneme hatası'); }; ozpBastan(); }); const y = await p.locator('#ozp-akis').innerText(); dogrula(/açılamadı/.test(y) && /deneme hatası/.test(y) && /yenile/i.test(y), 'açıklama yok: ' + y); await p.screenshot({ path: 'tests/e2e/_cikti/264-hata.png' });
    await p.evaluate(() => { ozpAna = window.__e; }); await p.click('text=Dersi baştan kur'); dogrula(/Bugün nasılsın/.test(await p.locator('#ozp-akis').innerText()), 'düğme dersi kurar'); await p.click('#ozp-akis >> text=✕ Kapat');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | ')); log('pencereler kalıcı · bozuk kayıt onarılır · hata ekranı');
  } finally { try { await p.evaluate((y) => { if (y != null) localStorage.setItem('dag_ozel_ders', y); else localStorage.removeItem('dag_ozel_ders'); localStorage.removeItem('dag_ozp_akis_minikler|TEST DERS'); }, yedek); } catch (e) {} await ctx.close(); }
}
