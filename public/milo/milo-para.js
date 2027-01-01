/* 💰 MILO, DAĞ İLE AYNI PARA VE BUGÜN (v692, 2027-01-01). Kullanıcı: "Milo'yu görünüm ve içerik olarak Dağ'la aynı seviyeye getir,
   iki uygulama birlikte gitsin." Ekranların çizimi ortak dosyada: /dagsk-para.js (Bugün, Özet, Hareketler, Düzenli, kayıt formu) ve
   /egitmen-saat.js (Eğitmenler). Burada yalnız köprü var: o dosyaların beklediği DAĞ adları Milo'nun kendi verisine bağlanır.
   /dagsk-para.js'ten ÖNCE yüklenmeli (window.PR_KULUP). Ayar ve bütçe ayrı yerde değil, Şirket yönetiminin deposundadır
   (/api/milo/isletme: d:<id> sabit gider, u:<kategori> bütçe, acilis kasa sayımı), iki ekran aynı kaydı görür. */
const GIDER_KATEGORILERI = ['Kira', 'Fatura', 'Eğitmen', 'Eğitmen primi', 'Ekipman/Malzeme', 'Etkinlik/Turnuva', 'Ulaşım', 'Bakım/Onarım', 'Vergi/Muhasebe', 'Reklam', 'Diğer']; // DAĞ ile aynı
const mpYon = () => !!miloOturum && miloOturum.rol === 'yonetici';
const mpButce = k => 'u:' + k.replace(/\//g, '-');
window.PR_KULUP = {
    alan: 'milo-icerik', pdf: false, ayrAnahtar: 'milo_yon_ayrinti',
    gelir: ['Aidat', 'Kayıt ücreti', 'Özel ders', 'Kamp, etkinlik', 'Forma / kıyafet', 'Ekipman satışı', 'Yarışma ücreti', 'Diğer'],
    acikMi: () => !!miloOturumAcik, parasiz: () => !mpYon(),
    al: async (yol, o) => { let r = await miloApi(yol, o); if (o && o.method && o.method !== 'GET') { _miloSabit.z = 0; } return r; },
    ayarlar: async () => {
        let k = (await miloApi('/isletme')).kayit || {}, ayar = {}, butce = {};
        Object.keys(k).forEach(x => { if (x === 'acilis' || x.startsWith('d:')) ayar[x] = k[x]; });
        GIDER_KATEGORILERI.forEach(x => { let t = +(k[mpButce(x)] || {}).tutar; if (t > 0) butce[x] = t; });
        return { ayar, butce };
    },
    ayarYaz: (k, v) => PRK.al('/isletme', { method: 'PUT', body: JSON.stringify({ kayitlar: { [k]: v } }) }),
    butceYaz: (y, k, t) => PRK.al('/isletme', { method: 'PUT', body: JSON.stringify({ kayitlar: { [mpButce(k)]: { tutar: t, t: Date.now() } } }) }),
    dersDugme: () => ['Yoklama', "miloSekme('analiz')"],
    cipler: [['Yoklama', "miloSekme('analiz')"], ['Öğrenci defteri', "miloSekme('defter')"], ['Ders günlüğü', "miloSekme('gunluk')"], ['Paket takibi', 'mptAc()']],
    ust: () => typeof megGenelHTML === 'function' ? megGenelHTML() : '',
    isler(sat, kasaAcik) { // Yapılacaklar: kulübe özgü satırlar (ödemeyen, gelmeyen, doğum günü, eksik telefon ortak dosyada)
        let cev = l => l.map(x => sat('para', x.baslik, x.alt, x.dugme[0], x.dugme[1], 'u')).join(''), orta = '';
        if (mpYon()) {
            let iz = megBekleyenIzin().length, bv = (MEG.basvuru || []).length;
            if (iz || bv) orta += sat('kisi', [iz ? iz + ' izin isteği' : '', bv ? bv + ' eğitmen başvurusu' : ''].filter(Boolean).join(', '), 'Onayını bekliyor', 'Aç', "miloSekme('egitmenler')", 'u');
        }
        return { bas: cev(miloSirketDikkat().concat(miloUcretDikkat(), kasaAcik ? [] : miloSabitDikkat())), orta: orta + cev(typeof mdPaketDikkat === 'function' ? mdPaketDikkat() : []) };
    }
};
function yeniRozet(bitis) { return bitis && bugunISO() <= bitis ? '<i class="dag-yeni" title="Yeni eklendi">YENİ</i>' : ''; }

// ---------------------------------------------------------------- 👁 maddi bilgiler gözü (DAĞ ile aynı kurallar; eğitmende hep gizli)
let _mpAcik = !!window.__testParaAcik, _mpZ = null;
const mpAidatta = () => miloAktifSekme === 'aidat' && miloAidatAcik;
function paraGizliMi() { return !mpYon() || !_mpAcik; }
function paraDugmeCiz() {
    let b = document.getElementById('yon-para-btn'); if (!b) return; let a = !paraGizliMi(), y = a ? 'Maddi bilgileri gizle' : 'Maddi bilgileri göster';
    b.style.display = mpYon() ? '' : 'none'; b.innerHTML = paraGozSVG(a); b.classList.toggle('acik', a); b.setAttribute('aria-pressed', String(a)); b.title = y; b.setAttribute('aria-label', y);
}
function paraGoster(ac, cizme) {
    if (!mpYon()) return ac ? showToast('💰 Maddi bilgiler yalnız yöneticide.', 'info') : undefined;
    let degisti = _mpAcik !== !!ac; _mpAcik = !!ac; clearTimeout(_mpZ);
    if (_mpAcik) _mpZ = setTimeout(function bak() { if (mpAidatta()) { _mpZ = setTimeout(bak, 60000); return; } paraGoster(false); }, 180000);
    paraDugmeCiz(); if (!degisti) return;
    if (!_mpAcik && mpAidatta()) { miloAidatAcik = false; if (!cizme) miloAidatCiz(); } // Para açıkken göz kapatılınca kilitlenir
    if (cizme) return;
    try { miloKomutaYenile(); if (miloAktifSekme === 'genel') mgbCiz(); else if (miloAktifSekme === 'egitmenler') degEgitmenlerCiz(); else if (miloAktifSekme === '__menu') miloMenuAra((document.getElementById('ym-ara') || {}).value || ''); } catch (e) {}
    try { if (PS.profil) psProfilCiz(); } catch (e) {}
    try { ynKartYenile(); } catch (e) {}
}
document.addEventListener('visibilitychange', () => { if (document.hidden && _mpAcik && !window.__testParaAcik && !mpAidatta()) paraGoster(false); });

// ---------------------------------------------------------------- DAĞ adları → Milo
const MP_SEKME = { panel: 'genel', kullanicilar: 'uyeler', yoklama: 'analiz', kisiler: 'egitmenler' };
let _mpDb = { d: null, n: -1, o: {} };
Object.defineProperties(window, {
    _aidatKilitAcikMi: { get: () => miloAidatAcik, set: v => { miloAidatAcik = !!v; }, configurable: true },
    _aidatAltSekme: { get: () => miloAidatGorunum, set: v => { miloAidatGorunum = v; }, configurable: true },
    yoneticiSekmeAktif: { get: () => Object.keys(MP_SEKME).find(k => MP_SEKME[k] === miloAktifSekme && k !== 'kisiler') || miloAktifSekme, configurable: true },
    _oturum: { get: () => miloOturum, configurable: true },
    // ad → ay → ödeme (DAĞ'ın aidatDB biçimi); miloDuesTum yenilenince baştan kurulur
    aidatDB: { get: () => { if (_mpDb.d !== miloDuesTum || _mpDb.n !== miloDuesTum.length) { let o = {}; miloDuesTum.forEach(x => { (o[x.ad] = o[x.ad] || {})[x.ay] = x; }); _mpDb = { d: miloDuesTum, n: miloDuesTum.length, o }; } return _mpDb.o; }, configurable: true }
});
let _aidatGiderOnbellek = null, _aidatGelirOnbellek = null;
function aidatKilitSureBak() { return miloAidatAcik && !miloAidatSureBak(); } // DAĞ: true = süre şimdi doldu
function yoneticiSekme(k) { miloSekme(MP_SEKME[k] || k); }
function yoneticiOzetCiz() { mgbCiz(); }
function egitmenRenderAidat() { miloAidatCiz(); }
function dagYonetimAdaptor() { return miloYonetimAdaptor(); }
function aidatPanelAdaptor() { return miloAidatPanelAdaptor(); }
async function _aidatAyTemizleCekirdek(ad, ay) { await miloApi(`/dues/${encodeURIComponent(ad)}/${encodeURIComponent(ay)}`, { method: 'PUT', body: JSON.stringify({ odendi: false, tutar: null, notMetin: null, odemeTarihi: null, tarih: bugunISO() }) }); miloDuesTum = (await miloApi('/dues')).dues; }
function yonParaYukle() { return Promise.resolve(); }
function yonParaGit(s) { miloAidatGorunum = s || 'ozet'; PR.f = 'hepsi'; PR.kat = null; PR.q = ''; PR.ay = null; miloSekme('aidat'); }
function yonParaAc() { if (miloAidatSureBak()) { paraGoster(true); return; } yonParaGit('ozet'); }
function yonParaEkle(g, ek) { prYeni(g, ek); }
function mpOku(yol, ad, eski) { return eski && Date.now() - eski.t < 60000 ? Promise.resolve(eski) : miloApi(yol).then(d => ({ t: Date.now(), l: d[ad] || [] })); }
// Aidat panelinin (yonetim-panel.js) gider, gelir ve kısayolları: DAĞ'daki aidatPanelAdaptor ile aynı
const MP_PANEL = {
    sade: true,
    gider: () => mpOku('/gider', 'giderler', _aidatGiderOnbellek).then(x => (_aidatGiderOnbellek = x).l),
    gelir: () => mpOku('/gelir', 'gelirler', _aidatGelirOnbellek).then(x => (_aidatGelirOnbellek = x).l),
    giderGit: () => { PR.f = 'cik'; prGit('hareket'); },
    gelirEkle: x => miloApi('/gelir', { method: 'POST', body: JSON.stringify(x) }).then(() => { _aidatGelirOnbellek = null; PR.z = 0; }),
    gelirSil: id => miloApi('/gelir/' + encodeURIComponent(id), { method: 'DELETE' }).then(() => { _aidatGelirOnbellek = null; PR.z = 0; }),
    kartlarGit: () => { miloAidatGorunum = 'kartlar'; miloAidatCiz(); }
};

// ---------------------------------------------------------------- 🧑‍🏫 kadro (/personnel) ve eğitmen sayfası
const PS = { profil: null, duzen: false };
const psListe = () => miloPersonel, psBul = id => miloPersonel.find(p => p.id === id) || null, psB = () => ({});
const psHakedis = () => ({ kalan: 0 }); // Milo'da ders başı ücret yazılmıyor: bekleyen hak ediş hesaplanmaz
function psBas(ad) { return String(ad || '?').trim().split(/\s+/).slice(0, 2).map(x => x.charAt(0)).join('').toLocaleUpperCase('tr-TR'); }
function psKadroCek() { return mpYon() ? miloApi('/personnel').then(d => { miloPersonel = d.personnel || []; }).catch(() => {}) : Promise.resolve(); }
function psOdemeler(pid) {
    let al = (l, tur) => (l || []).filter(x => x.personel && (!pid || x.personel === pid)).map(x => ({ id: x.id, pid: x.personel, tarih: x.tarih, tutar: x.tutar, tur, aciklama: x.aciklama, t: x.t }));
    return al(PR.gider, 'verilen').concat(al(PR.gelir, 'alinan')).sort((a, b) => String(b.tarih).localeCompare(String(a.tarih)) || (b.t || 0) - (a.t || 0));
}
function psOdemeAc(pid) { prYeni(0, { k: 'Eğitmen', per: pid }); }
function psProfilAc(id) { PS.profil = id; PS.ekle = false; psProfilCiz(); if (prAcik() && !PR.gider) prYukle().then(psProfilCiz, () => {}); }
function psProfilKapat() { PS.profil = null; PS.ekle = false; let e = document.getElementById('ps-profil'); if (e) e.remove(); }
function mpEgitmenEkle() { PS.profil = null; PS.ekle = true; psProfilCiz(); let e = document.getElementById('mpe-ad'); if (e) e.focus(); }
function psProfilCiz() {
    let p = PS.ekle ? { id: '', ad: '', ucret: '' } : psBul(PS.profil); if (!p) return psProfilKapat();
    prCss(); let k = document.getElementById('ps-profil');
    if (!k) { k = document.createElement('div'); k.id = 'ps-profil'; k.className = 'pr'; k.addEventListener('click', e => { if (e.target === k) psProfilKapat(); }); document.body.appendChild(k); }
    let acik = prAcik(), z = acik && !PS.ekle ? prEgitmenOzet(p.id) : null, l = z ? psOdemeler(p.id).slice(0, 12) : [], bag = z ? prAdiGecen(p.id) : [];
    let para = PS.ekle ? '' : z ? '<section><small>Bugüne kadar verdiğim</small><b class="dev n">' + prTam(z.toplam) + '</b><small>Bu ay ' + prTam(z.ay) + ', bu yıl ' + prTam(z.yil) + '</small></section>'
        + (bag.length ? '<section class="bag"><b>Adının geçtiği ' + bag.length + ' gider bu eğitmene bağlı değil</b><button type="button" class="btn tam" onclick="prBagla(PS.profil, prAdiGecen(PS.profil).map(g => g.id))">Hepsini bağla</button></section>' : '')
        + '<section>' + (l.map(o => '<div class="sat"><span class="o"><b>' + prE(o.aciklama || (o.tur === 'alinan' ? 'Alınan' : 'Ödeme')) + '</b><small>' + prGunAd(o.tarih) + ' ' + o.tarih.slice(0, 4) + '</small></span><span class="m n ' + (o.tur === 'alinan' ? 'g' : 'c') + '">' + prTl(o.tutar) + '</span></div>').join('') || '<p class="bos">Henüz ödeme yazılmamış.</p>') + '</section>'
        : '<button type="button" class="btn tam" onclick="mpTutarGoster()">Ödemeleri göster</button>';
    k.innerHTML = '<form role="dialog" aria-modal="true" aria-label="Eğitmen" autocomplete="off" onsubmit="event.preventDefault(); mpEgitmenKaydet()"><div class="bas ort"><h3>' + (PS.ekle ? 'Yeni eğitmen' : prE(p.ad)) + '</h3><button type="button" class="btn" data-geri onclick="psProfilKapat()">Kapat</button></div>' + para
        + (PS.ekle ? '' : '<button type="button" class="btn a tam" onclick="psOdemeAc(PS.profil)">Ödeme yaptım</button>')
        + '<label class="a">Ad soyad<input id="mpe-ad" maxlength="60" value="' + prE(p.ad) + '"></label>' + (PS.ekle || acik ? '<label class="a">Ücret notu<input id="mpe-ucret" maxlength="60" placeholder="İsteğe bağlı" value="' + prE(p.ucret || '') + '"></label>' : '')
        + '<button class="btn tam">' + (PS.ekle ? 'Ekle' : 'Değişikliği kaydet') + '</button>' + (PS.ekle ? '<p class="not">Uygulamaya kendi şifresiyle girmesi için Güvenlik ekranından hesap aç ya da giriş ekranından kendini kaydetsin.</p>' : '<button type="button" class="btn sil" onclick="mpEgitmenSil()">Kadrodan sil</button>') + '</form>';
}
function mpTutarGoster() { if (miloAidatSureBak()) { paraGoster(true); return; } psProfilKapat(); yonParaGit('ozet'); }
async function mpEgitmenKaydet() {
    let ad = document.getElementById('mpe-ad').value.trim(), u = document.getElementById('mpe-ucret'); if (!ad) return showToast('Ad soyad yaz.', 'warning');
    try {
        if (PS.ekle) await miloApi('/personnel', { method: 'POST', body: JSON.stringify({ id: 'p_' + Date.now(), ad, ucret: (u && u.value.trim()) || null }) });
        else await miloApi('/personnel/' + encodeURIComponent(PS.profil), { method: 'PATCH', body: JSON.stringify(Object.assign({ ad }, u ? { ucret: u.value.trim() || null } : {})) });
        await psKadroCek(); showToast('✅ Kaydedildi.', 'success'); psProfilKapat(); if (miloAktifSekme === 'egitmenler') degEgitmenlerCiz();
    } catch (e) { showToast('Kaydedilemedi, bağlantıyı kontrol et.', 'error'); }
}
async function mpEgitmenSil() {
    let p = psBul(PS.profil); if (!p || !confirm(p.ad + ' kadrodan silinsin mi? Yazılmış ödemeler giderlerde kalır.')) return;
    try { await miloApi('/personnel/' + encodeURIComponent(p.id), { method: 'DELETE' }); await psKadroCek(); psProfilKapat(); if (miloAktifSekme === 'egitmenler') degEgitmenlerCiz(); } catch (e) { showToast('Silinemedi, bağlantıyı kontrol et.', 'error'); }
}
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('ps-profil') && !document.getElementById('pr-ort')) psProfilKapat(); });

// ---------------------------------------------------------------- görünüm: ortak ekranlar Milo'nun temasını giyer
(function () {
    let s = document.createElement('style'); s.id = 'mp-css';
    s.textContent = `
html body .pr,html body #pr-tost,html body #pr-ip{--k:var(--milo-opak);--k2:var(--milo-card-raised);--c:var(--milo-line);--y:var(--milo-ink);--s:var(--milo-ink-dim);--t:var(--milo-teal);--ty:#fff;--z:var(--milo-bg)}
html.milo-tema-gece body .pr,html.milo-tema-turuncu body .pr{--ty:#1a0b02}html.milo-tema-okyanus body .pr{--ty:#03211d}
html.milo-tema-sade body .pr{--gir:#2a78c0;--cik:#c65f22;--iyi:#14794a;--kotu:#c22f2c;--uy:#8f5a00}html.milo-tema-sade .pr .kart{border:1px solid var(--c)}html.milo-tema-sade .pr label.a input,html.milo-tema-sade .pr label.a select{color-scheme:light}
#milo-icerik .pr,#milo-icerik .pr-sek,#milo-icerik .sirket-bant,#milo-icerik .dgy{margin-left:auto;margin-right:auto}
.pr-sek button.on{background:var(--milo-teal);color:#fff}html.milo-tema-gece .pr-sek button.on,html.milo-tema-turuncu .pr-sek button.on{color:#1a0b02}.pr-sek button.ekle{background:var(--milo-card-raised)}
html[class] body .pr .tut input#pr-t,html[class] body .ym-sayfa .ym-ara input#ym-ara{background:none!important;border:0!important}html.milo-tema-sade body .ap{--ap-iyi:#1e8e5a;--ap-kotu:#b4372f;--ap-uyari:#8f5a00}
html body{--eg-card:var(--milo-card);--eg-raised:var(--milo-card-raised);--eg-ink:var(--milo-ink);--eg-dim:var(--milo-ink-dim);--eg-line:var(--milo-line);--eg-ana:var(--milo-teal)}
html body .ap{--ap-zemin:var(--milo-bg);--ap-kart:var(--milo-opak);--ap-kart2:var(--milo-card-raised);--ap-yazi:var(--milo-ink);--ap-soluk:var(--milo-ink-dim);--ap-cizgi:var(--milo-line);--ap-vurgu:var(--milo-teal);--ap-vurgu-yazi:#fff}html.milo-tema-gece body .ap,html.milo-tema-turuncu body .ap{--ap-vurgu-yazi:#1a0b02}html body #ap-kok.sade{border-color:transparent;background:none;padding-left:0;padding-right:0}
#ps-profil{position:fixed;inset:0;z-index:30500;background:rgba(0,0,0,.65);flex-direction:row;align-items:center;justify-content:center;padding:16px;max-width:none}
#ps-profil form{background:var(--k);border:1px solid var(--c);border-radius:22px;padding:20px;width:100%;max-width:500px;max-height:94vh;max-height:94dvh;overflow:auto;display:flex;flex-direction:column;gap:14px;margin:0}#ps-profil form>*{flex:none}#ps-profil .dev{display:block;font-size:34px;font-weight:800}#ps-profil .bag{background:var(--k2);border-radius:14px;padding:12px 14px}#ps-profil .bag .btn{background:var(--k);margin-top:10px!important}#ps-profil .btn.tam{margin-top:0}
@media(max-width:699px){#toast{bottom:calc(92px + env(safe-area-inset-bottom,0px));right:12px}#ps-profil{align-items:flex-end;padding:0}#ps-profil form{border-radius:22px 22px 0 0;max-width:none;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}}`;
    document.head.appendChild(s);
})();
function mpSifirla() { Object.assign(PR, { gider: null, gelir: null, ayar: {}, butce: {}, z: 0, hata: false, form: null }); _aidatGiderOnbellek = _aidatGelirOnbellek = window._prBekleyen = null; _mpAcik = !!window.__testParaAcik; clearTimeout(_mpZ); let o = document.getElementById('pr-ort'); if (o) o.remove(); psProfilKapat(); paraDugmeCiz(); } // giriş ve çıkışta: önceki kişinin para verisi kalmasın
