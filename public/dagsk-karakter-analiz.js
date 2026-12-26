/* 🎭 Fotoğraftan karakter ayarı (v641): saç biçimi + rengi, ten, gözlük, başörtüsü, yüz genişliği. Bütün hesap bu cihazda yapılır, fotoğraf hiçbir
   yere gönderilmez (dışarıdan yalnız MediaPipe model dosyaları iner). kaAnaliz(img, {kiz}) → { bulundu, ayar:{sac,sacRenk,ten,gozluk,yuzEn,kirpik}, olcum } */
(function () {
    'use strict';
    const TV = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14', MD = 'https://storage.googleapis.com/mediapipe-models/';
    const SAC = { siyah: '#15100e', koyu: '#2a1912', kahve: '#4a2d1c', acik: '#7d5532', sari: '#c99a55', kizil: '#8c3f1f' };
    const TEN = ['#f8d3b8', '#f1c0a0', '#e6ab86', '#cf9069', '#a96f4c'];
    let soz = null;
    const hazir = () => soz || (soz = import(TV + '/vision_bundle.mjs').then(async (M) => {
        const F = await M.FilesetResolver.forVisionTasks(TV + '/wasm');
        const seg = await M.ImageSegmenter.createFromOptions(F, { baseOptions: { modelAssetPath: MD + 'image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite', delegate: 'CPU' }, runningMode: 'IMAGE', outputCategoryMask: true, outputConfidenceMasks: false });
        const yuz = await M.FaceLandmarker.createFromOptions(F, { baseOptions: { modelAssetPath: MD + 'face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: 'CPU' }, runningMode: 'IMAGE', numFaces: 4, minFaceDetectionConfidence: .35, minFacePresenceConfidence: .35 });
        return { seg, yuz };
    }).catch((e) => { soz = null; throw e; }));
    const N = 512, tuval = (im, x, y, k) => { const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#888'; g.fillRect(0, 0, N, N); g.imageSmoothingQuality = 'high'; g.drawImage(im, -x * N / k, -y * N / k, im.width * N / k, im.height * N / k); return c; };
    const maske = (m, c) => { const r = m.seg.segment(c), k = r.categoryMask, d = Uint8Array.from(k.getAsUint8Array()), w = k.width, h = k.height; r.close && r.close(); return (x, y) => { const i = x / N * w | 0, j = y / N * h | 0; return i < 0 || j < 0 || i >= w || j >= h ? 0 : d[j * w + i]; }; };
    const yuzler = (m, c) => m.yuz.detect(c).faceLandmarks.map((l) => l.map((p) => [p.x * N, p.y * N]));
    const orta = (a) => { a.sort((x, y) => x - y); return a.length ? a[a.length >> 1] : 0; }, uz = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const renk = (l) => [0, 1, 2].map((i) => orta(l.map((p) => p[i]))), isik = (c) => c[0] * .3 + c[1] * .59 + c[2] * .11;

    async function analiz(im, o = {}) {
        const m = await hazir(), U = Math.max(im.width, im.height); let K = [0, 0, U], c = tuval(im, 0, 0, U), y = yuzler(m, c);
        if (!y.length) { // küçük ya da uzaktaki yüz: ten maskesinin üst öbeğine yakınlaş
            const M = maske(m, c); let n = 0, sx = 0, sy = 0; for (let j = 0; j < N; j += 4) for (let i = 0; i < N; i += 4) if (M(i, j) === 3) { n++; sx += i; sy += j; }
            if (n < 6) return { bulundu: false }; const b = Math.max(60, Math.sqrt(n * 16) * 3.4) * U / N, x = sx / n * U / N, yy = sy / n * U / N; K = [x - b / 2, yy - b / 2, b]; c = tuval(im, ...K); y = yuzler(m, c); if (!y.length) return { bulundu: false };
        }
        const en = y.sort((a, b) => uz(b[10], b[152]) - uz(a[10], a[152]))[0], s0 = K[2] / N, b = uz(en[10], en[152]) * s0 * 3.7, ox = K[0] + (en[10][0] + en[152][0]) / 2 * s0, oy = K[1] + (en[10][1] + en[152][1]) / 2 * s0;
        c = tuval(im, ox - b / 2, oy - b / 2, b); y = yuzler(m, c); if (!y.length) return { bulundu: false };
        const L = y.sort((p, q) => uz(p[1], [N / 2, N / 2]) - uz(q[1], [N / 2, N / 2]))[0], M = maske(m, c), D = c.getContext('2d').getImageData(0, 0, N, N).data;
        const T = L[10], C = L[152], H = uz(T, C), W = uz(L[234], L[454]), v = [(C[0] - T[0]) / H, (C[1] - T[1]) / H], u = [v[1], -v[0]], ort = [(L[234][0] + L[454][0]) / 2, (L[234][1] + L[454][1]) / 2], us = (ort[0] - T[0]) * u[0] + (ort[1] - T[1]) * u[1];
        const yer = (a, q) => [T[0] + u[0] * (us + a * W) + v[0] * q * H, T[1] + u[1] * (us + a * W) + v[1] * q * H], px = (x, z) => { const i = ((z | 0) * N + (x | 0)) * 4; return [D[i], D[i + 1], D[i + 2]]; };
        const bolge = (a0, a1, q0, q1, f) => { let n = 0, k = 0; for (let q = q0; q <= q1; q += .02) for (let a = a0; a <= a1; a += .02) { const [x, z] = yer(a, q); if (x < 0 || z < 0 || x >= N || z >= N) continue; n++; if (f(M(x, z), x, z)) k++; } return n ? k / n : 0; };
        const cift = (a0, a1, q0, q1, f) => (bolge(a0, a1, q0, q1, f) + bolge(-a1, -a0, q0, q1, f)) / 2, sac = (k) => k === 1, giy = (k) => k === 4 || k === 5;
        // ten: yanak + alın; saç rengi: saç maskesi
        const t = [], h = []; for (let q = -.45; q < 1.6; q += .015) for (let a = -.9; a <= .9; a += .02) { const [x, z] = yer(a, q); if (x < 0 || z < 0 || x >= N || z >= N) continue; const k = M(x, z); if (k === 1) { if (M(x - 7, z) === 1 && M(x + 7, z) === 1 && M(x, z - 7) === 1) h.push(px(x, z)); } else if (k === 3 && q > .45 && q < .75 && Math.abs(a) > .12 && Math.abs(a) < .36) t.push(px(x, z)); }
        h.sort((x, z) => isik(x) - isik(z)); const te = renk(t), sa = renk(h.slice(0, Math.ceil(h.length * .6))), oran = isik(sa) / Math.max(30, isik(te)), kir = (sa[0] - sa[2]) / Math.max(20, isik(sa));
        const ust = bolge(-.35, .35, -.28, -.04, sac), ustG = bolge(-.35, .35, -.28, -.04, giy), yanG = cift(.5, .64, .35, 1, giy), bogaz = bolge(-.35, .35, 1.08, 1.3, giy);
        const uzun = cift(.4, 1, .95, 1.4, sac), uzunT = Math.max(bolge(.35, 1, .95, 1.4, sac), bolge(-1, -.35, .95, 1.4, sac)), cok = Math.max(bolge(.25, 1.05, 1.45, 1.75, sac), bolge(-1.05, -.25, 1.45, 1.75, sac)), kakul = bolge(-.3, .3, .02, .2, sac);
        let tepe = 0; for (let q = 0; q > -.6; q -= .01) { const [x, z] = yer(0, q); if (M(x, z) === 1) tepe = -q; } let genis = cift(.5, .75, -.1, .35, sac);
        // kıvırcık: saç dış kenarının girintisi
        const ks = []; for (let a = -1.3; a <= 1.3; a += .05) { let r = 0; for (let e = .3; e < 1.3; e += .01) { const [x, z] = yer(Math.sin(a) * e, .35 - Math.cos(a) * e); if (M(x, z) === 1) r = e; } ks.push(r); } let puruz = 0; for (let i = 1; i < ks.length - 1; i++) puruz += Math.abs(ks[i] * 2 - ks[i - 1] - ks[i + 1]); let doku = 0, dn = 0; for (let q = -.3; q < .1; q += .012) for (let a = -.5; a < .5; a += .012) { const [x, z] = yer(a, q), [x2, z2] = yer(a + .02, q); if (x < 1 || z < 1 || x2 >= N || z2 >= N || x >= N || z >= N || x2 < 0 || z2 < 0 || M(x, z) !== 1 || M(x2, z2) !== 1) continue; doku += Math.abs(isik(px(x, z)) - isik(px(x2, z2))); dn++; } doku = dn ? doku / dn / isik(te) : 0;
        // gözlük: burun köprüsünde ve göz altında tenden koyu çizgi
        const cizgi = (p, q, n = 26) => { const l = []; for (let i = 0; i <= n; i++) l.push(isik(px(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n))); const o2 = orta(l.slice()); return (o2 - Math.min(...l)) / Math.max(30, o2); };
        const g = (i, a, q) => [L[i][0] + u[0] * a * W + v[0] * q * H, L[i][1] + u[1] * a * W + v[1] * q * H], kop = orta([-.02, 0, .02].map((a) => cizgi(g(9, a, .03), g(197, a, 0)))), alt = orta([145, 374, 144, 373, 153, 380].map((i) => cizgi(g(i, 0, .035), g(i, 0, .17)))), dis = orta([[33, -1], [263, 1]].map(([i, s]) => cizgi(g(i, s * .07, -.05), g(i, s * .07, .08)))), aks = bolge(-.4, .4, .18, .5, (k) => k === 5);
        const ks2 = []; for (let q = .1; q < 1; q += .02) for (const y2 of [-1, 1]) for (let a = .54; a < .72; a += .02) { const [x, z] = yer(a * y2, q); if (giy(M(x, z))) ks2.push(px(x, z)); } const kumas = renk(ks2);
        const olcum = { kumas, ust, ustG, yanG, bogaz, uzun, uzunT, cok, kakul, tepe, genis, puruz, doku, kop, alt, dis, aks, oran, kir, te, sa, wh: W / H, hn: h.length };
        for (const k in olcum) if (typeof olcum[k] === 'number') olcum[k] = +olcum[k].toFixed(3);
        return { bulundu: true, ayar: karar(olcum, o), olcum, u: [ox / im.width, oy / im.height] };
    }
    function karar(q, o) {
        const a = { gozluk: 0, kirpik: o.kiz ? 1 : 0 }; let sac;
        const ortulu = q.ust < .3 && q.ustG > .45;
        if (q.ust < .2 && q.yanG > .45 && q.bogaz > .55) sac = 'ortu';
        else if (q.uzunT > .16 || q.cok > .2) sac = q.cok > .12 ? 'uzunduz' : 'uzun';
        else if (o.kiz) sac = 'at';
        else if (q.kakul > .3) sac = 'kase';
        else if (q.tepe < .13 && !ortulu) sac = 'asker';
        else sac = 'kisa';
        a.sac = sac; if (sac === 'ortu') a.kirpik = 1;
        a.sacRenk = sac === 'ortu' ? '#' + q.kumas.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('') : q.hn < 40 ? SAC.koyu : q.oran < .27 ? SAC.siyah : q.oran < .46 ? SAC.koyu : q.oran < .7 || q.kir < .25 ? SAC.kahve : q.oran < .95 || q.te[1] < 125 ? SAC.acik : SAC.sari;
        const l = q.te[0] * .3 + q.te[1] * .59 + q.te[2] * .11; a.ten = TEN[l > 165 ? 0 : l > 105 ? 1 : 2];
        if (q.aks > .05 || (q.kop > .3 && q.alt > .2)) a.gozluk = 1;
        a.yuzEn = +Math.max(.93, Math.min(1.1, 1 + (q.wh - .84) * .6)).toFixed(3); return a;
    }
    window.kaAnaliz = analiz; window.KA_SAC_RENK = SAC; window.KA_TEN = TEN;
})();
