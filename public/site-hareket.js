/* ================================================================================================
   🎯 Tanıtım sitesi hareket katmanı (v541, 2026-12-10). Kullanıcı: "var olanı geliştirelim, daha güzel animasyonlar ekle".
   Okçuluğa ait, sade hareketler (parlama / yıldız yok):
     1. Kaydırma oku: sayfanın en üstünde ince atış hattı; kaydırdıkça ok soldan sağa uçar, sayfa bitince sağdaki küçük
        hedefe saplanır (halka titrer).
     2. Başlıklar kelime kelime aşağıdan yukarı açılır (maskeli).
     3. Fotoğraflar perde gibi aşağıdan açılır, hafif yakın plandan yerine oturur.
     4. Ders saati düğmeleri sırayla "saplanır" (küçük sekme).
     5. Branş kartları fareyle hafif eğilir; ana düğmeler imlece doğru hafifçe çekilir (yalnız fare olan ekranlarda).
     6. Alttaki "Hedefin net mi?" arka planı kaydırmayla yavaşça kayar (derinlik).
   prefers-reduced-motion açıksa hiçbiri çalışmaz. Kendi CSS'ini kendisi ekler.
   ================================================================================================ */
(function () {
    'use strict';
    if (!document.querySelector || !window.requestAnimationFrame) return;
    var azHareket = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (azHareket) return;
    var fare = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    var css = [
        '.sh-hat{position:fixed;left:0;right:0;top:0;height:3px;z-index:60;pointer-events:none;background:rgba(255,255,255,.06)}',
        '.sh-iz{position:absolute;left:0;top:0;bottom:0;width:0;background:linear-gradient(90deg,rgba(255,106,26,0),rgba(255,106,26,.85))}',
        '.sh-ok{position:absolute;top:-1px;left:0;width:34px;height:14px;margin-left:-30px;will-change:transform}',
        '.sh-hedef{position:absolute;right:6px;top:-1px;width:14px;height:14px;border-radius:50%;background:radial-gradient(circle,#f5c400 0 28%,#e4202b 29% 52%,#2a7fd4 53% 76%,#f2efe8 77%);box-shadow:0 0 0 1px rgba(0,0,0,.4);opacity:.55;transition:opacity .3s}',
        '.sh-hat.vurdu .sh-hedef{opacity:1;animation:shTitre .45s ease-out}',
        '@keyframes shTitre{0%{transform:scale(1)}30%{transform:scale(1.45)}60%{transform:scale(.9)}100%{transform:scale(1)}}',
        '.sh-k{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:.08em;margin-bottom:-.08em}',
        '.sh-k>span{display:inline-block;transform:translateY(105%);transition:transform .75s cubic-bezier(.2,.85,.25,1);transition-delay:calc(var(--i,0) * 55ms)}',
        '.sh-acik .sh-k>span{transform:none}',
        'img.sh-perde{clip-path:inset(100% 0 0 0);transform:scale(1.14);transition:clip-path 1s cubic-bezier(.7,0,.2,1),transform 1.4s cubic-bezier(.2,.8,.2,1)}',
        'img.sh-perde.sh-acik{clip-path:inset(0 0 0 0);transform:scale(1)}',
        '.saat-cip.sh-sap{animation:shSap .42s cubic-bezier(.2,1.5,.4,1) both;animation-delay:calc(var(--i,0) * 40ms)}',
        '@keyframes shSap{0%{opacity:0;transform:translateX(-22px) scale(.92)}70%{opacity:1;transform:translateX(2px)}100%{transform:none}}',
        '.brans-kart.sh-egim{transition:transform .12s ease-out;transform:perspective(900px) rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg)) translateY(-3px)}',
        '.brans-kart.sh-egim>img{transform:scale(1.04) translate(var(--px,0),var(--py,0));transition:transform .2s ease-out}'
    ].join('\n');
    var st = document.createElement('style'); st.id = 'sh-css'; st.textContent = css; document.head.appendChild(st);

    /* 1 · kaydırma oku */
    var hat = document.createElement('div'); hat.className = 'sh-hat'; hat.setAttribute('aria-hidden', 'true');
    hat.innerHTML = '<div class="sh-iz"></div><svg class="sh-ok" viewBox="0 0 34 14"><rect x="5" y="6.2" width="22" height="1.6" fill="#f2efe8"/><polygon points="26,3 34,7 26,11" fill="#ff6a1a"/><polygon points="7,7 0,1.5 11,6.3" fill="#f5c400"/><polygon points="7,7 0,12.5 11,7.7" fill="#f5c400"/></svg><div class="sh-hedef"></div>';
    document.body.appendChild(hat);
    var iz = hat.querySelector('.sh-iz'), ok = hat.querySelector('.sh-ok'), vurdu = false, bekliyor = false;
    var cta = document.querySelector('.cta-arka');
    function kaydir() {
        bekliyor = false;
        var el = document.scrollingElement || document.documentElement, max = el.scrollHeight - el.clientHeight, p = max > 0 ? Math.min(1, Math.max(0, el.scrollTop / max)) : 0;
        var w = window.innerWidth, son = w - 22, x = 30 + (son - 30) * p, titre = p > 0.02 && p < 0.25 ? Math.sin(p * 90) * 4 * (1 - p * 4) : 0;
        ok.style.transform = 'translateX(' + x.toFixed(1) + 'px) rotate(' + titre.toFixed(2) + 'deg)';
        iz.style.width = Math.max(0, x - 20).toFixed(1) + 'px';
        var v = p > 0.995; if (v !== vurdu) { vurdu = v; hat.classList.toggle('vurdu', v); }
        if (cta) { var r = cta.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) cta.style.transform = 'translateY(' + ((r.top + r.height / 2 - innerHeight / 2) * -0.12).toFixed(1) + 'px) scale(1.12)'; }
    }
    function iste() { if (!bekliyor) { bekliyor = true; requestAnimationFrame(kaydir); } }
    window.addEventListener('scroll', iste, { passive: true }); window.addEventListener('resize', iste); kaydir();

    if (!('IntersectionObserver' in window)) return;
    var gozcu = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('sh-acik'); gozcu.unobserve(e.target); } }); }, { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });

    /* 2 · başlıklar kelime kelime (iç öğeler korunur; yalnız metin düğümleri bölünür) */
    function bol(el) {
        var i = 0;
        (function yuru(n) {
            Array.prototype.slice.call(n.childNodes).forEach(function (c) {
                if (c.nodeType === 3) {
                    var parca = c.textContent.split(/(\s+)/), f = document.createDocumentFragment();
                    parca.forEach(function (s) { if (!s) return; if (/^\s+$/.test(s)) { f.appendChild(document.createTextNode(s)); return; } var k = document.createElement('span'); k.className = 'sh-k'; var ic = document.createElement('span'); ic.textContent = s; ic.style.setProperty('--i', i++); k.appendChild(ic); f.appendChild(k); });
                    n.replaceChild(f, c);
                } else if (c.nodeType === 1 && c.tagName !== 'BR' && c.tagName !== 'SVG') yuru(c);
            });
        })(el);
    }
    document.querySelectorAll('.s2-h2, .cta-baslik, .cimnastik-bolum h2').forEach(function (h) { bol(h); gozcu.observe(h); });

    /* 3 · fotoğraflar perde gibi açılır (bittikten sonra sınıflar kalkar, var olan hover efektleri bozulmaz) */
    document.querySelectorAll('#kulubumuz img, #ilk img, .brans-kart > img, #video img, #neden img').forEach(function (im) {
        if (im.closest('.vz-hero')) return;
        im.classList.add('sh-perde'); gozcu.observe(im);
        im.addEventListener('transitionend', function son(ev) { if (ev.propertyName !== 'transform' || !im.classList.contains('sh-acik')) return; im.classList.remove('sh-perde', 'sh-acik'); im.removeEventListener('transitionend', son); });
    });

    /* 4 · ders saatleri: tablo sonradan dolar → görünür olunca düğmeler sırayla saplanır */
    var tablo = document.getElementById('saat-tablo');
    if (tablo) {
        var sapla = function () { var l = tablo.querySelectorAll('.saat-cip:not(.sh-sap)'); l.forEach(function (b, j) { b.style.setProperty('--i', j); b.classList.add('sh-sap'); }); };
        var tGor = false;
        new IntersectionObserver(function (es) { if (es[0].isIntersecting && !tGor) { tGor = true; sapla(); } }, { threshold: 0.2 }).observe(tablo);
        if ('MutationObserver' in window) new MutationObserver(function () { if (tGor) sapla(); }).observe(tablo, { childList: true, subtree: true });
    }

    if (!fare) return;
    /* 5 · branş kartları eğilir, fotoğraf karşı yöne hafif kayar */
    document.querySelectorAll('.brans-kart').forEach(function (k) {
        k.addEventListener('pointermove', function (e) { var r = k.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; k.classList.add('sh-egim'); k.style.setProperty('--ry', (x * 7).toFixed(2) + 'deg'); k.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg'); k.style.setProperty('--px', (-x * 10).toFixed(1) + 'px'); k.style.setProperty('--py', (-y * 10).toFixed(1) + 'px'); });
        k.addEventListener('pointerleave', function () { k.classList.remove('sh-egim'); });
    });
    /* mıknatıs düğmeler */
    document.querySelectorAll('.btn-birincil').forEach(function (b) {
        b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(); b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * 0.18).toFixed(1) + 'px,' + ((e.clientY - r.top - r.height / 2) * 0.25).toFixed(1) + 'px)'; });
        b.addEventListener('pointerleave', function () { b.style.transform = ''; });
    });
})();
