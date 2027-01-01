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
function megRolUygula() { document.body.classList.toggle('milo-egitmen-rol', megEgitmen()); } // menü: milo-genel-bakis.js miloBolumler · para gözü: milo-para.js
// 🧑‍🏫 Eğitmenler ekranı DAĞ ile ortak (/egitmen-saat.js degEgitmenlerCiz)
Object.assign(DGK, { alan: 'milo-icerik', paraYukle: () => Promise.resolve(), ekle: 'mpEgitmenEkle()', sifre: () => 'miloAyarlarAc()', alt: () => '' });
degEgitmenlerAktif = () => miloAktifSekme === 'egitmenler' && !!miloOturumAcik;
{ let orj = megCiz; megCiz = function () { return degEgitmenlerAktif() ? degEgitmenlerCiz() : orj.apply(this, arguments); }; }
(function () {
    if (typeof miloSekme === 'function') {
        let orj = miloSekme;
        miloSekme = function (k) {
            if (k === 'personel' || (k === 'saatler' && !megEgitmen())) k = 'egitmenler'; // eski adlar
            if (megEgitmen() && (k === 'aidat' || k === 'egitmenler' || k === 'silinenler' || k === 'yedek')) { showToast('Bu ekran yalnız yöneticide.', 'info'); k = 'genel'; }
            return orj.call(this, k);
        };
    }
    if (typeof miloSekmeYenile === 'function') {
        let orj = miloSekmeYenile;
        miloSekmeYenile = async function () {
            megSaatSerit();
            if (miloAktifSekme === '__menu') return miloMenuCiz();
            if (miloAktifSekme === 'egitmenler') { degEgitmenlerCiz(); await psKadroCek(); }
            if (miloAktifSekme === 'saatler' || miloAktifSekme === 'egitmenler') return megYukleCiz();
            return orj.apply(this, arguments);
        };
    }
    if (typeof miloUygulamayaGir === 'function') {
        let orj = miloUygulamayaGir;
        miloUygulamayaGir = function () { megRolUygula(); megSifirla(); let r = orj.apply(this, arguments); megSaatButon(); megSaatYukle(true); return r; };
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

// ---------------------------------------------------------------- 4) Bugün ekranının üstü: toplantı ve çıkışı yazılmamış gün (başvuru ve izinler Yapılacaklar'da)
function megGenelHTML() {
    let es = megAcikEski();
    return (es.length ? '<div class="meg-uyari">⚠️ ' + es.map(r => megTarih(r.tarih)).join(', ') + ' günü <b>çıkış girilmemiş</b>. <button class="meg-btn" onclick="miloSekme(\'saatler\')">Düzelt</button></div>' : '') + megToplantiHTML(true);
}
function megGenelEk() { if (miloAktifSekme === 'genel' && miloUyeler.length) mgbCiz(); else miloYanCiz(); }

// ---------------------------------------------------------------- 5) ⏱ Saatler sekmesi (çizim ortak dosyada: megCiz)
async function megYukleCiz() {
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    if (!MEG.veri && miloAktifSekme === 'saatler') alan.innerHTML = '<div class="mgb-yukleniyor">Yükleniyor…</div>';
    await megSaatYukle(true); megCiz();
}

(function () {
    let st = document.createElement('style');
    st.textContent = [
        'body.milo-egitmen-rol [onclick^="paraGoster("],body.milo-egitmen-rol [onclick*="ynGit(\'aidat"],body.milo-egitmen-rol [id^="mpk-od-"],body.milo-egitmen-rol .mpk-tutar,body.milo-egitmen-rol .md-odeme,body.milo-egitmen-rol .md-bolum:has(.md-odemeler){display:none!important}',
        '.meg-ust-btn{background:var(--milo-card);color:var(--milo-ink);border:none;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer}.meg-ust-btn.icerde{background:#dcfce7;color:#166534}',
        '.meg-kayit-btn b{color:var(--milo-teal,#0d9488)}',
        '@media (max-width:699px){.meg-ust-btn{min-height:40px;min-width:40px;font-size:13px;border-radius:12px}.meg-ust-btn:not(.icerde) b{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
})();
