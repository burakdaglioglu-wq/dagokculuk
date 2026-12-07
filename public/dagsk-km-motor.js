/* ================================================================================================
   🏍️ PİKSEL MOTOR GÖSTERİSİ — Oyunlar teması 'motor' (2026-12-07, v519). Kullanıcı: "8 bit bir oyun" → iki taslak
   beğenilmedi → kendi fikri: "motosiklet oynuyorsun, iyi atıyorsa takla atarak ya da alevlerin üstünden geçsin, kötü atıyorsa
   ona göre geçsin, puanlara göre hareketler yapsın" → taslak (claude.ai/artifact/LtzGQyWhG7nLrV7roXEZo1) "sevdim, daha da
   geliştir, sonra yayınla, skor girmeyi daha düzgün yap".
   OYUN: her ok bir atlayış (3 istasyon: rampa → engel → iniş rampası). Puan hareketi seçer:
     X çifte takla + havai fişek · 10 takla · 9 süpermen · 8 eller havada · 7 şaha kalkış · 6–5 temiz · 4 zor geçer · 3 arka teker
     takılır · 2–1 kısa düşer, çukurdaki mindere · M rampadan önce komik kaza, kalkar 👍.
   KOLAYLIK (varsayılan açık): ortalaması 5–7 arası olana zayıf oklarda +1, 5'in altına +2 hareket (9 ve üstü, M değişmez).
   SKOR: uygulamanın kendi Skor Gir paneli (düzeltmesi kolay); Kaydet'ten SONRA üç atlayış sırayla oynar. Geri al çalışır.
   SINIF: her okun puanı tribün coşkusunu doldurur; dolunca YENİ ARENA (Çöl → Gece Şehri → Volkan → Buzul → Ay). Arena + coşku
     kalıcı ('dag_km_mtk_<konum>', 12 saatte silinmez); günün turu 'dag_km_motor_<konum>' (12 saat kuralı). Kazanan/sıralama YOK.
   v520: sesler ?v=2 — v519 kayıtlarının başında Gemini yönetmen talimatı da okunmuştu (~15 sn), kırpıldı.
   SES: Gemini "Fenrir" hareket sesleri /ses/motor/<id>.mp3, kural sesi /ses/kural/motor.mp3 (scripts/kural-ses-gemini.mjs motor).
   KABUK: mtSahneKur · mtGuncelle · mtSeri(s, i, kaydedilecek, done) · mtAnlik · mtGeriYukle · mtSporcu.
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
    const panel = () => $('km-oyun-panel-motor');
    const aktifMi = () => (typeof _kmOyunAktifTema !== 'undefined' && _kmOyunAktifTema === 'motor');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const l = liste(), i = Math.max(0, l.findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('motor', i) : ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'][i % 8]; };
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    function siradaki() { try { const l = liste(); return l[_kmOyunAktifIndex] || l[0] || null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const HAREKET = {
        x: { ad: 'ÇİFTE TAKLA!', takla: 2, boy: 70, mesafe: 1.5, poz: 'normal', havai: true, renk: '#f8d81c', ses: 'x' },
        10: { ad: 'TAKLA!', takla: 1, boy: 60, mesafe: 1.42, poz: 'normal', havai: true, renk: '#f8d81c', ses: 'on' },
        9: { ad: 'SÜPERMEN!', takla: 0, boy: 52, mesafe: 1.35, poz: 'super', renk: '#f8d81c', ses: 'dokuz' },
        8: { ad: 'ELLER HAVADA!', takla: 0, boy: 46, mesafe: 1.3, poz: 'eller', renk: '#ff6a5a', ses: 'sekiz' },
        7: { ad: 'ŞAHA KALKIŞ!', takla: 0, boy: 40, mesafe: 1.25, poz: 'normal', egim: -0.55, renk: '#ff6a5a', ses: 'yedi' },
        6: { ad: 'GÜZEL ATLAYIŞ', takla: 0, boy: 32, mesafe: 1.18, poz: 'normal', renk: '#7cc4ff', ses: 'alti' },
        5: { ad: 'TEMİZ GEÇTİ', takla: 0, boy: 26, mesafe: 1.12, poz: 'normal', renk: '#7cc4ff', ses: 'bes' },
        4: { ad: 'ZOR GEÇTİ!', takla: 0, boy: 20, mesafe: 1.03, poz: 'normal', sallan: true, renk: '#d8dae8', ses: 'dort' },
        3: { ad: 'ARKA TEKER TAKILDI!', takla: 0, boy: 16, mesafe: 0.99, poz: 'normal', sallan: true, renk: '#d8dae8', ses: 'uc' },
        2: { ad: 'MİNDERE DÜŞTÜ!', takla: 0, boy: 12, mesafe: 0.55, poz: 'normal', minder: true, renk: '#f0eee4', ses: 'minder' },
        1: { ad: 'MİNDERE DÜŞTÜ!', takla: 0, boy: 9, mesafe: 0.45, poz: 'normal', minder: true, renk: '#f0eee4', ses: 'minder' },
        0: { ad: 'KAZA! AMA AYAKTA 👍', kaza: true, renk: '#7de0f8', ses: 'kaza' }
    };
    // kolaylık: 9 ve üstü, M değişmez; zayıf oka seviyesine göre +1 / +2 (en çok 8)
    function bonusOf(ort) { return ort >= 7 || !ort ? 0 : ort >= 5 ? 1 : 2; }
    function hareketAnahtar(v, ort, kolay) { const s = String(v).toUpperCase(); if (s === 'X') return 'x'; const p = puanOf(s); if (p === 0) return 0; if (p >= 9) return p; return kolay ? Math.min(8, p + bonusOf(ort)) : p; }
    const ARENA = [
        { id: 'col', ad: 'Çöl Arenası', ik: '🏜️', gok: ['#f8b860', '#f8d090', '#fbe6b8'], tepe: '#d89a50', zemin: '#c88a48', kum: '#e8b070', tribun: '#7a4a2a', engel: ['ates', 'varil', 'cember'], gunes: '#fff3a0' },
        { id: 'gece', ad: 'Gece Şehri', ik: '🌃', gok: ['#0b0a24', '#14123a', '#1f1c46'], tepe: '#2a2650', zemin: '#3a3a4a', kum: '#4a4a5a', tribun: '#2a2836', engel: ['otobus', 'cember', 'ates'], gece: true },
        { id: 'volkan', ad: 'Volkan', ik: '🌋', gok: ['#3a0f1a', '#6a1a1a', '#a83a1a'], tepe: '#4a1a1a', zemin: '#4a3a3a', kum: '#5a4a4a', tribun: '#2a1010', engel: ['lav', 'cember', 'varil'], lav: true, gunes: '#f8783a' },
        { id: 'buzul', ad: 'Buzul', ik: '🧊', gok: ['#7cc0f0', '#a8d8f8', '#d8f0fc'], tepe: '#e8f4fc', zemin: '#c8e0f0', kum: '#e0eef8', tribun: '#5a7a9a', engel: ['buz', 'penguen', 'cember'], kar: true, gunes: '#ffffff' },
        { id: 'ay', ad: 'Ay Pisti', ik: '🌙', gok: ['#05050f', '#0a0a1c', '#141428'], tepe: '#3a3a4a', zemin: '#7a7a88', kum: '#9a9aa8', tribun: '#2a2a3a', engel: ['krater', 'cember', 'ufo'], gece: true, ay: true }
    ];
    function coskuHedef(n) { return Math.max(60, Math.round(Math.max(4, n) * 3 * 6.5)); } // ≈ bir tur
    function coskuPuan(v) { const p = puanOf(v); return String(v).toUpperCase() === 'X' ? 12 : p; }

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_motor_' + konum(), A_KAL = () => 'dag_km_mtk_' + konum(), A_AYAR = 'dag_km_mt_ayar';
    const oku = (a, v) => { try { const x = JSON.parse(localStorage.getItem(a) || 'null'); return x == null ? v : x; } catch (e) { return v; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    function ayar() { const a = oku(A_AYAR, {}); if (a.kolay == null) a.kolay = true; return a; }
    function gun() { let st = oku(A_GUN(), null); if (!st || st.tarih !== bugun()) { st = { tarih: bugun(), tur: 1, atan: {}, takla: {}, seri: 0, ok: 0 }; yaz(A_GUN(), st); } return st; }
    function kal() { const k = oku(A_KAL(), null) || { arena: 0, acik: 1, cosku: 0, takla: 0 }; k.arena = Math.min(k.arena || 0, ARENA.length - 1); return k; }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((s) => (st.atan[kimlik(s)] || 0) >= st.tur); };

    /* ================================================================ ses */
    let AC = null;
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function ton(f, s, gec, tip, v) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'square'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.045, t); g.gain.exponentialRampToValueAtTime(0.001, t + s); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + s + 0.02); } catch (e) { } }
    function gurultu(s, v, f, gec) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), n = Math.floor(a.sampleRate * s), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5); const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); src.buffer = b; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = v; src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(t); } catch (e) { } }
    function motorSes(s) { const a = ac(); if (!a) return; try { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(60, t); o.frequency.linearRampToValueAtTime(170, t + s); g.gain.setValueAtTime(0.03, t); g.gain.linearRampToValueAtTime(0.001, t + s + 0.1); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + s + 0.12); } catch (e) { } }
    const SES = { tezahurat: () => gurultu(1.1, 0.18, 2200), kaza: () => { gurultu(0.5, 0.35, 700); ton(90, 0.3, 0, 'sawtooth', 0.06); }, inis: () => { gurultu(0.15, 0.3, 400); ton(80, 0.1, 0, 'square', 0.06); },
        fisek: (gec) => { gurultu(0.4, 0.25, 3000, gec); ton(1200 + Math.random() * 600, 0.15, gec); }, ding: () => [659, 880, 1046].forEach((f, i) => ton(f, 0.12, i * 0.08)) };
    let _klip = null;
    function klip(id) { if (sessiz() || !id) return; try { if (_klip) _klip.pause(); _klip = new Audio('/ses/motor/' + id + '.mp3?v=2'); _klip.volume = 0.9; const p = _klip.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }

    /* ================================================================ sprite'lar */
    const MOTOR = ['...............hh.......', '..............hhhg......', '...........mmmmmmmh.....', '..ssss....mmmmmmmmmm....', '.sssssmmmmmmmmmmmeemm...', '...ttbbbbbbbbbbbbbbbtt..', '..tttt.bb.....bb..tttt..', '.tt..tt..........tt..tt.', '.t.oo.t..........t.oo.t.', '.tt..tt..........tt..tt.', '..tttt............tttt..'];
    const SURUCU = ['..kkkk..', '.kkkkkk.', '.kkvvvk.', '.kkkkkk.', '..cccc..', '.cccccca', '.ccccc.a', '..cccc..', '..pppp..', '.pp..pp.'];
    const SURUCU_SUPER = ['..........kkkk', '.........kkkvv', 'aa.ccccccckkkk', '..cccccccc....', 'pppp..........', 'pp............'];
    const SURUCU_ELLER = ['a......a', 'a.kkkk.a', '.kkkkkka', '.kkvvvk.', '.kkkkkk.', '..cccc..', '..cccc..', '..cccc..', '..pppp..', '.pp..pp.'];
    function spr(c, m, pal, x, y, k) { k = k || 1; for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) { const ch = m[j][i]; if (ch === '.' || !pal[ch]) continue; c.fillStyle = pal[ch]; c.fillRect(x + i * k, y + j * k, k, k); } }
    const _resim = {};
    function motorResmi(renk, poz) {
        const a = renk + poz; if (_resim[a]) return _resim[a];
        const c = document.createElement('canvas'); c.width = 24; c.height = 30; const x = c.getContext('2d');
        spr(x, MOTOR, { m: renk, h: '#d8dce8', g: '#7de0f8', s: '#8a8ca0', e: '#f8d81c', b: '#3a3a4a', t: '#1b1b2a', o: '#8a8ca0' }, 0, 19);
        const ps = { k: renk, v: '#7de0f8', c: '#2a2836', a: '#f2c29a', p: '#2b3a7a' };
        if (poz === 'super') spr(x, SURUCU_SUPER, ps, 6, 12); else if (poz === 'eller') spr(x, SURUCU_ELLER, ps, 8, 10); else if (poz !== 'yok') spr(x, SURUCU, ps, 8, 12);
        x.fillStyle = '#fff'; x.fillRect(11, 22, 5, 1);
        return (_resim[a] = c);
    }

    /* ================================================================ sahne */
    const H = 180, ZEMIN = 150, RAMPA = 34, BOSLUK = 72;
    const IST = (k) => 150 + k * 240;
    let G = null; // { cv, x, W, raf, ... }
    let _kilit = false, _z = [], _bekleyen = null;
    const sonra = (f, ms) => { const t = setTimeout(f, ms); _z.push(t); };
    const zTemizle = () => { _z.forEach(clearTimeout); _z = []; };
    function fr(x, y, w, h, c) { const X = G.x; X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w, h); }
    function yazi(t, x, y, boy, renk, hiza) { const X = G.x; X.font = '700 ' + boy + 'px "Pixelify Sans","Press Start 2P",monospace'; X.textAlign = hiza || 'center'; X.textBaseline = 'middle'; X.fillStyle = '#000'; X.fillText(t, Math.round(x) + 1, Math.round(y) + 1); X.fillText(t, Math.round(x) + 1, Math.round(y)); X.fillStyle = renk; X.fillText(t, Math.round(x), Math.round(y)); }
    function boyutla() {
        if (!G) return; const r = G.cv.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return;
        G.W = Math.max(260, Math.min(520, Math.round(H * r.width / r.height)));
        const k = 2; G.cv.width = G.W * k; G.cv.height = H * k; G.x.setTransform(k, 0, 0, k, 0, 0); G.x.imageSmoothingEnabled = false;
        // oranı koru: dar/uzun ekranda tuval tam genişlik, alta yaslı (üstte HUD'a yer kalır)
        const olc = Math.min(r.width / G.W, r.height / H); G.cv.style.width = Math.floor(G.W * olc) + 'px'; G.cv.style.height = Math.floor(H * olc) + 'px'; G.cv.style.left = Math.floor((r.width - G.W * olc) / 2) + 'px'; G.cv.style.top = Math.floor(r.height - H * olc) + 'px';
    }
    function arka(t) {
        const A = ARENA[G.arena], kam = G.kam, W = G.W;
        [[0, 50], [50, 40], [90, 40]].forEach((b, i) => fr(0, b[0], W, b[1], A.gok[i]));
        if (A.gece) for (let i = 0; i < 60; i++) fr((i * 67) % W, (i * 31) % 90, 1, 1, i % 4 ? '#c8c8f0' : '#fff');
        if (A.ay) { const X = G.x; X.fillStyle = '#3b82e8'; X.beginPath(); X.arc(W - 50, 34, 14, 0, 7); X.fill(); fr(W - 58, 28, 8, 5, '#5ac54f'); fr(W - 46, 36, 6, 4, '#5ac54f'); }
        if (A.gece && !A.ay) [[20, 40], [60, 52], [100, 36], [150, 58], [200, 44], [250, 50], [300, 38], [350, 54], [400, 42]].forEach((b, i) => { const x = ((b[0] - kam * 0.15) % 460 + 460) % 460 - 30; fr(x, 112 - b[1], 30, b[1], '#1f1c46'); for (let y = 116 - b[1]; y < 110; y += 5) for (let xx = x + 3; xx < x + 27; xx += 5) if ((xx + y + i) % 3) fr(xx, y, 2, 2, (xx * y + i) % 7 ? '#f8d81c' : '#ff6ad8'); });
        if (A.gunes) { fr(W - 64, 16, 18, 18, A.gunes); }
        if (!A.gece || A.ay) for (let x = 0; x < W; x += 2) { const wx = x + kam * 0.15, h = 18 + Math.round(10 * Math.sin(wx / 37) + 6 * Math.sin(wx / 15)); fr(x, 112 - h, 2, h, A.tepe); if (A.kar && h > 24) fr(x, 112 - h, 2, 3, '#fff'); }
        if (A.lav) for (let i = 0; i < 3; i++) { const vx = ((60 + i * 150 - kam * 0.15) % 480 + 480) % 480 - 40; for (let k = 0; k < 30; k++) fr(vx - k, 82 + k, k * 2, 1, '#2a0a0a'); fr(vx - 2, 79, 4, 4 + (Math.floor(t * 6 + i) % 3), '#f8783a'); }
        if (A.kar) for (let i = 0; i < 40; i++) fr(((i * 53 + t * 8 * (1 + i % 3)) % (W + 10)) - 5, (i * 29 + t * 20 * (1 + i % 2)) % 136, 1, 1, '#fff');
        // tribün + seyirci
        fr(0, 112, W, 26, A.tribun); for (let y = 114; y < 136; y += 6) fr(0, y, W, 1, 'rgba(0,0,0,.25)');
        const cos = G.cosku, ten = ['#f2c29a', '#c88a5a', '#8a5a3a'], cl = ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'];
        for (let i = 0; i < 110; i++) { const x = ((i * 9 - kam * 0.5) % 990 + 990) % 990 - 10; if (x > W) continue; const sira = i % 3, y = 116 + sira * 7, zip = cos > 0.2 && (i + Math.floor(t * 10)) % 2 ? Math.round(cos * 3) : 0; fr(x, y - zip, 4, 4, ten[i % 3]); fr(x, y + 4 - zip, 4, 3, cl[i % 8]); if (cos > 0.55 && i % 2) { fr(x - 1, y - 3 - zip, 1, 3, ten[i % 3]); fr(x + 4, y - 3 - zip, 1, 3, ten[i % 3]); } }
        fr(0, 136, W, 2, '#fff'); for (let x = -16; x < W + 16; x += 16) fr(x - ((kam % 16) + 16) % 16, 136, 8, 2, '#e84a3a');
        fr(0, ZEMIN + 8, W, H - ZEMIN - 8, A.zemin); fr(0, 138, W, ZEMIN + 8 - 138, A.kum); for (let i = 0; i < 50; i++) { const x = ((i * 37 - kam) % (W + 20) + W + 20) % (W + 20); fr(x, ZEMIN + 12 + (i * 7) % 18, 2, 1, 'rgba(0,0,0,.18)'); }
    }
    function engel(k, t) {
        const W = G.W, x0 = IST(k) - G.kam, A = ARENA[G.arena]; if (x0 > W + 10 || x0 + RAMPA * 2 + BOSLUK < -20) return; const tip = A.engel[k % 3], son = G.sonuc && G.sonuc[k];
        const rampa = (bx, ters) => { for (let i = 0; i < RAMPA; i++) { const h = Math.round(16 * (ters ? 1 - i / RAMPA : i / RAMPA)); fr(bx + i, ZEMIN + 8 - h, 1, h, i % 6 ? (A.kar ? '#a8c8e0' : '#a0682b') : (A.kar ? '#88a8c8' : '#7a4a20')); fr(bx + i, ZEMIN + 8 - h, 1, 1, A.kar ? '#fff' : '#d8a060'); } };
        rampa(x0, false);
        const bx = x0 + RAMPA; fr(bx, ZEMIN + 8, BOSLUK, 30, '#1b1020');
        // çukurda minder (yumuşak düşüş — kimse yanmaz)
        for (let i = 0; i < 4; i++) { fr(bx + 3 + i * 17, ZEMIN + 10, 15, 8, i % 2 ? '#3b82e8' : '#e84a3a'); fr(bx + 3 + i * 17, ZEMIN + 10, 15, 1, 'rgba(255,255,255,.5)'); }
        const sondu = G.sonen === k; // mindere düşünce alevler bir an söner
        if ((tip === 'ates' || tip === 'lav') && !sondu) for (let i = 0; i < 10; i++) { const f = Math.floor(t * 10 + i * 3) % 4; const a = tip === 'lav' ? ['#f8783a', '#f8d81c'] : ['#e84a3a', '#f8b83a']; fr(bx + 3 + i * 7, ZEMIN + 2 - f * 2, 6, 8 + f * 2, a[0]); fr(bx + 4 + i * 7, ZEMIN + 4 - f, 4, 5 + f, a[1]); fr(bx + 5 + i * 7, ZEMIN + 6, 2, 3, '#fff3a0'); }
        if (tip === 'varil') for (let i = 0; i < 4; i++) { fr(bx + 9 + i * 15, ZEMIN - 6, 11, 16, i % 2 ? '#3b82e8' : '#e84a3a'); fr(bx + 9 + i * 15, ZEMIN - 2, 11, 2, '#1b1b2a'); fr(bx + 9 + i * 15, ZEMIN + 4, 11, 2, '#1b1b2a'); fr(bx + 10 + i * 15, ZEMIN - 6, 2, 16, 'rgba(255,255,255,.3)'); }
        if (tip === 'otobus') for (let i = 0; i < 2; i++) { const ox = bx + 6 + i * 32; fr(ox, ZEMIN - 12, 30, 20, '#f8b83a'); fr(ox, ZEMIN - 12, 30, 2, '#ffd870'); for (let w = 0; w < 4; w++) fr(ox + 3 + w * 7, ZEMIN - 8, 5, 5, '#7de0f8'); fr(ox + 4, ZEMIN + 6, 5, 4, '#1b1b2a'); fr(ox + 21, ZEMIN + 6, 5, 4, '#1b1b2a'); }
        if (tip === 'buz') for (let i = 0; i < 5; i++) { fr(bx + 6 + i * 13, ZEMIN - 4 - (i % 2) * 6, 9, 12 + (i % 2) * 6, '#bfe8ff'); fr(bx + 6 + i * 13, ZEMIN - 4 - (i % 2) * 6, 2, 12, '#fff'); }
        if (tip === 'penguen') for (let i = 0; i < 4; i++) { const px = bx + 8 + i * 16, z = (Math.floor(t * 4) + i) % 2; fr(px, ZEMIN - 4 - z, 8, 12, '#1b1b2a'); fr(px + 2, ZEMIN - 1 - z, 4, 8, '#fff'); fr(px + 3, ZEMIN - 2 - z, 2, 1, '#f8b83a'); fr(px + 2, ZEMIN - 3 - z, 1, 1, '#fff'); fr(px + 5, ZEMIN - 3 - z, 1, 1, '#fff'); }
        if (tip === 'krater') { fr(bx, ZEMIN + 4, BOSLUK, 4, '#5a5a68'); for (let i = 0; i < 6; i++) fr(bx + 6 + i * 11, ZEMIN - 2 - (i % 3) * 2, 6, 2, '#b8b8c8'); }
        if (tip === 'ufo') { const ux = bx + BOSLUK / 2 + Math.sin(t * 2) * 8, uy = ZEMIN - 40 + Math.sin(t * 3) * 3; fr(ux - 14, uy, 28, 5, '#8a8ca0'); fr(ux - 7, uy - 5, 14, 5, '#7de0f8'); fr(ux - 2, uy - 3, 2, 2, '#5ac54f'); fr(ux + 1, uy - 3, 2, 2, '#5ac54f'); for (let i = 0; i < 4; i++) fr(ux - 11 + i * 7, uy + 2, 2, 1, Math.floor(t * 8 + i) % 2 ? '#f8d81c' : '#e84a3a'); }
        if (tip === 'cember') { const cx = bx + BOSLUK / 2, cy = ZEMIN - 36, a2 = A.id === 'gece' ? ['#ff6ad8', '#7de0f8'] : A.id === 'buzul' ? ['#bfe8ff', '#fff'] : ['#f8b83a', '#e84a3a']; for (let a = 0; a < 44; a++) { const r = a / 44 * Math.PI * 2, f = Math.floor(t * 12 + a) % 3; fr(cx + Math.cos(r) * 16 - 1, cy + Math.sin(r) * 21 - 1, 3, 3, f ? a2[0] : a2[1]); } fr(cx - 1, cy + 21, 2, ZEMIN + 8 - cy - 21, '#5a5c70'); }
        rampa(bx + BOSLUK, true);
        // istasyon bayrağı + o okun puanı
        fr(x0 - 6, ZEMIN - 24, 1, 32, '#ddd'); fr(x0 - 5, ZEMIN - 24, 12, 9, son ? son.renk : '#f8d81c'); yazi(son ? son.v : String(k + 1), x0 + 1, ZEMIN - 19, 7, '#1d1940');
    }
    function cizim(now) {
        if (!G || !G.cv.isConnected) { if (G) cancelAnimationFrame(G.raf); G = null; return; }
        G.raf = requestAnimationFrame(cizim);
        if (document.hidden) return;
        const t = now / 1000; adim(now);
        const W = G.W; G.kam += (Math.max(0, G.mx - W * 0.3) - G.kam) * 0.12; G.cosku = Math.max(0, G.cosku - 0.005);
        const X = G.x; X.save(); if (G.sars > 0) { X.translate(Math.round((Math.random() - 0.5) * G.sars), Math.round((Math.random() - 0.5) * G.sars)); G.sars *= 0.86; if (G.sars < 0.5) G.sars = 0; }
        arka(t); for (let k = 0; k < 3; k++) engel(k, t);
        { const bx = IST(2) + RAMPA * 2 + BOSLUK + 70 - G.kam; for (let y = 138; y < ZEMIN + 8; y += 4) for (let x = 0; x < 8; x += 4) fr(bx + x + ((y / 4) % 2) * 4 - 4, y, 4, 4, ((x + y) / 4) % 2 ? '#fff' : '#111'); }
        // motor
        const img = motorResmi(G.renk, G.poz), mx = G.mx - G.kam, my = G.my + (G.bekle ? Math.round(Math.sin(t * 18)) * 0.5 : 0);
        fr(mx - 10, ZEMIN + 7, 44, 2, 'rgba(0,0,0,.3)');
        X.save(); X.translate(Math.round(mx + 12), Math.round(my - 11)); X.rotate(G.aci); X.drawImage(img, -24, -48, 48, 60); X.restore();
        if (G.ad) { const w = Math.max(30, G.ad.length * 6 + 10); X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(Math.round(mx + 12 - w / 2), Math.round(my - 66), w, 11); yazi(G.ad, mx + 12, my - 60, 8, G.renk); }
        if (G.ak && G.ak.faz === 'yaklas' && Math.random() < 0.6) G.parc.push({ x: G.mx - 4, y: ZEMIN + 4, vx: -24, vy: -8, l: 0.4, renk: ARENA[G.arena].kar ? '#fff' : '#d8c8a8' });
        if (G.ak && G.ak.faz === 'kaza' && G.ak.sx != null) { const ps = { k: G.renk, v: '#7de0f8', c: '#2a2836', a: '#f2c29a', p: '#2b3a7a' }; fr(G.ak.rx + 30 - G.kam, ZEMIN - 4, 22, 12, '#e0c060'); fr(G.ak.rx + 30 - G.kam, ZEMIN - 4, 22, 2, '#f8e8a0'); spr(X, SURUCU, ps, Math.round(G.ak.sx - G.kam), Math.round(G.ak.sy - 20), 2); if (G.ak.ayak) fr(G.ak.sx - G.kam + 18, G.ak.sy - 28, 3, 7, '#f2c29a'); else for (let i = 0; i < 3; i++) fr(G.ak.sx - G.kam + 6 + Math.cos(t * 8 + i * 2) * 8, G.ak.sy - 26 + Math.sin(t * 8 + i * 2) * 2, 2, 2, '#fff'); }
        G.parc = G.parc.filter((p) => { p.l -= 1 / 60; if (p.l <= 0) return false; p.vy += 2; p.x += p.vx / 60; p.y += p.vy / 60; fr(p.x - G.kam, p.y, 2, 2, p.renk); return true; });
        X.restore();
        if (G.yazi) { const q = (now - G.yazi.t) / 1500; if (q < 1) { const s = q < 0.12 ? 1.3 - q * 2.5 : 1; yazi(G.yazi.m, W / 2, 40, Math.round(17 * s), G.yazi.renk); if (G.yazi.alt) yazi(G.yazi.alt, W / 2, 58, 9, '#fff'); } else G.yazi = null; }
        if (G.tribun) { const q = (now - G.tribun) / 1600; if (q < 1 && Math.floor(q * 8) % 2 === 0) { X.fillStyle = 'rgba(10,8,22,.7)'; X.fillRect(W / 2 - 96, 66, 192, 18); yazi('🙌 SIRADAKİLER: OOOO!', W / 2, 75, 10, '#7cff6b'); } }
        if (G.bant) { const q = (now - G.bant.t) / G.bant.sure; if (q < 1) { X.fillStyle = 'rgba(10,8,22,.82)'; X.fillRect(W / 2 - 120, 60, 240, 40); yazi(G.bant.m, W / 2, 74, 12, G.bant.renk || '#f8d81c'); if (G.bant.alt) yazi(G.bant.alt, W / 2, 90, 8, '#c6e4f8'); } else G.bant = null; }
    }
    // ---------------- atlayış durum makinesi
    const kivilcim = (x, y, n, renk, hiz) => { for (let i = 0; i < n; i++) G.parc.push({ x, y, vx: (Math.random() - 0.5) * hiz, vy: -Math.random() * hiz, l: 0.6 + Math.random() * 0.5, renk: renk[i % renk.length] }); };
    function adim(now) {
        const a = G.ak; if (!a) return;
        const dt = (now - a.t) / 1000, h = a.h, ay = ARENA[G.arena].ay;
        if (a.faz === 'yaklas') { const sure = 0.5, q = Math.min(1, dt / sure), hedef = h.kaza ? a.rx - 6 : a.rx; G.mx = a.xBas + (hedef - a.xBas) * q; G.my = ZEMIN; G.aci = 0; G.poz = 'normal';
            if (q >= 1) { a.t = now; if (h.kaza) { a.faz = 'kaza'; SES.kaza(); G.sars = 8; } else a.faz = 'rampa'; } return; }
        if (a.faz === 'rampa') { const q = Math.min(1, dt / 0.22); G.mx = a.rx + RAMPA * q; G.my = ZEMIN - 16 * q; G.aci = -0.45 * q; if (q >= 1) { a.t = now; a.faz = 'ucus'; a.ux = G.mx; a.uy = G.my; a.D = BOSLUK * h.mesafe + (h.mesafe >= 1 ? 6 : 0); a.T = (0.8 + h.boy / 120) * (ay ? 1.35 : 1); a.boy = h.boy * (ay ? 1.25 : 1); ton(220, 0.15, 0, 'triangle'); } return; }
        if (a.faz === 'ucus') {
            const q = Math.min(1, dt / a.T); G.mx = a.ux + a.D * q; G.my = a.uy - a.boy * 4 * q * (1 - q) + (h.minder ? 30 * q * q : 0);
            G.poz = q > 0.18 && q < 0.82 ? h.poz : 'normal';
            G.aci = h.takla ? -Math.PI * 2 * h.takla * Math.min(1, Math.max(0, (q - 0.08) / 0.8)) : (h.egim || 0) * Math.sin(q * Math.PI) - 0.45 * (1 - q) + 0.22 * q * (h.sallan ? 2 : 1);
            if (q > (h.takla ? 0.45 : 0.35) && !a.yazildi) { a.yazildi = true; G.yazi = { m: h.ad, renk: h.renk, t: now, alt: a.ekYazi }; klip(h.ses); if (h.boy >= 40) { G.cosku = 1; SES.tezahurat(); } if (h.takla && !G.tribunVerildi) { G.tribunVerildi = true; G.tribun = now; } }
            if (h.havai && Math.random() < 0.3) kivilcim(G.mx + 12, G.my - 14, 2, ['#f8d81c', '#e84a3a', '#fff'], 60);
            if (q >= 1) { a.t = now; a.faz = h.minder ? 'minder' : 'inis';
                if (h.minder) { G.sonen = a.k; ton(140, 0.2, 0, 'triangle'); kivilcim(G.mx + 12, ZEMIN + 8, 12, ['#3b82e8', '#e84a3a', '#fff'], 40); }
                else { SES.inis(); kivilcim(G.mx + 4, ZEMIN, 8, ['#d8c8a8', '#fff'], 40); if (h.takla === 2) for (let i = 0; i < 4; i++) sonra(() => { if (!G) return; kivilcim(G.mx + 20 + i * 18, 40 + (i % 2) * 14, 18, ['#f8d81c', '#e84a3a', '#7de0f8', '#5ac54f'], 90); SES.fisek(); }, i * 160); } }
            return; }
        if (a.faz === 'inis') { const q = Math.min(1, dt / 0.45); G.my = ZEMIN - 16 * (1 - Math.min(1, q * 3)); G.mx += 1.2; G.aci = h.sallan ? Math.sin(q * 20) * 0.25 * (1 - q) : (h.egim ? -0.4 * (1 - q) : 0); if (q >= 1) okBitti(); return; }
        if (a.faz === 'minder') { const q = Math.min(1, dt / 1.1); G.my = ZEMIN + 8 - Math.abs(Math.sin(q * 9)) * 10 * (1 - q); G.aci = Math.sin(q * 12) * 0.3 * (1 - q); if (q >= 1) { G.my = ZEMIN; G.sonen = null; okBitti(); } return; }
        if (a.faz === 'kaza') { const q = Math.min(1, dt / 1.6); G.poz = 'yok'; G.aci = -q * 1.6; G.mx = a.rx - 6 + q * 12;
            a.sx = a.rx + 10 + q * 60; a.sy = q > 0.7 ? ZEMIN - 2 : ZEMIN - 2 - Math.sin(Math.min(1, q * 1.4) * Math.PI) * 34;
            if (!a.yazildi && q > 0.3) { a.yazildi = true; ton(200, 0.1, 0, 'triangle'); kivilcim(a.sx, ZEMIN - 6, 16, ['#f0d070', '#d8b050'], 50); }
            if (q > 0.72 && !a.ayak) { a.ayak = true; G.yazi = { m: h.ad, renk: h.renk, t: now }; klip(h.ses); }
            if (q >= 1) { G.aci = 0; G.poz = 'normal'; okBitti(); } return; }
    }
    function okBitti() { const a = G.ak; G.ak = null; G.mx = Math.max(G.mx, a.rx + RAMPA * 2 + BOSLUK); G.my = ZEMIN; G.aci = 0; G.poz = 'normal'; const f = a.bitti; if (f) f(); }
    function atla(k, h, ekYazi, bitti) { G.bekle = false; G.ak = { k, h, faz: 'yaklas', t: performance.now(), xBas: G.mx, rx: IST(k), bitti, ekYazi }; motorSes(0.5); }

    /* ================================================================ HUD (HTML) */
    function css() {
        if ($('mt-css')) return;
        if (!document.querySelector('link[href*="Pixelify+Sans"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'mt-css';
        st.textContent = [
            '.mt-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#0b0a24;font-family:"Pixelify Sans",monospace;color:#f4f1de}',
            '.mt-sahne canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges}',
            '.mt-ust{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2;pointer-events:none}',
            '.mt-kutu{background:rgba(10,8,22,.82);border:2px solid #3b3577;padding:5px 10px;font-weight:700;font-size:clamp(13px,1.5vw,18px);display:flex;gap:8px;align-items:center;pointer-events:auto}',
            '.mt-arena b{color:#f8d81c;white-space:nowrap}.mt-cos{flex:1 1 160px;min-width:120px}.mt-cos small{display:block;font-size:12px;color:#a9a4d8;font-weight:500}',
            '.mt-bar{height:9px;background:#2a2650;margin-top:3px}.mt-bar i{display:block;height:100%;background:linear-gradient(90deg,#f89a2a,#f8d81c);transition:width .5s}',
            '.mt-sira{gap:10px}.mt-sira .mt-kask{width:30px;height:30px;border:2px solid #000;box-shadow:inset -3px -3px 0 rgba(0,0,0,.3)}.mt-sira small{display:block;font-size:11px;color:#a9a4d8;font-weight:500}.mt-sira b{font-size:clamp(16px,2vw,24px);line-height:1}',
            '.mt-sonra{font-size:12px;color:#a9a4d8;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:220px}',
            '.mt-dug{display:flex;gap:6px;margin-left:auto;pointer-events:auto}.mt-dug button{font:700 14px "Pixelify Sans",monospace;min-height:40px;min-width:40px;padding:0 10px;border:2px solid #3b3577;background:rgba(10,8,22,.85);color:#f4f1de;cursor:pointer}',
            '.mt-dug button:focus-visible{outline:3px solid #7dd3fc}',
            '.mt-kart{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:rgba(6,4,16,.82);padding:12px}',
            '.mt-kart-ic{background:#1d1940;border:3px solid #f8d81c;padding:14px 16px;max-width:620px;width:100%;display:grid;gap:10px}',
            '.mt-kart h3{margin:0;color:#f8d81c;font-size:22px;text-align:center}.mt-kart p{margin:0;font-size:15px;color:#dcd8f0;text-align:center}',
            '.mt-tablo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.mt-tablo div{display:flex;gap:8px;align-items:center;background:#120f24;padding:5px 8px;font-size:14px}',
            '.mt-tablo b{min-width:40px;text-align:center;padding:2px 4px;font-size:14px}.s{background:#f8d81c;color:#1d1940}.k{background:#e84a3a;color:#fff}.m{background:#3b82e8;color:#fff}.y{background:#2a2836;color:#fff;box-shadow:inset 0 0 0 1px #666}.b{background:#e9e6d8;color:#1d1940}.x{background:#3b3577;color:#fff}',
            '.mt-kart .mt-btn{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.mt-kart button{font:700 16px "Pixelify Sans",monospace;min-height:46px;padding:0 16px;border:0;background:#f8d81c;color:#1d1940;cursor:pointer;box-shadow:0 4px 0 #a88a00}',
            '.mt-kart button.ikinci{background:#3b3577;color:#f4f1de;box-shadow:0 4px 0 #23204a}.mt-kart button.on{outline:3px solid #7cff6b}',
            '@media (max-width:700px){.mt-tablo{grid-template-columns:1fr}.mt-sonra{display:none}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    function hud() {
        const p = panel(); if (!p || !$('mt-ust')) return;
        const K = kal(), st = gun(), A = ARENA[K.arena], n = Math.max(1, atabilenler().length), hed = coskuHedef(n), s = siradaki(), l = liste();
        const sonraki = []; if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) sonraki.push(ilkAd(l[(i0 + k) % l.length].ad)); }
        const tamam = atabilenler().filter((x) => (st.atan[kimlik(x)] || 0) >= st.tur).length;
        $('mt-ust').innerHTML = '<div class="mt-kutu mt-arena"><b>' + A.ik + ' ' + esc(buyuk(A.ad)) + '</b></div>'
            + '<div class="mt-kutu mt-cos"><div style="flex:1"><small>TRİBÜN COŞKUSU → ' + (K.arena + 1 < ARENA.length ? 'yeni arena: ' + ARENA[K.arena + 1].ik + ' ' + esc(ARENA[K.arena + 1].ad) : 'büyük final arenası') + '</small><div class="mt-bar"><i style="width:' + Math.min(100, Math.round(K.cosku / hed * 100)) + '%"></i></div></div></div>'
            + (s ? '<div class="mt-kutu mt-sira"><span class="mt-kask" style="background:' + renkOf(s) + '"></span><span><small>SIRADA · ' + st.tur + '. TUR · ' + tamam + '/' + n + '</small><b>' + esc(buyuk(ilkAd(s.ad))) + '</b></span>' + (sonraki.length ? '<span class="mt-sonra">sonra: ' + esc(sonraki.join(' · ')) + '</span>' : '') + '</div>' : '')
            + '<div class="mt-dug"><button type="button" data-mt="nasil" title="Hareketler">📜</button><button type="button" data-mt="ayar" title="Ayarlar">⚙️</button><button type="button" id="mt-yeni-btn" data-mt="yeni" title="Turu baştan başlat">↺</button></div>';
        if (G && !_kilit) { G.arena = K.arena; const r = s ? renkOf(s) : '#e84a3a'; G.renk = r; G.ad = s ? buyuk(ilkAd(s.ad)) : ''; }
    }
    const TABLO = [['X', 's', 'Çifte takla + havai fişek'], ['10', 's', 'Alevlerin üstünden takla'], ['9', 's', 'Süpermen'], ['8 · 7', 'k', 'Eller havada · şaha kalkış'], ['6 · 5', 'm', 'Temiz atlayış'], ['4 · 3', 'y', 'Zor geçer, sallanır'], ['2 · 1', 'b', 'Kısa düşer, mindere'], ['M', 'x', 'Komik kaza, kalkar 👍']];
    function kartAc(icHtml, sesli) {
        const p = panel(); if (!p) return; const sh = p.querySelector('.mt-sahne'); if (!sh) return; kartKapat();
        const d = document.createElement('div'); d.className = 'mt-kart'; d.id = 'mt-kart'; d.innerHTML = '<div class="mt-kart-ic">' + icHtml + '</div>'; sh.appendChild(d);
        d.addEventListener('click', (e) => { if (e.target === d) kartKapat(); });
        if (sesli && !sessiz()) { try { if (_klip) _klip.pause(); _klip = new Audio('/ses/kural/motor.mp3?v=2'); const pr = _klip.play(); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { } }
        return d;
    }
    let _nasilAcik = false;
    function kartKapat() { const k = $('mt-kart'); if (k) k.remove(); _nasilAcik = false; }
    function nasilAc(sesli) {
        const d = kartAc('<h3>🏍️ PİKSEL MOTOR GÖSTERİSİ</h3><p>Her ok bir atlayış! Puan ne kadar yüksekse hareket o kadar çılgın. Herkesin okları tribünü coşturur; coşku dolunca yeni arena açılır.</p><div class="mt-tablo">'
            + TABLO.map((r) => '<div><b class="' + r[1] + '">' + r[0] + '</b>' + r[2] + '</div>').join('') + '</div>' + (ayar().kolay ? '<p style="font-size:13px;color:#a9a4d8">Kolaylık açık: yeni başlayanların zayıf okları bir-iki hareket yukarı sayılır.</p>' : '')
            + '<div class="mt-btn"><button type="button" data-k="kapat">▶ Başlayalım</button><button type="button" class="ikinci" data-k="dinle">🔊 Dinle</button></div>', sesli);
        if (!d) return; _nasilAcik = true; d.querySelector('[data-k="kapat"]').onclick = () => { kartKapat(); if (_klip) try { _klip.pause(); } catch (e) { } }; d.querySelector('[data-k="dinle"]').onclick = () => { try { if (_klip) _klip.pause(); _klip = new Audio('/ses/kural/motor.mp3?v=2'); _klip.play().catch(() => { }); } catch (e) { } };
    }
    function ayarAc() {
        const a = ayar(), K = kal();
        const d = kartAc('<h3>⚙️ Motor Gösterisi ayarları</h3><p>Kolaylık: ortalaması düşük çocuğun zayıf okları bir-iki hareket yukarı sayılır (9, 10, X ve M değişmez).</p><div class="mt-btn"><button type="button" data-k="kolay" class="' + (a.kolay ? 'on' : 'ikinci') + '">' + (a.kolay ? '✓ Kolaylık açık' : 'Kolaylık kapalı') + '</button></div>'
            + '<p>Arena (açılanlar):</p><div class="mt-btn">' + ARENA.slice(0, Math.max(1, K.acik)).map((A, i) => '<button type="button" data-ar="' + i + '" class="' + (i === K.arena ? 'on' : 'ikinci') + '">' + A.ik + ' ' + esc(A.ad) + '</button>').join('') + '</div><div class="mt-btn"><button type="button" data-k="kapat">Tamam</button></div>');
        if (!d) return;
        d.querySelector('[data-k="kolay"]').onclick = () => { const x = ayar(); x.kolay = !x.kolay; yaz(A_AYAR, x); ayarAc(); };
        d.querySelectorAll('[data-ar]').forEach((b) => b.onclick = () => { const k = kal(); k.arena = +b.dataset.ar; yaz(A_KAL(), k); if (G) G.arena = k.arena; hud(); ayarAc(); });
        d.querySelector('[data-k="kapat"]').onclick = kartKapat;
    }
    function yeniSor() {
        const f = () => { const st = gun(); st.tur = 1; st.atan = {}; st.takla = {}; yaz(A_GUN(), st); hud(); };
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Motor Gösterisi turu baştan başlasın mı?<br><small>Açılan arenalar ve tribün coşkusu silinmez.</small>', f, 'Baştan başla', 'Vazgeç'); else f();
    }

    /* ================================================================ kabuk */
    function mtSahneKur() {
        const p = panel(); if (!p) return;
        css(); zTemizle(); _kilit = false; if (G) { cancelAnimationFrame(G.raf); G = null; }
        p.innerHTML = '<div class="mt-sahne"><canvas aria-label="Motor gösterisi arenası"></canvas><div class="mt-ust" id="mt-ust"></div></div>';
        const cv = p.querySelector('canvas'), K = kal(), s = siradaki();
        G = { cv, x: cv.getContext('2d'), W: 400, kam: 0, mx: 30, my: ZEMIN, aci: 0, poz: 'normal', renk: s ? renkOf(s) : '#e84a3a', ad: s ? buyuk(ilkAd(s.ad)) : '', arena: K.arena, cosku: 0, parc: [], sars: 0, ak: null, yazi: null, bant: null, bekle: true, sonuc: null };
        boyutla(); try { const ro = new ResizeObserver(boyutla); ro.observe(p.querySelector('.mt-sahne')); G.ro = ro; } catch (e) { }
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-mt]') : null; if (!b) return; if (b.dataset.mt === 'nasil') nasilAc(true); else if (b.dataset.mt === 'ayar') ayarAc(); else if (b.dataset.mt === 'yeni') yeniSor(); };
        hud(); G.raf = requestAnimationFrame(cizim);
        if (_nasilAcik) nasilAc(false); else try { const an = 'dag_km_kural_motor', b = bugun(), test = !!navigator.webdriver && !window.__mtTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(true); } } catch (e) { }
    }
    function mtGuncelle() { const p = panel(); if (!p) return; if (!G || !p.querySelector('.mt-sahne canvas') || G.cv !== p.querySelector('.mt-sahne canvas')) return mtSahneKur(); if (_kilit) return; hud(); }
    function mtSeri(s, i, kaydedilecek, done) {
        if (_bekleyen) { const f = _bekleyen; _bekleyen = null; try { f(); } catch (e) { } }
        zTemizle(); kartKapat();
        const bit = () => { _kilit = false; try { done(); } catch (e) { } hud(); };
        const st = gun(), K = kal(), A = ayar(), key = kimlik(s), ort = ortalama(s), n = Math.max(1, atabilenler().length);
        const oklar = (kaydedilecek || []).map((k) => String(k && typeof k === 'object' ? k.puan : k).toUpperCase()).slice(0, 3);
        const anahtarlar = oklar.map((v) => hareketAnahtar(v, ort, A.kolay));
        // durum HEMEN hesaplanır (animasyon yarıda kalsa da doğru)
        st.atan[key] = st.tur; st.seri++; st.ok += oklar.length; const tk = anahtarlar.filter((k) => k === 'x' || k === 10).length; if (tk) st.takla[key] = (st.takla[key] || 0) + tk;
        const coskuEk = oklar.reduce((a, v) => a + coskuPuan(v), 0); K.cosku = (K.cosku || 0) + coskuEk; K.takla = (K.takla || 0) + tk;
        let yeniArena = null, ilerledi = false; const hed = coskuHedef(n), eskiArena = K.arena;
        if (K.cosku >= hed) { K.cosku -= hed; if (K.arena + 1 < ARENA.length) { K.arena++; K.acik = Math.max(K.acik || 1, K.arena + 1); yeniArena = ARENA[K.arena]; ilerledi = true; } else { K.cosku = 0; yeniArena = ARENA[K.arena]; } }
        const turBitti = herkesAtti(st); if (turBitti) st.tur++;
        yaz(A_GUN(), st); yaz(A_KAL(), K);
        if (!panel() || !G) return bit();
        _kilit = true; G.renk = renkOf(s); G.ad = buyuk(ilkAd(s.ad)); G.mx = 30; G.my = ZEMIN; G.kam = 0; G.sonuc = []; G.tribunVerildi = false; G.arena = ilerledi ? eskiArena : K.arena;
        const PUAN_RENK = (v) => { const p = puanOf(v); return v === 'X' || p >= 9 ? '#f8d81c' : p >= 7 ? '#e84a3a' : p >= 5 ? '#3b82e8' : p >= 3 ? '#8a8ca0' : p > 0 ? '#e9e6d8' : '#7de0f8'; };
        const sirayla = (k) => {
            if (k >= anahtarlar.length) return sonra(seriSonu, 500);
            const v = oklar[k], h = HAREKET[anahtarlar[k]] || HAREKET[0], ek = (A.kolay && anahtarlar[k] !== 'x' && anahtarlar[k] !== 0 && puanOf(v) < 9 && anahtarlar[k] !== puanOf(v)) ? '(' + v + ' attı, kolaylık +' + (anahtarlar[k] - puanOf(v)) + ')' : '';
            G.sonuc[k] = { v, renk: PUAN_RENK(v) };
            atla(k, h, ek, () => sonra(() => sirayla(k + 1), 250));
        };
        const seriSonu = () => {
            const topla = oklar.reduce((a, v) => a + puanOf(v), 0);
            G.bant = { m: G.ad + ' GÖSTERİYİ BİTİRDİ!', alt: oklar.join(' · ') + '  =  ' + topla, t: performance.now(), sure: 1500, renk: G.renk }; SES.ding(); G.cosku = Math.max(G.cosku, 0.6);
            let gec = 1500;
            if (yeniArena) { sonra(() => { if (!G) return; G.arena = K.arena; G.bant = { m: yeniArena.ik + (ilerledi ? ' YENİ ARENA: ' : ' BÜYÜK FİNAL: ') + buyuk(yeniArena.ad) + '!', alt: ilerledi ? 'Tribün coştu, gösteri yeni arenada sürüyor' : 'Tribün yine coştu, bravo!', t: performance.now(), sure: 2200, renk: '#7cff6b' }; klip('arena'); [523, 659, 784, 1046].forEach((f, j) => ton(f, 0.12, j * 0.08)); }, gec); gec += 2200; }
            if (turBitti) { sonra(() => { if (!G) return; G.bant = { m: 'HERKES ATLADI! ' + (st.tur - 1) + '. TUR TAMAM', alt: 'hep birlikte harika bir gösteri', t: performance.now(), sure: 2000, renk: '#f8d81c' }; klip('tur'); SES.tezahurat(); }, gec); gec += 2000; }
            sonra(() => { if (!G) return bit(); G.mx = 30; G.kam = 0; G.sonuc = null; G.bekle = true; bit(); }, gec);
        };
        G.bekle = false; sirayla(0);
    }
    function mtAnlik() { return { gun: JSON.parse(JSON.stringify(gun())), kal: JSON.parse(JSON.stringify(kal())) }; }
    function mtGeriYukle(x) { if (!x) return; zTemizle(); _kilit = false; if (G) { G.ak = null; G.bant = null; G.yazi = null; G.mx = 30; G.kam = 0; G.sonuc = null; G.bekle = true; } if (x.gun) yaz(A_GUN(), x.gun); if (x.kal) yaz(A_KAL(), x.kal); if (G && x.kal) G.arena = x.kal.arena || 0; hud(); }

    window.mtSahneKur = mtSahneKur;
    window.mtGuncelle = mtGuncelle;
    window.mtSeri = mtSeri;
    window.mtAnlik = mtAnlik;
    window.mtGeriYukle = mtGeriYukle;
    window.mtSporcu = (g, ad) => (gun().takla[g + '|' + ad] || 0);
    window._mtIc = { HAREKET, ARENA, hareketAnahtar, bonusOf, coskuHedef, coskuPuan, gun, kal, ayar, durum: () => ({ G: G ? { ak: !!(G.ak), arena: G.arena, W: G.W, bant: G.bant && G.bant.m, yazi: G.yazi && G.yazi.m } : null, kilit: _kilit }) };
})();
