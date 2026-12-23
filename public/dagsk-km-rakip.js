/* 🤖 Bot rakiplerin çizimi (v630, 2026-12-23) — kullanıcı: "botlar çok kötü". Düello Arena botları (yaylı) ve Hayali Rakip (yaysız) aynı figürleri kullanır.
   Her figür kendi içinde kapalı bir SVG resmidir (data: adresi), sayfadaki renk geçişi kimlikleriyle karışmaz; göz kırpma ve nefes resmin içindedir.
   kmRakipSrc(tip, { sv, kizgin, yay, yuz }) → adres · kmRakipSVG(...) → eski <svg class="yz-hy-robot"> yerine geçen kabuk · kmRakipYuzHTML(zorluk)
   tip: caylak | dengeli | usta (robotlar) · ejderha | korsan | uzayli */
(function () {
    'use strict';
    const ON = {};
    const lg = (id, a, b, c, yatay) => '<linearGradient id="' + id + '" x1="0" y1="0" x2="' + (yatay ? 1 : 0) + '" y2="' + (yatay ? 0 : 1) + '"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></linearGradient>';
    const rg = (id, a, b, c) => '<radialGradient id="' + id + '" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="' + a + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>';
    const p = (d, f, ek) => '<path d="' + d + '" fill="' + f + '"' + (ek || '') + '/>', el = (x, y, a, b, f, ek) => '<ellipse cx="' + x + '" cy="' + y + '" rx="' + a + '" ry="' + b + '" fill="' + f + '"' + (ek || '') + '/>', ku = (x, y, w, h, r, f, ek) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + f + '"' + (ek || '') + '/>', cz = (d, r, w, ek) => '<path d="' + d + '" fill="none" stroke="' + r + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round"' + (ek || '') + '/>';
    const goz = (x, y, r, iris) => '<g class="k">' + el(x, y, r, r * 1.08, '#fff') + el(x + r * 0.14, y + r * 0.1, r * 0.64, r * 0.7, iris) + el(x + r * 0.16, y + r * 0.12, r * 0.36, r * 0.42, '#0b0d16') + el(x - r * 0.16, y - r * 0.26, r * 0.22, r * 0.24, '#fff') + el(x + r * 0.38, y + r * 0.36, r * 0.1, r * 0.1, '#fff') + '</g>';
    const TAC = '<g><path d="M66 38 L60 8 L80 24 L100 0 L120 24 L140 8 L134 38 Q100 46 66 38Z" fill="url(#al)" stroke="#8a5a08" stroke-width="2.5" stroke-linejoin="round"/><circle cx="100" cy="26" r="5" fill="#ff3b55"/><circle cx="78" cy="29" r="3.4" fill="#4fd1ff"/><circle cx="122" cy="29" r="3.4" fill="#4fd1ff"/></g>';
    // okçu yayı: figürün sağında, gerilmiş; ok hedefe (sağa) bakar
    const YAY = '<g><path d="M150 66 Q190 74 184 124 Q190 174 150 182" fill="none" stroke="#3b2110" stroke-width="9" stroke-linecap="round"/><path d="M151 67 Q187 76 181 124 Q187 172 151 181" fill="none" stroke="#c9813c" stroke-width="4.5" stroke-linecap="round"/><path d="M150 66 L112 124 L150 182" fill="none" stroke="#f4f7ff" stroke-width="1.8"/><path d="M110 124 H193" stroke="#e8edf6" stroke-width="3.4"/><path d="M190 117 L200 124 L190 131Z" fill="#b9c4d6"/><path d="M110 124 l11 -7 h8 l-10 7 l10 7 h-8Z" fill="#ff4a3d"/></g>';

    const ROBOT = {
        caylak: { a: '#b9ffdc', b: '#35c98a', c: '#0f6b4a', g: '#fff27a', m: ['#f2f7fb', '#a8b6c6', '#5b6a7c'] },
        dengeli: { a: '#c9dcff', b: '#4d7dff', c: '#1e2f94', g: '#6ff2ff', m: ['#f2f5fb', '#9fabc4', '#4d5872'] },
        usta: { a: '#ff9d8f', b: '#d8263a', c: '#5e0a1d', g: '#ffd83d', m: ['#7c8496', '#3a4152', '#12151f'] }
    };
    function robot(tip, o) {
        const r = ROBOT[tip], us = tip === 'usta', cy = tip === 'caylak', yay = o.yay; let s = '<defs>' + lg('g', r.a, r.b, r.c) + rg('b', r.a, r.b, r.c) + lg('m', r.m[0], r.m[1], r.m[2]) + lg('v', '#27324f', '#0d1326', '#05070f') + lg('al', '#fff0a8', '#ffc42e', '#c57a06') + '</defs>';
        if (us) s += p('M62 112 Q20 160 26 222 Q50 210 60 226 Q78 208 100 224 Q122 208 140 226 Q150 210 174 222 Q180 160 138 112Z', '#7a0f22') + p('M62 112 Q34 160 38 214 Q54 206 62 216 L80 120Z', '#a81c33');
        // bacaklar
        [74, 108].forEach((x) => { s += ku(x, 178, 18, 34, 7, 'url(#m)') + ku(x + 1, 190, 16, 5, 2, r.c, ' opacity=".6"') + ku(x - 6, 206, 30, 20, 9, 'url(#g)') + ku(x - 6, 219, 30, 8, 4, r.c); });
        // gövde
        s += p('M60 122 Q62 108 80 107 H120 Q138 108 140 122 L134 174 Q132 188 118 188 H82 Q68 188 66 174Z', 'url(#g)') + p('M66 124 Q68 113 82 112 H100 V116 Q80 118 76 178 Q70 176 70 168Z', '#fff', ' opacity=".28"') + ku(66, 168, 68, 9, 3, r.c) + ku(91, 165, 18, 15, 4, 'url(#al)');
        s += el(100, 140, 19, 19, '#0c1122') + el(100, 140, 16, 16, '#2f9bff') + el(100, 140, 11, 11, '#ff3b46') + el(100, 140, 6, 6, '#ffd83d') + el(94, 133, 5, 3, '#fff', ' opacity=".6"');
        [71, 129].forEach((x) => { s += el(x, 118, 2.6, 2.6, r.m[0]); });
        // kollar
        if (yay) s += cz('M66 122 Q40 128 48 142 L104 125', r.m[2], 15) + cz('M66 122 Q40 128 48 142 L104 125', r.m[1], 9) + el(108, 124, 10, 9, 'url(#g)');
        else s += cz('M64 124 Q38 140 50 164', r.m[2], 15) + cz('M64 124 Q38 140 50 164', r.m[1], 9) + el(53, 168, 11, 11, 'url(#g)') + cz('M136 124 Q162 140 150 164', r.m[2], 15) + cz('M136 124 Q162 140 150 164', r.m[1], 9) + el(147, 168, 11, 11, 'url(#g)');
        s += el(62, 120, 14, 14, 'url(#b)') + el(138, 120, 14, 14, 'url(#b)');
        if (yay) s += cz('M138 122 L170 124', r.m[2], 15) + cz('M138 122 L170 124', r.m[1], 9);
        // boyun + kafa
        s += ku(88, 98, 24, 14, 5, 'url(#m)') + ku(40, 62, 14, 28, 7, 'url(#m)') + ku(146, 62, 14, 28, 7, 'url(#m)') + ku(50, 38, 100, 66, cy ? 32 : 24, 'url(#g)') + p(cy ? 'M60 58 Q66 43 88 42 H118 Q90 48 64 72Z' : 'M56 60 Q58 43 74 42 H124 Q84 48 58 74Z', '#fff', ' opacity=".34"') + ku(59, 54, 82, 42, 17, 'url(#v)', ' stroke="' + r.c + '" stroke-width="3"') + p('M66 60 H112 L98 74 Q80 76 64 86 V68Q64 62 66 60Z', '#fff', ' opacity=".09"');
        const gy = 72; [81, 119].forEach((x) => { s += el(x, gy, 13, 14, r.g, ' opacity=".22"') + '<g class="k">' + (us ? p('M' + (x - 10) + ' ' + (gy + 5) + ' Q' + x + ' ' + (gy - 9) + ' ' + (x + 10) + ' ' + (gy + 5) + ' Q' + x + ' ' + (gy + 9) + ' ' + (x - 10) + ' ' + (gy + 5) + 'Z', r.g) : el(x, gy, 8.5, 10, r.g)) + el(x - 2.4, gy - 3, 2.6, 3, '#fff') + '</g>'; });
        if (o.kizgin) s += cz('M70 56 L88 62 M130 56 L112 62', r.g, 4) + cz('M88 91 Q100 83 112 91', r.g, 3.6); else s += (us ? cz('M68 60 L90 66 M132 60 L110 66', r.g, 4) : '') + cz(us ? 'M88 88 Q102 92 113 85' : 'M87 85 Q100 95 113 85', r.g, 3.6);
        // başlık
        if (o.sv >= 5) s += TAC;
        else if (cy) s += p('M66 44 Q100 14 134 44 Q100 36 66 44Z', '#ff9d2e') + p('M84 33 Q100 20 116 33 L112 39 Q100 36 88 39Z', '#ffd45a') + ku(98, 14, 4, 14, 2, '#5b6a7c') + '<g class="pr">' + el(84, 14, 16, 4.6, '#ff4a5e') + el(116, 14, 16, 4.6, '#2f9bff') + '</g>' + el(100, 14, 4.4, 4.4, '#ffd83d');
        else if (!us) s += cz('M46 64 Q46 28 100 28 Q154 28 154 64', '#1e2744', 9) + cz('M47 62 Q48 31 100 31 Q152 31 153 62', '#4d5d92', 3) + ku(36, 58, 18, 36, 9, '#1e2744') + ku(146, 58, 18, 36, 9, '#1e2744') + ku(40, 66, 7, 20, 3.5, r.g) + ku(153, 66, 7, 20, 3.5, r.g);
        else s += p('M100 40 L72 34 Q48 26 42 2 Q62 18 84 20 L100 28 L116 20 Q138 18 158 2 Q152 26 128 34Z', 'url(#al)', ' stroke="#7a4a05" stroke-width="2" stroke-linejoin="round"') + el(100, 33, 9, 9, '#5e0a1d') + el(100, 33, 6, 6, '#ff3b46') + p('M50 58 Q50 38 74 37 H126 Q150 38 150 58 L146 50 Q100 42 54 50Z', 'url(#m)');
        if (yay) s += YAY + el(176, 124, 11, 10, 'url(#g)');
        return s;
    }
    function ejderha(o) {
        let s = '<defs>' + rg('b', '#ffc26a', '#f5702a', '#9c2a10') + lg('k', '#ffb35a', '#c23c14', '#5e140a') + lg('ka', '#fff3c4', '#ffd58a', '#e59a42') + lg('al', '#fff0a8', '#ffc42e', '#c57a06') + '</defs>';
        s += '<g class="kn">' + p('M66 130 Q30 90 4 66 Q10 92 4 104 Q18 108 16 122 Q30 124 34 140 Q50 138 64 156Z', 'url(#k)', ' stroke="#5e140a" stroke-width="2"') + cz('M62 134 Q36 104 8 74 M58 140 Q36 120 8 104 M56 146 Q40 132 20 122', '#5e140a', 2.4) + '</g><g class="kn2">' + p('M134 130 Q170 90 196 66 Q190 92 196 104 Q182 108 184 122 Q170 124 166 140 Q150 138 136 156Z', 'url(#k)', ' stroke="#5e140a" stroke-width="2"') + cz('M138 134 Q164 104 192 74 M142 140 Q164 120 192 104 M144 146 Q160 132 180 122', '#5e140a', 2.4) + '</g>';
        s += cz('M130 206 Q176 214 178 178', '#c23c14', 15) + cz('M132 203 Q170 208 174 180', '#f5702a', 7) + p('M166 184 L180 150 L192 186 Q179 178 166 184Z', '#ffd23d', ' stroke="#9c2a10" stroke-width="2"');
        [72, 128].forEach((x) => { s += el(x, 212, 24, 15, 'url(#b)'); [-12, 0, 12].forEach((k) => { s += p('M' + (x + k - 4) + ' 216 q4 -9 8 0 q-4 12 -8 0Z', '#fff4d8'); }); });
        s += el(100, 164, 46, 50, 'url(#b)') + el(100, 172, 29, 38, 'url(#ka)'); [150, 163, 176, 189, 202].forEach((y, i) => { s += cz('M' + (76 + Math.abs(i - 2) * 3) + ' ' + y + ' Q100 ' + (y + 6) + ' ' + (124 - Math.abs(i - 2) * 3) + ' ' + y, '#c98632', 2); });
        s += cz('M62 146 Q44 160 60 176', '#f5702a', 15) + cz('M138 146 Q156 160 140 176', '#f5702a', 15) + el(63, 178, 9, 8, '#ffb35a') + el(137, 178, 9, 8, '#ffb35a');
        s += p('M64 58 Q42 44 40 14 Q62 26 84 46Z', 'url(#ka)', ' stroke="#a8682a" stroke-width="2"') + p('M136 58 Q158 44 160 14 Q138 26 116 46Z', 'url(#ka)', ' stroke="#a8682a" stroke-width="2"') + p('M52 88 L28 78 L38 94 L26 104 L52 104Z', '#c23c14') + p('M148 88 L172 78 L162 94 L174 104 L148 104Z', '#c23c14');
        s += el(100, 84, 51, 44, 'url(#b)') + p('M60 66 Q74 44 104 44 Q78 54 66 80Z', '#fff', ' opacity=".3"') + p('M86 44 L92 24 L100 40 L108 24 L114 44 Q100 50 86 44Z', '#ffd23d', ' stroke="#9c2a10" stroke-width="2" stroke-linejoin="round"');
        s += el(100, 106, 35, 21, '#ffb978') + el(92, 100, 12, 5, '#fff', ' opacity=".35"') + el(88, 99, 3.6, 4.4, '#7c2410') + el(112, 99, 3.6, 4.4, '#7c2410') + goz(78, 77, 14, '#4fbf3a') + goz(122, 77, 14, '#4fbf3a');
        s += o.kizgin ? cz('M62 60 L88 68 M138 60 L112 68', '#5e140a', 5) + cz('M84 118 Q100 108 116 118', '#7c2410', 4) : cz('M64 60 Q76 54 90 60 M136 60 Q124 54 110 60', '#9c2a10', 4) + p('M78 110 Q100 116 122 110 Q118 128 100 128 Q82 128 78 110Z', '#7c1410') + p('M84 112 l4 8 l5 -7Z M107 113 l5 7 l4 -8Z', '#fff') + el(100, 123, 9, 4.4, '#ff7a8a');
        return s + (o.sv >= 5 ? TAC : '');
    }
    function korsan(o) {
        let s = '<defs>' + lg('t', '#ffe2bd', '#f0b98a', '#c9804f') + lg('c', '#ff6a5e', '#c21f2e', '#5c0b17') + lg('h', '#3d4a68', '#1a2136', '#080b15') + lg('s', '#9a5a28', '#5e3212', '#2f1606') + lg('al', '#fff0a8', '#ffc42e', '#c57a06') + '</defs>';
        s += ku(72, 184, 20, 26, 6, '#2b3550') + ku(108, 184, 20, 30, 4, '#8a5426') + ku(104, 206, 28, 8, 3, '#5e3212') + ku(114, 210, 8, 16, 3, '#8a5426') + p('M66 206 H96 V220 Q96 227 88 227 H58 Q58 210 66 206Z', '#1c1410') + ku(66, 203, 30, 7, 3, 'url(#al)');
        s += p('M54 126 Q58 112 78 111 H122 Q142 112 146 126 L150 194 Q128 202 116 194 L100 180 L84 194 Q70 202 50 194Z', 'url(#c)') + p('M80 111 H120 L112 192 H88Z', '#fff4e2') + cz('M84 130 H115 M85 146 H114 M86 162 H113', '#5b86c4', 6) + cz('M80 112 L70 140 L82 160 M120 112 L130 140 L118 160', '#ffc42e', 3.4) + ku(56, 172, 88, 12, 3, '#33190a') + ku(89, 168, 22, 20, 4, 'url(#al)') + ku(95, 174, 10, 8, 2, '#33190a');
        [66, 134].forEach((x) => { [150, 164].forEach((y) => { s += el(x, y, 3.2, 3.2, '#ffc42e'); }); s += el(x === 66 ? 58 : 142, 120, 17, 8, 'url(#al)') + cz(x === 66 ? 'M46 122 v7 M52 125 v7 M58 126 v7 M64 125 v7' : 'M136 125 v7 M142 126 v7 M148 125 v7 M154 122 v7', '#ffc42e', 2.6); });
        s += cz('M56 128 Q34 146 46 166', '#a01828', 19) + ku(36, 158, 20, 9, 3, '#ffc42e') + cz('M46 168 V178 Q46 190 36 188 Q28 186 31 177', '#c9d3e2', 5) + cz('M144 128 Q166 146 154 166', '#a01828', 19) + ku(144, 158, 20, 9, 3, '#ffc42e') + el(153, 174, 10, 10, 'url(#t)');
        s += el(55, 86, 9, 11, 'url(#t)') + el(145, 86, 9, 11, 'url(#t)') + cz('M53 96 a6 6 0 1 0 3 0', '#ffc42e', 3) + el(100, 80, 45, 41, 'url(#t)');
        s += p('M55 82 Q58 98 74 95 Q88 90 100 97 Q112 90 126 95 Q142 98 145 82 Q152 116 132 134 L122 128 L114 146 L100 134 L86 146 L78 128 L68 134 Q48 116 55 82Z', 'url(#s)') + cz('M68 106 Q70 120 76 124 M132 106 Q130 120 124 124 M92 120 Q92 130 90 136 M108 120 Q108 130 110 136', '#b87a42', 2.6) + p('M100 95 Q82 86 66 98 Q80 106 100 101 Q120 106 134 98 Q118 86 100 95Z', '#7a4420');
        s += el(100, 88, 10, 8, '#eda070') + el(97, 85, 3.4, 2.4, '#fff', ' opacity=".5"') + el(66, 90, 8, 5, '#ff7a6a', ' opacity=".4"') + goz(119, 73, 12, '#2f7dd0') + cz('M52 58 L148 90', '#14100e', 3.6) + p('M66 64 Q84 58 94 68 Q94 86 80 88 Q66 84 66 64Z', '#14100e') + cz('M72 68 Q80 65 87 69', '#4a4038', 2);
        s += o.kizgin ? cz('M108 58 L132 62', '#4a240c', 6) + cz('M90 111 Q100 104 110 111', '#5a1410', 3.6) : cz('M108 60 Q120 53 132 60', '#4a240c', 6) + p('M84 104 Q100 110 116 104 Q113 118 100 118 Q87 118 84 104Z', '#5a1410') + p('M88 106 Q100 110 112 106 L111 110 Q100 113 89 110Z', '#fff') + ku(103, 107, 5, 5, 1, '#ffc42e');
        s += p('M20 62 Q32 22 66 18 Q100 -6 134 18 Q168 22 180 62 Q142 38 100 40 Q58 38 20 62Z', 'url(#h)') + cz('M22 60 Q58 36 100 38 Q142 36 178 60', '#ffc42e', 4) + (o.sv >= 5 ? '' : el(100, 20, 11, 10, '#f6f8fc') + ku(94, 26, 12, 7, 2.5, '#f6f8fc') + el(96, 20, 2.8, 3.2, '#141a2c') + el(104, 20, 2.8, 3.2, '#141a2c') + cz('M84 34 L90 30 M116 34 L110 30', '#f6f8fc', 3.6));
        return s + p('M150 30 Q176 4 190 18 Q180 20 184 28 Q172 28 172 38 Q160 34 152 40Z', '#ff5a3d') + (o.sv >= 5 ? '<g transform="translate(0 -2)">' + TAC + '</g>' : '');
    }
    function uzayli(o) {
        let s = '<defs>' + rg('b', '#d6ffb0', '#5fd64a', '#1a7a34') + lg('u', '#f4f7ff', '#a9b6d2', '#57648a') + lg('e', '#3a2a6e', '#120c2c', '#05030e') + lg('al', '#fff0a8', '#ffc42e', '#c57a06') + '</defs>';
        s += el(100, 220, 62, 11, '#8d6bff', ' opacity=".35"') + p('M44 206 Q100 188 156 206 Q160 222 100 226 Q40 222 44 206Z', 'url(#u)') + el(100, 206, 50, 9, '#2a2150') + [56, 78, 100, 122, 144].map((x, i) => el(x, 216 + (2 - Math.abs(i - 2)) * 1.6, 4.2, 3.6, ['#ffe14d', '#ff5ad1', '#5dffb0', '#ff5ad1', '#ffe14d'][i], ' class="i' + i % 2 + '"')).join('');
        s += p('M72 142 Q100 128 128 142 L132 202 Q100 212 68 202Z', 'url(#u)') + p('M76 146 Q84 140 92 139 L86 200 Q78 200 74 198Z', '#fff', ' opacity=".6"') + ku(66, 176, 68, 9, 4, '#6a45e8') + el(100, 162, 12, 12, '#2a2150') + p('M100 152 l3 7 l7 1 l-5 5 l1 7 l-6 -3 l-6 3 l1 -7 l-5 -5 l7 -1Z', '#ffe14d');
        s += cz('M74 148 Q48 156 42 130', '#8d9cc0', 13) + cz('M126 148 Q154 160 148 184', '#8d9cc0', 13) + '<g class="el">' + [[-8, -12], [0, -15], [8, -12]].map((q) => cz('M42 124 L' + (42 + q[0]) + ' ' + (124 + q[1]), '#5fd64a', 5.4) + el(42 + q[0], 124 + q[1], 4.6, 4.6, '#a8f58a')).join('') + el(42, 124, 8, 7, '#5fd64a') + '</g>' + el(147, 189, 9, 9, '#5fd64a');
        s += '<g class="an">' + cz('M76 38 Q66 22 58 14 M124 38 Q134 22 142 14', '#2f9a3c', 4.6) + el(57, 12, 8, 8, '#ffe14d') + el(143, 12, 8, 8, '#ffe14d') + el(54.6, 9.6, 2.6, 2.6, '#fff') + el(140.6, 9.6, 2.6, 2.6, '#fff') + '</g>';
        s += ku(86, 126, 28, 16, 7, '#3fae3c') + ku(76, 134, 48, 9, 4.5, '#6a45e8') + p('M100 28 C156 28 170 72 148 104 C134 124 116 132 100 132 C84 132 66 124 52 104 C30 72 44 28 100 28Z', 'url(#b)') + p('M54 66 Q62 38 98 34 Q70 48 62 84Z', '#fff', ' opacity=".42"') + el(138, 48, 6, 5, '#2f9a3c', ' opacity=".6"') + el(147, 62, 4, 3.4, '#2f9a3c', ' opacity=".6"') + el(56, 104, 7, 4.4, '#ff8ab0', ' opacity=".5"') + el(144, 104, 7, 4.4, '#ff8ab0', ' opacity=".5"');
        [[74, -20], [126, 20]].forEach((q) => { s += '<g transform="rotate(' + q[1] + ' ' + q[0] + ' 80)"><g class="k">' + el(q[0], 80, 17, 23, 'url(#e)') + el(q[0] - 5, 70, 5.4, 7, '#fff') + el(q[0] + 6, 90, 2.8, 3.6, '#b79bff') + el(q[0], 95, 9, 4, '#8d6bff', ' opacity=".6"') + '</g></g>'; });
        s += el(96, 104, 1.8, 1.8, '#1a7a34') + el(104, 104, 1.8, 1.8, '#1a7a34') + (o.kizgin ? cz('M56 58 L84 62 M144 58 L116 62', '#1a7a34', 4.6) + cz('M90 119 Q100 112 110 119', '#0f5a24', 4) : p('M86 111 Q100 116 114 111 Q111 124 100 124 Q89 124 86 111Z', '#0f4a20') + el(100, 120, 6, 3, '#ff7a9a'));
        return s + (o.sv >= 5 ? TAC : '');
    }
    const CIZ = { caylak: (o) => robot('caylak', o), dengeli: (o) => robot('dengeli', o), usta: (o) => robot('usta', o), ejderha, korsan, uzayli };
    const STIL = '<style>.k{transform-box:fill-box;transform-origin:50% 50%;animation:k 4.2s infinite}@keyframes k{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.08)}}.pr{transform-box:fill-box;transform-origin:50% 50%;animation:pr .5s linear infinite alternate}@keyframes pr{to{transform:scaleX(.25)}}.kn,.kn2{animation:kn 1.5s ease-in-out infinite alternate}.kn{transform-origin:66px 140px}.kn2{transform-origin:134px 140px;animation-name:kn2}@keyframes kn{to{transform:rotate(9deg)}}@keyframes kn2{to{transform:rotate(-9deg)}}.el{transform-origin:46px 150px;animation:kn 1s ease-in-out infinite alternate}.an{transform-origin:100px 40px;animation:an 1.7s ease-in-out infinite alternate}@keyframes an{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}.i0,.i1{animation:i 1s steps(2) infinite}.i1{animation-delay:.5s}@keyframes i{50%{opacity:.35}}@media(prefers-reduced-motion:reduce){*{animation:none!important}}</style>';
    function kmRakipSrc(tip, o) {
        o = o || {}; if (!CIZ[tip]) tip = 'dengeli'; const sv = o.sv >= 5 ? 5 : 1, a = [tip, sv, o.kizgin ? 1 : 0, o.yay ? 1 : 0, o.yuz ? 1 : 0].join('|'); if (ON[a]) return ON[a];
        const vb = o.yuz ? '28 -4 144 144' : '-4 -8 208 240';
        return (ON[a] = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="416" height="' + (o.yuz ? 416 : 480) + '" viewBox="' + vb + '">' + STIL + CIZ[tip]({ sv, kizgin: !!o.kizgin, yay: !!o.yay }) + '</svg>').replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29'));
    }
    const rakipTip = (rk, sv) => (rk === 'ejderha' || rk === 'korsan' || rk === 'uzayli' ? rk : (sv || 1) <= 2 ? 'caylak' : sv === 3 ? 'dengeli' : 'usta');
    window.kmRakipSrc = kmRakipSrc;
    window.kmRakipSVG = (rk, sv, kizgin) => '<svg class="yz-hy-robot rk-' + (rk || 'robot') + '" viewBox="0 0 208 240" aria-hidden="true"><image href="' + kmRakipSrc(rakipTip(rk, sv), { sv, kizgin }) + '" width="208" height="240"/></svg>';
    window.kmRakipZorTip = (z) => ({ rookie: 'caylak', dengeli: 'dengeli', usta: 'usta' }[z] || 'dengeli');
    window.kmRakipYuzHTML = (z) => '<img class="km-rakip-yuz" src="' + kmRakipSrc(window.kmRakipZorTip(z), { yuz: 1 }) + '" alt="" style="width:1.9em;height:1.9em;vertical-align:middle">';
})();
