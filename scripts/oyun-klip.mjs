// Oyun seçme kartlarının hareketli önizlemesi (v605): her oyundan ~3 sn'lik kısa klip çeker → public/oyunlar/klip/<id>.webm
// Kullanım: yerel sunucu açıkken (npm run dev)  DAGSK_TEST_TOKEN=... node scripts/oyun-klip.mjs [id1,id2,...]   ·   --kodla: son kaydı yeniden kırp
// Sunucuya hiçbir şey yazılmaz: POST/PUT/DELETE istekleri sayfada yakalanıp boş "ok" döner.
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { uygulamaAc } from '../tests/e2e/yardimci.mjs';

const TUM = ['ninjakale', 'baskin', 'canavarlar', 'dojo', 'firtina', 'saha', 'kup', 'parkur', 'motor', 'resimavi', 'zombi', 'blok', 'dedektif', 'hayalet', 'arena', 'gizlikelime', 'zirve', 'ninja', 'yildiz', 'hapsirik', 'hazine', 'balon', 'sisharita'];
const KODLA = process.argv[2] === '--kodla'; // yalnız son kaydı yeniden kırp/kodla
const IDLER = !KODLA && process.argv[2] ? process.argv[2].split(',') : TUM;
const CIKTI = 'public/oyunlar/klip', GECICI = 'tests/e2e/_cikti/klip';
fs.mkdirSync(CIKTI, { recursive: true }); fs.mkdirSync(GECICI, { recursive: true });
const W = 1280, H = 720;
// oyun başına kırpma, sayfa pikseli (1280x720): [orta x, orta y, genişlik] — yükseklik = genişlik × 6.8/16 (kartın oranı)
const KIRP = { ninjakale: [650, 440, 980], baskin: [640, 420, 1000], canavarlar: [640, 400, 900], dojo: [665, 398, 800], firtina: [740, 400, 880], saha: [640, 430, 1000], kup: [640, 420, 900], parkur: [700, 420, 1000], motor: [560, 410, 960], zombi: [640, 480, 780], blok: [470, 505, 880], dedektif: [470, 450, 900], hayalet: [470, 450, 900], canavar: [470, 510, 880], gizlikelime: [478, 330, 920], zirve: [470, 400, 900], ninja: [470, 480, 900], yildiz: [470, 400, 900], hapsirik: [640, 385, 960], hazine: [470, 400, 900], balon: [470, 400, 900], sisharita: [470, 400, 900], resimavi: [480, 400, 900] };

const ATLA_SN = { hapsirik: 4.3, ninjakale: 2.5 };
async function kaydet() {
const b = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: GECICI, size: { width: W, height: H } } });
const tk = process.env.DAGSK_TEST_TOKEN; if (!tk) throw new Error('DAGSK_TEST_TOKEN gerekli');
await ctx.addInitScript((t) => { try { localStorage.setItem('dag_oturum', t); localStorage.setItem('dag_yolculuk_ders_basi', '0'); localStorage.setItem('dag_km_an_kapali', '1'); if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; } catch (e) {} window.__testParaAcik = true; window.__zb3 = 1; window.__hp3 = 1; }, tk);
await ctx.route('**/api/**', (r) => { const m = r.request().method(); if (m === 'GET') return r.continue(); return r.fulfill({ status: 200, contentType: 'application/json', body: '{"ok":true}' }); });
const p = await ctx.newPage(); const t0 = Date.now();
p.on('dialog', (d) => d.accept());
await uygulamaAc(p);
// ders açık değilse yeni ders (4 sporcu) — sunucuya yazılmaz
await p.locator("button[onclick=\"platformSec('egitmen')\"]").click(); await p.waitForTimeout(600);
await p.locator('#km-giris-btn').click(); await p.waitForTimeout(3000);
const yeni = p.locator('button:has-text("Yeni Ders Başlat")').first();
if (await yeni.isVisible().catch(() => false)) { await yeni.click(); await p.waitForTimeout(1500); }
await p.evaluate(async () => {
  const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
  if (document.getElementById('karisik-modal') && document.getElementById('karisik-modal').style.display !== 'none') { _kmSecimler = {}; t.slice(0, 4).forEach((s) => { _kmSecimler[s.g + '|' + s.ad] = s; }); await kmBaslat(); }
});
await p.waitForTimeout(1500);
const dv = p.locator('button:has-text("Derse Devam Et")').first(); if (await dv.isVisible().catch(() => false)) { await dv.click(); await p.waitForTimeout(800); }
await p.evaluate(() => kmAracSec('oyunlar')); await p.waitForTimeout(1500);
await p.evaluate(() => {
  const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push({ g, ad }); }));
  // kliplerde gerçek çocuk adı görünmesin: uydurma liste (kayıt sunucuya gitmez)
  _kmListe = ['Ada', 'Efe', 'Can', 'Ela', 'Mert', 'Ece', 'Naz', 'Ali', 'Deniz', 'Emir'].map((ad) => { turnuvaDB.kucukler = turnuvaDB.kucukler || {}; turnuvaDB.kucukler[ad] = turnuvaDB.kucukler[ad] || { seriler: [] }; return { g: 'kucukler', ad }; }); kmOyunListeDegisti && kmOyunListeDegisti();
});
const parca = []; let sira = 0;
for (const id of IDLER) {
  try {
    await p.evaluate((id) => { localStorage.setItem('dag_km_kural_' + id, bugunISO()); try { kmOyunSeciciKapat(); } catch (e) {} kmOyunTemaSec(id); }, id);
    await p.waitForTimeout(9000);
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay, .onay-modal').forEach((m) => { if (m.offsetParent) { const k = m.querySelector('button'); } }); const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'); if (d) d.style.display = 'none'; try { if (typeof kmOyunDokOtomatikKapat === 'function') kmOyunDokOtomatikKapat(); } catch (e) {} });
    await p.waitForTimeout(600);
    // Gölge Avı: önceki dersten kalan açık gölge değil, karanlık yeni gölge
    if (id === 'resimavi') { await p.evaluate(() => { const k = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_resimavi_' + k); localStorage.removeItem('dag_km_rsmgolge_' + k); rsmGuncelle(true); }); await p.waitForTimeout(1500); }
    if (id === 'canavarlar') { await p.evaluate(() => { localStorage.removeItem('dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan')); cnSahneKur(); }); await p.waitForTimeout(3500); }
    if (id === 'dojo') { await p.evaluate(() => { localStorage.removeItem('dag_km_dojo_' + (_kmAktifKonum || 'varsayilan')); localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 2, boy: 'orta' })); djSahneKur(); }); await p.waitForTimeout(1500); }
    if (id === 'gizlikelime') { await p.evaluate(() => { const k = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_gizlikelime_' + k); localStorage.removeItem('dag_km_gk_ayar_' + k); gkGuncelle(true); }); await p.waitForTimeout(1500); }
    // Hapşırık: hapşırmak üzere olan ejder; klip tam hapşırık anını gösterir (ATLA_SN)
    if (id === 'hapsirik') { await p.evaluate(() => { const s = hpsAnlik(); s.tip = 'ejder'; s.gidik = s.gerekli - 2; s.sahte = true; s.biber = 0; hpsGeriYukle(s); const c = document.createElement('style'); c.textContent = '.hp3-ust,.hp3-sol,.hp3-yazi{visibility:hidden!important}'; document.head.appendChild(c); }); await p.waitForTimeout(2500); }
    // Ninja Kalesi: gürültü dolu, bekçi uyanır, sınıf kutu/çalı olur
    if (id === 'ninjakale') { await p.evaluate(() => { _nkIc.bolumeGit(0); const s = nkAnlik(); s.gur = 99; s.dum = 0; s.kar = s.gerek * .2; nkGeriYukle(s); const c = document.createElement('style'); c.textContent = '.nk-ust,.nk-sol,.nk-yazi,.nk-gec,.nk-ust2{visibility:hidden!important}'; document.head.appendChild(c); }); await p.waitForTimeout(2500); }
    if (id === 'arena') { const tb = p.locator('button:visible', { hasText: /TURU BAŞLAT/i }).first(); if (await tb.isVisible().catch(() => false)) { await tb.click(); await p.waitForTimeout(3000); } }
    const kutu = await p.evaluate(() => { const w = document.getElementById('km-oyun-wrap'); let r = null; (w ? [...w.querySelectorAll('canvas')] : []).forEach((c) => { const q = c.getBoundingClientRect(); if (q.width * q.height > (r ? r.width * r.height : 20000)) r = q; }); if (!r && w) r = w.getBoundingClientRect(); if (!r || r.width < 50) r = { x: 0, y: 0, width: innerWidth, height: innerHeight }; return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const bas = (Date.now() - t0) / 1000;
    await p.evaluate((n) => { _kmOyunAktifIndex = n % Math.max(1, _kmOyunRosterCache.length); _kmOyunKilit = false; _kmOyunSeriGirisleri = ['X', '10', '9'].slice(0, _kmOyunOkSayisi || 3); while (_kmOyunSeriGirisleri.length < (_kmOyunOkSayisi || 3)) _kmOyunSeriGirisleri.push('9'); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, sira++);
    await p.waitForTimeout(300); const dev = p.locator('button:visible', { hasText: /^Devam Et$/ }).first(); if (await dev.isVisible().catch(() => false)) await dev.click();
    await p.waitForTimeout(3800);
    await p.screenshot({ path: GECICI + '/' + id + '.png' });
    parca.push({ id, bas, kutu });
    await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 30000, polling: 300 }).catch(() => {}); await p.evaluate(() => { _kmOyunKilit = false; });
    console.log(id, bas.toFixed(1), JSON.stringify(kutu));
  } catch (e) { console.log('ATLA', id, e.message.split('\n')[0]); }
}
const video = p.video(); await ctx.close(); await b.close();
const vp = await video.path();
fs.writeFileSync(GECICI + '/parca.json', JSON.stringify({ vp, parca }));
return { vp, parca };
}
const { vp, parca } = KODLA ? JSON.parse(fs.readFileSync(GECICI + '/parca.json', 'utf8')) : await kaydet();
// kırp: kartın oranı 16/6.8 → oyun alanının ortası, 480x204, 3 sn, sessiz webm (VP9)
for (const { id, bas, kutu } of parca) {
  // üst düğme çubuğu ve sol sıralama kutusu dışarıda kalsın: alanın sağ-orta bölümü
  const kr = KIRP[id] || [kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, Math.min(kutu.w, kutu.h * 16 / 6.8)];
  const kw = kr[2], kh = kw * 6.8 / 16;
  const x = Math.max(0, Math.min(W - kw, Math.round(kr[0] - kw / 2))), y = Math.max(0, Math.min(H - kh, Math.round(kr[1] - kh / 2)));
  const out = path.join(CIKTI, id + '.webm');
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(bas + (ATLA_SN[id] || 0.4)), '-t', '3.2', '-i', vp, '-vf', `crop=${Math.round(kw)}:${Math.round(kh)}:${x}:${y},scale=480:204,fps=20`, '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-deadline', 'good', '-row-mt', '1', out]);
  console.log('klip', id, Math.round(fs.statSync(out).size / 1024) + ' KB'); } catch (e) { console.log('KODLANAMADI', id); }
}
console.log('video:', vp);
