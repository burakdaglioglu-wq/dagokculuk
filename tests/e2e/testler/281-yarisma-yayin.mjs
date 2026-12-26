// v641 (2026-12-27) — 📡 Yayın görünümü (kullanıcı onaylı taslak): seçim bütün cihazlara geçer, masada girilen oklar TV'de canlı, sahneler sırayla
// (tanıtım → atış → puan → sıralama → eşleşme → düello → şampiyon), gizli sırada numara yok, >8 sporcu iki sütun, eski görünüme dönüş, 390 px taşma yok.
import { sayfaAc, uygulamaAc, karisikSinifArac, dogrula, esit } from '../yardimci.mjs';
import fs from 'fs';

export default async function ({ log }) {
  const { ctx, p, hatalar } = await sayfaAc({ genislik: 1440, yukseklik: 810 });
  const O = 'tests/e2e/_cikti/281-', KD = process.env.KAR_DIR; let yedek = null, fot = {}, sira = 0; const kf = {};
  await ctx.route(/\/api\/meta\/km_kalici$/, (r) => r.fulfill({ json: { value: {} } }));
  await ctx.route(/\/api\/fotolar$/, (r) => r.fulfill({ json: { fotolar: fot } }));
  await ctx.route(/\/api\/foto\//, (r) => { const a = decodeURIComponent(r.request().url()).split('?')[0]; if (!(a in kf)) kf[a] = sira++; const f = KD && [1, 13, 32, 38, 9, 33, 11, 26, 45, 57, 22, 14][kf[a]]; const y = f != null && KD ? `${KD}/k${f}.webp` : 'public/karakter/v-k.webp'; return r.fulfill({ body: fs.readFileSync(y), contentType: 'image/webp' }); });
  const tv = () => p.evaluate(() => ({ s: yyTest.Y.sahne.replace(/[^a-z].*/, ''), y: (document.querySelector('.yy .k') || {}).innerText || '' }));
  const bekle = async (s, ms = 8000) => { try { await p.waitForFunction((s) => window.yyTest && yyTest.Y.sahne.replace(/[^a-z].*/, '') === s, s, { timeout: ms }); } catch (e) { throw new Error('sahne ' + s + ' gelmedi: ' + JSON.stringify(await tv())); } await p.waitForTimeout(1100); };
  const tas = async (ad) => { const t = await p.evaluate(() => { const r = document.querySelector('.yd'), g = r.getBoundingClientRect(); return [document.documentElement.scrollWidth - innerWidth, ...[...r.querySelectorAll('button,.kut,h2')].filter((x) => x.getBoundingClientRect().right > g.right + 1).map((x) => x.className + x.textContent.slice(0, 20))]; }); dogrula(t[0] <= 1 && t.length === 1, ad + ' taşma: ' + t.join(' | ')); };
  try {
    await uygulamaAc(p); await karisikSinifArac(p, 'yarisma'); await p.waitForFunction(() => window.yzUyariDurum && typeof ymHTML === 'function' && window.kmKalici, null, { timeout: 20000 });
    yedek = await p.evaluate(() => ({ yz: localStorage.getItem(yzAnahtar()), ars: localStorage.getItem('dag_yz_arsiv'), g: localStorage.getItem('dag_yz_tv_gorunum') }));
    const K = await p.evaluate(() => { const t = []; ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { if (!turnuvaDB[g][ad].pasif) t.push(g + '|' + ad); })); localStorage.removeItem('dag_yz_masa_genis'); return t.slice(0, 12); });
    K.forEach((k) => { fot['k:' + k] = { t: 1, izin: 1, var: true }; }); await p.evaluate(() => fotoListeCek(true));
    // kurulumda seç → başlat
    const basla = (n, m) => p.evaluate(([l, m]) => { localStorage.removeItem(yzAnahtar()); _yz.kurulum = null; yzTvGorunumSec('yayin', true); const t = yzKurulumTaslak(); t.katilimci = l; t.kayit = false; t.format = 's6o3'; t.siraModu = m || 'normal'; t.hedefBasi = 2; yzBaslat(); return yzOku().durum.ayar.yayin; }, [K.slice(0, n), m]);
    esit(await basla(6), true, 'seçim ortak kayda yazıldı'); await p.waitForSelector('.yd .ana.dev'); await p.screenshot({ path: O + 'm1-hazir.png' }); await tas('hazır');
    await p.evaluate(() => yzTvAc()); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await bekle('tan'); await p.waitForTimeout(500); await p.screenshot({ path: O + 't1-tanitim.png' });
    await p.evaluate(() => yzSayacBaslat()); await bekle('atis'); await p.waitForTimeout(1500); await p.screenshot({ path: O + 't2-atis.png' }); dogrula(await p.evaluate(() => { const v = document.querySelector('.yy video.on'); return v && v.readyState >= 2 && !v.paused; }), 'video oynuyor');
    await p.evaluate(() => yzTvKapat()); await p.waitForTimeout(300); await p.waitForSelector('.yd-saat'); await p.screenshot({ path: O + 'm2-atis.png' }); await tas('atış');
    await p.locator('.yd .ana', { hasText: 'puanlara geç' }).click(); await p.waitForSelector('.yd-tus'); esit(await p.evaluate(() => !!yzOku().sayac), false, 'süre kapandı');
    // canlı ok: klavye + tuş; kayıt ortak alana yazılır
    await p.keyboard.press('x'); await p.locator('.yd-tus button', { hasText: /^9$/ }).click(); await p.waitForTimeout(200); esit(await p.evaluate(() => yzOku().canli.oklar.join()), 'X,9', 'canlı oklar'); await p.screenshot({ path: O + 'm3-puan.png' }); await tas('puan');
    await p.evaluate(() => yzTvAc()); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await bekle('puan'); dogrula(/X/.test((await tv()).y) && /19/.test((await tv()).y), 'TV canlı okları gösteriyor'); await p.screenshot({ path: O + 't3-canli.png' });
    await p.evaluate(() => ymTus('10')); await p.waitForTimeout(3600); const ilk = await p.evaluate((k) => ({ s: yzSkor(yzOku(), yyTest.Y.yeni.k)[0], c: yzOku().canli || null }), null); esit(ilk.s.join(), 'X,10,9', '3 sn sonra kendiliğinden kaydoldu'); esit(ilk.c, null, 'canlı kayıt temizlendi');
    // kalan sporcular + 2. seri
    const doldur = (s, f) => p.evaluate(([s, f]) => { const d = yzOku().durum; yzGuncelle((x) => { x.durum.seri = s; x.durum.katilimci.forEach((k, i) => { const a = x[yzSKey(d.id, k)] = x[yzSKey(d.id, k)] || []; for (let j = 0; j <= s; j++) if (!a[j]) a[j] = [['10', '9', '9'], ['9', '9', '8'], ['X', '10', '8'], ['8', '8', '7'], ['9', '8', '8'], ['10', '10', '9']][(i + j * f) % 6].slice(); }); x.sayac = null; }); _ym.oklar = []; yzCiz(); if (_yz.tv) yzTvCiz(); }, [s, f]);
    await doldur(2, 1); await bekle('sira', 9000); await p.waitForTimeout(1600); const sr = await p.evaluate(() => [...document.querySelectorAll('.yy .sr')].map((x) => [x.querySelector('.n').textContent, +x.querySelector('.t').textContent, Math.round(parseFloat(x.style.top)), Math.round(+x.dataset.t * 19.2)])); esit(sr.length, 6, '6 satır'); dogrula(sr.every((x, i) => x[2] === x[3] && (!i || x[1] <= sr[i - 1][1])), 'sıralama yerine oturdu ' + JSON.stringify(sr)); await p.screenshot({ path: O + 't4-sira.png' });
    // mola
    await p.evaluate(() => { yzMolaBaslat(5); yzTvCiz(); }); await bekle('mola'); await p.screenshot({ path: O + 't5-mola.png' }); await p.evaluate(() => yzGuncelle((o) => { delete o.mola; }));
    // eski görünüme dönüş ve geri
    await p.evaluate(() => yzTvGorunumSec('tablo', false)); await p.waitForTimeout(500); dogrula(await p.evaluate(() => !document.querySelector('.yy') && document.querySelector('#yz-tv.yzb') && !document.querySelector('.yd') && document.querySelector('.ym')), 'tek dokunuşla eski görünüm (TV + masa)'); await p.evaluate(() => yzTvGorunumSec('yayin', false)); await bekle('sira');
    // eleme
    await doldur(5, 1); await p.evaluate(() => { yzTvKapat(); }); await p.waitForTimeout(400); await p.waitForSelector('.yd .ana.dev'); dogrula(/Elemeye geç/.test(await p.innerText('.yd .ana.dev')), 'tur bitti'); await p.screenshot({ path: O + 'm4-bitti.png' });
    await p.evaluate(() => { _yz.elemeYayAyri = false; yzElemeBaslat(4); }); await p.waitForSelector('.yd-el .yd-mac'); await p.screenshot({ path: O + 'm5-eleme.png' }); await tas('eleme'); dogrula(await p.evaluate(() => !!document.querySelector('.yd-det .yz-mac, .yd-det .yz-kart') && !document.querySelector('.yd-det').open), 'eski eleme araçları açılır bölümde');
    await p.evaluate(() => yzTvAc()); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await bekle('esl'); await p.screenshot({ path: O + 't6-esl.png' });
    const set = async (a, b) => { for (const x of [...a, ...b]) await p.evaluate((x) => yyTus(x), x); await p.waitForTimeout(1700); };
    await p.evaluate(() => { yyTus('10'); yyTus('9'); }); await bekle('duel'); dogrula(/19/.test((await tv()).y), 'düelloda canlı ok'); await p.evaluate(() => { yySil(); yySil(); }); esit(await p.evaluate(() => yzOku().canli || null), null, 'silince canlı temiz');
    await set(['10', '9', '9'], ['9', '9', '9']); await p.screenshot({ path: O + 't7-duel.png' }); const m1 = await p.evaluate(() => { const m = yzMacBul(yzOku(), _yz.aktifMac); return [m.puanA, m.puanB, m.siradakiSet].join(); }); esit(m1, '2,0,1', 'set kaydoldu');
    await set(['10', '9', '9'], ['9', '9', '9']); await set(['10', '9', '9'], ['9', '9', '9']); await p.waitForTimeout(700); dogrula(/kazandı/.test((await tv()).y), 'kazanan yazıyor'); await p.screenshot({ path: O + 't8-kazandi.png' });
    // 2. yarı final: 5-5 → tek ok, eşit → yakın olan
    await p.evaluate(() => { const m = yzElemeHesapla(yzOku()).maclar.find((x) => x.oynanabilir); yyMac(m.id); });
    for (let i = 0; i < 5; i++) await set(['9', '9', '9'], ['9', '9', '9']); await p.evaluate(() => { yyTus('9'); yyTus('9'); }); await p.waitForTimeout(1800); esit(await p.evaluate(() => { const m = yzMacBul(yzOku(), _yz.aktifMac); return m.shootGerek + ':' + (m.kazanan || '-'); }), 'true:-', 'tek ok eşit'); await p.evaluate(() => yzTvKapat()); await p.waitForTimeout(300); dogrula(/yakın olana dokun/.test(await p.innerText('.yd-ust')), 'yakın olanı sorar'); await p.locator('.yd-mac .b').click(); await p.waitForTimeout(300); esit(await p.evaluate(() => { const m = yzElemeHesapla(yzOku()).maclar.filter((x) => x.kazanan); return m.length; }), 2, 'iki yarı final bitti');
    await p.evaluate(() => { yzGuncelle((x) => { const d = x.durum; yzElemeHesapla(x).maclar.filter((m) => m.oynanabilir).forEach((m) => { x[yzMacKey(d.id, m.id)] = { setler: [1, 2, 3].map(() => ({ a: ['10', '10', '9'], b: ['9', '9', '9'] })) }; }); }); yzCiz(); }); await p.waitForTimeout(300); dogrula(/Eleme bitti|kazandı/.test(await p.innerText('.yd-ust')), 'eleme bitti'); await p.locator('.yd .ana.dev', { hasText: 'Şampiyonu açıkla' }).click(); await p.waitForTimeout(500);
    await p.evaluate(() => yzTvAc()); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await bekle('sam'); await p.screenshot({ path: O + 't9-sampiyon.png' });
    await p.evaluate(() => yyEski(true)); await p.waitForTimeout(500); dogrula(await p.evaluate(() => !document.querySelector('.yy') && !!document.querySelector('.yy-don')), 'ayrıntılı sonuç + geri düğmesi'); await p.evaluate(() => yyEski(false)); await bekle('sam'); await p.evaluate(() => yzTvKapat());
    // 12 sporcu, karışık sıra: numara yok, iki sütun, lider yazmaz
    await basla(12, 'karisik'); await doldur(1, 2); await p.evaluate(() => yzTvAc()); await p.evaluate(() => document.fullscreenElement && document.exitFullscreen()); await bekle('sira'); await p.waitForTimeout(1500);
    const gz = await p.evaluate(() => ({ n: [...document.querySelectorAll('.yy .sr .n')].map((x) => x.textContent).join(''), iki: document.querySelectorAll('.yy .sr.iki').length, t: document.querySelector('.yy .k').innerText })); esit(gz.n, '✦'.repeat(12), 'numara gizli'); esit(gz.iki, 12, 'iki sütun'); dogrula(!/Lider/.test(gz.t) && !/[▲▼]/.test(gz.t), 'lider/ok işareti yok'); await p.screenshot({ path: O + 't10-iki.png' }); await p.evaluate(() => yzTvKapat());
    // başka cihaz (kendi seçimi yok) ortak seçimi izler
    esit(await p.evaluate(() => { const g = localStorage.getItem('dag_yz_tv_gorunum'); localStorage.setItem('dag_yz_tv_gorunum', 'perde'); const r = yzTvGorunum(); localStorage.setItem('dag_yz_tv_gorunum', g); return r; }), 'yayin', 'başka cihazdaki TV de yayına geçer');
    await p.setViewportSize({ width: 820, height: 1100 }); await p.waitForTimeout(400); await p.evaluate(() => { yzGuncelle((x) => { x.durum.seri = 2; }); yzCiz(); }); await p.waitForTimeout(300); await p.evaluate(() => { yyPuana(); }); await p.waitForTimeout(300); await p.screenshot({ path: O + 'm6-tablet.png' }); await tas('tablet');
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(500); await p.evaluate(() => { yzCiz(); }); await p.waitForTimeout(300); await p.screenshot({ path: O + 'm7-telefon.png' });
    await p.evaluate(() => { _yz.elemeYayAyri = false; yzElemeBaslat(4); }); await p.waitForSelector('.yd-el .yd-mac'); await p.waitForTimeout(300); await p.screenshot({ path: O + 'm8-telefon-eleme.png' }); await tas('telefon eleme');
    esit(hatalar.filter((h) => !/net::|Failed to load|WebSocket/.test(h)).join(' | '), '', 'sayfa hatası'); log('✓ yayın: TV sahneleri, canlı ok, masa, eleme, şampiyon, gizli sıra, eski görünüme dönüş');
  } finally {
    if (yedek) await p.evaluate((y) => { const k = (a, v) => (v == null ? localStorage.removeItem(a) : localStorage.setItem(a, v)); if (_yz.tv) yzTvKapat(); k(yzAnahtar(), y.yz); k('dag_yz_arsiv', y.ars); k('dag_yz_tv_gorunum', y.g); }, yedek).catch(() => {});
    await ctx.close();
  }
}
