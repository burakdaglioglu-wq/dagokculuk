/* 🔊 Merkezi ses katmanı (v603, 2026-12-22). dagSes.
   Kullanıcı: "oyunların ses ayarlarını yapabileyim, çok ses geliyor ve bazen bazı sesler üst üste biniyor, bunu da düzelt".
   Oyunların koduna dokunmadan bütün sesi tek yerden yönetir (sayfada en önce yüklenir):
   · Web Audio: her AudioContext'in `destination`ı → efekt kazancı → sıkıştırıcı (çok ses birden çalınca patlamasın) → gerçek çıkış.
   · Ses dosyaları (<audio>, new Audio): /ses/** konuşma (spiker, anlatıcı, isimler, kurallar; /ses/canavar/ hariç), gerisi efekt.
   · Tarayıcı konuşması (speechSynthesis): konuşma.
   · Ayar: Genel × (Motivasyon | Anlatıcı | Efekt), her kanalın kendi aç / kapa düğmesi var — 'dag_ses_ayar' (bu cihazda).
     v657 (kullanıcı: "motivasyon ses seviyesinden tut açma kapamayı elle ayarlayabileyim"): 💬 Motivasyon = /ses/an + /ses/ad (seri sonu sözü),
     anlatıcıdan ayrıldı; sıklığı da seçilir (hep / ara / az). Panel: dagSes.panelAc() — oyunun üst çubuğundaki 🔊 Ses.
   · iPad: <audio>.volume iOS'ta salt okunur (hep 1). Orada ses dosyası Web Audio kazancından geçirilir (yoksa kaydırıcı işe yaramaz).
   · Üst üste binme: konuşmalar SIRAYLA çalar (biri bitmeden öteki başlamaz; 4 sn'den fazla bekleyen eski cümle atlanır),
     konuşma sürerken efektler kısılır, aynı efekt dosyası 90 ms içinde ikinci kez çalmaz. */
(function () {
    const A_AYAR = 'dag_ses_ayar', VARS = { genel: 0.7, motiv: 1, konusma: 1, efekt: 0.6, motivAc: true, konusmaAc: true, efektAc: true, motivSik: 'hep', sira: true, kis: true };
    let ayar = Object.assign({}, VARS); try { const k = JSON.parse(localStorage.getItem(A_AYAR) || '{}'); if (k.motiv == null && k.konusma != null) k.motiv = k.konusma; Object.assign(ayar, k); } catch (e) { }
    const kirp = (v) => Math.max(0, Math.min(1, +v || 0));
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    let konusan = 0; // şu an çalan konuşma sayısı (ses dosyası + tarayıcı konuşması)
    const efektCarpan = () => (sessiz() || !ayar.efektAc ? 0 : ayar.genel * ayar.efekt * (ayar.kis && konusan > 0 ? 0.35 : 1));
    const konusmaCarpan = (motiv) => (sessiz() || !ayar[motiv ? 'motivAc' : 'konusmaAc'] ? 0 : ayar.genel * ayar[motiv ? 'motiv' : 'konusma']);

    /* ---------- Web Audio ---------- */
    const baglamlar = new Set();
    const BAC = window.BaseAudioContext || window.AudioContext || window.webkitAudioContext;
    const dGet = BAC && Object.getOwnPropertyDescriptor(BAC.prototype, 'destination');
    if (dGet && dGet.get) {
        Object.defineProperty(BAC.prototype, 'destination', { configurable: true, get() {
            const gercek = dGet.get.call(this);
            if (window.OfflineAudioContext && this instanceof window.OfflineAudioContext) return gercek;
            if (this.__dagSes) return this.__dagSes.g;
            try {
                const g = this.createGain(), k = this.createDynamicsCompressor();
                k.threshold.value = -18; k.knee.value = 12; k.ratio.value = 4; k.attack.value = 0.004; k.release.value = 0.2;
                g.connect(k); k.connect(gercek); g.gain.value = efektCarpan();
                this.__dagSes = { g, k }; baglamlar.add(this);
                return g;
            } catch (e) { return gercek; }
        } });
    }
    function webGuncelle(hizli) {
        const v = efektCarpan();
        baglamlar.forEach((c) => { try { if (c.state === 'closed') { baglamlar.delete(c); return; } const g = c.__dagSes.g.gain; g.cancelScheduledValues(c.currentTime); g.setTargetAtTime(v, c.currentTime, hizli ? 0.01 : 0.08); } catch (e) { } });
    }

    /* ---------- ses dosyaları ---------- */
    const konusmaMi = (el) => { const s = String(el.currentSrc || el.src || ''); return /\/ses\//.test(s) && !/\/ses\/canavar\//.test(s); };
    const motivMi = (el) => /\/ses\/(an|ad)\//.test(String(el.currentSrc || el.src || ''));
    const calanlar = new Set(); // kaydırıcı, çalmakta olan sese de hemen işlesin
    const volYok = (() => { try { if (localStorage.getItem('dag_sahte_ios_ses') === '1') return true; const a = new Audio(); a.volume = 0.5; return a.volume !== 0.5; } catch (e) { return false; } })();
    let sesCtx = null;
    function sesCtxAc() { if (!volYok || !BAC || !dGet) return; try { sesCtx = sesCtx || new (window.AudioContext || window.webkitAudioContext)(); if (sesCtx.state !== 'running') sesCtx.resume(); } catch (e) { } }
    if (volYok) ['pointerdown', 'touchend', 'click', 'keydown'].forEach((t) => document.addEventListener(t, sesCtxAc, { capture: true, passive: true }));
    function kazanc(el) { // yalnız iOS: dosya → kazanç → gerçek çıkış
        if (el.__dagG) return el.__dagG; sesCtxAc(); if (!sesCtx || sesCtx.state !== 'running') return null;
        try { const g = sesCtx.createGain(); sesCtx.createMediaElementSource(el).connect(g); g.connect(dGet.get.call(sesCtx)); el.__dagG = g; return g; } catch (e) { return null; }
    }
    const sira = []; let calanSes = null; const sonEfekt = {};
    function sesAyarla(el) {
        const k = konusmaMi(el);
        if (el.__dagSon == null || Math.abs(el.volume - el.__dagSon) > 0.001) el.__dagTaban = el.volume; // oyun kendi sesini değiştirdiyse yeni taban
        const v = kirp((el.__dagTaban == null ? 1 : el.__dagTaban) * (k ? konusmaCarpan(motivMi(el)) : efektCarpan()));
        if (volYok) { const g = kazanc(el); if (g) { g.gain.value = v; el.muted = false; } else el.muted = v === 0; return; }
        try { el.volume = v; el.__dagSon = v; } catch (e) { }
    }
    const asilPlay = HTMLMediaElement.prototype.play;
    function konusmaBitti(el) { calanlar.delete(el); if (el.__dagKonusuyor) { el.__dagKonusuyor = false; konusan = Math.max(0, konusan - 1); if (calanSes === el) calanSes = null; webGuncelle(); siradaki(); } }
    function baslat(el) {
        el.__dagKonusuyor = true; konusan++; calanSes = el; webGuncelle();
        if (!el.__dagDinle) { el.__dagDinle = true; ['ended', 'pause', 'error', 'abort', 'emptied'].forEach((t) => el.addEventListener(t, () => konusmaBitti(el))); }
        calanlar.add(el); sesAyarla(el); const p = asilPlay.call(el); if (p && p.catch) p.catch(() => konusmaBitti(el)); return p;
    }
    function siradaki() {
        if (konusan > 0) return; // tarayıcı konuşması ya da başka ses sürüyor
        while (sira.length) {
            const q = sira.shift();
            if (Date.now() - q.t > 4000) { q.coz(); continue; } // çok bekledi → artık geçmiş bir an, atla
            if (q.tip === 'ses') { const p = baslat(q.el); if (p && p.then) p.then(q.coz, q.coz); else q.coz(); }
            else { q.calistir(); q.coz(); }
            return;
        }
    }
    HTMLMediaElement.prototype.play = function () {
        if (!(this instanceof HTMLAudioElement)) return asilPlay.apply(this, arguments); // videolar dokunulmaz
        if (!konusmaMi(this)) {
            const s = String(this.currentSrc || this.src || ''), n = performance.now();
            if (s && sonEfekt[s] && n - sonEfekt[s] < 90 && this.currentTime === 0) return Promise.resolve(); // aynı efekt üst üste
            sonEfekt[s] = n; sesAyarla(this); return asilPlay.apply(this, arguments);
        }
        if (this.__dagKonusuyor) { sesAyarla(this); return asilPlay.apply(this, arguments); }
        if (konusmaCarpan(motivMi(this)) === 0) { calanlar.add(this); sesAyarla(this); return asilPlay.apply(this, arguments); } // kapalı kanal: sessiz akar (oyunun sırası bozulmaz), ötekileri bekletmez, efektleri kısmaz
        if (!ayar.sira || konusan === 0) return baslat(this);
        const el = this; return new Promise((coz) => { sira.push({ tip: 'ses', el, t: Date.now(), coz }); });
    };

    const asilPause = HTMLMediaElement.prototype.pause;
    HTMLMediaElement.prototype.pause = function () { for (let i = sira.length - 1; i >= 0; i--) if (sira[i].el === this) { const q = sira.splice(i, 1)[0]; q.coz(); } return asilPause.apply(this, arguments); }; // sırada bekleyen konuşmayı oyun iptal ederse sonra çalmasın

    /* ---------- tarayıcı konuşması ---------- */
    const ss = window.speechSynthesis;
    if (ss && ss.speak) {
        const asilKonus = ss.speak.bind(ss), asilIptal = ss.cancel ? ss.cancel.bind(ss) : null;
        const konus = (u) => {
            u.__dagTaban = u.__dagTaban == null ? (u.volume == null ? 1 : u.volume) : u.__dagTaban; u.volume = kirp(u.__dagTaban * konusmaCarpan(u.__dagMotiv));
            let bitti = false; const bit = () => { if (bitti) return; bitti = true; konusan = Math.max(0, konusan - 1); webGuncelle(); siradaki(); };
            u.addEventListener('end', bit); u.addEventListener('error', bit); konusan++; webGuncelle(); asilKonus(u);
            setTimeout(() => { if (!bitti && !ss.speaking && !ss.pending) bit(); }, 15000); // olay gelmezse takılmasın
        };
        ss.speak = function (u) {
            if (!u) return; if (konusmaCarpan(u.__dagMotiv) === 0) return;
            if (!ayar.sira || konusan === 0) return konus(u);
            sira.push({ tip: 'tts', t: Date.now(), calistir: () => konus(u), coz: () => { } });
        };
        if (asilIptal) ss.cancel = function () { for (let i = sira.length - 1; i >= 0; i--) if (sira[i].tip === 'tts') sira.splice(i, 1); return asilIptal(); };
    }

    /* ---------- ayar ---------- */
    function kaydet() { try { localStorage.setItem(A_AYAR, JSON.stringify(ayar)); } catch (e) { } }
    function ayarla(k, v) { if (!(k in VARS)) return; ayar[k] = typeof VARS[k] === 'boolean' ? !!v : typeof VARS[k] === 'string' ? String(v) : kirp(v); kaydet(); tazele(); }
    function tazele() { webGuncelle(true); document.querySelectorAll('audio').forEach((el) => calanlar.add(el)); calanlar.forEach((el) => { if (el.paused) calanlar.delete(el); else sesAyarla(el); }); dugmeler(); }
    // deneme sesi: kısa bip (efekt) ya da kısa cümle (konuşma)
    let denemeCtx = null, denemeEl = null, denemeNo = 0;
    function dene(tur) {
        if (tur === 'motiv' || tur === 'konusma') { // kayıtlı gerçek ses; robot ses değil
            const a = new Audio(tur === 'motiv' ? '/ses/an/genel-0-' + (denemeNo++ % 3) + '.mp3?v=9' : '/ses/kural/kup.mp3?v=1'); if (denemeEl) denemeEl.pause(); denemeEl = a; a.play().catch(() => { }); if (tur === 'konusma') setTimeout(() => { if (denemeEl === a) a.pause(); }, 5000); return;
        }
        if (tur === 'robot') { if (ss && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance('Ses denemesi, harika atış!'); u.lang = 'tr-TR'; ss.speak(u); } return; }
        try { denemeCtx = denemeCtx || new (window.AudioContext || window.webkitAudioContext)(); if (denemeCtx.state === 'suspended') denemeCtx.resume(); const o = denemeCtx.createOscillator(), g = denemeCtx.createGain(), t = denemeCtx.currentTime; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(denemeCtx.destination); o.start(t); o.stop(t + 0.4); } catch (e) { }
    }
    /* ---------- 🔊 panel (v657) ---------- */
    const KANAL = [['motiv', '💬', 'Motivasyon', 'Seri sonunda çocuğa söylenen söz'], ['konusma', '🎙️', 'Anlatıcı', 'Kurallar, oyun anlatımı, spiker'], ['efekt', '🎵', 'Efekt ve müzik', 'Ok, vuruş, alkış, müzik']];
    const SIK = [['hep', 'Her seride'], ['ara', 'Arada bir'], ['az', 'Yalnız özel anlarda']];
    const yuzde = (v) => Math.round(v * 100);
    const anKapali = () => { try { return localStorage.getItem('dag_km_an_kapali') === '1'; } catch (e) { return false; } };
    const anahtar = (acik, is, ad, id) => '<button type="button" class="dsp-an' + (acik ? ' ac' : '') + '" role="switch" aria-checked="' + !!acik + '" aria-label="' + ad + '"' + (id ? ' id="' + id + '"' : '') + ' onclick="dagSes.is(\'' + is + '\')"><i></i><span>' + (acik ? 'Açık' : 'Kapalı') + '</span></button>';
    function panelHTML() {
        const ses = sessiz(), kay = (k, ac) => '<input type="range" id="kmses-' + k + '" min="0" max="100" step="5" value="' + yuzde(ayar[k]) + '" style="--p:' + yuzde(ayar[k]) + '%"' + (ac ? '' : ' disabled') + ' oninput="dagSes.ayarla(\'' + k + '\',this.value/100);this.style.setProperty(\'--p\',this.value+\'%\');this.nextElementSibling.textContent=this.value+\'%\'" aria-label="' + k + ' ses düzeyi"><b class="dsp-y">' + yuzde(ayar[k]) + '%</b>';
        const oyunMu = typeof window.kmOyunSesliDegistir === 'function' || typeof kmOyunSesliDegistir === 'function';
        const mod = (ad) => { try { return ad === 'sesli' ? !!_kmOyunSesliMod : !!_kmOyunDramatikMod; } catch (e) { return false; } };
        return '<div class="dsp kmses' + (ses ? ' sus' : '') + '"><div class="dsp-k genel"><div class="dsp-b"><b>🔊 Bütün sesler</b><small>Tek dokunuşla hepsini sustur ya da aç</small></div>' + anahtar(!ses, 'hepsi', 'Bütün sesler', 'dsp-hepsi') + '<div class="dsp-s">' + kay('genel', !ses) + '<button type="button" class="dsp-d" onclick="dagSes.dene(\'efekt\')" aria-label="Dene">▶</button></div></div>'
            + KANAL.map((k) => { const ac = ayar[k[0] + 'Ac']; return '<div class="dsp-k' + (ac ? '' : ' kap') + '" data-kanal="' + k[0] + '"><div class="dsp-b"><b>' + k[1] + ' ' + k[2] + '</b><small>' + k[3] + '</small></div>' + anahtar(ac, k[0] + 'Ac', k[2], 'dsp-' + k[0]) + '<div class="dsp-s">' + kay(k[0], ac && !ses) + '<button type="button" class="dsp-d" onclick="dagSes.dene(\'' + k[0] + '\')" aria-label="' + k[2] + ' dene">▶</button></div>'
                + (k[0] === 'motiv' ? '<div class="dsp-sik" role="group" aria-label="Ne sıklıkta">' + SIK.map((q) => '<button type="button" data-sik="' + q[0] + '" class="' + (ayar.motivSik === q[0] ? 'ac' : '') + '" aria-pressed="' + (ayar.motivSik === q[0]) + '" onclick="dagSes.is(\'sik\',\'' + q[0] + '\')">' + q[1] + '</button>').join('') + '</div>' : '') + '</div>'; }).join('')
            + '<div class="dsp-k ince"><div class="dsp-b"><b>Konuşurken efektleri kıs</b></div>' + anahtar(ayar.kis, 'kis', 'Konuşurken efektleri kıs') + '</div><div class="dsp-k ince"><div class="dsp-b"><b>Konuşmalar sırayla</b><small>Üst üste binmez</small></div>' + anahtar(ayar.sira, 'sira', 'Konuşmalar sırayla') + '</div>'
            + (oyunMu ? '<div class="dsp-k ince"><div class="dsp-b"><b>🎬 Büyük ok anı</b><small>Seriden sonra okları ekranda büyük gösterir</small></div>' + anahtar(!anKapali(), 'an', 'Büyük ok anı') + '</div><div class="dsp-k ince"><div class="dsp-b"><b>🥁 Dramatik açıklama</b><small>Sonuçtan önce davul çalar</small></div>' + anahtar(mod('dramatik'), 'dramatik', 'Dramatik açıklama') + '</div><div class="dsp-k ince"><div class="dsp-b"><b>📢 Sonucu sesli oku</b><small>Puanı bilgisayar sesiyle okur</small></div>' + anahtar(mod('sesli'), 'sesli', 'Sonucu sesli oku') + '</div>' : '')
            + '<button type="button" class="dsp-sifir kmses-sifir" onclick="dagSes.is(\'sifir\')">↺ Varsayılana dön</button></div>';
    }
    function css() {
        if (document.getElementById('dsp-css')) return; const st = document.createElement('style'); st.id = 'dsp-css';
        st.textContent = '#dsp-perde{position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.45);display:flex;justify-content:flex-end}#dsp-kutu{width:min(430px,100%);height:100%;overflow:auto;background:#141a26;color:#f2f5fa;padding:14px 16px calc(20px + env(safe-area-inset-bottom,0px));box-shadow:-12px 0 40px rgba(0,0,0,.5);font-family:Nunito,Inter,system-ui,sans-serif}'
            + '.dsp-ust{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px;position:sticky;top:-14px;background:inherit;padding:8px 0;z-index:2}#dsp-kutu .dsp-ust{background:#141a26}.dsp-ust h3{margin:0;font-size:21px;font-weight:900}.dsp-ust button{min-width:48px;min-height:48px;border:0;border-radius:12px;background:#263044;color:#fff;font-size:20px;cursor:pointer}'
            + '.kmses.dsp{display:grid;gap:8px;margin:0;padding:0;border:0;background:none;color:inherit}.dsp-k{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px 12px;align-items:center;padding:12px 14px;border-radius:14px;background:#1d2636;color:#f2f5fa}.dsp-k.genel{background:#17427d}.dsp-k.ince{padding:8px 14px}.dsp-b b{display:block;font-size:16.5px;font-weight:900}.dsp-b small{display:block;font-size:13.5px;color:#b9c5d8;line-height:1.3}'
            + '.dsp-s{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) 48px 48px;gap:10px;align-items:center}.dsp-s input{-webkit-appearance:none;appearance:none;width:100%;height:48px;background:none;margin:0;cursor:pointer;touch-action:pan-y}.dsp-s input::-webkit-slider-runnable-track{height:12px;border-radius:8px;background:linear-gradient(90deg,#ffd23c var(--p),#3b475d var(--p))}.dsp-s input::-webkit-slider-thumb{-webkit-appearance:none;width:32px;height:32px;margin-top:-10px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.5)}.dsp-s input::-moz-range-track{height:12px;border-radius:8px;background:linear-gradient(90deg,#ffd23c var(--p),#3b475d var(--p))}.dsp-s input::-moz-range-thumb{width:32px;height:32px;border:0;border-radius:50%;background:#fff}'
            + '.dsp-y{font-size:16px;text-align:right;font-variant-numeric:tabular-nums}.dsp-d{min-height:48px;border:0;border-radius:12px;background:#34415a;color:#fff;font-size:16px;cursor:pointer}.dsp-k.kap .dsp-s,.dsp-k.kap .dsp-sik{display:none}.dsp.sus .dsp-k:not(.genel){opacity:.45}'
            + '.dsp-an{display:flex;align-items:center;gap:8px;min-height:48px;padding:0 4px;border:0;background:none;color:#b9c5d8;font:900 14px Nunito,Inter,system-ui,sans-serif;cursor:pointer}.dsp-an span{min-width:46px;text-align:left}.dsp-an i{position:relative;width:54px;height:30px;border-radius:20px;background:#46536b;flex:none;transition:background .15s}.dsp-an i::after{content:"";position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .15s}.dsp-an.ac{color:#fff}.dsp-an.ac i{background:#2fae62}.dsp-an.ac i::after{transform:translateX(24px)}'
            + '.dsp-sik{grid-column:1/-1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.dsp-sik button{min-height:48px;border:0;border-radius:12px;background:#34415a;color:#fff;font:800 14px/1.15 Nunito,Inter,system-ui,sans-serif;cursor:pointer;padding:4px}.dsp-sik button.ac{background:#ffd23c;color:#1a1503}.dsp-sifir{min-height:48px;border:1px solid #46536b;border-radius:12px;background:none;color:#dfe7f3;font:800 15px Nunito,Inter,system-ui,sans-serif;cursor:pointer}'
            + '.dsp button:focus-visible,.dsp input:focus-visible,.dsp-ust button:focus-visible{outline:3px solid #7db8ff;outline-offset:2px}@media (prefers-reduced-motion:reduce){.dsp-an i,.dsp-an i::after{transition:none}}';
        document.head.appendChild(st);
    }
    function ciz() { document.querySelectorAll('.dsp').forEach((d) => { const y = d.parentNode && d.parentNode.id === 'dsp-kutu' ? d.parentNode.scrollTop : 0, yeni = document.createElement('div'); yeni.innerHTML = panelHTML(); const kutu = d.parentNode; d.replaceWith(yeni.firstChild); if (y) kutu.scrollTop = y; }); dugmeler(); }
    function dugmeler() { document.querySelectorAll('.dag-ses-dug').forEach((b) => { const i = b.querySelector('i'); if (i) i.textContent = sessiz() ? '🔇' : '🔊'; }); }
    function panelAc() {
        panelKapat(); css(); const p = document.createElement('div'); p.id = 'dsp-perde'; p.innerHTML = '<div id="dsp-kutu" role="dialog" aria-modal="true" aria-label="Ses ayarları"><div class="dsp-ust"><h3>Ses ve gösterim</h3><button type="button" onclick="dagSes.panelKapat()" aria-label="Kapat">✕</button></div>' + panelHTML() + '</div>';
        p.addEventListener('click', (e) => { if (e.target === p) panelKapat(); });
        (document.fullscreenElement || document.webkitFullscreenElement || document.body).appendChild(p);
        document.addEventListener('keydown', escKapat, true);
    }
    function escKapat(e) { if (e.key === 'Escape') { e.stopPropagation(); panelKapat(); } }
    function panelKapat() { document.removeEventListener('keydown', escKapat, true); const p = document.getElementById('dsp-perde'); if (p) p.remove(); if (denemeEl) { denemeEl.pause(); denemeEl = null; } }
    function is(k, v) {
        if (k === 'hepsi') { if (typeof kmOyunSesTumuDegis === 'function') kmOyunSesTumuDegis(true); else { try { if (sessiz()) localStorage.removeItem('dag_km_oyun_sessiz'); else localStorage.setItem('dag_km_oyun_sessiz', '1'); } catch (e) { } } tazele(); }
        else if (k === 'sik') ayarla('motivSik', v);
        else if (k === 'an') { try { localStorage.setItem('dag_km_an_kapali', anKapali() ? '0' : '1'); } catch (e) { } try { if (typeof anTazele === 'function') anTazele(_kmOyunAktifTema); } catch (e) { } }
        else if (k === 'dramatik') { try { kmOyunDramatikDegistir(); } catch (e) { } } else if (k === 'sesli') { try { kmOyunSesliDegistir(); } catch (e) { } }
        else if (k === 'sifir') window.dagSes.varsayilan();
        else if (k in VARS) ayarla(k, !ayar[k]);
        ciz();
    }
    // Seri sonu sözü bu seride çalsın mı? ozel: rekor, ilk sarı gibi an. 'ara' = iki seriden biri.
    let motivSay = 0;
    function motivSirasi(ozel) { if (konusmaCarpan(true) === 0) return false; if (ozel || ayar.motivSik === 'hep') return true; if (ayar.motivSik === 'az') return false; return motivSay++ % 2 === 0; }
    window.dagSes = { panelHTML: () => { css(); return panelHTML(); }, panelAc, panelKapat, is, tazele, motivSirasi, iosYolu: () => ({ volYok, ctx: sesCtx && sesCtx.state }), ayar: () => Object.assign({}, ayar), ayarla, dene, varsayilan: () => { ayar = Object.assign({}, VARS); kaydet(); tazele(); }, durum: () => ({ konusan, sira: sira.length, baglam: baglamlar.size, efekt: efektCarpan(), konusma: konusmaCarpan(), motiv: konusmaCarpan(true) }) };
})();
