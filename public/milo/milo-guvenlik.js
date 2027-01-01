/* 🔐 Milo Güvenlik / Hesabım (v690, kullanıcı: "Dağ'a yaptığın Güvenlik yenilemesini Milo'da da yap"). DAĞ v682 ile aynı düzen:
   guv-* stilleri /styles.css'ten gelir, renkler burada Milo temasına bağlanır. Antrenör yalnız kendi hesabını görür.
   Adlar onclick içine yazılmaz (mgvAd(id)). Sunucu: src/routes/giris.ts (/api/milo/giris/…). */
let _mgvVeri = null;
const MGV_IK = { parmak: 'M7 11a5 5 0 0 1 10 0v2M12 11v3a7 7 0 0 1-1.500 4.500M8.500 13.500a9 9 0 0 1-1 4M15.500 14.500a13 13 0 0 1-1 5M4.500 12V11a7.500 7.500 0 0 1 3-6M10 3.700A7.500 7.500 0 0 1 19.500 11v1.500', anahtar: 'M14.500 9.500a4 4 0 1 0-3.400 3.950L13 15.300h2v2h2v2h3v-3l-5.700-5.700a4 4 0 0 0 .2-1.100M9 8.500h.01', cikis: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 8l-4 4 4 4M6 12h9', telefon: 'M8 3h8a1.500 1.500 0 0 1 1.500 1.500v15A1.500 1.500 0 0 1 16 21H8a1.500 1.500 0 0 1-1.500-1.500v-15A1.500 1.500 0 0 1 8 3M11 18h2', bilgisayar: 'M4 5h16v11H4zM9 20h6M12 16v4', arti: 'M12 5v14M5 12h14', ok: 'M9 6l6 6-6 6' };
const MGV_OLAY = { giris: 'Giriş yaptı', cikis: 'Çıkış yaptı', kurulum: 'Kurulum', 'giris-kilitlendi': 'Yanlış PIN, giriş kilitlendi', 'pin-degisti': 'PIN değiştirdi', 'kullanici-ekle': 'Kullanıcı ekledi', 'kullanici-guncelle': 'Kullanıcı güncelledi', 'cihaz-cikar': 'Cihaz çıkardı', 'passkey-ekle': 'Face ID / parmak izi ekledi', 'passkey-sil': 'Face ID / parmak izi sildi', 'aidat-pin': 'Aidat PIN\'i', 'aidat-desen': 'Aidat deseni', islem: 'İşlem' };
const mgvIk = a => '<svg class="guv-ik" viewBox="0 0 24 24" aria-hidden="true"><path d="' + MGV_IK[a] + '"/></svg>';
const mgvAd = id => (((_mgvVeri || {}).kullanicilar || []).find(k => k.id === id) || { ad: '' }).ad;
function mgvZaman(t) {
    if (!t) return '—'; let dk = Math.round((Date.now() - t) / 60000), d = new Date(t);
    return dk < 1 ? 'az önce' : dk < 60 ? dk + ' dk önce' : dk < 1440 ? Math.round(dk / 60) + ' sa önce' : d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) + ' ' + d.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
}
function miloAyarlarAc() { let m = document.getElementById('milo-ayarlar-modal'); m.style.display = 'block'; m.scrollTop = 0; miloGuvenlikYukle(); }
function miloAyarlarKapat() { document.getElementById('milo-ayarlar-modal').style.display = 'none'; }
async function miloGuvenlikYukle() {
    let kap = document.getElementById('milo-guvenlik-icerik'); if (!kap || !miloOturum) return;
    if (miloOturum.rol !== 'yonetici') { _mgvVeri = null; kap.innerHTML = '<div class="guv"><div class="guv-sut">' + mgvHesap(miloOturum) + '</div></div>'; return; }
    if (!kap.querySelector('.guv')) kap.innerHTML = '<div class="guv"><div class="guv-sut">' + mgvHesap(miloOturum) + '<p class="guv-bos">Yükleniyor…</p></div></div>';
    let r = await miloGirisApi('/yonetim').catch(() => ({ ok: false, status: 0, data: {} }));
    let yerine = ic => { kap.innerHTML = '<div class="guv"><div class="guv-sut">' + mgvHesap(miloOturum) + ic + '</div></div>'; };
    if (r.status === 403 && r.data.error === 'yetki-tazele') return yerine('<section class="guv-k"><h3>Kullanıcılar ve cihazlar</h3><div class="guv-l"><div class="guv-ac"><small>Bu bölüm için PIN\'ini yeniden girmen gerekiyor.</small><button type="button" class="guv-b ana" onclick="miloPinTazele(miloGuvenlikYukle)">PIN\'i gir</button></div></div></section>');
    if (!r.ok) return yerine('<section class="guv-k"><div class="guv-l"><div class="guv-ac"><small>Kullanıcılar ve cihazlar yüklenemedi. İnternet bağlantısını kontrol et.</small><button type="button" class="guv-b" onclick="miloGuvenlikYukle()">Tekrar dene</button></div></div></section>');
    _mgvVeri = r.data; mgvCiz();
}
const mgvAv = ad => '<span class="guv-av" aria-hidden="true">' + miloEsc((ad || '?').trim().charAt(0).toLocaleUpperCase('tr-TR')) + '</span>', mgvRol = k => k.rol === 'yonetici' ? 'Yönetici' : 'Antrenör';
const mgvBlok = (baslik, alt, ic) => '<section class="guv-k"><h3>' + baslik + '</h3>' + (alt ? '<p>' + alt + '</p>' : '') + '<div class="guv-l">' + ic + '</div></section>';
function mgvHesap(ben) {
    let satir = (ik, yazi, f, ek) => '<button type="button" class="guv-s guv-t' + (ek || '') + '" onclick="' + f + '"><span class="guv-kutu">' + mgvIk(ik) + '</span><span class="guv-y"><b>' + yazi + '</b></span>' + mgvIk('ok') + '</button>';
    return '<section class="guv-k"><div class="guv-ben">' + mgvAv(ben.ad) + '<span class="guv-y"><b>' + miloEsc(ben.ad) + '</b><small>' + mgvRol(ben) + ' hesabı</small></span>' + (bugunISO() <= '2027-01-30' ? '<i class="dag-yeni">YENİ</i>' : '') + '</div><div class="guv-l">' + satir('parmak', 'Face ID / parmak izi ekle', 'miloPasskeyEkle()')
        + '<details class="guv-d guv-pinim"><summary><span class="guv-kutu">' + mgvIk('anahtar') + '</span><span class="guv-y"><b>PIN\'imi değiştir</b></span>' + mgvIk('ok') + '</summary><div class="guv-ac"><label for="mgs-mevcut">Şimdiki PIN</label><input id="mgs-mevcut" type="password" maxlength="64" autocomplete="current-password"><label for="mgs-y1">Yeni PIN (6 ya da daha çok hane)</label><input id="mgs-y1" type="password" maxlength="64" autocomplete="new-password"><label for="mgs-y2">Yeni PIN, bir daha</label><input id="mgs-y2" type="password" maxlength="64" autocomplete="new-password"><button type="button" class="guv-b ana" onclick="miloPinDegistir()">Değiştir</button><small>Diğer cihazlardaki oturumların kapanır.</small></div></details>'
        + satir('cikis', 'Çıkış yap', 'miloCikisSor()', ' tehlike') + '</div></section>';
}
function mgvCiz() {
    let kap = document.getElementById('milo-guvenlik-icerik'), v = _mgvVeri; if (!kap || !v) return;
    let fazla = (l, n, ad) => l.slice(0, n).join('') + (l.length > n ? '<details class="guv-d guv-cok"><summary>' + ad + ' (' + (l.length - n) + ')' + mgvIk('ok') + '</summary>' + l.slice(n).join('') + '</details>' : ''), bos = y => '<div class="guv-bos">' + y + '</div>';
    let kisi = k => { let b = k.id === v.ben; return '<details class="guv-d guv-kisi' + (k.aktif ? '' : ' pasif') + '"><summary>' + mgvAv(k.ad) + '<span class="guv-y"><b>' + miloEsc(k.ad) + (b ? ' <i>sen</i>' : '') + '</b><small>' + mgvRol(k) + ' · ' + (k.son_giris ? 'son giriş ' + mgvZaman(k.son_giris) : 'hiç girmedi') + '</small></span>' + mgvIk('ok') + '</summary><div class="guv-ac">'
        + (k.aktif ? '<label for="mgv-pin-' + k.id + '">Yeni PIN belirle</label><div class="guv-f"><input id="mgv-pin-' + k.id + '" type="text" placeholder="6 ya da daha çok hane" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="guv-b ana" onclick="miloKullaniciPin(' + k.id + ')">Kaydet</button></div><small>Açık oturumları kapanır, yeni PIN\'i sen iletirsin.</small>' : '')
        + (b ? '' : '<button type="button" class="guv-b' + (k.aktif ? ' tehlike' : ' ana') + '" onclick="miloKullaniciErisim(' + k.id + ', ' + !k.aktif + ')">' + (k.aktif ? 'Erişimi kapat' : 'Erişimi aç') + '</button>') + '</div></details>'; };
    let acik = v.kullanicilar.filter(k => k.aktif), kapali = v.kullanicilar.filter(k => !k.aktif);
    let cihaz = v.cihazlar.slice().sort((a, b) => (b.benim ? 1 : 0) - (a.benim ? 1 : 0)).map(c => '<div class="guv-s"><span class="guv-kutu">' + mgvIk(/windows|mac|linux|chrome os/i.test(c.cihaz || '') ? 'bilgisayar' : 'telefon') + '</span><span class="guv-y"><b>' + miloEsc(c.ad || '?') + (c.benim ? ' <i>bu cihaz</i>' : '') + '</b><small>' + miloEsc(c.cihaz || 'Cihaz') + ' · ' + mgvZaman(c.son_kullanim) + (c.hatirla ? ' · hatırlanıyor' : '') + '</small></span><button type="button" class="guv-b tehlike" onclick="miloCihazCikar(\'' + c.id + '\', ' + !!c.benim + ')" aria-label="' + (c.benim ? 'Bu cihazdan çık' : 'Cihazı çıkar') + '">Çıkar</button></div>');
    let parmak = v.passkeyler.map(p => '<div class="guv-s"><span class="guv-kutu">' + mgvIk('parmak') + '</span><span class="guv-y"><b>' + miloEsc(p.ad || '?') + '</b><small>' + miloEsc(p.cihaz || 'Cihaz') + ' · ' + (p.son_kullanim ? 'son kullanım ' + mgvZaman(p.son_kullanim) : 'eklendi ' + mgvZaman(p.olusturma)) + '</small></span><button type="button" class="guv-b tehlike" onclick="miloPasskeySil(\'' + miloEsc(p.id) + '\')">Sil</button></div>');
    let gunluk = v.gunluk.map(g => '<div class="guv-s guv-g' + (g.olay === 'giris-kilitlendi' ? ' uyari' : '') + '"><span class="guv-y"><b>' + miloEsc(g.ad || '—') + ' <em>' + miloEsc(MGV_OLAY[g.olay] || g.olay) + '</em></b>' + (g.detay ? '<small>' + miloEsc(g.detay) + '</small>' : '') + '</span><time>' + mgvZaman(g.zaman) + '</time></div>');
    kap.innerHTML = '<div class="guv"><div class="guv-sut">' + mgvHesap(v.kullanicilar.find(k => k.id === v.ben) || miloOturum)
        + mgvBlok('Kullanıcılar', 'PIN yenilemek ya da erişim kapatmak için isme dokun.', acik.map(kisi).join('') + (kapali.length ? '<details class="guv-d guv-cok"><summary>Erişimi kapalı (' + kapali.length + ')' + mgvIk('ok') + '</summary>' + kapali.map(kisi).join('') + '</details>' : '')
            + '<details class="guv-d guv-ekle"><summary><span class="guv-kutu">' + mgvIk('arti') + '</span><span class="guv-y"><b>Kişi ekle</b></span></summary><div class="guv-ac"><label for="mgs-yeni-ad">Ad soyad</label><input id="mgs-yeni-ad" maxlength="40" autocomplete="off"><label for="mgs-yeni-rol">Yetkisi</label><select id="mgs-yeni-rol"><option value="egitmen">Antrenör</option><option value="yonetici">Yönetici</option></select><label for="mgs-yeni-pin">PIN (6 ya da daha çok hane)</label><input id="mgs-yeni-pin" type="text" maxlength="64" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="guv-b ana" onclick="miloKullaniciEkle()">Ekle</button></div></details>')
        + mgvBlok('Aidat PIN\'i', v.aidatPinAyarli ? 'Aidat için ayrı bir PIN ayarlı.' : 'Ayrı PIN yok, aidat herkesin kendi PIN\'iyle açılır.', '<div class="guv-ac"><label for="milo-aidat-pin">' + (v.aidatPinAyarli ? 'Yeni aidat PIN\'i' : 'Ayrı aidat PIN\'i belirle') + '</label><div class="guv-f"><input id="milo-aidat-pin" type="password" placeholder="6 ya da daha çok hane" maxlength="64" autocomplete="new-password"><button type="button" class="guv-b ana" onclick="miloAidatPinKaydet(false)">Kaydet</button></div><small>Değişince aidat için kurulan Face ID ve desen sıfırlanır.</small>' + (v.aidatPinAyarli ? '<button type="button" class="guv-b tehlike" onclick="miloAidatPinKaydet(true)">Ayrı PIN\'i kaldır</button>' : '') + '</div>') + '</div><div class="guv-sut">'
        + mgvBlok('Giriş yapılmış cihazlar', 'Kaybolan cihazı çıkar, hemen PIN sormaya başlar.', cihaz.length ? fazla(cihaz, 4, 'Diğer cihazlar') : bos('Açık oturum yok.'))
        + mgvBlok('Face ID / parmak izi kayıtları', '', parmak.length ? fazla(parmak, 4, 'Diğer kayıtlar') : bos('Henüz kayıt yok.'))
        + mgvBlok('Son işlemler', '', gunluk.length ? fazla(gunluk, 6, 'Daha eskiler') : bos('Kayıt yok.')) + '</div></div>';
}
// ---- işlemler
// Taze PIN gereken işlemden önce (15 dk kuralı) PIN iste. Tarayıcının kutusu PIN'i açık gösteriyordu; kendi penceremiz gizli yazar.
function miloPinTazele(sonra) {
    let e = document.getElementById('milo-pin-sor'); if (e) e.remove();
    e = document.createElement('div'); e.id = 'milo-pin-sor'; e.innerHTML = '<form class="guv-l" role="dialog" aria-modal="true" aria-labelledby="mps-b"><h3 id="mps-b">PIN\'ini yeniden gir</h3><p>Güvenlik için soruyoruz.</p><input id="mps-pin" type="password" maxlength="64" autocomplete="current-password" aria-label="PIN"><p class="hata" role="alert" hidden></p><div class="guv-f"><button type="button" class="guv-b">Vazgeç</button><button class="guv-b ana">Devam</button></div></form>';
    e.firstChild.classList.add('guv'); document.body.appendChild(e); let i = e.querySelector('input'), h = e.querySelector('.hata'); i.focus();
    e.querySelector('button[type=button]').onclick = () => e.remove(); e.addEventListener('keydown', x => { if (x.key === 'Escape') e.remove(); });
    e.firstChild.onsubmit = async x => {
        x.preventDefault(); let pin = i.value.trim(), d = e.querySelector('.ana'); if (!pin || d.disabled) return; d.disabled = true;
        let r = await miloGirisApi('/dogrula', { pin }).catch(() => ({ ok: false, status: 0, data: {} })); d.disabled = false;
        if (!r.ok) { h.hidden = false; h.textContent = r.status ? miloGirisHata(r) : 'Bağlantı yok, tekrar dene.'; i.value = ''; i.focus(); return; }
        miloYetkiSon = Date.now(); e.remove(); if (sonra) sonra();
    };
}
async function miloYonetimIstek(yol, govde, metod, basari) {
    let r = await miloGirisApi(yol, govde, metod).catch(() => ({ ok: false, status: 0, data: {} }));
    if (r.status === 403 && r.data.error === 'yetki-tazele') { miloPinTazele(() => miloYonetimIstek(yol, govde, metod, basari)); return; }
    if (!r.ok) return showToast(r.status ? miloGirisHata(r) : 'Bağlantı yok, tekrar dene.', 'error');
    if (basari) showToast(basari, 'success');
    miloGuvenlikYukle();
}
const mgvDeger = id => ((document.getElementById(id) || {}).value || '').trim();
function miloKullaniciEkle() { let ad = mgvDeger('mgs-yeni-ad'); miloYonetimIstek('/yonetim/kullanici', { ad, rol: mgvDeger('mgs-yeni-rol'), pin: mgvDeger('mgs-yeni-pin') }, 'POST', '✅ ' + ad + ' eklendi. PIN\'ini kendisine ilet.'); }
function miloKullaniciPin(id) { let pin = mgvDeger('mgv-pin-' + id); if (!pin) return showToast('Yeni PIN\'i yaz.', 'warning'); miloYonetimIstek('/yonetim/kullanici/' + id, { pin }, 'PUT', '🔑 ' + mgvAd(id) + ' için PIN yenilendi, açık oturumları kapatıldı.'); }
function miloKullaniciErisim(id, ac) { let ad = mgvAd(id); if (!ac && !confirm(ad + ' için erişim kapatılsın mı?\n\nBütün cihazlardaki oturumları ve parmak izi kayıtları hemen silinir.')) return; miloYonetimIstek('/yonetim/kullanici/' + id, { aktif: ac }, 'PUT', ad + (ac ? ' için erişim açıldı.' : ' için erişim kapatıldı.')); }
function miloCikisSor() { if (confirm('Bu cihazdan çıkış yapılsın mı?')) miloCikisYap(); }
function miloCihazCikar(id, benim) { if (benim) return miloCikisSor(); if (confirm('Bu cihazın oturumu kapatılsın mı? O cihaz bir sonraki işlemde PIN soracak.')) miloYonetimIstek('/yonetim/cihaz/' + encodeURIComponent(id), undefined, 'DELETE', 'Cihaz çıkarıldı.'); }
function miloPasskeySil(id) { if (confirm('Bu Face ID / parmak izi kaydı silinsin mi?')) miloYonetimIstek('/yonetim/passkey/' + encodeURIComponent(id), undefined, 'DELETE', 'Kayıt silindi.'); }
function miloAidatPinKaydet(kaldir) {
    let pin = kaldir ? null : mgvDeger('milo-aidat-pin'); if (!kaldir && pin.length < 6) return showToast('Aidat PIN\'i en az 6 hane olmalı.', 'warning');
    miloYonetimIstek('/yonetim/aidat-pin', { pin }, 'PUT', kaldir ? 'Aidat PIN\'i kaldırıldı.' : '💳 Aidat PIN\'i ayarlandı.');
}
async function miloPinDegistir() {
    let m = mgvDeger('mgs-mevcut'), y1 = mgvDeger('mgs-y1'), y2 = mgvDeger('mgs-y2'); if (!m || !y1) return showToast('Şimdiki ve yeni PIN\'i yaz.', 'warning'); if (y1 !== y2) return showToast('Yeni PIN\'ler aynı değil.', 'error');
    let r = await miloGirisApi('/pin-degistir', { mevcutPin: m, yeniPin: y1 }).catch(() => ({ ok: false, status: 0, data: {} }));
    if (!r.ok) return showToast(r.status ? miloGirisHata(r) : 'Bağlantı yok, tekrar dene.', 'error');
    showToast('🔑 PIN değişti, diğer cihazlardaki oturumların kapatıldı.', 'success'); miloGuvenlikYukle();
}
{ // renkler: paylaşılan guv-* stilleri DAĞ'ın turuncusunu kullanır; Milo'da temanın ana rengi
    let st = document.createElement('style'); st.textContent = `
#milo-ayarlar-modal{position:fixed;inset:0;z-index:20000;overflow-y:auto;background:var(--milo-bg);color:var(--milo-ink)}
.mgv-ust{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:12px;padding:calc(10px + env(safe-area-inset-top)) 14px 10px;background:var(--milo-bg);border-bottom:1px solid var(--milo-line)}.mgv-ust h2{margin:0;font-size:19px;font-weight:800;color:var(--milo-ink)}
.mgv-ust button{min-height:44px;padding:0 15px;border-radius:12px;border:1px solid var(--milo-line);background:var(--milo-card);color:var(--milo-ink);font:inherit;font-weight:700;cursor:pointer}
#milo-guvenlik-icerik{padding:18px 14px calc(40px + env(safe-area-inset-bottom))}
#milo-ayarlar-modal .guv,#milo-pin-sor .guv{--accent-orange:var(--milo-teal)!important;--bg-panel:var(--milo-card)!important;--bg-main:var(--milo-bg)!important;--text-main:var(--milo-ink)!important;--text-muted:var(--milo-ink-dim)!important;--border-color:var(--milo-line)!important}
:is(#milo-ayarlar-modal,#milo-pin-sor) .guv .guv-b.ana,#milo-ayarlar-modal .guv-ben .guv-av,#milo-ayarlar-modal .guv-ekle>summary .guv-kutu{color:#fff}html.milo-tema-gece :is(#milo-ayarlar-modal,#milo-pin-sor) .guv .guv-b.ana,html.milo-tema-gece #milo-ayarlar-modal .guv-ben .guv-av,html.milo-tema-gece #milo-ayarlar-modal .guv-ekle>summary .guv-kutu{color:#1a0c00}
html.milo-tema-sade #milo-ayarlar-modal .guv .guv-b.tehlike,html.milo-tema-sade #milo-ayarlar-modal .guv-t.tehlike :is(.guv-y b,.guv-kutu){color:#b3261e}
#milo-pin-sor{position:fixed;inset:0;z-index:20010;background:rgba(0,0,0,.72);display:grid;place-items:center;padding:16px}#milo-pin-sor form{display:flex;flex-direction:column;gap:12px;max-width:340px;padding:20px;background:var(--milo-opak,var(--milo-bg));border-radius:20px}#milo-pin-sor form>:not(input){border-top:0!important}#milo-pin-sor h3,#milo-pin-sor p{margin:0}#milo-pin-sor p{font-size:14px;color:var(--milo-ink-dim)}#milo-pin-sor .hata{color:#e5484d;font-weight:700}
#milo-pin-sor input{width:100%;min-height:50px;padding:0 14px;border-radius:12px;border:1px solid var(--milo-line);background:var(--milo-bg);color:var(--milo-ink);font:inherit;font-size:20px;letter-spacing:.2em;text-align:center}#milo-pin-sor .guv-b{flex:1;min-height:48px}`;
    document.head.appendChild(st);
}
