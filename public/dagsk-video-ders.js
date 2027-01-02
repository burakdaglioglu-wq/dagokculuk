// 🎓 ANALİZLİ VİDEO DERS (2026-11-29, taslak v482; kullanıcı: "video havuzu, molalarda veya ders niteliğinde; vücut analizi; zoomlu
// bırakış/çekiş anları slow motion; sporcu okçuluğu videodan tam öğrenmeli; duruş, tutuş, bırakış dikkat edilecekleri büyük yazılarla,
// animasyonlu; anlık video çek ve analiz yaptır, video yükle ya da var olan videolardan döndür").
//
// Akış: kaynak (havuz / yükle / çek) → 🦴 MediaPipe iskeleti tarayıcıda (15 kare/sn) → evreler otomatik bulunur → ders oynar:
//   DURUŞ → TUTUŞ (yay eline yakın) → ÇEKİŞ → ÇAPA & NİŞAN (dondur, açı yayı) → BIRAKIŞ (yakın + yavaş çekim, iki kez) → TAKİP → KARNE.
// Evre bulma: iki bilek arası mesafe gövde boyuna göre en uzun süre en yüksekte kaldığı aralık = çapa; o aralıkta buruna yakın bilek =
// çeken el (sol/sağ elli fark etmez); çapadan sonra çeken elin ani kaçışı = bırakış; geriye doğru bilekler yarıya inene kadar = çekiş başı;
// yay bileği omuz hizasına çıkış = kaldırma. Ölçümler yaklaşık (tek kamera, 2B) — karnede öyle yazar.
// ⏪ TEKRAR + 📌 ÖNEMLİ ANLAR (v569, kullanıcı: "videolar dönerken bazı önemli yerleri tekrar oynatmama izin ver"): ⏪ son 4 sn'yi yavaş
// tekrar oynatır, sonra kalınan yerden devam eder (molada döndürme bekler). 📌 o anı işaretler (bu cihazda, video başına); işaretler çip olur,
// dokununca o an yavaş tekrar. havuz.json'da "anlar":[{t,ad}] hazır önemli anlar. Tuşlar: R tekrar, M işaretle.
// ☕ MOLA DERSİ (v643, sec.mola = { kalan, calisiyor, bitti, sure, basDur, ekle, derseDon }; içerik dagsk-mola-ders.js): video ekranın büyük
// kısmını kaplar, mola saati hep görünür (tam ekranda da), her videodan sonra sırayla ❓ soru ya da 🙌 şimdi sen dene, alttaki şerit konu
// seçer, kaldığı videodan sürer, iskelet çizgileri kapalı başlar.
// Dışa açık: vdAc({ havuz:[{ad,url}], baslik, molaDongu }) · vdKapat()
(function () {
    'use strict';
    if (window.vdAc) return;
    const MP_TV = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    const AN_FPS = 12, GOR = 0.3;
    const KEMIK = [[11, 12], [11, 13], [13, 15], [12, 14], [14, 16], [11, 23], [12, 24], [23, 24], [23, 25], [25, 27], [24, 26], [26, 28]];
    const FAZ = {
        durus: { ad: 'DURUŞ', renk: '#38bdf8', ikon: '🧍', maddeler: ['HEDEFE YAN DUR', 'AYAKLAR OMUZ GENİŞLİĞİNDE', 'GÖVDE DİK, OMUZLAR AŞAĞIDA'] },
        tutus: { ad: 'TUTUŞ', renk: '#a78bfa', ikon: '✋', maddeler: ['YAYI AVUÇLA SIKMA', 'BİLEK GEVŞEK', '3 PARMAK: 1 ÜSTTE, 2 ALTTA'] },
        cekis: { ad: 'ÇEKİŞ', renk: '#f59e0b', ikon: '💪', maddeler: ['SIRT KASLARIYLA ÇEK', 'DİRSEK OMUZ HİZASINDA', 'YAY KOLU DÜMDÜZ'] },
        capa: { ad: 'ÇAPA & NİŞAN', renk: '#22c55e', ikon: '🎯', maddeler: ['EL ÇENENİN ALTINDA', 'İP BURNA DEĞSİN', 'NEFES TUT, NİŞAN AL'] },
        birakis: { ad: 'BIRAKIŞ', renk: '#ef4444', ikon: '💥', maddeler: ['PARMAKLARI GEVŞET', 'ÇEKME — EL GERİYE KAYSIN', 'KAFA KIPIRDAMASIN'] },
        takip: { ad: 'TAKİP', renk: '#f472b6', ikon: '🏹', maddeler: ['YAY KOLU HEDEFTE KALSIN', 'OK VARANA KADAR BEKLE', 'SONRA NEFES VER'] }
    };
    FAZ.isinma = { ad: 'ISINMA', renk: '#22d3ee', ikon: '🤸', maddeler: ['OMUZLARI ÇEVİR', 'KOLLARI ESNET', 'YAVAŞ VE NEFESLİ'] };
    FAZ.bilgi = { ad: 'BİLGİ', renk: '#a3e635', ikon: '💡', maddeler: ['İZLE', 'ÖĞREN', 'UYGULA'] }; // v489: kurallar, okun uçuşu, rüzgâr
    FAZ.moti = { ad: 'ŞAMPİYON ANI', renk: '#facc15', ikon: '🏅', maddeler: ['ÇALIŞ', 'SABRET', 'ODAKLAN'] };
    const FAZ_SIRA = ['durus', 'tutus', 'cekis', 'capa', 'birakis', 'takip'];
    const YENI = ''; // v537 sade: rozet yok

    /* ------------------------------------------------------------------ 💾 cihaz havuzu (IndexedDB) — videolar bu cihazda kalır, siteye çıkmaz */
    const DB_AD = 'dagsk-video-ders', DB_DEPO = 'klip';
    let _db = null;
    function dbAc() {
        if (_db) return _db;
        return _db = new Promise((ok, red) => { const r = indexedDB.open(DB_AD, 1); r.onupgradeneeded = () => { r.result.createObjectStore(DB_DEPO, { keyPath: 'id' }); }; r.onsuccess = () => { const db = r.result; db.onversionchange = () => { db.close(); _db = null; }; ok(db); }; r.onerror = () => { _db = null; red(r.error); }; });
    }
    async function dbIs(mod, f) { const db = await dbAc(); return new Promise((ok, red) => { const tx = db.transaction(DB_DEPO, mod), st = tx.objectStore(DB_DEPO); let sonuc; const r = f(st); if (r) r.onsuccess = () => { sonuc = r.result; }; tx.oncomplete = () => ok(sonuc); tx.onerror = () => red(tx.error); }); }
    const dbHepsi = () => dbIs('readonly', (st) => st.getAll()).catch(() => []);
    const dbKaydet = (k) => dbIs('readwrite', (st) => st.put(k));
    const dbSil = (id) => dbIs('readwrite', (st) => st.delete(id));
    const dbGetir = (id) => dbIs('readonly', (st) => st.get(id));
    function kayittanKaynak(r) { return { id: r.id, ad: r.ad, url: URL.createObjectURL(r.blob), meta: r.meta || {}, birakis: r.birakis, cihaz: true }; }
    // Klasör / dosya içe aktarma: havuz.json (isteğe bağlı) dosya adına göre başlık, tür (analiz/izle), evre, maddeler, yavaş çekim aralığı verir.
    async function iceAktar(dosyalar) {
        const l = Array.from(dosyalar || []); let man = {};
        const js = l.find((f) => /havuz\.json$/i.test(f.name));
        if (js) { try { const j = JSON.parse(await js.text()); (Array.isArray(j) ? j : j.videolar || []).forEach((m, i) => { if (m && m.dosya) man[m.dosya.toLowerCase()] = Object.assign({ sira: i }, m); }); } catch (e) { } }
        const vid = l.filter((f) => /^video\//.test(f.type) || /\.(mp4|mov|webm|m4v)$/i.test(f.name)).sort((a, b) => a.name.localeCompare(b.name, 'tr', { numeric: true }));
        const eski = await dbHepsi(), yeni = [], t0 = Date.now(); let n = 0;
        for (const f of vid) {
            const m = man[f.name.toLowerCase()] || {}, id = 'v_' + f.name.toLowerCase() + '_' + f.size;
            if (eski.some((r) => r.id === id)) continue;
            const r = { id, ad: m.ad || f.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '), blob: f, meta: Object.assign({ tur: 'analiz' }, m), t: t0, sira: m.sira != null ? m.sira : 1000 + n++ };
            try { await dbKaydet(r); } catch (e) { /* kota dolu → bu oturumda yine oynar */ }
            yeni.push(kayittanKaynak(r));
        }
        return { yeni, atlanan: vid.length - yeni.length };
    }
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bekle = (ms) => new Promise((ok) => setTimeout(ok, ms));
    const bir = (el, olaylar, ms) => new Promise((ok) => { let bitti = false; const f = () => { if (bitti) return; bitti = true; olaylar.forEach((o) => el.removeEventListener(o, f)); ok(); }; olaylar.forEach((o) => el.addEventListener(o, f)); setTimeout(f, ms); });
    let S = null; // açık oturum
    const _onbellek = new Map(); // url → analiz

    /* ------------------------------------------------------------------ 🦴 iskelet */
    let _poz = null;
    function pozHazir() {
        if (_poz) return _poz;
        return _poz = (async () => {
            const v = await import(MP_TV + '/vision_bundle.mjs');
            const fs = await v.FilesetResolver.forVisionTasks(MP_TV + '/wasm');
            const tur = /iPhone|iPad|Android|Mobile/i.test(navigator.userAgent) ? 'lite' : 'full';
            const model = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_' + tur + '/float16/1/pose_landmarker_' + tur + '.task';
            const yap = (d) => v.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: model, delegate: d }, runningMode: 'VIDEO', numPoses: 2, minPoseDetectionConfidence: 0.4, minPosePresenceConfidence: 0.4, minTrackingConfidence: 0.4 });
            let lm; try { lm = await yap(window.VD_DELEGATE || 'GPU'); } catch (e) { lm = await yap('CPU'); }
            return { lm, ts: 0 };
        })().catch((e) => { _poz = null; throw e; });
    }
    function kisiSec(l, onceki) {
        if (!l || !l.length) return null;
        const m = (p) => [(p[11].x + p[12].x + p[23].x + p[24].x) / 4, (p[11].y + p[12].y + p[23].y + p[24].y) / 4];
        if (onceki && l.length > 1) { const m0 = m(onceki); let en = null, ed = 1e9; l.forEach((p) => { const q = m(p), d = Math.hypot(q[0] - m0[0], q[1] - m0[1]); if (d < ed) { ed = d; en = p; } }); return en; }
        let en = null, eb = -1;
        l.forEach((p) => { let x0 = 1, x1 = 0, y0 = 1, y1 = 0; p.forEach((q, i) => { if (i < 11 || (q.visibility != null && q.visibility < GOR)) return; x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); }); const b = (x1 - x0) * (y1 - y0); if (b > eb) { eb = b; en = p; } });
        return en;
    }
    // iptal(): true dönerse yarıda bırakır (arka plan işi, öndeki video beklemesin) · aralik [t0,t1]: dışındaki kareler boş geçer (uzun izle videoları)
    async function iskeletCikar(url, ilerle, iptal, aralik, dur) {
        const P = await pozHazir();
        const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
        v.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
        document.body.appendChild(v); v.src = url; await bir(v, ['loadeddata', 'error'], 15000);
        try { await v.play(); } catch (e) { } v.pause();
        const sure = v.duration || 0, n = Math.max(1, Math.floor(sure * AN_FPS)), kar = []; let onceki = null;
        try {
            for (let i = 0; i <= n; i++) {
                const t = Math.min(sure - 0.01, i / AN_FPS);
                while (dur && dur() && !(iptal && iptal())) await bekle(250); // v490: oynayan video takılmasın — arka plan işi video dururken çalışır
                if (iptal && iptal()) throw new Error('iptal');
                if (aralik && (t < aralik[0] || t > aralik[1])) { kar.push({ t, p: null }); continue; }
                const b = bir(v, ['seeked'], 3000); v.currentTime = t; await b;
                let r = null; try { P.ts = Math.max(P.ts + 1, Math.round(performance.now())); r = P.lm.detectForVideo(v, P.ts); } catch (e) { }
                const p = kisiSec(r && r.landmarks, onceki); if (p) onceki = p;
                kar.push({ t, p: p ? p.map((q) => ({ x: q.x, y: q.y, v: q.visibility == null ? 1 : q.visibility })) : null });
                if (ilerle) ilerle((i + 1) / (n + 1), kar[kar.length - 1], v);
                if (i % 2) await bekle(0);
            }
        } finally { const w = v.videoWidth, h = v.videoHeight; v.removeAttribute('src'); v.load(); v.remove(); kar.W = w; kar.H = h; kar.sure = sure; }
        return kar;
    }
    // İskelet: önce bu cihazdaki kayıttan, yoksa çıkar + kaydet (analiz ve izle videoları aynı yolu kullanır)
    async function iskeletGetir(k, o) {
        o = o || {};
        if (k.id) { try { const r = await dbGetir(k.id); if (r && r.iskelet) { const ky = r.iskelet.k; ky.W = r.iskelet.W; ky.H = r.iskelet.H; ky.sure = r.iskelet.sure; return { ky, ses: r.iskelet.ses || [] }; } } catch (e) { } }
        const kar = await iskeletCikar(k.url, o.ilerle, o.iptal, o.aralik, o.dur);
        const ky = yumusat(kar); ky.W = kar.W; ky.H = kar.H; ky.sure = kar.sure; const ses = o.ses ? await sesAdaylari(k.url) : [];
        if (k.id) dbGetir(k.id).then((r) => { if (r) { r.iskelet = { k: ky.slice(), W: ky.W, H: ky.H, sure: ky.sure, ses }; return dbKaydet(r); } }).catch(() => { });
        return { ky, ses };
    }
    // 🔄 Arka plan (v489): oynayan izle videosunun ve sıradaki videonun iskeleti video oynarken çıkarılır → kesintisiz oynatmada bekleme olmaz.
    // Tek tek sırayla; öndeki video analiz isterse arka plan işi yarıda bırakır (sonra yeniden kuyruğa girer).
    let _onPlan = 0, _arkaZincir = Promise.resolve();
    const _arkaBekleyen = new Set(), _izleKar = new Map(), _arkaIptal = new Set();
    function arkaPlan(k) {
        if (!k || !k.url || window.VD_ARKA === false) return; const izle = k.meta && k.meta.tur === 'izle';
        if ((izle ? _izleKar.has(k.url) : _onbellek.has(k.url)) || _arkaBekleyen.has(k.url) || _arkaIptal.has(k.url)) return;
        _arkaBekleyen.add(k.url);
        _arkaZincir = _arkaZincir.then(async () => {
            try {
                while (_onPlan > 0 && S) await bekle(400);
                if (!S || (izle ? _izleKar.has(k.url) : _onbellek.has(k.url))) return;
                const m = k.meta || {}, b0 = m.bas || 0, aralik = izle ? [b0, Math.min(m.son || 1e9, b0 + 90)] : null;
                const ilerle = (o) => arkaRozet(k, o);
                const gerekli = () => S && (S.havuz[S.i] === k || S.havuz[(S.i + 1) % S.havuz.length] === k); // video değişti → bu iş bırakılır, yenisi öne geçer
                if (!gerekli()) return;
                const r = await iskeletGetir(k, { iptal: () => !gerekli() || _onPlan > 0 || _arkaIptal.has(k.url), dur: () => !!(S && S.video && !S.video.paused), aralik, ses: !izle, ilerle });
                if (izle) { _izleKar.set(k.url, r.ky); if (S && S.havuz[S.i] === k && S.A && S.A.izle) S.A.kar = r.ky; }
                else _onbellek.set(k.url, analiz(r.ky, r.ses, k.birakis));
            } catch (e) { } finally { _arkaBekleyen.delete(k.url); arkaRozet(k, null); }
        });
    }
    function arkaHazirla() {
        if (!S || !S.havuz.length) return; const k = S.havuz[S.i];
        if (k && k.meta && k.meta.tur === 'izle' && S.iskelet) arkaPlan(k);
        const n = S.havuz[(S.i + 1) % S.havuz.length]; if (n && n !== k && (!(n.meta && n.meta.tur === 'izle') || S.iskelet)) arkaPlan(n);
    }
    function arkaRozet(k, o) {
        if (!S) return; const s = S.kok.querySelector('#vd-sahne'); let e = s.querySelector('.vd-arka');
        if (o == null || S.havuz[S.i] !== k || !(k.meta && k.meta.tur === 'izle')) { if (e && (o == null || S.havuz[S.i] !== k)) e.remove(); return; }
        if (!e) { e = document.createElement('button'); e.type = 'button'; e.className = 'vd-arka'; e.title = 'Dokun: bu videonun vücut analizini iptal et'; e.onclick = (ev) => { ev.stopPropagation(); _arkaIptal.add(k.url); e.remove(); }; s.appendChild(e); }
        e.innerHTML = '🦴 Vücut analizi hazırlanıyor · %' + Math.round(o * 100) + ' <b>✕ İptal</b>';
    }
    // 3 karelik yumuşatma (titreme azalır)
    function yumusat(kar) {
        return kar.map((k, i) => {
            if (!k.p) return k; const kom = [kar[i - 1], k, kar[i + 1]].filter((x) => x && x.p);
            return { t: k.t, p: k.p.map((q, j) => ({ x: kom.reduce((a, c) => a + c.p[j].x, 0) / kom.length, y: kom.reduce((a, c) => a + c.p[j].y, 0) / kom.length, v: q.v })) };
        });
    }

    /* ------------------------------------------------------------------ 🔍 evreler + ölçümler */
    const ort = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    const uz = (a, b, W, H) => Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
    function aci(a, b, c, W, H) { const v1 = [(a.x - b.x) * W, (a.y - b.y) * H], v2 = [(c.x - b.x) * W, (c.y - b.y) * H]; const d = Math.hypot(...v1) * Math.hypot(...v2); return d ? Math.acos(Math.max(-1, Math.min(1, (v1[0] * v2[0] + v1[1] * v2[1]) / d))) * 180 / Math.PI : null; }
    // 🔊 Yay ipinin sesi: yüksek frekanslı keskin vuruşlar (bırakış adayı), güçlüden zayıfa. Ses yoksa [].
    async function sesAdaylari(url) {
        try {
            const buf = await (await fetch(url)).arrayBuffer(), AC = window.AudioContext || window.webkitAudioContext; if (!AC) return [];
            const ac = new AC(), ses = await ac.decodeAudioData(buf); try { ac.close(); } catch (e) { }
            const x = ses.getChannelData(0), sr = ses.sampleRate, P = Math.round(sr * 0.005), n = Math.floor(x.length / P), env = new Float32Array(n);
            for (let i = 0; i < n; i++) { let e = 0; for (let j = i * P + 1; j < (i + 1) * P; j++) { const d = x[j] - x[j - 1]; e += d * d; } env[i] = Math.sqrt(e / P); }
            const mx = Math.max(...env); if (!(mx > 0.002)) return [];
            const ad = [];
            for (let i = 20; i < n - 2; i++) {
                if (env[i] < mx * 0.25 || env[i] < env[i - 1] || env[i] < env[i + 1]) continue;
                let o = 0; for (let j = i - 20; j < i - 3; j++) o += env[j]; o /= 17;
                const g = env[i] / (o + mx * 0.02); if (g > 3) ad.push({ t: i * P / sr, g: g * env[i] / mx });
            }
            ad.sort((a, b) => b.g - a.g); const sec = []; ad.forEach((a) => { if (!sec.some((s) => Math.abs(s.t - a.t) < 0.25)) sec.push(a); });
            return sec.slice(0, 5);
        } catch (e) { return []; }
    }
    // Evreler: bırakış (elle verilen > ses > iskelet) → çapa geriye doğru → çekiş → kaldırma → duruş
    function analiz(kar, sesler, elle) {
        const W = kar.W || 720, H = kar.H || 1280, sure = kar.sure || (kar.length / AN_FPS);
        const ger = kar.filter((k) => k.p && k.p[11].v > GOR && k.p[12].v > GOR);
        if (ger.length < 8) return { tamam: false, sure, W, H, fazlar: esitBol(sure), olcum: [], kar, sesler, neden: 'İskelet yeterince görünmüyor (kişi kadrajda tam değil ya da ışık az).' };
        const govde = (p) => Math.max(1, uz(ort(p[11], p[12]), ort(p[23], p[24]), W, H));
        const sinyal = ger.map((k) => { const g = govde(k.p); return { t: k.t, p: k.p, g, wd: uz(k.p[15], k.p[16], W, H) / g, n15: uz(k.p[15], k.p[0], W, H) / g, n16: uz(k.p[16], k.p[0], W, H) / g }; });
        const ara = (t0, t1) => sinyal.filter((s) => s.t >= t0 && s.t <= t1);
        const med = (l) => { if (!l.length) return null; const a = l.slice().sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
        // bırakış anı
        let tr = null, kaynak = 'iskelet';
        if (elle != null) { tr = elle; kaynak = 'elle'; }
        if (tr == null && sesler && sesler.length) {
            // en güçlü vuruşlardan, öncesinde bir el buruna yakın olan (çapada) ilk aday
            const uygun = sesler.filter((s) => s.t > 0.6 && s.t < sure - 0.1).find((s) => { const l = ara(s.t - 0.5, s.t - 0.05); const m = med(l.map((q) => Math.min(q.n15, q.n16))); return m != null && m < 0.95; });
            if (uygun) { tr = uygun.t; kaynak = 'ses'; }
        }
        if (tr == null) {
            // iskelet: bir elin buruna en yakın kaldığı en uzun aralığın sonu
            const mnAll = sinyal.map((s) => Math.min(s.n15, s.n16)), esik = Math.min(0.8, (med(mnAll) || 1) * 0.85);
            let en = null, bas = null; sinyal.forEach((s, i) => { const ic = Math.min(s.n15, s.n16) < esik; if (ic && bas == null) bas = i; if ((!ic || i === sinyal.length - 1) && bas != null) { const son = ic ? i : i - 1; if (!en || sinyal[son].t - sinyal[bas].t > sinyal[en[1]].t - sinyal[en[0]].t) en = [bas, son]; bas = null; } });
            tr = en ? sinyal[en[1]].t : sure * 0.7;
        }
        // çeken el: bırakıştan önceki 0,8 sn'de buruna daha çok yakın kalan bilek
        const once = ara(tr - 0.8, tr - 0.05), D = (med(once.map((s) => s.n15)) || 9) <= (med(once.map((s) => s.n16)) || 9) ? 15 : 16, B = D === 15 ? 16 : 15, DO = D - 4, BO = B - 4, DD = D - 2, BD = B - 2;
        const nD = (s) => (D === 15 ? s.n15 : s.n16);
        // çapa başı: bırakıştan geriye, çeken el buruna yakın kaldıkça (2 karelik sapmaya izin)
        // çapa = tam çekiş: bırakıştan geriye, iki bilek arası mesafe bırakış öncesinin %75'inde kaldıkça (2 karelik sapmaya izin)
        const capaW = med(ara(tr - 0.5, tr - 0.03).map((s) => s.wd)) || 1, capaN = med(once.map(nD)) || 0.6; let a0 = tr - 0.5, sap = 0;
        for (let i = sinyal.length - 1; i >= 0; i--) { const s = sinyal[i]; if (s.t >= tr) continue; if (s.wd >= capaW * 0.75) { a0 = s.t; sap = 0; } else if (++sap > 2) break; }
        a0 = Math.max(tr - 4, Math.min(tr - 0.4, a0)); const a1 = tr;
        // çekiş başı: çapadan geriye bilek mesafesi yarıya inene kadar (en çok 2 sn)
        let tc = Math.max(0, a0 - 0.8); for (let i = sinyal.length - 1; i >= 0; i--) { const s = sinyal[i]; if (s.t >= a0) continue; if (s.wd < capaW * 0.5 || a0 - s.t > 2) { tc = s.t; break; } }
        tc = Math.max(0, Math.min(a0 - 0.3, tc));
        const tk = Math.max(0, Math.min(tc - 0.5, tc - 1.2)), tt = Math.min(sure, tr + 1.3);
        const fazlar = [
            { id: 'durus', t0: 0, t1: Math.max(0.7, tk + 0.3) }, { id: 'tutus', t0: tk, t1: Math.max(tk + 0.6, tc) },
            { id: 'cekis', t0: tc, t1: Math.max(tc + 0.3, a0 + 0.15) }, { id: 'capa', t0: a0, t1: Math.max(a0 + 0.3, tr) },
            { id: 'birakis', t0: Math.max(0, tr - 0.45), t1: Math.min(sure, tr + 0.55) }, { id: 'takip', t0: tr, t1: tt }
        ];
        // ölçümler: çapa boyunca en görünür kare (dirsek, bilek, omuz)
        const cl = ara(a0, tr - 0.05), gorus = (s) => s.p[D].v + s.p[B].v + s.p[DD].v + s.p[BD].v + s.p[BO].v;
        const orta = cl.length ? cl.slice().sort((x, y) => gorus(y) - gorus(x))[0] : sinyal[0];
        const op = orta.p, cp = (t) => poz(kar, t), g0 = orta.g, olcum = [];
        // çapa boyunca ortanca değerler (tek kare gürültüsü azalır); eşikler tek kamera/2B için gevşek
        const gl = cl.filter((x) => x.p[BD].v > 0.3 && x.p[B].v > 0.2), kolA = med(gl.map((x) => aci(x.p[BO], x.p[BD], x.p[B], W, H)).filter((x) => x != null));
        if (kolA != null) olcum.push({ faz: 'cekis', ad: 'Yay kolu', deger: Math.round(kolA) + '°', iyi: kolA >= 150, not: kolA >= 150 ? 'düz ve sağlam' : 'dirsek bükük — kolu uzat' });
        const dirsekFark = med(cl.filter((x) => x.p[DD].v > 0.3).map((x) => (x.p[DD].y - ort(x.p[11], x.p[12]).y) * H / x.g));
        if (dirsekFark != null) olcum.push({ faz: 'cekis', ad: 'Çeken dirsek', deger: Math.abs(dirsekFark) < 0.2 ? 'omuz hizasında' : dirsekFark > 0 ? 'aşağıda' : 'yukarıda', iyi: Math.abs(dirsekFark) < 0.2, not: Math.abs(dirsekFark) < 0.2 ? 'ok çizgisinin devamında' : 'dirseği omuz hizasına getir' });
        const capaY = med(cl.map((x) => { const om = ort(x.p[11], x.p[12]); return (x.p[D].y - x.p[0].y) / Math.max(0.01, om.y - x.p[0].y); })), capaU = med(cl.map(nD));
        if (capaY != null) { const iyi = capaU < 1 && capaY > -0.3 && capaY < 1.3; olcum.push({ faz: 'capa', ad: 'Çapa', deger: iyi ? 'yüzün yanında' : 'yüzden uzak', iyi, not: iyi ? 'el yüze geliyor' : 'eli çenenin altına kadar getir' }); }
        olcum.push({ faz: 'capa', ad: 'Nişan süresi', deger: (a1 - a0).toFixed(1).replace('.', ',') + ' sn', iyi: a1 - a0 >= 0.8 && a1 - a0 <= 6, not: a1 - a0 < 0.8 ? 'çok çabuk bıraktın — 1-2 sn nişan al' : a1 - a0 > 6 ? 'çok uzun — yorulmadan bırak' : 'iyi tempo' });
        // bırakış hareketleri omuz ortasına göre (el kamerası sarsılsa da bozulmaz)
        const rel = (p, i) => { const om = ort(p[11], p[12]); return { x: (p[i].x - om.x) * W, y: (p[i].y - om.y) * H }; };
        const p1 = cp(Math.max(0, tr - 0.12)), p2 = cp(Math.min(sure, tr + 0.3));
        if (p1 && p2) {
            const fark = (i) => { const a = rel(p1, i), b = rel(p2, i); return { x: b.x - a.x, y: b.y - a.y, d: Math.hypot(b.x - a.x, b.y - a.y) / g0 }; };
            const kafa = fark(0).d;
            olcum.push({ faz: 'birakis', ad: 'Kafa', deger: kafa < 0.12 ? 'sabit' : 'kıpırdadı', iyi: kafa < 0.15, not: kafa < 0.15 ? 'bırakışta yerinde kaldı' : 'bırakırken başını oynatma' });
            const geri = rel(p1, D).x - rel(p1, B).x, ky = fark(D), kay = ky.x * Math.sign(geri || 1) / g0;
            olcum.push({ faz: 'birakis', ad: 'Çeken el', deger: kay > 0.03 ? 'geriye kaydı' : kay < -0.08 ? 'öne gitti' : 'yerinde kaldı', iyi: kay > -0.08, not: kay > 0.03 ? 'doğal bırakış' : kay < -0.08 ? 'bırakırken eli öne verme, geriye kaydır' : 'parmakları gevşet, el kendiliğinden geriye gitsin' });
            const yk = fark(B).d;
            olcum.push({ faz: 'takip', ad: 'Yay kolu', deger: yk < 0.25 ? 'hedefte kaldı' : 'düştü', iyi: yk < 0.3, not: yk < 0.3 ? 'takip güzel' : 'ok hedefe varana kadar kolu tut' });
        }
        const govEg = med(ara(0, Math.max(0.8, tc)).map((x) => Math.abs((ort(x.p[11], x.p[12]).x - ort(x.p[23], x.p[24]).x) * W) / x.g)) || 0;
        olcum.unshift({ faz: 'durus', ad: 'Gövde', deger: govEg < 0.2 ? 'dik' : 'eğik', iyi: govEg < 0.2, not: govEg < 0.2 ? 'omuzlar kalçanın üstünde' : 'öne/arkaya eğilme, dik dur' });
        return { tamam: true, sure, W, H, D, B, DO, BO, DD, BD, a0, a1, tr, tc, tk, fazlar, olcum, kar, sesler, kaynak };
    }
    function esitBol(sure) { const d = sure / 6; return FAZ_SIRA.map((id, i) => ({ id, t0: i * d, t1: (i + 1) * d })); }
    // t anındaki iskelet (iki analiz karesi arası doğrusal)
    function poz(kar, t) {
        if (!kar || !kar.length) return null; const i = Math.max(0, Math.min(kar.length - 1, Math.floor(t * AN_FPS))), a = kar[i], b = kar[Math.min(kar.length - 1, i + 1)];
        if (!a || !a.p) return b && b.p; if (!b || !b.p || b === a) return a.p; const f = Math.max(0, Math.min(1, (t - a.t) / Math.max(0.001, b.t - a.t)));
        return a.p.map((q, j) => ({ x: q.x + (b.p[j].x - q.x) * f, y: q.y + (b.p[j].y - q.y) * f, v: Math.min(q.v, b.p[j].v) }));
    }

    /* ------------------------------------------------------------------ 🎬 senaryo */
    // 👁 İzle türü: analiz yok; büyük başlık + maddelerle oynar, varsa yavaş çekim tekrarı
    function izleSenaryo(m, sure) {
        const ozel = Object.assign({}, FAZ[m.faz] || FAZ.moti, m.baslik ? { ad: m.baslik } : {}, m.maddeler ? { maddeler: m.maddeler } : {}), s = [];
        s.push({ tip: 'oynat', faz: m.faz || 'moti', ozel, t0: m.bas || 0, t1: Math.min(sure, m.son || sure), hiz: m.hiz || 1, zoom: 'tam', ses: m.ses !== false });
        if (m.yavas) s.push({ tip: 'oynat', faz: m.faz || 'moti', ozel, t0: m.yavas[0], t1: Math.min(sure, m.yavas[1]), hiz: m.yavas[2] || 0.35, zoom: 'tam', etiket: 'YAVAŞ ÇEKİM · TEKRAR' });
        if (S && S.sec.mola) return s.concat(molaAdimlari(m, s, sure));
        s.push({ tip: 'son', sure: 5000, ozel });
        return s;
    }
    // ☕ mola: hazır önemli an ⭐ yavaş tekrar (yoksa kısa teknik klip bir kez daha yavaş), sonra soru ↔ dene
    function molaAdimlari(m, s, sure) {
        const ek = [], ilk = s[0], M = window.MOLA_DERS;
        if (s.length < 2 && !m.altyazi && FAZ_SIRA.indexOf(m.faz) >= 0) {
            const an = (Array.isArray(m.anlar) ? m.anlar : []).filter((a) => a && isFinite(+a.t)).slice(-1)[0];
            if (an) ek.push(Object.assign({}, ilk, { t0: Math.max(0, +an.t - 2), t1: Math.min(sure, +an.t + 1.5), hiz: 0.4, ses: false, etiket: '⭐ ' + String(an.ad || 'ÖNEMLİ AN').toLocaleUpperCase('tr-TR') + ' · YAVAŞ' }));
            else if (sure <= 16) ek.push(Object.assign({}, ilk, { t0: Math.max(ilk.t0, ilk.t1 - 5), hiz: 0.5, ses: false, etiket: 'BİR DAHA BAK · YAVAŞ' }));
        }
        if (M && S.molaSoru) ek.push(molaEk(S.molaN++ % 2 ? 'dene' : 'soru', m));
        return ek;
    }
    function molaEk(tur, m) {
        const M = window.MOLA_DERS, k = M.konu(m || {});
        if (tur === 'soru') return { tip: 'soru', faz: m.faz, soru: M.soru(k), sure: 9 };
        const d = M.dene(k), v = S.video, sure = v.duration || 5, t1 = Math.min(sure, m.son || sure);
        return { tip: 'dene', faz: m.faz || 'moti', t0: Math.max(m.bas || 0, t1 - 6), t1, hiz: 0.5, zoom: 'tam', sure: d.sn, ozel: { ad: d.b, ust: '🙌 ŞİMDİ SEN DENE · YAYSIZ', ikon: '🙌', renk: '#4ade80', maddeler: d.m } };
    }
    // düğmeyle hemen soru / dene: sıradaki adım olarak girer
    function molaIste(tur) {
        if (!S || !S.sen || !S.A || !window.MOLA_DERS) return; const k = S.havuz[S.i]; if (!k) return;
        S.sen.splice(S.adim + 1, 0, molaEk(tur, k.meta || {})); adimaGit(S.adim + 1);
    }
    function senaryo(A) {
        const F = {}, s = []; A.fazlar.forEach((f) => { F[f.id] = f; });
        s.push({ tip: 'giris', sure: 2600 });
        s.push({ tip: 'oynat', faz: 'durus', t0: F.durus.t0, t1: F.durus.t1, hiz: 0.75, zoom: 'tam' });
        s.push({ tip: 'oynat', faz: 'tutus', t0: F.tutus.t0, t1: F.tutus.t1, hiz: 0.4, zoom: 'B', s: 2.6 });
        s.push({ tip: 'oynat', faz: 'cekis', t0: F.cekis.t0, t1: F.cekis.t1, hiz: 0.35, zoom: 'ust', s: 1.6 });
        s.push({ tip: 'oynat', faz: 'capa', t0: F.capa.t0, t1: Math.min(F.capa.t1, (F.capa.t0 + F.capa.t1) / 2), hiz: 0.5, zoom: 'ust', s: 1.7 });
        s.push({ tip: 'dondur', faz: 'capa', t: (F.capa.t0 + F.capa.t1) / 2, sure: 4200, zoom: 'ust', s: 1.8 });
        s.push({ tip: 'oynat', faz: 'birakis', t0: F.birakis.t0, t1: F.birakis.t1, hiz: 0.18, zoom: 'D', s: 2.4, flas: A.tr, iz: true, etiket: 'YAVAŞ ÇEKİM · YAKIN' });
        s.push({ tip: 'oynat', faz: 'birakis', t0: Math.max(0, A.tr - 0.6), t1: Math.min(A.sure, A.tr + 0.5), hiz: 0.3, zoom: 'ust', s: 1.3, flas: A.tr, iz: true, etiket: 'TEKRAR · BÜTÜN VÜCUT' });
        s.push({ tip: 'oynat', faz: 'takip', t0: F.takip.t0, t1: F.takip.t1, hiz: 0.5, zoom: 'tam' });
        s.push({ tip: 'karne', sure: 9000 });
        return s;
    }

    /* ------------------------------------------------------------------ 🖼 arayüz */
    function css() {
        if (document.getElementById('vd-css')) return;
        const st = document.createElement('style'); st.id = 'vd-css';
        st.textContent = [
            '#vd-kok{position:fixed;inset:0;z-index:33000;background:radial-gradient(1200px 800px at 30% 40%,#16203a,#070a12 70%);color:#fff;font-family:"Barlow Condensed","Big Shoulders Display","Arial Narrow",system-ui,sans-serif;display:grid;grid-template-rows:auto minmax(0,1fr) auto;overflow:hidden}',
            '#vd-kok *{box-sizing:border-box}',
            '.vd-ust{display:flex;align-items:center;gap:14px;padding:14px 22px}.vd-ust .bas{display:flex;flex-direction:column;line-height:1}.vd-ust .bas small{font:800 13px system-ui,sans-serif;letter-spacing:.3em;color:#7dd3fc}.vd-ust .bas b{font-size:32px;font-weight:800;letter-spacing:.02em}',
            '.vd-ust .sp{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}',
            '.vd-btn{border:1px solid #ffffff2a;background:#ffffff12;color:#fff;border-radius:12px;padding:10px 16px;font:700 16px system-ui,sans-serif;cursor:pointer;min-height:46px}.vd-btn:hover{background:#ffffff22}.vd-btn.ana{background:#f97316;border-color:#f97316;color:#140800}.vd-btn.acik{background:#22c55e;border-color:#22c55e;color:#04140a}',
            '.vd-orta{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,30%);gap:1.6vw;padding:0 1.6vw;min-height:0}',
            '.vd-sahne{position:relative;min-height:0;display:grid;place-items:center;overflow:hidden}.vd-orta{overflow:hidden}',
            '.vd-sahne canvas{cursor:pointer;touch-action:none}.vd-sahne.yakin canvas{cursor:grab}.vd-sahne.yakin canvas:active{cursor:grabbing}',
            '.vd-sahne:fullscreen,#vd-kok.vd-fs .vd-sahne{background:#000}#vd-kok.vd-fs .vd-sahne{position:fixed;inset:0;z-index:20}',
            '.vd-zoom{position:absolute;right:14px;top:14px;z-index:3;border:0;border-radius:999px;padding:8px 14px;background:#0f172ae6;color:#fff;font:800 15px system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 16px #0008}',
            '.vd-ipucu{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:3;pointer-events:none;background:#0f172ad9;color:#e2e8f0;font:700 14px system-ui,sans-serif;padding:8px 14px;border-radius:999px;white-space:nowrap;transition:opacity .8s}.vd-ipucu.git{opacity:0}',
            // v537 sade: durunca ortada büyük daire YOK — köşede küçük "DURDU", ortada yarım saniyelik işaret
            '.vd-durdu-ik{position:absolute;left:14px;top:14px;z-index:3;display:none;align-items:center;gap:8px;pointer-events:none;background:rgba(0,0,0,.55);border-radius:999px;padding:5px 12px 5px 6px}.vd-sahne.durdu .vd-durdu-ik{display:flex;animation:vdKay2 .2s both}',
            '.vd-durdu-ik span{width:26px;height:26px;border-radius:50%;background:#FC5B01;display:grid;place-items:center;font-size:13px;color:#fff}.vd-durdu-ik small{font:800 13px system-ui,sans-serif;color:#fff;letter-spacing:.06em}',
            '.vd-flas-ik{position:absolute;left:50%;top:50%;z-index:3;width:96px;height:96px;margin:-48px 0 0 -48px;border-radius:50%;background:rgba(0,0,0,.45);color:#fff;display:grid;place-items:center;font-size:42px;pointer-events:none;opacity:0}.vd-flas-ik.gor{animation:vdFlas .6s ease-out}@keyframes vdFlas{0%{opacity:1;transform:scale(.8)}100%{opacity:0;transform:scale(1.25)}}',
            '.vd-araclar{position:absolute;left:50%;bottom:16px;transform:translateX(-50%);z-index:4;display:none;gap:6px;padding:6px;border-radius:999px;background:rgba(10,12,20,.82);backdrop-filter:blur(6px);box-shadow:0 8px 24px rgba(0,0,0,.5)}.vd-sahne.durdu .vd-araclar{display:flex;animation:vdKay2 .2s both}',
            '.vd-araclar button{border:0;background:transparent;color:#fff;font:800 15px system-ui,sans-serif;padding:9px 14px;border-radius:999px;cursor:pointer;white-space:nowrap;min-height:42px}.vd-araclar button:hover{background:#ffffff1c}.vd-araclar button.on{background:#FC5B01;color:#fff}.vd-araclar .devam{background:#ffffff1a}',
            '.vd-sahne.durdu .vd-fs-yazi,.vd-sahne.durdu .vd-etiket{opacity:0;transition:opacity .3s}#vd-kok.vd-fs .vd-durdu-ik{left:50%;transform:translateX(-50%);top:16px}.vd-sahne.anlat canvas{cursor:crosshair!important}.vd-sahne.anlat[data-arac="buyut"] canvas{cursor:zoom-in!important}.vd-sahne.durdu .vd-ipucu{display:none}.vd-sahne.anlat .vd-fs-yazi{opacity:0}',
            '@media (max-width:700px){.vd-araclar button span{display:none}.vd-araclar button{padding:9px 12px;font-size:18px}}',
            '.vd-fs-yazi{display:none;position:absolute;left:0;right:0;bottom:0;z-index:2;pointer-events:none;padding:5vh 4vw 4vh;background:linear-gradient(transparent,#000d 40%);font-family:"Barlow Condensed","Arial Narrow",system-ui,sans-serif}',
            '.vd-sahne:fullscreen .vd-fs-yazi,#vd-kok.vd-fs .vd-fs-yazi{display:block}.vd-fs-yazi b{display:block;font-size:6vh;font-weight:900;line-height:1;color:var(--r,#fff);text-shadow:0 0 30px #000}',
            '.vd-fs-yazi span{display:flex;flex-wrap:wrap;gap:1vh 2vw;margin-top:1.2vh;font-size:3.4vh;font-weight:800;color:#fff}.vd-fs-yazi em{font-style:normal;white-space:nowrap}.vd-fs-yazi i{font-style:normal;display:inline-grid;place-items:center;width:1.3em;height:1.3em;margin-right:.4em;border-radius:50%;background:var(--r,#fff);color:#081018;font-size:.8em}',
            '.vd-sahne:fullscreen .vd-etiket,#vd-kok.vd-fs .vd-etiket{z-index:3}.vd-sahne canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.vd-yan{position:relative;display:flex;flex-direction:column;justify-content:center;gap:2vh;min-height:0;padding-right:1vw}',
            '.vd-faz{font-size:clamp(48px,8.5vh,120px);font-weight:900;line-height:.9;letter-spacing:.01em;text-transform:uppercase;color:var(--r,#fff);text-shadow:0 0 40px color-mix(in srgb,var(--r) 55%,transparent)}',
            '.vd-faz small{display:block;font:800 clamp(14px,1.8vh,22px) system-ui,sans-serif;letter-spacing:.35em;color:#cbd5e1;text-shadow:none;margin-bottom:1vh}',
            '.vd-faz.gir{animation:vdSlam .7s cubic-bezier(.2,1.5,.4,1) both}@keyframes vdSlam{0%{transform:scale(1.7) translateX(8%);opacity:0;filter:blur(14px)}100%{transform:none;opacity:1;filter:none}}',
            '.vd-mad{display:flex;flex-direction:column;gap:1.4vh}',
            '.vd-mad div{display:flex;align-items:center;gap:1vw;font-size:clamp(24px,4.2vh,56px);font-weight:800;line-height:1;background:#ffffff0d;border-left:.6vh solid var(--r,#fff);border-radius:1vh;padding:1.2vh 1.2vw;animation:vdKay .55s cubic-bezier(.2,1.3,.4,1) both}',
            '.vd-mad div i{font-style:normal;flex:none;width:1.25em;height:1.25em;border-radius:50%;display:grid;place-items:center;font-size:.75em;background:var(--r);color:#081018;animation:vdPop .5s cubic-bezier(.2,1.8,.4,1) both}',
            '@keyframes vdKay{from{transform:translateX(60px);opacity:0}}@keyframes vdPop{0%{transform:scale(0)}100%{transform:none}}',
            '.vd-olc{display:flex;flex-wrap:wrap;gap:1vh}.vd-olc span{font:800 clamp(15px,2vh,24px) system-ui,sans-serif;padding:.8vh 1.1vw;border-radius:999px;animation:vdKay .5s both}.vd-olc .iyi{background:#14532d;color:#bbf7d0}.vd-olc .kotu{background:#7c2d12;color:#fed7aa;animation:vdKay .5s both,vdNab 1s .6s ease-in-out infinite alternate}@keyframes vdNab{to{box-shadow:0 0 24px #f97316}}',
            '.vd-etiket{position:absolute;left:50%;top:2vh;transform:translateX(-50%);font:900 clamp(16px,2.4vh,28px) system-ui,sans-serif;letter-spacing:.2em;background:#ef4444;color:#fff;padding:.6vh 1.4vw;border-radius:999px;animation:vdNab2 .8s ease-in-out infinite alternate;white-space:nowrap}@keyframes vdNab2{to{background:#b91c1c}}',
            '.vd-alt{padding:10px 2vw 16px;display:flex;flex-direction:column;gap:10px}',
            '.vd-seritler{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px}.vd-serit{position:relative;border-radius:10px;background:#ffffff10;padding:8px 10px;font:800 15px system-ui,sans-serif;letter-spacing:.06em;overflow:hidden;cursor:pointer;border:0;color:#cbd5e1;text-align:left}',
            '.vd-serit i{position:absolute;left:0;bottom:0;height:4px;background:var(--r);width:0}.vd-serit.on{background:color-mix(in srgb,var(--r) 30%,#0b1220);color:#fff}.vd-serit.gecti i{width:100%}',
            '.vd-kontrol{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}',
            '.vd-anlar{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.vd-anlar:empty{display:none}.vd-an{display:inline-flex;align-items:center;border-radius:999px;background:#facc1526;border:1px solid #facc1588;color:#fff;font:800 15px system-ui,sans-serif;overflow:hidden}.vd-an button{background:none;border:0;color:inherit;font:inherit;cursor:pointer;min-height:40px;padding:4px 12px}.vd-an button.sil{padding:4px 10px 4px 2px;opacity:.7;font-size:13px}.vd-an.hazir{background:#38bdf826;border-color:#38bdf888}.vd-fsbar .vd-an{background:#0f172acc}',
            '.vd-kart{position:absolute;inset:0;display:grid;place-items:center;background:#070a12e8;z-index:3;animation:vdKay2 .5s both}@keyframes vdKay2{from{opacity:0}}',
            '.vd-kart>div{width:min(1100px,92%);max-height:92%;overflow:auto;background:#0f172a;border:1px solid #ffffff22;border-radius:24px;padding:3vh 3vw}',
            '.vd-kart h2{margin:0 0 .4em;font-size:clamp(34px,6vh,72px);line-height:1}.vd-kart p{font:600 clamp(15px,2vh,22px) system-ui,sans-serif;color:#cbd5e1;margin:.3em 0}',
            '.vd-krow{display:grid;grid-template-columns:auto 1fr auto;gap:1vw;align-items:center;padding:1.1vh 0;border-bottom:1px solid #ffffff14;font:700 clamp(16px,2.3vh,26px) system-ui,sans-serif;animation:vdKay .5s both}.vd-krow b{font-size:1.1em}.vd-krow em{font-style:normal;color:#94a3b8;font-size:.8em}',
            '.vd-odak{margin-top:2vh;padding:1.6vh 1.4vw;border-radius:16px;background:linear-gradient(90deg,#f97316,#ef4444);font-size:clamp(22px,3.6vh,44px);font-weight:900;line-height:1.05;animation:vdNab 1s ease-in-out infinite alternate}',
            '.vd-yuk{position:absolute;inset:0;display:grid;place-items:center;z-index:4;background:#070a12d0}.vd-yuk>div{text-align:center}.vd-yuk b{display:block;font-size:clamp(30px,5vh,60px)}.vd-yuk small{font:600 18px system-ui,sans-serif;color:#94a3b8}',
            '.vd-cubuk{width:min(520px,70vw);height:10px;border-radius:5px;background:#ffffff1a;margin:18px auto;overflow:hidden}.vd-cubuk i{display:block;height:100%;background:linear-gradient(90deg,#38bdf8,#22c55e);width:0;transition:width .2s}',
            '.vd-havuz{position:absolute;right:2vw;top:70px;z-index:5;width:min(420px,90vw);max-height:70vh;overflow:auto;background:#0f172af5;border:1px solid #ffffff26;border-radius:18px;padding:12px;display:flex;flex-direction:column;gap:8px}',
            '.vd-havuz button{display:flex;justify-content:space-between;gap:10px;text-align:left}.vd-havuz .on{outline:2px solid #f97316}',
            '.vd-cek{position:absolute;inset:0;z-index:6;background:#000;display:grid;place-items:center}.vd-cek video{max-width:100%;max-height:100%}.vd-cek .ust{position:absolute;top:20px;left:0;right:0;display:flex;justify-content:center;gap:10px}.vd-cek .say{position:absolute;font-size:30vh;font-weight:900;text-shadow:0 0 40px #000}',
            '.vd-cek .kayit{position:absolute;top:24px;left:24px;font:900 22px system-ui;color:#ef4444;animation:vdNab2 .6s infinite alternate}',
            '@media (max-width:900px){.vd-orta{grid-template-columns:1fr;grid-template-rows:minmax(48vh,1fr) auto;gap:1.2vh}.vd-yan{justify-content:flex-start;gap:1vh;padding:0}.vd-faz{font-size:clamp(30px,4.6vh,44px)}.vd-faz small{margin-bottom:.4vh}.vd-mad{gap:.7vh}.vd-mad div{font-size:clamp(15px,2.3vh,22px);padding:.8vh 3vw}.vd-olc span{font-size:13px}.vd-seritler{grid-template-columns:repeat(3,1fr)}.vd-serit{padding:6px 8px;font-size:12px}#vd-kok{grid-template-columns:minmax(0,1fr)}.vd-ust .sp{min-width:0}.vd-ipucu{white-space:normal;width:92%;text-align:center}.vd-ust{padding:8px 10px;flex-direction:column;align-items:stretch;gap:6px}.vd-ust .bas b{font-size:20px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vd-ust .sp{margin-left:0;flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;gap:6px}.vd-ust .yz{display:none}#vd-kapat-btn,#vd-fs-btn{order:-1}.vd-ust .vd-btn{flex:0 0 auto;min-height:40px;padding:4px 12px;font-size:18px}.vd-kontrol .vd-btn{min-height:40px;padding:6px 10px;font-size:14px}.vd-kart>div{padding:2vh 4vw;width:94%}.vd-kart h2{font-size:30px}.vd-kart p{font-size:13px}.vd-krow{font-size:14px;padding:.55vh 0}.vd-krow em{display:none}.vd-odak{font-size:19px;margin-top:1.2vh;padding:1.2vh 3vw}}',
            // ⛶ v489 tam ekran: anında (CSS), sahnenin içinde kontrol şeridi; kartlar/havuz sahnenin içine taşınır
            '.vd-yeni{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:6px;background:#f97316;color:#140800;font:900 10px system-ui,sans-serif;letter-spacing:.06em;vertical-align:middle}',
            '.vd-fsbar{display:none;position:absolute;left:0;right:0;top:0;z-index:5;flex-direction:column;gap:1.2vh;padding:1.6vh 2vw 5vh;background:linear-gradient(#000d,#0008 70%,transparent);transition:opacity .35s}#vd-kok.vd-fs .vd-fsbar{display:flex}.vd-fsbar.gizli{opacity:0;pointer-events:none}',
            '.vd-fs-sat{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.vd-fs-sat b{font-size:clamp(20px,3.4vh,40px);font-weight:800;line-height:1;text-shadow:0 2px 10px #000;margin-right:auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:60vw}.vd-fs-sat b small{display:block;font:800 clamp(11px,1.5vh,15px) system-ui,sans-serif;letter-spacing:.25em;color:#7dd3fc;margin-bottom:.4vh}',
            '.vd-fsbar .vd-btn{background:#0f172acc;min-height:clamp(44px,6vh,64px);font-size:clamp(14px,2vh,20px)}.vd-fsbar .vd-btn.buyuk{min-width:clamp(64px,9vh,100px);font-size:clamp(22px,3.4vh,36px);background:#f97316;border-color:#f97316;color:#140800}.vd-fsbar .vd-btn.acik{background:#22c55e;border-color:#22c55e;color:#04140a}',
            '.vd-fs-serit{display:flex;gap:6px;flex-wrap:wrap}.vd-fs-serit .vd-serit{flex:1 1 0;min-width:88px;text-align:center;font-size:clamp(12px,1.8vh,18px);padding:1vh 8px;background:#0f172acc}',
            '#vd-kok.vd-fs .vd-etiket{top:auto;bottom:24vh}#vd-kok.vd-fs .vd-zoom{top:auto;bottom:24vh}#vd-kok.vd-fs .vd-ipucu{display:none}',
            '#vd-kok.vd-fs .vd-sahne .vd-kart{z-index:4}#vd-kok.vd-fs .vd-sahne .vd-kart>div{max-height:70vh;margin-top:12vh}#vd-kok.vd-fs .vd-sahne .vd-havuz{top:auto;bottom:3vh;max-height:60vh;z-index:6}',
            '#vd-kok.vd-fs.fs-gizli .vd-sahne canvas{cursor:none}',
            // 🧼 v662 sade tam ekran (varsayılan): yalnız video + küçük saat; dokununca altta 5 düğme. Kendi yazısı olan videoda (meta.altyazi) büyük yazı hiç çıkmaz.
            '#vd-kok.vd-kendi.vd-fs:not(.vd-denede) .vd-fs-yazi,#vd-kok.vd-sade.vd-fs:not(.vd-denede) .vd-fs-yazi,#vd-kok.vd-sade.vd-fs .vd-etiket,#vd-kok.vd-sade.vd-fs :is(#vd-fs-baslik,#vd-fs-seritler,#vd-fs-anlar),#vd-kok.vd-sade.vd-fs .vd-fsbar .vd-btn:not(.ana5){display:none!important}',
            '#vd-kok.vd-sade.vd-fs .vd-fsbar{top:auto;bottom:0;flex-direction:row;align-items:center;justify-content:center;gap:10px;padding:8px 10px calc(10px + env(safe-area-inset-bottom,0px));background:none;pointer-events:none}#vd-kok.vd-sade.vd-fs .vd-fsbar .vd-fs-sat{display:contents}#vd-kok.vd-sade.vd-fs .vd-fsbar .vd-btn{pointer-events:auto;min-height:46px}#vd-kok.vd-sade.vd-fs .vd-fsbar.gizli .vd-btn{pointer-events:none}',
            '#vd-kok.vd-sade.vd-fs [data-fs="oncv"]{order:1}#vd-kok.vd-sade.vd-fs [data-fs="dur"]{order:2}#vd-kok.vd-sade.vd-fs [data-fs="sonv"]{order:3}#vd-kok.vd-sade.vd-fs [data-fs="sade"]{order:4}#vd-kok.vd-sade.vd-fs [data-fs="cik"]{order:5}@media (min-width:901px){#vd-kok.vd-sade.vd-fs .vd-fsbar{justify-content:flex-end;padding-right:2vw}}',
            '#vd-kok.vd-sade.vd-fs .vd-fsbar .yz{display:none}#vd-kok.vd-kendi.vd-denede .vd-sahne canvas{opacity:.12}#vd-kok.vd-mola.vd-sade.vd-fs.vd-denede .vd-fs-yazi{bottom:calc(76px + env(safe-area-inset-bottom,0px));padding:0 5vw 2vh;background:none}#vd-kok.vd-mola.vd-sade.vd-fs.vd-denede .vd-fs-yazi span{flex-direction:column;gap:1.6vh}#vd-kok.vd-mola.vd-sade.vd-fs.vd-denede .vd-fs-yazi em{white-space:normal}#vd-kok.vd-mola.vd-sade.vd-fs .vd-geri{top:24vh;bottom:auto;right:auto;left:50%;transform:translateX(-50%)}',
            '.vd-arka{position:absolute;left:14px;bottom:14px;z-index:4;border:1px solid #ffffff26;cursor:pointer;background:#0f172ae6;color:#bae6fd;font:700 13px system-ui,sans-serif;padding:8px 14px;border-radius:999px;min-height:36px}.vd-arka b{margin-left:8px;color:#fca5a5}.vd-arka:hover{background:#1e293b}#vd-kok.vd-fs .vd-arka{left:auto;right:2vw;bottom:2vh;z-index:6}',
            '@media (max-width:900px){.vd-fsbar{gap:6px;padding:8px 10px 18px}.vd-fs-sat{gap:6px}.vd-fs-sat b{max-width:100%;flex-basis:100%;font-size:17px}.vd-fs-sat b small{font-size:10px}.vd-fsbar .yz{display:none}.vd-fsbar .vd-btn{min-height:40px;padding:4px 11px;font-size:17px;border-radius:10px}.vd-fsbar .vd-btn.buyuk{min-width:56px;font-size:20px}.vd-fsbar .vd-yeni{display:none}.vd-fs-serit{flex-wrap:nowrap;overflow-x:auto}.vd-fs-serit .vd-serit{min-width:0;flex:0 0 auto;font-size:11px;padding:6px 8px}.vd-fs-yazi b{font-size:4.2vh}.vd-fs-yazi span{font-size:2.4vh}}',
            // v537 sade düzen: üstte 4 düğme + ⋯ menü, altta ortada yuvarlak oynatma düğmeleri, ince evre şeridi, daha küçük yan yazılar, sakin etiket
            '.vd-menu-k{position:relative}.vd-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:8;display:none;flex-direction:column;gap:6px;min-width:250px;padding:8px;border-radius:16px;background:#0f172af5;border:1px solid #ffffff26;box-shadow:0 18px 40px #000a}.vd-menu.acik{display:flex}.vd-menu .vd-btn{text-align:left;width:100%}.vd-menu .yz{display:inline!important}',
            '.vd-ust{padding:10px 18px}.vd-ust .bas b{font-size:26px}.vd-ust .bas small{font-size:11px}',
            '.vd-faz{font-size:clamp(38px,6.6vh,92px)}.vd-mad{gap:1vh}.vd-mad div{font-size:clamp(18px,3vh,40px);padding:1vh 1vw}',
            '.vd-alt{padding:8px 1.6vw 12px;gap:8px}.vd-seritler{gap:6px}.vd-serit{padding:5px 10px;font-size:13px;border-radius:8px}',
            '.vd-kontrol{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:8px}.vd-k-sol{justify-self:start}.vd-k-sag{justify-self:end}.vd-k-orta{display:flex;gap:10px}',
            '.vd-btn.yuv{width:52px;height:52px;min-height:0;padding:0;border-radius:50%;font-size:20px;display:inline-grid;place-items:center}.vd-btn.yuv.ana{width:62px;height:62px;font-size:24px;background:#FC5B01;border-color:#FC5B01;color:#fff}.vd-btn.yuv .yz{display:none}',
            '#vd-kok.vd-sade.vd-fs .vd-fsbar{flex-wrap:wrap}#vd-kok.vd-fs .vd-sar{pointer-events:auto;order:0;background:#0b1220cc;border-radius:14px;padding:2px 10px}#vd-kok.vd-fs .vd-fsbar.gizli .vd-sar{pointer-events:none}@media (min-width:901px){#vd-kok.vd-sade.vd-fs .vd-fsbar{flex-wrap:nowrap}#vd-kok.vd-sade.vd-fs .vd-sar{flex:0 1 31vw;width:31vw;margin-right:auto}#vd-kok.vd-sade.vd-fs .vd-sar>:not(input):not(output):not(.vd-btn){display:none}}',
            '.vd-sar{display:flex;align-items:center;gap:8px;width:100%;flex:1 1 100%;min-width:0}.vd-sar input[type=range]{flex:1;width:auto;min-width:60px;height:44px;min-height:0;margin:0;padding:0!important;border:0!important;background:none!important;box-shadow:none!important;accent-color:#FC5B01;cursor:pointer;touch-action:none;-webkit-appearance:none;appearance:none}.vd-sar input::-webkit-slider-runnable-track{height:8px;border-radius:9px;background:#ffffff4d}.vd-sar input::-webkit-slider-thumb{-webkit-appearance:none;width:24px;height:24px;margin-top:-8px;border-radius:50%;background:#FC5B01;border:3px solid #fff}.vd-sar input::-moz-range-track{height:8px;border-radius:9px;background:#ffffff4d}.vd-sar input::-moz-range-thumb{width:20px;height:20px;border-radius:50%;background:#FC5B01;border:3px solid #fff}.vd-sar output{flex:none;font:800 15px system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#e2e8f0;white-space:nowrap}.vd-sar .vd-btn{flex:none;min-width:48px;min-height:44px;padding:4px 10px;font-size:15px;white-space:nowrap}.vd-sar .vd-btn.yavas{background:#FC5B01;border-color:#FC5B01;color:#fff}@media (max-width:600px){.vd-sar{gap:5px}.vd-sar output{font-size:13px}.vd-sar .vd-btn{min-width:44px;padding:4px 7px}.vd-sar>:not(input):not(output):not(.vd-btn){display:none}}',
            '.vd-btn.ince{min-height:38px;padding:6px 12px;font-size:13.5px;opacity:.85}',
            '.vd-etiket{font-size:clamp(12px,1.6vh,17px)!important;letter-spacing:.14em!important;background:rgba(239,68,68,.85)!important;animation:none!important;padding:.45vh 1vw!important;top:12px!important}',
            '#vd-kok.vd-fs .vd-etiket{top:auto!important;bottom:18vh}',
            '.vd-fs-yazi{padding:3vh 3vw 2.6vh}.vd-fs-yazi b{font-size:4.6vh}.vd-fs-yazi span{font-size:2.6vh}',
            '.vd-ipucu{font-size:13px;padding:6px 12px;bottom:auto;top:14px}',
            '@media (max-width:900px){.vd-kontrol{grid-template-columns:1fr;justify-items:center}.vd-k-sol,.vd-k-sag{display:none}.vd-btn.yuv{width:46px;height:46px}.vd-btn.yuv.ana{width:54px;height:54px}}',
            // ☕ mola dersi: video büyük, sağda saat + başlık; konu şeridi ve düğmeler tek satır
            '.vd-mola .vd-ust{padding:8px 1.2vw}.vd-mola .vd-ust .bas b{font-size:22px}.vd-mola #vd-kapat-btn{background:#fff;color:#111;border-color:#fff}',
            '.vd-mola .vd-orta{grid-template-columns:minmax(0,1fr) clamp(290px,27vw,540px);gap:1.2vw;padding:0 1.2vw}',
            '.vd-yan-k{display:flex;flex-direction:column;gap:1.6vh;min-height:0;min-width:0}.vd-mola .vd-yan{flex:1;padding:0;overflow:hidden;gap:1.6vh}.vd-mola .vd-faz{font-size:clamp(30px,min(5.6vh,3.3vw),84px);line-height:.98;text-shadow:none;overflow-wrap:anywhere}.vd-mola .vd-faz small{letter-spacing:.12em;font-size:clamp(13px,1.9vh,22px)}.vd-mola .vd-mad div{font-size:clamp(18px,min(3.7vh,1.9vw),46px);line-height:1.12;opacity:.82;transition:opacity .3s,background .3s}.vd-mola .vd-mad div.simdi{opacity:1;background:color-mix(in srgb,var(--r) 26%,#0b1220)}',
            '.vd-saat{display:flex;gap:8px;align-items:stretch;flex:none}.vd-saat button{border:0;border-radius:18px;background:#ffffff14;color:#fff;cursor:pointer;font:800 16px system-ui,sans-serif}.vd-saat .s{flex:1;min-width:0;display:grid;padding:1.2vh 16px;text-align:left}.vd-saat .e{padding:0 14px;min-width:64px}',
            '.vd-saat small{font:800 clamp(12px,1.7vh,18px) system-ui,sans-serif;letter-spacing:.08em;color:#cbd5e1}.vd-saat b{font:900 clamp(52px,11vh,150px)/.95 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;font-variant-numeric:tabular-nums}.vd-saat i{display:block;height:8px;margin-top:.8vh;border-radius:9px;background:#ffffff1f;overflow:hidden}.vd-saat u{display:block;height:100%;border-radius:9px;background:#FC5B01}',
            '.vd-saat.durdu b{opacity:.55}.vd-saat.az .s{background:#facc15;color:#1a1400}.vd-saat.az small{color:inherit}.vd-saat.az i{background:#0003}.vd-saat.bitti .s{background:#FC5B01;color:#160600}.vd-saat.bitti small{color:inherit}',
            '.vd-sira{flex:none;font:700 clamp(13px,1.8vh,20px) system-ui,sans-serif;color:#e2e8f0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.vd-sira small{color:#94a3b8;font-weight:800;letter-spacing:.08em;margin-right:6px}',
            '.vd-mola .vd-alt{flex-direction:row;flex-wrap:wrap;align-items:center;padding:8px 1.2vw 12px;gap:8px 14px}.vd-mola .vd-seritler{display:flex;gap:6px;flex:1 1 100%}.vd-mola .vd-seritler .vd-serit{flex:1 1 auto;text-align:center;padding:6px 10px;min-height:40px;white-space:nowrap}.vd-mola .vd-serit small{opacity:.75;font-size:.85em}.vd-mola .vd-anlar{flex:none}.vd-mola .vd-kontrol{flex:1;display:flex;justify-content:space-between}.vd-mola .vd-k-sag{display:flex;gap:8px}.vd-mola .vd-btn.yuv{width:48px;height:48px}.vd-mola .vd-btn.yuv.ana{width:56px;height:56px}',
            '.vd-mola .vd-sahne:has(.vd-kart) :is(.vd-araclar,.vd-durdu-ik,.vd-ipucu){display:none}.vd-mola .vd-kart{border-radius:18px;background:#0b1220f7}.vd-mola .vd-kart>div{background:none;border:0}',
            '.vd-soru{display:flex;flex-direction:column;gap:2.4vh}.vd-soru h2{font-size:clamp(26px,min(6.4vh,4.2vw),88px)!important;line-height:1.04!important;margin:0!important;text-wrap:balance}.vd-soru .sk{display:grid;gap:1.4vh}.vd-soru .sk button{display:flex;align-items:center;gap:16px;text-align:left;border:2px solid #ffffff2e;background:#ffffff0f;color:#fff;border-radius:16px;padding:1.5vh 18px;font:800 clamp(18px,min(4.8vh,2.8vw),64px)/1.1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;cursor:pointer;transition:opacity .3s,background .3s}',
            '.vd-soru .sk i{font-style:normal;flex:none;width:1.6em;height:1.6em;display:grid;place-items:center;border-radius:10px;background:#ffffff22}.vd-soru .sk .dogru{background:#16a34a;border-color:#4ade80}.vd-soru .sk .degil{opacity:.4}.vd-soru .sk .secti{opacity:.75;border-style:dashed}.vd-soru .alt{min-height:clamp(52px,9vh,110px)}.vd-soru .sy{height:10px;border-radius:9px;background:#ffffff1f;overflow:hidden}.vd-soru .sy u{display:block;height:100%;background:#facc15;transition:width .25s linear}.vd-soru.acik .sy{display:none}.vd-soru p{margin:0!important;color:#fff!important;font:700 clamp(17px,min(3.1vh,2vw),40px)/1.25 system-ui,sans-serif!important}.vd-soru p b{color:#4ade80}',
            '.vd-soru .alt{display:flex;align-items:center;gap:14px}.vd-soru .alt .sy,.vd-soru .alt p{flex:1;min-width:0}.vd-soru:not(.acik) .alt p{display:none}.vd-gec{flex:none;white-space:nowrap;min-height:52px;padding:0 26px;border-radius:99px;border:2px solid #ffffff66;background:#0b1220d9;color:#fff;font:800 clamp(19px,3vh,34px)/1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;cursor:pointer}.vd-gec.ust{position:absolute;left:12px;top:12px;z-index:26}.vd-gec.hep{padding:0 16px;border-color:#ffffff33;font-size:clamp(16px,2.3vh,26px)}.vd-gec.ust.hep{top:74px}',
            '.vd-soru .alt{position:sticky;bottom:0;z-index:2;background:#0b1220}@media (max-width:900px),(max-height:820px){#vd-kok:not(.vd-fs) .vd-kart>div:has(.vd-soru){max-height:100%;padding:10px 3vw}#vd-kok:not(.vd-fs) .vd-soru{gap:8px}#vd-kok:not(.vd-fs) .vd-soru h2{font-size:clamp(23px,min(4.8vh,4.2vw),40px)!important}#vd-kok:not(.vd-fs) .vd-soru .sk{gap:5px}#vd-kok:not(.vd-fs) .vd-soru .sk button{padding-top:5px;padding-bottom:5px}#vd-kok:not(.vd-fs) .vd-soru .alt{min-height:54px}}', // v667: iki satırlık soruda Geç kesilmesin
            '.vd-geri{position:absolute;right:16px;top:16px;z-index:3;min-width:1.7em;height:1.7em;padding:0 .2em;display:grid;place-items:center;border-radius:99px;background:#4ade80;color:#04140a;font:900 clamp(40px,10vh,130px)/1 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;font-variant-numeric:tabular-nums;pointer-events:none}',
            '.vd-mbitti{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:#070a12f5;text-align:center}.vd-mbitti>div{padding:20px}.vd-mbitti b{display:block;font-size:clamp(54px,15vh,190px);line-height:.95;color:#FC5B01}.vd-mbitti p{font:700 clamp(20px,3.6vh,44px) system-ui,sans-serif;margin:1.6vh 0 3vh}.vd-mbitti span{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}.vd-mbitti .vd-btn{font-size:clamp(17px,2.6vh,28px);min-height:60px;padding:10px 26px}',
            '#vd-kok.vd-mola.vd-fs .vd-saat{position:fixed;right:1.6vw;bottom:2vh;z-index:25}#vd-kok.vd-mola.vd-fs .vd-saat .e{display:none}#vd-kok.vd-mola.vd-fs .vd-saat .s{background:#000000b8}#vd-kok.vd-mola.vd-fs .vd-saat.az .s{background:#facc15}#vd-kok.vd-mola.vd-fs .vd-saat.bitti .s{background:#FC5B01}#vd-kok.vd-mola.vd-fs .vd-saat b{font-size:clamp(40px,9vh,110px)}#vd-kok.vd-mola.vd-fs .vd-fs-yazi{padding-right:24vw}#vd-kok.vd-mola.vd-fs .vd-arka{bottom:20vh}.vd-mola .vd-fs-yazi em{opacity:.8}.vd-mola .vd-sahne:has(.vd-soru) :is(.vd-fs-serit,#vd-fs-anlar,.vd-fs-yazi){display:none!important}.vd-mola .vd-fs-yazi em.simdi{opacity:1}#vd-kok.vd-mola.vd-fs .vd-sahne .vd-kart{padding:17vh 0 6vh}#vd-kok.vd-mola.vd-fs .vd-sahne .vd-kart>div{margin-top:0;max-height:none}#vd-kok.vd-mola.vd-fs .vd-geri{top:auto;bottom:20vh;right:2vw}',
            '@media (max-width:900px){.vd-mola .vd-orta{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;padding:0 10px;gap:10px}.vd-yan-k{gap:8px}.vd-saat{order:-1}.vd-saat .s{grid-template-columns:auto 1fr;align-items:center;column-gap:12px;padding:6px 14px}.vd-saat b{font-size:44px;grid-row:1;grid-column:1}.vd-saat small{grid-row:1;grid-column:2}.vd-saat i{grid-column:1/3;margin-top:4px;height:6px}.vd-mola .vd-yan{flex:none}.vd-mola .vd-faz{font-size:28px}.vd-mola .vd-mad div{font-size:16px;padding:7px 10px}.vd-mola .vd-ust .bas small{display:none}.vd-mola .vd-ust{flex-direction:row;align-items:center}.vd-mola .vd-ust .bas{flex:1;min-width:0}.vd-mola .vd-ust .bas b{font-size:17px}.vd-mola .vd-ust .sp{overflow:visible}.vd-mola #vd-fs-btn,.vd-mola #vd-havuz-btn{display:none}.vd-mola #vd-kapat-btn{font-size:14px;order:0}.vd-mola .vd-seritler{overflow-x:auto;scrollbar-width:none}.vd-mola .vd-serit{flex:none!important}.vd-mola .vd-anlar{display:none}.vd-mola .vd-kontrol{flex-direction:column;gap:8px}.vd-mola .vd-k-sag{justify-self:auto;width:100%}.vd-mola .vd-k-sag .vd-btn{flex:1}.vd-mola .vd-kart>div{padding:10px 14px;width:100%}.vd-soru{gap:10px}.vd-soru h2{font-size:24px!important}.vd-soru .sk{gap:8px}.vd-soru .sk button{font-size:18px;padding:8px 12px}.vd-soru p{font-size:15px!important}.vd-soru .alt{min-height:44px}.vd-geri{font-size:36px;right:8px;top:8px}#vd-kok.vd-mola.vd-fs .vd-fs-yazi{padding-right:4vw;padding-bottom:118px}#vd-kok.vd-mola.vd-fs .vd-sahne .vd-kart{padding:170px 0 90px}#vd-kok.vd-mola.vd-fs .vd-geri{bottom:auto;top:226px}#vd-kok.vd-mola.vd-fs .vd-saat .s{display:block}#vd-kok.vd-mola.vd-fs .vd-saat small{display:none}}',
            '#vd-kok.vd-mola.vd-sade.vd-fs .vd-saat{top:calc(8px + env(safe-area-inset-top,0px));bottom:auto;right:12px;left:auto}#vd-kok.vd-mola.vd-sade.vd-fs .vd-saat .s{display:block;padding:4px 12px;min-width:0;width:auto}#vd-kok.vd-mola.vd-sade.vd-fs .vd-saat :is(small,i){display:none}#vd-kok.vd-mola.vd-sade.vd-fs .vd-saat b{font-size:clamp(24px,5vh,56px)}',
            '@media (prefers-reduced-motion:reduce){#vd-kok *{animation:none!important}}'
        ].join('\n');
        document.head.appendChild(st);
    }

    function vdAc(sec) {
        sec = sec || {}; css(); vdKapat();
        const kok = document.createElement('div'); kok.id = 'vd-kok';
        kok.innerHTML = '<div class="vd-ust"><div class="bas"><small>' + esc(sec.ust || 'DAĞ S.K. · OKÇULUK DERSİ') + '</small><b id="vd-baslik">Analizli video</b></div>'
            + '<div class="sp"><button class="vd-btn" id="vd-havuz-btn" title="Havuz">🎞<span class="yz"> Havuz</span></button><button class="vd-btn" id="vd-fs-btn" title="Tam ekran (F ya da çift tık)">⛶<span class="yz"> Tam ekran</span></button>'
            + '<span class="vd-menu-k"><button class="vd-btn" id="vd-menu-btn" title="Diğer: klasör ekle, video yükle, çek + analiz, molada döndür, kesintisiz">⋯</button><div class="vd-menu" id="vd-menu">'
            + '<button class="vd-btn" id="vd-kes-btn" title="Giriş kartı ve dondurmalar atlanır, karne kısa görünür, video bitince sıradaki başlar — hiç dokunmadan hepsi oynar">▶▶ Kesintisiz</button><button class="vd-btn" id="vd-dongu-btn">🔁 Molada döndür</button><button class="vd-btn" id="vd-cek-btn" title="Çek + analiz">📹<span class="yz"> Çek + analiz</span></button><button class="vd-btn" id="vd-yukle-btn" title="Video yükle">📂<span class="yz"> Video yükle</span></button><button class="vd-btn" id="vd-klasor-btn" title="Bir klasördeki bütün videoları havuza ekle (bu cihazda kalır)">📁<span class="yz"> Klasör ekle</span></button></div></span>'
            + '<button class="vd-btn" id="vd-kapat-btn">✕</button></div></div>'
            + '<div class="vd-orta"><div class="vd-sahne" id="vd-sahne"><canvas id="vd-tuval"></canvas></div>' + (sec.mola ? '<div class="vd-yan-k"><div class="vd-saat" id="vd-saat"><button type="button" class="s" title="Dokun: mola saatini durdur / başlat"><small></small><b></b><i><u></u></i></button><button type="button" class="e" title="Molaya 1 dakika ekle">+1 dk</button></div><div class="vd-yan" id="vd-yan"></div><div class="vd-sira" id="vd-sira"></div></div>' : '<div class="vd-yan" id="vd-yan"></div>') + '</div>'
            + '<div class="vd-alt"><div class="vd-sar"></div><div class="vd-seritler" id="vd-seritler"></div><div class="vd-anlar" id="vd-anlar"></div><div class="vd-kontrol"><span class="vd-k-sol"><button class="vd-btn ince" id="vd-iskelet">🦴 İskelet açık</button></span><span class="vd-k-orta"><button class="vd-btn yuv" id="vd-bastan" title="Baştan">⟲</button><button class="vd-btn yuv" id="vd-geri" title="Önceki evre (←)">⏮</button><button class="vd-btn yuv ana" id="vd-dur" title="Durdur / devam (boşluk)">⏸<span class="yz"> Durdur</span></button><button class="vd-btn yuv" id="vd-ileri" title="Sonraki evre (→)">⏭</button><button class="vd-btn yuv" id="vd-tekrar" title="Son 4 saniyeyi yavaş tekrar oynat (R)">⏪</button><button class="vd-btn yuv" id="vd-isaret" title="Bu anı işaretle, sonra dokunup tekrar oynat (M)">📌</button></span><span class="vd-k-sag"><button class="vd-btn ince" id="vd-elle" title="Videoyu bırakış anında durdur, sonra bas: evreler bu ana göre yeniden kurulur">📍 Bırakış burada</button></span></div></div>'
            + '<input type="file" id="vd-dosya" accept="video/*,.json" multiple hidden><input type="file" id="vd-klasor" webkitdirectory multiple hidden>';
        if (sec.mola) kok.classList.add('vd-mola');
        document.body.appendChild(kok);
        const video = document.createElement('video'); video.muted = true; video.playsInline = true; video.preload = 'auto'; video.crossOrigin = 'anonymous';
        let kes = false; try { kes = localStorage.getItem('dag_vd_kesintisiz') === '1'; } catch (e) { }
        S = { kok, video, havuz: (sec.havuz || []).slice(), i: 0, dongu: !!sec.molaDongu, kesintisiz: kes, iskelet: true, kam: { cx: 0, cy: 0, s: 1 }, uz: { z: 1, ox: 0, oy: 0 }, durdu: false, adim: -1, iz: [], raf: 0, sec };
        if (sec.mola) { S.kesintisiz = false; S.iskelet = false; S.molaN = 0; S.konu = ''; try { S.molaSoru = localStorage.getItem('dag_mola_soru') === '1'; } catch (e) { S.molaSoru = false; } }
        const $ = (id) => kok.querySelector('#' + id);
        $('vd-kapat-btn').onclick = vdKapat;
        $('vd-menu-btn').onclick = (e) => { e.stopPropagation(); const m = $('vd-menu'); m.classList.toggle('acik'); if (m.classList.contains('acik')) setTimeout(() => document.addEventListener('click', () => m.classList.remove('acik'), { once: true }), 0); };
        $('vd-yukle-btn').onclick = () => $('vd-dosya').click();
        const ekle = async (e) => {
            const fl = e.target.files; if (!fl || !fl.length) return; yukleniyor('📥 Havuza ekleniyor', fl.length + ' dosya · bu cihaza kaydediliyor', null);
            const r = await iceAktar(fl); e.target.value = ''; if (!S) return; yukleniyor(null);
            const ilk = S.havuz.length; S.havuz.push(...r.yeni);
            if (r.yeni.length) kaynakAc(ilk); else if (S.adim < 0) yukleniyor('Yeni video yok', r.atlanan ? r.atlanan + ' video zaten havuzda' : 'Seçilenlerde video bulunamadı', null);
        };
        $('vd-dosya').onchange = ekle; $('vd-klasor').onchange = ekle;
        $('vd-klasor-btn').onclick = () => $('vd-klasor').click();
        $('vd-cek-btn').onclick = cekAc;
        $('vd-dongu-btn').onclick = () => { S.dongu = !S.dongu; donguBtn(); };
        $('vd-kes-btn').onclick = () => kesintisizDegis();
        $('vd-fs-btn').onclick = () => tamEkran();
        $('vd-havuz-btn').onclick = havuzAcKapa;
        $('vd-dur').onclick = () => durdurDegis();
        $('vd-geri').onclick = () => { if (S.sec.mola && S.adim <= 0) return kaynakAc(sonrakiI(-1)); adimaGit(Math.max(S.kesintisiz || S.sec.mola ? 0 : 1, S.adim - 1), -1); };
        $('vd-ileri').onclick = () => adimaGit(S.adim + 1);
        if (sec.mola) molaKur($);
        $('vd-bastan').onclick = () => adimaGit(0);
        $('vd-tekrar').onclick = () => tekrarSon(); $('vd-isaret').onclick = () => anIsaretle();
        $('vd-elle').onclick = () => { if (!S.A || !S.A.kar) return; const t = video.currentTime, k = S.havuz[S.i]; k.birakis = t; const A2 = analiz(S.A.kar, S.A.sesler, t); _onbellek.set(k.url, A2); S.A = A2; S.sen = senaryo(A2); if (k.id) dbGetir(k.id).then((r) => { if (r) { r.birakis = t; return dbKaydet(r); } }).catch(() => { }); adimaGit(1); };
        $('vd-iskelet').onclick = () => { S.iskelet = !S.iskelet; if (S.sec.mola) S.molaIsk = S.iskelet; iskeletBtn(); if (S.iskelet) { const k = S.havuz[S.i]; if (k) _arkaIptal.delete(k.url); arkaHazirla(); } };
        S.tusF = (e) => { if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (e.key === 'f' || e.key === 'F') { tamEkran(); return; } if (e.key === 'Escape') { if (S.kok.classList.contains('vd-fs')) tamEkran(false); else if (S.uz.z > 1) { S.uz = { z: 1, ox: 0, oy: 0 }; uzRozet(); } else vdKapat(); } else if (e.key === ' ') { e.preventDefault(); $('vd-dur').click(); } else if (/^[rR]$/.test(e.key)) tekrarSon(); else if (/^[mM]$/.test(e.key)) anIsaretle(); else if (/^[cC]$/.test(e.key)) aracSec('ciz'); else if (/^[sS]$/.test(e.key)) aracSec('spot'); else if (/^[bB]$/.test(e.key)) aracSec('buyut'); else if (e.key === 'Delete' || e.key === 'Backspace') aracSec('temizle'); else if (e.key === 'ArrowRight') $('vd-ileri').click(); else if (e.key === 'ArrowLeft') $('vd-geri').click(); };
        document.addEventListener('keydown', S.tusF);
        donguBtn();
        cizDongusu(); dokunmaKur(); kesBtn(); kok.querySelectorAll('.vd-sar').forEach(sarKur);
        S.fsF = () => { const fs = document.fullscreenElement || document.webkitFullscreenElement; S.kok.classList.toggle('vd-tam', !!fs); }; document.addEventListener('fullscreenchange', S.fsF); document.addEventListener('webkitfullscreenchange', S.fsF);
        // önce kulübün hazır havuzu (sunucudan, oturumla; ilk açılışta bir kez iner, sonra cihazdan), sonra bu cihazda eklenenler
        (async () => {
            let basladi = false, sn = (sec.havuz || []).length;
            // v566 mola: sec.gruplar verilirse yalnız o gruplardaki videolar (Teknik / Antrenman videoları)
            const grupUygun = (k) => !sec.gruplar || sec.gruplar.indexOf((k.meta && k.meta.grup) || '') >= 0;
            // ☕ mola: son izlenenin sıradakinden başlar (her molada aynı video gelmesin); havuz okunurken en çok 4 sn beklenir
            const sonD = sec.mola && !sec.sabit ? molaSon(sec, null) : null, bt = Date.now(); let bitti = false;
            const basla = () => {
                if (basladi || !S || !S.havuz.length) return; let i = 0;
                if (sonD) { const j = S.havuz.findIndex((k) => anKey(k) === sonD); if (j < 0 || j + 1 >= S.havuz.length) { if (!bitti && Date.now() - bt < 4000) return; } i = j < 0 ? 0 : (j + 1) % S.havuz.length; }
                basladi = true; kaynakAc(i);
            };
            if (sn) basla();
            const cihaz = (await dbHepsi()).filter((r) => r.blob && !/^sv_/.test(r.id)).sort((a, b) => (a.t || 0) - (b.t || 0) || (a.sira == null ? 9999 : a.sira) - (b.sira == null ? 9999 : b.sira) || a.ad.localeCompare(b.ad, 'tr', { numeric: true }));
            if (sec.sunucuHavuz !== false) await sunucuHavuz((k) => { if (!S) return; S.havuz.splice(sn, 0, k); if (basladi && S.i >= sn) S.i++; sn++; }, grupUygun);
            if (S && sn) { bitti = true; basla(); arkadanIndir(); }
            if (!S) return; cihaz.forEach((r) => { const k = kayittanKaynak(r); if (grupUygun(k)) S.havuz.push(k); }); bitti = true; basla(); if (S && S.sec.mola && S.sen) seritCiz();
            if (!S.havuz.length) yukleniyor('Havuz boş', '📁 Klasör ekle ile video klasörünü seç (havuz.json varsa başlıklar oradan gelir), 📂 tek video yükle ya da 📹 Çek ile şimdi çek.', null);
        })();
    }
    // 🌐 Sunucu havuzu: /ders-havuzu/havuz.json + videolar, yalnız antrenör oturumuyla (başlık). Kayıt kimliği sürüme bağlı: sürüm artınca yeniden iner, eskisi silinir.
    function oturumTok() { try { return localStorage.getItem('dag_oturum') || sessionStorage.getItem('dag_oturum') || ''; } catch (e) { return ''; } }
    // v666 (kullanıcı: "havuzdan çekmek derste biraz uzun sürecek"): eskiden bütün havuz (480 MB) sırayla inmeden video başlamıyordu. Artık
    // liste hemen gelir, cihazda olmayan video inerken oynar; arkada yalnız açılan bölümün videoları, sıradakinden başlayarak cihaza kaydedilir.
    const svId = (m, surum) => 'sv_' + m.dosya + '_' + (m.s || surum); // m.s (v696): yalnız o video yeniden üretildi; bütün havuz yeniden inmez
    async function havuzListe(tok) {
        try { const r = await fetch('/ders-havuzu/havuz.json', { headers: { 'x-dagsk-oturum': tok }, cache: 'no-store' }); if (!r.ok) return null; const j = await r.json(); try { localStorage.setItem('dag_vd_liste', JSON.stringify(j)); } catch (e) { } return j; }
        catch (e) { try { const j = JSON.parse(localStorage.getItem('dag_vd_liste') || 'null'); return j ? Object.assign(j, { yerel: true }) : null; } catch (x) { return null; } } // internet yok → cihazdakiler
    }
    async function sunucuHavuz(ekle, uygun) {
        const tok = oturumTok(); if (!tok) return;
        const j = await havuzListe(tok); if (!j) return; const l = (j.videolar || []).filter((m) => m && m.dosya), surum = j.surum || 1;
        const kayit = {}; (await dbHepsi()).forEach((r) => { if (/^sv_/.test(r.id) && r.blob) kayit[r.id] = r; });
        l.forEach((m) => {
            const id = svId(m, surum), rec = kayit[id], meta = Object.assign({ tur: 'analiz' }, m, { sunucu: true }); if (uygun && !uygun({ meta })) return;
            if (rec) { rec.meta = meta; ekle(kayittanKaynak(rec)); } else if (!j.yerel) ekle({ id, ad: m.ad || m.dosya, url: '/ders-havuzu/' + encodeURIComponent(m.dosya), meta, uzak: true });
        });
        if (!j.yerel) { const gecerli = {}; l.forEach((m) => { gecerli[svId(m, surum)] = 1; }); Object.keys(kayit).forEach((id) => { if (!gecerli[id]) dbSil(id).catch(() => { }); }); }
    }
    async function cihazaIndir(k) {
        const r = await fetch('/ders-havuzu/' + encodeURIComponent(k.meta.dosya), { headers: { 'x-dagsk-oturum': oturumTok() } }); if (!r.ok) throw new Error(r.status);
        const rec = { id: k.id, ad: k.ad, blob: await r.blob(), meta: k.meta, t: 0 }; await dbKaydet(rec); return rec;
    }
    const mobilHat = () => { const c = navigator.connection; return !!(c && (c.saveData || c.type === 'cellular')); };
    // açık oynatıcı: sıradakinden başla. Telefonda (dar ekran ya da mobil hat) yalnız sıradaki iki video; tablet, bilgisayar ve TV'de bölümün hepsi.
    async function arkadanIndir() {
        const s = S; if (!s || s.indiriyor) return; s.indiriyor = true; const bekle = (ms) => new Promise((ok) => setTimeout(ok, ms)); let hata = 0;
        while (S === s && hata < 5) {
            const n = s.havuz.length, az = Math.min(innerWidth, innerHeight) < 600 || mobilHat(); let k = null;
            for (let a = 1; a <= (az ? Math.min(2, n) : n) && !k; a++) { const x = s.havuz[(Math.max(0, s.i) + a) % n]; if (x && x.uzak && !x.olmadi) k = x; }
            if (!k) { await bekle(2000); continue; }
            const v = s.video, su = s.havuz[s.i]; if (su && su.uzak && !v.paused && v.readyState < 4) { await bekle(500); continue; } // önce ekrandaki video aksın
            try {
                const rec = await cihazaIndir(k), url = URL.createObjectURL(rec.blob);
                if (s.havuz[s.i] !== k) { [_onbellek, _izleKar].forEach((o) => { if (o.has(k.url)) o.set(url, o.get(k.url)); }); k.url = url; } else k.sonraki = url; // oynayan videonun adresi değişmez
                k.uzak = false; k.cihaz = true; hata = 0;
            } catch (e) { if (e && e.name === 'QuotaExceededError') return; k.deneme = (k.deneme || 0) + 1; k.olmadi = k.deneme > 1; hata++; await bekle(4000 * hata); }
        }
    }
    // dersten önce: Karışık Sınıf açıkken kulüp cihazına (geniş ekran) sessizce indirir; oynatıcı açılırsa sırayı ona bırakır
    let _on = false;
    async function onIndir(gruplar) {
        const tok = oturumTok(); if (_on || !tok || mobilHat() || Math.min(innerWidth, innerHeight) < 600) return; _on = true;
        try {
            if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => { });
            const j = await havuzListe(tok); if (!j || j.yerel) return; const var_ = new Set(await dbIs('readonly', (st) => st.getAllKeys()));
            for (const m of (j.videolar || [])) {
                if (gruplar.indexOf(m.grup) < 0) continue; const id = svId(m, j.surum || 1); if (var_.has(id)) continue;
                while (S) await new Promise((ok) => setTimeout(ok, 5000));
                await cihazaIndir({ id, ad: m.ad || m.dosya, meta: Object.assign({ tur: 'analiz' }, m, { sunucu: true }) });
            }
        } catch (e) { } finally { _on = false; }
    }
    function donguBtn() { const b = S.kok.querySelector('#vd-dongu-btn'); b.classList.toggle('acik', S.dongu); b.innerHTML = '🔁<span class="yz"> Molada döndür' + (S.dongu ? ': AÇIK' : '') + '</span>'; b.title = 'Molada döndür'; }
    // ▶▶ Kesintisiz (v489, kullanıcı: "tekte hepsini durdurmadan oynatabileceğimiz bir şey"): giriş kartı + dondurmalar atlanır, karne 6 sn, sonra sıradaki video, liste bitince baştan
    function kesBtn() {
        if (S.sec.mola) { const f = S.kok.querySelector('[data-fs="kes"]'); if (f) f.remove(); return; }
        S.kok.querySelectorAll('#vd-kes-btn,[data-fs="kes"]').forEach((b) => { b.classList.toggle('acik', S.kesintisiz); b.innerHTML = '▶▶<span class="yz"> Kesintisiz' + (S.kesintisiz ? ': AÇIK' : '') + '</span>' + YENI; });
    }
    function kesintisizDegis() {
        S.kesintisiz = !S.kesintisiz; try { localStorage.setItem('dag_vd_kesintisiz', S.kesintisiz ? '1' : '0'); } catch (e) { } kesBtn();
        const a = S.adimT || {}; if (!S.kesintisiz || S.durdu || !S.sen) return;
        if (a.tip === 'giris' || a.tip === 'dondur') adimaGit(S.adim + 1);
        else if (a.tip === 'karne' || a.tip === 'son') { clearTimeout(S.zam); S.zam = setTimeout(() => adimaGit(S.adim + 1), 2500); }
        arkaHazirla();
    }
    function iskeletBtn() { const t = S.iskelet ? '🦴 İskelet açık' : '🦴 İskelet kapalı'; S.kok.querySelector('#vd-iskelet').textContent = t; const f = S.kok.querySelector('[data-fs="iskelet"]'); if (f) { f.textContent = '🦴'; f.classList.toggle('acik', S.iskelet); f.title = t; } }
    function vdKapat() {
        if (!S) return; cancelAnimationFrame(S.raf); clearTimeout(S.zam); document.removeEventListener('keydown', S.tusF); document.removeEventListener('fullscreenchange', S.fsF); document.removeEventListener('webkitfullscreenchange', S.fsF);
        clearInterval(S.saatZ);
        if (!S.sec.mola) try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
        try { S.video.pause(); S.video.removeAttribute('src'); S.video.load(); } catch (e) { }
        if (S.akis) S.akis.getTracks().forEach((t) => t.stop());
        S.kok.remove(); S = null;
    }
    // iptal: verilirse altta "✕ İptal" düğmesi (v491, kullanıcı: "vücut analizi hazırlanıyorda iptal edebilme şansım da olsun")
    function yukleniyor(baslik, alt, oran, iptal) {
        let y = S.kok.querySelector('.vd-yuk');
        if (baslik == null) { if (y) y.remove(); return; }
        if (!y) { y = document.createElement('div'); y.className = 'vd-yuk'; katman().appendChild(y); }
        const cub = y.querySelector('.vd-cubuk i');
        if (cub && oran != null && y.getAttribute('data-b') === baslik && !!iptal === y.hasAttribute('data-iptal')) { cub.style.width = Math.round(oran * 100) + '%'; y.querySelector('small').textContent = alt || ''; return; } // ilerlemede düğme yeniden çizilmesin (dokunuş kaçmasın)
        y.setAttribute('data-b', baslik); if (iptal) y.setAttribute('data-iptal', '1'); else y.removeAttribute('data-iptal');
        y.innerHTML = '<div><b>' + esc(baslik) + '</b>' + (oran != null ? '<div class="vd-cubuk"><i style="width:' + Math.round(oran * 100) + '%"></i></div>' : '') + '<small>' + esc(alt || '') + '</small>'
            + (iptal ? '<div style="margin-top:22px"><button type="button" class="vd-btn" id="vd-yuk-iptal">✕ İptal · analizsiz oynat</button></div>' : '') + '</div>';
        if (iptal) y.querySelector('#vd-yuk-iptal').onclick = (e) => { e.stopPropagation(); iptal(); };
    }
    function havuzAcKapa() {
        let h = S.kok.querySelector('.vd-havuz'); if (h) { h.remove(); return; }
        h = document.createElement('div'); h.className = 'vd-havuz';
        const tur = (k) => (k.meta && k.meta.tur === 'izle') ? '👁 ' + ((FAZ[k.meta.faz] || FAZ.moti).ad) : '🦴 analiz';
        h.innerHTML = '<b style="font-size:22px">🎞 Video havuzu (' + S.havuz.length + ')</b>' + (S.havuz.map((k, i) => ((k.meta && k.meta.grup) !== ((S.havuz[i - 1] || {}).meta || {}).grup && k.meta && k.meta.grup ? '<div style="margin:8px 2px 0;font:800 13px system-ui;letter-spacing:.12em;color:#7dd3fc">' + esc(k.meta.grup).toLocaleUpperCase('tr-TR') + '</div>' : '') + '<div style="display:flex;gap:6px"><button class="vd-btn' + (i === S.i ? ' on' : '') + '" style="flex:1" data-i="' + i + '"><span>' + esc(k.ad) + '</span><span style="font-size:13px;color:#94a3b8;white-space:nowrap">' + tur(k) + (i === S.i ? ' ▶' : '') + '</span></button>' + (k.cihaz && !(k.meta && k.meta.sunucu) ? '<button class="vd-btn" data-sil="' + i + '" title="Bu cihazdan sil">🗑</button>' : '') + '</div>').join('') || '<small>Henüz video yok.</small>')
            + '<small style="color:#94a3b8;font:500 13px system-ui">📥 Bu cihazda hazır: ' + S.havuz.filter((k) => !k.uzak).length + ' / ' + S.havuz.length + '. Ötekiler internetten inerken oynar. Videolar yalnız bu cihazda saklanır, siteye yüklenmez. Molada döndür açıkken her video bitince sıradaki başlar.</small>';
        h.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { h.remove(); kaynakAc(+b.dataset.i); }; });
        h.querySelectorAll('[data-sil]').forEach((b) => { b.onclick = async () => { const i = +b.dataset.sil, k = S.havuz[i]; if (!k || !confirm('"' + k.ad + '" bu cihazın havuzundan silinsin mi?')) return; await dbSil(k.id).catch(() => { }); S.havuz.splice(i, 1); if (S.i >= S.havuz.length) S.i = 0; h.remove(); havuzAcKapa(); }; });
        katman().appendChild(h);
    }
    // kartlar / havuz / yükleniyor: tam ekranda sahnenin içinde (yoksa sahnenin altında kalırdı), normalde orta alanda
    function katman() { return S.kok.querySelector(S.sec.mola || S.kok.classList.contains('vd-fs') ? '#vd-sahne' : '.vd-orta'); }

    /* ------------------------------------------------------------------ 📹 çek */
    async function cekAc() {
        const kap = document.createElement('div'); kap.className = 'vd-cek';
        kap.innerHTML = '<video autoplay muted playsinline></video><div class="ust"><button class="vd-btn ana" id="vd-c-bas">⏺ 3 sn sonra çekmeye başla</button><button class="vd-btn" id="vd-c-kapat">Vazgeç</button></div><div style="position:absolute;bottom:24px;left:0;right:0;text-align:center;font:700 20px system-ui;color:#cbd5e1">Sporcuyu YANDAN, baştan ayağa kadrajda çek · bırakıştan sonra 1-2 sn devam et</div>';
        S.kok.appendChild(kap);
        const v = kap.querySelector('video'), kapat = () => { if (S.akis) S.akis.getTracks().forEach((t) => t.stop()); S.akis = null; kap.remove(); };
        kap.querySelector('#vd-c-kapat').onclick = kapat;
        try { S.akis = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 60 } }, audio: false }); v.srcObject = S.akis; }
        catch (e) { kap.querySelector('.ust').innerHTML = '<b style="font:800 22px system-ui">Kamera açılamadı: ' + esc(e.message || e) + '</b><button class="vd-btn" id="vd-c-k2">Kapat</button>'; kap.querySelector('#vd-c-k2').onclick = kapat; return; }
        kap.querySelector('#vd-c-bas').onclick = async () => {
            kap.querySelector('.ust').innerHTML = ''; const say = document.createElement('div'); say.className = 'say'; kap.appendChild(say);
            for (let n = 3; n > 0; n--) { say.textContent = n; await bekle(1000); } say.remove();
            const tip = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || '';
            const rec = new MediaRecorder(S.akis, tip ? { mimeType: tip, videoBitsPerSecond: 6e6 } : undefined), par = [];
            rec.ondataavailable = (e) => { if (e.data.size) par.push(e.data); };
            const bitti = new Promise((ok) => { rec.onstop = ok; }); rec.start(200);
            const k = document.createElement('div'); k.className = 'kayit'; k.textContent = '● KAYIT'; kap.appendChild(k);
            const ust = kap.querySelector('.ust'); ust.innerHTML = '<button class="vd-btn ana" id="vd-c-dur">⏹ Bitir ve analiz et</button>'; let zaman = setTimeout(() => rec.state === 'recording' && rec.stop(), 12000);
            ust.querySelector('#vd-c-dur').onclick = () => { clearTimeout(zaman); if (rec.state === 'recording') rec.stop(); };
            await bitti; const blob = new Blob(par, { type: rec.mimeType || 'video/webm' }); kapat();
            const sa = new Date(), r = { id: 'c_' + sa.getTime(), ad: 'Çekim ' + sa.toLocaleDateString('tr-TR') + ' ' + String(sa.getHours()).padStart(2, '0') + ':' + String(sa.getMinutes()).padStart(2, '0'), blob, meta: { tur: 'analiz', cekim: true }, t: sa.getTime() };
            try { await dbKaydet(r); } catch (e) { }
            if (!S) return; S.havuz.push(kayittanKaynak(r)); kaynakAc(S.havuz.length - 1);
        };
    }

    /* ------------------------------------------------------------------ ▶ oynatma */
    // video ekrana hazır olana kadar; internet yetişmezse cihazda hazır olan sıradaki videoya geçer
    async function videoGelsin(k) {
        const benim = () => !!S && S.havuz[S.i] === k; if (k.sonraki) { [_onbellek, _izleKar].forEach((o) => { if (o.has(k.url)) o.set(k.sonraki, o.get(k.url)); }); k.url = k.sonraki; k.sonraki = null; }
        S.video.src = k.url; await bir(S.video, ['loadeddata', 'error'], 15000); if (!benim()) return false; if (!k.uzak || S.video.readyState >= 2) return true;
        yukleniyor('📡 İnternet yavaş', 'Video geliyor…', null); if (S.video.error) S.video.src = k.url; await bir(S.video, ['loadeddata', 'error'], 20000); if (!benim()) return false; if (S.video.readyState >= 2) return true;
        const n = S.havuz.length; for (let a = 1; a < n; a++) { const j = (S.i + a) % n; if (!S.havuz[j].uzak) { kaynakAc(j); return false; } }
        yukleniyor('📡 Video gelmedi', 'İnterneti kontrol et, sonra ⏭ ile yeniden dene.', null); return false;
    }
    async function kaynakAc(i) {
        if (S) { S.arac = null; notTemizle(true); }
        if (!S) return; const k = S.havuz[i]; if (!k) return; S.i = i; S.adim = -1; clearTimeout(S.zam); S.video.pause();
        if (S.sec.mola) { S.iskelet = S.molaIsk != null ? S.molaIsk : !(k.meta && k.meta.tur === 'izle'); iskeletBtn(); molaSon(S.sec, anKey(k)); }
        const bas = (k.meta && k.meta.grup ? k.meta.grup + ' · ' : '') + gizAd(k); S.kok.querySelector('#vd-baslik').textContent = bas; S.A = null; S.sen = null;
        const fb = S.kok.querySelector('#vd-fs-baslik'); if (fb) fb.innerHTML = '<small>' + (i + 1) + ' / ' + S.havuz.length + (k.meta && k.meta.grup ? ' · ' + esc(k.meta.grup).toLocaleUpperCase('tr-TR') : '') + '</small>' + esc(gizAd(k));
        arkaRozet(k, null);
        const m = k.meta || {}; S.kok.classList.toggle('vd-kendi', !!m.altyazi);
        if (m.tur === 'izle') {
            yukleniyor('▶', '', null); if (!(await videoGelsin(k))) return;
            S.A = { tamam: false, izle: true, sure: S.video.duration || 10, olcum: [], kar: _izleKar.get(k.url) || null }; S.sen = izleSenaryo(m, S.A.sure);
            yukleniyor(null); seritCiz(); adimaGit(0); arkaHazirla(); return;
        }
        let A = _onbellek.get(k.url);
        if (!A) {
            const is = { iptal: false }, ipt = () => { is.iptal = true; yukleniyor('▶', 'Analiz iptal edildi — video analizsiz oynuyor', null); };
            yukleniyor('🦴 Vücut analizi yapılıyor', 'İskelet her karede çıkarılıyor…', 0, ipt); _onPlan++;
            try {
                const r = await iskeletGetir(k, { ses: true, iptal: () => is.iptal || !S || S.havuz[S.i] !== k, ilerle: (o) => { if (S && S.havuz[S.i] === k && !is.iptal) yukleniyor('🦴 Vücut analizi yapılıyor', Math.round(o * 100) + '% · ' + AN_FPS + ' kare/sn', o, ipt); } });
                A = analiz(r.ky, r.ses, k.birakis);
            } catch (e) {
                A = is.iptal ? { tamam: false, hata: true, sure: 0, fazlar: [], olcum: [], neden: 'Vücut analizi iptal edildi — sonra yeniden açınca yapılır' }
                    : { tamam: false, hata: true, sure: 0, fazlar: [], olcum: [], neden: 'İskelet modeli yüklenemedi (internet?): ' + (e.message || e) };
            } finally { _onPlan--; }
            if (!A.hata) _onbellek.set(k.url, A);
        }
        if (!S || S.havuz[S.i] !== k) return;
        if (!(await videoGelsin(k))) return;
        if (!A.sure) { A.sure = S.video.duration || 5; A.fazlar = esitBol(A.sure); A.W = S.video.videoWidth; A.H = S.video.videoHeight; }
        S.A = A; if (!S.sec.mola || !window.MOLA_DERS) S.molaSoru = false; S.sen = senaryo(A.tamam ? A : Object.assign({ tr: A.sure * 0.7 }, A));
        if (S.sec.mola && S.molaSoru) S.sen.push(molaEk(S.molaN++ % 2 ? 'dene' : 'soru', Object.assign({ faz: 'birakis' }, k.meta)));
        const RF = S.sec.reklam && S.sec.reklam.fazlar; if (RF) { S.sen = S.sen.filter((a) => RF.indexOf(a.faz) !== -1 && a.tip === 'oynat'); S.sen.forEach((a) => { if (a.faz === 'durus') { a.t1 = Math.max(a.t1, A.tc || a.t1); a.hiz = 0.4; } }); }
        yukleniyor(null); seritCiz(); adimaGit(0); arkaHazirla();
    }
    function seritCiz() {
        const el = S.kok.querySelector('#vd-seritler'), fs = S.kok.querySelector('#vd-fs-seritler');
        const dugme = (id) => '<button class="vd-serit" data-f="' + id + '" style="--r:' + FAZ[id].renk + '">' + FAZ[id].ikon + ' ' + FAZ[id].ad + '<i></i></button>';
        if (S.sec.mola) konuCiz(el); else el.innerHTML = FAZ_SIRA.map(dugme).join('');
        // tam ekran şeridi: analizde 6 evre + karne; izle videosunda adımlar (oynat / yavaş tekrar)
        anCiz();
        if (fs) fs.innerHTML = S.A && S.A.izle
            ? S.sen.map((a, j) => S.sec.mola && a.tip !== 'oynat' ? '<button class="vd-serit" data-j="' + j + '" style="--r:' + (a.tip === 'soru' ? '#facc15' : '#4ade80') + '">' + (a.tip === 'soru' ? '❓ SORU' : '🙌 SEN DENE') + '<i></i></button>' : a.tip === 'oynat' && !a.tekrar ? '<button class="vd-serit" data-j="' + j + '" style="--r:' + ((a.ozel && a.ozel.renk) || '#38bdf8') + '">' + (a.hiz && a.hiz < 0.99 ? '🐢 YAVAŞ ÇEKİM' : '▶ ' + esc((a.ozel && a.ozel.ad) || 'İZLE')) + '<i></i></button>' : '').join('')
            : FAZ_SIRA.map(dugme).join('') + '<button class="vd-serit" data-f="karne" style="--r:#f97316">📋 KARNE<i></i></button>';
        S.kok.querySelectorAll('.vd-serit[data-f]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const f = b.dataset.f, j = S.sen.findIndex((s) => f === 'karne' ? s.tip === 'karne' : s.faz === f && s.tip !== 'giris'); if (j >= 0) adimaGit(j); }; });
        S.kok.querySelectorAll('.vd-serit[data-j]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); adimaGit(+b.dataset.j); }; });
    }
    /* ------------------------------------------------------------------ ☕ mola dersi (v643) */
    const konuUy = (k, f) => !f || (k.meta && k.meta.faz) === f || (f === 'birakis' && !!k.meta && k.meta.tur === 'analiz');
    function sonrakiI(d) { const n = S.havuz.length; for (let a = 1; a <= n; a++) { const i = (S.i + d * a + n * a) % n; if (!S.sec.mola || konuUy(S.havuz[i], S.konu)) return i; } return (S.i + 1) % n; }
    function molaSon(sec, yeni) { const a = 'dag_mola_video_' + (sec.gruplar || ['hepsi'])[0]; try { if (yeni == null) return localStorage.getItem(a); localStorage.setItem(a, yeni); } catch (e) { } return null; }
    function konuCiz(el) {
        const say = (f) => S.havuz.filter((k) => konuUy(k, f)).length, l = [['', '🎬 HEPSİ', '#FC5B01']].concat(FAZ_SIRA.concat('bilgi', 'moti').map((f) => [f, FAZ[f].ikon + ' ' + (f === 'capa' ? 'ÇAPA' : f === 'moti' ? 'ŞAMPİYON' : FAZ[f].ad), FAZ[f].renk]));
        el.innerHTML = l.filter((x) => say(x[0])).map((x) => '<button class="vd-serit' + (S.konu === x[0] ? ' on' : '') + '" data-konu="' + x[0] + '" aria-pressed="' + (S.konu === x[0]) + '" style="--r:' + x[2] + '">' + x[1] + ' <small>' + say(x[0]) + '</small></button>').join('');
        el.querySelectorAll('[data-konu]').forEach((b) => { b.onclick = () => { S.konu = b.dataset.konu; konuCiz(el); if (konuUy(S.havuz[S.i], S.konu)) return siraYaz(); kaynakAc(sonrakiI(1)); }; });
        siraYaz();
    }
    function siraYaz() { const e = S.kok.querySelector('#vd-sira'), k = S.havuz[sonrakiI(1)]; if (e) e.innerHTML = k && k !== S.havuz[S.i] ? '<small>SIRADA</small> ' + esc(gizAd(k)) : ''; }
    const saatYaz = (sn) => { sn = Math.max(0, Math.ceil(sn)); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'); };
    function molaKur($) {
        const mo = S.sec.mola, sk = $('vd-saat');
        $('vd-kapat-btn').innerHTML = '☕ <span>Molaya dön</span>'; $('vd-kapat-btn').title = 'Skorların olduğu mola ekranına dön (Esc)';
        const sol = S.kok.querySelector('.vd-k-sol'), sag = S.kok.querySelector('.vd-k-sag'); $('vd-menu').append($('vd-iskelet'), $('vd-elle')); $('vd-kes-btn').remove();
        const ac = document.createElement('button'); ac.className = 'vd-btn'; ac.id = 'vd-soru-btn'; const yaz = () => { ac.textContent = '❓ Soru ve deneme: ' + (S.molaSoru ? 'AÇIK' : 'kapalı'); ac.classList.toggle('acik', S.molaSoru); }; yaz();
        ac.title = 'Kapalıyken yalnız videolar döner'; ac.onclick = S.soruDegis = () => { S.molaSoru = !S.molaSoru; try { localStorage.setItem('dag_mola_soru', S.molaSoru ? '1' : '0'); } catch (e) { } yaz(); if (!S.molaSoru && S.sen) { const t = S.adimT; S.sen = S.sen.filter((a) => a === t || (a.tip !== 'soru' && a.tip !== 'dene')); S.adim = S.sen.indexOf(t); seritCiz(); } }; $('vd-menu').prepend(ac);
        sol.remove(); sag.innerHTML = '<button class="vd-btn" id="vd-m-soru" title="Bu konudan hemen bir soru sor">❓ Soru sor</button><button class="vd-btn" id="vd-m-dene" title="Herkes ayağa: yaysız hareket">🙌 Deneyelim</button>';
        $('vd-m-soru').onclick = () => molaIste('soru'); $('vd-m-dene').onclick = () => molaIste('dene');
        sk.querySelector('.s').onclick = () => { mo.basDur(); saat(); }; sk.querySelector('.e').onclick = () => { mo.ekle(60); saat(); };
        let bittiydi = false;
        const saat = () => {
            if (!S || S.sec.mola !== mo) return; const k = mo.kalan(), bt = mo.bitti(), cl = mo.calisiyor();
            sk.className = 'vd-saat' + (bt ? ' bitti' : !cl ? ' durdu' : k <= 30 ? ' az' : '');
            sk.querySelector('b').textContent = bt ? 'BİTTİ' : saatYaz(k); sk.querySelector('small').textContent = bt ? 'MOLA' : cl ? 'MOLA BİTİYOR' : 'SAAT DURDU · DOKUN'; if (cl && k > 30) sk.querySelector('small').textContent = 'MOLAYA KALAN';
            sk.querySelector('u').style.width = Math.max(0, Math.min(100, k / Math.max(1, mo.sure()) * 100)) + '%';
            if (bt && !bittiydi) molaBitti(); else if (!bt && bittiydi) { const e = S.kok.querySelector('.vd-mbitti'); if (e) e.remove(); }
            bittiydi = bt;
        };
        S.saatZ = setInterval(saat, 250); saat();
    }
    function molaBitti() {
        if (!S.durdu) durdurDegis(true); const mo = S.sec.mola, e = document.createElement('div'); e.className = 'vd-mbitti'; e.setAttribute('role', 'alertdialog'); e.setAttribute('aria-label', 'Mola bitti');
        e.innerHTML = '<div><b>☕ MOLA BİTTİ</b><p>Yayını al, çizgiye gel.</p><span><button class="vd-btn ana" data-b="ders">🏹 Derse dön</button><button class="vd-btn" data-b="ek">+1 dakika</button><button class="vd-btn" data-b="izle">▶ Videoya devam</button></span></div>';
        e.onclick = (ev) => { const b = ev.target.closest('[data-b]'); if (!b) return; ev.stopPropagation(); e.remove(); if (b.dataset.b === 'ders') return mo.derseDon(); if (b.dataset.b === 'ek') mo.ekle(60); durdurDegis(false); };
        S.kok.appendChild(e);
    }
    // ❓ soru kartı: 9 sn düşün → doğru şık yanar + neden; şıkka dokunmak da cevabı açar
    function soruGoster(a, j) {
        const v = S.video, q = a.soru; v.pause(); let kalan = a.sure, acik = false;
        yanCiz(a.faz, { ozel: { ad: 'Kim biliyor?', ust: '❓ SORU ZAMANI', ikon: '❓', renk: '#facc15', maddeler: ['Önce düşün', 'Elini kaldır', 'Sonra birlikte bakalım'] } });
        kartGoster('<div class="vd-soru"><h2>' + esc(q.s) + '</h2><div class="sk">' + q.c.map((c, i) => '<button type="button" data-c="' + i + '"><i>' + 'ABC'[i] + '</i><span>' + esc(c) + '</span></button>').join('') + '</div><div class="alt"><div class="sy"><u></u></div><p></p><button type="button" class="vd-gec" data-gec>✕ Geç</button>' + (S.molaSoru ? '<button type="button" class="vd-gec hep" data-hep title="Videolar arasında bir daha soru ve deneme çıkmaz">Hep kapat</button>' : '') + '</div></div>');
        const kt = S.kok.querySelector('.vd-soru'), u = kt.querySelector('u'), p = kt.querySelector('p');
        kt.querySelector('[data-gec]').onclick = (e) => { e.stopPropagation(); molaGec(); }; const hp = kt.querySelector('[data-hep]'); if (hp) hp.onclick = (e) => { e.stopPropagation(); molaHepKapat(); };
        const ac = (sec) => { if (acik) return; acik = true; kalan = 6; kt.classList.add('acik'); kt.querySelectorAll('[data-c]').forEach((b, i) => { b.classList.add(q.c[i] === q.dogru ? 'dogru' : 'degil'); if (sec === i && q.c[i] !== q.dogru) b.classList.add('secti'); }); p.innerHTML = '<b>' + (sec != null && q.c[sec] === q.dogru ? 'Doğru! ' : '') + '</b>' + esc(q.n); };
        kt.querySelectorAll('[data-c]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); ac(+b.dataset.c); if (S.durdu) return; clearTimeout(S.zam); say(); }; });
        const benim = S.nesil, say = () => { if (!S || S.nesil !== benim) return; if (!acik) u.style.width = kalan / a.sure * 100 + '%'; if (kalan <= 0) { if (acik) return adimaGit(j + 1); ac(null); } kalan -= .25; S.zam = setTimeout(say, 250); };
        S.devam = say; say();
    }
    // v664 ✕ Geç: soruyu ya da "Deneyelim"i bekletmeden sıradaki adıma geçer (durdurulmuşsa da sürer)
    // v698 (kullanıcı: "20 sn beklemek istemiyoruz"): soru ve deneme araları varsayılan KAPALI; anahtar mola ekranında, video menüsünde ve kartta
    function molaHepKapat() { if (!S) return; if (S.molaSoru && S.soruDegis) S.soruDegis(); if (typeof showToast === 'function') showToast('Soru ve deneme kapandı. Mola ekranından açabilirsin.', 'success'); molaGec(); }
    function molaGec() { if (!S || !S.sen) return; adimaGit(S.adim + 1); }
    function deneGoster(a, j) {
        const v = S.video, s = S.kok.querySelector('#vd-sahne'); let e = s.querySelector('.vd-geri'); if (!e) { e = document.createElement('div'); e.className = 'vd-geri'; s.appendChild(e); }
        if (!s.querySelector('.vd-gec')) { const g = document.createElement('button'); g.type = 'button'; g.className = 'vd-gec ust'; g.textContent = '✕ Geç'; g.onclick = (ev) => { ev.stopPropagation(); molaGec(); }; s.appendChild(g); if (S.molaSoru) { const h = document.createElement('button'); h.type = 'button'; h.className = 'vd-gec ust hep'; h.textContent = 'Hep kapat'; h.title = 'Videolar arasında bir daha soru ve deneme çıkmaz'; h.onclick = (ev) => { ev.stopPropagation(); molaHepKapat(); }; s.appendChild(h); } }
        let kalan = a.sure; const benim = S.nesil; v.playbackRate = a.hiz;
        const say = () => {
            if (!S || S.nesil !== benim) return; if (v.currentTime >= a.t1 - .05 || v.ended) v.currentTime = a.t0; if (v.paused) v.play().catch(() => { });
            const n = Math.ceil(kalan), ad = Math.min(2, Math.floor((a.sure - kalan) / a.sure * 3)); if (e.textContent !== String(n)) e.textContent = n; maddeYak(ad);
            if (kalan <= 0) return adimaGit(j + 1); kalan -= .1; S.zam = setTimeout(say, 100);
        };
        S.devam = say; say();
    }
    function maddeYak(n) { if (S.madN === n) return; S.madN = n; S.kok.querySelectorAll('#vd-yan .vd-mad>div,.vd-fs-yazi em').forEach((e) => { const i = [...e.parentNode.children].indexOf(e); e.classList.toggle('simdi', i === n); }); }
    function seritGuncel(faz) {
        if (S.sec.mola) faz = null;
        let gec = true; S.kok.querySelectorAll('.vd-serit[data-f]').forEach((b) => { const on = b.dataset.f === faz; if (on) gec = false; b.classList.toggle('on', on); b.classList.toggle('gecti', gec && !on && !!faz); if (!faz) b.classList.remove('gecti'); });
        S.kok.querySelectorAll('.vd-serit[data-j]').forEach((b) => { b.classList.toggle('on', +b.dataset.j === S.adim); b.classList.toggle('gecti', +b.dataset.j < S.adim); });
        if (faz === 'karne') S.kok.querySelectorAll('.vd-serit').forEach((b) => b.classList.add('gecti'));
    }
    function yanCiz(faz, adim) {
        const yan = S.kok.querySelector('#vd-yan'), F = adim.ozel || FAZ[faz]; if (!F) { yan.innerHTML = ''; return; }
        const imza = faz + '|' + F.ad; if (yan.getAttribute('data-f') === imza && !adim.etiket) return; yan.setAttribute('data-f', imza);
        const olc = (S.A.olcum || []).filter((o) => o.faz === faz), sn = FAZ_SIRA.indexOf(faz);
        yan.style.setProperty('--r', F.renk);
        const fy = S.kok.querySelector('.vd-fs-yazi'); if (fy) { fy.style.setProperty('--r', F.renk); fy.innerHTML = '<b>' + F.ikon + ' ' + esc(F.ad) + '</b><span>' + F.maddeler.map((m, j) => '<em><i>' + (j + 1) + '</i>' + esc(m) + '</em>').join('') + '</span>'; }
        yan.innerHTML = '<div class="vd-faz gir"><small>' + (F.ust ? esc(F.ust) : S.sec.mola && adim.ozel ? F.ikon + ' ' + ((FAZ[faz] || F).ad) : adim.ozel ? ((S.havuz[S.i] && S.havuz[S.i].meta && S.havuz[S.i].meta.grup) ? esc(S.havuz[S.i].meta.grup).toLocaleUpperCase('tr-TR') + ' · ' : '👁 İZLE · ') + (FAZ[faz] ? FAZ[faz].ad : '') + ' ' : (sn + 1) + ' / 6 · ') + (F.ust || (S.sec.mola && adim.ozel) ? '' : F.ikon) + '</small>' + esc(F.ad) + '</div>'
            + '<div class="vd-mad">' + F.maddeler.map((m, j) => '<div style="animation-delay:' + (0.5 + j * 0.45) + 's"><i style="animation-delay:' + (0.8 + j * 0.45) + 's">' + (j + 1) + '</i>' + esc(m) + '</div>').join('') + '</div>'
            + (olc.length ? '<div class="vd-olc">' + olc.map((o, j) => '<span class="' + (o.iyi ? 'iyi' : 'kotu') + '" style="animation-delay:' + (1.9 + j * 0.3) + 's">' + (o.iyi ? '✓ ' : '⚠ ') + esc(o.ad) + ': ' + esc(o.deger) + '</span>').join('') + '</div>' : '');
    }
    function etiketGoster(t) { const s = S.kok.querySelector('#vd-sahne'); let e = s.querySelector('.vd-etiket'); if (!t) { if (e) e.remove(); return; } if (!e) { e = document.createElement('div'); e.className = 'vd-etiket'; s.appendChild(e); } e.textContent = t; }
    async function adimaGit(j, yon) {
        if (!S || !S.sen) return; clearTimeout(S.zam); const k = S.kok.querySelector('.vd-kart'); if (k) k.remove(); const gs = S.kok.querySelector('.vd-geri'); if (gs) gs.remove(); S.kok.querySelectorAll('.vd-gec').forEach((g) => g.remove()); S.madN = -1;
        // ▶▶ kesintisiz: giriş kartı ve dondurma atlanır (geri giderken geriye doğru atlar)
        if (S.kesintisiz && S.sen[j] && (S.sen[j].tip === 'giris' || S.sen[j].tip === 'dondur')) { const n = yon < 0 && j > 0 ? j - 1 : j + 1; return adimaGit(n, n < j ? -1 : 1); }
        S.devam = null; if (S.durdu) { S.durdu = false; const db = S.kok.querySelector('#vd-dur'); if (db) db.innerHTML = '⏸<span class="yz"> Durdur</span>'; const fd = S.kok.querySelector('[data-fs="dur"]'); if (fd) fd.textContent = '⏸'; S.kok.querySelector('#vd-sahne').classList.remove('durdu'); } // önceki/sonraki/evre seçimi oynatmayı sürdürür
        if (j >= S.sen.length) { if ((S.dongu || S.kesintisiz) && S.havuz.length > 1) return kaynakAc(sonrakiI(1)); j = S.sen.length - 1; }
        S.kok.classList.toggle('vd-denede', S.sen[j].tip === 'dene');
        S.adim = j; const a = S.adimT = S.sen[j], v = S.video, benim = ++S.nesil || (S.nesil = 1); S.iz = []; S.flasT = 0;
        etiketGoster(a.etiket || (a.tip === 'dondur' ? '⏸ DONDURULDU · ANALİZ' : a.hiz && a.hiz <= 0.4 ? 'YAVAŞ ÇEKİM' : ''));
        if (a.tip === 'giris') {
            seritGuncel(null); yanCiz('', a); v.pause(); v.currentTime = 0.01;
            kartGoster('<h2>BU ATIŞI BİRLİKTE İNCELEYELİM</h2><p>' + esc(S.havuz[S.i].ad) + (S.A.tamam ? ' · 🦴 iskelet çıkarıldı · bırakış anı ' + ({ ses: 'ipin sesinden', elle: 'antrenörün işaretinden', iskelet: 'el hareketinden (yaklaşık)' }[S.A.kaynak] || '') + ' bulundu' : ' · ⚠ ' + esc(S.A.neden || 'iskelet yok')) + '</p><div class="vd-mad" style="margin-top:2vh">' + FAZ_SIRA.map((id, i) => '<div style="--r:' + FAZ[id].renk + ';animation-delay:' + (0.15 + i * 0.12) + 's"><i>' + (i + 1) + '</i>' + FAZ[id].ikon + ' ' + FAZ[id].ad + '</div>').join('') + '</div>');
            S.zam = setTimeout(() => adimaGit(j + 1), a.sure); return;
        }
        if (a.tip === 'karne') { seritGuncel('karne'); v.pause(); karneGoster(); if (S.dongu || S.kesintisiz) S.zam = setTimeout(() => adimaGit(j + 1), S.kesintisiz ? 6000 : a.sure); return; }
        if (a.tip === 'son') {
            v.pause(); v.muted = true;
            kartGoster('<h2 style="color:' + a.ozel.renk + '">' + a.ozel.ikon + ' ' + esc(a.ozel.ad) + '</h2><div class="vd-mad" style="margin-top:2vh">' + a.ozel.maddeler.map((x, i) => '<div style="--r:' + a.ozel.renk + ';animation-delay:' + (0.15 + i * 0.2) + 's"><i>' + (i + 1) + '</i>' + esc(x) + '</div>').join('') + '</div>'
                + '<div style="display:flex;gap:10px;margin-top:2vh;flex-wrap:wrap"><button class="vd-btn" onclick="vdIc.bastan(0)">⟲ Tekrar izle</button>' + (S.havuz.length > 1 ? '<button class="vd-btn ana" onclick="vdIc.sonraki()">▶ Sıradaki video</button>' : '') + '</div>');
            if (S.dongu || S.kesintisiz) S.zam = setTimeout(() => adimaGit(j + 1), S.kesintisiz ? 3500 : a.sure); return;
        }
        if (a.tip === 'soru') { v.muted = true; seritGuncel(null); etiketGoster(''); soruGoster(a, j); return; }
        v.muted = !(a.ses && (a.hiz || 1) * (S.hizK || 1) >= 0.99);
        seritGuncel(a.faz); yanCiz(a.faz, a);
        const hedefT = a.tip === 'dondur' ? a.t : S.sarT != null ? S.sarT : a.t0; S.sarT = null;
        v.pause(); const b = bir(v, ['seeked'], 2500); v.currentTime = Math.max(0, hedefT); await b;
        if (!S || S.nesil !== benim) return;
        if (a.tip === 'dene') { etiketGoster(''); deneGoster(a, j); return; }
        if (a.tip === 'dondur') { S.donT = performance.now(); S.zam = setTimeout(() => adimaGit(j + 1), a.sure); return; }
        sarHiz(); if (!S.durdu) v.play().catch(() => { });
        const izle = () => { if (!S || S.nesil !== benim) return; if (v.currentTime >= a.t1 - 0.02 || v.ended) { v.pause(); S.zam = setTimeout(() => adimaGit(j + 1), 350); return; } if (S.sec.mola && a.ozel) maddeYak(Math.min(2, Math.floor((v.currentTime - a.t0) / Math.max(.1, a.t1 - a.t0) * 3))); S.zam = setTimeout(izle, 40); };
        S.devam = () => { v.play().catch(() => { }); izle(); };
        if (!S.durdu) izle();
    }
    /* ------------------------------------------------------------------ ⏪ sarma çubuğu (v695, kullanıcı: "bu videoları durdurabileyim, devam ettirebileyim, geriye alabileyim") */
    function sarHiz() { const a = S.adimT || {}, h = (a.hiz || 1) * (S.hizK || 1); S.video.playbackRate = Math.max(0.1, h); S.video.muted = !(a.tip === 'oynat' && a.ses && h >= 0.99); }
    async function sarGit(t) {
        if (!S || !S.sen) return; const v = S.video, ic = (x) => x && x.tip === 'oynat' && t >= x.t0 - 0.01 && t < x.t1 - 0.05; if (S.adimT && ic(S.adimT)) { v.currentTime = t; return; }
        let j = S.sen.findIndex((x) => ic(x) && !x.etiket); if (j < 0) j = S.sen.findIndex(ic); if (j < 0) { let en = 1e9; S.sen.forEach((x, i) => { if (x.tip !== 'oynat') return; const u = t < x.t0 ? x.t0 - t : t - x.t1; if (u < en) { en = u; j = i; } }); } if (j < 0) return;
        const x = S.sen[j], dur = S.durdu; S.sarT = Math.max(x.t0, Math.min(x.t1 - 0.1, t)); await adimaGit(j); if (S && dur && S.adim === j && !S.durdu) durdurDegis(true);
    }
    function sarKur(k) {
        k.innerHTML = '<button type="button" class="vd-btn ana5" data-s="-5" aria-label="5 saniye geri" title="5 saniye geri">↺ 5</button><input type="range" min="0" max="100" step="0.05" value="0" aria-label="Videoda ileri geri git"><output>0:00</output><button type="button" class="vd-btn ana5" data-s="5" aria-label="5 saniye ileri" title="5 saniye ileri">5 ↻</button><button type="button" class="vd-btn ana5" data-s="hiz" title="İzleme hızı: normal, yarım, çeyrek">1×</button>' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-30', 'son') : '');
        const g = k.querySelector('input'); let sur = false; k.addEventListener('pointerdown', (e) => e.stopPropagation());
        g.addEventListener('pointerdown', () => { sur = true; }); const birak = () => { sur = false; }; g.addEventListener('pointerup', birak); g.addEventListener('pointercancel', birak);
        g.oninput = () => { if (S) { sarGit(+g.value); fsBarGoster(); } }; g.onkeydown = (e) => { if (/^Arrow/.test(e.key)) e.stopPropagation(); };
        k.querySelectorAll('[data-s]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); if (!S) return; fsBarGoster(); if (b.dataset.s === 'hiz') { S.hizK = S.hizK === 0.5 ? 0.25 : S.hizK === 0.25 ? 1 : 0.5; sarHiz(); S.kok.querySelectorAll('.vd-sar [data-s="hiz"]').forEach((x) => { x.textContent = S.hizK === 0.5 ? '½×' : S.hizK === 0.25 ? '¼×' : '1×'; x.classList.toggle('yavas', S.hizK < 1); }); return; } const sn = S.video.duration || 0, a = S.adimT || {}; let t = S.video.currentTime + +b.dataset.s; if (a.tip === 'son' || a.tip === 'soru' || a.tip === 'dene' || a.tip === 'karne') t = sn - 5; sarGit(Math.max(0, Math.min(sn, t))); }; });
        const z = setInterval(() => { if (!S || !k.isConnected) return clearInterval(z); const v = S.video, sn = v.duration; if (!isFinite(sn) || !sn) return; if (+g.max !== sn) g.max = sn; if (!sur) g.value = v.currentTime; k.querySelector('output').textContent = dkSn(v.currentTime) + ' / ' + dkSn(sn); }, 200);
    }
    /* ------------------------------------------------------------------ ⏪ tekrar + 📌 önemli anlar (v569) */
    const AN_A = 'dag_vd_anlar';
    const gizAd = (k) => (k.meta && k.meta.giz) || k.ad; // v667: "Hatayı bul" videolarında başlık cevabı söylemez; havuz listesinde gerçek ad kalır
    const anKey = (k) => (k ? ((k.meta && k.meta.dosya) || k.id || k.ad) : '');
    function anDepo() { try { return JSON.parse(localStorage.getItem(AN_A) || '{}') || {}; } catch (e) { return {}; } }
    function anlarOku(k) { const hz = (k && k.meta && Array.isArray(k.meta.anlar)) ? k.meta.anlar.filter((a) => a && isFinite(+a.t)).map((a) => ({ t: +a.t, ad: a.ad || '', hazir: true })) : []; return hz.concat((anDepo()[anKey(k)] || []).map((t) => ({ t: +t }))).sort((a, b) => a.t - b.t); }
    function anlarYaz(k, l) { try { const o = anDepo(); if (l.length) o[anKey(k)] = l; else delete o[anKey(k)]; localStorage.setItem(AN_A, JSON.stringify(o)); } catch (e) { } }
    const dkSn = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
    // [t0,t1] yavaş oynar, sonra kalınan yerden sürer; senaryoya geçici adım olarak girer (sıradaki videoda yok olur)
    function tekrarOyna(t0, t1, etiket) {
        if (!S || !S.sen || !S.A) return false; const a = S.adimT || {}, v = S.video, ct = v.currentTime, sure = S.A.sure || v.duration || t1;
        t0 = Math.max(0, t0); t1 = Math.min(sure, t1); if (!(t1 > t0 + 0.2)) return false;
        const ek = [{ tip: 'oynat', faz: a.faz || (S.A.izle ? 'moti' : 'birakis'), ozel: a.ozel, t0, t1, hiz: 0.4, zoom: a.zoom || 'tam', s: a.s, etiket: etiket || '⏪ TEKRAR · YAVAŞ ÇEKİM', tekrar: true }];
        if (a.tip === 'oynat') { if (ct < a.t1 - 0.3) ek.push(Object.assign({}, a, { t0: Math.max(a.t0, ct), tekrar: true })); } else if (a.tip) ek.push(Object.assign({}, a, { tekrar: true }));
        S.sen.splice(S.adim + 1, 0, ...ek); seritCiz(); adimaGit(S.adim + 1); return true;
    }
    function tekrarSon() { if (!S) return; const t = S.adimT && S.adimT.tip === 'dondur' ? S.adimT.t : S.video.currentTime; tekrarOyna(t - 4, t + 0.3); }
    function anIsaretle() {
        if (!S || !S.A) return; const k = S.havuz[S.i]; if (!k) return; const t = Math.round(S.video.currentTime * 10) / 10;
        const l = (anDepo()[anKey(k)] || []).filter((x) => Math.abs(x - t) > 1); l.push(t); l.sort((a, b) => a - b); anlarYaz(k, l.slice(-12)); anCiz();
        etiketGoster('📌 İŞARETLENDİ · ' + dkSn(t)); clearTimeout(S.etZ); S.etZ = setTimeout(() => { if (S && S.adimT) etiketGoster(S.adimT.etiket || ''); }, 1800);
    }
    function anSil(t) { const k = S && S.havuz[S.i]; if (!k) return; anlarYaz(k, (anDepo()[anKey(k)] || []).filter((x) => Math.abs(x - t) > 0.05)); anCiz(); }
    function anCiz() {
        if (!S) return; const k = S.havuz[S.i], l = anlarOku(k);
        const h = l.map((a) => '<span class="vd-an' + (a.hazir ? ' hazir' : '') + '"><button type="button" data-an="' + a.t + '" title="Bu anı yavaş tekrar oynat">' + (a.hazir ? '⭐ ' : '📌 ') + esc(a.ad || dkSn(a.t)) + '</button>' + (a.hazir ? '' : '<button type="button" class="sil" data-an-sil="' + a.t + '" title="İşareti sil" aria-label="İşareti sil">✕</button>') + '</span>').join('');
        ['#vd-anlar', '#vd-fs-anlar'].forEach((q) => { const e = S.kok.querySelector(q); if (!e) return; e.innerHTML = h; e.querySelectorAll('[data-an]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); if (q === '#vd-fs-anlar') fsBarGoster(); const a = l.find((x) => String(x.t) === b.dataset.an); tekrarOyna(+b.dataset.an - 2.5, +b.dataset.an + 2, (a && a.hazir ? '⭐ ' + (a.ad || 'ÖNEMLİ AN') : '📌 ÖNEMLİ AN · ' + dkSn(+b.dataset.an)).toLocaleUpperCase('tr-TR') + ' · YAVAŞ'); }; }); e.querySelectorAll('[data-an-sil]').forEach((b) => { b.onclick = (ev) => { ev.stopPropagation(); anSil(+b.dataset.anSil); }; }); });
    }
    /* ------------------------------------------------------------------ 👆 dokunma: tek = durdur/devam, çift = tam ekran, tekerlek/iki parmak = yakınlaştır, sürükle = kaydır
       (v485, 2026-11-29; kullanıcı: "videoları ekrana dokunarak durdurabilmeliyim, tam ekrana çift tıkla atabilmeliyim, mouse ile yakınlaştırabilmeliyim") */
    function durdurDegis(ac) {
        if (!S) return; S.durdu = ac == null ? !S.durdu : !!ac; const v = S.video, a = S.adimT || {};
        if (S.durdu) { v.pause(); clearTimeout(S.zam); }
        else if (/^(oynat|soru|dene)$/.test(a.tip) && S.devam) S.devam();
        else if (a.tip === 'dondur' || a.tip === 'giris') S.zam = setTimeout(() => adimaGit(S.adim + 1), 1200);
        else if ((a.tip === 'karne' || a.tip === 'son') && (S.dongu || S.kesintisiz)) S.zam = setTimeout(() => adimaGit(S.adim + 1), 3000);
        const b = S.kok.querySelector('#vd-dur'); if (b) b.innerHTML = S.durdu ? '▶<span class="yz"> Devam</span>' : '⏸<span class="yz"> Durdur</span>';
        const sh = S.kok.querySelector('#vd-sahne'); sh.classList.toggle('durdu', S.durdu);
        // v537: ortada kısa bir işaret (yarım saniye), sonra yalnız köşede küçük "DURDU" — görüntünün üstünü kapatmaz
        let fl = sh.querySelector('.vd-flas-ik'); if (!fl) { fl = document.createElement('div'); fl.className = 'vd-flas-ik'; sh.appendChild(fl); }
        fl.textContent = S.durdu ? '⏸' : '▶'; fl.classList.remove('gor'); void fl.offsetWidth; fl.classList.add('gor');
        if (!S.durdu) notTemizle(true);
        const fd = S.kok.querySelector('[data-fs="dur"]'); if (fd) fd.textContent = S.durdu ? '▶' : '⏸';
        fsBarGoster();
    }
    // ⛶ v489 (kullanıcı: "tam ekrana girip çıkmak uzun sürüyor, tam ekrandan da yönetmek istiyorum"): sahne CSS ile anında ekranı kaplar,
    // tarayıcı tam ekranı yalnız ilk girişte bütün pencereye (#vd-kok) istenir ve çıkışta bırakılmaz → girip çıkmak beklemesiz.
    // Tam ekranda üstte kontrol şeridi: önceki/sonraki video, evre geri/ileri, durdur, evre çipleri, kesintisiz, iskelet, havuz, küçült.
    function tamEkran(ac) {
        if (!S) return; const kok = S.kok, acik = kok.classList.contains('vd-fs'), yeni = ac == null ? !acik : !!ac;
        if (yeni === acik) return;
        kok.classList.toggle('vd-fs', yeni);
        const hedef = katman(); kok.querySelectorAll('.vd-kart,.vd-havuz,.vd-yuk').forEach((e) => { if (e.parentNode !== hedef) hedef.appendChild(e); });
        if (yeni && !(document.fullscreenElement || document.webkitFullscreenElement)) {
            const iste = kok.requestFullscreen || kok.webkitRequestFullscreen; // iPhone'da yok → sahne yine pencereyi kaplar
            if (iste) { try { const p = iste.call(kok); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
        }
        const fb = kok.querySelector('#vd-fs-btn'); if (fb) fb.innerHTML = (yeni ? '⤡<span class="yz"> Küçült</span>' : '⛶<span class="yz"> Tam ekran</span>') + YENI;
        fsBarGoster();
    }
    function fsBarGoster() {
        if (!S) return; const bar = S.kok.querySelector('.vd-fsbar'); if (!bar) return; clearTimeout(S.barZ);
        bar.classList.remove('gizli'); S.kok.classList.remove('fs-gizli');
        S.barZ = setTimeout(() => { if (!S || S.barUstte) return; bar.classList.add('gizli'); S.kok.classList.add('fs-gizli'); }, 3500);
    }
    function fsBarKur(s) {
        const bar = document.createElement('div'); bar.className = 'vd-fsbar gizli'; const YN = typeof yeniRozet === 'function' ? yeniRozet('2027-01-28', 'son') : '';
        bar.innerHTML = '<div class="vd-fs-sat"><b id="vd-fs-baslik"></b><button class="vd-btn" data-fs="kes" title="Kesintisiz: hepsi durmadan oynar"></button><button class="vd-btn" data-fs="iskelet">🦴</button><button class="vd-btn" data-fs="havuz" title="Havuz">🎞<span class="yz"> Havuz</span></button><button class="vd-btn ana5" data-fs="sade"></button><button class="vd-btn ana5" data-fs="cik" title="Küçült (Esc)">⤡<span class="yz"> Küçült</span></button><button class="vd-btn" data-fs="kapat" title="Video dersi kapat">✕</button></div>'
            + '<div class="vd-fs-sat"><button class="vd-btn ana5" data-fs="oncv" title="Önceki video">⏮<span class="yz"> Önceki video</span></button><button class="vd-btn" data-fs="geri" title="Önceki evre (←)">◀<span class="yz"> Evre</span></button><button class="vd-btn buyuk ana5" data-fs="dur" title="Durdur / devam (boşluk)">⏸</button><button class="vd-btn" data-fs="ileri" title="Sonraki evre (→)"><span class="yz">Evre </span>▶</button><button class="vd-btn ana5" data-fs="sonv" title="Sonraki video"><span class="yz">Sonraki video </span>⏭</button><button class="vd-btn" data-fs="bastan" title="Baştan">⟲</button><button class="vd-btn" data-fs="tekrar" title="Son 4 saniyeyi yavaş tekrar (R)">⏪<span class="yz"> Tekrar</span></button><button class="vd-btn" data-fs="isaret" title="Bu anı işaretle (M)">📌<span class="yz"> İşaretle</span></button></div>'
            + '<div class="vd-sar"></div><div class="vd-fs-serit" id="vd-fs-seritler"></div><div class="vd-anlar" id="vd-fs-anlar"></div>';
        s.appendChild(bar);
        const $ = (id) => S.kok.querySelector('#' + id), git = (d) => { if (S.havuz.length) kaynakAc(sonrakiI(d)); };
        const sadeBtn = () => { S.kok.classList.toggle('vd-sade', S.sade); const b = bar.querySelector('[data-fs="sade"]'); b.innerHTML = (S.sade ? '☰ Ayrıntı' : '◻ Sade') + (YN ? ' ' + YN : ''); b.title = S.sade ? 'Bütün düğmeleri ve yazıları göster' : 'Yalnız videoyu göster'; };
        try { S.sade = localStorage.getItem('dag_vd_sade') !== '0'; } catch (e) { S.sade = true; } sadeBtn();
        const is = { sade: () => { S.sade = !S.sade; try { localStorage.setItem('dag_vd_sade', S.sade ? '1' : '0'); } catch (e) { } sadeBtn(); }, kes: kesintisizDegis, iskelet: () => $('vd-iskelet').click(), havuz: havuzAcKapa, cik: () => tamEkran(false), kapat: vdKapat, oncv: () => git(-1), sonv: () => git(1), geri: () => $('vd-geri').click(), ileri: () => $('vd-ileri').click(), dur: () => durdurDegis(), bastan: () => adimaGit(0), tekrar: () => tekrarSon(), isaret: () => anIsaretle() };
        bar.querySelectorAll('[data-fs]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); fsBarGoster(); is[b.dataset.fs](); }; });
        bar.addEventListener('pointerenter', () => { S.barUstte = true; }); bar.addEventListener('pointerleave', () => { S.barUstte = false; fsBarGoster(); });
        s.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && S.kok.classList.contains('vd-fs')) fsBarGoster(); });
        iskeletBtn();
    }
    function uzRozet() {
        const s = S.kok.querySelector('#vd-sahne'); let r = s.querySelector('.vd-zoom'); const z = S.uz.z;
        if (z <= 1.01) { if (r) r.remove(); s.classList.remove('yakin'); return; }
        if (!r) { r = document.createElement('button'); r.type = 'button'; r.className = 'vd-zoom'; r.onclick = (e) => { e.stopPropagation(); S.uz = { z: 1, ox: 0, oy: 0 }; uzRozet(); }; s.appendChild(r); }
        r.textContent = '🔍 ' + z.toFixed(1).replace('.', ',') + '× · sıfırla'; s.classList.add('yakin');
    }
    function uzSinirla() { const cv = S.kok.querySelector('#vd-tuval'), u = S.uz; u.ox = Math.min(0, Math.max(cv.width - cv.width * u.z, u.ox)); u.oy = Math.min(0, Math.max(cv.height - cv.height * u.z, u.oy)); }
    function uzAyarla(z, mx, my) { // mx,my: tuval piksel
        const u = S.uz, nz = Math.max(1, Math.min(6, z)); u.ox = mx - (mx - u.ox) * (nz / u.z); u.oy = my - (my - u.oy) * (nz / u.z); u.z = nz;
        if (nz <= 1.01) { u.z = 1; u.ox = 0; u.oy = 0; } uzSinirla(); uzRozet();
    }
    function dokunmaKur() {
        const tv = S.kok.querySelector('#vd-tuval'), dpr = () => Math.min(2, window.devicePixelRatio || 1), P = new Map();
        let bas = null, pinch = null, sonTap = 0, tekZ = null;
        const yer = (e) => { const r = tv.getBoundingClientRect(); return { x: (e.clientX - r.left) * dpr(), y: (e.clientY - r.top) * dpr() }; };
        const dokun = () => { const n = performance.now(); if (n - sonTap < 320) { clearTimeout(tekZ); sonTap = 0; tamEkran(); } else { sonTap = n; tekZ = setTimeout(() => durdurDegis(), 300); } };
        tv.addEventListener('pointerdown', (e) => {
            try { tv.setPointerCapture(e.pointerId); } catch (x) { } const p = yer(e);
            if (S.arac && S.durdu) { anlatimBas(p); P.set(e.pointerId, p); bas = null; return; }
            P.set(e.pointerId, p);
            if (P.size === 1) bas = { x: p.x, y: p.y, t: performance.now(), ox: S.uz.ox, oy: S.uz.oy, oynadi: false };
            if (P.size === 2) { const [a, b] = [...P.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, z: S.uz.z }; if (bas) bas.oynadi = true; }
        });
        tv.addEventListener('pointermove', (e) => {
            if (!P.has(e.pointerId)) return; const p = yer(e); P.set(e.pointerId, p);
            if (S.arac && S.durdu && S.notAktif) { anlatimSur(p); return; }
            if (P.size === 2 && pinch) { const [a, b] = [...P.values()]; uzAyarla(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
            if (bas && P.size === 1) { const dx = p.x - bas.x, dy = p.y - bas.y; if (Math.hypot(dx, dy) > 8 * dpr()) bas.oynadi = true; if (bas.oynadi && S.uz.z > 1) { S.uz.ox = bas.ox + dx; S.uz.oy = bas.oy + dy; uzSinirla(); } }
        });
        const birak = (e) => { if (S.notAktif) { S.notAktif = null; P.delete(e.pointerId); return; } P.delete(e.pointerId); if (P.size < 2) pinch = null; if (!P.size) { if (bas && !bas.oynadi && performance.now() - bas.t < 450 && e.type === 'pointerup') dokun(); bas = null; } };
        tv.addEventListener('pointerup', birak); tv.addEventListener('pointercancel', birak);
        tv.addEventListener('wheel', (e) => { e.preventDefault(); const p = yer(e); uzAyarla(S.uz.z * Math.exp(-e.deltaY * 0.0016), p.x, p.y); }, { passive: false });
        tv.addEventListener('dblclick', (e) => e.preventDefault());
        const s = S.kok.querySelector('#vd-sahne'), ip = document.createElement('div'); ip.className = 'vd-ipucu';
        ip.textContent = (matchMedia('(hover: hover)').matches ? 'Tıkla: durdur · durunca çiz / spot / büyüt' : 'Dokun: durdur · durunca çiz / spot / büyüt');
        s.appendChild(ip); setTimeout(() => ip.classList.add('git'), 4000);
        const durum = document.createElement('div'); durum.className = 'vd-durdu-ik'; durum.innerHTML = '<span>⏸</span><small>DURDU · dokun: devam</small>'; s.appendChild(durum);
        anlatimKur(s, tv, yer);
        const fsYazi = document.createElement('div'); fsYazi.className = 'vd-fs-yazi'; s.appendChild(fsYazi);
        fsBarKur(s);
    }
    // ✏️ v537 ANLATIM (kullanıcı: "durdurup çocuklara bir şey göstermek istiyorum, büyük işaret orada kalıyor; önemli yerleri daha net
    // gösterebilmek"): durunca sahnenin altında küçük araç çubuğu — ✏️ Çiz (parmakla/fareyle turuncu çizgi), 🔦 Spot (dokunulan yer aydınlık,
    // gerisi karanlık; sürükle = büyüt/küçült), 🔍 Büyüt (dokunulan yere 2× yakınlaş), 🧽 Temizle. Devam edince çizimler silinir.
    function anlatimKur(s, tv, yer) {
        const bar = document.createElement('div'); bar.className = 'vd-araclar';
        bar.innerHTML = '<button type="button" data-arac="ciz" title="Çiz (C)">✏️<span> Çiz</span></button><button type="button" data-arac="spot" title="Spot: dokunulan yer aydınlanır (S)">🔦<span> Spot</span></button><button type="button" data-arac="buyut" title="Dokunulan yere yakınlaş (B)">🔍<span> Büyüt</span></button><button type="button" data-arac="temizle" title="Çizimleri ve büyütmeyi temizle">🧽<span> Temizle</span></button><button type="button" data-arac="devam" class="devam" title="Devam (boşluk)">▶<span> Devam</span></button>';
        s.appendChild(bar);
        bar.addEventListener('pointerdown', (e) => e.stopPropagation());
        bar.querySelectorAll('[data-arac]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); aracSec(b.dataset.arac); }; });
        S.not = { cizgi: [], spot: null };
    }
    function aracSec(a) {
        if (!S) return;
        if (a === 'temizle') { notTemizle(false); S.uz = { z: 1, ox: 0, oy: 0 }; uzRozet(); return; }
        if (a === 'devam') { durdurDegis(false); return; }
        if (!S.durdu) durdurDegis(true);
        S.arac = S.arac === a ? null : a; aracGoster();
    }
    function aracGoster() {
        const sh = S.kok.querySelector('#vd-sahne'); if (!sh) return;
        sh.querySelectorAll('.vd-araclar [data-arac]').forEach((b) => b.classList.toggle('on', b.dataset.arac === S.arac));
        sh.classList.toggle('anlat', !!S.arac); sh.dataset.arac = S.arac || '';
    }
    function notTemizle(aracDa) { if (!S) return; S.not = { cizgi: [], spot: null }; S.notAktif = null; if (aracDa) { S.arac = null; aracGoster(); } }
    function anlatimBas(p) {
        if (S.arac === 'ciz') { const c = [p]; S.not.cizgi.push(c); S.notAktif = { tip: 'ciz', c }; }
        else if (S.arac === 'spot') { const r0 = Math.min(S.kok.querySelector('#vd-tuval').height * 0.16, 260); S.not.spot = { x: p.x, y: p.y, r: r0 }; S.notAktif = { tip: 'spot', x: p.x, y: p.y, r0 }; }
        else if (S.arac === 'buyut') { uzAyarla(Math.min(6, S.uz.z * 2), p.x, p.y); S.notAktif = null; }
    }
    function anlatimSur(p) {
        const a = S.notAktif; if (!a) return;
        if (a.tip === 'ciz') { const son = a.c[a.c.length - 1]; if (Math.hypot(p.x - son.x, p.y - son.y) > 2) a.c.push(p); }
        else if (a.tip === 'spot') { const d = Math.hypot(p.x - a.x, p.y - a.y); S.not.spot.r = Math.max(40, Math.max(a.r0, d)); }
    }
    function anlatimCiz(c, CW, CH, dpr) {
        const N = S.not; if (!N || (!N.spot && !N.cizgi.length)) return;
        c.save();
        if (N.spot) {
            const sp = N.spot; c.beginPath(); c.rect(0, 0, CW, CH); c.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2, true); c.fillStyle = 'rgba(0,0,0,.66)'; c.fill('evenodd');
            c.beginPath(); c.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); c.lineWidth = 4 * dpr; c.strokeStyle = '#FD8E01'; c.shadowColor = 'rgba(253,142,1,.8)'; c.shadowBlur = 18 * dpr; c.stroke();
        }
        c.lineCap = 'round'; c.lineJoin = 'round'; c.shadowColor = 'rgba(0,0,0,.7)'; c.shadowBlur = 6 * dpr;
        N.cizgi.forEach((l) => {
            if (l.length === 1) { c.beginPath(); c.arc(l[0].x, l[0].y, 7 * dpr, 0, 7); c.fillStyle = '#FD8E01'; c.fill(); return; }
            c.beginPath(); c.moveTo(l[0].x, l[0].y); l.forEach((q) => c.lineTo(q.x, q.y)); c.lineWidth = 7 * dpr; c.strokeStyle = '#FD8E01'; c.stroke();
        });
        c.restore();
    }
    function kartGoster(html) { const s = katman(); let k = s.querySelector('.vd-kart'); if (!k) { k = document.createElement('div'); k.className = 'vd-kart'; s.appendChild(k); } k.innerHTML = '<div>' + html + '</div>'; }
    function karneGoster() {
        const A = S.A, o = A.olcum || [], kotu = o.filter((x) => !x.iyi), iyiS = o.length - kotu.length;
        const odak = kotu[0] ? kotu[0].not.toLocaleUpperCase('tr-TR') : 'HER ŞEY YERİNDE — AYNI ATIŞI TEKRARLA!';
        kartGoster('<h2>📋 ATIŞ KARNESİ</h2><p>' + esc(S.havuz[S.i].ad) + (o.length ? ' · ' + iyiS + ' / ' + o.length + ' doğru' : '') + ' · ölçümler tek kameradan, yaklaşık</p>'
            + (o.length ? o.map((x, j) => '<div class="vd-krow" style="animation-delay:' + (0.2 + j * 0.25) + 's"><b>' + (x.iyi ? '✅' : '⚠️') + '</b><span>' + FAZ[x.faz].ikon + ' ' + esc(x.ad) + ' <em>· ' + esc(x.not) + '</em></span><b>' + esc(x.deger) + '</b></div>').join('') : '<p>' + esc(A.neden || 'Ölçüm yok') + '</p>')
            + '<div class="vd-odak" style="animation-delay:' + (0.4 + o.length * 0.25) + 's">👉 SONRAKİ ATIŞTA: ' + esc(odak) + '</div>'
            + '<div style="display:flex;gap:10px;margin-top:2vh;flex-wrap:wrap"><button class="vd-btn" onclick="vdIc.bastan()">⟲ Dersi tekrar oynat</button><button class="vd-btn" onclick="vdIc.birakis()">💥 Bırakışı tekrar göster</button>' + (S.havuz.length > 1 ? '<button class="vd-btn ana" onclick="vdIc.sonraki()">▶ Sıradaki video</button>' : '') + '</div>');
    }
    window.vdIc = { tekrarSon: () => tekrarSon(), anIsaretle: () => anIsaretle(), anlar: () => (S ? anlarOku(S.havuz[S.i]) : []), adim: () => (S ? { adim: S.adim, n: S.sen ? S.sen.length : 0, a: S.adimT, t: S.video.currentTime, i: S.i } : null), bastan: (j) => adimaGit(j == null ? 1 : j), birakis: () => { const j = S.sen.findIndex((s) => s.faz === 'birakis'); adimaGit(j); }, sonraki: () => kaynakAc(sonrakiI(1)) };

    /* ------------------------------------------------------------------ 🎨 çizim */
    function cizDongusu() {
        const ciz = () => { if (!S) return; S.raf = requestAnimationFrame(ciz); try { kare(); } catch (e) { } };
        S.raf = requestAnimationFrame(ciz);
    }
    function kare() {
        const cv = S.kok.querySelector('#vd-tuval'), v = S.video, A = S.A; if (!cv) return;
        const dpr = Math.min(2, window.devicePixelRatio || 1), CW = Math.round(cv.clientWidth * dpr), CH = Math.round(cv.clientHeight * dpr);
        if (cv.width !== CW || cv.height !== CH) { cv.width = CW; cv.height = CH; if (S.uz.z > 1) { S.uz = { z: 1, ox: 0, oy: 0 }; uzRozet(); } }
        const c = cv.getContext('2d'); c.clearRect(0, 0, CW, CH);
        if (!A || !v.videoWidth) return;
        const W = v.videoWidth, H = v.videoHeight, a = S.adimT || {}, t = v.currentTime, P = A.kar ? poz(A.kar, t) : null;
        // kamera hedefi
        let hx = W / 2, hy = H / 2, hs = 1;
        if (P && a.zoom && a.zoom !== 'tam') {
            if (a.zoom === 'B' && P[A.B].v > 0.1) { hx = P[A.B].x * W; hy = P[A.B].y * H; hs = a.s || 2; }
            else if (a.zoom === 'D' && P[A.D].v > 0.1) { hx = (P[A.D].x * 0.6 + P[0].x * 0.4) * W; hy = (P[A.D].y * 0.6 + P[0].y * 0.4) * H; hs = a.s || 2; }
            else if (a.zoom === 'ust') { const om = ort(P[11], P[12]); hx = om.x * W; hy = (om.y * H) + H * 0.03; hs = a.s || 1.5; }
        }
        const fit = Math.min(CW / W, CH / H), K = S.kam;
        if (!K.cx) { K.cx = hx; K.cy = hy; K.s = hs; }
        const yum = a.tip === 'dondur' ? 0.06 : 0.09; K.cx += (hx - K.cx) * yum; K.cy += (hy - K.cy) * yum; K.s += (hs - K.s) * yum;
        // kadraj dışına taşmasın
        const k = fit * K.s, yarW = CW / 2 / k, yarH = CH / 2 / k; let cx = K.s > 1.01 ? Math.max(yarW, Math.min(W - yarW, K.cx)) : W / 2, cy = K.s > 1.01 ? Math.max(yarH, Math.min(H - yarH, K.cy)) : H / 2;
        if (yarW * 2 >= W) cx = W / 2; if (yarH * 2 >= H) cy = H / 2;
        const X = (x) => (x * W - cx) * k + CW / 2, Y = (y) => (y * H - cy) * k + CH / 2;
        c.save(); if (S.uz.z > 1) { c.translate(S.uz.ox, S.uz.oy); c.scale(S.uz.z, S.uz.z); } c.beginPath(); const r = 18 * dpr, vx0 = Math.max(0, (0 - cx) * k + CW / 2), vy0 = Math.max(0, (0 - cy) * k + CH / 2), vx1 = Math.min(CW, (W - cx) * k + CW / 2), vy1 = Math.min(CH, (H - cy) * k + CH / 2);
        if (c.roundRect) c.roundRect(vx0, vy0, vx1 - vx0, vy1 - vy0, r); else c.rect(vx0, vy0, vx1 - vx0, vy1 - vy0); c.clip(); S.vRect = [vx0, vy0, vx1, vy1];
        c.drawImage(v, (0 - cx) * k + CW / 2, (0 - cy) * k + CH / 2, W * k, H * k);
        // 📣 reklam kaydı (yalnız sec.reklam ile): video bölgeleri bulanık (çizgi film tablosu, isimli TV, afişteki çocuk) + çocuğun gözlerine domino maske
        const RK = S.sec.reklam, km = (S.havuz[S.i] && S.havuz[S.i].meta) || {};
        if (RK && km.bulanik) km.bulanik.forEach((b) => { const x0 = (b[0] * W - cx) * k + CW / 2, y0 = (b[1] * H - cy) * k + CH / 2, w = b[2] * W * k, h = b[3] * H * k; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.filter = 'blur(' + Math.round(18 * k) + 'px)'; c.drawImage(v, (0 - cx) * k + CW / 2, (0 - cy) * k + CH / 2, W * k, H * k); c.restore(); });
        if (RK && RK.maske && P) gozMaskesi(c, P, A, X, Y, W, H);
        if (a.tip === 'dondur') { c.fillStyle = 'rgba(5,10,25,.28)'; c.fillRect(0, 0, CW, CH); }
        // flaş (bırakış anı)
        if (a.flas != null) { const d = t - a.flas; if (d >= 0 && d < 0.25) { c.fillStyle = 'rgba(255,255,255,' + (0.55 * (1 - d / 0.25)) + ')'; c.fillRect(0, 0, CW, CH); } }
        const L = Math.max(2, 3.2 * dpr * Math.sqrt(K.s)), fz = (n) => Math.round(n * dpr * Math.min(1.4, 0.7 + K.s * 0.25));
        if (P && S.iskelet && A.tamam) {
            c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6 * dpr;
            const SADE = S.sec.reklam && S.sec.reklam.sade;
            if (!SADE) KEMIK.forEach(([i, j2]) => { if (P[i].v < GOR || P[j2].v < GOR) return; c.strokeStyle = (i === A.B || j2 === A.B || i === A.BD || j2 === A.BD) ? '#38bdf8' : (i === A.D || j2 === A.D || i === A.DD || j2 === A.DD) ? '#f97316' : 'rgba(255,255,255,.85)'; c.lineWidth = L; c.beginPath(); c.moveTo(X(P[i].x), Y(P[i].y)); c.lineTo(X(P[j2].x), Y(P[j2].y)); c.stroke(); });
            if (!SADE) [0, 11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28].forEach((i) => { if (P[i].v < GOR) return; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(P[i].x), Y(P[i].y), L * 1.25, 0, 7); c.fill(); });
            c.shadowBlur = 0;
            ozelCiz(c, P, A, a, X, Y, L, fz, dpr, t);
        } else if (P && S.iskelet && A.izle) izleCiz(c, P, X, Y, L, fz, dpr, W, H);
        c.restore();
        anlatimCiz(c, CW, CH, dpr);
    }
    // Domino maske (kulüp kuralı: reklamda her çocuğun gözleri Batman tarzı maskeyle kapalı). Göz noktaları 2 ve 5, kulaklar 7 ve 8.
    function gozMaskesi(c, P, A, X, Y, W, H) {
        const g = [P[2], P[5]].filter((q) => q && q.v > 0.15); if (!g.length) return;
        const ge = { x: g.reduce((a, q) => a + q.x, 0) / g.length, y: g.reduce((a, q) => a + q.y, 0) / g.length }, m = P[0] && P[0].v > 0.2 ? { x: ge.x * 0.75 + P[0].x * 0.25, y: ge.y * 0.72 + P[0].y * 0.28 } : ge;
        const kafa = Math.max(uz(P[7], P[8], W, H), uz(P[0], P[7].v > P[8].v ? P[7] : P[8], W, H) * 1.6, uz(P[11], P[12], W, H) * 0.42);
        const gd = g.length === 2 ? uz(P[2], P[5], W, H) : 0, gen = Math.max(gd * 2.6, kafa * 1.1), yuk = gen * 0.5;
        const aci = g.length === 2 ? Math.atan2((P[5].y - P[2].y) * H, (P[5].x - P[2].x) * W) : 0;
        const sx = (X(m.x + 0.001) - X(m.x)) / (0.001 * W); // video px → tuval px
        const cx = X(m.x), cy = Y(m.y), w = gen * sx, h = yuk * sx;
        c.save(); c.translate(cx, cy); c.rotate(aci > Math.PI / 2 ? aci - Math.PI : aci < -Math.PI / 2 ? aci + Math.PI : aci);
        c.fillStyle = '#0b0b0d'; c.strokeStyle = '#000'; c.lineWidth = Math.max(1, h * 0.04);
        c.beginPath(); c.moveTo(-w / 2, -h * 0.15); c.lineTo(-w * 0.36, -h * 0.5); c.lineTo(-w * 0.26, -h * 0.82); c.lineTo(-w * 0.14, -h * 0.5); c.lineTo(w * 0.14, -h * 0.5); c.lineTo(w * 0.26, -h * 0.82); c.lineTo(w * 0.36, -h * 0.5); c.lineTo(w / 2, -h * 0.15);
        c.quadraticCurveTo(w * 0.52, h * 0.45, w * 0.18, h * 0.5); c.quadraticCurveTo(0, h * 0.18, -w * 0.18, h * 0.5); c.quadraticCurveTo(-w * 0.52, h * 0.45, -w / 2, -h * 0.15); c.closePath(); c.fill();
        c.fillStyle = '#f5f5f5'; [-1, 1].forEach((s) => { c.beginPath(); c.ellipse(s * w * 0.23, h * 0.02, w * 0.12, h * 0.17, 0, 0, 7); c.fill(); });
        c.restore();
    }
    // 🦴 İzle videolarında (v489, kullanıcı: "vücut analizli olsun"): arka planda çıkarılan iskelet + canlı yay kolu açısı ve omuz hattı.
    // Yalnız iki omuz net görünürken; yakın plan / kalabalık karelerde çizilmez (yanlış çizgi göstermektense hiç gösterme).
    function izleCiz(c, P, X, Y, L, fz, dpr, W, H) {
        const G = 0.55; if (P[11].v < G || P[12].v < G) return;
        c.lineCap = 'round'; c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 6 * dpr;
        KEMIK.forEach(([i, j]) => { if (P[i].v < G || P[j].v < G) return; c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = L * 0.9; c.beginPath(); c.moveTo(X(P[i].x), Y(P[i].y)); c.lineTo(X(P[j].x), Y(P[j].y)); c.stroke(); });
        [0, 11, 12, 13, 14, 15, 16, 23, 24].forEach((i) => { if (P[i].v < G) return; c.fillStyle = '#fff'; c.beginPath(); c.arc(X(P[i].x), Y(P[i].y), L, 0, 7); c.fill(); });
        c.shadowBlur = 0;
        // yay kolu = daha düz ve yukarı kalkmış kol (bilek omuz hizasına yakın)
        const kol = [[11, 13, 15], [12, 14, 16]].map(([o, d, b]) => ({ o, d, b, ac: (P[o].v > G && P[d].v > G && P[b].v > G) ? aci(P[o], P[d], P[b], W, H) : null, kalk: Math.abs(P[b].y - P[o].y) * H / Math.max(1, uz(P[11], P[23], W, H)) }))
            .filter((k) => k.ac != null && k.kalk < 0.45).sort((a, b) => b.ac - a.ac)[0];
        if (kol && kol.ac > 120) {
            const iyi = kol.ac >= 160, rk = iyi ? '#22c55e' : '#fb923c';
            c.strokeStyle = rk; c.lineWidth = L * 1.5; c.beginPath(); c.moveTo(X(P[kol.o].x), Y(P[kol.o].y)); c.lineTo(X(P[kol.d].x), Y(P[kol.d].y)); c.lineTo(X(P[kol.b].x), Y(P[kol.b].y)); c.stroke();
            etiketKutu(c, X(P[kol.d].x), Y(P[kol.d].y) - 60 * dpr, 'YAY KOLU ' + Math.round(kol.ac) + '°' + (iyi ? ' ✓' : ''), rk, fz, dpr);
            // omuz hattı: iki omuz + yay kolu tek çizgide mi
            c.setLineDash([8 * dpr, 7 * dpr]); c.strokeStyle = '#facc15'; c.lineWidth = L * 0.8; const ob = kol.o === 11 ? 12 : 11;
            c.beginPath(); c.moveTo(X(P[ob].x), Y(P[ob].y)); c.lineTo(X(P[kol.o].x), Y(P[kol.o].y)); c.stroke(); c.setLineDash([]);
        }
        if (P[23].v > G && P[24].v > G) {
            const om = ort(P[11], P[12]), ka = ort(P[23], P[24]), eg = Math.abs((om.x - ka.x) * W) / Math.max(1, uz(om, ka, W, H)), dik = eg < 0.2;
            c.setLineDash([10 * dpr, 8 * dpr]); c.strokeStyle = dik ? '#38bdf8' : '#fb923c'; c.lineWidth = L; c.beginPath(); c.moveTo(X(ka.x), Y(ka.y)); c.lineTo(X(om.x), Y(om.y)); c.stroke(); c.setLineDash([]);
            etiketKutu(c, X(ka.x), Y(ka.y), dik ? 'GÖVDE DİK ✓' : 'GÖVDE EĞİK', dik ? '#38bdf8' : '#fb923c', fz, dpr);
        }
    }
    function etiketKutu(c, x, y, yazi, renk, fz, dpr) {
        c.font = '900 ' + fz(26) + 'px system-ui,sans-serif'; const w = c.measureText(yazi).width + fz(26), h = fz(42), R = S.vRect || [0, 0, c.canvas.width, c.canvas.height]; if (!(S.uz && S.uz.z > 1)) { x = Math.max(R[0] + w / 2 + 6, Math.min(R[2] - w / 2 - 6, x)); y = Math.max(R[1] + h / 2 + 6, Math.min(R[3] - h / 2 - 6, y)); }
        c.fillStyle = renk; c.beginPath(); if (c.roundRect) c.roundRect(x - w / 2, y - h / 2, w, h, h / 2); else c.rect(x - w / 2, y - h / 2, w, h); c.fill();
        c.fillStyle = '#0b1220'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(yazi, x, y + 1);
    }
    function ozelCiz(c, P, A, a, X, Y, L, fz, dpr, t) {
        const zaman = performance.now() / 1000, nab = 0.5 + 0.5 * Math.sin(zaman * 5), W = A.W, H = A.H;
        const faz = a.faz;
        if (faz === 'durus') {
            const om = ort(P[11], P[12]), ka = ort(P[23], P[24]);
            if (!(S.sec.reklam && S.sec.reklam.sade)) { c.setLineDash([10 * dpr, 8 * dpr]); c.strokeStyle = '#38bdf8'; c.lineWidth = L; c.beginPath(); c.moveTo(X(ka.x), Y(ka.y) + 80 * dpr); c.lineTo(X(ka.x), Y(om.y) - 160 * dpr); c.stroke(); c.setLineDash([]); }
            etiketKutu(c, X(ka.x), Y(ka.y) + 110 * dpr, 'GÖVDE DİK', '#38bdf8', fz, dpr);
        }
        if (faz === 'tutus' && P[A.B].v > 0.1) {
            const x = X(P[A.B].x), y = Y(P[A.B].y); c.strokeStyle = 'rgba(167,139,250,' + (0.6 + 0.4 * nab) + ')'; c.lineWidth = L * 1.4; c.beginPath(); c.arc(x, y, (46 + 10 * nab) * dpr, 0, 7); c.stroke();
            etiketKutu(c, x, y - 90 * dpr, 'SIKMA · GEVŞEK TUT', '#a78bfa', fz, dpr);
        }
        if (faz === 'cekis' || faz === 'capa') {
            // omuz hattı → çeken dirsek: T şekli
            const so = P[A.BO], do_ = P[A.DO], dd = P[A.DD];
            c.strokeStyle = '#facc15'; c.lineWidth = L * 0.9; c.setLineDash([8 * dpr, 7 * dpr]); c.beginPath(); c.moveTo(X(P[A.B].x), Y(P[A.B].y)); c.lineTo(X(so.x), Y(so.y)); c.lineTo(X(do_.x), Y(do_.y)); c.lineTo(X(dd.x), Y(dd.y)); c.stroke(); c.setLineDash([]);
            if (faz === 'cekis') etiketKutu(c, X(dd.x), Y(dd.y) - 70 * dpr, 'DİRSEK OMUZ HİZASINDA', '#f59e0b', fz, dpr);
        }
        if (faz === 'capa') {
            // yay kolu açısı (sayarak büyür) + çapa halkası
            const so = P[A.BO], bd = P[A.BD], bb = P[A.B], ac = aci(so, bd, bb, W, H);
            if (ac != null) {
                const ilerle = a.tip === 'dondur' ? Math.min(1, (performance.now() - (S.donT || 0)) / 1400) : 0.3, a1 = Math.atan2((so.y - bd.y) * H, (so.x - bd.x) * W), a2 = Math.atan2((bb.y - bd.y) * H, (bb.x - bd.x) * W);
                let fark = a2 - a1; while (fark > Math.PI) fark -= 2 * Math.PI; while (fark < -Math.PI) fark += 2 * Math.PI;
                c.strokeStyle = '#22c55e'; c.lineWidth = L * 1.3; c.beginPath(); c.arc(X(bd.x), Y(bd.y), 52 * dpr, a1, a1 + fark * ilerle, fark < 0); c.stroke();
                const iyi = ac >= 160; etiketKutu(c, X(bd.x), Y(bd.y) + 88 * dpr, 'YAY KOLU ' + Math.round(ac * ilerle) + '°' + (ilerle >= 1 ? (iyi ? ' ✓' : ' ⚠') : ''), iyi ? '#22c55e' : '#fb923c', fz, dpr);
            }
            const dx = X(P[A.D].x), dy = Y(P[A.D].y); c.strokeStyle = 'rgba(34,197,94,' + (0.5 + 0.5 * nab) + ')'; c.lineWidth = L * 1.2; c.beginPath(); c.arc(dx, dy, (38 + 8 * nab) * dpr, 0, 7); c.stroke();
            etiketKutu(c, dx, dy - 78 * dpr, 'ÇAPA: ÇENENİN ALTI', '#22c55e', fz, dpr);
        }
        if (faz === 'birakis') {
            const dx = X(P[A.D].x), dy = Y(P[A.D].y); S.iz.push([P[A.D].x, P[A.D].y]); if (S.iz.length > 40) S.iz.shift();
            const sade = S.sec.reklam && S.sec.reklam.sade; c.lineWidth = L * 1.6; if (!sade) S.iz.forEach((q, i) => { if (!i) return; const p = S.iz[i - 1]; c.strokeStyle = 'rgba(239,68,68,' + (i / S.iz.length) + ')'; c.beginPath(); c.moveTo(X(p[0]), Y(p[1])); c.lineTo(X(q[0]), Y(q[1])); c.stroke(); });
            const d = a.flas != null ? t - a.flas : -1;
            if (d >= -0.05 && d < 0.9) { c.save(); c.globalAlpha = Math.max(0, 1 - d / 0.9); c.font = '900 ' + Math.round(fz(80)) + 'px system-ui,sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.strokeStyle = '#ef4444'; c.lineWidth = 8 * dpr; const sk = 1 + Math.max(0, 0.25 - d); c.translate(dx, dy - 130 * dpr); c.scale(sk, sk); c.strokeText('BIRAK!', 0, 0); c.fillText('BIRAK!', 0, 0); c.restore(); }
            else etiketKutu(c, dx, dy - 80 * dpr, 'PARMAKLAR GEVŞER', '#ef4444', fz, dpr);
            const n = P[0]; if (!sade && n.v > GOR) { c.strokeStyle = '#fff'; c.lineWidth = L * 0.8; c.setLineDash([5 * dpr, 6 * dpr]); c.beginPath(); c.arc(X(n.x), Y(n.y), 34 * dpr, 0, 7); c.stroke(); c.setLineDash([]); }
        }
        if (faz === 'takip') {
            const bb = P[A.B], so = P[A.BO], yx = (bb.x - so.x) * W, yy = (bb.y - so.y) * H, u = Math.hypot(yx, yy) || 1, x = X(bb.x), y = Y(bb.y), boy = (60 + 20 * nab) * dpr;
            c.strokeStyle = '#f472b6'; c.fillStyle = '#f472b6'; c.lineWidth = L * 1.4; c.beginPath(); c.moveTo(x, y); const ux = x + yx / u * boy, uy = y + yy / u * boy; c.lineTo(ux, uy); c.stroke();
            c.beginPath(); c.arc(ux, uy, 8 * dpr, 0, 7); c.fill();
            etiketKutu(c, x, y - 80 * dpr, 'HEDEFTE KAL', '#f472b6', fz, dpr);
        }
    }

    window.vdOnIndir = onIndir; window.vdAc = vdAc; window.vdKapat = vdKapat; window.vdAnaliz = analiz; window.vdOnbellek = _onbellek; window.vdIzleKar = _izleKar;
})();
