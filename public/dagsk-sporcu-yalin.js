// 🧹 YALIN SPORCU EKRANI — sy* (v561, 2026-12-16). Kullanıcı: "Karmaşıklıktan uzaklaşmak istiyorum … şimdi sporcu girişinde
// sadeleştirelim" → 8 madde onaylandı ("yayınla"). Ana ekran tek telefon ekranı: kart · Skor gir · sıradaki ders · "Bugün
// yapacakların" (anket, ev ödevi, günlük görev, bugün nasıldı — tek liste) · yarışma/koç notu/duyuru. Alt çubuk Ana · Skor ·
// Gelişim · Yarışma · Daha, dolu zemin. Daha = Benim / Kulüp / Öğren, her şey bir kez. Programım yalnız kendi dersleri. Skor
// ekranı: hedef + tuşlar + Kaydet (altta); fotoğraf, Atış Ölçer, seri uzat, düzelt, seri ayarları tek "⋯" içinde. Liderlik ve
// Klasman tek "Sıralama" (Bugün / Sezon). "Eski düzen" anahtarı (bu cihaz, dag_sporcu_duzen='eski') eski ekranı geri getirir.
// Hiçbir kayıt silinmez; yalnız görünüm. Çağıranlar: app.js tablariPlatformaGoreAyarla, sporcuAnaDoldur, sekmeAc, skorEkraniniAc.

function syYalin() { try { return localStorage.getItem('dag_sporcu_duzen') !== 'eski'; } catch (e) { return true; } }
function syAktif() { return typeof loggedInSporcu !== 'undefined' && !!loggedInSporcu && syYalin(); }
function syEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function syJs(s) { return syEsc(JSON.stringify(String(s))); }

function syCss() {
    if (document.getElementById('sy-css')) return;
    let s = document.createElement('style'); s.id = 'sy-css';
    s.textContent = `
body.sy #alt-bar{background:var(--bg-main)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;box-shadow:0 -6px 18px rgba(0,0,0,.28)}
body.sy #altbar-ana{order:1}body.sy #altbar-skor{order:2}body.sy #altbar-gelisim{order:3}body.sy #altbar-yarisma{order:4}body.sy #altbar-daha{order:5}
body.sy.sporcu-uye-modu #ust-bar .sadece-sporcu{display:none!important}
body.sy #ust-bar .grup-satir{margin-bottom:0;flex-wrap:nowrap}
body.sy #tabs-ana #tab-canlitakip,body.sy #tabs-ana #tab-liderlik{display:none!important}
body.sy #skor-tarih-banner,body.sy #hazir-olma-banner{display:none!important}
body.sy #daha-panel .daha-grup{display:none!important}
body:not(.sy) #sy-daha{display:none}
#sy-eskiden{display:none}body.sporcu-uye-modu:not(.sy) #sy-eskiden{display:block}
.sy-kart,.sy-skor,.sy-bugun,#sonraki-ders-widget,#yarisma-kart-ana,.sy-not{flex-shrink:0}
.sy-kart{display:flex;align-items:center;gap:12px;padding:12px 14px;border-radius:20px;background:linear-gradient(155deg,#ffb35c,#ff7a2f 45%,#a8380b);color:#2a1405;margin-bottom:10px;box-shadow:0 12px 26px -14px rgba(255,122,47,.6)}
.sy-kart .spk-foto-kap{flex:none}.sy-kart .spk-foto{width:62px;height:62px;font-size:28px;border-width:3px}.sy-kart .spk-foto-btn{width:24px;height:24px;font-size:11px}
.sy-kart-ic{flex:1;min-width:0}.sy-kart-ad{font-family:"Baloo 2",inherit;font-size:21px;font-weight:900;line-height:1.05;overflow-wrap:anywhere}
.sy-kart-alt{font-size:12px;font-weight:800;opacity:.8;margin-top:2px}
.sy-kart-sayi{display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}.sy-kart-sayi span{font-size:11.5px;font-weight:900;background:rgba(42,20,5,.14);border-radius:999px;padding:3px 8px;white-space:nowrap}
.sy-kart .spk-ist{margin-top:0;width:auto;padding:6px 10px;grid-template-columns:1fr;flex:none}
.sy-kart .spk-ist b{font-size:22px}
.sy-skor{display:flex;align-items:center;justify-content:center;gap:10px;width:100%;min-height:60px;border:0;border-radius:18px;font:inherit;font-family:"Baloo 2",inherit;font-size:19px;font-weight:900;color:#2a1405;background:linear-gradient(90deg,#ff7a2f,#ffa04a);cursor:pointer;margin-bottom:10px;transform:none!important}
.sy-skor small{font-family:inherit;font-size:12px;font-weight:800;opacity:.75}
body.sy #sonraki-ders-widget .card{margin-bottom:10px!important;cursor:pointer}
body.sy #sonraki-ders-widget .card::after{content:"Programım ›";margin-left:auto;font-size:12px;font-weight:800;color:var(--text-muted)}
.sy-not{background:#fff6ea;color:#2a1d14;border-radius:16px;padding:10px 12px;font-size:13px;line-height:1.4;margin-bottom:10px;white-space:pre-wrap}
.sy-not b{display:block;font-size:11px;color:#c2410c;letter-spacing:.04em;white-space:normal}
.sy-bugun{border:1px solid var(--border-color);border-radius:18px;padding:4px 12px;margin-bottom:12px;background:var(--bg-main)}
.sy-bugun-bas{color:var(--text-main);display:flex;justify-content:space-between;align-items:baseline;padding:8px 0 4px;font-weight:900;font-size:14px}
.sy-bugun-bas small{font-size:12px;color:var(--text-muted);font-weight:700}
.sy-is{display:flex;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 0;border:0;border-top:1px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;text-align:left;cursor:pointer;transform:none!important;border-radius:0!important}
.sy-is-ik{width:36px;height:36px;border-radius:12px;display:grid;place-items:center;font-size:18px;flex:none;background:rgba(255,122,47,.15)}
.sy-is-ic{flex:1;min-width:0}.sy-is-ic b{display:block;font-size:14px}.sy-is-ic small{font-size:12px;color:var(--text-muted)}
.sy-is-d{font-size:11.5px;font-weight:900;border-radius:999px;padding:4px 9px;white-space:nowrap;background:rgba(245,158,11,.18);color:#f59e0b}
.sy-is.tamam .sy-is-ic b{text-decoration:line-through;opacity:.6}.sy-is.tamam .sy-is-d{background:rgba(22,163,116,.18);color:#16a374}
#sy-alt{position:fixed;inset:0;z-index:31000;background:rgba(0,0,0,.55);display:flex;align-items:flex-end;justify-content:center}
.sy-alt-k{width:min(560px,100%);max-height:86vh;max-height:86dvh;overflow-y:auto;background:var(--bg-main);color:var(--text-main);border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px));box-shadow:0 -10px 30px rgba(0,0,0,.4)}
.sy-alt-bas{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px}.sy-alt-bas b{font-size:17px}
.sy-kapat{min-height:40px;padding:0 14px;border-radius:12px;border:1px solid var(--border-color);background:transparent;color:var(--text-main);font:inherit;font-weight:800;cursor:pointer;transform:none!important}
.sy-film{display:flex;align-items:center;gap:12px;width:100%;padding:14px;margin-bottom:8px;border-radius:16px;border:1px solid var(--border-color);background:rgba(127,127,127,.08);color:var(--text-main);font:inherit;text-align:left;cursor:pointer;transform:none!important}
.sy-film span:first-child{font-size:28px}.sy-film b{display:block}.sy-film small{color:var(--text-muted)}
.sy-prog{display:flex;align-items:center;gap:10px;padding:11px 12px;border-radius:12px;border:1px solid var(--border-color);margin-bottom:6px;font-size:14px}
.sy-prog b{min-width:92px}
#sy-daha .daha-grup-baslik{margin-top:var(--space-3,12px)}
.sy-d{display:flex;align-items:center;gap:12px;width:100%;min-height:48px;padding:8px 10px;border:0;border-radius:12px;background:transparent;color:var(--text-main);font:inherit;font-size:14.5px;font-weight:700;text-align:left;cursor:pointer;transform:none!important}
.sy-d:hover{background:var(--surface-2,rgba(127,127,127,.1))}
.sy-d>span:first-child{width:26px;text-align:center;font-size:18px}
.sy-d i{margin-left:auto;font-style:normal;font-size:10px;font-weight:900;background:#ef4444;color:#fff;border-radius:999px;padding:2px 7px}
.sy-d-alt{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px;margin-top:12px;padding-top:12px;border-top:1px solid var(--border-color)}
.sy-d-alt .sy-d{font-size:13px;min-height:44px;border:1px solid var(--border-color)}
.sy-d.cikis{color:#ef4444}
.sy-sira{display:none;gap:4px;padding:4px;border-radius:14px;background:rgba(127,127,127,.12);margin:0 0 12px;flex-shrink:0}
body.sy .sy-sira{display:flex}
.sy-sira button{flex:1;min-height:42px;border:0;border-radius:11px;background:transparent;color:var(--text-main);font:inherit;font-weight:900;font-size:14px;cursor:pointer;transform:none!important}
.sy-sira button[aria-pressed=true]{background:var(--accent-orange,#ff7a2f);color:#fff}
body.sy #icerik-liderlik .panel-title,body.sy #icerik-liderlik .btn-tam-ekran-ac,body.sy #liderlik-istatistik,body.sy #icerik-klasman .dagsk-yenile-satir{display:none!important}
body.sy #icerik-liderlik .panel-header{border:0;padding:0;margin:0 0 6px;justify-content:flex-end}
body.sy-skorekran #skor-grid-paneli-baba .dagsk-yenile-fab{display:none}
.sy-uc{width:44px;height:36px;border-radius:10px;border:1px solid var(--border-color);background:rgba(255,255,255,.04);color:var(--text-main);font:inherit;font-size:20px;font-weight:900;line-height:1;cursor:pointer;flex-shrink:0;transform:none!important}
.sy-uc[aria-expanded=true]{background:var(--accent-orange,#ff7a2f);color:#fff;border-color:transparent}
#sy-secenek{display:none;padding:10px 12px 4px;border-bottom:1px solid var(--border-color);background:var(--bg-main)}
#sy-secenek.acik{display:block}
#sy-secenek > *{margin-top:0!important;margin-bottom:8px!important}
body.sy-skorekran .skor-right-panel > div:first-child,body.sy-skorekran .skor-right-panel button[onclick="karavanaEkle()"]{display:none!important}
#sy-kaydet-satir{display:grid;grid-template-columns:1fr 2fr;gap:8px;width:100%;max-width:420px;margin:2px 0 6px}
#sy-kaydet-satir > *{width:100%;min-height:52px;margin:0!important}
body.sy-skorekran #skor-kaydet-btn{font-size:17px}
#sy-secenek label{display:flex;gap:8px;align-items:center;font-size:13px}
`;
    document.head.appendChild(s);
}

// ---- düzeni uygula (giriş, Eski düzen anahtarı) ----
function syUygula() {
    syCss();
    let ac = syAktif();
    document.body.classList.toggle('sy', ac);
    syDahaKur(); sySiraKur(); sySkorYerlestir(ac && !!loggedInSporcu);
    if (!ac) syAltKapat();
}
function syDuzenSec(eski) {
    try { if (eski) localStorage.setItem('dag_sporcu_duzen', 'eski'); else localStorage.removeItem('dag_sporcu_duzen'); } catch (e) {}
    try { dahaPanelKapat(); } catch (e) {}
    syUygula();
    try { sekmeAc('ana'); } catch (e) {}
    showToast(eski ? 'Eski düzen açıldı. Daha › "Sade düzene dön" ile geri gelebilirsin.' : '✨ Sade düzen açıldı', 'success');
}

// ---- 🏠 ana ekran ----
function syAnaHTML(o) {
    syCss(); if (typeof spkCss === 'function') spkCss(); // v665: fotoğraf ve "ok ort." kutusu bu stili kullanır
    let sp = o.sp || {}, oz = null;
    try { if (typeof istVeri === 'function') oz = istVeri(sp, 30).oz; } catch (e) {}
    let ort = oz && oz.ok ? (+oz.okOrt).toFixed(1).replace('.', ',') : '—';
    let grup = [{ buyukler: 'Büyükler', yildizlar: 'Yıldızlar', kucukler: 'Küçükler', minikler: 'Minikler' }[o.g] || '', sp.yay || ''].filter(Boolean).join(' · ');
    let ad = typeof spkAd === 'function' ? spkAd(o.ad) : o.ad;
    let seri = (sp.seriler || []).length;
    let kart = `<div class="sy-kart">
        <div class="spk-foto-kap"><div class="spk-foto" style="border-color:${o.cerceveRenk || 'rgba(255,255,255,.45)'}">${o.foto ? `<img src="${syEsc(o.foto)}" alt="">` : syEsc(o.avatarEmoji || '🎯')}</div>
        ${o.fotoDegis ? `<button type="button" class="spk-foto-btn" onclick="sporcuFotoDegistir()" aria-label="Profil fotoğrafımı değiştir" title="Profil fotoğrafımı değiştir">📷</button>` : ''}</div>
        <div class="sy-kart-ic"><div class="sy-kart-ad">${syEsc(ad)}</div><div class="sy-kart-alt">${syEsc(grup)}</div>
            <div class="sy-kart-sayi"><span>Seviye ${o.sv}</span><span>💎 ${o.coin || 0}</span>${o.streak > 0 ? `<span>🔥 ${o.streak} gün</span>` : ''}</div></div>
        <button type="button" class="spk-ist" onclick="sekmeAc('gelisim')" aria-label="İstatistiklerimi aç"><div><b>${ort}</b><small>OK ORT.</small></div></button>
    </div>`;
    return `<div id="yarisma-kart-ana"></div>${kart}
        ${o.sonNot ? `<div class="sy-not"><b>KOÇUN NOTU${o.sonNot.tarih ? ' · ' + syEsc(o.sonNot.tarih) : ''}</b>${syEsc(o.sonNot.not)}</div>` : ''}
        <button type="button" class="sy-skor" onclick="sySkorGir()"><span>🎯</span>Skor gir${seri ? ` <small>· bugün ${seri} seri · ${sp.toplamSkor || 0} puan</small>` : ''}</button>
        <div id="sonraki-ders-widget" onclick="if(this.firstElementChild)syAlt('program')"></div>
        <div class="sy-bugun" id="sy-bugun"></div>
        <div id="duyuru-slayt-ana" style="margin-bottom:14px;"></div>`;
}
function sySkorGir() {
    if (!loggedInSporcu) return sekmeAc('skor');
    try { sekmeAc('skor'); skorEkraniniAc(loggedInSporcu); } catch (e) { try { sekmeAc('skor'); } catch (e2) {} }
}

// "Bugün yapacakların": anket · ev ödevi · günlük görev · bugün nasıldı (bugün seri attıysa). Yapılan üstü çizili, en alta.
let _sySenk = false, _syTv = false;
function syBugunIsler() {
    let ad = loggedInSporcu, g = aktifGrup, sp = turnuvaDB[g] && turnuvaDB[g][ad]; if (!sp) return [];
    let bugun = bugunISO(), st = sp.oyun || {}, l = [];
    let iso = (typeof bsIsoTarih === 'function') ? bsIsoTarih(new Date()) : bugun;
    try { let v = typeof tvSporcuIs === 'function' ? tvSporcuIs() : null; if (v) l.push(v); } catch (e) {} // 🎬 v665 antrenörün verdiği teknik video
    l.push({ id: 'anket', ik: '🧠', ad: 'Derse hazır mısın?', alt: '30 saniyelik anket · antrenörün görür', tamam: !!(sp.hazirOlma && sp.hazirOlma.tarih === bugun), js: 'hazirOlmaModalAc()' });
    let gorev = []; try { gorev = evOdevGorevleri(g, ad); } catch (e) {}
    let yapti = false; try { yapti = evOdevYaptiMi(g, ad, iso); } catch (e) {}
    l.push({ id: 'evodev', ik: '🏠', ad: 'Ev ödevin', alt: gorev.map((x) => x.ad).slice(0, 2).join(' · ') || '10 dakika', tamam: yapti, js: "syAlt('evodev')" });
    l.push({ id: 'gorev', ik: '⚡', ad: 'Günlük görev', alt: 'Reaksiyon oyununda hedefi geç', tamam: st.gorevTarih === bugun && !!st.gorevBitti, rozet: '+5💎', js: "sekmeAc('refleks')" });
    let bugunSeri = (sp.seriler || []).some((s) => s.tarih === bugun) || (sp.kartGecmisi || []).some((k) => k.tarih === bugun);
    if (bugunSeri) {
        let oz = null; try { oz = kyDepoOku('oz_degerlendirme')[g + '|' + ad + '|' + iso]; } catch (e) {}
        l.push({ id: 'nasil', ik: '🙂', ad: 'Bugün nasıldı?', alt: 'His · odak · yorgunluk', tamam: !!(oz && !oz.sil), js: "syAlt('nasil')" });
    }
    return l;
}
function syListeCiz() {
    let el = document.getElementById('sy-bugun'); if (!el || !loggedInSporcu) return;
    if (!_sySenk && typeof kyDepoSenkron === 'function') { _sySenk = true; Promise.all(['ev_odev', 'ev_odev_yapti', 'oz_degerlendirme'].map((a) => kyDepoSenkron(a, () => kyDepoOku(a), false).catch(() => {}))).then(syListeCiz); }
    if (typeof tvSporcuIs !== 'function' && !_syTv && typeof dagskEkYukle === 'function') { _syTv = true; dagskEkYukle('dagsk-teknik-video.js?v=1').then(syListeCiz).catch(() => { _syTv = false; }); }
    let l = syBugunIsler(), n = l.filter((x) => x.tamam).length;
    l.sort((a, b) => (a.tamam ? 1 : 0) - (b.tamam ? 1 : 0));
    el.innerHTML = `<div class="sy-bugun-bas">Bugün yapacakların<small>${n === l.length ? 'hepsi tamam 🎉' : n + '/' + l.length + ' tamam'}</small></div>`
        + l.map((x) => `<button type="button" class="sy-is${x.tamam ? ' tamam' : ''}" data-is="${x.id}" onclick="${x.js}"><span class="sy-is-ik">${x.ik}</span><span class="sy-is-ic"><b>${syEsc(x.ad)}</b><small>${syEsc(x.alt)}</small></span><span class="sy-is-d">${x.tamam ? '✓ Tamam' : (x.rozet || 'Yap')}</span></button>`).join('');
}

// ---- alttan açılan pencere: ev ödevi · bugün nasıldı · programım · filmler ----
function syAlt(tur) {
    syAltKapat();
    let baslik = { evodev: '🏠 Ev ödevin', nasil: '🙂 Bugün nasıldı?', program: '📅 Programım', film: '🎬 Filmler' }[tur] || '';
    let ic = '';
    if (tur === 'evodev') ic = '<div id="ev-odev-widget"></div>';
    else if (tur === 'nasil') ic = '<div id="gelisim-widget"></div>';
    else if (tur === 'program') ic = '<div id="haftalik-program-widget"><div style="padding:16px;text-align:center;color:var(--text-muted)">Yükleniyor…</div></div>';
    else if (tur === 'film') ic = `<button type="button" class="sy-film" onclick="syAltKapat();dagFilm3dAcYukle()"><span>🎯</span><span><b>Okun Yolculuğu · 3B film</b><small>3 dakika: yaylar, atışın 8 adımı, okun uçuşu</small></span></button>
        <button type="button" class="sy-film" onclick="syAltKapat();dagFilmAcYukle()"><span>🎬</span><span><b>Okçuluk: Bizim Hikâyemiz</b><small>3 dakika: yaylar, atış okulu, yarışmalar</small></span></button>`;
    let d = document.createElement('div'); d.id = 'sy-alt'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', baslik);
    d.innerHTML = `<div class="sy-alt-k"><div class="sy-alt-bas"><b>${baslik}</b><button type="button" class="sy-kapat" onclick="syAltKapat()">Kapat</button></div>${ic}</div>`;
    d.addEventListener('click', (e) => { if (e.target === d) syAltKapat(); });
    document.body.appendChild(d);
    if (tur === 'evodev') { try { evOdevWidgetCiz(); } catch (e) {} }
    if (tur === 'nasil') { (typeof gelisimWidgetCiz === 'function' ? Promise.resolve() : dagskEkYukle('dagsk-gelisim-plan.js?v=1')).then(() => gelisimWidgetCiz()).catch(() => {}); }
    if (tur === 'program') {
        if (_sporcuKendiDersleriCache) haftalikProgramWidgetGuncelle();
        else fetch('/api/antrenman-programi').then((r) => r.json()).then((x) => { _sporcuKendiDersleriCache = { slots: x.slots || [], fetchT: Date.now() }; haftalikProgramWidgetGuncelle(); }).catch(() => { let e = document.getElementById('haftalik-program-widget'); if (e) e.innerHTML = '<div style="padding:16px;text-align:center">Program yüklenemedi — bağlantını kontrol et.</div>'; });
    }
}
function syAltKapat() { let d = document.getElementById('sy-alt'); if (d) { d.remove(); try { syListeCiz(); } catch (e) {} } }
// Programım: yalnız sporcunun kendi dersleri (eski düzende tüm kulüp programı soluk görünüyordu)
function syProgramHTML(satirlar, ad) {
    let benim = satirlar.filter((x) => (x.s.katilimcilar || []).some((k) => k.ad === ad));
    if (!benim.length) return '<div style="padding:16px;text-align:center;color:var(--text-muted)">Henüz bir derse kayıtlı görünmüyorsun. Antrenörüne sor.</div>';
    return benim.map((x) => `<div class="sy-prog"><b>${syEsc(GUN_ADI_TR[x.gun])}</b><span>${syEsc(x.s.baslangicSaat)}${x.s.bitisSaat ? ' – ' + syEsc(x.s.bitisSaat) : ''}</span></div>`).join('');
}

// ---- ⋯ Daha: Benim · Kulüp · Öğren ----
function syDahaKur() {
    let p = document.querySelector('#daha-panel > .card'); if (!p) return;
    if (!document.getElementById('sy-eskiden')) {
        let b = document.createElement('div'); b.id = 'sy-eskiden'; b.style.marginTop = '12px';
        b.innerHTML = '<button type="button" class="sy-d" onclick="syDuzenSec(false)"><span>✨</span>Sade düzene dön</button>';
        p.appendChild(b);
    }
    let el = document.getElementById('sy-daha');
    if (!el) { el = document.createElement('div'); el.id = 'sy-daha'; p.appendChild(el); }
    if (!syAktif()) { el.innerHTML = ''; return; }
    let ad = loggedInSporcu, f = typeof basariSporcuBul === 'function' ? basariSporcuBul(ad) : null, sp = f ? f.sp : {};
    let rutin = sp && sp.rutinTarih === bugunISO();
    let duello = 0; try { duello = Object.keys(_duelloGelenMap || {}).length; } catch (e) {}
    let d = (ik, yazi, js, ek) => `<button type="button" class="sy-d" onclick="dahaPanelKapat();${js}"><span>${ik}</span>${yazi}${ek || ''}</button>`;
    el.innerHTML = `<div class="daha-grup-baslik">Benim</div>
        ${d('🏅', 'Rozetlerim', "sekmeAc('basari')")}
        ${d('🛍️', 'Mağaza', "sekmeAc('oyun')")}
        ${d('🧘', 'Rutin' + (rutin ? ' ✓' : ''), rutin ? "showToast('Bugünkü rutin tamam ✅','success')" : 'rutinBaslat(' + syJs(ad) + ')')}
        ${d('📅', 'Programım', "syAlt('program')")}
        <div class="daha-grup-baslik">Kulüp</div>
        ${d('🏆', 'Sıralama', "sekmeAc('liderlik')")}
        ${d('📡', 'Canlı skorlar', "sekmeAc('canlitakip')")}
        ${d('⚔️', 'Düello', "sekmeAc('duello')", duello ? '<i>' + duello + '</i>' : '')}
        <div class="daha-grup-baslik">Öğren</div>
        ${d('🎬', 'Filmler', "syAlt('film')")}
        ${d('📚', 'Dersler', "sekmeAc('dersicerik')")}
        ${d('🎥', 'Video ve kamera hakemi', "sekmeAc('video')")}
        ${d('🏹', 'Teknik çalışma', "sekmeAc('teknik')")}
        <div class="sy-d-alt">
            ${d('💬', 'Bize yaz', 'ihtiyacBildirAc()')}
            ${typeof pwaKuruluMu === 'function' && !pwaKuruluMu() ? d('📲', 'Telefona kur', 'kurulumRehberiAc(true)') : ''}
            ${d('🌓', 'Tema', 'toggleTheme()')}
            ${d('↩️', 'Eski düzen', 'syDuzenSec(true)')}
            <button type="button" class="sy-d cikis" onclick="sporcuCikis()"><span>🚪</span>Çıkış</button>
        </div>`;
}

// ---- 🏆 Sıralama: Liderlik (bugün) + Klasman (sezon) tek ekran ----
function sySiraKur() {
    [['icerik-liderlik', 'liderlik'], ['icerik-klasman', 'klasman']].forEach(([id, ben]) => {
        let k = document.getElementById(id); if (!k || k.querySelector('.sy-sira')) return;
        let s = document.createElement('div'); s.className = 'sy-sira'; s.setAttribute('role', 'tablist');
        s.innerHTML = `<button type="button" role="tab" aria-pressed="${ben === 'liderlik'}" onclick="sekmeAc('liderlik')">Bugün</button><button type="button" role="tab" aria-pressed="${ben === 'klasman'}" onclick="sekmeAc('klasman')">Sezon</button>`;
        let hedef = k.querySelector('#liderlik-panel') || k; hedef.insertBefore(s, hedef.firstChild);
    });
}

// ---- 🎯 skor ekranı: ⋯ seçenekleri + Kaydet tuşların altında (yalnız sporcu, sade düzen) ----
let _syYer = null;
function sySkorYerlestir(ac) {
    let kaydet = document.getElementById('skor-kaydet-btn'); if (!kaydet) return;
    if (!_syYer) {
        let bas = kaydet.parentElement, uzat = kaydet.nextElementSibling, hf = document.getElementById('hf-giris-btn'), hk = document.getElementById('hk-giris-btn'), ayar = document.getElementById('seri-ayarlari-panel');
        let oto = document.getElementById('hizli-otokaydet'), otoEt = oto ? oto.closest('label') : null, geriAl = document.querySelector('#skor-grid-paneli-baba .skor-right-panel button[onclick="sonOkuSil()"]');
        let isaret = (el) => { let c = document.createComment('sy'); el.parentNode.insertBefore(c, el); return c; };
        _syYer = { bas, parca: [kaydet, geriAl, uzat, hf, hk, ayar, otoEt].filter(Boolean).map((el) => ({ el, c: isaret(el) })) };
    }
    let menu = document.getElementById('sy-skor-menu'), kutu = document.getElementById('sy-secenek');
    if (ac) {
        document.body.classList.add('sy-skorekran');
        if (!menu) {
            menu = document.createElement('button'); menu.type = 'button'; menu.id = 'sy-skor-menu'; menu.className = 'sy-uc'; menu.textContent = '⋯';
            menu.setAttribute('aria-label', 'Seçenekler'); menu.setAttribute('aria-expanded', 'false'); menu.onclick = sySecenekAc;
            let satir = _syYer.bas.firstElementChild; satir.appendChild(menu);
        }
        if (!kutu) { kutu = document.createElement('div'); kutu.id = 'sy-secenek'; _syYer.bas.parentNode.insertBefore(kutu, _syYer.bas.nextSibling); }
        _syYer.parca.slice(2).forEach((x) => kutu.appendChild(x.el));
        // tuşların hemen altında tek satır: Geri al · Seriyi kaydet (Karavana düğmesi gizli — tuşlarda M var)
        let pad = document.getElementById('hizli-giris-pad'), satir = document.getElementById('sy-kaydet-satir');
        if (pad && !satir) { satir = document.createElement('div'); satir.id = 'sy-kaydet-satir'; pad.parentNode.insertBefore(satir, pad.nextSibling); }
        if (satir) { satir.appendChild(_syYer.parca[1].el); satir.appendChild(_syYer.parca[0].el); }
    } else {
        document.body.classList.remove('sy-skorekran');
        _syYer.parca.forEach((x) => x.c.parentNode.insertBefore(x.el, x.c.nextSibling));
        if (menu) menu.remove(); if (kutu) kutu.remove();
        let satir = document.getElementById('sy-kaydet-satir'); if (satir) satir.remove();
    }
}
function sySecenekAc() {
    let k = document.getElementById('sy-secenek'), m = document.getElementById('sy-skor-menu'); if (!k) return;
    let ac = !k.classList.contains('acik'); k.classList.toggle('acik', ac); if (m) m.setAttribute('aria-expanded', String(ac));
}
