// 🔊 v657 (kullanıcı: "bütün oyunlarda kontrol mekanizmalarını geliştirelim, öncelikle motivasyon ses seviyesinden tut açma kapamayı elle
// ayarlayabileyim"): her oyunun üst çubuğunda 🔊 Ses; motivasyon / anlatıcı / efekt ayrı düzey + aç-kapa, sıklık; kapalı kanal sırayı tutmaz; iPad yolu.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
const CIK = 'tests/e2e/_cikti/297-';
export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 }); let yedek = null;
  const ayar = () => p.evaluate(() => dagSes.ayar()), bas = (s) => p.locator('#dsp-perde ' + s).click();
  try {
    await uygulamaAc(p); await p.evaluate(() => { localStorage.removeItem('dag_ses_ayar'); localStorage.removeItem('dag_km_oyun_sessiz'); dagSes.varsayilan(); });
    await karisikSinifArac(p, 'oyunlar'); yedek = await p.evaluate(() => JSON.stringify(_kmListe));
    await p.evaluate(() => { localStorage.setItem('dag_km_kural_dojo', bugunISO()); const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); })); _kmListe = t.slice(0, 2); kmOyunListeDegisti(); kmOyunTemaSec('dojo'); });
    await p.waitForSelector('#km-oyun-ses-dug', { timeout: 20000 }); await p.waitForTimeout(800);
    await p.locator('#km-oyun-ses-dug').click(); await p.waitForSelector('#dsp-kutu'); await p.screenshot({ path: CIK + 'panel.png' });
    // düzey: klavye ile de; motivasyon anlatıcıdan ayrı
    await p.locator('#kmses-motiv').fill('40'); esit((await ayar()).motiv, 0.4, 'motivasyon %40'); esit((await ayar()).konusma, 1, 'anlatıcı değişmedi');
    const v = await p.evaluate(async () => { const a = new Audio('/ses/an/genel-0-0.mp3?v=9'); a.muted = true; a.play().catch(() => {}); await new Promise((r) => setTimeout(r, 200)); const v1 = a.volume; dagSes.ayarla('motiv', 0.2); const v2 = a.volume; a.pause(); return { v1, v2 }; });
    dogrula(Math.abs(v.v1 - 0.28) < 0.02 && Math.abs(v.v2 - 0.14) < 0.02, 'çalan ses kaydırıcıyı izler: ' + JSON.stringify(v));
    // sıklık
    await bas('[data-sik=az]'); esit(await p.evaluate(() => [dagSes.motivSirasi(false), dagSes.motivSirasi(true)].join()), 'false,true', 'yalnız özel an');
    await bas('[data-sik=ara]'); const ar = await p.evaluate(() => [0, 0, 0, 0].map(() => dagSes.motivSirasi(false)).filter(Boolean).length); esit(ar, 2, 'arada bir: 4 seride 2');
    // kapat
    await bas('#dsp-motiv'); esit((await ayar()).motivAc, false, 'motivasyon kapandı'); esit(await p.evaluate(() => dagSes.motivSirasi(true)), false, 'kapalıyken özel an da yok'); esit(await p.locator('#dsp-perde [data-sik]:visible').count(), 0, 'kapalı kanalın ayarı gizli');
    const s = await p.evaluate(async () => { const a = new Audio('/ses/an/genel-0-0.mp3?v=9'), b = new Audio('/ses/kural/kup.mp3?v=1'); b.muted = true; a.play().catch(() => {}); b.play().catch(() => {}); await new Promise((r) => setTimeout(r, 300)); const x = { a: a.volume, b: !b.paused, sira: dagSes.durum().sira }; a.pause(); b.pause(); return x; });
    esit(JSON.stringify(s), '{"a":0,"b":true,"sira":0}', 'kapalı motivasyon anlatıcıyı bekletmez');
    // hepsi + kalıcılık
    await bas('#dsp-hepsi'); esit(await p.evaluate(() => dagSes.durum().efekt + dagSes.durum().konusma), 0, 'hepsi sustu'); esit((await p.locator('#km-oyun-ses-dug i').first().textContent()).trim(), '🔇', 'düğmede susturuldu işareti'); await bas('#dsp-hepsi');
    esit(await p.evaluate(() => JSON.parse(localStorage.getItem('dag_ses_ayar')).motivAc), false, 'kaydedildi');
    await bas('.kmses-sifir'); esit((await ayar()).motivAc, true, 'varsayılana dönüş'); await p.keyboard.press('Escape'); esit(await p.locator('#dsp-perde').count(), 0, 'Escape kapatır');
    // tam ekranda da görünür
    await p.locator('.km-oyun-tam-btn', { hasText: 'Tam Ekran' }).first().click(); await p.waitForTimeout(900); await p.evaluate(() => dagSes.panelAc()); const g = await p.evaluate(() => { const r = document.getElementById('dsp-kutu').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 80); return !!(e && e.closest('#dsp-kutu')); }); dogrula(g, 'tam ekranda panel üstte'); await p.screenshot({ path: CIK + 'tam.png' }); await p.evaluate(() => { dagSes.panelKapat(); if (document.fullscreenElement) document.exitFullscreen(); });
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600); await p.evaluate(() => dagSes.panelAc()); await p.waitForTimeout(200); await p.screenshot({ path: CIK + 'tel.png' });
    const t = await p.evaluate(() => { const k = document.getElementById('dsp-kutu'); return { tas: k.scrollWidth > k.clientWidth + 1, kucuk: [...k.querySelectorAll('button')].filter((b) => b.offsetHeight && b.offsetHeight < 44).length }; }); esit(JSON.stringify(t), '{"tas":false,"kucuk":0}', '390 px'); await p.evaluate(() => dagSes.panelKapat());
    // iPad: <audio>.volume salt okunur → kazanç düğümünden
    await p.evaluate(() => localStorage.setItem('dag_sahte_ios_ses', '1')); await p.reload(); await p.waitForFunction(() => window.dagSes); await p.mouse.click(5, 5); await p.waitForTimeout(400);
    const i = await p.evaluate(async () => { const a = new Audio('/ses/an/genel-0-0.mp3?v=9'); dagSes.ayarla('genel', 1); dagSes.ayarla('motiv', 0.3); a.play().catch(() => {}); await new Promise((r) => setTimeout(r, 400)); const x = { ios: dagSes.iosYolu().volYok, g: a.__dagG && +a.__dagG.gain.value.toFixed(2), vol: a.volume }; dagSes.ayarla('motivAc', false); x.kapali = a.__dagG && a.__dagG.gain.value; a.pause(); return x; });
    esit(JSON.stringify(i), '{"ios":true,"g":0.3,"vol":1,"kapali":0}', 'iPad yolu');
    const gercek = hatalar.filter((h) => !/exceeded the quota|Failed to load resource|play\(\)|NotAllowedError|AbortError/.test(h)); esit(gercek.length, 0, 'sayfa hatası: ' + gercek.join(' | ')); log('düzey, sıklık, aç-kapa, tam ekran, telefon, iPad yolu');
  } finally { await p.evaluate((y) => { ['dag_sahte_ios_ses', 'dag_ses_ayar', 'dag_km_oyun_sessiz'].forEach((k) => localStorage.removeItem(k)); if (y) try { _kmListe = JSON.parse(y); } catch (e) {} }, yedek).catch(() => {}); await ctx.close(); }
}
