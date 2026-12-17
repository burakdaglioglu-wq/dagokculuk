// 🎓 Analizli Video Ders v482 (2026-11-29; kullanıcı: "video havuzu, molalarda veya ders niteliğinde; vücut analizi; yavaş çekim, yakın plan;
// duruş/tutuş/bırakış büyük yazılarla; anlık çek ve analiz, yükle ya da var olanlardan döndür" → "attığım videoları kes, içinden alalım").
// A) Karışık Sınıf › Video Ders açılır; boş havuzda yol gösterir. B) 📁 klasör (2 video + havuz.json) içe aktarılır: "izle" videosu büyük
// başlık ve maddelerle oynar, yavaş çekim tekrarı; havuz IndexedDB'de kalır (kapat/aç). C) 🔁 molada döndür → sıradakine geçer. D) 🗑 sil.
// E) Yarışma mola penceresinde "🎓 Molada video ders aç". (Gerçek iskelet analizi E2E_POZ=1 ile; varsayılan testte model indirilmez.)
import { chromium } from 'playwright';
import fs from 'fs';
import { execFileSync } from 'child_process';
import { B, oturumAl, dogrula, esit } from '../yardimci.mjs';

export default async function ({ log }) {
  const tok = await oturumAl();
  const K = 'tests/e2e/_cikti/177-havuz';
  fs.mkdirSync(K, { recursive: true });
  // küçük deneme videoları (ffmpeg testsrc) + havuz.json
  for (const [ad, renk] of [['a-durus.mp4', 'testsrc'], ['b-capa.mp4', 'testsrc2']]) {
    if (!fs.existsSync(K + '/' + ad)) execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', renk + '=size=320x240:rate=30:duration=3', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', K + '/' + ad]);
  }
  fs.writeFileSync(K + '/havuz.json', JSON.stringify({ videolar: [
    { dosya: 'a-durus.mp4', ad: 'Deneme duruş', tur: 'izle', faz: 'durus', baslik: 'AYAKLAR OMUZ GENİŞLİĞİNDE', maddeler: ['BİR', 'İKİ', 'ÜÇ'], ses: false, yavas: [0.5, 1.5, 0.5], anlar: [{ t: 1, ad: 'Deneme an' }] },
    { dosya: 'b-capa.mp4', ad: 'Deneme çapa', tur: 'izle', faz: 'capa', baslik: 'ÇAPA DENEME', maddeler: ['A', 'B', 'C'], ses: false }
  ] }));
  const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  let p = null;
  try {
    const cx = await br.newContext({ viewport: { width: 1920, height: 1080 } });
    await cx.addInitScript((tk) => { localStorage.setItem('dag_oturum', tk); window.VD_ARKA = false; }, tok);
    p = await cx.newPage(); const hatalar = []; p.on('pageerror', (e) => hatalar.push(e.message));
    await p.goto(B + '/app.html'); await p.waitForFunction(() => typeof dagskEkYukle === 'function' && typeof videoDersAc === 'function'); await p.waitForTimeout(1200);
    await p.evaluate(() => new Promise((ok) => { const r = indexedDB.deleteDatabase('dagsk-video-ders'); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
    // A0) v483 kulübün hazır havuzu: oturumsuz istek 404, KM aracında kendiliğinden iner ve oynar (klasör seçmeden)
    esit(await p.evaluate(() => fetch('/ders-havuzu/havuz.json', { cache: 'no-store' }).then((r) => r.status)), 404, 'oturumsuz havuz.json açılmamalı');
    esit(await p.evaluate(() => fetch('/ders-havuzu/01-durus-ayaklar.mp4', { cache: 'no-store' }).then((r) => r.status)), 404, 'oturumsuz video açılmamalı');
    await p.evaluate(() => kmAracSec('videoders'));
    await p.waitForFunction(() => (document.getElementById('vd-baslik') || {}).textContent === 'DAĞ Sporcuları · Oku yaya takma', null, { timeout: 60000 });
    await p.waitForFunction(() => document.querySelectorAll('#vd-kok .vd-yuk').length === 0, null, { timeout: 60000 });
    let hz = null; for (let d = 0; d < 120; d++) { await p.click('#vd-havuz-btn'); hz = await p.evaluate(() => ({ n: document.querySelectorAll('.vd-havuz [data-i]').length, sil: document.querySelectorAll('.vd-havuz [data-sil]').length })); await p.click('#vd-havuz-btn'); if (hz.n >= 47) break; await p.waitForTimeout(500); }
    dogrula(hz.n >= 47 && hz.sil === 0, 'hazır havuz 47 video (21 DAĞ + 26 pro), silinemez: ' + JSON.stringify(hz));
    // v485 dokunma: tek tık durdur/devam, çift tık tam ekran, tekerlek yakınlaştır + sıfırla
    await p.evaluate(() => vdIc.bastan(0)); await p.waitForTimeout(800); // havuz inerken ilk klip bitmiş olabilir (son kartı tuvali örter)
    const tr = await p.locator('#vd-tuval').boundingBox(), mx = tr.x + tr.width / 2, my = tr.y + tr.height / 2;
    await p.mouse.click(mx, my); await p.waitForTimeout(500);
    dogrula(await p.evaluate(() => document.getElementById('vd-sahne').classList.contains('durdu') && document.getElementById('vd-dur').textContent.includes('Devam')), 'tek tık durdurmalı');
    await p.mouse.click(mx, my); await p.waitForTimeout(500);
    dogrula(await p.evaluate(() => !document.getElementById('vd-sahne').classList.contains('durdu')), 'ikinci tık devam ettirmeli');
    await p.mouse.dblclick(mx, my); await p.waitForTimeout(700);
    dogrula(await p.evaluate(() => !!document.fullscreenElement || document.getElementById('vd-kok').classList.contains('vd-fs')), 'çift tık tam ekran');
    dogrula(await p.evaluate(() => !document.getElementById('vd-sahne').classList.contains('durdu')), 'çift tık durdurmamalı');
    // v489 tam ekran: anında, içeride kontrol şeridi; sonraki video, kesintisiz, küçült (tarayıcı tam ekranı bırakılmaz → beklemesiz)
    const fs1 = await p.evaluate(() => { const b = document.querySelector('#vd-kok .vd-fsbar'); return { gor: getComputedStyle(b).display, sahne: getComputedStyle(document.getElementById('vd-sahne')).position, cip: document.querySelectorAll('#vd-fs-seritler .vd-serit').length }; });
    dogrula(fs1.gor === 'flex' && fs1.sahne === 'fixed' && fs1.cip >= 1, 'tam ekranda kontrol şeridi: ' + JSON.stringify(fs1));
    const bas0 = await p.evaluate(() => document.getElementById('vd-baslik').textContent);
    await p.evaluate(() => document.querySelector('[data-fs="sonv"]').click());
    await p.waitForFunction((b) => document.getElementById('vd-baslik').textContent !== b && /2 \/ /.test(document.getElementById('vd-fs-baslik').textContent), bas0, { timeout: 15000 });
    dogrula(await p.evaluate(() => document.getElementById('vd-kok').classList.contains('vd-fs')), 'sonraki videoda tam ekran kalmalı');
    await p.evaluate(() => document.querySelector('[data-fs="kes"]').click());
    dogrula(await p.evaluate(() => /AÇIK/.test(document.getElementById('vd-kes-btn').textContent) && localStorage.getItem('dag_vd_kesintisiz') === '1'), 'kesintisiz açık + hatırlanır');
    await p.evaluate(() => vdIc.sonraki()); await p.waitForTimeout(400);
    await p.evaluate(() => document.querySelector('[data-fs="kes"]').click());
    await p.evaluate(() => document.querySelector('[data-fs="cik"]').click());
    dogrula(await p.evaluate(() => !document.getElementById('vd-kok').classList.contains('vd-fs') && document.getElementById('vd-fs-btn').textContent.includes('Tam ekran')), 'küçült anında');
    await p.keyboard.press('f'); dogrula(await p.evaluate(() => document.getElementById('vd-kok').classList.contains('vd-fs')), 'F tuşu tam ekran');
    await p.keyboard.press('f');
    await p.evaluate(() => { if (document.fullscreenElement) document.exitFullscreen(); document.getElementById('vd-kok').classList.remove('vd-fs'); }); await p.waitForTimeout(500);
    await p.evaluate(() => vdIc.bastan(0)); await p.waitForTimeout(800);
    const tr2 = await p.locator('#vd-tuval').boundingBox(); await p.mouse.move(tr2.x + tr2.width / 2, tr2.y + tr2.height / 2); await p.mouse.wheel(0, -500); await p.waitForTimeout(300);
    dogrula(/×/.test(await p.locator('#vd-sahne .vd-zoom').textContent()), 'tekerlek yakınlaştırmalı');
    await p.locator('#vd-sahne .vd-zoom').click(); esit(await p.locator('#vd-sahne .vd-zoom').count(), 0, 'sıfırla rozeti kalkmalı');
    await p.evaluate(() => vdKapat());
    // A) cihaz havuzu (sunucu havuzu kapalı): boşsa yol gösterir
    await p.evaluate(() => videoDersAc({ sunucuHavuz: false }));
    await p.waitForSelector('#vd-kok .vd-yuk', { timeout: 15000 });
    await p.waitForFunction(() => /Havuz boş/.test(document.querySelector('#vd-kok .vd-yuk').textContent), null, { timeout: 15000 });
    // B) klasör içe aktar
    await p.setInputFiles('#vd-klasor', K);
    await p.waitForFunction(() => /AYAKLAR OMUZ/.test((document.querySelector('#vd-yan .vd-faz') || {}).textContent || ''), null, { timeout: 15000 });
    const b1 = await p.evaluate(() => ({ mad: document.querySelectorAll('#vd-yan .vd-mad div').length, bas: document.getElementById('vd-baslik').textContent, serit: document.querySelector('#vd-seritler .vd-serit.on') && document.querySelector('#vd-seritler .vd-serit.on').dataset.f }));
    esit(b1.mad, 3, 'izle: 3 madde'); esit(b1.bas, 'Deneme duruş', 'başlık havuz.json\'dan'); esit(b1.serit, 'durus', 'evre şeridi');
    // v569 ⏪ tekrar + 📌 önemli an: tekrar geçici adım olarak girer, işaret bu cihazda kalır, çipe dokununca o an yavaş oynar, ✕ siler
    const tk = await p.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); localStorage.removeItem('dag_vd_anlar'); await w(600); const o = vdIc.adim(); const hazir = document.querySelectorAll('#vd-anlar .vd-an.hazir').length;
      document.getElementById('vd-tekrar').click(); await w(200); const a = vdIc.adim(), et = (document.querySelector('#vd-sahne .vd-etiket') || {}).textContent || '';
      document.getElementById('vd-isaret').click(); await w(100); const cip = document.querySelectorAll('#vd-anlar .vd-an').length, fs = document.querySelectorAll('#vd-fs-anlar .vd-an').length, depo = Object.keys(JSON.parse(localStorage.getItem('dag_vd_anlar') || '{}')).length;
      document.querySelector('#vd-anlar .vd-an:not(.hazir) [data-an]').click(); await w(200); const c = vdIc.adim(), et2 = (document.querySelector('#vd-sahne .vd-etiket') || {}).textContent || '';
      document.querySelector('#vd-anlar [data-an-sil]').click(); await w(50); return { once: o.n, sonra: a.n, tekrar: !!(a.a && a.a.tekrar && a.a.hiz < 1), et, hazir, cip, fs, depo, c: !!(c.a && c.a.tekrar), et2, kalan: document.querySelectorAll('#vd-anlar .vd-an').length }; });
    dogrula(tk.sonra >= tk.once + 1 && tk.tekrar && /TEKRAR/.test(tk.et), '⏪ tekrar yavaş adım: ' + JSON.stringify(tk)); esit(tk.hazir, 1, 'havuz.json hazır an çipi');
    esit(tk.cip + ',' + tk.fs + ',' + tk.depo, '2,2,1', '📌 işaret çipi (normal + tam ekran) ve kayıt'); dogrula(tk.c && /ÖNEMLİ AN/.test(tk.et2), 'çip o anı yavaş oynatır: ' + tk.et2); esit(tk.kalan, 1, '✕ işareti siler');
    await p.waitForFunction(() => /YAVAŞ ÇEKİM/.test((document.querySelector('#vd-sahne .vd-etiket') || {}).textContent || ''), null, { timeout: 15000 });
    await p.screenshot({ path: 'tests/e2e/_cikti/177-izle.png' });
    await p.waitForSelector('#vd-kok .vd-kart', { timeout: 15000 }); // son kartı
    dogrula(/Sıradaki video/.test(await p.locator('#vd-kok .vd-kart').textContent()), 'son kartında sıradaki düğmesi');
    // C) molada döndür: sıradakine kendiliğinden geçer
    await p.evaluate(() => document.getElementById('vd-dongu-btn').click()); await p.evaluate(() => vdIc.bastan(0)); // v537: ⋯ menüsünde
    // (kesintisiz kapalı olmalı — üstte açıp kapattık)
    esit(await p.evaluate(() => localStorage.getItem('dag_vd_kesintisiz')), '0', 'kesintisiz kapatıldı');
    await p.waitForFunction(() => document.getElementById('vd-baslik').textContent === 'Deneme çapa', null, { timeout: 30000 });
    // kalıcılık: kapat, aç → havuz IndexedDB'den gelir
    await p.evaluate(() => vdKapat()); await p.evaluate(() => videoDersAc({ sunucuHavuz: false }));
    await p.waitForFunction(() => document.getElementById('vd-baslik') && document.getElementById('vd-baslik').textContent === 'Deneme duruş', null, { timeout: 15000 });
    await p.click('#vd-havuz-btn'); esit(await p.locator('.vd-havuz [data-i]').count(), 2, 'havuz kalıcı: 2 video');
    // D) sil
    p.once('dialog', (d) => d.accept()); await p.locator('.vd-havuz [data-sil="1"]').click(); await p.waitForTimeout(400);
    esit(await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('dagsk-video-ders'); r.onsuccess = () => { const q = r.result.transaction('klip').objectStore('klip').getAllKeys(); q.onsuccess = () => { ok(q.result.filter((k) => !/^sv_/.test(k)).length); r.result.close(); }; }; })), 1, 'silinen IndexedDB\'den gitmeli');
    await p.evaluate(() => vdKapat());
    // E) yarışma mola penceresinde düğme
    await p.evaluate(() => dagskEkYukle('dagsk-km-yarisma-pro.js')); await p.waitForFunction(() => typeof yzMolaMenu === 'function', null, { timeout: 15000 });
    const mola = await p.evaluate(() => { try { yzMolaMenu(); } catch (e) { return 'hata ' + e.message; } const t = document.getElementById('onay-modal').innerHTML; document.getElementById('onay-modal').style.display = 'none'; return /Molada video ders aç/.test(t); });
    esit(mola, true, 'mola penceresinde video ders düğmesi');
    esit(hatalar.length, 0, 'sayfa hatası: ' + hatalar.join(' | '));
    await p.evaluate(() => new Promise((ok) => { const r = indexedDB.deleteDatabase('dagsk-video-ders'); r.onsuccess = r.onerror = r.onblocked = () => ok(); }));
    log('🎓 Video Ders: KM aracı, 📁 klasör + havuz.json, izle (büyük yazı + yavaş çekim), molada döndür, kalıcı havuz, sil, yarışma mola düğmesi ✓');
  } finally { await br.close(); }
}
