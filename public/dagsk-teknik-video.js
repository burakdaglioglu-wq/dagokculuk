// 🎬 TEKNİK VİDEO ÖDEVİ — tv* (v665, 2026-12-29). Kullanıcı: "Evet ekle" (sporcuya özel teknik video önerisi).
// Antrenör: Teknik Koçluk'ta odak seçince ilgili animasyon kendiliğinden ödev olur; değiştirme, not ve izleme durumu aynı kartta ve
// sporcu profilinin Gelişim bölümünde. Sporcu: ana ekranda "Bugün yapacakların" listesinin ilk satırı → video → tek soru.
// Depo: meta video_odev { g|ad: { v, ad, not, kim, tarih, t } } · video_izle { g|ad|v: { od, t, n, ilk, d } } — yalnız oturumla (meta.ts).
// Sporcuda personel oturumu yok; /api/video-odev* ad + giriş koduyla yalnız kendi kaydını verir (src/routes/videoOdev.ts).
(function () {
    'use strict';
    if (window.tvKocHTML) return;
    // [klasik adı, makaralı adı, klasik soru, makaralı soru] — soru: [metin, doğru, yanlış, yanlış, neden]; hepsi videodaki cümlelerden
    const T = {
        '01': ['Çene altı ve sırta taşıma', 'Elin yeri ve sırtla tutma', ['Çapada yük nereye geçmeli?', 'Kürek kemiklerinin arasına', 'Bileğe', 'Boyna', 'Sırt kasların büyüktür, kolun gibi çabuk yorulmaz.'], ['Duvara neyinle yaslanırsın?', 'Sırtınla', 'Kolunla', 'Boynunla', 'Gevşersen yay seni öne çeker; sırtın tutar.']],
        '02': ['Duruş', 'Duruş ve ağırlık dengesi', ['Ağırlığın nerede olmalı?', 'İki ayağının ortasında', 'Topuklarında', 'Tek ayağında', 'Topuğa yaslanınca gövde geriye yatar, denge bozulur.'], ['Ağır yayı nasıl dengelersin?', 'Karnını hafif sıkarak dik durarak', 'Geriye yatarak', 'Dizlerini kilitleyerek', 'Geriye yatınca belin yorulur, nişan sallanır.']],
        '03': ['Kabza tutuşu', 'Kabza tutuşu', ['Kabza elinin neresine oturur?', 'Başparmağın altındaki etli yere', 'Parmak uçlarına', 'Avucun dış yarısına', 'Böylece yük elden doğruca kola geçer.'], ['Kabzayı sıkarsan ne olur?', 'Yay yana yatar, kabarcık kaçar', 'Ok hızlanır', 'Hiçbir şey olmaz', 'Yayı el bağı tutar, sen sıkma.']],
        '04': ['Parmak kancası', 'Tetik tutuşu', ['İşaret parmağın nerede durur?', 'Okun üstünde', 'Okun altında', 'Okun kendisinde', 'Bir parmak üstte, iki parmak altta.'], ['Çekerken başparmağın nerede durur?', 'Tetikten uzakta', 'Tetiğin üstünde', 'Kirişte', 'Bu bir güvenlik kuralı: tetiğe ancak duvarda dokunulur.']],
        '05': ['Yay omzu aşağıda', 'Yay omzu aşağıda', ['Yay omzunu ne zaman indirirsin?', 'Çekmeden önce', 'Tam çekişte', 'Bıraktıktan sonra', 'Yay çekiliyken omuz indirmek çok zordur.'], ['Omuz en çok ne zaman kalkar?', 'Çekişin başında', 'Duvarda', 'Atıştan sonra', 'Makaralı yay başta ağırlaşır; omzunu önceden indir.']],
        '06': ['Yay kolunun dirseği', 'Yay kolunun dirseği', ['Dirsek çukurun nereye bakmalı?', 'Yana', 'Yukarı', 'Aşağı', 'Yana bakınca kiriş önkoluna çarpmaz.'], ['Yay kolun atış sırasında ne yapar?', 'Hep aynı kalır', 'Yavaşça bükülür', 'Aşağı iner', 'Kol bükülürse yay seni öne çeker.']],
        '07': ['Çekiş yolu', 'Çekiş ve duvar', ['Elin nasıl geri gelmeli?', 'Düz bir çizgide', 'Yukarıdan dolaşarak', 'Sıçrayarak', 'En kısa yol, doğru yoldur.'], ['Ok takılı değilken yayı çekersen?', 'Asla bırakmam', 'Hemen bırakırım', 'Sert bırakırım', 'Boş atış yayı kırar.']],
        '08': ['Çeken dirsek', 'Çeken dirsek', ['Yandan bakınca dirseğin nerede olmalı?', 'Okun biraz üstünde', 'Okun çok altında', 'Belinin yanında', 'Dirsek düşerse sırtın çalışamaz, yük kola biner.'], ['Yukarıdan bakınca tek çizgide olması gerekenler?', 'Ok, el ve dirsek', 'Baş ve ayak', 'İki omuz ve diz', 'Dirsek dışarıda kalırsa ok da yana gider.']],
        '09': ['Baş ve göz hizası', 'Baş, göz ve bakış deliği', ['Kiriş mi başa gelir, baş mı kirişe gider?', 'Kiriş başa gelir', 'Baş kirişe gider', 'Fark etmez', 'Başını uzatırsan dayanma noktan her okta değişir.'], ['Kabarcık ortadaysa ne demektir?', 'Yay dik duruyor', 'Yay ağır geliyor', 'Ok çıktı', 'Burun, bakış deliği, kabarcık: üçü tamamsa nişan al.']],
        '10': ['Nefes ve gövde', 'Nefes ve gövde', ['Vakit uzadıysa ne yaparsın?', 'Yayı indirir, baştan başlarım', 'Hemen bırakırım', 'Nefesimi daha çok tutarım', 'Nefesini uzun tutarsan gözün yorulur, elin titrer.'], ['Çok bekledin, nişan sallanıyor. Ne yaparsın?', 'Atmam, yayı yavaşça geri bırakırım', 'Hızla tetiğe basarım', 'Geriye yatarım', 'Bir nefes al ve baştan başla.']],
        '11': ['Sırtla genişleme ve klikır', 'Sırtla tetik', ['Klikır "tık" deyince sırtın ne yapar?', 'Çekmeye devam eder', 'Hemen gevşer', 'Öne gider', 'Tık sesi "dur" demek değildir.'], ['Tetik nasıl açılır?', 'Sırtımı sıkınca kendiliğinden', 'Birden basınca', 'Bileğimi kırınca', 'Birden basarsan nişan kaçar; atış seni hafifçe şaşırtsın.']],
        '12': ['Bırakış', 'Bırakış', ['Bırakışta elin nerede biter?', 'Boynumun yanında, geride', 'Yüzümden uzakta, yanda', 'Yayın önünde', 'Sırtın çekmeye devam ettiği için el geriye kayar.'], ['Bıraktın, elin yerinde kaldı. Neden?', 'Sırtım gevşemiş', 'Ok ağırdı', 'Yay kırıldı', 'Sırt çekmeye devam ederse el geriye gelir.']],
        '13': ['Atıştan sonra bekleme', 'Atıştan sonra bekleme', ['Ok çıktı. Yay kolun ne yapar?', 'Hedefi göstermeye devam eder', 'Hemen iner', 'Yana açılır', 'Kolunu hemen indirirsen ok yaydan çıkmadan yönü değişir.'], ['Ok gitti. İçinden kaça kadar sayarsın?', 'İki', 'Saymam', 'Yirmi', 'İki sayana kadar nişan almaya devam et.']]
    };
    const HATA = { 'kol-dusme': '13', sikma: '03', ankraj: '01', parmak: 'k12', 'kolla-cekme': '08', omuz: '05', donma: '10', ayak: '02', tetik: 'm11', egim: 'm09' };
    const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const arg = (g, ad) => esc(JSON.stringify(g) + ',' + JSON.stringify(ad));
    const gunYaz = (t) => { const d = new Date(t); return d.getDate() + ' ' + AY[d.getMonth()]; };
    const adi = (v) => T[v.slice(1)] ? T[v.slice(1)][v[0] === 'm' ? 1 : 0] : v;
    const sorusu = (v) => T[v.slice(1)] ? T[v.slice(1)][v[0] === 'm' ? 3 : 2] : null;
    const tur = (g, ad) => { try { return /makaral/i.test(turnuvaDB[g][ad].yay || '') ? 'm' : 'k'; } catch (e) { return 'k'; } };
    const tok = () => { try { return localStorage.getItem('dag_oturum') || sessionStorage.getItem('dag_oturum') || ''; } catch (e) { return ''; } };
    const soyle = (m, t) => { try { showToast(m, t || 'success'); } catch (e) { } };
    const depo = (k) => { try { return kyDepoOku(k); } catch (e) { return {}; } };

    // ---------------- antrenör ----------------
    function odev(g, ad) { const o = depo('video_odev')[g + '|' + ad]; return o && !o.sil && o.v ? o : null; }
    function izle(g, ad, o) { const i = depo('video_izle')[g + '|' + ad + '|' + o.v]; return i && i.od === o.t ? i : null; }
    let sonCek = 0;
    function cek(zorla) {
        if (!tok() || typeof kyDepoSenkron !== 'function' || (!zorla && Date.now() - sonCek < 60000)) return; sonCek = Date.now();
        const once = JSON.stringify([depo('video_odev'), depo('video_izle')]);
        Promise.all(['video_odev', 'video_izle'].map((a) => kyDepoSenkron(a, () => kyDepoOku(a), false).catch(() => { }))).then(() => { if (JSON.stringify([depo('video_odev'), depo('video_izle')]) !== once) tazele(); });
    }
    function tazele() {
        try { if (typeof _kmAktifSekme !== 'undefined' && _kmAktifSekme === 'kocluk' && document.getElementById('km-icerik') && !document.getElementById('tv-sec')) kmKoclukCiz(); } catch (e) { }
        document.querySelectorAll('[data-tv-koc]').forEach((e) => { try { const [g, ad] = JSON.parse(e.getAttribute('data-tv-koc')); e.outerHTML = tvKocHTML(g, ad); } catch (x) { } });
    }
    function odevYaz(g, ad, v, not) {
        if (!tok()) { soyle('🔑 Video ödevi vermek için antrenör girişi gerekli', 'error'); return false; }
        const d = depo('video_odev'), k = g + '|' + ad;
        d[k] = v ? { v, ad: adi(v), not: String(not || '').trim().slice(0, 140), kim: (typeof _oturum !== 'undefined' && _oturum && _oturum.ad) || '', tarih: bugunISO(), t: Date.now() } : { t: Date.now(), sil: true };
        kyDepoYazYerel('video_odev', d); kyDepoSenkron('video_odev', () => kyDepoOku('video_odev'), true).catch(() => { }); tazele(); return true;
    }
    // Teknik Koçluk'ta odak seçilince: hataya uygun video (sporcunun yayına göre). Aynı video zaten ödevse dokunmaz.
    window.tvOdaktan = function (g, ad, hata) {
        const h = HATA[hata]; if (!h || !tok()) return ''; const v = h.length === 3 ? h : tur(g, ad) + h, o = odev(g, ad);
        if (o && o.v === v) return adi(v); return odevYaz(g, ad, v, '') ? adi(v) : '';
    };
    window.tvOdevKaldir = function (g, ad) { if (odev(g, ad)) odevYaz(g, ad, null); };
    window.tvKocHTML = function (g, ad) {
        css(); cek(); const o = odev(g, ad), i = o && izle(g, ad, o), a = arg(g, ad);
        const izlenen = Object.keys(depo('video_izle')).filter((k) => k.startsWith(g + '|' + ad + '|')).length;
        const durum = !o ? '' : !i ? '<span class="tv-d bek">Henüz izlemedi</span>' : '<span class="tv-d ok">✓ İzledi · ' + gunYaz(i.ilk) + (i.n > 1 ? ' · ' + i.n + ' kez' : '') + '</span>' + (i.d === true ? '<span class="tv-d ok">Soruyu bildi</span>' : i.d === false ? '<span class="tv-d bek">Soruyu bilemedi, birlikte bakın</span>' : '');
        return '<div class="tv-koc' + (o ? '' : ' bos') + '" data-tv-koc="' + esc(JSON.stringify([g, ad])) + '"><div class="tv-koc-ust"><span class="tv-ik" aria-hidden="true">🎬</span><div><small>VİDEO ÖDEVİ' + (izlenen ? ' · şimdiye kadar ' + izlenen + ' video izledi' : '') + '</small><b>' + (o ? esc(adi(o.v)) : 'Verilmedi') + '</b></div></div>'
            + (o ? '<div class="tv-dr">' + durum + '</div>' + (o.not ? '<div class="tv-not">“' + esc(o.not) + '”</div>' : '') : '')
            + '<div class="tv-dg"><button type="button" onclick="tvSecAc(' + a + ')">' + (o ? 'Değiştir' : '🎬 Video seç') + '</button>' + (o ? '<button type="button" onclick="tvOnizle(' + esc(JSON.stringify(o.v)) + ')">▶ Videoyu gör</button><button type="button" onclick="tvKaldirSor(' + a + ')">Kaldır</button>' : '') + '</div></div>';
    };
    window.tvKaldirSor = function (g, ad) { odevYaz(g, ad, null); soyle('Video ödevi kaldırıldı'); };
    window.tvSecAc = function (g, ad, yay) {
        css(); const y = yay || (odev(g, ad) ? odev(g, ad).v[0] : tur(g, ad)), o = odev(g, ad), iz = depo('video_izle'), eski = document.getElementById('tv-not'), not = eski ? eski.value : o ? o.not || '' : '';
        let e = document.getElementById('tv-sec'); if (!e) { e = document.createElement('div'); e.id = 'tv-sec'; document.body.appendChild(e); }
        e.innerHTML = '<div class="tv-sk" role="dialog" aria-modal="true" aria-label="Video ödevi seç"><div class="tv-sb"><div><b>🎬 Video ödevi</b><small>' + esc(ad) + '</small></div><button type="button" data-kapat>Kapat</button></div>'
            + '<div class="tv-yay" role="group" aria-label="Yay türü">' + [['k', 'Klasik'], ['m', 'Makaralı']].map((x) => '<button type="button" data-yay="' + x[0] + '" aria-pressed="' + (x[0] === y) + '">' + x[1] + '</button>').join('') + '</div>'
            + '<label class="tv-nl">Notun (isteğe bağlı)<input id="tv-not" maxlength="140" autocomplete="off" placeholder="ör. Dirseğine dikkat et" value="' + esc(not) + '"></label>'
            + '<div class="tv-l">' + Object.keys(T).sort().map((n) => { const v = y + n, i = iz[g + '|' + ad + '|' + v]; return '<div class="tv-r' + (o && o.v === v ? ' on' : '') + '"><button type="button" class="tv-rs" data-v="' + v + '"><i>' + (+n) + '</i><span><b>' + esc(adi(v)) + '</b>' + (i ? '<small>✓ ' + gunYaz(i.t) + ' izledi</small>' : '') + '</span>' + (o && o.v === v ? '<em>Şimdiki ödev</em>' : '') + '</button><button type="button" class="tv-ro" data-on="' + v + '" aria-label="' + esc(adi(v)) + ' videosunu gör">▶</button></div>'; }).join('') + '</div></div>';
        e.onclick = (ev) => {
            const b = ev.target.closest('button'); if (ev.target === e || (b && 'kapat' in b.dataset)) { e.remove(); return; } if (!b) return;
            if (b.dataset.yay) return tvSecAc(g, ad, b.dataset.yay); if (b.dataset.on) return tvOnizle(b.dataset.on);
            if (b.dataset.v) { const n = document.getElementById('tv-not').value; e.remove(); if (odevYaz(g, ad, b.dataset.v, n)) soyle('🎬 ' + ad.split(' ')[0] + ' için ödev: ' + adi(b.dataset.v)); }
        };
    };
    window.tvOnizle = async function (v) {
        try {
            const h = { 'x-dagsk-oturum': tok() }, r = await fetch('/ders-havuzu/havuz.json', { headers: h }); if (!r.ok) throw 0;
            const x = ((await r.json()).videolar || []).find((k) => k.dosya.startsWith('t' + v + '-')); if (!x) throw 0;
            oynat({ v, ad: adi(v), getir: () => fetch('/ders-havuzu/' + encodeURIComponent(x.dosya), { headers: h }) });
        } catch (e) { soyle('Video açılamadı. Antrenör girişini ve interneti kontrol et.', 'error'); }
    };

    // ---------------- sporcu ----------------
    const benim = () => { const ad = typeof loggedInSporcu !== 'undefined' ? loggedInSporcu : null, f = ad && typeof basariSporcuBul === 'function' ? basariSporcuBul(ad) : null; return f ? { grup: f.grup, ad, kod: typeof sporcuKendiKod === 'function' ? sporcuKendiKod(f.sp) : '' } : null; };
    const gonder = (yol, k, ek) => fetch('/api/video-odev' + yol, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(Object.assign({}, k, ek)) });
    const YER = 'dag_video_odevim', BEK = 'dag_video_bekleyen';
    const lsOku = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    const lsYaz = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const kim = (k) => k.grup + '|' + k.ad;
    let sonAl = 0, sonKim = '', cekiyor = null;
    function sporcuCek() {
        const k = benim(); if (!k || !k.kod || (kim(k) === sonKim && Date.now() - sonAl < 60000)) return; sonAl = Date.now(); sonKim = kim(k);
        cekiyor = bekleyenGonder(k).then(() => gonder('', k)).then((r) => r.json()).then((d) => {
            if (!d || !d.ok) return; const yeni = { kim: kim(k), odev: d.odev, izle: d.izle }, e = lsOku(YER); if (JSON.stringify(e) === JSON.stringify(yeni)) return;
            lsYaz(YER, yeni); try { syListeCiz(); } catch (x) { }
        }).catch(() => { });
    }
    // internet yokken izlendiyse işaret cihazda bekler, sonraki açılışta sırayla gider
    async function bekleyenGonder(k) {
        const l = (lsOku(BEK) || []); while (l.length) { const x = l[0]; if (x.kim === kim(k)) { const r = await gonder('/izle', k, x.ek); if (r.status >= 500) throw 0; } l.shift(); lsYaz(BEK, l.length ? l : null); }
    }
    function izleBildir(k, o, dogru) {
        const e = lsOku(YER) || {}, i = e.izle && e.izle.od === o.t ? e.izle : null, now = Date.now(), ek = { t: o.t };
        if (dogru != null) ek.dogru = dogru;
        lsYaz(YER, { kim: kim(k), odev: o, izle: { od: o.t, t: now, n: (i ? i.n : 0) + (dogru == null ? 1 : 0), ilk: i ? i.ilk : now, d: dogru == null ? (i ? i.d : undefined) : dogru || !!(i && i.d) } });
        const l = lsOku(BEK) || []; l.push({ kim: kim(k), ek }); lsYaz(BEK, l.slice(-10));
        const p = cekiyor || Promise.resolve(); cekiyor = p.then(() => bekleyenGonder(k)).catch(() => { }); try { syListeCiz(); } catch (x) { }
    }
    // "Bugün yapacakların" satırı (dagsk-sporcu-yalin.js syBugunIsler çağırır). İzlenen ödev o gün üstü çizili durur, ertesi gün kalkar.
    window.tvSporcuIs = function () {
        sporcuCek(); const k = benim(), e = lsOku(YER); if (!k || !e || e.kim !== kim(k) || !e.odev || !T[String(e.odev.v).slice(1)]) return null;
        const o = e.odev, i = e.izle && e.izle.od === o.t ? e.izle : null; if (i && bugunISO(new Date(i.ilk)) !== bugunISO()) return null;
        return { id: 'teknikvideo', ik: '🎬', ad: 'Teknik videon: ' + adi(o.v), alt: o.not ? '“' + o.not + '”' : 'Antrenörün seçti · yarım dakika', tamam: !!i, rozet: 'İzle', js: 'tvSporcuAc()' };
    };
    window.tvSporcuAc = function () {
        const k = benim(), e = lsOku(YER); if (!k || !e || !e.odev) return; const o = e.odev;
        oynat({ v: o.v, ad: adi(o.v), not: o.not, soru: sorusu(o.v), getir: () => gonder('/video', k), bitti: () => izleBildir(k, o, null), cevap: (d) => izleBildir(k, o, d) });
    };

    // ---------------- oynatıcı: ilerleme çubuğu kaydırılmaz (sona gelmek = izlemek); bitince tek soru ----------------
    function oynat(s) {
        css(); const e0 = document.getElementById('tv-oda'); if (e0) e0.kapat();
        const e = document.createElement('div'); e.id = 'tv-oda'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true'); e.setAttribute('aria-label', s.ad); let url = null, kapali = false;
        e.innerHTML = '<div class="tv-ob"><b>' + esc(s.ad) + '</b><button type="button" data-kapat aria-label="Kapat">✕</button></div><div class="tv-os"><video playsinline webkit-playsinline preload="auto"></video><button type="button" class="tv-oy" hidden aria-label="Oynat">▶</button><div class="tv-yuk">Video hazırlanıyor…</div></div><div class="tv-pr"><i></i></div><div class="tv-soru" hidden></div>';
        const v = e.querySelector('video'), oy = e.querySelector('.tv-oy'), yuk = e.querySelector('.tv-yuk'), so = e.querySelector('.tv-soru'), pr = e.querySelector('.tv-pr i');
        const tus = (ev) => { if (ev.key === 'Escape') e.kapat(); };
        e.kapat = () => { kapali = true; try { v.pause(); } catch (x) { } if (url) URL.revokeObjectURL(url); document.removeEventListener('keydown', tus); e.remove(); };
        document.addEventListener('keydown', tus); document.body.appendChild(e); e.querySelector('[data-kapat]').onclick = e.kapat;
        const bas = () => { v.play().catch(() => { oy.hidden = false; }); }, cevir = () => { if (!url) return; if (v.paused) bas(); else v.pause(); };
        v.onplay = () => { oy.hidden = true; }; v.onpause = () => { if (!v.ended) oy.hidden = false; }; v.onclick = cevir; oy.onclick = cevir;
        v.ontimeupdate = () => { pr.style.width = v.duration ? v.currentTime / v.duration * 100 + '%' : '0'; };
        const tekrar = () => { so.hidden = true; so.innerHTML = ''; v.currentTime = 0; bas(); };
        v.onended = () => { oy.hidden = true; if (s.bitti) s.bitti(); soruAc(); };
        function soruAc() {
            so.hidden = false; const q = s.soru; if (!q) { so.innerHTML = '<div class="tv-dg"><button type="button" data-tek>⟲ Tekrar izle</button><button type="button" class="ana" data-tamam>Tamam</button></div>'; return dugme(); }
            const c = [q[1], q[2], q[3]].sort(() => Math.random() - .5);
            so.innerHTML = '<h2>' + esc(q[0]) + '</h2>' + c.map((x) => '<button type="button" class="tv-c">' + esc(x) + '</button>').join('');
            so.querySelectorAll('.tv-c').forEach((b, i) => {
                b.onclick = () => {
                    const d = c[i] === q[1]; so.querySelectorAll('.tv-c').forEach((z, j) => { z.disabled = true; z.classList.add(c[j] === q[1] ? 'dogru' : j === i ? 'yanlis' : 'sol'); });
                    so.insertAdjacentHTML('beforeend', '<p><b>' + (d ? 'Doğru! 🎉' : 'Doğrusu yeşil olan.') + '</b> ' + esc(q[4]) + '</p><div class="tv-dg"><button type="button" data-tek>⟲ Tekrar izle</button><button type="button" class="ana" data-tamam>Tamam</button></div>');
                    dugme(); if (s.cevap) s.cevap(d);
                };
            });
        }
        function dugme() { so.querySelector('[data-tek]').onclick = tekrar; const t = so.querySelector('[data-tamam]'); t.onclick = e.kapat; t.scrollIntoView({ block: 'nearest' }); }
        const getir = () => {
            yuk.hidden = false; yuk.textContent = 'Video hazırlanıyor…';
            s.getir().then(async (r) => {
                if (!r.ok) throw new Error(r.status); const top = +r.headers.get('content-length') || 0; let b;
                if (r.body && r.body.getReader) { const o = r.body.getReader(), l = []; let n = 0; for (; ;) { const x = await o.read(); if (x.done) break; if (kapali) { o.cancel(); return; } l.push(x.value); n += x.value.length; if (top) yuk.textContent = 'Video iniyor… %' + Math.min(99, Math.round(n / top * 100)); } b = new Blob(l, { type: 'video/mp4' }); } else b = await r.blob();
                if (kapali) return; url = URL.createObjectURL(b); v.src = url; yuk.hidden = true; bas();
            }).catch((h) => { if (kapali) return; yuk.innerHTML = '<span>' + (String(h.message) === '404' ? 'Bu ödev değişmiş. Ana ekranı yenile.' : 'Video inmedi. İnternetini kontrol et.') + '</span><button type="button">Tekrar dene</button>'; yuk.querySelector('button').onclick = getir; });
        };
        getir();
    }

    function css() {
        if (document.getElementById('tv-css')) return; const s = document.createElement('style'); s.id = 'tv-css';
        s.textContent = '.tv-koc{border:1px solid var(--border-color,#8884);border-radius:14px;padding:11px 12px;display:grid;gap:8px;margin-top:8px;text-align:left}.tv-koc-ust{display:flex;gap:10px;align-items:center}.tv-ik{font-size:22px}.tv-koc.bos{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}.tv-koc small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.04em;opacity:.7}.tv-koc-ust b{font-size:15px}'
            + '.tv-dr{display:flex;flex-wrap:wrap;gap:6px}.tv-d{font-size:12px;font-weight:800;padding:4px 9px;border-radius:99px}.tv-d.ok{background:rgba(22,163,116,.18);color:#16a374}.tv-d.bek{background:rgba(245,158,11,.18);color:#d97706}.tv-not{font-size:13px}'
            + '.tv-dg{display:flex;flex-wrap:wrap;gap:8px}.tv-dg button,.tv-sb button,.tv-yay button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--border-color,#8886);background:transparent;color:inherit;font:inherit;font-size:13px;font-weight:800;cursor:pointer;transform:none!important}'
            + '#tv-sec{position:fixed;inset:0;z-index:40000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}.tv-sk{width:min(560px,100%);max-height:90vh;max-height:90dvh;overflow-y:auto;background:var(--bg-main,#0b1220);color:var(--text-main,#fff);border-radius:22px 22px 0 0;padding:14px 16px calc(18px + env(safe-area-inset-bottom,0px))}@media(min-width:700px){#tv-sec{align-items:center}.tv-sk{border-radius:22px}}'
            + '.tv-sb{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px}.tv-sb b{font-size:18px;display:block}.tv-sb small{color:var(--text-muted,#9aa)}.tv-yay{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.tv-yay [aria-pressed=true]{background:var(--accent-orange,#ff7a2f);border-color:transparent;color:#241003}'
            + '.tv-nl{display:block;font-size:12px;font-weight:800;margin-bottom:10px}.tv-nl input{display:block;width:100%;box-sizing:border-box;min-height:44px;margin-top:4px;padding:0 12px;border-radius:12px;border:1px solid var(--border-color,#8886);background:transparent;color:inherit;font:inherit;font-size:16px}'
            + '.tv-l{display:grid;gap:6px}.tv-r{display:flex;border:1px solid var(--border-color,#8884);border-radius:14px;overflow:hidden}.tv-r.on{border-color:var(--accent-orange,#ff7a2f)}.tv-r button{border:0;background:transparent;color:inherit;font:inherit;cursor:pointer;min-height:52px;transform:none!important}.tv-rs{flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:6px 10px;text-align:left}.tv-rs i{font-style:normal;font-weight:900;width:26px;text-align:center;opacity:.6}.tv-rs span{flex:1;min-width:0}.tv-rs b{display:block;font-size:14.5px}.tv-rs small{color:#16a374;font-size:12px}.tv-rs em{font-style:normal;font-size:11px;font-weight:800;color:var(--accent-orange,#ff7a2f)}.tv-ro{width:52px;border-left:1px solid var(--border-color,#8884)!important}'
            + '#tv-oda{position:fixed;inset:0;z-index:41000;background:#05070d;color:#fff;display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}.tv-ob{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 8px 8px 16px}.tv-ob b{font-size:17px;min-width:0}.tv-ob button{width:48px;height:48px;flex:none;border:0;border-radius:50%;background:#ffffff1f;color:#fff;font-size:20px;cursor:pointer;transform:none!important}'
            + '.tv-os{position:relative;flex:1;min-height:0;display:grid;place-items:center}.tv-os video{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}.tv-oy{position:relative;width:88px;height:88px;border-radius:50%;border:0;background:#ff7a2f;color:#241003;font-size:34px;cursor:pointer;transform:none!important}.tv-oy[hidden],.tv-yuk[hidden],.tv-soru[hidden]{display:none}.tv-yuk{position:relative;display:grid;gap:12px;justify-items:center;text-align:center;padding:20px;font-weight:800}.tv-yuk button{min-height:48px;padding:0 20px;border:0;border-radius:14px;background:#ff7a2f;color:#241003;font:inherit;cursor:pointer}'
            + '.tv-pr{height:4px;background:#ffffff26}.tv-pr i{display:block;height:100%;width:0;background:#ff7a2f}#tv-oda .tv-soru{position:absolute;inset:64px 0 0;overflow-y:auto;background:#05070df5;padding:24px 18px calc(24px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;justify-content:center;gap:12px;max-width:560px;margin:0 auto}#tv-oda .tv-soru[hidden]{display:none}.tv-soru h2{margin:0 0 6px;font-size:24px;line-height:1.2;color:#fff;text-wrap:balance}.tv-c{min-height:58px;padding:10px 16px;border-radius:16px;border:2px solid #ffffff40;background:#ffffff12;color:#fff!important;font:inherit;font-size:17px;font-weight:800;text-align:left;cursor:pointer;opacity:1!important;transform:none!important}.tv-c.dogru{background:#15803d;border-color:#4ade80}.tv-c.yanlis{border-color:#f87171;background:#7f1d1d}.tv-c.sol{opacity:.45!important}.tv-soru p{margin:4px 0;font-size:16px;line-height:1.4;color:#fff}.tv-soru .tv-dg button{flex:1;min-height:54px;font-size:16px;color:#fff;border-color:#ffffff59}.tv-soru .tv-dg .ana{background:#ff7a2f;color:#241003;border-color:transparent}';
        document.head.appendChild(s);
    }
})();
