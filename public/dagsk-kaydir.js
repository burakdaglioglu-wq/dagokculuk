/* 👉 Sekmeler arasında parmakla kaydırma (v686, DAĞ + Milo; v684'te yalnız Para'daydı).
   Sola kaydır = sonraki sekme, sağa kaydır = önceki. Komşu sekmenin KENDİ düğmesine basılır, ayrı bir yol yoktur.
   Yeni ekrana sekme satırı eklenince KY_SATIR'a seçicisini yaz; etkin düğme on / aktif sınıfı ya da aria-selected / pressed / current ile belli olmalı.
   v688 KENAR: sol kenardan (ilk KY_KENAR px) sağa = geri (ekranın KENDİ geri düğmesine basılır), sağ kenardan sola = az önce kapanan ekrana ileri (yoksa sekme değişir).
   Ortadan başlayan hareket yalnız sekme değiştirir. Yeni ekranın geri düğmesi "← …" ya da "‹ Geri" yazıyorsa kendiliğinden çalışır; ✕ ile kapanan ekranda o düğmeye data-geri yaz.
   İç içe sekmede önce içteki değişir, o bitince dıştaki. Alt çubuk (KY_ANA) yalnız ekranda başka sekme satırı yokken çalışır. */
const KY_SATIR = ['#pr-sek', '.up-sek', '#milo-aidat-sek', '.iml', '.yy-sekme', '.ky-sekmeler', '.ps-sekmeler', '.dg-sek', '.kmsc-sek', '.km-fit-sekmeler', '.fl-sekmeler', '.kc-sekmeler',
    '.kv-sekmeler', '.ya-sekmeler', '.oza-sekme', '.magaza-tab-grup', '.sh-grt', '.yz-sec-sekme', '.yz-br-sekmeler', '.sy-sira', '.mg-sekmeler', '.mvp-sekmeler', '.mpt-sek', '#milo-ders-sek'].join(',');
const KY_ANA = '#yon-bottom-nav,#alt-bar,#tabs-ana,#milo-tab-bar', KY_ANA_DISI = '.ekle,.tabs-btn-daha,[data-sekme="diger"],[onclick*="DigerSheet"],[onclick*="dahaPanel"]';
// kendi parmak hareketi olan yerler
const KY_YASAK = 'input,textarea,select,[contenteditable="true"],canvas,video,#uh-kart,#vg-kart,.ak-desen,#hedef-wrapper-id,' + KY_ANA;
const KY_KENAR = 36, KY_KENAR_YASAK = 'canvas,video,#uh-kart,#vg-kart,.ak-desen,#hedef-wrapper-id,' + KY_ANA;
const KY_GERI_YAZI = /^(←|⬅|‹ (Geri|Sporcu|Basit)|◀ (Geri|Menü))/, KY_GERI_DISI = '[onclick*="kmDrSahneGit"],[onclick*="kmSekme("]'; // slayt çevirme ve oyundan çıkış geri sayılmaz
{
    let b = null, ileri = []; const gor = e => e.getClientRects().length > 0, sabit = e => getComputedStyle(e).position === 'fixed';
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
    // sporcu profili: Özet, Aidat, Geliş… aynı sayfanın bölümleri; kaydırınca sıradaki bölüme gider
    let atlaSon = null;
    const atla = (h, y) => {
        let p = pencere(h), s = [...p.querySelectorAll('.yn-p-atla')].find(gor); if (!s) return null;
        let l = dugmeler(s).map(d => ({ d, e: document.getElementById('yn-b-' + ((d.getAttribute('onclick') || '').match(/ynBolum\('(\w+)'/) || [])[1]) })).filter(x => x.e), ust = x => x.e.getBoundingClientRect().top;
        let i = atlaSon ? l.findIndex(x => x.e.id === atlaSon.id) : -1;
        if (i < 0 || !(Date.now() - atlaSon.z < 900 || Math.abs(ust(l[i]) - 118) < 40 || (p.scrollTop + p.clientHeight >= p.scrollHeight - 4 && ust(l[i]) < innerHeight))) { i = 0; l.forEach((x, j) => { if (ust(x) <= 140) i = j; }); }
        let r = l[i + y]; if (!r) return { s, d: null }; atlaSon = { id: r.e.id, z: Date.now() }; return { s, d: r.d };
    };
    // ---- kenar: geri / ileri
    const geriMi = x => x.matches('[data-geri]') || (KY_GERI_YAZI.test(x.textContent.trim()) && !x.matches(KY_GERI_DISI));
    const geriBul = h => {
        if (!h || !h.closest || h.closest(KY_KENAR_YASAK)) return null;
        let p = pencere(h), l = [...p.querySelectorAll('button')].filter(x => geriMi(x) && gor(x) && !x.disabled && pencere(x) === p), x = l.pop(); // en içteki geri düğmesi
        if (x && /^km(Geri|IzgaraGeriDon)\(/.test(x.getAttribute('onclick') || '')) { // Karışık Sınıf: ana ekrandan çıkmaz; oyun ve yarışmadan kazara çıkılmaz
            let ic = document.getElementById('km-icerik'), acik = ic && ic.style.display !== 'none';
            if (acik ? /^(oyunlar|yarisma)$/.test(_kmAktifSekme) : !_kmTumAcik) return null;
        }
        return x || null;
    };
    const yarim = p => (p.id === 'yn-kart' && typeof YN !== 'undefined' && YN.duzen) || (p.id === 'ps-profil' && typeof PS !== 'undefined' && PS.duzen)
        || [...p.querySelectorAll('textarea,input')].some(x => gor(x) && /^(text|number|tel|email|date|time|textarea)$/.test(x.type) && x.value !== x.defaultValue && !/\bara/i.test(x.placeholder + ' ' + x.id));
    // geri düğmesine (elle ya da kaydırarak) basılınca kapanan ekran hatırlanır; başka bir düğmeye basılınca unutulur
    const hatirla = x => {
        let o = x.getAttribute('onclick') || '', f = null;
        if (/ynKartKapat/.test(o) && YN.kart) { let id = YN.kart, ay = YN.kartAy, Y = YN.Y; f = () => { if (YN.Y === Y) ynKartAc(id, ay); }; }
        else if (/psProfilKapat/.test(o) && PS.profil) { let id = PS.profil; f = () => psProfilAc(id); }
        else if (/^km(Geri|IzgaraGeriDon)\(/.test(o) && document.getElementById('km-icerik').style.display !== 'none' && _kmAktifSekme) { let s = _kmAktifSekme; f = () => kmAracSec(s); }
        else if (/miloSecili(Yas|Grup)Id=null/.test(o)) { let a = miloSeciliYasId, g = miloSeciliGrupId; f = () => { miloSeciliYasId = a; miloSeciliGrupId = g; miloGruplarGorunumCiz(); }; }
        else if (/miloProfilKapat/.test(o)) f = () => { document.getElementById('milo-profil-modal').style.display = 'flex'; };
        if (f) ileri.push({ f, z: Date.now() }); else ileri = [];
    };
    document.addEventListener('click', e => {
        let x = e.target.closest && e.target.closest('button,a,[onclick]'); if (!x) return;
        try { if (x.tagName === 'BUTTON' && geriMi(x)) hatirla(x); else if (e.isTrusted) ileri = []; } catch (h) { ileri = []; }
    }, true);
    const ileriVar = () => ileri.length && Date.now() - ileri[ileri.length - 1].z < 300000;
    let ok = null; const okSil = () => { if (ok) ok.remove(); ok = null; };
    const suz = e => { // parmak kenardan gelirken küçük ok: ekran geri / ileri gidecek
        let t = e.touches[0]; if (!b || !b.k || e.touches.length !== 1) return okSil(); let dx = (t.clientX - b.x) * (b.k === 'sol' ? 1 : -1), dy = Math.abs(t.clientY - b.y);
        if (dx < 14 || dx < dy * 1.7) return okSil();
        if (!ok) { ok = document.createElement('div'); ok.className = 'ky-ok ' + b.k; ok.textContent = b.k === 'sol' ? '‹' : '›'; ok.style.top = Math.max(60, b.y - 24) + 'px'; document.body.appendChild(ok); }
        ok.classList.toggle('tamam', dx >= 60);
    };
    const kenarGit = s => {
        if (s.k === 'sag') { let i = ileri.pop(); try { i.f(); } catch (e) { ileri = []; } return; }
        let x = s.g.isConnected ? s.g : geriBul(s.h); if (!x) return;
        if (yarim(pencere(x))) return showToast('Kaydedilmemiş bilgi var. Çıkmak için geri düğmesine bas.', 'warning');
        x.click();
    };
    document.addEventListener('touchstart', e => {
        let t = e.touches[0]; b = null; okSil();
        if (e.touches.length === 1) {
            b = { x: t.clientX, y: t.clientY, z: Date.now(), h: e.target };
            if (t.clientX <= KY_KENAR) { b.g = geriBul(e.target); if (b.g) b.k = 'sol'; else b = null; }
            else if (t.clientX >= innerWidth - KY_KENAR && ileriVar() && e.target.closest && !e.target.closest(KY_KENAR_YASAK)) b.k = 'sag';
        }
        if (b && b.k) e.target.addEventListener('touchmove', suz, { passive: true });
        if (b) e.target.addEventListener('touchend', bit, { once: true, passive: true }); // öğe arada yenilenip silinirse bitiş yalnız ona gelir
    }, { passive: true });
    document.addEventListener('touchcancel', () => { b = null; okSil(); }, { passive: true });
    const bit = e => {
        let s = b, t = e.changedTouches[0]; b = null; okSil(); e.currentTarget.removeEventListener('touchmove', suz); if (!s || e.touches.length) return;
        let dx = t.clientX - s.x, dy = t.clientY - s.y; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.7 || Date.now() - s.z > 900 || String(getSelection())) return;
        if (s.k) { if ((s.k === 'sol') === dx > 0) kenarGit(s); return; }
        if (!s.h.isConnected) s.h = document.elementFromPoint(s.x, s.y); if (!uygun(s.h)) return;
        let y = dx < 0 ? 1 : -1, r = atla(s.h, y); if (r) { if (r.d) { r.d.click(); r.s.scrollLeft += r.d.getBoundingClientRect().left - r.s.getBoundingClientRect().left - (r.s.clientWidth - r.d.offsetWidth) / 2; } return; }
        r = bul(s.h, y); if (!r) return;
        let sec = r.s.id ? '#' + r.s.id : KY_SATIR.split(',').find(x => r.s.matches(x)), p = pencere(s.h); r.d.click();
        let k = r.ana ? document.querySelector('#yonetici-liste,.sekme-icerik.aktif,#milo-icerik') : [...(p.isConnected ? p : document).querySelectorAll(sec)].find(gor); if (!k) return;
        if (!r.ana) {
            if (k.getBoundingClientRect().top < 0) { k.style.scrollMarginTop = '80px'; k.scrollIntoView({ block: 'start' }); } // yeni sekme baştan görünsün
            let a = dugmeler(k).find(etkin); if (a && k.scrollWidth > k.clientWidth + 2) k.scrollLeft += a.getBoundingClientRect().left - k.getBoundingClientRect().left - (k.clientWidth - a.offsetWidth) / 2;
            k = k.parentElement.tagName === 'HEADER' ? k.parentElement.nextElementSibling : k.parentElement;
        }
        if (k && k.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) k.animate([{ transform: 'translateX(' + y * 28 + 'px)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' });
    };
    let st = document.createElement('style'); st.textContent = 'html,body{overscroll-behavior-x:none}.ky-ok{position:fixed;z-index:2147483000;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;font:700 30px/1 system-ui;padding-bottom:5px;box-sizing:border-box;background:#222b;color:#fff;opacity:.55;pointer-events:none}.ky-ok.sol{left:8px}.ky-ok.sag{right:8px}.ky-ok.tamam{background:#fd8e01;color:#1a1000;opacity:1}'; document.head.appendChild(st); // tarayıcının kenardan geri gitmesi araya girmesin
}
