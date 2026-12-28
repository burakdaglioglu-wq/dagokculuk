// 🕵️ Dedektif v660 (2026-12-29). Kullanıcı: gereksizler kalksın; güvenlik kamerası önce uyarsın ve hızlı geçsin; daha çok karakter ve olay;
// sınıf başaramazsa "kimdi acaba" → 10 şınav → hırsız açıklanır.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1366, yukseklik: 768 });
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'oyunlar');
    const K = await p.evaluate(() => {
      const k = _kmAktifKonum || 'varsayilan'; ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + k)); localStorage.removeItem('dag_km_ceza');
      const h = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif) h.push({ g, ad }); }));
      _kmListe = h.slice(0, 12); kmOyunRosterYenile(); _kmOyunRosterCache.forEach((s) => { turnuvaDB[s.g][s.ad].devamModu = true; }); kmOyunTemaSec('dedektif'); return 'dag_km_dedektif_' + k;
    });
    await p.waitForSelector('#ddk-cv', { timeout: 30000 }); await p.waitForTimeout(1000);
    const oku = () => p.evaluate((K) => JSON.parse(localStorage.getItem(K)), K);
    const kur = async (z, t, v, ek) => { await p.evaluate(([K, z, t, v, ek]) => { const st = ddkVakaTest(z, t, v); st.olaylar = []; const kam = ek.kamS; delete ek.kamS; Object.assign(st, ek); if (kam) st.kamera.s = kam; localStorage.setItem(K, JSON.stringify(st)); ddkGuncelle(); }, [K, z, t, v, ek || {}]); await p.waitForTimeout(600); };
    let sira = 0; const seri = (o) => p.evaluate(([o, i]) => { _kmOyunAktifIndex = i % _kmOyunRosterCache.length; _kmOyunSeriGirisleri = o; _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, [o, sira++]);
    const bek = (f, ad) => p.waitForFunction(f, null, { timeout: 30000, polling: 60 }).catch(() => { throw new Error('beklenen gelmedi: ' + ad); });

    // 1) hareket görevi şeridi yok; kadro 74, üç yeni olay yeri
    dogrula(!(await p.evaluate(() => !!document.querySelector('#gr-serit.ac'))), 'gerilim şeridi yok');
    esit(await p.evaluate(() => Object.values(DDKK.CINS).filter((c) => c.ek).length), 28, '28 yeni karakter');
    for (const v of ['salonok', 'salonyay', 'salonmadalya', 'denizharita', 'denizanahtar', 'coltac', 'colkitap', 'colyumurta']) { await kur('zor', 'klasik', v, {}); esit((await oku()).vid, v, 'yeni olay açılır'); }

    // 2) kamera: önce uyarı, sonra kısa kayıt, sonra soru; vakada bir kez
    await kur('zor', 'klasik', 'coltac', { acik: 1, saat: 1, kamS: 2 });
    await seri(['2', '3', '1']);
    await bek(() => ddkIcTest().kayit === 'uyari', 'kamera uyarısı'); const t0 = Date.now(); await bek(() => ddkIcTest().kayit === 'kayit', 'kayıt'); const t1 = Date.now(); await bek(() => ddkIcTest().kayit === 'soru', 'soru'); const t2 = Date.now();
    dogrula(t1 - t0 > 2000, 'uyarı en az 2 sn: ' + (t1 - t0)); dogrula(t2 - t1 < 4500, 'kayıt hızlı geçer: ' + (t2 - t1));
    await bek(() => ddkIcTest().gorev === 'sinif', 'sınıfın şüphelisi'); let st = await oku(); dogrula(st.kamera.oldu, 'kamera oldu diye işaretli');
    // 3) büyüteç hırsızda → suçlayınca kovalamacaya bir adım önde
    await p.evaluate((i) => ddkGorevTest(i), st.v.h); await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 30000 });
    st = await oku(); esit(st.supheli, st.v.s[st.v.h].no, 'sınıfın şüphelisi kayıtlı');
    await seri(['1', '1', '1']); await bek(() => ddkIcTest().gorev === 'lamba', 'kamera ikinci kez çıkmaz, lamba gelir');
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 30000 });
    // 4) lamba: söz söyler, aynı kişi işaretlenir
    await p.evaluate(() => ddkGorevTest(2)); const L = await p.evaluate(() => ddkIcTest().lamba); dogrula(L && L.length > 5, 'lambada söz: ' + L); st = await oku(); dogrula(st.soruldu[st.v.s[2].no], 'sorulan kişi kayıtlı');
    // tanığın sözü her zaman doğru: hırsızı aklamaz
    esit(await p.evaluate(() => { let kotu = 0; for (let k = 0; k < 60; k++) { const s = ddkVakaTest(['kolay', 'normal', 'zor'][k % 3], 'klasik', 'kupa'), h = s.v.s[s.v.h]; Object.values(s.ifade).forEach((f) => { if (f.t === 'tanik' && f.no === h.no) kotu++; if (f.t === 'ip' && !ddkEslesTest(h, f.c)) kotu++; }); } return kotu; }), 0, 'ifadeler hırsızı aklamamalı');
    // 5) olaylar
    for (const h of ['perde', 'kopuk', 'tipi', 'kopek', 'kus', 'kilit']) { await kur('zor', 'klasik', 'kupa', { acik: 1, dolu: 0, saat: 3 }); const once = await oku(); await p.evaluate((h) => ddkOlayTest(h), h); await p.waitForTimeout(500); st = await oku(); if (['perde', 'kopuk', 'tipi'].includes(h)) dogrula(st.karanlik, h + ' örter'); if (h === 'kopek') dogrula(st.maxSaat - st.saat > once.maxSaat - once.saat, 'köpek bir seri kazandırır'); if (h === 'kus') dogrula(st.dolu === 1, 'karga bir nokta açar'); }
    // 6) kaçtı: yüz gizli, sayım, açıklama
    await kur('normal', 'klasik', 'kupa', {}); st = await oku(); await p.evaluate(() => ddkKactiTest()); await p.waitForSelector('#ddk-merak');
    dogrula(/KİMDİ ACABA/.test(await p.innerText('#ddk-perde')) && !/numara:/.test(await p.innerText('#ddk-perde')), 'hırsız hemen söylenmez');
    await p.click('#ddk-merak'); await p.waitForTimeout(4300); dogrula(+(await p.innerText('#ddk-sayi')) >= 2, 'cihaz sayar');
    await p.waitForFunction(() => /numara:/.test(document.getElementById('ddk-perde').innerText), null, { timeout: 25000 });
    dogrula((await p.innerText('#ddk-perde')).toLocaleLowerCase('tr-TR').includes(st.v.s[st.v.h].no + ' numara'), '10 bitince hırsız açıklanır');
    // ceza kapalıysa doğrudan açıklanır
    await kur('normal', 'klasik', 'kupa', {}); await p.evaluate(() => { localStorage.setItem('dag_km_ceza', JSON.stringify({ kapali: true })); ddkKactiTest(); }); await p.waitForTimeout(400);
    dogrula(/numara:/i.test(await p.innerText('#ddk-perde')) && !(await p.locator('#ddk-merak').count()), 'ceza kapalıyken şınavsız açıklanır'); await p.evaluate(() => localStorage.removeItem('dag_km_ceza'));
    await p.click('#ddk-rov'); await p.waitForTimeout(500); dogrula((await oku()).faz !== 'kacti', 'rövanş açılır');
    const g = hatalar.filter((h) => !/exceeded the quota/.test(h)); esit(g.length, 0, 'sayfa hatası: ' + g.join(' | '));
    log('şerit yok · 28 karakter · 8 yeni olay · kamera uyarı ' + (t1 - t0) + ' ms, kayıt ' + (t2 - t1) + ' ms · büyüteç · lamba · 6 olay · kimdi acaba 10 şınav · ceza kapalı');
  } finally {
    try { await p.evaluate(() => { localStorage.removeItem('dag_km_ceza'); ['dag_km_dedektif_', 'dag_km_ddkkalici_'].forEach((a) => localStorage.removeItem(a + (_kmAktifKonum || 'varsayilan'))); }); } catch (e) {}
    await ctx.close();
  }
}
