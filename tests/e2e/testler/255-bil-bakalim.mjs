// 🎤 Bil Bakalım! (v607; eski Gizli Kelime, tema kimliği 'gizlikelime'). Kullanıcı: "gizli kelime oyununu da geliştirelim" → A · şov;
// kelimeler: "hepsi kalsın, çocuk kelimeleri eklensin". 1366×768.
// Kontroller: 132 kelime (58 çocuk + 74 okçuluk), başlangıç kartı + set seçimi, iyi ok bir pano / X iki pano / zayıf ok hiç,
// şıklar aynı setten + biri doğru, BİLDİM zili, yanlış şık çizilir, doğru → bütün panolar + alkış/bilgi + sıradaki, set değişimi, geri al, telefon.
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
    const L = await p.evaluate(() => gkListeTest()); esit(L.length, 132, '132 kelime'); esit(L.filter((x) => x.set === 'cocuk').length, 58, '58 çocuk kelimesi');
    let st = await oku(); esit(st.faz, 'basla', 'başlangıç kartı'); dogrula(L[st.ki].set === 'cocuk', 'varsayılan set: çocuk');
    esit(st.secenek.length, 4, '4 şık'); dogrula(st.secenek.includes(st.ki), 'doğru cevap şıklarda'); dogrula(st.secenek.every((i) => L[i].set === 'cocuk'), 'şıklar aynı setten');
    esit(await p.locator('.gk-setsec button').count(), 3, '3 kelime seti');
    await p.screenshot({ path: O + '0-kart.png' });
    await p.click('#gk-bas-btn'); await p.waitForTimeout(400);
    const N = st.acik.length; esit(await p.locator('.gk-pano').count(), N, 'harf kadar pano');
    // 8 → bir pano, 2 ve 1 → hiç
    await seri(0, ['8', '2', '1']); await p.waitForTimeout(500);
    st = await oku(); esit(st.acik.filter(Boolean).length, Math.min(1, N), 'iyi ok bir pano çevirir');
    esit(await p.locator('.gk-pano.acik').count(), Math.min(1, N), 'pano döndü (ekran)');
    // X → iki pano
    await seri(1, ['X', '1', '1']); await p.waitForTimeout(500);
    st = await oku(); esit(st.acik.filter(Boolean).length, Math.min(3, N), 'X iki pano');
    esit(await p.evaluate(() => gkSporcu(_kmOyunRosterCache[1].g, _kmOyunRosterCache[1].ad)), '🔤' + Math.min(2, N - 1), 'ilerleme: çevrilen harf');
    await p.screenshot({ path: O + '1-panolar.png' });
    // zil
    await p.click('#gk-zil'); await p.waitForTimeout(300); dogrula((await p.locator('#gk-sik button.parla').count()) >= 3, 'zil: şıklar parlar');
    // yanlış → çizilir; doğru → bütün panolar, bilgi, sıradaki
    const cevap = await p.evaluate(() => gkCevapTest());
    const yanlis = st.secenek.findIndex((i) => L[i].kelime !== cevap);
    await p.click('#gk-sik [data-s="' + yanlis + '"]'); await p.waitForTimeout(300);
    st = await oku(); esit(st.elenen.length, 1, 'yanlış şık elendi'); esit(st.faz, 'oyun', 'oyun sürer');
    await p.click('#gk-sik [data-s="' + st.secenek.findIndex((i) => L[i].kelime === cevap) + '"]'); await p.waitForTimeout(1500);
    st = await oku(); esit(st.faz, 'bildi', 'doğru → bildi'); esit(st.cozulen, 1, '1 çözüldü');
    esit(await p.locator('.gk-pano.acik').count(), N, 'bütün panolar döndü'); dogrula(await p.isVisible('#gk-dogru'), 'DOĞRU CEVAP');
    dogrula((await p.textContent('#gk-balon')).includes('Biliyor muydunuz'), 'kelimenin bilgisi');
    await p.screenshot({ path: O + '2-bildi.png' });
    await p.click('#gk-dev'); await p.waitForTimeout(400);
    st = await oku(); esit(st.faz, 'oyun', 'sıradaki kelime'); esit(st.no, 2, '2. kelime'); dogrula(L[st.ki].kelime !== cevap, 'aynı kelime gelmez'); esit(st.acik.filter(Boolean).length, 0, 'yeni tabela kapalı');
    // set değişimi: okçuluk
    await p.click('#gk-ayar-btn'); await p.waitForTimeout(200); await p.click('.gk-setsec [data-set="okculuk"]'); await p.waitForTimeout(300);
    st = await oku(); dogrula(L[st.ki].set === 'okculuk' && st.secenek.every((i) => L[i].set === 'okculuk'), 'okçuluk seti');
    await p.click('#gk-kapat'); await p.waitForTimeout(200);
    // geri al
    await seri(2, ['9', '9', '9']); await p.waitForTimeout(300); const a3 = (await oku()).acik.filter(Boolean).length; dogrula(a3 >= 1, 'üç iyi ok');
    await p.evaluate(() => { window.confirm = () => true; kmOyunSonGirisiGeriAl(); }); await p.waitForTimeout(500);
    esit((await oku()).acik.filter(Boolean).length, 0, 'geri al panoları kapatır');
    // seri sırasında görsel
    await p.evaluate(() => { _kmOyunAktifIndex = 3; _kmOyunSeriGirisleri = ['X', '9', '8']; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }); await p.waitForTimeout(700); await p.screenshot({ path: O + '3-seri.png' });
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 15000 });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); await p.screenshot({ path: O + '4-tel.png' });
    dogrula(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '390 px taşma yok');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | '));
    log('Bil Bakalım: 132 kelime, pano çevirme (X iki), zil, yanlış/doğru, bilgi, sıradaki, set, geri al, telefon');
  } finally { await ctx.close(); }
}
