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
const DEG = { filtre: null };
function degEgitmenlerAktif() { let ym = document.getElementById('yonetici-modal'); return typeof yoneticiSekmeAktif !== 'undefined' && yoneticiSekmeAktif === 'egitmenler' && !!document.getElementById('yonetici-liste') && !(ym && ym.style.display === 'none'); }
function degNorm(s) { return String(s || '').toLocaleLowerCase('tr-TR').replace(/\s+/g, ' ').trim(); }
function degPersonel(ad) { // hesap adı "Melek", kadro adı "Melek Porsuk" olabilir: tek aday varsa odur
    try { let l = psListe(), n = degNorm(ad), t = l.find(p => degNorm(p.ad) === n); if (t) return t; let y = l.filter(p => degNorm(p.ad).startsWith(n + ' ') || n.startsWith(degNorm(p.ad) + ' ')); return y.length === 1 ? y[0] : null; } catch (e) { return null; }
}
function degProfil(ad) {
    let bul = degPersonel(ad); if (bul && typeof psProfilAc === 'function') return psProfilAc(bul.id);
    yoneticiSekme('kisiler');
    setTimeout(() => { let p = degPersonel(ad); if (p && typeof psProfilAc === 'function') psProfilAc(p.id); else if (typeof showToast === 'function') showToast(ad + ' kadroda kayıtlı değil: “+ Eğitmen ekle” ile kadroya ekleyebilirsin.', 'info'); }, 700);
}
function degKayitGoster(id) { DEG.filtre = DEG.filtre === id ? null : id; degEgitmenlerCiz(); let d = document.getElementById('dgy-kayit'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } }
function degAyHepsiOnayla() {
    let v = MEG.veri; if (!v) return;
    let ozet = megOzet(v.kayitlar || []), l = Object.keys(ozet).map(k => ozet[k]).filter(o => !o.acik && (o.dk || Object.keys(o.gun).length) && !megOnayBul(o.id));
    if (!l.length) return megToast('Onaylanacak eğitmen yok.', 'info');
    let ayY = MEG_AY[+v.ay.slice(5) - 1] + ' ' + v.ay.slice(0, 4);
    megOnay('<b>' + ayY + '</b> · ' + l.length + ' eğitmenin saatleri onaylansın mı?<div class="meg-alt" style="margin-top:6px">' + l.map(o => megEsc(o.ad)).join(', ') + '<br>Onaydan sonra eğitmenler bu ayı değiştiremez; sen değiştirebilir, onayı kaldırabilirsin.</div>', async () => {
        let n = 0; for (const o of l) { try { await megApi('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay: v.ay, kullaniciId: o.id, onay: true }) }); n++; } catch (e) {} }
        megToast(n === l.length ? '✅ ' + n + ' eğitmenin ayı onaylandı' : n + ' / ' + l.length + ' onaylandı — bağlantıyı kontrol et', n === l.length ? 'success' : 'warning'); megSaatYukle(true);
    }, '✅ Ayı onayla', 'Vazgeç');
}
function degParaHTML(p, acik) { // toplam yalnız PIN + göz açıkken; düğme kilitliyse önce PIN sorar
    if (!p || typeof psOdemeAc !== 'function') return '';
    let z = acik && typeof prEgitmenOzet === 'function' ? prEgitmenOzet(p.id) : null;
    return (z ? '<div class="dgy-para"><small>Bugüne kadar verdiğim</small><b>' + prTam(z.toplam) + '</b><small>bu ay ' + prTam(z.ay) + '</small></div>' : '') + '<button class="meg-btn" onclick="psOdemeAc(\'' + megEsc(p.id) + '\')">Ödeme yaptım</button>';
}
function degEgitmenlerCiz() {
    let alan = document.getElementById('yonetici-liste'); if (!alan) return;
    let paraAcik = typeof _aidatKilitAcikMi !== 'undefined' && _aidatKilitAcikMi && !paraGizliMi(); // v652: ödenen toplam yalnız PIN + göz açıkken
    if (paraAcik && (typeof PR === 'undefined' || !PR.gider)) yonParaYukle().then(() => prYukle()).then(() => { if (degEgitmenlerAktif()) degEgitmenlerCiz(); }, () => {});
    degCssB();
    let v = MEG.veri;
    if (!v) { alan.innerHTML = '<div class="dgy"><div class="dgy-ust"><h2>Eğitmenler</h2></div><div class="meg-bos">Yükleniyor…</div></div>'; return; }
    let ay = v.ay, kay = v.kayitlar || [], ozet = megOzet(kay), salon = v.salonda || [], izinli = v.bugunIzinli || [];
    let kisiler = (v.egitmenler || []).map(k => ozet[k.id] || { id: k.id, ad: k.ad, dk: 0, gun: {}, acik: 0 });
    Object.keys(ozet).forEach(k => { if (!kisiler.some(x => x.id === +k)) kisiler.push(ozet[k]); });
    let ayAd = MEG_AY[+ay.slice(5) - 1] + ' ' + ay.slice(0, 4), buAy = ay >= v.bugun.slice(0, 7);
    let a = megAcikBugun(), hesap = megHesapVar();
    let ust = '<div class="dgy-ust"><h2>Eğitmenler</h2><span class="dgy-ay"><button class="meg-btn" aria-label="Önceki ay" onclick="megAyKaydir(-1)">‹</button><b>' + ayAd + '</b><button class="meg-btn" aria-label="Sonraki ay" onclick="megAyKaydir(1)"' + (buAy ? ' disabled' : '') + '>›</button></span>'
        + '<span class="dgy-sag">' + (hesap ? '<button class="meg-btn' + (a ? '' : ' ana') + '" onclick="megSaatHizli()" title="Kendi giriş-çıkışın">' + (a ? '🚪 Çıkış yap' : '✅ Giriş yap') + '</button>' : '')
        + '<button class="meg-btn" onclick="yoneticiSekme(\'kisiler\'); setTimeout(function(){ if (typeof psEkle === \'function\') psEkle(\'egitmen\'); }, 700)">＋ Eğitmen ekle</button>'
        + '<details class="dgy-daha"><summary class="meg-btn">Puantaj indir ▾</summary><div><button class="meg-btn" onclick="megCsv()">⬇ Excel (CSV)</button><button class="meg-btn" onclick="megYazdir()">🖨 Yazdır / PDF</button></div></details></span></div>';
    let bekIzin = megBekleyenIzin();
    let onayKutu = (bekIzin.length || MEG.basvuru.length) ? '<div class="dgy-onay"><div class="dgy-et">ONAY BEKLİYOR</div>' + bekIzin.map(z => megIzinHTML(z, true)).join('') + (MEG.basvuru.length ? megBasvuruHTML() : '') + '</div>' : '';
    let es = megAcikEski(), uyari = es.length ? '<div class="meg-uyari">⚠️ Çıkışı yazılmamış: ' + es.map(r => '<b>' + megTarih(r.tarih) + '</b> (' + megEsc(r.giris) + ') <button class="meg-btn" onclick="megDuzenle(' + r.id + ')">Çıkışı yaz</button>').join(' · ') + '</div>' : '';
    let kart = o => {
        let s = salon.find(x => x.ad === o.ad), iz = izinli.find(x => x.ad === o.ad), on = megOnayBul(o.id), gunN = Object.keys(o.gun).length;
        let durum = s ? ['iyi', '🟢 Salonda · ' + megEsc(s.giris) + ' giriş'] : iz ? ['uyari', ((MEG_IZ[iz.tur] || ['📝'])[0]) + ' Bugün izinli'] : ['soluk', 'Bugün gelmedi'];
        if (!buAy) durum = on ? ['iyi', '✅ Ay onaylı'] : ['soluk', ayAd];
        let p = degPersonel(o.ad), bel = p && typeof psBelgeOzet === 'function' ? psBelgeOzet(p.id) : null;
        return '<article class="dgy-kart"><div class="dgy-kbas"><span class="dgy-av">' + megEsc(String(o.ad || '?').split(/\s+/).slice(0, 2).map(w => w.charAt(0)).join('').toLocaleUpperCase('tr-TR')) + '</span><span class="dgy-kad"><b>' + megEsc(o.ad) + '</b><small class="' + durum[0] + '">' + durum[1] + '</small></span>' + (on && buAy ? '<span class="meg-durum tamam" title="' + megEsc(on.onaylayan || '') + '">✅ Onaylı</span>' : '') + '</div>'
            + '<div class="dgy-say"><div><b>' + gunN + '</b><small>gün</small></div><div><b>' + megSureYazi(o.dk) + '</b><small>toplam</small></div><div><b>' + (o.acik ? '<span style="color:#f59e0b">' + o.acik + '</span>' : '0') + '</b><small>çıkışsız</small></div></div>'
            + (bel ? '<div class="dgy-belge ' + bel.cls + '">Belge: ' + megEsc(bel.metin) + '</div>' : '')
            + degParaHTML(p, paraAcik)
            + '<div class="dgy-dug"><button class="meg-btn" onclick="degKayitGoster(' + o.id + ')">' + (DEG.filtre === o.id ? 'Herkesin kayıtları' : 'Kayıtları') + '</button><button class="meg-btn" onclick="degProfil(' + JSON.stringify(String(o.ad)).replace(/"/g, '&quot;') + ')">Profil</button>' + (p ? '<button class="meg-btn" onclick="psGirAc(\'' + megEsc(p.id) + '\')">Şifre</button>' : '')
            + (on ? '<button class="meg-btn" onclick="megAyOnayla(' + o.id + ', false)" title="Onayı kaldır">Onayı kaldır</button>' : (!o.acik && (o.dk || gunN) ? '<button class="meg-btn" onclick="megAyOnayla(' + o.id + ', true)">Ayı onayla</button>' : '')) + '</div></article>';
    };
    let kartlar = kisiler.length ? '<div class="dgy-kartlar">' + kisiler.sort((x, y) => y.dk - x.dk || String(x.ad).localeCompare(String(y.ad), 'tr')).map(kart).join('') + '</div>' : '<div class="meg-bos">Henüz eğitmen hesabı yok. Eğitmenler giriş ekranında “Kendini kaydet” ile başvurur; başvuru burada onaya düşer.</div>';
    // kadroda olup giriş hesabı olmayanlar da burada (ödeme ve profil için)
    let hesapli = kisiler.map(o => (degPersonel(o.ad) || {}).id), hesapsiz = typeof psListe === 'function' ? psListe().filter(p => psB(p.id).durum !== 'ayrildi' && !hesapli.includes(p.id)) : [];
    if (hesapsiz.length) kartlar = (kisiler.length ? kartlar.replace(/<\/div>$/, '') : '<div class="dgy-kartlar">') + hesapsiz.sort((x, y) => x.ad.localeCompare(y.ad, 'tr')).map(p => '<article class="dgy-kart"><div class="dgy-kbas"><span class="dgy-av">' + megEsc(psBas(p.ad)) + '</span><span class="dgy-kad"><b>' + megEsc(p.ad) + '</b><small class="soluk">Kadroda, giriş hesabı yok</small></span></div>' + degParaHTML(p, paraAcik) + '<div class="dgy-dug"><button class="meg-btn" onclick="psProfilAc(\'' + megEsc(p.id) + '\')">Profil</button><button class="meg-btn" onclick="psGirAc(\'' + megEsc(p.id) + '\')">Hesap aç</button></div></article>').join('') + '</div>';
    let bekleyenOnay = kisiler.filter(o => !o.acik && (o.dk || Object.keys(o.gun).length) && !megOnayBul(o.id)).length, topGun = kisiler.reduce((t, o) => t + Object.keys(o.gun).length, 0), cikissiz = kisiler.reduce((t, o) => t + o.acik, 0);
    let ayBar = kisiler.length ? '<div class="dgy-ayb"><span><b>' + ayAd + ' puantajı</b> · ' + kisiler.length + ' eğitmen · ' + topGun + ' gün' + (cikissiz ? ' · <b style="color:#f59e0b">' + cikissiz + ' çıkışsız</b>' : '') + (bekleyenOnay ? '' : ' · ✅ onaylanacak kimse yok') + '</span>'
        + (bekleyenOnay ? '<button class="meg-btn ana buyuk" onclick="degAyHepsiOnayla()">Ayı onayla (' + bekleyenOnay + ')</button>' : '') + '</div>' : '';
    // puantaj tablosu (kartların özeti) ve kayıtlar katlanır
    let tablo = '<table class="meg-tablo"><thead><tr><th>Eğitmen</th><th>Gün</th><th>Toplam</th><th>Durum</th></tr></thead><tbody>' + (kisiler.length ? kisiler.map(o => { let on = megOnayBul(o.id); return '<tr><td><b>' + megEsc(o.ad) + '</b></td><td>' + Object.keys(o.gun).length + '</td><td>' + megSureYazi(o.dk) + '</td><td>' + (o.acik ? '<span class="meg-rozet">' + o.acik + ' çıkışsız</span> ' : '') + (on ? '✅ Onaylı' : (o.acik ? '' : '<button class="meg-btn kucuk ana" onclick="megAyOnayla(' + o.id + ', true)">Ayı onayla</button>')) + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="meg-alt">Bu ay kayıt yok.</td></tr>') + '</tbody></table>';
    let kf = DEG.filtre ? kay.filter(r => r.kullanici_id === DEG.filtre) : kay;
    let satirlar = kf.map(r => '<div class="meg-sat' + (r.cikis ? '' : ' acik') + '"><span class="meg-gun"><b>' + megTarih(r.tarih) + '</b><small>' + megGunAd(r.tarih) + '</small></span><span class="meg-icerik"><b>' + megEsc(r.ad) + '</b> · ' + megEsc(r.giris) + ' – ' + (r.cikis ? megEsc(r.cikis) : '<i>çıkış yok</i>') + (r.cikis ? ' <small>(' + megSureYazi(megSure(r)) + ')</small>' : '') + (r.not_metin ? ' <small class="meg-not">' + megEsc(r.not_metin) + '</small>' : '') + '</span><button class="meg-btn" onclick="megDuzenle(' + r.id + ')" aria-label="Düzenle">Düzenle</button></div>').join('');
    let digerIzin = (v.izinler || []).filter(z => z.durum !== 'bekliyor');
    let alt = '<details class="dgy-kat" id="dgy-kayit"' + (DEG.filtre ? ' open' : '') + '><summary>Kayıtlar (' + kf.length + ')' + (DEG.filtre ? ' · ' + megEsc((kisiler.find(o => o.id === DEG.filtre) || {}).ad || '') : '') + ' · elle ekle, düzelt</summary><div class="dgy-kat-ic"><div class="meg-bas meg-bas-sat">' + (DEG.filtre ? '<button class="meg-btn" onclick="DEG.filtre=null; degEgitmenlerCiz()">Herkesi göster</button>' : '<span></span>') + '<button class="meg-btn" onclick="megDuzenle(null)">＋ Elle ekle</button></div>' + (satirlar || '<div class="meg-alt">Bu ay kayıt yok.</div>') + '</div></details>'
        + '<details class="dgy-kat"><summary>Puantaj tablosu</summary><div class="dgy-kat-ic meg-tablo-kap">' + tablo + '</div></details>'
        + (digerIzin.length ? '<details class="dgy-kat"><summary>İzinler (' + digerIzin.length + ')</summary><div class="dgy-kat-ic">' + digerIzin.map(z => megIzinHTML(z, true)).join('') + '</div></details>' : '')
        + '<div class="dgy-link"><button class="meg-btn" onclick="yoneticiSekme(\'kisiler\')">Kadro, misafirler ve belgeler ›</button><button class="meg-btn" onclick="if (typeof PS !== \'undefined\') PS.sekme=\'para\'; else window._psIlkSekme=\'para\'; yoneticiSekme(\'kisiler\')">Ödemeler ve bordro (PIN) ›</button></div>';
    alan.innerHTML = '<div class="dgy meg">' + ust + uyari + onayKutu + kartlar + ayBar + alt + '</div>';
}
function degCssB() {
    if (document.getElementById('dgy-css')) return;
    let st = document.createElement('style'); st.id = 'dgy-css';
    st.textContent = [
        '.dgy{display:flex;flex-direction:column;gap:14px;max-width:1200px}',
        '.dgy-ust{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.dgy-ust h2{margin:0;font-size:24px;font-weight:800}.dgy-ay{display:flex;align-items:center;gap:6px}.dgy-ay b{min-width:110px;text-align:center;font-size:16px}.dgy-sag{margin-left:auto;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
        '.dgy-daha{position:relative}.dgy-daha>summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center}.dgy-daha>summary::-webkit-details-marker{display:none}.dgy-daha>div{position:absolute;right:0;top:calc(100% + 6px);z-index:20;display:flex;flex-direction:column;gap:6px;min-width:200px;padding:10px;border-radius:12px;background:var(--eg-card);border:1px solid var(--eg-line);box-shadow:0 12px 30px rgba(0,0,0,.35)}',
        '.dgy-onay{border:1px solid #b45309;background:color-mix(in srgb,#f59e0b 10%,var(--eg-card));border-radius:14px;padding:12px 14px;display:flex;flex-direction:column;gap:8px}.dgy-et{font-size:12px;font-weight:800;letter-spacing:.1em;color:#f59e0b}.dgy-onay .meg-kart{margin:0;background:transparent;border:0;padding:0}',
        '.dgy-kartlar{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:12px}',
        '.dgy-kart{background:var(--eg-card);border:1px solid var(--eg-line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:12px}',
        '.dgy-kbas{display:flex;align-items:center;gap:12px}.dgy-av{width:44px;height:44px;border-radius:50%;background:var(--eg-raised);display:grid;place-items:center;font-weight:800;flex:none}.dgy-kad{flex:1;min-width:0}.dgy-kad b{display:block;font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.dgy-kad small{font-size:12.5px;font-weight:700}.dgy-kad small.iyi{color:#22c55e}.dgy-kad small.uyari{color:#f59e0b}.dgy-kad small.soluk{color:var(--eg-dim)}',
        '.dgy-say{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;text-align:center}.dgy-say div{background:var(--eg-raised);border-radius:10px;padding:8px 4px}.dgy-say b{display:block;font-size:17px}.dgy-say small{font-size:11.5px;color:var(--eg-dim)}',
        '.dgy-belge{font-size:12.5px;color:var(--eg-dim)}.dgy-belge.k{color:#ef4444}.dgy-belge.u{color:#f59e0b}',
        '.dgy-para{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}.dgy-para b{font-size:20px;font-variant-numeric:tabular-nums}.dgy-para small{font-size:12.5px;color:var(--eg-dim)}',
        '.dgy-dug{display:flex;gap:8px;flex-wrap:wrap}.dgy-dug .meg-btn{flex:1}',
        '.dgy-ayb{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 16px;border-radius:14px;background:var(--eg-card);border:1px solid var(--eg-line)}.dgy-ayb>span{flex:1;min-width:200px}',
        '.dgy-kat{border:1px solid var(--eg-line);border-radius:14px;background:var(--eg-card)}.dgy-kat>summary{cursor:pointer;padding:12px 16px;font-weight:700}.dgy-kat-ic{padding:0 14px 14px}',
        '.dgy-link{display:flex;gap:8px;flex-wrap:wrap}',
        '@media (max-width:640px){.dgy-sag{margin-left:0;width:100%}.dgy-kartlar{grid-template-columns:1fr}}'
    ].join('\n');
    document.head.appendChild(st);
}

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
