/* ================================================================================================
   🤧 HAPŞIRIK! — Karışık Sınıf › Oyunlar teması 'hapsirik' (2026-10-27).
   Kullanıcı Ortak Canavar'ı sevdi ("ortak bir şeyi devirmek, canavarların ara ara tepki vermesi"), küçük yaş grubu için
   yeni bir oyun istedi; iki taslak turundan sonra "Hapşırık"ı seçti + 4 ek (ses, kahraman anı, rüya baloncuğu, gizli
   hassas nokta) + "karakterler aynı olmasın" (her seviye ayrı bir yaratık: ejder / kurbağa / mamut / ayı).
   OYUN: Yolu kapatan dev yaratık uyuyor. Her ok, atan çocuğun yerinden uçan bir tüy olur ve halka rengine göre bir yeri
   gıdıklar (sarı → burun/hortum, kırmızı → göbek/gıdı, mavi → ayak/pati, siyah-beyaz → kuyruk/sırt/kulak, M → horlar).
   Yaratığın gizli bir PUANI var (5-8): o puanı atanın tüyü gizli yere gider (kulak/koltuk altı…) → kahkaha. Gıdık %100'de
   "ha… haa… HAAAA…" — yaratık başına bir kez %50 "…hıh. Geçti!" (gıdık %80'e iner) — sonra HAPŞUUU!, kahraman anı
   (son tüyü atan), "Hep birlikte: ÇOK YAŞA!", yaratık kenara çekilir, sıradaki yaratık gelir.
   KABUK: skor girişi Oyunlar'ın ortak dock'u (sıradaki sporcu, geri al, tam ekran — app.js). Gerçek seri app.js'te
   _skorKaydetCekirdek ile yazılır; bu dosya yalnız oyun durumunu ve çizimi yönetir:
     hpsSahneKur(panel) · hpsGuncelle() · hpsSeri(s, i, kaydedilecek, done) · hpsAnlik() · hpsGeriYukle(kopya) · hpsSporcuGidik(g, ad)
   DURUM 'dag_km_hapsirik_<konum>' (km-ortak ile her cihaza gider), GÜNE ÖZEL (Kule/Canavar ilkesi):
     { tarih, no, tip, gerekli, gidik, sahte, katki{'g|ad':n}, gizli{yer,deger}, bulan, hapsirtanlar[{tip,ad,g}], seri }
   Rozet: sp.oyun.hapsirik = { hapsirtti, gizli } (Canavar koleksiyonu gibi, geri al bunu geri almaz).
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const NS = 'http://www.w3.org/2000/svg';
    const rnd = (a) => a[Math.floor(Math.random() * a.length)];
    function hash(m) { let h = 2166136261; for (let i = 0; i < m.length; i++) { h ^= m.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
    function bugun() { return typeof bugunISO === 'function' ? bugunISO() : new Date().toISOString().slice(0, 10); }
const ic = (k) => { try { return typeof kmOyunIcerik !== 'function' || kmOyunIcerik('hapsirik', k); } catch (e) { return true; } }; // 🧩 Ayarlar › Oyunun içeriği
    function konum() { return (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan'; }
    function ilkAd(ad) { return typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]; }
    function kacis(t) { return typeof esc === 'function' ? esc(t) : String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
    function halka(v) { v = String(v); if (v === 'M' || v === '0') return 'gri'; const d = v === 'X' ? 10 : +v; return d >= 9 ? 'sari' : d >= 7 ? 'kirmizi' : d >= 5 ? 'mavi' : 'siyahbeyaz'; }
    function okDeger(v) { v = String(v); return v === 'X' ? 10 : v === 'M' ? 0 : (+v || 0); }

    /* ---------------- SES (WebAudio sentezi, dosya yok; cihaza özel aç/kapa) ---------------- */
    let AC = null;
    function sesAcik() { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1' && localStorage.getItem('dag_hps_ses') !== '0'; } catch (e) { return true; } }
    function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (AC && AC.state === 'suspended') AC.resume(); return AC; }
    function ton(f1, f2, dur, tip, vol, gec) {
        const a = ac(); if (!a || !sesAcik()) return; const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain();
        o.type = tip || 'sine'; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .15, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + dur);
        o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
    }
    function hisirti(dur, f1, f2, vol, gec, q) {
        const a = ac(); if (!a || !sesAcik()) return; const t = a.currentTime + (gec || 0), n = Math.floor(a.sampleRate * dur), buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
        const s = a.createBufferSource(); s.buffer = buf; const f = a.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q || 1;
        f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2 || f1, t + dur);
        const g = a.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol || .1, t + dur * .15); g.gain.exponentialRampToValueAtTime(.001, t + dur);
        s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur + .05);
    }
    function P() { return (Y[_aktifTip] || Y.ejder).perde; }
    const SES = {
        // v512 horlama: nefes alırken titreşimli (LFO) gırlama, verirken ıslık / pıf / vırık — yaratığın HORLA.ses profiline göre
        horlaAl(guc) {
            const a = ac(); if (!a || !sesAcik()) return; guc = guc || 1; const t = a.currentTime, d = 1.45;
            if (_aktifTip === 'kurbaga') { ton(170, 120, .2, 'square', .06); ton(160, 105, .26, 'square', .06, .28); ton(150, 95, .3, 'square', .05, .62); return; }
            try {
                const o = a.createOscillator(), lp = a.createBiquadFilter(), amp = a.createGain(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain();
                o.type = 'sawtooth'; o.frequency.setValueAtTime(62 * P(), t); o.frequency.linearRampToValueAtTime(78 * P(), t + d);
                lp.type = 'lowpass'; lp.frequency.value = 420 * P(); lp.Q.value = 4;
                lfo.type = 'square'; lfo.frequency.setValueAtTime(22, t); lfo.frequency.linearRampToValueAtTime(30, t + d); lg.gain.value = .5; amp.gain.value = .5;
                lfo.connect(lg).connect(amp.gain);
                g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16 * guc, t + d * .75); g.gain.exponentialRampToValueAtTime(.001, t + d);
                o.connect(lp).connect(amp).connect(g).connect(a.destination); o.start(t); lfo.start(t); o.stop(t + d + .05); lfo.stop(t + d + .05);
            } catch (e) { }
            hisirti(d, 240 * P(), 380 * P(), .05 * guc, 0, 2.5);
        },
        horlaVer() {
            const tur = (HORLA[_aktifTip] || {}).ses || 'islik';
            if (tur === 'islik') { ton(980 * P(), 1500 * P(), .45, 'sine', .045); ton(1500 * P(), 820 * P(), .6, 'sine', .04, .42); hisirti(.9, 1200, 600, .025, 0, 1); }
            else if (tur === 'puf') { hisirti(.22, 1800, 900, .1, 0, 1.2); hisirti(.5, 900, 300, .05, .2, .8); ton(140, 90, .12, 'sine', .08); }
            else if (tur === 'vrak') { ton(210, 150, .14, 'square', .05); ton(240, 170, .12, 'square', .045, .2); }
            else if (tur === 'fiskiye') { hisirti(.9, 2400, 4200, .07, 0, .7); }
            else if (tur === 'hu') { ton(420, 380, .35, 'sine', .07); ton(400, 360, .5, 'sine', .07, .45); }
            else hisirti(1, 700, 260, .05, 0, .8);
        },
        patla() { ton(700, 1700, .05, 'sine', .14); hisirti(.08, 3200, 2000, .08, 0, 2); },
        sapir() { for (let i = 0; i < 3; i++) { ton(240 * P(), 150 * P(), .07, 'triangle', .1, i * .2); hisirti(.05, 2200, 1500, .04, i * .2 + .03, 3); } },
        himm() { ton(190 * P(), 150 * P(), .7, 'triangle', .06); ton(150 * P(), 175 * P(), .5, 'triangle', .05, .65); },
        horla() { if (_aktifTip === 'kurbaga') { ton(160, 110, .18, 'square', .05); ton(150, 100, .22, 'square', .05, .26); return; } hisirti(1.2, 260 * P(), 160 * P(), .07, 0, 3); ton(64 * P(), 52 * P(), 1.2, 'sawtooth', .035); },
        tuy() { hisirti(.4, 2600, 800, .05, 0, 1.5); },
        burun() { hisirti(.22, 4200, 5200, .08, 0, 4); hisirti(.18, 4200, 3000, .06, .25, 4); },
        kikir() { for (let i = 0; i < 5; i++) ton((720 + (i % 2) * 90) * P(), (820 + (i % 2) * 90) * P(), .08, 'triangle', .1, i * .1); },
        ayak() { ton(520 * P(), 1300 * P(), .22, 'sine', .1); ton(600 * P(), 1500 * P(), .18, 'sine', .07, .22); },
        kuyruk() { hisirti(.32, 1400, 350, .07, 0, 1.2); },
        pit() { ton(320, 180, .09, 'sine', .1); },
        ha(n) { ton((170 + n * 45) * P(), (240 + n * 70) * P(), .45 + n * .2, 'sawtooth', .05 + n * .03); hisirti(.45 + n * .2, 700, 1400, .04 + n * .03, 0, .8); },
        hapsu() { hisirti(1.1, 2600, 250, .45, 0, .5); ton(160 * P(), 38, .7, 'square', .18); ton(90, 30, .9, 'sine', .3); if (_aktifTip === 'mamut') { ton(330, 520, .5, 'sawtooth', .12, .05); ton(520, 300, .6, 'sawtooth', .1, .5); } },
        gecti() { ton(300 * P(), 180 * P(), .5, 'triangle', .1); },
        gizli() { [880, 1175, 1568, 2093].forEach((f, i) => ton(f, f * 1.01, .2, 'sine', .12, i * .08)); },
        kahkaha() { for (let i = 0; i < 8; i++) ton((380 + (i % 2) * 140) * P(), (330 + (i % 2) * 140) * P(), .11, 'square', .05, i * .13); },
        ruya() { ton(990, 1320, .25, 'sine', .06); ton(1320, 880, .3, 'sine', .05, .18); },
        fanfar() { [523, 659, 784, 1046].forEach((f, i) => ton(f, f, .3, 'triangle', .13, i * .13)); ton(1046, 1046, .6, 'triangle', .12, .55); },
        cokyasa() { [392, 523, 659].forEach((f, i) => ton(f, f, .22, 'triangle', .1, i * .1)); },
        geldi() { [330, 392, 494].forEach((f, i) => ton(f * P(), f * P(), .2, 'triangle', .08, i * .12)); }
    };

    /* ---------------- YARATIKLAR — hepsi aynı yerel çerçevede çizilir (yer y=500, baş solda x≈300-560, gövde sağda ≤990).
       Ortak parça kimlikleri: hps-nefes(gövde soluması) hps-govde hps-bas hps-burun hps-ayak hps-kuyruk hps-yanak hps-agiz
       hps-go1/2 (açık göz) hps-gk1/2 (kapalı göz) hps-balon (burun balonu) hps-zzz · hedef işaretleri hps-h-<yer>. ---------- */
    const KOYU_GOZ = '#1e1a18';
    function gozler(a, b, r, koyu) {
        return [a, b].map((p, i) => `<path id="hps-gk${i + 1}" d="M${p[0] - r} ${p[1]} q${r} ${r * .7} ${r * 2} 0" fill="none" stroke="${koyu}" stroke-width="5" stroke-linecap="round"/>`
            + `<g id="hps-go${i + 1}" opacity="0"><circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#fff" stroke="${koyu}" stroke-width="3"/><circle cx="${p[0] - r * .3}" cy="${p[1] + 2}" r="${r * .5}" fill="${KOYU_GOZ}"/><circle cx="${p[0] - r * .5}" cy="${p[1] - r * .2}" r="${r * .18}" fill="#fff"/></g>`).join('');
    }
    function zzz(x, y) { const z = (dx, dy, b, gec, h) => `<text class="hps-zzzt" style="animation-delay:${gec}s" x="${x + dx}" y="${y + dy}" font-size="${b}" font-weight="900" fill="#e3efff" stroke="#24304d" stroke-width="5" stroke-linejoin="round" paint-order="stroke" font-family="'Baloo 2',Nunito,sans-serif">${h}</text>`; return `<g id="hps-zzz">${z(0, 0, 30, 0, 'z')}${z(16, -18, 36, 1.4, 'Z')}${z(30, -40, 44, 2.8, 'Z')}</g>`; }
    function balon(x, y, r) { return `<circle id="hps-balon" class="hps-burun-balon" style="transform-box:fill-box;transform-origin:right bottom" cx="${x}" cy="${y}" r="${r}" fill="#cfe9ff" opacity=".55" stroke="#fff" stroke-width="2"/>`; }
    function hedef(yer, x, y) { return `<circle id="hps-h-${yer}" cx="${x}" cy="${y}" r="2" opacity="0"/>`; }
    // Tüy (40×40): yumuşak bayrak + sap. Emoji kullanılmıyor — 🪶 eski tablet/Windows'ta kare görünüyordu.
    const TUY_SVG_IC = '<path d="M35 4C22 5 9 15 7 31c5-1 11-4 15-8-4 0-6-1-7-2 4 0 8-2 11-5-3 0-5-1-6-2 5-1 9-4 15-10z" fill="#fff7e6" stroke="#c9a66b" stroke-width="1.6" stroke-linejoin="round"/><path d="M35 4L4 37" stroke="#a8844a" stroke-width="2" stroke-linecap="round"/>';
    function og(id, x, y) { return `id="${id}" style="transform-box:view-box;transform-origin:${x}px ${y}px"`; }

    /* ---------------- 📖 MASAL KİTABI GÖRÜNÜMÜ (v415, kullanıcı iki taslaktan "Masal Kitabı"nı seçti) ----------------
       Yaratıklar tek tek yeniden çizilmedi: her düz renk otomatik olarak üstten ışık alan yumuşak bir kürk geçişine döner,
       koyu konturlar silikleşir (göz/ağız hariç). Arkada ay ışığı + katman katman manzara + ateş böceği/kar, önde çimen,
       kenarlarda gölge. Hapşırık yaklaşınca kamera yüze yaklaşır (kamYakin/kamGeri). */
    function hx(h) { h = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(h.substr(i, 2), 16)); }
    function karis(a, b, t) { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); }
    const BOYAMA = ['#ffffff', '#1e1a18', '#5a2620', '#cfe9ff'];
    function masalBoya(svg, c) {
        const renkler = new Set(); svg.replace(/fill="(#[0-9a-fA-F]{6})"/g, (m, r) => { renkler.add(r.toLowerCase()); return m; });
        let defs = '';
        renkler.forEach((r) => { if (BOYAMA.indexOf(r) >= 0) return; defs += `<radialGradient id="hps-m-${r.slice(1)}" cx=".38" cy=".28" r=".9"><stop offset="0" stop-color="${karis(r, '#fff4dc', .32)}"/><stop offset=".55" stop-color="${r}"/><stop offset="1" stop-color="${karis(r, '#0a0710', .38)}"/></radialGradient>`; });
        svg = svg.replace(/fill="(#[0-9a-fA-F]{6})"/g, (m, r) => BOYAMA.indexOf(r.toLowerCase()) >= 0 ? m : `fill="url(#hps-m-${r.toLowerCase().slice(1)})"`);
        // ince koyu konturlar silikleşir (kalın uzuv çizgileri — kuyruk/hortum — olduğu gibi kalır)
        if (c.koyu) svg = svg.split(`stroke="${c.koyu}"`).join(`stroke="${c.koyu}" stroke-opacity=".3"`);
        return { svg, defs };
    }
    const MANZARA = { ejder: 'dag', kurbaga: 'orman', mamut: 'kar', ayi: 'orman', timsah: 'orman', kaplumbaga: 'deniz', balina: 'deniz', salyangoz: 'tepe', aslan: 'savana', penguen: 'kar', ahtapot: 'deniz', baykus: 'orman' };
    // sözde-rastgele ama her çizimde aynı (titreme yok)
    function sr(i) { const x = Math.sin(i * 12.9898) * 43758.5453; return x - Math.floor(x); }
    function manzaraSVG(tip, c) {
        const tur = MANZARA[tip] || 'orman', g0 = c.gok[0], g1 = c.gok[1];
        const renk = [karis(g1, g0, .2), karis(g0, g1, .25), karis(g0, '#05070c', .35)];
        let s = '';
        if (tur === 'dag' || tur === 'kar') {
            [0, 1, 2].forEach((k) => {
                const taban = 500, r = tur === 'kar' ? [karis(g1, '#ffffff', .45), karis(g1, '#dfeaf5', .2), karis(g0, g1, .45)][k] : renk[k];
                let d = `M-400 ${taban}`; const zirveler = [];
                for (let x = -400 + k * 70; x <= 1400; x += 190 + k * 50) { const h = 120 + sr(x + k * 7) * (150 - k * 30); d += ` L${x} ${taban - h}`; zirveler.push([x, taban - h]); d += ` L${x + 95 + k * 25} ${taban - h * .45}`; }
                s += `<path d="${d} L1400 ${taban}Z" fill="${r}" opacity="${[.55, .75, .95][k]}"/>`;
                if (tur === 'kar' && k < 2) s += zirveler.map(([x, y]) => `<path d="M${x - 30} ${y + 34} L${x} ${y} L${x + 30} ${y + 34} q-15 -8 -30 4 q-15 -12 -30 -4z" fill="#ffffff" opacity=".75"/>`).join('');
            });
        } else if (tur === 'orman') {
            [[.4, renk[0], 380, 0], [.65, renk[1], 420, 1], [.95, renk[2], 470, 2]].forEach(([o, r, taban, k]) => {
                for (let x = -400 + k * 37; x < 1400; x += 64 + k * 14) { const h = 110 + sr(x * 3 + k) * 100, w = 34 + k * 7; s += `<path d="M${x} ${taban} l${w} -${h} l${w} ${h}z M${x + 8} ${taban - h * .35} l${w - 8} -${h * .5} l${w - 8} ${h * .5}z" fill="${r}" opacity="${o}"/>`; }
                s += `<rect x="-400" y="${taban - 2}" width="1800" height="${504 - taban}" fill="${r}" opacity="${o}"/>`;
            });
        } else if (tur === 'tepe') {
            [0, 1, 2].forEach((k) => { let d = `M-400 500 L-400 ${380 + k * 30}`; for (let x = -400; x < 1400; x += 260) d += ` Q${x + 130} ${300 + k * 40 + sr(x + k) * 50} ${x + 260} ${380 + k * 30}`; s += `<path d="${d} L1400 500Z" fill="${karis(renk[k], '#2f5a2a', .35)}" opacity="${[.5, .75, .95][k]}"/>`; });
        } else if (tur === 'savana') {
            s += `<path d="M-400 500 L-400 420 Q0 360 300 410 T1000 390 T1400 410 L1400 500Z" fill="${renk[1]}" opacity=".7"/>`;
            [[-120, 1], [160, .8], [880, 1.1], [1150, .9]].forEach(([x, b]) => { s += `<g opacity=".85" fill="${renk[2]}"><rect x="${x - 5 * b}" y="${500 - 110 * b}" width="${10 * b}" height="${110 * b}"/><ellipse cx="${x}" cy="${500 - 115 * b}" rx="${85 * b}" ry="${18 * b}"/><ellipse cx="${x - 30 * b}" cy="${500 - 128 * b}" rx="${45 * b}" ry="${12 * b}"/></g>`; });
        } else { // deniz
            s += `<rect x="-400" y="380" width="1800" height="125" fill="${karis(g0, g1, .55)}" opacity=".9"/>`;
            s += [0, 1, 2, 3, 4].map((k) => `<ellipse cx="470" cy="${392 + k * 22}" rx="${70 - k * 10}" ry="3" fill="#fff4d0" opacity="${.45 - k * .07}"/>`).join('');
            s += `<path d="M-200 382 q90 -50 180 0z M760 382 q120 -70 260 0z" fill="${renk[2]}" opacity=".8"/>`;
        }
        // sis
        s += `<rect x="-400" y="360" width="1800" height="140" fill="url(#hps-sis)"/>`;
        return s;
    }
    function masalDefs() {
        return `<radialGradient id="hps-ay"><stop offset="0" stop-color="#fff6d6" stop-opacity=".85"/><stop offset=".22" stop-color="#ffe9a8" stop-opacity=".3"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></radialGradient>
          <radialGradient id="hps-bocekg"><stop offset="0" stop-color="#fffbd0"/><stop offset=".35" stop-color="#fff07a" stop-opacity=".8"/><stop offset="1" stop-color="#ffe066" stop-opacity="0"/></radialGradient>
          <radialGradient id="hps-polen"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="#ffe27a" stop-opacity=".85"/><stop offset="1" stop-color="#ffd23f" stop-opacity="0"/></radialGradient>
          <radialGradient id="hps-golge"><stop offset="0" stop-color="#000" stop-opacity=".55"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
          <radialGradient id="hps-vinyet" cx=".5" cy=".5" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient>
          <linearGradient id="hps-sis" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe8ff" stop-opacity="0"/><stop offset=".6" stop-color="#dfe8ff" stop-opacity=".09"/><stop offset="1" stop-color="#dfe8ff" stop-opacity="0"/></linearGradient>`;
    }
    function ayVeBocek(tip) {
        const kar = MANZARA[tip] === 'kar';
        // Baykuş'un sahnesinde zaten kocaman bir ay var
        let s = tip === 'baykus' ? '' : `<circle cx="470" cy="84" r="150" fill="url(#hps-ay)"/><circle cx="470" cy="84" r="30" fill="#fff4d0"/><circle cx="460" cy="76" r="6" fill="#efe0b4" opacity=".6"/><circle cx="480" cy="94" r="4" fill="#efe0b4" opacity=".5"/>`;
        s += '<g id="hps-bocekler">' + Array.from({ length: kar ? 26 : 14 }, (_, i) => kar
            ? `<circle class="hps-kar" style="animation-delay:-${(sr(i + 3) * 9).toFixed(1)}s;animation-duration:${(7 + sr(i) * 5).toFixed(1)}s" cx="${(sr(i + 1) * 1100 - 50).toFixed(0)}" cy="-20" r="${(2 + sr(i + 7) * 3).toFixed(1)}" fill="#fff" opacity=".8"/>`
            : `<circle class="hps-bocek" style="animation-delay:-${(sr(i + 3) * 4).toFixed(1)}s;animation-duration:${(3 + sr(i) * 2.5).toFixed(1)}s" cx="${(sr(i + 1) * 1000).toFixed(0)}" cy="${(170 + sr(i + 5) * 300).toFixed(0)}" r="9" fill="url(#hps-bocekg)"/>`).join('') + '</g>';
        return s;
    }
    function onPlan(tip, c) {
        const tur = MANZARA[tip] || 'orman';
        if (tur === 'deniz') return '';
        if (tur === 'kar') return `<path d="M-400 560 L-400 540 Q-200 515 0 538 T400 536 T800 540 T1200 532 T1400 540 V560Z" fill="#f4f9ff" opacity=".9"/>`;
        const r = karis(c.zemin[0], '#05070c', .55);
        return '<g opacity=".95">' + Array.from({ length: 70 }, (_, i) => { const x = 440 + i * 9 + sr(i) * 6, h = 18 + sr(i + 9) * 30, e = (sr(i + 4) - .5) * 14; return `<path d="M${x.toFixed(0)} 562 q${e.toFixed(0)} -${(h * .6).toFixed(0)} ${(e * .5).toFixed(0)} -${h.toFixed(0)}" stroke="${r}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join('') + '</g>';
    }

    const Y = {
        ejder: {
            ad: 'Uykucu Ejder', ikon: '🐉', perde: 1, ten: '#6fae74', koyu: '#2f5e3a', karin: '#e8dca0',
            yer: 'KÖYÜN TÜNELİ', gok: ['#2b3550', '#5f6f8c'], zemin: ['#4f5e3a', '#6a7c48'],
            bolge: { burun: 'BURUN', gobek: 'GÖBEK', ayak: 'AYAK', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'kulak', ad: 'KULAK', iy: 'kulağı', emoji: '👂' }, { yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'cene', ad: 'ÇENE', iy: 'çenesi', emoji: '😆' }],
            ruya: ['🎂', 'mmm... pasta...'], karisik: ['🥦', 'Pasta BROKOLİ oldu!'], ruyaXY: [470, 215],
            hapsirik: { cesit: 'toz', renk: ['#efe6cc', '#e0d4b0', '#f6efd8'] },
            agiz: { uyku: 'M372 444 q30 12 64 -4', ha: 'M378 440 q28 -2 54 -2', acik: 'M380 432 a22 16 0 1 0 44 0 a22 16 0 1 0 -44 0', utanc: 'M380 440 a14 10 0 1 0 28 0 a14 10 0 1 0 -28 0', gulumse: 'M374 438 q30 22 64 -2' },
            arka() {
                return `<path d="M430 500 Q450 140 700 90 Q960 60 1010 160 V500Z" fill="#4a4740"/><path d="M480 500 Q470 250 600 200 Q640 185 650 220" fill="none" stroke="#5c5850" stroke-width="10"/>
                    <path d="M520 500 Q525 170 745 150 Q955 150 965 500Z" fill="#14161b"/>`;
            },
            isikXY: [760, 380],
            svg(c) {
                let dik = ''; for (let a = 200; a <= 330; a += 13) { const t = a * Math.PI / 180, x = 690 + 195 * Math.cos(t), y = 410 + 88 * Math.sin(t), nx = Math.cos(t), ny = Math.sin(t); dik += `<path d="M${x - ny * 11} ${y + nx * 11} L${x + nx * 24} ${y + ny * 24} L${x + ny * 11} ${y - nx * 11}Z" fill="${c.koyu}"/>`; }
                return `<g ${og('hps-kuyruk', 860, 470)}><path d="M860 462 Q980 500 900 528 Q780 548 650 520" fill="none" stroke="${c.ten}" stroke-width="34" stroke-linecap="round"/><path d="M652 520 l-34 -22 l6 24 l-14 18z" fill="${c.koyu}"/></g>
                <g ${og('hps-nefes', 690, 500)} class="hps-nefes"><g ${og('hps-govde', 690, 500)}>${dik}
                  <path d="M640 345 Q705 245 800 300 Q768 308 778 336 Q740 330 722 352Z" fill="${c.koyu}" opacity=".75"/>
                  <ellipse cx="690" cy="410" rx="195" ry="88" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="660" cy="452" rx="150" ry="40" fill="${c.karin}"/>
                  ${[560, 600, 640, 680, 720, 760].map((x) => `<path d="M${x} 420 q4 30 0 62" stroke="${c.koyu}" stroke-width="2.5" fill="none" opacity=".35"/>`).join('')}
                  <ellipse cx="640" cy="360" rx="70" ry="18" fill="#fff" opacity=".13"/></g></g>
                <g ${og('hps-ayak', 820, 495)}><ellipse cx="842" cy="478" rx="44" ry="26" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[0, 1, 2].map((i) => `<circle cx="872" cy="${462 + i * 14}" r="8" fill="${c.karin}" stroke="${c.koyu}" stroke-width="2"/>`).join('')}<ellipse cx="840" cy="480" rx="16" ry="11" fill="${c.karin}"/></g>
                <ellipse cx="470" cy="482" rx="40" ry="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-bas', 530, 430)}>
                  <path d="M500 330 l-10 -42 l30 32z M535 336 l6 -40 l20 38z" fill="#efe6d0" stroke="${c.koyu}" stroke-width="3"/>
                  <path ${og('hps-kulak', 545, 355)} d="M540 350 l34 -14 l-8 24 l30 -2 l-22 22z" fill="${c.koyu}" opacity=".8"/>
                  <ellipse cx="472" cy="388" rx="84" ry="66" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="394" cy="412" rx="64" ry="44" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="455" cy="350" rx="40" ry="12" fill="#fff" opacity=".15"/>
                  <g ${og('hps-burun', 352, 410)}><ellipse cx="352" cy="398" rx="9" ry="6" fill="${c.koyu}"/><ellipse cx="356" cy="424" rx="9" ry="6" fill="${c.koyu}"/></g>
                  ${balon(318, 404, 26)}
                  <ellipse id="hps-yanak" cx="455" cy="420" rx="22" ry="12" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([467, 364], [511, 358], 15, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(520, 300)}
                </g>
                ${hedef('burun', 350, 412)}${hedef('gobek', 660, 452)}${hedef('ayak', 842, 474)}${hedef('kuyruk', 760, 516)}
                ${hedef('kulak', 572, 352)}${hedef('koltuk', 516, 466)}${hedef('cene', 420, 452)}`;
            }
        },
        kurbaga: {
            ad: 'Koca Vırak', ikon: '🐸', perde: 1.35, ten: '#7cbf5a', koyu: '#2f6a2a', karin: '#eaf2b8',
            yer: 'BATAKLIK KÖPRÜSÜ', gok: ['#1c2e33', '#3f6460'], zemin: ['#2f5a4c', '#4a7a5e'],
            bolge: { burun: 'BURUN', gobek: 'GIDI', ayak: 'PERDE AYAK', kuyruk: 'SIRT' },
            gizliler: [{ yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'diz', ad: 'DİZ', iy: 'dizi', emoji: '😝' }, { yer: 'yanak', ad: 'YANAK', iy: 'yanağı', emoji: '😊' }],
            ruya: ['🐝', 'vızzz... arı...'], karisik: ['🧦', 'Arı ÇORAP oldu!'], ruyaXY: [440, 150],
            hapsirik: { cesit: 'kabarcik', renk: ['#bfeeff', '#d8fff0', '#9fe3d0'] },
            agiz: { uyku: 'M470 372 Q595 402 720 372', ha: 'M480 378 Q595 384 710 378', acik: 'M520 372 Q595 446 670 372 Q595 390 520 372Z', utanc: 'M582 384 a12 9 0 1 0 24 0 a12 9 0 1 0 -24 0', gulumse: 'M470 366 Q595 424 720 366' },
            arka() {
                return `<rect x="540" y="230" width="26" height="275" rx="8" fill="#5a4330"/><rect x="930" y="230" width="26" height="275" rx="8" fill="#5a4330"/>
                    <path d="M520 250 Q748 160 976 250" fill="none" stroke="#6b5038" stroke-width="22" stroke-linecap="round"/>
                    <path d="M566 500 V262 Q748 196 930 262 V500Z" fill="#0f1d1e"/>
                    ${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${590 + i * 62} 500 v-${30 + (i % 3) * 18}" stroke="#2f5a4c" stroke-width="5"/>`).join('')}`;
            },
            isikXY: [748, 380],
            svg(c) {
                return `<g ${og('hps-nefes', 640, 500)} class="hps-nefes">
                  <ellipse cx="800" cy="455" rx="95" ry="48" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                  <path d="M860 490 l34 -8 l-10 14 l18 6 l-36 4z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/>
                  <g ${og('hps-govde', 640, 500)}><ellipse cx="640" cy="400" rx="185" ry="105" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                    <ellipse cx="610" cy="444" rx="125" ry="58" fill="${c.karin}"/><ellipse cx="600" cy="330" rx="90" ry="20" fill="#fff" opacity=".12"/></g>
                  <g ${og('hps-kuyruk', 750, 360)}>${[[700, 330, 14], [760, 352, 10], [735, 388, 9], [800, 388, 12], [785, 322, 8]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.koyu}" opacity=".45"/>`).join('')}</g>
                </g>
                <ellipse cx="500" cy="470" rx="34" ry="28" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><ellipse cx="700" cy="476" rx="34" ry="26" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-ayak', 490, 488)}><path d="M440 500 l20 -22 l10 20 l12 -22 l10 22 l16 -20 l6 22z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3" stroke-linejoin="round"/></g>
                <path d="M720 500 l14 -18 l10 16 l12 -18 l10 18 l12 -16 l4 18z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3" stroke-linejoin="round"/>
                <g ${og('hps-bas', 600, 400)}>
                  <circle cx="540" cy="292" r="46" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/><circle cx="660" cy="284" r="46" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  ${gozler([540, 288], [660, 280], 28, c.koyu)}
                  <g ${og('hps-burun', 598, 338)}><ellipse cx="585" cy="340" rx="6" ry="4" fill="${c.koyu}"/><ellipse cx="612" cy="338" rx="6" ry="4" fill="${c.koyu}"/></g>
                  ${balon(566, 322, 22)}
                  <ellipse ${og('hps-gidi', 595, 410)} cx="595" cy="410" rx="62" ry="28" fill="#f2c7c0" opacity=".9" stroke="${c.koyu}" stroke-width="2"/>
                  <ellipse id="hps-yanak" cx="498" cy="356" rx="20" ry="10" fill="#ff8fa8" opacity=".25"/>
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="5" stroke-linecap="round"/>
                  ${zzz(690, 230)}
                </g>
                ${hedef('burun', 598, 338)}${hedef('gobek', 595, 412)}${hedef('ayak', 468, 492)}${hedef('kuyruk', 752, 356)}
                ${hedef('koltuk', 528, 448)}${hedef('diz', 862, 428)}${hedef('yanak', 498, 356)}`;
            }
        },
        mamut: {
            ad: 'Tüylü Mamut', ikon: '🐘', perde: .7, ten: '#9a6a48', koyu: '#4a2e1c', karin: '#c79a74',
            yer: 'BUZ GEÇİDİ', gok: ['#1e2a40', '#5d7a9c'], zemin: ['#cfe2ef', '#eef6fb'],
            bolge: { burun: 'HORTUM', gobek: 'GÖBEK', ayak: 'AYAK', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'kulak', ad: 'KULAK', iy: 'kulağı', emoji: '👂' }, { yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'sirt', ad: 'SIRT', iy: 'sırtı', emoji: '🙃' }],
            ruya: ['🍉', 'karpuuuz...'], karisik: ['⛄', 'Karpuz KARDAN ADAM oldu!'], ruyaXY: [440, 100],
            hapsirik: { cesit: 'kar', renk: ['#ffffff', '#dff1ff', '#c8e6ff'] },
            agiz: { uyku: 'M445 352 q12 6 24 0', ha: 'M443 352 h28', acik: 'M445 345 a12 9 0 1 0 24 0 a12 9 0 1 0 -24 0', utanc: 'M450 350 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0', gulumse: 'M442 348 q14 14 30 0' },
            arka() {
                return `<path d="M450 500 Q470 200 620 120 Q760 60 900 120 Q1010 180 1010 500Z" fill="#a9cbe4" opacity=".9"/>
                    <path d="M540 500 Q545 210 745 190 Q945 190 955 500Z" fill="#1b2a3c"/>
                    <path d="M540 500 Q545 210 745 190 Q945 190 955 500" fill="none" stroke="#e6f4ff" stroke-width="10" opacity=".7"/>
                    ${[600, 660, 720, 780, 840, 900].map((x, i) => `<path d="M${x} ${200 + (i % 2) * 6} l8 ${22 + (i % 3) * 8} l8 -${22 + (i % 3) * 8}z" fill="#e6f4ff" opacity=".8"/>`).join('')}`;
            },
            isikXY: [748, 390],
            svg(c) {
                const kil = (x, y) => `<path d="M${x} ${y} q6 14 -2 26" fill="none" stroke="${c.koyu}" stroke-width="3" opacity=".45" stroke-linecap="round"/>`;
                return `<g ${og('hps-kuyruk', 955, 300)}><path d="M955 300 Q990 330 984 372" fill="none" stroke="${c.koyu}" stroke-width="7" stroke-linecap="round"/><ellipse cx="984" cy="380" rx="11" ry="16" fill="${c.koyu}"/></g>
                <rect x="850" y="398" width="60" height="102" rx="18" fill="${c.koyu}"/><rect x="770" y="408" width="55" height="92" rx="18" fill="${c.koyu}"/>
                <g ${og('hps-nefes', 740, 430)} class="hps-nefes"><g ${og('hps-govde', 740, 430)}>
                  <path d="M520 330 Q560 190 740 185 Q920 180 965 300 Q975 420 900 432 L560 432 Q505 420 520 330Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  ${[[600, 220], [660, 200], [730, 192], [800, 196], [870, 214], [930, 250], [620, 300], [700, 280], [780, 290], [860, 300], [920, 340], [650, 370], [740, 370], [830, 380]].map((p) => kil(p[0], p[1])).join('')}
                  <ellipse cx="720" cy="422" rx="150" ry="22" fill="${c.karin}" opacity=".8"/><ellipse cx="700" cy="230" rx="90" ry="20" fill="#fff" opacity=".1"/></g></g>
                <rect x="650" y="405" width="58" height="95" rx="18" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-ayak', 590, 420)}><rect x="560" y="398" width="62" height="102" rx="18" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[572, 588, 604].map((x) => `<ellipse cx="${x}" cy="494" rx="7" ry="5" fill="#f2ead8"/>`).join('')}</g>
                <g ${og('hps-bas', 520, 330)}>
                  <ellipse ${og('hps-kulak', 520, 270)} cx="548" cy="300" rx="42" ry="62" fill="${c.koyu}" opacity=".85"/>
                  <path d="M440 380 Q340 380 372 446 Q392 486 360 488" fill="none" stroke="${c.koyu}" stroke-width="44" stroke-linecap="round"/>
                  <path d="M440 380 Q340 380 372 446 Q392 486 360 488" fill="none" stroke="${c.ten}" stroke-width="36" stroke-linecap="round"/>
                  ${[400, 380, 375, 380].map((x, i) => `<path d="M${x - 14} ${398 + i * 22} h28" stroke="${c.koyu}" stroke-width="2.5" opacity=".4"/>`).join('')}
                  <circle cx="470" cy="290" r="86" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <path d="M420 212 l10 -26 l14 22 l12 -28 l12 26 l14 -22 l8 28" fill="${c.koyu}" stroke="${c.koyu}" stroke-width="3" stroke-linejoin="round"/>
                  <ellipse cx="450" cy="250" rx="40" ry="14" fill="#fff" opacity=".13"/>
                  <path d="M430 352 Q380 410 326 384" fill="none" stroke="#f5efe0" stroke-width="14" stroke-linecap="round"/><path d="M468 360 Q414 420 352 404" fill="none" stroke="#efe6d0" stroke-width="12" stroke-linecap="round"/>
                  <g ${og('hps-burun', 362, 484)}><circle cx="360" cy="488" r="19" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><ellipse cx="352" cy="490" rx="4" ry="3" fill="${c.koyu}"/><ellipse cx="366" cy="491" rx="4" ry="3" fill="${c.koyu}"/></g>
                  ${balon(330, 470, 22)}
                  <ellipse id="hps-yanak" cx="508" cy="318" rx="18" ry="10" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([444, 286], [494, 280], 12, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(520, 190)}
                </g>
                ${hedef('burun', 360, 486)}${hedef('gobek', 720, 414)}${hedef('ayak', 592, 470)}${hedef('kuyruk', 984, 378)}
                ${hedef('kulak', 556, 300)}${hedef('koltuk', 632, 416)}${hedef('sirt', 760, 205)}`;
            }
        },
        ayi: {
            ad: 'Uykucu Ayı', ikon: '🐻', perde: .82, ten: '#8a5a3a', koyu: '#3e2414', karin: '#d8b48c',
            yer: 'ORMAN KAPISI', gok: ['#16241c', '#3a5240'], zemin: ['#2d3f24', '#46603a'],
            bolge: { burun: 'BURUN', gobek: 'GÖBEK', ayak: 'PATİ', kuyruk: 'KULAK' },
            gizliler: [{ yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'gidi', ad: 'GIDI', iy: 'gıdısı', emoji: '😆' }, { yer: 'gobekdeligi', ad: 'GÖBEK DELİĞİ', iy: 'göbek deliği', emoji: '😝' }],
            ruya: ['🍯', 'baaal...'], karisik: ['🥕', 'Bal HAVUÇ oldu!'], ruyaXY: [450, 150],
            hapsirik: { cesit: 'yaprak', renk: ['#c98a3a', '#8aa84a', '#d9b25a', '#6f8f3a'] },
            agiz: { uyku: 'M646 286 q14 8 28 0', ha: 'M646 288 h28', acik: 'M648 282 a12 10 0 1 0 24 0 a12 10 0 1 0 -24 0', utanc: 'M653 286 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0', gulumse: 'M640 282 q20 18 40 0' },
            arka() {
                return `${[[470, 120, 60], [990, 110, 66]].map((t) => `<rect x="${t[0] - 14}" y="${t[1] + 120}" width="28" height="${380 - t[1]}" fill="#3a2a1a"/><path d="M${t[0]} ${t[1]} l${t[2]} 130 h-${t[2] * 2}z M${t[0]} ${t[1] + 60} l${t[2] * 1.2} 140 h-${t[2] * 2.4}z" fill="#1f3a26"/>`).join('')}
                    <rect x="540" y="200" width="22" height="300" fill="#5a4330"/><rect x="938" y="200" width="22" height="300" fill="#5a4330"/>
                    <path d="M530 210 H970" stroke="#6b5038" stroke-width="20" stroke-linecap="round"/>
                    <rect x="562" y="222" width="376" height="278" fill="#0e1712"/>`;
            },
            isikXY: [750, 380],
            svg(c) {
                return `<ellipse cx="660" cy="500" rx="230" ry="16" fill="#000" opacity=".25"/>
                <g transform="translate(850 462)"><ellipse rx="42" ry="40" fill="#c98a3a" stroke="#6a4214" stroke-width="4"/><rect x="-30" y="-46" width="60" height="14" rx="6" fill="#a86a24"/><path d="M-26 -34 q8 30 2 40 q-6 -10 -2 -40" fill="#f2c040"/><text y="8" text-anchor="middle" font-size="16" font-weight="900" fill="#5a3410">BAL</text></g>
                <ellipse cx="760" cy="470" rx="50" ry="32" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-nefes', 660, 500)} class="hps-nefes"><g ${og('hps-govde', 660, 500)}>
                  <ellipse cx="660" cy="390" rx="150" ry="125" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="660" cy="412" rx="95" ry="82" fill="${c.karin}"/><path d="M652 432 q8 8 16 0" fill="none" stroke="${c.koyu}" stroke-width="3" stroke-linecap="round"/>
                  <ellipse cx="540" cy="380" rx="32" ry="62" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(-18 540 380)"/>
                  <ellipse cx="780" cy="380" rx="32" ry="62" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(18 780 380)"/></g></g>
                <g ${og('hps-ayak', 540, 470)}><ellipse cx="560" cy="470" rx="50" ry="32" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><ellipse cx="524" cy="468" rx="20" ry="24" fill="${c.karin}"/>${[[512, 444], [526, 440], [540, 446]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${c.karin}"/>`).join('')}</g>
                <g ${og('hps-bas', 660, 320)}>
                  <g ${og('hps-kuyruk', 660, 170)}><circle cx="590" cy="160" r="30" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><circle cx="590" cy="162" r="15" fill="${c.karin}"/><circle cx="730" cy="160" r="30" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><circle cx="730" cy="162" r="15" fill="${c.karin}"/></g>
                  <circle cx="660" cy="232" r="92" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="640" cy="180" rx="40" ry="14" fill="#fff" opacity=".12"/>
                  <ellipse cx="660" cy="270" rx="46" ry="34" fill="${c.karin}"/>
                  <g ${og('hps-burun', 660, 254)}><ellipse cx="660" cy="254" rx="17" ry="12" fill="${c.koyu}"/><ellipse cx="654" cy="250" rx="5" ry="3" fill="#fff" opacity=".4"/></g>
                  ${balon(628, 254, 20)}
                  <ellipse id="hps-yanak" cx="606" cy="262" rx="18" ry="10" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([622, 222], [698, 222], 13, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(740, 140)}
                </g>
                ${hedef('burun', 660, 254)}${hedef('gobek', 690, 400)}${hedef('ayak', 524, 468)}${hedef('kuyruk', 590, 160)}
                ${hedef('koltuk', 556, 336)}${hedef('gidi', 660, 318)}${hedef('gobekdeligi', 660, 436)}`;
            }
        },
        // ---- 2026-10-27 (kullanıcı: "daha fazla hayvan koy, az hapşırık hayvanı var") — 4 yeni, her biri ayrı gövde biçimi.
        // Emojiler eski tabletlerde de çıkanlardan (🪶 🦣 🪰 🧊 gibi yeni emojiler kare görünüyordu).
        timsah: {
            ad: 'Uykucu Timsah', ikon: '🐊', perde: .9, ten: '#5f9a5a', koyu: '#22401f', karin: '#e3e6a8', kuyrukSoz: 'kuyruk şap!',
            yer: 'NEHİR GEÇİDİ', gok: ['#1b2a2a', '#4b6d5c'], zemin: ['#55683a', '#76894a'],
            bolge: { burun: 'BURUN', gobek: 'GÖBEK', ayak: 'PENÇE', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'cene', ad: 'ÇENE', iy: 'çenesi', emoji: '😆' }, { yer: 'sirt', ad: 'SIRT', iy: 'sırtı', emoji: '🙃' }],
            ruya: ['🐟', 'balııık...'], karisik: ['🥒', 'Balık SALATALIK oldu!'], ruyaXY: [450, 255],
            hapsirik: { cesit: 'kabarcik', renk: ['#bfeeff', '#d8fff0', '#9fe3d0'] },
            agiz: { uyku: 'M334 452 Q440 468 556 462', ha: 'M336 454 Q440 460 552 458', acik: 'M342 450 Q440 504 556 466 Q440 470 342 450Z', utanc: 'M520 460 a10 7 0 1 0 20 0 a10 7 0 1 0 -20 0', gulumse: 'M332 448 Q440 482 558 458' },
            arka() {
                return `<path d="M520 500 Q530 250 750 232 Q965 245 975 500Z" fill="#3b4a3a"/><path d="M560 500 Q565 285 750 272 Q935 282 940 500Z" fill="#0f1a16"/>
                    ${[[540, 300], [600, 255], [690, 238], [800, 240], [890, 262], [950, 310]].map((p) => `<ellipse cx="${p[0]}" cy="${p[1]}" rx="26" ry="16" fill="#56664f"/>`).join('')}`;
            },
            isikXY: [748, 400],
            svg(c) {
                let pul = ''; for (let x = 520; x <= 880; x += 30) pul += `<path d="M${x - 12} ${396 + Math.abs(x - 700) * .05} l12 -20 l12 20z" fill="${c.koyu}"/>`;
                return `<g ${og('hps-kuyruk', 900, 460)}><path d="M880 432 Q960 446 998 490 Q940 482 880 478Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[920, 950].map((x) => `<path d="M${x - 8} ${448 + (x - 920) * .5} l8 -14 l8 14z" fill="${c.koyu}"/>`).join('')}</g>
                <ellipse cx="822" cy="484" rx="32" ry="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-nefes', 690, 500)} class="hps-nefes"><g ${og('hps-govde', 690, 500)}>${pul}
                  <ellipse cx="690" cy="446" rx="232" ry="56" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="690" cy="474" rx="200" ry="20" fill="${c.karin}"/>
                  ${[560, 620, 680, 740, 800].map((x) => `<path d="M${x} 418 q20 -10 40 0" stroke="${c.koyu}" stroke-width="2.5" fill="none" opacity=".35"/>`).join('')}</g></g>
                <g ${og('hps-ayak', 560, 488)}><ellipse cx="560" cy="484" rx="34" ry="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[536, 552, 568].map((x) => `<path d="M${x} 498 l-6 8 h12z" fill="#f5efd8"/>`).join('')}</g>
                <g ${og('hps-bas', 470, 450)}>
                  <path d="M566 398 Q470 388 336 416 Q300 428 312 452 Q430 464 566 462Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5" stroke-linejoin="round"/>
                  <path d="M318 456 Q430 478 566 474 L566 462 Q430 464 318 452Z" fill="${c.karin}" stroke="${c.koyu}" stroke-width="3"/>
                  ${[350, 380, 410, 440, 470, 500, 530].map((x) => `<path d="M${x} 456 l6 9 l6 -9z" fill="#fff"/>`).join('')}
                  <circle cx="470" cy="398" r="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/><circle cx="516" cy="394" r="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                  <ellipse cx="440" cy="414" rx="50" ry="8" fill="#fff" opacity=".13"/>
                  <g ${og('hps-burun', 326, 428)}><ellipse cx="324" cy="424" rx="6" ry="4" fill="${c.koyu}"/><ellipse cx="338" cy="420" rx="6" ry="4" fill="${c.koyu}"/></g>
                  ${balon(304, 420, 20)}
                  <ellipse id="hps-yanak" cx="530" cy="440" rx="18" ry="9" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([470, 396], [516, 392], 11, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(560, 350)}
                </g>
                ${hedef('burun', 324, 426)}${hedef('gobek', 690, 474)}${hedef('ayak', 560, 488)}${hedef('kuyruk', 958, 476)}
                ${hedef('koltuk', 612, 474)}${hedef('cene', 430, 470)}${hedef('sirt', 720, 394)}`;
            }
        },
        kaplumbaga: {
            ad: 'Koca Kabuk', ikon: '🐢', perde: .75, ten: '#7aa05a', koyu: '#2f441f', karin: '#e3d39a', kuyrukSoz: 'kuyrukçuk!',
            yer: 'KUMSAL YOLU', gok: ['#2a3352', '#b9806a'], zemin: ['#d6bd86', '#ead6a4'],
            bolge: { burun: 'BURUN', gobek: 'KABUK ALTI', ayak: 'AYAK', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'boyun', ad: 'BOYUN', iy: 'boynu', emoji: '😆' }, { yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'tepe', ad: 'KABUK TEPESİ', iy: 'kabuk tepesi', emoji: '🙃' }],
            ruya: ['🍓', 'çileeek...'], karisik: ['🌶️', 'Çilek BİBER oldu!'], ruyaXY: [440, 205],
            hapsirik: { cesit: 'toz', renk: ['#f1dfae', '#e6cc8e', '#fff2cf'] },
            agiz: { uyku: 'M380 420 q20 8 40 0', ha: 'M382 420 h36', acik: 'M384 414 a16 12 0 1 0 32 0 a16 12 0 1 0 -32 0', utanc: 'M392 418 a8 6 0 1 0 16 0 a8 6 0 1 0 -16 0', gulumse: 'M378 414 q22 18 44 0' },
            arka() {
                return `<path d="M530 500 Q540 230 750 215 Q965 230 975 500Z" fill="#8a6a52"/><path d="M570 500 Q575 270 750 258 Q930 268 935 500Z" fill="#2c1f19"/>
                    <path d="M990 500 Q975 330 1005 200" fill="none" stroke="#6b4a2a" stroke-width="16"/><path d="M1005 200 q-60 -10 -90 30 M1005 200 q-40 -40 -100 -30 M1005 200 q30 -40 -10 -70" fill="none" stroke="#3f6a3a" stroke-width="12" stroke-linecap="round"/>`;
            },
            isikXY: [750, 390],
            svg(c) {
                const kabuk = '#8a6a3a', kabukK = '#4a3418';
                const desen = [[620, 330], [700, 300], [780, 330], [660, 400], [740, 400], [820, 400], [580, 410]].map((p) => `<path d="M${p[0] - 30} ${p[1]} l15 -24 h30 l15 24 l-15 24 h-30z" fill="none" stroke="${kabukK}" stroke-width="4" opacity=".45"/>`).join('');
                return `<g ${og('hps-kuyruk', 930, 470)}><path d="M915 455 l40 16 l-40 12z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3" stroke-linejoin="round"/></g>
                <rect x="822" y="440" width="56" height="58" rx="22" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-nefes', 700, 480)} class="hps-nefes"><g ${og('hps-govde', 700, 480)}>
                  <path d="M478 466 Q488 240 700 232 Q912 240 922 466Z" fill="${kabuk}" stroke="${kabukK}" stroke-width="6"/>${desen}
                  <ellipse cx="680" cy="290" rx="90" ry="22" fill="#fff" opacity=".12"/>
                  <rect x="468" y="452" width="464" height="28" rx="14" fill="${c.karin}" stroke="${kabukK}" stroke-width="4"/></g></g>
                <g ${og('hps-ayak', 540, 490)}><rect x="512" y="448" width="58" height="52" rx="22" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[524, 540, 556].map((x) => `<ellipse cx="${x}" cy="496" rx="6" ry="4" fill="#f5efd8"/>`).join('')}</g>
                <g ${og('hps-bas', 480, 430)}>
                  <path d="M540 440 Q490 430 440 404" fill="none" stroke="${c.koyu}" stroke-width="58" stroke-linecap="round"/><path d="M540 440 Q490 430 440 404" fill="none" stroke="${c.ten}" stroke-width="50" stroke-linecap="round"/>
                  ${[470, 500].map((x) => `<path d="M${x} ${404 + (x - 470) * .5} q6 14 0 28" stroke="${c.koyu}" stroke-width="2.5" fill="none" opacity=".35"/>`).join('')}
                  <circle cx="420" cy="395" r="58" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="412" cy="428" rx="34" ry="16" fill="${c.karin}"/><ellipse cx="410" cy="358" rx="28" ry="10" fill="#fff" opacity=".15"/>
                  <g ${og('hps-burun', 370, 394)}><ellipse cx="368" cy="388" rx="4" ry="3" fill="${c.koyu}"/><ellipse cx="370" cy="400" rx="4" ry="3" fill="${c.koyu}"/></g>
                  ${balon(350, 384, 20)}
                  <ellipse id="hps-yanak" cx="450" cy="410" rx="16" ry="9" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([404, 376], [444, 372], 12, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(470, 320)}
                </g>
                ${hedef('burun', 366, 394)}${hedef('gobek', 700, 466)}${hedef('ayak', 540, 490)}${hedef('kuyruk', 940, 470)}
                ${hedef('boyun', 488, 424)}${hedef('koltuk', 600, 462)}${hedef('tepe', 700, 250)}`;
            }
        },
        balina: {
            ad: 'Uykucu Balina', ikon: '🐳', perde: .6, ten: '#4f7fb8', koyu: '#1f3a63', karin: '#d2e2f2', kuyrukSoz: 'şap şap!',
            yer: 'LİMAN AĞZI', gok: ['#14223a', '#3f6c90'], zemin: ['#1f4f73', '#3a7aa5'],
            bolge: { burun: 'NEFES DELİĞİ', gobek: 'GÖBEK', ayak: 'YÜZGEÇ', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'koltuk', ad: 'YÜZGEÇ ALTI', iy: 'yüzgeç altı', emoji: '🤭' }, { yer: 'cene', ad: 'ÇENE', iy: 'çenesi', emoji: '😆' }, { yer: 'sirt', ad: 'SIRT', iy: 'sırtı', emoji: '🙃' }],
            ruya: ['🦐', 'karideees...'], karisik: ['🍦', 'Karides DONDURMA oldu!'], ruyaXY: [440, 190],
            hapsirik: { cesit: 'kabarcik', renk: ['#cfefff', '#e6f8ff', '#a8dcff'] },
            agiz: { uyku: 'M372 440 Q422 456 482 448', ha: 'M374 442 Q422 446 478 444', acik: 'M382 436 Q426 486 478 446 Q426 452 382 436Z', utanc: 'M430 446 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0', gulumse: 'M370 436 Q422 470 484 444' },
            arka() {
                return `<rect x="540" y="230" width="34" height="275" fill="#5d6a78"/><rect x="926" y="230" width="34" height="275" fill="#5d6a78"/>
                    <path d="M530 236 Q750 170 970 236" fill="none" stroke="#7a8796" stroke-width="18" stroke-linecap="round"/><path d="M574 500 V248 Q750 196 926 248 V500Z" fill="#0d1b2a"/>
                    <rect x="990" y="150" width="22" height="350" fill="#e9eef3"/><rect x="990" y="190" width="22" height="18" fill="#d94a3a"/><rect x="990" y="250" width="22" height="18" fill="#d94a3a"/><circle cx="1001" cy="140" r="12" fill="#ffe08a"/>`;
            },
            isikXY: [748, 390],
            svg(c) {
                return `<g ${og('hps-kuyruk', 930, 400)}><path d="M900 410 Q940 380 950 330" fill="none" stroke="${c.ten}" stroke-width="40" stroke-linecap="round"/>
                  <path d="M950 330 q-50 -40 -66 -12 q34 0 66 12 q20 -54 50 -40 q-30 14 -50 40z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" stroke-linejoin="round"/></g>
                <g ${og('hps-nefes', 660, 480)} class="hps-nefes"><g ${og('hps-govde', 660, 480)}>
                  <path d="M360 420 Q370 300 560 296 Q800 296 910 400 Q930 470 860 486 L420 486 Q360 476 360 420Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <path d="M380 452 Q560 500 860 470 L860 486 L420 486 Q380 476 380 452Z" fill="${c.karin}"/>
                  ${[440, 500, 560, 620, 680, 740, 800].map((x) => `<path d="M${x} ${470 + (x > 700 ? -6 : 0)} v12" stroke="${c.koyu}" stroke-width="2.5" opacity=".3"/>`).join('')}
                  <ellipse cx="620" cy="320" rx="120" ry="16" fill="#fff" opacity=".13"/></g></g>
                <g ${og('hps-ayak', 560, 462)}><path d="M540 450 Q580 470 600 510 Q560 498 530 466Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" stroke-linejoin="round"/></g>
                <g ${og('hps-bas', 440, 420)}>
                  <ellipse cx="430" cy="420" rx="66" ry="58" fill="${c.ten}"/>
                  <g ${og('hps-burun', 520, 302)}><ellipse cx="520" cy="300" rx="14" ry="5" fill="${c.koyu}"/></g>
                  ${balon(520, 280, 18)}
                  <ellipse id="hps-yanak" cx="482" cy="428" rx="18" ry="9" fill="#ff8fa8" opacity=".25"/>
                  ${gozler([414, 398], [456, 394], 11, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(560, 250)}
                </g>
                <rect x="250" y="482" width="820" height="26" fill="#3a7aa5" opacity=".55"/>
                ${[300, 420, 560, 700, 840, 980].map((x) => `<path d="M${x} 484 q14 -8 28 0 q14 8 28 0" fill="none" stroke="#cfe9ff" stroke-width="3" opacity=".6"/>`).join('')}
                ${hedef('burun', 520, 300)}${hedef('gobek', 640, 474)}${hedef('ayak', 572, 478)}${hedef('kuyruk', 960, 330)}
                ${hedef('koltuk', 600, 462)}${hedef('cene', 420, 462)}${hedef('sirt', 720, 304)}`;
            }
        },
        salyangoz: {
            ad: 'Mışıl Salyangoz', ikon: '🐌', perde: 1.2, ten: '#f0b77a', koyu: '#7a4a22', karin: '#ffe0b8', kuyrukSoz: 'kuyruk kıvrıl!',
            yer: 'BAHÇE KAPISI', gok: ['#22304a', '#6a8fb0'], zemin: ['#4a7a3a', '#6a9a4a'],
            bolge: { burun: 'BURUN', gobek: 'KARIN', ayak: 'TABAN', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'anten', ad: 'ANTEN', iy: 'anteni', emoji: '😆' }, { yer: 'kabuk', ad: 'KABUK ORTASI', iy: 'kabuk ortası', emoji: '🙃' }, { yer: 'yanak', ad: 'YANAK', iy: 'yanağı', emoji: '😊' }],
            ruya: ['🍃', 'yapraaak...'], karisik: ['🍕', 'Yaprak PİZZA oldu!'], ruyaXY: [500, 175],
            hapsirik: { cesit: 'toz', renk: ['#ffe08a', '#ffc2d8', '#fff2b8'] },
            agiz: { uyku: 'M380 440 q16 8 32 0', ha: 'M382 440 h28', acik: 'M384 434 a14 11 0 1 0 28 0 a14 11 0 1 0 -28 0', utanc: 'M390 438 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0', gulumse: 'M378 434 q18 16 36 0' },
            arka() {
                return `<rect x="560" y="250" width="20" height="250" fill="#f2efe6"/><rect x="920" y="250" width="20" height="250" fill="#f2efe6"/>
                    <path d="M560 262 Q750 150 940 262" fill="none" stroke="#5a8a3a" stroke-width="26" stroke-linecap="round"/><path d="M580 500 V274 Q750 178 920 274 V500Z" fill="#14231a"/>
                    ${[[600, 236, '#ff8fb8'], [680, 196, '#ffd23f'], [760, 186, '#ff8fb8'], [840, 200, '#c9a6ff'], [905, 236, '#ffd23f']].map((f) => `<circle cx="${f[0]}" cy="${f[1]}" r="11" fill="${f[2]}"/><circle cx="${f[0]}" cy="${f[1]}" r="4" fill="#fff8d0"/>`).join('')}`;
            },
            isikXY: [750, 390],
            svg(c) {
                const kab = '#a27ad8', kabK = '#4e2f7a';
                return `<g ${og('hps-kuyruk', 930, 484)}><path d="M900 470 Q950 478 972 498 L900 500Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" stroke-linejoin="round"/></g>
                <g ${og('hps-nefes', 680, 490)} class="hps-nefes"><g ${og('hps-govde', 680, 490)}>
                  <path d="M400 500 Q390 450 450 440 L880 456 Q920 470 916 500Z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5" stroke-linejoin="round"/>
                  <path d="M450 470 L880 478" stroke="${c.karin}" stroke-width="14" stroke-linecap="round"/>
                  <circle cx="700" cy="330" r="140" fill="${kab}" stroke="${kabK}" stroke-width="6"/>
                  <path d="M700 330 m-18 0 a18 18 0 1 1 36 0 a36 36 0 1 1 -72 0 a54 54 0 1 1 108 0 a72 72 0 1 1 -144 0 a90 90 0 1 1 180 0 a104 104 0 1 1 -208 0" fill="none" stroke="${kabK}" stroke-width="7" opacity=".55" stroke-linecap="round"/>
                  <ellipse cx="660" cy="240" rx="56" ry="18" fill="#fff" opacity=".18"/></g></g>
                <g ${og('hps-ayak', 470, 496)}><path d="M420 500 q12 -12 24 0 q12 -12 24 0 q12 -12 24 0 q12 -12 24 0" fill="${c.karin}" stroke="${c.koyu}" stroke-width="3"/></g>
                <g ${og('hps-bas', 420, 440)}>
                  <path d="M398 372 Q388 330 380 300 M428 368 Q432 330 432 292" fill="none" stroke="${c.koyu}" stroke-width="14" stroke-linecap="round"/>
                  <path ${og('hps-kulak', 405, 300)} d="M398 372 Q388 330 380 300 M428 368 Q432 330 432 292" fill="none" stroke="${c.ten}" stroke-width="9" stroke-linecap="round"/>
                  <circle cx="380" cy="296" r="15" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/><circle cx="432" cy="288" r="15" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/>
                  <ellipse cx="412" cy="412" rx="58" ry="62" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="400" cy="378" rx="26" ry="10" fill="#fff" opacity=".2"/>
                  <g ${og('hps-burun', 372, 418)}><ellipse cx="368" cy="414" rx="4" ry="3" fill="${c.koyu}"/><ellipse cx="380" cy="418" rx="4" ry="3" fill="${c.koyu}"/></g>
                  ${balon(350, 410, 18)}
                  <ellipse id="hps-yanak" cx="440" cy="428" rx="16" ry="9" fill="#ff8fa8" opacity=".35"/>
                  ${gozler([380, 296], [432, 288], 10, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(470, 270)}
                </g>
                ${hedef('burun', 372, 416)}${hedef('gobek', 560, 476)}${hedef('ayak', 470, 496)}${hedef('kuyruk', 940, 488)}
                ${hedef('anten', 432, 300)}${hedef('kabuk', 700, 330)}${hedef('yanak', 440, 428)}`;
            }
        },
        // ---- 2026-10-27 ikinci ek (kullanıcı: "karakterleri biraz daha çoğaltabiliriz") — 12 yaratık.
        aslan: {
            ad: 'Uykucu Aslan', ikon: '🦁', perde: .65, ten: '#e8b25a', koyu: '#6a3e14', karin: '#f6dca0', kuyrukSoz: 'püskül salla!',
            yer: 'SAVANA KAPISI', gok: ['#3a2a3a', '#d08a4a'], zemin: ['#b08a40', '#cfa85a'],
            bolge: { burun: 'BURUN', gobek: 'GÖBEK', ayak: 'PATİ', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'kulak', ad: 'KULAK', iy: 'kulağı', emoji: '👂' }, { yer: 'yele', ad: 'YELE', iy: 'yelesi', emoji: '😆' }, { yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }],
            ruya: ['🍖', 'mmm... köfte...'], karisik: ['🍌', 'Köfte MUZ oldu!'], ruyaXY: [480, 175],
            hapsirik: { cesit: 'toz', renk: ['#f1dfae', '#e6cc8e', '#d9b25a'] },
            agiz: { uyku: 'M382 422 q13 8 26 0', ha: 'M383 424 h24', acik: 'M384 418 a12 10 0 1 0 24 0 a12 10 0 1 0 -24 0', utanc: 'M389 422 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0', gulumse: 'M378 418 q17 16 34 0' },
            arka() {
                return `<rect x="560" y="220" width="40" height="280" fill="#8a6a46"/><rect x="900" y="220" width="40" height="280" fill="#8a6a46"/><rect x="540" y="200" width="420" height="34" rx="6" fill="#a07a50"/>
                    <rect x="600" y="234" width="300" height="266" fill="#2a1a12"/>
                    <path d="M1000 500 V250" stroke="#4a3220" stroke-width="12"/><ellipse cx="1000" cy="240" rx="80" ry="22" fill="#3f5a2a"/><ellipse cx="1010" cy="222" rx="50" ry="16" fill="#4c6a32"/>`;
            },
            isikXY: [750, 390],
            svg(c) {
                const yele = '#b0601e', yeleK = '#6a3010';
                let kenar = ''; for (let a = 0; a < 360; a += 30) { const t = a * Math.PI / 180; kenar += `<circle cx="${448 + 92 * Math.cos(t)}" cy="${384 + 92 * Math.sin(t)}" r="24" fill="${yele}"/>`; }
                return `<g ${og('hps-kuyruk', 890, 440)}><path d="M880 440 Q960 450 958 384" fill="none" stroke="${c.ten}" stroke-width="12" stroke-linecap="round"/><ellipse cx="958" cy="376" rx="14" ry="20" fill="${yele}"/></g>
                <ellipse cx="842" cy="484" rx="44" ry="20" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                <g ${og('hps-nefes', 700, 500)} class="hps-nefes"><g ${og('hps-govde', 700, 500)}>
                  <ellipse cx="700" cy="430" rx="200" ry="72" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="690" cy="470" rx="160" ry="22" fill="${c.karin}"/><ellipse cx="700" cy="378" rx="110" ry="16" fill="#fff" opacity=".15"/></g></g>
                <g ${og('hps-ayak', 520, 484)}><ellipse cx="520" cy="482" rx="48" ry="22" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>${[496, 514, 532].map((x) => `<path d="M${x} 474 v14" stroke="${c.koyu}" stroke-width="2.5" opacity=".5"/>`).join('')}</g>
                <g ${og('hps-bas', 450, 420)}>
                  <g ${og('hps-yele', 448, 384)}>${kenar}<circle cx="448" cy="384" r="94" fill="${yele}" stroke="${yeleK}" stroke-width="4"/></g>
                  <g ${og('hps-kulak', 440, 330)}><circle cx="410" cy="338" r="16" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/><circle cx="476" cy="334" r="16" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/></g>
                  <circle cx="440" cy="390" r="62" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/>
                  <ellipse cx="404" cy="414" rx="32" ry="22" fill="${c.karin}"/>
                  <g ${og('hps-burun', 395, 404)}><path d="M384 396 h22 l-11 13z" fill="${c.koyu}"/></g>
                  ${balon(372, 396, 20)}
                  <ellipse id="hps-yanak" cx="470" cy="408" rx="16" ry="9" fill="#ff8fa8" opacity=".3"/>
                  ${gozler([420, 372], [462, 368], 12, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(510, 280)}
                </g>
                ${hedef('burun', 395, 402)}${hedef('gobek', 700, 470)}${hedef('ayak', 520, 484)}${hedef('kuyruk', 958, 380)}
                ${hedef('kulak', 476, 334)}${hedef('yele', 530, 380)}${hedef('koltuk', 600, 468)}`;
            }
        },
        penguen: {
            ad: 'Mışıl Penguen', ikon: '🐧', perde: 1.4, ten: '#2a3242', koyu: '#141a24', karin: '#f4f7fb', kuyrukSoz: 'kuyrukçuk!',
            yer: 'BUZ KÖPRÜSÜ', yerY: 330, gok: ['#0f1c33', '#3d5f8a'], zemin: ['#e2eef8', '#ffffff'],
            bolge: { burun: 'GAGA', gobek: 'GÖBEK', ayak: 'AYAK', kuyruk: 'KUYRUK' },
            gizliler: [{ yer: 'kanat', ad: 'KANAT ALTI', iy: 'kanat altı', emoji: '🤭' }, { yer: 'ense', ad: 'ENSE', iy: 'ensesi', emoji: '😆' }, { yer: 'yanak', ad: 'YANAK', iy: 'yanağı', emoji: '😊' }],
            ruya: ['❄️', 'kar tanesi...'], karisik: ['🍿', 'Kar PATLAMIŞ MISIR oldu!'], ruyaXY: [770, 150], ruyaAyna: true,
            hapsirik: { cesit: 'kar', renk: ['#ffffff', '#dff1ff', '#c8e6ff'] },
            agiz: { uyku: 'M478 266 q12 6 24 0', ha: 'M478 267 h24', acik: 'M480 262 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0', utanc: 'M484 265 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0', gulumse: 'M474 262 q16 14 32 0' },
            arka() {
                return `<path d="M610 500 Q620 250 790 240 Q960 250 970 500Z" fill="#bcd8ee"/><path d="M655 500 Q660 300 790 292 Q920 300 925 500Z" fill="#132235"/>
                    ${[[630, 420], [640, 340], [700, 270], [790, 250], [880, 270], [940, 340], [950, 420]].map((p) => `<rect x="${p[0] - 22}" y="${p[1] - 14}" width="44" height="28" rx="6" fill="none" stroke="#e8f4ff" stroke-width="3" opacity=".7"/>`).join('')}`;
            },
            isikXY: [790, 400],
            svg(c) {
                return `<g ${og('hps-kuyruk', 690, 478)}><path d="M660 470 l40 16 l-40 10z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/></g>
                <g ${og('hps-nefes', 550, 500)} class="hps-nefes"><g ${og('hps-govde', 550, 500)}>
                  <ellipse cx="552" cy="380" rx="132" ry="124" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="538" cy="402" rx="92" ry="98" fill="${c.karin}"/>
                  <ellipse cx="440" cy="390" rx="26" ry="82" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(16 440 390)"/>
                  <ellipse cx="672" cy="390" rx="26" ry="82" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(-16 672 390)"/></g></g>
                <g ${og('hps-ayak', 545, 496)}><path d="M478 500 q22 -26 44 0z M560 500 q22 -26 44 0z" fill="#f2a33a" stroke="#a8641a" stroke-width="3"/></g>
                <g ${og('hps-bas', 540, 300)}>
                  <circle cx="540" cy="232" r="82" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="516" cy="240" rx="30" ry="34" fill="${c.karin}"/><ellipse cx="562" cy="236" rx="30" ry="34" fill="${c.karin}"/>
                  <ellipse cx="560" cy="180" rx="34" ry="10" fill="#fff" opacity=".14"/>
                  <g ${og('hps-burun', 470, 254)}><path d="M478 244 l-44 10 l44 14z" fill="#f2a33a" stroke="#a8641a" stroke-width="3" stroke-linejoin="round"/></g>
                  ${balon(438, 244, 18)}
                  <ellipse id="hps-yanak" cx="586" cy="262" rx="14" ry="8" fill="#ff8fa8" opacity=".45"/>
                  ${gozler([514, 226], [560, 222], 11, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="#a8641a" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(610, 150)}
                </g>
                ${hedef('burun', 440, 256)}${hedef('gobek', 540, 420)}${hedef('ayak', 520, 496)}${hedef('kuyruk', 696, 482)}
                ${hedef('kanat', 440, 410)}${hedef('ense', 606, 196)}${hedef('yanak', 586, 262)}`;
            }
        },
        ahtapot: {
            ad: 'Uykucu Ahtapot', ikon: '🐙', perde: 1.1, ten: '#e0708a', koyu: '#7a2440', karin: '#f6b6c4', kuyrukSoz: 'kol kıvrıl!',
            yer: 'MERCAN KAPISI', yerY: 330, gok: ['#0b2236', '#1f5f7a'], zemin: ['#d8c08a', '#ead6a4'],
            bolge: { burun: 'BURUN', gobek: 'GÖBEK', ayak: 'KOL', kuyruk: 'ARKA KOL' },
            gizliler: [{ yer: 'vantuz', ad: 'VANTUZ', iy: 'vantuzları', emoji: '😆' }, { yer: 'koltuk', ad: 'KOLTUK ALTI', iy: 'koltuk altı', emoji: '🤭' }, { yer: 'tepe', ad: 'KAFA TEPESİ', iy: 'kafa tepesi', emoji: '🙃' }],
            ruya: ['🦀', 'yengeeeç...'], karisik: ['🎈', 'Yengeç BALON oldu!'], ruyaXY: [770, 200], ruyaAyna: true,
            hapsirik: { cesit: 'murekkep', renk: ['#2a2440', '#3d3560', '#1a1830'] },
            agiz: { uyku: 'M508 404 q12 6 24 0', ha: 'M508 405 h24', acik: 'M510 398 a10 8 0 1 0 20 0 a10 8 0 1 0 -20 0', utanc: 'M514 402 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0', gulumse: 'M504 398 q16 14 32 0' },
            arka() {
                return `<path d="M640 500 Q610 360 680 280 Q760 210 860 260 Q960 320 940 500Z" fill="#c8506a" opacity=".75"/><path d="M690 500 Q680 360 740 320 Q800 290 860 330 Q910 380 900 500Z" fill="#0a1a26"/>
                    ${[[660, 300, '#ff9a6a'], [930, 330, '#ffd06a'], [700, 240, '#ff7aa8']].map((p) => `<path d="M${p[0]} ${p[1]} l-14 -30 m14 30 l10 -34 m-10 34 l24 -20" stroke="${p[2]}" stroke-width="8" stroke-linecap="round"/>`).join('')}
                    ${[[600, 150], [640, 90], [880, 120]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="none" stroke="#cfefff" stroke-width="2" opacity=".6"/>`).join('')}`;
            },
            isikXY: [790, 400],
            svg(c) {
                const kol = (d) => `<path d="${d}" fill="none" stroke="${c.koyu}" stroke-width="34" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.ten}" stroke-width="27" stroke-linecap="round"/>`;
                const vantuz = [[640, 486], [690, 488], [740, 486], [790, 482]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="6" fill="${c.karin}"/>`).join('');
                return `<g ${og('hps-kuyruk', 880, 440)}>${kol('M640 450 Q820 470 880 430 Q930 390 900 360')}</g>
                <g ${og('hps-nefes', 560, 480)} class="hps-nefes"><g ${og('hps-govde', 560, 480)}>
                  ${kol('M560 440 Q700 500 820 484')}${kol('M500 440 Q440 500 360 488 Q330 486 334 466')}${kol('M540 448 Q560 500 640 500')}
                  ${vantuz}<ellipse cx="540" cy="440" rx="110" ry="40" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4"/></g></g>
                <g ${og('hps-ayak', 430, 480)}>${kol('M470 444 Q400 470 410 500 Q420 510 446 500')}</g>
                <g ${og('hps-bas', 520, 420)}>
                  <ellipse cx="520" cy="320" rx="120" ry="130" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="500" cy="240" rx="50" ry="22" fill="#fff" opacity=".16"/>
                  ${[[470, 250, 10], [560, 230, 13], [590, 290, 8], [450, 300, 7]].map((p) => `<circle cx="${p[0]}" cy="${p[1]}" r="${p[2]}" fill="${c.koyu}" opacity=".2"/>`).join('')}
                  <g ${og('hps-burun', 520, 380)}><ellipse cx="514" cy="380" rx="4" ry="3" fill="${c.koyu}"/><ellipse cx="528" cy="380" rx="4" ry="3" fill="${c.koyu}"/></g>
                  ${balon(500, 376, 18)}
                  <ellipse id="hps-yanak" cx="590" cy="386" rx="16" ry="9" fill="#ff8fa8" opacity=".4"/>
                  ${gozler([486, 356], [556, 352], 14, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="${c.koyu}" stroke-width="4" stroke-linecap="round"/>
                  ${zzz(620, 190)}
                </g>
                ${hedef('burun', 520, 380)}${hedef('gobek', 540, 444)}${hedef('ayak', 412, 496)}${hedef('kuyruk', 900, 364)}
                ${hedef('vantuz', 690, 488)}${hedef('koltuk', 440, 430)}${hedef('tepe', 520, 200)}`;
            }
        },
        baykus: {
            ad: 'Uykucu Baykuş', ikon: '🦉', perde: 1.3, ten: '#8a6a4a', koyu: '#3e2a18', karin: '#ecdcb8', kuyrukSoz: 'tüy kıpır!',
            yer: 'AY IŞIĞI KAPISI', gok: ['#101a33', '#2c3d66'], zemin: ['#2a3a2a', '#3f553a'],
            bolge: { burun: 'GAGA', gobek: 'GÖBEK', ayak: 'PENÇE', kuyruk: 'KUYRUK TÜYÜ' },
            gizliler: [{ yer: 'kulak', ad: 'KULAK TÜYÜ', iy: 'kulak tüyü', emoji: '👂' }, { yer: 'kanat', ad: 'KANAT ALTI', iy: 'kanat altı', emoji: '🤭' }, { yer: 'tepe', ad: 'KAFA TEPESİ', iy: 'kafa tepesi', emoji: '🙃' }],
            ruya: ['🐭', 'fareee...'], karisik: ['🧀', 'Fare PEYNİR oldu!'], ruyaXY: [420, 160],
            hapsirik: { cesit: 'yaprak', renk: ['#c9a676', '#8a6a4a', '#ecdcb8'] },
            agiz: { uyku: 'M590 322 q10 5 20 0', ha: 'M590 322 h20', acik: 'M591 318 a9 7 0 1 0 18 0 a9 7 0 1 0 -18 0', utanc: 'M594 320 a6 5 0 1 0 12 0 a6 5 0 1 0 -12 0', gulumse: 'M586 318 q14 12 28 0' },
            arka() {
                return `<circle cx="880" cy="130" r="58" fill="#fff2c0" opacity=".9"/><circle cx="900" cy="118" r="12" fill="#e8d8a0" opacity=".6"/>
                    <rect x="690" y="230" width="30" height="270" fill="#5a5a6a"/><rect x="930" y="230" width="30" height="270" fill="#5a5a6a"/><path d="M680 236 Q825 160 970 236" fill="none" stroke="#6e6e80" stroke-width="22" stroke-linecap="round"/>
                    <path d="M720 500 V250 Q825 196 930 250 V500Z" fill="#0c1220"/>`;
            },
            isikXY: [820, 400],
            svg(c) {
                const tuyIz = [[560, 380], [600, 372], [640, 380], [580, 410], [620, 410], [600, 440]].map((p) => `<path d="M${p[0] - 10} ${p[1]} q10 10 20 0" fill="none" stroke="${c.koyu}" stroke-width="2.5" opacity=".35"/>`).join('');
                return `<rect x="380" y="470" width="560" height="34" rx="16" fill="#6a4a2a" stroke="#3e2a18" stroke-width="4"/><circle cx="380" cy="487" r="16" fill="#8a6a46" stroke="#3e2a18" stroke-width="3"/>
                <g ${og('hps-kuyruk', 680, 450)}><path d="M660 430 l50 30 l-10 10 l-44 -18z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="3"/></g>
                <g ${og('hps-nefes', 600, 470)} class="hps-nefes"><g ${og('hps-govde', 600, 470)}>
                  <ellipse cx="600" cy="360" rx="120" ry="118" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <ellipse cx="600" cy="392" rx="76" ry="76" fill="${c.karin}"/>${tuyIz}
                  <ellipse cx="490" cy="370" rx="30" ry="80" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(14 490 370)"/>
                  <ellipse cx="710" cy="370" rx="30" ry="80" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" transform="rotate(-14 710 370)"/></g></g>
                <g ${og('hps-ayak', 600, 470)}><path d="M566 474 l-8 14 m14 -14 l0 16 m12 -16 l8 14 M622 474 l-8 14 m14 -14 l0 16 m12 -16 l8 14" stroke="#f2a33a" stroke-width="6" stroke-linecap="round"/></g>
                <g ${og('hps-bas', 600, 320)}>
                  <g ${og('hps-kulak', 600, 200)}><path d="M532 236 l-14 -54 l40 36z M668 236 l14 -54 l-40 36z" fill="${c.ten}" stroke="${c.koyu}" stroke-width="4" stroke-linejoin="round"/></g>
                  <ellipse cx="600" cy="262" rx="104" ry="80" fill="${c.ten}" stroke="${c.koyu}" stroke-width="5"/>
                  <circle cx="562" cy="266" r="44" fill="${c.karin}"/><circle cx="638" cy="266" r="44" fill="${c.karin}"/>
                  <ellipse cx="600" cy="204" rx="44" ry="12" fill="#fff" opacity=".14"/>
                  <g ${og('hps-burun', 600, 300)}><path d="M588 290 h24 l-12 22z" fill="#f2a33a" stroke="#a8641a" stroke-width="3" stroke-linejoin="round"/></g>
                  ${balon(576, 300, 16)}
                  <ellipse id="hps-yanak" cx="530" cy="296" rx="16" ry="9" fill="#ff8fa8" opacity=".35"/>
                  ${gozler([562, 266], [638, 266], 18, c.koyu)}
                  <path id="hps-agiz" fill="none" stroke="#a8641a" stroke-width="3" stroke-linecap="round"/>
                  ${zzz(700, 170)}
                </g>
                ${hedef('burun', 600, 300)}${hedef('gobek', 600, 400)}${hedef('ayak', 600, 484)}${hedef('kuyruk', 700, 460)}
                ${hedef('kulak', 528, 196)}${hedef('kanat', 490, 400)}${hedef('tepe', 600, 190)}`;
            }
        }
    };
    const TIPLER = ['ejder', 'kurbaga', 'mamut', 'ayi', 'timsah', 'kaplumbaga', 'balina', 'salyangoz', 'aslan', 'penguen', 'ahtapot', 'baykus'];
    // Gün + yaratık sırası tohumla karışır (her gün başka bir yaratıkla başlar, her cihaz aynı sırayı görür).
    function tipSec(no, tarih) {
        const t = TIPLER.slice(); let h = hash(tarih + '|hps');
        for (let i = t.length - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 13), 2654435761) >>> 0; const j = h % (i + 1); [t[i], t[j]] = [t[j], t[i]]; }
        return t[no % t.length];
    }
    function yaratikAdi(st) { const c = Y[st.tip]; const tur = Math.floor(st.no / TIPLER.length); return c.ad + (tur ? ' ' + ['', 'II', 'III', 'IV', 'V'][Math.min(4, tur)] : ''); }

    /* ---------------- DURUM ---------------- */
    function anahtar() { return 'dag_km_hapsirik_' + konum(); }
    let _st = null, _stKonum = null, _stHam = null;
    function liste() { return (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || []; }
    // Gereken gıdık: sınıftaki her çocuktan ~1 seri. Çocuğun ok ortalaması (son 30 seri, Canavar'la aynı ölçü) beklenen
    // gıdığı belirler; hiç kaydı olmayan için 6. Her sonraki yaratık %15 daha gıdıklanmaz. Oyun Ayarları › Hapşırık seviyesi
    // (hapsirikSeri, kişi başı seri; standart 1) bunu çarpar.
    function seviyeAyar() { try { const a = typeof kmOyunAyar === 'function' ? kmOyunAyar() : null; return (a && a.hapsirikSeri > 0) ? a.hapsirikSeri : 1; } catch (e) { return 1; } }
    function seviye() { return seviyeAyar() * ZOR[zorOku()].k; } // v649: oyunun içindeki zorluk da çarpar
    function gerekliHesapla(no) {
        let top = 0; const k = seviye();
        liste().forEach((s) => { let o = 6; try { if (typeof kmCanavarSporcuOrtalama === 'function') { const a = kmCanavarSporcuOrtalama(s.g, s.ad); if (a > 0) o = a; } } catch (e) { } top += 3 * (4 + o * 1.1); });
        return Math.round(Math.max(60 * k, top * k) * (1 + .15 * no));
    }
    function yeniYaratik(st, no) {
        st.no = no; st.tip = tipSec(no, st.tarih); st.gerekli = gerekliHesapla(no); st.gidik = 0; st.sahte = false; st.katki = {}; st.oks = 0; st.gt = 0; st.bibS = 0;
        const g = Y[st.tip].gizliler; st.gizli = { yer: g[hash(st.tarih + '|' + no + '|g') % g.length].yer, deger: 5 + hash(st.tarih + '|' + no + '|d') % 4 }; st.bulan = null;
    }
    function durum() {
        // Her okumada depodan bakılır: km-ortak başka cihazın yazdığını getirmiş olabilir (değişmediyse ayrıştırılmaz).
        let ham = null; try { ham = localStorage.getItem(anahtar()); } catch (e) { }
        if (_stKonum !== konum() || ham !== _stHam || !_st) { try { _st = JSON.parse(ham || 'null'); } catch (e) { _st = null; } _stKonum = konum(); _stHam = ham; }
        if (!_st || _st.tarih !== bugun() || !Y[_st.tip]) { _st = { tarih: bugun(), hapsirtanlar: [], seri: 0 }; yeniYaratik(_st, 0); kaydet(); }
        return _st;
    }
    function kaydet() { try { _stHam = JSON.stringify(_st); localStorage.setItem(anahtar(), _stHam); } catch (e) { } }
    function gizliBilgi(st) { return Y[st.tip].gizliler.find((x) => x.yer === st.gizli.yer) || Y[st.tip].gizliler[0]; }
    function rozetYaz(g, ad, alan) {
        const sp = typeof turnuvaDB !== 'undefined' && turnuvaDB[g] && turnuvaDB[g][ad]; if (!sp) return;
        const o = typeof rfxOyunStat === 'function' ? rfxOyunStat(sp) : (sp.oyun = sp.oyun || {});
        o.hapsirik = o.hapsirik || {}; o.hapsirik[alan] = (o.hapsirik[alan] || 0) + 1; sp.lastModified = Date.now();
        try { if (typeof oyVeriKaydet === 'function') oyVeriKaydet(); } catch (e) { }
    }

    /* ---- v649 kurallar: zorluk, karabiber, donma, uçuş metresi (hepsi saf hesap; 2B ve 3B görünüm aynı kuralı oynar) ---- */
    const ZOR = { kolay: { ik: '🐣', ad: 'Kolay', k: .7, dal: 0, kisa: 'Çabuk hapşırır' }, normal: { ik: '🪶', ad: 'Normal', k: 1, dal: 0, kisa: 'Kişi başı yaklaşık bir seri' }, zor: { ik: '😴', ad: 'Zor', k: 1.35, dal: .14, kisa: 'Uykusu ağır: her seride biraz daha dalar' }, usta: { ik: '👑', ad: 'Usta', k: 1.7, dal: .26, kisa: 'Çok ağır uyur, gıdık çabuk azalır' } }; ZOR.normal.ik = '🙂';
    const zorA = () => 'dag_km_hapsirikzor_' + konum(); function zorOku() { let z = null; try { z = localStorage.getItem(zorA()); } catch (e) { } return ZOR[z] ? z : 'normal'; }
    function zorYaz(z) { if (!ZOR[z]) return; try { localStorage.setItem(zorA(), z); } catch (e) { } window.hpsAyarUygula(); }
    // her seride dalma: bir çocuğun beklenen gıdığının (dal) payı kadar azalır, sıfırın altına inmez
    function dalma(st, n) { const d = ZOR[zorOku()].dal; if (!d || !(st.gidik > 0)) return 0; const x = Math.min(st.gidik, d * (st.gerekli || 1) / Math.max(1, n * ZOR[zorOku()].k * seviyeAyar() * (1 + .15 * (st.no || 0)))); st.gidik -= x; return x; }
    const biberSinir = (n, ok) => Math.max(4, Math.round(n * (ok || 3) * .13));
    const donAra = (n) => Math.max(4, Math.round(n / 3)), donMu = (st, n) => st.seri % donAra(n) === 0 && st.gidik >= st.gerekli * .25 && st.gidik < st.gerekli;
    // iyi atış = uzağa uçuş: ok başına ortalama gıdık + karabiber
    const metreHesap = (gt, oks, bib) => Math.round(90 + 24 * (gt / Math.max(1, oks)) + 35 * (bib || 0));
    const yolA = () => 'dag_km_hapsirikyol_' + konum();
    function yolOku() { let y = null; try { y = (window.kmKalici && kmKalici.al('hapsirikyol', konum())) || JSON.parse(localStorage.getItem(yolA()) || 'null'); } catch (e) { } return { en: (y && +y.en) || 0, top: (y && +y.top) || 0 }; }
    function yolYaz(y) { try { localStorage.setItem(yolA(), JSON.stringify(y)); } catch (e) { } try { if (window.kmKalici) kmKalici.yaz('hapsirikyol', { [konum()]: y }); } catch (e) { } }
    function kiyas3(m) { const L = [[1560, 'Boğaz Köprüsü', 'boyu'], [105, 'futbol sahası', 'boyu'], [67, 'Galata Kulesi', 'boyu']], q = L.find((x) => m >= x[0]) || L[2], k = Math.round(m / q[0] * 10) / 10; return String(k).replace('.', ',') + ' ' + q[1] + ' ' + q[2]; }

    /* ---------------- ÇİZİM ---------------- */
    let _aktifTip = 'ejder', _zaman = [], _toren = false;
    function sonra(fn, ms) { const t = setTimeout(() => { _zaman = _zaman.filter((x) => x !== t); fn(); }, ms); _zaman.push(t); return t; }
    function zamanTemizle() { _zaman.forEach(clearTimeout); _zaman = []; }
    function panel() { return $('km-oyun-panel-hapsirik'); }
    const T = 'translate(208 112) scale(.8)'; // yerel yaratık çerçevesi (x 290..990) → sahnede x 440..1000
    // Çocuklar sol üstteki tepede (skor kutusu varsayılan olarak sol altta — Canavar gibi); 6'şarlı sıralar, arka sıra yukarıda.
    function cocukXY(i) { const satir = Math.floor(i / 6), sutun = i % 6; return { x: 34 + sutun * 50 + (satir % 2) * 25, y: 205 - satir * 50 }; }
    function sahneHTML(st) {
        const c = Y[st.tip], gb = gizliBilgi(st);
        let cocuk = '';
        liste().map((s, i) => [s, i]).reverse().forEach(([s, i]) => {
            const p = cocukXY(i), renk = typeof kmOyunRenk === 'function' ? kmOyunRenk('hapsirik', i) : '#ffd23f';
            const kar = typeof kmOyunHayvanKarakterSVG === 'function' ? kmOyunHayvanKarakterSVG(s, renk, 40) : `<circle cy="-18" r="16" fill="${renk}"/>`;
            cocuk += `<g class="hps-cocuk" id="hps-c${i}" data-km-sporcu="${i}" data-dy="${488 - p.y}" style="transition:transform 2s ease-in-out ${i * .12}s,opacity .6s ease ${1.6 + i * .12}s"><g transform="translate(${p.x} ${p.y})"><g class="hps-ci">${kar}</g>
                <circle class="hps-halka" cx="0" cy="-20" r="25" fill="none" stroke="#ffd23f" stroke-width="3" opacity="0"/>
                <text class="hps-ad-yazi" y="15" text-anchor="middle" font-size="12" font-weight="900" fill="#fff" stroke="#1b2233" stroke-width="3.5" stroke-linejoin="round" paint-order="stroke">${kacis(ilkAd(s.ad)).slice(0, 8)}</text></g></g>`;
        });
        const boya = masalBoya(c.svg(c), c);
        return `<svg id="hps-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" style="overflow:visible">
          <defs><linearGradient id="hps-gok" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${karis(c.gok[0], '#05070c', .3)}"/><stop offset="1" stop-color="${c.gok[1]}"/></linearGradient>
          <radialGradient id="hps-isikg" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#ffe7a8"/><stop offset=".5" stop-color="#e8b860" stop-opacity=".7"/><stop offset="1" stop-color="#e8b860" stop-opacity="0"/></radialGradient>${masalDefs()}${boya.defs}</defs>
          <g id="hps-kam" style="transform-box:view-box;transform-origin:0 0">
          <rect x="-400" y="-200" width="1800" height="960" fill="url(#hps-gok)"/>${ayVeBocek(st.tip)}
          ${[[90, 70], [180, 130], [300, 60], [420, 110], [560, 50], [640, 90], [760, 40], [880, 70], [60, 200]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#fff" opacity="${st.tip === 'ayi' ? .35 : .6}"/>`).join('')}
          ${manzaraSVG(st.tip, c)}
          ${st.tip === 'mamut' ? [[120, 300], [260, 250], [380, 320]].map((p) => `<path d="M${p[0] - 90} 500 L${p[0]} ${p[1]} L${p[0] + 90} 500Z" fill="#cfe2ef" opacity=".25"/>`).join('') : ''}
          ${st.tip === 'kurbaga' ? [140, 200, 330, 390].map((x, i) => `<path d="M${x} 500 q${4 + i} -60 ${-6 + i * 3} -${90 + i * 12}" stroke="#2f5a4c" stroke-width="5" fill="none"/><ellipse cx="${x - 6 + i * 3}" cy="${410 - i * 12}" rx="6" ry="16" fill="#5a4330"/>`).join('') : ''}
          ${st.tip === 'ayi' ? [70, 150, 260, 350].map((x, i) => `<path d="M${x} ${180 + (i % 2) * 40} l50 140 h-100z M${x} ${240 + (i % 2) * 40} l60 150 h-120z" fill="#122a1a" opacity=".8"/><rect x="${x - 7}" y="${380 + (i % 2) * 40}" width="14" height="${130 - (i % 2) * 40}" fill="#24180e"/>`).join('') : ''}
          <rect x="-400" y="500" width="1800" height="260" fill="${c.zemin[0]}"/><rect x="-400" y="500" width="1800" height="7" fill="${c.zemin[1]}"/>
          ${st.tip === 'kurbaga' ? '<rect x="-400" y="516" width="1800" height="44" fill="#2a4f5e" opacity=".7"/>' : ''}
          <g transform="${T}">
            ${c.arka()}
            <ellipse id="hps-isik" cx="${c.isikXY[0]}" cy="${c.isikXY[1]}" rx="190" ry="160" fill="url(#hps-isikg)" opacity="0" style="transition:opacity 1.5s"/>
            <text x="748" y="${c.yerY || ({ mamut: 176, ayi: 104, kurbaga: 150 })[st.tip] || 132}" text-anchor="middle" font-size="20" font-weight="700" fill="#fff" opacity=".6">${c.yer}</text>
            <g id="hps-yaratik" style="transform-box:view-box;transform-origin:690px 500px;transition:transform 1.8s ease-in-out"><ellipse cx="680" cy="504" rx="330" ry="30" fill="url(#hps-golge)"/><g ${og('hps-yuvarlan', 690, 500)}>${boya.svg}<g id="hps-gizli-iz"></g></g></g>
            <g id="hps-ruya" style="transform-box:view-box;transform-origin:${c.ruyaXY[0]}px ${c.ruyaXY[1]}px;transition:transform .35s cubic-bezier(.3,1.6,.5,1),opacity .35s">
              <g fill="#fff" opacity=".92" transform="translate(${c.ruyaXY[0]} ${c.ruyaXY[1]}) scale(${c.ruyaAyna ? -1.15 : 1.15} 1.15) translate(-332 -225)"><circle cx="430" cy="312" r="7" opacity=".9"/><circle cx="405" cy="288" r="11" opacity=".9"/><circle cx="300" cy="215" r="44"/><circle cx="350" cy="200" r="50"/><circle cx="392" cy="225" r="38"/><circle cx="335" cy="250" r="40"/><circle cx="268" cy="245" r="32"/></g>
              <g ${og('hps-ruya-ic', c.ruyaXY[0], c.ruyaXY[1])}><text id="hps-ruya-emoji" x="${c.ruyaXY[0]}" y="${c.ruyaXY[1] - 4}" text-anchor="middle" font-size="46">${c.ruya[0]}</text><g id="hps-ruya-tuy" opacity="0" transform="translate(${c.ruyaXY[0] + 40} ${c.ruyaXY[1] - 46}) scale(.9)">${TUY_SVG_IC}</g></g>
              <text id="hps-ruya-yazi" x="${c.ruyaXY[0]}" y="${c.ruyaXY[1] + 22}" text-anchor="middle" font-size="14" font-weight="800" fill="#4a4550"></text>
            </g>
            <g id="hps-hapsu"></g>
          </g>
          ${onPlan(st.tip, c)}
          <rect x="-400" y="-200" width="1800" height="960" fill="url(#hps-vinyet)" pointer-events="none"/>
          <path d="M-400 560 V226 Q60 180 190 194 Q320 210 430 284 V560Z" fill="${c.zemin[0]}" opacity=".92"/><path d="M-400 226 Q60 180 190 194 Q320 210 430 284" fill="none" stroke="${c.zemin[1]}" stroke-width="6"/>
          <g id="hps-cocuklar">${cocuk}</g>
          </g>
        </svg>
        <div class="hps-hud"><div class="hps-hud-ust"><span class="hps-ad" id="hps-ad"></span><span class="hps-cip" id="hps-gizli-cip"></span>
          ${ikiBSecili() ? '<button class="hps-btn" id="hps-3b-btn" title="Üç boyutlu görünüm">3B</button>' : ''}<button class="hps-btn" id="hps-zar-btn" title="Sıradakini rastgele seç">🔀</button><button class="hps-btn" id="hps-ses-btn" title="Ses">🔊</button><button class="hps-btn" id="hps-nasil-btn" title="Nasıl oynanır?">❓</button><button class="hps-btn" id="hps-yeni-btn" title="Yeni yaratık">🔄</button><button class="hps-btn hps-kitap-btn" id="hps-kitap-btn" title="Sınıfın kitabı">📖<b id="hps-kitap-say"></b></button></div>
          <div class="hps-bar"><i id="hps-bar-ic"></i><span id="hps-bar-yazi"></span></div></div>
        <div class="hps-ust" id="hps-ust"></div>
        <div class="hps-dev" id="hps-dev"></div><div class="hps-gorev" id="hps-gorev"><div class="hps-gorev-at" id="hps-gorev-at"></div><div class="hps-gorev-is" id="hps-gorev-is"></div></div>${ic('rastgele') ? '<div class="hps-ipucu" id="hps-ipucu">🔀 Sıra rastgele · çocuğa dokunup seçebilirsin</div>' : ''}`;
    }
    function hpsSahneKur(p, gecis) {
        p = p || panel(); if (!p) return; if (ucMu()) return kur3(); if (D3 || $('hp3')) kapat3(); p.onclick = null; css();
        zamanTemizle(); _toren = false;
        const st = durum(); _aktifTip = st.tip; const c = Y[st.tip];
        p.innerHTML = sahneHTML(st);
        p.dataset.tip = st.tip;
        agiz('uyku');
        ruyaAsamaUygula(st, true);
        if (st.bulan) gizliIzCiz(st);
        $('hps-ses-btn').onclick = () => { try { localStorage.setItem('dag_hps_ses', sesAcik() ? '0' : '1'); } catch (e) { } hudCiz(); if (sesAcik()) SES.ruya(); };
        $('hps-nasil-btn').onclick = nasil;
        const zar = $('hps-zar-btn'); if (zar) { zar.style.display = ic('rastgele') ? '' : 'none'; zar.onclick = () => { if (_toren) return; if (typeof kmOyunRastgeleSec === 'function') kmOyunRastgeleSec(); SES.tuy && SES.tuy(); }; }
        { const u = $('hps-3b-btn'); if (u) u.onclick = () => { try { localStorage.removeItem('dag_hp_2b'); } catch (e) { } hpsSahneKur(); }; }
        $('hps-yeni-btn').onclick = yeniOyunSor;
        const kb = $('hps-kitap-btn'); if (kb) { kb.onclick = kitapAc; const n = kitapOku().sayfalar.length; $('hps-kitap-say').textContent = n ? n : ''; }
        _gorevSira = -1; hudCiz(); hpsGuncelle();
        // v405 yumuşak geçiş: sahne her kurulumda solarak belirir (CSS hps-belir); törenden sonra yeni yaratık sağdan kayarak gelir
        if (gecis) { const y = $('hps-yaratik'); if (y) { y.style.transition = 'none'; y.style.transform = 'translate(460px,0) scale(.7)'; y.style.opacity = 0; void y.getBoundingClientRect(); y.style.transition = 'transform 1.3s cubic-bezier(.22,1.25,.4,1),opacity .5s ease'; y.style.transform = ''; y.style.opacity = 1; } }
        clearInterval(_horT); _sonVurus = Date.now(); _horDongu = 0; _horSurpriz = 2;
        _horT = setInterval(() => {
            if (!panel() || !panel().isConnected || (typeof _kmOyunAktifTema !== 'undefined' && _kmOyunAktifTema !== 'hapsirik') || (typeof _kmAktifSekme !== 'undefined' && _kmAktifSekme !== 'oyunlar')) { clearInterval(_horT); return; }
            if (_toren || Date.now() - _sonVurus <= 4000) return;
            if (gorevAsama(durum()) === 'gergin') { anim('hps-burun', 'hps-kipir'); anim('hps-bas', 'hps-bas-sars'); if (Math.random() < .6) { pop(rnd(['ha...', 'hıı...', 'ha... ha...']), 'hps-h-burun', -40, 26, '#ffd0dc'); SES.ha(0); } }
            else horlaDongu();
        }, 4200);
        void c;
    }
    let _horT = null, _sonVurus = 0;
    function hudCiz() {
        const st = durum(), c = Y[st.tip], gb = gizliBilgi(st), y = Math.min(100, Math.round(st.gidik / (st.gerekli || 1) * 100));
        if (!$('hps-ad')) return;
        $('hps-ad').textContent = c.ikon + ' ' + yaratikAdi(st);
        $('hps-gizli-cip').style.display = ic('gizli') ? '' : 'none'; $('hps-gizli-cip').innerHTML = st.bulan ? `${gb.emoji} <b>${st.gizli.deger}</b> = ${gb.ad.toLocaleLowerCase('tr')}` : '🤫 Gizli nokta: <b>?</b>';
        $('hps-bar-ic').style.width = y + '%'; $('hps-bar-yazi').textContent = 'Gıdık %' + y;
        $('hps-ses-btn').textContent = sesAcik() ? '🔊' : '🔇';
    }
    /* ---- v512 HORLAMA 2.0 (kullanıcı: "horlamaların içerikleri ve animasyonları daha iyi olsun"). Çizgi film horlaması: her döngü
       (4,2 sn) nefes alır (gövde şişer, burun balonu büyür, titreşimli HRRRR, ses halkaları) → verir (balon söner, ıslık/pıf, hava
       bulutu). Her yaratığın kendi sesi, sözleri ve uyku konuşması. 2–4 döngüde bir sürpriz: balon PATLAR (uyanır gibi, "hı?"),
       ağız şapırdatır, uykusunda konuşur, döner. Gıdık arttıkça huzursuzlaşır (daha sık sürpriz, tedirgin sözler). ---- */
    const HORLA = {
        ejder: { ses: 'puf', al: ['HRRRR', 'GRRRRK'], ver: ['pfff... 🔥', 'fışşş...'], renk: '#ffb36b', soz: ['Hazinem... benim... dokunmayın...', 'Üç katlı... çilekli... pasta...', 'Ateş değil... ılık su...'] },
        kurbaga: { ses: 'vrak', al: ['VIRAAK', 'VRAK VRAK'], ver: ['...vırık', '...vrrk'], soz: ['Sinek... gel buraya...', 'Nilüfer... yaprağı... yumuşak...', 'Zıpla... hop... hop...'] },
        mamut: { ses: 'islik', al: ['HRRRR', 'BRRRR'], ver: ['fiiiyuuu~', 'tuuu~'], soz: ['Brrr... üşüdüm...', 'Hortumum... kaşınıyor...', 'Karpuz... kocamaaan...'] },
        ayi: { ses: 'puf', al: ['HORRRR', 'HRRRMF'], ver: ['pıfff...', 'mışşş...'], soz: ['Bal... bir kavanoz daha...', 'Kış uykusu... beş ay daha...', 'Arılar... ısırmayın...'] },
        timsah: { ses: 'puf', al: ['GRRRRR', 'HRRRK'], ver: ['şapşap...', 'pfff...'], soz: ['Balık... şıp diye...', 'Dişlerimi... fırçaladım anne...', 'Çamur banyosu... mis...'] },
        kaplumbaga: { ses: 'islik', al: ['hrrrr...', 'HRRR'], ver: ['fiyuuu~', 'fiii~'], soz: ['Acele yok... yavaş yavaş...', 'Çilek... kocaman...', 'Kabuğum... evim...'] },
        balina: { ses: 'fiskiye', al: ['HOOORRR', 'HRRRRR'], ver: ['FIŞŞŞ!', 'fıskiyeee~'], renk: '#9fd8ff', soz: ['Karides... bin tane...', 'Okyanus... masmavi...', 'Fıskiye... fışşş...'] },
        salyangoz: { ses: 'islik', al: ['hrr...', 'hırrr'], ver: ['fii~', 'fiyu~'], soz: ['Yaprak... ıslak... lezzetli...', 'Yarış... kazandım...', 'Evim... sırtımda...'] },
        aslan: { ses: 'puf', al: ['GRRRRR', 'HRRRAAR'], ver: ['mırrr...', 'pfff...'], soz: ['Ben... kralım... mırr...', 'Köfte... iki porsiyon...', 'Yelem... taranmış mı...'] },
        penguen: { ses: 'islik', al: ['HRRRR', 'hrrk'], ver: ['fiiiyuuu~', 'vııı~'], soz: ['Kayaaak... buzda...', 'Balık... soğuk soğuk...', 'Uçabiliyorum... galiba...'] },
        ahtapot: { ses: 'puf', al: ['BLURRR', 'HRRRR'], ver: ['blup blup...', 'pıfff...'], soz: ['Sekiz kol... sekiz dondurma...', 'Mürekkep... fış...', 'Yengeç... gel oyna...'] },
        baykus: { ses: 'hu', al: ['HUUUU', 'hrrr'], ver: ['...hu hu', '...huuu'], soz: ['Gece nöbeti... uyumuyorum...', 'Fare... sessizce...', 'Sadece... göz dinlendiriyorum...'] }
    };
    const HORLA_HUZURSUZ = ['Hı? ...kim o?', 'Gıdıklamayın... hihi...', 'Beş dakika daha...', 'Burnum... kaşınıyor...'];
    let _horDongu = 0, _horSurpriz = 3;
    function horlaYazi(t, el, dy, boy, renk, cls) {
        const u = $('hps-ust'); if (!u) return; const p = nokta(el), k = olcek(), d = document.createElement('div');
        d.className = 'hps-hyazi ' + (cls || ''); d.style.left = p.x + 'px'; d.style.top = (p.y + (dy || 0) * k) + 'px'; d.style.fontSize = Math.max(15, (boy || 30) * k * 1.25) + 'px'; if (renk) d.style.color = renk;
        d.innerHTML = Array.from(t).map((h, i) => '<span style="animation-delay:' + (i * .05).toFixed(2) + 's">' + (h === ' ' ? '&nbsp;' : kacis(h)) + '</span>').join('');
        u.appendChild(d); setTimeout(() => d.remove(), 2000);
    }
    function horlaHalka(el, sinif, renk) {
        const u = $('hps-ust'); if (!u) return; const p = nokta(el), k = olcek(); const d = document.createElement('div');
        d.className = sinif; d.style.left = p.x + 'px'; d.style.top = p.y + 'px'; d.style.setProperty('--b', Math.max(28, 70 * k) + 'px'); if (renk) d.style.setProperty('--r', renk);
        u.appendChild(d); setTimeout(() => d.remove(), 1800);
    }
    function horlaDongu() {
        if (_toren || !$('hps-svg')) return; const H = HORLA[_aktifTip] || HORLA.ejder, as = gorevAsama(durum());
        _horDongu++;
        anim('hps-nefes', 'hps-nefes'); anim('hps-balon', 'hps-burun-balon');
        // nefes al
        SES.horlaAl(as === 'orta' ? 1.15 : 1);
        horlaYazi(rnd(H.al), 'hps-h-burun', -60, 34, '#e6f1ff', 'al');
        if (!AZ_HAREKET) { horlaHalka('hps-h-burun', 'hps-hdalga'); setTimeout(() => horlaHalka('hps-h-burun', 'hps-hdalga'), 380); }
        // nefes ver
        sonra(() => {
            if (_toren) return; SES.horlaVer(); horlaYazi(rnd(H.ver), 'hps-h-burun', -30, 24, H.renk || '#cfe3ff', 'ver');
            if (!AZ_HAREKET) horlaHalka('hps-h-burun', 'hps-hpuf', H.renk);
        }, 2000);
        // sürpriz
        if (_horDongu < _horSurpriz) return;
        _horDongu = 0; _horSurpriz = as === 'orta' ? 2 + Math.floor(Math.random() * 2) : 3 + Math.floor(Math.random() * 2);
        const tur = rnd(as === 'orta' ? ['patla', 'konus', 'huzursuz', 'don'] : ['patla', 'konus', 'sapir', 'don']);
        if (tur === 'patla') sonra(() => {
            if (_toren) return; const b = $('hps-balon'); SES.patla(); horlaYazi('POP!', 'hps-balon', -10, 34, '#ffffff', 'pop'); if (b) b.style.display = 'none';
            goz(1, true); goz(2, true); anim('hps-bas', 'hps-bas-sars'); konus(rnd(['Hı? ...ne oldu?', 'Hıı? Kim var orada?', 'Hı... bir şey mi dedin?']), 1500);
            sonra(() => { goz(1, false); goz(2, false); }, 1200); sonra(() => { if (b && b.isConnected && !_toren) b.style.display = ''; }, 2400);
        }, 1200);
        else if (tur === 'konus') sonra(() => { if (!_toren) { konus(rnd(H.soz), 2400); SES.himm(); } }, 2300);
        else if (tur === 'huzursuz') sonra(() => { if (!_toren) { goz(2, true); konus(rnd(HORLA_HUZURSUZ), 1800); sonra(() => goz(2, false), 900); } }, 2300);
        else if (tur === 'sapir') sonra(() => { if (_toren) return; SES.sapir(); agiz('ha'); horlaYazi('nyam nyam...', 'hps-agiz', -20, 22, '#ffe9a8', 'ver'); sonra(() => agiz('uyku'), 700); }, 2400);
        else if (tur === 'don') sonra(() => { if (_toren) return; SES.himm(); anim('hps-yuvarlan', 'hps-don'); horlaYazi('hıımm...', 'hps-h-burun', -40, 24, '#e6f1ff', 'ver'); }, 2400);
    }
    window.hpsHorlaTest = () => { const n0 = document.querySelectorAll('.hps-hyazi').length; horlaDongu(); return { yazi: document.querySelectorAll('.hps-hyazi').length - n0, tip: _aktifTip, var: !!HORLA[_aktifTip], tumu: Object.keys(Y).every((t) => HORLA[t] && HORLA[t].soz.length >= 3) }; };
    window.hpsHorlaSurprizTest = () => { _horDongu = 99; horlaDongu(); };
    /* ---- v511 SIRADAKİLERE GÖREV + "HAPŞIRMAK ÜZERE" GERİLİMİ (kullanıcı: "Hapşırık oyununu da geliştir", dersteyken; önceki
       istekler: bekleyen sporcuya görev, ok anı heyecanlı olsun). Her sıra değişiminde bekleyenlere gıdık seviyesine göre bir görev;
       %75 üstünde yaratık hapşırmak üzere: burun seğirir, çubuk nabız atar, ara ara "ha..." (horlama yerine). Yalnız eski emojiler. ---- */
    const GOREV = {
        uyku: [
            ['🤫', 'Sıradakiler: çıt yok! Parmak ucunda bekleyin, uyanmasın.'],
            ['👐', 'Sıradakiler: havada gıdıklama yapın, gıdı gıdı gıdı!'],
            ['🍃', 'Sıradakiler: tüy olun! Kollarınızı açıp yavaşça sallanın.'],
            ['👃', 'Sıradakiler: burnunuzu kaşıyın, belki hapşırık bulaşır!'],
            ['👆', 'Tahmin: tüy nereye konacak? Burun, göbek, ayak, kuyruk? Parmakla gösterin!']
        ],
        orta: [
            ['😴', 'Sıradakiler: fısıldayın, "uyu... uyu..." Uyanırsa kaçar!'],
            ['👆', 'Tahmin: tüy nereye konacak? Burun, göbek, ayak, kuyruk? Parmakla gösterin!'],
            ['🙈', 'Sıradakiler: gözlerinizi kapatın, ok sesini dinleyin!'],
            ['👐', 'Sıradakiler: hep birlikte havada gıdıklayın, kıkır kıkır!'],
            ['🎵', 'Sıradakiler: ninni mırıldanın, mmm mmm mmm...']
        ],
        gergin: [
            ['😮', 'HERKES NEFESİNİ TUTSUN! Hapşırmak üzere!'],
            ['🙉', 'Sıradakiler: kulaklarınızı kapatın, HAPŞU geliyor!'],
            ['🛡️', 'Sıradakiler: kollarınızla kalkan yapın, sümük gelmesin!'],
            ['🤞', 'Sıradakiler: parmaklarınızı çaprazlayın, bu ok hapşırtsın!']
        ]
    };
    let _gorevSon = '', _gorevSira = -1;
    function gorevAsama(st) { const y = st.gidik / (st.gerekli || 1); return y >= .75 ? 'gergin' : y >= .4 ? 'orta' : 'uyku'; }
    function gorevYaz(yeni) {
        const g = $('hps-gorev'); if (!g) return; const st = durum(), l = liste(), ai = typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : 0, s = l[ai];
        if (!s || _toren) { g.classList.remove('goster'); return; }
        const as = gorevAsama(st);
        if (yeni || !_gorevSon || _gorevSon.indexOf(as + '|') !== 0) {
            const havuz = GOREV[as].filter((x) => as + '|' + x[1] !== _gorevSon); const x = rnd(havuz.length ? havuz : GOREV[as]); _gorevSon = as + '|' + x[1];
        }
        const is = _gorevSon.slice(_gorevSon.indexOf('|') + 1), ik = (GOREV[as].find((x) => x[1] === is) || ['👀'])[0];
        $('hps-gorev-at').innerHTML = '🏹 <b>' + kacis(ilkAd(s.ad)) + '</b> atıyor · <span class="sari">sarı = burun</span> · en çok gıdık';
        $('hps-gorev-is').innerHTML = '<i>' + ik + '</i><span>' + kacis(is) + '</span>';
        g.classList.toggle('gergin', as === 'gergin'); g.classList.add('goster');
        if (yeni) { g.classList.remove('hps-gorev-yeni'); void g.getBoundingClientRect(); g.classList.add('hps-gorev-yeni'); }
    }
    function gerginUygula() {
        const p = panel(); if (!p) return; const st = durum(), gergin = !_toren && gorevAsama(st) === 'gergin'; p.classList.toggle('hps-gergin', gergin);
    }
    window.hpsGorevTest = () => ({ asama: gorevAsama(durum()), yazi: ($('hps-gorev-is') || {}).textContent || '', at: ($('hps-gorev-at') || {}).textContent || '', gergin: !!(panel() && panel().classList.contains('hps-gergin')), goster: !!($('hps-gorev') && $('hps-gorev').classList.contains('goster')) });
    // Sıradaki çocuğun halkası (kabuk her sıra değişiminde Resync çağırır)
    let _sonAi = -1;
    function hpsGuncelle() {
        if ($('hp3')) return guncelle3();
        const ai = typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : 0;
        // çocuklar ters sırada çizilir (arka sıra önce) — halka DOM sırasına değil çocuğun kimliğine (hps-c<i>) göre yanar
        // Sıra geçişi görünsün (kullanıcı: "burada geçişlerin olması lazım"): sırası gelen zıplar, adı sarı yanar.
        document.querySelectorAll('#hps-cocuklar .hps-cocuk').forEach((g) => { const aktif = +g.id.slice(5) === ai, h = g.querySelector('.hps-halka'); if (h) h.setAttribute('opacity', aktif ? 1 : 0); g.classList.toggle('hps-aktif', aktif); });
        if (ai !== _sonAi && !_toren) { const c = $('hps-c' + ai); if (c && c.querySelector('.hps-ci')) { const e = c.querySelector('.hps-ci'); e.classList.remove('hps-sira-geldi'); void e.getBoundingClientRect(); e.classList.add('hps-sira-geldi'); } }
        _sonAi = ai;
        if (!_toren) { hudCiz(); const yeni = ai !== _gorevSira; _gorevSira = ai; gorevYaz(yeni); gerginUygula(); }
    }
    function agiz(sekil) { const a = $('hps-agiz'); if (!a) return; const c = Y[_aktifTip]; a.setAttribute('d', c.agiz[sekil] || c.agiz.uyku); a.setAttribute('fill', (sekil === 'acik' || sekil === 'utanc') ? '#5a2620' : 'none'); }
    function goz(n, acik) { const o = $('hps-go' + n), k = $('hps-gk' + n); if (o) o.setAttribute('opacity', acik ? 1 : 0); if (k) k.setAttribute('opacity', acik ? 0 : 1); }
    function anim(id, cls) { const e = $(id); if (!e) return; e.classList.remove(cls); void e.getBoundingClientRect(); e.classList.add(cls); }
    // Yerel/sahne noktası → panel içi piksel
    function nokta(elOrId) {
        const p = panel(), e = typeof elOrId === 'string' ? $(elOrId) : elOrId; if (!p || !e) return { x: 0, y: 0 };
        const r = e.getBoundingClientRect(), pr = p.getBoundingClientRect(); return { x: r.left + r.width / 2 - pr.left, y: r.top + r.height / 2 - pr.top };
    }
    function olcek() { const s = $('hps-svg'); if (!s) return 1; const r = s.getBoundingClientRect(); return Math.min(r.width / 1000, r.height / 560); }
    function pop(t, el, dy, boy, renk) {
        const u = $('hps-ust'); if (!u) return; const p = nokta(el), k = olcek(), d = document.createElement('div');
        d.className = 'hps-pop'; d.textContent = t; d.style.left = p.x + 'px'; d.style.top = (p.y + (dy || 0) * k) + 'px'; d.style.fontSize = Math.max(14, (boy || 26) * k * 1.25) + 'px'; if (renk) d.style.color = renk;
        u.appendChild(d); setTimeout(() => d.remove(), 1400);
    }
    let _balonT = null;
    function konus(t, ms) {
        const u = $('hps-ust'); if (!u) return; let b = $('hps-konus'); if (!b) { b = document.createElement('div'); b.id = 'hps-konus'; b.className = 'hps-konus'; u.appendChild(b); }
        const bs = $('hps-bas'), pn = panel(); if (!bs || !pn) return; const r = bs.getBoundingClientRect(), pr = pn.getBoundingClientRect();
        b.textContent = t; b.style.left = (r.left + r.width * .45 - pr.left) + 'px'; b.style.top = (r.top - pr.top) + 'px'; b.classList.add('goster');
        clearTimeout(_balonT); _balonT = setTimeout(() => b.classList.remove('goster'), ms || 1900);
    }
    function dev(html, ms) { const d = $('hps-dev'); if (!d) return; d.innerHTML = html; devYerlestir(d); d.classList.add('goster'); if (ms) sonra(() => d.classList.remove('goster'), ms); }
    // v415: büyük yazı skor kutusunun (km-oyun-dok, z 7) ARKASINDA kalıyordu — kutunun kapatmadığı boşluğa ortalanır.
    function devYerlestir(d) {
        d.style.left = ''; d.style.top = ''; d.style.width = ''; d.style.fontSize = '';
        const p = panel(), k = document.getElementById('km-oyun-dok'); if (!p || !k || k.offsetParent === null) return;
        const pr = p.getBoundingClientRect(), kr = k.getBoundingClientRect();
        if (kr.width < 10 || kr.bottom < pr.top || kr.top > pr.bottom) return;
        const sol = kr.left - pr.left, sag = pr.right - kr.right;
        if (Math.max(sol, sag) >= pr.width * .42) {
            const x0 = sag >= sol ? kr.right - pr.left : 0, w = sag >= sol ? sag : sol;
            d.style.left = (x0 + w / 2) + 'px'; d.style.width = (w * .94) + 'px';
            // "HAPŞIRTTINIZ! 🎉" (~15 harf) boş alana sığsın
            d.style.fontSize = Math.max(26, Math.min(84, w * .085)) + 'px';
        } else if (kr.top - pr.top > pr.height * .3) d.style.top = ((kr.top - pr.top) / 2) + 'px';
    }
    // 🎥 Kamera: hapşırık yaklaşınca yaratığın yüzüne yaklaşır, hapşırıkla geri çekilir.
    let _kamT = null;
    const AZ_HAREKET = (() => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })();
    function kamYakin(s, ms) {
        const sv = $('hps-svg'), k = $('hps-kam'), b = $('hps-h-burun'); if (AZ_HAREKET || !sv || !k || !b || !k.animate) return;
        k.getAnimations().forEach((a) => a.cancel());
        const m = sv.getScreenCTM(), e = b.getScreenCTM(); if (!m || !e) return;
        const pt = sv.createSVGPoint(); pt.x = +b.getAttribute('cx'); pt.y = +b.getAttribute('cy'); const p = pt.matrixTransform(m.inverse().multiply(e));
        _kamT = `translate(${(600 - p.x * s).toFixed(1)}px,${(290 - p.y * s).toFixed(1)}px) scale(${s})`;
        k.animate([{ transform: 'translate(0px,0px) scale(1)' }, { transform: _kamT }], { duration: ms, easing: 'cubic-bezier(.3,0,.2,1)', fill: 'forwards' });
    }
    function kamGeri(ms) {
        const k = $('hps-kam'); if (!k || !_kamT || !k.animate) return; const once = _kamT; _kamT = null;
        k.getAnimations().forEach((a) => a.cancel());
        k.animate([{ transform: once }, { transform: 'translate(0px,0px) scale(1)' }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
    }
    // gülen gözler: kapalı göz çizgisi ters döner (‿ → ^^), ağız gülümser, sonra uykuya döner
    function gulumse(ms) {
        ['hps-gk1', 'hps-gk2'].forEach((id) => anim(id, 'hps-goz-gul'));
        agiz('gulumse'); setTimeout(() => { if (!_toren && $('hps-agiz')) agiz(((durum().gidik || 0) / (durum().gerekli || 1)) >= .75 ? 'ha' : 'uyku'); }, ms || 900);
    }
    function ucur(i, hedefId, cb) {
        const u = $('hps-ust'), c = $('hps-c' + i), h = $(hedefId); if (!u || !h) { cb(); return; }
        const a = c ? nokta(c.querySelector('.hps-ci') || c) : { x: 40, y: 200 }, b = nokta(h), k = olcek();
        const d = document.createElement('div'); d.className = 'hps-tuy'; const tb = Math.max(22, 46 * k); d.innerHTML = '<svg viewBox="0 0 40 40" width="' + tb + '" height="' + tb + '">' + TUY_SVG_IC + '</svg>'; d.style.left = (a.x - tb / 2) + 'px'; d.style.top = (a.y - tb / 2) + 'px'; u.appendChild(d);
        const dx = b.x - a.x + (Math.random() * 14 - 7) * k, dy = b.y - a.y + (Math.random() * 10 - 5) * k, tep = -Math.max(70, Math.abs(dx) * .28) * k;
        const an = d.animate([{ transform: 'translate(0,0) rotate(-50deg)' }, { transform: `translate(${dx / 2}px,${dy / 2 + tep}px) rotate(0deg)`, offset: .5 }, { transform: `translate(${dx}px,${dy}px) rotate(50deg)` }], { duration: 800, easing: 'ease-in-out' });
        an.onfinish = () => { d.remove(); cb(); };
    }
    // Bulut ~190 birim geniş: 14 harften uzun yazı iki dengeli satıra bölünür (eskiden buluttan taşıyordu).
    function ruyaYazi(yz, t) {
        const x = yz.getAttribute('x'), w = String(t).split(' '); let satir = [t];
        if (t.length > 14 && w.length > 1) { let en = 1, fark = 1e9; for (let i = 1; i < w.length; i++) { const d = Math.abs(w.slice(0, i).join(' ').length - w.slice(i).join(' ').length); if (d < fark) { fark = d; en = i; } } satir = [w.slice(0, en).join(' '), w.slice(en).join(' ')]; }
        yz.innerHTML = satir.map((s, i) => '<tspan x="' + x + '" dy="' + (i ? '1.15em' : '0') + '">' + kacis(s) + '</tspan>').join('');
    }
    function ruyaAsamaUygula(st, sessiz) {
        const c = Y[st.tip], o = st.gidik / st.gerekli * 100, a = o >= 66 ? 2 : o >= 33 ? 1 : 0;
        const tuy = $('hps-ruya-tuy'), em = $('hps-ruya-emoji'), yz = $('hps-ruya-yazi'); if (!tuy) return;
        const once = +(($('hps-ruya') || {}).dataset || {}).asama || 0;
        tuy.setAttribute('opacity', a >= 1 ? 1 : 0);
        em.textContent = a >= 2 ? c.karisik[0] : c.ruya[0];
        ruyaYazi(yz, a >= 2 ? c.karisik[1] : a === 1 ? 'hı? bir şey gıdıklıyor...' : c.ruya[1]);
        $('hps-ruya').dataset.asama = a;
        if (!sessiz) { anim('hps-ruya-ic', 'hps-kikir'); if (a === 2 && once < 2) { pop('Rüyası karıştı! 😵', 'hps-ruya-emoji', -70, 24, '#ffe9a8'); SES.ruya(); } }
    }
    function gizliIzCiz(st) { const iz = $('hps-gizli-iz'), h = $('hps-h-' + st.gizli.yer); if (!iz || !h) return; iz.innerHTML = `<text class="hps-parilti" x="${h.getAttribute('cx')}" y="${h.getAttribute('cy')}" text-anchor="middle" font-size="28">✨</text>`; }

    /* ---------------- SERİ İŞLEME ---------------- */
    // Önce DURUM hesaplanır ve kaydedilir (geri al / yenile / diğer cihaz tutarlı), sonra okların görseli oynar.
    function hpsSeri(s, i, kaydedilecek, done) {
        if (_toren) { zamanTemizle(); hpsSahneKur(); }
        const st = durum(), key = s.g + '|' + s.ad, olaylar = [], X = { s: s, tip0: st.tip, gz: st.gizli.yer, biber0: st.biber || 0, okN: (kaydedilecek || []).length };
        let hapsirdi = null; const nK = liste().length || 1;
        st.seri = (st.seri || 0) + 1; dalma(st, nK); X.oran0 = Math.min(1, st.gidik / (st.gerekli || 1));
        // gıdık doldu mu? (ok ya da karabiber) → sahte hapşırık ya da gerçek hapşırık
        const doldu = (o) => {
            if (st.gidik < st.gerekli) return;
            if (!st.sahte && ic('sahte') && hash(st.tarih + '|' + st.no + '|' + st.seri) % 2 === 0) { st.sahte = true; st.gidik = Math.round(st.gerekli * .8); o.sahte = true; return; }
            // v405 (kullanıcı: "hapşırınca o kişinin ismi yazıyor, diğerleri 'ben hapşırttım siz bir şey yapmadınız'a giriyor, bu kötü"):
            // son atan kahraman DEĞİL. Bu yaratığa tüy atan herkes hapşırtmış sayılır; rozet hepsine, ekranda hepsinin adı.
            const katkilar = Object.keys(st.katki).filter((k) => st.katki[k] > 0), m = metreHesap(st.gt || 0, st.oks || 0, st.bibS || 0), yol = yolOku();
            hapsirdi = { tip: st.tip, no: st.no, ad: s.ad, g: s.g, i: i, katkilar: katkilar, adi: yaratikAdi(st), metre: m, rekor: yol.en > 0 && m > yol.en };
            st.metre = (st.metre || 0) + m; st.yol = { en: Math.max(yol.en, m), top: yol.top + m }; yolYaz(st.yol);
            try { const kom = []; if (st.sahte) kom.push(yaratikAdi(st) + ' önce sahte hapşırdı, herkesi kandırdı!'); if (st.bulan) kom.push(ilkAd(st.bulan.slice(st.bulan.indexOf('|') + 1)) + ' gizli gıdık yerini buldu.'); kom.push('Sınıf ' + m + ' metre uçtu.'); kitapEkle(hapsirdi, kom); } catch (e) { }
            st.hapsirtanlar.push({ tip: st.tip, katkilar: katkilar, t: Date.now() });
            katkilar.forEach((k) => { const j = k.indexOf('|'); rozetYaz(k.slice(0, j), k.slice(j + 1), 'hapsirtti'); });
            yeniYaratik(st, st.no + 1);
        };
        (kaydedilecek || []).forEach((k) => {
            const v = String(k.puan), r = halka(v); if (ic('biber') && r === 'sari') st.biber = (st.biber || 0) + 1; st.oks = (st.oks || 0) + 1;
            if (hapsirdi) { // aynı seride hapşırtan oktan sonrakiler sıradaki yaratığa sayılır
                if (r !== 'gri') { const ek = (ic('gizli') && okDeger(v) === st.gizli.deger ? 25 : { sari: 15, kirmizi: 10, mavi: 10, siyahbeyaz: 6 }[r]) * (v === 'X' ? 1.5 : 1); st.gt = (st.gt || 0) + ek; st.gidik = Math.min(st.gerekli * .95, st.gidik + ek); st.katki[key] = (st.katki[key] || 0) + ek; }
                olaylar.push({ v: v, yer: r === 'gri' ? null : r === 'sari' ? 'burun' : r === 'kirmizi' ? 'gobek' : r === 'mavi' ? 'ayak' : 'kuyruk', ek: 0, halka: r, oran: 1, sonraki: true });
                return;
            }
            let yer = r === 'sari' ? 'burun' : r === 'kirmizi' ? 'gobek' : r === 'mavi' ? 'ayak' : r === 'siyahbeyaz' ? 'kuyruk' : null;
            if (ic('gizli') && okDeger(v) === st.gizli.deger) yer = 'gizli';
            const o = { v: v, yer: yer, halka: r, ek: 0, gizliYeni: false, sahte: false };
            if (yer) {
                o.ek = (yer === 'gizli' ? (st.bulan ? 20 : 25) : { burun: 15, gobek: 10, ayak: 10, kuyruk: 6 }[yer]) * (v === 'X' ? 1.5 : 1);
                if (yer === 'gizli' && !st.bulan) { st.bulan = key; o.gizliYeni = true; rozetYaz(s.g, s.ad, 'gizli'); }
                st.gidik += o.ek; st.gt = (st.gt || 0) + o.ek; st.katki[key] = (st.katki[key] || 0) + o.ek; doldu(o);
            }
            o.oran = hapsirdi ? 1 : Math.min(1, st.gidik / (st.gerekli || 1));
            olaylar.push(o);
        });
        // 🌶️ karabiber: sınıfın sarı okları doldurur → burnuna dökülür (gerekenin %10'u). Hapşırdıysa bir sonraki seriye kalır.
        const bS = biberSinir(nK, Math.max(1, X.okN)); if (ic('biber') && !hapsirdi && !olaylar.some((o) => o.sahte) && (st.biber || 0) >= bS) { st.biber -= bS; st.bibS = (st.bibS || 0) + 1; const o = X.biberO = { v: '', yer: 'biber', ek: st.gerekli * .1, sahte: false }; st.gidik += o.ek; doldu(o); o.oran = hapsirdi ? 1 : Math.min(1, st.gidik / (st.gerekli || 1)); olaylar.push(o); }
        X.don = ic('don') && !hapsirdi && !olaylar.some((o) => o.sahte) && !window._kmToplu && nK > 1 && donMu(st, nK);
        kaydet(); X.olaylar = olaylar; X.hapsirdi = hapsirdi;
        if ($('hp3')) { if (!D3) { try { done(); } catch (e) { } return guncelle3(); } return seri3(X, done); }
        // görsel
        if (!panel() || !$('hps-svg')) { try { done(); } catch (e) { } return; }
        _sonVurus = Date.now();
        let n = 0; const hepsi = olaylar.length;
        const bitti = () => {
            const sahte = olaylar.find((x) => x.sahte);
            if (hapsirdi || sahte) _toren = true; // done() sırayı ilerletir → HUD yeni yaratığa geçmesin
            try { done(); } catch (e) { }
            if (!hapsirdi && !sahte) { gerginUygula(); gorevYaz(false); }
            if (hapsirdi) hapsirGoster(hapsirdi, !!sahte);
            else if (sahte) sahteGoster();
        };
        if (!hepsi) { bitti(); return; }
        olaylar.forEach((o, k) => {
            setTimeout(() => {
                if (o.yer === 'biber') { okTepki(o, s, i, hapsirdi); n++; if (n === hepsi) setTimeout(bitti, 350); return; }
                SES.tuy();
                const hedefId = o.yer ? 'hps-h-' + (o.yer === 'gizli' ? (_ekranGizli || st.gizli).yer : o.yer) : null;
                const varis = () => { okTepki(o, s, i, hapsirdi); n++; if (n === hepsi) setTimeout(bitti, 350); };
                if (!hedefId) { ucurYere(i, varis); return; }
                ucur(i, hedefId, varis);
            }, k * 380);
        });
    }
    // Ekrandaki yaratığın gizli yeri (aynı seride hapşırık olursa durum yeni yaratığa geçer, ekran eskisini gösterir)
    let _ekranGizli = null;
    function ucurYere(i, cb) {
        const u = $('hps-ust'), c = $('hps-c' + i); if (!u) { cb(); return; }
        const tmp = document.createElementNS(NS, 'circle'); const sv = $('hps-svg'); tmp.setAttribute('cx', 360 + Math.random() * 60); tmp.setAttribute('cy', 515); tmp.setAttribute('r', 2); tmp.setAttribute('opacity', 0); sv.appendChild(tmp);
        ucur(i, tmp, () => { tmp.remove(); cb(); }); void c;
    }
    function okTepki(o, s, i, hapsirdi) {
        const c = Y[_aktifTip];
        const yuzde = Math.round(o.oran * 100);
        if ($('hps-bar-ic')) { $('hps-bar-ic').style.width = yuzde + '%'; $('hps-bar-yazi').textContent = 'Gıdık %' + yuzde; }
        if (!o.yer) { SES.pit(); pop('pıt.', 'hps-h-burun', 90, 20, '#cfd6e0'); horlaYazi(rnd((HORLA[_aktifTip] || HORLA.ejder).al) + '... 💤', 'hps-h-burun', -60, 30, '#cfe3ff', 'al'); anim('hps-balon', 'hps-burun-balon'); anim('hps-nefes', 'hps-nefes'); setTimeout(() => SES.horlaAl(1), 200); return; }
        const st = { gidik: o.oran * 100, gerekli: 100, tip: _aktifTip };
        ruyaAsamaUygula(st); if (o.yer === 'biber') { SES.burun(); anim('hps-burun', 'hps-kipir'); pop('🌶️ KARABİBER!', 'hps-h-burun', -90, 34, '#ffe08a'); return; }
        if (o.yer === 'gizli') {
            const gy = (_ekranGizli || durum().gizli).yer, gb = c.gizliler.find((x) => x.yer === gy) || c.gizliler[0];
            SES.kahkaha(); anim('hps-yuvarlan', 'hps-kahkaha'); if (gy === 'kulak') anim('hps-kulak', 'hps-kulak-cirp');
            pop('KAHKAHA! 🤣', 'hps-h-' + gy, -90, 34, '#ffe08a');
            if (o.gizliYeni) {
                SES.gizli(); const iz = $('hps-gizli-iz'), h = $('hps-h-' + gy);
                if (iz && h) iz.innerHTML = `<text class="hps-parilti" x="${h.getAttribute('cx')}" y="${h.getAttribute('cy')}" text-anchor="middle" font-size="28">✨</text>`;
                dev(`GİZLİ NOKTA! ${gb.emoji}<small>${kacis(ilkAd(s.ad))} buldu: ${gb.ad.toLocaleLowerCase('tr')} çok gıdıklanıyor · artık her <b>${okDeger(o.v)}</b> buraya gider</small>`, 2600);
                if (!hapsirdi) hudCiz(); else { const cip = $('hps-gizli-cip'); if (cip) cip.innerHTML = `${gb.emoji} <b>${okDeger(o.v)}</b> = ${gb.ad.toLocaleLowerCase('tr')}`; }
            }
        } else if (o.yer === 'burun') { SES.burun(); anim('hps-burun', 'hps-kipir'); anim('hps-bas', 'hps-bas-sars'); pop(rnd(['hı... hıı', 'fıss!', 'hıhh?']), 'hps-h-burun', -50, 28, '#ffd0dc'); const b = $('hps-balon'); if (b) { b.style.display = 'none'; setTimeout(() => { if (b.isConnected && !_toren) b.style.display = ''; }, 2500); } }
        else if (o.yer === 'gobek') { SES.kikir(); anim(_aktifTip === 'kurbaga' ? 'hps-gidi' : 'hps-govde', _aktifTip === 'kurbaga' ? 'hps-sisir' : 'hps-kikir'); anim('hps-bas', 'hps-bas-kikir'); anim('hps-yuvarlan', 'hps-titre'); gulumse(1000); pop(rnd(['kıkıkı!', 'hihihi', 'kih kih']), 'hps-h-gobek', -80, 28, '#ffe9a8'); }
        else if (o.yer === 'ayak') { SES.ayak(); anim('hps-ayak', 'hps-ayak-salla'); gulumse(800); pop(rnd(['hiii!', 'ayy', 'kıpır kıpır']), 'hps-h-ayak', -60, 24, '#d8f0ff'); }
        else if (o.yer === 'kuyruk') { SES.kuyruk(); anim('hps-kuyruk', _aktifTip === 'kurbaga' ? 'hps-kipir' : 'hps-kuyruk-salla'); setTimeout(() => anim('hps-kulak', 'hps-kulak-cirp'), 250); pop(c.kuyrukSoz || (_aktifTip === 'ayi' ? 'kulak kıpır!' : _aktifTip === 'kurbaga' ? 'hıhı sırtım!' : 'fış fış'), 'hps-h-kuyruk', -40, 22, '#e8f0d8'); }
        if (o.v === 'X') pop('X! ×1.5', o.yer === 'gizli' ? 'hps-h-' + (_ekranGizli || durum().gizli).yer : 'hps-h-' + o.yer, -110, 22, '#ffe08a');
        if (o.oran >= .5 && o.oran < 1 && Math.random() < .55) { goz(2, true); setTimeout(() => goz(2, false), 800); konus(rnd(['Mmm... kim o?', 'Hıı... rüya mı bu?', 'Beş dakika daha...']), 1500); }
        if (o.oran >= .75 && o.oran < 1) { agiz('ha'); pop('ha...', 'hps-h-burun', -30, 30); }
    }
    function nefesAl() {
        const st = durum(); void st;
        const b = $('hps-balon'); if (b) b.style.display = 'none'; const z = $('hps-zzz'); if (z) z.style.display = 'none';
        pop('ha...', 'hps-h-burun', -40, 34); SES.ha(0); kamYakin(1.55, 2100);
        sonra(() => { pop('haa...', 'hps-h-burun', -70, 44); SES.ha(1); }, 700);
        sonra(() => { pop('HAAAA...', 'hps-h-burun', -100, 58); SES.ha(2); anim('hps-yuvarlan', 'hps-titre-uzun'); const n = $('hps-nefes'); if (n) n.setAttribute('class', 'hps-nefes-al'); const bs = $('hps-bas'); if (bs) bs.classList.add('hps-bas-geri'); agiz('acik'); }, 1400);
    }
    function cocuklarSavrul() {
        document.querySelectorAll('#hps-cocuklar .hps-ci').forEach((e, j) => {
            if (!e.animate || AZ_HAREKET) return; e.style.transformBox = 'fill-box'; e.style.transformOrigin = '50% 100%';
            const d = 16 + (j % 3) * 7, r = 14 + (j % 4) * 4;
            e.animate([{ transform: 'translateX(0) rotate(0)' }, { transform: `translateX(-${d}px) rotate(-${r}deg)`, offset: .22 }, { transform: `translateX(-${d * .4}px) rotate(-${r * .35}deg)`, offset: .6 }, { transform: 'translateX(0) rotate(0)' }], { duration: 1700, delay: (j % 6) * 55, easing: 'ease-out' });
        });
    }
    function sahteGoster() {
        _toren = true; nefesAl();
        sonra(() => {
            SES.gecti(); const n = $('hps-nefes'); if (n) n.setAttribute('class', 'hps-nefes'); const bs = $('hps-bas'); if (bs) bs.classList.remove('hps-bas-geri'); agiz('uyku');
            pop('...hıh.', 'hps-h-burun', -40, 40, '#cfe3ff'); kamGeri(1100);
            sonra(() => { dev('Geçti! 😅<small>Biraz daha gıdıklayın!</small>', 1800); const z = $('hps-zzz'); if (z) z.style.display = ''; _toren = false; hudCiz(); ruyaAsamaUygula(durum(), true); gorevYaz(true); gerginUygula(); }, 700);
        }, 3200);
    }
    function hapsirGoster(h, sahteOnce) {
        _toren = true; { const g = $('hps-gorev'); if (g) g.classList.remove('goster'); const p = panel(); if (p) p.classList.remove('hps-gergin'); } const c = Y[h.tip]; _aktifTip = h.tip;
        const sure = sahteOnce ? 0 : 0; void sure;
        nefesAl();
        sonra(() => {
            const bs = $('hps-bas'); if (bs) { bs.classList.remove('hps-bas-geri'); void bs.getBoundingClientRect(); bs.classList.add('hps-bas-ileri'); }
            const n = $('hps-nefes'); if (n) n.setAttribute('class', '');
            SES.hapsu();
            const r = $('hps-ruya'); if (r) { r.style.transform = 'scale(1.3)'; r.style.opacity = 0; pop('POF!', 'hps-ruya-emoji', 0, 34); }
            dev('HAPŞUUUU!', 1400);
            const w = document.getElementById('km-oyun-sahne') || panel(); w.classList.add('hps-salla'); setTimeout(() => w.classList.remove('hps-salla'), 1100);
            cocuklarSavrul();
            const km = $('hps-kam'); if (km && _kamT && km.animate) { const t0 = _kamT; km.getAnimations().forEach((a) => a.cancel()); km.animate([{ transform: t0 }, { transform: t0.replace(/scale\(([\d.]+)\)/, (m, v) => 'scale(' + (+v * 1.06) + ')') }], { duration: 160, easing: 'ease-out', fill: 'forwards' }); setTimeout(() => kamGeri(1500), 700); }
            const hs = $('hps-hapsu'), bn = $('hps-h-burun'); if (hs && bn) {
                const ox = +bn.getAttribute('cx'), oy = +bn.getAttribute('cy'); let x = '';
                for (let k = 0; k < 28; k++) {
                    const a = Math.PI * (.62 + Math.random() * .76), d = 60 + Math.random() * 300, px = ox + Math.cos(a) * d, py = oy + Math.sin(a) * d * .6, cl = rnd(c.hapsirik.renk), gec = (Math.random() * .25).toFixed(2), og2 = `style="transform-box:view-box;transform-origin:${ox}px ${oy}px;animation-delay:${gec}s"`;
                    if (c.hapsirik.cesit === 'kabarcik') x += `<circle class="hps-bulut" ${og2} cx="${px}" cy="${py}" r="${10 + Math.random() * 22}" fill="${cl}" fill-opacity=".25" stroke="#fff" stroke-width="2.5"/>`;
                    else if (c.hapsirik.cesit === 'yaprak') x += k % 2 ? `<text class="hps-bulut" ${og2} x="${px}" y="${py}" font-size="30">${rnd(['🍂', '🍃', '🍁'])}</text>` : `<circle class="hps-bulut" ${og2} cx="${px}" cy="${py}" r="${14 + Math.random() * 24}" fill="${cl}" opacity=".7"/>`;
                    else { x += `<circle class="hps-bulut" ${og2} cx="${px}" cy="${py}" r="${20 + Math.random() * 34}" fill="${cl}"/>`; if (c.hapsirik.cesit === 'kar' && k % 3 === 0) x += `<text class="hps-bulut" ${og2} x="${px}" y="${py}" font-size="28">❄️</text>`; }
                }
                // 📖 ağır çekim parlayan polen
                for (let k = 0; k < 18; k++) { const a = Math.PI * (.6 + Math.random() * .8), d = 80 + Math.random() * 360, gec = (Math.random() * .4).toFixed(2); x += `<circle class="hps-bulut" style="transform-box:view-box;transform-origin:${ox}px ${oy}px;animation-delay:${gec}s" cx="${ox + Math.cos(a) * d}" cy="${oy + Math.sin(a) * d * .6}" r="${8 + Math.random() * 16}" fill="url(#hps-polen)"/>`; }
                hs.innerHTML = x; hs.classList.add('hps-yavas');
            }
        }, 2400);
        sonra(() => { const bs = $('hps-bas'); if (bs) bs.classList.remove('hps-bas-ileri'); goz(1, true); goz(2, true); agiz('utanc'); const y = $('hps-yanak'); if (y) y.setAttribute('opacity', .8); konus('...ben mi yaptım onu? 😳', 1600); }, 3500);
        // 🎉 v405: HEP BİRLİKTE — bu yaratığa tüy atan herkesin başına taç, hepsi zıplar, adları birlikte yazılır (son atan öne çıkmaz)
        sonra(() => {
            SES.fanfar();
            const kat = h.katkilar && h.katkilar.length ? h.katkilar : [h.g + '|' + h.ad], adlar = [];
            liste().forEach((s, j) => {
                if (kat.indexOf(s.g + '|' + s.ad) < 0) return; adlar.push(ilkAd(s.ad));
                const ce = $('hps-c' + j); if (!ce) return; ce.classList.add('hps-kahraman');
                const g = ce.querySelector('g'); if (g && !g.querySelector('.hps-tac')) g.insertAdjacentHTML('beforeend', '<text class="hps-tac" y="-50" text-anchor="middle" font-size="22">👑</text>');
                const ci = ce.querySelector('.hps-ci'); if (ci) { ci.style.animationDelay = (j % 6) * -.07 + 's'; ci.classList.add('hps-hop'); }
            });
            dev(`HEP BİRLİKTE<br>HAPŞIRTTINIZ! 🎉<small>${adlar.map(kacis).join(' · ')}</small>`);
        }, 4700);
        sonra(() => { SES.cokyasa(); dev('Hep birlikte:<br>ÇOK YAŞA! 🗣️<small>Sınıfça bağırın!</small>'); }, 7300);
        sonra(() => { const n = kitapOkuSay(); dev('📖 Kitaba yazıldı!<small>Sınıfın kitabı · ' + n + ' sayfa</small>', 1400); const b = $('hps-kitap-say'); if (b) b.textContent = n; }, 9300);
        sonra(() => {
            const d = $('hps-dev'); if (d) d.classList.remove('goster'); agiz('gulumse'); konus('Sağ olun! Buyrun, geçin 😊', 1800);
            document.querySelectorAll('#hps-cocuklar .hps-ci.hps-hop').forEach((e) => e.classList.remove('hps-hop'));
        }, 9300);
        // yaratık yolu açıp yürüyerek çıkar (çocuklar YERİNDE kalır: eskiden sağa gidip yeni sahnede birden geri beliriyorlardı)
        sonra(() => { const y = $('hps-yaratik'); if (y) { y.style.transition = 'transform 1.6s cubic-bezier(.5,0,.75,0),opacity 1.2s ease .5s'; y.style.transform = 'translate(520px,-10px) scale(.75)'; y.style.opacity = 0; } const is = $('hps-isik'); if (is) is.setAttribute('opacity', 1); }, 9900);
        sonra(() => { const st = durum(), yeni = Y[st.tip]; dev(`Sıradaki: ${yeni.ikon} ${kacis(yaratikAdi(st))}<small>${kacis(h.adi)} hapşırdı, yol açıldı!</small>`, 1500); }, 10600);
        sonra(() => { _toren = false; hpsSahneKur(null, true); SES.geldi(); }, 12000);
    }
    /* ---------------- 📖 SINIFIN KİTABI (v434, fikir 7) ----------------
       Her gün kitaba bir sayfa: o gün hapşıran yaratıklar + her birini hapşırtan herkesin adı + günün komik anı (sahte hapşırık,
       gizli yeri bulan). 12 saat kuralına girmez (anahtar dag_km_hps_kitap_<konum>), en çok 60 sayfa. 📄 ile yazdırılır / PDF. */
    const kitapA = () => 'dag_km_hps_kitap_' + konum();
    function kitapOku() { let k = null; try { k = JSON.parse(localStorage.getItem(kitapA()) || 'null'); } catch (e) { } if (!k || !Array.isArray(k.sayfalar)) k = { sayfalar: [] }; return k; }
    function kitapYaz(k) { while (k.sayfalar.length > 60) k.sayfalar.shift(); try { localStorage.setItem(kitapA(), JSON.stringify(k)); } catch (e) { } }
    function kitapEkle(h, komik) {
        const k = kitapOku(), t = bugun(); let p = k.sayfalar.find((x) => x.tarih === t);
        if (!p) { p = { tarih: t, yaratiklar: [], komik: [] }; k.sayfalar.push(p); }
        const adlar = []; (h.katkilar || []).forEach((key) => { const j = key.indexOf('|'), ad = key.slice(j + 1); if (adlar.indexOf(ad) < 0) adlar.push(ad); });
        if (!(h.katkilar || []).length && h.ad) adlar.push(h.ad);
        p.yaratiklar.push({ tip: h.tip, ad: h.adi, ikon: (Y[h.tip] || {}).ikon || '🤧', adlar: adlar, z: Date.now() });
        (komik || []).forEach((m) => { if (p.komik.indexOf(m) < 0) p.komik.push(m); });
        kitapYaz(k); return k.sayfalar.length;
    }
    const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    function tarihYaz(t) { const p = String(t).split('-'); return p.length === 3 ? (+p[2]) + ' ' + AYLAR[(+p[1]) - 1] + ' ' + p[0] : t; }
    function sayfaHTML(p, no) {
        const hepsi = []; p.yaratiklar.forEach((y) => y.adlar.forEach((a) => { if (hepsi.indexOf(a) < 0) hepsi.push(a); }));
        return '<div class="hps-sayfa"><div class="hps-sayfa-ust"><span>Sayfa ' + no + '</span><span>' + kacis(tarihYaz(p.tarih)) + '</span></div>'
            + '<h3>' + (p.yaratiklar.length === 1 ? 'Bugün ' + kacis(p.yaratiklar[0].ad) + ' hapşırdı!' : 'Bugün ' + p.yaratiklar.length + ' yaratık hapşırdı!') + '</h3>'
            + '<div class="hps-sayfa-yar">' + p.yaratiklar.map((y) => '<div><i>' + y.ikon + '</i><b>' + kacis(y.ad) + '</b><small>' + y.adlar.map((a) => kacis(ilkAd(a))).join(' · ') + '</small></div>').join('') + '</div>'
            + (p.komik && p.komik.length ? '<p class="hps-sayfa-komik">😄 ' + p.komik.map(kacis).join(' ') + '</p>' : '')
            + '<p class="hps-sayfa-alt">Bu sayfayı yazanlar: ' + hepsi.map((a) => kacis(ilkAd(a))).join(', ') + '</p></div>';
    }
    let _kitapSayfa = 0;
    function kitapAc() {
        const p = panel(); if (!p) return; const k = kitapOku(); kitapKapat();
        _kitapSayfa = Math.max(0, k.sayfalar.length - 1);
        const d = document.createElement('div'); d.className = 'hps-kitap'; d.id = 'hps-kitap'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Sınıfın kitabı');
        p.appendChild(d); kitapCiz();
    }
    function kitapCiz() {
        const d = $('hps-kitap'); if (!d) return; const k = kitapOku(), n = k.sayfalar.length;
        d.innerHTML = '<div class="hps-kitap-ic"><div class="hps-kitap-bas"><b>📖 Sınıfın Hapşırık Kitabı</b><span>' + n + ' sayfa</span><button type="button" id="hps-kitap-kapat" aria-label="Kapat">✕</button></div>'
            + (n ? sayfaHTML(k.sayfalar[_kitapSayfa], _kitapSayfa + 1) : '<div class="hps-sayfa"><h3>Kitap henüz boş</h3><p>İlk hapşırıkta ilk sayfa yazılacak. Yaratığı hep birlikte hapşırtın!</p></div>')
            + '<div class="hps-kitap-alt"><button type="button" id="hps-k-geri"' + (_kitapSayfa > 0 ? '' : ' disabled') + '>‹ Önceki</button><button type="button" id="hps-k-yaz"' + (n ? '' : ' disabled') + '>📄 Yazdır / PDF</button><button type="button" id="hps-k-ileri"' + (_kitapSayfa < n - 1 ? '' : ' disabled') + '>Sonraki ›</button></div></div>';
        $('hps-kitap-kapat').onclick = kitapKapat;
        $('hps-k-geri').onclick = () => { _kitapSayfa = Math.max(0, _kitapSayfa - 1); kitapCiz(); };
        $('hps-k-ileri').onclick = () => { _kitapSayfa = Math.min(n - 1, _kitapSayfa + 1); kitapCiz(); };
        $('hps-k-yaz').onclick = kitapYazdir;
    }
    function kitapKapat() { const d = $('hps-kitap'); if (d) d.remove(); }
    function kitapYazdir() {
        const k = kitapOku(); if (!k.sayfalar.length) return;
        const css = 'body{font-family:Georgia,"Times New Roman",serif;margin:0;color:#2a2018}.kapak,.hps-sayfa{page-break-after:always;min-height:92vh;padding:48px 56px;box-sizing:border-box;background:#fffaf0}.kapak{display:grid;place-content:center;text-align:center}.kapak h1{font-size:44px;margin:0}.kapak p{font-size:20px}.hps-sayfa-ust{display:flex;justify-content:space-between;color:#8a6d4a;font-size:14px;border-bottom:2px solid #e8d5b0;padding-bottom:8px}h3{font-size:30px;margin:26px 0 18px}.hps-sayfa-yar{display:grid;gap:16px}.hps-sayfa-yar div{display:grid;grid-template-columns:70px 1fr;align-items:center;gap:4px 14px;border:2px dashed #e8d5b0;border-radius:16px;padding:12px 16px}.hps-sayfa-yar i{grid-row:span 2;font-size:54px;font-style:normal}.hps-sayfa-yar b{font-size:22px}.hps-sayfa-yar small{font-size:17px;color:#5a4630}.hps-sayfa-komik{font-size:18px;margin-top:22px}.hps-sayfa-alt{margin-top:26px;font-style:italic;color:#8a6d4a}';
        const kn = typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum ? _kmAktifKonum : '';
        const html = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Sınıfın Hapşırık Kitabı</title><style>' + css + '</style></head><body><div class="kapak"><div style="font-size:90px">📖🤧</div><h1>Sınıfın Hapşırık Kitabı</h1><p>DAĞ S.K. Okçuluk' + (kn ? ' · ' + kacis(kn) : '') + '</p><p>' + kacis(tarihYaz(k.sayfalar[0].tarih)) + ' – ' + kacis(tarihYaz(k.sayfalar[k.sayfalar.length - 1].tarih)) + ' · ' + k.sayfalar.length + ' sayfa</p></div>'
            + k.sayfalar.map((p, i) => sayfaHTML(p, i + 1)).join('') + '</body></html>';
        // gizli çerçeveden yazdır (açılır pencere engelinden etkilenmez); tarayıcının Yazdır penceresinde 'PDF olarak kaydet' seçilir
        let fr = document.getElementById('hps-yazdir'); if (fr) fr.remove();
        fr = document.createElement('iframe'); fr.id = 'hps-yazdir'; fr.title = 'Kitap yazdırma'; fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;visibility:hidden';
        document.body.appendChild(fr); const d = fr.contentWindow.document; d.open(); d.write(html); d.close();
        setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) { if (typeof showToast === 'function') showToast('Yazdırma açılamadı.', 'error'); } }, 450);
    }
    function kitapOkuSay() { return kitapOku().sayfalar.length; }
    function nasil() {
        const st = durum(), c = Y[st.tip], b = c.bolge;
        dev(`${c.ikon} Hapşırtın!<small style="text-align:left;display:inline-block;max-width:560px">
          ${kacis(c.ad)} yolu kapatmış, uyuyor. Her ok bir tüy olur:<br>
          🟡 Sarı → ${b.burun} (en çok gıdıklar) · 🔴 Kırmızı → ${b.gobek} · 🔵 Mavi → ${b.ayak} · ⚫⚪ Siyah/beyaz → ${b.kuyruk} · Iska → horlar<br>
          🤫 Gizli bir puan var: o puanı atanın tüyü gizli yere gider!<br>Gıdık dolunca HAPŞUUU — sonra hep birlikte <b>ÇOK YAŞA!</b><br><i>(kapatmak için dokun)</i></small>`);
        const d = $('hps-dev'); if (d) { d.style.pointerEvents = 'auto'; d.onclick = () => { d.classList.remove('goster'); d.style.pointerEvents = ''; d.onclick = null; }; }
    }
    function yeniOyunSor() {
        const f = () => { const st = durum(); yeniYaratik(st, st.no + 1); kaydet(); hpsSahneKur(); if (typeof showToast === 'function') showToast('🔄 Yeni yaratık geldi!', 'success'); };
        if (typeof onayIste === 'function') onayIste('Bu yaratık atlansın, sıradaki gelsin mi?<br><small>Gıdık sıfırlanır (sporcuların serileri silinmez).</small>', f, 'Sıradaki gelsin', 'Vazgeç'); else f();
    }

    /* ---------------- GERİ AL / CHIP ---------------- */
    function hpsAnlik() { return JSON.parse(JSON.stringify(durum())); }
    function hpsGeriYukle(k) { if (!k) return; zamanTemizle(); _toren = false; const y = yolOku(); if (k.yol ? k.yol.top !== y.top : y.top && _st && _st.yol) yolYaz(k.yol || { en: 0, top: 0 }); _st = k; _stKonum = konum(); kaydet(); if ($('hp3') && D3) { D3.atla(); setTimeout(guncelle3, 60); return; } if (panel()) hpsSahneKur(); }
    function hpsSporcuGidik(g, ad) { const st = durum(); return Math.round(st.katki[g + '|' + ad] || 0); }

    /* ---------------- STİL ---------------- */
    function css() {
        if ($('hps-css')) return;
        const st = document.createElement('style'); st.id = 'hps-css';
        st.textContent = `
.km-oyun-panel-hapsirik{padding:0;background:#1b2233}
.hps-hud{position:absolute;right:12px;top:10px;z-index:1;width:min(440px,52%);display:grid;gap:6px;pointer-events:none}
.hps-hud-ust{display:flex;gap:6px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.hps-ad,.hps-cip{background:rgba(16,18,24,.74);color:#f3ede2;border-radius:999px;padding:6px 12px;font-weight:800;font-size:14px;white-space:nowrap}
.hps-btn{pointer-events:auto;background:rgba(16,18,24,.74);border:0;color:#fff;border-radius:999px;width:34px;height:34px;font-size:16px;cursor:pointer}
.hps-kitap-btn{width:auto;min-width:34px;padding:0 10px;display:inline-flex;align-items:center;gap:4px}.hps-kitap-btn b{font-size:13px}
.hps-kitap{position:fixed;inset:0;z-index:9500;display:grid;place-items:center;background:rgba(20,14,8,.72);padding:12px;overflow:auto}
.hps-kitap-ic{width:min(760px,100%);background:#fffaf0;color:#2a2018;border-radius:22px;padding:18px 22px;box-shadow:0 20px 60px rgba(0,0,0,.5);font-family:Georgia,'Times New Roman',serif}
.hps-kitap-bas{display:flex;align-items:center;gap:10px;font-family:Nunito,system-ui,sans-serif}.hps-kitap-bas b{font-size:20px;flex:1}.hps-kitap-bas span{color:#8a6d4a;font-weight:800}.hps-kitap-bas button{border:0;background:#efe2c8;border-radius:50%;width:36px;height:36px;font-size:16px;cursor:pointer}
.hps-kitap .hps-sayfa-ust{display:flex;justify-content:space-between;color:#8a6d4a;font-size:14px;border-bottom:2px solid #e8d5b0;padding:12px 0 6px}
.hps-kitap h3{font-size:clamp(20px,3vw,30px);margin:14px 0 12px}
.hps-kitap .hps-sayfa-yar{display:grid;gap:10px;max-height:46vh;overflow:auto}.hps-kitap .hps-sayfa-yar div{display:grid;grid-template-columns:56px 1fr;align-items:center;gap:2px 12px;border:2px dashed #e8d5b0;border-radius:14px;padding:8px 12px}.hps-kitap .hps-sayfa-yar i{grid-row:span 2;font-size:42px;font-style:normal}.hps-kitap .hps-sayfa-yar b{font-size:19px}.hps-kitap .hps-sayfa-yar small{font-size:15px;color:#5a4630}
.hps-kitap .hps-sayfa-komik{font-size:16px}.hps-kitap .hps-sayfa-alt{font-style:italic;color:#8a6d4a;font-size:14px}
.hps-kitap-alt{display:flex;gap:8px;justify-content:space-between;flex-wrap:wrap;margin-top:10px;font-family:Nunito,system-ui,sans-serif}.hps-kitap-alt button{border:0;border-radius:12px;min-height:44px;padding:0 16px;font-weight:900;font-size:15px;background:#efe2c8;color:#2a2018;cursor:pointer}.hps-kitap-alt button#hps-k-yaz{background:#d97a9a;color:#fff}.hps-kitap-alt button:disabled{opacity:.4;cursor:default}
.hps-bar{position:relative;height:18px;border-radius:999px;background:rgba(16,18,24,.74);overflow:hidden}
.hps-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#d97a9a,#f2b3c8);transition:width .5s}
.hps-bar span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:900;color:#fff;text-shadow:0 1px 2px #000}
.hps-ust{position:absolute;inset:0;pointer-events:none;z-index:2}
/* çocuğa dokununca sıra ona geçer: kabuğun ortak data-km-sporcu dinleyicisi (app.js kmOyunSahneSporcuBul) */
.hps-cocuk{cursor:pointer}
.hps-halka{transition:opacity .3s}.hps-cocuk.hps-aktif .hps-ad-yazi{fill:#ffd23f}
.hps-sira-geldi{transform-box:fill-box;transform-origin:50% 100%;animation:hpsSiraGeldi .7s cubic-bezier(.3,1.6,.5,1)}
@keyframes hpsSiraGeldi{0%{transform:translateY(0) scale(1)}40%{transform:translateY(-16px) scale(1.18)}100%{transform:translateY(0) scale(1)}}.hps-cocuk:hover .hps-ci{filter:brightness(1.15)}
.hps-tuy{position:absolute;pointer-events:none;line-height:0;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}
.hps-pop{position:absolute;font-weight:900;color:#fff;text-shadow:0 3px 0 rgba(0,0,0,.35);white-space:nowrap;transform:translate(-50%,-50%);animation:hpsPop 1.3s ease-out forwards}
@keyframes hpsPop{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}20%{opacity:1;transform:translate(-50%,-50%) scale(1.1)}100%{opacity:0;transform:translate(-50%,-120%) scale(1)}}
.hps-konus{position:absolute;background:#fffaf0;color:#2a2018;border-radius:16px;padding:8px 14px;font-weight:800;font-size:clamp(13px,1.6vw,18px);transform:translate(-50%,-100%) scale(.6);opacity:0;transition:.25s;white-space:nowrap;box-shadow:0 6px 20px rgba(0,0,0,.35)}
.hps-konus.goster{opacity:1;transform:translate(-50%,-100%) scale(1)}
.hps-dev{position:absolute;left:50%;top:45%;transform:translate(-50%,-50%) scale(.4);opacity:0;font-weight:900;font-size:clamp(30px,6.5vw,84px);color:#fff;text-shadow:0 6px 0 rgba(0,0,0,.3);text-align:center;pointer-events:none;transition:.35s cubic-bezier(.3,1.6,.5,1);z-index:3;line-height:1.05;width:92%}
.hps-dev small{display:block;font-size:.3em;font-weight:800;margin-top:8px;color:#ffe9b8;line-height:1.35}
.hps-dev.goster{opacity:1;transform:translate(-50%,-50%) scale(1)}
.hps-kahr-img{width:1.6em;height:1.6em;object-fit:contain;filter:drop-shadow(0 0 18px #ffd860)}
.hps-zzzt{transform-box:fill-box;transform-origin:50% 50%;animation:hpsZzz 4.2s ease-in-out infinite;opacity:0}
@keyframes hpsZzz{0%{opacity:0;transform:translate(0,0) scale(.4) rotate(-14deg)}15%{opacity:1}35%{transform:translate(14px,-18px) scale(.8) rotate(10deg)}60%{opacity:1;transform:translate(4px,-38px) scale(1) rotate(-8deg)}100%{opacity:0;transform:translate(26px,-66px) scale(1.25) rotate(6deg)}}
.hps-nefes{animation:hpsNefes 4.2s cubic-bezier(.45,0,.4,1) infinite}
@keyframes hpsNefes{0%{transform:scale(1,1)}42%{transform:scale(1.025,1.075)}48%{transform:scale(1.022,1.07)}72%{transform:scale(.995,.985)}100%{transform:scale(1,1)}}
.hps-hyazi{position:absolute;font-weight:900;font-family:"Baloo 2",Nunito,sans-serif;color:#e6f1ff;-webkit-text-stroke:5px rgba(20,26,46,.85);paint-order:stroke fill;white-space:nowrap;transform:translate(-50%,-50%);pointer-events:none;animation:hpsHyazi 1.9s ease-out forwards;letter-spacing:.02em}
.hps-hyazi span{display:inline-block;animation:hpsHharf .22s ease-in-out infinite alternate}
.hps-hyazi.ver span,.hps-hyazi.pop span{animation:none}
.hps-hyazi.ver{animation:hpsHver 1.9s ease-out forwards}
.hps-hyazi.pop{animation:hpsHpop .8s cubic-bezier(.3,1.6,.5,1) forwards}
@keyframes hpsHyazi{0%{opacity:0;transform:translate(-50%,-30%) scale(.5)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.15)}70%{opacity:1}100%{opacity:0;transform:translate(-62%,-110%) scale(1.05)}}
@keyframes hpsHver{0%{opacity:0;transform:translate(-50%,-50%) scale(.7)}20%{opacity:1}100%{opacity:0;transform:translate(-60%,-170%) scale(1)}}
@keyframes hpsHpop{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}40%{opacity:1;transform:translate(-50%,-50%) scale(1.3)}100%{opacity:0;transform:translate(-50%,-90%) scale(1)}}
@keyframes hpsHharf{from{transform:translateY(0) rotate(-4deg)}to{transform:translateY(-3px) rotate(4deg)}}
.hps-hdalga{position:absolute;width:var(--b);height:var(--b);margin:calc(var(--b) / -2) 0 0 calc(var(--b) / -2);border:4px solid rgba(230,241,255,.75);border-left-color:transparent;border-bottom-color:transparent;border-radius:50%;transform:rotate(-80deg) scale(.4);opacity:0;pointer-events:none;animation:hpsHdalga 1.4s ease-out forwards}
@keyframes hpsHdalga{0%{opacity:0;transform:translate(0,0) rotate(-80deg) scale(.4)}25%{opacity:1}100%{opacity:0;transform:translate(-28px,-36px) rotate(-80deg) scale(2.2)}}
.hps-hpuf{position:absolute;width:var(--b);height:var(--b);margin:calc(var(--b) / -2) 0 0 calc(var(--b) / -2);border-radius:50%;background:radial-gradient(circle at 40% 40%,#fff,var(--r,#cfe3ff) 60%,transparent 72%);opacity:0;pointer-events:none;animation:hpsHpuf 1.7s ease-out forwards}
@keyframes hpsHpuf{0%{opacity:0;transform:translate(0,0) scale(.3)}20%{opacity:.85}100%{opacity:0;transform:translate(-30px,-60px) scale(1.8)}}
.hps-don{animation:hpsDon 1.4s ease-in-out}
@keyframes hpsDon{0%,100%{transform:rotate(0)}30%{transform:rotate(-2.5deg) translateY(-4px)}60%{transform:rotate(1.5deg)}}
@media (prefers-reduced-motion:reduce){.hps-hyazi span{animation:none}.hps-zzzt{animation-duration:8s}}
.hps-nefes-al{animation:hpsNefesAl 1.6s ease-in forwards}
@keyframes hpsNefesAl{to{transform:scale(1.07,1.16)}}
.hps-kipir{animation:hpsKipir .6s ease}
@keyframes hpsKipir{0%,100%{transform:scale(1)}20%{transform:scale(1.5,.78)}40%{transform:scale(.82,1.22)}60%{transform:scale(1.35,.85)}80%{transform:scale(.95,1.08)}}
.hps-kikir{animation:hpsKikir .95s ease}
@keyframes hpsKikir{0%,100%{transform:scale(1,1)}15%{transform:scale(1.06,.88) translateY(4px)}32%{transform:scale(.95,1.09) translateY(-10px)}50%{transform:scale(1.05,.92)}68%{transform:scale(.97,1.05) translateY(-5px)}84%{transform:scale(1.02,.97)}}
.hps-sisir{animation:hpsSisir .9s ease}
@keyframes hpsSisir{0%,100%{transform:scale(1)}30%{transform:scale(1.6,1.9)}60%{transform:scale(1.3,1.5)}}
.hps-ayak-salla{animation:hpsAyak .7s ease}
@keyframes hpsAyak{0%,100%{transform:rotate(0)}18%{transform:rotate(-28deg)}36%{transform:rotate(10deg)}54%{transform:rotate(-22deg)}72%{transform:rotate(6deg)}88%{transform:rotate(-6deg)}}
.hps-kuyruk-salla{animation:hpsKuyruk 1s ease}
@keyframes hpsKuyruk{0%,100%{transform:rotate(0)}18%{transform:rotate(-20deg)}36%{transform:rotate(16deg)}54%{transform:rotate(-14deg)}72%{transform:rotate(9deg)}88%{transform:rotate(-4deg)}}
.hps-kahkaha{animation:hpsKahkaha 1.3s ease}
@keyframes hpsKahkaha{0%,100%{transform:rotate(0)}15%{transform:rotate(-4deg) translateY(-6px)}30%{transform:rotate(3deg)}45%{transform:rotate(-3deg) translateY(-4px)}60%{transform:rotate(2deg)}80%{transform:rotate(-1deg)}}
.hps-kulak-cirp{animation:hpsKulak .25s ease 4}
@keyframes hpsKulak{50%{transform:rotate(-22deg)}}
.hps-parilti{animation:hpsParilti 1.6s ease-in-out infinite}
@keyframes hpsParilti{0%,100%{opacity:.4}50%{opacity:1}}
.hps-bas-geri{transition:transform 1.6s ease-in;transform:rotate(-12deg)}
.hps-bas-ileri{transition:transform .15s ease-out;transform:rotate(9deg)}
.hps-burun-balon{animation:hpsBalon 4.2s cubic-bezier(.45,0,.4,1) infinite}
@keyframes hpsBalon{0%{transform:scale(.2)}42%{transform:scale(1.15)}48%{transform:scale(1.1)}80%{transform:scale(.3)}100%{transform:scale(.2)}}
.hps-bulut{animation:hpsBulut 1.4s ease-out forwards}
@keyframes hpsBulut{0%{transform:scale(.1);opacity:1}60%{opacity:.95}100%{transform:scale(1);opacity:0}}
.hps-savrul{animation:hpsSavrul 1s ease-out}
@keyframes hpsSavrul{0%{transform:translateX(0)}25%{transform:translateX(-24px)}100%{transform:translateX(0)}}
.hps-salla{animation:hpsSalla .1s linear 10}
@keyframes hpsSalla{0%,100%{transform:translate(0,0)}25%{transform:translate(-10px,5px)}75%{transform:translate(10px,-5px)}}
/* 📖 v415 Masal Kitabı */
.hps-bas-sars{animation:hpsBasSars .8s ease}
@keyframes hpsBasSars{0%,100%{transform:rotate(0)}25%{transform:rotate(-5deg)}55%{transform:rotate(3deg)}80%{transform:rotate(-1.5deg)}}
.hps-bas-kikir{animation:hpsBasKikir .95s ease}
@keyframes hpsBasKikir{0%,100%{transform:rotate(0)}20%{transform:rotate(5deg) translateY(-4px)}40%{transform:rotate(-3deg)}60%{transform:rotate(4deg) translateY(-3px)}80%{transform:rotate(-2deg)}}
.hps-titre{animation:hpsTitre .9s linear}
@keyframes hpsTitre{0%,100%{transform:translateX(0)}12%,37%,62%{transform:translateX(-5px)}25%,50%,75%{transform:translateX(5px)}}
.hps-titre-uzun{animation:hpsTitre .5s linear 2}
[id^="hps-gk"].hps-goz-gul{transform-box:fill-box;transform-origin:50% 50%;animation:hpsGozGul 1s ease}
@keyframes hpsGozGul{0%,100%{transform:scaleY(1)}12%,82%{transform:scaleY(-1.1)}}
#hps-agiz,[id^="hps-gk"],[id^="hps-go"] circle{stroke-opacity:1!important}
.hps-bocek{animation:hpsBocek 4s ease-in-out infinite}
@keyframes hpsBocek{0%,100%{transform:translate(0,0);opacity:.15}50%{transform:translate(22px,-26px);opacity:1}}
.hps-kar{animation:hpsKar 9s linear infinite}
@keyframes hpsKar{from{transform:translate(0,0)}to{transform:translate(-60px,620px)}}
.hps-yavas .hps-bulut{animation-duration:2.6s;animation-timing-function:cubic-bezier(.1,.7,.3,1)}
.hps-hop{transform-box:fill-box;transform-origin:50% 100%;animation:hpsHop .5s cubic-bezier(.3,0,.4,1) infinite}
#hps-svg{animation:hpsBelir .45s ease both}
@keyframes hpsBelir{from{opacity:0}to{opacity:1}}
.hps-tac{animation:hpsTac .5s cubic-bezier(.3,1.6,.5,1) both}
@keyframes hpsTac{from{opacity:0;transform:translateY(-14px) scale(.4)}to{opacity:1;transform:none}}
.hps-gorev{position:absolute;left:12px;top:10px;z-index:2;width:min(430px,40%);display:grid;gap:5px;pointer-events:none;opacity:0;transform:translateY(-8px);transition:opacity .4s,transform .4s}
.hps-gorev.goster{opacity:1;transform:none}
.hps-gorev-at{justify-self:start;font-size:clamp(12px,1.25vw,16px);font-weight:800;color:#fff;background:rgba(16,18,24,.78);border-radius:999px;padding:5px 12px}
.hps-gorev-at b{color:#ffd23f;font-size:1.12em}.hps-gorev-at .sari{color:#ffe08a}
.hps-gorev-is{display:flex;gap:10px;align-items:center;font-size:clamp(14px,1.6vw,21px);font-weight:900;line-height:1.2;color:#1b1430;background:#fff6d8;border:3px solid #ffd23f;border-radius:16px;padding:8px 14px;box-shadow:0 8px 24px rgba(0,0,0,.35)}
.hps-gorev-is i{font-style:normal;font-size:1.7em;line-height:1}
.hps-gorev.gergin .hps-gorev-is{background:#ffe1e1;border-color:#ff4d6d;color:#4a0b18;animation:hps-gorev-nabiz 1s ease-in-out infinite}
.hps-gorev-yeni .hps-gorev-is{animation:hps-gorev-gel .6s cubic-bezier(.3,1.6,.5,1)}
.hps-gorev.gergin.hps-gorev-yeni .hps-gorev-is{animation:hps-gorev-gel .6s cubic-bezier(.3,1.6,.5,1),hps-gorev-nabiz 1s ease-in-out .6s infinite}
@keyframes hps-gorev-gel{0%{transform:scale(.6) rotate(-3deg);opacity:0}100%{transform:none;opacity:1}}
@keyframes hps-gorev-nabiz{0%,100%{transform:scale(1)}50%{transform:scale(1.04)}}
.hps-gergin .hps-bar{box-shadow:0 0 0 3px #ff4d6d,0 0 22px #ff4d6d;animation:hps-bar-nabiz .9s ease-in-out infinite}
.hps-gergin #hps-bar-ic{background:linear-gradient(90deg,#ff9ab0,#ff4d6d)!important}
@keyframes hps-bar-nabiz{0%,100%{box-shadow:0 0 0 3px #ff4d6d,0 0 10px #ff4d6d}50%{box-shadow:0 0 0 3px #ff4d6d,0 0 30px #ff4d6d}}
@media (prefers-reduced-motion:reduce){.hps-gorev.gergin .hps-gorev-is,.hps-gergin .hps-bar{animation:none}}
@media (max-width:760px){.hps-gorev{width:auto;right:12px;top:auto;bottom:54px}}
.hps-ipucu{position:absolute;left:10px;bottom:10px;z-index:6;font-size:12.5px;font-weight:800;color:#fff;background:rgba(20,26,40,.72);border-radius:999px;padding:6px 12px;pointer-events:none}
@keyframes hpsHop{0%,100%{transform:translateY(0) scaleY(1)}12%{transform:translateY(0) scaleY(.9)}50%{transform:translateY(-14px) scaleY(1.04)}88%{transform:translateY(0) scaleY(.94)}}
.hps-kahraman .hps-ci{filter:drop-shadow(0 0 10px #ffd860)}
#hps-ruya-ic.hps-kikir{animation:hpsKikir .7s ease}
@media (max-width:700px){.hps-hud{width:62%}.hps-ad,.hps-cip{font-size:12px;padding:4px 9px}}
@media (prefers-reduced-motion:reduce){.km-oyun-panel-hapsirik *{animation-duration:.01ms!important;animation-iteration-count:1!important}}`;
        document.head.appendChild(st);
    }


    /* ================================================================ v649 3B görünüm: sahne dagsk-km-hapsirik-sahne.js (hpS3), burada üst şerit + kartlar.
       WebGL yoksa, hareket azaltma açıksa, "Sade görünüm" seçildiyse ya da otomatik testte (window.__hp3 yoksa) eski çizim açılır. */
    const SES_V = 1, SOZ_SES = /*SOZ*/{
        "kural": "Kocaman bir yaratık yolun ortasında uyuyor! Attığınız her ok bir tüy olur ve onu gıdıklar. Hep birlikte gıdıklayalım, hapşırsın, bizi havaya uçursun!",
        "don": "Gözünü açtı! Donun! Kimse kıpırdamasın!",
        "biber": "Karabiber geliyor!",
        "uctuk": "Uçuyoruuuz!",
        "cokyasa": "Hep birlikte bağıralım! Çok yaşa!",
        "rekor": "Yeni rekor! En uzağa siz uçtunuz!",
        "gecti": "Geçti! Bizi kandırdı! Biraz daha gıdıklayalım!"
    }/*SOZ_SON*/;
    let _sesEl = null, D3 = null, _kurNo = 0, _olc3 = 0, _yz3 = 0, _oynar = false, _hor3 = 0, _sus3 = false, _bek3 = null;
    function soyle(k) { if (!sesAcik() || !SOZ_SES[k] || !ic('anlatici')) return; try { if (_sesEl) _sesEl.pause(); _sesEl = new Audio('/ses/hapsirik/' + k + '.mp3?v=' + SES_V); const p = _sesEl.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
    function sesKes() { try { if (_sesEl) _sesEl.pause(); } catch (e) { } }
    const webgl3 = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
    function ucMu() { try { if (navigator.webdriver && !window.__hp3) return false; if (localStorage.getItem('dag_hp_2b') === '1' || AZ_HAREKET) return false; } catch (e) { } return !!(window.s3 && window.hpS3 && window.kmKit) && webgl3(); }
    const ikiBSecili = () => { try { return localStorage.getItem('dag_hp_2b') === '1' && !AZ_HAREKET && !!(window.s3 && window.hpS3 && window.kmKit) && webgl3(); } catch (e) { return false; } };
    function kapat3() { _kurNo++; clearInterval(_olc3); clearInterval(_hor3); _oynar = false; if (D3) { const d = D3; D3 = null; try { d.kapat(); } catch (e) { } } }
    const kim3 = (s) => s.g + '|' + s.ad, aktif3 = () => { const s = liste()[typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : 0]; return s || null; };
    function kisiler3() { const l = liste(), say = {}; l.forEach((s) => { const a = ilkAd(s.ad); say[a] = (say[a] || 0) + 1; }); return l.map((s, i) => ({ k: kim3(s), ad: ilkAd(s.ad), src: window.s3.resim(s, i) })); }
    const oran3 = (st) => Math.min(1, st.gidik / (st.gerekli || 1)), bas3 = (t) => String(t).toLocaleLowerCase('tr-TR').replace(/(^|\s)\S/g, (x) => x.toLocaleUpperCase('tr-TR'));
    function yazi3(b, k, sinif, ms) { const e = $('hp3-yazi'); if (!e) return; e.innerHTML = '<b>' + b + '</b>' + (k ? '<span>' + k + '</span>' : ''); e.className = 'hp3-yazi ' + (sinif || ''); void e.offsetWidth; e.classList.add('ac'); clearTimeout(_yz3); if (ms !== 0) _yz3 = setTimeout(() => e.classList.remove('ac'), ms || 1700); }
    function yaziKapa3() { const e = $('hp3-yazi'); clearTimeout(_yz3); if (e) e.classList.remove('ac'); }
    function cubuk3(o) { const b = $('hp3-bar'), y = $('hp3-yuzde'); if (b) b.style.width = Math.round(o * 100) + '%'; if (y) y.textContent = '%' + Math.round(o * 100); const u = $('hp3'); if (u) u.classList.toggle('gergin', o >= .75); }
    function biber3(n, s) { const e = $('hp3-biber'); if (!e) return; e.style.setProperty('--q', Math.min(1, n / s)); e.querySelector('b').textContent = Math.max(0, s - n); }
    function guncelle3() {
        const kok = $('hp3'); if (!kok) return; const st = durum(), c = Y[st.tip], ul = $('hp3-ust'), z = ZOR[zorOku()], s = aktif3(); kok.classList.toggle('oynuyor', _oynar); _aktifTip = _oynar ? _aktifTip : st.tip; if (_oynar && !_sus3) return;
        if (D3 && !_sus3) D3.esitle({ tip: st.tip, oran: oran3(st), kisiler: kisiler3(), aktif: s ? kim3(s) : null });
        const im = [st.tip, st.no, zorOku(), _oynar, st.metre || 0].join(); if (ul._im !== im) { ul._im = im;
            ul.innerHTML = '<button type="button" class="yer" id="hp3-harita"><b>' + c.ikon + ' ' + kacis(yaratikAdi(st)) + '</b><small>' + (st.metre ? 'Bugün ' + st.metre + ' metre uçtunuz' : kacis(bas3(c.yer))) + '</small></button>'
                + '<div class="hp3-say"><span>Gıdık</span><div class="hp3-cubuk"><i id="hp3-bar"></i></div><b id="hp3-yuzde"></b><em>🤧</em></div>'
                + (_oynar ? '<button type="button" class="ana" id="hp3-gec">⏭ Geç</button>' : '<button type="button" id="hp3-zor">' + z.ik + ' ' + z.ad + '</button><button type="button" id="hp3-nasil" aria-label="Nasıl oynanır">❓</button><button type="button" id="hp3-menu" aria-label="Diğer">⋯</button>'); }
        const gz = $('hp3-gizli'), gb = gizliBilgi(st); if (gz) { gz.hidden = !ic('gizli'); const h = st.bulan ? gb.emoji + ' <b>' + st.gizli.deger + '</b> = ' + gb.ad.toLocaleLowerCase('tr') : '🤫 Gizli puan <b>?</b>'; if (gz._h !== h) { gz._h = h; gz.innerHTML = h; } }
        const bb = $('hp3-biber'); if (bb) bb.hidden = !ic('biber'); if (!_oynar) { cubuk3(oran3(st)); biber3(st.biber || 0, biberSinir(liste().length, okSay3())); }
        kmKit.kim($('hp3-kim'), { goster: !!s && !_oynar, tema: 'hapsirik', alt: () => '<i class="hp3-nok"></i>sarı = ' + kacis(c.bolge.burun.toLocaleLowerCase('tr-TR')), secAc: sec3, sonra: () => guncelle3() });
        const g = $('hp3-gorev'); if (g) { const as = gorevAsama(st), i = (st.seri || 0) + (typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : 0), q = GOREV[as][i % GOREV[as].length]; g.hidden = _oynar || !ic('gorev') || liste().length < 2; const h = '<i>' + q[0] + '</i><span>' + kacis(q[1]) + '</span>'; if (g._h !== h) { g._h = h; g.innerHTML = h; } }
    }
    const okSay3 = () => { try { return _kmOyunOkSayisi || 3; } catch (e) { return 3; } };
    function pen3(h) { penKapa3(); const u = $('hp3'); if (!u) return null; const d = document.createElement('div'); d.className = 'hp3-pen'; d.id = 'hp3-pen'; d.innerHTML = '<div>' + h + '<button type="button" class="hp3-tamam" data-kapa="1">Tamam</button></div>'; u.appendChild(d); return d; }
    function penKapa3() { const d = $('hp3-pen'); if (d) d.remove(); }
    function sec3() { const st = durum(), d = pen3(kmKit.secHTML((s) => (st.katki[kim3(s)] || 0) > 0, () => '', 'hapsirik')); if (d) kmKit.secBagla(d, () => { penKapa3(); guncelle3(); }); }
    function nasil3() { soyle('kural'); const st = durum(), c = Y[st.tip], b = c.bolge, t = (x) => kacis(x.toLocaleLowerCase('tr')); pen3('<h2>🤧 Hapşırık!</h2><p class="hp3-koc">📣 “Gıdıklayın, hapşırsın, sizi havaya uçursun!”</p><ol><li><b>Her ok bir tüy:</b> 🟡 sarı → ' + t(b.burun) + ' (en çok gıdık) · 🔴 kırmızı → ' + t(b.gobek) + ' · 🔵 mavi → ' + t(b.ayak) + ' · ⚪ beyaz ve siyah → ' + t(b.kuyruk) + '.</li>' + (ic('gizli') ? '<li><b>🤫 Gizli puan:</b> 5 ile 8 arasında bir puan gizli yeri gıdıklar. Bulunca yaratık kahkaha atar.</li>' : '') + (ic('biber') ? '<li><b>🌶️ Karabiber:</b> Sınıfın sarı okları doldurur. Dolunca burnuna karabiber dökülür.</li>' : '') + (ic('don') ? '<li><b>👁️ Donun:</b> Yaratık ara ara gözünü açar. Üç saniye kimse kıpırdamaz.</li>' : '') + '<li><b>🌬️ Hapşırık:</b> Gıdık dolunca bütün sınıf uçar. Atışlar ne kadar iyiyse o kadar uzağa. Sonra hep birlikte: Çok yaşa!</li></ol>'); }
    function yolculuk3() { const st = durum(), y = yolOku(), g = {}; st.hapsirtanlar.forEach((h) => { g[h.tip] = 1; }); pen3('<h2>🗺️ Uçuş defteri</h2><div class="hp3-olc"><div><b>' + (st.metre || 0) + ' m</b><small>bugün</small></div><div><b>' + y.en + ' m</b><small>en uzun uçuş</small></div><div><b>' + y.top + ' m</b><small>bütün dersler</small></div></div>' + (y.top >= 100 ? '<p>' + kacis(kiyas3(y.top)) + '</p>' : '') + '<div class="hp3-har">' + TIPLER.map((t) => '<div class="' + (t === st.tip ? 'simdi' : g[t] ? 'gecti' : '') + '"><i>' + Y[t].ikon + '</i><b>' + kacis(Y[t].ad) + '</b><small>' + (t === st.tip ? 'şimdi uyuyor' : g[t] ? '✓ bugün hapşırdı' : kacis(bas3(Y[t].yer))) + '</small></div>').join('') + '</div>'); }
    function zor3() { const z = zorOku(); pen3('<h2>Zorluk</h2><div class="hp3-men">' + Object.keys(ZOR).map((k) => '<button type="button" data-zor="' + k + '" class="' + (k === z ? 'on' : '') + '">' + ZOR[k].ik + ' ' + ZOR[k].ad + '<small>' + ZOR[k].kisa + '</small></button>').join('') + '</div><p class="ince">Hemen uygulanır, gıdık oranı korunur.</p>'); }
    function menu3() { pen3('<h2>Hapşırık</h2><div class="hp3-men"><button type="button" id="hp3-m-yol">🗺️ Uçuş defteri</button><button type="button" id="hp3-m-kitap">📖 Sınıfın kitabı<small>' + kitapOkuSay() + ' sayfa</small></button>' + (ic('rastgele') ? '<button type="button" id="hp3-m-kar">🔀 Sıradakini rastgele seç</button>' : '') + '<button type="button" id="hp3-m-yeni">🔄 Bu yaratığı atla</button><button type="button" id="hp3-m-ses">' + (sesAcik() ? '🔊 Ses açık' : '🔇 Ses kapalı') + '</button><button type="button" id="hp3-m-2b">🖼️ Sade görünüm<small>Bilgisayar zorlanıyorsa eski iki boyutlu ekran</small></button></div>'); }
    function alan3() {
        const k = $('hp3'); if (!k) { kapat3(); return; } const r = k.getBoundingClientRect(); if (!r.width) return; const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, sol = 0, alt = 0, ust = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * .6) { if ((q.left + q.right) / 2 > (r.left + r.right) / 2) sag = Math.max(0, r.right - q.left); else { sol = Math.max(0, q.right - r.left); ust = q.top - r.top; } } else alt = Math.max(0, Math.min(r.height * .7, r.bottom - q.top)); }
        k.style.setProperty('--sag', sag + 'px'); k.style.setProperty('--sol', sol + 'px'); k.style.setProperty('--alt', alt + 'px'); const g = $('hp3-gorev'), s = $('hp3-sol'); if (g && s) g.classList.toggle('sigmaz', !!sol && !g.hidden && s.offsetTop + (g.offsetTop || 0) + Math.max(44, g.offsetHeight) > ust - 4); if (D3) D3.kenar(sag || -sol, alt);
    }
    function kur3(sus) {
        const p = panel(); if (!p) return; kapat3(); zamanTemizle(); clearInterval(_horT); _toren = false; css3(); kmKit.css(); const no = _kurNo, st = durum(), c = Y[st.tip]; _aktifTip = st.tip; p.dataset.tip = st.tip;
        p.innerHTML = '<div class="hp3" id="hp3"><div class="hp3-ust" id="hp3-ust"></div><div class="hp3-sol" id="hp3-sol"><div class="hp3-kim" id="hp3-kim"></div><div class="hp3-cip"><div class="hp3-biber" id="hp3-biber" title="Karabiber"><i>🌶️</i><span><b></b> sarı ok<br>karabibere</span></div><div class="hp3-gizli" id="hp3-gizli"></div></div><div class="hp3-gorev" id="hp3-gorev" hidden></div></div><div class="hp3-ust2" id="hp3-ust2"></div><div class="hp3-yazi" id="hp3-yazi" aria-live="polite"></div><div class="hp3-metre" id="hp3-metre" hidden></div><div class="hp3-yuk" id="hp3-yuk"><span>' + c.ikon + '</span>' + kacis(c.ad) + ' uyuyor…</div></div>';
        const k = $('hp3'); p.onclick = tik3; guncelle3(); _olc3 = setInterval(alan3, 600);
        window.s3.hazir().then(() => new Promise((r) => setTimeout(r, 40))).then(() => { if (no !== _kurNo || !k.isConnected) return; D3 = window.hpS3.kur(k, { tip: durum().tip, bilgi: (t) => Y[t], kopunca: () => { if ($('hp3')) kur3(1); }, ses: { sem: () => { ton(420, 900, .3, 'sine', .1); hisirti(.35, 900, 2600, .08, 0, 1); } } }); alan3(); guncelle3(); })
            .catch((e) => { try { console.warn('hapşırık 3B', e); } catch (x) { } if (no === _kurNo) { try { localStorage.setItem('dag_hp_2b', '1'); } catch (x) { } hpsSahneKur(); try { localStorage.removeItem('dag_hp_2b'); } catch (x) { } } }).then(() => { const y = $('hp3-yuk'); if (y && no === _kurNo) y.remove(); });
        _hor3 = setInterval(() => { if (!$('hp3')) return clearInterval(_hor3); if (_oynar || document.hidden || $('hp3-pen') || !k.offsetWidth) return; if (gorevAsama(durum()) === 'gergin') SES.ha(0); else { SES.horlaAl(.8); setTimeout(() => { if (!_oynar && $('hp3')) SES.horlaVer(); }, 1900); } }, 4200);
        try { const an = 'dag_km_kural_hapsirik3'; if (sus !== 1 && localStorage.getItem(an) !== bugun() && (!navigator.webdriver || window.__hp3 === 'kural')) { localStorage.setItem(an, bugun()); nasil3(); } } catch (e) { }
    }
    function tik3(e) {
        const b = e.target.closest ? e.target.closest('button') : null;
        if (!b) { if (e.target.id === 'hp3-pen') { sesKes(); return penKapa3(); } if (D3 && e.target.tagName === 'CANVAS' && !_oynar) { const r = $('hp3').getBoundingClientRect(), k = D3.kimVar(e.clientX - r.left, e.clientY - r.top), j = k ? liste().findIndex((s) => kim3(s) === k) : -1; if (j >= 0) { D3.zipla(k); if (typeof _kmOyunAktifIndex === 'undefined' || j !== _kmOyunAktifIndex) { kmKit.sec(j); guncelle3(); } } } return; }
        if (b.dataset.kapa) { sesKes(); return penKapa3(); } if (b.dataset.zor) { penKapa3(); zorYaz(b.dataset.zor); return guncelle3(); }
        const m = { 'hp3-harita': yolculuk3, 'hp3-m-yol': yolculuk3, 'hp3-zor': zor3, 'hp3-nasil': nasil3, 'hp3-menu': menu3, 'hp3-gec': () => { if (D3) D3.atla(); }, 'hp3-m-kitap': () => { penKapa3(); css(); kitapAc(); }, 'hp3-m-kar': () => { penKapa3(); if (typeof kmOyunRastgeleSec === 'function') kmOyunRastgeleSec(); guncelle3(); }, 'hp3-m-yeni': () => { penKapa3(); yeniOyunSor(); }, 'hp3-m-ses': () => { try { localStorage.setItem('dag_hps_ses', sesAcik() ? '0' : '1'); } catch (x) { } menu3(); }, 'hp3-m-2b': () => { try { localStorage.setItem('dag_hp_2b', '1'); } catch (x) { } hpsSahneKur(); } }[b.id]; if (m) m();
    }
    // metre sayacı: gökyüzünde 0'dan uçulan metreye
    function metre3(n) { const e = $('hp3-metre'); if (!e) return; e.hidden = false; const t0 = performance.now(), no = _kurNo; const f = () => { if (no !== _kurNo || e.hidden) return; const u = Math.min(1, (performance.now() - t0) / 2300), v = Math.round(n * (1 - Math.pow(1 - u, 2.2))); e.innerHTML = '<b>' + v + '</b> metre'; if (u < 1) requestAnimationFrame(f); }; f(); }
    const SOZ3 = { burun: ['Hıı… hıh?', 'Fıss!', 'Hınk!'], gobek: ['Kıkıkı!', 'Hihihi!', 'Kih kih!'], ayak: ['Hiii!', 'Ayy!', 'Uyuyoruz!'], kuyruk: ['Fış fış!', 'Hop!', 'Hıhı!'] };
    function pop3(t, x, y) { const u = $('hp3-ust2'); if (!u) return; u.innerHTML = ''; const d = document.createElement('div'); d.className = 'hp3-pop'; d.textContent = t; d.style.left = x + 'px'; d.style.top = Math.max(80, y) + 'px'; u.appendChild(d); }
    // X: { s, tip0, gz, oran0, biber0, olaylar, hapsirdi, biberO, don }
    function seri3(X, done) {
        const st = durum(), { s, olaylar, hapsirdi: h, biberO } = X, ad = kacis(ilkAd(s.ad)), sahte = olaylar.some((o) => o.sahte), sinir = biberSinir(liste().length, Math.max(1, X.okN)), no = _kurNo; let bn = X.biber0, bitti = false;
        const oklar = olaylar.filter((o) => o.yer !== 'biber').map((o) => ({ v: o.v, halka: o.halka, gizli: o.yer === 'gizli', yer: o.yer === 'gizli' ? X.gz : o.yer, tur: o.yer, oran: o.oran, yeni: o.gizliYeni }));
        _oynar = true; _aktifTip = X.tip0; penKapa3(); { const ul = $('hp3-ust'); if (ul) { const g = ul.querySelector('#hp3-zor'); ul._im = ''; ul.querySelectorAll('#hp3-zor,#hp3-nasil,#hp3-menu').forEach((x) => { if (x !== g) x.remove(); }); if (g) { g.id = 'hp3-gec'; g.className = 'ana'; g.textContent = '⏭ Geç'; } } } $('hp3').classList.add('oynuyor'); kmKit.kim($('hp3-kim'), { goster: false }); { const g = $('hp3-gorev'); if (g) g.hidden = true; } cubuk3(X.oran0);
        const geri = (t, x) => { if (no !== _kurNo) return;
            if (t === 'at') SES.tuy();
            else if (t === 'ok') { cubuk3(x.oran); if (x.halka === 'sari') { bn++; biber3(Math.min(bn, sinir), sinir); } if (x.gizli) { SES.kahkaha(); if (x.yeni) { SES.gizli(); const gb = Y[X.tip0].gizliler.find((q) => q.yer === X.gz) || Y[X.tip0].gizliler[0]; yazi3('GİZLİ YER: ' + gb.ad + '!', ad + ' buldu · artık her ' + okDeger(x.v) + ' puan burayı gıdıklar', 'iyi', 2300); } else pop3('Hahahaha!', x.px.x, x.px.y); } else { SES[x.tur === 'gobek' ? 'kikir' : x.tur](); pop3(rnd(SOZ3[x.tur] || SOZ3.gobek), x.px.x, x.px.y); } }
            else if (t === 'bos') { SES.pit(); }
            else if (t === 'biberGel') { biber3(sinir, sinir); soyle('biber'); yazi3('🌶️ KARABİBER!', 'Bütün sınıfın sarı okları doldurdu', 'iyi', 2200); hisirti(1.2, 5200, 3800, .06, .6, 3); }
            else if (t === 'biber') { SES.burun(); cubuk3(x.oran); biber3(st.biber || 0, sinir); }
            else if (t === 'ha') { $('hp3').classList.add('sinema'); SES.ha(x); yazi3(['ha…', 'haa…', 'HAAAA…'][x], '', 'ha ha' + x, 0); }
            else if (t === 'gecti') { SES.gecti(); soyle('gecti'); $('hp3').classList.remove('sinema'); cubuk3(oran3(st)); yazi3('…hıh. Geçti!', 'Biraz daha gıdıklayın', '', 1700); }
            else if (t === 'don') { soyle('don'); SES.himm(); yazi3('DONUN!', 'Gözünü açtı, kimse kıpırdamasın', 'don', 0); }
            else if (t === 'say') yazi3('DONUN! ' + x, 'Kimse kıpırdamasın', 'don', 0);
            else if (t === 'donbitti') { SES.himm(); yazi3('Uyudu, oh!', 'Kimseyi görmedi', 'iyi', 1200); }
            else if (t === 'hapsu') { SES.hapsu(); yazi3('HAPŞUUUU!', '', 'hapsu', 0); }
            else if (t === 'utandi') yazi3('…ben mi yaptım onu?', '', 'ince', 0);
            else if (t === 'ucus') { yaziKapa3(); soyle('uctuk'); SES.fanfar(); hisirti(2.6, 500, 1500, .07, 0, .6); metre3(h.metre); const e = $('hp3-metre'), l = liste().filter((q) => h.katkilar.indexOf(kim3(q)) >= 0).map((q) => kacis(ilkAd(q.ad))); setTimeout(() => { if (e && !e.hidden && no === _kurNo) yazi3('Hep birlikte hapşırttınız!', l.join(' · '), 'alt', 0); }, 500); }
            else if (t === 'cokyasa') { SES.cokyasa(); soyle(h.rekor ? 'rekor' : 'cokyasa'); yazi3('ÇOK YAŞA!', h.rekor ? '🏆 Yeni rekor: ' + h.metre + ' metre!' : 'Sınıfça bağırın · ' + kacis(kiyas3(h.metre)), 'yasa', 0); }
            else if (t === 'inis') { const e = $('hp3-metre'); if (e) e.hidden = true; cubuk3(oran3(st)); const c = Y[st.tip]; SES.geldi(); yazi3(c.ikon + ' ' + kacis(yaratikAdi(st)), kacis(bas3(c.yer)) + ' · o da uyuyor', '', 2400); $('hp3').classList.remove('sinema'); }
        };
        const P = { oklar, sahte, don: X.don, biber: biberO ? { oran: biberO.oran } : null, son: h ? { yeniTip: st.tip, yeniOran: oran3(st) } : null };
        const son = () => { if (bitti) return; bitti = true; if (no === _kurNo) { _oynar = false; const m = $('hp3-metre'); if (m) m.hidden = true; const k = $('hp3'); if (k) k.classList.remove('sinema', 'oynuyor'); const e = $('hp3-yazi'); if (e && (h || X.don || sahte) && !/ac/.test(e.className)) e.innerHTML = ''; const pn = panel(); if (pn) pn.dataset.tip = st.tip; if ($('hp3-ust')) $('hp3-ust')._im = ''; } try { done(); } catch (e) { } if (no === _kurNo && $('hp3')) guncelle3(); };
        D3.seri(P, geri).catch((e) => { try { console.warn('hapşırık 3B seri', e); } catch (x) { } }).then(son);
    }
    function css3() {
        if ($('hp3-css')) return; const s = document.createElement('style'); s.id = 'hp3-css'; const F = '"Lilita One","Baloo 2",system-ui,sans-serif'; if (!$('ddk-font')) { const l = document.createElement('link'); l.id = 'ddk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Special+Elite&display=swap'; document.head.appendChild(l); }
        s.textContent = `.hp3{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:Nunito,system-ui,sans-serif;--sag:0px;--sol:0px;--alt:0px;--z:rgba(18,26,58,.88)}.hp3 button{font:inherit;cursor:pointer}.hp3 button:focus-visible{outline:3px solid #fff;outline-offset:2px}.hp3 [hidden]{display:none!important}
.hp3-ust{position:absolute;z-index:4;left:12px;right:12px;top:10px;display:flex;gap:8px;align-items:stretch}.hp3-ust>button{min-height:54px;border:0;border-radius:16px;background:var(--z);color:#fff;font-weight:900;font-size:16px;padding:0 14px;white-space:nowrap}.hp3-ust .yer{text-align:left;line-height:1.12}.hp3-ust .yer b{display:block;font:400 clamp(17px,1.6vw,26px)/1.1 ${F}}.hp3-ust .yer small{font-size:13px;color:#cfdcff}.hp3-ust>button.ana{background:#ffd23f;color:#231a00}
.hp3-say{flex:1;min-width:0;background:var(--z);border-radius:16px;padding:6px 14px;display:flex;align-items:center;gap:12px;font-weight:900;font-size:clamp(15px,1.3vw,21px)}.hp3-say b{font:400 clamp(24px,2.4vw,42px)/1 ${F};min-width:2.4em;text-align:right}.hp3-say em{font-style:normal;font-size:clamp(24px,2.3vw,38px);line-height:1}.hp3-cubuk{flex:1;height:clamp(18px,1.9vw,30px);border-radius:99px;background:rgba(255,255,255,.2);overflow:hidden}.hp3-cubuk i{display:block;height:100%;width:0;border-radius:99px;background:#ff8fb0;transition:width .45s}.gergin .hp3-cubuk i{background:#ff4d6a}.gergin .hp3-say em{animation:hp3T .16s infinite alternate}@keyframes hp3T{from{transform:rotate(-9deg)}to{transform:rotate(9deg) scale(1.12)}}
.hp3-sol{position:absolute;z-index:3;left:12px;top:76px;display:flex;flex-direction:column;gap:7px;align-items:flex-start;pointer-events:none}.hp3-sol>*{pointer-events:auto}.hp3-kim{font-size:clamp(5.4px,.58vw,9.2px);width:41em}.hp3-nok{display:inline-block;width:.85em;height:.85em;border-radius:50%;margin-right:.35em;vertical-align:-.06em;border:2px solid #fff;background:#ffd23f}.hp3-cip{display:flex;gap:7px;align-items:center}
.hp3-biber{display:flex;align-items:center;gap:8px;background:var(--z);border-radius:99px;padding:4px 14px 4px 4px;font-weight:800;font-size:13.5px;line-height:1.12;--q:0}.hp3-biber i{font-style:normal;font-size:20px;width:42px;height:42px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#1a2550 58%,transparent 60%),conic-gradient(#ff6a4a calc(var(--q)*360deg),rgba(255,255,255,.22) 0)}.hp3-biber b{font:400 20px/1 ${F};color:#ffd23f}.hp3-gizli{background:var(--z);border-radius:99px;padding:0 14px;min-height:40px;display:flex;align-items:center;gap:6px;font-weight:800;font-size:14px;white-space:nowrap}.hp3-gizli b{font:400 21px/1 ${F};color:#ffd23f}
.hp3-gorev{display:flex;align-items:center;gap:9px;max-width:min(25vw,400px);background:#fffaf0;color:#2a2440;border-radius:16px;padding:7px 13px;font-weight:800;font-size:clamp(13.5px,1.05vw,18px);line-height:1.2}.hp3-gorev i{font-style:normal;font-size:1.6em}.hp3-gorev.sigmaz{visibility:hidden}
.hp3-yazi{position:absolute;z-index:5;left:var(--sol);right:var(--sag);top:15%;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s;padding:0 10px}.hp3-yazi.ac{opacity:1;animation:hp3Y .38s cubic-bezier(.2,1.5,.4,1)}@keyframes hp3Y{0%{transform:scale(.55)}}.hp3-yazi b{display:block;font:400 clamp(30px,4.6vw,88px)/1 ${F};text-shadow:0 .05em 0 #1a2450,0 0 .3em rgba(16,24,70,.85)}.hp3-yazi span{display:inline-block;max-width:min(94%,1100px);margin-top:.4em;font-weight:900;font-size:clamp(15px,1.5vw,27px);line-height:1.25;background:var(--z);border-radius:20px;padding:.25em .9em}.hp3-yazi.iyi b{color:#ffe14a}.hp3-yazi.don b{color:#8ff0ff}.hp3-yazi.ince b{font-size:clamp(24px,2.9vw,52px)}.hp3-yazi.ha{top:3%}.hp3-yazi.ha1 b{font-size:clamp(40px,6.4vw,120px)}.hp3-yazi.ha2 b{font-size:clamp(50px,8.6vw,165px);animation:hp3T .1s infinite alternate}.hp3-yazi.hapsu b{font-size:clamp(54px,10.5vw,210px);color:#ffe14a}.hp3-yazi.alt{top:auto;bottom:calc(var(--alt) + 5%)}.hp3-yazi.yasa{top:12%}.hp3-yazi.yasa b{font-size:clamp(50px,8.6vw,170px);color:#ffe14a}
.hp3-metre{position:absolute;z-index:5;left:var(--sol);right:var(--sag);top:13%;text-align:center;pointer-events:none;font:400 clamp(24px,3vw,56px)/1 ${F};text-shadow:0 .05em 0 #1a2450,0 0 .3em rgba(16,24,70,.85)}.hp3-metre b{font-weight:400;font-size:3em;color:#ffe14a;font-variant-numeric:tabular-nums}.hp3-metre:not([hidden])~*{}.hp3:has(.hp3-metre:not([hidden])) .hp3-yazi.yasa{top:auto;bottom:calc(var(--alt) + 4%)}
.hp3-sol{transition:opacity .3s}.sinema .hp3-sol,.sinema .hp3-ust>*:not(#hp3-gec){opacity:0;pointer-events:none}.hp3-ust>*{transition:opacity .3s}.hp3-ust2{position:absolute;inset:0;z-index:2;pointer-events:none}.hp3-pop{position:absolute;font:400 clamp(22px,2.7vw,48px)/1 ${F};text-shadow:0 .06em 0 #1a2450,0 0 .25em rgba(16,24,70,.8);animation:hp3P 1s ease-out forwards}@keyframes hp3P{0%{opacity:0;transform:translate(-50%,0) scale(.4)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}70%{opacity:1}100%{opacity:0;transform:translate(-50%,-150%)}}
.hp3-yuk{position:absolute;inset:0;z-index:6;display:grid;place-content:center;text-align:center;font-weight:900;font-size:20px;background:#2a5fa8}.hp3-yuk span{font-size:64px}
.hp3-pen{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,18,50,.62);padding:12px calc(var(--sag) + 12px) calc(var(--alt) + 12px) calc(var(--sol) + 12px)}.hp3-pen>div{max-height:100%;overflow:auto;background:#fff8e6;color:#2a2014;border-radius:22px;padding:18px 22px;max-width:800px;width:100%;box-sizing:border-box}.hp3-pen h2{margin:0 0 8px;font:400 30px/1.1 ${F}}.hp3-pen p,.hp3-pen li{font-size:16px;font-weight:700;line-height:1.4;margin:0 0 6px}.hp3-pen ol{padding-left:1.2em;margin:8px 0}.hp3-koc{color:#8a3a00}.hp3-pen .ince{font-size:14px;color:#6b5a40;margin-top:8px}.hp3-tamam{position:sticky;bottom:-18px;display:block;width:100%;min-height:52px;margin-top:12px;border:0;border-radius:14px;background:#ff7a1a;color:#231000;font-weight:900!important;font-size:18px!important}
.hp3-olc{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.hp3-olc div{background:#dff0ff;border-radius:14px;padding:10px;text-align:center}.hp3-olc b{display:block;font:400 clamp(20px,2vw,30px)/1.1 ${F}}.hp3-olc small{font-weight:800;font-size:13px}.hp3-har{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;margin:10px 0}.hp3-har div{border:3px solid transparent;border-radius:14px;background:#ece2c8;padding:8px 6px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:1px}.hp3-har i{font-style:normal;font-size:32px;line-height:1.1}.hp3-har b{font-weight:900;font-size:14.5px}.hp3-har small{font-weight:700;font-size:12.5px}.hp3-har .gecti{background:#c9ecb0}.hp3-har .simdi{border-color:#ff7a1a;background:#ffe2a8}
.hp3-men{display:grid;gap:8px}.hp3-men button{min-height:54px;border:3px solid transparent;border-radius:14px;background:#e9dcbc;color:#2a2014;font-weight:900;font-size:17px;text-align:left;padding:8px 16px}.hp3-men .on{border-color:#ff7a1a;background:#ffe2a8}.hp3-men small{display:block;font-size:13px;font-weight:700}
@media (max-width:860px){.hp3-ust{flex-wrap:wrap;gap:6px;left:8px;right:8px;top:8px}.hp3-ust>button{min-height:44px;font-size:14px;padding:0 11px}.hp3-ust .yer{flex:1;min-width:0;overflow:hidden}.hp3-say{order:9;flex:0 0 100%;box-sizing:border-box;padding:4px 12px}.hp3-say>span{display:none}.hp3-sol{top:112px;left:8px}.hp3-kim{font-size:4.6px;width:auto}.hp3-kim .kk-sonra{display:none}.hp3-biber span{font-size:0}.hp3-biber b{font-size:17px}.hp3-biber{padding-right:10px}.hp3-biber i{width:34px;height:34px;font-size:16px}.hp3-gizli{min-height:34px;font-size:12.5px;padding:0 10px}.hp3-gorev{display:none}.hp3-yazi{top:26%}.hp3-metre{top:18%}.hp3-pen>div{padding:14px}.hp3-tamam{bottom:-14px}.hp3-cip{flex-direction:column;align-items:flex-start;gap:5px}.hp3-yazi.ha2 b{font-size:38px}.hp3-yazi.ha{right:70px}}`;
        document.head.appendChild(s);
    }

    // Sahne kurulurken ekrandaki gizli yeri hatırla (aynı seride hapşırık olursa durum yeni yaratığa geçer)
    const _kur = hpsSahneKur;
    window._hpsKitap = { kitapEkle, kitapOku, kitapAc, sayfaHTML };
    window.hpsSahneKur = function (p, gecis) { _kur(p, gecis); try { _ekranGizli = Object.assign({}, durum().gizli); } catch (e) { } };
    hpsSahneKur = window.hpsSahneKur; // eslint-disable-line no-func-assign
    window.hpsGuncelle = hpsGuncelle;
    window.hpsSeri = hpsSeri;
    window.hpsAnlik = hpsAnlik;
    window.hpsGeriYukle = hpsGeriYukle;
    window.hpsSporcuGidik = hpsSporcuGidik;
    window.hpsYaratiklar = Y;
    // Oyun Ayarları › Hapşırık seviyesi değişince sahnedeki yaratığın gereken gıdığı yeniden hesaplanır (dolu oran korunur).
    window.hpsAyarUygula = function () {
        if (_toren) return; const st = durum(), yeni = gerekliHesapla(st.no); if (!yeni || yeni === st.gerekli) return;
        const oran = Math.min(.98, st.gidik / (st.gerekli || 1)); st.gerekli = yeni; st.gidik = Math.round(oran * yeni); kaydet();
        if (panel() && ($('hps-svg') || $('hp3'))) hpsGuncelle();
    };
    window._hpIc = { ZOR, zorOku, zorYaz, dalma, biberSinir, donAra, donMu, metreHesap, yolOku, yolYaz, kiyas3, gerekliHesapla, durum, D: () => D3, oynar: () => _oynar };
})();
