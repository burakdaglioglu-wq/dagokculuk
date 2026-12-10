/* 🧑‍🏫 Milo eğitmen girişi (v546, 2026-12-11) — meg* önekli.
   Kullanıcı: "eğitmenler kendilerini kaydetsin, kendi geldiği saatleri girsin, yoklama alsın (ortakta görünsün, diğerleri de
   girebilsin), yeni sporcu girip düzeltebilsin, ders saatlerini görüp düzeltebilsin; göremeyecekleri yalnız mali işler."
   Diğer uygulamalardan (Jackrabbit Staff Portal, iClassPro Time Clock): tek dokunuş giriş/çıkış, unutulan saati elle ekleme,
   "şu an salonda" listesi, çıkışı girilmemiş kayıt uyarısı, yönetici onayı, ücret/aidat eğitmene kapalı.
   Bizde fazlası: kayıt uygulamanın içinden (e-posta daveti yok), onaylanan eğitmen "Derse giren eğitmen" listesine kendiliğinden
   girer, girişte o günün personel yoklaması da işaretlenir, yoklama kartında "Yoklamayı alan: …" görünür.
   Sunucu: src/routes/milo/egitmen.ts · mali kapı index.ts (miloMaliMi). */
const MEG = { veri: null, ay: null, basvuru: [], basvuruT: 0, saatT: 0, orjDiger: null, orjYan: null };
function megYon() { return !!(typeof miloOturum !== 'undefined' && miloOturum && miloOturum.rol === 'yonetici'); }
function megEgitmen() { return !!(typeof miloOturum !== 'undefined' && miloOturum && miloOturum.rol && miloOturum.rol !== 'yonetici'); } // rol bilinmiyorsa kısıtlama yok (sunucu zaten kapalı tutar)
function megHesapVar() { return !!(miloOturum && miloOturum.id > 0); }
function megEsc(s) { return typeof miloEsc === 'function' ? miloEsc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function megYeni() { return new Date().toISOString().slice(0, 10) <= '2027-01-11' ? ' <span class="meg-yeni">YENİ</span>' : ''; }
const MEG_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function megTarih(iso) { let p = String(iso).split('-'); return +p[2] + ' ' + MEG_AY[+p[1] - 1].slice(0, 3); }
function megDk(s) { let p = String(s || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; }
function megSure(r) { let a = megDk(r.giris), b = megDk(r.cikis); return a != null && b != null && b > a ? b - a : 0; }
function megSureYazi(dk) { let s = Math.floor(dk / 60), d = dk % 60; return s ? s + ' sa' + (d ? ' ' + d + ' dk' : '') : d + ' dk'; }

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
        miloUygulamayaGir = function () { megRolUygula(); MEG.veri = null; MEG.basvuru = []; MEG.basvuruT = 0; MEG.saatT = 0; let r = orj.apply(this, arguments); megSaatButon(); megSaatYukle(true); return r; };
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
function megAcikBugun() { let v = MEG.veri; return v ? (v.acik || []).find(r => r.tarih === v.bugun) : null; }
function megAcikEski() { let v = MEG.veri; return v ? (v.acik || []).filter(r => r.tarih !== v.bugun) : []; }
function megSaatSerit() {
    let b = document.getElementById('meg-saat-btn'); if (!b) return;
    b.style.display = megHesapVar() ? '' : 'none';
    let a = megAcikBugun();
    b.classList.toggle('icerde', !!a);
    b.innerHTML = a ? '🟢 İçeride ' + megEsc(a.giris) + ' · <b>Çıkış</b>' : '⏱ <b>Giriş yap</b>';
    if (Date.now() - MEG.saatT > 60000) megSaatYukle();
}
async function megSaatYukle(zorla) {
    if (!miloOturum) return;
    if (!zorla && Date.now() - MEG.saatT < 60000) return;
    MEG.saatT = Date.now();
    try {
        MEG.veri = await megApi('/egitmen-saat' + (MEG.ay ? '?ay=' + MEG.ay : ''));
        if (megYon() && Date.now() - MEG.basvuruT > 60000) { MEG.basvuruT = Date.now(); MEG.basvuru = (await megApi('/egitmen-basvurular')).basvurular || []; }
    } catch (e) { return; }
    megSaatSerit();
    if (miloAktifSekme === 'saatler') megCiz(); else if (miloAktifSekme === 'genel') megGenelEk();
}
async function megSaatHizli() {
    if (!megHesapVar()) return showToast('Saat girmek için kendi hesabınla gir.', 'info');
    if (!MEG.veri) await megSaatYukle(true);
    let a = megAcikBugun();
    if (a) {
        onayIste('<b>Çıkış yapılsın mı?</b><div style="font-size:13px;opacity:.8;margin-top:6px">Bugün ' + megEsc(a.giris) + '\'de girdin. Çıkış saati şimdi olarak kaydedilir.</div>', () => megIslem({ islem: 'cikis' }, '👋 Çıkış kaydedildi'), '🚪 Çıkış yap', 'Vazgeç');
    } else megIslem({ islem: 'giris' }, '✅ Giriş kaydedildi — iyi dersler!');
}
async function megIslem(govde, mesaj) {
    try { let r = await megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify(govde) }); showToast(mesaj + (r && r.saat ? ' (' + r.saat + ')' : ''), 'success'); }
    catch (e) { showToast(megHata(e), 'error'); }
    await megSaatYukle(true);
}
function megHata(e) { let m = e && e.message ? String(e.message) : ''; return m && m.length < 160 ? m : 'Kaydedilemedi — bağlantıyı kontrol et.'; }
async function megApi(yol, opts) {
    let o = Object.assign({}, opts || {}); o.headers = Object.assign({ 'content-type': 'application/json' }, o.headers || {}, miloOturumToken ? { 'X-Dagsk-Oturum': miloOturumToken } : {});
    let res = await fetch('/api/milo' + yol, o), d = {}; try { d = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error((d && d.error) || ('Sunucu hatası (' + res.status + ')'));
    return d;
}

// ---------------------------------------------------------------- 4) Genel Bakış ekleri: başvurular (yönetici), açık kayıt uyarısı
function megGenelEk() {
    if (miloAktifSekme !== 'genel') return;
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    let eski = document.getElementById('meg-genel'); if (eski) eski.remove();
    let html = '';
    if (megYon() && MEG.basvuru.length) html += megBasvuruHTML();
    let es = megAcikEski(); if (es.length) html += '<div class="meg-uyari">⚠️ ' + es.map(r => megTarih(r.tarih)).join(', ') + ' günü <b>çıkış girilmemiş</b>. <button class="meg-btn" onclick="miloSekme(\'saatler\')">Düzelt</button></div>';
    if (!html) return;
    let d = document.createElement('div'); d.id = 'meg-genel'; d.className = 'meg-genel'; d.innerHTML = html;
    alan.insertBefore(d, alan.firstChild);
}
function megBasvuruHTML() {
    return '<div class="meg-kart meg-basvuru"><div class="meg-bas">🧑‍🏫 Yeni eğitmen başvurusu (' + MEG.basvuru.length + ')' + megYeni() + '</div>'
        + MEG.basvuru.map(b => '<div class="meg-bsat"><span><b>' + megEsc(b.ad) + '</b><small>' + megEsc(b.telefon || '') + ' · ' + new Date(b.olusturma).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small></span>'
            + '<span class="meg-bdug"><button class="meg-btn ana" onclick="megBasvuruKarar(' + b.id + ', true)">✓ Onayla</button><button class="meg-btn" onclick="megBasvuruKarar(' + b.id + ', false)">Reddet</button></span></div>').join('')
        + '<div class="meg-alt">Onaylanan eğitmen yoklama, sporcu kartları ve programı görür/düzeltir; aidat ve ücretleri göremez.</div></div>';
}
async function megBasvuruKarar(id, onay) {
    let b = MEG.basvuru.find(x => x.id === id); if (!b) return;
    let yap = async () => {
        try { await megApi('/egitmen-basvurular/' + id, { method: 'POST', body: JSON.stringify({ onay }) }); showToast(onay ? '✅ ' + b.ad + ' artık giriş yapabilir' : 'Başvuru silindi', 'success'); }
        catch (e) { showToast(megHata(e), 'error'); }
        MEG.basvuruT = 0; await megSaatYukle(true); megGenelEk();
    };
    if (onay) yap(); else onayIste('<b>' + megEsc(b.ad) + '</b> başvurusu silinsin mi?', yap, 'Sil', 'Vazgeç');
}

// ---------------------------------------------------------------- 5) ⏱ Saatler sekmesi
async function megYukleCiz() {
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    if (!MEG.veri) alan.innerHTML = '<div class="mgb-yukleniyor">Yükleniyor…</div>';
    await megSaatYukle(true); megCiz();
}
function megAyKaydir(f) {
    let v = MEG.veri, ay = MEG.ay || (v ? v.ay : null); if (!ay) return;
    let d = new Date(ay + '-15T12:00:00'); d.setMonth(d.getMonth() + f);
    let yeni = d.toISOString().slice(0, 7); if (v && yeni > v.bugun.slice(0, 7)) return;
    MEG.ay = yeni; megYukleCiz();
}
function megCiz() {
    let alan = document.getElementById('milo-icerik'), v = MEG.veri; if (!alan || miloAktifSekme !== 'saatler') return;
    if (!v) { alan.innerHTML = '<div class="mgb-yukleniyor">Saatler yüklenemedi — bağlantıyı kontrol et.</div>'; return; }
    let yon = megYon(), ay = v.ay, a = megAcikBugun(), kay = v.kayitlar || [];
    let ozet = {}; kay.forEach(r => { let o = ozet[r.kullanici_id] = ozet[r.kullanici_id] || { ad: r.ad, dk: 0, gun: {}, acik: 0 }; o.dk += megSure(r); o.gun[r.tarih] = 1; if (!r.cikis) o.acik++; });
    let ben = ozet[v.ben.id] || { dk: 0, gun: {}, acik: 0 };
    let ust = '<div class="meg-ust"><div><div class="meg-baslik">⏱ ' + (yon ? 'Eğitmen Saatleri' : 'Saatlerim') + megYeni() + '</div><div class="meg-alt">Giriş-çıkış saatleri · unuttuysan elle ekle ya da düzelt' + (yon ? ' · herkesi sen düzeltebilirsin' : '') + '</div></div>'
        + '<div class="meg-ay"><button class="meg-btn" aria-label="Önceki ay" onclick="megAyKaydir(-1)">‹</button><b>' + MEG_AY[+ay.slice(5) - 1] + ' ' + ay.slice(0, 4) + '</b><button class="meg-btn" aria-label="Sonraki ay" onclick="megAyKaydir(1)"' + (ay >= v.bugun.slice(0, 7) ? ' disabled' : '') + '>›</button></div></div>';
    let saatKart = megHesapVar() ? '<div class="meg-kart meg-saat' + (a ? ' icerde' : '') + '"><div><div class="meg-buyuk">' + (a ? '🟢 Salondasın' : '⏱ Bugün giriş yapılmadı') + '</div><div class="meg-alt">' + (a ? megTarih(a.tarih) + ' · ' + megEsc(a.giris) + '\'den beri' : 'Salona gelince tek dokunuş: Giriş yap') + '</div></div>'
        + '<button class="meg-btn ana buyuk" onclick="megSaatHizli()">' + (a ? '🚪 Çıkış yap' : '✅ Giriş yap') + '</button></div>' : '<div class="meg-uyari">Ortak eski PIN\'le girildi — saat girmek için kendi hesabınla gir.</div>';
    let salon = (v.salonda || []).length ? '<div class="meg-kart"><div class="meg-bas">🏠 Şu an salonda</div><div class="meg-cipler">' + v.salonda.map(s => '<span class="meg-cip">🟢 ' + megEsc(s.ad) + ' <small>' + megEsc(s.giris) + '</small></span>').join('') + '</div></div>' : '';
    let es = megAcikEski(), uyari = es.length ? '<div class="meg-uyari">⚠️ ' + es.map(r => '<b>' + megTarih(r.tarih) + '</b> (' + megEsc(r.giris) + ') <button class="meg-btn" onclick="megDuzenle(' + r.id + ')">Çıkışı yaz</button>').join(' · ') + '</div>' : '';
    let sayilar = yon ? '<div class="meg-kart"><div class="meg-bas">👥 Bu ay</div><div class="meg-tablo-kap"><table class="meg-tablo"><thead><tr><th>Eğitmen</th><th>Gün</th><th>Toplam</th><th></th></tr></thead><tbody>'
        + (Object.keys(ozet).length ? Object.keys(ozet).map(k => ozet[k]).sort((x, y) => y.dk - x.dk).map(o => '<tr><td><b>' + megEsc(o.ad) + '</b></td><td>' + Object.keys(o.gun).length + '</td><td>' + megSureYazi(o.dk) + '</td><td>' + (o.acik ? '<span class="meg-rozet">' + o.acik + ' çıkışsız</span>' : '') + '</td></tr>').join('') : '<tr><td colspan="4" class="meg-alt">Bu ay kayıt yok.</td></tr>')
        + '</tbody></table></div><div class="meg-dug"><button class="meg-btn" onclick="megCsv()">⬇ Excel (CSV)</button></div></div>'
        : '<div class="meg-sayilar"><div><b>' + Object.keys(ben.gun).length + '</b><small>gün</small></div><div><b>' + megSureYazi(ben.dk) + '</b><small>toplam</small></div><div><b>' + (Object.keys(ben.gun).length ? megSureYazi(Math.round(ben.dk / Object.keys(ben.gun).length)) : '–') + '</b><small>günlük ort.</small></div></div>';
    let satirlar = kay.map(r => '<div class="meg-sat' + (r.cikis ? '' : ' acik') + '"><span class="meg-gun"><b>' + megTarih(r.tarih) + '</b><small>' + ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][new Date(r.tarih + 'T12:00:00').getDay()] + '</small></span>'
        + '<span class="meg-icerik">' + (yon ? '<b>' + megEsc(r.ad) + '</b> · ' : '') + megEsc(r.giris) + ' – ' + (r.cikis ? megEsc(r.cikis) : '<i>çıkış yok</i>') + (r.cikis ? ' <small>(' + megSureYazi(megSure(r)) + ')</small>' : '') + (r.elle ? ' <small title="' + megEsc(r.guncelleyen ? 'düzelten: ' + r.guncelleyen : 'elle') + '">✏️</small>' : '') + (r.not_metin ? '<small class="meg-not">' + megEsc(r.not_metin) + '</small>' : '') + '</span>'
        + '<button class="meg-btn" onclick="megDuzenle(' + r.id + ')" aria-label="Düzenle">Düzenle</button></div>').join('');
    alan.innerHTML = '<div class="meg">' + ust + uyari + saatKart + salon + (yon && MEG.basvuru.length ? megBasvuruHTML() : '') + sayilar
        + '<div class="meg-kart"><div class="meg-bas" style="display:flex;justify-content:space-between;align-items:center;gap:8px">📋 Kayıtlar<button class="meg-btn" onclick="megDuzenle(null)">＋ Elle ekle</button></div>' + (satirlar || '<div class="meg-alt">Bu ay kayıt yok.</div>') + '</div></div>';
}
function megDuzenle(id) {
    let v = MEG.veri, r = id ? (v.kayitlar || []).concat(v.acik || []).find(x => x.id === id) : null, yon = megYon();
    let kisiSec = !r && yon ? '<label class="meg-lab">Eğitmen<select id="meg-d-kisi" class="milo-input">' + (v.egitmenler || []).map(k => '<option value="' + k.id + '"' + (k.id === v.ben.id ? ' selected' : '') + '>' + megEsc(k.ad) + '</option>').join('') + '</select></label>' : '';
    onayIste('<div style="text-align:left"><b>' + (r ? '✏️ Saati düzelt' + (yon ? ' · ' + megEsc(r.ad) : '') : '＋ Elle saat ekle') + '</b><div class="meg-form">' + kisiSec
        + '<label class="meg-lab">Tarih<input type="date" id="meg-d-tarih" class="milo-input" max="' + v.bugun + '" value="' + (r ? r.tarih : v.bugun) + '"></label>'
        + '<div class="meg-iki"><label class="meg-lab">Giriş<input type="time" id="meg-d-giris" class="milo-input" value="' + (r ? r.giris : '') + '"></label><label class="meg-lab">Çıkış<input type="time" id="meg-d-cikis" class="milo-input" value="' + (r && r.cikis ? r.cikis : '') + '"></label></div>'
        + '<label class="meg-lab">Not (isteğe bağlı)<input id="meg-d-not" class="milo-input" maxlength="200" value="' + megEsc(r && r.not_metin ? r.not_metin : '') + '" placeholder="ör. yarışma, telafi dersi"></label>'
        + (r ? '<button class="meg-btn sil" onclick="megSil(' + r.id + ')">🗑 Bu kaydı sil</button>' : '') + '</div></div>',
        () => megDuzenKaydet(r ? r.id : null), '💾 Kaydet', 'Vazgeç');
}
async function megDuzenKaydet(id) {
    let v = x => (document.getElementById(x) || {}).value || '', g = { tarih: v('meg-d-tarih'), giris: v('meg-d-giris'), cikis: v('meg-d-cikis') || null, not: v('meg-d-not') };
    try {
        if (id) await megApi('/egitmen-saat/' + id, { method: 'PUT', body: JSON.stringify(g) });
        else { let k = document.getElementById('meg-d-kisi'); await megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify(Object.assign({ islem: 'elle', kullaniciId: k ? +k.value : undefined }, g)) }); }
        showToast('💾 Kaydedildi', 'success');
    } catch (e) { showToast(megHata(e), 'error'); }
    megSaatYukle(true);
}
function megSil(id) {
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    onayIste('Bu saat kaydı silinsin mi?', async () => { try { await megApi('/egitmen-saat/' + id, { method: 'DELETE' }); showToast('Silindi', 'success'); } catch (e) { showToast(megHata(e), 'error'); } megSaatYukle(true); }, 'Sil', 'Vazgeç');
}
function megCsv() {
    let v = MEG.veri; if (!v) return;
    let s = 'Eğitmen;Tarih;Giriş;Çıkış;Süre (dk);Not\n' + (v.kayitlar || []).slice().reverse().map(r => [r.ad, r.tarih, r.giris, r.cikis || '', megSure(r), (r.not_metin || '').replace(/;/g, ',')].join(';')).join('\n');
    let a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + s], { type: 'text/csv;charset=utf-8' })); a.download = 'milo-egitmen-saatleri-' + v.ay + '.csv'; a.click();
}

(function () {
    let st = document.createElement('style');
    st.textContent = [
        'body.milo-egitmen-rol #milo-tab-bar [data-sekme="aidat"],body.milo-egitmen-rol .milo-serit-btn[onclick*="aidat"],body.milo-egitmen-rol [onclick^="paraGoster("],body.milo-egitmen-rol [onclick*="ynGit(\'aidat"],body.milo-egitmen-rol [id^="mpk-od-"],body.milo-egitmen-rol .mpk-tutar,body.milo-egitmen-rol .md-odeme,body.milo-egitmen-rol .md-bolum:has(.md-odemeler){display:none!important}',
        '.meg-ust-btn{background:var(--milo-card);color:var(--milo-ink);border:none;padding:6px 10px;border-radius:8px;font-size:11px;font-weight:bold;cursor:pointer}.meg-ust-btn.icerde{background:#dcfce7;color:#166534}',
        '.meg-kayit-btn b{color:var(--milo-teal,#0d9488)}',
        '.meg{display:flex;flex-direction:column;gap:12px;max-width:900px;margin:0 auto}.meg-ust{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}.meg-baslik{font-size:22px;font-weight:800}',
        '.meg-alt{font-size:12.5px;color:var(--milo-ink-dim);line-height:1.45}.meg-ay{display:flex;align-items:center;gap:8px}.meg-ay b{min-width:110px;text-align:center}',
        '.meg-kart{background:var(--milo-card);border:1px solid var(--milo-line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}.meg-bas{font-weight:800;font-size:14px}',
        '.meg-saat{flex-direction:row;justify-content:space-between;align-items:center;flex-wrap:wrap}.meg-saat.icerde{border-color:#22c55e;background:color-mix(in srgb,#22c55e 8%,var(--milo-card))}.meg-buyuk{font-size:18px;font-weight:800}',
        '.meg-btn{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--milo-line);background:var(--milo-card-raised,var(--milo-card));color:var(--milo-ink);font-weight:700;font-size:13px;cursor:pointer;font-family:inherit}.meg-btn:disabled{opacity:.4}',
        '.meg-btn.ana{background:var(--milo-teal,#0d9488);border-color:transparent;color:#fff}.meg-btn.buyuk{min-height:52px;font-size:16px;padding:0 22px}.meg-btn.sil{color:#dc2626;margin-top:4px}',
        '.meg-uyari{padding:10px 14px;border-radius:12px;background:#fef3c7;color:#92400e;font-size:13px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}',
        '.meg-cipler{display:flex;flex-wrap:wrap;gap:6px}.meg-cip{padding:6px 10px;border-radius:999px;background:color-mix(in srgb,#22c55e 12%,var(--milo-card));font-size:13px;font-weight:700}.meg-cip small{opacity:.7;font-weight:600}',
        '.meg-sayilar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.meg-sayilar>div{background:var(--milo-card);border:1px solid var(--milo-line);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center}.meg-sayilar b{font-size:18px}.meg-sayilar small{font-size:11.5px;color:var(--milo-ink-dim)}',
        '.meg-tablo-kap{overflow-x:auto}.meg-tablo{width:100%;border-collapse:collapse;font-size:13px}.meg-tablo th{text-align:left;font-size:11px;color:var(--milo-ink-dim);padding:6px}.meg-tablo td{padding:8px 6px;border-top:1px solid var(--milo-line)}.meg-rozet{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e}',
        '.meg-dug{display:flex;gap:8px;flex-wrap:wrap}',
        '.meg-sat{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--milo-line)}.meg-sat.acik .meg-icerik i{color:#b45309;font-weight:700}.meg-gun{display:flex;flex-direction:column;min-width:52px}.meg-gun small{font-size:11px;color:var(--milo-ink-dim)}',
        '.meg-icerik{flex:1;min-width:0;font-size:14px}.meg-icerik small{color:var(--milo-ink-dim)}.meg-not{display:block}',
        '.meg-form{display:flex;flex-direction:column;gap:8px;margin-top:10px}.meg-lab{display:flex;flex-direction:column;gap:4px;font-size:12px;font-weight:700;color:var(--milo-ink-dim)}.meg-lab .milo-input{margin:0}.meg-iki{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
        '.meg-genel{display:flex;flex-direction:column;gap:10px;max-width:1200px;margin:0 auto 12px}.meg-bsat{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--milo-line)}.meg-bsat small{display:block;font-size:12px;color:var(--milo-ink-dim)}.meg-bdug{display:flex;gap:6px}',
        '.meg-yeni{font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;background:#22c55e;color:#fff;vertical-align:middle}',
        '@media (max-width:520px){.meg-saat .meg-btn.buyuk{width:100%}.meg-ust-btn b{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
})();
