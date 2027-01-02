// ================================================================================================
// 🏹 YARIŞMA — SIRALAMA TURU + 📺 TV SKOR TABLOSU (2026-09-30)
// Kullanıcı: "performans takımı 12 serilik gerçek yarışma temposunda antrenman yapacak; skorlar hedefe
// gidildiğinde tabletten yazılır, PC'den televizyona yansıtılır, herkes skorlarına oradan bakar. Yarışma
// modu görsel ve karışıklık açısından anlamsız olmuş — daha anlaşılır ve profesyonel olmalı."
//
// Yarışma sekmesi artık bir giriş ekranıyla açılır: 🏹 Sıralama Turu (ana mod) · ⚔️ Takım & Düello (eski
// Yarışma modu, dokunulmadı — kmYarismaCiz sarmalanıp üstüne "← Yarışma türleri" çubuğu eklenir).
//
// Veri: 'dag_km_yarismatur_<konum>' → dagsk-km-ortak.js ile TÜM cihazlarda ortak (tablet yazar, TV okur).
// Nesnenin ÜST anahtarları ayrı ayrı birleştirildiği için her sporcunun skoru AYRI anahtarda
// ('s_<turId>_<grup|ad>') — iki tablet aynı anda farklı sporculara skor girerse ikisi de korunur.
// Süre sayacı mutlak zamanla ('sayac.basla') tutulur; her cihaz kendi saatinden hesaplar, tik başına yazmaz.
// TV ekranı SADECE okur (hiçbir zaman yazmaz) — eski bir kopyayla tabletin girişini ezemez.
// ================================================================================================
const YZ_FORMAT = {
    tam: { ad: '72 ok · 12 seri × 6', kisa: '72 ok', seri: 12, ok: 6, yari: 6 },
    yarim: { ad: '36 ok · 6 seri × 6', kisa: '36 ok', seri: 6, ok: 6, yari: 0 },
    salon: { ad: '60 ok · 20 seri × 3 (salon)', kisa: '60 ok salon', seri: 20, ok: 3, yari: 10 }
};
const YZ_DEGER = { X: 10, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2, '1': 1, M: 0 };
const YZ_SIRA = { X: 11, '10': 10, '9': 9, '8': 8, '7': 7, '6': 6, '5': 5, '4': 4, '3': 3, '2': 2, '1': 1, M: 0 };
const YZ_HAZIRLIK = 10; // WA: hatta geçiş 10 sn (kırmızı), sonra atış (yeşil), son 30 sn sarı, bitince kırmızı
let _yz = { mod: null, kurulum: null, giris: null, siradaki: true, tv: false, tvPoll: null, tvHam: null, tvSon: {}, timer: null, calinan: {}, kilit: null };
try { _yz.siradaki = localStorage.getItem('dag_yz_siradaki') !== '0'; _yz.ses = localStorage.getItem('dag_yz_ses') !== '0'; } catch (e) { _yz.ses = true; }

// ---------------------------------------------------------------- veri
function yzAnahtar() { return 'dag_km_yarismatur_' + (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum ? _kmAktifKonum : 'varsayilan'); }
function yzOku() { try { return JSON.parse(localStorage.getItem(yzAnahtar()) || 'null') || {}; } catch (e) { return {}; } }
function yzYaz(o) { try { localStorage.setItem(yzAnahtar(), JSON.stringify(o)); } catch (e) { showToast('Kaydedilemedi (depo dolu?)', 'error'); } }
// Her yazma TAZE okumayla yapılır — başka cihazdan gelen son hali ezmemek için.
function yzGuncelle(fn) { let o = yzOku(); fn(o); yzYaz(o); return o; }
function yzEnc(s) { return encodeURIComponent(s).replace(/'/g, '%27'); }
function yzSKey(id, k) { return 's_' + id + '_' + k; }
function yzSkor(o, k) { return (o.durum && o[yzSKey(o.durum.id, k)]) || []; }
// Seri (set) sayısı ve seri başına ok ayrı seçilir (2026-10-05, kullanıcı: "12 set veya 16 set gibi olsun").
// Hazır formatlarla aynı düşen seçim eski anahtarı kullanır (tam/yarim/salon) — geçmiş turlarla kıyas ve rekorlar bozulmasın;
// diğerleri "s<seri>o<ok>" anahtarıyla (ör. s16o6 = 96 ok). 8+ çift seride yarıda mola.
const YZ_SERI_SECENEK = [6, 10, 12, 16, 20], YZ_OK_SECENEK = [3, 6];
function yzFormatBul(key) {
    if (YZ_FORMAT[key]) return YZ_FORMAT[key];
    let m = /^s(\d{1,2})o(\d)$/.exec(key || '');
    if (!m) return YZ_FORMAT.tam;
    let seri = Math.max(1, Math.min(40, +m[1])), ok = Math.max(1, Math.min(6, +m[2]));
    return { ad: seri * ok + ' ok · ' + seri + ' seri × ' + ok, kisa: seri * ok + ' ok · ' + seri + ' seri', seri: seri, ok: ok, yari: seri >= 8 && seri % 2 === 0 ? seri / 2 : 0 };
}
function yzFormatAnahtar(seri, ok) {
    let hazir = Object.keys(YZ_FORMAT).filter(function (k) { return YZ_FORMAT[k].seri === seri && YZ_FORMAT[k].ok === ok; })[0];
    return hazir || ('s' + seri + 'o' + ok);
}
function yzKurSeriOk(a, v) { let t = yzKurulumTaslak(), f = yzFormatBul(t.format), seri = a === 'seri' ? v : f.seri, ok = a === 'ok' ? v : f.ok; t.format = yzFormatAnahtar(seri, ok); if (a === 'ok' && t.sure && YZ_SURELER.indexOf(t.sure) !== -1) t.sure = yzVarsayilanSure(t.format); yzCiz(); }
// Seriyi uzat (2026-10-15, kullanıcı: "Yarışma sekmesinde seriyi uzat seçeneği sun"). Tur kaydındaki format anahtarı DEĞİŞMEZ
// (geçmiş turlarla kıyas/rekorlar aynı formatta kalsın); eklenen seriler d.ayar.ekSeri'de tutulur ve yzFormat bunları seri
// sayısına ekler — tablo, hedef puan, PDF, TV hepsi yzFormat'tan okuduğu için kendiliğinden uzar. Bitmiş tur uzatılırsa yeniden
// açılır ve ilk yeni seriye geçilir; yeniden bitince arşiv aynı tur kimliğiyle güncellenir.
function yzFormat(d) {
    let f = yzFormatBul((d && d.ayar && d.ayar.format) || 'tam'), ek = (d && d.ayar && parseInt(d.ayar.ekSeri, 10)) || 0;
    if (ek <= 0) return f;
    let s = f.seri + ek;
    return Object.assign({}, f, { seri: s, ad: s * f.ok + ' ok · ' + s + ' seri × ' + f.ok + ' (+' + ek + ' uzatma)', kisa: s * f.ok + ' ok · ' + s + ' seri', ekSeri: ek });
}
function yzSeriUzat(n, seriTamamEkrani) {
    let o = yzOku(), d = o.durum; if (!d || d.asama === 'eleme' || d.asama === 'kurulum') return;
    if (d.asama === 'bitti' && (o.eleme || d.ayar.dogrudan)) return showToast('Eleme başladıktan sonra sıralama turuna seri eklenemez.', 'error');
    let f = yzFormat(d), ek = ((parseInt(d.ayar.ekSeri, 10) || 0) + n);
    if (ek < 0) return;
    if (f.seri + n > 40) return showToast('Bir turda en fazla 40 seri olabilir.', 'error');
    if (n < 0) {
        let son = f.seri - 1, simdiki = Math.min(d.seri, f.seri - 1);
        if (son <= simdiki || d.katilimci.some(function (k) { return yzSkor(o, k)[son]; })) return showToast('Son seri dolu ya da şu anki seri — kaldırılamaz.', 'error');
    }
    let yeniden = n > 0 && d.asama === 'bitti';
    yzGuncelle(function (x) {
        if (!x.durum || x.durum.id !== d.id) return;
        x.durum.ayar.ekSeri = ek;
        if (yeniden) { x.durum.asama = 'tur'; x.durum.seri = f.seri; delete x.durum.bitis; x.sayac = null; }
        else if (n > 0 && seriTamamEkrani) { x.durum.seri = f.seri; x.sayac = null; } // son seri tamamdı → ilk yeni seriye geç
    });
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    if (_yz.giris && _yz.giris.tamamEkrani) { _yz.giris = null; yzGirisCiz(); }
    yzCiz(); if (_yz.tv) yzTvCiz();
    let yeni = yzFormat(yzOku().durum);
    showToast(n > 0 ? '➕ Tur ' + yeni.seri + ' seriye uzadı' + (yeniden || seriTamamEkrani ? ' — ' + (f.seri + 1) + '. seri başlıyor' : '') : '➖ Son boş seri kaldırıldı (' + yeni.seri + ' seri)', 'success');
}
function yzUzatMenuHTML(o) {
    let d = o.durum; if (!d || d.asama !== 'tur') return '';
    let f = yzFormat(d), ek = f.ekSeri || 0;
    return '<div class="yz-menu-uzat"><span>Seriyi uzat · şu an ' + f.seri + ' seri' + (ek ? ' (+' + ek + ')' : '') + '</span>'
        + '<button class="yz-btn" onclick="yzSeriUzat(1)">➕ 1 seri</button><button class="yz-btn" onclick="yzSeriUzat(2)">➕ 2 seri</button>'
        + (ek ? '<button class="yz-btn" onclick="yzSeriUzat(-1)">➖ Son boş seriyi kaldır</button>' : '') + '</div>';
}
// Seri süresi (sn) — kullanıcı seçer (90/120/150/180/240 ya da özel); seçilmemişse WA varsayılanı: 6 ok 240, 3 ok 120.
const YZ_SURELER = [90, 120, 150, 180, 240];
function yzVarsayilanSure(format) { return yzFormatBul(format).ok >= 6 ? 240 : 120; }
function yzSure(d) { if (d && d.asama === 'eleme') { let e = parseInt(d.ayar.setSure, 10); return e >= 10 ? e : 120; } let s = d && d.ayar && parseInt(d.ayar.sure, 10); return s >= 10 ? s : yzFormat(d).ok >= 6 ? 240 : 120; }
function yzSureEtiket(sn) { return sn + ' sn'; }
// Süre seçici: hazır kalıplar + özel. hedef: 'kurulum' (taslak) ya da 'tur' (süren tur, ortak kayda yazar)
// Süre seçici: hazır süreler + elle ayar (2026-10-15, kullanıcı: "90 saniye otomatik kalması güzel ama el ile de ayarlayabileyim").
// Eskiden küçük bir "Özel" kutusu vardı, gözden kaçıyordu ve tablette rakam yazmak zahmetliydi: artık kutuda şu anki süre yazılı,
// −10/−5/+5/+10 ile değiştirilip Uygula'ya basılır (Enter da uygular). Hazır çipe dokunmak eskisi gibi hemen uygular.
function yzSureSeciciHTML(secili, hedef) {
    let id = 'yz-sure-ozel-' + hedef, adim = function (n) { return '<button type="button" class="yz-cip" onclick="yzSureAdim(\'' + id + '\',' + n + ')">' + (n > 0 ? '+' : '−') + Math.abs(n) + '</button>'; };
    return '<div class="yz-cipler">' + YZ_SURELER.map(function (sn) { return '<button class="yz-cip' + (sn === secili ? ' aktif' : '') + '" onclick="yzSureSec(\'' + hedef + '\',' + sn + ')">' + sn + ' sn</button>'; }).join('') + '</div>'
        + '<div class="yz-sure-elle"><span>Elle ayarla</span>' + adim(-10) + adim(-5)
        + '<label><input id="' + id + '" type="number" inputmode="numeric" min="10" max="900" step="5" value="' + (secili || 90) + '" aria-label="Seri süresi (saniye)" onkeydown="if(event.key===\'Enter\'){yzSureSec(\'' + hedef + '\', this.value)}">sn</label>'
        + adim(5) + adim(10) + '<button type="button" class="yz-cip uygula" onclick="yzSureSec(\'' + hedef + '\', document.getElementById(\'' + id + '\').value)">Uygula</button></div>';
}
function yzSureAdim(id, n) { let el = document.getElementById(id); if (!el) return; let v = (parseInt(el.value, 10) || 90) + n; el.value = Math.max(10, Math.min(900, v)); }
function yzSureSec(hedef, sn) {
    sn = parseInt(sn, 10); if (!(sn >= 10 && sn <= 900)) return showToast('Süre 10–900 sn arası olmalı.', 'error');
    if (hedef === 'kurulum') { yzKurulumTaslak().sure = sn; yzCiz(); return; }
    if (hedef === 'takim') { yzTkSureAyarla(sn); return; }
    yzGuncelle(function (o) { if (o.durum) { if (o.durum.asama === 'eleme') o.durum.ayar.setSure = sn; else o.durum.ayar.sure = sn; if (o.sayac && o.sayac.seri === o.durum.seri) o.sayac.sure = sn; } });
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    yzCiz(); if (_yz.tv) yzTvCiz(); if (typeof kmYuvaCiz === 'function' && typeof _kmAktifSekme !== 'undefined' && _kmAktifSekme === 'yuva') kmYuvaCiz(); showToast('⏱ Seri süresi: ' + yzSureEtiket(sn), 'success');
}
function yzSureMenu() {
    let d = yzOku().durum; if (!d) return;
    onayIste('<div style="text-align:left"><b>⏱ Seri süresi</b><div class="yz-alt" style="margin:4px 0 10px">Şu an: ' + yzSureEtiket(yzSure(d)) + ' + 10 sn hatta geçiş. Seçtiğin süre bundan sonraki serilerde (ve çalışan sayaçta) kullanılır.</div>' + yzSureSeciciHTML(yzSure(d), 'tur') + '</div>', null);
}
function yzTop(oklar) { return (oklar || []).reduce(function (a, p) { return a + (YZ_DEGER[p] || 0); }, 0); }
function yzKAd(k) { return k.slice(k.indexOf('|') + 1); }
// 📜🏆📋 Yarışma ekleri (dagsk-yarisma-ek.js, 2026-10-21): başarı belgesi, kulüp ligi, resmi skor kağıdı — dokununca yüklenir
function yzEk(fn) {
    let a = Array.prototype.slice.call(arguments, 1), cagir = function () { return window[fn].apply(null, a); };
    if (typeof window[fn] === 'function') return cagir();
    if (typeof dagskEkYukle !== 'function') return;
    dagskEkYukle('dagsk-yarisma-ek.js?v=2').then(cagir).catch(function () { showToast('Yüklenemedi — bağlantıyı kontrol et.', 'error'); });
}
// 📷 Yarışmada fotoğraflar (2026-10-21, kullanıcı taslaktan B "Sahne"yi seçti): tablo satırı, hedef kartları, giriş penceresi,
// eleme maçı, TV'de "Şimdi atıyor" şeridi ve fotoğraflı sıralama duyurusu. Yalnız veli izni olan fotoğraf (dagsk-foto.js fotoSrc);
// yoksa / rakip kulüp sporcusuysa baş harfler.
function yzFotoSrc(k) { return k && typeof fotoSrc === 'function' ? fotoSrc('s:' + k, false) : ''; }
function yzFotoYuz(k, cls) {
    if (!k) return '';
    yzFotoCss();
    let src = yzFotoSrc(k), bas = String(yzKAd(k)).trim().split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toLocaleUpperCase('tr-TR');
    return '<span class="yz-yuz' + (cls ? ' ' + cls : '') + '"' + (src ? ' style="background-image:url(\'' + src + '\')"' : '') + '>' + (src ? '' : esc(bas)) + '</span>';
}
// hedef rozeti: fotoğraf varsa yuvarlak fotoğraf + köşede hedef (1A), yoksa eski rozet
function yzHedefRozet(k, h) {
    let src = yzFotoSrc(k); yzFotoCss();
    return src ? '<span class="yz-sp-hedef yz-sp-foto" style="background-image:url(\'' + src + '\')"><i>' + esc(h) + '</i></span>' : '<span class="yz-sp-hedef">' + esc(h) + '</span>';
}
// 📷 Fotoğraf boyutu (v550, 2026-12-13, kullanıcı: "fotoğraflar büyük görünebilir, onu da ben ayarlayayım, hepsinde ama bütün temalarda"):
// tablo, hedef kartı, skor girişi, maç, TV — tek ayar, cihazda saklanır. Boyut `zoom` ile (renk/temaya dokunmaz → her temada aynı).
const YZ_FOTO_BOYUT = [{ ad: 'Normal', z: 1 }, { ad: 'Büyük', z: 1.4 }, { ad: 'Çok büyük', z: 1.8 }, { ad: 'Dev', z: 2.3 }];
function yzFotoBoyut() { let n = parseInt(localStorage.getItem('dag_yz_foto_boyut'), 10); return n >= 0 && n < YZ_FOTO_BOYUT.length ? n : 0; }
function yzFotoBoyutUygula() {
    let st = document.getElementById('yz-foto-boyut-css');
    if (!st) {
        st = document.createElement('style'); st.id = 'yz-foto-boyut-css';
        st.textContent = YZ_FOTO_BOYUT.map(function (b, i) { return i ? 'html.yz-foto-' + i + ' .yz-yuz,html.yz-foto-' + i + ' .yz-sp-hedef.yz-sp-foto{zoom:' + b.z + '}' : ''; }).join('')
            + 'html[class*="yz-foto-"] .yz-tablo td.ad{white-space:nowrap}';
        document.head.appendChild(st);
    }
    let h = document.documentElement; YZ_FOTO_BOYUT.forEach(function (b, i) { h.classList.remove('yz-foto-' + i); });
    let n = yzFotoBoyut(); if (n) h.classList.add('yz-foto-' + n);
}
function yzFotoBoyutSec(n) {
    try { localStorage.setItem('dag_yz_foto_boyut', String(n)); } catch (e) {}
    yzFotoBoyutUygula(); yzCiz(); if (_yz.tv) yzTvCiz();
    let m = document.getElementById('onay-mesaj'); if (m && m.querySelector('.yz-fb')) yzFotoBoyutMenu();
}
function yzFotoBoyutMenu() {
    let n = yzFotoBoyut(), ornek = '<span class="yz-yuz" style="width:28px;height:28px;font-size:11px">AB</span>';
    yzFotoCss();
    onayIste('<div style="text-align:left" class="yz-fb"><b style="font-size:18px">📷 Fotoğraf boyutu</b><div class="yz-alt" style="margin:4px 0 12px">Tabloda, hedef kartlarında, skor girişinde, maçlarda ve TV\'de. Bütün temalarda aynı. Bu cihazda saklanır.</div>'
        + '<div class="yz-cipler">' + YZ_FOTO_BOYUT.map(function (b, i) { return '<button type="button" class="yz-cip' + (i === n ? ' aktif' : '') + '" style="font-size:16px;padding:10px 16px" onclick="yzFotoBoyutSec(' + i + ')">' + b.ad + '</button>'; }).join('') + '</div>'
        + '<div style="margin-top:14px;display:flex;align-items:center;gap:10px">' + ornek + '<span class="yz-alt">← örnek</span></div></div>', null);
}
yzFotoBoyutUygula();
function yzFotoCss() {
    if (document.getElementById('yz-foto-css')) return;
    let st = document.createElement('style'); st.id = 'yz-foto-css';
    st.textContent = '.yz-yuz{display:inline-grid;place-items:center;flex:none;vertical-align:middle;border-radius:50%;background-color:#e9e1d1;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;color:#7c7466;font-weight:900;width:28px;height:28px;font-size:11px;margin-right:8px;border:2px solid rgba(127,127,127,.35);line-height:1;letter-spacing:0}'
        + '.yz-tablo tr.p1 .yz-yuz{border-color:#d4a017}.yz-tablo tr.p2 .yz-yuz{border-color:#8a96a3}.yz-tablo tr.p3 .yz-yuz{border-color:#b0652c}'
        + '#yz-tv .yz-tablo td.ad .yz-yuz{width:calc(var(--yz-satir,60px)*.74);height:calc(var(--yz-satir,60px)*.74);font-size:calc(var(--yz-satir,60px)*.26);border-width:3px;margin-right:.45em}'
        + '#yz-tv .yz-tablo tr.p1 td.ad .yz-yuz{width:calc(var(--yz-satir,60px)*.94);height:calc(var(--yz-satir,60px)*.94);border-width:4px}'
        + '#yz-tv:not(.kagit) .yz-yuz{background-color:#1f2a3a;color:#9fb3c8}'
        + '.yz-sp-hedef.yz-sp-foto{width:46px;height:46px;min-width:46px;border-radius:50%;background-size:cover!important;background-position:center!important;background-repeat:no-repeat!important;position:relative;border:2px solid rgba(255,255,255,.85)}'
        + '.yz-sp-hedef.yz-sp-foto i{position:absolute;right:-9px;bottom:-5px;font-style:normal;font-size:11px;font-weight:900;line-height:1;padding:2px 5px;border-radius:6px;background:#fff;color:#17130d;box-shadow:0 1px 3px rgba(0,0,0,.3)}'
        + '.yz-giris-bas .yz-sp-hedef.yz-sp-foto{width:56px;height:56px;vertical-align:middle;margin-right:6px}'
        + '.yzk-sat .yz-yuz{width:30px;height:30px;margin-right:0}'
        + '.yz-tv-mac-sat .ad{display:flex;align-items:center;gap:.5em;min-width:0}.yz-tv-mac-sat .yz-yuz{width:2.4em;height:2.4em;font-size:.42em;margin:0;border-width:3px}.yz-tv-mac-sat.kaz .yz-yuz{border-color:#d4a017;box-shadow:0 0 0 4px rgba(212,160,23,.25)}'
        // 📺 Şimdi atıyor şeridi
        + '#yz-tv .yz-tv-simdi{display:grid;grid-template-columns:repeat(auto-fit,minmax(14vw,1fr));gap:1vw;margin:0 0 1.2vh}'
        + '#yz-tv .yz-sm{position:relative;display:flex;align-items:center;gap:.9vw;padding:1.1vh 1vw .9vh;border-radius:1vw;border:2px solid currentColor;background:rgba(255,255,255,.05)}'
        + '#yz-tv.kagit .yz-sm{background:#fffdf8;border-color:#17130d}'
        + '#yz-tv .yz-sm .no{position:absolute;top:-1.1vh;left:1vw;font-size:max(10px,.72vw);font-weight:900;letter-spacing:.08em;padding:.2vh .7vw;border-radius:99px;background:#17130d;color:#f6f1e6}'
        + '#yz-tv:not(.kagit) .yz-sm .no{background:#f6f1e6;color:#17130d}'
        + '#yz-tv .yz-sm .yz-yuz{width:6.4vh;height:6.4vh;font-size:2.2vh;margin:0;border-width:3px}'
        + '#yz-tv .yz-sm b{display:block;font-size:max(14px,1.35vw);line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#yz-tv .yz-sm small{display:block;font-size:max(11px,.78vw);opacity:.7;font-weight:700}'
        + '#yz-tv .yz-sm>div{min-width:0}#yz-tv .yz-sm .ok{display:flex;gap:.25vw;margin-top:.4vh}'
        + '#yz-tv .yz-sm .ok i{font-style:normal;width:max(16px,1.35vw);height:max(16px,1.35vw);border-radius:50%;display:grid;place-items:center;font-size:max(9px,.66vw);font-weight:900;background:rgba(127,127,127,.18)}'
        + '#yz-tv .yz-sm .ok i.yz-r-sari{background:#f4c430;color:#5a4300}#yz-tv .yz-sm .ok i.yz-r-kirmizi{background:#e03e36;color:#fff}#yz-tv .yz-sm .ok i.yz-r-mavi{background:#2e8bd8;color:#fff}#yz-tv .yz-sm .ok i.yz-r-siyah{background:#222;color:#fff}#yz-tv .yz-sm .ok i.yz-r-beyaz{background:#fff;color:#334155;border:1px solid #cbd5e1}'
        + '#yz-tv .yz-sm.aktif{box-shadow:0 0 0 .35vw rgba(212,160,23,.55)}#yz-tv .yz-sm.tamam{opacity:.55}'
        // 📣 fotoğraflı sıralama duyurusu
        + '#yz-tv .yz-tv-dy.yuksel{display:flex;align-items:center;gap:1vw}#yz-tv .yz-tv-dy.yuksel .yz-yuz{width:5.6vh;height:5.6vh;font-size:2vh;margin:0;border:3px solid #d4a017}#yz-tv .yz-tv-dy.yuksel .ok{margin-left:auto;font-weight:900;color:#d4a017;font-size:1.4em}';
    document.head.appendChild(st);
}
function yzKisaAd(ad) { let p = String(ad).trim().split(/\s+/); return p.length > 1 ? p.slice(0, -1).join(' ') + ' ' + p[p.length - 1].charAt(0) + '.' : ad; }
// v548 (kullanıcı: "yoklama aldım, sporcu gelmemiş, bakıyorum yarışmada ismi var — ne alaka"): bugünkü yoklamada
// "gelmedi" işaretli sporcu yarışma listesine (kurulum + 🏁 grubu başlat) girmez. Yoklama alınmadıysa kimse düşmez;
// gerekirse 👥 Sporcu ara ile elle eklenir.
function yzGelmediMi(k) {
    try {
        let i = k.indexOf('|'), g = k.slice(0, i), ad = k.slice(i + 1), gun = typeof otomatikYoklamaDB !== 'undefined' && otomatikYoklamaDB && otomatikYoklamaDB[bugunISO()], r = gun && gun[ad];
        if (!r || r.geldi !== false) return false;
        return !(r.grup && r.grup !== g && turnuvaDB[r.grup] && turnuvaDB[r.grup][ad]); // aynı ad başka grupta: o kişinin kaydı
    } catch (e) { return false; }
}
function yzRoster() { return (typeof kmYarismaListe === 'function' ? kmYarismaListe() : (typeof _kmListe !== 'undefined' ? _kmListe : [])).filter(function (k) { return turnuvaDB[k.g] && turnuvaDB[k.g][k.ad] && !yzGelmediMi(k.g + '|' + k.ad); }); }
// Dersteki HERKES (gelmedi işaretliler hariç), yarışma/oyun tarafına bakmadan: "Kimler burada?" adımı her zaman bu listeyi gösterir, taraf yalnız SEÇİMİ belirler (v651)
function yzSinif() { return (typeof _kmListe !== 'undefined' ? _kmListe : []).filter(function (k) { return turnuvaDB[k.g] && turnuvaDB[k.g][k.ad] && !yzGelmediMi(k.g + '|' + k.ad); }); }
// Sayaç SANİYE olarak gösterilir (kullanıcı: '1:20 değil, 90'dan geri saysın').
function yzSaat(sn) { return String(Math.max(0, Math.ceil(sn))); }
function yzOkRenk(p) { return 'yz-r-' + (p === 'X' || p === '10' || p === '9' ? 'sari' : p === '8' || p === '7' ? 'kirmizi' : p === '6' || p === '5' ? 'mavi' : p === '4' || p === '3' ? 'siyah' : p === '2' || p === '1' ? 'beyaz' : 'kacan'); }

// Sıralama: toplam → 10+X → X (WA). Eşitlikte aynı sıra no. "onceki": şu anki seri hariç sıra (yükseliş oku için).
// 🔀 Sıralama modu (v439, 2026-11-20; kullanıcı: "ılk uc hatta 4 dısında butun sporcuların yerlerı durmadan degıssın" +
// "herkesın sırasını degıstır veya ılk4 kalsın gıbı olabılır, dıger yarısma sekmesındekı her seye ekle"). Turun ayarında
// (d.ayar.siraModu) durur, tablet ve TV aynı modu görür. YALNIZ EKRANDAKİ listeyi değiştirir: yzSiralama, eleme tohumları,
// rapor, PDF, arşiv, tören ve podyum gerçek sırayla çalışır. Karışık sıradakilerin sıra numarası yerine ✦ yazar; sıra
// YZ_KARISIK_MS'de bir (bütün cihazlarda aynı tohumla) değişir.
const YZ_SIRA_MODLARI = { normal: '📊 Normal sıralama', ilk4: '🏅 İlk 4 kalsın', karisik: '🔀 Herkes karışık' };
const YZ_KARISIK_MS = 5000;
// v440: mod YALNIZ tur sürerken; tur bitince (sonuç, TV sonuç, eleme) orijinal sıralama herkese açılır.
function yzSiraModu(d) { let m = d && d.asama === 'tur' && d.ayar && d.ayar.siraModu; return YZ_SIRA_MODLARI[m] ? m : 'normal'; }
// 🎉 Eğlence seviyesi (v445, 2026-11-22; kullanıcı: "çocuk yarışması o kadar iyi olmadı… biraz eğlenceli olsun ama seçeneğe
// göre olsun"). d.ayar.eglence — tablet ve TV aynı seviyeyi görür. Yalnız Işıklı Kartlar ekranının süsleri: sade = balon/ışık yok;
// biraz = övgü balonu + kart zıplar + oklar hedefe tek tek konar; cok = + büyük "SAHNE" (fotoğraf + kocaman hedef + oklar uçar), konfeti, ses.
const YZ_EGLENCE = { sade: '🙂 Sade', biraz: '🎈 Biraz eğlenceli', cok: '🎉 Çok eğlenceli' };
function yzEglence(d) { let e = d && d.ayar && d.ayar.eglence; return YZ_EGLENCE[e] ? e : 'biraz'; }
function yzEglenceSec(m) {
    if (!YZ_EGLENCE[m]) m = 'biraz';
    yzGuncelle(function (o) { if (o.durum && o.durum.ayar) o.durum.ayar.eglence = m; });
    yzCiz(); if (_yz.tv) { _yz.tvHam = null; yzTvCiz(); }
    showToast(YZ_EGLENCE[m] + (m === 'cok' ? ' · her skorda büyük sahne + konfeti' : m === 'sade' ? ' · balon ve ışık yok' : ' · övgü balonu + oklar hedefe konar'), 'success');
}
function yzSiraModuVardi(d) { let m = d && d.ayar && d.ayar.siraModu; return !!(m && m !== 'normal' && YZ_SIRA_MODLARI[m]); }
// v440 (kullanıcı: "yarışma sonunda orijinal sıralama ile elemeli maçlar tablosu da oluştur"): son seride Bitir iki yol sunar.
function yzBitirSec() {
    let o = yzOku(), d = o.durum; if (!d) return; let bek = yzBekleyenler(o, Math.min(d.seri, yzFormat(d).seri - 1)).length, kapat = "document.getElementById('onay-modal').style.display='none'; ";
    onayIste('<div style="text-align:left"><b>🏁 Yarışma bitiyor</b><div class="yz-alt" style="margin:4px 0 10px">' + (bek ? bek + ' sporcu son seriyi henüz girmedi. ' : '') + 'Bitince orijinal (gerçek) sıralama herkese açılır' + (yzSiraModuVardi(d) ? ', ✦ kalkar' : '') + '.</div><div style="display:flex;flex-direction:column;gap:8px">'
        + '<button class="yz-btn ana buyuk" id="yz-bitir-sira" onclick="' + kapat + 'yzBitir(true)">🏁 Bitir — orijinal sıralama</button>'
        + yzBitirElemeCipleri(d, kapat) + '</div></div>', null);
}
// v553 (kullanıcı, TV çubuğu ekran görüntüsüyle: "bitir deyince eleme başlat demeni istiyorum — hepsi mi, ilk 8 mi, ilk 12 mi diye sorabilir"):
// Bitir penceresinde sayıya tek dokunuş → tur biter, eleme o sayıyla kurulur (eşleşme sıralamaya göre, programın/kurulumun eleme ayarları).
// Ayrıntı isteyen "⚙ Ayarlı eleme…" ile eski pencereye (yzBitirEleme) gider.
function yzElemeSayilari(n) { return [4, 8, 12, 16, 24, 32].filter(function (x) { return x < n; }).concat([n]).reverse(); }
function yzBitirElemeCipleri(d, kapat) {
    let n = d.katilimci.length; if (n < 2) return '';
    return '<div style="margin-top:6px;padding:12px;border:1px solid var(--border-color,rgba(127,127,127,.3));border-radius:14px"><div style="font-weight:800;font-size:16px;margin-bottom:8px">⚔️ Bitir ve eleme başlat — kaç sporcu?</div>'
        + '<div class="yz-cipler" id="yz-bitir-eleme">' + yzElemeSayilari(n).map(function (x) { return '<button type="button" class="yz-cip" style="font-size:17px;padding:11px 18px" onclick="' + kapat + 'yzBitirElemeHizli(' + x + ')">' + (x === n ? 'Herkes (' + n + ')' : 'İlk ' + x) + '</button>'; }).join('') + '</div>'
        + '<div class="yz-alt" style="margin-top:8px">Eşleşme sıralamaya göre: 1. ↔ son, 2. ↔ sondan bir… · <button type="button" class="yz-link" onclick="' + kapat + 'yzBitirEleme()">⚙ Ayarlı eleme…</button></div></div>';
}
function yzBitirElemeHizli(x) {
    let o = yzOku(), d = o.durum; if (!d || d.asama !== 'tur') return;
    _yz.beKura = false; _yz.elemeYayAyri = !!yzYaySlotlar(d.katilimci);
    yzBitir(true); yzElemeBaslat(x);
}
function yzSiraGizli(d, r) { let m = yzSiraModu(d); if (m === 'normal') return false; if (m === 'karisik') return true; if (r && r.siraGizli != null) return r.siraGizli; return !(r && r.toplam > 0 && r.sira <= 4); }
// İlk 4 = listedeki ilk 4 puanlı kişi (beraberlik olsa da 4 kişi); yzKarisikSira bu işareti koyar, ekranlar yzSiraGizli ile okur.
function yzSiraIsaretle(d, liste) { let m = yzSiraModu(d), n = 0; liste.forEach(function (r) { let sabit = m === 'normal' || (m === 'ilk4' && r.toplam > 0 && n < 4); if (sabit && m === 'ilk4') n++; r.siraGizli = !sabit; }); return liste; }
function yzSiraKarmaSayi(s) { let x = 2166136261; for (let i = 0; i < s.length; i++) x = Math.imul(x ^ s.charCodeAt(i), 16777619); x ^= x >>> 16; x = Math.imul(x, 0x85ebca6b); x ^= x >>> 13; x = Math.imul(x, 0xc2b2ae35); x ^= x >>> 16; return x >>> 0; } // FNV + murmur fmix: kova değişince sıra gerçekten değişsin
function yzKarisikSira(d, liste) {
    if (yzSiraModu(d) === 'normal') return liste;
    let kova = Math.floor(Date.now() / YZ_KARISIK_MS), sabit = [], diger = [];
    yzSiraIsaretle(d, liste).forEach(function (r) { (r.siraGizli ? diger : sabit).push(r); });
    diger.sort(function (a, b) { return yzSiraKarmaSayi(kova + '|' + a.k) - yzSiraKarmaSayi(kova + '|' + b.k); });
    return sabit.concat(diger);
}
function yzSiraNo(d, r) { return yzSiraGizli(d, r) ? '<span class="yz-gizli-sira" title="Karışık sıra: ilk ' + (yzSiraModu(d) === 'ilk4' ? '4 dışındakiler' : 'herkes') + ' sürekli yer değiştirir">✦</span>' : r.sira; }
function yzSiraModuMenu() {
    let d = yzOku().durum; if (!d) return; let m = yzSiraModu(d);
    let k = function (v, baslik, acik) { return '<button class="yz-btn' + (m === v ? ' ana' : '') + '" style="text-align:left" onclick="yzSiraModuSec(\'' + v + '\')"><b>' + baslik + '</b><br><small>' + acik + '</small></button>'; };
    onayIste('<div style="text-align:left"><b>🔀 Sıralama nasıl görünsün?</b><div class="yz-alt" style="margin:4px 0 10px">Tablet ve TV aynı modu görür. Gerçek sonuç, eleme, rapor ve tören değişmez.</div><div style="display:flex;flex-direction:column;gap:8px">'
        + k('normal', '📊 Normal sıralama', 'Herkes sıra numarasını görür.') + k('ilk4', '🏅 İlk 4 kalsın', 'İlk 4 sabit, diğer herkes 5 saniyede bir yer değiştirir; kimse en altta görünmez.') + k('karisik', '🔀 Herkesin sırasını değiştir', 'Herkes sürekli yer değiştirir, kimse sıra numarası görmez.') + '</div></div>', null);
}
function yzSiraModuSec(m) {
    if (!YZ_SIRA_MODLARI[m]) m = 'normal';
    yzGuncelle(function (o) { if (o.durum && o.durum.ayar) o.durum.ayar.siraModu = m; });
    let md = document.getElementById('onay-modal'); if (md) md.style.display = 'none';
    _yz.siraKova = null; yzCiz(); if (_yz.tv) { _yz.tvHam = null; yzTvCiz(); }
    showToast(YZ_SIRA_MODLARI[m] + (m === 'ilk4' ? ' · diğerleri sürekli yer değiştirir' : m === 'karisik' ? ' · kimse sırasını görmez' : ''), 'success');
}
function yzSiraModuHTML(d, tv) {
    let m = yzSiraModu(d), c = function (v, yazi, baslik) { return '<button class="' + (tv ? 'yz-tv-k' : 'yz-cip') + (m === v ? (tv ? ' ana' : ' aktif') : '') + '" onclick="event.stopPropagation(); yzSiraModuSec(\'' + v + '\')" title="' + baslik + '">' + yazi + '</button>'; };
    return '<span class="' + (tv ? 'yz-tv-kontrol yz-tv-siramod' : 'yz-gorunum yz-siramod') + '">' + c('normal', '📊 Normal', 'Gerçek puan sıralaması, herkes sıra numarasını görür')
        + c('ilk4', '🏅 İlk 4 kalsın', 'İlk 4 sabit, diğer herkes sürekli yer değiştirir; numara yerine ✦') + c('karisik', '🔀 Herkesin sırasını değiştir', 'Herkes sürekli yer değiştirir, kimse sıra numarası görmez') + (!tv && typeof yeniRozet === 'function' ? yeniRozet() : '') + '</span>';
}
function yzSiraTik(o) {
    let d = o && o.durum; if (!d || d.asama !== 'tur' || yzSiraModu(d) === 'normal') return;
    let kova = Math.floor(Date.now() / YZ_KARISIK_MS); if (_yz.siraKova === kova) return; let ilk = _yz.siraKova == null; _yz.siraKova = kova; if (ilk) return;
    if (_yz.tv && document.getElementById('yz-tv')) { _yz.tvHam = null; yzTvCiz(); return; }
    let md = document.getElementById('onay-modal'), ae = document.activeElement;
    if (_yz.giris || (md && md.style.display !== 'none' && md.style.display !== '') || (ae && /INPUT|TEXTAREA|SELECT/.test(ae.tagName))) return;
    if (document.querySelector('.yz-tablo, .yz-tel-kartlar')) yzCiz();
}
function yzSiralama(o, seriSinir) {
    let d = o.durum, f = yzFormat(d);
    let liste = d.katilimci.map(function (k) {
        let s = yzSkor(o, k), toplam = 0, on = 0, x = 0, ok = 0, y1 = 0, y2 = 0, seriT = [];
        for (let i = 0; i < f.seri; i++) {
            let e = s[i];
            if (!e || (seriSinir != null && i >= seriSinir)) { seriT.push(null); continue; }
            let t = yzTop(e); seriT.push(t); toplam += t; ok += e.length;
            e.forEach(function (p) { if (p === 'X') { x++; on++; } else if (p === '10') on++; });
            if (f.yari && i < f.yari) y1 += t; else y2 += t;
        }
        let girilen = seriT.filter(function (v) { return v != null; }).length, hp = parseInt(((o[yzHpKey(d.id)] || {})[k]), 10) || null;
        let gi = k.indexOf('|'), spx = turnuvaDB[k.slice(0, gi)] && turnuvaDB[k.slice(0, gi)][k.slice(gi + 1)], bk = yzBeklenenOrt(o, k);
        return { yay: (spx && spx.yay) || 'Klasik', ortOk: bk ? bk.ort : null, ortKaynak: bk ? bk.kaynak : null, gelisim: bk && ok ? Math.round(toplam - bk.ort * ok) : null, k: k, ad: yzKAd(k), hedef: (d.hedefler || {})[k] || '', seriT: seriT, toplam: toplam, on: on, x: x, ok: ok, y1: y1, y2: y2, girilen: girilen, hedefPuan: hp, tempo: girilen >= 2 && girilen < f.seri ? Math.round(toplam / girilen * f.seri) : (girilen === f.seri ? toplam : null) };
    });
    liste.sort(function (a, b) { return b.toplam - a.toplam || b.on - a.on || b.x - a.x || a.ad.localeCompare(b.ad, 'tr'); });
    liste.forEach(function (r, i) { let p = liste[i - 1]; r.sira = p && p.toplam === r.toplam && p.on === r.on && p.x === r.x ? p.sira : i + 1; });
    return liste;
}
function yzBekleyenler(o, seri) { let d = o.durum; return d.katilimci.filter(function (k) { return !yzSkor(o, k)[seri]; }); }
function yzHedefSirasi(o) { let d = o.durum, h = d.hedefler || {}; return d.katilimci.slice().sort(function (a, b) { return String(h[a]).localeCompare(String(h[b]), 'tr', { numeric: true }); }); }

// ---------------------------------------------------------------- giriş noktası (kmSekme('yarisma'))
function yzModAyarla(m) { _yz.mod = m; if (m !== 'secim') _yz.secimAcik = false; }
// 🚪 TEK GİRİŞ KURALI (v651, kullanıcı: "bazen genel bir seçime atıyor, bazen herkesi gösteriyor, bazen bir önceki bitirdiğimi gösteriyor").
// Yarışma'ya HER GİRİŞTE (kmAracSec → window._yzGiris) yalnız iki yer vardır: süren yarışma varsa o, yoksa "Ne oynuyoruz?" ana ekranı.
// Biten tur ekranı ele geçirmez, ana ekranda "Son yarışma" şeridi olur; başka günden yarım kalan tur da şerit olur (Devam et / Bitir).
// Son kullanılan mod cihazda saklanmaz. Ekran içindeki yeniden çizimler (_yzGiris yokken) bulunduğu yerde kalır.
function yzSuren(d) { return !!(d && (d.asama === 'tur' || d.asama === 'eleme')); }
function yzYarim(d) { return yzSuren(d) && !!d.basla && Date.now() - d.basla > 12 * 3600e3 && new Date(d.basla).toDateString() !== new Date().toDateString(); }
function yzTakimSuren() { return !!((typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif) || (typeof _kmYarismaBracketGorunum !== 'undefined' && _kmYarismaBracketGorunum === 'agac' && (_kmYarismaBracketMaclar || []).some(function (m) { return m.durum === 'devam' && !m.isBye; }))); }
function yzAnaAyarla() { yzModAyarla('secim'); _yz.secimAcik = true; _yz.yeniKur = false; _yzr.adim = 1; }
function kmYarismaGiris() {
    yzCssYukle();
    let d = yzOku().durum, giris = window._yzGiris; window._yzGiris = false;
    if (giris) {
        let takim = yzTakimSuren();
        if (takim && (_yz.mod === 'takim' || !yzSuren(d) || yzYarim(d))) yzModAyarla('takim');
        else if (yzSuren(d) && !yzYarim(d)) yzModAyarla('siralama');
        else yzAnaAyarla();
    }
    let mod = _yz.mod;
    // süren tur varsa her cihaz ona açılır — koç "🏆 Yarışma"ya bilerek döndüyse (secimAcik) tür seçimi açılır, üstte "Tura dön" şeridi
    if (yzSuren(d) && mod !== 'takim' && !(mod === 'secim' && _yz.secimAcik)) mod = 'siralama';
    if (!mod) mod = yzTakimSuren() ? 'takim' : 'secim';
    if (mod === 'takim') { yzTakimCiz(); }
    else if (mod === 'siralama') yzCiz();
    else yzSecimCiz();
    if (_yz.tv) yzTvCiz();
    yzTimerBaslat();
}
const _ypEskiYarismaCiz = typeof kmYarismaCiz === 'function' ? kmYarismaCiz : null;
// Takım modunun kendi iç çağrıları (kmYarismaCiz) buradan geçer: takım modundaysak eski ekran + geri çubuğu.
kmYarismaCiz = function () {
    if (_yz.mod !== 'takim' && !(typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif && _yz.mod !== 'siralama')) return kmYarismaGiris();
    yzTakimCiz();
};
function yzTakimCiz() {
    if (_yz.mod !== 'takim') yzModAyarla('takim');
    if (_ypEskiYarismaCiz) _ypEskiYarismaCiz();
    yzUstBarEkle(yzTkKirinti(), yzTkBarSag());
}
function yzTurlereDon() { window._yzGiris = false; yzAnaAyarla(); kmYarismaGiris(); try { let ic = document.getElementById('km-icerik'); if (ic) ic.scrollIntoView({ block: 'start' }); } catch (e) {} }
function yzYeniYarisma() { try { yzTorenKapatYerel(); } catch (e) {} yzTurlereDon(); } // sonuç ekranındaki "Yeni yarışma": sonuç silinmez, ana ekranda şerit olarak durur
function yzSonucuAc() { _yz.yeniKur = false; yzModAyarla('siralama'); yzCiz(); }
function yzYarimBitir(sonra) {
    onayIste('Yarım kalan yarışma bitirilsin mi? Girilen skorlar silinmez, sonuçlar kaydedilir.', function () {
        let son = yzGuncelle(function (x) { if (x.durum) { x.durum.asama = 'bitti'; x.durum.bitis = Date.now(); } x.sayac = null; });
        if (son && son.durum && !son.durum.ayar.dogrudan) yzArsivKaydet(son);
        yzTurlereDon(); if (_yz.tv) yzTvCiz(); if (typeof sonra === 'function') sonra();
    }, sonra ? 'Bitir, yenisini kur' : 'Bitir');
}
function yzGunYazi(t) { let g = new Date(t), b = new Date(); g.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); let f = Math.round((b - g) / 864e5); return f <= 0 ? 'bugün' : f === 1 ? 'dün' : f + ' gün önce'; }
// Ana ekranın üst şeridi: süren / yarım kalan tur ya da son biten yarışma
function yzAnaSeritHTML(o) {
    let d = o.durum; if (!d || !d.asama || d.asama === 'kurulum') return '';
    let ne = d.ayar && d.ayar.dogrudan ? 'Doğrudan eleme' : 'Sıralama turu', n = (d.katilimci || []).length, t = d.bitis || d.basla, ek = esc((d.ayar && d.ayar.mesafe) || '') + ' · ' + n + ' sporcu';
    if (yzSuren(d)) {
        let yer = d.asama === 'eleme' ? 'eleme maçları' : 'seri ' + Math.min(d.seri + 1, yzFormat(d).seri) + '/' + yzFormat(d).seri, yarim = yzYarim(d);
        return '<div class="yz-tk-serit" id="yz-ana-serit"><span><b>' + (yarim ? '⏸ Yarım kalan yarışma · ' + yzGunYazi(d.basla) : '🏹 ' + ne + ' sürüyor') + '</b><br><span class="yz-alt">' + yer + ' · ' + ek + '</span></span><span style="display:flex;gap:8px;flex-wrap:wrap">' + (yarim ? '<button class="yz-btn" onclick="yzYarimBitir()">Bitir</button>' : '') + '<button class="yz-btn ana" onclick="yzSonucuAc()">' + (yarim ? 'Devam et' : 'Tura dön') + ' →</button></span></div>';
    }
    let ilk = ''; try { if (!d.ayar.dogrudan) { let r = yzSiralama(o)[0]; if (r && r.toplam) ilk = ' · 1. ' + esc(yzKisaAd(r.ad)); } } catch (e) {}
    return '<div class="yz-tk-serit yz-son-serit" id="yz-ana-serit"><span><b>🏁 Son yarışma' + (t ? ' · ' + yzGunYazi(t) : '') + '</b><br><span class="yz-alt">' + ne + ' · ' + ek + ilk + '</span></span><button class="yz-btn" onclick="yzSonucuAc()">Sonuçlara bak</button></div>';
}
// 👥 Takım Yarışması / 🥊 Düello doğrudan tür seçiminden (2026-11-01, kullanıcı: "buraya girebilmek çok zor"). Süren maç / eleme
// ağacı varsa ona dönülür; yoksa sihirbaz seçilen türle, sınıf listesinden yeniden kurulur.
function yzTurdenAc(t) {
    yzModAyarla('takim'); _yzK.eski = false;
    let devam = (typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif) || (_kmYarismaBracketGorunum === 'agac' && (_kmYarismaBracketMaclar || []).some(function (m) { return m.durum === 'devam' && !m.isBye; }));
    if (!devam) { _yzK.n = 0; _yz1.imza = ''; _yzK.tur = t; _kmYarismaBracketGorunum = null; yzTakimlariKur(); }
    kmYarismaGiris();
}

// ---------------------------------------------------------------- 1) tür seçimi
function yzSecimCiz() {
    let ic = document.getElementById('km-icerik'); if (!ic) return;
    let o = yzOku(), d = o.durum, suren = d && d.asama && d.asama !== 'kurulum' && d.asama !== 'bitti';
    let serit = suren ? '<div class="yz-tk-serit"><span>🏹 <b>Sıralama turu sürüyor</b> · ' + (d.asama === 'eleme' ? 'eleme maçları' : 'seri ' + Math.min(d.seri + 1, yzFormat(d).seri) + '/' + yzFormat(d).seri) + ' · ' + d.katilimci.length + ' sporcu</span><button class="yz-btn ana" onclick="yzModAyarla(\'siralama\'); yzCiz()">Tura dön →</button></div>' : '';
    ic.innerHTML = '<div class="yz"><div class="yz-sayfa-bas"><div><div class="yz-baslik">🏆 Yarışma</div><div class="yz-alt">Ne tür bir yarışma yapacaksınız?</div></div></div>' + serit
        + '<div class="yz-turler">'
        + '<button class="yz-tur ana" onclick="yzModAyarla(\'siralama\'); yzCiz()"><span class="yz-tur-rozet">Önerilen</span><span class="yz-tur-ikon">🏹</span><span class="yz-tur-ad">Sıralama Turu</span>'
        + '<span class="yz-tur-acik">Gerçek yarışma temposu: 12, 16 ya da 20 set (3 ya da 6 ok), süreli seriler, hedef ataması, canlı sıralama. Skorlar tabletten girilir, <b>📺 TV ekranında</b> herkes anında görür.</span>'
        + (suren ? '<span class="yz-tur-durum">● Süren tur var — dokun ve devam et</span>' : '<span class="yz-tur-durum sakin">72 ok · 36 ok · 60 ok salon</span>') + '</button>'
        + '<button class="yz-tur" onclick="yzTurdenAc(\'takim\')"><span class="yz-tur-ikon">👥</span><span class="yz-tur-ad">Takım Yarışması</span>'
        + '<span class="yz-tur-acik">2v2 · 3v3 · 4v4 · 5v5 — takımlara isim ver, sıralama turuna göre dengeli kur, sıralama turundaki gibi süreli seriler, eleme ağacı.</span><span class="yz-tur-durum sakin">Sıralama turundan sonra ideal</span></button>'
        + '<button class="yz-tur" onclick="yzTurdenAc(\'duello\')"><span class="yz-tur-ikon">🥊</span><span class="yz-tur-ad">Düello &amp; Hayali Rakip</span>'
        + '<span class="yz-tur-acik">Herkes kendi başına eleme ağacında ya da sınıf birlikte sanal rakibe karşı.</span><span class="yz-tur-durum sakin">Ders içi eğlenceli rekabet</span></button>'
        + '<button class="yz-tur" onclick="yzCokAciAc()"><span class="yz-tur-ikon">🎥</span><span class="yz-tur-ad">Çok Açılı Kamera' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</span>'
        + '<span class="yz-tur-acik">Dört telefonla önden, yandan, arkadan ve hedeften çek; canlı, gecikmeli ya da dört açıdan yavaş tekrar. Köşeye alınca skor girişi sürer.</span><span class="yz-tur-durum sakin">1–4 telefon · aynı Wi-Fi</span></button>'
        + '<button class="yz-tur" onclick="yzCanliIzle()"><span class="yz-tur-ikon">📹</span><span class="yz-tur-ad">Atış Hattı · Canlı İzle</span>'
        + '<span class="yz-tur-acik">Sporcu atarken salon kamerasından (Tapo) ya da telefondan canlı izle; kaydet, yavaş izle, Form Lab\'a gönder. Köşeye alınca skor girişi sürer.</span><span class="yz-tur-durum sakin">Salon kamerası · telefon · bu cihaz</span></button>'
        + '</div></div>';
    yzUstBarEkle(null);
}

// ---------------------------------------------------------------- 2) sıralama turu
function yzCiz() {
    if (typeof _kmAktifSekme !== 'undefined' && _kmAktifSekme && _kmAktifSekme !== 'yarisma') { if (_yz.tv) yzTvCiz(); yzKarmaDokCiz(); yzTimerBaslat(); return; }
    if (_yz.mod !== 'siralama') yzModAyarla('siralama');
    let ic = document.getElementById('km-icerik'), o = yzOku(), d = o.durum;
    if (ic) {
        if (yzSuren(d)) _yz.yeniKur = false;
        let kur = !d || !d.asama || d.asama === 'kurulum' || (d.asama === 'bitti' && _yz.yeniKur);
        if (kur) ic.innerHTML = yzKurulumHTML();
        else if (d.asama === 'bitti') ic.innerHTML = yzSonucHTML(o);
        else if (d.asama === 'eleme') ic.innerHTML = yzElemeHTML(o);
        else ic.innerHTML = yzTurHTML(o);
        let yk = ic.querySelector('.yz'); if (yk) yk.setAttribute('data-yzt', yzAnaTema());
        if (yk && !(kur && yk.classList.contains('yzr')) && !ic.querySelector('#yz-gun')) { try { let gk = yzGunKartHTML(o); if (gk) { let bas = yk.querySelector('.yz-sayfa-bas'); if (bas) bas.insertAdjacentHTML('afterend', gk); else yk.insertAdjacentHTML('afterbegin', gk); } } catch (e) { console.error(e); } }
        yzUstBarEkle((!kur ? d.ayar && d.ayar.dogrudan : _yz.kurulum && _yz.kurulum.tur === 'eleme') ? '⚔️ Doğrudan Eleme' : '🏹 Sıralama Turu');
    }
    if (_yz.tv) yzTvCiz(); // TV'den yapılan işlemler (skor, süre, sonraki seri) TV'yi de hemen yeniler
    yzTimerBaslat();
}
// ---- kurulum (bu cihazda taslak; "Başlat" ile ortak kayda yazılır)
function yzKurulumTaslak() {
    let roster = yzRoster(), anahtar = yzAnahtar() + '|' + new Date().toDateString();
    if (_yz.kurulum && _yz.kurulum.anahtar && _yz.kurulum.anahtar !== anahtar) _yz.kurulum = null; // başka sınıf ya da dün
    if (!_yz.kurulum) _yz.kurulum = { katilimci: roster.map(function (k) { return k.g + '|' + k.ad; }), mesafe: '18m', sure: 90, yuz: '6', format: 'tam', hedefBasi: 3, kayit: true }; // hazır kalıp: 18 m · 90 sn · 6 halka
    // 2026-10-14: taslak ilk açılışta kuruluyordu → derse SONRADAN eklenen sporcu listede seçilmemiş çıkıyordu. Görülen
    // her ders sporcusu bir kez kendiliğinden seçilir; koç sonra kaldırırsa (bilinen'de olduğu için) geri eklenmez.
    _yz.kurulum.anahtar = anahtar;
    let t0 = _yz.kurulum; if (!t0.bilinen) { t0.bilinen = {}; t0.katilimci.forEach(function (k) { t0.bilinen[k] = 1; }); roster.forEach(function (r) { t0.bilinen[r.g + '|' + r.ad] = 1; }); }
    roster.forEach(function (r) { let k = r.g + '|' + r.ad; if (!t0.bilinen[k]) { t0.bilinen[k] = 1; if (t0.katilimci.indexOf(k) === -1) t0.katilimci.push(k); } });
    _yz.kurulum.katilimci = _yz.kurulum.katilimci.filter(function (k) { return yzSporcuVar(k); });
    // 2026-10-28 (kullanıcı: "illa sıralama olmasın; ilk 4/8/16 eşleştirmeli elemeli yarışmaya dalabilelim, dünya standartlarında"):
    // tur = 'siralama' (sıralama turu, sonra isteğe bağlı eleme) | 'eleme' (doğrudan eleme). Eleme ayarları iki türde de kullanılır.
    if (!t0.tur) t0.tur = 'siralama';
    if (!t0.eleme) t0.eleme = { sistem: 'set', boyut: 0, kura: 'ort', bronz: true, setSure: 120 };
    if (!Array.isArray(t0.sira)) t0.sira = [];
    return _yz.kurulum;
}
// ---- eleme ayarları (World Archery): set sistemi (klasik/olimpik) ya da toplam puan (makaralı), tablo boyutu, kura, bronz
const YZ_ELEME_SISTEM = {
    set: { ad: '🎯 Set sistemi', kisa: 'set sistemi', acik: 'Klasik / olimpik yay · set başına 3 ok · seti alan 2, berabere 1 puan · kazanma puanına (WA 6) ulaşan kazanır · eşitlikte tek ok shoot-off' },
    toplam: { ad: '➕ Toplam puan', kisa: 'toplam puan', acik: 'Makaralı yay · 5 seri × 3 ok · toplamı yüksek olan kazanır · eşitlikte tek ok shoot-off' }
};
function yzElemeSistem(e) { return e && e.sistem === 'toplam' ? 'toplam' : 'set'; }
function yzSistemEtiket(e) { return yzElemeSistem(e) === 'toplam' ? 'TOPLAM PUAN · 5 SERİ × 3 OK' : 'SET SİSTEMİ · ' + yzHedefOzet(e) + ' PUAN'; }
// 🎯 v502 tur tur kazanma puanı (2026-12-03, kullanıcı: "yarı finale kadar 4 puanda biten, diğerleri 6 puan gibi seçenekler;
// her eleme başı sorabilir"). Set sistemi: ilk H set puanına ulaşan kazanır, en çok H−1 set, (H−1)–(H−1) → tek ok shoot-off
// (WA 6 → 5 set, 5–5). Aşama tablodaki kalan sporcuya göre: final (2, bronz da), yarı (4), çeyrek (8), ilk turlar (16+).
const YZ_ASAMALAR = [['erken', 'İlk turlar'], ['ceyrek', 'Çeyrek final'], ['yari', 'Yarı final'], ['final', 'Final + bronz']];
const YZ_HEDEF_HAZIR = [
    { id: 'wa', ad: 'Hepsi 6 (WA)', h: { erken: 6, ceyrek: 6, yari: 6, final: 6 } },
    { id: 'yari4', ad: 'Yarı finale kadar 4, sonra 6', h: { erken: 4, ceyrek: 4, yari: 6, final: 6 } },
    { id: 'son6', ad: 'Finale kadar 4, final 6', h: { erken: 4, ceyrek: 4, yari: 4, final: 6 } },
    { id: 'hizli', ad: 'Hepsi 4 (hızlı)', h: { erken: 4, ceyrek: 4, yari: 4, final: 4 } }
];
function yzAsamaKalan(kalan) { return kalan <= 2 ? 'final' : kalan === 4 ? 'yari' : kalan === 8 ? 'ceyrek' : 'erken'; }
function yzAsamaAd(a) { let x = YZ_ASAMALAR.find(function (y) { return y[0] === a; }); return x ? x[1] : a; }
function yzHedefPuan(e, asama) { let h = e && e.hedefler && +e.hedefler[asama]; return h >= 2 && h <= 10 ? h : 6; }
function yzHedefOzet(e) { let l = YZ_ASAMALAR.map(function (a) { return yzHedefPuan(e, a[0]); }); return l.every(function (x) { return x === l[0]; }) ? String(l[0]) : Array.from(new Set(l)).sort().join('/'); }
function yzHedefHazirBul(e) { return YZ_HEDEF_HAZIR.find(function (p) { return YZ_ASAMALAR.every(function (a) { return yzHedefPuan(e, a[0]) === p.h[a[0]]; }); }); }
// kurulum / sonuç ekranı / program için ortak seçici. fnAd(asama|'*hazir', değer) çağrılır; turSor kutusu fnSor(true/false)
function yzHedefSeciciHTML(e, fnAd, fnSor) {
    let cip = function (ad, aktif, fn) { return '<button type="button" class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="' + fn + '">' + ad + '</button>'; }, hz = yzHedefHazirBul(e);
    return '<div class="yz-etiket" style="margin-top:12px">🎯 Maç kaç puanda bitsin?' + yeniRozetGuvenli() + '</div><div class="yz-cipler">'
        + YZ_HEDEF_HAZIR.map(function (p) { return cip(p.ad, hz && hz.id === p.id, fnAd + "('*hazir','" + p.id + "')"); }).join('') + '</div>'
        + '<div class="yz-hedef-tur" style="display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;margin-top:8px">'
        + YZ_ASAMALAR.map(function (a) { return '<span class="yz-alt" style="font-weight:800">' + a[1] + '</span><div class="yz-cipler" style="margin:0">' + [3, 4, 5, 6].map(function (h) { return cip(h + ' puan', yzHedefPuan(e, a[0]) === h, fnAd + "('" + a[0] + "'," + h + ")"); }).join('') + '</div>'; }).join('') + '</div>'
        + '<div class="yz-alt">Seti alan 2, berabere 1 puan. 4 puan = en çok 3 set (3–3 shoot-off) · 6 puan = en çok 5 set (5–5 shoot-off).</div>'
        + '<label class="yz-onay"><input type="checkbox"' + (e && e.turSor ? ' checked' : '') + ' onchange="' + fnSor + '(this.checked)"> 🗣 Her tur başında bana sor (ilk maçı açınca o turun puanını seçerim)</label>';
}
function yzHedefUygula(e, a, v) { e.hedefler = Object.assign({}, e.hedefler || {}); if (a === '*hazir') { let p = YZ_HEDEF_HAZIR.find(function (x) { return x.id === v; }); if (p) Object.assign(e.hedefler, p.h); } else e.hedefler[a] = v; }
function yzKurHedef(a, v) { yzHedefUygula(yzKurulumTaslak().eleme, a, v); yzCiz(); }
function yzKurHedefSor(v) { yzKurulumTaslak().eleme.turSor = !!v; }
function yzSonucHedef(a, v) { yzGuncelle(function (x) { if (!x.durum) return; let e = Object.assign({}, x.durum.ayar.eleme || {}); yzHedefUygula(e, a, v); x.durum.ayar.eleme = e; }); yzCiz(); }
function yzSonucHedefSor(v) { yzGuncelle(function (x) { if (!x.durum) return; let e = Object.assign({}, x.durum.ayar.eleme || {}); e.turSor = !!v; x.durum.ayar.eleme = e; }); }
// eleme sürerken: bir aşamada henüz ok girilmediyse puanı değişebilir (başlamış aşama kilitli — sonuç kaymasın)
function yzAsamaBasladi(o, asama) { return yzTumMaclar(o).some(function (m) { return m.asama === asama && m.a && m.b && ((m.setler || []).some(function (s) { return s && (s.a || s.b); }) || m.elle); }); }
function yzElemeHedefDegis(asama, h) {
    let o = yzOku(); if (!o.eleme) return; if (yzAsamaBasladi(o, asama)) return showToast(yzAsamaAd(asama) + ' başladı — puanı artık değişmez', 'error');
    yzGuncelle(function (x) { if (!x.eleme) return; x.eleme.hedefler = Object.assign({}, x.eleme.hedefler || {}); x.eleme.hedefler[asama] = h; x.eleme.soruldu = Object.assign({}, x.eleme.soruldu || {}); x.eleme.soruldu[asama] = 1; });
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; yzCiz(); if (_yz.tv) yzTvCiz(); showToast(yzAsamaAd(asama) + ': ' + h + ' puan', 'success');
}
function yzElemeHedefMenu() {
    let o = yzOku(), e = o.eleme; if (!e) return; let asamalar = Array.from(new Set(yzTumMaclar(o).map(function (m) { return m.asama; })));
    onayIste('<div style="text-align:left"><b>🎯 Turların kazanma puanı</b><div class="yz-alt" style="margin:4px 0 10px">Başlamış tur kilitli (girilen setler bozulmasın).</div>'
        + YZ_ASAMALAR.filter(function (a) { return asamalar.indexOf(a[0]) !== -1; }).map(function (a) { let kilit = yzAsamaBasladi(o, a[0]); return '<div style="margin-bottom:8px"><div class="yz-etiket">' + a[1] + (kilit ? ' 🔒 başladı' : '') + '</div><div class="yz-cipler">' + [3, 4, 5, 6].map(function (h) { return '<button class="yz-cip' + (yzHedefPuan(e, a[0]) === h ? ' aktif' : '') + '"' + (kilit ? ' disabled' : '') + ' onclick="yzElemeHedefDegis(\'' + a[0] + '\',' + h + ')">' + h + ' puan</button>'; }).join('') + '</div></div>'; }).join('')
        + '<label class="yz-onay"><input type="checkbox"' + (e.turSor ? ' checked' : '') + ' onchange="yzElemeTurSor(this.checked)"> 🗣 Her tur başında sor</label></div>', null);
}
// "her tur başında sor": aşamanın ilk maçı açılırken sorar; cevap verilince asıl iş (devam) sürer
function yzTurBasiSor(m, devam) {
    let o = yzOku(), e = o.eleme; if (!e || !e.turSor || !m || !m.asama || e.sistem === 'toplam' || (e.soruldu && e.soruldu[m.asama]) || yzAsamaBasladi(o, m.asama)) return false;
    _yz.turSorDevam = devam;
    onayIste('<div style="text-align:left"><b>🎯 ' + esc(yzAsamaAd(m.asama)) + ' başlıyor</b><div class="yz-alt" style="margin:4px 0 10px">Bu turun maçları kaç puanda bitsin? (seti alan 2, berabere 1)</div><div class="yz-cipler">'
        + [3, 4, 5, 6].map(function (h) { return '<button class="yz-cip' + (yzHedefPuan(e, m.asama) === h ? ' aktif' : '') + '" style="font-size:18px;padding:12px 18px" onclick="yzTurBasiCevap(\'' + m.asama + '\',' + h + ')">' + h + ' puan</button>'; }).join('') + '</div><div class="yz-alt" style="margin-top:8px">' + yzHedefPuan(e, m.asama) + ' önceden ayarlanan · en çok ' + (yzHedefPuan(e, m.asama) - 1) + ' set</div></div>', null);
    return true;
}
function yzElemeTurSor(v) { yzGuncelle(function (x) { if (x.eleme) x.eleme.turSor = !!v; }); }
function yzTurBasiCevap(asama, h) { yzElemeHedefDegis(asama, h); let f = _yz.turSorDevam; _yz.turSorDevam = null; if (typeof f === 'function') setTimeout(f, 50); }
function yzIkininKuvveti(n) { let x = 1; while (x < n) x *= 2; return x; }
// Kurulumdaki kura yöntemine göre tohum (seed) sırası: ortalama (karne son 20 seri, eşitlikte rastgele) · kura · elle
function yzTohumSirasi(t, cek) {
    let k = t.katilimci.slice(), guc = function (x) { let i = x.indexOf('|'); return yzSporcuGuc({ g: x.slice(0, i), ad: x.slice(i + 1) }); };
    if (t.eleme.kura === 'elle') { let s = t.sira.filter(function (x) { return k.indexOf(x) !== -1; }); k.forEach(function (x) { if (s.indexOf(x) === -1) s.push(x); }); return s; }
    if (t.eleme.kura === 'kura') { if (!cek) return k; for (let i = k.length - 1; i > 0; i--) { let j = Math.floor(Math.random() * (i + 1)); let z = k[i]; k[i] = k[j]; k[j] = z; } return k; }
    let r = {}; k.forEach(function (x) { r[x] = Math.random(); });
    return k.sort(function (a, b) { return guc(b) - guc(a) || r[a] - r[b]; });
}
function yzKurEleme(a, v) { let t = yzKurulumTaslak(); t.eleme[a] = v; if (a === 'kura' && v === 'elle' && !t.sira.length) t.sira = yzTohumSirasi(Object.assign({}, t, { eleme: Object.assign({}, t.eleme, { kura: 'ort' }) })); yzCiz(); }
function yzKurSiraTasi(i, yon) { let t = yzKurulumTaslak(), s = yzTohumSirasi(t), j = i + yon; if (j < 0 || j >= s.length) return; let z = s[i]; s[i] = s[j]; s[j] = z; t.sira = s; yzCiz(); }
function yzElemeAyarKartHTML(t, dogrudan) {
    let e = t.eleme, cip = function (ad, aktif, fn) { return '<button class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="' + fn + '">' + ad + '</button>'; };
    let n = t.katilimci.length, giren = e.boyut && e.boyut < n ? e.boyut : n, tablo = yzIkininKuvveti(Math.max(2, giren)), bay = tablo - giren;
    let html = '<div class="yz-kart yz-eleme-ayar"><div class="yz-etiket">⚔️ ' + (dogrudan ? 'Eleme ayarları' : 'Sıralamadan sonra eleme yapılırsa') + ' <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· World Archery kuralları</span></div>'
        + '<div class="yz-etiket" style="margin-top:4px">Maç sistemi</div><div class="yz-cipler">' + Object.keys(YZ_ELEME_SISTEM).map(function (s) { return cip(YZ_ELEME_SISTEM[s].ad, yzElemeSistem(e) === s, 'yzKurEleme(\'sistem\',\'' + s + '\')'); }).join('') + '</div>'
        + '<div class="yz-alt">' + YZ_ELEME_SISTEM[yzElemeSistem(e)].acik + '</div>';
    if (dogrudan) {
        html += '<div class="yz-etiket" style="margin-top:12px">Tabloya kaç sporcu girsin?</div><div class="yz-cipler">'
            + cip('Tümü (' + n + ')', !e.boyut || e.boyut >= n, 'yzKurEleme(\'boyut\',0)') + [4, 8, 16, 32].filter(function (x) { return x < n; }).map(function (x) { return cip('İlk ' + x, e.boyut === x, 'yzKurEleme(\'boyut\',' + x + ')'); }).join('') + '</div>'
            + '<div class="yz-alt">' + (n >= 2 ? '<b>' + tablo + '\'li tablo</b> · ' + giren + ' sporcu' + (bay ? ' · <b>' + bay + ' bay</b> (en üst tohumlar ilk turu bay geçer)' : '') + (giren < n ? ' · ' + (n - giren) + ' sporcu tabloya giremez' : '') : 'En az 2 sporcu seç.') + '</div>'
            + '<div class="yz-etiket" style="margin-top:12px">Eşleşme (tohum) sırası</div><div class="yz-cipler">'
            + cip('📊 Ortalamaya göre', e.kura === 'ort', 'yzKurEleme(\'kura\',\'ort\')') + cip('🔀 Kura', e.kura === 'kura', 'yzKurEleme(\'kura\',\'kura\')') + cip('✋ Elle', e.kura === 'elle', 'yzKurEleme(\'kura\',\'elle\')') + '</div>'
            + '<div class="yz-alt">' + (e.kura === 'kura' ? 'Kura başlatınca çekilir. 1. tohum 1. eşleşmede, 2. tohum tablonun öbür yarısında olur (1–' + tablo + ', 2–' + (tablo - 1) + '…).' : e.kura === 'elle' ? 'Sırayı ▲▼ ile düzenle — 1 ile ' + tablo + ', 2 ile ' + (tablo - 1) + ' eşleşir.' : 'Karnedeki son 20 serinin ok ortalamasına göre; en iyiler tablonun farklı yarılarına düşer (1–' + tablo + ', 2–' + (tablo - 1) + '…).') + '</div>';
        if (e.kura !== 'kura' && n) {
            let s = yzTohumSirasi(t);
            html += '<div class="yz-tohum-liste">' + s.map(function (k, i) {
                let disari = i >= giren, g = (function () { let j = k.indexOf('|'); return yzSporcuGuc({ g: k.slice(0, j), ad: k.slice(j + 1) }); })();
                return '<div class="yz-tohum' + (disari ? ' disari' : '') + '"><b>' + (i + 1) + '</b><span>' + esc(yzKAd(k)) + '</span><small>' + (g ? 'ort. ' + g.toFixed(1) : 'kayıt yok') + '</small>'
                    + (e.kura === 'elle' ? '<button class="yz-link" onclick="yzKurSiraTasi(' + i + ',-1)"' + (i ? '' : ' disabled') + '>▲</button><button class="yz-link" onclick="yzKurSiraTasi(' + i + ',1)"' + (i < s.length - 1 ? '' : ' disabled') + '>▼</button>' : '') + '</div>';
            }).join('') + '</div>';
        }
        if (yzYaySlotlar(t.katilimci)) html += '<label class="yz-onay"><input type="checkbox"' + (e.yayAyri !== false ? ' checked' : '') + ' onchange="yzKurulumTaslak().eleme.yayAyri=this.checked;yzCiz()"> 🏹⚙️ Klasik ve makaralı ayrı eşleşsin (her yay kendi sıralamasıyla, kendi finali)' + yeniRozetGuvenli() + '</label>'
            + (e.yayAyri !== false ? '<label class="yz-onay"><input type="checkbox"' + (e.genelFinal ? ' checked' : '') + ' onchange="yzKurulumTaslak().eleme.genelFinal=this.checked"> 🏆 Genel final: klasik şampiyonu – makaralı şampiyonu (isteğe bağlı)</label>' : '');
        html += '<div class="yz-etiket" style="margin-top:12px">Set / seri süresi</div><div class="yz-cipler">' + [90, 120, 150].map(function (s) { return cip(s + ' sn', (e.setSure || 120) === s, 'yzKurEleme(\'setSure\',' + s + ')'); }).join('') + '</div><div class="yz-alt">WA standardı 3 ok için 120 sn · shoot-off 40 sn</div>';
    }
    if (yzElemeSistem(e) === 'set') html += yzHedefSeciciHTML(e, 'yzKurHedef', 'yzKurHedefSor');
    html += yzElenenSecHTML(yzElenenMod(e), function (k) { return 'yzKurEleme(\'elenen\',\'' + k + '\')'; }) + yzTekrarKutuHTML();
    html += '<label class="yz-onay"><input type="checkbox"' + (e.bronz !== false ? ' checked' : '') + ' onchange="yzKurulumTaslak().eleme.bronz=this.checked"> 🥉 Bronz madalya maçı (yarı finali kaybedenler — 4 ve üstü sporcuda)</label></div>';
    return html;
}
// ⚔️ Doğrudan eleme: sıralama turu yok — seçilen sporcular tohum sırasına göre doğrudan eleme tablosuna girer.
function yzDogrudanBaslat() {
    let t = yzKurulumTaslak(); if (t.katilimci.length < 2) return showToast('Eleme için en az 2 sporcu seç.', 'error');
    yzSecilenleriHattaAl(t.katilimci);
    let id = 'yp' + Date.now().toString(36), e = t.eleme, sira = yzTohumSirasi(t, true), giren = e.boyut && e.boyut < sira.length ? sira.slice(0, e.boyut) : sira;
    yzGuncelle(function (o) {
        yzTurTemizle(o);
        o.durum = { asama: 'eleme', id: id, ayar: { kategori: t.kategori || 'serbest', mesafe: t.mesafe, format: 'tam', kayit: !!t.kayit, lig: false, hedefBasi: 1, sure: 120, setSure: e.setSure || 120, yuz: t.yuz || '6', dogrudan: true, eleme: { sistem: yzElemeSistem(e), bronz: e.bronz !== false, kura: e.kura, boyut: e.boyut || 0, elenen: yzElenenMod(e) } }, katilimci: t.katilimci.slice(), hedefler: yzHedefAta(t.katilimci, 1), seri: 0, basla: Date.now(), programGrup: t.programGrup || null };
        o.eleme = { id: id, tohumlar: giren, bronz: e.bronz !== false && giren.length >= 4, sistem: yzElemeSistem(e), dogrudan: true, t: Date.now(), hedefler: Object.assign({}, e.hedefler || {}), turSor: !!e.turSor, soruldu: {}, elenen: yzElenenMod(e) };
        if (e.kura === 'kura') { o.eleme.kura = 'kura'; o.eleme.kuraT = Date.now(); }
        let sl = e.yayAyri !== false ? yzYaySlotlar(giren) : null; if (sl) { o.eleme.slotlar = sl; o.eleme.bronz = false; o.eleme.genelFinal = !!e.genelFinal; }
        yzTekrarOnle(o.eleme);
        o.sayac = null;
    });
    if (t.kayit) {
        t.katilimci.forEach(function (k) { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; if (sp && !sp.devamModu) { sp.devamModu = true; sp.lastModified = Date.now(); } });
        try { localStorage.setItem('okculuk_premium_data', JSON.stringify(turnuvaDB)); } catch (e2) {}
    }
    _yz.kurulum = null; _yz.aktifMac = null;
    yzCiz(); if (_yz.tv) yzTvCiz();
    showToast('⚔️ Eleme başladı — ' + giren.length + ' sporcu · ' + YZ_ELEME_SISTEM[yzElemeSistem(e)].kisa, 'success');
}
// ⚡ Geçen seferki gibi (2026-11-06): ayarlar turla birlikte saklanır (o.sonAyar, her cihazda); sporcular bugünkü seçimden gelir. Henüz yoksa son arşiv turundan.
function yzSonAyar() { let o = yzOku(); if (o.sonAyar) return o.sonAyar; let a = yzArsivOku(), s = a[a.length - 1]; return s && s.format && s.mesafe ? { mesafe: s.mesafe, format: s.format, yuz: s.yuz || '6' } : null; }
function yzHizliBaslaHTML(t) {
    let s = yzSonAyar(); if (!s) return ''; let f = yzFormatBul(s.format);
    return '<div class="yz-tk-serit" id="yz-hizli"><span><b>⚡ Geçen seferki gibi başlat</b><br><span class="yz-alt">' + esc(s.mesafe) + ' · ' + f.kisa + ' · ' + (s.sure || yzVarsayilanSure(s.format)) + ' sn' + (s.hedefBasi ? ' · hedefte ' + s.hedefBasi + ' kişi' : '') + ' · ' + t.katilimci.length + ' sporcu</span></span><button class="yz-btn ana buyuk" onclick="yzHizliBasla()"' + (t.katilimci.length ? '' : ' disabled') + '>▶ Aynısını başlat</button></div>';
}
function yzHizliBasla() { let s = yzSonAyar(), t = yzKurulumTaslak(); if (!s) return; Object.keys(s).forEach(function (a) { if (s[a] !== undefined) t[a] = s[a]; }); t.tur = 'siralama'; if (!t.sure) t.sure = yzVarsayilanSure(t.format); yzBaslat(); }
function yzKurulumHTML() {
    let t = yzKurulumTaslak(), roster = yzRoster(), f = yzFormatBul(t.format);
    let cip = function (ad, aktif, fn) { return '<button class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="' + fn + '">' + ad + '</button>'; };
    let hedefSay = Math.ceil(t.katilimci.length / t.hedefBasi), dogrudan = t.tur === 'eleme';
    let turKart = '<div class="yz-kart yz-tur-sec"><div class="yz-etiket">Yarışma türü</div><div class="yz-tur-sec-btnler">'
        + '<button class="yz-tur-sec-btn' + (dogrudan ? '' : ' aktif') + '" onclick="yzKurAyar(\'tur\',\'siralama\')"><b>🏹 Sıralama turu</b><small>Herkes aynı serileri atar, puan sıralaması · istersen sonra ilk 4/8/16 ile eleme</small></button>'
        + '<button class="yz-tur-sec-btn' + (dogrudan ? ' aktif' : '') + '" onclick="yzKurAyar(\'tur\',\'eleme\')"><b>⚔️ Doğrudan eleme</b><small>Sıralama yok — eşleştirmeli eleme tablosu (1/16 → final, bronz) · dünya standardı maçlar</small></button></div></div>';
    if (dogrudan) return '<div class="yz">'
        + '<div class="yz-sayfa-bas"><div><div class="yz-baslik">⚔️ Doğrudan Eleme</div><div class="yz-alt">Eşleştirmeli eleme tablosu: kazanan üst tura çıkar, kaybeden elenir. Maçlar tabletten girilir, TV\'de canlı tablo görünür.</div></div></div>'
        + turKart
        + '<div class="yz-kart"><div class="yz-etiket">Sporcular <b>' + t.katilimci.length + '</b> <span class="yz-etiket-btn yz-kur-tumu"><button class="yz-btn" onclick="yzKurTumu(true)">Tümü</button><button class="yz-btn" onclick="yzKurTumu(false)">Hiçbiri</button></span></div>'
        + (roster.length ? '<div class="yz-cipler yz-kur-sp">' + roster.map(function (k, i) { return cip(esc(k.ad), t.katilimci.indexOf(k.g + '|' + k.ad) !== -1, 'yzKurSporcu(' + i + ')'); }).join('')
            + t.katilimci.filter(function (k) { return !roster.some(function (r) { return r.g + '|' + r.ad === k; }); }).map(function (k) { return cip(esc(yzKAd(k)) + ' ✕', true, 'yzKurDisCikar(\'' + yzEnc(k) + '\')'); }).join('') + '</div>' : '<div class="yz-alt">Ders listesi boş — aşağıdan sporcu ara.</div>')
        + '<div style="margin-top:12px"><button class="yz-btn buyuk yz-kur-ekle" onclick="yzSporcuSecici(\'kurulum\')">👥 Sporcu ara, ekle, çıkar</button></div></div>'
        + '<div class="yz-kart yz-kur-izgara">'
        + '<div><div class="yz-etiket">Mesafe</div><div class="yz-cipler">' + ['18m', '20m', '30m', '50m', '60m', '70m'].map(function (m) { return cip(m, t.mesafe === m, 'yzKurAyar(\'mesafe\',\'' + m + '\')'); }).join('') + '</div></div>'
        + '<div><div class="yz-etiket">Hedef kağıdı</div><div class="yz-cipler">' + Object.keys(YZ_YUZ).map(function (y) { return cip(YZ_YUZ[y].ad, (t.yuz || '6') === y, 'yzKurAyar(\'yuz\',\'' + y + '\')'); }).join('') + '</div></div></div>'
        + yzElemeAyarKartHTML(t, true)
        + '<div class="yz-kart"><label class="yz-onay"><input type="checkbox"' + (t.kayit ? ' checked' : '') + ' onchange="yzKurAyar(\'kayit\', this.checked)"> Maç oklarını sporcuların gerçek skoruna / karnesine işle</label>'
        + '<button class="yz-btn ana buyuk" ' + (t.katilimci.length >= 2 ? '' : 'disabled') + ' onclick="yzDogrudanBaslat()">⚔️ Elemeyi başlat</button></div>'
        + yzArsivKartHTML()
        + '</div>';
    return '<div class="yz">'
        + '<div class="yz-sayfa-bas"><div><div class="yz-baslik">🏹 Sıralama Turu</div><div class="yz-alt">Gerçek yarışma provası. Her seri süreli; skorlar hedefe gidilince tabletten girilir, TV ekranında canlı sıralama görünür.</div></div></div>'
        + yzHizliBaslaHTML(t)
        + turKart
        + yzKategoriKartHTML(t, roster)
        + (typeof kmKarmaMi === 'function' && kmKarmaMi() ? '<div class="yz-bilgi" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap"><span>🔀 Karma ders: yalnız <b>Yarışma</b> hattındakiler burada; diğerleri Oyunlar\'da ilerliyor.</span><button class="yz-btn" onclick="kmHatPanelAc()">Hatları düzenle</button></div>' : '<div class="yz-ipucu">Aynı derste küçükler oyun oynasın mı? <button class="yz-link" onclick="kmHatPanelAc()">🔀 Ders hatları →</button></div>')
        + '<div class="yz-kart"><div class="yz-etiket">Sporcular <b>' + t.katilimci.length + '</b> <span class="yz-etiket-btn yz-kur-tumu"><button class="yz-btn" onclick="yzKurTumu(true)">Tümü</button><button class="yz-btn" onclick="yzKurTumu(false)">Hiçbiri</button></span></div>'
        + (roster.length ? '<div class="yz-cipler yz-kur-sp">' + roster.map(function (k, i) { return cip(esc(k.ad), t.katilimci.indexOf(k.g + '|' + k.ad) !== -1, 'yzKurSporcu(' + i + ')'); }).join('')
            + t.katilimci.filter(function (k) { return !roster.some(function (r) { return r.g + '|' + r.ad === k; }); }).map(function (k) { return cip(esc(yzKAd(k)) + ' ✕', true, 'yzKurDisCikar(\'' + yzEnc(k) + '\')'); }).join('') + '</div>' : '<div class="yz-alt">Ders listesi boş — aşağıdan sporcu ara.</div>')
        + '<div style="margin-top:12px"><button class="yz-btn buyuk yz-kur-ekle" onclick="yzSporcuSecici(\'kurulum\')">👥 Sporcu ara, ekle, çıkar</button></div>'
        + '</div>'
        + '<div class="yz-kart yz-kur-izgara">'
        + '<div><div class="yz-etiket">Mesafe</div><div class="yz-cipler">' + ['18m', '20m', '30m', '50m', '60m', '70m'].map(function (m) { return cip(m, t.mesafe === m, 'yzKurAyar(\'mesafe\',\'' + m + '\')'); }).join('') + '</div></div>'
        + '<div><div class="yz-etiket">Seri (set) sayısı</div><div class="yz-cipler">' + YZ_SERI_SECENEK.map(function (n) { return cip(n + ' set', f.seri === n, 'yzKurSeriOk(\'seri\',' + n + ')'); }).join('') + '</div>'
        + '<div class="yz-etiket" style="margin-top:10px">Seri başına ok</div><div class="yz-cipler">' + YZ_OK_SECENEK.map(function (n) { return cip(n + ' ok', f.ok === n, 'yzKurSeriOk(\'ok\',' + n + ')'); }).join('') + '</div>'
        + '<div class="yz-alt">Toplam <b>' + f.seri * f.ok + ' ok</b>' + (t.format === 'tam' ? ' · WA 72 ok sıralama formatı' : t.format === 'salon' ? ' · salon formatı' : '') + (f.yari ? ' · ' + f.yari + '. setten sonra mola' : '') + '</div></div>'
        + '<div><div class="yz-etiket">Hedef kağıdı</div><div class="yz-cipler">' + Object.keys(YZ_YUZ).map(function (y) { return cip(YZ_YUZ[y].ad, (t.yuz || '6') === y, 'yzKurAyar(\'yuz\',\'' + y + '\')'); }).join('') + '</div><div class="yz-alt">Hedefe dokunarak girişte puan ve grup analizi buna göre hesaplanır.</div></div>'
        + '<div><div class="yz-etiket">Hedef başına sporcu</div><div class="yz-cipler">' + [1, 2, 3, 4].map(function (n) { return cip(String(n), t.hedefBasi === n, 'yzKurAyar(\'hedefBasi\',' + n + ')'); }).join('') + '</div><div class="yz-alt">' + (t.katilimci.length ? hedefSay + ' hedef kullanılacak (1A, 1B, … sırayla atanır)' : '') + '</div></div>'
        + '</div>'
        + yzElemeAyarKartHTML(t, false)
        + '<div class="yz-kart"><div class="yz-etiket">⏱ Seri süresi <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· + 10 sn hatta geçiş</span></div>' + yzSureSeciciHTML(t.sure || yzVarsayilanSure(t.format), 'kurulum') + '<div class="yz-ozet-satir"><span>⏱ <b>' + yzSureEtiket(t.sure || yzVarsayilanSure(t.format)) + '</b> / seri</span><span>🎯 ' + f.seri + ' seri × ' + f.ok + ' ok</span>' + (f.yari ? '<span>☕ ' + f.yari + '. seriden sonra ara</span>' : '') + '</div>'
        + '<label class="yz-onay"><input type="checkbox"' + (t.lig ? ' checked' : '') + ' onchange="yzKurulumTaslak().lig=this.checked"> 🏆 Kulüp ligine sayılsın <span class="yz-alt" style="font-weight:600">· lig gününde zaten otomatik sayılır</span></label>'
        + '<label class="yz-onay"><input type="checkbox"' + (t.kayit ? ' checked' : '') + ' onchange="yzKurAyar(\'kayit\', this.checked)"> Okları sporcuların gerçek skoruna / karnesine işle</label>'
        + '<button class="yz-btn ana buyuk" ' + (t.katilimci.length ? '' : 'disabled') + ' onclick="yzBaslat()">🏁 Turu başlat</button></div>'
        + yzArsivKartHTML()
        + '</div>';
}
function yzKurSporcu(i) { let t = yzKurulumTaslak(), r = yzRoster()[i]; if (!r) return; let k = r.g + '|' + r.ad, j = t.katilimci.indexOf(k); if (j === -1) t.katilimci.push(k); else t.katilimci.splice(j, 1); yzCiz(); }
function yzKurKisi(kEnc) { let t = yzKurulumTaslak(), k = decodeURIComponent(kEnc), j = t.katilimci.indexOf(k); if (j === -1) t.katilimci.push(k); else t.katilimci.splice(j, 1); yzCiz(); }
function yzKurKume(tur) {
    let t = yzKurulumTaslak(), hepsi = yzSinif().map(function (r) { return r.g + '|' + r.ad; });
    if (tur === 'hepsi') t.katilimci = hepsi; else if (tur === 'taraf') t.katilimci = yzRoster().map(function (r) { return r.g + '|' + r.ad; }); else if (tur === 'hic') t.katilimci = [];
    else { let l = hepsi.filter(function (k) { return k.indexOf(tur + '|') === 0; }), var_ = l.every(function (k) { return t.katilimci.indexOf(k) !== -1; }); t.katilimci = t.katilimci.filter(function (k) { return l.indexOf(k) === -1; }).concat(var_ ? [] : l); }
    yzCiz();
}
// Karma derste seçilenler Yarışma tarafına geçer (ya yarışma ya oyun). Hat HAFIZASINA yazılmaz: sonraki derslerin seçimini değiştirmesin.
function yzSecilenleriHattaAl(l) { try { if (typeof kmKarmaMi !== 'function' || !kmKarmaMi()) return; let h = kmHatlar(), fark = false; l.forEach(function (k) { if (h[k] !== 'yarisma') { h[k] = 'yarisma'; fark = true; } }); if (fark) kmHatKaydet(h); } catch (e) {} }
function yzKurDisCikar(kEnc) { let t = yzKurulumTaslak(), k = decodeURIComponent(kEnc), j = t.katilimci.indexOf(k); if (j !== -1) t.katilimci.splice(j, 1); yzCiz(); }
function yzKurTumu(hepsi) { let t = yzKurulumTaslak(); t.katilimci = hepsi ? yzRoster().map(function (k) { return k.g + '|' + k.ad; }) : []; yzCiz(); }
function yzKurAyar(a, v) { yzKurulumTaslak()[a] = v; if (a !== 'kayit') yzCiz(); }
function yzHedefAta(katilimci, hb) { let h = {}; katilimci.forEach(function (k, i) { h[k] = (Math.floor(i / hb) + 1) + 'ABCD'.charAt(i % hb); }); return h; }
function yzBaslat() {
    let t = yzKurulumTaslak(); if (!t.katilimci.length) return showToast('Sporcu seç.', 'error');
    yzSecilenleriHattaAl(t.katilimci);
    let id = 'yp' + Date.now().toString(36);
    yzGuncelle(function (o) {
        yzTurTemizle(o); // önceki turların skorları
        o.durum = { asama: 'tur', id: id, ayar: { kategori: t.kategori || 'serbest', mesafe: t.mesafe, format: t.format, kayit: !!t.kayit, lig: !!t.lig, hedefBasi: t.hedefBasi, sure: t.sure || yzVarsayilanSure(t.format), yuz: t.yuz || '6', siraModu: YZ_SIRA_MODLARI[t.siraModu] ? t.siraModu : 'normal', eglence: YZ_EGLENCE[t.eglence] ? t.eglence : 'biraz', minik: !!t.minik, eleme: { sistem: yzElemeSistem(t.eleme), elenen: yzElenenMod(t.eleme), bronz: !t.eleme || t.eleme.bronz !== false, hedefler: Object.assign({}, (t.eleme && t.eleme.hedefler) || {}), turSor: !!(t.eleme && t.eleme.turSor), boyut: (t.eleme && t.eleme.boyut) || 0 } }, katilimci: t.katilimci.slice(), hedefler: yzHedefAta(t.katilimci, t.hedefBasi), seri: 0, basla: Date.now(), programGrup: t.programGrup || null };
        o.sayac = null;
        o.sonAyar = { kategori: t.kategori || 'serbest', mesafe: t.mesafe, format: t.format, kayit: !!t.kayit, lig: !!t.lig, hedefBasi: t.hedefBasi, sure: t.sure || yzVarsayilanSure(t.format), yuz: t.yuz || '6', eleme: t.eleme ? JSON.parse(JSON.stringify(t.eleme)) : undefined };
    });
    // 12+ seri tek turda — günlük seri limiti koçu her seride "uzatayım mı?" diye durdurmasın.
    if (t.kayit) {
        t.katilimci.forEach(function (k) { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; if (sp && !sp.devamModu) { sp.devamModu = true; sp.lastModified = Date.now(); } });
        try { localStorage.setItem('okculuk_premium_data', JSON.stringify(turnuvaDB)); } catch (e) {}
    }
    _yz.kurulum = null;
    yzCiz();
    try { let ust = document.getElementById('km-icerik'); if (ust) ust.scrollIntoView({ block: 'start' }); } catch (e) {}
    showToast('🏁 Tur başladı — ▶ Süreyi başlat ile ilk seriyi aç', 'success');
}
// ---- tur ekranı (hakem masası)
function yzTurHTML(o) {
    let d = o.durum, f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1);
    let bek = yzBekleyenler(o, seri), girilen = d.katilimci.length - bek.length, sira = yzSiraIsaretle(d, yzSiralama(o));
    let siraMap = {}; sira.forEach(function (r) { siraMap[r.k] = r; });
    let sonSeri = seri >= f.seri - 1, tamam = bek.length === 0;
    let yariArasi = f.yari && seri === f.yari && d.katilimci.every(function (k) { return !yzSkor(o, k)[seri]; });
    // hedef grupları
    let gruplar = {}; yzHedefSirasi(o).forEach(function (k) { let h = String((d.hedefler || {})[k] || '?'), no = h.replace(/[A-D]$/, ''); (gruplar[no] = gruplar[no] || []).push(k); });
    let hedefHTML = Object.keys(gruplar).sort(function (a, b) { return (+a) - (+b); }).map(function (no) {
        return '<div class="yz-hedef"><div class="yz-hedef-no">HEDEF ' + esc(no) + '</div><div class="yz-hedef-sp">' + gruplar[no].map(function (k) {
            let e = yzSkor(o, k)[seri], r = siraMap[k], olc = yzOlcumOzet(o, k, seri);
            return '<button class="yz-sp' + (e ? ' tamam' : '') + '" onclick="yzGirisAc(\'' + yzEnc(k) + '\',' + seri + ')">'
                + yzHedefRozet(k, (d.hedefler || {})[k] || '') + '<span class="yz-sp-ad">' + esc(yzKisaAd(yzKAd(k))) + '</span>'
                + '<span class="yz-sp-seri">' + (e ? yzTop(e) : 'GİR') + '</span>'
                + '<span class="yz-sp-top">Σ ' + r.toplam + (yzSiraGizli(d, r) ? ' · ✦' : ' · ' + r.sira + '.') + (r.hedefPuan ? ' · 🎯 ' + (r.hedefPuan - r.toplam > 0 ? (r.hedefPuan - r.toplam) + ' kaldı' : '✓') : '') + (olc ? ' · ⏱ ' + yzSnYaz(olc.ort) + ' sn' : '') + '</span></button>';
        }).join('') + '</div></div>';
    }).join('');
    let ilerlemeBtn = tamam
        ? (sonSeri ? '<button class="yz-btn ana buyuk" onclick="yzBitir()">🏁 Turu bitir — sonuçlar</button>' + (d.katilimci.length >= 2 ? '<button class="yz-btn buyuk" onclick="yzBitirEleme()">⚔️ Elemeye geç' + yeniRozetGuvenli() + '</button>' : '') + '<button class="yz-btn buyuk yz-son-uzat" onclick="yzSeriUzat(1, true)">➕ 1 seri daha</button>' : '<button class="yz-btn ana buyuk" onclick="yzSonrakiSeri()">▶ ' + (seri + 2) + '. seriye geç</button>')
        : '<button class="yz-btn" onclick="yzSonrakiSeri()">' + (sonSeri ? 'Turu yine de bitir' : 'Beklemeden ' + (seri + 2) + '. seriye geç') + '</button>';
    // A · KOMUTA PANELİ (2026-10-27, kullanıcı: "yarışmadaki ana bölüm beyaz ve anlamsız duruyor, sekmeler…" → 3 taslaktan A,
    // renk "2 · Kömür + şeftali"; taslak https://claude.ai/artifact/JftztjtNFZWj4ngAW6ZrP3). Solda sabit panel: seri + ilerleme, sayaç,
    // tek ana ilerleme düğmesi, araçlar ikonlu ızgarada (.yz-tur-btn — eski seçiciler çalışsın). Sağda hedefler, grafik, tablo.
    let arac = function (ikon, ad, fn, baslik, cls) { return '<button class="yz-btn yz-arac' + (cls ? ' ' + cls : '') + '" onclick="' + fn + '"' + (baslik ? ' title="' + baslik + '"' : '') + '><i aria-hidden="true">' + ikon + '</i> <span>' + ad + '</span></button>'; };
    let oran = Math.round(girilen / Math.max(1, d.katilimci.length) * 100);
    let sol = '<aside class="yz-a-sol">'
        + '<div class="yz-a-kart yz-tur-bilgi"><div class="yz-ust-etiket">' + yzKatEtiket(d) + 'SIRALAMA TURU · ' + esc(d.ayar.mesafe) + ' · ' + f.kisa + '</div><div class="yz-seri-no">SERİ <b>' + (seri + 1) + '</b><span>/' + f.seri + '</span></div>'
        + (f.yari ? '<div class="yz-yari">' + (seri < f.yari ? '1. yarı' : '2. yarı') + '</div>' : '')
        + '<div class="yz-bar"><i style="width:' + oran + '%"></i></div><div class="yz-a-alt"><b>' + girilen + '/' + d.katilimci.length + '</b> sporcu bu seriyi girdi</div>'
        // 2026-11-06 (kullanıcı: "sporcu ekle çıkarı daha büyük yap, yeni seri ekleyi düzelt"): ikisi de panelin en üstünde; seri ekle önce ⋯ Diğer'in içindeydi.
        + '<div class="yz-a-buyuk' + (f.ekSeri ? ' uc' : '') + '"><button class="yz-btn yz-buyuk-is" onclick="yzSporcuSecici(\'tur\')"><i aria-hidden="true">👥</i> <span>Sporcular (' + d.katilimci.length + ')</span> <small>Ekle / çıkar</small></button>'
        + '<button class="yz-btn yz-buyuk-is" id="yz-seri-ekle" onclick="yzSeriUzat(1)"><i aria-hidden="true">➕</i> <span>Seri ekle</span> <small>Şu an ' + f.seri + ' seri</small></button>'
        + (f.ekSeri ? '<button class="yz-btn yz-buyuk-is yz-seri-sil" onclick="yzSeriUzat(-1)" aria-label="Eklenen son boş seriyi kaldır" title="Eklenen son boş seriyi kaldır"><i aria-hidden="true">➖</i></button>' : '') + '</div></div>'
        + '<div class="yz-a-kart yz-sayac-kap">' + yzSayacHTML(o, 'yz-sayac') + '<div class="yz-sayac-btn">' + (o.sayac ? '<button class="yz-btn" onclick="yzSayacDurdur()">⏹ Sıfırla</button>' : '<button class="yz-btn yesil" onclick="yzSayacBaslat()">▶ Süreyi başlat</button>') + '<button class="yz-btn" onclick="yzSureMenu()" title="Seri süresini değiştir">⏱ ' + yzSure(d) + ' sn</button>' + yzDevBtnHTML() + '<button class="yz-btn yz-mola-btn" onclick="yzMolaMenu()" title="Mola sayacı: TV\'de büyük geri sayım, altında hedefler döner">' + yzMolaBtnYazi(o) + '</button></div></div>'
        + '<div class="yz-a-ilerle">' + ilerlemeBtn + (seri > 0 ? '<button class="yz-btn" onclick="yzOncekiSeri()" title="Önceki seriye dön (skorlar silinmez)">◀ ' + seri + '. seri</button>' : '') + '</div>'
        + '<div class="yz-tur-btn yz-a-araclar">'
        + arac('📺', 'TV ekranı', 'yzTvAc()', 'Salon TV\'sinde canlı sıralama', 'tv')
        + arac('📱', 'Atış Ölçer', 'hareketAc({km:true})', 'Telefon kolda: nişan süresi bu seriye yazılır, skor telefondan da girilir')
        + arac('🎥', 'Ayna / Video', 'yzVideoAc()', '5 sn gecikmeli ayna, canlı kamera ya da video — sporcu kendini görsün')
        + arac('🎦', 'Çok açı' + (typeof yeniRozet === 'function' ? yeniRozet() : ''), 'yzCokAciAc()', '4 telefon, 4 açı: canlı, gecikmeli, birlikte tekrar; köşeye alınca skor girişi sürer')
        + arac('📊', 'Analiz', 'yzAnalizAc()', 'Antrenör tablosu, ısı haritası, gelişim grafiği')
        + arac('🎯', 'Hedefler', 'yzHedeflerAc()', 'Kişisel hedef puanları')
        + (typeof kmKarmaMi === 'function' && kmKarmaMi() ? arac('🎮', 'Oyunlar', 'kmKarmaOyunaGec()', 'Oyun hattına geç') : '')
        + arac('⋯', 'Diğer', 'yzMenu()', 'Şov, skor kâğıtları, canlı izle, tema, PDF, bitir, iptal')
        + '</div></aside>';
    if (d.ayar.minik) yzMinikCss();
    return '<div class="yz yz-a">' + (d.ayar.minik ? yzMinikRehberHTML('tur', d) : '') + '<div class="yz-a-grid">' + sol + '<div class="yz-a-sag">'
        + (yariArasi ? '<div class="yz-bilgi">☕ 1. yarı bitti — kısa mola. Hazır olunca süreyi başlat.</div>' : '')
        + yzYenilerHTML(o, false)
        + (Object.keys(o[yzHpKey(d.id)] || {}).length ? '' : '<div class="yz-ipucu">🎯 Sporculara kişisel hedef puan ver → TV\'de <b>tempo</b> (bu gidişle bitiş) hedefe göre yeşil/kırmızı görünür. <button class="yz-link" onclick="yzHedeflerAc()">Hedefleri gir →</button></div>')
        + '<div class="yz-hedefler">' + hedefHTML + '</div>'
        + yzYarisGrafikKartHTML(o, sira, false)
        + '<div class="yz-kart yz-tablo-kart"><div class="yz-etiket">Canlı sıralama <span class="yz-alt yz-tablo-ipucu">· hücreye dokun → o seriyi düzelt</span>' + yzGorunumKontrolHTML(o) + '</div><div class="yz-tablo-kap">' + yzGorunumHTML(o, sira, { kompakt: true, duzenle: true }) + '</div></div>'
        + yzOyunHattiKartHTML()
        + '</div></div></div>';
}
// Tablo — tur ekranı, TV ve sonuç ekranı ortak.
function yzTabloHTML(o, sira, sec) {
    sec = sec || {};
    let d = o.durum, f = yzFormat(d), aktif = d.asama === 'bitti' ? -1 : Math.min(d.seri, f.seri - 1);
    let onceki = {}; if (sec.onceki) onceki = sec.onceki; else if (sec.hareket && aktif > 0) yzSiralama(o, aktif).forEach(function (r) { onceki[r.k] = r.sira; });
    let enIyi = sec.gelisim ? Math.max.apply(null, sira.slice(3).map(function (r) { return r.gelisim == null ? -1e9 : r.gelisim; }).concat([-1e9])) : null;
    let B = !!sec.tvB, hp = sira.some(function (r) { return r.hedefPuan; });
    let bas = '<th class="sira">#</th>' + (sec.hareket ? '<th class="hr"></th>' : '') + (B ? '' : '<th class="hdf">HEDEF</th>') + '<th class="ad">SPORCU</th>';
    for (let i = 0; i < f.seri; i++) { bas += '<th class="s' + (i === aktif ? ' aktif' : '') + '">' + (i + 1) + '</th>'; if (f.yari && i === f.yari - 1) bas += '<th class="yari">1.Y</th>'; }
    if (f.yari) bas += '<th class="yari">2.Y</th>';
    bas += '<th class="top">TOPLAM</th>' + (sec.gelisim ? '<th class="gel">GELİŞİM</th>' : '') + (B ? '<th class="fark" title="Lidere fark">FARK</th><th class="ort" title="Ok başı ortalama">ORT</th>' : '') + (B && !hp ? '' : '<th class="tmp">' + (aktif >= 0 ? (sira.some(function (r) { return r.hedefPuan; }) ? '🎯 HEDEF PUAN' : 'TEMPO') : 'HEDEF') + '</th>') + '<th class="on">10+X</th><th class="x">X</th>';
    let govde = sira.map(function (r, idx) {
        let hr = '', ayrac = sec.gelisim && idx === 3 ? '<tr class="yz-ayrac"><td colspan="40">📈 EN ÇOK GELİŞENLER · kendi ortalamasına göre (ilk 3 gerçek puana göre)</td></tr>' : '';
        if (sec.hareket) { let p = yzSiraGizli(d, r) ? null : onceki[r.k]; hr = '<td class="hr">' + (p && p > r.sira ? '<span class="yuk">▲' + (p - r.sira) + '</span>' : p && p < r.sira ? '<span class="dus">▼' + (r.sira - p) + '</span>' : '') + '</td>'; }
        let tr = ayrac + '<tr class="' + (r.sira <= 3 && r.toplam > 0 && !yzSiraGizli(d, r) ? 'p' + r.sira : '') + (sec.yeni && sec.yeni[r.k] ? ' yeni' : '') + (sec.tvGiris ? ' tv-tik' : '') + '" data-k="' + esc(r.k) + '"' + (sec.tvGiris ? ' onclick="yzTvSatir(\'' + yzEnc(r.k) + '\')"' : '') + '><td class="sira">' + yzSiraNo(d, r) + '</td>' + hr + '' + (B ? '' : '<td class="hdf">' + esc(r.hedef) + '</td>') + '<td class="ad">' + yzFotoYuz(r.k) + esc(sec.kompakt ? yzKisaAd(r.ad) : r.ad) + (B && r.hedef ? '<small class="yzb-hdf">hedef ' + esc(r.hedef) + '</small>' : '') + (sec.duzenle ? ' <button class="yz-an-btn" onclick="event.stopPropagation(); yzAnalizAc(\'' + encodeURIComponent(r.k) + '\')" title="' + esc(r.ad) + ' — analiz" aria-label="' + esc(r.ad) + ' analizi">📊</button>' : '') + (d.okK && d.okK[r.k] ? ' <span class="yz-okk" title="Bu sporcu seri başına ' + d.okK[r.k] + ' ok atıyor">' + d.okK[r.k] + ' ok</span>' : '') + '</td>';
        for (let i = 0; i < f.seri; i++) {
            let v = r.seriT[i], cls = 's' + (i === aktif ? ' aktif' : '') + (v == null ? ' bos' : ''), ic = v == null ? '·' : '<span class="yz-sv ' + yzSeriBant(v, f.ok) + '">' + v + '</span>';
            tr += sec.duzenle && (v != null || i <= aktif) ? '<td class="' + cls + ' tik" onclick="event.stopPropagation(); yzGirisAc(\'' + yzEnc(r.k) + '\',' + i + ')">' + ic + '</td>' : '<td class="' + cls + '">' + ic + '</td>';
            if (f.yari && i === f.yari - 1) tr += '<td class="yari">' + (r.y1 || '·') + '</td>';
        }
        if (f.yari) tr += '<td class="yari">' + (r.y2 || '·') + '</td>';
        let liderTop = sira.length ? Math.max.apply(null, sira.map(function (x) { return x.toplam; })) : 0;
        return tr + '<td class="top">' + r.toplam + (sec.tvGiris || d.asama === 'bitti' ? '<i class="yz-lider-cub"><b style="width:' + (liderTop ? (r.toplam / liderTop * 100).toFixed(1) : 0) + '%"></b></i>' : '') + '</td>' + (sec.gelisim ? yzGelisimHucre(r, idx >= 3 && r.gelisim != null && r.gelisim === enIyi && enIyi > 0) : '') + (B ? '<td class="fark">' + (r.toplam > 0 && liderTop > r.toplam ? '−' + (liderTop - r.toplam) : r.toplam > 0 && liderTop === r.toplam ? '<span class="lid">lider</span>' : '–') + '</td>' : '') + (B ? '<td class="ort">' + (function () { let n = r.seriT.filter(function (v) { return v != null; }).length * (f.ok || 6); return n ? (r.toplam / n).toFixed(1).replace('.', ',') : '–'; })() + '</td>' : '') + (B && !hp ? '' : yzTempoHucre(r, aktif < 0)) + '<td class="on">' + r.on + '</td><td class="x">' + r.x + '</td></tr>';
    }).join('');
    return '<table class="yz-tablo' + (sec.kompakt ? ' kompakt' : '') + '"><thead><tr>' + bas + '</tr></thead><tbody>' + govde + '</tbody></table>';
}
function yzSonrakiSeri(zorla) {
    let o = yzOku(), d = o.durum; if (!d) return;
    let f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), bek = yzBekleyenler(o, seri);
    let git = function () {
        if (seri >= f.seri - 1) return yzBitir(true);
        yzGuncelle(function (x) { if (x.durum && x.durum.id === d.id && x.durum.seri === d.seri) { x.durum.seri = seri + 1; x.sayac = null; } });
        if (bek.length && zorla === true) showToast(bek.length + ' sporcu ' + (seri + 1) + '. seride boş kaldı — tablodaki hücreye dokunup sonradan girebilirsin.', 'warning');
        yzCiz();
    };
    if (bek.length && zorla === true && seri < f.seri - 1) return git();
    if (bek.length) return onayIste(bek.length + ' sporcu bu seriyi henüz girmedi (' + bek.slice(0, 4).map(function (k) { return esc(yzKisaAd(yzKAd(k))); }).join(', ') + (bek.length > 4 ? '…' : '') + ').<br><small>Sonradan tablodaki hücreye dokunarak girebilirsin.</small>', git, seri >= f.seri - 1 ? 'Yine de bitir' : 'Sonraki seriye geç');
    git();
}
function yzBitir(zorla) {
    let o = yzOku(); if (!o.durum) return;
    let bitir = function () { let son = yzGuncelle(function (x) { if (x.durum) { x.durum.asama = 'bitti'; x.durum.bitis = Date.now(); } x.sayac = null; }); yzArsivKaydet(son); yzCiz(); if (_yz.tv) yzTvCiz(); };
    if (zorla === true) return bitir();
    onayIste('Tur bitirilsin mi? Sonuçlar ekranı açılır (TV\'de de).', bitir, 'Turu bitir');
}
// ⋯ TUR AYARLARI (v483, 2026-11-29; kullanıcı ekran görüntüsüyle: "menü kısmını daha güzel yapmalısın, çok çirkin ve anlaşılmıyor").
// Eskisi: dar pencerede 20 emojili düğme alt alta. Şimdi: geniş panel, 4 başlıklı grup, her kart çizgi ikon + ad + "ne işe yarar" alt yazısı,
// seri uzatma tek satırda, bitir/iptal en altta ayrı. Telefonda alttan açılan tek sütun. Her kart önce menüyü kapatır, sonra işi açar
// (alt pencereler menünün altında kalmasın). Koç özeti + Yolculuk (dagsk-yarisma-arti.js) varsa "Analiz" grubunda.
const YZ_MN_IK = {
    kisi: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.3M18.5 14.8c1.4.8 2.3 2.6 2.5 5.2"/>',
    sira: '<path d="M4 7h11M4 12h8M4 17h5"/><path d="M18 5v14M15 16l3 3 3-3"/>',
    hedef: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    pusula: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    harita: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
    pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6M9 9h2"/>',
    yazici: '<path d="M7 8V3h10v5"/><rect x="3" y="8" width="18" height="9" rx="2"/><path d="M7 14h10v7H7z"/>',
    video: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M10 8.5l5 2.5-5 2.5z"/><path d="M7 21h10"/>',
    mikrofon: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/>',
    canli: '<circle cx="12" cy="12" r="2.5"/><path d="M7.8 7.8a6 6 0 0 0 0 8.4M16.2 7.8a6 6 0 0 1 0 8.4M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
    kamera: '<rect x="3" y="5" width="8" height="6" rx="1"/><rect x="13" y="5" width="8" height="6" rx="1"/><rect x="3" y="13" width="8" height="6" rx="1"/><rect x="13" y="13" width="8" height="6" rx="1"/>',
    tema: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18c1.2 0 1.6-.9 1.2-1.8-.5-1.1.2-2.2 1.4-2.2H17a4 4 0 0 0 4-4c0-5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    ses: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/>',
    sessiz: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l5 6M22 9l-5 6"/>',
    bayrak: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    cop: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',
    kapat: '<path d="M6 6l12 12M18 6L6 18"/>',
    sag: '<path d="M9 6l6 6-6 6"/>',
    madalya: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 5 2-5h4l-2.5 7.5"/>'
};
function yzMnIk(ad, b) { return '<svg viewBox="0 0 24 24" width="' + (b || 22) + '" height="' + (b || 22) + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + YZ_MN_IK[ad] + '</svg>'; }
function yzMnKapat() { let k = document.getElementById('yz-mn'); if (k) k.remove(); document.removeEventListener('keydown', yzMnTus); }
function yzMnTus(e) { if (e.key === 'Escape') yzMnKapat(); }
function yzMnYap(fn) { yzMnKapat(); let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; setTimeout(function () { try { (new Function(fn))(); } catch (e) { console.error(e); } }, 0); }
function yzMenu() {
    let o = yzOku(), d = o.durum; if (!d) return;
    yzMnCss(); yzMnKapat();
    let f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), ek = f.ekSeri || 0, tur = d.asama === 'tur', yeni = function () { return yeniRozetGuvenli(); };
    let kart = function (renk, ik, ad, alt, fn, ekCls) { return '<button type="button" class="yz-mn-k' + (ekCls ? ' ' + ekCls : '') + '" style="--r:' + renk + '" onclick="yzMnYap(\'' + fn.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + '\')"><span class="yz-mn-i">' + yzMnIk(ik) + '</span><span class="yz-mn-y"><b>' + ad + '</b><small>' + alt + '</small></span><span class="yz-mn-ok">' + yzMnIk('sag', 18) + '</span></button>'; };
    let grup = function (bas, ic) { return '<section class="yz-mn-g"><h4>' + bas + '</h4><div class="yz-mn-izgara">' + ic + '</div></section>'; };
    let MAV = '#38bdf8', YES = '#34d399', TUR = '#fb923c', MOR = '#a78bfa';
    let html = '<div class="yz-mn-panel" role="dialog" aria-modal="true" aria-label="Tur ayarları">'
        + '<header class="yz-mn-bas"><div><b>Tur ayarları</b><small>' + (tur ? 'Sıralama turu · ' + (seri + 1) + '. seri / ' + f.seri : d.asama === 'bitti' ? 'Tur bitti' : 'Eleme') + ' · ' + d.katilimci.length + ' sporcu</small></div><button type="button" class="yz-mn-x" onclick="yzMnKapat()" aria-label="Kapat">' + yzMnIk('kapat', 22) + '</button></header>'
        + '<div class="yz-mn-govde">'
        + grup('Sporcular ve sıralama',
            kart(MAV, 'kisi', 'Sporcular', d.katilimci.length + ' sporcu · ekle, çıkar, yerine başkasını koy', "yzSporcuSecici('tur')")
            + kart(MAV, 'sira', 'Sıralama görünümü' + yeni(), YZ_SIRA_MODLARI[yzSiraModu(d)].replace(/^\S+\s/, '') + ' · ekranda nasıl dizilsin', 'yzSiraModuMenu()')
            + kart(MAV, 'hedef', 'Kişisel hedef puanları', 'Her çocuğun bu turdaki hedefi', 'yzHedeflerAc()'))
        + (tur ? '<section class="yz-mn-g"><h4>Seriler</h4><div class="yz-mn-seri"><div class="yz-mn-seri-y"><b>' + f.seri + ' seri</b><small>' + (ek ? 'asıl ' + (f.seri - ek) + ' + ' + ek + ' uzatma' : 'Seri eklemek turu uzatır, skorlar silinmez') + '</small></div>'
            + '<button type="button" class="yz-mn-cip" onclick="yzMnYap(\'yzSeriUzat(1)\')">+ 1 seri</button><button type="button" class="yz-mn-cip" onclick="yzMnYap(\'yzSeriUzat(2)\')">+ 2 seri</button>'
            + (ek ? '<button type="button" class="yz-mn-cip" onclick="yzMnYap(\'yzSeriUzat(-1)\')">− Son boş seri</button>' : '') + '</div></section>' : '')
        + grup('Analiz ve paylaşım',
            (typeof yaKocOzetAc === 'function' ? kart(YES, 'pusula', 'Koç özeti' + (typeof yaYeni === 'function' ? yaYeni() : ''), 'Kim ilerledi, oklar nereye kaçıyor', 'yaKocOzetAc()') : '')
            + (typeof yaYolculukAc === 'function' ? kart(YES, 'harita', 'Yolculuk kartı' + (typeof yaYeni === 'function' ? yaYeni() : ''), 'Her çocuğun turu, veliye gönder', 'yaYolculukAc()') : '')
            + kart(YES, 'pdf', 'Sonuç PDF', 'Şu anki sıralama, indir ya da yazdır', 'yzPdf()')
            + kart(YES, 'yazici', 'Skor kâğıtları', 'Hedef başına boş kâğıt, yazdır', "yzEk('yzSkorKagitlariPdf')"))
        + grup('Ekran, kamera, eğlence',
            kart(MOR, 'madalya', '🏅 Onur Köşesi' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-15') : ''), 'Molada TV: madalya alanlar, skor kartları döner', 'yzOnurKosesi()')
            + kart(MOR, 'video', 'Video Ders' + yeni(), 'Yavaş çekim, yakın plan · molada döner', 'yzVideoDers(false)')
            + kart(MOR, 'mikrofon', 'Yetenek Şovu', 'Çocuklar için sahne ekranı', 'yzSovEkran()')
            + kart(MOR, 'canli', 'Canlı izle', 'Salon kamerası ekranda', 'yzCanliIzle()')
            + kart(MOR, 'kamera', 'Çok açılı kamera', '4 telefon, 4 açı, kayıt', 'yzCokAciAc()')
            + kart(MOR, 'tema', 'Tema', 'Renkler ve TV görünümü', 'yzAnaTemaAc()')
            + kart(MOR, 'kamera', '📷 Fotoğraf boyutu' + yeni(), 'Şu an: ' + YZ_FOTO_BOYUT[yzFotoBoyut()].ad + ' · dokun → değiştir', 'yzFotoBoyutMenu()')
            + kart(MOR, _yz.ses ? 'ses' : 'sessiz', 'Düdük sesleri: ' + (_yz.ses ? 'açık' : 'kapalı'), 'Bu cihazda · dokun, değiştir', 'yzSesDegis()'))
        + '</div>'
        + '<footer class="yz-mn-son">'
        + (d.asama !== 'bitti' ? '<button type="button" class="yz-mn-bitir" onclick="yzMnYap(\'yzBitir()\')">' + yzMnIk('bayrak', 20) + '<span><b>Turu şimdi bitir</b><small>Sonuçlar ve podyum açılır</small></span></button>' : '')
        + '<button type="button" class="yz-mn-iptal" onclick="yzMnYap(\'yzIptal()\')">' + yzMnIk('cop', 18) + 'Turu iptal et</button></footer>'
        + '</div>';
    let kat = document.createElement('div'); kat.id = 'yz-mn'; kat.innerHTML = html;
    kat.addEventListener('click', function (e) { if (e.target === kat) yzMnKapat(); });
    document.body.appendChild(kat); document.addEventListener('keydown', yzMnTus);
    let x = kat.querySelector('.yz-mn-x'); if (x) x.focus({ preventScroll: true });
}
function yzMnCss() {
    if (document.getElementById('yz-mn-css')) return;
    let st = document.createElement('style'); st.id = 'yz-mn-css';
    st.textContent = [
        '#yz-mn{position:fixed;inset:0;z-index:32450;background:rgba(4,6,12,.62);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:16px;animation:yzMnF .18s ease-out}',
        '@keyframes yzMnF{from{opacity:0}}@keyframes yzMnU{from{transform:translateY(18px);opacity:0}}',
        '.yz-mn-panel{width:min(880px,100%);max-height:min(92vh,980px);max-height:min(92dvh,980px);display:flex;flex-direction:column;background:var(--bg-panel,#14161c);color:var(--text-main,#f3f4f6);border:1px solid var(--border-color,#ffffff1f);border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.55);overflow:hidden;animation:yzMnU .22s cubic-bezier(.2,1,.3,1);text-align:left}',
        '.yz-mn-bas{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:18px 20px 14px;border-bottom:1px solid var(--border-color,#ffffff1a)}',
        '.yz-mn-bas b{display:block;font-size:22px;font-weight:800;line-height:1.1}.yz-mn-bas small{display:block;margin-top:3px;font-size:13px;color:var(--text-muted,#9ca3af)}',
        '.yz-mn-x{flex:none;width:44px;height:44px;border-radius:12px;border:1px solid var(--border-color,#ffffff26);background:transparent;color:inherit;display:grid;place-items:center;cursor:pointer}.yz-mn-x:hover{background:#ffffff12}',
        '.yz-mn-govde{overflow:auto;padding:6px 20px 14px;display:flex;flex-direction:column;gap:6px}',
        '.yz-mn-g h4{margin:12px 2px 8px;font-size:12px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--text-muted,#9ca3af)}',
        '.yz-mn-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}',
        '.yz-mn-k{display:flex;align-items:center;gap:12px;min-height:66px;padding:10px 12px;border-radius:14px;border:1px solid var(--border-color,#ffffff1a);background:var(--bg-main,#0d0f14);color:inherit;font:inherit;text-align:left;cursor:pointer;transition:border-color .15s,background .15s,transform .1s}',
        '.yz-mn-k:hover{border-color:var(--r);background:color-mix(in srgb,var(--r) 9%,var(--bg-main,#0d0f14))}.yz-mn-k:focus-visible{outline:2px solid var(--r);outline-offset:2px}',
        '.yz-mn-i{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:var(--r);background:color-mix(in srgb,var(--r) 15%,transparent)}',
        '.yz-mn-y{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.yz-mn-y b{font-size:15.5px;font-weight:750;line-height:1.2;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.yz-mn-y small{font-size:12.5px;line-height:1.3;color:var(--text-muted,#9ca3af)}',
        '.yz-mn-y b .dag-yeni{font-size:10px}.yz-mn-ok{flex:none;color:var(--text-muted,#9ca3af);opacity:.6}',
        '.yz-mn-seri{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px 12px;border-radius:14px;border:1px solid var(--border-color,#ffffff1a);background:var(--bg-main,#0d0f14)}',
        '.yz-mn-seri-y{flex:1;min-width:160px}.yz-mn-seri-y b{display:block;font-size:17px;font-weight:800}.yz-mn-seri-y small{font-size:12.5px;color:var(--text-muted,#9ca3af)}',
        '.yz-mn-cip{min-height:44px;padding:0 16px;border-radius:12px;border:1px solid #fb923c66;background:#fb923c14;color:#fdba74;font:inherit;font-weight:750;font-size:15px;cursor:pointer}.yz-mn-cip:hover{background:#fb923c26}',
        '.yz-mn-son{display:flex;align-items:center;gap:10px;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--border-color,#ffffff1a)}',
        '.yz-mn-bitir{flex:1;display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 16px;border-radius:14px;border:0;background:var(--accent-orange,#f97316);color:#1a0d05;font:inherit;text-align:left;cursor:pointer}.yz-mn-bitir b{display:block;font-size:16px;font-weight:800}.yz-mn-bitir small{display:block;font-size:12.5px;opacity:.8}',
        '.yz-mn-iptal{flex:none;display:flex;align-items:center;gap:6px;min-height:56px;padding:0 16px;border-radius:14px;border:1px solid #ef444455;background:transparent;color:#f87171;font:inherit;font-weight:700;font-size:14px;cursor:pointer}.yz-mn-iptal:hover{background:#ef44441a}',
        '@media (max-width:640px){#yz-mn{align-items:flex-end;padding:0}.yz-mn-panel{border-radius:22px 22px 0 0;max-height:94vh;max-height:94dvh}.yz-mn-izgara{grid-template-columns:1fr}.yz-mn-govde{padding:4px 14px 12px}.yz-mn-son{padding-left:14px;padding-right:14px}.yz-mn-iptal{padding:0 12px}}',
        '@media (prefers-reduced-motion:reduce){#yz-mn,.yz-mn-panel{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
}
function yzSesDegis() { _yz.ses = !_yz.ses; try { localStorage.setItem('dag_yz_ses', _yz.ses ? '1' : '0'); } catch (e) {} document.getElementById('onay-modal').style.display = 'none'; showToast(_yz.ses ? '🔔 Sesler açık' : '🔕 Sesler kapalı', 'success'); }
function yzSporcuEkle(kEnc) {
    let k = decodeURIComponent(kEnc);
    yzGuncelle(function (o) { let d = o.durum; if (!d || d.katilimci.indexOf(k) !== -1) return; d.katilimci.push(k); let hb = d.ayar.hedefBasi || 3, n = d.katilimci.length - 1; d.hedefler[k] = (Math.floor(n / hb) + 1) + 'ABCD'.charAt(n % hb); });
    document.getElementById('onay-modal').style.display = 'none'; yzCiz(); if (_yz.tv) yzTvCiz(); showToast(yzKAd(k) + ' tura eklendi', 'success');
}
// ---- 🆕 Derse yeni gelenler (2026-10-14, kullanıcı: "yarışma devam ederken sporcu eklemeyi düzelt"). Tur sürerken derse
// eklenen sporcu tura kendiliğinden girmez (seri sırası, hedef ataması bozulmasın) ama tur ekranında ve TV'de şerit çıkar:
// "Tura ekle". Karma derste hattı henüz seçilmemiş (yeni gelen) sporcular da sayılır; eklenince Yarışma hattına alınır.
// "Yok say" / turdan çıkarma → d.cikarilan (ortak kayıt) → bir daha sorulmaz.
function yzDersYenileri(o) {
    let d = o.durum; if (!d || d.asama !== 'tur') return [];
    let h = typeof kmHatlar === 'function' ? kmHatlar() : {}, karma = typeof kmKarmaMi === 'function' && kmKarmaMi(), cik = d.cikarilan || [];
    return (typeof _kmListe !== 'undefined' ? _kmListe : []).filter(function (s) {
        let k = s.g + '|' + s.ad; if (d.katilimci.indexOf(k) !== -1 || cik.indexOf(k) !== -1 || !yzSporcuVar(k) || yzGelmediMi(k)) return false; // v550: yoklamada gelmedi → önerilmez
        return !karma || h[k] === 'yarisma' || !h[k];
    }).map(function (s) { return s.g + '|' + s.ad; });
}
function yzYenilerHTML(o, tv) {
    if (o.durum && o.durum.ayar && o.durum.ayar.minik) return ''; // v441: minik turunda dersteki büyükler önerilmez (karışıklık)
    let y = yzDersYenileri(o); if (!y.length) return '';
    let ad = function (k) { return esc(yzKisaAd(yzKAd(k))); };
    if (tv) return '<div class="yz-tv-yeniler">🆕 Derse yeni geldi: <b>' + y.slice(0, 4).map(ad).join(', ') + (y.length > 4 ? ' +' + (y.length - 4) : '') + '</b><button class="yz-tv-k ana" onclick="yzYenileriEkle()">+ Tura ekle</button><button class="yz-tv-k" onclick="yzYenileriYoksay()">Yok say</button></div>';
    return '<div class="yz-bilgi yz-yeniler"><span>🆕 Derse yeni geldi: ' + y.map(function (k) { return '<button class="yz-cip" onclick="yzYenileriEkle(\'' + yzEnc(k) + '\')" title="Tura ekle">+ ' + ad(k) + '</button>'; }).join(' ') + '</span>'
        + '<span style="display:flex;gap:6px">' + (y.length > 1 ? '<button class="yz-btn ana" onclick="yzYenileriEkle()">Hepsini tura ekle</button>' : '') + '<button class="yz-btn" onclick="yzYenileriYoksay()">Yok say</button></span></div>';
}
function yzHattaAl(k) {
    try { if (typeof kmKarmaMi === 'function' && kmKarmaMi() && typeof kmHatlar === 'function') { let h = kmHatlar(); if (h[k] !== 'yarisma') { h[k] = 'yarisma'; kmHatKaydet(h); if (typeof kmHatHafizaKaydet === 'function') kmHatHafizaKaydet([k], h); } } } catch (e) {}
}
function yzTuraEkleKayit(o, k) {
    let d = o.durum; if (!d || d.katilimci.indexOf(k) !== -1) return;
    d.katilimci.push(k); d.cikarilan = (d.cikarilan || []).filter(function (x) { return x !== k; });
    d.hedefler = d.hedefler || {};
    if (!d.hedefler[k]) { let hb = d.ayar.hedefBasi || 3, n = d.katilimci.length - 1; d.hedefler[k] = (Math.floor(n / hb) + 1) + 'ABCD'.charAt(n % hb); }
}
function yzYenileriEkle(kEnc) {
    let liste = kEnc ? [decodeURIComponent(kEnc)] : yzDersYenileri(yzOku());
    if (!liste.length) return;
    let kayit = yzOku().durum && yzOku().durum.ayar.kayit;
    yzGuncelle(function (o) { liste.forEach(function (k) { yzTuraEkleKayit(o, k); }); });
    liste.forEach(function (k) { yzHattaAl(k); if (kayit) { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; if (sp && !sp.devamModu) { sp.devamModu = true; sp.lastModified = Date.now(); } } });
    showToast('➕ ' + (liste.length > 1 ? liste.length + ' sporcu' : yzKAd(liste[0])) + ' tura eklendi — kaçırdığı seriler boş, tablodan girebilirsin', 'success');
    yzCiz(); if (_yz.tv) yzTvCiz();
}
function yzYenileriYoksay() { let liste = yzDersYenileri(yzOku()); yzGuncelle(function (o) { if (o.durum) o.durum.cikarilan = (o.durum.cikarilan || []).concat(liste); }); yzCiz(); if (_yz.tv) yzTvCiz(); }
// Ders listesinde olmayan sporcu tura/kuruluma eklenince derse de eklenir (Skor Gir, yoklama, karne onu da görsün).
function yzDerseEkle(k) {
    if (typeof _kmListe === 'undefined') return false;
    let i = k.indexOf('|'), g = k.slice(0, i), ad = k.slice(i + 1);
    if (_kmListe.some(function (s) { return s.g === g && s.ad === ad; })) return false;
    _kmListe.push({ g: g, ad: ad });
    try { if (typeof _kmListeKaydet === 'function') _kmListeKaydet(); } catch (e) {}
    try { if (typeof kmSinifKartiCiz === 'function') kmSinifKartiCiz(); } catch (e) {}
    return true;
}
// Serileri geri al: yanlışlıkla geçilen seriye dönmek için (skorlar silinmez).
function yzOncekiSeri() {
    let d = yzOku().durum; if (!d || d.asama !== 'tur' || d.seri <= 0) return;
    let f = yzFormat(d), simdi = Math.min(d.seri, f.seri - 1);
    yzGuncelle(function (x) { if (x.durum && x.durum.id === d.id) { x.durum.seri = simdi - 1; x.sayac = null; } });
    showToast('◀ ' + simdi + '. seriye dönüldü', 'success'); yzCiz();
}
function yzIptal() {
    onayIste('Tur iptal edilsin mi? Tablo silinir (karneye işlenmiş oklar karnede kalır).', function () {
        yzGuncelle(function (o) { yzTurTemizle(o); o.durum = null; o.sayac = null; });
        yzCiz();
    }, 'İptal et');
}
function yzYeniTur() { yzGuncelle(function (o) { yzTurTemizle(o); o.durum = null; o.sayac = null; }); yzTorenKapatYerel(); yzCiz(); }

// ---- ok girişi (tablet) — gövdede ayrı pencere: uzaktan gelen yeniden çizimler girişi bozmaz
function yzGirisAc(kEnc, seri) {
    let k = decodeURIComponent(kEnc), o = yzOku(), d = o.durum; if (!d) return;
    let mevcut = yzSkor(o, k)[seri];
    let mk = ((o[yzPKey(d.id, k)] || [])[seri]) || null;
    _yz.giris = { k: k, seri: seri, id: d.id, oklar: mevcut ? mevcut.slice() : [], okSay: mevcut ? mevcut.length : 0, konumlar: mevcut ? (mk && mk.length === mevcut.length ? mk.slice() : mevcut.map(function () { return null; })) : [], duzeltme: !!mevcut };
    // 🔢 ok numarası (2026-10-20): kayıtta oklar büyükten küçüğe sıralı; numaralar varsa düzeltmede ok 1, ok 2… sırasına geri dizilir
    let gg = _yz.giris; if (gg.konumlar.length && gg.konumlar.every(function (c) { return c && c.n; })) { let cf = gg.oklar.map(function (p, i) { return { p: p, k: gg.konumlar[i] }; }).sort(function (a, b) { return a.k.n - b.k.n; }); gg.oklar = cf.map(function (c) { return c.p; }); gg.konumlar = cf.map(function (c) { return c.k; }); }
    yzGirisCiz();
}
// ---- 2026-10-14 (kullanıcı: "TV'de bir sporcunun serisini girmedim ama diğer seriye geçmek istiyorum, yapamıyorum"). Kaydedince
// pencere sıradaki sporcuya geçiyor ve TV'nin önünü kapatıyordu; içinden çıkış yolu yalnız ✕'ti. Artık pencerede:
// bu serinin bekleyenleri (dokun → ona geç), ⏭ Atla (kaydetmeden sıradakine), ▶ Seriyi geç (bekleyenler boş kalır, onay sormaz),
// ve seri tamamlanınca "✅ seri tamam" ekranı: ▶ sonraki seri / ▶ sonraki seri + süreyi başlat / 🏁 turu bitir.
function yzGirisBekleyenler(o, g) { let d = o.durum; return yzHedefSirasi(o).filter(function (x) { return x !== g.k && !yzSkor(o, x)[g.seri]; }).filter(function () { return d; }); }
function yzGirisAtla() {
    let g = _yz.giris; if (!g || g.tip) return; let o = yzOku(), sira = yzHedefSirasi(o), i = sira.indexOf(g.k);
    let aday = sira.slice(i + 1).concat(sira.slice(0, i)).find(function (x) { return !yzSkor(o, x)[g.seri]; });
    if (aday) yzGirisAc(yzEnc(aday), g.seri); else { showToast('Bu seride başka bekleyen yok.', 'success'); }
}
function yzGirisSeriGec(sureBaslat) {
    let g = _yz.giris; _yz.giris = null; yzGirisCiz();
    let d = yzOku().durum; if (!d) return; let f = yzFormat(d);
    if (Math.min(d.seri, f.seri - 1) >= f.seri - 1) return yzBitir();
    yzSonrakiSeri(true);
    if (sureBaslat) setTimeout(yzSayacBaslat, 50);
    if (g && _yz.tv) yzTvCiz();
}
function yzGirisTamamHTML(g, o, d) {
    let f = yzFormat(d), son = g.seri >= f.seri - 1, sonraki = g.seri + 2;
    return '<div class="yz-giris yz-giris-tamam" role="dialog" aria-modal="true" aria-label="Seri tamam">'
        + '<div class="yz-giris-bas"><div><b style="font-size:20px">✅ ' + (g.seri + 1) + '. seri tamam!</b><div class="yz-alt">' + d.katilimci.length + ' sporcunun hepsi girildi' + (f.yari && g.seri + 1 === f.yari ? ' · ☕ 1. yarı bitti, mola zamanı' : '') + '</div></div><button class="yz-btn" onclick="yzGirisKapat()" aria-label="Kapat">✕</button></div>'
        + '<div class="yz-tamam-btnlar">'
        + (son ? '<button class="yz-btn ana buyuk" onclick="yzGirisKapat(); yzBitir()">🏁 Turu bitir — sonuçlar</button><button class="yz-btn buyuk" onclick="yzGirisKapat(); yzBitirEleme()">⚔️ Elemeye geç</button><div class="yz-uzat-satir"><button class="yz-btn buyuk" onclick="yzSeriUzat(1, true)">➕ 1 seri daha</button><button class="yz-btn buyuk" onclick="yzSeriUzat(2, true)">➕ 2 seri daha</button></div>'
            : '<button class="yz-btn ana buyuk" onclick="yzGirisSeriGec(true)">▶ ' + sonraki + '. seri + süreyi başlat</button><button class="yz-btn buyuk" onclick="yzGirisSeriGec(false)">▶ ' + sonraki + '. seriye geç (süre sonra)</button>')
        + '<button class="yz-btn" onclick="yzGirisKapat()">Kapat — tabloya bak</button><button class="yz-btn" onclick="yzAnalizAc()">📊 Sporcu Analizi — bu seriye kadar</button></div>'
        + '<div class="yz-alt" style="text-align:center">Enter: ' + (son ? 'turu bitir' : 'sonraki seri + süre') + ' · Esc: kapat</div></div>';
}
// 🎥 Video analiz (2026-10-15, kullanıcı: "sözlü uyarılamıyor, gözüyle kendini görmesi gerekiyor" + "5 sn gecikmeli aynayı da buraya al")
// — pencere dagsk-km-video.js (kv*), ilk açılışta yüklenir. kEnc verilirse o sporcunun adıyla açılır, Form Lab'a o sporcu seçili gider.
function yzVideoAc(kEnc) {
    let k = kEnc ? decodeURIComponent(kEnc) : null;
    let ac = function () { kvAc(k, 'ayna'); };
    if (typeof kvAc === 'function') return ac();
    (typeof dagskEkYukle === 'function' ? dagskEkYukle('dagsk-km-video.js') : Promise.reject()).then(ac).catch(function () { if (typeof showToast === 'function') showToast('Video aracı yüklenemedi.', 'error'); });
}
// 📹 Atış hattı canlı izle (2026-11-02, kullanıcı: "yarışma sekmesinde bir bölüm oluştur, bu bölümde sporcu atarken izlenebilsin").
// Aynı video penceresi (kv*) canlı modda; bilgisayarda kaynak salon kamerası (Tapo → go2rtc köprüsü). "Kim atıyor?" listesi
// süren turun sporcuları (hedef sırasıyla) ya da dersin listesi; kayıt Form Lab'a seçilen sporcuyla gider. ⧉ ile köşeye alınır.
function yzCanliIzle() {
    let o = yzOku(), d = o.durum, sp = d && d.katilimci && d.katilimci.length && d.asama && d.asama !== 'kurulum' ? yzHedefSirasi(o)
        : (typeof _kmListe !== 'undefined' && _kmListe || []).map(function (x) { return x.g + '|' + x.ad; });
    let ac = function () { kvAc(null, 'canli', { sporcular: sp, kaynak: kvSalonGoster() ? 'salon' : null }); };
    if (typeof kvAc === 'function') return ac();
    (typeof dagskEkYukle === 'function' ? dagskEkYukle('dagsk-km-video.js') : Promise.reject()).then(ac).catch(function () { if (typeof showToast === 'function') showToast('Video aracı yüklenemedi.', 'error'); });
}
// 🎦 Çok Açılı Kamera (v391, kullanıcı: "bunu yarışma içerisine entegre"): dagsk-coklu-kamera.js; yarışmadan açılınca üstte seri + süre,
// "Köşeye al" ile küçük pencere olur, skor girişi altta sürer.
function yzCokAciAc() {
    let ac = function () { ckAc({ yarisma: true }); };
    if (typeof ckAc === 'function') return ac();
    (typeof dagskEkYukle === 'function' ? dagskEkYukle('dagsk-coklu-kamera.js?v=1') : Promise.reject()).then(ac).catch(function () { if (typeof showToast === 'function') showToast('Çok Açılı Kamera yüklenemedi.', 'error'); });
}
// ⚡ v700 toplu giriş (dagsk-yz-toplu.js): bu seriyi bekleyen herkes tek ekranda
function yzTopluAc() { dagskEkYukle('dagsk-yz-toplu.js?v=3').then(function () { window.ytAc(); }).catch(function () { showToast('Toplu giriş yüklenemedi, bağlantıyı kontrol et.', 'error'); }); }
// v702: takım maçı / düello. Bu seriyi bekleyenler = en az seri atmış sporcular (ek atışta yalnız eşit takımlar); maç bittiyse null.
function yzTkBekleyenler(v) {
    let d = v.deg; if (!d || d.durum === 'bitti' || v.sampiyon) return null;
    let ek = d.durum === 'shootoff', l = [];
    v.taraflar.forEach(function (x, i) { if (ek && d.ekAtisanlar && d.ekAtisanlar.length && d.ekAtisanlar.indexOf(i) < 0) return; x.uyeler.forEach(function (u) { let j = u.k.indexOf('|'); if ((turnuvaDB[u.k.slice(0, j)] || {})[u.k.slice(j + 1)]) l.push({ k: u.k, t: x.t, s: u.seriler.length }); }); });
    if (!l.length) return null;
    let s = Math.min.apply(null, l.map(function (u) { return u.s; })), atan = ek ? null : l.find(function (u) { return u.s > s; }), ok = yzTkOkSayisi(d.kural, d);
    // bu seride biri girildiyse kaç ok attıysa o kadar okla açılır
    if (atan) { let j = atan.k.indexOf('|'), sp = turnuvaDB[atan.k.slice(0, j)][atan.k.slice(j + 1)], q = sp.seriler[sp.seriler.length - (atan.s - s)], n = q && (q.oklar || []).length; if (n === 3 || n === 6) ok = n; }
    return { l: l.filter(function (u) { return u.s === s; }), ek: ek, ok: ok, ad: ek ? 'Ek atış' : (s + 1) + (d.kural.hedefTip === 'set' ? '. set' : '. seri') };
}
function yzTkTopluAc() { dagskEkYukle('dagsk-yz-toplu.js?v=3').then(function () { window.ytTkAc(); }).catch(function () { showToast('Toplu giriş yüklenemedi, bağlantıyı kontrol et.', 'error'); }); }
function yzTkTopluBtn(v, sinif) { let B = null; try { B = yzTkBekleyenler(v); } catch (e) {} return B ? '<button type="button" class="' + sinif + '" onclick="yzTkTopluAc()" title="Bekleyen herkesin okları tek ekranda">⚡ Toplu gir (' + B.l.length + ') ' + yzTopluRozet() + '</button>' : ''; }
function yzTopluRozet() { return typeof yeniRozet === 'function' ? yeniRozet('2027-02-02') : ''; }
function yzGirisCiz() {
    let g = _yz.giris, kap = document.getElementById('yz-giris');
    if (!g) { if (kap) kap.remove(); document.removeEventListener('keydown', yzGirisTus, true); return; }
    let o = yzOku(), d = o.durum; if (!d) { _yz.giris = null; return yzGirisCiz(); }
    if (g.tamamEkrani) {
        if (!kap) { kap = document.createElement('div'); kap.id = 'yz-giris'; kap.className = 'yz-giris-arka'; kap.addEventListener('click', function (e) { if (e.target === kap) yzGirisKapat(); }); (document.fullscreenElement && document.fullscreenElement !== document.documentElement ? document.fullscreenElement : document.body).appendChild(kap); document.addEventListener('keydown', yzGirisTus, true); }
        kap.innerHTML = yzGirisTamamHTML(g, o, d); return;
    }
    let okSay = yzGirisOkSay(g, d), altSatir, topSatir, seriTop = yzTop(g.oklar);
    if (g.tip === 'kenar') {
        let kn = o.kenar || {}, sk = (kn.skor || {})[g.k] || [], dig = 0; sk.forEach(function (s, i) { if (s && i !== g.seri) dig += yzTop(s); });
        altSatir = '👥 Kenar yarışması · ' + (g.seri + 1) + '. seri · 3 ok' + (g.duzeltme ? ' · <b style="color:var(--status-warning,#d97706)">düzeltme</b>' : '');
        topSatir = '<span>Seri <b>' + seriTop + '</b></span><span>Toplam <b>' + (dig + seriTop) + '</b></span>';
    } else if (g.tip === 'set' || g.tip === 'shoot') {
        let m = yzTumMaclar(o).find(function (x) { return x.id === g.macId; }) || {};
        altSatir = (g.tip === 'shoot' ? 'Shoot-off · tek ok' : g.setNo + 1 + '. set · 3 ok') + ' · ' + esc(m.turAd || '') + (g.duzeltme ? ' · <b style="color:var(--status-warning,#d97706)">düzeltme</b>' : '');
        topSatir = '<span>' + (g.tip === 'shoot' ? 'Ok' : 'Set') + ' <b>' + seriTop + '</b></span><span>Maç <b>' + (m.puanA != null ? m.puanA + ' – ' + m.puanB : '') + '</b></span>';
    } else {
        let r = yzSiralama(o).find(function (x) { return x.k === g.k; }) || { toplam: 0, sira: '-' };
        let onceki = yzSkor(o, g.k)[g.seri], digerToplam = r.toplam - (onceki ? yzTop(onceki) : 0);
        altSatir = (g.seri + 1) + '. seri' + (g.duzeltme ? ' · <b style="color:var(--status-warning,#d97706)">düzeltme</b>' : '') + ' · ' + okSay + ' ok';
        topSatir = '<span>Seri <b>' + seriTop + '</b></span><span>Toplam <b>' + (digerToplam + seriTop) + '</b></span>';
    }
    if (!kap) { kap = document.createElement('div'); kap.id = 'yz-giris'; kap.className = 'yz-giris-arka'; kap.addEventListener('click', function (e) { if (e.target === kap) yzGirisKapat(); }); (document.fullscreenElement && document.fullscreenElement !== document.documentElement ? document.fullscreenElement : document.body).appendChild(kap); document.addEventListener('keydown', yzGirisTus, true); }
    let slotlar = ''; for (let i = 0; i < okSay; i++) { let p = g.oklar[i], no = '<small class="yz-ok-no" aria-hidden="true">Ok ' + (i + 1) + '</small>'; slotlar += '<span class="yz-ok-yer">' + (p ? '<button type="button" class="yz-ok ' + yzOkRenk(p) + '" onclick="yzOkSilNo(' + i + ')" title="Bu oku sil" aria-label="' + (i + 1) + ' numaralı ok ' + p + ' — sil">' + p + '<i aria-hidden="true">×</i></button>' : '<span class="yz-ok bos' + (i === (g.ekleYer != null ? g.ekleYer : g.oklar.length) ? ' sira' : '') + '"></span>') + no + '</span>'; }
    let tus = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'].map(function (p) { return '<button class="yz-tus ' + yzOkRenk(p) + '" onclick="yzOkEkle(\'' + p + '\')"' + (g.oklar.length >= okSay ? ' disabled' : '') + '>' + p + '</button>'; }).join('');
    let dolu = g.oklar.length >= okSay;
    kap.innerHTML = '<div class="yz-giris" role="dialog" aria-modal="true" aria-label="Skor girişi">'
        + '<div class="yz-giris-bas"><div>' + yzHedefRozet(g.k, g.tip === 'kenar' ? '👥' : g.tip ? (g.taraf === 'a' ? 'A' : 'B') : ((d.hedefler || {})[g.k] || '')) + ' <b>' + esc(yzKAd(g.k)) + '</b><div class="yz-alt">' + altSatir + '</div></div><div style="display:flex;gap:6px">' + (g.k ? '<button class="yz-btn" onclick="yzAnalizAc(\'' + encodeURIComponent(g.k) + '\')" title="Bu sporcunun analizi (ısı haritası, gelişim)">📊 Analiz</button><button class="yz-btn" onclick="yzVideoAc(\'' + encodeURIComponent(g.k) + '\')" title="Kendini görsün: gecikmeli ayna, canlı ya da video">🎥 Video</button>' : '') + '<button class="yz-btn" onclick="yzGirisKapat()" aria-label="Kapat">✕</button></div></div>'
        + '<div class="yz-giris-mod"><button class="' + (yzGirisMod() === 'yon' ? 'aktif' : '') + '" onclick="yzGirisModSec(\'yon\')">⚡ Puan + yön</button><button class="' + (yzGirisMod() === 'hedef' ? 'aktif' : '') + '" onclick="yzGirisModSec(\'hedef\')">🎯 Hedefe dokun</button><button class="' + (yzGirisMod() === 'tus' ? 'aktif' : '') + '" onclick="yzGirisModSec(\'tus\')">🔢 Tuşlar</button></div>'
        + (!g.tip && !g.duzeltme && g.seri === Math.min(d.seri, yzFormat(d).seri - 1) ? '<button type="button" class="yz-toplu-ac" onclick="yzTopluAc()">⚡ Toplu gir: ' + (yzGirisBekleyenler(o, g).length + 1) + ' sporcu tek ekranda ' + yzTopluRozet() + '</button>' : '')
        + (!g.tip && yzFormat(d).ok === 6 ? '<div class="yz-giris-mod yz-oksay"><span>Bu seride kaç ok?</span>' + [3, 6].map(function (n) { return '<button class="' + (okSay === n ? 'aktif' : '') + '" onclick="yzOkSayiSec(' + n + ')">' + n + ' ok</button>'; }).join('') + '</div>' : '')
        + '<div class="yz-oklar">' + slotlar + '</div>'
        + (g.tip === 'set' ? yzOlcumSatirHTML(o, 'm' + g.macId + '_' + g.k, g.setNo) : g.tip ? '' : yzOlcumSatirHTML(o, g.k, g.seri))
        + '<div class="yz-giris-top">' + topSatir + '</div>'
        + (yzGirisMod() === 'yon' ? yzYonGirisHTML(g, d, okSay) : yzGirisHedefMi() ? (yzLupKur(), yzHedefGirisHTML(g, d, okSay)) : '<div class="yz-tuslar">' + tus + '</div>')
        + '<div class="yz-giris-alt"><button class="yz-btn" onclick="yzOkSil()"' + (g.oklar.length ? '' : ' disabled') + '>⌫ Geri al</button>'
        + '<label class="yz-onay kucuk"><input type="checkbox"' + (_yz.siradaki ? ' checked' : '') + ' onchange="_yz.siradaki=this.checked; try{localStorage.setItem(\'dag_yz_siradaki\', this.checked?\'1\':\'0\')}catch(e){}"> Kaydedince sıradakine geç</label>'
        + '<button class="yz-btn ana buyuk" onclick="yzGirisKaydet()"' + (dolu ? '' : ' disabled') + '>💾 Kaydet</button></div>'
        + (g.tip ? '' : yzGirisAkisHTML(o, g, d))
        + '<div class="yz-alt" style="text-align:center">Klavye: X · 0 = 10 · 1-9 · M · ⌫ · Enter</div>'
        + '</div>';
    yzYonUcur(kap);
}
function yzGirisAkisHTML(o, g, d) {
    let f = yzFormat(d); if (g.seri !== Math.min(d.seri, f.seri - 1)) return ''; // eski seriyi düzeltiyorsa akış düğmeleri yok
    let bek = yzGirisBekleyenler(o, g), girilen = d.katilimci.filter(function (x) { return yzSkor(o, x)[g.seri]; }).length, son = g.seri >= f.seri - 1;
    return '<div class="yz-akis"><div class="yz-akis-bas"><span>Bu seri: <b>' + girilen + '/' + d.katilimci.length + '</b> girildi' + (bek.length ? ' · bekleyenler ↓' : '') + '</span>'
        + '<span class="yz-akis-btn">' + (bek.length ? '<button class="yz-btn" onclick="yzGirisAtla()" title="Kaydetmeden sıradaki sporcuya geç">⏭ Atla</button>' : '')
        + '<button class="yz-btn" onclick="yzGirisSeriGec(false)" title="Girilmeyenler boş kalır; sonradan tablodaki hücreye dokunup girebilirsin">' + (son ? '🏁 Turu bitir' : '▶ ' + (g.seri + 2) + '. seriye geç') + '</button></span></div>'
        + (bek.length ? '<div class="yz-akis-cip">' + bek.map(function (k) { return '<button class="yz-cip" onclick="yzGirisAc(\'' + yzEnc(k) + '\',' + g.seri + ')">' + esc((d.hedefler || {})[k] || '') + ' · ' + esc(yzKisaAd(yzKAd(k))) + '</button>'; }).join('') + '</div>' : '')
        + '</div>';
}
function yzGirisTus(e) {
    if (!_yz.giris) return;
    if (_yz.giris.tamamEkrani) {
        if (e.key === 'Enter') { e.preventDefault(); let d = yzOku().durum; if (d && _yz.giris.seri >= yzFormat(d).seri - 1) { yzGirisKapat(); yzBitir(); } else yzGirisSeriGec(true); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); yzGirisKapat(); }
        return;
    }
    let t = e.key, m = { x: 'X', X: 'X', m: 'M', M: 'M', '0': '10' };
    if (m[t] || /^[1-9]$/.test(t)) { e.preventDefault(); yzOkEkle(m[t] || t); }
    else if (t === 'Backspace') { e.preventDefault(); yzOkSil(); }
    else if (t === 'Enter') { e.preventDefault(); yzGirisKaydet(); }
    else if (t === 'Escape') { e.preventDefault(); e.stopPropagation(); yzGirisKapat(); }
}
function yzGirisOkSay(g, d) { return g.tip === 'shoot' ? 1 : g.tip === 'set' || g.tip === 'kenar' ? 3 : g.okSay || yzOkSayiK(d, g.k); }
// Sporcu başına ok sayısı (2026-10-15, kullanıcı: "bu sporcu 3 mü atmış 6 ok mu, sonradan değiştirebileyim"). Tur 6 oklu olsa da
// bir çocuk 3 ok atabilir: d.okK[k] o sporcunun varsayılanı; girişte 3/6 seçilir. Kayıtlı bir seri düzeltilirken kendi ok
// sayısıyla açılır (g.okSay). Toplam az oklu sporcuda düşük kalır — tabloda adının yanında "3 ok" yazar, ok ortalaması doğrudur.
function yzOkSayiK(d, k) { return (d && d.okK && d.okK[k]) || yzFormat(d).ok; }
function yzOkSayiSec(n) {
    let g = _yz.giris; if (!g || g.tip) return; let d0 = yzOku().durum; if (!d0) return;
    let f = yzFormat(d0); g.okSay = n;
    if (g.oklar.length > n) { g.oklar = g.oklar.slice(0, n); if (g.konumlar) g.konumlar = g.konumlar.slice(0, n); }
    yzGuncelle(function (x) { if (!x.durum) return; x.durum.okK = Object.assign({}, x.durum.okK); if (n === f.ok) delete x.durum.okK[g.k]; else x.durum.okK[g.k] = n; });
    yzGirisCiz(); yzCiz(); if (_yz.tv) yzTvCiz();
}
function yzOkEkle(p, konum) { let g = _yz.giris, d = yzOku().durum; if (!g || !d || g.oklar.length >= yzGirisOkSay(g, d)) return; g.konumlar = g.konumlar || []; while (g.konumlar.length < g.oklar.length) g.konumlar.push(null);
    let yer = g.ekleYer != null && g.ekleYer <= g.oklar.length ? g.ekleYer : g.oklar.length; g.ekleYer = null; // silinen okun numarasına yerleş
    g.oklar.splice(yer, 0, p); g.konumlar.splice(yer, 0, konum || null); yzGirisCiz(); }
// Herhangi bir oku sil (2026-10-17, kullanıcı: "sil tuşunu düzgün yapalım, üstüne basınca olabilir"): üstteki kutucuğa ya da hedefteki oka dokun.
function yzOkSilNo(i) { let g = _yz.giris; if (!g || i == null || i < 0 || i >= g.oklar.length) return; let p = g.oklar[i]; g.oklar.splice(i, 1); if (g.konumlar) g.konumlar.splice(i, 1); g.ekleYer = i < g.oklar.length ? i : null; yzGirisCiz(); try { showToast('🗑 ' + (i + 1) + '. ok (' + p + ') silindi', 'info'); } catch (e) {} }
function yzOkSil() { let g = _yz.giris; if (!g || !g.oklar.length) return; g.oklar.pop(); if (g.konumlar && g.konumlar.length > g.oklar.length) g.konumlar.length = g.oklar.length; yzGirisCiz(); }
function yzGirisKapat() { if (_yz.yonBek) { clearTimeout(_yz.yonBek.z); _yz.yonBek = null; } _yz.giris = null; yzGirisCiz(); }
function yzGirisKaydet() {
    if (_yz.yonBek) yzYonBitir(null, true);
    let g = _yz.giris; if (!g) return;
    let o = yzOku(), d = o.durum;
    if (!d || d.id !== g.id) { yzGirisKapat(); return showToast('Tur değişmiş — giriş kaydedilmedi.', 'error'); }
    if (g.tip === 'set' || g.tip === 'shoot') return yzMacGirisKaydet(g, d);
    if (g.tip === 'kenar') return yzKenarKaydet(g, d);
    let f = yzFormat(d); if (g.oklar.length < yzGirisOkSay(g, d)) return;
    // Oklar büyükten küçüğe (WA) — hedefte işaretlenen konumlar okla BİRLİKTE sıralanır ki eşleşme bozulmasın
    // 🔢 Giriş sırası = ok numarası (kullanıcı: "hangi ok nereye gittiği önemli"): her okun konum kaydına n (1..6) eklenir;
    // konumu olmayan ok da { n } taşır — ok bazlı puan tablosu yönsüz girişlerde de çalışsın.
    let ciftler = g.oklar.map(function (p, i) { return { p: p, k: Object.assign({}, (g.konumlar || [])[i] || {}, { n: i + 1 }) }; }).sort(function (a, b) { return YZ_SIRA[b.p] - YZ_SIRA[a.p]; });
    let sirali = ciftler.map(function (c) { return c.p; }), konumlar = ciftler.map(function (c) { return c.k; }), konumVar = konumlar.some(function (c) { return c; });
    let onceVardi = false;
    yzGuncelle(function (x) {
        let a = yzSKey(g.id, g.k), arr = (x[a] || []).slice(); onceVardi = !!arr[g.seri]; while (arr.length < g.seri) arr.push(null); arr[g.seri] = sirali; x[a] = arr;
        let pk = yzPKey(g.id, g.k), parr = (x[pk] || []).slice(); if (konumVar || parr[g.seri]) { while (parr.length < g.seri) parr.push(null); parr[g.seri] = konumVar ? konumlar : null; x[pk] = parr; }
    });
    if (d.ayar.kayit && !onceVardi) yzGercekKaydet(g.k, g.oklar, d.ayar.mesafe);
    else if (onceVardi) showToast('Tablo düzeltildi (karnedeki kayıt değişmez).', 'warning');
    let k = g.k, seri = g.seri; _yz.giris = null; yzGirisCiz();
    let yeni = yzOku(); yzCiz(); if (_yz.tv) yzTvCiz();
    try { let r2 = yzSiralama(yeni).find(function (x) { return x.k === k; }), hd = yzHedefDurum(yeni, r2); if (hd && !onceVardi) showToast(hd.i + ' ' + hd.metin, hd.d === 'ulasti' || hd.d === 'rahat' || hd.d === 'yakin' ? 'success' : 'warning'); } catch (e) {}
    // Sıradaki: aynı seride, hedef sırasına göre bu sporcudan sonra gelen ilk girilmemiş sporcu
    if (_yz.siradaki && !onceVardi && yeni.durum && seri === Math.min(yeni.durum.seri, f.seri - 1)) {
        let sira = yzHedefSirasi(yeni), i = sira.indexOf(k), aday = sira.slice(i + 1).concat(sira.slice(0, i)).find(function (x) { return !yzSkor(yeni, x)[seri]; });
        if (aday) yzGirisAc(yzEnc(aday), seri);
        else { _yz.giris = { tamamEkrani: true, seri: seri, id: yeni.durum.id, oklar: [] }; yzGirisCiz(); } // ✅ seri tamam ekranı
    }
}
// Gerçek skor/karne kaydı — Yarışma/Oyunlar ile aynı çekirdek. Turda seri limiti sessizce uzatılır.
function yzGercekKaydet(k, oklar, mesafe, kaynak) {
    let i = k.indexOf('|'), g = k.slice(0, i), ad = k.slice(i + 1);
    let kaydedilecek = oklar.map(function (p) { return { puan: p, tarih: bugunISO(), mesafe: mesafe, kaynak: kaynak || 'yarisma-siralama' }; });
    let sonuc = _skorKaydetCekirdek(g, ad, kaydedilecek);
    if (!sonuc.ok && sonuc.sebep === 'limit-doldu') {
        sonuc.grupData.devamModu = true; sonuc.grupData.lastModified = Date.now();
        try { localStorage.setItem('okculuk_premium_data', JSON.stringify(turnuvaDB)); } catch (e) {}
        sonuc = _skorKaydetCekirdek(g, ad, kaydedilecek);
    }
    if (!sonuc.ok) return showToast(ad + ': karneye işlenemedi (' + (sonuc.sebep || '?') + ') — tablo kaydedildi.', 'warning');
    try { klasmanDoldur(); } catch (e) {}
    try { otomatikYoklamaIsaretle(ad, g); } catch (e) {}
}

// ---- süre sayacı (WA: 10 sn hatta geçiş → atış → son 30 sn sarı → bitti)
function yzSesHazirla() { try { let AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; _yz.ac = _yz.ac || new AC(); if (_yz.ac.state === 'suspended') _yz.ac.resume(); } catch (e) {} }
function yzSayacBaslat() { yzSesHazirla(); let d = yzOku().durum; if (!d) return; yzGuncelle(function (o) { o.sayac = { basla: Date.now(), hazir: YZ_HAZIRLIK, sure: yzSure(d), seri: d.seri }; o.mola = null; }); yzCiz(); }
function yzSayacDurdur() { yzGuncelle(function (o) { o.sayac = null; }); yzCiz(); }
function yzSayacDurum(o) {
    let s = o.sayac, d = o.durum;
    if (!d || d.asama === 'bitti') return { faz: 'bitti-tur', metin: 'SONUÇLAR', alt: '' };
    if (d.asama === 'eleme' && s && s.faz === 'shoot') { let g2 = (Date.now() - s.basla) / 1000, k2 = s.sure - g2; return k2 <= 0 ? { faz: 'bitti', metin: '0', alt: 'SÜRE BİTTİ' } : { faz: k2 <= 10 ? 'son' : 'atis', metin: yzSaat(k2), alt: 'SHOOT-OFF' }; }
    if (!s || s.seri !== d.seri) return { faz: 'hazir', metin: yzSaat(yzSure(d)), alt: 'HAZIR' };
    let gecen = (Date.now() - s.basla) / 1000;
    if (gecen < s.hazir) return { faz: 'hazirlik', metin: yzSaat(s.hazir - gecen), alt: 'HATTA GEÇ' };
    let kalan = s.sure - (gecen - s.hazir);
    if (kalan <= 0) return { faz: 'bitti', metin: '0', alt: 'SÜRE BİTTİ' };
    return { faz: kalan <= 30 ? 'son' : 'atis', metin: yzSaat(kalan), alt: kalan <= 30 ? 'SON 30 SN' : 'ATIŞ' };
}
// ---- ☕ Mola sayacı (2026-10-26, kullanıcı: "mola timer'ı da ekle; molalarda açayım, millet baksın ne kadar kaldı diye; bu sırada
// atışlar slayt şeklinde dönsün"). o.mola = {basla, sure sn} turla birlikte saklanır (TV aynı kaydı okur). Seri sayacı çalışmıyorsa
// büyük sayaç şeridi molayı gösterir (⛶ ayarından bağımsız), altında hedef şeridi slayt gibi döner. Süre bitince 6 sn "MOLA BİTTİ".
const YZ_MOLA_DK = [3, 5, 10, 15, 20], YZ_MOLA_BITTI_SN = 6;
function yzMolaDurum(o) {
    let m = o && o.mola; if (!m || !m.basla) return null;
    let kalan = m.sure - (Date.now() - m.basla) / 1000;
    if (kalan < -YZ_MOLA_BITTI_SN) return null;
    let k = Math.max(0, Math.ceil(kalan));
    return { kalan: kalan, bitti: kalan <= 0, metin: Math.floor(k / 60) + ':' + String(k % 60).padStart(2, '0'), oran: Math.max(0, Math.min(1, kalan / m.sure)) };
}
function yzMolaMenu() {
    let o = yzOku(), m = yzMolaDurum(o), dk = function (n) { return '<button class="yz-cip" onclick="yzMolaBaslat(' + n + ')">' + n + ' dk</button>'; };
    onayIste('<div style="text-align:left"><b>☕ Mola</b><div class="yz-alt" style="margin:4px 0 10px">' + (m && !m.bitti ? 'Mola sürüyor: <b>' + m.metin + '</b> kaldı. Yeni süre seçersen baştan başlar.' : 'Büyük geri sayım açılır, altında sporcuların hedefleri slayt gibi döner. Seri süresini başlatınca mola biter.') + '</div>'
        + '<div class="yz-cipler">' + YZ_MOLA_DK.map(dk).join('') + '</div>'
        + '<div class="yz-cipler" style="margin-top:10px"><button class="yz-cip" onclick="yzMolaKapatModal(); yzVideoDers(true)" title="Havuzdaki videolar sırayla döner: analizli dersler, yavaş çekimler, ısınma, şampiyon anları">🎓 Molada video ders aç' + yeniRozetGuvenli() + '</button></div>'
        + (m && !m.bitti ? '<div class="yz-cipler" style="margin-top:10px"><button class="yz-cip" onclick="yzMolaUzat(60)">+1 dk</button><button class="yz-cip" onclick="yzMolaGoster()">⛶ Büyük göster</button><button class="yz-cip" onclick="yzMolaBitir()">⏹ Molayı bitir</button></div>' : '') + '</div>', null, null, 'Kapat');
}
// 🎓 v482 Analizli Video Ders (dagsk-video-ders.js): yarışma molasında havuz kendiliğinden döner (molaDongu)
function yzVideoDers(mola) { if (typeof videoDersAc === 'function') videoDersAc({ ust: 'DAĞ S.K. · ' + (mola ? 'MOLA · VİDEO DERS' : 'OKÇULUK DERSİ'), molaDongu: !!mola }); }
function yzMolaKapatModal() { let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; }
function yzMolaYenile() { _yz.devGizle = null; yzCiz(); if (_yz.tv) yzTvCiz(); yzTimerBaslat(); yzDevSayacGuncelle(yzOku()); }
function yzMolaBaslat(dk) { yzSesHazirla(); yzGuncelle(function (o) { o.mola = { basla: Date.now(), sure: Math.round(dk * 60) }; }); yzMolaKapatModal(); yzMolaYenile(); showToast('☕ ' + dk + ' dk mola başladı', 'success'); }
function yzMolaUzat(sn) { yzGuncelle(function (o) { if (o.mola) o.mola.sure += sn; }); yzMolaKapatModal(); yzMolaYenile(); }
function yzMolaBitir() { yzGuncelle(function (o) { o.mola = null; }); yzMolaKapatModal(); yzMolaYenile(); }
function yzMolaGoster() { yzMolaKapatModal(); _yz.devGizle = null; yzDevSayacGuncelle(yzOku()); }
function yzMolaBtnYazi(o) { let m = yzMolaDurum(o); return m && !m.bitti ? '☕ ' + m.metin : '☕ Mola'; }
function yzSayacHTML(o, id) { let s = yzSayacDurum(o); return '<div id="' + id + '" class="yz-sayac ' + s.faz + '"><span class="yz-sayac-alt">' + s.alt + '</span><span class="yz-sayac-sure">' + s.metin + '</span></div>'; }
function yzTimerBaslat() {
    if (_yz.timer) return;
    _yz.timer = setInterval(function () {
        let a = document.getElementById('yz-sayac'), b = document.getElementById('yz-tv-sayac'), c = document.getElementById('yz-oyun-sayac');
        if (!a && !b && !c) { clearInterval(_yz.timer); _yz.timer = null; yzDevSayacGuncelle(null); return; }
        let o = yzOku(), s = yzSayacDurum(o);
        if (c) yzOyunSayacEtiket(o, s);
        yzOyunHattiKartTazele();
        let gm = b && yzMolaDurum(o) && ['hazirlik', 'atis', 'son'].indexOf(s.faz) === -1 ? yzOyunSayacGor(o, s) : null; // TV sahnesinde molada "SÜRE BİTTİ 0" yerine mola
        if (b && gm) { b.className = 'yz-sayac ' + gm.faz; b.querySelector('.yz-sayac-alt').textContent = gm.alt; b.querySelector('.yz-sayac-sure').textContent = gm.metin; }
        [a, gm ? null : b].forEach(function (el) { if (!el) return; el.className = 'yz-sayac ' + s.faz; el.querySelector('.yz-sayac-alt').textContent = s.alt; el.querySelector('.yz-sayac-sure').textContent = s.metin; });
        yzSesKontrol(o, s); yzDevSayacGuncelle(o, s); yzSiraTik(o);
        let mb = yzMolaBtnYazi(o); document.querySelectorAll('.yz-mola-btn').forEach(function (b) { if (b.textContent !== mb) b.textContent = mb; });
    }, 250);
}
// WA düdükleri: hatta geçiş 2, atış başlangıcı 1, süre sonu 3. Her geçiş cihaz başına bir kez; sayfa geç açıldıysa eski geçişi çalmaz.
function yzSesKontrol(o, s) {
    if (!_yz.ses || !o.sayac) return;
    let anahtar = o.sayac.basla + ':' + s.faz; if (_yz.calinan[anahtar]) return;
    let gecen = (Date.now() - o.sayac.basla) / 1000, sinir = s.faz === 'hazirlik' ? 0 : s.faz === 'atis' ? o.sayac.hazir : s.faz === 'bitti' ? o.sayac.hazir + o.sayac.sure : null;
    if (sinir === null) return;
    _yz.calinan[anahtar] = 1;
    if (gecen - sinir > 3) return;
    yzDuduk(s.faz === 'hazirlik' ? 2 : s.faz === 'atis' ? 1 : 3);
}
function yzDuduk(n) {
    try {
        let AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        _yz.ac = _yz.ac || new AC(); let ac = _yz.ac, t = ac.currentTime + 0.02;
        for (let i = 0; i < n; i++) {
            let os = ac.createOscillator(), g = ac.createGain(); os.type = 'square'; os.frequency.value = 2200;
            g.gain.setValueAtTime(0.0001, t + i * 0.55); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.55 + 0.02); g.gain.setValueAtTime(0.25, t + i * 0.55 + 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.55 + 0.42);
            os.connect(g); g.connect(ac.destination); os.start(t + i * 0.55); os.stop(t + i * 0.55 + 0.45);
        }
    } catch (e) {}
}

// ---- sonuç ekranı
// Podyum: eleme oynandıysa eleme sıralaması (1-2 final, 3 bronz), yoksa sıralama turu toplamı.
function yzPodyumListe(o) {
    let el = o.eleme && o.eleme.id === o.durum.id ? yzElemeHesapla(o) : null, sira = yzSiralama(o), map = {};
    sira.forEach(function (r) { map[r.k] = r; });
    if (el && el.yerler.length) return { eleme: true, liste: el.yerler.slice(0, 3).map(function (y) { let r = map[y.k] || { toplam: 0, on: 0, ok: 0 }; return Object.assign({}, r, { k: y.k, ad: yzKAd(y.k), sira: y.yer, altMetin: y.metin }); }) };
    return { eleme: false, liste: sira.filter(function (r) { return r.toplam > 0; }).slice(0, 3).map(function (r) { return Object.assign({}, r, { altMetin: r.on + ' × 10+X · ' + (r.ok ? (r.toplam / r.ok).toFixed(2) : '0') + ' ort.' }); }) };
}
function yzPodyumHTML(o) {
    let p = yzPodyumListe(o), ilk3 = p.liste; if (!ilk3.length) return '';
    return '<div class="yz-podyum">' + [1, 0, 2].map(function (i) { let r = ilk3[i]; if (!r) return '<div class="yz-pod bos"></div>'; return '<div class="yz-pod p' + r.sira + '">' + (typeof fotoYuzHTML === 'function' ? fotoYuzHTML(r.k, 'yz-pod-foto') : '') + '<div class="yz-pod-madalya">' + (r.sira === 1 ? '🥇' : r.sira === 2 ? '🥈' : '🥉') + '</div><div class="yz-pod-ad">' + esc(r.ad) + '</div><div class="yz-pod-puan">' + (p.eleme ? r.sira + '.' : r.toplam) + '</div><div class="yz-alt">' + esc(r.altMetin || '') + '</div><div class="yz-pod-blok"></div></div>'; }).join('') + '</div>'
        + (p.eleme ? '<div class="yz-alt" style="text-align:center">Podyum eleme maçlarına göre · sıralama turu toplamları aşağıdaki tabloda</div>' : '');
}
function yzSonucElemeGit() { let o = yzOku(), d = o.durum; if (d && o.eleme && o.eleme.id === d.id && typeof yzElemeyeDon === 'function') return yzElemeyeDon(); let e = document.getElementById('yz-eleme-kart'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function yzSonucMenu() {
    let dugme = function (yazi, fn, baslik) { return '<button class="yz-btn" onclick="document.getElementById(\'onay-modal\').style.display=\'none\'; ' + fn.replace(/"/g, '&quot;') + '"' + (baslik ? ' title="' + baslik + '"' : '') + '>' + yazi + '</button>'; };
    onayIste('<div style="text-align:left"><b>Diğer</b><div class="yz-tur-btn yz-sonuc-menu">'
        + dugme('🏅 Madalya töreni', 'yzTorenBaslat()') + dugme('🎤 Şov töreni', 'yzSovEkran()', 'Çocuklar için ödül töreni') + dugme('📊 Sporcu Analizi', 'yzAnalizAc()') + dugme('📄 Sporcu analiz PDF', 'yzAnalizPdf()', 'Her sporcuya bir sayfa') + dugme('📄 Sonuç PDF', 'yzPdf()')
        + dugme('📜 Belgeler', "yzEk('yzBelgelerAc')", 'Her sporcuya fotoğraflı başarı belgesi') + dugme('🏆 Yarışmalar', 'yzYarismalarAc()') + dugme('🏅 Kulüp ligi', "yzEk('yzLigAc')") + dugme('🎨 Tema', 'yzAnaTemaAc()') + '</div></div>', null);
}
function yzSonucHTML(o) {
    let d = o.durum, f = yzFormat(d), sira = yzSiralama(o), elemeVar = o.eleme && o.eleme.id === d.id;
    let n = d.katilimci.length, secenek = [4, 8, 16].filter(function (x) { return x <= n; });
    let varsayilan = secenek.length ? secenek[secenek.length - 1] : n, bronzAcik = !d.ayar.eleme || d.ayar.eleme.bronz !== false;
    if (d.ayar.dogrudan) return yzDogrudanSonucHTML(o);
    let ligler = yzGorunum().grup !== 'birlikte' ? yzLigler(d.katilimci) : [], grupEleme = ligler.length > 1 ? '<div class="yz-etiket" style="margin-top:10px">👥 Grup grup eleme <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· her grup kendi sıralamasıyla eşleşir · biri bitince sıradakini başlat</span></div><div class="yz-cipler">'
        + ligler.map(function (l) { let say = d.katilimci.filter(function (k) { return yzLig(k) === l; }).length; return say >= 2 ? '<button class="yz-cip' + (elemeVar && o.eleme.lig === l ? ' aktif' : '') + '" onclick="yzElemeBaslat(' + say + ',\'' + l + '\')">⚔️ ' + esc(yzLigAd(l)) + ' (' + say + ')</button>' : ''; }).join('') + '</div>' : '';
    let elemeKart = elemeVar ? '<div class="yz-kart" id="yz-eleme-kart"><div class="yz-etiket">⚔️ Eleme maçları' + (o.eleme.lig ? ' · ' + esc(yzLigAd(o.eleme.lig)) : '') + '</div><div class="yz-cipler"><button class="yz-btn" onclick="yzElemeyeDon()">Eleme tablosunu aç</button></div>' + grupEleme + '</div>'
        : (n >= 2 ? '<div class="yz-kart" id="yz-eleme-kart"><div class="yz-etiket">⚔️ Eleme maçları <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· sıralamaya göre eşleşme (1–8, 2–7…) · bay en üst tohumlara</span></div>'
            + '<div class="yz-cipler">' + Object.keys(YZ_ELEME_SISTEM).map(function (s) { return '<button class="yz-cip' + (yzElemeSistem(d.ayar.eleme) === s ? ' aktif' : '') + '" onclick="yzSonucElemeAyar(\'sistem\',\'' + s + '\')">' + YZ_ELEME_SISTEM[s].ad + '</button>'; }).join('')
            + '<button class="yz-cip' + (bronzAcik ? ' aktif' : '') + '" onclick="yzSonucElemeAyar(\'bronz\',' + !bronzAcik + ')">🥉 Bronz maçı ' + (bronzAcik ? 'açık' : 'kapalı') + '</button>' + (yzYaySlotlar(d.katilimci) ? '<button class="yz-cip' + (_yz.elemeYayAyri !== false ? ' aktif' : '') + '" onclick="_yz.elemeYayAyri=' + (_yz.elemeYayAyri === false) + ';yzCiz()">🏹⚙️ Klasik / makaralı ayrı ' + (_yz.elemeYayAyri !== false ? 'açık' : 'kapalı') + '</button>' : '') + '</div>'
            + '<div class="yz-cipler"><button class="yz-cip' + (_yz.beKura ? '' : ' aktif') + '" onclick="_yz.beKura=false;yzCiz()">📊 Sıralamaya göre eşleş</button><button class="yz-cip' + (_yz.beKura ? ' aktif' : '') + '" onclick="_yz.beKura=true;yzCiz()">🔀 Kura</button></div>'
            + yzElenenSecHTML(yzElenenMod(d.ayar.eleme), function (k) { return 'yzSonucElemeAyar(\'elenen\',\'' + k + '\')'; })
            + '<div class="yz-alt">' + YZ_ELEME_SISTEM[yzElemeSistem(d.ayar.eleme)].acik + '</div>'
            + (yzElemeSistem(d.ayar.eleme) === 'set' ? yzHedefSeciciHTML(d.ayar.eleme || {}, 'yzSonucHedef', 'yzSonucHedefSor') : '')
            + '<div class="yz-etiket" style="margin-top:10px">Tabloya kaç sporcu?</div><div class="yz-cipler">' + secenek.concat(n > varsayilan ? [n] : []).map(function (x) { return '<button class="yz-cip' + (x === varsayilan ? ' aktif' : '') + '" onclick="yzElemeBaslat(' + x + ')">' + (x === n && secenek.indexOf(x) === -1 ? 'Tümü (' + x + ', bay ile)' : 'İlk ' + x) + '</button>'; }).join('') + '</div>'
            + '<div class="yz-alt">Seçince eleme hemen başlar.</div>' + grupEleme + '</div>' : '');
    return '<div class="yz">'
        + (d.ayar.minik ? (yzMinikCss(), yzMinikRehberHTML('son', d)) : '')
        + (yzSiraModuVardi(d) ? '<div class="yz-tk-serit yz-gercek-sira"><span><b>🏁 Orijinal sıralama açıldı</b><br><span class="yz-alt">Yarışma boyunca ' + (d.ayar.siraModu === 'ilk4' ? 'ilk 4 dışındakiler' : 'herkes') + ' karışık gösterildi; şimdi herkes gerçek yerinde. Eleme tablosu bu sıralamayla kurulur (1–son, 2–sondan bir…).</span></span>' + (elemeVar || n < 2 ? '' : '<button class="yz-btn buyuk" onclick="let e=document.getElementById(\'yz-eleme-kart\'); if(e) e.scrollIntoView({behavior:\'smooth\',block:\'center\'})">⚔️ Eleme tablosu kur</button>') + '</div>' : '')
        + '<div class="yz-sayfa-bas"><div><div class="yz-ust-etiket">' + yzKatEtiket(d) + 'SIRALAMA TURU · ' + esc(d.ayar.mesafe) + ' · ' + f.kisa + '</div><div class="yz-baslik">🏁 Sonuçlar</div></div>'
        + '<div class="yz-tur-btn yz-sonuc-ana"><button class="yz-btn tv" onclick="yzTvAc()">📺 TV ekranı</button><button class="yz-btn" onclick="yzRaporAc()">📋 Sporcu raporları</button>' + (n >= 2 ? '<button class="yz-btn" id="yz-sonuc-eleme" onclick="yzSonucElemeGit()">⚔️ Eleme</button>' : '') + '<button class="yz-btn" id="yz-sonuc-diger" onclick="yzSonucMenu()">⋯ Diğer</button><button class="yz-btn ana" onclick="yzYeniYarisma()">🔁 Yeni yarışma</button></div></div>'
        + (elemeVar ? yzPodyumHTML(o) : yzGruplar(o, sira).map(function (gr) { return yzPodyumGrupHTML(gr); }).join(''))
        + yzYarisGrafikKartHTML(o, sira, true)
        + (n >= 4 ? '<div class="yz-tk-serit"><span><b>👥 Sırada takım yarışması mı?</b><br><span class="yz-alt">Bu sıralamanın puanlarıyla dengeli takımlar hazır gelir (1. ile sonuncu aynı takımda); isim ve süre bir sonraki ekranda.</span></span><button class="yz-btn ana buyuk" onclick="yzSiralamadanTakim()">👥 Takımları kur ve yarıştır →</button></div>' : '')
        + (elemeVar ? '' : '<div class="yz-tk-serit" id="yz-sonuc-uzat"><span><b>➕ Tur devam mı edecek?</b><br><span class="yz-alt">Yeni seri eklenir, tablo yerinde kalır, sıradaki seri başlar.</span></span><button class="yz-btn buyuk" onclick="yzSeriUzat(1)">➕ 1 seri ekle</button></div>')
        + elemeKart
        + '<div class="yz-kart yz-tablo-kart"><div class="yz-etiket">Sıralama turu' + yzGorunumKontrolHTML(o) + '</div><div class="yz-tablo-kap">' + yzGorunumHTML(o, sira, { duzenle: true }) + '</div></div>'
        + yzOyunHattiKartHTML()
        + yzTeknikKartHTML(o, sira)
        + '<div class="yz-kart yz-tablo-kart"><div class="yz-etiket">🎯 Ok dağılımı <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· her değerden kaç ok · koyu hücre = çok</span></div><div class="yz-tablo-kap">' + yzDagilimTabloHTML(o, sira) + '</div></div>'
        + '</div>';
}

// ---------------------------------------------------------------- 📺 TV skor tablosu (sadece okur)
function yzTvAc() {
    _yz.tv = true; yzSesHazirla(); document.body.classList.add('yz-tv-acik'); document.documentElement.classList.add('yz-tv-kok');
    let el = document.getElementById('yz-tv');
    if (!el) {
        el = document.createElement('div'); el.id = 'yz-tv'; el.className = 'yz-tv'; document.body.appendChild(el);
        // Tam ekran SAYFAYA verilir (TV kutusuna değil): tam ekran öğe tarayıcının en üst katmanına çıkar ve dışındaki
        // hiçbir pencere (skor girişi, süre seçimi) z-index ne olursa olsun üstüne çıkamaz — TV'den yönetim bozuluyordu.
        try { let kok = document.documentElement; if (kok.requestFullscreen && !document.fullscreenElement) kok.requestFullscreen().catch(function () {}); } catch (e) {}
        try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { _yz.kilit = l; }).catch(function () {}); } catch (e) {}
        document.addEventListener('keydown', yzTvTus, true);
        window.addEventListener('resize', yzTvCiz);
    }
    _yz.tvHam = null; _yz.tvSon = {}; _yz.tvSayfa = 0; yzTv2Css(); yzV240CssYukle();
    clearInterval(_yz.tvSayfaZ); _yz.tvSayfaZ = setInterval(function () { if ((_yz.tvSayfaSay || 1) > 1) { _yz.tvSayfa = ((_yz.tvSayfa || 0) + 1) % _yz.tvSayfaSay; yzTvSigdir(document.getElementById('yz-tv')); } }, 9000);
    yzTvCiz();
    clearInterval(_yz.tvPoll);
    // Ortak ders senkronu yerel kaydı güncelleyince (WS ile ~1 sn) burada fark edilir; ekran sadece değişince çizilir.
    _yz.tvPoll = setInterval(function () { let h = localStorage.getItem(yzAnahtar()), im = yzOyunImza() + '|' + (typeof _kmListe !== 'undefined' ? _kmListe.length : 0); if (h !== _yz.tvHam || im !== _yz.tvOyunImza) { _yz.tvOyunImza = im; yzTvCiz(); } }, 700);
    yzTimerBaslat();
}
function yzTvKapat(tamEkranKalsin) {
    _yz.tv = false; document.body.classList.remove('yz-tv-acik'); document.documentElement.classList.remove('yz-tv-kok'); clearInterval(_yz.tvPoll); _yz.tvPoll = null; clearInterval(_yz.tvSayfaZ);
    let el = document.getElementById('yz-tv'); if (el) el.remove();
    yzTorenKapatYerel();
    try { if (!tamEkranKalsin && document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    try { if (_yz.kilit) { _yz.kilit.release(); _yz.kilit = null; } } catch (e) {}
    document.removeEventListener('keydown', yzTvTus, true); window.removeEventListener('resize', yzTvCiz);
}
// 2026-10-04 (kullanıcı: "tam ekranda bazı veriler ekrana sığmıyor, görünüm biraz at yarışı gibi"): satır yüksekliği
// tahminle (pencere yüksekliğinin %74'ü) hesaplanıyordu, başlığın gerçek boyunu bilmiyordu → 1280×720 projeksiyonda 16
// sporcunun son 2'si görünmüyordu. Artık çizimden sonra tablonun gerçek alanı ölçülür; satırlar okunaklı boyda (≥30 px)
// sığmıyorsa tablo sayfalanır ve sayfalar 9 sn'de bir döner ("Sayfa 1/2"). Renkler sakinleştirildi (yzTv2Css).
// Genişliğe sığdırma (2026-10-05): 16-20 setlik turda satır yüksekliğinden gelen yazı boyu tabloyu yana taşırıyordu
// (sağdaki TOPLAM kesiliyordu). Yükseklik ayarından sonra tablo genişliği kutuyu aşıyorsa satır boyu orantılı küçültülür.
function yzTvGenislikSigdir(el, kutu) {
    for (let i = 0; i < 8 && kutu.scrollWidth > kutu.clientWidth + 1; i++) {
        let su = parseFloat(getComputedStyle(el).getPropertyValue('--yz-satir')) || 40;
        let yeni = Math.max(20, Math.floor(su * kutu.clientWidth / kutu.scrollWidth) - (i ? 1 : 0));
        if (yeni >= su) yeni = su - 1; if (yeni < 20) break;
        el.style.setProperty('--yz-satir', yeni + 'px');
    }
}
function yzTvSigdir(el) {
    if (!el) return; let kutu = el.querySelector('.yz-tv-tablo'); if (!kutu) return;
    yzTvSigdirIc(el, kutu); yzTvGenislikSigdir(el, kutu);
}
function yzTvSigdirIc(el, kutu) {
    let satirlar = [].slice.call(kutu.querySelectorAll('tbody tr:not(.yz-ayrac)')); if (!satirlar.length) return;
    satirlar.forEach(function (tr) { tr.style.display = ''; });
    let eski = kutu.querySelector('.yz-tv-sayfa'); if (eski) eski.remove();
    let olc = function () { let e = 0; kutu.querySelectorAll('thead, .yz-grup-bas, tr.yz-ayrac').forEach(function (x) { e += x.offsetHeight; }); return e; };
    let H = kutu.clientHeight - 6, n = satirlar.length, MIN = 30, MAX = el.classList.contains('yzb') ? 110 : 84;
    let yuk = Math.floor((H - olc()) / n); el.style.setProperty('--yz-satir', Math.max(MIN, Math.min(MAX, yuk)) + 'px');
    yuk = Math.floor((H - olc()) / n); // başlık satırı yazı boyuyla değişir → bir kez daha ölç
    if (yuk >= MIN) {
        el.style.setProperty('--yz-satir', Math.min(MAX, yuk) + 'px'); _yz.tvSayfaSay = 1;
        for (let i = 0; i < 4 && kutu.scrollHeight > kutu.clientHeight + 1; i++) { yuk -= Math.ceil((kutu.scrollHeight - kutu.clientHeight) / n) || 1; el.style.setProperty('--yz-satir', Math.max(MIN, yuk) + 'px'); }
        if (kutu.scrollHeight <= kutu.clientHeight + 1) return;
    }
    // sayfala: okunaklı boyda (34 px) kaç satır sığıyorsa
    el.style.setProperty('--yz-satir', '34px');
    let sayfaBoy = Math.max(1, Math.floor((H - olc() - 26) / 34)), sayfaSay = Math.ceil(n / sayfaBoy);
    _yz.tvSayfaSay = sayfaSay; _yz.tvSayfa = (_yz.tvSayfa || 0) % sayfaSay;
    satirlar.forEach(function (tr, i) { tr.style.display = Math.floor(i / sayfaBoy) === _yz.tvSayfa ? '' : 'none'; });
    let et = document.createElement('div'); et.className = 'yz-tv-sayfa';
    et.textContent = 'Sayfa ' + (_yz.tvSayfa + 1) + ' / ' + sayfaSay + ' · ' + (_yz.tvSayfa * sayfaBoy + 1) + '–' + Math.min(n, (_yz.tvSayfa + 1) * sayfaBoy) + '. sıra · ' + n + ' sporcu';
    kutu.appendChild(et);
}
function yzTv2Css() {
    if (document.getElementById('yz-tv2-css')) return;
    let st = document.createElement('style'); st.id = 'yz-tv2-css';
    st.textContent = [
        '#yz-tv{padding:1.8vh 1.8vw;gap:1.4vh}',
        '#yz-tv .yz-tv-bas{grid-template-columns:1fr auto auto;gap:1.4vw;align-items:center}',
        '#yz-tv .yz-tv-kimlik{border-left-width:.4vw;padding-left:1.1vw;gap:.3vh}',
        '#yz-tv .yz-tv-logo{font-size:max(11px,1vw)}#yz-tv .yz-tv-ad{font-size:2.5vw}#yz-tv .yz-tv-alt{font-size:max(11px,1vw)}',
        '#yz-tv .yz-tv-gorunum{justify-content:flex-start;max-width:none;margin-top:.8vh}',
        '#yz-tv .yz-tv-seri{padding:.8vh 1.8vw;border-radius:1vw}#yz-tv .yz-tv-seri b{font-size:4.2vw}#yz-tv .yz-tv-seri-top{font-size:1.3vw}#yz-tv .yz-tv-seri-et{font-size:max(10px,.9vw)}',
        '#yz-tv .yz-sayac{min-width:13vw;padding:.8vh 1.6vw;border-radius:1vw}#yz-tv .yz-sayac-sure{font-size:4.4vw}#yz-tv .yz-sayac-alt{font-size:max(10px,.95vw)}',
        '#yz-tv .yz-tv-saat{gap:.8vh}#yz-tv .yz-tv-kontrol{max-width:48vw;flex-wrap:wrap;justify-content:flex-end;gap:.45vw}',
        '#yz-tv .yz-tv-k{font-size:max(13px,.92vw);padding:max(7px,.9vh) max(9px,.85vw);border-radius:.6vw;min-height:36px}','#yz-tv .yz-tv-yeniler{display:flex;align-items:center;gap:.8vw;flex-wrap:wrap;padding:.8vh 1.2vw;border-radius:.8vw;background:rgba(253,142,1,.14);border:1px solid rgba(253,142,1,.5);color:#FFE2C2;font-weight:800;font-size:max(13px,1vw)}','#yz-tv.kagit .yz-tv-yeniler{background:#fff4d6;border-color:#efd27c;color:#5b4300}',
        '.yz-yeniler{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
        'body .yz-tv .yz-tv-kapat{top:auto;left:auto;bottom:3px;right:6px;padding:3px 9px;font-size:11px;opacity:.35}',
        '#yz-tv .yz-tv-tablo{position:relative}',
        '#yz-tv .yz-tablo tr.p1 td.sira,#yz-tv .yz-tablo tr.p2 td.sira,#yz-tv .yz-tablo tr.p3 td.sira{background:transparent;font-weight:900}',
        '#yz-tv .yz-tablo tr.p1 td.sira{color:#fbbf24;box-shadow:inset .3vw 0 #fbbf24}#yz-tv .yz-tablo tr.p2 td.sira{color:#cbd5e1;box-shadow:inset .3vw 0 #cbd5e1}#yz-tv .yz-tablo tr.p3 td.sira{color:#f0a36b;box-shadow:inset .3vw 0 #e07a3a}',
        '#yz-tv .yz-tablo td.hr{font-size:.6em;opacity:.8}',
        '#yz-tv .yz-tablo .yari{color:#8aa2c0;font-weight:700}#yz-tv .yz-tablo th.yari{color:#6f86a6}',
        '#yz-tv .yz-tablo td.s.bos{color:#1b2b42}#yz-tv .yz-tablo .s.aktif{background:rgba(245,158,11,.09)}',
        '#yz-tv .yz-tablo .top{background:#0e1f36}#yz-tv .yz-tablo th.top{color:#e8eef7}',
        '#yz-tv .yz-tablo .tmp,#yz-tv .yz-tablo .on,#yz-tv .yz-tablo .x{font-size:.82em;color:#6f86a6}',
        '#yz-tv .yz-tablo .hdf{font-size:.78em;color:#56708f}',
        '#yz-tv .yz-tablo tbody tr:nth-child(even){background:rgba(255,255,255,.02)}',
        '#yz-tv .yz-tv-sayfa{position:absolute;right:1vw;bottom:.7vh;font-size:max(11px,.85vw);font-weight:800;color:#c9d6e8;background:#0f2440;border:1px solid #1d3354;padding:.4vh .8vw;border-radius:.6vw}'
    ].join('');
    document.head.appendChild(st);
}
function yzTvTus(e) { if (e.key === 'Escape' && document.getElementById('yz-hp-arka')) { e.preventDefault(); yzHedefKapat(); return; } if (e.key === 'Escape' && _yz.tv && _yz.tvDaha && !_yz.giris) { e.preventDefault(); yzTvDaha(false); return; } if (e.key === 'Escape' && _yz.tv && !_yz.giris) { e.preventDefault(); yzTvKapat(); } }
function yzTvCiz() {
    let el = document.getElementById('yz-tv'); if (!el) return;
    let ham = localStorage.getItem(yzAnahtar()); _yz.tvHam = ham;
    let o = yzOku(), d = o.durum;
    // 📡 v641 Yayın: bütün aşamaları kendisi çizer (dagsk-tv-yayin.js); false dönerse eski ekran + "Yayına dön"
    if (yzTvGorunum() === 'yayin') {
        if (typeof yzYayinCiz !== 'function') { yzYayinYukle(); if (!el.innerHTML) el.innerHTML = '<div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>Yayın hazırlanıyor…</div></div>'; return; }
        if (yzYayinCiz(el, o)) { yzTimerBaslat(); return; }
        setTimeout(function () { yyDonDugme(el); }, 0);
    } else if (el.classList.contains('yy-acik')) { el.classList.remove('yy-acik'); el.innerHTML = ''; }
    if (!d || !d.asama || d.asama === 'kurulum') { el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button><div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>Tur henüz başlamadı</div><small>Tablette Yarışma → Sıralama Turu → Turu başlat</small></div>'; return; }
    if (d.asama === 'eleme' || (d.asama === 'bitti' && d.ayar.dogrudan && o.eleme)) { el.innerHTML = yzTvElemeHTML(o); yzTimerBaslat(); return; }
    if (d.asama === 'tur' && yzTvGorunum() === 'perde') {
        if (typeof yzPerdeCiz === 'function') { yzPerdeCiz(el, o); yzTimerBaslat(); return; }
        if (typeof dagskEkYukle === 'function') {
            if (!el.classList.contains('yzp-yukleniyor')) { el.classList.add('yzp-yukleniyor'); el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button><div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>İki perde hazırlanıyor…</div></div>';
                dagskEkYukle(YZ_PERDE_DOSYA).then(function () { el.classList.remove('yzp-yukleniyor'); el.innerHTML = ''; _yz.tvHam = null; yzTvCiz(); }).catch(function () { el.classList.remove('yzp-yukleniyor'); try { localStorage.setItem('dag_yz_tv_gorunum', 'hatlar'); } catch (e) {} yzTvCiz(); }); }
            return;
        }
    }
    if (el.classList.contains('yzp-acik')) { el.classList.remove('yzp-acik'); el.innerHTML = ''; }
    if (d.asama === 'tur' && yzTvGorunum() === 'hatlar') {
        if (typeof yzHatlarCiz === 'function') { yzHatlarCiz(el, o); yzTimerBaslat(); return; }
        if (typeof dagskEkYukle === 'function') {
            if (!el.classList.contains('yzh-yukleniyor')) { el.classList.add('yzh-yukleniyor'); el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button><div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>Hedef hatları hazırlanıyor…</div></div>';
                dagskEkYukle(YZ_HATLAR_DOSYA).then(function () { el.classList.remove('yzh-yukleniyor'); el.innerHTML = ''; _yz.tvHam = null; yzTvCiz(); }).catch(function () { el.classList.remove('yzh-yukleniyor'); try { localStorage.setItem('dag_yz_tv_gorunum', 'tablo'); } catch (e) {} yzTvCiz(); }); }
            return;
        }
    }
    if (el.classList.contains('yzh-acik')) { el.classList.remove('yzh-acik'); el.innerHTML = ''; }
    if (d.asama === 'tur' && yzTvGorunum() === 'sahne') {
        if (typeof yzSahneCiz === 'function') { yzSahneCiz(el, o); yzTimerBaslat(); return; }
        if (typeof dagskEkYukle === 'function') {
            if (!el.classList.contains('yzs-yukleniyor')) { el.classList.add('yzs-yukleniyor'); el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button><div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>Sahne hazırlanıyor…</div></div>';
                dagskEkYukle(YZ_SAHNE_DOSYA).then(function () { el.classList.remove('yzs-yukleniyor'); el.innerHTML = ''; _yz.tvHam = null; yzTvCiz(); }).catch(function () { el.classList.remove('yzs-yukleniyor'); try { localStorage.setItem('dag_yz_tv_gorunum', 'tablo'); } catch (e) {} yzTvCiz(); }); }
            return;
        }
    }
    if (el.classList.contains('yzs-acik')) { el.classList.remove('yzs-acik'); el.innerHTML = ''; }
    if (d.asama === 'tur' && yzTvGorunum() === 'kartlar') {
        if (typeof yzKartlarCiz === 'function') { yzKartlarCiz(el, o); yzTimerBaslat(); return; }
        if (typeof dagskEkYukle === 'function') {
            if (!el.classList.contains('yzk-yukleniyor')) { el.classList.add('yzk-yukleniyor'); el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button><div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>Işıklı kartlar hazırlanıyor…</div></div>';
                dagskEkYukle(YZ_KARTLAR_DOSYA).then(function () { el.classList.remove('yzk-yukleniyor'); el.innerHTML = ''; _yz.tvHam = null; yzTvCiz(); }).catch(function () { el.classList.remove('yzk-yukleniyor'); try { localStorage.setItem('dag_yz_tv_gorunum', 'tablo'); } catch (e) {} yzTvCiz(); }); }
            return;
        }
    }
    if (el.classList.contains('yzk-acik')) { el.classList.remove('yzk-acik'); el.innerHTML = ''; }
    let f = yzFormat(d), sira = yzSiralama(o), seri = Math.min(d.seri, f.seri - 1), bitti = d.asama === 'bitti';
    el.classList.toggle('kagit', yzTvTema() === 'kagit'); yzKagitCss();
    // Yeni gelen seri skorlarını birkaç saniye vurgula
    let yeni = {}, simdi = Date.now();
    sira.forEach(function (r) { let imza = r.seriT.join(','), eski = _yz.tvSon[r.k]; if (eski && eski.imza !== imza) eski.zaman = simdi; if (!eski) _yz.tvSon[r.k] = { imza: imza, zaman: 0 }; else eski.imza = imza; if (_yz.tvSon[r.k].zaman && simdi - _yz.tvSon[r.k].zaman < 4000) yeni[r.k] = 1; });
    let bek = yzBekleyenler(o, seri).length;
    // Satır yüksekliği: tüm sporcular ekrana sığsın
    let gorN = yzGruplar(o, sira).length, n = Math.max(sira.length + (gorN - 1) * 1.6 + (yzGorunum().mod === 'gelisim' ? gorN * 0.8 : 0), 4), yuk = Math.max(28, Math.min(84, Math.floor((window.innerHeight * (bitti ? 0.6 : 0.63)) / (n + 1))));
    el.style.setProperty('--yz-satir', yuk + 'px');
    let serit = document.getElementById('yz-tv-serit'); // 🎯 hedef şeridi yeniden çizimde korunur (animasyon baştan başlamasın)
    // v571 B DÜZENİ (kullanıcı ekran fotoğrafıyla: "çok karışık bir arayüz ve çirkin" → 3 taslaktan B): solda sade tablo, sağda kontrol
    // sütunu (süre + Başlat, seri, Skor gir, sonraki seri, Mola · Oyun · Daha); geri kalan her ayar ⋯ Daha panelinde (_yz.tvDaha).
    el.classList.toggle('yzb', !bitti); yzTvBCss();
    if (!bitti) el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button>'
        + '<div class="yzb-sol"><div class="yzb-bas"><b class="yz-tv-ad">SIRALAMA TURU</b><span class="yz-tv-alt">DAĞ S.K. · ' + yzKatEtiket(d) + esc(d.ayar.mesafe) + ' · ' + f.ad + ' · ' + new Date(d.basla).toLocaleDateString('tr-TR') + '</span></div>'
        + yzYenilerHTML(o, true)
        + '<div class="yz-tv-tablo">' + yzGorunumHTML(o, sira, { hareket: true, yeni: yeni, tvGiris: true, duzenle: true, tvB: true }) + '</div>'
        + yzTvOyunSeridiHTML() + '</div>'
        + yzTvYanHTML(o, seri, bek, f)
        + yzTvDuyuruHTML(o, sira, yeni);
    else el.innerHTML = '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button>'
        + '<div class="yz-tv-bas">'
        + '<div class="yz-tv-kimlik"><div class="yz-tv-logo">DAĞ S.K.</div><div class="yz-tv-ad">' + (bitti ? 'SIRALAMA TURU · SONUÇLAR' : 'SIRALAMA TURU') + '</div><div class="yz-tv-alt">' + yzKatEtiket(d) + esc(d.ayar.mesafe) + ' · ' + f.ad + ' · ' + new Date(d.basla).toLocaleDateString('tr-TR') + '</div>' + yzGorunumKontrolHTML(o, true) + '</div>'
        + '<div class="yz-tv-seri">' + (bitti ? '<span class="yz-tv-seri-et">TUR</span><b style="font-size:3.8vw;margin-top:.6vh">BİTTİ</b><button class="yz-tv-k ana" style="margin-top:.8vh" onclick="yzTorenBaslat(true)">🏅 Tören</button>' : '<span class="yz-tv-seri-et">SERİ</span><b>' + (seri + 1) + '</b><span class="yz-tv-seri-top">/ ' + f.seri + '</span>') + (!bitti ? '<div class="yz-tv-bek">' + (bek ? bek + ' skor bekleniyor' : '✓ seri tamam') + '</div>' : '') + '</div>'
        + (bitti ? '' : '<div class="yz-tv-saat">' + yzSayacHTML(o, 'yz-tv-sayac') + yzTvKontrolHTML(o) + '</div>')
        + '</div>'
        + (bitti ? yzTvPodyumHTML(o) : '')
        + (bitti ? '' : yzYenilerHTML(o, true))
        // (v307: 'Şimdi atıyor' hedef kartları TV'den kaldırıldı — kullanıcı: "hedef 1, hedef 2 yazan yerleri kaldır, sporcuların genel puanları görünsün"; tablo yer kazandı)
        + '<div class="yz-tv-tablo">' + yzGorunumHTML(o, sira, { hareket: !bitti, yeni: yeni, tvGiris: !bitti, duzenle: true }) + '</div>'
        + yzTvOyunSeridiHTML()
        + yzTvDuyuruHTML(o, sira, yeni);
    if (serit && !bitti) { let tb = el.querySelector('.yz-tv-tablo'); (tb ? tb.parentNode : el).insertBefore(serit, tb ? tb.nextSibling : null); } else el.classList.remove('serit-var');
    yzTvSigdir(el);
    // 🎯 hedef şeridi (dagsk-tv-serit.js): okların konumu + ısı haritası, ışık sporcudan sporcuya; büyük sayaçta alt yarıyı kaplar
    if (typeof yzhsTazele === 'function') yzhsTazele(el, o, sira);
    else if (!bitti && typeof dagskEkYukle === 'function') dagskEkYukle('dagsk-tv-serit.js?v=15').then(function () { let o2 = yzOku(); if (o2.durum && o2.durum.asama === 'tur') yzhsTazele(document.getElementById('yz-tv'), o2, yzSiralama(o2)); }).catch(function () {});
    yzTorenKontrol(o);
    clearTimeout(_yz.duyuruZ); if (el.querySelector('.yz-tv-duyuru')) _yz.duyuruZ = setTimeout(function () { let e2 = document.querySelector('.yz-tv-duyuru'); if (e2) e2.classList.add('gizle'); }, 9000);
    yzTimerBaslat();
}

// ---- 🎮 Oyun hattının skorları Yarışma'da (2026-10-13, kullanıcı: "Yarışma modu bizim için çok önemli; oyun oynayanın da skoru
// Yarışma modunda görünsün, oradan bakalım ne atmış"). Oyun hattındaki her sporcunun BUGÜN attığı gerçek seriler (Oyunlar'dan
// girilenler dahil, hepsi karnede): her seri bir halka (renk = ok başı ortalama), dokununca oklar. Toplam, ok ortalaması, son seri.
// Sıralamaya KATILMAZ (format farklı: oyunda 3 ok, yarışmada 3/6) — ayrı kart. Yeni seri gelince kendini tazeler.
function yzOyunHattiSatir(s) {
    let sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad], bugun = bugunISO();
    let ser = ((sp && sp.seriler) || []).filter(function (x) { return x && x.tarih === bugun && Array.isArray(x.oklar) && x.oklar.length; }).map(function (x) {
        let oklar = x.oklar.map(function (v) { return String(v); }), puan = typeof x.puan === 'number' ? x.puan : yzTop(oklar);
        return { puan: puan, ok: oklar.length, oklar: oklar };
    });
    let toplam = ser.reduce(function (a, x) { return a + x.puan; }, 0), ok = ser.reduce(function (a, x) { return a + x.ok; }, 0);
    let on = ser.reduce(function (a, x) { return a + x.oklar.filter(function (v) { return v === 'X' || v === '10'; }).length; }, 0);
    return { s: s, seriler: ser, toplam: toplam, ok: ok, ort: ok ? toplam / ok : 0, on: on, son: ser.length ? ser[ser.length - 1].puan : null };
}
function yzOyunImza() {
    if (typeof kmKarmaMi !== 'function' || !kmKarmaMi()) return '';
    return kmOyunListe().map(function (s) { let sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad], n = ((sp && sp.seriler) || []).length; return s.ad + ':' + n; }).join('|');
}
function yzOyunHattiKartHTML() {
    if (typeof kmKarmaMi !== 'function' || !kmKarmaMi()) return '';
    let liste = kmOyunListe(); if (!liste.length) return '';
    yzOyunHattiCss(); _yz.kartOyunImza = yzOyunImza();
    let satirlar = liste.map(yzOyunHattiSatir).sort(function (a, b) { return b.ort - a.ort || b.seriler.length - a.seriler.length; });
    let govde = satirlar.map(function (r) {
        let cip = r.seriler.length ? r.seriler.map(function (x, i) { return '<span class="yz-sv ' + yzSeriBant(x.puan, x.ok) + '" title="' + (i + 1) + '. seri: ' + esc(x.oklar.join(' · ')) + '" onclick="yzOyunSeriGoster(this)">' + x.puan + '</span>'; }).join('') : '<span class="yz-alt">henüz seri yok</span>';
        return '<tr><td class="ad">' + esc(yzKisaAd(r.s.ad)) + '</td><td class="yzoh-cip">' + cip + '</td><td>' + r.seriler.length + '</td><td class="top">' + r.toplam + '</td><td>' + (r.ok ? r.ort.toFixed(2) : '·') + '</td><td>' + r.on + '</td></tr>';
    }).join('');
    return '<div class="yz-kart yz-tablo-kart" id="yz-oyun-hatti-kart"><div class="yz-etiket">🎮 Oyun hattı — bugünkü seriler <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· sıralamaya katılmaz · bir seriye dokun → oklar</span><span class="yz-etiket-btn"><button class="yz-link" onclick="kmKarmaOyunaGec()">🎮 Oyunlar\'a geç →</button></span></div>'
        + '<div class="yz-tablo-kap"><table class="yz-tablo yzoh"><thead><tr><th class="ad">SPORCU</th><th class="ad">SERİLER</th><th>SERİ</th><th class="top">TOPLAM</th><th>OK ORT.</th><th>10+X</th></tr></thead><tbody>' + govde + '</tbody></table></div>'
        + '<div class="yzoh-detay" id="yzoh-detay"></div></div>';
}
function yzOyunSeriGoster(el) {
    let d = document.getElementById('yzoh-detay'); if (!d) return;
    let t = el.getAttribute('title') || '', i = t.indexOf(':');
    d.innerHTML = '<b>' + esc(el.closest('tr').querySelector('.ad').textContent) + ' · ' + esc(t.slice(0, i)) + '</b><span>' + t.slice(i + 1).trim().split(' · ').map(function (v) { return '<i class="yz-ok ' + yzOkRenk(v) + '">' + esc(v) + '</i>'; }).join('') + '</span>';
}
function yzOyunHattiKartTazele() {
    let k = document.getElementById('yz-oyun-hatti-kart'); if (!k) return;
    if (yzOyunImza() === _yz.kartOyunImza) return;
    let yeni = yzOyunHattiKartHTML(); if (!yeni) { k.remove(); return; }
    k.outerHTML = yeni;
}
function yzOyunHattiCss() {
    if (document.getElementById('yz-oyunhatti-css')) return;
    let st = document.createElement('style'); st.id = 'yz-oyunhatti-css';
    st.textContent = '.yzoh td{vertical-align:middle}.yzoh .yzoh-cip{text-align:left;white-space:normal}.yzoh .yzoh-cip .yz-sv{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;margin:2px 3px 2px 0;border-radius:50%;font-weight:900;font-size:12px;cursor:pointer;background:rgba(127,127,127,.18)}'
        + '.yzoh .yz-sv.b10{background:#f5c518;color:#1d1a16}.yzoh .yz-sv.b9{background:#f7d955;color:#1d1a16}.yzoh .yz-sv.b8{background:#e2453c;color:#fff}.yzoh .yz-sv.b7{background:#ec7a73;color:#fff}.yzoh .yz-sv.b6{background:#3f8fd8;color:#fff}.yzoh .yz-sv.b5{background:#8bb9e6;color:#1d1a16}.yzoh .yz-sv.b0{background:#2b2a28;color:#fff}'
        + '.yzoh-detay:empty{display:none}.yzoh-detay{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:8px 10px;border-radius:12px;background:var(--bg-main);font-size:13px}.yzoh-detay span{display:flex;gap:6px}.yzoh-detay .yz-ok{width:36px;height:36px;font-size:14px;font-style:normal;margin:0}';
    document.head.appendChild(st);
}
// ---- 🎮 TV'de Oyun hattı şeridi (karma ders, 2026-10-12): Yarışma tablosunun altında, Oyun hattındaki her sporcu için
// ad · bugünkü seri sayısı · son seri · oyundaki ilerleme. Kimse Yarışma hattında değilse hiç çizilmez.
function yzTvOyunSeridiHTML() {
    if (typeof kmKarmaMi !== 'function' || !kmKarmaMi()) return '';
    let liste = kmOyunListe(); if (!liste.length) return '';
    try { kmOyunDurumEmin(); } catch (e) {}
    let bugun = bugunISO(), tema = (typeof KM_OYUN_TEMALAR !== 'undefined' && typeof _kmOyunAktifTema !== 'undefined' && KM_OYUN_TEMALAR[_kmOyunAktifTema]) || null;
    let kart = liste.map(function (s) {
        let sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad], ser = ((sp && sp.seriler) || []).filter(function (x) { return x && x.tarih === bugun; });
        let son = ser.length ? ser[ser.length - 1].puan : null, fr = 0;
        try { fr = Math.max(0, Math.min(1, kmOyunDurumAl(s.g, s.ad).frac || 0)); } catch (e) {}
        let r = yzOyunHattiSatir(s), cip = r.seriler.slice(-4).map(function (x) { return '<span class="yz-sv ' + yzSeriBant(x.puan, x.ok) + '" title="' + esc(x.oklar.join(' · ')) + '">' + x.puan + '</span>'; }).join('');
        return '<div class="yz-tvo-k"><div class="yz-tvo-ad">' + esc(yzKisaAd(s.ad)) + (r.ok ? '<em>ort. ' + r.ort.toFixed(1) + '</em>' : '') + '</div><div class="yz-tvo-bil"><span>' + ser.length + ' seri' + (r.toplam ? ' · Σ ' + r.toplam : '') + '</span>' + (son !== null && !cip ? '<b>' + son + '</b>' : '') + '</div>' + (cip ? '<div class="yz-tvo-cip">' + cip + '</div>' : '') + '<i class="yz-tvo-bar"><u style="width:' + Math.round(fr * 100) + '%"></u></i></div>';
    }).join('');
    yzTvOyunCss();
    return '<div class="yz-tvo" onclick="kmKarmaOyunaGec()" title="Oyun hattına geç"><div class="yz-tvo-bas">🎮 OYUN HATTI' + (tema ? ' · ' + esc(tema.ikon + ' ' + tema.ad) : '') + '</div><div class="yz-tvo-liste">' + kart + '</div></div>';
}
function yzTvOyunCss() {
    if (document.getElementById('yz-tvo-css')) return;
    let st = document.createElement('style'); st.id = 'yz-tvo-css';
    st.textContent = '#yz-tv .yz-tv-k.oyun{background:#7c3aed;border-color:#7c3aed;color:#fff}#yz-tv.kagit .yz-tv-k.oyun{background:#7c3aed;border-color:#7c3aed;color:#fff}#yz-tv .yz-tvo{cursor:pointer}'
        + '#yz-tv .yz-tvo-ad em{font-style:normal;font-weight:700;font-size:.72em;opacity:.7;margin-left:.5em}#yz-tv .yz-tvo-cip{display:flex;gap:.3vw}#yz-tv .yz-tvo-cip .yz-sv{min-width:0;width:2.2vw!important;height:2.2vw!important;box-shadow:none!important;border-radius:50%;font-size:max(11px,.85vw);font-weight:900;display:inline-flex;align-items:center;justify-content:center;background:rgba(255,255,255,.12)}'
        + '#yz-tv .yz-tvo{flex:none;display:flex;align-items:center;gap:1.2vw;padding:.9vh 1.2vw;border-radius:.8vw;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}'
        + '#yz-tv .yz-tvo-bas{flex:none;font-weight:900;font-size:max(11px,.85vw);letter-spacing:.12em;color:#fbbf24;writing-mode:horizontal-tb;max-width:11vw;line-height:1.25}'
        + '#yz-tv .yz-tvo-liste{flex:1;display:flex;gap:.8vw;overflow:hidden}'
        + '#yz-tv .yz-tvo-k{flex:1 1 0;min-width:0;display:flex;flex-direction:column;gap:.4vh;padding:.6vh .7vw;border-radius:.6vw;background:rgba(255,255,255,.05)}'
        + '#yz-tv .yz-tvo-ad{font-weight:900;font-size:max(12px,1.05vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '#yz-tv .yz-tvo-bil{display:flex;justify-content:space-between;align-items:baseline;font-size:max(10px,.8vw);opacity:.75}#yz-tv .yz-tvo-bil b{font-size:max(12px,1.1vw);opacity:1}'
        + '#yz-tv .yz-tvo-bar{display:block;height:.6vh;min-height:4px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}#yz-tv .yz-tvo-bar u{display:block;height:100%;background:#22c55e;border-radius:99px}'
        + '#yz-tv.kagit .yz-tvo{background:#fffdf8;border:2px solid #1d1a16}#yz-tv.kagit .yz-tvo-bas{color:#d92c20}#yz-tv.kagit .yz-tvo-k{background:#f3ecdf;color:#1d1a16}#yz-tv.kagit .yz-tvo-bar{background:#e3dccf}';
    document.head.appendChild(st);
}

// ---- 🎯 Karma dok — Oyunlar ekranının köşesinde Yarışma hattı (app.js kmKarmaDokBaslat açar). Turun anlık durumu: seri, her
// sporcunun toplamı, hedefe kalan, bu seriyi girdi mi; GİR → yarışma tuş takımı (yzGirisAc) aynı ekranda. Katlanabilir (cihazda hatırlanır).
function yzKarmaDokKur() {
    let wrap = document.getElementById('km-oyun-wrap'); if (!wrap) return;
    yzCssYukle(); yzKarmaCss();
    let el = document.getElementById('yz-karma-dok');
    if (!el || el.parentNode !== wrap) { if (el) el.remove(); el = document.createElement('div'); el.id = 'yz-karma-dok'; wrap.appendChild(el); }
    yzKarmaDokCiz(); yzTimerBaslat();
    clearInterval(_yz.karmaZ);
    _yz.karmaZ = setInterval(function () {
        if (!document.getElementById('yz-karma-dok')) { clearInterval(_yz.karmaZ); _yz.karmaZ = null; return; }
        if (yzKarmaImza() !== _yz.karmaHam || yzMolaDurum(yzOku())) yzKarmaDokCiz(); yzKarmaYer(); // molada geri sayım tıkır tıkır
    }, 1500);
}
function yzKarmaImza() { return (localStorage.getItem(yzAnahtar()) || '') + '|' + (localStorage.getItem('dag_km_hat_' + (_kmAktifKonum || 'varsayilan')) || '') + '|' + (localStorage.getItem('dagsk_karma_dok_acik') || ''); }
function yzKarmaDokAcik() { try { return localStorage.getItem('dagsk_karma_dok_acik') === '1'; } catch (e) { return false; } }
function yzKarmaDokAcKapat() { try { localStorage.setItem('dagsk_karma_dok_acik', yzKarmaDokAcik() ? '0' : '1'); } catch (e) {} yzKarmaDokCiz(); }
function yzKarmaMola(dk) { if (dk) yzMolaBaslat(dk); else yzMolaBitir(); yzKarmaDokCiz(); try { yzOyunSayacKur(); } catch (e) {} }
// skor kutusu soldaysa kapalı şerit üstüne binmesin, yanına geçsin (v646, kullanıcı fotoğrafı)
function yzKarmaYer() {
    let el = document.getElementById('yz-karma-dok'), k = document.getElementById('km-oyun-dok'); if (!el) return;
    let sol = '', alt = '';
    if (k && el.className === 'kapali' && k.offsetParent) { let a = k.getBoundingClientRect(), w = el.parentNode.getBoundingClientRect(), g = el.offsetWidth; if (a.left - w.left < 14 + g && a.bottom > w.bottom - 14 - el.offsetHeight) { if (a.right - w.left + 10 + g < w.width) sol = Math.round(a.right - w.left + 10) + 'px'; else alt = Math.round(w.bottom - a.top + 8) + 'px'; } } // telefonda yan boşluk yok: kutunun üstüne çıkar
    if (el.style.left !== sol) el.style.left = sol; if (el.style.bottom !== alt) el.style.bottom = alt;
}
function yzKarmaDokCiz() {
    let el = document.getElementById('yz-karma-dok'); if (!el) return;
    _yz.karmaHam = yzKarmaImza();
    let acik = yzKarmaDokAcik();
    let o = yzOku(), d = o.durum, liste = typeof kmYarismaListe === 'function' ? kmYarismaListe() : [];
    let tur = d && d.asama === 'tur', f = tur ? yzFormat(d) : null, seri = tur ? Math.min(d.seri, f.seri - 1) : 0, bek = tur ? yzBekleyenler(o, seri).length : 0;
    let bas = '<button class="yzk-bas" onclick="yzKarmaDokAcKapat()"><span>🎯 YARIŞMA HATTI</span>' + (tur ? '<em>Seri ' + (seri + 1) + '/' + f.seri + (bek ? ' · ' + bek + ' bekliyor' : ' · ✓') + (yzMolaDurum(o) && !yzMolaDurum(o).bitti ? ' · ☕ ' + yzMolaDurum(o).metin : '') + '</em>' : '<em>' + liste.length + ' sporcu</em>') + '<i>' + (acik ? '▾' : '▴') + '</i></button>';
    if (!acik) { el.className = 'kapali'; el.innerHTML = bas; yzKarmaYer(); return; }
    el.className = '';
    let govde;
    if (!tur) {
        govde = '<div class="yzk-bos">' + (d && d.asama === 'bitti' ? 'Tur bitti — sonuçlar Yarışma\'da.' : d && d.asama === 'eleme' ? 'Eleme maçları sürüyor.' : 'Sıralama turu henüz başlamadı.') + '</div>'
            + liste.map(function (s) { return '<div class="yzk-sat"><span class="yzk-ad">' + esc(yzKisaAd(s.ad)) + '</span></div>'; }).join('')
            + '<button class="yzk-alt" onclick="kmAracSec(\'yarisma\')">Yarışma\'yı aç →</button>';
    } else {
        govde = yzKarisikSira(d, yzSiralama(o)).map(function (r) {
            let girdi = r.seriT[seri] != null, hd = r.hedefPuan ? (r.hedefPuan - r.toplam > 0 ? '🎯 ' + (r.hedefPuan - r.toplam) + ' kaldı' : '🎯 ✓') : '';
            return '<div class="yzk-sat' + (girdi ? ' tamam' : '') + '"><span class="yzk-sira">' + yzSiraNo(d, r) + '</span>' + yzFotoYuz(r.k) + '<span class="yzk-ad">' + esc(yzKisaAd(r.ad)) + '<small>Σ ' + r.toplam + (hd ? ' · ' + hd : '') + '</small></span>'
                + '<button class="yzk-gir' + (girdi ? ' ok' : '') + '" onclick="yzGirisAc(\'' + yzEnc(r.k) + '\',' + seri + ')">' + (girdi ? r.seriT[seri] : 'GİR') + '</button></div>';
        }).join('')
            + (bek ? '' : '<button class="yzk-alt ana" onclick="yzSonrakiSeri()">' + (seri >= f.seri - 1 ? '🏁 Turu bitir' : '▶ ' + (seri + 2) + '. seriye geç') + '</button>');
    }
    let mm = yzMolaDurum(o), mola = tur ? '<div class="yzk-mola"><span>☕ Mola</span>' + (mm && !mm.bitti ? '<b>' + mm.metin + '</b><button onclick="yzMolaUzat(60);yzKarmaDokCiz()">+1 dk</button><button onclick="yzKarmaMola(0)">⏹ Bitir</button>' : [3, 5, 10].map(function (n) { return '<button onclick="yzKarmaMola(' + n + ')">' + n + ' dk</button>'; }).join('')) + '</div>' : '';
    el.innerHTML = bas + '<div class="yzk-govde">' + mola + govde + (tur ? '<button class="yzk-alt" onclick="kmKarmaYarismayaGec(true)">📺 Yarışma TV\'si</button>' : '') + '</div>';
}
function yzKarmaCss() {
    if (document.getElementById('yz-karma-css')) return;
    let st = document.createElement('style'); st.id = 'yz-karma-css';
    st.textContent = '#yz-karma-dok{position:absolute;left:14px;bottom:14px;z-index:70;width:min(300px,78vw);max-height:62%;display:flex;flex-direction:column;border-radius:16px;background:rgba(22,8,4,.93);border:1px solid rgba(253,142,1,.32);box-shadow:0 18px 50px rgba(0,0,0,.5);color:#FFF1E6;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);overflow:hidden;font-family:inherit}'
        + '#yz-karma-dok.kapali{width:auto;max-width:78vw}'
        + '.yzk-bas{display:flex;align-items:center;gap:10px;width:100%;padding:10px 14px;border:none;background:rgba(253,142,1,.12);color:#FFF1E6;font:inherit;cursor:pointer;text-align:left}'
        + '.yzk-bas span{font-weight:900;font-size:11.5px;letter-spacing:.12em;color:#FD8E01}.yzk-bas em{font-style:normal;font-size:12px;font-weight:700;opacity:.85;flex:1}.yzk-bas i{font-style:normal;opacity:.7}'
        + '.yzk-govde{overflow:auto;padding:6px;display:flex;flex-direction:column;gap:4px}'
        + '.yzk-sat{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(255,255,255,.04)}.yzk-sat.tamam{background:rgba(34,197,94,.1)}'
        + '.yzk-sira{flex:none;width:22px;text-align:center;font-weight:900;font-size:13px;color:#FD8E01}'
        + '.yzk-ad{flex:1;min-width:0;display:flex;flex-direction:column;font-weight:800;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yzk-ad small{font-size:11px;font-weight:700;opacity:.7}'
        + '.yzk-gir{flex:none;min-width:56px;min-height:38px;border-radius:10px;border:none;background:#FC5B01;color:#1A0700;font:inherit;font-weight:900;font-size:13px;cursor:pointer}.yzk-gir.ok{background:rgba(34,197,94,.22);color:#86efac}'
        + '.yzk-bos{font-size:12px;opacity:.8;padding:6px 8px}'
        + '.yzk-mola{display:flex;align-items:center;gap:6px;padding:4px 6px 8px;border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:2px}.yzk-mola span{font-weight:900;font-size:12px;flex:1}.yzk-mola b{font-variant-numeric:tabular-nums;font-size:16px}.yzk-mola button{min-height:34px;padding:0 10px;border-radius:9px;border:1px solid rgba(255,255,255,.2);background:rgba(15,76,117,.6);color:#fff;font:inherit;font-weight:800;font-size:12px;cursor:pointer}'
        + '.yzk-alt{margin-top:4px;min-height:40px;border-radius:10px;border:1px solid rgba(253,142,1,.4);background:transparent;color:#FFF1E6;font:inherit;font-weight:800;font-size:13px;cursor:pointer}.yzk-alt.ana{background:#FD8E01;color:#1A0700;border-color:#FD8E01}';
    document.head.appendChild(st);
}

// ---- ⏱ Oyunlar'da Yarışma sayacı (karma ders, 2026-10-12: "hatlar arası sıra ve süre uyumu"). Yarışma süresi işlerken oyun
// ekranının üst ortasında küçük sayaç (HATTA GEÇ / ATIŞ / SON 30 / SÜRE BİTTİ) — herkes aynı anda atar, aynı anda hedefe yürür.
// Sayaç durumu ortak kayıttan (dag_km_yarismatur_<konum>) okunur; tabletten başlatılınca oyun cihazında da görünür, düdük çalar.
function yzOyunSayacKur() {
    let wrap = document.getElementById('km-oyun-wrap'); if (!wrap) return;
    yzCssYukle(); yzOyunSayacCss();
    let kap = document.getElementById('yz-oyun-sayac-kap');
    if (!kap || kap.parentNode !== wrap) { if (kap) kap.remove(); kap = document.createElement('div'); kap.id = 'yz-oyun-sayac-kap'; kap.title = 'Yarışma hattının süresi — dokun: Yarışma TV'; kap.onclick = function () { if (typeof kmKarmaYarismayaGec === 'function') kmKarmaYarismayaGec(true); }; wrap.appendChild(kap); }
    kap.innerHTML = '<span class="yzos-et"></span>' + yzSayacHTML(yzOku(), 'yz-oyun-sayac');
    yzOyunSayacEtiket(yzOku(), yzSayacDurum(yzOku()));
    yzTimerBaslat();
}
// v397 (kullanıcı: "karmakarışık, mola çalışmıyor"): oyun ekranında ☕ mola da görünür (seri süresi işlemiyorsa);
// "SÜRE BİTTİ" 8 sn sonra kendiliğinden kalkar (eskiden bir sonraki seriye kadar köşede "SÜRE BİTTİ 0" kalıyordu).
function yzOyunSayacGor(o, s) {
    let d = o.durum; if (!d || (d.asama !== 'tur' && d.asama !== 'eleme')) return null;
    if (['hazirlik', 'atis', 'son'].indexOf(s.faz) !== -1 && o.sayac) return s;
    let m = yzMolaDurum(o);
    if (m) return m.bitti ? { faz: 'bitti', alt: 'MOLA BİTTİ', metin: 'HATTA GEL', mola: 1 } : { faz: 'mola', alt: '☕ MOLA', metin: m.metin, mola: 1 };
    if (s.faz === 'bitti' && o.sayac) { let son = o.sayac.basla + ((o.sayac.faz === 'shoot' ? 0 : (o.sayac.hazir || 0)) + (o.sayac.sure || 0)) * 1000; if (Date.now() - son < 8000) return s; }
    return null;
}
function yzOyunSayacEtiket(o, s) {
    let kap = document.getElementById('yz-oyun-sayac-kap'); if (!kap) return;
    let d = o.durum, g2 = yzOyunSayacGor(o, s), gor = !!g2;
    if (g2) { let c = document.getElementById('yz-oyun-sayac'); if (c) { c.className = 'yz-sayac ' + g2.faz; c.querySelector('.yz-sayac-alt').textContent = g2.alt; c.querySelector('.yz-sayac-sure').textContent = g2.metin; } }
    kap.style.display = gor ? '' : 'none';
    if (gor) { let w = document.getElementById('km-oyun-wrap'), sh = document.getElementById('km-oyun-sahne'); if (w && sh) { let rs = sh.getBoundingClientRect(), rw = w.getBoundingClientRect(); kap.style.top = Math.max(6, Math.round(rs.top - rw.top + 10)) + 'px'; kap.style.left = Math.max(6, Math.round(rs.left - rw.left + 10)) + 'px'; } } // sahnenin sol üst köşesi — üst çubuk ve oyunun orta HUD'u (irtifa, tur) açık kalır
    let et = kap.querySelector('.yzos-et'); if (!et || !gor) return;
    let f = d.asama === 'tur' ? yzFormat(d) : null;
    et.textContent = '🎯 YARIŞMA' + (f ? ' · SERİ ' + (Math.min(d.seri, f.seri - 1) + 1) + '/' + f.seri : ' · ELEME');
}
function yzOyunSayacCss() {
    if (document.getElementById('yz-oyun-sayac-css')) return;
    let st = document.createElement('style'); st.id = 'yz-oyun-sayac-css';
    st.textContent = '#yz-oyun-sayac-kap{position:absolute;left:10px;top:10px;z-index:75;display:flex;align-items:center;gap:10px;padding:5px 6px 5px 14px;border-radius:999px;background:rgba(22,8,4,.9);border:1px solid rgba(253,142,1,.35);box-shadow:0 10px 30px rgba(0,0,0,.45);cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'
        + '#yz-oyun-sayac-kap .yzos-et{font-weight:900;font-size:11px;letter-spacing:.12em;color:#FD8E01;white-space:nowrap}'
        + '#yz-oyun-sayac-kap .yz-sayac{min-width:0;flex-direction:row;gap:8px;padding:4px 14px;border-radius:999px}#yz-oyun-sayac-kap .yz-sayac-alt{font-size:10.5px}#yz-oyun-sayac-kap .yz-sayac-sure{font-size:24px;line-height:1}#yz-oyun-sayac-kap .yz-sayac.mola{background:#0f4c75;color:#fff}';
    document.head.appendChild(st);
}

// ---------------------------------------------------------------- 📄 PDF (native jsPDF — html2pdf bu projede boş sayfa üretiyor)
function yzPdf() {
    let o = yzOku(), d = o.durum; if (!d) return;
    try { let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; } catch (e) {}
    showToast('PDF hazırlanıyor...', 'warning');
    let f = yzFormat(d), sira = yzSiralama(o), T = _trTranslit;
    _yeniPdfAl('landscape').then(function (pdf) {
        let W = 297, H = 210, mx = 12, uw = W - mx * 2, y;
        let sabit = [{ b: '#', w: 8 }, { b: 'HEDEF', w: 12 }, { b: 'SPORCU', w: 46 }], son = [{ b: 'TOPLAM', w: 18 }, { b: '10+X', w: 12 }, { b: 'X', w: 9 }];
        let yariSut = f.yari ? 2 : 0, kalan = uw - sabit.concat(son).reduce(function (a, c) { return a + c.w; }, 0), sw = kalan / (f.seri + yariSut);
        let kolonlar = sabit.slice(); for (let i = 0; i < f.seri; i++) { kolonlar.push({ b: String(i + 1), w: sw, s: i }); if (f.yari && i === f.yari - 1) kolonlar.push({ b: '1.Y', w: sw, y: 1 }); }
        if (f.yari) kolonlar.push({ b: '2.Y', w: sw, y: 2 }); kolonlar = kolonlar.concat(son);
        y = _kurumsalBaslikCiz(pdf, mx, uw, 10, 'SIRALAMA TURU', 'Sonuç listesi  |  ' + yzKatEtiket(d, '  |  ') + d.ayar.mesafe + '  |  ' + f.ad + '  |  ' + new Date(d.basla).toLocaleDateString('tr-TR') + (d.asama === 'bitti' ? '' : '  |  ARA SONUÇ (seri ' + (Math.min(d.seri, f.seri - 1) + 1) + ')'));
        let basliklar = function () {
            pdf.setFillColor(9, 22, 43); pdf.rect(mx, y, uw, 7.5, 'F'); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7); pdf.setTextColor(203, 213, 225);
            let x = mx; kolonlar.forEach(function (c) { pdf.text(c.b, c.s != null || c.y || c.b === 'TOPLAM' || c.b === '10+X' || c.b === 'X' ? x + c.w / 2 : x + 2, y + 5, c.s != null || c.y || c.b === 'TOPLAM' || c.b === '10+X' || c.b === 'X' ? { align: 'center' } : undefined); x += c.w; });
            y += 7.5;
        };
        // v527: ekrandaki gruplama (kendi grupların / yaşa göre / yay) PDF'e de: her grup kendi başlığı ve kendi sıralamasıyla, yeni grup yeni sayfa
        let gruplar = yzGruplar(o, sira).filter(function (gr) { return gr.liste.length; });
        gruplar.forEach(function (gr, gi) {
        if (gi > 0) { pdf.addPage(); pdf.setFillColor(255, 255, 255); pdf.rect(0, 0, W, H, 'F'); y = 14; }
        if (gr.ad) { pdf.setFillColor(255, 237, 213); pdf.rect(mx, y, uw, 9, 'F'); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11); pdf.setTextColor(124, 45, 18); pdf.text(T(gr.ad.toLocaleUpperCase('tr-TR')) + '   (' + gr.liste.length + ' sporcu)', mx + 3, y + 6.2); y += 11; }
        basliklar();
        gr.liste.forEach(function (r, i) {
            if (y + 8 > H - 16) { pdf.addPage(); pdf.setFillColor(255, 255, 255); pdf.rect(0, 0, W, H, 'F'); y = 14; if (gr.ad) { pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(124, 45, 18); pdf.text(T(gr.ad.toLocaleUpperCase('tr-TR')) + ' (devam)', mx + 2, y); y += 3; } basliklar(); }
            if (r.sira <= 3 && r.toplam > 0) { pdf.setFillColor(r.sira === 1 ? 255 : r.sira === 2 ? 241 : 253, r.sira === 1 ? 247 : r.sira === 2 ? 245 : 239, r.sira === 1 ? 214 : r.sira === 2 ? 249 : 230); pdf.rect(mx, y, uw, 8, 'F'); }
            else if (i % 2 === 1) { pdf.setFillColor(248, 250, 252); pdf.rect(mx, y, uw, 8, 'F'); }
            pdf.setDrawColor(226, 232, 240); pdf.setLineWidth(0.15); pdf.line(mx, y + 8, mx + uw, y + 8);
            let x = mx;
            kolonlar.forEach(function (c) {
                let v = '', orta = true, kalin = false, boy = 8, renk = [30, 41, 59];
                if (c.b === '#') { v = String(r.sira); kalin = true; }
                else if (c.b === 'HEDEF') v = r.hedef;
                else if (c.b === 'SPORCU') { v = T(r.ad); orta = false; kalin = true; boy = 8.5; renk = [9, 22, 43]; }
                else if (c.s != null) { v = r.seriT[c.s] == null ? '-' : String(r.seriT[c.s]); boy = 7.5; renk = r.seriT[c.s] == null ? [190, 198, 210] : [51, 65, 85]; }
                else if (c.y) { v = String(c.y === 1 ? r.y1 : r.y2); boy = 7.5; kalin = true; renk = [0, 110, 125]; }
                else if (c.b === 'TOPLAM') { v = String(r.toplam); kalin = true; boy = 10; renk = [9, 22, 43]; }
                else if (c.b === '10+X') v = String(r.on); else if (c.b === 'X') v = String(r.x);
                pdf.setFont('helvetica', kalin ? 'bold' : 'normal'); pdf.setFontSize(boy); pdf.setTextColor(renk[0], renk[1], renk[2]);
                if (orta) pdf.text(v, x + c.w / 2, y + 5.4, { align: 'center' }); else { let s = v; while (s.length > 1 && pdf.getTextWidth(s) > c.w - 3) s = s.slice(0, -1); pdf.text(s, x + 2, y + 5.4); }
                x += c.w;
            });
            y += 8;
        });
        });
        _kurumsalAltBilgiCiz(pdf, W, H);
        pdf.save('Siralama_Turu_' + d.ayar.mesafe + '_' + bugunISO().replace(/-/g, '') + '.pdf');
        showToast('PDF indirildi! 📄', 'success');
    }).catch(function (e) { console.error(e); showToast('PDF oluşturulamadı.', 'error'); });
}

// ================================================================================================
// EK (2026-09-30, kullanıcı: "sıralama turları için dediklerini yap"): 🎯 kişisel hedef + tempo · 📚 geçmiş
// turlar arşivi · 🎯 ok dağılımı · 📋 sporcu raporu (ekran/WhatsApp/PDF) · ⚔️ eleme maçları (+ TV).
// Eleme maç sonuçları maç başına AYRI anahtarda ('m_<turId>_<macId>'); kim kazandı / üst tura kim geçti
// hiç kaydedilmez, her seferinde maç verisinden HESAPLANIR (iki tablet farklı maçlara aynı anda girebilir).
// ================================================================================================
const YZ_DEGERLER = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'];
function yzHpKey(id) { return 'hp_' + id; }
function yzTurTemizle(o) { Object.keys(o).forEach(function (a) { if (/^(s|m|hp|p|t)_/.test(a)) delete o[a]; }); delete o.eleme; delete o.toren; }
function yzPKey(id, k) { return 'p_' + id + '_' + k; }
// ---------------------------------------------------------------- 📱 Atış Ölçer köprüsü (2026-11-06, v380). Kullanıcı: "telefonu koluna yerleştirdim, kaç saniye kaldığını
// gösterdi ama skoru zaten genel yarışmada giriyorum; orada düzelt, hatta yarışmadaysa skor girişini de oraya ekle". Süreler sürmekte olan tura yazılır, skor iki yerden de girilir.
function yzTKey(id, k) { return 't_' + id + '_' + k; }
function yzSnYaz(ms) { return (ms / 1000).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
function yzOlcumOzet(o, k, seri) { let d = o.durum, r = d && (o[yzTKey(d.id, k)] || [])[seri]; if (!r || !r.t || !r.t.length) return null; return { t: r.t, ort: r.t.reduce(function (a, b) { return a + b; }, 0) / r.t.length }; }
function yzOlcumSatirHTML(o, k, seri) { let z = yzOlcumOzet(o, k, seri); if (!z) return ''; return '<div class="yz-olcum-satir" id="yz-olcum-satir"><b>📱 Tutuş</b><span>' + z.t.map(yzSnYaz).join(' · ') + ' sn</span><small>ort. ' + yzSnYaz(z.ort) + ' sn · Atış Ölçer</small></div>'; }
function yzOlcerKatilimci() {
    let o = yzOku(), d = o.durum; if (!d || (d.asama !== 'tur' && d.asama !== 'eleme')) return null;
    let l = d.asama === 'tur' ? d.katilimci : []; if (d.asama === 'eleme') yzElemeHesapla(o).maclar.forEach(function (m) { if (m.oynanabilir) l.push(m.a, m.b); });
    return l.map(function (k) { let i = k.indexOf('|'); return { g: k.slice(0, i), ad: k.slice(i + 1) }; });
}
function yzOlcerDurum(k) {
    let o = yzOku(), d = o.durum; if (!d) return null;
    let mesafe = parseInt(d.ayar.mesafe, 10) || 18;
    if (d.asama === 'eleme') { // sporcunun oynanabilir maçı: set = seri, 3 ok. 5 set bittiyse shoot-off masada girilir.
        let m = yzElemeHesapla(o).maclar.find(function (x) { return x.oynanabilir && (x.a === k || x.b === k); }); if (!m) return null;
        let taraf = m.a === k ? 'a' : 'b', skor = (m.setler || []).map(function (s) { return (s && s[taraf]) || null; }), i = 0; while (skor[i]) i++;
        if (i >= 5) return null;
        return { id: 'm:' + d.id + ':' + m.id, durId: d.id, mac: { macId: m.id, taraf: taraf }, tKey: yzTKey(d.id, 'm' + m.id + '_' + k), birim: 'set', etiket: m.turAd, k: k, simdi: i, toplam: 5, ok: 3, mesafe: mesafe, skor: skor };
    }
    if (d.asama !== 'tur' || d.katilimci.indexOf(k) === -1) return null;
    let f = yzFormat(d);
    return { id: d.id, durId: d.id, tKey: yzTKey(d.id, k), birim: 'seri', k: k, simdi: Math.min(d.seri, f.seri - 1), toplam: f.seri, ok: yzOkSayiK(d, k), mesafe: mesafe, skor: yzSkor(o, k) };
}
function yzOlcerYaz(b, seri, oklar) {
    yzGuncelle(function (x) { if (!x.durum || x.durum.id !== b.durId) return; let a = b.tKey, arr = (x[a] || []).slice(); while (arr.length < seri) arr.push(null); arr[seri] = oklar.length ? { t: oklar.map(function (q) { return q.t; }), s: oklar.map(function (q) { return q.s; }) } : null; x[a] = arr; });
}
// Masadan girilen serinin puanları GİRİŞ sırasıyla (kayıtta büyükten küçüğe durur; n giriş sırasını tutar). Sıra bilinmiyorsa null: yanlış eşleşmektense eşleşmesin.
function yzPuanSirali(o, k, seri) {
    let d = o.durum, s = yzSkor(o, k)[seri]; if (!d || !s) return null;
    let p = (o[yzPKey(d.id, k)] || [])[seri]; if (!p || p.length !== s.length || !p.every(function (c) { return c && c.n; })) return null;
    return s.map(function (v, i) { return { v: v, n: p[i].n }; }).sort(function (a, b) { return a.n - b.n; }).map(function (x) { return x.v; });
}
function yzOlcerPuanlar(k, id, seri) { let o = yzOku(); return o.durum && o.durum.id === id ? yzPuanSirali(o, k, seri) : null; }
// Süre + puan çiftleri [ms, puan]: Analiz grafiği ve arşiv (tut). Ok sayısı tutmayan seri sayılmaz.
function yzOlcumCiftleri(o, k) {
    let d = o && o.durum, c = []; if (!d) return c;
    (o[yzTKey(d.id, k)] || []).forEach(function (r, i) { if (!r || !r.t) return; let p = yzPuanSirali(o, k, i); if (p && p.length === r.t.length) r.t.forEach(function (ms, j) { c.push([ms, p[j] === 'X' ? 10 : p[j] === 'M' ? 0 : (parseInt(p[j], 10) || 0)]); }); });
    return c;
}
// Telefondan skor: masadaki girişle aynı yol (sıralama, ok numarası, karne). Başkası girdiyse üzerine yazmaz.
function yzOlcerSkorKaydet(b, seri, puanlar) {
    let k = b.k, o = yzOku(), d = o.durum, giris;
    if (b.mac) {
        let m = d && d.asama === 'eleme' ? yzMacBul(o, b.mac.macId) : null; if (!m || !m.oynanabilir) return { ok: false, neden: 'tur-yok' };
        if (((m.setler || [])[seri] || {})[b.mac.taraf]) return { ok: false, neden: 'dolu' };
        giris = { tip: 'set', macId: b.mac.macId, taraf: b.mac.taraf, setNo: seri, id: d.id, k: k, oklar: puanlar.slice(), duzeltme: false };
    } else {
        if (!d || d.asama !== 'tur' || d.katilimci.indexOf(k) === -1) return { ok: false, neden: 'tur-yok' };
        if (yzSkor(o, k)[seri]) return { ok: false, neden: 'dolu' };
        giris = { k: k, seri: seri, id: d.id, oklar: puanlar.slice(), okSay: puanlar.length, konumlar: puanlar.map(function () { return null; }), duzeltme: false };
    }
    let sak = _yz.siradaki; _yz.siradaki = false;
    _yz.giris = giris;
    try { yzGirisKaydet(); } finally { _yz.siradaki = sak; }
    return { ok: true };
}
function yzTarihTR(iso) { let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? m[3] + '.' + m[2] + '.' + m[1] : ''; }

// ---------------------------------------------------------------- 🎯 kişisel hedef + tempo
// ---- 🎯 hedef istatistiği (2026-09-30, kullanıcı: "ortalamaya göre alternatif sun, zor/kolay tahmini olsun, hedefe
// yaklaştıysa ya da ne kadar kaldıysa bildirsin"). Beklenen tur toplamı = kendi ok ortalaması × ok sayısı; belirsizlik =
// karnedeki serilerin seriden seriye sapması × √seri. Tutma ihtimali normal dağılımla (yaklaşık) hesaplanır.
function yzNormalCdf(z) { let t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp(-z * z / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p; }
// 2026-10-11 (kullanıcı: "ilk yarıyı tamamlayınca hedef seçtiriyorum, şu anki puan da gözüksün, tahmini hedefleri daha mantıklı yap"):
// beklenen tur toplamı artık = şu anki toplam + (bugünkü seri ortalaması geçmişle harmanlanmış) × kalan seri; belirsizlik yalnız
// kalan serilerden gelir (sdSeri × √kalan). Tur başlamadan önce (0 seri) eski hesapla aynı sonucu verir.
function yzHedefIstat(o, k, r) {
    let d = o.durum, f = yzFormat(d), bk = yzBeklenenOrt(o, k);
    if (!r) r = yzSiralama(o).find(function (x) { return x.k === k; });
    let toplam = r ? r.toplam : 0, girilen = r ? r.girilen : 0;
    if (!bk && !girilen) return null;
    let gi = k.indexOf('|'), sp = turnuvaDB[k.slice(0, gi)] && turnuvaDB[k.slice(0, gi)][k.slice(gi + 1)];
    let seriler = ((sp && sp.seriler) || []).filter(function (x) { return (x.t || 0) < d.basla && Array.isArray(x.oklar) && x.oklar.length >= 3; }).slice(-30).map(function (x) { return (x.puan || 0) / x.oklar.length * f.ok; });
    let sdSeri = 0; if (seriler.length >= 5) { let m = yzOrt(seriler); sdSeri = Math.sqrt(yzOrt(seriler.map(function (v) { return (v - m) * (v - m); }))); }
    sdSeri = Math.max(sdSeri, f.ok * 0.6); // az/tekdüze veride aşırı iyimser tahmin olmasın (6 ok → en az ~3.6 puan)
    let ort = bk ? bk.ort : toplam / (girilen * f.ok), ortSeri = ort * f.ok;
    if (girilen) { let bugun = toplam / girilen; ortSeri = bk ? (bugun * girilen + ortSeri * 2) / (girilen + 2) : bugun; }
    let kalanSeri = Math.max(0, f.seri - girilen), onc = yzOncekiler(k, d.ayar.format, d.ayar.mesafe, d.id);
    return { ort: ort, kaynak: bk ? bk.kaynak : 'bugünkü seriler', mean: toplam + ortSeri * kalanSeri, sd: Math.max(1, sdSeri * Math.sqrt(kalanSeri)), sdSeri: sdSeri, rekor: onc.length ? Math.max.apply(null, onc.map(function (x) { return x.toplam; })) : null, toplam: toplam, girilen: girilen, kalanSeri: kalanSeri, ortSeri: ortSeri };
}
function yzHedefIhtimal(ist, hedef) { return 1 - yzNormalCdf((hedef - 0.5 - ist.mean) / ist.sd); }
function yzZorluk(p) { return p >= 0.7 ? { ad: 'Kolay', cls: 'kolay', i: '🟢' } : p >= 0.35 ? { ad: 'Gerçekçi', cls: 'orta', i: '🟡' } : p >= 0.12 ? { ad: 'İddialı', cls: 'zor', i: '🟠' } : { ad: 'Çok zor', cls: 'cokzor', i: '🔴' }; }
// Öneriler tutma ihtimaline göre: Kolay ≈ %80, Gerçekçi ≈ %45, İddialı ≈ %20; hepsi şu anki toplamın üstünde ve artan sırada.
function yzHedefOneriler(ist, maks) {
    let taban = (ist.toplam || 0) + 1, r = function (v) { return Math.max(taban, Math.min(maks, Math.round(v))); };
    let l = [{ ad: 'Kolay', tur: 'kolay', i: '🟢', v: r(ist.mean - 0.84 * ist.sd) }, { ad: 'Gerçekçi', tur: 'ger', i: '🟡', v: r(ist.mean + 0.15 * ist.sd) }, { ad: 'İddialı', tur: 'iddia', i: '🔥', v: r(ist.mean + 0.84 * ist.sd) }];
    for (let j = 1; j < l.length; j++) if (l[j].v <= l[j - 1].v) l[j].v = Math.min(maks, l[j - 1].v + 1);
    if (ist.rekor && ist.rekor + 1 > l[1].v && ist.rekor + 1 <= maks && ist.rekor + 1 !== l[2].v) l.push({ ad: 'Rekor', tur: 'rekor', i: '🏆', v: ist.rekor + 1 });
    return l;
}
function yzIlkAdTR(ad) { let s = String(ad || '').trim().split(/\s+/)[0] || ''; return s.charAt(0) + s.slice(1).toLocaleLowerCase('tr'); }
function yzBuyukBas(t) { return t.charAt(0).toLocaleUpperCase('tr') + t.slice(1); }
// Koçun çocuğa söyleyeceği hırslandırıcı cümle — seçilen hedefin zorluğuna göre
function yzHedefMotive(ist, v, ad) {
    if (!ist || !v) return '';
    let ilk = yzIlkAdTR(ad), kalan = v - ist.toplam, ks = ist.kalanSeri;
    if (kalan <= 0) return '✨ ' + ilk + ' bu puanı zaten geçti — çıtayı yükseltelim mi?';
    if (!ks) return '';
    let g = Math.ceil(kalan / ks), ne = ks > 1 ? 'seri başı ' + g + ' puan' : 'son seride ' + kalan + ' puan', o2 = Math.round(ist.ortSeri), p = yzHedefIhtimal(ist, v);
    if (ist.rekor && v > ist.rekor) return '🏆 Rekor avı! ' + ist.rekor + ' puanlık rekorunu geçersen tarih yazarsın, ' + ilk + '. Gereken: ' + ne + '.';
    if (p >= 0.7) return '💪 Isınma hedefi: ' + ne + ' yeter (ortalaman ' + o2 + '). Sağlam git, sonra çıtayı yükseltiriz!';
    if (p >= 0.35) return '🎯 Tam senin seviyen, ' + ilk + '! ' + yzBuyukBas(ne) + ' — odaklan, bu hedef senin.';
    if (p >= 0.12) return '🔥 İddialı! ' + yzBuyukBas(ne) + ' lazım, ortalamanın ' + (g > o2 ? g - o2 + ' puan üstü' : 'biraz üstü') + '. Bugün parlama günü olabilir!';
    return '⚡ Çok zor: ' + ne + ' lazım. Her ok sarıya gitmeli — cesaretin var mı, ' + ilk + '?';
}
// Tur içinde hedef durumu — kalan puan, kalan seri, bugünkü form (geçmiş ortalamayla hafif harmanlanmış)
function yzHedefDurum(o, r) {
    if (!r || !r.hedefPuan) return null;
    let d = o.durum, f = yzFormat(d), kalan = r.hedefPuan - r.toplam, kalanSeri = f.seri - r.girilen, ad = yzKisaAd(r.ad);
    if (kalan <= 0) return { d: 'ulasti', i: '🎯', metin: ad + ' hedefine ulaştı! (' + r.toplam + '/' + r.hedefPuan + ')', p: 1 };
    if (kalanSeri <= 0) return { d: 'kacti', i: '·', metin: ad + ': hedefe ' + kalan + ' puan kala bitti', p: 0 };
    let ist = yzHedefIstat(o, r.k, r), ortSeri = r.girilen ? r.toplam / r.girilen : (ist ? ist.ort * f.ok : f.ok * 7);
    if (ist && r.girilen) ortSeri = (ortSeri * r.girilen + ist.ort * f.ok * 2) / (r.girilen + 2);
    let sdSeri = ist ? ist.sdSeri : f.ok * 0.6, gerekli = kalan / kalanSeri;
    let p = 1 - yzNormalCdf((kalan - 0.5 - ortSeri * kalanSeri) / (sdSeri * Math.sqrt(kalanSeri)));
    let g = Math.ceil(gerekli), o2 = Math.round(ortSeri);
    if (gerekli > f.ok * 10) return { d: 'imkansiz', i: '·', metin: ad + ': hedef bu turda yetişmez — her seriyi en iyi haline getir', p: 0 };
    if (kalan <= ortSeri) return { d: 'yakin', i: '🔥', metin: ad + ': hedefe sadece ' + kalan + ' puan! ' + (kalanSeri === 1 ? 'Son seri.' : kalanSeri + ' seri var.'), p: p };
    if (p >= 0.75) return { d: 'rahat', i: '✅', metin: ad + ': hedefe ' + kalan + ' kaldı · seri başı ' + g + ' yeter (ort. ' + o2 + ')', p: p };
    if (p >= 0.4) return { d: 'yolunda', i: '🟡', metin: ad + ': hedefe ' + kalan + ' kaldı · seri başı ' + g + ' lazım (ort. ' + o2 + ')', p: p };
    if (p >= 0.12) return { d: 'zorlasiyor', i: '⚠️', metin: ad + ': zorlaşıyor · seri başı ' + g + ' lazım (ort. ' + o2 + ')', p: p };
    return { d: 'cokzor', i: '🔴', metin: ad + ': hedef zor · seri başı ' + g + ' lazım (ort. ' + o2 + ')', p: p };
}
function yzTempoHucre(r, bitti) {
    if (bitti) {
        if (!r.hedefPuan) return '<td class="tmp bos">·</td>';
        let f = r.toplam - r.hedefPuan;
        return '<td class="tmp ' + (f >= 0 ? 'ust' : 'alt') + '" title="Hedef ' + r.hedefPuan + '">' + (f >= 0 ? '✓ +' + f : '−' + (-f)) + '<small>/' + r.hedefPuan + '</small></td>';
    }
    if (!r.hedefPuan) return r.tempo == null ? '<td class="tmp bos">·</td>' : '<td class="tmp" title="Bu tempoyla tahmini bitiş">' + r.tempo + '</td>';
    // Herkesin önünde: geride kalan kırmızı değil sakin mavi; yaklaşan turuncu/yeşil, ulaşan altın ışıltı
    let H = r.hedefPuan, ulasti = r.toplam >= H, hd = ulasti ? null : yzHedefDurum(yzOku(), r), kalan = H - r.toplam;
    let cls = ulasti ? 'ulasti' : !hd ? 'orta' : hd.p >= 0.4 ? 'ust' : hd.p >= 0.12 ? 'orta' : 'alt';
    let su = Math.min(100, r.toplam / H * 100), tah = r.tempo == null ? su : Math.min(100, r.tempo / H * 100);
    let et = ulasti ? '✓ HEDEF!' : (hd && hd.d === 'yakin' ? '🔥 ' : '') + kalan + ' kaldı';
    return '<td class="tmp hb ' + cls + '" title="' + esc((hd ? hd.metin : 'Hedef ' + H) + (r.tempo != null ? ' · bu tempoyla ' + r.tempo : '')) + '"><div class="yz-hb"><div class="yz-hb-ust"><span class="yz-hb-et">' + et + '</span><b>' + H + '</b></div><div class="yz-hb-bar"><i class="tah" style="width:' + tah.toFixed(1) + '%"></i><i class="su" style="width:' + su.toFixed(1) + '%"></i></div></div></td>';
}
function yzHedeflerAc() {
    let o = yzOku(), d = o.durum; if (!d) return;
    yzCssYukle(); yzV240CssYukle();
    let hp = o[yzHpKey(d.id)] || {}, f = yzFormat(d), maks = f.seri * f.ok * 10, sira = yzSiralama(o), rMap = {};
    sira.forEach(function (r) { rMap[r.k] = r; });
    _yz.hpIst = []; _yz.hpAd = [];
    let kartlar = d.katilimci.map(function (k, i) {
        let r = rMap[k], ist = yzHedefIstat(o, k, r), on = ist ? yzHedefOneriler(ist, maks) : [];
        _yz.hpIst[i] = ist; _yz.hpAd[i] = yzKAd(k);
        let tas = on.map(function (x) {
            let p = yzHedefIhtimal(ist, x.v), g = ist.kalanSeri ? Math.ceil((x.v - ist.toplam) / ist.kalanSeri) : 0;
            return '<button type="button" class="yzh-tas ' + x.tur + '" data-v="' + x.v + '" onclick="yzHedefSec(' + i + ',' + x.v + ')"><span>' + x.i + ' ' + x.ad + '</span><b>' + x.v + '</b><small>%' + Math.round(p * 100) + ' şans' + (ist.kalanSeri ? ' · seri ' + g : '') + '</small></button>';
        }).join('');
        let veri = ist ? ' data-kolay="' + on[0].v + '" data-ger="' + on[1].v + '" data-iddia="' + on[2].v + '" data-en="' + (ist.rekor && ist.rekor < maks ? ist.rekor + 1 : '') + '"' : '';
        return '<div class="yzh-kart" id="yzh-k-' + i + '">'
            + '<div class="yzh-bas"><span class="yzh-hdf">' + esc((d.hedefler || {})[k] || '·') + '</span><b class="yzh-ad">' + esc(yzKAd(k)) + '</b>' + (r && r.girilen ? '<span class="yzh-sira">' + r.sira + '. sırada</span>' : '') + '</div>'
            + '<div class="yzh-skor"><div><small>ŞU AN</small><b>' + (r ? r.toplam : 0) + '</b><em>' + (r ? r.girilen : 0) + '/' + f.seri + ' seri</em></div>'
            + '<div><small>BU GİDİŞLE</small><b>' + (ist ? '≈' + Math.round(ist.mean) : '—') + '</b><em>' + (ist ? 'seri ort. ' + (Math.round(ist.ortSeri * 10) / 10) : 'veri yok') + '</em></div>'
            + '<div class="yzh-hk"><small>HEDEF</small><b id="yzh-hv-' + i + '">—</b><em id="yzh-he-' + i + '">seç ya da yaz</em></div></div>'
            + '<div class="yzh-bar" title="Dolu: şu anki puan · açık: bu gidişle · sağ uç: hedef"><i class="tah" id="yzh-bt-' + i + '"></i><i class="su" id="yzh-bs-' + i + '"></i></div>'
            + (tas ? '<div class="yzh-secenek">' + tas + '</div>' : '<div class="yz-alt">Geçmiş veri yok — hedefi elle yaz.</div>')
            + '<div class="yzh-giris"><button type="button" onclick="yzHedefAdim(' + i + ',-5)">−5</button><button type="button" onclick="yzHedefAdim(' + i + ',-1)">−1</button>'
            + '<input type="number" inputmode="numeric" min="1" max="' + maks + '" id="yz-hp-' + i + '"' + veri + ' value="' + (hp[k] || '') + '" placeholder="—" aria-label="' + esc(yzKAd(k)) + ' hedef puanı" oninput="yzHedefZorlukGuncelle(' + i + ')">'
            + '<button type="button" onclick="yzHedefAdim(' + i + ',1)">+1</button><button type="button" onclick="yzHedefAdim(' + i + ',5)">+5</button><span class="yz-hp-z" id="yz-hp-z-' + i + '"></span></div>'
            + '<div class="yzh-motive" id="yzh-m-' + i + '"></div>'
            + '</div>';
    }).join('');
    let ilk = sira.length ? Math.min.apply(null, sira.map(function (r) { return r.girilen; })) : 0, kalan = f.seri - ilk;
    let alt = ilk ? ilk + '/' + f.seri + ' seri bitti · kalan ' + kalan + ' seri (' + kalan * f.ok + ' ok). Öneriler bugünkü puan + çocuğun kendi geçmişinden hesaplanır.'
        : 'Tur toplamı için hedef (' + f.seri * f.ok + ' ok, en fazla ' + maks + '). Öneriler çocuğun kendi geçmişinden hesaplanır.';
    yzHedefKapat();
    let el = document.createElement('div'); el.id = 'yz-hp-arka'; el.className = 'yzh-arka'; el.setAttribute('data-yzt', yzAnaTema());
    el.addEventListener('click', function (e) { if (e.target === el) yzHedefKapat(); });
    el.innerHTML = '<div class="yzh-pano" role="dialog" aria-label="Hedef belirle">'
        + '<div class="yzh-ust"><div><div class="yzh-baslik">🎯 Hedef belirle</div><div class="yzh-alt">' + alt + '</div></div><button type="button" class="yzh-x" onclick="yzHedefKapat()" aria-label="Kapat">✕</button></div>'
        + '<div class="yzh-toplu">Hepsine <button type="button" onclick="yzHedefToplu(\'kolay\')">🟢 Kolay</button><button type="button" onclick="yzHedefToplu(\'ger\')">🟡 Gerçekçi</button><button type="button" onclick="yzHedefToplu(\'iddia\')">🔥 İddialı</button>' + (_yz.hpIst.some(function (x) { return x && x.rekor; }) ? '<button type="button" onclick="yzHedefToplu(\'en\')">🏆 Rekor</button>' : '') + '</div>'
        + '<div class="yzh-izgara">' + kartlar + '</div>'
        + '<div class="yzh-son"><span id="yzh-say"></span><button class="yz-btn" onclick="yzHedefKapat()">İptal</button><button class="yz-btn ana buyuk" onclick="yzHedeflerKaydet()">💾 Hedefleri kaydet</button></div>'
        + '</div>';
    document.body.appendChild(el);
    d.katilimci.forEach(function (k, i) { yzHedefZorlukGuncelle(i); });
}
function yzHedefKapat() { let el = document.getElementById('yz-hp-arka'); if (el) el.remove(); }
function yzHedefSec(i, v) { let el = document.getElementById('yz-hp-' + i); if (el) { el.value = v; yzHedefZorlukGuncelle(i); } }
function yzHedefAdim(i, n) {
    let el = document.getElementById('yz-hp-' + i), ist = (_yz.hpIst || [])[i]; if (!el) return;
    let su = parseInt(el.value, 10) || (ist ? Math.round(ist.mean) : 0), maks = parseInt(el.max, 10) || 9999;
    el.value = Math.max(1, Math.min(maks, su + n)); yzHedefZorlukGuncelle(i);
}
function yzHedefToplu(tur) { document.querySelectorAll('#yz-hp-arka input[id^="yz-hp-"]').forEach(function (el) { let v = el.dataset[tur]; if (v) { el.value = v; yzHedefZorlukGuncelle(parseInt(el.id.replace('yz-hp-', ''), 10)); } }); }
function yzHedefZorlukGuncelle(i) {
    let el = document.getElementById('yz-hp-' + i), z = document.getElementById('yz-hp-z-' + i), ist = (_yz.hpIst || [])[i];
    if (!el || !z) return;
    let v = parseInt(el.value, 10) || 0, kart = document.getElementById('yzh-k-' + i), toplam = ist ? ist.toplam : 0;
    if (kart) {
        kart.classList.toggle('secili', !!v);
        kart.querySelectorAll('.yzh-tas').forEach(function (t) { t.classList.toggle('aktif', parseInt(t.dataset.v, 10) === v); });
        let hv = document.getElementById('yzh-hv-' + i), he = document.getElementById('yzh-he-' + i), m = document.getElementById('yzh-m-' + i);
        if (hv) hv.textContent = v || '—';
        if (he) he.textContent = !v ? 'seç ya da yaz' : v > toplam ? (v - toplam) + ' puan kaldı' : 'şimdiden geçti!';
        let H = Math.max(v, ist ? ist.mean : 0, toplam, 1), bs = document.getElementById('yzh-bs-' + i), bt = document.getElementById('yzh-bt-' + i);
        if (bs) bs.style.width = (toplam / H * 100).toFixed(1) + '%';
        if (bt) bt.style.width = ((ist ? Math.min(ist.mean, H) : toplam) / H * 100).toFixed(1) + '%';
        if (m) m.textContent = v ? yzHedefMotive(ist, v, (_yz.hpAd || [])[i]) : '';
    }
    let say = document.getElementById('yzh-say'); if (say) { let n = [].filter.call(document.querySelectorAll('#yz-hp-arka input[id^="yz-hp-"]'), function (x) { return parseInt(x.value, 10) > 0; }).length; say.textContent = n + ' sporcunun hedefi var'; }
    if (!v) { z.textContent = ''; z.className = 'yz-hp-z'; return; }
    if (!ist) { z.textContent = 'tahmin yok'; z.className = 'yz-hp-z'; return; }
    let p = yzHedefIhtimal(ist, v), zr = yzZorluk(p);
    z.textContent = zr.i + ' ' + zr.ad + ' · %' + Math.round(p * 100); z.className = 'yz-hp-z ' + zr.cls;
}
function yzHedeflerKaydet() {
    let d = yzOku().durum; if (!d) return;
    let f = yzFormat(d), maks = f.seri * f.ok * 10, yeni = {};
    d.katilimci.forEach(function (k, i) { let el = document.getElementById('yz-hp-' + i), v = el && parseInt(el.value, 10); if (v > 0 && v <= maks) yeni[k] = v; });
    yzHedefKapat();
    yzGuncelle(function (o) { if (o.durum && o.durum.id === d.id) o[yzHpKey(d.id)] = yeni; });
    yzCiz(); if (_yz.tv) yzTvCiz(); showToast('🎯 ' + Object.keys(yeni).length + ' sporcunun hedefi kaydedildi', 'success');
}

// ---- ⛶ Büyük sayaç (2026-10-11, kullanıcı: "sayaç için ekranı kapla/büyüt seçeneği koy, tam ekranda sayaç gözüksün, sayaç
// bitince küçülsün"). Cihaz başına ayar: açıksa süre başlayınca sayaç tüm ekranı kaplar (TV'de de), "SÜRE BİTTİ" 2.5 sn
// görünür, sonra köşeye küçülerek kapanır. Dokununca o seri için küçülür; ⛶ ile geri açılır.
function yzDevAyar() { try { return localStorage.getItem('dag_yz_dev_sayac') === '1'; } catch (e) { return false; } }
function yzDevBtnHTML() { let a = yzDevAyar(); return '<button class="yz-btn' + (a ? ' dev-acik' : '') + '" onclick="yzDevSayacDegis()" title="Süre başlayınca sayaç ekranı kaplasın, bitince küçülsün">⛶ ' + (a ? 'Büyük sayaç açık' : 'Büyük sayaç') + '</button>'; }
function yzDevSayacDegis() {
    let o = yzOku();
    if (yzDevAyar() && o.sayac && _yz.devGizle === o.sayac.basla) { _yz.devGizle = null; yzDevSayacGuncelle(o); return; }
    let v = !yzDevAyar(); try { localStorage.setItem('dag_yz_dev_sayac', v ? '1' : '0'); } catch (e) {}
    _yz.devGizle = null;
    showToast(v ? '⛶ Büyük sayaç açık — süre başlayınca üstte dev şerit olur (düğmeler altta kullanılır), bitince küçülür' : 'Büyük sayaç kapalı', 'success');
    yzCiz(); yzDevSayacGuncelle(yzOku());
}
function yzDevKucult() {
    let o = yzOku(), e = document.getElementById('yz-dev-sayac');
    _yz.devGizle = e && e.classList.contains('mola') && o.mola ? 'm' + o.mola.basla : o.sayac ? o.sayac.basla : null; yzDevSayacGuncelle(o);
}
// Büyük sayaç boyu (2026-10-26, kullanıcı: "saniyenin boyutunu ayarlayabileyim; büyük/küçük/orta, orta sabit kalsın"): cihaz başına,
// varsayılan Orta (eski boy). Küçük yatay tek satır, Büyük ekranın çoğu. Şeritteki seçiciyle değişir.
const YZ_DEV_BOYLAR = [['kucuk', 'Küçük'], ['orta', 'Orta'], ['buyuk', 'Büyük']];
function yzDevBoy() { try { let b = localStorage.getItem('dag_yz_dev_boy'); return b === 'kucuk' || b === 'buyuk' ? b : 'orta'; } catch (e) { return 'orta'; } }
function yzDevBoyUygula() { let b = yzDevBoy(), h = document.documentElement; h.classList.toggle('yz-dev-b-kucuk', b === 'kucuk'); h.classList.toggle('yz-dev-b-buyuk', b === 'buyuk'); }
function yzDevBoySec(b, e) {
    if (e) e.stopPropagation(); try { localStorage.setItem('dag_yz_dev_boy', b); } catch (x) {}
    yzDevBoyUygula(); document.querySelectorAll('#yz-dev-sayac .yz-dev-boy button').forEach(function (x) { x.classList.toggle('secili', x.getAttribute('data-b') === b); });
    // şeridin boyu değişti → TV'de tablo/hedef şeridi yeniden sığsın
    setTimeout(function () { let tv = document.getElementById('yz-tv'); if (!tv) return; yzTvSigdir(tv); if (typeof yzhsCiz === 'function' && document.getElementById('yz-tv-serit')) yzhsCiz(true); }, 450);
}
function yzDevSayacGuncelle(o, s) {
    yzV240CssYukle();
    let el = document.getElementById('yz-dev-sayac'), sy = o && o.sayac, d = o && o.durum;
    if (sy && d && !s) s = yzSayacDurum(o);
    let goster = !!(sy && d && s && yzDevAyar() && _yz.devGizle !== sy.basla && (document.getElementById('yz-sayac') || document.getElementById('yz-tv-sayac')));
    if (goster && s.faz === 'bitti') goster = Date.now() - (sy.basla + (sy.faz === 'shoot' ? sy.sure : (sy.hazir || 0) + (sy.sure || 0)) * 1000) < 2600;
    else if (goster && ['hazirlik', 'atis', 'son'].indexOf(s.faz) === -1) goster = false;
    // ☕ seri sayacı yoksa mola sayacı (⛶ ayarından bağımsız: molada herkes kalan süreyi görsün)
    let mola = !goster && d && (document.getElementById('yz-sayac') || document.getElementById('yz-tv-sayac')) ? yzMolaDurum(o) : null;
    if (mola && _yz.devGizle === 'm' + o.mola.basla) mola = null;
    if (mola) goster = true;
    if (mola && mola.bitti && _yz.ses && !_yz.calinan['mola:' + o.mola.basla]) { _yz.calinan['mola:' + o.mola.basla] = 1; if (mola.kalan > -3) yzDuduk(2); }
    yzDevBoyUygula();
    let devOnce = document.documentElement.classList.contains('yz-dev-acik');
    document.documentElement.classList.toggle('yz-dev-acik', goster); // içerik şeridin altına itilir → hiçbir düğme örtülmez
    // TV'de büyük sayaç açılıp kapanınca tablo/hedef şeridi yer değiştirir → yeniden sığdır
    if (devOnce !== goster && _yz.tv) setTimeout(function () { let tv = document.getElementById('yz-tv'); if (!tv) return; yzTvSigdir(tv); if (typeof yzhsCiz === 'function' && document.getElementById('yz-tv-serit')) yzhsCiz(true); }, 450);
    if (!goster) {
        if (el && !el.classList.contains('kucul')) { el.classList.add('kucul'); setTimeout(function () { let e2 = document.getElementById('yz-dev-sayac'); if (e2 && e2.classList.contains('kucul')) e2.remove(); }, 750); }
        return;
    }
    if (!el || el.classList.contains('kucul')) {
        if (el) el.remove();
        el = document.createElement('div'); el.id = 'yz-dev-sayac'; el.setAttribute('role', 'timer'); el.onclick = yzDevKucult;
        el.innerHTML = '<div class="yz-dev-ust"><span class="yz-dev-faz"></span><span class="yz-dev-seri"></span></div><div class="yz-dev-sure"></div><div class="yz-dev-bar"><i></i></div><div class="yz-dev-ipucu">Dokun → küçült</div><div class="yz-dev-boy" role="group" aria-label="Sayaç boyu">' + YZ_DEV_BOYLAR.map(function (b) { return '<button type="button" data-b="' + b[0] + '"' + (b[0] === yzDevBoy() ? ' class="secili"' : '') + ' onclick="yzDevBoySec(\'' + b[0] + '\', event)">' + b[1] + '</button>'; }).join('') + '</div>';
        (document.fullscreenElement && document.fullscreenElement !== document.documentElement ? document.fullscreenElement : document.body).appendChild(el);
    }
    if (mola) {
        el.className = 'mola' + (mola.bitti ? ' bitti' : '');
        el.querySelector('.yz-dev-faz').textContent = mola.bitti ? 'MOLA BİTTİ' : '☕ MOLA';
        el.querySelector('.yz-dev-sure').textContent = mola.bitti ? 'HATTA GEL' : mola.metin;
        let f0 = d.asama === 'tur' ? yzFormat(d) : null;
        el.querySelector('.yz-dev-seri').textContent = f0 && !mola.bitti ? 'SONRA ' + (Math.min(d.seri, f0.seri - 1) + 1) + '. SERİ' : '';
        el.querySelector('.yz-dev-bar i').style.width = (mola.oran * 100).toFixed(1) + '%';
        return;
    }
    el.className = s.faz;
    el.querySelector('.yz-dev-faz').textContent = s.alt;
    el.querySelector('.yz-dev-sure').textContent = s.metin;
    let f = d.asama === 'tur' ? yzFormat(d) : null;
    el.querySelector('.yz-dev-seri').textContent = f ? 'SERİ ' + (Math.min(d.seri, f.seri - 1) + 1) + '/' + f.seri : '';
    let gecen = (Date.now() - sy.basla) / 1000, oran = 0;
    if (sy.faz === 'shoot') oran = 1 - gecen / sy.sure; else if (s.faz === 'hazirlik') oran = 1 - gecen / sy.hazir; else if (s.faz !== 'bitti') oran = 1 - (gecen - sy.hazir) / sy.sure;
    el.querySelector('.yz-dev-bar i').style.width = (Math.max(0, Math.min(1, oran)) * 100).toFixed(1) + '%';
    try { yzSahneKart(el, o, d); } catch (e) { console.warn('sahne kartı', e); }
}
// 🌟 Sahne kartı (v553, kullanıcı: "saniye başlayınca sporcuların skorları tek tek gezsin ekranda, güzel bir şekilde, veli mutlu olacak şekilde").
// Büyük sayaç şeridinin sağında: hedef sırasıyla her sporcu 4,5 sn — büyük foto (izinliyse) + ad + toplam + son seriler + HEP OLUMLU bir cümle.
// Sıra yalnız ilk 3'te (madalya) ve yalnız normal sıra modunda yazılır — kimse "sonuncu" diye gösterilmez. Mola/küçük şerit/dar ekranda gizli.
const YZ_SAHNE_MS = 4500;
function yzSahneSoz(r, liste, d) {
    let l = [], dolu = r.seriT.filter(function (v) { return v != null; });
    if (!dolu.length) return ['🏹 Sahnede! Başarılar', r.hedef ? 'Hedef ' + r.hedef : ''];
    let son = -1; r.seriT.forEach(function (v, i) { if (v != null) son = i; });
    let sonP = r.seriT[son], enIyi = Math.max.apply(null, dolu);
    let seriEnIyi = liste.every(function (x) { return x.seriT[son] == null || x.seriT[son] <= sonP; });
    if (seriEnIyi && liste.filter(function (x) { return x.seriT[son] != null; }).length >= 2) l.push('🏆 ' + (son + 1) + '. serinin en iyisi!');
    if (dolu.length >= 2 && sonP === enIyi && dolu.filter(function (v) { return v === enIyi; }).length === 1) l.push('🔥 En iyi serisi: ' + sonP + '!');
    if (r.x > 0) l.push('🎯 ' + r.x + ' kez tam merkez!');
    if (r.gelisim != null && r.gelisim > 0) l.push('📈 Ortalamasının ' + r.gelisim + ' puan üstünde');
    if (yzSiraModu(d) === 'normal' && r.sira <= 3 && r.toplam > 0) l.push(['🥇', '🥈', '🥉'][r.sira - 1] + ' Şu an ' + r.sira + '. sırada');
    if (r.on > 0 && l.length < 2) l.push('💛 ' + r.on + ' ok sarıda (10/X)');
    let genel = ['💪 Harika gidiyor!', '👏 Odaklı ve sakin!', '✨ Güzel atışlar!', '🌟 Çok yakışıyor!'];
    let h = 0; for (let i = 0; i < r.k.length; i++) h = (h * 31 + r.k.charCodeAt(i)) >>> 0;
    while (l.length < 2) l.push(genel[(h + l.length) % genel.length]);
    return l.slice(0, 2);
}
function yzSahneKart(el, o, d) {
    let kap = el.querySelector('.yz-sahne:not(.gidiyor)');
    if (!d || d.asama !== 'tur' || !d.katilimci.length) { if (kap) kap.remove(); return; }
    yzSahneCss(); yzFotoCss();
    let sira = Math.floor(Date.now() / YZ_SAHNE_MS) % d.katilimci.length, k = d.katilimci[sira];
    if (kap && kap.getAttribute('data-k') === k + '#' + Math.floor(Date.now() / YZ_SAHNE_MS)) return;
    let liste = yzSiralama(o), r = liste.find(function (x) { return x.k === k; }); if (!r) return;
    let src = yzFotoSrc(k), bas = String(r.ad).trim().split(/\s+/).slice(0, 2).map(function (p) { return p.charAt(0); }).join('').toLocaleUpperCase('tr-TR');
    let soz = yzSahneSoz(r, liste, d), seriler = r.seriT.map(function (v, i) { return { v: v, i: i }; }).filter(function (x) { return x.v != null; }).slice(-5);
    let html = '<div class="yz-sahne-foto' + (src ? '' : ' bos') + '"' + (src ? ' style="background-image:url(\'' + src + '\')"' : '') + '>' + (src ? '' : esc(bas)) + '</div>'
        + '<div class="yz-sahne-yazi"><div class="yz-sahne-ad">' + esc(yzKisaAd(r.ad)) + '</div>'
        + '<div class="yz-sahne-alt">' + (r.hedef ? 'Hedef ' + esc(r.hedef) + ' · ' : '') + (r.toplam > 0 ? '<b>' + r.toplam + '</b> puan' : 'ilk seri') + '</div>'
        + (seriler.length ? '<div class="yz-sahne-seri">' + seriler.map(function (x) { return '<span title="' + (x.i + 1) + '. seri">' + x.v + '</span>'; }).join('') + '</div>' : '')
        + '<div class="yz-sahne-soz">' + soz.filter(Boolean).map(function (s) { return '<div>' + esc(s) + '</div>'; }).join('') + '</div></div>'
        + '<div class="yz-sahne-nokta">' + (sira + 1) + ' / ' + d.katilimci.length + '</div>';
    let yeni = document.createElement('div'); yeni.className = 'yz-sahne'; yeni.setAttribute('data-k', k + '#' + Math.floor(Date.now() / YZ_SAHNE_MS)); yeni.setAttribute('aria-live', 'polite'); yeni.innerHTML = html;
    if (kap) { kap.classList.add('gidiyor'); setTimeout(function () { kap.remove(); }, 450); }
    el.appendChild(yeni);
}
function yzSahneCss() {
    if (document.getElementById('yz-sahne-css')) return;
    let st = document.createElement('style'); st.id = 'yz-sahne-css';
    st.textContent = '#yz-dev-sayac .yz-sahne{position:absolute;right:2.4vw;top:50%;transform:translateY(-50%);width:min(31vw,640px);max-height:86%;display:flex;align-items:center;gap:1.6vw;padding:1.6vh 1.6vw;border-radius:26px;background:linear-gradient(135deg,rgba(255,255,255,.2),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.35);box-shadow:0 18px 50px rgba(0,0,0,.28),inset 0 1px 0 rgba(255,255,255,.35);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);color:#fff;text-align:left;pointer-events:none;animation:yzSahneGel .65s cubic-bezier(.2,.9,.25,1.15) both}'
        + '#yz-dev-sayac .yz-sahne.gidiyor{animation:yzSahneGit .42s ease-in both}'
        + '#yz-dev-sayac .yz-sahne-foto{flex:none;width:min(15vh,9vw);height:min(15vh,9vw);border-radius:50%;background:center/cover no-repeat #fde68a;display:grid;place-items:center;font:900 min(5.4vh,3.2vw)/1 Archivo,Poppins,sans-serif;color:#7c2d12;border:4px solid #fde047;box-shadow:0 0 0 6px rgba(253,224,71,.28),0 0 34px rgba(253,224,71,.55);animation:yzSahneFoto .8s .1s cubic-bezier(.2,.9,.3,1.3) both}'
        + '#yz-dev-sayac .yz-sahne-foto.bos{background:linear-gradient(135deg,#fde047,#fb923c)}'
        + '#yz-dev-sayac .yz-sahne-yazi{min-width:0;display:flex;flex-direction:column;gap:.7vh}'
        + '#yz-dev-sayac .yz-sahne-ad{font:900 min(4.6vh,2.5vw)/1.05 Archivo,Poppins,sans-serif;letter-spacing:.01em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere;text-shadow:0 2px 10px rgba(0,0,0,.25)}'
        + '#yz-dev-sayac .yz-sahne-alt{font:700 min(2.5vh,1.4vw)/1.2 Poppins,sans-serif;opacity:.92}#yz-dev-sayac .yz-sahne-alt b{font-size:1.35em;font-weight:900;color:#fef08a}'
        + '#yz-dev-sayac .yz-sahne-seri{display:flex;gap:.5vw;flex-wrap:wrap}#yz-dev-sayac .yz-sahne-seri span{min-width:2.2em;text-align:center;padding:.25em .5em;border-radius:999px;background:rgba(255,255,255,.2);font:800 min(2.2vh,1.25vw)/1.2 Poppins,sans-serif}#yz-dev-sayac .yz-sahne-seri span:last-child{background:#fef08a;color:#713f12}'
        + '#yz-dev-sayac .yz-sahne-soz{display:flex;flex-direction:column;gap:.35vh;font:800 min(2.5vh,1.45vw)/1.25 Poppins,sans-serif}#yz-dev-sayac .yz-sahne-soz div{animation:yzSahneSoz .6s both}#yz-dev-sayac .yz-sahne-soz div:nth-child(1){animation-delay:.35s}#yz-dev-sayac .yz-sahne-soz div:nth-child(2){animation-delay:.6s}'
        + '#yz-dev-sayac .yz-sahne-nokta{position:absolute;right:14px;bottom:8px;font:700 11px Poppins,sans-serif;opacity:.6}'
        + '#yz-dev-sayac.mola .yz-sahne,#yz-dev-sayac.bitti .yz-sahne,html.yz-dev-b-kucuk #yz-dev-sayac .yz-sahne{display:none}'
        + '@media (max-width:900px){#yz-dev-sayac .yz-sahne{display:none}}'
        + '@keyframes yzSahneGel{from{opacity:0;transform:translate(40px,-50%) scale(.96)}to{opacity:1;transform:translate(0,-50%) scale(1)}}'
        + '@keyframes yzSahneGit{to{opacity:0;transform:translate(-30px,-50%) scale(.97)}}'
        + '@keyframes yzSahneFoto{from{transform:scale(.6) rotate(-8deg);opacity:0}to{transform:none;opacity:1}}'
        + '@keyframes yzSahneSoz{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}'
        + '@media (prefers-reduced-motion:reduce){#yz-dev-sayac .yz-sahne,#yz-dev-sayac .yz-sahne *{animation:none!important}}';
    document.head.appendChild(st);
}

// ---- 🎨 Yarışma ekranı teması (2026-10-11, kullanıcı: "TV ekranından çıktığımızda tema cidden kötü, 3 tema sun").
// Cihaz başına; uygulamanın renk değişkenleri .yz kökünde (ve hedef panelinde) temaya göre yeniden tanımlanır.
// v479 (kullanıcı 5 temayı sevmedi; masa ekranı A seçildi): yalnız Gece (koyu) ve Gündüz (açık). Eski seçimler (dag/gece/neon) Gece'ye düşer.
const YZ_ANA_TEMALAR = [
    { id: 'komur', ad: 'Gece', acik: 'Koyu zemin, kulüp turuncusu. Salonda göz yormaz.', renk: ['#0f1012', '#17181b', '#fc5b01', '#4ade80'] },
    { id: 'kagit', ad: 'Gündüz', acik: 'Açık zemin, koyu yazı. Güneşli salonda ya da projeksiyonda.', renk: ['#f6f4ef', '#ffffff', '#e04e00', '#1d1a16'] }
];
function yzAnaTema() {
    try {
        if (!localStorage.getItem('dag_yz_tema_v2')) { localStorage.setItem('dag_yz_tema_v2', '1'); localStorage.setItem('dag_yz_ana_tema', 'komur'); } // 2026-10-27: herkes bir kez Kömür'e geçer
        let t = localStorage.getItem('dag_yz_ana_tema'); return YZ_ANA_TEMALAR.some(function (x) { return x.id === t; }) ? t : 'komur';
    } catch (e) { return 'komur'; }
}
function yzAnaTemaAc() {
    yzV240CssYukle();
    let su = yzAnaTema();
    onayIste('<div style="text-align:left"><b>🎨 Yarışma ekranı teması</b><div class="yz-alt" style="margin:4px 0 12px">Bu cihazda hatırlanır. TV ekranının görünümü ayrıdır (TV\'de ☀️/🌙).</div><div class="yzt-secici">'
        + YZ_ANA_TEMALAR.map(function (t) { return '<button type="button" class="yzt-sec' + (t.id === su ? ' aktif' : '') + '" onclick="yzAnaTemaSec(\'' + t.id + '\')"><span class="yzt-onizle" style="background:' + t.renk[0] + '"><i style="background:' + t.renk[1] + '"></i><i style="background:' + t.renk[1] + '"></i><em style="background:' + t.renk[2] + '"></em><u style="background:' + t.renk[3] + '"></u></span><b>' + (t.id === su ? '✓ ' : '') + t.ad + '</b><small>' + t.acik + '</small></button>'; }).join('')
        + '</div>'
        + '<div style="margin-top:16px"><b>📺 TV görünümü</b><div class="yz-alt" style="margin:4px 0 8px">TV ilk açıldığında İki perde gelir. Bu cihazda hatırlanır.</div><div class="yz-cipler">'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'yayin' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'yayin\')">📡 Yayın · spor yayını gibi, sporcu karakterleriyle; masa ekranı da değişir' + (typeof yeniRozet === 'function' ? yeniRozet('2027-02-05') : '') + '</button>'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'perde' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'perde\')">🎬 İki perde · süre işlerken dev sayaç, bitince puan duvarı' + (typeof yeniRozet === 'function' ? yeniRozet('2026-12-10') : '') + '</button>'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'hatlar' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'hatlar\')">🎯 Hedef hatları · her hedef bir sütun, fotoğraflı</button>'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'sahne' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'sahne\')">🎭 Sahne · son skoru gireni büyük gösterir</button>'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'kartlar' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'kartlar\')">✨ Işıklı Kartlar · ilk 4 kürsüde, herkes kart, övgüler' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</button>'
        + '<button type="button" class="yz-cip' + (yzTvGorunum() === 'tablo' ? ' aktif' : '') + '" onclick="yzTvGorunumSec(\'tablo\')">📋 Tablo · eski görünüm</button></div></div>'
        + '</div>', null);
}
function yzAnaTemaSec(id) {
    try { localStorage.setItem('dag_yz_ana_tema', id); } catch (e) {}
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    yzCiz(); let t = YZ_ANA_TEMALAR.find(function (x) { return x.id === id; }); showToast('🎨 Tema: ' + (t ? t.ad : id), 'success');
}
function yzV240CssYukle() {
    if (document.getElementById('yz-v240-css')) return;
    let st = document.createElement('style'); st.id = 'yz-v240-css';
    st.textContent = [
        // temalar
        '[data-yzt="komur"]{--bg-main:#27272c;--bg-panel:#202024;--border-color:rgba(255,255,255,.07);--text-main:#f4f4f5;--text-muted:#a1a1aa;--accent-orange:#f59e5b;--yzt-zemin:#18181b;--yzt-ana-yazi:#2a1405;--yzt-golge:none}',
        '.yz[data-yzt="komur"] .yz-sp-seri{color:#f59e5b}.yz[data-yzt="komur"] .yz-sp-hedef{background:#f59e5b;color:#2a1405}.yz[data-yzt="komur"] .yz-btn.tv{background:#323238;border-color:rgba(255,255,255,.1)}.yz[data-yzt="komur"] .yz-bar i{background:#f59e5b}.yz[data-yzt="komur"] .yz-sayac.hazir{background:#323238;color:#f4f4f5}.yz[data-yzt="komur"] .yz-bilgi{background:rgba(245,158,91,.1);border-color:rgba(245,158,91,.35);color:#fde3cf}',
        '.yz[data-yzt="komur"] .yz-btn.yesil{background:#5ec98b;border-color:#5ec98b;color:#0d2a1a}.yz[data-yzt="komur"] .yz-btn.ana{background:#f59e5b;border-color:#f59e5b;color:#2a1405}.yz[data-yzt="komur"] .yz-sp.tamam .yz-sp-seri{color:#5ec98b}',
        '[data-yzt="komur"] .yz-hp-z.kolay{color:#5ec98b}[data-yzt="komur"] .yz-hp-z.orta{color:#f1c75b}[data-yzt="komur"] .yz-hp-z.zor{color:#f59e5b}[data-yzt="komur"] .yz-hp-z.cokzor{color:#f87171}',
        '[data-yzt="dag"]{--bg-main:rgba(22,8,4,.7);--bg-panel:rgba(58,18,6,.66);--border-color:rgba(253,142,1,.18);--text-main:#FFF1E6;--text-muted:#D9AE93;--accent-orange:#FC5B01;--yzt-zemin:radial-gradient(800px 420px at 4% -10%,rgba(253,142,1,.22),transparent 60%),radial-gradient(900px 520px at 100% 0%,rgba(215,50,4,.26),transparent 62%),radial-gradient(900px 500px at 50% 120%,rgba(134,28,2,.45),transparent 60%),#160804;--yzt-ana-yazi:#1A0700;--yzt-golge:0 14px 36px rgba(20,4,0,.45)}',
        '.yz[data-yzt="dag"] .yz-sp-seri{color:#FD8E01}.yz[data-yzt="dag"] .yz-sp-hedef{background:#FC5B01;color:#1A0700}.yz[data-yzt="dag"] .yz-btn.tv{background:#D73204;border-color:#D73204}.yz[data-yzt="dag"] .yz-bar i{background:linear-gradient(90deg,#D73204,#FD8E01)}.yz[data-yzt="dag"] .yz-sayac.hazir{background:rgba(134,28,2,.55);color:#FFF1E6}.yz[data-yzt="dag"] .yz-bilgi{background:rgba(253,142,1,.14);border-color:rgba(253,142,1,.45);color:#FFE2C2}',
        '[data-yzt="dag"] .yz-hp-z.kolay{color:#4ade80}[data-yzt="dag"] .yz-hp-z.orta{color:#facc15}[data-yzt="dag"] .yz-hp-z.zor{color:#FD8E01}[data-yzt="dag"] .yz-hp-z.cokzor{color:#f87171}',
        '[data-yzt="gece"]{--bg-main:#0a1526;--bg-panel:#0e1c31;--border-color:#1d3352;--text-main:#eaf1fb;--text-muted:#8ea3bf;--accent-orange:#fbbf24;--yzt-zemin:radial-gradient(1100px 500px at 90% -20%,rgba(56,120,220,.22),transparent 60%),#060d19;--yzt-ana-yazi:#1a1203;--yzt-golge:0 10px 30px rgba(0,0,0,.35)}',
        '[data-yzt="kagit"]{--bg-main:#f3ecdf;--bg-panel:#fffdf8;--border-color:#e2d9c8;--text-main:#1d1a16;--text-muted:#6b6358;--accent-orange:#d92c20;--yzt-zemin:#f6f1e7;--yzt-ana-yazi:#fff;--yzt-golge:0 1px 0 rgba(29,26,22,.04),0 8px 24px rgba(29,26,22,.07)}',
        '[data-yzt="neon"]{--bg-main:rgba(10,4,30,.55);--bg-panel:rgba(34,14,70,.62);--border-color:rgba(34,211,238,.3);--text-main:#f6f3ff;--text-muted:#b3a6dc;--accent-orange:#22d3ee;--yzt-zemin:radial-gradient(700px 420px at 0% 0%,rgba(236,72,153,.42),transparent 62%),radial-gradient(800px 520px at 100% 10%,rgba(124,58,237,.45),transparent 62%),radial-gradient(900px 500px at 50% 120%,rgba(34,211,238,.25),transparent 60%),#0a0420;--yzt-ana-yazi:#04131a;--yzt-golge:0 0 0 1px rgba(236,72,153,.12),0 0 28px rgba(168,85,247,.22)}',
        '.yz[data-yzt="neon"] .yz-sp-seri{color:#22d3ee}.yz[data-yzt="neon"] .yz-sp.tamam .yz-sp-seri{color:#4ade80}.yz[data-yzt="neon"] .yz-bilgi{background:rgba(236,72,153,.16);border-color:rgba(236,72,153,.5);color:#fbcfe8}.yz[data-yzt="neon"] .yz-bar i{background:linear-gradient(90deg,#ec4899,#22d3ee)}.yz[data-yzt="neon"] .yz-btn.tv{background:#7c3aed;border-color:#a78bfa}',
        '.yz[data-yzt="gece"] .yz-btn.tv{background:#1d4ed8;border-color:#1d4ed8}.yz[data-yzt="gece"] .yz-sp-seri{color:#fbbf24}.yz[data-yzt="gece"] .yz-tur-bas{background:linear-gradient(180deg,#10223d,#0c1a2e);border-color:#24406a}',
        '.yz[data-yzt="kagit"] .yz-grafik-kap svg{filter:brightness(.72) saturate(1.5)}.yz[data-yzt="kagit"] .yz-btn.tv{background:#1d1a16;border-color:#1d1a16;color:#fff}.yz[data-yzt="kagit"] .yz-btn.tv *{color:#fff}',
        '.yz[data-yzt]{background:var(--yzt-zemin);color:var(--text-main);border-radius:22px;padding:16px;min-height:calc(100vh - 140px)}',
        '.yz[data-yzt] .yz-kart,.yz[data-yzt] .yz-tur-bas,.yz[data-yzt] .yz-hedef{box-shadow:var(--yzt-golge)}',
        '.yz[data-yzt="neon"] .yz-kart,.yz[data-yzt="neon"] .yz-tur-bas,.yz[data-yzt="neon"] .yz-hedef{-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}',
        '.yz[data-yzt="neon"] .yz-sp-seri{text-shadow:0 0 14px rgba(34,211,238,.55)}.yz[data-yzt="neon"] .yz-seri-no b{text-shadow:0 0 22px rgba(244,114,182,.45)}',
        '[data-yzt] .yz-btn.ana,[data-yzt] .yz-cip.aktif{color:var(--yzt-ana-yazi)}',
        '.yz[data-yzt] .yz-sp-hedef{background:var(--text-main);color:var(--bg-main)}.yz[data-yzt="neon"] .yz-sp-hedef{background:#22d3ee;color:#04131a}',
        '.yz[data-yzt] .yz-seri-no b{font-family:Archivo,Poppins,sans-serif;font-size:46px}',
        '.yz[data-yzt="gece"] .yz-sayac.hazir{background:#14243d;color:#eaf1fb}.yz[data-yzt="kagit"] .yz-sayac.hazir{background:#e8e0d0;color:#1d1a16}.yz[data-yzt="neon"] .yz-sayac.hazir{background:rgba(34,211,238,.12);color:#cffafe;box-shadow:inset 0 0 0 1px rgba(34,211,238,.35)}',
        '.yz[data-yzt="kagit"] .yz-bilgi{background:#fff4d6;border-color:#efd27c;color:#5b4300}',
        '.yz[data-yzt="kagit"] .yz-sp.tamam{background:#ecf8ef}',
        '.yz-btn.dev-acik{background:var(--accent-orange);border-color:var(--accent-orange);color:var(--yzt-ana-yazi,#1a0d05)}',
        '.yzt-secici{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}',
        '.yzt-sec{display:flex;flex-direction:column;gap:6px;text-align:left;padding:8px;border-radius:16px;border:2px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;cursor:pointer}.yzt-sec.aktif{border-color:var(--accent-orange)}.yzt-sec:focus-visible{outline:2px solid var(--accent-orange);outline-offset:2px}',
        '.yzt-sec b{font-size:14px;font-weight:900}.yzt-sec small{font-size:11.5px;color:var(--text-muted);line-height:1.35}',
        '.yzt-onizle{position:relative;display:block;height:86px;border-radius:10px;overflow:hidden}',
        '.yzt-onizle i{position:absolute;left:8%;right:8%;height:26%;border-radius:6px}.yzt-onizle i:first-child{top:12%}.yzt-onizle i:nth-child(2){top:48%;right:42%}',
        '.yzt-onizle em{position:absolute;right:8%;top:48%;width:28%;height:26%;border-radius:6px}.yzt-onizle u{position:absolute;left:13%;top:21%;width:34%;height:8%;border-radius:4px;opacity:.85}',
        // hedef paneli
        '.yzh-arka{position:fixed;inset:0;z-index:32400;background:rgba(5,8,15,.62);-webkit-backdrop-filter:blur(5px);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;padding:16px}',
        '.yzh-pano{width:min(1200px,100%);max-height:100%;display:flex;flex-direction:column;background:var(--yzt-zemin,var(--bg-main));color:var(--text-main);border:1px solid var(--border-color);border-radius:24px;box-shadow:0 30px 90px rgba(0,0,0,.5);overflow:hidden}',
        '.yzh-ust{display:flex;gap:16px;align-items:flex-start;padding:18px 20px 10px}',
        '.yzh-baslik{font-family:Archivo,Poppins,sans-serif;font-size:26px;font-weight:900;letter-spacing:-.01em}',
        '.yzh-alt{font-size:13px;color:var(--text-muted);margin-top:2px;line-height:1.45}',
        '.yzh-x{margin-left:auto;width:44px;height:44px;border-radius:14px;border:1px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);font-size:18px;cursor:pointer;flex:none}',
        '.yzh-toplu{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:0 20px 12px;font-size:11px;font-weight:900;color:var(--text-muted);text-transform:uppercase;letter-spacing:.1em}',
        '.yzh-toplu button{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);font:inherit;font-size:12.5px;font-weight:800;letter-spacing:0;text-transform:none;cursor:pointer}',
        '.yzh-izgara{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px;padding:4px 20px 16px;align-content:start}',
        '.yzh-kart{background:var(--bg-panel);border:1.5px solid var(--border-color);border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:var(--yzt-golge,none);transition:border-color .2s}',
        '.yzh-kart.secili{border-color:color-mix(in srgb,var(--accent-orange) 55%,var(--border-color))}',
        '.yzh-bas{display:flex;align-items:center;gap:10px}.yzh-hdf{display:inline-flex;align-items:center;justify-content:center;min-width:36px;height:30px;padding:0 6px;border-radius:9px;background:var(--text-main);color:var(--bg-panel);font-weight:900;font-size:13px}',
        '.yzh-ad{font-size:16px;font-weight:900;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yzh-sira{font-size:11.5px;font-weight:900;color:var(--text-muted);border:1px solid var(--border-color);border-radius:999px;padding:3px 9px;white-space:nowrap}',
        '.yzh-skor{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}',
        '.yzh-skor>div{display:flex;flex-direction:column;gap:1px;padding:8px 10px;border-radius:14px;background:var(--bg-main);min-width:0}',
        '.yzh-skor small{font-size:9.5px;font-weight:900;letter-spacing:.12em;color:var(--text-muted)}.yzh-skor b{font-family:Archivo,Poppins,sans-serif;font-size:28px;font-weight:900;line-height:1.05;font-variant-numeric:tabular-nums}.yzh-skor em{font-style:normal;font-size:11px;color:var(--text-muted);font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.yzh-skor .yzh-hk{background:color-mix(in srgb,var(--accent-orange) 15%,var(--bg-main))}.yzh-skor .yzh-hk b{color:var(--accent-orange)}',
        '.yzh-bar{position:relative;height:10px;border-radius:99px;background:var(--bg-main);overflow:hidden}.yzh-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;transition:width .35s}.yzh-bar i.tah{background:color-mix(in srgb,var(--accent-orange) 30%,transparent)}.yzh-bar i.su{background:var(--accent-orange)}',
        '.yzh-secenek{display:grid;grid-template-columns:repeat(auto-fit,minmax(68px,1fr));gap:6px}',
        '.yzh-tas{display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:8px 10px;border-radius:14px;border:1.5px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;cursor:pointer;text-align:left;transition:border-color .15s,background .15s}',
        '.yzh-tas span{font-size:11px;font-weight:800;color:var(--text-muted);white-space:nowrap}.yzh-tas b{font-family:Archivo,Poppins,sans-serif;font-size:22px;font-weight:900;line-height:1.1;font-variant-numeric:tabular-nums}.yzh-tas small{font-size:10.5px;font-weight:700;color:var(--text-muted);white-space:nowrap}',
        '.yzh-tas.kolay.aktif{border-color:#22c55e;background:color-mix(in srgb,#22c55e 15%,transparent)}.yzh-tas.ger.aktif{border-color:#eab308;background:color-mix(in srgb,#eab308 17%,transparent)}.yzh-tas.iddia.aktif{border-color:#f97316;background:color-mix(in srgb,#f97316 17%,transparent)}.yzh-tas.rekor.aktif{border-color:#a855f7;background:color-mix(in srgb,#a855f7 17%,transparent)}',
        '.yzh-giris{display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
        '.yzh-giris button{width:44px;height:44px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-size:13px;font-weight:900;cursor:pointer;flex:none}',
        '.yzh-giris input{width:92px;height:44px;border-radius:12px;border:1.5px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-family:Archivo,Poppins,sans-serif;font-size:22px;font-weight:900;text-align:center;-moz-appearance:textfield;appearance:textfield}',
        '.yzh-giris input::-webkit-outer-spin-button,.yzh-giris input::-webkit-inner-spin-button{-webkit-appearance:none;margin:0}.yzh-giris input:focus{outline:none;border-color:var(--accent-orange)}',
        '.yzh-giris .yz-hp-z{margin-left:auto;font-size:12px;font-weight:900;padding:5px 10px;border-radius:999px;background:var(--bg-main);white-space:nowrap}.yzh-giris .yz-hp-z:empty{display:none}',
        '.yzh-arka .yz-hp-z.kolay{color:#16a34a}.yzh-arka .yz-hp-z.orta{color:#ca8a04}.yzh-arka .yz-hp-z.zor{color:#ea580c}.yzh-arka .yz-hp-z.cokzor{color:#dc2626}',
        '[data-yzt="gece"] .yz-hp-z.kolay,[data-yzt="neon"] .yz-hp-z.kolay{color:#4ade80}[data-yzt="gece"] .yz-hp-z.orta,[data-yzt="neon"] .yz-hp-z.orta{color:#facc15}[data-yzt="gece"] .yz-hp-z.zor,[data-yzt="neon"] .yz-hp-z.zor{color:#fb923c}[data-yzt="gece"] .yz-hp-z.cokzor,[data-yzt="neon"] .yz-hp-z.cokzor{color:#f87171}',
        '.yzh-motive{font-size:13.5px;font-weight:700;line-height:1.45;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--accent-orange) 10%,transparent)}.yzh-motive:empty{display:none}',
        '.yzh-son{display:flex;gap:10px;justify-content:flex-end;align-items:center;padding:12px 20px;border-top:1px solid var(--border-color);background:var(--bg-panel)}.yzh-son span{margin-right:auto;font-size:13px;color:var(--text-muted);font-weight:700}',
        '@media (max-width:600px){.yzh-arka{padding:0}.yzh-pano{border-radius:0;height:100%}.yzh-izgara{grid-template-columns:1fr;padding:4px 12px 12px}.yzh-ust{padding:14px 12px 8px}.yzh-toplu{padding:0 12px 10px}.yzh-baslik{font-size:21px}.yzh-son{padding:10px 12px}}',
        // Tam ekranda tamEkranKatmanlariTasi() onay penceresini body'den <html>'e taşıyor → "body.yz-tv-acik #onay-modal" eşleşmiyor,
        // pencere (31000) TV'nin (31500) ALTINDA kalıyordu: TV'de süre menüsü, "sonraki seri" onayı vb. görünmüyordu.
        'html.yz-tv-kok #onay-modal{z-index:32500!important}',
        // tablo / TV hedef göstergesi
        '.yz-tablo td.tmp.hb{padding-left:.4em;padding-right:.4em}',
        '.yz-hb{display:flex;flex-direction:column;gap:.2em;min-width:5.6em}',
        '.yz-hb-ust{display:flex;align-items:baseline;justify-content:space-between;gap:.5em;line-height:1}',
        '.yz-hb-et{font-size:.62em;font-weight:800;white-space:nowrap}.yz-hb-ust b{font-size:.95em;font-weight:900;white-space:nowrap}.yz-hb-ust b::before{content:"🎯";font-size:.6em;margin-right:.18em;vertical-align:.18em}',
        '.yz-hb-bar{position:relative;height:.34em;min-height:5px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden}.yz-hb-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.yz-hb-bar i.tah{opacity:.32}',
        'td.hb.ust .yz-hb-bar i{background:#22c55e}td.hb.ust .yz-hb-et{color:#16a34a}',
        'td.hb.orta .yz-hb-bar i{background:#f59e0b}td.hb.orta .yz-hb-et{color:#d97706}',
        'td.hb.alt .yz-hb-bar i{background:#60a5fa}td.hb.alt .yz-hb-et{color:#3b82f6}',
        'td.hb.ulasti .yz-hb-bar i{background:linear-gradient(90deg,#f5c518,#fff3b0,#f5c518);background-size:200% 100%;animation:yzHbParla 1.6s linear infinite}td.hb.ulasti .yz-hb-et{color:#c99a06}',
        '@keyframes yzHbParla{to{background-position:-200% 0}}',
        '.yz .yz-tablo td.hb b{color:var(--text-main)}#yz-tv .yz-tablo td.hb b{color:#e8eef7}#yz-tv.kagit .yz-tablo td.hb b{color:#1d1a16}',
        '#yz-tv:not(.kagit) td.hb.ust .yz-hb-et{color:#4ade80}#yz-tv:not(.kagit) td.hb.orta .yz-hb-et{color:#fbbf24}#yz-tv:not(.kagit) td.hb.alt .yz-hb-et{color:#93c5fd}#yz-tv:not(.kagit) td.hb.ulasti .yz-hb-et{color:#fde047}',
        '#yz-tv .yz-tablo td.tmp.hb{font-size:.9em}',
        // TV Kapat: sağ altta, her zaman görünür, kendi şeridinde
        'body #yz-tv.yz-tv{padding-bottom:calc(1.8vh + 48px)}',
        'body #yz-tv.yz-tv .yz-tv-kapat{top:auto;left:auto;bottom:1.1vh;right:1.4vw;opacity:1;z-index:40;padding:9px 20px;font-size:15px;font-weight:900;border-radius:999px;background:#1d1a16;color:#fff;border:2px solid #1d1a16;box-shadow:0 8px 22px rgba(0,0,0,.28);cursor:pointer}',
        'body #yz-tv.yz-tv:not(.kagit) .yz-tv-kapat{background:#e8eef7;color:#0b1220;border-color:#e8eef7}',
        '#yz-tv .yz-tv-k.dev-acik{background:#fbbf24;border-color:#fbbf24;color:#1a1203}',
        // ⛶ büyük sayaç
        // 2026-10-15 (kullanıcı: "Yarışma'da kapat düğmesi ve birkaç işlem çalışmıyor"): sayaç tüm ekranı kaplayıp altındaki düğmeleri
        // örtüyordu (ilk dokunuş yalnız küçültüyordu). Artık üstte büyük bir şerit: rakamlar yine dev, tablo ve düğmeler altta kullanılır.
        '#yz-dev-sayac{position:fixed;left:0;right:0;top:0;height:40vh;z-index:31900;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.4vh;box-shadow:0 10px 40px rgba(0,0,0,.45);border-radius:0 0 22px 22px;color:#fff;background:#15803d;font-family:Archivo,Poppins,sans-serif;cursor:pointer;user-select:none;-webkit-user-select:none;transform-origin:calc(100% - 10vw) 8vh;transition:transform .7s cubic-bezier(.6,0,.3,1),opacity .7s,background .35s;animation:yzDevGir .55s cubic-bezier(.2,.8,.2,1)}',
        '#yz-dev-sayac.hazirlik,#yz-dev-sayac.bitti{background:#c81e1e}#yz-dev-sayac.son{background:#facc15;color:#1a1a1a}',
        '#yz-dev-sayac.kucul{transform:scale(.08);opacity:0;pointer-events:none}',
        '@keyframes yzDevGir{from{transform:scale(.08);opacity:0}}',
        '.yz-dev-ust{display:flex;gap:2.4vw;align-items:center;font-size:max(16px,min(2.4vw,4vh));font-weight:900;letter-spacing:.14em}.yz-dev-seri{opacity:.7}.yz-dev-seri:empty{display:none}',
        'body.yz-tv-acik #yz-dev-sayac,#yz-tv #yz-dev-sayac{height:50vh}',
        'html.yz-dev-acik{--yz-dev-h:40vh}html.yz-dev-acik.yz-tv-kok{--yz-dev-h:50vh}',
        'html.yz-dev-acik #km-icerik{padding-top:calc(var(--yz-dev-h) + 8px)!important;transition:padding-top .4s}html.yz-dev-acik #yz-tv.yz-tv{padding-top:calc(var(--yz-dev-h) + 1.2vh)!important}',
        '.yz-dev-sure{font-size:min(28vh,30vw);font-weight:900;line-height:.82;font-variant-numeric:tabular-nums;letter-spacing:-.03em}',
        'body.yz-tv-acik .yz-dev-sure,#yz-tv ~ #yz-dev-sayac .yz-dev-sure{font-size:min(40vh,34vw)}#yz-dev-sayac.bitti .yz-dev-sure{font-size:min(16vh,18vw)}',
        '.yz-dev-bar{width:min(80vw,1400px);height:1.6vh;min-height:10px;border-radius:99px;background:rgba(0,0,0,.22);overflow:hidden}.yz-dev-bar i{display:block;height:100%;background:currentColor;border-radius:99px;transition:width .25s linear}',
        '.yz-dev-ipucu{font-size:max(12px,1.1vw);font-weight:800;opacity:.6;letter-spacing:.06em}',
        '#yz-dev-sayac.son .yz-dev-sure{animation:yzDevNabiz 1s ease-in-out infinite}@keyframes yzDevNabiz{50%{transform:scale(1.04)}}',
        // ☕ mola rengi + boy seçici (Küçük / Orta / Büyük; Orta = eski boy)
        '#yz-dev-sayac.mola{background:#0f4c75;color:#fff}#yz-dev-sayac.mola.bitti{background:#c81e1e}',
        'html.yz-dev-acik #yz-dev-sayac{height:var(--yz-dev-h)}',
        'html.yz-dev-acik.yz-dev-b-kucuk{--yz-dev-h:24vh}html.yz-dev-acik.yz-dev-b-buyuk{--yz-dev-h:58vh}html.yz-dev-acik.yz-tv-kok.yz-dev-b-kucuk{--yz-dev-h:28vh}html.yz-dev-acik.yz-tv-kok.yz-dev-b-buyuk{--yz-dev-h:68vh}',
        'html.yz-dev-acik #yz-dev-sayac .yz-dev-sure{font-size:min(calc(var(--yz-dev-h) * .68),34vw)!important}html.yz-dev-acik #yz-dev-sayac.bitti .yz-dev-sure{font-size:min(calc(var(--yz-dev-h) * .36),18vw)!important}',
        'html.yz-dev-b-kucuk #yz-dev-sayac{flex-direction:row;gap:4vw}html.yz-dev-b-kucuk .yz-dev-ust{flex-direction:column;gap:.6vh;align-items:flex-end}html.yz-dev-b-kucuk .yz-dev-ipucu{display:none}',
        'html.yz-dev-acik.yz-dev-b-kucuk #yz-dev-sayac .yz-dev-sure{font-size:min(calc(var(--yz-dev-h) * .78),26vw)!important}html.yz-dev-b-kucuk .yz-dev-bar{position:absolute;left:10vw;right:10vw;bottom:1.4vh;width:auto;height:1.1vh}',
        '.yz-dev-boy{position:absolute;right:max(10px,1.2vw);bottom:max(8px,1.4vh);display:flex;gap:2px;padding:3px;border-radius:99px;background:rgba(0,0,0,.25)}html.yz-dev-b-kucuk .yz-dev-boy{bottom:auto;top:max(8px,1.4vh)}',
        '.yz-dev-boy button{font-family:inherit;font-weight:800;font-size:max(12px,.85vw);line-height:1;color:inherit;background:transparent;border:0;border-radius:99px;padding:max(6px,.7vh) max(10px,.9vw);cursor:pointer;opacity:.8;min-height:30px}.yz-dev-boy button.secili{background:rgba(255,255,255,.92);color:#1a1a1a;opacity:1}',
        '#yz-dev-sayac.son .yz-dev-boy button.secili{background:#1a1a1a;color:#facc15}',
        '@media (prefers-reduced-motion:reduce){#yz-dev-sayac,#yz-dev-sayac .yz-dev-sure{transition:none;animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
}
// ---------------------------------------------------------------- 📚 geçmiş turlar (tüm cihazlar: /api/meta/yz_arsiv, id ile birleşir)
function yzArsivOku() { try { return JSON.parse(localStorage.getItem('dag_yz_arsiv') || '[]') || []; } catch (e) { return []; } }
function yzArsivBirlestir(a, b) {
    let m = {}; (a || []).concat(b || []).forEach(function (r) { if (r && r.id && (!m[r.id] || (r.g || 0) >= (m[r.id].g || 0))) m[r.id] = r; });
    let l = Object.values(m).sort(function (x, y) { return (x.t || 0) - (y.t || 0); }).slice(-80);
    // 📊 Sporcu Analizi ısı haritası için okların konumu yalnız son 10 turda tutulur (meta boyutu küçük kalsın)
    return l.map(function (r, i) { if (i >= l.length - 10 || !(r.sporcular || []).some(function (x) { return x.kon || x.okd; })) return r; return Object.assign({}, r, { sporcular: r.sporcular.map(function (x) { let y = Object.assign({}, x); delete y.kon; delete y.okd; return y; }) }); });
}
function yzArsivCek(sonra) {
    fetch('/api/meta/yz_arsiv').then(function (r) { return r.json(); }).then(function (d) {
        let uzak = []; try { uzak = d && d.value ? JSON.parse(d.value) : []; } catch (e) {}
        let once = JSON.stringify(yzArsivOku()), tum = yzArsivBirlestir(yzArsivOku(), uzak);
        try { localStorage.setItem('dag_yz_arsiv', JSON.stringify(tum)); } catch (e) {}
        if (JSON.stringify(tum) !== once && sonra) sonra();
    }).catch(function () {});
}
function yzArsivYaz(kayit) {
    try { localStorage.setItem('dag_yz_arsiv', JSON.stringify(yzArsivBirlestir(yzArsivOku(), [kayit]))); } catch (e) {}
    fetch('/api/meta/yz_arsiv').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (d) {
        let uzak = []; try { uzak = d && d.value ? JSON.parse(d.value) : []; } catch (e) {}
        let tum = yzArsivBirlestir(uzak, yzArsivOku());
        try { localStorage.setItem('dag_yz_arsiv', JSON.stringify(tum)); } catch (e) {}
        return fetch('/api/meta/yz_arsiv', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ value: JSON.stringify(tum) }) });
    }).catch(function () {});
}
function yzArsivKaydet(o) {
    let d = o && o.durum; if (!d) return;
    let sira = yzSiralama(o), el = o.eleme && o.eleme.id === d.id ? yzElemeHesapla(o) : null;
    yzArsivYaz({ id: d.id, pg: d.programGrup || undefined, lig: !!d.ayar.lig, t: d.basla, g: Date.now(), tarih: bugunISO(new Date(d.basla)), mesafe: d.ayar.mesafe, format: d.ayar.format, yuz: d.ayar.yuz || '6',
        sporcular: sira.map(function (r) { let kon = yzKonumlar(o, r.k).map(function (p) { return p.n ? [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, p.n] : [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100]; }), okd = yzOkNoVeri(o, r.k).map(function (q) { return q.x == null ? [q.n, q.v, q.seri] : [q.n, q.v, q.seri, Math.round(q.x * 100) / 100, Math.round(q.y * 100) / 100]; }), tut = yzOlcumCiftleri(o, r.k); return Object.assign({ k: r.k, ad: r.ad, sira: r.sira, toplam: r.toplam, on: r.on, x: r.x, ok: r.ok, seriT: r.seriT, hp: r.hedefPuan, dag: yzDagilim(o, r.k), eleme: el ? yzElemeSonucu(el, r.k) : null }, kon.length ? { kon: kon } : {}, okd.length ? { okd: okd } : {}, tut.length ? { tut: tut } : {}); }) });
}
// Aynı format + mesafedeki önceki turlar (eskiden yeniye)
function yzOncekiler(k, format, mesafe, haricId) {
    return yzArsivOku().filter(function (r) { return r.id !== haricId && r.format === format && r.mesafe === mesafe; }).map(function (r) {
        let s = (r.sporcular || []).find(function (x) { return x.k === k; });
        return s ? { id: r.id, tarih: r.tarih, t: r.t, toplam: s.toplam, sira: s.sira, kisi: r.sporcular.length, ok: s.ok } : null;
    }).filter(Boolean).sort(function (a, b) { return a.t - b.t; });
}
// 🏁 YARIŞMA GÜNÜ (v532, 2026-12-09; kullanıcı: "hafta sonu yarışma için grupların yarışmalarını başlat gibi bir seçenek sunmanı istiyorum,
// yarışma sekmesine aktarabilir"). Yarışma Programı (meta yarisma_programlari) bu sekmeye bağlanır: gruplar saat sırasıyla kart olarak
// görünür — ✓ bitti (arşivde pg = program+grup) · ● sürüyor (durum.programGrup) · ▶ sıradaki. Tek dokunuşla grubun sporcuları, mesafe,
// hedef yüzü, seri × ok, süre ve biçimi (g.bicim: sıralama / sıralama+eleme / doğrudan eleme) kurulur ve tur başlar; grup bitince sıradaki
// grubun düğmesi öne çıkar. Bağlı program: dag_yz_gun (Program › 🏁 Yarışma gününü başlat) ya da tarihi bugün ±2/7 gün olan program.
// Aynı anda tek tur sürer (gruplar farklı mesafe/hedef yüzü kullanıyor) — sürerken diğer gruplar bekler.
function yzGunProgramlar() {
    let o = {}; try { o = (typeof kyDepoOku === 'function' ? kyDepoOku('yarisma_programlari') : null) || {}; } catch (e) {}
    return Object.keys(o).map(function (k) { return o[k]; }).filter(function (p) { return p && p.id && !p.sil && Array.isArray(p.gruplar) && p.gruplar.length; });
}
function yzGunSecim() { try { return JSON.parse(localStorage.getItem('dag_yz_gun') || 'null') || {}; } catch (e) { return {}; } }
function yzGunProgram() {
    let l = yzGunProgramlar(), sec = yzGunSecim(), d = yzOku().durum;
    if (d && d.programGrup) { let p = l.find(function (x) { return x.id === d.programGrup.program; }); if (p) return p; }
    if (sec.id) { let p = l.find(function (x) { return x.id === sec.id; }); if (p && !sec.gizli) return p; }
    let bugun = new Date(bugunISO() + 'T12:00:00').getTime();
    let aday = l.filter(function (p) { if (!p.tarih || p.id === sec.gizli) return false; let fark = Math.round((new Date(p.tarih + 'T12:00:00').getTime() - bugun) / 864e5); return fark >= -2 && fark <= 7; });
    aday.sort(function (a, b) { return Math.abs(new Date(a.tarih).getTime() - bugun) - Math.abs(new Date(b.tarih).getTime() - bugun); });
    return aday[0] || null;
}
function yzGunDakika(s) { let m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : 9999; }
function yzGunGruplar(p) { return p.gruplar.map(function (g, i) { return { g: g, i: i }; }).sort(function (a, b) { return yzGunDakika(a.g.saat) - yzGunDakika(b.g.saat) || a.i - b.i; }).map(function (x) { return x.g; }); }
function yzGunPasif(k) { let i = k.indexOf('|'), r = turnuvaDB[k.slice(0, i)]; r = r && r[k.slice(i + 1)]; return !!(r && r.pasif); }
// v548: programda kulüp kaydına bağlanmamış ad (ör. "Elif Kahraman") kulüpte TEK bir aktif sporcuyla birebir eşleşiyorsa ona bağlanır
function yzGunAdNorm(s) { return String(s || '').toLocaleUpperCase('tr-TR').replace(/İ/g, 'I').replace(/\s+/g, ' ').trim(); }
function yzGunAnahtar(s) {
    if (s.k && yzSporcuVar(s.k)) return s.k;
    let n = yzGunAdNorm(s.ad); if (!n) return null;
    let bul = []; Object.keys(turnuvaDB).forEach(function (g) { let grp = turnuvaDB[g]; if (!grp || typeof grp !== 'object' || Array.isArray(grp)) return; Object.keys(grp).forEach(function (ad) { if (yzGunAdNorm(ad) === n && !(grp[ad] && grp[ad].pasif)) bul.push(g + '|' + ad); }); });
    return bul.length === 1 ? bul[0] : null;
}
function yzGunAyir(g) {
    let r = { kayitli: [], gelmedi: [], yok: [] };
    (g.sporcular || []).forEach(function (s) {
        let k = yzGunAnahtar(s);
        if (!k || yzGunPasif(k)) return r.yok.push(s.ad || (s.k ? yzKAd(s.k) : '?'));
        if (r.kayitli.indexOf(k) !== -1 || r.gelmedi.indexOf(k) !== -1) return;
        (yzGelmediMi(k) ? r.gelmedi : r.kayitli).push(k);
    });
    return r;
}
function yzGunKayitli(g) { return yzGunAyir(g).kayitli; }
function yzGunDurum(p, g, o) {
    let d = (o || yzOku()).durum, pg = d && d.programGrup;
    if (pg && pg.program === p.id && pg.grup === g.id) return d.asama === 'bitti' ? 'bitti' : 'suruyor';
    return yzArsivOku().some(function (r) { return r.pg && r.pg.program === p.id && r.pg.grup === g.id; }) ? 'bitti' : 'bekliyor';
}
const YZ_GUN_BICIM = { siralama: '🏹 Sıralama turu', siralama_eleme: '🏹 → ⚔️ Sıralama + eleme', eleme: '⚔️ Doğrudan eleme' };
function yzGunKartHTML(o) {
    let p = yzGunProgram(); if (!p) return ''; yzGunCss();
    let d = o.durum, surer = !!(d && d.asama && d.asama !== 'kurulum' && d.asama !== 'bitti');
    let gl = yzGunGruplar(p), dl = gl.map(function (g) { return yzGunDurum(p, g, o); }), biten = dl.filter(function (x) { return x === 'bitti'; }).length;
    let siradaki = -1; gl.forEach(function (g, i) { if (siradaki === -1 && dl[i] === 'bekliyor' && yzGunKayitli(g).length) siradaki = i; });
    let yuzAd = function (y) { return (YZ_YUZ[y] && YZ_YUZ[y].ad) || y || ''; };
    let satir = gl.map(function (g, i) {
        let n = yzGunKayitli(g).length, du = dl[i], bic = (g.bicim && g.bicim.tur) || 'siralama';
        let ust = '<span class="yz-gun-saat">' + esc(g.saat || '') + '</span><b>' + esc(g.ad) + '</b><small>' + n + ' sporcu · ' + esc(g.mesafe || '') + ' · ' + esc(yuzAd(g.yuz)) + ' · ' + (g.seri || '?') + '×' + (g.ok || '?') + ' · ' + esc(YZ_GUN_BICIM[bic] || '') + '</small>';
        let sag = du === 'bitti' ? '<span class="yz-gun-et bitti">✓ Bitti</span>' + (!surer && n ? '<button class="yz-btn" onclick="yzGunBaslat(\'' + yzEnc(p.id) + '\',\'' + yzEnc(g.id) + '\')" title="Bu grubu yeniden yarıştır">↻</button>' : '')
            : du === 'suruyor' ? '<span class="yz-gun-et surer">● Sürüyor</span>'
            : !n ? '<span class="yz-gun-et">kayıtlı sporcu yok</span>'
            : surer ? '<span class="yz-gun-et">bekliyor</span>'
            : '<button class="yz-btn' + (i === siradaki ? ' ana' : '') + '" data-yz-gun="' + esc(g.id) + '" onclick="yzGunBaslat(\'' + yzEnc(p.id) + '\',\'' + yzEnc(g.id) + '\')">▶ Başlat</button><button class="yz-btn" onclick="yzGunBaslat(\'' + yzEnc(p.id) + '\',\'' + yzEnc(g.id) + '\',1)" title="Önce kurulumda sporcuları ve ayarları göster">⚙</button>';
        return '<div class="yz-gun-sat ' + du + (i === siradaki && !surer ? ' sira' : '') + '" style="--r:' + esc(g.renk || '#38bdf8') + '"><div class="yz-gun-ad">' + ust + '</div><div class="yz-gun-sag">' + sag + '</div></div>';
    }).join('');
    let sg = siradaki >= 0 ? gl[siradaki] : null;
    let buyuk = surer ? '<div class="yz-alt">Bu tur bitince (⋯ › Bitir) sıradaki grup buradan başlar.</div>'
        : sg ? '<button class="yz-btn ana buyuk yz-gun-sonraki" onclick="yzGunBaslat(\'' + yzEnc(p.id) + '\',\'' + yzEnc(sg.id) + '\')">▶ ' + (biten ? 'Sıradaki grubu başlat' : 'İlk grubu başlat') + ': ' + esc(sg.ad) + (sg.saat ? ' · ' + esc(sg.saat) : '') + '</button>'
        : biten === gl.length ? '<div class="yz-gun-tamam">🎉 Bütün gruplar yarıştı!</div>' : '';
    return '<div class="yz-kart yz-gun" id="yz-gun"><div class="yz-etiket" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>🏁 Yarışma günü · ' + esc(p.ad || 'Program') + (p.tarih ? ' · ' + yzTarihTR(p.tarih) : '') + yeniRozetGuvenli() + '</span><span style="display:flex;gap:6px"><span class="yz-gun-say">' + biten + '/' + gl.length + ' grup</span><button class="yz-btn" onclick="yarismaProgramiAc(\'' + yzEnc(p.id) + '\')" title="Programı düzenle">📋</button><button class="yz-btn" onclick="yzGunGizle(\'' + yzEnc(p.id) + '\')" title="Bu kartı gizle">✕</button></span></div>'
        + '<div class="yz-gun-liste">' + satir + '</div>' + buyuk + '</div>';
}
function yzGunGizle(idEnc) { try { localStorage.setItem('dag_yz_gun', JSON.stringify({ gizli: decodeURIComponent(idEnc), t: Date.now() })); } catch (e) {} yzCiz(); }
function yzGunAc(pid) {
    try { localStorage.setItem('dag_yz_gun', JSON.stringify({ id: pid, t: Date.now() })); } catch (e) {}
    if (yzSuren(yzOku().durum)) yzCiz(); else yzTurlereDon(); let k = document.getElementById('yz-gun'); if (k) { try { k.scrollIntoView({ block: 'start', behavior: 'smooth' }); } catch (e) {} }
    showToast('🏁 Yarışma günü hazır — grupları sırayla başlat', 'success');
}
function yzGunBaslat(pidEnc, gidEnc, ayarla) {
    let pid = decodeURIComponent(pidEnc), gid = decodeURIComponent(gidEnc), p = yzGunProgramlar().find(function (x) { return x.id === pid; }), g = p && p.gruplar.find(function (x) { return x.id === gid; });
    if (!g) return showToast('Grup bulunamadı.', 'error');
    let d = yzOku().durum; if (d && d.asama && d.asama !== 'kurulum' && d.asama !== 'bitti') return onayIste('Şu an devam eden bir tur var. Önce onu bitir (⋯ › Bitir), sonra "' + esc(g.ad) + '" grubunu başlat.', null);
    let kayitli = yzGunKayitli(g); if (!kayitli.length) return showToast('Bu grupta kulüp kaydı olan sporcu yok.', 'error');
    let b = Object.assign({ tur: 'siralama', boyut: 0, kura: 'ort', sistem: /makaral/i.test(g.ad || '') ? 'toplam' : 'set', hedefler: { erken: 4, ceyrek: 4, yari: 6, final: 6 }, turSor: false, bronz: true }, JSON.parse(JSON.stringify(g.bicim || {})));
    if (b.tur === 'eleme' && kayitli.length < 2) b.tur = 'siralama';
    let kur = function () {
        let t = yzKurulumTaslak();
        t.bilinen = t.bilinen || {}; yzRoster().forEach(function (r) { t.bilinen[r.g + '|' + r.ad] = 1; }); kayitli.forEach(function (k) { t.bilinen[k] = 1; });
        t.katilimci = kayitli.slice(); t.mesafe = g.mesafe || t.mesafe; t.yuz = g.yuz || '6'; t.format = yzFormatAnahtar(g.seri || 10, g.ok || 3); t.sure = g.sure || 120; t.kategori = 'serbest';
        t.tur = b.tur === 'eleme' ? 'eleme' : 'siralama';
        t.eleme = Object.assign({}, t.eleme || {}, { sistem: b.sistem === 'toplam' ? 'toplam' : 'set', boyut: b.tur === 'siralama' ? 0 : (b.boyut || 0), kura: b.kura === 'kura' ? 'kura' : 'ort', bronz: b.bronz !== false, hedefler: Object.assign({}, b.hedefler || {}), turSor: !!b.turSor });
        t.programGrup = { program: p.id, grup: g.id, ad: g.ad, bicim: b.tur };
        return t;
    };
    try { localStorage.setItem('dag_yz_gun', JSON.stringify({ id: p.id, t: Date.now() })); } catch (e) {}
    if (ayarla) { kur(); if (d && d.asama === 'bitti') yzGuncelle(function (x) { if (x.durum && x.durum.asama === 'bitti') x.durum = null; }); yzCiz(); try { document.getElementById('km-icerik').scrollIntoView({ block: 'start' }); } catch (e) {} return showToast('⚙ ' + g.ad + ' kuruldu — kontrol edip başlat', 'success'); }
    let f = yzFormatBul(yzFormatAnahtar(g.seri || 10, g.ok || 3)), adlar = kayitli.map(function (k) { return esc(yzKisaAd(yzKAd(k))); });
    let ayir = yzGunAyir(g), kisaL = function (l) { return l.map(function (x) { return esc(yzKisaAd(x.indexOf('|') !== -1 ? yzKAd(x) : x)); }).join(', '); };
    onayIste('<div style="text-align:left"><b style="font-size:18px">▶ ' + esc(g.ad) + ' başlasın mı?</b><div class="yz-alt" style="margin:6px 0 8px">' + kayitli.length + ' sporcu · ' + esc(g.mesafe || '') + ' · ' + esc((YZ_YUZ[g.yuz] && YZ_YUZ[g.yuz].ad) || g.yuz || '') + ' · ' + esc(f.kisa || ((g.seri || '?') + ' seri × ' + (g.ok || '?') + ' ok')) + ' · ' + (g.sure || 120) + ' sn · ' + esc(YZ_GUN_BICIM[b.tur] || '') + '</div>'
        + '<div style="font-size:13px;line-height:1.5;max-height:160px;overflow:auto">' + adlar.join(' · ') + '</div>'
        + (ayir.gelmedi.length ? '<div class="yz-alt" style="margin-top:6px">🚫 Yoklamada gelmedi, alınmadı: <b>' + kisaL(ayir.gelmedi) + '</b> <span style="opacity:.8">(gelirse 👥 Sporcular ile eklenir)</span></div>' : '')
        + (ayir.yok.length ? '<div class="yz-alt" style="margin-top:6px">⚠ Kulüp kaydı bulunamadı / pasif, alınmadı: <b>' + kisaL(ayir.yok) + '</b></div>' : '')
        + (d && d.asama === 'bitti' ? '<div class="yz-alt" style="margin-top:6px">Önceki turun sonucu Geçmiş turlar\'da kayıtlı.</div>' : '') + '</div>',
        function () { kur(); if (b.tur === 'eleme') yzDogrudanBaslat(); else yzBaslat(); showToast('🏁 ' + g.ad + ' başladı', 'success'); }, '▶ Başlat');
}
function yzGunCss() {
    if (document.getElementById('yz-gun-css')) return;
    let st = document.createElement('style'); st.id = 'yz-gun-css';
    st.textContent = '.yz-gun{border:2px solid #f97316}.yz-gun-liste{display:flex;flex-direction:column;gap:6px;margin:8px 0 10px}'
        + '.yz-gun-sat{display:flex;align-items:center;gap:10px;border-left:5px solid var(--r);background:rgba(148,163,184,.08);border-radius:10px;padding:8px 10px}'
        + '.yz-gun-sat.bitti{opacity:.62}.yz-gun-sat.suruyor{box-shadow:0 0 0 2px #22c55e inset}.yz-gun-sat.sira{box-shadow:0 0 0 2px #f97316 inset}'
        + '.yz-gun-ad{flex:1;min-width:0;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px}.yz-gun-ad b{font-size:16px}.yz-gun-ad small{flex-basis:100%;opacity:.75;font-size:12px}'
        + '.yz-gun-saat{font-weight:900;font-variant-numeric:tabular-nums;color:#f97316}.yz-gun-sag{display:flex;gap:6px;align-items:center;flex:none}'
        + '.yz-gun-et{font-size:12px;font-weight:800;opacity:.8;white-space:nowrap}.yz-gun-et.bitti{color:#22c55e;opacity:1}.yz-gun-et.surer{color:#22c55e;opacity:1}'
        + '.yz-gun-say{font-size:12px;font-weight:800;padding:4px 9px;border-radius:999px;background:rgba(249,115,22,.15);color:#f97316;align-self:center;white-space:nowrap}'
        + '.yz-gun-sonraki{width:100%}.yz-gun-tamam{font-weight:900;font-size:18px;text-align:center;padding:8px}'
        + '@media(max-width:520px){.yz-gun-sat{flex-wrap:wrap}.yz-gun-sag{width:100%;justify-content:flex-end}}';
    document.head.appendChild(st);
}
function yzArsivKartHTML() {
    if (!_yz.arsivCekildi) { _yz.arsivCekildi = true; yzArsivCek(function () { let d = yzOku().durum; if (typeof _kmAktifSekme !== 'undefined' && _kmAktifSekme && _kmAktifSekme !== 'yarisma') return; if (_yz.mod === 'secim') yzSecimCiz(); else if (_yz.mod === 'siralama' && (!d || !d.asama || d.asama === 'kurulum')) yzCiz(); }); }
    let l = yzArsivOku().slice(-8).reverse(); if (!l.length) return '<div class="yz-kart"><div class="yz-etiket" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>🏆 Yarışmalar</span><button class="yz-btn ana" onclick="yarismaProgramiAc()" title="Kulüp içi yarışma: gruplar, saatler, mesafe, hedef yüzü">📋 Program</button><button class="yz-btn" onclick="yzYarismalarAc()">🏆 Yarışmalar</button><button class="yz-btn" onclick="yzEk(\'yzLigAc\')" title="Kulüp ligi — sezon sıralaması, TV, kupa töreni">🏅 Kulüp ligi</button><button class="yz-btn" onclick="yzOnurKosesi()" title="Molada TV: madalya alanlar ve skor kartları döner">🎖️ Onur Köşesi' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-15') : '') + '</button></div><div class="yz-alt">Hafta sonu yarışmasını ekle; seçtiğin sporcuların kendi ekranında geri sayım, hazırlık, hedef ve analiz çıkar.</div></div>';
    return '<div class="yz-kart"><div class="yz-etiket" style="display:flex;justify-content:space-between;align-items:center;gap:8px"><span>📚 Geçmiş turlar</span><span style="display:flex;gap:6px;flex-wrap:wrap"><button class="yz-btn ana" onclick="yarismaProgramiAc()" title="Kulüp içi yarışma: gruplar, saatler, mesafe, hedef yüzü">📋 Program</button><button class="yz-btn" onclick="yzYarismalarAc()">🏆 Yarışmalar</button><button class="yz-btn" onclick="yzEk(\'yzLigAc\')" title="Kulüp ligi — sezon sıralaması, TV, kupa töreni">🏅 Kulüp ligi</button><button class="yz-btn" onclick="yzOnurKosesi()" title="Molada TV: madalya alanlar ve skor kartları döner">🎖️ Onur Köşesi' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-15') : '') + '</button><button class="yz-btn" onclick="yzAnalizAc()">📊 Sporcu Analizi</button></span></div><div class="yz-arsiv">' + l.map(function (r) {
        let ilk = (r.sporcular || []).slice(0, 3).map(function (s) { return esc(yzKisaAd(s.ad)) + ' ' + s.toplam; }).join(' · ');
        return '<button class="yz-arsiv-sat" onclick="yzArsivGoster(\'' + yzEnc(r.id) + '\')"><span class="yz-arsiv-t">' + yzTarihTR(r.tarih) + '</span><span class="yz-arsiv-f">' + esc(r.mesafe) + ' · ' + yzFormatBul(r.format).kisa + ' · ' + (r.sporcular || []).length + ' sporcu</span><span class="yz-arsiv-i">' + ilk + '</span></button>';
    }).join('') + '</div></div>';
}
// 🏅 v554 Madalya Onur Köşesi (dagsk-onur-kosesi.js): TV kapanmadan üstüne açılır, kapanınca TV yerinde kalır
function yzOnurKosesi(tarih) { if (typeof onurKosesiYukle === 'function') onurKosesiYukle(tarih ? { tarih: tarih } : {}); }
function yzArsivGoster(idEnc) {
    let id = decodeURIComponent(idEnc), r = yzArsivOku().find(function (x) { return x.id === id; }); if (!r) return;
    let satir = (r.sporcular || []).map(function (s) {
        return '<tr><td>' + s.sira + '</td><td style="text-align:left"><b>' + esc(s.ad) + '</b></td><td><b>' + s.toplam + '</b></td><td>' + s.on + '</td><td>' + s.x + '</td><td>' + (s.hp ? (s.toplam >= s.hp ? '✓ ' : '') + s.hp : '·') + '</td><td>' + (s.eleme ? esc(s.eleme) : '·') + '</td></tr>';
    }).join('');
    onayIste('<div style="text-align:left"><div style="float:right"><button class="yz-btn" onclick="onayKapat(); yzOnurKosesi(\'' + r.tarih + '\')">🎖️ Onur Köşesi' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-15') : '') + '</button></div><b>📚 ' + yzTarihTR(r.tarih) + ' · ' + esc(r.mesafe) + ' · ' + yzFormatBul(r.format).ad + '</b><div class="yz-tablo-kap" style="margin-top:10px"><table class="yz-tablo"><thead><tr><th>#</th><th class="ad">SPORCU</th><th>TOPLAM</th><th>10+X</th><th>X</th><th>HEDEF</th><th>ELEME</th></tr></thead><tbody>' + satir + '</tbody></table></div>'
        + '<div style="margin-top:10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span>' + (r.lig ? '🏆 Bu tur <b>kulüp ligine sayılıyor</b>' : 'Bu tur lige sayılmıyor') + '</span><button class="yz-btn" onclick="onayKapat(); yzEk(\'yzLigTurDegistir\', \'' + yzEnc(r.id) + '\', ' + (r.lig ? 'false' : 'true') + ')">' + (r.lig ? 'Ligden çıkar' : '🏆 Lige ekle') + '</button></div></div>', null);
}

// ---------------------------------------------------------------- 🎯 ok dağılımı
function yzDagilim(o, k) { let c = {}; YZ_DEGERLER.forEach(function (p) { c[p] = 0; }); yzSkor(o, k).forEach(function (e) { (e || []).forEach(function (p) { c[p] = (c[p] || 0) + 1; }); }); return c; }
function yzDagilimTabloHTML(o, sira) {
    let bas = '<th class="sira">#</th><th class="ad">SPORCU</th>' + YZ_DEGERLER.map(function (p) { return '<th><span class="yz-dg-bas ' + yzOkRenk(p) + '">' + p + '</span></th>'; }).join('') + '<th class="yz-dg-cub-bas">DAĞILIM</th><th>10+X %</th><th>9+ %</th>';
    let govde = sira.map(function (r) {
        let c = yzDagilim(o, r.k), top = r.ok || 1, maks = Math.max.apply(null, YZ_DEGERLER.map(function (p) { return c[p]; })) || 1;
        let hucre = YZ_DEGERLER.map(function (p) { return '<td class="yz-dg" style="--a:' + (c[p] ? (0.12 + 0.6 * c[p] / maks).toFixed(2) : 0) + '">' + (c[p] || '·') + '</td>'; }).join('');
        let cub = '<td class="yz-dg-cub"><span>' + YZ_DEGERLER.filter(function (p) { return c[p]; }).map(function (p) { return '<i class="' + yzOkRenk(p) + '" style="flex:' + c[p] + '" title="' + p + ': ' + c[p] + '"></i>'; }).join('') + '</span></td>';
        return '<tr><td class="sira">' + r.sira + '</td><td class="ad">' + esc(yzKisaAd(r.ad)) + '</td>' + hucre + cub + '<td><b>' + (r.ok ? Math.round((c.X + c['10']) / top * 100) : 0) + '</b></td><td>' + (r.ok ? Math.round((c.X + c['10'] + c['9']) / top * 100) : 0) + '</td></tr>';
    }).join('');
    return '<table class="yz-tablo kompakt"><thead><tr>' + bas + '</tr></thead><tbody>' + govde + '</tbody></table>';
}

// ---------------------------------------------------------------- ⚔️ eleme maçları
function yzTohum(n) { if (n <= 1) return [1]; let o = yzTohum(n / 2), r = []; o.forEach(function (s) { r.push(s, n + 1 - s); }); return r; }
function yzMacKey(id, macId) { return 'm_' + id + '_' + macId; }
// Set sistemi: set başına 3 ok · seti kazanan 2, beraberlikte 1'er · 6 puana ulaşan kazanır · 5 set sonunda 5–5 → tek ok shoot-off
// (yüksek puan kazanır; eşitse X, 10'u yener; yine eşitse koç "merkeze daha yakın" olanı seçer).
// Toplam puan (makaralı, WA): 5 seri × 3 ok, toplam yüksek kazanır; 5 seri sonunda eşitse tek ok shoot-off (aynı kural).
function yzMacPuan(v, sistem, H) {
    H = H >= 2 ? H : 6;
    if (sistem === 'toplam') {
        let ta0 = 0, tb0 = 0, liste0 = [], tamam0 = 0;
        ((v && v.setler) || []).forEach(function (st) {
            st = st || {};
            let ta = st.a ? yzTop(st.a) : null, tb = st.b ? yzTop(st.b) : null, tamam = ta != null && tb != null, sayildi = liste0.length < 5;
            if (sayildi) { if (ta != null) ta0 += ta; if (tb != null) tb0 += tb; if (tamam) tamam0++; }
            liste0.push({ a: st.a || null, b: st.b || null, ta: ta, tb: tb, tamam: tamam, sayildi: sayildi });
        });
        let kaz0 = null, sh0 = (v && v.shoot) || null, bitti5 = tamam0 >= 5;
        if (bitti5 && ta0 !== tb0) kaz0 = ta0 > tb0 ? 'a' : 'b';
        let shootGerek0 = bitti5 && ta0 === tb0;
        if (shootGerek0 && sh0 && sh0.a && sh0.b) {
            let na = YZ_DEGER[sh0.a[0]], nb = YZ_DEGER[sh0.b[0]];
            if (na > nb) kaz0 = 'a'; else if (nb > na) kaz0 = 'b';
            else if ((sh0.a[0] === 'X') !== (sh0.b[0] === 'X')) kaz0 = sh0.a[0] === 'X' ? 'a' : 'b';
            else if (sh0.yakin) kaz0 = sh0.yakin;
        }
        let sira0 = liste0.findIndex(function (s) { return !s.tamam; });
        return { puanA: ta0, puanB: tb0, setler: liste0, kazanan: kaz0, shootGerek: shootGerek0, shoot: sh0, siradakiSet: sira0 === -1 ? Math.min(liste0.length, 5) : sira0, toplamMi: true };
    }
    let pa = 0, pb = 0, liste = [], tamamSay = 0;
    ((v && v.setler) || []).forEach(function (st) {
        st = st || {};
        let ta = st.a ? yzTop(st.a) : null, tb = st.b ? yzTop(st.b) : null, tamam = ta != null && tb != null, sayildi = false;
        if (tamam && pa < H && pb < H && tamamSay < H - 1) { tamamSay++; sayildi = true; if (ta > tb) pa += 2; else if (tb > ta) pb += 2; else { pa++; pb++; } }
        liste.push({ a: st.a || null, b: st.b || null, ta: ta, tb: tb, tamam: tamam, sayildi: sayildi });
    });
    let kaz = pa >= H ? 'a' : pb >= H ? 'b' : null, sh = (v && v.shoot) || null;
    let shootGerek = !kaz && pa === H - 1 && pb === H - 1 && tamamSay >= H - 1;
    if (shootGerek && sh && sh.a && sh.b) {
        let na = YZ_DEGER[sh.a[0]], nb = YZ_DEGER[sh.b[0]];
        if (na > nb) kaz = 'a'; else if (nb > na) kaz = 'b';
        else if ((sh.a[0] === 'X') !== (sh.b[0] === 'X')) kaz = sh.a[0] === 'X' ? 'a' : 'b';
        else if (sh.yakin) kaz = sh.yakin;
    }
    return { puanA: pa, puanB: pb, setler: liste, kazanan: kaz, shootGerek: shootGerek, shoot: sh, siradakiSet: liste.findIndex(function (s) { return !s.tamam; }) === -1 ? liste.length : liste.findIndex(function (s) { return !s.tamam; }) };
}
function yzMacOlustur(o, e, id, tur, i, a, b, turAd, hazir, asama) {
    let H = yzHedefPuan(o.eleme || e, asama), v = o[yzMacKey(e.id, id)] || null, m = { id: id, tur: tur, i: i, a: a, b: b, turAd: turAd, hazir: hazir, puanA: 0, puanB: 0, setler: [], siradakiSet: 0, asama: asama, hedef: H };
    if (hazir && a && !b) { m.kazanan = 'a'; m.bay = true; }
    else if (hazir && b && !a) { m.kazanan = 'b'; m.bay = true; }
    else if (hazir && !a && !b) m.bos = true;
    else if (a && b) Object.assign(m, yzMacPuan(v, yzElemeSistem(e), H));
    if (a && b && v && (v.elle === 'a' || v.elle === 'b')) { m.kazanan = v.elle; m.elle = true; m.shootGerek = false; } // v430 koç kararı: "tura çıksın"
    m.kazananK = m.kazanan === 'a' ? a : m.kazanan === 'b' ? b : null;
    m.kaybedenK = m.kazanan && a && b ? (m.kazanan === 'a' ? b : a) : null;
    m.bitti = !!m.kazanan || !!m.bos;
    m.oynanabilir = !!(hazir && a && b && !m.kazanan);
    m.suruyor = m.oynanabilir && !!(v && ((v.setler && v.setler.some(function (s) { return s && (s.a || s.b); })) || v.shoot));
    return m;
}
// 🏹⚙️ Yay türüne göre ayrı eşleşme (v429): klasikler tablonun üst yarısında, makaralılar alt yarısında — her grup kendi sıralamasıyla
// (1–son, 2–sondan bir…) eşleşir; yarının son maçı o yayın finali. Genel final (klasik şampiyonu – makaralı şampiyonu) isteğe bağlı.
function yzYaySlotlar(tohumlar) {
    let K = tohumlar.filter(function (k) { return !yzMakaraliMi(k); }), M = tohumlar.filter(yzMakaraliMi);
    if (!K.length || !M.length) return null;
    let h = yzIkininKuvveti(Math.max(2, K.length, M.length)), t = yzTohum(h), s = [];
    [K, M].forEach(function (G) { t.forEach(function (x) { s.push(G[x - 1] || null); }); });
    return s;
}
function yzElemeHesapla(o, e2) { // e2: 🔁 elenenler tablosu (o.teselli, maç id önekli "L")
    let e = e2 || o.eleme, d = o.durum, on = (e && e.onek) || "";
    if (!e || !d || e.id !== d.id) return { maclar: [], turlar: [], yerler: [], bitti: false, seedOf: {} };
    let ayri = !!(e.slotlar && e.slotlar.length >= 4), genel = !ayri || !!e.genelFinal;
    let N = ayri ? e.slotlar.length : e.tohumlar.length, n = 1; while (n < N) n *= 2;
    let turSay = Math.max(1, Math.log2(n)), turSon = ayri && !genel ? turSay - 1 : turSay, toh = yzTohum(n), maclar = [], seedOf = {};
    if (ayri) { [e.slotlar.slice(0, n / 2), e.slotlar.slice(n / 2)].forEach(function (yari) { e.tohumlar.filter(function (k) { return yari.indexOf(k) !== -1; }).forEach(function (k, i) { seedOf[k] = i + 1; }); }); }
    else e.tohumlar.forEach(function (k, i) { seedOf[k] = i + 1; });
    let grupAd = function (t, i) { return i < n / Math.pow(2, t + 2) ? 'Klasik' : 'Makaralı'; };
    let turAd = function (t, i) {
        let kalan = n / Math.pow(2, t);
        if (!ayri) return kalan === 2 ? 'Final' : kalan === 4 ? 'Yarı Final' : kalan === 8 ? 'Çeyrek Final' : '1/' + (kalan / 2) + ' Final';
        if (kalan === 2) return 'Genel Final';
        let y = kalan / 2, ad = y === 2 ? 'Finali' : y === 4 ? 'Yarı Final' : y === 8 ? 'Çeyrek Final' : '1/' + (y / 2) + ' Final';
        return i == null ? (y === 2 ? 'Yay Finalleri' : ad) : grupAd(t, i) + ' ' + ad;
    };
    let bul = function (t, i) { return maclar.find(function (m) { return m.tur === t && m.i === i && m.id !== on + 'bronz'; }); };
    for (let t = 0; t < turSon; t++) {
        let adet = n / Math.pow(2, t + 1);
        for (let i = 0; i < adet; i++) {
            let a, b, hazir;
            if (t === 0) {
                if (ayri) { a = e.slotlar[2 * i] || null; b = e.slotlar[2 * i + 1] || null; }
                else if (e.duzen && e.duzen.length === n) { a = e.duzen[2 * i] || null; b = e.duzen[2 * i + 1] || null; } // v545 ✋ elle düzen / tekrar önleme
                else { a = e.tohumlar[toh[2 * i] - 1] || null; b = e.tohumlar[toh[2 * i + 1] - 1] || null; }
                hazir = true;
            }
            else { let m1 = bul(t - 1, 2 * i), m2 = bul(t - 1, 2 * i + 1); a = m1.kazananK; b = m2.kazananK; hazir = m1.bitti && m2.bitti; }
            let m = yzMacOlustur(o, e, on + 't' + t + 'm' + i, t, i, a, b, (on ? '🔁 ' : '') + turAd(t, i), hazir, yzAsamaKalan(ayri ? (genel && t === turSay - 1 ? 2 : n / Math.pow(2, t + 1)) : n / Math.pow(2, t)));
            if (ayri && t < turSay - 1) { m.grup = grupAd(t, i); m.grupIlk = i === 0 || i === adet / 2; }
            maclar.push(m);
        }
    }
    if (ayri) {
        let gf = [bul(turSay - 2, 0), bul(turSay - 2, 1)], fin = genel ? bul(turSay - 1, 0) : null, yerler = [];
        if (fin) {
            if (fin.kazananK) { yerler.push({ k: fin.kazananK, yer: 1, metin: 'Genel şampiyon' }); if (fin.kaybedenK) yerler.push({ k: fin.kaybedenK, yer: 2, metin: 'Genel finalist' }); }
            gf.forEach(function (m, j) { if (m && m.kaybedenK) yerler.push({ k: m.kaybedenK, yer: 3, metin: (j ? 'Makaralı' : 'Klasik') + ' finalisti' }); });
        } else {
            gf.forEach(function (m, j) { if (m && m.kazananK) yerler.push({ k: m.kazananK, yer: 1, metin: (j ? '⚙️ Makaralı' : '🏹 Klasik') + ' şampiyonu' }); });
            gf.forEach(function (m, j) { if (m && m.kaybedenK) yerler.push({ k: m.kaybedenK, yer: 2, metin: (j ? 'Makaralı' : 'Klasik') + ' finalisti' }); });
        }
        return { maclar: maclar, turlar: Array.from({ length: turSon }, function (_, t) { return turAd(t); }), yerler: yerler, bitti: fin ? fin.bitti : gf.every(function (m) { return m && m.bitti; }), seedOf: seedOf, n: n, sistem: yzElemeSistem(e), dogrudan: !!e.dogrudan, ayri: true, genel: genel, slotlar: e.slotlar };
    }
    let fin = bul(turSay - 1, 0), br = null, mod = e2 ? 'yok' : yzElenenMod(e);
    if (turSay < 3) mod = 'yok';
    if ((e.bronz || mod === 'yer') && mod !== 'ikinci' && turSay >= 2) {
        let y1 = bul(turSay - 2, 0), y2 = bul(turSay - 2, 1);
        br = yzMacOlustur(o, e, 'bronz', turSay - 1, 1, y1.kaybedenK, y2.kaybedenK, 'Bronz Madalya', y1.bitti && y2.bitti, 'final');
        maclar.push(br);
    }
    let yerler = [], ek = yzElenenEk(o, e, mod, bul, turSay, n);
    if (fin && fin.kazananK) { yerler.push({ k: fin.kazananK, yer: 1, metin: 'Şampiyon' }); if (fin.kaybedenK) yerler.push({ k: fin.kaybedenK, yer: 2, metin: 'Finalist' }); }
    if (br && br.kazananK) { yerler.push({ k: br.kazananK, yer: 3, metin: 'Bronz madalya' }); if (br.kaybedenK) yerler.push({ k: br.kaybedenK, yer: 4, metin: '4.' }); }
    else if (!br && mod !== 'ikinci' && turSay >= 2 && fin && fin.bitti) { [bul(turSay - 2, 0), bul(turSay - 2, 1)].forEach(function (m) { if (m && m.kaybedenK) yerler.push({ k: m.kaybedenK, yer: 3, metin: 'Yarı finalist' }); }); }
    yerler = yerler.concat(ek.yerler).sort(function (a, b) { return a.yer - b.yer; });
    return { maclar: maclar, turlar: Array.from({ length: turSay }, function (_, t) { return turAd(t); }), yerler: yerler, bitti: !!(fin && fin.bitti) && (!br || br.bitti) && ek.maclar.every(function (m) { return m.bitti; }), seedOf: seedOf, n: n, sistem: yzElemeSistem(e), dogrudan: !!e.dogrudan, mod: mod, ek: ek.gruplar, ekMaclar: ek.maclar, unvan: ek.unvan, bronzMac: br };
}
// Sporcunun eleme sonucu (rapor/arşiv için tek satır)
function yzElemeSonucu(el, k) {
    let y = el.yerler.find(function (x) { return x.k === k; }); if (y) return y.metin;
    let u = (el.unvan || []).find(function (x) { return x.k === k; }); if (u) return u.metin;
    let son = null; el.maclar.forEach(function (m) { if (m.id !== 'bronz' && (m.a === k || m.b === k)) son = m; });
    if (!son) return el.seedOf[k] ? null : 'Elemeye kalamadı';
    if (son.kaybedenK === k) return son.turAd + '\'de elendi';
    return son.bitti ? son.turAd + ' kazandı' : son.turAd + ' (sürüyor)';
}
// 🔁 v545 Elenenler ne olsun? (2026-12-10, kullanıcı: "elenenler arasından da yenenler olsun — üçünü de koy"). Kurulumda / eleme
// sırasında tek seçim (o.eleme.elenen), 8+ sporcuda (tabloda en az 3 tur). Maçlar ana tabloyla aynı anda oynanır; id önekleri
// E (elenenler tablosu) · R (ikinci şans) · P (yer maçları) — ana tablo 't…'/'bronz', elle kurulan eski elenenler tablosu 'L…'.
const YZ_ELENEN = {
    yok: { ad: 'Yok', acik: 'Elenen sporcunun maçı biter (bronz maçı ayrı ayar).' },
    tablo: { ad: '🏅 Elenenler şampiyonu', acik: 'İlk turda elenenler kendi tablosunda oynar, "Elenenler şampiyonu" çıkar. Ana tabloya dönüş yok.' },
    ikinci: { ad: '↩️ İkinci şans', acik: 'Her yarıda çeyrekte elenenler karşılaşır; kazanan ana tabloya döner, o yarının yarı final yenileniyle bronz için oynar. İki bronz (judodaki gibi).' },
    yer: { ad: '🔢 Her yer için maç', acik: 'Yenilenler de oynamaya devam eder; herkesin kesin derecesi çıkar (1.–son). En çok maç bu seçenekte.' }
};
function yzElenenMod(e) { let m = e && e.elenen; return YZ_ELENEN[m] ? m : 'yok'; }
// kurulum / sonuç / "elemeye geç" için çipler. fn(k) → onclick metni
function yzElenenSecHTML(mod, fn, sessiz) {
    return '<div class="yz-etiket" style="margin-top:12px">🔁 Elenenler ne olsun?' + yeniRozetGuvenli() + ' <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· 8 ve üstü sporcuda</span></div><div class="yz-cipler">'
        + Object.keys(YZ_ELENEN).map(function (k) { return '<button type="button" class="yz-cip' + (mod === k ? ' aktif' : '') + '" onclick="' + fn(k) + '"' + (sessiz ? ' title="' + esc(YZ_ELENEN[k].acik) + '"' : '') + '>' + YZ_ELENEN[k].ad + '</button>'; }).join('') + '</div>'
        + (sessiz ? '' : '<div class="yz-alt">' + YZ_ELENEN[mod].acik + '</div>');
}
function yzElenenAyarSessiz(v) { yzGuncelle(function (x) { if (!x.durum) return; let e = Object.assign({}, x.durum.ayar.eleme || {}); e.elenen = v; x.durum.ayar.eleme = e; }); }
// Elenenlerin maçları: alt tablolar. slots = [{k, hazir}] (2'nin kuvveti). derin: yenilenler de alt tabloda yer için oynar (C).
function yzElenenEk(o, e, mod, bul, turSay, n) {
    let r = { gruplar: [], maclar: [], yerler: [], unvan: [] };
    if (mod === 'yok' || turSay < 3) return r;
    let kayS = function (m) { return m ? { k: m.kaybedenK, hazir: !!m.bitti } : { k: null, hazir: true }; };
    let alt = function (slots, basYer, onek, derin, adFn, g, madalya) {
        let cur = slots, t = 0;
        if (!g && cur.length > 1) { g = { baslik: adFn(basYer, cur.length, true), kolonlar: [], bas: basYer }; r.gruplar.push(g); }
        while (cur.length > 1) {
            let L = cur.length, next = [], kay = [], kol = [];
            for (let j = 0; j < L / 2; j++) {
                let A = cur[2 * j], B = cur[2 * j + 1];
                let m = yzMacOlustur(o, e, onek + 't' + t + 'm' + j, t, j, A.k, B.k, adFn(basYer, L), A.hazir && B.hazir, madalya && L === 2 ? 'final' : yzAsamaKalan(L));
                m.ek = true; kol.push(m); r.maclar.push(m);
                next.push({ k: m.kazananK, hazir: m.bitti }); kay.push({ k: m.kaybedenK, hazir: m.bitti });
            }
            g.kolonlar.push(kol);
            if (derin) alt(kay, basYer + next.length, onek + 't' + t + 'L', true, adFn, null, madalya);
            cur = next; t++;
        }
        if (derin && cur[0] && cur[0].hazir && cur[0].k) r.yerler.push({ k: cur[0].k, yer: basYer, metin: basYer + '.' });
        return cur[0];
    };
    if (mod === 'yer') {
        let adY = function (b, L) { return L === 2 ? b + '. yer maçı' : b + '.–' + (b + L - 1) + '. yer'; };
        for (let t = 0; t <= turSay - 3; t++) {
            let adet = n / Math.pow(2, t + 1), sl = [];
            for (let i = 0; i < adet; i++) sl.push(kayS(bul(t, i)));
            alt(sl, adet + 1, 'P' + t, true, adY, null, false);
        }
    } else if (mod === 'tablo') {
        let adet = n / 2, sl = [];
        for (let i = 0; i < adet; i++) sl.push(kayS(bul(0, i)));
        let adT = function (b, L, grupMu) { return grupMu ? '🏅 Elenenler tablosu' : L === 2 ? 'Elenenler finali' : L === 4 ? 'Elenenler yarı finali' : L === 8 ? 'Elenenler çeyrek finali' : 'Elenenler 1. tur'; };
        let w = alt(sl, 90, 'E', false, adT, null, false), son = r.maclar[r.maclar.length - 1];
        if (w && w.hazir && w.k) { r.unvan.push({ k: w.k, metin: 'Elenenler şampiyonu' }); if (son && son.kaybedenK) r.unvan.push({ k: son.kaybedenK, metin: 'Elenenler finalisti' }); }
    } else if (mod === 'ikinci') {
        let q = turSay - 3, adet = n / Math.pow(2, q + 1);
        [0, 1].forEach(function (h) {
            let sl = [], yar = h ? 'alt yarı' : 'üst yarı';
            for (let i = h * adet / 2; i < (h + 1) * adet / 2; i++) sl.push(kayS(bul(q, i)));
            let g = { baslik: '↩️ İkinci şans · ' + yar, kolonlar: [], bas: 3 + h / 2 };
            r.gruplar.push(g);
            let w = alt(sl, 0, 'R' + h, false, function () { return 'İkinci şans · ' + yar; }, g, false) || { k: null, hazir: true };
            let sf = bul(turSay - 2, h);
            let bm = yzMacOlustur(o, e, 'R' + h + 'b', 9, h, w.k, sf ? sf.kaybedenK : null, 'Bronz · ' + yar, !!w.hazir && !!sf && sf.bitti, 'final');
            bm.ek = true; g.kolonlar.push([bm]); r.maclar.push(bm);
            if (bm.kazananK) { r.yerler.push({ k: bm.kazananK, yer: 3, metin: 'Bronz madalya' }); if (bm.kaybedenK) r.yerler.push({ k: bm.kaybedenK, yer: 5, metin: '5.' }); }
        });
    }
    r.gruplar.sort(function (a, b) { return (a.bas || 0) - (b.bas || 0); });
    return r;
}
function yzElenenSeritHTML(o, el) {
    if (!o.eleme || el.ayri || el.n < 8 || el.bitti) return '';
    let mod = el.mod || 'yok';
    return '<div class="yz-tk-serit yz-elenen-serit"><span><b>🔁 Elenenler ne olsun?</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">' + YZ_ELENEN[mod].acik + '</span></span><span class="yz-cipler">'
        + Object.keys(YZ_ELENEN).map(function (k) { return '<button class="yz-btn' + (mod === k ? ' ana' : '') + '" onclick="yzElenenSec(\'' + k + '\')">' + YZ_ELENEN[k].ad + '</button>'; }).join('')
        + '<button class="yz-btn" onclick="yzTeselliAc()" title="Kimlerin oynayacağını elle seç">🔁 Elenenler tablosu (elle)</button></span></div>';
}
function yzElenenSec(v) {
    let o = yzOku(), e = o.eleme; if (!e || yzElenenMod(e) === v) return;
    let re = new RegExp('^m_' + e.id + '_[ERP]'), girildi = Object.keys(o).some(function (a) { let x = o[a]; return re.test(a) && x && ((x.setler || []).some(function (s) { return s && (s.a || s.b); }) || x.elle || x.shoot); });
    let yap = function () {
        yzGuncelle(function (x) { Object.keys(x).forEach(function (a) { if (re.test(a)) delete x[a]; }); if (x.eleme) x.eleme.elenen = v; if (x.durum) { let ea = Object.assign({}, x.durum.ayar.eleme || {}); ea.elenen = v; x.durum.ayar.eleme = ea; } });
        _yz.aktifMac = null; yzCiz(); if (_yz.tv) yzTvCiz();
        showToast('🔁 Elenenler: ' + YZ_ELENEN[v].ad, 'success');
    };
    if (girildi) onayIste('Elenenler maçlarına girilmiş skorlar silinir (karnedeki oklar kalır). Değiştirilsin mi?', yap, 'Değiştir'); else yap();
}
// ✋ Eşleşmeyi elle düzenle (v545): maçlar başlamadan ilk turda iki yere sırayla dokun → yer değiştirir (BAY dahil).
// Karışık tabloda o.eleme.duzen (ilk tur yerleri, tohum numaraları aynı kalır); yay ayrı tabloda slotlar (yalnız aynı yay içinde).
function yzMacGirildi(m) { return !!m && ((m.setler || []).some(function (s) { return s && (s.a || s.b); }) || !!m.elle || !!(m.shoot && (m.shoot.a || m.shoot.b))); }
function yzEslesmeBasladi(el) { return el.maclar.concat(el.ekMaclar || []).some(yzMacGirildi); }
function yzEsDuzenAc(v) { _yz.esDuzen = !!v; _yz.esSec = null; yzCiz(); }
function yzEsSlotlar(e, n) { if (e.slotlar) return e.slotlar.slice(); if (e.duzen && e.duzen.length === n) return e.duzen.slice(); return yzTohum(n).map(function (t) { return e.tohumlar[t - 1] || null; }); }
function yzEsDokun(s) {
    let o = yzOku(), e = o.eleme; if (!e) return; let el = yzElemeHesapla(o);
    if (yzEslesmeBasladi(el)) { _yz.esDuzen = false; yzCiz(); return showToast('Maçlar başladı — eşleşme artık değişmez', 'error'); }
    if (_yz.esSec == null || _yz.esSec === s) { _yz.esSec = _yz.esSec === s ? null : s; return yzCiz(); }
    let a = _yz.esSec; _yz.esSec = null;
    if (e.slotlar && Math.floor(a / (el.n / 2)) !== Math.floor(s / (el.n / 2))) { yzCiz(); return showToast('Klasik ile makaralı yer değiştiremez (ayrı tablolar)', 'error'); }
    let sl = yzEsSlotlar(e, el.n);
    if (!sl[a] && !sl[s]) return yzCiz();
    yzGuncelle(function (x) { let l = yzEsSlotlar(x.eleme, el.n), z = l[a]; l[a] = l[s]; l[s] = z; if (x.eleme.slotlar) x.eleme.slotlar = l; else x.eleme.duzen = l; delete x.eleme.tekrarOnlendi; });
    yzCiz(); if (_yz.tv) yzTvCiz();
    showToast('↔️ ' + (sl[a] ? yzKisaAd(yzKAd(sl[a])) : 'BAY') + ' ↔ ' + (sl[s] ? yzKisaAd(yzKAd(sl[s])) : 'BAY') + ' yer değişti', 'success');
}
function yzEsSeritHTML(o, el) {
    let e = o.eleme; if (!e || el.bitti) return '';
    if (yzEslesmeBasladi(el)) { _yz.esDuzen = false; return ''; }
    let info = e.tekrarOnlendi && e.tekrarOnlendi.length ? '<br><span class="yz-alt">↔️ Geçen elemede karşılaşan ' + e.tekrarOnlendi.map(function (p) { return p.split('~').map(function (k) { return esc(yzKisaAd(yzKAd(k))); }).join(' – '); }).join(', ') + ' bu sefer ilk turda karşılaşmıyor.</span>' : '';
    return '<div class="yz-tk-serit yz-es-serit"><span><b>✋ Eşleşmeyi düzenle</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">' + (_yz.esDuzen ? '<b>İlk turda iki isme sırayla dokun</b> → yer değiştirirler (BAY dahil).' : 'Maçlar başlamadan iki sporcunun yerini değiştirebilirsin.') + '</span>' + info + '</span><span class="yz-cipler">'
        + (e.kura === 'kura' ? '<button class="yz-btn" onclick="yzKuraTv()">🔀 Kurayı TV\'de göster</button>' : '')
        + '<button class="yz-btn' + (_yz.esDuzen ? ' ana' : '') + '" onclick="yzEsDuzenAc(' + !_yz.esDuzen + ')">' + (_yz.esDuzen ? '✓ Bitti' : '✋ Düzenle') + '</button></span></div>';
}
// 🔀 Kura (sıralama turundan elemeye geçerken): ilk 2 yerinde kalır (tablonun ayrı yarılarına düşerler), gerisi karışır.
function yzKuraKaristir(l) { let k = l.slice(2); for (let i = k.length - 1; i > 0; i--) { let j = Math.floor(Math.random() * (i + 1)); let z = k[i]; k[i] = k[j]; k[j] = z; } return l.slice(0, 2).concat(k); }
function yzKuraTv() { yzGuncelle(function (x) { if (x.eleme) x.eleme.kuraT = Date.now(); }); _yz.kuraKapali = null; if (!_yz.tv) yzTvAc(); else yzTvCiz(); setTimeout(function () { if (_yz.tv) yzTvCiz(); }, 91000); }
// ↔️ Geçen elemede karşılaşanlar ilk turda tekrar karşılaşmasın (cihaz ayarı, varsayılan açık). Son biten elemenin eşleşmeleri saklanır.
function yzTekrarAcik() { try { return localStorage.getItem('dag_yz_tekrar') !== '0'; } catch (e) { return true; } }
function yzTekrarKutuHTML() { return '<label class="yz-onay"><input type="checkbox"' + (yzTekrarAcik() ? ' checked' : '') + ' onchange="try{localStorage.setItem(\'dag_yz_tekrar\',this.checked?\'1\':\'0\')}catch(e){}"> ↔️ Geçen elemede karşılaşanlar ilk turda tekrar karşılaşmasın' + yeniRozetGuvenli() + '</label>'; }
function yzSonEslesKaydet(o) {
    try {
        let e = o.eleme; if (!e) return; let s = JSON.parse(localStorage.getItem('dag_yz_son_esles') || 'null'); if (s && s.id === e.id) return;
        let p = []; yzTumMaclar(o).forEach(function (m) { if (m.a && m.b && !m.bay) p.push([m.a, m.b].sort().join('~')); });
        localStorage.setItem('dag_yz_son_esles', JSON.stringify({ id: e.id, p: p }));
    } catch (er) {}
}
function yzTekrarOnle(x) {
    try {
        if (!yzTekrarAcik() || x.slotlar) return;
        let s = JSON.parse(localStorage.getItem('dag_yz_son_esles') || 'null'); if (!s || !s.p || s.id === x.id) return;
        let n = yzIkininKuvveti(x.tohumlar.length), sl = yzTohum(n).map(function (t) { return x.tohumlar[t - 1] || null; }), set = {};
        s.p.forEach(function (p) { set[p] = 1; });
        let cak = function (a, b) { return !!(a && b && set[[a, b].sort().join('~')]); }, degisen = [];
        for (let i = 0; i < n / 2; i++) {
            if (!cak(sl[2 * i], sl[2 * i + 1])) continue;
            let ok = false;
            for (let d = 1; d < n / 2 && !ok; d++) [i + d, i - d].forEach(function (j) {
                if (ok || j < 0 || j >= n / 2) return;
                let A = sl[2 * i], B = sl[2 * i + 1], C = sl[2 * j], D = sl[2 * j + 1];
                if (!B || !D || cak(A, D) || cak(C, B)) return;
                sl[2 * i + 1] = D; sl[2 * j + 1] = B; degisen.push([A, B].join('~')); ok = true;
            });
        }
        if (degisen.length) { x.duzen = sl; x.tekrarOnlendi = degisen; }
    } catch (er) {}
}

// lig verilirse (👥 Gruplar ayrı) yalnız o yaş grubunun sporcuları, kendi sıralamalarıyla tohumlanır
function yzElemeBaslat(sayi, lig) {
    let o = yzOku(), d = o.durum; if (!d) return;
    let sira = yzSiralama(o).filter(function (r) { return !lig || yzLig(r.k) === lig; }).map(function (r) { return r.k; }).slice(0, sayi);
    if (sira.length < 2) return showToast('Eleme için en az 2 sporcu gerekli.', 'error');
    yzGuncelle(function (x) {
        Object.keys(x).forEach(function (a) { if (a.indexOf('m_') === 0) delete x[a]; });
        let ea = d.ayar.eleme || {}; if (_yz.beKura) sira = yzKuraKaristir(sira);
        x.eleme = { id: d.id, tohumlar: sira, bronz: ea.bronz !== false && sira.length >= 4, sistem: yzElemeSistem(ea), t: Date.now(), lig: lig || null, hedefler: Object.assign({}, ea.hedefler || {}), turSor: !!ea.turSor, soruldu: {}, elenen: yzElenenMod(ea) };
        if (_yz.beKura) { x.eleme.kura = 'kura'; x.eleme.kuraT = Date.now(); }
        delete x.teselli; delete x.kenar;
        if (!lig && _yz.elemeYayAyri !== false) { let sl = yzYaySlotlar(sira); if (sl) { x.eleme.slotlar = sl; x.eleme.bronz = false; x.eleme.genelFinal = false; } } // v433
        yzTekrarOnle(x.eleme);
        x.durum.asama = 'eleme'; x.sayac = null; if (!x.durum.ayar.setSure) x.durum.ayar.setSure = 120;
    });
    _yz.aktifMac = null; _yz.esDuzen = false; _yz.brSekme = null; yzCiz(); if (_yz.tv) yzTvCiz();
    showToast('⚔️ ' + (lig ? yzLigAd(lig) + ' elemesi' : 'Eleme') + ' başladı — ' + sira.length + ' sporcu · ' + YZ_ELEME_SISTEM[yzElemeSistem(d.ayar.eleme)].kisa, 'success');
}
function yzElemeyeDon() { yzGuncelle(function (x) { if (x.durum) x.durum.asama = 'eleme'; x.sayac = null; }); yzCiz(); if (_yz.tv) yzTvCiz(); }
function yzSiralamayaDon(bitir) {
    let son = yzGuncelle(function (x) { if (x.durum) x.durum.asama = 'bitti'; x.sayac = null; });
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    if (bitir && !(son && son.durum && son.durum.ayar.dogrudan)) yzArsivKaydet(son); // doğrudan elemede sıralama toplamı yok — arşiv/lig ortalamalarını bozmasın
    yzCiz(); if (_yz.tv) yzTvCiz();
}
function yzSonucElemeAyar(a, v) { yzGuncelle(function (x) { if (!x.durum) return; let e = Object.assign({}, x.durum.ayar.eleme || {}); e[a] = v; x.durum.ayar.eleme = e; }); yzCiz(); }
// Doğrudan eleme sonuçları: podyum + herkesin eleme sonucu + tablo (sıralama toplamı/grafik yok)
function yzDogrudanSonucHTML(o) {
    let d = o.durum, el = yzElemeHesapla(o), yerMap = {};
    if (el.bitti) yzSonEslesKaydet(o);
    el.yerler.forEach(function (y) { yerMap[y.k] = y; });
    // tur sırasına göre: en ileri giden üstte (yer → son oynadığı tur → tohum)
    let ileri = function (k) { let t = -1; el.maclar.forEach(function (m) { if (m.id !== 'bronz' && (m.a === k || m.b === k) && m.a && m.b) t = Math.max(t, m.tur); }); return t; };
    let liste = d.katilimci.slice().sort(function (a, b) { let ya = yerMap[a] ? yerMap[a].yer : 99, yb = yerMap[b] ? yerMap[b].yer : 99; return ya - yb || ileri(b) - ileri(a) || (el.seedOf[a] || 999) - (el.seedOf[b] || 999); });
    let satir = liste.map(function (k) { let y = yerMap[k], s = yzElemeSonucu(el, k) || 'Tabloya girmedi'; return '<div class="yz-dg-sonuc' + (y ? ' y' + y.yer : '') + '"><b>' + (y ? (y.yer === 1 ? '🥇' : y.yer === 2 ? '🥈' : y.yer === 3 ? '🥉' : y.yer + '.') : '·') + '</b><span>' + (el.seedOf[k] ? '<span class="yz-seed">' + el.seedOf[k] + '</span>' : '') + esc(yzKAd(k)) + '</span><small>' + esc(s) + '</small></div>'; }).join('');
    return '<div class="yz">'
        + '<div class="yz-sayfa-bas"><div><div class="yz-ust-etiket">' + yzKatEtiket(d) + 'DOĞRUDAN ELEME · ' + esc(d.ayar.mesafe) + ' · ' + yzSistemEtiket(el) + '</div><div class="yz-baslik">🏁 Sonuçlar</div></div>'
        + '<div class="yz-tur-btn"><button class="yz-btn tv" onclick="yzTvAc()">📺 TV ekranı</button><button class="yz-btn" onclick="yzElemeyeDon()">⚔️ Eleme tablosu</button><button class="yz-btn toren" onclick="yzTorenBaslat()">🏅 Madalya töreni</button><button class="yz-btn" onclick="yzAnaTemaAc()" title="Ekran teması">🎨 Tema</button><button class="yz-btn ana" onclick="yzYeniYarisma()">🔁 Yeni yarışma</button></div></div>'
        + yzPodyumHTML(o)
        + '<div class="yz-kart"><div class="yz-etiket">Tüm sonuçlar</div><div class="yz-dg-sonuclar">' + satir + '</div></div>'
        + '<div class="yz-kart"><div class="yz-etiket">Eleme tablosu</div><div class="yz-tablo-kap">' + yzBracketHTML(el, { tv: true }) + '</div></div>'
        + '</div>';
}
function yzElemeIptal() {
    let d0 = yzOku().durum;
    if (d0 && d0.ayar.dogrudan) {
        onayIste('Doğrudan eleme iptal edilsin mi? Girilen maçlar silinir, kuruluma dönülür (karneye işlenmiş oklar karnede kalır).', function () { yzYeniTur(); }, 'Elemeyi iptal et');
        return;
    }
    onayIste('Eleme maçları silinsin mi? Sıralama turu sonuçları kalır.', function () {
        yzGuncelle(function (x) { Object.keys(x).forEach(function (a) { if (a.indexOf('m_') === 0) delete x[a]; }); delete x.eleme; if (x.durum) x.durum.asama = 'bitti'; x.sayac = null; });
        yzCiz(); if (_yz.tv) yzTvCiz();
    }, 'Elemeyi sil');
}
function yzElemeMenu() {
    onayIste('<div style="text-align:left"><b>Eleme ayarları</b><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">'
        + (yzOku().durum && yzOku().durum.ayar.dogrudan ? '<button class="yz-btn" onclick="yzSiralamayaDon()">🏁 Sonuç ekranı</button>' : '<button class="yz-btn" onclick="yzSiralamayaDon()">📊 Sıralama turu sonuçlarına dön</button>')
        + (yzOku().eleme && yzOku().eleme.sistem !== 'toplam' ? '<button class="yz-btn" onclick="yzElemeHedefMenu()">🎯 Turların kazanma puanı (' + yzHedefOzet(yzOku().eleme) + ')</button>' : '')
        + '<button class="yz-btn" onclick="yzSesDegis()">' + (_yz.ses ? '🔔 Düdük sesleri açık (bu cihaz)' : '🔕 Düdük sesleri kapalı (bu cihaz)') + '</button>'
        + '<button class="yz-btn tehlike" onclick="document.getElementById(\'onay-modal\').style.display=\'none\'; yzElemeIptal()">🗑 Elemeyi sil</button></div></div>', null);
}
function yzMacSec(id) { if (yzTurBasiSor(yzMacBul(yzOku(), id), function () { yzMacSec(id); })) return; _yz.aktifMac = id; yzCiz(); let p = document.querySelector('.yz-mac'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function yzTumMaclar(o) { let e0 = yzElemeHesapla(o), l = e0.maclar.concat(e0.ekMaclar || []); if (o.teselli && o.durum && o.teselli.id === o.durum.id) l = l.concat(yzElemeHesapla(o, o.teselli).maclar); return l; }
function yzMacBul(o, macId) { return yzTumMaclar(o).find(function (x) { return x.id === macId; }); }
function yzMacSetGir(macId, taraf, setNo) {
    let o = yzOku(), d = o.durum, m = yzMacBul(o, macId); if (!d || !m || !m[taraf]) return;
    if (yzTurBasiSor(m, function () { yzMacSetGir(macId, taraf, setNo); })) return;
    let st = (m.setler || [])[setNo] || {}, mevcut = st[taraf];
    _yz.giris = { tip: 'set', macId: macId, taraf: taraf, setNo: setNo, id: d.id, k: m[taraf], oklar: mevcut ? mevcut.slice() : [], duzeltme: !!mevcut };
    yzGirisCiz();
}
function yzMacShootGir(macId, taraf) {
    let o = yzOku(), d = o.durum, m = yzMacBul(o, macId); if (!d || !m || !m[taraf]) return;
    let mevcut = m.shoot && m.shoot[taraf];
    _yz.giris = { tip: 'shoot', macId: macId, taraf: taraf, id: d.id, k: m[taraf], oklar: mevcut ? mevcut.slice() : [], duzeltme: !!mevcut };
    yzGirisCiz();
}
function yzMacGirisKaydet(g, d) {
    if (g.oklar.length < yzGirisOkSay(g, d)) return;
    let sirali = g.oklar.slice().sort(function (a, b) { return YZ_SIRA[b] - YZ_SIRA[a]; }), onceVardi = false;
    yzGuncelle(function (x) {
        let a = yzMacKey(g.id, g.macId), v = JSON.parse(JSON.stringify(x[a] || {}));
        if (g.tip === 'set') { v.setler = v.setler || []; while (v.setler.length <= g.setNo) v.setler.push({}); v.setler[g.setNo] = v.setler[g.setNo] || {}; onceVardi = !!v.setler[g.setNo][g.taraf]; v.setler[g.setNo][g.taraf] = sirali; }
        else { v.shoot = v.shoot || {}; onceVardi = !!v.shoot[g.taraf]; v.shoot[g.taraf] = sirali; delete v.shoot.yakin; }
        x[a] = v;
    });
    if (g.tip === 'set' && d.ayar.kayit && !onceVardi) yzGercekKaydet(g.k, g.oklar, d.ayar.mesafe, 'yarisma-eleme');
    let macId = g.macId, taraf = g.taraf, setNo = g.setNo, tip = g.tip;
    _yz.giris = null; yzGirisCiz();
    yzCiz(); if (_yz.tv) yzTvCiz();
    let m = yzMacBul(yzOku(), macId); if (!m) return;
    if (m.kazanan) { showToast('🏆 ' + yzKAd(m.kazananK) + ' maçı kazandı (' + m.puanA + '–' + m.puanB + ')', 'success'); return; }
    if (!_yz.siradaki || onceVardi) return;
    let diger = taraf === 'a' ? 'b' : 'a';
    if (tip === 'set') { let st = (m.setler || [])[setNo] || {}; if (!st[diger]) yzMacSetGir(macId, diger, setNo); }
    else if (!(m.shoot && m.shoot[diger])) yzMacShootGir(macId, diger);
}
function yzMacYakin(macId, taraf) {
    let d = yzOku().durum; if (!d) return;
    yzGuncelle(function (x) { let a = yzMacKey(d.id, macId), v = x[a] || {}; v.shoot = v.shoot || {}; v.shoot.yakin = taraf; x[a] = v; });
    yzCiz(); if (_yz.tv) yzTvCiz();
}
function yzMacSifirla(macId) {
    onayIste('Bu maçın girilmiş tüm setleri silinsin mi? (karneye işlenmiş oklar karnede kalır)', function () {
        let d = yzOku().durum; if (!d) return;
        yzGuncelle(function (x) { delete x[yzMacKey(d.id, macId)]; }); yzCiz(); if (_yz.tv) yzTvCiz();
    }, 'Sil');
}
function yzShootSayac() { yzSesHazirla(); let d = yzOku().durum; if (!d) return; yzGuncelle(function (o) { o.sayac = { basla: Date.now(), hazir: 0, sure: 40, seri: d.seri, faz: 'shoot' }; }); yzCiz(); }
function yzSporcuEtiket(el, k, kisa) { return k ? '<span class="yz-seed">' + (el.seedOf[k] || '') + '</span>' + esc(kisa ? yzKisaAd(yzKAd(k)) : yzKAd(k)) : '<span class="yz-alt">—</span>'; }
function yzMacPanelHTML(o, m, el) {
    let setSay = Math.max(el.sistem === 'toplam' ? 5 : (m.hedef || 6) - 1, m.setler.length), aktifSet = m.siradakiSet;
    let hucre = function (t, i) {
        let st = m.setler[i], v = st ? (t === 'a' ? st.ta : st.tb) : null, diger = st ? (t === 'a' ? st.tb : st.ta) : null;
        let cls = 'yz-mac-s' + (v != null && diger != null ? (v > diger ? ' kaz' : v < diger ? ' kay' : ' ber') : '') + (i === aktifSet && !m.kazanan ? ' aktif' : '');
        let tik = v != null || (i <= aktifSet && !m.kazanan && !m.shootGerek);
        return '<td class="' + cls + (tik ? ' tik' : '') + '"' + (tik ? ' onclick="yzMacSetGir(\'' + m.id + '\',\'' + t + '\',' + i + ')"' : '') + '>' + (v != null ? v : '·') + '</td>';
    };
    let shootH = function (t) { let sh = m.shoot && m.shoot[t]; return '<td class="yz-mac-s so' + (sh ? '' : ' bos') + (m.shootGerek && !m.kazanan ? ' tik' : '') + '"' + (m.shootGerek ? ' onclick="yzMacShootGir(\'' + m.id + '\',\'' + t + '\')"' : '') + '>' + (sh ? sh[0] : (m.shootGerek ? '?' : '·')) + '</td>'; };
    let satir = function (t) {
        let k = m[t], hucreler = ''; for (let i = 0; i < setSay; i++) hucreler += hucre(t, i);
        return '<tr class="' + (m.kazanan === t ? 'kazanan' : m.kazanan ? 'kaybeden' : '') + '"><td class="yz-mac-ad">' + yzSporcuEtiket(el, k) + '</td>' + hucreler + shootH(t) + '<td class="yz-mac-p">' + (t === 'a' ? m.puanA : m.puanB) + '</td></tr>';
    };
    let topM = el.sistem === 'toplam', bas = '<th></th>'; for (let i = 0; i < setSay; i++) bas += '<th>' + (topM ? 'SERİ ' : 'SET ') + (i + 1) + '</th>'; bas += '<th>SO</th><th>' + (topM ? 'TOPLAM' : 'PUAN') + '</th>';
    let aksiyon;
    if (m.kazanan) {
        let sonraki = el.maclar.find(function (x) { return x.oynanabilir && x.id !== m.id; });
        aksiyon = '<div class="yz-mac-sonuc">🏆 <b>' + esc(yzKAd(m.kazananK)) + '</b> ' + (m.elle ? 'üst tura çıktı (koç kararı)' : 'kazandı · ' + m.puanA + '–' + m.puanB) + '</div>' + (sonraki ? '<button class="yz-btn ana buyuk" onclick="yzMacSec(\'' + sonraki.id + '\')">▶ Sıradaki maç: ' + esc(sonraki.turAd) + '</button>' : '');
    } else if (m.shootGerek) {
        let sh = m.shoot || {}, esit = sh.a && sh.b && !m.kazanan;
        aksiyon = '<div class="yz-bilgi">🎯 ' + (topM ? 'Toplamlar eşit (' + m.puanA + '–' + m.puanB + ')' : m.puanA + '–' + m.puanB) + ' — <b>shoot-off</b>: iki sporcu da tek ok atar, yüksek puan kazanır. <button class="yz-btn" onclick="yzShootSayac()">⏱ 40 sn başlat</button></div>'
            + '<div class="yz-mac-btnler">' + ['a', 'b'].map(function (t) { return '<button class="yz-btn' + (sh[t] ? '' : ' ana') + ' buyuk" onclick="yzMacShootGir(\'' + m.id + '\',\'' + t + '\')">' + esc(yzKisaAd(yzKAd(m[t]))) + ' — shoot-off oku' + (sh[t] ? ' ✓' : '') + '</button>'; }).join('') + '</div>'
            + (esit ? '<div class="yz-bilgi">Oklar eşit (' + sh.a[0] + ') — merkeze hangisi daha yakın?<div class="yz-mac-btnler">' + ['a', 'b'].map(function (t) { return '<button class="yz-btn ana" onclick="yzMacYakin(\'' + m.id + '\',\'' + t + '\')">' + esc(yzKisaAd(yzKAd(m[t]))) + '</button>'; }).join('') + '</div></div>' : '');
    } else {
        let st = m.setler[aktifSet] || {};
        aksiyon = '<div class="yz-mac-btnler">' + ['a', 'b'].map(function (t) { return '<button class="yz-btn' + (st[t] ? '' : ' ana') + ' buyuk" onclick="yzMacSetGir(\'' + m.id + '\',\'' + t + '\',' + aktifSet + ')">' + esc(yzKisaAd(yzKAd(m[t]))) + ' — ' + (aktifSet + 1) + (topM ? '. seri' : '. set') + (st[t] ? ' ✓' : '') + '</button>'; }).join('') + '</div>';
    }
    return '<div class="yz-kart yz-mac"><div class="yz-mac-bas"><div class="yz-ust-etiket">' + esc(m.turAd).toLocaleUpperCase('tr-TR') + (el.sistem !== 'toplam' ? ' · ' + (m.hedef || 6) + ' PUAN' : '') + '</div>' + (el.sistem !== 'toplam' ? '<button class="yz-link" onclick="yzElemeHedefMenu()">🎯 Puanı değiştir</button>' : '') + '<button class="yz-link" onclick="yzMacSifirla(\'' + m.id + '\')">Maçı sıfırla</button></div>'
        + '<div class="yz-mac-skor"><div class="yz-mac-taraf' + (m.kazanan === 'a' ? ' kaz' : '') + '">' + yzSporcuEtiket(el, m.a) + '</div><div class="yz-mac-puan"><b>' + m.puanA + '</b><span>–</span><b>' + m.puanB + '</b></div><div class="yz-mac-taraf sag' + (m.kazanan === 'b' ? ' kaz' : '') + '">' + yzSporcuEtiket(el, m.b) + '</div></div>'
        + '<div class="yz-tablo-kap"><table class="yz-mac-tablo"><thead><tr>' + bas + '</tr></thead><tbody>' + satir('a') + satir('b') + '</tbody></table></div>'
        + aksiyon + yzMacYonetHTML(m) + '</div>';
}
// 🛠 maç yönetimi (v430, kullanıcı maç içindeyken: "düzeltmemi sağla, üst tura çıktı gibi yönetme imkânı sun")
function yzMacYonetHTML(m) {
    let girisVar = (m.setler || []).some(function (s) { return s && (s.a || s.b); }) || !!(m.shoot && (m.shoot.a || m.shoot.b));
    let ad = function (t) { return esc(yzKisaAd(yzKAd(m[t]))); };
    return '<div class="yz-mac-yonet" style="margin-top:12px;padding-top:10px;border-top:1px dashed var(--border-color,rgba(127,127,127,.3));display:flex;flex-wrap:wrap;gap:8px;align-items:center">'
        + '<span class="yz-alt" style="flex:1 1 220px">🛠 <b>Yönet</b>' + yeniRozetGuvenli() + ' · ✏️ yanlış puan mı? Tablodaki sayıya dokun, düzelt.</span>'
        + (girisVar ? '<button class="yz-btn" onclick="yzMacSonSil(\'' + m.id + '\')">⌫ Son girişi sil</button>' : '')
        + (m.elle ? '<button class="yz-btn" onclick="yzMacElle(\'' + m.id + '\',null)">↩ Koç kararını geri al</button>'
            : !m.kazanan ? ['a', 'b'].map(function (t) { return '<button class="yz-btn" onclick="yzMacElle(\'' + m.id + '\',\'' + t + '\')">⏫ ' + ad(t) + ' tura çıksın</button>'; }).join('')
            : '<button class="yz-btn" onclick="yzMacElle(\'' + m.id + '\',\'' + (m.kazanan === 'a' ? 'b' : 'a') + '\')">🔄 Kazanan ' + ad(m.kazanan === 'a' ? 'b' : 'a') + ' olsun</button>')
        + '</div>';
}
function yzMacElle(macId, t) {
    let o = yzOku(), d = o.durum, m = yzMacBul(o, macId); if (!d || !m) return;
    let yap = function () {
        yzGuncelle(function (x) { let a = yzMacKey(d.id, macId), v = JSON.parse(JSON.stringify(x[a] || {})); if (t) v.elle = t; else delete v.elle; x[a] = v; });
        let mm = yzMacBul(yzOku(), macId); _yz.aktifMac = macId; yzCiz(); if (_yz.tv) yzTvCiz();
        showToast(t ? '⏫ ' + yzKAd(m[t]) + ' üst tura çıktı' : '↩ Koç kararı geri alındı' + (mm && mm.kazananK ? ' — puanlara göre ' + yzKAd(mm.kazananK) : ''), 'success');
    };
    if (!t) return yap();
    onayIste('<b>' + esc(yzKAd(m[t])) + '</b> bu maçı kazanmış sayılıp üst tura çıksın mı?<br><span style="font-size:13px;opacity:.8">Girilen puanlar silinmez; "Koç kararını geri al" ile puanlara dönülür.</span>', yap, '⏫ Tura çıksın');
}
function yzMacSonSil(macId) {
    let d = yzOku().durum; if (!d) return; let silinen = null;
    yzGuncelle(function (x) {
        let a = yzMacKey(d.id, macId), v = JSON.parse(JSON.stringify(x[a] || {}));
        if (v.shoot && (v.shoot.a || v.shoot.b)) { if (v.shoot.yakin) delete v.shoot.yakin; else if (v.shoot.b) { delete v.shoot.b; silinen = 'shoot-off'; } else { delete v.shoot.a; silinen = 'shoot-off'; } if (!v.shoot.a && !v.shoot.b) delete v.shoot; if (!silinen) silinen = 'merkeze yakın seçimi'; }
        else if (v.setler) {
            for (let i = v.setler.length - 1; i >= 0 && !silinen; i--) { let s = v.setler[i] || {}; if (s.b) { delete s.b; silinen = (i + 1) + '. set'; } else if (s.a) { delete s.a; silinen = (i + 1) + '. set'; } }
            while (v.setler.length && !(v.setler[v.setler.length - 1] || {}).a && !(v.setler[v.setler.length - 1] || {}).b) v.setler.pop();
        }
        x[a] = v;
    });
    _yz.aktifMac = macId; yzCiz(); if (_yz.tv) yzTvCiz();
    showToast(silinen ? '⌫ Son giriş silindi (' + silinen + ') — karneye işlenmiş oklar karnede kalır' : 'Silinecek giriş yok', silinen ? 'success' : 'info');
}
// v545 (2026-12-10, kullanıcı taslaktan "üçünü de koy"): eleme tablosu 2.0 — turlar arası bağlantı çizgileri (kazananın yolu
// turuncu), satırda fotoğraf + kazanılan set noktaları, CANLI / SIRADAKİ / SÜRPRİZ rozetleri, şampiyon sütunu; bronz ve elenenler
// maçları tablonun altında kendi küçük tablolarında. Telefonda tur sekmeleri (yzBrTelHTML). Çizgiler CSS: .cift (iki maç → bir maç
// dirseği), .duz (bir → bir), .gelen (soldan gelen kısa çizgi); hücreler flex:1 olduğu için sonraki turun maçı iki maçın ortasına düşer.
function yzBrSiradaki(el) { let s = el.maclar.concat(el.ekMaclar || []).find(function (m) { return m.oynanabilir && !m.suruyor; }); return s ? s.id : null; }
function yzBrSurpriz(el, m) { let a = el.seedOf[m.kazananK], b = el.seedOf[m.kaybedenK]; return !!(m.bitti && !m.bay && !m.elle && a && b && a - b >= 2); }
function yzBrHucreHTML(el, m, sec) {
    let gizli = m.bos && sec.gizliBos, duzen = sec.duzen && !sec.tv && m.tur === 0 && !m.ek && m.id !== 'bronz' && !el.ayriGenel;
    let setK = function (t) { if (m.toplamMi || !m.a || !m.b) return 0; return (m.setler || []).filter(function (s) { return s.sayildi && (t === 'a' ? s.ta > s.tb : s.tb > s.ta); }).length; };
    let sat = function (t) {
        let k = m[t], nk = setK(t), slot = 2 * m.i + (t === 'b' ? 1 : 0);
        return '<div class="yz-bm-s' + (m.kazanan === t ? ' kaz' : m.kazanan && !m.bay ? ' kay' : '') + (duzen ? ' duzen' + (_yz.esSec === slot ? ' sec' : '') : '') + '"' + (duzen ? ' onclick="event.stopPropagation();yzEsDokun(' + slot + ')"' : '') + '>'
            + (k ? yzFotoYuz(k, 'yz-bm-foto') : '<span class="yz-yuz yz-bm-foto bos"></span>')
            + '<span class="yz-bm-ad">' + (k ? yzSporcuEtiket(el, k, true) : '<span class="yz-alt">' + (m.bay ? 'BAY' : m.bos ? '—' : '…') + '</span>') + '</span>'
            + (nk ? '<span class="yz-bm-nok">' + '<i></i>'.repeat(Math.min(nk, 5)) + '</span>' : '')
            + '<b>' + (m.bay || m.bos || !m.a || !m.b ? '' : m.elle ? (m.kazanan === t ? '⏫' : '') : (t === 'a' ? m.puanA : m.puanB)) + '</b></div>';
    };
    let rz = m.suruyor ? '<span class="yz-bm-rz canli">CANLI' + (!m.toplamMi && m.siradakiSet != null ? ' · ' + (m.siradakiSet + 1) + '. SET' : '') + '</span>'
        : sec.siradaki === m.id ? '<span class="yz-bm-rz sira">SIRADAKİ</span>' : yzBrSurpriz(el, m) ? '<span class="yz-bm-rz surpriz">SÜRPRİZ</span>' : '';
    let cls = 'yz-bm' + (m.id === 'bronz' ? ' bronz' : '') + (m.suruyor ? ' suruyor' : '') + (m.oynanabilir ? ' oyn' : '') + (sec.siradaki === m.id ? ' sira' : '') + (m.id === _yz.aktifMac && !sec.tv ? ' aktif' : '') + (m.bitti ? ' bitti' : '') + (m.bos ? ' bos' : '');
    let tik = !sec.tv && (m.oynanabilir || (m.a && m.b)) ? ' onclick="yzMacSec(\'' + m.id + '\')"' : sec.tv && m.oynanabilir ? ' onclick="yzTvMacOdak(\'' + m.id + '\')" style="cursor:pointer" title="Skor girmek için öne al"' : '';
    return '<div class="yz-br-hucre' + (m.kazanan && !m.bos ? ' yol' : '') + (m.a || m.b ? ' dolu' : '') + (gizli ? ' gizli' : '') + '">' + (sec.adGoster ? '<div class="yz-br-tel-ad">' + esc(m.turAd) + '</div>' : '') + (gizli ? '' : rz)
        + '<div class="' + cls + '"' + (gizli ? ' style="visibility:hidden"' : tik) + '>' + sat('a') + sat('b') + '</div></div>';
}
function yzBrKolonlarHTML(el, kolonlar, adlar, sec, sonKol) {
    return '<div class="yz-bracket">' + kolonlar.map(function (ms, t) {
        let snr = kolonlar[t + 1], cift = snr && snr.length * 2 === ms.length, duz = (snr && !cift) || (!snr && !!sonKol);
        return '<div class="yz-br-kol' + (cift ? ' cift' : duz ? ' duz' : '') + (t ? ' gelen' : '') + '"><div class="yz-br-tur">' + esc(adlar[t] || '') + '</div><div class="yz-br-maclar">' + ms.map(function (m) { return yzBrHucreHTML(el, m, sec); }).join('') + '</div></div>';
    }).join('') + (sonKol || '') + '</div>';
}
function yzBrSampiyonHTML(el) {
    let s = el.yerler.find(function (y) { return y.yer === 1; });
    return '<div class="yz-br-kol yz-br-sam"><div class="yz-br-tur">Şampiyon</div><div class="yz-br-maclar"><div class="yz-br-hucre' + (s ? ' dolu' : '') + '"><div class="yz-br-kupa' + (s ? ' var' : '') + '">'
        + (s ? yzFotoYuz(s.k, 'yz-kupa-foto') + '<b>' + esc(yzKAd(s.k)) + '</b><small>🏆 Şampiyon</small>' : '<span class="yz-kupa-ik">🏆</span><small>Final bekleniyor</small>') + '</div></div></div></div>';
}
function yzBrEkHTML(el, sec) {
    let g = [];
    if (el.bronzMac) g.push({ baslik: el.mod === 'yer' ? '🥉 3. yer maçı (bronz)' : '🥉 Bronz madalya', kolonlar: [[el.bronzMac]], bas: 3 });
    g = g.concat(el.ek || []).sort(function (a, b) { return (a.bas || 0) - (b.bas || 0); });
    if (!g.length) return '';
    return '<div class="yz-br-ekler">' + g.map(function (x) {
        return '<div class="yz-br-grup"><div class="yz-br-grup-ad">' + esc(x.baslik) + '</div>' + yzBrKolonlarHTML(el, x.kolonlar, x.kolonlar.map(function (ms) { return x.kolonlar.length > 1 && ms[0] && x.baslik.indexOf(ms[0].turAd) === -1 ? ms[0].turAd : ''; }), sec) + '</div>';
    }).join('') + '</div>';
}
function yzBracketHTML(el, sec) {
    sec = Object.assign({}, sec || {}); if (sec.siradaki === undefined) sec.siradaki = yzBrSiradaki(el);
    if (el.ayri) return yzBracketAyriHTML(el, sec);
    let kol = el.turlar.map(function (ad, t) { return el.maclar.filter(function (m) { return m.tur === t && m.id !== 'bronz'; }); });
    return '<div class="yz-br-sarici">' + yzBrKolonlarHTML(el, kol, el.turlar, sec, yzBrSampiyonHTML(el)) + yzBrEkHTML(el, sec) + '</div>';
}
// v431: klasik/makaralı ayrı tablo — her yay kendi küçük tablosu (yalnız boş BAY turları atlanır), yan yana; TV'de sığar.
function yzBracketAyriHTML(el, sec) {
    let h = el.n / 2, grupTur = Math.log2(el.n) - 1, s2 = Object.assign({}, sec, { gizliBos: true });
    let grup = function (gi) {
        let yari = (el.slotlar || []).slice(gi * h, (gi + 1) * h).filter(Boolean).length, hG = 2; while (hG < yari) hG *= 2;
        let r0 = Math.max(0, Math.log2(h) - Math.log2(hG)), kols = [], adlar = [];
        for (let t = r0; t < grupTur; t++) {
            let adet = el.n / Math.pow(2, t + 1), ms = el.maclar.filter(function (m) { return m.tur === t && m.id !== 'bronz' && (gi ? m.i >= adet / 2 : m.i < adet / 2); });
            kols.push(ms); adlar.push(t === grupTur - 1 ? 'Final' : (ms[0] ? ms[0].turAd.replace(/^(Klasik|Makaralı) /, '') : ''));
        }
        return '<div class="yz-br-grup" style="flex:0 1 auto;min-width:0"><div class="yz-br-grup-ad">' + (gi ? '⚙️ MAKARALI' : '🏹 KLASİK') + '</div>' + yzBrKolonlarHTML(el, kols, adlar, s2) + '</div>';
    };
    let genel = '';
    if (el.genel) { let f = el.maclar.find(function (m) { return m.tur === grupTur && m.id !== 'bronz'; }); if (f) genel = '<div class="yz-br-grup" style="flex:0 0 auto"><div class="yz-br-grup-ad">🏆 GENEL FİNAL</div>' + yzBrKolonlarHTML(el, [[f]], [''], Object.assign({}, s2, { duzen: false })) + '</div>'; }
    return '<div class="yz-br-ayri" style="display:flex;flex-wrap:wrap;gap:14px 28px;align-items:flex-start">' + grup(0) + grup(1) + genel + '</div>';
}
// 📱 Telefonda tur sekmeleri: tablo yana taşmasın — üstte turlar (Bronz / Elenenler dahil), altta o turun maçları büyük kart.
function yzBrTelHTML(el, sec) {
    sec = Object.assign({}, sec || {}); sec.siradaki = yzBrSiradaki(el);
    let sek = el.turlar.map(function (ad, t) { return { ad: ad, ms: el.maclar.filter(function (m) { return m.tur === t && m.id !== 'bronz' && !m.bos; }) }; });
    if (el.bronzMac) sek.push({ ad: 'Bronz', ms: [el.bronzMac], adGoster: false });
    if ((el.ekMaclar || []).length) sek.push({ ad: 'Elenenler', ms: [].concat.apply([], (el.ek || []).map(function (g) { return [].concat.apply([], g.kolonlar); })).filter(function (m) { return !m.bos; }), adGoster: true });
    sek = sek.filter(function (s) { return s.ms.length; }); if (!sek.length) return '';
    let akt = sek.findIndex(function (s) { return s.ad === _yz.brSekme; });
    if (akt < 0) akt = sek.findIndex(function (s) { return s.ms.some(function (m) { return m.suruyor; }); });
    if (akt < 0) akt = sek.findIndex(function (s) { return s.ms.some(function (m) { return m.oynanabilir; }); });
    if (akt < 0) akt = sek.length - 1;
    let cip = sek.map(function (s, i) {
        let bit = s.ms.filter(function (m) { return m.bitti; }).length, can = s.ms.some(function (m) { return m.suruyor; });
        return '<button class="yz-br-sekme' + (i === akt ? ' aktif' : '') + '" onclick="_yz.brSekme=decodeURIComponent(\'' + encodeURIComponent(s.ad).replace(/'/g, '%27') + '\');yzCiz()">' + esc(s.ad) + '<small>' + (can ? '● canlı' : bit === s.ms.length ? '✓ bitti' : bit + '/' + s.ms.length) + '</small></button>';
    }).join('');
    let s = sek[akt], sc = Object.assign({}, sec, { adGoster: !!s.adGoster });
    return '<div class="yz-br-sekmeler">' + cip + '</div><div class="yz-br-tel">' + s.ms.map(function (m) { return yzBrHucreHTML(el, m, sc); }).join('') + '</div>'
        + '<button class="yz-btn" style="margin-top:10px;width:100%" onclick="_yz.brTam=true;yzCiz()">⤢ Tüm tabloyu gör</button>';
}
function yzElemeTabloAlanHTML(el) {
    let tel = window.innerWidth <= 640, sec = { duzen: !!_yz.esDuzen };
    if (tel && !_yz.brTam) return yzBrTelHTML(el, sec);
    return (tel ? '<button class="yz-btn" style="margin-bottom:8px" onclick="_yz.brTam=false;yzCiz()">☰ Tur tur görünüm</button>' : '') + '<div class="yz-tablo-kap">' + yzBracketHTML(el, sec) + '</div>';
}
// 🔀 TV'de kura açılışı (v545): kura ile kurulan elemede ilk tur eşleşmeleri tek tek açılır (TV yeniden çizilse de animasyon kaldığı yerden).
function yzTvKuraHTML(o, el) {
    let e = o.eleme; if (!e || !e.kuraT || _yz.kuraKapali === e.kuraT || Date.now() - e.kuraT > 90000 || yzEslesmeBasladi(el)) return '';
    if (!_yz.kuraZaman || _yz.kuraZaman.t !== e.kuraT) _yz.kuraZaman = { t: e.kuraT, bas: Date.now() };
    let gecen = (Date.now() - _yz.kuraZaman.bas) / 1000, ms = el.maclar.filter(function (m) { return m.tur === 0 && !m.bos; });
    let kisi = function (k) { return k ? '<span>' + yzFotoYuz(k) + '<b>' + esc(yzKAd(k)) + '</b></span>' : '<span class="bay">BAY</span>'; };
    return '<div class="yz-tv-kura"><button class="yz-tv-kapat" onclick="_yz.kuraKapali=' + e.kuraT + ';yzTvCiz()">✕ Kapat</button><div class="yz-tv-kura-bas">🔀 KURA ÇEKİLDİ · İLK TUR</div><div class="yz-tv-kura-izgara">'
        + ms.map(function (m, i) { return '<div class="yz-tv-kura-mac" style="animation-delay:' + (0.6 + i * 1.4 - gecen).toFixed(2) + 's">' + kisi(m.a) + '<span class="vs">–</span>' + kisi(m.b) + '</div>'; }).join('') + '</div></div>';
}
function yzYayAyirSeritHTML(o, el) {
    let e = o.eleme; if (!e || (el.bitti && !el.ayri) || (el.bitti && el.genel)) return '';
    if (el.ayri) return '<div class="yz-tk-serit"><span><b>🏹 Klasik ve ⚙️ makaralı ayrı eşleşiyor</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">Her yay kendi sıralamasıyla, kendi finali. Genel final (iki şampiyon karşılaşır): <b>' + (el.genel ? 'açık' : 'kapalı') + '</b></span></span>'
        + '<span class="yz-cipler"><button class="yz-btn' + (el.genel ? ' ana' : '') + '" onclick="yzElemeGenelFinal()">🏆 Genel final ' + (el.genel ? 'açık' : 'kapalı') + '</button><button class="yz-btn" onclick="yzElemeYayAyir(false)">Karışık tabloya dön</button></span></div>';
    if (!yzYaySlotlar(e.tohumlar)) return '';
    return '<div class="yz-tk-serit"><span><b>🏹⚙️ Klasik ve makaralı karışık eşleşmiş</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">Ayırınca klasikler kendi aralarında, makaralılar kendi aralarında sıralamaya göre eşleşir; her yayın kendi finali olur.</span></span><button class="yz-btn ana buyuk" onclick="yzElemeYayAyir(true)">Yay türüne göre ayır</button></div>';
}
function yeniRozetGuvenli() { try { return typeof yeniRozet === 'function' ? ' ' + yeniRozet() : ''; } catch (e) { return ''; } }
function yzElemeYayAyir(ac) {
    let o = yzOku(), e = o.eleme; if (!e) return;
    if (ac && !yzYaySlotlar(e.tohumlar)) return showToast('Tabloda iki yay türü yok.', 'warning');
    let girildi = Object.keys(o).some(function (a) { return a.indexOf('m_' + e.id + '_') === 0; });
    let yap = function () {
        yzGuncelle(function (x) {
            Object.keys(x).forEach(function (a) { if (a.indexOf('m_') === 0) delete x[a]; });
            if (ac) { x.eleme.slotlar = yzYaySlotlar(x.eleme.tohumlar); x.eleme.bronz = false; }
            else { delete x.eleme.slotlar; x.eleme.bronz = x.eleme.tohumlar.length >= 4 && ((x.durum && x.durum.ayar.eleme) || {}).bronz !== false; }
        });
        _yz.aktifMac = null; yzCiz(); if (_yz.tv) yzTvCiz();
        showToast(ac ? '🏹⚙️ Klasik ve makaralı ayrı eşleşti' : 'Karışık tabloya dönüldü', 'success');
    };
    if (girildi) onayIste('Girilmiş maç sonuçları silinir ve tablo yeniden kurulur. Devam edilsin mi?', yap, 'Yeniden kur'); else yap();
}
function yzElemeGenelFinal() { yzGuncelle(function (x) { if (x.eleme) x.eleme.genelFinal = !x.eleme.genelFinal; }); _yz.aktifMac = null; yzCiz(); if (_yz.tv) yzTvCiz(); }
// 👥 Kenar yarışması (v432, kullanıcı: "kalan sporcular, kenarda 3 kişi diyelim, kendi arasında yarışsın"): eleme sürerken
// seçilen sporcular (elenenler / tabloya girmeyenler) aynı anda seri atar (3 ok), toplamla sıralanır. o.kenar = { id, kisiler, seriSay, skor{k:[[oklar]]}, bitti }.
function yzKenarSira(kn) {
    return (kn.kisiler || []).map(function (k) {
        let s = (kn.skor || {})[k] || [], top = 0, on = 0, x = 0, gir = 0;
        s.forEach(function (a) { if (!a) return; gir++; top += yzTop(a); a.forEach(function (p) { if (p === 'X') { x++; on++; } else if (p === '10') on++; }); });
        return { k: k, s: s, top: top, on: on, x: x, gir: gir };
    }).sort(function (a, b) { return b.top - a.top || b.on - a.on || b.x - a.x; }).map(function (r, i, l) { r.sira = i && r.top === l[i - 1].top && r.on === l[i - 1].on && r.x === l[i - 1].x ? l[i - 1].sira : i + 1; return r; });
}
function yzKenarAday(o) { // elenenler + tabloya girmeyenler önce işaretli
    let d = o.durum, el = o.eleme ? yzElemeHesapla(o) : null, elenen = {}, oynayan = {};
    if (el) el.maclar.forEach(function (m) { if (m.kaybedenK) elenen[m.kaybedenK] = 1; if (m.oynanabilir) { oynayan[m.a] = 1; oynayan[m.b] = 1; } });
    return (d.katilimci || []).map(function (k) { return { k: k, sec: !!elenen[k] || !(el && el.seedOf[k]), oynuyor: !!oynayan[k] }; });
}
function yzKenarAc() {
    let o = yzOku(); if (!o.durum) return; let l = yzKenarAday(o);
    _yz.kenarSec = {}; l.forEach(function (x) { if (x.sec) _yz.kenarSec[x.k] = 1; }); _yz.kenarSeri = 3;
    onayIste('<div style="text-align:left"><b>👥 Kenar yarışması</b><div class="yz-alt" style="margin:4px 0 10px">Kenarda bekleyenler kendi aralarında seri atar (3 ok), toplamı en yüksek kazanır. Elenenler işaretli geldi.</div>'
        + '<div style="display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow:auto">' + l.map(function (x) { return '<label class="yz-onay" style="margin:0"><input type="checkbox"' + (x.sec ? ' checked' : '') + ' onchange="if(this.checked)_yz.kenarSec[decodeURIComponent(\'' + encodeURIComponent(x.k) + '\')]=1; else delete _yz.kenarSec[decodeURIComponent(\'' + encodeURIComponent(x.k) + '\')]"> ' + esc(yzKAd(x.k)) + (x.oynuyor ? ' <small class="yz-alt">· şu an maçta</small>' : '') + '</label>'; }).join('') + '</div>'
        + '<div class="yz-etiket" style="margin-top:10px">Kaç seri?</div><div class="yz-cipler" id="yz-kenar-seri">' + [2, 3, 5].map(function (n) { return '<button class="yz-cip' + (n === 3 ? ' aktif' : '') + '" onclick="_yz.kenarSeri=' + n + ';this.parentNode.querySelectorAll(\'.yz-cip\').forEach(function(b){b.classList.remove(\'aktif\')});this.classList.add(\'aktif\')">' + n + ' seri</button>'; }).join('') + '</div></div>',
        yzKenarBaslat, '👥 Başlat');
}
function yzKenarBaslat() {
    let o = yzOku(), kisiler = (o.durum.katilimci || []).filter(function (k) { return _yz.kenarSec && _yz.kenarSec[k]; });
    if (kisiler.length < 2) return showToast('Kenar yarışması için en az 2 sporcu seç.', 'error');
    yzGuncelle(function (x) { x.kenar = { id: 'kn' + Date.now().toString(36), d: x.durum.id, kisiler: kisiler, seriSay: _yz.kenarSeri || 3, skor: {}, t: Date.now() }; });
    yzCiz(); if (_yz.tv) yzTvCiz();
    showToast('👥 Kenar yarışması başladı — ' + kisiler.length + ' sporcu · ' + (_yz.kenarSeri || 3) + ' seri', 'success');
}
function yzKenarGir(kEnc, seri) {
    let o = yzOku(), d = o.durum, kn = o.kenar; if (!d || !kn) return; let k = decodeURIComponent(kEnc), mev = ((kn.skor || {})[k] || [])[seri];
    _yz.giris = { tip: 'kenar', id: d.id, k: k, seri: seri, oklar: mev ? mev.slice() : [], duzeltme: !!mev };
    yzGirisCiz();
}
function yzKenarKaydet(g, d) {
    if (g.oklar.length < 3) return;
    let sirali = g.oklar.slice().sort(function (a, b) { return YZ_SIRA[b] - YZ_SIRA[a]; }), once = false;
    yzGuncelle(function (x) { if (!x.kenar) return; let s = Object.assign({}, x.kenar.skor || {}), arr = (s[g.k] || []).slice(); once = !!arr[g.seri]; while (arr.length < g.seri) arr.push(null); arr[g.seri] = sirali; s[g.k] = arr; x.kenar.skor = s; });
    if (d.ayar.kayit && !once) try { yzGercekKaydet(g.k, g.oklar, d.ayar.mesafe, 'yarisma-kenar'); } catch (e) {}
    _yz.giris = null; yzGirisCiz(); yzCiz(); if (_yz.tv) yzTvCiz();
    if (_yz.siradaki && !once) { // sıradaki: bu seride girilmemiş ilk kişi
        let kn = yzOku().kenar, sonraki = kn && kn.kisiler.find(function (k) { return !((kn.skor || {})[k] || [])[g.seri]; });
        if (sonraki) yzKenarGir(encodeURIComponent(sonraki), g.seri);
        else if (kn && g.seri + 1 < kn.seriSay) showToast('✅ ' + (g.seri + 1) + '. seri tamam — sıradaki seri', 'success');
    }
}
function yzKenarBitir() {
    let kn = yzOku().kenar; if (!kn) return; let r = yzKenarSira(kn);
    yzGuncelle(function (x) { if (x.kenar) x.kenar.bitti = true; }); yzCiz(); if (_yz.tv) yzTvCiz();
    if (r[0]) showToast('🏆 Kenar yarışması: ' + r.filter(function (x) { return x.sira === 1; }).map(function (x) { return yzKAd(x.k); }).join(' & ') + ' (' + r[0].top + ')', 'success');
}
function yzKenarSil() { onayIste('Kenar yarışması kapatılsın mı? (karneye işlenmiş oklar karnede kalır)', function () { yzGuncelle(function (x) { delete x.kenar; }); yzCiz(); if (_yz.tv) yzTvCiz(); }, 'Kapat'); }
function yzKenarKartHTML(o) {
    let d = o.durum, kn = o.kenar;
    if (!kn || kn.d !== d.id) return '<div class="yz-tk-serit"><span><b>👥 Kenarda bekleyenler var mı?</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">Elenenler ya da sırası gelmeyenler kendi aralarında seri atıp yarışsın.</span></span><button class="yz-btn ana" onclick="yzKenarAc()">👥 Kenar yarışması</button></div>';
    let r = yzKenarSira(kn), n = kn.seriSay, aktif = 0; while (aktif < n - 1 && kn.kisiler.every(function (k) { return ((kn.skor || {})[k] || [])[aktif]; })) aktif++;
    let bas = '<tr><th></th><th></th>' + Array.from({ length: n }, function (_, i) { return '<th>' + (i + 1) + '. seri</th>'; }).join('') + '<th>TOPLAM</th></tr>';
    let sat = r.map(function (x) { return '<tr><td><b>' + (kn.bitti ? (x.sira === 1 ? '🥇' : x.sira === 2 ? '🥈' : x.sira === 3 ? '🥉' : x.sira + '.') : x.sira + '.') + '</b></td><td class="yz-mac-ad">' + esc(yzKAd(x.k)) + '</td>' + Array.from({ length: n }, function (_, i) { let s = x.s[i]; return '<td class="yz-mac-s tik' + (!s && i === aktif && !kn.bitti ? ' aktif' : '') + '" onclick="yzKenarGir(\'' + encodeURIComponent(x.k) + '\',' + i + ')">' + (s ? yzTop(s) : '·') + '</td>'; }).join('') + '<td class="yz-mac-p">' + x.top + '</td></tr>'; }).join('');
    let bek = kn.kisiler.filter(function (k) { return !((kn.skor || {})[k] || [])[aktif]; });
    return '<div class="yz-kart yz-mac yz-kenar"><div class="yz-mac-bas"><div class="yz-ust-etiket">👥 KENAR YARIŞMASI · ' + kn.kisiler.length + ' SPORCU · ' + n + ' SERİ × 3 OK' + (kn.bitti ? ' · BİTTİ' : '') + '</div><button class="yz-link" onclick="yzKenarSil()">Kapat</button></div>'
        + '<div class="yz-tablo-kap"><table class="yz-mac-tablo"><thead>' + bas + '</thead><tbody>' + sat + '</tbody></table></div>'
        + (kn.bitti ? '' : '<div class="yz-mac-btnler">' + bek.map(function (k) { return '<button class="yz-btn ana" onclick="yzKenarGir(\'' + encodeURIComponent(k) + '\',' + aktif + ')">' + esc(yzKisaAd(yzKAd(k))) + ' — ' + (aktif + 1) + '. seri</button>'; }).join('') + (bek.length ? '' : '<span class="yz-alt">Seriler tamam.</span>') + '<button class="yz-btn" onclick="yzKenarBitir()">🏁 Bitir</button></div>')
        + '<div class="yz-alt">Yanlış puan → tablodaki sayıya dokun, düzelt.</div></div>';
}
// 🔁 Elenenler tablosu (v433, kullanıcı: "elenenler de yarışsın — winner'lar ve loser'lar kendi aralarında"): elenenler (ve tabloya
// girmeyenler) ana tablodaki sıralarıyla ikinci bir eleme tablosuna girer. o.teselli = eleme nesnesi (id = tur id, onek 'L' → maç id'leri "Lt0m0").
function yzTeselliAc() {
    let o = yzOku(); if (!o.durum || !o.eleme) return; let l = yzKenarAday(o);
    _yz.kenarSec = {}; l.forEach(function (x) { if (x.sec && !x.oynuyor) _yz.kenarSec[x.k] = 1; });
    onayIste('<div style="text-align:left"><b>🔁 Elenenler tablosu</b><div class="yz-alt" style="margin:4px 0 10px">Elenenler kendi aralarında eleme maçı yapar (ana tablodaki sıralarıyla eşleşir). Kazananlar ana tabloda, elenenler bu tabloda devam eder.</div>'
        + '<div style="display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow:auto">' + l.map(function (x) { let e = encodeURIComponent(x.k); return '<label class="yz-onay" style="margin:0"><input type="checkbox"' + (_yz.kenarSec[x.k] ? ' checked' : '') + ' onchange="if(this.checked)_yz.kenarSec[decodeURIComponent(\'' + e + '\')]=1; else delete _yz.kenarSec[decodeURIComponent(\'' + e + '\')]"> ' + esc(yzKAd(x.k)) + (x.oynuyor ? ' <small class="yz-alt">· ana tabloda oynuyor</small>' : x.sec ? '' : ' <small class="yz-alt">· ana tabloda devam ediyor</small>') + '</label>'; }).join('') + '</div></div>',
        yzTeselliBaslat, '🔁 Tabloyu kur');
}
function yzTeselliBaslat() {
    let o = yzOku(), d = o.durum, el = yzElemeHesapla(o), sec = (d.katilimci || []).filter(function (k) { return _yz.kenarSec && _yz.kenarSec[k]; });
    if (sec.length < 2) return showToast('Elenenler tablosu için en az 2 sporcu seç.', 'error');
    sec.sort(function (a, b) { return (el.seedOf[a] || 999) - (el.seedOf[b] || 999); });
    let t = { id: d.id, onek: 'L', tohumlar: sec, bronz: false, sistem: o.eleme.sistem, dogrudan: !!o.eleme.dogrudan, t: Date.now() };
    if (o.eleme.slotlar) { let sl = yzYaySlotlar(sec); if (sl) { t.slotlar = sl; t.genelFinal = false; } }
    yzGuncelle(function (x) { Object.keys(x).forEach(function (a) { if (a.indexOf('m_' + d.id + '_L') === 0) delete x[a]; }); x.teselli = t; });
    yzCiz(); if (_yz.tv) yzTvCiz();
    showToast('🔁 Elenenler tablosu kuruldu — ' + sec.length + ' sporcu', 'success');
}
function yzTeselliSil() { onayIste('Elenenler tablosu kapatılsın mı? Bu tablodaki maçlar silinir (karnedeki oklar kalır).', function () { let id = yzOku().durum.id; yzGuncelle(function (x) { Object.keys(x).forEach(function (a) { if (a.indexOf('m_' + id + '_L') === 0) delete x[a]; }); delete x.teselli; }); _yz.aktifMac = null; yzCiz(); if (_yz.tv) yzTvCiz(); }, 'Kapat'); }
function yzTeselliKartHTML(o, elT) {
    if (!o.eleme) return '';
    if (!elT) {
        let say = yzKenarAday(o).filter(function (x) { return x.sec && !x.oynuyor; }).length;
        return '<div class="yz-tk-serit"><span><b>🔁 Elenenler de eşleşsin mi?</b>' + yeniRozetGuvenli() + '<br><span class="yz-alt">Kazananlar ana tabloda, elenenler kendi tablosunda maç yapar. Şu an ' + say + ' sporcu hazır (elenen / tabloya girmeyen).</span></span><button class="yz-btn ana" onclick="yzTeselliAc()"' + (say >= 2 ? '' : ' disabled') + '>🔁 Elenenler tablosu</button></div>';
    }
    let bitis = elT.bitti && elT.yerler.length ? '<div class="yz-bilgi">' + elT.yerler.map(function (y) { return (y.yer === 1 ? '🥇' : y.yer === 2 ? '🥈' : '🥉') + ' <b>' + esc(yzKAd(y.k)) + '</b>'; }).join(' · ') + '</div>' : '';
    return '<div class="yz-kart"><div class="yz-etiket">🔁 Elenenler tablosu' + yeniRozetGuvenli() + ' <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· ' + elT.maclar.filter(function (m) { return m.a && m.b; }).length + ' maç · maça dokun → aç</span> <span class="yz-etiket-btn"><button class="yz-btn" onclick="yzTeselliAc()">Yeniden kur</button><button class="yz-btn" onclick="yzTeselliSil()">Kapat</button></span></div>'
        + bitis + '<div class="yz-tablo-kap">' + yzBracketHTML(elT) + '</div></div>';
}
// ⚔️ Sıralama turunu bitir → elemeye geç (v433, kullanıcı: "sıralama yarışmasını normal bitirebilirim ya da elemeli yarışa döndürebilirim")
function yzBitirElemeHedef(a, v) { yzSonucHedef(a, v); yzBitirEleme(true); }
function yzBitirElemeSor(v) { yzSonucHedefSor(v); }
function yzBitirEleme(korun) {
    let o = yzOku(), d = o.durum; if (!d) return; let n = d.katilimci.length, sec = [4, 8, 12, 16, 24, 32].filter(function (x) { return x < n; }).concat([n]);
    let eskiN = _yz.beN, plan = d.ayar.eleme && +d.ayar.eleme.boyut; _yz.beN = plan && sec.indexOf(plan) !== -1 ? plan : plan && plan >= n ? n : sec.indexOf(8) !== -1 ? 8 : n; if (korun && sec.indexOf(eskiN) !== -1) _yz.beN = eskiN; let ikiYay = !!yzYaySlotlar(d.katilimci); if (!korun) _yz.elemeYayAyri = ikiYay;
    // v548 (kullanıcı, yarışmadan bir gün önce: "seri bittikten sonra eleme başlat kısmını doğru ve kolay yap"): üstte tek cümle +
    // yalnız "kaç sporcu"; diğer ayarlar kapalı "⚙ Diğer ayarlar"da (varsayılanlar aynı) → çoğu zaman tek dokunuş.
    let ozet = yzElemeSistem(d.ayar.eleme) === 'set' ? 'set sistemi' : 'toplam puan';
    onayIste('<div style="text-align:left"><b style="font-size:19px">⚔️ Seriler bitti — elemeye geç</b><div style="margin:6px 0 12px;font-size:14px;line-height:1.5">Sıralama kaydedilir. Eşleşme sıralamaya göre: <b>1. ↔ son</b>, 2. ↔ sondan bir… · ' + ozet + (ikiYay ? ' · klasik ve makaralı ayrı' : '') + '.</div>'
        + '<div class="yz-etiket">Tabloya kaç sporcu girsin?</div><div class="yz-cipler">' + sec.map(function (x) { return '<button class="yz-cip' + (x === _yz.beN ? ' aktif' : '') + '" style="font-size:16px;padding:10px 16px" onclick="_yz.beN=' + x + ';this.parentNode.querySelectorAll(\'.yz-cip\').forEach(function(b){b.classList.remove(\'aktif\')});this.classList.add(\'aktif\')">' + (x === n ? 'Herkes (' + n + ')' : 'İlk ' + x) + '</button>'; }).join('') + '</div>'
        + '<details class="yz-be-diger" style="margin-top:14px"' + (korun ? ' open' : '') + '><summary style="cursor:pointer;font-weight:700;padding:6px 0">⚙ Diğer ayarlar <span class="yz-alt" style="font-weight:600">(isteğe bağlı — eşleşme, elenenler, hedefler)</span></summary>'
        + (ikiYay ? '<label class="yz-onay" style="margin-top:10px"><input type="checkbox" checked onchange="_yz.elemeYayAyri=this.checked"> 🏹⚙️ Klasik ve makaralı ayrı eşleşsin</label>' : '')
        + '<div class="yz-etiket" style="margin-top:12px">Eşleşme' + yeniRozetGuvenli() + '</div><div class="yz-cipler">' + [[false, '📊 Sıralamaya göre (1–son)'], [true, '🔀 Kura (ilk 2 ayrı yarılarda)']].map(function (x) { return '<button class="yz-cip' + (!!_yz.beKura === x[0] ? ' aktif' : '') + '" onclick="_yz.beKura=' + x[0] + ';this.parentNode.querySelectorAll(\'.yz-cip\').forEach(function(b){b.classList.remove(\'aktif\')});this.classList.add(\'aktif\')">' + x[1] + '</button>'; }).join('') + '</div>'
        + yzElenenSecHTML(yzElenenMod(d.ayar.eleme), function (k) { return 'yzElenenAyarSessiz(\'' + k + '\');this.parentNode.querySelectorAll(\'.yz-cip\').forEach(function(b){b.classList.remove(\'aktif\')});this.classList.add(\'aktif\')'; }, true) + yzTekrarKutuHTML()
        + (yzElemeSistem(d.ayar.eleme) === 'set' ? yzHedefSeciciHTML(d.ayar.eleme || {}, 'yzBitirElemeHedef', 'yzBitirElemeSor') : '') + '</details></div>',
        function () { yzBitir(true); yzElemeBaslat(_yz.beN); }, '⚔️ Elemeyi başlat');
}
function yzTvKenarHTML(o) {
    let kn = o.kenar; if (!kn || !o.durum || kn.d !== o.durum.id) return '';
    let r = yzKenarSira(kn), fs = r.length > 4 ? 'clamp(13px,1.3vw,22px)' : 'clamp(15px,1.7vw,30px)';
    return '<div class="yz-tv-mac" style="border-top:6px solid #a78bfa"><div class="yz-tv-mac-tur">👥 Kenar yarışması' + (kn.bitti ? ' · BİTTİ' : '') + '</div>'
        + r.map(function (x) { return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:' + fs + ';font-weight:800;padding:3px 0;border-top:1px solid rgba(255,255,255,.08)' + (kn.bitti && x.sira === 1 ? ';color:#4ade80' : '') + '"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + (kn.bitti && x.sira <= 3 ? ['🥇', '🥈', '🥉'][x.sira - 1] : x.sira + '.') + ' ' + esc(yzKAd(x.k)) + '</span><b style="font-size:1.15em">' + x.top + '</b></div>'; }).join('') + '</div>';
}
function yzElemeHTML(o) {
    let d = o.durum, el = yzElemeHesapla(o), elT = o.teselli && o.teselli.id === d.id ? yzElemeHesapla(o, o.teselli) : null, tum = el.maclar.concat(el.ekMaclar || [], elT ? elT.maclar : []);
    if (el.bitti) yzSonEslesKaydet(o);
    let gecerli = tum.find(function (m) { return m.id === _yz.aktifMac && m.a && m.b; });
    if (!gecerli) { let s = tum.find(function (m) { return m.suruyor; }) || tum.find(function (m) { return m.oynanabilir; }); _yz.aktifMac = s ? s.id : null; }
    let m = _yz.aktifMac ? tum.find(function (x) { return x.id === _yz.aktifMac; }) : null, elM = m && elT && elT.maclar.indexOf(m) !== -1 ? elT : el;
    let bitis = el.bitti ? '<div class="yz-kart yz-eleme-bitti"><div class="yz-baslik">🏆 Eleme tamamlandı</div>' + el.yerler.map(function (y) { return '<div>' + (y.yer === 1 ? '🥇' : y.yer === 2 ? '🥈' : y.yer === 3 ? '🥉' : y.yer + '.') + ' <b>' + esc(yzKAd(y.k)) + '</b> <span class="yz-alt">' + esc(y.metin) + '</span></div>'; }).join('') + (el.unvan || []).map(function (u) { return '<div>🔁 <b>' + esc(yzKAd(u.k)) + '</b> <span class="yz-alt">' + esc(u.metin) + '</span></div>'; }).join('') + '<button class="yz-btn ana buyuk" onclick="yzSiralamayaDon(true)">🏁 Sonuçlara geç (podyum + raporlar)</button></div>' : '';
    return '<div class="yz">'
        + '<div class="yz-tur-bas">'
        + '<div class="yz-tur-bilgi"><div class="yz-ust-etiket">' + (el.dogrudan ? 'DOĞRUDAN ELEME' : 'ELEME MAÇLARI') + ' · ' + esc(d.ayar.mesafe) + ' · ' + yzSistemEtiket(el) + '</div><div class="yz-seri-no" style="font-size:24px;font-weight:900;color:var(--text-main)">' + (m ? esc(m.turAd) : el.bitti ? 'Tamamlandı' : 'Eleme') + '</div></div>'
        + '<div class="yz-sayac-kap">' + yzSayacHTML(o, 'yz-sayac') + '<div class="yz-sayac-btn">' + (o.sayac ? '<button class="yz-btn" onclick="yzSayacDurdur()">⏹ Sıfırla</button>' : '<button class="yz-btn yesil" onclick="yzSayacBaslat()">▶ Set süresi</button>') + '<button class="yz-btn" onclick="yzSureMenu()" title="Set süresini değiştir">⏱ ' + yzSure(d) + ' sn</button>' + yzDevBtnHTML() + '</div></div>'
        + '<div class="yz-tur-btn"><button class="yz-btn tv" onclick="yzTvAc()">📺 TV ekranı</button><button class="yz-btn" onclick="yzElemeMenu()" aria-label="Diğer">⋯</button></div>'
        + '</div>'
        + bitis
        + yzYayAyirSeritHTML(o, el)
        + (m ? yzMacPanelHTML(o, m, elM) : '')
        + yzKenarKartHTML(o)
        + yzEsSeritHTML(o, el)
        + '<div class="yz-kart"><div class="yz-etiket">Eleme tablosu <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· maça dokun → aç · aynı anda birden çok maç oynanabilir</span></div>' + yzElemeTabloAlanHTML(el) + '</div>'
        + (elT || el.ayri || el.n < 8 ? yzTeselliKartHTML(o, elT) : yzElenenSeritHTML(o, el))
        + (el.dogrudan ? '' : '<details class="yz-kart yz-tablo-kart yz-orj-sira"' + (yzSiraModuVardi(d) ? ' open' : '') + '><summary class="yz-etiket" style="cursor:pointer">📋 Sıralama turu · orijinal sıralama <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· eleme eşleşmeleri buna göre</span></summary><div class="yz-tablo-kap">' + yzGorunumHTML(o, yzSiralama(o), {}) + '</div></details>')
        + '</div>';
}
// 📺 TV — eleme
function yzTvPodyumHTML(o) {
    let p = yzPodyumListe(o); if (!p.liste.length) return '';
    let elA = p.eleme && o.eleme ? yzElemeHesapla(o) : null;
    if (elA && elA.ayri && !elA.genel) { // v431: iki şampiyon — her yay kendi podyum şeridi
        return [['🏹', 'Klasik'], ['⚙️', 'Makaralı']].map(function (g) {
            let l = elA.yerler.filter(function (y) { return y.metin.indexOf(g[1]) !== -1; });
            return '<div class="yz-tv-podyum"><div class="yz-tv-pod"><span class="a" style="color:#fbbf24">' + g[0] + ' ' + g[1] + '</span></div>' + l.map(function (y) { return '<div class="yz-tv-pod p' + y.yer + '"><span class="m">' + (y.yer === 1 ? '🥇' : '🥈') + '</span><span class="a">' + (typeof fotoYuzHTML === 'function' ? fotoYuzHTML(y.k, 'yz-tv-pod-foto') : '') + esc(yzKAd(y.k)) + '</span><span class="p">' + esc(y.yer === 1 ? 'Şampiyon' : 'Finalist') + '</span></div>'; }).join('') + '</div>';
        }).join('');
    }
    // Eleme yoksa yay filtresine uy: "Ayrı" → Klasik ve Makaralı için ayrı podyum şeridi
    if (!p.eleme) {
        let gruplar = yzGruplar(o, yzSiralama(o));
        if (gruplar.length > 1 || gruplar[0].ad) return gruplar.map(function (gr) {
            let ilk3 = gr.liste.filter(function (r) { return r.toplam > 0; }).slice(0, 3);
            return '<div class="yz-tv-podyum"><div class="yz-tv-pod"><span class="a" style="color:#fbbf24">' + (gr.ikon != null ? gr.ikon : '🏹') + ' ' + esc(gr.ad || '') + '</span></div>' + ilk3.map(function (r) { return '<div class="yz-tv-pod p' + r.sira + '"><span class="m">' + (r.sira === 1 ? '🥇' : r.sira === 2 ? '🥈' : '🥉') + '</span><span class="a">' + (typeof fotoYuzHTML === 'function' ? fotoYuzHTML(r.k, 'yz-tv-pod-foto') : '') + esc(r.ad) + '</span><span class="p">' + r.toplam + '</span></div>'; }).join('') + '</div>';
        }).join('');
    }
    return '<div class="yz-tv-podyum">' + p.liste.map(function (r) { return '<div class="yz-tv-pod p' + r.sira + '"><span class="m">' + (r.sira === 1 ? '🥇' : r.sira === 2 ? '🥈' : '🥉') + '</span><span class="a">' + (typeof fotoYuzHTML === 'function' ? fotoYuzHTML(r.k, 'yz-tv-pod-foto') : '') + esc(r.ad) + '</span><span class="p">' + (p.eleme ? esc(r.altMetin) : r.toplam) + '</span></div>'; }).join('') + '</div>';
}
function yzTvElemeHTML(o) {
    let d = o.durum, el = yzElemeHesapla(o);
    // v543 (kullanıcı: "eşleşme sonrası bazılarının isimlerini görüyoruz, bazılarına skor giremiyoruz"): eskiden yalnız SÜREN maçlar
    // (+ boşsa yaydan bir oynanabilir) çıkıyordu → ikinci yarı final ancak başka ekrandan skor girilince görünüyordu. Artık oynanabilir
    // her maç kart olur (süren önce, tablodan dokunulan en başta), sığmayan sütunda kayar; TV tablosunda maça dokununca öne gelir.
    let elT = o.teselli && o.teselli.id === d.id ? yzElemeHesapla(o, o.teselli) : null; // v433 elenenler tablosu
    let oyn = el.maclar.concat(el.ekMaclar || []).filter(function (m) { return m.oynanabilir; }).concat(elT ? elT.maclar.filter(function (m) { return m.oynanabilir; }) : []);
    let canli = oyn.filter(function (m) { return m.suruyor; }).concat(oyn.filter(function (m) { return !m.suruyor; }));
    if (_yz.tvOdak) { let od = canli.find(function (m) { return m.id === _yz.tvOdak; }); if (od) canli = [od].concat(canli.filter(function (m) { return m !== od; })); else _yz.tvOdak = null; }
    if (el.ayri) { // v431: klasik ve makaralı aynı anda — her yaydan en az bir maç ekranda; klasik üstte
        let sec = []; ['Klasik', 'Makaralı'].forEach(function (g) { let x = canli.find(function (m) { return m.grup === g; }); if (x) sec.push(x); });
        canli.forEach(function (m) { if (sec.indexOf(m) < 0) sec.push(m); });
        sec = sec.slice(0, 6); canli = sec.sort(function (a, b) { return (a.grup === 'Makaralı') - (b.grup === 'Makaralı') || canli.indexOf(a) - canli.indexOf(b); });
    } else canli = canli.slice(0, 6);
    let gruplar = []; canli.forEach(function (m) { if (m.grup && gruplar.indexOf(m.grup) < 0) gruplar.push(m.grup); });
    let macKart = function (m) {
        let setler = ''; for (let i = 0; i < Math.max(m.toplamMi || !m.hedef ? 5 : m.hedef - 1, m.setler.length); i++) { let s = m.setler[i]; setler += '<span class="' + (s && s.tamam ? (s.ta > s.tb ? 'a' : s.tb > s.ta ? 'b' : 'e') : '') + '">' + (s && s.ta != null ? s.ta : '·') + '<i>' + (s && s.tb != null ? s.tb : '·') + '</i></span>'; }
        return '<div class="yz-tv-mac"' + (m.grup ? ' style="border-top:6px solid ' + (m.grup === 'Makaralı' ? '#38bdf8' : '#f59e0b') + '"' : '') + '><div class="yz-tv-mac-tur">' + (m.grup ? (m.grup === 'Makaralı' ? '⚙️ ' : '🏹 ') : '') + esc(m.turAd) + (m.shootGerek ? ' · SHOOT-OFF' : '') + (!m.suruyor && typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-10') : '') + '</div>'
            + '<div class="yz-tv-mac-sat tv-tik' + (m.kazanan === 'a' ? ' kaz' : '') + '" onclick="yzTvMacGir(\'' + m.id + '\',\'a\')" title="Skor gir"><span class="ad">' + yzFotoYuz(m.a) + '<span>' + yzSporcuEtiket(el, m.a) + '</span></span><b>' + m.puanA + '</b></div>'
            + '<div class="yz-tv-mac-sat tv-tik' + (m.kazanan === 'b' ? ' kaz' : '') + '" onclick="yzTvMacGir(\'' + m.id + '\',\'b\')" title="Skor gir"><span class="ad">' + yzFotoYuz(m.b) + '<span>' + yzSporcuEtiket(el, m.b) + '</span></span><b>' + m.puanB + '</b></div>'
            + '<div class="yz-tv-mac-setler">' + setler + '</div></div>';
    };
    return yzTvKuraHTML(o, el) + '<button class="yz-tv-kapat" onclick="yzTvKapat()">✕ Kapat</button>'
        + '<div class="yz-tv-bas"><div class="yz-tv-kimlik"><div class="yz-tv-logo">DAĞ S.K.</div><div class="yz-tv-ad">ELEME MAÇLARI</div><div class="yz-tv-alt">' + esc(d.ayar.mesafe) + ' · ' + (el.sistem === 'toplam' ? 'toplam puan · 5 seri × 3 ok' : 'set sistemi · 6 puan alan kazanır') + '</div></div>'
        + '<div class="yz-tv-seri"><span class="yz-tv-seri-et">' + (el.bitti ? 'ELEME' : 'CANLI') + '</span><b style="font-size:3vw">' + (el.bitti ? 'BİTTİ' : gruplar.length > 1 ? '🏹 KLASİK + ⚙️ MAKARALI' : canli.length ? esc(canli[0].turAd) : '—') + '</b></div>'
        + (el.bitti ? '' : '<div class="yz-tv-saat">' + yzSayacHTML(o, 'yz-tv-sayac') + yzTvKontrolHTML(o, el) + '</div>') + '</div>'
        + (el.bitti ? yzTvPodyumHTML(Object.assign({}, o, { durum: Object.assign({}, d, { asama: 'bitti' }) })) : '')
        + '<div class="yz-tv-eleme">' + (canli.length && !el.bitti ? '<div class="yz-tv-canli' + (canli.length > 2 ? ' sik' : '') + '">' + canli.map(macKart).join('') + '</div>' : '') + '<div class="yz-tv-br">' + yzBracketHTML(el, { tv: true }) + (elT ? '<div class="yz-tv-teselli" style="margin-top:18px"><div class="yz-br-tur" style="text-align:left;font-size:1.05em;margin-bottom:4px">🔁 ELENENLER TABLOSU</div>' + yzBracketHTML(elT, { tv: true }) + '</div>' : '') + (yzTvKenarHTML(o) ? '<div class="yz-tv-kenar" style="max-width:560px;margin-top:18px">' + yzTvKenarHTML(o) + '</div>' : '') + '</div></div>';
}

// ---------------------------------------------------------------- 📋 sporcu raporu
function yzRaporVeri(o, k) {
    let d = o.durum, f = yzFormat(d), sira = yzSiralama(o), r = sira.find(function (x) { return x.k === k; }); if (!r) return null;
    let dolu = r.seriT.map(function (v, i) { return { v: v, i: i }; }).filter(function (x) { return x.v != null; });
    let en = dolu.slice().sort(function (a, b) { return b.v - a.v; })[0], kotu = dolu.slice().sort(function (a, b) { return a.v - b.v; })[0];
    if (!en || en.v === kotu.v) { en = null; kotu = null; } // tüm seriler eşitse en iyi/en zayıf yok
    let onc = yzOncekiler(k, d.ayar.format, d.ayar.mesafe, d.id), son = onc[onc.length - 1] || null, rekor = onc.length ? Math.max.apply(null, onc.map(function (x) { return x.toplam; })) : null;
    let el = o.eleme && o.eleme.id === d.id ? yzElemeHesapla(o) : null;
    let yorgun = yzYorgunluk(o, r), ov = yzOneriVeri(o, r, yorgun);
    return { nokta: ov.nokta, grp: ov.gr, oneri: ov.on, yorgun: yorgun, r: r, f: f, d: d, kisi: sira.length, dag: yzDagilim(o, k), en: en, kotu: kotu, ort: r.ok ? r.toplam / r.ok : 0, seriOrt: dolu.length ? r.toplam / dolu.length : 0, onc: onc, son: son, rekor: rekor, pb: rekor != null && r.toplam > rekor && r.girilen === f.seri, eleme: el ? yzElemeSonucu(el, k) : null };
}
function yzRaporMetin(o, k) {
    let v = yzRaporVeri(o, k); if (!v) return '';
    let r = v.r, s = [];
    s.push('🏹 DAĞ S.K. — Sıralama Turu Raporu');
    s.push('👤 ' + r.ad + ' · ' + yzTarihTR(bugunISO(new Date(v.d.basla))) + ' · ' + v.d.ayar.mesafe + ' · ' + v.f.ad);
    s.push('');
    s.push('🏅 Sıralama: ' + r.sira + '. / ' + v.kisi + ' sporcu');
    s.push('🎯 Toplam: ' + r.toplam + ' (' + r.ok + ' ok · ok ortalaması ' + v.ort.toFixed(2) + ')');
    s.push('⭐ 10+X: ' + r.on + ' · X: ' + r.x);
    if (v.f.yari) s.push('↔️ 1. yarı ' + r.y1 + ' · 2. yarı ' + r.y2 + ' (' + (r.y2 - r.y1 >= 0 ? '+' : '') + (r.y2 - r.y1) + ')');
    if (v.en) s.push('📈 En iyi seri: ' + (v.en.i + 1) + '. seri ' + v.en.v + ' · en zayıf: ' + (v.kotu.i + 1) + '. seri ' + v.kotu.v);
    if (r.hedefPuan) s.push('🎯 Hedef ' + r.hedefPuan + ': ' + (r.toplam >= r.hedefPuan ? '✅ ulaşıldı (+' + (r.toplam - r.hedefPuan) + ')' : '❌ ' + (r.hedefPuan - r.toplam) + ' puan kaldı'));
    if (v.son) s.push('📊 Önceki tur (' + yzTarihTR(v.son.tarih) + '): ' + v.son.toplam + ' → bugün ' + r.toplam + ' (' + (r.toplam - v.son.toplam >= 0 ? '+' : '') + (r.toplam - v.son.toplam) + ')');
    if (v.pb) s.push('🔥 KİŞİSEL REKOR! (önceki en iyi ' + v.rekor + ')');
    if (v.eleme) s.push('⚔️ Eleme: ' + v.eleme);
    if (r.gelisim != null) s.push('📈 Kendi ortalamasına göre: ' + (r.gelisim >= 0 ? '+' : '') + r.gelisim + ' puan');
    if (v.oneri) s.push('🎯 ' + v.oneri.kisa + ' → ' + v.oneri.oneri);
    if (v.yorgun && v.yorgun.durum !== 'az') s.push('📉 Tur içi: ' + v.yorgun.baslik + (v.yorgun.ozet ? ' — ' + v.yorgun.ozet : ''));
    s.push('');
    s.push('Ok dağılımı: ' + YZ_DEGERLER.filter(function (p) { return v.dag[p]; }).map(function (p) { return p + '×' + v.dag[p]; }).join('  '));
    return s.join('\n');
}
// 📊 Sporcu Analizi (2026-10-17) — ayrı dosyada, ilk açılışta yüklenir
// 🏆 Yarışmalar (dagsk-yarismalar.js) — koç yarışma ekler, sporcu seçer, hedef/not yazar; sporcunun ana ekranında kart olur
function yzYarismalarAc() { (typeof yrsYonetAc === 'function' ? Promise.resolve() : dagskEkYukle('dagsk-yarismalar.js')).then(function () { yrsYonetAc(); }).catch(function () { showToast('Yarışmalar yüklenemedi — bağlantını kontrol et.', 'error'); }); }
function yzAnalizPdf(kEnc) { (typeof yzaPdf === 'function' ? Promise.resolve() : dagskEkYukle('dagsk-km-yarisma-analiz.js')).then(function () { yzaPdf(kEnc); }).catch(function () { showToast('Analiz yüklenemedi — bağlantını kontrol et.', 'error'); }); }
function yzAnalizAc(kEnc) { (typeof yzaAc === 'function' ? Promise.resolve() : dagskEkYukle('dagsk-km-yarisma-analiz.js')).then(function () { yzaAc(kEnc); }).catch(function () { showToast('Analiz yüklenemedi — bağlantını kontrol et.', 'error'); }); }
function yzRaporAc(kEnc) {
    let o = yzOku(), d = o.durum; if (!d) return;
    if (!_yz.raporArsivCek) { _yz.raporArsivCek = true; yzArsivCek(function () { if (document.getElementById('yz-rapor')) yzRaporAc(kEnc); }); }
    let kap = document.getElementById('yz-rapor');
    if (!kap) { kap = document.createElement('div'); kap.id = 'yz-rapor'; kap.className = 'yz-giris-arka'; kap.addEventListener('click', function (e) { if (e.target === kap) kap.remove(); }); document.body.appendChild(kap); }
    let sira = yzSiralama(o), k = kEnc ? decodeURIComponent(kEnc) : null;
    let liste = '<div class="yz-rapor-liste">' + sira.map(function (r) { return '<button class="yz-rapor-kisi' + (r.k === k ? ' aktif' : '') + '" onclick="yzRaporAc(\'' + yzEnc(r.k) + '\')"><span>' + r.sira + '.</span>' + esc(yzKisaAd(r.ad)) + '<b>' + r.toplam + '</b></button>'; }).join('') + '</div>';
    let icerik = k ? yzRaporDetayHTML(o, k) : '<div class="yz-alt" style="padding:20px;text-align:center">Raporunu görmek istediğin sporcuyu seç.</div>';
    kap.innerHTML = '<div class="yz-giris yz-rapor" role="dialog" aria-modal="true" aria-label="Sporcu raporu"><div class="yz-giris-bas"><div><b>📋 Sporcu raporları</b><div class="yz-alt">' + esc(d.ayar.mesafe) + ' · ' + yzFormat(d).ad + '</div></div><div style="display:flex;gap:6px"><button class="yz-btn" onclick="yzRaporPdf()">📄 Tüm raporlar PDF</button><button class="yz-btn" onclick="document.getElementById(\'yz-rapor\').remove()" aria-label="Kapat">✕</button></div></div>' + liste + icerik + '</div>';
}
function yzRaporDetayHTML(o, k) {
    let v = yzRaporVeri(o, k); if (!v) return '';
    let r = v.r, f = v.f, maks = Math.max.apply(null, r.seriT.filter(function (x) { return x != null; }).concat([f.ok * 10 * 0.6]));
    let W = 560, H = 150, bw = W / f.seri, taban = f.ok * 10 * 0.5;
    let cubuk = r.seriT.map(function (x, i) {
        if (x == null) return '';
        let h = Math.max(4, (x - taban) / (f.ok * 10 - taban) * (H - 24)), y = H - h, renk = v.en && i === v.en.i ? '#22c55e' : v.kotu && i === v.kotu.i ? '#ef4444' : '#0ea5e9';
        return '<rect x="' + (i * bw + 4) + '" y="' + y + '" width="' + (bw - 8) + '" height="' + h + '" rx="3" fill="' + renk + '"/><text x="' + (i * bw + bw / 2) + '" y="' + (y - 4) + '" text-anchor="middle" font-size="11" font-weight="800" fill="currentColor">' + x + '</text>';
    }).join('');
    let ortY = H - Math.max(4, (v.seriOrt - taban) / (f.ok * 10 - taban) * (H - 24));
    let grafik = '<svg viewBox="0 0 ' + W + ' ' + (H + 16) + '" class="yz-rapor-grafik" role="img" aria-label="Seri toplamları">' + cubuk
        + (v.seriOrt ? '<line x1="0" x2="' + W + '" y1="' + ortY + '" y2="' + ortY + '" stroke="#f59e0b" stroke-dasharray="5 4"/><text x="2" y="' + (ortY + 11) + '" text-anchor="start" font-size="10" font-weight="800" fill="#f59e0b">ort.' + v.seriOrt.toFixed(1) + '</text>' : '')
        + r.seriT.map(function (x, i) { return '<text x="' + (i * bw + bw / 2) + '" y="' + (H + 13) + '" text-anchor="middle" font-size="10" fill="currentColor" opacity=".6">' + (i + 1) + '</text>'; }).join('') + '</svg>';
    let dagMaks = Math.max.apply(null, YZ_DEGERLER.map(function (p) { return v.dag[p]; })) || 1;
    let dag = '<div class="yz-rapor-dag">' + YZ_DEGERLER.map(function (p) { return '<div class="yz-rd"><span class="yz-dg-bas ' + yzOkRenk(p) + '">' + p + '</span><i style="width:' + (v.dag[p] / dagMaks * 100) + '%"></i><b>' + (v.dag[p] || '') + '</b></div>'; }).join('') + '</div>';
    let gecmis = v.onc.length ? '<div class="yz-rapor-gecmis">' + v.onc.slice(-5).map(function (x) { return '<span><small>' + yzTarihTR(x.tarih) + '</small><b>' + x.toplam + '</b><small>' + x.sira + './' + x.kisi + '</small></span>'; }).join('') + '<span class="bugun"><small>bugün</small><b>' + r.toplam + '</b><small>' + r.sira + './' + v.kisi + '</small></span></div>' : '<div class="yz-alt">Bu format ve mesafede önceki tur yok — bir sonraki turda kıyas burada görünecek.</div>';
    let kutu = function (et, deger, alt, cls) { return '<div class="yz-rk' + (cls ? ' ' + cls : '') + '"><small>' + et + '</small><b>' + deger + '</b>' + (alt ? '<small>' + alt + '</small>' : '') + '</div>'; };
    return '<div class="yz-rapor-detay">'
        + '<div class="yz-rapor-ad">' + esc(r.ad) + (v.pb ? ' <span class="yz-pb">🔥 KİŞİSEL REKOR</span>' : '') + '</div>'
        + '<div class="yz-rapor-kutular">' + kutu('SIRA', r.sira + '.', v.kisi + ' sporcu') + kutu('TOPLAM', r.toplam, r.ok + ' ok') + kutu('OK ORT.', v.ort.toFixed(2), '') + kutu('10+X', r.on, 'X: ' + r.x)
        + (r.hedefPuan ? kutu('HEDEF', r.hedefPuan, r.toplam >= r.hedefPuan ? '✓ +' + (r.toplam - r.hedefPuan) : '−' + (r.hedefPuan - r.toplam), r.toplam >= r.hedefPuan ? 'ust' : 'alt') : '')
        + (v.son ? kutu('ÖNCEKİ TUR', v.son.toplam, (r.toplam - v.son.toplam >= 0 ? '+' : '') + (r.toplam - v.son.toplam), r.toplam >= v.son.toplam ? 'ust' : 'alt') : '')
        + (v.eleme ? kutu('ELEME', '⚔️', esc(v.eleme)) : '')
        + (r.gelisim != null ? kutu('GELİŞİM', (r.gelisim >= 0 ? '+' : '') + r.gelisim, 'kendi ort.', r.gelisim >= 0 ? 'ust' : 'alt') : '') + '</div>'
        + '<div class="yz-etiket">Seri seri</div>' + grafik
        + (f.yari ? '<div class="yz-alt">1. yarı <b>' + r.y1 + '</b> · 2. yarı <b>' + r.y2 + '</b> (' + (r.y2 - r.y1 >= 0 ? '+' : '') + (r.y2 - r.y1) + ')' + (v.en ? ' · en iyi ' + (v.en.i + 1) + '. seri (' + v.en.v + ') · en zayıf ' + (v.kotu.i + 1) + '. seri (' + v.kotu.v + ')' : '') + '</div>' : '')
        + '<div class="yz-etiket">📉 Tur içi dayanıklılık</div><div class="yz-yorgun ' + v.yorgun.durum + '"><b>' + esc(v.yorgun.baslik) + '</b>' + (v.yorgun.ozet ? ' · ' + esc(v.yorgun.ozet) : '') + '<div class="yz-alt">' + esc(v.yorgun.detay) + '</div></div>'
        + '<div class="yz-etiket">🎯 Grup analizi</div>' + (v.grp ? '<div class="yz-rapor-grup">' + yzGrupSVG(v.nokta, v.grp, yzYuz(v.d), 160) + '<div><b>' + esc(v.oneri.kisa) + '</b> · grup çapı ~' + v.oneri.cap + ' cm (' + v.oneri.sik + ')<div class="yz-tek-oneri" style="margin-top:6px">🎯 ' + esc(v.oneri.oneri) + '</div>' + (v.oneri.not ? '<div class="yz-alt">ℹ️ ' + esc(v.oneri.not) + '</div>' : '') + (v.oneri.uyari ? '<div class="yz-alt">' + esc(v.oneri.uyari) + '</div>' : '') + '</div></div>' : '<div class="yz-alt">Oklar tuşla girildi — grup analizi için girişte <b>🎯 Hedefe dokun</b> modunu kullan.</div>')
        + '<div class="yz-etiket">Ok dağılımı</div>' + dag
        + '<div class="yz-etiket">Gelişim (aynı format, ' + esc(v.d.ayar.mesafe) + ')</div>' + gecmis
        + '<div class="yz-mac-btnler"><button class="yz-btn" onclick="yzRaporKopyala(\'' + yzEnc(k) + '\')">📋 Metni kopyala</button><button class="yz-btn yesil" onclick="yzRaporWhatsapp(\'' + yzEnc(k) + '\')">💬 Veliye WhatsApp</button><button class="yz-btn" onclick="yzAnalizPdf(\'' + yzEnc(k) + '\')">📄 Analiz PDF</button></div>'
        + '</div>';
}
function yzRaporKopyala(kEnc) {
    let metin = yzRaporMetin(yzOku(), decodeURIComponent(kEnc));
    let bitti = function () { showToast('📋 Rapor metni kopyalandı', 'success'); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(metin).then(bitti).catch(function () { yzKopyaYedek(metin); bitti(); }); else { yzKopyaYedek(metin); bitti(); }
}
function yzKopyaYedek(metin) { let t = document.createElement('textarea'); t.value = metin; t.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); } catch (e) {} t.remove(); }
function yzRaporWhatsapp(kEnc) {
    let k = decodeURIComponent(kEnc), i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)];
    let tel = String((sp && (sp.acilTelefon || sp.veli2Telefon)) || '').replace(/\D/g, '');
    if (tel.length === 10 && tel[0] === '5') tel = '90' + tel; else if (tel.length === 11 && tel[0] === '0') tel = '9' + tel;
    let url = 'https://api.whatsapp.com/send?' + (tel.length >= 11 ? 'phone=' + tel + '&' : '') + 'text=' + encodeURIComponent(yzRaporMetin(yzOku(), k));
    if (tel.length < 11) showToast('Veli telefonu kayıtlı değil — WhatsApp\'ta kişiyi sen seç.', 'warning');
    window.open(url, '_blank');
}
// 📄 tüm sporcular, sporcu başına bir sayfa (native jsPDF)
function yzRaporPdf() {
    let o = yzOku(), d = o.durum; if (!d) return;
    showToast('PDF hazırlanıyor...', 'warning');
    let sira = yzSiralama(o), T = _trTranslit;
    let renk = { X: [253, 224, 71], '10': [253, 224, 71], '9': [253, 224, 71], '8': [239, 68, 68], '7': [239, 68, 68], '6': [14, 165, 233], '5': [14, 165, 233], '4': [17, 24, 39], '3': [17, 24, 39], '2': [226, 232, 240], '1': [226, 232, 240], M: [100, 116, 139] };
    _yeniPdfAl().then(function (pdf) {
        let W = 210, mx = 16, uw = W - mx * 2;
        sira.forEach(function (sr, si) {
            if (si > 0) { pdf.addPage(); pdf.setFillColor(255, 255, 255); pdf.rect(0, 0, 210, 297, 'F'); }
            let v = yzRaporVeri(o, sr.k), r = v.r, f = v.f, y = _kurumsalBaslikCiz(pdf, mx, uw, 12, 'SPORCU RAPORU', 'Sıralama turu  |  ' + d.ayar.mesafe + '  |  ' + f.ad + '  |  ' + new Date(d.basla).toLocaleDateString('tr-TR'));
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(18); pdf.setTextColor(9, 22, 43); pdf.text(T(r.ad), mx, y + 4);
            if (v.pb) { pdf.setFontSize(9); pdf.setTextColor(194, 65, 12); pdf.text(T('KİŞİSEL REKOR'), W - mx, y + 4, { align: 'right' }); }
            y += 10;
            let kutular = [['SIRA', r.sira + '.', v.kisi + ' sporcu'], ['TOPLAM', String(r.toplam), r.ok + ' ok'], ['OK ORT.', v.ort.toFixed(2), ''], ['10+X', String(r.on), 'X: ' + r.x]];
            if (r.hedefPuan) kutular.push(['HEDEF', String(r.hedefPuan), r.toplam >= r.hedefPuan ? 'ulaşıldı +' + (r.toplam - r.hedefPuan) : (r.hedefPuan - r.toplam) + ' eksik']);
            if (v.son) kutular.push(['ÖNCEKİ TUR', String(v.son.toplam), (r.toplam - v.son.toplam >= 0 ? '+' : '') + (r.toplam - v.son.toplam)]);
            if (r.gelisim != null) kutular.push(['GELİŞİM', (r.gelisim >= 0 ? '+' : '') + r.gelisim, 'kendi ort.']);
            let kw = (uw - (kutular.length - 1) * 3) / kutular.length;
            kutular.forEach(function (k, i) {
                let x = mx + i * (kw + 3); pdf.setFillColor(241, 245, 249); pdf.roundedRect(x, y, kw, 19, 2, 2, 'F');
                pdf.setFont('helvetica', 'bold'); pdf.setFontSize(6.5); pdf.setTextColor(100, 116, 139); pdf.text(T(k[0]), x + kw / 2, y + 5, { align: 'center' });
                pdf.setFontSize(14); pdf.setTextColor(9, 22, 43); pdf.text(T(k[1]), x + kw / 2, y + 12, { align: 'center' });
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.5); pdf.setTextColor(100, 116, 139); pdf.text(T(k[2]), x + kw / 2, y + 16.5, { align: 'center' });
            });
            y += 27;
            // seri grafiği
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(9, 22, 43); pdf.text(T('Seri seri toplamlar'), mx, y); y += 4;
            let gh = 52, taban = f.ok * 10 * 0.5, bw = uw / f.seri;
            pdf.setDrawColor(226, 232, 240); pdf.setLineWidth(0.2); pdf.line(mx, y + gh, mx + uw, y + gh);
            r.seriT.forEach(function (x, i) {
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.5); pdf.setTextColor(148, 163, 184); pdf.text(String(i + 1), mx + i * bw + bw / 2, y + gh + 4, { align: 'center' });
                if (x == null) return;
                let h = Math.max(1.5, (x - taban) / (f.ok * 10 - taban) * (gh - 8)), c = v.en && i === v.en.i ? [34, 197, 94] : v.kotu && i === v.kotu.i ? [239, 68, 68] : [14, 165, 233];
                pdf.setFillColor(c[0], c[1], c[2]); pdf.rect(mx + i * bw + 1.5, y + gh - h, bw - 3, h, 'F');
                pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.5); pdf.setTextColor(30, 41, 59); pdf.text(String(x), mx + i * bw + bw / 2, y + gh - h - 1.5, { align: 'center' });
            });
            y += gh + 10;
            if (f.yari) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(51, 65, 85); pdf.text(T('1. yarı ' + r.y1 + '   |   2. yarı ' + r.y2 + ' (' + (r.y2 - r.y1 >= 0 ? '+' : '') + (r.y2 - r.y1) + ')' + (v.en ? '   |   en iyi seri ' + (v.en.i + 1) + '. (' + v.en.v + ')   |   en zayıf ' + (v.kotu.i + 1) + '. (' + v.kotu.v + ')' : '')), mx, y); y += 8; }
            // ok dağılımı
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(9, 22, 43); pdf.text(T('Ok dağılımı'), mx, y); y += 3;
            let dm = Math.max.apply(null, YZ_DEGERLER.map(function (p) { return v.dag[p]; })) || 1;
            YZ_DEGERLER.forEach(function (p) {
                let c = renk[p]; pdf.setFillColor(c[0], c[1], c[2]); pdf.circle(mx + 3, y + 3.2, 2.6, 'F');
                pdf.setFont('helvetica', 'bold'); pdf.setFontSize(6.5); pdf.setTextColor(p === '4' || p === '3' || p === 'M' || p === '8' || p === '7' || p === '6' || p === '5' ? 255 : 17, p === '4' || p === '3' || p === 'M' || p === '8' || p === '7' || p === '6' || p === '5' ? 255 : 17, p === '4' || p === '3' || p === 'M' || p === '8' || p === '7' || p === '6' || p === '5' ? 255 : 17); pdf.text(p, mx + 3, y + 4.2, { align: 'center' });
                if (v.dag[p]) { pdf.setFillColor(203, 213, 225); pdf.rect(mx + 8, y + 1.5, (uw - 30) * v.dag[p] / dm, 3.4, 'F'); }
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(51, 65, 85); pdf.text(String(v.dag[p] || 0), mx + 10 + (uw - 30) * v.dag[p] / dm, y + 4.3);
                y += 6.2;
            });
            y += 4;
            // gelişim
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(9, 22, 43); pdf.text(T('Gelişim (aynı format ve mesafe)'), mx, y); y += 5;
            pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(51, 65, 85);
            if (v.onc.length) { pdf.text(T(v.onc.slice(-5).map(function (x) { return yzTarihTR(x.tarih) + ': ' + x.toplam; }).join('   >   ') + '   >   bugün: ' + r.toplam), mx, y); }
            else pdf.text(T('Önceki tur yok — bir sonraki turda kıyas burada görünecek.'), mx, y);
            y += 7;
            if (v.eleme) { pdf.text(T('Eleme: ' + v.eleme), mx, y); y += 7; }
            if (v.yorgun && v.yorgun.durum !== 'az') { pdf.setFont('helvetica', 'bold'); pdf.text(T('Tur içi: ' + v.yorgun.baslik + (v.yorgun.ozet ? ' - ' + v.yorgun.ozet : '')), mx, y); pdf.setFont('helvetica', 'normal'); y += 5; pdf.text(pdf.splitTextToSize(T(v.yorgun.detay), uw), mx, y); y += 8; }
            if (v.oneri) { pdf.setFont('helvetica', 'bold'); pdf.text(T('Grup: ' + v.oneri.kisa + ' (çap ~' + v.oneri.cap + ' cm, ' + v.oneri.sik + ')'), mx, y); pdf.setFont('helvetica', 'normal'); y += 5; pdf.text(T('Nişangah: ' + v.oneri.oneri), mx, y); y += 7; }
            pdf.setDrawColor(203, 213, 225); pdf.setLineWidth(0.3);
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(9, 22, 43); pdf.text(T('Antrenör notu'), mx, y + 4);
            for (let i = 0; i < 3; i++) pdf.line(mx, y + 12 + i * 8, mx + uw, y + 12 + i * 8);
        });
        _kurumsalAltBilgiCiz(pdf, 210, 297);
        pdf.save('Sporcu_Raporlari_' + d.ayar.mesafe + '_' + bugunISO().replace(/-/g, '') + '.pdf');
        showToast('PDF indirildi! 📄', 'success');
    }).catch(function (e) { console.error(e); showToast('PDF oluşturulamadı.', 'error'); });
}
function yzEkCssYukle() {
    if (document.getElementById('yz-ek-css')) return;
    let st = document.createElement('style'); st.id = 'yz-ek-css';
    st.textContent = [
        // TV'den yönetim: giriş/onay pencereleri TV'nin ÜSTÜNDE açılsın
        '.yz-oksay{align-items:center}.yz-oksay span{font-size:12.5px;font-weight:700;opacity:.75;padding:0 6px;white-space:nowrap}.yz-okk{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font-size:.72em;font-weight:800;background:rgba(253,142,1,.18);color:#FDB25A;vertical-align:middle}',
        '.yz-uzat-satir{display:flex;gap:8px}.yz-uzat-satir .yz-btn{flex:1}.yz-menu-uzat{display:flex;gap:6px;flex-wrap:wrap;align-items:center}.yz-menu-uzat>span{font-size:12px;opacity:.75;flex-basis:100%}',
        '.yz-giris-arka{z-index:32000!important}body.yz-tv-acik #onay-modal{z-index:32500!important}',
        '.yz-tv-saat{display:flex;flex-direction:column;gap:.8vh;align-items:stretch}',
        '.yz-tv-kontrol{display:flex;gap:.5vw;flex-wrap:wrap;justify-content:center;max-width:26vw}',
        '.yz-tv-k{border:1px solid #29425f;background:#0f1d33;color:#e8eef7;border-radius:.7vw;padding:.7vh .9vw;font:inherit;font-size:max(12px,.85vw);font-weight:800;cursor:pointer;white-space:nowrap}.yz-tv-k:hover{border-color:#fbbf24}.yz-tv-k.yesil{background:#15803d;border-color:#16a34a}.yz-tv-k.ana{background:#b45309;border-color:#f59e0b;color:#fff}',
        '.yz-tv .yz-tablo tr.tv-tik{cursor:pointer}.yz-tv .yz-tablo tr.tv-tik:hover td{background:rgba(251,191,36,.08)}.yz-tv .yz-tablo td.tik:hover{outline:2px solid #fbbf24}',
        '.yz-tv-mac-sat.tv-tik{cursor:pointer;border-radius:.6vw;padding:0 .4vw}.yz-tv-mac-sat.tv-tik:hover{background:rgba(251,191,36,.08)}',
        '.yz-ipucu{font-size:12.5px;color:var(--text-muted);padding:8px 12px;border-radius:12px;border:1px dashed var(--border-color)}',
        '.yz-tablo .tmp{font-weight:800;color:var(--text-muted)}.yz-tablo .tmp small{font-size:.7em;opacity:.7;margin-left:2px}.yz-tablo .tmp.ust{color:#22c55e}.yz-tablo .tmp.alt{color:#ef4444}',
        '.yz-tv .yz-tablo .tmp{font-size:.95em}.yz-tv .yz-tablo th.tmp{color:#7d93b2}',
        '.yz-hp{display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow:auto}.yz-hp-sat{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:6px 0;border-bottom:1px solid var(--border-color)}.yz-hp-sat span{display:flex;flex-direction:column;font-weight:800;font-size:13px}.yz-hp-sat small{font-weight:600;color:var(--text-muted);font-size:11px}.yz-hp-sat input{width:90px;min-height:40px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-weight:800;text-align:center;appearance:auto!important}',
        '.yz-arsiv{display:flex;flex-direction:column;gap:6px}.yz-arsiv-sat{display:grid;grid-template-columns:90px 180px 1fr;gap:10px;align-items:center;text-align:left;padding:10px 12px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-size:12.5px;cursor:pointer}.yz-arsiv-t{font-weight:900}.yz-arsiv-f{color:var(--text-muted)}.yz-arsiv-i{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '@media (max-width:640px){.yz-arsiv-sat{grid-template-columns:1fr}}',
        '.yz-dg{background:rgba(245,158,11,var(--a,0));font-weight:700}.yz-dg-bas{display:inline-flex;min-width:22px;height:22px;border-radius:50%;align-items:center;justify-content:center;font-size:10.5px;font-weight:900}',
        '.yz-mac{gap:12px}.yz-mac-bas{display:flex;justify-content:space-between;align-items:center}',
        '.yz-mac-skor{display:grid;grid-template-columns:1fr auto 1fr;gap:14px;align-items:center}.yz-mac-taraf{font-size:17px;font-weight:900}.yz-mac-taraf.sag{text-align:right}.yz-mac-taraf.kaz{color:#22c55e}',
        '.yz-mac-puan{display:flex;gap:10px;align-items:center;font-variant-numeric:tabular-nums}.yz-mac-puan b{font-size:46px;line-height:1;font-weight:900}.yz-mac-puan span{font-size:28px;color:var(--text-muted)}',
        '.yz-seed{display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 4px;border-radius:6px;background:var(--border-color);color:var(--text-muted);font-size:10.5px;font-weight:900;margin-right:6px;vertical-align:middle}',
        '.yz-mac-tablo{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}.yz-mac-tablo th{font-size:10.5px;color:var(--text-muted);font-weight:800;letter-spacing:.06em;padding:6px 4px}.yz-mac-tablo td{padding:8px 4px;text-align:center;border-top:1px solid var(--border-color)}',
        '.yz-mac-ad{text-align:left!important;font-weight:800;white-space:nowrap}.yz-mac-s{font-size:17px;font-weight:800;border-radius:8px}.yz-mac-s.kaz{color:#22c55e}.yz-mac-s.kay{color:var(--text-muted)}.yz-mac-s.ber{color:#f59e0b}.yz-mac-s.aktif{background:color-mix(in srgb,var(--accent-orange) 14%,transparent)}.yz-mac-s.tik{cursor:pointer}.yz-mac-s.so{color:#a855f7}.yz-mac-s.so.bos{color:var(--border-color)}',
        '.yz-mac-p{font-size:24px;font-weight:900}.yz-mac-tablo tr.kazanan .yz-mac-ad{color:#22c55e}.yz-mac-tablo tr.kaybeden{opacity:.55}',
        '.yz-mac-btnler{display:flex;gap:8px;flex-wrap:wrap}.yz-mac-btnler .yz-btn{flex:1;min-width:200px}.yz-mac-sonuc{font-size:16px;padding:10px 12px;border-radius:12px;background:color-mix(in srgb,#22c55e 12%,transparent)}',
        '.yz-bracket{display:flex;gap:16px;min-width:min-content}.yz-br-kol{display:flex;flex-direction:column;gap:8px;min-width:190px}.yz-br-tur{font-size:10.5px;font-weight:900;letter-spacing:.1em;color:var(--text-muted);text-transform:uppercase;text-align:center}',
        '.yz-br-maclar{display:flex;flex-direction:column;justify-content:space-around;gap:10px;flex:1}',
        '.yz-bm{border:1px solid var(--border-color);border-radius:12px;background:var(--bg-main);overflow:hidden}.yz-bm.oyn{cursor:pointer;border-color:color-mix(in srgb,var(--accent-orange) 60%,transparent)}.yz-bm.aktif{box-shadow:0 0 0 2px var(--accent-orange)}.yz-bm.suruyor{border-color:#22c55e;box-shadow:0 0 0 1px #22c55e}',
        '.yz-bm.bronz{border-style:dashed}.yz-bm-et{font-size:10px;font-weight:900;color:#c2410c;padding:4px 8px 0}',
        // 2026-10-28 yarışma türü seçimi + doğrudan eleme
        '.yz-tur-sec-btnler{display:grid;grid-template-columns:1fr 1fr;gap:10px}.yz-tur-sec-btn{display:flex;flex-direction:column;gap:4px;text-align:left;padding:12px 14px;border-radius:14px;border:2px solid var(--border-color);background:var(--bg-main);color:var(--text-main);cursor:pointer;font:inherit}',
        '.yz-tur-sec-btn b{font-size:15px}.yz-tur-sec-btn small{color:var(--text-secondary);font-size:12px;line-height:1.35}.yz-tur-sec-btn.aktif{border-color:var(--accent-orange);background:color-mix(in srgb,var(--accent-orange) 10%,var(--bg-main))}',
        '.yz-tohum-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:6px;margin-top:8px}.yz-tohum{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:10px;background:var(--bg-main);border:1px solid var(--border-color);font-size:13px}',
        '.yz-tohum b{min-width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:var(--accent-orange);color:#fff;font-size:12px}.yz-tohum span{flex:1;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yz-tohum small{color:var(--text-secondary);font-size:11px}.yz-tohum.disari{opacity:.45}.yz-tohum.disari b{background:var(--text-secondary)}',
        '.yz-dg-sonuclar{display:grid;gap:6px}.yz-dg-sonuc{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;padding:7px 10px;border-radius:10px;background:var(--bg-main);border:1px solid var(--border-color)}.yz-dg-sonuc span{font-weight:800}.yz-dg-sonuc small{color:var(--text-secondary);font-size:12px}.yz-dg-sonuc.y1{border-color:#e7b416}.yz-dg-sonuc.y2{border-color:#9aa3b5}.yz-dg-sonuc.y3{border-color:#c2410c}',
        '@media (max-width:600px){.yz-tur-sec-btnler{grid-template-columns:1fr}.yz-dg-sonuc{grid-template-columns:30px 1fr}.yz-dg-sonuc small{grid-column:2}}',
        '.yz-bm-s{display:flex;justify-content:space-between;gap:8px;padding:7px 9px;font-size:12.5px;font-weight:700}.yz-bm-s+.yz-bm-s{border-top:1px solid var(--border-color)}.yz-bm-s b{font-variant-numeric:tabular-nums}.yz-bm-s.kaz{color:#22c55e;font-weight:900}.yz-bm-s.kay{opacity:.5}.yz-bm-ad{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.yz-eleme-bitti{gap:6px;font-size:15px}',
        // rapor
        '.yz-rapor{width:min(820px,100%)!important;max-height:94vh}',
        '.yz-rapor-liste{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}.yz-rapor-kisi{flex:0 0 auto;display:flex;gap:6px;align-items:center;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);border-radius:999px;padding:6px 12px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.yz-rapor-kisi span{color:var(--text-muted)}.yz-rapor-kisi.aktif{border-color:var(--accent-orange);box-shadow:0 0 0 1px var(--accent-orange)}',
        '.yz-rapor-detay{display:flex;flex-direction:column;gap:10px}.yz-rapor-ad{font-size:22px;font-weight:900}.yz-pb{font-size:12px;background:#c2410c;color:#fff;border-radius:999px;padding:3px 10px;vertical-align:middle}',
        '.yz-rapor-kutular{display:grid;grid-template-columns:repeat(auto-fit,minmax(100px,1fr));gap:8px}.yz-rk{display:flex;flex-direction:column;align-items:center;padding:10px 6px;border-radius:12px;background:var(--bg-main);border:1px solid var(--border-color)}.yz-rk small{font-size:10.5px;color:var(--text-muted);font-weight:700}.yz-rk b{font-size:24px;font-weight:900;font-variant-numeric:tabular-nums}.yz-rk.ust b{color:#22c55e}.yz-rk.alt b{color:#ef4444}',
        '.yz-rapor-grafik{width:100%;height:auto;color:var(--text-main)}',
        '.yz-rapor-dag{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:4px 16px}.yz-rd{display:grid;grid-template-columns:24px 1fr 28px;gap:8px;align-items:center}.yz-rd i{display:block;height:8px;border-radius:9px;background:var(--accent-orange);min-width:2px}.yz-rd b{font-size:12px;text-align:right}',
        '.yz-rapor-gecmis{display:flex;gap:8px;flex-wrap:wrap}.yz-rapor-gecmis span{display:flex;flex-direction:column;align-items:center;padding:8px 12px;border-radius:12px;border:1px solid var(--border-color);min-width:80px}.yz-rapor-gecmis span.bugun{border-color:var(--accent-orange)}.yz-rapor-gecmis b{font-size:18px}.yz-rapor-gecmis small{font-size:10.5px;color:var(--text-muted)}',
        // TV — eleme + podyum
        '.yz-tv-podyum{display:flex;gap:1.4vw;justify-content:center}.yz-tv-pod{display:flex;align-items:center;gap:1vw;padding:1vh 1.6vw;border-radius:1vw;background:#0d1a2e;border:1px solid #1d3354}.yz-tv-pod .m{font-size:2.6vw}.yz-tv-pod .a{font-size:1.9vw;font-weight:900}.yz-tv-pod .p{font-size:1.5vw;color:#fbbf24;font-weight:800}.yz-tv-pod.p1{border-color:#fbbf24}',
        '.yz-tv-eleme{flex:1;display:flex;gap:1.6vw;overflow:hidden}.yz-tv-canli{display:flex;flex-direction:column;gap:1.4vh;width:36vw;overflow-y:auto;scrollbar-width:thin}.yz-tv-canli>.yz-tv-mac{flex:0 0 auto}',
        '.yz-tv-canli.sik{gap:1vh}.yz-tv-canli.sik .yz-tv-mac{padding:1vh 1.2vw;gap:.5vh}.yz-tv-canli.sik .yz-tv-mac-sat{font-size:1.45vw}.yz-tv-canli.sik .yz-tv-mac-sat b{font-size:2.3vw}.yz-tv-canli.sik .yz-tv-mac-tur{font-size:.9vw}.yz-tv-canli.sik .yz-tv-mac-setler span{font-size:1vw;padding:.3vh 0}',
        '.yz-tv-mac{background:#0d1a2e;border:1px solid #22c55e;border-radius:1.2vw;padding:1.4vh 1.4vw;display:flex;flex-direction:column;gap:.8vh}.yz-tv-mac-tur{font-size:1.1vw;font-weight:900;letter-spacing:.2em;color:#fbbf24;text-transform:uppercase}',
        '.yz-tv-mac-sat{display:flex;justify-content:space-between;align-items:center;font-size:2vw;font-weight:900}.yz-tv-mac-sat b{font-size:3.4vw}.yz-tv-mac-sat.kaz{color:#22c55e}.yz-tv-mac-sat .yz-seed{background:#1d3354;color:#8aa2c0;font-size:1vw;height:auto;padding:.2vh .5vw}',
        '.yz-tv-mac-setler{display:flex;gap:.6vw}.yz-tv-mac-setler span{flex:1;display:flex;flex-direction:column;align-items:center;background:#08121f;border-radius:.6vw;padding:.5vh 0;font-size:1.3vw;font-weight:800;color:#8aa2c0}.yz-tv-mac-setler span i{font-style:normal}.yz-tv-mac-setler span.a{color:#fff}.yz-tv-mac-setler span.b{color:#fff}',
        '.yz-tv-br{flex:1;overflow:hidden;background:#08121f;border:1px solid #16263e;border-radius:1.2vw;padding:1.4vh 1vw}.yz-tv .yz-bracket{--g:1.8vw;--hat:#2a3d5c}.yz-tv .yz-br-kol{flex:1;min-width:0}.yz-tv .yz-br-tur{color:#7d93b2;font-size:.9vw}',
        '.yz-tv .yz-bm{background:#0b1829;border-color:#1d3354}.yz-tv .yz-bm.suruyor{border-color:#22c55e}.yz-tv .yz-bm-s{font-size:1.15vw;padding:.7vh .7vw;color:#e8eef7}.yz-tv .yz-bm-s+.yz-bm-s{border-top-color:#1d3354}.yz-tv .yz-bm-s.kaz{color:#22c55e}.yz-tv .yz-seed{background:#1d3354;color:#8aa2c0;font-size:.8vw;height:auto;min-width:1.4vw}'
,
        // v545 eleme tablosu 2.0: bağlantı çizgileri, rozetler, şampiyon sütunu, elenenler tabloları, telefon sekmeleri, TV kura
        '.yz-br-sarici{display:flex;flex-direction:column;gap:14px;min-width:min-content}',
        '.yz-bracket{--g:30px;--hat:color-mix(in srgb,var(--text-muted) 40%,transparent);--yol:var(--accent-orange,#f59e0b);gap:var(--g)}.yz-br-kol{min-width:200px;gap:6px}.yz-br-maclar{justify-content:stretch;gap:0}',
        '.yz-br-hucre{flex:1;display:flex;flex-direction:column;justify-content:center;position:relative;padding:8px 0}.yz-br-hucre>.yz-bm{position:relative;z-index:1}',
        '.yz-br-kol.cift>.yz-br-maclar>.yz-br-hucre::after,.yz-br-kol.duz>.yz-br-maclar>.yz-br-hucre::after,.yz-br-kol.gelen>.yz-br-maclar>.yz-br-hucre::before{content:"";position:absolute;pointer-events:none;border:0 solid var(--hat);z-index:0}',
        '.yz-br-kol.cift>.yz-br-maclar>.yz-br-hucre:nth-child(odd)::after{right:calc(var(--g)/-2);width:calc(var(--g)/2);top:50%;height:50%;border-top-width:2px;border-right-width:2px;border-top-right-radius:8px}',
        '.yz-br-kol.cift>.yz-br-maclar>.yz-br-hucre:nth-child(even)::after{right:calc(var(--g)/-2);width:calc(var(--g)/2);top:0;height:50%;border-bottom-width:2px;border-right-width:2px;border-bottom-right-radius:8px}',
        '.yz-br-kol.duz>.yz-br-maclar>.yz-br-hucre::after{right:calc(var(--g)*-1);width:var(--g);top:50%;border-top-width:2px}',
        '.yz-br-kol.gelen>.yz-br-maclar>.yz-br-hucre::before{left:calc(var(--g)/-2);width:calc(var(--g)/2);top:50%;border-top-width:2px}.yz-br-kol.duz+.yz-br-kol>.yz-br-maclar>.yz-br-hucre::before{display:none}',
        '.yz-br-hucre.yol::after{border-color:var(--yol)!important}.yz-br-hucre.dolu::before{border-color:var(--yol)!important}.yz-br-hucre.gizli::after,.yz-br-hucre.gizli::before{display:none!important}',
        '.yz-bm-rz{position:absolute;top:0;right:12px;z-index:2;font-size:9.5px;font-weight:900;letter-spacing:.1em;padding:2px 7px;border-radius:999px;color:#0b1220;background:#f59e0b;white-space:nowrap}.yz-bm-rz.sira{background:#38bdf8}.yz-bm-rz.surpriz{background:#a78bfa}',
        '.yz-bm.sira{border-style:dashed;border-color:#38bdf8}.yz-bm.suruyor,.yz-tv .yz-bm.suruyor{border-color:#f59e0b;box-shadow:0 0 0 3px color-mix(in srgb,#f59e0b 22%,transparent)}.yz-bm.bos{opacity:.35}',
        '.yz-bm-s{align-items:center}.yz-bm-s .yz-bm-ad{flex:1;min-width:0}.yz-bm-s .yz-yuz{width:24px;height:24px;font-size:9px;margin:0;border-width:2px}.yz-yuz.bos{background:transparent!important;border:1px dashed var(--border-color)}',
        '.yz-bm-nok{display:flex;gap:3px}.yz-bm-nok i{width:7px;height:7px;border-radius:50%;background:#f59e0b;display:block}',
        '.yz-bm-s.kaz,.yz-tv .yz-bm-s.kaz{color:var(--accent-orange,#f59e0b)}.yz-bm-s.kay .yz-bm-ad{text-decoration:line-through;text-decoration-color:color-mix(in srgb,currentColor 45%,transparent)}',
        '.yz-bm-s.duzen{cursor:pointer;background:color-mix(in srgb,#38bdf8 8%,transparent)}.yz-bm-s.duzen:hover{background:color-mix(in srgb,#38bdf8 16%,transparent)}.yz-bm-s.duzen.sec{background:color-mix(in srgb,#f59e0b 26%,transparent);box-shadow:inset 0 0 0 2px #f59e0b}',
        '.yz-br-sam{min-width:170px}.yz-br-kupa{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:96px;border:2px dashed var(--border-color);border-radius:16px;padding:12px;text-align:center;color:var(--text-muted);position:relative;z-index:1;background:var(--bg-main)}',
        '.yz-br-kupa.var{border:2px solid #f59e0b;color:var(--text-main);background:color-mix(in srgb,#f59e0b 10%,var(--bg-main))}.yz-br-kupa b{font-size:15px}.yz-kupa-ik{font-size:28px}.yz-br-kupa .yz-yuz{width:44px;height:44px;font-size:14px;margin:0}',
        '.yz-br-ekler{display:flex;flex-wrap:wrap;gap:14px 34px;align-items:flex-start;padding-top:12px;border-top:1px dashed var(--border-color)}.yz-br-grup-ad{font-size:11px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);margin-bottom:2px;text-align:left}',
        '.yz-br-sekmeler{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px}.yz-br-sekme{flex:1 0 auto;min-width:84px;min-height:48px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-muted);font-weight:800;font-size:13px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px 10px;cursor:pointer}',
        '.yz-br-sekme small{font-size:10px;font-weight:700}.yz-br-sekme.aktif{border:2px solid #f59e0b;color:var(--accent-orange,#f59e0b);background:color-mix(in srgb,#f59e0b 10%,var(--bg-main))}',
        '.yz-br-tel{display:flex;flex-direction:column}.yz-br-tel .yz-bm-s{font-size:15px;padding:10px 12px}.yz-br-tel .yz-bm-s .yz-yuz{width:32px;height:32px;font-size:11px}.yz-br-tel-ad{font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted);margin:4px 2px 8px}',
        '.yz-tv .yz-br-sarici{height:100%;display:flex;flex-direction:column;gap:1.2vh;min-width:0}.yz-tv .yz-bracket{min-width:0}.yz-tv .yz-br-sarici>.yz-bracket{flex:1;min-height:0}.yz-tv .yz-br-ayri .yz-bracket{height:100%}.yz-tv .yz-br-ekler .yz-br-kol{flex:0 0 14vw}.yz-tv .yz-br-sam{flex:0 0 12vw}',
        '.yz-tv .yz-br-hucre{padding:.7vh 0}.yz-tv .yz-bm-s .yz-yuz{width:1.6vw;height:1.6vw;font-size:.6vw}.yz-tv .yz-br-kupa{background:#0b1829;border-color:#1d3354;color:#8aa2c0;min-height:0}.yz-tv .yz-br-kupa.var{border-color:#f59e0b;color:#e8eef7}.yz-tv .yz-br-kupa b{font-size:1.3vw}.yz-tv .yz-br-kupa .yz-yuz{width:3.4vw;height:3.4vw;font-size:1vw}',
        '.yz-tv .yz-br-grup-ad{color:#7d93b2;font-size:.85vw}.yz-tv .yz-bm-rz{font-size:.62vw}.yz-tv .yz-br-ekler{border-top-color:#16263e;padding-top:1vh}.yz-tv .yz-bm-nok{display:none}',
        '.yz-tv-kura{position:fixed;inset:0;z-index:50;background:rgba(4,10,20,.95);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;padding:4vh 4vw}.yz-tv-kura-bas{font-size:3vw;font-weight:900;letter-spacing:.12em;color:#fbbf24}',
        '.yz-tv-kura-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2vh 3vw;width:100%;max-width:90vw;perspective:900px}',
        '.yz-tv-kura-mac{display:flex;align-items:center;justify-content:space-between;gap:1.5vw;background:#0d1a2e;border:2px solid #1d3354;border-radius:1.2vw;padding:2vh 2vw;font-size:2vw;font-weight:900;color:#e8eef7;animation:yzKuraAc .7s cubic-bezier(.2,.8,.2,1.2) both}',
        '.yz-tv-kura-mac .vs{color:#7d93b2}.yz-tv-kura-mac>span:not(.vs){display:flex;align-items:center;gap:1vw;min-width:0}.yz-tv-kura-mac .bay{color:#7d93b2}.yz-tv-kura-mac .yz-yuz{width:3.2vw;height:3.2vw;font-size:1.1vw;margin:0}.yz-tv-kura-mac b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '@keyframes yzKuraAc{from{opacity:0;transform:rotateX(90deg) scale(.9)}to{opacity:1;transform:none;border-color:#f59e0b}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ================================================================================================
// EK 2 (2026-09-30, kullanıcı): 📈 gelişim sıralaması (ilk 3 gerçek puana göre, Klasik/Makaralı ayrı, gerçek
// sıralama filtresi) · 🎯 hedefe dokunarak giriş (6 halka) + grup merkezi → nişangah önerisi · 📉 yorulma analizi.
// ================================================================================================
// Hedef kağıtları — R: hedef yüzünün (en dış sayılan halka) yarıçapı, cm
const YZ_YUZ = {
    '6': { ad: '6 halka (80 cm)', halka: 6, R: 24 },
    '10': { ad: '10 halka (122 cm)', halka: 10, R: 61 },
    '10k': { ad: '10 halka (80 cm)', halka: 10, R: 40 },
    // 2026-10-17 (kullanıcı: "skorları 3'lü hedef kağıdı üzerinde dokunarak da girelim; 3'lü kağıt 6 halkalı yüz gibi olsun,
    // hassasiyet önemli"): dikey üçlü kağıt — her yüz 6 halkalı (10…5), halka genişliği 2 cm → yüz yarıçapı 12 cm. Okun
    // konumu kendi yüzüne göre (merkez 0,0 · yarıçap 1) saklanır, s = yüz no (0 üst, 1 orta, 2 alt); grup analizi aynen çalışır.
    '3lu': { ad: "3'lü dikey (6 halkalı yüzler)", halka: 6, R: 12, uclu: true }
};
const YZ_UCLU_ARA = 2.3, YZ_OK_YARICAP_CM = 0.28; // yüz merkezleri arası (yarıçap cinsinden) · ok gövdesinin yarıçapı (~5,5 mm ok)
function yzMakaraliMi(k) { if (!k) return false; let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; return !!(sp && sp.yay === 'Makaralı'); }
function yzYuz(d) { return YZ_YUZ[(d && d.ayar && d.ayar.yuz) || '6'] || YZ_YUZ['6']; }
// Konum (merkez 0,0 · yüz yarıçapı 1) → puan. X: 10'un iç yarısı. Yüz dışı M.
function yzKonumPuan(x, y, yuz, mak) {
    // Çizgiye değen ok yüksek puanı alır (WA): okun merkezi değil KENARI sayılır → ok yarıçapı (cm → yüz birimi) kadar pay.
    // Makaralı (WA): yalnız iç 10 (X halkası) 10 sayılır, dış 10 alanı 9 olur.
    let r = Math.hypot(x, y), n = yuz.halka, pay = YZ_OK_YARICAP_CM / (yuz.R || 24), ic = 1 / (2 * n);
    if (r - pay > 1) return 'M';
    if (r - pay <= ic) return 'X';
    if (mak && r - pay <= 1 / n) return '9';
    return String(11 - Math.max(1, Math.ceil((r - pay) * n)));
}
function yzHalkaRenk(deger) { return deger >= 9 ? ['#fde047', '#a16207'] : deger >= 7 ? ['#ef4444', '#7f1d1d'] : deger >= 5 ? ['#0ea5e9', '#075985'] : deger >= 3 ? ['#1f2937', '#9ca3af'] : ['#f8fafc', '#94a3b8']; }
function yzHedefYuzSVG(yuz, mak, cy) {
    let n = yuz.halka, s = '', t = cy != null ? ' cy="' + cy + '"' : '';
    for (let i = n; i >= 1; i--) { let deger = 11 - i, c = yzHalkaRenk(deger); s += '<circle' + t + ' r="' + (i / n) + '" fill="' + c[0] + '" stroke="' + c[1] + '" stroke-width="' + (mak && i === 1 ? 0.004 : 0.006) + '"' + (mak && i === 1 ? ' stroke-dasharray="0.02 0.015"' : '') + '/>'; }
    s += '<circle' + t + ' r="' + (1 / (2 * n)) + '" fill="' + (mak ? '#fef08a' : 'none') + '" stroke="' + (mak ? '#7c2d12' : '#a16207') + '" stroke-width="' + (mak ? 0.012 : 0.005) + '"/>';
    if (cy != null) return s + '<line x1="-0.03" x2="0.03" y1="' + cy + '" y2="' + cy + '" stroke="#7c2d12" stroke-width="0.006"/><line y1="' + (cy - 0.03) + '" y2="' + (cy + 0.03) + '" x1="0" x2="0" stroke="#7c2d12" stroke-width="0.006"/>';
    s += '<line x1="-0.03" x2="0.03" y1="0" y2="0" stroke="#7c2d12" stroke-width="0.006"/><line y1="-0.03" y2="0.03" x1="0" x2="0" stroke="#7c2d12" stroke-width="0.006"/>';
    return s;
}
// ---- 🎯 hedefe dokunarak giriş (bu cihazın tercihi)
function yzGirisHedefMi() { return yzGirisMod() === 'hedef'; }
function yzGirisModSec(m) { yzYonBitir(null, true); try { localStorage.setItem('dag_yz_girismod', m); } catch (e) {} yzGirisCiz(); }
function yzGirisMod() { try { if (!localStorage.getItem('dag_yz_yon_v1')) { localStorage.setItem('dag_yz_yon_v1', '1'); localStorage.setItem('dag_yz_girismod', 'yon'); } let m = localStorage.getItem('dag_yz_girismod'); return m === 'hedef' || m === 'tus' ? m : 'yon'; } catch (e) { return 'yon'; } } // kullanıcının seçtiği yöntem bir kez varsayılan olur
// ⚡ PUAN + YÖN PEDİ (2026-10-20, kullanıcı: "sporcular hedef yüzüne tıklama ile girince çok uzun sürüyor" → 9 taslaktan
// "I · Puan + yön pedi"ni seçti, "ama güzel kağıt olsun parlak falan"). Kocaman puan tuşu; ardından 1,5 sn içinde isteğe bağlı yön
// (↖ ↑ ↗ ← ● → ↙ ↓ ↘). Yön basılırsa ok o puanın halkasında, o yönde YAKLAŞIK yere konur (ısı haritası / nişangah önerisi için
// yeter); basılmazsa yalnız puan kaydolur. Yanda parlak hedef kağıdı okları gösterir. Üçlü yüzde sıradaki ok sıradaki yüze konur.
const YZ_YON = { '↖': [-1, -1], '↑': [0, -1], '↗': [1, -1], '←': [-1, 0], '●': [0, 0], '→': [1, 0], '↙': [-1, 1], '↓': [0, 1], '↘': [1, 1] };
function yzYonKonum(p, yon, yuz, mak, sira) {
    if (!yon || !YZ_YON[yon]) return null;
    let v = YZ_YON[yon], l = Math.hypot(v[0], v[1]);
    let s = yuz.uclu ? ((sira % 3) + 3) % 3 : null, kon = function (x, y) { return yuz.uclu ? { x: x, y: y, s: s, yak: 1 } : { x: x, y: y, yak: 1 }; };
    if (!l) return (p === 'X' || p === '10') ? kon(0, 0) : null;
    // M (2026-11-08, kullanıcı: "M olanın yönünü de belirleyelim"): ıska hedefin hemen dışına, o yönde konur (yzKonumPuan → M, analiz sınırı 1,1 içinde)
    if (p === 'M') return kon(Math.round(v[0] / l * 1.06 * 1000) / 1000, Math.round(v[1] / l * 1.06 * 1000) / 1000);
    let ux = v[0] / l, uy = v[1] / l, uygun = [];
    for (let r = 0; r <= 1.05; r += 0.004) if (yzKonumPuan(ux * r, uy * r, yuz, mak) === p) uygun.push(r);
    if (!uygun.length) return null;
    let r = uygun[Math.floor(uygun.length / 2)];
    return kon(Math.round(ux * r * 1000) / 1000, Math.round(uy * r * 1000) / 1000);
}
function yzYonPuan(p) {
    let g = _yz.giris, d = yzOku().durum; if (!g || !d) return;
    if (_yz.yonBek) yzYonBitir(null, true);
    if (g.oklar.length >= yzGirisOkSay(g, d)) return yzGirisCiz();
    let uc = yzYuz(d).uclu; _yz.yonBek = { p: p, z: setTimeout(function () { yzYonBitir(null); }, uc ? 2500 : 2000) };
    yzGirisCiz();
}
function yzYonBitir(yon, sessiz, yuzNo) {
    let b = _yz.yonBek; if (!b) return; clearTimeout(b.z); _yz.yonBek = null;
    let g = _yz.giris, d = yzOku().durum; if (!g || !d) return;
    let k = yon ? yzYonKonum(b.p, yon, yzYuz(d), yzMakaraliMi(g.k), yuzNo != null ? yuzNo : g.oklar.length) : null;
    _yz.yonUc = { i: sessiz ? g.oklar.length : (g.ekleYer != null && g.ekleYer <= g.oklar.length ? g.ekleYer : g.oklar.length), kon: !!k, t: Date.now() };
    if (sessiz) { if (g.oklar.length >= yzGirisOkSay(g, d)) return; g.konumlar = g.konumlar || []; while (g.konumlar.length < g.oklar.length) g.konumlar.push(null); g.oklar.push(b.p); g.konumlar.push(k); return; }
    yzOkEkle(b.p, k);
}
// 🎯 Kağıda dokun = yüz + yön (2026-10-20, kullanıcı: "16 yaş ve üstü 3'lü hedef kağıtlarına atıyor" → "tek dokunuşla yüz + yön").
// Puana bastıktan sonra parlak kağıtta okun olduğu yüzün o tarafına dokunulur: dokunulan yüz (üst/orta/alt) ve merkeze göre yön
// (8 yön; merkeze yakınsa ●) birlikte kaydolur. Tek yüzde de çalışır (yalnız yön). Kesin konum değil, yaklaşık (halka ortası).
function yzYonKagitTik(e) {
    let svg = e.currentTarget, g = _yz.giris, d = yzOku().durum; if (!svg || !g || !d) return;
    if (!_yz.yonBek) { try { showToast('Önce puana bas, sonra kağıtta okun yerine dokun.', 'info'); } catch (er) {} return; }
    let yuz = yzYuz(d), pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; let p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let sNo = yuz.uclu ? Math.max(0, Math.min(2, Math.round(p.y / YZ_UCLU_ARA) + 1)) : null, ly = yuz.uclu ? p.y - (sNo - 1) * YZ_UCLU_ARA : p.y, r = Math.hypot(p.x, ly);
    let ortaR = yuz.uclu ? 0.28 : (_yz.yonBek.p === 'X' ? 0.12 : -1);
    let yon = r < ortaR ? '●' : ['→', '↘', '↓', '↙', '←', '↖', '↑', '↗'][((Math.round(Math.atan2(ly, p.x) / (Math.PI / 4)) % 8) + 8) % 8];
    yzYonBitir(yon, false, sNo);
}
// Parlak hedef kağıdı: halkalar ışıltılı degrade, kağıt dokusu + gölge, üstte cam parlaması; oklar beyaz kenarlı delik.
function yzParlakKagitSVG(yuz, mak, konumlar, oklar) {
    let n = yuz.halka, a = YZ_UCLU_ARA, ycler = yuz.uclu ? [-a, 0, a] : [0], id = 'yzpk', defs = '';
    let RENK = { s: ['#fff6a8', '#ffd21f', '#d99a00'], k: ['#ff8f8f', '#ef3b3b', '#a51d1d'], m: ['#8fdcff', '#1aa3e8', '#0b5f8f'], y: ['#5b6474', '#272d38', '#0e1117'], b: ['#ffffff', '#f2f4f7', '#c9ced6'] };
    Object.keys(RENK).forEach(function (k) { let c = RENK[k]; defs += '<radialGradient id="' + id + k + '" cx="38%" cy="32%" r="80%"><stop offset="0" stop-color="' + c[0] + '"/><stop offset=".55" stop-color="' + c[1] + '"/><stop offset="1" stop-color="' + c[2] + '"/></radialGradient>'; });
    defs += '<linearGradient id="' + id + 'kg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffdf7"/><stop offset="1" stop-color="#ece3d1"/></linearGradient>'
        + '<radialGradient id="' + id + 'pr" cx="30%" cy="22%" r="60%"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity=".12"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>';
    let anahtar = function (v) { return v >= 9 ? 's' : v >= 7 ? 'k' : v >= 5 ? 'm' : v >= 3 ? 'y' : 'b'; };
    let yukseklik = yuz.uclu ? 2 * a + 2.4 : 2.4, y0 = yuz.uclu ? -a - 1.2 : -1.2;
    let s = '<svg class="yz-parlak-kagit' + (yuz.uclu ? ' uclu' : '') + (_yz.yonBek ? ' bekliyor' : '') + '" onclick="yzYonKagitTik(event)" viewBox="-1.25 ' + (y0 - 0.05) + ' 2.5 ' + (yukseklik + 0.1) + '" role="img" aria-label="Hedef kağıdı — girilen oklar"><defs>' + defs + '</defs>'
        + '<rect x="-1.2" y="' + y0 + '" width="2.4" height="' + yukseklik + '" rx="0.06" fill="url(#' + id + 'kg)" stroke="rgba(0,0,0,.12)" stroke-width="0.01"/>';
    ycler.forEach(function (cy) {
        for (let i = n; i >= 1; i--) { let v = 11 - i; s += '<circle cy="' + cy + '" r="' + (i / n) + '" fill="url(#' + id + anahtar(v) + ')" stroke="' + (v >= 3 && v <= 4 ? '#8b93a1' : 'rgba(0,0,0,.28)') + '" stroke-width="0.008"/>'; }
        s += '<circle cy="' + cy + '" r="' + (1 / (2 * n)) + '" fill="none" stroke="' + (mak ? '#7c2d12' : 'rgba(120,70,0,.55)') + '" stroke-width="' + (mak ? 0.014 : 0.006) + '"/>'
            + '<line x1="-0.035" x2="0.035" y1="' + cy + '" y2="' + cy + '" stroke="#7c2d12" stroke-width="0.007"/><line y1="' + (cy - 0.035) + '" y2="' + (cy + 0.035) + '" stroke="#7c2d12" stroke-width="0.007"/>'
            + '<ellipse cx="-0.25" cy="' + (cy - 0.42) + '" rx="0.75" ry="0.42" fill="url(#' + id + 'pr)" pointer-events="none"/>';
    });
    (konumlar || []).forEach(function (k, i) {
        if (!k || k.x == null) return; let gy = k.y + (yuz.uclu ? (k.s - 1) * a : 0);
        s += '<g class="yz-pk-ok' + (_yz.yonUc && _yz.yonUc.kon && _yz.yonUc.i === i && Date.now() - _yz.yonUc.t < 1500 ? ' bekle' : '') + '" data-x="' + k.x + '" data-y="' + gy + '"><circle cx="' + k.x + '" cy="' + gy + '" r="0.06" fill="#0b0d12" stroke="#fff" stroke-width="0.022"/><text x="' + (k.x + 0.1) + '" y="' + (gy - 0.07) + '" font-size="0.11" font-weight="900" fill="#0b0d12" stroke="#fff" stroke-width="0.025" paint-order="stroke">' + (k.n || i + 1) + '</text></g>';
    });
    if (_yz.yonBek && !yuz.uclu) s += yzYonVurguSVG(_yz.yonBek.p, yuz, mak);
    return s + '</svg>';
}
// 🎯 Puan, sonra yön (2026-11-07, kullanıcı 3 taslaktan B'yi seçti: "Puan, sonra yön olsun ama illa oka tıklamama gerek kalmasın";
// taslak https://claude.ai/artifact/JJdSYFT5BhPn8kUyzGhZWe). Puana basınca hedefin geri kalanı kararır, yalnız o puanın halkası parlar,
// 8 yön oku halkadan dışarı açılır (yalnız kılavuz, basmak gerekmez). Hedefte HERHANGİ bir yere dokunmak yön sayılır (merkeze göre açı).
// Dokunmazsan 2 sn sonra ya da sıradaki puana basınca yalnız puan kaydolur. 3x3 yön pedi kalktı.
function yzYonHalka(p, yuz, mak) { let a = null, b = 0; for (let r = 0; r <= 1.0001; r += 0.002) if (yzKonumPuan(r, 0, yuz, mak) === p) { if (a == null) a = r; b = r; } return a == null ? null : [a, b]; }
function yzYonVurguSVG(p, yuz, mak) {
    let h = p === 'M' ? [1.0, 1.24] : yzYonHalka(p, yuz, mak); if (!h) return '';
    let ri = h[0] < 0.01 ? 0 : h[0], ro = h[1], c = function (r, sw) { return 'M' + r + ' 0A' + r + ' ' + r + ' 0 1 ' + sw + ' ' + (-r) + ' 0A' + r + ' ' + r + ' 0 1 ' + sw + ' ' + r + ' 0Z'; };
    let s = '<g class="yz-yv" pointer-events="none"><rect x="-1.25" y="-1.25" width="2.5" height="2.5" fill="#0b0907" fill-opacity=".62"/>'
        + '<path class="yz-yv-halka" d="' + c(ro, 0) + (ri ? c(ri, 1) : '') + '" fill="#fff" fill-opacity=".22" fill-rule="evenodd" stroke="#fff" stroke-width="0.02"/>';
    let rg = p === 'M' ? 0.62 : Math.max(ro + 0.2, 0.62), i = 0;
    Object.keys(YZ_YON).forEach(function (y) {
        let v = YZ_YON[y], l = Math.hypot(v[0], v[1]); if (!l) return; let ux = v[0] / l, uy = v[1] / l, x = (ux * rg).toFixed(3), yy = (uy * rg).toFixed(3);
        s += '<g class="yz-yv-ok" style="--i:' + (i++) + '"><line x1="' + (ux * (ro + 0.03)).toFixed(3) + '" y1="' + (uy * (ro + 0.03)).toFixed(3) + '" x2="' + x + '" y2="' + yy + '" stroke="#fd8e01" stroke-width="0.014" stroke-dasharray="0.03 0.025"/>'
            + '<circle cx="' + x + '" cy="' + yy + '" r="0.105" fill="#fd8e01" stroke="#fff" stroke-width="0.016"/><text x="' + x + '" y="' + (+yy + 0.048).toFixed(3) + '" text-anchor="middle" font-size="0.13" font-weight="900" fill="#2a1407">' + y + '</text></g>';
    });
    return s + '</g>';
}
// Yeni ok kağıda uçar, saplanıp titrer, kağıt sarsılır, halka dalgası yayılır; sonra numaralı delik belirir. Puan yuvası zıplar.
function yzYonUcur(kap) {
    let u = _yz.yonUc; if (!u || Date.now() - u.t > 1500) { _yz.yonUc = null; return; } _yz.yonUc = null;
    let yer = kap.querySelectorAll('.yz-ok-yer .yz-ok')[u.i]; if (yer) yer.classList.add('yz-pop');
    let svg = kap.querySelector('.yz-parlak-kagit'), pin = svg && svg.querySelector('.yz-pk-ok.bekle'); if (!pin) return;
    let goster = function () { pin.classList.remove('bekle'); pin.classList.add('cik'); };
    let x = +pin.getAttribute('data-x'), y = +pin.getAttribute('data-y'), NS = 'http://www.w3.org/2000/svg';
    let el = function (a, o) { let e = document.createElementNS(NS, a); Object.keys(o).forEach(function (k) { e.setAttribute(k, o[k]); }); return e; };
    let g = el('g', { 'pointer-events': 'none' }), govde = el('line', { stroke: '#f1ece2', 'stroke-width': 0.024, 'stroke-linecap': 'round' }), tuy = el('path', { fill: '#fd8e01', stroke: '#fff', 'stroke-width': 0.006 }), uc = el('circle', { r: 0.02, fill: '#cfd3da' });
    g.appendChild(govde); g.appendChild(tuy); g.appendChild(uc); svg.appendChild(g);
    let dx = 0.42, dy = -0.9, L = 0.46, sx = x + dx * 1.9, sy = y + dy * 1.9;
    let ciz = function (tx, ty, ac) {
        let ex = tx + (dx + Math.sin(ac) * 0.07) * L, ey = ty + dy * L;
        govde.setAttribute('x1', tx); govde.setAttribute('y1', ty); govde.setAttribute('x2', ex); govde.setAttribute('y2', ey); uc.setAttribute('cx', tx); uc.setAttribute('cy', ty);
        tuy.setAttribute('d', 'M' + ex + ' ' + ey + 'l-0.07 -0.03l0.02 0.09Z M' + ex + ' ' + ey + 'l0.07 -0.01l-0.05 0.08Z');
    };
    let t0 = performance.now();
    (function kare(t) {
        if (!svg.isConnected) return; let f = Math.min(1, (t - t0) / 300), e = f * f * (3 - 2 * f);
        if (f < 1) { ciz(sx + (x - sx) * e, sy + (y - sy) * e, 0); return requestAnimationFrame(kare); }
        svg.classList.add('yz-sars'); setTimeout(function () { svg.classList.remove('yz-sars'); }, 400);
        let dalga = el('circle', { cx: x, cy: y, r: 0.04, fill: 'none', stroke: '#fff', 'stroke-width': 0.024 }); svg.insertBefore(dalga, g); let d0 = performance.now();
        (function dk(t) { let q = Math.min(1, (t - d0) / 520); dalga.setAttribute('r', 0.04 + q * 0.3); dalga.setAttribute('stroke-opacity', 1 - q); if (q < 1) requestAnimationFrame(dk); else dalga.remove(); })(d0);
        let s0 = performance.now();
        (function tit(t) { let q = (t - s0) / 650; if (q >= 1 || !svg.isConnected) { g.remove(); return goster(); } ciz(x, y, Math.sin(q * 42) * (1 - q) * 2.2); requestAnimationFrame(tit); })(s0);
    })(t0);
}
function yzYonGirisHTML(g, d, okSay) {
    let yuz = yzYuz(d), mak = yzMakaraliMi(g.k), dolu = g.oklar.length >= okSay, b = _yz.yonBek;
    let tus = ['X', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', 'M'].filter(function (p) { if (p === 'M' || p === 'X') return true; return +p >= 11 - yuz.halka; })
        .map(function (p) { return '<button class="yz-tus yz-yon-puan ' + yzOkRenk(p) + (b && b.p === p ? ' secili' : '') + '" onclick="yzYonPuan(\'' + p + '\')"' + (dolu ? ' disabled' : '') + '>' + p + '</button>'; }).join('');
    let puanlar = '<div class="yz-yon-puanlar"' + (yuz.halka <= 6 || !yuz.uclu ? ' style="grid-template-columns:repeat(4,minmax(0,1fr))"' : '') + '>' + tus + '</div>';
    let kagit = '<div class="yz-yon-kagit">' + yzParlakKagitSVG(yuz, mak, g.konumlar, g.oklar) + (mak ? '<div class="yz-mak-not">⚙️ Makaralı: yalnız iç 10 (X)</div>' : '') + '</div>';
    let sure = b ? '<i class="yz-yon-sure' + (yuz.uclu ? ' uzun' : '') + '"></i>' : '';
    if (yuz.uclu) return '<div class="yz-yon-giris">' + puanlar
        + '<div class="yz-yon-alt uclu"><div class="yz-yon-kutu' + (b ? ' bekliyor' : '') + '"><div class="yz-yon-bas">' + (b ? '<b>' + b.p + '</b> — okun olduğu <b>yüze</b>, o tarafına dokun' : (dolu ? 'Oklar tamam' : 'Önce puana bas')) + '</div>'
        + '<div class="yz-uclu-ipucu"><b class="yz-uclu-ok">👉 Kağıda dokun</b><small>Kağıtta okun olduğu yüzün <b>sağına, soluna, üstüne…</b> dokun → yüz ve yön birlikte kaydolur. Ortaya dokun = merkez.</small></div>'
        + '<div class="yz-alt">' + (b ? 'Dokunmazsan 2,5 sn sonra yalnız puan kaydolur' : 'Yüz ve yön isteğe bağlı: hangi yüzde nereye gittiği analize girer') + '</div>' + sure + '</div>' + kagit + '</div></div>';
    return '<div class="yz-yon-giris yz-yon-b2"><div class="yz-yon-sol">'
        + '<div class="yz-yon-kutu' + (b ? ' bekliyor' : '') + '"><span class="yz-yon-adim' + (b || dolu ? '' : ' aktif') + '">1 · Puana bas</span><span class="yz-yon-adim' + (b ? ' aktif' : '') + '">2 · İstersen tarafına dokun</span></div>'
        + puanlar + '</div>'
        + '<div class="yz-yon-sag"><div class="yz-yon-bas">' + (b ? 'Ok ' + (g.oklar.length + 1) + ' · <b>' + b.p + '</b> — ' + (b.p === 'M' ? 'ok hedefin hangi tarafından kaçtı? O tarafa dokun' : 'hedefte okun tarafına dokun') : (dolu ? 'Oklar tamam' : 'Ok ' + (g.oklar.length + 1) + ' için puana bas')) + '</div>'
        + kagit + '<div class="yz-yon-sure-kap">' + sure + '</div>'
        + '<div class="yz-alt">' + (b ? 'Hedefin her yeri olur. Dokunmazsan ya da sıradaki puana basarsan yalnız puan kaydolur.' : 'Yön isteğe bağlı: hedefteki oklar ısı haritasına ve analize girer.') + '</div></div></div>';
}
// Hedef kağıdının çizimi (giriş + büyüteç aynı içeriği kullanır). Üçlüde yüzler dikey: merkezler y = -ARA, 0, +ARA.
function yzKagitSVGIc(yuz, mak) {
    if (!yuz.uclu) return '<rect x="-1.1" y="-1.1" width="2.2" height="2.2" fill="#f4efe6"/>' + yzHedefYuzSVG(yuz, mak);
    let a = YZ_UCLU_ARA, s = '<rect x="-1.2" y="' + (-a - 1.2) + '" width="2.4" height="' + (2 * a + 2.4) + '" fill="#f4efe6"/>';
    [-a, 0, a].forEach(function (cy) { s += yzHedefYuzSVG(yuz, mak, cy); });
    return s;
}
function yzKagitViewBox(yuz) { return yuz.uclu ? '-1.2 ' + (-YZ_UCLU_ARA - 1.2) + ' 2.4 ' + (2 * YZ_UCLU_ARA + 2.4) : '-1.1 -1.1 2.2 2.2'; }
function yzHedefGirisHTML(g, d, okSay) {
    let yuz = yzYuz(d), mak = yzMakaraliMi(g.k), noktalar = '', a = YZ_UCLU_ARA;
    (g.konumlar || []).forEach(function (k, i) {
        if (!k || k.x == null) return;
        let gy = k.y + (yuz.uclu ? (k.s - 1) * a : 0), p = g.oklar[i], acik = p === 'X' || p === '10' || p === '9';
        noktalar += '<g><circle cx="' + k.x + '" cy="' + gy + '" r="' + (YZ_OK_YARICAP_CM / yuz.R * 1.6).toFixed(4) + '" fill="#111827" stroke="#fff" stroke-width="0.01" pointer-events="none"/>'
            + '<g data-ok-i="' + i + '" class="yz-hedef-ok" transform="translate(' + (k.x + 0.11) + ',' + (gy - 0.11) + ')"><circle r="0.075" fill="' + (acik ? '#111827' : '#fff') + '" stroke="#111827" stroke-width="0.01"/><text y="0.026" text-anchor="middle" font-size="0.075" font-weight="900" fill="' + (acik ? '#fde047' : '#111827') + '">' + esc(p || '') + '</text></g></g>';
    });
    let dolu = g.oklar.length >= okSay, sira = g.oklar.length, yuzNo = yuz.uclu ? (sira % 3) : null;
    let ipucu = yuz.uclu ? (dolu ? 'Oklar tamam' : (sira + 1) + '. ok → ' + ['üst', 'orta', 'alt'][yuzNo] + ' yüz (istersen başka yüze de dokunabilirsin)') : 'Okun yerine dokun';
    return '<div class="yz-hedef-giris' + (yuz.uclu ? ' uclu' : '') + '"><div class="yz-hedef-kap"><svg id="yz-hedef-svg" viewBox="' + yzKagitViewBox(yuz) + '" class="yz-hedef-svg' + (dolu ? ' dolu' : '') + (yuz.uclu ? ' uclu' : '') + '" role="img" aria-label="Hedef kağıdı — okun yerine dokun, parmağını kaydırıp bırak">'
        + yzKagitSVGIc(yuz, mak) + (yuz.uclu && !dolu ? '<rect x="-1.18" y="' + ((yuzNo - 1) * a - 1.18) + '" width="2.36" height="2.36" rx="0.08" fill="none" stroke="#fd8e01" stroke-width="0.03" stroke-dasharray="0.08 0.05"/>' : '') + noktalar + '</svg></div>'
        + '<div class="yz-hedef-yan"><button class="yz-tus yz-r-kacan" onclick="yzOkEkle(\'M\')"' + (dolu ? ' disabled' : '') + '>M</button>'
        + '<div class="yz-alt">' + ipucu + '. Parmağını bastır, büyüteçte kaydır, bırakınca kaydolur · ıska için M · <b>okun puan etiketine dokun → sil, sürükle → taşı</b></div>'
        + (mak ? '<div class="yz-mak-not">⚙️ Makaralı: yalnız <b>iç 10</b> (X) 10 sayılır, dış 10 → 9</div>' : '')
        + '<div class="yz-alt">' + esc(yuz.ad) + '</div></div></div>';
}
// Dokunma → kağıt koordinatı → (üçlüde en yakın yüz) → yerel konum + puan
function yzHedefNokta(svg, cx, cy) {
    let d = yzOku().durum, yuz = yzYuz(d), pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    let p = pt.matrixTransform(svg.getScreenCTM().inverse()), s = null, yy = p.y;
    if (yuz.uclu) { s = Math.max(0, Math.min(2, Math.round(p.y / YZ_UCLU_ARA) + 1)); yy = p.y - (s - 1) * YZ_UCLU_ARA; }
    let x = Math.round(p.x * 1000) / 1000, y = Math.round(yy * 1000) / 1000, g = _yz.giris;
    return { px: p.x, py: p.y, k: yuz.uclu ? { x: x, y: y, s: s } : { x: x, y: y }, puan: yzKonumPuan(x, y, yuz, g && yzMakaraliMi(g.k)) };
}
function yzHedefTik(e) {
    let svg = document.getElementById('yz-hedef-svg'), g = _yz.giris, d = yzOku().durum; if (!svg || !g || !d) return;
    if (g.oklar.length >= yzGirisOkSay(g, d)) return;
    let n = yzHedefNokta(svg, e.clientX, e.clientY); yzOkEkle(n.puan, n.k);
}
// 🔍 Büyüteç (hassas giriş): parmağın ALTINDAKİ nokta parmakla örtülmesin diye üstte 3× büyütülmüş görüntü + nişangah + canlı
// puan. Bas → kaydır → bırak = kaydet. Kâğıdın dışına sürükleyip bırakmak iptal eder. Fare ile tek tık da çalışır.
let _yzLup = null;
function yzLupKur() {
    if (_yzLup && _yzLup.bagli) return;
    document.addEventListener('pointerdown', function (e) {
        let svg = e.target && e.target.closest && e.target.closest('#yz-hedef-svg'); if (!svg) return;
        let okEl = e.target.closest('[data-ok-i]'); if (svg.classList.contains('dolu') && !okEl) return;
        e.preventDefault(); try { svg.setPointerCapture(e.pointerId); } catch (er) {}
        _yzLup = { bagli: true, svg: svg, id: e.pointerId, okI: okEl ? +okEl.dataset.okI : null, x0: e.clientX, y0: e.clientY, tasindi: false };
        if (_yzLup.okI == null) yzLupGoster(e.clientX, e.clientY);
    }, true);
    document.addEventListener('pointermove', function (e) {
        if (!(_yzLup && _yzLup.svg && e.pointerId === _yzLup.id)) return; e.preventDefault();
        if (_yzLup.okI != null && !_yzLup.tasindi) { if (Math.hypot(e.clientX - _yzLup.x0, e.clientY - _yzLup.y0) < 8) return; _yzLup.tasindi = true; }
        yzLupGoster(e.clientX, e.clientY);
    }, { capture: true, passive: false });
    let bitir = function (e, iptal) {
        if (!_yzLup || !_yzLup.svg || e.pointerId !== _yzLup.id) return;
        let svg = _yzLup.svg, r = svg.getBoundingClientRect(), icerde = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        let okI = _yzLup.okI, tasindi = _yzLup.tasindi; yzLupKapat(); _yzLup = { bagli: true };
        if (iptal) return;
        let g = _yz.giris, d = yzOku().durum; if (!g || !d) return;
        if (okI != null) { // var olan ok: kısa dokunuş → sil · sürükle-bırak → yeni yer + yeni puan · kağıt dışına bırak → sil
            if (!tasindi || !icerde) return yzOkSilNo(okI);
            let m = yzHedefNokta(svg, e.clientX, e.clientY); g.konumlar = g.konumlar || []; g.konumlar[okI] = m.k; g.oklar[okI] = m.puan; yzGirisCiz(); return;
        }
        if (!icerde || g.oklar.length >= yzGirisOkSay(g, d)) return;
        let n = yzHedefNokta(svg, e.clientX, e.clientY); yzOkEkle(n.puan, n.k);
    };
    document.addEventListener('pointerup', function (e) { bitir(e, false); }, true);
    document.addEventListener('contextmenu', function (e) { if (e.target && e.target.closest && e.target.closest('#yz-hedef-svg')) e.preventDefault(); }, true);
    document.addEventListener('selectstart', function (e) { if (e.target && e.target.closest && e.target.closest('.yz-hedef-giris')) e.preventDefault(); }, true);
    document.addEventListener('pointercancel', function (e) { bitir(e, true); }, true);
    _yzLup = { bagli: true };
}
function yzLupGoster(cx, cy) {
    let svg = _yzLup && _yzLup.svg; if (!svg) return;
    let d = yzOku().durum, yuz = yzYuz(d), n = yzHedefNokta(svg, cx, cy), g = _yz.giris, mak = g && yzMakaraliMi(g.k);
    let lup = document.getElementById('yz-lup');
    if (!lup) { lup = document.createElement('div'); lup.id = 'yz-lup'; (document.getElementById('yz-giris') || document.body).appendChild(lup); }
    let w = 0.42, ic = yzKagitSVGIc(yuz, mak) + (svg.querySelectorAll('g').length ? Array.from(svg.children).filter(function (c) { return c.tagName === 'g'; }).map(function (c) { return c.outerHTML; }).join('') : '');
    let acik = n.puan === 'X' || n.puan === '10' || n.puan === '9';
    lup.innerHTML = '<svg viewBox="' + (n.px - w / 2) + ' ' + (n.py - w / 2) + ' ' + w + ' ' + w + '">' + ic
        + '<g stroke="#111827" stroke-width="0.004"><line x1="' + (n.px - 0.06) + '" x2="' + (n.px - 0.012) + '" y1="' + n.py + '" y2="' + n.py + '"/><line x1="' + (n.px + 0.012) + '" x2="' + (n.px + 0.06) + '" y1="' + n.py + '" y2="' + n.py + '"/><line y1="' + (n.py - 0.06) + '" y2="' + (n.py - 0.012) + '" x1="' + n.px + '" x2="' + n.px + '"/><line y1="' + (n.py + 0.012) + '" y2="' + (n.py + 0.06) + '" x1="' + n.px + '" x2="' + n.px + '"/></g>'
        + '<circle cx="' + n.px + '" cy="' + n.py + '" r="' + (YZ_OK_YARICAP_CM / yuz.R) + '" fill="rgba(17,24,39,.55)" stroke="#fff" stroke-width="0.003"/></svg>'
        + '<b class="' + (acik ? 'acik' : '') + '">' + n.puan + '</b>';
    let L = 150, x = cx - L / 2, y = cy - L - 46; if (y < 8) y = cy + 46; x = Math.max(8, Math.min(window.innerWidth - L - 8, x));
    lup.style.left = x + 'px'; lup.style.top = y + 'px';
}
function yzLupKapat() { let l = document.getElementById('yz-lup'); if (l) l.remove(); }
// ---- grup analizi + nişangah önerisi
function yzKonumlar(o, k, bas, son) {
    let d = o.durum, arr = o[yzPKey(d.id, k)] || [], r = [];
    arr.forEach(function (seri, i) { if (!seri || (bas != null && i < bas) || (son != null && i >= son)) return; seri.forEach(function (p) { if (p && p.x != null && Math.hypot(p.x, p.y) <= 1.1) r.push({ x: p.x, y: p.y, seri: i, n: p.n || null }); }); });
    return r;
}
// 🔢 Ok numarasına göre veri: [{n, v (puan değeri), p, x?, y?, seri}] — puanlar yzSkor, numara/konum p_ kaydından (aynı sıra)
function yzOkNoVeri(o, k) {
    let d = o.durum; if (!d) return []; let sk = yzSkor(o, k), pa = o[yzPKey(d.id, k)] || [], r = [];
    sk.forEach(function (seri, si) { if (!seri) return; let ks = pa[si] || []; seri.forEach(function (p, i) { let c = ks[i]; if (!c || !c.n) return; let x = c.x != null && Math.hypot(c.x, c.y) <= 1.1 ? c.x : null; r.push({ n: c.n, p: p, v: p === 'X' ? 10 : p === 'M' ? 0 : +p, x: x, y: x == null ? null : c.y, seri: si }); }); });
    return r;
}
function yzGrup(noktalar) {
    if (!noktalar || noktalar.length < 3) return null;
    let n = noktalar.length, mx = 0, my = 0; noktalar.forEach(function (p) { mx += p.x; my += p.y; }); mx /= n; my /= n;
    let yay = 0; noktalar.forEach(function (p) { yay += Math.hypot(p.x - mx, p.y - my); }); yay /= n;
    return { n: n, mx: mx, my: my, yay: yay };
}
// 🎚️ Klik Testi kaydı (v390, sp.ekipmanBilgisi.klik — dagsk-klik-testi.js): o mesafedeki son ölçüm; yoksa en yakın
// ölçülmüş mesafeden ölçeklenir (klikin hedefteki kayması mesafeyle doğru orantılı) ve "yaklaşık" işaretlenir.
function yzKlikBul(k, mesafe) {
    try {
        if (!k || typeof turnuvaDB === 'undefined') return null;
        let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)];
        let l = sp && sp.ekipmanBilgisi && Array.isArray(sp.ekipmanBilgisi.klik) ? sp.ekipmanBilgisi.klik.filter(function (x) { return x.yatay > 0 && x.dikey > 0; }) : [];
        if (!l.length) return null;
        let m = parseFloat(mesafe), tam = l.filter(function (x) { return x.mesafe === mesafe; }).sort(function (a, b) { return b.t - a.t; })[0];
        if (tam) return { yatay: tam.yatay, dikey: tam.dikey, yaklasik: false };
        if (isNaN(m)) return null;
        let en = l.slice().sort(function (a, b) { return Math.abs(parseFloat(a.mesafe) - m) - Math.abs(parseFloat(b.mesafe) - m) || b.t - a.t; })[0], m0 = parseFloat(en.mesafe);
        if (!(m0 > 0)) return null;
        return { yatay: en.yatay * m / m0, dikey: en.dikey * m / m0, yaklasik: true, kaynak: en.mesafe };
    } catch (e) { return null; }
}
// Nişangah oku takip eder: grup sağdaysa nişangah sağa, aşağıdaysa aşağı. klik (yzKlikBul) varsa kaç klik olduğu da yazılır.
function yzGrupOneri(gr, yuz, klik) {
    if (!gr) return null;
    let cx = gr.mx * yuz.R, cy = gr.my * yuz.R, kay = Math.hypot(cx, cy), cap = gr.yay * 2 * yuz.R;
    let sik = gr.yay < 0.22 ? 'sıkı' : gr.yay < 0.4 ? 'orta' : 'dağınık';
    let yon = [], ayar = [], kSay = function (cm, bir) { let n = klik ? Math.round(Math.abs(cm) / bir) : 0; return n >= 1 ? (klik.yaklasik ? '~' : '') + n + ' klik ' : ''; };
    if (Math.abs(cx) >= 2) { yon.push(Math.round(Math.abs(cx)) + ' cm ' + (cx > 0 ? 'sağda' : 'solda')); ayar.push(kSay(cx, klik && klik.yatay) + (cx > 0 ? 'sağa' : 'sola')); }
    if (Math.abs(cy) >= 2) { yon.push(Math.round(Math.abs(cy)) + ' cm ' + (cy > 0 ? 'aşağıda' : 'yukarıda')); ayar.push(kSay(cy, klik && klik.dikey) + (cy > 0 ? 'aşağı' : 'yukarı')); }
    let merkezde = kay < 2.5 || !ayar.length, kNot = !merkezde && klik && klik.yaklasik ? ' Klik sayısı ' + klik.kaynak + ' testinden tahmin.' : '';
    return {
        merkezde: merkezde, cap: Math.round(cap), sik: sik, n: gr.n,
        kisa: merkezde ? 'Grup merkezde ✓' : 'Grup ' + yon.join(', '),
        oneri: merkezde ? 'Nişangahı değiştirme' + (sik === 'dağınık' ? ' — önce grubu toplamaya çalış (tutarlı nişan/bırakış)' : '') + '.'
            : 'Nişangahı ' + ayar.join(' ve ') + ' al' + (sik === 'dağınık' ? ' (grup dağınık — önce tutarlılık, ayarı küçük adımlarla yap)' : '') + '.' + kNot,
        uyari: gr.n < 12 ? 'Az ok (' + gr.n + ') — ayar kararı için en az 12 ok önerilir.' : ''
    };
}
// Nişangah önerisi: yorulma (kalıcı düşüş) varsa SADECE yorulmadan önceki oklardan — yorgunlukla aşağı düşen
// oklar nişangah hatası sanılıp "nişangahı aşağı al" denmesin. Çizim yine tüm okları gösterir.
function yzOneriVeri(o, r, yg) {
    let yuz = yzYuz(o.durum), kl = yzKlikBul(r.k, o.durum && o.durum.ayar && o.durum.ayar.mesafe), nokta = yzKonumlar(o, r.k), gr = yzGrup(nokta), on = yzGrupOneri(gr, yuz, kl);
    if (yg && yg.durum === 'dayaniklilik' && yg.kirilma != null) {
        let erken = yzGrup(yzKonumlar(o, r.k, 0, yg.kirilma));
        if (erken && erken.n >= 6) { on = yzGrupOneri(erken, yuz, kl); on.not = 'Yorulma öncesi ' + erken.n + ' oka göre (sonraki oklar yorgunlukla kaydı — nişangah değil kuvvet sorunu).'; }
    }
    return { nokta: nokta, gr: gr, on: on };
}
function yzGrupSVG(noktalar, gr, yuz, boyut) {
    let dots = noktalar.map(function (p) { return '<circle cx="' + p.x + '" cy="' + p.y + '" r="0.035" fill="#111827" stroke="#fff" stroke-width="0.01" opacity=".85"/>'; }).join('');
    let merkez = gr ? '<g stroke="#10b981" stroke-width="0.022"><line x1="' + (gr.mx - 0.09) + '" x2="' + (gr.mx + 0.09) + '" y1="' + gr.my + '" y2="' + gr.my + '"/><line x1="' + gr.mx + '" x2="' + gr.mx + '" y1="' + (gr.my - 0.09) + '" y2="' + (gr.my + 0.09) + '"/></g><circle cx="' + gr.mx + '" cy="' + gr.my + '" r="' + gr.yay + '" fill="none" stroke="#10b981" stroke-width="0.012" stroke-dasharray="0.03 0.02"/>' : '';
    return '<svg viewBox="-1.1 -1.1 2.2 2.2" width="' + (boyut || 120) + '" height="' + (boyut || 120) + '" role="img" aria-label="Ok dağılımı ve grup merkezi">' + yzHedefYuzSVG(yuz) + dots + merkez + '</svg>';
}
// ---- 📉 yorulma analizi (tur içi dayanıklılık / konsantrasyon)
function yzOrt(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : 0; }
function yzYorgunluk(o, r) {
    let d = o.durum, f = yzFormat(d), t = r.seriT.map(function (v, i) { return { v: v, i: i }; }).filter(function (x) { return x.v != null; });
    if (t.length < 6) return { durum: 'az', baslik: 'Az veri', detay: 'Yorulma analizi için en az 6 seri gerekli.' };
    let deg = t.map(function (x) { return x.v; }), esik = f.ok * 0.4, en = null;
    for (let b = 3; b <= t.length - 2; b++) { let on = yzOrt(deg.slice(0, b)), son = yzOrt(deg.slice(b)); if (!en || on - son > en.fark) en = { b: b, on: on, son: son, fark: on - son }; }
    let ort = yzOrt(deg), sd = Math.sqrt(yzOrt(deg.map(function (v) { return (v - ort) * (v - ort); }))), mx = Math.max.apply(null, deg), mn = Math.min.apply(null, deg);
    if (en && en.fark >= esik) {
        let sonra = deg.slice(en.b).sort(function (a, b) { return a - b; }), kirpik = sonra.length > 2 ? yzOrt(sonra.slice(1)) : yzOrt(sonra);
        let duzenli = en.on - kirpik >= esik * 0.75, seriNo = t[en.b].i + 1;
        let erken = yzGrup(yzKonumlar(o, r.k, 0, t[en.b].i)), gec = yzGrup(yzKonumlar(o, r.k, t[en.b].i, null));
        let asagi = !!(erken && gec && gec.my - erken.my > 0.08), dagildi = !!(erken && gec && gec.yay - erken.yay > 0.08);
        let ozet = seriNo + '. seriden sonra ortalama −' + en.fark.toFixed(1) + ' (seri başı ' + en.on.toFixed(1) + ' → ' + en.son.toFixed(1) + ')';
        if (duzenli || asagi) return { durum: 'dayaniklilik', baslik: 'Kuvvet / dayanıklılık', ozet: ozet, kirilma: t[en.b].i,
            detay: 'Düşüş tur ilerledikçe kalıcı' + (asagi ? ' ve oklar aşağı kayıyor (yorulunca çekiş kısalır)' : '') + (dagildi ? ', grup da genişliyor' : '') + '. Yay kuvveti ve uzun tur (72 ok) dayanıklılığı çalışılmalı.' };
        return { durum: 'konsantrasyon', baslik: 'Konsantrasyon', ozet: ozet, detay: 'Düşüş bir-iki kötü seriden geliyor, sonra toparlanıyor. Seri arası rutin, nefes ve odak çalışılmalı.' };
    }
    if (sd >= f.ok * 0.9) return { durum: 'konsantrasyon', baslik: 'Dalgalı', ozet: 'En iyi ' + mx + ', en zayıf ' + mn + ' — seriler arası fark büyük', detay: 'Kalıcı bir düşüş yok ama seriler çok dalgalı. Her okta aynı rutin (nişan süresi, bırakış) çalışılmalı.' };
    return { durum: 'istikrarli', baslik: 'İstikrarlı ✓', ozet: 'Seriler ' + mn + '–' + mx + ' arasında', detay: 'Tur boyunca belirgin bir düşüş yok.' };
}
// ---- 📈 gelişim: kendi ortalamasına göre beklenen puan
function yzBeklenenOrt(o, k) {
    let d = o.durum; if (!d) return null;
    let anahtar = d.id + ':' + yzArsivOku().length;
    if (!_yz.ortCache || _yz.ortCache.a !== anahtar) _yz.ortCache = { a: anahtar, m: {} };
    if (Object.prototype.hasOwnProperty.call(_yz.ortCache.m, k)) return _yz.ortCache.m[k];
    let sonuc = null, top = 0, ok = 0;
    yzArsivOku().filter(function (r) { return r.id !== d.id && r.mesafe === d.ayar.mesafe; }).slice(-5).forEach(function (r) {
        let s = (r.sporcular || []).find(function (x) { return x.k === k; }); if (s && s.ok) { top += s.toplam; ok += s.ok; }
    });
    if (ok >= 18) sonuc = { ort: top / ok, kaynak: 'son turlar (' + d.ayar.mesafe + ')' };
    else {
        let gi = k.indexOf('|'), sp = turnuvaDB[k.slice(0, gi)] && turnuvaDB[k.slice(0, gi)][k.slice(gi + 1)];
        top = 0; ok = 0;
        ((sp && sp.seriler) || []).filter(function (s) { return (s.t || 0) < d.basla && Array.isArray(s.oklar) && s.oklar.length; }).slice(-30).forEach(function (s) { top += (s.puan || 0); ok += s.oklar.length; });
        if (ok >= 18) sonuc = { ort: top / ok, kaynak: 'karne' };
    }
    _yz.ortCache.m[k] = sonuc;
    return sonuc;
}
// ---- 📈 Gelişim (2026-10-14, kullanıcı: "sporcuların gelişim grafiğini daha anlamlı hale getir" → sporcu kartı + Gelişim
// görünümü). Önceki turlar arşivden (aynı mesafe; seri seri karşılaştırma için aynı format). Ok başı ortalama kullanılır ki
// 36/60/72 oklu turlar birbirine kıyaslanabilsin. Gelişim sütunu: +puan (kendi beklentisine göre) + ok başı fark + son
// turların küçük çizgisi (bugünkü nokta vurgulu).
function yzGecmisTurlar(k, d) {
    if (!d) return [];
    let anahtar = d.id + ':' + yzArsivOku().length;
    if (!_yz.gecmisCache || _yz.gecmisCache.a !== anahtar) _yz.gecmisCache = { a: anahtar, m: {} };
    if (_yz.gecmisCache.m[k]) return _yz.gecmisCache.m[k];
    let l = yzArsivOku().filter(function (r) { return r.id !== d.id && r.mesafe === d.ayar.mesafe; }).map(function (r) {
        let x = (r.sporcular || []).find(function (q) { return q.k === k; });
        return x && x.ok ? { id: r.id, t: r.t, tarih: r.tarih, format: r.format, toplam: x.toplam, ok: x.ok, okOrt: x.toplam / x.ok, seriT: x.seriT || null, sira: x.sira, kisi: (r.sporcular || []).length } : null;
    }).filter(Boolean).sort(function (a, b) { return a.t - b.t; }).slice(-6);
    _yz.gecmisCache.m[k] = l; return l;
}
function yzMiniCizgi(degerler, w, h, renk) {
    if (degerler.length < 2) return '';
    let mn = Math.min.apply(null, degerler), mx = Math.max.apply(null, degerler), ar = Math.max(0.4, mx - mn);
    let X = function (i) { return 2 + i / (degerler.length - 1) * (w - 4); }, Y = function (v) { return h - 2 - (v - mn) / ar * (h - 4); };
    let p = degerler.map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' '), n = degerler.length - 1;
    return '<svg class="yz-mini" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + p + '" fill="none" stroke="currentColor" stroke-opacity=".45" stroke-width="1.6" vector-effect="non-scaling-stroke"/><circle cx="' + X(n).toFixed(1) + '" cy="' + Y(degerler[n]).toFixed(1) + '" r="2.6" fill="' + renk + '"/></svg>';
}
function yzGelisimHucre(r, enIyi) {
    if (r.gelisim == null) return '<td class="gel bos" title="Geçmiş veri yok — ilk turundan sonra karşılaştırılır">yeni</td>';
    let d = yzOku().durum, gecmis = yzGecmisTurlar(r.k, d), bugun = r.ok ? r.toplam / r.ok : null;
    let seri = gecmis.map(function (g) { return g.okOrt; }); if (bugun != null) seri.push(bugun);
    let fark = bugun != null && r.ortOk ? bugun - r.ortOk : null, renk = r.gelisim >= 0 ? '#16a34a' : '#dc2626';
    let ipucu = 'Kendi beklentisi: ' + (r.ortOk ? (r.ortOk * r.ok).toFixed(0) + ' (ok başı ' + r.ortOk.toFixed(2) + ', ' + (r.ortKaynak || '') + ')' : '') + (gecmis.length ? ' · son turlar ok başı: ' + gecmis.map(function (g) { return g.okOrt.toFixed(1); }).join(' → ') + (bugun != null ? ' → bugün ' + bugun.toFixed(1) : '') : '');
    return '<td class="gel ' + (r.gelisim >= 0 ? 'ust' : 'alt') + '" title="' + esc(ipucu) + '"><span class="yz-gel-ic">' + yzMiniCizgi(seri, 46, 16, renk)
        + '<span class="yz-gel-say"><b>' + (enIyi ? '🔥 ' : '') + (r.gelisim >= 0 ? '+' : '') + r.gelisim + '</b>' + (fark != null ? '<small>' + (fark >= 0 ? '▲' : '▼') + Math.abs(fark).toFixed(1).replace('.', ',') + '/ok</small>' : '') + '</span></span></td>';
}
// ---- görünüm (bu cihaz): 📊 gerçek / 📈 gelişim · yay: tümü / Klasik / Makaralı / ayrı
function yzGorunum() {
    if (!_yz.gorunum) { try { _yz.gorunum = JSON.parse(localStorage.getItem('dag_yz_gorunum') || 'null'); } catch (e) {} }
    if (!_yz.gorunum) _yz.gorunum = { mod: 'gercek', yay: 'tumu' };
    if (!_yz.gorunum.grup) _yz.gorunum.grup = 'birlikte';
    return _yz.gorunum;
}
function yzGorunumAyarla(a, v) { let g = yzGorunum(); g[a] = v; try { localStorage.setItem('dag_yz_gorunum', JSON.stringify(g)); } catch (e) {} yzCiz(); if (_yz.tv) { try { yzTvCiz(); } catch (e) {} } }
function yzGrupSirala(liste) {
    liste = liste.map(function (r) { return Object.assign({}, r); });
    liste.sort(function (a, b) { return b.toplam - a.toplam || b.on - a.on || b.x - a.x || a.ad.localeCompare(b.ad, 'tr'); });
    liste.forEach(function (r, i) { let p = liste[i - 1]; r.sira = p && p.toplam === r.toplam && p.on === r.on && p.x === r.x ? p.sira : i + 1; });
    return liste;
}
// 👥 GRUP YARIŞMASI (2026-11-01, kullanıcı: "yarışmada grup yarışması da olsun, isteğe göre" → "ikisi de"):
// görünüm.grup = 'birlikte' | 'ayri' (Minikler/Küçükler/Yıldızlar/Büyükler her biri kendi sıralaması, podyumu, elemesi);
// görünüm.arasi = true → "🏆 Gruplar arası" tablosu (yaş grupları birbirine karşı: ok başı ortalama). Yay ayrımıyla birleşir.
// v527 (2026-12-07, kullanıcı: "ayırdığım grupların çıktısını ve o düzeni yaşa göre ya da ayarlamalarıma göre düzelt · gruplar saat
// dilimlerine göre ayarlanmış, bazı sporcular bilerek kendi yaş kategorisinde değil"): görünüm.grup = 'ayri' → 👥 KENDİ GRUPLARIN (kulüp
// grubu, antrenörün kurduğu düzen — yaş hesaplanmaz) · 'yas' → 🎂 yaşa göre (federasyon tarzı ≤10 · 11-12 · 13-14 · 15-17 · 18+).
// ✋ Elle taşıma her iki düzende ayrı: durum.grupElle[mod][k] = grup anahtarı (ortak durum → her cihaz, TV, PDF, tören aynı).
const YZ_YAS_GRUP = [{ k: 'y10', ad: '10 yaş ve altı', max: 10 }, { k: 'y12', ad: '11-12 yaş', max: 12 }, { k: 'y14', ad: '13-14 yaş', max: 14 }, { k: 'y17', ad: '15-17 yaş', max: 17 }, { k: 'y18', ad: '18 yaş ve üstü', max: 999 }];
const YZ_LIG_SIRA = ['minikler', 'kucukler', 'yildizlar', 'buyukler'].concat(YZ_YAS_GRUP.map(function (g) { return g.k; }), ['y_']);
function yzKulupGrup(k) { return String(k).slice(0, String(k).indexOf('|')); }
function yzYasGrup(k) { let y = yzSporcuYas(k); if (y == null) return 'y_'; for (let i = 0; i < YZ_YAS_GRUP.length; i++) if (y <= YZ_YAS_GRUP[i].max) return YZ_YAS_GRUP[i].k; return 'y18'; }
function yzGrupModu(mod) { return mod || (yzGorunum().grup === 'yas' ? 'yas' : 'ayri'); }
function yzGrupElle(mod) {
    let m = _yz.grupElleMemo, simdi = Date.now();
    if (!m || simdi - m.t > 250) { let d = yzOku().durum; m = _yz.grupElleMemo = { t: simdi, v: (d && d.grupElle) || {} }; }
    return m.v[mod] || {};
}
function yzLig(k, mod) { mod = yzGrupModu(mod); let e = yzGrupElle(mod)[k]; if (e) return e; return mod === 'yas' ? yzYasGrup(k) : yzKulupGrup(k); }
function yzLigAd(g) {
    let y = YZ_YAS_GRUP.find(function (x) { return x.k === g; }); if (y) return y.ad; if (g === 'y_') return 'Yaşı bilinmeyen';
    return (typeof LIG_ETIKET !== 'undefined' && LIG_ETIKET[g]) || (g ? g.charAt(0).toLocaleUpperCase('tr-TR') + g.slice(1) : '');
}
function yzGrupSecenekler(mod) { return mod === 'yas' ? YZ_YAS_GRUP.map(function (g) { return g.k; }) : ['minikler', 'kucukler', 'yildizlar', 'buyukler']; }
// ✋ Grupları düzenle: her sporcu için açılır liste; değişiklik hemen ortak duruma yazılır, ekran + TV yenilenir.
function yzGrupDuzenle() {
    let o = yzOku(), d = o.durum; if (!d) return;
    let mod = yzGrupModu(), sec = yzGrupSecenekler(mod), elle = (d.grupElle && d.grupElle[mod]) || {};
    let liste = d.katilimci.slice().sort(function (a, b) { return (YZ_LIG_SIRA.indexOf(yzLig(a, mod)) - YZ_LIG_SIRA.indexOf(yzLig(b, mod))) || yzKAd(a).localeCompare(yzKAd(b), 'tr'); });
    let satir = liste.map(function (k) {
        let su = yzLig(k, mod), dog = mod === 'yas' ? yzYasGrup(k) : yzKulupGrup(k), yas = yzSporcuYas(k);
        let secenek = sec.concat(sec.indexOf(su) === -1 ? [su] : []).map(function (g) { return '<option value="' + g + '"' + (g === su ? ' selected' : '') + '>' + esc(yzLigAd(g)) + (g === dog ? ' (kendi)' : '') + '</option>'; }).join('');
        return '<div class="yz-gd-sat' + (elle[k] ? ' elle' : '') + '"><span><b>' + esc(yzKAd(k)) + '</b><small>' + (yas != null ? yas + ' yaş · ' : '') + esc(yzLigAd(yzKulupGrup(k))) + (elle[k] ? ' · ✋ elle' : '') + '</small></span><select onchange="yzGrupElleSec(\'' + yzEnc(k) + '\', this.value)">' + secenek + '</select></div>';
    }).join('');
    onayIste('<div class="yz-gd"><div class="yz-gd-bas">✋ ' + (mod === 'yas' ? '🎂 Yaş gruplarını' : '👥 Kendi gruplarını') + ' düzenle</div><div class="yz-gd-not">Bir sporcuyu başka gruba al: sıralama, podyum, TV, PDF ve tören o gruba göre olur. "(kendi)" = ' + (mod === 'yas' ? 'yaşına göre olduğu grup' : 'kulüpteki grubu') + '.</div><div class="yz-gd-liste">' + satir + '</div>'
        + (Object.keys(elle).length ? '<button class="yz-btn" style="margin-top:10px" onclick="yzGrupElleSifirla()">↺ Elle değişiklikleri geri al (' + Object.keys(elle).length + ')</button>' : '') + '</div>', null, null, 'Kapat');
}
function yzGrupElleSec(kEnc, g) {
    let k = decodeURIComponent(kEnc), mod = yzGrupModu(), dog = mod === 'yas' ? yzYasGrup(k) : yzKulupGrup(k);
    yzGuncelle(function (x) { if (!x.durum) return; let e = x.durum.grupElle = x.durum.grupElle || {}; e[mod] = e[mod] || {}; if (g === dog) delete e[mod][k]; else e[mod][k] = g; });
    _yz.grupElleMemo = null; yzCiz(); if (_yz.tv) { try { yzTvCiz(); } catch (e) {} }
    showToast(yzKisaAd(yzKAd(k)) + ' → ' + yzLigAd(g), 'success'); yzGrupDuzenle();
}
function yzGrupElleSifirla() { let mod = yzGrupModu(); yzGuncelle(function (x) { if (x.durum && x.durum.grupElle) delete x.durum.grupElle[mod]; }); _yz.grupElleMemo = null; yzCiz(); if (_yz.tv) { try { yzTvCiz(); } catch (e) {} } yzGrupDuzenle(); }
function yzLigler(liste) { let v = {}; liste.forEach(function (r) { v[yzLig(r.k || r)] = 1; }); return Object.keys(v).sort(function (a, b) { return (YZ_LIG_SIRA.indexOf(a) + 1 || 9) - (YZ_LIG_SIRA.indexOf(b) + 1 || 9); }); }
function yzGruplar(o, sira) {
    let g = yzGorunum(), var_ = function (y) { return sira.some(function (r) { return r.yay === y; }); };
    let parca = [{ ad: null, ikon: '', f: function () { return true; } }];
    let bol = function (yeni) { let s = []; parca.forEach(function (a) { yeni.forEach(function (b) { s.push({ ad: a.ad ? a.ad + ' · ' + b.ad : b.ad, ikon: a.ikon || b.ikon, lig: b.lig || a.lig, f: function (r) { return a.f(r) && b.f(r); } }); }); }); parca = s; };
    if (g.grup !== 'birlikte' && yzLigler(sira).length > 1) bol(yzLigler(sira).map(function (l) { return { ad: yzLigAd(l), ikon: '', lig: l, f: function (r) { return yzLig(r.k) === l; } }; }));
    if (g.yay === 'Klasik' || g.yay === 'Makaralı') bol([{ ad: g.yay, ikon: g.yay === 'Makaralı' ? '⚙️' : '🏹', f: function (r) { return r.yay === g.yay; } }]);
    else if (g.yay === 'ayri' && var_('Klasik') && var_('Makaralı')) bol(['Klasik', 'Makaralı'].map(function (y) { return { ad: y, ikon: y === 'Makaralı' ? '⚙️' : '🏹', f: function (r) { return r.yay === y; } }; }));
    if (parca.length === 1 && !parca[0].ad) return [{ ad: null, liste: sira, f: parca[0].f }];
    return parca.map(function (a) { return { ad: a.ad, ikon: a.ikon, lig: a.lig, f: a.f, liste: yzGrupSirala(sira.filter(a.f)) }; }).filter(function (gr) { return gr.liste.length; });
}
// 🏆 Gruplar arası: her yaş grubunun ok başı ortalaması (grup büyüklüğü ve atılan seri farklı olabilir → adil ölçü ortalama)
function yzGrupArasi(sira) {
    return yzLigler(sira).map(function (l) {
        let r = sira.filter(function (x) { return yzLig(x.k) === l && x.ok > 0; }), top = r.reduce(function (a, x) { return a + x.toplam; }, 0), ok = r.reduce(function (a, x) { return a + x.ok; }, 0);
        return { lig: l, ad: yzLigAd(l), kisi: r.length, toplam: top, ok: ok, ort: ok ? top / ok : 0, on: r.reduce(function (a, x) { return a + x.on; }, 0), enIyi: r.slice().sort(function (a, b) { return b.toplam - a.toplam; })[0] || null };
    }).filter(function (x) { return x.kisi; }).sort(function (a, b) { return b.ort - a.ort || b.toplam - a.toplam; });
}
function yzGrupArasiHTML(sira, tv) {
    let l = yzGrupArasi(sira); if (l.length < 2) return '';
    let en = l[0].ort || 1;
    return '<div class="yz-ga' + (tv ? ' tv' : '') + '"><div class="yz-ga-bas">🏆 Gruplar arası <small>ok başı ortalama · grubun hepsi birlikte</small></div>' + l.map(function (x, i) {
        return '<div class="yz-ga-sat"><span class="yz-ga-m">' + (['🥇', '🥈', '🥉'][i] || (i + 1) + '.') + '</span><span class="yz-ga-ad"><b>' + esc(x.ad) + '</b><small>' + x.kisi + ' sporcu · ' + x.toplam + ' puan' + (x.enIyi ? ' · en iyi ' + esc(yzKisaAd(x.enIyi.ad)) + ' ' + x.enIyi.toplam : '') + '</small></span>'
            + '<span class="yz-ga-bar"><i style="width:' + Math.round(x.ort / en * 100) + '%"></i></span><span class="yz-ga-p">' + x.ort.toFixed(2).replace('.', ',') + '</span></div>';
    }).join('') + '</div>';
}
// Gelişim görünümü: ilk 3 GERÇEK puana göre sabit, kalanlar kendi ortalamasına göre gelişime göre.
function yzGelisimSirala(liste) {
    let ilk = liste.filter(function (r) { return r.toplam > 0; }).slice(0, 3), kalan = liste.filter(function (r) { return ilk.indexOf(r) === -1; });
    kalan.sort(function (a, b) { return (b.gelisim == null ? -1e9 : b.gelisim) - (a.gelisim == null ? -1e9 : a.gelisim) || b.toplam - a.toplam; });
    return ilk.concat(kalan);
}
function yzGorunumHTML(o, sira, sec) {
    let g = yzGorunum(), d = o.durum, f = yzFormat(d), aktif = d.asama === 'bitti' ? -1 : Math.min(d.seri, f.seri - 1);
    let gruplar = yzGruplar(o, sira);
    return (g.arasi ? yzGrupArasiHTML(sira, !!(sec && sec.tvGiris !== undefined)) : '') + gruplar.map(function (gr) {
        let liste = g.mod === 'gelisim' ? yzGelisimSirala(gr.liste) : yzKarisikSira(d, gr.liste), onceki = null;
        if (sec.hareket && g.mod !== 'gelisim' && aktif > 0) { let on = yzSiralama(o, aktif); if (gr.ad && gr.f) on = yzGrupSirala(on.filter(gr.f)); onceki = {}; on.forEach(function (r) { onceki[r.k] = r.sira; }); }
        let bas = gr.ad ? '<div class="yz-grup-bas">' + (gr.ikon != null ? gr.ikon : '🏹') + ' ' + esc(gr.ad) + ' <small>' + liste.length + ' sporcu</small></div>' : '';
        let tablo = yzTabloHTML(o, liste, Object.assign({}, sec, { onceki: onceki, hareket: sec.hareket && g.mod !== 'gelisim', gelisim: g.mod === 'gelisim' }));
        return bas + (sec.duzenle ? '<div class="yz-tablo-genis">' + tablo + '</div>' + yzTelKartlarHTML(o, liste, g.mod === 'gelisim') : tablo);
    }).join('');
}
// 📱 Telefonda canlı sıralama kartları (2026-11-06, kullanıcı "hepsini yap"). ≤700 px'te tablonun yerine geçer: sıra, ad, toplam, lidere fark, bu seri tek bakışta;
// dokununca seri seri açılır, seriye dokununca düzeltilir. Açık kartlar yeniden çizimde açık kalır (canlı veri her gelişte ekran yenilenir).
function yzTelToggle(el) { _yz.telAcik = _yz.telAcik || {}; let k = el.getAttribute('data-tel'); if (el.open) _yz.telAcik[k] = 1; else delete _yz.telAcik[k]; }
function yzTelKartlarHTML(o, liste, gelisim) {
    let d = o.durum, f = yzFormat(d), aktif = d.asama === 'bitti' ? -1 : Math.min(d.seri, f.seri - 1), acik = _yz.telAcik || {};
    let lider = liste.length ? Math.max.apply(null, liste.map(function (r) { return r.toplam; })) : 0;
    return '<div class="yz-tel-kartlar">' + liste.map(function (r) {
        let bu = aktif >= 0 ? r.seriT[aktif] : null, fark = lider - r.toplam, alt = ['Hedef ' + esc(r.hedef || '–')];
        if (r.toplam > 0) alt.push(fark > 0 ? 'lidere −' + fark : 'lider');
        alt.push('10+X ' + r.on); if (gelisim && r.gelisim != null) alt.push((r.gelisim >= 0 ? '+' : '') + r.gelisim.toFixed(1).replace('.', ',') + ' gelişim');
        let hucre = ''; for (let i = 0; i < f.seri; i++) { let v = r.seriT[i], tik = v != null || i <= aktif || d.asama === 'bitti' && false; hucre += '<button type="button" class="yz-tel-seri' + (i === aktif ? ' aktif' : '') + '"' + (tik ? ' onclick="yzGirisAc(\'' + yzEnc(r.k) + '\',' + i + ')"' : ' disabled') + '><small>' + (i + 1) + '</small><b>' + (v == null ? '·' : '<span class="yz-sv ' + yzSeriBant(v, f.ok) + '">' + v + '</span>') + '</b></button>'; }
        return '<details class="yz-tel-kart' + (r.sira <= 3 && r.toplam > 0 && !yzSiraGizli(d, r) ? ' p' + r.sira : '') + '" data-tel="' + esc(r.k) + '"' + (acik[r.k] ? ' open' : '') + ' ontoggle="yzTelToggle(this)"><summary><span class="yz-tel-sira">' + yzSiraNo(d, r) + '</span><span class="yz-tel-ad"><b>' + esc(yzKisaAd(r.ad)) + '</b><small>' + alt.join(' · ') + '</small></span><span class="yz-tel-top"><b>' + r.toplam + '</b><small>' + (aktif >= 0 ? (bu == null ? 'bu seri yok' : 'bu seri ' + bu) : r.ok + ' ok') + '</small></span></summary>'
            + '<div class="yz-tel-detay"><div class="yz-tel-seriler">' + hucre + '</div><button type="button" class="yz-btn" onclick="yzAnalizAc(\'' + encodeURIComponent(r.k) + '\')">📊 ' + esc(yzKisaAd(r.ad)) + ' analizi</button></div></details>';
    }).join('') + '</div>';
}
function yzGorunumKontrolHTML(o, tv) {
    let g = yzGorunum(), d = o.durum, yaylar = {};
    (d.katilimci || []).forEach(function (k) { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; yaylar[(sp && sp.yay) || 'Klasik'] = 1; });
    let ikiYay = yaylar.Klasik && yaylar['Makaralı'], ikiLig = yzLigler((d.katilimci || []).map(function (k) { return yzKulupGrup(k); })).length > 1 || yzLigler((d.katilimci || []).map(function (k) { return yzYasGrup(k); })).length > 1;
    let c = function (yazi, a, v, baslik) { return '<button class="' + (tv ? 'yz-tv-k' : 'yz-cip') + (g[a] === v ? (tv ? ' ana' : ' aktif') : '') + '" onclick="event.stopPropagation(); yzGorunumAyarla(\'' + a + '\',\'' + v + '\')"' + (baslik ? ' title="' + baslik + '"' : '') + '>' + yazi + '</button>'; };
    return (d && d.asama === 'tur' ? yzSiraModuHTML(d, tv) : '') + '<span class="' + (tv ? 'yz-tv-kontrol yz-tv-gorunum' : 'yz-gorunum') + '">' + c('📊 Gerçek', 'mod', 'gercek', 'Gerçek puan sıralaması') + c('📈 Gelişim', 'mod', 'gelisim', 'İlk 3 gerçek puana göre, kalanlar kendi ortalamasına göre gelişime göre')
        + (ikiYay ? c('Tümü', 'yay', 'tumu') + c('🏹 Klasik', 'yay', 'Klasik') + c('⚙️ Makaralı', 'yay', 'Makaralı') + c('Ayrı', 'yay', 'ayri', 'Klasik ve makaralı ayrı tablolarda, ayrı sıralama') : '')
        + (ikiLig ? c('👥 Birlikte', 'grup', 'birlikte', 'Bütün yaş grupları tek sıralamada') + c('👥 Kendi gruplarım', 'grup', 'ayri', 'Senin kurduğun gruplar (Minikler, Küçükler, Yıldızlar, Büyükler): ayrı sıralama, podyum, tören, PDF') + c('🎂 Yaşa göre', 'grup', 'yas', '10 yaş ve altı · 11-12 · 13-14 · 15-17 · 18+: ayrı sıralama, podyum, tören, PDF')
            + (g.grup !== 'birlikte' && !tv ? '<button class="yz-cip" onclick="event.stopPropagation(); yzGrupDuzenle()" title="Bir sporcuyu başka gruba al">✋ Düzenle</button>' : '')
            + '<button class="' + (tv ? 'yz-tv-k' : 'yz-cip') + (g.arasi ? (tv ? ' ana' : ' aktif') : '') + '" onclick="event.stopPropagation(); yzGorunumAyarla(\'arasi\',' + !g.arasi + ')" title="Yaş grupları birbirine karşı: ok başı ortalama">🏆 Gruplar arası</button>' : '') + '</span>';
}
function yzPodyumGrupHTML(gr) {
    let ilk3 = gr.liste.filter(function (r) { return r.toplam > 0; }).slice(0, 3); if (!ilk3.length) return '';
    return (gr.ad ? '<div class="yz-grup-bas" style="text-align:center">' + (gr.ikon != null ? gr.ikon : '🏹') + ' ' + esc(gr.ad) + '</div>' : '')
        + '<div class="yz-podyum">' + [1, 0, 2].map(function (i) { let r = ilk3[i]; if (!r) return '<div class="yz-pod bos"></div>'; return '<div class="yz-pod p' + r.sira + '">' + (typeof fotoYuzHTML === 'function' ? fotoYuzHTML(r.k, 'yz-pod-foto') : '') + '<div class="yz-pod-madalya">' + (r.sira === 1 ? '🥇' : r.sira === 2 ? '🥈' : '🥉') + '</div><div class="yz-pod-ad">' + esc(r.ad) + '</div><div class="yz-pod-puan">' + r.toplam + '</div><div class="yz-alt">' + r.on + ' × 10+X · ' + (r.ok ? (r.toplam / r.ok).toFixed(2) : '0') + ' ort.</div><div class="yz-pod-blok"></div></div>'; }).join('') + '</div>';
}
// ---- 🔬 sonuç ekranı: teknik analiz kartı (grup + nişangah + tur içi)
function yzTeknikKartHTML(o, sira) {
    let d = o.durum, yuz = yzYuz(d);
    let satir = sira.map(function (r) {
        let yg = yzYorgunluk(o, r), ov = yzOneriVeri(o, r, yg), nokta = ov.nokta, gr = ov.gr, on = ov.on;
        return '<div class="yz-tek-sat"><div class="yz-tek-ad"><b>' + esc(yzKisaAd(r.ad)) + '</b><small>' + r.sira + '. · ' + r.toplam + '</small></div>'
            + '<div class="yz-tek-hedef">' + (gr ? yzGrupSVG(nokta, gr, yuz, 92) : '<span class="yz-alt">Konum yok<br>(tuşla girildi)</span>') + '</div>'
            + '<div class="yz-tek-metin">' + (on ? '<div><b>' + esc(on.kisa) + '</b> · çap ~' + on.cap + ' cm (' + on.sik + ')</div><div class="yz-tek-oneri">🎯 ' + esc(on.oneri) + '</div>' + (on.not ? '<div class="yz-alt">ℹ️ ' + esc(on.not) + '</div>' : '') + (on.uyari ? '<div class="yz-alt">' + esc(on.uyari) + '</div>' : '') : '')
            + '<div class="yz-yorgun ' + yg.durum + '"><b>📉 ' + esc(yg.baslik) + '</b>' + (yg.ozet ? ' · ' + esc(yg.ozet) : '') + '<div class="yz-alt">' + esc(yg.detay) + '</div></div></div></div>';
    }).join('');
    return '<div class="yz-kart"><div class="yz-etiket">🔬 Teknik analiz <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· grup merkezi (yeşil artı) ve nişangah önerisi hedefe dokunarak girilen oklardan · tur içi düşüş analizi</span></div><div class="yz-tek">' + satir + '</div></div>';
}
function yzEk2CssYukle() {
    if (document.getElementById('yz-ek2-css')) return;
    let st = document.createElement('style'); st.id = 'yz-ek2-css';
    st.textContent = [
        '.yz-toplu-ac{width:100%;min-height:46px;border:2px solid var(--accent-orange);background:transparent;color:var(--text-main);border-radius:12px;font:inherit;font-weight:800;font-size:15px;cursor:pointer}',
        '.yz-giris-mod{display:flex;gap:6px}.yz-giris-mod button{flex:1;border:1px solid var(--border-color);background:transparent;color:var(--text-muted);border-radius:10px;min-height:38px;font:inherit;font-weight:800;font-size:13px;cursor:pointer}.yz-giris-mod button.aktif{background:var(--accent-orange);border-color:var(--accent-orange);color:#1a0d05}',
        '.yz-hedef-giris{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}.yz-hedef-svg{width:min(100%,44vh,420px);height:auto;touch-action:manipulation;cursor:crosshair;border-radius:50%}.yz-hedef-svg.dolu{opacity:.6;cursor:default}',
        '.yz-hedef-yan{display:flex;flex-direction:column;gap:8px;align-items:center;max-width:150px;text-align:center}.yz-hedef-yan .yz-tus{width:90px}',
        '.yz-hedef-kap{display:flex;justify-content:center}.yz-hedef-svg,.yz-hedef-kap,.yz-hedef-svg *{touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;outline:none}.yz-hedef-svg *::selection{background:transparent}.yz-hedef-svg.uclu{width:auto;height:min(62vh,640px);max-width:100%;border-radius:10px;box-shadow:0 4px 18px rgba(0,0,0,.25)}',
        '.yz-mak-not{font-size:12px;font-weight:800;background:rgba(253,142,1,.14);border:1px solid rgba(253,142,1,.45);border-radius:10px;padding:6px 8px}',
        '#yz-lup{position:fixed;z-index:40000;width:150px;height:150px;border-radius:50%;overflow:hidden;border:4px solid #fff;box-shadow:0 10px 30px rgba(0,0,0,.45);pointer-events:none;background:#f4efe6}#yz-lup svg{width:100%;height:100%;display:block}',
        '#yz-lup b{position:absolute;right:8px;bottom:8px;min-width:34px;height:34px;border-radius:50%;display:grid;place-items:center;font:900 16px/1 system-ui,sans-serif;background:#111827;color:#fff;border:2px solid #fff}#yz-lup b.acik{background:#fde047;color:#111827}',
        '.yz-tablo .gel{font-weight:900}.yz-tablo .gel.ust{color:#22c55e}.yz-tablo .gel.alt{color:#ef4444}.yz-tablo .gel.bos{color:var(--text-muted);font-weight:600;font-size:.85em}',
        '.yz-tablo tr.yz-ayrac td{text-align:left;font-size:10.5px;font-weight:900;letter-spacing:.08em;color:#22c55e;padding:8px 8px 4px;border-bottom:1px dashed var(--border-color)}',
        '.yz-tv .yz-tablo tr.yz-ayrac td{height:auto;font-size:calc(var(--yz-satir) * .24);padding:.6vh 1vw;color:#4ade80;background:#0b1829}.yz-tv .yz-tablo .gel{font-size:1.1em}.yz-tv .yz-tablo th.gel{color:#4ade80}',
        '.yz-grup-bas{font-size:12px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted);padding:10px 4px 4px}.yz-grup-bas small{font-weight:600;letter-spacing:0;text-transform:none}',
        '.yz-tv .yz-grup-bas{font-size:1.2vw;color:#fbbf24;padding:.8vh 1vw .4vh}',
        '.yz-gd{text-align:left;width:100%;min-width:0;box-sizing:border-box}.yz-gd-bas{font-size:18px;font-weight:900;margin-bottom:4px}.yz-gd-not{font-size:12.5px;opacity:.75;margin-bottom:10px}.yz-gd-liste{max-height:58vh;overflow:auto;display:flex;flex-direction:column;gap:6px}.yz-gd-sat{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px 10px;padding:8px 10px;border-radius:10px;background:rgba(148,163,184,.12)}.yz-gd-sat.elle{background:rgba(251,146,60,.18);outline:1px solid rgba(251,146,60,.5)}.yz-gd-sat span{display:flex;flex-direction:column;min-width:0}.yz-gd-sat small{font-size:11.5px;opacity:.7}.yz-gd-sat span{flex:1 1 140px}.yz-gd-sat select{font:inherit;font-size:14px;padding:6px 8px;border-radius:8px;flex:1 1 150px;max-width:100%;background:#fff;color:#111}',
        '.yz-ga{display:grid;gap:6px;margin:4px 0 12px;padding:12px;border-radius:16px;border:1px solid color-mix(in srgb,var(--gold,#e8b54a) 55%,transparent);background:color-mix(in srgb,var(--gold,#e8b54a) 7%,transparent)}',
        '.yz-ga-bas{font-weight:900;font-size:14px}.yz-ga-bas small{font-weight:600;color:var(--text-muted);margin-left:6px;font-size:11px}',
        '.yz-ga-sat{display:grid;grid-template-columns:30px minmax(0,1.3fr) minmax(60px,1fr) auto;align-items:center;gap:10px}',
        '.yz-ga-m{font-size:18px;text-align:center}.yz-ga-ad{display:grid;min-width:0}.yz-ga-ad b{font-size:14px}.yz-ga-ad small{color:var(--text-muted);font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.yz-ga-bar{height:10px;border-radius:999px;background:rgba(255,255,255,.07);overflow:hidden}.yz-ga-bar i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#d97706,#fbbf24)}',
        '.yz-ga-p{font-weight:900;font-size:18px;font-variant-numeric:tabular-nums}',
        '.yz-tv .yz-ga{gap:.6vh;padding:1vh 1.2vw;margin:.4vh 0 1vh}.yz-tv .yz-ga-bas{font-size:1.4vw}.yz-tv .yz-ga-bas small{font-size:.9vw}.yz-tv .yz-ga-ad b{font-size:1.3vw}.yz-tv .yz-ga-ad small{font-size:.85vw}.yz-tv .yz-ga-p{font-size:1.6vw}.yz-tv .yz-ga-m{font-size:1.5vw}.yz-tv .yz-ga-sat{grid-template-columns:3vw minmax(0,1.3fr) minmax(6vw,1fr) auto;gap:1vw}',
        '@media (max-width:520px){.yz-ga-sat{grid-template-columns:26px minmax(0,1fr) auto}.yz-ga-bar{display:none}}',
        '.yz-gorunum{display:inline-flex;gap:4px;flex-wrap:wrap;margin-left:auto;text-transform:none;letter-spacing:0}.yz-gorunum .yz-cip{min-height:32px;padding:0 10px;font-size:12px}',
        '.yz-tv-gorunum{margin-top:.2vh}.yz-tv-gorunum .yz-tv-k{font-size:max(11px,.75vw);padding:.5vh .7vw}',
        '.yz-tek{display:flex;flex-direction:column;gap:8px}.yz-tek-sat{display:grid;grid-template-columns:130px 100px 1fr;gap:12px;align-items:center;padding:8px;border:1px solid var(--border-color);border-radius:12px;background:var(--bg-main)}',
        '.yz-tek-ad{display:flex;flex-direction:column}.yz-tek-ad small{color:var(--text-muted)}.yz-tek-hedef{display:flex;justify-content:center;font-size:11px;text-align:center}.yz-tek-metin{display:flex;flex-direction:column;gap:4px;font-size:13px}.yz-tek-oneri{font-weight:800;color:#0891b2}',
        '.yz-yorgun{padding:6px 10px;border-radius:10px;font-size:12.5px}.yz-yorgun.dayaniklilik{background:color-mix(in srgb,#ef4444 12%,transparent)}.yz-yorgun.konsantrasyon{background:color-mix(in srgb,#f59e0b 14%,transparent)}.yz-yorgun.istikrarli{background:color-mix(in srgb,#22c55e 12%,transparent)}.yz-yorgun.az{background:var(--bg-panel)}',
        '.yz-hp-sat{flex-direction:column;align-items:stretch!important;gap:6px}.yz-hp-ust{display:flex;justify-content:space-between;align-items:center;gap:10px}.yz-hp-ad{display:flex;flex-direction:column;font-weight:800;font-size:13px}.yz-hp-ad small{font-weight:600;color:var(--text-muted);font-size:11px}',
        '.yz-hp-giris{display:flex;flex-direction:column;align-items:flex-end;gap:3px}.yz-hp-z{font-size:11px;font-weight:800;min-height:14px}.yz-hp-z.kolay{color:#22c55e}.yz-hp-z.orta{color:#eab308}.yz-hp-z.zor{color:#f97316}.yz-hp-z.cokzor{color:#ef4444}',
        '.yz-hp-cipler{display:flex;gap:6px;flex-wrap:wrap}.yz-hp-cip{border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);border-radius:999px;padding:5px 10px;font:inherit;font-size:12px;cursor:pointer}.yz-hp-cip b{font-variant-numeric:tabular-nums}',
        '.yz-tablo .tmp.orta{color:#f59e0b}.yz-tablo .tmp-i{margin-right:3px}',
        '.yz-tv-duyuru{position:absolute;left:50%;bottom:2.4vh;transform:translateX(-50%);display:flex;flex-direction:column;gap:.8vh;z-index:3;transition:opacity .6s}.yz-tv-duyuru.gizle{opacity:0;pointer-events:none}',
        '.yz-tv-dy{display:flex;align-items:center;gap:1vw;padding:1.2vh 2vw;border-radius:1vw;background:#0d1a2e;border:2px solid #1d3354;font-size:1.9vw;font-weight:900;box-shadow:0 10px 40px rgba(0,0,0,.6);animation:yzDuyuru .5s ease-out}.yz-tv-dy span{font-size:2.3vw}',
        '.yz-tv-dy.ulasti{background:linear-gradient(90deg,#854d0e,#ca8a04);border-color:#fde047;color:#fff}.yz-tv-dy.yakin{border-color:#f97316}.yz-tv-dy.rahat{border-color:#22c55e}.yz-tv-dy.zorlasiyor,.yz-tv-dy.cokzor{border-color:#ef4444}',
        '@keyframes yzDuyuru{from{transform:translateY(20px);opacity:0}to{transform:none;opacity:1}}',
        '.yz-rapor-grup{display:flex;gap:14px;align-items:center;flex-wrap:wrap;font-size:13px}',
        '@media (max-width:640px){.yz-tek-sat{grid-template-columns:1fr 100px}.yz-tek-metin{grid-column:1/-1}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ---------------------------------------------------------------- 📺 TV'den yönetim (2026-09-30, kullanıcı: "TV ekranında skor
// giremiyorum, saniyeyi buradan da yönetebileyim"). TV artık yazabilir: her yazma yzGuncelle ile TAZE okuyup yazıyor ve
// skorlar sporcu/maç başına ayrı anahtarda — tabletle aynı anda kullanılsa da birbirini ezmez.
// 📺 Şimdi atıyor: her hedefte bu seride sırası gelen (henüz girilmemiş ilk) sporcu, fotoğrafı; giriş penceresi açıksa girilen oklar
function yzTvSimdiHTML(o, seri) {
    let d = o.durum, h = d.hedefler || {}, gr = {};
    yzHedefSirasi(o).forEach(function (k) { let no = String(h[k] || '?').replace(/[A-D]$/, ''); (gr[no] = gr[no] || []).push(k); });
    let nolar = Object.keys(gr).sort(function (a, b) { return (+a) - (+b); }); if (!nolar.length || nolar.length > 8) return '';
    yzFotoCss();
    let g = _yz.giris, n = yzFormat(d).ok || 6;
    return '<div class="yz-tv-simdi">' + nolar.map(function (no) {
        let liste = gr[no], sir = liste.find(function (k) { return !yzSkor(o, k)[seri]; });
        if (!sir) return '<div class="yz-sm tamam"><span class="no">HEDEF ' + esc(no) + '</span><span class="yz-yuz">✓</span><div><b>Seri tamam</b><small>' + liste.length + ' sporcu</small></div></div>';
        let acik = !!(g && !g.tip && g.k === sir && g.seri === seri), oklar = acik ? (g.oklar || []) : [], ok = '';
        for (let i = 0; i < n; i++) { let v = oklar[i]; ok += '<i class="' + (v ? yzOkRenk(v) : '') + '">' + (v ? esc(v) : '') + '</i>'; }
        return '<div class="yz-sm' + (acik ? ' aktif' : '') + '"><span class="no">HEDEF ' + esc(no) + '</span>' + yzFotoYuz(sir) + '<div><b>' + esc(yzKisaAd(yzKAd(sir))) + '</b><small>' + esc(h[sir] || '') + ' · ' + (seri + 1) + '. seri</small><div class="ok">' + ok + '</div></div></div>';
    }).join('') + '</div>';
}
// giriş penceresinde ok girildikçe TV'deki şerit de tazelenir (aynı cihazda TV + giriş)
function yzTvSimdiTazele() {
    let e = document.querySelector('#yz-tv .yz-tv-simdi'); if (!e) return;
    let o = yzOku(), d = o.durum; if (!d || d.asama !== 'tur') return;
    let yeni = yzTvSimdiHTML(o, Math.min(d.seri, yzFormat(d).seri - 1)); if (yeni) e.outerHTML = yeni;
}
// 📣 fotoğraflı sıralama duyurusu: bu yenilemede yeni serisi gelen ve sırası yükselen (en çok yükselen)
function yzTvYukselisHTML(o, sira, yeni) {
    let d = o.durum, f = yzFormat(d), aktif = Math.min(d.seri, f.seri - 1); if (aktif < 1 && !sira.some(function (r) { return r.seriT[aktif] != null; })) return '';
    let once = {}; yzSiralama(o, aktif).forEach(function (r) { once[r.k] = r.sira; });
    let en = null;
    sira.forEach(function (r) { let p = once[r.k]; if (yeni[r.k] && p && p > r.sira && !yzSiraGizli(d, r) && (!en || p - r.sira > en.fark)) en = { r: r, fark: p - r.sira }; });
    if (!en) return '';
    let v = en.r.seriT[aktif];
    return '<div class="yz-tv-dy yuksel">' + yzFotoYuz(en.r.k) + '<div><b>' + esc(yzKisaAd(en.r.ad)) + ' ' + en.r.sira + '. sıraya yükseldi</b><br><small>' + (v != null ? (aktif + 1) + '. seride ' + v + ' · ' : '') + 'toplam ' + en.r.toplam + '</small></div><span class="ok">▲' + en.fark + '</span></div>';
}
function yzTvDuyuruHTML(o, sira, yeni) {
    let yuks = ''; try { yuks = yzTvYukselisHTML(o, sira, yeni); } catch (e) {}
    let msj = sira.filter(function (r) { return yeni[r.k] && r.hedefPuan; }).map(function (r) { return yzHedefDurum(o, r); })
        // TV herkesin önünde: sadece olumlu/nötr mesajlar (moral) — "zor/yetişmez" sadece koçun cihazında (toast) görünür
        .filter(function (h) { return h && ['ulasti', 'yakin', 'rahat', 'yolunda'].indexOf(h.d) !== -1; });
    if (!msj.length && !yuks) return '';
    msj.sort(function (a, b) { return (b.d === 'ulasti') - (a.d === 'ulasti'); });
    return '<div class="yz-tv-duyuru">' + yuks + msj.slice(0, yuks ? 2 : 3).map(function (h) { return '<div class="yz-tv-dy ' + h.d + '"><span>' + h.i + '</span>' + esc(h.metin) + '</div>'; }).join('') + '</div>';
}
// 📺 TV görünümü (2026-11-08, v388): 'sahne' (varsayılan, dagsk-tv-sahne.js) ya da 'tablo' (eski). Cihaz başına; Tema penceresinden ve TV'deki düğmeden değişir.
const YZ_SAHNE_DOSYA = 'dagsk-tv-sahne.js?v=8';
// v418 (2026-11-15, kullanıcı taslaktan "2"yi seçti): 'hatlar' (🎯 Hedef hatları, dagsk-tv-hatlar.js) yeni varsayılan. Herkes bir kez
// hatlar'a geçer (dag_yz_tv_v418); bilerek Tablo seçmiş olan Tablo'da kalır. Sahne ve Tablo seçilebilir kalır.
const YZ_HATLAR_DOSYA = 'dagsk-tv-hatlar.js?v=6';
const YZ_PERDE_DOSYA = 'dagsk-tv-perde.js?v=3'; // v470 🎬 İki perde (kullanıcı TV taslaklarından B'yi seçti) — yeni varsayılan
const YZ_YAYIN_DOSYA = 'dagsk-tv-yayin.js?v=2'; // v641 📡 Yayın (kullanıcı onaylı 4. taslak): TV + masa + eleme; seçim d.ayar.yayin ile bütün cihazlarda
let _yzYayinSoz = null;
function yzYayinYukle() {
    if (_yzYayinSoz || typeof dagskEkYukle !== 'function') return; let ciz = function () { _yz.tvHam = null; yzCiz(); if (_yz.tv) yzTvCiz(); };
    _yzYayinSoz = dagskEkYukle(YZ_YAYIN_DOSYA); _yzYayinSoz.then(ciz).catch(function () { _yzYayinSoz = null; try { localStorage.setItem('dag_yz_tv_gorunum', 'perde'); } catch (e) {} showToast('Yayın görünümü yüklenemedi, internet bağlantısını kontrol et', 'error'); });
}
function yzYayinIsaretle() { let g; try { g = localStorage.getItem('dag_yz_tv_gorunum'); } catch (e) {} if (g !== 'yayin') return; yzGuncelle(function (o) { if (o.durum && o.durum.ayar) o.durum.ayar.yayin = true; }); yzCiz(); }
['yzBaslat', 'yzDogrudanBaslat'].forEach(function (n) { let asil = window[n]; window[n] = function () { let once = (yzOku().durum || {}).id, r = asil.apply(this, arguments); if ((yzOku().durum || {}).id !== once) yzYayinIsaretle(); return r; }; });
(function () { let asil = yzElemeHTML; yzElemeHTML = function (o) { let h = asil.apply(this, arguments); if (yzTvGorunum() !== 'yayin') return h; if (typeof yyElemeHTML !== 'function') { yzYayinYukle(); return h; } return yyElemeHTML(o, h); }; })();
const YZ_TV_GORUNUMLER = { yayin: '📡 Yayın', perde: '🎬 İki perde', hatlar: '🎯 Hedef hatları', sahne: '🎭 Sahne', kartlar: '✨ Işıklı Kartlar', tablo: '📋 Tablo' };
const YZ_KARTLAR_DOSYA = 'dagsk-tv-kartlar.js?v=7'; // v439 ✨ Işıklı Kartlar (kullanıcı 3 taslaktan 1'i seçti)
function yzTvGorunum() {
    try {
        if (!localStorage.getItem('dag_yz_tv_v418')) { localStorage.setItem('dag_yz_tv_v418', '1'); if (localStorage.getItem('dag_yz_tv_gorunum') !== 'tablo') localStorage.setItem('dag_yz_tv_gorunum', 'hatlar'); }
        if (!localStorage.getItem('dag_yz_tv_v470')) { localStorage.setItem('dag_yz_tv_v470', '1'); if (localStorage.getItem('dag_yz_tv_gorunum') !== 'tablo') localStorage.setItem('dag_yz_tv_gorunum', 'perde'); }
        let g = localStorage.getItem('dag_yz_tv_gorunum'); g = YZ_TV_GORUNUMLER[g] ? g : 'perde';
        let d = yzOku().durum; if (d && d.ayar && d.asama !== 'kurulum' && d.ayar.yayin != null) return d.ayar.yayin ? 'yayin' : g === 'yayin' ? 'perde' : g;
        return g;
    } catch (e) { return 'perde'; }
}
function yzTvGorunumSec(g, sessiz) {
    if (!YZ_TV_GORUNUMLER[g]) g = 'perde';
    try { localStorage.setItem('dag_yz_tv_v418', '1'); localStorage.setItem('dag_yz_tv_v470', '1'); localStorage.setItem('dag_yz_tv_gorunum', g); } catch (e) {}
    if (yzOku().durum) yzGuncelle(function (o) { if (o.durum && o.durum.ayar) o.durum.ayar.yayin = g === 'yayin'; });
    if (g === 'yayin') { try { localStorage.removeItem('dag_yz_masa_genis'); } catch (e) {} } // 'Ayrıntılı ekran' seçiliyse masa da yayına dönsün
    if (sessiz) return;
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    _yz.tvDaha = false; let el = document.getElementById('yz-tv'); if (el) { el.classList.remove('yzs-acik', 'yzh-acik', 'yzk-acik', 'yzp-acik', 'yzb'); el.innerHTML = ''; _yz.tvHam = null; yzTvCiz(); }
    if (g === 'yayin' && window.yyEski && !el) yyEski(false); yzCiz();
    showToast('Görünüm: ' + YZ_TV_GORUNUMLER[g], 'success');
}
function yzTvYanHTML(o, seri, bek, f) {
    let son = seri >= f.seri - 1, b = function (yazi, fn, cls, t) { return '<button class="yz-tv-k' + (cls ? ' ' + cls : '') + '" onclick="' + fn + '"' + (t ? ' title="' + t + '"' : '') + '>' + yazi + '</button>'; };
    let karma = typeof kmKarmaMi === 'function' && kmKarmaMi();
    return '<aside class="yzb-yan"><div class="yzb-kart yzb-sure"><div class="yz-tv-saat">' + yzSayacHTML(o, 'yz-tv-sayac') + '</div>'
        + (o.sayac ? b('⏹ Sıfırla', 'yzSayacDurdur()') : b('▶ Başlat', 'yzSayacBaslat()', 'yesil', 'Süreyi başlat (10 sn hatta geçiş + atış)')) + '</div>'
        + '<div class="yzb-kart yzb-seri"><div><small>SERİ</small><b>' + (seri + 1) + '<span> / ' + f.seri + '</span></b></div><em>' + (bek ? bek + ' skor<br>bekleniyor' : '✓ seri<br>tamam') + '</em></div>'
        + yzTvOneHTML(o, seri)
        + (bek ? b('✎ Skor gir', 'yzTvSiradaki()', 'ana yzb-skor', 'Sıradaki sporcunun skorunu gir — satıra dokunarak da girebilirsin') + b('⚡ Toplu gir ' + yzTopluRozet(), 'yzTopluAc()', '', 'Bekleyen herkesin okları tek ekranda') : '')
        + b(son ? '🏁 Turu bitir' : (seri + 2) + '. seriye geç ▶', son ? 'yzBitirSec()' : 'yzSonrakiSeri()', bek ? '' : 'ana yzb-skor', bek ? bek + ' sporcu girmedi — yine de geçebilirsin, sonradan tablodan girilir' : '')
        + '<div class="yzb-alt">' + b(yzMolaBtnYazi(o), 'yzMolaMenu()', 'yz-mola-btn', 'Mola sayacı') + (karma ? b('🎮 Oyun', 'kmKarmaOyunaGec()', 'oyun', 'Oyun hattına geç') : b('🎯 Hedef', 'yzHedeflerAc()', '', 'Kişisel hedef puanları')) + b('⋯ Daha', 'yzTvDaha(true)', 'yzb-daha-btn', 'Süre, sıralama, gruplar, ekran, sporcular, tur') + '</div></aside>';
}
function yzTvOneHTML(o, seri) {
    let l = yzSiralama(o), enSeri = null, enOn = null;
    l.forEach(function (r) { let v = r.seriT[seri]; if (v != null && (!enSeri || v > enSeri.v)) enSeri = { ad: r.ad, v: v }; if (r.on > 0 && (!enOn || r.on > enOn.v)) enOn = { ad: r.ad, v: r.on }; });
    if (!enSeri && !enOn) return '';
    let sat = function (et, x) { return x ? '<div><small>' + et + '</small><span><b>' + esc(yzKisaAd(x.ad)) + '</b><em>' + x.v + '</em></span></div>' : ''; };
    return '<div class="yzb-kart yzb-one">' + sat('BU SERİNİN EN İYİSİ', enSeri) + sat('EN ÇOK 10+X', enOn) + '</div>';
}
function yzTvDaha(ac) { _yz.tvDaha = !!ac; if (_yz.tv) yzTvCiz(); }
function yzTvDahaYenile() {
    let el = document.getElementById('yz-tv'); if (!el) return;
    [].slice.call(el.children).forEach(function (x) { if (x.classList.contains('yzb-daha') || x.classList.contains('yzb-daha-arka')) x.remove(); });
    let o = yzOku(); if (_yz.tvDaha && o.durum && o.durum.asama === 'tur') { yzTvBCss(); el.insertAdjacentHTML('beforeend', yzTvDahaHTML(o)); }
}
(function () { const asil = yzTvCiz; yzTvCiz = function () { const r = asil.apply(this, arguments); try { yzTvDahaYenile(); } catch (e) { } if (window.yzUyariTv) yzUyariTv(); return r; }; })();
// 🔴 v634 düşüş uyarısı (dagsk-yarisma-uyari.js): serileri kendi ortalamasının altına düşen sporcu TV'de kırmızı, eğitmen ekranında listede
(function () { const asil = yzCiz; yzCiz = function () { const r = asil.apply(this, arguments); if (window.yzUyariMasa) yzUyariMasa(); return r; }; if (typeof dagskEkYukle === 'function') dagskEkYukle('dagsk-yarisma-uyari.js?v=3').catch(function () {}); })();
function yzTvDahaHTML(o) {
    let d = o.durum, f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), karma = typeof kmKarmaMi === 'function' && kmKarmaMi();
    // panelden bir iş seçilince panel kapanır (açılan pencere önde kalsın); sıralama/grup düğmeleri paneli açık tutar
    let b = function (yazi, fn, cls, t) { return '<button class="yz-tv-k' + (cls ? ' ' + cls : '') + '" onclick="_yz.tvDaha = false; yzTvCiz(); ' + fn + '"' + (t ? ' title="' + t + '"' : '') + '>' + yazi + '</button>'; };
    let bol = function (ad, ic) { return '<section><small>' + ad + '</small><div class="yzb-dug">' + ic + '</div></section>'; };
    let gor = yzTvGorunum();
    return '<div class="yzb-daha-arka" onclick="yzTvDaha(false)"></div><div class="yzb-daha" role="dialog" aria-label="Daha fazla"><div class="yzb-daha-bas"><b>Daha</b><button class="yz-tv-k" onclick="yzTvDaha(false)" aria-label="Kapat">✕</button></div>'
        + bol('TUR', b('👥 Sporcular (' + d.katilimci.length + ')', "yzSporcuSecici('tur')") + (seri > 0 ? b('◀ Önceki seri', 'yzOncekiSeri()', '', 'Skorlar silinmez') : '') + b('➕ Seri ekle', 'yzSeriUzat(1)', '', 'Şu an ' + f.seri + ' seri') + b('🏁 Turu bitir', 'yzBitirSec()') + b('⚙️ Tur menüsü', 'yzMenu()', '', 'PDF, yazdır, analiz, ses, iptal…'))
        + bol('ARA', b('🎯 Kişisel hedefler', 'yzHedeflerAc()') + b('🎥 Video / ayna', 'yzVideoAc()') + (karma ? '' : ''))
        + bol('SÜRE', b('⏱ ' + yzSure(d) + ' sn', 'yzSureMenu()', '', 'Süreyi değiştir') + b('⛶ Büyük sayaç', 'yzDevSayacDegis()', yzDevAyar() ? 'ana' : '', 'Süre başlayınca üstte dev şerit'))
        + bol('SIRALAMA VE GRUPLAR', yzGorunumKontrolHTML(o, true))
        + bol('EKRAN', Object.keys(YZ_TV_GORUNUMLER).map(function (g) { return b(YZ_TV_GORUNUMLER[g], "yzTvGorunumSec('" + g + "')", g === gor ? 'ana' : ''); }).join('') + (gor === 'tablo' ? b(yzTvTema() === 'kagit' ? '🌙 Koyu' : '☀️ Açık', 'yzTvTemaDegis()', '', 'Açık (Hedef Kâğıdı) / koyu') : '') + (window.yzUyariAyar ? b('🔴 Düşüş uyarısı: ' + yzUyariAyarYazi(), 'yzUyariAyar()', '', 'Serileri düşen sporcunun adı kırmızı: Performans Takımı / Herkes / Kapalı') : '') + b('✕ TV\'yi kapat', 'yzTvKapat()'))
        + '</div>';
}
function yzTvBCss() {
    if (document.getElementById('yzb-css')) return;
    let st = document.createElement('style'); st.id = 'yzb-css';
    st.textContent = [
        '#yz-tv.yzb{display:grid;grid-template-columns:minmax(0,1fr) clamp(210px,17vw,310px);grid-template-rows:minmax(0,1fr);gap:1.4vw}',
        '#yz-tv.yzb .yzb-sol{display:flex;flex-direction:column;gap:1.2vh;min-width:0;min-height:0}',
        '#yz-tv.yzb .yzb-bas{display:flex;align-items:baseline;gap:1vw;flex-wrap:wrap}#yz-tv.yzb .yzb-bas .yz-tv-ad{font-size:1.8vw;font-weight:900;line-height:1.05}#yz-tv.yzb .yzb-bas .yz-tv-alt{font-size:max(12px,.95vw);opacity:.75}',
        '#yz-tv.yzb .yz-tv-tablo{flex:1;min-height:0}',
        '#yz-tv.yzb .yzb-yan{display:flex;flex-direction:column;gap:1.2vh;min-height:0;overflow:auto}',
        '#yz-tv .yzb-kart{background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.1);border-radius:1vw;padding:1.4vh 1.1vw}',
        '#yz-tv .yzb-sure{display:flex;flex-direction:column;gap:1vh}#yz-tv .yzb-sure .yz-tv-saat{display:block}#yz-tv .yzb-sure .yz-sayac{min-width:0;width:100%;box-sizing:border-box;text-align:center}#yz-tv .yzb-sure .yz-sayac-sure{font-size:5.4vw}',
        '#yz-tv .yzb-seri{display:flex;align-items:center;justify-content:space-between;gap:.6vw}#yz-tv .yzb-seri small{display:block;font-size:max(11px,.8vw);letter-spacing:.14em;font-weight:800;opacity:.7}#yz-tv .yzb-seri b{font-size:3.4vw;font-weight:900;line-height:1}#yz-tv .yzb-seri b span{font-size:1.4vw;opacity:.6}#yz-tv .yzb-seri em{font-style:normal;text-align:right;color:#fdba74;font-weight:700;font-size:max(13px,1vw);line-height:1.25}',
        '#yz-tv.yzb .yzb-yan .yz-tv-k{width:100%;display:flex;align-items:center;justify-content:center;font-size:max(15px,1.1vw);min-height:max(46px,6vh)}#yz-tv.yzb .yzb-yan .yzb-skor{font-size:max(18px,1.45vw);min-height:max(58px,8vh)}',
        '#yz-tv .yzb-alt{margin-top:auto;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.5vw}#yz-tv.yzb .yzb-alt .yz-tv-k{font-size:max(13px,.9vw);padding-left:4px;padding-right:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '#yz-tv.yzb .yz-tv-kapat{left:8px!important;right:auto!important;bottom:4px!important;top:auto!important}',
        '#yz-tv .yzb-one{display:flex;flex-direction:column;gap:.9vh;padding:1.1vh 1vw}#yz-tv .yzb-one small{display:block;font-size:max(10px,.7vw);letter-spacing:.12em;font-weight:800;opacity:.65}#yz-tv .yzb-one span{display:flex;justify-content:space-between;gap:.5vw;align-items:baseline}#yz-tv .yzb-one b{font-size:max(14px,1.1vw);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#yz-tv .yzb-one em{font-style:normal;font-weight:900;font-size:max(18px,1.5vw);color:#fbbf24}#yz-tv.kagit .yzb-one em{color:#b45309}',
        '#yz-tv .yz-tablo .fark{font-size:.72em;color:#9fb3cf;white-space:nowrap}#yz-tv .yz-tablo .fark .lid{color:#fbbf24;font-weight:800}#yz-tv.kagit .yz-tablo .fark .lid{color:#b45309}',
        '#yz-tv .yz-tablo .yzb-hdf{font-size:.5em;font-weight:600;opacity:.6;margin-left:.5em;white-space:nowrap}#yz-tv .yz-tablo .ort{font-size:.82em;color:#9fb3cf}',
        '#yz-tv .yzb-daha-arka{position:absolute;inset:0;z-index:60;background:rgba(0,0,0,.35)}',
        '#yz-tv .yzb-daha{position:absolute;top:0;right:0;bottom:0;z-index:61;color:#e8eef7;font-family:inherit;width:min(460px,38vw);box-sizing:border-box;background:#0b1730;border-left:1px solid #22385c;box-shadow:-2vw 0 4vw rgba(0,0,0,.45);padding:2vh 1.4vw;overflow:auto;display:flex;flex-direction:column;gap:1.8vh}',
        '#yz-tv .yzb-daha-bas{display:flex;align-items:center;justify-content:space-between}#yz-tv .yzb-daha-bas b{font-size:max(20px,1.5vw);font-weight:900}',
        '#yz-tv .yzb-daha section>small{display:block;font-size:max(11px,.75vw);letter-spacing:.14em;font-weight:800;opacity:.65;margin-bottom:.7vh}',
        '#yz-tv .yzb-daha .yzb-dug,#yz-tv .yzb-daha .yz-tv-kontrol{display:flex;flex-wrap:wrap;gap:6px;max-width:none;justify-content:flex-start;margin:0}#yz-tv .yzb-daha .yz-tv-kontrol{width:100%}',
        '#yz-tv .yzb-daha .yz-tv-k{font-size:max(14px,.9vw);min-height:42px}',
        '#yz-tv.kagit .yzb-kart{background:var(--tvk-kart);border-color:var(--tvk-cizgi)}#yz-tv.kagit .yzb-seri em{color:#c2410c}#yz-tv.kagit .yzb-daha{background:var(--tvk-kart);border-color:var(--tvk-cizgi)}',
        '@media (max-width:900px){#yz-tv.yzb{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}#yz-tv.yzb .yzb-yan{order:-1;flex-direction:row;flex-wrap:wrap;overflow:visible}#yz-tv.yzb .yzb-yan>*{flex:1 1 140px}#yz-tv .yzb-alt{margin-top:0;flex-basis:100%}#yz-tv .yzb-daha{width:100%}#yz-tv .yzb-sure .yz-sayac-sure{font-size:9vw}#yz-tv .yzb-seri b{font-size:7vw}}'
    ].join('');
    document.head.appendChild(st);
}
function yzTvKontrolHTML(o, el) {
    let d = o.durum, dugme = function (yazi, fn, cls, baslik) { return '<button class="yz-tv-k' + (cls ? ' ' + cls : '') + '" onclick="' + fn + '"' + (baslik ? ' title="' + baslik + '"' : '') + '>' + yazi + '</button>'; };
    let sayac = o.sayac ? dugme('⏹ Sıfırla', 'yzSayacDurdur()') : dugme('▶ Başlat', 'yzSayacBaslat()', 'yesil', 'Süreyi başlat (10 sn hatta geçiş + atış)');
    let sure = dugme('⏱ ' + yzSure(d) + ' sn', 'yzSureMenu()', '', 'Süreyi değiştir') + dugme(yzMolaBtnYazi(o), 'yzMolaMenu()', 'yz-mola-btn', 'Mola sayacı: büyük geri sayım, altında hedefler döner');
    let oyunaGec = (typeof kmKarmaMi === 'function' && kmKarmaMi() ? dugme('🎮 Oyun', 'kmKarmaOyunaGec()', 'oyun', 'Oyun hattına geç — tam ekran sürer') : '');
    if (d.asama === 'eleme') {
        let sh = el && el.maclar.some(function (m) { return m.shootGerek && !m.kazanan; });
        return '<div class="yz-tv-kontrol">' + oyunaGec + sayac + sure + dugme('⛶', 'yzDevSayacDegis()', yzDevAyar() ? 'dev-acik' : '', 'Büyük sayaç: süre başlayınca üstte dev şerit olur (düğmeler altta kullanılır), bitince küçülür') + (sh ? dugme('🎯 Shoot-off 40 sn', 'yzShootSayac()') : '') + '</div>';
    }
    let f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), bek = yzBekleyenler(o, seri).length, son = seri >= f.seri - 1;
    // 2026-10-14 (kullanıcı: "TV ekranında her şeyi yapabileyim"): sporcu ekle/çıkar, önceki seriye dön ve tur menüsü
    // TV'den de; düğmeler büyüdü ve sığmazsa alt satıra geçer (eskiden tek satırda sıkışıyordu).
    // v572 (kullanıcı: "daha da genişletelim" → diğer TV görünümleri de sade): tur sürerken yalnız bunlar; gerisi ⋯ Daha panelinde
    return '<div class="yz-tv-kontrol">' + oyunaGec + sayac + (bek ? dugme('✎ Skor gir (' + bek + ')', 'yzTvSiradaki()', 'ana', 'Sıradaki sporcunun skorunu gir') + dugme('⚡ Toplu gir ' + yzTopluRozet(), 'yzTopluAc()', '', 'Bekleyen herkesin okları tek ekranda') : '')
        + dugme(son ? '🏁 Bitir' : '▶ ' + (seri + 2) + '. seri', son ? 'yzBitirSec()' : 'yzSonrakiSeri()', bek ? '' : 'ana', bek ? bek + ' sporcu girmedi — yine de geçebilirsin' : '')
        + dugme(yzMolaBtnYazi(o), 'yzMolaMenu()', 'yz-mola-btn', 'Mola sayacı') + dugme('⋯ Daha', 'yzTvDaha(true)', 'yzb-daha-btn', 'Süre, sıralama, gruplar, ekran, sporcular, tur') + '</div>';
}
// 🥚 Yarışma → Yumurta Yuvası (2026-10-14, kullanıcı: "yumurta oyunu yarışma moduyla birlikte çalışmıyor, geçiş yeri yok").
// Düğme, derste yumurtası olan biri varsa ya da karma derste görünür. TV/tam ekrandan gelince yumurta ekranı tam ekran açılır.
// ⚔️ Sıralama turu sonucu → Takım & Düello: dengeli takımlar + eşleşme (app.js kmYarismaSiralamadanKur, 2026-11-01)
// 🎤 Yetenek Şovu (çocuk TV ekranı) — ayrı dosya, ilk açılışta yüklenir (2026-11-01, v363)
function yzSovEkran() { yzSesHazirla(); dagskEkYukle('dagsk-yz-sov.js').then(function () { yzSovAc(); }).catch(function () { showToast('Yetenek Şovu yüklenemedi — internet bağlantısını kontrol et.', 'error'); }); }
function yzSiralamadanTakim() { yzModAyarla('takim'); _yzK.n = 0; _yzK.sira = null; _yzK.kaynak = 'sira'; _yzK.eski = false; _yzK.tur = 'takim'; if (typeof _kmYarismaBracketGorunum !== 'undefined' && !_kmYarismaAktif) _kmYarismaBracketGorunum = null; yzTakimlariKur(); kmYarismaGiris(); }
function yzYuvaVarMi() {
    if (typeof kmKarmaMi === 'function' && kmKarmaMi()) return true;
    return (typeof _kmListe !== 'undefined' ? _kmListe : []).some(function (k) { let sp = turnuvaDB[k.g] && turnuvaDB[k.g][k.ad]; return !!(sp && sp.oyun && sp.oyun.yuva); });
}
function yzYuvayaGec() {
    let tam = !!(document.fullscreenElement || document.webkitFullscreenElement);
    try { if (_yz.tv) yzTvKapat(true); } catch (e) {}
    kmSekme('yuva');
    if (!tam) return;
    let i = 0, bekle = function () { let el = document.getElementById('yv-kok'); if (el) { if (typeof kmTamEkranaGec === 'function') kmTamEkranaGec(el); } else if (i++ < 25) setTimeout(bekle, 120); };
    bekle();
}
function yzTvSatir(kEnc) { let o = yzOku(), d = o.durum; if (!d || d.asama !== 'tur') return; yzGirisAc(kEnc, Math.min(d.seri, yzFormat(d).seri - 1)); }
function yzTvSiradaki() {
    let o = yzOku(), d = o.durum; if (!d) return;
    let seri = Math.min(d.seri, yzFormat(d).seri - 1), k = yzHedefSirasi(o).find(function (x) { return !yzSkor(o, x)[seri]; });
    if (k) yzGirisAc(yzEnc(k), seri); else showToast('Bu serinin tüm skorları girildi.', 'success');
}
function yzTvMacOdak(id) { _yz.tvOdak = id; if (_yz.tv) yzTvCiz(); } // v543 TV tablosundaki maç kart olarak öne gelir
function yzTvMacGir(macId, taraf) {
    let m = yzMacBul(yzOku(), macId); if (!m || m.kazanan || !m.a || !m.b) return;
    if (m.shootGerek) return yzMacShootGir(macId, taraf);
    yzMacSetGir(macId, taraf, m.siradakiSet);
}

// ================================================================================================
// ⚔️ TAKIM & DÜELLO — SADE KURULUM (2026-10-01, kullanıcı seçtiği sorunlar: eşleştirme ikinci adımı gereksiz,
// 1v1'de isimler görünmüyor, kurulum ekranı çok kalabalık, üç ayrı geri düğmesi).
// Maç motoruna (set puanı, skor kartı, ağaç, sayaç) DOKUNULMADI — bu bölüm sadece motorun durum değişkenlerini
// (_kmTakimlar, _kmYarismaFormat, _kmRakipTipi …) doldurur ve mevcut fonksiyonları sırayla çağırır:
// Başlat → kmYarismaBracketEslestirmeyeGec → kmYarismaBracketOtomatikEslestir → kmYarismaBracketTuruBaslat.
// Eski ayrıntılı kurulum "Gelişmiş kurulum" bağlantısıyla hâlâ açılabilir (kmYarismaKurulumCiz'in asıl hali).
// ================================================================================================
let _yzK = { tur: null, boyut: 2, gelismis: false, eski: false, secili: null, haric: {} };
const _yzEskiKurulumCiz = typeof kmYarismaKurulumCiz === 'function' ? kmYarismaKurulumCiz : null;
kmYarismaKurulumCiz = function () {
    if (_yz.mod !== 'takim') return kmYarismaGiris();
    if (_yzK.eski && _yzEskiKurulumCiz) { _yzEskiKurulumCiz(); yzUstBarEkle(yzTkKirinti(), '<button class="yz-link" onclick="_yzK.eski=false; kmYarismaKurulumCiz()">← Sade kurulum</button>'); return; }
    yzSihirbazCiz();
};
// 1v1'de takım adı yerine sporcunun adı: tek üyeli ve varsayılan adlı ("Takım 3") takımlar sporcunun adını alır.
function yzTakimAdlariniDuzelt() {
    (typeof _kmTakimlar !== 'undefined' ? _kmTakimlar : []).forEach(function (t) { if (t.uyeler.length === 1 && /^Takım \d+$/.test(t.ad || '')) t.ad = yzKisaAd(t.uyeler[0].ad); });
}
['kmYarismaBracketTuruBaslat', 'kmYarismaBaslat'].forEach(function (ad) {
    let eski = window[ad]; if (typeof eski !== 'function') return;
    window[ad] = function () { yzTakimAdlariniDuzelt(); return eski.apply(this, arguments); };
});
// ---- tek üst çubuk (çerçevenin "← Karışık Sınıf" çubuğu gizlenir, yerine bu tek çubuk)
function yzUstBarHTML(kirinti, sag) {
    return '<div class="yz-geri-bar yz-ust-bar"><button class="yz-btn" onclick="kmIzgaraGeriDon()">← Karışık Sınıf</button>'
        + '<span class="yz-kirinti">' + (kirinti ? '<button class="yz-link" onclick="yzTurlereDon()">🏆 Yarışma</button><span class="yz-kirinti-ayrac">›</span><b>' + kirinti + '</b>' : '<b>🏆 Yarışma</b>') + '</span>'
        + (sag ? '<span class="yz-ust-sag">' + sag + '</span>' : '') + '</div>';
}
function yzUstBarEkle(kirinti, sag) {
    let cb = document.getElementById('km-icerik-geri-bar'); if (cb) cb.style.display = 'none';
    let ic = document.getElementById('km-icerik'); if (!ic) return;
    ic.querySelectorAll('.yz-geri-bar').forEach(function (b) { b.remove(); });
    ic.insertAdjacentHTML('afterbegin', yzUstBarHTML(kirinti, sag));
}
// ---- sporcu gücü (dengeli dağıtım için): karnedeki son 20 serinin ok ortalaması
function yzSporcuGuc(s) {
    let sp = turnuvaDB[s.g] && turnuvaDB[s.g][s.ad], top = 0, ok = 0;
    ((sp && sp.seriler) || []).slice(-20).forEach(function (x) { if (Array.isArray(x.oklar)) { top += x.puan || 0; ok += x.oklar.length; } });
    return ok ? top / ok : 0;
}
// Silinmiş / başka gruba taşınmış (turnuvaDB'de olmayan) sporcu derste kalmış olabilir — maça alınmaz, yoksa skoru
// "Sporcu bulunamadı" diye reddedilir ve eşleşme kilitlenir.
// 🏹 SIRALAMA TURUNDAN (2026-11-01, kullanıcı: "var olan yarışma sonrası sıralama ve eşleşme olsun"): bugün süren/biten
// Sıralama turu varsa dağıtım ve eşleşme onun puanlarıyla yapılır (karne ortalaması yerine). _yzK.sira === false → kapalı.
function yzSiraKaynak() {
    if (_yzK.sira === false || typeof kmYarismaSiralamaKaynagi !== 'function') return null;
    let k = kmYarismaSiralamaKaynagi(); if (!k) return null;
    k.harita = {}; k.liste.forEach(function (x, i) { k.harita[x.g + '|' + x.ad] = { toplam: x.toplam, sira: i + 1 }; });
    return k;
}
// sıralamada olan önde (puanına göre), olmayan arkada (karne ortalamasıyla)
function yzSiraGuc(s, K) { let r = K && K.harita[s.g + '|' + s.ad]; return r ? 1000 + r.toplam : yzSporcuGuc(s); }
function yzTakimGuc(t, K) { return t.uyeler.reduce(function (a, u) { let r = K && K.harita[u.g + '|' + u.ad]; return a + (r ? r.toplam : 0); }, 0); }
function yzKatilanlar() { return (typeof _kmListe !== 'undefined' ? _kmListe : []).filter(function (s) { return !_yzK.haric[s.g + '|' + s.ad] && turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; }); }
function yzTurCikar() {
    if (_yzK.tur) return;
    _yzK.tur = _kmRakipTipi === 'hayali' ? 'hayali' : (_kmYarismaFormat > 1 ? 'takim' : 'duello');
    if (_yzK.tur === 'takim') _yzK.boyut = Math.max(2, Math.min(5, _kmYarismaFormat));
}
function yzTkKirinti() { return _yzK.tur === 'takim' ? '👥 Takım Yarışması' : _yzK.tur === 'hayali' ? '🤖 Hayali Rakip' : _yzK.tur === 'duello' ? '🥊 Düello' : '⚔️ Takım & Düello'; }
// ---- takım adı / rengi (2026-11-01, kullanıcı: "yarışma gruplarına isim verebilmeliyim") — eskiden yalnız "Ayrıntılı (eski) kurulum"da.
// Elle verilen ad/renk (ozelAd/ozelRenk) takımlar yeniden dağıtılınca aynı sıradaki takımda kalır.
const YZ_TK_ISIMLER = ['Kartallar', 'Şahinler', 'Kurtlar', 'Aslanlar', 'Yıldırımlar', 'Kaplanlar', 'Atmacalar', 'Ejderler', 'Dağ Keçileri', 'Yay Ustaları', 'Fırtınalar', 'Panterler', 'Yıldızlar', 'Alevler', 'Baykuşlar', 'Kartal Gözler'];
const YZ_TK_RENKLER = (typeof KM_TAKIM_RENKLERI !== 'undefined' ? KM_TAKIM_RENKLERI : []).concat(['#ef5b4c', '#56d4c3', '#e0569b', '#9bd14b']);
function yzTakimAd(ti, v, yaziyor) {
    let t = _kmTakimlar[ti]; if (!t) return;
    v = String(v || '').replace(/\s+/g, ' ').slice(0, 24);
    if (yaziyor) { t.ad = v; t.ozelAd = true; return; }
    t.ad = v.trim() || 'Takım ' + (ti + 1); t.ozelAd = !!v.trim();
    try { _kmYarismaKurulumKaydet(); } catch (e) {}
}
function yzTakimRenk(ti) {
    let t = _kmTakimlar[ti]; if (!t) return;
    t.renk = YZ_TK_RENKLER[(YZ_TK_RENKLER.indexOf(t.renk) + 1) % YZ_TK_RENKLER.length]; t.ozelRenk = true;
    try { _kmYarismaKurulumKaydet(); } catch (e) {} kmYarismaKurulumCiz();
}
function yzTakimIsimOner() {
    let k = YZ_TK_ISIMLER.slice().sort(function () { return Math.random() - 0.5; });
    _kmTakimlar.forEach(function (t, i) { t.ad = k[i % k.length] + (i >= k.length ? ' ' + (Math.floor(i / k.length) + 1) : ''); t.ozelAd = true; });
    try { _kmYarismaKurulumKaydet(); } catch (e) {} kmYarismaKurulumCiz();
}
function yzKaynakSec(k) { _yzK.kaynak = k; _yzK.sira = k === 'sira' ? null : false; yzTakimlariKur(k === 'rast'); kmYarismaKurulumCiz(); }

// ---- ⏱ Takım maçı seri sayacı (2026-11-01, kullanıcı: "saniyeyi normal yarışma içerisindeki sıralama turları gibi ayarla").
// Sıralama turunun sayacıyla aynı akış ve görünüm: 10 sn hatta geçiş → atış → son 30 sn sarı → bitti, aynı düdükler. Süre tercihi
// cihazda kalır (dag_yz_tk_sure); sayaç maç ekranında ve 📺 TV'de görünür, ikisine de dokununca başlar / durur.
let _yzTkS = { sure: 120, basla: null, timer: null, calinan: {} };
try { let s = parseInt(localStorage.getItem('dag_yz_tk_sure'), 10); if (s >= 10 && s <= 900) _yzTkS.sure = s; } catch (e) {}
function yzTkSureAyarla(sn) {
    _yzTkS.sure = sn; try { localStorage.setItem('dag_yz_tk_sure', String(sn)); } catch (e) {}
    let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none';
    if (_yz.mod === 'takim' && document.getElementById('km-icerik')) kmYarismaGiris();
    yzTkSayacGuncelle(); showToast('⏱ Seri süresi: ' + yzSureEtiket(sn), 'success');
}
function yzTkSureMenu() {
    onayIste('<div style="text-align:left"><b>⏱ Seri süresi</b><div class="yz-alt" style="margin:4px 0 10px">Şu an: ' + yzSureEtiket(_yzTkS.sure) + ' + 10 sn hatta geçiş. Çalışan sayaç da yeni süreyle devam eder.</div>' + yzSureSeciciHTML(_yzTkS.sure, 'takim') + '</div>', null);
}
function yzTkSayacDurum() {
    if (!_yzTkS.basla) return { faz: 'hazir', metin: yzSaat(_yzTkS.sure), alt: 'HAZIR · dokun: başlat' };
    let gecen = (Date.now() - _yzTkS.basla) / 1000;
    if (gecen < YZ_HAZIRLIK) return { faz: 'hazirlik', metin: yzSaat(YZ_HAZIRLIK - gecen), alt: 'HATTA GEÇ' };
    let kalan = _yzTkS.sure - (gecen - YZ_HAZIRLIK);
    if (kalan <= 0) return { faz: 'bitti', metin: '0', alt: 'SÜRE BİTTİ · dokun: yeni seri' };
    return { faz: kalan <= 30 ? 'son' : 'atis', metin: yzSaat(kalan), alt: kalan <= 30 ? 'SON 30 SN' : 'ATIŞ · dokun: durdur' };
}
function yzTkSayacTikla() {
    let s = yzTkSayacDurum();
    if (s.faz === 'hazir' || s.faz === 'bitti') { yzSesHazirla(); _yzTkS.basla = Date.now(); } else _yzTkS.basla = null;
    yzTkSayacGuncelle();
}
function yzTkSayacHTML(id) {
    return '<button type="button" id="' + id + '" class="yz-sayac yz-tk-sayac hazir" onclick="yzTkSayacTikla()" title="Seri sayacı — dokun: başlat / durdur"><span class="yz-sayac-alt"></span><span class="yz-sayac-sure"></span></button>';
}
function yzTkSayacGuncelle() {
    let el = document.querySelectorAll('.yz-tk-sayac');
    if (!el.length) { clearInterval(_yzTkS.timer); _yzTkS.timer = null; return; }
    let s = yzTkSayacDurum();
    el.forEach(function (e) { e.className = 'yz-sayac yz-tk-sayac ' + s.faz; e.querySelector('.yz-sayac-alt').textContent = s.alt; e.querySelector('.yz-sayac-sure').textContent = s.metin; });
    if (_yz.ses && _yzTkS.basla) {
        let anahtar = _yzTkS.basla + ':' + s.faz, gecen = (Date.now() - _yzTkS.basla) / 1000;
        let sinir = s.faz === 'hazirlik' ? 0 : s.faz === 'atis' ? YZ_HAZIRLIK : s.faz === 'bitti' ? YZ_HAZIRLIK + _yzTkS.sure : null;
        if (sinir !== null && !_yzTkS.calinan[anahtar]) { _yzTkS.calinan[anahtar] = 1; if (gecen - sinir <= 3) yzDuduk(s.faz === 'hazirlik' ? 2 : s.faz === 'atis' ? 1 : 3); }
    }
    if (!_yzTkS.timer) _yzTkS.timer = setInterval(yzTkSayacGuncelle, 250);
}
// Maç ekranının üst çubuğu: maç / eleme ağacı varken sayaç + süre, her zaman 📺 TV. Takım dışı (düello/hayali) için de çalışır.
function yzTkBarSag() {
    let mac = (typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif) || _kmYarismaBracketGorunum === 'agac';
    if (!mac) return YZ_TK_TV_BTN;
    setTimeout(yzTkSayacGuncelle, 0);
    return '<span class="yz-tk-bar-sayac">' + yzTkSayacHTML('yz-tk-sayac') + '<button class="yz-btn" onclick="yzTkSureMenu()" title="Seri süresi">⏱ ' + _yzTkS.sure + ' sn</button>' + YZ_TK_TV_BTN + '</span>';
}
// Takımları seçili türe göre kur. Düello: herkes kendi başına. Takım: boyuta göre takım sayısı OTOMATİK
// (kimse açıkta kalmaz), güce göre yılan sıralı dengeli dağıtım. Hayali: gerçek takım = katılanlar.
function yzTakimlariKur(karistir) {
    if (_yzK.tur === 'takim' && _yzK.kaynak === 'rast') karistir = true;
    let L = yzKatilanlar().map(function (s) { return { g: s.g, ad: s.ad }; }), renk = KM_TAKIM_RENKLERI, ik = KM_YARISMA_IKON_SIRASI, K = karistir ? null : yzSiraKaynak();
    if (K && _yzK.tur === 'duello') L.sort(function (a, b) { return yzSiraGuc(b, K) - yzSiraGuc(a, K); });
    if (_yzK.tur === 'duello') {
        _kmRakipTipi = 'gercek'; _kmYarismaFormat = 1;
        _kmTakimlar = L.map(function (s, i) { return { ad: yzKisaAd(s.ad), renk: renk[i % renk.length], ikon: ik[i % ik.length], uyeler: [s] }; });
    } else if (_yzK.tur === 'takim') {
        let k = _yzK.boyut, n = _yzK.n || Math.max(2, Math.ceil(L.length / k)), eski = _kmTakimlar || [];
        _kmRakipTipi = 'gercek'; _kmYarismaFormat = k; _kmTakimlar = _kmTakimlarOlustur(n);
        _kmTakimlar.forEach(function (t, i) {
            let e = eski[i]; t.renk = YZ_TK_RENKLER[i % YZ_TK_RENKLER.length];
            if (e && e.ozelAd) { t.ad = e.ad; t.ozelAd = true; }
            if (e && e.ozelRenk) { t.renk = e.renk; t.ozelRenk = true; }
        });
        let sira = karistir ? L.sort(function () { return Math.random() - 0.5; }) : L.sort(function (a, b) { return yzSiraGuc(b, K) - yzSiraGuc(a, K); });
        sira.forEach(function (s, i) { let tur = Math.floor(i / n), j = i % n; _kmTakimlar[tur % 2 === 0 ? j : n - 1 - j].uyeler.push(s); });
    } else {
        _kmRakipTipi = 'hayali'; _kmTakimlar = _kmTakimlarOlustur(2); _kmTakimlar[0].uyeler = L; _kmYarismaFormat = Math.max(1, L.length);
    }
    _kmYarismaTakimSayisi = _kmTakimlar.length; _yzK.secili = null;
    try { _kmYarismaKurulumKaydet(); } catch (e) {}
}
// Kurulumdaki takımlar sınıf listesiyle uyuşmuyorsa (yeni gelen/çıkan sporcu) yeniden kur
function yzTakimlarGuncelMi() {
    let atanan = {}; _kmTakimlar.forEach(function (t) { t.uyeler.forEach(function (u) { atanan[u.g + '|' + u.ad] = 1; }); });
    let kat = yzKatilanlar();
    return kat.length === Object.keys(atanan).length && kat.every(function (s) { return atanan[s.g + '|' + s.ad]; });
}
function yzSiraDegis() { _yzK.sira = yzSiraKaynak() ? false : null; yzTakimlariKur(); kmYarismaKurulumCiz(); }
function yzTurSec(t) { _yzK.tur = t; yzTakimlariKur(); kmYarismaKurulumCiz(); }
function yzBoyutSec(k) { _yzK.n = 0; _yzK.boyut = k; yzTakimlariKur(); kmYarismaKurulumCiz(); }
function yzKatilimDegis(kEnc) { let k = decodeURIComponent(kEnc); if (_yzK.haric[k]) delete _yzK.haric[k]; else _yzK.haric[k] = 1; yzTakimlariKur(); kmYarismaKurulumCiz(); }
// Takım maçında elle düzeltme: bir sporcuya dokun → başka takımdaki sporcuya dokun (yer değiştir) ya da takımın "＋ buraya" düğmesine dokun (taşı)
function yzUyeTikla(ti, ui) {
    let s = _yzK.secili;
    if (!s) { _yzK.secili = { ti: ti, ui: ui }; return kmYarismaKurulumCiz(); }
    if (s.ti === ti && s.ui === ui) { _yzK.secili = null; return kmYarismaKurulumCiz(); }
    if (s.ti !== ti) { let a = _kmTakimlar[s.ti].uyeler, b = _kmTakimlar[ti].uyeler, x = a[s.ui]; a[s.ui] = b[ui]; b[ui] = x; }
    _yzK.secili = null; try { _kmYarismaKurulumKaydet(); } catch (e) {} kmYarismaKurulumCiz();
}
function yzBurayaTasi(ti) {
    let s = _yzK.secili; if (!s || s.ti === ti) return;
    let u = _kmTakimlar[s.ti].uyeler.splice(s.ui, 1)[0]; _kmTakimlar[ti].uyeler.push(u);
    _yzK.secili = null; try { _kmYarismaKurulumKaydet(); } catch (e) {} kmYarismaKurulumCiz();
}
// Eski genel KM sayacı (Skor Gir'deki "⏱ HAZIR 120") takım maçında üstteki seri sayacıyla çift sayaç oluyordu (2026-11-02):
// maç başlarken açıksa kapatılır, maç sıfırlanınca (Yeni turnuva / ders bitti) eski haline döner. Düğmeleri CSS ile gizlenir.
function yzEskiSayacKapat() {
    if (typeof _kmOyunSayacAcik === 'undefined' || !_kmOyunSayacAcik || typeof kmOyunSayacDegistir !== 'function') return;
    kmOyunSayacDegistir(); try { localStorage.setItem('dag_yz_eski_sayac', '1'); } catch (e) {}
}
function yzEskiSayacGeriAc() {
    let k = null; try { k = localStorage.getItem('dag_yz_eski_sayac'); localStorage.removeItem('dag_yz_eski_sayac'); } catch (e) {}
    if (k === '1' && typeof _kmOyunSayacAcik !== 'undefined' && !_kmOyunSayacAcik && typeof kmOyunSayacDegistir === 'function') kmOyunSayacDegistir();
}
if (typeof kmYarismaSifirla === 'function') { const _yzEskiSifirla = kmYarismaSifirla; kmYarismaSifirla = function () { let r = _yzEskiSifirla.apply(this, arguments); yzEskiSayacGeriAc(); return r; }; }
// 🤝 v417 (2026-11-15) — kullanıcı: "9 kişilik sınıfta 3'erli takım istedim; 3'lü ile 3'lüyü yarıştırdın, birini rastgele üst
// tura çıkardın. Üçü de tek bir amaç için yarışsın — yendiyse 2 puan, berabere 1." 3+ takımda (düelloda 3+ sporcuda) seçim:
// 'birlikte' = hepsi AYNI maçta (app.js _kmYarismaCokluDegerlendir: sette en yüksek 2, eşit 1, N set, sonda en çok puan),
// 'eleme' = eski eşleştirmeli eleme ağacı. 3–4 tarafta varsayılan birlikte; 7+ tarafta tek maç sığmaz → eleme.
const YZ_BIRLIKTE_MAX = 6;
function yzBicim(n) {
    if (n < 3) return 'eleme';
    if (n > YZ_BIRLIKTE_MAX) return 'eleme';
    return _yzK.bicim || (n <= 4 ? 'birlikte' : 'eleme');
}
function yzBicimSec(b) { _yzK.bicim = b; kmYarismaKurulumCiz(); }
function yzBicimHTML(n, kisiMi) {
    if (n < 3) return '';
    if (n > YZ_BIRLIKTE_MAX) return '<div class="yz-alt" style="margin-top:6px">' + n + (kisiMi ? ' sporcu' : ' takım') + ' — tek maça sığmaz, eşleştirmeli eleme ağacı kurulur.</div>';
    let b = yzBicim(n), ne = kisiMi ? 'sporcu' : 'takım', k = kisiMi ? 5 : 4;
    let btn = function (id, baslik, acik) { return '<button class="yz-tur-sec-btn' + (b === id ? ' aktif' : '') + '" onclick="yzBicimSec(\'' + id + '\')"><b>' + baslik + '</b><small>' + acik + '</small></button>'; };
    return '<div class="yz-sk-baslik" style="margin-top:8px">Nasıl yarışsınlar? ' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</div>'
        + '<div class="yz-tur-sec-btnler yz-bicim-sec" style="margin-top:4px">'
        + btn('birlikte', '🤝 ' + n + ' ' + ne + ' birlikte', 'Hepsi aynı maçta, her sette hepsi atar. Sette en yüksek ' + ne + ' 2 puan, eşitse 1 puan. ' + k + ' set sonunda en çok puanı alan kazanır. Kimse beklemez, kimse bay geçmez.')
        + btn('eleme', '⚔️ Eleme ağacı', 'İkişer ikişer eşleşir, kazanan üst tura çıkar. ' + (n & (n - 1) ? 'Tek sayıda biri ilk turu bay geçer.' : ''))
        + '</div>';
}
function yzBirlikteBaslat() {
    // eleme ağacı/eşleştirme durumunu kapat, tüm takımlar tek maçta (app.js kmYarismaBaslat → flat skorbord)
    if (typeof kmYarismaBracketKurulumaDon === 'function') { _kmYarismaBracketGorunum = null; _kmYarismaBracketEslesmeler = []; _kmYarismaBracketSecili = null; _kmYarismaSiralama = null; }
    if (typeof _kmYarismaBracketMaclar !== 'undefined') _kmYarismaBracketMaclar = [];
    kmYarismaBaslat();
}
function yzSihirbazBaslat() {
    yzTakimAdlariniDuzelt();
    if (_kmRakipTipi !== 'hayali') yzEskiSayacKapat();
    if (_kmRakipTipi === 'hayali') return kmYarismaBaslat();
    if (_kmYarismaAktifTakimlar().length < 2) return showToast('En az 2 katılımcı gerekli.', 'error');
    if (yzBicim(_kmYarismaAktifTakimlar().length) === 'birlikte') return yzBirlikteBaslat();
    let K = yzSiraKaynak();
    kmYarismaBracketEslestirmeyeGec();
    if (K && typeof kmYarismaTohumdanEslestir === 'function') {
        // tohum: düelloda sporcunun sırası, takımda üyelerin tur puanı toplamı → 1–N, 2–(N−1); tek sayıda 1. tohum bay
        let idx = _kmYarismaBracketKatilimciIdx(), guc = _kmTakimlar.map(function (t) { return t.uyeler.length === 1 ? yzSiraGuc(t.uyeler[0], K) : yzTakimGuc(t, K) * 10 + yzOrt(t.uyeler.map(yzSporcuGuc)); });
        let tohum = idx.slice().sort(function (a, b) { return guc[b] - guc[a] || a - b; });
        _kmYarismaSiralama = { seriSayisi: 0, snapshot: {}, tamam: true, siralama: tohum.slice(), kaynak: 'yz', guc: _kmTakimlar.map(function (t) { return yzTakimGuc(t, K); }), etiket: K.etiket };
        kmYarismaTohumdanEslestir(tohum);
    } else kmYarismaBracketOtomatikEslestir();
    kmYarismaBracketTuruBaslat();
}
function yzSihirbazCiz() {
    let ic = document.getElementById('km-icerik'); if (!ic) return;
    yzCssYukle(); yzTurCikar();
    if (!yzTakimlarGuncelMi() || (_yzK.tur === 'duello' && _kmYarismaFormat !== 1) || (_yzK.tur === 'hayali') !== (_kmRakipTipi === 'hayali')) yzTakimlariKur();
    let L = typeof _kmListe !== 'undefined' ? _kmListe : [], kat = yzKatilanlar(), SK = _yzK.tur !== 'hayali' ? yzSiraKaynak() : null;
    if (_yzK.tur === 'takim') return yzTkSihirbazCiz(ic, L, kat, SK);
    let turKart = function (id, ikon, ad, acik) { return '<button class="yz-sk-tur' + (_yzK.tur === id ? ' aktif' : '') + '" onclick="yzTurSec(\'' + id + '\')"><span class="yz-sk-tur-ikon">' + ikon + '</span><b>' + ad + '</b><small>' + acik + '</small></button>'; };
    // 1 — tür
    let adim1 = '<div class="yz-sk-adim"><div class="yz-sk-no">1</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">Ne oynanacak?</div><div class="yz-sk-turler">'
        + turKart('duello', '🥊', 'Düello', 'Herkes kendi başına · eleme ağacı')
        + turKart('takim', '👥', 'Takım Maçı', 'Takımlar otomatik, güce göre dengeli')
        + turKart('hayali', '🤖', 'Hayali Rakip', 'Sınıf birlikte sanal rakibe karşı')
        + '</div></div></div>';
    // 2 — katılanlar / takımlar
    let katCip = '<div class="yz-sk-cipler">' + L.map(function (s) { let k = s.g + '|' + s.ad, h = !!_yzK.haric[k]; return '<button class="yz-cip' + (h ? '' : ' aktif') + '" onclick="yzKatilimDegis(\'' + yzEnc(k) + '\')" title="' + (h ? 'Katılmıyor — dokun: ekle' : 'Katılıyor — dokun: çıkar') + '">' + (h ? '' : '✓ ') + esc(yzKisaAd(s.ad)) + '</button>'; }).join('') + '</div>';
    let takimHTML = '';
    if (_yzK.tur === 'takim') {
        let s = _yzK.secili;
        takimHTML = '<div class="yz-sk-cipler" style="margin-top:8px">' + [2, 3, 4].map(function (k) { return '<button class="yz-cip' + (_yzK.boyut === k ? ' aktif' : '') + '" onclick="yzBoyutSec(' + k + ')">' + k + 'v' + k + '</button>'; }).join('')
            + '<button class="yz-cip" onclick="yzTakimlariKur(false); kmYarismaKurulumCiz()">⚖️ Dengeli dağıt</button><button class="yz-cip" onclick="yzTakimlariKur(true); kmYarismaKurulumCiz()">🔀 Karıştır</button></div>'
            + '<div class="yz-sk-takimlar">' + _kmTakimlar.map(function (t, ti) {
                let guc = t.uyeler.length ? yzOrt(t.uyeler.map(yzSporcuGuc)) : 0, tg = SK ? yzTakimGuc(t, SK) : 0;
                return '<div class="yz-sk-takim" style="--tr:' + t.renk + '"><div class="yz-sk-takim-bas"><b>' + esc(t.ad) + '</b><small>' + (tg ? '🏹 ' + tg + 'p' : guc ? 'ort. ' + guc.toFixed(1) : '') + '</small></div>'
                    + t.uyeler.map(function (u, ui) { let sec = s && s.ti === ti && s.ui === ui; return '<button class="yz-sk-uye' + (sec ? ' secili' : '') + '" onclick="yzUyeTikla(' + ti + ',' + ui + ')">' + esc(yzKisaAd(u.ad)) + '</button>'; }).join('')
                    + (s && s.ti !== ti ? '<button class="yz-sk-tasi" onclick="yzBurayaTasi(' + ti + ')">＋ buraya taşı</button>' : '') + '</div>';
            }).join('') + '</div>'
            + (kat.length % _yzK.boyut ? '<div class="yz-bilgi">⚠️ ' + kat.length + ' sporcu ' + _yzK.boyut + '\'li takımlara tam bölünmüyor — ' + _kmTakimlar.filter(function (t) { return t.uyeler.length < _yzK.boyut; }).map(function (t) { return esc(t.ad) + ' ' + t.uyeler.length + ' kişi'; }).join(', ') + '. Eksik yer güçlü sporculara verildi; istersen bir sporcuyu çıkar ya da başka takım boyutu seç.</div>' : '')
            + '<div class="yz-alt">Değiştirmek için: bir sporcuya dokun → başka takımdaki sporcuya dokun (yer değiştirir) ya da “＋ buraya taşı”.</div>';
    } else if (_yzK.tur === 'hayali') {
        takimHTML = (_kmTakimlar[0] ? '<div class="yz-sk-cipler" style="margin-top:8px;align-items:center"><span class="yz-alt">Takımın adı:</span><input class="yz-tk-ad-gir" style="--tr:var(--accent-orange);max-width:260px" value="' + esc(/^Takım [0-9]+$/.test(_kmTakimlar[0].ad || '') ? '' : _kmTakimlar[0].ad) + '" placeholder="SINIF" maxlength="24" aria-label="Takım adı" oninput="yzTakimAd(0,this.value,1)" onchange="yzTakimAd(0,this.value)" onkeydown="if(event.key===\'Enter\')this.blur()"></div>' : '')
            + yzHyKurulumHTML();
    } else {
        let n = kat.length, tur = n >= 2 ? Math.ceil(Math.log2(n)) : 0;
        takimHTML = (yzBicim(n) === 'birlikte' ? '' : '<div class="yz-alt" style="margin-top:6px">' + (n >= 2 ? n + ' sporcu · ' + tur + ' tur' + (n & (n - 1) ? ' · bazı sporcular ilk turu bay geçer' : '') : 'En az 2 sporcu seç.') + '</div>') + yzBicimHTML(n, true);
    }
    let siraKaynakVar = _yzK.tur !== 'hayali' && typeof kmYarismaSiralamaKaynagi === 'function' && kmYarismaSiralamaKaynagi();
    let siraKart = siraKaynakVar ? '<div class="yz-sk-sira' + (SK ? ' aktif' : '') + '"><button class="yz-cip' + (SK ? ' aktif' : '') + '" onclick="yzSiraDegis()">' + (SK ? '✓ ' : '') + '🏹 Sıralama turuna göre</button>'
        + '<span class="yz-alt">' + (SK ? esc(SK.etiket) + ' · ' + SK.liste.length + ' sporcu — ' + (_yzK.tur === 'takim' ? 'takımlar tur puanıyla dengeli (yılan), ' : '') + 'eşleşme sıralamaya göre: 1. ile sonuncu, 2. ile sondan ikinci' : 'kapalı — dağıtım karne ortalamasıyla, eşleşme rastgele') + '</span></div>' : '';
    let adim2 = '<div class="yz-sk-adim"><div class="yz-sk-no">2</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">' + (_yzK.tur === 'takim' ? 'Takımlar' : 'Katılanlar') + ' <small>' + kat.length + '/' + L.length + '</small></div>' + siraKart + katCip + takimHTML + '</div></div>';
    // 3 — kural
    let hedefOto = _kmYarismaHedef === null;
    let sablonlar = KM_YARISMA_SABLONLAR.map(function (sb, i) { let aktif = _kmYarismaOkTercih === sb.ok && !hedefOto && _kmYarismaHedef.tip === sb.hedef.tip && _kmYarismaHedef.deger === sb.hedef.deger; return '<button class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="kmYarismaSablonUygula(' + i + ')" title="' + esc(sb.aciklama) + '">' + sb.ikon + ' ' + sb.ad + '</button>'; }).join('');
    let oto = '<button class="yz-cip' + (hedefOto && _kmYarismaOkTercih === null ? ' aktif' : '') + '" onclick="_kmYarismaHedef=null; _kmYarismaOkTercih=null; kmYarismaKurulumCiz()">🏹 WA standart (otomatik)</button>';
    let adim3 = '<div class="yz-sk-adim"><div class="yz-sk-no">3</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">Kural <button class="yz-link" onclick="_yzK.gelismis=!_yzK.gelismis; kmYarismaKurulumCiz()">' + (_yzK.gelismis ? '▴ Gelişmiş ayarları gizle' : '⚙️ Gelişmiş ayarlar') + '</button></div><div class="yz-sk-cipler">' + oto + sablonlar + '</div>'
        + (_yzK.gelismis ? '<div class="yz-sk-gelismis">' + kmYarismaMacAyarlariHTML()
            + (_yzK.tur === 'hayali' ? '<div class="yz-etiket">Tur süresi</div><div class="yz-sk-cipler">' + [[0, 'Süresiz'], [60, '1 dk'], [120, '2 dk'], [180, '3 dk'], [300, '5 dk']].map(function (x) { return '<button class="yz-cip' + (_kmYarismaSuresi === x[0] ? ' aktif' : '') + '" onclick="kmYarismaSureSec(' + x[0] + ')">' + x[1] + '</button>'; }).join('') + '</div>' : '')
            + '<button class="yz-link" style="margin-top:8px" onclick="_yzK.eski=true; kmYarismaKurulumCiz()">Ayrıntılı (eski) kurulumu aç — takım adı, renk, simge →</button></div>' : '')
        + '</div></div>';
    let hazir = _kmRakipTipi === 'hayali' ? kat.length >= 1 : _kmYarismaAktifTakimlar().length >= 2;
    let baslat = _yzK.tur === 'duello' ? (yzBicim(kat.length) === 'birlikte' ? '▶ Başlat · ' + kat.length + ' sporcu birlikte' : '▶ Düelloyu başlat · ' + kat.length + ' sporcu') : _yzK.tur === 'takim' ? '▶ Turnuvayı başlat · ' + _kmTakimlar.length + ' takım' : '▶ Maçı başlat';
    ic.innerHTML = '<div class="yz yz-sk">' + adim1 + adim2 + adim3
        + '<div class="yz-sk-alt"><button class="yz-btn ana buyuk" ' + (hazir ? '' : 'disabled') + ' onclick="yzSihirbazBaslat()">' + baslat + '</button>'
        + '<div class="yz-alt">' + (_yzK.tur === 'hayali' ? 'Maç hemen başlar — tüm sınıf sanal rakibe karşı.' : yzBicim(_kmYarismaAktifTakimlar().length) === 'birlikte' ? 'Hepsi aynı maçta — sette en yüksek 2, eşit 1 puan.' : SK ? 'Eşleşmeler sıralama turuna göre kurulur (1. ile sonuncu, 2. ile sondan ikinci), sonra eleme ağacı.' : 'Eşleşmeler ve eleme ağacı otomatik kurulur.') + '</div>'
        + (typeof kmYarismaGecmisiHTML === 'function' ? '<details class="yz-sk-gecmis"><summary>📜 Geçmiş yarışmalar</summary>' + kmYarismaGecmisiHTML() + '</details>' : '') + '</div></div>';
    yzUstBarEkle(yzTkKirinti());
}
// 👥 Takım Yarışması kurulumu — tek ekran (2026-11-01, kullanıcı taslaktan A'yı seçti): 1 boyut + neye göre, 2 takımlar (ad, renk,
// yer değiştirme), 3 seri süresi + maç kuralı, tek "Başlat". Motor ve eşleşme yzSihirbazBaslat'taki gibi.
function yzTkSihirbazCiz(ic, L, kat, SK) {
    let siraVar = typeof kmYarismaSiralamaKaynagi === 'function' && !!kmYarismaSiralamaKaynagi();
    let kaynak = _yzK.kaynak === 'rast' ? 'rast' : SK ? 'sira' : 'karne';
    let cip = function (aktif, yazi, fn, ek) { return '<button class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="' + fn + '"' + (ek || '') + '>' + (aktif ? '✓ ' : '') + yazi + '</button>'; };
    let kaynakAcik = kaynak === 'sira' ? esc(SK.etiket) + ' · ' + SK.liste.length + ' sporcu — yılan dağıtım: 1. ile sonuncu aynı takımda, takım puanları birbirine yakın; eşleşme takım puanına göre (1. – sonuncu).'
        : kaynak === 'rast' ? 'Takımlar karışık — eğlence maçı. 🔀 yeniden dokununca tekrar karışır.'
        : (siraVar ? 'Sıralama turu kapalı — ' : 'Bugün sıralama turu yok — ') + 'karnedeki son 20 serinin ok ortalamasıyla dengeli dağıtılır.';
    let adim1 = '<div class="yz-sk-adim"><div class="yz-sk-no">1</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">Kaç kişilik takım?</div>'
        + '<div class="yz-sk-cipler">' + [2, 3, 4, 5].map(function (k) { return cip(_yzK.boyut === k, k + 'v' + k, 'yzBoyutSec(' + k + ')'); }).join('') + '</div>'
        + '<div class="yz-sk-baslik" style="margin-top:6px">Takımlar neye göre kurulsun?</div>'
        + '<div class="yz-sk-sira' + (kaynak === 'sira' ? ' aktif' : '') + '"><div class="yz-sk-cipler">'
        + (siraVar ? cip(kaynak === 'sira', '🏹 Sıralama turuna göre', 'yzKaynakSec(\'sira\')') : '')
        + cip(kaynak === 'karne', '📊 Karne ortalamasına göre', 'yzKaynakSec(\'karne\')') + cip(kaynak === 'rast', '🔀 Rastgele', 'yzKaynakSec(\'rast\')')
        + '</div><span class="yz-alt">' + kaynakAcik + '</span></div>'
        + '<details class="yz-sk-gecmis"' + (kat.length < L.length ? ' open' : '') + '><summary>Katılanlar ' + kat.length + '/' + L.length + ' — gelmeyeni çıkar</summary><div class="yz-sk-cipler">'
        + L.map(function (s) { let k = s.g + '|' + s.ad, h = !!_yzK.haric[k]; return '<button class="yz-cip' + (h ? '' : ' aktif') + '" onclick="yzKatilimDegis(\'' + yzEnc(k) + '\')">' + (h ? '' : '✓ ') + esc(yzKisaAd(s.ad)) + '</button>'; }).join('') + '</div></details>'
        + '</div></div>';
    let s = _yzK.secili;
    let takimlar = _kmTakimlar.map(function (t, ti) {
        let tg = SK ? yzTakimGuc(t, SK) : 0, guc = t.uyeler.length ? yzOrt(t.uyeler.map(yzSporcuGuc)) : 0;
        return '<div class="yz-sk-takim" style="--tr:' + t.renk + '"><div class="yz-tk-ad-sat"><button class="yz-tk-renk" onclick="yzTakimRenk(' + ti + ')" title="Rengi değiştir" aria-label="Rengi değiştir"></button>'
            + '<input class="yz-tk-ad-gir" value="' + esc(t.ad) + '" maxlength="24" aria-label="Takım adı" oninput="yzTakimAd(' + ti + ',this.value,1)" onchange="yzTakimAd(' + ti + ',this.value)" onkeydown="if(event.key===\'Enter\')this.blur()">'
            + '<small>' + (tg ? '🏹 ' + tg + 'p' : guc ? 'ort. ' + guc.toFixed(1) : '') + '</small></div>'
            + t.uyeler.map(function (u, ui) { let sec = s && s.ti === ti && s.ui === ui, r = SK && SK.harita[u.g + '|' + u.ad]; return '<button class="yz-sk-uye' + (sec ? ' secili' : '') + '" onclick="yzUyeTikla(' + ti + ',' + ui + ')">' + (r ? '<span class="yz-tk-sno">' + r.sira + '</span>' : '') + esc(yzKisaAd(u.ad)) + (r ? '<small>' + r.toplam + '</small>' : '') + '</button>'; }).join('')
            + (s && s.ti !== ti ? '<button class="yz-sk-tasi" onclick="yzBurayaTasi(' + ti + ')">＋ buraya taşı</button>' : '') + '</div>';
    }).join('');
    let eksik = kat.length % _yzK.boyut ? '<div class="yz-bilgi">⚠️ ' + kat.length + ' sporcu ' + _yzK.boyut + '\'li takımlara tam bölünmüyor — ' + _kmTakimlar.filter(function (t) { return t.uyeler.length < _yzK.boyut; }).map(function (t) { return esc(t.ad) + ' ' + t.uyeler.length + ' kişi'; }).join(', ') + '. Eksik yer güçlü sporculara verildi; istersen bir sporcuyu çıkar ya da başka takım boyutu seç.</div>' : '';
    let adim2 = '<div class="yz-sk-adim"><div class="yz-sk-no">2</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">Takımlar <small>' + _kmTakimlar.length + ' takım · ' + kat.length + ' sporcu</small><button class="yz-link" onclick="yzTakimIsimOner()">🔀 Hepsine isim öner</button></div>'
        + '<div class="yz-alt">İsme dokun → yaz. Renk karesine dokun → değiştir. Sporcuya dokun → başka takımdaki sporcuya dokun (yer değiştirir) ya da “＋ buraya taşı”.</div>'
        + '<div class="yz-sk-takimlar yz-tk-kur">' + takimlar + '</div>' + eksik + yzBicimHTML(_kmTakimlar.filter(function (t) { return t.uyeler.length; }).length, false) + '</div></div>';
    let hedefOto = _kmYarismaHedef === null;
    let sablonlar = KM_YARISMA_SABLONLAR.map(function (sb, i) { let aktif = _kmYarismaOkTercih === sb.ok && !hedefOto && _kmYarismaHedef.tip === sb.hedef.tip && _kmYarismaHedef.deger === sb.hedef.deger; return '<button class="yz-cip' + (aktif ? ' aktif' : '') + '" onclick="kmYarismaSablonUygula(' + i + ')" title="' + esc(sb.aciklama) + '">' + sb.ikon + ' ' + sb.ad + '</button>'; }).join('');
    let adim3 = '<div class="yz-sk-adim"><div class="yz-sk-no">3</div><div class="yz-sk-icerik"><div class="yz-sk-baslik">Seri süresi <small>sıralama turundaki gibi · +10 sn hatta geçiş · son 30 sn sarı</small></div>'
        + yzSureSeciciHTML(_yzTkS.sure, 'takim')
        + '<div class="yz-sk-baslik" style="margin-top:8px">Maç kuralı <button class="yz-link" onclick="_yzK.gelismis=!_yzK.gelismis; kmYarismaKurulumCiz()">' + (_yzK.gelismis ? '▴ Gelişmiş ayarları gizle' : '⚙️ Gelişmiş ayarlar') + '</button></div>'
        + '<div class="yz-sk-cipler"><button class="yz-cip' + (hedefOto && _kmYarismaOkTercih === null ? ' aktif' : '') + '" onclick="_kmYarismaHedef=null; _kmYarismaOkTercih=null; kmYarismaKurulumCiz()">🏹 WA standart (otomatik)</button>' + sablonlar + '</div>'
        + (_yzK.gelismis ? '<div class="yz-sk-gelismis">' + kmYarismaMacAyarlariHTML() + '<button class="yz-link" style="margin-top:8px" onclick="_yzK.eski=true; kmYarismaKurulumCiz()">Ayrıntılı (eski) kurulumu aç — simge →</button></div>' : '')
        + '</div></div>';
    let hazir = _kmYarismaAktifTakimlar().length >= 2, birlikte = yzBicim(_kmYarismaAktifTakimlar().length) === 'birlikte';
    ic.innerHTML = '<div class="yz yz-sk">' + adim1 + adim2 + adim3
        + '<div class="yz-sk-alt"><button class="yz-btn ana buyuk" ' + (hazir ? '' : 'disabled') + ' onclick="yzSihirbazBaslat()">▶ Takım yarışmasını başlat · ' + _kmTakimlar.length + ' takım' + (birlikte ? ' birlikte' : '') + ' · ' + _yzK.boyut + 'v' + _yzK.boyut + ' · ' + _yzTkS.sure + ' sn</button>'
        + '<div class="yz-alt">' + (birlikte ? '🤝 ' + _kmTakimlar.length + ' takım aynı maçta: her sette hepsi atar, sette en yüksek takım 2 puan, eşitse 1. Sonda en çok puanı alan kazanır.' : SK ? 'Eşleşme takım puanına göre: 1. takım – sonuncu, 2. – sondan ikinci … sonra eleme ağacı.' : 'Eşleşmeler ve eleme ağacı otomatik kurulur.') + '</div>'
        + (typeof kmYarismaGecmisiHTML === 'function' ? '<details class="yz-sk-gecmis"><summary>📜 Geçmiş yarışmalar</summary>' + kmYarismaGecmisiHTML() + '</details>' : '') + '</div></div>';
    yzUstBarEkle(yzTkKirinti());
}
function yzSkCssYukle() {
    if (document.getElementById('yz-sk-css')) return;
    let st = document.createElement('style'); st.id = 'yz-sk-css';
    st.textContent = [
        '.yz-ust-bar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}.yz-kirinti{display:flex;align-items:center;gap:6px;font-size:13px}.yz-kirinti .yz-link{margin:0;font-size:13px}.yz-kirinti-ayrac{color:var(--text-muted)}.yz-ust-sag{margin-left:auto}',
        '.yz-sk{gap:10px}',
        '.yz-tk-serit{display:flex;align-items:center;gap:10px 14px;flex-wrap:wrap;padding:12px 14px;border-radius:16px;border:1px solid color-mix(in srgb,var(--accent-orange) 55%,transparent);background:color-mix(in srgb,var(--accent-orange) 9%,var(--bg-panel));font-size:13.5px}.yz-tk-serit>span{flex:1 1 240px;min-width:0}.yz-tk-serit .yz-btn{white-space:normal}',
        '.yz-sk-alt .yz-btn.buyuk{white-space:normal;line-height:1.25;padding-top:8px;padding-bottom:8px}',
        '.yz-sk-takimlar.yz-tk-kur{grid-template-columns:repeat(auto-fill,minmax(min(100%,230px),1fr))}',
        '.yz-tk-ad-sat{display:flex;align-items:center;gap:6px;min-width:0}.yz-tk-ad-sat small{color:var(--text-muted);font-size:11px;white-space:nowrap}',
        '.yz-tk-renk{flex:none;width:26px;height:26px;border-radius:8px;border:2px solid color-mix(in srgb,var(--text-main) 25%,transparent);background:var(--tr);cursor:pointer;padding:0}',
        '.yz-tk-ad-gir{flex:1;min-width:0;background:transparent;border:1px dashed color-mix(in srgb,var(--tr) 45%,transparent);border-radius:8px;color:var(--tr);font:inherit;font-weight:900;font-size:15px;padding:5px 7px}.yz-tk-ad-gir:focus{outline:none;border-style:solid;border-color:var(--tr);background:var(--bg-panel)}',
        '.yz-sk-uye{display:flex;align-items:center;gap:8px}.yz-sk-uye small{margin-left:auto;font-size:11px;color:var(--text-muted)}.yz-tk-sno{flex:none;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:10.5px;font-weight:900;background:var(--bg-main);color:var(--text-muted)}',
        '#km-icerik:has(.yz-tk-bar-sayac) :is(.km-oyun-sayac,#km-yarisma-sayac-toggle,.km-oyun-sayac-buyut-btn),body:has(.yz-tk-bar-sayac) #km-oyun-sayac-buyuk{display:none!important}',
        '.yz-tk-bar-sayac{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.yz-tk-sayac{border:0;font:inherit;cursor:pointer;min-width:118px;padding:4px 12px}.yz-tk-bar-sayac .yz-tk-sayac .yz-sayac-sure{font-size:26px}.yz-tk-bar-sayac .yz-tk-sayac .yz-sayac-alt{font-size:9.5px}',
        '.yz-sk-sira{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:10px;border-radius:14px;border:1px dashed var(--border-color);margin:2px 0 10px}.yz-sk-sira.aktif{border-style:solid;border-color:color-mix(in srgb,var(--gold,#e8b54a) 70%,transparent);background:color-mix(in srgb,var(--gold,#e8b54a) 8%,transparent)}.yz-sk-sira .yz-alt{flex:1 1 220px}',
        '.yz-sk-adim{display:grid;grid-template-columns:34px 1fr;gap:12px;padding:14px;border-radius:18px;border:1px solid var(--border-color);background:var(--bg-panel)}',
        '.yz-sk-no{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;background:var(--accent-orange);color:#1a0d05}',
        '.yz-sk-icerik{display:flex;flex-direction:column;gap:8px;min-width:0}.yz-sk-baslik{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:800}.yz-sk-baslik small{color:var(--text-muted);font-weight:700}.yz-sk-baslik .yz-link{margin:0 0 0 auto}',
        '.yz-sk-turler{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}@media (max-width:640px){.yz-sk-turler{grid-template-columns:1fr}}',
        '.yz-sk-tur{display:flex;flex-direction:column;align-items:flex-start;gap:3px;padding:12px;border-radius:14px;border:1.5px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;text-align:left;cursor:pointer}.yz-sk-tur.aktif{border-color:var(--accent-orange);box-shadow:0 0 0 1px var(--accent-orange);background:color-mix(in srgb,var(--accent-orange) 10%,var(--bg-main))}',
        '.yz-sk-tur-ikon{font-size:24px}.yz-sk-tur b{font-size:14px}.yz-sk-tur small{font-size:11.5px;color:var(--text-muted)}',
        '.yz-sk-cipler{display:flex;flex-wrap:wrap;gap:6px}',
        '.yz-sk-takimlar{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}',
        '.yz-sk-takim{display:flex;flex-direction:column;gap:5px;padding:10px;border-radius:14px;border:1.5px solid var(--tr);background:var(--bg-main)}.yz-sk-takim-bas{display:flex;justify-content:space-between;align-items:baseline;color:var(--tr)}.yz-sk-takim-bas small{color:var(--text-muted);font-size:11px}',
        '.yz-sk-uye{text-align:left;border:1px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);border-radius:10px;padding:8px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.yz-sk-uye.secili{border-color:var(--accent-orange);box-shadow:0 0 0 2px var(--accent-orange)}',
        '.yz-sk-tasi{border:1.5px dashed var(--accent-orange);background:transparent;color:var(--accent-orange);border-radius:10px;padding:7px;font:inherit;font-size:12px;font-weight:800;cursor:pointer}',
        '.yz-sk-gelismis{display:flex;flex-direction:column;gap:6px;padding-top:6px;border-top:1px dashed var(--border-color)}',
        '.yz-sk-alt{position:sticky;bottom:0;z-index:2;display:flex;flex-direction:column;gap:6px;padding:12px 0 4px;background:linear-gradient(transparent,var(--bg-main) 30%)}.yz-sk-alt .yz-btn{width:100%}',
        '.yz-sk-gecmis summary{cursor:pointer;font-size:12.5px;font-weight:700;color:var(--text-muted);padding:6px 0}'
    ].join('\n');
    document.head.appendChild(st);
}

['kmYarismaSkorbordCiz', 'kmYarismaBracketAgacCiz', 'kmYarismaBracketEslestirmeCiz', 'kmYarismaSiralamaCiz'].forEach(function (ad) {
    let eski = window[ad]; if (typeof eski !== 'function') return;
    window[ad] = function () { let r = eski.apply(this, arguments); if (_yz.mod === 'takim') yzUstBarEkle(yzTkKirinti(), yzTkBarSag()); if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); } return r; };
});

// ---------------------------------------------------------------- stil
function yzCssYukle() {
    yzEkCssYukle(); yzEk2CssYukle(); yzSkCssYukle(); yzV240CssYukle();
    if (document.getElementById('yz-css')) return;
    let st = document.createElement('style'); st.id = 'yz-css';
    st.textContent = [
        '.yp{display:flex;flex-direction:column;gap:12px;padding-bottom:30px}',
        '.yz-sayfa-bas{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}',
        '.yz-baslik{font-size:20px;font-weight:900;letter-spacing:-.01em}.yz-alt{font-size:12px;color:var(--text-muted);line-height:1.45}',
        '.yz-link{background:none;border:none;color:var(--text-muted);font:inherit;font-size:12px;font-weight:700;cursor:pointer;padding:0;margin-bottom:4px}',
        '.yz-ust-etiket{font-size:10.5px;font-weight:800;letter-spacing:.12em;color:var(--text-muted)}',
        '.yz-kart{background:var(--bg-panel);border:1px solid var(--border-color);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}',
        '.yz-etiket{font-size:11px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted);display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}.yz-etiket b{color:var(--text-main)}.yz-etiket-btn{margin-left:auto;text-transform:none;letter-spacing:0}',
        '.yz-cipler{display:flex;flex-wrap:wrap;gap:6px}.yz-cip{border:1px solid var(--border-color);background:transparent;color:var(--text-muted);border-radius:999px;padding:0 13px;min-height:38px;font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.yz-cip.aktif{background:var(--accent-orange);border-color:var(--accent-orange);color:#1a0d05}',
        '.yz-sure-elle{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px dashed var(--border-color)}.yz-sure-elle>span{font-size:12.5px;font-weight:800;opacity:.8;margin-right:2px}.yz-sure-elle .yz-cip{min-width:46px}.yz-sure-elle label{display:inline-flex;align-items:center;gap:4px;border:1.5px solid var(--accent-orange);border-radius:12px;padding:2px 10px}.yz-sure-elle input{width:62px;background:transparent;border:none;color:var(--text-main);font:inherit;font-size:20px;font-weight:900;text-align:center;-moz-appearance:textfield}.yz-sure-elle input::-webkit-inner-spin-button{display:none}.yz-sure-elle .uygula{background:var(--accent-orange);border-color:var(--accent-orange);color:#fff}',
        '.yz-sure-ozel{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--border-color);border-radius:999px;padding:3px 4px 3px 12px}.yz-sure-ozel.aktif{border-color:var(--accent-orange)}.yz-sure-ozel input{width:64px;background:transparent;border:none;color:var(--text-main);font:inherit;font-size:14px;font-weight:800;appearance:auto!important;-webkit-appearance:auto!important}.yz-sure-ozel span{font-size:12px;color:var(--text-muted)}.yz-sure-ozel .yz-cip{min-height:32px}',
        '.yz-kur-izgara{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}',
        '.yz-ozet-satir{display:flex;flex-wrap:wrap;gap:8px 18px;font-size:13px;color:var(--text-muted)}.yz-ozet-satir b{color:var(--text-main)}',
        '.yz-onay{display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted);cursor:pointer}.yz-onay input{width:20px;height:20px;appearance:auto!important;-webkit-appearance:checkbox!important;accent-color:var(--accent-orange)}.yz-onay.kucuk{font-size:12px}',
        '.yz-btn{border:1px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);border-radius:12px;padding:0 16px;min-height:44px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;white-space:nowrap}.yz-btn:disabled{opacity:.4;cursor:default}',
        '.yz-btn.ana{background:var(--accent-orange);border-color:var(--accent-orange);color:#1a0d05}.yz-btn.buyuk{min-height:54px;font-size:15px;padding:0 22px}.yz-btn.yesil{background:#16a34a;border-color:#16a34a;color:#fff}.yz-btn.tv{background:#0e7490;border-color:#0e7490;color:#fff}.yz-btn.tehlike{color:var(--status-danger,#ef4444)}',
        '.yz-geri-bar{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:12px;font-weight:800;color:var(--text-muted)}',
        '.yz-turler{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px}',
        '.yz-tur{position:relative;text-align:left;display:flex;flex-direction:column;gap:8px;padding:20px;border-radius:18px;border:1px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);font:inherit;cursor:pointer;min-height:190px}',
        '.yz-tur.ana{border-color:var(--accent-orange);box-shadow:0 0 0 1px var(--accent-orange),0 12px 32px color-mix(in srgb,var(--accent-orange) 18%,transparent)}',
        '.yz-tur-ikon{font-size:34px}.yz-tur-ad{font-size:19px;font-weight:900}.yz-tur-acik{font-size:13px;color:var(--text-muted);line-height:1.5}.yz-tur-durum{margin-top:auto;font-size:12px;font-weight:800;color:#22c55e}.yz-tur-durum.sakin{color:var(--text-muted)}',
        '.yz-tur-rozet{position:absolute;top:14px;right:14px;font-size:10.5px;font-weight:900;letter-spacing:.08em;text-transform:uppercase;background:var(--accent-orange);color:#1a0d05;border-radius:999px;padding:3px 9px}',
        '.yz-tur-bas{display:grid;grid-template-columns:1fr auto auto;gap:14px;align-items:center;background:var(--bg-panel);border:1px solid var(--border-color);border-radius:18px;padding:14px 16px}',
        // 2026-10-15 (kullanıcı: "Yarışma'da kapat düğmesi ve birkaç işlem çalışmıyor"): telefonda bu çubuk ekrandan sağa taşıyordu —
        // Büyük sayaç, Ayna/Video, Sporcular ve ⋯ (Turu bitir / iptal) ekran dışında kalıyordu. Dar ekranda tek sütun, düğmeler alt satıra iner.
        '.yz-tur-bas>*{min-width:0}@media (max-width:760px){.yz-tur-bas{grid-template-columns:minmax(0,1fr)}.yz-tur-btn{grid-column:1/-1;justify-content:flex-start!important}.yz-sayac-kap,.yz-sayac-btn{flex-wrap:wrap}}',
        '.yz-seri-no{font-size:15px;font-weight:800;color:var(--text-muted)}.yz-seri-no b{font-size:40px;line-height:1;color:var(--text-main);font-variant-numeric:tabular-nums}.yz-seri-no span{font-size:18px}.yz-yari{font-size:12px;font-weight:700;color:var(--text-muted)}',
        '.yz-sayac-kap{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.yz-sayac-btn{display:flex;gap:6px}',
        '.yz-sayac{display:flex;flex-direction:column;align-items:center;justify-content:center;min-width:130px;padding:6px 14px;border-radius:14px;background:#1f2937;color:#e5e7eb;font-variant-numeric:tabular-nums;transition:background .3s}',
        '.yz-sayac-alt{font-size:10.5px;font-weight:900;letter-spacing:.14em;opacity:.9}.yz-sayac-sure{font-size:34px;font-weight:900;line-height:1.05}',
        '.yz-sayac.hazirlik,.yz-sayac.bitti{background:#dc2626;color:#fff}.yz-sayac.atis{background:#16a34a;color:#fff}.yz-sayac.son{background:#facc15;color:#1a1a1a}.yz-sayac.hazir{background:#334155;color:#e2e8f0}',
        '.yz-tur-btn{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}',
        '.yz-bilgi{padding:12px 14px;border-radius:14px;background:color-mix(in srgb,#facc15 16%,transparent);border:1px solid color-mix(in srgb,#facc15 45%,transparent);font-weight:700;font-size:13px}',
        '.yz-ilerleme{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:13px;color:var(--text-muted)}.yz-ilerleme b{color:var(--text-main)}',
        '.yz-bar{flex:1;min-width:120px;height:10px;border-radius:99px;background:var(--border-color);overflow:hidden}.yz-bar i{display:block;height:100%;background:linear-gradient(90deg,#16a34a,#22c55e);border-radius:99px;transition:width .4s}',
        '.yz-hedefler{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}',
        // A · Komuta paneli
        '.yz-a-grid{display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px;align-items:start}',
        '.yz-a-sol{display:flex;flex-direction:column;gap:12px;position:sticky;top:8px}.yz-a-sag{min-width:0;display:flex;flex-direction:column;gap:12px}',
        '.yz-a-kart{background:var(--bg-panel);border:1px solid var(--border-color);border-radius:20px;padding:16px;display:flex;flex-direction:column;gap:6px}',
        '.yz-a .yz-ust-etiket{font-size:11.5px;font-weight:800;letter-spacing:.12em;color:var(--text-muted)}',
        '.yz-a .yz-seri-no{font-size:13px;font-weight:800;letter-spacing:.1em;color:var(--text-muted);line-height:1}.yz-a .yz-seri-no b{font-size:60px;letter-spacing:-.02em;color:var(--text-main);margin-left:4px}.yz-a .yz-seri-no span{font-size:24px;color:var(--text-muted)}',
        '.yz-a .yz-yari{font-size:12.5px;font-weight:700;color:var(--text-muted)}.yz-a .yz-a-kart .yz-bar{height:10px;margin-top:6px}.yz-a-alt{font-size:12.5px;font-weight:700;color:var(--text-muted)}.yz-a-alt b{color:var(--text-main)}',
        '.yz-a .yz-sayac-kap{flex-direction:column;align-items:stretch}.yz-a .yz-sayac{width:100%;box-sizing:border-box}.yz-a .yz-sayac-btn{display:grid;grid-template-columns:1fr 1fr;gap:8px}.yz-a .yz-sayac-btn .yz-btn{justify-content:center;min-height:42px}',
        '.yz-a .yz-a-kart .yz-bar{display:block;flex:none;height:10px;margin-top:8px;border-radius:99px;background:var(--bg-main);overflow:hidden}.yz-a .yz-a-kart .yz-bar i{display:block;height:100%;border-radius:99px;background:var(--accent-orange)}',
        '.yz-a-ilerle{display:grid;grid-template-columns:auto minmax(0,1fr);gap:8px}.yz-a-ilerle .yz-btn:only-child{grid-column:1/-1}.yz-a-ilerle .yz-btn:first-child:not(:only-child){order:2}.yz-a-ilerle .yz-btn{justify-content:center;min-height:46px}.yz-a-ilerle .yz-btn.ana{font-size:15px}',
        '.yz-a-araclar{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}',
        '.yz-a .yz-arac{display:flex!important;flex-direction:column!important;justify-content:center;align-items:center;gap:4px;min-height:64px;padding:8px 4px;font-size:11.5px;font-weight:700;color:var(--text-muted);text-align:center;line-height:1.15}.yz-a .yz-arac i{font-style:normal;font-size:19px}.yz-a .yz-arac span{white-space:normal}',
        '.yz-a .yz-arac.tv{color:var(--text-main)}',
        '.yz-tel-kartlar{display:none}.yz-sonuc-menu{display:flex!important;flex-direction:column;gap:8px;margin-top:10px}.yz-sonuc-menu .yz-btn{width:100%}',
        '@media (max-width:700px){.yz-tablo-genis,.yz-tablo-ipucu{display:none}.yz-tel-kartlar{display:flex;flex-direction:column;gap:8px}.yz-sonuc-ana{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.yz-sonuc-ana .yz-btn{min-height:52px;white-space:normal}}',
        '.yz-tel-kart{border:1px solid var(--border-color);border-radius:14px;background:var(--bg-main);overflow:hidden}.yz-tel-kart summary{display:grid;grid-template-columns:34px minmax(0,1fr) auto;gap:10px;align-items:center;min-height:68px;padding:8px 12px;cursor:pointer;list-style:none}.yz-tel-kart summary::-webkit-details-marker{display:none}',
        '.yz-tel-sira{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:16px;background:var(--bg-panel);font-variant-numeric:tabular-nums}.yz-tel-kart.p1 .yz-tel-sira{background:#d4a72c;color:#241a00}.yz-tel-kart.p2 .yz-tel-sira{background:#b8bfc9;color:#1b1f24}.yz-tel-kart.p3 .yz-tel-sira{background:#c47a3d;color:#241100}',
        '.yz-tel-ad{display:flex;flex-direction:column;gap:2px;min-width:0}.yz-tel-ad b{font-size:16px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yz-tel-ad small,.yz-tel-top small{font-size:12px;font-weight:600;color:var(--text-muted)}',
        '#yz-tv .yz-tel-kart{background:color-mix(in srgb,currentColor 5%,transparent);color:inherit;border-color:color-mix(in srgb,currentColor 20%,transparent)}#yz-tv .yz-tel-kart:not(.p1):not(.p2):not(.p3) .yz-tel-sira{background:color-mix(in srgb,currentColor 12%,transparent)}#yz-tv .yz-tel-ad small,#yz-tv .yz-tel-top small,#yz-tv .yz-tel-seri,#yz-tv .yz-tel-seri small{color:inherit}#yz-tv .yz-tel-seri{border-color:color-mix(in srgb,currentColor 20%,transparent)}', // v640: TV zemini açıkken kart koyu kalıyor, ad okunmuyordu
        '.yz-tel-top{display:flex;flex-direction:column;align-items:flex-end;gap:1px;font-variant-numeric:tabular-nums}.yz-tel-top b{font-size:26px;font-weight:800;line-height:1}',
        '.yz-tel-detay{display:flex;flex-direction:column;gap:10px;padding:0 12px 12px}.yz-tel-seriler{display:grid;grid-template-columns:repeat(auto-fill,minmax(50px,1fr));gap:6px}.yz-tel-seri{min-height:54px;border-radius:10px;border:1px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;cursor:pointer}.yz-tel-seri:disabled{opacity:.45;cursor:default}.yz-tel-seri.aktif{border-color:var(--accent-orange)}.yz-tel-seri small{font-size:11px;color:var(--text-muted)}.yz-tel-seri b{font-size:16px;font-weight:800;font-variant-numeric:tabular-nums}',
        '.yz-a-buyuk{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:12px}.yz-a-buyuk.uc{grid-template-columns:minmax(0,1fr) minmax(0,1fr) 48px}',
        '.yz-a .yz-buyuk-is{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;min-height:82px;padding:8px 4px;white-space:normal;text-align:center;font-size:15px;font-weight:800;line-height:1.15;color:var(--text-main);border-color:color-mix(in srgb,var(--accent-orange) 55%,var(--border-color));background:color-mix(in srgb,var(--accent-orange) 12%,var(--bg-panel))}',
        '.yz-a .yz-buyuk-is i{font-style:normal;font-size:24px;line-height:1.1}.yz-a .yz-buyuk-is small{font-size:11.5px;font-weight:600;color:var(--text-muted)}.yz-a .yz-seri-sil{padding:0;background:var(--bg-panel);border-color:var(--border-color)}',
        '.yz-a-ilerle .yz-son-uzat{grid-column:1/-1;order:3}',
        '.yz-kur-sp .yz-cip{min-height:48px;padding:0 18px;font-size:15px}.yz-kur-tumu{display:inline-flex;gap:8px}.yz-kur-tumu .yz-btn{min-height:44px;text-transform:none;letter-spacing:0}.yz-kur-ekle{width:100%}',
        '.yz-olcum-satir{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center;justify-content:center;margin:2px 0 8px;padding:8px 10px;border-radius:12px;border:1px solid var(--border-color);font-size:13px;font-variant-numeric:tabular-nums}.yz-olcum-satir small{font-size:11.5px;color:var(--text-muted)}',
        '.yz-a .yz-hedefler{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}',
        '@media (max-width:900px){.yz-a-grid{display:flex;flex-direction:column;align-items:stretch;gap:12px}.yz-a-sol{display:contents}.yz-a-sol>.yz-tur-bilgi{order:1}.yz-a-sol>.yz-sayac-kap{order:2}.yz-a-sag{order:3}.yz-a-sol>.yz-a-ilerle{order:4}.yz-a-sol>.yz-a-araclar{order:5;grid-template-columns:repeat(4,minmax(0,1fr))}}',
        '@media (max-width:480px){.yz-a-araclar{grid-template-columns:repeat(3,minmax(0,1fr))}.yz-a .yz-seri-no b{font-size:48px}}',
        '.yz-hedef{background:var(--bg-panel);border:1px solid var(--border-color);border-radius:16px;padding:10px;display:flex;flex-direction:column;gap:8px}',
        '.yz-hedef-no{font-size:11px;font-weight:900;letter-spacing:.14em;color:var(--text-muted)}.yz-hedef-sp{display:flex;flex-direction:column;gap:6px}',
        '.yz-sp{display:grid;grid-template-columns:auto 1fr auto;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;padding:10px 12px;min-height:60px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;cursor:pointer}',
        '.yz-sp-hedef{grid-row:1/3;display:inline-flex;align-items:center;justify-content:center;min-width:34px;height:34px;border-radius:10px;background:#0e7490;color:#fff;font-weight:900;font-size:13px}',
        '.yz-sp-ad{font-weight:800;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yz-sp-top{font-size:11.5px;color:var(--text-muted);font-variant-numeric:tabular-nums}',
        '.yz-sp-seri{grid-row:1/3;grid-column:3;font-size:22px;font-weight:900;font-variant-numeric:tabular-nums;color:var(--accent-orange)}',
        '.yz-sp.tamam{border-color:color-mix(in srgb,#22c55e 55%,transparent);background:color-mix(in srgb,#22c55e 9%,var(--bg-main))}.yz-sp.tamam .yz-sp-seri{color:#22c55e}',
        '.yz-tablo-kart{padding:10px}.yz-tablo-kap{overflow-x:auto}',
        '.yz-tablo{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;font-size:13px}',
        '.yz-tablo th{font-size:10.5px;font-weight:800;letter-spacing:.06em;color:var(--text-muted);padding:6px 4px;border-bottom:1px solid var(--border-color);text-align:center;white-space:nowrap}',
        '.yz-tablo td{padding:7px 4px;border-bottom:1px solid var(--border-color);text-align:center;white-space:nowrap}',
        '.yz-tablo .ad{text-align:left;font-weight:800;padding-left:8px}.yz-tablo th.ad{text-align:left}.yz-tablo .sira{font-weight:900;width:32px}.yz-tablo .hdf{color:var(--text-muted);font-weight:700}',
        '.yz-tablo .top{font-weight:900;font-size:1.15em}.yz-tablo .yari{color:#0891b2;font-weight:800}.yz-tablo td.s.bos{color:var(--border-color)}.yz-tablo .s.aktif{background:color-mix(in srgb,var(--accent-orange) 13%,transparent)}',
        '.yz-tablo td.tik{cursor:pointer}.yz-tablo td.tik:hover{outline:1px solid var(--accent-orange);outline-offset:-2px;border-radius:6px}',
        '.yz-tablo tr.p1 .sira{color:#eab308}.yz-tablo tr.p2 .sira{color:#94a3b8}.yz-tablo tr.p3 .sira{color:#c2410c}',
        '.yz-tablo .hr .yuk{color:#22c55e;font-weight:900}.yz-tablo .hr .dus{color:#ef4444;font-weight:900}',
        // giriş penceresi
        '.yz-an-btn{border:0;background:rgba(253,142,1,.14);border-radius:8px;padding:2px 6px;margin-left:4px;font-size:13px;cursor:pointer;vertical-align:middle;line-height:1.4}.yz-an-btn:hover{background:rgba(253,142,1,.3)}.yz-an-btn:focus-visible{outline:2px solid #fd8e01}',
        '.yz-giris-arka{position:fixed;inset:0;z-index:30800;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center;padding:10px}',
        '@media (min-width:700px){.yz-giris-arka{align-items:center}}',
        '.yz-akis{display:grid;gap:8px;padding:10px 12px;border-radius:14px;border:1px dashed var(--border-color);background:rgba(253,142,1,.06)}',
        '.yz-akis-bas{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;font-size:13px}.yz-akis-btn{display:flex;gap:6px;flex-wrap:wrap}',
        '.yz-akis-cip{display:flex;flex-wrap:wrap;gap:6px}.yz-akis-cip .yz-cip{min-height:38px}',
        '.yz-giris-tamam{text-align:left}.yz-tamam-btnlar{display:grid;gap:10px;margin:14px 0 8px}.yz-tamam-btnlar .yz-btn{min-height:52px;font-size:16px}',
        '.yz-giris{width:min(560px,100%);max-height:100%;overflow:auto;background:linear-gradient(var(--bg-panel),var(--bg-panel)),var(--bg-main,#14121c);color:var(--text-main);border:1px solid var(--border-color);border-radius:22px;padding:16px;display:flex;flex-direction:column;gap:12px;box-shadow:0 24px 60px rgba(0,0,0,.5)}',
        '.yz-giris-bas{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}.yz-giris-bas b{font-size:17px}',
        '.yz-oklar{display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.yz-ok-yer{display:grid;justify-items:center;gap:2px}.yz-ok-no{font-size:10.5px;font-weight:800;color:var(--text-muted);letter-spacing:.03em}.yz-ok.bos.sira{border-color:var(--accent-orange)!important;box-shadow:0 0 0 3px rgba(253,142,1,.25)}',
        '.yz-ok{height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:19px;aspect-ratio:1;margin:auto;width:100%;max-width:58px}',
        'button.yz-ok{position:relative;border:0;font-family:inherit;cursor:pointer;padding:0}button.yz-ok i{position:absolute;top:-3px;right:-3px;width:18px;height:18px;border-radius:50%;background:#111827;color:#fff;font:900 13px/18px system-ui,sans-serif;font-style:normal;border:2px solid #fff}button.yz-ok:focus-visible{outline:3px solid #fd8e01;outline-offset:2px}.yz-hedef-ok{cursor:pointer}',
        '.yz-ok.bos{border:2px dashed var(--border-color)}',
        '.yz-giris-top{display:flex;justify-content:space-between;font-size:14px;color:var(--text-muted)}.yz-giris-top b{font-size:22px;color:var(--text-main);font-variant-numeric:tabular-nums}',
        '.yz-tuslar{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}',
        '.yz-yon-giris{display:grid;gap:10px}.yz-yon-puanlar{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.yz-yon-puan{min-height:70px;font-size:30px;box-shadow:inset 0 -4px 0 rgba(0,0,0,.18),0 2px 6px rgba(0,0,0,.18);transition:transform .08s}.yz-yon-puan:active{transform:scale(.96)}.yz-yon-puan.secili{outline:4px solid var(--accent-orange);outline-offset:2px}',
        '.yz-yon-alt{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;align-items:center}',
        '.yz-yon-kutu{position:relative;border:2px dashed var(--border-color);border-radius:16px;padding:10px 10px 14px;display:grid;gap:8px;justify-items:center;transition:border-color .2s,background .2s}.yz-yon-kutu.bekliyor{border-color:var(--accent-orange);background:rgba(253,142,1,.08)}',
        '.yz-yon-bas{font-weight:800;font-size:15px}.yz-yon-bas b{font-size:22px}',
        '.yz-yon-ped{display:grid;grid-template-columns:repeat(3,58px);gap:6px}.yz-yon-b{height:54px;border-radius:12px;border:2px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;font-size:24px;cursor:pointer;touch-action:manipulation}.yz-yon-kutu.bekliyor .yz-yon-b{border-color:var(--accent-orange)}.yz-yon-b:disabled{opacity:.35;cursor:default}',
        '.yz-yon-sure{position:absolute;left:10px;right:10px;bottom:5px;height:4px;border-radius:2px;background:var(--accent-orange);transform-origin:left;animation:yzYonSure 1.5s linear forwards}@keyframes yzYonSure{to{transform:scaleX(0)}}',
        '.yz-parlak-kagit{cursor:pointer;touch-action:manipulation;border-radius:8px;transition:box-shadow .2s}.yz-parlak-kagit.bekliyor{box-shadow:0 0 0 4px var(--accent-orange),0 0 24px rgba(253,142,1,.55);animation:yzPkNabiz 1s ease-in-out infinite}@keyframes yzPkNabiz{50%{box-shadow:0 0 0 2px var(--accent-orange),0 0 10px rgba(253,142,1,.3)}}',
        '.yz-yon-alt.uclu{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}.yz-yon-alt.uclu .yz-parlak-kagit.uclu{height:min(500px,58vh)}',
        '.yz-uclu-ipucu{display:grid;gap:6px;justify-items:center;text-align:center}.yz-uclu-ok{font-size:20px}.yz-uclu-ipucu small{font-size:12px;color:var(--text-muted);max-width:26ch;line-height:1.35}',
        '.yz-yon-sure.uzun{animation-duration:2.5s}',
        '.yz-yon-kagit{display:grid;justify-items:center;gap:6px}.yz-parlak-kagit{width:min(100%,300px);height:auto;max-height:420px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.3))}.yz-parlak-kagit.uclu{width:auto;height:min(420px,52vh);max-width:100%}',
        '.yz-giris-bas>div:first-child{min-width:0;overflow-wrap:anywhere}@media (max-width:440px){.yz-giris-bas>div:last-child{flex-wrap:wrap;justify-content:flex-end}}',
        '.yz-yon-b2{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}.yz-yon-sol{display:grid;gap:10px}.yz-yon-sag{display:grid;gap:8px;justify-items:center;text-align:center}',
        '.yz-yon-b2 .yz-yon-kutu{display:flex;gap:6px;padding:0;border:0;background:none}.yz-yon-adim{flex:1;border-radius:12px;padding:8px 6px;background:var(--bg-main);border:1px solid var(--border-color);color:var(--text-muted);font-weight:800;font-size:13px;text-align:center;transition:background .2s,color .2s}.yz-yon-adim.aktif{background:var(--accent-orange);border-color:transparent;color:#2a1407}',
        '.yz-yon-b2 .yz-yon-puan{min-height:66px}.yz-yon-b2 .yz-parlak-kagit{width:min(100%,360px);max-height:none}.yz-yon-sure-kap{position:relative;width:min(100%,360px);height:6px;border-radius:3px;background:var(--bg-main);overflow:hidden}.yz-yon-sure-kap .yz-yon-sure{left:0;right:0;bottom:0;top:0;height:auto;animation-duration:2s}',
        '.yz-yv-ok{transform-box:view-box;transform-origin:0 0;animation:yzYvPatla .42s cubic-bezier(.2,1.6,.4,1) backwards;animation-delay:calc(var(--i) * 28ms)}@keyframes yzYvPatla{from{transform:scale(.15);opacity:0}}.yz-yv-halka{animation:yzYvParla 1s ease-in-out infinite alternate}@keyframes yzYvParla{from{fill-opacity:.1}to{fill-opacity:.32}}',
        '.yz-pk-ok{transform-box:fill-box;transform-origin:center}.yz-pk-ok.bekle{opacity:0}.yz-pk-ok.cik{animation:yzPkCik .4s cubic-bezier(.2,1.9,.4,1)}@keyframes yzPkCik{0%{transform:scale(0)}60%{transform:scale(1.35)}100%{transform:none}}',
        '.yz-parlak-kagit.yz-sars{animation:yzSars .38s ease-out}@keyframes yzSars{20%{transform:translate(2px,-1px) rotate(.6deg)}45%{transform:translate(-2px,1px) rotate(-.5deg)}70%{transform:translate(1px,0) rotate(.25deg)}}',
        '.yz-ok.yz-pop{animation:yzOkPop .5s cubic-bezier(.2,1.9,.4,1)}@keyframes yzOkPop{0%{transform:scale(.2) rotate(-25deg)}70%{transform:scale(1.18)}100%{transform:none}}',
        '@media (max-width:600px){.yz-yon-puanlar{grid-template-columns:repeat(4,minmax(0,1fr))}.yz-yon-alt,.yz-yon-b2{grid-template-columns:1fr}.yz-yon-puan{min-height:58px;font-size:24px}.yz-yon-b2 .yz-parlak-kagit{width:min(100%,300px)}}',
        '@media (prefers-reduced-motion:reduce){.yz-yon-sure{animation:none}}',
        '.yz-tus{min-height:62px;border-radius:16px;border:none;font:inherit;font-size:24px;font-weight:900;cursor:pointer;touch-action:manipulation}.yz-tus:disabled{opacity:.3;filter:saturate(.4)}',
        '.yz-r-sari{background:#fde047;color:#1a1a1a}.yz-r-kirmizi{background:#ef4444;color:#fff}.yz-r-mavi{background:#0ea5e9;color:#fff}.yz-r-siyah{background:#111827;color:#fff;box-shadow:inset 0 0 0 2px #4b5563}.yz-r-beyaz{background:#f8fafc;color:#111;box-shadow:inset 0 0 0 2px #cbd5e1}.yz-r-kacan{background:#475569;color:#fff}',
        '.yz-giris-alt{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.yz-giris-alt .yz-btn.ana{margin-left:auto}',
        // sonuç
        '.yz-podyum{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;align-items:end;max-width:720px;width:100%;margin:6px auto}',
        '.yz-pod{text-align:center;display:flex;flex-direction:column;gap:3px;align-items:center}.yz-pod-madalya{font-size:38px}.yz-pod-ad{font-weight:900;font-size:14px}.yz-pod-puan{font-size:30px;font-weight:900;font-variant-numeric:tabular-nums}',
        '.yz-pod-blok{width:100%;border-radius:12px 12px 0 0;margin-top:6px}.yz-pod.p1 .yz-pod-blok{height:90px;background:linear-gradient(#eab308,#a16207)}.yz-pod.p2 .yz-pod-blok{height:64px;background:linear-gradient(#cbd5e1,#64748b)}.yz-pod.p3 .yz-pod-blok{height:44px;background:linear-gradient(#fb923c,#9a3412)}',
        // 📺 TV — tek görsel dünya (tema bağımsız): gece laciverdi zemin, yarışma ışıkları, büyük rakamlar
        '.yz-tv{position:fixed;inset:0;z-index:31500;background:radial-gradient(1200px 600px at 85% -10%,#12325a 0%,transparent 60%),#050b16;color:#e8eef7;display:flex;flex-direction:column;padding:2.2vh 2.2vw;gap:1.6vh;font-variant-numeric:tabular-nums;overflow:hidden}',
        '.yz-tv-kapat{position:absolute;top:10px;left:10px;opacity:.15;background:#0f1d33;color:#fff;border:1px solid #29425f;border-radius:10px;padding:6px 12px;font:inherit;font-size:12px;cursor:pointer;z-index:2}.yz-tv-kapat:hover,.yz-tv-kapat:focus{opacity:1}',
        '.yz-tv-bas{display:grid;grid-template-columns:1fr auto auto;gap:2vw;align-items:stretch}',
        '.yz-tv-kimlik{display:flex;flex-direction:column;justify-content:center;border-left:.6vw solid #f59e0b;padding-left:1.4vw}',
        '.yz-tv-logo{font-size:1.5vw;font-weight:900;letter-spacing:.3em;color:#f59e0b}.yz-tv-ad{font-size:3.2vw;font-weight:900;letter-spacing:.02em;line-height:1.05}.yz-tv-alt{font-size:1.3vw;color:#8aa2c0;font-weight:600}',
        '.yz-tv-seri{display:flex;flex-direction:column;align-items:center;justify-content:center;background:#0d1a2e;border:1px solid #1d3354;border-radius:1.4vw;padding:1vh 2.2vw}',
        '.yz-tv-seri-et{font-size:1.1vw;font-weight:900;letter-spacing:.3em;color:#8aa2c0}.yz-tv-seri b{font-size:5.4vw;line-height:1;font-weight:900}.yz-tv-seri-top{font-size:1.6vw;color:#8aa2c0;font-weight:800}.yz-tv-bek{font-size:1vw;color:#8aa2c0;margin-top:.4vh}',
        '.yz-tv .yz-sayac{min-width:15vw;border-radius:1.4vw;padding:1vh 2vw}.yz-tv .yz-sayac-alt{font-size:1.2vw}.yz-tv .yz-sayac-sure{font-size:5.6vw}',
        '.yz-tv-tablo{flex:1;overflow:hidden;background:#08121f;border:1px solid #16263e;border-radius:1.2vw}',
        '.yz-tv .yz-tablo{font-size:calc(var(--yz-satir) * .42);color:#e8eef7}',
        '.yz-tv .yz-tablo th{font-size:calc(var(--yz-satir) * .24);color:#7d93b2;border-bottom:1px solid #1d3354;padding:.9vh .3vw;background:#0b1829;position:sticky;top:0}',
        '.yz-tv .yz-tablo td{height:var(--yz-satir);padding:0 .3vw;border-bottom:1px solid #12223a}',
        '.yz-tv .yz-tablo tbody tr:nth-child(even){background:#0a1728}',
        '.yz-tv .yz-tablo .ad{font-size:1.08em;padding-left:1vw}.yz-tv .yz-tablo .top{font-size:1.35em;color:#fff;background:#0f2440}.yz-tv .yz-tablo td.s.bos{color:#23364f}',
        '.yz-tv .yz-tablo .s.aktif{background:rgba(245,158,11,.14);color:#fbbf24;font-weight:900}.yz-tv .yz-tablo th.s.aktif{color:#fbbf24}',
        '.yz-tv .yz-tablo .yari{color:#38bdf8}.yz-tv .yz-tablo .hdf{color:#7d93b2}.yz-tv .yz-tablo .on,.yz-tv .yz-tablo .x{color:#9fb3cf}',
        '.yz-tv .yz-tablo tr.p1 td.sira{color:#0b0b0b;background:#fbbf24}.yz-tv .yz-tablo tr.p2 td.sira{color:#0b0b0b;background:#cbd5e1}.yz-tv .yz-tablo tr.p3 td.sira{color:#fff;background:#c2410c}',
        '.yz-tv .yz-tablo tr.yeni td{animation:yzYeni 4s ease-out}',
        '@keyframes yzYeni{0%{background:rgba(34,197,94,.45)}100%{background:transparent}}',
        '.yz-tv-bos{margin:auto;text-align:center;display:flex;flex-direction:column;gap:1.4vh;font-size:3vw;font-weight:900}.yz-tv-bos small{font-size:1.4vw;color:#8aa2c0;font-weight:600}',
        '@media (prefers-reduced-motion:reduce){.yz-tv .yz-tablo tr.yeni td{animation:none;background:rgba(34,197,94,.25)}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ---------------------------------------------------------------- 📺 TV — Takım & Düello (2026-10-02)
// Kullanıcı: "Sıralama Turu'ndaki gibi PC'den televizyona eleme ağacı ve canlı maç (set puanları, kimin attığı,
// kazanan)". Motor app.js'te (_kmTakimlar / _kmYarismaBracketMaclar / kmYarismaMacSonucDegerlendir) — burada
// SADECE okunur; değerler ortak ders senkronuyla (kurulum paketi) ve seri yayınıyla (turnuvaDB) canlı gelir, ekran
// 1.2 sn'de bir yeniden hesaplanıp yalnızca değişince çizilir. TV'den skor girişi motorun kendi kayıt yolundan
// (kmYarismaSeriKaydet) geçer — eleme ilerlemesi / kazanan seçimi aynen çalışır.
const YZ_TK_TV_BTN = '<button class="yz-btn tv" onclick="yzTkTvAc()">📺 TV ekranı</button>';
let _yzTk = { poll: null, imza: '', sayim: {}, son: null, kilit: null, giris: null };
function yzTkTvAc() {
    yzCssYukle(); yzTkCssYukle(); yzTv2Css();
    document.body.classList.add('yz-tv-acik'); document.documentElement.classList.add('yz-tv-kok');
    let el = document.getElementById('yz-tk-tv');
    if (!el) {
        el = document.createElement('div'); el.id = 'yz-tk-tv'; el.className = 'yz-tv yz-tk'; document.body.appendChild(el);
        // Tam ekran SAYFAYA verilir (TV kutusuna değil) — yoksa skor girişi penceresi üstüne çıkamaz (bkz. yzTvAc).
        try { let kok = document.documentElement; if (kok.requestFullscreen && !document.fullscreenElement) kok.requestFullscreen().catch(function () {}); } catch (e) {}
        try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function (l) { _yzTk.kilit = l; }).catch(function () {}); } catch (e) {}
        document.addEventListener('keydown', yzTkTus, true);
    }
    _yzTk.imza = ''; _yzTk.sayim = {}; _yzTk.son = null;
    yzTkCiz();
    clearInterval(_yzTk.poll); _yzTk.poll = setInterval(yzTkCiz, 1200);
}
function yzTkTvKapat() {
    clearInterval(_yzTk.poll); _yzTk.poll = null; yzTkGirisKapat();
    let el = document.getElementById('yz-tk-tv'); if (el) el.remove();
    if (!_yz.tv) { document.body.classList.remove('yz-tv-acik'); document.documentElement.classList.remove('yz-tv-kok'); }
    try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {}
    try { if (_yzTk.kilit) { _yzTk.kilit.release(); _yzTk.kilit = null; } } catch (e) {}
    document.removeEventListener('keydown', yzTkTus, true);
}
function yzTkTus(e) {
    if (e.key !== 'Escape' || !document.getElementById('yz-tk-tv')) return;
    e.preventDefault(); if (_yzTk.giris) yzTkGirisKapat(); else yzTkTvKapat();
}
// Bir tarafın her sporcusunun BU maçtaki serileri. snap: maç başlangıç anlık görüntüsü ({'g|ad': {seriSayisi}}).
// bracketMi: görüntüde olmayan sporcunun maçta serisi yok sayılır (motordaki _kmYarismaBracketMacTurBazliPuanlar ile aynı).
function yzTkUyeler(t, snap, bracketMi) {
    return (t.uyeler || []).map(function (u) {
        let sp = turnuvaDB[u.g] && turnuvaDB[u.g][u.ad], tum = (sp && sp.seriler) || [];
        let baz = snap && snap[u.g + '|' + u.ad];
        let n = baz && typeof baz === 'object' ? (baz.seriSayisi || 0) : (bracketMi ? tum.length : 0);
        return { k: u.g + '|' + u.ad, ad: u.ad, seriler: tum.slice(n).map(function (s) { return s.puan || 0; }) };
    });
}
function yzTkVeri() {
    let v = { mod: 'bos', taraflar: [], deg: null, mac: null, sampiyon: null, maclar: _kmYarismaBracketMaclar || [] };
    if (_kmRakipTipi === 'hayali') { v.mod = 'hayali'; return v; }
    if (_kmYarismaBracketGorunum === 'agac' && v.maclar.length) {
        v.mod = 'agac';
        let sonTur = v.maclar.filter(function (m) { return m.tur === _kmYarismaBracketToplamTur; });
        if (sonTur.length === 1 && sonTur[0].durum === 'bitti') v.sampiyon = _kmTakimlar[sonTur[0].kazananIdx] || null;
        let m = v.maclar.filter(function (x) { return x.durum === 'devam' && !x.isBye; }).sort(function (a, b) { return a.tur - b.tur; })[0];
        if (m && _kmTakimlar[m.aIdx] && _kmTakimlar[m.bIdx]) {
            v.mac = m;
            v.taraflar = [['a', m.aIdx], ['b', m.bIdx]].map(function (x) { let t = _kmTakimlar[x[1]]; return { t: t, idx: x[1], turlar: _kmYarismaBracketMacTurBazliPuanlar(m, x[0]), uyeler: yzTkUyeler(t, m.baslangicPuan, true) }; });
        }
    } else if (_kmYarismaAktif) {
        v.mod = 'mac';
        v.taraflar = _kmYarismaAktifTakimlar().map(function (t) { return { t: t, idx: _kmTakimlar.indexOf(t), turlar: _kmYarismaTurBazliPuanlar(t), uyeler: yzTkUyeler(t, _kmYarismaBaslangicPuan, false) }; });
    } else if (_kmYarismaBracketGorunum === 'eslestirme' || _kmYarismaBracketGorunum === 'siralama') v.mod = 'hazirlik';
    if (v.taraflar.length >= 2) { try { v.deg = kmYarismaMacSonucDegerlendir(v.taraflar); } catch (e) {} }
    if (v.taraflar.length > 2) v.setSonuc = v.deg ? v.deg.setSonuc : _kmYarismaSetPuanlariHesapla(v.taraflar.map(function (x) { return x.turlar; }));
    return v;
}
function yzTkOkSayisi(k, d) {
    if (d && d.durum === 'shootoff') return 1;
    let n = typeof _kmYarismaOkSayisi !== 'undefined' ? _kmYarismaOkSayisi : 0;
    return n === 3 || n === 6 ? n : ((k && k.okSayisi) || 3);
}
function yzTkKuralYazi(k) {
    if (!k) return '';
    if (k.hedefTip === 'toplam') return 'toplam ' + k.hedefPuan + ' puana ilk ulaşan kazanır';
    if (k.hedefTip === 'tur') return k.hedefTur + ' tur antrenman maçı';
    if (k.cokTaraf) return '🤝 hep birlikte · ' + k.maxSet + ' set · sette en yüksek takım 2, eşitse 1 puan';
    return 'set sistemi · ' + k.okSayisi + ' ok/set · ' + k.hedefSetPuani + ' set puanı alan kazanır';
}
function yzTkCiz() {
    let el = document.getElementById('yz-tk-tv'); if (!el) return;
    let v = yzTkVeri(), simdi = Date.now();
    // "Kim attı": bir sporcunun maçtaki seri sayısı arttıysa son atan odur — birkaç saniye vurgulanır.
    v.taraflar.forEach(function (x) {
        x.uyeler.forEach(function (u) {
            let n = u.seriler.length, e = _yzTk.sayim[u.k];
            if (e != null && n > e) _yzTk.son = { k: u.k, ad: u.ad, puan: u.seriler[n - 1], renk: x.t.renk, z: simdi };
            _yzTk.sayim[u.k] = n;
        });
    });
    let son = _yzTk.son && simdi - _yzTk.son.z < 6000 ? _yzTk.son : null;
    let html = yzTkHTML(v, son);
    if (html === _yzTk.imza) return;
    _yzTk.imza = html; el.innerHTML = html; yzTkSayacGuncelle();
}
function yzTkSonAtanHTML(son) {
    return son ? '<span>🎯 <b style="color:' + son.renk + '">' + esc(son.ad) + '</b> attı: <b>' + son.puan + '</b></span>' : '<span class="yz-alt">Sporcuya dokun → skor gir</span>';
}
function yzTkHTML(v, son) {
    let kapat = '<button class="yz-tv-kapat" onclick="yzTkTvKapat()">✕ Kapat</button>';
    let bos = function (b, a) { return kapat + '<div class="yz-tv-bos"><div class="yz-tv-logo">DAĞ S.K.</div><div>' + b + '</div><small>' + a + '</small></div>'; };
    if (v.mod === 'hayali') return bos('Hayali rakip maçı', 'TV ekranı gerçek takım ve düello maçları içindir.');
    if (v.mod === 'hazirlik') return bos('Eşleşmeler hazırlanıyor', 'Turnuva başlayınca eleme ağacı ve canlı maç burada görünür.');
    if (v.mod === 'bos') {
        let g = (typeof _kmYarismaGecmisi !== 'undefined' && _kmYarismaGecmisi[0] && _kmYarismaGecmisi[0].tarih === bugunISO()) ? _kmYarismaGecmisi[0] : null;
        return bos('Maç henüz başlamadı', g && g.kazananAd ? 'Son maç: ' + esc(g.kazananAd) + (g.kazananAd !== 'Berabere' ? ' kazandı' : '') : 'Tablette Yarışma → Takım & Düello → başlat');
    }
    let k = v.deg ? v.deg.kural : (v.taraflar.length ? kmYarismaMacKuralSecimi(v.taraflar.slice(0, 2)) : null);
    let turAd = v.mac ? _kmYarismaTurAdi(v.mac.tur, _kmYarismaBracketToplamTur) : '';
    let duelloMu = v.taraflar.length > 0 && v.taraflar.every(function (x) { return (x.t.uyeler || []).length === 1; });
    let bas = kapat + '<div class="yz-tv-bas"><div class="yz-tv-kimlik"><div class="yz-tv-logo">DAĞ S.K.</div><div class="yz-tv-ad">' + (duelloMu ? 'DÜELLO' : 'TAKIM MAÇI') + (v.mod === 'agac' ? ' · ELEME' : '') + '</div><div class="yz-tv-alt">' + yzTkKuralYazi(k) + '</div></div>'
        + '<div class="yz-tv-seri"><span class="yz-tv-seri-et">' + (v.sampiyon ? 'TURNUVA' : 'CANLI') + '</span><b style="font-size:2.6vw">' + (v.sampiyon ? 'BİTTİ' : esc(turAd || 'MAÇ')) + '</b></div>'
        + (v.sampiyon ? '' : yzTkSayacHTML('yz-tk-tv-sayac')) + '</div>';
    let govde = '';
    if (v.sampiyon) govde += '<div class="yz-tk-sampiyon" style="--tr:' + v.sampiyon.renk + '"><span>🏆</span><div><small>ŞAMPİYON</small><b><span class="ik">' + kmYarismaIkonSvg(_kmTakimIkonAl(v.sampiyon, _kmTakimlar.indexOf(v.sampiyon)), 20) + '</span> ' + esc(v.sampiyon.ad) + '</b></div></div>';
    if (v.taraflar.length === 2) govde += yzTkCanliHTML(v, k, son);
    else if (v.taraflar.length > 2) govde += yzTkCokluHTML(v, son);
    if (v.mod === 'agac') { let enCok = 0; v.maclar.forEach(function (m) { enCok = Math.max(enCok, v.maclar.filter(function (x) { return x.tur === m.tur; }).length); }); govde += '<div class="yz-tk-agac' + (enCok > 4 ? ' sik' : '') + '">' + yzTkAgacHTML(v) + '</div>'; }
    return bas + '<div class="yz-tk-govde' + (v.mod === 'agac' && v.taraflar.length === 2 ? ' iki' : '') + '">' + govde + '</div>';
}
function yzTkUyeHTML(u, son, okSay) {
    let top = u.seriler.reduce(function (a, b) { return a + b; }, 0);
    let seri = u.seriler.slice(-6).map(function (p, i, d) { return i === d.length - 1 ? '<b>' + p + '</b>' : String(p); }).join(' · ');
    return '<button class="yz-tk-uye' + (son && son.k === u.k ? ' yeni' : '') + '" onclick="yzTkGirisAc(\'' + yzEnc(u.k) + '\',' + okSay + ')" title="Skor gir"><span class="ad">' + esc(yzKisaAd(u.ad)) + '</span><span class="sr">' + (seri || '—') + '</span><span class="top">' + top + '</span></button>';
}
function yzTkCanliHTML(v, k, son) {
    let d = v.deg, setMod = !k || k.hedefTip === 'set', a = v.taraflar[0], b = v.taraflar[1];
    let toplam = function (x) { return x.turlar.reduce(function (p, q) { return p + q; }, 0); };
    let buyuk = setMod && d ? d.setSonuc.setPuanlari : [toplam(a), toplam(b)];
    let kaz = d && d.durum === 'bitti' ? d.kazananIdx : null, okSay = yzTkOkSayisi(k, d);
    let taraf = function (x, i) {
        return '<div class="yz-tk-taraf' + (kaz === i ? ' kaz' : kaz != null ? ' kay' : '') + '" style="--tr:' + x.t.renk + '">'
            + '<div class="yz-tk-kim"><span class="ik">' + kmYarismaIkonSvg(_kmTakimIkonAl(x.t, x.idx), 20) + '</span><span class="ad">' + esc(x.t.ad) + '</span></div>'
            + '<div class="yz-tk-puan">' + buyuk[i] + '</div>'
            + '<div class="yz-tk-uyeler">' + x.uyeler.map(function (u) { return yzTkUyeHTML(u, son, okSay); }).join('') + '</div></div>';
    };
    let maxTur = Math.max(a.turlar.length, b.turlar.length), sutun = Math.max(maxTur, setMod && k ? Math.min(k.maxSet, 5) : 0, 1), setler = '';
    for (let i = 0; i < sutun; i++) {
        let pa = a.turlar[i], pb = b.turlar[i], ek = k && setMod && i >= k.maxSet;
        let c = pa != null && pb != null ? (pa > pb ? 'a' : pb > pa ? 'b' : 'e') : '';
        setler += '<div class="yz-tk-set ' + c + '"><small>' + (ek ? 'EK ATIŞ' : (i + 1) + (setMod ? '. SET' : '. TUR')) + '</small><span style="--tr:' + a.t.renk + '">' + (pa != null ? pa : '·') + '</span><span style="--tr:' + b.t.renk + '">' + (pb != null ? pb : '·') + '</span></div>';
    }
    let durum = kaz != null ? '<b style="color:' + v.taraflar[kaz].t.renk + '">🏆 ' + esc(v.taraflar[kaz].t.ad) + ' KAZANDI</b>'
        : d && d.durum === 'shootoff' ? '<b class="yz-tk-ek">🎯 EK ATIŞ — tek ok, yüksek puan kazanır</b>'
        : yzTkSonAtanHTML(son);
    return '<div class="yz-tk-canli">' + taraf(a, 0) + '<div class="yz-tk-vs">' + (setMod ? 'SET<br>PUANI' : 'TOPLAM') + '</div>' + taraf(b, 1) + '</div>'
        + '<div class="yz-tk-setler">' + setler + '</div><div class="yz-tk-durum">' + yzTkTopluBtn(v, 'yz-tk-toplu') + durum + '</div>';
}
function yzTkCokluHTML(v, son) {
    // v417 🤝 Hep birlikte: büyük sayı = SET PUANI (sette en yüksek 2, eşit 1), altında toplam; setler tablosu; kazanan / ek atış.
    let d = v.deg, k = d ? d.kural : null, sp = v.setSonuc ? v.setSonuc.setPuanlari : [];
    let okSay = yzTkOkSayisi(k || kmYarismaMacKuralSecimi(v.taraflar), d);
    let kaz = d && d.durum === 'bitti' ? d.kazananIdx : null, ekler = d && d.durum === 'shootoff' ? d.ekAtisanlar || [] : [];
    let kartlar = '<div class="yz-tk-coklu">' + v.taraflar.map(function (x, i) {
        let top = x.turlar.reduce(function (p, q) { return p + q; }, 0);
        return '<div class="yz-tk-taraf' + (kaz === i ? ' kaz' : kaz != null ? ' kay' : '') + (ekler.indexOf(i) >= 0 ? ' ek' : '') + '" style="--tr:' + x.t.renk + '"><div class="yz-tk-kim"><span class="ik">' + kmYarismaIkonSvg(_kmTakimIkonAl(x.t, x.idx), 20) + '</span><span class="ad">' + esc(x.t.ad) + '</span></div>'
            + '<div class="yz-tk-puan">' + (sp[i] || 0) + '<small>PUAN · ' + top + ' toplam</small></div><div class="yz-tk-uyeler">' + x.uyeler.map(function (u) { return yzTkUyeHTML(u, son, okSay); }).join('') + '</div></div>';
    }).join('') + '</div>';
    let setler = '';
    if (k && k.cokTaraf) {
        let tamam = d.tamamTur || [], n = Math.max(k.maxSet, Math.max.apply(null, v.taraflar.map(function (x) { return x.turlar.length; })));
        for (let s = 0; s < n; s++) {
            let ek = s >= k.maxSet, kapandi = !ek && s < d.setSonuc.tamamlananSet, p = v.taraflar.map(function (x) { return x.turlar[s]; });
            let m = kapandi ? Math.max.apply(null, p) : null, es = kapandi ? p.filter(function (q) { return q === m; }).length : 0;
            setler += '<div class="yz-tk-set yz-tk-set-c"><small>' + (ek ? 'EK ATIŞ' : (s + 1) + '. SET') + '</small>' + v.taraflar.map(function (x, i) {
                let q = p[i], al = kapandi && q === m ? (es > 1 ? '+1' : '+2') : '';
                return '<span style="--tr:' + x.t.renk + (tamam[i] > s ? '' : ';opacity:.45') + '">' + (q != null ? q : '·') + (al ? '<em>' + al + '</em>' : '') + '</span>';
            }).join('') + '</div>';
        }
    }
    let durum = kaz != null ? '<b style="color:' + v.taraflar[kaz].t.renk + '">🏆 ' + esc(v.taraflar[kaz].t.ad) + ' KAZANDI</b>'
        : ekler.length ? '<b class="yz-tk-ek">🎯 EŞİTLİK — EK ATIŞ: ' + ekler.map(function (i) { return esc(v.taraflar[i].t.ad); }).join(' · ') + ' (her sporcu 1 ok)</b>'
        : yzTkSonAtanHTML(son);
    return kartlar + (setler ? '<div class="yz-tk-setler">' + setler + '</div>' : '') + '<div class="yz-tk-durum">' + yzTkTopluBtn(v, 'yz-tk-toplu') + durum + '</div>';
}
function yzTkAgacHTML(v) {
    let turSay = Math.max(_kmYarismaBracketToplamTur || 1, v.maclar.length ? Math.max.apply(null, v.maclar.map(function (m) { return m.tur; })) : 1), kol = '';
    let ad = function (idx) { let t = _kmTakimlar[idx]; return t ? '<span class="ik">' + kmYarismaIkonSvg(_kmTakimIkonAl(t, idx), 20) + '</span>' + esc(t.ad) : '<span class="yz-alt">—</span>'; };
    for (let tur = 1; tur <= turSay; tur++) {
        let ms = v.maclar.filter(function (m) { return m.tur === tur; });
        kol += '<div class="yz-tk-kol"><div class="yz-br-tur">' + esc(_kmYarismaTurAdi(tur, _kmYarismaBracketToplamTur)) + '</div>'
            + (ms.length ? ms.map(function (m) {
                let canli = v.mac && v.mac.id === m.id;
                let s = function (idx) { let t = _kmTakimlar[idx]; return '<div class="yz-tk-bs' + (m.durum === 'bitti' && m.kazananIdx === idx ? ' kaz' : m.durum === 'bitti' ? ' kay' : '') + '" style="--tr:' + (t ? t.renk : '#334155') + '">' + ad(idx) + '</div>'; };
                return '<div class="yz-tk-bm' + (canli ? ' canli' : '') + '">' + (canli ? '<span class="yz-tk-canli-et">CANLI</span>' : '') + s(m.aIdx) + (m.isBye ? '<div class="yz-tk-bs kay" style="--tr:#334155"><span class="yz-alt">bay geçti</span></div>' : s(m.bIdx)) + '</div>';
            }).join('') : new Array(Math.max(1, Math.ceil(v.maclar.filter(function (m) { return m.tur === 1; }).length / Math.pow(2, tur - 1)))).fill('<div class="yz-tk-bm"><div class="yz-tk-bs kay" style="--tr:#334155">—</div><div class="yz-tk-bs kay" style="--tr:#334155">—</div></div>').join(''))
            + '</div>';
    }
    return kol;
}
// ---- TV'den skor girişi: sporcuya dokun → okları gir → kaydet. Kayıt motorun kendi yolundan (kmYarismaSeriKaydet).
function yzTkGirisAc(kEnc, okSay) {
    _yzTk.giris = { k: decodeURIComponent(kEnc), okSay: [1, 3, 6].indexOf(okSay) >= 0 ? okSay : 3, oklar: [] };
    yzTkGirisCiz();
}
function yzTkGirisKapat() { _yzTk.giris = null; let g = document.getElementById('yz-tk-giris'); if (g) g.remove(); }
function yzTkGirisCiz() {
    let g = _yzTk.giris; if (!g) { yzTkGirisKapat(); return; }
    let el = document.getElementById('yz-tk-giris');
    if (!el) { el = document.createElement('div'); el.id = 'yz-tk-giris'; el.className = 'yz-tk-giris'; el.onclick = function (e) { if (e.target === el) yzTkGirisKapat(); }; document.body.appendChild(el); }
    let top = g.oklar.reduce(function (a, p) { return a + (YZ_DEGER[p] || 0); }, 0), tamam = g.oklar.length >= g.okSay;
    let kutu = ''; for (let i = 0; i < g.okSay; i++) { let p = g.oklar[i]; kutu += '<span class="yz-tk-ok ' + (p ? yzOkRenk(p) : '') + '">' + (p || '') + '</span>'; }
    el.innerHTML = '<div class="yz-tk-giris-ic" role="dialog" aria-label="Skor gir"><div class="yz-tk-giris-bas"><b>' + esc(yzKAd(g.k)) + '</b><span>' + g.oklar.length + '/' + g.okSay + ' ok · ' + top + '</span></div>'
        + '<div class="yz-tk-oksec">' + [1, 3, 6].map(function (n) { return '<button class="yz-tv-k' + (g.okSay === n ? ' ana' : '') + '" onclick="yzTkOkSayiSec(' + n + ')">' + n + ' ok' + (n === 1 ? ' (ek atış)' : '') + '</button>'; }).join('') + '</div>'
        + '<div class="yz-tk-oklar">' + kutu + '</div>'
        + '<div class="yz-tk-pad">' + YZ_DEGERLER.map(function (p) { return '<button class="' + yzOkRenk(p) + '" onclick="yzTkOk(\'' + p + '\')"' + (tamam ? ' disabled' : '') + '>' + p + '</button>'; }).join('') + '</div>'
        + '<div class="yz-tk-giris-alt"><button class="yz-tv-k" onclick="yzTkGirisKapat()">Vazgeç</button><button class="yz-tv-k" onclick="yzTkOkSil()"' + (g.oklar.length ? '' : ' disabled') + '>⌫ Sil</button><button class="yz-tv-k yesil" onclick="yzTkGirisKaydet()"' + (tamam ? '' : ' disabled') + '>✓ Kaydet · ' + top + '</button></div></div>';
}
function yzTkOkSayiSec(n) { let g = _yzTk.giris; if (!g) return; g.okSay = n; g.oklar = g.oklar.slice(0, n); yzTkGirisCiz(); }
function yzTkOk(p) { let g = _yzTk.giris; if (!g || g.oklar.length >= g.okSay) return; g.oklar.push(p); yzTkGirisCiz(); }
function yzTkOkSil() { let g = _yzTk.giris; if (!g) return; g.oklar.pop(); yzTkGirisCiz(); }
function yzTkGirisKaydet() {
    let g = _yzTk.giris; if (!g || g.oklar.length < g.okSay) return;
    _kmYarismaAktifSporcuKey = g.k; _kmYarismaOkSayisi = g.okSay; _kmYarismaSeriGirisleri = g.oklar.slice();
    yzTkGirisKapat();
    kmYarismaSeriKaydet();
    _yzTk.imza = ''; setTimeout(yzTkCiz, 50);
}
function yzTkCssYukle() {
    if (document.getElementById('yz-tk-css')) return;
    let st = document.createElement('style'); st.id = 'yz-tk-css';
    st.textContent = [
        '.yz-tk-govde{flex:1;min-height:0;display:flex;flex-direction:column;gap:1.6vh}',
        '.yz-tk-canli{display:grid;grid-template-columns:1fr auto 1fr;gap:1.6vw;align-items:stretch}',
        '.yz-tk-taraf{background:#0d1a2e;border:2px solid var(--tr);border-radius:1.4vw;padding:1.6vh 1.6vw;display:flex;flex-direction:column;gap:1vh;min-width:0}',
        '.yz-tk-taraf.kaz{background:color-mix(in srgb,var(--tr) 22%,#0d1a2e)}.yz-tk-taraf.kay{opacity:.55}',
        '.yz-tk-kim{display:flex;align-items:center;gap:.8vw;font-size:2.4vw;font-weight:900;min-width:0}.yz-tk-kim .ad{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tr)}',
        '.yz-tk-puan{font-size:8vw;font-weight:900;line-height:.95;color:#fff;display:flex;align-items:baseline;gap:1vw}.yz-tk-puan small{font-size:1.4vw;color:#8aa2c0;font-weight:800}',
        '.yz-tk-uyeler{display:flex;flex-direction:column;gap:.6vh}',
        '.yz-tk-uye{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:1vw;align-items:center;background:#08121f;border:1px solid #1d3354;border-radius:.8vw;padding:.8vh 1vw;color:#e8eef7;font:inherit;font-size:max(13px,1.5vw);font-weight:800;text-align:left;cursor:pointer}',
        '.yz-tk-uye:hover,.yz-tk-uye:focus-visible{border-color:#fbbf24;outline:none}.yz-tk-uye .ad{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yz-tk-uye .sr{color:#8aa2c0;font-size:max(12px,1.25vw)}.yz-tk-uye .sr b{color:#fff}.yz-tk-uye .top{color:#fbbf24;min-width:3vw;text-align:right}',
        '.yz-tk-uye.yeni{border-color:#22c55e;background:rgba(34,197,94,.16);animation:yzTkYeni 1.2s ease-out}',
        '@keyframes yzTkYeni{0%{transform:scale(1.04)}100%{transform:none}}',
        '.yz-tk-vs{align-self:center;text-align:center;font-size:1.1vw;font-weight:900;letter-spacing:.2em;color:#7d93b2}',
        '.yz-tk-setler{display:flex;gap:.8vw;justify-content:center;flex-wrap:wrap}',
        '.yz-tk-set{display:flex;flex-direction:column;align-items:center;gap:.2vh;min-width:6vw;background:#08121f;border:1px solid #16263e;border-radius:.8vw;padding:.6vh .6vw;font-size:2vw;font-weight:900;color:#8aa2c0}',
        '.yz-tk-set small{font-size:max(10px,.85vw);letter-spacing:.12em;color:#7d93b2}.yz-tk-set.a span:nth-of-type(1),.yz-tk-set.b span:nth-of-type(2){color:var(--tr)}.yz-tk-set.e span{color:#e8eef7}',
        '.yz-tk-toplu{font:inherit;font-size:max(15px,1.4vw);font-weight:900;color:#14161c;background:#fbbf24;border:0;border-radius:.9vw;padding:1vh 1.6vw;min-height:44px;cursor:pointer;white-space:nowrap}',
        '.yz-tk-durum{display:flex;align-items:center;justify-content:center;gap:1.6vw;flex-wrap:wrap;text-align:center;font-size:2vw;font-weight:800;min-height:3vh}.yz-tk-ek{color:#f97316}',
        '.yz-tk-coklu{display:grid;grid-template-columns:repeat(auto-fit,minmax(20vw,1fr));gap:1.4vw}.yz-tk-coklu .yz-tk-puan{font-size:6vw}',
        '.yz-tk-coklu .yz-tk-puan small{display:block;font-size:max(11px,1.1vw);font-weight:800;color:#8aa2c0;letter-spacing:.06em}.yz-tk-taraf.ek{box-shadow:0 0 0 .3vw #facc15}',
        '.yz-tk-set.yz-tk-set-c span{color:#e8eef7}.yz-tk-set-c span em{font-style:normal;font-size:max(10px,.9vw);color:var(--tr);margin-left:.3vw}',
        '.yz-tk-sampiyon{display:flex;align-items:center;justify-content:center;gap:1.4vw;padding:1.6vh 2vw;border-radius:1.4vw;border:2px solid var(--tr);background:linear-gradient(90deg,color-mix(in srgb,var(--tr) 30%,#0d1a2e),#0d1a2e)}',
        '.yz-tk-sampiyon>span{font-size:5vw}.yz-tk-sampiyon small{display:block;font-size:1.2vw;letter-spacing:.3em;color:#fbbf24;font-weight:900}.yz-tk-sampiyon b{font-size:3.6vw;color:#fff}',
        '.yz-tk-agac{flex:1;min-height:0;display:flex;gap:1.2vw;background:#08121f;border:1px solid #16263e;border-radius:1.2vw;padding:1.4vh 1vw;overflow:hidden}',
        '.yz-tk-govde.iki .yz-tk-agac{flex:1 1 0}.yz-tk-govde.iki .yz-tk-puan{font-size:6.4vw}.yz-tk-govde.iki .yz-tk-bs{font-size:max(11px,1vw);padding:.35vh .7vw}.yz-tk-govde.iki .yz-tk-kol{gap:.5vh}',
        '.yz-tk-agac.sik .yz-tk-bs{font-size:max(10px,.8vw);padding:.2vh .6vw}.yz-tk-agac.sik .yz-tk-kol{gap:.3vh}',
        '.yz-tk .ik{display:inline-flex;align-items:center;flex-shrink:0}.yz-tk .ik svg{width:1em;height:1em}',
        '.yz-tk-kol{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:space-around;gap:1vh}.yz-tk-kol .yz-br-tur{text-align:center;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:#7d93b2;font-size:.9vw}',
        '.yz-tk-bm{flex-shrink:0;position:relative;background:#0b1829;border:1px solid #1d3354;border-radius:.8vw;overflow:hidden}.yz-tk-bm.canli{border-color:#22c55e;box-shadow:0 0 0 .25vw rgba(34,197,94,.25)}',
        '.yz-tk-bs{display:flex;align-items:center;gap:.6vw;padding:.6vh .8vw;font-size:max(12px,1.2vw);font-weight:800;border-left:.35vw solid var(--tr);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yz-tk-bs+.yz-tk-bs{border-top:1px solid #1d3354}',
        '.yz-tk-bs.kaz{color:#22c55e}.yz-tk-bs.kay{color:#64748b}',
        '.yz-tk-canli-et{position:absolute;top:.3vh;right:.4vw;font-size:max(9px,.75vw);font-weight:900;letter-spacing:.15em;color:#22c55e}',
        '.yz-tk-giris{position:fixed;inset:0;z-index:32000;background:rgba(2,6,14,.72);display:flex;align-items:center;justify-content:center;padding:16px}',
        '.yz-tk-giris-ic{background:#0d1a2e;border:1px solid #29425f;border-radius:18px;padding:18px;width:min(560px,100%);display:flex;flex-direction:column;gap:14px;color:#e8eef7}',
        '.yz-tk-giris-bas{display:flex;justify-content:space-between;align-items:baseline;gap:10px;font-size:20px}.yz-tk-giris-bas span{color:#fbbf24;font-weight:800;font-size:15px}',
        '.yz-tk-oksec{display:flex;gap:6px;justify-content:center}.yz-tk-oksec .yz-tv-k{font-size:13px;padding:6px 12px}',
        '.yz-tk-oklar{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.yz-tk-ok{width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:18px}.yz-tk-ok:not([class*="yz-r-"]){background:#08121f;border:2px dashed #29425f}',
        '.yz-tk-pad{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.yz-tk-pad button{border:0;border-radius:12px;min-height:56px;font:inherit;font-size:20px;font-weight:900;cursor:pointer}.yz-tk-pad button:disabled{opacity:.35;cursor:default}',
        '.yz-tk-giris-alt{display:flex;gap:8px;justify-content:flex-end}.yz-tk-giris-alt .yz-tv-k{font-size:15px;padding:10px 16px}.yz-tk-giris-alt .yz-tv-k:disabled{opacity:.4;cursor:default}',
        '@media (prefers-reduced-motion:reduce){.yz-tk-uye.yeni{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ================================================================================================
// EK (2026-10-05, kullanıcı: "9-12 yaş için yapalım, gerçek yarışma gibi olsun" → küçük yaş standardı + madalya töreni)
// 1) Kategori: "9-12 yaş" seçilince 20m · 122 cm 10 halka kağıt · 12 set × 3 ok · 120 sn hazır gelir (sonra yine
//    değiştirilebilir); yaşı 9-12 olanlar tek dokunuşla seçilir (yarışma yaşı = bu yıl − doğum yılı). Etiket TV/PDF/başlıkta.
// 2) 🏅 Madalya töreni: tur bitince tablet ya da TV başlatır → ortak durumda o.toren = {id, basla}. TV'yi gösteren her
//    cihaz töreni AYNI zaman çizelgesiyle oynatır (geçen süreden hesaplanır, geç açılan ekran da doğru adımdan girer):
//    giriş → 🥉 → 🥈 → 🥇 (her birinden önce davul, 🥇'de fanfar + konfeti) → yay grubu varsa sıradaki grup →
//    "Tebrikler" ve tüm katılımcılar. Kaplama #yz-tv'nin DIŞINDA ayrı öğe: TV tablosunun yeniden çizimleri animasyonu bozmaz.
// ================================================================================================
const YZ_KATEGORI = {
    serbest: { ad: 'Serbest', etiket: '' },
    k912: { ad: '9-12 yaş', etiket: '9-12 YAŞ', mesafe: '20m', yuz: '10', format: 's12o3', sure: 120, yasMin: 9, yasMax: 12, aciklama: '20m · 122 cm kağıt (10 halka) · 12 set × 3 ok · 120 sn' }
};
function yzKatEtiket(d, ayrac) { let k = YZ_KATEGORI[(d && d.ayar && d.ayar.kategori) || 'serbest']; return k && k.etiket ? k.etiket + (ayrac || ' · ') : ''; }
function yzSporcuYas(k) {
    let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; if (!sp) return null;
    let yil = sp.dogumTarihi ? parseInt(String(sp.dogumTarihi).slice(0, 4), 10) : parseInt(sp.dogumYili, 10);
    return yil > 1900 ? new Date().getFullYear() - yil : null;
}
function yzKategoriKartHTML(t, roster) {
    let kat = t.kategori || 'serbest', K = YZ_KATEGORI[kat];
    let cip = function (k) { return '<button class="yz-cip' + (kat === k ? ' aktif' : '') + '" onclick="yzKurKategori(\'' + k + '\')">' + YZ_KATEGORI[k].ad + '</button>'; };
    let yasli = '';
    if (K.yasMin) {
        let uygun = 0, bilinmeyen = 0;
        roster.forEach(function (r) { let y = yzSporcuYas(r.g + '|' + r.ad); if (y == null) bilinmeyen++; else if (y >= K.yasMin && y <= K.yasMax) uygun++; });
        yasli = '<div class="yz-cipler" style="margin-top:8px"><button class="yz-btn" onclick="yzKurYasSec()">👦 ' + K.yasMin + '-' + K.yasMax + ' yaşındakileri seç (' + uygun + ')</button></div>'
            + (bilinmeyen ? '<div class="yz-alt">' + bilinmeyen + ' sporcunun doğum yılı yok — onları elle seç.</div>' : '');
    }
    return '<div class="yz-kart"><div class="yz-etiket">Kategori</div><div class="yz-cipler">' + Object.keys(YZ_KATEGORI).map(cip).join('') + '</div>'
        + (K.aciklama ? '<div class="yz-alt" style="margin-top:6px">Küçük yaş standardı: <b>' + K.aciklama + '</b> — aşağıdan yine değiştirebilirsin.</div>' : '') + yasli + '</div>';
}
function yzKurKategori(k) {
    let t = yzKurulumTaslak(), K = YZ_KATEGORI[k]; if (!K) return;
    t.kategori = k;
    if (K.mesafe) { t.mesafe = K.mesafe; t.yuz = K.yuz; t.format = K.format; t.sure = K.sure; }
    yzCiz();
}
function yzKurYasSec() {
    let t = yzKurulumTaslak(), K = YZ_KATEGORI[t.kategori || 'serbest']; if (!K.yasMin) return;
    t.katilimci = yzRoster().map(function (r) { return r.g + '|' + r.ad; }).filter(function (k) { let y = yzSporcuYas(k); return y != null && y >= K.yasMin && y <= K.yasMax; });
    showToast(t.katilimci.length + ' sporcu seçildi', t.katilimci.length ? 'success' : 'warning'); yzCiz();
}

// ---------------------------------------------------------------- 🏅 madalya töreni
const YZ_TOR = { giris: 3, grup: 17, r3: 1.6, r2: 6.2, r1: 11, davul: 1.5 };
function yzTorenBaslat(tvden) {
    let o = yzOku(), d = o.durum; if (!d || d.asama !== 'bitti') return showToast('Tören tur bitince başlar.', 'warning');
    if (!yzTorenSahneler(o).length) return showToast('Podyum için puan girilmiş sporcu yok.', 'warning');
    yzSesHazirla();
    let baslat = function () { yzGuncelle(function (x) { x.toren = { id: d.id, basla: Date.now() + 800 }; }); if (_yz.tv) yzTvCiz(); };
    if (tvden || _yz.tv) return baslat();
    // Tören hemen başlar (TV başka cihazdaysa orada açılır); bu cihazda göstermek isteğe bağlı — geç açılan ekran aynı adımdan katılır.
    baslat();
    onayIste('🏅 Madalya töreni TV ekranında başladı.<br><small>TV başka bir cihazdaysa orada kendiliğinden açıldı. Bu cihazda da göstereyim mi?</small>',
        function () { yzTvAc(); }, 'Bu cihazda da göster', 'Sadece TV\'de');
}
function yzTorenSahneler(o) {
    let d = o.durum, p = yzPodyumListe(o), sahne = [];
    let kisi = function (r) { return { k: r.k, ad: r.ad, sira: r.sira, puan: p.eleme ? '' : r.toplam, alt: r.altMetin || (r.on + ' × 10+X') }; };
    if (p.eleme) { if (p.liste.length) sahne.push({ ad: '', liste: p.liste.map(kisi) }); }
    else yzGruplar(o, yzSiralama(o)).forEach(function (gr) {
        let ilk3 = gr.liste.filter(function (r) { return r.toplam > 0; }).slice(0, 3).map(function (r) { return kisi(Object.assign({}, r, { altMetin: r.on + ' × 10+X · ' + (r.ok ? (r.toplam / r.ok).toFixed(2) : '0') + ' ort.' })); });
        if (ilk3.length) sahne.push({ ad: gr.ad || '', liste: ilk3 });
    });
    return sahne;
}
function yzTorenKontrol(o) {
    let d = o.durum, t = o.toren;
    if (!_yz.tv || !d || d.asama !== 'bitti' || !t || t.id !== d.id) return yzTorenKapatYerel();
    if (_yz.toren && _yz.toren.basla === t.basla) return;
    // İleri (başlangıç kaydı): aynı tören açıksa yeniden kurma — 3B sahne sürer, sonraki adım canlı oynar
    if (_yz.toren && !_yz.toren.ozel && _yz.toren.id === t.id && document.getElementById('yz-toren')) { _yz.toren.basla = t.basla; _yz.toren.adim = '__'; return; }
    yzTorenKapatYerel();
    _yz.toren = { id: t.id, basla: t.basla, sahne: yzTorenSahneler(o), adim: '', d: d, katilimci: yzSiralama(o).map(function (r) { return r.k; }).concat(d.katilimci).filter(function (k, i, a) { return a.indexOf(k) === i; }) };
    let el = document.createElement('div'); el.id = 'yz-toren'; el.className = 'yz-toren';
    el.innerHTML = '<div class="yz-tor-isik a"></div><div class="yz-tor-isik b"></div><div class="yz-tor-konfeti"></div>'
        + '<div class="yz-tor-bas"><div class="yz-tor-ust">DAĞ S.K. · ' + esc(yzKatEtiket(d) + d.ayar.mesafe + ' · ' + new Date(d.basla).toLocaleDateString('tr-TR')) + '</div><div class="yz-tor-baslik">MADALYA TÖRENİ</div><div class="yz-tor-grup"></div></div>'
        + '<div class="yz-tor-kursu"></div><div class="yz-tor-final"></div>'
        + '<div class="yz-tor-btn"><button onclick="yzTorenIleri()">⏭ İleri</button><button onclick="yzTorenBitir()">✕ Töreni kapat</button></div>';
    document.body.appendChild(el);
    yzTorenCss();
    _yz.torenZ = setInterval(yzTorenTik, 200); yzTorenTik(); yzToren3dBagla(el);
}
// Özel tören (2026-10-07, Dönem Ligi kupa töreni): ortak tur durumuna YAZMAZ, bu cihazda oynar. Aynı zaman çizelgesi/
// görseller/sesler; başlık ve sahneler dışarıdan gelir. veri: {ust, baslik, sahne:[{ad, liste:[{k,ad,sira,puan,alt}]}], katilimci:[k]}
function yzOzelToren(v) {
    yzTorenKapatYerel(); yzSesHazirla();
    _yz.toren = { basla: Date.now() + 800, sahne: v.sahne, adim: '', ozel: true, bitince: v.bitince, katilimci: v.katilimci || [] };
    let el = document.createElement('div'); el.id = 'yz-toren'; el.className = 'yz-toren';
    el.innerHTML = '<div class="yz-tor-isik a"></div><div class="yz-tor-isik b"></div><div class="yz-tor-konfeti"></div>'
        + '<div class="yz-tor-bas"><div class="yz-tor-ust">' + esc(v.ust || '') + '</div><div class="yz-tor-baslik">' + esc(v.baslik || 'MADALYA TÖRENİ') + '</div><div class="yz-tor-grup"></div></div>'
        + '<div class="yz-tor-kursu"></div><div class="yz-tor-final"></div>'
        + '<div class="yz-tor-btn"><button onclick="yzTorenIleri()">⏭ İleri</button><button onclick="yzTorenBitir()">✕ Töreni kapat</button></div>';
    document.body.appendChild(el);
    yzTorenCss();
    try { if (document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen().catch(function () {}); } catch (e) {}
    _yz.torenZ = setInterval(yzTorenTik, 200); yzTorenTik(); yzToren3dBagla(el);
}
// 🏟 3B sahne (2026-10-18, kullanıcı taslaklardan "A · Stadyum gecesi"ni seçti, "uygula hepsine"): Yarışma, Oyunlar ve Dönem
// kupası aynı yzToren* akışını kullandığı için hepsine birden gelir. Zaman/İleri/TV eşlemesi burada kalır; dagsk-toren3d.js yalnız
// çizer. three.js yerel (vendor/) — internetsiz de açılır. WebGL yoksa/yüklenemezse eski 2B kürsü olduğu gibi kalır.
function yzToren3dBagla(el) {
    let bagla = function () {
        let T = _yz.toren; if (!T || T.uc || !el.isConnected || typeof dagskToren3D !== 'function') return;
        let c = null; try { c = dagskToren3D(el, { ses: yzTorAC, yavas: function () { if (_yz.toren && _yz.toren.uc === c) { _yz.toren.uc = null; el.classList.remove('uc3'); } } }); } catch (e) { c = null; }
        if (!c) return; T.uc = c; el.classList.add('uc3'); yzTorenTik();
    };
    if (typeof dagskToren3D === 'function' && typeof THREE !== 'undefined') return bagla();
    if (typeof dagskEkYukle !== 'function') return;
    (typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js')).then(function () { return dagskEkYukle('dagsk-toren3d.js'); }).then(bagla).catch(function () {});
}
// Her tikte 3B sahneye o anki durum (geç açılan ekran aynı adıma animasyonsuz yerleşir) + şampiyondan önce 3-2-1.
function yzToren3dTik(T, gi, ic, acik, son) {
    if (son) return T.uc.durum({ son: true });
    if (gi < 0) return T.uc.durum({ gi: -1 });
    let sh = T.sahne[gi], L = Math.min(3, sh.liste.length), sirala = [3, 2, 1].filter(function (n) { return n <= L; });
    T.uc.durum({ gi: gi, sh: sh, acilmis: sirala.slice(0, Math.max(0, acik - (3 - sirala.length))) });
    let kalan = YZ_TOR.r1 - ic; T.uc.geriSay(acik === 2 && L >= 1 && kalan > 0 && kalan <= 2.4 ? Math.ceil(kalan / 0.8) : 0);
}
function yzTorenKapatYerel() { clearInterval(_yz.torenZ); _yz.torenZ = null; if (_yz.toren && _yz.toren.uc) { try { _yz.toren.uc.kapat(); } catch (e) {} } _yz.toren = null; let e = document.getElementById('yz-toren'); if (e) e.remove(); }
function yzTorenBitir() { if (_yz.toren && _yz.toren.ozel) { let bitince = _yz.toren.bitince; yzTorenKapatYerel(); try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} if (bitince) setTimeout(bitince, 350); return; } yzGuncelle(function (x) { x.toren = null; }); yzTorenKapatYerel(); }
// İleri: başlangıcı sonraki olaya kaydır (ortak durumda — tüm ekranlar birlikte atlar)
function yzTorenIleri() {
    let T = _yz.toren; if (!T) return;
    let gecen = (Date.now() - T.basla) / 1000, olay = [];
    T.sahne.forEach(function (sh, gi) { let g0 = YZ_TOR.giris + gi * YZ_TOR.grup; [YZ_TOR.r3, YZ_TOR.r2, YZ_TOR.r1].forEach(function (r) { olay.push(g0 + r); }); });
    olay.push(YZ_TOR.giris + T.sahne.length * YZ_TOR.grup);
    let sonraki = olay.filter(function (x) { return x > gecen + 0.3; })[0]; if (sonraki == null) return;
    let yeni = T.basla - (sonraki - gecen) * 1000 + 300;
    if (T.ozel) { T.basla = yeni; T.adim = '__'; let el = document.getElementById('yz-toren'); if (el) { let k = el.querySelector('.yz-tor-kursu'); if (k) k.dataset.gi = ''; } yzTorenTik(); return; }
    yzGuncelle(function (x) { if (x.toren) x.toren.basla = yeni; });
    yzTorenKontrol(yzOku()); yzTorenTik();
}
function yzTorenTik() {
    let T = _yz.toren, el = document.getElementById('yz-toren'); if (!T || !el) return;
    let gecen = (Date.now() - T.basla) / 1000, G = T.sahne.length, finalT = YZ_TOR.giris + G * YZ_TOR.grup;
    let gi = gecen < YZ_TOR.giris ? -1 : Math.min(G - 1, Math.floor((gecen - YZ_TOR.giris) / YZ_TOR.grup));
    let ic = gi < 0 ? 0 : gecen - YZ_TOR.giris - gi * YZ_TOR.grup;
    let acik = gi < 0 ? 0 : ic >= YZ_TOR.r1 ? 3 : ic >= YZ_TOR.r2 ? 2 : ic >= YZ_TOR.r3 ? 1 : 0;
    let son = gecen >= finalT;
    let adim = son ? 'final' : gi + ':' + acik;
    if (T.uc) { try { yzToren3dTik(T, gi, ic, acik, son); } catch (e) {} }
    // davul: bir sonraki açılıştan hemen önce (yalnız canlı izlenen anda; geç açılan ekran eski sesleri çalmaz)
    if (!son && gi >= 0) { let sr = [YZ_TOR.r3, YZ_TOR.r2, YZ_TOR.r1][acik], kimVar = sr != null && T.sahne[gi].liste.length >= 3 - acik; if (kimVar && ic >= sr - YZ_TOR.davul && ic < sr - YZ_TOR.davul + 0.4 && T.davul !== gi + ':' + acik) { T.davul = gi + ':' + acik; yzTorDavul(YZ_TOR.davul); } }
    if (adim === T.adim) return;
    let canli = T.adim !== '' ; T.adim = adim;
    if (son) return yzTorenFinal(el, T, canli);
    let sh = T.sahne[Math.max(0, gi)];
    el.querySelector('.yz-tor-grup').textContent = gi < 0 ? '' : (sh.ad ? (sh.ad === 'Makaralı' ? '⚙️ ' : sh.ad === 'Klasik' ? '🏹 ' : '') + sh.ad : '');
    let kursu = el.querySelector('.yz-tor-kursu');
    if (gi < 0) { kursu.innerHTML = '<div class="yz-tor-giris">🏅</div>'; return; }
    if (kursu.dataset.gi !== String(gi)) {
        kursu.dataset.gi = String(gi);
        let yer = { 1: null, 2: null, 3: null }; sh.liste.forEach(function (r, i) { yer[i + 1] = r; });
        kursu.innerHTML = [2, 1, 3].map(function (n) {
            let r = yer[n]; if (!r) return '<div class="yz-tor-k bos"></div>';
            let md = r.sira === 1 ? '🥇' : r.sira === 2 ? '🥈' : '🥉';
            return '<div class="yz-tor-k p' + n + '" data-n="' + n + '"><div class="yz-tor-kisi"><div class="yz-tor-madalya">' + md + '</div><div class="yz-tor-ad">' + esc(r.ad) + '</div>' + (r.puan !== '' ? '<div class="yz-tor-puan">' + r.puan + '<small> puan</small></div>' : '') + '<div class="yz-tor-alt">' + esc(r.alt) + '</div></div><div class="yz-tor-blok"><span>' + r.sira + '</span></div></div>';
        }).join('');
    }
    // açılış sırası: 3. → 2. → 1. (liste sırasına göre; 2 kişilik podyumda 2. ile başlar)
    let sirala = [3, 2, 1].filter(function (n) { return kursu.querySelector('.yz-tor-k.p' + n); });
    let acilacak = sirala.slice(0, Math.max(0, acik - (3 - sirala.length)));
    kursu.querySelectorAll('.yz-tor-k').forEach(function (k) { let n = +k.dataset.n; let a = acilacak.indexOf(n) !== -1; if (a && !k.classList.contains('acik')) { k.classList.add('acik'); if (canli) { if (n === 1) { yzTorFanfar(); yzTorAlkis(4.5); yzTorKonfeti(el); } else yzTorAlkis(2.2); } } });
    // atlandıysa (geç açılan ekran) yukarıdaki sesler çalmaz; bloklar geçişsiz yerinde
}
function yzTorenFinal(el, T, canli) {
    el.querySelector('.yz-tor-grup').textContent = '';
    el.querySelector('.yz-tor-kursu').innerHTML = '';
    let podyum = {}; T.sahne.forEach(function (sh) { sh.liste.forEach(function (r) { podyum[r.k] = r.sira; }); });
    el.querySelector('.yz-tor-final').innerHTML = '<div class="yz-tor-tebrik">TEBRİKLER!</div><div class="yz-tor-hepsi">' + T.katilimci.map(function (k) {
        let md = podyum[k] === 1 ? '🥇' : podyum[k] === 2 ? '🥈' : podyum[k] === 3 ? '🥉' : '🎖';
        return '<span class="yz-tor-cip' + (podyum[k] ? ' pod' : '') + '">' + md + ' ' + esc(yzKisaAd(yzKAd(k))) + '</span>';
    }).join('') + '</div><div class="yz-tor-not">Bugün yarışan herkes kazandı — sıradaki turda görüşmek üzere! 🏹</div>';
    el.classList.add('final');
    if (canli) { yzTorAlkis(5); yzTorKonfeti(el); }
}
// ---- sesler (Web Audio, dosya yok; düdük sesleri kapalıysa çalmaz)
function yzTorAC() { if (!_yz.ses) return null; yzSesHazirla(); return _yz.ac || null; }
function yzTorGurultu(ac, sure) { let n = Math.floor(ac.sampleRate * sure), b = ac.createBuffer(1, n, ac.sampleRate), v = b.getChannelData(0); for (let i = 0; i < n; i++) v[i] = Math.random() * 2 - 1; let s = ac.createBufferSource(); s.buffer = b; return s; }
function yzTorDavul(sure) {
    let ac = yzTorAC(); if (!ac) return;
    try {
        // çocuk dostu (2026-10-20, "patlama sesleri korkutucu"): gürültülü trampet yerine yükselen yumuşak ksilofon tıkırtısı
        let t0 = ac.currentTime, nota = [523, 587, 659, 784, 880, 988, 1047, 1175, 1319], k = 0;
        for (let t = 0; t < sure; t += 0.09, k++) { let o = ac.createOscillator(), g = ac.createGain(), f = nota[Math.min(nota.length - 1, Math.floor(k / 2))], a = 0.03 + 0.05 * (t / sure); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + t); g.gain.exponentialRampToValueAtTime(a, t0 + t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + t + 0.12); o.connect(g); g.connect(ac.destination); o.start(t0 + t); o.stop(t0 + t + 0.15); }
    } catch (e) {}
}
function yzTorFanfar() {
    let ac = yzTorAC(); if (!ac) return;
    try {
        let t0 = ac.currentTime;
        [[523, 0, .18], [659, .18, .18], [784, .36, .18], [1047, .54, .7]].forEach(function (n) {
            [1, 2].forEach(function (h) { let o = ac.createOscillator(), g = ac.createGain(); o.type = h === 1 ? 'triangle' : 'sine'; o.frequency.value = n[0] * h; g.gain.setValueAtTime(0, t0 + n[1]); g.gain.linearRampToValueAtTime(h === 1 ? 0.11 : 0.03, t0 + n[1] + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t0 + n[1] + n[2]); o.connect(g); g.connect(ac.destination); o.start(t0 + n[1]); o.stop(t0 + n[1] + n[2] + 0.05); });
        });
    } catch (e) {}
}
function yzTorAlkis(sure) {
    let ac = yzTorAC(); if (!ac) return;
    try {
        let t0 = ac.currentTime + 0.1, f = ac.createBiquadFilter(), ana = ac.createGain(); f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = 0.7; f.connect(ana); ana.connect(ac.destination);
        ana.gain.setValueAtTime(0.001, t0); ana.gain.linearRampToValueAtTime(1, t0 + 0.4); ana.gain.setValueAtTime(1, t0 + sure - 1); ana.gain.linearRampToValueAtTime(0.001, t0 + sure);
        for (let t = 0; t < sure; t += 0.018) { let g = ac.createGain(), src = yzTorGurultu(ac, 0.03), a = 0.05 + Math.random() * 0.12; g.gain.setValueAtTime(a, t0 + t); g.gain.exponentialRampToValueAtTime(0.001, t0 + t + 0.03); src.connect(g); g.connect(f); src.start(t0 + t); }
    } catch (e) {}
}
function yzTorKonfeti(el) {
    try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
    let k = el.querySelector('.yz-tor-konfeti'); if (!k) return;
    let renk = ['#facc15', '#f97316', '#22c55e', '#38bdf8', '#e879f9', '#f8fafc'], h = '';
    for (let i = 0; i < 90; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + renk[i % renk.length] + ';animation-delay:' + (Math.random() * 1.2).toFixed(2) + 's;animation-duration:' + (2.6 + Math.random() * 2.2).toFixed(2) + 's;transform:rotate(' + Math.floor(Math.random() * 360) + 'deg)"></i>';
    k.innerHTML = h; clearTimeout(_yz.konfetiZ); _yz.konfetiZ = setTimeout(function () { k.innerHTML = ''; }, 6000);
}
function yzTorenCss() {
    if (document.getElementById('yz-toren-css')) return;
    let st = document.createElement('style'); st.id = 'yz-toren-css';
    st.textContent = [
        '.yz-toren{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(ellipse at 50% 120%,#1e3a8a 0%,#0b1226 45%,#04070f 100%);color:#f8fafc;display:flex;flex-direction:column;align-items:center;overflow:hidden;font-family:inherit}',
        '.yz-tor-isik{position:absolute;top:-20vh;width:40vw;height:130vh;background:linear-gradient(180deg,rgba(255,240,200,.16),rgba(255,240,200,0) 75%);filter:blur(10px);transform-origin:top center;pointer-events:none}',
        '.yz-tor-isik.a{left:8vw;animation:yzTorIsik 7s ease-in-out infinite alternate}.yz-tor-isik.b{right:8vw;animation:yzTorIsik 8s ease-in-out infinite alternate-reverse}',
        '@keyframes yzTorIsik{from{transform:rotate(18deg)}to{transform:rotate(-18deg)}}',
        '.yz-tor-bas{position:relative;text-align:center;margin-top:4vh}.yz-tor-ust{font-size:1.5vw;letter-spacing:.35em;color:#fbbf24;font-weight:800}',
        '.yz-tor-baslik{font-size:5.4vw;font-weight:900;letter-spacing:.06em;line-height:1.05;text-shadow:0 0 30px rgba(251,191,36,.35)}.yz-tor-grup{font-size:2.2vw;font-weight:800;color:#cbd5e1;min-height:3vw}',
        '.yz-tor-kursu{position:relative;flex:1;width:min(92vw,1500px);display:grid;grid-template-columns:repeat(3,1fr);gap:2vw;align-items:end;padding-bottom:0}',
        '.yz-tor-giris{grid-column:1/-1;align-self:center;text-align:center;font-size:14vw;animation:yzTorNabiz 1.4s ease-in-out infinite}@keyframes yzTorNabiz{50%{transform:scale(1.08)}}',
        '.yz-tor-k{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%}',
        '.yz-tor-kisi{text-align:center;opacity:0;transform:translateY(-8vh) scale(.7);transition:opacity .7s ease,transform .9s cubic-bezier(.2,1.6,.4,1)}',
        '.yz-tor-k.acik .yz-tor-kisi{opacity:1;transform:none}',
        '.yz-tor-madalya{font-size:7vw;line-height:1;filter:drop-shadow(0 0 1.4vw rgba(251,191,36,.55))}.yz-tor-k.p1 .yz-tor-madalya{font-size:9.5vw}',
        '.yz-tor-ad{font-size:2.6vw;font-weight:900;margin-top:1vh;line-height:1.1}.yz-tor-k.p1 .yz-tor-ad{font-size:3.4vw;color:#fde68a}',
        '.yz-tor-puan{font-size:2.2vw;font-weight:900;color:#e2e8f0;font-variant-numeric:tabular-nums}.yz-tor-puan small{font-size:1vw;color:#94a3b8;font-weight:700}.yz-tor-alt{font-size:1.1vw;color:#94a3b8;margin:.4vh 0 1.2vh}',
        '.yz-tor-blok{width:100%;border-radius:1vw 1vw 0 0;display:flex;align-items:flex-start;justify-content:center;font-size:4vw;font-weight:900;color:rgba(255,255,255,.85);padding-top:1.5vh;transform:scaleY(0);transform-origin:bottom;transition:transform .8s cubic-bezier(.2,1.2,.4,1);box-shadow:inset 0 2px 0 rgba(255,255,255,.35)}',
        '.yz-tor-k.acik .yz-tor-blok{transform:scaleY(1)}',
        '.yz-tor-k.p1 .yz-tor-blok{height:30vh;background:linear-gradient(#facc15,#a16207)}.yz-tor-k.p2 .yz-tor-blok{height:21vh;background:linear-gradient(#e2e8f0,#64748b)}.yz-tor-k.p3 .yz-tor-blok{height:14vh;background:linear-gradient(#fb923c,#9a3412)}',
        '.yz-tor-final{position:relative;display:none;flex-direction:column;align-items:center;gap:3vh;flex:1;justify-content:center;width:min(92vw,1500px)}.yz-toren.final .yz-tor-final{display:flex}.yz-toren.final .yz-tor-kursu{display:none}',
        '.yz-tor-tebrik{font-size:8vw;font-weight:900;color:#fde68a;letter-spacing:.04em;animation:yzTorNabiz 1.6s ease-in-out infinite;text-shadow:0 0 40px rgba(251,191,36,.45)}',
        '.yz-tor-hepsi{display:flex;flex-wrap:wrap;gap:1vw;justify-content:center}.yz-tor-cip{font-size:1.7vw;font-weight:800;padding:.8vh 1.3vw;border-radius:999px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.18)}.yz-tor-cip.pod{background:rgba(251,191,36,.16);border-color:rgba(251,191,36,.6)}',
        '.yz-tor-not{font-size:1.5vw;color:#cbd5e1}',
        '.yz-tor-konfeti{position:absolute;inset:0;pointer-events:none;overflow:hidden}.yz-tor-konfeti i{position:absolute;top:-4vh;width:.8vw;height:1.6vw;border-radius:2px;animation:yzTorDus linear forwards}',
        '@keyframes yzTorDus{to{top:105vh;transform:rotate(720deg) translateX(6vw)}}',
        '.yz-tor-btn{position:absolute;right:1.2vw;bottom:1.2vw;display:flex;gap:.6vw;opacity:.35;transition:opacity .2s}.yz-tor-btn:hover,.yz-tor-btn:focus-within{opacity:1}',
        '.yz-tor-btn button{font:inherit;font-size:13px;font-weight:800;padding:8px 14px;border-radius:999px;border:1px solid rgba(255,255,255,.3);background:rgba(15,23,42,.7);color:#f8fafc;cursor:pointer}',
        '.yz-btn.toren{background:linear-gradient(135deg,#facc15,#f97316);border-color:#f59e0b;color:#1a0d05;font-weight:900}',
        '@media (max-width:700px){.yz-tor-ad{font-size:4.6vw}.yz-tor-k.p1 .yz-tor-ad{font-size:5.4vw}.yz-tor-puan{font-size:4vw}.yz-tor-alt{font-size:2.6vw}.yz-tor-cip{font-size:3.4vw}.yz-tor-ust{font-size:2.8vw}.yz-tor-grup{font-size:4vw}.yz-tor-not{font-size:3.2vw}}',
        '@media (prefers-reduced-motion:reduce){.yz-tor-isik,.yz-tor-giris,.yz-tor-tebrik{animation:none}.yz-tor-kisi,.yz-tor-blok{transition:none}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ================================================================================================
// 👥 Sporcu ekle / çıkar (2026-10-05, kullanıcı: "yarışmaya sonradan sporcu ekleyemiyorum, var olanı çıkaramıyorum").
// Eskiden ekleme yalnız "⋯" menüsünde ve yalnız o anki ders listesindeki sporcularla mümkündü, çıkarma hiç yoktu.
// Artık tur ekranında görünür bir düğme; TÜM gruplardaki sporcular içinde arama; çıkarılan sporcunun girilmiş
// serileri silinmez (geri eklenirse tablosu geri gelir) — yalnız sıralamadan ve TV'den kalkar.
// ================================================================================================
function yzSporcuVar(k) { let i = k.indexOf('|'), g = k.slice(0, i), ad = k.slice(i + 1); return !!(turnuvaDB[g] && turnuvaDB[g][ad]); }
function yzTumSporcular() {
    let l = [];
    ['buyukler', 'yildizlar', 'kucukler', 'minikler'].forEach(function (g) { Object.keys(turnuvaDB[g] || {}).forEach(function (ad) { let sp = turnuvaDB[g][ad]; if (sp) l.push({ g: g, ad: ad, k: g + '|' + ad, pasif: !!(sp.pasif || sp.donduruldu) }); }); });
    return l;
}
function yzKatla(x) { return String(x || '').toLocaleLowerCase('tr-TR').replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ğ/g, 'g').replace(/ç/g, 'c').replace(/ö/g, 'o').replace(/ü/g, 'u'); }
let _yzSec = { yer: 'tur', ara: '' };
// 2026-11-06 (kullanıcı: "bayağı karışık oldu, sporcu ekle çıkarı daha büyük yapmalısın"). Önceki pencere dar ve küçük düğmeliydi; arama kutusuna otomatik odaklanınca
// başlık ve Kapat ekrandan çıkıyordu, telefonda klavye her açılışta geliyordu. Şimdi: geniş pencere, iki sütun (telefonda iki sekme), büyük satırlar, klavye yalnız dokununca.
function yzSporcuSecici(yer) { _yzSec = { yer: yer || 'tur', ara: '', grup: '', sekme: 'ekle' }; yzSporcuSeciciCiz(true); }
function yzSecKatilimci() { if (_yzSec.yer === 'kurulum') return yzKurulumTaslak().katilimci; let d = yzOku().durum; return d ? d.katilimci : []; }
const YZ_SEC_GRUP = { buyukler: 'Büyükler', yildizlar: 'Yıldızlar', kucukler: 'Küçükler', minikler: 'Minikler' };
function yzSecAdaylarHTML() {
    let kat = yzSecKatilimci(), q = yzKatla(_yzSec.ara.trim()), roster = {}, dersteMi = function (k) { return (typeof _kmListe !== 'undefined' ? _kmListe : []).some(function (s) { return s.g + '|' + s.ad === k; }); };
    yzRoster().forEach(function (r) { roster[r.g + '|' + r.ad] = 1; });
    let adaylar = yzTumSporcular().filter(function (x) { return kat.indexOf(x.k) === -1 && (!_yzSec.grup || x.g === _yzSec.grup) && (q ? yzKatla(x.ad).indexOf(q) !== -1 : !x.pasif); }) // pasif/dondurulmuş yalnız aranınca
        .sort(function (a, b) { return (roster[b.k] || 0) - (roster[a.k] || 0) || a.ad.localeCompare(b.ad, 'tr'); });
    let fazla = Math.max(0, adaylar.length - 80); adaylar = adaylar.slice(0, 80);
    return adaylar.map(function (x) { return '<button type="button" class="yz-sec-aday" onclick="yzSecEkle(\'' + yzEnc(x.k) + '\')"><span class="yz-sec-ad"><b>' + esc(x.ad) + '</b><small>' + esc(YZ_SEC_GRUP[x.g] || x.g) + (roster[x.k] ? ' · derste' : (dersteMi(x.k) ? ' · derste (oyun hattı)' : ' · derse de eklenir')) + (x.pasif ? ' · pasif' : '') + '</small></span><i class="yz-sec-arti" aria-hidden="true">+</i></button>'; }).join('') + (fazla ? '<div class="yz-sec-bos">' + fazla + ' sporcu daha var. İsim yazarak bul.</div>' : '')
        || '<div class="yz-sec-bos">' + (q ? 'Bu isimde sporcu bulunamadı.' : 'Eklenecek sporcu yok.') + '</div>';
}
function yzSecAra(v) { _yzSec.ara = v; let a = document.getElementById('yz-sec-adaylar'); if (a) { a.innerHTML = yzSecAdaylarHTML(); a.scrollTop = 0; } }
function yzSecGrup(g) { _yzSec.grup = g; yzSporcuSeciciCiz(false); }
function yzSecSekme(s) { _yzSec.sekme = s; yzSporcuSeciciCiz(false); }
function yzSecFareli() { try { return matchMedia('(hover: hover) and (pointer: fine)').matches; } catch (e) { return false; } }
function yzSporcuSeciciCiz(odak) {
    let kap = document.getElementById('yz-secici');
    if (!kap) { kap = document.createElement('div'); kap.id = 'yz-secici'; kap.className = 'yz-giris-arka'; kap.addEventListener('click', function (e) { if (e.target === kap) yzSeciciKapat(); }); document.body.appendChild(kap); }
    let eski = {}; ['yz-sec-adaylar', 'yz-sec-liste'].forEach(function (id) { let e = document.getElementById(id); if (e) eski[id] = e.scrollTop; });
    let kat = yzSecKatilimci(), o = yzOku(), d = o.durum, tur = _yzSec.yer === 'tur' && d;
    let icindekiler = kat.map(function (k) {
        let g = k.slice(0, k.indexOf('|')), girilen = tur ? yzSkor(o, k).filter(Boolean).length : 0;
        return '<div class="yz-sec-sat"><span class="yz-sec-ad"><b>' + esc(yzKAd(k)) + '</b><small>' + esc(YZ_SEC_GRUP[g] || g) + (tur ? ' · hedef ' + esc((d.hedefler || {})[k] || '') + ' · ' + girilen + ' seri' : '') + '</small></span>'
            + (tur ? '<button type="button" class="yz-btn yz-sec-cikar' + (_yzSec.degis === k ? ' ana' : '') + '" onclick="yzSecDegisSec(\'' + yzEnc(k) + '\')" title="Bu sporcunun yerine başkasını koy, serileri ve hedefi ona geçer">⇄ Değiştir</button>' : '')
            + '<button type="button" class="yz-btn tehlike yz-sec-cikar" onclick="yzSecCikar(\'' + yzEnc(k) + '\')">Çıkar</button></div>';
    }).join('') || '<div class="yz-sec-bos">Henüz sporcu yok.</div>';
    let cip = function (ad, g) { return '<button type="button" class="yz-sec-cip' + (_yzSec.grup === g ? ' aktif' : '') + '" aria-pressed="' + (_yzSec.grup === g) + '" onclick="yzSecGrup(\'' + g + '\')">' + ad + '</button>'; };
    kap.innerHTML = '<div class="yz-giris yz-secici" role="dialog" aria-modal="true" aria-label="Sporcu ekle veya çıkar">'
        + '<div class="yz-sec-bas"><div><b>👥 Sporcular</b><small>' + kat.length + ' sporcu ' + (tur ? 'turda' : 'seçili') + (tur ? '. Sonradan eklenenin kaçırdığı seriler boş kalır. Çıkarılanın serileri silinmez.' : '') + '</small></div><button type="button" class="yz-btn ana buyuk yz-sec-kapat" onclick="yzSeciciKapat()">Kapat</button></div>'
        + '<div class="yz-sec-sekme" role="tablist"><button type="button" role="tab" aria-selected="' + (_yzSec.sekme === 'ekle') + '" class="' + (_yzSec.sekme === 'ekle' ? 'aktif' : '') + '" onclick="yzSecSekme(\'ekle\')">+ Ekle</button><button type="button" role="tab" aria-selected="' + (_yzSec.sekme === 'turda') + '" class="' + (_yzSec.sekme === 'turda' ? 'aktif' : '') + '" onclick="yzSecSekme(\'turda\')">' + (tur ? 'Turda' : 'Seçili') + ' (' + kat.length + ')</button></div>'
        + '<div class="yz-sec-govde" data-sekme="' + _yzSec.sekme + '">'
        + '<section class="yz-sec-ekle">' + (tur && _yzSec.degis && kat.indexOf(_yzSec.degis) !== -1 ? '<div class="yz-sec-degis">⇄ <b>' + esc(yzKAd(_yzSec.degis)) + '</b> yerine kim? Serileri ve hedefi seçtiğin sporcuya geçer.<button type="button" class="yz-btn" onclick="yzSecDegisSec(\'\')">Vazgeç</button></div>' : '<div class="yz-sec-baslik">Sporcu ekle</div>') + '<input id="yz-sec-ara" class="yz-sec-ara" type="search" autocomplete="off" aria-label="Sporcu ara" placeholder="İsim yaz, tüm gruplarda arar" value="' + esc(_yzSec.ara) + '" oninput="yzSecAra(this.value)">'
        + '<div class="yz-sec-cipler">' + cip('Hepsi', '') + Object.keys(YZ_SEC_GRUP).map(function (g) { return cip(YZ_SEC_GRUP[g], g); }).join('') + '</div>'
        + '<div class="yz-sec-adaylar" id="yz-sec-adaylar">' + yzSecAdaylarHTML() + '</div></section>'
        + '<section class="yz-sec-turda"><div class="yz-sec-baslik">' + (tur ? 'Turda olanlar' : 'Seçilenler') + ' (' + kat.length + ')</div><div class="yz-sec-liste" id="yz-sec-liste">' + icindekiler + '</div></section>'
        + '</div></div>';
    yzSeciciCss();
    Object.keys(eski).forEach(function (id) { let e = document.getElementById(id); if (e) e.scrollTop = eski[id]; });
    if (odak && yzSecFareli()) { let a = document.getElementById('yz-sec-ara'); if (a) { a.focus({ preventScroll: true }); try { a.setSelectionRange(a.value.length, a.value.length); } catch (e) {} } }
}
function yzSeciciKapat() { let k = document.getElementById('yz-secici'); if (k) k.remove(); if (_yz.mod === 'secim') yzSecimCiz(); else yzCiz(); if (_yz.tv) yzTvCiz(); }
// ⇄ v481 (2026-11-29, kullanıcı: "sporcu ekle değiştir"): turdaki sporcunun yerine başkası — yanlış kişi seçildiyse ya da kardeş/arkadaş
// yerine geçtiyse. Seriler, ok yerleri, hedef ve kişisel hedef puanı yeni sporcuya geçer; eski sporcu "çıkarılan" olur (yeniden önerilmez).
// Kayıtlı turda eski sporcunun kaydına yazılmış seriler orada kalır (geçmiş kayıt elle düzeltilir) — onayda yazar.
function yzSecDegisSec(kEnc) { _yzSec.degis = kEnc ? decodeURIComponent(kEnc) : null; if (_yzSec.degis) _yzSec.sekme = 'ekle'; _yzSec.ara = ''; yzSporcuSeciciCiz(!!_yzSec.degis); }
function yzTurDegistir(eski, yeni) {
    yzGuncelle(function (o) {
        let d = o.durum; if (!d) return; let j = d.katilimci.indexOf(eski); if (j === -1 || d.katilimci.indexOf(yeni) !== -1) return;
        d.katilimci[j] = yeni;
        [yzSKey, yzPKey, yzTKey].forEach(function (f) { let a = f(d.id, eski), b = f(d.id, yeni); if (o[a] != null) { o[b] = o[a]; o[a] = null; } });
        let hp = o[yzHpKey(d.id)]; if (hp && hp[eski] != null) { hp[yeni] = hp[eski]; delete hp[eski]; }
        d.hedefler = d.hedefler || {}; if (d.hedefler[eski] != null) { d.hedefler[yeni] = d.hedefler[eski]; delete d.hedefler[eski]; }
        d.cikarilan = (d.cikarilan || []).filter(function (x) { return x !== yeni; }).concat(d.cikarilan && d.cikarilan.indexOf(eski) !== -1 ? [] : [eski]);
    });
}
function yzSecEkle(kEnc) {
    let k = decodeURIComponent(kEnc);
    if (_yzSec.yer === 'tur' && _yzSec.degis) {
        let eski = _yzSec.degis, o = yzOku(), d = o.durum, n = yzSkor(o, eski).filter(Boolean).length;
        let yap = function () {
            let derse = yzDerseEkle(k); yzHattaAl(k); yzTurDegistir(eski, k); _yzSec.degis = null; _yzSec.ara = ''; _yzSec.sekme = 'turda';
            let kp = document.getElementById('yz-secici'); if (kp) kp.style.display = '';
            showToast('⇄ ' + yzKAd(eski) + ' → ' + yzKAd(k) + (n ? ' · ' + n + ' seri geçti' : '') + (derse ? ' (derse de eklendi)' : ''), 'success'); yzSporcuSeciciCiz(false); if (_yz.tv) yzTvCiz();
        };
        if (!n) return yap();
        let kap = document.getElementById('yz-secici'); if (kap) kap.style.display = 'none';
        onayIste('<b>' + esc(yzKAd(eski)) + '</b> yerine <b>' + esc(yzKAd(k)) + '</b> girsin mi?<br><small>' + n + ' serisi ve hedefi ' + esc(yzKisaAd(yzKAd(k))) + '\'a geçer.' + (d && d.ayar.kayit ? ' Kayıtlı tur: ' + esc(yzKisaAd(yzKAd(eski))) + '\'ın kaydına yazılmış seriler orada kalır.' : '') + '</small>', yap, 'Değiştir', 'Vazgeç');
        setTimeout(function () { let h = document.querySelector('#onay-modal button[onclick="onayKapat()"]'); if (h) h.addEventListener('click', function () { if (kap) kap.style.display = ''; }, { once: true }); }, 30);
        return;
    }
    // ders listesinde değilse derse de eklenir; karma derste Yarışma hattına alınır (Oyunlar'dan çıkar)
    let derse = yzDerseEkle(k), eskiTaslak = _yz.kurulum; yzHattaAl(k); if (eskiTaslak) _yz.kurulum = eskiTaslak; // hat kaydı taslağı sıfırlar — koçun seçimleri kalsın
    if (_yzSec.yer === 'kurulum') { let t = yzKurulumTaslak(); t.bilinen = t.bilinen || {}; t.bilinen[k] = 1; if (t.katilimci.indexOf(k) === -1) t.katilimci.push(k); }
    else {
        yzGuncelle(function (o) { yzTuraEkleKayit(o, k); });
        let d = yzOku().durum, i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)];
        if (d && d.ayar.kayit && sp && !sp.devamModu) { sp.devamModu = true; sp.lastModified = Date.now(); } // uzun turda seri limiti durdurmasın
    }
    _yzSec.ara = ''; showToast(yzKAd(k) + ' eklendi' + (derse ? ' (derse de)' : ''), 'success'); yzSporcuSeciciCiz(true);
    if (_yz.tv) yzTvCiz();
}
function yzSecCikar(kEnc) {
    let k = decodeURIComponent(kEnc);
    let yap = function () {
        if (_yzSec.yer === 'kurulum') { let t = yzKurulumTaslak(), j = t.katilimci.indexOf(k); if (j !== -1) t.katilimci.splice(j, 1); }
        else yzGuncelle(function (o) { let d = o.durum; if (!d) return; let j = d.katilimci.indexOf(k); if (j !== -1) d.katilimci.splice(j, 1); d.cikarilan = (d.cikarilan || []).concat([k]); });
        showToast(yzKAd(k) + ' çıkarıldı', 'warning'); yzSporcuSeciciCiz(false); if (_yz.tv) yzTvCiz();
    };
    let girilen = _yzSec.yer === 'tur' ? yzSkor(yzOku(), k).filter(Boolean).length : 0;
    if (!girilen) return yap();
    // onay penceresi seçicinin üstünde görünsün
    let kap = document.getElementById('yz-secici'); if (kap) kap.style.display = 'none';
    onayIste('<b>' + esc(yzKAd(k)) + '</b> turdan çıkarılsın mı?<br><small>' + girilen + ' serisi girilmiş. Seriler silinmez; geri eklersen tablosu geri gelir.</small>',
        function () { if (kap) kap.style.display = ''; yap(); }, 'Çıkar', 'Vazgeç');
    setTimeout(function () { let h = document.querySelector('#onay-modal button[onclick="onayKapat()"]'); if (h) h.addEventListener('click', function () { if (kap) kap.style.display = ''; }, { once: true }); }, 30);
}
function yzSeciciCss() {
    if (document.getElementById('yz-secici-css')) return;
    let st = document.createElement('style'); st.id = 'yz-secici-css';
    st.textContent = '.yz-giris.yz-secici{width:min(1040px,100%);max-width:1040px;height:min(92vh,900px);height:min(92dvh,900px);max-height:none;overflow:hidden;display:flex;flex-direction:column;gap:12px;box-sizing:border-box}'
        + '.yz-sec-bas{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;flex:none}.yz-sec-bas>div{display:flex;flex-direction:column;gap:3px;min-width:0}.yz-sec-bas b{font-size:24px;font-weight:800;line-height:1.1}.yz-sec-bas small{font-size:13px;color:var(--text-muted);line-height:1.35}.yz-sec-kapat{flex:none;min-width:112px}'
        + '.yz-sec-sekme{display:none;flex:none;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.yz-sec-sekme button{min-height:54px;border-radius:14px;border:1px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;font-size:16px;font-weight:800;cursor:pointer}.yz-sec-sekme button.aktif{background:var(--accent-orange);border-color:var(--accent-orange);color:#1a0d05}'
        + '.yz-sec-govde{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr);gap:18px}.yz-sec-govde>section{display:flex;flex-direction:column;gap:10px;min-height:0;min-width:0}'
        + '.yz-sec-baslik{flex:none;font-size:14px;font-weight:800;letter-spacing:.02em;color:var(--text-muted)}'
        + '.yz-sec-degis{flex:none;display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:14px;background:color-mix(in srgb,var(--accent-orange) 18%,transparent);border:2px solid var(--accent-orange);font-size:15px;line-height:1.35}.yz-sec-degis .yz-btn{margin-left:auto}'
        + '.yz-sec-ara{flex:none;width:100%;box-sizing:border-box;min-height:56px;border-radius:14px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);padding:0 16px;font:inherit;font-size:17px}'
        + '.yz-sec-cipler{flex:none;display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.yz-sec-cip{flex:none;min-height:44px;padding:0 14px;border-radius:22px;border:1px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;font-size:14px;font-weight:700;cursor:pointer}.yz-sec-cip.aktif{background:var(--text-main);border-color:var(--text-main);color:var(--bg-main)}'
        + '.yz-sec-adaylar,.yz-sec-liste{flex:1;min-height:0;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding-right:2px}'
        + '.yz-sec-aday,.yz-sec-sat{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:72px;box-sizing:border-box;padding:8px 10px 8px 14px;border:1px solid var(--border-color);border-radius:14px;background:var(--bg-main);color:var(--text-main);font:inherit;text-align:left;width:100%}'
        + '.yz-sec-aday{cursor:pointer}.yz-sec-aday:hover{border-color:var(--accent-orange)}'
        + '.yz-sec-ad{display:flex;flex-direction:column;gap:2px;min-width:0}.yz-sec-ad b{font-size:17px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}.yz-sec-ad small{font-size:12.5px;font-weight:600;color:var(--text-muted)}'
        + '.yz-sec-arti{flex:none;width:52px;height:52px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:var(--accent-orange);color:#1a0d05;font-style:normal;font-size:30px;font-weight:700;line-height:1}'
        + '.yz-sec-cikar{flex:none;min-height:52px;min-width:88px;font-size:15px}.yz-sec-sat .yz-sec-ad{flex:1;min-width:0}.yz-sec-bos{padding:18px 8px;text-align:center;font-size:14px;color:var(--text-muted)}'
        + '@media (max-width:760px){.yz-sec-sekme{display:grid}.yz-sec-govde{display:block}.yz-sec-govde>section{height:100%}.yz-sec-govde[data-sekme="ekle"] .yz-sec-turda,.yz-sec-govde[data-sekme="turda"] .yz-sec-ekle{display:none}.yz-sec-turda .yz-sec-baslik{display:none}.yz-sec-bas b{font-size:21px}}';
    document.head.appendChild(st);
}

// ================================================================================================
// 📈 Grafikler (2026-10-05, kullanıcı: "detaylı analizler güzel ama grafik açısından daha iyi olmalı").
// (1) Seri seri yarış: her sporcunun TOPLAMININ seriler boyunca yükselişi — kim ne zaman öne geçti tek bakışta.
//     İlk 3 kendi madalya renginde ve kalın; diğerleri ince/soluk (üzerine gelince/dokununca öne çıkar). Uçlarda isim.
// (2) "Seri puanları" kutu grafiği: her sporcunun en düşük–en yüksek seri aralığı + ortalaması (istikrar).
// Tamamen SVG, kütüphane yok. Seri sayısı < 2 ise gösterilmez.
// ================================================================================================
const YZ_GRAFIK_RENK = ['#f5c542', '#cbd5e1', '#f0883e', '#38bdf8', '#a78bfa', '#34d399', '#f472b6', '#facc15', '#60a5fa', '#fb7185', '#2dd4bf', '#c084fc'];
function yzYarisGrafikKartHTML(o, sira, sonuc) {
    let d = o.durum, f = yzFormat(d), son = -1;
    sira.forEach(function (r) { r.seriT.forEach(function (v, i) { if (v != null && i > son) son = i; }); });
    if (son < 1 || !sira.length) return '';
    let acik = sonuc || (_yz.grafikAcik !== false);
    return '<details class="yz-kart yz-grafik-kart"' + (acik ? ' open' : '') + (sonuc ? '' : ' data-yz-grafik="1"') + '><summary class="yz-etiket">📈 Seri seri yarış <span class="yz-alt" style="text-transform:none;letter-spacing:0;font-weight:600">· her seri sonunda lidere kaç puan geride · bir isme dokun → öne çıkar</span></summary>'
        + '<div class="yz-grafik-ikili"><div class="yz-grafik-kap">' + yzYarisSVG(o, sira, son) + '</div>'
        + '<div class="yz-grafik-kap"><div class="yz-grafik-baslik">Seri puanı aralığı · istikrar</div>' + yzKutuSVG(o, sira) + '</div></div></details>';
}
function yzYarisSVG(o, sira, son) {
    let d = o.durum, f = yzFormat(d), n = son + 1;
    let W = 760, H = 300, sol = 44, sag = 168, ust = 14, alt = 30, gw = W - sol - sag, gh = H - ust - alt;
    // Toplamlar hep birlikte yükseldiği için okunmuyordu → her seri sonunda LİDERE PUAN FARKI (lider = 0 çizgisi).
    let top_ = sira.map(function (r) { let t = 0, a = []; for (let i = 0; i < n; i++) { if (r.seriT[i] != null) t += r.seriT[i]; a.push(t); } return a; });
    let lider = []; for (let i = 0; i < n; i++) lider.push(Math.max.apply(null, top_.map(function (a) { return a[i]; })));
    let kum = top_.map(function (a) { return a.map(function (v, i) { return v - lider[i]; }); });
    let enAz = Math.min(-1, Math.min.apply(null, kum.map(function (a) { return Math.min.apply(null, a); })));
    let adim = -enAz > 120 ? 30 : -enAz > 60 ? 20 : -enAz > 25 ? 10 : -enAz > 10 ? 5 : 2, alt_ = Math.floor(enAz / adim) * adim;
    let X = function (i) { return sol + (n === 1 ? 0 : i / (n - 1) * gw); }, Y = function (v) { return ust + (v / alt_) * gh; };
    let izgara = '';
    for (let v = 0; v >= alt_; v -= adim) izgara += '<line x1="' + sol + '" x2="' + (sol + gw) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" class="yz-gr-izgara' + (v === 0 ? ' sifir' : '') + '"/><text x="' + (sol - 6) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" class="yz-gr-eksen">' + (v === 0 ? 'lider' : v) + '</text>';
    for (let i = 0; i < n; i++) izgara += '<text x="' + X(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" class="yz-gr-eksen">' + (i + 1) + '</text>';
    if (f.yari && f.yari < n) izgara += '<line x1="' + ((X(f.yari - 1) + X(f.yari)) / 2).toFixed(1) + '" x2="' + ((X(f.yari - 1) + X(f.yari)) / 2).toFixed(1) + '" y1="' + ust + '" y2="' + (ust + gh) + '" class="yz-gr-yari"/>';
    // isim etiketleri çakışmasın: uç y'lerini en az 13px aralıkla dağıt
    let uclar = sira.map(function (r, j) { return { j: j, y: Y(kum[j][n - 1]) }; }).sort(function (a, b) { return a.y - b.y; });
    for (let i = 1; i < uclar.length; i++) if (uclar[i].y - uclar[i - 1].y < 13) uclar[i].y = uclar[i - 1].y + 13;
    let etY = {}; uclar.forEach(function (u) { etY[u.j] = Math.min(H - alt + 6, u.y); });
    let cizgiler = sira.slice().map(function (r, j) { return { r: r, j: j }; }).reverse().map(function (x) {
        let r = x.r, j = x.j, renk = YZ_GRAFIK_RENK[j % YZ_GRAFIK_RENK.length], ilk3 = r.sira <= 3 && r.toplam > 0;
        let pts = kum[j].map(function (v, i) { return X(i).toFixed(1) + ',' + Y(v).toFixed(1); }).join(' ');
        let sonX = X(n - 1), sonY = Y(kum[j][n - 1]);
        return '<g class="yz-gr-cizgi' + (ilk3 ? ' ilk' : '') + '" data-k="' + esc(r.k) + '" onclick="yzGrafikVurgula(this)" style="--c:' + renk + '">'
            + '<polyline points="' + pts + '" class="yz-gr-tik"/><polyline points="' + pts + '" class="yz-gr-hat"/>'
            + kum[j].map(function (v, i) { return '<circle cx="' + X(i).toFixed(1) + '" cy="' + Y(v).toFixed(1) + '" r="' + (i === n - 1 ? 4.5 : 2.4) + '" class="yz-gr-nokta"><title>' + esc(r.ad) + ' · ' + (i + 1) + '. seri sonu: ' + top_[j][i] + ' puan' + (v ? ' (lidere ' + (-v) + ')' : ' (lider)') + '</title></circle>'; }).join('')
            + '<line x1="' + (sonX + 5) + '" y1="' + sonY.toFixed(1) + '" x2="' + (sonX + 12) + '" y2="' + etY[j].toFixed(1) + '" class="yz-gr-bag"/>'
            + '<text x="' + (sonX + 15) + '" y="' + (etY[j] + 4).toFixed(1) + '" class="yz-gr-ad">' + (ilk3 ? ['🥇', '🥈', '🥉'][r.sira - 1] + ' ' : r.sira + '. ') + esc(yzGrKisalt(yzKisaAd(r.ad), 13)) + ' · ' + top_[j][n - 1] + '</text></g>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="yz-gr-svg" role="img" aria-label="Seri seri toplam puan grafiği">' + izgara + cizgiler + '</svg>';
}
function yzGrKisalt(t, n) { t = String(t); return t.length > n ? t.slice(0, n - 1) + '…' : t; }
function yzGrafikVurgula(g) {
    let svg = g.closest('svg'), k = g.getAttribute('data-k'), zaten = g.classList.contains('secili');
    svg.querySelectorAll('.yz-gr-cizgi').forEach(function (x) { x.classList.remove('secili'); });
    svg.classList.toggle('vurgulu', !zaten);
    if (!zaten) { g.classList.add('secili'); g.parentNode.appendChild(g); }
}
function yzKutuSVG(o, sira) {
    let f = yzFormat(o.durum), maksSeri = f.ok * 10, liste = sira.filter(function (r) { return r.seriT.some(function (v) { return v != null; }); });
    let satirH = 24, W = 380, sol = 116, sag = 14, H = liste.length * satirH + 26, gw = W - sol - sag;
    let tum = []; liste.forEach(function (r) { r.seriT.forEach(function (v) { if (v != null) tum.push(v); }); });
    let alt_ = Math.max(0, Math.floor((Math.min.apply(null, tum) - 2) / 5) * 5), X = function (v) { return sol + (v - alt_) / Math.max(1, maksSeri - alt_) * gw; };
    let izgara = '';
    for (let v = alt_; v <= maksSeri; v += Math.max(5, Math.round((maksSeri - alt_) / 5 / 5) * 5)) izgara += '<line x1="' + X(v).toFixed(1) + '" x2="' + X(v).toFixed(1) + '" y1="4" y2="' + (H - 20) + '" class="yz-gr-izgara"/><text x="' + X(v).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle" class="yz-gr-eksen">' + v + '</text>';
    let satir = liste.map(function (r, i) {
        let v = r.seriT.filter(function (x) { return x != null; }), mn = Math.min.apply(null, v), mx = Math.max.apply(null, v), ort = v.reduce(function (a, b) { return a + b; }, 0) / v.length, y = 10 + i * satirH;
        let renk = YZ_GRAFIK_RENK[sira.indexOf(r) % YZ_GRAFIK_RENK.length];
        return '<g style="--c:' + renk + '"><text x="' + (sol - 8) + '" y="' + (y + 5) + '" text-anchor="end" class="yz-gr-ad kucuk">' + esc(yzGrKisalt(yzKisaAd(r.ad), 14)) + '</text>'
            + '<line x1="' + X(mn).toFixed(1) + '" x2="' + X(mx).toFixed(1) + '" y1="' + y + '" y2="' + y + '" class="yz-gr-aralik"/>'
            + v.map(function (x) { return '<circle cx="' + X(x).toFixed(1) + '" cy="' + y + '" r="2.2" class="yz-gr-seri"/>'; }).join('')
            + '<rect x="' + (X(ort) - 2).toFixed(1) + '" y="' + (y - 7) + '" width="4" height="14" rx="1.5" class="yz-gr-ort"><title>' + esc(r.ad) + ' · ort. ' + ort.toFixed(1) + ' · en düşük ' + mn + ' · en yüksek ' + mx + '</title></rect></g>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" class="yz-gr-svg" role="img" aria-label="Seri puanı aralıkları">' + izgara + satir + '</svg>'
        + '<div class="yz-alt" style="margin-top:4px">Çizgi = en düşük–en yüksek seri · dikey çubuk = ortalama. Kısa çizgi = istikrarlı.</div>';
}
// açık/kapalı hatırlanır — satır içi ontoggle KULLANILMAZ (bu dosyanın let'leri o bağlamda görünmüyor); toggle kabarcıklanmaz, yakalama ile dinlenir
document.addEventListener('toggle', function (e) { let t = e.target; if (t && t.getAttribute && t.getAttribute('data-yz-grafik')) _yz.grafikAcik = t.open; }, true);
(function () {
    let st = document.createElement('style'); st.id = 'yz-grafik-css';
    st.textContent = '.yz-grafik-kart summary{cursor:pointer;list-style:none}.yz-grafik-kart summary::-webkit-details-marker{display:none}'
        + '.yz-grafik-ikili{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:16px;margin-top:10px;align-items:start}'
        + '@media (max-width:900px){.yz-grafik-ikili{grid-template-columns:minmax(0,1fr)}}'
        + '@media (max-width:640px){.yz-grafik-kap{overflow-x:auto}.yz-grafik-kap .yz-gr-svg{min-width:600px}.yz-grafik-kap:last-child .yz-gr-svg{min-width:340px}}'
        + '.yz-grafik-kap{border:1px solid var(--border-color);border-radius:14px;padding:10px;background:var(--bg-main);min-width:0}'
        + '.yz-grafik-baslik{font-size:11.5px;font-weight:800;color:var(--text-muted);margin-bottom:4px}'
        + '.yz-gr-svg{width:100%;height:auto;display:block;color:var(--text-main);font-family:inherit}'
        + '.yz-gr-izgara{stroke:currentColor;stroke-opacity:.09;stroke-width:1}.yz-gr-izgara.sifir{stroke-opacity:.35;stroke-dasharray:5 4}.yz-gr-eksen{fill:currentColor;fill-opacity:.55;font-size:10.5px;font-variant-numeric:tabular-nums}'
        + '.yz-gr-yari{stroke:currentColor;stroke-opacity:.25;stroke-dasharray:4 4}'
        + '.yz-gr-hat{fill:none;stroke:var(--c);stroke-width:1.6;stroke-opacity:.45;stroke-linejoin:round;stroke-linecap:round}'
        + '.yz-gr-nokta{fill:var(--c);fill-opacity:.55}.yz-gr-bag{stroke:var(--c);stroke-opacity:.4}'
        + '.yz-gr-ad{fill:currentColor;fill-opacity:.7;font-size:11px;font-weight:700}.yz-gr-ad.kucuk{font-size:11px;fill-opacity:.85}'
        + '.yz-gr-cizgi{cursor:pointer}.yz-gr-tik{fill:none;stroke:transparent;stroke-width:14;pointer-events:stroke}.yz-gr-ad{pointer-events:all}.yz-gr-cizgi.ilk .yz-gr-hat{stroke-width:3.2;stroke-opacity:1}.yz-gr-cizgi.ilk .yz-gr-nokta{fill-opacity:1}.yz-gr-cizgi.ilk .yz-gr-ad{fill:var(--c);fill-opacity:1;font-weight:900}'
        + '.yz-gr-svg.vurgulu .yz-gr-cizgi{opacity:.18}.yz-gr-svg.vurgulu .yz-gr-cizgi.secili{opacity:1}.yz-gr-cizgi.secili .yz-gr-hat{stroke-width:3.6;stroke-opacity:1}.yz-gr-cizgi.secili .yz-gr-ad{fill:var(--c);fill-opacity:1;font-weight:900}.yz-gr-cizgi.secili .yz-gr-nokta{fill-opacity:1}'
        + '.yz-gr-aralik{stroke:var(--c);stroke-width:6;stroke-linecap:round;stroke-opacity:.28}.yz-gr-seri{fill:var(--c);fill-opacity:.75}.yz-gr-ort{fill:currentColor}'
        + '.yz-dg-cub{min-width:120px}.yz-dg-cub span{display:flex;height:12px;border-radius:6px;overflow:hidden;gap:1px}.yz-dg-cub i{display:block;min-width:2px}'
        + '.yz-dg-cub i.yz-r-sari{background:#facc15}.yz-dg-cub i.yz-r-kirmizi{background:#ef4444}.yz-dg-cub i.yz-r-mavi{background:#3b82f6}.yz-dg-cub i.yz-r-siyah{background:#334155}.yz-dg-cub i.yz-r-beyaz{background:#e2e8f0}.yz-dg-cub i.yz-r-kacan{background:#64748b;opacity:.5}';
    document.head.appendChild(st);
})();

// ================================================================================================
// 🎯 TV "Hedef Kâğıdı" teması (2026-10-06, kullanıcı 3 seçenekten B'yi seçti): açık krem zemin, her seri puanı
// hedef halkası renginde daire, toplamın altında lidere göre çubuk. Varsayılan bu; TV kontrollerindeki ☀️/🌙 ile
// eski koyu görünüme dönülebilir (bu cihazda hatırlanır). Yalnız CSS + seri hücresindeki .yz-sv span'ı.
// Bant: seri puanının ok başına ortalaması (3 ve 6 okta aynı ölçek): ≥9.67 → 10, ≥9 → 9, ≥8 → 8, ≥7 → 7, ≥6 → 6, ≥5 → 5.
// ================================================================================================
function yzSeriBant(v, ok) { let a = v / (ok || 3); return a >= 9.66 ? 'b10' : a >= 9 ? 'b9' : a >= 8 ? 'b8' : a >= 7 ? 'b7' : a >= 6 ? 'b6' : a >= 5 ? 'b5' : 'b0'; }
function yzTvTema() { try { return localStorage.getItem('dag_yz_tv_tema') || 'kagit'; } catch (e) { return 'kagit'; } }
function yzTvTemaDegis() { try { localStorage.setItem('dag_yz_tv_tema', yzTvTema() === 'kagit' ? 'koyu' : 'kagit'); } catch (e) {} _yz.tvHam = null; yzTvCiz(); }
function yzKagitCss() {
    if (document.getElementById('yz-kagit-css')) return;
    let K = '#yz-tv.kagit';
    if (!document.getElementById('tvk-font')) { let l = document.createElement('link'); l.id = 'tvk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700;800&display=swap'; document.head.appendChild(l); }
    let st = document.createElement('style'); st.id = 'yz-kagit-css';
    st.textContent = [
        '.yz-sv{display:inline-flex;align-items:center;justify-content:center}',
        '.yz-lider-cub{display:none}',
        // KREM RAFİNE (2026-10-27, kullanıcı: "TV'yi düzeltelim, daha profesyonel ve anlamlı görünsün; şu anki gibi ama görsel açıdan
        // daha iyisi" → taslak https://claude.ai/artifact/XkEz8i27nKp7UbJ8spzPxt "Krem kâğıt (rafine)"). Düzen aynı; rakamlar
        // Barlow Condensed, seri puanları yumuşak köşeli renkli rozet, şu anki seri sütunu renkli, ilk üçe madalya, TOPLAM vurgulu.
        K + '{background:#f4efe6;color:#1d1a16;--tvk-kart:#fffdf9;--tvk-cizgi:#e7dfd2;--tvk-soluk:#7b7266;--tvk-vurgu:#d9472b;--tvk-sayi:"Barlow Condensed","Arial Narrow",sans-serif}',
        K + ' .yz-tv-kimlik{border-left:.45vw solid var(--tvk-vurgu)}',
        K + ' .yz-tv-logo{color:var(--tvk-vurgu);letter-spacing:.3em;font-weight:900}' + K + ' .yz-tv-ad{color:#1d1a16;font-family:Archivo,Poppins,sans-serif;font-weight:900;letter-spacing:-.01em;text-transform:uppercase}' + K + ' .yz-tv-alt{color:var(--tvk-soluk);font-weight:700}',
        K + ' .yz-tv-seri{background:var(--tvk-kart);border:1px solid var(--tvk-cizgi);border-radius:1.2vw;box-shadow:0 1px 0 rgba(29,26,22,.04),0 10px 30px rgba(29,26,22,.08)}' + K + ' .yz-tv-seri-et{color:var(--tvk-soluk);letter-spacing:.24em;font-weight:900}' + K + ' .yz-tv-seri-top{color:var(--tvk-soluk)}' + K + ' .yz-tv-seri b{color:#1d1a16;font-family:var(--tvk-sayi);font-weight:800}' + K + ' .yz-tv-bek{color:var(--tvk-soluk);font-weight:800}',
        K + ' .yz-sayac{border-radius:1.2vw;box-shadow:0 10px 30px rgba(29,26,22,.1)}' + K + ' .yz-sayac-sure{font-family:var(--tvk-sayi);font-weight:800}' + K + ' .yz-sayac-alt{letter-spacing:.22em;font-weight:900}' + K + ' .yz-sayac.hazir{background:#ebe4d7;color:#1d1a16}',
        K + ' .yz-tv-k{background:var(--tvk-kart);border:1px solid var(--tvk-cizgi);color:#5a5249;box-shadow:none}' + K + ' .yz-tv-k.ana{background:#1d1a16;border-color:#1d1a16;color:#fff}' + K + ' .yz-tv-k.yesil{background:#16a34a;border-color:#16a34a;color:#fff}',
        K + ' .yz-tv-kapat{background:var(--tvk-kart);color:#1d1a16;border-color:var(--tvk-cizgi)}',
        K + ' .yz-tv-tablo{background:var(--tvk-kart);border:1px solid var(--tvk-cizgi);border-radius:1.2vw;box-shadow:0 1px 0 rgba(29,26,22,.04),0 10px 30px rgba(29,26,22,.08);overflow:hidden}',
        K + ' .yz-tablo{color:#1d1a16;font-variant-numeric:tabular-nums}',
        K + ' .yz-tablo th{background:var(--tvk-kart);color:var(--tvk-soluk);border-bottom:1px solid var(--tvk-cizgi);font-family:Archivo,Poppins,sans-serif!important;letter-spacing:.16em;font-weight:900!important;font-size:calc(var(--yz-satir) * .22)!important}',
        K + ' .yz-tablo td{border-bottom:1px solid #efe8dc}',
        K + ' .yz-tablo tbody tr:nth-child(even){background:#faf6ef}',
        K + ' .yz-tablo .ad{font-weight:800;color:#1d1a16;letter-spacing:-.01em}' + K + ' .yz-tablo .ad .yz-yuz{box-shadow:0 0 0 2px var(--tvk-cizgi)}',
        K + ' .yz-tablo .hdf{color:var(--tvk-soluk);font-family:var(--tvk-sayi);font-weight:700}',
        // sıra: ilk üçe madalya
        K + ' .yz-tablo td.sira{font-family:var(--tvk-sayi);font-weight:800;font-size:1.25em;background:transparent!important;box-shadow:none!important;color:var(--tvk-soluk);position:relative;z-index:0;text-align:center}',
        K + ' .yz-tablo tr.p1 td.sira,' + K + ' .yz-tablo tr.p2 td.sira,' + K + ' .yz-tablo tr.p3 td.sira{color:#3b2a00!important}',
        K + ' .yz-tablo tr.p1 td.sira::before,' + K + ' .yz-tablo tr.p2 td.sira::before,' + K + ' .yz-tablo tr.p3 td.sira::before{content:"";position:absolute;left:50%;top:50%;width:calc(var(--yz-satir) * .6);height:calc(var(--yz-satir) * .6);transform:translate(-50%,-50%);border-radius:50%;z-index:-1}',
        K + ' .yz-tablo tr.p1 td.sira::before{background:linear-gradient(145deg,#ffe08a,#e9b42f)}' + K + ' .yz-tablo tr.p2 td.sira::before{background:linear-gradient(145deg,#f1f5f9,#b8c2cf)}' + K + ' .yz-tablo tr.p3 td.sira::before{background:linear-gradient(145deg,#f5c9a0,#c98a55)}',
        K + ' .yz-tablo tr.p1{background:linear-gradient(90deg,rgba(233,180,47,.12),transparent 45%)!important}',
        // seri puanları: yumuşak köşeli rozet; şu anki seri sütunu renkli
        K + ' .yz-tablo .s{padding:0 .12vw}',
        K + ' .yz-tablo .s.aktif{background:#fff4e0;color:#1d1a16}' + K + ' .yz-tablo th.s.aktif{color:var(--tvk-vurgu)}' + K + ' .yz-tablo td.s.aktif .yz-sv{outline:2px solid var(--tvk-vurgu);outline-offset:2px}',
        K + ' .yz-tablo td.s.bos{color:#d9d2c5}',
        K + ' .yz-sv{width:calc(var(--yz-satir) * .82);height:calc(var(--yz-satir) * .62);max-width:100%;border-radius:calc(var(--yz-satir) * .16);font-family:var(--tvk-sayi);font-weight:700;font-size:.92em;line-height:1}',
        K + ' .yz-sv.b10{background:#f5cf3d;color:#3a2e00;box-shadow:inset 0 0 0 2px #e0a800}' + K + ' .yz-sv.b9{background:#f7d64a;color:#4a3b00}',
        K + ' .yz-sv.b8{background:#ef7d6f;color:#fff}' + K + ' .yz-sv.b7{background:#f4a59b;color:#5a1d16}',
        K + ' .yz-sv.b6{background:#6aa8ea;color:#fff}' + K + ' .yz-sv.b5{background:#a9cbf2;color:#0b2a4d}' + K + ' .yz-sv.b0{background:#3a3530;color:#fff}',
        K + ' .yz-tablo .yari{color:var(--tvk-soluk);font-family:var(--tvk-sayi);font-weight:700}' + K + ' .yz-tablo th.yari{color:var(--tvk-soluk)}',
        // TOPLAM vurgulu + lidere göre çubuk
        K + ' .yz-tablo .top{background:#fbe9e4!important;color:#1d1a16;font-family:var(--tvk-sayi);font-weight:800;font-size:1.3em;position:relative}' + K + ' .yz-tablo th.top{background:#fbe9e4!important;color:var(--tvk-vurgu)}',
        K + ' .yz-lider-cub{display:block;height:.14em;margin:.1em auto 0;width:80%;background:#eadfd4;border-radius:99px;overflow:hidden}' + K + ' .yz-lider-cub b{display:block;height:100%;background:var(--tvk-vurgu);border-radius:99px}',
        K + ' .yz-tablo tr.p1 .yz-lider-cub b{background:#e0a800}',
        // hedef / tempo: renkli çip
        K + ' .yz-tablo .tmp,' + K + ' .yz-tablo .on,' + K + ' .yz-tablo .x{color:var(--tvk-soluk);font-family:var(--tvk-sayi);font-weight:700}',
        K + ' .yz-tablo td.tmp.ust{color:#15803d}' + K + ' .yz-tablo td.tmp.alt{color:#b91c1c}',
        K + ' .yz-tablo td.hr .yuk{color:#15803d}' + K + ' .yz-tablo td.hr .dus{color:#b91c1c}',
        K + ' .yz-tablo tr.yeni td{animation:yzKagitYeni 3s ease-out}',
        '@keyframes yzKagitYeni{0%,25%{box-shadow:inset 0 0 0 999px rgba(22,163,74,.16)}100%{box-shadow:none}}',
        K + ' .yz-tablo tr.tv-tik:hover td{background:rgba(29,26,22,.04)}' + K + ' .yz-tablo td.tik:hover{outline:2px solid var(--tvk-vurgu)}',
        K + ' .yz-grup-bas{color:#b4581c}',
        K + ' .yz-tablo tr.yz-ayrac td{background:#efe8da;color:#15803d}',
        K + ' .yz-tv-sayfa{background:#fffdf8;color:#1d1a16;border-color:#cfc6b6}',
        K + ' .yz-tv-pod{background:#fffdf8;border:2px solid #1d1a16;color:#1d1a16}',
        K + ' .yz-tv-dy{background:#fffdf8;color:#1d1a16;box-shadow:0 10px 40px rgba(0,0,0,.18)}',
        '@media (prefers-reduced-motion:reduce){' + K + ' .yz-tablo tr.yeni td{animation:none}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ================================================================================================
// 🖱 Sporcu üzerine gelince grafik kartı (2026-10-06, kullanıcı: "sporcunun üstünde mouse durursa grafiği açılsın").
// Sıralama tablosunun (TV, tur ekranı, sonuç) bir satırında fare ~0,25 sn durunca imlecin yanında kart: seri seri
// puan grafiği (ortalama çizgisiyle), toplam, lidere fark, 10 / X, ortalama, en iyi seri. Satırdan çıkınca kapanır.
// Dokunmatikte açılmaz (orada satıra dokunmak skor girişini açar). Tek bir yüzen öğe, delegasyonla; tablolar
// yeniden çizilse de çalışır.
// ================================================================================================
let _yzHov = { k: null, z: null, el: null };
function yzHoverKart(k, x, y) {
    let o = yzOku(), d = o.durum; if (!d) return;
    let sira = yzSiralama(o), r = sira.find(function (q) { return q.k === k; }); if (!r) return;
    let f = yzFormat(d), lider = sira.length ? sira[0].toplam : 0, v = r.seriT.map(function (x, i) { return { x: x, i: i }; }).filter(function (q) { return q.x != null; });
    let el = _yzHov.el; if (!el) { el = _yzHov.el = document.createElement('div'); el.className = 'yz-hov'; document.body.appendChild(el); }
    let tv = !!document.getElementById('yz-tv'), kagit = tv && document.getElementById('yz-tv').classList.contains('kagit');
    el.classList.toggle('kagit', kagit || !tv && false);
    let gecmis = yzGecmisTurlar(k, d), onceki = gecmis.filter(function (g) { return g.format === d.ayar.format && g.seriT; }).slice(-1)[0] || null, bek = r.ortOk ? r.ortOk * f.ok : null;
    if (v.length) return yzHoverKart2(el, o, d, f, r, v, lider, gecmis, onceki, bek, x, y);
    let maks = f.ok * 10, W = 300, H = 110, sol = 4, sag = 4, ust = 14, alt = 16, gw = W - sol - sag, gh = H - ust - alt;
    let mn = v.length ? Math.min.apply(null, v.map(function (q) { return q.x; })) : 0, taban = Math.max(0, Math.floor((mn - 2) / 2) * 2);
    let X = function (i) { return sol + (f.seri === 1 ? gw / 2 : i / (f.seri - 1) * gw); }, Y = function (val) { return ust + gh - (val - taban) / Math.max(1, maks - taban) * gh; };
    let ort = v.length ? v.reduce(function (a, q) { return a + q.x; }, 0) / v.length : 0, en = v.reduce(function (a, q) { return !a || q.x > a.x ? q : a; }, null);
    let pts = v.map(function (q) { return X(q.i).toFixed(1) + ',' + Y(q.x).toFixed(1); }).join(' ');
    let renk = r.sira === 1 ? '#c99a06' : r.sira === 2 ? '#7c8794' : r.sira === 3 ? '#b4581c' : '#d92c20';
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="yz-hov-svg">'
        + (v.length ? '<line x1="' + sol + '" x2="' + (W - sag) + '" y1="' + Y(ort).toFixed(1) + '" y2="' + Y(ort).toFixed(1) + '" class="yz-hov-ort"/><text x="' + (W - sag) + '" y="' + (Y(ort) - 3).toFixed(1) + '" text-anchor="end" class="yz-hov-et">ort. ' + ort.toFixed(1) + '</text>' : '')
        + (v.length > 1 ? '<polygon points="' + X(v[0].i).toFixed(1) + ',' + (ust + gh) + ' ' + pts + ' ' + X(v[v.length - 1].i).toFixed(1) + ',' + (ust + gh) + '" fill="' + renk + '" opacity=".12"/><polyline points="' + pts + '" fill="none" stroke="' + renk + '" stroke-width="2.4" stroke-linejoin="round"/>' : '')
        + v.map(function (q) { return '<circle cx="' + X(q.i).toFixed(1) + '" cy="' + Y(q.x).toFixed(1) + '" r="' + (en && q.i === en.i ? 4.5 : 3) + '" fill="' + (en && q.i === en.i ? '#16a34a' : renk) + '"/><text x="' + X(q.i).toFixed(1) + '" y="' + (Y(q.x) - 7).toFixed(1) + '" text-anchor="middle" class="yz-hov-deg">' + q.x + '</text>'; }).join('')
        + Array.from({ length: f.seri }, function (_, i) { return '<text x="' + X(i).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="yz-hov-et">' + (i + 1) + '</text>'; }).join('') + '</svg>';
    el.innerHTML = '<div class="yz-hov-ust"><span class="yz-hov-sira" style="background:' + renk + '">' + r.sira + '</span><b>' + esc(r.ad) + '</b><span class="yz-hov-hdf">' + esc(r.hedef || '') + '</span></div>'
        + '<div class="yz-hov-sayi"><span><b>' + r.toplam + '</b><small>toplam</small></span><span><b>' + (r.sira === 1 ? '—' : '−' + (lider - r.toplam)) + '</b><small>' + (r.sira === 1 ? 'lider' : 'lidere') + '</small></span><span><b>' + (r.ok ? (r.toplam / r.ok).toFixed(2) : '–') + '</b><small>ok ort.</small></span><span><b>' + r.on + '<i>/' + r.x + '</i></b><small>10+X / X</small></span></div>'
        + svg + (en ? '<div class="yz-hov-alt">En iyi seri: <b>' + (en.i + 1) + '.</b> (' + en.x + ')' + (r.hedefPuan ? ' · hedef ' + r.hedefPuan : '') + '</div>' : '<div class="yz-hov-alt">Henüz seri girilmedi.</div>');
    yzHoverKonum(x, y); el.classList.add('acik');
}
function yzHoverKart2(el, o, d, f, r, v, lider, gecmis, onceki, bek, mx, my) {
    let W = 320, H = 132, sol = 6, sag = 6, ust = 16, alt = 16, gw = W - sol - sag, gh = H - ust - alt, n = f.seri, bw = Math.max(4, Math.min(18, gw / n * 0.62));
    let degerler = v.map(function (q) { return q.x; }).concat(bek ? [bek] : []).concat(onceki ? onceki.seriT.filter(function (q) { return q != null; }) : []);
    let mn = Math.min.apply(null, degerler), taban = Math.max(0, Math.floor((mn - f.ok) / 2) * 2), maks = Math.min(f.ok * 10, Math.max.apply(null, degerler) + 2);
    let X = function (i) { return sol + (i + 0.5) / n * gw; }, Y = function (val) { return ust + gh - (val - taban) / Math.max(1, maks - taban) * gh; };
    let ort = v.reduce(function (a, q) { return a + q.x; }, 0) / v.length, en = v.reduce(function (a, q) { return !a || q.x > a.x ? q : a; }, null);
    let renk = r.sira === 1 ? '#c99a06' : r.sira === 2 ? '#7c8794' : r.sira === 3 ? '#b4581c' : '#d92c20';
    let svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="yz-hov-svg">';
    v.forEach(function (q) { let ustu = bek ? q.x >= bek : q.x >= ort; svg += '<rect x="' + (X(q.i) - bw / 2).toFixed(1) + '" y="' + Y(q.x).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, ust + gh - Y(q.x)).toFixed(1) + '" rx="2" fill="' + (ustu ? '#5ec98b' : '#f59e5b') + '" opacity="' + (en && q.i === en.i ? 1 : .78) + '"/><text x="' + X(q.i).toFixed(1) + '" y="' + (Y(q.x) - 3).toFixed(1) + '" text-anchor="middle" class="yz-hov-deg">' + q.x + '</text>'; });
    if (onceki) { let op = onceki.seriT.map(function (q, i) { return q == null || i >= n ? null : X(i).toFixed(1) + ',' + Y(q).toFixed(1); }).filter(Boolean).join(' '); if (op) svg += '<polyline points="' + op + '" fill="none" stroke="#a1a1aa" stroke-width="1.6" stroke-dasharray="3 3"/>'; }
    if (bek) svg += '<line x1="' + sol + '" x2="' + (W - sag) + '" y1="' + Y(bek).toFixed(1) + '" y2="' + Y(bek).toFixed(1) + '" stroke="#7fb0f5" stroke-width="1.5" stroke-dasharray="6 4"/><text x="' + (W - sag) + '" y="' + (Y(bek) - 3).toFixed(1) + '" text-anchor="end" class="yz-hov-et" style="fill:#7fb0f5">kendi ort. ' + bek.toFixed(1).replace('.', ',') + '</text>';
    svg += Array.from({ length: n }, function (_, i) { return '<text x="' + X(i).toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="yz-hov-et">' + (i + 1) + '</text>'; }).join('') + '</svg>';
    // özet cümleler
    let cumle = [];
    if (bek) { let ustu = v.filter(function (q) { return q.x >= bek; }).length; cumle.push((ustu * 2 >= v.length ? '🟢 ' : '🟠 ') + v.length + ' seriden <b>' + ustu + '</b>\'i kendi ortalamasının üstünde'); }
    if (r.girilen < f.seri && r.girilen >= 2) { let tahmin = Math.round(r.toplam / r.girilen * f.seri), gecen = gecmis.filter(function (g) { return g.format === d.ayar.format; }).slice(-1)[0]; cumle.push('⏱ Bu gidişle bitiş ≈ <b>' + tahmin + '</b>' + (gecen ? ' · geçen tur ' + gecen.toplam + ' (' + (tahmin - gecen.toplam >= 0 ? '+' : '') + (tahmin - gecen.toplam) + ')' : '')); }
    if (v.length >= 4) { let y1 = v.slice(0, Math.floor(v.length / 2)), y2 = v.slice(Math.floor(v.length / 2)), o1 = y1.reduce(function (a, q) { return a + q.x; }, 0) / y1.length, o2 = y2.reduce(function (a, q) { return a + q.x; }, 0) / y2.length, df = o2 - o1; let sd = Math.sqrt(v.reduce(function (a, q) { return a + (q.x - ort) * (q.x - ort); }, 0) / v.length), kot = v.reduce(function (a, q) { return !a || q.x < a.x ? q : a; }, null);
        cumle.push(Math.abs(df) < f.ok * 0.4 ? (sd >= f.ok * 0.8 ? '🎢 Dalgalı: en iyi ' + en.x + ', en zayıf ' + kot.x + ' (' + (en.x - kot.x) + ' puan fark) — istikrar çalışılabilir' : '➖ Seriler istikrarlı (en iyi ' + en.x + ', en zayıf ' + kot.x + ')') : df > 0 ? '📈 Giderek açılıyor (+' + df.toFixed(1).replace('.', ',') + '/seri)' : '📉 Son serilerde düşüş (' + df.toFixed(1).replace('.', ',') + '/seri) — dinlenme / odak?'); }
    if (gecmis.length) { let bugun = r.toplam / r.ok, l = gecmis.map(function (g) { return g.okOrt; }).concat([bugun]); cumle.push('🗓 Son ' + gecmis.length + ' tur (ok başı): ' + gecmis.map(function (g) { return g.okOrt.toFixed(1).replace('.', ','); }).join(' → ') + ' → <b>bugün ' + bugun.toFixed(1).replace('.', ',') + '</b> ' + yzMiniCizgi(l, 60, 16, bugun >= gecmis[gecmis.length - 1].okOrt ? '#5ec98b' : '#f08a8a')); }
    else cumle.push('🆕 Bu mesafede ilk turu — sonraki turlarda karşılaştırılır');
    let ef = r.ortOk ? r.toplam / r.ok - r.ortOk : null;
    el.innerHTML = '<div class="yz-hov-ust"><span class="yz-hov-sira" style="background:' + renk + '">' + r.sira + '</span><b>' + esc(r.ad) + '</b><span class="yz-hov-hdf">' + esc(r.hedef || '') + '</span></div>'
        + '<div class="yz-hov-sayi"><span><b>' + r.toplam + '</b><small>toplam</small></span><span><b>' + (r.sira === 1 ? '—' : '−' + (lider - r.toplam)) + '</b><small>' + (r.sira === 1 ? 'lider' : 'lidere') + '</small></span><span><b>' + (r.toplam / r.ok).toFixed(2) + '</b><small>ok ort.' + (ef != null ? ' <i style="color:' + (ef >= 0 ? '#5ec98b' : '#f08a8a') + ';font-style:normal">' + (ef >= 0 ? '+' : '') + ef.toFixed(2) + '</i>' : '') + '</small></span><span><b>' + r.on + '<i>/' + r.x + '</i></b><small>10+X / X</small></span></div>'
        + svg
        + '<div class="yz-hov-lej"><span><i style="background:#5ec98b"></i>ort. üstü</span><span><i style="background:#f59e5b"></i>altı</span>' + (bek ? '<span><i class="cizgi" style="border-color:#7fb0f5"></i>kendi ort.</span>' : '') + (onceki ? '<span><i class="cizgi" style="border-color:#a1a1aa"></i>geçen tur ' + esc(yzTarihTR(onceki.tarih)) + '</span>' : '') + '</div>'
        + '<div class="yz-hov-cumle">' + cumle.slice(0, 2).map(function (c) { return '<div>' + c + '</div>'; }).join('') + '</div>';
    yzHoverKonum(mx, my); el.classList.add('acik');
}
function yzHoverKonum(x, y) {
    let el = _yzHov.el; if (!el) return;
    let w = el.offsetWidth || 340, h = el.offsetHeight || 260, px = x + 22, py = y + 18;
    if (px + w > innerWidth - 8) px = x - w - 22; if (py + h > innerHeight - 8) py = innerHeight - h - 8;
    el.style.left = Math.max(8, px) + 'px'; el.style.top = Math.max(8, py) + 'px';
}
function yzHoverKapat() { clearTimeout(_yzHov.z); _yzHov.k = null; if (_yzHov.el) _yzHov.el.classList.remove('acik'); }
document.addEventListener('mouseover', function (e) {
    if (e.pointerType === 'touch' || (window.matchMedia && !matchMedia('(hover: hover)').matches)) return;
    let tr = e.target && e.target.closest && e.target.closest('table.yz-tablo tr[data-k]');
    if (!tr) { if (_yzHov.k) yzHoverKapat(); return; }
    let k = tr.getAttribute('data-k'); if (k === _yzHov.k) return;
    clearTimeout(_yzHov.z); if (_yzHov.el) _yzHov.el.classList.remove('acik'); _yzHov.k = k;
    let x = e.clientX, y = e.clientY;
    _yzHov.z = setTimeout(function () { if (_yzHov.k === k) yzHoverKart(k, x, y); }, 250);
}, true);
document.addEventListener('mousemove', function (e) { if (_yzHov.el && _yzHov.el.classList.contains('acik')) yzHoverKonum(e.clientX, e.clientY); }, { passive: true });
document.addEventListener('mousedown', function () { yzHoverKapat(); }, true);
(function () {
    let st = document.createElement('style'); st.id = 'yz-hov-css';
    st.textContent = '.yz-hov-lej{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11px;font-weight:700;color:#a1a1aa;margin-top:2px}.yz-hov-lej i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}.yz-hov-lej i.cizgi{height:0;border-top:2px dashed;border-radius:0;width:14px;vertical-align:3px}'
        + '.yz-hov-cumle{display:grid;gap:3px;margin-top:6px;padding-top:6px;border-top:1px solid #3f3f46;font-size:12px;line-height:1.35}.yz-hov-cumle .yz-mini{width:60px;height:16px;vertical-align:-3px;color:#f4f4f5}'
        + '.yz-tablo td.gel .yz-gel-ic{display:inline-flex;align-items:center;gap:.35em;white-space:nowrap}.yz-tablo td.gel .yz-mini{width:2.6em;height:1em;flex:none}.yz-tablo td.gel .yz-gel-say{display:inline-flex;flex-direction:column;align-items:flex-end;line-height:1}.yz-tablo td.gel .yz-gel-say small{font-size:.58em;font-weight:700;opacity:.8}'
        + '.yz-hov{position:fixed;z-index:2147483600;width:clamp(270px,18vw,330px);pointer-events:none;opacity:0;transform:translateY(6px) scale(.98);transition:opacity .15s ease,transform .15s ease;background:#27272c;color:#f4f4f5;border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px 8px;box-shadow:0 12px 32px rgba(0,0,0,.45);font-family:inherit}'
        + '.yz-hov.acik{opacity:1;transform:none}'
        + '.yz-hov-ust{display:flex;align-items:center;gap:8px}.yz-hov-ust b{font-size:15px;font-weight:900;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
        + '.yz-hov-sira{min-width:26px;height:26px;border-radius:8px;color:#fff;font-weight:900;display:flex;align-items:center;justify-content:center;font-size:14px}'
        + '.yz-hov-hdf{font-size:11px;font-weight:800;color:#a1a1aa;font-family:"Roboto Mono",monospace}'
        + '.yz-hov-sayi{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:8px 0 4px}.yz-hov-sayi span{display:flex;flex-direction:column;align-items:center;background:#323238;border-radius:9px;padding:5px 2px}'
        + '.yz-hov-sayi b{font-size:15px;font-weight:900;font-variant-numeric:tabular-nums}.yz-hov-sayi b i{font-style:normal;font-size:.7em;color:#a1a1aa}.yz-hov-sayi small{font-size:10px;color:#a1a1aa;font-weight:700}'
        + '.yz-hov-svg{width:100%;height:auto;display:block}.yz-hov-ort{stroke:#a1a1aa;stroke-dasharray:4 4;stroke-width:1}.yz-hov-et{font-size:9px;fill:#a1a1aa;font-weight:700}.yz-hov-deg{font-size:9.5px;fill:#f4f4f5;font-weight:800}'
        + '.yz-hov-alt{font-size:11.5px;color:#a1a1aa;margin-top:4px}.yz-hov-alt b{color:#f4f4f5}'
        + '@media (prefers-reduced-motion:reduce){.yz-hov{transition:none}}';
    document.head.appendChild(st);
})();
// 📺 TV açıkken giriş penceresinde her ok girişi "Şimdi atıyor" şeridine de yansısın (aynı cihazda TV + giriş, 2026-10-21)
(function () { let asil = yzGirisCiz; yzGirisCiz = function () { let r = asil.apply(this, arguments); try { if (_yz.tv) yzTvSimdiTazele(); } catch (e) {} return r; }; })();

// ================================================================================================
// 🤖 HAYALİ RAKİP SAHNESİ (v408, 2026-11-12 — kullanıcı: "küçük yaş grubu, herkes hayali tek rakibe karşı; görseli çok kötü,
// TV ekranı da yok"). Tablet ve TV AYNI sahneyi çizer: solda SINIF (herkes birlikte), sağda robot rakip; altta yarış pisti
// (set / toplam / tur hedefine göre), tur kutuları, robotun konuşma balonu ve çocuk düğmeleri (dokun → skor gir,
// aynı yzTkGirisAc penceresi → kmYarismaSeriKaydet). Çocuklara puan SIRALAMASI gösterilmez (yalnız "bu turda attı ✓").
// ================================================================================================
let _yzHy = { sayim: {}, son: null, botN: 0, botSon: null, gizli: null, konus: null };
function yzHyVeri() {
    try { if (typeof _kmHayaliRakipGuncelle === 'function') _kmHayaliRakipGuncelle(); } catch (e) {}
    let A = _kmTakimlar[0], B = _kmTakimlar[1] || { ad: 'Robot', renk: '#a78bfa', uyeler: [] };
    let ta = _kmYarismaTurBazliPuanlar(A), tb = (_kmHayaliTurlar || []).slice(); if (_yzHy.gizli != null) tb = tb.slice(0, _yzHy.gizli); // robot atışı oynayana kadar sonucu sakla
    let deg = null;
    try { deg = kmYarismaMacSonucDegerlendir([{ t: A, idx: 0, turlar: ta }, { t: B, idx: 1, turlar: tb }]); } catch (e) {}
    let z = HAYALI_ZORLUKLER[_kmHayaliZorluk] || HAYALI_ZORLUKLER.dengeli;
    try { if (deg && deg.durum === 'bitti' && _yzHy.gizli == null && B.hyMac) yzHySonucIsle(deg.kazananIdx, B); } catch (e) {}
    return { A: A, B: B, ta: ta, tb: tb, deg: deg, uyeler: yzTkUyeler(A, _kmYarismaBaslangicPuan, false), z: z, zor: HAYALI_ZORLUKLER[_kmHayaliZorluk] ? _kmHayaliZorluk : 'dengeli', yorum: (_kmHayaliYorumGecmisi[0] || {}).metin || '' };
}
function yzHySonTespit(v) {
    let simdi = Date.now();
    v.uyeler.forEach(function (u) { let n = u.seriler.length, e = _yzHy.sayim[u.k]; if (e != null && n > e) _yzHy.son = { k: u.k, ad: u.ad, z: simdi }; _yzHy.sayim[u.k] = n; });
    if (v.tb.length > _yzHy.botN && _yzHy.botN > 0 || (v.tb.length === 1 && _yzHy.botN === 0)) _yzHy.botSon = { p: v.tb[v.tb.length - 1], z: simdi };
    _yzHy.botN = v.tb.length;
    return { son: _yzHy.son && simdi - _yzHy.son.z < 6000 ? _yzHy.son : null, bot: _yzHy.botSon && simdi - _yzHy.botSon.z < 6000 ? _yzHy.botSon : null };
}
function yzHyRobotSVG(zor, kizgin) {
    let r = zor === 'usta' ? '#f43f5e' : zor === 'rookie' ? '#34d399' : '#a78bfa', g = zor === 'usta' ? '#fde047' : '#67e8f9';
    let kas = zor === 'usta' ? '<path d="M30 40 L44 45 M70 40 L56 45" stroke="#0b1020" stroke-width="4" stroke-linecap="round"/>' : '';
    let agiz = kizgin ? '<path d="M38 66 Q50 58 62 66" stroke="' + g + '" stroke-width="4" fill="none" stroke-linecap="round"/>' : '<path d="M38 62 Q50 72 62 62" stroke="' + g + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
    return '<svg class="yz-hy-robot" viewBox="0 0 100 120" aria-hidden="true"><line x1="50" y1="6" x2="50" y2="20" stroke="' + r + '" stroke-width="4"/><circle class="yz-hy-anten" cx="50" cy="6" r="5" fill="' + g + '"/>'
        + '<rect x="18" y="20" width="64" height="58" rx="16" fill="' + r + '"/><rect x="26" y="32" width="48" height="38" rx="10" fill="#0b1020"/>'
        + '<circle class="yz-hy-goz" cx="40" cy="48" r="6" fill="' + g + '"/><circle class="yz-hy-goz" cx="60" cy="48" r="6" fill="' + g + '"/>' + kas + agiz
        + '<rect x="10" y="40" width="8" height="20" rx="4" fill="' + r + '"/><rect x="82" y="40" width="8" height="20" rx="4" fill="' + r + '"/>'
        + '<rect x="30" y="82" width="40" height="30" rx="10" fill="' + r + '" opacity=".85"/><circle cx="50" cy="97" r="7" fill="' + g + '" opacity=".9"/></svg>';
}
function yzHyHTML(v, olay, tv) {
    let d = v.deg, k = d ? d.kural : null, setMod = !k || k.hedefTip === 'set';
    let topA = v.ta.reduce(function (a, b) { return a + b; }, 0), topB = v.tb.reduce(function (a, b) { return a + b; }, 0);
    let buyuk = setMod && d ? d.setSonuc.setPuanlari : [topA, topB];
    let ilerle = function (i) {
        if (!k) return 0;
        if (k.hedefTip === 'set') return Math.min(1, (d.setSonuc.setPuanlari[i] || 0) / (k.hedefSetPuani || 6));
        if (k.hedefTip === 'toplam') return Math.min(1, (i ? topB : topA) / (k.hedefPuan || 1));
        let m = Math.max(topA, topB, 1); return (i ? topB : topA) / m * Math.min(1, v.ta.length / (k.hedefTur || 1));
    };
    let kaz = d && d.durum === 'bitti' ? d.kazananIdx : null, ek = d && d.durum === 'shootoff', adA = /^Takım [0-9]+$/.test(v.A.ad || '') ? 'SINIF' : v.A.ad;
    let hedefYazi = !k ? '' : k.hedefTip === 'set' ? k.hedefSetPuani + ' set puanına ilk ulaşan kazanır' : k.hedefTip === 'toplam' ? k.hedefPuan + ' puana ilk ulaşan kazanır' : k.hedefTur + ' tur — en çok puanı toplayan';
    // tur durumu: bu turda kim attı (sıralama yok)
    let n = v.uyeler.map(function (u) { return u.seriler.length; }), enAz = n.length ? Math.min.apply(null, n) : 0, enCok = n.length ? Math.max.apply(null, n) : 0;
    let attiMi = function (u) { return enCok > enAz && u.seriler.length > enAz; };
    let atti = v.uyeler.filter(attiMi).length, okSay = yzTkOkSayisi(k, d);
    let cocuk = v.uyeler.map(function (u) {
        let ok = attiMi(u), yeni = olay.son && olay.son.k === u.k;
        return '<button class="yz-hy-cocuk' + (ok ? ' atti' : '') + (yeni ? ' yeni' : '') + '" onclick="yzTkGirisAc(\'' + yzEnc(u.k) + '\',' + okSay + ')"><span class="ad">' + esc(yzKisaAd(u.ad)) + '</span><span class="dr">' + (ok ? '✓ attı' : '🏹 sırada') + '</span></button>';
    }).join('');
    let pist = function (i, renk, ikon, ad) {
        let p = Math.round(ilerle(i) * 100);
        return '<div class="yz-hy-serit" style="--hr:' + renk + '"><span class="yz-hy-serit-ad">' + ad + '</span><div class="yz-hy-yol"><div class="yz-hy-dolu" style="width:' + p + '%"></div><span class="yz-hy-kosucu" style="left:' + Math.max(3, Math.min(94, p)) + '%">' + ikon + '</span><span class="yz-hy-bayrak">🏁</span></div></div>';
    };
    let kutular = '', sut = Math.max(v.ta.length, v.tb.length, setMod && k ? Math.min(k.maxSet || 5, 5) : 3);
    for (let i = 0; i < sut; i++) {
        let a = v.ta[i], b = v.tb[i], c = a != null && b != null ? (a > b ? 'a' : b > a ? 'b' : 'e') : '';
        kutular += '<div class="yz-hy-kutu ' + c + '"><small>' + (k && setMod && i >= k.maxSet ? 'EK' : (i + 1) + '. ' + (setMod ? 'SET' : 'TUR')) + '</small><b class="ka">' + (a != null ? a : '·') + '</b><b class="kb">' + (b != null ? b : '·') + '</b></div>';
    }
    let durum = kaz === 0 ? '<div class="yz-hy-son kaz">🏆 ' + esc(adA) + ' KAZANDI! Hep birlikte yendiniz!<small>' + (sv >= 5 ? '👑 PATRONU YENDİNİZ! Efsane sınıf!' : R.ik + ' ' + esc(R.ad) + ' güçlendi: gelecek maçta ' + YZ_HY_SV_AD[sv] + '!') + '</small></div>'
        : kaz === 1 ? '<div class="yz-hy-son kay">' + R.ik + ' Bu sefer ' + esc(R.kisa.toLocaleLowerCase('tr-TR')) + ' kazandı — rövanş!<small>' + svAd + ' seviyesinde tekrar deneyin</small></div>'
        : ek ? '<div class="yz-hy-son ek">🎯 BERABERE — EK ATIŞ: tek ok!</div>'
        : '<div class="yz-hy-tur"><b>' + (enAz + 1) + '. ' + (setMod ? 'SET' : 'TUR') + '</b> · ' + atti + '/' + v.uyeler.length + ' attı' + (olay.son ? ' · 🎯 <b>' + esc(yzKisaAd(olay.son.ad)) + '</b> attı!' : '') + '</div>';
    let R = yzHyRakip(), sv = yzHySv(), rk = yzHyRakipKey(), svAd = YZ_HY_SV_AD[sv - 1]; yzHyYayinCss();
    let ilkSoz = R.basla[0];
    let konus = _yzHy.konus && Date.now() - _yzHy.konus.z < 9000 ? _yzHy.konus.metin : null;
    let balon = konus ? esc(konus) : olay.bot ? 'Ben de attım: <b>' + olay.bot.p + '</b>!' : esc(v.yorum || ilkSoz);
    return '<div class="yz-hy' + (tv ? ' tv' : '') + (kaz != null ? ' bitti' : '') + '">'
        + '<div class="yz-hy-ust"><div class="yz-hy-hedef">' + R.ik + ' HAYALİ RAKİP · ' + esc(R.ad) + '<span class="yz-hy-sv-rozet">' + svAd + '</span><small>' + hedefYazi + '</small></div><button type="button" class="yz-hy-ses" onclick="yzHySesDegis()" title="Rakibin sesi (anlatıcı)">' + (yzHySesAcik() ? '🔊' : '🔇') + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</button></div>'
        + '<div class="yz-hy-sahne">'
        + '<div class="yz-hy-taraf sinif' + (kaz === 0 ? ' kazan' : '') + '" style="--hr:' + v.A.renk + '"><div class="yz-hy-sinif-ik">🏹</div><button type="button" class="yz-hy-ad yz-hy-ad-btn" onclick="yzHyAdDegis()" title="Takım adını değiştir">' + esc(adA) + ' <span class="yz-hy-kalem">✏️</span></button><div class="yz-hy-puan">' + buyuk[0] + '</div><div class="yz-hy-alt">' + (setMod ? 'set puanı' : 'puan') + ' · ' + v.uyeler.length + ' okçu birlikte</div></div>'
        + '<div class="yz-hy-vs">VS</div>'
        + '<div class="yz-hy-taraf rakip' + (kaz === 1 ? ' kazan' : '') + (olay.bot ? ' atti' : '') + '" style="--hr:' + v.B.renk + '"><div class="yz-hy-balon">' + balon + '</div>' + yzHyRakipSVG(rk, sv, buyuk[0] > buyuk[1]) + '<div class="yz-hy-ad">' + esc(v.B.ad) + '</div><div class="yz-hy-puan">' + buyuk[1] + '</div><div class="yz-hy-alt">' + (setMod ? 'set puanı' : 'puan') + '</div></div>'
        + '</div>'
        + '<div class="yz-hy-pist">' + pist(0, v.A.renk, '🏹', 'SINIF') + pist(1, v.B.renk, R.ik, R.kisa) + '</div>'
        + '<div class="yz-hy-kutular" style="--ra:' + v.A.renk + ';--rb:' + v.B.renk + '">' + kutular + '</div>'
        + durum
        + '<div class="yz-hy-cocuklar">' + cocuk + '</div>'
        + '</div>';
}
// ✏️ takım adı (2026-11-12, kullanıcı: "takım ismini nereden düzeltiyorum") — maç sırasında da değişir
function yzHyAdDegis() {
    let t = _kmTakimlar && _kmTakimlar[0]; if (!t) return;
    let v = prompt('Takımın adı:', /^Takım [0-9]+$/.test(t.ad || '') ? '' : t.ad); if (v == null) return;
    yzTakimAd(0, v);
    try { if (typeof _kmYarismaKurulumKaydet === 'function') _kmYarismaKurulumKaydet(); } catch (e) {}
    if (typeof kmYarismaCiz === 'function') kmYarismaCiz();
    if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); }
}
function yzHyCss() {
    if (document.getElementById('yz-hy-css')) return;
    let st = document.createElement('style'); st.id = 'yz-hy-css';
    st.textContent = [
        '.yz-hy{display:flex;flex-direction:column;gap:12px;color:#eef2ff;background:radial-gradient(120% 80% at 50% 0%,#1e1b4b 0%,#0b1224 60%);border-radius:20px;padding:14px;position:relative;overflow:hidden}',
        '.yz-hy.tv{flex:1;min-height:0;border-radius:1.4vw;padding:1.6vh 1.6vw;gap:1.4vh;overflow:auto}',
        '.yz-hy-ust{display:flex;justify-content:center}.yz-hy-hedef{text-align:center;font-weight:900;letter-spacing:.06em;font-size:clamp(14px,1.6vw,26px)}.yz-hy-hedef small{display:block;font-weight:700;letter-spacing:0;color:#a5b4fc;font-size:clamp(11px,1.1vw,18px)}',
        '.yz-hy-sahne{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:12px;align-items:stretch}',
        '.yz-hy-taraf{position:relative;background:linear-gradient(180deg,color-mix(in srgb,var(--hr) 26%,transparent),rgba(255,255,255,.03));border:2px solid var(--hr);border-radius:18px;padding:12px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:2px;text-align:center;min-width:0}',
        '.yz-hy-taraf.kazan{box-shadow:0 0 0 4px #fbbf24,0 0 40px #fbbf2499;animation:yzHyZipla .8s ease-in-out infinite alternate}',
        '.yz-hy-sinif-ik{font-size:clamp(46px,6vw,120px);line-height:1;animation:yzHyBob 2.8s ease-in-out infinite}',
        '.yz-hy-ad{font-weight:900;font-size:clamp(16px,2.2vw,40px);color:var(--hr);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
        '.yz-hy-puan{font-weight:900;line-height:.95;font-size:clamp(54px,8vw,170px);color:#fff;text-shadow:0 4px 24px color-mix(in srgb,var(--hr) 60%,transparent)}',
        '.yz-hy-alt{font-size:clamp(11px,1vw,17px);color:#c7d2fe;font-weight:700}',
        '.yz-hy-vs{align-self:center;font-weight:900;font-size:clamp(22px,3vw,56px);color:#fbbf24;text-shadow:0 0 18px #f59e0b}',
        '.yz-hy-robot{width:clamp(70px,9vw,180px);height:auto;animation:yzHyBob 2.4s ease-in-out infinite}.yz-hy-taraf.atti .yz-hy-robot{animation:yzHyAt .6s ease-out 2}',
        '.yz-hy-goz{transform-box:fill-box;transform-origin:center;animation:yzHyGoz 3.2s infinite}.yz-hy-anten{animation:yzHyAnten 1.2s infinite alternate}',
        '.yz-hy-balon{position:relative;background:#fff;color:#1e1b4b;border-radius:14px;padding:6px 10px;font-weight:800;font-size:clamp(11px,1.2vw,22px);line-height:1.3;max-width:100%;margin-bottom:6px}.yz-hy-balon:after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-top-color:#fff;border-bottom:0}',
        '.yz-hy-pist{display:flex;flex-direction:column;gap:8px}',
        '.yz-hy-serit{display:grid;grid-template-columns:auto 1fr;gap:10px;align-items:center}.yz-hy-serit-ad{font-weight:900;font-size:clamp(11px,1.1vw,20px);color:var(--hr);min-width:58px}',
        '.yz-hy-yol{position:relative;height:clamp(24px,2.6vw,48px);border-radius:999px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.07) 0 18px,rgba(255,255,255,.02) 18px 36px);border:1px solid rgba(255,255,255,.12)}',
        '.yz-hy-dolu{position:absolute;left:0;top:0;bottom:0;border-radius:999px;background:linear-gradient(90deg,color-mix(in srgb,var(--hr) 35%,transparent),var(--hr));transition:width 1s cubic-bezier(.2,.9,.3,1.2)}',
        '.yz-hy-kosucu{position:absolute;top:50%;transform:translate(-50%,-50%);font-size:clamp(18px,2.4vw,44px);transition:left 1s cubic-bezier(.2,.9,.3,1.2);filter:drop-shadow(0 2px 6px rgba(0,0,0,.6))}',
        '.yz-hy-bayrak{position:absolute;right:4px;top:50%;transform:translateY(-50%);font-size:clamp(16px,2vw,38px)}',
        '.yz-hy-kutular{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}',
        '.yz-hy-kutu{display:flex;flex-direction:column;align-items:center;min-width:clamp(48px,5.4vw,100px);background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:4px 6px;font-size:clamp(15px,1.8vw,34px);font-weight:900;color:#94a3b8}',
        '.yz-hy-kutu small{font-size:clamp(9px,.8vw,14px);letter-spacing:.1em;color:#a5b4fc}.yz-hy-kutu.a .ka{color:var(--ra)}.yz-hy-kutu.b .kb{color:var(--rb)}.yz-hy-kutu.e b{color:#fff}.yz-hy-kutu.a{border-color:var(--ra)}.yz-hy-kutu.b{border-color:var(--rb)}',
        '.yz-hy-tur{text-align:center;font-size:clamp(14px,1.6vw,30px);font-weight:700;color:#c7d2fe}.yz-hy-tur b{color:#fff}',
        '.yz-hy-son{text-align:center;font-weight:900;font-size:clamp(18px,2.6vw,52px);padding:8px;border-radius:14px}.yz-hy-son.kaz{color:#fde047;background:rgba(250,204,21,.14);animation:yzHyZipla .8s ease-in-out infinite alternate}.yz-hy-son.kay{color:#c4b5fd;background:rgba(167,139,250,.14)}.yz-hy-son.ek{color:#fb923c}',
        '.yz-hy-cocuklar{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(110px,11vw,200px),1fr));gap:8px}',
        '.yz-hy-cocuk{display:flex;flex-direction:column;align-items:center;gap:2px;min-height:58px;padding:8px;border-radius:14px;border:2px solid #fbbf24;background:rgba(251,191,36,.12);color:#fff;font:inherit;cursor:pointer;min-width:0}',
        '.yz-hy-cocuk .ad{font-weight:900;font-size:clamp(14px,1.4vw,26px);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yz-hy-cocuk .dr{font-size:clamp(11px,1vw,18px);font-weight:800;color:#fde68a}',
        '.yz-hy-cocuk.atti{border-color:rgba(34,197,94,.6);background:rgba(34,197,94,.12)}.yz-hy-cocuk.atti .dr{color:#86efac}.yz-hy-cocuk.yeni{animation:yzHyYeni 1.2s ease-out;box-shadow:0 0 0 3px #22c55e}',
        '.yz-hy.bitti .yz-hy-cocuklar{opacity:.6}',
        '.yz-hy-ad-btn{background:none;border:0;font-family:inherit;cursor:pointer;padding:0 4px;border-radius:8px}.yz-hy-ad-btn:hover,.yz-hy-ad-btn:focus-visible{background:rgba(255,255,255,.08);outline:none}.yz-hy-kalem{font-size:.55em;opacity:.7;vertical-align:middle}',
        '.yz-hy.tv .yz-hy-puan{font-size:10vh}.yz-hy.tv .yz-hy-robot{width:auto;height:12vh}.yz-hy.tv .yz-hy-sinif-ik{font-size:9vh}.yz-hy.tv .yz-hy-balon{font-size:2.2vh}.yz-hy.tv .yz-hy-taraf{padding:1vh 1vw}.yz-hy.tv .yz-hy-ad{font-size:3.6vh}.yz-hy.tv .yz-hy-yol{height:3.6vh}.yz-hy.tv .yz-hy-kutu{font-size:2.8vh}.yz-hy.tv .yz-hy-cocuk{min-height:6vh;padding:.6vh}.yz-hy.tv .yz-hy-cocuk .ad{font-size:2.4vh}.yz-hy.tv .yz-hy-cocuk .dr{font-size:1.7vh}',
        '.yz-hy-tablet-alt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.yz-hy-tablet-alt button{flex:1;min-height:48px;border-radius:12px;font:inherit;font-weight:800;font-size:14px;cursor:pointer}',
        '.yz-hy-sure{text-align:center;font-weight:800;color:#fbbf24;margin-bottom:8px}',
        '@keyframes yzHyBob{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}@keyframes yzHyAt{0%{transform:scale(1)}40%{transform:scale(1.18) rotate(-6deg)}100%{transform:scale(1)}}',
        '@keyframes yzHyGoz{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes yzHyAnten{to{opacity:.35}}@keyframes yzHyZipla{to{transform:translateY(-4px) scale(1.02)}}@keyframes yzHyYeni{0%{transform:scale(1.06)}100%{transform:none}}',
        '@media (max-width:560px){.yz-hy{padding:10px}.yz-hy-sahne{gap:6px}.yz-hy-taraf{padding:8px}.yz-hy-vs{font-size:18px}.yz-hy-serit-ad{min-width:44px}}',
        '@media (prefers-reduced-motion:reduce){.yz-hy *{animation:none!important;transition:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
}
(function () {
    // 📺 TV: hayali modu artık boş ekran değil, sahne
    let asilHTML = yzTkHTML;
    yzTkHTML = function (v, son) {
        if (v && v.mod === 'hayali' && typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif && _kmTakimlar[0]) {
            yzHyCss();
            let hv = yzHyVeri(), olay = yzHySonTespit(hv);
            return '<button class="yz-tv-kapat" onclick="yzTkTvKapat()">✕ Kapat</button><div class="yz-tv-bas"><div class="yz-tv-kimlik"><div class="yz-tv-logo">DAĞ S.K.</div><div class="yz-tv-ad">SINIF vs ' + yzHyRakip().kisa + '</div><div class="yz-tv-alt">hep birlikte · her ok sınıfın</div></div>' + yzTkSayacHTML('yz-tk-tv-sayac') + '</div>'
                + '<div class="yz-tk-govde">' + yzHyHTML(hv, olay, true) + '</div>';
        }
        let h = asilHTML.apply(this, arguments);
        return v && v.mod === 'hayali' ? h.replace('TV ekranı gerçek takım ve düello maçları içindir.', 'Tablette Hayali Rakip maçını başlatınca burada canlı görünür.') : h;
    };
    // 📱 Tablet: Hayali Rakip canlı maç ekranı da aynı sahne
    let asilSkor = window.kmYarismaSkorbordCiz;
    if (typeof asilSkor !== 'function') return;
    window.kmYarismaSkorbordCiz = function () {
        let r = asilSkor.apply(this, arguments);
        try {
            if (_kmRakipTipi === 'hayali' && _kmYarismaAktif && _kmTakimlar[0]) {
                let el = document.getElementById('km-icerik'); if (!el) return r;
                yzHyCss(); yzTkCssYukle(); yzCssYukle();
                let bar = el.querySelector('.yz-geri-bar'), barHTML = bar ? bar.outerHTML : '';
                let hv = yzHyVeri(), olay = yzHySonTespit(hv);
                el.innerHTML = barHTML + (_kmYarismaSuresi > 0 ? '<div id="km-yarisma-sure" class="yz-hy-sure"></div>' : '') + yzHyHTML(hv, olay, false)
                    + '<div class="yz-hy-tablet-alt"><button style="border:1px solid #6366f1;background:rgba(99,102,241,.15);color:#c7d2fe" onclick="yzTkTvAc()">📺 TV ekranı</button><button style="border:1px solid var(--neon-red);background:rgba(239,68,68,.12);color:var(--neon-red)" onclick="kmYarismaBitir()">🏁 Yarışmayı Bitir</button></div>';
                if (typeof yeniRozet === 'function') { let h = el.querySelector('.yz-hy-hedef'); if (h) h.insertAdjacentHTML('beforeend', ' ' + yeniRozet()); }
                if (_kmYarismaSuresi > 0 && typeof kmYarismaTikTak === 'function') kmYarismaTikTak();
                if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); }
            }
        } catch (e) { console.warn('hayali sahne', e); }
        return r;
    };
})();

// ================================================================================================
// 🤖 HAYALİ RAKİP 2 (v410, 2026-11-12 — kullanıcı: "hayali takımın atışları da görsel açıdan heyecan katsın; kaydetten sonra
// otomatik diğerine geçsin; karşı takım cümleler kursun").
//   1) Sınıfta herkes turu atınca ROBOT ATIŞI: tam ekran kaplama — robot geri teper, okları (app.js _kmHayaliOkListesi) tek tek
//      hedefe saplanır, sayaç yükselir, sonra "SETİ SINIF / ROBOT ALDI" açıklanır. Dokununca geçilir.
//   2) Kaydet → sıradaki (bu turu henüz atmamış) çocuğun skor penceresi kendiliğinden açılır (robot atışı varsa ondan sonra).
//   3) Robot konuşur: her seriden sonra çocuğa göre (sarı, iyi seri, ıska → nazik), kendi atışından önce/sonra, sıradakini çağırır.
//      Balonda + (🔊 açıksa) sesli (speechSynthesis tr-TR). Çocuk puanları KARŞILAŞTIRILMAZ, kimse kötülenmez.
// ================================================================================================
function yzHySesAcik() { try { return localStorage.getItem('dag_yz_hy_ses') !== '0'; } catch (e) { return true; } }
function yzHySesDegis() {
    let a = !yzHySesAcik(); try { localStorage.setItem('dag_yz_hy_ses', a ? '1' : '0'); } catch (e) {}
    if (!a) try { speechSynthesis.cancel(); } catch (e) {}
    if (typeof kmYarismaCiz === 'function') kmYarismaCiz();
    if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); }
}
function yzHyYenile() { try { if (typeof kmYarismaCiz === 'function' && document.getElementById('km-icerik')) kmYarismaCiz(); if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); } } catch (e) {} }
function yzHySec(a) { return a[Math.floor(Math.random() * a.length)]; }
function yzHyKonus(metin, sesli) {
    _yzHy.konus = { metin: metin, z: Date.now() };
    document.querySelectorAll('.yz-hy-balon').forEach(function (b) { b.textContent = metin; b.classList.remove('yz-hy-balon-yeni'); void b.offsetWidth; b.classList.add('yz-hy-balon-yeni'); });
    let at = document.querySelector('#yz-hy-atis .yz-hy-at-balon'); if (at) at.textContent = metin;
    if (sesli === false || !yzHySesAcik()) return;
    try {
        if (!window.speechSynthesis) return;
        speechSynthesis.cancel();
        let u = new SpeechSynthesisUtterance(metin.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}️]/gu, '').replace(/\s+/g, ' ').trim());
        // v413: kullanıcı "ses çok robot" → seçtiği "Ahmet · spiker" (maç anlatıcısı): doğal erkek sesi, hız 1.12, incelik 1.05; tüm rakipler aynı
        u.lang = 'tr-TR'; u.rate = 1.12; u.pitch = 1.05;
        let ses = yzHyAnlaticiSes(); if (ses) u.voice = ses;
        speechSynthesis.speak(u);
    } catch (e) {}
}
// Anlatıcı sesi: Ahmet (Edge doğal) → başka doğal/online TR erkek → Tolga → Google Türkçe → ilk TR ses
function yzHyAnlaticiSes() {
    let tr = speechSynthesis.getVoices().filter(function (x) { return /^tr/i.test(x.lang); });
    let bul = function (re) { return tr.filter(function (x) { return re.test(x.name); })[0]; };
    return bul(/ahmet/i) || bul(/(natural|online|neural)/i) || bul(/tolga/i) || bul(/google/i) || tr[0] || null;
}
function yzHyIlkAd(ad) { return String(ad || '').trim().split(/\s+/)[0]; }
// Çocuğun serisine robotun cevabı — hep cesaretlendirici, sayı karşılaştırması yok
function yzHyCocukYorum(ad, oklar) {
    let a = yzHyIlkAd(ad), d = oklar.map(function (p) { return YZ_DEGER[p] || 0; });
    let sari = oklar.filter(function (p) { return p === 'X' || p === '10' || p === '9'; }).length, iska = oklar.filter(function (p) { return p === 'M'; }).length;
    let ort = d.reduce(function (x, y) { return x + y; }, 0) / Math.max(1, d.length);
    let R = yzHyRakip();
    if (sari >= 3) return yzHySec([a + ' üç sarı! ' + R.sari, 'Bu ne! ' + a + ' hep sarıya attı, ben korktum 😱']);
    if (sari === 2) return yzHySec([a + ' iki sarı attı! ' + R.kork, 'Vay ' + a + '! İki tane sarı, işim zor 😬']);
    if (sari === 1) return yzHySec([a + "'den bir sarı! 💛 Güzel nişan", 'Sarı geldi! ' + a + ' hedefe kilitlendi 🎯']);
    if (ort >= 7) return yzHySec(['Güzel seri ' + a + '! Sınıf güçleniyor 💪', a + ' çok güzel attı. Ben de dikkatli olmalıyım ' + R.ik]);
    if (iska >= 2) return yzHySec(['Sorun yok ' + a + ', bir sonraki ok daha iyi olacak 💪', a + ', nefes al, çapa ve bırak. Sen yaparsın! 🙂']);
    return yzHySec(['Her ok sınıfa puan! Teşekkürler ' + a + ' 🙂', a + ' attı, sınıf ilerliyor! 🏹', 'İyi gidiyor ' + a + '! Bakalım sırada kim var 👀']);
}
function yzHySiradakiYorum(ad) { let a = yzHyIlkAd(ad); return yzHySec(['Sırada ' + a + '! Göster bakalım 🏹', a + ', hazır mısın? Hedef seni bekliyor 🎯', 'Şimdi ' + a + ' atıyor… sessizlik lütfen 🤫']); }
// sıradaki: bu turu henüz atmamış, listede şimdikinden sonraki ilk çocuk (döngüsel)
function yzHySiradaki(kSimdi) {
    let v = yzHyVeri(), n = v.uyeler.map(function (u) { return u.seriler.length; }); if (!n.length) return null;
    let enAz = Math.min.apply(null, n), i0 = v.uyeler.findIndex(function (u) { return u.k === kSimdi; });
    for (let s = 1; s <= v.uyeler.length; s++) { let u = v.uyeler[(i0 + s + v.uyeler.length) % v.uyeler.length]; if (u.seriler.length === enAz) return u; }
    return null;
}
// ---- 🎯 robot atış kaplaması
function yzHyBip(f, sure, tip) {
    if (!yzHySesAcik()) return;
    try {
        let c = _yzHy.ac || (_yzHy.ac = new (window.AudioContext || window.webkitAudioContext)()), o = c.createOscillator(), g = c.createGain();
        o.type = tip || 'square'; o.frequency.value = f; g.gain.setValueAtTime(.06, c.currentTime); g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + sure);
        o.connect(g); g.connect(c.destination); o.start(); o.stop(c.currentTime + sure);
    } catch (e) {}
}
function yzHyHedefSVG() {
    let h = [['#f8fafc', 1], ['#f8fafc', .9], ['#1f2937', .8], ['#1f2937', .7], ['#2563eb', .6], ['#2563eb', .5], ['#dc2626', .4], ['#dc2626', .3], ['#facc15', .2], ['#facc15', .1]];
    return '<svg class="yz-hy-at-hedef" viewBox="-110 -110 220 220">' + h.map(function (x) { return '<circle r="' + (x[1] * 100) + '" fill="' + x[0] + '" stroke="' + (x[0] === '#1f2937' ? '#9ca3af' : '#111') + '" stroke-width=".6"/>'; }).join('') + '<line x1="-4" y1="0" x2="4" y2="0" stroke="#111" stroke-width=".8"/><line x1="0" y1="-4" x2="0" y2="4" stroke="#111" stroke-width=".8"/><g id="yz-hy-at-oklar"></g></svg>';
}
// ================================================================================================
// v412 (2026-11-12) HAYALİ RAKİP 3 — kullanıcı: "rakip seç + seviye atla, ve bunlara gerçek yarışma atışları gibi animasyon ver".
//   RAKİPLER: 🤖 Robot Bip-Bop, 🐉 Ateş Ejderhası, 🏴‍☠️ Korsan Kaptan, 👽 Uzaylı Zıp — her birinin çizimi, sesi (perde/hız) ve cümleleri ayrı.
//   SEVİYE: her rakibin her grup için (sınıftaki çoğunluk grubu: minikler/küçükler…) Sv.1–4 + 👑 PATRON. Rakibin ok ortalaması SINIFIN KENDİ
//     ortalamasına göre: Sv.1 −1.6 … Sv.3 −0.3 … PATRON +0.9 (küçükler de büyükler de aynı heyecanı yaşar). Sınıf maçı kazanınca rakip bir seviye
//     güçlenir (bir maç bir kez sayılır: _kmTakimlar[1].hyMac). Koç kurulumda −/＋ ile elle değiştirebilir. 'dag_km_hyseviye_<konum>' km-ortak ile cihazlara gider.
//   ATIŞ: yayın tarzı — CANLI şeridi, skor tabelası, atış hattında okçu yayı çeker/bırakır, ok uçar, HEDEF KAMERASI'nda ok saplanır + puan patlar,
//     alt bantta ad/seviye/ok no/nabız ve spiker; ilk 3 ok tek tek, kalanlar hızlı. Dokun → geç.
// ================================================================================================
const YZ_HY_RAKIP = {
    robot: { ad: 'Robot Bip-Bop', kisa: 'ROBOT', ik: '🤖', renk: '#a78bfa', pitch: 1.35, rate: 1.05, nabiz: '⚙️ {n} RPM', nb: 118,
        basla: ['Bip bop! Hedef sistemlerim hazır 🤖', 'Sistemlerim çalışıyor. Hazır mısınız? 🤖'], atiyor: ['Şimdi sıra bende! Bip bop… 🤖', 'Hedef kilitlendi… ateş! 🎯'],
        sinif: ['Ahh! Pillerim bitiyor… 🔋 Bu {s} sizin!', 'Nasıl olur! Devrelerim karıştı 😵'], ben: ['Bu {s} ben aldım! Ama pes etmeyin 😄', 'Bip bop, kazandım! Hadi yakalayın beni 🤖'],
        sari: 'Devrelerim yandı! 🔥', kork: 'Bip bop… bu beni zorlar 😳', yenildi: 'Sistem çöktü! Beni yendiniz! Yükseltme takıp geri geleceğim 🔧', yendi: 'Bip bop, bu maç benim! Rövanşa hazırım 🤖' },
    ejderha: { ad: 'Ateş Ejderhası', kisa: 'EJDERHA', ik: '🐉', renk: '#f97316', pitch: .55, rate: .9, nabiz: '🔥 {n}°', nb: 900,
        basla: ['Grrr! Ben Ateş Ejderhası! Oklarınız beni korkutamaz 🔥'], atiyor: ['Şimdi ejderha ateşi geliyor! 🔥', 'Grrr… nefesimi tutuyorum… BIRAK! 🐉'],
        sinif: ['Ateşim söndü! Bu {s} sizin 💨', 'Grr! Bu sınıf ejderhadan güçlü! 😵'], ben: ['Grrr! Bu {s} ejderhanın! 🔥', 'Ateşim çok sıcak, yetişebilir misiniz? 🐉'],
        sari: 'Kanatlarım titredi! 😱', kork: 'Grr… kuyruğum titriyor 😳', yenildi: 'Ahh! Ateşim söndü! Mağarama dönüp daha güçlü geleceğim 🐉', yendi: 'Grrr! Hazine benim! Rövanş ister misiniz? 🔥' },
    korsan: { ad: 'Korsan Kaptan', kisa: 'KAPTAN', ik: '🏴‍☠️', renk: '#eab308', pitch: .8, rate: .95, nabiz: '♥ {n}', nb: 104,
        basla: ['Yo-ho-ho! Hazinemi almak isteyen okçular, hazır olun! 🏴‍☠️'], atiyor: ['Yelkenler fora! Okum geliyor! ⚓', 'Tek gözle bile nişan alırım, yo-ho! 🏴‍☠️'],
        sinif: ['Gemim batıyor! Bu {s} sizin ⚓', 'Hay papağanımın tüyü! Siz kazandınız 🦜'], ben: ['Yo-ho-ho! Bu {s} kaptanın! 🏴‍☠️', 'Hazine bende kalacak, tayfa! 💰'],
        sari: 'Papağanım bayıldı! 🦜', kork: 'Bu tayfa çok güçlü… 😳', yenildi: 'Hazinem sizin oldu! Ama yeni gemimle geri döneceğim ⚓', yendi: 'Yo-ho-ho! Hazine benim! Rövanşa var mısınız? 💰' },
    uzayli: { ad: 'Uzaylı Zıp', kisa: 'UZAYLI', ik: '👽', renk: '#22c55e', pitch: 1.8, rate: 1.15, nabiz: '📡 {n} Hz', nb: 77,
        basla: ['Zıp zıp! Uzaydan okçuluk öğrenmeye geldim 👽'], atiyor: ['Uzay oku fırlatılıyor! 🚀', 'Antenlerim hedefi buldu… zıp! 👽'],
        sinif: ['Gezegenime haber vermeliyim, bu {s} sizin! 🛸', 'Zıp! Dünyalılar çok iyi atıyor 😵'], ben: ['Zıp zıp! Bu {s} uzaylının! 👽', 'Uzay oklarım çok hızlı! 🚀'],
        sari: 'Antenlerim kıvrıldı! 😱', kork: 'Uzay gemim titriyor 😳', yenildi: 'Zıp! Dünyalılar kazandı! Daha güçlü bir gemiyle döneceğim 🛸', yendi: 'Zıp zıp, bu maç benim! Bir daha oynayalım mı? 👽' }
};
const YZ_HY_SV = [-1.6, -0.9, -0.3, 0.3, 0.9], YZ_HY_SV_AD = ['Sv.1', 'Sv.2', 'Sv.3', 'Sv.4', '👑 PATRON'];
function yzHyRakipKey(kurulum) {
    let t = !kurulum && typeof _kmTakimlar !== 'undefined' && _kmTakimlar && _kmTakimlar[1], k = t && t.hyRakip;
    if (!k) { k = _yzHy.secRakip; if (!k) try { k = localStorage.getItem('dag_yz_hy_rakip'); } catch (e) {} }
    return YZ_HY_RAKIP[k] ? k : 'robot';
}
function yzHyRakip(kurulum) { return YZ_HY_RAKIP[yzHyRakipKey(kurulum)]; }
function yzHySv() { let t = typeof _kmTakimlar !== 'undefined' && _kmTakimlar && _kmTakimlar[1]; return (t && t.hySeviye) || ({ rookie: 1, dengeli: 3, usta: 4 }[typeof _kmHayaliZorluk !== 'undefined' ? _kmHayaliZorluk : ''] || 3); }
function yzHySeviyeAnahtar() { return 'dag_km_hyseviye_' + ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan'); }
function yzHySeviyeOku() { try { return JSON.parse(localStorage.getItem(yzHySeviyeAnahtar()) || '{}') || {}; } catch (e) { return {}; } }
function yzHyGrup(uyeler) { let c = {}, en = 'genel', n = 0; (uyeler || []).forEach(function (u) { c[u.g] = (c[u.g] || 0) + 1; }); Object.keys(c).forEach(function (g) { if (c[g] > n) { n = c[g]; en = g; } }); return en; }
function yzHySeviye(grup, rk) { let d = yzHySeviyeOku(), x = d[grup] && d[grup][rk]; return Math.max(1, Math.min(5, (x && x.sv) || 1)); }
function yzHySeviyeYaz(grup, rk, sv, mac) {
    let d = yzHySeviyeOku(); d[grup] = d[grup] || {}; let x = d[grup][rk] || {}; x.sv = Math.max(1, Math.min(5, sv)); if (mac != null) x.mac = mac; d[grup][rk] = x;
    try { localStorage.setItem(yzHySeviyeAnahtar(), JSON.stringify(d)); } catch (e) {}
}
function yzHySinifOrt(uyeler) {
    let l = (uyeler || []).map(function (u) { try { return typeof kmCanavarSporcuOrtalama === 'function' ? (kmCanavarSporcuOrtalama(u.g, u.ad) || 0) : 0; } catch (e) { return 0; } }).filter(function (x) { return x > 0; });
    return l.length ? l.reduce(function (a, b) { return a + b; }, 0) / l.length : 6;
}
function yzHyOrt(sv, uyeler) { return Math.round(Math.max(2, Math.min(9.6, yzHySinifOrt(uyeler) + YZ_HY_SV[sv - 1])) * 100) / 100; }
window.yzHyOrtHesap = function () { let t = typeof _kmTakimlar !== 'undefined' && _kmTakimlar && _kmTakimlar[1]; return t && t.hyOrt ? t.hyOrt : null; };
// Maç bitti → seviye (bir maç bir kez). Sınıf kazanınca rakip güçlenir, kaybedince aynı seviyede rövanş.
function yzHySonucIsle(kaz, B) {
    if (!B || !B.hyMac || !B.hyRakip) return;
    let d = yzHySeviyeOku(), x = d[B.hyGrup] && d[B.hyGrup][B.hyRakip]; if (x && x.mac === B.hyMac) return;
    let R = YZ_HY_RAKIP[B.hyRakip] || YZ_HY_RAKIP.robot;
    yzHySeviyeYaz(B.hyGrup, B.hyRakip, kaz === 0 ? B.hySeviye + 1 : B.hySeviye, B.hyMac);
    setTimeout(function () { yzHyKonus(kaz === 0 ? (B.hySeviye >= 5 ? 'Patronu yendiniz! Siz efsane bir sınıfsınız! 👑' : R.yenildi) : R.yendi); }, 600);
}
function yzHyTac(sv) { return sv >= 5 ? '<path d="M28 -2 L32 -16 L41 -7 L50 -19 L59 -7 L68 -16 L72 -2 Z" fill="#facc15" stroke="#a16207" stroke-width="2"/><circle cx="50" cy="-9" r="2.6" fill="#ef4444"/>' : ''; }
function yzHyRakipSVG(rk, sv, kizgin) {
    if (typeof kmRakipSVG === 'function') return kmRakipSVG(rk, sv || 1, kizgin); // v630: gölgeli, canlı figürler (dagsk-km-rakip.js); aşağısı yedek
    sv = sv || 1; let vb = sv >= 5 ? '0 -22 100 142' : '0 0 100 120', tac = yzHyTac(sv);
    if (rk === 'ejderha') {
        let c = '#f97316', k = '#c2410c', a = '#fdba74';
        return '<svg class="yz-hy-robot rk-ejderha" viewBox="' + vb + '" aria-hidden="true"><path d="M24 74 L2 38 L10 62 L0 58 L16 86 Z" fill="' + k + '"/><path d="M76 74 L98 38 L90 62 L100 58 L84 86 Z" fill="' + k + '"/>'
            + '<ellipse cx="50" cy="94" rx="27" ry="25" fill="' + c + '"/><ellipse cx="50" cy="98" rx="15" ry="17" fill="#fde68a"/><path d="M43 86h14M42 96h16M43 106h14" stroke="#f59e0b" stroke-width="2"/>'
            + '<path d="M30 30 L22 6 L42 24 Z" fill="#fde68a"/><path d="M70 30 L78 6 L58 24 Z" fill="#fde68a"/><ellipse cx="50" cy="45" rx="29" ry="25" fill="' + c + '"/>'
            + '<path d="M41 22 L45 13 L49 22 M51 22 L55 13 L59 22" fill="' + k + '"/><ellipse cx="50" cy="58" rx="18" ry="11" fill="' + a + '"/><circle cx="44" cy="56" r="2" fill="#7c2d12"/><circle cx="56" cy="56" r="2" fill="#7c2d12"/>'
            + '<circle cx="38" cy="40" r="7.5" fill="#fff"/><circle cx="62" cy="40" r="7.5" fill="#fff"/><circle class="yz-hy-goz" cx="39" cy="41" r="3.8" fill="#111"/><circle class="yz-hy-goz" cx="61" cy="41" r="3.8" fill="#111"/>'
            + (kizgin ? '<path d="M29 30 L45 35 M71 30 L55 35" stroke="#111" stroke-width="3" stroke-linecap="round"/><path d="M41 65 Q50 60 59 65" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<path d="M41 63 Q50 69 59 63" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M46 66 l2 4 l2 -4" fill="#fff"/>') + tac + '</svg>';
    }
    if (rk === 'korsan') {
        return '<svg class="yz-hy-robot rk-korsan" viewBox="' + vb + '" aria-hidden="true"><rect x="22" y="80" width="56" height="38" rx="13" fill="#b91c1c"/><rect x="22" y="98" width="56" height="7" fill="#3f2a14"/><rect x="45" y="97" width="10" height="9" rx="2" fill="#facc15"/><circle cx="50" cy="88" r="2.4" fill="#facc15"/>'
            + '<circle cx="50" cy="57" r="23" fill="#f2c79a"/><path d="M28 60 Q50 98 72 60 Q63 74 50 74 Q37 74 28 60Z" fill="#5a3417"/>'
            + '<ellipse cx="40" cy="53" rx="7" ry="6" fill="#111"/><path d="M27 45 L72 59" stroke="#111" stroke-width="2.4"/><circle cx="60" cy="53" r="5.6" fill="#fff"/><circle class="yz-hy-goz" cx="60" cy="54" r="3" fill="#111"/>'
            + (kizgin ? '<path d="M53 44 L67 47" stroke="#3f2a14" stroke-width="3" stroke-linecap="round"/><path d="M43 69 Q50 65 57 69" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<path d="M42 66 Q50 72 58 66" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/>')
            + '<path d="M14 42 Q50 4 86 42 Q50 32 14 42Z" fill="#111827"/><path d="M20 40 Q50 26 80 40" stroke="#facc15" stroke-width="2" fill="none"/><circle cx="50" cy="26" r="5.5" fill="#f8fafc"/><path d="M45 34 L55 38 M55 34 L45 38" stroke="#f8fafc" stroke-width="2"/><circle cx="48" cy="25.5" r="1.2" fill="#111"/><circle cx="52" cy="25.5" r="1.2" fill="#111"/>' + tac + '</svg>';
    }
    if (rk === 'uzayli') {
        let c = '#4ade80', k = '#15803d';
        return '<svg class="yz-hy-robot rk-uzayli" viewBox="' + vb + '" aria-hidden="true"><path d="M38 22 L28 4" stroke="' + k + '" stroke-width="3"/><path d="M62 22 L72 4" stroke="' + k + '" stroke-width="3"/><circle class="yz-hy-anten" cx="28" cy="4" r="4.5" fill="#fde047"/><circle class="yz-hy-anten" cx="72" cy="4" r="4.5" fill="#fde047"/>'
            + '<rect x="33" y="80" width="34" height="34" rx="13" fill="' + c + '"/><rect x="33" y="94" width="34" height="5" fill="#a3e635"/><path d="M33 86 L22 100 M67 86 L78 100" stroke="' + c + '" stroke-width="6" stroke-linecap="round"/>'
            + '<path d="M50 14 C82 14 88 42 77 60 C69 73 59 80 50 80 C41 80 31 73 23 60 C12 42 18 14 50 14Z" fill="' + c + '"/>'
            + '<ellipse cx="37" cy="47" rx="9.5" ry="13" fill="#0b1020" transform="rotate(-22 37 47)"/><ellipse cx="63" cy="47" rx="9.5" ry="13" fill="#0b1020" transform="rotate(22 63 47)"/><circle class="yz-hy-goz" cx="34" cy="42" r="3" fill="#e0f2fe"/><circle class="yz-hy-goz" cx="60" cy="42" r="3" fill="#e0f2fe"/>'
            + (kizgin ? '<path d="M44 69 Q50 65 56 69" stroke="' + k + '" stroke-width="3" fill="none" stroke-linecap="round"/>' : '<ellipse cx="50" cy="68" rx="5" ry="3.4" fill="' + k + '"/>') + tac + '</svg>';
    }
    let s = yzHyRobotSVG(sv <= 2 ? 'rookie' : sv === 3 ? 'dengeli' : 'usta', kizgin);
    return sv >= 5 ? s.replace('viewBox="0 0 100 120"', 'viewBox="' + vb + '"').replace('</svg>', tac + '</svg>') : s;
}
// ---- kurulum: rakip kartları + seviye
function yzHyKurulumHTML() {
    yzHyYayinCss();
    let rk = yzHyRakipKey(true), A = (typeof _kmTakimlar !== 'undefined' && _kmTakimlar[0]) || { uyeler: [] }, gr = yzHyGrup(A.uyeler), R = YZ_HY_RAKIP[rk], sv = yzHySeviye(gr, rk);
    return '<div class="yz-hy-kur"><span class="yz-alt">Rakibi seç' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</span><div class="yz-hy-kur-l">' + Object.keys(YZ_HY_RAKIP).map(function (k) {
        let r = YZ_HY_RAKIP[k], s = yzHySeviye(gr, k);
        return '<button type="button" class="yz-hy-kur-k' + (k === rk ? ' sec' : '') + '" data-rk="' + k + '" style="--hr:' + r.renk + '" onclick="yzHyRakipSec(\'' + k + '\')"><span class="yz-hy-kur-svg">' + yzHyRakipSVG(k, s, false) + '</span><b>' + esc(r.ad) + '</b><small>' + YZ_HY_SV_AD[s - 1] + '</small></button>';
    }).join('') + '</div><div class="yz-hy-kur-sv"><span><em>' + R.ik + ' <b>' + esc(R.ad) + '</b> · seviye <b class="yz-hy-kur-svd">' + YZ_HY_SV_AD[sv - 1] + '</b></em><small>Sınıf yenince bir seviye güçlenir · güç sınıfın kendi ortalamasına göre</small></span>'
        + '<button type="button" class="yz-cip" onclick="yzHySeviyeElle(-1)" aria-label="Seviye düşür">−</button><button type="button" class="yz-cip" onclick="yzHySeviyeElle(1)" aria-label="Seviye artır">＋</button></div></div>';
}
function yzHyRakipSec(k) { if (!YZ_HY_RAKIP[k]) return; _yzHy.secRakip = k; try { localStorage.setItem('dag_yz_hy_rakip', k); } catch (e) {} if (typeof kmYarismaKurulumCiz === 'function') kmYarismaKurulumCiz(); }
function yzHySeviyeElle(d) { let rk = yzHyRakipKey(true), gr = yzHyGrup(((typeof _kmTakimlar !== 'undefined' && _kmTakimlar[0]) || {}).uyeler); yzHySeviyeYaz(gr, rk, yzHySeviye(gr, rk) + d); if (typeof kmYarismaKurulumCiz === 'function') kmYarismaKurulumCiz(); }
// maç başlarken rakip + seviye + güç takıma yazılır (kurulum paketiyle birlikte saklanır)
(function () {
    if (typeof kmYarismaBaslat !== 'function') return;
    let asil = kmYarismaBaslat;
    kmYarismaBaslat = function () {
        let r = asil.apply(this, arguments);
        try {
            if (_kmRakipTipi === 'hayali' && _kmTakimlar[1] && _kmTakimlar[0]) {
                let rk = yzHyRakipKey(true), gr = yzHyGrup(_kmTakimlar[0].uyeler), sv = yzHySeviye(gr, rk), R = YZ_HY_RAKIP[rk];
                _kmTakimlar[1].hyRakip = rk; _kmTakimlar[1].hySeviye = sv; _kmTakimlar[1].hyGrup = gr; _kmTakimlar[1].hyOrt = yzHyOrt(sv, _kmTakimlar[0].uyeler); _kmTakimlar[1].hyMac = Date.now();
                _kmTakimlar[1].ad = R.ad + ' · ' + YZ_HY_SV_AD[sv - 1].replace('👑 ', ''); _kmTakimlar[1].renk = R.renk;
                _kmHayaliZorluk = sv <= 2 ? 'rookie' : sv === 3 ? 'dengeli' : 'usta';
                _yzHy.konus = { metin: yzHySec(R.basla), z: Date.now() };
                if (typeof _kmYarismaKurulumKaydet === 'function') _kmYarismaKurulumKaydet();
                if (typeof kmYarismaCiz === 'function' && document.getElementById('km-icerik')) kmYarismaCiz();
            }
        } catch (e) { console.warn('hayali rakip', e); }
        return r;
    };
})();
// ---- 📺 yayın tarzı atış
const YZ_HY_SPIKER = function (p) { return p >= 10 ? 'MÜKEMMEL! ONLUK!' : p === 9 ? 'SARI! DOKUZ!' : p >= 7 ? 'KIRMIZI · ' + p : p >= 5 ? 'MAVİ · ' + p : p >= 3 ? 'SİYAH · ' + p : p >= 1 ? 'BEYAZ · ' + p : 'ISKA!'; };
function yzHyYaySVG() { return '<svg class="yz-hy-yay" viewBox="0 0 90 140" aria-hidden="true"><path d="M44 6 Q74 70 44 134" stroke="#78350f" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="52" y="60" width="9" height="20" rx="3" fill="#1f2937"/><polyline class="ip" points="44,6 44,70 44,134" stroke="#e5e7eb" stroke-width="1.6" fill="none"/><g class="yz-hy-yay-ok"><line class="g" x1="44" y1="70" x2="86" y2="70" stroke="#f8fafc" stroke-width="2.4"/><path d="M86 66 L90 70 L86 74 Z" fill="#cbd5e1"/><path class="t" d="M44 70 l7 -5 M44 70 l7 5" stroke="#ef4444" stroke-width="3"/></g></svg>'; }
function yzHyBotAtis(turIdx, bitince, S) {
    yzHyCss(); yzHyYayinCss();
    let v = S ? { A: S.taraflar[0], ta: S.taraflar[0].turlar, deg: { kural: { hedefTip: S.setMod ? 'set' : 'toplam' } } } : yzHyVeri();
    let oklar = S ? S.botOklar : (window._kmHayaliOkListesi || [])[turIdx];
    let bot = S ? S.botSon : (_kmHayaliTurlar || [])[turIdx], biz = S ? S.bizSon : v.ta[turIdx];
    if (bot == null) { if (bitince) bitince(); return; }
    if (!oklar || !oklar.length) oklar = [bot];
    let goster = oklar.length > 36 ? oklar.slice(0, 36) : oklar, olcek = goster === oklar ? 1 : bot / Math.max(1, goster.reduce(function (a, b) { return a + b; }, 0));
    let rk = S ? S.rakip.rk : yzHyRakipKey(), R = YZ_HY_RAKIP[rk] || yzHyRakip(), sv = S ? S.rakip.sv : yzHySv();
    let adA = /^Takım [0-9]+$/.test(v.A.ad || '') ? 'SINIF' : v.A.ad, setMod = !v.deg || !v.deg.kural || v.deg.kural.hedefTip === 'set', sk = setMod ? 'set' : 'tur';
    let topA = v.ta.slice(0, turIdx + 1).reduce(function (a, b) { return a + b; }, 0);
    let el = document.getElementById('yz-hy-atis'); if (el) el.remove();
    el = document.createElement('div'); el.id = 'yz-hy-atis'; el.className = 'yz-hy-atis yayin'; el.style.setProperty('--hr', R.renk);
    let ruz = ['↗', '→', '↘', '←', '↖'][Math.floor(Math.random() * 5)] + ' ' + (1 + Math.floor(Math.random() * 3)) + ' m/s';
    el.innerHTML = '<div class="yy-ust"><span class="yy-canli"><i></i>CANLI</span><span class="yy-bas">🏹 HAYALİ RAKİP · ' + (turIdx + 1) + '. ' + (setMod ? 'SET' : 'TUR') + '</span><span class="yy-skor"><b style="color:' + v.A.renk + '">' + esc(adA) + ' ' + (biz != null ? biz : '') + '</b><i>vs</i><b style="color:' + R.renk + '">' + R.ik + ' <u id="yz-hy-at-say">0</u></b></span></div>'
        + '<div class="yy-govde"><div class="yy-hat"><div class="yy-zemin"></div><div class="yy-uzak"></div><div class="yy-ruzgar">🚩 <small>rüzgâr ' + ruz + '</small></div>'
        + '<div class="yy-okcu"><div class="yy-kar">' + yzHyRakipSVG(rk, sv, false) + '</div>' + yzHyYaySVG() + '</div><div class="yy-ucan" id="yz-hy-ucan"></div><div class="yz-hy-at-balon">' + esc(yzHySec(R.atiyor)) + '</div></div>'
        + '<div class="yy-kam"><span class="yy-kam-et">🎥 HEDEF KAMERASI</span><div class="yy-hedef">' + yzHyHedefSVG() + '<i class="yy-nisan" id="yz-hy-nisan"></i></div><div class="yy-pop" id="yz-hy-pop"></div></div></div>'
        + '<div class="yy-alt"><span class="yy-ik">' + R.ik + '</span><b>' + esc(R.ad) + '</b><span class="yy-sv">' + YZ_HY_SV_AD[sv - 1] + '</span><span id="yz-hy-ok-no">OK 1 / ' + goster.length + '</span><span id="yz-hy-nabiz">' + R.nabiz.replace('{n}', R.nb) + '</span><span class="yy-spiker" id="yz-hy-spiker">Nişan alıyor…</span></div>'
        + '<div class="yz-hy-at-sonuc" id="yz-hy-at-sonuc"></div><div class="yz-hy-at-gec">dokun → geç</div>';
    document.body.appendChild(el);
    let bitti = false, zaman = [], t = function (fn, ms) { zaman.push(setTimeout(function () { if (!bitti) fn(); }, ms)); };
    let kapat = function () { if (bitti) return; bitti = true; zaman.forEach(clearTimeout); el.classList.add('cik'); _yzHy.gizli = null; yzHyYenile(); setTimeout(function () { el.remove(); if (bitince) bitince(); }, 350); };
    el.onclick = kapat;
    yzHyKonus(el.querySelector('.yz-hy-at-balon').textContent);
    let toplam = 0, g = el.querySelector('#yz-hy-at-oklar'), say = el.querySelector('#yz-hy-at-say'), ip = el.querySelector('.yz-hy-yay .ip'), yayOk = el.querySelector('.yz-hy-yay-ok'), kar = el.querySelector('.yy-kar');
    let hedefEl = el.querySelector('.yy-hedef'), pop = el.querySelector('#yz-hy-pop'), spk = el.querySelector('#yz-hy-spiker'), okNo = el.querySelector('#yz-hy-ok-no'), nab = el.querySelector('#yz-hy-nabiz'), nisan = el.querySelector('#yz-hy-nisan');
    let ipCek = function (x) { if (ip) ip.setAttribute('points', '44,6 ' + x + ',70 44,134'); if (yayOk) yayOk.setAttribute('transform', 'translate(' + (x - 44) + ' 0)'); };
    let okKoy = function (p, i) {
        let r = p <= 0 ? 104 + Math.random() * 4 : (10 - p + Math.random() * .9) * 10, a = Math.random() * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r;
        g.insertAdjacentHTML('beforeend', '<g class="yz-hy-at-ok"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4" fill="' + (p >= 9 ? '#22c55e' : '#111827') + '" stroke="#fff" stroke-width="1.4"/></g>');
        toplam += p; say.textContent = i === goster.length - 1 ? bot : Math.round(toplam * olcek);
        return { x: x, y: y };
    };
    let H = Math.min(goster.length, 3), ADIM = 1800, bas = 500;
    for (let h = 0; h < H; h++) (function (h) {
        let t0 = bas + h * ADIM, p = goster[h];
        t(function () { okNo.textContent = 'OK ' + (h + 1) + ' / ' + goster.length; spk.textContent = h ? 'Yeni ok… nişan' : 'Nişan alıyor…'; pop.className = 'yy-pop'; yayOk.style.opacity = '1'; nisan.className = 'yy-nisan ac'; nab.textContent = R.nabiz.replace('{n}', R.nb + Math.round((Math.random() - .3) * R.nb * .12)); kar.classList.add('cek'); }, t0);
        for (let s = 1; s <= 6; s++) t(function () { ipCek(44 - s * 5); }, t0 + s * 80);
        t(function () { // bırak
            ipCek(44); yayOk.style.opacity = '0'; kar.classList.remove('cek'); el.querySelector('.yz-hy-yay').classList.remove('tit'); void el.offsetWidth; el.querySelector('.yz-hy-yay').classList.add('tit');
            let u = el.querySelector('#yz-hy-ucan'); u.classList.remove('uc'); void u.offsetWidth; u.classList.add('uc'); spk.textContent = 'BIRAKTI!'; yzHyBip(150, .12, 'triangle');
        }, t0 + 750);
        t(function () { // saplandı
            nisan.className = 'yy-nisan'; let k = okKoy(p, h);
            hedefEl.classList.remove('sars'); void hedefEl.offsetWidth; hedefEl.classList.add('sars');
            pop.innerHTML = '<b>' + (p >= 10 ? '10' : p) + '</b><small>' + YZ_HY_SPIKER(p) + '</small>'; pop.className = 'yy-pop ac p' + (p >= 9 ? 's' : p >= 7 ? 'k' : p >= 5 ? 'm' : p >= 1 ? 'b' : 'i');
            pop.style.setProperty('--px', (50 + k.x / 2.2) + '%'); pop.style.setProperty('--py', (50 + k.y / 2.2) + '%');
            spk.textContent = YZ_HY_SPIKER(p); yzHyBip(90, .1, 'square'); yzHyBip(p >= 9 ? 880 : p <= 0 ? 160 : 300 + p * 40, .14, p <= 0 ? 'sawtooth' : 'triangle');
        }, t0 + 1130);
    })(h);
    let kalan = goster.slice(H), hizBas = bas + H * ADIM, adim = kalan.length ? Math.max(50, Math.min(160, Math.round(1800 / kalan.length))) : 0;
    if (kalan.length) t(function () { pop.className = 'yy-pop'; spk.textContent = '⏩ Kalan ' + kalan.length + ' ok'; el.classList.add('hizli'); }, hizBas);
    kalan.forEach(function (p, j) { t(function () { okKoy(p, H + j); okNo.textContent = 'OK ' + (H + j + 1) + ' / ' + goster.length; yzHyBip(p >= 9 ? 880 : 300 + p * 40, .05, 'square'); }, hizBas + 300 + j * adim); });
    let son = hizBas + (kalan.length ? 300 + kalan.length * adim + 300 : 0);
    t(function () {
        let s = el.querySelector('#yz-hy-at-sonuc'), kim = biz > bot ? 'a' : bot > biz ? 'b' : 'e';
        s.innerHTML = '<span style="color:' + v.A.renk + '">' + esc(adA) + ' <b>' + biz + '</b></span><span class="vs">—</span><span style="color:' + R.renk + '"><b>' + bot + '</b> ' + R.kisa + '</span>'
            + '<div class="yz-hy-at-kazan ' + kim + '">' + (kim === 'a' ? '🏆 ' + (setMod ? 'SETİ' : 'TURU') + ' ' + esc(adA) + ' ALDI!' : kim === 'b' ? R.ik + ' ' + (setMod ? 'SETİ' : 'TURU') + ' ' + R.kisa + ' ALDI!' : '🤝 BERABERE!') + '</div>';
        s.classList.add('goster'); el.classList.add('sonuc'); spk.textContent = (setMod ? 'SET' : 'TUR') + ' BİTTİ'; okNo.textContent = goster.length + ' ok';
        if (kim === 'a') { yzHyBip(660, .15, 'triangle'); setTimeout(function () { yzHyBip(990, .3, 'triangle'); }, 160); } else yzHyBip(220, .3, 'sawtooth');
        yzHyKonus(kim === 'a' ? yzHySec(R.sinif).replace('{s}', sk) : kim === 'b' ? yzHySec(R.ben).replace('{s}', sk) : 'Berabere! Çok heyecanlı 😮');
    }, son);
    t(kapat, son + 3400);
    void topA;
}
function yzHyYayinCss() {
    if (document.getElementById('yz-hy3-css')) return;
    let st = document.createElement('style'); st.id = 'yz-hy3-css';
    st.textContent = [
        '.yz-hy-atis.yayin{justify-content:flex-start;gap:0;padding:0;background:#05070f}',
        '.yy-ust{flex:none;width:100%;box-sizing:border-box;display:flex;align-items:center;gap:14px;padding:1.2vh 2vw;background:linear-gradient(90deg,#0b1224,#111a33);border-bottom:2px solid var(--hr);font-weight:900;font-size:clamp(13px,2.2vh,24px)}',
        '.yy-canli{display:flex;align-items:center;gap:6px;padding:3px 10px;border-radius:6px;background:#dc2626;letter-spacing:.1em;font-size:.8em}.yy-canli i{width:.6em;height:.6em;border-radius:50%;background:#fff;animation:yyYan 1s steps(2) infinite}@keyframes yyYan{50%{opacity:.2}}',
        '.yy-bas{flex:1;letter-spacing:.06em;color:#cbd5e1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yy-skor{display:flex;gap:10px;align-items:baseline;padding:4px 14px;border-radius:8px;background:#020617;border:1px solid #334155;font-size:1.25em}.yy-skor i{color:#64748b;font-size:.7em}.yy-skor u{text-decoration:none;font-variant-numeric:tabular-nums}',
        '.yy-govde{flex:1;min-height:0;width:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr)}',
        '.yy-hat{position:relative;overflow:hidden;background:linear-gradient(#1e3a8a 0%,#60a5fa 48%,#4d7c0f 48.2%,#365314 100%)}',
        '.yy-zemin{position:absolute;left:-30%;right:-30%;top:48%;bottom:0;background:repeating-linear-gradient(90deg,transparent 0 11%,rgba(255,255,255,.35) 11% 11.6%);transform:perspective(260px) rotateX(58deg);transform-origin:50% 0}',
        '.yy-uzak{position:absolute;right:16%;top:39%;width:4.5vh;height:4.5vh;border-radius:50%;background:radial-gradient(#facc15 0 20%,#dc2626 20% 40%,#2563eb 40% 60%,#111827 60% 80%,#f8fafc 80%);box-shadow:0 1.4vh 0 -1.6vh #78350f}',
        '.yy-ruzgar{position:absolute;right:4%;top:6%;font-size:clamp(16px,3vh,30px);display:flex;flex-direction:column;align-items:center}.yy-ruzgar small{font-size:clamp(10px,1.4vh,14px);font-weight:800;color:#e2e8f0;background:rgba(2,6,23,.6);padding:1px 6px;border-radius:5px}',
        '.yy-okcu{position:absolute;left:6%;bottom:6%;height:58%;display:flex;align-items:flex-end}.yy-kar{height:100%}.yy-kar svg{height:100%;width:auto;display:block;filter:drop-shadow(0 6px 8px rgba(0,0,0,.45))}.yy-kar.cek svg{transform:rotate(-3deg) translateX(-4%);transition:transform .45s}',
        '.yz-hy-yay{height:62%;width:auto;margin:0 0 12% -14%;overflow:visible}.yz-hy-yay.tit{animation:yyTit .35s}@keyframes yyTit{25%{transform:translateX(-4px) rotate(-3deg)}60%{transform:translateX(3px) rotate(2deg)}}',
        '.yy-ucan{position:absolute;left:30%;bottom:27%;width:9vh;height:4px;border-radius:2px;background:linear-gradient(90deg,#ef4444 0 18%,#f8fafc 18%);opacity:0;transform-origin:0 50%}.yy-ucan.uc{animation:yyUc .4s cubic-bezier(.3,.1,.6,1) forwards}',
        '@keyframes yyUc{0%{opacity:1;transform:translate(0,0) rotate(-14deg) scale(1)}100%{opacity:0;transform:translate(26vw,-18vh) rotate(-6deg) scale(.15)}}',
        '.yz-hy-atis.yayin .yz-hy-at-balon{position:absolute;left:4%;top:5%;max-width:70%;padding:1vh 1.4vw;border-radius:14px 14px 14px 4px;background:#fff;color:#0f172a;font-weight:800;font-size:clamp(13px,2.2vh,24px)}',
        '.yy-kam{position:relative;display:flex;align-items:center;justify-content:center;background:radial-gradient(circle,#3f3f46 0%,#18181b 70%);border-left:3px solid #020617;overflow:hidden}',
        '.yy-kam-et{position:absolute;left:12px;top:10px;font-size:clamp(11px,1.6vh,16px);font-weight:900;letter-spacing:.12em;color:#f87171;background:rgba(0,0,0,.55);padding:2px 8px;border-radius:5px}',
        '.yy-hedef{position:relative;height:min(78%,46vw);aspect-ratio:1}.yy-hedef .yz-hy-at-hedef{width:100%;height:100%;display:block}.yy-hedef.sars{animation:yySars .3s}@keyframes yySars{30%{transform:scale(1.03) translate(3px,-2px)}70%{transform:scale(.99) translate(-2px,1px)}}',
        '.yy-nisan{position:absolute;left:50%;top:50%;width:22%;height:22%;margin:-11% 0 0 -11%;border:3px solid rgba(34,211,238,.9);border-radius:50%;opacity:0;pointer-events:none}.yy-nisan:before,.yy-nisan:after{content:"";position:absolute;background:rgba(34,211,238,.9)}.yy-nisan:before{left:50%;top:-20%;bottom:-20%;width:2px}.yy-nisan:after{top:50%;left:-20%;right:-20%;height:2px}',
        '.yy-nisan.ac{opacity:1;animation:yyNisan .9s ease-in-out infinite alternate}@keyframes yyNisan{0%{transform:translate(-14%,9%)}50%{transform:translate(10%,-8%)}100%{transform:translate(-4%,4%)}}',
        '.yy-pop{position:absolute;left:var(--px,50%);top:var(--py,50%);transform:translate(-50%,-120%) scale(.4);opacity:0;display:flex;flex-direction:column;align-items:center;padding:.6vh 1.6vh;border-radius:14px;background:#111827;border:3px solid #fff;pointer-events:none}',
        '.yy-pop.ac{opacity:1;transform:translate(-50%,-120%) scale(1);transition:transform .35s cubic-bezier(.2,1.6,.4,1),opacity .15s}.yy-pop b{font-size:clamp(34px,9vh,110px);line-height:1;font-weight:900}.yy-pop small{font-size:clamp(11px,1.8vh,18px);font-weight:900;letter-spacing:.06em}',
        '.yy-pop.ps{background:#facc15;color:#1a1000}.yy-pop.pk{background:#dc2626}.yy-pop.pm{background:#2563eb}.yy-pop.pb{background:#334155}.yy-pop.pi{background:#52525b}',
        '.yy-alt{flex:none;width:100%;box-sizing:border-box;display:flex;flex-wrap:wrap;align-items:center;gap:6px 16px;padding:1.2vh 2vw;background:linear-gradient(90deg,var(--hr),#0b1224 55%);font-weight:900;font-size:clamp(13px,2.3vh,26px)}.yy-ik{font-size:1.5em}.yy-sv{padding:2px 10px;border-radius:6px;background:rgba(0,0,0,.4)}',
        '#yz-hy-ok-no,#yz-hy-nabiz{color:#e2e8f0;font-variant-numeric:tabular-nums}.yy-spiker{margin-left:auto;color:#fde047;letter-spacing:.04em}',
        '.yz-hy-atis.yayin .yz-hy-at-sonuc{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%) scale(.7);padding:2.4vh 3vw;border-radius:22px;background:rgba(2,6,23,.94);border:3px solid var(--hr);box-shadow:0 20px 60px rgba(0,0,0,.6);z-index:3;width:max-content;max-width:94vw}',
        '.yz-hy-atis.yayin .yz-hy-at-sonuc.goster{transform:translate(-50%,-50%) scale(1)}.yz-hy-atis.yayin .yz-hy-at-gec{position:absolute;right:1.5vw;bottom:8vh;z-index:4}',
        '@media (max-aspect-ratio:1/1){.yy-govde{grid-template-columns:1fr;grid-template-rows:minmax(0,.85fr) minmax(0,1.15fr)}.yy-kam{border-left:0;border-top:3px solid #020617}.yy-hedef{height:min(84%,84vw)}.yy-ucan.uc{animation-name:yyUcD}.yy-uzak{right:12%}}',
        '@keyframes yyUcD{0%{opacity:1;transform:translate(0,0) rotate(-14deg) scale(1)}100%{opacity:0;transform:translate(48vw,-12vh) rotate(-6deg) scale(.15)}}',
        // kurulum kartları
        '.yz-hy-kur{margin-top:10px;display:flex;flex-direction:column;gap:8px}.yz-hy-kur-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}',
        '.yz-hy-kur-k{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 6px;border-radius:14px;border:2px solid var(--border-color,#334155);background:var(--bg-panel,#0f172a);color:inherit;font:inherit;cursor:pointer;min-height:44px}.yz-hy-kur-k.sec{border-color:var(--hr);background:color-mix(in srgb,var(--hr) 18%,transparent)}',
        '.yz-hy-kur-svg svg{height:64px;width:auto;display:block}.yz-hy-kur-k b{font-size:14px}.yz-hy-kur-k small{font-size:12px;font-weight:800;opacity:.8}',
        '.yz-hy-kur-sv{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.yz-hy-kur-sv>span{flex:1;min-width:200px;display:flex;flex-direction:column;font-size:14px}.yz-hy-kur-sv small{opacity:.7;font-size:12px}.yz-hy-kur-sv em{font-style:normal}.yz-hy-kur-sv .yz-cip{min-width:44px;min-height:44px;font-size:20px}',
        '.yz-hy-sv-rozet{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:6px;background:rgba(0,0,0,.35);font-size:.8em}.yz-hy-son small{display:block;font-size:.62em;opacity:.9;margin-top:4px}'
    ].join('');
    document.head.appendChild(st);
}

// ---- Kaydet → yorum, robot atışı, sıradaki
(function () {
    let asilKaydet = yzTkGirisKaydet;
    yzTkGirisKaydet = function () {
        let g = _yzTk.giris, hayali = typeof _kmRakipTipi !== 'undefined' && _kmRakipTipi === 'hayali' && _kmYarismaAktif;
        if (!hayali || !g || g.oklar.length < g.okSay) return asilKaydet.apply(this, arguments);
        clearTimeout(_yzHy.devamT); // yalnız EN SON kaydın 'sıradaki' zamanlayıcısı çalışsın
        let k = g.k, oklar = g.oklar.slice(), once = (_kmHayaliTurlar || []).length;
        let sayi = function () { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; return sp ? (sp.seriler || []).length : 0; }, n0 = sayi();
        let r = asilKaydet.apply(this, arguments);
        if (sayi() <= n0) return r; // kaydedilmedi (ör. günlük limit onayı bekliyor) → yorum/sıradaki yok
        // v413: son set maçı kendiliğinden bitirdi (kmYarismaBitir) → rakibin son atışını anlık görüntüden oynat, sonra final ekranı
        if (!_kmYarismaAktif && typeof _yzSon !== 'undefined' && _yzSon && _yzSon.tip === 'hayali' && _yzSon.botSonIdx >= once && !_yzSon.atisOynadi) {
            _yzSon.atisOynadi = true; let S = _yzSon;
            try { yzHyKonus(yzHyCocukYorum(yzKAd(k), oklar)); } catch (e) {}
            setTimeout(function () { yzHyBotAtis(S.botSonIdx, function () { if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); } }, S); }, 1300);
            return r;
        }
        try {
            if (typeof _kmHayaliRakipGuncelle === 'function') _kmHayaliRakipGuncelle();
            let sonra = (_kmHayaliTurlar || []).length, aktif = _kmYarismaAktif;
            yzHyKonus(yzHyCocukYorum(yzKAd(k), oklar));
            let devam = function () {
                if (!_kmYarismaAktif || _kmRakipTipi !== 'hayali') return;
                let s = yzHySiradaki(k); if (!s) return;
                _yzHy.devamT = setTimeout(function () { if (!_kmYarismaAktif || _yzTk.giris || document.getElementById('yz-hy-atis')) return; yzHyKonus(yzHySiradakiYorum(s.ad)); yzTkGirisAc(yzEnc(s.k), yzTkOkSayisi(yzHyVeri().deg && yzHyVeri().deg.kural, yzHyVeri().deg)); }, 400);
            };
            if (sonra > once) { _yzHy.gizli = once; yzHyYenile(); setTimeout(function () { yzHyBotAtis(sonra - 1, devam); }, 1500); }
            else if (aktif) _yzHy.devamT = setTimeout(devam, 1400);
        } catch (e) { console.warn('hayali kaydet', e); }
        return r;
    };
    // yeni maç: robot okları baştan
    if (typeof kmYarismaBaslat === 'function') { let asilB = kmYarismaBaslat; kmYarismaBaslat = function () { window._kmHayaliOkListesi = []; _yzHy.konus = null; _yzHy.sayim = {}; _yzHy.botN = 0; return asilB.apply(this, arguments); }; }
})();
(function () {
    let st = document.createElement('style'); st.id = 'yz-hy2-css';
    st.textContent = [
        '.yz-hy-ust{position:relative}.yz-hy-ses{position:absolute;right:0;top:0;width:40px;height:40px;border-radius:12px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;font-size:18px;cursor:pointer}',
        '.yz-hy-balon-yeni{animation:yzHyBalon .5s cubic-bezier(.2,1.4,.4,1)}@keyframes yzHyBalon{0%{transform:scale(.6);opacity:0}100%{transform:none;opacity:1}}',
        '.yz-hy-atis{position:fixed;inset:0;z-index:31800;background:radial-gradient(90% 70% at 50% 40%,rgba(49,46,129,.96),rgba(3,7,18,.97));display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3vh;color:#fff;cursor:pointer;animation:yzHyAtGir .35s ease-out}',
        '.yz-hy-atis.cik{opacity:0;transition:opacity .3s}@keyframes yzHyAtGir{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}',
        '.yz-hy-at-ic{display:flex;align-items:center;justify-content:center;gap:5vw;width:min(1400px,94vw)}',
        '.yz-hy-at-sol{display:flex;flex-direction:column;align-items:center;gap:1vh;min-width:0}.yz-hy-at-sol .yz-hy-robot{width:auto;height:min(30vh,40vw);animation:yzHyBob 1.4s ease-in-out infinite}.yz-hy-at-sol .yz-hy-robot.tep{animation:yzHyTep .18s ease-out}',
        '@keyframes yzHyTep{0%{transform:translateX(0)}40%{transform:translateX(-14px) rotate(-5deg)}100%{transform:none}}',
        '.yz-hy-at-balon{background:#fff;color:#1e1b4b;border-radius:16px;padding:8px 14px;font-weight:800;font-size:clamp(14px,2.4vh,30px);max-width:min(420px,40vw);text-align:center}',
        '.yz-hy-at-ad{font-weight:900;font-size:clamp(16px,3vh,40px);color:#c4b5fd}',
        '.yz-hy-at-orta{display:flex;flex-direction:column;align-items:center;gap:1vh}.yz-hy-at-hedef{width:min(46vh,44vw);height:auto;filter:drop-shadow(0 10px 40px rgba(250,204,21,.25))}',
        '.yz-hy-at-ok{animation:yzHyOk .28s cubic-bezier(.2,1.6,.4,1) both;transform-box:fill-box;transform-origin:center}@keyframes yzHyOk{0%{transform:scale(3);opacity:0}100%{transform:none;opacity:1}}',
        '.yz-hy-at-sayac{text-align:center}.yz-hy-at-sayac small{display:block;font-weight:900;letter-spacing:.2em;color:#a5b4fc;font-size:clamp(11px,1.8vh,22px)}.yz-hy-at-sayac b{font-size:clamp(48px,10vh,140px);font-weight:900;line-height:1;text-shadow:0 0 30px #8b5cf6}',
        '.yz-hy-at-sonuc{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:1.4vw;font-size:clamp(22px,5vh,72px);font-weight:900;opacity:0;transform:scale(.7);transition:all .45s cubic-bezier(.2,1.5,.4,1)}.yz-hy-at-sonuc.goster{opacity:1;transform:none}.yz-hy-at-sonuc .vs{color:#64748b}',
        '.yz-hy-at-kazan{flex-basis:100%;text-align:center;font-size:clamp(24px,6vh,90px);padding:.6vh 2vw;border-radius:18px}.yz-hy-at-kazan.a{color:#fde047;background:rgba(250,204,21,.15);animation:yzHyZipla .6s ease-in-out infinite alternate}.yz-hy-at-kazan.b{color:#c4b5fd;background:rgba(139,92,246,.18)}.yz-hy-at-kazan.e{color:#fff}',
        '.yz-hy-at-gec{position:absolute;bottom:2vh;right:2vw;font-size:13px;color:#94a3b8}',
        '@media (max-width:700px){.yz-hy-at-ic{flex-direction:column;gap:2vh}.yz-hy-at-sol .yz-hy-robot{height:18vh}.yz-hy-at-balon{max-width:86vw}}',
        '@media (prefers-reduced-motion:reduce){.yz-hy-atis,.yz-hy-atis *{animation:none!important;transition:none!important}}'
    ].join('\n');
    document.head.appendChild(st);
})();
// ================================================================================================
// v413 (2026-11-12) MAÇ SONU / FİNAL EKRANI — kullanıcı: "yarışmada bitirişler TV ekranında hasarlı, kötü; hataları düzelt, görseli daha iyi yap".
//   Bulunan hatalar: (1) "Yarışmayı Bitir" sonrası TV "Maç henüz başlamadı" ekranına düşüyordu, kazanan kayboluyordu; (2) maç bitince TV hâlâ
//   "CANLI MAÇ" + "HAZIR · dokun: başlat" sayacı gösteriyordu, kazanan tek küçük satırdı; (3) Hayali Rakip son set bitince maç kendiliğinden
//   kapanıyor, TV boş "Hayali rakip maçı" ekranına düşüyor, robotun SON atışı hiç oynamıyor, seviye atlama sayılmıyordu; (4) kutlama penceresi
//   (z 20000) TV'nin (z 31500) ARKASINDA kalıyordu; (5) eleme ağacı şampiyon satırında fazladan </span>.
//   Çözüm: kmYarismaBitir sarmalanır → bitmeden önce maçın ANLIK GÖRÜNTÜSÜ (_yzSon) alınır. TV maç bitince / bitirildikten sonra FİNAL ekranı
//   gösterir (kupa, konfeti, kazanan, skor, setler, herkesin adı; hayalide rakip + seviye). Tablette kurulumun üstünde aynı sonuç kartı
//   (📺 TV'de göster · 🔁 Rövanş · Kapat). TV açıkken genel kutlama penceresi yerine final ekranı kutlar. Yeni maç başlayınca _yzSon temizlenir.
// ================================================================================================
let _yzSon = null;
function yzSonYakala() {
    try {
        if (typeof _kmYarismaAktif === 'undefined' || !_kmYarismaAktif) return null;
        let hayali = _kmRakipTipi === 'hayali', taraflar, deg = null;
        if (hayali) {
            if (typeof _kmHayaliRakipGuncelle === 'function') _kmHayaliRakipGuncelle();
            taraflar = [{ t: _kmTakimlar[0], idx: 0, turlar: _kmYarismaTurBazliPuanlar(_kmTakimlar[0]) }, { t: _kmTakimlar[1], idx: 1, turlar: (_kmHayaliTurlar || []).slice() }];
        } else {
            if (_kmYarismaBracketGorunum === 'agac') return null;
            taraflar = _kmYarismaAktifTakimlar().map(function (t) { return { t: t, idx: _kmTakimlar.indexOf(t), turlar: _kmYarismaTurBazliPuanlar(t) }; });
        }
        if (!taraflar.length || !taraflar[0].t) return null;
        if (taraflar.length >= 2) { try { deg = kmYarismaMacSonucDegerlendir(taraflar); } catch (e) {} }
        let k = deg ? deg.kural : null, setMod = !!(k && k.hedefTip === 'set'), antrenman = !!(k && k.hedefTip === 'tur');
        let toplam = taraflar.map(function (x) { return x.turlar.reduce(function (a, b) { return a + b; }, 0); });
        let buyuk = setMod && deg && deg.setSonuc ? deg.setSonuc.setPuanlari.slice() : toplam.slice();
        let bitti = !!(deg && deg.durum === 'bitti'), kaz = bitti ? deg.kazananIdx : null;
        if (!bitti && !antrenman) { let mx = Math.max.apply(null, toplam); if (mx > 0 && toplam.filter(function (x) { return x === mx; }).length === 1) kaz = toplam.indexOf(mx); }
        let S = {
            z: Date.now(), tip: hayali ? 'hayali' : 'mac', setMod: setMod, ekAtis: !!(deg && deg.shootoffAktif && deg.durum === 'bitti'), antrenman: antrenman, bitti: bitti, kaz: kaz, buyuk: buyuk, toplam: toplam,
            kural: typeof yzTkKuralYazi === 'function' ? yzTkKuralYazi(k) : '',
            taraflar: taraflar.map(function (x) { return { ad: x.t.ad, renk: x.t.renk, ikon: (hayali && x.idx === 1) || typeof kmYarismaIkonSvg !== 'function' ? '' : kmYarismaIkonSvg(_kmTakimIkonAl(x.t, x.idx), 20), uyeler: (x.t.uyeler || []).map(function (u) { return u.ad; }), turlar: x.turlar.slice() }; })
        };
        if (hayali) {
            let B = _kmTakimlar[1], n = taraflar[1].turlar.length;
            S.rakip = { rk: B.hyRakip || yzHyRakipKey(), sv: B.hySeviye || yzHySv(), mac: B.hyMac || 0 };
            S.rakip.yeni = bitti && kaz === 0 ? Math.min(5, S.rakip.sv + 1) : S.rakip.sv;
            S.botSonIdx = n - 1; S.botOklar = ((window._kmHayaliOkListesi || [])[n - 1] || []).slice(); S.botSon = taraflar[1].turlar[n - 1]; S.bizSon = taraflar[0].turlar[n - 1];
            if (bitti && B.hyMac) yzHySonucIsle(kaz, B);
        }
        return S;
    } catch (e) { console.warn('maç sonu', e); return null; }
}
function yzSonGecerli() { return _yzSon && !_yzSon.kapali && Date.now() - _yzSon.z < 3 * 3600 * 1000 && !(typeof _kmYarismaAktif !== 'undefined' && _kmYarismaAktif) ? _yzSon : null; }
function yzSonHTML(S, tv) {
    yzSonCss(); if (typeof yzHyYayinCss === 'function') yzHyYayinCss();
    let hy = S.tip === 'hayali', R = hy ? (YZ_HY_RAKIP[S.rakip.rk] || YZ_HY_RAKIP.robot) : null, A = S.taraflar, kaz = S.kaz, iki = A.length === 2;
    let adOf = function (i) { return hy && i === 0 && /^Takım [0-9]+$/.test(A[0].ad || '') ? 'SINIF' : (hy && i === 1 ? R.ad : A[i].ad); };
    let duello = !hy && A.every(function (t) { return t.uyeler.length === 1; });
    let rakipKazandi = hy && kaz === 1;
    let baslik = S.antrenman ? 'ANTRENMAN TAMAM' : kaz == null ? 'BERABERE!' : (rakipKazandi ? R.kisa + ' KAZANDI' : adOf(kaz).toLocaleUpperCase('tr-TR') + ' KAZANDI!');
    let kupa = S.antrenman ? '🏋️' : kaz == null ? '🤝' : rakipKazandi ? R.ik : '🏆';
    let alt = S.antrenman ? 'Güzel çalıştınız, hepiniz!' : kaz == null ? 'Kıl payı! Rövanşta görüşürüz.' : hy ? (kaz === 0 ? 'Hep birlikte yendiniz! Her ok sınıfındı.' : 'Bu sefer olmadı, rövanşta hep birlikte!') : duello ? 'Tebrikler! İki okçu da harikaydı.' : 'Takım olarak başardınız!';
    if (!S.bitti && !S.antrenman && kaz != null) alt += ' · maç erken bitirildi';
    if (S.ekAtis && kaz != null) alt += ' · eşitlik ek atışla bozuldu';
    let renk = kaz != null ? A[kaz].renk : '#94a3b8', konf = '';
    if (kaz != null && !rakipKazandi && !S.antrenman) for (let i = 0; i < 48; i++) {
        let r = ((i * 9301 + 49297) % 233280) / 233280, r2 = ((i * 7919 + 104729) % 1000) / 1000;
        konf += '<i style="left:' + (r * 100).toFixed(1) + '%;--d:' + (r2 * 4).toFixed(2) + 's;--s:' + (3.2 + r * 3).toFixed(2) + 's;background:' + ['#facc15', '#f97316', '#22c55e', '#38bdf8', '#f472b6', '#a78bfa', renk][i % 7] + '"></i>';
    }
    let blok = function (i) {
        let ik = hy && i === 1 ? '<span class="ik">' + R.ik + '</span>' : A[i].ikon ? '<span class="ik">' + A[i].ikon + '</span>' : '';
        return '<div class="yzs-taraf' + (kaz === i ? ' kaz' : kaz != null ? ' kay' : '') + '" style="--tr:' + A[i].renk + '">' + (kaz === i ? '<span class="yzs-kurdele">KAZANAN</span>' : '')
            + '<div class="yzs-ad">' + ik + '<span>' + esc(adOf(i)) + '</span></div><div class="yzs-puan">' + S.buyuk[i] + '</div><div class="yzs-et">' + (S.setMod ? 'set puanı · ' + S.toplam[i] + ' toplam puan' : 'toplam puan') + '</div></div>';
    };
    let skor = iki ? blok(0) + '<div class="yzs-vs">VS</div>' + blok(1) : A.map(function (_, i) { return blok(i); }).join('');
    let setler = '';
    if (iki) { let n = Math.max(A[0].turlar.length, A[1].turlar.length); for (let i = 0; i < n; i++) { let a = A[0].turlar[i], b = A[1].turlar[i], c = a != null && b != null ? (a > b ? 'a' : b > a ? 'b' : 'e') : ''; setler += '<div class="yzs-set ' + c + '"><small>' + (i + 1) + '. ' + (S.setMod ? 'SET' : 'TUR') + '</small><b style="--tr:' + A[0].renk + '">' + (a != null ? a : '·') + '</b><b style="--tr:' + A[1].renk + '">' + (b != null ? b : '·') + '</b></div>'; } }
    let adlar = A.map(function (t, i) { if (hy && i === 1) return ''; return '<div class="yzs-adlar" style="--tr:' + t.renk + '"><small>' + (hy ? '🏹 BU MAÇTA HEP BİRLİKTE ATANLAR' : esc(adOf(i))) + '</small><div>' + t.uyeler.map(function (a) { return '<span>' + esc(yzKisaAd(a)) + '</span>'; }).join('') + '</div></div>'; }).join('');
    let rakip = hy ? '<div class="yzs-rakip' + (kaz === 0 ? ' yenik' : '') + '">' + yzHyRakipSVG(S.rakip.rk, S.rakip.sv, kaz === 0) + '<div class="yzs-sv">' + (kaz === 0 && S.bitti ? (S.rakip.sv >= 5 ? '👑 PATRONU YENDİNİZ!' : 'Güçlendi → <b>' + YZ_HY_SV_AD[S.rakip.yeni - 1] + '</b>') : esc(R.ad) + ' · ' + YZ_HY_SV_AD[S.rakip.sv - 1]) + '</div></div>' : '';
    return '<div class="yzs' + (tv ? ' tv' : '') + (rakipKazandi ? ' rakip' : '') + '" style="--kr:' + renk + '"><div class="yzs-konf" aria-hidden="true">' + konf + '</div>'
        + '<div class="yzs-ust"><span class="yzs-logo">DAĞ S.K.</span><span class="yzs-tip">' + (hy ? 'HAYALİ RAKİP' : duello ? 'DÜELLO' : 'TAKIM MAÇI') + ' · MAÇ BİTTİ' + (!tv && typeof yeniRozet === 'function' ? ' ' + yeniRozet() : '') + '</span><span class="yzs-kural">' + esc(S.kural || '') + '</span></div>'
        + '<div class="yzs-hero"><div class="yzs-baslik"><div class="yzs-kupa">' + kupa + '</div><h1>' + esc(baslik) + '</h1><p>' + alt + '</p></div>' + rakip + '</div>'
        + '<div class="yzs-skor' + (iki ? '' : ' cok') + '">' + skor + '</div>' + (setler ? '<div class="yzs-setler">' + setler + '</div>' : '') + '<div class="yzs-adlar-l">' + adlar + '</div>'
        + (tv ? '' : '<div class="yzs-kart-alt"><button type="button" class="ana" onclick="yzSihirbazBaslat()">🔁 Rövanş</button><button type="button" onclick="yzTkTvAc()">📺 TV\'de göster</button><button type="button" onclick="yzSonKapat()">Kapat</button></div>') + '</div>';
}
function yzSonKapat() { if (_yzSon) _yzSon.kapali = true; let k = document.querySelector('#km-icerik .yzs'); if (k) k.remove(); }
function yzSonCss() {
    if (document.getElementById('yz-son-css')) return;
    let st = document.createElement('style'); st.id = 'yz-son-css';
    st.textContent = [
        '.yzs{position:relative;overflow:hidden;border-radius:22px;padding:18px;margin:0 0 14px;background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--kr) 34%,#0b1224),#050814 72%);color:#fff;display:flex;flex-direction:column;gap:14px;border:2px solid color-mix(in srgb,var(--kr) 55%,transparent);font-family:inherit}',
        '.yzs.tv{position:absolute;inset:0;z-index:5;border-radius:0;border:0;margin:0;padding:3vh 3vw;gap:2.2vh}.yzs.rakip{background:radial-gradient(120% 90% at 50% 0%,color-mix(in srgb,var(--kr) 26%,#0b1224),#050814 72%)}',
        '.yzs-konf{position:absolute;inset:0;pointer-events:none;overflow:hidden}.yzs-konf i{position:absolute;top:-6%;width:clamp(7px,.7vw,14px);height:clamp(12px,1.3vw,24px);border-radius:2px;opacity:.9;animation:yzsDus var(--s) linear var(--d) infinite}',
        '@keyframes yzsDus{0%{transform:translateY(-8vh) rotate(0)}100%{transform:translateY(115vh) rotate(760deg)}}',
        '.yzs-ust{position:relative;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}.yzs-logo{color:#f59e0b;font-weight:900;letter-spacing:.3em;font-size:clamp(12px,1.7vh,22px)}.yzs-tip{font-weight:900;letter-spacing:.12em;font-size:clamp(13px,2.1vh,28px)}.yzs-kural{margin-left:auto;color:#94a3b8;font-weight:700;font-size:clamp(11px,1.6vh,20px)}',
        '.yzs-hero{position:relative;display:flex;align-items:center;justify-content:center;gap:3vw;flex-wrap:wrap}.yzs-baslik{text-align:center;min-width:0}',
        '.yzs-kupa{font-size:clamp(52px,12vh,160px);line-height:1;filter:drop-shadow(0 0 30px color-mix(in srgb,var(--kr) 70%,transparent));animation:yzsKupa 1.8s ease-in-out infinite}@keyframes yzsKupa{0%,100%{transform:translateY(0) rotate(-5deg)}50%{transform:translateY(-7%) rotate(5deg)}}',
        '.yzs-baslik h1{margin:.08em 0 0;font-family:"Barlow Condensed",Impact,sans-serif;font-weight:900;font-size:clamp(34px,10.5vh,150px);line-height:.95;color:var(--kr);text-shadow:0 0 44px color-mix(in srgb,var(--kr) 50%,transparent);overflow-wrap:anywhere;animation:yzsGir .7s cubic-bezier(.2,1.4,.4,1)}@keyframes yzsGir{from{transform:scale(.55);opacity:0}}',
        '.yzs-baslik p{margin:.35em 0 0;font-size:clamp(15px,3.2vh,42px);font-weight:800;color:#e2e8f0}',
        '.yzs-rakip{display:flex;flex-direction:column;align-items:center;gap:6px}.yzs-rakip svg{height:clamp(90px,24vh,300px);width:auto}.yzs-rakip.yenik svg{transform-origin:50% 100%;animation:yzsYenik 2.4s ease-in-out infinite}@keyframes yzsYenik{0%,100%{transform:rotate(-7deg)}50%{transform:rotate(7deg) translateY(3%)}}',
        '.yzs-sv{font-weight:900;font-size:clamp(13px,2.4vh,30px);padding:4px 14px;border-radius:12px;background:rgba(0,0,0,.45);text-align:center}',
        '.yzs-skor{position:relative;display:flex;justify-content:center;align-items:stretch;gap:2vw;flex-wrap:wrap}',
        '.yzs-taraf{position:relative;flex:0 1 auto;min-width:min(36vw,420px);box-sizing:border-box;padding:1.6vh 2vw 1.2vh;border-radius:18px;background:rgba(2,6,23,.6);border:2px solid color-mix(in srgb,var(--tr) 45%,transparent);text-align:center}',
        '.yzs-taraf.kaz{border-color:var(--tr);box-shadow:0 0 0 5px color-mix(in srgb,var(--tr) 22%,transparent),0 0 60px color-mix(in srgb,var(--tr) 35%,transparent)}.yzs-taraf.kay{opacity:.7}',
        '.yzs-kurdele{position:absolute;top:-.9em;left:50%;transform:translateX(-50%);padding:2px 14px;border-radius:999px;background:var(--tr);color:#0b1020;font-weight:900;letter-spacing:.14em;font-size:clamp(10px,1.5vh,18px);white-space:nowrap}',
        '.yzs-ad{display:flex;align-items:center;justify-content:center;gap:8px;font-weight:900;font-size:clamp(18px,3.6vh,46px);color:var(--tr);min-width:0}.yzs-ad>span:last-child{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yzs-ad .ik{display:inline-flex}.yzs-ad .ik svg{width:1em;height:1em}',
        '.yzs-puan{font-family:"Barlow Condensed",Impact,sans-serif;font-weight:900;font-size:clamp(56px,14vh,190px);line-height:1;font-variant-numeric:tabular-nums}.yzs-et{color:#94a3b8;font-weight:800;font-size:clamp(11px,1.8vh,22px);letter-spacing:.04em}',
        '.yzs-vs{align-self:center;font-weight:900;font-size:clamp(22px,5vh,64px);color:#475569}',
        '.yzs-setler{position:relative;display:flex;justify-content:center;gap:10px;flex-wrap:wrap}.yzs-set{display:flex;flex-direction:column;align-items:center;min-width:clamp(58px,6vw,112px);padding:.6vh 10px;border-radius:12px;background:rgba(2,6,23,.62);border:1px solid #1e293b}',
        '.yzs-set small{font-size:clamp(10px,1.4vh,16px);font-weight:900;color:#94a3b8;letter-spacing:.08em}.yzs-set b{font-size:clamp(18px,3.4vh,42px);font-weight:900;color:#64748b;line-height:1.15;font-variant-numeric:tabular-nums}.yzs-set.a b:first-of-type,.yzs-set.b b:last-of-type,.yzs-set.e b{color:var(--tr)}',
        '.yzs-adlar-l{position:relative;display:flex;gap:1.4vw;justify-content:center;flex-wrap:wrap}.yzs.tv .yzs-adlar-l{margin-top:auto}',
        '.yzs-adlar{flex:1 1 300px;max-width:960px;box-sizing:border-box;padding:1vh 1.4vw;border-radius:14px;background:rgba(2,6,23,.55)}.yzs-adlar small{display:block;font-weight:900;letter-spacing:.1em;color:var(--tr);font-size:clamp(11px,1.6vh,20px);margin-bottom:6px}',
        '.yzs-adlar div{display:flex;flex-wrap:wrap;gap:6px 8px}.yzs-adlar span{padding:3px 12px;border-radius:999px;background:color-mix(in srgb,var(--tr) 24%,#0f172a);font-weight:800;font-size:clamp(13px,2.2vh,28px)}',
        '.yzs-kart-alt{position:relative;display:flex;gap:8px;flex-wrap:wrap}.yzs-kart-alt button{min-height:48px;padding:0 18px;border-radius:12px;font:inherit;font-weight:800;cursor:pointer;border:1px solid #334155;background:#0f172a;color:#fff}.yzs-kart-alt .ana{background:var(--kr);color:#0b1020;border-color:transparent}',
        '.yzs:not(.tv) .yzs-kupa{font-size:clamp(40px,7vw,72px)}.yzs:not(.tv) .yzs-baslik h1{font-size:clamp(28px,5.4vw,64px)}.yzs:not(.tv) .yzs-baslik p{font-size:clamp(14px,2vw,20px)}.yzs:not(.tv) .yzs-puan{font-size:clamp(40px,7vw,88px)}.yzs:not(.tv) .yzs-ad{font-size:clamp(16px,2.4vw,26px)}.yzs:not(.tv) .yzs-rakip svg{height:clamp(70px,12vw,140px)}.yzs:not(.tv) .yzs-taraf{min-width:min(40%,320px);padding:12px 12px 8px}.yzs:not(.tv) .yzs-set b{font-size:clamp(16px,2.4vw,26px)}.yzs:not(.tv) .yzs-adlar span{font-size:14px}.yzs:not(.tv) .yzs-et,.yzs:not(.tv) .yzs-sv{font-size:13px}',
        '@media (max-width:600px){.yzs{padding:14px 12px}.yzs-taraf{min-width:0;flex:1 1 40%;padding:12px 8px 8px}.yzs-vs{display:none}.yzs-hero{gap:8px}}',
        // v417 🤝 3+ takım: hepsi tek sırada (2+1 kırılmasın), sayı biraz küçük
        '.yzs-skor.cok{flex-wrap:nowrap}.yzs-skor.cok .yzs-taraf{min-width:0;flex:1 1 0;max-width:420px}.yzs-skor.cok .yzs-ad{overflow-wrap:anywhere}.yzs.tv .yzs-skor.cok .yzs-puan{font-size:clamp(48px,11vh,160px)}',
        '@media (max-width:600px){.yzs-skor.cok{gap:6px}.yzs-skor.cok .yzs-taraf{padding:10px 4px 6px}.yzs-skor.cok .yzs-ad{font-size:14px}.yzs-skor.cok .yzs-et{font-size:10px}}',
        '@media (prefers-reduced-motion:reduce){.yzs *{animation:none!important}.yzs-konf{display:none}}',
        '.yz-tv-acik #kutlama-overlay{z-index:33000}'
    ].join('');
    document.head.appendChild(st);
}
(function () {
    // kmYarismaBitir: anlık görüntü → final ekranı; TV açıkken genel kutlama yerine TV finali kutlar
    if (typeof kmYarismaBitir === 'function') {
        let asil = kmYarismaBitir;
        kmYarismaBitir = function () {
            let S = yzSonYakala(); if (S) _yzSon = S;
            let tv = !!document.getElementById('yz-tk-tv'), eski;
            if (tv && typeof kutlamalarSessiz !== 'undefined') { eski = kutlamalarSessiz; kutlamalarSessiz = true; }
            try { return asil.apply(this, arguments); }
            finally {
                if (eski !== undefined) kutlamalarSessiz = eski;
                if (document.getElementById('yz-tk-tv')) { _yzTk.imza = ''; yzTkCiz(); }
            }
        };
    }
    if (typeof kmYarismaBaslat === 'function') { let asilB = kmYarismaBaslat; kmYarismaBaslat = function () { _yzSon = null; return asilB.apply(this, arguments); }; }
    // TV: maç bitti (canlı) ya da bitirildi → final
    let asilTv = yzTkHTML;
    yzTkHTML = function (v, son) {
        try {
            let S = null;
            if (v && v.mod === 'mac' && v.deg && v.deg.durum === 'bitti') S = yzSonYakala();
            else if (v && (v.mod === 'bos' || v.mod === 'hayali')) S = yzSonGecerli();
            if (S) return '<button class="yz-tv-kapat" onclick="yzTkTvKapat()">✕ Kapat</button>' + yzSonHTML(S, true);
        } catch (e) { console.warn('final ekranı', e); }
        return asilTv.apply(this, arguments);
    };
    // Tablet: kurulumun üstünde son maç kartı
    if (typeof kmYarismaKurulumCiz === 'function') {
        let asilK = kmYarismaKurulumCiz;
        kmYarismaKurulumCiz = function () {
            let r = asilK.apply(this, arguments);
            try { let S = yzSonGecerli(), sk = document.querySelector('#km-icerik .yz-sk'); if (S && sk && !sk.querySelector('.yzs')) sk.insertAdjacentHTML('afterbegin', yzSonHTML(S, false)); } catch (e) { console.warn('son kart', e); }
            return r;
        };
    }
})();

// ================================================================================================
// 🖼️ RESİMLİ KURULUM (v418, 2026-11-15) — kullanıcı: "TV ekranı ve TV ekranı öncesi tema, stil, kurulum daha güzel, daha anlaşılır
// olsun, hatta fotoğraflı seçim" → tarayıcı taslağından "A" (adım adım; https://claude.ai/artifact/65kYZB6D3zQBGWCK6PcoyW).
// Her ekranda tek soru, resme dokunarak seçilir: 1 Ne oynuyoruz? (tür seçimi, yzSecimCiz) → 2 Kimler burada? (sporcu fotoğrafları,
// gelmeyen gri) → 3 Nasıl atılacak? (seri / ok / mesafe / hedef kâğıdı / süre resimleri) → 4 TV nasıl görünsün? (Hedef hatları /
// Sahne / Tablo resimleri + renk) → "Başlat ve TV'yi aç". Eski tek sayfa kurulum "⚙️ Ayrıntılı ayarlar"da ve doğrudan elemede durur.
// Taslak verisi aynı (_yz.kurulum, yzKurAyar/yzKurSeriOk/yzKurSporcu …); sadece görünüm değişti.
// ================================================================================================
let _yzr = { adim: 1, ayrintili: (function () { try { return localStorage.getItem('dag_yz_kur_ayrintili') === '1'; } catch (e) { return false; } })() };
function yzrAyrintili(v) { _yzr.ayrintili = !!v; yzCiz(); } // yalnız bu kurulum için (v651): hatırlanınca cihazlar farklı kurulum ekranı açıyordu
const YZR_ADIMLAR = ['Ne oynuyoruz?', 'Kimler burada?', 'Nasıl atılacak?', 'TV nasıl görünsün?'];
function yzrHedef(cx, cy, r) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#f1f1ec"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .8) + '" fill="#25262b"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .6) + '" fill="#2ea5de"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .4) + '" fill="#e8463b"/><circle cx="' + cx + '" cy="' + cy + '" r="' + (r * .2) + '" fill="#f7d23e"/>'; }
function yzrOkcu(x, y, renk, yon) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + (yon || 1) + ' 1)"><circle cx="0" cy="-34" r="7" fill="#f2c9a5"/><path d="M-7 -26 h14 l3 26 h-20z" fill="' + renk + '"/><path d="M-6 0 l-3 20 M6 0 l3 20" stroke="#d4d4d8" stroke-width="4" stroke-linecap="round"/><path d="M5 -22 l16 -2" stroke="#f2c9a5" stroke-width="4" stroke-linecap="round"/><path d="M20 -42 Q32 -24 20 -6" stroke="#c58b3c" stroke-width="3" fill="none"/><path d="M20 -42 L20 -6" stroke="#e5e5e5" stroke-width="1"/></g>';
}
function yzrSvg(ic) { return '<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="200" fill="#2a2a30"/>' + ic + '</svg>'; }
const YZR_RES = {
    siralama: function () { let h = ''; for (let k = 0; k < 4; k++) h += '<rect x="' + (28 + k * 70) + '" y="50" width="6" height="64" fill="#6b5a45"/>' + yzrHedef(31 + k * 70, 48, 24) + '<text x="' + (25 + k * 70) + '" y="140" font-family="Arial" font-weight="800" font-size="20" fill="#a1a1aa">' + (k + 1) + '</text>'; return yzrSvg('<rect y="150" width="320" height="50" fill="#33332f"/>' + h + '<rect x="96" y="160" width="40" height="30" rx="4" fill="#cbd5e1"/><rect x="138" y="150" width="44" height="40" rx="4" fill="#f5d14a"/><rect x="184" y="166" width="40" height="24" rx="4" fill="#d08a4e"/>'); },
    takim: function () { let h = ''; ['#f59e5b', '#60a5fa', '#5ec98b'].forEach(function (c, k) { h += '<rect x="' + (14 + k * 102) + '" y="22" width="90" height="156" rx="16" fill="' + c + '" opacity=".14"/>' + yzrOkcu(36 + k * 102, 150, c) + yzrOkcu(68 + k * 102, 150, c); }); return yzrSvg(h); },
    duello: function () { return yzrSvg(yzrOkcu(80, 150, '#f59e5b') + yzrOkcu(240, 150, '#60a5fa', -1) + '<text x="160" y="110" text-anchor="middle" font-family="Arial" font-weight="900" font-size="44" fill="#f4f4f5">VS</text>'); },
    hayali: function () { return yzrSvg(yzrOkcu(50, 150, '#5ec98b') + yzrOkcu(84, 150, '#5ec98b') + yzrOkcu(118, 150, '#5ec98b') + '<g transform="translate(236 70)"><rect x="-34" y="-30" width="68" height="56" rx="14" fill="#94a3b8"/><circle cx="-14" cy="-4" r="9" fill="#22d3ee"/><circle cx="14" cy="-4" r="9" fill="#22d3ee"/><rect x="-16" y="12" width="32" height="6" rx="3" fill="#475569"/><rect x="-26" y="30" width="52" height="50" rx="10" fill="#64748b"/><path d="M0 -30 v-14" stroke="#94a3b8" stroke-width="4"/><circle cx="0" cy="-46" r="5" fill="#f87171"/></g>'); },
    eleme: function () { let l = function (x1, y1, x2, y2) { return '<path d="M' + x1 + ' ' + y1 + ' H' + ((x1 + x2) / 2) + ' V' + y2 + ' H' + x2 + '" stroke="#a1a1aa" stroke-width="3" fill="none"/>'; }, k = function (x, y, c) { return '<rect x="' + (x - 34) + '" y="' + (y - 11) + '" width="68" height="22" rx="6" fill="' + c + '"/>'; };
        return yzrSvg(l(70, 40, 160, 65) + l(70, 90, 160, 65) + l(70, 130, 160, 155) + l(70, 180, 160, 155) + l(194, 65, 260, 110) + l(194, 155, 260, 110) + k(40, 40, '#f59e5b') + k(40, 90, '#60a5fa') + k(40, 130, '#5ec98b') + k(40, 180, '#f472b6') + k(160, 65, '#f59e5b') + k(160, 155, '#5ec98b') + '<text x="270" y="100" text-anchor="middle" font-size="34">🏆</text>'); },
    kamera: function () { return yzrSvg('<rect x="110" y="70" width="90" height="60" rx="12" fill="#64748b"/><path d="M200 88 l34 -16 v56 l-34 -16z" fill="#94a3b8"/><circle cx="155" cy="100" r="18" fill="#1f2937"/><circle cx="155" cy="100" r="9" fill="#38bdf8"/><circle cx="185" cy="80" r="4" fill="#f87171"/>'); },
    seri: function (n) { let h = '', w = 280 / n; for (let k = 0; k < n; k++) h += '<rect x="' + (20 + k * w).toFixed(1) + '" y="' + (140 - (k % 3) * 8) + '" width="' + Math.max(2, w - 3).toFixed(1) + '" height="' + (20 + (k % 3) * 8) + '" rx="2" fill="#f59e5b" opacity="' + (0.4 + 0.6 * (k + 1) / n).toFixed(2) + '"/>'; return yzrSvg(yzrHedef(160, 66, 44) + h); },
    ok: function (n) { let p = [[0, 0], [-10, 8], [9, -9], [14, 12], [-15, -8], [3, 16]], h = ''; for (let k = 0; k < n; k++) h += '<g transform="translate(' + (160 + p[k][0] * 2) + ' ' + (96 + p[k][1] * 2) + ')"><circle r="4" fill="#111"/><path d="M0 0 L26 -20" stroke="#e5e5e5" stroke-width="3"/><path d="M22 -24 l8 -2 -2 8z" fill="#f472b6"/></g>'; return yzrSvg(yzrHedef(160, 96, 74) + h); },
    mesafe: function (m) { let x = Math.min(290, 60 + m * 3.6); return yzrSvg('<rect y="150" width="320" height="50" fill="#33332f"/>' + yzrOkcu(34, 150, '#f59e5b') + '<rect x="' + (x - 3) + '" y="96" width="6" height="56" fill="#6b5a45"/>' + yzrHedef(x, 94, 20) + '<path d="M50 172 H' + x + '" stroke="#f59e5b" stroke-width="3" stroke-dasharray="6 6"/>'); },
    sure: function (sn) { let a = Math.min(sn, 290) / 300 * 2 * Math.PI, x = 160 + 64 * Math.sin(a), y = 100 - 64 * Math.cos(a); return yzrSvg('<circle cx="160" cy="100" r="70" fill="#1f1f23" stroke="#3f3f46" stroke-width="6"/><path d="M160 100 L160 36 A64 64 0 ' + (a > Math.PI ? 1 : 0) + ' 1 ' + x.toFixed(1) + ' ' + y.toFixed(1) + ' Z" fill="#5ec98b" opacity=".85"/><circle cx="160" cy="100" r="5" fill="#f4f4f5"/>'); },
    yuz: function (y) {
        let Y = YZ_YUZ[y] || YZ_YUZ['6'], hal = function (cx, cy, R, n) { let s = '', renk = function (v) { return v >= 9 ? '#f7d23e' : v >= 7 ? '#e8463b' : v >= 5 ? '#2ea5de' : v >= 3 ? '#25262b' : '#f1f1ec'; }; for (let i = n; i >= 1; i--) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (R * i / n).toFixed(1) + '" fill="' + renk(11 - i) + '" stroke="#0004" stroke-width=".6"/>'; return s; };
        if (Y.uclu) return yzrSvg(hal(160, 36, 28, 6) + hal(160, 100, 28, 6) + hal(160, 164, 28, 6));
        return yzrSvg(hal(160, 100, Y.halka === 10 && Y.R > 50 ? 86 : 70, Y.halka));
    },
    hedefBasi: function (n) { let h = '', renk = ['#f59e5b', '#60a5fa', '#5ec98b', '#f472b6']; for (let k = 0; k < n; k++) h += yzrOkcu(160 - (n - 1) * 30 + k * 60 - 10, 182, renk[k]); return yzrSvg('<rect x="157" y="62" width="6" height="66" fill="#6b5a45"/>' + yzrHedef(160, 58, 34) + h); },
    tv: function (g, renk) {
        let P = { komur: ['#18181b', '#232327', '#f59e5b', '#5ec98b'], gece: ['#07101d', '#0f1d33', '#fbbf24', '#4ade80'], kestane: ['#170a06', '#28120a', '#fd8e01', '#7bd88f'] }[renk || 'komur'];
        let s = '<rect width="320" height="200" fill="' + P[0] + '"/><rect x="12" y="10" width="120" height="16" rx="3" fill="' + P[2] + '" opacity=".9"/><rect x="236" y="8" width="72" height="26" rx="6" fill="' + P[3] + '"/>';
        if (g === 'perde') { s += '<circle cx="80" cy="112" r="60" fill="none" stroke="#232327" stroke-width="12"/><path d="M80 52 A60 60 0 1 1 26 138" fill="none" stroke="' + P[3] + '" stroke-width="12" stroke-linecap="round"/><text x="80" y="128" text-anchor="middle" font-size="44" font-weight="800" fill="#f4f4f5">95</text>'; for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) s += '<rect x="' + (164 + c * 74) + '" y="' + (52 + r * 46) + '" width="66" height="38" rx="6" fill="' + P[1] + '"/><circle cx="' + (182 + c * 74) + '" cy="' + (71 + r * 46) + '" r="10" fill="' + P[2] + '" opacity=".8"/>'; }
        else if (g === 'hatlar') { for (let c = 0; c < 6; c++) { s += '<rect x="' + (12 + c * 50) + '" y="42" width="44" height="146" rx="6" fill="' + P[1] + '"/>'; for (let r = 0; r < 3; r++) s += '<circle cx="' + (34 + c * 50) + '" cy="' + (70 + r * 44) + '" r="11" fill="#d6b49a"/><rect x="' + (22 + c * 50) + '" y="' + (84 + r * 44) + '" width="24" height="5" rx="2" fill="#e5e5e5" opacity=".7"/>'; } }
        else if (g === 'sahne') { s += yzrHedef(80, 112, 62) + '<rect x="156" y="70" width="70" height="18" rx="3" fill="#f4f4f5"/><rect x="156" y="96" width="50" height="26" rx="3" fill="' + P[2] + '"/>'; for (let r = 0; r < 8; r++) s += '<rect x="240" y="' + (46 + r * 18) + '" width="70" height="12" rx="2" fill="' + P[1] + '"/>'; }
        else if (g === 'kartlar') { [['#ffcc33', 20], ['#cfd8e6', 94], ['#e0915a', 168], ['#7fc8ff', 242]].forEach(function (p) { s += '<rect x="' + p[1] + '" y="40" width="62" height="46" rx="6" fill="' + P[1] + '" stroke="' + p[0] + '" stroke-width="3"/><circle cx="' + (p[1] + 31) + '" cy="58" r="9" fill="' + p[0] + '"/>'; }); for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { let x = 20 + c * 98, y = 96 + r * 32; s += '<rect x="' + x + '" y="' + y + '" width="88" height="26" rx="5" fill="#17244a"' + (r === 1 && c === 1 ? ' stroke="#7cf2b4" stroke-width="2.5"' : '') + '/><circle cx="' + (x + 12) + '" cy="' + (y + 13) + '" r="7" fill="' + ['#ff8a5c', '#7cc6ff', '#ffd23f'][(r + c) % 3] + '"/>'; } s += '<rect x="112" y="118" width="66" height="12" rx="6" fill="#7cf2b4"/>'; }
        else { s += '<rect x="12" y="42" width="296" height="146" rx="6" fill="#f3ecdf"/>'; for (let r = 0; r < 7; r++) { s += '<rect x="20" y="' + (52 + r * 19) + '" width="70" height="10" rx="2" fill="#1d1a16" opacity=".75"/>'; for (let c = 0; c < 8; c++) s += '<rect x="' + (100 + c * 24) + '" y="' + (51 + r * 19) + '" width="20" height="12" rx="2" fill="' + ['#f5d14a', '#e8463b', '#2ea5de'][(r + c) % 3] + '" opacity=".8"/>'; } }
        return '<svg viewBox="0 0 320 200" aria-hidden="true">' + s + '</svg>';
    }
};
YZR_RES.sira = function (m) { let s = '<rect width="320" height="200" fill="#121d36"/>', R = ['#ffcc33', '#cfd8e6', '#e0915a', '#7fc8ff']; for (let i = 0; i < 6; i++) { let sabit = m === 'normal' || (m === 'ilk4' && i < 4), y = 14 + i * 30, x = sabit ? 20 : 20 + ((i * 53) % 60); s += '<rect x="' + x + '" y="' + y + '" width="240" height="24" rx="5" fill="#1d2b4f"' + (sabit && i < 4 && m !== 'normal' ? ' stroke="' + R[i] + '" stroke-width="2.5"' : '') + '/><text x="' + (x + 14) + '" y="' + (y + 17) + '" font-size="14" font-weight="800" fill="' + (sabit ? '#fff' : '#7cf2b4') + '">' + (sabit ? (i + 1) + '.' : '✦') + '</text>'; } if (m !== 'normal') s += '<path d="M290 ' + (m === 'ilk4' ? 140 : 40) + ' q 18 30 0 60 m0 0 l-8 -10 m8 10 l10 -8" stroke="#7cf2b4" stroke-width="4" fill="none" stroke-linecap="round"/>'; return '<svg viewBox="0 0 320 200" aria-hidden="true">' + s + '</svg>'; };
function yzrKart(resim, ad, acik, aktif, fn, ek) { return '<button type="button" class="yzr-k' + (aktif ? ' aktif' : '') + '" onclick="' + fn + '"' + (ek || '') + '><span class="yzr-res">' + resim + '</span><span class="yzr-yazi"><b>' + ad + '</b>' + (acik ? '<small>' + acik + '</small>' : '') + '</span></button>'; }
function yzrAdimBar(su) {
    return '<div class="yzr-adimlar">' + YZR_ADIMLAR.map(function (t, k) {
        let fn = k === 0 ? 'yzTurlereDon()' : 'yzrAdim(' + k + ')';
        return '<button type="button" class="yzr-adim' + (k === su ? ' su' : k < su ? ' bitti' : '') + '" onclick="' + fn + '"' + (k > su + 1 || (su === 0 && k > 0) ? ' disabled' : '') + '><i>' + (k < su ? '✓' : k + 1) + '</i><span>' + t + '</span></button>';
    }).join('') + '</div>';
}
function yzrAdim(k) { _yzr.adim = Math.max(1, Math.min(3, k)); yzCiz(); try { let ic = document.getElementById('km-icerik'); if (ic) ic.scrollIntoView({ block: 'start' }); } catch (e) {} }
function yzrAvatar(k) {
    let ad = yzKAd(k);
    if (typeof fotoAvatarHTML === 'function') return fotoAvatarHTML('s:' + k, ad, 'yzr-av', false, '');
    return '<span class="yzr-av">' + esc(String(ad).trim().split(/\s+/).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toLocaleUpperCase('tr-TR')) + '</span>';
}
// ---- 1) Ne oynuyoruz? (tür seçimi)
// 🌟 Minikler & Küçükler (v441, 2026-11-20; kullanıcı: "minikler küçükler için yarışma sekmesinde nereye tıklayacağım çok karışık,
// bunları da ekle"). Tek kart: kulübün bütün minik + küçük sporcuları seçili (koç gelmeyene dokunup çıkarır), 6 seri × 3 ok, 18 m,
// 120 sn, 🏅 İlk 4 kalsın, TV ✨ Işıklı Kartlar, karneye işlenir. t.minik / d.ayar.minik → her adımda yzMinikRehberHTML bandı.
// v656 (kullanıcı: "bir anda bütün kulüpteki sporcular karşıma çıkıyor"): YALNIZ bugün derste olanlar. Derste minik / küçük yoksa dersteki herkes;
// ders boşsa kimse. Eskiden derste minik yoksa sessizce kulübün bütün minik ve küçükleri (48 kişi) seçiliyordu.
function yzMinikSporcular() { let ad = function (r) { return r.g + '|' + r.ad; }, sinif = yzSinif(), l = sinif.filter(function (r) { return r.g === 'minikler' || r.g === 'kucukler'; }); return (l.length ? l : sinif).map(ad); }
function yzrMinikTaslak() {
    _yz.kurulum = null; let t = yzKurulumTaslak(), kat = yzMinikSporcular();
    t.katilimci = kat; t.havuz = kat.slice(); t.tur = 'siralama'; t.minik = true; t.siraModu = 'ilk4'; t.eglence = t.eglence || 'biraz'; t.format = yzFormatAnahtar(6, 3); t.sure = 120; t.mesafe = '18m'; t.hedefBasi = 3; t.kayit = true;
    t.bilinen = {}; kat.concat(yzRoster().map(function (x) { return x.g + '|' + x.ad; })).forEach(function (k) { t.bilinen[k] = 1; }); // dersteki büyükler kendiliğinden eklenmesin
    yzTvGorunumSec('kartlar', true);
}
function yzMinikRehberHTML(yer, d) {
    let adim = function (no, yazi, su) { return '<div class="yz-mr-a' + (su ? ' su' : '') + '"><i>' + no + '</i><span>' + yazi + '</span></div>'; };
    let a = yer === 'kimler' ? 1 : yer === 'nasil' ? 2 : yer === 'tv' ? 3 : yer === 'tur' ? 4 : 5;
    let simdi = { kimler: 'Gelmeyen sporcunun fotoğrafına dokun (gri olur). Sonra alttaki <b>Devam</b>.', nasil: 'Hepsi hazır seçili (6 seri × 3 ok, 18 m). Değiştirmen gerekmez, <b>Devam</b>.', tv: 'TV ✨ Işıklı Kartlar ve 🏅 İlk 4 kalsın seçili. <b>▶ Başlat ve TV\'yi aç</b>.', tur: 'Okları toplayınca <b>sporcunun adına / kartına dokun → okları gir → Kaydet</b>. Herkes girince <b>▶ sonraki seri</b>. Son seride <b>🏁 Bitir</b>.', son: 'Gerçek sıralama açıldı. İstersen <b>⚔️ Eleme tablosu kur</b>.' }[yer];
    return '<div class="yz-mr"><div class="yz-mr-bas">🌟 Minikler &amp; Küçükler Yarışması · şimdi ne yapacağım?</div><div class="yz-mr-adimlar">'
        + adim(1, 'Kimler geldi', a === 1) + adim(2, 'Atış ayarı', a === 2) + adim(3, 'Başlat + TV', a === 3) + adim(4, 'Skor gir', a === 4) + adim(5, 'Bitir → sıralama / eleme', a === 5)
        + '</div><div class="yz-mr-simdi">👉 ' + simdi + '</div></div>';
}
function yzMinikCss() {
    if (document.getElementById('yz-mr-css')) return;
    let st = document.createElement('style'); st.id = 'yz-mr-css';
    st.textContent = '.yz-mr{border:2px solid #ffcc33;border-radius:16px;padding:12px 14px;margin:0 0 14px;background:linear-gradient(135deg,rgba(255,204,51,.14),rgba(124,242,180,.10));display:flex;flex-direction:column;gap:10px}'
        + '.yz-mr-bas{font-weight:900;font-size:15px;color:var(--text-main,#fff)}'
        + '.yz-mr-adimlar{display:flex;flex-wrap:wrap;gap:6px}'
        + '.yz-mr-a{display:flex;align-items:center;gap:6px;padding:5px 10px 5px 5px;border-radius:99px;background:rgba(255,255,255,.06);font-weight:800;font-size:13px;color:var(--text-muted,#aab)}'
        + '.yz-mr-a i{font-style:normal;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.12);font-size:12px}'
        + '.yz-mr-a.su{background:#ffcc33;color:#1a1408}.yz-mr-a.su i{background:#1a1408;color:#ffcc33}'
        + '.yz-mr-simdi{font-weight:700;font-size:15px;line-height:1.45;color:var(--text-main,#fff)}'
        + '.yzr-k.yzr-minik{border:3px solid #ffcc33!important;box-shadow:0 0 0 4px rgba(255,204,51,.18)}';
    document.head.appendChild(st);
}
YZR_RES.minik = function () { let s = '<rect width="320" height="200" fill="#121d36"/>', R = ['#ffcc33', '#cfd8e6', '#e0915a', '#7fc8ff']; [[40, 60, 0], [100, 40, 1], [160, 70, 2], [220, 50, 3]].forEach(function (p) { s += '<rect x="' + p[0] + '" y="' + p[1] + '" width="52" height="40" rx="6" fill="#17244a" stroke="' + R[p[2]] + '" stroke-width="3"/><circle cx="' + (p[0] + 26) + '" cy="' + (p[1] + 20) + '" r="10" fill="' + ['#ff8a5c', '#7cc6ff', '#7cf2b4', '#ffd23f'][p[2]] + '"/>'; }); for (let i = 0; i < 6; i++) s += '<path d="M' + (30 + i * 50) + ' ' + (140 + (i % 2) * 20) + ' l5 11 l12 2 l-9 8 l2 12 l-10 -6 l-10 6 l2 -12 l-9 -8 l12 -2 Z" fill="' + ['#ffd23f', '#ff7ab0', '#7cf2b4'][i % 3] + '"/>'; s += '<rect x="96" y="118" width="128" height="18" rx="9" fill="#7cf2b4"/><text x="160" y="131" text-anchor="middle" font-size="12" font-weight="900" fill="#0b2a1c">Harika seri!</text>'; return '<svg viewBox="0 0 320 200" aria-hidden="true">' + s + '</svg>'; };
// Ana ekrandaki kart = her zaman YENİ kurulum (süren tur varsa tura gider). Biten tur olduğu yerde durur, yenisi başlayınca değişir.
function yzrKurAc(tur) {
    if (yzYarim(yzOku().durum)) return yzYarimBitir(function () { yzrKurAc(tur); });
    yzModAyarla('siralama');
    if (!yzSuren(yzOku().durum)) { _yz.yeniKur = true; if (_yz.kurulum && _yz.kurulum.programGrup) _yz.kurulum = null; let t = yzKurulumTaslak(), sa = yzSonAyar(); t.tur = tur; if (sa && !t.sonAyar && tur === 'siralama') { Object.keys(sa).forEach(function (a) { if (sa[a] !== undefined && a !== 'lig' && a !== 'kayit') t[a] = sa[a]; }); if (!t.sure) t.sure = yzVarsayilanSure(t.format); } t.sonAyar = true; _yzr.adim = 1; _yzr.ayrintili = false; _yz.turSecildi = true; }
    yzCiz();
}
function yzrSiralamaSec() { yzrKurAc('siralama'); }
function yzrElemeSec() { yzrKurAc('eleme'); }
// 🏆 TEK EKRANDA KURULUM (v657, 2026-12-28; kullanıcı: "bu süreç o kadar karışık ki ben uygulamayı bildiğim için yapabiliyorum, benim dışımda
// kimse yapamıyor" → denenebilir taslak https://claude.ai/artifact/WtsgGMnjQ7pVk3gaeJcvu8, "Evet uygula"). Yarışma'ya girince adım yok:
// üç resimli kart (tek / takım / bire bir) + dersteki yüzler + tek cümlede ayarlar + büyük Başlat. Kim yarışıyor bilgisi üç türde ORTAK
// (yzKurulumTaslak().katilimci); takım ve bire bir motoru eskisi (_kmTakimlar, yzSihirbazBaslat, eleme ağacı). Süren maç varken takımlara dokunulmaz.
// Eski adım adım resimli kurulum "Ayrıntılı ayarlar"da, eleme / hayali rakip / kameralar "Diğer yarışmalar"da.
let _yz1 = { tur: 'tek', ac: '', n: 2, sec: null, imza: '', diger: false };
const YZ1_TUR = { tek: ['Herkes kendi için', 'Puanı en yüksek olan kazanır'], takim: ['Takım takım', 'Takımın puanları toplanır'], bire: ['Bire bir', 'Kazanan devam eder, sonunda bir kişi kalır'] };
const YZ1_RES = (function () {
    let adam = function (x, c) { return '<g transform="translate(' + x + ' 88)"><circle cy="-50" r="8" fill="' + c + '"/><path d="M-8-38h16l3 24h-5v16h-5v-14h-2v14h-5v-16h-5z" fill="' + c + '"/><path d="M12-52q14 20 0 40" fill="none" stroke="currentColor" stroke-width="3"/><path d="M4-33h16" stroke="currentColor" stroke-width="3"/></g>'; };
    let hed = function (x, r) { return [['#fff', 1], ['#16181d', .82], ['#2f8be0', .62], ['#d3222a', .42], ['#ffd23c', .2]].map(function (q) { return '<circle cx="' + x + '" cy="40" r="' + r * q[1] + '" fill="' + q[0] + '" stroke="#0003"/>'; }).join(''); };
    let sag = function (h) { return '<g transform="translate(200 0) scale(-1 1)">' + h + '</g>'; }, K = '#e2474e', M = '#4aa3f5';
    return { tek: hed(160, 22) + adam(20, '#ffb300') + adam(60, K) + adam(100, '#35b58a'), takim: adam(16, K) + adam(46, K) + hed(100, 22) + sag(adam(16, M) + adam(46, M)), bire: adam(34, K) + hed(100, 24) + sag(adam(34, M)) };
})();
function yz1Taslak() {
    if (_yz.kurulum && (_yz.kurulum.programGrup || _yz.kurulum.tur === 'eleme')) _yz.kurulum = null;
    let t = yzKurulumTaslak(); t.tur = 'siralama';
    if (!t.sonAyar) {
        let sa = yzSonAyar(); t.sonAyar = true;
        if (sa) { Object.keys(sa).forEach(function (a) { if (sa[a] !== undefined && a !== 'lig' && a !== 'kayit') t[a] = sa[a]; }); if (!t.sure) t.sure = yzVarsayilanSure(t.format); }
        else { t.format = yzFormatAnahtar(6, 3); t.sure = 120; }
    }
    // 📡 Yayın bir kez varsayılan olur (masa ekranı da onunla sadeleşir); sonra seçim koçundur
    try { if (!localStorage.getItem('dag_yz_tv_v657')) { localStorage.setItem('dag_yz_tv_v657', '1'); if (['tablo', 'kartlar'].indexOf(yzTvGorunum()) === -1) localStorage.setItem('dag_yz_tv_gorunum', 'yayin'); localStorage.removeItem('dag_yz_masa_genis'); } } catch (e) {}
    return t;
}
// Takım / bire bir önizlemesi: kim yarışıyorsa ondan kurulur. Aynı düzende yalnız çıkan çıkar, giren en az kişili takıma eklenir (elle yapılan yer değiştirme bozulmaz).
function yz1Hazirla(t, karistir) {
    if (_yz1.tur === 'tek' || yzTakimSuren()) return;
    let anah = function (s) { return s.g + '|' + s.ad; }, tur = _yz1.tur === 'takim' ? 'takim' : 'duello', haric = {};
    _kmListe.forEach(function (s) { if (t.katilimci.indexOf(anah(s)) === -1) haric[anah(s)] = 1; });
    _yzK.haric = haric; _yzK.eski = false;
    let kat = yzKatilanlar(), n = Math.max(2, Math.min(_yz1.n, YZ_BIRLIKTE_MAX, kat.length)), imza = tur + (tur === 'takim' ? n : '') + '|' + yzAnahtar();
    if (karistir || _yz1.imza !== imza || _yzK.tur !== tur || _kmRakipTipi !== 'gercek') {
        _yzK.tur = tur; _yzK.n = tur === 'takim' ? n : 0; _yzK.boyut = Math.max(2, Math.min(5, Math.ceil(kat.length / n))); _yzK.kaynak = null; _yzK.bicim = null; _kmYarismaBracketGorunum = null; _yz1.sec = null;
        yzTakimlariKur(!!karistir);
        if (tur === 'duello' && karistir) _kmTakimlar.sort(function () { return Math.random() - 0.5; });
        else if (tur === 'duello' && yzSiraKaynak()) { let l = _kmTakimlar.slice(), y = []; while (l.length) { y.push(l.shift()); if (l.length) y.push(l.pop()); } _kmTakimlar = y; } // sıralama turundan sonra: 1. ile sonuncu
        _yz1.imza = imza; yz1Kaydet(); return;
    }
    if (yzTakimlarGuncelMi()) return;
    let var_ = {}, kim = {}; kat.forEach(function (s) { kim[anah(s)] = 1; }); _yz1.sec = null;
    _kmTakimlar.forEach(function (x) { x.uyeler = x.uyeler.filter(function (u) { let k = anah(u); if (!kim[k] || var_[k]) return false; var_[k] = 1; return true; }); });
    if (tur === 'duello') _kmTakimlar = _kmTakimlar.filter(function (x) { return x.uyeler.length; });
    kat.filter(function (s) { return !var_[anah(s)]; }).forEach(function (s) {
        let u = { g: s.g, ad: s.ad };
        if (tur === 'takim') _kmTakimlar.slice().sort(function (a, b) { return a.uyeler.length - b.uyeler.length; })[0].uyeler.push(u);
        else { let i = _kmTakimlar.length; _kmTakimlar.push({ ad: yzKisaAd(s.ad), renk: KM_TAKIM_RENKLERI[i % KM_TAKIM_RENKLERI.length], ikon: KM_YARISMA_IKON_SIRASI[i % KM_YARISMA_IKON_SIRASI.length], uyeler: [u] }); }
    });
    yz1Kaydet();
}
function yz1Kaydet() { _kmYarismaTakimSayisi = _kmTakimlar.length; if (_yzK.tur === 'takim') _kmYarismaFormat = Math.max(2, Math.max.apply(null, _kmTakimlar.map(function (x) { return x.uyeler.length; }))); try { _kmYarismaKurulumKaydet(); } catch (e) {} }
function yz1Tur(v) { _yz1.tur = v; _yz1.sec = null; _yz1.ac = ''; yzSecimCiz(); }
function yz1Kisi(kEnc) { let t = yz1Taslak(), k = decodeURIComponent(kEnc), j = t.katilimci.indexOf(k); if (j === -1) t.katilimci.push(k); else t.katilimci.splice(j, 1); _yz1.sec = null; yzSecimCiz(); }
function yz1Hepsi() { let t = yz1Taslak(), s = yzSinif().map(function (r) { return r.g + '|' + r.ad; }); t.katilimci = s.concat(t.katilimci.filter(function (k) { return s.indexOf(k) === -1; })); yzSecimCiz(); }
function yz1Yer(ti, ui) { // iki sporcuya arka arkaya dokun: yer değiştir
    let s = _yz1.sec; if (!s) _yz1.sec = { ti: ti, ui: ui };
    else { _yz1.sec = null; if (s.ti !== ti) { let a = _kmTakimlar[s.ti], b = _kmTakimlar[ti]; if (_yz1.tur === 'bire') { _kmTakimlar[s.ti] = b; _kmTakimlar[ti] = a; } else { let x = a.uyeler[s.ui]; a.uyeler[s.ui] = b.uyeler[ui]; b.uyeler[ui] = x; } yz1Kaydet(); } }
    yzSecimCiz();
}
function yz1Tasi(ti) { let s = _yz1.sec; if (!s || s.ti === ti) return; _kmTakimlar[ti].uyeler.push(_kmTakimlar[s.ti].uyeler.splice(s.ui, 1)[0]); _yz1.sec = null; yz1Kaydet(); yzSecimCiz(); }
function yz1Karistir() { yz1Hazirla(yz1Taslak(), true); yzSecimCiz(); }
function yz1Minik() {
    let t = yz1Taslak();
    if (t.minik) { _yz.kurulum = null; if (_yz1.tvOnce) yzTvGorunumSec(_yz1.tvOnce, true); _yz1.tvOnce = null; }
    else { _yz1.tvOnce = yzTvGorunum(); yzrMinikTaslak(); _yz.kurulum.sonAyar = true; }
    _yz1.ac = ''; yzSecimCiz();
}
// ---- ayar cümlesi: her değer bir düğme, seçenekleri altında açılır
function yz1Ayarlar(t) {
    let f = yzFormatBul(t.format), sureYaz = function (s) { return s + ' saniye'; };
    let ekle = function (l, v) { return l.indexOf(v) === -1 ? l.concat([v]).sort(function (a, b) { return a - b; }) : l; };
    if (_yz1.tur !== 'tek') {
        let kural = kmYarismaMacKuralSecimi(_kmTakimlar.map(function (x, i) { return { t: x, idx: i }; }));
        return { n: { v: _yz1.n, l: [2, 3, 4, 5, 6].filter(function (x) { return x === 2 || x <= t.katilimci.length; }), y: function (v) { return v + ' takım'; } }, tok: { v: kural.okSayisi, l: ekle([3, 6], kural.okSayisi), y: function (v) { return v + ' ok'; } }, tsure: { v: _yzTkS.sure, l: ekle([60, 90, 120, 180, 240], _yzTkS.sure), y: sureYaz }, kural: kural };
    }
    let sure = t.sure || yzVarsayilanSure(t.format), mes = ['10m', '18m', '20m', '30m', '50m', '60m', '70m'];
    return {
        mesafe: { v: t.mesafe, l: mes.indexOf(t.mesafe) === -1 ? mes.concat([t.mesafe]) : mes, y: function (v) { return String(v).replace(/m$/, ' metre'); } },
        seri: { v: f.seri, l: ekle([3, 6, 10, 12, 16, 20], f.seri), y: function (v) { return v + ' seri'; } }, ok: { v: f.ok, l: ekle([3, 6], f.ok), y: function (v) { return v + ' ok'; } },
        sure: { v: sure, l: ekle([60, 90, 120, 180, 240], sure), y: sureYaz }, hedefBasi: { v: t.hedefBasi || 3, l: [1, 2, 3, 4], y: function (v) { return v + ' kişi'; } },
        yuz: { v: t.yuz || '6', l: Object.keys(YZ_YUZ), y: function (v) { return YZ_YUZ[v] ? YZ_YUZ[v].ad : v; } },
        tv: { v: yzTvGorunum(), l: Object.keys(YZ_TV_GORUNUMLER), y: function (v) { return YZ_TV_GORUNUMLER[v].replace(/^\S+\s/, ''); } }, kayit: { v: !!t.kayit, l: [true, false], y: function (v) { return v ? 'karneye yazılsın' : 'karneye yazılmasın'; } }
    };
}
function yz1Ac(a) { _yz1.ac = _yz1.ac === a ? '' : a; yzSecimCiz(); }
function yz1Sec(a, i) {
    let t = yz1Taslak(), v = yz1Ayarlar(t)[a].l[i], f = yzFormatBul(t.format);
    if (a === 'n') _yz1.n = v; else if (a === 'tok') _kmYarismaOkTercih = v;
    else if (a === 'tsure') { _yzTkS.sure = v; try { localStorage.setItem('dag_yz_tk_sure', String(v)); } catch (e) {} }
    else if (a === 'seri') t.format = yzFormatAnahtar(v, f.ok); else if (a === 'ok') { t.format = yzFormatAnahtar(f.seri, v); t.sure = yzVarsayilanSure(t.format); }
    else if (a === 'tv') yzTvGorunumSec(v, true); else t[a] = v;
    _yz1.ac = ''; yzSecimCiz();
}
function yz1Cumle(t) {
    let A = yz1Ayarlar(t), c = function (a) { return '<button type="button" data-ayar="' + a + '" aria-expanded="' + (_yz1.ac === a) + '" onclick="yz1Ac(\'' + a + '\')">' + esc(A[a].y(A[a].v)) + '</button>'; }, h, not;
    if (_yz1.tur === 'tek') {
        h = c('mesafe') + ', ' + c('seri') + ', her seride ' + c('ok') + ', seri başına ' + c('sure') + '. Bir hedefte ' + c('hedefBasi') + ', kâğıt ' + c('yuz') + '. Televizyonda ' + c('tv') + ' görünsün, puanlar ' + c('kayit') + '.';
        not = 'Yaklaşık ' + Math.max(1, Math.round(A.seri.v * (A.sure.v + 40) / 60)) + ' dakika sürer.';
    } else {
        let K = A.kural, cok = _yz1.tur === 'takim' && _kmYarismaAktifTakimlar().length > 2 && K.hedefTip === 'set';
        h = (_yz1.tur === 'takim' ? c('n') + ', her sette ' : 'Her sette ') + 'kişi başı ' + c('tok') + ', set başına ' + c('tsure') + '.';
        not = K.hedefTip !== 'set' ? '' : 'Setin en iyisi 2 puan alır, eşitlikte 1. ' + (cok ? K.maxSet + ' set sonunda puanı en çok olan kazanır.' : 'Önce ' + K.hedefSetPuani + ' puana ulaşan kazanır.');
    }
    let s = A[_yz1.ac];
    return '<h3>Nasıl atılacak?</h3><div class="yz1-cumle">' + h + '</div>'
        + (s ? '<div class="yz1-sec">' + s.l.map(function (v, i) { return '<button type="button" class="' + (v === s.v ? 'v' : '') + '" onclick="yz1Sec(\'' + _yz1.ac + '\',' + i + ')">' + esc(s.y(v)) + '</button>'; }).join('') + '</div>' : '<p class="yz1-not">' + not + ' Değiştirmek için altı çizili yazıya dokun.</p>');
}
function yz1Yuz(k, alt, cls, fn, ek) { return '<button type="button" class="yz1-yuz' + (cls ? ' ' + cls : '') + '" onclick="' + fn + '"' + (ek || '') + '>' + yzrAvatar(k) + '<b>' + esc(yzKisaAd(yzKAd(k))) + '</b>' + (alt ? '<small>' + alt + '</small>' : '') + '</button>'; }
function yz1Kisiler(t) {
    let sinif = yzSinif().map(function (r) { return r.g + '|' + r.ad; }), hep = sinif.concat(t.katilimci.filter(function (k) { return sinif.indexOf(k) === -1; }));
    if (!hep.length) return '<p class="yz1-not">Derste kimse yok. “Sporcu ekle” ile başla.</p>';
    if (_yz1.tur === 'tek') {
        let karma = typeof kmKarmaMi === 'function' && kmKarmaMi(), taraf = karma ? yzRoster().map(function (r) { return r.g + '|' + r.ad; }) : [];
        return '<div class="yz1-yuzler">' + hep.map(function (k) { let v = t.katilimci.indexOf(k) !== -1; return yz1Yuz(k, v ? 'yarışıyor' : karma && taraf.indexOf(k) === -1 ? 'oyunda' : 'yarışmıyor', v ? '' : 'yok', 'yz1Kisi(\'' + yzEnc(k) + '\')', ' aria-pressed="' + v + '"'); }).join('') + '</div>'
            + '<p class="yz1-not">Yarışmayacak olanın üstüne dokun. ' + (t.katilimci.length < hep.length ? '<button type="button" class="yz1-link" onclick="yz1Hepsi()">Hepsini seç</button>' : '') + '</p>';
    }
    let s = _yz1.sec, secK = s && _kmTakimlar[s.ti] && _kmTakimlar[s.ti].uyeler[s.ui], anah = function (u) { return u.g + '|' + u.ad; }, h;
    let kisi = function (u, ti, ui) { return yz1Yuz(anah(u), '', s && s.ti === ti && s.ui === ui ? 'sec' : '', 'yz1Yer(' + ti + ',' + ui + ')'); };
    if (_yz1.tur === 'takim') h = '<div class="yz1-takimlar">' + _kmTakimlar.map(function (x, ti) {
        return '<div class="yz1-takim" style="--tr:' + x.renk + '"><input value="' + esc(x.ad) + '" maxlength="24" aria-label="Takım adı" oninput="yzTakimAd(' + ti + ',this.value,true)" onchange="yzTakimAd(' + ti + ',this.value)"><div class="yz1-yuzler">' + x.uyeler.map(function (u, ui) { return kisi(u, ti, ui); }).join('') + '</div>' + (secK && s.ti !== ti ? '<button type="button" class="yz1-tasi" onclick="yz1Tasi(' + ti + ')">Buraya al</button>' : '') + '</div>'; }).join('') + '</div>';
    else { h = '<div class="yz1-esler">'; for (let i = 0; i < _kmTakimlar.length; i += 2) { let b = _kmTakimlar[i + 1]; h += '<div class="yz1-es">' + kisi(_kmTakimlar[i].uyeler[0], i, 0) + '<span>karşı</span>' + (b ? kisi(b.uyeler[0], i + 1, 0) : '<em>Eşi yok, ilk turu geçer</em>') + '</div>'; } h += '</div>'; }
    let boy = _kmTakimlar.map(function (x) { return x.uyeler.length; }), dis = hep.filter(function (k) { return t.katilimci.indexOf(k) === -1; });
    return h + '<p class="yz1-not">' + (secK ? '<b>' + esc(yzKisaAd(secK.ad)) + '</b> seçildi. Yer değişeceği sporcuya dokun ya da <button type="button" class="yz1-link" onclick="yz1Kisi(\'' + yzEnc(anah(secK)) + '\')">yarışmadan çıkar</button>' : 'Yer değiştirmek için iki sporcuya arka arkaya dokun.')
        + (_yz1.tur === 'takim' && Math.max.apply(null, boy) !== Math.min.apply(null, boy) ? ' Takımlar eşit sayıda değil, bu yüzden kişi başı ortalama karşılaştırılır.' : '') + '</p>'
        + (dis.length ? '<p class="yz1-not yz1-dis">Yarışmıyor: ' + dis.map(function (k) { return '<button type="button" onclick="yz1Kisi(\'' + yzEnc(k) + '\')">' + esc(yzKisaAd(yzKAd(k))) + ' <span>ekle</span></button>'; }).join('') + '</p>' : '');
}
function yz1MacBitir() { onayIste('Süren maç kapatılsın mı? Girilen puanlar silinmez.', function () { kmYarismaSifirla(); _kmYarismaBracketGorunum = null; _kmYarismaBracketMaclar = []; _yz1.imza = ''; yzTurlereDon(); }, 'Kapat'); }
function yz1Basla() {
    let d = yzOku().durum, t = yz1Taslak();
    if (_yz1.tur === 'tek') {
        if (yzYarim(d)) return yzYarimBitir(yz1Basla);
        if (yzSuren(d)) return yzSonucuAc();
        yzModAyarla('siralama'); return yzrBaslat(false);
    }
    if (yzTakimSuren()) { yzModAyarla('takim'); return kmYarismaGiris(); }
    yz1Hazirla(t); if (_kmYarismaAktifTakimlar().length < 2) return showToast('En az 2 sporcu gerekli.', 'error');
    yzSecilenleriHattaAl(t.katilimci); yzModAyarla('takim'); _yz1.sec = null; _yz1.imza = '';
    if (_yz1.tur === 'takim') { _kmTakimlar = _kmYarismaAktifTakimlar(); _yzK.bicim = 'birlikte'; return yzSihirbazBaslat(); }
    yzTakimAdlariniDuzelt(); yzEskiSayacKapat(); kmYarismaBracketEslestirmeyeGec(); _kmYarismaSiralama = null;
    _kmYarismaBracketEslesmeler = []; for (let i = 0; i + 1 < _kmTakimlar.length; i += 2) _kmYarismaBracketEslesmeler.push({ aIdx: i, bIdx: i + 1 });
    kmYarismaBracketTuruBaslat();
}
function yz1Ayrinti() { if (_yz1.tur === 'tek') return yzrSiralamaSec(); _yz1.imza = ''; yzTurdenAc(_yz1.tur === 'takim' ? 'takim' : 'duello'); }
yzSecimCiz = function () {
    let ic = document.getElementById('km-icerik'); if (!ic) return;
    yzrCss(); yz1Css();
    let o = yzOku(), d = o.durum, t = yz1Taslak(), macVar = yzTakimSuren(), tek = _yz1.tur === 'tek', surer = tek ? yzSuren(d) && !yzYarim(d) : macVar;
    yz1Hazirla(t);
    let n = tek ? t.katilimci.length : yzKatilanlar().length, gun = ''; try { gun = yzGunKartHTML(o); } catch (e) {}
    let odak = document.activeElement && ic.contains(document.activeElement) ? document.activeElement.getAttribute('onclick') : null;
    let minik = tek && yzSinif().some(function (r) { return r.g === 'minikler' || r.g === 'kucukler'; }), roz = typeof yeniRozet === 'function' ? yeniRozet('2027-01-28') : '';
    let diger = function (fn, ad, acik) { return '<button type="button" onclick="' + fn + '"><b>' + ad + '</b><small>' + acik + '</small></button>'; };
    ic.innerHTML = '<div class="yz yzr yz1"><header class="yz1-bas"><h2>Yarışma' + roz + '</h2><p>Bugün derste ' + yzSinif().length + ' sporcu var</p></header>'
        + yzAnaSeritHTML(o) + (macVar ? '<div class="yz-tk-serit" id="yz-mac-serit"><span><b>⚔️ ' + (_yzK.tur === 'duello' ? 'Bire bir' : 'Takım') + ' maçı sürüyor</b></span><span style="display:flex;gap:8px"><button class="yz-btn" onclick="yz1MacBitir()">Kapat</button><button class="yz-btn ana" onclick="yzModAyarla(\'takim\'); kmYarismaGiris()">Maça dön</button></span></div>' : '') + gun
        + '<div class="yz1-tur">' + Object.keys(YZ1_TUR).map(function (x) { return '<button type="button" data-tur="' + x + '" aria-pressed="' + (_yz1.tur === x) + '" onclick="yz1Tur(\'' + x + '\')"><svg viewBox="0 0 200 96" aria-hidden="true">' + YZ1_RES[x] + '</svg><b>' + YZ1_TUR[x][0] + '</b><small>' + YZ1_TUR[x][1] + '</small></button>'; }).join('') + '</div>'
        + (surer ? '' : '<div class="yz1-ust"><h3>' + n + ' sporcu yarışıyor</h3><div>' + (minik ? '<button type="button" data-minik="1" aria-pressed="' + !!t.minik + '" onclick="yz1Minik()">' + (t.minik ? '✓ ' : '') + 'Minik ve küçükler için hazır ayar</button>' : '') + (tek ? '' : '<button type="button" onclick="yz1Karistir()">Karıştır</button>') + '<button type="button" onclick="yzSporcuSecici(\'kurulum\')">Sporcu ekle</button></div></div>'
            + yz1Kisiler(t) + yz1Cumle(t) + '<button type="button" class="yz1-link" onclick="yz1Ayrinti()">Ayrıntılı ayarlar</button>')
        + '<details class="yz1-diger"' + (_yz1.diger ? ' open' : '') + ' ontoggle="_yz1.diger=this.open"><summary>Diğer yarışmalar ve geçmiş</summary><div class="yz1-dg">' + diger('yzrElemeSec()', 'Eleme tablosu', 'Sıralama yok, final ve üçüncülük maçı var') + diger('yzTurdenAc(\'hayali\')', 'Robota karşı', 'Bütün sınıf birlikte bir rakibe karşı') + diger('yzCokAciAc()', 'Çok açılı kamera', 'Bir ile dört telefon, aynı internet') + diger('yzCanliIzle()', 'Atış hattını canlı izle', 'Salon kamerası ya da telefon') + '</div>' + yzArsivKartHTML() + '</details>'
        + '<div class="yz1-alt"><button type="button" class="yzr-basla" onclick="yz1Basla()"' + (!surer && n < (tek ? 1 : 2) ? ' disabled' : '') + '>' + (surer ? (tek ? 'Süren yarışmaya dön' : 'Süren maça dön') : n < (tek ? 1 : 2) ? (tek ? 'Önce sporcu seç' : 'En az 2 sporcu gerekli') : 'Başlat') + '</button></div></div>';
    yzUstBarEkle(null);
    if (odak) { let e = Array.prototype.find.call(ic.querySelectorAll('button[onclick]'), function (b) { return b.getAttribute('onclick') === odak; }); if (e) e.focus({ preventScroll: true }); }
};
function yz1Css() {
    if (document.getElementById('yz1-css')) return;
    let st = document.createElement('style'); st.id = 'yz1-css';
    st.textContent = '.yz1{--b1:#0d1420;--y1:#f1f5fb;--s1:#a5b1c4;--k1:#1a263a;--c1:#2c3b54;--m1:#0b4c97;--m2:#7db8ff;background:var(--b1);color:var(--y1);border-radius:20px;padding:0 0 4px;font-size:17px;line-height:1.45}body.light-theme .yz1{--b1:#fff;--y1:#101826;--s1:#566173;--k1:#eaf2fb;--c1:#c4d3e5;--m1:#0b5cb8;--m2:#0b5cb8}'
        + '.yz.yz1>*{margin:0 clamp(12px,2.2vw,24px)}.yz1 button{font:inherit;color:inherit;border:0;cursor:pointer;touch-action:manipulation}.yz1 button:focus-visible,.yz1 input:focus-visible,.yz1 summary:focus-visible{outline:3px solid #ffd23c;outline-offset:2px}'
        + '.yz.yz1>.yz1-bas{margin:0;padding:14px clamp(12px,2.2vw,24px);background:var(--m1);color:#fff;border-radius:20px 20px 0 0;display:flex;flex-wrap:wrap;gap:2px 20px;align-items:baseline;justify-content:space-between}.yz1-bas h2{margin:0;font-size:clamp(28px,4vw,40px);line-height:1.05;font-weight:900}.yz1-bas p{margin:0;font-weight:700}'
        + '.yz1-tur{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.yz1 .yz1-tur button{padding:12px;text-align:left;border:3px solid transparent;border-radius:16px;background:var(--k1)}.yz1 .yz1-tur button[aria-pressed=true]{background:var(--m1);color:#fff;border-color:#ffd23c}.yz1-tur svg{display:block;width:100%;height:92px;margin-bottom:6px}.yz1-tur b{display:block;font-size:20px;line-height:1.15;font-weight:900}.yz1-tur small{font-size:14.5px;opacity:.92}'
        + '.yz1 h3{margin:6px 0 0;font-size:21px;font-weight:900}.yz1-ust{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}.yz1-ust>div{display:flex;flex-wrap:wrap;gap:8px}.yz1 .yz1-ust button{min-height:48px;padding:0 16px;border-radius:12px;background:var(--k1);font-weight:800}.yz1 .yz1-ust button[aria-pressed=true]{background:#ffd23c;color:#1a1503}'
        + '.yz1-yuzler{display:grid;grid-template-columns:repeat(auto-fill,minmax(108px,1fr));gap:10px}.yz1 .yz1-yuz{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;padding:10px 4px;border-radius:14px;border:3px solid transparent;background:var(--k1)}.yz1-yuz b{max-width:100%;font-size:16px;line-height:1.2;overflow-wrap:anywhere;text-align:center}.yz1-yuz small{font-size:14px;color:var(--s1)}.yz1 .yzr-av{box-shadow:none;color:var(--y1);background-color:var(--c1)}.yz1 .yz1-yuz.yok{background:none;border:2px dashed var(--c1)}.yz1-yuz.yok .yzr-av{opacity:.45;filter:grayscale(1)}.yz1-yuz.yok b{color:var(--s1)}.yz1 .yz1-yuz.sec{border-color:#ffd23c}'
        + '.yz1-takimlar,.yz1-esler{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:12px}.yz1-takim{padding:12px;border-radius:16px;background:var(--k1);border-top:6px solid var(--tr)}.yz1-takim .yz1-yuz,.yz1-es .yz1-yuz{background:var(--b1)}.yz1-takim input{width:100%;box-sizing:border-box;min-height:44px;margin-bottom:8px;padding:0 6px;border:0;border-bottom:2px solid var(--c1);background:none;color:inherit;font-family:inherit;font-size:18px;font-weight:900}.yz1 .yz1-tasi{width:100%;min-height:48px;margin-top:8px;border-radius:12px;background:#ffd23c;color:#1a1503;font-weight:900}'
        + '.yz1-es{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:8px;padding:8px;border-radius:16px;background:var(--k1)}.yz1-es>span{font-weight:900;color:var(--s1)}.yz1-es em{font-style:normal;text-align:center;font-size:15px;color:var(--s1)}'
        + '.yz1-not{color:var(--s1);font-size:15.5px}.yz1-not b{color:var(--y1)}.yz1 .yz1-link{padding:0;min-height:44px;background:none;text-decoration:underline;text-underline-offset:4px;font-weight:800;color:var(--m2)}.yz1>.yz1-link{align-self:flex-start}.yz1 .yz1-dis button{min-height:44px;padding:0 12px;margin:3px;border-radius:12px;background:var(--k1);color:var(--y1);font-weight:700}.yz1-dis button span{color:var(--m2);font-weight:900}'
        + '.yz1-cumle{font-size:clamp(18px,2.2vw,22px);line-height:2.35}.yz1 .yz1-cumle button{min-height:44px;padding:0 10px;font-weight:900;color:var(--m2);background:var(--k1);border-bottom:3px solid var(--m2);border-radius:10px 10px 0 0;line-height:1.2}.yz1 .yz1-cumle button[aria-expanded=true]{background:var(--m1);color:#fff}.yz1-sec{display:flex;flex-wrap:wrap;gap:8px}.yz1 .yz1-sec button{min-height:48px;padding:0 18px;border-radius:12px;background:var(--k1);font-weight:800}.yz1 .yz1-sec button.v{background:var(--m1);color:#fff}'
        + '.yz1-diger summary{min-height:48px;display:flex;align-items:center;cursor:pointer;font-weight:900;border-top:1px solid var(--c1)}.yz1-diger summary::before{content:"▸";margin-right:8px}.yz1-diger[open] summary::before{content:"▾"}.yz1-dg{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:8px;margin-bottom:12px}.yz1 .yz1-dg button{padding:12px 14px;text-align:left;border-radius:14px;background:var(--k1)}.yz1-dg b{display:block}.yz1-dg small{font-size:14px;color:var(--s1)}'
        + '.yz.yz1>.yz1-alt{position:sticky;bottom:0;z-index:3;margin:0;padding:10px clamp(12px,2.2vw,24px);background:var(--b1);border-top:1px solid var(--c1);border-radius:0 0 20px 20px}.yz1 .yz1-alt button{width:100%;min-height:62px;border-radius:14px;background:#d3222a;color:#fff;font-size:22px;font-weight:900}.yz1 .yz1-alt button:disabled{background:var(--c1);color:var(--s1);cursor:default}'
        + '.yz.yz1{gap:12px}@media(min-width:641px) and (max-height:900px){.yz.yz1>.yz1-bas{padding-block:8px}.yz1-bas h2{font-size:28px}.yz1 .yz1-tur button{display:grid;grid-template-columns:minmax(0,120px) minmax(0,1fr);column-gap:10px;align-items:center;padding:8px 10px}.yz1-tur svg{height:58px;margin:0;grid-row:1/3}.yz1-tur b{align-self:end;font-size:18px}.yz1-tur small{align-self:start;line-height:1.25}.yz1 h3{margin:0}.yz1-cumle{line-height:2.2}.yz1-not{margin:0}.yz1 .yz1-alt button{min-height:56px}}@media(max-width:640px){.yz1-tur{gap:8px}.yz1 .yz1-tur button{padding:8px}.yz1-tur svg{height:56px}.yz1-tur b{font-size:16px}.yz1-tur small{display:none}.yz1-yuzler{grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:8px}.yz1-yuz b{font-size:15px}.yz1-yuz small{display:block}}';
    document.head.appendChild(st);
}
// ---- 2–4) Sıralama Turu kurulumu
const _yzrEskiKurulumHTML = yzKurulumHTML;
yzKurulumHTML = function () {
    let t = yzKurulumTaslak();
    if (t.tur === 'eleme' || _yzr.ayrintili) {
        yzrCss(); let geri = t.tur === 'eleme' ? '' : '<div class="yzr-geri"><button class="yz-btn" onclick="yzrResimliyeDon()">🖼️ Resimli kuruluma dön</button></div>';
        return _yzrEskiKurulumHTML().replace('<div class="yz">', '<div class="yz' + (_yz.turSecildi ? ' yz-tur-gizli' : '') + '">' + geri);
    }
    yzrCss();
    let a = _yzr.adim, govde = '';
    if (a === 1) govde = yzrKimlerHTML(t);
    else if (a === 2) govde = yzrNasilHTML(t);
    else govde = yzrTvHTML(t);
    // v656: her adımdan başlatılabilir; ayar değiştirmek isteyen ilerler
    let ileri = a < 3 ? '<button class="yz-btn yzr-ileri" onclick="yzrAdim(' + (a + 1) + ')"' + (a === 1 && !t.katilimci.length ? ' disabled' : '') + '>' + (a === 1 ? '⚙️ Ayarları değiştir' : 'TV görünümü →') + '</button><button class="yz-btn ana buyuk yzr-basla" onclick="yzrBaslat(true)"' + (t.katilimci.length ? '' : ' disabled') + '>▶ Başlat · ' + t.katilimci.length + ' sporcu</button>'
        : '<button class="yz-btn ana buyuk yzr-ileri" onclick="yzrBaslat(true)"' + (t.katilimci.length ? '' : ' disabled') + '>▶ Başlat ve TV\'yi aç</button>';
    if (t.minik) yzMinikCss();
    if (a < 3) govde += yzrOzet(t);
    return '<div class="yz yzr">' + yzrAdimBar(a) + govde
        + '<div class="yzr-alt-bar"><button class="yz-btn" onclick="' + (a > 1 ? 'yzrAdim(' + (a - 1) + ')' : 'yzTurlereDon()') + '">← Geri</button>' + ileri + '</div>'
        + '<div class="yzr-dip">' + (a === 3 && t.katilimci.length ? '<button class="yz-link" onclick="yzrBaslat(false)">TV\'siz başlat</button> · ' : '') + '<button class="yz-link" onclick="yzrAyrintili(true)">⚙️ Ayrıntılı ayarlar (kategori yaşları, lig, eleme, tek sayfa)</button></div>'
        + '</div>';
};
function yzrResimliyeDon() { let t = yzKurulumTaslak(); if (t.tur === 'eleme') { t.tur = 'siralama'; yzTurlereDon(); return; } yzrAyrintili(false); }
function yzrOzet(t) {
    let f = yzFormatBul(t.format), n = t.katilimci.length, sure = t.sure || yzVarsayilanSure(t.format);
    return '<div class="yzr-ozet"><span>🏹 Sıralama Turu</span><span>👥 ' + n + ' sporcu · ' + Math.ceil(n / (t.hedefBasi || 1)) + ' hedef</span><span>🎯 ' + f.seri + ' seri × ' + f.ok + ' ok</span><span>📏 ' + esc(t.mesafe) + '</span><span>⏱ ' + sure + ' sn</span><span>📺 ' + YZ_TV_GORUNUMLER[yzTvGorunum()] + '</span></div>';
}
function yzKurMinikDegis(kEnc) { let t = yzKurulumTaslak(), k = decodeURIComponent(kEnc), j = t.katilimci.indexOf(k); if (j === -1) t.katilimci.push(k); else t.katilimci.splice(j, 1); yzCiz(); }
function yzKurMinikHepsi(hepsi) { let t = yzKurulumTaslak(); t.katilimci = hepsi ? (t.havuz || []).slice() : []; yzCiz(); }
function yzrMinikKimlerHTML(t) {
    let havuz = (t.havuz || []).slice(), n = t.katilimci.length, hb = t.hedefBasi || 3, ha = yzHedefAta(t.katilimci, hb);
    t.katilimci.forEach(function (k) { if (havuz.indexOf(k) === -1) havuz.push(k); }); // aramayla eklenenler de görünsün
    let grupAd = { minikler: 'Minikler', kucukler: 'Küçükler' };
    let yuzler = ['minikler', 'kucukler', ''].map(function (g) {
        let l = havuz.filter(function (k) { return g ? yzKulupGrup(k) === g : ['minikler', 'kucukler'].indexOf(yzKulupGrup(k)) === -1; }); if (!l.length) return '';
        return '<div class="yzr-blok"><h4>' + (g ? grupAd[g] : 'Dersteki sporcular') + ' <span class="yz-alt">' + l.filter(function (k) { return t.katilimci.indexOf(k) !== -1; }).length + '/' + l.length + ' geldi</span></h4><div class="yzr-yuzler">' + l.map(function (k) {
            let var_ = t.katilimci.indexOf(k) !== -1;
            return '<button type="button" class="yzr-yuz' + (var_ ? '' : ' yok') + '" onclick="yzKurMinikDegis(\'' + yzEnc(k) + '\')" aria-pressed="' + var_ + '"><span class="yzr-rozet2">' + (var_ ? '✓' : 'yok') + '</span>' + yzrAvatar(k) + '<b>' + esc(yzKisaAd(yzKAd(k))) + '</b><small>' + (var_ ? 'hedef ' + ha[k] : 'gelmedi · dokun: geldi') + '</small></button>';
        }).join('') + '</div></div>';
    }).join('');
    return '<div class="yzr-bas"><h2 class="yzr-soru">Kimler geldi?</h2><p class="yzr-alt">Bugün derste olanlar seçili. Yarışmayacak olanın fotoğrafına dokun. Eksik varsa “Başka sporcu ekle”.</p></div>'
        + (yuzler || '<div class="yz-alt">Derste kimse görünmüyor. Aşağıdan sporcu ekle.</div>')
        + '<div class="yz-cipler"><button class="yz-btn" onclick="yzKurMinikHepsi(true)">✓ Hepsi geldi</button><button class="yz-btn" onclick="yzKurMinikHepsi(false)">Hiçbiri</button>' + '<button class="yz-btn" onclick="yzSporcuSecici(\'kurulum\')">👥 Başka sporcu ekle</button></div>'
        + '<div class="yzr-blok"><h4>Bir hedefte kaç kişi?</h4><div class="yzr-izgara kucuk">' + [1, 2, 3, 4].map(function (k) { return yzrKart(YZR_RES.hedefBasi(k), k + ' kişi', n ? Math.ceil(n / k) + ' hedef kullanılır' : '', hb === k, 'yzKurAyar(\'hedefBasi\',' + k + ')'); }).join('') + '</div></div>'
        + '<div class="yzr-sayi">' + n + ' sporcu · ' + Math.ceil(n / hb) + ' hedef</div>';
}
function yzrKimlerHTML(t) {
    if (t.minik) return yzrMinikKimlerHTML(t);
    let roster = yzSinif(), karma = typeof kmKarmaMi === 'function' && kmKarmaMi(), taraf = karma ? yzRoster().map(function (r) { return r.g + '|' + r.ad; }) : [], n = t.katilimci.length, hb = t.hedefBasi || 3;
    let yuzler = roster.map(function (r, i) {
        let k = r.g + '|' + r.ad, var_ = t.katilimci.indexOf(k) !== -1, h = var_ ? yzHedefAta(t.katilimci, hb)[k] : '';
        return '<button type="button" class="yzr-yuz' + (var_ ? '' : ' yok') + '" onclick="yzKurKisi(\'' + yzEnc(k) + '\')" aria-pressed="' + var_ + '"><span class="yzr-rozet2">' + (var_ ? '✓' : karma && taraf.indexOf(k) === -1 ? 'oyun' : 'yok') + '</span>' + yzrAvatar(k) + '<b>' + esc(yzKisaAd(r.ad)) + '</b><small>' + (var_ ? 'hedef ' + h : (karma && taraf.indexOf(k) === -1 ? 'oyunda · dokun: ekle' : 'dokun: ekle')) + '</small></button>';
    }).join('') + t.katilimci.filter(function (k) { return !roster.some(function (r) { return r.g + '|' + r.ad === k; }); }).map(function (k) {
        return '<button type="button" class="yzr-yuz" onclick="yzKurDisCikar(\'' + yzEnc(k) + '\')"><span class="yzr-rozet2">✓</span>' + yzrAvatar(k) + '<b>' + esc(yzKisaAd(yzKAd(k))) + '</b><small>misafir · dokun: çıkar</small></button>';
    }).join('');
    let sinif = roster.map(function (r) { return r.g + '|' + r.ad; }), ayni = function (l) { return l.length === n && l.every(function (k) { return t.katilimci.indexOf(k) !== -1; }); };
    let cip = function (ad, tur, aktif) { return '<button type="button" class="yz-cip' + (aktif ? ' aktif' : '') + '" data-kume="' + tur + '" onclick="yzKurKume(\'' + tur + '\')">' + ad + '</button>'; };
    let kume = !roster.length ? '' : '<div class="yzr-kume">' + cip('Dersteki herkes (' + sinif.length + ')', 'hepsi', ayni(sinif)) + (karma ? cip('Yarışma tarafı (' + taraf.length + ')', 'taraf', ayni(taraf)) : '')
        + [['minikler', 'Minikler'], ['kucukler', 'Küçükler'], ['yildizlar', 'Yıldızlar'], ['buyukler', 'Büyükler']].map(function (g) { let l = sinif.filter(function (k) { return k.indexOf(g[0] + '|') === 0; }), x = l.filter(function (k) { return t.katilimci.indexOf(k) !== -1; }).length; return l.length && l.length < sinif.length ? cip(g[1] + ' ' + x + '/' + l.length, g[0], x === l.length) : ''; }).join('') + cip('Hiçbiri', 'hic', false) + '</div>';
    return '<div class="yzr-bas"><h2 class="yzr-soru">Kimler burada?</h2><p class="yzr-alt">Derste ' + sinif.length + ' kişi var, <b>' + n + ' kişi seçili</b>' + (karma && ayni(taraf) ? ' (yarışma tarafındakiler)' : '') + '. Fotoğrafa dokun: ekle ya da çıkar.</p></div>'
        + kume
        + (yuzler ? '<div class="yzr-yuzler">' + yuzler + '</div>' : '<div class="yz-alt">Ders listesi boş — aşağıdan sporcu ara.</div>')
        + '<div class="yz-cipler"><button class="yz-btn" onclick="yzSporcuSecici(\'kurulum\')">👥 Sporcu ara, ekle</button></div>'
        + '<div class="yzr-blok"><h4>Bir hedefte kaç kişi?</h4><div class="yzr-izgara kucuk">' + [1, 2, 3, 4].map(function (k) { return yzrKart(YZR_RES.hedefBasi(k), k + ' kişi', n ? Math.ceil(n / k) + ' hedef kullanılır' : '', hb === k, 'yzKurAyar(\'hedefBasi\',' + k + ')'); }).join('') + '</div></div>'
        + '<div class="yzr-sayi">' + n + ' sporcu · ' + Math.ceil(n / hb) + ' hedef</div>';
}
function yzrNasilHTML(t) {
    let f = yzFormatBul(t.format), sure = t.sure || yzVarsayilanSure(t.format), dig = ['50m', '60m', '70m'];
    return '<div class="yzr-bas"><h2 class="yzr-soru">Nasıl atılacak?</h2><p class="yzr-alt">Her satırdan bir resim seç. Önerilenler seçili geldi.</p></div>'
        + '<div class="yzr-blok"><h4>Kaç seri?</h4><div class="yzr-izgara kucuk">' + YZ_SERI_SECENEK.map(function (n) { return yzrKart(YZR_RES.seri(n), n + ' seri', n * f.ok + ' ok · ~' + Math.round(n * (sure + 40) / 60) + ' dk', f.seri === n, 'yzKurSeriOk(\'seri\',' + n + ')'); }).join('') + '</div></div>'
        + '<div class="yzr-blok"><h4>Her seride kaç ok?</h4><div class="yzr-izgara kucuk">' + YZ_OK_SECENEK.map(function (n) { return yzrKart(YZR_RES.ok(n), n + ' ok', n === 3 ? 'Salon / küçükler' : 'Açık hava, gerçek yarışma', f.ok === n, 'yzKurSeriOk(\'ok\',' + n + ')'); }).join('') + '</div></div>'
        + '<div class="yzr-blok"><h4>Mesafe</h4><div class="yzr-izgara kucuk">' + ['18m', '20m', '30m'].map(function (m) { return yzrKart(YZR_RES.mesafe(parseInt(m, 10)), parseInt(m, 10) + ' metre', '', t.mesafe === m, 'yzKurAyar(\'mesafe\',\'' + m + '\')'); }).join('') + '</div>'
        + '<div class="yz-cipler"><span class="yz-alt">Uzun mesafe:</span>' + dig.map(function (m) { return '<button class="yz-cip' + (t.mesafe === m ? ' aktif' : '') + '" onclick="yzKurAyar(\'mesafe\',\'' + m + '\')">' + m + '</button>'; }).join('') + '</div></div>'
        + '<div class="yzr-blok"><h4>Hedef kâğıdı</h4><div class="yzr-izgara kucuk">' + Object.keys(YZ_YUZ).map(function (y) { return yzrKart(YZR_RES.yuz(y), esc(YZ_YUZ[y].ad), '', (t.yuz || '6') === y, 'yzKurAyar(\'yuz\',\'' + y + '\')'); }).join('') + '</div></div>'
        + '<div class="yzr-blok"><h4>Seri süresi <span class="yz-alt">+ 10 sn hatta geçiş</span></h4><div class="yzr-izgara kucuk">' + [90, 120, 180, 240].map(function (sn) { return yzrKart(YZR_RES.sure(sn), sn + ' saniye', sn === yzVarsayilanSure(t.format) ? 'Önerilen' : '', sure === sn, 'yzSureSec(\'kurulum\',' + sn + ')'); }).join('') + '</div>'
        + '<details class="yzr-elle"' + ([90, 120, 180, 240].indexOf(sure) === -1 ? ' open' : '') + '><summary>Başka süre (elle)</summary>' + yzSureSeciciHTML(sure, 'kurulum') + '</details></div>';
}
function yzrTvSec(g) { yzTvGorunumSec(g, true); yzCiz(); }
function yzrRenkSec(r) { try { localStorage.setItem('dag_yz_tv_renk', r); } catch (e) {} yzCiz(); }
function yzrTvRenk() { try { let r = localStorage.getItem('dag_yz_tv_renk'); return ['komur', 'gece', 'kestane'].indexOf(r) !== -1 ? r : 'komur'; } catch (e) { return 'komur'; } }
function yzrTvHTML(t) {
    let g = yzTvGorunum(), renk = yzrTvRenk();
    let RENK = [['komur', 'Kömür', 'Koyu gri, şeftali vurgu'], ['gece', 'Gece', 'Lacivert, skorbord sarısı'], ['kestane', 'Kestane', 'Kulüp turuncusu, koyu kahve']];
    return '<div class="yzr-bas"><h2 class="yzr-soru">TV\'de nasıl görünsün?</h2><p class="yzr-alt">Resme dokun. Bu cihazda hatırlanır; TV açıkken alttaki düğmelerden de değişir.</p></div>'
        + '<div class="yzr-blok"><h4>TV görünümü</h4><div class="yzr-izgara">'
        + yzrKart('<img src="/yayin/kart.webp" alt="">', '📡 Yayın' + (typeof yeniRozet === 'function' ? yeniRozet('2027-02-05') : ''), 'Spor yayını gibi: tanıtım, canlı puan, sıralama, eleme ve şampiyon. Sporcu karakterleri görünür, masa ekranı da aynı görünüme geçer.', g === 'yayin', 'yzrTvSec(\'yayin\')')
        + yzrKart(YZR_RES.tv('perde'), '🎬 İki perde' + (typeof yeniRozet === 'function' ? yeniRozet('2026-12-10') : ''), 'Süre işlerken dev sayaç ve hattakiler; süre bitince puan duvarı, son girenin hedefi, seri sonunda en çok gelişen.', g === 'perde', 'yzrTvSec(\'perde\')')
        + yzrKart(YZR_RES.tv('hatlar', renk), '🎯 Hedef hatları', 'Her hedef bir sütun: fotoğraf, toplam, “✓ girdi / bekliyor”. Çocuk kendini hedefinin altında bulur.', g === 'hatlar', 'yzrTvSec(\'hatlar\')')
        + yzrKart(YZR_RES.tv('sahne'), '🎭 Sahne', 'Son skoru gireni büyük hedefiyle gösterir, yanda sıralama.', g === 'sahne', 'yzrTvSec(\'sahne\')')
        + yzrKart(YZR_RES.tv('kartlar'), '✨ Işıklı Kartlar' + (typeof yeniRozet === 'function' ? yeniRozet() : ''), 'İlk 4 kürsüde, herkes bir kart: okları, hedefteki yerleri, övgü balonları. Minik ve küçükler için.', g === 'kartlar', 'yzrTvSec(\'kartlar\')')
        + yzrKart(YZR_RES.tv('tablo'), '📋 Tablo', 'Eski görünüm: herkesin seri seri puanları.', g === 'tablo', 'yzrTvSec(\'tablo\')')
        + '</div></div>'
        + '<div class="yzr-blok"><h4>Sıralama</h4><div class="yzr-izgara kucuk">' + [['normal', '📊 Normal', 'Herkes gerçek sırasını görür.'], ['ilk4', '🏅 İlk 4 kalsın', 'İlk 4 sabit; diğerleri sürekli yer değiştirir, kimse en altta görünmez.'], ['karisik', '🔀 Herkes karışık', 'Herkes sürekli yer değiştirir, sıra numarası yok.']].map(function (x) { return yzrKart(YZR_RES.sira(x[0]), x[1], x[2], (t.siraModu || 'normal') === x[0], 'yzKurulumTaslak().siraModu=\'' + x[0] + '\'; yzCiz()'); }).join('') + '</div></div>'
        + (g === 'kartlar' ? '<div class="yzr-blok"><h4>Eğlence' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</h4><div class="yz-cipler">' + Object.keys(YZ_EGLENCE).map(function (e) { return '<button type="button" class="yz-cip' + ((t.eglence || 'biraz') === e ? ' aktif' : '') + '" onclick="yzKurulumTaslak().eglence=\'' + e + '\'; yzCiz()">' + YZ_EGLENCE[e] + '</button>'; }).join('') + '</div><div class="yz-alt">Sade: yalnız kartlar · Biraz: övgü balonu, oklar hedefe konar · Çok: her skorda çocuğun fotoğrafı büyük, oklar uçar, konfeti + ses</div></div>' : '')
        + (g === 'hatlar' ? '<div class="yzr-blok"><h4>Renk</h4><div class="yzr-izgara kucuk">' + RENK.map(function (r) { return yzrKart(YZR_RES.tv('hatlar', r[0]), r[1], r[2], renk === r[0], 'yzrRenkSec(\'' + r[0] + '\')'); }).join('') + '</div></div>' : '')
        + '<div class="yzr-blok"><h4>Kayıt</h4>'
        + '<label class="yz-onay"><input type="checkbox"' + (t.kayit ? ' checked' : '') + ' onchange="yzKurAyar(\'kayit\', this.checked)"> Okları sporcuların gerçek skoruna / karnesine işle</label>'
        + '<label class="yz-onay"><input type="checkbox"' + (t.lig ? ' checked' : '') + ' onchange="yzKurulumTaslak().lig=this.checked"> 🏆 Kulüp ligine sayılsın <span class="yz-alt">· lig gününde zaten otomatik sayılır</span></label></div>'
        + yzrOzet(t);
}
function yzrBaslat(tvAc) {
    _yzr.adim = 1;
    yzBaslat();
    let d = yzOku().durum;
    if (tvAc && d && d.asama === 'tur') yzTvAc();
}
function yzrCss() {
    if (document.getElementById('yzr-css')) return;
    let st = document.createElement('style'); st.id = 'yzr-css';
    st.textContent = [
        '.yz.yzr{display:flex;flex-direction:column;gap:14px}',
        '.yzr-adimlar{display:flex;gap:6px;flex-wrap:wrap}',
        '.yzr-adim{display:flex;align-items:center;gap:8px;padding:6px 14px 6px 6px;border-radius:999px;background:var(--bg-panel);border:1px solid var(--border-color);color:var(--text-muted);font:inherit;font-size:13px;font-weight:700;cursor:pointer}',
        '.yzr-adim:disabled{cursor:default;opacity:.6}.yzr-adim i{font-style:normal;width:26px;height:26px;border-radius:50%;display:grid;place-items:center;background:var(--bg-main);font-size:12.5px;font-weight:900}',
        '.yzr-adim.su{color:var(--text-main);border-color:var(--accent-orange)}.yzr-adim.su i{background:var(--accent-orange);color:var(--yzt-ana-yazi,#2a1405)}.yzr-adim.bitti i{background:#5ec98b;color:#0d2a1a}',
        '.yzr-bas{display:flex;flex-direction:column;gap:2px}.yzr-soru{margin:0;font-size:30px;font-weight:900;line-height:1.1;letter-spacing:-.01em}.yzr-alt{margin:0;color:var(--text-muted);font-size:13.5px}',
        '.yzr-izgara{display:grid;gap:12px;grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))}',
        '.yzr-izgara.kucuk{grid-template-columns:repeat(auto-fill,minmax(min(100%,150px),1fr));gap:10px}',
        '.yzr-k{position:relative;display:flex;flex-direction:column;text-align:left;padding:0;border-radius:18px;overflow:hidden;border:2px solid var(--border-color);background:var(--bg-panel);color:var(--text-main);font:inherit;cursor:pointer;transition:border-color .15s}',
        '.yzr-k:hover{border-color:color-mix(in srgb,var(--accent-orange) 55%,transparent)}',
        '.yzr-res{display:block;aspect-ratio:16/10;background:var(--bg-main);overflow:hidden}.yzr-res svg,.yzr-res img{display:block;width:100%;height:100%;object-fit:cover}',
        '.yzr-yazi{padding:10px 12px 12px;display:flex;flex-direction:column;gap:2px}.yzr-yazi b{font-size:15px;font-weight:800}.yzr-yazi small{color:var(--text-muted);font-size:12px;line-height:1.35}',
        '.yzr-izgara.kucuk .yzr-yazi b{font-size:14px}',
        '.yzr-k.aktif{border-color:var(--accent-orange);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent-orange) 28%,transparent)}',
        '.yzr-k.aktif::after{content:"✓";position:absolute;top:8px;right:8px;width:28px;height:28px;border-radius:50%;background:var(--accent-orange);color:var(--yzt-ana-yazi,#2a1405);display:grid;place-items:center;font-weight:900}',
        '.yzr-rozet{font-size:11px;font-weight:800;color:#5ec98b}',
        '.yzr-blok{display:flex;flex-direction:column;gap:8px}.yzr-blok h4{margin:0;font-size:12px;letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted)}.yzr-blok h4 .yz-alt{text-transform:none;letter-spacing:0}',
        '.yzr-yuzler{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}',
        '.yzr-yuz{position:relative;display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 4px 8px;border-radius:16px;border:2px solid transparent;background:var(--bg-panel);color:var(--text-main);font:inherit;cursor:pointer;min-width:0}',
        '.yzr-yuz b{font-size:12.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yzr-yuz small{font-size:10.5px;color:var(--text-muted)}',
        '.yzr-av{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:var(--bg-main);background-size:cover;background-position:center;color:var(--text-muted);font-weight:800;font-size:19px;box-shadow:0 0 0 3px color-mix(in srgb,#5ec98b 60%,transparent)}',
        '.yzr-yuz.yok{opacity:.4}.yzr-yuz.yok .yzr-av{filter:grayscale(1);box-shadow:none}',
        '.yzr-rozet2{position:absolute;z-index:1;top:6px;right:8px;font-size:10px;font-weight:800;padding:1px 6px;border-radius:999px;background:color-mix(in srgb,#5ec98b 20%,transparent);color:#5ec98b}.yzr-yuz.yok .yzr-rozet2{background:var(--bg-main);color:var(--text-muted)}',
        '.yzr-sayi{font-weight:800;color:var(--text-muted)}',
        '.yzr-ozet{display:flex;flex-wrap:wrap;gap:6px}.yzr-ozet span{padding:6px 11px;border-radius:999px;background:var(--bg-panel);border:1px solid var(--border-color);font-size:12.5px;font-weight:700}',
        '.yzr-alt-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;position:sticky;bottom:0;z-index:2;padding:10px 0 4px;background:linear-gradient(transparent,var(--yzt-zemin,var(--bg-main)) 30%)}',
        '.yzr-alt-bar .yzr-ileri{min-height:52px}.yzr-alt-bar .yzr-basla,.yzr-alt-bar .yzr-ileri.ana{flex:1 1 240px;font-size:17px}',
        '.yz-tur-gizli .yz-tur-sec{display:none}.yz-son-serit{opacity:.92}.yzr-kume{display:flex;flex-wrap:wrap;gap:8px}',
        '.yzr-dip{text-align:center}.yzr-geri{margin-bottom:6px}',
        '.yzr-elle summary{cursor:pointer;font-weight:700;color:var(--text-muted);font-size:13px;margin-top:4px}',
        '@media (max-width:600px){.yzr-soru{font-size:25px}.yzr-adim span{display:none}.yzr-adim.su span{display:inline}.yzr-izgara{grid-template-columns:1fr 1fr;gap:8px}.yzr-izgara.kucuk{grid-template-columns:1fr 1fr}.yzr-yazi{padding:8px 9px 10px}.yzr-yazi small{font-size:11px}.yzr-yuzler{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.yzr-av{width:46px;height:46px;font-size:15px}.yzr-yuz small{display:none}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ================================================================================================
// 👥 TAKIM MAÇI CANLI EKRANI · "A · Takım sütunları" (v419, 2026-11-15). Kullanıcı tablet ekranının fotoğrafını gönderdi: "bu ekran o
// kadar kötü dizayn edilmiş, görselleri o kadar kötü ki" → taslak https://claude.ai/artifact/JULFg8TJfG2wqPA7un7C9m'den "A".
// Her takım kendi renginde bir sütun: kaçıncı, büyük puan (kurala göre set puanı / toplam), hedefe ilerleme çubuğu; içinde sporcular
// fotoğraflarıyla (veli izni yoksa baş harf), "👉 sırada / bu seri bekliyor / ✓ bu seriyi attı" ve toplamı. Sporcuya dokun → alttan
// skor girişi (app.js _kmYarismaPadHTML, aynı kayıt yolu kmYarismaSeriKaydet). Hem düz maç (2+ takım, hep birlikte) hem eleme ağacındaki
// maç bu ekranı kullanır; Hayali Rakip kendi sahnesinde kalır. Skor kartı (2 takım) ve set tablosu (3+ takım) altta durur.
// ================================================================================================
(function () {
    if (typeof _kmYarismaCanliMacHTML !== 'function') return;
    const asil = _kmYarismaCanliMacHTML;
    _kmYarismaCanliMacHTML = function (taraflar, ekBtnHTML) {
        if (typeof _kmRakipTipi !== 'undefined' && _kmRakipTipi === 'hayali') return asil.apply(this, arguments);
        try { return yzAmHTML(taraflar, ekBtnHTML); } catch (e) { console.warn('takım maçı ekranı', e); return asil.apply(this, arguments); }
    };
})();
function yzAmSeriSay(u) {
    let sp = turnuvaDB[u.g] && turnuvaDB[u.g][u.ad], baz = (typeof _kmYarismaAktifBaslangicMap === 'function' ? _kmYarismaAktifBaslangicMap() : {})[u.g + '|' + u.ad];
    return sp && baz ? Math.max(0, (sp.seriler || []).length - (baz.seriSayisi || 0)) : 0;
}
function yzAmAvatar(u, px) {
    let st = 'width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * 0.36) + 'px;';
    if (typeof fotoAvatarHTML === 'function') return fotoAvatarHTML('s:' + u.g + '|' + u.ad, u.ad, 'yzam-av', false, st);
    return '<span class="yzam-av" style="' + st + '">' + esc(String(u.ad).trim().split(/\s+/).slice(0, 2).map(function (s) { return s.charAt(0); }).join('').toLocaleUpperCase('tr-TR')) + '</span>';
}
function yzAmKapat() { if (_kmYarismaAktifSporcuKey) kmYarismaSporcuSec(_kmYarismaAktifSporcuKey); }
function yzAmHTML(taraflar, ekBtnHTML) {
    yzAmCss();
    let deg = taraflar.length >= 2 ? kmYarismaMacSonucDegerlendir(taraflar) : null, k = deg ? deg.kural : null;
    let setMod = !k || k.hedefTip === 'set', toplamMod = k && k.hedefTip === 'toplam', turMod = k && k.hedefTip === 'tur';
    let tumU = [].concat.apply([], taraflar.map(function (x) { return x.t.uyeler; })), kisa = kmYarismaKisaAdListesi(tumU), kisaMap = {};
    tumU.forEach(function (u, i) { kisaMap[u.g + '|' + u.ad] = kisa[i]; });
    // puan + ilerleme
    let puan = taraflar.map(function (x, i) { return toplamMod || turMod ? (deg.toplamlar[i] || 0) : (deg ? deg.setSonuc.setPuanlari[i] : 0); });
    let tavan = toplamMod ? k.hedefPuan : turMod ? null : k && k.cokTaraf ? k.maxSet * 2 : k ? k.hedefSetPuani : 6;
    let tamamTur = deg ? deg.setSonuc.tamamlananSet : 0;
    let oran = function (i) { return turMod ? Math.min(1, tamamTur / (k.hedefTur || 1)) : Math.min(1, (puan[i] || 0) / (tavan || 1)); };
    let etiket = setMod ? 'set puanı' : toplamMod ? '/ ' + k.hedefPuan : 'toplam';
    let topl = taraflar.map(function (x) { return x.puan != null ? x.puan : x.turlar.reduce(function (a, b) { return a + b; }, 0); });
    let sirali = taraflar.map(function (x, i) { return i; }).sort(function (a, b) { return puan[b] - puan[a] || topl[b] - topl[a]; }), siraVar = puan.some(function (p) { return p > 0; }) || topl.some(function (p) { return p > 0; });
    let kaz = deg && deg.durum === 'bitti' ? deg.kazananIdx : null, ek = deg && deg.durum === 'shootoff';
    // bu seri: herkesin en az attığı seri sayısı; sırada = takımlar arasında sırayla ilk eksik olan
    let say = {}; tumU.forEach(function (u) { say[u.g + '|' + u.ad] = yzAmSeriSay(u); });
    let enAz = tumU.length ? Math.min.apply(null, tumU.map(function (u) { return say[u.g + '|' + u.ad]; })) : 0, sirada = null;
    let enUzun = Math.max.apply(null, taraflar.map(function (x) { return x.t.uyeler.length; }));
    for (let j = 0; j < enUzun && !sirada; j++) for (let i = 0; i < taraflar.length && !sirada; i++) { let u = taraflar[i].t.uyeler[j]; if (u && say[u.g + '|' + u.ad] === enAz) sirada = u.g + '|' + u.ad; }
    if (kaz != null) sirada = null;
    // kural satırı
    let kural = k && k.cokTaraf ? '🤝 <b>' + taraflar.length + ' takım birlikte</b> · sette en yüksek takım <b>2</b>, eşitse <b>1</b> puan · ' + k.maxSet + ' set'
        : toplamMod ? '🏁 <b>' + k.hedefPuan + ' puana ilk ulaşan takım kazanır</b>'
        : turMod ? '🏋️ <b>' + k.hedefTur + ' tur antrenman maçı</b> · sonunda toplamı yüksek olan önde'
        : k ? '🎯 <b>Set sistemi</b> · seti alan 2, berabere 1 · <b>' + k.hedefSetPuani + '</b> set puanına ulaşan kazanır' : '';
    let durum = kaz != null ? ' · <b style="color:' + taraflar[kaz].t.renk + '">🏆 ' + esc(taraflar[kaz].t.ad) + ' kazandı</b>'
        : ek ? ' · <b class="yzam-ek">⚡ Eşitlik — ek atış' + (deg.ekAtisanlar && deg.ekAtisanlar.length ? ': ' + deg.ekAtisanlar.map(function (i) { return esc(taraflar[i].t.ad); }).join(' · ') : '') + ' (1 ok)</b>'
        : ' · şu an <b>' + (enAz + 1) + '. ' + (setMod ? 'set' : 'seri') + '</b>';
    let sutunlar = taraflar.map(function (x, i) {
        let yer = sirali.indexOf(i) + 1, ikon = typeof kmYarismaIkonSvg === 'function' ? kmYarismaIkonSvg(_kmTakimIkonAl(x.t, x.idx), 20) : '';
        let uyeler = x.t.uyeler.map(function (u) {
            let key = u.g + '|' + u.ad, n = say[key], sec = _kmYarismaAktifSporcuKey === key, bu = n > enAz;
            let alt = key === sirada ? '👉 sırada' : bu ? '✓ bu seriyi attı' : 'bu seri bekliyor';
            return '<button type="button" class="yzam-u' + (sec ? ' secili' : '') + (key === sirada ? ' sirada' : '') + (bu ? ' atti' : '') + '" onclick="kmYarismaSporcuSec(\'' + key.replace(/'/g, "\\'") + '\')">'
                + yzAmAvatar(u, 48) + '<span class="ad">' + esc(kisaMap[key] || u.ad) + '<small>' + alt + '</small></span><span class="p">' + x.bireyselFark(u) + '</span></button>';
        }).join('');
        return '<div class="yzam-t' + (yer === 1 && siraVar ? ' onde' : '') + (kaz === i ? ' kaz' : kaz != null ? ' kay' : '') + '" style="--tr:' + x.t.renk + '">'
            + '<div class="yzam-tb"><div class="yzam-ad"><span class="ik">' + ikon + '</span><span class="isim">' + esc(x.t.ad) + '</span><span class="yer">' + (kaz === i ? '🏆' : siraVar ? yer + '.' : '') + '</span></div>'
            + '<div class="yzam-puan"><b>' + puan[i] + '</b><small>' + etiket + '</small></div>'
            + '<div class="yzam-bar"><i style="width:' + (oran(i) * 100).toFixed(1) + '%"></i></div>'
            + (setMod || turMod ? '<div class="yzam-alt">' + (x.puan != null ? x.puan + ' puan toplam' : '') + '</div>' : '') + '</div>'
            + '<div class="yzam-uyeler">' + uyeler + '</div></div>';
    }).join('');
    // alttan skor girişi
    let cek = '';
    if (_kmYarismaAktifSporcuKey) {
        let x = taraflar.find(function (y) { return y.t.uyeler.some(function (u) { return u.g + '|' + u.ad === _kmYarismaAktifSporcuKey; }); });
        if (x) {
            let u = x.t.uyeler.find(function (v) { return v.g + '|' + v.ad === _kmYarismaAktifSporcuKey; });
            cek = '<div class="yzam-cek-arka" onclick="yzAmKapat()"></div><div class="yzam-cek" style="--tr:' + x.t.renk + '"><div class="yzam-cek-bas"><span class="yzam-cek-tk">' + esc(x.t.ad) + ' · ' + esc(u.ad) + ' · ' + (say[_kmYarismaAktifSporcuKey] + 1) + '. seri · toplam ' + x.bireyselFark(u) + '</span><button type="button" class="yzam-kapat" onclick="yzAmKapat()" aria-label="Kapat">✕</button></div>'
                + _kmYarismaPadHTML(kisaMap[_kmYarismaAktifSporcuKey] || u.ad, ek, x.t.renk) + '</div>';
        }
    }
    let son = '';
    if (_kmYarismaSonGiris) {
        let sg = _kmYarismaSonGiris;
        son = '<div class="yzam-son"><span>Son giriş: <b>' + esc(kisaMap[sg.grup + '|' + sg.ad] || sg.ad) + '</b> ' + sg.oklar.map(function (v) { return '<i class="km-oyun-padbtn ' + (KM_OYUN_PAD_RENK[v] || '') + '">' + esc(v) + '</i>'; }).join('') + ' <b>' + sg.seriPuan + 'p</b></span><button type="button" onclick="kmYarismaSonGirisiGeriAl()">↩️ Geri al</button></div>';
    }
    let tablo = '';
    if (taraflar.length === 2) { _kmYarismaSonSkorKartiTaraflar = taraflar; tablo = kmYarismaSkorKartiHTML(taraflar, deg); }
    else if (k && k.cokTaraf && typeof _kmYarismaCokluTabloHTML === 'function') tablo = _kmYarismaCokluTabloHTML(taraflar, deg);
    return '<div class="yzam">'
        + (kural ? '<div class="yzam-kural">' + kural + durum + '</div>' : '')
        + yzTkTopluBtn(yzTkVeri(), 'yzam-toplu')
        + '<div class="yzam-izgara" style="--n:' + taraflar.length + '">' + sutunlar + '</div>'
        + son
        + '<div class="yzam-ipucu"><span>Sporcuya dokun → skor gir. Turuncu kenar = sırada.</span><button type="button" class="yz-link" onclick="kmYarismaTakimDuzenleAc()">✏️ Takımları düzenle</button></div>'
        + tablo + (ekBtnHTML || '') + cek + '</div>';
}
function yzAmCss() {
    if (document.getElementById('yzam-css')) return;
    let st = document.createElement('style'); st.id = 'yzam-css';
    st.textContent = [
        '.yzam{display:flex;flex-direction:column;gap:12px}',
        '.yzam-toplu{align-self:center;justify-self:center;display:block;margin:0 auto;min-height:48px;padding:0 22px;border:0;border-radius:14px;background:#fbbf24;color:#14161c;font:inherit;font-size:16px;font-weight:900;cursor:pointer}',
        '.yzam-kural{text-align:center;font-size:13px;color:var(--text-muted);line-height:1.5}.yzam-kural b{color:var(--text-main)}.yzam-ek{color:#facc15!important}',
        '.yzam-izgara{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:12px}',
        '@media (max-width:820px){.yzam-izgara{grid-template-columns:1fr}}',
        '.yzam-t{display:flex;flex-direction:column;min-width:0;border-radius:20px;overflow:hidden;background:color-mix(in srgb,var(--tr) 9%,var(--bg-panel));border:2px solid color-mix(in srgb,var(--tr) 55%,transparent)}',
        '.yzam-t.onde{box-shadow:0 0 0 3px color-mix(in srgb,var(--tr) 32%,transparent)}.yzam-t.kaz{box-shadow:0 0 0 4px var(--tr)}.yzam-t.kay{opacity:.6}',
        '.yzam-tb{padding:12px 14px 10px;display:flex;flex-direction:column;gap:6px}',
        '.yzam-ad{display:flex;align-items:center;gap:8px;color:var(--tr);font-weight:900;font-size:17px;min-width:0}.yzam-ad .ik{display:flex}.yzam-ad .isim{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.yzam-ad .yer{margin-left:auto;font-size:12px;font-weight:900;padding:2px 10px;border-radius:999px;background:var(--tr);color:#141414}.yzam-ad .yer:empty{display:none}',
        '.yzam-puan{display:flex;align-items:baseline;gap:8px}.yzam-puan b{font-family:"Barlow Condensed",Impact,"Arial Narrow",sans-serif;font-size:64px;line-height:.9;font-weight:800;font-variant-numeric:tabular-nums;color:var(--text-main)}.yzam-puan small{color:var(--text-muted);font-weight:700}',
        '.yzam-bar{height:10px;border-radius:999px;background:rgba(255,255,255,.08);overflow:hidden}.yzam-bar i{display:block;height:100%;background:var(--tr);border-radius:inherit;transition:width .5s}',
        '.yzam-alt{font-size:12px;color:var(--text-muted);font-weight:600}',
        '.yzam-uyeler{display:flex;flex-direction:column;gap:6px;padding:4px 10px 12px}',
        '.yzam-u{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:14px;border:2px solid transparent;background:rgba(0,0,0,.25);color:var(--text-main);font:inherit;text-align:left;cursor:pointer;min-width:0}',
        '.yzam-u .yzam-av{flex:none;border-radius:50%;display:grid;place-items:center;background:var(--bg-main);background-size:cover;background-position:center;color:var(--text-muted);font-weight:800;box-shadow:0 0 0 2px color-mix(in srgb,var(--tr) 60%,transparent)}',
        '.yzam-u .ad{flex:1;min-width:0;font-weight:800;font-size:14.5px;line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yzam-u .ad small{display:block;font-weight:600;font-size:11.5px;color:var(--text-muted)}',
        '.yzam-u .p{font-family:"Barlow Condensed",Impact,sans-serif;font-size:28px;font-weight:800;font-variant-numeric:tabular-nums}',
        '.yzam-u.atti .ad small{color:#5ec98b}.yzam-u.sirada{border-color:var(--accent-orange);background:color-mix(in srgb,var(--accent-orange) 14%,rgba(0,0,0,.25))}.yzam-u.sirada .ad small{color:var(--accent-orange);font-weight:800}',
        '.yzam-u.secili{border-color:var(--tr);background:color-mix(in srgb,var(--tr) 22%,rgba(0,0,0,.25))}',
        '.yzam-son{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 12px;border-radius:12px;background:var(--bg-panel);border:1px solid var(--border-color);font-size:12.5px}',
        '.yzam-son i{display:inline-grid;place-items:center;width:22px;height:22px;min-height:0;padding:0;font-style:normal;font-size:10px;border-radius:6px;margin-left:3px}',
        '.yzam-son button{border:1px solid #f87171;color:#f87171;background:none;border-radius:8px;padding:5px 12px;font:inherit;font-weight:700;cursor:pointer}',
        '.yzam-ipucu{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;color:var(--text-muted)}.yzam-ipucu .yz-link{margin:0}',
        '.yzam-cek-arka{position:fixed;inset:0;z-index:60;background:rgba(0,0,0,.45)}',
        '.yzam-cek{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:61;width:min(720px,100%);max-height:88vh;overflow:auto;background:#141417;border-top:3px solid var(--tr);border-radius:22px 22px 0 0;padding:14px max(16px,env(safe-area-inset-right,0px)) calc(16px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));box-shadow:0 -20px 60px rgba(0,0,0,.6);animation:yzamGir .2s ease-out}',
        '@keyframes yzamGir{from{transform:translate(-50%,40px);opacity:0}}',
        '.yzam-cek-bas{display:flex;align-items:center;gap:12px;margin-bottom:10px;color:#f4f4f5}.yzam-cek-bas .yzam-av{flex:none;border-radius:50%;display:grid;place-items:center;background:#27272c;background-size:cover;background-position:center;color:#a1a1aa;font-weight:800;box-shadow:0 0 0 3px var(--tr)}',
        '.yzam-cek-tk{font-size:13px;font-weight:800;color:var(--tr);min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yzam-cek-bas b{font-size:18px}.yzam-cek-bas small{display:block;color:#a1a1aa;font-size:12.5px}',
        '.yzam-kapat{margin-left:auto;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.12);background:#27272c;color:#f4f4f5;font-size:18px;cursor:pointer}',
        '@media (prefers-reduced-motion:reduce){.yzam-cek{animation:none}.yzam-bar i{transition:none}}'
    ].join('\n');
    document.head.appendChild(st);
}
// ➕ v468 Yarışma Artı (dagsk-yarisma-arti.js, ya*): sesle puan, telefonda tek elle çubuk, rekor anı, otomatik kurulum, koç özeti, yolculuk.
(function () {
    if (typeof dagskEkYukle !== 'function') return;
    // v479: masa ekranı A · Sıradaki odaklı (dagsk-yarisma-masa.js, ym*) arti'nin yzTurHTML sarmalayıcısının üstüne biner → arti'den SONRA
    dagskEkYukle('dagsk-yarisma-arti.js?v=6').then(function () { return dagskEkYukle('dagsk-yarisma-masa.js?v=4').catch(function () {}); }).then(function () {
        try { if (_yz.mod === 'siralama' && document.getElementById('km-icerik') && (typeof _kmAktifSekme === 'undefined' || _kmAktifSekme === 'yarisma')) yzCiz(); } catch (e) {}
    }).catch(function () {});
})();
