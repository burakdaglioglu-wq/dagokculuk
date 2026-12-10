/* ================================================================================================
   🥋 KIRMA USTASI — Oyunlar teması 'kirma' (2026-12-10, v542). Kullanıcı: "8 bit başka bir oyun yaz" → taslak
   "Piksel oyunlar 2" (claude.ai/artifact/RLU6EkMhkEMY9zTKS7T7Pi: Gol Şov / Kırma Ustası / Roket) → "kırma ustasını yaparız".
   KURAL (tek cümle): her ok bir vuruş, puan kaç ise o kadar katman kırılır. X = 10 katın hepsi + takozlar.
   HAREKET: her puan grubunun 2–3 hareketi var, aynı hareket art arda gelmez (Motor v528 dersi: tekrar sıkıyor).
   BEKLEYENLER: her vuruştan önce hep birlikte "Kİ-Aİ!" (minderdeki çocuklar kollarını kaldırır).
   SINIF: kırılan katmanlar sınıf kuşağını doldurur (beyaz → … → siyah); her yeni kuşak yeni malzeme açar. Kuşak kalıcı
     ('dag_km_krk_<konum>', 12 saatte silinmez); günün turu 'dag_km_kirma_<konum>' (12 saat kuralı). Kazanan/sıralama/yıldız YOK.
   SKOR: uygulamanın kendi Skor Gir paneli; Kaydet'ten SONRA üç vuruş sırayla oynar. Geri al çalışır (krAnlik/krGeriYukle).
   KABUK: krSahneKur · krGuncelle · krSeri(s, i, kaydedilecek, done) · krAnlik · krGeriYukle · krSporcu.
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const buyuk = (x) => String(x).toLocaleUpperCase('tr-TR');
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const puanOf = (v) => { v = String(v == null ? '' : v).toUpperCase(); return v === 'X' ? 10 : (v === 'M' ? 0 : (+v || 0)); };
    const panel = () => $('km-oyun-panel-kirma');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const l = liste(), i = Math.max(0, l.findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('kirma', i) : ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'][i % 8]; };
    function siradaki() { try { const l = liste(); return l[_kmOyunAktifIndex] || l[0] || null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const KUSAK = [['BEYAZ', '#f4f4f4'], ['SARI', '#facc15'], ['TURUNCU', '#fb923c'], ['YEŞİL', '#22c55e'], ['MAVİ', '#3b82f6'], ['MOR', '#a855f7'], ['KAHVERENGİ', '#92400e'], ['SİYAH', '#111111']];
    const MALZ = [{ id: 'tahta', ad: 'TAHTA', a: '#c8904f', b: '#7e5226' }, { id: 'tugla', ad: 'TUĞLA', a: '#c0503a', b: '#742818' }, { id: 'buz', ad: 'BUZ', a: '#c9f0ff', b: '#64b0da' },
        { id: 'kiremit', ad: 'KİREMİT', a: '#e98a4a', b: '#9a4a20' }, { id: 'karpuz', ad: 'KARPUZ', a: '#3fa34d', b: '#e5484d' }, { id: 'tas', ad: 'TAŞ', a: '#9ca3af', b: '#4b5563' },
        { id: 'cam', ad: 'CAM', a: '#a5f3fc', b: '#e0f2fe' }, { id: 'altin', ad: 'ALTIN', a: '#fcd34d', b: '#b45309' }];
    const acikMalz = (kusak) => Math.min(MALZ.length, 2 + (kusak || 0));
    const HAREKET = { ejder: 'EJDER YUMRUĞU', kaplan: 'KAPLAN DALIŞI', kasirga: 'KASIRGA TEKMESİ', tekme: 'UÇAN TEKME', yumruk: 'YUMRUK', dirsek: 'DİRSEK', topuk: 'TOPUK İNDİRME', ah: 'AH!', kay: 'KAYDI!' };
    const VARYANT = { x: ['ejder', 'kaplan', 'kasirga'], y: ['tekme', 'ejder', 'kasirga'], k: ['tekme', 'yumruk', 'topuk'], m: ['yumruk', 'dirsek', 'topuk'], d: ['yumruk', 'dirsek'], 0: ['ah', 'kay'] };
    const grup = (v) => { v = String(v).toUpperCase(); if (v === 'X') return 'x'; const p = puanOf(v); return p >= 9 ? 'y' : p >= 7 ? 'k' : p >= 5 ? 'm' : p >= 1 ? 'd' : 0; };
    const kirSay = (v) => puanOf(v); // X = 10 (hepsi), M = 0
    let _son = null;
    function hareketSec(g) { const l = VARYANT[g].filter((h) => h !== _son); const h = l[Math.floor(Math.random() * l.length)]; _son = h; return h; }
    function kusakHedef(n) { return Math.max(60, Math.round(Math.max(4, n) * 3 * 5.5)); } // ≈ bir tur

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_kirma_' + konum(), A_KAL = () => 'dag_km_krk_' + konum();
    const oku = (a, v) => { try { const x = JSON.parse(localStorage.getItem(a) || 'null'); return x == null ? v : x; } catch (e) { return v; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    function gun() { let st = oku(A_GUN(), null); if (!st || st.tarih !== bugun()) { st = { tarih: bugun(), tur: 1, atan: {}, kir: {}, seri: 0 }; yaz(A_GUN(), st); } return st; }
    function kal() { const k = oku(A_KAL(), null) || { kusak: 0, puan: 0, toplam: 0 }; k.kusak = Math.min(k.kusak || 0, KUSAK.length - 1); return k; }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((x) => (st.atan[kimlik(x)] || 0) >= st.tur); };
    function malzOf(s, st, K) { const l = liste(), i = Math.max(0, l.findIndex((x) => x.g === s.g && x.ad === s.ad)); return MALZ[(i + (st.seri || 0)) % acikMalz(K.kusak)]; }

    /* ================================================================ ses */
    let AC = null;
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function ton(f, s, gec, tip, v, f2) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'square'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + s); g.gain.setValueAtTime(v || 0.06, t); g.gain.exponentialRampToValueAtTime(0.001, t + s); o.connect(g).connect(a.destination); o.start(t); o.stop(t + s + 0.03); } catch (e) { } }
    function gur(s, v, gec) { const a = ac(); if (!a) return; try { const n = Math.floor(a.sampleRate * s), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const src = a.createBufferSource(), g = a.createGain(); src.buffer = b; g.gain.value = v || 0.12; src.connect(g).connect(a.destination); src.start(a.currentTime + (gec || 0)); } catch (e) { } }
    const SES = {
        kiai: () => { ton(520, 0.12, 0, 'square', 0.05, 780); ton(780, 0.2, 0.11, 'square', 0.05, 560); },
        kir: (i) => { gur(0.07, 0.13); ton(140 + i * 26, 0.06, 0, 'square', 0.04, 70); },
        fanfar: () => [523, 659, 784, 1047, 784, 1047].forEach((f, j) => ton(f, 0.15, j * 0.08, 'square', 0.05)),
        iyi: () => [523, 784].forEach((f, j) => ton(f, 0.14, j * 0.1, 'square', 0.05)),
        ah: () => ton(720, 0.3, 0, 'triangle', 0.08, 300),
        ding: () => [784, 1046].forEach((f, j) => ton(f, 0.12, j * 0.09, 'square', 0.05)),
        tak: () => { ton(900, 0.05, 0, 'square', 0.05); gur(0.04, 0.08); }
    };

    /* ================================================================ çizim */
    const H = 180, ZEMIN = 150;
    let G = null, _kilit = false, _z = [];
    const sonra = (f, ms) => { const t = setTimeout(f, ms); _z.push(t); };
    const zTemizle = () => { _z.forEach(clearTimeout); _z = []; };
    function kilitle(v) { _kilit = !!v; const u = $('kr-ust'); if (u) u.classList.toggle('kilit', _kilit); }
    function fr(x, y, w, h, c) { const X = G.x; X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w, h); }
    function yazi(t, x, y, boy, renk, hiza) { const X = G.x; X.font = '700 ' + boy + 'px "Pixelify Sans","Press Start 2P",monospace'; X.textAlign = hiza || 'center'; X.textBaseline = 'middle'; X.fillStyle = '#000'; X.fillText(t, Math.round(x) + 1, Math.round(y) + 1); X.fillText(t, Math.round(x) + 1, Math.round(y)); X.fillStyle = renk; X.fillText(t, Math.round(x), Math.round(y)); }
    function boyutla() {
        if (!G) return; const r = G.cv.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return;
        G.W = Math.max(260, Math.min(520, Math.round(H * r.width / r.height)));
        const k = 2; G.cv.width = G.W * k; G.cv.height = H * k; G.x.setTransform(k, 0, 0, k, 0, 0); G.x.imageSmoothingEnabled = false;
        const olc = Math.min(r.width / G.W, r.height / H); G.cv.style.width = Math.floor(G.W * olc) + 'px'; G.cv.style.height = Math.floor(H * olc) + 'px'; G.cv.style.left = Math.floor((r.width - G.W * olc) / 2) + 'px'; G.cv.style.top = Math.floor(r.height - H * olc) + 'px';
    }
    // çocuk: (x, y) = ayak ortası, ~16 px boy; o.sc ile büyür
    function cocuk(x, y, col, o) {
        o = o || {}; const X = G.x; X.save(); X.translate(Math.round(x), Math.round(y)); if (o.rot) X.rotate(o.rot); if (o.flip) X.scale(-1, 1); if (o.sc) X.scale(o.sc, o.sc);
        const R = (a, b, w, h, c) => { X.fillStyle = c; X.fillRect(a, b, w, h); };
        const sk = '#f2c79b', hr = '#3b2414', pn = o.pants || '#f8fafc', p = o.pose || 'dur';
        if (p === 'kos') { const k = Math.round(Math.sin(o.ph || 0) * 2); R(-3 + k, -5, 2, 5, pn); R(1 - k, -5, 2, 5, pn); }
        else if (p === 'tekme') { R(-3, -5, 2, 5, pn); R(1, -6, 6, 2, pn); R(7, -6, 2, 2, sk); }
        else if (p === 'uc') { R(-7, -7, 6, 2, pn); R(1, -6, 7, 2, pn); R(8, -6, 2, 2, sk); }
        else { R(-3, -5, 2, 5, pn); R(1, -5, 2, 5, pn); }
        R(-3, -10, 6, 5, col); if (o.belt) R(-3, -6, 6, 1, o.belt);
        if (p === 'yukari') { R(-5, -15, 2, 5, col); R(3, -15, 2, 5, col); R(-5, -16, 2, 1, sk); R(3, -16, 2, 1, sk); }
        else if (p === 'yumruk') { R(-5, -10, 2, 4, col); R(3, -10, 6, 2, col); R(9, -11, 3, 3, sk); }
        else if (p === 'bas') { R(-5, -10, 2, 4, col); R(3, -14, 2, 4, col); R(3, -16, 2, 2, sk); }
        else if (p === 'kafa') { R(-5, -15, 2, 5, col); R(3, -15, 2, 5, col); R(-4, -16, 2, 2, sk); R(2, -16, 2, 2, sk); }
        else { R(-5, -10, 2, 4, col); R(3, -10, 2, 4, col); R(-5, -6, 2, 1, sk); R(3, -6, 2, 1, sk); }
        R(-2, -15, 5, 5, sk); R(-2, -16, 5, 2, hr); R(-3, -15, 1, 3, hr); R(1, -13, 1, 1, '#111'); if (o.band) R(-2, -14, 5, 1, o.band);
        X.restore();
    }
    function daire(x, y, r, c) { const X = G.x; X.fillStyle = c; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); }
    function dojo(W) {
        fr(0, 0, W, 120, '#ecd9b0'); for (let x = 0; x < W; x += 40) { fr(x, 0, 4, 120, '#7a4a24'); fr(x + 20, 0, 1, 120, '#d7c08f'); }
        fr(0, 40, W, 2, '#d7c08f'); fr(0, 80, W, 2, '#d7c08f'); fr(0, 0, W, 6, '#5a3418');
        daire(Math.round(W * 0.2), 52, 17, '#c92a2a'); fr(W * 0.2 - 22, 24, 44, 1, '#5a3418');
        const sx = W - 56; fr(sx, 18, 26, 52, '#f8f1de'); fr(sx - 2, 16, 30, 3, '#5a3418'); fr(sx + 6, 28, 14, 2, '#222'); fr(sx + 10, 34, 6, 14, '#222'); fr(sx + 6, 52, 14, 2, '#222');
        for (let i = 0; i < 6; i++) fr(0, 120 + i * 10, W, 10, i % 2 ? '#a76b3c' : '#b47844'); fr(0, 120, W, 2, '#6b3f1d');
    }
    // sahne solda: Skor Gir dok'u varsayılan olarak sağda durur, yığını ve yazıları kapatmasın
    const SX = () => Math.round(G.W * 0.4), OX = () => Math.round(G.W * 0.42);
    function yaziSig(t, x, y, boy, renk, maxW) { const X = G.x; let b = boy; X.font = '700 ' + b + 'px "Pixelify Sans","Press Start 2P",monospace'; while (b > 6 && X.measureText(t).width > maxW) { b--; X.font = '700 ' + b + 'px "Pixelify Sans","Press Start 2P",monospace'; } yazi(t, x, y, b, renk); }
    function parca(o) { G.parc.push(Object.assign({ g: 300, l: 1, w: 2, h: 2 }, o, { l0: o.l || 1 })); if (G.parc.length > 500) G.parc.splice(0, G.parc.length - 500); }
    function kivilcim(x, y, n, renk, hiz) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 20 + Math.random() * (hiz || 120); parca({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, g: 90, l: 0.8 + Math.random() * 0.5, c: renk[i % renk.length], w: 2, h: 2 }); } }
    function havaiFisek(n) { for (let i = 0; i < n; i++) sonra(() => { if (!G) return; kivilcim(30 + Math.random() * (G.W - 60), 18 + Math.random() * 50, 34, ['#ffd23f', '#ff5d8f', '#5ee6ff', '#9bff7a', '#fff'], 110); ton(200 + Math.random() * 260, 0.3, 0, 'sawtooth', 0.035, 70); }, i * 230); }
    function pop(m, renk, boy, y, sure) { G.yazi.push({ m, renk, boy, y, t0: G.saat, sure: sure || 1.6 }); }

    function cizim(now) {
        if (!G) return; G.raf = requestAnimationFrame(cizim);
        const dts = Math.min(0.05, G.son ? (now - G.son) / 1000 : 0); G.son = now; G.saat += dts;
        const X = G.x, W = G.W, sx = SX(), a = G.ak, t = a ? G.saat - a.t0 : 0, VUR = 0.95;
        X.save(); if (G.sars > 0) { X.translate((Math.random() - 0.5) * G.sars, (Math.random() - 0.5) * G.sars); G.sars *= 0.9; if (G.sars < 0.3) G.sars = 0; }
        dojo(W);
        // minderdeki bekleyenler: kuşakları sınıf kuşağı, alın bantları kendi renkleri
        const l = liste().slice(0, 14), kus = KUSAK[G.kusak || 0][1], kiai = a && a.h !== 'kay' && t > 0.35 && t < VUR + 0.1;
        let bx = 10; l.forEach((s) => { if (a && G.atan === kimlik(s)) return; cocuk(bx, 178, '#f8fafc', { pants: '#f8fafc', belt: kus, band: renkOf(s), pose: kiai ? 'yukari' : 'dur' }); bx += 11; });
        if (kiai) { yazi('Kİ-Aİ!', Math.max(30, Math.min(bx / 2, sx - 70)), 156, 12, '#ff5d5d'); if (!a.kiai) { a.kiai = 1; SES.kiai(); } }
        // yığın
        const m = G.malz || MALZ[0];
        if (a && t >= VUR && a.n > 0) { const k = Math.min(a.n, Math.floor((t - VUR) / 0.05) + 1); while (G.kirik < k) { const y = 133 - (9 - G.kirik) * 3; for (let j = 0; j < 5; j++) parca({ x: sx - 28 + j * 12, y, vx: (j - 2) * 40 + (Math.random() - 0.5) * 40, vy: -90 - Math.random() * 90, g: 420, l: 1.4, c: j % 2 ? m.a : m.b, w: 9, h: 2 }); SES.kir(G.kirik); G.kirik++; } }
        const titre = a && a.n === 0 && a.h === 'ah' && t > VUR && t < VUR + 0.4 ? Math.round(Math.sin(G.saat * 80)) : 0;
        if (G.yig > 0) G.yig = Math.max(0, G.yig - dts * 4);
        if (G.destek) { fr(sx - 26, 136, 10, 14, '#8d8d99'); fr(sx + 16, 136, 10, 14, '#8d8d99'); fr(sx - 26, 136, 10, 2, '#b0b0bb'); fr(sx + 16, 136, 10, 2, '#b0b0bb'); }
        else if (!G.destekKirik) { G.destekKirik = 1; kivilcim(sx - 21, 143, 14, ['#8d8d99', '#b0b0bb'], 90); kivilcim(sx + 21, 143, 14, ['#8d8d99', '#b0b0bb'], 90); }
        for (let i = 0; i < 10 - G.kirik; i++) { const y = 133 - i * 3 - Math.round(G.yig * 40 * (i + 1) / 10); fr(sx - 30 + titre, y, 60, 2, m.a); fr(sx - 30 + titre, y + 2, 60, 1, m.b); }
        yazi(m.ad, sx, 162, 9, '#5a3418');
        // vuruş yapan
        let x = sx - 50, y = ZEMIN, o = { pose: 'dur' };
        if (a) {
            const h = a.h;
            if (t < 0.5) { x = sx - 95 + t / 0.5 * 45; o = { pose: 'kos', ph: t * 20 }; }
            else if (h === 'kay') { if (t < 1.7) { x = sx - 46; y = ZEMIN + 2; o = { pose: 'tekme', rot: -1.5 }; } else o = { pose: 'bas' }; }
            else if (t < VUR) {
                const p = (t - 0.5) / (VUR - 0.5);
                if (h === 'tekme') { x = sx - 50 + p * 46; y = ZEMIN - Math.sin(p * Math.PI * 0.85) * 55; o = { pose: 'uc', rot: p * 0.6 }; }
                else if (h === 'ejder' || h === 'kaplan') { x = sx - 50 + p * 40; y = ZEMIN - Math.sin(p * Math.PI * 0.7) * 80; o = { pose: 'yukari', rot: p * 0.4 }; if (Math.random() < 0.8) parca({ x: x + Math.random() * 16 - 8, y: y - Math.random() * 30, vx: 0, vy: -36, g: 0, l: 0.6, c: h === 'kaplan' ? (Math.random() < 0.5 ? '#fb923c' : '#111') : (Math.random() < 0.5 ? '#ffd23f' : '#ff6b2c') }); }
                else if (h === 'kasirga') { x = sx - 50 + p * 46; y = ZEMIN - Math.sin(p * Math.PI * 0.85) * 50; o = { pose: 'uc', flip: Math.floor(t / 0.06) % 2 }; }
                else if (h === 'topuk') { x = sx - 46; y = ZEMIN - Math.sin(p * Math.PI * 0.6) * 30; o = { pose: 'tekme', rot: -0.4 }; }
                else { x = sx - 46; y = ZEMIN - Math.sin(p * Math.PI * 0.6) * 36; o = { pose: 'yukari' }; }
            }
            else if (t < VUR + 0.35) {
                const V = { tekme: [-4, 108, 'uc', 0.5], ejder: [-10, 104, 'yumruk', 1.2], kaplan: [-8, 100, 'yumruk', 1.5], kasirga: [-2, 106, 'uc', 0.6], yumruk: [-22, 116, 'yumruk', 0.75], dirsek: [-22, 116, 'yumruk', 1.0], topuk: [-18, 112, 'tekme', 0.9], ah: [-22, 116, 'yumruk', 0.75] }[h] || [-22, 116, 'yumruk', 0.75];
                x = sx + V[0]; y = V[1]; o = { pose: V[2], rot: V[3] };
            }
            else if (h === 'ah') { y = ZEMIN - (t < 1.9 ? Math.abs(Math.sin(t * 12)) * 6 : 0); o = { pose: t > 1.9 ? 'bas' : 'kafa' }; }
            else if (a.n >= 8) { y = ZEMIN - Math.abs(Math.sin(t * 9)) * 7; o = { pose: 'yukari' }; }
            else if (a.n >= 5) o = { pose: 'yukari' }; else o = { pose: 'bas' };
            // olaylar
            if (t >= VUR && !a.vurdu) { a.vurdu = 1; olay(a, m); }
            if (a.x && t > VUR + 0.5 && G.destek) { G.destek = false; G.sars = 8; }
            if (a.n === 0 && t > 1.7 && !a.olsun) { a.olsun = 1; pop('OLSUN, BİR DAHA!', '#ffd23f', 11, 60, 1.2); }
        }
        cocuk(x, y, '#f8fafc', Object.assign({ sc: 2, pants: '#f8fafc', belt: KUSAK[G.kusak || 0][1], band: G.renk }, o));
        if (G.ad) yazi(G.ad, x, Math.min(y - 42, 112), 11, G.renk);
        // parçacıklar
        G.parc = G.parc.filter((p) => (p.l -= dts) > 0); G.parc.forEach((p) => { p.vy += p.g * dts; p.x += p.vx * dts; p.y += p.vy * dts; if (p.y > 172 && p.g > 200) { p.y = 172; p.vy *= -0.3; p.vx *= 0.6; } X.globalAlpha = Math.min(1, p.l / p.l0 * 1.6); fr(p.x, p.y, p.w, p.h, p.c); }); X.globalAlpha = 1;
        // yazılar
        G.yazi = G.yazi.filter((z) => G.saat - z.t0 < z.sure); G.yazi.forEach((z) => { const g = G.saat - z.t0, b = Math.max(6, Math.round(z.boy * (g < 0.15 ? 0.5 + g / 0.3 : 1))); X.globalAlpha = Math.min(1, (z.sure - g) / 0.3); yaziSig(z.m, OX(), z.y, b, z.renk, OX() * 2 - 10); X.globalAlpha = 1; });
        // bant
        if (G.bant) { const b = G.bant, g = (now - b.t) / 1000; if (g > b.sure / 1000) G.bant = null; else { X.fillStyle = 'rgba(10,8,22,.86)'; X.fillRect(0, 54, W, 46); fr(0, 54, W, 2, b.renk); fr(0, 98, W, 2, b.renk); yaziSig(b.m, OX(), 70, 14, b.renk, OX() * 2 - 10); yaziSig(b.alt || '', OX(), 88, 9, '#f4f1de', OX() * 2 - 10); } }
        X.restore();
        if (a && t >= a.dur) { G.ak = null; G.kirik = 0; G.destek = true; G.destekKirik = 0; G.yig = 1; const cb = a.cb; if (cb) cb(); }
    }
    function olay(a, m) {
        if (a.n === 0) { if (a.h === 'ah') { SES.ah(); pop('AH!', '#fff', 22, 40, 1.1); } else { ton(500, 0.4, 0, 'square', 0.06, 90); pop('KAYDI!', '#fff', 18, 40, 1.1); } return; }
        pop(a.n === 10 ? 'HEPSİ KIRILDI!' : a.n + ' ' + m.ad + ' KIRILDI!', '#ffd23f', a.n >= 8 ? 18 : 14, 40, 1.8);
        pop(HAREKET[a.h], '#fff', 10, 60, 1.6);
        if (a.n >= 8) { SES.fanfar(); G.sars = a.n === 10 ? 8 : 4; } else if (a.n >= 5) SES.iyi(); else SES.tak();
        if (a.x) { havaiFisek(6); kivilcim(SX(), 150, 40, ['#ffd23f', '#ff6b2c', '#fff'], 150); }
        else if (a.n === 10) havaiFisek(3);
    }
    function vur(v, cb) { const n = kirSay(v), h = hareketSec(grup(v)); G.ak = { t0: G.saat, v, n, x: v === 'X', h, cb, dur: h === 'kay' ? 2.5 : v === 'X' ? 2.9 : 2.5 }; G.kirik = 0; G.destek = true; G.destekKirik = 0; }

    /* ================================================================ arayüz */
    function css() {
        if ($('kr-css')) return;
        if (!document.querySelector('link[href*="Pixelify+Sans"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'kr-css';
        st.textContent = [
            '.kr-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#2a1a0e;font-family:"Pixelify Sans",monospace;color:#f4f1de}',
            '.kr-sahne canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges}',
            '.kr-ust{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2;pointer-events:none}',
            '.kr-kutu{background:rgba(26,14,6,.86);border:2px solid #7a4a24;padding:5px 10px;font-weight:700;font-size:clamp(13px,1.5vw,18px);display:flex;gap:8px;align-items:center;pointer-events:auto}',
            '.kr-kusak{flex:1 1 200px;min-width:150px}.kr-kusak small{display:block;font-size:12px;color:#e9d8b4;font-weight:500}.kr-kusak small b{color:#fff}',
            '.kr-kb{width:30px;height:12px;border:2px solid #000;flex:none}',
            '.kr-bar{height:9px;background:#4a2e16;margin-top:3px}.kr-bar i{display:block;height:100%;transition:width .5s}',
            '.kr-sira{gap:10px;cursor:pointer}.kr-sira .kr-bant{width:30px;height:30px;border:2px solid #000;box-shadow:inset -3px -3px 0 rgba(0,0,0,.3)}.kr-sira small{display:block;font-size:11px;color:#e9d8b4;font-weight:500}.kr-sira b{font-size:clamp(16px,2vw,24px);line-height:1}',
            '.kr-sonra{font-size:12px;color:#e9d8b4;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:240px}.kr-sonra-k{color:#f4f1de;text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px}',
            '.kr-dug{display:flex;gap:6px;margin-left:auto;pointer-events:auto}.kr-dug button{font:700 14px "Pixelify Sans",monospace;min-height:40px;min-width:40px;padding:0 10px;border:2px solid #7a4a24;background:rgba(26,14,6,.88);color:#f4f1de;cursor:pointer}',
            '.kr-dug button:focus-visible,.kr-kart button:focus-visible{outline:3px solid #facc15}',
            '.kr-ust.kilit .kr-dug{display:none}',
            '.kr-kart{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:rgba(20,10,4,.84);padding:12px}',
            '.kr-kart-ic{background:#3a2412;border:3px solid #facc15;padding:14px 16px;max-width:620px;width:100%;display:grid;gap:10px;max-height:calc(100% - 8px);overflow:auto}',
            '.kr-kart h3{margin:0;color:#facc15;font-size:22px;text-align:center}.kr-kart p{margin:0;font-size:15px;color:#f1e4c8;text-align:center}',
            '.kr-tablo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.kr-tablo div{display:flex;gap:8px;align-items:center;background:#24160a;padding:5px 8px;font-size:14px}',
            '.kr-tablo b{min-width:44px;text-align:center;padding:2px 4px;font-size:14px}.kr-s{background:#facc15;color:#24160a}.kr-k{background:#e84a3a;color:#fff}.kr-m{background:#3b82e8;color:#fff}.kr-y{background:#2a2836;color:#fff}.kr-x{background:#6b5a4a;color:#fff}',
            '.kr-kusaklar{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}.kr-kusaklar span{width:34px;height:10px;border:2px solid #000}',
            '.kr-kart .kr-btn{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.kr-kart button{font:700 16px "Pixelify Sans",monospace;min-height:46px;padding:0 16px;border:0;background:#facc15;color:#24160a;cursor:pointer;box-shadow:0 4px 0 #a17c00}',
            '@media (max-width:700px){.kr-tablo{grid-template-columns:1fr}.kr-sonra{display:none}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    function hud() {
        const p = panel(); if (!p || !$('kr-ust')) return;
        const K = kal(), st = gun(), n = Math.max(1, atabilenler().length), hed = kusakHedef(n), s = siradaki(), l = liste();
        const ks = KUSAK[K.kusak], sk = KUSAK[K.kusak + 1], yr = typeof yeniRozet === 'function' ? yeniRozet('2027-01-10') : '';
        const sonraki = []; if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonraki.push('<span class="kr-sonra-k" data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
        const attiIdx = l.map((x, j) => ((st.atan[kimlik(x)] || 0) >= st.tur ? j : -1)).filter((j) => j >= 0).join(',');
        const tamam = atabilenler().filter((x) => (st.atan[kimlik(x)] || 0) >= st.tur).length;
        const yuzde = sk ? Math.min(100, Math.round(K.puan / hed * 100)) : 100;
        const mz = s ? malzOf(s, st, K) : MALZ[0];
        $('kr-ust').innerHTML = '<div class="kr-kutu kr-kusak"><span class="kr-kb" style="background:' + ks[1] + '"></span><div style="flex:1"><small>SINIF KUŞAĞI: <b>' + ks[0] + '</b> · ' + (sk ? 'sonraki: ' + sk[0] + ' KUŞAK ' + yr : 'en üst kuşak!') + '</small><div class="kr-bar"><i style="width:' + yuzde + '%;background:' + (sk ? sk[1] : ks[1]) + '"></i></div><small>Sınıf toplam ' + (K.toplam || 0) + ' katman kırdı</small></div></div>'
            + (s ? '<div class="kr-kutu kr-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim vuracak?"><span class="kr-bant" style="background:' + renkOf(s) + '"></span><span><small>SIRADA · ' + st.tur + '. TUR · ' + tamam + '/' + n + ' · ' + esc(mz.ad) + '</small><b>' + esc(buyuk(ilkAd(s.ad))) + '</b></span>' + (sonraki.length ? '<span class="kr-sonra">sonra: ' + sonraki.join(' · ') + '</span>' : '') + '</div>'
                : '<div class="kr-kutu kr-sira" data-km-secici data-km-atti="' + attiIdx + '"><span><small>' + st.tur + '. TUR</small><b>SPORCU SEÇ</b></span></div>')
            + '<div class="kr-dug"><button type="button" data-kr="nasil" title="Nasıl oynanır">📜</button><button type="button" id="kr-yeni-btn" data-kr="yeni" title="Turu baştan başlat">↺</button></div>';
        if (G && !_kilit) { G.kusak = K.kusak; G.malz = mz; G.renk = s ? renkOf(s) : '#e84a3a'; G.ad = s ? buyuk(ilkAd(s.ad)) : ''; G.atan = s ? kimlik(s) : null; }
    }
    const TABLO = [['X', 'kr-s', 'Hepsi + takozlar · ejder, kaplan, kasırga 💥'], ['10 · 9', 'kr-s', 'Uçan tekme · ejder yumruğu · kasırga'], ['8 · 7', 'kr-k', 'Uçan tekme · yumruk · topuk indirme'], ['6 · 5', 'kr-m', 'Yumruk · dirsek · topuk indirme'], ['4 – 1', 'kr-y', 'Yumruk · dirsek (az kırılır)'], ['M', 'kr-x', 'AH! eli acır ya da minderde kayar 👍']];
    function kartAc(icHtml) {
        const p = panel(); if (!p) return null; const sh = p.querySelector('.kr-sahne'); if (!sh) return null; kartKapat();
        const d = document.createElement('div'); d.className = 'kr-kart'; d.id = 'kr-kart'; d.innerHTML = '<div class="kr-kart-ic">' + icHtml + '</div>'; sh.appendChild(d);
        d.addEventListener('click', (e) => { if (e.target === d) kartKapat(); }); return d;
    }
    function kartKapat() { const k = $('kr-kart'); if (k) k.remove(); }
    function nasilAc() {
        const d = kartAc('<h3>🥋 KIRMA USTASI</h3><p><b>Her ok bir vuruş: puan kaç ise o kadar katman kırılır!</b> X atan 10 katın hepsini ve takozları kırar.</p>'
            + '<p>🙋 Sırada bekleyenler her vuruştan önce hep birlikte <b>“Kİ-Aİ!”</b> diye bağırır.</p>'
            + '<p>Herkesin kırdığı katmanlar <b>sınıfın kuşağını</b> doldurur. Yeni kuşakta yeni malzeme açılır: buz, kiremit, karpuz, taş, cam, altın.</p>'
            + '<div class="kr-kusaklar">' + KUSAK.map((k) => '<span style="background:' + k[1] + '" title="' + k[0] + '"></span>').join('') + '</div>'
            + '<div class="kr-tablo">' + TABLO.map((r) => '<div><b class="' + r[1] + '">' + r[0] + '</b>' + r[2] + '</div>').join('') + '</div>'
            + '<div class="kr-btn"><button type="button" data-k="kapat">▶ Başlayalım</button></div>');
        if (d) d.querySelector('[data-k="kapat"]').onclick = kartKapat;
    }
    function yeniSor() {
        const f = () => { const st = gun(); st.tur = 1; st.atan = {}; st.kir = {}; yaz(A_GUN(), st); hud(); };
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Kırma Ustası turu baştan başlasın mı?<br><small>Sınıfın kuşağı ve açılan malzemeler silinmez.</small>', f, 'Baştan başla', 'Vazgeç'); else f();
    }

    /* ================================================================ kabuk */
    function krSahneKur() {
        const p = panel(); if (!p) return;
        css(); zTemizle(); _kilit = false; if (G) { cancelAnimationFrame(G.raf); try { G.ro && G.ro.disconnect(); } catch (e) { } G = null; }
        p.innerHTML = '<div class="kr-sahne"><canvas aria-label="Kırma Ustası dojosu"></canvas><div class="kr-ust" id="kr-ust"></div></div>';
        const cv = p.querySelector('canvas'), K = kal();
        G = { cv, x: cv.getContext('2d'), W: 400, saat: 0, son: 0, ak: null, parc: [], yazi: [], bant: null, sars: 0, kirik: 0, destek: true, destekKirik: 0, yig: 0, kusak: K.kusak, malz: MALZ[0], renk: '#e84a3a', ad: '', atan: null };
        boyutla(); try { const ro = new ResizeObserver(boyutla); ro.observe(p.querySelector('.kr-sahne')); G.ro = ro; } catch (e) { }
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-kr]') : null; if (!b) return; const m = b.dataset.kr; if (m === 'nasil') nasilAc(); else if (m === 'yeni') yeniSor(); };
        hud(); G.raf = requestAnimationFrame(cizim);
        try { const an = 'dag_km_kural_kirma', b = bugun(), test = !!navigator.webdriver && !window.__krTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(); } } catch (e) { }
    }
    function krGuncelle() { const p = panel(); if (!p) return; if (!G || !p.querySelector('.kr-sahne canvas') || G.cv !== p.querySelector('.kr-sahne canvas')) return krSahneKur(); if (_kilit) return; hud(); }
    function krSeri(s, i, kaydedilecek, done) {
        zTemizle(); kartKapat();
        const bit = () => { kilitle(false); if (G) { G.ak = null; G.kirik = 0; G.destek = true; G.yig = 0; } try { done(); } catch (e) { } hud(); };
        const st = gun(), K = kal(), key = kimlik(s), n = Math.max(1, atabilenler().length);
        const oklar = (kaydedilecek || []).map((k) => String(k && typeof k === 'object' ? k.puan : k).toUpperCase()).slice(0, 3);
        const malz = malzOf(s, st, K), sayi = oklar.map(kirSay), top = sayi.reduce((a, b) => a + b, 0);
        // durum HEMEN yazılır (animasyon yarıda kalsa da doğru)
        st.atan[key] = st.tur; st.seri = (st.seri || 0) + 1; st.kir[key] = (st.kir[key] || 0) + top;
        K.puan = (K.puan || 0) + top; K.toplam = (K.toplam || 0) + top;
        const hed = kusakHedef(n); let yeniKusak = null, yeniMalz = null;
        if (K.puan >= hed) { if (K.kusak + 1 < KUSAK.length) { K.puan -= hed; K.kusak++; yeniKusak = KUSAK[K.kusak]; if (acikMalz(K.kusak) > acikMalz(K.kusak - 1)) yeniMalz = MALZ[acikMalz(K.kusak) - 1]; } else K.puan = hed; }
        const turBitti = herkesAtti(st); if (turBitti) st.tur++;
        yaz(A_GUN(), st); yaz(A_KAL(), K);
        if (!panel() || !G) return bit();
        kilitle(true); G.ad = buyuk(ilkAd(s.ad)); G.renk = renkOf(s); G.malz = malz; G.atan = key; G.bant = null;
        const sirayla = (k) => { if (k >= oklar.length) return sonra(seriSonu, 300); vur(oklar[k], () => sonra(() => sirayla(k + 1), 300)); };
        const seriSonu = () => {
            if (!G) return bit();
            G.bant = { m: G.ad + ': ' + (sayi.length ? sayi.join(' + ') + ' = ' + top : '0') + ' KATMAN', alt: 'sınıfın kuşağına +' + top, t: performance.now(), sure: 1600, renk: G.renk }; SES.ding();
            let gec = 1700;
            if (yeniKusak) { sonra(() => { if (!G) return; G.kusak = K.kusak; G.bant = { m: '🥋 SINIF ' + yeniKusak[0] + ' KUŞAK OLDU!', alt: yeniMalz ? 'yeni malzeme açıldı: ' + yeniMalz.ad : 'hep birlikte başardınız', t: performance.now(), sure: 2600, renk: yeniKusak[1] === '#111111' ? '#facc15' : yeniKusak[1] }; SES.fanfar(); havaiFisek(6); }, gec); gec += 2700; }
            if (turBitti) { sonra(() => { if (!G) return; G.bant = { m: 'HERKES VURDU! ' + (st.tur - 1) + '. TUR TAMAM', alt: 'hep birlikte: Kİ-Aİ!', t: performance.now(), sure: 2000, renk: '#facc15' }; SES.iyi(); }, gec); gec += 2100; }
            sonra(() => { if (G) G.bant = null; bit(); }, gec);
        };
        sirayla(0);
    }
    function krAnlik() { return { gun: JSON.parse(JSON.stringify(gun())), kal: JSON.parse(JSON.stringify(kal())) }; }
    function krGeriYukle(x) { if (!x) return; zTemizle(); kilitle(false); if (G) { G.ak = null; G.bant = null; G.yazi = []; G.kirik = 0; G.destek = true; G.yig = 0; } if (x.gun) yaz(A_GUN(), x.gun); if (x.kal) yaz(A_KAL(), x.kal); if (G && x.kal) G.kusak = x.kal.kusak || 0; hud(); }

    window.krSahneKur = krSahneKur;
    window.krGuncelle = krGuncelle;
    window.krSeri = krSeri;
    window.krAnlik = krAnlik;
    window.krGeriYukle = krGeriYukle;
    window.krSporcu = (g, ad) => (gun().kir[g + '|' + ad] || 0);
    window._krIc = { KUSAK, MALZ, VARYANT, HAREKET, grup, kirSay, hareketSec, kusakHedef, acikMalz, gun, kal, malzOf, durum: () => ({ G: G ? { ak: !!G.ak, h: G.ak && G.ak.h, kirik: G.kirik, kusak: G.kusak, bant: G.bant && G.bant.m, malz: G.malz && G.malz.id } : null, kilit: _kilit }) };
})();
