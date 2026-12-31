/* ================================================================================================
   👻 HAYALET AVCILARI 3B (v676, 2026-12-31) — kurallar + ekran. Sahne: dagsk-km-hayalet-sahne.js (hylS3).
   dagsk-km-hayalet.js'ten (eski 2B görünüm) SONRA yüklenir; hyl* fonksiyonlarını sarar: 3B açılabiliyorsa bu, değilse eski görünüm.
   Kullanıcı ilk örneğe "oyunun mantığını tam kavrayamadım" dedi → EKRANDA HEP TEK HAYALET, İKİ ADIM:
     1. Bekleyenler bulur: ses hangi eşyadan geldi / Şakacı hangisinde / gözleri kapat / sessiz ol.
     2. Atan yakalar: iyi ok (çocuğun KENDİ seviyesi, _hylIc.esikFor) yakalar · zayıf okta göz önünde kaçar · ıskada kıkırdar.
   Doğru tahmin = hayalet şaşırır, zayıf ok bile yakalar. Yanlış tahminde ceza yok, hayalet yine çıkar.
   Puanlar cevap beklemeden girilirse hayalet kendisi çıkar: antrenör hiçbir şeye dokunmak zorunda değil.
   Konak: 12 oda, her 3 odada bir Kule'de patron (kalpli). Temizlenen oda aydınlık kalır, hayaletleri dost olur; kayıt sınıfın
   (kmKalici 'hayalet|<konum>~<no>' { v: { temiz, pat, dost, sezon, ders, uye } }, bugün gelenlerin yarısı üyesiyse o konak açılır).
   Sabah olursa kavanozdakiler kalır, yalnız kalan hayaletler için yeniden denenir.
   Durum: dag_km_hayalet_3b_<konum> (günlük). Albüm eski görünümle ortak: dag_km_hylkalici_<konum>.album.
   Sade görünüm: localStorage dag_hy_2b = '1'. Otomatik testte 3B yalnız window.__hy3 varsa açılır.
   ================================================================================================ */
(function () {
    'use strict';
    if (window._hy3Ic || !window.hylSahneKur) return;
    const $ = (i) => document.getElementById(i), K = window.kmKit, kacis = K.kacis, ilkAd = K.ilkAd, bekle = (ms) => new Promise((r) => setTimeout(r, ms)), sec = (l) => l[Math.floor(Math.random() * l.length)], kar = (l) => l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const ESKI = { kur: window.hylSahneKur, guncelle: window.hylGuncelle, seri: window.hylSeri, anlik: window.hylAnlik, geri: window.hylGeriYukle, sporcu: window.hylSporcu };
    const AZ = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    const bugun = () => typeof bugunISO === 'function' ? bugunISO() : new Date().toISOString().slice(0, 10), konum = () => (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan', okDeger = (v) => { v = String(v); return v === 'X' ? 10 : v === 'M' ? 0 : (+v || 0); };
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [], kim = (s) => s.g + '|' + s.ad, aktif = () => liste()[typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : 0] || null, panel = () => $('km-oyun-panel-hayalet'), sesAcik = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1' && localStorage.getItem('dag_hyl_ses') !== '0'; } catch (e) { return true; } };
    let _gl = null; const webgl = () => { if (_gl === null) try { const c = document.createElement('canvas'), g = c.getContext('webgl'); _gl = !!g; const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { _gl = false; } return _gl; };
    let bozuk = false; const uygun = () => !AZ && !bozuk && !!(window.THREE && window.hylS3 && window.HYLK) && webgl(), ikiB = () => { try { return localStorage.getItem('dag_hy_2b') === '1'; } catch (e) { return false; } };
    function ucMu() { try { if (navigator.webdriver && !window.__hy3) return false; } catch (e) { } return uygun() && !ikiB(); }

    /* ---------- KURALLAR (saf; süreler benzetimle ayarlandı, test 309) ---------- */
    const ODALAR = ['kutuphane', 'mutfak', 'oyuncak', 'hol', 'yatak', 'tavan', 'banyo', 'bahce', 'lab', 'tiyatro', 'gemi', 'mezar'], PATRON = ['kral', 'kaptan', 'kontes', 'kabak'];
    const HUY = { uykucu: { ad: 'Uykucu', k: 'sessiz olun', l: ['horhor', 'tombik', 'balon', 'jole', 'buzcuk', 'damla'] }, sakaci: { ad: 'Şakacı', k: 'eşyaları karıştırır', l: ['pit', 'mirmir', 'dili', 'yarasa', 'djvuu', 'maskeli', 'kanca', 'ninja', 'pelerin', 'ejdo'] }, utangac: { ad: 'Utangaç', k: 'bakınca saklanır', l: ['cicek', 'fiyonk', 'fisfis', 'sihir', 'tekgoz'] } };
    const huyOf = (id) => Object.keys(HUY).find((h) => HUY[h].l.indexOf(id) >= 0) || '', zirhli = (id) => HYLK.bul(id).tur === 'zirh';
    const DZ = {
        kolay: { ad: 'Kolay', k: 'İyi ok 1 puan kolay, hayalet az', hy: -1, sure: 1.5, kar: 3, hiz: 1.15, pat: 1 },
        normal: { ad: 'Normal', k: 'Herkes kendi seviyesinde', hy: 0, sure: 1.2, kar: 4, hiz: .95, pat: 1.25 },
        zor: { ad: 'Zor', k: 'Zırhlılar iki iyi ok ister, süre kısalır', hy: 0, sure: 1.05, kar: 5, hiz: .8, pat: 1.45, zirh: 1 },
        kabus: { ad: 'Kâbus', k: 'Bir hayalet fazla, karıştırma hızlı', hy: 1, sure: .95, kar: 6, hiz: .65, pat: 1.6, zirh: 1 },
        efsane: { ad: 'Efsane', k: 'En kısa süre, en hızlı karıştırma', hy: 1, sure: .82, kar: 7, hiz: .52, pat: 1.8, zirh: 1 }
    };
    const hayaletSay = (n, z, ok) => Math.max(3, Math.min(6, Math.round(n / 6) + 3 + DZ[z].hy + (ok >= 5 ? 1 : 0))), patronKalp = (n, z) => Math.max(3, Math.min(9, Math.round((2.5 + n / 6) * DZ[z].pat)));
    // süre: hedef sayısı / bir serinin ortalama yakalaması (ok başına ~%44, tahminle biraz fazla) × seviye payı
    const sureHesap = (canTop, ok, z) => Math.max(3, Math.ceil(canTop / (Math.max(1, ok) * .44 + .12) * DZ[z].sure));
    const baska = (h) => sec([0, 1, 2, 3, 4].filter((q) => q !== h.yer)), kalan = (S) => S.h.filter((h) => !h.yak), hed = (S) => S.h.find((h) => !h.yak) || null;
    // Bir seriyi işler, S'i değiştirir, gösterilecek olayları döndürür.
    function isle(S, oklar, esik) {
        const ev = []; let kav = 0;
        for (const p of oklar) {
            const h = hed(S); if (!h) break; if (!h.gor) { h.gor = true; h.uyur = false; ev.push({ t: 'cik', id: h.id, yer: h.yer }); }
            const i = S.h.indexOf(h), iyi = p >= esik || (p > 0 && h.saskin), sas = h.saskin; h.saskin = false; S.toplamOk++;
            if (iyi) { h.can--; h.uyur = false; if (h.can <= 0) { h.yak = true; kav++; ev.push({ t: 'yakala', i, p, kav: S.h.filter((x) => x.yak).length - 1, sas: sas && p < esik }); } else { const y = h.pat ? baska(h) : h.yer; ev.push({ t: 'vur', i, p, can: h.can, yer: y }); h.yer = y; } }
            else if (p > 0) { if (h.uyur) ev.push({ t: 'duymadi', i, p }); else { h.yer = baska(h); ev.push({ t: 'kac', i, p, yer: h.yer }); } }
            else if (h.uyur) { h.uyur = false; h.yer = baska(h); ev.push({ t: 'uyandi', i, p, yer: h.yer }); }
            else ev.push({ t: 'iska', i, p });
        }
        S.seri++; const k = hed(S);
        if (!k) { S.faz = 'temiz'; ev.push({ t: 'temiz' }); } else { k.gor = false; k.saskin = false; if (!k.uyur) { k.yer = baska(k); if (k.huy === 'uykucu') k.huy = ''; } S.bulundu = false; if (S.seri >= S.maks) { S.faz = 'sabah'; ev.push({ t: 'sabah' }); } else ev.push({ t: 'saklan', i: S.h.indexOf(k) }); }
        return { ev, kav };
    }

    /* ---------- KAYIT ---------- */
    const AN = () => 'dag_km_hayalet_3b_' + konum(), KAN = () => 'dag_km_hylkalici_' + konum(); let _S = null, _Sk = null, _Sh = null;
    const kal = () => { let k = null; try { k = JSON.parse(localStorage.getItem(KAN()) || 'null'); } catch (e) { } k = k || {}; k.album = k.album || {}; if (!DZ[k.zor]) k.zor = 'normal'; return k; }, kalYaz = (k) => { try { localStorage.setItem(KAN(), JSON.stringify(k)); } catch (e) { } };
    const bosS = () => ({ v: 1, tarih: bugun(), faz: 'konak', toplamOk: 0, katki: {}, atan: {}, sonKim: [], sinif: null });
    function S() {
        const a = AN(), h = localStorage.getItem(a); if (_S && _Sk === a && _Sh === h) return _S; let s = null; try { s = JSON.parse(h || 'null'); } catch (e) { } if (!s || s.v !== 1 || s.tarih !== bugun()) s = bosS(); _S = s; _Sk = a; _Sh = h; return s;
    }
    function kaydet() { const a = AN(), t = JSON.stringify(_S); try { localStorage.setItem(a, t); } catch (e) { } _Sk = a; _Sh = localStorage.getItem(a); }
    // sınıfın konağı
    const _yer = {}; const konakAl = (id) => { if (!id) return null; try { if (window.kmKalici) { const x = kmKalici.al('hayalet', id); return x && x.v ? JSON.parse(JSON.stringify(x.v)) : null; } } catch (e) { } return _yer[id] || null; }, konakYaz = (id, v) => { _yer[id] = v; try { if (window.kmKalici) kmKalici.yaz('hayalet', { [id]: { v } }); } catch (e) { } };
    function konaklar() { let h = {}; try { h = window.kmKalici ? kmKalici.hepsi('hayalet') : {}; } catch (e) { } const on = konum() + '~'; return Object.keys(h).filter((k) => k.indexOf(on) === 0 && h[k].v).sort().map((k) => ({ id: k, v: h[k].v, t: h[k].t || 0 })); }
    function enUygun(b, l) { let en = null, c = 0, son = 0; l.forEach((y) => { const u = y.v.uye || [], o = b.filter((k) => u.indexOf(k) !== -1).length; if (o * 2 >= b.length && (o > c || (o && o === c && y.t > son))) { c = o; son = y.t; en = y.id; } }); return en; }
    const YENI = () => ({ temiz: [], pat: 0, dost: [], sezon: 1, ders: 0, uye: [] });
    function konagim() { const s = S(); if (!s.elle && !Object.keys(s.atan).length && (s.faz === 'konak' || s.faz === 'kor')) { const id = enUygun(liste().map(kim), konaklar()); if (id !== s.sinif) { s.sinif = id; s.kapilar = null; } } return konakAl(s.sinif) || YENI(); }
    function konakIsle(f) { const s = S(); let v = konakAl(s.sinif); if (!v) { s.sinif = konum() + '~' + Date.now().toString(36); v = YENI(); } f(v); const b = liste().map(kim); v.uye = b.concat(v.uye.filter((k) => b.indexOf(k) === -1)).slice(0, 40); konakYaz(s.sinif, v); return v; }
    const patronSirasi = (v) => v.pat < 4 && v.temiz.length >= (v.pat + 1) * 3;
    function kapilar() { const s = S(), v = konagim(); if (patronSirasi(v)) return ['kral']; const kl = ODALAR.filter((o) => v.temiz.indexOf(o) === -1); if (!s.kapilar || s.kapilar.some((o) => kl.indexOf(o) === -1) || s.kapilar.length < Math.min(3, kl.length)) { s.kapilar = v.temiz.length ? kar(kl).slice(0, 3) : ['kutuphane', 'mutfak', 'oyuncak']; kaydet(); } return s.kapilar; }
    function kadroSec(oda, n, z) {
        const A = kal().album, s = S(), v = konagim(), l = kar(HYLK.LISTE).sort((a, b) => ((v.dost.indexOf(a.id) >= 0) - (v.dost.indexOf(b.id) >= 0)) || ((s.sonKim.indexOf(a.id) >= 0) - (s.sonKim.indexOf(b.id) >= 0)) || (!!A[a.id] - !!A[b.id])).map((h) => h.id), r = [];
        ['', 'sakaci', 'uykucu', 'utangac'].forEach((hy) => { const i = l.findIndex((x) => huyOf(x) === hy); if (i >= 0 && r.length < n) r.push(l.splice(i, 1)[0]); }); while (r.length < n) r.push(l.shift()); return r;
    }
    const okSay = () => { try { return _kmOyunOkSayisi || 3; } catch (e) { return 3; } };
    function odaKurS(oda, tekrar) { // tekrar: sabah oldu, kalanlar için yeniden
        const s = S(), z = kal().zor, n = Math.max(1, liste().length), pat = oda === 'kral';
        if (tekrar) { s.h.forEach((h) => { h.gor = h.saskin = false; if (!h.yak) h.can = h.pat ? h.can : h.canTop; }); }
        else {
            const v = konagim(), ids = pat ? [PATRON[v.pat % 4]] : kadroSec(oda, hayaletSay(n, z, okSay()), z), y = kar([0, 1, 2, 3, 4]); s.oda = oda; s.sira = [0, 1, 2, 3, 4];
            s.h = ids.map((id, i) => { const c = pat ? patronKalp(n, z) : DZ[z].zirh && zirhli(id) ? 2 : 1, huy = pat ? '' : huyOf(id); return { id, yer: y[i % 5], yak: false, gor: false, saskin: false, can: c, canTop: c, huy, uyur: huy === 'uykucu', pat }; });
            if (!pat) s.sonKim = ids.concat(s.sonKim).slice(0, 14);
        }
        s.zor = z; s.seri = 0; s.maks = sureHesap(kalan(s).reduce((a, h) => a + h.can, 0), okSay(), z); s.faz = 'oda'; s.bulundu = false; kaydet();
    }

    /* ---------- SES ---------- */
    let AC = null; const git = (f) => { if (!sesAcik()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); f(AC.currentTime + .02); } catch (e) { } };
    const ton = (f, d, tip, v, f2, g0, pan) => git((n) => { const o = AC.createOscillator(), g = AC.createGain(), b = n + (g0 || 0); o.type = tip || 'sine'; o.frequency.setValueAtTime(f, b); if (f2) o.frequency.exponentialRampToValueAtTime(f2, b + d); g.gain.setValueAtTime(.0001, b); g.gain.linearRampToValueAtTime(v || .15, b + Math.min(.02, d / 4)); g.gain.exponentialRampToValueAtTime(.0008, b + d); o.connect(g); let s = g; if (AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = pan || 0; g.connect(p); s = p; } s.connect(AC.destination); o.start(b); o.stop(b + d + .03); });
    const his = (d, f, v, g0, q) => git((n) => { const l = Math.ceil(AC.sampleRate * d), b = AC.createBuffer(1, l, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < l; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / l, 1.6); const s = AC.createBufferSource(), k = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; k.type = 'bandpass'; k.frequency.value = f; k.Q.value = q || 1; g.gain.value = v; s.connect(k).connect(g).connect(AC.destination); s.start(n + (g0 || 0)); });
    const SES = {
        saat: () => { for (let i = 0; i < 6; i++) { ton(i % 2 ? 1300 : 1700, .05, 'square', .12, 700, i * .38); his(.04, 3000, .4, i * .38, 3); } }, kitaplik: () => [0, .22, .44, .9, 1.12].forEach((g) => { his(.16, 900, .7, g, .8); ton(110, .12, 'sine', .3, 60, g + .1); }), koltuk: () => [0, .5, 1].forEach((g) => { ton(190, .32, 'triangle', .22, 420, g); ton(420, .2, 'triangle', .16, 180, g + .3); }), ayna: () => [2100, 2800, 3500, 2600, 3900, 3100].forEach((f, i) => ton(f, .7, 'sine', .09, null, i * .13)), sandik: () => { for (let i = 0; i < 11; i++) ton(2300 + Math.random() * 1700, .09, 'square', .05, null, i * .09 + Math.random() * .05); ton(130, .5, 'sawtooth', .06, 240, 1.1); },
        dolap: () => { for (let i = 0; i < 9; i++) ton(140 + i * 24, .12, 'sawtooth', .08, 170 + i * 26, i * .11); ton(80, .25, 'sine', .35, 45, 1.15); }, kazan: () => { for (let i = 0; i < 12; i++) ton(150 + Math.random() * 180, .12, 'sine', .25, 520 + Math.random() * 300, i * .12); }, buzdolabi: () => { ton(98, 1.5, 'sawtooth', .09, 102); ton(196, 1.5, 'sine', .1, 200); [1.5, 1.6].forEach((g) => his(.06, 500, .8, g)); }, varil: () => [0, .3, .45, .9, 1.05].forEach((g) => { ton(150, .28, 'sine', .45, 70, g); his(.05, 700, .4, g); }), somine: () => { his(1.7, 500, .5, 0, .5); for (let i = 0; i < 12; i++) his(.03, 3500, .8, i * .13 + Math.random() * .08, 4); },
        ayicik: () => [0, .55, 1.1].forEach((g) => { ton(620, .13, 'square', .08, 1250, g); ton(1250, .2, 'square', .06, 560, g + .15); }), kutu: () => [523, 659, 784, 659, 523, 784, 1046].forEach((f, i) => ton(f * 2, .16, 'triangle', .13, null, i * .17)), cadir: () => [0, .35, .7, 1.05].forEach((g) => his(.28, 1500, .6, g, .6)), piyano: () => [392, 370, 392, 311, 261].forEach((f, i) => { ton(f, .7, 'triangle', .22, null, i * .26); ton(f * 2, .4, 'sine', .07, null, i * .26); })
    };
    const S3 = {
        fener: () => ton(1100, .07, 'square', .05, 1700), yakala: () => { [660, 880, 1100, 1320, 1760].forEach((f, i) => ton(f, .22, 'triangle', .13, null, i * .07)); his(.4, 1800, .3); }, kap: () => { ton(320, .1, 'square', .12, 180); his(.05, 2500, .6); }, kacti: () => { ton(480, .45, 'sine', .16, 1500); ton(700, .4, 'sine', .1, 1900, .1); }, bos: () => ton(260, .2, 'triangle', .12, 180), iska: () => { ton(170, .3, 'square', .12, 70); his(.2, 400, .7); }, uu: () => { ton(240, .9, 'sine', .14, 400); ton(360, .9, 'sine', .09, 230, .15); }, gicir: () => { for (let i = 0; i < 10; i++) ton(120 + i * 16, .14, 'sawtooth', .05, 160 + i * 20, i * .12); }, temiz: () => [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, .4, 'triangle', .15, null, i * .11)), gok: () => { his(2.2, 130, .9, .5, .6); }, hop: () => ton(300, .18, 'triangle', .14, 640), dan: () => [0, 1, 2, 3, 4, 5, 6, 7].forEach((i) => ton([392, 494, 587, 494, 440, 523, 659, 784][i], .2, 'triangle', .13, null, i * .16)), say: () => ton(700, .12, 'square', .09)
    };
    Object.assign(SES, {
        zirh: () => [0, .3, .42, .8].forEach((g) => { [900, 1430, 2210].forEach((f) => ton(f, .3, 'triangle', .07, f * .97, g)); his(.05, 2600, .5, g, 3); }), yatak: () => [0, .4, .8, 1.2].forEach((g) => { ton(260, .16, 'sawtooth', .05, 340, g); ton(340, .18, 'sawtooth', .05, 240, g + .17); }), davul: () => [0, .25, .5, .62, .75, 1.1].forEach((g) => { ton(120, .3, 'sine', .55, 52, g); his(.05, 300, .4, g); }), kuvet: () => { for (let i = 0; i < 16; i++) ton(500 + Math.random() * 600, .07, 'sine', .13, 1300 + Math.random() * 600, i * .1); his(1.2, 1200, .15, .1, .5); }, agac: () => { [0, .75].forEach((g) => { ton(420, .3, 'sine', .22, 390, g); ton(400, .45, 'sine', .22, 340, g + .34); }); his(1.5, 2400, .1, 0, .5); }, kuyu: () => { for (let i = 0; i < 6; i++) ton(180 + i * 9, .1, 'sawtooth', .05, 210, i * .12); [0, .22, .44].forEach((g, i) => ton(520, .35, 'sine', .22 / (i + 1), 160, .9 + g)); }, kabak: () => [0, .2, .4, .8, 1, 1.2].forEach((g, i) => { ton(i < 3 ? 190 - i * 18 : 170 - (i - 3) * 18, .16, 'square', .1, 120, g); }), tup: () => { ton(70, 1.6, 'square', .05, 74); for (let i = 0; i < 7; i++) { his(.05, 4200, .6, i * .22 + Math.random() * .08, 5); ton(900 + i * 120, .06, 'square', .05, 1800, i * .22); } }, perde: () => { his(1.1, 700, .35, 0, .6); [523, 523, 659, 784].forEach((f, i) => ton(f, i === 3 ? .5 : .13, 'sawtooth', .07, null, .75 + i * .15)); }, top: () => { his(.9, 5200, .2, 0, 3); ton(95, .7, 'sine', .7, 34, .95); his(.5, 220, .9, .95, .6); }, can: () => [0, .8].forEach((g) => [392, 784, 1046, 1568].forEach((f, i) => ton(f, 1.3, 'sine', .16 / (i + 1), null, g))), tabut: () => { for (let i = 0; i < 12; i++) ton(95 + i * 9, .15, 'sawtooth', .07, 110 + i * 10, i * .1); ton(75, .3, 'sine', .5, 40, 1.35); }
    });
    const KLIP_V = 1, KLIP = ['kural3', 'kapi3', 'dinle', 'uyku', 'saka', 'utan', 'bildi', 'temiz', 'gece', 'patron', 'final']; let _kl = null; function soyle(k) { if (!sesAcik() || KLIP.indexOf(k) === -1) return; try { if (_kl) _kl.pause(); _kl = new Audio('/ses/hayalet/' + k + '.mp3?v=' + KLIP_V); const p = _kl.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } } const sus = () => { try { if (_kl) _kl.pause(); } catch (e) { } };

    /* ---------- EKRAN ---------- */
    let D = null, tur = 0, oynar = false, cevap = null, etL = [], H = [], _bz = 0, _olc = 0, gorevde = false; class Dur extends Error { }
    const canli = (t) => t === tur && !!D && !!$('hy3'), gorunur = () => { const k = $('hy3'); return !!k && k.offsetParent !== null && !document.hidden && !$('hy3-pen'); };
    const ara = async (ms, t) => { await bekle(ms); if (!canli(t)) throw new Dur(); }, dene = (f) => f.catch((e) => { if (!(e instanceof Dur)) { try { console.warn('hayalet 3B', e); } catch (x) { } } });
    const adOf = (h) => HYLK.bul(h.id).ad, odaAd = (o) => hylS3.ODA[o] ? hylS3.ODA[o].ad : '';
    function band(a, b, ms) { const e = $('hy3-band'); if (!e) return; clearTimeout(_bz); e.innerHTML = '<b>' + kacis(a) + '</b>' + (b ? '<span>' + kacis(b) + '</span>' : ''); e.classList.add('on'); if (ms !== 0) _bz = setTimeout(() => e.classList.remove('on'), ms || 1900); } const bandKapa = () => { clearTimeout(_bz); const e = $('hy3-band'); if (e) e.classList.remove('on'); };
    function soz(a, b, ad) { const e = $('hy3-soz'); if (!e) return; e.hidden = !a; $('hy3-a1').className = ad === 1 ? 'on' : ''; $('hy3-a2').className = ad === 2 ? 'on' : ''; $('hy3-adim').hidden = !ad; $('hy3-kim2').textContent = a || ''; $('hy3-ne').textContent = b || ''; }
    const dg = (s, f, c) => { const b = document.createElement('button'); b.type = 'button'; b.innerHTML = s; b.className = c || ''; b.onclick = (e) => { e.stopPropagation(); f(); }; return b; }, dugme = (...l) => { const e = $('hy3-dug'); if (e) e.replaceChildren(...l); };
    function etTemiz() { etL = []; const e = $('hy3-etler'); if (e) e.textContent = ''; } function et(el, f) { const d = document.createElement('div'); d.className = 'et'; d.append(el); $('hy3-etler').append(d); etL.push({ d, f }); }
    const dar = () => { const k = $('hy3'); return !!k && k.clientWidth < 620; }; // telefonda seçenekler sahnenin üstünde değil, altta düğme olarak
    let al = { sol: 0, sag: 0, alt: 0, ust: 0 };
    function kare() { const k = $('hy3'); if (!k || !D) return; if (etL.length) { const g = k.clientWidth, l = etL.map((e) => { const p = D.ekran(...e.f()), b = e.d.firstElementChild.offsetWidth / 2 + 4; return { d: e.d, b, x: Math.max(al.sol + b, Math.min(g - al.sag - b, p[0])), y: Math.max(al.ust + 6 + e.d.firstElementChild.offsetHeight, p[1]) }; }); if (etL.length === 5) { l.sort((a, b) => a.x - b.x).forEach((e, i) => { const o = l[i - 1]; if (o && e.x - e.b < o.x + o.b + 2 && Math.abs(e.y - o.y) < 46) e.y = o.y + (o.alt ? -48 : 48), e.alt = !o.alt; }); } l.forEach((e) => { e.d.style.transform = 'translate(' + e.x.toFixed(1) + 'px,' + e.y.toFixed(1) + 'px)'; }); }
        if (D.mod === 'dis') { const z = performance.now() / 1000; D.hayaletler.forEach((h) => { if (h.gez) h.git(h.gez.x + Math.sin(z * .5 + h.gez.i * 2.1) * 1.7, h.gez.y + Math.cos(z * .7 + h.gez.i * 2) * .8, h.gez.z); }); } }
    function alan() {
        const k = $('hy3'); if (!k) { kapat(); return; } const r = k.getBoundingClientRect(); if (!r.width) return; const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, sol = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20 && q.bottom > r.top && q.top < r.bottom) { if (q.width < r.width * .6) { if ((q.left + q.right) / 2 > (r.left + r.right) / 2) sag = Math.max(0, r.right - q.left); else sol = Math.max(0, q.right - r.left); } else alt = Math.max(0, Math.min(r.height * .6, r.bottom - q.top)); }
        const u = $('hy3-ust'); al = { sol, sag, alt, ust: u ? u.offsetTop + u.offsetHeight + ($('hy3-kim') && !$('hy3-kim').hidden && r.width < 860 ? 0 : 0) : 60 }; k.style.setProperty('--sag', sag + 'px'); k.style.setProperty('--sol', sol + 'px'); k.style.setProperty('--alt', alt + 'px'); if (D) D.kenar(sol, sag, alt);
    }
    function ust() {
        const e = $('hy3-ust'); if (!e) return; const s = S(), v = konagim(), od = s.faz === 'oda' || s.faz === 'temiz' || s.faz === 'sabah', k = od ? kalan(s) : [], p = od && s.h[0].pat;
        const im = [s.faz, s.oda, od && s.h.map((h) => h.can).join(), s.seri, s.maks, v.temiz.length, v.pat, kal().zor, oynar].join('|'); if (e._im !== im) { e._im = im;
            const say = od ? (p ? (k.length ? 'Patronun ' + k[0].can + ' kalbi kaldı' : 'Patron yakalandı') : k.length ? k.length + ' hayalet kaldı' : 'Hepsi yakalandı') : v.temiz.length + ' / 12 oda aydınlık', gk = s.maks - s.seri;
            e.innerHTML = '<button type="button" class="yer" id="hy3-harita"><b>' + kacis(od ? odaAd(s.oda) : 'Hayalet Konağı') + '</b><small>' + say + '</small></button>' + (s.faz === 'oda' ? '<div class="gece' + (gk <= 1 ? ' az' : '') + '"><i style="--q:' + (s.seri / s.maks) + '"></i><span>' + (gk > 0 ? 'Sabaha <b>' + gk + '</b> seri' : 'Sabah oldu') + '</span></div>' : '<div class="bosluk"></div>') + (oynar ? '<button type="button" class="ana" id="hy3-gec">⏭ Geç</button>' : '<button type="button" id="hy3-zor">' + DZ[kal().zor].ad + '</button><button type="button" id="hy3-nasil" aria-label="Nasıl oynanır">?</button><button type="button" id="hy3-menu" aria-label="Diğer">⋯</button>'); }
        const a = aktif(); K.kim($('hy3-kim'), { goster: !!a && s.faz === 'oda' && !oynar && !dar(), tema: 'hayalet', alt: (x) => 'iyi ok: ' + esikOf(x) + (esikOf(x) < 10 ? ' ve üstü' : ''), secAc: kimAc, sonra: () => hylGuncelle() });
    }
    const esikOf = (s) => { try { return _hylIc.esikFor({ zor: kal().zor }, s); } catch (e) { return 7; } };

    /* pencereler */
    function pen(h, sinif) { penKapa(); const u = $('hy3'); if (!u) return null; const d = document.createElement('div'); d.className = 'hy3-pen ' + (sinif || ''); d.id = 'hy3-pen'; d.innerHTML = '<div>' + h + '</div>'; u.appendChild(d); return d; } function penKapa() { const d = $('hy3-pen'); if (d) d.remove(); } const TAMAM = '<button type="button" class="tamam" data-kapa="1">Tamam</button>';
    const kimAc = () => { const s = S(), d = pen(K.secHTML((x) => !!s.atan[kim(x)], (x) => s.katki[kim(x)] ? s.katki[kim(x)] + ' 👻' : '', 'hayalet') + TAMAM); if (d) K.secBagla(d, () => { penKapa(); hylGuncelle(); }); };
    const GH = (x, y, o, r) => '<g transform="translate(' + x + ' ' + y + ') scale(' + o + ')"><path d="M-30 34V-8a30 30 0 0 1 60 0v42l-10-9-10 9-10-9-10 9-10-9z" fill="' + r + '"/><ellipse cx="-11" cy="-8" rx="8" ry="10" fill="#fff"/><ellipse cx="11" cy="-8" rx="8" ry="10" fill="#fff"/><circle cx="-10" cy="-6" r="4.5" fill="#1c1230"/><circle cx="12" cy="-6" r="4.5" fill="#1c1230"/><ellipse cx="0" cy="12" rx="7" ry="5" fill="#1c1230"/></g>', SVG = (i) => '<svg viewBox="0 0 200 130" aria-hidden="true">' + i + '</svg>';
    const KAV = (x, r) => '<rect x="' + (x - 22) + '" y="38" width="44" height="78" rx="12" fill="#d5e8fb" stroke="#8aa8cc" stroke-width="3"/><rect x="' + (x - 19) + '" y="26" width="38" height="14" rx="4" fill="#c8663a"/>' + GH(x, 80, .5, r);
    function nasil() {
        const s = S(), e = aktif() ? esikOf(aktif()) : 7; soyle('kural3');
        pen('<h2>Odada hayaletler saklanıyor</h2><ol class="uc"><li>' + SVG(GH(100, 44, .95, '#cda6ff') + '<rect x="52" y="62" width="96" height="60" rx="8" fill="#7a4420"/><rect x="52" y="62" width="96" height="14" rx="6" fill="#9a5a2c"/><rect x="91" y="68" width="18" height="20" rx="4" fill="#e2ac3c"/><path d="M160 60q12 14 0 28M172 50q22 24 0 48M40 60q-12 14 0 28M28 50q-22 24 0 48" fill="none" stroke="#7a4fc0" stroke-width="6" stroke-linecap="round"/>') + '<b>1. Bekleyenler bulur</b><span>Ses hangi eşyadan geldi? Hep birlikte gösterin.</span></li><li>' + SVG('<circle cx="120" cy="65" r="58" fill="#ffe08a"/>' + GH(120, 62, 1.1, '#5fc9a0') + '<path d="M6 65h62" stroke="#1c1230" stroke-width="6" stroke-linecap="round"/><path d="M60 52l20 13-20 13z" fill="#1c1230"/><path d="M6 65l-4-11h14l8 11-8 11H2z" fill="#e0455a"/>') + '<b>2. Atan yakalar</b><span>İyi ok yakalar. Zayıf okta hayalet başka eşyaya kaçar.</span></li><li>' + SVG(KAV(45, '#cda6ff') + KAV(100, '#5fc9a0') + KAV(155, '#ff9fc6')) + '<b>Kavanozlar dolunca</b><span>Işıklar yanar, oda sizin olur. Sabah olmadan yetişin.</span></li></ol><p class="ince">İyi ok herkesin kendi seviyesine göre' + (aktif() ? ' (' + kacis(ilkAd(aktif().ad)) + ' için ' + e + ' ve üstü)' : '') + '. Bekleyenler doğru bulursa hayalet şaşırır, zayıf ok bile yakalar.</p><button type="button" class="tamam" data-kapa="1">Anladık, başla</button>', 'nasil');
    }
    function zorAc() { const z = kal().zor; pen('<h2>Zorluk</h2><div class="men">' + Object.keys(DZ).map((k) => '<button type="button" data-zor="' + k + '" class="' + (k === z ? 'on' : '') + '">' + DZ[k].ad + '<small>' + DZ[k].k + '</small></button>').join('') + '</div><p class="ince">Sıradaki odada başlar.</p>' + TAMAM); }
    function menu() { const v = konagim(), d = !Object.keys(S().atan).length && konaklar().length; pen('<h2>Hayalet Avcıları</h2><div class="men"><button type="button" data-is="album">Hayalet albümü<small>' + Object.keys(kal().album).length + ' / ' + (HYLK.LISTE.length + HYLK.BOS.length) + ' hayalet</small></button><button type="button" data-is="konak">Konağa bak<small>' + v.temiz.length + ' / 12 oda aydınlık</small></button>' + (S().faz === 'oda' ? '<button type="button" data-is="kor">Başka kapı seç</button>' : '') + (d ? '<button type="button" data-is="sinif">Bu bizim konağımız değil</button>' : '') + '<button type="button" data-is="yeni">Konağa baştan başla<small>Bütün odalar yeniden kararır, albüm kalır</small></button><button type="button" data-is="ses">' + (sesAcik() ? 'Sesi kapat' : 'Sesi aç') + '</button><button type="button" data-is="2b">Sade görünüm<small>Bilgisayar zorlanıyorsa eski iki boyutlu oyun</small></button></div>' + TAMAM); }
    const portre = (h, yok) => { const c = document.createElement('canvas'); c.width = c.height = 132; const x = c.getContext('2d'); x.translate(66, 74); x.scale(1.02, 1.02); if (yok) x.filter = 'brightness(0) opacity(.45)'; HYLK.ciz(x, h, 300, {}); return c; };
    function album() { const A = kal().album, l = HYLK.LISTE.concat(HYLK.BOS), d = pen('<h2>Hayalet albümü</h2><p>' + l.filter((h) => A[h.id]).length + ' / ' + l.length + ' hayalet yakalandı</p><div class="alb"></div>' + TAMAM); if (!d) return; const g = d.querySelector('.alb'); l.forEach((h) => { const s = document.createElement('span'); s.append(portre(h, !A[h.id])); const b = document.createElement('b'); b.textContent = A[h.id] ? h.ad : '?'; const i = document.createElement('small'); i.textContent = A[h.id] ? (h.tur === 'bos' ? 'Patron' : HUY[huyOf(h.id)] ? HUY[huyOf(h.id)].ad : h.tur === 'zirh' ? 'Zırhlı' : 'Saklanmayı sever') : ''; s.append(b, i); g.append(s); }); }
    function sinifAc() { const l = konaklar(); pen('<h2>Hangisi bizim konağımız?</h2><div class="men">' + l.map((q) => '<button type="button" data-konak="' + q.id + '" class="' + (q.id === S().sinif ? 'on' : '') + '">' + (q.v.temiz || []).length + ' / 12 oda<small>' + (q.v.uye || []).slice(0, 6).map((u) => kacis(ilkAd(u.split('|')[1] || ''))).join(', ') + '</small></button>').join('') + '<button type="button" data-konak="yeni">Yeni konak<small>Bütün odalar karanlık başlar</small></button></div>' + TAMAM); }
    function konakSec(id) { const s = S(), b = liste().map(kim), e = s.sinif && s.sinif !== id && konakAl(s.sinif); if (e) { e.uye = (e.uye || []).filter((k) => b.indexOf(k) === -1); konakYaz(s.sinif, e); } s.sinif = id === 'yeni' ? null : id; s.elle = true; s.kapilar = null; s.faz = 'konak'; kaydet(); penKapa(); ciz(); }
    function yeniSor() { penKapa(); if (typeof onayIste === 'function') onayIste('Konak yeniden kararsın mı? Aydınlattığınız odalar baştan başlar, albüm kalır.', yeniKonak); else yeniKonak(); }
    function yeniKonak() { const s = S(); if (s.sinif) konakIsle((v) => { v.temiz = []; v.pat = 0; v.dost = []; }); const a = s.atan, t = s.toplamOk, k = s.katki, id = s.sinif; _S = Object.assign(bosS(), { atan: a, toplamOk: t, katki: k, sinif: id }); kaydet(); ciz(); }
    function tik(e) {
        const b = e.target.closest ? e.target.closest('button') : null; if (!b) { if (e.target.id === 'hy3-pen') { sus(); return penKapa(); } if (D && e.target.tagName === 'CANVAS' && e.target.className === 'hy3-cv') { const i = D.isabet(e.clientX, e.clientY); if (i != null) { if (D.mod === 'kor') kapi(i); else if (cevap) cevap(i); } } return; }
        if (b.dataset.kapa) { sus(); return penKapa(); } if (b.dataset.zor) { const k = kal(); k.zor = b.dataset.zor; kalYaz(k); penKapa(); return ust(); } if (b.dataset.konak) return konakSec(b.dataset.konak);
        const m = { 'hy3-harita': () => { if (!oynar) konakCiz(); }, 'hy3-zor': zorAc, 'hy3-nasil': nasil, 'hy3-menu': menu, 'hyl-yeni-btn': yeniSor, 'hy3-gec': () => { if (_atla) _atla(); } }[b.id] || { album, sinif: sinifAc, yeni: yeniSor, konak: () => { penKapa(); konakCiz(); }, kor: () => { penKapa(); const s = S(); s.kapilar = null; s.faz = 'kor'; kaydet(); ciz(); }, ses: () => { try { localStorage.setItem('dag_hyl_ses', sesAcik() ? '0' : '1'); } catch (x) { } sus(); menu(); }, '2b': () => { try { localStorage.setItem('dag_hy_2b', '1'); } catch (x) { } kapat(); ESKI.kur(); ucDugme(); gerilim(); } }[b.dataset.is]; if (m) m();
    }
    // eski görünümde: 3B'ye dönüş düğmesi
    function ucDugme() { const p = panel(); if (!p || !ikiB() || !uygun() || $('hy3-don')) return; const b = dg('3B görünüm', () => { try { localStorage.removeItem('dag_hy_2b'); } catch (e) { } window.hylSahneKur(); gerilim(); }); b.id = 'hy3-don'; css(); p.appendChild(b); }
    const gerilim = () => { try { if (typeof kmOyunGerilimTazele === 'function') kmOyunGerilimTazele('hayalet'); } catch (e) { } };
    async function perde(f) { const p = $('hy3-perde'); if (!p) return; p.style.opacity = 1; await bekle(420); try { f(); } finally { await bekle(110); p.style.opacity = 0; } }

    /* ---------- KONAK ve KORİDOR ---------- */
    function temizle3() { tur++; gorevde = false; cevap = null; etTemiz(); bandKapa(); dugme(); soz(''); D.odakla(null); D.isik(null); }
    async function konakCiz() {
        if (!D) return; temizle3(); const t = tur; await perde(() => {
            if (!canli(t)) return; D.hayTemizle(); H = []; D.gec('dis'); const v = konagim(), n = v.temiz.length, tam = n >= 12 && v.pat >= 4; Object.keys(D.pencere).forEach((k) => D.pencere[k].forEach((q) => { q.h = k === 'kral' ? (v.pat >= 4 ? 1 : v.pat * .22) : v.temiz.indexOf(k) >= 0 ? 1 : 0; }));
            const pl = v.temiz.map((k) => D.pencere[k] && D.pencere[k][0]).filter(Boolean); if (pl.length) v.dost.slice(-10).forEach((id, i) => { const q = pl[i % pl.length], h = D.hayalet(id); h.mutlu = 1; h.hiz = 1.4; h.koy(q.wx, q.wy, q.wz + .6).goster(.72); h.gez = { x: q.wx, y: q.wy + (i % 3 - 1) * .3, z: q.wz + 1.4 + (i % 4) * .5, i }; });
            const od = S().faz === 'oda' || S().faz === 'sabah'; soz(tam ? 'Konak artık sizin!' : n ? n + ' oda aydınlık' : 'Konak karanlık', tam ? 'Bütün hayaletler dost oldu.' : n ? 'Yakaladığınız hayaletler artık dostunuz. Işıklar gelecek derste de yanacak.' : 'Hayaletleri yakalayın, odaları tek tek aydınlatın.');
            dugme(dg(od ? 'Odaya dön' : tam ? 'Yeni konak' : 'Konağa gir', () => { const s = S(); if (!od) { if (tam) konakIsle((w) => { w.temiz = []; w.pat = 0; w.dost = []; w.sezon = (w.sezon || 1) + 1; }); s.faz = 'kor'; kaydet(); } ciz(); }, 'ana buyuk')); ust();
        });
    }
    async function korCiz() {
        temizle3(); const t = tur; await perde(() => {
            if (!canli(t)) return; D.hayTemizle(); H = []; const l = kapilar(), p = l[0] === 'kral'; D.korKur(l); D.camHiz(2.6); D.gec('kor'); S3.uu(); soyle(p ? 'patron' : 'kapi3'); soz(p ? 'Patron uyandı!' : 'Hangi kapı?', p ? HYLK.bul(PATRON[konagim().pat % 4]).ad + ' Kule’de bekliyor. Kapıya dokunun.' : 'Sınıf seçsin, kapıya dokunun.');
            if (dar()) dugme(...l.map((id, i) => dg(kacis(odaAd(id)), () => { dugme(); kapi(i); }, 'ana kp'))); else l.forEach((id, i) => et(dg(kacis(odaAd(id)), () => kapi(i), 'kp'), () => [D.kapi[i].x, .5, .3])); ust();
        });
    }
    async function kapi(i) { if (!D || D.mod !== 'kor' || D.kapi[i].hu) return; const t = tur, o = kapilar()[i]; etTemiz(); bandKapa(); D.kapi[i].hu = 1; S3.gicir(); odaKurS(o); await bekle(850); if (!canli(t)) return; D.camHiz(2.2); D.odakla({ kapi: i }); await bekle(900); if (canli(t)) ciz(); }

    /* ---------- ODA ---------- */
    async function odaCiz() {
        temizle3(); const t = tur, s = S(), son = s.faz !== 'oda'; oynar = false; await perde(() => { if (!canli(t)) return; odaDiz(); ust(); if (!son) soz(odaAd(s.oda), 'Gözler karanlığa alışıyor'); }); if (!canli(t)) return;
        if (s.faz === 'temiz') return temizSon(true); if (s.faz === 'sabah') return sabahSon(); await bekle(500); if (canli(t)) siradaki();
    }
    function odaDiz() { const s = S(); D.hayTemizle(); D.yak(s.faz === 'temiz'); D.odaKur(s.oda, s.h[0].pat ? 1 : s.h.length, s.sira); D.camHiz(2.6); D.odakla(null); D.gec('oda'); H = s.h.map((h) => D.hayalet(h.id)); diz(); }
    // durumdan ekrana (animasyonsuz): Geç, geri al, takılma sonrası
    function diz() {
        const s = S(); D.yerles(s.sira); let k = 0; s.h.forEach((h, i) => { const o = H[i]; if (!o) return; o.yol = null; o.don = 0; o.korku = 0; o.mutlu = 0; o.kapat = false; o.uyur = false; o.hOlc = undefined;
            if (h.yak) { const kv = D.kavNoz[k++]; if (!kv) return; o.koy(kv.x, kv.y, kv.z).goster(h.pat ? .34 : kv.b); } else { const c = D.cikYer(h.yer); o.koy(c[0], c[1] - .8, c[2] - .7).gizle(); if (h.gor) cik(h, false); } });
        D.esya.forEach((e, i) => { if (!s.h.some((h) => h.gor && !h.yak && h.yer === i)) e.hu = 0; e.dans = 0; });
    }
    const O = (h) => H[S().h.indexOf(h)];
    function cik(h, kor) { h.gor = true; const o = O(h), c = D.cikYer(h.yer), e = D.esya[h.yer]; o.uyur = !!h.uyur; if (!h.uyur) e.hu = Math.max(e.hu, .55); o.korku = kor ? 1 : 0; o.hiz = 6; o.git(c[0], c[1], c[2]).goster(h.pat ? 1.35 : 1); setTimeout(() => { if (!h.yak) o.korku = 0; }, 900); }
    function saklan(h) { const o = O(h), c = D.cikYer(h.yer); o.uyur = false; o.git(c[0], c[1] - .7, c[2] - .8).gizle(); D.esya.forEach((e) => { e.hu = 0; }); }

    /* 1. BEKLEYENLER BULUR */
    function siradaki() { const s = S(); if (!D || D.mod !== 'oda' || s.faz !== 'oda' || oynar || gorevde) return; const h = hed(s); if (!h) return; if (s.bulundu) { if (!h.gor || !O(h).g.visible) cik(h); return atanSirasi(); } gorevde = true; dene(gorev(tur, h)).then(() => { gorevde = false; }); }
    function atanSirasi() {
        const s = S(), h = hed(s), a = aktif(); if (!h || s.faz !== 'oda') return; D.odakla(null); D.isik(h.yer); etTemiz(); dugme(); const b = document.createElement('b'); b.textContent = adOf(h) + (h.canTop > 1 ? ' ' + '♥'.repeat(h.can) : ''); et(b, () => { const o = O(h); if (!o) return [0, 2, 0]; const p = o.g.position; return [p.x, p.y + 1.45 * (h.pat ? 1.35 : 1), p.z]; });
        soz(a ? ilkAd(a.ad) + ' atıyor' : 'Atış sırası', h.uyur ? 'İyi ok yakalar. Iska gürültü yapar, ' + adOf(h) + ' uyanır!' : h.saskin ? adOf(h) + ' şaşırdı! Zayıf ok bile ' + (h.can > 1 ? 'işler.' : 'yakalar.') : (a ? esikOf(a) + ' ve üstü ' : 'İyi ok ') + (h.can > 1 ? 'bir kalbini götürür.' : 'yakalar') + (h.can > 1 ? '' : ', zayıf okta kaçar.'), 2); ust();
    }
    function secenek(f, t) { etTemiz(); bandKapa(); D.odakla({ genis: 1 }); return new Promise((r, red) => { cevap = (i) => { cevap = null; clearInterval(z); etTemiz(); D.odakla(null); r(i); }; const z = setInterval(() => { if (!canli(t)) { clearInterval(z); red(new Dur()); } }, 300); if (dar()) dugme(...D.esya.map((e, i) => ({ i, yr: e.yr })).sort((a, b) => a.yr - b.yr).map((q) => dg(kacis(D.esya[q.i].ad), () => { dugme(); if (cevap) cevap(q.i); }, 'ana sc'))); else [0, 1, 2, 3, 4].forEach((i) => et(dg(kacis(D.esya[i].ad), () => cevap && cevap(i)), () => { const e = D.esya[i]; return [e.g.position.x, e.boy + .3, e.g.position.z]; })); if (f) f(); }); }
    async function gorev(t, h) {
        while (!gorunur()) await ara(400, t); etTemiz(); dugme(); D.isik(null); const s = S(), ad = adOf(h), z = DZ[s.zor] || DZ.normal; h.saskin = false; const huy = h.pat ? (s.seri % 2 ? 'sakaci' : '') : h.huy;
        const bitti = () => { s.bulundu = true; h.gor = true; s.sira = D.esya.map((e) => e.yr); kaydet(); };
        if (huy === 'uykucu') { soz('Bekleyenler: sessiz olun!', ad + ' uyuyor. Gürültü yaparsak uyanır.', 1); soyle('uyku'); O(h).sal = .4; cik(h); D.isik(h.yer, .6); band('Şşşt! ' + ad + ' uyuyor', '', 2200); await ara(2400, t); bitti(); }
        else if (huy === 'sakaci') {
            soz('Bekleyenler: gözünüzü ayırmayın!', ad + ' saklanacak, sonra eşyaları karıştıracak.', 1); soyle('saka'); D.odakla({ genis: 1 }); cik(h); S3.hop(); band(ad + ' burada!', 'Saklandığı yer: ' + D.esya[h.yer].ad, 2200); await ara(2300, t); saklan(h); S3.kap(); await ara(900, t); let son = -1;
            for (let i = 0; i < z.kar; i++) { let a = i % 2 === 0 ? h.yer : sec([0, 1, 2, 3, 4]), b; do b = sec([0, 1, 2, 3, 4]); while (b === a || (b === son && Math.random() < .7)); son = a; S3.hop(); await D.degis(a, b, z.hiz); if (!canli(t)) throw new Dur(); const A = D.esya[a].yr; D.esya[a].yr = D.esya[b].yr; D.esya[b].yr = A; s.sira = D.esya.map((e) => e.yr); await ara(80, t); }
            kaydet(); soz(ad + ' hangisinde?', 'Bekleyenler göstersin, eşyaya dokunun.', 1); await ortaya(await secenek(null, t), h, t); bitti();
        } else if (huy === 'utangac') {
            soz('Bekleyenler: gözlerinizi kapatın!', ad + ' utangaç, bakınca çıkmaz.', 1); soyle('utan'); D.odakla({ genis: 1 }); await ara(1500, t); for (const n of [3, 2, 1]) { band(String(n), 'Gözler kapalı', 0); S3.say(); await ara(1000, t); } bandKapa(); O(h).kapat = true; h.saskin = true; cik(h); D.isik(h.yer, .5); S3.uu(); band(ad + ' çıktı!', 'Gözlerinizi açın, o da şaşırdı', 2200); bitti(); await ara(1300, t); O(h).kapat = false; await ara(700, t); D.odakla(null);
        } else {
            const e = D.esya[h.yer], cal = () => { (SES[e.tid] || SES.varil)(); D.esya.forEach((q) => { q.sal = Math.max(q.sal, .25); }); }; D.odakla({ genis: 1 }); soz('Bekleyenler: dinleyin!', ad + ' bir eşyada saklı. Bu ses hangisinden geliyor?', 1); soyle('dinle'); band('Şşşt! Dinleyin', '', 1600); await ara(KLIP.indexOf('dinle') >= 0 && sesAcik() ? 2100 : 1100, t); cal(); await ara(1700, t); const i = await secenek(() => { const b = dg('Tekrar çal', cal); if (dar()) $('hy3-dug').append(b); else dugme(b); }, t); dugme(); await ortaya(i, h, t); bitti();
        }
        if (!canli(t)) throw new Dur(); atanSirasi();
    }
    async function ortaya(i, h, t) { // bilseler de bilemeseler de hayalet çıkar; bilirlerse şaşırır
        D.isik(i); await ara(420, t); const bil = i === h.yer, ad = adOf(h); if (bil) { h.saskin = true; S3.temiz(); soyle('bildi'); const p = D.cikYer(i); D.parca(p[0], p[1], p[2], ['#ffe27a', '#fff'], 26, 4); } else { D.esya[i].sal = .7; S3.bos(); await ara(350, t); D.isik(h.yer); } cik(h, true); band(bil ? 'Bildiniz!' : 'Hihihi, buradayım!', bil ? ad + ' şaşırdı, kolay yakalanır' : ad + ': ' + D.esya[h.yer].ad, 2000); await ara(1700, t);
    }

    /* 2. ATAN YAKALAR */
    let _atla = null, _hz = 1; const uc = (o, sn, f) => new Promise((r) => { o.yol = { u: 0, s: 1 / Math.max(.2, sn * _hz), bit: r, f }; }), eg = (u) => u * u * (3 - 2 * u);
    async function kac(h, o, yer, t, bas) { const ad = adOf(h); S3.kacti(); band(bas || ad + ' kaçtı!', 'Yeni yeri: ' + D.esya[yer].ad, 1500); D.esya.forEach((e) => { e.hu = 0; }); const p = o.g.position, a = [p.x, p.y, p.z], c = D.cikYer(yer); o.uyur = false; o.korku = 1; D.isik(yer); await uc(o, 1, (u, q) => { const e = eg(u); q.set(a[0] + (c[0] - a[0]) * e, a[1] + (c[1] - a[1]) * e + Math.sin(u * Math.PI) * 1.2, a[2] + (c[2] - a[2]) * e + Math.sin(u * Math.PI) * 1.4); }); if (!canli(t)) throw new Dur(); D.esya[yer].sal = .6; D.esya[yer].hu = .55; o.git(c[0], c[1], c[2]); await ara(350 * _hz, t); o.korku = 0; }
    async function oynat(ev, s, a, t) {
        const S0 = S(), ad0 = a; let gen = -1;
        for (const e of ev) {
            const h = e.i != null ? S0.h[e.i] : null, o = e.i != null ? H[e.i] : null, ad = h ? adOf(h) : '';
            if (e.t === 'cik') { const i = S0.h.findIndex((x) => x.id === e.id), q = S0.h[i], c = D.cikYer(e.yer), w = H[i]; w.hiz = 6; w.uyur = false; w.git(c[0], c[1], c[2]).goster(q.pat ? 1.35 : 1); D.esya[e.yer].hu = .55; D.isik(e.yer); S3.uu(); band(adOf(q) + ' çıktı!', '', 900); await ara(850 * _hz, t); continue; }
            if (e.p != null) { S3.fener(); D.patla(e.t === 'yakala' || e.t === 'vur' ? 1 : .4); await ara(260 * _hz, t); }
            if (e.t === 'yakala') {
                o.uyur = false; o.korku = 1; o.sal = 1; D.patla(1); D.sars(.6); S3.yakala(); const p = o.g.position; D.parca(p.x, p.y, p.z + .3, ['#ffe27a', '#ffffff', o.H.r], 46, 5); band(ad + ' yakalandı!', ad0 + (e.sas ? ': şaşkın hayaleti kaptı' : ': ' + e.p + ' puan'), 2000); const kv = D.kavNoz[e.kav] || D.kavNoz[0], x0 = p.x, y0 = p.y, z0 = p.z, son = h.pat ? .34 : kv.b; o.don = 14; await ara(380 * _hz, t);
                await uc(o, .9, (u, q) => { const k = eg(u), a2 = u * 13, r2 = Math.sin(u * Math.PI) * .7; q.set(x0 + (kv.x - x0) * k + Math.cos(a2) * r2, y0 + (kv.y + .6 - y0) * k + Math.sin(u * Math.PI) * 1.5 + Math.sin(a2) * r2 * .5, z0 + (kv.z - z0) * k); if (u > .45) o.hOlc = son; }); if (!canli(t)) throw new Dur(); o.don = 0; o.korku = 0; o.sal = .3; o.git(kv.x, kv.y, kv.z, 9).goster(son); S3.kap(); D.parca(kv.x, kv.y + .5, kv.z, ['#bfe0ff', '#fff'], 14, 2); D.esya.forEach((q) => { q.hu = 0; }); await ara(320 * _hz, t);
            } else if (e.t === 'vur') { o.korku = 1; o.sal = 1; D.sars(.5); S3.kap(); const p = o.g.position; D.parca(p.x, p.y, p.z + .3, ['#ff8aa0', '#ffffff'], 30, 4); if (h.pat) await kac(h, o, e.yer, t, 'Tam isabet! ' + e.can + ' kalp kaldı'); else { if (o.zirhDus) o.zirhDus(); band('Zırhı düştü!', 'Bir iyi ok daha yakalar', 1500); await ara(1100 * _hz, t); o.korku = 0; } }
            else if (e.t === 'kac') await kac(h, o, e.yer, t);
            else if (e.t === 'duymadi') { band('Zayıf ok', ad + ' duymadı, uyuyor', 1400); S3.bos(); await ara(1100 * _hz, t); }
            else if (e.t === 'uyandi') { S3.iska(); D.sars(.5); D.esya.forEach((q) => { q.sal = .6; }); band('Tangır tungur!', ad + ' uyandı!', 1400); o.uyur = false; o.sal = 1; o.korku = 1; await ara(1000 * _hz, t); await kac(h, o, e.yer, t); }
            else if (e.t === 'iska') { S3.iska(); band('Iska', ad + ' kıkırdıyor', 1200); o.mutlu = 1; await ara(950 * _hz, t); o.mutlu = 0; }
            else if (e.t === 'saklan') { const c = D.cikYer(h.yer); if (h.uyur) await ara(200, t); else { S3.hop(); o.git(c[0], c[1] - .7, c[2] - .8).gizle(); D.esya.forEach((q) => { q.hu = 0; }); D.isik(null); await ara(550, t); } }
            else if (e.t === 'temiz') { await temizSon(false); }
            else if (e.t === 'sabah') { sabahSon(); await ara(1200, t); }
        }
    }
    async function temizSon(hemen) {
        const s = S(), t = tur, v = konagim(), pat = s.h[0].pat, tam = v.temiz.length >= 12 && v.pat >= 4; etTemiz(); soz(pat ? adOf(s.h[0]) + ' yakalandı!' : odaAd(s.oda) + ' temiz!', tam ? 'Bütün konak aydınlık!' : 'Hayaletler artık dostunuz.'); D.odakla({ genis: 1 }); D.isik(null); if (!hemen) await ara(400, t); D.yak(true); if (!hemen) { S3.temiz(); soyle(tam ? 'final' : 'temiz'); band('Işıklar yandı!', '', 2400); } D.esya.forEach((e) => { e.hu = 0; }); if (!hemen) await ara(1100, t);
        const n = s.h.length; s.h.forEach((h, i) => { const o = H[i]; o.uyur = false; o.mutlu = 1; o.sal = 1; o.korku = 0; o.hiz = 2.4; o.git((i - (n - 1) / 2) * Math.min(2.3, 8 / n), 1.75, 3).goster(pat ? 1.3 : n > 4 ? .68 : .82); }); if (!hemen) { S3.kap(); S3.dan(); for (let i = 0; i < 5; i++) D.parca((i - 2) * 2, 3.6, 2, ['#ffd45a', '#ff7d9c', '#7ad0ff', '#8ff0a8'], 30, 5); } D.esya.forEach((e) => { e.dans = 1; }); band('Artık dostuz!', s.h.map(adOf).join(', '), 0);
        dugme(dg('Konağa bak', () => { S().faz = 'konak'; kaydet(); konakCiz(); }), dg(tam ? 'Bitti!' : 'Sıradaki kapı', () => { S().faz = tam ? 'konak' : 'kor'; kaydet(); ciz(); }, 'ana')); oynar = false; ust(); if (!hemen) await ara(900, t);
    }
    function sabahSon() { const s = S(), k = kalan(s), y = s.h.length - k.length; etTemiz(); D.isik(null); soz('Sabah oldu!', k.length && k[0].pat ? 'Patron ' + k[0].can + ' kalple kaçtı. Kaldığı yerden devam.' : (y ? y + ' kavanoz sizde kaldı. ' : '') + 'Kalan ' + k.length + ' hayalet için yeniden deneyin.'); band('Sabah oldu!', 'Kalanlar pencereden kaçtı', 2600); S3.uu(); soyle('gece'); s.h.forEach((h, i) => { if (h.yak) return; const o = H[i]; o.uyur = false; o.goster(.7); o.hiz = 2; o.git(i % 2 ? 4.1 : -4.1, 3.6, -1.7); setTimeout(() => o.gizle(), 1100); }); oynar = false; dugme(dg('Başka kapı', () => { const q = S(); q.kapilar = null; q.faz = 'kor'; kaydet(); ciz(); }), dg('Yeniden dene', () => { odaKurS(S().oda, true); ciz(); }, 'ana')); ust(); }

    /* ---------- DIŞARIYA ---------- */
    function ciz() { const s = S(); if (!D) return; _atla = null; if (s.faz === 'konak') konakCiz(); else if (s.faz === 'kor') korCiz(); else dene(odaCiz()); }
    function kapat() { tur++; clearInterval(_olc); clearTimeout(_bz); sus(); oynar = false; _atla = null; cevap = null; H = []; if (D) { const d = D; D = null; try { d.kapat(); } catch (e) { } } }
    function eskiSinif() { const s = S(), a = Object.keys(s.atan); if (a.length < 3) return; const l = liste().map(kim); if (l.length && !a.some((k) => l.indexOf(k) >= 0)) { _S = bosS(); kaydet(); } } // sonraki dersin çocukları: kendi konakları
    window.hylSahneKur = function () {
        const p = panel(); if (!p) return; kapat(); if (!ucMu()) { ESKI.kur(); ucDugme(); return; } css(); K.css && K.css(); eskiSinif(); tur++;
        p.innerHTML = '<div class="hy3" id="hy3"><div class="hy3-golge"></div><div class="hy3-perde" id="hy3-perde"></div><div class="hy3-ust" id="hy3-ust"></div><div class="hy3-kim" id="hy3-kim" hidden></div><div id="hy3-etler"></div><div class="hy3-band" id="hy3-band" aria-live="polite"></div><button type="button" id="hyl-yeni-btn" hidden>Baştan</button><div class="hy3-alt"><div class="hy3-soz" id="hy3-soz" hidden><div id="hy3-adim" hidden><span id="hy3-a1">1. Bekleyenler bulur</span><span id="hy3-a2">2. Atan yakalar</span></div><b id="hy3-kim2"></b><p id="hy3-ne"></p></div><div class="hy3-dug" id="hy3-dug"></div></div></div>';
        const k = $('hy3'); p.onclick = tik;
        try { D = hylS3.kur(k, { koptu: () => { if ($('hy3')) window.hylSahneKur(); } }); } catch (e) { try { console.warn('hayalet 3B', e); } catch (x) { } bozuk = true; D = null; p.onclick = null; ESKI.kur(); gerilim(); return; }
        D.kareSonu = kare; D.gok = () => { if (gorunur()) S3.gok(); }; alan(); _olc = setInterval(alan, 500); ciz();
        try { const a = 'dag_km_kural_hayalet3'; if (localStorage.getItem(a) !== bugun() && (!navigator.webdriver || window.__hy3 === 'kural')) { localStorage.setItem(a, bugun()); nasil(); } } catch (e) { }
    };
    window.hylGuncelle = function () { if (!$('hy3')) { if (!$('hyl-cv') && ucMu()) return window.hylSahneKur(); const r = ESKI.guncelle.apply(null, arguments); ucDugme(); return r; } if (oynar) return; const s = S(); konagim(); ust(); if (s.faz === 'oda' && s.bulundu && !gorevde && D && D.mod === 'oda') atanSirasi(); };
    const EV_SURE = { cik: 900, yakala: 2300, vur: 2600, kac: 2000, duymadi: 1500, uyandi: 3200, iska: 1400, saklan: 700, temiz: 3200, sabah: 1500 };
    window.hylSeri = function (sp, i, kayit, done) {
        if (!$('hy3') && !ucMu()) return ESKI.seri.apply(null, arguments); let bit = false; const son = () => { if (!bit) { bit = true; try { done(); } catch (e) { } } };
        let s = S(); if (s.faz === 'konak' || s.faz === 'kor' || s.faz === 'temiz') { if (s.faz === 'konak' || s.faz === 'temiz') { const v = konagim(); if (v.temiz.length >= 12 && v.pat >= 4) konakIsle((w) => { w.temiz = []; w.pat = 0; w.dost = []; w.sezon = (w.sezon || 1) + 1; }); } odaKurS(kapilar()[0]); s.yeniOda = 1; } else if (s.faz === 'sabah') { odaKurS(s.oda, true); s.yeniOda = 1; }
        const yeniO = s.yeniOda || !D || D.mod !== 'oda'; delete s.yeniOda; tur++; const t = tur; gorevde = false; cevap = null; penKapa(); etTemiz(); dugme(); bandKapa(); if (D) { D.odakla(null); if (D.mod === 'oda' && !yeniO) { D.yerles(D.esya.map((e) => e.yr)); s.sira = D.esya.map((e) => e.yr); } }
        const oklar = (kayit || []).map((k) => okDeger(k.puan)), key = kim(sp), h0 = hed(s); if (h0 && !s.bulundu) h0.gor = false; const R = isle(s, oklar, esikOf(sp)); s.atan[key] = 1; if (R.kav) s.katki[key] = (s.katki[key] || 0) + R.kav;
        if (R.kav) { const k = kal(); R.ev.forEach((e) => { if (e.t === 'yakala') { const id = s.h[e.i].id; k.album[id] = (k.album[id] || 0) + 1; } }); kalYaz(k); }
        if (s.faz === 'temiz') konakIsle((v) => { if (s.oda === 'kral') v.pat++; else if (v.temiz.indexOf(s.oda) === -1) v.temiz.push(s.oda); s.h.forEach((h) => { v.dost = v.dost.filter((x) => x !== h.id).concat([h.id]); }); if (!s.dersYaz) { s.dersYaz = 1; v.ders = (v.ders || 0) + 1; } });
        s.kapilar = s.faz === 'temiz' ? null : s.kapilar; kaydet();
        if (!D || !gorunurSahne()) { son(); if (D) ciz(); return; }
        oynar = true; soz(ilkAd(sp.ad) + ' attı', oklar.join(' · '), 2); ust(); _hz = oklar.length > 3 ? .62 : 1; let kes; const kesP = new Promise((r) => { kes = r; }); _atla = () => kes(1);
        const top = R.ev.reduce((a, e) => a + (EV_SURE[e.t] || 1000), 0) * (_hz < 1 ? .8 : 1) + 5000; setTimeout(() => kes(2), Math.min(26000, top));
        const oyn = (async () => { if (yeniO) { const f = s.faz; await perde(() => { if (!canli(t)) return; const g = s.h.map((h) => [h.yak, h.gor]); s.h.forEach((h) => { h.gor = false; if (R.ev.some((e) => e.t === 'yakala' && s.h[e.i] === h)) h.yak = false; }); s.faz = 'oda'; odaDiz(); s.h.forEach((h, j) => { h.yak = g[j][0]; h.gor = g[j][1]; }); s.faz = f; }); await ara(250, t); } await oynat(R.ev, s, ilkAd(sp.ad), t); })();
        Promise.race([dene(oyn), kesP]).then((x) => { _atla = null; oynar = false; if (x && tur === t && D) { tur++; const f = S().faz; if (f === 'temiz' || f === 'sabah') { if (f === 'temiz') D.yak(true); etTemiz(); bandKapa(); diz(); if (f === 'temiz') dene(temizSon(true)); else sabahSon(); } else { etTemiz(); bandKapa(); diz(); } } son(); if ($('hy3')) { ust(); const u = tur; setTimeout(() => { if (u === tur) siradaki(); }, 350); } });
    };
    const gorunurSahne = () => { const k = $('hy3'); return !!k && k.offsetParent !== null && !document.hidden; };
    window.hylAnlik = function () { if (!ucMu()) return ESKI.anlik(); const s = S(); return { _3b: 1, s: JSON.stringify(s), kal: localStorage.getItem(KAN()), id: s.sinif, v: konakAl(s.sinif) }; };
    window.hylGeriYukle = function (k) {
        if (!k || !k._3b) return ESKI.geri(k); const s = S(), id = s.sinif; if (id && k.v && id === k.id) konakYaz(id, k.v); else if (id && id !== k.id) konakYaz(id, YENI()); // seri bu konağı yeni açmıştı: boşalır
        _S = JSON.parse(k.s); if (id && !k.id) _S.sinif = id; kaydet(); try { if (k.kal) localStorage.setItem(KAN(), k.kal); else localStorage.removeItem(KAN()); } catch (e) { } if ($('hy3') && D) { oynar = false; const h = _S.h && hed(_S); if (h && _S.faz === 'oda' && !_S.bulundu) h.gor = false; ciz(); }
    };
    window.hylSporcu = function (g, ad) { if (!ucMu()) return ESKI.sporcu(g, ad); const n = S().katki[g + '|' + ad]; return n ? '👻' + n : '-'; };
    window.hyl3Acik = ucMu;

    function css() {
        if ($('hy3-css')) return; const e = document.createElement('style'); e.id = 'hy3-css'; const F = '"Lilita One","Baloo 2",system-ui,sans-serif'; if (!$('ddk-font')) { const l = document.createElement('link'); l.id = 'ddk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Special+Elite&display=swap'; document.head.appendChild(l); }
        e.textContent = `.hy3{position:absolute;inset:0;overflow:hidden;background:#0b0a1c;color:#fff;font-family:Nunito,system-ui,sans-serif;--sag:0px;--sol:0px;--alt:0px;--z:rgba(20,12,40,.86)}.hy3-cv{position:absolute;inset:0;width:100%!important;height:100%!important;display:block;touch-action:manipulation}.hy3 button{font:inherit;cursor:pointer;touch-action:manipulation}.hy3 button:focus-visible{outline:3px solid #fff;outline-offset:2px}.hy3 [hidden]{display:none!important}
.hy3-golge{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,transparent 58%,rgba(6,3,20,.5))}.hy3-perde{position:absolute;inset:0;z-index:2;background:#07040f;opacity:0;pointer-events:none;transition:opacity .4s}
.hy3-ust{position:absolute;z-index:4;left:12px;right:12px;top:10px;display:flex;gap:8px;align-items:stretch}.hy3-ust>button{min-height:54px;min-width:54px;border:0;border-radius:16px;background:var(--z);color:#fff;font-weight:900;font-size:16px;padding:0 14px;white-space:nowrap}.hy3-ust .yer{text-align:left;line-height:1.14}.hy3-ust .yer b{display:block;font:400 clamp(18px,1.7vw,28px)/1.1 ${F}}.hy3-ust .yer small{font-size:clamp(14px,1.1vw,18px);color:#ffe08a}.hy3-ust>button.ana{background:#ffd45a;color:#1c1230}.hy3-ust .bosluk{flex:1}
.hy3-ust .gece{flex:1;min-width:0;background:var(--z);border-radius:16px;padding:0 16px;display:flex;align-items:center;gap:14px;font-weight:900;font-size:clamp(15px,1.3vw,21px);white-space:nowrap}.gece i{flex:1;height:clamp(12px,1.2vw,18px);border-radius:99px;background:linear-gradient(90deg,#ffb45a calc(var(--q)*100%),rgba(255,255,255,.18) 0)}.gece b{font:400 1.5em/1 ${F}}.gece.az span{color:#ffb45a}
.hy3-kim{position:absolute;z-index:3;left:12px;top:76px;font-size:clamp(5.4px,.56vw,9px);width:41em}
#hy3-etler{position:absolute;inset:0;z-index:3;pointer-events:none}.hy3 .et{position:absolute;left:0;top:0;white-space:nowrap;will-change:transform}.et>*{display:block;transform:translate(-50%,-100%);pointer-events:auto}.et b{pointer-events:none;background:var(--z);border-radius:12px;padding:4px 14px;font:400 clamp(16px,1.5vw,24px)/1.3 ${F};color:#ffe08a}
.et button,.hy3-dug button{border:0;border-radius:14px;min-height:46px;padding:6px clamp(9px,1.2vw,20px);background:#ffd45a;color:#1c1230;font-weight:900;font-size:clamp(14px,1.45vw,23px);box-shadow:0 4px 0 #b47a10}.et button:active,.hy3-dug button:active{box-shadow:0 1px 0 #b47a10}.et .kp{background:#fff;box-shadow:0 4px 0 #8b7bb8;padding:10px 20px;border-radius:18px}
.hy3-alt{position:absolute;z-index:4;left:0;right:0;bottom:0;padding:46px calc(var(--sag) + 16px) calc(var(--alt) + 14px) calc(var(--sol) + 16px);display:flex;flex-wrap:wrap;gap:10px 20px;align-items:center;justify-content:center;background:linear-gradient(transparent,rgba(8,4,22,.86) 46%);pointer-events:none}.hy3-alt>*{pointer-events:auto}.hy3-soz{flex:1 1 380px;max-width:820px}.hy3-soz b{display:block;font:400 clamp(24px,2.9vw,46px)/1.08 ${F}}.hy3-soz p{margin:3px 0 0;font-weight:800;font-size:clamp(16px,1.6vw,25px);line-height:1.25;color:#e9e1ff}
#hy3-adim{display:flex;gap:6px;margin-bottom:6px;flex-wrap:wrap}#hy3-adim span{font-weight:900;font-size:clamp(14px,1.25vw,19px);line-height:1.2;padding:5px 14px;border-radius:99px;background:rgba(255,255,255,.13);color:#c6bbea}#hy3-adim .on{background:#ffd45a;color:#1c1230}
.hy3-dug{display:flex;gap:10px;flex-wrap:wrap}.hy3-dug button{min-height:54px;background:#e4dcf7;box-shadow:0 4px 0 #857ba6}.hy3-dug .ana{background:#ffd45a;box-shadow:0 4px 0 #b47a10}.hy3-dug .buyuk{font-size:clamp(20px,2vw,30px);min-height:62px;padding:8px 34px}.hy3-dug:empty{display:none}
.hy3-band{position:absolute;z-index:4;left:var(--sol);right:var(--sag);top:clamp(84px,17%,190px);text-align:center;pointer-events:none;opacity:0;transform:translateY(-12px) scale(.95);transition:.22s;padding:0 12px;text-shadow:0 .06em 0 rgba(12,6,30,.9),0 0 .5em #0b0620}.hy3-band.on{opacity:1;transform:none}.hy3-band b{display:block;font:400 clamp(28px,4.6vw,84px)/1.05 ${F}}.hy3-band span{font-weight:900;font-size:clamp(17px,1.9vw,32px)}
.hy3-pen{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(6,3,18,.72);padding:12px calc(var(--sag) + 12px) calc(var(--alt) + 12px) calc(var(--sol) + 12px)}.hy3-pen>div{max-height:100%;overflow:auto;background:#f4eeff;color:#21163c;border-radius:22px;padding:18px 22px;max-width:820px;width:100%;box-sizing:border-box}.hy3-pen.nasil>div{max-width:980px;text-align:center}.hy3-pen h2{margin:0 0 8px;font:400 clamp(24px,2.7vw,40px)/1.1 ${F}}.hy3-pen p{font-size:17px;font-weight:700;line-height:1.4;margin:0 0 8px}.hy3-pen .ince{font-size:16px;color:#57468a;margin-top:10px}.hy3-pen .tamam{position:sticky;bottom:-18px;display:block;width:100%;min-height:54px;margin-top:12px;border:0;border-radius:14px;background:#ffd45a;color:#1c1230;font-weight:900;font-size:19px}
.hy3-pen .uc{list-style:none;margin:12px 0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.uc svg{display:block;width:100%;max-height:min(150px,24vh)}.uc b{display:block;font:400 clamp(19px,2vw,29px)/1.15 ${F};margin-top:6px}.uc span{font-weight:700;font-size:clamp(15px,1.3vw,19px);line-height:1.3;display:block}
.hy3-pen .men{display:grid;gap:8px}.men button{min-height:54px;border:3px solid transparent;border-radius:14px;background:#e2d6f7;color:#21163c;font-weight:900;font-size:17px;text-align:left;padding:8px 16px}.men .on{border-color:#7a4fc0;background:#fff}.men small{display:block;font-size:14px;font-weight:700;color:#57468a}
.hy3-pen .alb{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.alb span{background:#3a2a62;color:#fff;border-radius:14px;padding:6px;text-align:center}.alb canvas{width:86px;height:86px}.alb b{display:block;font-weight:900;font-size:15px;line-height:1.15}.alb small{font-weight:700;font-size:13px;color:#d3c6f5}
#hy3-don{position:absolute;z-index:9;right:12px;bottom:12px;min-height:46px;border:0;border-radius:14px;padding:0 18px;background:#ffd45a;color:#1c1230;font:900 16px Nunito,sans-serif;cursor:pointer}
@media (max-width:860px){.hy3-ust{gap:6px;left:8px;right:8px;top:8px;flex-wrap:wrap}.hy3-ust>button{min-height:46px;min-width:46px;font-size:14px;padding:0 11px}.hy3-ust .yer{flex:1;min-width:0;overflow:hidden}.hy3-ust .bosluk{display:none}.hy3-ust .gece{order:9;flex:0 0 100%;box-sizing:border-box;padding:5px 12px}.hy3-kim{top:104px;left:8px;font-size:4.6px;width:auto}.hy3-kim .kk-sonra{display:none}.hy3-soz{flex-basis:100%;text-align:center}#hy3-adim{justify-content:center}.hy3-dug{width:100%;justify-content:center;gap:7px}.hy3-dug button{min-height:48px;font-size:16px;padding:5px 13px}.hy3-alt{padding-top:26px}.hy3-band{top:25%}.hy3-pen>div{padding:14px}.hy3-pen .tamam{bottom:-14px}.hy3-pen .uc{grid-template-columns:1fr;gap:8px}.uc li{display:grid;grid-template-columns:96px 1fr;gap:0 12px;text-align:left;align-items:center}.uc svg{grid-row:1/3}.uc b{align-self:end;margin:0}.uc span{align-self:start}}`;
        document.head.appendChild(e);
    }
    window._hy3Ic = { S, isle, DZ, hayaletSay, patronKalp, sureHesap, huyOf, zirhli, konagim, konaklar, konakYaz, enUygun, kapilar, odaKurS, kapi, ciz, kaydet, kal, kalYaz, siradaki, D: () => D, oynar: () => oynar, bekliyor: () => !!cevap, cevap: (i) => cevap && cevap(i), gorevde: () => gorevde, ODALAR };
})();
