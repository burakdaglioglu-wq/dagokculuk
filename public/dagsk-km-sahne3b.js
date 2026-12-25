/* ================================================================================================
   🎪 ORTAK 3B SAHNE (v638, 2026-12-26) — s3. Hareketli Oyunlar (dagsk-km-hareketli.js) ve Yumurta Baskını (dagsk-km-baskin.js) kullanır.
   Kulübün üç boyutlu çizilmiş hayvan karakterleri gerçek bir 3B dünyada koşar, zıplar, donar, dans eder (yüzleri hep kameraya bakan levha).
   s3.kur(kap, ayar) → dünya { S, cam, T, aktor(), koni(), etiket(), parca(), isin(), her(fn), bak(), kapat() }
   • Yavaş bilgisayarda çözünürlüğü kendisi düşürür (ortanca kare süresi). Sekme gizliyken çizmez. Ekran kartı bağlamı koparsa ayar.koptu() çağrılır.
   • three.js r128 yerel (/vendor). Renkler sRGB: convertSRGBToLinear (yoksa soluk görünür).
   ================================================================================================ */
(function () {
    'use strict';
    if (window.s3) return;
    const HK = '/hayvankarakter/';
    // [ad, resim] — herkesin tanıdığı hayvanlar
    const HAYVAN = [['Kaplan', 'yeni2/kaplan.webp'], ['Tilki', 'yeni2/neseli-tilki.webp'], ['Baykuş', 'yeni2/baykus.webp'], ['Zebra', 'yeni/zebra.webp'], ['Kedi', 'yeni/kedi.webp'], ['Goril', 'yeni2/goril.webp'], ['Ördek', 'yeni2/yildiz-ordek.webp'], ['Kunduz', 'yeni2/kunduz.webp'], ['Timsah', 'yeni/timsah.webp'], ['Tavuk', 'yeni2/tavuk.webp'], ['At', 'yeni2/gozluklu-at.webp'], ['Bukalemun', 'yeni/bukalemun.webp'], ['Su Aygırı', 'yeni2/su-aygiri.webp'], ['Yarasa', 'yeni2/yarasa.webp'], ['Arı', 'yeni/bal-arisi.webp'], ['Dağ Sıçanı', 'yeni2/havali-dag-sicani.webp']];
    const hazir = () => (typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'));
    // çocuğun kendi karakteri; bulunamazsa sıradaki hayvan
    function resim(s, i) { try { const r = kmOyunKarakterBilgi(kmOyunHayvanKarakterAta(s)).src; if (r) return r; } catch (e) { } return HK + HAYVAN[(i || 0) % HAYVAN.length][1]; }
    const yumusak = (a, b, h, dt) => a + (b - a) * (1 - Math.exp(-h * dt));

    function kur(kap, ayar) {
        ayar = ayar || {}; const T = THREE, C = (x) => new T.Color(x).convertSRGBToLinear();
        const rn = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
        rn.outputEncoding = T.sRGBEncoding; if (ayar.film) { rn.toneMapping = T.ACESFilmicToneMapping; rn.toneMappingExposure = ayar.isik || 1.1; }
        let pr = Math.min(window.devicePixelRatio || 1, 1.25, Math.max(.75, Math.sqrt(2.1e6 / Math.max(1, kap.clientWidth * kap.clientHeight)))); rn.setPixelRatio(pr);
        rn.domElement.className = 's3-tuval'; rn.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block'; kap.insertBefore(rn.domElement, kap.firstChild);
        const S = new T.Scene(); S.background = C(ayar.gok || '#141a2e'); if (ayar.sis) S.fog = new T.Fog(C(ayar.sis[0]), ayar.sis[1], ayar.sis[2]);
        const cam = new T.PerspectiveCamera(46, 1, .1, 400), hedef = new T.Vector3(0, 1, 0), kk = new T.Vector3(0, 9, 15); let kSal = 0;
        const hemi = new T.HemisphereLight(C(ayar.ustIsik || '#dfeaff'), C(ayar.altIsik || '#6b4a30'), ayar.ortam || .62), gun = new T.DirectionalLight(C(ayar.gunes || '#fff1d6'), ayar.gunesGuc || .62); gun.position.set(-7, 14, 9); S.add(hemi, gun);
        const doku = {}, yuk = new T.TextureLoader(), her = [], aktorler = [], parcalar = []; let kapali = false, raf = 0, son = 0, zaman = 0, sagP = 0, altP = 0;
        const golgeT = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 2, 32, 32, 31); r.addColorStop(0, 'rgba(0,0,0,.55)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c); })();
        const golgeM = new T.MeshBasicMaterial({ map: golgeT, transparent: true, depthWrite: false, fog: false }), golgeG = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), levha = new T.PlaneGeometry(1, 1).translate(0, .5, 0);
        const resimYukle = (u, oldu) => { if (doku[u]) { if (doku[u].image && doku[u].image.width) oldu(doku[u]); else doku[u]._b.push(oldu); return doku[u]; } const t = doku[u] = yuk.load(u, (x) => { t._b.forEach((f) => f(x)); t._b = []; }); t._b = [oldu]; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t; };

        /* karakter: git(x,z,hız) · don(bool) · dans(0/1) · zipla() · isaret(renk) */
        function aktor(u, boy, ad, renk) {
            const g = new T.Group(), m = new T.MeshBasicMaterial({ transparent: true, alphaTest: .3, toneMapped: false, fog: !!ayar.sis }), me = new T.Mesh(levha, m), go = new T.Mesh(golgeG, golgeM); me.visible = false; go.position.y = .03; go.scale.set(boy * .75, 1, boy * .5); g.add(go, me); S.add(g);
            const A = { g, me, boy, faz: Math.random() * 6, hiz: 3, hx: 0, hz: 0, gidiyor: false, donuk: false, mod: '', yon: 1, zy: 0, zv: 0, egik: 0, oran: .6, sar: 0, uyku: false };
            m.map = resimYukle(u, (t) => { if (kapali) return; A.oran = t.image.width / t.image.height; me.visible = true; m.needsUpdate = true; });
            if (ad) { A.et = etiket(ad, { renk: renk || '#fff', boy: .34 }); A.et.position.y = boy + .28; g.add(A.et); }
            A.koy = (x, z) => { g.position.x = A.hx = x; g.position.z = A.hz = z; A.gidiyor = false; return A; };
            A.git = (x, z, h) => { A.hx = x; A.hz = z; A.hiz = h || 3; A.gidiyor = true; return A; };
            A.zipla = (v) => { if (A.zy <= .01) A.zv = v || 5; return A; };
            A.sil = () => { S.remove(g); if (A.et) { A.et.material.map.dispose(); A.et.material.dispose(); } m.dispose(); const i = aktorler.indexOf(A); if (i >= 0) aktorler.splice(i, 1); };
            aktorler.push(A); return A;
        }
        function aktorIsle(A, dt) {
            const p = A.g.position; let kos = 0;
            if (A.gidiyor && !A.donuk) { const dx = A.hx - p.x, dz = A.hz - p.z, d = Math.hypot(dx, dz); if (d < .08) { A.gidiyor = false; if (A.vardi) { const f = A.vardi; A.vardi = null; f(); } } else { const a = Math.min(d, A.hiz * dt); p.x += dx / d * a; p.z += dz / d * a; kos = 1; if (Math.abs(dx) > .15) A.yon = dx > 0 ? 1 : -1; } }
            if (A.zv || A.zy > 0) { A.zy += A.zv * dt; A.zv -= 16 * dt; if (A.zy <= 0) { A.zy = 0; A.zv = 0; A.ez = 1; } }
            A.ez = yumusak(A.ez || 0, 0, 9, dt); if (!A.donuk) A.faz += dt * (kos ? 5 + A.hiz * 1.7 : A.mod === 'dans' ? 7 : 2.2);
            let y = A.zy, eg = 0, sy = 1 - A.ez * .22;
            if (A.uyku) { sy = 1 + Math.sin(A.faz * .8) * .025; eg = .16; } else if (A.donuk) eg = A.egik; else if (kos) { y += Math.abs(Math.sin(A.faz)) * .22 * A.boy; eg = Math.sin(A.faz) * .1 - A.yon * .07; } else if (A.mod === 'dans') { y += Math.abs(Math.sin(A.faz)) * .16 * A.boy; eg = Math.sin(A.faz) * .22; sy = 1 + Math.sin(A.faz * 2) * .06; } else { sy = 1 + Math.sin(A.faz) * .015; eg = Math.sin(A.faz * .5) * .025; }
            if (!A.donuk) A.egik = eg; const me = A.me; me.position.y = y; me.rotation.set(0, Math.atan2(cam.position.x - p.x, cam.position.z - p.z), 0); me.rotateZ(eg); me.scale.set(A.boy * A.oran * A.yon * (2 - sy), A.boy * sy, 1); if (A.sar) me.rotateY(A.sar);
            if (A.et) A.et.position.y = A.boy + .28 + y;
        }
        function etiket(yazi, o) {
            o = o || {}; const c = document.createElement('canvas'), g = c.getContext('2d'), f = '900 56px Nunito,system-ui,sans-serif'; g.font = f; const w = Math.ceil(g.measureText(yazi).width) + 48; c.width = w; c.height = 80; g.font = f;
            g.fillStyle = o.zemin || 'rgba(8,12,24,.72)'; g.beginPath(); if (g.roundRect) g.roundRect(0, 0, w, 80, 40); else g.rect(0, 0, w, 80); g.fill(); g.fillStyle = o.renk || '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, w / 2, 43);
            const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: o.ustte ? false : true, depthWrite: false, toneMapped: false, fog: false })), b = o.boy || .5; s.scale.set(b * w / 80, b, 1); s.renderOrder = 5; return s;
        }
        // antrenman kukası; yan(bool) → parlar, ışık sütunu çıkar
        const koniG = new T.CylinderGeometry(.1, .5, 1.25, 28, 1), tabanG = new T.BoxGeometry(1.25, .1, 1.25), serG = new T.CylinderGeometry(.245, .345, .28, 28, 1, true), isinG = new T.CylinderGeometry(.75, .75, 7, 24, 1, true);
        function koni(renk, boy) {
            const g = new T.Group(), m = new T.MeshStandardMaterial({ color: C(renk), roughness: .42, emissive: C(renk), emissiveIntensity: .12 }), k = new T.Mesh(koniG, m), tb = new T.Mesh(tabanG, m), s = new T.Mesh(serG, new T.MeshStandardMaterial({ color: 0xffffff, roughness: .5 })); k.position.y = .68; tb.position.y = .06; s.position.y = .76;
            const im = new T.MeshBasicMaterial({ color: C(renk), transparent: true, opacity: 0, blending: T.AdditiveBlending, side: T.DoubleSide, depthWrite: false, fog: false, map: isinDoku() }), i = new T.Mesh(isinG, im); i.position.y = 3.5; const go = new T.Mesh(golgeG, golgeM); go.position.y = .02; go.scale.set(2.2, 1, 2.2);
            g.add(go, tb, k, s, i); g.scale.setScalar(boy || 1); S.add(g); const K = { g, yan: (v) => { K.v = v ? 1 : 0; }, v: 0, a: 0, devrik: 0, dv: 0 };
            her.push((dt, z) => { K.a = yumusak(K.a, K.v, 8, dt); im.opacity = K.a * .5; m.emissiveIntensity = .12 + K.a * (.5 + Math.sin(z * 9) * .25); const b = (boy || 1) * (1 + K.a * .16 + (K.a > .5 ? Math.sin(z * 9) * .03 : 0)); g.scale.setScalar(b); K.dv = yumusak(K.dv, K.devrik, 7, dt); k.rotation.z = tb.rotation.z = s.rotation.z = 0; g.rotation.z = K.dv * 1.45; }); return K;
        }
        let _isD = null; function isinDoku() { if (_isD) return _isD; const c = document.createElement('canvas'); c.width = 4; c.height = 64; const g = c.getContext('2d'), r = g.createLinearGradient(0, 0, 0, 64); r.addColorStop(0, '#000'); r.addColorStop(1, '#fff'); g.fillStyle = r; g.fillRect(0, 0, 4, 64); return (_isD = new T.CanvasTexture(c)); }
        // patlama: n küçük parça (konfeti / kıvılcım / kabuk)
        const pG = new T.BoxGeometry(.13, .13, .04), PN = 260, pM = new T.InstancedMesh(pG, new T.MeshBasicMaterial({ toneMapped: false, fog: false }), PN), bos = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < PN; i++) { pM.setMatrixAt(i, bos); pM.setColorAt(i, new T.Color(1, 1, 1)); } pM.frustumCulled = false; S.add(pM); const pl = Array.from({ length: PN }, () => null); let pi = 0; const _o = new T.Object3D();
        function parca(x, y, z, renkler, n, guc) { const l = [].concat(renkler); for (let i = 0; i < (n || 20); i++) { const a = Math.random() * 6.28, v = (guc || 4) * (.4 + Math.random() * .7); pl[pi] = { x, y, z, vx: Math.cos(a) * v * .6, vz: Math.sin(a) * v * .6, vy: v * (.8 + Math.random() * .7), o: 1.1 + Math.random() * .7, r: Math.random() * 6, s: .6 + Math.random() }; pM.setColorAt(pi, C(l[i % l.length])); pi = (pi + 1) % PN; } pM.instanceColor.needsUpdate = true; }
        function parcaIsle(dt) { let var1 = false; pl.forEach((p, i) => { if (!p) return; var1 = true; p.o -= dt; if (p.o <= 0) { pl[i] = null; pM.setMatrixAt(i, bos); return; } p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(.06, p.y + p.vy * dt); p.z += p.vz * dt; p.r += dt * 7; _o.position.set(p.x, p.y, p.z); _o.rotation.set(p.r, p.r * .7, 0); _o.scale.setScalar(p.s * Math.min(1, p.o * 2)); _o.updateMatrix(); pM.setMatrixAt(i, _o.matrix); }); if (var1) pM.instanceMatrix.needsUpdate = true; }

        /* boyut + kamera */
        function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; rn.setSize(w, h, false); cam.aspect = w / h; cam.fov = (ayar.fov || 46) * (w / h < 1 ? 1.45 : w / h < 1.35 ? 1.15 : 1); if (sagP || altP) cam.setViewOffset(w, h, sagP / 2, altP / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
        const bak = (kx, ky, kz, hx, hy, hz, an) => { kk.set(kx, ky, kz); D._h.set(hx, hy, hz); if (an) { cam.position.copy(kk); hedef.copy(D._h); } };
        const ro = new ResizeObserver(boyut); ro.observe(kap);
        const olc = []; let uyum = 0;
        function uyarla(ham) { if (uyum > 3 || ham > 200) return; olc.push(ham); if (olc.length < 40) return; const o = olc.sort((a, b) => a - b)[20]; olc.length = 0; if (o > 24 && pr > .55) { pr = Math.max(.55, pr * .8); rn.setPixelRatio(pr); boyut(); uyum++; } else if (o < 18) uyum += .5; }
        function kare(z) {
            if (kapali) return; raf = requestAnimationFrame(kare); if (!kap.isConnected) return D.kapat(); if (document.hidden || !kap.clientWidth) { son = z; return; }
            const ham = z - son; son = z; const dt = Math.min(.05, ham / 1000); zaman += dt; uyarla(ham); const y = D.yavas == null ? 1 : D.yavas;
            const v = D.kHiz || 2.6; cam.position.set(yumusak(cam.position.x, kk.x, v, dt), yumusak(cam.position.y, kk.y, v, dt), yumusak(cam.position.z, kk.z, v, dt)); hedef.set(yumusak(hedef.x, D._h.x, v, dt), yumusak(hedef.y, D._h.y, v, dt), yumusak(hedef.z, D._h.z, v, dt)); kSal = yumusak(kSal, 0, 5, dt); cam.lookAt(hedef.x + (kSal > .01 ? (Math.random() - .5) * kSal : 0), hedef.y + (kSal > .01 ? (Math.random() - .5) * kSal : 0), hedef.z);
            aktorler.slice().forEach((A) => aktorIsle(A, dt * y)); her.forEach((f) => f(dt, zaman)); parcaIsle(dt); rn.render(S, cam);
        }
        const kayip = (e) => { e.preventDefault(); if (kapali) return; D.kapat(); if (ayar.koptu) setTimeout(ayar.koptu, 400); }; rn.domElement.addEventListener('webglcontextlost', kayip);
        const D = {
            T, S, cam, rn, C, her: (f) => { her.push(f); return f; }, cik: (f) => { const i = her.indexOf(f); if (i >= 0) her.splice(i, 1); }, aktor, aktorler, koni, etiket, parca, bak, golgeG, golgeM, _h: new T.Vector3(0, 1, 0), yavas: 1, resimYukle, levha,
            sars: (v) => { kSal = v; }, kenar: (s, a) => { if (s === sagP && a === altP) return; sagP = s; altP = a; boyut(); }, nerede: (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * kap.clientWidth, y: (1 - v.y) / 2 * kap.clientHeight }; },
            ciz: rn.info, oran: () => pr, kapandi: () => kapali,
            kapat() { if (kapali) return; kapali = true; cancelAnimationFrame(raf); ro.disconnect(); rn.domElement.removeEventListener('webglcontextlost', kayip); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); [].concat(o.material || []).forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); }); Object.values(doku).forEach((t) => t.dispose()); rn.dispose(); try { rn.forceContextLoss(); } catch (e) { } rn.domElement.remove(); }
        };
        boyut(); D._h.set(0, 1, 0); cam.position.copy(kk); son = performance.now(); raf = requestAnimationFrame(kare); return D;
    }

    /* hazır sahne: spor salonu */
    function salon(W) {
        const T = W.T, C = W.C, c = document.createElement('canvas'); c.width = 1024; c.height = 768; const g = c.getContext('2d');
        for (let y = 0; y < 24; y++) for (let x = -1; x < 6; x++) { const a = 176 + ((x * 37 + y * 53) % 5) * 6; g.fillStyle = `rgb(${a + 28},${a - 34},${a - 98})`; g.fillRect(x * 200 + (y % 2) * 96, y * 32, 199, 31); }
        const gr = g.createRadialGradient(512, 384, 120, 512, 384, 640); gr.addColorStop(0, 'rgba(255,240,210,.14)'); gr.addColorStop(1, 'rgba(30,14,4,.45)'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 768); g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 7; g.strokeRect(46, 46, 932, 676); g.beginPath(); g.arc(512, 384, 118, 0, 7); g.stroke(); g.strokeStyle = '#FC5B01'; g.lineWidth = 14; g.beginPath(); g.arc(512, 384, 100, 0, 7); g.stroke();
        g.fillStyle = '#FC5B01'; g.beginPath(); g.moveTo(440, 430); g.lineTo(500, 330); g.lineTo(528, 376); g.lineTo(546, 350); g.lineTo(590, 430); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(482, 360); g.lineTo(500, 330); g.lineTo(518, 360); g.lineTo(500, 370); g.fill();
        const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const z = new T.Mesh(new T.PlaneGeometry(26, 19).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ map: t, roughness: .55, metalness: .04 })); W.S.add(z);
        const dv = new T.MeshStandardMaterial({ color: C('#26304e'), roughness: .9 }), arka = new T.Mesh(new T.PlaneGeometry(60, 13), dv); arka.position.set(0, 6.5, -9.6); W.S.add(arka); const dis = new T.Mesh(new T.PlaneGeometry(90, 60).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({ color: C('#1a2138'), roughness: 1 })); dis.position.y = -.03; W.S.add(dis);
        const serit = new T.Mesh(new T.PlaneGeometry(60, .5), new T.MeshBasicMaterial({ color: C('#FC5B01') })); serit.position.set(0, 3.1, -9.55); W.S.add(serit);
        const hd = document.createElement('canvas'); hd.width = hd.height = 256; const h = hd.getContext('2d');[['#f4f6fb', 126], ['#20242e', 102], ['#3fa7ff', 77], ['#ff4d5e', 52], ['#ffd23f', 27]].forEach((x) => { h.fillStyle = x[0]; h.beginPath(); h.arc(128, 128, x[1], 0, 7); h.fill(); }); const ht = new T.CanvasTexture(hd); ht.encoding = T.sRGBEncoding; const hm = new T.MeshStandardMaterial({ map: ht, transparent: true, roughness: .8 });
        [-10.5, -5.2, 5.2, 10.5].forEach((x) => { const m = new T.Mesh(new T.CircleGeometry(1.35, 40), hm); m.position.set(x, 5.6, -9.5); W.S.add(m); });
        const lm = new T.MeshBasicMaterial({ color: C('#fff3d8'), toneMapped: false }); [-9, -3, 3, 9].forEach((x) => { const m = new T.Mesh(new T.BoxGeometry(3.4, .12, .5), lm); m.position.set(x, 10.4, -6); W.S.add(m); });
        return z;
    }
    window.s3 = { hazir, kur, salon, resim, HAYVAN, HK, yumusak };
})();
