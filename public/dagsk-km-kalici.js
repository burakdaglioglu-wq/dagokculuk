/* ================================================================================================
   🔗 KALICI OYUN KAYITLARI (v631, 2026-12-24) — Dojo kuşağı, Dojo gölgesi ve Fırtına teknesi bütün cihazlarda ve bütün salonlarda aynı.
   Meta 'km_kalici': { 'kusak|g|ad': {p,t}, 'golge|g|ad': {v,t}, 'tekne|g|ad': {v:{t,r,a},t} }. Kayıt başına en yeni t kazanır (sunucu da
   birleştirir, src/routes/meta.ts). Eski kayıtlar (salon başına kuşak, cihazda tekne/gölge) küçük bir t ile "tohum" olarak girer: gerçek bir
   seçimin üstüne yazmaz; iki salonda kuşağı olan çocukta puanı yüksek olan kalır (tohumun t'si puanın kendisi).
   ================================================================================================ */
(function () {
    'use strict';
    const A = 'km_kalici', ARA = 45000; let ham = null, bel = {}, son = 0, z = 0, bekleyen = false; const dinleyen = [];
    function depo() { const h = localStorage.getItem('dag_' + A) || '{}'; if (h !== ham) { ham = h; try { bel = JSON.parse(h) || {}; } catch (e) { bel = {}; } } return bel; }
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null') || {}; } catch (e) { return {}; } };
    function tohumla() {
        const d = Object.assign({}, depo()), koy = (id, x) => { const e = d[id]; if (!e || (e.t < 1e6 && e.t < x.t)) { d[id] = x; return true; } return false; }; let var1 = false;
        for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^dag_km_dj_kusak_/.test(k)) { const o = oku(k); Object.keys(o).forEach((a) => { if (+o[a] > 0) var1 = koy('kusak|' + a, { p: +o[a], t: +o[a] }) || var1; }); } }
        [['golge', 'dag_km_dj_hayvan'], ['tekne', 'dag_km_fr_tekne']].forEach((x) => { const o = oku(x[1]); Object.keys(o).forEach((a) => { if (o[a]) var1 = koy(x[0] + '|' + a, { v: o[a], t: 1 }) || var1; }); });
        if (var1) kyDepoYazYerel(A, d);
    }
    function cek() {
        const y = bekleyen; bekleyen = false; son = Date.now(); depo(); const once = ham;
        return Promise.resolve(kyDepoSenkron(A, () => kyDepoOku(A), y)).then(() => { depo(); if (ham !== once) dinleyen.forEach((f) => { try { f(); } catch (e) { } }); }).catch(() => { });
    }
    const acik = () => { const p = document.getElementById('karisik-platform'); return !!(p && p.style.display && p.style.display !== 'none') && !document.hidden; };
    window.kmKalici = {
        al: (tur, k) => depo()[tur + '|' + k] || null,
        hepsi: (tur) => { const d = depo(), r = {}, on = tur + '|'; Object.keys(d).forEach((k) => { if (k.indexOf(on) === 0 && d[k]) r[k.slice(on.length)] = d[k]; }); return r; },
        yaz: (tur, l) => { const d = Object.assign({}, depo()), t = Date.now(); Object.keys(l).forEach((k) => { const e = d[tur + '|' + k]; d[tur + '|' + k] = Object.assign({}, l[k], { t: Math.max(t, e ? e.t + 1 : 0) }); }); kyDepoYazYerel(A, d); bekleyen = true; clearTimeout(z); z = setTimeout(cek, 1200); },
        dinle: (f) => { dinleyen.push(f); }, cek, tohumla
    };
    tohumla(); cek(); setInterval(() => { if (acik() && Date.now() - son > ARA) cek(); }, 15000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - son > 10000) cek(); });
})();
