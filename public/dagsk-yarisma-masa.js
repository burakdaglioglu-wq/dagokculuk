// 🎯 v479 Masa ekranı "A · Sıradaki odaklı" (2026-11-29). Kullanıcı: masa yarışma ekranının görüntüsünü ve 5 temayı beğenmiyordu;
// iki taslaktan (https://claude.ai/artifact/YYVfaddAtPwEyHJ7TXHQHe) A'yı seçti ("1 olsun").
// Geniş ekranda (> 600 px) sıralama turu: üstte seri + ilerleme, süre kartı, ortada SIRADA kartı (puan tuşları ekranda, açılır
// pencere yok; son ok girilince 3 sn (yön seçilince 1,4 sn) sonra kendiliğinden kaydeder ve sıradakine geçer), altta hedef hedef herkesin durumu,
// sağda canlı sıralama. Kayıt uygulamanın kendi yolundan (yzGirisKaydet) geçer: karne, rekor anı, "son girişi düzelt" aynen çalışır.
// Eski panel "Ayrıntılı ekran"da (dag_yz_masa_genis = 'eski'). Telefon (≤ 600 px) Hedef hattı ayrı (dag_yz_masa). ym* öneki.
const YM_ANAHTAR = 'dag_yz_masa_genis';
let _ym = { id: null, seri: null, k: null, secili: null, oklar: [], yon: [], yer: null, z: null, bar: null };

function ymEsc(s) { return typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function ymIkon(ad) {
    let y = {
        tv: '<rect x="3" y="5" width="18" height="12" rx="2"/><path d="M8 21h8M12 17v4"/>',
        kisi: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.8-3.2 3-5 5.5-5s4.7 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c2.4.2 4.2 1.9 4.9 4.8"/>',
        menu: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>',
        arti: '<path d="M12 5v14M5 12h14"/>',
        geri: '<path d="M15 18l-6-6 6-6"/>',
        tablo: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>',
        video: '<rect x="3" y="7" width="12" height="10" rx="2"/><path d="M15 10l6-3v10l-6-3"/>',
        olcer: '<circle cx="12" cy="13" r="8"/><path d="M12 13V9M10 2h4"/>'
    }[ad] || '';
    return '<svg class="ym-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + y + '</svg>';
}
function ymGenis() { return !(typeof yaHatGenislik === 'function' ? yaHatGenislik() : (window.innerWidth || 1000) <= 600); }
function ymUygun(o) { let d = o && o.durum; return !!(d && d.asama === 'tur' && d.ayar && !d.ayar.dogrudan && !d.ayar.minik && ymGenis()); }
function ymEskiMi() { try { return localStorage.getItem(YM_ANAHTAR) === 'eski'; } catch (e) { return false; } }
function ymMi(o) { return ymUygun(o) && !ymEskiMi(); }
function ymSec(m) { try { if (m === 'eski') localStorage.setItem(YM_ANAHTAR, 'eski'); else localStorage.removeItem(YM_ANAHTAR); } catch (e) {} ymOtoIptal(); yzCiz(); window.scrollTo(0, 0); }
function ymGunduz() { try { return typeof yzAnaTema === 'function' && yzAnaTema() === 'kagit'; } catch (e) { return false; } }

// Şu an puanı girilecek sporcu: koçun dokunduğu (henüz girmemişse) ya da hedef sırasındaki ilk girmemiş sporcu.
function ymAktif(o) {
    let d = o.durum, f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1);
    if (_ym.id !== d.id || _ym.seri !== seri) { ymOtoIptal(); _ym.id = d.id; _ym.seri = seri; _ym.secili = null; _ym.oklar = []; _ym.k = null; }
    let k = _ym.secili && d.katilimci.indexOf(_ym.secili) !== -1 && !yzSkor(o, _ym.secili)[seri] ? _ym.secili : null;
    if (!k) { _ym.secili = null; let s = yaSiradaki(o); k = s && s.k; }
    if (k !== _ym.k) { ymOtoIptal(); _ym.k = k; _ym.oklar = []; }
    return { k: k, seri: seri, f: f, son: seri >= f.seri - 1, n: k ? yzOkSayiK(d, k) : 0 };
}
function ymOtoIptal() { if (_ym.z) { clearTimeout(_ym.z); _ym.z = null; } }
function ymTus(p) {
    let o = yzOku(); if (!o.durum) return; let a = ymAktif(o); if (!a.k || _ym.oklar.length >= a.n) return;
    if (!_ym.oklar.length) _ym.yon = [];
    _ym.oklar.push(p); _ym.yon[_ym.oklar.length - 1] = null; _ym.yer = null;
    if (_ym.oklar.length >= a.n) { ymOtoIptal(); _ym.z = setTimeout(ymKaydet, 3000); } // son okun yönü için süre (v636; önce 1,4 sn)
    yzCiz();
}
// 🧭 v636 Yön (isteğe bağlı): puandan sonra okun gittiği yöne dokun → son oka (ya da dokunulan ok kutusuna) yazılır. Sıradaki puana basmak yönü atlar.
function ymYonOk() { let n = _ym.oklar.length; return !n ? -1 : _ym.yer != null && _ym.yer < n ? _ym.yer : n - 1; }
function ymYon(y) {
    let i = ymYonOk(), o = yzOku(); if (i < 0 || !o.durum) return; let a = ymAktif(o); if (!a.k || !_ym.oklar.length) return;
    if (y === '●' && !/^(X|10)$/.test(_ym.oklar[i])) return;
    _ym.yon[i] = _ym.yon[i] === y ? null : y; _ym.yer = null;
    if (_ym.oklar.length >= a.n) { ymOtoIptal(); _ym.z = setTimeout(ymKaydet, 1400); }
    yzCiz();
}
function ymYer(i) { ymOtoIptal(); _ym.yer = ymYonOk() === i && _ym.yer != null ? null : i; yzCiz(); }
function ymPedHTML() {
    let i = ymYonOk(), p = _ym.oklar[i], ad = { '↖': 'sol üst', '↑': 'yukarı', '↗': 'sağ üst', '←': 'sol', '●': 'tam orta', '→': 'sağ', '↙': 'sol alt', '↓': 'aşağı', '↘': 'sağ alt' };
    return '<div class="ym-ped" role="group" aria-label="Ok hangi yöne gitti?">' + Object.keys(YZ_YON).map(function (y) {
        return '<button type="button" class="' + (i >= 0 && _ym.yon[i] === y ? 'sec' : '') + '" onclick="ymYon(\'' + y + '\')" aria-label="' + ad[y] + '" aria-pressed="' + (i >= 0 && _ym.yon[i] === y) + '"' + (i < 0 || (y === '●' && !/^(X|10)$/.test(p)) ? ' disabled' : '') + '>' + y + '</button>';
    }).join('') + '</div>';
}
function ymSil() { ymOtoIptal(); if (_ym.oklar.length) { _ym.oklar.pop(); _ym.yon.length = _ym.oklar.length; _ym.yer = null; yzCiz(); } }
function ymKaydet() {
    ymOtoIptal();
    let o = yzOku(), d = o.durum; if (!d) return; let a = ymAktif(o);
    if (!a.k || _ym.oklar.length < a.n) return;
    // Uygulamanın kayıt yolu: _yz.giris'i pencere açmadan kurup yzGirisKaydet. "Sıradakine geç" penceresi açmasın diye geçici kapalı.
    let sir = _yz.siradaki, yuz = yzYuz(d), mak = yzMakaraliMi(a.k);
    _yz.giris = { k: a.k, seri: a.seri, id: d.id, oklar: _ym.oklar.slice(), okSay: a.n, konumlar: _ym.oklar.map(function (p, i) { return _ym.yon[i] ? yzYonKonum(p, _ym.yon[i], yuz, mak, i) : null; }), duzeltme: false };
    _yz.siradaki = false;
    _ym.oklar = []; _ym.secili = null; _ym.k = null;
    try { yzGirisKaydet(); } finally { _yz.siradaki = sir; }
}
// Bir sporcuya dokun: henüz girmediyse SIRADA kartına alınır; girdiyse bu serinin puanı düzeltme penceresinde açılır.
function ymSporcu(kEnc) {
    let k = decodeURIComponent(kEnc), o = yzOku(), d = o.durum; if (!d) return; let a = ymAktif(o);
    if (yzSkor(o, k)[a.seri]) return yzGirisAc(kEnc, a.seri);
    ymOtoIptal(); _ym.secili = k; _ym.oklar = []; _ym.k = null; yzCiz();
}
// Canlı sıralamada satıra dokun: o sporcunun serileri — birine dokun, düzelt.
function ymSeriler(kEnc) {
    let k = decodeURIComponent(kEnc), o = yzOku(), d = o.durum; if (!d) return; let f = yzFormat(d), s = yzSkor(o, k), son = Math.min(d.seri, f.seri - 1);
    let b = ''; for (let i = 0; i <= son; i++) { let e = s[i]; b += '<button class="ym-sb' + (e ? '' : ' bos') + '" onclick="yaPencereKapat(); yzGirisAc(\'' + yzEnc(k) + '\',' + i + ')"><small>' + (i + 1) + '. seri</small><b>' + (e ? yzTop(e) : '+') + '</b>' + (e ? '<i>' + e.map(ymEsc).join(' ') + '</i>' : '') + '</button>'; }
    yaPencere(ymEsc(yzKAd(k)) + ' · seriler', '<div class="ym-sb-l">' + b + '</div><div class="yz-alt" style="margin-top:10px">Seriye dokun → puanı düzelt.</div>'
        + '<div class="ya-p-btn"><button class="yz-btn" onclick="yaPencereKapat(); yzAnalizAc(\'' + encodeURIComponent(k) + '\')">Sporcu analizi</button></div>');
}

function ymTuslarHTML(a) {
    let dolu = _ym.oklar.length >= a.n;
    return ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'].map(function (p) { return '<button type="button" class="ym-tus yz-tus ' + yzOkRenk(p) + '" onclick="ymTus(\'' + p + '\')"' + (dolu ? ' disabled' : '') + '>' + p + '</button>'; }).join('');
}
function ymSiraKartHTML(o, a, bek) {
    let d = o.durum;
    if (!a.k) { // seri tamam
        let sonraki = a.seri + 2, n = d.katilimci.length;
        let is = a.son
            ? '<button class="ym-ana" onclick="yzBitir()">Turu bitir · sonuçlar</button>' + (n >= 2 ? '<button class="ym-ikinci" onclick="yzBitirEleme()">Bitir → eleme</button>' : '') + '<button class="ym-ikinci" onclick="yzSeriUzat(1, true)">1 seri daha</button>'
            : '<button class="ym-ana" onclick="yzGirisSeriGec(true)">' + sonraki + '. seri + süreyi başlat</button><button class="ym-ikinci" onclick="yzGirisSeriGec(false)">' + sonraki + '. seriye geç (süre sonra)</button>';
        return '<section class="ym-sira tamam"><div class="ym-sira-ust"><div class="ym-sira-ad"><span class="ym-et yesil">' + (a.seri + 1) + '. SERİ TAMAM</span><b>' + n + ' sporcunun hepsi girildi</b></div></div><div class="ym-is">' + is + '</div></section>';
    }
    let r = (yzSiralama(o).find(function (x) { return x.k === a.k; }) || { toplam: 0 });
    let slot = ''; for (let i = 0; i < a.n; i++) { let p = _ym.oklar[i]; slot += p ? '<button type="button" class="ym-ok ' + yzOkRenk(p) + (i === ymYonOk() ? ' yonde' : '') + '" onclick="ymYer(' + i + ')" aria-label="' + (i + 1) + '. ok ' + ymEsc(p) + ', yönünü seç">' + ymEsc(p) + (_ym.yon[i] ? '<i>' + _ym.yon[i] + '</i>' : '') + '</button>' : '<span class="ym-ok bos' + (i === _ym.oklar.length ? ' sira' : '') + '"></span>'; }
    let dolu = _ym.oklar.length >= a.n, seriTop = yzTop(_ym.oklar);
    let sonraki = (bek.filter(function (k) { return k !== a.k; })[0]) || null;
    return '<section class="ym-sira">'
        + '<div class="ym-sira-ust">' + yzFotoYuz(a.k, 'ym-yuz')
        + '<div class="ym-sira-ad"><span class="ym-et">' + (_ym.secili ? 'SEÇİLDİ' : 'SIRADA') + ' · HEDEF ' + ymEsc((d.hedefler || {})[a.k] || '') + ' · ' + (a.seri + 1) + '. SERİ</span><b>' + ymEsc(yzKAd(a.k)) + '</b></div>'
        + '<div class="ym-oklar">' + slot + '</div>'
        + '<div class="ym-top"><small>Toplam</small><b>' + (r.toplam + seriTop) + '</b></div></div>'
        + '<div class="ym-giris"><div class="ym-tuslar' + (a.n > 6 ? ' cok' : '') + '">' + ymTuslarHTML(a) + '</div>' + ymPedHTML() + '</div>'
        + '<div class="ym-sira-alt"><span class="ym-ipucu">' + (dolu ? (_ym.z ? 'Birazdan kaydediyorum. Son okun yönünü seçebilir ya da Geri al\'a basabilirsin.' : 'Hazır, Kaydet\'e bas.') : _ym.oklar.length ? (ymYonOk() + 1) + '. ok (' + ymEsc(_ym.oklar[ymYonOk()]) + ') nereye gitti? Yöne dokun ya da sıradaki puana geç.' : 'Önce puan, sonra istersen yön. Son ok girilince kendiliğinden kaydeder ve sıradakine geçer. Klavye: X · 0 = 10 · 1–9 · M') + '</span>'
        + '<button class="ym-ikinci" onclick="yzTopluAc()" title="Bekleyen herkesin okları tek ekranda">⚡ Toplu gir ' + yzTopluRozet() + '</button>'
        + '<button class="ym-ikinci" onclick="ymSil()"' + (_ym.oklar.length ? '' : ' disabled') + '>Geri al</button>'
        + '<button class="ym-ana" onclick="ymKaydet()"' + (dolu ? '' : ' disabled') + '>Kaydet' + (sonraki ? ' · sıradaki ' + ymEsc(yzKisaAd(yzKAd(sonraki))) : '') + '</button></div>'
        + '</section>';
}
function ymHedeflerHTML(o, a) {
    let d = o.durum, gruplar = {};
    yzHedefSirasi(o).forEach(function (k) { let h = String((d.hedefler || {})[k] || '?'), no = h.replace(/[A-D]$/, ''); (gruplar[no] = gruplar[no] || []).push(k); });
    return Object.keys(gruplar).sort(function (x, y) { return (+x) - (+y); }).map(function (no) {
        let ks = gruplar[no], mak = ks.every(function (k) { return yaYay(k) === 'Makaralı'; });
        return '<div class="ym-hh"><h3>HEDEF ' + ymEsc(no) + (mak ? ' · MAKARALI' : '') + '</h3>' + ks.map(function (k) {
            let e = yzSkor(o, k)[a.seri], durum = e ? 'tamam' : k === a.k ? 'sira' : 'bek';
            return '<button class="ym-s ' + durum + '" data-k="' + yaA(k) + '" onclick="ymSporcu(\'' + yzEnc(k) + '\')"><span class="ym-s-h">' + ymEsc((d.hedefler || {})[k] || '') + '</span><span class="ym-s-ad">' + ymEsc(yzKisaAd(yzKAd(k))) + '</span><span class="ym-s-p">' + (e ? yzTop(e) : durum === 'sira' ? 'SIRADA' : 'bekliyor') + '</span></button>';
        }).join('') + '</div>';
    }).join('');
}
function ymSiralamaHTML(o, a) {
    return yzSiralama(o).map(function (r) {
        let e = yzSkor(o, r.k)[a.seri];
        return '<button class="ym-r' + (r.k === a.k ? ' aktif' : '') + (r.sira <= 3 ? ' ilk' : '') + '" onclick="ymSeriler(\'' + yzEnc(r.k) + '\')"><span class="ym-r-s">' + r.sira + '</span><span class="ym-r-ad">' + ymEsc(yzKisaAd(r.ad)) + '</span><span class="ym-r-son">' + (e ? '+' + yzTop(e) : '') + '</span><span class="ym-r-t">' + r.toplam + '</span></button>';
    }).join('');
}
function ymHTML(o) {
    let d = o.durum, a = ymAktif(o), n = d.katilimci.length, bek = yzHedefSirasi(o).filter(function (k) { return !yzSkor(o, k)[a.seri]; }), girilen = n - bek.length;
    let yariArasi = a.f.yari && a.seri === a.f.yari && !girilen;
    return '<div class="ym' + (ymGunduz() ? ' gunduz' : '') + '">'
        + '<header class="ym-bas">'
        + '<div class="ym-baslik"><b>' + ymEsc(yzKatEtiket(d)) + 'Sıralama Turu' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2026-12-13') : '') + '</b><small>' + ymEsc(d.ayar.mesafe) + ' · ' + ymEsc(a.f.kisa) + ' · ' + n + ' sporcu</small></div>'
        + '<div class="ym-seri"><small>SERİ</small><b>' + (a.seri + 1) + '</b><span>/ ' + a.f.seri + '</span></div>'
        + '<div class="ym-ilerle"><i><b style="width:' + Math.round(girilen / Math.max(1, n) * 100) + '%"></b></i><span>' + girilen + ' / ' + n + ' girdi' + (a.f.yari ? ' · ' + (a.seri < a.f.yari ? '1.' : '2.') + ' yarı' : '') + '</span></div>'
        + '<button class="ym-dug" onclick="yzTvAc()">' + ymIkon('tv') + 'TV</button>'
        + '<button class="ym-dug" onclick="yzSporcuSecici(\'tur\')">' + ymIkon('kisi') + 'Sporcular</button>'
        + '<button class="ym-dug kare" onclick="yzMenu()" aria-label="Diğer araçlar: analiz, PDF, bitir">' + ymIkon('menu') + '</button>'
        + '</header>'
        + '<div class="ym-govde"><div class="ym-sol">'
        + '<section class="ym-sure">' + yzSayacHTML(o, 'yz-sayac') + '<div class="ym-sure-bar"><i><b id="ym-bar"></b></i><span>Hazırlık ' + (typeof YZ_HAZIRLIK !== 'undefined' ? YZ_HAZIRLIK : 10) + ' sn · Atış ' + yzSure(d) + ' sn</span></div>'
        + (o.sayac ? '<button class="ym-ikinci" onclick="yzSayacDurdur()">Süreyi sıfırla</button>' : '<button class="ym-ana" onclick="yzSayacBaslat()">Süreyi başlat</button>')
        + '<button class="ym-ikinci yz-mola-btn" onclick="yzMolaMenu()">' + yzMolaBtnYazi(o) + '</button></section>'
        + (yariArasi ? '<div class="yz-bilgi">☕ 1. yarı bitti — kısa mola. Hazır olunca süreyi başlat.</div>' : '')
        + yzYenilerHTML(o, false)
        + ymSiraKartHTML(o, a, bek)
        + '<div class="ym-hedefler">' + ymHedeflerHTML(o, a) + '</div>'
        + '<div class="ym-alt-is"><button class="ym-ikinci" onclick="yzVideoAc(' + (a.k ? '\'' + encodeURIComponent(a.k) + '\'' : '') + ')" title="5 sn gecikmeli ayna, canlı kamera ya da video — sıradaki sporcu kendini görsün">' + ymIkon('video') + 'Ayna / Video</button>'
        + '<button class="ym-ikinci" onclick="hareketAc({km:true})" title="Telefon kolda: nişan süresi bu seriye yazılır">' + ymIkon('olcer') + 'Atış Ölçer</button>'
        + '<button class="ym-ikinci" onclick="yzSeriUzat(1)">' + ymIkon('arti') + 'Seri ekle</button>'
        + (a.seri > 0 ? '<button class="ym-ikinci" onclick="yzOncekiSeri()">' + ymIkon('geri') + a.seri + '. seriye dön</button>' : '')
        + '<button class="ym-link" onclick="ymSec(\'eski\')">' + ymIkon('tablo') + 'Ayrıntılı ekran: tablo, grafik, tüm araçlar</button></div>'
        + '</div>'
        + '<aside class="ym-sag"><div class="ym-sag-bas"><b>CANLI SIRALAMA</b><button class="ym-link" onclick="ymSec(\'eski\')">Tabloyu aç</button></div>' + ymSiralamaHTML(o, a)
        + '<div class="ym-sag-not">Satıra dokun → o sporcunun serileri, düzelt.</div></aside>'
        + '</div></div>';
}
// süre çubuğu (yzTimerBaslat sayacın yazısını günceller; çubuk burada)
function ymBarTik() {
    let el = document.getElementById('ym-bar'); if (!el) { clearInterval(_ym.bar); _ym.bar = null; return; }
    let o = yzOku(), sy = o.sayac, d = o.durum, oran = 0;
    if (sy && d && sy.seri === d.seri) { let g = (Date.now() - sy.basla) / 1000; oran = g < sy.hazir ? 1 - g / sy.hazir : 1 - (g - sy.hazir) / sy.sure; }
    el.style.width = (Math.max(0, Math.min(1, oran)) * 100).toFixed(1) + '%';
}
function ymKlavye(e) {
    if (_yz.giris || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!document.querySelector('#km-icerik .ym')) return;
    let t = e.target; if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable)) return;
    let m = document.getElementById('onay-modal'); if ((m && m.style.display !== 'none' && getComputedStyle(m).display !== 'none') || document.getElementById('ya-pencere')) return;
    let k = e.key, eslem = { x: 'X', X: 'X', m: 'M', M: 'M', '0': '10' };
    let yk = { ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→' }[k];
    if (yk && _ym.oklar.length) { e.preventDefault(); ymYon(yk); }
    else if (eslem[k] || /^[1-9]$/.test(k)) { e.preventDefault(); ymTus(eslem[k] || k); }
    else if (k === 'Backspace') { e.preventDefault(); ymSil(); }
    else if (k === 'Enter') { if (_ym.oklar.length) { e.preventDefault(); ymKaydet(); } }
}

(function () {
    let asilTur = yzTurHTML;
    yzTurHTML = function (o) {
        let yyn = yzTvGorunum() === 'yayin' && !ymEskiMi() && ymGenis() && !o.durum.ayar.dogrudan; // yayın minik turunda da masada
        if (ymMi(o) || yyn) { setTimeout(function () { ymBarTik(); if (!_ym.bar) _ym.bar = setInterval(ymBarTik, 250); try { yzTimerBaslat(); } catch (e) {} }, 0); if (yyn && !window.yyMasaHTML) yzYayinYukle(); return (yyn && window.yyMasaHTML ? yyMasaHTML(o) : ymHTML(o)) + '<div class="ya-bar-bosluk"></div>'; }
        let geri = ymUygun(o) ? '<button class="ya-hat-ayr ust" onclick="ymSec()">Sade masa ekranına dön (Sıradaki)</button>' : '';
        return geri + asilTur.apply(this, arguments);
    };
    document.addEventListener('keydown', ymKlavye);
    // geniş ↔ telefon geçişinde yeniden çiz (yarisma-arti yalnız ≤600 sınırını izliyor)
    let son = ymGenis();
    window.addEventListener('resize', function () { let g = ymGenis(); if (g === son) return; son = g; try { let d = yzOku().durum; if (d && d.asama === 'tur' && _yz.mod === 'siralama' && !_yz.giris && document.getElementById('km-icerik')) yzCiz(); } catch (e) {} });
})();

(function ymCss() {
    if (document.getElementById('ym-css')) return;
    let st = document.createElement('style'); st.id = 'ym-css';
    st.textContent = [
        '.ym{--ym-zemin:#0f1012;--ym-panel:#17181b;--ym-panel2:#1f2024;--ym-cizgi:#2a2b31;--ym-yazi:#f2f2f3;--ym-soluk:#a1a1aa;--ym-vurgu:#fc5b01;--ym-vurgu-y:#fc8a3d;--ym-vurgu-z:#2a160a;--ym-yesil:#4ade80;--ym-yesil-z:#12201a;',
        ' background:var(--ym-zemin);color:var(--ym-yazi);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:14px;font-variant-numeric:tabular-nums}',
        '.ym.gunduz{--ym-zemin:#f6f4ef;--ym-panel:#ffffff;--ym-panel2:#f0ede6;--ym-cizgi:#e2ddd2;--ym-yazi:#1d1a16;--ym-soluk:#5f5a52;--ym-vurgu:#e04e00;--ym-vurgu-y:#b33f00;--ym-vurgu-z:#fff1e8;--ym-yesil:#15803d;--ym-yesil-z:#ecf8ef}',
        '.ym button{font:inherit;cursor:pointer}',
        '.ym b,.ym h3{color:inherit;-webkit-text-fill-color:currentColor;background:none}', // uygulamanın genel b/başlık rengi (şeftali) sızmasın
        '.ym .ym-baslik,.ym .ym-seri,.ym .ym-sira-ad,.ym .ym-top{color:var(--ym-yazi)!important;-webkit-text-fill-color:currentColor}',
        '.ym button:focus-visible{outline:2px solid #38bdf8;outline-offset:2px}',
        '.ym .ym-ik{width:19px;height:19px;flex:0 0 auto}',
        '.ym-bas{display:flex;align-items:center;gap:14px;flex-wrap:wrap;padding:4px 4px 12px;border-bottom:1px solid var(--ym-cizgi)}',
        '.ym-baslik{display:flex;flex-direction:column;gap:2px;min-width:0}.ym-baslik b{font-size:18px;font-weight:800}.ym-baslik small{font-size:13px;color:var(--ym-soluk)}',
        '.ym-seri{display:flex;align-items:baseline;gap:6px;margin-left:auto}.ym-seri small{font-size:12px;font-weight:800;letter-spacing:.1em;color:var(--ym-soluk)}.ym-seri b{font-size:32px;font-weight:900;line-height:1}.ym-seri span{font-size:17px;color:var(--ym-soluk);font-weight:700}',
        '.ym-ilerle{display:flex;flex-direction:column;gap:5px;min-width:150px}.ym-ilerle i{display:block;height:8px;border-radius:4px;background:var(--ym-cizgi);overflow:hidden}.ym-ilerle i b{display:block;height:100%;background:var(--ym-yesil);transition:width .3s}.ym-ilerle span{font-size:13px;color:var(--ym-soluk)}',
        '.ym-dug{display:flex;align-items:center;gap:8px;height:46px;padding:0 15px;border-radius:13px;border:1px solid var(--ym-cizgi);background:var(--ym-panel);color:var(--ym-yazi);font-size:15px;font-weight:700}.ym-dug.kare{width:46px;padding:0;justify-content:center}',
        '.ym-govde{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}',
        '@media (max-width:1000px){.ym-govde{grid-template-columns:minmax(0,1fr)}}',
        '.ym-sol{display:flex;flex-direction:column;gap:14px;min-width:0}',
        '.ym-sure{display:flex;align-items:center;gap:18px;padding:14px 18px;border-radius:20px;background:var(--ym-panel);border:1px solid var(--ym-cizgi);flex-wrap:wrap}',
        '.ym-sure .yz-sayac{background:none!important;border:0!important;box-shadow:none!important;padding:0!important;min-width:130px;display:flex;flex-direction:column;align-items:flex-start;gap:2px}',
        '.ym-sure .yz-sayac-alt{font-size:12px;font-weight:800;letter-spacing:.1em;color:var(--ym-vurgu-y)}.ym-sure .yz-sayac-sure{font-size:50px;font-weight:900;line-height:1;color:var(--ym-yazi)}',
        '.ym-sure .yz-sayac.son .yz-sayac-sure{color:#f59e0b}.ym-sure .yz-sayac.bitti .yz-sayac-sure{color:#ef4444}',
        '.ym-sure-bar{flex:1 1 180px;display:flex;flex-direction:column;gap:7px}.ym-sure-bar i{display:block;height:12px;border-radius:6px;background:var(--ym-cizgi);overflow:hidden}.ym-sure-bar i b{display:block;height:100%;width:0;background:var(--ym-vurgu)}.ym-sure-bar span{font-size:13px;color:var(--ym-soluk)}',
        '.ym-ana{min-height:52px;padding:0 20px;border-radius:14px;border:0;background:var(--ym-vurgu);color:#1a0a00;font-size:16px;font-weight:800}.ym.gunduz .ym-ana{color:#fff}',
        '.ym-ana:disabled{opacity:.4;cursor:default}',
        '.ym-ikinci{display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0 16px;border-radius:13px;border:1px solid var(--ym-cizgi);background:transparent;color:var(--ym-yazi);font-size:15px;font-weight:700}.ym-ikinci:disabled{opacity:.4;cursor:default}',
        '.ym-link{display:inline-flex;align-items:center;gap:8px;background:none;border:0;color:var(--ym-vurgu-y);font-size:14px;font-weight:700;padding:8px 4px;text-decoration:underline;text-underline-offset:3px}',
        '.ym-sira{padding:18px 20px;border-radius:22px;background:var(--ym-vurgu-z);border:2px solid var(--ym-vurgu);display:flex;flex-direction:column;gap:14px}',
        '.ym-sira.tamam{background:var(--ym-yesil-z);border-color:var(--ym-yesil)}',
        '.ym-sira-ust{display:flex;align-items:center;gap:16px;flex-wrap:wrap}',
        '.ym-sira .ym-yuz{width:62px;height:62px;margin:0;font-size:21px;flex:0 0 62px}',
        '.ym-sira-ad{flex:1 1 200px;display:flex;flex-direction:column;gap:3px;min-width:0}.ym-sira-ad b{font-size:30px;font-weight:900;line-height:1.1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.ym-et{font-size:12.5px;font-weight:800;letter-spacing:.1em;color:var(--ym-vurgu-y)}.ym-et.yesil{color:var(--ym-yesil)}',
        '.ym-oklar{display:flex;gap:8px;flex-wrap:wrap}',
        '.ym-ok{width:58px;height:58px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;box-sizing:border-box}',
        '.ym-ok.bos{border:2px dashed var(--ym-cizgi)}.ym-ok.bos.sira{border-color:var(--ym-vurgu)}',
        '.ym-top{display:flex;flex-direction:column;align-items:flex-end;min-width:72px}.ym-top small{font-size:13px;color:var(--ym-soluk)}.ym-top b{font-size:30px;font-weight:900}',
        '.ym-giris{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;align-items:stretch}.ym-tuslar{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}',
        '.ym-ped{display:grid;grid-template-columns:repeat(3,52px);grid-auto-rows:minmax(48px,1fr);gap:6px}.ym-ped button{border-radius:11px;border:1px solid var(--ym-vurgu);background:var(--ym-panel2);color:var(--ym-yazi);font-size:23px;font-weight:900;line-height:1;padding:0}.ym-ped button:disabled{opacity:.35;cursor:default;border-color:var(--ym-cizgi)}.ym-ped button.sec{background:var(--ym-vurgu);color:#1a0a00}',
        'button.ym-ok{border:0;padding:0;position:relative}.ym-ok.yonde{outline:3px solid var(--ym-vurgu);outline-offset:2px}.ym-ok i{position:absolute;right:-5px;bottom:-6px;min-width:23px;height:23px;border-radius:12px;background:#141210;color:#fff;font-style:normal;font-size:15px;line-height:23px;text-align:center}',
        '@media (max-width:760px){.ym-ped{grid-template-columns:repeat(3,48px)}.ym-tuslar{grid-template-columns:repeat(4,minmax(0,1fr))}}',
        '.ym-tus.yz-tus{min-height:56px;height:auto;margin:0;border-radius:13px;font-size:21px;font-weight:900;width:auto}',
        '.ym-tus:disabled{opacity:.35}',
        '.ym-sira-alt,.ym-is{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
        '.ym-ipucu{flex:1 1 220px;font-size:14px;color:var(--ym-soluk)}',
        '.ym-hedefler{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}',
        '.ym-hh{display:flex;flex-direction:column;gap:6px;padding:12px;border-radius:18px;background:var(--ym-panel);border:1px solid var(--ym-cizgi)}',
        '.ym-hh h3{margin:0 2px 2px;font-size:12px;letter-spacing:.12em;color:var(--ym-soluk);font-weight:800}',
        '.ym-s{display:flex;align-items:center;gap:8px;min-height:46px;padding:0 10px;border-radius:12px;border:1px solid var(--ym-cizgi);background:transparent;color:var(--ym-yazi);text-align:left}',
        '.ym-s-h{font-size:13px;color:var(--ym-soluk);width:28px}.ym-s-ad{flex:1;min-width:0;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ym-s-p{font-size:13px;color:var(--ym-soluk)}',
        '.ym-s.tamam{background:var(--ym-yesil-z);border-color:transparent}.ym-s.tamam .ym-s-p{font-size:17px;font-weight:900;color:var(--ym-yesil)}',
        '.ym-s.sira{background:var(--ym-vurgu-z);border-color:var(--ym-vurgu)}.ym-s.sira .ym-s-p{font-size:11.5px;font-weight:900;letter-spacing:.06em;color:#1a0a00;background:var(--ym-vurgu);padding:3px 7px;border-radius:6px}.ym.gunduz .ym-s.sira .ym-s-p{color:#fff}',
        '.ym-alt-is{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
        '.ym-sag{display:flex;flex-direction:column;gap:4px;padding:14px;border-radius:20px;background:var(--ym-panel);border:1px solid var(--ym-cizgi);position:sticky;top:8px;max-height:calc(100vh - 32px);overflow:auto}',
        '.ym-sag-bas{display:flex;align-items:center;justify-content:space-between;margin-bottom:4px}.ym-sag-bas b{font-size:12px;letter-spacing:.12em;color:var(--ym-soluk)}',
        '.ym-r{display:flex;align-items:center;gap:10px;min-height:44px;padding:0 8px;border-radius:12px;border:0;background:transparent;color:var(--ym-yazi);text-align:left;width:100%}',
        '.ym-r.aktif{background:var(--ym-vurgu-z)}',
        '.ym-r-s{width:24px;font-size:17px;font-weight:900;color:var(--ym-soluk)}.ym-r.ilk .ym-r-s{color:var(--ym-vurgu-y)}',
        '.ym-r-ad{flex:1;min-width:0;font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.ym-r-son{font-size:13px;color:var(--ym-yesil);min-width:34px;text-align:right}.ym-r-t{font-size:19px;font-weight:900;min-width:42px;text-align:right}',
        '.ym-sag-not{margin-top:8px;padding-top:10px;border-top:1px solid var(--ym-cizgi);font-size:13px;color:var(--ym-soluk)}',
        '.ym-sb-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px}',
        '.ym-sb{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#22252c;color:#f4f4f5;font:inherit;cursor:pointer;text-align:left}',
        '.ym-sb small{font-size:12px;color:#a1a1aa}.ym-sb b{font-size:22px;font-weight:900}.ym-sb i{font-style:normal;font-size:12px;color:#a1a1aa}.ym-sb.bos b{color:#f59e5b}',
        // masa ekranında telefon çubuğu gerekmez (601–820 px)
        'body:has(#km-icerik .ym) .ya-bar{display:none!important}body:has(#km-icerik .ym) .ya-bar-bosluk{height:0!important}'
    ].join('\n');
    document.head.appendChild(st);
})();
