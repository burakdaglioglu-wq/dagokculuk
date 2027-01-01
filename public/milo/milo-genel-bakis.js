/* ================================================================================================
   🏠 MILO GENEL BAKIŞ (2026-10-01, kullanıcı: "görseli daha iyi ve basit hale getir, dashboard şeklinde olabilir").
   Milo açılınca ilk bu panel gelir: 4 büyük özet kutusu (dokununca ilgili sekme), "Bugün" dersleri, "Dikkat"
   (aidat gecikmesi · 2+ haftadır gelmeyen · eksik bilgi — tek dokunuşla WhatsApp/Hızlı Düzenle), doğum günleri ve
   son öğrenilen beceriler. Sekmeler de sadeleşti: 5 ana sekme + "Diğer ▾" menüsü (Hızlı Düzenle/Personel/Dersler/Beceri).
   Sadece OKUR — veri yazan her şey ilgili sekmenin kendi fonksiyonuna gider. Tarihler YEREL (bugunISO UTC'dir).
   ================================================================================================ */
const MGB_GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
function mgbBugun() { return _miloBsIsoTarih(new Date()); }
function mgbGunFark(isoA, isoB) { return Math.round((new Date(isoB + 'T00:00:00') - new Date(isoA + 'T00:00:00')) / 864e5); }

let _mgbSon = 0;
async function mgbYukleVeCiz(zorla, cizme) { // cizme: arka plan yenilemesi yalnız veriyi çeker (milo/app.js miloArkaPlanYenile)
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    // 15 sn'lik otomatik yenileme her seferinde 6 istek atmasın: sunucudan en fazla dakikada bir, arada eldeki veriyle çiz
    if (!zorla && _mgbSon && Date.now() - _mgbSon < 60000 && miloUyeler.length) { if (!cizme) mgbCiz(); return; }
    _mgbSon = Date.now();
    if (!cizme && !alan.querySelector('.ap')) alan.innerHTML = '<div class="mgb-yukleniyor">Yükleniyor…</div>';
    let al = function (yol, alanAd) { return miloApi(yol).then(function (d) { return d[alanAd] || []; }).catch(function () { return null; }); };
    let s = await Promise.all([al('/members', 'members'), al('/dues', 'dues'), al('/antrenman-programi', 'slots'), al('/attendance/auto', 'attendance'), al('/member-skills', 'skills'), al('/ders-icerikleri', 'dersler'), typeof mdnYukle === 'function' ? mdnYukle(zorla) : null]);
    if (s[0]) miloUyeler = s[0]; if (s[1]) miloDuesTum = s[1]; if (s[2]) miloProgram = s[2]; if (s[3]) miloAttendanceTum = s[3]; if (s[4]) miloMemberSkills = s[4]; if (s[5]) miloDersler = s[5];
    if (miloAktifSekme === 'genel' && !cizme) mgbCiz();
}

// 🏠 Bugün (v692): DAĞ ile ortak ekran, /dagsk-para.js prBugun. Eski Genel Bakış paneli (ynCiz) altta "Ayrıntılı bakış"ta.
function mgbCiz() {
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    if (typeof ynCiz !== 'function' || typeof prBugun !== 'function') { alan.innerHTML = '<div class="mgb-yukleniyor">Panel yüklenemedi — sayfayı yenile.</div>'; return; }
    prBugun(alan);
    try { miloKomutaYenile(); } catch (e) {}
}

// ---- 🎨 Tema seçici (cihazda hatırlanır; temalar index.html'de html.milo-tema-* sınıfları)
const MILO_TEMALAR = [
    { id: 'gece', ad: '⚫ Gece', renk: ['#FF7A2B', '#0C0B0A'], bar: '#0C0B0A' },
    { id: 'sade', ad: '⚪ Sade (açık)', renk: ['#138A80', '#F4F7F6'], bar: '#F4F7F6' },
    { id: 'turuncu', ad: '🟠 Turuncu Gece', renk: ['#FF7A1A', '#140C07'], bar: '#140C07' },
    { id: 'mor', ad: '💜 Mor Gece', renk: ['#8B7FFF', '#15121F'], bar: '#15121F' },
    { id: 'okyanus', ad: '🌊 Okyanus', renk: ['#14B8A6', '#06141A'], bar: '#06141A' },
    { id: 'gul', ad: '🌸 Gül', renk: ['#EC4899', '#160A11'], bar: '#160A11' },
    { id: 'mavi', ad: '🔵 Gece Mavisi', renk: ['#3B82F6', '#080D18'], bar: '#080D18' }
];
function miloTemaAktif() { let c = [...document.documentElement.classList].find(function (x) { return x.indexOf('milo-tema-') === 0; }); return c ? c.slice(10) : 'gece'; }
function miloTemaSec(id) {
    let t = MILO_TEMALAR.find(function (x) { return x.id === id; }); if (!t) return;
    [...document.documentElement.classList].forEach(function (c) { if (c.indexOf('milo-tema-') === 0) document.documentElement.classList.remove(c); });
    document.documentElement.classList.add('milo-tema-' + id);
    try { localStorage.setItem('milo_tema', id); } catch (e) {}
    let m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute('content', t.bar);
    miloTemaMenuKapat(); showToast('🎨 ' + t.ad.replace(/^\S+\s/, '') + ' teması', 'success');
}
function miloTemaMenu(e) {
    if (e) e.stopPropagation();
    if (document.getElementById('milo-tema-menu')) return miloTemaMenuKapat();
    let btn = document.getElementById('milo-tema-btn'), r = btn.getBoundingClientRect(), aktif = miloTemaAktif();
    let m = document.createElement('div'); m.id = 'milo-tema-menu'; m.className = 'milo-tema-menu';
    if (r.width) { m.style.top = (r.bottom + 6) + 'px'; m.style.right = Math.max(8, window.innerWidth - r.right) + 'px'; } else { m.style.bottom = 'calc(84px + env(safe-area-inset-bottom, 0px))'; m.style.right = '12px'; m.style.left = '12px'; } // telefonda Menü'den açılır
    m.innerHTML = '<div class="baslik">Tema</div>' + MILO_TEMALAR.map(function (t) {
        return '<button class="' + (t.id === aktif ? 'aktif' : '') + '" onclick="miloTemaSec(\'' + t.id + '\')"><span class="ornek" style="background:radial-gradient(circle at 30% 30%,' + t.renk[0] + ',' + t.renk[1] + ' 75%)"></span>' + t.ad.replace(/^\S+\s/, '') + (t.id === aktif ? '<span class="tik">✓</span>' : '') + '</button>';
    }).join('');
    document.body.appendChild(m);
    setTimeout(function () { document.addEventListener('click', miloTemaMenuKapat, { once: true }); }, 0);
}
function miloTemaMenuKapat() { let m = document.getElementById('milo-tema-menu'); if (m) m.remove(); }
(function () { let t = MILO_TEMALAR.find(function (x) { return x.id === miloTemaAktif(); }), m = document.querySelector('meta[name="theme-color"]'); if (t && m) m.setAttribute('content', t.bar); })();

(function () {
    let st = document.createElement('style');
    st.textContent = [
        '#milo-icerik{background:transparent!important}',
        '.mgb{display:flex;flex-direction:column;gap:14px;max-width:1200px;margin:0 auto}',
        '.mgb-yukleniyor{padding:40px;text-align:center;color:var(--milo-ink-dim)}',
        '.mgb-bas{display:flex;justify-content:space-between;align-items:center}.mgb-selam{font-size:22px;font-weight:800}.mgb-tarih{font-size:13px;color:var(--milo-ink-dim)}',
        '.mgb-yenile{width:40px;height:40px;border-radius:12px;border:1px solid var(--milo-line);background:var(--milo-card);color:var(--milo-ink);font-size:18px;cursor:pointer}',
        '.mgb-kutular{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}@media (max-width:820px){.mgb-kutular{grid-template-columns:repeat(2,1fr)}}',
        '.mgb-kutu{position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:16px;border-radius:22px;border:1px solid rgba(255,255,255,.10);background:var(--milo-card);backdrop-filter:blur(20px) saturate(1.3);-webkit-backdrop-filter:blur(20px) saturate(1.3);color:var(--milo-ink);font:inherit;text-align:left;cursor:pointer;min-height:128px}',
        '.mgb-kutu::before{content:"";position:absolute;inset:0;background:radial-gradient(180px 120px at 100% 0%,color-mix(in srgb,var(--r) 28%,transparent),transparent 70%);pointer-events:none}',
        '.mgb-kutu:hover{border-color:color-mix(in srgb,var(--r) 60%,transparent)}',
        '.mgb-kutu-ikon{font-size:20px}.mgb-kutu-deger{font-size:30px;font-weight:800;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--r)}.mgb-kutu-et{font-size:13px;font-weight:800}.mgb-kutu-alt{font-size:11.5px;color:var(--milo-ink-dim)}',
        '.mgb-bar{display:block;width:100%;height:6px;border-radius:9px;background:rgba(255,255,255,.08);margin-top:8px;overflow:hidden}.mgb-bar i{display:block;height:100%;background:var(--r);border-radius:9px}',
        '.mgb-izgara{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}@media (max-width:820px){.mgb-izgara{grid-template-columns:1fr}}',
        '.mgb-kart{display:flex;flex-direction:column;gap:8px;padding:16px;border-radius:22px;border:1px solid rgba(255,255,255,.10);background:var(--milo-card);backdrop-filter:blur(20px) saturate(1.3);-webkit-backdrop-filter:blur(20px) saturate(1.3)}',
        '.mgb-kart-bas{display:flex;align-items:center;gap:8px;font-size:15px;font-weight:800}.mgb-kart-bas small{font-weight:600;color:var(--milo-ink-dim);font-size:11px}',
        '.mgb-link{margin-left:auto;background:none;border:none;color:var(--milo-teal);font:inherit;font-size:12px;font-weight:800;cursor:pointer}',
        '.mgb-ders{display:grid;grid-template-columns:62px 1fr auto;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;border:1px solid var(--milo-line);background:rgba(255,255,255,.04);color:var(--milo-ink);font:inherit;text-align:left;cursor:pointer}.mgb-ders.iptal{opacity:.6}',
        '.mgb-ders-saat{display:flex;flex-direction:column;font-weight:800;font-size:15px;font-variant-numeric:tabular-nums}.mgb-ders-saat small{font-size:11px;font-weight:600;color:var(--milo-ink-dim)}.mgb-ders-ad{font-weight:700}.mgb-ders-kisi{font-size:12px;color:var(--milo-ink-dim)}',
        '.mgb-rozet{font-size:10px;padding:2px 6px;border-radius:6px}.mgb-rozet.kirmizi{background:rgba(239,68,68,.18);color:#f87171}',
        '.mgb-bos{padding:14px;text-align:center;color:var(--milo-ink-dim);font-size:13px}',
        '.mgb-dikkat-bolum{display:flex;flex-direction:column;gap:6px;padding:8px 0;border-top:1px solid var(--milo-line)}.mgb-dikkat-bolum:first-of-type{border-top:none}',
        '.mgb-dikkat-bas{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:700}.mgb-dikkat-bas b{font-size:15px}.mgb-nokta{width:9px;height:9px;border-radius:50%}',
        '.mgb-tamam{font-size:12px;color:#4ade80;padding-left:17px}.mgb-alt-yazi{font-size:12px;color:var(--milo-ink-dim);padding-left:17px}',
        '.mgb-satir{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:6px 0 6px 17px}.mgb-satir span{display:flex;flex-direction:column;min-width:0}.mgb-satir b{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mgb-satir small{font-size:11.5px;color:var(--milo-ink-dim)}',
        '.mgb-mini{flex-shrink:0;border:1px solid var(--milo-line);background:rgba(255,255,255,.05);color:var(--milo-ink);border-radius:10px;padding:6px 10px;font:inherit;font-size:12px;font-weight:700;cursor:pointer;white-space:nowrap}.mgb-mini.yesil{border-color:rgba(34,197,94,.6);color:#4ade80;background:rgba(34,197,94,.10)}',
        '.mgb-menu{position:fixed;z-index:9000;display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:14px;border:1px solid rgba(255,255,255,.12);background:var(--milo-opak,#1E1A2D);box-shadow:0 18px 44px rgba(0,0,0,.5);min-width:190px}',
        '.mgb-menu button{text-align:left;border:none;background:transparent;color:var(--milo-ink);font:inherit;font-size:13px;font-weight:700;padding:10px 12px;border-radius:10px;cursor:pointer}.mgb-menu button:hover{background:rgba(255,255,255,.06)}.mgb-menu button.aktif{background:var(--milo-teal);color:#fff}'
    ].join('\n');
    document.head.appendChild(st);
})();

// ================================================================================================
// 🧭 MENÜ (v692, kullanıcı: "Milo'yu görünüm ve içerik olarak Dağ'la aynı seviyeye getir"): DAĞ'daki düzen. Telefonda altta 5'li çubuk
// (Bugün · Para · ＋ · Üyeler · Menü), ≥700px'te solda 5 satır; geri kalan her araç aramalı Menü sayfasında. CSS: /styles.css .yon-bottom-nav, .ym-*.
// Eğitmen Para, ücret ve kadro satırlarını görmez; yerine Yoklama ve Saatlerim gelir.
// ================================================================================================
const MILO_IKON = {
    genel: '<path d="M4 13h6V4H4zM14 20h6v-9h-6zM4 20h6v-3H4zM14 7h6V4h-6z"/>',
    uyeler: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.4 3.4 0 0 1 0 6.4M18 14.9c2 .7 3.2 2.4 3.5 5.1"/>',
    hizli: '<path d="M4 20h4L19.5 8.5a2.8 2.8 0 0 0-4-4L4 16zM13.5 6.5l4 4"/>',
    __cift: '<rect x="8.5" y="8.5" width="12" height="12" rx="2"/><path d="M15.5 8.5V5.5a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3"/>',
    __guvenlik: '<path d="M12 3 4.5 6v5.5c0 4.5 3 8 7.5 9.5 4.5-1.5 7.5-5 7.5-9.5V6zM9 12l2.2 2.2L15.2 10"/>',
    egitmenler: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><circle cx="8.8" cy="11" r="2.2"/><path d="M5.5 16.2c.5-1.7 1.8-2.5 3.3-2.5s2.8.8 3.3 2.5M15 10h3.5M15 13.500h3.5"/>',
    saatler: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.2 2"/>',
    analiz: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="m8 12.3 2.8 2.8L16.2 9.5"/>',
    defter: '<path d="M6 3.5h11a1.5 1.5 0 0 1 1.5 1.5v14a1.5 1.5 0 0 1-1.5 1.5H6zM6 3.5v17M3.5 8H6M3.5 12H6M3.5 16H6M10 8.5h5M10 12h5"/>',
    gunluk: '<path d="M6.5 3.5h7.5l4.5 4.5v12.5h-12zM14 3.5V8h4.5M9.5 12h6M9.5 15.5h6"/>',
    program: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 9.8h17M8 3v4M16 3v4M8 13.5h2M14 13.5h2M8 17h2"/>',
    ders: '<path d="M12 6.500C10 5 7.500 4.500 4 4.500v13.500c3.500 0 6 .5 8 2 2-1.500 4.500-2 8-2V4.500c-3.500 0-6 .5-8 2zM12 6.500V20"/>',
    __paket: '<path d="M12 3.500 20 7.500v9l-8 4-8-4v-9zM4 7.500l8 4 8-4M12 11.500v9"/>',
    __misafir: '<path d="M12 20.5V11M12 11c0-3.6-2.6-5.5-7-5.5 0 3.8 2.6 5.5 7 5.5zM12 13.5c0-3 2.2-4.7 6.5-4.7 0 3.2-2.3 4.7-6.5 4.7z"/>',
    aidat: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M6.5 14.8h4"/>',
    __sirket: '<path d="M4 20V10M10 20V4M16 20v-7M21 20H3"/>',
    silinenler: '<path d="M4 6.5h16M9 6.5V4h6v2.5M6 6.5 7 20h10l1-13.5M10 10.5v6M14 10.5v6"/>', yedek: '<ellipse cx="12" cy="6" rx="7.5" ry="2.8"/><path d="M4.500 6v12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800V6M4.500 12c0 1.500 3.400 2.800 7.500 2.800s7.500-1.300 7.500-2.800"/>',
    __tema: '<path d="M12 3.500a8.500 8.500 0 1 0 0 17c1.500 0 2-1 1.500-2.200-.6-1.500.4-2.800 2-2.800H18c1.500 0 2.500-1.200 2.500-2.800C20.500 7.500 16.700 3.500 12 3.500z"/><circle cx="8" cy="11" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="10.500" r="1"/>',
    __cikis: '<path d="M14 4h4a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 18 20h-4M4 12h11M11.500 8.500 15 12l-3.500 3.500"/>',
    __menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>', __ekle: '<path d="M12 5v14M5 12h14"/>', __yenile: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300L19.500 9M19.500 4.500V9H15"/>',
    ara: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>'
};
function miloIkon(k) { return MILO_IKON[k] ? '<svg class="yon-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + MILO_IKON[k] + '</svg>' : ''; }
const miloEgMi = () => typeof megEgitmen === 'function' && megEgitmen();
// [grup, renk, [[anahtar, ad, arama kelimeleri]]] · __ ile başlayanlar ekran değil, pencere ya da iş
function miloBolumler() {
    let eg = miloEgMi();
    return [
        ['DERS', 'iyi', [['analiz', 'Yoklama', 'geldi gelmedi devam rapor'], ['program', 'Program', 'ders saat takvim'], ['defter', 'Öğrenci Defteri', 'telafi paket'], ['gunluk', 'Ders Günlüğü', 'not bugün işlenen'], ['ders', 'Ders İçerikleri', 'hareket takla amut yaş grup plan'], ['__paket', 'Paket Takibi', '8 ders telafi veli mesajı']]],
        ['ÜYELER', 'mavi', [['uyeler', 'Üyeler', 'sporcu öğrenci liste yeni kayıt'], ['hizli', 'Hızlı Düzenle', 'telefon doğum tarihi toplu'], ['__misafir', 'Misafirler', 'deneme aday yeni'], ['__cift', 'Çift Kayıt', 'birleştir aynı isim düzelt']]],
        ['KULÜP', 'altin', eg ? [['saatler', 'Saatlerim', 'giriş çıkış izin puantaj']] : [['aidat', 'Para', 'aidat ödeme borç tahsilat kasa gelir gider kira fatura'], ['egitmenler', 'Eğitmenler', 'personel maaş saat izin puantaj antrenör'], ['__sirket', 'Şirket Yönetimi', 'hedef prim kılavuz toplantı']]],
        ...(eg ? [] : [['BAKIM', 'gri', [['silinenler', 'Silinenler', 'geri al silinen üye çöp'], ['yedek', 'Yedek', 'geri yükle indir kurtar']]]]),
        ['HESAP', 'gri', [['__guvenlik', eg ? 'Hesabım' : 'Güvenlik', 'pin şifre kullanıcı'], ['__tema', 'Tema', 'renk açık koyu görünüm'], ['__cikis', 'Çıkış', 'oturum kapat']]]
    ];
}
const miloAnaSekme = () => miloEgMi() ? [['genel', 'Bugün'], ['uyeler', 'Üyeler'], ['analiz', 'Yoklama'], ['saatler', 'Saatlerim'], ['__menu', 'Menü']] : [['genel', 'Bugün'], ['aidat', 'Para'], ['uyeler', 'Üyeler'], ['egitmenler', 'Eğitmenler'], ['__menu', 'Menü']];
function miloMenuGit(k, e) {
    let is = { __paket: () => mptAc(), __misafir: () => { miloAktifSekme = 'analiz'; miloKomutaYenile(); maMisafirAc(); }, __cift: () => { miloAktifSekme = 'analiz'; miloKomutaYenile(); maCiftAc(); }, __sirket: () => miloSirketAc(), __guvenlik: () => miloAyarlarAc(), __tema: () => miloTemaMenu(e), __cikis: () => miloCikisYap() }[k];
    if (is) return is(); if (k === 'aidat') return yonParaGit('ozet'); miloSekme(k);
}
function miloSayilar() {
    let bugun = mgbBugun(), gun = new Date().getDay(), aktif = miloUyeler.filter(u => !u.pasif), gelen = 0, geciken = null, n = new Date(), dk = n.getHours() * 60 + n.getMinutes(), d = s => { let p = String(s || '0:0').split(':'); return +p[0] * 60 + (+p[1] || 0); };
    (miloAttendanceTum || []).forEach(a => { if (a.geldi && a.tarih === bugun) gelen++; });
    if (!paraGizliMi()) try { if (typeof apOzet === 'function' && miloDuesTum.length) geciken = apOzet(miloAidatPanelAdaptor()).bek.length; } catch (e) {}
    let ders = miloProgram.filter(sl => (sl.gunler || [sl.gun]).indexOf(gun) !== -1 && !(sl.istisnalar || []).some(i => i.tarih === bugun) && d(sl.bitisSaat) >= dk).sort((a, b) => String(a.baslangicSaat).localeCompare(String(b.baslangicSaat)));
    return { geciken, gelen, aktif: aktif.length, ders: ders[0] ? { saat: ders[0].baslangicSaat, ad: ders[0].grup, simdi: d(ders[0].baslangicSaat) <= dk } : null, onay: !miloEgMi() && typeof megBekleyenIzin === 'function' ? megBekleyenIzin().length + (MEG.basvuru || []).length : 0 };
}
// kart / satır durumu: [metin, dikkat mi]
function miloMenuDurum(k, s) {
    if (k === 'analiz') return s.gelen ? ['bugün <b>' + s.gelen + '</b> kişi geldi'] : ['bugün henüz kayıt yok'];
    if (k === 'program') return s.ders ? [(s.ders.simdi ? 'şimdi ' : 'sıradaki ') + '<b>' + miloEsc(s.ders.saat) + '</b> ' + miloEsc(s.ders.ad || 'Ders')] : ['bugün kalan ders yok'];
    if (k === 'uyeler') return [s.aktif + ' aktif üye'];
    if (k === 'aidat') return paraGizliMi() ? ['gizli'] : s.geciken ? ['<b>' + s.geciken + '</b> kişi bu ay ödemedi', 1] : ['ödeme gir, borçluları gör'];
    if (k === 'egitmenler') return s.onay ? [s.onay + ' onay bekliyor', 1] : ['saatler, izinler, ödemeler'];
    if (k === 'saatler') return ['giriş, çıkış, izin'];
    if (k === 'defter') return ['paketler ve telafiler'];
    return null;
}
function miloMenuListeHTML(q) {
    let B = miloBolumler(), s = miloSayilar(), hepsi = B.flatMap(([b, r, l]) => l.map(x => ({ r, k: x[0], l: x[1], ara: x[2] }))), git = x => ' onclick="miloMenuGit(\'' + x.k + '\', event)"';
    let oge = x => { let d = miloMenuDurum(x.k, s); return '<button type="button" class="ym-oge ' + x.r + '"' + git(x) + '><span class="ym-ik">' + miloIkon(x.k) + '</span><span class="ym-ad"><b>' + x.l + '</b>' + (d ? '<small' + (d[1] ? ' class="dikkat"' : '') + '>' + d[0] + '</small>' : '') + '</span></button>'; };
    let n = mulKatla(q);
    if (n) {
        let ek = hepsi.filter(x => (' ' + mulKatla(x.l + ' ' + x.ara)).includes(' ' + n)), sp = miloUyeler.filter(u => mulKatla(u.ad).includes(n)).sort((a, b) => (!!a.pasif - !!b.pasif) || a.ad.localeCompare(b.ad, 'tr'));
        if (!ek.length && !sp.length) return '<div class="ym-bos">“' + miloEsc(q.trim()) + '” için ekran ya da üye bulunamadı.</div>';
        return (ek.length ? '<h4 class="ym-bas">EKRANLAR</h4><div class="ym-izgara">' + ek.map(oge).join('') + '</div>' : '') + (sp.length ? '<h4 class="ym-bas">ÜYELER</h4><div class="ym-sporcu">' + sp.slice(0, 12).map(u => '<button type="button" data-sporcu="' + miloEsc(u.grup + '|' + u.ad) + '"><span class="ym-av">' + miloEsc(mulBasHarf(u.ad)) + '</span><b>' + miloEsc(u.ad) + '</b><small>' + miloEsc(u.grup) + (u.pasif ? ' · pasif' : '') + '</small></button>').join('') + '</div>' : '');
    }
    let kartK = ['analiz', miloEgMi() ? 'saatler' : 'egitmenler', 'program', 'defter'];
    return '<div class="ym-kartlar">' + kartK.map(k => { let x = hepsi.find(y => y.k === k), d = miloMenuDurum(k, s); return '<button type="button" class="ym-kart ' + x.r + '"' + git(x) + '><span class="ym-ik">' + miloIkon(k) + '</span><b>' + x.l + '</b><small' + (d[1] ? ' class="dikkat"' : '') + '>' + d[0] + '</small></button>'; }).join('') + '</div>'
        + B.map(([b, r, l]) => { let o = hepsi.filter(x => l.some(y => y[0] === x.k) && !kartK.includes(x.k)); return o.length ? '<h4 class="ym-bas">' + b + '</h4><div class="ym-izgara">' + o.map(oge).join('') + '</div>' : ''; }).join('');
}
function miloMenuAra(q) { let e = document.getElementById('ym-liste'); if (e) e.innerHTML = miloMenuListeHTML(q); }
function miloMenuCiz() {
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    alan.innerHTML = '<div class="ym-sayfa"><label class="ym-ara">' + miloIkon('ara') + '<input type="search" id="ym-ara" placeholder="Ekran ya da üye ara" aria-label="Ekran ya da üye ara" autocomplete="off" oninput="miloMenuAra(this.value)" onkeydown="if(event.key===\'Enter\'){let b=document.querySelector(\'#ym-liste button\'); if(b) b.click();}"></label><div id="ym-liste">' + miloMenuListeHTML('') + '</div></div>'; alan.scrollTop = 0;
}
function miloYanCiz(s) {
    let ana = miloAnaSekme(), aktif = ana.some(x => x[0] === miloAktifSekme) ? miloAktifSekme : '__menu', nav = document.getElementById('milo-yan'), alt = document.getElementById('yon-bottom-nav');
    s = s || (miloUyeler.length ? miloSayilar() : null);
    let rozet = k => !s ? '' : k === 'uyeler' ? '<span class="milo-yan-rozet">' + s.aktif + '</span>' : k === 'aidat' && s.geciken ? '<span class="milo-yan-rozet kirmizi">' + s.geciken + '</span>' : k === 'analiz' && s.gelen ? '<span class="milo-yan-rozet">' + s.gelen + '</span>' : k === 'egitmenler' && s.onay ? '<span class="milo-yan-rozet kirmizi">' + s.onay + '</span>' : '';
    if (nav) nav.innerHTML = ana.map(x => '<button class="milo-yan-btn' + (aktif === x[0] ? ' aktif" aria-current="page' : '') + '" onclick="miloMenuGit(\'' + x[0] + '\')"><span class="milo-yan-ikon" aria-hidden="true">' + miloIkon(x[0]) + '</span>' + x[1] + rozet(x[0]) + '</button>').join('');
    if (alt) {
        let eg = miloEgMi(), l = eg ? ana : [ana[0], ana[1], ['__ekle', ''], ana[2], ana[4]], al = l.some(x => x[0] === miloAktifSekme) ? miloAktifSekme : '__menu';
        alt.innerHTML = l.map(x => x[0] === '__ekle' ? '<button onclick="yonParaEkle(0)" class="ekle" aria-label="Para kaydı ekle"><span>' + miloIkon('__ekle') + '</span></button>' : '<button data-sekme="' + (x[0] === '__menu' ? 'diger' : x[0]) + '" class="' + (al === x[0] ? 'aktif" aria-current="page' : '') + '" onclick="miloMenuGit(\'' + x[0] + '\')"><span class="yon-bn-icon">' + miloIkon(x[0]) + '</span>' + x[1] + '</button>').join('');
    }
    let b = document.getElementById('milo-ekran-ad'); if (b) b.textContent = miloAktifSekme === '__menu' ? 'Menü' : (miloBolumler().flatMap(x => x[2]).find(x => x[0] === miloAktifSekme) || [0, 'Bugün'])[1];
    paraDugmeCiz();
}
function miloKomutaYenile() { miloYanCiz(); }
function miloYenile() { _mgbSon = 0; PR.z = 0; miloSekmeYenile(); }
// Genel Bakış araması → Üyeler sekmesi, filtre dolu
function miloAramaGit(q) { try { miloUyeAramaFiltre = q || ''; } catch (e) {} miloSekme('uyeler'); }
(function () {
    // Sekme değişince menü vurgusu + şerit (miloSekme app.js'te; global olduğu için sarmalanabilir)
    let eskiSekme = miloSekme;
    miloSekme = function (k) { let r = eskiSekme.apply(this, arguments); try { miloKomutaYenile(); } catch (e) {} return r; };
    let eskiYukle = mgbYukleVeCiz;
    mgbYukleVeCiz = async function () { let r = await eskiYukle.apply(this, arguments); try { miloKomutaYenile(); } catch (e) {} return r; };
    let st = document.createElement('style');
    st.textContent = [
        '.milo-govde{flex:1;min-height:0;display:flex}',
        '.milo-ana{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}',
        '.milo-yan{display:none}',
        '#milo-app{height:100vh;height:100dvh!important}#milo-ekran-ad{font-size:21px;font-weight:800;letter-spacing:-.02em;color:var(--milo-ink)}',
        '#milo-ust .milo-ust-ik{width:40px;height:40px;border:0;border-radius:12px;display:grid;place-items:center;background:var(--milo-card);color:var(--milo-ink);cursor:pointer;padding:0;flex:none}#milo-ust .milo-ust-ik .yon-ik{width:20px;height:20px}#milo-ust .milo-ust-ik.acik{color:var(--milo-teal)}',
        '#yon-bottom-nav{background:var(--milo-opak)}#yon-bottom-nav button{font-family:inherit;min-width:0}#yon-bottom-nav button.aktif{color:var(--milo-teal);background:color-mix(in srgb,var(--milo-teal) 14%,transparent)}#yon-bottom-nav button.ekle span{background:var(--milo-teal);color:#fff;box-shadow:0 0 0 5px var(--milo-opak)}html.milo-tema-gece #yon-bottom-nav button.ekle span,html.milo-tema-turuncu #yon-bottom-nav button.ekle span{color:#1a0b02}',
        '.ym-sayfa{margin:0 auto}html.milo-tema-sade :is(.ym-kart,.ym-oge) small.dikkat,html.milo-tema-sade .ym-kart small.dikkat b{color:#9a5b00}.ym-sayfa .ym-ara input{background:none!important;border:0!important}',
        '@media (max-width:699px){.milo-genis{display:none!important}.ym-sayfa .ym-izgara,.ym-sayfa .ym-kartlar{grid-template-columns:repeat(2,minmax(0,1fr))}}',
        '@media (min-width:700px){',
        '  .milo-yan{display:flex;flex-direction:column;gap:2px;width:228px;flex-shrink:0;overflow-y:auto;padding:14px 10px;border-right:1px solid var(--milo-line);background:var(--milo-card-raised,var(--milo-card))}',
        '  .milo-yan-btn{display:flex;align-items:center;gap:10px;width:100%;min-height:40px;padding:0 10px;border:0;border-radius:10px;background:transparent;color:var(--milo-ink);font:inherit;font-size:13px;font-weight:600;text-align:left;cursor:pointer}',
        '  .milo-yan-btn:hover:not(.aktif){background:rgba(255,255,255,.05)}.milo-yan-btn.aktif{background:color-mix(in srgb,var(--milo-teal) 22%,transparent);font-weight:800}',
        '  .milo-yan-btn:focus-visible{outline:2px solid var(--milo-teal);outline-offset:1px}.milo-yan-ikon{font-size:15px;width:20px;text-align:center}',
        '  .milo-yan-rozet{margin-left:auto;font-size:10.5px;font-weight:800;padding:2px 7px;border-radius:99px;color:var(--milo-ink-dim);font-variant-numeric:tabular-nums}.milo-yan-rozet.kirmizi{background:rgba(239,68,68,.18);color:#fca5a5}',
        '  #milo-icerik{padding:16px 22px!important}#yon-bottom-nav,.milo-dar{display:none!important}',
        '}'
    ].join('\n');
    document.head.appendChild(st);
})();
