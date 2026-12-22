/* ⛵ Fırtına Kupası tekneleri (v616) — 10 ayrı tekne, renk + yelken amblemi seçilir. dagsk-km-firtina.js kullanır.
   Her teknenin bütün parçaları köşe rengiyle TEK ağda birleşir (1 çizim), yelken ayrı (1 çizim). Pruva −z, su çizgisi y = 0.
   Renk 1'den büyükse parça kendiliğinden parlar (göz, lamba, motor). 'K' = çocuğun seçtiği renk. */
(function () {
    const TEKNELER = [
        ['korsan', 'Korsan Gemisi', '🏴‍☠️'], ['ejder', 'Ejderha Gemisi', '🐉'], ['kopek', 'Köpekbalığı', '🦈'], ['jet', 'Jet Tekne', '🚀'], ['ordek', 'Dev Ördek', '🦆'],
        ['unicorn', 'Tek Boynuz', '🦄'], ['ahtapot', 'Kaptan Ahtapot', '🐙'], ['hayalet', 'Hayalet Gemi', '👻'], ['balina', 'Mavi Balina', '🐳'], ['uzay', 'Uzay Teknesi', '🛸']];
    const RENKLER = ['#ff6a00', '#1e90ff', '#e5202b', '#8a3ffc', '#1fb141', '#ffc400', '#ff3d8b', '#00b8a9', '#f4f4f4', '#3d4657'];
    const AMBLEM = ['⭐', '⚡', '🔥', '👑', '❤️', '🎯', '💎', '🌙', '⚓', '🐾'];
    // iz: tekne ilerlerken arkasında kalan ışıklar
    const IZ = { korsan: ['#ffc83d'], ejder: ['#ff5a1a', '#ffb02e'], kopek: ['#7ee2ff'], jet: ['#27e0ff', '#ff7a1a'], ordek: ['#ffe14d'], unicorn: ['#ff4d6d', '#ffb02e', '#ffe14d', '#3ddc84', '#38b6ff', '#a66bff'], ahtapot: ['#d08bff'], hayalet: ['#5dffb0'], balina: ['#9fe4ff'], uzay: ['#8dff5a', '#d08bff'] };

    function fabrika(T) {
        const PI = Math.PI, C = (h, k) => { const c = new T.Color(h).convertSRGBToLinear(); if (k) c.multiplyScalar(k); return c; };
        const G = {
            kutu: new T.BoxGeometry(1, 1, 1), kure: new T.SphereGeometry(1, 16, 11), boncuk: new T.SphereGeometry(1, 8, 6), sil: new T.CylinderGeometry(1, 1, 1, 14), cubuk: new T.CylinderGeometry(1, 1, 1, 7),
            koni: new T.ConeGeometry(1, 1, 10), koni4: new T.ConeGeometry(1, 1, 4), halka: new T.TorusGeometry(1, 0.16, 7, 24)
        };
        const en = (o, t) => (t < 0.45 ? o.kic + (1 - o.kic) * Math.sin(t / 0.45 * PI / 2) : Math.max(0.02, 1 - Math.pow((t - 0.45) / 0.55, o.siv || 2.2)));
        const kupeste = (o, t) => o.yuk + (o.pruva || 0) * Math.pow(t, 3) + (o.kicY || 0) * Math.pow(1 - t, 4);
        const kesit = (o, t, a) => { const y0 = kupeste(o, t), w = o.w * en(o, t), d = (y0 + o.alt) * (0.5 + 0.5 * en(o, t)), s = Math.abs(Math.sin(a)); return [Math.cos(a) * w * (1 + 0.1 * (1 - s)), y0 - Math.pow(s, 0.75) * d, o.boy / 2 - t * o.boy - (1 - s) * (o.egik || 0) * t * t]; };
        function agdan(ps, ix) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setIndex(ix); g.computeVertexNormals(); return g; }
        // gövde şeridi: yan yüzün a0…a1 açı aralığı (0 = sağ küpeşte, PI = sol küpeşte)
        function serit(o, a0, a1) {
            const N = 14, M = 5, ps = [], ix = [];
            for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) ps.push(...kesit(o, i / N, a0 + (a1 - a0) * j / M));
            for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * (M + 1) + j, b = a + M + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
            return agdan(ps, ix);
        }
        function guverteG(o) { const N = 14, ps = [], ix = []; for (let i = 0; i <= N; i++) { const t = i / N, q = kesit(o, t, 0); ps.push(-q[0] * 0.97, q[1] - 0.16, q[2], q[0] * 0.97, q[1] - 0.16, q[2]); } for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } return agdan(ps, ix); }
        function aynaG(o) { const M = 10, ps = [], ix = []; for (let j = 0; j <= M; j++) ps.push(...kesit(o, 0, PI * j / M)); for (let j = 1; j < M; j++) ix.push(0, j, j + 1); return agdan(ps, ix); }
        const _m = new T.Matrix4(), _q = new T.Quaternion(), _e = new T.Euler(), _n = new T.Matrix3(), _v = new T.Vector3(), _a = new T.Vector3(), _b = new T.Vector3(), YUKARI = new T.Vector3(0, 1, 0);
        const duz = new Map(), duzOf = (g) => { if (!g.index) return g; let d = duz.get(g); if (!d) { d = g.toNonIndexed(); duz.set(g, d); } return d; };
        class Kur {
            constructor(k) { this.p = []; this.n = []; this.c = []; this.k = k; }
            renk(r) { return r === 'K' ? C(this.k) : Array.isArray(r) ? C(r[0] === 'K' ? this.k : r[0], r[1]) : C(r); }
            matris(g, r) { const c = this.renk(r), P = g.attributes.position, N = g.attributes.normal; _n.getNormalMatrix(_m); for (let i = 0; i < P.count; i++) { _v.fromBufferAttribute(P, i).applyMatrix4(_m); this.p.push(_v.x, _v.y, _v.z); _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); this.n.push(_v.x, _v.y, _v.z); this.c.push(c.r, c.g, c.b); } return this; }
            ekle(geo, r, yer, don, olc) { yer = yer || [0, 0, 0]; don = don || [0, 0, 0]; olc = olc == null ? [1, 1, 1] : typeof olc === 'number' ? [olc, olc, olc] : olc; _m.compose(_a.set(...yer), _q.setFromEuler(_e.set(...don)), _b.set(...olc)); return this.matris(duzOf(geo), r); }
            // iki yana aynalı
            iki(geo, r, yer, don, olc) { don = don || [0, 0, 0]; this.ekle(geo, r, yer, don, olc); return this.ekle(geo, r, [-yer[0], yer[1], yer[2]], [don[0], -don[1], -don[2]], olc); }
            tek(g, r) { _m.identity(); const d = g.toNonIndexed(); this.matris(d, r); d.dispose(); g.dispose(); return this; }
            cubuk(A, B, r, renk) { _a.set(...A); _b.set(...B); const d = _b.clone().sub(_a), u = d.length(); if (u < 1e-4) return this; _q.setFromUnitVectors(YUKARI, d.normalize()); _a.add(_b).multiplyScalar(0.5); _m.compose(_a, _q, _b.set(r, u, r)); return this.matris(duzOf(G.cubuk), renk); }
            tekne(o, govde, bant, guverte, kupes) {
                this.tek(serit(o, 0.42, PI - 0.42), govde).tek(serit(o, 0, 0.42), bant).tek(serit(o, PI - 0.42, PI), bant).tek(guverteG(o), guverte).tek(aynaG(o), govde);
                const N = 10; for (let i = 0; i < N; i++) [0, PI].forEach((a) => this.cubuk(kesit(o, i / N, a), kesit(o, (i + 1) / N, a), 0.09, kupes)); const A = kesit(o, 0, 0), B = kesit(o, 0, PI); return this.cubuk(A, B, 0.09, kupes);
            }
            boru(nok, r0, r1, renkF, N) { N = N || 9; const eg = new T.CatmullRomCurve3(nok.map((x) => new T.Vector3(...x))); for (let i = 0; i <= N; i++) { const p = eg.getPoint(i / N), r = r0 + (r1 - r0) * i / N; this.ekle(G.boncuk, renkF(i), [p.x, p.y, p.z], null, r); if (i < N) { const q = eg.getPoint((i + 1) / N); this.cubuk([p.x, p.y, p.z], [q.x, q.y, q.z], r * 0.96, renkF(i)); } } return this; }
            goz(x, y, z, b) { return this.iki(G.kure, ['#ffffff', 1.25], [x, y, z], null, b).iki(G.kure, '#0b0b10', [x + b * 0.4, y + b * 0.08, z - b * 0.55], null, b * 0.62).iki(G.boncuk, ['#ffffff', 2], [x + b * 0.7, y + b * 0.42, z - b * 0.95], null, b * 0.2); }
            bitir() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.computeBoundingSphere(); return g; }
        }
        // yelken ağı: w × h, rüzgârla öne (−z) şişer; ust = üst kenar oranı, kay = üstün yana kayması
        function yelkenG(w, h, sis, ust, kay) { const g = new T.PlaneGeometry(w, h, 10, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / w + 0.5, v = p.getY(i) / h + 0.5; p.setX(i, p.getX(i) * (1 + (ust - 1) * v) + (kay || 0) * v); p.setZ(i, -Math.sin(u * PI) * (0.35 + 0.65 * Math.sin(Math.min(1, v * 1.15) * PI)) * sis); } g.translate(0, h / 2, 0); g.computeVertexNormals(); return g; }
        const KOYU = '#4a2712', AHSAP = '#8a4a1f', ACIK = '#c98a4b', ALTIN = ['#ffb81c', 1.25], SICAK = ['#ffc861', 3], BEYAZ = '#f7f7f7', GOKKUSAGI = ['#ff2d55', '#ff9500', '#ffd60a', '#30d158', '#0a9bff', '#a34dff'];
        const YAP = {
            korsan(k) {
                k.tekne({ boy: 7.4, w: 1.55, kic: 0.82, yuk: 1.15, alt: 0.7, pruva: 0.9, kicY: 0.75, egik: 0.5 }, AHSAP, 'K', ACIK, ALTIN);
                k.ekle(G.kutu, KOYU, [0, 2.15, 2.75], null, [2.55, 1.25, 1.6]).ekle(G.kutu, 'K', [0, 2.86, 2.75], null, [2.8, 0.2, 1.85]);
                for (let i = -1; i <= 1; i++) k.ekle(G.kutu, SICAK, [i * 0.72, 2.2, 3.57], null, [0.44, 0.6, 0.06]);
                k.iki(G.cubuk, ALTIN, [1.3, 3.2, 3.6], null, [0.06, 0.6, 0.06]).iki(G.boncuk, SICAK, [1.3, 3.6, 3.6], null, 0.21);
                for (let i = 0; i < 3; i++) k.iki(G.sil, '#1b1d22', [1.62, 0.95, 1.2 - i * 1.25], [0, 0, PI / 2], [0.17, 0.7, 0.17]).iki(G.kutu, ALTIN, [1.52, 0.95, 1.2 - i * 1.25], null, [0.06, 0.5, 0.5]);
                k.cubuk([0, 1, -0.1], [0, 8.6, -0.1], 0.11, KOYU).cubuk([-2.1, 7.45, -0.1], [2.1, 7.45, -0.1], 0.08, KOYU).cubuk([-2.3, 2.95, -0.1], [2.3, 2.95, -0.1], 0.08, KOYU).ekle(G.sil, AHSAP, [0, 7.85, -0.1], null, [0.42, 0.4, 0.42]).cubuk([0, 1.9, -3.4], [0, 3.1, -5.4], 0.08, KOYU);
                k.ekle(G.kutu, '#111318', [0.62, 8.45, -0.1], [0, 0.25, 0], [1.2, 0.72, 0.05]).ekle(G.boncuk, BEYAZ, [0.62, 8.5, -0.02], null, [0.2, 0.2, 0.08]).ekle(G.kutu, BEYAZ, [0.62, 8.26, -0.02], null, [0.2, 0.09, 0.08]);
                return { yelken: [4.5, 4.4, 1.05, 0.9], yer: [0, 3, -0.22] };
            },
            ejder(k) {
                k.tekne({ boy: 7.2, w: 1.4, kic: 0.35, yuk: 1, alt: 0.65, pruva: 1, kicY: 1.1, egik: 0.3 }, '#12734a', '#b3202c', ACIK, ALTIN);
                const pul = (i) => (i % 2 ? '#17a164' : '#0f8a53');
                k.boru([[0, 1.3, -3], [0, 2.6, -4], [0, 4.1, -3.9], [0, 5.1, -4.3]], 0.62, 0.45, pul).boru([[0, 1.4, 3], [0, 2.4, 4.1], [0, 3.8, 4], [0, 4.4, 3.2]], 0.5, 0.12, pul).ekle(G.koni4, ['#ff4d1a', 1.4], [0, 4.6, 2.9], [-1.1, 0, 0], [0.5, 1, 0.16]);
                k.ekle(G.kure, '#17a164', [0, 5.35, -4.6], null, [0.75, 0.62, 0.85]).ekle(G.kure, '#1fbf78', [0, 5.12, -5.45], null, [0.5, 0.36, 0.75]).ekle(G.kutu, '#b3202c', [0, 4.8, -5.35], [0.18, 0, 0], [0.62, 0.12, 0.95]).ekle(G.koni, ['#ff7a1a', 3], [0, 4.95, -6.6], [PI / 2, 0, 0], [0.3, 1.3, 0.3]);
                k.iki(G.koni, ALTIN, [0.42, 6.15, -4.1], [0.75, 0, -0.25], [0.15, 1.15, 0.15]).iki(G.boncuk, ['#ffe14d', 2.6], [0.55, 5.62, -4.95], null, 0.2).iki(G.koni4, 'K', [0.85, 5.35, -4.1], [0.5, 0, -1.2], [0.4, 0.95, 0.1]);
                for (let i = 0; i < 6; i++) { const t = i / 5; k.ekle(G.koni4, ALTIN, [0, 2.4 + t * 3.2, -3.05 - Math.sin(t * 2.4) * 0.35 - (t > 0.7 ? 0.25 : 0)], [0.9 - t * 0.5, 0, 0], [0.2, 0.62, 0.1]); }
                for (let i = 0; i < 5; i++) k.iki(G.sil, i % 2 ? '#ffb81c' : 'K', [1.55 - Math.abs(i - 2) * 0.05, 1.02, 2 - i * 0.95], [0, 0, PI / 2], [0.46, 0.14, 0.46]).iki(G.boncuk, BEYAZ, [1.65 - Math.abs(i - 2) * 0.05, 1.02, 2 - i * 0.95], null, 0.15);
                k.cubuk([0, 0.8, 0.2], [0, 7.4, 0.2], 0.11, KOYU).cubuk([-2.2, 6.9, 0.2], [2.2, 6.9, 0.2], 0.09, KOYU).ekle(G.boncuk, ALTIN, [0, 7.5, 0.2], null, 0.2);
                return { yelken: [4.4, 4.3, 1.05, 1], yer: [0, 2.6, 0.1], cizgi: 1 };
            },
            kopek(k) {
                const g = '#3f7ea8', k2 = '#2c6288';
                k.ekle(G.kure, g, [0, 0.95, 0], null, [1.55, 1.25, 4]).ekle(G.kure, '#eef5f8', [0, 0.5, -0.25], null, [1.45, 1, 3.8]).ekle(G.kure, g, [0, 1.5, -3.2], [0.12, 0, 0], [1.05, 0.62, 1.5]).ekle(G.kure, '#a5122a', [0, 0.72, -3.35], null, [0.95, 0.42, 0.85]);
                for (let i = 0; i < 9; i++) { const a = PI * (0.12 + 0.76 * i / 8); k.ekle(G.koni4, '#ffffff', [Math.cos(a) * 0.98, 0.98, -3.35 - Math.sin(a) * 0.9], [PI, 0, 0], [0.13, 0.36, 0.13]).ekle(G.koni4, '#ffffff', [Math.cos(a) * 0.9, 0.5, -3.3 - Math.sin(a) * 0.78], null, [0.11, 0.28, 0.11]); }
                k.goz(1.05, 1.75, -2.6, 0.3).iki(G.kutu, k2, [1.12, 2.1, -2.62], [0.1, 0, -0.5], [0.62, 0.12, 0.5]);
                for (let i = 0; i < 3; i++) k.iki(G.kutu, k2, [1.46, 1.05, -1.35 + i * 0.36], [0.2, 0, 0], [0.06, 0.8, 0.09]);
                k.iki(G.koni4, k2, [2, 0.6, -0.4], [0.5, 0, -1.95], [0.75, 2.1, 0.14]).ekle(G.koni4, k2, [0, 2.7, 4.35], [0.62, 0, 0], [0.16, 2.9, 0.8]).ekle(G.koni4, k2, [0, 0.55, 4.2], [2.3, 0, 0], [0.14, 1.6, 0.6]);
                k.ekle(G.sil, 'K', [0, 2, 0.8], null, [0.95, 0.45, 1.35]).ekle(G.sil, '#1a2733', [0, 2.2, 0.8], null, [0.75, 0.1, 1.1]).cubuk([0, 2, 0.5], [0, 7.2, 0.5], 0.09, '#dfe9f2').cubuk([-1.95, 2.8, 0.5], [1.95, 2.8, 0.5], 0.07, '#dfe9f2');
                return { yelken: [3.9, 4.3, 0.8, 0.28, 0.55], yer: [0, 2.8, 0.4] };
            },
            jet(k) {
                k.tekne({ boy: 8, w: 1.55, kic: 0.92, yuk: 0.95, alt: 0.5, pruva: 0.45, siv: 1.7, egik: 0.7 }, '#15181f', 'K', '#262b35', ['#27e0ff', 2.6]);
                k.ekle(G.kure, 'K', [0, 1.05, -1.6], null, [1, 0.62, 2.3]).ekle(G.kure, ['#27c4ff', 0.75], [0, 1.5, -0.4], [-0.15, 0, 0], [0.8, 0.72, 1.25]).ekle(G.kutu, BEYAZ, [0, 1.68, -1.9], [0.16, 0, 0], [0.34, 0.06, 2.4]);
                k.iki(G.sil, '#8d99a8', [0.85, 1.35, 2.9], [PI / 2, 0, 0], [0.62, 2.3, 0.62]).iki(G.halka, 'K', [0.85, 1.35, 4.05], null, 0.62).iki(G.sil, ['#ff8a1a', 3.2], [0.85, 1.35, 4.1], [PI / 2, 0, 0], [0.5, 0.05, 0.5]).iki(G.koni, ['#ffb02e', 2.8], [0.85, 1.35, 4.85], [PI / 2, 0, 0], [0.4, 1.5, 0.4]);
                k.iki(G.kutu, 'K', [1.95, 0.75, 1.9], [0, 0.35, -0.25], [1.1, 0.12, 1.7]).iki(G.kutu, ['#27e0ff', 2.6], [2.5, 0.62, 1.7], [0, 0.35, 0], [0.08, 0.1, 1.7]).iki(G.kutu, '#15181f', [1.7, 2.9, 2.2], [0.25, 0, 0], [0.13, 2.6, 0.7]);
                return { yelken: [4.4, 1.7, 0.12, 1], yer: [0, 3.3, 2.35], kisa: 1 };
            },
            ordek(k) {
                const s = '#ffc800', s2 = '#f0a800';
                k.ekle(G.halka, 'K', [0, 0.35, 0], [PI / 2, 0, 0], [2, 2.9, 2.6]); for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.ekle(G.boncuk, BEYAZ, [Math.cos(a) * 2, 0.4, Math.sin(a) * 2.9], null, [0.38, 0.46, 0.38]); }
                k.ekle(G.kure, s, [0, 1.15, 0.2], null, [1.75, 1.35, 2.8]).ekle(G.koni, s, [0, 2.15, 2.75], [0.75, 0, 0], [0.8, 1.7, 0.5]).iki(G.kure, s2, [1.65, 1.5, 0.5], [0.25, 0, -0.2], [0.35, 0.85, 1.5]);
                k.ekle(G.kure, s, [0, 3.3, -1.9], null, [1.28, 1.22, 1.25]).ekle(G.kure, ['#ff7a00', 1.2], [0, 3.05, -3.2], null, [0.78, 0.2, 0.72]).ekle(G.kure, '#e05e00', [0, 2.86, -3.05], null, [0.6, 0.14, 0.55]).goz(0.72, 3.68, -2.72, 0.3); for (let i = 0; i < 3; i++) k.ekle(G.koni, s2, [0, 4.6, -1.7 + i * 0.22], [0.3 + i * 0.35, 0, 0], [0.13, 0.7, 0.13]);
                k.ekle(G.halka, 'K', [0, 2.35, -1.65], [PI / 2 + 0.2, 0, 0], [0.98, 0.98, 1.3]).iki(G.koni4, 'K', [0.4, 2.2, -2.75], [0, 0, PI / 2], [0.32, 0.65, 0.16]).cubuk([0, 1.5, 0.8], [0, 6.9, 0.8], 0.1, BEYAZ).cubuk([-1.9, 6.6, 0.8], [1.9, 6.6, 0.8], 0.08, BEYAZ);
                return { yelken: [3.8, 3.3, 0.8, 0.95], yer: [0, 3.2, 0.7] };
            },
            unicorn(k) {
                k.tekne({ boy: 7, w: 1.5, kic: 0.55, yuk: 1.05, alt: 0.65, pruva: 0.6, kicY: 0.7 }, '#fbf3ff', 'K', '#ffd1e6', ['#ffd60a', 1.3]);
                k.boru([[0, 1.2, -2.6], [0, 2.7, -3.3], [0, 4, -3.6]], 0.85, 0.55, () => '#fff7ff').ekle(G.kure, '#fff7ff', [0, 4.45, -3.95], [0.35, 0, 0], [0.65, 0.66, 1]).ekle(G.kure, '#ffb3d1', [0, 4.1, -4.75], null, [0.44, 0.4, 0.5]).goz(0.5, 4.72, -4.2, 0.2).iki(G.koni, '#ffb3d1', [0.36, 5.25, -3.6], [0.2, 0, -0.25], [0.2, 0.62, 0.12]);
                for (let i = 0; i < 5; i++) k.ekle(G.sil, i % 2 ? ['#fff1a8', 2] : ['#ffb81c', 1.8], [0, 5.3 + i * 0.3, -4.3 - i * 0.13], [-0.42, 0, 0], [0.24 - i * 0.045, 0.32, 0.24 - i * 0.045]);
                GOKKUSAGI.forEach((r, i) => { k.ekle(G.boncuk, [r, 1.15], [0, 5 - i * 0.62, -3.05 + i * 0.17], [0.4, 0, 0], [0.42, 0.55, 0.42]).boru([[(i - 2.5) * 0.3, 1.6, 3], [(i - 2.5) * 0.42, 3, 4.1], [(i - 2.5) * 0.56, 1.7, 5.2]], 0.24, 0.1, () => [r, 1.15], 7); });
                for (let i = 0; i < 4; i++) k.iki(G.boncuk, ['#ffe14d', 1.8], [1.6 - i * 0.03, 0.75, 1.8 - i * 1.15], null, [0.07, 0.17, 0.17]);
                k.cubuk([0, 0.9, 0.1], [0, 7.3, 0.1], 0.09, '#ffffff').cubuk([-2.1, 6.85, 0.1], [2.1, 6.85, 0.1], 0.08, ALTIN).ekle(G.boncuk, ['#ffe14d', 2], [0, 7.5, 0.1], null, 0.3);
                return { yelken: [4.2, 4.1, 1, 1], yer: [0, 2.7, 0], gok: 1 };
            },
            ahtapot(k) {
                const m = '#8a35d6', m2 = '#b565f0';
                k.tekne({ boy: 6.8, w: 1.75, kic: 0.7, yuk: 1.05, alt: 0.65, pruva: 0.35, kicY: 0.3 }, '#7a4524', 'K', ACIK, ALTIN);
                k.ekle(G.kure, m, [0, 3.15, -1.6], null, [1.45, 1.6, 1.4]).ekle(G.kure, m2, [0, 1.75, -1.6], null, [1.25, 0.75, 1.2]).goz(0.62, 3.05, -2.7, 0.4); [[-0.9, 3.9, -0.75], [0.95, 3.7, -0.7], [0.3, 4.35, -0.6], [-0.5, 3.3, -0.35], [0.75, 2.75, -0.45]].forEach((q) => k.ekle(G.boncuk, m2, q, null, 0.25));
                k.ekle(G.sil, BEYAZ, [0, 4.75, -1.6], [0.1, 0, 0.08], [1, 0.45, 1]).ekle(G.sil, '#10162a', [0, 4.52, -1.6], [0.1, 0, 0.08], [1.03, 0.2, 1.03]).ekle(G.kutu, '#10162a', [0, 4.45, -2.6], [0.3, 0, 0], [1.3, 0.08, 0.7]).ekle(G.boncuk, ALTIN, [0, 4.75, -2.62], null, 0.2);
                const kol = (s, z, y, u) => k.boru([[s * 0.9, 1.6, -1.6], [s * 1.9, 1.7, -1.6 + z * 0.5], [s * 2.55, 0.5, -1.6 + z], [s * 2.9, y, -1.6 + z * 1.2], [s * 2.35, y + u, -1.6 + z * 1.25]], 0.36, 0.12, (i) => (i % 3 === 2 ? m2 : m)); [-1, 1].forEach((s) => { kol(s, -1.6, 0.9, 0.6); kol(s, 0.9, 1.3, 0.7); kol(s, 3.2, 1.6, 0.8); });
                k.cubuk([0, 1, 1], [0, 7.4, 1], 0.11, KOYU).cubuk([-2, 7, 1], [2, 7, 1], 0.08, KOYU).ekle(G.sil, AHSAP, [1, 1.45, 2.4], null, [0.42, 0.9, 0.42]).ekle(G.sil, AHSAP, [-0.9, 1.4, 2.6], null, [0.38, 0.8, 0.38]);
                return { yelken: [4, 3.6, 0.95, 0.95], yer: [0, 3.3, 0.9] };
            },
            hayalet(k) {
                const y = ['#5dffb0', 2.4], direk = '#33494a', beyaz = ['#d8fff0', 1.4];
                k.tekne({ boy: 7.4, w: 1.5, kic: 0.8, yuk: 1.15, alt: 0.7, pruva: 1.1, kicY: 1, egik: 0.6 }, '#1f3a3c', '#2d5654', '#16292b', y);
                k.ekle(G.kutu, '#1a3234', [0, 2.3, 2.75], null, [2.45, 1.4, 1.6]).ekle(G.koni4, 'K', [0, 3.5, 2.75], [0, PI / 4, 0], [2.05, 1.1, 1.5]); for (let i = -1; i <= 1; i++) k.ekle(G.sil, y, [i * 0.72, 2.35, 3.57], [PI / 2, 0, 0], [0.25, 0.06, 0.32]); for (let i = 0; i < 4; i++) k.iki(G.sil, y, [1.5, 0.9, 1.4 - i * 1.05], [0, 0, PI / 2], [0.16, 0.1, 0.16]);
                k.cubuk([0, 1, 0], [0.25, 8.4, 0.1], 0.1, direk).cubuk([-2.2, 7.5, 0], [2.2, 7.2, 0], 0.08, direk).cubuk([-1.6, 4.2, 0], [-2.4, 3.3, 0.2], 0.05, direk).cubuk([0, 2.1, -3.6], [0, 3.5, -5.3], 0.08, direk).ekle(G.boncuk, y, [0, 3.1, -5.2], null, 0.32);
                k.ekle(G.kure, beyaz, [0, 3.2, -2.6], null, [0.85, 0.95, 0.8]).ekle(G.sil, beyaz, [0, 2.3, -2.6], null, [0.85, 1.4, 0.8]); for (let i = 0; i < 6; i++) k.ekle(G.boncuk, beyaz, [Math.cos(i * PI / 3) * 0.62, 1.65, -2.6 + Math.sin(i * PI / 3) * 0.58], null, [0.28, 0.35, 0.28]);
                k.iki(G.boncuk, '#0b1416', [0.32, 3.35, -3.28], null, [0.15, 0.22, 0.14]).ekle(G.boncuk, '#ff5c8a', [0, 2.95, -3.35], null, [0.2, 0.14, 0.12]).iki(G.boncuk, beyaz, [1, 2.6, -2.8], [0, 0, 0.7], [0.5, 0.2, 0.22]);
                return { yelken: [4.3, 4.3, 1, 0.95], yer: [0, 2.9, -0.1], yirtik: 1 };
            },
            balina(k) {
                const b = '#1670c4';
                k.ekle(G.kure, b, [0, 1.15, -0.4], null, [1.9, 1.55, 3.6]).ekle(G.kure, '#e8f6ff', [0, 0.6, -0.75], null, [1.78, 1.2, 3.35]); for (let i = -2; i <= 2; i++) k.ekle(G.kutu, '#a9cfe8', [i * 0.42, 0.55, -3.45 + Math.abs(i) * 0.24], [0.35, 0, 0], [0.06, 0.95, 0.1]);
                k.goz(1.42, 1.5, -2.6, 0.3).iki(G.boncuk, ['#ff7aa8', 1.1], [1.62, 1.02, -2.25], null, [0.12, 0.2, 0.28]).iki(G.kure, b, [2.15, 0.6, -0.4], [0, 0.4, -0.5], [1.05, 0.2, 0.55]).boru([[0, 1.2, 2.2], [0, 1.6, 3.5], [0, 2.9, 4.3]], 0.95, 0.3, () => b).iki(G.kure, b, [0.85, 3.35, 4.45], [0.5, 0, 0.45], [1.05, 0.2, 0.55]);
                [[0, 0], [0.55, 0.3], [-0.55, 0.3], [0.95, 0.9], [-0.95, 0.9]].forEach((q, i) => k.ekle(G.boncuk, ['#aef0ff', 1.7], [q[0], 4.35 - q[1], -1.9], null, 0.34 - i * 0.03)); k.cubuk([0, 2.4, -1.9], [0, 4.2, -1.9], 0.15, ['#aef0ff', 1.6]);
                k.ekle(G.sil, 'K', [0, 2.6, 0.6], null, [1.15, 0.5, 1.4]).ekle(G.sil, BEYAZ, [0, 2.88, 0.6], null, [1.25, 0.12, 1.5]).cubuk([0, 2.6, 0.6], [0, 7.4, 0.6], 0.1, BEYAZ).cubuk([-1.9, 7, 0.6], [1.9, 7, 0.6], 0.08, BEYAZ);
                return { yelken: [3.9, 3.4, 0.85, 0.95], yer: [0, 3.5, 0.5] };
            },
            uzay(k) {
                k.ekle(G.kure, '#aebacb', [0, 1.05, 0], null, [2.45, 0.62, 3.1]).ekle(G.kure, 'K', [0, 1.35, 0], null, [1.95, 0.6, 2.5]).ekle(G.kure, '#3c4656', [0, 0.6, 0], null, [1.7, 0.6, 2.3]); for (let i = 0; i < 14; i++) { const a = i / 14 * PI * 2; k.ekle(G.boncuk, [['#8dff5a', '#ffe14d', '#ff5ad1', '#38d0ff'][i % 4], 2.8], [Math.cos(a) * 2.42, 1.08, Math.sin(a) * 3.06], null, 0.2); }
                k.ekle(G.halka, ['#8dff5a', 2.2], [0, 0.25, 0], [PI / 2, 0, 0], [1.5, 2, 0.7]).ekle(G.kure, ['#6fe04a', 1.15], [0, 2.75, -0.9], null, [0.72, 0.66, 0.62]).ekle(G.kure, '#57c236', [0, 2, -0.9], null, [0.46, 0.6, 0.42]).iki(G.boncuk, '#0a0c12', [0.3, 2.82, -1.4], [0, 0, 0.35], [0.2, 0.3, 0.14]).ekle(G.halka, '#eef2f7', [0, 1.75, -0.9], [PI / 2, 0, 0], 1.15);
                k.iki(G.cubuk, '#57c236', [0.32, 3.5, -0.9], [0, 0, -0.25], [0.05, 0.6, 0.05]).iki(G.boncuk, ['#ffe14d', 2.8], [0.4, 3.82, -0.9], null, 0.15).iki(G.boncuk, ['#6fe04a', 1.1], [0.85, 2.35, -0.9], [0, 0, 0.9], [0.45, 0.13, 0.13]);
                k.cubuk([0, 1.5, 1.1], [0, 7.1, 1.1], 0.09, '#dfe6ef').ekle(G.halka, ['#ff5ad1', 2.4], [0, 7.3, 1.1], [0.3, 0, 0], 0.4).ekle(G.boncuk, ['#ffe14d', 2.8], [0, 7.3, 1.1], null, 0.2).iki(G.koni4, 'K', [1.5, 1.9, 2.4], [0.7, 0, -0.5], [0.5, 1.5, 0.12]);
                return { yelken: [4.2, 3.3, 0.7, 0.75], yer: [0, 3.1, 1], neon: 1 };
            }
        };
        const govdeM = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.42, metalness: 0.06, side: T.DoubleSide });
        govdeM.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vColor * 0.2 + max(vColor - 1., 0.) * .8;'); }; // karanlık gecede renkler solmasın
        const koyuMu = (h) => { const c = new T.Color(h); return c.r * 0.3 + c.g * 0.59 + c.b * 0.11 < 0.5; };
        function yelkenT(tur, renk, amb, b) {
            const c = document.createElement('canvas'), kisa = b.kisa; c.width = 256; c.height = kisa ? 100 : 256; const g = c.getContext('2d'), W = c.width, H = c.height; g.fillStyle = renk; g.fillRect(0, 0, W, H);
            if (b.cizgi) { g.fillStyle = koyuMu(renk) ? '#fff4dc' : '#7a1420'; for (let i = 1; i < 7; i += 2) g.fillRect(i * W / 7, 0, W / 7, H); }
            else if (b.gok) GOKKUSAGI.forEach((r, i) => { g.strokeStyle = r; g.lineWidth = 17; g.beginPath(); g.arc(W / 2, H + 6, 225 - i * 17, PI, 0); g.stroke(); });
            else if (!kisa) { g.fillStyle = 'rgba(255,255,255,.2)'; g.fillRect(0, 0, W, 34); g.fillRect(0, H - 34, W, 34); }
            if (b.neon) { g.strokeStyle = '#8dff5a'; g.lineWidth = 12; g.strokeRect(8, 8, W - 16, H - 16); } else { g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 7; g.strokeRect(3, 3, W - 6, H - 6); }
            const dar = tur === 'kopek', x = W / 2, y = kisa ? H / 2 : dar ? H * 0.68 : H * 0.52, r = kisa ? 40 : dar ? 56 : 74; g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.font = Math.round(r * 1.25) + 'px "Segoe UI Emoji","Noto Color Emoji","Apple Color Emoji",system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#222'; g.fillText(amb, x, y + r * 0.08);
            if (b.yirtik) { g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) g.lineTo(i * W / 8, H - (i % 2 ? 44 : 4)); g.lineTo(W, H); g.fill(); [[34, 60, 15], [218, 96, 18], [48, 176, 12]].forEach((q) => { g.beginPath(); g.ellipse(q[0], q[1], q[2], q[2] * 1.6, 0.4, 0, 7); g.fill(); }); }
            const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
        }
        // kur(tür, renk, amblem) → { g (Group), yel (yelken ağı), at() }
        function kur(tur, renk, amb) {
            if (!YAP[tur]) tur = 'korsan'; const k = new Kur(renk), b = YAP[tur](k), geo = k.bitir(), g = new T.Group(), gv = new T.Mesh(geo, govdeM), y = b.yelken, yg = yelkenG(y[0], y[1], y[2], y[3], y[4]), tx = yelkenT(tur, renk, amb, b);
            const ym = new T.MeshStandardMaterial({ map: tx, emissiveMap: tx, emissive: 0xffffff, emissiveIntensity: 0.34, roughness: 0.75, side: T.DoubleSide, alphaTest: b.yirtik ? 0.5 : 0 }), yel = new T.Mesh(yg, ym); yel.position.set(...b.yer); g.add(gv, yel);
            return { g, yel, ym, kisa: !!b.kisa, at: () => { geo.dispose(); yg.dispose(); tx.dispose(); ym.dispose(); if (g.parent) g.parent.remove(g); } };
        }
        // küçük resim: asıl çizicinin ayrı hedefine çizilir (ikinci WebGL bağlamı açılmaz)
        let oS = null, oC, oT; const onbellek = {};
        function onizle(rn, tur, renk, amb, onden) {
            const a = [tur, renk, amb, onden ? 1 : 0].join('|'); if (onbellek[a]) return onbellek[a]; if (Object.keys(onbellek).length > 150) Object.keys(onbellek).forEach((x) => delete onbellek[x]); const W = 440, H = 360;
            if (!oS) {
                oS = new T.Scene(); oS.background = C('#3f86b5'); oS.add(new T.HemisphereLight(0xcfe6ff, 0x16324a, 0.7)); const d = new T.DirectionalLight(0xfff2dc, 0.95); d.position.set(6, 10, -6); const d2 = new T.DirectionalLight(0xffffff, 0.45); d2.position.set(4, 5, 10); oS.add(d, d2);
                const su = new T.Mesh(new T.CircleGeometry(40, 40), new T.MeshStandardMaterial({ color: C('#0f5f8c'), roughness: 0.4 })); su.rotation.x = -PI / 2; oS.add(su); oC = new T.PerspectiveCamera(33, W / H, 0.1, 100); oT = new T.WebGLRenderTarget(W, H); oT.texture.encoding = T.sRGBEncoding;
            }
            const t = kur(tur, renk, amb); oS.add(t.g); oC.position.set(10, 6.2, onden ? -13.5 : 13.5); oC.lookAt(0, 3.6, onden ? -0.7 : 0.2);
            const es = rn.getRenderTarget(), px = new Uint8Array(W * H * 4); rn.setRenderTarget(oT); rn.render(oS, oC); rn.readRenderTargetPixels(oT, 0, 0, W, H, px); rn.setRenderTarget(es); t.at();
            const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), im = g.createImageData(W, H); for (let y = 0; y < H; y++) im.data.set(px.subarray((H - 1 - y) * W * 4, (H - y) * W * 4), y * W * 4); for (let i = 3; i < im.data.length; i += 4) im.data[i] = 255; g.putImageData(im, 0, 0);
            return (onbellek[a] = c.toDataURL('image/jpeg', 0.86));
        }
        function kapat() { govdeM.dispose(); Object.values(G).forEach((x) => x.dispose()); if (oT) oT.dispose(); if (oS) oS.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); }); }
        return { kur, onizle, kapat };
    }
    window.frTekneKit = { TEKNELER, RENKLER, AMBLEM, IZ, fabrika };
})();
