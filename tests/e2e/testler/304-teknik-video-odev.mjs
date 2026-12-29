// 🎬 v665 Teknik video ödevi (2026-12-29; kullanıcı: "Evet ekle"). Sunucu: oturumsuz meta kapalı, yanlış kod boş, video yalnız ödev varken;
// antrenör: Teknik Koçluk'ta odak → video kendiliğinden ödev, listeden değiştirme + not; sporcu: listenin ilk satırı → video → soru;
// antrenörde "İzledi · Soruyu bildi". Kayıtlar YoklamaTest'e yazılır ve sonunda işaretle silinir (yalnız yerel).
import { sayfaAc, uygulamaAc, karisikSinifArac, B, api, dogrula, esit, yataydaTasmaYok } from '../yardimci.mjs';

export default async function ({ log }) {
  if (!/localhost|127\.0\.0\.1/.test(B)) { log('yalnız yerelde'); return; }
  const a = (await (await fetch(B + '/api/athletes')).json()).athletes.find((x) => x.ad === 'YoklamaTest'), k = { grup: a.grup, ad: a.ad, kod: String(a.kod || a.dogumYili) }, key = a.grup + '|' + a.ad;
  const yaz = (m, v) => api('/api/meta/' + m, { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(v) }) });
  const iste = (yol, g) => fetch(B + '/api/video-odev' + yol, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(g) });
  const sil = async () => { await yaz('video_odev', { [key]: { t: Date.now(), sil: true } }); await yaz('teknik_odak', Object.assign({}, JSON.parse((await api('/api/meta/teknik_odak')).d.value || '{}'), { [key]: { t: Date.now(), sil: true } })); };
  const acik = [];
  try {
    await sil();
    // sunucu
    for (const m of ['video_odev', 'video_izle']) { esit((await api('/api/meta/' + m, {}, true)).s, 401, m + ' oturumsuz okunmamalı'); esit((await api('/api/meta/' + m, { method: 'PUT', body: '{"value":"{}"}' }, true)).s, 401, m + ' oturumsuz yazılmamalı'); }
    esit((await (await iste('', { ...k, kod: 'yanlis' })).json()).ok, false, 'yanlış kod'); esit((await (await iste('', k)).json()).odev, null, 'ödev yok'); esit((await iste('/video', k)).status, 404, 'ödev yokken video yok');
    // antrenör
    const A = await sayfaAc({ genislik: 1280, yukseklik: 900 }); acik.push(A);
    await uygulamaAc(A.p); await karisikSinifArac(A.p, 'kocluk');
    await A.p.evaluate(([g, ad]) => { if (!_kmListe.some((x) => x.ad === ad)) _kmListe.push({ g, ad }); kmKoclukCiz(); }, [a.grup, a.ad]);
    const kart = A.p.locator('.kc-sp', { hasText: 'YoklamaTest' }); await kart.locator('.tv-koc').waitFor({ timeout: 15000 });
    dogrula(/Verilmedi/.test(await kart.locator('.tv-koc').textContent()), 'başta ödev yok');
    await kart.locator('.kc-odak-bos .kc-btn').click(); await A.p.locator('.kc-secenek', { hasText: 'Kolla çekiyor' }).first().click();
    await A.p.waitForFunction(() => /Çeken dirsek/.test([...document.querySelectorAll('.kc-sp')].find((e) => /YoklamaTest/.test(e.textContent)).querySelector('.tv-koc').textContent)); dogrula(/Henüz izlemedi/.test(await kart.locator('.tv-koc').textContent()), 'odak → video ödevi');
    await kart.locator('.tv-koc button', { hasText: 'Değiştir' }).click(); esit(await A.p.locator('#tv-sec .tv-r').count(), 13, '13 konu');
    await A.p.click('#tv-sec [data-yay="m"]'); dogrula(/Sırtla tetik/.test(await A.p.textContent('#tv-sec')), 'makaralı listesi'); await A.p.click('#tv-sec [data-yay="k"]');
    await A.p.fill('#tv-not', 'Dirseğine <b>dikkat</b>'); await A.p.screenshot({ path: 'tests/e2e/_cikti/tv-sec.png' });
    await A.p.click('#tv-sec [data-on="k05"]'); await A.p.waitForFunction(() => { const v = document.querySelector('#tv-oda video'); return v && v.currentTime > .3; }, null, { timeout: 30000 }); await A.p.click('#tv-oda [data-kapat]');
    await A.p.click('#tv-sec [data-v="k05"]'); await A.p.waitForFunction(() => /Yay omzu aşağıda/.test(document.querySelector('#km-icerik').textContent)); esit(await A.p.locator('.tv-not b').count(), 0, 'not kaçışlı');
    let od = null; for (let d = 0; d < 20 && !(od && od.v === 'k05'); d++) { await A.p.waitForTimeout(300); od = (await (await iste('', k)).json()).odev; } esit(od && od.v, 'k05', 'ödev sunucuda');
    await kart.scrollIntoViewIfNeeded(); await A.p.screenshot({ path: 'tests/e2e/_cikti/tv-koc.png' });
    // sunucu: izlemeden cevap olmaz, eski ödev işaretlenmez
    esit((await iste('/izle', { ...k, t: od.t, dogru: true })).status, 400, 'izlemeden cevap'); esit((await (await iste('/izle', { ...k, t: 1 })).json()).ok, false, 'eski ödev');
    // sporcu
    const Sp = await sayfaAc({ girisli: false, genislik: 390, yukseklik: 844 }); acik.push(Sp); const p = Sp.p;
    await p.goto(B + '/app.html?sg=YoklamaTest&sk=' + encodeURIComponent(k.kod)); await p.waitForFunction(() => loggedInSporcu === 'YoklamaTest', null, { timeout: 40000 }); await p.evaluate(() => { try { kurulumRehberiKapat(); } catch (e) {} sekmeAc('ana'); });
    const is = p.locator('.sy-is[data-is="teknikvideo"]'); await is.waitFor({ timeout: 15000 }); esit(await p.locator('#sy-bugun .sy-is').first().getAttribute('data-is'), 'teknikvideo', 'listenin başında');
    dogrula(/Yay omzu aşağıda/.test(await is.textContent()) && /Dirseğine <b>dikkat/.test(await is.textContent()), 'ad + not'); dogrula(await yataydaTasmaYok(p), 'yatay taşma'); await p.screenshot({ path: 'tests/e2e/_cikti/tv-sporcu-ana.png' });
    await is.click(); await p.waitForFunction(() => { const v = document.querySelector('#tv-oda video'); return v && v.currentTime > 1.5; }, null, { timeout: 40000 }); await p.screenshot({ path: 'tests/e2e/_cikti/tv-oynat.png' });
    // erken kapatmak izlemiş saymaz
    await p.click('#tv-oda [data-kapat]'); esit((await (await iste('', k)).json()).izle, null, 'yarıda kapatınca izlenmiş sayılmaz');
    await is.click(); await p.waitForFunction(() => { const v = document.querySelector('#tv-oda video'); return v && v.currentTime > .2; }, null, { timeout: 40000 }); await p.evaluate(() => { const v = document.querySelector('#tv-oda video'); v.currentTime = v.duration - .4; });
    await p.waitForSelector('#tv-oda .tv-c', { timeout: 15000 }); esit(await p.locator('#tv-oda .tv-c').count(), 3, '3 şık'); await p.screenshot({ path: 'tests/e2e/_cikti/tv-soru.png' });
    await p.locator('#tv-oda .tv-c', { hasText: 'Çekmeden önce' }).click(); dogrula(/Doğru!/.test(await p.textContent('.tv-soru')), 'doğru'); await p.screenshot({ path: 'tests/e2e/_cikti/tv-cevap.png' }); await p.click('#tv-oda [data-tamam]');
    dogrula(await is.evaluate((e) => e.classList.contains('tamam')), 'listede tamam');
    let iz = null; for (let d = 0; d < 20 && !(iz && iz.d); d++) { await p.waitForTimeout(300); iz = (await (await iste('', k)).json()).izle; } dogrula(iz && iz.n === 1 && iz.d === true, 'sunucuda izledi + bildi: ' + JSON.stringify(iz));
    // ödev kalktıysa / başka videoysa video kapalı; antrenör sonucu görür (profil de)
    await A.p.evaluate(() => Promise.all(['video_odev', 'video_izle'].map((x) => kyDepoSenkron(x, () => kyDepoOku(x), false))).then(kmKoclukCiz)); dogrula(/İzledi · .*Soruyu bildi/.test(await kart.locator('.tv-koc').textContent()), 'antrenör sonucu görür: ' + await kart.locator('.tv-koc').textContent());
    await A.p.evaluate((g) => kartModulleri().then(() => tvKocHTML(g, 'YoklamaTest')).then((h) => { if (!/İzledi/.test(h)) throw new Error('profil'); }), a.grup);
    await kart.locator('.tv-koc button', { hasText: 'Kaldır' }).click(); let s = 200; for (let d = 0; d < 20 && s !== 404; d++) { await A.p.waitForTimeout(300); s = (await iste('/video', k)).status; } esit(s, 404, 'ödev kalkınca video kapanır');
    for (const x of acik) esit(x.hatalar.length, 0, 'sayfa hatası: ' + x.hatalar.join(' | '));
    log('🎬 Teknik video ödevi: odak → video, seçim + not, sporcuda izle + soru, yarıda bırakma sayılmaz, antrenör sonucu görür, sunucu kapıları ✓');
  } finally { await sil().catch(() => {}); for (const x of acik) await x.ctx.close(); }
}
