/* ================================================================================================
   🎭 SPORCU KARAKTERLERİ (v641, 2026-12-27) — kullanıcı: "yükledikleri fotoğraflara benzeyen karakterler yapabilir misin".
   Fotoğraf BU CİHAZDA incelenir (dagsk-karakter-analiz.js; dışarı hiçbir şey gitmez), ayar çıkar (saç, renk, ten, gözlük, başörtüsü, yüz eni), 3B
   karakter çizilir (dagsk-karakter3b.js). Sonuç tek webp (1200x600: solda duruş, sağda sevinç) → fotolar 'k:grup|ad' (izin 1: çizimdir);
   ayar → kmKalici 'karakter|grup|ad'. Yalnız VELİ İZNİ OLAN fotoğraflar kendiliğinden hazırlanır; ötekiler elle seçilir.
   Kullanan: dagsk-tv-yayin.js (karakter → fotoğraf → hazır karakter).
   ================================================================================================ */
(function () {
    'use strict';
    const SACLAR = [['kisa', 'Kısa'], ['asker', 'Çok kısa'], ['kase', 'Kâküllü'], ['kivir', 'Kıvırcık'], ['dagin', 'Dağınık'], ['uzun', 'Omuza kadar'], ['uzunduz', 'Uzun'], ['at', 'At kuyruğu'], ['topuz', 'Topuz'], ['ortu', 'Başörtüsü']];
    const RENK = ['#15100e', '#2a1912', '#4a2d1c', '#7d5532', '#c99a55', '#8c3f1f', '#8a8a90'], ORTU = ['#16161a', '#4a4d57', '#b8a68c', '#e9e2d6', '#7a2f3a', '#2f4a7a', '#c98a9a'], TEN = ['#f8d3b8', '#f1c0a0', '#e6ab86', '#cf9069', '#a96f4c'], GOZ = [['#6b3f22', 'Kahverengi'], ['#4a7a3a', 'Yeşil'], ['#3f78b5', 'Mavi'], ['#8a6a3a', 'Ela']];
    const T = { is: null, dur: false, son: {}, ac: null, ayar: null, src: '', z: 0, hata: {} };
    const e = (s) => esc(String(s == null ? '' : s)), bol = (k) => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; }, kayit = (k) => { const [g, a] = bol(k); return (turnuvaDB[g] || {})[a] || {}; };
    const cins = (k) => dagCins(...bol(k)), kiz = (k) => cins(k) === 'K', KIZ_SAC = ['uzun', 'uzunduz', 'at', 'topuz', 'ortu'];
    // erkek çocuğa kız saçı ve kirpik kendiliğinden verilmez (kullanıcı: "sınıfta alay konusu oluyor"); eğitmen elle isterse seçer
    const uydur = (k, a) => { const c = cins(k); if (c === 'E') { if (KIZ_SAC.includes(a.sac)) { a.sac = a.sac === 'ortu' ? 'kisa' : 'dagin'; if (!RENK.includes(a.sacRenk)) a.sacRenk = RENK[1]; } a.kirpik = 0; } else if (c === 'K') { if (['kisa', 'asker', 'dagin'].includes(a.sac)) a.sac = 'at'; a.kirpik = 1; } return a; };
    function yas(k) { let y = null; try { y = +yasHesapla(kayit(k)); } catch (x) { } if (!(y > 3 && y < 90)) y = { minikler: 7, kucukler: 9, yildizlar: 13, buyukler: 17 }[bol(k)[0]] || 10; return Math.max(.08, Math.min(1, (y - 6) / 10)); }
    const varsayilan = (k) => ({ sac: kiz(k) ? 'at' : 'kisa', sacRenk: '#2a1912', ten: TEN[1], goz: GOZ[0][0], gozluk: 0, kirpik: kiz(k) ? 1 : 0, yuzEn: 1 });
    const ayarAl = (k) => { const a = window.kmKalici && kmKalici.al('karakter', k); return a && a.v ? Object.assign({}, varsayilan(k), a.v) : null; };
    const liste = () => { const l = []; ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((g) => { const a = typeof ksAktifSporcular === 'function' ? ksAktifSporcular(g) : Object.keys(turnuvaDB[g] || {}); a.forEach((ad) => l.push(g + '|' + ad)); }); return l; };
    const hazirMi = (k) => !!fotoSrc('k:' + k, false), resim = (s) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('Fotoğraf açılamadı')); i.src = s; });
    const motor = () => dagskEkYukle('dagsk-karakter3b.js?v=1').then(() => dagskKarakter3b());
    async function ciz(k, a, n) { const M = await motor(); return M.ciz(Object.assign({}, a, { yas: yas(k), sag: 0 }), n); }
    async function fotodan(k) { // → {ayar, bulundu}
        await dagskEkYukle('dagsk-karakter-analiz.js?v=1'); const s = fotoSrc('s:' + k, false); if (!s) return { ayar: varsayilan(k), bulundu: false };
        const r = await kaAnaliz(await resim(s), { kiz: kiz(k) }); return { ayar: uydur(k, Object.assign(varsayilan(k), r.ayar || {})), bulundu: r.bulundu };
    }
    async function kaydet(k, a, src) { await fotoKaydet('k:' + k, { veri: src, izin: 1 }); kmKalici.yaz('karakter', { [k]: { v: a } }); }

    async function hepsi() {
        if (T.is) { T.dur = true; return; }
        const l = liste().filter((k) => !hazirMi(k) && fotoSrc('s:' + k, false)); if (!l.length) return;
        T.is = { n: l.length, i: 0, gor: [] }; T.dur = false; sayfa();
        for (const k of l) {
            if (T.dur || !document.querySelector('.krk')) break; T.is.ad = bol(k)[1]; ilerle();
            if (!cins(k)) { T.hata[k] = 'Kız mı, erkek mi? Dokun, seç'; T.is.i++; kutuYenile(k); continue; }
            try { const r = await fotodan(k); if (!r.bulundu) { T.hata[k] = 'Yüz görünmüyor, sen seç'; } else { const s = await ciz(k, r.ayar); await kaydet(k, r.ayar, s); delete T.hata[k]; } }
            catch (x) { if (/oturum|failed to fetch|import/i.test(x.message)) { T.is = null; sayfa(); showToast('Durdu: ' + (/oturum/.test(x.message) ? x.message : 'internet bağlantısını kontrol et'), 'error'); return; } T.hata[k] = 'Olmadı, dokunup dene'; }
            if (T.is) T.is.i++; kutuYenile(k); ilerle();
        }
        const biten = T.is ? T.is.i : 0; T.is = null; sayfa(); if (biten) showToast(biten + ' fotoğrafa bakıldı. Benzemeyene dokun, düzelt.', 'success');
    }
    function ilerle() { const b = document.getElementById('krk-is'); if (b && T.is) { b.querySelector('i').style.width = T.is.i / T.is.n * 100 + '%'; b.querySelector('span').textContent = T.is.i + ' / ' + T.is.n + ' · ' + T.is.ad + ' hazırlanıyor'; } }
    const yuz = (k) => { const c = fotoSrc('k:' + k, false), f = fotoSrc('s:' + k, false); return c ? '<span class="krk-r" style="background-image:url(\'' + c + '\')"></span>' : f ? '<span class="krk-r f" style="background-image:url(\'' + f + '\')"></span>' : '<span class="krk-r b">' + e(bol(k)[1].split(/\s+/).map((x) => x[0]).slice(0, 2).join('')) + '</span>'; };
    const kutu = (k) => '<button type="button" class="krk-k' + (hazirMi(k) ? ' var' : '') + '" data-k="' + e(k) + '" onclick="krkAc(this.dataset.k)">' + yuz(k) + '<b>' + e(yzAd(k)) + '</b>' + (!cins(k) ? '<small class="sor">Kız mı, erkek mi?</small>' : T.hata[k] && !hazirMi(k) ? '<small>' + T.hata[k] + '</small>' : '') + '</button>';
    const yzAd = (k) => { const p = bol(k)[1].trim().split(/\s+/); return p.length > 1 ? p.slice(0, -1).join(' ') + ' ' + p[p.length - 1][0] + '.' : p[0]; };
    function kutuYenile(k) { const b = [...document.querySelectorAll('.krk-k')].find((x) => x.dataset.k === k); if (b) b.outerHTML = kutu(k); }
    function sayfa() {
        const el = document.getElementById('km-icerik'); if (!el || _kmAktifSekme !== 'karakter') return; css();
        const l = liste(), hz = l.filter(hazirMi).length, bek = l.filter((k) => !hazirMi(k) && fotoSrc('s:' + k, false)).length, GA = { minikler: 'Minikler', kucukler: 'Küçükler', yildizlar: 'Yıldızlar', buyukler: 'Büyükler' };
        el.innerHTML = '<div class="krk"><div class="krk-ust"><div><h2>Sporcu karakterleri</h2><p>' + hz + ' / ' + l.length + ' hazır. Yarışma yayınında fotoğraf yerine bunlar görünür.</p></div>'
            + (T.is ? '<button type="button" class="krk-ana" onclick="krkHepsi()">Durdur</button>' : bek ? '<button type="button" class="krk-ana" onclick="krkHepsi()">Fotoğraflardan hazırla (' + bek + ')</button>' : '') + '</div>'
            + (T.is ? '<div class="krk-is" id="krk-is"><em><i></i></em><span></span></div>' : '<p class="krk-not">Yalnız veli izni olan fotoğraflar kullanılır, fotoğraf bu cihazdan çıkmaz. Karakteri değiştirmek için çocuğa dokun: kız ya da erkek, saç, renk ve oyunlardaki karakteri.</p>')
            + ['minikler', 'kucukler', 'yildizlar', 'buyukler'].map((g) => { const x = l.filter((k) => bol(k)[0] === g); return x.length ? '<h3>' + GA[g] + '</h3><div class="krk-l">' + x.map(kutu).join('') + '</div>' : ''; }).join('') + '</div>'; ilerle();
    }
    // ---- düzeltme penceresi
    async function ac(k) {
        T.ac = k; T.ayar = ayarAl(k); T.src = T.ayar ? fotoSrc('k:' + k, false) : ''; let p = document.getElementById('krk-p'); if (!p) { p = document.createElement('div'); p.id = 'krk-p'; document.body.appendChild(p); p.addEventListener('click', (x) => { if (x.target === p) kapat(); }); }
        if (T.ayar) { pencere(); return; } T.ayar = varsayilan(k); pencere(true);
        if (fotoSrc('s:' + k, false)) { try { const r = await fotodan(k); if (T.ac !== k) return; T.ayar = r.ayar; T.not = r.bulundu ? '' : 'Bu fotoğrafta yüz tam görünmüyor. Aşağıdan seç.'; } catch (x) { T.not = 'Fotoğrafa bakılamadı, aşağıdan seç.'; } } else T.not = 'İzinli fotoğrafı yok. Aşağıdan seç.';
        if (T.ac === k) { T.degis = true; pencere(); yenile(); }
    }
    function kapat() { T.ac = null; T.not = ''; T.degis = false; const p = document.getElementById('krk-p'); if (p) p.remove(); }
    async function yenile() { const k = T.ac, z = ++T.z, r = document.getElementById('krk-on'); if (r) r.classList.add('bek'); try { const s = await ciz(k, T.ayar); if (z !== T.z || T.ac !== k) return; T.src = s; } catch (x) { T.not = 'Karakter çizilemedi. Bu cihazın ekran kartı desteklemiyor olabilir.'; } if (T.ac === k) pencere(); }
    function pencere(bekle) {
        const p = document.getElementById('krk-p'), k = T.ac, a = T.ayar, f = fotoSrc('s:' + k, false); if (!p) return; const kay = p.querySelector('.krk-pk'), st = kay ? kay.scrollTop : 0;
        const cip = (l, al) => '<div class="krk-c">' + l.map((x) => '<button type="button" aria-pressed="' + (a[al] === x[0]) + '" onclick="krkSec(\'' + al + '\',\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>', nok = (l, al, ad) => '<div class="krk-c">' + l.map((x, i) => '<button type="button" class="nk" style="background:' + x + '" aria-label="' + ad + ' ' + (i + 1) + '" aria-pressed="' + (a[al] === x) + '" onclick="krkSec(\'' + al + '\',\'' + x + '\')"></button>').join('') + '</div>';
        p.innerHTML = '<div class="krk-pk" role="dialog" aria-modal="true" aria-label="' + e(bol(k)[1]) + ' karakteri"><div class="krk-on' + (T.src ? '' : ' bek') + '" id="krk-on">' + (T.src ? '<span style="background-image:url(\'' + T.src + '\')"></span>' : '<em>Hazırlanıyor</em>') + (f ? '<img src="' + e(f) + '" alt="Fotoğrafı">' : '') + '</div><div class="krk-s"><h2>' + e(bol(k)[1]) + '</h2>' + (T.not ? '<p>' + T.not + '</p>' : '')
            + '<div class="krk-c ce">' + [['E', 'Erkek'], ['K', 'Kız']].map((x) => '<button type="button" aria-pressed="' + (cins(k) === x[0]) + '" onclick="krkCins(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>' + (cins(k) ? '' : '<p>Önce kız mı, erkek mi seç.</p>')
            + '<div class="krk-oy"><img src="' + oyKar(k).src + '" alt=""><span>Oyunlardaki karakteri<b>' + e(oyKar(k).ad) + '</b></span><button type="button" onclick="krkOyun()">Değiştir</button></div>'
            + (bekle ? '<p>Fotoğrafına bakılıyor…</p>' : '<h4>Saç</h4>' + cip(SACLAR, 'sac') + '<h4>' + (a.sac === 'ortu' ? 'Örtü rengi' : 'Saç rengi') + '</h4>' + nok(a.sac === 'ortu' ? ORTU : RENK, 'sacRenk', 'Renk') + '<h4>Ten</h4>' + nok(TEN, 'ten', 'Ten') + '<h4>Göz</h4>' + cip(GOZ, 'goz')
                + '<div class="krk-c"><button type="button" aria-pressed="' + !!a.gozluk + '" onclick="krkSec(\'gozluk\')">Gözlüklü</button><button type="button" aria-pressed="' + !!a.kirpik + '" onclick="krkSec(\'kirpik\')">Kirpikli</button></div>')
            + '<div class="krk-b"><button type="button" onclick="krkKapat()">Vazgeç</button><button type="button" class="krk-ana" id="krk-kay" onclick="krkKaydet()"' + (T.src && T.degis && cins(k) ? '' : ' disabled') + '>Kaydet</button></div></div></div>';
        p.querySelector('.krk-pk').scrollTop = st;
    }
    window.krkSec = (al, v) => { const a = T.ayar; if (al === 'gozluk' || al === 'kirpik') a[al] = a[al] ? 0 : 1; else a[al] = v; if (al === 'sac') { if (v === 'ortu' && !ORTU.includes(a.sacRenk)) a.sacRenk = ORTU[0]; if (v !== 'ortu' && ORTU.includes(a.sacRenk)) a.sacRenk = RENK[1]; } T.degis = true; pencere(); yenile(); };
    window.krkKaydet = async () => { const k = T.ac, b = document.getElementById('krk-kay'); if (!T.src || !/^data:/.test(T.src)) return; b.disabled = true; b.textContent = 'Kaydediliyor'; try { await kaydet(k, T.ayar, T.src); kapat(); sayfa(); showToast('Karakter kaydedildi', 'success'); } catch (x) { b.disabled = false; b.textContent = 'Kaydet'; showToast('Kaydedilemedi: ' + x.message, 'error'); } };
    const oyKar = (k) => { const [g, ad] = bol(k); return kmOyunKarakterBilgi(kmOyunHayvanKarakterAta({ g, ad })); };
    window.krkCins = (c) => { const k = T.ac; if (!k || cins(k) === c) return; dagCinsYaz(...bol(k), c).then(() => { if (T.ac !== k) return; uydur(k, T.ayar); T.degis = true; delete T.hata[k]; pencere(); yenile(); kutuYenile(k); }); };
    window.krkOyun = (no) => {
        const k = T.ac, p = document.getElementById('krk-p'); if (!k || !p) return; if (no) { dagOyunKarYaz(...bol(k), no).then(() => { if (T.ac === k) pencere(); showToast(yzAd(k) + ' oyunlarda artık ' + kmOyunKarakterBilgi(no).ad, 'success'); }); return; }
        const m = oyKar(k).no; p.innerHTML = '<div class="krk-pk tek" role="dialog" aria-modal="true" aria-label="Oyun karakteri seç"><div class="krk-s"><div class="krk-ob"><h2>' + e(yzAd(k)) + ': oyun karakteri</h2><button type="button" onclick="krkOyunGeri()">Geri</button></div>' + KM_OYUN_KARAKTER_GRUPLAR.map((gr) => { const l = KM_OYUN_KARAKTERLER.filter((x) => kmOyunKarakterGrup(x) === gr[0] && kmOyunFigurUygun(x.no, cins(k))); return l.length ? '<h4>' + gr[1] + '</h4><div class="krk-og">' + l.map((x) => '<button type="button" data-no="' + x.no + '" aria-pressed="' + (x.no === m) + '" onclick="krkOyun(' + x.no + ')"><img src="' + x.src + '" alt="" loading="lazy"><span>' + e(x.ad) + '</span></button>').join('') + '</div>' : ''; }).join('') + '</div></div>';
    };
    window.krkOyunGeri = () => pencere(); window.krkKapat = kapat; window.krkAc = ac; window.krkHepsi = hepsi;
    window.krkGiris = function () { const el = document.getElementById('km-icerik'); if (el) el.innerHTML = '<div style="padding:30px;text-align:center;color:var(--text-muted)">Yükleniyor…</div>'; Promise.all([dagskEkYukle('dagsk-km-kalici.js?v=1'), fotoListeCek(true)]).then(sayfa).catch(sayfa); };
    function css() {
        if (document.getElementById('krk-css')) return; const s = document.createElement('style'); s.id = 'krk-css';
        s.textContent = '.krk{display:flex;flex-direction:column;gap:12px;color:var(--text-main);padding-bottom:30px}.krk h2,#krk-p h2{margin:0;font-size:24px}.krk h3{margin:10px 0 0;font-size:17px}.krk p{margin:4px 0 0;font-size:15px;color:var(--text-muted)}.krk-ust{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}'
            + '.krk-ana{min-height:52px;padding:0 22px;border:0;border-radius:10px;background:#0b5fc0!important;color:#fff!important;font:800 17px/1.2 inherit;font-weight:800;font-size:17px;cursor:pointer}.krk-ana:disabled{opacity:.45;cursor:default}'
            + '.krk-is em{display:block;height:10px;border-radius:5px;background:color-mix(in srgb,var(--text-main) 14%,transparent);overflow:hidden}.krk-is i{display:block;height:100%;width:0;background:#0b5fc0;transition:width .3s}.krk-is span{display:block;margin-top:6px;font-size:15px}'
            + '.krk-l{display:grid;grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:8px}.krk-k{display:flex;flex-direction:column;padding:0;border:0;border-radius:10px;overflow:hidden;background:color-mix(in srgb,var(--text-main) 8%,var(--bg-main));color:var(--text-main);font:inherit;cursor:pointer;text-align:center}.krk-k b{font-size:14px;padding:8px 4px;line-height:1.2}.krk-k small{font-size:12.5px;padding:0 4px 8px;color:var(--text-muted)}'
            + '.krk-r{display:grid;place-items:center;width:100%;aspect-ratio:1;background:#1573c4 16.6% 8%/400% 200% no-repeat;font-size:30px;font-weight:800;color:#fff}.krk-r.f{background-size:cover;background-position:center 20%;filter:grayscale(1);opacity:.55}.krk-r.b{background:color-mix(in srgb,var(--text-main) 16%,var(--bg-main));color:var(--text-muted)}'
            + '#krk-p{position:fixed;inset:0;z-index:32000;background:rgba(6,14,30,.72);display:grid;place-items:center;padding:12px}.krk-pk{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);width:min(940px,100%);max-height:100%;overflow:auto;background:#fff;color:#0d1524;border-radius:14px}.krk-on{position:relative;background:#1573c4;min-height:330px;display:grid;place-items:center;overflow:hidden}.krk-on span{position:absolute;left:0;right:0;bottom:0;margin:auto;width:100%;aspect-ratio:1;background:0 0/200% 100% no-repeat}.krk-on.bek span{opacity:.45}.krk-on em{font-style:normal;font-weight:800;color:#fff;font-size:18px}.krk-on img{position:absolute;left:12px;top:12px;width:92px;height:116px;object-fit:cover;border:3px solid #fff}'
            + '.krk-s{padding:20px;display:flex;flex-direction:column;gap:8px}.krk-s h2{color:#0d1524}.krk-s p{margin:0;color:#48536a;font-size:15px}.krk-s h4{margin:6px 0 0;font-size:15px;color:#0d1524}.krk-c{display:flex;flex-wrap:wrap;gap:6px}.krk-c button,.krk-b button{min-height:44px;padding:0 14px;border:0;border-radius:8px;background:#e8ecf3;color:#0d1524;font:inherit;font-weight:700;font-size:15px;cursor:pointer}.krk-c button[aria-pressed=true]{background:#0b5fc0;color:#fff}.krk-c .nk{width:44px;padding:0;border-radius:50%}.krk-c .nk[aria-pressed=true]{box-shadow:0 0 0 3px #fff,0 0 0 7px #0b5fc0!important}.krk-b{display:flex;gap:8px;margin-top:10px}.krk-b .krk-ana{flex:1;min-height:52px}#krk-p button:focus-visible,.krk button:focus-visible{outline:3px solid #e2231a;outline-offset:2px}'
            + '.krk-k small.sor{color:color-mix(in srgb,#ff8a00 65%,var(--text-main));font-weight:700}.krk-c.ce button{flex:1;min-height:48px}.krk-oy{display:flex;align-items:center;gap:12px;padding:8px 10px;border-radius:10px;background:#eef2f8}.krk-oy img{width:52px;height:52px;object-fit:contain}.krk-oy span{flex:1;font-size:14px;color:#48536a}.krk-oy b{display:block;font-size:17px;color:#0d1524}.krk-oy button,.krk-ob button{min-height:44px;padding:0 16px;border:0;border-radius:8px;background:#0b5fc0;color:#fff;font:inherit;font-weight:700;cursor:pointer}'
            + '.krk-pk.tek{grid-template-columns:minmax(0,1fr)}.krk-ob{display:flex;justify-content:space-between;align-items:center;gap:10px;position:sticky;top:0;background:#fff;padding:6px 0;z-index:1}.krk-og{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}.krk-og button{display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 4px;border:0;border-radius:10px;background:#eef2f8;color:#0d1524;font:inherit;font-size:13px;font-weight:700;cursor:pointer}.krk-og button[aria-pressed=true]{background:#0b5fc0;color:#fff}.krk-og img{width:80px;height:80px;object-fit:contain}'
            + '@media(max-width:700px){.krk-pk{grid-template-columns:minmax(0,1fr)}.krk-on{min-height:0;height:230px}.krk-on span{width:230px}.krk-on img{width:64px;height:82px}.krk-b{position:sticky;bottom:0;background:#fff;padding:8px 0}}';
        document.head.appendChild(s);
    }
    window.addEventListener('dag-foto', () => { if (!T.is && !T.ac && document.querySelector('.krk')) sayfa(); });
})();
