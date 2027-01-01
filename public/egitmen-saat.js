/* ⏱ Eğitmen saatleri — Milo ve Dağ Okçuluk ORTAK ekranı (v547, 2026-12-11). meg* önekli (Milo v546'dan taşındı).
   Kullanıcı (v546 sonrası): "burayı daha fazla geliştirelim, aynı şekilde Dağ Okçuluk'a da ekleyebiliriz".
   Diğer uygulamalardan (Homebase / Deputy / Jackrabbit / iClassPro): izin + "geç geleceğim / erken çıkacağım" bildirimi ve yönetici
   onayı, "bugün izinli" listesi, ay sonu puantaj onayı (onaylanan ay eğitmene kilitlenir), imzalı puantaj çıktısı, unutulan çıkışı
   uygulama açılınca sorma. Her uygulama MEG.cfg'yi kendi dosyasında doldurur (milo/milo-egitmen.js · dagsk-egitmen.js).
   Sunucu: src/routes/milo/egitmen.ts (registerEgitmenRoutes, iki önekle). */
const MEG = {
    veri: null, ay: null, basvuru: [], basvuruT: 0, saatT: 0, sorulan: {},
    cfg: { api: '/api/milo', token: () => null, ben: () => null, alan: () => null, sonra: () => {}, kulup: 'Kulüp', dosya: 'kulup' }
};
function megBen() { try { return MEG.cfg.ben() || null; } catch (e) { return null; } }
function megYon() { let b = megBen(); return !!(b && b.rol === 'yonetici'); }
function megEgitmen() { let b = megBen(); return !!(b && b.rol && b.rol !== 'yonetici'); } // rol bilinmiyorsa kısıtlama yok (sunucu zaten kapalı tutar)
function megHesapVar() { let b = megBen(); return !!(b && b.id > 0); }
function megEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function megYeni() { return new Date().toISOString().slice(0, 10) <= '2027-01-11' ? ' <span class="meg-yeni">YENİ</span>' : ''; }
const MEG_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const MEG_GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const MEG_IZ = { izin: ['🌴', 'İzin'], gec: ['⏰', 'Geç gelecek'], erken: ['🏃', 'Erken çıkacak'], rapor: ['🤒', 'Rapor'] };
const MEG_IZD = { bekliyor: ['bekliyor', 'Onay bekliyor'], tamam: ['tamam', 'Onaylandı'], red: ['red', 'Reddedildi'] };
function megTarih(iso) { let p = String(iso).split('-'); return +p[2] + ' ' + MEG_AY[+p[1] - 1].slice(0, 3); }
function megGunAd(iso) { return MEG_GUN[new Date(iso + 'T12:00:00').getDay()]; }
function megDk(s) { let p = String(s || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; }
function megSure(r) { let a = megDk(r.giris), b = megDk(r.cikis); return a != null && b != null && b > a ? b - a : 0; }
function megSureYazi(dk) { let s = Math.floor(dk / 60), d = dk % 60; return s ? s + ' sa' + (d ? ' ' + d + ' dk' : '') : d + ' dk'; }
function megAralik(z) { return z.bas === z.bit ? megTarih(z.bas) + ' ' + megGunAd(z.bas) : megTarih(z.bas) + ' – ' + megTarih(z.bit); }
function megToast(m, t) { if (typeof showToast === 'function') showToast(m, t); }
function megOnay(html, cb, evet, hayir) { if (typeof onayIste === 'function') onayIste(html, cb, evet, hayir); else if (confirm(String(html).replace(/<[^>]+>/g, ' '))) cb(); }
function megOnayKapat() { let m = document.getElementById('onay-modal'); if (m) m.style.display = 'none'; }
function megHata(e) { let m = e && e.message ? String(e.message) : ''; return m && m.length < 160 ? m : 'Kaydedilemedi — bağlantıyı kontrol et.'; }
async function megApi(yol, opts) {
    let o = Object.assign({}, opts || {}), tok = MEG.cfg.token();
    o.headers = Object.assign({ 'content-type': 'application/json' }, o.headers || {}, tok ? { 'X-Dagsk-Oturum': tok } : {});
    let res = await fetch(MEG.cfg.api + yol, o), d = {}; try { d = await res.json(); } catch (e) {}
    if (!res.ok) throw new Error((d && d.error) || ('Sunucu hatası (' + res.status + ')'));
    return d;
}

// ---------------------------------------------------------------- veri
function megAcikBugun() { let v = MEG.veri; return v ? (v.acik || []).find(r => r.tarih === v.bugun) : null; }
function megAcikEski() { let v = MEG.veri; return v ? (v.acik || []).filter(r => r.tarih !== v.bugun) : []; }
function megBekleyenIzin() { let v = MEG.veri; return v ? (v.izinler || []).filter(z => z.durum === 'bekliyor') : []; }
function megSifirla() { MEG.veri = null; MEG.ay = null; MEG.basvuru = []; MEG.basvuruT = 0; MEG.saatT = 0; }
async function megSaatYukle(zorla) {
    if (!MEG.cfg.token()) return;
    if (!zorla && Date.now() - MEG.saatT < 60000) return;
    MEG.saatT = Date.now();
    try {
        MEG.veri = await megApi('/egitmen-saat' + (MEG.ay ? '?ay=' + MEG.ay : ''));
        if (megYon() && (zorla || Date.now() - MEG.basvuruT > 60000)) { MEG.basvuruT = Date.now(); MEG.basvuru = (await megApi('/egitmen-basvurular')).basvurular || []; }
    } catch (e) { return; }
    try { MEG.cfg.sonra(); } catch (e) {}
    megCiz();
    megUnutulanSor();
}

// ---------------------------------------------------------------- 🗓 toplantılar (v670; günleri yönetici Şirket yönetimi › Toplantılar'da belirler)
// T = { h, a, c: { acik, gun (0 = pazar), saat, dk } }: h her hafta, a ayın ilk o günü, c çeyreğin ilk ayının ilk o günü. Aynı güne denk gelirse büyük olan kalır.
function megTopSonraki(T, tur, bas, serbest) {
    let t = (T || {})[tur]; if (!t || !t.acik) return null; let d = new Date(bas + 'T12:00:00');
    for (let i = 0; i < 200; i++, d.setDate(d.getDate() + 1)) {
        let ilk = d.getDate() <= 7, ay = d.getMonth(), uy = x => T[x] && T[x].acik && +T[x].gun === d.getDay() && (x === 'h' || (ilk && (x === 'a' || ay % 3 === 0)));
        if (!uy(tur) || (!serbest && ((tur === 'h' && (uy('a') || uy('c'))) || (tur === 'a' && uy('c'))))) continue;
        return d.getFullYear() + '-' + String(ay + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    return null;
}
const MEG_TOP = { h: 'Haftalık toplantı', a: 'Aylık toplantı', c: 'Çeyrek toplantısı' };
function megToplantilar() { let v = MEG.veri, T = v && v.toplanti && v.toplanti.gunler; return T ? ['h', 'a', 'c'].map(x => ({ tur: x, gun: megTopSonraki(T, x, v.bugun), saat: (T[x] || {}).saat, dk: (T[x] || {}).dk })).filter(x => x.gun).sort((x, y) => x.gun.localeCompare(y.gun)) : []; }
function megToplantiHTML(yalnizBugun) {
    let v = MEG.veri, l = megToplantilar(), k = (v && v.toplanti && v.toplanti.kararlar) || []; if (yalnizBugun) l = l.filter(x => x.gun === v.bugun); if (!l.length && (yalnizBugun || !k.length)) return '';
    let yeni = v.bugun <= '2027-01-31' ? ' <span class="meg-yeni">YENİ</span>' : '';
    return '<div class="meg-kart meg-top"><div class="meg-bas">🗓 Toplantılar' + yeni + '</div>' + (l.length ? '<div class="meg-cipler">' + l.map(x => '<span class="meg-cip">' + MEG_TOP[x.tur] + ' <b>' + (x.gun === v.bugun ? 'bugün' : megTarih(x.gun) + ' ' + megGunAd(x.gun)) + ' ' + megEsc(x.saat) + '</b> <small>' + megEsc(x.dk) + ' dk</small></span>').join('') + '</div>' : '')
        + (yalnizBugun ? '' : k.sort((x, y) => String(x.son || '9').localeCompare(String(y.son || '9'))).map(x => '<div class="meg-alt" style="margin-top:8px"><b>' + megEsc(x.kim) + ':</b> ' + megEsc(x.ne) + (x.son ? ' · ' + megTarih(x.son) : '') + '</div>').join('')) + '</div>';
}

// ---------------------------------------------------------------- tek dokunuş giriş / çıkış
async function megSaatHizli() {
    if (!megHesapVar()) return megToast('Saat girmek için kendi hesabınla gir.', 'info');
    if (!MEG.veri) await megSaatYukle(true);
    let a = megAcikBugun();
    if (a) megOnay('<b>Çıkış yapılsın mı?</b><div style="font-size:13px;opacity:.8;margin-top:6px">Bugün ' + megEsc(a.giris) + '\'de girdin. Çıkış saati şimdi olarak kaydedilir.</div>', () => megIslem({ islem: 'cikis' }, '👋 Çıkış kaydedildi'), '🚪 Çıkış yap', 'Vazgeç');
    else megIslem({ islem: 'giris' }, '✅ Giriş kaydedildi — iyi dersler!');
}
async function megIslem(govde, mesaj) {
    try { let r = await megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify(govde) }); megToast(mesaj + (r && r.saat ? ' (' + r.saat + ')' : ''), 'success'); }
    catch (e) { megToast(megHata(e), 'error'); }
    await megSaatYukle(true);
}

// ---------------------------------------------------------------- 🕘 unutulan çıkış: uygulama açılınca bir kez sorulur
function megUnutulanSor() {
    let es = megAcikEski()[0]; if (!es || MEG.sorulan[es.id]) return;
    let m = document.getElementById('onay-modal'); if (m && m.style.display === 'flex') return; // başka bir pencere açıkken araya girme
    MEG.sorulan[es.id] = 1;
    megOnay('<div style="text-align:left"><b>🕘 Çıkışı unuttun mu?</b><div class="meg-alt" style="margin-top:6px">' + megTarih(es.tarih) + ' ' + megGunAd(es.tarih) + ' günü <b>' + megEsc(es.giris) + '</b>\'de giriş yaptın ama çıkış yok. Kaçta çıktın?</div>'
        + '<div class="meg-form"><label class="meg-lab">Çıkış saati<input type="time" id="meg-u-cikis" class="meg-inp" value=""></label></div></div>',
        async () => {
            let c = (document.getElementById('meg-u-cikis') || {}).value || '';
            if (!c) return megToast('Saat seçmedin — Saatlerim ekranından da yazabilirsin.', 'info');
            try { await megApi('/egitmen-saat/' + es.id, { method: 'PUT', body: JSON.stringify({ tarih: es.tarih, giris: es.giris, cikis: c, not: es.not_metin || '' }) }); megToast('💾 Çıkış kaydedildi', 'success'); }
            catch (e) { megToast(megHata(e), 'error'); }
            megSaatYukle(true);
        }, '💾 Kaydet', 'Sonra');
}

// ---------------------------------------------------------------- başvurular (yönetici)
function megBasvuruHTML() {
    return '<div class="meg-kart meg-basvuru"><div class="meg-bas">🧑‍🏫 Yeni eğitmen başvurusu (' + MEG.basvuru.length + ')' + megYeni() + '</div>'
        + MEG.basvuru.map(b => '<div class="meg-bsat"><span><b>' + megEsc(b.ad) + '</b><small>' + megEsc(b.telefon || '') + ' · ' + new Date(b.olusturma).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + '</small></span>'
            + '<span class="meg-bdug"><button class="meg-btn ana" onclick="megBasvuruKarar(' + b.id + ', true)">✓ Onayla</button><button class="meg-btn" onclick="megBasvuruKarar(' + b.id + ', false)">Reddet</button></span></div>').join('')
        + '<div class="meg-alt">Onaylanan eğitmen yoklama, sporcu kartları ve programı görür/düzeltir; aidat ve ücretleri göremez.</div></div>';
}
async function megBasvuruKarar(id, onay) {
    let b = MEG.basvuru.find(x => x.id === id); if (!b) return;
    let yap = async () => {
        try { await megApi('/egitmen-basvurular/' + id, { method: 'POST', body: JSON.stringify({ onay }) }); megToast(onay ? '✅ ' + b.ad + ' artık giriş yapabilir' : 'Başvuru silindi', 'success'); }
        catch (e) { megToast(megHata(e), 'error'); }
        MEG.basvuruT = 0; await megSaatYukle(true);
    };
    if (onay) yap(); else megOnay('<b>' + megEsc(b.ad) + '</b> başvurusu silinsin mi?', yap, 'Sil', 'Vazgeç');
}

// ---------------------------------------------------------------- 🌴 izin / geç / erken / rapor
function megIzinHTML(z, yon) {
    let t = MEG_IZ[z.tur] || ['📝', z.tur], d = MEG_IZD[z.durum] || ['', z.durum];
    let dug = '';
    if (yon && z.durum === 'bekliyor') dug = '<button class="meg-btn ana" onclick="megIzinKarar(' + z.id + ',\'tamam\')">✓ Onayla</button><button class="meg-btn" onclick="megIzinKarar(' + z.id + ',\'red\')">Reddet</button>';
    else if (yon || z.durum === 'bekliyor' || z.bit >= (MEG.veri ? MEG.veri.bugun : '')) dug = '<button class="meg-btn" onclick="megIzinSil(' + z.id + ')" aria-label="Sil">🗑</button>';
    return '<div class="meg-bsat meg-izin"><span><b>' + t[0] + ' ' + (yon ? megEsc(z.ad) + ' · ' : '') + t[1] + '</b> <span class="meg-durum ' + d[0] + '">' + d[1] + '</span><small>' + megAralik(z) + (z.neden ? ' · ' + megEsc(z.neden) : '') + (z.karar_veren && z.durum !== 'bekliyor' ? ' · ' + megEsc(z.karar_veren) : '') + '</small></span><span class="meg-bdug">' + dug + '</span></div>';
}
function megIzinAc() {
    if (!megHesapVar()) return megToast('İzin bildirmek için kendi hesabınla gir.', 'info');
    let v = MEG.veri || {}, yon = megYon(), bugun = v.bugun || new Date().toISOString().slice(0, 10);
    let kisi = yon ? '<label class="meg-lab">Eğitmen<select id="meg-i-kisi" class="meg-inp">' + (v.egitmenler || []).map(k => '<option value="' + k.id + '"' + (v.ben && k.id === v.ben.id ? ' selected' : '') + '>' + megEsc(k.ad) + '</option>').join('') + '</select></label>' : '';
    megOnay('<div style="text-align:left"><b>🌴 İzin / mazeret bildir</b><div class="meg-alt" style="margin-top:4px">' + (yon ? 'Senin girdiğin bildirim doğrudan onaylı olur.' : 'Yönetici onaylayınca sana da burada görünür.') + '</div><div class="meg-form">' + kisi
        + '<div class="meg-turler" role="radiogroup">' + Object.keys(MEG_IZ).map((k, i) => '<label class="meg-tur"><input type="radio" name="meg-i-tur" value="' + k + '"' + (i ? '' : ' checked') + ' onchange="megIzinTurDegis()"><span>' + MEG_IZ[k][0] + ' ' + (k === 'gec' ? 'Geç geleceğim' : k === 'erken' ? 'Erken çıkacağım' : MEG_IZ[k][1]) + '</span></label>').join('') + '</div>'
        + '<div class="meg-iki"><label class="meg-lab">Başlangıç<input type="date" id="meg-i-bas" class="meg-inp" value="' + bugun + '"></label><label class="meg-lab" id="meg-i-bit-lab">Bitiş<input type="date" id="meg-i-bit" class="meg-inp" value="' + bugun + '"></label></div>'
        + '<label class="meg-lab"><span id="meg-i-neden-et">Açıklama (isteğe bağlı)</span><input id="meg-i-neden" class="meg-inp" maxlength="200" placeholder="ör. aile ziyareti"></label></div></div>',
        megIzinKaydet, '📨 Gönder', 'Vazgeç');
}
function megIzinTurDegis() {
    let t = (document.querySelector('input[name="meg-i-tur"]:checked') || {}).value, saatli = t === 'gec' || t === 'erken';
    let b = document.getElementById('meg-i-bit-lab'); if (b) b.style.display = saatli ? 'none' : '';
    let e = document.getElementById('meg-i-neden-et'), n = document.getElementById('meg-i-neden');
    if (e) e.textContent = saatli ? (t === 'gec' ? 'Kaçta gelirsin? (zorunlu)' : 'Kaçta çıkarsın? (zorunlu)') : 'Açıklama (isteğe bağlı)';
    if (n) n.placeholder = saatli ? 'ör. 18:30, trafik' : 'ör. aile ziyareti';
}
async function megIzinKaydet() {
    let v = x => (document.getElementById(x) || {}).value || '', tur = (document.querySelector('input[name="meg-i-tur"]:checked') || {}).value || 'izin';
    let k = document.getElementById('meg-i-kisi'), g = { tur, bas: v('meg-i-bas'), bit: tur === 'gec' || tur === 'erken' ? v('meg-i-bas') : v('meg-i-bit'), neden: v('meg-i-neden'), kullaniciId: k ? +k.value : undefined };
    try { let r = await megApi('/egitmen-izin', { method: 'POST', body: JSON.stringify(g) }); megToast(r.durum === 'tamam' ? '✅ Kaydedildi' : '📨 Gönderildi — yönetici onaylayınca görünecek', 'success'); }
    catch (e) { megToast(megHata(e), 'error'); }
    megSaatYukle(true);
}
async function megIzinKarar(id, karar) {
    try { await megApi('/egitmen-izin/' + id, { method: 'POST', body: JSON.stringify({ karar }) }); megToast(karar === 'tamam' ? '✅ Onaylandı' : 'Reddedildi', 'success'); }
    catch (e) { megToast(megHata(e), 'error'); }
    megSaatYukle(true);
}
function megIzinSil(id) {
    megOnay('Bu bildirim silinsin mi?', async () => { try { await megApi('/egitmen-izin/' + id, { method: 'DELETE' }); megToast('Silindi', 'success'); } catch (e) { megToast(megHata(e), 'error'); } megSaatYukle(true); }, 'Sil', 'Vazgeç');
}

// ---------------------------------------------------------------- ✅ ay onayı (yönetici)
function megOnayBul(kid) { let v = MEG.veri; return v ? (v.onaylar || []).find(o => o.kullanici_id === kid) : null; }
function megAyOnayla(kid, onay) {
    let v = MEG.veri; if (!v) return;
    let ad = ((v.egitmenler || []).find(k => k.id === kid) || (v.kayitlar || []).find(r => r.kullanici_id === kid) || {}).ad || '';
    let ayY = MEG_AY[+v.ay.slice(5) - 1] + ' ' + v.ay.slice(0, 4);
    megOnay(onay ? '<b>' + megEsc(ad) + ' · ' + ayY + '</b> saatleri onaylansın mı?<div class="meg-alt" style="margin-top:6px">Onaydan sonra eğitmen bu ayın kayıtlarını değiştiremez; sen değiştirebilirsin, onayı da kaldırabilirsin.</div>' : '<b>' + megEsc(ad) + ' · ' + ayY + '</b> onayı kaldırılsın mı?',
        async () => { try { await megApi('/egitmen-saat-onay', { method: 'POST', body: JSON.stringify({ ay: v.ay, kullaniciId: kid, onay }) }); megToast(onay ? '✅ Ay onaylandı' : 'Onay kaldırıldı', 'success'); } catch (e) { megToast(megHata(e), 'error'); } megSaatYukle(true); },
        onay ? '✅ Onayla' : 'Kaldır', 'Vazgeç');
}

// ---------------------------------------------------------------- ⏱ Saatler ekranı
function megAyKaydir(f) {
    let v = MEG.veri, ay = MEG.ay || (v ? v.ay : null); if (!ay) return;
    let d = new Date(ay + '-15T12:00:00'); d.setMonth(d.getMonth() + f);
    let yeni = d.toISOString().slice(0, 7); if (v && yeni > v.bugun.slice(0, 7)) return;
    MEG.ay = yeni; megSaatYukle(true);
}
function megOzet(kay) {
    let ozet = {};
    kay.forEach(r => { let o = ozet[r.kullanici_id] = ozet[r.kullanici_id] || { id: r.kullanici_id, ad: r.ad, dk: 0, gun: {}, acik: 0 }; o.dk += megSure(r); o.gun[r.tarih] = 1; if (!r.cikis) o.acik++; });
    return ozet;
}
function megCiz() {
    let alan = MEG.cfg.alan(), v = MEG.veri; if (!alan) return;
    if (!v) { alan.innerHTML = '<div class="meg-bos">Saatler yüklenemedi — bağlantıyı kontrol et.</div>'; return; }
    let yon = megYon(), ay = v.ay, a = megAcikBugun(), kay = v.kayitlar || [], hesap = megHesapVar();
    let ozet = megOzet(kay), ben = ozet[v.ben.id] || { dk: 0, gun: {}, acik: 0 };
    let ust = '<div class="meg-ust"><div><div class="meg-baslik">⏱ ' + (yon ? 'Eğitmen Saatleri' : 'Saatlerim') + megYeni() + '</div><div class="meg-alt">Giriş-çıkış saatleri, izinler · unuttuysan elle ekle ya da düzelt' + (yon ? ' · herkesi sen düzeltir, ayı sen onaylarsın' : '') + '</div></div>'
        + '<div class="meg-ay"><button class="meg-btn" aria-label="Önceki ay" onclick="megAyKaydir(-1)">‹</button><b>' + MEG_AY[+ay.slice(5) - 1] + ' ' + ay.slice(0, 4) + '</b><button class="meg-btn" aria-label="Sonraki ay" onclick="megAyKaydir(1)"' + (ay >= v.bugun.slice(0, 7) ? ' disabled' : '') + '>›</button></div></div>';
    let saatKart = hesap ? '<div class="meg-kart meg-saat' + (a ? ' icerde' : '') + '"><div><div class="meg-buyuk">' + (a ? '🟢 Salondasın' : '⏱ Bugün giriş yapılmadı') + '</div><div class="meg-alt">' + (a ? megTarih(a.tarih) + ' · ' + megEsc(a.giris) + '\'den beri' : 'Salona gelince tek dokunuş: Giriş yap') + '</div></div>'
        + '<div class="meg-dug"><button class="meg-btn buyuk ikincil" onclick="megIzinAc()">🌴 İzin bildir</button><button class="meg-btn ana buyuk" onclick="megSaatHizli()">' + (a ? '🚪 Çıkış yap' : '✅ Giriş yap') + '</button></div></div>' : '<div class="meg-uyari">Ortak eski PIN\'le girildi — saat girmek için kendi hesabınla gir.</div>';
    let izinli = v.bugunIzinli || [];
    let salon = (v.salonda || []).length || izinli.length ? '<div class="meg-kart"><div class="meg-bas">🏠 Bugün</div><div class="meg-cipler">' + (v.salonda || []).map(s => '<span class="meg-cip">🟢 ' + megEsc(s.ad) + ' <small>' + megEsc(s.giris) + '</small></span>').join('')
        + izinli.map(z => '<span class="meg-cip izinli">' + (MEG_IZ[z.tur] || ['📝'])[0] + ' ' + megEsc(z.ad) + ' <small>' + (MEG_IZ[z.tur] || ['', z.tur])[1].toLocaleLowerCase('tr-TR') + (z.neden && (z.tur === 'gec' || z.tur === 'erken') ? ' · ' + megEsc(z.neden) : '') + '</small></span>').join('') + '</div></div>' : '';
    let es = megAcikEski(), uyari = es.length ? '<div class="meg-uyari">⚠️ ' + es.map(r => '<b>' + megTarih(r.tarih) + '</b> (' + megEsc(r.giris) + ') <button class="meg-btn" onclick="megDuzenle(' + r.id + ')">Çıkışı yaz</button>').join(' · ') + '</div>' : '';
    let bekIzin = megBekleyenIzin();
    let izinKart = yon && bekIzin.length ? '<div class="meg-kart meg-basvuru"><div class="meg-bas">🌴 Onay bekleyen izin / mazeret (' + bekIzin.length + ')' + megYeni() + '</div>' + bekIzin.map(z => megIzinHTML(z, true)).join('') + '</div>' : '';
    let digerIzin = (v.izinler || []).filter(z => !(yon && z.durum === 'bekliyor'));
    let izinListe = digerIzin.length ? '<div class="meg-kart"><div class="meg-bas">🌴 İzinler' + (yon ? '' : ' ve bildirimlerim') + '</div>' + digerIzin.map(z => megIzinHTML(z, yon)).join('') + '</div>' : '';
    let sayilar;
    if (yon) {
        let kisiler = (v.egitmenler || []).map(k => ozet[k.id] || { id: k.id, ad: k.ad, dk: 0, gun: {}, acik: 0 });
        Object.keys(ozet).forEach(k => { if (!kisiler.some(x => x.id === +k)) kisiler.push(ozet[k]); });
        kisiler = kisiler.filter(o => o.dk || o.acik || Object.keys(o.gun).length || megOnayBul(o.id));
        sayilar = '<div class="meg-kart"><div class="meg-bas">👥 Bu ay · puantaj</div><div class="meg-tablo-kap"><table class="meg-tablo"><thead><tr><th>Eğitmen</th><th>Gün</th><th>Toplam</th><th>Durum</th></tr></thead><tbody>'
            + (kisiler.length ? kisiler.sort((x, y) => y.dk - x.dk).map(o => { let on = megOnayBul(o.id); return '<tr><td><b>' + megEsc(o.ad) + '</b></td><td>' + Object.keys(o.gun).length + '</td><td>' + megSureYazi(o.dk) + '</td><td>'
                + (o.acik ? '<span class="meg-rozet">' + o.acik + ' çıkışsız</span> ' : '')
                + (on ? '<span class="meg-durum tamam" title="' + megEsc(on.onaylayan || '') + '">✅ Onaylı</span> <button class="meg-btn kucuk" onclick="megAyOnayla(' + o.id + ', false)">Kaldır</button>' : (o.acik ? '' : '<button class="meg-btn kucuk ana" onclick="megAyOnayla(' + o.id + ', true)">Ayı onayla</button>'))
                + '</td></tr>'; }).join('') : '<tr><td colspan="4" class="meg-alt">Bu ay kayıt yok.</td></tr>')
            + '</tbody></table></div><div class="meg-dug"><button class="meg-btn" onclick="megCsv()">⬇ Excel (CSV)</button><button class="meg-btn" onclick="megYazdir()">🖨 Yazdır / PDF</button></div></div>';
    } else {
        let on = megOnayBul(v.ben.id);
        sayilar = '<div class="meg-sayilar"><div><b>' + Object.keys(ben.gun).length + '</b><small>gün</small></div><div><b>' + megSureYazi(ben.dk) + '</b><small>toplam</small></div><div><b>' + (Object.keys(ben.gun).length ? megSureYazi(Math.round(ben.dk / Object.keys(ben.gun).length)) : '–') + '</b><small>günlük ort.</small></div></div>'
            + (on ? '<div class="meg-onayli">✅ Bu ay <b>' + megEsc(on.onaylayan || 'yönetici') + '</b> tarafından onaylandı — kayıtlar kilitli.</div>' : '');
    }
    let kilitli = !yon && !!megOnayBul(v.ben.id);
    let satirlar = kay.map(r => '<div class="meg-sat' + (r.cikis ? '' : ' acik') + '"><span class="meg-gun"><b>' + megTarih(r.tarih) + '</b><small>' + megGunAd(r.tarih) + '</small></span>'
        + '<span class="meg-icerik">' + (yon ? '<b>' + megEsc(r.ad) + '</b> · ' : '') + megEsc(r.giris) + ' – ' + (r.cikis ? megEsc(r.cikis) : '<i>çıkış yok</i>') + (r.cikis ? ' <small>(' + megSureYazi(megSure(r)) + ')</small>' : '') + (r.elle ? ' <small class="meg-elle" title="' + megEsc(r.guncelleyen ? 'düzelten: ' + r.guncelleyen : 'elle') + '">✏️' + (yon && r.guncelleyen ? ' ' + megEsc(r.guncelleyen) : '') + '</small>' : '') + (r.not_metin ? '<small class="meg-not">' + megEsc(r.not_metin) + '</small>' : '') + '</span>'
        + (kilitli ? '<span class="meg-kilit" title="Ay onaylandı">🔒</span>' : '<button class="meg-btn" onclick="megDuzenle(' + r.id + ')" aria-label="Düzenle">Düzenle</button>') + '</div>').join('');
    alan.innerHTML = '<div class="meg">' + ust + uyari + saatKart + megToplantiHTML() + salon + (yon && MEG.basvuru.length ? megBasvuruHTML() : '') + izinKart + sayilar
        + '<div class="meg-kart"><div class="meg-bas meg-bas-sat">📋 Kayıtlar' + (kilitli ? '' : '<button class="meg-btn" onclick="megDuzenle(null)">＋ Elle ekle</button>') + '</div>' + (satirlar || '<div class="meg-alt">Bu ay kayıt yok.</div>') + '</div>'
        + izinListe + (yon ? '' : '<div class="meg-dug"><button class="meg-btn" onclick="megYazdir()">🖨 Puantajımı yazdır</button></div>') + '</div>';
}
function megDuzenle(id) {
    let v = MEG.veri, r = id ? (v.kayitlar || []).concat(v.acik || []).find(x => x.id === id) : null, yon = megYon();
    let kisiSec = !r && yon ? '<label class="meg-lab">Eğitmen<select id="meg-d-kisi" class="meg-inp">' + (v.egitmenler || []).map(k => '<option value="' + k.id + '"' + (k.id === v.ben.id ? ' selected' : '') + '>' + megEsc(k.ad) + '</option>').join('') + '</select></label>' : '';
    megOnay('<div style="text-align:left"><b>' + (r ? '✏️ Saati düzelt' + (yon ? ' · ' + megEsc(r.ad) : '') : '＋ Elle saat ekle') + '</b><div class="meg-form">' + kisiSec
        + '<label class="meg-lab">Tarih<input type="date" id="meg-d-tarih" class="meg-inp" max="' + v.bugun + '" value="' + (r ? r.tarih : v.bugun) + '"></label>'
        + '<div class="meg-iki"><label class="meg-lab">Giriş<input type="time" id="meg-d-giris" class="meg-inp" value="' + (r ? r.giris : '') + '"></label><label class="meg-lab">Çıkış<input type="time" id="meg-d-cikis" class="meg-inp" value="' + (r && r.cikis ? r.cikis : '') + '"></label></div>'
        + '<label class="meg-lab">Not (isteğe bağlı)<input id="meg-d-not" class="meg-inp" maxlength="200" value="' + megEsc(r && r.not_metin ? r.not_metin : '') + '" placeholder="ör. yarışma, telafi dersi"></label>'
        + (r ? '<button class="meg-btn sil" onclick="megSil(' + r.id + ')">🗑 Bu kaydı sil</button>' : '') + '</div></div>',
        () => megDuzenKaydet(r ? r.id : null), '💾 Kaydet', 'Vazgeç');
}
async function megDuzenKaydet(id) {
    let v = x => (document.getElementById(x) || {}).value || '', g = { tarih: v('meg-d-tarih'), giris: v('meg-d-giris'), cikis: v('meg-d-cikis') || null, not: v('meg-d-not') };
    try {
        if (id) await megApi('/egitmen-saat/' + id, { method: 'PUT', body: JSON.stringify(g) });
        else { let k = document.getElementById('meg-d-kisi'); await megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify(Object.assign({ islem: 'elle', kullaniciId: k ? +k.value : undefined }, g)) }); }
        megToast('💾 Kaydedildi', 'success');
    } catch (e) { megToast(megHata(e), 'error'); }
    megSaatYukle(true);
}
function megSil(id) {
    megOnayKapat();
    megOnay('Bu saat kaydı silinsin mi?', async () => { try { await megApi('/egitmen-saat/' + id, { method: 'DELETE' }); megToast('Silindi', 'success'); } catch (e) { megToast(megHata(e), 'error'); } megSaatYukle(true); }, 'Sil', 'Vazgeç');
}
function megCsv() {
    let v = MEG.veri; if (!v) return;
    let s = 'Eğitmen;Tarih;Giriş;Çıkış;Süre (dk);Not\n' + (v.kayitlar || []).slice().reverse().map(r => [r.ad, r.tarih, r.giris, r.cikis || '', megSure(r), (r.not_metin || '').replace(/;/g, ',')].join(';')).join('\n');
    let a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['﻿' + s], { type: 'text/csv;charset=utf-8' })); a.download = MEG.cfg.dosya + '-egitmen-saatleri-' + v.ay + '.csv'; a.click();
}
// 🖨 imzalı puantaj: her eğitmen ayrı sayfa (yönetici hepsini, eğitmen kendininkini)
function megYazdir() {
    let v = MEG.veri; if (!v) return;
    let ayY = MEG_AY[+v.ay.slice(5) - 1] + ' ' + v.ay.slice(0, 4), ozet = megOzet(v.kayitlar || []);
    let kisiler = Object.keys(ozet).map(k => ozet[k]).sort((x, y) => x.ad.localeCompare(y.ad, 'tr'));
    if (!kisiler.length) return megToast('Bu ay yazdırılacak kayıt yok.', 'info');
    let sayfa = kisiler.map(o => {
        let rs = (v.kayitlar || []).filter(r => r.kullanici_id === o.id).slice().reverse(), on = megOnayBul(o.id);
        let iz = (v.izinler || []).filter(z => z.kullanici_id === o.id && z.durum !== 'red' && z.bit >= v.ay + '-01' && z.bas <= v.ay + '-31');
        return '<section><h1>' + megEsc(MEG.cfg.kulup) + ' — Eğitmen Puantajı</h1><h2>' + megEsc(o.ad) + ' · ' + ayY + '</h2>'
            + '<table><thead><tr><th>Tarih</th><th>Gün</th><th>Giriş</th><th>Çıkış</th><th>Süre</th><th>Not</th></tr></thead><tbody>'
            + rs.map(r => '<tr><td>' + r.tarih.split('-').reverse().join('.') + '</td><td>' + megGunAd(r.tarih) + '</td><td>' + megEsc(r.giris) + '</td><td>' + megEsc(r.cikis || '—') + '</td><td>' + (r.cikis ? megSureYazi(megSure(r)) : '') + '</td><td>' + megEsc(r.not_metin || '') + (r.elle ? ' ✎' : '') + '</td></tr>').join('')
            + '</tbody><tfoot><tr><td colspan="4"><b>Toplam · ' + Object.keys(o.gun).length + ' gün</b></td><td colspan="2"><b>' + megSureYazi(o.dk) + '</b></td></tr></tfoot></table>'
            + (iz.length ? '<p class="iz"><b>İzin / mazeret:</b> ' + iz.map(z => (MEG_IZ[z.tur] || ['', z.tur])[1] + ' ' + megAralik(z) + (z.durum === 'bekliyor' ? ' (onay bekliyor)' : '')).join(' · ') + '</p>' : '')
            + '<p class="on">' + (on ? 'Onay: ' + megEsc(on.onaylayan || '') + ' · ' + new Date(on.zaman).toLocaleDateString('tr-TR') : 'Henüz onaylanmadı') + ' · ✎ elle girilen/düzeltilen kayıt</p>'
            + '<div class="imza"><div>Eğitmen<br><br>…………………………</div><div>Yönetici<br><br>…………………………</div></div></section>';
    }).join('');
    let w = window.open('', '_blank'); if (!w) return megToast('Yazdırma penceresi açılamadı (açılır pencere engelli olabilir).', 'error');
    w.document.write('<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><title>Puantaj ' + v.ay + '</title><style>body{font-family:system-ui,Segoe UI,Arial,sans-serif;color:#111;margin:24px}section{page-break-after:always}section:last-child{page-break-after:auto}h1{font-size:14px;color:#555;margin:0}h2{font-size:22px;margin:4px 0 14px}table{width:100%;border-collapse:collapse;font-size:13px}th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}th{background:#f3f4f6}tfoot td{background:#f9fafb}.iz,.on{font-size:12.5px;color:#444}.imza{display:flex;justify-content:space-between;margin-top:48px;font-size:13px}.imza div{width:40%;text-align:center}</style></head><body>' + sayfa + '<script>setTimeout(function(){print()},300)<\/script></body></html>');
    w.document.close();
}

(function () {
    let st = document.createElement('style'); st.id = 'meg-css';
    // renkler: uygulama --eg-* verirse onlar (Dağ), yoksa Milo'nun --milo-* değişkenleri
    let V = '--c:var(--eg-card,var(--milo-card,#fff));--c2:var(--eg-raised,var(--milo-card-raised,var(--eg-card,var(--milo-card,#f6f7f9))));--ink:var(--eg-ink,var(--milo-ink,#111));--dim:var(--eg-dim,var(--milo-ink-dim,#667));--line:var(--eg-line,var(--milo-line,#e5e7eb));--ana:var(--eg-ana,var(--milo-teal,#0d9488));';
    st.textContent = [
        '.meg,.meg-genel,.meg-form,#onay-modal .meg-alt,.meg-dag-serit,#deg-ekran{' + V + '}',
        '.meg{display:flex;flex-direction:column;gap:12px;max-width:900px;margin:0 auto;color:var(--ink)}.meg-ust{display:flex;justify-content:space-between;align-items:flex-end;gap:10px;flex-wrap:wrap}.meg-baslik{font-size:22px;font-weight:800}',
        '.meg-alt{font-size:12.5px;color:var(--dim);line-height:1.45}.meg-ay{display:flex;align-items:center;gap:8px}.meg-ay b{min-width:110px;text-align:center}.meg-bos{padding:30px;text-align:center;color:var(--dim)}',
        '.meg-kart{background:var(--c);border:1px solid var(--line);border-radius:16px;padding:14px;display:flex;flex-direction:column;gap:10px}.meg-bas{font-weight:800;font-size:14px}.meg-bas-sat{display:flex;justify-content:space-between;align-items:center;gap:8px}',
        '.meg-saat{flex-direction:row;justify-content:space-between;align-items:center;flex-wrap:wrap}.meg-saat.icerde{border-color:#22c55e;background:color-mix(in srgb,#22c55e 8%,var(--c))}.meg-buyuk{font-size:18px;font-weight:800}',
        '.meg-btn{min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--c2);color:var(--ink);font-weight:700;font-size:13px;cursor:pointer;font-family:inherit}.meg-btn:disabled{opacity:.4}.meg-btn.kucuk{min-height:32px;padding:0 10px;font-size:12px}',
        '.meg-btn.ana{background:var(--ana);border-color:transparent;color:#fff}.meg-btn.buyuk{min-height:52px;font-size:16px;padding:0 22px}.meg-btn.buyuk.ikincil{font-size:14px;padding:0 16px}.meg-btn.sil{color:#dc2626;margin-top:4px}',
        '.meg-uyari{padding:10px 14px;border-radius:12px;background:#fef3c7;color:#92400e;font-size:13px;display:flex;flex-wrap:wrap;gap:8px;align-items:center}.meg-uyari .meg-btn{background:#fff;color:#92400e;border-color:#f3d48a}',
        '.meg-onayli{padding:10px 14px;border-radius:12px;background:#dcfce7;color:#166534;font-size:13px}',
        '.meg-cipler{display:flex;flex-wrap:wrap;gap:6px}.meg-cip{padding:6px 10px;border-radius:999px;background:color-mix(in srgb,#22c55e 12%,var(--c));font-size:13px;font-weight:700}.meg-cip.izinli{background:color-mix(in srgb,#f59e0b 14%,var(--c))}.meg-cip small{opacity:.7;font-weight:600}',
        '.meg-sayilar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.meg-sayilar>div{background:var(--c);border:1px solid var(--line);border-radius:14px;padding:12px;display:flex;flex-direction:column;align-items:center}.meg-sayilar b{font-size:18px}.meg-sayilar small{font-size:11.5px;color:var(--dim)}',
        '.meg-tablo-kap{overflow-x:auto}.meg-tablo{width:100%;border-collapse:collapse;font-size:13px}.meg-tablo th{text-align:left;font-size:11px;color:var(--dim);padding:6px}.meg-tablo td{padding:8px 6px;border-top:1px solid var(--line);vertical-align:middle}.meg-rozet{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:#fef3c7;color:#92400e;white-space:nowrap}',
        '.meg-durum{font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;white-space:nowrap;vertical-align:middle}.meg-durum.bekliyor{background:#fef3c7;color:#92400e}.meg-durum.tamam{background:#dcfce7;color:#166534}.meg-durum.red{background:#fee2e2;color:#991b1b}',
        '.meg-dug{display:flex;gap:8px;flex-wrap:wrap;align-items:center}',
        '.meg-sat{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--line)}.meg-sat.acik .meg-icerik i{color:#b45309;font-weight:700}.meg-gun{display:flex;flex-direction:column;min-width:52px}.meg-gun small{font-size:11px;color:var(--dim)}.meg-kilit{opacity:.6;padding:0 8px}',
        '.meg-icerik{flex:1;min-width:0;font-size:14px}.meg-icerik small{color:var(--dim)}.meg-not{display:block}',
        '.meg-form{display:flex;flex-direction:column;gap:8px;margin-top:10px;color:var(--ink)}.meg-lab{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:12px;font-weight:700;color:var(--dim)}.meg-iki{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
        '.meg-inp{width:100%;box-sizing:border-box;min-height:44px;padding:8px 12px;border-radius:10px;border:1px solid var(--line);background:var(--c2);color:var(--ink);font:inherit;font-size:15px;margin:0}',
        '.meg-turler{display:grid;grid-template-columns:1fr 1fr;gap:6px}.meg-tur{display:flex}.meg-tur input{position:absolute;opacity:0;pointer-events:none}.meg-tur span{flex:1;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--c2);font-size:13px;font-weight:700;cursor:pointer;text-align:center}.meg-tur input:checked+span{border-color:var(--ana);background:color-mix(in srgb,var(--ana) 16%,var(--c2))}.meg-tur input:focus-visible+span{outline:2px solid var(--ana)}',
        '.meg-genel{display:flex;flex-direction:column;gap:10px;max-width:1200px;margin:0 auto 12px}.meg-bsat{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--line)}.meg-bsat small{display:block;font-size:12px;color:var(--dim);margin-top:2px}.meg-bdug{display:flex;gap:6px}',
        '.meg-yeni{font-size:10px;font-weight:800;padding:2px 6px;border-radius:999px;background:#22c55e;color:#fff;vertical-align:middle}',
        '@media (max-width:520px){.meg-saat .meg-dug{width:100%}.meg-saat .meg-btn.buyuk{flex:1}.meg-tablo td .meg-btn{margin-top:4px}}'
    ].join('\n');
    document.head.appendChild(st);
})();

// ---------------------------------------------------------------- 🧑‍🏫 Eğitmenler ekranı, kartlar (v573 DAĞ, v692'den beri Milo ile ortak)
const DEG = { filtre: null };
// Kulübe özgü yerler; Milo kendi değerlerini milo-para.js'te yazar
const DGK = { alan: 'yonetici-liste', paraYukle: () => yonParaYukle(), ekle: "yoneticiSekme('kisiler'); setTimeout(function(){ if (typeof psEkle === 'function') psEkle('egitmen'); }, 700)", sifre: p => "psGirAc('" + megEsc(p.id) + "')",
    alt: () => '<div class="dgy-link"><button class="meg-btn" onclick="yoneticiSekme(\'kisiler\')">Kadro, misafirler ve belgeler ›</button><button class="meg-btn" onclick="if (typeof PS !== \'undefined\') PS.sekme=\'para\'; else window._psIlkSekme=\'para\'; yoneticiSekme(\'kisiler\')">Ödemeler ve bordro (PIN) ›</button></div>' };
function degEgitmenlerAktif() { let ym = document.getElementById('yonetici-modal'); return typeof yoneticiSekmeAktif !== 'undefined' && yoneticiSekmeAktif === 'egitmenler' && !!document.getElementById(DGK.alan) && !(ym && ym.style.display === 'none'); }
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
    let alan = document.getElementById(DGK.alan); if (!alan) return;
    let paraAcik = typeof _aidatKilitAcikMi !== 'undefined' && _aidatKilitAcikMi && !paraGizliMi(); // v652: ödenen toplam yalnız PIN + göz açıkken
    if (paraAcik && (typeof PR === 'undefined' || !PR.gider)) DGK.paraYukle().then(() => prYukle()).then(() => { if (degEgitmenlerAktif()) degEgitmenlerCiz(); }, () => {});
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
        + '<button class="meg-btn" onclick="' + DGK.ekle + '">＋ Eğitmen ekle</button>'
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
            + '<div class="dgy-dug"><button class="meg-btn" onclick="degKayitGoster(' + o.id + ')">' + (DEG.filtre === o.id ? 'Herkesin kayıtları' : 'Kayıtları') + '</button><button class="meg-btn" onclick="degProfil(' + JSON.stringify(String(o.ad)).replace(/"/g, '&quot;') + ')">Profil</button>' + (p ? '<button class="meg-btn" onclick="' + DGK.sifre(p) + '">Şifre</button>' : '')
            + (on ? '<button class="meg-btn" onclick="megAyOnayla(' + o.id + ', false)" title="Onayı kaldır">Onayı kaldır</button>' : (!o.acik && (o.dk || gunN) ? '<button class="meg-btn" onclick="megAyOnayla(' + o.id + ', true)">Ayı onayla</button>' : '')) + '</div></article>';
    };
    let kartlar = kisiler.length ? '<div class="dgy-kartlar">' + kisiler.sort((x, y) => y.dk - x.dk || String(x.ad).localeCompare(String(y.ad), 'tr')).map(kart).join('') + '</div>' : '<div class="meg-bos">Henüz eğitmen hesabı yok. Eğitmenler giriş ekranında “Kendini kaydet” ile başvurur; başvuru burada onaya düşer.</div>';
    // kadroda olup giriş hesabı olmayanlar da burada (ödeme ve profil için)
    let hesapli = kisiler.map(o => (degPersonel(o.ad) || {}).id), hesapsiz = typeof psListe === 'function' ? psListe().filter(p => psB(p.id).durum !== 'ayrildi' && !hesapli.includes(p.id)) : [];
    if (hesapsiz.length) kartlar = (kisiler.length ? kartlar.replace(/<\/div>$/, '') : '<div class="dgy-kartlar">') + hesapsiz.sort((x, y) => x.ad.localeCompare(y.ad, 'tr')).map(p => '<article class="dgy-kart"><div class="dgy-kbas"><span class="dgy-av">' + megEsc(psBas(p.ad)) + '</span><span class="dgy-kad"><b>' + megEsc(p.ad) + '</b><small class="soluk">Kadroda, giriş hesabı yok</small></span></div>' + degParaHTML(p, paraAcik) + '<div class="dgy-dug"><button class="meg-btn" onclick="psProfilAc(\'' + megEsc(p.id) + '\')">Profil</button><button class="meg-btn" onclick="' + DGK.sifre(p) + '">Hesap aç</button></div></article>').join('') + '</div>';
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
        + DGK.alt();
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

