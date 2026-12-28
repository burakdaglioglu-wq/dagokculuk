// 🚪 Yarışma tek giriş (v651, 2026-12-28; kullanıcı: "iki farklı seçim var; bazen genel bir seçime atıyor, bazen herkesi gösteriyor, bazen
// bir önceki bitirdiğimi gösteriyor"). Her giriş: süren yarışma varsa o, yoksa ana ekran. Biten / yarım kalan tur şerit olur.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1280, yukseklik: 900 }), O = 'tests/e2e/_cikti/290-';
  let yedek = null;
  const gir = async () => { await p.evaluate(() => kmIzgaraGeriDon()); await p.evaluate(() => kmAracSec('yarisma')); await p.waitForTimeout(350); };
  const nerede = () => p.evaluate(() => { const ic = document.getElementById('km-icerik'), s = ic.querySelector('.yzr-soru'); return ic.querySelector('.yz1') ? 'ANA' : s ? s.textContent : /Sonuçlar/.test((ic.querySelector('.yz-baslik') || {}).textContent || '') ? 'SONUÇ' : yzSuren(yzOku().durum) ? 'TUR' : 'BAŞKA'; });
  const kart = (ad) => ad === 'Minikler' ? p.locator('[data-minik]').click() : ad === 'Doğrudan Eleme' ? p.evaluate(() => yzrElemeSec()) : p.evaluate(() => { yz1Tur('tek'); yz1Ayrinti(); });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma', 'kmYarismaGiris');
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), hat: localStorage.getItem(kmHatAnahtari()), ars: localStorage.getItem('dag_yz_arsiv'), g: localStorage.getItem('dag_yz_tv_gorunum'), liste: JSON.stringify(_kmListe) }));
    const n = await p.evaluate(() => {
      const l = []; for (const g of ['minikler', 'kucukler', 'yildizlar', 'buyukler']) { let i = 0; for (const ad of Object.keys(turnuvaDB[g] || {})) if (i < 3 && !turnuvaDB[g][ad].pasif && !yzGelmediMi(g + '|' + ad)) { l.push({ g, ad }); i++; } }
      yzTakimSuren = () => false; /* yerelde önceki koşudan kalan takım maçı girişi kapmasın */ _kmListe = l; localStorage.removeItem(yzAnahtar()); localStorage.setItem(kmHatAnahtari(), '{}'); _yz.kurulum = null; return l.length;
    });
    dogrula(n >= 6, 'yeterli sporcu yok: ' + n);
    // 1) boşken hangi moddan çıkılırsa çıkılsın giriş hep ana ekran
    for (const m of ['takim', 'siralama', 'secim']) { await p.evaluate((x) => yzModAyarla(x), m); await gir(); esit(await nerede(), 'ANA', 'mod ' + m + ' sonrası giriş'); }
    // 2) kurulumun ortasından çıkıp girince de ana ekran; kart 1. adımı açar
    await kart('Sıralama Turu'); esit(await nerede(), 'Kimler burada?', 'kart → 1. adım'); await p.locator('.yzr-ileri').click(); esit(await nerede(), 'Nasıl atılacak?', '2. adım');
    await gir(); esit(await nerede(), 'ANA', 'yarım kurulumdan sonra'); await kart('Sıralama Turu'); esit(await nerede(), 'Kimler burada?', 'yine 1. adım');
    // 3) liste hep dersin tamamı; seçim düğmelerle
    esit(await p.locator('.yzr-yuz').count(), n, 'ders listesi'); await p.locator('[data-kume="hic"]').click(); esit(await p.locator('.yzr-yuz.yok').count(), n, 'hiçbiri');
    await p.locator('[data-kume="hepsi"]').click(); esit(await p.locator('.yzr-yuz.yok').count(), 0, 'herkes');
    await p.screenshot({ path: O + '1-kimler.png', fullPage: true });
    await p.evaluate(() => { const h = {}; _kmListe.slice(0, 2).forEach((s) => { h[s.g + '|' + s.ad] = 'yarisma'; }); kmHatKaydet(h); });
    await gir(); await kart('Sıralama Turu');
    esit(await p.locator('.yzr-yuz').count(), n, 'karma derste de bütün ders görünür'); esit(await p.locator('.yzr-yuz:not(.yok)').count(), 2, 'yalnız yarışma tarafı seçili');
    await p.screenshot({ path: O + '2-karma.png', fullPage: true });
    await p.locator('.yzr-yuz.yok').first().click(); esit(await p.evaluate(() => yzKurulumTaslak().katilimci.length), 3, 'oyundaki eklendi');
    // 4) başlat → eklenen yarışma tarafına geçer; girişte tur; "🏆 Yarışma" ile ana ekran + tura dön
    await p.evaluate(() => { yzKurulumTaslak().kayit = false; yzBaslat(); }); await p.waitForTimeout(300);
    esit(await p.evaluate(() => yzOku().durum.katilimci.every((k) => kmHatlar()[k] === 'yarisma')), true, 'yarışanlar yarışma tarafında');
    await gir(); esit(await nerede(), 'TUR', 'süren tura girer');
    await p.evaluate(() => yzTurlereDon()); esit(await nerede(), 'ANA', 'bilerek ana ekran'); dogrula(/sürüyor/.test(await p.textContent('#yz-ana-serit')), 'sürüyor şeridi');
    await p.locator('#yz-ana-serit button').click(); esit(await nerede(), 'TUR', 'tura dön');
    // 5) biten tur: bitince sonuç, tekrar girince ana ekran + şerit; kart önceki sonucu AÇMAZ
    await p.evaluate(() => yzBitir(true)); await p.waitForTimeout(200); esit(await nerede(), 'SONUÇ', 'bitince sonuç');
    await gir(); esit(await nerede(), 'ANA', 'biten tur ekranı ele geçirmez'); dogrula(/Son yarışma · bugün/.test(await p.textContent('#yz-ana-serit')), 'son yarışma şeridi');
    await p.screenshot({ path: O + '3-ana.png', fullPage: true });
    await p.locator('#yz-ana-serit button').click(); esit(await nerede(), 'SONUÇ', 'sonuçlara bak'); await p.locator('button', { hasText: 'Yeni yarışma' }).first().click(); esit(await nerede(), 'ANA', 'yeni yarışma → ana ekran');
    await kart('Sıralama Turu'); esit(await nerede(), 'Kimler burada?', 'biten tur varken yeni kurulum');
    await p.evaluate(() => { yzKurulumTaslak().kayit = false; yzBaslat(); yzBitir(true); }); esit(await nerede(), 'SONUÇ', 'ikinci tur da biter');
    await gir(); await kart('Doğrudan Eleme'); await p.waitForTimeout(200); dogrula(!(await p.locator('.yz-tur-sec').isVisible().catch(() => false)), 'elemede tür ikinci kez sorulmaz'); esit(await p.evaluate(() => yzKurulumTaslak().tur), 'eleme', 'eleme');
    // 6) Minikler kartı: dersteki minik + küçükler; sonra Sıralama'da kalıntı yok
    await gir(); await kart('Minikler'); const mk = await p.evaluate(() => ({ t: yzKurulumTaslak().katilimci.length, d: _kmListe.filter((s) => s.g === 'minikler' || s.g === 'kucukler').length }));
    if (mk.d) esit(mk.t, mk.d, 'yalnız dersteki minik + küçükler');
    await p.screenshot({ path: O + '4-minik.png', fullPage: true });
    await gir(); await kart('Minikler'); await kart('Sıralama Turu'); esit(await p.evaluate(() => !!yzKurulumTaslak().minik), false, 'minik ayarı kalmadı'); esit(await p.locator('.yzr-yuz').count(), n, 'yine ders listesi');
    // 7) başka günden yarım kalan tur: şerit
    await p.evaluate(() => { yzKurulumTaslak().kayit = false; yzBaslat(); yzGuncelle((x) => { x.durum.basla = Date.now() - 3 * 864e5; }); });
    await gir(); esit(await nerede(), 'ANA', 'yarım kalan eski tur'); dogrula(/Yarım kalan yarışma · 3 gün önce/.test(await p.textContent('#yz-ana-serit')), 'yarım kalan şeridi');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(200); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 taşma'); await p.screenshot({ path: O + '5-tel-ana.png' });
    await kart('Sıralama Turu'); await p.waitForTimeout(200); dogrula(/Yarım kalan/.test(await p.textContent('#onay-mesaj')), 'eski tura sessizce gitmez, sorar'); await p.locator('#onay-modal button', { hasText: /Vazgeç|İptal/ }).first().click();
    await p.locator('#yz-ana-serit button', { hasText: 'Bitir' }).click(); await p.locator('#onay-evet-btn').click(); await p.waitForTimeout(300); dogrula(/Son yarışma/.test(await p.textContent('#yz-ana-serit')), 'bitirince son yarışma');
    await kart('Sıralama Turu'); await p.waitForTimeout(200); await p.screenshot({ path: O + '6-tel-kimler.png' }); dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 taşma (kimler)');
    // 8) "Yarışmayı kur" (Kim ne yapacak) aynı yere gelir
    await p.evaluate(() => { kmIzgaraGeriDon(); }); await p.evaluate(() => dagskEkYukle('dagsk-km-sade.js').then(() => ksEkranAc('yarisma'))); await p.waitForTimeout(400);
    esit(await nerede(), 'ANA', 'tek kurulum yeri'); esit(await p.locator('#ks-ekran').count(), 0, 'eski ekran açılmaz');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    log('🚪 giriş hep aynı: süren tur ya da ana ekran; biten/yarım kalan şerit; liste hep ders; tek kurulum ✓');
  } finally {
    if (yedek) await p.evaluate((y) => { const w = (a, v) => { if (v == null) localStorage.removeItem(a); else localStorage.setItem(a, v); }; w(yzAnahtar(), y.yz); w(kmHatAnahtari(), y.hat); w('dag_yz_arsiv', y.ars); w('dag_yz_tv_gorunum', y.g); _kmListe = JSON.parse(y.liste); _yz.kurulum = null; }, yedek).catch(() => {});
    await ctx.close();
  }
}
