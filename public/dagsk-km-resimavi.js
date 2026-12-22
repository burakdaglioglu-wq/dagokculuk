/* ================================================================================================
   🔦 GÖLGE AVI — Karışık Sınıf › Oyunlar teması 'resimavi' (v606, 2026-12-22; eski adı Resim Avı, v447).
   Kullanıcı: "resim bulma oyununu geliştirelim, tamamen tasarımını değiştirelim, çocukların ilgisini çeksin" → 3 taslaktan
   "A · Gölge Avı" seçildi (tests/e2e/_cikti/fikir/resim-A-golge.png).
   OYUN: perdeli sahnede kulübün hayvan karakterlerinden birinin kapkara GÖLGESİ. Eşiği geçen her ok bir SPOT IŞIĞI yakar:
   ışığın düştüğü yer renklenir. Okun hedefte gittiği yön = gölgenin o tarafı (sarı ortayı aydınlatır); 10/X büyük ışık.
   Konum girilmediyse puana göre rastgele, karanlık kalan bir yer. Sınıf tahmin eder, koç büyük renkli şıkka dokunur:
   doğru → karakter tamamen görünür, dans eder, konfeti; yanlış → bir can. Canlar bitince gölge kaçar ama kim olduğu görünür.
   v609 ("yine çok belli oluyor" → kullanıcı seçti): YAKIN ÇEKİM (Kolay ×1.7 · Normal ×2.3 · Zor ×3, karakterin rastgele dolu bir
   yerine odaklı; bilinince uzaklaşır), şıklarda emoji yok, yanlış şıklar BENZER hayvanlardan (aynı renk / aynı tür).
   v608 (kullanıcı: "çok kolay oldu, ok atmadan bildiler"): gölgenin ŞEKLİ artık görünmez — sahne zifiri karanlık, yalnız ışık
   dairesi görünür; ışıklar küçüldü; ilk ışık yanmadan şıklar kilitli; can 2 (şıkları sırayla denemek işe yaramasın); koleksiyonda bulunmayan "?".
   Bulunan karakterler 🗂️ Gölge koleksiyonuna girer (kalıcı). Yıldız yok (STANDING: KM oyunlarında yıldız yok).
   ZORLUK: Kolay 5+ · 3 şık · büyük ışık · Normal 7+ · 4 şık · Zor 8+ · 6 şık · küçük ışık.
   KABUK: rsmSahneKur · rsmGuncelle · rsmSeri · rsmAnlik · rsmGeriYukle · rsmSporcu (app.js değişmedi; skor girişi ortak dock)
   DURUM 'dag_km_resimavi_<konum>' günlük (tarih değişince sıfır) · KALICI 'dag_km_rsmgolge_<konum>' (koleksiyon).
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const W = 1280, H = 720;
    const K = window.kmKit;
    const sec = (a) => a[Math.floor(Math.random() * a.length)];
    const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function bugun() { return typeof bugunISO === 'function' ? bugunISO() : new Date().toISOString().slice(0, 10); }
    function konum() { return (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan'; }
    function okDeger(v) { v = String(v); return v === 'X' ? 10 : v === 'M' ? 0 : (+v || 0); }
    function aktif() { const l = K.liste(); return l[K.ai()] || null; }

    /* ---------- SES ---------- */
    let AC = null;
    function sesAcik() { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1' && localStorage.getItem('dag_rsm_ses') !== '0'; } catch (e) { return true; } }
    function ses(t) {
        if (!sesAcik()) return;
        try {
            AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const n = AC.currentTime;
            const ton = (f, d, tip, v, f2, g0) => { const o = AC.createOscillator(), g = AC.createGain(), b = n + (g0 || 0); o.type = tip || 'sine'; o.frequency.setValueAtTime(f, b); if (f2) o.frequency.exponentialRampToValueAtTime(f2, b + d); g.gain.setValueAtTime(v || .15, b); g.gain.exponentialRampToValueAtTime(.001, b + d); o.connect(g).connect(AC.destination); o.start(b); o.stop(b + d + .02); };
            ({
                cek: () => ton(900, .12, 'triangle', .06, 1600),
                isik: () => { ton(520, .08, 'square', .05); ton(1040, .35, 'sine', .09, 1560, .05); },
                iska: () => ton(300, .25, 'sine', .08, 150),
                dogru: () => [523, 659, 784, 1046, 1318].forEach((f, i) => ton(f, .35, 'triangle', .12, null, i * .1)),
                yanlis: () => { ton(300, .3, 'sawtooth', .08, 200); ton(200, .4, 'sawtooth', .08, 120, .25); },
                kacti: () => { ton(400, .5, 'sine', .1, 120); },
                sec: () => ton(880, .07, 'square', .05)
            })[t]();
        } catch (e) { }
    }

    /* ---------- VERİ ---------- */
    const DZ = {
        kolay: { ad: '🐣 Kolay', d: '5+ ok ışık yakar · 3 şık · büyük ışık', esik: 5, sik: 3, r: .14, can: 2, zs: 1.7 },
        normal: { ad: '🦊 Normal', d: '7+ ok ışık yakar · 4 şık', esik: 7, sik: 4, r: .11, can: 2, zs: 2.3 },
        zor: { ad: '🧠 Zor', d: '8+ ok ışık yakar · 6 şık · küçük ışık', esik: 8, sik: 6, r: .08, can: 2, zs: 3 }
    };
    const HK = '/hayvankarakter/';
    // [ad, emoji, resim] — kulübün karakter havuzundaki hayvanlar (her ad bir kez)
    const KAR = [
        ['Kaplan', '🐯', 'yeni2/kaplan.webp'], ['Ahtapot', '🐙', 'yeni/ahtapot.webp'], ['Zebra', '🦓', 'yeni/zebra.webp'], ['Yılan', '🐍', 'yeni/yilan.webp'],
        ['Bukalemun', '🦎', 'yeni/bukalemun.webp'], ['Arı', '🐝', 'yeni/bal-arisi.webp'], ['Tilki', '🦊', 'yeni2/neseli-tilki.webp'], ['Yunus', '🐬', 'yeni/yunus.webp'],
        ['Salyangoz', '🐌', 'yeni/salyangoz.webp'], ['Istakoz', '🦞', 'yeni/istakoz.webp'], ['Balon Balığı', '🐡', 'yeni/balon-baligi.webp'], ['Kedi', '🐱', 'yeni/kedi.webp'],
        ['Timsah', '🐊', 'yeni/timsah.webp'], ['Baykuş', '🦉', 'yeni2/baykus.webp'], ['Su Aygırı', '🦛', 'yeni2/su-aygiri.webp'], ['Kunduz', '🦫', 'yeni2/kunduz.webp'],
        ['Yarasa', '🦇', 'yeni2/yarasa.webp'], ['Tavuk', '🐔', 'yeni2/tavuk.webp'], ['Goril', '🦍', 'yeni2/goril.webp'], ['At', '🐴', 'yeni2/gozluklu-at.webp'],
        ['Ördek', '🦆', 'yeni2/yildiz-ordek.webp'], ['Dağ Sıçanı', '🐿️', 'yeni2/havali-dag-sicani.webp'], ['Kaplumbağa', '🐢', 'parcalar/hayvan-1.png'], ['Kurbağa', '🐸', 'parcalar/hayvan-2.png'],
        ['Kirpi', '🦔', 'parcalar/hayvan-3.png'], ['Köpek', '🐶', 'parcalar/hayvan-4.png'], ['Ayı', '🐻', 'parcalar/hayvan-5.png'], ['Tembel Hayvan', '🦥', 'parcalar/hayvan-6.png'],
        ['Zürafa', '🦒', 'parcalar/hayvan-7.png'], ['Penguen', '🐧', 'parcalar/hayvan-9.png']
    ];
    const BENZER = {
        'Kaplan': ['turuncu', 'kedigil'], 'Kedi': ['turuncu', 'kedigil'], 'Tilki': ['turuncu', 'kopek'], 'Köpek': ['turuncu', 'kopek'], 'At': ['turuncu', 'buyuk'], 'Dağ Sıçanı': ['turuncu', 'kemirgen'],
        'Kunduz': ['kahve', 'kemirgen'], 'Kirpi': ['kahve', 'kemirgen'], 'Ayı': ['kahve', 'buyuk'], 'Tembel Hayvan': ['kahve', 'maymun'], 'Baykuş': ['kahve', 'kus'],
        'Yılan': ['yesil', 'surungen'], 'Bukalemun': ['yesil', 'surungen'], 'Timsah': ['yesil', 'surungen'], 'Kaplumbağa': ['yesil', 'surungen'], 'Kurbağa': ['yesil', 'surungen'],
        'Arı': ['sari', 'bocek'], 'Balon Balığı': ['sari', 'deniz'], 'Ördek': ['sari', 'kus'], 'Zürafa': ['sari', 'buyuk'],
        'Ahtapot': ['kirmizi', 'deniz'], 'Istakoz': ['kirmizi', 'deniz'], 'Salyangoz': ['kirmizi', 'bocek'],
        'Zebra': ['gri', 'buyuk'], 'Su Aygırı': ['gri', 'buyuk'], 'Goril': ['gri', 'maymun'], 'Yarasa': ['gri', 'kus'], 'Penguen': ['gri', 'kus'], 'Yunus': ['gri', 'deniz'], 'Tavuk': ['gri', 'kus']
    };
    function benzerlik(a, b) { const x = BENZER[a] || [], y = BENZER[b] || []; return (x[0] && x[0] === y[0] ? 2 : 0) + (x[1] && x[1] === y[1] ? 1.5 : 0); }
    const SIK_RENK = ['#ffd23f', '#7dd3fc', '#ff9ec7', '#a8e6a1', '#c9a6ff', '#ffb36b'];
    function karBul(ad) { return KAR.find((k) => k[0] === ad) || KAR[0]; }
    function emojiOf(ad) { return karBul(ad)[1]; }

    /* ---------- KALICI: koleksiyon ---------- */
    let _kal = null, _kalHam = null, _kalKonum = null;
    function kalAnahtar() { return 'dag_km_rsmgolge_' + konum(); }
    function kal() {
        if (_kalKonum !== konum()) { _kal = null; _kalHam = null; _kalKonum = konum(); }
        let ham = null; try { ham = localStorage.getItem(kalAnahtar()); } catch (e) { }
        if (ham !== _kalHam) { _kalHam = ham; try { _kal = ham ? JSON.parse(ham) : null; } catch (e) { _kal = null; } }
        if (!_kal || typeof _kal !== 'object') _kal = { bulunan: {}, oynanan: 0 };
        _kal.bulunan = _kal.bulunan || {}; _kal.oynanan = _kal.oynanan || 0;
        return _kal;
    }
    function kalKaydet() { try { _kalHam = JSON.stringify(_kal); localStorage.setItem(kalAnahtar(), _kalHam); } catch (e) { } }

    /* ---------- DURUM ---------- */
    let _st = null, _stHam = null, _stKonum = null;
    function anahtar() { return 'dag_km_resimavi_' + konum(); }
    function bosDurum(zor) { const st = { tarih: bugun(), zor: DZ[zor] ? zor : 'normal', faz: 'basla', hepAtan: [], toplamOk: 0, katki: {}, no: 0, golge: true }; golgeKur(st); return st; }
    // sıradaki gölge: koleksiyonda olmayanlardan (hepsi bulunduysa herhangi biri; son oynananı tekrarlama)
    function golgeKur(st) {
        const Kl = kal(), Z = DZ[st.zor] || DZ.normal, once = st.ad;
        let aday = KAR.filter((k) => !Kl.bulunan[k[0]] && k[0] !== once); if (!aday.length) aday = KAR.filter((k) => k[0] !== once);
        const k = sec(aday); st.ad = k[0]; st.no = (st.no || 0) + 1;
        st.esik = st.esikEl || Z.esik; st.can = Z.can || 2; st.canMax = st.can; st.elenen = []; st.isik = []; st.seri = 0; st.turAtan = []; st.son = []; st.sonuc = null;
        st.secenek = karistir([k[0]].concat(KAR.filter((x) => x[0] !== k[0]).map((x) => ({ a: x[0], p: benzerlik(k[0], x[0]) + Math.random() * .9 })).sort((a, b) => b.p - a.p).slice(0, Z.sik - 1).map((x) => x.a)));
        st.zs = Z.zs || 1; st.odak = null;
    }
    function durum() {
        if (_stKonum !== konum()) { _st = null; _stHam = null; _stKonum = konum(); }
        let ham = null; try { ham = localStorage.getItem(anahtar()); } catch (e) { }
        if (ham !== _stHam) { _stHam = ham; try { _st = ham ? JSON.parse(ham) : null; } catch (e) { _st = null; } }
        if (!_st || _st.tarih !== bugun() || !_st.golge || !_st.isik || !_st.secenek) { _st = bosDurum(_st && _st.zor); kaydet(); }
        return _st;
    }
    function kaydet() { try { _stHam = JSON.stringify(_st); localStorage.setItem(anahtar(), _stHam); } catch (e) { } }

    /* ---------- GÖLGE HARİTASI (resmin dolu yerleri) ---------- */
    // Kutunun oranı KW×KH (em). Resim içine "contain" yerleşir; 32×29 ızgarada hangi hücrede karakter var, ona bakılır.
    const KW = 46, KH = 42, GX = 32, GY = 29, MX = 68; // MX: sahnenin ortası (em) — solda Skor Gir paneli açılır, sağda şıklar
    const _harita = {};
    function harita(ad) {
        if (_harita[ad]) return _harita[ad] === 'yuk' ? null : _harita[ad];
        _harita[ad] = 'yuk';
        const img = new Image(); img.onload = () => {
            try {
                const c = document.createElement('canvas'); c.width = GX; c.height = GY; const g = c.getContext('2d', { willReadFrequently: true });
                const o = Math.min(GX / img.naturalWidth, GY / img.naturalHeight), w = img.naturalWidth * o, h = img.naturalHeight * o;
                g.drawImage(img, (GX - w) / 2, (GY - h) / 2, w, h); const d = g.getImageData(0, 0, GX, GY).data, l = [];
                for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) if (d[(y * GX + x) * 4 + 3] > 60) l.push([(x + .5) / GX, (y + .5) / GY]);
                _harita[ad] = l.length ? l : null; if (!l.length) delete _harita[ad];
            } catch (e) { delete _harita[ad]; }
        };
        img.onerror = () => { delete _harita[ad]; }; img.src = HK + karBul(ad)[2]; return null;
    }
    // yakın çekim: resim kutunun zs katı, odak noktası görünen kutunun ortasında. p (resim kutusu 0..1) → görünen kutu 0..1
    function zs(st) { return st.zs || 1; }
    function od(st) { return st.odak || { x: .5, y: .5 }; }
    function gor(st, p) { const o = od(st), z = zs(st); return [.5 + (p[0] - o.x) * z, .5 + (p[1] - o.y) * z]; }
    function odakEmin(st) {
        if (st.odak || zs(st) <= 1) return; if (st.isik.length) { st.odak = { x: .5, y: .5 }; return; } const h = harita(st.ad); if (!h) return;
        const aday = karistir(h).slice(0, 40).map((p) => { const o = { x: p[0], y: p[1] }, z = zs(st); let n = 0; h.forEach((q) => { const u = .5 + (q[0] - o.x) * z, v = .5 + (q[1] - o.y) * z; if (u > .05 && u < .95 && v > .05 && v < .95) n++; }); return { o, n }; }).sort((a, b) => b.n - a.n);
        const iyi = aday.slice(0, Math.max(1, Math.ceil(aday.length * .3))); st.odak = sec(iyi).o; st.odak = { x: +st.odak.x.toFixed(3), y: +st.odak.y.toFixed(3) }; kaydet();
    }
    function gorunenHucre(st) { const h = harita(st.ad); if (!h) return null; return h.map((p) => gor(st, p)).filter((u) => u[0] > .02 && u[0] < .98 && u[1] > .02 && u[1] < .98); }
    // hücre ışıkta mı (kutu oranı hesaba katılır: r kutu GENİŞLİĞİNİN oranı)
    function aydinlik(st, p) { return st.isik.some((i) => Math.hypot((p[0] - i.x) * KW, (p[1] - i.y) * KH) <= i.r * KW * .92); }
    function kaplama(st) { const h = gorunenHucre(st); if (!h || !h.length) return Math.min(1, st.isik.reduce((a, i) => a + i.r * i.r * 3.6, 0)); return h.filter((p) => aydinlik(st, p)).length / h.length; }
    // okun yönüne göre ışığın yeri: merkezden yön × (sarı .1, kırmızı .55, diğer 1) — en yakın KARANLIK dolu hücre
    function isikYeri(st, ok) {
        const rr = ok.p >= 9 ? .1 : ok.p >= 7 ? .55 : 1; let a;
        if (ok.x != null && ok.y != null && (ok.x || ok.y)) a = Math.atan2(ok.y, ok.x); else a = Math.random() * Math.PI * 2;
        const tx = .5 + Math.cos(a) * rr * .42, ty = .52 + Math.sin(a) * rr * .42;
        odakEmin(st); const gh = gorunenHucre(st); const h = (gh && gh.length ? gh : null) || (() => { const l = []; for (let y = 2; y < GY - 2; y++) for (let x = 3; x < GX - 3; x++) l.push([(x + .5) / GX, (y + .5) / GY]); return l; })();
        let en = Infinity, sec2 = null;
        h.forEach((p) => { const d = Math.hypot((p[0] - tx) * KW, (p[1] - ty) * KH) / KW + (aydinlik(st, p) ? .45 : 0); if (d < en) { en = d; sec2 = p; } });
        return sec2 ? { x: +sec2[0].toFixed(3), y: +sec2[1].toFixed(3) } : { x: tx, y: ty };
    }

    /* ---------- SAHNE ---------- */
    let _kok = null, _olcek = 1, _perdeFaz = null, _zaman = [], _ro = null, _cizilenAd = null;
    function panel() { return $('km-oyun-panel-resimavi'); }
    function sonra(fn, ms) { const t = setTimeout(() => { _zaman = _zaman.filter((x) => x !== t); fn(); }, ms); _zaman.push(t); return t; }
    const bekle = (ms) => new Promise((r) => sonra(r, ms));
    function rsmSahneKur(p) {
        p = p || panel(); if (!p) return; css(); K.css(); _zaman.forEach(clearTimeout); _zaman = []; _perdeFaz = null; _cizilenAd = null;
        p.innerHTML = `<div class="gl-kap" id="rsm-kap"><div class="gl-sahne" id="rsm-sahne">
            <div class="gl-isinlar"><i class="b1"></i><i class="b2"></i><i class="b3"></i></div>
            <div class="gl-zemin"></div>
            <div class="gl-perde sol"></div><div class="gl-perde sag"></div><div class="gl-ust-perde"></div>
            <div class="gl-bas" id="rsm-ust"></div>
            <div class="gl-hud"><button class="gl-btn" id="rsm-kol-btn" title="Gölge koleksiyonu">🗂️</button><button class="gl-btn" id="rsm-zor-btn" title="Zorluk">⚙️</button><button class="gl-btn" id="rsm-ses-btn" title="Ses">🔊</button><button class="gl-btn" id="rsm-nasil-btn" title="Nasıl oynanır?">❓</button><button class="gl-btn" id="rsm-yeni-btn" title="Bu gölgeyi atla">⏭</button></div>
            <div class="gl-kim" id="rsm-kim" hidden></div>
            <div class="gl-yer" id="rsm-yer"></div>
            <div class="gl-isikler" id="rsm-isikler"></div>
            <div class="gl-kar" id="rsm-resim"><img class="golge" id="rsm-golge" alt=""><div class="gl-soru" id="rsm-soru">?</div><img class="renk" id="rsm-renk" alt=""><div class="gl-flas" id="rsm-flas"></div><div class="gl-ok" id="rsm-ok" hidden></div></div>
            <div class="gl-spot" id="rsm-spot"></div>
            <div class="gl-balon" id="rsm-balon" hidden></div>
            <div class="gl-ad" id="rsm-ad" hidden></div>
            <div class="gl-sik" id="rsm-sik"></div>
            <div class="kk-pop gl-pop" id="rsm-pop" hidden></div>
            <div class="gl-konf" id="rsm-fx"></div>
          </div><div class="gl-perde-kart" id="rsm-perde" hidden></div></div>`;
        _kok = $('rsm-sahne');
        try { if (_ro) _ro.disconnect(); _ro = new ResizeObserver(boyutla); _ro.observe($('rsm-kap')); } catch (e) { window.addEventListener('resize', boyutla); }
        boyutla();
        $('rsm-zor-btn').onclick = zorlukAc; $('rsm-nasil-btn').onclick = nasil; $('rsm-yeni-btn').onclick = atlaSor; $('rsm-kol-btn').onclick = koleksiyonAc;
        $('rsm-ses-btn').onclick = () => { try { localStorage.setItem('dag_rsm_ses', sesAcik() ? '0' : '1'); } catch (e) { } ses('sec'); ciz(); };
        clearInterval(rsmSahneKur._iv); rsmSahneKur._iv = setInterval(() => { if (!$('rsm-sahne')) { clearInterval(rsmSahneKur._iv); return; } kimCiz(); }, 400);
        rsmGuncelle(true);
    }
    function boyutla() {
        const k = $('rsm-kap'), s = $('rsm-sahne'); if (!k || !s) return; const r = k.getBoundingClientRect(); if (!r.width) return;
        _olcek = Math.min(r.width / W, r.height / H);
        s.style.width = (W * _olcek) + 'px'; s.style.height = (H * _olcek) + 'px'; s.style.fontSize = (10 * _olcek) + 'px';
        s.style.left = ((r.width - W * _olcek) / 2) + 'px'; s.style.top = ((r.height - H * _olcek) / 2) + 'px';
    }
    function rsmGuncelle(zorla) { if (!panel() || !$('rsm-sahne')) return; const st = durum(); ciz(zorla); if (st.faz !== _perdeFaz || zorla) perdeCiz(st); }
    function kimCiz(zorla) {
        const st = _st || durum();
        K.kim($('rsm-kim'), { goster: st.faz === 'oyun', zorla, tema: 'resimavi', alt: (s) => { const n = (st.katki || {})[s.g + '|' + s.ad] || 0; return n ? '💡 ' + n + ' ışık' : st.esik + '+ ışık yakar'; }, secAc: secAc, sonra: () => ciz() });
    }
    function maske(st, ek) {
        const z = zs(st), o = od(st), l = st.isik.map((i) => 'radial-gradient(circle ' + (i.r * KW).toFixed(2) + 'em at ' + ((o.x + (i.x - .5) / z) * 100).toFixed(2) + '% ' + ((o.y + (i.y - .5) / z) * 100).toFixed(2) + '%, #000 72%, transparent 100%)');
        if (ek) l.push(ek); return l.length ? l.join(',') : 'linear-gradient(transparent,transparent)';
    }
    function ciz(zorla) {
        const st = durum(), Z = DZ[st.zor] || DZ.normal, Kl = kal(), k = karBul(st.ad), acik = st.faz === 'bildi' || st.faz === 'kacti';
        const bul = Object.keys(Kl.bulunan).length;
        $('rsm-ust').innerHTML = '<b>🔦 Gölge Avı</b><small>' + (acik ? (st.faz === 'bildi' ? 'Buldunuz!' : 'Gölge kaçtı!') : 'Kim saklanıyor?') + ' · ' + st.no + '. gölge · 🗂️ ' + bul + '/' + KAR.length + '</small>'
            + '<span class="gl-can">' + '❤️'.repeat(Math.max(0, st.can)) + '<i>' + '🤍'.repeat(Math.max(0, (st.canMax || 3) - Math.max(0, st.can))) + '</i></span>';
        $('rsm-ses-btn').textContent = sesAcik() ? '🔊' : '🔇';
        // gölge + renkli katman (ışıkların maskesi)
        const g = $('rsm-golge'), r = $('rsm-renk'), src = HK + k[2];
        if (_cizilenAd !== st.ad || zorla) { _cizilenAd = st.ad; g.src = src; r.src = src; harita(st.ad); }
        const kar = $('rsm-resim'); kar.classList.toggle('tam', acik); kar.classList.toggle('isikli', st.isik.length > 0); kar.classList.toggle('dans', st.faz === 'bildi');
        odakEmin(st);
        const z = acik ? 1 : zs(st), o = od(st);
        [g, r].forEach((im) => { im.style.width = (z * 100) + '%'; im.style.height = (z * 100) + '%'; im.style.left = (acik ? 0 : (.5 - o.x * z) * 100) + '%'; im.style.top = (acik ? 0 : (.5 - o.y * z) * 100) + '%'; });
        const m = acik ? 'none' : maske(st); r.style.webkitMaskImage = m; r.style.maskImage = m;
        // ışık sayacı
        const n = st.isik.length;
        $('rsm-isikler').innerHTML = acik ? '' : (n ? '<span>💡 ' + n + ' ışık</span>' : '<span class="bos">Karanlık… ilk ışığı kim yakacak?</span>');
        // şıklar ya da sıradaki
        const sk = $('rsm-sik');
        if (acik) {
            sk.innerHTML = '<button type="button" class="gl-sonraki" id="rsm-dev">🔦 Sıradaki gölge</button>';
            $('rsm-dev').onclick = () => { const s = durum(); ileri(s); kaydet(); ses('sec'); rsmGuncelle(true); };
        } else {
            sk.classList.toggle('alti', st.secenek.length > 4);
            sk.classList.toggle('kilitli', !st.isik.length);
            sk.innerHTML = (st.isik.length ? '' : '<div class="gl-sik-not">🔒 İlk ışık yanınca tahmin açılır</div>') + st.secenek.map((s, i) => { const el = st.elenen.indexOf(s) !== -1; return '<button type="button" data-s="' + i + '" style="--r:' + SIK_RENK[i % SIK_RENK.length] + '" class="' + (el ? 'elendi' : '') + '"' + (el || st.faz !== 'oyun' || !st.isik.length ? ' disabled' : '') + '>' + (el ? '<span>✗</span>' : '') + K.kacis(s) + '</button>'; }).join('');
            sk.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => tahmin(st.secenek[+b.dataset.s]));
        }
        // isim afişi
        if (acik && $('rsm-balon')) $('rsm-balon').hidden = true;
        const ad = $('rsm-ad');
        if (acik) {
            ad.hidden = false; const say = st.isik.length;
            ad.innerHTML = '<b>' + k[1] + ' ' + K.kacis(st.ad.toLocaleUpperCase('tr-TR')) + '!</b><small>' + (st.faz === 'bildi' ? (say <= 1 ? 'Tek ışıkla buldunuz — kartal göz! 🦅' : say <= 3 ? say + ' ışıkla buldunuz — süper göz! 👀' : say + ' ışıkla buldunuz!') + (Kl.bulunan[st.ad] === 1 && st.sonuc === 'yeni' ? ' · 🗂️ Koleksiyona girdi!' : '') : 'Bu sefer kaçtı… Bir dahakine!') + '</small>';
        } else ad.hidden = true;
        // okun yeri: son serinin okları — "nereye vurdum, nereye ışık düştü"
        const son = st.son || [];
        $('rsm-yer').innerHTML = '<div class="gl-yer-bas">🎯 Okun yönü = ışığın yeri</div><svg viewBox="-110 -110 220 220">' + [[100, '#f4f6fb'], [80, '#20242e'], [60, '#3fa7ff'], [40, '#ff4d5e'], [20, '#ffd23f']].map((x) => '<circle r="' + x[0] + '" fill="' + x[1] + '"/>').join('')
            + son.filter((o) => o.x != null).map((o, j) => '<circle cx="' + o.x.toFixed(1) + '" cy="' + o.y.toFixed(1) + '" r="11" fill="#fff3a0" stroke="#3a2600" stroke-width="3"/><text x="' + o.x.toFixed(1) + '" y="' + (o.y + 4).toFixed(1) + '" text-anchor="middle" font-size="12" font-weight="900" fill="#3a2600">' + (j + 1) + '</text>').join('') + '</svg>';
        kimCiz(zorla);
    }
    function balon(metin, ms) { const b = $('rsm-balon'); if (!b) return; b.textContent = metin; b.hidden = false; b.classList.remove('oyna'); void b.offsetWidth; b.classList.add('oyna'); clearTimeout(balon._t); balon._t = setTimeout(() => { b.hidden = true; }, ms || 1700); }
    // spot ışığı: üstten ışık huzmesi ışığın yerine döner + yerde parlama
    function spotOyna(i) {
        const kar = $('rsm-resim'), sp = $('rsm-spot'), fl = $('rsm-flas'); if (!kar || !sp) return;
        const kx = MX - KW / 2 + i.x * KW, ky = 13 + i.y * KH; // sahne em'i
        const a = Math.atan2(kx - MX, ky + 6) * 180 / Math.PI, L = Math.hypot(kx - MX, ky + 6);
        sp.style.height = L + 'em'; sp.style.transform = 'translateX(-50%) rotate(' + (-a).toFixed(1) + 'deg)'; sp.classList.remove('oyna'); void sp.offsetWidth; sp.classList.add('oyna');
        const d = document.createElement('i'); d.style.left = (i.x * 100) + '%'; d.style.top = (i.y * 100) + '%'; d.style.width = d.style.height = (i.r * KW * 2) + 'em'; fl.appendChild(d); setTimeout(() => d.remove(), 1200);
    }
    function okUcur(i) {
        return new Promise((res) => {
            const o = $('rsm-ok'); if (!o) return res();
            const hx = i ? i.x * 100 : 50 + (Math.random() - .5) * 70, hy = i ? i.y * 100 : 108;
            o.hidden = false; o.style.transition = 'none'; o.style.left = '50%'; o.style.top = '150%'; o.style.opacity = '1'; void o.offsetWidth;
            o.style.transition = 'left .45s cubic-bezier(.3,.7,.4,1), top .45s cubic-bezier(.3,.7,.4,1)'; o.style.left = hx + '%'; o.style.top = hy + '%';
            sonra(() => { o.hidden = true; res(); }, 470);
        });
    }
    function konfeti() {
        const f = $('rsm-fx'); if (!f) return; f.innerHTML = '';
        for (let j = 0; j < 46; j++) { const d = document.createElement('i'); d.style.left = (20 + Math.random() * 60) + '%'; d.style.background = SIK_RENK[j % 6]; d.style.animationDelay = (Math.random() * .5) + 's'; d.style.setProperty('--dx', ((Math.random() - .5) * 40) + 'em'); d.style.setProperty('--rt', (Math.random() * 720 - 360) + 'deg'); f.appendChild(d); }
        sonra(() => { if ($('rsm-fx')) $('rsm-fx').innerHTML = ''; }, 3200);
    }

    /* ---------- PERDELER (kartlar) ---------- */
    function perde(html, bag) { const p = $('rsm-perde'); if (!p) return; p.innerHTML = '<div class="gl-kart">' + html + '</div>'; p.hidden = false; if (bag) bag(p); }
    function perdeKapat() { const p = $('rsm-perde'); if (p) { p.hidden = true; p.innerHTML = ''; } }
    function zorSecHTML(aktifZ) { return '<div class="gl-zorsec">' + Object.keys(DZ).map((k) => '<button type="button" data-z="' + k + '" class="' + (k === aktifZ ? 'on' : '') + '"><span class="n">' + DZ[k].ad + '</span><span class="d">' + DZ[k].d + '</span></button>').join('') + '</div>'; }
    function perdeCiz(st) {
        _perdeFaz = st.faz;
        if (st.faz !== 'basla') { perdeKapat(); return; }
        perde('<div class="gl-kart-golge"><span>?</span></div><h2>Sahnede bir gölge saklanıyor!' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-22') : '') + '</h2><p>İyi atılan her ok bir <b>spot ışığı</b> yakar, ışığın düştüğü yer renklenir. <b>Okun hedefte gittiği yön, gölgenin o tarafı!</b> Karanlıkta kim saklanıyor? İlk ışık yanınca tahmin açılır; bilen parmak kaldırsın, koç şıkka dokunsun. 2 yanlışta gölge kaçar.</p>'
            + (st.no <= 1 ? zorSecHTML(st.zor) : '') + '<div class="gl-butonlar"><button class="gl-b" id="rsm-bas">🔦 Işıkları aç</button></div><p class="gl-not">İlk seri girilince kendiliğinden başlar.</p>', (p) => {
                p.querySelector('#rsm-bas').onclick = () => { const s = durum(); s.faz = 'oyun'; kaydet(); ses('sec'); rsmGuncelle(); };
                p.querySelectorAll('[data-z]').forEach((b) => b.onclick = () => zorAyarla(b.dataset.z));
            });
    }
    function ileri(st) { golgeKur(st); st.faz = 'oyun'; }
    function zorAyarla(z) { const st = durum(); st.zor = z; st.esikEl = 0; const no = st.no; st.no = no - 1; golgeKur(st); st.faz = 'basla'; kaydet(); ses('sec'); _perdeFaz = null; rsmGuncelle(true); }
    function zorlukAc() {
        const st = durum();
        perde('<h2>⚙️ Zorluk</h2><p>Değiştirirsen yeni bir gölge gelir.</p>' + zorSecHTML(st.zor) + '<p><b>Işık yakmak için gereken puan:</b></p><div class="gl-esik">' + [5, 6, 7, 8].map((v) => '<button type="button" data-e="' + v + '" class="' + (v === st.esik ? 'on' : '') + '">' + v + '+</button>').join('') + '</div><div class="gl-butonlar"><button class="gl-b ikincil" id="rsm-kapat">Kapat</button></div>', (p) => {
            p.querySelectorAll('[data-z]').forEach((b) => b.onclick = () => zorAyarla(b.dataset.z));
            p.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { const s = durum(); s.esik = +b.dataset.e; s.esikEl = s.esik; kaydet(); ses('sec'); zorlukAc(); ciz(); });
            p.querySelector('#rsm-kapat').onclick = () => { _perdeFaz = null; rsmGuncelle(); };
        });
        _perdeFaz = 'ayar';
    }
    function nasil() {
        perde('<h2>🔦 Nasıl oynanır?</h2><p class="gl-sol">📣 <b>Koç söyler:</b> "Sahnede bir gölge var. Her iyi ok bir ışık yakar. Kim olduğunu bilen parmak kaldırsın!"<br>🏹 Eşiği geçen ok bir spot ışığı yakar: okun hedefte gittiği yön gölgenin o tarafı, sarı ortası. <b>10/X</b> kocaman bir ışık.<br>🤔 Sınıf tahmin eder, koç şıkka dokunur. Doğruysa gölge renklenir ve karakter dans eder. Yanlışsa bir can gider (2 can). İlk ışık yanmadan tahmin edilemez.<br>🗂️ Bulunan her karakter Gölge koleksiyonuna girer.</p><div class="gl-butonlar"><button class="gl-b" id="rsm-tamam">Tamam</button></div>', (p) => { p.querySelector('#rsm-tamam').onclick = () => { _perdeFaz = null; rsmGuncelle(); }; });
        _perdeFaz = 'nasil';
    }
    function koleksiyonAc() {
        const Kl = kal(), n = Object.keys(Kl.bulunan).length;
        perde('<h2>🗂️ Gölge koleksiyonu · ' + n + '/' + KAR.length + '</h2><p>Bulduğunuz karakterler burada; bulunmayanlar hâlâ karanlıkta.</p><div class="gl-kol">' + KAR.map((k) => { const b = !!Kl.bulunan[k[0]]; return '<div class="' + (b ? 'b' : '') + '">' + (b ? '<img src="' + HK + k[2] + '" alt="" loading="lazy">' : '<span>?</span>') + '<b>' + (b ? K.kacis(k[0]) : '???') + '</b></div>'; }).join('') + '</div><div class="gl-butonlar"><button class="gl-b ikincil" id="rsm-kapat">Kapat</button></div>', (p) => {
            p.querySelector('#rsm-kapat').onclick = () => { _perdeFaz = null; rsmGuncelle(); };
        });
        _perdeFaz = 'kol';
    }
    function atlaSor() {
        perde('<h2>⏭ Bu gölge atlansın mı?</h2><p>Kim olduğu gösterilmez, yeni bir gölge gelir.</p><div class="gl-butonlar"><button class="gl-b kirmizi" id="rsm-evet">Evet, atla</button><button class="gl-b ikincil" id="rsm-hayir">Vazgeç</button></div>', (p) => {
            p.querySelector('#rsm-evet').onclick = () => { const s = durum(); ileri(s); kaydet(); _perdeFaz = null; rsmGuncelle(true); };
            p.querySelector('#rsm-hayir').onclick = () => { _perdeFaz = null; rsmGuncelle(); };
        });
        _perdeFaz = 'atla';
    }
    function secAc() {
        const st = durum();
        perde(K.secHTML((s) => (st.turAtan || []).indexOf(s.ad) !== -1, (s) => { const n = (st.katki || {})[s.g + '|' + s.ad] || 0; return n ? '💡' + n : ''; }, 'resimavi') + '<div class="gl-butonlar"><button class="gl-b ikincil" id="rsm-kapat">Kapat</button></div>', (p) => {
            K.secBagla(p, () => { ses('sec'); _perdeFaz = null; rsmGuncelle(); kimCiz(true); });
            p.querySelector('#rsm-kapat').onclick = () => { _perdeFaz = null; rsmGuncelle(); };
        });
        _perdeFaz = 'sec';
    }

    /* ---------- TAHMİN ---------- */
    function bitir(st, bildi) {
        const Kl = kal(); st.faz = bildi ? 'bildi' : 'kacti'; Kl.oynanan++;
        if (bildi) { st.sonuc = Kl.bulunan[st.ad] ? 'tekrar' : 'yeni'; Kl.bulunan[st.ad] = (Kl.bulunan[st.ad] || 0) + 1; }
        kalKaydet();
    }
    function tahmin(s) {
        const st = durum(); if (st.faz !== 'oyun' || !st.isik.length) return;
        if (s === st.ad) { bitir(st, true); kaydet(); ses('dogru'); ciz(true); konfeti(); }
        else {
            st.elenen.push(s); st.can--; ses('yanlis'); const r = $('rsm-resim'); if (r) { r.classList.remove('salla'); void r.offsetWidth; r.classList.add('salla'); }
            if (st.can <= 0) { bitir(st, false); kaydet(); ses('kacti'); ciz(true); }
            else { kaydet(); ciz(); balon(sec(['Hı-hı! Ben o değilim 😜', 'Yanlış! ❤️ −1', 'Olmadı… bir ışık daha?'])); }
        }
    }

    /* ---------- SERİ ---------- */
    function rsmSeri(s, i, kaydedilecek, done) {
        let bitti = false; const bitirD = () => { if (!bitti) { bitti = true; try { done(); } catch (e) { } } };
        const S = durum();
        if (S.faz === 'bildi' || S.faz === 'kacti') ileri(S);
        S.faz = 'oyun'; _perdeFaz = null; perdeKapat();
        const key = s.g + '|' + s.ad, Z = DZ[S.zor] || DZ.normal, oklar = (kaydedilecek || []).map((k) => ({ p: okDeger(k.puan), x: k.x != null ? +k.x : null, y: k.y != null ? +k.y : null }));
        if (S.turAtan.indexOf(s.ad) === -1) S.turAtan.push(s.ad); if (S.hepAtan.indexOf(s.ad) === -1) S.hepAtan.push(s.ad); S.toplamOk += oklar.length;
        S.son = oklar.map((o) => ({ x: o.x != null ? Math.max(-104, Math.min(104, o.x)) : null, y: o.y != null ? Math.max(-104, Math.min(104, o.y)) : null }));
        kaydet(); ciz();
        const gorsel = !!($('rsm-sahne') && $('rsm-sahne').offsetParent !== null);
        (async () => {
            for (const o of oklar) {
                if (S.faz !== 'oyun') break;
                const iyi = o.p >= S.esik, yer = iyi ? isikYeri(S, o) : null;
                if (gorsel) { ses('cek'); await okUcur(yer); }
                if (iyi) {
                    const isik = { x: yer.x, y: yer.y, r: +(Z.r * (o.p === 10 ? 1.4 : 1)).toFixed(3) };
                    S.isik.push(isik); S.katki[key] = (S.katki[key] || 0) + 1;
                    if (gorsel) { ses('isik'); spotOyna(isik); balon(o.p === 10 ? '🎯 KOCAMAN IŞIK!' : '💡 Işık yandı!', 1300); }
                } else if (gorsel) { ses('iska'); balon(o.p === 0 ? 'Iska! Gölge kıkırdıyor 🤭' : o.p + ' — ışık için ' + S.esik + '+ lazım', 1300); }
                kaydet(); if (gorsel) ciz();
                if (gorsel) await bekle(380);
            }
            S.seri++;
            if (S.faz === 'oyun' && gorsel && kaplama(S) > .8) balon('Neredeyse her yer aydınlık! Kim bu? 🤔', 2200);
            kaydet(); ciz(); bitirD();
        })().catch(() => bitirD());
        setTimeout(bitirD, 7000);
    }
    function rsmAnlik() { const a = JSON.parse(JSON.stringify(durum())); a._kal = JSON.parse(JSON.stringify(kal())); return a; }
    function rsmGeriYukle(k) { if (!k) return; _zaman.forEach(clearTimeout); _zaman = []; k = JSON.parse(JSON.stringify(k)); if (k._kal) { _kal = k._kal; _kalKonum = konum(); kalKaydet(); delete k._kal; } _st = k; _stKonum = konum(); kaydet(); _perdeFaz = null; if (panel()) rsmGuncelle(true); }
    function rsmSporcu(g, ad) { const st = durum(), n = st.katki[g + '|' + ad] || 0; return n ? '💡' + n : '-'; }

    /* ---------- STİL ---------- */
    function css() {
        if ($('gl-css')) return;
        if (!$('ddk-font')) { const l = document.createElement('link'); l.id = 'ddk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Special+Elite&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'gl-css';
        const F = '"Lilita One","Baloo 2",system-ui,sans-serif';
        st.textContent = `
.km-oyun-panel-resimavi{padding:0;background:#0a0414;overflow:hidden}
.gl-kap{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 110%,#5a1b6e 0,#1c0b2e 55%,#090414 100%)}
.gl-sahne{position:absolute;color:#fff;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
.gl-perde{position:absolute;top:0;bottom:0;width:11em;background:repeating-linear-gradient(90deg,#a3122f 0 2.2em,#7a0c25 2.2em 4.4em);box-shadow:inset -2em 0 4em rgba(0,0,0,.55);z-index:1}
.gl-perde.sol{left:0;border-radius:0 0 7em 0}.gl-perde.sag{right:0;border-radius:0 0 0 7em;transform:scaleX(-1)}
.gl-ust-perde{position:absolute;left:0;right:0;top:0;height:4.2em;background:radial-gradient(circle at 3em 0,#c21d3d 0 3.2em,transparent 3.3em) 0 0/6em 4.2em repeat-x,#7a0c25;box-shadow:0 .6em 1.6em rgba(0,0,0,.5);z-index:1}
.gl-isinlar i{position:absolute;top:-4em;width:26em;height:66em;background:linear-gradient(180deg,rgba(255,240,170,0),rgba(255,240,170,.16));clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);transform-origin:50% 0;animation:glSal 7s ease-in-out infinite}
.gl-isinlar .b1{left:30em;transform:rotate(-14deg)}.gl-isinlar .b2{left:72em;transform:rotate(13deg);animation-delay:-3s}.gl-isinlar .b3{left:51em;opacity:.5;animation-duration:9s}
@keyframes glSal{0%,100%{rotate:-4deg}50%{rotate:4deg}}
.gl-zemin{position:absolute;left:${MX}em;top:51em;width:62em;height:7em;transform:translateX(-50%);background:radial-gradient(ellipse,#7a4a22 0,#3a1d0b 70%,transparent 72%)}
.gl-bas{position:absolute;left:12.5em;top:5em;z-index:4;display:flex;flex-direction:column}
.gl-bas b{font-family:${F};font-weight:400;font-size:3.6em;line-height:1;text-shadow:0 .08em 0 rgba(0,0,0,.4)}
.gl-bas small{font-size:1.7em;font-weight:800;opacity:.85}
.gl-can{font-size:2.2em;margin-top:.2em}.gl-can i{font-style:normal;opacity:.45}
.gl-hud{position:absolute;right:12.5em;top:5em;display:flex;gap:.6em;z-index:4}
.gl-btn{background:rgba(10,4,24,.75);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:99px;min-width:4em;height:4em;font-size:1.6em;cursor:pointer;display:grid;place-items:center;padding:0}
.gl-kim{position:absolute;left:1.2em;top:12.4em;width:36em;z-index:5}.gl-kim[hidden]{display:none}
.gl-yer{position:absolute;left:1.6em;top:30em;width:18em;z-index:4;background:rgba(10,4,24,.72);border-radius:1.6em;padding:.9em;display:flex;flex-direction:column;align-items:center;gap:.4em}
.gl-yer svg{width:12em;height:12em}.gl-yer-bas{font-weight:900;font-size:1.35em;color:#ffe2a0;text-align:center}
.gl-isikler{position:absolute;left:${MX}em;top:9.4em;transform:translateX(-50%);z-index:4;font-family:${F};white-space:nowrap}
.gl-isikler span{display:inline-block;font-size:2.4em;background:rgba(255,210,63,.18);border:.08em solid rgba(255,210,63,.6);color:#ffe27a;border-radius:99px;padding:.15em .8em}
.gl-isikler span.bos{background:rgba(255,255,255,.06);border-color:rgba(255,255,255,.18);color:#d9c9ff;font-size:1.8em}
.gl-kar{position:absolute;left:${MX - KW / 2}em;top:13em;width:${KW}em;height:${KH}em;z-index:2}
.gl-kar:not(.tam){overflow:hidden;border-radius:3em}
.gl-kar img{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;max-height:none;object-fit:contain;transition:width .9s ease,height .9s ease,left .9s ease,top .9s ease;-webkit-mask-repeat:no-repeat;mask-repeat:no-repeat}
.gl-kar .golge{opacity:0;pointer-events:none}
.gl-soru{position:absolute;inset:0;display:grid;place-items:center;font-family:${F};font-size:20em;color:rgba(190,140,255,.16);text-shadow:0 0 .2em rgba(160,100,255,.35);animation:glNefes 3.2s ease-in-out infinite;pointer-events:none;transition:opacity .6s}
.gl-kar.isikli .gl-soru,.gl-kar.tam .gl-soru{opacity:0}
.gl-kar .renk{transition:transform .6s}
@keyframes glNefes{0%,100%{transform:scale(1)}50%{transform:scale(1.018) translateY(-.2em)}}
.gl-kar.tam .golge{opacity:0}
.gl-kar.dans .renk{animation:glDans 1s ease-in-out infinite;transform-origin:50% 100%}
@keyframes glDans{0%,100%{transform:rotate(-5deg) translateY(0)}25%{transform:rotate(0) translateY(-2.4em) scale(1.04)}50%{transform:rotate(5deg) translateY(0)}75%{transform:rotate(0) translateY(-1.4em)}}
.gl-kar.salla{animation:glSalla .5s}
@keyframes glSalla{20%{transform:translateX(-1.6em) rotate(-3deg)}40%{transform:translateX(1.6em) rotate(3deg)}60%{transform:translateX(-1em)}80%{transform:translateX(.6em)}}
.gl-flas{position:absolute;inset:0;pointer-events:none}
.gl-flas i{position:absolute;transform:translate(-50%,-50%);border-radius:50%;box-shadow:0 0 0 .4em rgba(255,240,160,.9),0 0 3em 1.4em rgba(255,240,160,.7);animation:glFlas 1.1s ease-out forwards}
@keyframes glFlas{0%{opacity:0;scale:.3}25%{opacity:1;scale:1.05}100%{opacity:0;scale:1.35}}
.gl-ok{position:absolute;width:1.2em;height:9em;transform:translate(-50%,0);background:linear-gradient(180deg,#ffe27a 0 10%,#8a5a2b 10% 82%,#ff5d8f 82%);border-radius:.3em;z-index:4;pointer-events:none;box-shadow:0 0 1em rgba(255,226,122,.8)}
.gl-spot{position:absolute;left:${MX}em;top:-6em;width:16em;transform-origin:50% 0;background:linear-gradient(180deg,rgba(255,245,190,0),rgba(255,245,190,.55));clip-path:polygon(44% 0,56% 0,100% 100%,0 100%);opacity:0;pointer-events:none;z-index:3;filter:blur(.15em)}
.gl-spot.oyna{animation:glSpot 1.2s ease-out}
@keyframes glSpot{0%{opacity:0}20%{opacity:1}70%{opacity:.8}100%{opacity:0}}
.gl-balon{position:absolute;left:15.2em;top:6em;max-width:10.4em;background:#fff;color:#3a1060;font-family:${F};font-size:2.5em;line-height:1.15;padding:.5em .8em;border-radius:.9em;z-index:6;transform:rotate(3deg)}
.gl-balon:after{content:'';position:absolute;right:-.55em;bottom:.6em;border:.35em solid transparent;border-left-color:#fff}
.gl-balon[hidden]{display:none}.gl-balon.oyna{animation:glBalon .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes glBalon{0%{transform:rotate(3deg) scale(.4);opacity:0}100%{transform:rotate(3deg) scale(1);opacity:1}}
.gl-ad{position:absolute;left:${MX}em;top:8.6em;transform:translateX(-50%);z-index:6;text-align:center;white-space:nowrap;animation:glBalon .5s cubic-bezier(.2,1.6,.4,1)}
.gl-ad[hidden]{display:none}
.gl-ad b{display:block;font-family:${F};font-weight:400;font-size:5.6em;line-height:1;color:#ffe27a;text-shadow:0 .07em 0 #b3261e,0 0 .4em rgba(0,0,0,.6)}
.gl-ad small{display:inline-block;margin-top:.4em;font-size:2em;font-weight:900;background:rgba(10,4,24,.7);padding:.2em .8em;border-radius:99px}
.gl-sik{position:absolute;right:2.4em;top:13em;width:25em;display:flex;flex-direction:column;gap:1.1em;z-index:5}
.gl-sik button{cursor:pointer;font-family:${F};font-size:2.6em;line-height:1;border:0;border-radius:.75em;padding:.55em .6em;text-align:left;color:#2a1600;background:var(--r,#fff);box-shadow:0 .22em 0 rgba(0,0,0,.35);display:flex;align-items:center;gap:.35em}
.gl-sik-not{font-family:${F};font-size:2em;color:#d9c9ff;text-align:center}
.gl-sik.kilitli button{opacity:.45;filter:grayscale(.5)}
.gl-sik.alti{gap:.8em}.gl-sik.alti button{font-size:2.1em;padding:.45em .55em}
.gl-sik button span{font-size:1.15em}
.gl-sik button:hover:not(:disabled){filter:brightness(1.08);transform:translateY(-.08em)}.gl-sik button:disabled{cursor:default}
.gl-sik button.elendi{background:#3a2a3a;color:#b89ab8;box-shadow:none;text-decoration:line-through;opacity:.7}
.gl-sik .gl-sonraki{background:#ffd23f;font-size:3em;padding:.7em .5em;justify-content:center;text-align:center;margin-top:8em}
.gl-pop{left:${MX}em;top:22em;width:46em;transform:translateX(-50%);z-index:7}
.gl-konf{position:absolute;inset:0;pointer-events:none;z-index:8;overflow:hidden}
.gl-konf i{position:absolute;top:-3em;width:1.2em;height:.7em;border-radius:.15em;animation:glKonf 2.6s ease-in forwards}
@keyframes glKonf{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--dx),80em) rotate(var(--rt))}}
.gl-perde-kart{position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;padding:2%;background:rgba(9,4,20,.66);backdrop-filter:blur(2px)}
.gl-perde-kart[hidden]{display:none}
.gl-kart{max-width:840px;width:100%;max-height:100%;overflow:auto;background:linear-gradient(160deg,#2a1248,#170a2c);color:#f6eeff;border:2px solid #7a4ab8;border-radius:22px;padding:clamp(12px,2.6vw,26px);display:flex;flex-direction:column;gap:clamp(6px,1.2vw,12px);text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.gl-kart h2{margin:0;font-family:${F};font-weight:400;font-size:clamp(24px,3.6vw,42px);line-height:1.1;color:#ffe27a}
.gl-kart p{margin:0 auto;max-width:62ch;font-size:clamp(15px,1.9vw,20px);line-height:1.4;color:#e4d8ff}.gl-kart .gl-sol{text-align:left}
.gl-kart-golge{height:clamp(90px,16vw,170px);display:flex;justify-content:center;align-items:center}.gl-kart-golge span{font-family:${F};font-size:clamp(80px,14vw,150px);color:rgba(190,140,255,.5);text-shadow:0 0 30px rgba(160,100,255,.7)}
.gl-not{font-size:13px!important;opacity:.7}
.gl-butonlar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.gl-b{border:0;cursor:pointer;font-family:${F};font-size:clamp(18px,2.3vw,24px);padding:10px 24px;border-radius:14px;background:#ffd23f;color:#2a1600}
.gl-b.kirmizi{background:#d93a3a;color:#fff}.gl-b.ikincil{background:#3b2466;color:#fff}
.gl-zorsec{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gl-zorsec button{cursor:pointer;border-radius:16px;padding:10px;background:#24123e;border:3px solid #4a2a7a;color:#fff;display:flex;flex-direction:column;gap:3px;align-items:center}
.gl-zorsec button.on{border-color:#ffd23f;box-shadow:0 0 0 3px rgba(255,210,63,.3)}
.gl-zorsec .n{font-family:${F};font-size:clamp(17px,2.4vw,24px)}.gl-zorsec .d{font-weight:800;font-size:12px;opacity:.8}
.gl-esik{display:flex;gap:8px;justify-content:center}.gl-esik button{cursor:pointer;border-radius:12px;padding:8px 16px;font-weight:900;font-size:18px;background:#24123e;color:#fff;border:2px solid #4a2a7a}.gl-esik button.on{border-color:#ffd23f;background:#4a3a10}
.gl-kol{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px}
.gl-kol div{background:#1e0f34;border-radius:12px;padding:6px;display:flex;flex-direction:column;align-items:center;gap:2px}
.gl-kol img{width:100%;height:64px;object-fit:contain}.gl-kol span{height:64px;display:grid;place-items:center;font-family:${F};font-size:40px;color:rgba(190,140,255,.45)}
.gl-kol b{font-size:12px;color:#d9c9ff}.gl-kol .b b{color:#ffe27a}
@media (max-width:600px){.gl-zorsec{grid-template-columns:1fr}.gl-zorsec .d{display:none}}
@media (prefers-reduced-motion:reduce){.gl-isinlar i,.gl-kar .golge,.gl-kar.dans .renk,.gl-konf i,.gl-flas i{animation:none}}`;
        document.head.appendChild(st);
    }

    window.rsmSahneKur = rsmSahneKur;
    window.rsmGuncelle = rsmGuncelle;
    window.rsmSeri = rsmSeri;
    window.rsmAnlik = rsmAnlik;
    window.rsmGeriYukle = rsmGeriYukle;
    window.rsmSporcu = rsmSporcu;
    window.rsmIsikYeriTest = (st, ok) => isikYeri(st, ok); // e2e
    window.rsmCevapTest = () => durum().ad; // e2e
    window.rsmKaplamaTest = () => kaplama(durum()); // e2e
    window.rsmKarakterler = KAR;
})();
