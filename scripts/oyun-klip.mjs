// Oyun seçme kartlarının hareketli önizlemesi (v605): her oyundan ~3 sn'lik kısa klip çeker → public/oyunlar/klip/<id>.webm
// Kullanım: yerel sunucu açıkken (npm run dev)  DAGSK_TEST_TOKEN=... node scripts/oyun-klip.mjs [id1,id2,...]   ·   --kodla: son kaydı yeniden kırp
// Sunucuya hiçbir şey yazılmaz: POST/PUT/DELETE istekleri sayfada yakalanıp boş "ok" döner.
import { chromium } from 'playwright';
import { execFileSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { uygulamaAc } from '../tests/e2e/yardimci.mjs';

const TUM = ['ninjakale', 'baskin', 'canavarlar', 'dojo', 'firtina', 'saha', 'kup', 'parkur', 'motor', 'resimavi', 'zombi', 'blok', 'dedektif', 'hayalet', 'arena', 'gizlikelime', 'zirve', 'ninja', 'yildiz', 'hapsirik', 'hazine', 'balon', 'sisharita',
  'kirma', 'kale', 'akvaryum', 'yanardag', 'otobus', 'siginak', 'kapinobeti', 'hazineharita', 'abordaj', 'bekcigozu', 'ejderkule', 'kacis', 'topsavasi', 'kule', 'kurtarma', 'halat', 'il', 'parti', 'dag', 'filo', 'catikosu', 'kelime', 'yuva', 'yukselis']; // v674
const KODLA = process.argv[2] === '--kodla'; // yalnız son kaydı yeniden kırp/kodla
const IDLER = !KODLA && process.argv[2] ? process.argv[2].split(',') : TUM;
const CIKTI = 'public/oyunlar/klip', GECICI = process.env.KLIP_GECICI || 'tests/e2e/_cikti/klip';
fs.mkdirSync(CIKTI, { recursive: true }); fs.mkdirSync(GECICI, { recursive: true });
const W = 1280, H = 720;
// oyun başına kırpma, sayfa pikseli (1280x720): [orta x, orta y, genişlik] — yükseklik = genişlik × 6.8/16 (kartın oranı)
const KIRP = { ninjakale: [650, 440, 980], baskin: [640, 420, 1000], canavarlar: [640, 400, 900], dojo: [665, 398, 800], firtina: [740, 400, 880], saha: [640, 430, 1000], kup: [640, 420, 900], parkur: [700, 420, 1000], motor: [560, 410, 960], zombi: [640, 480, 780], blok: [470, 505, 880], dedektif: [470, 450, 900], hayalet: [640, 400, 900], canavar: [470, 510, 880], gizlikelime: [478, 330, 920], zirve: [470, 400, 900], ninja: [470, 480, 900], yildiz: [470, 400, 900], hapsirik: [640, 385, 960], hazine: [470, 400, 900], balon: [470, 400, 900], sisharita: [470, 400, 900], resimavi: [480, 400, 900],
  il: [440, 410, 850], halat: [460, 350, 780], kirma: [560, 400, 840], yanardag: [455, 480, 760], kule: [480, 455, 520], kacis: [540, 516, 860], topsavasi: [600, 468, 940], ejderkule: [620, 440, 980], akvaryum: [500, 400, 860], dag: [500, 450, 820], yukselis: [330, 400, 620], filo: [640, 500, 900], catikosu: [560, 500, 800], siginak: [430, 370, 760], parti: [470, 420, 900], kelime: [365, 370, 710], yuva: [640, 350, 1180], kurtarma: [560, 315, 960] };

// v674: yalnız tuval görünsün (yazı kutuları gizli) · klipten önce atılan ısınma serisi · oyuna özel gizlenenler · parlaklık
const TUVAL = ['hayalet', 'kale', 'siginak', 'otobus', 'kapinobeti', 'hazineharita', 'abordaj', 'bekcigozu', 'ejderkule', 'kacis', 'topsavasi', 'filo', 'catikosu'];
const ISINMA = { kule: 6, akvaryum: 5, yukselis: 7, filo: 1, dag: 2, halat: 4, il: 6 };
const GIZLE = { dag: ',#km-dag-ip-hud,#km-dag-ip-hud *', yukselis: ',#km-yks-kart-panel,#km-yks-kart-panel *,.km-yks-ticker *' };
const PARLAK = { hayalet: 1.35, catikosu: 1.5, siginak: 1.7, kapinobeti: 1.5, bekcigozu: 1.6, ejderkule: 1.2, otobus: 1.2 };
const HIZLI = ['kule', 'yukselis', 'il', 'halat'];
const AFIS = 'hayalet kirma kale akvaryum yanardag otobus siginak kapinobeti hazineharita abordaj bekcigozu ejderkule kacis topsavasi kule kurtarma halat il parti dag filo catikosu kelime yuva yukselis'.split(' '), AFIS_SN = { catikosu: 0.6, akvaryum: 0.5 };
const OKLAR = { siginak: ['10', '9', 'M'] };

// Kendi ekranı olan oyunlarda klip, oyunun kendi çizimleriyle sayfada oynatılır (skor yazılmaz)
const OYNAT = {
  parti: () => { ['X', '10', '9'].forEach((v, i) => setTimeout(() => { const b = document.querySelector('#kp-ped [data-v="' + v + '"]'); if (b) b.click(); }, i * 250)); setTimeout(() => kpGonder(), 900); },
  kelime: () => { const s = _kmKelime, k = Object.keys(s.hucre).filter((x) => !s.hucre[x].acik); k.slice(0, 40).forEach((x, i) => setTimeout(() => { s.hucre[x].acik = true; s.hucre[x].koyan = i % 2; s.sonKoyulan = x; kmKelimeCiz(); }, i * 85)); },
  yuva: () => { const h = yuvaHayvanlar(), v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 40%,#ffd9a0,#e88a4a 60%,#a84f2a);display:flex;gap:34px;align-items:center;justify-content:center'; document.body.appendChild(v); const r = ['pembe', 'mavi', 'yesil', 'sari'], e = [0, 0, 0, 0]; const ciz = () => { v.innerHTML = r.map((x, i) => '<div style="width:230px;height:300px;display:flex;align-items:flex-end;justify-content:center">' + yuvaGorselHTML({ evre: e[i], aktif: { renk: x, no: h[i * 2 + 1].no } }, e[i] === 2 ? 240 : 200) + '</div>').join(''); }; ciz(); [0, 1, 2, 3].forEach((i) => { setTimeout(() => { e[i] = 1; ciz(); }, 500 + i * 550); setTimeout(() => { e[i] = 2; ciz(); }, 1150 + i * 550); }); },
  kurtarma: () => { clearInterval(_kr.poll); const r = krHesapla(); [...document.querySelectorAll('.kr-kilit')].forEach((x, i) => setTimeout(() => { const q = r.kafes.kilitler[i]; x.classList.add('acik', 'yeni'); x.innerHTML = krKilitSVG(q.renk, true, 44) + '<small>' + ['Ada', 'Efe', 'Can', 'Ela', 'Mert'][i % 5] + '</small>'; const c = document.querySelector('.kr-cubuk i'), b = document.querySelector('.kr-ilerleme b'); c.style.width = (i + 1) * 5 + '%'; b.textContent = i + 1; }, 300 + i * 130)); }
};
const ATLA_SN = { siginak: 0, hapsirik: 4.3, ninjakale: 2.5 };
async function kaydet() {
const b = await chromium.launch({ args: ['--mute-audio', '--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11'] });
const ctx = await b.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: GECICI, size: { width: W, height: H } } });
const tk = process.env.DAGSK_TEST_TOKEN; if (!tk) throw new Error('DAGSK_TEST_TOKEN gerekli');
await ctx.addInitScript((t) => { try { localStorage.setItem('dag_oturum', t); localStorage.setItem('dag_yolculuk_ders_basi', '0'); localStorage.setItem('dag_km_an_kapali', '1'); if (window.speechSynthesis) window.speechSynthesis.speak = () => {}; } catch (e) {} window.__testParaAcik = true; window.__zb3 = 1; window.__hp3 = 1; window.__kl3 = 1; window.__hy3 = 1; }, tk);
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
    await p.evaluate((id) => { localStorage.setItem('dag_km_kural_' + id, bugunISO()); try { kmOyunSeciciKapat(); } catch (e) {} const ozel = { kelime: 'kmOyunKelimeAc', yuva: 'kmOyunYuvaAc', kurtarma: 'kmOyunKurtarmaAc', parti: 'kmOyunPartiAc' }[id]; if (ozel) window[ozel](); else { kmAracSec('oyunlar'); kmOyunTemaSec(id); } }, id);
    await p.waitForTimeout(id === 'kale' ? 20000 : 9000);
    await p.evaluate(() => { document.querySelectorAll('.modal-overlay, .onay-modal').forEach((m) => { if (m.offsetParent) { const k = m.querySelector('button'); } }); const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'); if (d) d.style.display = 'none'; try { if (typeof kmOyunDokOtomatikKapat === 'function') kmOyunDokOtomatikKapat(); } catch (e) {} });
    await p.waitForTimeout(600);
    // Gölge Avı: önceki dersten kalan açık gölge değil, karanlık yeni gölge
    if (id === 'resimavi') { await p.evaluate(() => { const k = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_resimavi_' + k); localStorage.removeItem('dag_km_rsmgolge_' + k); rsmGuncelle(true); }); await p.waitForTimeout(1500); }
    if (id === 'canavarlar') { await p.evaluate(() => { localStorage.removeItem('dag_km_canavarlar_' + (_kmAktifKonum || 'varsayilan')); cnSahneKur(); }); await p.waitForTimeout(3500); }
    if (id === 'dojo') { await p.evaluate(() => { localStorage.removeItem('dag_km_dojo_' + (_kmAktifKonum || 'varsayilan')); localStorage.setItem('dag_km_dj_ayar', JSON.stringify({ kisi: 2, boy: 'orta' })); djSahneKur(); }); await p.waitForTimeout(1500); }
    if (id === 'gizlikelime') { await p.evaluate(() => { const k = _kmAktifKonum || 'varsayilan'; localStorage.removeItem('dag_km_gizlikelime_' + k); localStorage.removeItem('dag_km_gk_ayar_' + k); gkGuncelle(true); }); await p.waitForTimeout(1500); }
    // Hayalet 3B: oyuncak odası, saat değil ayıcığın yanındaki palyaço; ilk ok yakalar, sıradaki çıkar
    if (id === 'hayalet') { await p.evaluate(() => { const s = _hy3Ic.S(); Object.assign(s, { faz: 'oda', oda: 'oyuncak', sira: [0, 1, 2, 3, 4], seri: 0, maks: 9, bulundu: true, zor: 'normal', h: [['pit', 1], ['cicek', 3], ['djvuu', 2], ['mirmir', 0]].map((x, i) => ({ id: x[0], yer: x[1], yak: false, gor: !i, saskin: false, can: 1, canTop: 1, huy: '', uyur: false, pat: false })) }); _hy3Ic.kaydet(); _hy3Ic.ciz(); }); await p.waitForTimeout(3500); }
    // Hapşırık: hapşırmak üzere olan ejder; klip tam hapşırık anını gösterir (ATLA_SN)
    if (id === 'hapsirik') { await p.evaluate(() => { const s = hpsAnlik(); s.tip = 'ejder'; s.gidik = s.gerekli - 2; s.sahte = true; s.biber = 0; hpsGeriYukle(s); const c = document.createElement('style'); c.textContent = '.hp3-ust,.hp3-sol,.hp3-yazi{visibility:hidden!important}'; document.head.appendChild(c); }); await p.waitForTimeout(2500); }
    // Ninja Kalesi: gürültü dolu, bekçi uyanır, sınıf kutu/çalı olur
    if (id === 'ninjakale') { await p.evaluate(() => { _nkIc.bolumeGit(0); const s = nkAnlik(); s.gur = 99; s.dum = 0; s.kar = s.gerek * .2; nkGeriYukle(s); const c = document.createElement('style'); c.textContent = '.nk-ust,.nk-sol,.nk-yazi,.nk-gec,.nk-ust2{visibility:hidden!important}'; document.head.appendChild(c); }); await p.waitForTimeout(2500); }
    if (id === 'arena') { await p.evaluate(() => { try { const o = [...document.querySelectorAll('#km-oyun-wrap button')].find((x) => /Otomatik/i.test(x.textContent)); if (o) o.click(); kmOyunArenaTuruBaslat(); } catch (e) {} }); await p.waitForTimeout(3000); }
    // v674: kurulum ekranı olan oyunlar başlatılır, klipte yazı kutuları görünmez
    if (['parti', 'kelime'].includes(id)) { await p.locator('button:visible', { hasText: /Partiyi başlat|Oluştur ve Başla/ }).first().click({ timeout: 5000 }); await p.waitForTimeout(2500); await p.evaluate(() => { document.querySelectorAll('button').forEach((x) => { if (/Hadi başlayalım/.test(x.textContent) && x.offsetParent) x.click(); }); }); await p.waitForTimeout(1200); }
    // Sığınak: gürültü dolmak üzere, ıska zombileri uyandırır → kovalamaca
    if (id === 'siginak') { await p.evaluate(() => { const s = z3Durum('siginak'); s.haritaSecildi = false; z3Tikla('siginak', 'harita-mahalle'); z3Tikla('siginak', 'oda-2'); s.evler[s.i].odalar[2].esya = ['🔋', '💧', '🥫', '💊', '🔦']; z3Guncelle('siginak'); }); await p.waitForTimeout(4000); }
    const seriAt = (n, ok) => p.evaluate(([n, ok]) => { _kmOyunAktifIndex = n % Math.max(1, _kmOyunRosterCache.length); _kmOyunKilit = false; const m = _kmOyunOkSayisi || 3; _kmOyunSeriGirisleri = ok.slice(0, m); while (_kmOyunSeriGirisleri.length < m) _kmOyunSeriGirisleri.push('9'); _kmOyunSeriKonumlari = []; kmOyunIlerlet(); }, [n, ok]);
    const serbest = async () => { await p.waitForFunction(() => !_kmOyunKilit, null, { timeout: 12000, polling: 300 }).catch(() => {}); await p.waitForTimeout(700); };
    await p.evaluate(([tuval, gizle]) => { const c = document.createElement('style'); c.textContent = (tuval ? '#km-oyun-wrap *{visibility:hidden!important}#km-oyun-wrap canvas{visibility:visible!important;background:linear-gradient(#4fa9e8,#d3f0ff 45%)}' : '') + '#km-dinlenme-fab,[id*=dinlenme],[class*=dinlenme]{display:none!important}' + '.kale-hud,.kale-dev,#km-oyun-rail-sekme,.km-oyun-rail-sekme' + gizle + '{visibility:hidden!important}'; document.head.appendChild(c); }, [TUVAL.includes(id), GIZLE[id] || '']);
    const bas0 = (Date.now() - t0) / 1000;
    for (let k = 0; k < (ISINMA[id] || 0); k++) { await seriAt(id === 'yukselis' ? 0 : sira++, (id === 'yukselis' ? [['7', '6', '7'], ['9', '8', '8'], ['6', '7', '8'], ['9', '9', '8']] : [['10', '9', '9'], ['X', '9', '8'], ['9', '8', '10'], ['10', '10', '9']])[k % 4]); await p.waitForTimeout(300); const dv2 = p.locator('button:visible', { hasText: /^Devam Et$/ }).first(); if (await dv2.isVisible().catch(() => false)) await dv2.click(); await serbest(); }
    if (id === 'arena') await p.evaluate(() => { const l = [...document.querySelectorAll('#km-oyun-panel-arena svg, #km-oyun-panel-arena canvas')].map((x) => [x, x.getBoundingClientRect()]).sort((a, b) => b[1].width * b[1].height - a[1].width * a[1].height); if (l[0]) { l[0][0].scrollIntoView({ block: 'center' }); l[0][0].id = 'klip-arena'; } });
    const kutu = await p.evaluate(() => { const w = document.getElementById('km-oyun-wrap'); let r = null; (w ? [...w.querySelectorAll('canvas')] : []).forEach((c) => { const q = c.getBoundingClientRect(); if (q.width * q.height > (r ? r.width * r.height : 20000)) r = q; }); const ar = document.getElementById('klip-arena'); if (ar) r = ar.getBoundingClientRect(); if (!r && w) r = w.getBoundingClientRect(); if (!r || r.width < 50) r = { x: 0, y: 0, width: innerWidth, height: innerHeight }; return { x: r.x, y: r.y, w: r.width, h: r.height }; });
    const bas = (Date.now() - t0) / 1000;
    if (OYNAT[id]) { sira++; await p.evaluate(OYNAT[id]); } else await seriAt(id === 'yukselis' ? 0 : sira++, OKLAR[id] || ['X', '10', '9']);
    await p.waitForTimeout(300); const dev = p.locator('button:visible', { hasText: /^Devam Et$/ }).first(); if (await dev.isVisible().catch(() => false)) await dev.click();
    await p.waitForTimeout(3800);
    await p.screenshot({ path: GECICI + '/' + id + '.png' });
    parca.push({ id, bas, bas0, kutu });
    if (ATLA_SN[id] > 1) await p.waitForTimeout(3500);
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
for (const { id, bas, bas0, kutu } of parca) {
  const HZ = HIZLI.includes(id) && bas0 ? bas - bas0 + 2.4 : 0; // ısınma serileri hızlandırılıp klibe sığdırılır
  // üst düğme çubuğu ve sol sıralama kutusu dışarıda kalsın: alanın sağ-orta bölümü
  const kr = KIRP[id] || [kutu.x + kutu.w / 2, kutu.y + kutu.h / 2, Math.min(kutu.w, kutu.h * 16 / 6.8)];
  const kw = kr[2], kh = kw * 6.8 / 16;
  const x = Math.max(0, Math.min(W - kw, Math.round(kr[0] - kw / 2))), y = Math.max(0, Math.min(H - kh, Math.round(kr[1] - kh / 2)));
  const out = path.join(CIKTI, id + '.webm');
  try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(HZ ? bas0 : bas + (ATLA_SN[id] || 0.4)), '-t', String(HZ || 3.2), '-i', vp, '-vf', `crop=${Math.round(kw)}:${Math.round(kh)}:${x}:${y},${PARLAK[id] ? `eq=gamma=${PARLAK[id]}:saturation=1.15,` : ''}scale=480:204,${HZ ? `setpts=${(4 / HZ).toFixed(4)}*PTS,` : ''}fps=20`, '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '40', '-deadline', 'good', '-row-mt', '1', out]);
  if (AFIS.includes(id)) execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', String(bas + (AFIS_SN[id] || 2)), '-i', vp, '-frames:v', '1', '-vf', `crop=${Math.round(kw)}:${Math.round(kh)}:${x}:${y},${PARLAK[id] ? `eq=gamma=${PARLAK[id]}:saturation=1.15,` : ''}scale=800:340:flags=lanczos`, '-quality', '84', 'public/oyunlar/' + id + '.webp']); // kartın duran resmi
  console.log('klip', id, Math.round(fs.statSync(out).size / 1024) + ' KB'); } catch (e) { console.log('KODLANAMADI', id); }
}
console.log('video:', vp);
