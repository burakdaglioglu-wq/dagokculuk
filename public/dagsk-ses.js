/* 🔊 Merkezi ses katmanı (v603, 2026-12-22). dagSes.
   Kullanıcı: "oyunların ses ayarlarını yapabileyim, çok ses geliyor ve bazen bazı sesler üst üste biniyor, bunu da düzelt".
   Oyunların koduna dokunmadan bütün sesi tek yerden yönetir (sayfada en önce yüklenir):
   · Web Audio: her AudioContext'in `destination`ı → efekt kazancı → sıkıştırıcı (çok ses birden çalınca patlamasın) → gerçek çıkış.
   · Ses dosyaları (<audio>, new Audio): /ses/** konuşma (spiker, anlatıcı, isimler, kurallar; /ses/canavar/ hariç), gerisi efekt.
   · Tarayıcı konuşması (speechSynthesis): konuşma.
   · Ayar: Genel × (Konuşma | Efekt) — 'dag_ses_ayar' (bu cihazda). Oyun ayarları › 🔊 Ses düzeyi.
   · Üst üste binme: konuşmalar SIRAYLA çalar (biri bitmeden öteki başlamaz; 4 sn'den fazla bekleyen eski cümle atlanır),
     konuşma sürerken efektler kısılır, aynı efekt dosyası 90 ms içinde ikinci kez çalmaz. */
(function () {
    const A_AYAR = 'dag_ses_ayar', VARS = { genel: 0.7, konusma: 1, efekt: 0.6, sira: true, kis: true };
    let ayar = Object.assign({}, VARS); try { Object.assign(ayar, JSON.parse(localStorage.getItem(A_AYAR) || '{}')); } catch (e) { }
    const kirp = (v) => Math.max(0, Math.min(1, +v || 0));
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    let konusan = 0; // şu an çalan konuşma sayısı (ses dosyası + tarayıcı konuşması)
    const efektCarpan = () => (sessiz() ? 0 : ayar.genel * ayar.efekt * (ayar.kis && konusan > 0 ? 0.35 : 1));
    const konusmaCarpan = () => (sessiz() ? 0 : ayar.genel * ayar.konusma);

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
    const sira = []; let calanSes = null; const sonEfekt = {};
    function sesAyarla(el) {
        const k = konusmaMi(el);
        if (el.__dagSon == null || Math.abs(el.volume - el.__dagSon) > 0.001) el.__dagTaban = el.volume; // oyun kendi sesini değiştirdiyse yeni taban
        const v = kirp((el.__dagTaban == null ? 1 : el.__dagTaban) * (k ? konusmaCarpan() : efektCarpan()));
        try { el.volume = v; el.__dagSon = v; } catch (e) { }
    }
    const asilPlay = HTMLMediaElement.prototype.play;
    function konusmaBitti(el) { if (el.__dagKonusuyor) { el.__dagKonusuyor = false; konusan = Math.max(0, konusan - 1); if (calanSes === el) calanSes = null; webGuncelle(); siradaki(); } }
    function baslat(el) {
        el.__dagKonusuyor = true; konusan++; calanSes = el; webGuncelle();
        if (!el.__dagDinle) { el.__dagDinle = true; ['ended', 'pause', 'error', 'abort', 'emptied'].forEach((t) => el.addEventListener(t, () => konusmaBitti(el))); }
        sesAyarla(el); const p = asilPlay.call(el); if (p && p.catch) p.catch(() => konusmaBitti(el)); return p;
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
            u.__dagTaban = u.__dagTaban == null ? (u.volume == null ? 1 : u.volume) : u.__dagTaban; u.volume = kirp(u.__dagTaban * konusmaCarpan());
            let bitti = false; const bit = () => { if (bitti) return; bitti = true; konusan = Math.max(0, konusan - 1); webGuncelle(); siradaki(); };
            u.addEventListener('end', bit); u.addEventListener('error', bit); konusan++; webGuncelle(); asilKonus(u);
            setTimeout(() => { if (!bitti && !ss.speaking && !ss.pending) bit(); }, 15000); // olay gelmezse takılmasın
        };
        ss.speak = function (u) {
            if (!u) return; if (sessiz() || konusmaCarpan() === 0) return;
            if (!ayar.sira || konusan === 0) return konus(u);
            sira.push({ tip: 'tts', t: Date.now(), calistir: () => konus(u), coz: () => { } });
        };
        if (asilIptal) ss.cancel = function () { for (let i = sira.length - 1; i >= 0; i--) if (sira[i].tip === 'tts') sira.splice(i, 1); return asilIptal(); };
    }

    /* ---------- ayar ---------- */
    function kaydet() { try { localStorage.setItem(A_AYAR, JSON.stringify(ayar)); } catch (e) { } }
    function ayarla(k, v) { if (!(k in VARS)) return; ayar[k] = typeof VARS[k] === 'boolean' ? !!v : kirp(v); kaydet(); webGuncelle(true); document.querySelectorAll('audio').forEach((el) => { if (!el.paused) sesAyarla(el); }); }
    // deneme sesi: kısa bip (efekt) ya da kısa cümle (konuşma)
    let denemeCtx = null;
    function dene(tur) {
        if (tur === 'konusma') { if (ss && window.SpeechSynthesisUtterance) { const u = new SpeechSynthesisUtterance('Ses denemesi, harika atış!'); u.lang = 'tr-TR'; ss.speak(u); } return; }
        try { denemeCtx = denemeCtx || new (window.AudioContext || window.webkitAudioContext)(); if (denemeCtx.state === 'suspended') denemeCtx.resume(); const o = denemeCtx.createOscillator(), g = denemeCtx.createGain(), t = denemeCtx.currentTime; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.12); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35); o.connect(g); g.connect(denemeCtx.destination); o.start(t); o.stop(t + 0.4); } catch (e) { }
    }
    window.dagSes = { ayar: () => Object.assign({}, ayar), ayarla, dene, varsayilan: () => { ayar = Object.assign({}, VARS); kaydet(); webGuncelle(true); }, durum: () => ({ konusan, sira: sira.length, baglam: baglamlar.size, efekt: efektCarpan(), konusma: konusmaCarpan() }) };
})();
