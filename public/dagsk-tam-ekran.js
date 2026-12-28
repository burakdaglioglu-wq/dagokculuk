/* 🖥️ iPad / iPhone'da tam ekran (v655, kullanıcı: "tabletten açtığımda tam ekran yapamıyorum").
   Ana ekrandan açılan uygulamada (standalone) iPadOS'un Fullscreen API'si çalışmıyor ya da sessizce reddediyor; iPhone'da hiç yok.
   Burada aynı API'nin yerine geçen bir "sahte tam ekran" var: öğe tarayıcının en üst katmanına (popover) alınır ve ekranı kaplar.
   document.fullscreenElement, exitFullscreen ve fullscreenchange de aynı şekilde çalışır → bütün oyunların kodu ve :fullscreen kuralları değişmeden geçerli.
   Kural: iOS + ana ekran uygulaması → doğrudan sahte. Diğer dokunmatik cihazlar → önce gerçek; reddedilir ya da açılmazsa sahte. Bilgisayar → yalnız gerçek.
   Deneme: localStorage dag_sahte_tam = '1' her cihazda sahteyi zorlar. */
(function () {
    'use strict';
    const EP = Element.prototype, DP = Document.prototype, nIste = EP.requestFullscreen || EP.webkitRequestFullscreen, nCik = DP.exitFullscreen || DP.webkitExitFullscreen;
    const tanim = Object.getOwnPropertyDescriptor(DP, 'fullscreenElement') || Object.getOwnPropertyDescriptor(DP, 'webkitFullscreenElement');
    const gercek = () => { try { return tanim && tanim.get ? tanim.get.call(document) : null; } catch (e) { return null; } };
    const dokunmatik = () => (navigator.maxTouchPoints || 0) > 0;
    const ios = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    const uygulama = () => navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
    const zorla = () => { try { return localStorage.getItem('dag_sahte_tam') === '1'; } catch (e) { return false; } };
    const dogrudan = () => zorla() || !nIste || (ios() && uygulama());
    let _el = null, _goz = null, _ata = [];

    const olay = (el) => { (el && el.isConnected ? el : document).dispatchEvent(new Event('fullscreenchange', { bubbles: true })); window.dispatchEvent(new Event('resize')); setTimeout(() => window.dispatchEvent(new Event('resize')), 250); };
    // :fullscreen kuralları yalnız gerçek tam ekranda eşleşir → aynıları [data-sahte-tam] için kopyalanır
    function kurallar() {
        const topla = (kl) => { let s = ''; for (const r of kl) { if (r.selectorText) { if (r.selectorText.includes(':fullscreen')) s += r.cssText.replace(/:fullscreen/g, '[data-sahte-tam]') + '\n'; } else if (r.media && r.cssRules) { const ic = topla(r.cssRules); if (ic) s += '@media ' + r.media.mediaText + '{' + ic + '}\n'; } } return s; };
        let s = ''; for (const sh of document.styleSheets) { if (sh.ownerNode && sh.ownerNode.id === 'sahte-tam-css') continue; try { s += topla(sh.cssRules); } catch (e) { } }
        let st = document.getElementById('sahte-tam-css'); if (!st) { st = document.createElement('style'); st.id = 'sahte-tam-css'; }
        const t = ':where([data-sahte-tam]){background:#05070f;color:inherit;padding:0}\n' + s
            + '[data-sahte-tam]{position:fixed!important;inset:0!important;margin:0!important;border:0!important;width:100%!important;height:100vh!important;height:100dvh!important;max-width:none!important;max-height:none!important;box-sizing:border-box!important;transform:none!important;z-index:2147483000!important;overscroll-behavior:contain}\n'
            + '.sahte-tam-ata{transform:none!important;filter:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;contain:none!important;perspective:none!important;will-change:auto!important;animation:none!important;z-index:2147483000!important}';
        if (st.textContent !== t) st.textContent = t; if (st.parentNode !== document.head || document.head.lastElementChild !== st) document.head.appendChild(st);
    }
    function birak() { // sessizce kapat (olaysız)
        const el = _el; if (!el) return null; _el = null; if (_goz) { _goz.disconnect(); _goz = null; }
        el.removeAttribute('data-sahte-tam'); try { if (el.hidePopover && el.matches(':popover-open')) el.hidePopover(); } catch (e) { } el.removeAttribute('popover');
        _ata.forEach((x) => x.classList.remove('sahte-tam-ata')); _ata = []; return el;
    }
    function sahteAc(el) {
        if (_el === el) return; birak(); _el = el; kurallar(); el.setAttribute('data-sahte-tam', '');
        let ust = false; try { if (el.showPopover) { el.setAttribute('popover', 'manual'); el.showPopover(); ust = true; } } catch (e) { el.removeAttribute('popover'); }
        if (!ust) for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { p.classList.add('sahte-tam-ata'); _ata.push(p); } // eski iPadOS: üst katman yok, ataların dönüşümü kaldırılır
        _goz = new MutationObserver(() => { if (_el && !_el.isConnected) { const e = birak(); olay(e); } });
        _goz.observe(document.body, { childList: true, subtree: true }); olay(el);
        setTimeout(() => { if (_el === el) kurallar(); }, 1200); // oyunun sonradan eklediği stiller
    }
    function sahteKapat() { const el = birak(); if (el) olay(el); }

    function iste(o) {
        const el = this, kok = el === document.documentElement || el === document.body;
        if (dogrudan()) { if (kok) sahteKapat(); else sahteAc(el); return Promise.resolve(); }
        if (_el) sahteKapat();
        let r; try { r = nIste.call(el, o); } catch (e) { r = Promise.reject(e); }
        if (kok || !dokunmatik()) return r && r.then ? r : Promise.resolve();
        return new Promise((tamam) => {
            let bitti = false; const son = () => { if (bitti) return; bitti = true; if (!gercek() && el.isConnected) sahteAc(el); tamam(); };
            if (r && r.then) r.then(son, son); setTimeout(son, 900);
        });
    }
    function cik() { if (_el) { sahteKapat(); return Promise.resolve(); } if (!gercek() || !nCik) return Promise.resolve(); const r = nCik.call(document); return r && r.then ? r : Promise.resolve(); }
    EP.requestFullscreen = iste; DP.exitFullscreen = cik;
    Object.defineProperty(DP, 'fullscreenElement', { configurable: true, get: () => (_el && _el.isConnected ? _el : gercek()) });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && _el) sahteKapat(); });
    window._sahteTam = { acik: () => _el, dogrudan: dogrudan };
})();
