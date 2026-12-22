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
    const renkOf = (s) => { const i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('firtina', i) : RENK[i % RENK.length]; };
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
    const milOf = (v) => (v === 'X' ? 14 : v === '10' ? 12 : v === 'M' ? -2 : +v || 0);
    const tipOf = (v) => (v === 'X' ? 'hamle' : v === '10' ? 'guclu' : v === 'M' ? 'dalga' : +v >= 7 ? 'iyi' : 'az');
    function yeniYaris() { return { tarih: bugun(), mil: {}, atan: {}, bitti: false, hedef: hedefOf(ayar().boy), finis: {}, kazanan: [] }; }
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.mil) st = yeniYaris(); return st; }
    const enCokSeri = (st, kim) => kim.reduce((m, k) => Math.max(m, st.atan[k] || 0), 0);
    const enAzSeri = (st, kim) => (kim.length ? kim.reduce((m, k) => Math.min(m, st.atan[k] || 0), 1e9) : 0);
    function siralama(st, kim) { return kim.map((k) => ({ k, mil: st.mil[k] || 0, seri: st.atan[k] || 0 })).sort((a, b) => b.mil - a.mil || a.k.localeCompare(b.k)); }
    // seri uygula: oklar → mil olayları; bitiş geçildi mi; herkes aynı sayıda seri attıysa ve biri finişteyse yarış biter
    function seriUygula(st, key, oklar, kim) {
        const once = st.mil[key] || 0; let m = once; const ev = oklar.map((v) => { const d = milOf(v); m = Math.max(0, m + d); return { v, d, tip: tipOf(v), m }; });
        st.mil[key] = m; st.atan[key] = (st.atan[key] || 0) + 1;
        const yeniFinis = once < st.hedef && m >= st.hedef; if (yeniFinis) st.finis[key] = st.atan[key];
        const k2 = kim.indexOf(key) === -1 ? kim.concat([key]) : kim, esit = enAzSeri(st, k2) === enCokSeri(st, k2), biri = k2.some((k) => (st.mil[k] || 0) >= st.hedef);
        if (esit && biri && !st.bitti) { st.bitti = true; const l = siralama(st, k2); st.kazanan = l.filter((x) => x.mil === l[0].mil).map((x) => x.k); }
        return { ev, yeniFinis, bitti: st.bitti, once, sonra: m };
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
    const SES = { hamle: () => { gurultu(1.1, 300, 2400, 0.5, 'bandpass'); [523, 659, 784].forEach((f, i) => nota(f, 0.25, 'triangle', i * 0.07)); }, guclu: () => gurultu(0.8, 400, 1800, 0.35, 'bandpass'), iyi: () => gurultu(0.6, 900, 300, 0.25), az: () => gurultu(0.4, 700, 200, 0.18), dalga: () => { gurultu(0.7, 1200, 120, 0.5); nota(110, 0.4, 'sine'); }, gok: () => gurultu(2.6, 220, 40, 0.7), finis: () => [392, 523, 659, 784, 1047].forEach((f, i) => nota(f, 0.4, 'triangle', i * 0.12)), korna: () => { nota(196, 0.9, 'sawtooth'); nota(247, 0.9, 'sawtooth', 0.05); } };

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
        const DN = 700, DG = 150, adim = DN / DG, U = { uT: { value: 0 } };
        const dz = new T.PlaneGeometry(DN, DN, DG, DG); dz.rotateX(-PI / 2);
        const DALGA = 'float dlg(vec2 q, float t){ return 1.2*sin(dot(q,vec2(.958,.287))*.08 + t*1.3) + .6*sin(dot(q,vec2(-.371,.928))*.13 + t*1.7) + .22*sin(dot(q,vec2(.759,-.651))*.31 + t*2.6) + .08*sin(dot(q,vec2(-.981,-.196))*.6 + t*3.4); }';
        const dm = new T.ShaderMaterial({ fog: true, uniforms: T.UniformsUtils.merge([T.UniformsLib.fog, U]),
            vertexShader: 'uniform float uT; varying float vH; varying vec3 vP; varying vec3 vN;\n#include <fog_pars_vertex>\n' + DALGA + '\nvoid main(){ vec3 w = (modelMatrix*vec4(position,1.)).xyz; float h = dlg(w.xz,uT), e = .6; float hx = dlg(w.xz+vec2(e,0.),uT), hz = dlg(w.xz+vec2(0.,e),uT); vN = normalize(vec3(-(hx-h)/e,1.,-(hz-h)/e)); vH = h; vec3 p = position; p.y += h; vP = w + vec3(0.,h,0.); vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;\n#include <fog_vertex>\n}',
            fragmentShader: 'varying float vH; varying vec3 vP; varying vec3 vN;\n#include <fog_pars_fragment>\nvoid main(){ vec3 v = normalize(cameraPosition - vP); float fr = pow(1.-max(dot(v,vN),0.),3.); vec3 c = mix(vec3(.02,.07,.1), vec3(.07,.2,.25), clamp(vH*.3+.5,0.,1.)); c = mix(c, vec3(.28,.36,.45), fr*.85); vec3 l = normalize(vec3(-.4,.8,-.6)); float sp = pow(max(dot(reflect(-l,vN),v),0.),90.); c += vec3(.75,.85,1.)*sp*.9; c = mix(c, vec3(.82,.88,.92), smoothstep(1.3,1.9,vH)*.8); gl_FragColor = vec4(c,1.);\n#include <fog_fragment>\n}' });
        const deniz = new T.Mesh(dz, dm); S.add(deniz);
        const dlgJS = (x, z, t) => 1.2 * Math.sin((x * 0.958 + z * 0.287) * 0.08 + t * 1.3) + 0.6 * Math.sin((-x * 0.371 + z * 0.928) * 0.13 + t * 1.7) + 0.22 * Math.sin((x * 0.759 - z * 0.651) * 0.31 + t * 2.6);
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
        const govdeG = (() => { const s = new T.Shape(); s.moveTo(-1.1, 0); s.lineTo(1.1, 0); s.lineTo(0.9, 4.2); s.quadraticCurveTo(0, 6.4, -0.9, 4.2); s.lineTo(-1.1, 0); const g = new T.ExtrudeGeometry(s, { depth: 0.9, bevelEnabled: true, bevelSize: 0.15, bevelThickness: 0.15, bevelSegments: 2 }); g.rotateX(-PI / 2); g.translate(0, 0.1, 3); return g; })();
        const yelG = (() => { const s = new T.Shape(); s.moveTo(0, 0); s.quadraticCurveTo(-2.6, 3.6, 0, 8.2); s.lineTo(0, 0); return new T.ShapeGeometry(s, 16); })();
        const govdeM = new T.MeshStandardMaterial({ color: C('#eef1f4'), roughness: 0.35, metalness: 0.1 }), direkM = new T.MeshStandardMaterial({ color: 0x222833, metalness: 0.6, roughness: 0.3 });
        const tekne = []; let N = 0;
        function tekneKur(i) {
            const g = new T.Group(), rk = new T.MeshStandardMaterial({ color: C('#ff7a1a'), roughness: 0.4 }), ym = new T.MeshStandardMaterial({ color: C('#ff7a1a'), side: T.DoubleSide, roughness: 0.6, emissive: C('#ff7a1a'), emissiveIntensity: 0.3 });
            g.add(new T.Mesh(govdeG, govdeM)); const sr = new T.Mesh(new T.BoxGeometry(2.4, 0.18, 6.6), rk); sr.position.y = 0.55; g.add(sr);
            const d = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 9, 8), direkM); d.position.set(0, 5.2, 0.4); g.add(d);
            const yel = new T.Mesh(yelG, ym); yel.position.set(0, 1, 0.5); yel.rotation.y = PI / 2 + 1.05; yel.scale.set(1.35, 1.12, 1); g.add(yel);
            const fn = isik('#ffe9b0', 2, 0.9); fn.position.set(0, 1.4, -3.6); g.add(fn);
            const ad = new T.Sprite(new T.SpriteMaterial({ fog: false, depthTest: false, transparent: true })); ad.scale.set(6.4, 1.8, 1); ad.position.y = 9.8; ad.renderOrder = 5; g.add(ad);
            g.visible = false; S.add(g); return { g, rk, ym, yel, ad, x: 0, z: 0, hz: 0, hedefZ: 0, yalpa: 0, hamle: 0, key: '', i };
        }
        for (let i = 0; i < 12; i++) tekne.push(tekneKur(i));
        const xOf = (j, n) => (j - (n - 1) / 2) * Math.min(7, 64 / Math.max(1, n));
        let hedef = 100;
        function esitle(st, kisiler) { // kisiler: [{key, ad, r}]
            hedef = st.hedef; N = Math.min(12, kisiler.length);
            tekne.forEach((t, j) => { const k = kisiler[j]; t.g.visible = !!k && j < N; if (!k) return; t.x = xOf(j, N); const mil = st.mil[k.key] || 0; t.hedefZ = -Math.min(1.08, mil / hedef) * L; if (t.key !== k.key) { t.z = t.hedefZ; t.key = k.key; } if (t.r !== k.r) { t.r = k.r; t.rk.color.copy(C(k.r)); t.ym.color.copy(C(k.r)); t.ym.emissive.copy(C(k.r)); } if (t.adY !== k.ad) { t.adY = k.ad; if (t.ad.material.map) t.ad.material.map.dispose(); t.ad.material.map = yaziT(k.ad, k.r); t.ad.material.needsUpdate = true; } });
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
                const h = dlgJS(t.x, t.z, zmn), hn = dlgJS(t.x, t.z - 3, zmn), hy = dlgJS(t.x + 1.5, t.z, zmn); t.g.position.set(t.x, h * 0.8 + 0.2, t.z); t.g.rotation.x = (hn - h) * 0.12 - t.hamle * 0.18; t.g.rotation.z = (hy - h) * 0.2 + Math.sin(zmn * 7) * 0.35 * t.yalpa + 0.12;
                t.yel.rotation.z = Math.sin(zmn * 1.3 + t.i) * 0.04 + t.hamle * 0.15; t.ym.emissiveIntensity = 0.3 + t.hamle * 0.7;
                const sp = Math.abs(hiz) / Math.max(ham, 0.001); if (sp > 1 || t.hamle > 0.2) for (let q = 0; q < (t.hamle > 0.3 ? 6 : 2); q++) kopukAt(t.x + (rnd() - 0.5) * 2.2, 0.6, t.z + 3, (rnd() - 0.5) * 2, 1 + rnd() * (2 + t.hamle * 5), 2 + rnd() * 3);
                if (t.yalpa > 0.5) for (let q = 0; q < 5; q++) kopukAt(t.x + (rnd() - 0.5) * 3, 1, t.z - 3, (rnd() - 0.5) * 6, 3 + rnd() * 5, (rnd() - 0.5) * 4); });
            const p = kg.attributes.position; kv.forEach((k, i) => { if (k.t > 3) return; k.t += ham; k.vy -= 9 * ham; k.x += k.vx * ham; k.y = Math.max(-1, k.y + k.vy * ham); k.z += k.vz * ham; p.setXYZ(i, k.x, k.t > 2.6 ? -50 : k.y, k.z); }); p.needsUpdate = true;
            // kamera hedefi
            const ot = odak >= 0 ? tekne[odak] : null;
            if (kutla) { const w = tekne[kutla - 1] || vis[0]; const a = zmn * 0.35; hP.set(w.x + Math.sin(a) * 18, 7, w.z + Math.cos(a) * 18); hB.set(w.x, 4, w.z); }
            else if (mod === 'seri' && ot) { hP.set(ot.x + 4.2, 3.9, ot.z + 13); hB.set(ot.x - 1.5, 2.4, ot.z - 30); }
            else { const ort2 = vis.length ? vis.reduce((a, t) => a + t.z, 0) / vis.length : 0, zc = (ort2 + lider) / 2; hP.set(7 + N * 0.4, 5.5 + N * 0.35, zc + 19 + N * 1.4); hB.set(-2, 2.2, zc - 45); }
            const q = 1 - Math.exp(-ham * 2.4); kP.lerp(hP, q); kB.lerp(hB, q); cam.position.copy(kP); if (sarsinti > 0) { sarsinti = Math.max(0, sarsinti - ham * 2); cam.position.x += (rnd() - 0.5) * sarsinti; cam.position.y += (rnd() - 0.5) * sarsinti * 0.6; } cam.lookAt(kB);
            // dünya kamerayla: deniz, yağmur
            deniz.position.set(Math.round(cam.position.x / adim) * adim, 0, Math.round((cam.position.z - 180) / adim) * adim); gok.position.copy(cam.position);
            yag.position.set(cam.position.x, -((zmn * 26) % 30) + cam.position.y - 20, cam.position.z);
            huzmeP.rotation.y = zmn * 0.6; sam.forEach((s, i) => { s.userData.ts.material.opacity = i >= 2 ? 0.5 + 0.5 * Math.abs(Math.sin(zmn * 3)) : 0.85; s.position.y = dlgJS(s.position.x, s.position.z, zmn) * 0.7; });
            // şimşek
            simT += ham; if (simT > simSonra) { simsek(cam.position.z); simSonra = 7 + rnd() * 12; }
            const fl2 = simT < 0.35 ? (simT < 0.08 || (simT > 0.16 && simT < 0.22) ? 1 : 0.3) : 0; simM.opacity = fl2; hemi.intensity = 0.6 + fl2 * 1.6; S.fog.color.setRGB(SIS.r + fl2 * 0.25, SIS.g + fl2 * 0.28, SIS.b + fl2 * 0.32);
            rn.render(S, cam);
        }
        boyut(); raf = requestAnimationFrame(kare);
        // seri oynat: olaylar sırayla; her olayda tekne ilerler, efekt + ses + yazı
        let iptal = null;
        function oyna(j, st, sonuc, cb) {
            return new Promise((r) => {
                const t = tekne[j]; if (!t) return r(); odak = j; mod = 'seri'; kutla = 0; const once = sonuc.once; let i = 0, bitti = false; t.hedefZ = -Math.min(1.08, once / hedef) * L;
                const bitir = () => { if (bitti) return; bitti = true; iptal = null; t.hedefZ = -Math.min(1.08, sonuc.sonra / hedef) * L; setTimeout(() => { mod = 'genel'; odak = -1; }, 700 / HZ); r(); };
                iptal = bitir;
                const adimAt = () => { if (bitti) return; if (i >= sonuc.ev.length) { setTimeout(bitir, 600 / HZ); return; } const e = sonuc.ev[i++];
                    t.hedefZ = -Math.min(1.08, e.m / hedef) * L; if (e.tip === 'hamle') { t.hamle = 1; sarsinti = 0.8; } else if (e.tip === 'guclu') t.hamle = 0.6; else if (e.tip === 'dalga') { t.yalpa = 1; sarsinti = 0.4; }
                    try { cb && cb(e, i - 1); } catch (x) { } (SES[e.tip] || (() => { }))();
                    setTimeout(adimAt, (e.tip === 'hamle' ? 1500 : 1050) / HZ); };
                setTimeout(adimAt, 900 / HZ);
            });
        }
        function atla() { if (iptal) iptal(); }
        function kutlaAc(j) { kutla = j + 1; mod = 'genel'; odak = -1; SES.korna(); for (let q = 0; q < 160; q++) { const t = tekne[j]; kopukAt(t.x, 6, t.z, (rnd() - 0.5) * 16, 8 + rnd() * 12, (rnd() - 0.5) * 16); } }
        function kapat() { kapali = true; cancelAnimationFrame(raf); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); rn.dispose(); if (rn.domElement.parentNode) rn.domElement.remove(); }
        return { esitle, oyna, atla, boyut, alan, kapat, kutlaAc, kutlaKapat: () => { kutla = 0; }, hizlandir: (v) => { HZ = v; }, durum: () => ({ n: N, kalite: pr, cagri: rn.info.render.calls, ucgen: rn.info.render.triangles, z: tekne.filter((t) => t.g.visible).map((t) => Math.round(t.z)), mod, kutla }) };
    }

    /* ================================================================ kabuk */
    function css() {
        if (el('fr-css')) return; const s = document.createElement('style'); s.id = 'fr-css';
        s.textContent = '.fr-sahne{position:absolute;inset:0;overflow:hidden;background:#0b1220;color:#fff;font-family:system-ui,"Segoe UI",sans-serif}.fr-tuval{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}'
            + '.fr-ust{position:absolute;left:10px;right:10px;top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:flex-start;z-index:3;pointer-events:none}.fr-ust>*{pointer-events:auto}.fr-kutu{background:rgba(10,14,20,.72);backdrop-filter:blur(6px);border-radius:14px;padding:7px 12px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}'
            + '.fr-baslik b{font-size:18px;font-weight:900}.fr-baslik small{display:block;font-size:12.5px;opacity:.85}.fr-btn{min-height:40px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.fr-btn[aria-pressed=true]{background:#ff7a1a;border-color:#ff7a1a;color:#1b1206}.fr-btn.gec{background:#3fbf5f;border-color:#3fbf5f;color:#08130b}.fr-btn:disabled{opacity:.45}'
            + '.fr-sira{position:absolute;left:10px;top:76px;z-index:3;width:min(250px,42vw);background:rgba(10,14,20,.7);backdrop-filter:blur(6px);border-radius:14px;padding:8px 10px;display:grid;gap:5px;max-height:calc(100% - 150px);overflow:auto}.fr-sira h4{margin:0;font-size:12px;letter-spacing:.06em;opacity:.75}.fr-s{display:grid;grid-template-columns:20px 1fr auto;gap:6px;align-items:center;font-size:14px}.fr-s b{font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr-s em{font-style:normal;font-weight:900;font-variant-numeric:tabular-nums}.fr-s i{grid-column:2/-1;height:5px;border-radius:3px;background:linear-gradient(90deg,var(--r) var(--p),rgba(255,255,255,.14) var(--p))}.fr-s .n{width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:900;background:var(--r);color:#111}.fr-s.ben b{color:#ffd23a}'
            + '.fr-yazi{position:absolute;left:50%;top:34%;transform:translate(-50%,-50%) scale(.8);z-index:4;font:900 clamp(30px,6vw,64px)/1 system-ui;text-align:center;text-shadow:0 4px 24px rgba(0,0,0,.85);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s;white-space:nowrap}.fr-yazi.ac{opacity:1;transform:translate(-50%,-50%) scale(1)}.fr-yazi small{display:block;font-size:.42em;font-weight:800;margin-top:8px}'
            + '.fr-simdi{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);z-index:3;background:rgba(10,14,20,.75);border-radius:12px;padding:8px 14px;font-weight:800;font-size:15px;max-width:calc(100% - 30px);text-align:center}'
            + '.fr-son{position:absolute;inset:auto 0 70px 0;z-index:5;display:grid;place-items:center;pointer-events:none}.fr-son>div{pointer-events:auto;background:rgba(10,14,20,.88);border-radius:16px;padding:14px 20px;display:grid;gap:8px;justify-items:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}.fr-son h3{margin:0;font-size:24px}.fr-son p{margin:0;font-size:14px;opacity:.9}'
            + '.fr-pen{position:absolute;inset:0;z-index:6;background:rgba(6,8,12,.72);display:grid;place-items:center;padding:14px}.fr-pen>div{max-width:560px;background:#1a2230;border-radius:16px;padding:16px 20px;display:grid;gap:8px}.fr-pen h3{margin:0}.fr-pen p{margin:0;font-size:15px;line-height:1.4}'
            + '@media (max-width:700px){.fr-sira{top:auto;bottom:62px;max-height:30%}.fr-baslik small{display:none}}';
        document.head.appendChild(s);
    }
    const sahne = () => (panel() ? panel().querySelector('.fr-sahne') : null);
    function kisiler() { return atabilenler().slice(0, 12).map((s) => ({ key: kimlik(s), ad: ilkAd(s.ad), r: renkOf(s) })); }
    function esitle() { if (D) D.esitle(gun(), kisiler()); }
    function yaziGoster(m, alt, renk) { const y = el('fr-yazi'); if (!y) return; y.innerHTML = esc(m) + (alt ? '<small>' + esc(alt) + '</small>' : ''); y.style.color = renk || '#fff'; y.classList.add('ac'); clearTimeout(y._z); y._z = setTimeout(() => y.classList.remove('ac'), 1100 / hizOku()); }
    function simdiYaz(m) { const y = el('fr-simdi'); if (y) y.textContent = m; }
    function hud() {
        const p = sahne(); if (!p) return; const st = gun(), kim = atabilenler().map(kimlik), l = siralama(st, kim), hz = hizOku(), s0 = siradaki(), enaz = enAzSeri(st, kim), atti = kim.filter((k) => (st.atan[k] || 0) > enaz).length, basladi = Object.keys(st.atan).length > 0, a = ayar();
        let u = el('fr-ust'); if (!u) return;
        u.innerHTML = '<div class="fr-kutu fr-baslik"><span><b>⛵ Fırtına Kupası</b><small>' + (st.bitti ? 'Yarış bitti' : (enaz + 1) + '. tur · ' + atti + '/' + kim.length + ' attı') + ' · hedef ' + st.hedef + ' mil</small></span></div>'
            + '<div class="fr-kutu">' + HIZ.map((h) => '<button type="button" class="fr-btn" data-fr="hiz" data-h="' + h[0] + '" aria-pressed="' + (hz === h[0]) + '">' + h[1] + '</button>').join('') + (_kilit ? '<button type="button" class="fr-btn gec" data-fr="gec">⏭ Geç</button>' : '') + '</div>'
            + '<div class="fr-kutu">' + (basladi && !st.bitti ? '' : BOY.map((b) => '<button type="button" class="fr-btn" data-fr="boy" data-b="' + b[0] + '" aria-pressed="' + (a.boy === b[0]) + '" title="' + b[2] + ' mil">' + b[1] + '</button>').join('')) + '<button type="button" class="fr-btn" data-fr="yeni"' + (_kilit ? ' disabled' : '') + '>↺ Yeni yarış</button><button type="button" class="fr-btn" data-fr="nasil">📜 Nasıl?</button></div>';
        const sr = el('fr-sira'); if (sr) sr.innerHTML = '<h4>SIRALAMA</h4>' + l.map((x, i) => { const k = liste().find((q) => kimlik(q) === x.k), r = k ? renkOf(k) : '#999'; return '<div class="fr-s' + (s0 && kimlik(s0) === x.k ? ' ben' : '') + '" style="--r:' + r + ';--p:' + Math.min(100, Math.round(x.mil / st.hedef * 100)) + '%"><span class="n">' + (i + 1) + '</span><b>' + esc(k ? ilkAd(k.ad) : x.k.split('|')[1]) + (st.finis[x.k] ? ' 🏁' : '') + '</b><em>' + x.mil + '</em><i></i></div>'; }).join('');
        if (!_kilit) simdiYaz(st.bitti ? '🏆 ' + st.kazanan.map((k) => { const q = liste().find((z) => kimlik(z) === k); return q ? ilkAd(q.ad) : ''; }).join(' ve ') + ' kazandı! Yeni seri yeni yarışı başlatır.' : s0 ? 'Sırada: ' + ilkAd(s0.ad) + ' · ' + (st.mil[kimlik(s0)] || 0) + ' mil' : 'Sporcu seç ve oklarını gir');
        sonKart(st);
    }
    function sonKart(st) { const p = sahne(); if (!p) return; let k = el('fr-son'); if (!st.bitti) { if (k) k.remove(); return; } if (k) return; const ad = (q) => { const z = liste().find((x) => kimlik(x) === q); return z ? ilkAd(z.ad) : q.split('|')[1]; }, l = siralama(st, atabilenler().map(kimlik)); k = document.createElement('div'); k.id = 'fr-son'; k.className = 'fr-son'; k.innerHTML = '<div><h3>🏆 ' + esc(st.kazanan.map(ad).join(' ve ')) + ' kazandı!</h3><p>' + l.slice(0, 3).map((x, i) => ['🥇', '🥈', '🥉'][i] + ' ' + esc(ad(x.k)) + ' ' + x.mil + ' mil').join(' · ') + '</p><button type="button" class="fr-btn" data-fr="yeni">↺ Yeni yarış</button></div>'; p.appendChild(k); }
    function kilitle(v) { _kilit = !!v; hud(); }
    function nasilAc() { const p = sahne(); if (!p) return; const d = document.createElement('div'); d.className = 'fr-pen'; d.id = 'fr-pen'; d.innerHTML = '<div><h3>⛵ Fırtına Kupası</h3><p>Her çocuğun bir yelkenlisi var. Okunu at, puanını gir: tekne o kadar <b>mil</b> ilerler.</p><p>🎯 <b>X</b> = rüzgâr hamlesi, +14 mil · <b>10</b> = +12 · <b>9…1</b> = puanı kadar · <b>ıska</b> = dalgaya çarpar, −2 mil.</p><p>🏁 Biri bitiş şamandırasını geçince o tur herkes atana kadar sürer. Kazanan, herkes aynı sayıda seri atınca en uzaktaki tekne.</p><p>⚙ Yarış boyu: Kısa 60 · Orta 100 · Uzun 160 mil (yarış başlamadan seçilir).</p><button type="button" class="fr-btn" data-fr="kapat">Tamam</button></div>'; p.appendChild(d); }
    function yeniYarisSor() { if (_kilit) return; const st = yeniYaris(); yaz(A_GUN(), st); const k = el('fr-son'); if (k) k.remove(); if (D) D.kutlaKapat(); esitle(); hud(); }
    function frSahneKur() {
        const p = panel(); if (!p) return; css(); if (_bitir) { const b = _bitir; _bitir = null; b(); } if (D) { D.kapat(); D = null; } _kilit = false; const no = ++_kurNo; clearInterval(_olcZ); _olcZ = setInterval(alanOlc, 700);
        p.innerHTML = '<div class="fr-sahne"><div class="fr-ust" id="fr-ust"></div><div class="fr-sira" id="fr-sira"></div><div class="fr-yazi" id="fr-yazi" aria-live="polite"></div><div class="fr-simdi" id="fr-simdi"></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-fr]') : null; if (!b) return; const m = b.dataset.fr; if (m === 'hiz') { try { localStorage.setItem(A_HIZ, b.dataset.h); } catch (x) { } if (D) D.hizlandir(hizOku()); hud(); } else if (m === 'gec') gec(); else if (m === 'boy') { const a = ayar(); a.boy = b.dataset.b; yaz(A_AYAR, a); const st = gun(); if (!Object.keys(st.atan).length) { st.hedef = hedefOf(a.boy); yaz(A_GUN(), st); esitle(); } hud(); } else if (m === 'yeni') yeniYarisSor(); else if (m === 'nasil') nasilAc(); else if (m === 'kapat') { const d = el('fr-pen'); if (d) d.remove(); } };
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
        D.alan(sag, alt);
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
        const M = { hamle: ['RÜZGÂR HAMLESİ!', '#ffd23a'], guclu: ['GÜÇLÜ RÜZGÂR!', '#ffd23a'], iyi: ['İLERİ!', '#7ee2ff'], az: ['YAVAŞ…', '#cfd8e3'], dalga: ['DALGAYA ÇARPTI!', '#ff8a7a'] };
        const sonrasi = () => { if (bitti) return; const st2 = gun(); if (sonuc.yeniFinis) { yaziGoster('🏁 FİNİŞ!', ad + ' bitiş şamandırasını geçti', '#ffd23a'); SES.finis(); } if (st2.bitti) { const jj = kisiler().findIndex((k) => k.key === st2.kazanan[0]); setTimeout(() => { if (D && jj >= 0) D.kutlaAc(jj); yaziGoster('🏆 KAZANAN', st2.kazanan.map((k) => { const q = liste().find((z) => kimlik(z) === k); return q ? ilkAd(q.ad) : ''; }).join(' ve '), '#ffd23a'); }, sonuc.yeniFinis ? 1300 / hizOku() : 0); setTimeout(bit, (sonuc.yeniFinis ? 3200 : 2000) / hizOku()); } else setTimeout(bit, (sonuc.yeniFinis ? 1500 : 200) / hizOku()); };
        if (!D || j < 0) { sonuc.ev.forEach((e, n) => setTimeout(() => { if (!bitti) { yaziGoster(M[e.tip][0], (e.d >= 0 ? '+' : '') + e.d + ' mil', M[e.tip][1]); simdiYaz(ad + ' · ' + (n + 1) + '. ok: ' + e.v + ' · ' + e.m + ' mil'); } }, n * 900 / hizOku())); setTimeout(sonrasi, sonuc.ev.length * 900 / hizOku() + 200); return; }
        D.hizlandir(hizOku()); D.esitle(st, kisiler());
        D.oyna(j, st, sonuc, (e, n) => { yaziGoster(M[e.tip][0], (e.d >= 0 ? '+' : '') + e.d + ' mil', M[e.tip][1]); simdiYaz(ad + ' · ' + (n + 1) + '. ok: ' + e.v + ' · ' + e.m + ' / ' + st.hedef + ' mil'); }).then(sonrasi).catch(() => bit());
    }
    function frAnlik() { return { gun: kopya(gun()) }; }
    function frGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; _bitir = null; if (D) D.atla(); b(); } if (x.gun) yaz(A_GUN(), x.gun); const k = el('fr-son'); if (k) k.remove(); if (D) D.kutlaKapat(); kilitle(false); esitle(); hud(); }

    window.frSahneKur = frSahneKur; window.frGuncelle = frGuncelle; window.frSeri = frSeri; window.frAnlik = frAnlik; window.frGeriYukle = frGeriYukle;
    window.frSporcu = (g, ad) => (gun().mil[g + '|' + ad] || 0);
    window._frIc = { BOY, milOf, tipOf, norm, seriUygula, siralama, yeniYaris, gun, ayar, hedefOf, enAzSeri, enCokSeri, durum: () => ({ kilit: _kilit, sade: _sade, d: D ? D.durum() : null }), gec };
})();
