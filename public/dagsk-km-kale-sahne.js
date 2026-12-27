/* 🏰 Kale Savunması — bölgelerin arka planı (v647). Her dalga krallığın başka bir bölgesinde geçer (9 bölge, sonra yeni sefer).
   Arka plan SVG'nin arkasındaki tuvale BİR KEZ çizilir (kare başına iş yok); canlılık bulut ve havadaki parçacıklardan gelir (yalnız
   transform/opacity, ekran kartında). Koordinatlar kale SVG'siyle aynı: 1000×560, dört yana taşar (x -400…1400, y -200…760).
   kaleYerler · kaleArkaCiz(cv, yer, gece) · kaleHavaHTML(yer, gece) */
(function () {
    const Y = [
        { ad: 'Yeşil Vadi', ikon: '🌿', gok: ['#3f8fe0', '#8fd0f5', '#fdf0c4'], gunes: ['#fff6cf', 790, 150, 46], dag: '#7fa6cc', dag2: '#5b8f8a', kar: 1, yer: ['#7cc25a', '#3f8a3c'], yol: ['#d9b47c', '#b98d55'], hava: 'polen', sus: 'agac' },
        { ad: 'Büyülü Orman', ikon: '🌳', gok: ['#0f4a5c', '#2f8f86', '#c8f0b0'], gunes: ['#f4ffd0', 720, 180, 40], dag: '#2f7474', dag2: '#1f5a50', yer: ['#4a9a4e', '#1f5a38'], yol: ['#a98a5c', '#7c6340'], hava: 'bocek', sus: 'orman' },
        { ad: 'Ejderha Tepesi', ikon: '🐲', gok: ['#43205f', '#c8506a', '#ffc070'], gunes: ['#ffe2a0', 800, 240, 60], dag: '#7a3a62', dag2: '#5a2a48', yer: ['#a8663e', '#5e3428'], yol: ['#d69a66', '#a06a44'], hava: 'kor', sus: 'kaya' },
        { ad: 'Altın Çöl', ikon: '🌵', gok: ['#2f9ad0', '#9adcea', '#ffe9b0'], gunes: ['#fffbe0', 760, 130, 52], dag: '#e0a860', dag2: '#cf8f45', piramit: 1, yer: ['#f0c878', '#c88f45'], yol: ['#e0a860', '#b97f3c'], hava: 'kum', sus: 'kaktus' },
        { ad: 'Mantar Bataklığı', ikon: '🍄', gok: ['#2a1a52', '#6a3f94', '#d88ac0'], gunes: ['#f8e4ff', 740, 160, 38], dag: '#4d3a7c', dag2: '#37305f', yer: ['#4f7f62', '#243f44'], yol: ['#8a6f86', '#5c4a62'], hava: 'bocek', sus: 'mantar' },
        { ad: 'Buz Geçidi', ikon: '❄️', gok: ['#2d62b0', '#8cc4ec', '#f2fbff'], gunes: ['#ffffff', 780, 150, 38], dag: '#a9cdea', dag2: '#7fb0d8', kar: 1, yer: ['#f2faff', '#a5cbe6'], yol: ['#cfe4f2', '#9dbfd8'], hava: 'kar', sus: 'cam' },
        { ad: 'Sonbahar Köyü', ikon: '🍂', gok: ['#4a6aa8', '#e0a878', '#ffe0a0'], gunes: ['#fff0c0', 760, 210, 48], dag: '#a87a72', dag2: '#8a5a48', yer: ['#c99a48', '#7c5a2c'], yol: ['#c89a6a', '#946a42'], hava: 'yaprak', sus: 'koy' },
        { ad: 'Kristal Mağara', ikon: '💎', gok: ['#0c0c2c', '#1f2a5e', '#4a5aa8'], dag: '#2a3068', dag2: '#1c2250', magara: 1, yer: ['#3d4680', '#1a1e44'], yol: ['#6a74ac', '#454e84'], hava: 'pirilti', sus: 'kristal' },
        { ad: 'Yanardağ Ağzı', ikon: '🌋', gok: ['#1e0c1c', '#7a1f24', '#ff8a3c'], dag: '#4a1c26', dag2: '#33141c', volkan: 1, yer: ['#4a2c30', '#1e1218'], yol: ['#7a5248', '#523430'], hava: 'kor', sus: 'lav' }
    ];
    const Z = 425; // ufuk
    function karis(h, k, r) { const a = parseInt(h.slice(1), 16), b = parseInt(r.slice(1), 16), f = (s) => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k); return `rgb(${f(16)},${f(8)},${f(0)})`; }
    function kaleArkaCiz(cv, no, gece) {
        const P = Y[no % Y.length], kut = cv.getBoundingClientRect(), w = cv.clientWidth || kut.width, h = cv.clientHeight || kut.height; if (!w || !h) return;
        const dp = Math.min(1.5, window.devicePixelRatio || 1); cv.width = Math.round(w * dp); cv.height = Math.round(h * dp);
        const c = cv.getContext('2d'), s = Math.min(w / 1000, h / 560) * dp; c.setTransform(s, 0, 0, s, (cv.width - 1000 * s) / 2, cv.height - 560 * s);
        let t = 97 + no * 131; const r = () => (t = (t * 16807) % 2147483647) / 2147483647; r(); r();
        const G = (x) => (gece ? karis(x, .58, '#120a26') : x), dolu = (x) => { c.fillStyle = G(x); };
        const gr = (y1, y2, l) => { const g = c.createLinearGradient(0, y1, 0, y2); l.forEach((x, i) => g.addColorStop(i / (l.length - 1), x)); return g; };
        const daire = (x, y, a) => { c.beginPath(); c.arc(x, y, a, 0, 7); c.fill(); }, oval = (x, y, a, b) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); };
        const cok = (...n) => { c.beginPath(); for (let i = 0; i < n.length; i += 2) c[i ? 'lineTo' : 'moveTo'](n[i], n[i + 1]); c.closePath(); c.fill(); };
        // gök
        c.fillStyle = gr(-60, Z, gece ? ['#0b0719', '#2b1030', '#7a2430'].map((x, i) => karis(x, .3, P.gok[i])) : P.gok); c.fillRect(-1400, -900, 3800, 2400);
        if (gece || P.magara) for (let i = 0; i < 80; i++) { c.fillStyle = `rgba(255,255,255,${.25 + r() * .6})`; daire(-300 + r() * 1600, -150 + r() * 420, .7 + r() * 1.5); }
        const gu = P.gunes || (gece ? ['#ff8a6a', 780, 150, 44] : null);
        if (gu) {
            const [renk, x, y, a] = gu, g = c.createRadialGradient(x, y, a * .5, x, y, a * 5); g.addColorStop(0, gece ? 'rgba(255,110,80,.45)' : 'rgba(255,248,214,.75)'); g.addColorStop(1, 'rgba(255,240,200,0)');
            c.fillStyle = g; c.fillRect(x - a * 5, y - a * 5, a * 10, a * 10); c.fillStyle = gece ? '#ff8f6e' : renk; daire(x, y, a);
            if (gece) { c.fillStyle = 'rgba(120,30,30,.3)'; daire(x - 14, y - 8, 9); daire(x + 12, y + 12, 12); daire(x + 14, y - 18, 6); }
        }
        // uzak dağlar (iki kat, sisli)
        const sira = (taban, boy, adim, renk, kar) => {
            const n = []; for (let x = -420; x <= 1460; x += adim * (.7 + r() * .6)) n.push([x, taban - boy * (.45 + r() * .55)], [x + adim * .42, taban - boy * (.12 + r() * .2)]);
            c.fillStyle = gr(taban - boy, taban + 20, [G(renk), karis(renk, gece ? .5 : .35, gece ? '#3a1a34' : P.gok[2])]); c.beginPath(); c.moveTo(-440, taban + 40); n.forEach((q) => c.lineTo(q[0], q[1])); c.lineTo(1480, taban + 40); c.fill();
            for (let i = 0; i + 1 < n.length; i += 2) {
                const [x, y] = n[i], b = n[i + 1]; c.fillStyle = 'rgba(10,8,40,.13)'; cok(x, y, b[0], b[1], x + adim * .1, taban + 30, x - 6, y + boy * .3);
                if (kar) { c.fillStyle = gece ? 'rgba(200,205,240,.55)' : 'rgba(255,255,255,.92)'; const o = i ? n[i - 1] : [x - adim * .5, taban], f = .34, p = (q) => [x + (q[0] - x) * f, y + (q[1] - y) * f], A = p(o), B = p(b); cok(x, y, B[0], B[1], x + 5, y + boy * .1, x - 4, (A[1] + y) / 2 + 9, A[0], A[1]); }
            }
        };
        if (P.piramit) [[620, 170, 150], [470, 110, 90], [860, 130, 120]].forEach(([x, b, y]) => { dolu('#e8b566'); cok(x, Z - y, x - b, Z + 10, x + b, Z + 10); c.fillStyle = 'rgba(120,60,10,.28)'; cok(x, Z - y, x + b * .25, Z + 10, x + b, Z + 10); });
        else { sira(Z, 215, 190, P.dag, P.kar); sira(Z + 8, 120, 130, P.dag2, 0); }
        if (P.volkan) {
            const g = c.createRadialGradient(690, 190, 10, 690, 190, 240); g.addColorStop(0, 'rgba(255,170,60,.85)'); g.addColorStop(1, 'rgba(255,90,30,0)'); c.fillStyle = g; c.fillRect(440, -50, 500, 480);
            c.fillStyle = gr(200, Z, ['#5a2028', '#2c1018']); cok(640, 200, 740, 200, 900, Z + 20, 470, Z + 20); c.fillStyle = '#ffb03a'; oval(690, 200, 50, 9);
            c.strokeStyle = '#ff7a2a'; c.lineCap = 'round'; [[672, 640, 655, 600], [705, 730, 722, 780]].forEach((q, i) => { c.lineWidth = 11 - i * 3; c.beginPath(); c.moveTo(q[0], 202); c.quadraticCurveTo(q[1], 290, q[2], 330); c.quadraticCurveTo(q[2], 380, q[3], Z + 10); c.stroke(); });
        }
        if (P.magara) { dolu('#141838'); for (let x = -420; x < 1450; x += 46 + r() * 50) { const b = 40 + r() * 120, g = 24 + r() * 26; cok(x - g, -210, x + g, -210, x + g * .5, -20 + b * .3, x, b); } c.fillRect(-440, -900, 1900, 715); }
        // düşman kampı: ufukta kara kale
        (() => { const x = 905, b = Z + 6; c.fillStyle = gece ? '#1a0c1c' : karis(P.dag2, .55, '#1c1030'); [[-52, 74, 24], [-22, 112, 34], [20, 84, 24]].forEach(([q, y, g]) => { c.fillRect(x + q, b - y, g, y); cok(x + q - 5, b - y + 1, x + q + g / 2, b - y - 32, x + q + g + 5, b - y + 1); }); c.fillRect(x - 52, b - 44, 96, 44); c.fillStyle = '#ff7a4a'; [[-44, -58], [-10, -84], [-2, -60], [28, -62]].forEach(([q, y]) => c.fillRect(x + q, b + y, 6, 10)); })();
        // zemin
        c.fillStyle = gr(Z, 600, P.yer.map(G)); c.beginPath(); c.moveTo(-1400, 1500); c.lineTo(-1400, Z + 8); c.quadraticCurveTo(300, Z - 22, 620, Z + 4); c.quadraticCurveTo(900, Z + 20, 2400, Z - 4); c.lineTo(2400, 1500); c.fill();
        const sus = (x, y, k) => {
            c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = 'rgba(0,0,0,.2)'; oval(4, 1, 24, 5); const T = P.sus, v = r();
            const govde = (renk) => { dolu(renk); c.fillRect(-4, -26, 8, 26); };
            if (T === 'agac') { govde('#7a5230'); dolu('#3f9a48'); daire(0, -42, 21); daire(-14, -32, 15); daire(14, -32, 15); dolu('#62ba5a'); daire(-6, -49, 11); }
            else if (T === 'orman') { govde('#4a3626'); [['#1c6148', 0, 30], ['#26785a', -22, 25], ['#339068', -44, 19]].forEach(([q, yy, g]) => { dolu(q); cok(-g, yy - 16, g, yy - 16, 0, yy - 58); }); }
            else if (T === 'kaya' || T === 'lav') { dolu(T === 'lav' ? '#2c181e' : '#7c4636'); cok(-24, 0, -16, -26, 0, -40, 16, -24, 25, 0); c.fillStyle = 'rgba(255,220,180,.2)'; cok(-16, -26, 0, -40, 2, -20, -10, -8); if (T === 'lav') { c.fillStyle = '#ff7a2a'; oval(0, 3, 30, 5); c.fillStyle = '#ffd04a'; oval(4, 3, 16, 2.6); } else if (v > .5) { dolu('#efe3c4'); oval(-32, -3, 9, 7); c.fillRect(-32, -7, 34, 5); } }
            else if (T === 'kaktus') { c.strokeStyle = G('#3f8f54'); c.lineCap = 'round'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -52); c.stroke(); c.lineWidth = 8; c.beginPath(); c.moveTo(0, -20); c.lineTo(-17, -20); c.lineTo(-17, -36); c.moveTo(0, -28); c.lineTo(17, -28); c.lineTo(17, -44); c.stroke(); dolu('#ff6f91'); daire(0, -58, 5); }
            else if (T === 'mantar') { dolu('#efe0d0'); c.fillRect(-6, -28, 12, 28); const q = v > .5 ? '#e0487a' : '#8a5ae0'; if (v > .3) { const g = c.createRadialGradient(0, -34, 4, 0, -34, 48); g.addColorStop(0, 'rgba(255,190,240,.45)'); g.addColorStop(1, 'rgba(255,190,240,0)'); c.fillStyle = g; c.fillRect(-50, -84, 100, 100); } dolu(q); c.beginPath(); c.arc(0, -26, 25, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,255,255,.85)'; daire(-10, -36, 4.5); daire(6, -42, 3.6); daire(14, -31, 3); }
            else if (T === 'cam') { govde('#6a5240'); [[0, 30], [-22, 25], [-44, 19]].forEach(([yy, g]) => { dolu('#3f7f88'); cok(-g, yy - 16, g, yy - 16, 0, yy - 58); c.fillStyle = gece ? '#b9c4e6' : '#fff'; cok(-g * .55, yy - 36, g * .55, yy - 36, 0, yy - 58); }); }
            else if (T === 'koy') { if (v > .55) { dolu('#e8d0a4'); c.fillRect(-24, -30, 48, 30); dolu('#b0483a'); cok(-31, -29, 31, -29, 0, -56); dolu('#6a4428'); c.fillRect(-5, -17, 11, 17); c.fillStyle = '#ffd86a'; c.fillRect(-19, -21, 9, 9); c.fillRect(11, -21, 9, 9); } else { govde('#6a4630'); dolu(v > .28 ? '#e07a2c' : '#c8432e'); daire(0, -42, 21); daire(-14, -32, 15); daire(14, -32, 15); dolu('#ffb04a'); daire(-6, -49, 10); } }
            else if (T === 'kristal') { const q = v > .6 ? ['#6ae0ff', '#c8f6ff'] : v > .3 ? ['#c07aff', '#ecd0ff'] : ['#ff7ac0', '#ffd0ea'], g = c.createRadialGradient(0, -24, 4, 0, -24, 62); g.addColorStop(0, q[0] + '66'); g.addColorStop(1, q[0] + '00'); c.fillStyle = g; c.fillRect(-64, -88, 128, 128); [[-13, 34, -8], [0, 56, 0], [14, 38, 8]].forEach(([dx, b, e]) => { c.fillStyle = q[0]; cok(dx - 8, 0, dx - 8 + e, -b * .8, dx + e, -b, dx + 8 + e, -b * .8, dx + 8, 0); c.fillStyle = q[1]; cok(dx - 8, 0, dx - 8 + e, -b * .8, dx + e, -b, dx - 1, 0); }); }
            c.restore();
        };
        // yolun arkasındaki süsler (uzak küçük, yakın büyük)
        const L = []; for (let x = 500; x < 1420; x += 46 + r() * 58) if (Math.abs(x - 900) > 62) L.push([x, Z + 6 + r() * 26]); for (let x = -390; x < -20; x += 70) L.push([x, Z + 20]);
        L.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => sus(x, y, .62 + (y - Z) / 60));
        // yol: kenar gölgesi, zemin, iz, taşlar
        const yol = (dy, g, renk) => { c.strokeStyle = renk; c.lineWidth = g; c.lineCap = 'round'; c.beginPath(); c.moveTo(340, 497 + dy); c.quadraticCurveTo(600, 474 + dy, 1460, 490 + dy); c.stroke(); };
        yol(5, 60, 'rgba(0,0,0,.22)'); yol(0, 54, G(P.yol[1])); yol(-3, 45, G(P.yol[0])); yol(-8, 5, 'rgba(255,255,255,.14)'); yol(9, 5, 'rgba(0,0,0,.09)');
        for (let i = 0; i < 44; i++) { const x = 340 + r() * 1080, y = 470 + r() * 34; c.fillStyle = r() > .5 ? 'rgba(255,255,255,.22)' : 'rgba(60,30,10,.2)'; oval(x, y, 3 + r() * 5, 1.6 + r() * 2); }
        // ön zemin: ot, çiçek, taş
        for (let i = 0; i < 90; i++) { const x = -380 + r() * 1800, y = 528 + r() * 220; c.strokeStyle = karis(P.yer[r() > .5 ? 0 : 1], gece ? .5 : .12, gece ? '#120a26' : '#ffffff'); c.lineWidth = 2.4; c.beginPath(); [-5, 0, 5].forEach((d) => { c.moveTo(x, y); c.lineTo(x + d, y - 9 - r() * 6); }); c.stroke(); }
        if (['agac', 'orman', 'mantar', 'koy'].indexOf(P.sus) >= 0) for (let i = 0; i < 46; i++) { const x = 380 + r() * 1040, y = 530 + r() * 120; dolu(['#ff8fb0', '#ffe066', '#ffffff', '#b79aff'][i % 4]); [0, 1, 2, 3, 4].forEach((k) => daire(x + Math.cos(k * 1.26) * 3.4, y + Math.sin(k * 1.26) * 3.4, 2.2)); dolu('#ffb02e'); daire(x, y, 1.8); }
        for (let x = 470; x < 1420; x += 150 + r() * 120) sus(x, 560 + r() * 22, 1.15);
        if (P.hava === 'bocek' || P.hava === 'kor' || P.magara) { c.fillStyle = gr(Z - 50, 540, ['rgba(255,255,255,0)', P.hava === 'kor' ? 'rgba(255,120,50,.16)' : 'rgba(200,220,255,.14)', 'rgba(255,255,255,0)']); c.fillRect(-1400, Z - 50, 3800, 170); }
    }
    // Bulutlar ve havadaki parçacıklar: yalnız transform/opacity oynar
    const HAVA = { polen: ['#fffbe0', 5, 'suz'], bocek: ['#e8ff7a', 6, 'uc'], kor: ['#ffae4a', 5, 'yuk'], kum: ['#ffe9b8', 4, 'es'], kar: ['#ffffff', 7, 'yag'], yaprak: ['#ff9a3c', 11, 'yag'], pirilti: ['#c8f0ff', 5, 'uc'] };
    function kaleHavaHTML(no, gece) {
        const P = Y[no % Y.length], [renk, boy, tur] = HAVA[P.hava]; let t = 5 + no * 17, h = ''; const r = () => (t = (t * 16807 + 11) % 2147483647) / 2147483647; r(); r();
        if (!P.magara) for (let i = 0; i < 3; i++) h += `<i class="kale-bulut" style="top:${5 + i * 9}%;opacity:${gece ? .13 : P.volkan ? .22 : .8 - i * .16};width:${22 - i * 4}%;animation-duration:${95 + i * 34}s;animation-delay:-${20 + i * 47}s${P.volkan || gece ? ';filter:brightness(.45)' : ''}"></i>`;
        for (let i = 0; i < 16; i++) { const b = boy * (.6 + r() * .8); h += `<i class="kale-zerre kale-z-${tur}" style="left:${36 + r() * 64}%;top:${tur === 'yag' ? -4 : tur === 'yuk' ? 96 : 20 + r() * 70}%;width:${b.toFixed(1)}px;height:${(P.hava === 'yaprak' ? b * .6 : b).toFixed(1)}px;background:${renk};animation-duration:${(5 + r() * 7).toFixed(1)}s;animation-delay:-${(r() * 12).toFixed(1)}s"></i>`; }
        return h;
    }
    window.kaleYerler = Y; window.kaleArkaCiz = kaleArkaCiz; window.kaleHavaHTML = kaleHavaHTML;
})();
