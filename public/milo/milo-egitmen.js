/* 🧑‍🏫 Milo eğitmen girişi (v546, 2026-12-11) — meg* önekli. v547: saatler ekranı ortak dosyaya taşındı (/egitmen-saat.js, Dağ Okçuluk da kullanır).
   Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin, yoklama alsın (ortakta görünsün, diğerleri de
   girebilsin), yeni sporcu girip düzeltebilsin, ders saatlerini görüp düzeltebilsin; göremeyecekleri yalnız mali işler."
   Bu dosyada Milo'ya özgü olanlar: giriş ekranında "Kendini kaydet", rol (aidat/ücret gizli), üst çubukta ⏱, Genel Bakış ekleri, Saatler sekmesi.
   Sunucu: src/routes/milo/egitmen.ts · mali kapı index.ts (miloMaliMi). */
MEG.cfg = {
    api: '/api/milo', kulup: 'Milo', dosya: 'milo',
    token: () => (typeof miloOturumToken !== 'undefined' ? miloOturumToken : null),
    ben: () => (typeof miloOturum !== 'undefined' ? miloOturum : null),
    alan: () => (typeof miloAktifSekme !== 'undefined' && miloAktifSekme === 'saatler' ? document.getElementById('milo-icerik') : null),
    sonra: () => { megSaatSerit(); if (typeof miloAktifSekme !== 'undefined' && miloAktifSekme === 'genel') megGenelEk(); }
};
MEG.orjDiger = null; MEG.orjYan = null;
// ---------------------------------------------------------------- 1) giriş ekranında "Kendini kaydet"
let megKayitMod = false;
(function () {
    if (typeof miloGirisCiz !== 'function') return;
    let orj = miloGirisCiz;
    miloGirisCiz = function () {
        let kap = document.getElementById('milo-giris-alan');
        if (megKayitMod && kap) { kap.innerHTML = megKayitFormHTML(); return; }
        orj.apply(this, arguments);
        if (kap && miloGirisMod === 'giris' && !kap.querySelector('.meg-kayit-btn')) {
            let geri = kap.querySelector('.milo-gs-ikincil');
            let b = document.createElement('button'); b.className = 'milo-gs-ikincil meg-kayit-btn'; b.type = 'button';
            b.innerHTML = '🧑‍🏫 Yeni eğitmen misin? <b>Kendini kaydet</b>'; b.onclick = function () { megKayitMod = true; miloGirisCiz(); };
            if (geri) kap.insertBefore(b, geri); else kap.appendChild(b);
        }
    };
})();
function megKayitFormHTML() {
    if (megKayitMod === 'tamam') return '<div class="milo-gs-not">✅ <b>Başvurun alındı.</b> Yönetici onayladığında giriş ekranında adın çıkacak; seçip kendi PIN\'inle girersin.</div><button class="milo-btn-full" onclick="megKayitMod=false; miloAntrenorGirisAc()">Giriş ekranına dön</button>';
    return '<div class="milo-gs-not">🧑‍🏫 <b>Eğitmen kaydı</b><br>Yoklama, sporcu kartları, ders programı ve kendi çalışma saatlerin için. Aidat ve ücret bilgileri yalnız yöneticide. Yönetici onaylayınca girebilirsin.</div>'
        + '<input id="meg-k-ad" class="milo-input" placeholder="Ad soyad" maxlength="40" autocomplete="name">'
        + '<input id="meg-k-tel" class="milo-input" placeholder="Telefon (05xx…)" inputmode="tel" maxlength="20" autocomplete="tel">'
        + '<input id="meg-k-p1" class="milo-input" type="password" inputmode="numeric" placeholder="PIN (6+ hane)" maxlength="64" autocomplete="new-password">'
        + '<input id="meg-k-p2" class="milo-input" type="password" inputmode="numeric" placeholder="PIN tekrar" maxlength="64" autocomplete="new-password">'
        + '<button class="milo-btn-full" id="meg-k-gonder" onclick="megKayitGonder()">Başvuruyu gönder</button>'
        + '<button class="milo-gs-ikincil" onclick="megKayitMod=false; miloGirisCiz()">Vazgeç</button>';
}
async function megKayitGonder() {
    let v = id => (document.getElementById(id) || {}).value || '', ad = v('meg-k-ad').trim(), tel = v('meg-k-tel').trim(), p1 = v('meg-k-p1'), p2 = v('meg-k-p2');
    if (ad.length < 2) return showToast('Ad soyadını yaz.', 'error');
    if (tel.replace(/\D/g, '').length < 10) return showToast('Telefon numaranı yaz.', 'error');
    if (p1 !== p2) return showToast('İki PIN aynı değil.', 'error');
    let b = document.getElementById('meg-k-gonder'); if (b) b.disabled = true;
    try {
        let res = await fetch('/api/milo/egitmen-kayit', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ad, telefon: tel, pin: p1 }) }), d = {};
        try { d = await res.json(); } catch (e) {}
        if (!res.ok) { if (b) b.disabled = false; return showToast(d.error || 'Gönderilemedi (' + res.status + ').', 'error'); }
        megKayitMod = 'tamam'; miloGirisCiz();
    } catch (e) { if (b) b.disabled = false; showToast('Sunucuya ulaşılamadı.', 'error'); }
}

// ---------------------------------------------------------------- 2) rol: eğitmen mali işleri görmez
function megRolUygula() {
    let eg = megEgitmen();
    document.body.classList.toggle('milo-egitmen-rol', eg);
    if (!MEG.orjDiger && typeof MILO_DIGER_SEKMELER !== 'undefined') MEG.orjDiger = Object.assign({}, MILO_DIGER_SEKMELER);
    if (!MEG.orjYan && typeof MILO_YAN_GRUPLAR !== 'undefined') MEG.orjYan = JSON.parse(JSON.stringify(MILO_YAN_GRUPLAR));
    if (typeof MILO_DIGER_SEKMELER !== 'undefined' && MEG.orjDiger) {
        Object.keys(MILO_DIGER_SEKMELER).forEach(k => delete MILO_DIGER_SEKMELER[k]);
        Object.assign(MILO_DIGER_SEKMELER, MEG.orjDiger);
        if (eg) delete MILO_DIGER_SEKMELER.personel;
        MILO_DIGER_SEKMELER.saatler = eg ? '⏱ Saatlerim' : '⏱ Eğitmen Saatleri';
    }
    if (typeof MILO_YAN_GRUPLAR !== 'undefined' && MEG.orjYan) {
        MILO_YAN_GRUPLAR.length = 0; JSON.parse(JSON.stringify(MEG.orjYan)).forEach(g => MILO_YAN_GRUPLAR.push(g));
        let is = MILO_YAN_GRUPLAR.find(g => g[0] === 'KULÜP İŞLERİ');
        if (is) is[1] = eg ? [['saatler', '⏱', 'Saatlerim']] : is[1].concat([['saatler', '⏱', 'Eğitmen Saatleri']]);
    }
    if (eg) { window.paraGizliMi = () => true; window.paraGoster = () => showToast('💰 Maddi bilgiler yalnız yöneticide.', 'info'); }
}
(function () {
    if (typeof miloSekme === 'function') {
        let orj = miloSekme;
        miloSekme = function (k) {
            if (megEgitmen() && (k === 'aidat' || k === 'personel')) { showToast('💰 Aidat ve personel ücretleri yalnız yöneticide.', 'info'); k = 'genel'; }
            return orj.call(this, k);
        };
    }
    if (typeof miloSekmeYenile === 'function') {
        let orj = miloSekmeYenile;
        miloSekmeYenile = async function () {
            megSaatSerit();
            if (miloAktifSekme === 'saatler') { try { if (typeof miloYanCiz === 'function') miloYanCiz(); } catch (e) {} return megYukleCiz(); }
            return orj.apply(this, arguments);
        };
    }
    if (typeof miloUygulamayaGir === 'function') {
        let orj = miloUygulamayaGir;
        miloUygulamayaGir = function () { megRolUygula(); megSifirla(); let r = orj.apply(this, arguments); megSaatButon(); megSaatYukle(true); return r; };
    }
    if (typeof mgbCiz === 'function') {
        let orj = mgbCiz;
        mgbCiz = function () { let r = orj.apply(this, arguments); megGenelEk(); return r; };
    }
})();

// ---------------------------------------------------------------- 3) üst çubukta ⏱ giriş/çıkış
function megSaatButon() {
    if (document.getElementById('meg-saat-btn')) return;
    let tema = document.getElementById('milo-tema-btn'); if (!tema) return;
    let b = document.createElement('button'); b.id = 'meg-saat-btn'; b.className = 'meg-ust-btn'; b.onclick = megSaatHizli; b.textContent = '⏱ Saat';
    tema.parentNode.insertBefore(b, tema);
}
function megSaatSerit() {
    let b = document.getElementById('meg-saat-btn'); if (!b) return;
    b.style.display = megHesapVar() ? '' : 'none';
    let a = megAcikBugun();
    b.classList.toggle('icerde', !!a);
    b.innerHTML = a ? '🟢 İçeride ' + megEsc(a.giris) + ' · <b>Çıkış</b>' : '⏱ <b>Giriş yap</b>';
    if (Date.now() - MEG.saatT > 60000) megSaatYukle();
}

// ---------------------------------------------------------------- 4) Genel Bakış ekleri: başvurular + bekleyen izinler (yönetici), açık kayıt uyarısı
function megGenelEk() {
    if (miloAktifSekme !== 'genel') return;
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    let eski = document.getElementById('meg-genel'); if (eski) eski.remove();
    let html = '';
    if (megYon() && MEG.basvuru.length) html += megBasvuruHTML();
    let bi = megYon() ? megBekleyenIzin() : [];
    if (bi.length) html += '<div class="meg-kart meg-basvuru"><div class="meg-bas">🌴 Onay bekleyen izin / mazeret (' + bi.length + ')' + megYeni() + '</div>' + bi.map(z => megIzinHTML(z, true)).join('') + '</div>';
    let es = megAcikEski(); if (es.length) html += '<div class="meg-uyari">⚠️ ' + es.map(r => megTarih(r.tarih)).join(', ') + ' günü <b>çıkış girilmemiş</b>. <button class="meg-btn" onclick="miloSekme(\'saatler\')">Düzelt</button></div>';
    html += megToplantiHTML(true);
    if (!html) return;
    let d = document.createElement('div'); d.id = 'meg-genel'; d.className = 'meg-genel'; d.innerHTML = html;
    alan.insertBefore(d, alan.firstChild);
}

// ---------------------------------------------------------------- 5) ⏱ Saatler sekmesi (çizim ortak dosyada: megCiz)
async function megYukleCiz() {
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    if (!MEG.veri) alan.innerHTML = '<div class="mgb-yukleniyor">Yükleniyor…</div>';
    await megSaatYukle(true); megCiz();
}

(function () {
    let st = document.createElement('style');
    st.textContent = [
        'body.milo-egitmen-rol #milo-tab-bar [data-sekme="aidat"],body.milo-egitmen-rol .milo-serit-btn[onclick*="aidat"],body.milo-egitmen-rol [onclick^="paraGoster("],body.milo-egitmen-rol [onclick*="ynGit(\'aidat"],body.milo-egitmen-rol [id^="mpk-od-"],body.milo-egitmen-rol .mpk-tutar,body.milo-egitmen-rol .md-odeme,body.milo-egitmen-rol .md-bolum:has(.md-odemeler){display:none!important}',
        '.meg-ust-btn{background:var(--milo-card);color:var(--milo-ink);border:none;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer}.meg-ust-btn.icerde{background:#dcfce7;color:#166534}',
        '.meg-kayit-btn b{color:var(--milo-teal,#0d9488)}',
        '@media (max-width:520px){.meg-ust-btn b{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
})();
