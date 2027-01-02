// ⚡ YARIŞMADA TOPLU SKOR GİRİŞİ — yt* (v700, 2027-01-02). Kullanıcı (yarışma skor penceresinin fotoğrafı): "Toplu giriş kısmını eklemeni
// istiyorum buraya, zaten vardı". Oyunlardaki toplu girişin (dagsk-km-toplu.js) aynı düzeni: bu seriyi bekleyen herkes tek ekranda, hedef
// sırasıyla; okları dolan sporcudan sıradakine kendiliğinden geçer. Kayıt uygulamanın kendi yolundan (yzGirisKaydet) tek tek geçer: karne,
// rekor, "son girişi düzelt" aynen çalışır. Yalnız süren serinin girilmemiş sporcuları; girilmiş skora dokunmaz.
(function () {
    'use strict';
    if (window.ytAc) return;
    const PAD = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'];
    const RENK = { X: '#ffd23f', 10: '#ffd23f', 9: '#ffd23f', 8: '#ef4444', 7: '#ef4444', 6: '#38a3e8', 5: '#38a3e8', 4: '#23262f', 3: '#23262f', 2: '#f4f4f5', 1: '#f4f4f5', M: '#64748b' };
    const stil = (v) => 'background:' + RENK[v] + ';color:' + (/^(X|10|9|2|1)$/.test(v) ? '#14161c' : '#fff');
    const kes = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const taslakA = () => 'dag_yz_toplu';
    let G = null;

    const seriNo = (d) => Math.min(d.seri, yzFormat(d).seri - 1);
    function taslakYaz() { if (G.tk) { try { const o = {}; G.l.forEach((x) => { if (x.ok.length) o[x.k] = { say: x.say, ok: x.ok }; }); if (Object.keys(o).length) localStorage.setItem(tkTaslakA, JSON.stringify({ gun: bugunISO(), o })); else localStorage.removeItem(tkTaslakA); } catch (e) { } return; } try { const o = {}; G.l.forEach((x) => { if (x.ok.length) o[x.k] = x.ok; }); if (Object.keys(o).length) localStorage.setItem(taslakA(), JSON.stringify({ id: G.id, seri: G.seri, o })); else localStorage.removeItem(taslakA()); } catch (e) { } }
    function taslakOku(d, s) { try { const x = JSON.parse(localStorage.getItem(taslakA()) || 'null'); return x && x.id === d.id && x.seri === s ? x.o : {}; } catch (e) { return {}; } }

    // v702 👥 takım maçı / düello: veri yzTkVeri'den, kayıt kmYarismaSeriKaydet'ten geçer. Sıra: önce bir takım, sonra öteki.
    const tkTaslakA = 'dag_yztk_toplu', tkSeriSay = (k) => { const i = k.indexOf('|'), sp = (turnuvaDB[k.slice(0, i)] || {})[k.slice(i + 1)]; return sp ? (sp.seriler || []).length : -1; };
    function ytTkAc() {
        const v = yzTkVeri(), B = yzTkBekleyenler(v); if (!B) return showToast('Süren bir maç yok.', 'info');
        const yari = {}; let secK = null;
        if (_kmYarismaAktifSporcuKey) { secK = _kmYarismaAktifSporcuKey; yari[secK] = _kmYarismaSeriGirisleri.slice(); }
        if (_yzTk.giris) { secK = _yzTk.giris.k; yari[secK] = _yzTk.giris.oklar.slice(); yzTkGirisKapat(); }
        _kmYarismaAktifSporcuKey = null; _kmYarismaSeriGirisleri = [];
        let T = {}; try { const x = JSON.parse(localStorage.getItem(tkTaslakA) || 'null'); if (x && x.gun === bugunISO()) T = x.o; } catch (e) { }
        const l = B.l.map((u) => { const say = tkSeriSay(u.k), t = T[u.k]; return { k: u.k, t: u.t, n: B.ok, say, ok: ((yari[u.k] || []).length ? yari[u.k] : t && t.say === say ? t.ok : []).slice(0, B.ok) }; });
        ekranAc({ tk: true, l, ad: B.ad, sec: !B.ek }, secK);
    }
    function ekranAc(g, secK) {
        ytKapat(); css(); const l = g.l, ilk = l.findIndex((x) => x.k === secK && x.ok.length < x.n), bos = l.findIndex((x) => x.ok.length < x.n);
        G = g; G.a = ilk >= 0 ? ilk : Math.max(0, bos);
        const e = document.createElement('div'); e.id = 'yt'; if (l.length > 12) e.className = 'cok'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Toplu skor girişi');
        e.innerHTML = '<div class="yt-ust"><b>⚡ Toplu gir <span>' + kes(G.ad) + '</span></b><div class="yt-n"></div><span class="yt-say"></span><button type="button" data-yt="kapat" aria-label="Kapat">✕</button></div><div class="yt-liste"></div>'
            + '<div class="yt-kim" aria-live="polite"></div><div class="yt-pad">' + PAD.map((v) => '<button type="button" data-v="' + v + '" style="' + stil(v) + '">' + v + '</button>').join('') + '<button type="button" class="ek" data-yt="sil">⌫ Sil</button><button type="button" class="ek" data-yt="atla">Atla ▸</button></div>'
            + '<div class="yt-alt"><small>Klavye: 1–9 · 0 = 10 · X · M · ⌫ siler · Enter kaydeder</small><button type="button" class="yt-kaydet" data-yt="kaydet"></button></div>';
        e.addEventListener('click', tik); const fs = document.fullscreenElement; (fs && fs !== document.documentElement ? fs : document.body).appendChild(e);
        window.addEventListener('keydown', tus, true); ciz();
    }
    function ytAc() {
        const o = yzOku(), d = o.durum; if (!d || d.asama !== 'tur') return showToast('Süren bir sıralama turu yok.', 'info');
        const s = seriNo(d), f = yzFormat(d), sira = yzHedefSirasi(o), bek = sira.filter((k) => !yzSkor(o, k)[s]);
        if (!bek.length) return showToast('Bu seride herkes girildi.', 'success');
        // tek tek girişte başlanmış oklar kaybolmasın
        const g = _yz.giris, yari = {}; let pencere = false, secK = null, secN = 0;
        if (g && !g.tip && !g.tamamEkrani) { pencere = true; if (g.seri === s && g.id === d.id && !g.duzeltme) { secK = g.k; secN = g.okSay || 0; if (g.oklar.length) yari[g.k] = g.oklar.slice(); } }
        else if (typeof _ym !== 'undefined' && _ym.k && _ym.oklar.length) { yari[_ym.k] = _ym.oklar.slice(); secK = _ym.k; }
        if (pencere) yzGirisKapat();
        try { ymOtoIptal(); _ym.oklar = []; _ym.yon = []; _ym.yer = null; _ym.secili = null; } catch (e) { }
        // bu seride girilenlerin hepsi 3 ok attıysa bekleyenler de 3 okla açılır (6 oklu turda)
        const u = sira.map((k) => (yzSkor(o, k)[s] || []).length).filter(Boolean), ortak = u.length && u.every((n) => n === u[0]) ? u[0] : 0, T = taslakOku(d, s);
        const l = bek.map((k) => { const n = (k === secK && secN) || (d.okK && d.okK[k]) || (f.ok === 6 && ortak) || yzOkSayiK(d, k); return { k, n, ok: (yari[k] || T[k] || []).slice(0, n) }; });
        ekranAc({ l, id: d.id, seri: s, ad: (s + 1) + '. seri', sec: f.ok === 6, pencere }, secK);
    }
    function ytKapat() { const e = document.getElementById('yt'); if (e) e.remove(); window.removeEventListener('keydown', tus, true); G = null; }
    function satir(x, j, h) {
        let b = ''; for (let i = 0; i < x.n; i++) { const v = x.ok[i]; b += v === undefined ? '<i></i>' : '<i class="d" data-o="' + i + '" title="Dokun: sil" style="' + stil(v) + '">' + v + '</i>'; }
        return '<div class="yt-s' + (j === G.a ? ' a' : '') + (x.n > 3 ? ' alti' : '') + (x.ok.length === x.n ? ' tam' : x.ok.length ? ' eksik' : '') + '" data-j="' + j + '">' + (G.tk ? '<span class="tr" style="background:' + kes(x.t.renk) + '"></span>' : '<span class="h">' + kes(h[x.k] || '') + '</span>') + '<span class="ad">' + kes(yzKisaAd(yzKAd(x.k))) + '</span><span class="ok">' + b + '</span><span class="t">' + (x.ok.length ? yzTop(x.ok) : '') + '</span></div>';
    }
    function ciz() {
        const e = document.getElementById('yt'); if (!e || !G) return; const L = e.querySelector('.yt-liste'), h = (yzOku().durum || {}).hedefler || {}, y = L.scrollTop;
        L.innerHTML = G.l.map((x, j) => (G.tk && (!j || G.l[j - 1].t !== x.t) ? '<div class="yt-tk" style="--tr:' + kes(x.t.renk) + '">' + kes(x.t.ad) + '</div>' : '') + satir(x, j, h)).join(''); L.scrollTop = y;
        const tam = G.l.filter((x) => x.ok.length === x.n).length, eksik = G.l.filter((x) => x.ok.length && x.ok.length < x.n).length, x = G.l[G.a];
        e.querySelector('.yt-say').textContent = tam + ' / ' + G.l.length;
        if (G.sec) e.querySelector('.yt-n').innerHTML = [3, 6].map((n) => '<button type="button" data-n="' + n + '"' + (G.l.every((z) => z.n === n) ? ' class="s" aria-pressed="true"' : '') + '>' + n + ' ok</button>').join('');
        e.querySelector('.yt-kim').innerHTML = '<b>' + kes(yzKAd(x.k)) + '</b> ' + (x.ok.length < x.n ? (x.ok.length + 1) + '. ok' : 'tamam');
        const g = e.querySelector('.yt-kaydet'); g.disabled = !tam || !!eksik; g.textContent = eksik ? eksik + ' sporcunun oku eksik' : tam ? '💾 ' + tam + ' sporcuyu kaydet' : 'Okları gir';
        e.querySelectorAll('[data-v]').forEach((b) => { b.disabled = x.ok.length >= x.n; });
        const el = L.querySelector('[data-j="' + G.a + '"]'); if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }
    function ileri() { for (let a = 1; a < G.l.length; a++) { const j = (G.a + a) % G.l.length, z = G.l[j]; if (z.ok.length < z.n && !(j < G.a && !z.ok.length)) { G.a = j; return; } } }
    function gir(v) { const x = G.l[G.a]; if (x.ok.length >= x.n) return; x.ok.push(v); if (x.ok.length === x.n) ileri(); taslakYaz(); ciz(); }
    function sil() { let x = G.l[G.a]; if (!x.ok.length && G.a > 0) { G.a--; x = G.l[G.a]; } x.ok.pop(); taslakYaz(); ciz(); }
    function tik(e) {
        e.stopPropagation(); const o = e.target.closest('[data-o]'), s = e.target.closest('[data-j]'), v = e.target.closest('[data-v]'), n = e.target.closest('[data-n]'), b = e.target.closest('[data-yt]');
        if (v) return gir(v.dataset.v);
        if (s) { G.a = +s.dataset.j; if (o) { G.l[G.a].ok.splice(+o.dataset.o, 1); taslakYaz(); } return ciz(); }
        if (n) { const m = +n.dataset.n; G.l.forEach((x) => { x.n = m; x.ok.length = Math.min(x.ok.length, m); }); const i = G.l.findIndex((x) => x.ok.length < x.n); if (G.l[G.a].ok.length >= m && i >= 0) G.a = i; taslakYaz(); return ciz(); }
        if (!b) return; const k = b.dataset.yt;
        if (k === 'kapat') return ytKapat(); if (k === 'sil') return sil(); if (k === 'kaydet') return kaydet();
        if (k === 'atla') { G.a = Math.min(G.l.length - 1, G.a + 1); ciz(); }
    }
    function tus(e) {
        if (!G || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; let y = true;
        if (/^[1-9]$/.test(k)) gir(k); else if (k === '0') gir('10'); else if (/^x$/i.test(k)) gir('X'); else if (/^m$/i.test(k)) gir('M'); else if (k === 'Backspace') sil(); else if (k === 'Escape') ytKapat();
        else if (k === 'Enter') { const g = document.querySelector('#yt .yt-kaydet'); if (g && !g.disabled) kaydet(); } else if (k === 'ArrowDown') { G.a = Math.min(G.l.length - 1, G.a + 1); ciz(); } else if (k === 'ArrowUp') { G.a = Math.max(0, G.a - 1); ciz(); } else y = false;
        if (y) { e.preventDefault(); e.stopImmediatePropagation(); }
    }
    function tkKaydet() {
        const l = G.l.filter((x) => x.ok.length === x.n); if (!l.length) return;
        // maç bu arada bitmiş / tur değişmiş olabilir: yalnız hâlâ bu seriyi bekleyen sporcular yazılır
        const B = yzTkBekleyenler(yzTkVeri()), bek = B ? B.l.map((u) => u.k) : [], yeni = l.filter((x) => tkSeriSay(x.k) === x.say && bek.indexOf(x.k) >= 0), baska = l.length - yeni.length;
        const limit = [], yaz = (is) => {
            const cz = window.kmYarismaCiz, kt = window.kmYarismaMacTamamlanmaKontrolEt, oi = window.onayIste;
            window.kmYarismaCiz = window.kmYarismaMacTamamlanmaKontrolEt = function () { }; window.onayIste = (m, cb) => { limit.push(cb); };
            try { is(); } finally { window.kmYarismaCiz = cz; window.kmYarismaMacTamamlanmaKontrolEt = kt; window.onayIste = oi; }
            _kmYarismaAktifSporcuKey = null; _kmYarismaSeriGirisleri = [];
            kmYarismaMacTamamlanmaKontrolEt(); kmYarismaCiz(); _yzTk.imza = ''; yzTkCiz();
        };
        const bitir = () => { const olan = yeni.filter((x) => tkSeriSay(x.k) > x.say).length; showToast('⚡ ' + olan + ' sporcu kaydedildi' + (baska ? ', ' + baska + ' sporcu zaten girilmişti' : ''), olan ? 'success' : 'info'); };
        yaz(() => yeni.forEach((x) => { _kmYarismaAktifSporcuKey = x.k; _kmYarismaOkSayisi = x.n; _kmYarismaSeriGirisleri = x.ok.slice(); kmYarismaSeriKaydet(); }));
        // günlük seri sınırı dolanlar için tek soru; "hayır" denirse okları taslakta kalır
        G.l.forEach((x) => { if (tkSeriSay(x.k) !== x.say) x.ok = []; }); taslakYaz(); ytKapat();
        if (!limit.length) return bitir();
        const cbs = limit.splice(0);
        onayIste(cbs.length + ' sporcunun günlük seri sınırı doldu.<br><br>Sınırı uzatıp skorlarını kaydedeyim mi?', () => { yaz(() => cbs.forEach((f) => f())); try { localStorage.removeItem(tkTaslakA); } catch (e) { } bitir(); }, 'Kaydet');
    }
    function kaydet() {
        if (!G) return; if (G.tk) return tkKaydet(); const l = G.l.filter((x) => x.ok.length === x.n), id = G.id, seri = G.seri, pencere = G.pencere, d = yzOku().durum;
        if (!l.length) return;
        if (!d || d.id !== id) { ytKapat(); return showToast('Tur değişmiş, skorlar kaydedilmedi.', 'error'); }
        // bu arada başka cihazdan girilen skorun üstüne yazma
        const o0 = yzOku(), yeni = l.filter((x) => !yzSkor(o0, x.k)[seri]), baska = l.length - yeni.length;
        const fark = yeni.filter((x) => x.n !== yzOkSayiK(d, x.k));
        if (fark.length) yzGuncelle((o) => { const f = yzFormat(o.durum); o.durum.okK = Object.assign({}, o.durum.okK); fark.forEach((x) => { if (x.n === f.ok) delete o.durum.okK[x.k]; else o.durum.okK[x.k] = x.n; }); });
        // tek tek kayıt; ekran ve TV en sonda bir kez çizilir, yalnız uyarılar gösterilir
        const sir = _yz.siradaki, cz = window.yzCiz, tv = window.yzTvCiz, ts = window.showToast, uyari = [];
        _yz.siradaki = false; window.yzCiz = window.yzTvCiz = function () { }; window.showToast = (m, t) => { if (t === 'error' || /işlenemedi/.test(m)) uyari.push([m, t]); };
        try { yeni.forEach((x) => { _yz.giris = { k: x.k, seri, id, oklar: x.ok.slice(), okSay: x.n, konumlar: x.ok.map(() => null), duzeltme: false }; yzGirisKaydet(); }); }
        finally { _yz.siradaki = sir; _yz.giris = null; window.yzCiz = cz; window.yzTvCiz = tv; window.showToast = ts; }
        const son = yzOku(), olan = yeni.filter((x) => yzSkor(son, x.k)[seri]).length;
        G.l.forEach((x) => { if (yzSkor(son, x.k)[seri]) x.ok = []; }); taslakYaz(); ytKapat();
        if ((pencere || _yz.tv) && sir && !yzHedefSirasi(son).some((k) => !yzSkor(son, k)[seri])) _yz.giris = { tamamEkrani: true, seri, id, oklar: [] };
        yzGirisCiz(); yzCiz(); if (_yz.tv) yzTvCiz();
        showToast('⚡ ' + olan + ' sporcu kaydedildi' + (baska ? ', ' + baska + ' sporcu zaten girilmişti' : ''), 'success'); uyari.forEach((u) => showToast(u[0], u[1]));
    }
    function css() {
        if (document.getElementById('yt-css')) return; const s = document.createElement('style'); s.id = 'yt-css';
        s.textContent = `
#yt{position:fixed;inset:0;z-index:2147483000;background:#0b0e18;color:#fff;display:flex;flex-direction:column;gap:10px;padding:calc(12px + env(safe-area-inset-top,0px)) max(14px,2vw) calc(12px + env(safe-area-inset-bottom,0px));font-family:Archivo,system-ui,sans-serif}
#yt *{box-sizing:border-box}#yt button{font:inherit;font-weight:800;cursor:pointer;border:0;color:#fff;transform:none!important}
.yt-ust{display:flex;align-items:center;gap:14px;white-space:nowrap}.yt-ust b{font-size:clamp(19px,2vw,28px);color:#fff}.yt-ust b span{color:#a3acc2;font-weight:700;margin-left:6px}.yt-say{margin-left:auto;font-weight:800;font-size:clamp(16px,1.6vw,22px);color:#ffd23f;font-variant-numeric:tabular-nums}.yt-ust>button{width:46px;height:46px;border-radius:13px;background:#1d2334;font-size:20px}
.yt-n{display:flex;gap:6px}.yt-n button{min-height:44px;padding:0 16px;border-radius:12px;background:#1d2334;font-size:16px}.yt-n button.s{background:#ffd23f;color:#14161c!important}
.yt-liste{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr));gap:8px;align-content:start}#yt.cok .yt-liste{grid-template-columns:repeat(auto-fill,minmax(min(100%,350px),1fr));gap:6px}
.yt-s{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:14px;background:#161b2a;border:2px solid transparent;cursor:pointer;min-width:0}#yt.cok .yt-s{padding:4px 8px}.yt-s.a{border-color:#ffd23f;background:#262b3d}.yt-s.tam{background:#12301f}.yt-s.eksik:not(.a){border-color:#fb923c}
.yt-s .h{flex:none;min-width:42px;height:38px;padding:0 6px;border-radius:10px;background:#2b3350;display:grid;place-items:center;font-weight:900;font-size:17px}.yt-s .ad{flex:1;min-width:0;font-weight:800;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yt-s .t{flex:none;width:30px;text-align:right;font-weight:900;font-size:19px;color:#ffd23f;font-variant-numeric:tabular-nums}
.yt-s .ok{display:flex;gap:5px;flex:none}.yt-s .ok i{width:38px;height:38px;border-radius:10px;border:2px dashed #3a4258;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:18px}.yt-s .ok i.d{border:1px solid #ffffff30}.yt-s.alti .ok{gap:3px}.yt-s.alti .ok i{width:30px;height:34px;font-size:15px;border-radius:8px}
.yt-tk{grid-column:1/-1;color:var(--tr);font-weight:900;font-size:clamp(17px,1.5vw,22px);margin-top:4px}.yt-s .tr{flex:none;width:8px;height:38px;border-radius:5px}
.yt-kim{font-size:clamp(17px,1.7vw,24px);font-weight:700;color:#cbd5e1}.yt-kim b{color:#ffd23f}
.yt-pad{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:7px}.yt-pad button{min-height:clamp(54px,9vh,84px);border-radius:14px;font-size:clamp(20px,2.1vw,32px)!important}.yt-pad button:disabled{opacity:.35}.yt-pad .ek{background:#1d2334;font-size:clamp(13px,1.1vw,17px)!important}
.yt-alt{display:flex;align-items:center;gap:12px;justify-content:space-between}.yt-alt small{color:#a3acc2;font-size:14px}.yt-kaydet{min-height:56px;padding:0 28px;border-radius:16px;background:#22c55e;color:#04140a!important;font-size:clamp(17px,1.6vw,23px)!important}.yt-kaydet:disabled{background:#2a3146;color:#cbd5e1!important;cursor:default}
@media (max-width:760px){#yt{padding:calc(10px + env(safe-area-inset-top,0px)) 10px calc(10px + env(safe-area-inset-bottom,0px));gap:8px}.yt-ust{gap:7px}.yt-ust b{font-size:16px}.yt-ust b span{margin-left:2px;font-size:14px}.yt-say{font-size:15px}.yt-n{gap:4px}.yt-n button{padding:0 9px;font-size:14px}.yt-liste,#yt.cok .yt-liste{grid-template-columns:minmax(0,1fr)}.yt-pad{grid-template-columns:repeat(6,minmax(0,1fr))}.yt-pad .ek{grid-column:span 3;min-height:44px!important}.yt-pad button{min-height:50px}.yt-alt small{display:none}.yt-kaydet{flex:1}.yt-s{gap:7px}.yt-s .ad{font-size:16px}.yt-s .h{min-width:34px;font-size:15px}.yt-s.alti .ok i{width:25px;height:32px;font-size:13px}.yt-s .t{width:26px;font-size:16px}}`;
        document.head.appendChild(s);
    }
    window.ytAc = ytAc; window.ytTkAc = ytTkAc; window.ytKapat = ytKapat;
})();
