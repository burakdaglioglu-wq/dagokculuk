// 🎤 Bil Bakalım! (v607; eski Gizli Kelime, tema kimliği 'gizlikelime'). Kullanıcı: "gizli kelime oyununu da geliştirelim" → A · şov;
// kelimeler: "hepsi kalsın, çocuk kelimeleri eklensin". 1366×768.
// v646: "çok kolay, Poyraz hemen biliyor" → 4 zorluk, varsayılan Zor; ipucu ve şıklar harf açıldıkça gelir, yanlış tahmin harf kapatır.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  const O = 'tests/e2e/_cikti/255-';
  try {
    await uygulamaAc(p);
    await karisikSinifArac(p, 'oyunlar');
    await p.evaluate(() => {
      const k = _kmAktifKonum || 'varsayilan'; ['dag_km_gizlikelime_', 'dag_km_gk_ayar_'].forEach((a) => localStorage.removeItem(a + k));
      const hepsi = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) hepsi.push({ g, ad }); }));
      _kmListe = hepsi.slice(0, 12); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; });
      kmOyunTemaSec('gizlikelime');
    });
    const oku = () => p.evaluate(() => JSON.parse(localStorage.getItem('dag_km_gizlikelime_' + (_kmAktifKonum || 'varsayilan')) || 'null'));
    const seri = (i, oklar) => p.evaluate(async ([i, oklar]) => { _kmOyunAktifIndex = i % _kmOyunRosterCache.length; _kmOyunSeriGirisleri = oklar.slice(); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); for (let k = 0; k < 100 && _kmOyunKilit; k++) await new Promise((r) => setTimeout(r, 100)); }, [i, oklar]);
    await p.waitForFunction(() => !!document.getElementById('gk-sahne') && !document.getElementById('gk-perde').hidden, null, { timeout: 30000 });
    const L = await p.evaluate(() => gkListeTest()); esit(L.length, 172, '172 kelime'); esit(L.filter((x) => x.set === 'cocuk').length, 58, '58 çocuk kelimesi'); esit(L.filter((x) => x.set === 'zor').length, 40, '40 zor kelime');
    dogrula(L.filter((x) => x.set === 'zor').every((x) => !x.ipucu.toLocaleUpperCase('tr').includes(x.kelime.slice(0, 5))), 'zor ipucu cevabı söylemez');
    const cevapAl = () => p.evaluate(() => gkCevapTest());
    // zorluk seçimi: v646 varsayılan Zor (kullanıcı: "çok kolay, Poyraz hemen biliyor")
    let st = await oku(); esit(st.faz, 'basla', 'başlangıç kartı'); esit(await p.locator('[data-zor]').count(), 4, '4 zorluk'); dogrula(/Zor/.test(await p.textContent('[data-zor].on')), 'varsayılan Zor'); esit(await p.locator('[data-set]').count(), 4, '4 kelime seti');
    await p.screenshot({ path: O + '0-kart.png' });
    await p.click('#gk-bas-btn'); await p.waitForTimeout(400);
    let N = (await oku()).acik.length, cevap = await cevapAl(); dogrula(N >= 5, 'Zor: en az 5 harf'); esit(await p.locator('.gk-pano').count(), N, 'harf kadar pano');
    // ok atılmadan: ipucu yok, şık yok, zil kapalı
    dogrula(await p.locator('.gk-ipucu.kilit').count() === 1 && await p.locator('#gk-sik [data-s]').count() === 0 && await p.isDisabled('#gk-zil'), 'başta her şey kilitli');
    dogrula(!(await p.textContent('#gk-sahne')).includes(cevap), 'cevap ekranda yok'); await p.screenshot({ path: O + '1-kilitli.png' });
    // 8 → bir harf, 7 ve 2 → hiç; X de bir harf (Zor); baş harf sona kalır
    await seri(0, ['8', '7', '2']); st = await oku(); esit(st.acik.filter(Boolean).length, 1, 'Zor eşiği 8');
    await seri(1, ['X', '1', '1']); st = await oku(); esit(st.acik.filter(Boolean).length, 2, 'Zor: X bir harf'); dogrula(!st.acik[0], 'baş harf kapalı');
    esit(await p.evaluate(() => gkSporcu(_kmOyunRosterCache[1].g, _kmOyunRosterCache[1].ad)), '🔤1', 'ilerleme');
    // tahmin kilidi açılana kadar harf
    const sikG = Math.ceil(N * .45); let k = 2; while (k < sikG) { await seri(2, ['9', '1', '1']); k++; }
    dogrula(await p.isEnabled('#gk-zil'), 'tahmin açıldı'); esit(await p.locator('#gk-sik [data-s]').count(), 0, 'şıklar zile kadar gizli'); await p.screenshot({ path: O + '2-zil.png' });
    await p.click('#gk-zil'); await p.waitForTimeout(300); st = await oku(); esit(st.secenek.length, 4, '4 şık'); dogrula(st.secenek.includes(cevap), 'doğru cevap şıklarda'); dogrula(st.secenek.filter((w) => [...w].length === N).length >= 3, 'şıklar aynı uzunlukta: ' + st.secenek.join()); await p.screenshot({ path: O + '3-siklar.png' });
    // yanlış → bir harf kapanır, şıklar gider
    const once = st.acik.filter(Boolean).length; await p.click('#gk-sik [data-s="' + st.secenek.findIndex((w) => w !== cevap) + '"]'); await p.waitForTimeout(300);
    st = await oku(); esit(st.acik.filter(Boolean).length, once - 1, 'yanlışta bir harf kapandı'); esit(st.secenek.length, 0, 'şıklar kapandı'); esit(st.faz, 'oyun', 'oyun sürer');
    // ipucu açılır
    while (st.acik.filter(Boolean).length < Math.ceil(N * .6)) { await seri(3, ['9', '1', '1']); st = await oku(); } dogrula(await p.locator('.gk-ipucu.kilit').count() === 0, 'ipucu açıldı');
    await p.click('#gk-zil'); await p.waitForTimeout(200); st = await oku(); await p.click('#gk-sik [data-s="' + st.secenek.indexOf(cevap) + '"]'); await p.waitForTimeout(1500);
    st = await oku(); esit(st.faz, 'bildi', 'doğru → bildi'); esit(st.cozulen, 1, '1 çözüldü'); esit(await p.locator('.gk-pano.acik').count(), N, 'bütün panolar döndü'); dogrula(await p.isVisible('#gk-dogru'), 'DOĞRU CEVAP');
    dogrula((await p.textContent('#gk-balon')).includes('Biliyor muydunuz'), 'kelimenin bilgisi'); await p.screenshot({ path: O + '4-bildi.png' });
    await p.click('#gk-dev'); await p.waitForTimeout(400); st = await oku(); esit(st.faz, 'oyun', 'sıradaki kelime'); esit(st.no, 2, '2. kelime'); dogrula((await cevapAl()) !== cevap, 'aynı kelime gelmez'); esit(st.acik.filter(Boolean).length, 0, 'yeni tabela kapalı');
    // bütün seviyeler: kelime uzunluğu, ne açık
    for (const [z, enAz, ip, sik] of [['kolay', 1, true, 4], ['normal', 4, false, 0], ['usta', 6, false, 0], ['zor', 5, false, 0]]) {
      await p.click('#gk-ayar-btn'); await p.waitForTimeout(150); await p.click('.gk-setsec [data-zor="' + z + '"]'); await p.waitForTimeout(150); await p.click('#gk-kapat'); await p.waitForTimeout(250);
      st = await oku(); dogrula(st.acik.length >= enAz, z + ' uzunluk'); esit(await p.locator('.gk-ipucu.kilit').count() === 0, ip, z + ' ipucu'); esit(await p.locator('#gk-sik [data-s]').count(), sik, z + ' şık');
      if (z === 'usta') { const bas = await p.textContent('#gk-bas'); dogrula(!/Hayvan|Uzay|Spor|Taşıt|Doğa|Yiyecek/.test(bas), 'Usta: konu gizli'); await seri(4, ['9', '9', '9']); await seri(5, ['9', '9', '9']); await p.click('#gk-zil'); await p.waitForTimeout(200); const a = (await oku()), c2 = await cevapAl(); await p.click('#gk-sik [data-s="' + a.secenek.findIndex((w) => w !== c2) + '"]'); await p.waitForTimeout(200); esit((await oku()).acik.filter(Boolean).length, a.acik.filter(Boolean).length - 2, 'Usta: iki harf kapanır'); }
    }
    // setler
    for (const x of ['okculuk', 'zor']) { await p.click('#gk-ayar-btn'); await p.waitForTimeout(150); await p.click('.gk-setsec [data-set="' + x + '"]'); await p.waitForTimeout(200); await p.click('#gk-kapat'); await p.waitForTimeout(150); const c = await cevapAl(); esit(L.find((y) => y.kelime === c).set, x, x + ' seti'); }
    // geri al
    await seri(2, ['9', '9', '9']); await p.waitForTimeout(300); esit((await oku()).acik.filter(Boolean).length, 3, 'üç iyi ok');
    await p.evaluate(() => { window.confirm = () => true; kmOyunSonGirisiGeriAl(); }); await p.waitForTimeout(500); esit((await oku()).acik.filter(Boolean).length, 0, 'geri al panoları kapatır');
    // skor kutusu açıkken "şimdi atıyor" kartı altında kalmaz
    await p.evaluate(() => { if (!_kmOyunDokAcikMi) kmOyunDokAcikKapatDegistir(); }); await p.waitForTimeout(700); dogrula(await p.evaluate(() => document.getElementById('gk-kim').hidden), 'kart skor kutusunun altında kalmaz');
    // seri sırasında görsel
    await p.evaluate(() => { _kmOyunAktifIndex = 3; _kmOyunSeriGirisleri = ['X', '9', '8']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }); await p.waitForTimeout(700); await p.screenshot({ path: O + '5-seri.png' });
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 15000 });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); await p.screenshot({ path: O + '6-tel.png' });
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma yok');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('172 kelime · 4 zorluk (varsayılan Zor: ipucu/şık kilitli, zil, yanlışta harf kapanır) · 4 set · bilgi · geri al · telefon');
  } finally { await ctx.close(); }
}
