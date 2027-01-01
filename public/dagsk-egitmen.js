/* 🧑‍🏫 Dağ Okçuluk eğitmen girişi (v547, 2026-12-11) — deg* önekli. Kullanıcı: "burayı (Milo eğitmen girişi) daha fazla geliştirelim,
   aynı şekilde Dağ Okçuluk'a da ekleyebiliriz". Saatler ekranı Milo ile ORTAK: /egitmen-saat.js (meg*). Bu dosyada Dağ'a özgü olanlar:
   · giriş ekranında (Eğitmen → kişi seç) "Kendini kaydet" → /api/egitmen-kayit, yönetici onayına kadar giriş listesinde görünmez
   · antrenör ana ekranında ve eğitmen panelinde ⏱ şerit: Giriş yap / 🟢 İçeride · Çıkış, Saatlerim, 🌴 İzin, uyarılar
   · ⏱ Saatlerim tam ekran pencere (#deg-ekran) · yönetici menüsünde VELİ & KULÜP › ⏱ Eğitmen Saatleri (başvurular, izinler, ay onayı)
   · mali işler sunucuda kapalı (index.ts dagMaliMi): eğitmen aidat/gider/gelir/ücret okuyamaz, yazamaz. Yönetici paneli zaten yönetici rolü ister. */
MEG.cfg = {
    api: '/api', kulup: 'DAĞ Spor Kulübü', dosya: 'dag',
    token: () => (typeof _oturumToken !== 'undefined' ? _oturumToken : null),
    ben: () => (typeof _oturum !== 'undefined' ? _oturum : null),
    alan: () => degAlan(),
    sonra: () => degSeritGuncelle()
};
function degAlan() {
    let g = document.getElementById('deg-govde'); if (g) return g;
    let ym = document.getElementById('yonetici-modal');
    if (typeof yoneticiSekmeAktif !== 'undefined' && (yoneticiSekmeAktif === 'egitmensaat' || yoneticiSekmeAktif === 'egitmenler') && ym && ym.style.display !== 'none') return document.getElementById('yonetici-liste');
    return null;
}

// ---------------------------------------------------------------- 1) giriş ekranında "Kendini kaydet"
let degKayitMod = false;
(function () {
    if (typeof girisPaneliCiz !== 'function') return;
    let orj = girisPaneliCiz;
    girisPaneliCiz = function () {
        let kap = document.getElementById('giris-sifre');
        if (degKayitMod && kap) { kap.innerHTML = degKayitFormHTML(); return; }
        orj.apply(this, arguments);
        if (kap && _girisMod === 'giris' && _girisHedef === 'egitmen' && !kap.querySelector('.deg-kayit-btn')) {
            // "Kim giriyor?" satırının sağında küçük bağlantı: telefonda PIN tuşlarını aşağı itmesin (test 158)
            let et = kap.querySelector('.gs-etiket'), not = kap.querySelector('.gs-not');
            let b = document.createElement('button'); b.className = 'deg-kayit-btn'; b.type = 'button';
            b.innerHTML = '🧑‍🏫 Yeni misin? <b>Kendini kaydet</b>'; b.onclick = function () { degKayitMod = true; girisPaneliCiz(); };
            if (et) { et.classList.add('deg-etiket'); et.appendChild(b); }
            else if (not) not.after(b); else kap.appendChild(b);
        }
    };
})();
function degKayitFormHTML() {
    if (degKayitMod === 'tamam') return '<div class="gs-not">✅ <b>Başvurun alındı.</b> Yönetici onayladığında "Kim giriyor?" listesinde adın çıkacak; seçip kendi PIN\'inle girersin.</div><button class="gs-ana-btn" onclick="degKayitMod=false; girisPlatformAc(\'egitmen\')">Giriş ekranına dön</button>';
    return '<div class="gs-not">🧑‍🏫 <b>Eğitmen kaydı</b><br>Yoklama, sporcu kartları, skorlar, ders programı ve kendi çalışma saatlerin için. Aidat ve ücret bilgileri yalnız yöneticide. Yönetici onaylayınca girebilirsin.</div>'
        + '<input id="deg-k-ad" class="gs-giris" placeholder="Ad soyad" maxlength="40" autocomplete="name">'
        + '<input id="deg-k-tel" class="gs-giris" placeholder="Telefon (05xx…)" inputmode="tel" maxlength="20" autocomplete="tel">'
        + '<input id="deg-k-p1" class="gs-giris" type="password" inputmode="numeric" placeholder="PIN (6+ hane)" maxlength="64" autocomplete="new-password">'
        + '<input id="deg-k-p2" class="gs-giris" type="password" inputmode="numeric" placeholder="PIN tekrar" maxlength="64" autocomplete="new-password">'
        + '<button class="gs-ana-btn" id="deg-k-gonder" onclick="degKayitGonder()">Başvuruyu gönder</button>'
        + '<div class="gs-alt"><button class="gs-ikincil" onclick="degKayitMod=false; girisPaneliCiz()">Vazgeç</button></div>';
}
async function degKayitGonder() {
    let v = id => (document.getElementById(id) || {}).value || '', ad = v('deg-k-ad').trim(), tel = v('deg-k-tel').trim(), p1 = v('deg-k-p1'), p2 = v('deg-k-p2');
    if (ad.length < 2) return showToast('Ad soyadını yaz.', 'error');
    if (tel.replace(/\D/g, '').length < 10) return showToast('Telefon numaranı yaz.', 'error');
    if (p1 !== p2) return showToast('İki PIN aynı değil.', 'error');
    let b = document.getElementById('deg-k-gonder'); if (b) b.disabled = true;
    try {
        let res = await fetch('/api/egitmen-kayit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ad, telefon: tel, pin: p1 }) }), d = {};
        try { d = await res.json(); } catch (e) {}
        if (!res.ok) { if (b) b.disabled = false; return showToast(d.error || 'Gönderilemedi (' + res.status + ').', 'error'); }
        degKayitMod = 'tamam'; girisPaneliCiz();
    } catch (e) { if (b) b.disabled = false; showToast('Sunucuya ulaşılamadı.', 'error'); }
}

// ---------------------------------------------------------------- 2) oturum değişince sıfırla
(function () {
    ['oturumKaydet', 'oturumTemizle'].forEach(function (ad) {
        if (typeof window[ad] !== 'function') return;
        let orj = window[ad];
        window[ad] = function () { let r = orj.apply(this, arguments); try { megSifirla(); degSeritGuncelle(); } catch (e) {} return r; };
    });
})();

// ---------------------------------------------------------------- 3) ⏱ şerit: antrenör ana ekranı + eğitmen paneli
function degSeritHTML() {
    if (!megHesapVar()) return '';
    let a = megAcikBugun(), yon = megYon(), es = megAcikEski(), v = MEG.veri;
    let bekleyen = yon ? MEG.basvuru.length + megBekleyenIzin().length : 0;
    let izinli = v ? (v.bugunIzinli || []) : [];
    return '<div class="meg-dag-serit' + (a ? ' icerde' : '') + '">'
        + '<button type="button" class="deg-s-ana" onclick="megSaatHizli()"><span class="deg-s-ik">' + (a ? '🟢' : '⏱') + '</span><span><b>' + (a ? 'Salondasın · Çıkış yap' : 'Giriş yap') + '</b><small>' + (a ? megEsc(a.giris) + '\'den beri' : v ? 'geldiğin saati tek dokunuşla kaydet' : 'çalışma saatin') + '</small></span></button>'
        + '<button type="button" class="deg-s-ik2" onclick="degAc()">' + (yon ? 'Eğitmen Saatleri' : 'Saatlerim') + (bekleyen ? ' <span class="deg-say">' + bekleyen + '</span>' : '') + megYeni() + '</button>'
        + (es.length ? '<button type="button" class="deg-s-uyari" onclick="degAc()">⚠️ ' + megTarih(es[0].tarih) + ' çıkış yok</button>' : '')
        + (izinli.length ? '<span class="deg-s-izin">🌴 Bugün: ' + izinli.map(z => megEsc(z.ad.split(' ')[0])).join(', ') + '</span>' : '')
        + '</div>';
}
function degSeritYerlestir(kap, once) {
    if (!kap) return;
    let eski = kap.querySelector(':scope > .deg-serit-kap'); if (eski) eski.remove();
    let html = degSeritHTML(); if (!html) return;
    let d = document.createElement('div'); d.className = 'deg-serit-kap'; d.innerHTML = html;
    if (once && once.parentNode === kap) once.after(d); else kap.insertBefore(d, kap.firstChild);
}
function degSeritGuncelle() {
    let koc = document.getElementById('koc-ana'); if (koc) degSeritYerlestir(koc, koc.querySelector('.koc-ust'));
    let egt = document.getElementById('egt-ozet-ust'); if (egt && egt.offsetParent !== null) degSeritYerlestir(egt, null);
    if (megHesapVar() && Date.now() - MEG.saatT > 60000) megSaatYukle();
    if (degAlan() && MEG.veri) megCiz();
}
(function () {
    // antrenör ana ekranı (dagsk-koc-ana.js sonradan yüklenip window.kocAnaCiz'i tanımlar)
    let sar = f => { if (!f || f._deg) return f; let g = function () { let r = f.apply(this, arguments); try { degSeritGuncelle(); degMaliGizle(); } catch (e) {} return r; }; g._deg = 1; return g; };
    let ic = sar(window.kocAnaCiz);
    try { Object.defineProperty(window, 'kocAnaCiz', { configurable: true, get: () => ic, set: f => { ic = sar(f); } }); } catch (e) {}
    if (typeof egitmenOzetCiz === 'function') {
        let orj = egitmenOzetCiz;
        egitmenOzetCiz = function () { let r = orj.apply(this, arguments); try { degSeritGuncelle(); } catch (e) {} return r; };
    }
})();
// eğitmen hesabında yönetici kartı aidat sayısı göstermesin (cihazda eski aidat verisi kalmış olabilir)
function degMaliGizle() {
    if (!megEgitmen()) return;
    document.querySelectorAll('#koc-ana .ym-kart[onclick^="yoneticiPaneliAc"] small').forEach(s => { s.className = ''; s.textContent = 'yalnız yönetici'; });
}

// ---------------------------------------------------------------- 4) ⏱ Saatlerim tam ekran pencere
function degAc() {
    if (!megHesapVar()) return showToast('Saatler için kendi hesabınla gir.', 'info');
    let e = document.getElementById('deg-ekran');
    if (!e) {
        e = document.createElement('div'); e.id = 'deg-ekran'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', 'Eğitmen saatleri');
        e.innerHTML = '<div class="deg-ust"><button type="button" class="meg-btn" onclick="degKapat()">‹ Geri</button><b>' + (megYon() ? 'Eğitmen Saatleri' : 'Saatlerim') + '</b><span></span></div><div id="deg-govde"><div class="meg-bos">Yükleniyor…</div></div>';
        document.body.appendChild(e);
        document.addEventListener('keydown', degTus);
    }
    if (MEG.veri) megCiz();
    megSaatYukle(true);
}
function degKapat() { let e = document.getElementById('deg-ekran'); if (e) e.remove(); document.removeEventListener('keydown', degTus); degSeritGuncelle(); }
function degTus(ev) { if (ev.key === 'Escape') { let m = document.getElementById('onay-modal'); if (m && m.style.display === 'flex') return; degKapat(); } }

// ---------------------------------------------------------------- 5) yönetici: 🧑‍🏫 EĞİTMENLER (v573 tek ekran)
// Kullanıcı: "yönetim kısmını sadeleştirelim ve kolay kullanıma getirelim, özellikle aidat ve eğitmen kısmı" → taslak → "yap".
// Eskiden iki menü: 🪪 Eğitmen & Misafir (dagsk-personel.js) + ⏱ Eğitmen Saatleri (egitmen-saat.js). Şimdi ana menüde tek "Eğitmenler":
// onay bekleyen izin/başvuru · eğitmen kartları (bugün durumu, gün, saat, belge) · tek dokunuş "Ayı onayla" · kayıtlar ve izinler katlanır.
// Kadro/misafir/ödemeler "Tüm araçlar › Kadro & misafir"de kalır. 'egitmensaat' eski adı da buraya gelir. Milo'nun ortak ekranı (megCiz) değişmedi.
(function () {
    try {
        let b = YONETICI_BOLUMLER.find(x => x[0] === 'VELİ & KULÜP');
        if (b && !b[1].some(x => x[0] === 'egitmenler')) { let i = b[1].findIndex(x => x[0] === 'kisiler'); b[1].splice(i < 0 ? b[1].length : i, 0, ['egitmenler', '🧑‍🏫', 'Eğitmenler']); }
        let k = b && b[1].find(x => x[0] === 'kisiler'); if (k) k[2] = 'Kadro & misafir';
        if (typeof YON_IKON !== 'undefined' && !YON_IKON.egitmenler) YON_IKON.egitmenler = YON_IKON.kisiler || YON_IKON.personel || '';
    } catch (e) {}
    if (typeof yoneticiSekme !== 'function') return;
    let orj = yoneticiSekme;
    yoneticiSekme = function (k) {
        if (k === 'egitmensaat') k = 'egitmenler';
        if (k !== 'egitmenler') return orj.apply(this, arguments);
        aidatKilitSureBak(); window._prBekleyen = null; // v600 kuralı: gezinmek kilitlemez, 15 dk boşta kalmak kilitler
        yoneticiSekmeAktif = k; _yonDigerAcik = false; yoneticiNavCiz();
        ['yonetici-arama', 'yon-lig-bar'].forEach(id => { let x = document.getElementById(id); if (x) x.style.display = 'none'; });
        let la = document.getElementById('yonetici-liste'); if (!la) return;
        la.classList.remove('sade-yok');
        degEgitmenlerCiz();
        megSaatYukle(true);
        if (typeof psCek !== 'function' && typeof dagskEkYukle === 'function') dagskEkYukle(PS_DOSYA).then(() => { try { if (typeof psCek === 'function') psCek(); } catch (e) {} setTimeout(() => { if (degEgitmenlerAktif()) degEgitmenlerCiz(); }, 600); }).catch(() => {});
    };
    // ortak saat ekranı (megCiz) yüklenince Dağ yöneticisinde yeni ekran çizilir
    let orjCiz = megCiz;
    megCiz = function () { if (degEgitmenlerAktif()) return degEgitmenlerCiz(); return orjCiz.apply(this, arguments); };
})();
// Eğitmenler ekranının çizimi (degEgitmenlerCiz…): egitmen-saat.js, Milo ile ortak (v692)
(function () {
    let st = document.createElement('style'); st.id = 'deg-css';
    st.textContent = [
        'body{--eg-card:#1c2027;--eg-raised:#232833;--eg-ink:#e8ebf0;--eg-dim:#9aa3b2;--eg-line:#2f3541;--eg-ana:#ff6a1a}',
        'body.light-theme{--eg-card:#fff;--eg-raised:#f4f6f8;--eg-ink:#1b2422;--eg-dim:#5d6b68;--eg-line:#e0e6e4;--eg-ana:#e85a0c}',
        '#deg-ekran{position:fixed;inset:0;z-index:29000;background:var(--bg-main,#0f1216);color:var(--eg-ink);overflow-y:auto;padding:0 14px 40px;-webkit-overflow-scrolling:touch}',
        '#deg-ekran .deg-ust{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 0;margin-bottom:6px;background:var(--bg-main,#0f1216)}#deg-ekran .deg-ust b{font-size:15px}#deg-ekran .deg-ust span{width:70px}',
        '.deg-serit-kap{margin:0 0 12px}.meg-dag-serit{display:flex;flex-wrap:wrap;gap:8px;align-items:stretch}',
        '.meg-dag-serit button{font-family:inherit;cursor:pointer;transform:none!important}',
        '.deg-s-ana{flex:1 1 220px;display:flex;align-items:center;gap:12px;text-align:left;min-height:60px;padding:10px 14px;border-radius:14px;border:1px solid var(--line);background:var(--c);color:var(--ink)}.deg-s-ana b{display:block;font-size:15px}.deg-s-ana small{display:block;font-size:12px;color:var(--dim)}.deg-s-ik{font-size:24px}',
        '.meg-dag-serit.icerde .deg-s-ana{border-color:#22c55e;background:color-mix(in srgb,#22c55e 12%,var(--c))}',
        '.deg-s-ik2{min-height:60px;padding:0 16px;border-radius:14px;border:1px solid var(--line);background:var(--c);color:var(--ink);font-weight:700;font-size:14px}',
        '.deg-say{display:inline-block;min-width:20px;padding:1px 6px;border-radius:999px;background:#ef4444;color:#fff;font-size:11px;font-weight:800;margin-left:4px}',
        '.deg-s-uyari{min-height:44px;padding:0 12px;border-radius:12px;border:0;background:#fef3c7;color:#92400e;font-weight:700;font-size:13px}',
        '.deg-s-izin{align-self:center;font-size:12.5px;color:var(--dim)}',
        '.gs-etiket.deg-etiket{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}',
        '.deg-kayit-btn{background:none;border:0;padding:4px 0;color:inherit;font:inherit;font-size:12px;font-weight:600;cursor:pointer;text-transform:none;letter-spacing:0;opacity:.9}.deg-kayit-btn b{color:#ff8a4a}',
        '#yonetici-liste>.meg{padding-top:4px}',
        '@media (max-width:520px){.deg-s-ik2{flex:1}}'
    ].join('\n');
    document.head.appendChild(st);
})();
