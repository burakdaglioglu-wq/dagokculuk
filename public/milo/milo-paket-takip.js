/* ================================================================================================
   📦 PAKET TAKİBİ (v673, 2026-12-30 — kullanıcı "daha da geliştir" → "Milo paket takibi")
   Tek pencere, üç sekme (eski "Paket sayaçları" düğmesinin yerine geçti, yeni düğme eklenmedi):
     1. Takip: her çocuk kaçıncı derste, tahmini son ders ve yeni paket günü (program günlerinden), süzgeç:
        Herkes · 7 günde yenilenen · Mesaj bekleyen · Ödemesi girilmemiş (yalnız yönetici).
     2. Sayaçları düzelt: mpkTopluCiz (− / +, 💳 önerisi).
     3. Mesaj metni: "yeni paket başladı" ve "son ders kaldı" metinleri düzenlenir. Meta 'paket_mesaj'
        { basladi|son: { metin, t } | { sil, t } }; metinde {ad} gibi alanlar, boş alanın satırı kendiliğinden düşer.
   Tahmin yalnız programdaki gün + ders kaydı + ara verme bilgisine bakar; tatil ve iptal bilinemez (ekranda "tahmini" yazar).
   21 gündür kaydı olmayan ya da ara veren çocuğa tahmin yapılmaz, süzgeçlerde sayılmaz (ödeme hariç).
   Kendiliğinden mesaj GÖNDERMEZ.
   ================================================================================================ */
const MPT = { suz: 'hepsi', ara: '', tur: 'basladi', tas: {}, od: null };
const MPT_GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MPT_VARSAYILAN = {
    basladi: 'Merhaba 🌟 MILO FITT KIDS\'ten yazıyoruz.\n\n{ad} için bilgi: 8 derslik yeni ders paketiniz ({paket}. paket) {tarih} başlamıştır 🎉\n\n{dersler}\n{katilim}\n{telafi}\n\n{odeme}\n\nSorunuz olursa buradan yazabilirsiniz. Teşekkür ederiz 💛',
    son: 'Merhaba 🌟 MILO FITT KIDS\'ten yazıyoruz.\n\n{ad} için kısa bilgi:\n• {paket}. paket: 7/8 ders tamamlandı, son 1 dersi kaldı.\n{telafi}\n\nSon dersiniz yaklaşıyor 💛 Derslere ara vermeden devam etmek için yeni paketi (8 ders) şimdiden yenileyebilirsiniz.\n{odeme}\n\nSorunuz olursa buradan yazabilirsiniz. Görüşmek üzere!'
};
const MPT_ALAN = {
    basladi: [['ad', 'Çocuğun adı'], ['paket', 'Paket numarası'], ['tarih', 'Başlama günü'], ['dersler', 'Önceki paketin dersleri'], ['katilim', 'Katıldığı ders sayısı'], ['telafi', 'Telafi hakkı'], ['odeme', 'Ödeme bilgisi']],
    son: [['ad', 'Çocuğun adı'], ['paket', 'Paket numarası'], ['telafi', 'Telafi hakkı'], ['odeme', 'Paket ücreti']]
};
function mptMetin(tur) { let m = (MD.mesaj || {})[tur]; return m && !m.sil && m.metin ? m.metin : MPT_VARSAYILAN[tur]; }
// Alanları doldur: satırdaki bütün alanlar boşsa satır düşer, art arda boş satırlar teke iner
function mptDoldur(sablon, d) {
    return String(sablon).split('\n').map(function (s) {
        let var_ = 0, dolu = 0, y = s.replace(/\{([a-zçğıöşü]+)\}/g, function (t, k) { if (!(k in d)) return t; var_++; let v = d[k] == null ? '' : String(d[k]); if (v) dolu++; return v; });
        return var_ && !dolu ? null : y;
    }).filter(function (s) { return s !== null; }).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

// ---------------------------------------------------------------- durum hesabı
function mptGunYazi(iso) { return mdKisaTR(iso) + ' ' + MPT_GUN[new Date(iso + 'T12:00:00').getDay()]; }
function mptArada(u) { return typeof mdnArada === 'function' ? mdnArada(u) : null; }
// Programa göre: paketin son dersi ve yeni paketin ilk dersi hangi gün
function mptTahmin(u, o) {
    let dg = mdDersGunleri(u), p = o.son, kalan = !p || p.dolu ? 0 : 8 - p.dersler.length, n = 0, son = null, bugun = mpkBugun();
    if (!p || !Object.keys(dg).length) return null;
    for (let i = 0; i <= 200; i++) {
        let iso = mdGunEkle(bugun, i), g = dg[new Date(iso + 'T12:00:00').getDay()];
        if (!g || (!i && mdGun(u, iso)) || !g.some(function (x) { return (!x.bas || x.bas <= iso) && (!x.bit || iso < x.bit); }) || !mdBeklenir(u, iso)) continue;
        n++; if (n === kalan) son = iso; if (n === kalan + 1) return { son: son, yeni: iso };
    }
    return son ? { son: son, yeni: null } : null;
}
// Paketin aidat ekranından girilmiş ödemesi (paket başlamadan 10 gün önce ile bitiş arası)
function mptAidatOdeme(u, p) {
    let ilk = p.dersler.filter(function (r) { return r.iso; })[0]; if (!ilk) return null;
    let a = mdGunEkle(ilk.iso, -10), b = p.dolu ? p.bit : mpkBugun(), t = null;
    (MD.dues || []).forEach(function (d) { let x = d.ad === u.ad && d.odendi && d.odemeTarihi ? String(d.odemeTarihi).slice(0, 10) : null; if (x && (!d.grup || d.grup === u.grup) && x >= a && x <= b && (!t || x > t)) t = x; });
    return t;
}
// Son iki paketten ödemesi girilmeyenler
function mptOdenmeyen(u, o) {
    if (!mpkMaliMi()) return [];
    return o.paketler.slice(-2).filter(function (p) { return p.dersler.some(function (r) { return r.iso; }) && !(p.odeme && p.odeme.odendi) && !mptAidatOdeme(u, p); });
}
function mptBilgi(u) {
    let o = mdOzet(u), p = o.son, bugun = mpkBugun(), sonIso = o.kayit.length ? o.kayit[o.kayit.length - 1].iso : null;
    let yok = sonIso ? Math.round((new Date(bugun + 'T12:00:00') - new Date(sonIso + 'T12:00:00')) / 864e5) : null, ara = mptArada(u), durgun = !!ara || yok > 21;
    let t = p && !durgun ? mptTahmin(u, o) : null, bas = mpkBaslayanlar.liste ? mpkBaslayanlar.liste.find(function (x) { return x.u === u; }) : null;
    return { u: u, o: o, p: p, yok: yok, ara: ara, durgun: durgun, t: t, bas: bas, mesaj: !!bas && !bas.gonderildi, hafta: !!(t && t.yeni && t.yeni <= mdGunEkle(bugun, 6)), od: mptOdenmeyen(u, o) };
}
function mptHepsi() {
    mpkBaslayanlar.liste = mpkBaslayanlar();
    let l = MD.uyeler.filter(function (u) { return !u.pasif && !mpkMisafir(u); }).map(mptBilgi); mpkBaslayanlar.liste = null;
    return l.sort(function (a, b) { return String(a.u.grup).localeCompare(String(b.u.grup), 'tr', { numeric: true }) || a.u.ad.localeCompare(b.u.ad, 'tr'); });
}
const MPT_SUZ = {
    hepsi: ['Herkes', function () { return true; }],
    hafta: ['7 günde yenilenen', function (x) { return x.hafta; }],
    mesaj: ['Mesaj bekleyen', function (x) { return x.mesaj; }],
    odeme: ['Ödemesi girilmemiş', function (x) { return x.od.length; }]
};
function mptSuzulen(l) {
    let q = (MPT.ara || '').toLocaleLowerCase('tr'), s = l.filter(MPT_SUZ[MPT.suz][1]).filter(function (x) { return !q || (x.u.ad + ' ' + x.u.grup).toLocaleLowerCase('tr').indexOf(q) !== -1; });
    if (MPT.suz === 'hafta') s.sort(function (a, b) { return a.t.yeni < b.t.yeni ? -1 : a.t.yeni > b.t.yeni ? 1 : a.u.ad.localeCompare(b.u.ad, 'tr'); });
    return s;
}

// ---------------------------------------------------------------- ekran
async function mptAc(suz) {
    let yeni = !MD.yuklendi; if (yeni) { try { await mdYukle(); } catch (e) { return showToast('Yüklenemedi.', 'error'); } }
    MPT.suz = MPT_SUZ[suz] ? suz : 'hepsi'; MPT.ara = ''; MPT.od = null; MPK.ara = ''; mptCiz();
    if (!yeni) mdYukle().then(function () { let e = document.activeElement; if (document.getElementById('mpt-l') && !(e && e.closest && e.closest('#mpk-arka') && e.tagName === 'INPUT')) mptCiz(); }).catch(function () { });
}
function mptSekmeler(s) {
    return '<div class="mpt-sek">' + [['takip', '📋 Takip'], ['sayac', '✏️ Sayaçları düzelt'], ['mesaj', '💬 Mesaj metni']].map(function (x) { return '<button class="' + (x[0] === s ? 'aktif' : '') + '" onclick="mptSekme(\'' + x[0] + '\')">' + x[1] + '</button>'; }).join('') + '</div>';
}
function mptSekme(s) {
    if (MPK.taslak && Object.keys(MPK.taslak).length) { if (!confirm('Kaydedilmemiş sayaç değişikliği var. Kaydetmeden geçilsin mi?')) return; mpkTaslakBirak(); }
    if (s !== 'mesaj' && !mptMetinBirak()) return;
    if (s === 'takip') mptCiz(); else if (s === 'sayac') mpkTopluCiz(); else mptMesajCiz();
}
function mptKapat() { if (!mptMetinBirak()) return; MPK.don = false; mpkKapat(); mpkEkranYenile(); }
function mptBas(alt) { return '<div class="mpk-pbas"><div><b>📦 Paket takibi ' + mpkYeni() + '</b><small>' + alt + '</small></div><button class="mpk-x" onclick="mptKapat()" aria-label="Kapat">✕</button></div>'; }
function mptCiz() {
    mptCss(); let eski = document.querySelector('#mpk-arka .mpk-govde'), y = eski && document.getElementById('mpt-l') ? eski.scrollTop : 0, l = mptHepsi(); MPT.l = l;
    mpkPencere(mptBas('Kim kaçıncı derste, kimin paketi yenileniyor' + (mpkMaliMi() ? ', kimin ödemesi girilmedi' : '')) + mptSekmeler('takip')
        + '<div class="mpk-govde"><div class="mpt-suz">' + Object.keys(MPT_SUZ).filter(function (k) { return k !== 'odeme' || mpkMaliMi(); }).map(function (k) { return '<button data-s="' + k + '" class="' + (MPT.suz === k ? 'aktif' : '') + '" onclick="mptSuz(\'' + k + '\')"><b>' + l.filter(MPT_SUZ[k][1]).length + '</b><span>' + MPT_SUZ[k][0] + '</span></button>'; }).join('') + '</div>'
        + '<input class="mpk-ara" placeholder="🔍 Öğrenci ya da grup ara…" value="' + miloEsc(MPT.ara) + '" oninput="MPT.ara=this.value; mptListe()"><div class="mpt-l" id="mpt-l"></div></div>'
        + '<div class="mpk-alt">Günler programa göre <b>tahminidir</b>; tatil, iptal ya da başka güne alınan ders olursa kayar.</div>', true);
    mptListe(); let g = document.querySelector('#mpk-arka .mpk-govde'); if (g) g.scrollTop = y;
}
function mptSuz(k) { MPT.suz = k; MPT.od = null; document.querySelectorAll('.mpt-suz button').forEach(function (b) { b.classList.toggle('aktif', b.dataset.s === k); }); mptListe(); }
function mptListe() {
    let el = document.getElementById('mpt-l'); if (!el) return; let l = mptSuzulen(MPT.l || []);
    let bos = { hepsi: 'Öğrenci bulunamadı.', hafta: 'Önümüzdeki 7 günde yenilenecek paket görünmüyor.', mesaj: 'Mesaj bekleyen veli yok 👍', odeme: 'Ödemesi girilmemiş paket yok 👍' };
    el.innerHTML = l.map(mptSatir).join('') || '<div class="mpt-bos">' + (MPT.ara ? 'Bu aramada öğrenci yok.' : bos[MPT.suz]) + '</div>';
}
function mptSatir(x) {
    let u = x.u, k = mdEnc(mdKey(u)), p = x.p, id = mpkId(u), n = p ? p.dersler.length : 0, alt = [];
    if (x.ara) alt.push('⏸ ara verdi'); else if (x.yok > 21) alt.push('⏳ ' + x.yok + ' gündür kaydı yok');
    else if (x.t) { if (x.t.son) alt.push('son ders ' + mptGunYazi(x.t.son)); if (x.t.yeni) alt.push('yeni paket <b>' + mptGunYazi(x.t.yeni) + '</b>'); }
    else if (p) alt.push('programda ders günü yok');
    let nokta = '<span class="mpt-nk" aria-hidden="true">' + Array.from({ length: 8 }, function (y, i) { return '<i class="' + (i < n ? 'd' : '') + '"></i>'; }).join('') + '</span>';
    let dug = (x.bas ? '<button class="mpk-btn kucuk' + (x.mesaj ? ' ana' : '') + '" onclick="mptMesajAc(\'' + k + '\',' + x.bas.p.no + ')">' + (x.mesaj ? '💬 Mesaj hazır' : '✓ Mesaj gitti') + '</button>' : '')
        + x.od.map(function (q) { return '<span id="mpk-od-' + q.no + '-' + id + '" class="mpt-od">' + (MPT.od === mdKey(u) + '|' + q.no
            ? '<input type="number" inputmode="numeric" class="mpk-tutar" id="mpk-tutar-' + q.no + '-' + id + '" placeholder="₺" value="' + (mpkSonTutar(u, x.o) || '') + '"><button class="mpk-btn kucuk ana" onclick="mptOdeKaydet(\'' + k + '\',' + q.no + ')">Bugün ödendi</button>'
            : '<button class="mpk-btn kucuk" onclick="mptOde(\'' + k + '\',' + q.no + ')">💳 ' + q.no + '. paket ödendi mi?</button>') + '</span>'; }).join('')
        + '<button class="mpk-btn kucuk" onclick="mptDuzelt(\'' + k + '\')" aria-label="Paketi elle değiştir" title="Paketi elle değiştir">✏️</button>';
    return '<div class="mpt-s" data-k="' + miloEsc(mdKey(u)) + '"><button class="mpt-ad" onclick="mptDefter(\'' + k + '\')" title="Defterde aç"><b>' + miloEsc(u.ad) + '</b><small>' + miloEsc(u.grup) + '</small></button>'
        + '<div class="mpt-d">' + (p ? '<div class="mpt-p">' + p.no + '. paket ' + nokta + ' <b>' + n + '/8</b>' + (p.dolu ? ' bitti' : '') + '</div>' : '<div class="mpt-p mpk-sol">yoklama kaydı yok</div>') + (alt.length ? '<small>' + alt.join(' · ') + '</small>' : '') + '</div>'
        + '<div class="mpt-dug">' + dug + '</div></div>';
}
function mptMesajAc(k, no) { MPK.don = true; mpkBasladiTek(k, no); }
function mptDuzelt(k) { MPK.don = true; mpkSayacAc(k); }
function mptDefter(kEnc) { MPK.don = false; mpkKapat(); MD.secili = decodeURIComponent(kEnc); MD.ay = null; MD.secim = null; miloSekme('defter'); }
function mptOde(kEnc, no) {
    MPT.od = decodeURIComponent(kEnc) + '|' + no; mptListe(); let u = mdUye(decodeURIComponent(kEnc)), i = u && document.getElementById('mpk-tutar-' + no + '-' + mpkId(u)); if (i) i.focus();
}
async function mptOdeKaydet(k, no) { await mpkOdendi(k, no); if (!MD.odeme[decodeURIComponent(k) + '|' + no]) return; MPT.od = null; if (document.getElementById('mpt-l')) mptCiz(); }

// ---------------------------------------------------------------- mesaj metni
function mptOrnek() {
    let l = MD.uyeler.filter(function (u) { return !u.pasif && !mpkMisafir(u); }).map(function (u) { return { u: u, o: mdOzet(u) }; }).filter(function (x) { return x.o.son; });
    return l.sort(function (a, b) { return b.o.paketler.length - a.o.paketler.length; })[0] || null;
}
function mptDeger() { return MPT.tas[MPT.tur] != null ? MPT.tas[MPT.tur] : mptMetin(MPT.tur); }
function mptMetinBirak() {
    let d = Object.keys(MPT.tas).filter(function (t) { return MPT.tas[t] !== mptMetin(t); }); if (d.length && !confirm('Mesaj metnindeki değişiklik kaydedilmedi. Kaydetmeden çıkılsın mı?')) return false;
    MPT.tas = {}; return true;
}
function mptMesajCiz() {
    mptCss(); let tur = MPT.tur, ozel = mptMetin(tur) !== MPT_VARSAYILAN[tur];
    mpkPencere(mptBas('Veliye giden metin. Kaydedince bütün cihazlarda bu metin çıkar.') + mptSekmeler('mesaj')
        + '<div class="mpk-govde"><div class="mpt-tur"><button class="' + (tur === 'basladi' ? 'aktif' : '') + '" onclick="mptTur(\'basladi\')">🆕 Yeni paket başladı</button><button class="' + (tur === 'son' ? 'aktif' : '') + '" onclick="mptTur(\'son\')">📦 Son ders kaldı (isteğe bağlı)</button></div>'
        + '<div class="mpt-iki"><div><textarea id="mpt-ta" rows="15" aria-label="Mesaj metni" oninput="mptYaz()">' + miloEsc(mptDeger()) + '</textarea><div class="mpt-alanlar"><small>Dokununca imlecin olduğu yere eklenir:</small>' + MPT_ALAN[tur].map(function (a) { return '<button onclick="mptEkle(\'' + a[0] + '\')">+ ' + a[1] + '</button>'; }).join('') + '</div></div>'
        + '<div><div class="mpt-obas" id="mpt-obas"></div><div class="mpt-onizle" id="mpt-onizle"></div></div></div><div class="mpt-hata" id="mpt-hata"></div></div>'
        + '<div class="mpk-ayak">' + (ozel ? '<button class="mpk-btn sil" onclick="mptVarsayilan()">↺ Hazır metne dön</button>' : '') + '<button class="mpk-btn ana" id="mpt-kaydet" onclick="mptMetinKaydet()">Kaydet</button></div>', true);
    mptYaz();
}
function mptTur(t) { MPT.tur = t; mptMesajCiz(); }
function mptYaz() {
    let ta = document.getElementById('mpt-ta'); if (!ta) return; MPT.tas[MPT.tur] = ta.value;
    let x = mptOrnek(), on = document.getElementById('mpt-onizle'), b = document.getElementById('mpt-obas'), d;
    if (x) d = MPT.tur === 'basladi' ? mpkBasladiAlan(x.u, x.o.son, x.o) : mdPaketAlan({ u: x.u, o: x.o, p: x.o.son, hak: x.o.hak });
    else d = { ad: 'Deniz', paket: 2, tarih: 'bugün', dersler: '', katilim: '', telafi: '', odeme: '' };
    b.textContent = 'Velinin göreceği (örnek: ' + d.ad + ')'; on.textContent = mptDoldur(ta.value, d);
    let bil = MPT_ALAN[MPT.tur].map(function (a) { return a[0]; }), yanlis = (ta.value.match(/\{[^{}\n]*\}/g) || []).filter(function (s) { return bil.indexOf(s.slice(1, -1)) === -1; });
    let h = !ta.value.trim() ? 'Metin boş olamaz.' : yanlis.length ? 'Tanınmayan alan: ' + yanlis.join(', ') + '. Sil ya da aşağıdaki düğmelerden ekle.' : '';
    document.getElementById('mpt-hata').textContent = h; document.getElementById('mpt-kaydet').disabled = !!h || ta.value === mptMetin(MPT.tur);
}
function mptEkle(a) { let ta = document.getElementById('mpt-ta'); if (!ta) return; let i = ta.selectionStart, j = ta.selectionEnd, s = '{' + a + '}'; ta.value = ta.value.slice(0, i) + s + ta.value.slice(j); ta.focus(); ta.setSelectionRange(i + s.length, i + s.length); mptYaz(); }
async function mptMetinYaz(tur, deger, yazi) {
    let k = {}; k[tur] = Object.assign({ t: Date.now() }, deger);
    try { MD.mesaj = await mdMetaYaz('paket_mesaj', k); } catch (e) { showToast('Kaydedilemedi, bağlantını kontrol et.', 'error'); return; }
    delete MPT.tas[tur]; showToast(yazi, 'success'); if (document.getElementById('mpt-ta')) mptMesajCiz();
}
function mptMetinKaydet() { let ta = document.getElementById('mpt-ta'); if (ta && ta.value.trim()) return mptMetinYaz(MPT.tur, { metin: ta.value }, '💬 Mesaj metni kaydedildi'); }
function mptVarsayilan() { if (confirm('Kendi metnin silinip hazır metne dönülsün mü?')) return mptMetinYaz(MPT.tur, { sil: true }, '↺ Hazır metne dönüldü'); }

function mptCss() {
    if (document.getElementById('mpt-css')) return;
    let st = document.createElement('style'); st.id = 'mpt-css';
    st.textContent = [
        '.mpt-sek{display:flex;gap:4px;padding:8px 18px 0;border-bottom:1px solid #E4E9E7;overflow-x:auto;flex:none}.mpt-sek button{border:0;background:none;font:inherit;font-size:13.5px;font-weight:700;color:#5E716C;padding:9px 10px;border-bottom:3px solid transparent;cursor:pointer;white-space:nowrap}.mpt-sek button.aktif{color:#0F6F67;border-color:#0F8F84}',
        '.mpt-suz{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:8px}.mpt-suz button{border:1px solid #D5DEDB;background:#fff;border-radius:12px;padding:9px 12px;text-align:left;font:inherit;color:#1B2422;cursor:pointer}.mpt-suz b{display:block;font-size:21px;font-weight:800;line-height:1.1}.mpt-suz span{font-size:12.5px;color:#4B5C58}.mpt-suz button.aktif{border-color:#0F8F84;background:#E6F4F1;box-shadow:inset 0 0 0 1px #0F8F84}',
        '.mpt-l{display:grid}.mpt-s{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr) 318px;gap:12px;align-items:center;padding:10px 2px;border-bottom:1px solid #E9EEEC}.mpt-ad{border:0;background:none;text-align:left;font:inherit;color:#1B2422;cursor:pointer;padding:4px 0;min-width:0}.mpt-ad b,.mpt-ad small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mpt-ad b{font-size:14.5px}.mpt-ad small,.mpt-d small{font-size:12px;color:#5E716C}.mpt-d small{display:block;margin-top:3px}.mpt-p{font-size:13px}',
        '.mpt-nk{display:inline-flex;gap:3px;margin:0 5px;vertical-align:middle}.mpt-nk i{width:9px;height:9px;border-radius:50%;background:#DCE4E2}.mpt-nk i.d{background:#0F8F84}.mpt-dug{display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap;max-width:330px}.mpt-dug .mpk-btn{min-height:36px}.mpt-od{display:flex;gap:6px;align-items:center}.mpt-bos{padding:26px 10px;text-align:center;color:#5E716C;font-size:14px}',
        '.mpt-tur{display:flex;gap:8px;flex-wrap:wrap}.mpt-tur button,.mpt-alanlar button{border:1px solid #D5DEDB;background:#fff;color:#1B2422;border-radius:10px;padding:8px 11px;font:inherit;font-size:13px;cursor:pointer}.mpt-tur button{font-weight:700}.mpt-tur button.aktif{background:#E6F4F1;border-color:#0F8F84;color:#0F6F67}.mpt-iki{display:grid;grid-template-columns:1fr 1fr;gap:14px}.mpt-iki>div{min-width:0}',
        '.mpt-iki textarea{width:100%;box-sizing:border-box;border:1px solid #D5DEDB;border-radius:12px;padding:10px;font:inherit;font-size:14px;line-height:1.45;resize:vertical;background:#fff;color:#1B2422}.mpt-alanlar{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.mpt-alanlar small{flex-basis:100%;font-size:12px;color:#5E716C}.mpt-obas{font-size:12.5px;font-weight:700;color:#4B5C58;margin-bottom:6px}.mpt-onizle{white-space:pre-wrap;overflow-wrap:anywhere;background:#E7F6DD;border-radius:12px;padding:12px;font-size:14px;line-height:1.45;color:#1B2422}.mpt-hata{color:#B4372F;font-size:13px;font-weight:700}.mpt-hata:empty{display:none}',
        '@media(max-width:700px){.mpt-suz{grid-auto-flow:row;grid-template-columns:1fr 1fr}.mpt-s{grid-template-columns:minmax(0,1fr);gap:5px}.mpt-dug{justify-content:flex-start;max-width:none}.mpt-iki{grid-template-columns:minmax(0,1fr)}.mpt-sek{padding:6px 8px 0}.mpt-sek button{font-size:13px;padding:9px 7px}}'
    ].join('\n');
    document.head.appendChild(st);
}
