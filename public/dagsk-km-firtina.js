/* ⛵ Fırtına Kupası (v604, 2026-12-22) — Karışık Sınıf oyunu. fr* önekli.
   Kullanıcı: "senden harika bir oyun istiyorum" (grafikli bir yarış sahnesi gösterip) → "okçulukla başka tür" → 3 taslaktan A · Fırtına Kupası.
   KURAL: her çocuğun yelkenlisi var; serinin puanı kadar mil ilerler. X = rüzgâr hamlesi (+14), 10 = +12, 9…1 = puanı, ıska = dalgaya çarpar (−2).
   Biri bitiş şamandırasını geçince yarış o tur herkes atana kadar sürer; kazanan, herkes aynı sayıda seri atınca en uzaktaki (adil bitiş).
   SAHNE (three r128): köşe gölgelendiricide dalgalı deniz (fresnel + köpük), yağmur, şimşek + gök gürültüsü, dönen fener huzmesi, başlangıç /
   bitiş şamandıraları, uzak adalar; tekneler dalgayla sallanır, köpük izi tek nokta bulutunda. Kamera seride atanın teknesine geçer.
   Kasmasın: deniz kamerayla kayan tek ağ, köpük / yağmur / şimşek birer çizim; yavaşsa piksel oranı düşer. Hız (Normal / Hızlı / Turbo) + ⏭ Geç. */
(function () {
    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const panel = () => el('km-oyun-panel-firtina');
    const RENK = ['#ff7a1a', '#2fa4dd', '#e8483f', '#8b5cf6', '#3fbf5f', '#ffd23a', '#ff6f9c', '#14b8a6', '#f2f2f2', '#8fb7ff', '#c98f62', '#b6f23a'];
    /* v616 "tekneler çok kötü, çeşitli seçilebilsin": 9 tekne (dagsk-km-firtina-tekne.js) + renk + yelken amblemi; sporcu başına kalıcı. Seçmeyene sıradaki tekne verilir. */
    const KIT = () => window.frTekneKit || null, A_TEKNE = 'dag_km_fr_tekne';
    function tekneOf(s) { const K = KIT(), i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); if (!K) return { t: '', r: RENK[i % RENK.length], a: '⭐' }; const v = (oku(A_TEKNE) || {})[s.g + '|' + s.ad] || {}, n = K.TEKNELER.length;
        return { t: K.TEKNELER.some((x) => x[0] === v.t) ? v.t : K.TEKNELER[i % n][0], r: K.RENKLER.indexOf(v.r) !== -1 ? v.r : K.RENKLER[(i + Math.floor(i / n) * 3) % K.RENKLER.length], a: K.AMBLEM.indexOf(v.a) !== -1 ? v.a : K.AMBLEM[(i * 3 + Math.floor(i / n)) % K.AMBLEM.length] }; }
    function tekneYaz(s, d) { const m = oku(A_TEKNE) || {}; m[s.g + '|' + s.ad] = Object.assign(tekneOf(s), d); yaz(A_TEKNE, m); }
    const renkOf = (s) => tekneOf(s).r;
    const ustYazi = (h) => { const n = parseInt(String(h).slice(1), 16), a = (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; return a < 120 ? '#fff' : '#111'; };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    const kopya = (x) => JSON.parse(JSON.stringify(x));

    /* ================================================================ kurallar (saf) */
    const BOY = [['kisa', 'Kısa', 60], ['orta', 'Orta', 100], ['uzun', 'Uzun', 160]];
    const A_GUN = () => 'dag_km_fr_' + konum(), A_AYAR = 'dag_km_fr_ayar', A_HIZ = 'dag_km_fr_hiz';
    const ayar = () => Object.assign({ boy: 'orta' }, oku(A_AYAR) || {});
    const hedefOf = (boy) => (BOY.find((b) => b[0] === boy) || BOY[1])[2];
    const norm = (v) => { v = String(v == null ? '' : v).trim().toUpperCase(); if (v === 'X') return 'X'; const n = Math.round(+v); return v === 'M' || !(n > 0) ? 'M' : String(Math.min(10, n)); };
    /* v615 "çok sade" → her tura hava kartı (1. tur sakin), 3 rüzgâr kapısı (+3 mil, yeni bölüm), en geride kalana yunus yardımı (+4), geçiş anı. */
    const HAVA = { sakin: ['🌙', 'Sakin gece', 'Kurallar normal'], arka: ['🌬️', 'Arka rüzgâr', '7, 8, 9 → +2 mil fazla'], dalga: ['🌊', 'Dev dalgalar', 'Iska −5 mil'], simsek: ['⚡', 'Şimşek turu', 'X +20 · 10 +15'], akinti: ['🧭', 'Akıntı', '1…6 → +2 mil fazla'] };
    const HAVA_SIRA = ['arka', 'dalga', 'simsek', 'akinti'];
    const KAPI = [0.25, 0.5, 0.75], KAPI_MIL = 3, YUNUS_MIL = 4;
    const BOLUM = [['⚓', 'Liman'], ['🪨', 'Kayalık Boğaz'], ['🗼', 'Fener Burnu'], ['🌪️', 'Fırtına Gözü']];
    const milOf = (v, h) => {
        if (v === 'X') return h === 'simsek' ? 20 : 14; if (v === '10') return h === 'simsek' ? 15 : 12; if (v === 'M') return h === 'dalga' ? -5 : -2;
        const n = +v || 0; return n + (h === 'arka' && n >= 7 ? 2 : 0) + (h === 'akinti' && n >= 1 && n <= 6 ? 2 : 0);
    };
    const tipOf = (v) => (v === 'X' ? 'hamle' : v === '10' ? 'guclu' : v === 'M' ? 'dalga' : +v >= 7 ? 'iyi' : 'az');
    // turun havası: 1. tur sakin; sonra yarışın tohumundan, art arda aynısı gelmez (kayıt gerekmez, geri al bozmaz)
    function havaOf(st, tur) { if (!(tur > 1)) return 'sakin'; let once = 'sakin', h = 'sakin'; const s = (st && st.tohum) | 0; for (let t = 2; t <= tur; t++) { const i = (Math.imul(s ^ Math.imul(t, 40503), 2654435761) >>> 0) % HAVA_SIRA.length; h = HAVA_SIRA[i]; if (h === once) h = HAVA_SIRA[(i + 1) % HAVA_SIRA.length]; once = h; } return h; }
    const bolumOf = (mil, hedef) => Math.max(0, Math.min(3, KAPI.filter((f) => mil >= f * hedef).length));
    function yeniYaris() { return { tarih: bugun(), mil: {}, atan: {}, bitti: false, hedef: hedefOf(ayar().boy), finis: {}, kazanan: [], kapi: {}, tohum: (Math.random() * 1e9) | 0 }; }
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.mil) st = yeniYaris(); if (!st.kapi) st.kapi = {}; return st; }
    const enCokSeri = (st, kim) => kim.reduce((m, k) => Math.max(m, st.atan[k] || 0), 0);
    const enAzSeri = (st, kim) => (kim.length ? kim.reduce((m, k) => Math.min(m, st.atan[k] || 0), 1e9) : 0);
    function siralama(st, kim) { return kim.map((k) => ({ k, mil: st.mil[k] || 0, seri: st.atan[k] || 0 })).sort((a, b) => b.mil - a.mil || a.k.localeCompare(b.k)); }
    // seri uygula: (yunus) + oklar (+ kapılar) → mil olayları; bitiş geçildi mi; herkes aynı sayıda seri attıysa ve biri finişteyse yarış biter
    function seriUygula(st, key, oklar, kim) {
        st.kapi = st.kapi || {}; const tur = (st.atan[key] || 0) + 1, hava = havaOf(st, tur), once = st.mil[key] || 0, kp = (st.kapi[key] || []).slice();
        const diger = kim.filter((k) => k !== key); let m = once; const ev = [];
        const gecilen = (a, b) => diger.filter((k) => { const o = st.mil[k] || 0; return o > 0 && o >= a && o < b; });
        const ekle = (e) => { const a = m; m = Math.max(0, m + e.d); e.m = m; e.gecti = e.d > 0 ? gecilen(a, m) : []; ev.push(e);
            KAPI.forEach((f, gi) => { const z = f * st.hedef; if (kp.indexOf(gi) === -1 && a < z && m >= z) { kp.push(gi); ekle({ v: 'kapı', d: KAPI_MIL, tip: 'kapi', kapi: gi }); } }); };
        if (tur > 1 && diger.length) { const lider = diger.reduce((x, k) => Math.max(x, st.mil[k] || 0), 0); if (diger.every((k) => (st.mil[k] || 0) > once) && lider - once >= Math.max(12, st.hedef * 0.15)) ekle({ v: 'yunus', d: YUNUS_MIL, tip: 'yunus' }); }
        oklar.forEach((v) => ekle({ v, d: milOf(v, hava), tip: tipOf(v) }));
        st.mil[key] = m; st.atan[key] = tur; st.kapi[key] = kp;
        const yeniFinis = once < st.hedef && m >= st.hedef; if (yeniFinis) st.finis[key] = st.atan[key];
        const k2 = kim.indexOf(key) === -1 ? kim.concat([key]) : kim, esit = enAzSeri(st, k2) === enCokSeri(st, k2), biri = k2.some((k) => (st.mil[k] || 0) >= st.hedef);
        if (esit && biri && !st.bitti) { st.bitti = true; const l = siralama(st, k2); st.kazanan = l.filter((x) => x.mil === l[0].mil).map((x) => x.k); }
        return { ev, yeniFinis, bitti: st.bitti, once, sonra: m, tur, hava };
    }

    /* ================================================================ ses (dagsk-ses.js ses düzeyini kendiliğinden uygular) */
    let AC = null;
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function gurultu(sure, f0, f1, hacim, tip) {
        const c = ac(); if (!c) return; const n = Math.floor(c.sampleRate * sure), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = b; f.type = tip || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + sure);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hacim, t + Math.min(0.08, sure / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + sure + 0.05);
    }
    function nota(fr, sure, tip, gec) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (gec || 0); o.type = tip || 'triangle'; o.frequency.setValueAtTime(fr, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.05); }
    const SES = { hamle: () => { gurultu(1.1, 300, 2400, 0.5, 'bandpass'); [523, 659, 784].forEach((f, i) => nota(f, 0.25, 'triangle', i * 0.07)); }, guclu: () => gurultu(0.8, 400, 1800, 0.35, 'bandpass'), iyi: () => gurultu(0.6, 900, 300, 0.25), az: () => gurultu(0.4, 700, 200, 0.18), dalga: () => { gurultu(0.7, 1200, 120, 0.5); nota(110, 0.4, 'sine'); }, gok: () => gurultu(2.6, 220, 40, 0.7), finis: () => [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, 0.4, 'triangle', i * 0.12)), korna: () => { nota(196, 0.9, 'sawtooth'); nota(247, 0.9, 'sawtooth', 0.05); },
        kapi: () => { gurultu(0.9, 500, 2600, 0.3, 'bandpass'); [659, 880, 1175].forEach((f, i) => nota(f, 0.3, 'sine', i * 0.09)); }, yunus: () => { [1397, 1760, 1568, 2093].forEach((f, i) => nota(f, 0.12, 'triangle', i * 0.09)); gurultu(0.5, 1500, 300, 0.25); },
        gecti: () => gurultu(0.7, 300, 3000, 0.3, 'highpass'), tur: () => { nota(392, 0.25, 'square'); nota(523, 0.4, 'square', 0.18); }, fisek: () => gurultu(0.5, 2400, 200, 0.22) };

    /* ================================================================ 3B sahne */
    let D = null, _kurNo = 0, _sade = false, _kilit = false, _bitir = null;
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']];
    function hizOku() { try { const v = +localStorage.getItem(A_HIZ); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return 1; }
    function webglVar() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'); }
    const L = 260; // bitiş çizgisi z = −L (mil → z: mil / hedef × L)
    function dunyaKur(kap) {
        const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, C = (h) => new T.Color(h);
        const rn = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); rn.outputEncoding = T.sRGBEncoding; rn.toneMapping = T.ACESFilmicToneMapping; rn.toneMappingExposure = 1.05;
        let pr = Math.min(devicePixelRatio || 1, 1.25); rn.setPixelRatio(pr); rn.domElement.className = 'fr-tuval'; kap.insertBefore(rn.domElement, kap.firstChild);
        const S = new T.Scene(), cam = new T.PerspectiveCamera(55, 1, 0.1, 3000); const SIS = C('#2a3644').convertSRGBToLinear(); S.fog = new T.FogExp2(SIS.getHex(), 0.0068);
        let rs = 11; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
        const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
        const parilti = tuval(64, 64, (g) => { const z = g.createRadialGradient(32, 32, 0, 32, 32, 32); z.addColorStop(0, 'rgba(255,255,255,1)'); z.addColorStop(0.25, 'rgba(255,255,255,.6)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(0, 0, 64, 64); });
        const isik = (c, s, op) => { const m = new T.Sprite(new T.SpriteMaterial({ map: parilti, color: C(c), blending: T.AdditiveBlending, depthWrite: false, transparent: true, opacity: op == null ? 1 : op })); m.scale.set(s, s, 1); return m; };
        // gök
        const gokM = new T.MeshBasicMaterial({ map: tuval(16, 512, (g, w, h) => { const z = g.createLinearGradient(0, 0, 0, h); [[0, '#0b1220'], [0.42, '#1d2a3c'], [0.5, '#3a4a5c'], [0.52, '#202b38'], [1, '#05080c']].forEach((c) => z.addColorStop(c[0], c[1])); g.fillStyle = z; g.fillRect(0, 0, w, h); }), side: T.BackSide, fog: false });
        const gok = new T.Mesh(new T.SphereGeometry(2400, 32, 16), gokM); S.add(gok);
        const hemi = new T.HemisphereLight(0x8fa8c8, 0x0a1018, 0.6), ay = new T.DirectionalLight(0xbfd2ff, 0.9); ay.position.set(-40, 80, -60); S.add(hemi, ay);
        // deniz: kamerayla kayan tek ağ; dalga dünya koordinatından (kayınca desen bozulmaz)
        const DN = 700, DG = 150, adim = DN / DG, U = { uT: { value: 0 }, uA: { value: 1 } };
        const dz = new T.PlaneGeometry(DN, DN, DG, DG); dz.rotateX(-PI / 2);
        const DALGA = 'uniform float uA; float dlg(vec2 q, float t){ return uA*(1.2*sin(dot(q,vec2(.958,.287))*.08 + t*1.3) + .6*sin(dot(q,vec2(-.371,.928))*.13 + t*1.7) + .22*sin(dot(q,vec2(.759,-.651))*.31 + t*2.6) + .08*sin(dot(q,vec2(-.981,-.196))*.6 + t*3.4)); }';
        const dm = new T.ShaderMaterial({ fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, U]),
            vertexShader: 'uniform float uT; varying float vH; varying vec3 vP; varying vec3 vN;\n#include <fog_pars_vertex>\n' + DALGA + '\nvoid main(){ vec3 w = (modelMatrix*vec4(position,1.)).xyz; float h = dlg(w.xz,uT), e = .6; float hx = dlg(w.xz+vec2(e,0.),uT), hz = dlg(w.xz+vec2(0.,e),uT); vN = normalize(vec3(-(hx-h)/e,1.,-(hz-h)/e)); vH = h; vec3 p = position; p.y += h; vP = w + vec3(0.,h,0.); vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;\n#include <fog_vertex>\n}',
            fragmentShader: 'uniform float uA; varying float vH; varying vec3 vP; varying vec3 vN;\n#include <fog_pars_fragment>\nvoid main(){ vec3 v = normalize(cameraPosition - vP); float fr = pow(1.-max(dot(v,vN),0.),3.); vec3 c = mix(vec3(.02,.07,.1), vec3(.07,.2,.25), clamp(vH*.3+.5,0.,1.)); c = mix(c, vec3(.28,.36,.45), fr*.85); vec3 l = normalize(vec3(-.4,.8,-.6)); float sp = pow(max(dot(reflect(-l,vN),v),0.),90.); c += vec3(.75,.85,1.)*sp*.9; c = mix(c, vec3(.82,.88,.92), smoothstep(1.3*uA,1.9*uA,vH)*.8); gl_FragColor = vec4(c,1.);\n#include <fog_fragment>\n}' });
        dm.uniforms.uT = U.uT; dm.uniforms.uA = U.uA; // merge kopyalar: dalga zamanı / yüksekliği gerçekten gölgelendiriciye gitsin
        const deniz = new T.Mesh(dz, dm); S.add(deniz);
        const dlgJS = (x, z, t) => U.uA.value * (1.2 * Math.sin((x * 0.958 + z * 0.287) * 0.08 + t * 1.3) + 0.6 * Math.sin((-x * 0.371 + z * 0.928) * 0.13 + t * 1.7) + 0.22 * Math.sin((x * 0.759 - z * 0.651) * 0.31 + t * 2.6));
        // fener (yolun yarısında, sağda) + dönen huzme
        const fx = 78, fz = -L * 0.55, fen = new T.Group(); fen.position.set(fx, 0, fz); S.add(fen);
        fen.add(new T.Mesh(new T.CylinderGeometry(2.4, 3.8, 30, 16), new T.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.8 }))); fen.children[0].position.y = 15;
        for (let i = 0; i < 3; i++) { const b = new T.Mesh(new T.CylinderGeometry(2.95 - i * 0.38, 3.15 - i * 0.38, 2.6, 16), new T.MeshStandardMaterial({ color: 0xc0392b })); b.position.y = 5 + i * 9; fen.add(b); }
        const kaya = new T.Mesh(new T.DodecahedronGeometry(9, 0), new T.MeshStandardMaterial({ color: 0x2a2f36, roughness: 1, flatShading: true })); kaya.scale.set(1.3, 0.45, 1.1); fen.add(kaya);
        const fl = isik('#fff3c4', 22); fl.position.y = 31; fen.add(fl);
        const huzmeP = new T.Group(); huzmeP.position.y = 31; fen.add(huzmeP);
        const hz = new T.Mesh(new T.ConeGeometry(12, 200, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff1c0, transparent: true, opacity: 0.08, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, fog: false })); hz.rotation.z = PI / 2; hz.position.x = -100; huzmeP.add(hz);
        // şamandıralar: başlangıç (kırmızı / yeşil), bitiş (sarı, yanıp söner) + damalı pankart
        const samM = (c) => new T.MeshStandardMaterial({ color: C(c), roughness: 0.5, emissive: C(c), emissiveIntensity: 0.25 });
        const samandira = (x, z, c, s) => { const g = new T.Group(); const gv = new T.Mesh(new T.CylinderGeometry(0.9 * s, 1.3 * s, 2.6 * s, 12), samM(c)); gv.position.y = 0.6 * s; g.add(gv); const ts = isik(c, 5 * s, 0.9); ts.position.y = 2.6 * s; g.add(ts); g.position.set(x, 0, z); g.userData.ts = ts; S.add(g); return g; };
        const sam = [samandira(-34, 6, '#e8483f', 1), samandira(34, 6, '#3fbf5f', 1), samandira(-36, -L, '#ffd23a', 1.6), samandira(36, -L, '#ffd23a', 1.6)];
        const pank = new T.Mesh(new T.PlaneGeometry(72, 5), new T.MeshBasicMaterial({ map: tuval(512, 36, (g, w, h) => { for (let x = 0; x < w; x += 18) for (let y = 0; y < h; y += 18) { g.fillStyle = ((x + y) / 18) % 2 ? '#111' : '#fff'; g.fillRect(x, y, 18, 18); } g.fillStyle = '#ffd23a'; g.font = '900 26px system-ui'; g.textAlign = 'center'; g.fillText('🏁 FİNİŞ', w / 2, 27); }), side: T.DoubleSide, transparent: true, opacity: 0.92 }));
        pank.position.set(0, 9, -L); S.add(pank); [-36, 36].forEach((x) => { const d = new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 9, 8), new T.MeshStandardMaterial({ color: 0x333a44 })); d.position.set(x, 4.5, -L); S.add(d); });
        // uzak adalar
        for (let i = 0; i < 9; i++) { const a = new T.Mesh(new T.ConeGeometry(30 + rnd() * 50, 14 + rnd() * 26, 7), new T.MeshStandardMaterial({ color: 0x06090d, roughness: 1, flatShading: true })); a.position.set((i % 2 ? 1 : -1) * (220 + rnd() * 220), 2, 40 - i * 80 - rnd() * 60); S.add(a); }
        /* ---- v615 rota: Liman (iskele, evler, seyirci) → Kayalık Boğaz (kayalar) → Fener Burnu → Fırtına Gözü → rıhtım. Hepsi birkaç çizim. */
        const mt = new T.Matrix4(), q4 = new T.Quaternion(), eu = new T.Euler(), sc = V(1, 1, 1), ps = V(0, 0, 0);
        const KAYA_N = 30, kayaIM = new T.InstancedMesh(new T.DodecahedronGeometry(1, 0), new T.MeshStandardMaterial({ color: 0x1b2129, roughness: 1, flatShading: true }), KAYA_N), kayaYer = [];
        for (let i = 0; i < KAYA_N; i++) { const yan = i % 2 ? 1 : -1, x = yan * (50 + rnd() * 46), z = -L * (0.26 + rnd() * 0.23), s = 3 + rnd() * 7; ps.set(x, s * 0.12, z); eu.set(rnd() * 3, rnd() * 3, rnd() * 3); q4.setFromEuler(eu); sc.set(s * (1 + rnd() * 0.6), s * (0.55 + rnd() * 0.5), s); mt.compose(ps, q4, sc); kayaIM.setMatrixAt(i, mt); kayaYer.push([x, z, s]); }
        kayaIM.frustumCulled = false; S.add(kayaIM);
        const pencere = tuval(64, 64, (g) => { g.fillStyle = '#0d1117'; g.fillRect(0, 0, 64, 64); for (let x = 0; x < 4; x++) for (let y = 0; y < 4; y++) { g.fillStyle = rnd() < 0.55 ? (rnd() < 0.5 ? '#ffcf7a' : '#ffe8b5') : '#141a22'; g.fillRect(4 + x * 15, 4 + y * 15, 9, 10); } });
        const EV_N = 24, evIM = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), new T.MeshStandardMaterial({ color: 0x2b313a, roughness: 0.9, map: pencere, emissive: 0xffffff, emissiveMap: pencere, emissiveIntensity: 0.85 }), EV_N);
        for (let i = 0; i < EV_N; i++) { const bas = i < 12, yan = bas ? (i < 9 ? -1 : 1) : (i % 2 ? 1 : -1), w = 8 + rnd() * 9, h = 7 + rnd() * 14, d = 8 + rnd() * 6; const x = yan * (bas ? 62 + (i % 3) * 16 + rnd() * 6 : 52 + rnd() * 60), z = bas ? 58 - (i % 9) * 8 - rnd() * 4 : -L - 40 - rnd() * 30; ps.set(x, h / 2, z); eu.set(0, rnd() * 0.6, 0); q4.setFromEuler(eu); sc.set(w, h, d); mt.compose(ps, q4, sc); evIM.setMatrixAt(i, mt); }
        evIM.frustumCulled = false; S.add(evIM);
        const tasM = new T.MeshStandardMaterial({ color: 0x3a3530, roughness: 0.95 });
        const iskele = new T.Mesh(new T.BoxGeometry(6, 1.6, 54), tasM); iskele.position.set(-46, 0.5, 26); S.add(iskele);
        const rihtim = new T.Mesh(new T.BoxGeometry(170, 2.2, 12), tasM); rihtim.position.set(0, 0.8, -L - 34); S.add(rihtim);
        // seyirci: iskelede ve rıhtımda (tek nokta bulutu, renkli), sevinçte zıplar
        const kisiT = tuval(64, 64, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 18, 11, 0, 7); g.fill(); g.beginPath(); g.ellipse(32, 52, 19, 18, 0, Math.PI, 0); g.fill(); g.fillRect(13, 51, 38, 13); });
        const SY_N = 360, syP = new Float32Array(SY_N * 3), syC = new Float32Array(SY_N * 3), syY = [], syF = [], RENKLER = ['#ff7a1a', '#2fa4dd', '#e8483f', '#ffd23a', '#3fbf5f', '#ff6f9c', '#f2f2f2', '#8b5cf6'];
        for (let i = 0; i < SY_N; i++) { const rh = i >= 120; const x = rh ? -78 + rnd() * 156 : -46 + (rnd() - 0.5) * 4.5, z = rh ? -L - 31 - rnd() * 5 : 2 + rnd() * 48, y = rh ? 3.1 : 2.4; syP.set([x, y, z], i * 3); syY.push(y); syF.push(rnd() * 6.3); const c = C(RENKLER[i % RENKLER.length]); syC.set([c.r, c.g, c.b], i * 3); }
        const syG = new T.BufferGeometry(); syG.setAttribute('position', new T.BufferAttribute(syP, 3)); syG.setAttribute('color', new T.BufferAttribute(syC, 3));
        const seyirci = new T.Points(syG, new T.PointsMaterial({ size: 1.9, map: kisiT, vertexColors: true, transparent: true, alphaTest: 0.4 })); seyirci.frustumCulled = false; S.add(seyirci);
        // fenerler: iskele, rıhtım, kapılar (tek nokta bulutu)
        const fnr = []; for (let z = 50; z > 0; z -= 7) fnr.push([-43.5, 4.2, z]); for (let x = -80; x <= 80; x += 14) fnr.push([x, 5, -L - 28.5]);
        const fnP = new Float32Array(fnr.length * 3); fnr.forEach((f, i) => fnP.set(f, i * 3)); const fnG = new T.BufferGeometry(); fnG.setAttribute('position', new T.BufferAttribute(fnP, 3));
        S.add(Object.assign(new T.Points(fnG, new T.PointsMaterial({ size: 5, map: parilti, color: 0xffd9a0, transparent: true, blending: T.AdditiveBlending, depthWrite: false })), { frustumCulled: false }));
        // rüzgâr kapıları: 6 direk (tek çizim), tepede ışıklar (tek çizim), 3 pankart; geçince parlar
        const kapiIM = new T.InstancedMesh(new T.CylinderGeometry(0.5, 0.7, 20, 10), new T.MeshStandardMaterial({ color: 0x9fdcff, emissive: 0x2a8fd0, emissiveIntensity: 0.6, roughness: 0.4 }), 6);
        const kiP = new Float32Array(18), kiC = new Float32Array(18), kParla = [0, 0, 0];
        KAPI.forEach((f, gi) => [-38, 38].forEach((x, s) => { ps.set(x, 10, -L * f); q4.identity(); sc.set(1, 1, 1); mt.compose(ps, q4, sc); kapiIM.setMatrixAt(gi * 2 + s, mt); kiP.set([x, 20.6, -L * f], (gi * 2 + s) * 3); }));
        kapiIM.frustumCulled = false; S.add(kapiIM);
        const kiG = new T.BufferGeometry(); kiG.setAttribute('position', new T.BufferAttribute(kiP, 3)); kiG.setAttribute('color', new T.BufferAttribute(kiC, 3));
        const kapiIsik = new T.Points(kiG, new T.PointsMaterial({ size: 9, map: parilti, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false })); kapiIsik.frustumCulled = false; S.add(kapiIsik);
        const kapiPank = KAPI.map((f, gi) => { const b = BOLUM[gi + 1]; const m = new T.Mesh(new T.PlaneGeometry(76, 5.2), new T.MeshBasicMaterial({ map: tuval(640, 44, (g, w, h) => { g.fillStyle = 'rgba(8,30,48,.85)'; g.fillRect(0, 0, w, h); g.fillStyle = '#7ee2ff'; g.fillRect(0, 0, w, 3); g.fillRect(0, h - 3, w, 3); g.fillStyle = '#fff'; g.font = '900 26px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('🌬️ RÜZGÂR KAPISI +' + KAPI_MIL + '  ·  ' + b[0] + ' ' + b[1].toLocaleUpperCase('tr-TR'), w / 2, h / 2 + 1); }), side: T.DoubleSide, transparent: true, opacity: 0.7 })); m.position.set(0, 18, -L * f); S.add(m); return m; });
        // rüzgâr çizgileri (hamlede ve arka rüzgârda)
        const RZ_N = 170, rzP = new Float32Array(RZ_N * 6), rz = []; for (let i = 0; i < RZ_N; i++) rz.push({ x: (rnd() - 0.5) * 90, y: 1 + rnd() * 16, z: -rnd() * 140, h: 0.6 + rnd() });
        const rzG = new T.BufferGeometry(); rzG.setAttribute('position', new T.BufferAttribute(rzP, 3)); const rzM = new T.LineBasicMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false });
        const ruzgar = new T.LineSegments(rzG, rzM); ruzgar.frustumCulled = false; S.add(ruzgar); let rzGuc = 0;
        // havai fişek (kazanınca)
        const HF_N = 700, hfP = new Float32Array(HF_N * 3), hfC = new Float32Array(HF_N * 3), hf = []; for (let i = 0; i < HF_N; i++) { hfP.set([0, -80, 0], i * 3); hf.push({ t: 9, x: 0, y: -80, z: 0, vx: 0, vy: 0, vz: 0 }); }
        const hfG = new T.BufferGeometry(); hfG.setAttribute('position', new T.BufferAttribute(hfP, 3)); hfG.setAttribute('color', new T.BufferAttribute(hfC, 3));
        const fisek = new T.Points(hfG, new T.PointsMaterial({ size: 1.6, map: parilti, vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); fisek.frustumCulled = false; S.add(fisek);
        let hfi = 0; function patlat(x, y, z, renk) { const c = C(renk), n = 70; for (let q = 0; q < n; q++) { const k = hf[hfi], a = rnd() * 6.283, b = Math.acos(2 * rnd() - 1), v = 9 + rnd() * 5; Object.assign(k, { t: 0, x, y, z, vx: Math.sin(b) * Math.cos(a) * v, vy: Math.cos(b) * v, vz: Math.sin(b) * Math.sin(a) * v }); hfC.set([c.r, c.g, c.b], hfi * 3); hfi = (hfi + 1) % HF_N; } hfG.attributes.color.needsUpdate = true; SES.fisek(); }
        function izAt(x, y, z, renk) { const c = C(renk); Object.assign(hf[hfi], { t: 0.6, x, y, z, vx: (rnd() - 0.5) * 1.6, vy: 2 + rnd() * 2.2, vz: 1.5 + rnd() * 2 }); hfC.set([c.r, c.g, c.b], hfi * 3); hfi = (hfi + 1) % HF_N; } // teknenin kendi ışıklı izi
        // yunuslar (geride kalana yardım; arada bir liderin yanında)
        const yunusM = new T.MeshStandardMaterial({ color: 0x6f8ea8, roughness: 0.35, metalness: 0.1 }), yunusG = new T.SphereGeometry(1, 12, 8), yuzgecG = new T.ConeGeometry(0.32, 1.1, 6);
        const yunuslar = [0, 1, 2].map(() => { const g = new T.Group(), b = new T.Mesh(yunusG, yunusM); b.scale.set(0.62, 0.55, 2.1); g.add(b); const y = new T.Mesh(yuzgecG, yunusM); y.position.set(0, 0.6, 0.2); y.rotation.x = -0.5; g.add(y); g.visible = false; S.add(g); return { g, t: 9, x: 0, z: 0, ger: 0 }; });
        let yunusSay = 14, cosku = 0, kfT = 0, havaId = 'sakin', aHedef = 0.75;
        function yunusAt(j) { yunuslar.forEach((y, i) => { Object.assign(y, { t: -i * 0.3, j, ox: (i % 2 ? 4.6 : -4.6) + (rnd() - 0.5), oz: 4 + i * 2.6 }); }); }
        function havaAyarla(id) { havaId = HAVA[id] ? id : 'sakin'; aHedef = havaId === 'dalga' ? 1.55 : havaId === 'sakin' ? 0.75 : 1; }
        // şimşek
        const simM = new T.LineBasicMaterial({ color: 0xe8f0ff, fog: false, transparent: true, opacity: 0 }), simG = new T.BufferGeometry().setFromPoints(Array.from({ length: 16 }, () => V(0, 0, 0))), sim = new T.Line(simG, simM); sim.frustumCulled = false; S.add(sim);
        let simT = -9, simSonra = 6 + rnd() * 8;
        function simsek(z0) { const p = simG.attributes.position; let x = (rnd() - 0.5) * 300, y = 260, z = z0 - 300 - rnd() * 200; for (let i = 0; i < 16; i++) { p.setXYZ(i, x, y, z); x += (rnd() - 0.5) * 40; y -= 17; z += (rnd() - 0.5) * 12; } p.needsUpdate = true; simT = 0; setTimeout(SES.gok, 500 + rnd() * 900); }
        // yağmur: kamerayla gelen tek çizgi kümesi, karede aşağı kayar
        const YN = 4200, ya = new Float32Array(YN * 6); for (let i = 0; i < YN; i++) { const x = (rnd() - 0.5) * 120, y = rnd() * 60, z = 30 - rnd() * 150; ya.set([x, y, z, x + 0.25, y - 1.6, z + 0.2], i * 6); }
        const yg = new T.BufferGeometry(); yg.setAttribute('position', new T.BufferAttribute(ya, 3)); const yag = new T.LineSegments(yg, new T.LineBasicMaterial({ color: 0xa9bccf, transparent: true, opacity: 0.33 })); yag.frustumCulled = false; S.add(yag);
        // köpük: bütün teknelerin izi tek nokta bulutu
        const KN = 900, kp = new Float32Array(KN * 3), kv = []; for (let i = 0; i < KN; i++) { kp.set([0, -50, 0], i * 3); kv.push({ t: 99, x: 0, y: -50, z: 0, vx: 0, vy: 0, vz: 0 }); }
        const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.BufferAttribute(kp, 3)); const kopuk = new T.Points(kg, new T.PointsMaterial({ size: 1.1, color: 0xdfe9f2, map: parilti, transparent: true, opacity: 0.55, depthWrite: false })); kopuk.frustumCulled = false; S.add(kopuk);
        let ki = 0; function kopukAt(x, y, z, vx, vy, vz) { const k = kv[ki]; ki = (ki + 1) % KN; Object.assign(k, { t: 0, x, y, z, vx, vy, vz }); }
        // tekneler
        const yaziT = (m, r) => tuval(256, 72, (g, w, h) => { g.fillStyle = 'rgba(12,14,18,.82)'; g.beginPath(); g.roundRect ? g.roundRect(4, 6, w - 8, h - 12, 22) : g.rect(4, 6, w - 8, h - 12); g.fill(); g.fillStyle = r; g.fillRect(14, 18, 10, h - 36); g.fillStyle = '#fff'; g.font = '800 38px system-ui'; g.textBaseline = 'middle'; g.fillText(m.slice(0, 10), 34, h / 2 + 2); });
        const KT = KIT().fabrika(T), arkaI = new T.DirectionalLight(0xffe9cf, 0.75); S.add(arkaI, arkaI.target); // kameranın arkasından yumuşak ışık: tekneler gecede solmasın
        const tekne = []; let N = 0;
        function tekneKur(i) {
            const g = new T.Group(), ad = new T.Sprite(new T.SpriteMaterial({ fog: false, depthTest: false, transparent: true })); ad.scale.set(6.4, 1.8, 1); ad.position.y = 10.2; ad.renderOrder = 5; g.add(ad);
            g.visible = false; S.add(g); return { g, m: null, sec: '', tur: '', ad, x: 0, z: 0, hz: 0, hedefZ: 0, yalpa: 0, hamle: 0, key: '', i };
        }
        for (let i = 0; i < 12; i++) tekne.push(tekneKur(i));
        const xOf = (j, n) => (j - (n - 1) / 2) * Math.min(8, 72 / Math.max(1, n));
        let hedef = 100;
        function esitle(st, kisiler) { // kisiler: [{key, ad, r}]
            hedef = st.hedef; N = Math.min(12, kisiler.length);
            tekne.forEach((t, j) => { const k = kisiler[j]; t.g.visible = !!k && j < N; if (!k) return; t.x = xOf(j, N); const mil = st.mil[k.key] || 0; t.hedefZ = -Math.min(1.08, mil / hedef) * L; if (t.key !== k.key) { t.z = t.hedefZ; t.key = k.key; } const sec = [k.t, k.r, k.a].join('|'); if (t.sec !== sec) { t.sec = sec; if (t.m) t.m.at(); t.m = KT.kur(k.t, k.r, k.a); t.tur = k.t; t.g.add(t.m.g); } t.m.g.scale.setScalar(N > 8 ? 0.88 : 1); if (t.adY !== k.ad + k.r) { t.adY = k.ad + k.r; if (t.ad.material.map) t.ad.material.map.dispose(); t.ad.material.map = yaziT(k.ad, k.r); t.ad.material.needsUpdate = true; } });
        }
        // kamera
        let odak = -1, mod = 'genel', sarsinti = 0, kutla = 0; const kP = V(0, 16, 40), kB = V(0, 2, -30), hP = V(0, 0, 0), hB = V(0, 0, 0);
        let sagP = 0, altP = 0; function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; rn.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 0.9 ? 68 : 55; if (sagP || altP) cam.setViewOffset(w, h, sagP / 2, altP / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
        function alan(s, a) { if (Math.abs(s - sagP) < 2 && Math.abs(a - altP) < 2) return; sagP = s; altP = a; boyut(); }
        let raf = 0, son = 0, zmn = 0, HZ = 1, kapali = false, ort = 0, say = 0;
        function kare(z) {
            if (kapali) return; raf = requestAnimationFrame(kare); const ham = son ? Math.min(0.1, (z - son) / 1000) : 0.016; son = z; if (kap.offsetParent === null) return; zmn += ham; U.uT.value = zmn;
            if (ham < 0.25) { ort += ham; if (++say >= 40) { const o = ort / say; ort = say = 0; if (o > 0.04 && pr > 0.7) { pr = Math.max(0.7, pr - 0.15); rn.setPixelRatio(pr); boyut(); } } }
            // tekneler: hedefe süzülür, dalgayla sallanır, ilerlerken köpük
            const vis = tekne.filter((t) => t.g.visible); let lider = 0;
            vis.forEach((t) => { const fark = t.hedefZ - t.z, hiz = Math.abs(fark) > 0.05 ? fark * Math.min(1, ham * 2.2 * HZ) : 0; t.z += hiz; lider = Math.min(lider, t.z); t.hamle = Math.max(0, t.hamle - ham * 1.5); t.yalpa = Math.max(0, t.yalpa - ham * 1.2);
                const h = dlgJS(t.x, t.z, zmn), hn = dlgJS(t.x, t.z - 3, zmn), hy = dlgJS(t.x + 1.5, t.z, zmn); t.g.position.set(t.x, h * 0.8 + 0.2, t.z); t.g.rotation.x = (hn - h) * 0.12 - t.hamle * 0.18; t.g.rotation.z = (hy - h) * 0.2 + Math.sin(zmn * 7) * 0.35 * t.yalpa + 0.03;
                if (t.m) { t.m.yel.scale.z = 1 + Math.sin(zmn * 1.7 + t.i) * 0.14 + t.hamle * 0.55; t.m.yel.rotation.y = Math.sin(zmn * 0.9 + t.i) * 0.07; t.m.ym.emissiveIntensity = 0.34 + t.hamle * 0.5; }
                const sp = Math.abs(hiz) / Math.max(ham, 0.001); if (sp > 1 || t.hamle > 0.2) for (let q = 0; q < (t.hamle > 0.3 ? 6 : 2); q++) kopukAt(t.x + (rnd() - 0.5) * 2.2, 0.6, t.z + 3, (rnd() - 0.5) * 2, 1 + rnd() * (2 + t.hamle * 5), 2 + rnd() * 3);
                if (sp > 1.5 || t.hamle > 0.2) { const iz = KIT().IZ[t.tur] || ['#ffe14d']; for (let q = 0; q < (t.hamle > 0.3 ? 3 : 1); q++) izAt(t.x + (rnd() - 0.5) * 2.6, 0.9 + rnd() * 1.6, t.z + 3.6, iz[(rnd() * iz.length) | 0]); }
                if (t.yalpa > 0.5) for (let q = 0; q < 5; q++) kopukAt(t.x + (rnd() - 0.5) * 3, 1, t.z - 3, (rnd() - 0.5) * 6, 3 + rnd() * 5, (rnd() - 0.5) * 4); });
            const p = kg.attributes.position; kv.forEach((k, i) => { if (k.t > 3) return; k.t += ham; k.vy -= 9 * ham; k.x += k.vx * ham; k.y = Math.max(-1, k.y + k.vy * ham); k.z += k.vz * ham; p.setXYZ(i, k.x, k.t > 2.6 ? -50 : k.y, k.z); }); p.needsUpdate = true;
            // kamera hedefi
            const ot = odak >= 0 ? tekne[odak] : null;
            if (kutla) { const w = tekne[kutla - 1] || vis[0]; const a = zmn * 0.35; hP.set(w.x + Math.sin(a) * 18, 7, w.z + Math.cos(a) * 18); hB.set(w.x, 4, w.z); }
            else if (mod === 'tanit' && ot) { hP.set(ot.x + 6.5, 5.6, ot.z - 14); hB.set(ot.x - 0.5, 3.6, ot.z); }
            else if (mod === 'seri' && ot) { hP.set(ot.x + 5.6, 5.4, ot.z + 14.5); hB.set(ot.x - 1.5, 2.6, ot.z - 26); }
            else { const zs = vis.map((t) => t.z).sort((a, b) => b - a), son2 = zs.length ? zs[0] : 0, orta = zs.length ? zs[(zs.length - 1) >> 1] : 0, cz = Math.min(son2 + 17 + N * 1.3, orta + 125); hP.set(7 + N * 0.4, 5.5 + N * 0.35, cz); hB.set(-2, 2.2, Math.max(lider, cz - 110) + (cz - lider > 40 ? 0 : -25)); } // v615: en geride kalan kameranın önünde kalsın
            const q = 1 - Math.exp(-ham * 2.4); kP.lerp(hP, q); kB.lerp(hB, q); cam.position.copy(kP); if (sarsinti > 0) { sarsinti = Math.max(0, sarsinti - ham * 2); cam.position.x += (rnd() - 0.5) * sarsinti; cam.position.y += (rnd() - 0.5) * sarsinti * 0.6; } cam.lookAt(kB);
            arkaI.position.set(cam.position.x + 6, cam.position.y + 12, cam.position.z + (mod === 'tanit' ? -6 : 10)); arkaI.target.position.copy(kB); arkaI.target.updateMatrixWorld();
            // dünya kamerayla: deniz, yağmur
            deniz.position.set(Math.round(cam.position.x / adim) * adim, 0, Math.round((cam.position.z - 180) / adim) * adim); gok.position.copy(cam.position);
            yag.position.set(cam.position.x, -((zmn * 26) % 30) + cam.position.y - 20, cam.position.z);
            huzmeP.rotation.y = zmn * 0.6; sam.forEach((s, i) => { s.userData.ts.material.opacity = i >= 2 ? 0.5 + 0.5 * Math.abs(Math.sin(zmn * 3)) : 0.85; s.position.y = dlgJS(s.position.x, s.position.z, zmn) * 0.7; });
            // şimşek
            // v615: hava (dalga yüksekliği, yağmur), son bölümde fırtına koyulaşır, rüzgâr çizgileri, kapılar, kayalarda köpük, seyirci, fişek, yunus
            U.uA.value += (aHedef - U.uA.value) * Math.min(1, ham * 0.8);
            const bol = Math.max(0, Math.min(1.1, -cam.position.z / L)), goz = bol > 0.7 ? Math.min(1, (bol - 0.7) / 0.15) : 0;
            S.fog.density = 0.0068 + goz * 0.0026; yag.material.opacity = (havaId === 'sakin' ? 0.2 : 0.33) + goz * 0.16;
            const rzH = Math.max(havaId === 'arka' ? 0.28 : 0, vis.reduce((a, t) => Math.max(a, t.hamle), 0) * 0.75); rzGuc += (rzH - rzGuc) * Math.min(1, ham * 4); rzM.opacity = rzGuc;
            if (rzGuc > 0.02) { const P = rzG.attributes.position; rz.forEach((r, i) => { r.z -= ham * (55 + r.h * 45) * (0.6 + rzGuc); if (r.z < -140) r.z += 150; const x = cam.position.x + r.x, z = cam.position.z + r.z; P.setXYZ(i * 2, x, r.y, z); P.setXYZ(i * 2 + 1, x, r.y, z + 4 + r.h * 5); }); P.needsUpdate = true; }
            for (let gi = 0; gi < 3; gi++) { kParla[gi] = Math.max(0, kParla[gi] - ham * 0.6); const n = 0.55 + 0.45 * Math.abs(Math.sin(zmn * 2 + gi)), pa = kParla[gi]; for (let s = 0; s < 2; s++) kiC.set([0.2 * n + pa, 0.55 * n + pa * 0.6, 0.8 * n + pa * 0.3], (gi * 2 + s) * 3); const yak = Math.min(1, Math.abs(cam.position.z + L * KAPI[gi]) / 30); kapiPank[gi].material.opacity = (0.62 + pa * 0.38) * (0.15 + 0.85 * yak); }
            kiG.attributes.color.needsUpdate = true;
            if (rnd() < 0.6) { const k = kayaYer[(rnd() * KAYA_N) | 0]; if (Math.abs(k[1] - cam.position.z) < 140) kopukAt(k[0] + (rnd() - 0.5) * k[2] * 2.2, 0.3, k[1] + (rnd() - 0.5) * k[2] * 2.2, (rnd() - 0.5) * 2, 1.5 + rnd() * 2.5 * U.uA.value, (rnd() - 0.5) * 2); }
            cosku = Math.max(kutla ? 0.7 : 0, cosku - ham * 0.35); const sP = syG.attributes.position; for (let i = 0; i < SY_N; i++) sP.setY(i, syY[i] + Math.max(0, Math.sin(zmn * (5 + cosku * 5) + syF[i])) * (0.1 + cosku * 1.1)); sP.needsUpdate = true;
            if (kutla) { kfT -= ham; if (kfT <= 0) { const w = tekne[kutla - 1] || vis[0]; if (w) patlat(w.x + (rnd() - 0.5) * 50, 16 + rnd() * 14, w.z - 14 - rnd() * 24, RENKLER[(rnd() * RENKLER.length) | 0]); kfT = 0.45 + rnd() * 0.55; } }
            const hP2 = hfG.attributes.position; let hfVar = false; for (let i = 0; i < HF_N; i++) { const k = hf[i]; if (k.t > 2.4) continue; hfVar = true; k.t += ham; k.vy -= 5.5 * ham; k.vx *= 0.985; k.vz *= 0.985; k.x += k.vx * ham; k.y += k.vy * ham; k.z += k.vz * ham; hP2.setXYZ(i, k.x, k.t > 2.4 ? -80 : k.y, k.z); const f = 1 - ham * 0.8; hfC[i * 3] *= f; hfC[i * 3 + 1] *= f; hfC[i * 3 + 2] *= f; }
            if (hfVar) { hP2.needsUpdate = true; hfG.attributes.color.needsUpdate = true; }
            yunusSay -= ham; if (yunusSay <= 0 && mod === 'genel' && !kutla && vis.length) { const t = vis[(rnd() * vis.length) | 0]; yunusAt(t.i); yunusSay = 22 + rnd() * 20; }
            yunuslar.forEach((y) => { if (y.t > 2.8) { y.g.visible = false; return; } y.t += ham; if (y.t < 0) { y.g.visible = false; return; } const t = tekne[y.j]; if (!t) return; const p = y.t / 2.8, ph = (p * 2) % 1, h = Math.sin(ph * PI) * 2.6 - 0.7;
                y.g.visible = h > -0.6; y.g.position.set(t.x + y.ox, h + dlgJS(t.x, t.z, zmn) * 0.6, t.z + y.oz - p * 9); y.g.rotation.x = -Math.cos(ph * PI) * 0.85; if (ph < 0.06 || ph > 0.94) kopukAt(y.g.position.x, 0.5, y.g.position.z, (rnd() - 0.5) * 3, 2 + rnd() * 3, (rnd() - 0.5) * 3); });
            simT += ham; if (simT > simSonra) { simsek(cam.position.z); simSonra = (havaId === 'simsek' ? 2.5 + rnd() * 3.5 : 7 + rnd() * 12) * (goz ? 0.6 : 1); }
            const fl2 = simT < 0.35 ? (simT < 0.08 || (simT > 0.16 && simT < 0.22) ? 1 : 0.3) : 0; simM.opacity = fl2; hemi.intensity = 0.6 + fl2 * 1.6; S.fog.color.setRGB(SIS.r + fl2 * 0.25, SIS.g + fl2 * 0.28, SIS.b + fl2 * 0.32);
            rn.render(S, cam);
        }
        boyut(); raf = requestAnimationFrame(kare);
        // seri oynat: olaylar sırayla; her olayda tekne ilerler, efekt + ses + yazı
        let iptal = null;
        function oyna(j, st, sonuc, cb) {
            return new Promise((r) => {
                const t = tekne[j]; if (!t) return r(); odak = j; const tanit = HZ === 1 && sonuc.tur === 1; mod = tanit ? 'tanit' : 'seri'; if (tanit) setTimeout(() => { if (!bitti) mod = 'seri'; }, 2100); kutla = 0; const once = sonuc.once; let i = 0, bitti = false; t.hedefZ = -Math.min(1.08, once / hedef) * L;
                const bitir = () => { if (bitti) return; bitti = true; iptal = null; t.hedefZ = -Math.min(1.08, sonuc.sonra / hedef) * L; setTimeout(() => { mod = 'genel'; odak = -1; }, 700 / HZ); r(); };
                iptal = bitir;
                const adimAt = () => { if (bitti) return; if (i >= sonuc.ev.length) { setTimeout(bitir, 600 / HZ); return; } const e = sonuc.ev[i++];
                    t.hedefZ = -Math.min(1.08, e.m / hedef) * L; if (e.tip === 'hamle') { t.hamle = 1; sarsinti = 0.8; } else if (e.tip === 'guclu') t.hamle = 0.6; else if (e.tip === 'dalga') { t.yalpa = 1; sarsinti = 0.4 * U.uA.value; }
                    else if (e.tip === 'kapi') { t.hamle = 0.55; kParla[e.kapi] = 1; patlat(t.x, 12, -L * KAPI[e.kapi], '#7ee2ff'); cosku = Math.max(cosku, 0.4); } else if (e.tip === 'yunus') { yunusAt(j); t.hamle = 0.4; }
                    try { cb && cb(e, i - 1); } catch (x) { } (SES[e.tip] || (() => { }))(); if (e.gecti && e.gecti.length) setTimeout(SES.gecti, 350 / HZ);
                    setTimeout(adimAt, ({ hamle: 1500, kapi: 1350, yunus: 1800 }[e.tip] || 1050) * (e.gecti && e.gecti.length ? 1.25 : 1) / HZ); };
                setTimeout(adimAt, tanit ? 2700 : 900 / HZ);
            });
        }
        function atla() { if (iptal) iptal(); }
        function kutlaAc(j) { kutla = j + 1; kfT = 0.3; cosku = 1; mod = 'genel'; odak = -1; SES.korna(); for (let q = 0; q < 160; q++) { const t = tekne[j]; kopukAt(t.x, 6, t.z, (rnd() - 0.5) * 16, 8 + rnd() * 12, (rnd() - 0.5) * 16); } }
        function kapat() { kapali = true; cancelAnimationFrame(raf); KT.kapat(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); rn.dispose(); if (rn.domElement.parentNode) rn.domElement.remove(); }
        function finis(j) { const t = tekne[j]; cosku = 1; if (t) for (let q = 0; q < 3; q++) setTimeout(() => patlat(t.x + (rnd() - 0.5) * 30, 14 + rnd() * 8, -L - 8, RENKLER[(rnd() * RENKLER.length) | 0]), q * 350 / HZ); }
        return { onizle: (t, r, a, on) => KT.onizle(rn, t, r, a, on), esitle, oyna, atla, boyut, alan, kapat, kutlaAc, finis, havaAyarla, kutlaKapat: () => { kutla = 0; }, hizlandir: (v) => { HZ = v; }, durum: () => ({ n: N, kalite: pr, cagri: rn.info.render.calls, ucgen: rn.info.render.triangles, z: tekne.filter((t) => t.g.visible).map((t) => Math.round(t.z)), mod, kutla, tekneler: tekne.filter((t) => t.g.visible).map((t) => t.sec), hava: havaId, dalga: +U.uA.value.toFixed(2), yunus: yunuslar.some((y) => y.t >= 0 && y.t <= 2.8), fisek: hf.some((k) => k.t <= 2.4), kapiParla: kParla.map((x) => +x.toFixed(2)) }) };
    }

    /* ================================================================ kabuk */
    function css() {
        if (el('fr-css')) return; const s = document.createElement('style'); s.id = 'fr-css';
        s.textContent = '.fr-sahne{position:absolute;inset:0;overflow:hidden;background:#0b1220;color:#fff;font-family:system-ui,"Segoe UI",sans-serif}.fr-tuval{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}'
            + '.fr-ust{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;z-index:3;pointer-events:none}.fr-ust>*{pointer-events:auto}.fr-kutu{background:rgba(10,14,20,.72);backdrop-filter:blur(6px);border-radius:14px;padding:7px 12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}'
            + '.fr-baslik b{font-size:18px;font-weight:900}.fr-baslik small{display:block;font-size:12.5px;opacity:.85}.fr-btn{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.fr-btn[aria-pressed=true]{background:#ff7a1a;border-color:#ff7a1a;color:#1b1206}.fr-btn.gec{background:#3fbf5f;border-color:#3fbf5f;color:#08130b}.fr-btn:disabled{opacity:.45}'
            + '.fr-sira{position:absolute;left:10px;top:76px;z-index:3;width:min(250px,42vw);background:rgba(10,14,20,.7);backdrop-filter:blur(6px);border-radius:14px;padding:8px 10px;display:grid;gap:5px;max-height:calc(100% - 150px);overflow:auto}.fr-sira h4{margin:0;font-size:12px;letter-spacing:.06em;opacity:.75}.fr-s{display:grid;grid-template-columns:20px 1fr auto;gap:6px;align-items:center;font-size:14px}.fr-s b{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr-s em{font-style:normal;font-weight:900;font-variant-numeric:tabular-nums}.fr-s i{grid-column:2/-1;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--r) var(--p),rgba(255,255,255,.14) var(--p))}.fr-s .n{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:900;background:var(--r);color:var(--y,#111)}.fr-s.ben b{color:#ffd23a}'
            + '.fr-yazi{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.8);z-index:4;font:900 clamp(30px,6vw,64px)/1 system-ui;text-align:center;text-shadow:0 4px 24px rgba(0,0,0,.85);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:nowrap}.fr-yazi.ac{opacity:1;transform:translate(-50%,-50%) scale(1)}.fr-yazi small{display:block;font-size:.42em;font-weight:800;margin-top:8px}'
            + '.fr-simdi{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:3;background:rgba(10,14,20,.75);border-radius:12px;padding:8px 14px;font-weight:800;font-size:15px;max-width:calc(100% - 30px);text-align:center}'
            + '.fr-son{position:absolute;inset:auto 0 70px 0;z-index:5;display:grid;place-items:center;pointer-events:none}.fr-son>div{pointer-events:auto;background:rgba(10,14,20,.88);border-radius:16px;padding:14px 20px;display:grid;gap:8px;justify-items:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}.fr-son h3{margin:0;font-size:24px}.fr-son p{margin:0;font-size:14px;opacity:.9}'
            + '.fr-pen{position:absolute;inset:0;z-index:6;background:rgba(6,8,12,.72);display:grid;place-items:center;padding:14px}.fr-pen>div{max-width:560px;background:#1a2230;border-radius:16px;padding:16px 20px;display:grid;gap:8px}.fr-pen h3{margin:0}.fr-pen p{margin:0;font-size:15px;line-height:1.4}'
            + '.fr-hava{gap:8px}.fr-hava .ik{font-size:24px;line-height:1}.fr-hava b{font-size:15px;font-weight:900;display:block}.fr-hava small{font-size:12.5px;opacity:.88}'
            + '.fr-s i{background:linear-gradient(90deg,transparent 24.3%,rgba(255,255,255,.55) 24.3% 25.7%,transparent 25.7% 49.3%,rgba(255,255,255,.55) 49.3% 50.7%,transparent 50.7% 74.3%,rgba(255,255,255,.55) 74.3% 75.7%,transparent 75.7%),linear-gradient(90deg,var(--r) var(--p),rgba(255,255,255,.14) var(--p))}.fr-s small{font-size:12px;opacity:.8;margin-left:4px}'
            + '.fr-kart{position:absolute;left:50%;top:22%;z-index:5;transform:translate(-50%,-30px);opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;background:rgba(8,20,34,.9);border:2px solid #7ee2ff;border-radius:20px;padding:14px 28px;text-align:center;box-shadow:0 14px 50px rgba(0,0,0,.6)}.fr-kart.ac{opacity:1;transform:translate(-50%,0)}.fr-kart .tur{font-size:14px;font-weight:900;letter-spacing:.14em;color:#7ee2ff}.fr-kart .ik{font-size:54px;line-height:1.1}.fr-kart b{display:block;font-size:30px;font-weight:900}.fr-kart small{display:block;font-size:17px;font-weight:700;margin-top:4px;opacity:.92}'
            + '.fr-yazi .gec{display:block;font-size:.4em;color:#ffd23a;margin-top:6px}'
            + '.fr-btn.tek{background:#ffd23a;border-color:#ffd23a;color:#1b1206}.fr-tek>div{max-width:900px;width:100%;box-sizing:border-box;max-height:100%;overflow:auto;padding:12px 14px;gap:10px;background:#12202f}.fr-tb{display:flex;gap:8px;align-items:center}.fr-tb h3{flex:1;font-size:20px;font-weight:900}.fr-kisi{display:flex;gap:6px;overflow-x:auto;padding-bottom:3px;min-width:0;position:relative}.fr-kisi .fr-btn{flex:none;display:flex;align-items:center;gap:7px}.fr-kisi i{width:14px;height:14px;border-radius:50%;border:2px solid #fff}'
            + '.fr-iki{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,2.1fr);gap:10px}.fr-buyuk{border-radius:14px;overflow:hidden;background:#1a5f88;position:relative;display:grid;align-content:end}.fr-buyuk img{position:absolute;left:0;top:0;width:100%;height:calc(100% - 38px);object-fit:cover}.fr-buyuk b{position:relative;text-align:center;font-size:19px;font-weight:900;padding:7px;background:rgba(6,16,28,.72)}.fr-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:7px}.fr-grid button{padding:0;border:3px solid transparent;border-radius:12px;overflow:hidden;background:#0c1622;color:#fff;font:inherit;cursor:pointer;display:grid}.fr-grid img{width:100%;aspect-ratio:11/9;display:block;object-fit:cover}.fr-grid span{font-size:12.5px;font-weight:800;padding:5px 2px;line-height:1.15}.fr-grid button[aria-pressed=true]{border-color:#ffd23a}.fr-tek .yok{font-style:normal;font-size:40px;text-align:center;padding:12px 0}'
            + '.fr-sec{display:flex;gap:7px;align-items:center;flex-wrap:wrap}.fr-sec b{width:62px;font-size:14px}.fr-sec button{width:42px;height:42px;border-radius:12px;border:3px solid rgba(255,255,255,.16);cursor:pointer;padding:0;font-size:22px;line-height:1}.fr-sec .amb{background:#fff}.fr-sec button[aria-pressed=true]{border-color:#ffd23a;box-shadow:0 0 0 2px #12202f,0 0 0 4px #ffd23a}'
            + '@media (max-width:700px){.fr-iki{grid-template-columns:1fr}.fr-buyuk{display:none}.fr-grid{grid-template-columns:repeat(3,minmax(0,1fr))}.fr-tb h3{font-size:16px}.fr-sec b{width:100%}.fr-sira{top:auto;bottom:62px;max-height:30%}.fr-baslik small{display:none}.fr-hava small{display:none}.fr-kart b{font-size:22px}.fr-kart .ik{font-size:40px}}';
        document.head.appendChild(s);
    }
    const sahne = () => (panel() ? panel().querySelector('.fr-sahne') : null);
    function kisiler() { return atabilenler().slice(0, 12).map((s) => Object.assign({ key: kimlik(s), ad: ilkAd(s.ad) }, tekneOf(s))); }
    function esitle() { if (D) D.esitle(gun(), kisiler()); }
    function yaziGoster(m, alt, renk, gec) { const y = el('fr-yazi'); if (!y) return; y.innerHTML = esc(m) + (alt ? '<small>' + esc(alt) + '</small>' : '') + (gec ? '<span class="gec">' + esc(gec) + '</span>' : ''); y.style.color = renk || '#fff'; y.classList.add('ac'); clearTimeout(y._z); y._z = setTimeout(() => y.classList.remove('ac'), (gec ? 1500 : 1100) / hizOku()); }
    const adOf = (k) => { const q = liste().find((z) => kimlik(z) === k); return q ? ilkAd(q.ad) : String(k).split('|')[1] || ''; };
    let _gosterilenTur = 0, _son = null;
    function turKart(tur, h) { const p = sahne(); if (!p) return; let k = el('fr-kart'); if (!k) { k = document.createElement('div'); k.id = 'fr-kart'; k.className = 'fr-kart'; p.appendChild(k); } const H = HAVA[h]; k.innerHTML = '<div class="tur">' + tur + '. TUR · HAVA DURUMU</div><div class="ik">' + H[0] + '</div><b>' + esc(H[1]) + '</b><small>' + esc(H[2]) + '</small>'; k.classList.add('ac'); clearTimeout(k._z); k._z = setTimeout(() => k.classList.remove('ac'), 3200 / hizOku()); SES.tur(); }
    function simdiYaz(m) { const y = el('fr-simdi'); if (y) y.textContent = m; }
    function hud() {
        const p = sahne(); if (!p) return; const st = gun(), kim = atabilenler().map(kimlik), l = siralama(st, kim), hz = hizOku(), s0 = siradaki(), enaz = enAzSeri(st, kim), atti = kim.filter((k) => (st.atan[k] || 0) > enaz).length, basladi = Object.keys(st.atan).length > 0, a = ayar();
        let u = el('fr-ust'); if (!u) return; const tur = enaz + 1, hv = havaOf(st, tur), H = HAVA[hv]; if (D) D.havaAyarla(st.bitti ? 'sakin' : hv);
        if (!st.bitti && !_kilit && tur !== _gosterilenTur) { if (tur > 1 && _gosterilenTur) turKart(tur, hv); _gosterilenTur = tur; }
        u.innerHTML = '<div class="fr-kutu fr-baslik"><span><b>⛵ Fırtına Kupası</b><small>' + (st.bitti ? 'Yarış bitti' : tur + '. tur · ' + atti + '/' + kim.length + ' attı') + ' · hedef ' + st.hedef + ' mil</small></span></div>'
            + (st.bitti ? '' : '<div class="fr-kutu fr-hava" title="Bu turun havası"><span class="ik">' + H[0] + '</span><span><b>' + esc(H[1]) + '</b><small>' + esc(H[2]) + '</small></span></div>')
            + '<div class="fr-kutu">' + HIZ.map((h) => '<button type="button" class="fr-btn" data-fr="hiz" data-h="' + h[0] + '" aria-pressed="' + (hz === h[0]) + '">' + h[1] + '</button>').join('') + (_kilit ? '<button type="button" class="fr-btn gec" data-fr="gec">⏭ Geç</button>' : '') + '</div>'
            + '<div class="fr-kutu"><button type="button" class="fr-btn tek" data-fr="tekneler"' + (_kilit ? ' disabled' : '') + '>⛵ Tekneni seç</button></div>'
            + '<div class="fr-kutu">' + (basladi && !st.bitti ? '' : BOY.map((b) => '<button type="button" class="fr-btn" data-fr="boy" data-b="' + b[0] + '" aria-pressed="' + (a.boy === b[0]) + '" title="' + b[2] + ' mil">' + b[1] + '</button>').join('')) + '<button type="button" class="fr-btn" data-fr="yeni"' + (_kilit ? ' disabled' : '') + '>↺ Yeni yarış</button><button type="button" class="fr-btn" data-fr="nasil">📜 Nasıl?</button></div>';
        const sr = el('fr-sira'); if (sr) sr.innerHTML = '<h4>SIRALAMA</h4>' + l.map((x, i) => { const k = liste().find((q) => kimlik(q) === x.k), r = k ? renkOf(k) : '#999'; return '<div class="fr-s' + (s0 && kimlik(s0) === x.k ? ' ben' : '') + '" style="--r:' + r + ';--y:' + ustYazi(r) + ';--p:' + Math.min(100, Math.round(x.mil / st.hedef * 100)) + '%"><span class="n">' + (i + 1) + '</span><b>' + esc(k ? ilkAd(k.ad) : x.k.split('|')[1]) + (st.finis[x.k] ? ' 🏁' : '<small>' + BOLUM[bolumOf(x.mil, st.hedef)][0] + '</small>') + '</b><em>' + x.mil + '</em><i></i></div>'; }).join('');
        if (!_kilit) simdiYaz(st.bitti ? '🏆 ' + st.kazanan.map((k) => { const q = liste().find((z) => kimlik(z) === k); return q ? ilkAd(q.ad) : ''; }).join(' ve ') + ' kazandı! Yeni seri yeni yarışı başlatır.' : s0 ? 'Sırada: ' + ilkAd(s0.ad) + ' · ' + (st.mil[kimlik(s0)] || 0) + ' mil' : 'Sporcu seç ve oklarını gir');
        sonKart(st);
    }
    function sonKart(st) { const p = sahne(); if (!p) return; let k = el('fr-son'); if (!st.bitti) { if (k) k.remove(); return; } if (k) return; const ad = (q) => { const z = liste().find((x) => kimlik(x) === q); return z ? ilkAd(z.ad) : q.split('|')[1]; }, l = siralama(st, atabilenler().map(kimlik)); k = document.createElement('div'); k.id = 'fr-son'; k.className = 'fr-son'; k.innerHTML = '<div><h3>🏆 ' + esc(st.kazanan.map(ad).join(' ve ')) + ' kazandı!</h3><p>' + l.slice(0, 3).map((x, i) => ['🥇', '🥈', '🥉'][i] + ' ' + esc(ad(x.k)) + ' ' + x.mil + ' mil').join(' · ') + '</p><button type="button" class="fr-btn" data-fr="yeni">↺ Yeni yarış</button></div>'; p.appendChild(k); }
    /* ---- tekne seçimi: sporcu → tekne → renk → amblem; dokununca hemen uygulanır */
    let _secK = '';
    function tekneAc(k) { const p = sahne(); if (!p || _kilit || !KIT()) return; const eski = el('fr-pen'); if (eski) eski.remove(); const s0 = siradaki(); _secK = k || (s0 ? kimlik(s0) : (atabilenler()[0] ? kimlik(atabilenler()[0]) : '')); const d = document.createElement('div'); d.className = 'fr-pen fr-tek'; d.id = 'fr-pen'; d.innerHTML = '<div role="dialog" aria-label="Tekne seç"></div>'; p.appendChild(d); alanOlc(); tekneCiz(); }
    function tekneCiz() {
        const d = el('fr-pen'), K = KIT(); if (!d || !K || !d.classList.contains('fr-tek')) return; const ic = d.firstChild, l = atabilenler(), s = l.find((x) => kimlik(x) === _secK) || l[0], ust = ic.scrollTop, ks = ic.querySelector('.fr-kisi'), sol = ks ? ks.scrollLeft : 0;
        if (!s) { ic.innerHTML = '<h3>⛵ Tekneni seç</h3><p>Önce derse sporcu ekle.</p><button type="button" class="fr-btn" data-fr="kapat">Tamam</button>'; return; } _secK = kimlik(s); const v = tekneOf(s), sec = K.TEKNELER.find((x) => x[0] === v.t);
        const res = (t, on) => { try { return D ? '<img alt="" src="' + D.onizle(t[0], v.r, v.a, on) + '">' : '<i class="yok">' + t[2] + '</i>'; } catch (e) { return '<i class="yok">' + t[2] + '</i>'; } };
        ic.innerHTML = '<div class="fr-tb"><h3>⛵ Tekneni seç</h3><button type="button" class="fr-btn gec" data-fr="kapat">✓ Tamam</button></div>'
            + '<div class="fr-kisi">' + l.map((x) => { const r = renkOf(x); return '<button type="button" class="fr-btn" data-fr="kisi" data-k="' + esc(kimlik(x)) + '" aria-pressed="' + (x === s) + '"><i style="background:' + r + '"></i>' + esc(ilkAd(x.ad)) + '</button>'; }).join('') + '</div>'
            + '<div class="fr-iki"><div class="fr-buyuk">' + res(sec, 1) + '<b>' + esc(sec[1]) + '</b></div><div class="fr-grid">' + K.TEKNELER.map((t) => '<button type="button" data-fr="tur" data-t="' + t[0] + '" aria-pressed="' + (t[0] === v.t) + '">' + res(t, 1) + '<span>' + esc(t[1]) + '</span></button>').join('') + '<button type="button" data-fr="zar" class="zar"><i class="yok">🎲</i><span>Şansına</span></button></div></div>'
            + '<div class="fr-sec"><b>Renk</b>' + K.RENKLER.map((r) => '<button type="button" class="renk" data-fr="renk" data-r="' + r + '" aria-label="Renk ' + r + '" aria-pressed="' + (r === v.r) + '" style="background:' + r + '"></button>').join('') + '</div>'
            + '<div class="fr-sec"><b>Amblem</b>' + K.AMBLEM.map((a) => '<button type="button" class="amb" data-fr="amb" data-a="' + a + '" aria-pressed="' + (a === v.a) + '">' + a + '</button>').join('') + '</div>';
        ic.scrollTop = ust; const k2 = ic.querySelector('.fr-kisi'); if (k2) { k2.scrollLeft = sol; if (!ks) { const b = k2.querySelector('[aria-pressed=true]'); if (b) k2.scrollLeft = Math.max(0, b.offsetLeft - 60); } }
    }
    function tekneTik(m, b) {
        const K = KIT(); if (m === 'kisi') { _secK = b.dataset.k; return tekneCiz(); } const s = atabilenler().find((x) => kimlik(x) === _secK); if (!s || _kilit) return; const rs = (l) => l[(Math.random() * l.length) | 0];
        tekneYaz(s, m === 'tur' ? { t: b.dataset.t } : m === 'renk' ? { r: b.dataset.r } : m === 'amb' ? { a: b.dataset.a } : { t: rs(K.TEKNELER.filter((x) => x[0] !== tekneOf(s).t))[0], r: rs(K.RENKLER), a: rs(K.AMBLEM) }); nota(660, 0.12, 'triangle'); nota(880, 0.16, 'triangle', 0.08); esitle(); hud(); tekneCiz();
    }
    function kilitle(v) { _kilit = !!v; hud(); }
    function nasilAc() { const p = sahne(); if (!p) return; const d = document.createElement('div'); d.className = 'fr-pen'; d.id = 'fr-pen'; d.innerHTML = '<div><h3>⛵ Fırtına Kupası</h3><p>Her çocuğun bir teknesi var; <b>⛵ Tekneni seç</b> ile 9 tekneden birini, rengini ve amblemini seç. Okunu at, puanını gir: tekne o kadar <b>mil</b> ilerler.</p><p>🎯 <b>X</b> = rüzgâr hamlesi, +14 mil · <b>10</b> = +12 · <b>9…1</b> = puanı kadar · <b>ıska</b> = dalgaya çarpar, −2 mil.</p><p>🌦️ Her turun bir <b>havası</b> var (ilk tur sakin): arka rüzgâr, dev dalgalar, şimşek turu, akıntı. Kartı ekranın üstünde.</p><p>🌬️ Yolda 3 <b>rüzgâr kapısı</b>: geçen tekne +' + KAPI_MIL + ' mil alır ve yeni bölüme girer: ⚓ Liman → 🪨 Kayalık Boğaz → 🗼 Fener Burnu → 🌪️ Fırtına Gözü.</p><p>🐬 En geride kalan çok uzaktaysa yunuslar yardıma gelir: +' + YUNUS_MIL + ' mil. X atılınca bekleyenler hep birlikte üfler!</p><p>🏁 Biri bitiş şamandırasını geçince o tur herkes atana kadar sürer. Kazanan, herkes aynı sayıda seri atınca en uzaktaki tekne.</p><p>⚙ Yarış boyu: Kısa 60 · Orta 100 · Uzun 160 mil (yarış başlamadan seçilir).</p><button type="button" class="fr-btn" data-fr="kapat">Tamam</button></div>'; p.appendChild(d); }
    function yeniYarisSor() { if (_kilit) return; const st = yeniYaris(); yaz(A_GUN(), st); const k = el('fr-son'); if (k) k.remove(); if (D) D.kutlaKapat(); esitle(); hud(); }
    function frSahneKur() {
        const p = panel(); if (!p) return; css(); _gosterilenTur = 0; if (_bitir) { const b = _bitir; _bitir = null; b(); } if (D) { D.kapat(); D = null; } _kilit = false; const no = ++_kurNo; clearInterval(_olcZ); _olcZ = setInterval(alanOlc, 700);
        p.innerHTML = '<div class="fr-sahne"><div class="fr-ust" id="fr-ust"></div><div class="fr-sira" id="fr-sira"></div><div class="fr-yazi" id="fr-yazi" aria-live="polite"></div><div class="fr-simdi" id="fr-simdi"></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-fr]') : null; if (!b) return; const m = b.dataset.fr; if (m === 'tekneler') tekneAc(); else if (['kisi', 'tur', 'renk', 'amb', 'zar'].indexOf(m) !== -1) tekneTik(m, b); else if (m === 'hiz') { try { localStorage.setItem(A_HIZ, b.dataset.h); } catch (x) { } if (D) D.hizlandir(hizOku()); hud(); } else if (m === 'gec') gec(); else if (m === 'boy') { const a = ayar(); a.boy = b.dataset.b; yaz(A_AYAR, a); const st = gun(); if (!Object.keys(st.atan).length) { st.hedef = hedefOf(a.boy); yaz(A_GUN(), st); esitle(); } hud(); } else if (m === 'yeni') yeniYarisSor(); else if (m === 'nasil') nasilAc(); else if (m === 'kapat') { const d = el('fr-pen'); if (d) d.remove(); } };
        hud(); const sh = sahne(); _sade = !webglVar();
        try { new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }).observe(sh); } catch (e) { }
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); D.hizlandir(hizOku()); esitle(); const st = gun(); if (st.bitti && st.kazanan.length) { const j = kisiler().findIndex((k) => k.key === st.kazanan[0]); if (j >= 0) D.kutlaAc(j); } } catch (e) { try { console.warn('firtina 3B', e); } catch (x) { } D = null; _sade = true; } }).catch(() => { _sade = true; });
        try { const an = 'dag_km_kural_firtina', test = !!navigator.webdriver && !window.__frTest; if (localStorage.getItem(an) !== bugun() && !test) { localStorage.setItem(an, bugun()); nasilAc(); } } catch (e) { }
    }
    let _olcZ = null;
    function alanOlc() {
        const sh = sahne(); if (!sh || !D) return; const r = sh.getBoundingClientRect(); if (!r.width) return;
        const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * 0.6) { if (q.left > r.left + r.width * 0.35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * 0.7, r.bottom - q.top)); }
        D.alan(sag, alt); const pn = el('fr-pen'); if (pn) { pn.style.paddingRight = (sag ? sag + 8 : 14) + 'px'; pn.style.paddingBottom = (alt ? alt + 8 : 14) + 'px'; } // pencere Skor Gir'in altında kalmasın
    }
    function frGuncelle() { const p = panel(); if (!p) return; if (!sahne()) return frSahneKur(); if (_kilit) return; esitle(); hud(); }
    function gec() { if (!_kilit || !_bitir) return; if (D) D.atla(); }
    function frSeri(s, i, kaydedilecek, done) {
        const pen = el('fr-pen'); if (pen) pen.remove(); if (_bitir) { const b = _bitir; _bitir = null; if (D) D.atla(); b(); } if (!s) { done(); return; }
        let st = gun(); if (st.bitti) { st = yeniYaris(); const k = el('fr-son'); if (k) k.remove(); if (D) D.kutlaKapat(); }
        const key = kimlik(s), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), kim = atabilenler().map(kimlik);
        const sonuc = seriUygula(st, key, oklar, kim); yaz(A_GUN(), st);
        let bitti = false; const bit = () => { if (bitti) return; bitti = true; if (_bitir === bit) _bitir = null; kilitle(false); esitle(); hud(); try { done(); } catch (e) { } };
        _bitir = bit; kilitle(true); const ad = ilkAd(s.ad), j = kisiler().findIndex((k) => k.key === key);
        const M = { hamle: ['RÜZGÂR HAMLESİ!', '#ffd23a'], guclu: ['GÜÇLÜ RÜZGÂR!', '#ffd23a'], iyi: ['İLERİ!', '#7ee2ff'], az: ['YAVAŞ…', '#cfd8e3'], dalga: ['DALGAYA ÇARPTI!', '#ff8a7a'], kapi: ['🌬️ RÜZGÂR KAPISI!', '#7ee2ff'], yunus: ['🐬 YUNUSLAR YARDIMA!', '#7ee2ff'] };
        _son = sonuc; const altOf = (e) => (e.d >= 0 ? '+' : '') + e.d + ' mil' + (e.tip === 'kapi' ? ' · ' + BOLUM[e.kapi + 1][0] + ' ' + BOLUM[e.kapi + 1][1] : e.tip === 'hamle' ? ' · 🌬️ Hep birlikte ÜFLEYİN!' : '');
        const gecOf = (e) => (e.gecti && e.gecti.length ? '⛵ ' + e.gecti.map(adOf).join(', ') + ' geçildi!' : '');
        if (D && j >= 0 && sonuc.tur === 1 && hizOku() === 1) { const tk = KIT().TEKNELER.find((x) => x[0] === tekneOf(s).t); yaziGoster(ad, tk[2] + ' ' + tk[1], '#fff', ' '); }
        const sonrasi = () => { if (bitti) return; const st2 = gun(); if (sonuc.yeniFinis) { yaziGoster('🏁 FİNİŞ!', ad + ' bitiş şamandırasını geçti', '#ffd23a'); SES.finis(); if (D && j >= 0) D.finis(j); } if (st2.bitti) { const jj = kisiler().findIndex((k) => k.key === st2.kazanan[0]); setTimeout(() => { if (D && jj >= 0) D.kutlaAc(jj); yaziGoster('🏆 KAZANAN', st2.kazanan.map((k) => { const q = liste().find((z) => kimlik(z) === k); return q ? ilkAd(q.ad) : ''; }).join(' ve '), '#ffd23a'); }, sonuc.yeniFinis ? 1300 / hizOku() : 0); setTimeout(bit, (sonuc.yeniFinis ? 3200 : 2000) / hizOku()); } else setTimeout(bit, (sonuc.yeniFinis ? 1500 : 200) / hizOku()); };
        if (!D || j < 0) { sonuc.ev.forEach((e, n) => setTimeout(() => { if (!bitti) { yaziGoster(M[e.tip][0], altOf(e), M[e.tip][1], gecOf(e)); simdiYaz(ad + ' · ' + e.v + ' · ' + e.m + ' mil'); } }, n * 900 / hizOku())); setTimeout(sonrasi, sonuc.ev.length * 900 / hizOku() + 200); return; }
        D.hizlandir(hizOku()); D.esitle(st, kisiler());
        let okNo = 0; D.oyna(j, st, sonuc, (e) => { yaziGoster(M[e.tip][0], altOf(e), M[e.tip][1], gecOf(e)); simdiYaz(ad + ' · ' + (e.tip === 'kapi' ? '🌬️ kapı' : e.tip === 'yunus' ? '🐬 yunus' : (++okNo) + '. ok: ' + e.v) + ' · ' + e.m + ' / ' + st.hedef + ' mil'); }).then(sonrasi).catch(() => bit());
    }
    function frAnlik() { return { gun: kopya(gun()) }; }
    function frGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; _bitir = null; if (D) D.atla(); b(); } if (x.gun) yaz(A_GUN(), x.gun); const k = el('fr-son'); if (k) k.remove(); if (D) D.kutlaKapat(); kilitle(false); esitle(); hud(); }

    window.frSahneKur = frSahneKur; window.frGuncelle = frGuncelle; window.frSeri = frSeri; window.frAnlik = frAnlik; window.frGeriYukle = frGeriYukle;
    window.frSporcu = (g, ad) => (gun().mil[g + '|' + ad] || 0);
    window._frIc = { tekneOf, tekneAc, BOY, HAVA, KAPI, BOLUM, havaOf, bolumOf, son: () => _son, milOf, tipOf, norm, seriUygula, siralama, yeniYaris, gun, ayar, hedefOf, enAzSeri, enCokSeri, durum: () => ({ kilit: _kilit, sade: _sade, d: D ? D.durum() : null }), gec };
})();
