// ⚡ TOPLU SKOR GİRİŞİ — kt* (v644, 2026-12-27). Kullanıcı (Dedektif oynanırken, kalabalık sınıf): "skorları girerken çok zaman geçiyor".
// Neden: her seriden sonra pad, oyunun canlandırması bitene kadar kilitli (dedektifte ~6 sn + görev + kartlar). Burada bütün çocukların okları
// tek ekranda art arda girilir (üç ok dolunca sıradaki çocuğa kendiliğinden geçer, klavye de çalışır). "Oyuna gönder" deyince:
//   1) skorların HEPSİ hemen gerçek kayda yazılır (_skorKaydetCekirdek) — sayfa kapansa da skor kaybolmaz;
//   2) seriler oyunda sırayla ve hızlı oynatılır: her seri için window._kmTopluSonuc (hazır kayıt) ile kmOyunIlerlet çağrılır, ikinci kez yazılmaz.
// Hız: oynatma sırasında setTimeout / performance.now / requestAnimationFrame zamanı _hiz kat hızlı akar (Date.now ve setInterval'a dokunulmaz:
// kayıt saatleri ve ders sayacı doğru kalır). Oynatma bitince hız 1'e döner. window._kmToplu = { kalan } iken: büyük an + spiker (an.js),
// kalkan görevi (gerilim.js), dedektif görevi (son seri hariç) atlanır. Oyun karar beklerse (window.kmTopluDur[tema]() bir cümle döndürürse) durur.
(function () {
    'use strict';
    if (window.ktAc) return;
    const PAD = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'];
    const RENK = { X: '#ffd23f', 10: '#ffd23f', 9: '#ffd23f', 8: '#ef4444', 7: '#ef4444', 6: '#38a3e8', 5: '#38a3e8', 4: '#23262f', 3: '#23262f', 2: '#f4f4f5', 1: '#f4f4f5', M: '#64748b' };
    const koyu = (v) => /^(X|10|9|2|1)$/.test(v);
    const kes = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    let G = null, O = null; // G giriş ekranı · O oynatma

    /* ---------------------------------------------------------------- zaman */
    let _hiz = 1, _kuruldu = false, _t0 = 0, _s0 = 0;
    const gT = window.setTimeout, gR = window.requestAnimationFrame, gP = performance.now.bind(performance);
    const olcek = (g) => _s0 + (g - _t0) * _hiz;
    function hizAyarla(h) {
        const n = gP(); if (!_kuruldu) {
            if (h === 1) return; _kuruldu = true; _t0 = _s0 = n;
            performance.now = () => olcek(gP());
            window.requestAnimationFrame = (f) => gR.call(window, (t) => f(olcek(t)));
            window.setTimeout = function (f, ms) { const a = Array.prototype.slice.call(arguments, 2); return gT.apply(window, [f, (+ms || 0) / _hiz].concat(a)); };
        }
        _s0 = olcek(n); _t0 = n; _hiz = h;
    }

    /* ---------------------------------------------------------------- giriş */
    const taslakA = () => 'dag_km_toplu_' + ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) || 'varsayilan');
    const kim = (s) => s.g + '|' + s.ad;
    function taslakYaz() { try { const o = {}; G.l.forEach((x) => { if (x.ok.length) o[kim(x.s)] = x.ok; }); if (Object.keys(o).length) localStorage.setItem(taslakA(), JSON.stringify({ t: Date.now(), n: G.n, o })); else localStorage.removeItem(taslakA()); } catch (e) { } }
    function taslakOku() { try { const x = JSON.parse(localStorage.getItem(taslakA()) || 'null'); return x && Date.now() - x.t < 3600000 && x.n === _kmOyunOkSayisi ? x.o : {}; } catch (e) { return {}; } }
    function uygunMu() {
        if (_kmOyunAktifTema === 'arena' || _kmOyunAktifTema === 'kehanet') return false; // düello sırası / önce tahmin
        if (typeof ozdHareketModu === 'function' && ozdHareketModu()) return false;
        return (_kmOyunRosterCache || []).length >= 2;
    }
    function ktAc() {
        if (O) return; if (!uygunMu()) return showToast('Bu oyunda skorlar tek tek girilir.', 'info');
        if (_kmOyunKilit) return showToast('Atış oynanıyor, bitince aç.', 'info');
        ktKapat(); css(); const r = _kmOyunRosterCache, n = r.length, T = taslakOku();
        const l = r.map((_, a) => (_kmOyunAktifIndex + a) % n).filter((i) => turnuvaDB[r[i].g] && turnuvaDB[r[i].g][r[i].ad]).map((i) => ({ i, s: r[i], ok: (T[kim(r[i])] || []).slice(0, _kmOyunOkSayisi) }));
        G = { l, n: _kmOyunOkSayisi, a: 0, tema: _kmOyunAktifTema };
        // tek seri girişine başlanmışsa oklar kaybolmasın
        if (_kmOyunSeriGirisleri.length && l[0] && l[0].i === _kmOyunAktifIndex && !l[0].ok.length) l[0].ok = _kmOyunSeriGirisleri.slice();
        const ilk = l.findIndex((x) => x.ok.length < G.n); G.a = ilk < 0 ? 0 : ilk;
        const d = document.createElement('div'); d.id = 'kt'; d.className = l.length > 12 ? 'cok' : ''; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Toplu skor girişi');
        d.innerHTML = '<div class="kt-ust"><b>⚡ Toplu skor girişi</b><span class="kt-say"></span><button type="button" data-kt="kapat" aria-label="Kapat">✕</button></div><div class="kt-liste"></div>'
            + '<div class="kt-kim" aria-live="polite"></div><div class="kt-pad">' + PAD.map((v) => '<button type="button" data-v="' + v + '" style="background:' + RENK[v] + ';color:' + (koyu(v) ? '#14161c' : '#fff') + '">' + v + '</button>').join('') + '<button type="button" class="ek" data-kt="sil">⌫ Sil</button><button type="button" class="ek" data-kt="atla">Atmadı ▸</button></div>'
            + '<div class="kt-alt"><small>Klavye: 1–9 · 0 = 10 · X · M · ⌫ siler · Enter gönderir</small><button type="button" class="kt-gonder" data-kt="gonder"></button></div>';
        d.addEventListener('click', tik); (document.getElementById('km-oyun-wrap') || document.body).appendChild(d);
        document.addEventListener('keydown', tus, true); ciz(true);
    }
    function ktKapat() { const d = document.getElementById('kt'); if (d) d.remove(); document.removeEventListener('keydown', tus, true); G = null; }
    function satir(x, j) {
        let h = ''; for (let k = 0; k < G.n; k++) { const v = x.ok[k]; h += v === undefined ? '<i></i>' : '<i class="d" data-o="' + k + '" title="Dokun: sil" style="background:' + RENK[v] + ';color:' + (koyu(v) ? '#14161c' : '#fff') + '">' + v + '</i>'; }
        return '<div class="kt-s' + (j === G.a ? ' a' : '') + (x.ok.length === G.n ? ' tam' : x.ok.length ? ' eksik' : '') + '" data-j="' + j + '"><span class="av" style="background:' + kmOyunRenk(G.tema, x.i) + '">' + kmOyunAvatarHTML(x.s) + '</span><span class="ad">' + kes(kmOyunIlkAd(x.s.ad)) + '</span><span class="ok">' + h + '</span></div>';
    }
    function ciz(ilk) {
        const d = document.getElementById('kt'); if (!d || !G) return; const L = d.querySelector('.kt-liste');
        if (ilk) L.innerHTML = G.l.map(satir).join(''); else G.l.forEach((x, j) => { const y = satir(x, j); if (x._h !== y) { const t = document.createElement('div'); t.innerHTML = y; L.children[j].replaceWith(t.firstChild); x._h = y; } });
        if (ilk) G.l.forEach((x, j) => { x._h = satir(x, j); });
        const tam = G.l.filter((x) => x.ok.length === G.n).length, eksik = G.l.filter((x) => x.ok.length && x.ok.length < G.n).length, x = G.l[G.a];
        d.querySelector('.kt-say').textContent = tam + ' / ' + G.l.length + ' çocuk';
        d.querySelector('.kt-kim').innerHTML = x ? '<b>' + kes(kmOyunIlkAd(x.s.ad)) + '</b> ' + (x.ok.length < G.n ? (x.ok.length + 1) + '. ok' : 'tamam') : '';
        const g = d.querySelector('.kt-gonder'); g.disabled = !tam || !!eksik; g.textContent = eksik ? eksik + ' çocuğun oku eksik' : tam ? '▶ ' + tam + ' seriyi oyuna gönder' : 'Okları gir';
        d.querySelectorAll('[data-v]').forEach((b) => { b.disabled = !x || x.ok.length >= G.n; });
        const el = L.children[G.a]; if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
    }
    function gir(v) { const x = G.l[G.a]; if (!x || x.ok.length >= G.n) return; x.ok.push(v); try { sesCal(v === 'M' ? 200 : 520 + kmOyunDegerSayi(v) * 30, .04); } catch (e) { } if (x.ok.length === G.n) ileri(); taslakYaz(); ciz(); }
    // sıradaki boş/eksik çocuk; yoksa yerinde kal
    function ileri() { for (let a = 1; a < G.l.length; a++) { const j = (G.a + a) % G.l.length; if (G.l[j].ok.length < G.n && !(j < G.a && !G.l[j].ok.length)) { G.a = j; return; } } }
    function sil() { let x = G.l[G.a]; if (!x) return; if (!x.ok.length && G.a > 0) { G.a--; x = G.l[G.a]; } x.ok.pop(); taslakYaz(); ciz(); }
    function tik(e) {
        e.stopPropagation(); const o = e.target.closest('[data-o]'), s = e.target.closest('[data-j]'), v = e.target.closest('[data-v]'), b = e.target.closest('[data-kt]');
        if (v) return gir(v.dataset.v);
        if (s) { G.a = +s.dataset.j; if (o) { G.l[G.a].ok.splice(+o.dataset.o, 1); taslakYaz(); } return ciz(); }
        if (!b) return; const k = b.dataset.kt;
        if (k === 'kapat') return ktKapat(); if (k === 'sil') return sil(); if (k === 'gonder') return gonder();
        if (k === 'atla') { G.l[G.a].ok = []; G.a = Math.min(G.l.length - 1, G.a + 1); taslakYaz(); ciz(); }
    }
    function tus(e) {
        if (!G || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key; let y = true;
        if (/^[1-9]$/.test(k)) gir(k); else if (k === '0') gir('10'); else if (/^x$/i.test(k)) gir('X'); else if (/^m$/i.test(k)) gir('M'); else if (k === 'Backspace') sil(); else if (k === 'Escape') ktKapat();
        else if (k === 'Enter') { const g = document.querySelector('#kt .kt-gonder'); if (g && !g.disabled) gonder(); } else if (k === 'ArrowDown') { G.a = Math.min(G.l.length - 1, G.a + 1); ciz(); } else if (k === 'ArrowUp') { G.a = Math.max(0, G.a - 1); ciz(); } else y = false;
        if (y) { e.preventDefault(); e.stopPropagation(); }
    }
    function gonder() {
        if (!G) return; const l = G.l.filter((x) => x.ok.length === G.n), dolu = [], sira = [];
        if (!l.length || _kmOyunKilit) return;
        l.forEach((x) => {
            const r = _skorKaydetCekirdek(x.s.g, x.s.ad, x.ok.map((v) => ({ puan: v })));
            if (r.ok) { sira.push({ s: x.s, ok: x.ok.slice(), sonuc: r }); x.ok = []; } else if (r.sebep === 'limit-doldu') dolu.push(x);
        });
        taslakYaz();
        const oyna = () => { ktKapat(); if (sira.length) oynat(sira); };
        if (dolu.length) {
            // günlük seri sınırı dolanlar: bir kez sorulur; vazgeçilirse girilen oklar taslakta durur, ötekiler oynar
            const adlar = dolu.map((x) => kmOyunIlkAd(x.s.ad)).join(', '); let bir = false; oyna();
            onayIste(kes(adlar) + ' için günlük seri sınırı doldu.<br><br>Sınırı uzatıp skorlarını kaydedeyim mi?', () => {
                if (bir) return; bir = true; const ek = [];
                dolu.forEach((x) => { const sp = turnuvaDB[x.s.g][x.s.ad]; sp.devamModu = true; sp.lastModified = Date.now(); const ok = x._ok; const r = _skorKaydetCekirdek(x.s.g, x.s.ad, ok.map((v) => ({ puan: v }))); if (r.ok) ek.push({ s: x.s, ok, sonuc: r }); });
                try { localStorage.removeItem(taslakA()); } catch (e) { }
                if (O) O.l.push(...ek); else oynat(ek);
            }, 'Uzat ve kaydet');
            dolu.forEach((x) => { x._ok = x.ok.slice(); });
        } else oyna();
    }

    /* ---------------------------------------------------------------- oynatma */
    const HIZ = [1, 2, 4];
    function oynat(l) {
        const oto = l.length > 8 ? 4 : 2; let h = oto; try { h = +localStorage.getItem('dag_km_toplu_hiz') || oto; } catch (e) { }
        O = { l, k: 0, h: HIZ.indexOf(h) < 0 ? 2 : h, dur: false, tema: _kmOyunAktifTema, bek: 0, gec: '' }; window._kmToplu = { kalan: l.length };
        _kmOyunSeriGirisleri = []; _kmOyunSeriKonumlari = []; hizAyarla(O.h); serit(); adim();
    }
    function mesgul() {
        if (_kmOyunKilit) return true; if (document.querySelector('.gr-perde,.gr-ust')) return true;
        try { if (typeof grMesgul === 'function' && grMesgul()) return true; } catch (e) { }
        try { const f = (window.kmTopluMesgul || {})[O.tema]; if (f && f()) return true; } catch (e) { }
        return false;
    }
    function kararMi() { const f = (window.kmTopluDur || {})[O.tema]; try { return (f && f()) || ''; } catch (e) { return ''; } }
    function adim() {
        if (!O) return; gT(adim, 120);
        if (_kmOyunAktifTema !== O.tema || !document.getElementById('km-oyun-dok')) return bitir(true);
        if (mesgul()) { O.bos = 0; serit(); return; }
        if (O.k >= O.l.length) return bitir();
        const c = kararMi(); if (!c) O.gec = ''; if (c && O.gec !== c) { O.karar = c; O.bos = 0; serit(); return; } O.karar = '';
        if (O.dur) return serit();
        if ((O.bos = (O.bos || 0) + 1) < 4) return; O.bos = 0; // iki seri arası kısa nefes
        const x = O.l[O.k], i = _kmOyunRosterCache.findIndex((s) => s.g === x.s.g && s.ad === x.s.ad); O.k++; window._kmToplu.kalan = O.l.length - O.k;
        if (i < 0) return;
        const n = _kmOyunOkSayisi; _kmOyunOkSayisi = x.ok.length; if (i !== _kmOyunAktifIndex) kmOyunSporcuSec(i);
        _kmOyunSeriGirisleri = x.ok.slice(); _kmOyunSeriKonumlari = []; window._kmTopluSonuc = x.sonuc;
        try { kmOyunSlotlariCiz(); kmOyunIlerlet(); } catch (e) { console.warn('toplu', e); _kmOyunKilit = false; } finally { window._kmTopluSonuc = null; _kmOyunOkSayisi = n; }
        serit();
    }
    function bitir(yarim) {
        const kalan = O.l.length - O.k; O = null; window._kmToplu = null; hizAyarla(1);
        const e = document.getElementById('kt-serit'); if (e) e.remove(); const d = document.getElementById('km-oyun-dok'); if (d) d.classList.remove('kt-oynuyor');
        try { kmOyunSlotlariCiz(); kmOyunPadCiz(); kmOyunDokOtomatikAc(); } catch (x) { }
        if (yarim && kalan) showToast('Skorların hepsi kayıtlı. Oyun değiştiği için ' + kalan + ' seri oyuna işlenmedi.', 'warning');
    }
    function serit() {
        const d = document.getElementById('km-oyun-dok'); if (!d || !O) return; d.classList.add('kt-oynuyor');
        let e = document.getElementById('kt-serit'); if (!e) { e = document.createElement('div'); e.id = 'kt-serit'; e.innerHTML = '<div class="u"><b></b><span></span></div><div class="c"><i></i></div><p></p><div class="d"><button type="button" data-s="dur"></button><button type="button" data-s="hiz"></button></div>'; d.appendChild(e);
            e.onclick = (ev) => { const b = ev.target.closest('[data-s]'); if (!b || !O) return; ev.stopPropagation(); if (b.dataset.s === 'hiz') { O.h = HIZ[(HIZ.indexOf(O.h) + 1) % HIZ.length]; hizAyarla(O.h); try { localStorage.setItem('dag_km_toplu_hiz', String(O.h)); } catch (x) { } } else if (O.karar) { O.gec = O.karar; O.karar = ''; } else O.dur = !O.dur; serit(); }; }
        const y = (el, t) => { if (el.textContent !== t) el.textContent = t; }, su = O.l[Math.max(0, O.k - 1)], sn = O.l[O.k];
        y(e.querySelector('.u b'), O.k ? kmOyunIlkAd(su.s.ad) + '  ' + su.ok.join(' ') : 'Başlıyor'); y(e.querySelector('.u span'), O.k + ' / ' + O.l.length);
        e.querySelector('.c i').style.width = O.k / O.l.length * 100 + '%'; e.classList.toggle('karar', !!O.karar);
        y(e.querySelector('p'), O.karar || (sn ? 'Sırada: ' + kmOyunIlkAd(sn.s.ad) : 'Son seri') + ' · skorlar kaydedildi');
        y(e.querySelector('[data-s="dur"]'), O.karar || O.dur ? '▶ Devam' : '⏸ Durdur'); y(e.querySelector('[data-s="hiz"]'), '⏩ Hız ' + O.h + '×');
    }

    function css() {
        if (document.getElementById('kt-css')) return; const s = document.createElement('style'); s.id = 'kt-css';
        s.textContent = `
body:has(#kt) #ozd-dinlen{display:none!important}#kt{position:fixed;inset:0;z-index:100000;background:#0b0e18;color:#fff;display:flex;flex-direction:column;gap:10px;padding:12px max(14px,2vw) calc(12px + env(safe-area-inset-bottom,0px));font-family:Archivo,system-ui,sans-serif}
#kt *{box-sizing:border-box}#kt button{font:inherit;font-weight:800;cursor:pointer;border:0;color:#fff;transform:none!important}
.kt-ust{display:flex;align-items:center;gap:14px}.kt-ust b{font-size:clamp(19px,2vw,28px)}.kt-say{margin-left:auto;font-weight:800;font-size:clamp(16px,1.6vw,22px);color:#ffd23f;font-variant-numeric:tabular-nums}.kt-ust button{width:46px;height:46px;border-radius:13px;background:#1d2334;font-size:20px}
.kt-liste{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:8px;align-content:start}#kt.cok .kt-liste{grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:6px}
.kt-s{display:flex;align-items:center;gap:10px;padding:7px 10px;border-radius:14px;background:#161b2a;border:2px solid transparent;cursor:pointer;min-width:0}#kt.cok .kt-s{padding:4px 8px}.kt-s.a{border-color:#ffd23f;background:#262b3d}.kt-s.tam{background:#12301f}.kt-s.eksik:not(.a){border-color:#fb923c}
.kt-s .av{width:38px;height:38px;flex:none;border-radius:50%;overflow:hidden;display:grid;place-items:center;font-weight:800}.kt-s .av img,.kt-s .av svg{width:100%;height:100%;object-fit:cover}
.kt-s .ad{flex:1;min-width:0;font-weight:800;font-size:19px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.kt-s .ok{display:flex;gap:5px;flex:none}.kt-s .ok i{width:38px;height:38px;border-radius:10px;border:2px dashed #3a4258;display:grid;place-items:center;font-style:normal;font-weight:900;font-size:18px}.kt-s .ok i.d{border:1px solid #ffffff30}
.kt-kim{font-size:clamp(17px,1.7vw,24px);font-weight:700;color:#cbd5e1}.kt-kim b{color:#ffd23f}
.kt-pad{display:grid;grid-template-columns:repeat(14,minmax(0,1fr));gap:7px}.kt-pad button{min-height:clamp(54px,9vh,84px);border-radius:14px;font-size:clamp(20px,2.1vw,32px)!important}.kt-pad button:disabled{opacity:.35}.kt-pad .ek{background:#1d2334;font-size:clamp(13px,1.1vw,17px)!important}
.kt-alt{display:flex;align-items:center;gap:12px;justify-content:space-between}.kt-alt small{color:#a3acc2;font-size:14px}.kt-gonder{min-height:56px;padding:0 28px;border-radius:16px;background:#22c55e;color:#04140a!important;font-size:clamp(17px,1.6vw,23px)!important}.kt-gonder:disabled{background:#2a3146;color:#cbd5e1!important;cursor:default}
#km-oyun-dok.kt-oynuyor .km-oyun-dok-icerik,#km-oyun-dok.kt-oynuyor .km-oyun-dok-ust,#km-oyun-dok.kt-oynuyor .km-oyun-dok-ayar-menu{display:none!important}
#kt-serit{padding:12px 14px;display:grid;gap:8px;color:#fff;font-family:Archivo,system-ui,sans-serif;min-width:270px}#kt-serit .u{display:flex;justify-content:space-between;gap:12px;font-size:18px;font-weight:800;white-space:nowrap}#kt-serit .u span{color:#ffd23f}#kt-serit .c{height:7px;border-radius:9px;background:#ffffff24;overflow:hidden}#kt-serit .c i{display:block;height:100%;background:#22c55e;transition:width .3s}
#kt-serit p{margin:0;font-size:14px;font-weight:700;color:#d5dbea}#kt-serit.karar p{color:#ffd23f;font-size:17px}#kt-serit .d{display:grid;grid-template-columns:1fr 1fr;gap:8px}#kt-serit button{min-height:44px;border:0;border-radius:12px;background:#ffffff1f;color:#fff;font:800 15px Archivo,system-ui,sans-serif;cursor:pointer}#kt-serit.karar [data-s=dur]{background:#22c55e;color:#04140a}
@media (max-width:760px){#kt{padding:10px;gap:8px}.kt-liste,#kt.cok .kt-liste{grid-template-columns:minmax(0,1fr)}.kt-pad{grid-template-columns:repeat(6,minmax(0,1fr))}.kt-pad .ek{grid-column:span 3;min-height:44px!important}.kt-pad button{min-height:50px}.kt-alt small{display:none}.kt-gonder{flex:1}}`;
        document.head.appendChild(s);
    }
    css(); window.ktAc = ktAc; window.ktKapat = ktKapat; window.ktUygunMu = uygunMu; window.ktDurum = () => ({ G: G && { a: G.a, l: G.l.map((x) => [x.s.ad, x.ok.slice()]) }, O: O && { k: O.k, n: O.l.length, karar: O.karar, h: O.h } });
})();
