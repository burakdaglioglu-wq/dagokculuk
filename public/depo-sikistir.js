/* ================================================================================================
   💾 DEPO SIKIŞTIRMA (v548, 2026-12-12)
   Kullanıcı (yarışmadan bir gün önce): "bugün bir çok hata ile karşılaştım, yarışma kısmında özellikle;
   skor girilmedi / kayboldu, bellek doldu hatası çok aldım".
   Sebep: ana veri (okculuk_premium_data = turnuvaDB) tarayıcının yerel depo sınırına (~5,2 milyon karakter)
   dayandı — kartGecmisi tek başına 4,25 M karakter. Sınır aşılınca HER skor kaydı, yarışma turu ve skor
   kuyruğu yazılamıyor ("Kaydedilemedi — cihaz depolama alanı dolu").
   Çözüm: yalnız bu anahtar, büyükse, kayıpsız sıkıştırılarak yazılır (LZW, ~5-8 kat küçülür) ve okunurken
   açılır. Uygulamanın 78 yerdeki getItem/setItem çağrıları DEĞİŞMEDİ — bu dosya app.js'ten ÖNCE yüklenmeli.
   Eski (sıkıştırılmamış) kayıtlar aynen okunur; sıkıştırılmış kayıt "\u0001DZ1" önekiyle ayrılır.
   ================================================================================================ */
(function () {
    'use strict';
    var ANAHTAR = 'okculuk_premium_data', ONEK = '\u0001DZ1', ESIK = 400000;
    var ESC = 256, SIFIRLA = 257, ILK = 258, MAKS = 63454;
    // kod → güvenli UTF-16 karakteri (vekil çiftler ve 0xFFFE/0xFFFF dışında)
    function kk(c) { return c < 0xD7E0 ? c + 0x20 : c - 0xD7E0 + 0xE000; }
    function kc(h) { return h < 0xE000 ? h - 0x20 : h - 0xE000 + 0xD7E0; }

    function sikistir(s) {
        var out = [], parca = [], dict = new Map(), tek = new Map(), next = ILK, w = -1, i, ch, k, sc, n = s.length;
        function yaz(c) { parca.push(kk(c)); if (parca.length >= 8192) { out.push(String.fromCharCode.apply(null, parca)); parca = []; } }
        function tekKod(ch) { if (ch < 256) return ch; var t = tek.get(ch); return t === undefined ? -1 : t; }
        function harfYaz(ch) { yaz(ESC); yaz(ch >> 8); yaz(ch & 255); tek.set(ch, next++); w = -1; dolu(); }
        function dolu() { if (next >= MAKS) { if (w !== -1) { yaz(w); w = -1; } yaz(SIFIRLA); dict = new Map(); tek = new Map(); next = ILK; } }
        for (i = 0; i < n; i++) {
            ch = s.charCodeAt(i);
            if (w === -1) { sc = tekKod(ch); if (sc < 0) harfYaz(ch); else w = sc; continue; }
            k = dict.get(w * 65536 + ch);
            if (k !== undefined) { w = k; continue; }
            yaz(w); dict.set(w * 65536 + ch, next++);
            if (next >= MAKS) { w = -1; dolu(); sc = tekKod(ch); if (sc < 0) harfYaz(ch); else w = sc; continue; }
            sc = tekKod(ch); if (sc < 0) harfYaz(ch); else w = sc;
        }
        if (w !== -1) yaz(w);
        if (parca.length) out.push(String.fromCharCode.apply(null, parca));
        return out.join('');
    }

    function ac(z) {
        var tab = [], out = [], next = ILK, prev = null, i = 0, n = z.length, c, e, h, l, ch;
        while (i < n) {
            c = kc(z.charCodeAt(i++));
            if (c === SIFIRLA) { tab = []; next = ILK; prev = null; continue; }
            if (c === ESC) {
                h = kc(z.charCodeAt(i++)); l = kc(z.charCodeAt(i++)); ch = String.fromCharCode((h << 8) | l);
                if (prev !== null && next < MAKS) tab[next++] = prev + ch;
                out.push(ch); tab[next++] = ch; prev = null;
                continue;
            }
            if (c < 256) e = String.fromCharCode(c);
            else if (c < next && tab[c] !== undefined) e = tab[c];
            else if (c === next && prev !== null) e = prev + prev.charAt(0);
            else throw new Error('depo-sikistir: bozuk veri');
            if (prev !== null && next < MAKS) tab[next++] = prev + e.charAt(0);
            out.push(e); prev = e;
        }
        return out.join('');
    }

    window.dagDepoSikistir = sikistir; window.dagDepoAc = ac; // test + teşhis için
    if (typeof Storage === 'undefined' || !window.localStorage) return;
    var S = Storage.prototype, eskiGet = S.getItem, eskiSet = S.setItem, eskiRemove = S.removeItem;
    var onbellek = { z: null, ham: null }; // son yazılan/okunan: aynı kayıt tekrar açılmasın
    var bekleyen = null, zaman = 0;        // art arda yazmalar 250 ms'de toplanır (her skor kaydında ~200 ms sıkıştırma olmasın)
    function bosalt() {
        if (zaman) { clearTimeout(zaman); zaman = 0; }
        if (bekleyen === null) return;
        var v = bekleyen; bekleyen = null;
        try {
            var z = ONEK + sikistir(v);
            eskiSet.call(window.localStorage, ANAHTAR, z);
            onbellek = { z: z, ham: v };
        } catch (e) {
            console.error('Ana veri yerel kayda yazılamadı', e);
            try { if (typeof showToast === 'function') showToast('⚠️ Cihaz deposu dolu — skorlar yine de sunucuya gidiyor. Sayfayı yenileme, bize haber ver.', 'error'); } catch (e2) {}
        }
    }
    window.dagDepoBosalt = bosalt;
    window.addEventListener('pagehide', bosalt);
    window.addEventListener('beforeunload', bosalt);
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') bosalt(); });
    S.getItem = function (k) {
        if (k === ANAHTAR && this === window.localStorage && bekleyen !== null) return bekleyen;
        var v = eskiGet.call(this, k);
        if (k !== ANAHTAR || typeof v !== 'string' || v.charCodeAt(0) !== 1 || v.slice(0, ONEK.length) !== ONEK) return v;
        if (onbellek.z === v) return onbellek.ham;
        try { var ham = ac(v.slice(ONEK.length)); onbellek = { z: v, ham: ham }; return ham; }
        catch (e) { console.error('Ana veri açılamadı', e); return null; }
    };
    S.setItem = function (k, v) {
        if (k === ANAHTAR && this === window.localStorage) {
            v = String(v);
            if (v.length > ESIK) {
                bekleyen = v;
                if (!zaman) zaman = setTimeout(bosalt, 250);
                return;
            }
            bekleyen = null; if (zaman) { clearTimeout(zaman); zaman = 0; }
        }
        return eskiSet.call(this, k, v);
    };
    S.removeItem = function (k) {
        if (k === ANAHTAR && this === window.localStorage) { bekleyen = null; if (zaman) { clearTimeout(zaman); zaman = 0; } onbellek = { z: null, ham: null }; }
        return eskiRemove.call(this, k);
    };
})();
