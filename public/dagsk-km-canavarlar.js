/* ================================================================================================
   🐉 CANAVAR 3B (v611, 2026-12-22) — kullanıcı: "Canavar oyununu yeniden tasarla". 3 hareketli taslaktan "üçü de, bölüm bölüm" + "sade
   olsun" + "yenisi yerine geçsin" seçildi. Eski 2B Ortak Canavar (tema 'canavar') listeden gizlendi; Düello Arena onun çizimlerini
   kullandığı ve sporcu kartındaki koleksiyon ondan okunduğu için kodu durur.
   Hikâye: devler kötü bir büyünün etkisinde, üstlerinde mor kristaller var. Sınıf kristalleri kırar, dev kurtulur ve dost olur.
   Kurallar (sade): puan kadar büyü azalır · 10 ve X bir kristali hemen kırar · her birkaç seride dev saldırır, HERKES birlikte eğilir ya da
   zıplar (ceza yok) · HEP BİRLİKTE: son kristal, bütün sınıf eşit sayıda atınca kırılır ("Beklemeden bitir" düğmesi var).
   Bölümler: Ponpon (Büyülü Bahçe) → Neon Dino (şehir) → Kaya Devi (lav kalesi) → yeni renklerle baştan.
   Çizim: three r128. Duran parçalar malzemeye göre tek ağda birleşir (birlestir). Dışarı: cnSahneKur/cnGuncelle/cnSeri/cnAnlik/cnGeriYukle/cnSporcu
   ================================================================================================ */
(function () {
    'use strict';
    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const panel = () => el('km-oyun-panel-canavarlar');
    const sahne = () => (panel() ? panel().querySelector('.cn-sahne') : null);
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    const kopya = (x) => JSON.parse(JSON.stringify(x));
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const DEV = [{ id: 'ponpon', ad: 'Ponpon', yer: 'Büyülü Bahçe', ikon: '🧸' }, { id: 'dino', ad: 'Neon Dino', yer: 'Neon Şehir', ikon: '🦖' }, { id: 'kaya', ad: 'Kaya Devi', yer: 'Lav Kalesi', ikon: '🌋' }];
    const KRISTAL = 9, A_GUN = () => 'dag_km_canavarlar_' + konum(), A_HIZ = 'dag_km_cn_hiz';
    const okSay = () => Math.max(1, (typeof _kmOyunOkSayisi !== 'undefined' && +_kmOyunOkSayisi) || 3);
    const norm = (v) => { v = String(v == null ? '' : v).trim().toUpperCase(); if (v === 'X') return 'X'; const n = Math.round(+v); return v === 'M' || !(n > 0) ? 'M' : String(Math.min(10, n)); };
    const puanOf = (v) => (v === 'X' ? 10 : v === 'M' ? 0 : +v || 0);
    const seriAyar = () => { try { return +kmOyunAyar().canavarSeri || 2; } catch (e) { return 2; } }; // Oyun ayarları › kişi başı yaklaşık kaç seri
    const ortalama = (k) => { try { const i = k.indexOf('|'); return kmCanavarSporcuOrtalama(k.slice(0, i), k.slice(i + 1)) || 6; } catch (e) { return 6; } };
    const maksHesap = (kim, no) => Math.max(40, Math.round(kim.reduce((t, k) => t + Math.max(3, ortalama(k)), 0) * okSay() * seriAyar() * 0.92 * (1 + 0.1 * Math.floor(no / 3))));
    function yeniDev(st, no, kim) { st.no = no; st.max = st.can = maksHesap(kim, no); st.kr = KRISTAL; st.atan = {}; st.kisi = kim.length; st.ayar = seriAyar(); st.bitti = false; st.seri = 0; return st; }
    const yeniOyun = (kim) => yeniDev({ tarih: bugun(), hasar: {}, dost: 0 }, 0, kim);
    function gun() {
        const kim = atabilenler().map(kimlik); let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.atan) { st = yeniOyun(kim); if (kim.length) yaz(A_GUN(), st); return st; }
        if (kim.length && !st.bitti && (st.kisi !== kim.length || st.ayar !== seriAyar())) { // gelen/giden olunca ya da ayar değişince güç aynı oranda uyarlanır
            const yok = kim.filter((k) => !st.atan[k]), var1 = kim.filter((k) => st.atan[k]); if (st.kisi && st.kisi < kim.length && var1.length) { const mn = Math.min.apply(null, var1.map((k) => st.atan[k])); if (mn > 1) yok.forEach((k) => { st.atan[k] = mn - 1; }); }
            const y = maksHesap(kim, st.no), o = st.can / st.max; st.max = y; st.can = Math.ceil(y * o); st.kisi = kim.length; st.ayar = seriAyar(); yaz(A_GUN(), st);
        }
        return st;
    }
    const bekleyen = (st, kim) => { const mx = Math.max.apply(null, [1].concat(kim.map((k) => st.atan[k] || 0))); return kim.filter((k) => (st.atan[k] || 0) < mx); };
    const saldiriSay = (n) => Math.max(3, Math.ceil(n / 2));
    function seriUygula(st, key, oklar, kim) {
        if (st.bitti) yeniDev(st, st.no + 1, kim);
        const ev = oklar.map((v) => { const p = puanOf(v), o = st.kr; st.can = Math.max(0, st.can - p); st.kr = Math.max(1, Math.min(st.kr - (p >= 10 ? 1 : 0), Math.ceil(st.can / st.max * KRISTAL))); return { v, p, can: st.can, kr: st.kr, kirilan: o - st.kr }; });
        st.atan[key] = (st.atan[key] || 0) + 1; st.seri++; st.hasar[key] = (st.hasar[key] || 0) + ev.reduce((t, e) => t + e.p, 0);
        const k2 = kim.indexOf(key) === -1 ? kim.concat([key]) : kim; const kurtuldu = st.can <= 0 && !bekleyen(st, k2).length; if (kurtuldu) kurtar(st);
        return { ev, kurtuldu, saldiri: !kurtuldu && st.seri % saldiriSay(k2.length) === 0 };
    }
    function kurtar(st) { st.can = 0; st.kr = 0; st.bitti = true; st.dost = (st.dost || 0) + 1; }

    /* ================================================================ ses */
    let AC = null;
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function gurultu(sure, f0, f1, hacim, tip) {
        const c = ac(); if (!c) return; const n = Math.floor(c.sampleRate * sure), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = b; f.type = tip || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + sure);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hacim, t + Math.min(0.06, sure / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + sure + 0.05);
    }
    function nota(fr, sure, tip, gec, hac, fr2) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (gec || 0); o.type = tip || 'triangle'; o.frequency.setValueAtTime(fr, t); if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hac || 0.2, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.05); }
    const SES = {
        ok: () => gurultu(0.3, 2600, 700, 0.18, 'bandpass'), vur: (p) => { gurultu(0.2, 700 + p * 60, 120, 0.4); nota(120, 0.2, 'sine', 0, 0.35, 60); }, iska: () => nota(500, 0.35, 'sine', 0, 0.12, 180),
        kristal: () => { [1568, 2093, 2637, 3136].forEach((f, i) => nota(f + Math.random() * 60, 0.5 - i * 0.07, 'triangle', i * 0.045, 0.1)); gurultu(0.3, 6000, 2500, 0.14, 'highpass'); },
        kukre: (t) => { const f = [150, 95, 62][t]; nota(f * 1.5, 1.3, 'sawtooth', 0, 0.22, f * 0.7); nota(f * 1.53, 1.3, 'square', 0.03, 0.08, f * 0.66); gurultu(1.4, 900, 120, 0.5); }, ruzgar: () => gurultu(1, 400, 2000, 0.4, 'bandpass'),
        dost: () => [523, 659, 784, 1047, 1319].forEach((f, i) => nota(f, 0.5, 'triangle', i * 0.12, 0.2)), komut: () => { nota(440, 0.14, 'square', 0, 0.1); nota(660, 0.2, 'square', 0.15, 0.1); }
    };

    /* ================================================================ 3B dünya */
    const HIZ = [[1, 'Normal'], [1.7, 'Hızlı'], [3, 'Turbo']];
    const hizOku = () => { try { const v = +localStorage.getItem(A_HIZ); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return 1; };
    function webglVar() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } }
    const threeHazir = () => (typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'));
    // mekân: sis, gök, ışıklar, sınıfın durduğu yer [y, z], kamera [y, z, bakış y], devin boyu
    const MEKAN = [
        { sis: ['#6a4a9a', .0095], gok: ['#241454', '#6a3a9a', '#ff8fb0', '#ffe0b0'], hemi: ['#ffd0f0', '#4a5a7a', 1.5], gun: ['#ffe0c0', 2.4, [-30, 50, 30]], on: ['#ff9ad8', .95, [40, 20, -20]], sinif: [2.2, 23], kam: [9.5, 50, 11.6], boy: 1.36, renk: '#b06bff' },
        { sis: ['#0a1430', .008], gok: ['#03040e', '#0a1236', '#2a1f66', '#c03a8a'], hemi: ['#5a7aff', '#20102a', 1.05], gun: ['#ff5ab0', 2.3, [-40, 30, -30]], on: ['#7ad8ff', 1.5, [30, 40, 50]], sinif: [3.9, 26.4], kam: [10, 49, 12], boy: 1.4, renk: '#38d0ff' },
        { sis: ['#1a1026', .0095], gok: ['#07060f', '#241232', '#7a2a2a', '#ff8a3a'], hemi: ['#8a7aba', '#3a2018', 1.7], gun: ['#ffa060', 2.8, [-30, 40, -30]], on: ['#c4ccff', 2, [20, 30, 60]], sinif: [4.6, 27.4], kam: [11.5, 49, 11.6], boy: 1.4, renk: '#ff7a2a' }
    ];
    function dunyaKur(kap) {
        const T = THREE, R = Math.random, V = (x, y, z) => new T.Vector3(x, y, z);
        const rn = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFSoftShadowMap; rn.toneMapping = T.ACESFilmicToneMapping; rn.toneMappingExposure = 1.25; rn.outputEncoding = T.sRGBEncoding; rn.domElement.className = 'cn-tuval'; kap.insertBefore(rn.domElement, kap.firstChild);
        const cam = new T.PerspectiveCamera(42, 1, .5, 500), KUR = new T.SphereGeometry(1, 26, 18), KUC = new T.SphereGeometry(1, 14, 10), OKT = new T.OctahedronGeometry(1, 0), KON = (n) => new T.ConeGeometry(1, 1, n), SIL = new T.CylinderGeometry(1, 1, 1, 14), KUTU = new T.BoxGeometry(1, 1, 1);
        const tuv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
        const isik = (r) => tuv(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.22, r); d.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
        const IS = { t: isik('#ff8a2a'), m: isik('#a04bff'), c: isik('#2ad0ff'), b: isik('#ffe9a0') }, resimler = {}, yukleyici = new T.TextureLoader();
        let S = null, W = null, mlz = {}; // W: o anki mekân
        const renk = (r) => new T.Color(r).convertSRGBToLinear();
        function mat(r, o) { const a = r + JSON.stringify(o || 0); if (mlz[a]) return mlz[a]; const q = Object.assign({ roughness: .75, metalness: 0 }, o || {}); if (q.emissive) q.emissive = renk(q.emissive); return (mlz[a] = new T.MeshStandardMaterial(Object.assign(q, { color: renk(r) }))); }
        function duz(r, o) { const a = 'd' + r + JSON.stringify(o || 0); return mlz[a] || (mlz[a] = new T.MeshBasicMaterial(Object.assign({}, o || {}, { color: renk(r) }))); }
        const grp = (p, x, y, z) => { const g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); p.add(g); return g; };
        const mesh = (g, m, p, x, y, z, sx, sy, sz) => { const k = new T.Mesh(g, m); k.position.set(x || 0, y || 0, z || 0); if (sx) k.scale.set(sx, sy || sx, sz || sx); k.castShadow = k.receiveShadow = true; p.add(k); return k; };
        const par = (tx, s, o) => { const p = new T.Sprite(new T.SpriteMaterial({ map: tx, blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: o == null ? 1 : o })); p.scale.set(s, s, 1); return p; };
        const kaya = (d) => { const g = new T.IcosahedronGeometry(1, d), a = g.attributes.position, h = {}; for (let i = 0; i < a.count; i++) { const k = [a.getX(i), a.getY(i), a.getZ(i)].map((q) => q.toFixed(2)).join(); h[k] = h[k] || (.82 + R() * .34); a.setXYZ(i, a.getX(i) * h[k], a.getY(i) * h[k], a.getZ(i) * h[k]); } g.computeVertexNormals(); return g; };
        // duran parçaları malzemeye göre tek ağda topla (çizim sayısı düşsün). derin: alt gruplar dahil
        function birlestir(g, derin) {
            g.updateMatrixWorld(true); const ters = new T.Matrix4().copy(g.matrixWorld).invert(), l = [], bak = (o) => { if (o.isMesh && !o.isInstancedMesh && !o.userData.oz) l.push(o); }; if (derin) g.traverse(bak); else g.children.forEach(bak); const gr = {};
            l.forEach((o) => { const a = o.material.uuid + (o.castShadow ? 1 : 0); (gr[a] = gr[a] || []).push(o); });
            Object.keys(gr).forEach((a) => {
                const q = gr[a]; if (q.length < 2) return; const ps = [], ns = [], us = []; q.forEach((o) => { const x = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(); x.applyMatrix4(new T.Matrix4().multiplyMatrices(ters, o.matrixWorld)); ps.push(x.attributes.position.array); ns.push(x.attributes.normal.array); us.push(x.attributes.uv ? x.attributes.uv.array : new Float32Array(x.attributes.position.count * 2)); x.dispose(); });
                const top = (d) => { const s = new Float32Array(d.reduce((t, x) => t + x.length, 0)); let i = 0; d.forEach((x) => { s.set(x, i); i += x.length; }); return s; }, b = new T.BufferGeometry(); b.setAttribute('position', new T.BufferAttribute(top(ps), 3)); b.setAttribute('normal', new T.BufferAttribute(top(ns), 3)); b.setAttribute('uv', new T.BufferAttribute(top(us), 2));
                const m = new T.Mesh(b, q[0].material); m.castShadow = q[0].castShadow; m.receiveShadow = true; q.forEach((o) => o.parent.remove(o)); g.add(m);
            });
        }
        /* ---------- mekânlar */
        function yerKur(d, i) {
            const g = new T.PlaneGeometry(400, 300, 60, 46); g.rotateX(-Math.PI / 2); if (i !== 1) { const a = g.attributes.position; for (let k = 0; k < a.count; k++) { const x = a.getX(k), z = a.getZ(k); a.setY(k, Math.sin(x * .12) * Math.cos(z * .1) * .7 + Math.max(0, Math.abs(x) - 34) * .28 + R() * .3); } g.computeVertexNormals(); }
            const m = mesh(g, mat(['#5a9a6a', '#14161f', '#2a1c20'][i], i === 1 ? { roughness: .35, metalness: .4 } : { flatShading: true, roughness: .95 }), d); m.castShadow = false; m.userData.oz = 1;
        }
        const dag = (d, r, n, z, h) => { for (let i = 0; i < n; i++) { const b = 14 + R() * 16, y = h * (.6 + R() * .7), k = mesh(KON(6), mat(r, { flatShading: true }), d, (i - n / 2) * 20 + R() * 8, h * .25, z - R() * 16, b, y, b); k.rotation.y = R() * 3; k.castShadow = false; } };
        const KURUCU = [
            function (d) {
                dag(d, '#7a5aa8', 12, -100, 46); dag(d, '#9a78c0', 9, -75, 26); const cap = new T.SphereGeometry(1, 16, 8, 0, 7, 0, 1.6);
                for (let i = 0; i < 34; i++) { const x = (R() < .5 ? -1 : 1) * (15 + R() * 34), z = -46 + R() * 62, b = 1 + R() * 1.3; if (R() < .55) { mesh(SIL, mat('#7a5238'), d, x, 1.5 * b, z, .4 * b, 3 * b, .4 * b); [0, 1, 2].forEach((q) => mesh(KUC, mat(['#ff8fc0', '#ffb0d0', '#e86aa8'][q]), d, x + (q - 1) * 1.2 * b, (3.6 + q % 2) * b, z, 1.6 * b)); } else { mesh(SIL, mat('#fff0dc'), d, x, b, z, .42 * b, 2 * b, .42 * b); mesh(cap, mat(['#ff5a6a', '#5ac8ff', '#ffb03a'][i % 3]), d, x, 2 * b, z, 1.7 * b, 1.1 * b, 1.7 * b); } }
                const c = new T.IcosahedronGeometry(.18, 0); for (let i = 0; i < 180; i++) mesh(c, mat(['#ffffff', '#ffe27a', '#ff9ac8'][i % 3]), d, (R() - .5) * 70, .75, -20 + R() * 46).castShadow = false;
                ['#ff6a6a', '#ffb04a', '#fff06a', '#7ae88a', '#6ab8ff', '#b88aff'].forEach((r, i) => { const k = mesh(new T.TorusGeometry(58 - i * 1.6, .85, 6, 50, Math.PI), duz(r, { transparent: true, opacity: .3, fog: false }), d, 14, -6, -90); k.castShadow = false; });
            },
            function (d) {
                const px = ['#5ad0ff', '#ff7ac8', '#ffd27a', '#9a8aff'].map((c) => tuv(128, 256, (g) => { g.fillStyle = '#0c1022'; g.fillRect(0, 0, 128, 256); for (let y = 8; y < 250; y += 16) for (let x = 8; x < 120; x += 16) { g.fillStyle = R() < .5 ? c : R() < .4 ? '#ffe3a0' : '#161c38'; g.fillRect(x, y, 9, 10); } })).map((t) => new T.MeshStandardMaterial({ color: renk('#8a94c8'), emissive: new T.Color('#fff'), emissiveMap: t, emissiveIntensity: .95, map: t, roughness: .5 }));
                for (let i = 0; i < 90; i++) { const sr = i < 26, x = sr ? ((i % 2 ? 1 : -1) * (15 + R() * 22)) : (R() - .5) * 190, z = sr ? -26 + R() * 44 : -46 - R() * 70, h = sr ? 7 + R() * 13 : 16 + R() * 34, w = 4.5 + R() * 4; mesh(KUTU, px[i % 4], d, x, h / 2, z, w, h, w).castShadow = sr; }
                [[-19, 'OK', '#ff4ab0'], [19, 'DAĞ', '#3ae0ff']].forEach((q) => { const t = tuv(256, 128, (g) => { g.font = '900 92px system-ui'; g.textAlign = 'center'; g.shadowColor = q[2]; g.shadowBlur = 22; g.fillStyle = '#fff'; g.fillText(q[1], 128, 96); g.fillText(q[1], 128, 96); }), k = mesh(new T.PlaneGeometry(9, 4.5), new T.MeshBasicMaterial({ map: t, transparent: true, depthTest: false }), d, q[0], 15, 6); k.castShadow = false; k.userData.oz = 1; k.renderOrder = 1; k.rotation.y = q[0] < 0 ? .4 : -.4; });
                for (let i = 0; i < 14; i++) { const k = mesh(new T.PlaneGeometry(.35, 4), duz('#ffe08a'), d, 0, .06, -34 + i * 6); k.rotation.x = -Math.PI / 2; k.castShadow = false; }
                mesh(KUTU, mat('#3a405e'), d, 0, 1.4, 28, 70, 5, 8); mesh(KUTU, mat('#596086'), d, 0, 4.3, 24.2, 70, .9, .6);
                for (let i = 0; i < 2; i++) { const g = grp(S, i ? 22 : -22, 1, -14), k = mesh(new T.ConeGeometry(5, 70, 20, 1, true), duz('#aad8ff', { transparent: true, opacity: .09, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }), g, 0, 35, 0); k.castShadow = false; k.rotation.x = Math.PI; W.isildak.push([g, i ? 1 : -1]); }
            },
            function (d) {
                dag(d, '#2a1a2a', 12, -95, 60); const kg = [kaya(0), kaya(0)]; for (let i = 0; i < 26; i++) mesh(kg[i % 2], mat('#3a2a30', { flatShading: true }), d, (R() < .5 ? -1 : 1) * (16 + R() * 34), 0, -40 + R() * 50, 1 + R() * 2.4);
                for (let i = 0; i < 14; i++) { const k = mesh(new T.PlaneGeometry(.5 + R() * .6, 8 + R() * 12), duz('#ff5a14'), d, (R() - .5) * 60, .55, -34 + R() * 26); k.rotation.set(-Math.PI / 2, 0, R() * 3); k.castShadow = false; }
                for (let i = -11; i <= 11; i++) { for (let j = 0; j < 4; j++) mesh(KUTU, mat(['#6a6076', '#5c5368', '#766b80'][(i * 7 + j * 3 + 99) % 3], { flatShading: true }), d, i * 3.1 + (j % 2) * 1.4, -2 + j * 1.27, 27, 3.05, 1.25, 3); mesh(KUTU, mat('#6a6076', { flatShading: true }), d, i * 3.1, 3.9, 26, 1.7, 1.5, 1); }
                [-16.5, 16.5].forEach((x) => { mesh(SIL, mat('#6a6076', { flatShading: true }), d, x, 2, 27, 3.2, 13, 3.2); mesh(KON(8), mat('#9a2f2a', { flatShading: true }), d, x, 11, 27, 4, 5, 4); const l = new T.PointLight(renk('#ff8a3a'), 4, 30); l.position.set(x * .8, 6, 24); S.add(l); const f = par(IS.t, 4); f.position.set(x * .8, 6.4, 24.5); S.add(f); W.mesale.push([f, l]); });
            }
        ];
        /* ---------- devler: ortak iskelet + üç gövde; tur → renk */
        const mutluGoz = (p, x, y, z, r, s) => { const k = mesh(new T.TorusGeometry(s, s * .22, 6, 16, Math.PI), duz(r), p, x, y, z); k.userData.oz = 1; k.castShadow = false; k.visible = false; W.mutlu.push(k); };
        const gulus = (p, y, z, r, s) => { const k = mesh(new T.TorusGeometry(s, s * .16, 6, 18, Math.PI), duz(r), p, 0, y, z); k.rotation.z = Math.PI; k.userData.oz = 1; k.castShadow = false; k.visible = false; W.mutlu.push(k); };
        const goz = (k) => { k.userData.oz = 1; W.goz.push([k, k.scale.y]); return k; }, kizgin = (k) => { k.userData.oz = 1; W.kizgin.push(k); return k; };
        const GOVDE = [
            function (I, tur) {
                const P = [['#5a4a8a', '#9a7ae0', '#f0d8ff'], ['#1f6a7a', '#4fd0c8', '#dcfff6'], ['#8a4a1a', '#ffab4a', '#fff0d0']][tur % 3], A = P[0], B = P[1], K = P[2], ku = new T.ConeGeometry(.2, 1.25, 4, 1, true); ku.translate(0, .45, 0);
                const tuy = (p, x, y, z, rx, ry, rz, n, b) => { const g = grp(p, x, y, z); mesh(KUR, mat(A), g, 0, 0, 0, rx, ry, rz); b = b || 1; const m = new T.InstancedMesh(ku, mat('#ffffff', { roughness: 1, side: T.DoubleSide }), n), o = new T.Object3D(), r = new T.Color(), yk = V(0, 1, 0); for (let i = 0; i < n; i++) { const u = Math.acos(1 - 2 * (i + .5) / n), v = i * 2.39996, q = V(Math.sin(u) * Math.cos(v), Math.cos(u), Math.sin(u) * Math.sin(v)); o.position.set(q.x * rx * .98, q.y * ry * .98, q.z * rz * .98); const e = V(q.x / rx, q.y / ry - .12, q.z / rz).normalize(); e.x += (R() - .5) * .5; e.y += (R() - .5) * .5 - .25; o.quaternion.setFromUnitVectors(yk, e.normalize()); o.scale.setScalar((.8 + R() * .6) * b); o.updateMatrix(); m.setMatrixAt(i, o.matrix); r.copy(renk(A)).lerp(renk(B), R()); m.setColorAt(i, r); } m.receiveShadow = true; g.add(m); };
                tuy(I.gv, 0, 1.5, 0, 6.6, 7, 5.4, 1900); mesh(KUR, mat(K), I.gv, 0, .6, 1.9, 4.3, 4.9, 4.3); tuy(I.bas, 0, .8, -.4, 4.6, 3.9, 3.9, 1100); mesh(KUR, mat(K), I.bas, 0, -.2, 2.6, 2.7, 1.7, 1.4); mesh(KUR, mat('#ff6a9a', { roughness: .3 }), I.bas, 0, .7, 4.05, .7, .48, .4);
                mesh(KUR, mat('#4a1f4a'), I.cene, 0, -.1, 2.9, 1.3, .55, .6); mesh(KUR, mat('#ff7a9a'), I.cene, 0, -.35, 3.15, .85, .3, .5); [-.6, .6].forEach((x) => { mesh(KON(8), mat('#ffffff'), I.cene, x, .25, 3.45, .24, .6, .24).rotation.x = Math.PI; });
                [-1.75, 1.75].forEach((x) => { const g = grp(I.bas, x, 1.9, 2.9); goz(mesh(KUR, mat('#ffffff', { roughness: .15 }), g, 0, 0, 0, 1.25, 1.35, .8)); goz(mesh(KUR, mat('#b03aff', { emissive: '#8a1aff', emissiveIntensity: 1.1, roughness: .2 }), g, -x * .1, -.05, .62, .68, .74, .3)); goz(mesh(KUR, mat('#120420'), g, -x * .1, -.05, .85, .36, .42, .16)); goz(mesh(KUC, duz('#ffffff'), g, .12, .25, 1, .16)); const k = kizgin(mesh(KUTU, mat('#3a2a68'), g, 0, 1.35, .5, 2.2, .5, .6)); k.rotation.z = x < 0 ? -.32 : .32; mutluGoz(g, 0, -.2, .9, '#2a1040', .8); });
                gulus(I.bas, -.7, 4.05, '#5a1f4a', 1); [-2.7, 2.7].forEach((x) => { mesh(KON(12), mat('#ffd890', { roughness: .4 }), I.bas, x, 4.4, 0, .75, 3.2, .75).rotation.z = -x * .16; tuy(I.bas, x * 1.65, 1.6, -.4, 1.1, 1.7, .7, 130, .7); });
                [[I.kolL, I.dirL], [I.kolR, I.dirR]].forEach((q) => { tuy(q[0], 0, -2.4, 0, 2, 3.4, 2, 340); tuy(q[1], 0, -1.8, .4, 2.1, 2.7, 2.1, 320); [-1, 0, 1].forEach((n) => mesh(KUC, mat(K), q[1], n * .95, -4.2, 1.1, .62, .8, .7)); });
                [I.bacL, I.bacR].forEach((b) => { tuy(b, 0, -2, 0, 2.7, 3.4, 2.7, 380); mesh(KUR, mat(K), b, 0, -5, 1.8, 2.6, 1.1, 3); });
                return [[I.gv, -3.6, 4.6, 4.3, -.5], [I.gv, 4, 3, 4.4, .6], [I.gv, -4.8, -.5, 3.9, -.8], [I.gv, 3.3, -2.6, 4.4, .5], [I.gv, 5.8, 6.4, 2.2, .9], [I.gv, -6, 6, 1.6, -.9], [I.bas, 3.4, 3.4, 1.6, .7], [I.bas, -3.3, 3.7, 1.4, -.7], [I.gv, .2, -3.4, 4.9, 0]];
            },
            function (I, tur) {
                const P = [['#1f7a6a', '#155a56', '#d8e8a0', '#14c8ff'], ['#8a2f6a', '#64204e', '#ffd8c0', '#ff4ab0'], ['#3a5ac0', '#27408e', '#e0ecff', '#8aff5a']][tur % 3], d = mat(P[0], { roughness: .55 }), d2 = mat(P[1], { roughness: .55 }), kr = mat(P[2]), pl = mat(P[3], { emissive: P[3], emissiveIntensity: 1.5, flatShading: true }), dis = mat('#fff8e0'), gv = I.gv, bas = I.bas, cene = I.cene;
                mesh(KUR, d, gv, 0, 1, 0, 5.6, 7.2, 4.8); mesh(KUR, kr, gv, 0, .2, 1.5, 4.2, 6.2, 4); const hal = new T.TorusGeometry(1, .04, 5, 20, Math.PI * .8); for (let i = 0; i < 8; i++) { const r = 3.4 - Math.abs(i - 3.5) * .25, h = mesh(hal, mat('#a8b870'), gv, 0, -4 + i * 1.3, 2.25, r * 1.05, r, r); h.rotation.set(Math.PI / 2, 0, .3); }
                mesh(KUR, d, gv, 0, 6.4, .4, 3.2, 3.6, 3); mesh(KUR, d, bas, 0, .9, .3, 3.4, 2.5, 3.3); mesh(KUR, d, bas, 0, .35, 3, 2.5, 1.35, 2.6); mesh(KUR, mat('#5a1424'), cene, 0, .2, 2.2, 2, .6, 2.2); mesh(KUR, d2, cene, 0, -.5, 2.1, 2.25, .75, 2.6); mesh(KUR, mat('#ff6a7a'), cene, 0, .2, 2.8, 1.1, .25, 1.6);
                for (let i = 0; i < 9; i++) { const a = (i - 4) * .32, x = Math.sin(a) * 2.1, z = Math.cos(a) * 2.3 + 2.4; mesh(KON(6), dis, bas, x, -.65, z, .27, .95, .27).rotation.x = Math.PI; mesh(KON(6), dis, cene, x * .95, .45, z - .2, .23, .75, .23); }
                [-1.9, 1.9].forEach((x) => { const g = grp(bas, x, 1.9, 2.2); g.rotation.y = x * .22; mesh(KUR, d2, g, 0, .25, -.1, 1.05, 1, .8); goz(mesh(KUR, mat('#ffe04a', { emissive: '#ffb000', emissiveIntensity: .7 }), g, 0, 0, .35, .78, .72, .5)); goz(mesh(KUC, mat('#0a0a10'), g, 0, 0, .8, .17, .55, .16)); const k = kizgin(mesh(KUR, d2, g, 0, .72, .4, 1.1, .35, .65)); k.rotation.z = x < 0 ? -.3 : .3; mutluGoz(g, 0, -.15, .85, '#fff2a0', .62); mesh(KUC, mat('#0a2a28'), bas, x * .32, 1.25, 5.2, .2); });
                gulus(bas, -.2, 5.75, '#3a0f1c', 1.1);
                for (let i = 0; i < 9; i++) { const u = i / 8, s = 1.5 + Math.sin(u * 3.1) * 2.3, p = u < .25 ? bas : gv, y = u < .25 ? 3 - u * 4 : 9 - u * 15, z = u < .25 ? -1.2 - u * 6 : -2.6 - Math.sin(u * 2.8) * 2.4; [-1, 1].forEach((q) => { mesh(KON(4), pl, p, q * (.6 + s * .16), y, z, .37 * s, s * 1.4, .13 * s).rotation.set(-.75, 0, -q * .35); }); }
                [[I.kolL, I.dirL], [I.kolR, I.dirR]].forEach((k) => { mesh(KUR, d, k[0], 0, -2.2, 0, 1.8, 3.3, 1.8); mesh(KUR, d, k[1], 0, -1.6, .5, 1.5, 2.5, 1.5); mesh(KUR, d2, k[1], 0, -3.8, 1, 1.5, 1.2, 1.5); [-1, 0, 1].forEach((q) => { mesh(KON(7), dis, k[1], q * .85, -4.9, 1.7, .32, 1.4, .32).rotation.x = 2.7; }); });
                [I.bacL, I.bacR].forEach((b) => { mesh(KUR, d, b, 0, -1, 0, 3, 3.8, 3.3); mesh(KUR, d2, b, 0, -4.9, 1.4, 2.6, 1.2, 3.4); [-1, 0, 1].forEach((q) => { mesh(KON(7), dis, b, q * 1.2, -5.3, 4.8, .42, 1.4, .42).rotation.x = 1.5; }); });
                let p = grp(gv, 0, -3.5, -3); for (let i = 0; i < 8; i++) { const r = 3.4 * Math.pow(.8, i); mesh(KUC, d, p, 0, 0, 0, r, r, r * 1.15); mesh(KON(4), pl, p, 0, r * 1.1, 0, r * .16, r * 1.2, r * .4); W.kuyruk.push(p); p = grp(p, 0, -.25, -r * 1.15); }
                const l = new T.PointLight(renk(P[3]), 4.4, 40); l.position.set(0, 6, -6); gv.add(l);
                return [[gv, -3.3, 4.6, 4.2, -.5], [gv, 3.5, 3.6, 4.3, .5], [gv, -4.2, -1, 3.9, -.7], [gv, 3.9, -2, 4.1, .6], [gv, 5.2, 6.2, 1.6, .9], [gv, -5.2, 6.2, 1.6, -.9], [bas, 2.7, 2.9, .6, .6], [bas, -2.7, 2.9, .6, -.6], [gv, 0, .6, 5.4, 0]];
            },
            function (I, tur) {
                const P = [[['#5a4a50', '#4a3c44', '#6a5a5c'], '#ff6a1a', '#ff4a08'], [['#4a5a6a', '#3a4858', '#5c6c7c'], '#3ad0ff', '#0a9aff'], [['#4c5a40', '#3c4a34', '#5f6e4e'], '#b0ff4a', '#6ae014']][tur % 3], g = [0, 1, 2, 3].map(() => kaya(1)), gv = I.gv, bas = I.bas, cene = I.cene, lav = mat(P[1], { emissive: P[2], emissiveIntensity: 1.9 });
                const k = (p, x, y, z, sx, sy, sz, r) => { const m = mesh(g[Math.floor(R() * 4)], mat(r || P[0][Math.floor(R() * 3)], { flatShading: true, roughness: .95 }), p, x, y, z, sx, sy || sx, sz || sx); m.rotation.set(R() * .5, R() * 3, R() * .5); return m; };
                mesh(KUR, lav, gv, 0, 1.5, 0, 4.6, 5.2, 3.4); for (let i = 0; i < 30; i++) { const a = i * 2.4, y = -4 + i * .36, r = 4.9 - Math.abs(y - 2) * .22, q = k(gv, Math.cos(a) * r, y, Math.sin(a) * r * .72, 2 + R() * .7, 1.6 + R() * .6, 1.7); if (Math.sin(a) > .3) { q.userData.oz = 1; W.kabuk.push(q); } }
                [[-4.6, 6], [4.6, 6]].forEach((q) => k(gv, q[0], q[1], 0, 3.2, 2.6, 2.8)); k(bas, 0, .6, 0, 3, 2.5, 2.6); k(bas, -1.4, 2.3, .3, 1.5, 1, 1.6); k(bas, 1.4, 2.3, .3, 1.5, 1, 1.6); kizgin(k(bas, 0, 1.95, 2, 2.6, .55, .8, '#3a2e36')); k(cene, 0, -.6, .5, 2.3, .9, 1.9); mesh(KUR, lav, cene, 0, .3, .8, 1.7, .5, 1.3); for (let i = 0; i < 5; i++) mesh(KON(5), mat('#d8c8b0'), cene, (i - 2) * .75, .55, 2.1, .3, .9, .3);
                [-1.15, 1.15].forEach((x) => { goz(mesh(KUC, duz('#ffe060'), bas, x, .95, 2.75, .58, .42, .3)); mutluGoz(bas, x, .8, 3, '#fff0a0', .55); }); gulus(bas, -.35, 3.1, '#fff0a0', .95);
                [[I.kolL, I.dirL], [I.kolR, I.dirR]].forEach((q) => { k(q[0], 0, -1.4, 0, 2, 2.2, 2); k(q[0], 0, -3.8, 0, 1.6, 1.8, 1.6); mesh(KUC, lav, q[1], 0, 0, 0, 1.1); k(q[1], 0, -2.2, .2, 2, 2.4, 2); k(q[1], 0, -5.2, .5, 2.7, 2.3, 2.6); });
                [I.bacL, I.bacR].forEach((b) => { k(b, 0, -.8, 0, 2.4); k(b, 0, -4.4, .5, 2.9, 1.9, 3.2); }); const l = new T.PointLight(renk(P[2]), 5, 34); l.position.set(0, 2, 6); gv.add(l);
                return [[gv, -3.4, 4.8, 4.9, -.5], [gv, 3.6, 3.8, 4.9, .5], [gv, -1, .9, 5.8, -.1], [gv, 2.6, -1.4, 5.2, .5], [gv, -3.6, -1.6, 4.7, -.7], [gv, 5.6, 8, 1.2, .6], [gv, -5.6, 8, 1.2, -.6], [bas, 2.3, 3, .8, .5], [bas, -2.3, 3, .8, -.5]];
            }
        ];
        function temizle() { if (!S) return; S.traverse((o) => { if (o.geometry && ![KUR, KUC, OKT, SIL, KUTU].includes(o.geometry)) o.geometry.dispose(); const m = o.material; if (m && !o.userData.kalici) { if (m.map && !Object.values(IS).includes(m.map) && !m.map.kalici) m.map.dispose(); m.dispose(); } if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose(); if (o.isInstancedMesh) o.dispose(); }); mlz = {}; }
        function kur(no) {
            temizle(); const i = no % 3, tur = Math.floor(no / 3), M = MEKAN[i]; S = new T.Scene(); W = { no, i, M, isildak: [], mesale: [], goz: [], kizgin: [], mutlu: [], kuyruk: [], kabuk: [], kristal: [], cocuk: [], dost: 0, geri: 0 };
            S.fog = new T.FogExp2(renk(M.sis[0]), M.sis[1]); S.background = tuv(16, 256, (g) => { const d = g.createLinearGradient(0, 0, 0, 256); M.gok.forEach((r, q) => d.addColorStop([0, .35, .62, .76][q], r)); g.fillStyle = d; g.fillRect(0, 0, 16, 256); });
            W.hemi = new T.HemisphereLight(renk(M.hemi[0]), renk(M.hemi[1]), M.hemi[2]); S.add(W.hemi); const gn = new T.DirectionalLight(renk(M.gun[0]), M.gun[1]); gn.position.set(...M.gun[2]); S.add(gn); const on = new T.DirectionalLight(renk(M.on[0]), M.on[1]); on.position.set(...M.on[2]); const gl = i === 0 ? gn : on; gl.castShadow = true; gl.shadow.mapSize.set(1024, 1024); Object.assign(gl.shadow.camera, { left: -40, right: 40, top: 42, bottom: -20, far: 150 }); gl.shadow.bias = -.002; S.add(on);
            const d = grp(S); yerKur(d, i); KURUCU[i](d); birlestir(d, true);
            const C = grp(S, 0, 0, -12); C.scale.setScalar(M.boy); const gv = grp(C, 0, 9, 0), bas = grp(gv, 0, 7.6, 1.5), kolL = grp(gv, -6, 5, 0), kolR = grp(gv, 6, 5, 0); W.I = { C, gv, bas, cene: grp(bas, 0, -1.1, .6), kolL, kolR, dirL: grp(kolL, -1.2, -5.4, 0), dirR: grp(kolR, 1.2, -5.4, 0), bacL: grp(C, -3.2, 6, 0), bacR: grp(C, 3.2, 6, 0) };
            const yer = GOVDE[i](W.I, tur); W.yer = yer; const eklem = []; C.traverse((o) => { if (o.isGroup) eklem.push(o); }); eklem.forEach((g) => birlestir(g, false));
            const km = mat('#d84bff', { emissive: '#9a14ff', emissiveIntensity: 1.2, roughness: .12, metalness: .2, flatShading: true }); yer.forEach((q) => { const g = grp(q[0], q[1], q[2], q[3]); g.rotation.set(.7, 0, -q[4]); [[0, 0, 1], [.7, -.3, .65], [-.7, -.4, .6]].forEach((u) => { const k = mesh(OKT, km, g, u[0], u[1] + .8, 0, .62 * u[2], 2.1 * u[2], .62 * u[2]); k.rotation.z = -u[0] * .6; k.castShadow = false; }); birlestir(g, false); g.add(par(IS.m, 4.4, .55)); W.kristal.push(g); });
            const n = 200, kp = new Float32Array(n * 3); W.kv = []; for (let q = 0; q < n; q++) { kp.set([(R() - .5) * 90, R() * 36, -45 + R() * 70], q * 3); W.kv.push(.4 + R() * 1.6); } const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(kp, 3)); W.toz = new T.Points(kg, new T.PointsMaterial({ map: [IS.b, IS.c, IS.t][i], size: i === 1 ? .5 : .75, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); S.add(W.toz);
            W.parM = [km, mat('#6af0ff', { emissive: '#14c8ff', emissiveIntensity: 1.4, flatShading: true }), mat('#5a4a50', { flatShading: true })]; parca = []; patlak = []; oklar = []; _cim = '';
        }
        /* ---------- sınıf */
        let _cim = '', aktif = null;
        function adDoku(ad, r) { return tuv(256, 64, (c) => { c.font = '900 40px system-ui'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 9; c.strokeStyle = 'rgba(0,0,0,.8)'; const g = Math.min(1, 236 / c.measureText(ad).width); c.setTransform(g, 0, 0, 1, 128, 0); c.strokeText(ad, 0, 46); c.fillStyle = r; c.fillText(ad, 0, 46); }); }
        function sinifKur(l, ak) { // l: [{key, ad, src, oran}] en çok 16 görünür (aktif olan hep görünür)
            const enc = dar ? 8 : 16, j = Math.max(0, l.findIndex((x) => x.key === ak)); let g = l; if (l.length > enc) { const b = Math.min(l.length - enc, Math.max(0, j - Math.floor(enc / 2))); g = l.slice(b, b + enc); } const im = g.map((x) => x.key + x.src).join() + '|' + dar; aktif = ak;
            if (im !== _cim) {
                _cim = im; W.cocuk.forEach((k) => { S.remove(k.g); k.ad.material.map.dispose(); k.ad.material.dispose(); k.p.geometry.dispose(); k.p.material.dispose(); }); W.cocuk = []; const say = Math.min(8, g.length > 8 ? Math.ceil(g.length / 2) : g.length), ol = g.length > 8 ? .82 : 1, ar = Math.min(3.9, 25 / say);
                g.forEach((x, q) => { const sr = q < say ? 0 : 1, ss = sr ? g.length - say : say, k = grp(S, ((sr ? q - say : q) - (ss - 1) / 2) * ar + (sr && ss === say ? ar * .4 : 0), M0().sinif[0] - (sr ? 1.5 : 0) + (g.length > 8 ? 1.5 + W.i * .4 : 0), M0().sinif[1] + sr * 2.2), h = 3.5 * ol, w = Math.min(ar * .98, h * Math.min(x.oran || 1, 1.15)), m = new T.MeshBasicMaterial({ transparent: true, alphaTest: .3, toneMapped: false, visible: false }), p = new T.Mesh(new T.PlaneGeometry(w, w / (x.oran || 1)), m); p.geometry.translate(0, w / (x.oran || 1) / 2, 0); p.renderOrder = 5 + sr * 2; p.userData.kalici = 1; k.add(p);
                    const tk = (t) => { m.map = t; m.visible = true; m.needsUpdate = true; }; if (resimler[x.src]) tk(resimler[x.src]); else yukleyici.load(x.src, (t) => { t.encoding = T.sRGBEncoding; t.kalici = 1; resimler[x.src] = t; tk(t); });
                    const e = new T.Sprite(new T.SpriteMaterial({ depthTest: false, map: adDoku(x.ad, '#fff'), toneMapped: false })); e.scale.set(3.6 * ol, .9 * ol, 1); e.position.set(0, g.length > 8 && !sr ? w / (x.oran || 1) + .35 : -.5, .6); e.renderOrder = 9 + sr; k.add(e); W.cocuk.push({ key: x.key, isim: x.ad, g: k, p, ad: e, y: k.position.y, zip: 0, egil: 0, f: R() * 6, ak: false }); });
            }
            W.cocuk.forEach((k) => { const a = k.key === ak; if (a !== k.ak) { k.ak = a; k.ad.material.map.dispose(); k.ad.material.map = adDoku(k.isim, a ? '#ffe14a' : '#fff'); k.ad.material.needsUpdate = true; } });
        }
        const M0 = () => MEKAN[W.i];
        /* ---------- olaylar */
        let parca = [], patlak = [], oklar = [], plan = [], bitince = null, sars = 0, vur = 0, kukre = 0, agir = 0, yak = 0, saldir = null, z = 0, son = 0, raf = 0, HZ = 1, kapali = false, ort = 16, kal = 1, sagP = 0, solP = 0, altP = 0, ustP = 62, js = 0, dar = false;
        const dunyaYer = (o) => { const v = V(); o.updateWorldMatrix(true, false); return v.setFromMatrixPosition(o.matrixWorld); };
        const isikAt = (tx, p, s, o) => { const f = par(tx, s, o == null ? 1 : o); f.position.copy(p); S.add(f); const q = { f, t: 0, o: f.material.opacity, b: 2.4, s: 1.8 }; patlak.push(q); return q; };
        function patla(p, n, tip) { for (let i = 0; i < n; i++) { const k = mesh(OKT, W.parM[tip], S, p.x, p.y, p.z, (.2 + R() * .5)); k.castShadow = false; parca.push({ k, v: V((R() - .5) * 22, 6 + R() * 16, 8 + R() * 14), d: V(R() * 9, R() * 9, 0), t: 0 }); } isikAt([IS.m, IS.c, IS.t][tip], p, 5, .8); isikAt(IS.b, p, 3, .7); }
        function kristalKir(hedefSay, n) { while (W.kristal.length > hedefSay) { const g = W.kristal.shift(); if (n) { patla(dunyaYer(g), n, 0); SES.kristal(); } g.parent.remove(g); if (W.kabuk.length && W.i === 2) { const q = W.kabuk.shift(); if (n) patla(dunyaYer(q), 8, 2); q.visible = false; } } }
        function okAt(key, e, cb) {
            const k = W.cocuk.find((x) => x.key === key), b = k ? V(k.g.position.x, k.y + 2.6, k.g.position.z - .5) : V(0, 6, 26), g = grp(S), altin = e.p >= 9; mesh(SIL, mat('#ffe6b0', { emissive: '#7a5a20' }), g, 0, 0, 0, .09, 2.6, .09).rotation.x = Math.PI / 2; mesh(KON(6), mat('#ffffff'), g, 0, 0, 1.5, .25, .7, .25).rotation.x = Math.PI / 2; g.add(par(altin ? IS.b : [IS.m, IS.c, IS.t][W.i], altin ? 3.4 : 2));
            const h = e.p === 0 ? V((R() < .5 ? -1 : 1) * 13, 20, -26) : e.kirilan && W.kristal[0] ? dunyaYer(W.kristal[0]) : dunyaYer(W.I.gv).add(V((R() - .5) * 5, R() * 7 - 1, 6)); oklar.push({ g, b, h, t: 0, e, cb }); if (k) k.zip = .35; SES.ok();
        }
        function vurdu(o) { S.remove(o.g); const e = o.e; if (e.p > 0) { vur = Math.min(1, .45 + e.p * .06); sars = e.p >= 10 ? 1.2 : .25 + e.p * .05; SES.vur(e.p); if (e.kirilan) kristalKir(e.kr, e.p >= 10 ? 26 : 16); else isikAt(IS.b, o.h, 2 + e.p * .3, .8); if (e.p >= 10) { agir = .35; } } else SES.iska(); o.cb(e); }
        function oynat(key, sonuc, geri, bitti) { // geri(tur, veri): HUD
            let t = .25; bitince = bitti; plan = []; const p = (s, f) => plan.push({ t: s, f }); sonuc.ev.forEach((e) => { p(t, () => okAt(key, e, (x) => geri('ok', x))); t += e.p >= 10 ? .95 : .72; }); t += .75; W.geri = 1;
            if (sonuc.saldiri) { const tip = Math.floor(R() * 2); p(t, () => { kukre = 1.3; SES.kukre(W.i); SES.komut(); geri('komut', tip); }); p(t + 1.35, () => { saldir = { t: 0, tip }; SES.ruzgar(); W.cocuk.forEach((k) => { if (tip) k.zip = .8; else k.egil = 1; }); }); p(t + 2.6, () => geri('kurtuldu')); t += 3.5; }
            if (sonuc.kurtuldu) { p(t, () => { kristalKir(0, 40); agir = .6; sars = 1; vur = 1; geri('son'); }); p(t + .8, () => { dostOl(true); SES.dost(); geri('dost'); }); t += 3; }
            p(t, () => { const b = bitince; bitince = null; if (b) b(); });
        }
        function atla(kr, dost) { plan = []; oklar.forEach((o) => S.remove(o.g)); oklar = []; saldir = null; agir = 0; kukre = 0; kristalKir(kr, 0); if (dost) dostOl(true); const b = bitince; bitince = null; if (b) b(); }
        function dostOl(v) { W.dost = v ? 1 : 0; W.kizgin.forEach((k) => { k.visible = !v; }); W.goz.forEach((k) => { k[0].visible = !v; }); W.mutlu.forEach((k) => { k.visible = v; }); W.hemi.intensity = M0().hemi[2] * (v ? 1.45 : 1); }
        function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; rn.setPixelRatio(Math.min(1, 1500 / w) * kal); rn.setSize(w, h, false); const fw = w - sagP - solP, fh = h - altP - ustP; dar = fw / fh < 1.05; cam.aspect = w / h; cam.fov = Math.min(100, 2 * Math.atan(Math.max(.384, .585 / (fw / fh) * (dar ? .8 : 1)) * h / fh) * 180 / Math.PI); cam.setViewOffset(w, h, (sagP - solP) / 2, (altP - ustP) / 2, w, h); cam.updateProjectionMatrix(); }
        function alan(sol, sag, alt, ust) { if (Math.abs(ust - ustP) < 6 && Math.abs(sag - sagP) < 2 && Math.abs(alt - altP) < 2 && Math.abs(sol - solP) < 2) return; sagP = sag; altP = alt; solP = sol; ustP = ust; boyut(); }
        function kare(ms) {
            if (kapali) return; raf = requestAnimationFrame(kare); if (!rn.domElement.isConnected) return kapat(); if (!rn.domElement.offsetParent || document.hidden || !W) { son = ms; return; } const jt = performance.now(), ham = ms - son; son = ms; if (ham > 0 && ham < 400) ort = ort * .96 + ham * .04; if (ort > 40 && kal > .6 && z > 4) { kal = Math.max(.6, kal - .2); ort = 24; boyut(); }
            let g = Math.min(.05, Math.max(0, ham / 1000)) * HZ; if (agir > 0) { agir -= g; g *= .3; } z += g;
            if (plan.length) { plan.forEach((p) => { p.t -= g; }); while (plan.length && plan[0].t <= 0) plan.shift().f(); }
            vur = Math.max(0, vur - g * 1.8); kukre = Math.max(0, kukre - g); sars = Math.max(0, sars - g * 2); const I = W.I, y = Math.sin(z * 1.6), ku = kukre > 0 ? Math.min(1, kukre * 3) : 0, vv = Math.sin(vur * Math.PI) * vur, D = W.dost, dz = Math.sin(z * 5), yur = D ? 0 : W.i === 0 ? Math.sin(z * 1.3) * .5 : Math.sin(z * 1.9);
            I.C.position.set(D ? Math.sin(z * 2.5) * 1.2 : 0, D ? Math.abs(dz) * 1.3 : 0, -12 - vv * 2.2); I.C.rotation.y = D ? Math.sin(z * 2.5) * .3 : 0; I.gv.position.y = 9 + y * .22 + Math.abs(yur) * .35; I.gv.rotation.set(-vv * .22 - ku * .18, y * .05 + Math.sin(vur * 22) * vur * .06, yur * .05 + (D ? dz * .08 : 0)); I.gv.scale.set(1 + y * .012, 1 - y * .012, 1 + y * .02);
            I.bas.rotation.set(-ku * .35 - vv * .3 + Math.sin(z * .9) * .05, Math.sin(z * .7) * .16, Math.sin(vur * 26) * vur * .12 + (D ? dz * .14 : 0)); I.cene.rotation.x = .08 + ku * .62 + vv * .35 + Math.max(0, Math.sin(z * 2.3)) * .04; I.cene.position.y = -1.1 - ku * .5;
            const kk = D ? 1.5 + dz * .3 : 0; I.kolL.rotation.set(-.35 + y * .08 - ku * 1.1 - vv * .5 + yur * .2, 0, -.42 - ku * .75 - vv * .4 - kk); I.kolR.rotation.set(-.35 - y * .08 - ku * 1.1 - vv * .5 - yur * .2, 0, .42 + ku * .75 + vv * .4 + kk); I.dirL.rotation.x = I.dirR.rotation.x = D ? -.3 : -.75 - ku * .5; I.bacL.rotation.x = yur * .16; I.bacR.rotation.x = -yur * .16; I.bacL.position.y = 6 + Math.max(0, yur) * .7; I.bacR.position.y = 6 + Math.max(0, -yur) * .7;
            W.kuyruk.forEach((k, i) => { k.rotation.y = Math.sin(z * (D ? 4 : 1.5) - i * .5) * (D ? .26 : .16); k.rotation.x = i ? .05 : -.25; }); W.kristal.forEach((k, i) => k.scale.setScalar(1 + Math.sin(z * 3 + i) * .06)); const kirp = (z % 3.1) < .13 || vur > .6 ? .15 : 1; W.goz.forEach((e) => { e[0].scale.y = e[1] * kirp; });
            if (ku && R() < .5) { const q = isikAt([IS.b, IS.c, IS.t][W.i], dunyaYer(I.cene).add(V((R() - .5) * 2, 0, 4)), 1.4 + R() * 1.6, .28); q.v = V((R() - .5) * 14, (R() - .7) * 6, 22 + R() * 12); q.b = 1.6; q.s = .8; }
            if (saldir) { // dalga sınıfın üstünden (EĞİL) ya da altından (ZIPLA) geçer
                saldir.t += g / 1.05; const u = saldir.t, sy = M0().sinif[0] + (saldir.tip ? .5 : 5.2), zz = -4 + u * 44; if (u < 1) { for (let q = 0; q < 3; q++) { const w = isikAt([IS.m, IS.c, IS.t][W.i], V((R() - .5) * 30, sy + (R() - .5) * 1.1 + Math.max(0, 1 - u * 2) * 6, zz + (R() - .5) * 3), 3 + R() * 2.5, .55); w.s = 3; w.b = .8; } if (u > .6) sars = Math.max(sars, .35); } else saldir = null;
            }
            oklar = oklar.filter((o) => { o.t += g / .6; const yo = (u) => V().lerpVectors(o.b, o.h, u).add(V(0, Math.sin(u * Math.PI) * 5, 0)), u = Math.min(1, o.t), p = yo(u); o.g.position.copy(p); o.g.lookAt(yo(Math.min(1.02, u + .02))); if (R() < .6) { const q = isikAt(o.e.p >= 9 ? IS.b : [IS.m, IS.c, IS.t][W.i], p, 1.2, .5); q.s = 3; } if (u >= 1) { vurdu(o); return false; } return true; });
            parca = parca.filter((p) => { p.t += g; p.v.y -= 30 * g; p.k.position.addScaledVector(p.v, g); p.k.rotation.x += p.d.x * g; p.k.rotation.y += p.d.y * g; if (p.k.position.y < .6) { p.k.position.y = .6; p.v.multiplyScalar(.4); p.v.y *= -1; } if (p.t > 1.6) p.k.scale.multiplyScalar(.86); if (p.t > 2.1) { S.remove(p.k); return false; } return true; });
            patlak = patlak.filter((p) => { p.t += g * p.s; if (p.v) p.f.position.addScaledVector(p.v, g); p.f.material.opacity = Math.max(0, 1 - p.t) * p.o; const s = p.f.scale.x * (1 + g * p.b); p.f.scale.set(s, s, 1); if (p.t >= 1) { S.remove(p.f); p.f.material.dispose(); return false; } return true; });
            if (D && R() < .35) { const q = isikAt([IS.b, IS.c, IS.m][Math.floor(R() * 3)], V((R() - .5) * 30, 1 + R() * 4, -4 + R() * 8), 1.4, .8); q.v = V(0, 7 + R() * 6, 0); q.s = .6; q.b = .2; }
            const a = W.toz.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let q = a.array[i * 3 + 1] + g * W.kv[i] * (W.i === 1 ? -3 : 1); if (q > 36) q = 0; if (q < 0) q = 36; a.array[i * 3 + 1] = q; a.array[i * 3] += Math.sin(z + i) * g * .5; } a.needsUpdate = true;
            W.mesale.forEach((m, i) => { const q = 1 + Math.sin(z * 13 + i * 2) * .12 + R() * .1; m[0].scale.set(4 * q, 5 * q, 1); m[1].intensity = 4 * q; }); W.isildak.forEach((s) => { s[0].rotation.z = s[1] * (-.25 + Math.sin(z * .6) * .3); s[0].rotation.x = .1; });
            W.cocuk.forEach((k) => { const sr = k.zip > .35 ? .8 : .35; k.zip = Math.max(0, k.zip - g); if (k.zip === 0) k.uz = 0; else k.uz = k.uz || sr; k.egil = Math.max(0, k.egil - g * .85); const e = Math.min(1, k.egil * 4), zy = k.zip ? Math.sin((1 - k.zip / k.uz) * Math.PI) * (k.uz > .5 ? 2.6 : 1.1) : 0; k.g.position.y = k.y + (D ? Math.abs(Math.sin(z * 5 + k.f)) * 1 : Math.abs(Math.sin(z * 2.2 + k.f)) * .18) + zy + (k.ak ? .25 : 0); k.p.scale.set(k.ak ? 1.1 : 1, (k.ak ? 1.1 : 1) * (1 - e * .52), 1); });
            yak += ((agir > 0 ? 1 : 0) - yak) * Math.min(1, g * (agir > 0 ? 26 : 3)); const c = M0().kam; cam.position.set(Math.sin(z * .35) * 1.4 + (R() - .5) * sars, c[0] + (R() - .5) * sars, c[1] - yak * 2); cam.lookAt(0, c[2] + yak * 1.5, 0); rn.render(S, cam); js = js * .95 + (performance.now() - jt) * .05;
        }
        function kapat() { kapali = true; cancelAnimationFrame(raf); temizle(); Object.values(resimler).forEach((t) => t.dispose()); Object.values(IS).forEach((t) => t.dispose()); rn.dispose(); if (rn.domElement.parentNode) rn.domElement.remove(); }
        boyut(); raf = requestAnimationFrame(kare);
        return { boyut, alan, kapat, atla, oynat, hizlandir: (h) => { HZ = h; }, sinif: sinifKur,
            esitle: (st) => { if (!W || W.no !== st.no || W.kristal.length < st.kr || (W.dost && !st.bitti)) { kur(st.no); boyut(); } if (!bitince) { kristalKir(st.kr, 0); if (!!W.dost !== st.bitti) dostOl(st.bitti); } },
            durum: () => ({ no: W && W.no, kristal: W ? W.kristal.length : 0, dost: W ? W.dost : 0, cocuk: W ? W.cocuk.length : 0, cagri: rn.info.render.calls, ucgen: rn.info.render.triangles, ms: Math.round(ort), js: Math.round(js * 10) / 10, kal }) };
    }

    /* ================================================================ kabuk */
    let D = null, _kurNo = 0, _kilit = false, _bitir = null, _gost = null, _olcZ = 0, _emn = 0, _sade = false, _onceki = null;
    function css() {
        if (el('cn-css')) return; const s = document.createElement('style'); s.id = 'cn-css';
        s.textContent = '.cn-sahne{position:absolute;inset:0;overflow:hidden;background:#05060c;color:#fff;font-family:system-ui,"Segoe UI",sans-serif}.cn-tuval{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}.cn-ust{position:absolute;left:10px;right:10px;top:8px;z-index:3;display:flex;gap:10px;align-items:flex-start;pointer-events:none}.cn-ust button{pointer-events:auto}.cn-ara{display:flex;gap:6px;flex-wrap:wrap;align-items:center}'
            + '.cn-btn{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(8,10,24,.78);color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.cn-btn[aria-pressed=true]{background:#ffd45a;border-color:#ffd45a;color:#1b1405}.cn-btn.gec,.cn-btn.ana{background:#3fbf5f;border-color:#3fbf5f;color:#08130b}'
            + '.cn-dost{order:3;display:flex;gap:6px}.cn-dost span{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-size:20px;background:rgba(8,10,24,.78);border:2px solid rgba(255,255,255,.2);filter:grayscale(1);opacity:.7}.cn-dost span.su{border-color:#ffd45a;filter:none;opacity:1}.cn-dost span.ok{border-color:#3fbf5f;background:#174a28;filter:none;opacity:1}'
            + '.cn-orta{flex:1;min-width:0;text-align:center;text-shadow:0 2px 10px #000,0 0 4px #000}.cn-orta b{position:absolute;inset:0;z-index:1;display:grid;place-items:center;font-size:17px;font-weight:900;white-space:nowrap}.cn-cu{position:relative;height:32px;width:min(640px,100%);margin:3px auto 2px;border-radius:12px;background:rgba(5,6,14,.75);border:3px solid rgba(5,6,14,.75);overflow:hidden}.cn-cu i{position:absolute;inset:0 auto 0 0;border-radius:9px;transition:width .3s;background:linear-gradient(rgba(255,255,255,.45),transparent),var(--r)}.cn-cu i.iz{background:#fff;transition:width .9s .3s}.cn-orta p{margin:0;font-weight:800;font-size:15px}.cn-orta p button{margin-left:8px;min-height:32px}'
            + '.cn-yazi{position:absolute;left:50%;top:56%;z-index:4;transform:translate(-50%,-50%) scale(.7);font-weight:900;font-size:clamp(28px,4.6vw,58px);line-height:1.05;text-align:center;opacity:0;transition:opacity .15s,transform .2s;pointer-events:none;text-shadow:0 5px 26px #000,0 0 8px #000;white-space:nowrap}.cn-yazi.ac{opacity:1;transform:translate(-50%,-50%)}.cn-yazi small{display:block;font-size:.42em;font-weight:800}.cn-yazi.komut{font-size:clamp(44px,9vw,120px);color:#ffe14a}'
            + '.cn-son{position:absolute;left:50%;bottom:14px;z-index:5;transform:translateX(-50%);text-align:center}.cn-son .cn-btn{font-size:19px;min-height:52px;padding:0 24px;border-radius:26px}.cn-pen{position:absolute;inset:0;z-index:6;background:rgba(4,5,12,.78);display:grid;place-items:center;padding:14px;overflow:auto}.cn-pen>div{max-width:560px;background:#171a30;border-radius:16px;padding:16px 20px;display:grid;gap:9px}.cn-pen h3{margin:0}.cn-pen p{margin:0;font-size:15px;line-height:1.45}'
            + '@media (max-width:700px){.cn-btn{min-height:36px;padding:0 9px;font-size:13px}.cn-dost span{width:32px;height:32px;font-size:16px}.cn-orta p{font-size:13.5px}.cn-ust{flex-wrap:wrap;gap:5px 6px}.cn-orta{order:4;flex:1 0 100%}.cn-dost{margin-left:auto}.cn-cu{height:26px}.cn-orta b{font-size:15px}}';
        document.head.appendChild(s);
    }
    const btn = (is, ic, ek, sn) => '<button type="button" class="cn-btn ' + (sn || '') + '" data-cn="' + is + '"' + (ek || '') + '>' + ic + '</button>';
    const adOf = (k) => { const s = liste().find((x) => kimlik(x) === k); return ilkAd(s ? s.ad : k.split('|')[1]); };
    function kisiler() { return atabilenler().map((s) => { let b = { src: '/hayvankarakter/yeni2/kaplan.webp', oran: 1 }; try { b = kmOyunKarakterBilgi(kmOyunHayvanKarakterAta(s)); } catch (e) { } return { key: kimlik(s), ad: ilkAd(s.ad), src: b.src, oran: b.oran }; }); }
    function yazi(m, alt, r, komut) { const y = el('cn-yazi'); if (!y) return; y.innerHTML = esc(m) + (alt ? '<small>' + esc(alt) + '</small>' : ''); y.style.color = komut ? '' : r || '#fff'; y.classList.toggle('komut', !!komut); y.classList.add('ac'); clearTimeout(y._z); y._z = setTimeout(() => y.classList.remove('ac'), (komut ? 2300 : 1150) / hizOku()); }
    function hud() {
        const u = el('cn-ust'); if (!u) return; const st = gun(), d = DEV[st.no % 3], kim = atabilenler().map(kimlik), g = _gost || st, hz = hizOku(), bek = st.can <= 0 && !st.bitti ? bekleyen(st, kim) : [];
        const ara = HIZ.map((h) => btn('hiz', h[1], ' data-h="' + h[0] + '" aria-pressed="' + (hz === h[0]) + '"')).join('') + (_kilit ? btn('gec', '⏭ Geç', '', 'gec') : btn('nasil', '📜 Nasıl?') + btn('yeni', '↺ Baştan')) + '</div><div class="cn-dost">' + DEV.map((x, i) => '<span class="' + (i < st.no % 3 || (i === st.no % 3 && st.bitti && !_kilit) ? 'ok' : i === st.no % 3 ? 'su' : '') + '" title="' + x.ad + '">' + x.ikon + '</span>').join('') + '</div>';
        if (u._a !== ara || !u.querySelector('.cn-cu')) { u._a = ara; const o = u.querySelector('.cn-orta'); u.innerHTML = '<div class="cn-ara">' + ara; if (o) u.appendChild(o); else u.insertAdjacentHTML('beforeend', '<div class="cn-orta"><div class="cn-cu"><i class="iz"></i><i class="dl"></i><b></b></div><p></p></div>'); }
        const bas = d.ikon + ' ' + d.ad.toLocaleUpperCase('tr-TR') + (st.no >= 3 ? ' · ' + (Math.floor(st.no / 3) + 1) + '. tur' : ''), o = u.querySelector('.cn-orta'); const bb = o.querySelector('b'); if (bb.textContent !== bas) bb.textContent = bas; const cu = o.querySelector('.cn-cu'); cu.style.setProperty('--r', MEKAN[st.no % 3].renk); cu.querySelectorAll('i').forEach((i) => { i.style.width = Math.max(0, g.can / st.max * 100) + '%'; });
        const p = o.querySelector('p'), m = st.bitti && !_gost ? '💚 Büyü bozuldu, ' + esc(d.ad) + ' artık dostunuz!' : bek.length && !_kilit ? '💎 Son kristal! ' + esc(bek.slice(0, 3).map(adOf).join(', ')) + (bek.length > 3 ? ' ve ' + (bek.length - 3) + ' kişi daha' : '') + ' de atınca kırılacak' + btn('bitir', 'Beklemeden kır') : '💎 ' + g.kr + ' kristal kaldı · ' + Math.round(g.can) + ' büyü gücü'; if (p._m !== m) { p._m = m; p.innerHTML = m; }
        let k = el('cn-son'); if (st.bitti && !_kilit) { if (!k) { k = document.createElement('div'); k.id = 'cn-son'; k.className = 'cn-son'; sahne().appendChild(k); } const n = DEV[(st.no + 1) % 3]; k.innerHTML = btn('ileri', '▶ Sıradaki: ' + n.yer + ' ' + n.ikon, '', 'ana'); alanOlc(); } else if (k) k.remove();
        if (_sade && !el('cn-sade')) { const q = document.createElement('div'); q.id = 'cn-sade'; q.style.cssText = 'position:absolute;inset:0;display:grid;place-items:center;font-size:170px'; q.textContent = d.ikon; sahne().appendChild(q); }
    }
    function esitle() { const st = gun(); if (D) { try { D.esitle(st); const s = siradaki(); D.sinif(kisiler(), s ? kimlik(s) : null); } catch (e) { console.warn('canavar 3B', e); } } hud(); }
    const penKapat = () => { const d = el('cn-pen'); if (d) d.remove(); };
    function nasilAc() { const p = sahne(); if (!p) return; penKapat(); const d = document.createElement('div'); d.id = 'cn-pen'; d.className = 'cn-pen'; d.innerHTML = '<div><h3>🐉 Canavar</h3><p>Dev aslında iyi kalpli ama <b>kötü bir büyünün</b> etkisinde. Üstündeki mor kristalleri kırın, dev kurtulsun ve dostunuz olsun!</p><p>🎯 Oklarının puanı kadar büyü azalır. <b>10 ve X</b> bir kristali hemen kırar.</p><p>⚠️ Ekranda <b>EĞİL!</b> ya da <b>ZIPLA!</b> çıkınca bütün sınıf aynı anda yapar.</p><p>💎 Son kristali tek kişi kıramaz: herkes eşit sayıda atınca kırılır.</p><p>Üç dev var: Ponpon, Neon Dino ve Kaya Devi. Üçünü de kurtarınca yeni renklerle baştan gelirler.</p>' + btn('kapat', 'Tamam') + '</div>'; p.appendChild(d); }
    function yeniBasla() { const st = yeniOyun(atabilenler().map(kimlik)); yaz(A_GUN(), st); _gost = null; esitle(); }
    function tikla(e) {
        const b = e.target.closest ? e.target.closest('button[data-cn]') : null; if (!b) return; const m = b.dataset.cn; if (m === 'hiz') { try { localStorage.setItem(A_HIZ, b.dataset.h); } catch (x) { } if (D) D.hizlandir(hizOku()); return hud(); } if (m === 'gec') return gec(); if (m === 'kapat') return penKapat(); if (_kilit) return;
        if (m === 'nasil') nasilAc(); else if (m === 'yeni') { if (typeof onayIste === 'function') onayIste('<b>Oyun baştan başlasın mı?</b><br>Kurtarılan devler sıfırlanır.', yeniBasla, null); else yeniBasla(); }
        else if (m === 'ileri') { const st = gun(); if (st.bitti) { yeniDev(st, st.no + 1, atabilenler().map(kimlik)); yaz(A_GUN(), st); esitle(); yazi(DEV[st.no % 3].yer, DEV[st.no % 3].ad + ' yardımını bekliyor', '#fff'); SES.kukre(st.no % 3); } }
        else if (m === 'bitir') { const st = gun(); if (st.can > 0 || st.bitti) return; _gost = { can: 0, kr: 1 }; kurtar(st); yaz(A_GUN(), st); oynatSonuc(null, { ev: [], kurtuldu: true }, st, () => { }); }
    }
    function cnSahneKur() {
        const p = panel(); if (!p) return; css(); if (_bitir) { const b = _bitir; _bitir = null; b(); } if (D) { D.kapat(); D = null; } _kilit = false; _gost = null; const no = ++_kurNo; clearInterval(_olcZ); _olcZ = setInterval(alanOlc, 700);
        p.innerHTML = '<div class="cn-sahne"><div class="cn-ust" id="cn-ust"></div><div class="cn-yazi" id="cn-yazi" aria-live="polite"></div></div>'; p.onclick = tikla; hud(); const sh = sahne(); _sade = !webglVar();
        try { new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }).observe(sh); } catch (e) { }
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); D.hizlandir(hizOku()); alanOlc(); esitle(); } catch (e) { console.warn('canavar 3B', e); D = null; _sade = true; hud(); } }).catch(() => { _sade = true; hud(); }); else hud();
        try { const an = 'dag_km_kural_canavarlar', test = !!navigator.webdriver && !window.__cnTest; if (localStorage.getItem(an) !== bugun() && !test) { localStorage.setItem(an, bugun()); nasilAc(); } } catch (e) { }
    }
    function alanOlc() {
        const sh = sahne(); if (!sh) { clearInterval(_olcZ); return; } const r = sh.getBoundingClientRect(); if (!r.width) return; const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sol = 0, sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 120) { if (q.width < r.width * .6) { if (q.left + q.width / 2 > r.left + r.width / 2) sag = Math.max(0, r.right - q.left); else sol = Math.max(0, q.right - r.left); } else alt = Math.max(0, Math.min(r.height * .6, r.bottom - q.top)); }
        const x = sol + (r.width - sol - sag) / 2 + 'px'; ['cn-yazi', 'cn-son'].forEach((id) => { const e = el(id); if (e) e.style.left = x; }); const k = el('cn-son'); if (k) k.style.bottom = alt + (r.height - alt) * 0.33 + 'px'; const u = el('cn-ust'); if (D) D.alan(sol, sag, alt, (u ? u.offsetHeight : 50) + 8);
    }
    function cnGuncelle() { if (!panel()) return; if (!sahne()) return cnSahneKur(); if (_kilit) return; esitle(); }
    function gec() { if (!_kilit || !_bitir) return; const st = gun(); if (D) D.atla(st.kr, st.bitti); if (_bitir) _bitir(); }
    function oynatSonuc(key, sonuc, st, done) {
        let bitti = false; const d = DEV[st.no % 3], bit = () => { if (bitti) return; bitti = true; clearTimeout(_emn); if (_bitir === bit) _bitir = null; _gost = null; _kilit = false; esitle(); try { done(); } catch (e) { } }; _bitir = bit; _kilit = true; hud(); let top = 0;
        const geri = (tip, x) => {
            if (bitti) return; if (tip === 'ok') { top += x.p; _gost = { can: x.can, kr: x.kr }; if (x.p >= 10) yazi(x.kirilan > 1 ? x.kirilan + ' KRİSTAL KIRILDI!' : 'KRİSTAL KIRILDI!', x.v === 'X' ? 'Tam merkez: X' : '10 puan', '#ffe14a'); else yazi(x.p ? '−' + x.p : 'ISKA', x.kirilan ? 'Kristal kırıldı!' : '', x.p ? '#fff' : '#b8c0d8'); hud(); }
            else if (tip === 'komut') yazi(x ? 'ZIPLA!' : 'EĞİL!', 'Bütün sınıf, hep birlikte!', '', true); else if (tip === 'kurtuldu') yazi('KURTULDUNUZ!', '', '#7dffb0'); else if (tip === 'son') { _gost = { can: 0, kr: 0 }; yazi('BÜYÜ BOZULDU!', '', '#ffe14a'); hud(); } else if (tip === 'dost') yazi(d.ad + ' dostunuz oldu!', 'Hep birlikte başardınız', '#7dffb0');
        };
        const sure = sonuc.ev.length * 1.1 + 2 + (sonuc.saldiri ? 4 : 0) + (sonuc.kurtuldu ? 5 : 0); clearTimeout(_emn); _emn = setTimeout(() => { if (!bitti) { if (D) D.atla(st.kr, st.bitti); bit(); } }, sure * 1000 / hizOku() + 7000); // sekme arkada kalırsa kilitlenmesin
        if (!D) { sonuc.ev.forEach((x, i) => setTimeout(() => geri('ok', x), i * 700 / hizOku())); setTimeout(() => { if (sonuc.kurtuldu) geri('dost'); setTimeout(bit, 900 / hizOku()); }, sonuc.ev.length * 700 / hizOku()); return; }
        D.hizlandir(hizOku()); D.oynat(key, sonuc, geri, bit);
    }
    function cnSeri(s, i, kaydedilecek, done) {
        penKapat(); if (_bitir) { const b = _bitir; if (D) { const q = gun(); D.atla(q.kr, q.bitti); } b(); } if (!s) { done(); return; }
        const kim = atabilenler().map(kimlik), st = gun(), key = kimlik(s), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k));
        if (st.bitti) { yeniDev(st, st.no + 1, kim); } _gost = { can: st.can, kr: st.kr }; if (D) { try { D.esitle(st); D.sinif(kisiler(), key); } catch (e) { console.warn('canavar 3B', e); } }
        const sonuc = seriUygula(st, key, oklar, kim); yaz(A_GUN(), st); oynatSonuc(key, sonuc, st, done);
    }
    const cnAnlik = () => ({ gun: kopya(gun()) });
    function cnGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; if (D) { const q = gun(); D.atla(q.kr, q.bitti); } b(); } if (x.gun) yaz(A_GUN(), x.gun); _gost = null; _kilit = false; esitle(); }

    window.cnSahneKur = cnSahneKur; window.cnGuncelle = cnGuncelle; window.cnSeri = cnSeri; window.cnAnlik = cnAnlik; window.cnGeriYukle = cnGeriYukle;
    window.cnSporcu = (g, ad) => { const h = gun().hasar[g + '|' + ad]; return (h || 0) + ' güç'; };
    window._cnIc = { DEV, KRISTAL, yeniOyun, yeniDev, seriUygula, bekleyen, maksHesap, saldiriSay, gun, gec, durum: () => ({ kilit: _kilit, sade: _sade, d: D ? D.durum() : null }) };
})();
