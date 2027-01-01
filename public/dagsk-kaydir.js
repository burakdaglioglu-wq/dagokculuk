/* 👉 Sekmeler arasında parmakla kaydırma (v686, DAĞ + Milo; v684'te yalnız Para'daydı).
   Sola kaydır = sonraki sekme, sağa kaydır = önceki. Komşu sekmenin KENDİ düğmesine basılır, ayrı bir yol yoktur.
   Yeni ekrana sekme satırı eklenince KY_SATIR'a seçicisini yaz; etkin düğme on / aktif sınıfı ya da aria-selected / pressed / current ile belli olmalı.
   İç içe sekmede önce içteki değişir, o bitince dıştaki. Alt çubuk (KY_ANA) yalnız ekranda başka sekme satırı yokken çalışır. */
const KY_SATIR = ['#pr-sek', '.up-sek', '#milo-aidat-sek', '.iml', '.yy-sekme', '.ky-sekmeler', '.ps-sekmeler', '.dg-sek', '.kmsc-sek', '.km-fit-sekmeler', '.fl-sekmeler', '.kc-sekmeler',
    '.kv-sekmeler', '.ya-sekmeler', '.oza-sekme', '.magaza-tab-grup', '.sh-grt', '.yz-sec-sekme', '.yz-br-sekmeler', '.sy-sira', '.mg-sekmeler', '.mvp-sekmeler', '.mpt-sek', '#milo-ders-sek'].join(',');
const KY_ANA = '#yon-bottom-nav,#alt-bar,#tabs-ana,#milo-tab-bar', KY_ANA_DISI = '.ekle,.tabs-btn-daha,[data-sekme="diger"],[onclick*="DigerSheet"],[onclick*="dahaPanel"]';
// kendi parmak hareketi olan yerler
const KY_YASAK = 'input,textarea,select,[contenteditable="true"],canvas,video,#uh-kart,#vg-kart,.ak-desen,#hedef-wrapper-id,' + KY_ANA;
{
    let b = null; const gor = e => e.getClientRects().length > 0, sabit = e => getComputedStyle(e).position === 'fixed';
    const dugmeler = s => { let l = [...s.querySelectorAll('button')].filter(x => gor(x) && !x.disabled && !x.matches(KY_ANA_DISI)); return s.matches(KY_ANA) ? l.sort((a, b) => a.getBoundingClientRect().left - b.getBoundingClientRect().left) : l; }; // alt çubukta görünen sıra koddan farklı olabilir
    const etkin = x => x.matches('.on,.aktif,[aria-selected="true"],[aria-pressed="true"],[aria-current="page"]');
    const komsu = (s, y) => { let d = dugmeler(s), i = d.findIndex(etkin); return i < 0 ? null : d[i + y] || null; };
    // dokunulan yerin penceresi: en yakın sabit katman (açılır pencere, yönetici paneli) ya da sayfa
    const pencere = h => { let e = h; while (e && e !== document.body && !sabit(e)) e = e.parentElement; return e || document.body; };
    const uygun = h => {
        if (!h || !h.closest || h.closest(KY_YASAK)) return false;
        let p = pencere(h), o = document.activeElement;
        if (o && p.contains(o) && /^(INPUT|TEXTAREA)$/.test(o.tagName) && !/^(search|button|checkbox|radio)$/.test(o.type)) return false; // yazarken
        if ([...p.querySelectorAll('textarea')].some(x => gor(x) && x.value !== x.defaultValue)) return false; // yazılmış, kaydedilmemiş not
        let sk = document.getElementById('skor-liste-gorunumu'), ic = h.closest('#icerik-skor'); if (ic && sk && getComputedStyle(sk).display === 'none') return false; // skor girilirken
        for (let e = h; e && e !== p; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return false; // yana kayan tablo
        return true;
    };
    const bul = (h, y) => {
        let p = pencere(h), var_ = false;
        for (let e = h; e; e = e.parentElement) {
            let l = [...e.querySelectorAll(KY_SATIR)].filter(s => gor(s) && pencere(s) === p).reverse(); // arkada kalan pencerenin sekmesi sayılmaz
            for (let s of l) { var_ = true; let d = komsu(s, y); if (d) return { s, d }; }
            if (e === p) break;
        }
        if (var_) return null;
        let a = [...p.querySelectorAll(KY_ANA)].find(s => gor(s)), d = a && komsu(a, y); return d ? { s: a, d, ana: true } : null;
    };
    document.addEventListener('touchstart', e => {
        let t = e.touches[0]; b = null;
        if (e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24) b = { x: t.clientX, y: t.clientY, z: Date.now(), h: e.target };
        if (b) e.target.addEventListener('touchend', bit, { once: true, passive: true }); // öğe arada yenilenip silinirse bitiş yalnız ona gelir
    }, { passive: true });
    document.addEventListener('touchcancel', () => { b = null; }, { passive: true });
    const bit = e => {
        let s = b, t = e.changedTouches[0]; b = null; if (!s || e.touches.length) return;
        let dx = t.clientX - s.x, dy = t.clientY - s.y; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.7 || Date.now() - s.z > 900 || String(getSelection())) return;
        if (!s.h.isConnected) s.h = document.elementFromPoint(s.x, s.y); if (!uygun(s.h)) return;
        let y = dx < 0 ? 1 : -1, r = bul(s.h, y); if (!r) return;
        let sec = r.s.id ? '#' + r.s.id : KY_SATIR.split(',').find(x => r.s.matches(x)), p = pencere(s.h); r.d.click();
        let k = r.ana ? document.querySelector('#yonetici-liste,.sekme-icerik.aktif,#milo-icerik') : [...(p.isConnected ? p : document).querySelectorAll(sec)].find(gor); if (!k) return;
        if (!r.ana) {
            if (k.getBoundingClientRect().top < 0) { k.style.scrollMarginTop = '80px'; k.scrollIntoView({ block: 'start' }); } // yeni sekme baştan görünsün
            let a = dugmeler(k).find(etkin); if (a && k.scrollWidth > k.clientWidth + 2) k.scrollLeft += a.getBoundingClientRect().left - k.getBoundingClientRect().left - (k.clientWidth - a.offsetWidth) / 2;
            k = k.parentElement.tagName === 'HEADER' ? k.parentElement.nextElementSibling : k.parentElement;
        }
        if (k && k.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) k.animate([{ transform: 'translateX(' + y * 28 + 'px)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' });
    };
    let st = document.createElement('style'); st.textContent = 'html,body{overscroll-behavior-x:none}'; document.head.appendChild(st); // tarayıcının kenardan geri gitmesi araya girmesin
}
