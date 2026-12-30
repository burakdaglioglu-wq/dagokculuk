/* ================================================================================================
   📦 PAKET TAKİBİ — Milo (2026-12-10). Kullanıcı: "her sekiz derste bir yeni paket ödemesi yapması gerekiyor ama şu an hangisi
   birinci ders hangisi sekizinci ders bilmiyorum; sekizinci ders tamamlandığında veliye 'Ders paketiniz bitmiştir, bugün
   itibarıyla yenilenmiştir' bilgisi göndermem gerekiyor — üzerine daha güzel şeyler kat."
   Paket hesabı Öğrenci Defteri'nde (milo-defter.js mdHesap: her telafi olmayan kayıt 8 dersten birini doldurur). Bu dosya:
     1. 📦 Sayaç başlangıcı: meta 'paket_baslangic' { 'grup|ad': { bas, sira, no, t } } — "son dersi kaçıncı dersiydi?".
        Toplu ekran (herkes tek listede, − / + ile), öğrenci başına pencere; 💳 son ödeme tarihinden öneri.
     2. Yoklama ekranında (Analiz › Dersler) her çocuğun yanında "📦 3/8" — işaretliyse o günkü dersin sırası, değilse sıradaki.
     3. v672 (Milo antrenörü: "paket bittiğinde değil, yeni pakete başladığında mesaj"): 8. derste yalnız kısa bilgi. YENİ PAKETİN
        1. DERSİ yoklamaya girilince (miloApi sarmalanır) "🆕 Yeni paket başladı" penceresi: hazır WhatsApp mesajı, "paket ödendi".
        Gönderilen: meta 'paket_hatirlatma' 'grup|ad|yeniNo|basladi' (eski 'oncekiNo|bitti' de gönderilmiş sayılır). İlk pakette mesaj yok.
     4. ✏️ "Paket bitti" yazan her yerden elle değiştirilir (mpkSayacAc): bitmedi / bitmiş say / kaçıncı ders. Önceki paketler durur (an.eski).
   Eski kayıtlar girilirken (3 günden eski) pencere açılmaz; o öğrenciler 14 gün Defter › "Paketler" listesinde bekler.
   ================================================================================================ */
const MPK = { kuyruk: [], zam: null, arkaYuk: false, taslak: null, yedek: null, ara: '', gosterilen: {}, don: false }; // don: pencere kapanınca Paket takibine dön
const MPK_YENI_SON = '2027-01-31';
function mpkBugun() { return mdIso(new Date()); }
function mpkYeni() { return mpkBugun() <= MPK_YENI_SON ? '<i class="mpk-yeni">YENİ</i>' : ''; }
function mpkIlk(u) { return typeof miloIlkAdBuyuk === 'function' ? miloIlkAdBuyuk(u.ad) : u.ad.split(' ')[0]; }
function mpkMisafir(u) { try { return typeof maTur === 'function' && maTur(u) === 'misafir'; } catch (e) { return false; } }
// Pakete sayılan son kayıt (telafi / başka gün sayılmaz)
function mpkSayilanlar(u) { return mdKayitlar(u).filter(function (r) { return r.s !== 't' && r.s !== 'k'; }); }
// Bir günün paket yeri: { no, sira } (yoksa null)
function mpkYer(o, iso) {
    let y = null; o.paketler.forEach(function (p) { p.dersler.forEach(function (r, i) { if (r.iso === iso) y = { no: p.no, sira: i + 1, p: p }; }); }); return y;
}
// Sıradaki ders: { no, sira }
function mpkSiradaki(o) {
    let p = o.paketler[o.paketler.length - 1]; if (!p) return { no: 1, sira: 1 };
    return p.dolu ? { no: p.no + 1, sira: 1 } : { no: p.no, sira: p.dersler.length + 1 };
}
// Son ödeme tarihi (paket ödemesi ya da aylık aidat)
function mpkSonOdeme(u) {
    let t = null, k = mdKey(u) + '|';
    Object.keys(MD.odeme || {}).forEach(function (x) { let o = MD.odeme[x]; if (x.indexOf(k) === 0 && o && o.odendi && o.odemeTarihi && (!t || o.odemeTarihi > t)) t = o.odemeTarihi; });
    (MD.dues || []).forEach(function (d) { if (d.ad === u.ad && d.odendi && d.odemeTarihi && (!t || d.odemeTarihi > t)) t = String(d.odemeTarihi).slice(0, 10); });
    return t;
}
function mpkSonTutar(u, o) { let l = (o || mdOzet(u)).odemeler.filter(function (x) { return x.tutar; }); return l.length ? l[l.length - 1].tutar : null; }

// ---------------------------------------------------------------- 1 · miloApi sarmalayıcı: her yoklama yazımı izlenir
(function () {
    if (typeof miloApi !== 'function' || miloApi._mpk) return;
    const eski = miloApi;
    miloApi = async function (path, opts) {
        const r = await eski(path, opts);
        try {
            if (path === '/attendance/auto' && opts && opts.method && opts.body) {
                const b = JSON.parse(opts.body), m = String(opts.method).toUpperCase();
                if (typeof MD !== 'undefined' && MD.yuklendi && b.tarih && b.ad) {
                    if (m === 'DELETE') { if (MD.att[b.tarih]) delete MD.att[b.tarih][b.ad]; }
                    else if (m === 'POST') (MD.att[b.tarih] = MD.att[b.tarih] || {})[b.ad] = { geldi: b.geldi !== false && b.geldi !== 0, grup: b.grup, saat: b.saat };
                }
                if (m === 'POST' && b.tarih && b.ad) { MPK.kuyruk.push(b); clearTimeout(MPK.zam); MPK.zam = setTimeout(mpkKontrol, 1400); }
            }
        } catch (e) { }
        return r;
    };
    miloApi._mpk = true;
})();

async function mpkKontrol() {
    let l = MPK.kuyruk.splice(0); if (!l.length || typeof MD === 'undefined') return;
    try {
        if (!MD.yuklendi) await mdYukle();
        else { let r = await Promise.all([mdMeta('yoklama_durum'), mdMeta('paket_hatirlatma'), mdMeta('paket_baslangic'), mdMeta('paket_odeme')]); MD.durum = r[0]; MD.hatirlatma = r[1]; MD.baslangic = r[2]; MD.odeme = r[3]; }
    } catch (e) { return; }
    let sinir = mdGunEkle(mpkBugun(), -3), baslayan = [], yedi = [], sekiz = [];
    l.forEach(function (b) {
        if (b.tarih < sinir) return;
        let u = MD.uyeler.find(function (x) { return x.ad === b.ad && x.grup === b.grup; }) || MD.uyeler.find(function (x) { return x.ad === b.ad; });
        if (!u || u.pasif) return;
        let o = mdOzet(u), y = mpkYer(o, b.tarih); if (!y) return;
        let k = mdKey(u) + '|' + y.no;
        if (y.sira === 1 && y.no > 1 && !mpkMisafir(u) && !mpkBasladiGitti(u, y.no) && !baslayan.some(function (x) { return x.u === u; })) baslayan.push({ u: u, o: o, p: y.p });
        if (y.sira === 8 && !MPK.gosterilen[k + '|8'] && !sekiz.some(function (x) { return x === u; })) { MPK.gosterilen[k + '|8'] = 1; sekiz.push(u); }
        if (y.sira === 7 && !MPK.gosterilen[k + '|7'] && !yedi.some(function (x) { return x.u === u; })) { MPK.gosterilen[k + '|7'] = 1; yedi.push(u); }
    });
    if (yedi.length && typeof showToast === 'function') showToast('📦 ' + yedi.map(mpkIlk).join(', ') + ': 7/8 — sıradaki ders paketin son dersi', 'info');
    if (sekiz.length && typeof showToast === 'function') showToast('📦 ' + sekiz.map(mpkIlk).join(', ') + ': paket bitti (8/8). Yanlışsa 📦 yazısına dokunup değiştir. Veli mesajı yeni paketin ilk dersinde hazır olur.', 'info');
    if (baslayan.length) mpkBasladiAc(baslayan);
    mpkEkranYenile();
}
function mpkEkranYenile() {
    try { if (document.querySelector('.ma-kisiler') && typeof maCiz === 'function') maCiz(); } catch (e) { }
    try { if (document.getElementById('md-detay') && typeof mdDetayYenile === 'function') mdDetayYenile(); } catch (e) { }
}

// ---------------------------------------------------------------- 2 · veli mesajı (yeni paket başladı)
function mpkMaliMi() { return typeof miloOturum === 'undefined' || !miloOturum || miloOturum.rol === 'yonetici'; } // ödeme bilgisi eğitmene kapalı
function mpkBasladiGitti(u, no) { let h = MD.hatirlatma || {}, a = h[mdKey(u) + '|' + no + '|basladi'], b = h[mdKey(u) + '|' + (no - 1) + '|bitti']; return (a && a.t) || (b && b.t) || null; }
// Son 14 günde yeni pakete başlayanlar (gönderilen 3 gün daha görünür)
function mpkBaslayanlar() {
    let sinir = mdGunEkle(mpkBugun(), -14);
    return (MD.uyeler || []).filter(function (u) { return !u.pasif && !mpkMisafir(u); }).map(function (u) {
        let o = mdOzet(u), p = o.son, r = p && p.dersler[0]; if (!r || p.no < 2 || !r.iso || r.iso < sinir) return null;
        let g = mpkBasladiGitti(u, p.no); if (g && Date.now() - g > 3 * 864e5) return null;
        return { u: u, o: o, p: p, bas: r.iso, gonderildi: g };
    }).filter(Boolean).sort(function (a, b) { return (a.gonderildi ? 1 : 0) - (b.gonderildi ? 1 : 0) || (a.bas < b.bas ? 1 : -1); });
}
function mpkBasladiTek(kEnc, no) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let o = mdOzet(u), p = o.paketler.find(function (x) { return x.no === no; }); if (p) mpkBasladiAc([{ u: u, o: o, p: p }]); }
function mpkBasladiMesaj(u, p, o) { return mptDoldur(mptMetin('basladi'), mpkBasladiAlan(u, p, o)); } // metin: milo-paket-takip.js
function mpkBasladiAlan(u, p, o) {
    o = o || mdOzet(u);
    let bas = (p.dersler[0] || {}).iso || mpkBugun(), isaret = { g: '✓', y: '✕', h: '🤒', m: '📞' }, e = o.paketler.find(function (x) { return x.no === p.no - 1; });
    let tarihli = e ? e.dersler.filter(function (r) { return r.iso; }) : [], onceki = e ? e.dersler.length - tarihli.length : 0;
    let hak = o.acikHaklar || [], hakSon = hak.map(function (h) { return h.bitis; }).sort()[0], tutar = mpkSonTutar(u, o), odendi = p.odeme && p.odeme.odendi;
    return { ad: mpkIlk(u), paket: p.no, tarih: bas === mpkBugun() ? 'bugün' : mdTR(bas) + ' tarihinde',
        dersler: tarihli.length ? '📅 Önceki paketin dersleri' + (onceki ? ' (ilk ' + onceki + ' ders önceki kayıtlardan)' : '') + ':\n' + tarihli.map(function (r) { return mdKisaTR(r.iso) + ' ' + (isaret[r.s] || ''); }).join(' · ') : '',
        katilim: tarihli.length ? '🤸 Katıldığı ders: ' + e.dersler.filter(function (r) { return r.s === 'g' || r.s === 'o'; }).length + '/' + e.dersler.length + (e.telafiler.length ? ' + ' + e.telafiler.length + ' telafi' : '') : '',
        telafi: hak.length ? '🔁 ' + hak.length + ' telafi hakkı devam ediyor (son gün ' + mdTR(hakSon) + ').' : '',
        odeme: odendi ? '💳 Paket ödemeniz alındı, teşekkür ederiz.' : tutar ? '💳 Paket ücreti: ' + tutar + ' ₺' : '' };
}
function mpkTel(u) {
    let tel = String(u.acilTelefon || u.veli2Telefon || '').replace(/\D/g, '');
    if (tel.startsWith('0')) tel = '90' + tel.slice(1); else if (tel && !tel.startsWith('90')) tel = '90' + tel;
    return tel;
}
async function mpkGonder(kEnc, no) {
    let u = mdUye(decodeURIComponent(kEnc)); if (!u) return;
    let o = mdOzet(u), p = o.paketler.find(function (x) { return x.no === no; }); if (!p) return;
    let ta = document.getElementById('mpk-msj-' + no + '-' + mpkId(u)), msg = ta && ta.value.trim() ? ta.value : mpkBasladiMesaj(u, p, o), tel = mpkTel(u);
    if (tel) window.open('https://api.whatsapp.com/send?phone=' + tel + '&text=' + encodeURIComponent(msg), '_blank');
    else { try { await navigator.clipboard.writeText(msg); showToast('Veli telefonu yok — mesaj kopyalandı, kendin yapıştır.', 'warning'); } catch (e) { showToast('Veli telefonu yok (üye kartına ekle).', 'warning'); } }
    let kayit = {}; kayit[mdKey(u) + '|' + no + '|basladi'] = { t: Date.now() };
    try { MD.hatirlatma = await mdMetaYaz('paket_hatirlatma', kayit); } catch (e) { MD.hatirlatma = Object.assign({}, MD.hatirlatma, kayit); }
    let b = document.getElementById('mpk-gon-' + no + '-' + mpkId(u)); if (b) { b.classList.remove('ana'); b.textContent = '✓ Gönderildi · tekrar'; }
    mpkEkranYenile();
}
async function mpkOdendi(kEnc, no) {
    let u = mdUye(decodeURIComponent(kEnc)); if (!u) return;
    let inp = document.getElementById('mpk-tutar-' + no + '-' + mpkId(u)), tutar = inp ? parseInt(inp.value, 10) || null : mpkSonTutar(u);
    let kayit = {}; kayit[mdKey(u) + '|' + no] = { odendi: true, tutar: tutar, odemeTarihi: mpkBugun(), not: null, t: Date.now() };
    try { MD.odeme = await mdMetaYaz('paket_odeme', kayit); } catch (e) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return; }
    showToast('💳 ' + mpkIlk(u) + ': ' + no + '. paket ödendi' + (tutar ? ' (' + tutar + ' ₺)' : ''), 'success');
    let s = document.getElementById('mpk-od-' + no + '-' + mpkId(u)); if (s) s.innerHTML = '<span class="mpk-ok">💳 ' + no + '. paket ödendi · ' + mdKisaTR(mpkBugun()) + (tutar ? ' · ' + tutar + ' ₺' : '') + '</span>';
    mpkEkranYenile();
}
function mpkId(u) { let h = 0, s = mdKey(u); for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return 'u' + (h >>> 0).toString(36); }

// ---------------------------------------------------------------- 3 · "🆕 Yeni paket başladı" penceresi
function mpkPencere(ic, genis) {
    mpkCss(); mpkSil();
    let a = document.createElement('div'); a.className = 'mpk-arka'; a.id = 'mpk-arka';
    a.innerHTML = '<div class="mpk-pen' + (genis ? ' genis' : '') + '" role="dialog" aria-modal="true">' + ic + '</div>';
    a.addEventListener('click', function (e) { if (e.target === a) { let x = a.querySelector('.mpk-x'); if (x) x.click(); else mpkKapat(); } }); // ✕ ile aynı: kaydedilmemiş değişiklik sorulur
    document.body.appendChild(a);
}
function mpkKapat() { mpkSil(); if (MPK.don) { MPK.don = false; mptCiz(); } }
function mpkSil() { let a = document.getElementById('mpk-arka'); if (a) a.remove(); }
function mpkNoktalar(p) {
    let ad = { g: 'Geldi', y: 'Gelmedi', h: 'Hasta', m: 'Haber verdi', o: 'Önceki ders' };
    return '<div class="mpk-nk">' + p.dersler.map(function (r, i) { return '<span class="' + r.s + '" title="' + (r.iso ? mdTR(r.iso) + ' · ' : '') + (ad[r.s] || '') + '"><b>' + (r.s === 'y' ? '✕' : r.s === 'h' ? '🤒' : r.s === 'm' ? '📞' : '✓') + '</b><small>' + (r.iso ? mdKisaTR(r.iso) : (i + 1) + '.') + '</small></span>'; }).join('')
        + Array.from({ length: Math.max(0, 8 - p.dersler.length) }, function (x, i) { return '<span class="bos"><b>' + (p.dersler.length + i + 1) + '</b><small>—</small></span>'; }).join('') + '</div>';
}
function mpkBasladiAc(l) {
    let kart = l.map(function (x) {
        let u = x.u, p = x.p, o = x.o, k = mdEnc(mdKey(u)), id = mpkId(u), tel = mpkTel(u), od = MD.odeme[mdKey(u) + '|' + p.no], tutar = mpkSonTutar(u, o);
        return '<div class="mpk-kart"><div class="mpk-kbas"><span class="mpk-av">' + miloEsc(mpkIlk(u).slice(0, 1)) + '</span><div><b>' + miloEsc(u.ad) + '</b><small>' + miloEsc(u.grup) + '</small></div>'
            + '<span class="mpk-rozet">' + p.no + '. paket başladı · ' + p.dersler.length + '/8</span></div>'
            + mpkNoktalar(p)
            + '<details class="mpk-msj"><summary>Veliye gidecek mesaj (düzenleyebilirsin)</summary><textarea id="mpk-msj-' + p.no + '-' + id + '" rows="11">' + miloEsc(mpkBasladiMesaj(u, p, o)) + '</textarea></details>'
            + '<div class="mpk-dug"><button class="mpk-btn' + (mpkBasladiGitti(u, p.no) ? '' : ' ana') + '" id="mpk-gon-' + p.no + '-' + id + '" onclick="mpkGonder(\'' + k + '\',' + p.no + ')">' + (mpkBasladiGitti(u, p.no) ? '✓ Gönderildi · tekrar' : '💬 ' + (tel ? 'Veliye gönder (WhatsApp)' : 'Mesajı kopyala (telefon yok)')) + '</button>'
            + (mpkMaliMi() ? '<span id="mpk-od-' + p.no + '-' + id + '">' + (od && od.odendi ? '<span class="mpk-ok">💳 ' + p.no + '. paket ödendi</span>' : '<input type="number" inputmode="numeric" class="mpk-tutar" id="mpk-tutar-' + p.no + '-' + id + '" placeholder="₺" value="' + (tutar || '') + '"><button class="mpk-btn" onclick="mpkOdendi(\'' + k + '\',' + p.no + ')">💳 Paket ödendi</button>') + '</span>' : '')
            + '<button class="mpk-btn" onclick="mpkSayacAc(\'' + k + '\')">✏️ Yanlış, değiştir</button></div></div>';
    }).join('');
    mpkPencere('<div class="mpk-pbas"><div><b>🆕 Yeni paket başladı</b><small>' + (l.length > 1 ? l.length + ' öğrenci' : miloEsc(mpkIlk(l[0].u))) + ' yeni paketin ilk dersinde · veliye haber ver</small></div><button class="mpk-x" onclick="mpkKapat()" aria-label="Kapat">✕</button></div>'
        + '<div class="mpk-govde">' + kart + '</div><div class="mpk-alt">Sonra da gönderebilirsin: Defter › "Paketler" listesinde 14 gün bekler.</div>');
}

// ---------------------------------------------------------------- 4 · yoklama ekranında "📦 3/8"
function mpkCip(u, iso) {
    if (typeof MD === 'undefined') return '';
    if (!MD.yuklendi) { mpkArkaYukle(); return ''; }
    let m = mdUye(u.grup + '|' + u.ad); if (!m || mpkMisafir(u)) return '';
    let o = mdHesap(m);
    if (o.paketler.some(function (p) { return p.telafiler.some(function (r) { return r.iso === iso; }); })) return '<i class="mpk-cip t">🔁 telafi dersi</i>';
    let y = mpkYer(o, iso), dok = ' role="button" tabindex="0" onclick="event.stopPropagation(); mpkSayacAc(\'' + mdEnc(mdKey(m)) + '\')"';
    if (y) return '<i' + dok + ' class="mpk-cip' + (y.sira === 8 ? ' son' : y.sira === 7 ? ' yak' : y.sira === 1 ? ' ilk' : '') + '" title="' + y.no + '. paketin ' + y.sira + '. dersi · elle değiştirmek için dokun">📦 ' + y.sira + '/8' + (y.sira === 8 ? ' · paket bitti' : y.sira === 1 ? ' · yeni paket' : '') + ' ✏️</i>';
    if (iso !== mpkBugun() || (mdGun(m, iso))) return '';
    let s = mpkSiradaki(o);
    return '<i' + dok + ' class="mpk-cip bos' + (s.sira === 8 ? ' son' : s.sira === 7 ? ' yak' : '') + '" title="Bugün işaretlenirse ' + s.no + '. paketin ' + s.sira + '. dersi olur">📦 sıradaki ' + s.sira + '/8' + (s.sira === 8 ? ' · son ders' : s.sira === 1 ? ' · yeni paket' : '') + '</i>';
}
function mpkArkaYukle() {
    if (MPK.arkaYuk) return; MPK.arkaYuk = true;
    mdYukle().then(function () { MPK.arkaYuk = false; mpkEkranYenile(); }).catch(function () { setTimeout(function () { MPK.arkaYuk = false; }, 30000); });
}
if (typeof maKisiHTML === 'function') {
    const _mpkEskiKisi = maKisiHTML;
    maKisiHTML = function (u, iso, alinir) {
        let h = _mpkEskiKisi(u, iso, alinir);
        try { let c = mpkCip(u, iso); if (c) h = h.replace('</small></span>', '</small>' + c + '</span>'); } catch (e) { }
        return h;
    };
}

// ---------------------------------------------------------------- 5 · sayaç ayarı (öğrenci başına + toplu)
// Öğrencinin şu anki durumu: son sayılan kayıt, onun paket yeri, sıradaki
function mpkDurum(u) {
    let o = mdOzet(u), l = mpkSayilanlar(u), an = mdBaslangic(u), son = null;
    for (let i = l.length - 1; i >= 0; i--) { if (!an || l[i].iso >= an.bas) { son = l[i]; break; } }
    let yer = son ? mpkYer(o, son.iso) : null, sir = mpkSiradaki(o);
    return { o: o, son: son, yer: yer, sir: sir, an: an, hic: !l.length };
}
// 💳 son ödemeden öneri: ödeme günü yeni paketin 1. dersi sayılır
function mpkOdemeOnerisi(u, d) {
    let t = mpkSonOdeme(u); if (!t) return null;
    let l = mpkSayilanlar(u).filter(function (r) { return r.iso >= t; }), sonra = l.length;
    if (sonra > 8) return null;
    let y = sonra ? mpkYer(d.o, l[0].iso) : null, no = y ? y.no : d.sir.no; // ödemeden sonraki ilk ders yeni paketin 1. dersi
    return { tarih: t, sonra: sonra, an: { bas: t, sira: 1, no: no } };
}
// Değeri ayarla: son kaydın sırası = k (aynı paket no); kayıt yoksa sıradaki = k
function mpkAnAyarla(u, k, no) {
    let d = mpkDurum(u), l = mpkSayilanlar(u), son = l[l.length - 1];
    if (son) return { bas: son.iso, sira: k, no: no || (d.yer ? d.yer.no : d.sir.no) };
    return { bas: mpkBugun(), sira: k, no: no || d.sir.no };
}
// Önceki sayaç zinciri: yalnız yeni başlangıçtan ÖNCE başlayan sayaç işe yarar (null = ilk kayıttan, undefined = geçmiş yok)
function mpkEski(onc, bas, der) {
    if (!onc || onc.sil || !onc.bas) return null;
    if (onc.bas >= bas) return onc.eski === undefined ? undefined : mpkEski(onc.eski, bas, der);
    let y = { bas: onc.bas, sira: onc.sira, no: onc.no || 1 }, e = onc.eski && (der || 0) < 5 ? mpkEski(onc.eski, onc.bas, (der || 0) + 1) : onc.eski; if (e !== undefined && (der || 0) < 5) y.eski = e; return y;
}
function mpkTaslakYaz(u, an, koru) {
    if (!MPK.taslak) { MPK.taslak = {}; MPK.yedek = Object.assign({}, MD.baslangic || {}); }
    let k = mdKey(u); if (an && (koru || mdBaslangic(u))) { let e = mpkEski((MPK.yedek || {})[k], an.bas); if (e !== undefined) an = Object.assign({}, an, { eski: e }); }
    MPK.taslak[k] = an ? Object.assign({}, an, { t: Date.now() }) : { sil: true, t: Date.now() };
    MD.baslangic = Object.assign({}, MD.baslangic || {}); MD.baslangic[k] = MPK.taslak[k];
}
async function mpkTaslakKaydet(sonra) {
    if (!MPK.taslak || !Object.keys(MPK.taslak).length) { if (sonra) sonra(); return; }
    let n = Object.keys(MPK.taslak).length;
    try { MD.baslangic = await mdMetaYaz('paket_baslangic', MPK.taslak); } catch (e) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return; }
    MPK.taslak = null; MPK.yedek = null; showToast('📦 ' + n + ' öğrencinin paket sayacı kaydedildi', 'success');
    if (sonra) sonra(); mpkEkranYenile();
}
function mpkBitmedi(kEnc, k, no) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; mpkTaslakYaz(u, mpkAnAyarla(u, k, no), true); mpkSayacCiz(u); }
function mpkTaslakBirak() { if (MPK.yedek) MD.baslangic = MPK.yedek; MPK.taslak = null; MPK.yedek = null; }
function mpkDurumYazi(d) {
    if (d.yer) return d.yer.no + '. paket · <b>' + d.yer.sira + '/8</b>' + (d.yer.sira === 8 ? ' · bitti' : '');
    if (d.hic && !d.an) return '<span class="mpk-sol">yoklama yok</span>';
    return d.sir.no + '. paket · sıradaki <b>' + d.sir.sira + '/8</b>';
}

// Öğrenci başına pencere
async function mpkSayacAc(kEnc) {
    if (!MD.yuklendi) { try { await mdYukle(); } catch (e) { return showToast('Yüklenemedi.', 'error'); } }
    let u = mdUye(decodeURIComponent(kEnc)); if (!u) return;
    mpkSayacCiz(u);
}
function mpkSayacCiz(u) {
    let d = mpkDurum(u), k = mdEnc(mdKey(u)), son = d.son || mpkSayilanlar(u).slice(-1)[0] || null, cur = d.yer ? d.yer.sira : d.sir.sira, no = d.yer ? d.yer.no : d.sir.no;
    let oneri = mpkOdemeOnerisi(u, d);
    let cip = Array.from({ length: 8 }, function (x, i) { return '<button class="mpk-sec' + (cur === i + 1 ? ' aktif' : '') + '" onclick="mpkSayacSec(\'' + k + '\',' + (i + 1) + ')">' + (i + 1) + '</button>'; }).join('');
    mpkPencere('<div class="mpk-pbas"><div><b>📦 Paketi elle değiştir · ' + miloEsc(u.ad) + '</b><small>Şu an: ' + mpkDurumYazi(d) + (d.an ? ' · sayaç ' + mdTR(d.an.bas) + ' tarihinden' : ' · ilk yoklama kaydından sayılıyor') + '</small></div><button class="mpk-x" onclick="mpkTaslakBirak(); mpkKapat()">✕</button></div>'
        + '<div class="mpk-govde">' + (d.yer && d.yer.sira === 8 ? '<div class="mpk-hizli"><button class="mpk-btn ana" onclick="mpkBitmedi(\'' + k + '\',7)">✋ Paket bitmedi, 1 dersi daha var</button><button class="mpk-btn" onclick="mpkBitmedi(\'' + k + '\',6)">2 dersi daha var</button></div>' : d.yer && d.yer.sira === 1 && d.yer.no > 1 ? '<div class="mpk-hizli"><button class="mpk-btn" onclick="mpkBitmedi(\'' + k + '\',8,' + (d.yer.no - 1) + ')">✋ Yeni paket başlamadı, bu ders ' + (d.yer.no - 1) + '. paketin son dersi</button></div>' : '') + '<div class="mpk-soru">' + (son ? 'Son dersi <b>' + mdTR(son.iso) + '</b> (' + MD_DURUM[son.s].ad.toLocaleLowerCase('tr') + ') paketin <b>kaçıncı</b> dersiydi?' : 'Henüz yoklaması yok. Sıradaki dersi paketin <b>kaçıncı</b> dersi olacak?') + '</div>'
        + '<div class="mpk-secler">' + cip + '</div>'
        + '<label class="mpk-no">Paket no <input type="number" min="1" max="99" id="mpk-no" value="' + no + '"><small>ödemeler bu numarayla eşleşir</small></label>'
        + '<div class="mpk-hizli">'
        + (oneri ? '<button class="mpk-btn" onclick="mpkSayacOneri(\'' + k + '\')">💳 Son ödeme ' + mdKisaTR(oneri.tarih) + ' → ' + (oneri.sonra ? 'o günden beri ' + oneri.sonra + ' ders: <b>' + oneri.sonra + '/8</b>' : 'sıradaki ders 1/8') + '</button>' : '')
        + '<button class="mpk-btn" onclick="mpkSayacYeni(\'' + k + '\')">✅ Paketi bitmiş say, sıradaki ders yeni paketin 1. dersi olsun</button>'
        + (d.an ? '<button class="mpk-btn sil" onclick="mpkSayacSil(\'' + k + '\')">↺ Sayacı kaldır (ilk kayıttan say)</button>' : '') + '</div>'
        + '<div class="mpk-ozet" id="mpk-ozet">' + (d.o.son ? mpkNoktalar(d.o.son) : '') + '</div></div>'
        + '<div class="mpk-ayak"><button class="mpk-btn" onclick="mpkTaslakBirak(); mpkKapat()">Vazgeç</button><button class="mpk-btn ana" onclick="mpkTaslakKaydet(mpkKapat)">Kaydet</button></div>');
}
function mpkSayacSec(kEnc, k) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let no = parseInt((document.getElementById('mpk-no') || {}).value, 10) || null; mpkTaslakYaz(u, mpkAnAyarla(u, k, no), true); mpkSayacCiz(u); }
function mpkSayacOneri(kEnc) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let o = mpkOdemeOnerisi(u, mpkDurum(u)); if (!o) return; mpkTaslakYaz(u, o.an, true); mpkSayacCiz(u); }
function mpkSayacYeni(kEnc) {
    let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let d = mpkDurum(u), l = mpkSayilanlar(u), son = l[l.length - 1];
    let bas = son ? mdGunEkle(son.iso, 1) : mpkBugun(), no = d.yer ? d.yer.no + 1 : d.sir.no;
    if (son && son.iso >= mpkBugun()) bas = mdGunEkle(son.iso, 1);
    mpkTaslakYaz(u, { bas: bas, sira: 1, no: no }, true); mpkSayacCiz(u);
}
function mpkSayacSil(kEnc) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; mpkTaslakYaz(u, null); mpkSayacCiz(u); }

// Toplu ekran: herkes bir listede
async function mpkTopluAc() {
    if (!MD.yuklendi) { try { await mdYukle(); } catch (e) { return showToast('Yüklenemedi.', 'error'); } }
    MPK.ara = ''; mpkTopluCiz();
}
function mpkTopluListe() {
    let q = (MPK.ara || '').toLocaleLowerCase('tr');
    return MD.uyeler.filter(function (u) { return !u.pasif && !mpkMisafir(u) && (!q || u.ad.toLocaleLowerCase('tr').indexOf(q) !== -1 || String(u.grup).toLocaleLowerCase('tr').indexOf(q) !== -1); })
        .sort(function (a, b) { return String(a.grup).localeCompare(String(b.grup), 'tr', { numeric: true }) || a.ad.localeCompare(b.ad, 'tr'); });
}
function mpkTopluSatir(u) {
    let d = mpkDurum(u), k = mdEnc(mdKey(u)), cur = d.yer ? d.yer.sira : d.sir.sira, deg = MPK.taslak && MPK.taslak[mdKey(u)], oneri = mpkOdemeOnerisi(u, d), son = d.son || mpkSayilanlar(u).slice(-1)[0];
    return '<div class="mpk-ts' + (deg ? ' deg' : '') + (cur === 8 || (d.yer && d.yer.sira === 7) ? ' dikkat' : '') + '" id="mpk-ts-' + mpkId(u) + '"><div class="mpk-ts-ad"><b>' + miloEsc(u.ad) + '</b><small>' + miloEsc(u.grup) + (son ? ' · son ders ' + mdKisaTR(son.iso) : '') + '</small></div>'
        + '<div class="mpk-ts-d">' + mpkDurumYazi(d) + '</div>'
        + '<div class="mpk-adim"><button onclick="mpkTopluAdim(\'' + k + '\',-1)" aria-label="Azalt">−</button><b>' + cur + '</b><button onclick="mpkTopluAdim(\'' + k + '\',1)" aria-label="Artır">+</button></div>'
        + '<div class="mpk-ts-dug">' + (oneri && !(d.an && d.an.bas === oneri.tarih && d.an.sira === 1) ? '<button class="mpk-btn kucuk" onclick="mpkTopluOneri(\'' + k + '\')" title="Son ödeme günü yeni paketin 1. dersi">💳 ' + mdKisaTR(oneri.tarih) + ' → ' + (oneri.sonra || 'sıradaki 1') + '/8</button>' : '')
        + '<button class="mpk-btn kucuk" onclick="mpkSayacAc(\'' + k + '\')" title="Ayrıntılı">⋯</button></div></div>';
}
function mpkTopluCiz() {
    let l = mpkTopluListe(), n = MPK.taslak ? Object.keys(MPK.taslak).length : 0, ayarli = MD.uyeler.filter(function (u) { return !u.pasif && mdBaslangic(u); }).length;
    mpkPencere('<div class="mpk-pbas"><div><b>📦 Paket takibi ' + mpkYeni() + '</b><small>Her çocuk 8 derslik paketin kaçıncı dersinde? Son dersin sırasını − / + ile düzelt. ' + ayarli + ' öğrencinin sayacı ayarlı.</small></div><button class="mpk-x" onclick="mpkTopluKapat()">✕</button></div>' + (mptCss(), mptSekmeler('sayac'))
        + '<div class="mpk-govde"><div class="mpk-bilgi">Sayı, <b>son dersin</b> paketteki sırası. Bilmiyorsan <b>💳</b> önerisi: son ödeme günü yeni paketin 1. dersi sayılır. Ayarladıktan sonra her yoklamada sayaç kendiliğinden ilerler, yeni paketin ilk dersinde veli mesajı hazır gelir.</div>'
        + '<input class="mpk-ara" placeholder="🔍 Öğrenci ya da grup ara…" value="' + miloEsc(MPK.ara) + '" oninput="MPK.ara=this.value; mpkTopluSatirlar()">'
        + '<div class="mpk-tl" id="mpk-tl">' + l.map(mpkTopluSatir).join('') + '</div></div>'
        + '<div class="mpk-ayak"><button class="mpk-btn" onclick="mpkTopluKapat()">Kapat</button><button class="mpk-btn ana" id="mpk-kaydet"' + (n ? '' : ' disabled') + ' onclick="mpkTaslakKaydet(mpkTopluCiz)">Kaydet' + (n ? ' (' + n + ')' : '') + '</button></div>', true);
}
function mpkTopluSatirlar() { let el = document.getElementById('mpk-tl'); if (el) el.innerHTML = mpkTopluListe().map(mpkTopluSatir).join(''); mpkKaydetBtn(); }
function mpkKaydetBtn() { let b = document.getElementById('mpk-kaydet'), n = MPK.taslak ? Object.keys(MPK.taslak).length : 0; if (b) { b.disabled = !n; b.textContent = 'Kaydet' + (n ? ' (' + n + ')' : ''); } }
function mpkTopluSatirYenile(u) { let el = document.getElementById('mpk-ts-' + mpkId(u)); if (el) el.outerHTML = mpkTopluSatir(u); mpkKaydetBtn(); }
function mpkTopluAdim(kEnc, f) {
    let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let d = mpkDurum(u), cur = d.yer ? d.yer.sira : d.sir.sira, k = Math.min(8, Math.max(1, cur + f));
    if (k === cur) return; mpkTaslakYaz(u, mpkAnAyarla(u, k)); mpkTopluSatirYenile(u);
}
function mpkTopluOneri(kEnc) { let u = mdUye(decodeURIComponent(kEnc)); if (!u) return; let o = mpkOdemeOnerisi(u, mpkDurum(u)); if (!o) return; mpkTaslakYaz(u, o.an); mpkTopluSatirYenile(u); }
function mpkTopluKapat() {
    if (MPK.taslak && Object.keys(MPK.taslak).length) { if (!confirm('Kaydedilmemiş ' + Object.keys(MPK.taslak).length + ' değişiklik var. Kaydetmeden kapatılsın mı?')) return; mpkTaslakBirak(); }
    mpkKapat(); mpkEkranYenile();
}

// ---------------------------------------------------------------- Defter'e giriş noktaları
function mpkListeBtnHTML() { return '<button class="md-btn genis" onclick="mptAc()">📦 Paket takibi · kim kaçıncı derste? ' + mpkYeni() + '</button>'; }
function mpkDefterHTML(u) {
    mpkCss(); let d = mpkDurum(u), k = mdEnc(mdKey(u));
    return '<div class="mpk-dsat"><span>' + (d.an ? '📍 Sayaç: <b>' + mdTR(d.an.bas) + '</b> → ' + (d.an.no || 1) + '. paketin ' + d.an.sira + '. dersi' + (d.o.paketler.length && mpkSayilanlar(u).some(function (r) { return r.iso < d.an.bas; }) ? ' · öncesi pakete sayılmıyor' : '') : '📍 Sayaç ilk yoklama kaydından sayıyor') + ' · şu an ' + mpkDurumYazi(d) + '</span>'
        + '<button class="md-btn" onclick="mpkSayacAc(\'' + k + '\')">✏️ Paketi değiştir ' + mpkYeni() + '</button></div>';
}
// Defter listesi + Analiz araç çubuğu: düğme eklenir (string sarmalama — eski fonksiyonlara dokunmadan)
if (typeof mdListeHTML === 'function') {
    const _mpkEskiListe = mdListeHTML;
    mdListeHTML = function () { let h = _mpkEskiListe(); return h.replace('🗓 Geçmiş yoklama gir (çizelge)</button>', '🗓 Geçmiş yoklama gir (çizelge)</button>' + mpkListeBtnHTML()); };
}

function mpkCss() {
    if (document.getElementById('mpk-css')) return;
    let st = document.createElement('style'); st.id = 'mpk-css';
    st.textContent = [
        '.mpk-yeni{font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.04em;color:#04130a;background:#22c55e;border-radius:999px;padding:1px 7px;vertical-align:middle}',
        '.mpk-cip{display:inline-block;cursor:pointer;font-style:normal;font-size:11px;font-weight:800;margin-left:6px;padding:1px 7px;border-radius:999px;background:#E6F4F1;color:#0F6F67;white-space:nowrap}',
        '.mpk-cip.bos{background:transparent;border:1px dashed #9FB3AE;color:#5E716C}.mpk-cip.yak{background:#FFF4D9;color:#8A5A00;border-color:#E5B54A}.mpk-cip.son{background:#FCE7F3;color:#BE185D;border-color:#EC4899}.mpk-cip.ilk{background:#E0F2FE;color:#0369A1}.mpk-cip.t{background:#FFF4D9;color:#8A5A00}',
        '.mpk-arka{position:fixed;inset:0;z-index:10050;background:rgba(15,23,22,.55);display:flex;align-items:center;justify-content:center;padding:14px}',
        '.mpk-pen{background:#fff;color:#1B2422;border-radius:20px;width:min(560px,100%);max-height:92vh;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,.3);overflow:hidden}.mpk-pen.genis{width:min(860px,100%)}',
        '.mpk-pbas{display:flex;justify-content:space-between;gap:10px;align-items:flex-start;padding:16px 18px 12px;border-bottom:1px solid #E4E9E7}.mpk-pbas b{font-size:17px;font-weight:900;display:block}.mpk-pbas small{display:block;color:#5E716C;font-size:12.5px;margin-top:3px;line-height:1.4}',
        '.mpk-x{border:0;background:#F1F4F3;border-radius:50%;width:34px;height:34px;font-size:15px;cursor:pointer;flex:none;color:#1B2422}',
        '.mpk-govde{padding:14px 18px;overflow:auto;display:grid;gap:12px}.mpk-alt{padding:10px 18px 14px;font-size:12px;color:#6B7976;border-top:1px solid #E4E9E7}.mpk-ayak{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid #E4E9E7}',
        '.mpk-btn{border:1px solid #D5DEDB;background:#fff;color:#1B2422;border-radius:12px;padding:9px 13px;font:inherit;font-size:13px;font-weight:800;cursor:pointer;text-align:left}.mpk-btn.ana{background:#0F8F84;border-color:#0F8F84;color:#fff}.mpk-btn.sil{color:#B4372F}.mpk-btn:disabled{opacity:.45;cursor:default}.mpk-btn.kucuk{padding:6px 9px;font-size:12px;border-radius:10px}',
        '.mpk-kart{border:1px solid #E4E9E7;border-radius:16px;padding:12px;display:grid;gap:10px;background:#FBFCFC}.mpk-kbas{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.mpk-kbas b{font-size:15px}.mpk-kbas small{display:block;color:#6B7976;font-size:12px}',
        '.mpk-av{width:36px;height:36px;border-radius:50%;background:#FCE7F3;color:#BE185D;display:grid;place-items:center;font-weight:900;flex:none}.mpk-rozet{margin-left:auto;background:#FCE7F3;color:#BE185D;font-size:12px;font-weight:900;padding:4px 10px;border-radius:999px}',
        '.mpk-nk{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:5px}.mpk-nk span{display:flex;flex-direction:column;align-items:center;gap:1px;border-radius:10px;padding:6px 0;background:#E6F4F1;color:#0F6F67;font-size:14px}.mpk-nk small{font-size:10px;opacity:.8;white-space:nowrap}',
        '.mpk-nk .y{background:#FDEBEA;color:#B4372F}.mpk-nk .h{background:#EEE8FB;color:#6D4BB8}.mpk-nk .m{background:#E8F0FE;color:#2563EB}.mpk-nk .o{background:#EEF2F1;color:#6B7976}.mpk-nk .bos{background:transparent;border:1px dashed #CBD5D2;color:#A6B1AE}',
        '.mpk-msj summary{cursor:pointer;font-size:12.5px;font-weight:800;color:#0F6F67}.mpk-msj textarea{width:100%;box-sizing:border-box;margin-top:8px;border:1px solid #D5DEDB;border-radius:12px;padding:10px;font:inherit;font-size:13px;line-height:1.45;resize:vertical}',
        '.mpk-dug{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.mpk-dug>span{display:flex;gap:6px;align-items:center}.mpk-tutar{width:84px;border:1px solid #D5DEDB;border-radius:10px;padding:8px;font:inherit;font-size:13px}.mpk-ok{font-size:12.5px;font-weight:800;color:#0F6F67}',
        '.mpk-soru{font-size:15px;line-height:1.45}.mpk-secler{display:grid;grid-template-columns:repeat(8,1fr);gap:6px}.mpk-sec{border:1.5px solid #D5DEDB;background:#fff;border-radius:12px;padding:12px 0;font:inherit;font-size:17px;font-weight:900;cursor:pointer;color:#1B2422}.mpk-sec.aktif{background:#0F8F84;border-color:#0F8F84;color:#fff}',
        '.mpk-no{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:800;flex-wrap:wrap}.mpk-no input{width:70px;border:1px solid #D5DEDB;border-radius:10px;padding:7px;font:inherit}.mpk-no small{font-weight:600;color:#6B7976}',
        '.mpk-pbas small b{display:inline!important;font-size:inherit!important}.mpk-hizli{display:grid;gap:8px}.mpk-bilgi{font-size:13px;line-height:1.5;background:#F1F7F6;border-radius:12px;padding:10px 12px;color:#2E3D3A}.mpk-sol{color:#94A3A0}',
        '.mpk-ara{border:1px solid #D5DEDB;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;width:100%;box-sizing:border-box}',
        '.mpk-tl{display:grid;gap:6px}.mpk-ts{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr) auto auto;gap:10px;align-items:center;padding:9px 10px;border:1px solid #E4E9E7;border-radius:12px}.mpk-ts.deg{border-color:#0F8F84;background:#F1F7F6}.mpk-ts.dikkat .mpk-ts-d b{color:#BE185D}',
        '.mpk-ts-ad{min-width:0}.mpk-ts-ad b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpk-ts-ad small{display:block;font-size:11.5px;color:#6B7976;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpk-ts-d{font-size:12.5px;color:#2E3D3A}',
        '.mpk-adim{display:flex;align-items:center;gap:4px}.mpk-adim button{width:32px;height:32px;border-radius:10px;border:1px solid #D5DEDB;background:#fff;font-size:18px;font-weight:900;cursor:pointer;color:#1B2422}.mpk-adim b{min-width:26px;text-align:center;font-size:16px}.mpk-ts-dug{display:flex;gap:4px;justify-content:flex-end}',
        '.mpk-dsat{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:12.5px;color:#2E3D3A;background:#F1F7F6;border-radius:12px;padding:8px 12px;margin:6px 0 4px}',
        '@media(max-width:600px){.mpk-ts{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"ad ad" "d adim" "dug dug";row-gap:6px}.mpk-ts-ad{grid-area:ad}.mpk-ts-d{grid-area:d}.mpk-adim{grid-area:adim}.mpk-ts-dug{grid-area:dug}.mpk-ts-dug:empty{display:none}.mpk-secler{grid-template-columns:repeat(4,1fr)}.mpk-nk small{font-size:9px}.mpk-pen{border-radius:16px}.mpk-govde{padding:12px}}'
    ].join('\n');
    document.head.appendChild(st);
}
mpkCss();
