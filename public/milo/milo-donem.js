/* ================================================================================================
   📅 YOKLAMA DÖNEMİ — Milo v498 (2026-12-01). Kullanıcı: "Miraç Ege'nin başlangıç dersi 7.04.2026, uygulama o günden beri
   yoklamayı elle girmemi istiyor; ben uygulamayı bir aydır kullanıyorum, geçmişe girmem imkânsız. Hangi tarihten itibaren
   diye sor. Bugün derse başlayan eski öğrenci geçen ay için de giriş istiyor ama ara vermişti — bugünden itibaren olmalı.
   Her şeyi ben yöneteyim. Diğer uygulamalara bak, onlardan daha iyisini yap."
   Diğer uygulamalar: Jackrabbit / iClassPro → her kaydın başlangıç + bırakma tarihi var, yoklama listesi yalnız o aralıkta;
   Glofox / Mariana Tek → üyelik "dondur" (başlangıç–bitiş). Hiçbirinde kulüp çapında "uygulamaya geçtiğimiz gün" yok ve
   bırakıp dönen öğrenci için kayıt silinip yeniden açılıyor (tarihçe kayboluyor). Burada:
     · İLK DERS TARİHİ (katilmaTarihi) yalnız tarihçe: çocuğun kulüpte ilk dersi — değişmez, profilde görünür.
     · KULÜP TAKİP BAŞLANGICI: "yoklamayı uygulamada şu günden beri tutuyoruz" — öncesi kimse için beklenmez.
     · ÖĞRENCİNİN YOKLAMA BAŞLANGICI: istenirse öğrenciye özel (ör. dönen eski öğrenci → bugünden).
     · ARA DÖNEMLERİ: ⏸ ara verdi (tarih) → ▶ döndü (tarih); aradaki dersler beklenmez, kayıt ve tarihçe kalır.
   Kayıtlı (girilmiş) günler her zaman görünür; bu kurallar yalnız "boş, girilmeli" sayılan günleri belirler.
   Saklama (yeni tablo yok): meta 'yoklama_donem' = { _ayar: { takipBas, t }, '<ad>': { bas, aralar: [{ bas, bit, not }], t } }
   Anahtar öğrencinin adı (grup değişse de kalır — yoklama_durum da ada göre). Yazarken sunucudaki son hâl okunur, t'ye göre birleşir.
   Kullananlar: milo-defter.js (takvim, çizelge, aylar), milo-araclar.js (günün yoklama listesi), milo-genel-bakis.js (2+ hafta gelmeyen),
   milo-uye-form.js (yeni öğrenci: yoklama hangi tarihten; pasiften aktife: hangi tarihten), milo/app.js profil (pasif → aktif).
   ================================================================================================ */
const MDN = { yuklendi: false, v: {} };
const MDN_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
function mdnIso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function mdnBugun() { return mdnIso(new Date()); }
function mdnAyBasi(o) { let d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(1); d.setMonth(d.getMonth() + (o || 0)); return mdnIso(d); }
function mdnTR(iso) { let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); return m ? +m[3] + ' ' + MDN_AY[+m[2] - 1] + ' ' + m[1] : ''; }
function mdnEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function mdnYeni() { return mdnBugun() <= '2026-12-20' ? '<i class="mdn-yeni">YENİ</i>' : ''; }

async function mdnOku() { let r = await miloApi('/meta/yoklama_donem'); return r && r.value ? JSON.parse(r.value) : {}; }
async function mdnYukle(zorla) {
    if (MDN.yuklendi && !zorla) return MDN.v;
    try { MDN.v = await mdnOku(); MDN.yuklendi = true; } catch (e) { /* bağlantı yoksa eldekiyle devam */ }
    return MDN.v;
}
// Tek anahtarı yaz: sunucudaki son hâli oku (okunamazsa YAZMA — başkasının kaydını silmeyelim), t'ye göre birleştir.
async function mdnYaz(anahtar, deger) {
    deger = Object.assign({}, deger, { t: Date.now() });
    let uzak = await mdnOku();
    uzak[anahtar] = deger;
    await miloApi('/meta/yoklama_donem', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(uzak) }) });
    MDN.v = uzak; MDN.yuklendi = true;
    return deger;
}

// ---------------- kurallar
function mdnAyar() { return MDN.v._ayar || {}; }
function mdnUye(u) { let e = u && MDN.v[u.ad]; return e && !e.sil ? e : null; }
// Öğrencinin yoklamasının beklendiği ilk gün ('' = sınır yok)
function mdnBas(u) {
    let e = mdnUye(u); if (e && e.bas) return e.bas;
    let k = (u && u.katilmaTarihi) || '', t = mdnAyar().takipBas || '';
    return k > t ? k : t;
}
function mdnBasKaynak(u) { let e = mdnUye(u); if (e && e.bas) return 'ozel'; let k = (u && u.katilmaTarihi) || '', t = mdnAyar().takipBas || ''; return !k && !t ? 'yok' : k > t ? 'ilk' : 'kulup'; }
function mdnAra(u, iso) { let e = mdnUye(u); return e ? (e.aralar || []).find(function (a) { return a.bas <= iso && (!a.bit || iso < a.bit); }) || null : null; }
function mdnArada(u) { return mdnAra(u, mdnBugun()); }
function mdnBeklenir(u, iso) { let b = mdnBas(u); if (b && iso < b) return false; return !mdnAra(u, iso); }
function mdnNeden(u, iso) {
    let b = mdnBas(u);
    if (b && iso < b) return 'Yoklama ' + mdnTR(b) + ' tarihinden itibaren tutuluyor';
    let a = mdnAra(u, iso); if (a) return '⏸ Ara verdi (' + mdnTR(a.bas) + (a.bit ? ' – ' + mdnTR(a.bit) : '’den beri') + ')' + (a.not ? ' · ' + a.not : '');
    return '';
}
// Ayın en az bir gününde beklenir mi (çizelgede satır gösterilsin mi)
function mdnAydaBeklenir(u, ayIso) {
    let d = new Date(ayIso.slice(0, 7) + '-01T12:00:00'), ay = d.getMonth();
    for (; d.getMonth() === ay; d.setDate(d.getDate() + 1)) if (mdnBeklenir(u, mdnIso(d))) return true;
    return false;
}

// ---------------- DERS KAYDI TARİHLERİ (v500): sunucu katilimcilar = bugün derste olanlar, katilimciTum = { grup, ad, bas, bit } hepsi
function miloKatAktif(k, iso) { iso = iso || mdnBugun(); return (!k.bas || k.bas <= iso) && (!k.bit || iso < k.bit); }
function miloSlotKat(s, iso) { return (s.katilimciTum || s.katilimcilar || []).filter(function (k) { return miloKatAktif(k, iso); }); }

// ---------------- pencere (tarih soruları için; genel onay penceresi milo-araclar.js onayIste)
function mdnPencere(html, evetYazi, cb, hayirYazi) {
    mdnCss();
    let eski = document.getElementById('mdn-pencere'); if (eski) eski.remove();
    let p = document.createElement('div'); p.id = 'mdn-pencere'; p.className = 'mdn-ort';
    p.innerHTML = '<div class="mdn-kutu" role="dialog" aria-modal="true">' + html + '<div class="mdn-btnlar">'
        + '<button class="mdn-btn" id="mdn-hayir">' + (hayirYazi || 'Vazgeç') + '</button>' + (cb ? '<button class="mdn-btn ana" id="mdn-evet">' + (evetYazi || 'Tamam') + '</button>' : '') + '</div></div>';
    document.body.appendChild(p);
    let kapat = function () { p.remove(); };
    p.addEventListener('click', function (e) { if (e.target === p) kapat(); });
    document.getElementById('mdn-hayir').onclick = kapat;
    if (cb) document.getElementById('mdn-evet').onclick = async function () { let r; try { r = await cb(); } catch (e) { r = false; } if (r !== false) kapat(); };
    return p;
}

// Tarih sorusu: hazır çipler + takvim. cb(iso) → false dönerse pencere açık kalır.
function mdnTarihSor(o, cb) {
    let cipler = (o.cipler || []).filter(function (c) { return c && c[1]; });
    let html = '<div class="mdn-bas">' + o.baslik + '</div>' + (o.aciklama ? '<div class="mdn-metin">' + o.aciklama + '</div>' : '')
        + '<div class="mdn-cipler">' + cipler.map(function (c) { return '<button type="button" class="mdn-cip' + (c[1] === o.varsayilan ? ' secili' : '') + '" data-iso="' + c[1] + '">' + mdnEsc(c[0]) + '<small>' + mdnTR(c[1]) + '</small></button>'; }).join('') + '</div>'
        + '<label class="mdn-tarih">ya da tarih seç <input type="date" id="mdn-tarih" max="' + (o.max || mdnBugun()) + '"' + (o.min ? ' min="' + o.min + '"' : '') + ' value="' + (o.varsayilan || '') + '"></label>'
        + (o.not ? '<input class="mdn-not" id="mdn-not" placeholder="' + mdnEsc(o.not) + '">' : '');
    let p = mdnPencere(html, o.btn || 'Kaydet', async function () {
        let iso = (document.getElementById('mdn-tarih') || {}).value, not = ((document.getElementById('mdn-not') || {}).value || '').trim();
        if (!iso) { showToast('Bir tarih seç.', 'warning'); return false; }
        if (o.min && iso < o.min) { showToast(mdnTR(o.min) + ' tarihinden önce olamaz.', 'warning'); return false; }
        if (iso > (o.max || mdnBugun())) { showToast('Gelecek bir tarih seçilemez.', 'warning'); return false; }
        return cb(iso, not);
    }, o.hayir);
    p.querySelectorAll('.mdn-cip').forEach(function (b) { b.onclick = function () { p.querySelectorAll('.mdn-cip').forEach(function (x) { x.classList.toggle('secili', x === b); }); document.getElementById('mdn-tarih').value = b.dataset.iso; }; });
    let t = document.getElementById('mdn-tarih'); if (t) t.oninput = function () { p.querySelectorAll('.mdn-cip').forEach(function (x) { x.classList.toggle('secili', x.dataset.iso === t.value); }); };
}
function mdnHazirCipler(u) {
    let l = [['Bugün', mdnBugun()], ['Bu ayın başı', mdnAyBasi(0)], ['Geçen ayın başı', mdnAyBasi(-1)]];
    if (u && u.katilmaTarihi && !l.some(function (c) { return c[1] === u.katilmaTarihi; })) l.push(['İlk dersi', u.katilmaTarihi]);
    return l;
}
// Kaydettikten sonra açık ekranı yenile
function mdnYenile() {
    try { if (typeof MD !== 'undefined' && MD.yuklendi && document.getElementById('md-cz')) return mdCzYenile(); } catch (e) {}
    try { if (typeof MD !== 'undefined' && MD.yuklendi && document.getElementById('md-detay')) return mdCiz(true); } catch (e) {}
    try { if (typeof MA !== 'undefined' && MA.yuklendi && typeof maCiz === 'function' && document.querySelector('#milo-icerik .ma, #milo-icerik [class^="ma-"]')) maCiz(); } catch (e) {}
}
function mdnUyeBul(kEnc) {
    let k = decodeURIComponent(kEnc), p = k.indexOf('|'), g = k.slice(0, p), ad = k.slice(p + 1);
    let l = [].concat(typeof MD !== 'undefined' ? MD.uyeler || [] : [], typeof miloUyeler !== 'undefined' ? miloUyeler || [] : []);
    return l.find(function (u) { return u.grup === g && u.ad === ad; }) || null;
}
function mdnK(u) { return encodeURIComponent(u.grup + '|' + u.ad).replace(/'/g, '%27'); }

// ---------------- KULÜP: "yoklamayı uygulamada hangi tarihten beri tutuyorsunuz?"
function mdnKulupHTML() {
    mdnCss();
    let t = mdnAyar().takipBas;
    if (!t) return '<div class="mdn-kart">' + mdnYeni() + '<b>📅 Yoklamayı hangi tarihten beri bu uygulamada tutuyorsunuz?</b>'
        + '<span>O tarihten önceki dersler boş kalsa da "girilmedi" sayılmaz — kimseden geçmişe giriş istenmez. Kâğıttan girdiğin eski kayıtlar yerinde kalır.</span>'
        + '<button class="md-btn ana" onclick="mdnKulupSor()">Tarihi seç</button></div>';
    return '<div class="mdn-satir">📅 Yoklama takibi <b>' + mdnTR(t) + '</b>’den beri <button class="mdn-link" onclick="mdnKulupSor()">değiştir</button></div>';
}
function mdnIlkElleYoklama() {
    let l = []; try { Object.keys(MD.att || {}).forEach(function (iso) { l.push(iso); }); } catch (e) {}
    try { (miloAttendanceTum || []).forEach(function (a) { l.push(String(a.tarih).slice(0, 10)); }); } catch (e) {}
    l.sort(); return l[0] || '';
}
function mdnKulupSor() {
    let t = mdnAyar().takipBas, oneri = t || mdnAyBasi(-1);
    mdnTarihSor({
        baslik: '📅 Yoklamayı uygulamada hangi tarihten beri tutuyorsunuz?',
        aciklama: 'Bu tarihten <b>önceki</b> dersler hiçbir öğrenci için "girilmeli" sayılmaz; takvimde ve çizelgede soluk görünür. Girilmiş eski kayıtlar silinmez, sayılmaya devam eder.<br>Öğrenciye özel tarih (ör. ara verip dönen) her öğrencinin defterinden ayrıca verilebilir.',
        varsayilan: oneri, cipler: [['Geçen ayın başı', mdnAyBasi(-1)], ['Bu ayın başı', mdnAyBasi(0)], ['Bugün', mdnBugun()]], btn: 'Kaydet'
    }, async function (iso) {
        try { await mdnYaz('_ayar', Object.assign({}, mdnAyar(), { takipBas: iso })); } catch (e) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
        showToast('✓ Yoklama takibi ' + mdnTR(iso) + '’den itibaren', 'success'); mdnYenile();
    });
}

// ---------------- ÖĞRENCİ: defterde "Yoklama dönemi" bölümü
// Defterin üstünde: ara veriyorsa uyarı (bölümün kendisi takvimin altında)
function mdnUyariHTML(u) { mdnCss(); let ara = mdnArada(u); return ara ? '<div class="md-uyari mdn-ara-uyari">⏸ <b>Ara veriyor</b> — ' + mdnTR(ara.bas) + '’den beri' + (ara.not ? ' (' + mdnEsc(ara.not) + ')' : '') + '. Günün yoklama listesinde görünmez. <button class="mdn-link" onclick="mdnDonduSor(\'' + mdnK(u) + '\')">▶ Döndü</button></div>' : ''; }
function mdnUyeHTML(u) {
    mdnCss();
    let e = mdnUye(u) || {}, b = mdnBas(u), kay = mdnBasKaynak(u), k = mdnK(u), ara = mdnArada(u), bugun = mdnBugun();
    let kaynak = { ozel: 'bu öğrenciye özel', kulup: 'kulübün takip başlangıcı', ilk: 'ilk ders tarihi', yok: '' }[kay];
    let aralar = (e.aralar || []).slice().sort(function (a, c) { return a.bas < c.bas ? 1 : -1; });
    return '<div class="md-bolum mdn-bolum"><div class="md-bolum-bas"><span>📅 Yoklama dönemi ' + mdnYeni() + '</span><small>yalnız bu tarihlerdeki boş dersler "girilmeli" sayılır</small></div>'
        + '<div class="mdn-bilgi"><div><small>Yoklama başlangıcı</small><b>' + (b ? mdnTR(b) : 'sınır yok') + '</b>' + (kaynak ? '<i>' + kaynak + '</i>' : '') + '</div>'
        + '<div><small>Kulüpte ilk dersi</small><b>' + (u.katilmaTarihi ? mdnTR(u.katilmaTarihi) : '—') + '</b><i>tarihçe, değişmez</i></div></div>'
        + (aralar.length ? '<div class="mdn-aralar">' + aralar.map(function (a) { return '<div class="mdn-ara"><span>⏸ ' + mdnTR(a.bas) + ' → ' + (a.bit ? '▶ ' + mdnTR(a.bit) : '<b>hâlâ arada</b>') + (a.not ? ' · ' + mdnEsc(a.not) : '') + '</span><button class="mdn-link" onclick="mdnAraSil(\'' + k + '\',\'' + a.bas + '\')">sil</button></div>'; }).join('') + '</div>' : '')
        + '<div class="mdn-btnsat"><button class="md-btn" onclick="mdnBasSor(\'' + k + '\')">📅 Başlangıcı değiştir</button>'
        + (ara ? '<button class="md-btn ana" onclick="mdnDonduSor(\'' + k + '\')">▶ Döndü</button>' : '<button class="md-btn" onclick="mdnAraSor(\'' + k + '\')">⏸ Ara verdi</button>')
        + (e.bas ? '<button class="mdn-link" onclick="mdnBasSifirla(\'' + k + '\')">kulüp ayarına dön</button>' : '') + '</div></div>';
}
function mdnBasSor(kEnc) {
    let u = mdnUyeBul(kEnc); if (!u) return;
    mdnTarihSor({
        baslik: '📅 ' + mdnEsc(u.ad) + ' — yoklama hangi tarihten itibaren?',
        aciklama: 'Bu tarihten önceki boş dersler bu öğrenci için "girilmeli" sayılmaz. İlk ders tarihi (' + (u.katilmaTarihi ? mdnTR(u.katilmaTarihi) : 'yok') + ') tarihçe olarak kalır; girilmiş kayıtlar silinmez.',
        varsayilan: mdnBas(u) || mdnBugun(), cipler: mdnHazirCipler(u)
    }, async function (iso) {
        try { await mdnYaz(u.ad, Object.assign({}, mdnUye(u) || {}, { bas: iso })); } catch (e) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
        showToast('✓ ' + u.ad + ': yoklama ' + mdnTR(iso) + '’den itibaren', 'success'); mdnYenile();
    });
}
async function mdnBasSifirla(kEnc) {
    let u = mdnUyeBul(kEnc); if (!u) return; let e = Object.assign({}, mdnUye(u) || {}); delete e.bas;
    try { await mdnYaz(u.ad, e); } catch (x) { return showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); }
    showToast(u.ad + ': kulüp ayarına döndü (' + (mdnBas(u) ? mdnTR(mdnBas(u)) : 'sınır yok') + ')', 'success'); mdnYenile();
}
function mdnAraSor(kEnc) {
    let u = mdnUyeBul(kEnc); if (!u) return;
    mdnTarihSor({
        baslik: '⏸ ' + mdnEsc(u.ad) + ' ara verdi — hangi tarihten beri?', aciklama: 'Bu tarihten sonraki dersler "girilmeli" sayılmaz, günün yoklama listesinde görünmez. Dönünce <b>▶ Döndü</b>’ye bas.',
        varsayilan: mdnBugun(), cipler: [['Bugün', mdnBugun()], ['Bu ayın başı', mdnAyBasi(0)], ['Geçen ayın başı', mdnAyBasi(-1)]], not: 'Neden? (isteğe bağlı: tatil, hastalık…)', btn: '⏸ Ara verdi'
    }, async function (iso, not) {
        let e = Object.assign({}, mdnUye(u) || {}), l = (e.aralar || []).filter(function (a) { return a.bas !== iso; });
        if (l.some(function (a) { return !a.bit; })) { showToast('Zaten açık bir ara var — önce ▶ Döndü.', 'warning'); return false; }
        l.push({ bas: iso, bit: null, not: not || '' }); e.aralar = l;
        try { await mdnYaz(u.ad, e); } catch (x) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
        showToast('⏸ ' + u.ad + ': ' + mdnTR(iso) + '’den beri ara veriyor', 'success'); mdnYenile();
    });
}
function mdnDonduSor(kEnc) {
    let u = mdnUyeBul(kEnc), ara = u && mdnArada(u); if (!u || !ara) return;
    mdnTarihSor({
        baslik: '▶ ' + mdnEsc(u.ad) + ' döndü — hangi tarihten itibaren?', aciklama: 'Ara: ' + mdnTR(ara.bas) + '’den beri. Seçtiğin günden itibaren yoklama yeniden beklenir; aradaki dersler boş kalabilir.',
        varsayilan: mdnBugun(), min: ara.bas, cipler: [['Bugün', mdnBugun()], ['Bu ayın başı', mdnAyBasi(0) >= ara.bas ? mdnAyBasi(0) : '']], btn: '▶ Döndü'
    }, async function (iso) {
        let e = Object.assign({}, mdnUye(u) || {}); e.aralar = (e.aralar || []).map(function (a) { return a.bas === ara.bas ? Object.assign({}, a, { bit: iso }) : a; });
        try { await mdnYaz(u.ad, e); } catch (x) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
        showToast('▶ ' + u.ad + ': ' + mdnTR(iso) + '’den itibaren yeniden yoklamada', 'success'); mdnYenile();
    });
}
async function mdnAraSil(kEnc, bas) {
    let u = mdnUyeBul(kEnc); if (!u) return; let e = Object.assign({}, mdnUye(u) || {}); e.aralar = (e.aralar || []).filter(function (a) { return a.bas !== bas; });
    try { await mdnYaz(u.ad, e); } catch (x) { return showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); }
    showToast('Ara silindi', 'success'); mdnYenile();
}
// Pasiften aktife dönen öğrenci (profil / form): "hangi tarihten itibaren yoklamaya girsin?" — varsayılan bugün
function mdnDonusSor(u) {
    if (!u) return;
    mdnYukle().then(function () {
        mdnTarihSor({
            baslik: '▶ ' + mdnEsc(u.ad) + ' yeniden aktif — yoklama hangi tarihten itibaren?', aciklama: 'Önceki aylar için senden giriş istenmez. Girilmiş eski kayıtları ve ilk ders tarihi (' + (u.katilmaTarihi ? mdnTR(u.katilmaTarihi) : 'yok') + ') yerinde kalır.',
            varsayilan: mdnBugun(), cipler: mdnHazirCipler(u), btn: 'Kaydet', hayir: 'Kulüp ayarı kalsın'
        }, async function (iso) {
            let e = Object.assign({}, mdnUye(u) || {}, { bas: iso }); e.aralar = (e.aralar || []).map(function (a) { return a.bit ? a : Object.assign({}, a, { bit: iso }); });
            try { await mdnYaz(u.ad, e); } catch (x) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
            showToast('✓ ' + u.ad + ': yoklama ' + mdnTR(iso) + '’den itibaren', 'success'); mdnYenile();
        });
    });
}
// Yeni öğrenci formu: "yoklama hangi tarihten?" seçimi → gerekiyorsa öğrenciye özel başlangıç yaz
async function mdnYeniUyeYaz(ad, katilma, secim) {
    let iso = secim === 'bugun' ? mdnBugun() : secim === 'ay' ? mdnAyBasi(0) : '';
    if (!iso) return;
    await mdnYukle();
    let varsay = (katilma || '') > (mdnAyar().takipBas || '') ? katilma : mdnAyar().takipBas || '';
    if (iso === varsay) return;
    try { await mdnYaz(ad, Object.assign({}, MDN.v[ad] && !MDN.v[ad].sil ? MDN.v[ad] : {}, { bas: iso })); } catch (e) { showToast('Yoklama başlangıcı kaydedilemedi — Defter’den ayarlayabilirsin.', 'warning'); }
}

function mdnCss() {
    if (document.getElementById('mdn-css')) return;
    let s = document.createElement('style'); s.id = 'mdn-css';
    s.textContent = [
        '.mdn-ort{position:fixed;inset:0;z-index:40000;background:rgba(8,14,13,.55);display:flex;align-items:center;justify-content:center;padding:16px}',
        '.mdn-kutu{width:min(460px,100%);max-height:90vh;overflow:auto;background:#fff;color:#1B2422;border-radius:18px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.35);font-family:"Manrope",system-ui,sans-serif;display:grid;gap:12px;color-scheme:light}',
        '.mdn-bas{font-size:17px;font-weight:800;line-height:1.3}.mdn-metin{font-size:13.5px;color:#4A5754;line-height:1.5}',
        '.mdn-cipler{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:8px}',
        '.mdn-cip{min-height:56px;border-radius:12px;border:1.5px solid #D7DFDC;background:#fff;color:#1B2422;font:inherit;font-weight:800;font-size:14px;cursor:pointer;display:grid;gap:2px;align-content:center;padding:6px}',
        '.mdn-cip small{font-size:11.5px;font-weight:600;color:#6B7976}.mdn-cip.secili{border-color:#138A80;background:#E3F4F1;color:#0D6B63}',
        '.mdn-tarih{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700;color:#6B7976}.mdn-tarih input,.mdn-not{min-height:44px;border-radius:10px;border:1px solid #D7DFDC;padding:0 10px;font:inherit;font-size:15px;color:#1B2422;background:#fff}',
        '.mdn-tarih input{flex:1}.mdn-not{width:100%;box-sizing:border-box}',
        '.mdn-btnlar{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}.mdn-btn{min-height:46px;padding:0 18px;border-radius:12px;border:1px solid #D7DFDC;background:#fff;color:#1B2422;font:inherit;font-weight:800;font-size:14px;cursor:pointer}.mdn-btn.ana{background:#138A80;border-color:#138A80;color:#fff}',
        '.mdn-kart{display:grid;gap:6px;padding:12px 14px;border-radius:14px;background:var(--s-amber-a,#FFF4D9);border:1px solid var(--s-uyari,#F0D79A);color:var(--s-ink,#1B2422)}.mdn-kart b{font-size:14px}.mdn-kart span{font-size:12.5px;color:var(--s-dim,#5C4A1E);line-height:1.45}.mdn-kart .mdn-yeni{justify-self:start;margin:0}.mdn-kart .md-btn{justify-self:start}',
        '.mdn-satir{font-size:12.5px;color:var(--s-dim,#6B7976);font-weight:600}.mdn-link{border:0;background:none;color:var(--s-vurgu,#138A80);font:inherit;font-weight:800;cursor:pointer;text-decoration:underline;padding:4px}',
        '.mdn-bilgi{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px}.mdn-bilgi>div{display:grid;gap:2px;padding:10px 12px;border-radius:12px;background:var(--s-zemin,#F4F7F6);border:1px solid var(--s-line,#E4E9E7);color:var(--s-ink,#1B2422)}.mdn-bilgi small{font-size:11.5px;font-weight:700;color:var(--s-dim,#6B7976)}.mdn-bilgi b{font-size:16px;color:var(--s-ink,#1B2422)}.mdn-bilgi i{font-style:normal;font-size:11.5px;color:var(--s-dim,#6B7976)}',
        '.mdn-aralar{display:grid;border:1px solid var(--s-line,#E4E9E7);border-radius:12px;overflow:hidden}.mdn-ara{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:8px 12px;font-size:13px;font-weight:600;border-top:1px solid var(--s-line,#E4E9E7)}.mdn-ara:first-child{border-top:0}',
        '.mdn-btnsat{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.mdn-yeni{font-style:normal;font-size:10px;font-weight:800;background:#E8A33D;color:#fff;border-radius:6px;padding:2px 6px;margin-left:4px;vertical-align:middle}',
        '.mdn-ara-uyari{border-left-color:#6D4BB8;background:#EEE8FB}'
    ].join('');
    document.head.appendChild(s);
}
