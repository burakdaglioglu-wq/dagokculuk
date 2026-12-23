/* ================================================================================================
   🔄 KONDİSYON İSTASYONU (v625, 2026-12-23) — ki*. Karışık Sınıf › Tüm araçlar › Ders.
   Kullanıcı: "bunu okçuluk alanına da taşıyalım; 17.30 dersinin 25 dakikası kondisyon, istasyon şeklinde; yoklamaya göre istasyonu
   oluştur; saniye bitince istasyondaki sporcular bir kayarak yer değiştirir."
   ------------------------------------------------------------------------------------------------
   • Kimler: _kmListe + yoklama (yokDurum). Biri bile "geldi" işaretliyse yalnız gelenler; hiç işaret yoksa derstekilerin hepsi. "gelmedi" hiç girmez,
     eğitmen girmez. Geç gelen: ders sürerken 👥 Gruplar düğmesinde (+1) görünür, açılınca en küçük gruba eklenir.
   • Gruplar YAŞA GÖRE kurulur (benzer yaşlar birlikte): her grup, geldiği istasyonda hareketin KENDİ seviyesindeki basamağını görür (OZP_Z, özel ders
     programıyla aynı hareketler ve çizimler). Adına dokun → başka gruba dokun = taşı.
   • Aletli ağırlık (dumbbell, kettlebell) yalnız sınıftaki HERKES 13+ ise; bar, barfiks ve mesafe koşusu istasyonda yok.
   • Süre: toplam dakikaya göre tur ve çalışma saniyesi hesaplanır (kiSigdir), elle değiştirilebilir. Adımlar: ısınma → yerini bul → (çalış → geçiş)×istasyon
     → su molası → … → soğuma → bitti. Kayma sayısı = biten çalışma adımı sayısı; grup g, istasyon (g + kayma) % S.
   • Sporcu kaydına HİÇBİR ŞEY yazmaz. Yarım kalan ders cihazda ('dag_ki_ders_<konum>'), ayarlar 'dag_ki_ayar'. Bilgisayar uyursa süre akmaz.
   ================================================================================================ */
(function () {
    'use strict';
    if (window.kiAc) return;
    /*KI_SES*/const KI_SES = {
        "isinma": ["Isınmayla başlıyoruz. Yavaş yavaş hızlanalım."],
        "yer": ["Herkes istasyonuna geçsin. Rengini bul, yerini al."],
        "gec": ["Süre bitti! Herkes bir sonraki istasyona.", "Dur! Şimdi bir sonraki istasyona geç.", "Güzel çalıştınız! Yer değiştiriyoruz."],
        "moral": ["Nefesini tutma, al ve ver.", "Acele yok, doğru yap yeter.", "Arkadaşına destek ol, birlikte daha kolay!", "Çok iyi gidiyorsunuz, bırakma!"],
        "mola": ["Su molası! Derin nefes alın, bir sonraki istasyona geçin."],
        "sontur": ["Son tur! Tekniğini bozmadan devam."],
        "soguma": ["İstasyonlar bitti, harikasınız! Şimdi soğuma, nefesi yavaşlatalım."],
        "bitti": ["Bugünkü kondisyon tamam. Hepinizin eline sağlık!"]
    };/*KI_SES_SON*/
    const SES_V = 1;
    const RENK = [['Kırmızı', '#EF4444', '#fff'], ['Mavi', '#3B82F6', '#fff'], ['Sarı', '#FACC15', '#1a1400'], ['Yeşil', '#22C55E', '#04240f'], ['Mor', '#A855F7', '#fff'], ['Turuncu', '#FB923C', '#241000'], ['Pembe', '#F472B6', '#2b0618'], ['Turkuaz', '#22D3EE', '#03262c']];
    const ALET = { bant: ['🎗️', 'Direnç bandı'], kutu: ['📦', 'Sağlam kutu'], trx: ['🪢', 'TRX'], ip: ['➰', 'Atlama ipi'], halat: ['🌊', 'Halat'], kurek: ['🚣', 'Kürek makinesi'], kb: ['🔔', 'Kettlebell'], db: ['🏋️', 'Dumbbell'], disk: ['🧘', 'Denge diski'], top: ['🎾', 'Top'] };
    const FIG_ALET = { sandalye: 'kutu', yuksek: 'kutu', bulgar: 'kutu', tekOturus: 'kutu', kutuSicra: 'kutu', sinavAyak: 'kutu', bantCek: 'bant', bantIt: 'bant', bantIndir: 'bant', bantYan: 'bant', okCek: 'bant', trxIt: 'trx', trxDiz: 'trx', trxHamle: 'trx', aski: 'trx', askiYatay: 'trx', ipAtla: 'ip', dalga: 'halat', dalgaCift: 'halat', dalgaSquat: 'halat', kurek: 'kurek', kbKaldir: 'kb', kbSavur: 'kb', kbTek: 'kb', goblet: 'db', row: 'db', press: 'db', disk: 'disk', topYakala: 'top' };
    // istasyon havuzu · t: çalıştırdığı bölge · en: istasyonda kullanılacak en üst basamak · yas: herkes bu yaşta olmalı · tek: makine tek
    const H = {
        okcu: { ad: 'Yay çekişi', t: 'ust', b: [['Bantla yay çekişi', 's', 0, ['Ön kol düz, omuz aşağıda', 'Bandı çene altına çek', '2 say, yavaş bırak'], 'okCek', 0, 1]] },
        sinav: { t: 'ust' }, cekis: { t: 'ust', en: 3 }, bant: { t: 'ust' }, press: { t: 'ust', yas: 13 }, row: { t: 'ust', yas: 13 },
        squat: { t: 'bacak' }, hamle: { t: 'bacak' }, sicra: { t: 'bacak', en: 3 }, goblet: { t: 'bacak', yas: 13 }, kb: { t: 'bacak', yas: 13 },
        plank: { t: 'govde' }, kopru: { t: 'govde' }, denge: { t: 'denge' }, kalp: { t: 'kalp' }, halat: { t: 'kalp' }, kurek: { t: 'kalp', en: 1, tek: 1 }
    };
    // yan yana istasyonlar aynı bölgeyi yormasın (son → ilk de)
    const SIRA = { 3: ['ust', 'bacak', 'govde'], 4: ['ust', 'bacak', 'govde', 'kalp'], 5: ['ust', 'bacak', 'govde', 'denge', 'kalp'], 6: ['ust', 'bacak', 'govde', 'kalp', 'ust', 'denge'], 7: ['ust', 'bacak', 'govde', 'kalp', 'ust', 'bacak', 'denge'], 8: ['ust', 'bacak', 'govde', 'kalp', 'ust', 'bacak', 'denge', 'kalp'] };
    const MOLA = 60, YER = 15, ORTAK = ['toast', 'onay-modal', 'seri-tamamlandi-modal', 'islem-yukleniyor-overlay', 'buyuk-hata']; // tam ekranda app.js bunları #ki içine taşır; ekran yeniden çizilirken/kapanırken kaybolmasınlar
    let K = null, _saat = null, _raf = 0, _uyan = null, _ctx = null, _sonVurus = null, _silikT = 0;

    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ic = () => document.getElementById('ki-ic');
    const oku = (k) => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
    const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } };
    const dersAnahtar = () => 'dag_ki_ders_' + (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum || 'varsayilan');
    const kirp = (v, a, b) => Math.max(a, Math.min(b, v));
    const sureYazi = (n) => n >= 60 ? Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0') : String(n);
    const anahtar = (k) => k.g + '|' + k.ad, ayir = (k) => { const i = k.indexOf('|'); return [k.slice(0, i), k.slice(i + 1)]; };
    const yas = (k) => { const [g, ad] = ayir(k); return (typeof kmSporcuYasi === 'function' && kmSporcuYasi(g, ad)) || null; };
    const buyukHarf = (w) => w.toLocaleLowerCase('tr-TR').replace(/^./, (c) => c.toLocaleUpperCase('tr-TR'));

    /* ---------------- kimler ---------------- */
    const yokDurum = (k) => { const y = (otomatikYoklamaDB[bugunISO()] || {})[k.ad]; return !y || y.grup !== k.g ? null : y.geldi === false ? 'gelmedi' : 'geldi'; }; // ksYok ile aynı kural
    function yoklama() {
        const l = (typeof _kmListe !== 'undefined' ? _kmListe : []).filter((k) => turnuvaDB[k.g] && turnuvaDB[k.g][k.ad] && !(typeof kisiTuru === 'function' && kisiTuru(k.g, k.ad) === 'egitmen'));
        const geldi = [], bos = []; l.forEach((k) => { const y = yokDurum(k); if (y === 'geldi') geldi.push(anahtar(k)); else if (!y) bos.push(anahtar(k)); });
        return { geldi, bos };
    }
    function gelenler() { const y = yoklama(); return (!y.geldi.length || (K && K.bosKat) ? y.geldi.concat(y.bos) : y.geldi).filter((k) => !K || K.cikan.indexOf(k) < 0); }
    function adlar() { // ilk ad; aynı ad varsa soyadının ilk harfi
        const o = {}, say = {}, t = [].concat(...K.grup); t.forEach((k) => { const f = ayir(k)[1].trim().split(/\s+/)[0]; const a = f.toLocaleLowerCase('tr-TR'); say[a] = (say[a] || 0) + 1; });
        t.forEach((k) => { const p = ayir(k)[1].trim().split(/\s+/), a = p[0].toLocaleLowerCase('tr-TR'); o[k] = buyukHarf(p[0]) + (say[a] > 1 && p.length > 1 ? ' ' + p[p.length - 1].charAt(0).toLocaleUpperCase('tr-TR') + '.' : ''); }); return o;
    }
    function grupla() {
        const l = gelenler(), S = K.S; if (K.karisik) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } } else l.sort((a, b) => (yas(a) || 11) - (yas(b) || 11) || a.localeCompare(b, 'tr'));
        K.grup = []; let i = 0; for (let g = 0; g < S; g++) { const n = Math.floor(l.length / S) + (g < l.length % S ? 1 : 0); K.grup.push(l.slice(i, i + n)); i += n; }
    }
    function yeniGelen() { const var_ = new Set([].concat(...K.grup)); return gelenler().filter((k) => !var_.has(k)); }
    function esle() { // yoklama değiştiyse: gelmeyen çıkar, geç gelen en küçük gruba
        const v = new Set(gelenler()); K.grup = K.grup.map((g) => g.filter((k) => v.has(k)));
        yeniGelen().forEach((k) => { let e = 0; K.grup.forEach((g, i) => { if (g.length < K.grup[e].length) e = i; }); K.grup[e].push(k); });
    }
    const grupSeviye = (g) => { const y = (K.grup[g] || []).map((k) => yas(k) || 10), m = y.length ? Math.min(...y) : 11; return kirp((m < 9 ? 0 : m < 12 ? 1 : m < 15 ? 2 : 3) + K.zor, 0, 4); };
    const herkes13 = () => { const l = [].concat(...K.grup); return l.length > 0 && l.every((k) => (yas(k) || 0) >= 13); };

    /* ---------------- hareketler ---------------- */
    const zincir = (id) => H[id].b || OZP_Z[id].b;
    function hareket(id, sv) { // seviyeye uyan, aleti salonda olan en üst basamak
        const b = zincir(id), en = Math.min(b.length - 1, H[id].en == null ? 99 : H[id].en); let i = Math.min(en, H[id].b ? 0 : ozpSvB(id, sv));
        const olur = (x) => { const a = FIG_ALET[x[4]]; return !a || K.alet[a] !== false; };
        for (let j = i; j >= 0; j--) if (olur(b[j])) return { ad: b[j][0], ipucu: b[j][3], fig: b[j][4], y: !!b[j][6], alet: FIG_ALET[b[j][4]] };
        return null;
    }
    function uygun(id) { return (!H[id].yas || herkes13()) && !!hareket(id, 0) && !!hareket(id, 4); }
    function istasyonSec() {
        const S = K.S, gun = Math.floor(new Date(bugunISO() + 'T12:00:00') / 864e5), kisi = Math.max(...K.grup.map((g) => g.length), 1), l = [];
        SIRA[S].forEach((t, n) => {
            let a = Object.keys(H).filter((id) => H[id].t === t && l.indexOf(id) < 0 && uygun(id) && !(H[id].tek && kisi > 1)); if (!a.length) a = Object.keys(H).filter((id) => l.indexOf(id) < 0 && uygun(id) && H[id].t !== H[l[l.length - 1] || 'okcu'].t);
            l.push(n === 0 && a.indexOf('okcu') >= 0 ? 'okcu' : a[(gun + n) % a.length]); // her gün başka seçim; ilk istasyon okçuluğa özel
        });
        K.ist = l;
    }
    function istDegis(n) { const l = Object.keys(H).filter((id) => uygun(id) && (id === K.ist[n] || K.ist.indexOf(id) < 0)), i = l.indexOf(K.ist[n]); K.ist[n] = l[(i + 1) % l.length]; kurCiz(); }
    function istOnar() { K.ist = K.ist.slice(0, K.S); if (K.ist.length !== K.S || K.ist.some((id) => !H[id] || !uygun(id))) istasyonSec(); }

    /* ---------------- süre ---------------- */
    const isinma = () => OZP_ISIN.slice(0, 4), topla = (l) => l.reduce((s, x) => s + x[1], 0);
    function dersSn() { return (K.isin ? topla(isinma()) + topla(OZP_SOGU) : 0) + YER + K.tur * (K.S * K.is + (K.S - 1) * K.gecis) + (K.tur - 1) * MOLA; }
    function sigdir() { // toplam dakikaya sığan tur + çalışma süresi (hedef: küçüklerde 35, büyüklerde 40 sn)
        const bos = K.toplam * 60 - (K.isin ? topla(isinma()) + topla(OZP_SOGU) : 0) - YER, sv = K.grup.reduce((s, g, i) => s + grupSeviye(i), 0) / K.S, hedef = sv < 1.5 ? 35 : 40; let en = null;
        for (let t = 1; t <= 6; t++) { const is = Math.floor((bos - (t - 1) * MOLA - t * (K.S - 1) * K.gecis) / (t * K.S) / 5) * 5; if (is < 20) break; const v = Math.min(is, 60), f = Math.abs(v - hedef) + (is > 60 ? 100 : 0); if (!en || f < en.f) en = { t, is: v, f }; }
        K.tur = en ? en.t : 1; K.is = en ? en.is : 20;
    }
    function otoS() { const n = gelenler().length; return n <= 12 ? kirp(Math.ceil(n / 2), 4, 6) : kirp(Math.ceil(n / 3), 5, 8); }
    function adimlar() {
        const a = []; if (K.isin) isinma().forEach((x) => a.push({ t: 'isin', ad: x[0], sn: x[1], fig: x[2], ipucu: x[3] }));
        a.push({ t: 'yer', sn: YER, tur: 1 });
        for (let t = 1; t <= K.tur; t++) for (let s = 0; s < K.S; s++) { a.push({ t: 'is', sn: K.is, tur: t, n: s }); if (s < K.S - 1) a.push({ t: 'gec', sn: K.gecis, tur: t }); else if (t < K.tur) a.push({ t: 'mola', sn: MOLA, tur: t + 1 }); }
        if (K.isin) OZP_SOGU.forEach((x) => a.push({ t: 'sogu', ad: x[0], sn: x[1], fig: x[2], ipucu: x[3] })); a.push({ t: 'bitti', sn: 0 }); return a;
    }
    const kayma = (i) => K.ad.slice(0, i).filter((x) => x.t === 'is').length;
    const grupYeri = (ist, i) => ((ist - kayma(i)) % K.S + K.S) % K.S; // bu istasyondaki grup

    /* ---------------- ses ---------------- */
    function bip(fr, sn, ses, gec) { if (K && K.sessiz) return; try { _ctx = _ctx || new (window.AudioContext || window.webkitAudioContext)(); if (_ctx.state === 'suspended') _ctx.resume(); const o = _ctx.createOscillator(), g = _ctx.createGain(), t = _ctx.currentTime + (gec || 0); o.type = 'square'; o.frequency.value = fr; g.gain.setValueAtTime(ses, t); g.gain.setValueAtTime(ses, t + sn - .03); g.gain.linearRampToValueAtTime(0, t + sn); o.connect(g); g.connect(_ctx.destination); o.start(t); o.stop(t + sn); } catch (e) { } }
    const duduk = (n) => { for (let i = 0; i < n; i++) { bip(2100, .28, .11, i * .42); bip(2240, .28, .09, i * .42); } };
    function soyle(k) { if (!K || K.sessiz) return; const l = KI_SES[k]; K.soz = K.soz || {}; const j = (K.soz[k] = (K.soz[k] == null ? -1 : K.soz[k]) + 1) % l.length; try { const a = new Audio('/ses/istasyon/' + k + '-' + j + '.mp3?v=' + SES_V); const p = a.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }

    /* ---------------- sayaç ---------------- */
    const sakla = () => { if (!K || !K.ad) return; yaz(dersAnahtar(), Object.assign({}, K, { kalan: kalanMs() })); };
    const kalanMs = () => K.calis ? Math.max(0, K.bitis - Date.now()) : K.kalan;
    function git(i, sessizce) {
        const eski = K.i; K.i = kirp(i, 0, K.ad.length - 1); const a = K.ad[K.i]; K.kalan = a.sn * 1000; K.bitis = Date.now() + K.kalan; _sonVurus = null; K.yari = false;
        if (a.t === 'bitti') { K.calis = false; K.bittiMi = true; }
        if (!sessizce) {
            if (a.t === 'is') duduk(1); else if (a.t !== 'isin' && a.t !== 'sogu') duduk(2);
            if (a.t === 'isin' && K.i === 0) soyle('isinma'); else if (a.t === 'yer') soyle('yer'); else if (a.t === 'gec') soyle('gec'); else if (a.t === 'mola') soyle('mola'); else if (a.t === 'bitti') soyle('bitti');
            else if (a.t === 'sogu' && (K.ad[K.i - 1] || {}).t === 'is') soyle('soguma'); else if (a.t === 'is' && a.n === 0 && a.tur === K.tur && K.tur > 1) setTimeout(() => soyle('sontur'), 900);
        }
        sakla(); dersCiz(eski);
    }
    function tik() {
        if (!K || !K.ad || K.duzen) return; const s = Date.now(); if (K.calis && _silikT && s - _silikT > 4000) K.bitis += s - _silikT; _silikT = s; // bilgisayar uyuduysa süre akmasın
        if (K.calis) {
            const a = K.ad[K.i], k = Math.ceil(kalanMs() / 1000);
            if (kalanMs() <= 0) return git(K.i + 1);
            if (k <= 3 && k !== _sonVurus) { _sonVurus = k; bip(880, .1, .1); }
            if (a.t === 'is' && !K.yari && kalanMs() < a.sn * 500) { K.yari = true; const yan = K.ist.some((id, n) => { const g = grupYeri(n, K.i); return (K.grup[g] || []).length && hareket(id, grupSeviye(g)).y; }); if (yan) { bip(1320, .14, .1); bip(1320, .14, .1, .22); } else if (a.n % 2) soyle('moral'); document.getElementById('ki').classList.toggle('yan', yan); }
        }
        sayacYaz(); if (++tik.n % 25 === 0) { sakla(); const b = document.querySelector('#ki [data-ki=grup]'); if (b) b.textContent = grupYazi(); }
    }
    tik.n = 0;
    const grupYazi = () => { const y = yeniGelen().length; return '👥 Gruplar' + (y ? ' (+' + y + ')' : ''); };
    function sayacYaz() {
        const a = K.ad[K.i], ms = kalanMs(), e = document.getElementById('ki-sn'); if (!e) return; const y = sureYazi(Math.ceil(ms / 1000)); if (e.textContent !== y) e.textContent = y; e.classList.toggle('son', K.calis && ms <= 3000);
        const b = document.getElementById('ki-cubuk'); if (b) b.style.transform = 'scaleX(' + (a.sn ? ms / (a.sn * 1000) : 0) + ')';
        const t = document.getElementById('ki-top'); if (t) { const k = Math.round(K.ad.slice(K.i + 1).reduce((s, x) => s + x.sn, 0) + ms / 1000), z = 'Bitmesine ' + (k < 60 ? k + ' sn' : Math.ceil(k / 60) + ' dk'); if (t.textContent !== z) t.textContent = z; }
    }
    function basDur() { if (K.calis) { K.kalan = kalanMs(); K.calis = false; } else { K.bitis = Date.now() + K.kalan; K.calis = true; _silikT = Date.now(); if (K.i === 0 && K.kalan === K.ad[0].sn * 1000) soyle(K.ad[0].t === 'isin' ? 'isinma' : 'yer'); } sakla(); dersCiz(); }

    /* ---------------- çizim: kurulum ---------------- */
    const cip = (yazi, secili, is) => `<button type="button" aria-pressed="${!!secili}" onclick="${is}">${yazi}</button>`;
    const adimli = (ad, v, alan, birim) => `<div class="ki-ad"><span>${ad}</span><button type="button" aria-label="${ad} azalt" onclick="kiAyar('${alan}',-1)">−</button><b>${v}${birim || ''}</b><button type="button" aria-label="${ad} artır" onclick="kiAyar('${alan}',1)">+</button></div>`;
    function gruplarHTML() {
        const ad = adlar(); return `<div class="ki-gr">${K.grup.map((g, i) => `<div class="ki-g${K.sec ? ' hedef' : ''}" style="--r:${RENK[i][1]};--ry:${RENK[i][2]}" ${K.sec ? `role="button" tabindex="0" onclick="kiTasi(${i})"` : ''}><b>${RENK[i][0]}</b><div>${g.map((k) => `<button type="button" class="${K.sec === k ? 'sec' : ''}" data-k="${esc(k)}" onclick="event.stopPropagation();kiSec(this.dataset.k)">${esc(ad[k])}</button>`).join('') || '<i>boş</i>'}</div></div>`).join('')}</div>`
            + (K.sec ? `<div class="ki-tasi"><span><b>${esc(ad[K.sec] || '')}</b> hangi gruba geçsin? Gruba dokun.</span><button type="button" onclick="kiCikar()">🚫 Bugün katılmıyor</button><button type="button" onclick="kiSec(null)">Vazgeç</button></div>` : `<p class="ki-not">Yerini değiştirmek için ada dokun.${K.cikan.length ? ` · ${K.cikan.length} kişi katılmıyor <button type="button" class="ki-link" onclick="kiCikanGeri()">geri al</button>` : ''}</p>`);
    }
    function kurCiz() {
        const e = document.getElementById('ki'); if (!e) return; const y = yoklama(), n = [].concat(...K.grup).length, slot = typeof kmDersSlot === 'function' ? kmDersSlot() : null, tepe = (e.querySelector('.ki-kur') || {}).scrollTop || 0; e.className = 'kur';
        if (K.duzen) { ic().innerHTML = `<div class="ki-ust"><h1>Gruplar</h1></div><div class="ki-kur"><section>${gruplarHTML()}</section></div><div class="ki-alt"><button type="button" class="ki-ana" onclick="kiDuzenBit()">▶ İstasyonlara dön</button></div>`; return; }
        const kisiNot = !n ? 'Derste kimse yok. Önce yoklamayı al.' : !y.geldi.length ? 'Yoklama alınmamış; dersteki herkes gruplara girdi.' : y.bos.length && !K.bosKat ? `${y.bos.length} kişi yoklamada işaretlenmedi, gruplara girmedi.` : '';
        const alet = [...new Set([].concat(...K.ist.map((id) => K.grup.map((g, i) => g.length ? (hareket(id, grupSeviye(i)) || {}).alet : 0))).filter(Boolean))];
        ic().innerHTML = `<div class="ki-ust"><h1>Kondisyon İstasyonu</h1><span>${slot && slot.bas ? esc(slot.bas) + ' dersi · ' : ''}${n} sporcu</span><button type="button" class="ki-x" onclick="kiKapat()">✕ Kapat</button></div>
        <div class="ki-kur">
          <section class="ki-sure"><div class="ki-cip">${[15, 20, 25, 30].map((d) => cip(d + ' dk', K.toplam === d, `kiToplam(${d})`)).join('')}</div>
            <div class="ki-cip">${[[-1, 'Kolay'], [0, 'Normal'], [1, 'Zor']].map((z) => cip(z[1], K.zor === z[0], `kiZor(${z[0]})`)).join('')}</div>
            <div class="ki-cip">${cip((K.isin ? '✓ ' : '') + 'Isınma ve soğuma', K.isin, 'kiIsin()')}</div>
            <p class="ki-ozet"><b>${K.S} istasyon, ${K.tur} tur.</b> ${K.is} sn çalış, ${K.gecis} sn yer değiştir. Toplam ${Math.round(dersSn() / 60)} dakika.</p>
            <details${K.elle ? ' open' : ''} ontoggle="kiElle(this.open)"><summary>Elle ayarla</summary><div class="ki-adl">${adimli('İstasyon', K.S, 'S')}${adimli('Tur', K.tur, 'tur')}${adimli('Çalışma', K.is, 'is', ' sn')}${adimli('Yer değiştirme', K.gecis, 'gecis', ' sn')}</div></details></section>
          <section><div class="ki-bas"><h2>Gruplar</h2><div class="ki-cip">${cip('Yaşa göre', !K.karisik, 'kiKaris(false)')}${cip('🎲 Karışık', K.karisik, 'kiKaris(true)')}</div></div>
            ${kisiNot ? `<p class="ki-uyari">${kisiNot} ${y.geldi.length && y.bos.length ? '<button type="button" class="ki-link" onclick="kiBosKat()">Onları da kat</button>' : '<button type="button" class="ki-link" onclick="kiYoklama()">Yoklamayı aç</button>'}</p>` : ''}${gruplarHTML()}</section>
          <section><div class="ki-bas"><h2>İstasyonlar</h2></div><div class="ki-il">${K.ist.map((id, i) => { const l = [...new Set(K.grup.map((g, j) => g.length ? hareket(id, grupSeviye(j)).ad : 0).filter(Boolean))], h = hareket(id, grupSeviye(i)); return `<div class="ki-ik"><canvas data-fig="${h.fig}"></canvas><div><b>${i + 1}. ${esc(H[id].ad || OZP_Z[id].ad)}</b><small>${esc((l.length ? l : [h.ad]).join(' · '))}</small>${H[id].tek ? '<small>Makine tekse sırayla çekin.</small>' : ''}</div><button type="button" onclick="kiIstDegis(${i})">🔁 Değiştir</button></div>`; }).join('')}</div>
            ${alet.length ? `<p class="ki-not"><b>Hazırla:</b> ${alet.map((a) => ALET[a][0] + ' ' + ALET[a][1].toLocaleLowerCase('tr-TR').replace('trx', 'TRX')).join(' · ')}</p>` : ''}
            <details${K.aletAcik ? ' open' : ''} ontoggle="kiAletAc(this.open)"><summary>Salonda hangi aletler var?</summary><div class="ki-cip sar">${Object.keys(ALET).map((a) => cip((K.alet[a] !== false ? '✓ ' : '') + ALET[a][0] + ' ' + ALET[a][1], K.alet[a] !== false, `kiAlet('${a}')`)).join('')}</div>${herkes13() ? '' : '<p class="ki-not">Dumbbell ve kettlebell yalnız herkes 13 yaş ve üstüyse gelir.</p>'}</details></section>
        </div><div class="ki-alt"><button type="button" class="ki-ana" ${n ? '' : 'disabled'} onclick="kiBasla()">▶ Başlat</button></div>`;
        e.querySelector('.ki-kur').scrollTop = tepe;
    }

    /* ---------------- çizim: ders ---------------- */
    function dersCiz(eski) {
        const e = document.getElementById('ki'); if (!e) return; if (!K.ad) return kurCiz(); const a = K.ad[K.i], grid = ['yer', 'is', 'gec', 'mola'].indexOf(a.t) >= 0; e.className = 'ders f-' + a.t + (K.calis ? '' : ' durdu');
        const once = {}; if (grid && eski != null && eski !== K.i) e.querySelectorAll('.ki-eti').forEach((x) => { once[x.dataset.g] = x.getBoundingClientRect(); });
        const bas = { isin: 'ISINMA', yer: 'YERİNİ BUL', is: 'ÇALIŞ', gec: 'YER DEĞİŞTİR', mola: 'SU MOLASI', sogu: 'SOĞUMA', bitti: 'BİTTİ' }[a.t];
        const ust = `<div class="ki-ust"><div class="ki-faz"><b>${K.calis || a.t === 'bitti' ? bas : 'DURDU'}</b><small>${a.tur ? (a.t === 'is' && a.tur === K.tur && K.tur > 1 ? 'Son tur' : a.tur + '. tur / ' + K.tur) + (a.t === 'gec' || a.t === 'mola' ? ' · herkes bir sonraki istasyona' : '') : ''}</small></div><div id="ki-sn">${a.t === 'bitti' ? '' : sureYazi(Math.ceil(kalanMs() / 1000))}</div><div class="ki-kal"><b id="ki-top"></b><small>${[].concat(...K.grup).length} sporcu</small></div></div><div class="ki-cz"><i id="ki-cubuk"></i></div>`;
        let orta; if (a.t === 'bitti') orta = `<div class="ki-tek"><div class="ki-son"><h1>Kondisyon tamam</h1><p>${K.tur} tur, ${K.S} istasyon. Herkes ${Math.round(K.tur * K.S * K.is / 60)} dakika çalıştı.</p><p>Hepinizin eline sağlık!</p></div></div>`;
        else if (!grid) { const s = K.ad[K.i + 1]; orta = `<div class="ki-tek"><canvas data-fig="${a.fig}"></canvas><div><h1>${esc(a.ad)}</h1><p>${esc(a.ipucu)}</p>${s ? `<small>Sırada: ${esc(s.ad || (s.t === 'yer' ? 'istasyonlar' : 'bitiş'))}</small>` : ''}</div></div>`; }
        else {
            const ad = adlar(); orta = `<div class="ki-izgara s${K.S}">${K.ist.map((id, n) => { const g = grupYeri(n, K.i), u = K.grup[g] || [], h = hareket(id, grupSeviye(g)) || hareket(id, 0); return `<div class="ki-kart${u.length ? '' : ' bos'}" style="--r:${RENK[g][1]};--ry:${RENK[g][2]}"><span class="ki-no">${n + 1}</span><canvas data-fig="${h.fig}"></canvas><div class="ki-y"><h2>${esc(h.ad)}</h2><p>${esc(h.ipucu[a.tur ? (a.tur - 1) % h.ipucu.length : 0])}</p>${h.y ? '<em>↔ Yarısında taraf değiştir</em>' : ''}</div><div class="ki-eti" data-g="${g}">${u.map((k) => `<span>${esc(ad[k])}</span>`).join('') || '<span>boş</span>'}</div></div>`; }).join('')}</div>`;
        }
        const d = (yazi, is, ek) => `<button type="button" ${ek || ''} onclick="${is}">${yazi}</button>`;
        ic().innerHTML = ust + orta + `<div class="ki-alt">${a.t === 'bitti' ? d('↺ Yeni istasyon kur', 'kiYeni()') + d('✓ Bitir', 'kiYeni(1)', 'class="ki-ana"') : d(K.calis ? '⏸ Durdur' : '▶ Devam', 'kiBasDur()', 'class="ki-ana"') + d('⏮ Geri', 'kiGit(-1)') + d('⏭ Geç', 'kiGit(1)') + d('+10 sn', 'kiEk()') + d(grupYazi(), 'kiDuzen()', 'data-ki="grup"') + d(K.sessiz ? '🔇 Ses kapalı' : '🔊 Ses açık', 'kiSes()') + d('↺ Baştan kur', "if(this.dataset.e)kiYeni();else{this.dataset.e=1;this.textContent='Emin misin? Dokun'}") + d('✕ Kapat', 'kiKapat()')}</div>`;
        sayacYaz();
        if (!matchMedia('(prefers-reduced-motion:reduce)').matches) e.querySelectorAll('.ki-eti').forEach((x) => { const o = once[x.dataset.g]; if (!o) return; const r = x.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top; if (Math.abs(dx) + Math.abs(dy) < 4) return; const kart = x.parentElement; kart.style.zIndex = 5; x.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: `translate(${dx * .5}px,${dy * .5 - 18}px) scale(1.08)`, offset: .5 }, { transform: 'none' }], { duration: 1500, easing: 'cubic-bezier(.45,.05,.25,1)' }).onfinish = () => { kart.style.zIndex = ''; }; });
    }
    let _sonKare = 0;
    function kare(t) { _raf = requestAnimationFrame(kare); if (t - _sonKare < 48) return; _sonKare = t; if (K && K.ad && !K.calis && !K.duzen) return kare.bir === K.i ? 0 : (kare.bir = K.i, figurler(t)); kare.bir = null; figurler(t); }
    function figurler(t) { const e = document.getElementById('ki'); if (e) e.querySelectorAll('canvas[data-fig]').forEach((c) => { const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) ozpFigurCiz(c, c.dataset.fig, t); }); }

    /* ---------------- işlemler ---------------- */
    function ayarSakla() { yaz('dag_ki_ayar', { toplam: K.toplam, zor: K.zor, isin: K.isin, gecis: K.gecis, alet: K.alet, sessiz: K.sessiz }); }
    function yeniden(secim) { ayarSakla(); if (secim) istasyonSec(); else istOnar(); sigdir(); kurCiz(); }
    function kur() {
        const a = oku('dag_ki_ayar') || {}; K = { tarih: bugunISO(), toplam: a.toplam || 25, zor: a.zor || 0, isin: a.isin !== false, gecis: a.gecis || 15, alet: a.alet || {}, sessiz: !!a.sessiz, cikan: [], grup: [], ist: [], karisik: false, tur: 1, is: 40, S: 4 };
        K.S = otoS(); grupla(); istasyonSec(); sigdir(); kurCiz();
    }
    Object.assign(window, {
        kiToplam(d) { K.toplam = d; yeniden(); }, kiZor(z) { K.zor = z; yeniden(); }, kiIsin() { K.isin = !K.isin; yeniden(); }, kiElle(v) { K.elle = v; }, kiAletAc(v) { K.aletAcik = v; },
        kiAyar(a, d) {
            if (a === 'S') { K.S = kirp(K.S + d, 3, 8); grupla(); istasyonSec(); sigdir(); } else if (a === 'tur') K.tur = kirp(K.tur + d, 1, 8); else if (a === 'is') K.is = kirp(K.is + d * 5, 15, 90); else K.gecis = kirp(K.gecis + d * 5, 10, 60);
            ayarSakla(); kurCiz();
        },
        kiKaris(v) { K.karisik = v; K.sec = null; grupla(); yeniden(); }, kiBosKat() { K.bosKat = true; K.S = otoS(); grupla(); yeniden(); }, kiYoklama() { kiKapat(); ksAc('yoklama'); },
        kiAlet(a) { K.alet[a] = K.alet[a] === false; yeniden(); }, kiIstDegis: istDegis,
        kiSec(k) { K.sec = K.sec === k ? null : k; kurCiz(); }, kiTasi(i) { const k = K.sec; K.grup = K.grup.map((g) => g.filter((x) => x !== k)); K.grup[i].push(k); K.sec = null; istOnar(); kurCiz(); },
        kiCikar() { K.cikan.push(K.sec); K.grup = K.grup.map((g) => g.filter((x) => x !== K.sec)); K.sec = null; istOnar(); kurCiz(); }, kiCikanGeri() { K.cikan = []; esle(); istOnar(); kurCiz(); },
        kiBasla() { if (![].concat(...K.grup).length) return; K.sec = null; K.ad = adimlar(); K.calis = true; _silikT = Date.now(); tamEkran(); git(0); },
        kiBasDur: basDur, kiGit(d) { if (d < 0 && K.ad[K.i].sn * 1000 - kalanMs() > 3000) d = 0; git(K.i + d, true); }, kiEk() { if (K.calis) K.bitis += 1e4; else K.kalan += 1e4; sayacYaz(); sakla(); }, kiSes() { K.sessiz = !K.sessiz; ayarSakla(); dersCiz(); },
        kiDuzen() { if (K.calis) basDur(); K.duzen = true; esle(); kurCiz(); }, kiDuzenBit() { K.duzen = false; K.sec = null; sakla(); dersCiz(); },
        kiYeni(kapat) { try { localStorage.removeItem(dersAnahtar()); } catch (e) { } if (kapat) { K = null; return kiKapat(); } kur(); },
        kiKapat() {
            if (K && K.ad && !K.bittiMi) { if (K.calis) { K.kalan = kalanMs(); K.calis = false; } K.duzen = false; sakla(); showToast('İstasyon durdu. Aynı yerden açınca kaldığı yerden sürer.', 'info'); }
            clearInterval(_saat); cancelAnimationFrame(_raf); K = null; const e = document.getElementById('ki'); if (e) { ORTAK.forEach((id) => { const x = document.getElementById(id); if (x && e.contains(x)) document.body.appendChild(x); }); e.remove(); } document.removeEventListener('keydown', tus);
            try { if (document.fullscreenElement) document.exitFullscreen().catch(() => { }); } catch (e2) { } try { if (_uyan) _uyan.release(); } catch (e3) { } _uyan = null;
        },
        kiAc() {
            if (document.getElementById('ki')) return; css(); const e = document.createElement('div'); e.id = 'ki'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Kondisyon İstasyonu'); e.innerHTML = '<div id="ki-ic"></div>'; document.body.appendChild(e);
            const d = oku(dersAnahtar()); if (d && d.tarih === bugunISO() && d.ad && !d.bittiMi && d.ist.every((id) => H[id])) { K = d; K.calis = false; K.duzen = false; dersCiz(); } else kur();
            document.addEventListener('keydown', tus); clearInterval(_saat); _saat = setInterval(tik, 200); _raf = requestAnimationFrame(kare);
        },
        kiDurum: () => K
    });
    function tus(ev) { if (!K) return; if (ev.key === 'Escape') { if (K.sec) kiSec(null); else if (K.duzen) kiDuzenBit(); else kiKapat(); } else if (ev.key === ' ' && K.ad && !K.duzen && !K.bittiMi) { ev.preventDefault(); basDur(); } }
    function tamEkran() { const e = document.getElementById('ki'); try { const f = e.requestFullscreen && e.requestFullscreen(); if (f && f.catch) f.catch(() => { }); } catch (er) { } try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((w) => { _uyan = w; }).catch(() => { }); } catch (er) { } }

    function css() {
        if (document.getElementById('ki-css')) return; const s = document.createElement('style'); s.id = 'ki-css'; s.textContent = `
#ki{position:fixed;inset:0;z-index:31500;background:#0d0d0f;color:#f7f4f1;font-family:Archivo,system-ui,sans-serif;overflow:hidden;--v:#FC5B01}#ki-ic{height:100%;display:flex;flex-direction:column}#ki *{box-sizing:border-box;min-width:0}
#ki button{transform:none!important}:where(#ki) button{font:inherit;color:inherit;cursor:pointer}#ki button:focus-visible{outline:3px solid #fff;outline-offset:2px}#ki h1,#ki h2,#ki p{margin:0}#ki h1,#ki h2,.ki-faz b,#ki-sn{font-family:'Barlow Condensed',Archivo,sans-serif;font-weight:800}
.ki-ust{display:flex;align-items:center;gap:16px;padding:12px max(16px,2vw)}.kur .ki-ust h1{font-size:clamp(26px,3vw,42px);line-height:1}.kur .ki-ust span{color:#b8b0a9;font-weight:700;margin-right:auto}
.ki-x,.ki-alt button{min-height:52px;padding:0 18px;border:0;border-radius:14px;background:#26262b;font-weight:800;font-size:16px;white-space:nowrap}
.ki-alt{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;padding:10px max(16px,2vw) calc(12px + env(safe-area-inset-bottom,0px))}#ki .ki-ana{background:var(--v);color:#160600;min-width:210px;font-size:19px}#ki .ki-ana:disabled{opacity:.4;cursor:default}
.ki-kur{flex:1;overflow:auto;padding:4px max(16px,2vw) 20px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:28px;align-content:start}.ki-kur section{display:flex;flex-direction:column;gap:12px}.ki-kur .ki-sure{grid-column:1/-1;flex-flow:row wrap;align-items:center;gap:12px 22px}.ki-kur .ki-sure details{flex-basis:100%}
.ki-kur h2{font-size:28px;line-height:1}.ki-bas{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ki-cip{display:flex;gap:6px}.ki-cip.sar{flex-wrap:wrap;margin-top:10px}.ki-cip button{min-height:46px;padding:0 15px;border-radius:12px;border:1.5px solid #3a3a41;background:transparent;font-weight:800;font-size:15px;white-space:nowrap}.ki-cip button[aria-pressed=true]{background:#f7f4f1;border-color:#f7f4f1;color:#0d0d0f}
.ki-ozet{flex-basis:100%;font-size:clamp(17px,1.6vw,22px);color:#d6cfc9}.ki-ozet b{color:#fff}#ki summary{cursor:pointer;font-weight:800;font-size:15px;min-height:32px;color:#d6cfc9}
.ki-adl{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:8px 24px;margin-top:8px}.ki-ad{display:flex;align-items:center;gap:10px}.ki-ad span{margin-right:auto;font-weight:700}.ki-ad b{min-width:58px;text-align:center;font-size:18px;font-variant-numeric:tabular-nums}.ki-ad button{width:46px;height:46px;border-radius:12px;border:0;background:#26262b;font-weight:900;font-size:22px}
.ki-uyari{background:#3a2a08;color:#ffe3a3;border-radius:12px;padding:10px 14px;font-weight:700;font-size:15px}.ki-not{color:#b8b0a9;font-size:14.5px;font-weight:600}#ki .ki-link{color:inherit;border:0;background:none;padding:6px 4px;text-decoration:underline;font-weight:800}
.ki-gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:10px}.ki-g{border-radius:14px;background:#19191d;padding:10px;text-align:left}.ki-g>b{display:inline-block;background:var(--r);color:var(--ry);border-radius:8px;padding:3px 10px;font-size:14px;margin-bottom:8px}.ki-g>div{display:flex;flex-wrap:wrap;gap:6px}.ki-g button{min-height:44px;padding:0 12px;border-radius:10px;border:0;background:#2b2b31;font-weight:700;font-size:15px}.ki-g button.sec{background:var(--r);color:var(--ry)}.ki-g i{color:#8d867f;font-style:normal;padding:10px 4px}.ki-g.hedef{cursor:pointer;box-shadow:inset 0 0 0 2px var(--r)}
.ki-tasi{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ki-tasi span{margin-right:auto}.ki-tasi button{min-height:44px;border:0;border-radius:12px;background:#26262b;padding:0 14px;font-weight:800}
.ki-il{display:flex;flex-direction:column;gap:8px}.ki-ik{display:flex;align-items:center;gap:12px;background:#19191d;border-radius:14px;padding:6px 10px 6px 6px}.ki-ik canvas{width:104px;height:76px;flex:none}.ki-ik>div{flex:1}.ki-ik b{display:block;font-size:17px}.ki-ik small{display:block;color:#b8b0a9;font-size:13.5px;font-weight:600}.ki-ik button{min-height:44px;border:0;border-radius:12px;background:#26262b;padding:0 12px;font-weight:800;font-size:14px;white-space:nowrap}
/* ders */
.ders .ki-ust{display:grid;grid-template-columns:1fr auto 1fr;padding-block:6px}.ki-faz b{display:block;font-size:clamp(28px,4.6vw,78px);line-height:1.08;color:var(--f)}.ki-faz small,.ki-kal small{font-size:clamp(13px,1.5vw,24px);font-weight:700;color:#cfc8c1}.ki-kal{text-align:right}.ki-kal b{display:block;font-size:clamp(15px,1.8vw,28px)}
#ki-sn{font-size:clamp(72px,11.5vw,200px);line-height:.86;font-variant-numeric:tabular-nums;min-width:1.9em;text-align:center}#ki-sn.son{color:#ff6b5e}
.ders{--f:#FC5B01}#ki.f-gec,#ki.f-yer{--f:#38bdf8;background:#071a26}#ki.f-mola{--f:#34d399;background:#06201a}#ki.f-isin,#ki.f-sogu{--f:#FACC15}#ki.durdu{--f:#b8b0a9}
.ki-cz{height:10px;margin:4px max(16px,2vw);border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden}.ki-cz i{display:block;height:100%;background:var(--f);transform-origin:left}
.ki-izgara{flex:1;min-height:0;display:grid;gap:12px;padding:8px max(16px,2vw) 2px;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:minmax(0,1fr)}.ki-izgara.s4{grid-template-columns:repeat(2,minmax(0,1fr))}.ki-izgara.s7,.ki-izgara.s8{grid-template-columns:repeat(4,minmax(0,1fr))}
.ki-kart{position:relative;border-radius:20px;background:rgba(255,255,255,.065);display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:4px 8px;padding:8px}.ki-kart canvas{width:100%;height:100%;min-height:0}.ki-kart.bos canvas,.ki-kart.bos .ki-y{opacity:.35}
.s7 .ki-kart,.s8 .ki-kart{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto auto}.s7 .ki-y,.s8 .ki-y{padding:0 6px}.s7 .ki-y p,.s8 .ki-y p{display:none}
.ki-no{position:absolute;left:12px;top:8px;font:800 clamp(24px,2.6vw,46px)/1 'Barlow Condensed',Archivo,sans-serif;color:#fff;z-index:1}.ki-y{align-self:center;padding-right:8px}.ki-y h2{font-size:clamp(22px,2.3vw,44px);line-height:1.02;text-wrap:balance}.ki-y p{font-size:clamp(14px,1.3vw,23px);font-weight:600;color:#ddd6d0;margin-top:6px!important;line-height:1.25}.ki-y em{display:block;font-style:normal;font-weight:800;font-size:clamp(12px,1.05vw,18px);color:#8fd8ff;margin-top:6px}.yan.f-is .ki-y em{color:#0d0d0f;background:#8fd8ff;border-radius:8px;padding:3px 8px;width:fit-content}
.ki-eti{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:2px 16px;align-items:center;justify-content:center;background:var(--r);color:var(--ry);border-radius:14px;padding:6px 12px;font-weight:800;font-size:clamp(17px,1.75vw,32px);line-height:1.2;position:relative;z-index:2}.ki-kart.bos .ki-eti{background:transparent;color:#8d867f}
.ki-tek{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;gap:4vw;padding:10px 4vw}.ki-tek canvas{width:48%;height:100%}.ki-tek h1{font-size:clamp(38px,6vw,110px);line-height:1}.ki-tek p{font-size:clamp(18px,2.4vw,42px);font-weight:600;margin-top:14px!important}.ki-tek small{display:block;margin-top:22px;font-size:clamp(15px,1.6vw,26px);color:#b8b0a9;font-weight:700}.ki-son{text-align:center}
.ders .ki-alt button{min-height:48px;font-size:15px;padding:0 15px}
@media (max-width:760px){.ki-kur{grid-template-columns:minmax(0,1fr);gap:24px}.kur .ki-ust{flex-wrap:wrap;gap:4px 12px}.kur .ki-ust h1{flex:1}.kur .ki-ust span{order:3;flex-basis:100%}.ki-gr{grid-template-columns:repeat(2,minmax(0,1fr))}.ki-ik canvas{width:80px;height:62px}
.ders .ki-ust{grid-template-columns:1fr auto;gap:6px}.ki-kal{grid-column:1/-1;display:flex;justify-content:space-between;text-align:left}.ki-izgara,.ki-izgara.s4,.ki-izgara.s7,.ki-izgara.s8{display:flex;flex-direction:column;overflow:auto;gap:8px}.ki-izgara .ki-kart{flex:none;grid-template-columns:104px minmax(0,1fr);grid-template-rows:auto auto}.ki-izgara .ki-kart canvas{height:78px}.ki-izgara .ki-eti{font-size:16px;padding:5px 10px;gap:0 12px}
.ki-tek{flex-direction:column}.ki-tek canvas{width:100%;height:46%}.ki-tek>div{text-align:center}.ders .ki-alt{gap:6px}.ders .ki-alt button{flex:1 1 30%;padding:0 6px;min-height:46px;font-size:14px}#ki.ders .ki-ana{flex-basis:100%}}
@media (prefers-reduced-motion:reduce){#ki *{transition:none!important}}`;
        document.head.appendChild(s);
    }
})();
