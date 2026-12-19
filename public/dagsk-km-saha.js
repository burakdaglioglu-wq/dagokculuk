/* ================================================================================================
   🏹 YARIŞMA SAHASI — Oyunlar teması 'saha' (2026-12-19, v582). Kullanıcı: "bir yarışma oyunu yapsak… gerçek 3D'li sporcular, 3D'li oyun
   alanı çim, kapalı alan, metrelerde belirlensin, çocukların attığı oklar animasyonla ilerlesin, hızı belirleyelim" → taslak → "kasmasın ama yap".
   KURAL: gerçek yarışma. Seri girilince sporcunun okları girilen puanın halkasına uçar; puanlar toplanır (X = 10, M = 0).
     Yarış 1/2/3/5 tur. Kazanan YALNIZ herkes bütün turlarını attıktan sonra açıklanır (v523 adil bitiş kuralı) ya da koç 🏁 Bitir der.
     Eşit toplam = aynı sıra. Turunu bitiren fazladan atarsa oku uçar, toplama eklenmez.
   SAHA AYARI (kalıcı 'dag_km_sh_ayar'): çim / salon, 10–70 m, ok hızı m/sn, tur sayısı. Yalnız tur sayısı sonucu etkiler.
   DURUM: 'dag_km_saha_<konum>' {tarih, tur, seri:{kimlik:[[puan…]…]}, bitti} (12 saat kuralı). Seri animasyondan ÖNCE yazılır.
   AKICILIK: ekranda en çok 5 hat (sıradakinin grubu); gövdeler birleşik ağ, saplı oklar tek InstancedMesh; boşta ~30 kare;
     kare hızı düşerse kalite kendiliğinden iner (çözünürlük → gölge → çimen).
   v586 (kullanıcı: "attığı oklar doğru gitmiyor… sanki gerçek yarışmadaymış gibi… gerçek saniye olsun saha içerisinde"):
     OK YERİ: okun UCU (arkası değil) girilen halkaya saplanır, eğim hesaba katılır (sapEk); puan hedefe dokunarak girildiyse tam o yere.
     SAAT: ⏱ gerçek yarışma saati (10 sn hazırlık, sonra 60–180 sn; 2 / 1 / 3 düdük). Salondaki panolarda da yazar. Puanı etkilemez.
     AKIŞ: açılış çekimi, 1. ok gerçek sürede, son ok ağır çekim; "liderlik için 8", yeni lider, hepsi sarı, son tur, kürsü; seyirci + spiker (/ses/saha).
   KABUK (Küp Baskını ile aynı): shSahneKur · shGuncelle · shSeri(s, i, kaydedilecek, done) · shAnlik · shGeriYukle · shSporcu.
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
    const panel = () => el('km-oyun-panel-saha');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('saha', i) : ['#ff7a1a', '#39c2e8', '#f4d03a', '#7ddc3a', '#ff5d8f'][i % 5]; };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }
    const kopya = (x) => JSON.parse(JSON.stringify(x));

    /* ================================================================ kurallar (saf) */
    const YUZ = { 10: 40, 18: 40, 20: 60, 30: 80, 50: 122, 70: 122 }, HIZLAR = [30, 45, 60, 90], TURLAR = [1, 2, 3, 5], GRUP = 5;
    const norm = (v) => { v = String(v == null ? '' : v).trim().toUpperCase(); if (v === 'X') return 'X'; const n = Math.round(+v); return v === 'M' || !(n > 0) ? 'M' : String(Math.min(10, n)); };
    const degerOf = (v) => (v === 'X' ? 10 : v === 'M' ? 0 : +v || 0);
    const serileri = (st, k) => (st.seri[k] || []).slice(0, st.tur);
    const toplamOf = (st, k) => serileri(st, k).reduce((a, s) => a + s.reduce((b, v) => b + degerOf(v), 0), 0);
    const atanTur = (st, k) => serileri(st, k).length;
    // sıra: toplam puan; eşitler aynı sırada
    function siralama(st, kim) { const l = kim.map((k) => ({ k: k, top: toplamOf(st, k), tur: atanTur(st, k) })); l.forEach((x) => { x.yer = 1 + l.filter((y) => y.top > x.top).length; }); return l.map((x, i) => [x, i]).sort((a, b) => b[0].top - a[0].top || b[0].tur - a[0].tur || a[1] - b[1]).map((a) => a[0]); }
    // adil karşılaştırma: herkesin ilk t turu (t = bu sporcunun turu). Liderliği tek başına almak için gereken puan; rakip yoksa null
    function liderlikGerek(st, key, kim) { const t = atanTur(st, key), top = (k) => serileri(st, k).slice(0, t).reduce((a, s) => a + s.reduce((b, v) => b + degerOf(v), 0), 0), d = kim.filter((k) => k !== key && atanTur(st, k)); return d.length ? Math.max.apply(null, d.map(top)) - top(key) + 1 : null; }
    const SURELER = [60, 90, 120, 180], HAZIRLIK = 10, saatYazi = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    // saatin durumu yalnız gerçek zamandan hesaplanır (kare hızı, sekme gecikmesi etkilemez)
    function saatDurum(s, simdi) { if (!s) return { f: 'bos' }; const g = (simdi - s.bas) / 1000; return g < HAZIRLIK ? { f: 'hazir', n: Math.ceil(HAZIRLIK - g) } : g < HAZIRLIK + s.sn ? { f: s.sn - (g - HAZIRLIK) <= 30 ? 'son' : 'at', n: Math.ceil(HAZIRLIK + s.sn - g) } : { f: 'bitti', n: 0 }; }
    const enAzTur = (st, kim) => (kim.length ? Math.min.apply(null, kim.map((k) => atanTur(st, k))) : 0);

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_saha_' + konum(), A_AYAR = 'dag_km_sh_ayar';
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    function ayar() { const a = oku(A_AYAR) || {}; return { yer: a.yer === 'salon' ? 'salon' : 'cim', m: YUZ[a.m] ? +a.m : 18, hiz: HIZLAR.indexOf(a.hiz) !== -1 ? a.hiz : 45, tur: TURLAR.indexOf(a.tur) !== -1 ? a.tur : 2, sure: SURELER.indexOf(a.sure) !== -1 ? a.sure : 120 }; }
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.seri || typeof st.seri !== 'object') { st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false }; yaz(A_GUN(), st); } if (!(st.tur > 0)) st.tur = 2; return st; }
    const basladi = (st) => Object.keys(st.seri).some((k) => st.seri[k].length);

    /* ================================================================ ses */
    let AC = null;
    function ses(v) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const n = Math.floor(AC.sampleRate * 0.13), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * (v ? 9 : 4)); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.frequency.value = v ? 420 : 1900; g.gain.value = v ? 0.9 : 0.15; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch (e) { } }
    function nota(l) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); l.forEach((f, j) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + j * 0.11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.32); }); } catch (e) { } }

    function acik() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function duduk(n) { if (sessiz()) return; try { acik(); for (let j = 0; j < n; j++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + j * 0.75; o.type = 'square'; o.frequency.value = 940; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.02); g.gain.setValueAtTime(0.07, t + 0.45); g.gain.linearRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.52); } } catch (e) { } }
    function kalp(n) { if (sessiz()) return; try { acik(); for (let j = 0; j < n * 2; j++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (j >> 1) * 0.7 + (j % 2) * 0.17; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.18); } } catch (e) { } }
    let _tmp = {}; // seyirci: alkış + uğultu ya da "ah"; tampon bir kez üretilir
    function seyirci(tip, guc) {
        if (sessiz()) return; try { acik(); const sr = AC.sampleRate; let b = _tmp[tip];
            if (!b) { const n = Math.floor(sr * (tip === 'alkis' ? 2.8 : 1.1)); b = _tmp[tip] = AC.createBuffer(1, n, sr); const d = b.getChannelData(0); let a = 0, c = 0;
                for (let i = 0; i < n; i++) { const u = i / n, z = tip === 'alkis' ? Math.min(1, u * 9) * Math.pow(1 - u, 1.3) : Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u); a += ((Math.random() * 2 - 1) - a) * (tip === 'alkis' ? 0.16 : 0.07 - 0.04 * u); c += (a - c) * 0.02; d[i] = (a - c) * z * (tip === 'alkis' ? 1.1 : 2.6); }
                if (tip === 'alkis') for (let k = 0; k < 330; k++) { const s = Math.floor(n * 0.85 * Math.pow(Math.random(), 1.35)), m = Math.floor(sr * 0.016), v = 0.15 + Math.random() * 0.3; for (let i = 0; i < m && s + i < n; i++) d[s + i] += (Math.random() * 2 - 1) * Math.exp(-i / m * 5) * v * (1 - s / n); } }
            const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 0.42 * guc; s.connect(g); g.connect(AC.destination); s.start(); } catch (e) { }
    }
    // 🎙️ spiker: Gemini "Fenrir" kayıtları (scripts/an-ses-gemini.mjs saha → /ses/saha/<kat>-<j>.mp3). Kayıt yoksa sessiz (robot ses yok).
    /*SH_SPIKER*/const SH_SPIKER = {
        "basla": ["Sporcular sahada, yarışma başlıyor! Herkese başarılar!", "Hoş geldiniz! Büyük yarışma şimdi başlıyor!"],
        "cizgi": ["Sporcular, atış çizgisine!", "Sıradaki sporcular, atış çizgisine lütfen!"],
        "dur": ["Süre doldu! Yaylar aşağı!"],
        "sontur": ["Ve son tur! Şampiyon bu turda belli olacak!"],
        "gerilim": ["Çok önemli bir ok geliyor... Herkes nefesini tuttu...", "Bu ok, liderliği getirebilir..."],
        "lider": ["Ve yeni bir liderimiz var! Sıralama değişti!", "İnanılmaz! Zirve el değiştirdi!"],
        "sari": ["Bütün oklar sarıda! Muhteşem bir seri!", "Sarı, sarı, sarı! Böyle atış az görülür!"],
        "bitti": ["Yarışma sona erdi! İşte kürsümüz! Kocaman bir alkış!", "Ve yarışma bitti! Bütün sporcuları tebrik ediyoruz!"]
    };/*SH_SPIKER_SON*/
    let _spk = null; function spiker(k) { if (sessiz()) return; try { const l = SH_SPIKER[k]; if (_spk) _spk.pause(); _spk = new Audio('/ses/saha/' + k + '-' + Math.floor(Math.random() * l.length) + '.mp3?v=1'); const q = _spk.play(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }

    /* ================================================================ 3B dünya */
    function dunyaKur(kap) {
        const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, ez = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
        let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const C = (h) => new T.Color(h).convertSRGBToLinear(), UP = V(0, 1, 0), ARA = 1.9, HY = 1.3, xOf = (j) => (j - (GRUP - 1) / 2) * ARA;
        const rn = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); rn.outputEncoding = T.sRGBEncoding; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFShadowMap; kap.insertBefore(rn.domElement, kap.firstChild);
        const S = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, 0.1, 900);
        const hemi = new T.HemisphereLight(0xffffff, 0x556644, 0.7), gun3 = new T.DirectionalLight(0xffffff, 0.9); gun3.castShadow = true; gun3.shadow.mapSize.set(1024, 1024); Object.assign(gun3.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 50 }); gun3.shadow.bias = -0.001; gun3.shadow.normalBias = 0.03; S.add(hemi, gun3, gun3.target);
        const L = (h, o) => new T.MeshLambertMaterial(Object.assign({ color: C(h) }, o || {})), BM = (o) => new T.MeshBasicMaterial(o);
        const vMat = new T.MeshLambertMaterial({ vertexColors: true });
        // parçaları tek ağda birleştir: [geometri, renk, matris]
        function birles(l) {
            const P = [], N = [], K = [], nm = new T.Matrix3(), v = V(0, 0, 0);
            l.forEach((q) => { const g = q[0].index ? q[0].toNonIndexed() : q[0], p = g.attributes.position, n = g.attributes.normal, c = C(q[1] || '#ffffff'), m = q[2] || new T.Matrix4(); nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); K.push(c.r, c.g, c.b); } });
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g;
        }
        const mt = (x, y, z, sx, sy, sz, rx, ry, rz) => new T.Matrix4().compose(V(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz));
        const kut = (w, h, d) => new T.BoxGeometry(w, h, d), sil = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 12), kure = new T.SphereGeometry(1, 16, 12);
        const ekle = (p, g, m, x, y, z, golge) => { const k = new T.Mesh(g, m); k.position.set(x || 0, y || 0, z || 0); k.castShadow = golge === 1; k.receiveShadow = golge === 2; p.add(k); return k; };
        function tuval(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, rn.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
        const yaziT = (m, w, h, fg, bg) => tuval(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let b = h * 0.68; g.font = '700 ' + b + 'px "Barlow Condensed","Arial Narrow",Arial'; const gw = g.measureText(m).width; if (gw > w * 0.92) { b *= w * 0.92 / gw; g.font = '700 ' + b + 'px "Barlow Condensed","Arial Narrow",Arial'; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, w / 2, h * 0.54); });
        const at2 = (o) => { o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material && q.material !== vMat && !q.material.userData.ortak) { if (q.material.map && q.material.map !== hedefT) q.material.map.dispose(); q.material.dispose(); } }); if (o.parent) o.parent.remove(o); };
        const hedefT = tuval(1024, 1024, (g) => { ['#fff', '#fff', '#222', '#222', '#2fa4dd', '#2fa4dd', '#e8392f', '#e8392f', '#ffd91f', '#ffd91f'].forEach((c, i) => { g.beginPath(); g.arc(512, 512, 511 * (10 - i) / 10, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = 3; g.strokeStyle = i === 3 ? '#fff' : '#222'; g.stroke(); }); g.beginPath(); g.arc(512, 512, 25.6, 0, 7); g.stroke(); });

        /* ---------- saha ---------- */
        let saha = null, cimen = null, yer = '', M = 18, isimler = [], seyG = [], cosk = 0;
        // 🖥️ skor panosu + saat panosu: yazı değişince yeniden çizilir
        const pano = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return { c, t, k: '' }; }, P1 = pano(1024, 336), P2 = pano(256, 144), YAZ = '"Barlow Condensed","Arial Narrow",Arial', SRENK = { bos: '#8d939b', hazir: '#ff4b3e', at: '#3ddc6c', son: '#ffd93b', bitti: '#ff4b3e' };
        let sonP = { s: { f: 'bos', t: '' }, b: '', l: [] };
        function panoCiz(y) {
            sonP = Object.assign(sonP, y || {}); const s = sonP.s, r = SRENK[s.f], k2 = s.f + s.t, k1 = k2 + sonP.b + JSON.stringify(sonP.l);
            if (P2.k !== k2) { P2.k = k2; const g = P2.c.getContext('2d'); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 256, 144); g.strokeStyle = r; g.lineWidth = 10; g.strokeRect(5, 5, 246, 134); g.fillStyle = r; g.font = '700 108px ' + YAZ; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.t, 128, 80); P2.t.needsUpdate = true; }
            if (P1.k !== k1) { P1.k = k1; const g = P1.c.getContext('2d'); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 1024, 336); g.fillStyle = '#e2600a'; g.fillRect(0, 0, 1024, 62); g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '700 46px ' + YAZ; g.textAlign = 'left'; g.fillText('DAĞ OKÇULUK', 24, 34); g.textAlign = 'right'; g.fillText(sonP.b, 1000, 34);
                g.textAlign = 'center'; g.fillStyle = r; g.font = '700 190px ' + YAZ; g.fillText(s.t, 225, 208); g.fillStyle = '#33363b'; g.fillRect(448, 82, 4, 234);
                sonP.l.slice(0, 3).forEach((x, i) => { const yy = 118 + i * 82; g.textAlign = 'left'; g.font = '700 66px ' + YAZ; g.fillStyle = x.r; g.fillText(x.y + '. ' + x.ad, 480, yy, 390); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(x.p, 1000, yy); }); P1.t.needsUpdate = true; }
        }
        const G_SEY = [birles([[sil(0.13, 0.2, 0.5, 7), '#ffffff', mt(0, 0.32)], [kut(0.34, 0.16, 0.36), '#3a4458', mt(0, 0.08, 0.1)]]), birles([[new T.SphereGeometry(0.115, 7, 5), '#e8b48e', mt(0, 0.7, 0)], [new T.SphereGeometry(0.125, 7, 3, 0, 6.2832, 0, 1.5), '#3a2416', mt(0, 0.715, -0.015)]])];
        function tribun(tb, cim) {
            const yr = [], R0 = cim ? 7.2 : 5.95, AR = cim ? 0.72 : 0.6, SI = cim ? 4 : 3, parca = M > 30 ? [[-1.5, -14], [-M + 7, -M - 2]] : [[-1.5, -M - 1]];
            parca.forEach((q) => { const L0 = q[0] - q[1]; [-1, 1].forEach((s) => { for (let r = 0; r < SI; r++) { tb.push([kut(AR, 0.3 + r * 0.4, L0), r % 2 ? '#8d939b' : '#767c85', mt(s * (R0 + r * AR), (0.3 + r * 0.4) / 2, (q[0] + q[1]) / 2)]); for (let z = q[0] - 0.4; z > q[1] + 0.3; z -= 0.66) if (rnd() < 0.8) yr.push([s * (R0 + r * AR), 0.3 + r * 0.4, z + (rnd() - 0.5) * 0.16, s < 0 ? PI / 2 : -PI / 2]); } tb.push([kut(0.07, 0.62, L0), '#e2600a', mt(s * (R0 - AR * 0.62), 0.31, (q[0] + q[1]) / 2)]); }); });
            const Z0 = cim ? 8 : 5; for (let r = 0; r < SI; r++) { tb.push([kut(12.4, 0.3 + r * 0.4, AR), r % 2 ? '#8d939b' : '#767c85', mt(0, (0.3 + r * 0.4) / 2, Z0 + r * AR)]); for (let x = -5.8; x < 5.9; x += 0.66) if (rnd() < 0.85) yr.push([x + (rnd() - 0.5) * 0.14, 0.3 + r * 0.4, Z0 + r * AR, PI]); }
            if (cim) for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * 10.6, z = 4 - (i >> 1) * (M + 4) / 5; tb.push([kut(0.06, 4.6, 0.06), '#d9dce0', mt(x, 2.3, z)], [kut(0.02, 0.7, 1.15), ['#ff7a1a', '#ffffff', '#39c2e8'][i % 3], mt(x, 4.2, z - 0.6)]); }
            // seyirciler sol / sağ / arka diye üç birleşik ağ: ekranda olmayan taraf hiç çizilmez (InstancedMesh renkleri r128'de kalite değişince kayboluyordu)
            const RN = ['#ff7a1a', '#ff7a1a', '#39c2e8', '#f4d03a', '#e8483f', '#f2f2f2', '#5b8cff', '#7ddc3a'].map(C); seyG = [];
            [yr.filter((a) => a[3] === PI / 2), yr.filter((a) => a[3] === -PI / 2), yr.filter((a) => a[3] === PI)].forEach((l, q) => {
                const n0 = G_SEY.reduce((a, g) => a + g.attributes.position.count, 0), A = new Float32Array(n0 * l.length * 3), B = new Float32Array(n0 * l.length * 3), K = new Float32Array(n0 * l.length * 3); let w = 0;
                l.forEach((a, i) => { const c = Math.cos(a[3]), s = Math.sin(a[3]), o = 0.92 + ((i * 7) % 5) * 0.04, rk = RN[(i * 5 + q * 3 + (i >> 2)) % RN.length]; G_SEY.forEach((g, b) => { const p = g.attributes.position.array, n = g.attributes.normal.array, r = g.attributes.color.array; for (let j = 0; j < p.length; j += 3, w += 3) { A[w] = a[0] + (p[j] * c + p[j + 2] * s) * o; A[w + 1] = a[1] + p[j + 1] * o; A[w + 2] = a[2] + (p[j + 2] * c - p[j] * s) * o; B[w] = n[j] * c + n[j + 2] * s; B[w + 1] = n[j + 1]; B[w + 2] = n[j + 2] * c - n[j] * s; const x = !b && r[j] > 0.99; K[w] = x ? rk.r : r[j]; K[w + 1] = x ? rk.g : r[j + 1]; K[w + 2] = x ? rk.b : r[j + 2]; } }); });
                const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('normal', new T.BufferAttribute(B, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); seyG.push(ekle(saha, g, vMat, 0, 0, 0));
            });
            const k = cim ? Math.max(1, M / 22) : Math.max(1, Math.min(1.5, M / 22)), bw = 7.2 * k, bh = bw * 336 / 1024, by = cim ? 2.7 + bh / 2 : Math.min(5.5 - bh / 2, 3.2 + bh / 2); if (cim) [-1, 1].forEach((s) => tb.push([kut(0.16, by, 0.16), '#3a3d42', mt(s * bw * 0.38, by / 2, -M - 4.75)])); tb.push([kut(bw + 0.2, bh + 0.2, 0.16), '#1d1f22', mt(0, by, -M - 4.7)]);
            ekle(saha, new T.PlaneGeometry(bw, bh), BM({ map: P1.t, fog: false }), 0, by, -M - 4.6); [-1, 1].forEach((s) => { const X = s * 4.95; tb.push([kut(0.08, 1.5, 0.08), '#26282b', mt(X, 0.75, -6.3)], [kut(1.3, 0.76, 0.1), '#1d1f22', mt(X, 1.7, -6.3)]); ekle(saha, new T.PlaneGeometry(1.22, 0.686), BM({ map: P2.t, fog: false }), X, 1.7, -6.24); });
        }
        // vurulan halka bir an parlar
        const hfM = BM({ transparent: true, opacity: 0, depthWrite: false, color: 0xffffff }), hf = new T.Mesh(new T.RingGeometry(0.1, 0.2, 48), hfM); hf.visible = false; S.add(hf);
        function halkaParla(j, v) { if (v === 'M') { hf.visible = false; return; } const w = YUZ[M] / 2000, n = v === 'X' ? 10 : +v; hf.geometry.dispose(); hf.geometry = new T.RingGeometry(v === 'X' ? 0.001 : (10 - n) * w, v === 'X' ? w * 0.5 : (11 - n) * w, 56); hf.position.set(xOf(j), HY, -M + 0.004); hfM.opacity = 0.75; hf.visible = true; }
        function sahaKur(y, m) {
            if (saha && y === yer && m === M) return; if (saha) at2(saha); yer = y; M = m; saha = new T.Group(); S.add(saha); cimen = null; sd = 7; const cim = y === 'cim', W = 15.5;
            const cz = [], tb = [], adim = M > 20 ? 10 : 5, tabela = (n, yy) => { tb.push([kut(0.76, 0.4, 0.04), '#26282b', mt(-5.4, yy, -n)], [kut(0.05, yy, 0.05), '#26282b', mt(-5.4, yy / 2, -n)]); ekle(saha, new T.PlaneGeometry(0.72, 0.36), BM({ map: yaziT(n + ' m', 256, 128, '#fff', '#e2600a') }), -5.4, yy, -n + 0.03); };
            for (let n = 0; n <= M; n += adim) { cz.push([new T.PlaneGeometry(11, n ? 0.05 : 0.1), '#ffffff', mt(0, 0.008, -n, 1, 1, 1, -PI / 2)]); if (n) tabela(n, 0.55); }
            if (M % adim) { cz.push([new T.PlaneGeometry(11, 0.06), '#ff7a1a', mt(0, 0.009, -M, 1, 1, 1, -PI / 2)]); tabela(M, 1.05); }
            for (let j = 0; j < GRUP; j++) { // hedef ayakları
                const x = xOf(j), w = YUZ[M] / 100, b = w > 1 ? 1.4 : 1.2, th = '#a8733f';
                tb.push([kut(b, b, 0.2), cim ? '#d8b56a' : '#30343a', mt(x, HY, -M - 0.11)], [kut(0.07, 2.05, 0.07), th, mt(x - 0.5, 1, -M - 0.3, 1, 1, 1, 0.13)], [kut(0.07, 2.05, 0.07), th, mt(x + 0.5, 1, -M - 0.3, 1, 1, 1, 0.13)], [kut(0.07, 2, 0.07), th, mt(x, 0.95, -M - 0.75, 1, 1, 1, -0.33)], [kut(1.15, 0.07, 0.1), th, mt(x, HY - b / 2 - 0.04, -M - 0.12)], [new T.PlaneGeometry(w * 1.06, w * 1.06), '#fbfaf5', mt(x, HY, -M - 0.006)]);
                const c = ekle(saha, new T.CircleGeometry(w / 2, 48), hedefM, x, HY, -M); c.userData.h = 1;
            }
            tribun(tb, cim); ekle(saha, birles(cz), vMat, 0, 0, 0, 2); ekle(saha, birles(tb), vMat, 0, 0, 0, 1);
            if (cim) {
                S.background = C('#a9d3ee'); S.fog = new T.Fog(0xffffff, 80, 480); S.fog.color.copy(C('#cfe3ee')); hemi.color = C('#e4f0ff'); hemi.groundColor = C('#7f9a52'); hemi.intensity = 0.72; gun3.color = C('#fff0d4'); gun3.intensity = 0.85;
                ekle(saha, new T.SphereGeometry(700, 24, 16), BM({ side: T.BackSide, fog: false, map: tuval(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.52); q.addColorStop(0, '#2c78c4'); q.addColorStop(0.7, '#86bfe8'); q.addColorStop(1, '#dcebf1'); g.fillStyle = q; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { const cx = rnd() * w, cy = h * (0.27 + rnd() * 0.16); for (let j = 0; j < 14; j++) { const r = 5 + rnd() * 13, X = cx + (rnd() - 0.5) * 70, Y = cy + (rnd() - 0.5) * 9, z = g.createRadialGradient(X, Y, 0, X, Y, r); z.addColorStop(0, 'rgba(255,255,255,.5)'); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } } }) }));
                const z = ekle(saha, new T.PlaneGeometry(1200, 1200), new T.MeshLambertMaterial({ map: tuval(512, 512, (g, w, h) => { g.fillStyle = '#5f9a38'; g.fillRect(0, 0, w, h); g.fillStyle = '#6ca843'; g.fillRect(0, 0, w, h / 2); for (let i = 0; i < 12000; i++) { g.fillStyle = 'hsla(' + (82 + rnd() * 28) + ',' + (42 + rnd() * 20) + '%,' + (24 + rnd() * 24) + '%,.45)'; g.fillRect(rnd() * w, rnd() * h, 1.5, 2 + rnd() * 5); } }, [200, 200]) }), 0, 0, 0, 2); z.rotation.x = -PI / 2;
                const o = new T.Object3D(), tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute([-0.008, 0, 0, 0.008, 0, 0, 0.006, 0.07, 0.012], 3));
                cimen = new T.InstancedMesh(tg, BM({ color: C('#6fa83f'), side: T.DoubleSide }), 4500); for (let i = 0; i < 4500; i++) { o.position.set((rnd() - 0.5) * 15, 0, 4 - rnd() * rnd() * 18); o.rotation.y = rnd() * 6.3; o.scale.setScalar(0.5 + rnd() * 0.8); o.updateMatrix(); cimen.setMatrixAt(i, o.matrix); } cimen.frustumCulled = false; cimen.visible = kal0 < 2; saha.add(cimen);
                const ag = birles([[sil(0.14, 0.24, 2.4, 6), '#5d4128', mt(0, 1.1)], [new T.ConeGeometry(2, 3.2, 8), '#2c5a2c', mt(0, 3)], [new T.ConeGeometry(1.5, 3.2, 8), '#33682f', mt(0, 4.55)], [new T.ConeGeometry(1, 3.2, 8), '#3d7636', mt(0, 6.1)]]), n = 120, or = new T.InstancedMesh(ag, vMat, n);
                for (let i = 0; i < n; i++) { const yan = i < 72, s = 0.75 + rnd() * 0.8; o.position.set(yan ? (i % 2 ? 1 : -1) * (13 + rnd() * 30) : (rnd() - 0.5) * 110, 0, yan ? 14 - rnd() * (M + 45) : -M - 20 - rnd() * 35); o.rotation.y = rnd() * 6; o.scale.setScalar(s); o.updateMatrix(); or.setMatrixAt(i, o.matrix); } or.frustumCulled = false; saha.add(or);
                const dg = new T.PlaneGeometry(1000, 170, 70, 12), p = dg.attributes.position, rk = []; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) / 85, h = (1 - Math.abs(v)) * (62 + 34 * Math.sin(x * 0.013 + 1) + 22 * Math.sin(x * 0.037) + 10 * Math.sin(x * 0.09 + v * 5)) + (rnd() - 0.5) * 9; p.setXYZ(i, x + (rnd() - 0.5) * 6, Math.max(-2, h), -p.getY(i)); const c = C(h > 74 ? '#f4f7fa' : h > 48 ? '#8b95a0' : h > 20 ? '#6a8573' : '#587a4e'); rk.push(c.r, c.g, c.b); }
                dg.setAttribute('color', new T.Float32BufferAttribute(rk, 3)); const d2 = dg.toNonIndexed(); dg.dispose(); d2.computeVertexNormals(); ekle(saha, d2, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, -M - 300);
            } else {
                S.background = C('#d9d6cf'); S.fog = null; hemi.color = C('#ffffff'); hemi.groundColor = C('#c9b79c'); hemi.intensity = 0.82; gun3.color = C('#fff8ee'); gun3.intensity = 0.42;
                const LL = M + 16, H = 6, z0 = -M / 2 - 1;
                const z = ekle(saha, new T.PlaneGeometry(W, LL), new T.MeshLambertMaterial({ map: tuval(512, 512, (g, w, h) => { for (let x = 0; x < 8; x++) for (let yy = -1; yy < 3; yy++) { g.fillStyle = 'hsl(' + (29 + rnd() * 5) + ',' + (46 + rnd() * 10) + '%,' + (54 + rnd() * 9) + '%)'; g.fillRect(x * 64, yy * 200 + (x % 3) * 70, 63, 199); } g.globalAlpha = 0.12; g.fillStyle = '#5a3210'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * w, rnd() * h, 1, 20 + rnd() * 60); }, [W / 1.4, LL / 1.4]) }), 0, 0, z0, 2); z.rotation.x = -PI / 2;
                const b = [[kut(W, H, 0.2), '#e9e6df', mt(0, H / 2, -M - 9)], [kut(W, H, 0.2), '#e9e6df', mt(0, H / 2, 7)], [kut(W, 3.4, 0.05), '#41644f', mt(0, 1.7, -M - 5)], [new T.PlaneGeometry(W, LL), '#c9c8c4', mt(0, H, z0, 1, 1, 1, PI / 2)]], is = [];
                [-1, 1].forEach((s) => { b.push([kut(0.2, H, LL), '#e9e6df', mt(s * W / 2, H / 2, z0)], [kut(0.24, 1.3, LL), '#2b2d31', mt(s * W / 2, 0.65, z0)], [kut(0.25, 0.14, LL), '#e2600a', mt(s * W / 2, 1.37, z0)]); for (let q = 4; q > -M - 6; q -= 4) is.push([kut(0.32, 1.2, 2.6), '#cfe6f5', mt(s * W / 2, 4.4, q)]); });
                for (let q = 4; q > -M - 8; q -= 4) { b.push([kut(W, 0.35, 0.18), '#8d9198', mt(0, H - 0.2, q - 2)]); [-4, 0, 4].forEach((x) => is.push([kut(1.6, 0.06, 0.32), '#ffffff', mt(x, H - 0.12, q)])); }
                ekle(saha, birles(b), vMat); ekle(saha, birles(is), BM({ vertexColors: true }));
            }
            isimler = []; for (let j = 0; j < GRUP; j++) { const k = ekle(saha, new T.PlaneGeometry(0.72, 0.25), BM({ color: 0xffffff }), xOf(j), HY + (YUZ[M] > 100 ? 0.7 : 0.6) + 0.17, -M - 0.02); k.visible = false; isimler.push(k); }
            saplilar = []; sapliYaz(); hatlar.forEach((h) => { h.ad2 = null; });
        }
        const hedefM = new T.MeshLambertMaterial({ map: hedefT }); hedefM.userData.ortak = 1;

        /* ---------- sporcu (ortak geometriler bir kez kurulur) ---------- */
        const lathe = (p, sx) => { const g = new T.LatheGeometry(new T.SplineCurve(p.map((a) => new T.Vector2(a[0], a[1]))).getPoints(18), 20); g.scale(sx, 1, 1); g.computeVertexNormals(); return g; };
        const arasi = (a, b, r1, r2, c) => { const d = b.clone().sub(a), l = d.length(), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); return [[sil(r2, r1, l, 12), c, new T.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1))], [kure, c, mt(a.x, a.y, a.z, r1)], [kure, c, mt(b.x, b.y, b.z, r2)]]; };
        const TEN = '#e2ae88', UST = '#24262a', PAN = '#363a42', SAC = '#2c1c14', BEY = '#ffffff';
        const G_GOV = (() => {
            let l = []; [-1, 1].forEach((s) => { const a = V(0, 0.8, s * 0.075), b = V(0.025, 0.45, s * 0.13), c = V(0, 0.09, s * 0.17); l = l.concat(arasi(a, b, 0.085, 0.06, PAN), arasi(b, c, 0.06, 0.042, PAN)); l.push([kure, '#f2f2f2', mt(0.045, 0.045, s * 0.175, 0.125, 0.05, 0.05)]); });
            l.push([lathe([[0, 0.72], [0.1, 0.73], [0.145, 0.8], [0.135, 0.88], [0.125, 0.95]], 0.72), PAN], [lathe([[0.138, 0.83], [0.132, 0.92], [0.135, 1.02], [0.155, 1.14], [0.165, 1.23], [0.13, 1.295], [0.06, 1.325], [0, 1.33]], 0.66), UST], [lathe([[0.139, 0.845], [0.142, 0.865], [0.139, 0.885]], 0.72), '#111111']);
            l = l.concat(arasi(V(0, 1.3, 0), V(0.005, 1.4, -0.005), 0.045, 0.042, TEN)); const h = (x, y, z) => [0.005 + x, 1.485 + y, -0.01 + z], k = (c, x, y, z, a, b, d, rx) => { const q = h(x, y, z); l.push([kure, c, mt(q[0], q[1], q[2], a, b, d, rx)]); };
            k(TEN, 0, 0, 0, 0.088, 0.112, 0.1); k(TEN, 0, -0.06, -0.03, 0.058, 0.052, 0.062); const q = h(0, 0.012, 0.012); l.push([new T.SphereGeometry(1, 18, 10, 0, 6.2832, 0, 1.75), SAC, mt(q[0], q[1], q[2], 0.098, 0.116, 0.108, 0.42)]);
            [-1, 1].forEach((s) => { k('#ffffff', s * 0.033, 0.012, -0.087, 0.016, 0.011, 0.012); k('#2a1a10', s * 0.033, 0.011, -0.096, 0.008, 0.009, 0.005); k(TEN, s * 0.088, -0.005, 0.008, 0.014, 0.026, 0.019); k(SAC, s * 0.033, 0.033, -0.092, 0.02, 0.0045, 0.008); }); k('#d89f78', 0, -0.018, -0.102, 0.012, 0.02, 0.016); k('#b5645a', 0, -0.05, -0.089, 0.023, 0.0055, 0.007);
            for (let j = 0; j < 4; j++) l.push([sil(0.005, 0.005, 0.5, 6), '#23262a', mt(0.005 + (j % 2) * 0.03, 0.95, 0.235 + (j >> 1) * 0.025, 1, 1, 1, 0.2)]);
            return birles(l);
        })();
        const G_AKS = (() => { // sporcunun rengi: yelek bandı, şapka, taban, sadak, ok tüyleri
            const l = [[lathe([[0.142, 0.95], [0.143, 1.02], [0.16, 1.12]], 0.69)], [new T.SphereGeometry(1, 18, 10, 0, 6.2832, 0, 1.35), '#fff', mt(0.005, 1.515, -0.01, 0.102, 0.105, 0.112)], [new T.CylinderGeometry(0.078, 0.078, 0.013, 18, 1, false, PI / 2, PI), '#fff', mt(0.005, 1.537, -0.095, 1, 1, 1.15)], [sil(0.05, 0.04, 0.38, 12), '#fff', mt(0.02, 0.72, 0.2, 1, 1, 1, 0.25)]];
            [-1, 1].forEach((s) => l.push([kut(0.23, 0.022, 0.09), '#fff', mt(0.045, 0.012, s * 0.175)])); for (let j = 0; j < 4; j++) l.push([kut(0.03, 0.08, 0.004), '#fff', mt(0.005 + (j % 2) * 0.03, 1.15, 0.275 + (j >> 1) * 0.025, 1, 1, 1, 0.2)], [kut(0.004, 0.08, 0.03), '#fff', mt(0.005 + (j % 2) * 0.03, 1.15, 0.275 + (j >> 1) * 0.025, 1, 1, 1, 0.2)]); return birles(l);
        })();
        const UK = 0.27, OK = 0.25, G_UST = birles(arasi(V(0, 0, 0), V(0, UK, 0), 0.048, 0.037, UST)), G_ONK = birles(arasi(V(0, 0, 0), V(0, OK, 0), 0.035, 0.026, TEN).concat([[kure, TEN, mt(0, OK + 0.015, 0, 0.032, 0.042, 0.034)]]));
        const boru = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => V(a[0], a[1], a[2]))), 16, r, 6);
        const G_KABZA = birles([[boru([[0, -0.26, 0.012], [0, -0.12, -0.035], [0, 0, -0.005], [0, 0.12, -0.035], [0, 0.26, 0.012]], 0.016)], [kure, '#fff', mt(0, -0.05, -0.53, 0.016)]]), G_DEN = birles([[kure, '#141414', mt(0, 0, 0, 0.021, 0.062, 0.025)], [sil(0.006, 0.006, 0.5, 6), '#141414', mt(0, -0.05, -0.27, 1, 1, 1, PI / 2)]]);
        const G_KOL = [1, -1].map((s) => { const g = boru([[0, 0, 0], [0, s * 0.17, 0.035], [0, s * 0.33, 0.12], [0, s * 0.41, 0.135], [0, s * 0.46, 0.11]], 0.0085); g.scale(1.8, 1, 1); return birles([[g, BEY]]); });
        // ok: nok orijinde, uç −z yönünde
        const G_OKG = birles([[sil(0.0075, 0.0075, 0.7, 6), '#23262a', mt(0, 0, -0.35, 1, 1, 1, PI / 2)], [new T.ConeGeometry(0.0095, 0.045, 6), '#d5d9de', mt(0, 0, -0.72, 1, 1, 1, -PI / 2)]]), G_OKT = (() => { const l = [[kure, '#fff', mt(0, 0, -0.004, 0.013)]]; for (let i = 0; i < 3; i++) l.push([kut(0.003, 0.034, 0.11), '#fff', new T.Matrix4().makeRotationZ(i * 2.094).multiply(mt(0, 0.02, -0.085))]); return birles(l); })();
        const yonelt = (o, p, y) => o.lookAt(p.x - y.x, p.y - y.y, p.z - y.z);
        function dirsek(a, h, pole) { const d = h.clone().sub(a); let l = d.length(); const en = UK + OK - 0.004; if (l > en) { l = en; h.copy(a).addScaledVector(d.normalize(), l); } else d.normalize(); const x = (UK * UK - OK * OK + l * l) / (2 * l), y = Math.sqrt(Math.max(0, UK * UK - x * x)), q = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(q, y); }
        const kemikKoy = (m, a, b) => { m.position.copy(a); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); };
        const ipM = new T.LineBasicMaterial({ color: 0xffffff });
        function sporcu(j) {
            const g = new T.Group(); g.position.x = xOf(j); g.visible = false; S.add(g); const rk = L('#ff7a1a'); g.add(ekle(g, G_GOV, vMat, 0, 0, 0, 1)); ekle(g, G_AKS, rk, 0, 0, 0, 1);
            const y = new T.Group(); g.add(y); ekle(y, G_KABZA, rk, 0, 0, 0, 1); ekle(y, G_DEN, vMat); const kol = G_KOL.map((k, i) => ekle(y, k, vMat, 0, (i ? -1 : 1) * 0.25, 0.01, 1));
            const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)); const ip = new T.Line(kg, ipM); ip.frustumCulled = false; g.add(ip);
            const ok = new T.Group(); g.add(ok); ekle(ok, G_OKG, vMat); ekle(ok, G_OKT, rk);
            const uL = ekle(g, G_UST, vMat, 0, 0, 0, 1), fL = ekle(g, G_ONK, vMat, 0, 0, 0, 1), uR = ekle(g, G_UST, vMat, 0, 0, 0, 1), fR = ekle(g, G_ONK, vMat, 0, 0, 0, 1);
            const isim = new T.Sprite(new T.SpriteMaterial({ fog: false })); isim.scale.set(0.38, 0.107, 1); isim.position.y = 1.73; g.add(isim);
            const sL = V(0, 1.25, -0.165), sR = V(0, 1.25, 0.165), A = { g, isim, rk, ad2: null, dolu: false, kalk: 0, cek: 0, var: true, aci: 0, sev: 0, kazan: false, nk: V(0, 0, 0), f: j * 2 };
            A.poz = (t) => {
                const k1 = ez(A.kalk), c = A.cek, ca = Math.cos(A.aci * k1), sa = Math.sin(A.aci * k1), uz = mix(0.36, 0.5, c), e = V(mix(0.2, 0.035, k1), mix(0.93, 1.27 + sa * uz, k1) + Math.sin(t * 1.7 + A.f) * 0.004, mix(-0.3, -0.165 - ca * uz, k1));
                if (A.sev) e.set(mix(e.x, 0.05, A.sev), mix(e.y, 1.72 + 0.05 * Math.sin(t * 9), A.sev), mix(e.z, -0.3, A.sev));
                const dL = dirsek(sL, e, V(0.5, -1, 0)); kemikKoy(uL, sL, dL); kemikKoy(fL, dL, e);
                y.position.copy(e); y.rotation.set(mix(-0.55, A.aci, k1), 0, mix(-0.35, 0, k1)); kol[0].rotation.x = c * 0.14; kol[1].rotation.x = -c * 0.14; y.updateMatrix(); kol.forEach((q) => q.updateMatrix());
                const u0 = V(0, 0.46, 0.11).applyMatrix4(kol[0].matrix).applyMatrix4(y.matrix), u1 = V(0, -0.46, 0.11).applyMatrix4(kol[1].matrix).applyMatrix4(y.matrix), nk = u0.clone().add(u1).multiplyScalar(0.5); if (A.var) nk.lerp(V(0.06, 1.385, -0.075), c);
                const er = V(0.06, 0.78, 0.2); if (A.var) er.lerp(nk.clone().add(V(0.012, 0, 0.012)), k1); else er.lerp(V(0.08, 1.33, 0.06), k1);
                if (A.sev) er.set(mix(er.x, 0.05, A.sev), mix(er.y, 1.74 + 0.05 * Math.sin(t * 9 + 1), A.sev), mix(er.z, 0.3, A.sev));
                const dR = dirsek(sR, er, V(0.15, A.var ? mix(-0.6, -0.42, k1) : -0.2, 1)); kemikKoy(uR, sR, dR); kemikKoy(fR, dR, er);
                const p = kg.attributes.position; p.setXYZ(0, u0.x, u0.y, u0.z); p.setXYZ(1, nk.x, nk.y, nk.z); p.setXYZ(2, u1.x, u1.y, u1.z); p.needsUpdate = true;
                ok.visible = A.var && k1 > 0.05 && !A.sev; ok.position.copy(nk); if (ok.visible) yonelt(ok, V(g.position.x + nk.x, g.position.y + nk.y, nk.z), e.clone().add(V(0.02, 0.03, 0)).sub(nk)); A.nk.copy(nk);
            };
            return A;
        }
        const kursu = new T.Group(); kursu.visible = false; S.add(kursu); const KY = { 1: 0.52, 2: 0.34, 3: 0.2 }, MAD = { 1: '#ffc928', 2: '#d5dbe4', 3: '#c9803f' };
        function kursuKur(l) { while (kursu.children.length) at2(kursu.children[0]); const q = []; l.forEach((x) => { const h = KY[x.yer] || 0.12; q.push([kut(1.5, h, 1.1), x.yer === 1 ? '#ff7a1a' : '#e9e6df', mt(x.x, h / 2, 0)], [sil(0.075, 0.075, 0.02, 20), MAD[x.yer] || '#aab', mt(x.x, h + 1.1, -0.19, 1, 1, 1, PI / 2)], [kut(0.03, 0.24, 0.01), '#d0342c', mt(x.x, h + 1.22, -0.165)]); }); ekle(kursu, birles(q), vMat, 0, 0, 0, 1); l.forEach((x) => { const h = KY[x.yer] || 0.12; if (h > 0.15) { const p = ekle(kursu, new T.PlaneGeometry(0.5, h * 0.86), BM({ map: yaziT(String(x.yer), 128, 96, '#17181a', x.yer === 1 ? '#ff7a1a' : '#e9e6df') }), x.x, h / 2, -0.56); p.rotation.y = PI; } }); }
        const hatlar = []; for (let j = 0; j < GRUP; j++) hatlar.push(sporcu(j));
        function kisiKoy(j, k) { // k: {ad, r} ya da null
            const A = hatlar[j], im = k ? k.ad + k.r : ''; A.dolu = !!k; A.g.visible = !!k; const b = isimler[j]; if (A.ad2 === im) return; A.ad2 = im; if (b) b.visible = !!k; if (!k) return;
            A.rk.color.copy(C(k.r)); if (A.isim.material.map) A.isim.material.map.dispose(); A.isim.material.map = yaziT(k.ad, 256, 72, '#111', k.r); A.isim.material.needsUpdate = true; if (b) { b.material.map = A.isim.material.map; b.material.needsUpdate = true; }
        }

        /* ---------- oklar: saplı oklar + uçan ok tek çizimde ---------- */
        const ON = 64, okG = new T.InstancedMesh(G_OKG, vMat, ON), okT = new T.InstancedMesh(G_OKT, BM({ color: 0xffffff }), ON); okG.frustumCulled = okT.frustumCulled = false; for (let i = 0; i < ON; i++) okT.setColorAt(i, C('#fff')); okG.count = okT.count = 0; /* r128: renk dizisi o anki count kadar açılır, sıra önemli */ S.add(okG, okT);
        let saplilar = [], ucan = null; const yo = new T.Object3D(); yo.scale.setScalar(1.15);
        function sapliYaz() { const l = ucan ? saplilar.concat([ucan]) : saplilar, b = l.slice(-ON); b.forEach((o, i) => { okG.setMatrixAt(i, o.m); okT.setMatrixAt(i, o.m); okT.setColorAt(i, o.c); }); okG.count = okT.count = b.length; okG.instanceMatrix.needsUpdate = okT.instanceMatrix.needsUpdate = true; okT.instanceColor.needsUpdate = true; }
        const izM = BM({ transparent: true, opacity: 0.55, depthWrite: false }), IZN = 40; let iz = null;
        const izSil = () => { if (iz) { S.remove(iz); iz.geometry.dispose(); iz = null; } };
        // okun ucunun hedef yüzünü deldiği nokta. k: {x, y} Skor Gir hedefinden (halka 10 birim, y aşağı)
        let acS = 0; function vur(j, v, k) { const x = xOf(j), a = (acS += 2.1 + Math.random() * 0.6); if (v === 'M') return yer === 'salon' ? V(x + 0.95, 0.9, -M - 4.95) : V(x + 0.95, 0.02, -M - 2.4); if (k) { const b = YUZ[M] / 20000, r = Math.hypot(k.x, k.y); if (r < 100) return V(x + k.x * b, HY - k.y * b, -M); } const w = YUZ[M] / 2000, r = v === 'X' ? Math.random() * 0.4 * w : ((10 - v) + (v === '10' ? 0.55 + Math.random() * 0.35 : 0.15 + Math.random() * 0.7)) * w; return V(x + Math.cos(a) * r, HY + Math.sin(a) * r, -M); }
        // konfeti
        const KN = 180, kf = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.09), BM({ side: T.DoubleSide }), KN), kp = []; kf.visible = false; kf.frustumCulled = false; S.add(kf); for (let i = 0; i < KN; i++) { kp.push([(Math.random() - 0.5) * 9, 2 + Math.random() * 5, (Math.random() - 0.5) * 4, Math.random() * 6]); kf.setColorAt(i, C(['#ff7a1a', '#39c2e8', '#f4d03a', '#ffffff'][i % 4])); }

        /* ---------- atış akışı ---------- */
        let kesG = false, is = null, odak = 2, kutla = false, TH = 1, kapali = false, raf = 0, son = 0, zmn = 0;
        const SAP = 0.68; // ok arkasının hedef yüzüne uzaklığı: uç saplanır, arka geride ve (iniş açısı kadar) yukarıda kalır
        const inis = () => { const T1 = M / ayar().hiz; return V(0, -9.81 * T1 / 2 / ayar().hiz, -1).normalize(); };
        const yerOf = (u) => { const p = is.bas.clone().lerp(is.uc, u); p.y += 0.5 * 9.81 * is.T * is.T * u * (1 - u); return p; };
        function okKoy(u) { const p = yerOf(u), q = yerOf(u + 0.0005).sub(p); yo.position.copy(p); yonelt(yo, p, q); yo.rotateZ(u * is.T * 40); yo.updateMatrix(); ucan.m.copy(yo.matrix); sapliYaz(); is.p = p; }
        function firlat() {
            const A = hatlar[is.j]; A.kalk = A.cek = 1; A.var = true; A.poz(zmn); is.bas = A.nk.clone().add(A.g.position); is.son = vur(is.j, is.l[is.n], is.k[is.n]); is.uc = is.son.clone(); for (let i = 0; i < 5; i++) { const d = is.uc.clone().sub(is.bas); d.y -= 0.5 * 9.81 * is.T * is.T; is.uc.copy(is.son).addScaledVector(d.normalize(), -SAP); } ucan = { m: new T.Matrix4(), c: is.c, j: is.j, v: is.l[is.n] }; A.var = false; A.cek = 0; is.f = 'uc'; is.t = 0; ses(0);
            is.agir = is.n === is.l.length - 1; if (is.agir) is.kes = 1; izSil(); if (!is.n || is.agir) { const p = []; for (let i = 0; i <= 30; i++) p.push(yerOf(i / 30)); izM.color.copy(is.c); izM.opacity = 0.55; iz = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p), IZN, 0.011, 4), izM); iz.geometry.setDrawRange(0, 0); iz.frustumCulled = false; S.add(iz); }
        }
        function sapla() { okKoy(1); saplilar.push(ucan); ucan = null; sapliYaz(); is.f = 'bek'; is.t = 0; ses(1); halkaParla(is.j, is.l[is.n]); is.cb(is.n); }
        function bitirIs() { if (!is) return; const a = is; is = null; const A = hatlar[a.j]; A.kalk = 0; A.cek = 0; A.var = true; izSil(); ucan = null; kesG = true; a.r(); }
        // oklar: puan dizisi; cb(n) her ok saplanınca. Geç → atla(): kalanlar hemen saplanır.
        // ek: {k: konumlar, once(n): ok gerilirken, giris: açılış çekimi}
        function gerBasla() { is.f = 'ger'; is.t = 0; const A = hatlar[is.j], s = is.n === is.l.length - 1; if (!is.n || s) { is.kes = 1; A.kalk = A.cek = 0; A.var = true; } is.once && is.once(is.n, s); }
        function oyna(j, oklar, renk, hiz, cb, ek) {
            return new Promise((r) => { kutlaKapat(); odak = j; saplilar = saplilar.filter((o) => o.j !== j); sapliYaz(); if (!oklar.length) return r(); ek = ek || {}; canliYap(false); is = { j, l: oklar, k: ek.k || [], n: 0, f: 'giris', t: 0, T: M / hiz, c: C(renk), cb, r, once: ek.once, kes: 1 }; if (!ek.giris) gerBasla(); hatlar[j].aci = Math.min(0.35, Math.atan(9.81 * is.T / 2 / hiz)); son = 0; });
        }
        function atla() { if (!is) return; while (is && is.n < is.l.length) { if (is.f === 'bek') { is.n++; if (is.n >= is.l.length) break; } if (is.f !== 'uc') firlat(); sapla(); is.f = 'bek'; } bitirIs(); }
        function esitle(j, kisiler, sapli) { // sapli: hat → puanlar (yeniden açılışta / grup değişince son seri görünsün)
            if (is) return; odak = j < 0 ? 2 : j; for (let i = 0; i < GRUP; i++) kisiKoy(i, kisiler[i] || null);
            if (sapli) { saplilar = []; const d = inis(); sapli.forEach((x) => x.l.forEach((v, n) => { const p = vur(x.j, v, (x.k || [])[n]).addScaledVector(d, -SAP); yo.position.copy(p); yonelt(yo, p, d); yo.updateMatrix(); saplilar.push({ m: yo.matrix.clone(), c: C(x.r), j: x.j, v }); })); sapliYaz(); }
        }
        // test: saplı okların hedef düzlemini deldiği halka (0 = hedef dışı)
        function okHalka() { const b = V(0, 0, 0), d = V(0, 0, 0), w = YUZ[M] / 2000; return saplilar.map((o) => { b.setFromMatrixPosition(o.m); d.setFromMatrixColumn(o.m, 2).normalize(); const t = (-M - b.z) / d.z, X = b.x + d.x * t - xOf(o.j), Y = b.y + d.y * t - HY, r = Math.hypot(X, Y) / w; return { v: o.v, h: r < 0.5 ? 'X' : r > 10 ? 'M' : String(10 - Math.floor(r)), x: X / w * 10, y: -Y / w * 10 }; }); }
        let canli = false; function canliYap(v) { if (canli === !!v) return; canli = !!v; if (!canli) hatlar.forEach((h) => { h.kalk = h.cek = 0; h.var = true; }); else hatlar.forEach((h) => { h.aci = Math.min(0.35, Math.atan(9.81 * M / 2 / ayar().hiz / ayar().hiz)); }); }
        function kutlaAc(l) { canliYap(false); hf.visible = false; kursuKur(l.map((x, i) => ({ yer: x.yer, x: xOf([2, 1, 3][i]) }))); kursu.visible = true; cosk = 3; const yr = [2, 1, 3]; for (let i = 0; i < GRUP; i++) { const n = yr.indexOf(i); const k = n >= 0 ? l[n] : null; kisiKoy(i, k); hatlar[i].kazan = !!(k && k.yer === 1); hatlar[i].tab = k ? KY[k.yer] || 0.12 : 0; } saplilar = []; sapliYaz(); kutla = true; kf.visible = true; }
        function kutlaKapat() { kutla = false; kf.visible = false; kursu.visible = false; hatlar.forEach((h) => { h.kazan = false; h.tab = 0; h.sev = 0; h.g.position.y = 0; }); }

        /* ---------- kalite + kare ---------- */
        const BUT = [1.6e6, 1e6, 0.65e6, 0.4e6]; let kal0 = 0, ort = 0, say = 0, yavas = 0, sagP = 0, altP = 0, solP = 0, dik = false;
        function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; rn.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(BUT[kal0] / (w * h)))); rn.setSize(w, h, false); const a = (w - sagP - solP) / Math.max(80, h - altP); dik = a < 0.9; cam.aspect = w / h; cam.fov = a < 0.75 ? 62 : a < 1.2 ? 52 : 44; if (altP) cam.fov = Math.min(80, cam.fov * 1.15); if (sagP || altP || solP) cam.setViewOffset(w, h, (sagP - solP) / 2, altP / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
        function alan(s, a, l) { if (Math.abs(s - sagP) < 2 && Math.abs(a - altP) < 2 && Math.abs(l - solP) < 2) return; sagP = s; altP = a; solP = l; boyut(); }
        function hizOlc(h) { if (h > 0.25) return; ort += h; if (++say < 28) return; const o = ort / say; ort = say = 0; if (o < 0.024 || kal0 >= BUT.length - 1) { yavas = 0; return; } if (++yavas < 2) return; yavas = 0; kal0++; if (kal0 === 2) { gun3.castShadow = false; if (cimen) cimen.visible = false; } boyut(); }
        const kP = V(4, 3, 6), kB = V(0, 1, -5), hP = V(0, 0, 0), hB = V(0, 0, 0), kO = new T.Object3D();
        function kare(z) {
            if (kapali) return; raf = requestAnimationFrame(kare); if (!is && !kutla && z - son < 30) return; const ham0 = son ? (z - son) / 1000 : 0.016, ham = Math.min(0.1, ham0); son = z; if (!saha || kap.offsetParent === null) return; if (is && document.visibilityState === 'visible') hizOlc(ham0);
            const dt = ham * TH; zmn += ham; let yum = 4;
            if (is) {
                is.t += dt; const A = hatlar[is.j];
                const bas = !is.n, sn1 = is.n === is.l.length - 1; if (is.f === 'giris') { if (is.t > 2.8) gerBasla(); }
                else if (is.f === 'ger') { if (bas || sn1) { A.kalk = is.t / 0.45; A.cek = ez((is.t - 0.35) / (sn1 ? 0.9 : 0.6)); } if (is.t > (sn1 ? 1.7 : bas ? 1.1 : 0.3)) firlat(); }
                else if (is.f === 'uc') { const sure = is.agir ? Math.max(1, Math.min(2.4, is.T * 2.4)) : is.T, u = is.t / sure; /* son ok ağır çekim, ötekiler gerçek sürede */ if (u >= 1) sapla(); else { okKoy(u); if (iz) iz.geometry.setDrawRange(0, Math.floor(u * IZN) * 24); } }
                else { A.kalk = Math.max(0, 1 - is.t / 0.5); hfM.opacity = Math.max(0, 0.75 * (0.5 + 0.5 * Math.cos(is.t * 14)) * (1 - is.t)); if (iz) izM.opacity = Math.max(0, 0.55 - is.t * 0.7); const sonuncu = is.n >= is.l.length - 1; if (is.t > (sonuncu ? 1.5 : 0.8)) { if (sonuncu) bitirIs(); else { is.n++; gerBasla(); } } }
            } else if (canli) hatlar.forEach((h) => { if (!h.dolu) return; const p = (zmn * 0.13 + h.f * 0.31) % 1; h.kalk = p < 0.75 ? Math.min(1, p * 7) : Math.max(0, 1 - (p - 0.75) * 7); h.var = p < 0.62; h.cek = h.var ? ez((p - 0.14) / 0.16) : 0; });
            if (cosk > 0) { cosk = Math.max(0, cosk - ham * 0.9); const c = Math.min(1, cosk); seyG.forEach((g, i) => { g.position.y = Math.abs(Math.sin(zmn * 8 + i * 1.1)) * 0.2 * c; }); } else if (kutla) cosk = 0.6;
            hatlar.forEach((h) => { if (!h.dolu) return; h.sev += ((h.kazan ? 1 : 0) - h.sev) * Math.min(1, ham * 4); if (h.sev < 0.001) h.sev = 0; h.g.position.y = (h.tab || 0) + (h.sev > 0.5 ? Math.abs(Math.sin(zmn * 5)) * 0.1 : 0); h.poz(zmn); h.isim.visible = !is || is.f === 'giris'; });
            const x = xOf(odak), uz = dik ? 0.8 : 0, sonO = is && is.n === is.l.length - 1, ilkU = is && !is.n && !sonO && is.f === 'uc' && is.t < is.T * 0.5; if (is && !is.n && !sonO && is.f === 'uc' && !ilkU && !is.k1) { is.k1 = 1; is.kes = 1; } /* 1. ok: çizgiden izle, yarı yolda hedefe geç */
            if (kutla) { hP.set(Math.sin(zmn * 0.3) * 1.4, 1.75, dik ? -7.5 : -5.6); hB.set(0, dik ? 1.2 : 1.35, 0); yum = 2.5; }
            else if (is && is.f === 'giris') { const q = ez(is.t / 2.8); hP.set(mix(-4.4, x + 1.5, q), mix(yer === 'cim' ? 5 : 4.2, 1.6, q), mix(-Math.min(13, M * 0.7), -3.1 - uz, q)); hB.set(mix(0, x, q), mix(1.6, 1.15, q), 0.5); yum = 9; }
            else if (is && sonO && is.n && is.f === 'ger') { hP.set(x + 1.35 - is.t * 0.12, 1.5, -1.75 - uz); hB.set(x, 1.28, -0.15); yum = 8; }
            else if (is && is.f === 'uc' && sonO && is.p) { hP.set(is.p.x + 0.42, is.p.y + 0.26, is.p.z + 1.5); hB.set(is.p.x, is.p.y - 0.02, is.p.z - 3); yum = 14; }
            else if (is && !ilkU && is.f !== 'ger' || is && is.n) { if (is.l[is.n] === 'M' && is.f !== 'ger') { hP.set(x + 1.4, 1.7, -M + 2.2 + uz); hB.set(x + 0.5, 0.8, -M - 1.5); } else { const w = YUZ[M] / 100; const zy = sonO && is.f === 'bek' ? 0.82 : 1; hP.set(x + 0.45 * zy, HY + 0.16, -M + (0.95 + w * 1.35) * zy + uz); hB.set(x, HY, -M); } yum = 7; }
            else { const y = is ? ez(is.t / 1.1) : 0; hP.set(x + mix(1.75, 1.35, y), mix(1.85, 1.65, y), mix(3.5, 2.3, y) + uz); hB.set(x + 0.15, mix(1, 1.2, y), -3); }
            if (kesG || (is && is.kes)) { kesG = false; if (is) is.kes = 0; kP.copy(hP); kB.copy(hB); } const q = 1 - Math.exp(-yum * ham * (TH > 1 ? 1.5 : 1)); kP.lerp(hP, q); kB.lerp(hB, q); cam.position.copy(kP); cam.lookAt(kB);
            const fz = is && is.f !== 'ger' ? Math.max(-M, kP.z - 3) : 0; gun3.target.position.set(x, 0, fz); gun3.position.set(x + (yer === 'cim' ? 7 : 2), yer === 'cim' ? 13 : 16, fz + (kutla ? -8 : 8));
            if (kf.visible) { kp.forEach((p, i) => { p[1] -= ham * 0.9; if (p[1] < 0) p[1] = 5 + Math.random(); kO.position.set(p[0] + Math.sin(zmn + p[3]) * 0.2, p[1], p[2]); kO.rotation.set(zmn * 3 + p[3], zmn * 2 + p[3], 0); kO.updateMatrix(); kf.setMatrixAt(i, kO.matrix); }); kf.instanceMatrix.needsUpdate = true; }
            rn.render(S, cam);
        }
        boyut(); raf = requestAnimationFrame(kare);
        panoCiz();
        function kapat() { kapali = true; P1.t.dispose(); P2.t.dispose(); cancelAnimationFrame(raf); if (is) { const r = is.r; is = null; r(); } izSil(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); izM.dispose(); rn.dispose(); try { rn.forceContextLoss(); } catch (e) { } if (rn.domElement.parentNode) rn.domElement.parentNode.removeChild(rn.domElement); }
        return { okHalka, pano: panoCiz, canli: canliYap, cos: (n) => { cosk = Math.max(cosk, n); }, sahaKur, oyna, atla, esitle, kutlaAc, kutlaKapat, boyut, alan, kapat, hizlandir: (h) => { TH = h; }, durum: () => ({ yer, m: M, canli, kursu: kursu.visible, mesgul: !!is, faz: is ? is.f : '', odak, kutla, sapli: saplilar.length, kisi: hatlar.filter((h) => h.dolu).length, kalite: kal0, cagri: rn.info.render.calls, ucgen: rn.info.render.triangles }) };
    }

    /* ================================================================ arayüz */
    let D = null, _kilit = false, _bitir = null, _kurNo = 0, _sade = false, _webgl = null, _goster = null, _grupNo = -1;
    function webglVar() { if (_webgl != null) return _webgl; try { const c = document.createElement('canvas'), g = c.getContext('webgl'); _webgl = !!g && !(window.__shSade); const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { _webgl = false; } return _webgl; }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'); }
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']];
    function hizOku() { try { const v = +localStorage.getItem('dag_km_sh_hiz'); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return atabilenler().length >= 12 ? 2 : 1; }
    function hizUygula() { const v = hizOku(); if (D) D.hizlandir(v); document.querySelectorAll('#sh-ust [data-sh="hiz"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.h === v))); }
    function hizSec(v) { try { localStorage.setItem('dag_km_sh_hiz', String(v)); } catch (e) { } hizUygula(); }
    function gec() { if (!_kilit || !_bitir) return; const b = _bitir; if (D) D.atla(); b(); }
    function css() {
        if (el('sh-css')) return;
        if (!document.querySelector('link[href*="Barlow+Condensed"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'sh-css';
        st.textContent = [
            '.sh-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#17181a;font:600 18px/1.25 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;color:#fff;--sh-sag:0px;--sh-alt:0px;--sh-us:0px}',
            '.sh-sahne>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.sh-ust{position:absolute;left:10px;right:calc(var(--sh-us) + 10px);top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:stretch;z-index:2;pointer-events:none}',
            '.sh-kutu{background:rgba(20,21,23,.86);border-radius:10px;padding:5px 12px;pointer-events:auto;display:flex;align-items:center;gap:10px}.sh-kutu small{display:block;font-size:15px;color:#cfd2d7}.sh-kutu b{font-size:24px;line-height:1.05}',
            '.sh-sira{cursor:pointer}.sh-sonra{font-size:15px;color:#cfd2d7;white-space:nowrap}.sh-sonra span{text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px;color:#fff}',
            '.sh-sahne button{font:inherit;color:#fff;background:#3a3d42;border:0;border-radius:8px;min-height:40px;padding:2px 12px;cursor:pointer}.sh-sahne button:hover{background:#4a4e54}.sh-sahne button[aria-pressed=true]{background:#ff7a1a;color:#1b0e03}.sh-sahne button:focus-visible{outline:3px solid #fff;outline-offset:2px}',
            '.sh-hiz{gap:4px}.sh-hiz small{margin-right:4px}.sh-hiz .sh-gec{display:none;background:#24b35c;font-size:20px}.sh-ust.kilit .sh-gec{display:block}.sh-ust.kilit .sh-dug,.sh-ust.kilit .sh-sonra{display:none}',
            '.sh-saat b{min-width:2.1em;text-align:center;font-size:30px}.sh-saat.hazir b,.sh-saat.bitti b{color:#ff6a5e}.sh-saat.at b{color:#4be37a}.sh-saat.son b{color:#ffd93b}',
            '.sh-bant{position:absolute;left:0;right:var(--sh-sag);top:15%;z-index:4;text-align:center;pointer-events:none;opacity:0}.sh-bant b{display:inline-block;background:#ff7a1a;color:#1b0e03;padding:4px 34px;font-size:clamp(34px,5.6vw,92px);line-height:1.1;clip-path:polygon(18px 0,100% 0,calc(100% - 18px) 100%,0 100%)}.sh-bant.ac{animation:shbant var(--d,2s) both}@keyframes shbant{0%{opacity:0;transform:translateX(-30%)}12%,84%{opacity:1;transform:none}100%{opacity:0;transform:translateX(20%)}}',
            '.sh-simdi em{font-style:normal;color:#ffd93b;margin-left:14px}.sh-simdi i{font-style:normal;display:inline-grid;place-items:center;min-width:1.7em;height:1.5em;margin:0 2px;border-radius:6px;background:#3a3d42;color:#111;font-weight:700;vertical-align:middle}.sh-simdi i:empty{border:2px solid #6a6e75}.sh-simdi b{margin:0 12px 0 0}.sh-simdi u{text-decoration:none;margin-left:12px;font-weight:700}.sh-puan small{display:block;font-size:.2em;line-height:1.3;color:#fff}',
            '@media (prefers-reduced-motion:reduce){.sh-bant.ac{animation:shbant2 var(--d,2s) both}@keyframes shbant2{0%,100%{opacity:0}10%,90%{opacity:1}}}',
            '.sh-dug{display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap}.sh-dug button{background:rgba(20,21,23,.86)}',
            '.sh-tablo{position:absolute;left:10px;top:var(--sh-tt,74px);width:236px;background:rgba(20,21,23,.86);border-radius:10px;overflow:hidden;z-index:1;pointer-events:none}.sh-tablo header{display:flex;justify-content:space-between;padding:6px 12px;font-size:15px;color:#cfd2d7}',
            '.sh-tablo.gizli{display:none!important}.sh-s{display:grid;grid-template-columns:26px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:4px 12px;border-top:1px solid #3c3f44;font-size:20px}.sh-s.on{background:#4c311c}.sh-s i{font-style:normal;width:24px;height:24px;border-radius:6px;display:grid;place-items:center;color:#111;font-size:17px}.sh-s span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sh-s em{font-style:normal;font-size:14px;color:#bfc3c9}.sh-s b{font-size:25px;min-width:28px;text-align:right}',
            '.sh-puan{position:absolute;right:calc(var(--sh-sag) + 20px);bottom:calc(var(--sh-alt) + 74px);text-align:right;pointer-events:none;z-index:2;font-weight:700;font-size:clamp(70px,13vw,190px);line-height:.85;opacity:0;text-shadow:0 4px 22px rgba(0,0,0,.75)}.sh-puan.ac{animation:shpat 1.5s both}@keyframes shpat{0%{opacity:0;transform:scale(.5)}12%{opacity:1;transform:scale(1.1)}20%,80%{opacity:1;transform:none}100%{opacity:0}}',
            '.sh-simdi{position:absolute;left:10px;right:calc(var(--sh-sag) + 10px);bottom:calc(var(--sh-alt) + 10px);text-align:center;pointer-events:none;z-index:2}.sh-simdi span{display:inline-block;background:rgba(20,21,23,.86);border-radius:10px;padding:6px 16px;font-size:clamp(17px,1.7vw,26px)}.sh-simdi span:empty{display:none}',
            '.sh-son{position:absolute;left:10px;right:calc(var(--sh-sag) + 10px);bottom:calc(var(--sh-alt) + 12px);z-index:3;display:grid;place-items:center;pointer-events:none}.sh-son>div{background:rgba(20,21,23,.92);border-radius:14px;padding:12px 20px 14px;text-align:center;pointer-events:auto;max-width:100%;display:grid;gap:6px}.sh-son h3{margin:0;font-size:clamp(26px,3vw,50px);line-height:1}.sh-son p{margin:0;font-size:19px;max-height:74px;overflow:auto}.sh-son button{background:#ff7a1a;color:#1b0e03;font-size:21px;min-height:46px}',
            '.sh-pen{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,11,12,.78);padding:12px;padding-right:calc(var(--sh-sag) + 12px)}.sh-pen>div{background:#222428;border-radius:14px;padding:16px 18px;max-width:640px;width:100%;display:grid;gap:9px;max-height:calc(100% - 8px);overflow:auto}.sh-pen h3{margin:0;font-size:28px}.sh-pen p{margin:0;font-size:19px;color:#e6e7ea}.sh-pen .sec{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sh-pen .sec small{width:132px;line-height:1.1;font-size:17px;color:#cfd2d7}.sh-pen .sec button{min-width:52px;min-height:44px}.sh-pen .kapa{position:sticky;bottom:0;background:#24b35c;font-size:21px;min-height:48px}',
            '@media (max-width:700px){.sh-pen .sec small{width:100%}.sh-hiz small,.sh-dug [data-sh=nasil]{display:none}.sh-ust{gap:5px}.sh-sahne .sh-ust button{min-height:36px}.sh-kutu{padding:3px 8px;gap:6px}.sh-kutu b{font-size:19px}.sh-kutu small{font-size:13px}.sh-sonra{display:none}.sh-sahne button{padding:2px 8px;font-size:16px}.sh-tablo{width:158px}.sh-s{padding:2px 8px;font-size:16px;gap:5px}.sh-s em{display:none}.sh-s b{font-size:19px}.sh-tablo header{padding:3px 8px;font-size:13px}}'
        ].join('\n'); document.head.appendChild(st);
    }
    const RK = (v) => (v === 'M' ? '#d3d6db' : v === 'X' || +v > 8 ? '#ffd93b' : +v > 6 ? '#ff7a6c' : +v > 4 ? '#6fc3ff' : '#ffffff');
    function puanGoster(v, c) { const y = el('sh-puan'); if (!y) return; y.innerHTML = (v === 'M' ? 'ISKA' : v) + '<small>' + (ayar().m / ayar().hiz).toFixed(2).replace('.', ',') + ' sn</small>'; y.style.color = c || RK(v); y.classList.remove('ac'); void y.offsetWidth; y.classList.add('ac'); }
    let _bz = 0; function bant(m, sn) { const p = panel() && panel().querySelector('.sh-sahne'); if (!p) return; let y = el('sh-bant'); if (y) y.remove(); y = document.createElement('div'); y.id = 'sh-bant'; y.className = 'sh-bant ac'; y.setAttribute('role', 'status'); y.style.setProperty('--d', (sn || 2) + 's'); y.innerHTML = '<b>' + esc(m) + '</b>'; p.appendChild(y); clearTimeout(_bz); _bz = setTimeout(() => y.remove(), (sn || 2) * 1000); }
    // yayın bandı: ad · ok kutuları · toplam · liderlik için gereken
    function altBant(ad, renk, adet, l, top, ek) { const y = el('sh-simdi'); if (!y) return; let k = ''; for (let i = 0; i < adet; i++) k += '<i' + (l[i] ? ' style="background:' + RK(l[i]) + '">' + (l[i] === 'M' ? '–' : l[i]) : '>') + '</i>'; y.innerHTML = '<b style="color:' + renk + '">' + esc(ad) + '</b>' + k + '<u>' + (top == null ? '' : 'Toplam ' + top) + '</u>' + (ek ? '<em>' + esc(ek) + '</em>' : ''); }
    /* ---- ⏱ yarışma saati (gerçek saniye) */
    let _saat = null, _saatZ = null, _saatSon = '';
    function saatHTML() { const d = saatDurum(_saat, Date.now()), c = d.f !== 'bos' && d.f !== 'bitti'; return '<div class="sh-kutu sh-saat ' + d.f + '" id="sh-saatk"><b id="sh-saat">' + (d.f === 'bos' ? saatYazi(ayar().sure) : d.f === 'hazir' ? d.n : saatYazi(d.n)) + '</b><button type="button" data-sh="saat">' + (c ? '■ Durdur' : '▶ Süre') + '</button></div>'; }
    function saatCiz() {
        const d = saatDurum(_saat, Date.now()), t = d.f === 'bos' ? saatYazi(ayar().sure) : d.f === 'hazir' ? String(d.n) : saatYazi(d.n), k = d.f + t; if (D) { D.pano({ s: { f: d.f, t: t } }); if (!_kilit) D.canli(d.f === 'at' || d.f === 'son'); } if (k === _saatSon) return d; _saatSon = k;
        const y = el('sh-saatk'); if (y) { y.className = 'sh-kutu sh-saat ' + d.f; el('sh-saat').textContent = t; y.querySelector('button').textContent = d.f === 'bos' || d.f === 'bitti' ? '▶ Süre' : '■ Durdur'; } return d;
    }
    function saatTik() {
        const p = panel(); if (!_saat || !p || p.offsetParent === null) { saatKapat(); return; } const e = _saat.f, d = saatCiz(); if (d.f === e) return; _saat.f = d.f;
        if (d.f === 'at' || (e === 'hazir' && d.f === 'son')) { duduk(1); bant('ATIŞ SERBEST', 1.5); } else if (d.f === 'bitti') { duduk(3); bant('SÜRE DOLDU', 2); setTimeout(() => spiker('dur'), 2300); clearInterval(_saatZ); _saatZ = null; setTimeout(() => { if (_saat && _saat.f === 'bitti') saatKapat(); }, 5000); }
    }
    function saatKapat() { clearInterval(_saatZ); _saatZ = null; _saat = null; saatCiz(); }
    function saatDokun() { const d = saatDurum(_saat, Date.now()); if (d.f !== 'bos' && d.f !== 'bitti') { if (d.f !== 'hazir') duduk(3); saatKapat(); return; } _saat = { bas: Date.now(), sn: ayar().sure, f: 'hazir' }; duduk(2); setTimeout(() => { if (_saat) spiker('cizgi'); }, 1500); clearInterval(_saatZ); _saatZ = setInterval(saatTik, 100); saatCiz(); }
    function simdiYaz(m) { const y = el('sh-simdi'); if (y) y.textContent = m; }
    function kilitle(v) { _kilit = !!v; const u = el('sh-ust'); if (u) u.classList.toggle('kilit', _kilit); const t = el('sh-tablo'); if (t) t.classList.toggle('gizli', _kilit); alanOlc(); }
    const kisi = (k) => liste().find((s) => kimlik(s) === k);
    function alanOlc() {
        const p = panel(), sh = p && p.querySelector('.sh-sahne'); if (!sh) return; const r = sh.getBoundingClientRect(); if (!r.width) return;
        const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * 0.6) { if (q.left > r.left + r.width * 0.35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * 0.7, r.bottom - q.top)); }
        sh.style.setProperty('--sh-sag', Math.round(sag) + 'px'); sh.style.setProperty('--sh-us', (sag && q.top < r.top + 170 ? Math.round(sag) : 0) + 'px'); sh.style.setProperty('--sh-alt', Math.round(alt) + 'px');
        const u = el('sh-ust'), t = el('sh-tablo'); if (u) sh.style.setProperty('--sh-tt', (u.offsetHeight + 18) + 'px');
        if (t && u && !_kilit) { const bos = r.height - alt - u.offsetHeight - 18 - 60 - 30; let n = Math.max(0, Math.min(8, Math.floor(bos / (r.width < 700 ? 29 : 37)))); if (r.width < 700 && r.height - alt < 420) n = 0; if (+t.dataset.n !== n) { t.dataset.n = n; tabloCiz(); } } if (D) D.alan(sag, alt, t && !_kilit && t.offsetParent && r.width > 700 ? t.offsetWidth + 16 : 0);
    }
    // canlı sıralama; seri oynarken o ana kadar saplanan oklar sayılır (_goster)
    function tabloCiz() {
        const t = el('sh-tablo'); if (!t) return; if (D) { const s0 = _goster || gun(), l0 = siralama(s0, atabilenler().map(kimlik)).filter((x) => x.tur); D.pano({ b: ayar().m + ' m · TUR ' + Math.min(s0.tur, enAzTur(s0, atabilenler().map(kimlik)) + 1) + '/' + s0.tur, l: l0.slice(0, 3).map((x) => { const k = kisi(x.k); return { y: x.yer, ad: k ? ilkAd(k.ad) : '', p: x.top, r: k ? renkOf(k) : '#fff' }; }) }); } const st = _goster || gun(), l = siralama(st, atabilenler().map(kimlik)), s = siradaki(), ak = s ? kimlik(s) : '', n = +(t.dataset.n || 6); t.style.display = n && l.length ? '' : 'none';
        let g = l.slice(0, n); if (ak && n && !g.some((x) => x.k === ak)) { const b = l.find((x) => x.k === ak); if (b) g = g.slice(0, n - 1).concat([b]); }
        const tb = Math.min(st.tur, enAzTur(st, l.map((x) => x.k)) + 1);
        t.innerHTML = '<header><span>Sıralama</span><span>Tur ' + tb + '/' + st.tur + '</span></header>' + g.map((x) => { const k = kisi(x.k); return k ? '<div class="sh-s' + (x.k === ak ? ' on' : '') + '"><i style="background:' + renkOf(k) + '">' + (x.tur ? x.yer : '–') + '</i><span>' + esc(ilkAd(k.ad)) + '</span><em>' + x.tur + '/' + st.tur + '</em><b>' + x.top + '</b></div>' : ''; }).join('');
    }
    function hat(s) { const i = atabilenler().indexOf(s); return i < 0 ? { g: 0, j: -1 } : { g: Math.floor(i / GRUP), j: i % GRUP }; }
    function sahneEsitle(zorla) { // sıradakinin grubu hatlara
        if (!D) return; const st = gun(), l = atabilenler(), s = siradaki(), h = hat(s), grup = l.slice(h.g * GRUP, h.g * GRUP + GRUP), yeni = zorla || _grupNo !== h.g, kay = Math.floor((GRUP - grup.length) / 2);
        _grupNo = h.g; const yer = []; grup.forEach((x, i) => { yer[i + kay] = { ad: ilkAd(x.ad), r: renkOf(x) }; });
        D.esitle(h.j < 0 ? -1 : h.j + kay, yer, yeni ? grup.map((x, i) => { const q = st.seri[kimlik(x)] || []; return { j: i + kay, r: renkOf(x), l: q.length ? q[q.length - 1] : [], k: (st.yer || {})[kimlik(x)] }; }) : null); return h.j + kay;
    }
    function hud() {
        const u = el('sh-ust'); if (!u) return; const st = gun(), l = liste(), s = siradaki(), at = atabilenler(), kim = at.map(kimlik), tb = enAzTur(st, kim), tamam = kim.filter((k) => atanTur(st, k) > tb).length;
        const attiIdx = l.map((x, j) => (atanTur(st, kimlik(x)) > tb ? j : -1)).filter((j) => j >= 0).join(','), sonra = [];
        if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonra.push('<span data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
        u.innerHTML = '<div class="sh-kutu sh-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim atacak?"><span><small>Sırada · ' + Math.min(st.tur, tb + 1) + '. tur · ' + tamam + '/' + at.length + ' attı</small><b' + (s ? ' style="color:' + renkOf(s) + '"' : '') + '>' + (s ? esc(ilkAd(s.ad)) : 'Sporcu seç') + '</b></span>' + (sonra.length ? '<span class="sh-sonra">sonra: ' + sonra.join(' · ') + '</span>' : '') + '</div>'
            + '<div class="sh-kutu sh-hiz"><small>⏩ Hız</small>' + HIZ.map((h) => '<button type="button" data-sh="hiz" data-h="' + h[0] + '" aria-pressed="' + (h[0] === hizOku()) + '">' + h[1] + '</button>').join('') + '<button type="button" class="sh-gec" data-sh="gec" title="Hareketi atla, sonucu göster">⏭ Geç</button></div>'
            + saatHTML() + '<div class="sh-dug"><button type="button" data-sh="ayar">⚙ Saha · ' + ayar().m + ' m</button>' + (basladi(st) && !st.bitti ? '<button type="button" data-sh="bitir">🏁 Bitir</button>' : '') + '<button type="button" id="sh-yeni-btn" data-sh="yeni">↺ Baştan</button></div>';
        tabloCiz(); saatCiz(); const kart = el('sh-son'); if (kart && !st.bitti) kart.remove();
        simdiYaz(st.bitti ? '' : s ? (atanTur(st, kimlik(s)) >= st.tur ? ilkAd(s.ad) + ' turlarını tamamladı · sıradaki sporcuyu seç' : 'Sıradaki: ' + ilkAd(s.ad) + ' · ' + (atanTur(st, kimlik(s)) + 1) + '. tur') : 'Sırada kim var? Sporcu seç');
        if (!_kilit) { if (st.bitti) sonucAc(st); else { if (D && D.durum().kutla) { D.kutlaKapat(); _grupNo = -1; } sahneEsitle(); } }
    }
    function sonucAc(st) {
        const l = siralama(st, atabilenler().map(kimlik)).filter((x) => x.tur), p = panel() && panel().querySelector('.sh-sahne'); if (!l.length || !p) return; const b = l.filter((x) => x.yer === 1), adOf = (x) => { const k = kisi(x.k); return k ? ilkAd(k.ad) : x.k.split('|')[1]; };
        if (!el('sh-son')) { const d = document.createElement('div'); d.className = 'sh-son'; d.id = 'sh-son'; d.innerHTML = '<div><h3>🏆 ' + esc(b.map(adOf).join(' ve ')) + (b.length > 1 ? ' birinci (eşit)' : ' kazandı') + '</h3>' + (l.length > 7 ? '<p>' + l.map((x) => x.yer + '. ' + esc(adOf(x)) + ' ' + x.top).join(' · ') + '</p>' : '') + '<button type="button" data-sh="yenile">Yeni yarış</button></div>'; p.appendChild(d); }
        if (D && !D.durum().kutla) D.kutlaAc(l.slice(0, 3).map((x) => { const k = kisi(x.k); return { ad: x.yer + '. ' + adOf(x), r: k ? renkOf(k) : '#ff7a1a', yer: x.yer }; }));
    }
    function yarisSifirla() { const st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false }; yaz(A_GUN(), st); _grupNo = -1; hud(); }
    function sor(m, f, e) { if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste(m, f, e, 'Vazgeç'); else f(); }
    const yeniSor = () => sor('Yarışma baştan başlasın mı?<br><small>Sporcuların kayıtlı serileri silinmez, yalnız bu yarışın puanları sıfırlanır.</small>', yarisSifirla, 'Baştan başla');
    const bitirSor = () => sor('Yarışma şimdi bitsin mi?<br><small>Turu eksik olanlar, attıkları kadar puanla sıralanır.</small>', () => { if (_kilit) return; const st = gun(); st.bitti = true; yaz(A_GUN(), st); hud(); sonSes(); }, 'Bitir');
    function sonSes() { nota([523, 659, 784, 1047]); seyirci('alkis', 1.2); setTimeout(() => spiker('bitti'), 500); }
    function penKapat() { const k = el('sh-pen'); if (k) k.remove(); }
    function pen(ic) { const sh = panel() && panel().querySelector('.sh-sahne'); if (!sh) return; penKapat(); const d = document.createElement('div'); d.className = 'sh-pen'; d.id = 'sh-pen'; d.innerHTML = '<div>' + ic + '<button type="button" class="kapa" data-sh="kapat">Tamam</button></div>'; sh.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) penKapat(); }); }
    function nasilAc() { const a = ayar(); pen('<h3>🏹 Yarışma Sahası</h3><p>Okunu at, puanını söyle: 3B sporcun aynı puanı hedefe atar. <b>X 10 sayılır, ıska 0.</b></p><p>Puanı hedefe dokunarak girersen ok <b>tam o yere</b> saplanır.</p><p>⏱ <b>Süre</b> gerçek yarışma saatidir: 2 düdük çizgiye geç, 1 düdük at, 3 düdük dur. Puanı değiştirmez.</p><p>Puanlar toplanır. Kazanan, <b>herkes ' + gun().tur + ' turunu attıktan sonra</b> açıklanır. Eşit puan aynı sıradır.</p><p>Saha, mesafe, ok hızı ve tur sayısı <b>⚙ Saha</b> düğmesinde. Şimdi: ' + (a.yer === 'cim' ? 'çim saha' : 'salon') + ', ' + a.m + ' m, ' + a.hiz + ' m/sn.</p>'); }
    function ayarAc() {
        const a = ayar(), st = gun(), sec = (b, ad, l, v) => '<div class="sec"><small>' + b + '</small>' + l.map((x) => '<button type="button" data-sh="sec" data-a="' + ad + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + '</button>').join('') + '</div>';
        pen('<h3>⚙ Saha</h3>' + sec('Alan', 'yer', [['cim', 'Çim saha'], ['salon', 'Kapalı salon']], a.yer) + sec('Mesafe (metre)', 'm', Object.keys(YUZ).map((m) => [+m, m]), a.m) + sec('Ok hızı (m/sn)', 'hiz', HIZLAR.map((h, i) => [h, h + ' · ' + ['yavaş', 'orta', 'hızlı', 'çok hızlı'][i]]), a.hiz) + sec('Yarışma kaç tur?' + (basladi(st) ? ' (bu yarış ' + st.tur + ' tur; değişirse sonraki yarışta geçerli)' : ''), 'tur', TURLAR.map((t) => [t, t + ' tur']), a.tur) + sec('⏱ Atış süresi (saniye)', 'sure', SURELER.map((t) => [t, String(t)]), a.sure) + '<div class="sec"><button type="button" data-sh="nasil">📜 Kurallar</button></div>');
    }
    function ayarSec(ad, v) { if (_kilit) return; const a = ayar(); a[ad] = ad === 'yer' ? v : +v; yaz(A_AYAR, a); const st = gun(); if (ad === 'tur' && !basladi(st)) { st.tur = a.tur; yaz(A_GUN(), st); } if (D) { D.sahaKur(a.yer, a.m); D.kutlaKapat(); _grupNo = -1; } hud(); ayarAc(); }

    /* ================================================================ kabuk */
    let _ro = null, _olcZ = null;
    function shSahneKur() {
        const p = panel(); if (!p) return; css(); if (_bitir) { const b = _bitir; _bitir = null; b(); }
        if (D) { D.kapat(); D = null; } if (_ro) { _ro.disconnect(); _ro = null; } clearInterval(_olcZ); _kilit = false; _goster = null; _grupNo = -1; const no = ++_kurNo;
        p.innerHTML = '<div class="sh-sahne"><div class="sh-ust" id="sh-ust"></div><div class="sh-tablo" id="sh-tablo"></div><div class="sh-puan" id="sh-puan" aria-live="polite"></div><div class="sh-simdi"><span id="sh-simdi"></span></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-sh]') : null; if (!b) return; const m = b.dataset.sh; if (m === 'hiz') hizSec(+b.dataset.h); else if (m === 'gec') gec(); else if (m === 'saat') saatDokun(); else if (m === 'ayar') ayarAc(); else if (m === 'sec') ayarSec(b.dataset.a, b.dataset.v); else if (m === 'nasil') nasilAc(); else if (m === 'kapat') penKapat(); else if (m === 'yeni') yeniSor(); else if (m === 'yenile') yarisSifirla(); else if (m === 'bitir') bitirSor(); };
        hud(); const sh = p.querySelector('.sh-sahne'); try { _ro = new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }); _ro.observe(sh); } catch (e) { } _olcZ = setInterval(alanOlc, 700); alanOlc();
        _sade = !webglVar();
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); const a = ayar(); D.sahaKur(a.yer, a.m); } catch (e) { try { console.warn('saha 3B', e); } catch (x) { } if (D) { try { D.kapat(); } catch (x) { } } D = null; _sade = true; return; } hizUygula(); alanOlc(); if (!_kilit) hud(); }).catch(() => { _sade = true; });
        try { const an = 'dag_km_kural_saha', b = bugun(), test = !!navigator.webdriver && !window.__shTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(); } } catch (e) { }
    }
    function shGuncelle() { const p = panel(); if (!p) return; if (!p.querySelector('.sh-sahne')) return shSahneKur(); if (_kilit) return; hud(); }
    function shSeri(s, i, kaydedilecek, done) {
        penKapat(); if (!s) { done(); return; } if (_bitir) { const b = _bitir; if (D) D.atla(); b(); }
        let st = gun(); if (st.bitti) { st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false }; _grupNo = -1; const k = el('sh-son'); if (k) k.remove(); if (D) D.kutlaKapat(); } // biten yarıştan sonra gelen seri yeni yarışı başlatır
        const key = kimlik(s), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), kim = () => atabilenler().map(kimlik), once = kopya(st), tb0 = enAzTur(st, kim()), acilis = !basladi(st), yerler = (kaydedilecek || []).map((k) => (k && typeof k === 'object' && k.x != null && k.y != null ? { x: +k.x, y: +k.y - ((k.spot == null ? 1 : k.spot) - 1) * 140 } : null)), yer1 = (x) => siralama(x, kim()).filter((q) => q.tur && q.yer === 1).map((q) => q.k), lid0 = yer1(st), fazla = atanTur(st, key) >= st.tur;
        if (!fazla) { (st.seri[key] = st.seri[key] || []).push(oklar); } (st.yer = st.yer || {})[key] = yerler; const tb1 = enAzTur(st, kim()), bittiMi = tb1 >= st.tur && kim().length > 0; if (bittiMi) st.bitti = true; yaz(A_GUN(), st);
        if (!panel()) { done(); return; }
        const ad = ilkAd(s.ad), renk = renkOf(s), hz = hizOku(); let kapandi = false, zs = [];
        const bit = () => { if (kapandi) return; kapandi = true; zs.forEach(clearTimeout); if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } hud(); if (bittiMi) sonSes(); };
        _bitir = bit; _goster = once; if (!fazla) (once.seri[key] = once.seri[key] || []).push([]); kilitle(true); hizUygula(); tabloCiz(); const gelen = [], hepsiSari = oklar.length > 2 && oklar.every((v) => degerOf(v) >= 9), bantYaz = (ek) => altBant(ad, renk, oklar.length, gelen, fazla ? null : toplamOf(once, key), fazla ? 'yarış dışı seri' : ek);
        // sıradaki ok için liderlik hesabı: yalnız kalan oklarla mümkünse söylenir
        const gerek = (n) => { if (fazla) return ''; const g = liderlikGerek(once, key, kim()), kalan = oklar.length - n; return g == null || !kalan ? '' : g <= 0 ? 'şu an önde' : g <= kalan * 10 ? (kalan === 1 ? 'Bu okla ' : '') + 'liderlik için ' + g : ''; };
        const hazir = (n, sonOk) => { if (kapandi) return; const g = gerek(n); bantYaz(g); if (sonOk && n && /^Bu okla/.test(g)) { if (hz < 4) kalp(3); if (hz === 1) spiker('gerilim'); } }; bantYaz('');
        if (acilis) { bant('YARIŞMA BAŞLIYOR', 2.6 / Math.min(2, hz)); spiker('basla'); seyirci('alkis', 0.8); if (D) D.cos(2.5); }
        const vurdu = (n) => { if (kapandi) return; const v = oklar[n]; if (!fazla) { const q = once.seri[key]; q[q.length - 1].push(v); } gelen.push(v); tabloCiz(); puanGoster(v); bantYaz(gerek(n + 1)); const d = degerOf(v), sn1 = n === oklar.length - 1; if (d >= 7) { const c = d === 10 ? 1 : d === 9 ? 0.7 : 0.35; seyirci('alkis', c * (sn1 ? 1 : 0.7)); if (D) D.cos(c * 1.6); } else if (!d) seyirci('ah', 0.8);
            if (sn1 && hepsiSari) { bant('HEPSİ SARI!', 1.8); if (hz < 4) spiker('sari'); if (D) D.cos(2.5); } };
        const kapanis = () => { // tur bitince önde olan söylenir; yarış bitince sonuç kartı açılır
            if (kapandi) return; const lid1 = yer1(st), yeniL = !bittiMi && !fazla && lid1.length === 1 && lid1[0] === key && lid0.length && lid0.indexOf(key) < 0;
            if (yeniL) { bant('YENİ LİDER: ' + ad.toLocaleUpperCase('tr-TR'), 2.2 / Math.min(2, hz)); if (!hepsiSari) spiker('lider'); seyirci('alkis', 1); nota([523, 659, 784, 1047]); if (D) D.cos(2.5); if (tb1 === tb0) { zs.push(setTimeout(bit, 2300 / Math.min(2, hz))); return; } }
            if (!bittiMi && tb1 === st.tur - 1 && tb1 > tb0) zs.push(setTimeout(() => { bant('SON TUR', 2 / Math.min(2, hz)); spiker('sontur'); }, yeniL ? 2300 / Math.min(2, hz) : 0));
            if (!bittiMi && tb1 > tb0) { const l = siralama(st, kim()), o = l.filter((x) => x.yer === 1).map((x) => { const k = kisi(x.k); return k ? ilkAd(k.ad) : ''; }); simdiYaz(tb1 + '. tur bitti · önde ' + (o.length > 3 ? o.length + ' kişi eşit' : o.join(' ve '))); nota([659, 784]); zs.push(setTimeout(bit, (yeniL ? 4300 : 2100) / Math.min(2, hz))); } else bit();
        };
        if (!D) { oklar.forEach((v, n) => zs.push(setTimeout(() => vurdu(n), n * 800 / hz))); zs.push(setTimeout(kapanis, (oklar.length * 800 + 500) / hz)); return; }
        // sahne atan sporcuyu göstersin (sıradaki kayması beklenmez)
        const l = atabilenler(), ix = l.indexOf(s) >= 0 ? l.indexOf(s) : l.findIndex((x) => kimlik(x) === key), g = Math.max(0, Math.floor(ix / GRUP)), grup = l.slice(g * GRUP, g * GRUP + GRUP), kay = Math.floor((GRUP - grup.length) / 2), yer = []; grup.forEach((x, n) => { yer[n + kay] = { ad: ilkAd(x.ad), r: renkOf(x) }; });
        const j = Math.max(0, ix % GRUP) + kay; D.esitle(j, yer, _grupNo !== g ? [] : null); _grupNo = g;
        D.oyna(j, oklar, renk, ayar().hiz, vurdu, { k: yerler, once: hazir, giris: acilis }).then(kapanis).catch((e) => { try { console.warn('saha', e); } catch (x) { } bit(); });
    }
    function shAnlik() { return { gun: kopya(gun()) }; }
    function shGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; if (D) D.atla(); b(); } if (x.gun) yaz(A_GUN(), x.gun); kilitle(false); const k = el('sh-son'); if (k) k.remove(); if (D) D.kutlaKapat(); _grupNo = -1; hud(); }

    window.shSahneKur = shSahneKur; window.shGuncelle = shGuncelle; window.shSeri = shSeri; window.shAnlik = shAnlik; window.shGeriYukle = shGeriYukle;
    window.shSporcu = (g, ad) => toplamOf(gun(), g + '|' + ad);
    window._shIc = { liderlikGerek, saatDurum, saatDokun, saatKapat, bant, okHalka: () => (D ? D.okHalka() : []), norm, degerOf, siralama, toplamOf, enAzTur, gun, ayar, ayarSec, hizSec, hizOku, gec, yarisSifirla, durum: () => ({ kilit: _kilit, uc: !!D, sade: _sade, d: D ? D.durum() : null }) };
})();
