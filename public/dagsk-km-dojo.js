/* ================================================================================================
   🥋 GÖLGE DOJO (v610, 2026-12-22) — kullanıcı Shadow Fight 2 sayfasını gösterdi: "bunun gibi, daha iyisi; 6-10 yaş; oklarını atıp
   skor girince karakter hareket etsin, karşı tarafın gücünü azaltsın ama şiddet olmasın; 1-1'den 4-4'e; takım da bireysel de".
   3 taslaktan seçilen: B · Gölge Hayvanlar. Her ok bir hamle; sınıf sığmazsa birden çok karşılaşma, skor kiminse ekran ona geçer.
   Kurallar:
     • 1–4 itiş (rakip korur) · 5–6 hızlı el · 7–8 yan tekme · 9 dönen tekme · 10 uçan tekme · X ejder gücü (12) · M ayağı kayar (0)
     • Iskasız seri = KOMBO +3 · Enerji dolunca o tarafın sonraki serisi BİRLİKTE GÜÇ ile biter (+8)
     • Az kişili taraf orantılı güçlü vurur (2'ye 1 → ×2) · ADİL BİTİŞ: iki tarafta herkes eşit seri atınca karar verilir
     • Şiddet yok: kan/yara/düşme yok, ışık ve yıldız çıkar; güç bitince iki taraf birbirine selam verir.
   v629: seçilen karakter gölgeyi belirler (KAR_TUR), her gölgenin kendi X gücü var (OZEL), biten maç kuşak puanı verir (KUSAK), üstte yüzler.
   Çizim: tek 2B tuval, eklemli iskelet (P pozları, HAR hareket kareleri). Dışarı: djSahneKur/djGuncelle/djSeri/djAnlik/djGeriYukle/djSporcu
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
    const panel = () => el('km-oyun-panel-dojo');
    const sahne = () => (panel() ? panel().querySelector('.dj-sahne') : null);
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    const kopya = (x) => JSON.parse(JSON.stringify(x));
    const buyuk = (s) => String(s).toLocaleUpperCase('tr-TR');
    const BOT = 'bot|Usta Baykuş', DEV = 'dev|Gölge Dev'; // DEV: v631 sınıf finalinin rakibi
    const bul = (k) => liste().find((s) => kimlik(s) === k);
    const adOf = (k) => { if (k === BOT) return 'Usta Baykuş'; if (k === DEV) return 'Gölge Dev'; const s = bul(k); return ilkAd(s ? s.ad : k.split('|')[1]); };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const A_GUN = () => 'dag_km_dojo_' + konum(), A_AYAR = 'dag_km_dj_ayar', A_HIZ = 'dag_km_dj_hiz', A_HAYVAN = 'dag_km_dj_hayvan';
    const BOY = [['kisa', 'Kısa', 12], ['orta', 'Orta', 20], ['uzun', 'Uzun', 32]]; // kişi başı güç = değer × serideki ok sayısı
    const ayar = () => Object.assign({ kisi: 1, boy: 'orta' }, oku(A_AYAR) || {});
    const okSay = () => Math.max(1, (typeof _kmOyunOkSayisi !== 'undefined' && +_kmOyunOkSayisi) || 3);
    const KOMBO = 3, BIRLIK = 8;
    const norm = (v) => { v = String(v == null ? '' : v).trim().toUpperCase(); if (v === 'X') return 'X'; const n = Math.round(+v); return v === 'M' || !(n > 0) ? 'M' : String(Math.min(10, n)); };
    const vurOf = (v) => (v === 'X' ? 12 : v === 'M' ? 0 : +v || 0);
    const harOf = (v) => (v === 'X' ? 'ejder' : v === 'M' ? 'kay' : v === '10' ? 'ucan' : v === '9' ? 'donen' : +v >= 7 ? 'tekme' : +v >= 5 ? 'yumruk' : 'itis');
    const karistir = (l) => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
    // kişileri karşılaşmalara böl: her karşılaşmada en az 2 kişi, taraf başına en çok 4
    function bolustur(kim, n) {
        if (!kim.length) return []; if (kim.length === 1) return [[[kim[0]], [BOT]]];
        const m = Math.max(1, Math.min(Math.ceil(kim.length / (2 * n)), Math.floor(kim.length / 2))), k = Array.from({ length: m }, () => [[], []]);
        kim.forEach((x, i) => { const q = k[i % m]; q[q[0].length <= q[1].length ? 0 : 1].push(x); }); return k;
    }
    const yeniMac = (t) => ({ t, hasar: [0, 0], enerji: [0, 0], atan: {}, bitti: false, kazanan: -1 });
    function yeniGun(kim, kura) { const a = ayar(); return { tarih: bugun(), kisi: a.kisi, bir: (BOY.find((b) => b[0] === a.boy) || BOY[1])[2] * okSay(), mac: bolustur(kura ? karistir(kim) : kim, a.kisi).map(yeniMac), galibiyet: {} }; }
    const maks = (st, m) => m.son ? m.dm : st.bir * Math.max(m.t[0].length, m.t[1].length);
    const guc = (st, m, t) => Math.max(0, maks(st, m) - m.hasar[t]); // hasar[t]: t tarafının YEDİĞİ toplam (sıfırın altına da birikir, eşitlikte belirler)
    const enerjiMaks = (m, t) => m.son ? Math.max(1, Math.round(m.dm * .45)) : 12 * okSay() * m.t[t].length;
    const carpan = (m, t) => m.son ? 1 : Math.max(m.t[0].length, m.t[1].length) / Math.max(1, m.t[t].length);
    const yeri = (st, key) => { for (let i = 0; i < st.mac.length; i++) for (let t = 0; t < 2; t++) if (st.mac[i].t[t].indexOf(key) !== -1) return { i, t }; return null; };
    const basladi = (st) => st.mac.some((m) => Object.keys(m.atan).length);
    // sınıf değişince (gelen / giden) karşılaşmaları uyarla
    function uyarla(st, kim) {
        const s0 = JSON.stringify(st.mac.map((m) => m.t)); if (!kim.length) return false;
        if (st.mac[0] && st.mac[0].son) { const m = st.mac[0]; if (kim.length < 2) { st.mac = bolustur(kim, st.kisi).map(yeniMac); return true; } const l = m.t[0].filter((k) => kim.indexOf(k) !== -1), mn = l.length ? Math.min.apply(null, l.map((k) => m.atan[k] || 0)) : 0; kim.forEach((k) => { if (l.indexOf(k) === -1) { l.push(k); if (mn) m.atan[k] = mn; } }); m.t[0] = l; return JSON.stringify(st.mac.map((x) => x.t)) !== s0; }
        if (!basladi(st)) { const var1 = st.mac.reduce((a, m) => a.concat(m.t[0], m.t[1]), []).filter((k) => k !== BOT); if (var1.length !== kim.length || kim.some((k) => var1.indexOf(k) === -1)) { st.mac = bolustur(kim, st.kisi).map(yeniMac); } return JSON.stringify(st.mac.map((m) => m.t)) !== s0; }
        st.mac.forEach((m) => { m.t = m.t.map((l) => l.filter((k) => k === BOT || kim.indexOf(k) !== -1)); if (kim.length > 1) m.t = m.t.map((l) => l.filter((k) => k !== BOT)); });
        const acikta = [];
        st.mac = st.mac.filter((m) => { const a = m.t[0].length, b = m.t[1].length; if (a && b) return true; if (a + b >= 2) { const d = a ? 0 : 1; m.t[1 - d].push(m.t[d].pop()); return true; } if (a + b === 1) acikta.push(m.t[0][0] || m.t[1][0]); return false; });
        kim.forEach((k) => { if (!yeri(st, k) && acikta.indexOf(k) === -1) acikta.push(k); });
        while (acikta.length) {
            const k = acikta.shift(); let en = null; st.mac.forEach((m) => [0, 1].forEach((t) => { if (m.t[t].length < 4 && (!en || m.t[t].length - m.t[1 - t].length < en.f || (m.t[t].length - m.t[1 - t].length === en.f && m.t[t].length < en.n))) en = { m, t, f: m.t[t].length - m.t[1 - t].length, n: m.t[t].length }; }));
            const dolu = !en || (en.f >= 0 && en.n >= st.kisi);
            if (dolu && acikta.length) { st.mac.push(yeniMac([[k], [acikta.shift()]])); continue; }
            if (en) { const at = en.m.t[0].concat(en.m.t[1]).map((x) => en.m.atan[x] || 0); en.m.t[en.t].push(k); const mn = at.length ? Math.min.apply(null, at) : 0; if (mn) en.m.atan[k] = mn; } else st.mac.push(yeniMac([[k], [BOT]]));
        }
        return JSON.stringify(st.mac.map((m) => m.t)) !== s0;
    }
    function gun() { const kim = atabilenler().map(kimlik); let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.mac) { st = yeniGun(kim, false); yaz(A_GUN(), st); } else if (uyarla(st, kim)) yaz(A_GUN(), st); return st; }
    const uyeler = (m) => m.t[0].concat(m.t[1]);
    const cocuklar = (m) => uyeler(m).filter((k) => k !== DEV);
    const turEsit = (m) => { const l = cocuklar(m).map((k) => m.atan[k] || 0); return Math.min.apply(null, l) === Math.max.apply(null, l); };
    /* v631 👹 SINIF FİNALİ: karşılaşmalar bitince bütün sınıf tek Gölge Dev'e karşı. Dev'in gücü o günkü seri ortalamasından (yaklaşık 2 tur).
       Her serinin sonunda Dev karşılık verir; sınıfın gücü 3 turda biter, ıskasız seri kalkan olur (karşılık yarıya iner). Karar yalnız herkes eşit atınca. */
    const finalMac = (kim, dm) => Object.assign(yeniMac([kim.slice(), [DEV]]), { son: true, dm });
    function finalGuc(st, n) { let h = 0, s = 0; ((st.mac[0] && st.mac[0].son ? st.eski : st.mac) || []).forEach((m) => [0, 1].forEach((t) => { if (m.t[t][0] === BOT) return; h += m.hasar[1 - t] / carpan(m, t); m.t[t].forEach((k) => { s += m.atan[k] || 0; }); })); const o = okSay(), ort = s ? h / s : 6 * o; return Math.round(Math.max(3 * o, Math.min(10 * o, ort)) * n * 2.1); }
    function seriUygula(st, key, oklar) {
        const y = yeri(st, key); if (!y) return null; let m = st.mac[y.i]; if (m.bitti) m = st.mac[y.i] = m.son ? finalMac(m.t[0], m.dm) : yeniMac(m.t);
        const t = y.t, c = carpan(m, t), ev = [], hazir = m.enerji[t] >= enerjiMaks(m, t);
        const vur = (e) => { e.d = Math.round(e.p * c); m.hasar[1 - t] += e.d; ev.push(e); };
        oklar.forEach((v) => { vur({ v, h: harOf(v), p: vurOf(v), t, key }); m.enerji[t] = Math.min(enerjiMaks(m, t), m.enerji[t] + vurOf(v)); });
        if (oklar.length > 1 && oklar.indexOf('M') === -1) vur({ v: '★', h: 'kombo', p: KOMBO, t, key });
        if (hazir) { vur({ v: '★', h: 'birlik', p: m.son ? Math.max(BIRLIK, Math.round(m.dm * .07)) : BIRLIK, t, key }); m.enerji[t] = 0; }
        m.atan[key] = (m.atan[key] || 0) + 1;
        const b = uyeler(m).indexOf(BOT) !== -1; // tek çocuk: usta onun serisine yakın karşılık verir; v630: her oka hemen karşılık, gerideyse toparlar, öndeyse yavaşlar
        if (b) {
            const ust = oklar.map((v) => { const f = (m.hasar[1 - t] - m.hasar[t]) / Math.max(1, maks(st, m)), n = Math.max(1, Math.min(10, Math.round((vurOf(v) || 1) * (0.74 + Math.random() * 0.5 + Math.max(-.4, Math.min(.45, f * 1.2)))))), w = String(n), e = { v: w, h: harOf(w), p: n, t: 1 - t, key: BOT, d: n }; m.hasar[t] += n; return e; });
            const son = ev.splice(oklar.length); ev.splice(0, ev.length, ...ev.reduce((a, e, i) => a.concat(e, ust[i]), []), ...son); m.atan[BOT] = m.atan[key];
        }
        if (m.son && guc(st, m, 1) > 0) { const dolu = oklar.length > 0 && oklar.indexOf('M') === -1, n = cocuklar(m).reduce((a, k) => a + (m.atan[k] || 0), 0), d = Math.max(1, Math.round(m.dm / (m.t[0].length * 3) * (dolu ? .5 : 1))); m.hasar[0] += d; ev.push({ v: '👹', h: ['tekme', 'yumruk', 'donen'][n % 3], p: dolu ? 4 : 8, t: 1, key: DEV, d, kalkan: dolu }); }
        if (turEsit(m) && (guc(st, m, 0) <= 0 || guc(st, m, 1) <= 0)) {
            m.bitti = true; m.kazanan = m.son ? (guc(st, m, 1) <= 0 ? 0 : 1) : m.hasar[0] === m.hasar[1] ? 2 : m.hasar[0] < m.hasar[1] ? 0 : 1; // 2 = berabere
            cocuklar(m).forEach((k) => { const q = yeri(st, k); if (m.kazanan === 2 || q.t === m.kazanan) st.galibiyet[k] = (st.galibiyet[k] || 0) + 1; });
        }
        return { i: y.i, t, ev, bitti: m.bitti, kazanan: m.kazanan };
    }
    const tarafAd = (m, t) => m.son ? (t ? 'Gölge Dev' : 'Bütün sınıf') : (m.t[t].length > 1 ? (t ? 'Mavi takım' : 'Kırmızı takım') : adOf(m.t[t][0]));

    /* ================================================================ kuşak (v629): biten her karşılaşma 1, kazanan 2 puan; günler boyu birikir */
    const KUSAK = [['Beyaz', '#f4f6fa', 0], ['Sarı', '#ffd92e', 2], ['Turuncu', '#ff8f1f', 5], ['Yeşil', '#2fbf55', 9], ['Mavi', '#2f7dff', 14], ['Kahverengi', '#9a5b2c', 20], ['Siyah', '#11131a', 27]];
    const kusHepsi = () => { const h = kmKalici.hepsi('kusak'), r = {}; Object.keys(h).forEach((k) => { r[k] = h[k].p; }); return r; }; // v631: kulüp genelinde tek kayıt (dagsk-km-kalici.js)
    const kusakNo = (p) => { let n = 0; KUSAK.forEach((k, i) => { if ((p || 0) >= k[2]) n = i; }); return n; };
    const kusakOf = (key) => KUSAK[key === BOT || key === DEV ? 6 : kusakNo(((_gost && _gost.kus) || kusHepsi())[key])];
    function kusakVer(m) { const h = kusHepsi(), at = [], yeni = {}; m.t.forEach((l, t) => l.forEach((k) => { if (k === BOT || k === DEV) return; const a = kusakNo(h[k]); h[k] = (h[k] || 0) + (m.kazanan === 2 || m.kazanan === t ? 2 : 1); yeni[k] = { p: h[k] }; const b = kusakNo(h[k]); if (b > a) at.push([k, b]); })); kmKalici.yaz('kusak', yeni); return at; }

    /* ================================================================ ses */
    let AC = null;
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function gurultu(sure, f0, f1, hacim, tip) {
        const c = ac(); if (!c) return; const n = Math.floor(c.sampleRate * sure), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime; s.buffer = b; f.type = tip || 'lowpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + sure);
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hacim, t + Math.min(0.05, sure / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); s.connect(f); f.connect(g); g.connect(c.destination); s.start(t); s.stop(t + sure + 0.05);
    }
    function nota(fr, sure, tip, gec, hac, fr2) { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + (gec || 0); o.type = tip || 'triangle'; o.frequency.setValueAtTime(fr, t); if (fr2) o.frequency.exponentialRampToValueAtTime(fr2, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(hac || 0.22, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + sure + 0.05); }
    const SES = {
        savur: () => gurultu(0.22, 700, 2600, 0.22, 'bandpass'), kay: () => { nota(620, 0.45, 'sine', 0, 0.2, 170); },
        vur: (d) => { gurultu(0.16, 900 + d * 60, 160, 0.3 + d * 0.02); nota(150 + d * 6, 0.18, 'sine', 0, 0.35, 70); nota(740 + d * 40, 0.22, 'triangle', 0.02, 0.1); },
        koru: () => { nota(420, 0.09, 'square', 0, 0.07); gurultu(0.09, 1800, 700, 0.2); },
        ejder: () => { gurultu(0.9, 200, 2600, 0.35, 'bandpass'); [294, 392, 494, 587].forEach((f, i) => nota(f, 0.3, 'triangle', i * 0.09)); },
        gong: () => { [98, 147, 233, 311].forEach((f, i) => nota(f, 2.2 - i * 0.3, 'sine', 0, 0.2 / (i + 1) + 0.05)); }, zafer: () => [392, 494, 587, 784, 988].forEach((f, i) => nota(f, 0.4, 'triangle', i * 0.11))
    };

    /* ================================================================ iskelet, pozlar, hareketler */
    const W = 1280, H = 720, ZEMIN = 560, TAU = Math.PI * 2, R = Math.random, L = (a, b, t) => a + (b - a) * t;
    // eğim, baş, ÖnKol(omuz,dirsek), ArkaKol, ÖnBacak(kalça,diz), ArkaBacak — radyan
    const P = {
        gard: [.14, 0, .75, 1.45, .35, 2.05, .62, .72, -.42, .42], cek: [-.12, 0, -.35, 2.2, .8, 1.6, .5, .8, -.5, .7],
        yumruk: [.38, .1, 1.52, .04, -.2, 2.2, .95, .85, -.85, .08], arkaY: [.45, .1, .3, 2.1, 1.55, .02, .95, .95, -.95, .05],
        dizK: [-.2, .1, .3, 1.7, -.3, 1.7, 1.6, 2.0, -.05, .25], tekme: [-.62, .35, .2, 1.1, -.7, .9, 1.72, .02, -.16, .12],
        egil: [.55, -.2, .4, 1.3, -.4, 1.1, 1.25, 1.95, .1, 1.6], ucan: [-.45, .35, .9, 1.2, -.9, .5, 1.6, .02, 1.1, 2.3],
        aparkat: [-.12, -.35, 2.95, .05, -.3, 1.6, 1.1, 1.9, -.25, .5], itis: [.42, 0, 1.5, .1, 1.42, .15, .95, .85, -.85, .08],
        darbe: [-.5, -.3, .9, .4, 1.3, .3, .75, .35, -.1, .55], koru: [.02, .1, 1.25, 1.75, 1.05, 1.9, .7, .8, -.45, .6],
        kay: [-.75, -.3, 2.0, .4, -2.2, .3, 1.25, .2, -.5, .9], sev1: [-.05, -.2, 2.75, .3, -2.75, -.3, .22, .1, -.22, .05],
        sev2: [0, 0, 2.0, 1.2, -2.0, -1.2, .5, .7, -.3, .7], otur: [-.12, .35, -.5, .2, -.8, .1, 1.45, .35, 1.25, 1.0],
        supur: [.62, -.35, -.5, 1.1, 1.5, .4, 1.5, .02, .55, 2.25], yuksek: [-.78, .5, .25, 1.0, -.9, .7, 2.2, .02, -.12, .1], selam: [.95, .35, .25, .1, .12, .1, .08, .02, -.06, .02], yorgun: [.42, .35, .35, .5, .2, .5, .5, .8, -.3, .7]
    };
    // kare = [poz, süre, x, hava, takla, dön] ; v = vuruş karesi
    const HAR = {
        itis: { ad: 'İTİŞ', k: [['cek', .16, .1], ['itis', .1, 1], ['itis', .2, 1], ['gard', .26, 0]], v: 1 },
        yumruk: { ad: 'HIZLI EL', k: [['cek', .14, .2], ['yumruk', .08, .9], ['cek', .1, .9], ['arkaY', .08, 1], ['arkaY', .16, 1], ['gard', .26, 0]], v: 3 },
        tekme: { ad: 'YAN TEKME', k: [['egil', .14, .3], ['dizK', .13, .85], ['tekme', .08, .95], ['tekme', .2, .95], ['dizK', .1, .8], ['gard', .24, 0]], v: 2 },
        donen: { ad: 'DÖNEN TEKME', k: [['egil', .16, .2], ['dizK', .26, .85, 46, 0, 1], ['tekme', .08, .95, 40, 0, 1], ['tekme', .18, .95, 10, 0, 1], ['egil', .12, .7, 0, 0, 1], ['gard', .24, 0, 0, 0, 1]], v: 2 },
        ucan: { ad: 'UÇAN TEKME', k: [['egil', .2, -.15], ['ucan', .26, .55, 150], ['ucan', .12, .93, 84], ['ucan', .12, .96, 60], ['egil', .12, .72, 0], ['gard', .26, 0]], v: 2 },
        ejder: { ad: 'EJDER GÜCÜ!', k: [['egil', .5, 0], ['egil', .12, .75], ['aparkat', .09, .97, 40], ['aparkat', .3, .97, 190, 0, 1], ['egil', .24, .6, 0, 1, 1], ['sev1', .3, .3, 0, 1, 1], ['gard', .26, 0, 0, 1, 1]], v: 2 },
        kombo: { ad: 'KOMBO!', k: [['cek', .08, .5], ['yumruk', .07, .95], ['arkaY', .09, 1], ['yumruk', .08, 1], ['itis', .1, 1], ['itis', .16, 1], ['gard', .24, 0]], v: 4 },
        birlik: { ad: 'BİRLİKTE GÜÇ!', k: [['sev1', .4, 0, 30], ['egil', .16, -.1], ['ucan', .24, .55, 170], ['ucan', .12, .94, 90], ['ucan', .14, .96, 60], ['egil', .12, .7, 0], ['sev1', .3, .3, 26], ['gard', .26, 0]], v: 3 },
        kay: { ad: 'AYAĞI KAYDI', k: [['egil', .14, .25], ['kay', .12, .4, 18], ['otur', .16, .45], ['otur', .4, .45], ['egil', .18, .2], ['gard', .2, 0]], v: -1 }
    };
    // v657 (kullanıcı: "vuruşları daha şekilli yap"): aynı puan hep aynı hareketle gelmez. ES[h] arasından sırayla seçilir (üst üste aynısı gelmez).
    // sek: vuruş anında çizilen şekil (sekCiz). Güç ve kurallar DEĞİŞMEZ, yalnız görünüş.
    Object.assign(HAR, {
        itis2: { ad: 'RÜZGÂR AVUCU', k: [['cek', .2, -.05], ['itis', .1, 1], ['itis', .24, .95], ['gard', .24, 0]], v: 1, kol: 1 },
        yumruk2: { ad: 'YÜKSELEN EL', k: [['egil', .16, .85], ['aparkat', .09, .97, 14], ['aparkat', .2, .97, 54], ['gard', .26, 0]], v: 1, kol: 1 },
        yumruk3: { ad: 'ÜÇ HIZLI EL', k: [['cek', .12, .85], ['yumruk', .07, .95], ['arkaY', .08, .97], ['cek', .07, .95], ['yumruk', .08, 1], ['yumruk', .14, 1], ['gard', .22, 0]], v: 4, kol: 1 },
        tekme2: { ad: 'YER SÜPÜRME', k: [['egil', .2, .5], ['supur', .1, .92, 0, 0, .5], ['supur', .14, .95, 0, 0, 1], ['egil', .12, .7, 0, 0, 1], ['gard', .24, 0, 0, 0, 1]], v: 1 },
        tekme3: { ad: 'YÜKSEK TEKME', k: [['egil', .14, .3], ['dizK', .14, .88], ['yuksek', .08, .96], ['yuksek', .2, .96], ['dizK', .1, .8], ['gard', .22, 0]], v: 2 },
        donen2: { ad: 'FIRTINA TEKMESİ', k: [['egil', .18, .2], ['dizK', .34, .85, 74, 0, 2], ['yuksek', .08, .95, 50, 0, 2], ['yuksek', .18, .95, 14, 0, 2], ['egil', .12, .7, 0, 0, 2], ['gard', .22, 0, 0, 0, 2]], v: 2 },
        donen3: { ad: 'HORTUM SÜPÜRME', k: [['egil', .16, .25], ['supur', .3, .85, 0, 0, 2], ['supur', .1, .95, 0, 0, 2.5], ['supur', .14, .95, 0, 0, 3], ['egil', .12, .7, 0, 0, 3], ['gard', .24, 0, 0, 0, 3]], v: 2 },
        ucan2: { ad: 'TAKLALI UÇUŞ', k: [['egil', .2, -.1], ['egil', .36, .62, 190, 1], ['ucan', .1, .94, 90, 1], ['ucan', .16, .96, 50, 1], ['egil', .12, .72, 0, 1], ['gard', .24, 0, 0, 1]], v: 2 },
        ucan3: { ad: 'KASIRGA UÇUŞU', k: [['egil', .2, -.15], ['ucan', .34, .62, 160, 0, 2], ['ucan', .1, .94, 84, 0, 2], ['ucan', .16, .96, 50, 0, 2], ['egil', .12, .72, 0, 0, 2], ['gard', .24, 0, 0, 0, 2]], v: 2 }
    });
    const ES = { itis: ['itis', 'itis2'], yumruk: ['yumruk', 'yumruk2', 'yumruk3'], tekme: ['tekme', 'tekme2', 'tekme3'], donen: ['donen', 'donen2', 'donen3'], ucan: ['ucan', 'ucan2', 'ucan3'] };
    const SEKIL = { itis: 'avuc', itis2: 'avuc', yumruk: 'yildiz', yumruk2: 'yukari', yumruk3: 'capraz', tekme: 'hilal', tekme2: 'yer', tekme3: 'yukari', donen: 'girdap', donen2: 'girdap', donen3: 'yer', ucan: 'kuyruk', ucan2: 'kuyruk', ucan3: 'girdap', kombo: 'capraz', birlik: 'dev', ejder: 'dev' };
    const _esSon = {};
    const esSec = (h) => { const l = ES[h]; if (!l) return h; const u = l.filter((x) => x !== _esSon[h]); return (_esSon[h] = u[Math.floor(Math.random() * u.length)]); };
    // v629: X = her gölgenin kendi gücü (hepsi 12; yalnız görünüş farklı). kol: elle vurur · ef: etki · r: renkler
    const oz = (ad, ef, r, v, k, kol) => ({ ad, ef, r, v, k: k.concat([['gard', .26, 0, 0, k[k.length - 1][4] || 0, k[k.length - 1][5] || 0]]), kol });
    const OZEL = {
        tilki: oz('ALEV KUYRUK!', 'alev', ['#ff7a1f', '#ffd45a'], 2, [['egil', .45, 0], ['dizK', .34, .85, 70, 0, 2], ['tekme', .08, .96, 60, 0, 2], ['tekme', .3, .96, 20, 0, 2]]),
        panda: oz('YUVARLANAN PANDA!', 'yaprak', ['#7ee06a', '#d8ffc0'], 2, [['egil', .4, -.15], ['egil', .5, .85, 20, 3], ['itis', .09, 1, 10, 3], ['itis', .3, 1, 0, 3]], 1),
        tavsan: oz('AY SIÇRAYIŞI!', 'yildiz', ['#fff6c8', '#bfe6ff'], 3, [['egil', .4, 0], ['sev1', .34, .4, 190], ['ucan', .2, .8, 150], ['ucan', .1, .96, 60], ['ucan', .18, .96, 40]]),
        kurt: oz('KURT ULUMASI!', 'halka', ['#bcd8ff', '#ffffff'], 2, [['cek', .2, -.1], ['aparkat', .5, -.1], ['yumruk', .1, 1], ['yumruk', .32, 1]], 1),
        ayi: oz('DEV PENÇE!', 'tas', ['#d59a5a', '#7a5230'], 2, [['sev1', .5, .1, 10], ['cek', .16, .7], ['arkaY', .09, 1], ['arkaY', .34, 1]], 1),
        kedi: oz('ŞİMŞEK PATİ!', 'simsek', ['#ffe95a', '#ffffff'], 6, [['egil', .3, 0], ['yumruk', .07, .9], ['cek', .06, .92], ['yumruk', .07, .94], ['cek', .06, .95], ['yumruk', .07, .97], ['arkaY', .08, 1], ['arkaY', .3, 1]], 1),
        maymun: oz('BULUT TAKLASI!', 'bulut', ['#ffffff', '#cfe3ff'], 2, [['egil', .4, 0], ['egil', .5, .7, 210, 2], ['ucan', .12, .95, 70, 2], ['ucan', .22, .95, 40, 2]]),
        aslan: oz('ASLAN KÜKREMESİ!', 'halka', ['#ffc14a', '#fff0c0'], 2, [['cek', .25, 0], ['itis', .55, .3], ['itis', .1, 1], ['itis', .32, 1]], 1),
        geyik: oz('BAHAR RÜZGÂRI!', 'yaprak', ['#ffa8cc', '#fff0f6'], 2, [['egil', .4, 0], ['dizK', .3, .8, 90, 0, 1], ['tekme', .09, .96, 70, 0, 1], ['tekme', .3, .96, 24, 0, 1]]),
        fil: oz('DEPREM ADIMI!', 'tas', ['#b9c6de', '#6d7890'], 2, [['egil', .4, 0], ['sev1', .34, .7, 170], ['itis', .12, .95, 0], ['itis', .36, .95, 0]], 1),
        baykus: oz('GECE KANADI!', 'yildiz', ['#c9b8ff', '#ffe9a8'], 2, [['egil', .35, 0], ['sev2', .5, .5, 185], ['ucan', .14, .96, 60], ['ucan', .22, .96, 40]]),
        kopek: oz('SADIK HAMLE!', 'yildiz', ['#ffd45a', '#ffffff'], 2, [['egil', .4, -.1], ['cek', .2, .7], ['yumruk', .09, 1], ['yumruk', .34, 1]], 1),
        kaplumbaga: oz('KABUK DÖNÜŞÜ!', 'su', ['#5fe0b0', '#d0fff0'], 2, [['egil', .4, 0], ['egil', .5, .9, 16, 0, 4], ['itis', .09, 1, 0, 0, 4], ['itis', .3, 1, 0, 0, 4]], 1),
        kurbaga: oz('DEV ZIPLAYIŞ!', 'su', ['#7ef05a', '#e2ffd0'], 2, [['egil', .5, 0], ['sev1', .36, .6, 175], ['ucan', .12, .96, 60], ['ucan', .24, .96, 30]]),
        penguen: oz('BUZ KAYIŞI!', 'kar', ['#ffffff', '#a8e4ff'], 2, [['cek', .35, -.2], ['otur', .2, .3], ['tekme', .3, .96], ['tekme', .3, .96]]),
        timsah: oz('DALGA KUYRUĞU!', 'su', ['#4ac8ff', '#e0f8ff'], 2, [['egil', .4, 0], ['dizK', .32, .85, 30, 0, 1], ['tekme', .09, .95, 16, 0, 1], ['tekme', .3, .95, 0, 0, 1]]),
        ninja: oz('GÖLGE ADIMI!', 'simsek', ['#b48cff', '#ffffff'], 2, [['egil', .45, 0], ['cek', .07, .8], ['aparkat', .1, .97, 60], ['aparkat', .32, .97, 130, 0, 1]], 1)
    };
    Object.keys(OZEL).forEach((k) => { HAR['oz_' + k] = OZEL[k]; }); ['itis', 'yumruk', 'ejder', 'kombo'].forEach((k) => { HAR[k].kol = 1; });
    const harSure = (h) => HAR[h].k.reduce((a, k) => a + k[1], 0);
    const HAYVAN = [['tilki', 'Tilki'], ['panda', 'Panda'], ['tavsan', 'Tavşan'], ['kurt', 'Kurt'], ['ayi', 'Ayı'], ['kedi', 'Kedi'], ['maymun', 'Maymun'], ['aslan', 'Aslan'], ['geyik', 'Geyik'], ['fil', 'Fil'], ['baykus', 'Baykuş'], ['kopek', 'Köpek'], ['kaplumbaga', 'Kaplumbağa'], ['kurbaga', 'Kurbağa'], ['penguen', 'Penguen'], ['timsah', 'Timsah'], ['ninja', 'Ninja']];
    // çocuğun 🎭 Karakter seçimi → gölgesi (karşılığı olmayanlar kendi gölgesinde kalır, yüzü yine üstte görünür)
    const KAR_TUR = {}; [['tilki', [18, 32, 74, 75]], ['ayi', [5]], ['kedi', [23, 85]], ['maymun', [79, 80]], ['baykus', [86]], ['kopek', [4]], ['kaplumbaga', [1, 24, 81]], ['kurbaga', [2]], ['penguen', [9, 53, 54, 77, 84]], ['timsah', [25, 26, 62, 63, 64, 66, 67]], ['ninja', [10, 11, 12, 27, 28, 29, 30, 31, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47, 48, 49, 50, 51, 52, 56, 59, 60, 68, 69, 70, 71, 72, 73]]].forEach((x) => x[1].forEach((n) => { KAR_TUR[n] = x[0]; }));
    const karNo = (k) => { try { const s = bul(k); return s && kmOyunKarakterElleMi(s) ? kmOyunHayvanKarakterAta(s) : 0; } catch (e) { return 0; } };
    // elle değiştirilen gölge "tur@karakterNo" saklanır: sonra yeni karakter seçilirse karakter öne geçer
    function secili(k, sec) { const v = String(sec[k] || '').split('@'), n = karNo(k); if (v[0] && (v[1] === undefined ? !n : +v[1] === n) && HAYVAN.some((h) => h[0] === v[0])) return v[0]; return KAR_TUR[n] || ''; }
    const RENK = [['#ff5a3c', '#ffb02e', '#ff6fae', '#e08bff'], ['#2fa8ff', '#35d6a0', '#8fe04a', '#8ea0ff']];
    const golgeler = () => { const h = kmKalici.hepsi('golge'), r = Object.assign({}, oku(A_HAYVAN)); Object.keys(h).forEach((k) => { r[k] = h[k].v; }); return r; };
    function hayvanlar(m) { // aynı karşılaşmada aynı hayvan iki kez olmasın (elle seçilen korunur)
        const sec = golgeler(), l = uyeler(m), r = {}, al = {}; l.forEach((k) => { if (k === BOT) r[k] = 'baykus'; else if (k === DEV) r[k] = 'dev'; else { const v = secili(k, sec); if (v) { r[k] = v; al[v] = 1; } } });
        l.forEach((k) => { if (r[k]) return; const n = Math.max(0, liste().findIndex((s) => kimlik(s) === k)); for (let i = 0; i < 10; i++) { const h = HAYVAN[(n + i) % 10][0]; if (!al[h]) { al[h] = 1; r[k] = h; return; } } r[k] = HAYVAN[n % 10][0]; }); return r;
    }

    /* ================================================================ mekânlar (bir kez çizilir, saklanır) */
    const MEKAN = [
        { ad: 'Ay Işığı', gok: ['#050b26', '#10306b', '#2b6ea8', '#9fd6e8'], gunes: ['#ffffff', '#cfeaff'], gy: 235, gr: 120, dag: ['#275a8a', '#163a66', '#0b2145'], yer: ['#081a33', '#030a18'], rim: '#8fe0ff', parca: '#ffe27a', tip: 'bocek', yildiz: 1 },
        { ad: 'Gün Batımı', gok: ['#2a1036', '#a22f3c', '#ff8a3a', '#ffd27a'], gunes: ['#fff3c4', '#ffb84d'], gy: 320, gr: 145, dag: ['#8d3340', '#5b2036', '#33142a'], yer: ['#1c0b1a', '#0c0510'], rim: '#ffc27a', parca: '#ffc2b0', tip: 'yaprak' },
        { ad: 'Karlı Tapınak', gok: ['#04161f', '#0d4a52', '#2f9a8c', '#c8f5e4'], gunes: ['#f4fffb', '#a9f2dc'], gy: 220, gr: 100, dag: ['#4f9a9a', '#286a72', '#123f4a'], yer: ['#0c2b33', '#04141a'], rim: '#b8fff0', parca: '#ffffff', tip: 'kar', yildiz: 1 },
        { ad: 'Kiraz Bahçesi', gok: ['#1b0f3d', '#5a2f8a', '#d46aa8', '#ffd0dc'], gunes: ['#fff4f8', '#ffc4d8'], gy: 270, gr: 130, dag: ['#8a4a92', '#54307a', '#2c1a50'], yer: ['#1d1238', '#0b0619'], rim: '#ffc0e0', parca: '#ffb3d1', tip: 'yaprak', yildiz: 1 }
    ];
    const KISI_R = '#050912';
    const kat = (w, h, f) => { const k = document.createElement('canvas'); k.width = w; k.height = h; f(k.getContext('2d'), w, h); return k; };
    const _arka = {};
    function arkaOf(n) {
        if (_arka[n]) return _arka[n]; const S = MEKAN[n]; let tohum = 7 + n * 31; const rs = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; };
        return (_arka[n] = kat(1600, H, (g, w) => {
            let d = g.createLinearGradient(0, 0, 0, ZEMIN); S.gok.forEach((r, i) => d.addColorStop(i / 3, r)); g.fillStyle = d; g.fillRect(0, 0, w, H);
            if (S.yildiz) for (let i = 0; i < 150; i++) { g.fillStyle = 'rgba(255,255,255,' + (.2 + rs() * .7) + ')'; g.fillRect(rs() * w, rs() * 300, 1 + rs() * 2, 1 + rs() * 2); }
            const gx = w / 2, r0 = g.createRadialGradient(gx, S.gy, S.gr * .6, gx, S.gy, S.gr * 3.6); r0.addColorStop(0, S.gunes[1] + 'cc'); r0.addColorStop(1, S.gunes[1] + '00'); g.fillStyle = r0; g.fillRect(0, 0, w, H);
            const r1 = g.createLinearGradient(0, S.gy - S.gr, 0, S.gy + S.gr); r1.addColorStop(0, S.gunes[0]); r1.addColorStop(1, S.gunes[1]); g.fillStyle = r1; g.beginPath(); g.arc(gx, S.gy, S.gr, 0, TAU); g.fill();
            if (S.yildiz) { g.fillStyle = S.dag[0] + '33'; [[-40, -30, 22], [30, 20, 30], [-20, 50, 14], [50, -50, 12]].forEach((k) => { g.beginPath(); g.arc(gx + k[0], S.gy + k[1], k[2], 0, TAU); g.fill(); }); }
            S.dag.forEach((r, k) => {
                g.fillStyle = r; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= w; x += 20) g.lineTo(x, 430 + k * 42 - Math.abs(Math.sin(x * .004 * (k + 1) + k * 2 + n)) * (120 - k * 30) - Math.sin(x * .021 + k) * 9); g.lineTo(w, H); g.fill();
                const m = g.createLinearGradient(0, 400 + k * 45, 0, ZEMIN); m.addColorStop(0, S.gok[3] + '00'); m.addColorStop(1, S.gok[3] + '3a'); g.fillStyle = m; g.fillRect(0, 400 + k * 45, w, 200);
            });
            const pagoda = (x, y, s, r) => {
                g.fillStyle = r; for (let i = 0; i < 4; i++) { const b = (4 - i) * 26 * s, yy = y - i * 54 * s; g.fillRect(x - b * .62, yy - 38 * s, b * 1.24, 40 * s); g.beginPath(); g.moveTo(x - b * 1.35, yy - 30 * s); g.quadraticCurveTo(x - b * .7, yy - 40 * s, x - b * .45, yy - 58 * s); g.lineTo(x + b * .45, yy - 58 * s); g.quadraticCurveTo(x + b * .7, yy - 40 * s, x + b * 1.35, yy - 30 * s); g.lineTo(x + b * 1.1, yy - 26 * s); g.lineTo(x - b * 1.1, yy - 26 * s); g.fill(); }
                g.fillRect(x - 2 * s, y - 270 * s, 4 * s, 60 * s); if (S.tip === 'kar') { g.fillStyle = '#eafffa'; for (let i = 0; i < 4; i++) { const b = (4 - i) * 26 * s, yy = y - i * 54 * s; g.beginPath(); g.moveTo(x - b * 1.2, yy - 34 * s); g.quadraticCurveTo(x - b * .6, yy - 46 * s, x - b * .42, yy - 60 * s); g.lineTo(x + b * .42, yy - 60 * s); g.quadraticCurveTo(x + b * .6, yy - 46 * s, x + b * 1.2, yy - 34 * s); g.quadraticCurveTo(x, yy - 44 * s, x - b * 1.2, yy - 34 * s); g.fill(); } }
                g.fillStyle = '#ffe08a'; for (let i = 0; i < 3; i++) for (let k = -1; k < 2; k++) g.fillRect(x + k * 20 * s - 4 * s, y - i * 54 * s - 20 * s, 8 * s, 12 * s);
            };
            pagoda(n % 2 ? w - 330 : 330, 545, 1, S.dag[2]); pagoda(n % 2 ? 300 : w - 290, 550, .72, S.dag[2]);
            const tx = w / 2; g.fillStyle = KISI_R; g.globalAlpha = .55; [-190, 190].forEach((o) => g.fillRect(tx + o - 10, 300, 20, 262)); g.fillRect(tx - 230, 335, 460, 16); g.beginPath(); g.moveTo(tx - 275, 276); g.quadraticCurveTo(tx, 304, tx + 275, 276); g.lineTo(tx + 262, 306); g.quadraticCurveTo(tx, 326, tx - 262, 306); g.fill(); g.globalAlpha = 1;
            if (n === 3) [[90, 1], [w - 90, -1]].forEach((q) => { g.strokeStyle = S.yer[1]; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(q[0], 560); g.quadraticCurveTo(q[0] - 20 * q[1], 420, q[0] + 60 * q[1], 300); g.stroke(); for (let i = 0; i < 70; i++) { g.fillStyle = ['#ff9cc4', '#ffc4dc', '#e678ac'][i % 3]; g.globalAlpha = .85; g.beginPath(); g.arc(q[0] + 60 * q[1] + (rs() - .5) * 300, 270 + (rs() - .5) * 150, 10 + rs() * 22, 0, TAU); g.fill(); } g.globalAlpha = 1; });
            d = g.createLinearGradient(0, ZEMIN - 14, 0, H); d.addColorStop(0, S.yer[0]); d.addColorStop(1, S.yer[1]); g.fillStyle = d; g.fillRect(0, ZEMIN - 14, w, H);
            g.save(); g.beginPath(); g.rect(0, ZEMIN - 14, w, 200); g.clip(); g.translate(w / 2, ZEMIN); g.scale(1, .28); const r = g.createRadialGradient(0, 0, 10, 0, 0, 560); r.addColorStop(0, S.rim + '66'); r.addColorStop(1, S.rim + '00'); g.fillStyle = r; g.fillRect(-w / 2, -600, w, 1200); g.restore();
            g.fillStyle = S.tip === 'kar' ? '#bfeee4' : S.yer[1]; for (let x = 0; x < w; x += 7) { const u = (S.tip === 'kar' ? 3 : 5) + rs() * (S.tip === 'kar' ? 5 : 13); g.beginPath(); g.moveTo(x - 1, ZEMIN - 11); g.lineTo(x + rs() * 8 - 4, ZEMIN - 11 - u); g.lineTo(x + 5, ZEMIN - 11); g.fill(); }
        }));
    }
    const isilti = (r) => kat(128, 128, (g) => { const d = g.createRadialGradient(64, 64, 0, 64, 64, 64); d.addColorStop(0, '#fff'); d.addColorStop(.25, r); d.addColorStop(1, r + '00'); g.fillStyle = d; g.fillRect(0, 0, 128, 128); });
    let ISIK = null;

    /* ================================================================ gölge hayvan */
    class Kisi {
        constructor(key, t, tur, renk) { this.key = key; this.t = t; this.yon = t ? -1 : 1; this.tur = tur; this.renk = renk; this.kus = '#f4f6fa'; this.usta = key === BOT; this.dev = key === DEV; if (this.dev) { this.renk = '#c65bff'; this.boy = 1.6; } this.fin = 0; this.ad = adOf(key); this.sira = 0; this.ev = 0; this.x = null; this.dip = 0; this.boy = 1; this.poz = P.gard.slice(); this.pozAd = 'gard'; this.hava = 0; this.don = 0; this.takla = 0; this.faz = R() * 9; this.har = null; this.tp = null; this.dx = 0; this.parla = 0; this.kusak = [0, 1].map(() => null); }
        yer(sira) { this.sira = sira; this.ev = W / 2 - this.yon * [170, 310, 415, 515][sira]; this.dip = sira ? -6 * sira : 0; if (this.dev) this.ev = W / 2 + 225; else if (this.fin && sira) { const c = Math.floor((sira - 1) / 2), r = (sira - 1) % 2, m = Math.ceil((this.fin - 1) / 2); this.ev = W / 2 - 290 - c * Math.min(84, 330 / Math.max(1, m - 1)) - r * 34; this.dip = -10 - r * 20; } if (this.x == null) this.x = this.ev; }
        oyna(h, hedef, vur, gec) { this.tp = null; this.har = { h: HAR[h], ad: h, i: 0, t: -(gec || 0), mes: Math.abs(hedef.ev - this.ev) - (HAR[h].kol ? 92 : 118) - (this.dev || hedef.dev ? 46 : 0) + (this.sira && h === 'birlik' ? -34 * this.sira : 0), vur, bas: this.poz.slice(), bx: 0, bh: 0, bt: 0, bd: 0 }; }
        dur() { this.har = this.tp = null; this.dx = this.hava = this.don = this.takla = 0; }
        adim(dt) {
            this.faz += dt; let hed = P[this.pozAd], hiz = 9;
            if (this.har) {
                const h = this.har, k = h.h.k[h.i]; h.t += dt; if (h.t < 0) return; const u = Math.min(1, h.t / k[1]), e = h.i === h.h.v ? u * u : u * u * (3 - 2 * u); for (let j = 0; j < 10; j++) this.poz[j] = L(h.bas[j], P[k[0]][j], e);
                const X = k[2] * h.mes; this.dx = L(h.bx, X, e) * this.yon; this.hava = L(h.bh, k[3] || 0, k[3] > h.bh ? 1 - (1 - u) * (1 - u) : u * u); this.takla = L(h.bt, k[4] || 0, e); this.don = L(h.bd, k[5] || 0, e);
                if (u >= 1) { const v = h.i === h.h.v; h.bas = this.poz.slice(); h.bx = X; h.bh = k[3] || 0; h.bt = k[4] || 0; h.bd = k[5] || 0; h.t = 0; if (++h.i >= h.h.k.length) this.dur(); if (v && h.vur) h.vur(); }
            } else {
                if (this.tp) { const q = this.tp; q.t += dt; hed = P[q.p]; hiz = q.t < .12 ? 34 : 14; const qu = Math.min(1, q.t / q.s); this.dx = -this.yon * q.itme * Math.sin(qu * Math.PI); if (q.don) this.don = -q.don * (1 - (1 - qu) * (1 - qu)); if (q.zip) this.hava = Math.sin(qu * Math.PI) * q.zip; if (q.t > q.s) { this.tp = null; this.dx = this.don = 0; } }
                else if (this.pozAd === 'sev1') { hed = Math.sin(this.faz * 9) > 0 ? P.sev1 : P.sev2; this.hava = Math.abs(Math.sin(this.faz * 4.5)) * 34; hiz = 14; } else this.hava *= Math.max(0, 1 - dt * 10);
                for (let j = 0; j < 10; j++) this.poz[j] += (hed[j] - this.poz[j]) * Math.min(1, dt * hiz);
            }
            this.x += (this.ev + this.dx - this.x) * (this.har || this.tp ? 1 : Math.min(1, dt * 12)); this.boy += ((this.dev ? 1.6 : this.usta ? 1.16 : this.sira ? (this.fin ? .72 : .94) : 1) - this.boy) * Math.min(1, dt * 6); this.parla = Math.max(0, this.parla - dt * 22);
        }
        iskelet() {
            const p = this.poz, b = this.boy, n = Math.sin(this.faz * 3.2) * .035, yol = (a, l) => [Math.sin(a) * l * b, Math.cos(a) * l * b], eg = p[0] + n * .6, gog = [Math.sin(eg) * 88 * b, -Math.cos(eg) * 88 * b], om = [gog[0] * .9, gog[1] * .9];
            const kol = (a, d, o) => { const u = yol(a + eg * .3 + n, 42), s = yol(a + d + eg * .3, 42), q = [om[0] + o, om[1] + 4]; return [q, [q[0] + u[0], q[1] + u[1]], [q[0] + u[0] + s[0], q[1] + u[1] + s[1]]]; };
            const bac = (a, d, o) => { const u = yol(a + n * .5, 56), s = yol(a - d, 56), q = [o, 0]; return [q, [q[0] + u[0], u[1]], [q[0] + u[0] + s[0], u[1] + s[1]], a - d]; };
            const k1 = kol(p[2], p[3], 3), k2 = kol(p[4], p[5], -3), b1 = bac(p[6], p[7], 5), b2 = bac(p[8], p[9], -5), alt = Math.max(b1[2][1], b2[2][1], 14 * b);
            return { gog, k1, k2, b1, b2, bas: [gog[0] + Math.sin(eg + p[1]) * 30 * b, gog[1] - Math.cos(eg + p[1]) * 30 * b], ba: eg * .4 + p[1], y: ZEMIN + 18 + this.dip - alt - this.hava - 7 * b, eg };
        }
        ciz(g, rim, isik) {
            const s = this.sk = this.iskelet(), b = this.boy; let sx = Math.cos(this.don * TAU); if (Math.abs(sx) < .18) sx = .18 * (sx < 0 ? -1 : 1); this.sx = sx * this.yon;
            g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(this.x, ZEMIN + 20 + this.dip, 58 * Math.max(.3, 1 - this.hava / 420), 8, 0, 0, TAU); g.fill();
            if (isik) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = .2; g.drawImage(this.t ? ISIK.mavi : ISIK.kirmizi, this.x - 150, s.y - 210, 300, 330); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
            g.save(); g.translate(this.x, s.y); g.scale(this.sx, 1); if (this.takla) g.rotate(this.takla * TAU);
            g.save(); g.translate((this.sx > 0 ? 1 : -1) * 2.6 * (this.x < W / 2 ? 1 : -1), -2.4); this.govde(g, s, b, rim); g.restore(); this.govde(g, s, b, this.parla > 0 ? '#fff' : this.dev ? '#1a0b2b' : KISI_R);
            this.ayrinti(g, s, b); g.restore(); this.kusakCiz(g, s);
        }
        govde(g, s, b, f) {
            g.fillStyle = f; g.strokeStyle = f;
            const kol = (k) => { if (this.usta) this.tuy(g, k, b); this.uzuv(g, k[0], k[1], 21 * b, 16 * b); this.uzuv(g, k[1], k[2], 16 * b, 11 * b); g.beginPath(); g.arc(k[2][0], k[2][1], 10 * b, 0, TAU); g.fill(); };
            const bac = (k) => { this.uzuv(g, k[0], k[1], 29 * b, 21 * b); this.uzuv(g, k[1], k[2], 22 * b, 13 * b); g.save(); g.translate(k[2][0], k[2][1]); g.rotate(-k[3]); g.beginPath(); g.ellipse(8 * b, 3 * b, 16 * b, 8 * b, 0, 0, TAU); g.fill(); g.restore(); };
            if (this.usta || this.dev) this.pelerin(g, s, b); if (this.dev) this.diken(g, s, b); this.kuyruk(g, b); if (this.tur === 'kaplumbaga') { g.save(); g.rotate(s.eg); g.beginPath(); g.ellipse(-20 * b, -40 * b, 27 * b, 44 * b, 0, 0, TAU); g.fill(); g.restore(); } kol(s.k2); bac(s.b2); bac(s.b1);
            g.save(); g.rotate(s.eg); const h = -84 * b; g.beginPath(); g.moveTo(-16 * b, 12 * b); g.quadraticCurveTo(-15 * b, -38 * b, -24 * b, h + 5); g.quadraticCurveTo(0, h - 8, 24 * b, h + 5); g.quadraticCurveTo(18 * b, -38 * b, 16 * b, 12 * b); g.quadraticCurveTo(21 * b, 24 * b, 18 * b, 30 * b); g.lineTo(-20 * b, 28 * b); g.fill(); g.restore();
            this.basCiz(g, s, b); kol(s.k1);
        }
        // v630 Usta Baykuş: savrulan pelerin, tüylü kollar, hasır şapka, ak kaş ve sakal
        pelerin(g, s, b) { const w = Math.sin(this.faz * 2.2) * 10, w2 = Math.sin(this.faz * 2.2 + 1) * 8; g.save(); g.rotate(s.eg * .5); g.beginPath(); g.moveTo(16 * b, -86 * b); g.quadraticCurveTo(-34 * b, -84 * b, -46 * b, -20 * b); g.quadraticCurveTo(-60 * b, 26 * b, -84 * b + w, 66 * b + w2); for (let i = 0; i < 4; i++) g.lineTo((-68 + i * 18) * b + w * (1 - i / 4), (i % 2 ? 74 : 58) * b + w2 * .6); g.quadraticCurveTo(-8 * b, 30 * b, 4 * b, -20 * b); g.fill(); g.restore(); }
        tuy(g, k, b) { const a = Math.atan2(k[2][1] - k[0][1], k[2][0] - k[0][0]); for (let i = 0; i < 5; i++) { const t = .12 + i * .2, q = t < .5 ? [L(k[0][0], k[1][0], t * 2), L(k[0][1], k[1][1], t * 2)] : [L(k[1][0], k[2][0], t * 2 - 1), L(k[1][1], k[2][1], t * 2 - 1)]; g.save(); g.translate(q[0], q[1]); g.rotate(a + .5); g.beginPath(); g.ellipse(-6 * b, 15 * b, 6.5 * b, (19 - i * 1.6) * b, .3, 0, TAU); g.fill(); g.restore(); } }
        // v631 Gölge Dev: omuz dikenleri, boynuz, çatlaklardan sızan ışık
        diken(g, s, b) { g.save(); g.rotate(s.eg); [[-34, -84, -.9, 34], [-24, -98, -.45, 30], [30, -86, .7, 26]].forEach((q) => { g.save(); g.translate(q[0] * b, q[1] * b); g.rotate(q[2]); g.beginPath(); g.moveTo(-9 * b, 8 * b); g.quadraticCurveTo(-4 * b, -12 * b, 0, -q[3] * b); g.quadraticCurveTo(5 * b, -12 * b, 9 * b, 8 * b); g.fill(); g.restore(); }); g.beginPath(); g.ellipse(-2 * b, -72 * b, 38 * b, 22 * b, 0, 0, TAU); g.fill(); g.restore(); }
        uzuv(g, a, k, r1, r2) { const n = Math.atan2(k[1] - a[1], k[0] - a[0]) + Math.PI / 2; g.beginPath(); g.arc(a[0], a[1], r1 / 2, n, n + Math.PI); g.arc(k[0], k[1], r2 / 2, n + Math.PI, n + TAU); g.fill(); }
        kuyruk(g, b) {
            const w = Math.sin(this.faz * 3) * 8, k = this.tur; g.lineCap = 'round'; if (k === 'baykus' || k === 'kurbaga' || k === 'ninja') return; if (k === 'timsah' || k === 'dev') { g.beginPath(); g.moveTo(-4, -16 * b); g.quadraticCurveTo(-50 * b, 6, -104 * b, 20 + w); g.quadraticCurveTo(-46 * b, 40, 2, 18 * b); g.fill(); return; }
            if (k === 'ayi' || k === 'panda' || k === 'tavsan' || k === 'geyik' || k === 'kaplumbaga' || k === 'penguen') { g.beginPath(); g.arc(-20 * b, 4, 9 * b, 0, TAU); g.fill(); return; }
            if (k === 'tilki' || k === 'kurt') { g.beginPath(); g.moveTo(-8, 4); g.quadraticCurveTo(-58 * b, 34, -88 * b, -22 + w); g.quadraticCurveTo(-54 * b, -8 + w, -10, -10); g.fill(); return; }
            g.lineWidth = (k === 'fil' ? 5 : 8) * b; g.beginPath(); g.moveTo(-10, 2); if (k === 'fil') g.quadraticCurveTo(-40 * b, 6, -44 * b, 34 + w); else g.bezierCurveTo(-60 * b, 30, -50 * b, -40 + w, -84 * b, -34 + w); g.stroke(); if (k === 'aslan') { g.beginPath(); g.arc(-86 * b, -36 + w, 10 * b, 0, TAU); g.fill(); }
        }
        basCiz(g, s, b) {
            const k = this.tur, r = 30 * b; this.uzuv(g, s.gog, s.bas, 20 * b, 20 * b); g.save(); g.translate(s.bas[0], s.bas[1]); g.rotate(s.ba);
            const kul = (px, w, h, a, yv) => { g.save(); g.translate(px * r, -r * .62); g.rotate(a); g.beginPath(); if (yv) g.ellipse(0, -h * r * .5, w * r * .5, h * r * .5, 0, 0, TAU); else { g.moveTo(-w * r * .5, 4); g.lineTo(0, -h * r); g.lineTo(w * r * .5, 4); } g.fill(); g.restore(); };
            if (k === 'tavsan') { kul(-.45, .42, 1.7, -.25 - Math.sin(this.faz * 3) * .06, 1); kul(.25, .42, 1.7, .12, 1); } else if (k === 'ayi' || k === 'panda') { kul(-.68, .66, .66, -.3, 1); kul(.6, .66, .66, .3, 1); } else if (k === 'maymun') { g.beginPath(); g.arc(-r * 1.02, -r * .05, r * .42, 0, TAU); g.fill(); } else if (k === 'baykus') { kul(-.6, .5, .7, -.5); kul(.6, .5, .7, .5); }
            else if (k === 'aslan') { g.beginPath(); for (let i = 0; i <= 22; i++) { const a = i / 22 * TAU, q = r * (i % 2 ? 1.62 : 1.36); g.lineTo(-r * .18 + Math.cos(a) * q, Math.sin(a) * q); } g.fill(); }
            else if (k === 'geyik') { g.lineWidth = 5 * b; g.lineCap = 'round'; [[-.4, -1], [.25, 1]].forEach((q) => { g.beginPath(); g.moveTo(q[0] * r, -r * .8); g.quadraticCurveTo((q[0] + q[1] * .5) * r, -r * 1.3, (q[0] + q[1] * .35) * r, -r * 2); g.moveTo((q[0] + q[1] * .4) * r, -r * 1.35); g.lineTo((q[0] + q[1] * .95) * r, -r * 1.75); g.stroke(); }); kul(-.95, .4, .7, -1.3, 1); }
            else if (k === 'fil') { g.beginPath(); g.ellipse(-r * .75, r * .1, r * .72, r * .9, .15 + Math.sin(this.faz * 2.4) * .08, 0, TAU); g.fill(); g.lineWidth = 12 * b; g.lineCap = 'round'; g.beginPath(); g.moveTo(r * .8, r * .2); g.quadraticCurveTo(r * 1.6, r * .4, r * 1.45, r * 1.15 + Math.sin(this.faz * 2) * 3); g.stroke(); }
            else if (k === 'kopek') { kul(-.75, .55, 1.15, -2.5, 1); kul(.1, .45, .9, 2.9, 1); } else if (k === 'kurbaga') { kul(-.35, .62, .62, -.1, 1); kul(.5, .62, .62, .1, 1); } else if (k === 'timsah') { for (let i = 0; i < 3; i++) kul(-.75 + i * .45, .4, .55, -.35 + i * .2); } else if (k === 'ninja') { const w = Math.sin(this.faz * 4) * 5; g.beginPath(); g.moveTo(-r * .8, -r * .4); g.lineTo(-r * 1.75, -r * .75 + w); g.lineTo(-r * 1.5, -r * .2 + w); g.lineTo(-r * 1.8, r * .1 - w); g.fill(); } else if (k === 'dev') { [[-.5, -1], [.42, 1]].forEach((q) => { g.beginPath(); g.moveTo((q[0] - .26) * r, -r * .6); g.bezierCurveTo((q[0] + q[1] * .7 - .2) * r, -r * 1.1, (q[0] + q[1] * .95) * r, -r * 1.5, (q[0] + q[1] * .5) * r, -r * 2.15); g.bezierCurveTo((q[0] + q[1] * 1.3) * r, -r * 1.7, (q[0] + q[1] * 1.05) * r, -r * .95, (q[0] + .3) * r, -r * .55); g.fill(); }); g.beginPath(); for (let i = 0; i < 6; i++) { const a = 2.1 + i * .36; g.lineTo(Math.cos(a) * r * .9, Math.sin(a) * r * .9); g.lineTo(Math.cos(a + .18) * r * (1.6 + .12 * Math.sin(this.faz * 4 + i)), Math.sin(a + .18) * r * 1.5); } g.fill(); }
            else if (k === 'kaplumbaga' || k === 'penguen') { }
            else { kul(-.55, .75, 1, -.28); kul(.45, .75, 1, .2); }
            g.beginPath(); g.ellipse(0, 0, r * 1.06, r * .95, 0, 0, TAU); g.fill(); g.beginPath(); if (k === 'timsah') g.ellipse(r * 1.05, r * .3, r * .95, r * .32, .05, 0, TAU); else if (k === 'ninja') g.ellipse(r * .4, r * .3, r * .6, r * .5, 0, 0, TAU); else if (k === 'baykus' || k === 'penguen') { g.moveTo(r * .8, -2); g.lineTo(r * 1.35, r * .3); g.lineTo(r * .7, r * .45); } else if (k !== 'fil') g.ellipse(r * .78, r * .26, r * (k === 'tilki' || k === 'kurt' || k === 'geyik' || k === 'kopek' ? .62 : .4), r * .36, .1, 0, TAU); g.fill(); g.restore();
        }
        ayrinti(g, s, b) {
            const k = this.tur, r = 30 * b, yuv = (x, y, a, c, al, d) => { g.globalAlpha = al; g.fillStyle = d; g.beginPath(); g.ellipse(x * r, y * r, a * r, c * r, 0, 0, TAU); g.fill(); g.globalAlpha = 1; };
            g.save(); g.rotate(s.eg); if (k === 'kaplumbaga') { g.fillStyle = '#3f9a6a'; g.globalAlpha = .8; [[-34, -58, 9], [-36, -34, 10], [-30, -12, 8]].forEach((q) => { g.beginPath(); g.arc(q[0] * b, q[1] * b, q[2] * b, 0, TAU); g.fill(); }); g.globalAlpha = 1; } if (k === 'penguen') { g.fillStyle = '#e4eef6'; g.globalAlpha = .85; g.beginPath(); g.ellipse(9 * b, -34 * b, 11 * b, 32 * b, 0, 0, TAU); g.fill(); g.globalAlpha = 1; } g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-19 * b, -1 * b, 38 * b, 13 * b); g.fillStyle = this.kus; g.fillRect(-19 * b, .6 * b, 38 * b, 10 * b); if (this.parla <= 0) { g.globalAlpha = .28; g.strokeStyle = this.renk; g.lineWidth = 3; g.beginPath(); g.moveTo(-16 * b, -80 * b); g.lineTo(7 * b, -6 * b); g.moveTo(18 * b, -80 * b); g.lineTo(-3 * b, -30 * b); g.stroke(); g.globalAlpha = 1; } g.restore();
            g.save(); g.translate(s.bas[0], s.bas[1]); g.rotate(s.ba);
            // hayvanı uzaktan da ayırt ettiren küçük renkler
            if (k === 'panda') { yuv(.12, .1, .8, .68, .9, '#dfe9f2'); yuv(.42, .04, .3, .34, 1, '#0b1020'); yuv(1.02, .16, .13, .11, 1, '#0b1020'); } else if (k === 'tilki') { yuv(.62, .4, .5, .22, .85, '#ff9a55'); } else if (k === 'kurt') yuv(.62, .4, .5, .22, .7, '#a9bdd6'); else if (k === 'maymun') yuv(.55, .2, .52, .5, .8, '#c99365'); else if (k === 'aslan') yuv(.45, .25, .55, .5, .7, '#e8a83c'); else if (k === 'ayi') yuv(.82, .28, .28, .24, .75, '#b9794a'); else if (k === 'geyik') yuv(.95, .3, .3, .24, .7, '#c98f62'); else if (k === 'fil') yuv(-.72, .12, .42, .56, .4, '#9db4d8'); else if (k === 'tavsan') { yuv(1.02, .16, .12, .1, 1, '#ff9ab8'); yuv(.15, .48, .2, .14, .6, '#ff9ab8'); } else if (k === 'kedi') { g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.6; g.beginPath(); [-.1, .08].forEach((q) => { g.moveTo(r * .75, r * (.32 + q)); g.lineTo(r * .1, r * (.4 + q * 3)); }); g.stroke(); yuv(1.05, .15, .1, .08, 1, '#ff9ab8'); }
            if (k === 'ninja') yuv(.5, .04, .56, .27, .95, '#f0bf92'); else if (k === 'penguen') { yuv(.5, .1, .5, .55, .9, '#e4eef6'); g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(r * .85, r * .02); g.lineTo(r * 1.35, r * .3); g.lineTo(r * .78, r * .42); g.fill(); } else if (k === 'timsah') { yuv(1.0, .42, .85, .13, .85, '#6fcf6a'); yuv(1.75, .14, .08, .06, 1, '#d8ffd0'); } else if (k === 'kurbaga') yuv(.6, .5, .55, .18, .85, '#8fe86a'); else if (k === 'kaplumbaga') yuv(.6, .42, .48, .22, .8, '#7fd89a'); else if (k === 'kopek') { yuv(.85, .36, .42, .24, .8, '#e0b07a'); yuv(1.32, .18, .13, .1, 1, '#2a1a14'); }
            g.fillStyle = this.renk; g.beginPath(); g.ellipse(0, -r * .47, r * 1.0, r * .2, .02, 0, TAU); g.fill();
            const kirp = (this.faz % 3.4) < .12 ? .12 : 1, dar = this.tp && this.tp.p === 'darbe', uy = this.pozAd === 'yorgun' || this.pozAd === 'selam', gz = k === 'baykus' ? .34 : .26;
            if (dar) { g.strokeStyle = k === 'panda' ? '#fff' : '#fff6b0'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(r * .3, -r * .15); g.lineTo(r * .62, r * .03); g.lineTo(r * .3, r * .2); g.stroke(); }
            else { g.fillStyle = '#fff6b0'; g.beginPath(); g.ellipse(r * .5, r * .02, r * gz, r * (gz - .02) * (uy ? .25 : kirp), 0, 0, TAU); g.fill(); if (!uy) { g.fillStyle = '#061022'; g.beginPath(); g.ellipse(r * .57, r * .03, r * .11, r * .11 * kirp, 0, 0, TAU); g.fill(); } }
            if (this.dev) {
                const p = .75 + .25 * Math.sin(this.faz * 5), goz = (x, y, u) => { g.save(); g.translate(x * r, y * r); g.rotate(.3 * u); g.fillStyle = uy ? '#8a6a3a' : '#ff5a2a'; g.beginPath(); g.ellipse(0, 0, r * .3, r * (uy ? .06 : .2) * kirp, 0, 0, TAU); g.fill(); g.fillStyle = '#ffe27a'; g.beginPath(); g.ellipse(r * .04, 0, r * .14, r * (uy ? .03 : .13) * kirp, 0, 0, TAU); g.fill(); g.restore(); };
                g.fillStyle = '#1a0b2b'; g.beginPath(); g.ellipse(r * .5, r * .02, r * .5, r * .32, 0, 0, TAU); g.fill(); goz(.72, -.04, -1); goz(.12, -.04, 1);
                g.fillStyle = '#ff7a3a'; g.globalAlpha = p; g.beginPath(); g.ellipse(r * .55, r * .5, r * .5, r * (uy ? .08 : .2), 0, 0, TAU); g.fill(); g.globalAlpha = 1; g.fillStyle = '#fff4dc'; [.2, .45, .7, .92].forEach((x, i) => { g.beginPath(); g.moveTo((x - .09) * r, r * .34); g.lineTo(x * r, r * (i % 3 ? .52 : .72)); g.lineTo((x + .09) * r, r * .34); g.fill(); });
                g.restore(); g.save(); g.rotate(s.eg); g.strokeStyle = '#ff8a3a'; g.globalAlpha = p; g.lineWidth = 3.2; g.lineCap = 'round'; g.beginPath(); [[-8, -76, 2, -60, -6, -48, 4, -34], [2, -60, 14, -54, 12, -44], [-6, -48, -16, -40]].forEach((q) => { g.moveTo(q[0] * b, q[1] * b); for (let i = 2; i < q.length; i += 2) g.lineTo(q[i] * b, q[i + 1] * b); }); g.stroke(); g.globalAlpha = 1;
            }
            if (this.usta) {
                yuv(.42, .1, .62, .66, .3, '#ffe9c0'); g.fillStyle = '#ffb02e'; g.beginPath(); g.ellipse(r * .5, r * .02, r * .4, r * .4, 0, 0, TAU); g.fill(); g.fillStyle = '#0a0d18'; g.beginPath(); g.ellipse(r * .57, r * .03, r * .2, r * .22 * kirp, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(r * .5, -r * .07, r * .08, 0, TAU); g.fill();
                g.fillStyle = '#ff9d2e'; g.beginPath(); g.moveTo(r * .86, -r * .02); g.quadraticCurveTo(r * 1.5, r * .06, r * 1.22, r * .56); g.lineTo(r * .8, r * .4); g.fill();
                const sl = Math.sin(this.faz * 2.6) * .08; g.fillStyle = '#eef3fa'; g.beginPath(); g.moveTo(r * .3, r * .62); g.quadraticCurveTo(r * (.62 + sl), r * 1.5, r * (.35 + sl * 3), r * 2.15); g.quadraticCurveTo(r * (1.05 + sl), r * 1.5, r * .98, r * .5); g.fill(); g.beginPath(); g.moveTo(r * .1, -r * .32); g.quadraticCurveTo(r * .55, -r * .78, r * 1.05, -r * .34); g.quadraticCurveTo(r * .6, -r * .42, r * .1, -r * .32); g.fill();
                g.fillStyle = '#c99a45'; g.beginPath(); g.moveTo(-r * 1.75, -r * .42); g.quadraticCurveTo(-r * .4, -r * 1.1, -r * .02, -r * 1.75); g.quadraticCurveTo(r * .5, -r * 1.05, r * 1.75, -r * .42); g.quadraticCurveTo(0, -r * .1, -r * 1.75, -r * .42); g.fill(); g.strokeStyle = '#7d5a20'; g.lineWidth = 1.6; g.beginPath(); for (let i = -3; i < 4; i++) { g.moveTo(-r * .02, -r * 1.7); g.lineTo(i * r * .48, -r * (.27 + Math.abs(i) * .04)); } g.stroke(); g.strokeStyle = this.renk; g.lineWidth = 5; g.beginPath(); g.moveTo(-r * .92, -r * .78); g.quadraticCurveTo(0, -r * .5, r * .9, -r * .78); g.stroke();
            }
            g.restore();
        }
        kusakCiz(g, s) { // alın bandı + bel kuşağı: rüzgârda savrulan şerit
            const ca = Math.cos(this.takla * TAU), sa = Math.sin(this.takla * TAU), d = (p) => { const x = p[0] * ca - p[1] * sa, y = p[0] * sa + p[1] * ca; return [this.x + x * this.sx, s.y + y]; }, ank = [d([s.bas[0] - 28, s.bas[1] - 11]), d([-15, 6])];
            for (let q = 0; q < 2; q++) {
                let z = this.kusak[q]; if (!z || Math.hypot(z[0].x - ank[q][0], z[0].y - ank[q][1]) > 260) z = this.kusak[q] = Array.from({ length: 7 }, (_, i) => { const x = ank[q][0] - this.yon * i * 9, y = ank[q][1] + i * 3; return { x, y, ox: x, oy: y }; });
                z[0].x = ank[q][0]; z[0].y = ank[q][1]; const u = q ? 8 : 11;
                for (let i = 1; i < 7; i++) { const n = z[i], vx = (n.x - n.ox) * .9, vy = (n.y - n.oy) * .9; n.ox = n.x; n.oy = n.y; n.x += vx - this.yon * .5 + Math.sin(this.faz * 5 + i) * .35; n.y += vy + .35; const p = z[i - 1], ux = n.x - p.x, uy = n.y - p.y, m = Math.hypot(ux, uy) || 1; n.x = p.x + ux / m * u; n.y = Math.min(p.y + uy / m * u, ZEMIN + 16); }
                g.fillStyle = q ? this.kus : this.renk; g.beginPath(); const kenar = (i, y) => { const p = z[Math.max(0, i - 1)], o = z[Math.min(6, i + 1)], t = Math.atan2(o.y - p.y, o.x - p.x) + Math.PI / 2, w = (q ? 3.6 : 4.4) * y; g.lineTo(z[i].x + Math.cos(t) * w, z[i].y + Math.sin(t) * w); }; for (let i = 0; i < 7; i++) kenar(i, 1); for (let i = 6; i >= 0; i--) kenar(i, -1); g.fill();
            }
        }
    }

    /* ================================================================ dünya: tuval, kamera, sıra oynatma */
    const HIZ = [[1, 'Normal'], [1.7, 'Hızlı'], [3, 'Turbo']];
    const hizOku = () => { try { const v = +localStorage.getItem(A_HIZ); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return 1; };
    function dunyaKur(kap) {
        ISIK = ISIK || { sari: isilti('#ffd45a'), mavi: isilti('#59c8ff'), kirmizi: isilti('#ff7a5a') };
        const cv = document.createElement('canvas'); cv.className = 'dj-tuval'; kap.insertBefore(cv, kap.firstChild); const c = cv.getContext('2d', { alpha: false });
        let fin = 0, atan = null, gorus = null, kisiler = [], mek = 0, parca = [], yazi = [], iz = [], kam = { x: W / 2, z: 1, y: 0, s: 0 }, yavas = 0, ejder = null, seq = null, son = performance.now(), raf = 0, kapali = false, cw = 0, ch = 0, bos = { sol: 0, sag: 0, alt: 0 }, solma = 0, kare_ms = 0;
        const yaprak = Array.from({ length: 40 }, () => ({ x: R() * W, y: R() * 560, h: .4 + R(), f: R() * 9, b: 2 + R() * 4 }));
        const on = (t) => kisiler.find((k) => k.t === t && k.sira === 0), bulK = (key) => kisiler.find((k) => k.key === key);
        function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; const o = Math.min(1, 1366 / Math.max(w, h)) * Math.min(1.5, window.devicePixelRatio || 1), nw = Math.round(w * o), nh = Math.round(h * o); if (nw !== cw || nh !== ch) { cw = cv.width = nw; ch = cv.height = nh; } }
        function kur(m, no, one) { // karşılaşmayı sahneye koy; one: öne geçecek kişi
            const imza = no + JSON.stringify(m.t) + JSON.stringify(hayvanlar(m)); if (imza !== kur.im) { kur.im = imza; mek = no % MEKAN.length; solma = 1; const h = hayvanlar(m); kisiler = []; m.t.forEach((l, t) => l.forEach((k, i) => kisiler.push(new Kisi(k, t, h[k], RENK[t][i % 4])))); parca = []; iz = []; yazi = []; ejder = null; fin = m.son ? m.t[0].length : 0; kisiler.forEach((k) => { k.fin = k.dev ? 0 : fin; if (fin && !k.dev) k.boy = .8; }); }
            [0, 1].forEach((t) => { const l = m.t[t], f = one && l.indexOf(one) !== -1 ? one : l.slice().sort((a, b) => (m.atan[a] || 0) - (m.atan[b] || 0))[0]; let s = 1; l.forEach((k) => { const q = bulK(k); if (q) q.yer(k === f ? 0 : s++); }); }); kisiler.forEach((k) => { k.kus = kusakOf(k.key)[1]; });
        }
        function durus(st, m) { kisiler.forEach((k) => { k.pozAd = m.bitti ? (m.kazanan === 2 || m.kazanan === k.t ? 'sev1' : 'selam') : guc(st, m, k.t) <= 0 ? 'yorgun' : 'gard'; }); }
        function patla(x, y, g) { for (let i = 0; i < 8 + g * 3; i++) { const a = R() * TAU, h = 120 + R() * 90 * Math.sqrt(g); parca.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 80, t: 0, s: .4 + R() * .5, b: 3 + R() * 6, r: R() < .4 ? '#fff' : '#ffd45a' }); } parca.push({ halka: 1, x, y, t: 0, s: .35, g }); }
        function konfeti() { for (let i = 0; i < 110; i++) parca.push({ x: W / 2 + (R() - .5) * 900, y: 60 + R() * 120, vx: (R() - .5) * 160, vy: 40 + R() * 80, t: 0, s: 1.6 + R() * 1.6, b: 4 + R() * 5, r: ['#ff5a3c', '#ffd45a', '#35d6a0', '#2fa8ff', '#ff6fae'][i % 5], ag: 60 }); }
        // olayları sırayla oynat. geri(e, n): hamle başlarken; vurdu(e): vuruş anında; bitti(): hepsi bitince
        function oynat(ev, basla, vurdu, bitti) { seq = { ev, i: -1, kal: .25, basla, vurdu, bitti }; }
        function sonraki() {
            const q = seq; q.i++; if (q.i >= q.ev.length) { seq = null; q.bitti(); return; }
            const e = q.ev[q.i], yeniKim = !q.i || q.ev[q.i - 1].key !== e.key, a = bulK(e.key), b = on(1 - e.t); q.basla(e, q.i); if (!a || !b) { q.vurdu(e); q.kal = .4; return; }
            const hr = e.har || e.h, gec = yeniKim ? .45 : .12, vur = () => {
                const x = b.x - a.yon * (b.dev ? 40 : 18), y = ZEMIN - (b.dev ? 165 : 130), g = Math.min(12, e.p); const sk = SEKIL[hr] || SEKIL[e.h] || 'dev', yerde = sk === 'yer', ozr = HAR[hr].r;
                patla(x, yerde ? ZEMIN - 20 : y, g); parca.push({ sek: sk, x, y: yerde ? ZEMIN + 8 : sk === 'yukari' ? y - 24 : y, yon: a.yon, t: 0, s: g >= 9 ? .62 : .46, g, r: ozr ? ozr[0] : a.renk, r2: ozr ? ozr[1] : '#ffe27a', f: R() * TAU });
                b.tp = { p: g < 5 ? 'koru' : 'darbe', t: 0, s: g < 5 ? .4 : g > 9 ? .8 : .55, itme: (18 + g * 8) * (b.dev ? .45 : 1), don: b.dev ? 0 : sk === 'girdap' ? 1 : 0, zip: b.dev || g < 7 ? 0 : yerde ? 74 : sk === 'yukari' ? 58 : 0 }; b.har = null; b.parla = 1; kam.s = g * 1.4; yavas = g >= 9 ? .3 : g >= 7 ? .1 : 0; yazi.push({ x, y: y - 74, t: 0, m: '-' + e.d, r: g > 8 ? '#ffe14a' : '#fff', b: 42 + g * 3 }); if (g < 5) SES.koru(); else SES.vur(g); q.vurdu(e);
            };
            a.dur(); a.oyna(hr, b, vur, gec); a.har.guc = e.p; if (e.h === 'ejder' || e.h === 'birlik') ejder = { t: -gec, k: a, o: HAR[hr] };
            if (e.h === 'birlik') kisiler.filter((k) => k.t === e.t && k !== a).forEach((k, i) => { k.dur(); k.oyna('birlik', b, () => { patla(b.x + (R() - .5) * 50, ZEMIN - 110 - R() * 60, 6); SES.vur(6); }, gec + (fin ? .7 / fin : .16) * (i + 1)); });
            q.ses = { t: gec, h: e.h }; q.kal = gec + harSure(hr) * .94 + (e.p >= 9 ? .12 : 0) + (e.h === 'birlik' ? (fin ? .7 / fin : .16) * (kisiler.filter((k) => k.t === e.t).length - 1) : 0);
        }
        function atla() { if (!seq) return; const q = seq; seq = null; kisiler.forEach((k) => { k.dur(); k.x = k.ev; }); ejder = null; yavas = 0; for (let i = Math.max(0, q.i + 1); i < q.ev.length; i++) q.vurdu(q.ev[i]); q.bitti(); }
        function kare(z) {
            if (kapali) return; raf = requestAnimationFrame(kare); if (!cv.isConnected) return kapat(); const ham = (z - son) / 1000; if (!cv.offsetParent || document.hidden) { son = z; return; } son = z; const b0 = performance.now();
            const g = Math.max(0, Math.min(.05, ham)) * hizOku(); let dt = g; if (yavas > 0) { yavas -= g; dt = g * .2; }
            if (seq) { seq.kal -= dt; if (seq.ses && (seq.ses.t -= dt) <= 0) { const h = seq.ses.h; seq.ses = null; if (h === 'kay') SES.kay(); else if (h === 'ejder' || h === 'birlik') SES.ejder(); else SES.savur(); } if (seq.kal <= 0) sonraki(); }
            kisiler.forEach((k) => k.adim(dt)); ciz(g, dt); kare_ms = kare_ms * .95 + (performance.now() - b0) * .05;
        }
        // v657 vuruş şekilleri: koyu çizgili, içi renkli, ortası beyaz fırça izleri. Hepsi tek seferlik kısa çizim, yazı yok.
        const hilal = (rr, w, a0, a1) => { c.beginPath(); for (let i = 0; i <= 16; i++) { const f = i / 16, q = a0 + (a1 - a0) * f, d = w * Math.sin(Math.PI * Math.pow(f, 1.5)); c.lineTo(Math.cos(q) * (rr + d * .55), Math.sin(q) * (rr + d * .55)); } for (let i = 16; i >= 0; i--) { const f = i / 16, q = a0 + (a1 - a0) * f, d = w * Math.sin(Math.PI * Math.pow(f, 1.5)); c.lineTo(Math.cos(q) * (rr - d * .45), Math.sin(q) * (rr - d * .45)); } c.closePath(); };
        const boya = (rk) => { c.lineJoin = 'round'; c.strokeStyle = 'rgba(8,8,20,.85)'; c.lineWidth = 7; c.stroke(); c.fillStyle = rk; c.fill(); };
        const firca = (rr, w, a0, a1, rk) => { hilal(rr, w, a0, a1); boya(rk); hilal(rr + w * .2, w * .26, a0 + (a1 - a0) * .3, a1 - (a1 - a0) * .06); c.fillStyle = '#fff'; c.fill(); };
        const yildizC = (rr, n, f, rk) => { [[1, rk], [.58, '#fff']].forEach((q, j) => { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = f + i / (n * 2) * TAU, d = rr * q[0] * (i % 2 ? .46 : .82 + .3 * Math.abs(Math.sin(i * 2.7 + f))); c.lineTo(Math.cos(a) * d, Math.sin(a) * d); } c.closePath(); if (j) { c.fillStyle = q[1]; c.fill(); } else boya(q[1]); }); };
        const mizrak = (x0, y0, x1, y1, w, rk) => { const n = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2, mx = L(x0, x1, .68), my = L(y0, y1, .68), nx = Math.cos(n) * w, ny = Math.sin(n) * w; c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(mx + nx, my + ny, x1, y1); c.quadraticCurveTo(mx - nx, my - ny, x0, y0); c.closePath(); boya(rk); c.beginPath(); c.moveTo(L(x0, x1, .3), L(y0, y1, .3)); c.quadraticCurveTo(mx + nx * .4, my + ny * .4, x1, y1); c.quadraticCurveTo(mx - nx * .4, my - ny * .4, L(x0, x1, .3), L(y0, y1, .3)); c.fillStyle = '#fff'; c.fill(); };
        function sekCiz(p, u) {
            const e = 1 - Math.pow(1 - Math.min(1, u * 1.7), 3), k = 1 - u, b = .82 + p.g * .035; c.save(); c.translate(p.x, p.y); c.scale(p.yon * b, b); c.globalAlpha = u < .5 ? 1 : k * 2;
            if (p.sek === 'avuc') for (let i = 0; i < 3; i++) firca(26 + (i + 1) * 30 * e, 24 * k + 3, -.95 + i * .1, .95 - i * .1, i % 2 ? p.r2 : p.r);
            else if (p.sek === 'yildiz') { yildizC(30 + 78 * e, 8, p.f, p.r); firca(100 + 34 * e, 20 * k + 2, -.8, .8, p.r2); }
            else if (p.sek === 'capraz') { const m = 40 + 100 * e; mizrak(-m, -m * .8, m, m * .8, 20 * k + 3, p.r); if (u > .1) mizrak(-m, m * .8, m, -m * .8, 20 * k + 3, p.r2); if (u > .2) mizrak(-m * 1.15, 0, m * 1.15, 0, 16 * k + 3, p.r); }
            else if (p.sek === 'hilal') { firca(112, 44 * k + 8, -2.3, -2.3 + 3.7 * e, p.r); firca(150, 18 * k + 3, -1.9, -1.9 + 3 * e, p.r2); }
            else if (p.sek === 'yukari') { c.save(); c.rotate(-1.15); firca(108, 42 * k + 8, 1.5, 1.5 - 3.4 * e, p.r); c.restore(); for (let i = -1; i < 2; i++) mizrak(i * 34 + 22, 70 - 60 * e, i * 42 + 26, -70 - 90 * e + Math.abs(i) * 34, 10 * k + 2, i ? p.r2 : p.r); }
            else if (p.sek === 'yer') { c.scale(1, .3); firca(130 + 40 * e, 52 * k + 10, 3.5, 3.5 - 5.4 * e, p.r); firca(190 + 60 * e, 34 * k + 4, 3, 3 - 5 * e, p.r2); c.scale(1, 1 / .3); for (let i = 0; i < 5; i++) mizrak((i - 2) * 46, 6, (i - 2) * 74, -30 - 60 * e * (1 - Math.abs(i - 2) * .22), 9 * k + 2, i % 2 ? p.r2 : p.r); }
            else if (p.sek === 'girdap') for (let i = 0; i < 3; i++) { const q = p.f + i * TAU / 3 + e * 4.4; firca(74 + 58 * e, 30 * k + 6, q, q + 2.05, i === 1 ? p.r2 : p.r); }
            else if (p.sek === 'kuyruk') { [[-.62, 230, 26], [-.42, 270, 34], [-.2, 220, 24]].forEach((q, i) => mizrak(-Math.cos(q[0]) * q[1] * (1.1 - .5 * u), Math.sin(q[0]) * q[1] * (1.1 - .5 * u), 24, 8, q[2] * k + 3, i === 1 ? p.r : p.r2)); yildizC(34 + 74 * e, 9, p.f, p.r); }
            else { for (let i = 0; i < 10; i++) { const q = p.f + i / 10 * TAU; mizrak(Math.cos(q) * 70 * e, Math.sin(q) * 70 * e, Math.cos(q) * (120 + 120 * e), Math.sin(q) * (120 + 120 * e), 13 * k + 2, i % 2 ? p.r2 : p.r); } yildizC(44 + 86 * e, 10, p.f, p.r); firca(150 + 30 * e, 40 * k + 5, p.f + e * 3, p.f + e * 3 + 2.4, p.r2); firca(150 + 30 * e, 40 * k + 5, p.f + e * 3 + Math.PI, p.f + e * 3 + Math.PI + 2.4, p.r); }
            c.restore(); c.globalAlpha = 1;
        }
        // güçlü hamlede (7 ve üstü) arkada kalan gölge kopyaları
        let golgeIz = [], golgeZ = 0;
        function golgeCiz(a, dt) {
            const h = a && a.har; golgeZ -= dt; if (h && h.t >= 0 && h.guc >= 7 && h.h.v > 0 && h.i <= h.h.v && h.i >= h.h.v - 1 && golgeZ <= 0 && a.sk) { golgeZ = .055; golgeIz.push({ k: a, x: a.x, s: a.sk, sx: a.sx, tk: a.takla, t: 0 }); if (golgeIz.length > 5) golgeIz.shift(); }
            golgeIz = golgeIz.filter((q) => (q.t += dt) < .3); golgeIz.forEach((q) => { c.save(); c.globalAlpha = .34 * (1 - q.t / .3); c.translate(q.x, q.s.y); c.scale(q.sx, 1); if (q.tk) c.rotate(q.tk * TAU); q.k.govde(c, q.s, q.k.boy, q.k.renk); c.restore(); }); c.globalAlpha = 1;
        }
        function ozelEfekt(j, k, u, dt) { // gölgenin kendi gücü: parçacık, ses halkası ya da şimşek
            const o = j.o, ef = o.ef, ky = ZEMIN - 90 - k.hava, r = () => o.r[R() < .6 ? 0 : 1]; j.b = (j.b || 0) + dt;
            if (ef === 'halka') { if (j.b > .16 && u < 1.1) { j.b = 0; parca.push({ dalga: 1, x: k.x + k.yon * 40, y: ky - 40, t: 0, s: .7, r: o.r[0] }); } return; }
            if (ef === 'simsek') { if (u < 1.5) { c.globalCompositeOperation = 'lighter'; c.lineCap = 'round'; for (let i = 0; i < 3; i++) { let x = k.x + (R() - .5) * 60, y = ky + (R() - .5) * 120; c.strokeStyle = o.r[i % 2]; c.lineWidth = i ? 3 : 6; c.globalAlpha = .85; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (R() - .5) * 76; y += (R() - .5) * 76; c.lineTo(x, y); } c.stroke(); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; } return; }
            while (j.b > .012 && parca.length < 170) {
                j.b -= .012; if (u > 1.5) { j.b = 0; break; } const yer = ef === 'tas' || ef === 'su', a = R() * TAU;
                parca.push({ x: k.x + (R() - .5) * 70, y: yer ? ZEMIN + 4 : ky + (R() - .5) * 130, vx: Math.cos(a) * 90 - k.yon * 60, vy: yer ? -160 - R() * 260 : ef === 'alev' ? -90 - R() * 120 : Math.sin(a) * 70, t: 0, s: .45 + R() * .5, b: ef === 'bulut' ? 12 + R() * 16 : ef === 'tas' ? 5 + R() * 8 : 4 + R() * 7, r: r(), yc: yer ? 620 : ef === 'alev' ? -160 : 40 });
            } if (j.b > .05) j.b = 0;
        }
        function ciz(g, dt) {
            boyut(); if (!cw) return; const S = MEKAN[mek], a = on(0), b = on(1), o = cw / Math.max(1, kap.clientWidth), sol = bos.sol * o, sag = bos.sag * o, alt = bos.alt * o, fw = cw - sol - sag, fh = ch - alt;
            const gy = fh * (fh > fw * 1.1 ? .74 : .82), n = Math.max(1, kisiler.filter((k) => !k.t).length, kisiler.filter((k) => k.t).length), gen = fin ? (fin > 5 ? 1230 : 1010) : [560, 800, 1010, 1210][n - 1], ym = !!seq && a && b;
            const temel = Math.min(fw / gen, gy / (fin ? 590 : 500), 1.5 * Math.max(cw / W, ch / H)), hz = ym ? 1 + (yavas > 0 ? .1 : .05) + (n > 1 ? .1 : 0) : 1; kam.z += (hz - kam.z) * Math.min(1, g * 6); kam.x += ((ym ? L(W / 2, (a.x + b.x) / 2, .6) : W / 2) - kam.x) * Math.min(1, g * 5); kam.s *= Math.pow(.004, g);
            const s = temel * kam.z, sx = (R() - .5) * kam.s * s, sy = (R() - .5) * kam.s * s, mx = sol + fw / 2, bs = Math.max(cw / 1500, gy / (ZEMIN + 14), (ch - gy) / (H - ZEMIN - 16)) * (1 + (kam.z - 1) * .5);
            c.setTransform(1, 0, 0, 1, 0, 0); const bx = Math.min(0, Math.max(cw - 1600 * bs, mx - 800 * bs - (kam.x - W / 2) * bs * .3 + sx)); c.drawImage(arkaOf(mek), bx, gy - (ZEMIN + 14) * bs + sy * .5, 1600 * bs, H * bs);
            c.setTransform(s, 0, 0, s, mx - kam.x * s + sx, gy - (ZEMIN + 14) * s + sy);
            yaprak.forEach((y) => {
                y.f += dt; const yk = S.tip === 'bocek' ? -8 : S.tip === 'kar' ? 46 : 20; y.x -= dt * 24 * y.h; y.y += dt * yk * y.h; if (y.x < -40) y.x = W + 40; if (y.y > 600) y.y = -30; if (y.y < -30) y.y = 600;
                if (S.tip === 'bocek') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = .35 + .35 * Math.sin(y.f * 3); c.drawImage(ISIK.sari, y.x - y.b * 2, y.y + Math.sin(y.f) * 14, y.b * 4, y.b * 4); c.globalCompositeOperation = 'source-over'; } else { c.globalAlpha = .8; c.fillStyle = S.parca; c.beginPath(); c.ellipse(y.x, y.y + Math.sin(y.f) * 10, y.b, y.b * (S.tip === 'kar' ? 1 : .45), y.f, 0, TAU); c.fill(); } c.globalAlpha = 1;
            });
            kisiler.filter((k) => k !== a && k !== b).sort((p, q) => p.dip - q.dip).forEach((k) => k.ciz(c, S.rim, false));
            if (ejder) {
                ejder.t += dt; const k = ejder.k, u = ejder.t; if (u > 1.9) ejder = null; else if (u > 0) {
                    if (ejder.o.ef) ozelEfekt(ejder, k, u, dt); c.globalCompositeOperation = 'lighter'; c.globalAlpha = Math.min(1, u * 3) * (ejder.o.ef ? .55 : 1) * (u > 1.4 ? (1.9 - u) * 2 : 1);
                    for (let i = 0; i < 34; i++) { const f = i / 34, an = u * 7 - f * 7, rr = 42 + f * 40 + (u > .7 ? f * 40 : 0), px = k.x + Math.cos(an) * rr, py = ZEMIN - 10 - f * 230 - k.hava * .6 + Math.sin(an) * 14, bb = i > 30 ? 58 : 24 + 26 * f; c.drawImage(i % 3 ? (k.t ? ISIK.mavi : ISIK.kirmizi) : ISIK.sari, px - bb / 2, py - bb / 2, bb, bb); } c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
                }
            }
            golgeCiz(a && a.har ? a : b, dt);
            const once = !a || !b ? [] : a.har ? [b, a] : [a, b];
            once.forEach((k) => { const h = k.har; if (h && h.t >= 0 && h.h.v > 0 && h.i >= h.h.v && h.i <= h.h.v + 1 && k.sk) { const q = k.sk, u = h.ad === 'yumruk' ? q.k2[2] : h.h.kol ? q.k1[2] : q.b1[2]; iz.push({ x: k.x + u[0] * k.sx, y: q.y + u[1], t: 0, k: k.t }); } });
            c.globalCompositeOperation = 'lighter'; iz = iz.filter((i) => (i.t += dt) < .22); iz.forEach((i, j) => { const q = iz[j + 1]; if (!q || q.k !== i.k || Math.hypot(q.x - i.x, q.y - i.y) > 150) return; c.globalAlpha = (1 - i.t / .22) * .6; c.strokeStyle = i.k ? '#6fd0ff' : '#ffb35a'; c.lineCap = 'butt'; c.lineWidth = 26 * (1 - i.t / .22); c.beginPath(); c.moveTo(i.x, i.y); c.lineTo(q.x, q.y); c.stroke(); }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
            once.forEach((k) => k.ciz(c, S.rim, true));
            parca = parca.filter((p) => (p.t += dt) < p.s); parca.forEach((p) => {
                const u = p.t / p.s; if (p.sek) return sekCiz(p, u); if (p.halka) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = (1 - u) * .5; const q = (46 + p.g * 7) * (.5 + u); c.drawImage(ISIK.sari, p.x - q, p.y - q, q * 2, q * 2); c.globalCompositeOperation = 'source-over'; c.strokeStyle = '#fff'; c.lineWidth = 9 * (1 - u); c.beginPath(); c.arc(p.x, p.y, q * (1 + u), 0, TAU); c.stroke(); c.globalAlpha = 1; return; }
                if (p.dalga) { c.globalAlpha = (1 - u) * .9; c.strokeStyle = p.r; c.lineWidth = 10 * (1 - u) + 2; c.beginPath(); c.arc(p.x, p.y, 24 + u * 230, 0, TAU); c.stroke(); c.globalAlpha = 1; return; }
                p.vy += dt * (p.yc !== undefined ? p.yc : p.ag || 420); p.x += p.vx * dt; p.y += p.vy * dt; c.globalAlpha = 1 - u * u; c.fillStyle = p.r; if (p.ag) c.fillRect(p.x, p.y, p.b, p.b * (.4 + Math.abs(Math.sin(p.t * 9)))); else { c.beginPath(); c.arc(p.x, p.y, p.b * (1 - u * .6), 0, TAU); c.fill(); } c.globalAlpha = 1;
            });
            // isimler ayakların altında
            gorus = { s, x: mx - kam.x * s, y: gy - (ZEMIN + 14) * s, o };
            const at = !seq && kisiler.find((k) => k.key === atan && k.pozAd === 'gard'); // v628: atacak çocuk — başının üstünde ok + ATIYOR, adı sarı kutuda
            if (at) { const zp = Math.abs(Math.sin(performance.now() / 260)) * 9, ty = ZEMIN - 236 - zp, f = Math.max(17, 14 / s * o); c.fillStyle = '#ffe14a'; c.strokeStyle = 'rgba(5,8,16,.9)'; c.lineWidth = 5; c.beginPath(); c.moveTo(at.ev - 20, ty - 24); c.lineTo(at.ev + 20, ty - 24); c.lineTo(at.ev, ty); c.closePath(); c.stroke(); c.fill(); c.textAlign = 'center'; c.lineJoin = 'round'; c.font = '900 ' + f + 'px system-ui,"Segoe UI",sans-serif'; c.lineWidth = f * .3; c.strokeText('ATIYOR', at.ev, ty - 32); c.fillText('ATIYOR', at.ev, ty - 32); }
            c.textAlign = 'center'; c.lineJoin = 'round'; kisiler.slice().sort((p, q) => (p === at) - (q === at)).forEach((k) => { if (fin && k.sira && k !== at) return; const f = Math.max(19, 15 / s * o) * (k === at ? 1.3 : k.sira ? .95 : 1.1); c.font = '800 ' + f + 'px system-ui,"Segoe UI",sans-serif'; c.lineWidth = f * .28; c.strokeStyle = 'rgba(5,8,16,.9)'; const yy = ZEMIN + 26 + f * (k.sira % 2 ? 2.1 : 1); if (k === at) { const w = c.measureText(k.ad).width + f * .9; c.fillStyle = '#ffe14a'; c.fillRect(k.ev - w / 2, yy - f * .95, w, f * 1.3); c.fillStyle = '#1b1405'; c.fillText(k.ad, k.ev, yy); return; } c.strokeText(k.ad, k.ev, yy); c.fillStyle = k.renk; c.fillText(k.ad, k.ev, yy); });
            yazi = yazi.filter((y) => (y.t += g) < 1.1); yazi.forEach((y) => { const u = y.t / 1.1, f = y.b * (u < .12 ? .6 + u * 5 : 1.15); c.globalAlpha = 1 - u * u * u; c.font = '900 ' + f + 'px "Lilita One","Baloo 2",system-ui,sans-serif'; c.lineWidth = f * .2; c.strokeStyle = '#0a0a14'; c.strokeText(y.m, y.x, y.y - 60 * u); c.fillStyle = y.r; c.fillText(y.m, y.x, y.y - 60 * u); c.globalAlpha = 1; });
            if (solma > 0) { solma -= g * 3; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = Math.max(0, solma); c.fillStyle = '#04070f'; c.fillRect(0, 0, cw, ch); c.globalAlpha = 1; }
        }
        function kapat() { kapali = true; cancelAnimationFrame(raf); if (cv.parentNode) cv.remove(); }
        boyut(); raf = requestAnimationFrame(kare);
        // sahnede bir çocuğa dokununca sıra ona geçer
        function bul(px, py) { if (!gorus || seq) return null; const r = cv.getBoundingClientRect(), wx = ((px - r.left) * gorus.o - gorus.x) / gorus.s, wy = ((py - r.top) * gorus.o - gorus.y) / gorus.s; if (wy < ZEMIN - 260 || wy > ZEMIN + 80) return null; const k = kisiler.slice().sort((p, q) => Math.abs(p.ev - wx) - Math.abs(q.ev - wx))[0]; return k && Math.abs(k.ev - wx) < 62 ? k.key : null; }
        return { bul, atan: (k) => { atan = k; }, kur, durus, oynat, atla, konfeti, boyut, kapat, alan: (x) => { bos = x; }, oynuyor: () => !!seq, durum: () => ({ n: kisiler.length, mek, ms: +kare_ms.toFixed(2), kim: kisiler.map((k) => [k.key, k.t, k.sira, k.tur, k.pozAd, k.har ? k.har.ad : '']), w: cw, h: ch }) };
    }

    /* ================================================================ kabuk */
    let D = null, _kilit = false, _bitir = null, _acik = 0, _gost = null, _emniyet = 0, _olcZ = 0;
    function css() {
        if (el('dj-css')) return; const s = document.createElement('style'); s.id = 'dj-css';
        s.textContent = '.dj-sahne{position:absolute;inset:0;overflow:hidden;background:#04070f;color:#fff;font-family:system-ui,"Segoe UI",sans-serif}.dj-tuval{position:absolute;inset:0;width:100%!important;height:100%!important;display:block}'
            + '.dj-ust{position:absolute;left:10px;right:10px;top:10px;z-index:3;display:grid;gap:8px;pointer-events:none}.dj-ust button{pointer-events:auto}.dj-ara{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.dj-ara b{font-size:17px;font-weight:900;margin-right:6px;text-shadow:0 2px 8px #000}'
            + '.dj-btn{min-height:38px;padding:0 12px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(8,14,28,.78);color:#fff;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.dj-btn[aria-pressed=true]{background:#ffd45a;border-color:#ffd45a;color:#1b1405}.dj-btn.gec{background:#3fbf5f;border-color:#3fbf5f;color:#08130b}.dj-btn.fin{background:#c65bff;border-color:#c65bff;color:#1a0726}.dj-btn:disabled{opacity:.45}.dj-yz.cok{flex-wrap:wrap}.dj-yz.cok button{width:34px;height:34px;border-width:2px}'
            + '.dj-guc{display:grid;grid-template-columns:1fr 62px 1fr;gap:10px;align-items:start}.dj-t{min-width:0}.dj-cu{position:relative;height:30px;border-radius:10px;background:rgba(8,10,20,.8);border:3px solid rgba(8,10,20,.8);overflow:hidden}.dj-cu i{position:absolute;top:0;bottom:0;right:0;border-radius:7px;transition:width .18s}.dj-cu i.iz{background:#fff;transition:width .9s .25s}.dj-cu i.dl{background:linear-gradient(#ffc05a,#f2452e)}.dj-t.m .dj-cu i{right:auto;left:0}.dj-t.m .dj-cu i.dl{background:linear-gradient(#7fd6ff,#1f7ef0)}'
            + '.dj-cu em{position:absolute;left:10px;top:0;line-height:24px;font-style:normal;font-weight:900;font-size:16px;text-shadow:0 0 4px #000,0 1px 3px #000}.dj-t.m .dj-cu em{left:auto;right:10px}.dj-en{height:7px;border-radius:5px;background:rgba(8,10,20,.75);margin-top:4px;overflow:hidden;display:flex;justify-content:flex-end}.dj-t.m .dj-en{justify-content:flex-start}.dj-en i{display:block;background:#8effa8;transition:width .3s}.dj-en.hazir i{background:#ffe14a;box-shadow:0 0 12px #ffe14a}'
            + '.dj-ad{display:flex;gap:8px;align-items:center;margin-top:5px;font-weight:900;font-size:19px;text-shadow:0 2px 6px #000,0 0 3px #000;flex-wrap:wrap}.dj-t.m .dj-ad{flex-direction:row-reverse}.dj-yz{display:flex;gap:5px}.dj-yz button{width:42px;height:42px;padding:0;border-radius:50%;border:3px solid rgba(255,255,255,.35);background:#16213a;overflow:hidden;cursor:pointer;display:grid;place-items:center;color:#fff;font:inherit;font-size:17px;position:relative}.dj-yz img{width:100%;height:100%;object-fit:contain}.dj-yz img.f{object-fit:cover}.dj-yz button.at{border-color:#ffe14a;box-shadow:0 0 0 3px rgba(255,225,74,.4)}.dj-yz i{position:absolute;left:0;right:0;bottom:0;height:7px;border-top:1px solid rgba(0,0,0,.5)}.dj-ad small{font-size:13px;font-weight:800;color:#ffe9b0}.dj-ad u{text-decoration:none;font-size:13px;background:#ffe14a;color:#1b1405;border-radius:7px;padding:2px 7px;text-shadow:none}'
            + '.dj-orta{width:62px;height:62px;border-radius:50%;background:rgba(8,10,20,.85);border:3px solid #ffd45a;display:grid;place-content:center;text-align:center;font-weight:900;font-size:19px;line-height:1.05;color:#ffe9b0}.dj-orta small{display:block;font-size:11px;color:#fff}'
            + '.dj-band{position:absolute;top:116px;z-index:3;display:flex;align-items:center;gap:12px;padding:6px 26px 6px 8px;border-radius:40px 12px 12px 40px;font-weight:900;font-size:clamp(18px,2vw,28px);background:linear-gradient(90deg,#b52a1a,#7c1a14);box-shadow:0 6px 20px rgba(0,0,0,.5);opacity:0;transform:translate(-50%,-14px);transition:opacity .15s,transform .2s;pointer-events:none;left:50%;white-space:nowrap}.dj-band.m{background:linear-gradient(90deg,#1b62c4,#123f86)}.dj-band.ac{opacity:1;transform:translate(-50%,0)}.dj-band span{width:1.7em;height:1.7em;border-radius:50%;display:grid;place-items:center;border:4px solid #fff;background:#222;flex:none}.dj-band small{display:block;font-size:.5em;color:#ffe9b0;font-weight:800}'
            + '.dj-mac{position:absolute;left:10px;bottom:10px;z-index:3;display:flex;gap:6px;flex-wrap:wrap}.dj-m{display:grid;gap:4px;min-width:112px;text-align:center;padding:6px 10px;border-radius:12px;border:2px solid rgba(255,255,255,.18);background:rgba(8,14,28,.82);color:#fff;font:inherit;font-weight:800;font-size:13px;cursor:pointer}.dj-m[aria-pressed=true]{border-color:#ffd45a}.dj-m span{display:grid;grid-template-columns:1fr 1fr;gap:3px}.dj-m i{height:6px;border-radius:3px;background:linear-gradient(90deg,var(--r) var(--p),rgba(255,255,255,.15) var(--p))}.dj-m i:first-child{transform:scaleX(-1)}'
            + '.dj-son{position:absolute;left:50%;bottom:76px;transform:translateX(-50%);width:max-content;max-width:70%;z-index:4;text-align:center;pointer-events:none;text-shadow:0 4px 18px #000,0 0 6px #000}.dj-son{background:rgba(4,7,15,.62);border-radius:18px;padding:12px 22px 14px}.dj-son h3{margin:0;font-size:clamp(26px,3.6vw,48px);font-weight:900;color:#ffe14a}.dj-son p{margin:6px 0 10px;font-size:18px;font-weight:800}.dj-son button{pointer-events:auto}.dj-kus{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 10px;font-size:18px;font-weight:900}.dj-kus span{display:inline-flex;gap:8px;align-items:center;background:rgba(255,255,255,.14);border-radius:10px;padding:6px 12px}.dj-kus i{width:30px;height:12px;border-radius:3px;border:1.5px solid rgba(255,255,255,.8)}'
            + '.dj-pen{position:absolute;inset:0;z-index:6;background:rgba(4,7,15,.78);display:grid;place-items:center;padding:12px;overflow:auto}.dj-pen>div{width:min(760px,100%);background:#131c30;border-radius:16px;padding:16px 18px;display:grid;gap:10px}.dj-pen h3{margin:0;font-size:22px}.dj-pen p{margin:0;font-size:15px;line-height:1.45}.dj-es{display:grid;gap:8px}.dj-e{display:grid;grid-template-columns:1fr 34px 1fr;gap:8px;align-items:center;background:#0c1322;border-radius:12px;padding:8px}.dj-e>div{display:flex;flex-wrap:wrap;gap:6px}.dj-e>div:last-child{justify-content:flex-end}.dj-e>b{text-align:center;opacity:.7}'
            + '.dj-k{display:inline-flex;border-radius:10px;overflow:hidden;border:2px solid var(--r)}.dj-k button{min-height:40px;border:0;font:inherit;font-weight:800;font-size:15px;color:#fff;background:#1b2742;padding:0 10px;cursor:pointer}.dj-k button+button{background:#26365a;font-size:13px;color:#ffe9b0}.dj-k.sec button:first-child{background:#ffd45a;color:#1b1405}'
            + '@media (max-width:700px){.dj-son{max-width:92%}.dj-ara b{display:none}.dj-btn{min-height:36px;padding:0 9px;font-size:13px}.dj-guc{grid-template-columns:1fr 48px 1fr;gap:6px}.dj-orta{width:48px;height:48px;font-size:15px}.dj-orta small{font-size:9px}.dj-ad{font-size:15px}.dj-cu{height:26px}.dj-cu em{line-height:20px;font-size:14px}.dj-band{top:152px;font-size:15px;padding:3px 16px 3px 4px;gap:8px}.dj-yz button{width:32px;height:32px;border-width:2px}.dj-yz{gap:3px}.dj-yz.cok{gap:2px;max-width:none}.dj-yz.cok button{width:22px;height:22px;border-width:1.5px}.dj-yz.cok i{height:4px}.dj-mac{flex-wrap:nowrap;overflow-x:auto;right:10px}.dj-m{flex:none}.dj-e{grid-template-columns:1fr}}';
        document.head.appendChild(s);
    }
    const btn = (is, ic, ek) => '<button type="button" class="dj-btn' + (is === 'gec' ? ' gec' : is === 'final' ? ' fin' : '') + '" data-dj="' + is + '"' + (ek || '') + '>' + ic + '</button>';
    const kisiDug = () => [1, 2, 3, 4].map((n) => btn('kisi', n + '-' + n, ' data-n="' + n + '" aria-pressed="' + (ayar().kisi === n) + '"')).join('');
    const boyDug = () => BOY.map((b) => btn('boy', b[1], ' data-b="' + b[0] + '" aria-pressed="' + (ayar().boy === b[0]) + '"')).join('');
    function hud() {
        const u = el('dj-ust'); if (!u) return; const st = gun(), m = st.mac[_acik] || st.mac[0]; if (!m) { u.innerHTML = '<div class="dj-ara"><b>🥋 Gölge Dojo</b></div>'; return; }
        const hz = hizOku(), mx = maks(st, m), g = _gost || { guc: [guc(st, m, 0), guc(st, m, 1)], en: m.enerji }, tur = Math.min.apply(null, cocuklar(m).map((k) => m.atan[k] || 0)) + 1;
        const ara = '<b>🥋 Gölge Dojo</b>' + (basladi(st) || m.son ? '' : kisiDug()) + HIZ.map((h) => btn('hiz', h[1], ' data-h="' + h[0] + '" aria-pressed="' + (hz === h[0]) + '"')).join('') + (_kilit ? btn('gec', '⏭ Geç') : btn('es', '👥 Eşleşmeler') + btn('nasil', '📜 Nasıl?'));
        if (u._ara !== ara) { u._ara = ara; u.innerHTML = '<div class="dj-ara">' + ara + '</div><div class="dj-guc">' + ['k', 'm'].map((c) => '<div class="dj-t ' + c + '"><div class="dj-cu"><i class="iz"></i><i class="dl"></i><em></em></div><div class="dj-en" title="Enerji: dolunca Birlikte Güç"><i></i></div><div class="dj-ad"></div></div>').join('<div class="dj-orta"></div>') + '</div>'; }
        u.querySelector('.dj-orta').innerHTML = (m.son ? m.t[0].length + '👹' : m.t[0].length + '-' + m.t[1].length) + '<small>' + (m.bitti ? 'bitti' : 'tur ' + (m.bitti ? tur - 1 : tur)) + '</small>';
        u.querySelectorAll('.dj-t').forEach((q, t) => { const y = Math.round(g.guc[t] / mx * 1000) / 10 + '%', em = enerjiMaks(m, t), hazir = !m.bitti && g.en[t] >= em, c = carpan(m, t); q.querySelectorAll('.dj-cu i').forEach((i) => { i.style.width = y; }); q.querySelector('em').textContent = Math.round(g.guc[t]) + ' güç'; const e = q.querySelector('.dj-en'); e.classList.toggle('hazir', hazir); e.firstChild.style.width = Math.min(100, g.en[t] / em * 100) + '%'; const ah = yuzler(m, t) + '<span>' + esc(buyuk(tarafAd(m, t))) + '</span>' + (hazir ? '<u>⚡ ' + (m.t[t].length > 1 ? 'BİRLİKTE' : 'SÜPER') + ' GÜÇ HAZIR</u>' : '') + (c > 1 ? '<small>×' + String(Math.round(c * 10) / 10).replace('.', ',') + ' güçlü</small>' : ''), ad = q.querySelector('.dj-ad'); if (ad._h !== ah) { ad._h = ah; ad.innerHTML = ah; } });
        const ml = el('dj-mac'); if (ml) ml.innerHTML = st.mac.length < 2 ? '' : st.mac.map((x, i) => '<button type="button" class="dj-m" data-dj="mac" data-i="' + i + '" aria-pressed="' + (i === _acik) + '"' + (_kilit ? ' disabled' : '') + '>' + esc((x.t[0].length > 1 ? 'Kırmızı' : adOf(x.t[0][0])) + ' – ' + (x.t[1].length > 1 ? 'Mavi' : adOf(x.t[1][0]))) + (x.bitti ? ' ✓' : '') + '<span><i style="--r:#ff7a4a;--p:' + guc(st, x, 0) / maks(st, x) * 100 + '%"></i><i style="--r:#4aa8ff;--p:' + guc(st, x, 1) / maks(st, x) * 100 + '%"></i></span></button>').join('');
        sonYaz(st, m);
    }
    function yuzler(m, t) { // çocukların yüzleri: sarı halka atan, alttaki çizgi kuşağı; dokununca sıra ona geçer
        const s0 = siradaki(), a = _kilit ? goster.k : s0 && kimlik(s0); return '<div class="dj-yz' + (m.t[t].length > 4 ? ' cok' : '') + '">' + m.t[t].map((k) => { const s = bul(k); let y = k === BOT ? '/hayvankarakter/yeni2/baykus.webp' : '', f = 0; if (s) { try { y = kmOyunKarakterYuz(s); } catch (e) { } if (!y && s.foto) { y = s.foto; f = 1; } } const kn = kusakOf(k); return '<button type="button" data-dj="atan" data-k="' + esc(k) + '" class="' + (k === a ? 'at' : '') + '" title="' + esc(adOf(k) + ' · ' + kn[0] + ' kuşak') + '" aria-label="' + esc(adOf(k)) + '">' + (y ? '<img' + (f ? ' class="f"' : '') + ' src="' + esc(y) + '" alt="">' : k === DEV ? '👹' : esc(adOf(k).charAt(0))) + '<i style="background:' + kn[1] + '"></i></button>'; }).join('') + '</div>';
    }
    function atanYap(k) { const i = k ? liste().findIndex((s) => kimlik(s) === k) : -1; if (i >= 0 && i !== _kmOyunAktifIndex) { kmOyunSporcuSec(i); goster(true); } }
    function sonYaz(st, m) {
        const p = sahne(); if (!p) return; let k = el('dj-son'); if (!m.bitti || _kilit) { if (k) k.remove(); return; } const hepsi = st.mac.every((x) => x.bitti), im = _acik + '|' + !!m.son + '|' + m.kazanan + '|' + hepsi; if (k && k.dataset.im === im) return; if (k) k.remove();
        k = document.createElement('div'); k.id = 'dj-son'; k.className = 'dj-son'; k.dataset.im = im; k.innerHTML = '<h3>' + (m.son ? (m.kazanan ? 'GÖLGE DEV KAÇTI!' : 'SINIF KAZANDI!') : m.kazanan === 2 ? 'BERABERE!' : esc(buyuk(tarafAd(m, m.kazanan))) + ' KAZANDI!') + '</h3><p>' + (m.son ? (m.kazanan ? 'Dev’in yalnız ' + Math.round(guc(st, m, 1)) + ' gücü kalmıştı. Rövanşta yakalarız!' : 'Gölge Dev selam veriyor: “Birlikte benden güçlüsünüz!”') : uyeler(m).indexOf(BOT) !== -1 ? (m.kazanan === 2 ? 'Usta Baykuş: “Artık benim kadar iyisin!”' : m.t[m.kazanan][0] === BOT ? 'Usta Baykuş: “Çok yaklaştın. Rövanşta görüşürüz!”' : 'Usta Baykuş: “Aferin! Ustanı yendin!”') : hepsi ? 'Güzel karşılaşma! Şimdi selam zamanı.' : 'Güzel karşılaşma! Diğer karşılaşmalar sürüyor.') + '</p>' + ((m.kusak || []).length ? '<div class="dj-kus">' + m.kusak.map((x) => '<span><i style="background:' + KUSAK[x[1]][1] + '"></i>' + esc(adOf(x[0])) + ': ' + KUSAK[x[1]][0].toLocaleLowerCase('tr-TR') + ' kuşak!</span>').join('') + '</div>' : '') + (hepsi ? (m.son || cocuklar(st.mac[0]).filter((k) => k !== BOT).length > 1 ? btn('final', m.son ? '👹 Bir daha' : '👹 Sınıf finali: hep birlikte Gölge Dev’e karşı') + ' ' : '') + btn('kura', '🔀 Yeni kura') + (m.son ? '' : ' ' + btn('rovans', '↺ Rövanş')) : ''); p.appendChild(k); alanOlc();
    }
    const tekMi = (k) => { const st = gun(), q = yeri(st, k); return !!q && st.mac[q.i].t[q.t].length === 1; };
    function bant(e) { const b = el('dj-band'); if (!b) return; const r = e.v === 'M' ? '#555' : e.v === '★' || vurOf(e.v) >= 9 ? '#e0a400' : vurOf(e.v) >= 7 ? '#d8342a' : vurOf(e.v) >= 5 ? '#2a86d8' : '#222'; b.className = 'dj-band' + (e.t ? ' m' : ''); void b.offsetWidth; b.innerHTML = '<span style="background:' + r + '">' + e.v + '</span><div>' + (e.h === 'birlik' && tekMi(e.key) ? 'SÜPER GÜÇ!' : HAR[e.har || e.h].ad) + '<small>' + esc(adOf(e.key)) + (e.key === DEV ? (e.kalkan ? ' · 🛡️ ıskasız seri kalkan oldu' : ' · sınıfın gücü azaldı') : e.h === 'kombo' ? ' · ıskasız seri' : e.h === 'birlik' ? ' · enerji doldu' : e.h === 'kay' ? ' · sıradaki oka!' : '') + '</small></div>'; b.classList.add('ac'); clearTimeout(b._z); b._z = setTimeout(() => b.classList.remove('ac'), 2200 / hizOku()); }
    function goster(zorla) { // aktif sporcunun karşılaşmasına geç
        const st = gun(), s = siradaki(), y = s && yeri(st, kimlik(s)); if (y && (zorla || goster.k !== kimlik(s))) { _acik = y.i; goster.k = kimlik(s); } if (_acik >= st.mac.length) _acik = 0; const m = st.mac[_acik]; if (D && m) { D.atan(s ? kimlik(s) : null); D.kur(m, _acik, s ? kimlik(s) : null); D.durus(st, m); } hud();
    }
    function kilitle(v) { _kilit = !!v; hud(); }
    function penAc(html) { const p = sahne(); if (!p) return; penKapat(); const d = document.createElement('div'); d.className = 'dj-pen'; d.id = 'dj-pen'; d.innerHTML = '<div>' + html + '</div>'; p.appendChild(d); alanOlc(); }
    const penKapat = () => { const d = el('dj-pen'); if (d) d.remove(); };
    function nasilAc() {
        penAc('<h3>🥋 Gölge Dojo</h3><p>Her çocuğun bir gölge hayvanı var. Okunu at, puanını gir: <b>her ok bir hamle</b> olur ve karşı tarafın gücünü azaltır.</p><p><b>1–4</b> itiş · <b>5–6</b> hızlı el · <b>7–8</b> yan tekme · <b>9</b> dönen tekme · <b>10</b> uçan tekme · <b>X</b> hayvanının özel gücü (12) · <b>ıska</b> ayağı kayar, bir şey olmaz.</p><p>★ Iskasız seri: <b>kombo +3</b>. ⚡ Yeşil enerji dolunca o tarafın sonraki serisi <b>Birlikte Güç</b> (tek kişiyse Süper Güç) ile biter: +8.</p><p>🎭 <b>Karakter</b> düğmesinden seçtiğin karakter gölgeni de değiştirir. 🥋 Biten her karşılaşma <b>kuşağını</b> ilerletir: beyaz, sarı, turuncu, yeşil, mavi, kahverengi, siyah.</p><p>Az kişili taraf daha güçlü vurur, haksızlık olmaz. Bir tarafın gücü bitse bile iki tarafta herkes eşit sayıda atana kadar sürer; en çok güç kalan kazanır.</p><p>👹 <b>Sınıf finali:</b> karşılaşmalar bitince bütün sınıf tek Gölge Dev’e karşı atar. Dev her seriden sonra karşılık verir; ıskasız seri kalkan olur.</p><p>🙇 Bu bir dövüş değil, gösteri: kimsenin canı yanmaz, sonunda iki taraf selam verir. Salonda arkadaşına vurmak yok.</p>' + btn('kapat', 'Tamam'));
    }
    let _sec = null;
    function esAc() {
        const st = gun(), h = {}; st.mac.forEach((m) => Object.assign(h, hayvanlar(m)));
        const kart = (k, t, i) => '<span class="dj-k' + (_sec === k ? ' sec' : '') + '" style="--r:' + RENK[t][i % 4] + '"><button type="button" data-dj="sec" data-k="' + esc(k) + '">' + esc(adOf(k)) + (st.galibiyet[k] ? ' 🏆' + st.galibiyet[k] : '') + '</button>' + (k === BOT || k === DEV ? '' : '<button type="button" data-dj="hayvan" data-k="' + esc(k) + '" title="Hayvanını değiştir">' + (HAYVAN.find((x) => x[0] === h[k]) || ['', ''])[1] + ' ⟳</button>') + '</span>';
        penAc('<h3>👥 Eşleşmeler</h3><p>' + (st.mac[0] && st.mac[0].son ? 'Sınıf finali sürüyor. ' : 'Yer değiştirmek için iki isme sırayla dokun. ') + 'Hayvan adına dokununca hayvanı değişir.</p><div class="dj-es">' + st.mac.map((m) => '<div class="dj-e"><div>' + m.t[0].map((k, i) => kart(k, 0, i)).join('') + '</div><b>' + m.t[0].length + '-' + m.t[1].length + '</b><div>' + m.t[1].map((k, i) => kart(k, 1, i)).join('') + '</div></div>').join('') + '</div><div class="dj-ara">Takım: ' + kisiDug() + '</div><div class="dj-ara">Güç: ' + boyDug() + '</div><p>' + (basladi(st) ? 'Takım sayısını, gücü ya da kurayı değiştirmek karşılaşmaları baştan başlatır.' : '') + '</p><div class="dj-ara">' + (st.mac[0] && !st.mac[0].son && atabilenler().length > 1 ? btn('final', '👹 Sınıf finali') : '') + btn('kura', '🔀 Kura çek') + btn('rovans', '↺ Baştan başlat') + btn('kapat', 'Tamam') + '</div>');
    }
    function bastan(kura) { const eski = gun(), st = yeniGun(atabilenler().map(kimlik), kura); st.galibiyet = eski.galibiyet || {}; if (kura === null) { const l = (eski.mac[0] && eski.mac[0].son ? eski.eski || [] : eski.mac).map((m) => yeniMac(m.t)); if (l.length) st.mac = l; } yaz(A_GUN(), st); _gost = null; goster.k = null; goster(true); SES.gong(); }
    function finalBasla() { const st = gun(), kim = atabilenler().map(kimlik); if (kim.length < 2) return; const dm = finalGuc(st, kim.length); if (!st.mac[0].son) st.eski = st.mac; st.mac = [finalMac(kim, dm)]; yaz(A_GUN(), st); _gost = null; goster.k = null; penKapat(); goster(true); SES.gong(); SES.ejder(); }
    function tikla(e) {
        const b = e.target.closest ? e.target.closest('button[data-dj]') : null; if (!b) { if (D && !_kilit && e.target.tagName === 'CANVAS') { atanYap(D.bul(e.clientX, e.clientY)); } return; } const m = b.dataset.dj, pen = !!el('dj-pen');
        if (m === 'hiz') { try { localStorage.setItem(A_HIZ, b.dataset.h); } catch (x) { } return hud(); } if (m === 'gec') return gec(); if (m === 'kapat') return penKapat(); if (_kilit) return; if (m === 'atan') return atanYap(b.dataset.k);
        if (m === 'mac') { _acik = +b.dataset.i; const st = gun(), q = st.mac[_acik], s = siradaki(); if (D && q) { D.kur(q, _acik, s ? kimlik(s) : null); D.durus(st, q); } hud(); }
        else if (m === 'kisi' || m === 'boy') { const a = ayar(); if (m === 'kisi') a.kisi = +b.dataset.n; else a.boy = b.dataset.b; yaz(A_AYAR, a); bastan(false); if (pen) esAc(); }
        else if (m === 'kura' || m === 'rovans') { bastan(m === 'kura' ? true : null); if (pen) esAc(); } else if (m === 'nasil') nasilAc(); else if (m === 'final') finalBasla(); else if (m === 'es') { _sec = null; esAc(); }
        else if (m === 'sec') { if (gun().mac[0].son) return; const k = b.dataset.k; if (!_sec || _sec === k) { _sec = _sec === k ? null : k; return esAc(); } const st = gun(), a = yeri(st, _sec), c = yeri(st, k); if (a && c) { const la = st.mac[a.i].t[a.t], lc = st.mac[c.i].t[c.t], i = la.indexOf(_sec), j = lc.indexOf(k); la[i] = k; lc[j] = _sec; if (a.i !== c.i) { const x = st.mac[a.i].atan, y = st.mac[c.i].atan, u = x[_sec], v = y[k]; delete x[_sec]; delete y[k]; if (u) x[k] = u; if (v) y[_sec] = v; } yaz(A_GUN(), st); } _sec = null; goster(true); esAc(); }
        else if (m === 'hayvan') { const k = b.dataset.k, st = gun(), y = yeri(st, k), h = hayvanlar(st.mac[y.i]), dolu = Object.keys(h).filter((x) => x !== k).map((x) => h[x]); let i = HAYVAN.findIndex((x) => x[0] === h[k]); do { i = (i + 1) % HAYVAN.length; } while (dolu.indexOf(HAYVAN[i][0]) !== -1); const s = oku(A_HAYVAN) || {}; s[k] = HAYVAN[i][0] + '@' + karNo(k); yaz(A_HAYVAN, s); kmKalici.yaz('golge', { [k]: { v: s[k] } }); goster(true); esAc(); }
    }
    function djSahneKur() {
        const p = panel(); if (!p) return; css(); if (_bitir) { const b = _bitir; _bitir = null; b(); } if (D) { D.kapat(); D = null; } _kilit = false; _gost = null; goster.k = null; clearInterval(_olcZ); _olcZ = setInterval(alanOlc, 700);
        p.innerHTML = '<div class="dj-sahne"><div class="dj-ust" id="dj-ust"></div><div class="dj-band" id="dj-band" aria-live="polite"></div><div class="dj-mac" id="dj-mac"></div></div>'; p.onclick = tikla;
        const sh = sahne(); try { D = dunyaKur(sh); } catch (e) { try { console.warn('dojo', e); } catch (x) { } D = null; } goster(true); alanOlc(); try { new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }).observe(sh); } catch (e) { }
        try { const an = 'dag_km_kural_dojo', test = !!navigator.webdriver && !window.__djTest; if (localStorage.getItem(an) !== bugun() && !test) { localStorage.setItem(an, bugun()); nasilAc(); } } catch (e) { }
    }
    function alanOlc() { // skor paneli sahnenin neresini kapatıyor → oyuncular boş kalan yere kayar
        const sh = sahne(); if (!sh || !D) { if (!sh) clearInterval(_olcZ); return; } const r = sh.getBoundingClientRect(); if (!r.width) return; const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null, x = { sol: 0, sag: 0, alt: 0 };
        if (q && q.width > 20 && q.height > 120) { if (q.width < r.width * .6) { if (q.left + q.width / 2 > r.left + r.width / 2) x.sag = Math.max(0, r.right - q.left); else x.sol = Math.max(0, q.right - r.left); } else x.alt = Math.max(0, Math.min(r.height * .6, r.bottom - q.top)); }
        const mc = el('dj-mac'); if (mc) { mc.style.left = x.sol + 10 + 'px'; mc.style.bottom = x.alt + 10 + 'px'; mc.style.maxWidth = r.width - x.sol - x.sag - 20 + 'px'; } const pn = el('dj-pen'); if (pn && r.width - x.sol - x.sag > 420) { pn.style.paddingRight = x.sag + 12 + 'px'; pn.style.paddingLeft = x.sol + 12 + 'px'; } const y = el('dj-son'); if (y) { y.style.left = x.sol + (r.width - x.sol - x.sag) / 2 + 'px'; y.style.bottom = x.alt + 76 + 'px'; } D.alan(x);
    }
    function djGuncelle() { if (!panel()) return; if (!sahne()) return djSahneKur(); if (_kilit) return; goster(false); }
    function gec() { if (!_kilit || !_bitir) return; if (D && D.oynuyor()) D.atla(); else _bitir(); }
    function djSeri(s, i, kaydedilecek, done) {
        penKapat(); if (_bitir) { const b = _bitir; _bitir = null; if (D && D.oynuyor()) D.atla(); b(); } if (!s) { done(); return; }
        const key = kimlik(s), st = gun(), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), y = yeri(st, key); if (!y) { done(); return; }
        const m0 = st.mac[y.i], taze = m0.bitti ? yeniMac(m0.t) : m0; _acik = y.i; goster.k = key; _gost = { guc: [guc(st, taze, 0), guc(st, taze, 1)], en: taze.enerji.slice(), kus: kusHepsi() };
        if (D) { D.kur(taze, y.i, key); D.durus(st, taze); }
        const sonuc = seriUygula(st, key, oklar), m = st.mac[y.i]; if (sonuc.bitti) m.kusak = kusakVer(m); yaz(A_GUN(), st); const hy = hayvanlar(m); sonuc.ev.forEach((e) => { if (e.h === 'ejder' && OZEL[hy[e.key]]) e.har = 'oz_' + hy[e.key]; else if (ES[e.h]) e.har = esSec(e.h); }); let bitti = false;
        const bit = () => { if (bitti) return; bitti = true; clearTimeout(_emniyet); if (_bitir === bit) _bitir = null; _gost = null; _kilit = false; goster.k = key; if (D) D.durus(st, m); hud(); alanOlc(); try { done(); } catch (e) { } };
        _bitir = bit; kilitle(true);
        const vurdu = (e) => { if (!_gost) return; _gost.guc[1 - e.t] = Math.max(0, _gost.guc[1 - e.t] - e.d); if (e.h === 'birlik') _gost.en[e.t] = 0; else if (e.h !== 'kombo' && e.key !== BOT) _gost.en[e.t] = Math.min(enerjiMaks(m, e.t), _gost.en[e.t] + e.p); hud(); };
        const son = () => { if (bitti) return; if (!sonuc.bitti) return bit(); if (D) { D.durus(st, m); D.konfeti(); } SES.gong(); setTimeout(SES.zafer, 500); _kilit = false; _gost = null; hud(); alanOlc(); _kilit = true; if (D && (m.kusak || []).length) D.kur(m, y.i, key); setTimeout(bit, 2200 / hizOku()); };
        const top = sonuc.ev.reduce((a, e) => a + harSure(e.har || e.h) + 1.4, 3) / hizOku(); clearTimeout(_emniyet); _emniyet = setTimeout(() => { if (!bitti) { if (D && D.oynuyor()) D.atla(); bit(); } }, top * 1000 + 6000); // sekme arkada kalırsa oyun kilitli kalmasın
        if (!D) { sonuc.ev.forEach(vurdu); son(); return; } D.oynat(sonuc.ev, bant, vurdu, son);
    }
    const djAnlik = () => ({ gun: kopya(gun()), kusak: kusHepsi() });
    function djGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; _bitir = null; if (D && D.oynuyor()) D.atla(); b(); } if (x.gun) yaz(A_GUN(), x.gun); if (x.kusak) { const h = kusHepsi(), y = {}; Object.keys(h).forEach((k) => { if ((x.kusak[k] || 0) !== h[k]) y[k] = { p: x.kusak[k] || 0 }; }); if (Object.keys(y).length) kmKalici.yaz('kusak', y); } _gost = null; _kilit = false; goster(true); }

    kmKalici.dinle(() => { if (!_kilit && sahne() && sahne().offsetParent) goster(true); });
    window.djSahneKur = djSahneKur; window.djGuncelle = djGuncelle; window.djSeri = djSeri; window.djAnlik = djAnlik; window.djGeriYukle = djGeriYukle;
    window.djSporcu = (g, ad) => { const st = gun(), k = g + '|' + ad, y = yeri(st, k); return (y ? Math.round(guc(st, st.mac[y.i], y.t)) : 0) + ' güç' + (st.galibiyet[k] ? ' 🏆' + st.galibiyet[k] : ''); };
    window._djIc = { OZEL, KUSAK, KAR_TUR, hayvanlar, kusakOf, kusakNo, finalBasla, finalGuc, DEV, ES, SEKIL, bolustur, uyarla, seriUygula, yeniMac, yeniGun, gun, guc, maks, carpan, enerjiMaks, yeri, harOf, vurOf, HAR, BOT, KOMBO, BIRLIK, MEKAN, gec, durum: () => ({ kilit: _kilit, acik: _acik, d: D ? D.durum() : null }) };
})();
