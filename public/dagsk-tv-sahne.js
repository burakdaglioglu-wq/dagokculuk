// 🎭 TV Sahne görünümü (2026-11-08, v388). Kullanıcı 3 TV taslağından C'yi seçti: "Sahne güzel gibi, alternatif olarak bunu da ekle,
// temalardan değiştirebileyim şu ankini de, ama bu yaptığın ilk açtığımda açılsın" (taslak https://claude.ai/artifact/43fdFyYUffDLpriSSZDCHw).
// Son skoru giren sporcu sahneye çıkar: büyük hedefte bu serinin okları numarasıyla tek tek düşer, önceki seriler soluk; seri puanı sayarak
// yazılır, toplam ve sıra dev. Sağda herkesin canlı sıralaması (satır yeni yerine kayar, dokununca o sporcunun skoru girilir). Altta seriyi
// bekleyenler. Sayaç sol üstte (yzTimerBaslat #yz-tv-sayac'ı günceller). TV'den yönetim düğmeleri altta, fare/dokunuşla görünür.
// Yalnız Sıralama Turu sürerken; eleme ve sonuçlar (podyum, tören) Tablo görünümünde kalır. Çizim 1920x1080, pencereye ölçeklenir.
// Tek görünüm (koyu sahne), tema yok. Tablo görünümüne: ⋯ Diğer › Tema › TV görünümü ya da alttaki 📋 Tablo.
var _yzs = { id: null, son: {}, spot: null, spotImza: '', gizleZ: null, kur: false };
var YZS_RENK = { s: '#f7d23e', k: '#e8463b', m: '#2ea5de', y: '#25262b', b: '#f1f1ec', M: '#4a4f5a' };
var YZS_YAZI = { s: '#2a2200', k: '#fff', m: '#04202e', y: '#fff', b: '#222', M: '#fff' };
function yzsRenkAnahtar(v) { if (v === 'M') return 'M'; let n = v === 'X' ? 10 : +v; return n >= 9 ? 's' : n >= 7 ? 'k' : n >= 5 ? 'm' : n >= 3 ? 'y' : 'b'; }
function yzsHedefSVG(halka, simdi, onceki, anim) {
    let s = '<svg class="yzs-hedef" viewBox="-1.14 -1.14 2.28 2.28" aria-hidden="true">';
    for (let i = halka; i >= 1; i--) { let v = 11 - i, a = yzsRenkAnahtar(String(v)); s += '<circle r="' + (i / halka).toFixed(4) + '" fill="' + YZS_RENK[a] + '" stroke="' + (a === 'y' ? '#ffffff55' : '#00000038') + '" stroke-width=".006"/>'; }
    s += '<circle r="' + (1 / (2 * halka)).toFixed(4) + '" fill="none" stroke="#0006" stroke-width=".005"/>';
    onceki.forEach(function (p) { s += '<circle cx="' + p.x + '" cy="' + p.y + '" r=".032" fill="#fff" fill-opacity=".55" stroke="#000" stroke-opacity=".5" stroke-width=".01"/>'; });
    // v480: ok gövdesi + tüy (sağ üstten gelmiş gibi), saplanınca halka dalgası
    simdi.forEach(function (p, j) {
        let gec = anim ? (0.25 + j * 0.42).toFixed(2) : 0, ux = +(p.x + 0.16).toFixed(3), uy = +(p.y - 0.2).toFixed(3);
        if (anim) s += '<circle class="yzs-dalga" cx="' + p.x + '" cy="' + p.y + '" r=".2" fill="none" stroke="#fff" stroke-width=".02" style="animation-delay:' + (+gec + 0.45).toFixed(2) + 's"/>';
        s += '<g class="yzs-pin' + (anim ? ' dus' : '') + '" style="animation-delay:' + gec + 's">'
            + '<line x1="' + p.x + '" y1="' + p.y + '" x2="' + ux + '" y2="' + uy + '" stroke="#1b1b1f" stroke-width=".026" stroke-linecap="round"/>'
            + '<path d="M' + ux + ' ' + uy + 'l.05 -.015l-.03 .05z M' + ux + ' ' + uy + 'l.015 -.05l-.05 .03z" fill="#ff6a1a" transform="translate(-.015 .02)"/>'
            + '<circle cx="' + p.x + '" cy="' + p.y + '" r=".075" fill="#111" stroke="#fff" stroke-width=".018"/>'
            + '<text x="' + p.x + '" y="' + (p.y + 0.04).toFixed(3) + '" text-anchor="middle" font-size=".1" font-weight="900" fill="#fff" font-family="system-ui,sans-serif">' + (p.n || j + 1) + '</text></g>';
    });
    return s + '</svg>';
}
function yzsAdBoy(ad) { let en = String(ad).split(/\s+/).reduce(function (m, w) { return Math.max(m, w.length); }, 1); return Math.max(54, Math.min(112, Math.floor(436 / (en * 0.5)))); }
function yzsOlcekle(el) {
    let tv = el.querySelector('.yzs-tv'); if (!tv) return;
    let ust = 0; if (document.documentElement.classList.contains('yz-dev-acik')) { let dv = document.getElementById('yz-dev-sayac'); if (dv) ust = Math.max(0, dv.getBoundingClientRect().bottom - el.getBoundingClientRect().top); }
    let w = el.clientWidth || window.innerWidth, h = (el.clientHeight || window.innerHeight) - ust, k = Math.min(w / 1920, h / 1080);
    let imza = w + 'x' + h + '@' + ust; if (tv._olcek === imza) return; tv._olcek = imza;
    tv.style.transform = 'translate(' + ((w - 1920 * k) / 2).toFixed(1) + 'px,' + (ust + (h - 1080 * k) / 2).toFixed(1) + 'px) scale(' + k.toFixed(4) + ')';
}
function yzsKontrolGoster() {
    let b = document.getElementById('yzs-kontrol'); if (!b) return;
    b.classList.remove('gizli'); clearTimeout(_yzs.gizleZ);
    _yzs.gizleZ = setTimeout(function () { let b2 = document.getElementById('yzs-kontrol'); if (b2 && !b2.matches(':hover')) b2.classList.add('gizli'); }, 4500);
}
// ⏱ Süre başlayınca sırayla (2026-11-08, kullanıcı: "süre başlayınca sporcuların atışları ekranda animasyon ile gözüksün, sırayla geçmesi lazım").
// Hatta geçiş / atış / son 30 sn boyunca sahne her 5,5 sn'de hedef sırasındaki bir sonraki sporcuya geçer (skoru olanlar); okları yeniden düşer.
// Yeni skor gelince o sporcu 8 sn sahnede kalır, sonra sıra ondan devam eder. Süre yokken son skoru giren kalır. Ölçek de burada izlenir (büyük sayaç açılıp kapanır).
// v480 (2026-11-29, kullanıcı: "pazar günü yarışma; yönleri belirterek yazmazsam da ok yönlerini puanlara göre animasyonlu göster, her çocuğu
// dolaşsın, veliler görsün merak etsin, analizli göstersin her seri ne attı"): sahne artık süre olsun olmasın Sıralama Turu boyunca herkesi
// sırayla dolaşır (skoru olanlar, hedef sırasıyla, 8 sn). Yeni skor gelince o sporcu 8 sn kalır, sıra ondan devam eder.
var YZS_DON_SN = 8000, YZS_YENI_BEKLE = 8000;
function yzsDon() {
    let el = document.getElementById('yz-tv'); if (!el || !el.classList.contains('yzs-acik')) { clearInterval(_yzs.donZ); _yzs.donZ = null; return; }
    yzsOlcekle(el);
    let o = yzOku(), d = o.durum; if (!d || d.asama !== 'tur') return;
    if (yzsMolaAktif(o)) { yzsMolaCiz(el, o, true); return; } // ☕ molada analiz slaytları döner
    if (_yzs.mola) { _yzs.mola = null; _yzs.spotImza = ''; yzSahneCiz(el, o); }
    let simdi = Date.now();
    if (!_yzs.donT) { _yzs.donT = simdi; return; }
    if (simdi - _yzs.donT < YZS_DON_SN || simdi - (_yzs.yeniT || 0) < YZS_YENI_BEKLE) return;
    let gor = {}; yzsSiraBloklari(o).forEach(function (b) { b.liste.forEach(function (r) { gor[r.k] = 1; }); });
    let l = yzHedefSirasi(o).filter(function (k) { return gor[k] && yzSkor(o, k).some(Boolean); }); if (l.length < 2) return;
    _yzs.spot = l[(l.indexOf(_yzs.spot) + 1) % l.length]; _yzs.spotImza = ''; _yzs.donT = simdi; _yzs.sirada = true;
    yzSahneCiz(el, o);
}
// 📍 Oklar hedefte: dokunarak işaretlenen seri gerçek konumla; işaretlenmeyen seride her ok PUANININ HALKASINA yerleşir (açı sporcu+seri+ok
// numarasından sabit, her çizimde aynı yer; seri içinde oklar birbirinden açılır). Temsili noktalar yalnız görüntü — yön/grup analizine girmez.
function yzsKarma(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
function yzsTemsiliNokta(k, si, j, v, halka) {
    let u = yzsKarma(k + '|' + si + '|' + j + '|r'), a = yzsKarma(k + '|' + si + '|a') * 6.2832 + j * 2.39996 + (yzsKarma(k + '|' + si + '|' + j + '|a') - 0.5) * 0.7, r;
    v = String(v); let n = v === 'X' ? 10 : v === 'M' ? 0 : +v, i = 11 - n;
    if (v === 'X') r = (0.15 + u * 0.6) / (2 * halka);
    else if (!n || i > halka) r = 1.03 + u * 0.04;
    else { let lo = n === 10 ? 1 / (2 * halka) : (i - 1) / halka, hi = i / halka; r = lo + (hi - lo) * (0.2 + 0.6 * u); }
    return { x: +(r * Math.cos(a)).toFixed(4), y: +(r * Math.sin(a)).toFixed(4), seri: si, n: j + 1, t: true };
}
function yzsOkNoktalari(o, k, halka) {
    let skor = yzSkor(o, k), kon = yzKonumlar(o, k), r = [];
    skor.forEach(function (s, si) {
        if (!s) return; let ger = kon.filter(function (p) { return p.seri === si; });
        if (ger.length) r = r.concat(ger); else s.forEach(function (v, j) { r.push(yzsTemsiliNokta(k, si, j, v, halka)); });
    });
    return r;
}
// 📊 Seri seri analiz (yalnız puanlardan; yön yalnız gerçek işaretli ≥6 oktan)
function yzsAnaliz(o, k, R) {
    let skor = yzSkor(o, k), seriler = [], ok = 0, top = 0, on = 0, x = 0, iska = 0;
    skor.forEach(function (s, i) { if (!s) return; let p = yzTop(s); seriler.push({ i: i, p: p, oklar: s }); s.forEach(function (v) { v = String(v); ok++; top += YZ_DEGER[v] || 0; if (v === 'X') { x++; on++; } else if (v === '10') on++; else if (v === 'M') iska++; }); });
    let en = seriler.slice().sort(function (a, b) { return b.p - a.p; })[0] || null, gid = null;
    if (seriler.length >= 3) { let son = seriler[seriler.length - 1].p, onc = seriler.slice(0, -1), ort = onc.reduce(function (a, s) { return a + s.p; }, 0) / onc.length, f = son - ort; gid = f >= 2 ? { ok: '↗', ad: 'yükseliyor' } : f <= -2 ? { ok: '↘', ad: 'düştü' } : { ok: '→', ad: 'istikrarlı' }; }
    let kon = yzKonumlar(o, k), yon = kon.length >= 6 ? yzsYon(yzGrup(kon), R) : null;
    return { seriler: seriler, ok: ok, ort: ok ? top / ok : 0, on: on, x: x, iska: iska, en: en, gid: gid, yon: yon };
}
function yzsGecmisHTML(o, k, f, sSeri, an, anim) {
    let tum = []; for (let i = 0; i < f.seri; i++) tum.push(i);
    let skor = yzSkor(o, k), l = f.seri <= 12 ? tum : tum.filter(function (i) { return skor[i]; }).slice(-12);
    if (!l.length) return '';
    let kol = l.length <= 6 ? l.length : Math.ceil(l.length / 2), w = (1080 - (kol - 1) * 12) / kol, cip = Math.max(20, Math.min(40, Math.floor((w - 20) / (f.ok || 3)) - 4)), enV = an.en && an.seriler.length > 1;
    return '<div class="yzs-gecmis"><div class="yzs-g-bas">SERİ SERİ' + yeniRozetGuvenli() + '<span>' + (an.ok ? 'ok başına <b>' + an.ort.toFixed(1).replace('.', ',') + '</b> puan' : '') + '</span></div><div class="yzs-g-kap" style="grid-template-columns:repeat(' + kol + ',minmax(0,1fr))">'
        + l.map(function (i, q) {
            let s = skor[i], en = enV && an.en.i === i, cls = (i === sSeri ? ' su' : '') + (en ? ' en' : '') + (s ? '' : ' bos');
            return '<div class="yzs-g' + cls + '" style="' + (anim ? 'animation-delay:' + (0.2 + q * 0.08).toFixed(2) + 's' : 'animation:none') + '"><small>' + (i + 1) + '. SERİ' + (en ? ' ⭐' : '') + '</small>'
                + '<div class="yzs-g-ok">' + (s ? s.map(function (v) { let a = yzsRenkAnahtar(String(v)); return '<i style="width:' + cip + 'px;height:' + cip + 'px;font-size:' + Math.round(cip * 0.5) + 'px;background:' + YZS_RENK[a] + ';color:' + YZS_YAZI[a] + '">' + esc(v) + '</i>'; }).join('') : '<em>–</em>') + '</div>'
                + '<b>' + (s ? yzTop(s) : '') + '</b></div>';
        }).join('') + '</div></div>';
}
// 🔎 v481 (2026-11-29, kullanıcı: "sporcu ekle değiştir, yaşa göre ayır, klasik makaralı yay ayırma gibi filtreler"): Sahne'de sıralama ve
// sırayla dolaşma filtreye uyar. Yay seçimi ve "ayrı" ayarları Tablo/tabletle ortak (yzGorunum: yay, grup); tek yaş grubu seçimi (lig) yalnız Sahne'de.
// Turda tek yay türü / tek yaş grubu varsa o filtre hiç uygulanmaz (eski cihazda kalmış "Makaralı" seçimi listeyi boşaltmasın).
function yzsFiltreDurum(o) {
    let d = o.durum, g = yzGorunum(), yay = {}, ligler = yzLigler(d.katilimci || []);
    (d.katilimci || []).forEach(function (k) { let i = k.indexOf('|'), sp = turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)]; yay[(sp && sp.yay) || 'Klasik'] = 1; });
    let ikiYay = !!(yay.Klasik && yay['Makaralı']), ikiLig = ligler.length > 1;
    return { g: g, ikiYay: ikiYay, ikiLig: ikiLig, ligler: ligler, lig: ikiLig && g.lig && ligler.indexOf(g.lig) !== -1 ? g.lig : '', yay: ikiYay && g.yay && g.yay !== 'tumu' ? g.yay : 'tumu', ligAyri: ikiLig && g.grup === 'ayri' };
}
function yzsSiraBloklari(o) {
    let d = o.durum, F = yzsFiltreDurum(o), ham = yzSiralama(o);
    if (F.lig) ham = yzGrupSirala(ham.filter(function (r) { return yzLig(r.k) === F.lig; }));
    let bl = [], yayF = F.yay === 'Klasik' || F.yay === 'Makaralı' ? [F.yay] : F.yay === 'ayri' ? ['Klasik', 'Makaralı'] : [null];
    let ligF = F.ligAyri && !F.lig ? F.ligler : [null];
    ligF.forEach(function (l) {
        yayF.forEach(function (y) {
            let liste = ham.filter(function (r) { return (!l || yzLig(r.k) === l) && (!y || r.yay === y); }); if (!liste.length) return;
            let ad = [l ? yzLigAd(l) : '', F.yay === 'ayri' && y ? y : ''].filter(Boolean).join(' · ');
            bl.push({ ad: ad || null, ikon: y === 'Makaralı' && F.yay === 'ayri' ? '⚙️' : y && F.yay === 'ayri' ? '🏹' : '', liste: yzKarisikSira(d, (l || y) ? yzGrupSirala(liste) : liste) });
        });
    });
    return bl;
}
function yzsFiltreYazi(o) {
    let F = yzsFiltreDurum(o), p = [];
    if (F.lig) p.push(yzLigAd(F.lig)); else if (F.ligAyri) p.push('yaş grupları ayrı');
    if (F.yay === 'Klasik' || F.yay === 'Makaralı') p.push((F.yay === 'Makaralı' ? '⚙️ ' : '🏹 ') + F.yay); else if (F.yay === 'ayri') p.push('yaylar ayrı');
    return p.join(' · ');
}
function yzsFiltreAyarla(a, v) { _yzs.spotImza = ''; yzGorunumAyarla(a, v); yzsFiltreMenu(); }
function yzsFiltreMenu() {
    let o = yzOku(), d = o.durum; if (!d) return; let F = yzsFiltreDurum(o);
    let c = function (yazi, a, v, aktif) { return '<button class="yz-btn' + (aktif ? ' ana' : '') + '" style="flex:1 1 130px;min-height:52px;font-size:16px;white-space:normal;line-height:1.2" onclick="yzsFiltreAyarla(\'' + a + '\',\'' + v + '\')">' + yazi + '</button>'; };
    let bolum = function (baslik, ic) { return '<div style="margin:12px 0 4px;font-weight:800">' + baslik + '</div><div style="display:flex;flex-wrap:wrap;gap:8px">' + ic + '</div>'; };
    let h = '<div style="text-align:left"><b style="font-size:20px">🔎 Sahne filtresi</b><div class="yz-alt" style="margin:4px 0 6px">Sıralama ve sırayla dolaşma yalnız seçilenleri gösterir. Gerçek sonuç, eleme ve tören değişmez.</div>';
    if (F.ikiLig) {
        h += bolum('👥 Yaş grubu', c('Hepsi', 'lig', '', !F.lig) + F.ligler.map(function (l) { return c(esc(yzLigAd(l)), 'lig', l, F.lig === l); }).join(''));
        if (!F.lig) h += bolum('Yaşa göre', c('Hepsi birlikte', 'grup', 'birlikte', !F.ligAyri) + c('Her yaş grubu ayrı sıralansın', 'grup', 'ayri', F.ligAyri));
    }
    if (F.ikiYay) h += bolum('🏹 Yay türü', c('Tümü', 'yay', 'tumu', F.yay === 'tumu') + c('🏹 Klasik', 'yay', 'Klasik', F.yay === 'Klasik') + c('⚙️ Makaralı', 'yay', 'Makaralı', F.yay === 'Makaralı') + c('Klasik / makaralı ayrı', 'yay', 'ayri', F.yay === 'ayri'));
    if (!F.ikiLig && !F.ikiYay) h += '<div class="yz-alt" style="margin:10px 0">Turda tek yaş grubu ve tek yay türü var, ayırmaya gerek yok.</div>';
    h += '<div style="margin-top:16px"><button class="yz-btn buyuk" style="width:100%;white-space:normal" onclick="document.getElementById(\'onay-modal\').style.display=\'none\'; yzSporcuSecici(\'tur\')">👥 Sporcu ekle / çıkar / değiştir</button></div></div>';
    onayIste(h, null);
}
// 🏅 madalya rengi: 1 altın, 2 gümüş, 3 bronz; "İlk 4 kalsın" modunda 4. mavi (Işıklı Kartlar kürsüsüyle aynı renkler)
function yzsMadalya(d, r) { if (!r || !(r.toplam > 0) || yzSiraGizli(d, r)) return ''; if (r.sira <= 3) return 'm' + r.sira; return r.sira === 4 && yzSiraModu(d) === 'ilk4' ? 'm4' : ''; }
// Sahnedeki sporcu: hedefte oklar uçar, seri sayılır, analiz çipleri, SERİ SERİ şeridi. Mola kişi slaytı da bunu kullanır (v481).
function yzsSpotCiz(sahne, o, sk, sSeri, anim, ek) {
    ek = ek || {}; let d = o.durum, yuz = yzYuz(d), skor = yzSkor(o, sk);
    let kon = yzsOkNoktalari(o, sk, yuz.halka), simdi = kon.filter(function (p) { return p.seri === sSeri; }).sort(function (a, b) { return (a.n || 99) - (b.n || 99); }), onceki = kon.filter(function (p) { return p.seri !== sSeri; }).slice(-60);
    let oklar = sSeri >= 0 ? skor[sSeri] : [], r = ek.r || { toplam: 0, sira: '-' }, sp = sSeri >= 0 ? yzTop(oklar) : 0, an = yzsAnaliz(o, sk, yuz.R || 24), temsili = simdi.some(function (p) { return p.t; }), md = yzsMadalya(d, r);
    let cip = [];
    if (an.on) cip.push('<i class="s">10 × ' + an.on + (an.x ? ' <small>(X ' + an.x + ')</small>' : '') + '</i>');
    if (an.en && an.seriler.length > 1) cip.push('<i>⭐ en iyi ' + an.en.p + '</i>');
    if (an.gid) cip.push('<i>' + an.gid.ok + ' ' + an.gid.ad + '</i>');
    if (an.yon) cip.push('<i>' + an.yon.ok + ' ' + an.yon.ad.toLowerCase() + '</i>');
    if (an.iska) cip.push('<i class="m">ıska ' + an.iska + '</i>');
    sahne.classList.remove('gir'); void sahne.offsetWidth; if (anim) sahne.classList.add('gir');
    sahne.classList.add('yzs-analizli');
    sahne.innerHTML = '<div class="yzs-hkap">' + yzsHedefSVG(yuz.halka, simdi, onceki, anim) + (temsili ? '<span class="yzs-temsili">yerleşim puana göre</span>' : '') + '</div>'
        + '<div class="yzs-kim"><small>' + (ek.ust || '') + esc((d.hedefler || {})[sk] || '') + (sSeri >= 0 ? ' · ' + (sSeri + 1) + '. SERİ' : '') + (ek.etiket || '') + '</small><div class="yzs-ad" style="font-size:' + yzsAdBoy(yzKAd(sk)) + 'px">' + esc(yzKAd(sk)) + '</div>'
        + '<div class="yzs-oklar">' + oklar.map(function (v, j) { let a = yzsRenkAnahtar(v); return '<i style="background:' + YZS_RENK[a] + ';color:' + YZS_YAZI[a] + ';animation-delay:' + (anim ? (0.3 + j * 0.42).toFixed(2) : 0) + 's"' + (anim ? '' : ' class="dur"') + '>' + esc(v) + '</i>'; }).join('') + '</div>'
        + '<div class="yzs-sayi"><div><small>SERİ</small><b data-say="' + sp + '">' + (anim ? 0 : sp) + '</b></div><div><small>TOPLAM</small><b>' + r.toplam + '</b></div><div class="sira' + (md ? ' ' + md : '') + '"><small>SIRA</small><b>' + (yzSiraGizli(d, r) ? '✦' : r.sira + '.') + '</b></div></div>'
        + (cip.length ? '<div class="yzs-an">' + cip.join('') + '</div>' : '')
        + (oklar.length ? '' : '<div class="yzs-not">Henüz skor yok</div>')
        + (ek.dongu ? '<div class="yzs-donbar"><i style="animation-duration:' + ((ek.sure || YZS_DON_SN) / 1000) + 's"></i></div>' : '') + '</div>'
        + yzsGecmisHTML(o, sk, yzFormat(d), sSeri, an, anim);
    if (anim) { let b = sahne.querySelector('[data-say]'), hedef = sp, t0 = performance.now() + 300; (function k(t) { if (!b.isConnected) return; let q = Math.max(0, Math.min(1, (t - t0) / 1900)); b.textContent = Math.round(hedef * (1 - Math.pow(1 - q, 3))); if (q < 1) requestAnimationFrame(k); })(t0); }
}
function yzSahneCiz(el, o) {
    yzsCss();
    let d = o.durum, f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), bloklar = yzsSiraBloklari(o), sira = [].concat.apply([], bloklar.map(function (b) { return b.liste; })), yuz = yzYuz(d), siraMap = {}; // v439 sıralama modu · v481 filtre
    sira.forEach(function (r) { siraMap[r.k] = r; });
    if (_yzs.id !== d.id) { _yzs = { id: d.id, son: {}, spot: null, spotImza: '', gizleZ: null, kur: false }; }
    if (!el.classList.contains('yzs-acik') || !el.querySelector('.yzs-tv')) {
        el.classList.add('yzs-acik'); el.classList.remove('kagit', 'serit-var', 'hs-sayac');
        el.innerHTML = '<div class="yzs-tv"><div class="yzs-sol"><div class="yzs-ust" id="yzs-ust"></div><div class="yzs-sahne" id="yzs-sahne"></div><div class="yzs-bek" id="yzs-bek"></div></div>'
            + '<div class="yzs-tablo"><h3 id="yzs-tbas">SIRALAMA</h3><div class="yzs-tkap" id="yzs-tab"></div></div></div><div class="yzs-kontrol" id="yzs-kontrol"></div>';
        _yzs.spotImza = '';
        el.addEventListener('pointermove', yzsKontrolGoster); el.addEventListener('pointerdown', yzsKontrolGoster);
        setTimeout(yzsKontrolGoster, 50);
    }
    yzsOlcekle(el);
    // sahneye kim çıkar: skoru son değişen sporcu (ilk açılışta bu seride en son girilen, yoksa lider)
    let degisen = null, ilk = !Object.keys(_yzs.son).length;
    sira.forEach(function (r) { let im = r.seriT.join(','); if (!ilk && _yzs.son[r.k] != null && _yzs.son[r.k] !== im) degisen = r.k; _yzs.son[r.k] = im; });
    if (degisen) { _yzs.spot = degisen; _yzs.yeniT = Date.now(); _yzs.donT = Date.now(); _yzs.sirada = false; }
    if (!_yzs.donZ) _yzs.donZ = setInterval(yzsDon, 500);
    if (!_yzs.spot || !siraMap[_yzs.spot]) { let g = yzHedefSirasi(o).filter(function (k) { return siraMap[k] && yzSkor(o, k)[seri]; }); _yzs.spot = g.length ? g[g.length - 1] : (sira[0] && sira[0].k) || null; }
    // üst: sayaç + seri
    let bek = yzBekleyenler(o, seri);
    el.querySelector('#yzs-ust').innerHTML = yzSayacHTML(o, 'yz-tv-sayac') + '<div class="yzs-seri"><small>SERİ</small><b>' + (seri + 1) + '<span>/' + f.seri + '</span></b></div>'
        + '<div class="yzs-kimlik"><small>DAĞ S.K. · ' + esc(d.ayar.mesafe) + '</small><b>SIRALAMA TURU</b></div>';
    // sahne
    let sk = _yzs.spot, sahne = el.querySelector('#yzs-sahne'), molaV = yzsMolaAktif(o);
    if (molaV) { _yzs.spotImza = ''; yzsMolaCiz(el, o, false); }
    else if (sk) {
        let skor = yzSkor(o, sk), sSeri = skor[seri] ? seri : (function () { for (let i = skor.length - 1; i >= 0; i--) if (skor[i]) return i; return -1; })();
        let imza = sk + '|' + (siraMap[sk] ? siraMap[sk].seriT.join(',') + '|' + siraMap[sk].sira + '|' + yzSiraGizli(d, siraMap[sk]) : '') + '|' + sSeri + '|' + yuz.halka;
        if (imza !== _yzs.spotImza) {
            let anim = !!degisen || !_yzs.spotImza; _yzs.spotImza = imza;
            yzsSpotCiz(sahne, o, sk, sSeri, anim, { r: siraMap[sk], etiket: _yzs.sirada ? ' · SIRAYLA' : '', dongu: _yzs.sirada || !degisen, sure: YZS_DON_SN });
        }
    } else { sahne.classList.remove('yzs-analizli'); sahne.innerHTML = '<div class="yzs-kim"><div class="yzs-ad">DAĞ S.K.</div><div class="yzs-not">' + (sira.length ? 'İlk skor girilince burada' : 'Bu filtrede sporcu yok') + '</div></div>'; }
    // bekleyenler
    if (!molaV) el.querySelector('#yzs-bek').innerHTML = bek.length ? '<em>Bu seriyi bekleyenler (' + bek.length + ')</em>' + bek.map(function (k) { return '<span>' + esc(yzKisaAd(yzKAd(k))) + '</span>'; }).join('') : '<em>✓ Herkes girdi · sıradaki seri</em>';
    // sıralama: kalıcı satırlar, yeni yere kayar
    // v481: filtre (yaş grubu / yay) + ayrı sıralanan gruplar başlıklı; ilk 4 madalya renkleri
    let fy = yzsFiltreYazi(o); el.querySelector('#yzs-tbas').innerHTML = 'SIRALAMA' + (fy ? '<span>' + esc(fy) + '</span>' : '');
    let tab = el.querySelector('#yzs-tab'), basN = bloklar.filter(function (b) { return b.ad; }).length, n = Math.max(1, sira.length + basN * 0.8), satH = Math.max(24, Math.min(58, Math.floor(930 / n))), fs = Math.round(satH * 0.68), y = 0, bH = Math.round(satH * 0.8);
    tab.querySelectorAll('.yzs-tsat').forEach(function (s) { if (!siraMap[s.getAttribute('data-k')]) s.remove(); });
    tab.querySelectorAll('.yzs-tgrup').forEach(function (s) { s.remove(); });
    bloklar.forEach(function (bl) {
        if (bl.ad) { let h = document.createElement('div'); h.className = 'yzs-tgrup'; h.style.top = y + 'px'; h.style.height = bH + 'px'; h.style.fontSize = Math.max(16, Math.round(satH * 0.42)) + 'px'; h.textContent = ((bl.ikon || '') + ' ' + bl.ad).trim() + ' · ' + bl.liste.length; tab.appendChild(h); y += bH; }
        bl.liste.forEach(function (r) {
            let sat = null; tab.querySelectorAll('.yzs-tsat').forEach(function (s) { if (s.getAttribute('data-k') === r.k) sat = s; });
            if (!sat) { sat = document.createElement('button'); sat.type = 'button'; sat.className = 'yzs-tsat'; sat.setAttribute('data-k', r.k); sat.style.top = y + 'px'; sat.innerHTML = '<span class="r"></span><span class="n"></span><span class="s"></span><span class="t"></span>'; tab.appendChild(sat); }
            sat.onclick = function () { yzGirisAc(yzEnc(r.k), seri); };
            sat.style.top = y + 'px'; sat.style.height = satH + 'px'; sat.style.fontSize = fs + 'px'; y += satH;
            let md = yzsMadalya(d, r); ['m1', 'm2', 'm3', 'm4'].forEach(function (c) { sat.classList.toggle(c, md === c); });
            sat.classList.toggle('aktif', r.k === sk);
            let t = yzSkor(o, r.k)[seri];
            sat.querySelector('.r').textContent = yzSiraGizli(d, r) ? '✦' : r.sira; sat.querySelector('.n').textContent = yzKisaAd(yzKAd(r.k)); sat.querySelector('.s').textContent = t ? '+' + yzTop(t) : ''; sat.querySelector('.t').textContent = r.toplam;
        });
    });
    // yönetim düğmeleri
    el.querySelector('#yzs-kontrol').innerHTML = '<button class="yz-tv-k" onclick="yzTvKapat()">✕ Kapat</button>' + yzTvKontrolHTML(o) + '<button class="yz-tv-k' + (yzsFiltreYazi(o) ? ' ana' : '') + '" onclick="yzsFiltreMenu()" title="Yaş grubu, klasik / makaralı yay, ayrı sıralama">🔎 Filtre</button>' +'<button class="yz-tv-k" onclick="yzTvGorunumSec(\'kartlar\')" title="Işıklı Kartlar">✨ Kartlar</button><button class="yz-tv-k" onclick="yzTvGorunumSec(\'hatlar\')" title="Her hedef bir sütun, fotoğraflı">🎯 Hatlar</button><button class="yz-tv-k" onclick="yzTvGorunumSec(\'tablo\')" title="Eski tablo görünümü">📋 Tablo</button>';
}
function yzsCss() {
    if (document.getElementById('yzs-css')) return;
    if (!document.getElementById('yzs-font')) { let l = document.createElement('link'); l.id = 'yzs-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@700;800;900&display=swap'; document.head.appendChild(l); }
    let st = document.createElement('style'); st.id = 'yzs-css';
    st.textContent = [
        '#yz-tv.yzs-acik{background:radial-gradient(1100px 820px at 26% 55%,#3a1608 0%,#170905 55%,#0c0604 100%)!important;padding:0!important;overflow:hidden;color:#fff4e6}',
        '#yz-tv.yzs-acik .yzs-tv{position:absolute;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;font-family:"Big Shoulders Display","Saira Condensed","Arial Narrow",system-ui,sans-serif}',
        '.yzs-sol{position:absolute;left:56px;top:40px;bottom:40px;width:1080px}',
        '.yzs-ust{position:absolute;left:0;top:0;right:0;height:120px;display:flex;align-items:center;gap:28px}',
        '#yz-tv.yzs-acik .yzs-ust .yz-sayac{display:flex;flex-direction:column;justify-content:center;align-items:flex-start;min-width:300px;height:116px;padding:0 34px;border-radius:999px;background:#3b302a;color:#fff;transition:background .4s;box-shadow:none;border:0;margin:0}',
        '#yz-tv.yzs-acik .yzs-ust .yz-sayac .yz-sayac-alt{font:800 22px system-ui,sans-serif;letter-spacing:.25em;opacity:.9}',
        '#yz-tv.yzs-acik .yzs-ust .yz-sayac .yz-sayac-sure{font-size:84px;font-weight:900;line-height:.9;font-variant-numeric:tabular-nums}',
        '#yz-tv.yzs-acik .yz-sayac.hazirlik{background:#e53935;color:#fff}#yz-tv.yzs-acik .yz-sayac.atis{background:#1fbf6b;color:#03140b}#yz-tv.yzs-acik .yz-sayac.son{background:#ffc93c;color:#1d1400}#yz-tv.yzs-acik .yz-sayac.bitti{background:#7f1d1d;color:#fff}',
        '.yzs-seri small,.yzs-kimlik small{display:block;font:800 22px system-ui,sans-serif;letter-spacing:.3em;color:#ff8a3d}',
        '.yzs-seri b{font-size:96px;font-weight:900;line-height:.9}.yzs-seri b span{font-size:50px;opacity:.6}',
        '.yzs-kimlik{margin-left:auto;text-align:right}.yzs-kimlik b{font-size:56px;font-weight:900;line-height:1}',
        '.yzs-sahne.gir{animation:yzsGir .5s ease-out}@keyframes yzsGir{from{opacity:0;transform:translateX(40px)}}',
        '.yzs-sahne{position:absolute;left:0;right:0;top:150px;bottom:110px;display:grid;grid-template-columns:600px minmax(0,1fr);gap:44px;align-items:center}',
        '.yzs-hedef{width:600px;height:600px;filter:drop-shadow(0 30px 50px #000a)}',
        '.yzs-pin{transform-box:fill-box;transform-origin:center}.yzs-pin.dus{animation:yzsDus .55s cubic-bezier(.2,1.6,.4,1) backwards}',
        '@keyframes yzsDus{0%{transform:translate(40%,-260%) scale(1.6);opacity:0}55%{opacity:1}100%{transform:none}}',
        '.yzs-kim small{display:block;font:800 24px system-ui,sans-serif;letter-spacing:.3em;color:#ff8a3d}',
        '.yzs-ad{font-size:112px;font-weight:900;line-height:.92;text-transform:uppercase;overflow-wrap:normal;word-break:keep-all}',
        '.yzs-oklar{display:flex;flex-wrap:wrap;gap:8px;margin:26px 0 18px}',
        '.yzs-oklar i{font-style:normal;width:64px;height:64px;border-radius:50%;display:grid;place-items:center;font-size:34px;font-weight:900;animation:yzsPop .55s cubic-bezier(.2,1.8,.4,1) backwards}.yzs-oklar i.dur{animation:none}',
        '@keyframes yzsPop{0%{transform:scale(.2);opacity:0}65%{transform:scale(1.2);opacity:1}100%{transform:none}}',
        '.yzs-sayi{display:flex;gap:48px;align-items:flex-end}.yzs-sayi small{display:block;font:700 22px system-ui,sans-serif;opacity:.7}.yzs-sayi b{font-size:130px;font-weight:900;line-height:.85;font-variant-numeric:tabular-nums}.yzs-sayi .sira b{color:#ff8a3d}',
        '.yzs-not{font:700 26px system-ui,sans-serif;opacity:.6;margin-top:14px}',
        // v480 analizli sahne: hedef + kim üstte, SERİ SERİ şeridi altta
        '.yzs-sahne.yzs-analizli{grid-template-columns:500px minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;row-gap:22px;column-gap:44px}',
        '.yzs-hkap{position:relative;width:500px;height:500px;align-self:center}.yzs-analizli .yzs-hedef{width:500px;height:500px}',
        '.yzs-temsili{position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);font:700 17px system-ui,sans-serif;opacity:.45;white-space:nowrap}',
        '.yzs-analizli .yzs-kim{align-self:center;min-width:0}.yzs-analizli .yzs-oklar{margin:18px 0 14px}.yzs-analizli .yzs-oklar i{width:58px;height:58px;font-size:30px}.yzs-analizli .yzs-sayi b{font-size:108px}',
        '.yzs-dalga{transform-box:fill-box;transform-origin:center;animation:yzsDalga .9s ease-out both}@keyframes yzsDalga{0%{transform:scale(.2);opacity:0}12%{opacity:.9}100%{transform:scale(1.9);opacity:0}}',
        '.yzs-an{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}.yzs-an i{font:800 26px system-ui,sans-serif;font-style:normal;white-space:nowrap;letter-spacing:0;padding:6px 16px;border-radius:999px;background:#ffffff18;animation:yzsGir .5s 1.6s backwards}.yzs-an i small{display:inline;font:inherit;font-size:.75em;letter-spacing:0;color:inherit;opacity:.8}.yzs-an i.s{background:#f7d23e;color:#2a2200}.yzs-an i.m{background:#4a4f5a}',
        '.yzs-donbar{margin-top:20px;height:6px;border-radius:3px;background:#ffffff14;overflow:hidden;max-width:420px}.yzs-donbar i{display:block;height:100%;background:#ff8a3d;animation:yzsDol linear both}@keyframes yzsDol{from{width:0}to{width:100%}}',
        '.yzs-gecmis{grid-column:1/-1;min-width:0}.yzs-g-bas{display:flex;align-items:center;gap:10px;margin-bottom:8px;font:800 20px system-ui,sans-serif;letter-spacing:.3em;color:#ff8a3d}.yzs-g-bas span{margin-left:auto;letter-spacing:0;color:#fff4e6;opacity:.85;font-weight:700;font-size:22px}.yzs-g-bas span b{color:#ffd27a;font-size:28px}',
        '.yzs-g-kap{display:grid;gap:12px}.yzs-g{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:16px;background:#ffffff0d;border:2px solid #ffffff12;animation:yzsGir .45s backwards;min-width:0}',
        '.yzs-g small{font:800 16px system-ui,sans-serif;letter-spacing:.12em;opacity:.75}.yzs-g b{font-size:38px;font-weight:900;line-height:.9;font-variant-numeric:tabular-nums}',
        '.yzs-g-ok{display:flex;flex-wrap:wrap;gap:4px;min-height:28px}.yzs-g-ok i{font-style:normal;border-radius:50%;display:grid;place-items:center;font-weight:900;font-family:system-ui,sans-serif}.yzs-g-ok em{font-style:normal;opacity:.4;font-size:28px}',
        '.yzs-g.su{border-color:#ff8a3d;background:#ff6a1a26}.yzs-g.en small{color:#ffd23f;opacity:1}.yzs-g.en b{color:#ffd23f}.yzs-g.bos{opacity:.35}',
        '.yzs-bek{position:absolute;left:0;right:0;bottom:0;display:flex;gap:10px;align-items:center;overflow:hidden;font:700 24px system-ui,sans-serif;white-space:nowrap}',
        '.yzs-bek span{flex-shrink:0;background:#ffffff16;border-radius:999px;padding:8px 16px}.yzs-bek em{font-style:normal;opacity:.75;margin-right:6px;flex-shrink:0}',
        '.yzs-tablo{position:absolute;right:56px;top:40px;bottom:40px;width:680px;background:#00000055;border:2px solid #ffffff14;border-radius:28px;padding:20px 22px}',
        '.yzs-tablo h3{margin:0 0 10px;font:800 22px system-ui,sans-serif;letter-spacing:.3em;color:#ff8a3d}',
        '.yzs-tkap{position:relative;height:930px}',
        '.yzs-tsat{position:absolute;left:0;right:0;display:grid;grid-template-columns:1.6em minmax(0,1fr) 2.4em 2.8em;align-items:center;gap:.35em;padding:0 .3em;border:0;border-radius:10px;background:transparent;color:#fff4e6;font-family:inherit;font-weight:800;text-align:left;cursor:pointer;transition:top .9s cubic-bezier(.3,1.25,.5,1),background .3s}',
        '.yzs-tsat:hover{background:#ffffff10}.yzs-tsat .r{text-align:center;color:#ffb27a}.yzs-tsat .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yzs-tsat .s{text-align:right;color:#ffffffaa;font-size:.8em}.yzs-tsat .t{text-align:right;font-variant-numeric:tabular-nums}',
        '.yzs-tsat.aktif{background:linear-gradient(90deg,#ff6a1a66,transparent);box-shadow:inset 0 0 0 3px #ff8a3d}',
        // v481 madalya renkleri (1 altın · 2 gümüş · 3 bronz · İlk 4 modunda 4. mavi) + filtre başlığı + grup başlıkları
        '.yzs-tsat .r{display:grid;place-items:center;width:1.3em;height:1.3em;justify-self:center;border-radius:50%;font-size:.9em}',
        '.yzs-tsat.m1{background:linear-gradient(90deg,#ffcc3340,transparent 75%)}.yzs-tsat.m1 .r{background:#ffcc33;color:#2a1f00;box-shadow:0 0 .5em #ffcc3399}.yzs-tsat.m1 .t{color:#ffcc33}',
        '.yzs-tsat.m2{background:linear-gradient(90deg,#cfd8e638,transparent 75%)}.yzs-tsat.m2 .r{background:#cfd8e6;color:#1b2230;box-shadow:0 0 .5em #cfd8e688}.yzs-tsat.m2 .t{color:#e3e9f2}',
        '.yzs-tsat.m3{background:linear-gradient(90deg,#e0915a40,transparent 75%)}.yzs-tsat.m3 .r{background:#e0915a;color:#2a1200;box-shadow:0 0 .5em #e0915a88}.yzs-tsat.m3 .t{color:#f0a36b}',
        '.yzs-tsat.m4{background:linear-gradient(90deg,#7fc8ff30,transparent 75%)}.yzs-tsat.m4 .r{background:#7fc8ff;color:#04202e}.yzs-tsat.m4 .t{color:#9dd5ff}',
        '.yzs-sayi .sira.m1 b{color:#ffcc33}.yzs-sayi .sira.m2 b{color:#dfe6ef}.yzs-sayi .sira.m3 b{color:#e0915a}.yzs-sayi .sira.m4 b{color:#7fc8ff}',
        '.yzs-tablo h3 span{margin-left:14px;color:#ffd27a;letter-spacing:.06em;text-transform:uppercase}',
        '.yzs-tgrup{position:absolute;left:0;right:0;display:flex;align-items:flex-end;padding:0 .4em 3px;font-family:system-ui,sans-serif;font-weight:800;letter-spacing:.12em;color:#7cc7ff;text-transform:uppercase;border-bottom:1px solid #ffffff22;box-sizing:border-box}',
        '.yzs-kontrol{position:fixed;left:0;right:0;bottom:0;z-index:5;display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center;padding:14px max(16px,env(safe-area-inset-right,0px)) calc(14px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));background:linear-gradient(transparent,#000d 45%);transition:opacity .4s}',
        '.yzs-kontrol.gizli{opacity:0;pointer-events:none}.yzs-kontrol .yz-tv-kontrol{display:contents}',
        '@media (prefers-reduced-motion:reduce){.yzs-tsat{transition:none}}'
    ].join('\n');
    document.head.appendChild(st);
}

// ☕ MOLA ANALİZİ (2026-11-09, v398; kullanıcı: "molada sporcular dönmüyor; bütün okların sıcak analizi, görseller güzel olsun, merak ettirsin" —
// "Tablo kısmında yapmışsın ama Sahne kısmında yapmamışsın"). Mola sürerken sahne slayt gibi döner:
//   🔥 sınıfın ısı haritası (bu turun bütün okları) → 🥁 ödül kartları ("Merkeze en yakın grup kimin?" — 2,4 sn bulanık, sonra açılır)
//   → aralarda her sporcunun kendi ısı haritası + seri çubukları. Yalnız hedefe dokunarak girilmiş oklar haritaya girer.
var YZS_MOLA_SN = 8500, YZS_ODUL_SN = 10000;
var YZS_TERMAL = [[0, [56, 189, 248]], [0.3, [74, 222, 128]], [0.55, [250, 204, 21]], [0.78, [249, 115, 22]], [1, [220, 38, 38]]];
function yzsMolaAktif(o) { let m = typeof yzMolaDurum === 'function' ? yzMolaDurum(o) : null; return m && !m.bitti ? m : null; }
function yzsTermal(a) { for (let i = 1; i < YZS_TERMAL.length; i++) if (a <= YZS_TERMAL[i][0]) { let p = YZS_TERMAL[i - 1], q = YZS_TERMAL[i], t = (a - p[0]) / (q[0] - p[0]); return [0, 1, 2].map(function (j) { return p[1][j] + (q[1][j] - p[1][j]) * t; }); } return YZS_TERMAL[4][1]; }
// Her ok yumuşak bir leke; yoğunluk mavi → yeşil → sarı → turuncu → kırmızı, kademe sınırlarında eş yükselti çizgisi
function yzsIsiCiz(cv, pts, W, rad) {
    cv.width = cv.height = W; let c = cv.getContext('2d'); if (!c || !pts.length) return;
    let b = function (x) { return (x + 1.14) / 2.28 * W; }, R = W * (rad || 0.1);
    pts.forEach(function (p) { let x = b(p.x), y = b(p.y), g = c.createRadialGradient(x, y, 0, x, y, R); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - R, y - R, 2 * R, 2 * R); });
    let im = c.getImageData(0, 0, W, W), px = im.data, n = W * W, A = new Float32Array(n), mx = 0;
    for (let i = 0; i < n; i++) { A[i] = px[i * 4 + 3]; if (A[i] > mx) mx = A[i]; }
    let kat = function (a) { return a < 0.35 ? 0 : a < 0.6 ? 1 : a < 0.85 ? 2 : 3; };
    for (let i = 0; i < n; i++) {
        let a = A[i] / (mx || 1), j = i * 4;
        if (a < 0.08) { px[j + 3] = 0; continue; }
        let r = yzsTermal(a), ka = kat(a), sinir = (i % W) < W - 1 && i + W < n && (ka !== kat(A[i + 1] / mx) || ka !== kat(A[i + W] / mx));
        px[j] = sinir ? 255 : r[0]; px[j + 1] = sinir ? 255 : r[1]; px[j + 2] = sinir ? 255 : r[2]; px[j + 3] = sinir ? 150 : Math.min(205, 40 + a * 175);
    }
    c.putImageData(im, 0, 0);
}
function yzsYon(gr, R) {
    if (!gr) return null; let cx = gr.mx * R, cy = gr.my * R;
    if (Math.hypot(cx, cy) < 2.5) return { ad: 'TAM MERKEZ', ok: '🎯' };
    let d = Math.abs(cy) >= 2 ? (cy < 0 ? 'ÜST' : 'ALT') : '', y = Math.abs(cx) >= 2 ? (cx > 0 ? 'SAĞ' : 'SOL') : '';
    let ok = { 'SAĞÜST': '↗', 'SOLÜST': '↖', 'SAĞALT': '↘', 'SOLALT': '↙', 'ÜST': '↑', 'ALT': '↓', 'SAĞ': '→', 'SOL': '←' }[y + d] || '';
    return { ad: (y && d ? y + ' ' + d : y || d), ok: ok };
}
function yzsMolaVeri(o) {
    let d = o.durum, yuz = yzYuz(d), sira = [], kisiler = [];
    yzsSiraBloklari(o).forEach(function (b) { sira = sira.concat(b.liste); }); // v481: filtre molada da geçerli
    yzHedefSirasi(o).forEach(function (k) {
        if (!sira.some(function (r) { return r.k === k; })) return;
        let sk = yzSkor(o, k), seriler = []; sk.forEach(function (s, i) { if (s) seriler.push({ i: i, p: yzTop(s), oklar: s }); }); if (!seriler.length) return;
        let kon = yzKonumlar(o, k), on = 0, x = 0, ok = 0, iska = 0;
        sk.forEach(function (s) { (s || []).forEach(function (v) { v = String(v); ok++; if (v === 'X') { x++; on++; } else if (v === '10') on++; else if (v === 'M') iska++; }); });
        let enIyi = seriler.slice().sort(function (a, b) { return b.p - a.p; })[0], ort = seriler.reduce(function (a, s) { return a + s.p; }, 0) / seriler.length;
        kisiler.push({ k: k, ad: yzKAd(k), kon: kon, gr: kon.length >= 3 ? yzGrup(kon) : null, seriler: seriler, enIyi: enIyi, r: sira.find(function (r) { return r.k === k; }) || { toplam: 0, sira: '-' }, on: on, x: x, ok: ok, iska: iska, ort: ort, son: seriler[seriler.length - 1] });
    });
    let tum = []; kisiler.forEach(function (k) { tum = tum.concat(k.kon); });
    return { yuz: yuz, kisiler: kisiler, tum: tum };
}
function yzsMolaSlaytlar(v) {
    let K = v.kisiler, R = v.yuz.R || 24, odul = [], gruplu = K.filter(function (k) { return k.gr && k.kon.length >= 6; });
    let enAz = function (l, f) { return l.slice().sort(function (a, b) { return f(a) - f(b); })[0]; };
    if (gruplu.length >= 2) {
        let m = enAz(gruplu, function (k) { return Math.hypot(k.gr.mx, k.gr.my); });
        odul.push({ tip: 'odul', ikon: '🎯', soru: 'MERKEZE EN YAKIN GRUP KİMİN?', kisi: m, alt: 'Grubunun ortası tam merkeze ' + Math.max(1, Math.round(Math.hypot(m.gr.mx, m.gr.my) * R)) + ' cm' });
        let s = enAz(gruplu, function (k) { return k.gr.yay; });
        odul.push({ tip: 'odul', ikon: '🤏', soru: 'EN SIKI GRUBU KİM ATTI?', kisi: s, alt: 'Okları ortalama ' + Math.max(1, Math.round(s.gr.yay * R)) + ' cm aralıkla, kümelenmiş!' });
    }
    if (K.length >= 2) {
        let b = enAz(K, function (k) { return -k.enIyi.p; });
        odul.push({ tip: 'odul', ikon: '🔥', soru: 'TURUN EN İYİ SERİSİ KİMDE?', kisi: b, alt: (b.enIyi.i + 1) + '. seride ' + b.enIyi.p + ' puan', oklar: b.enIyi.oklar });
        let x = enAz(K, function (k) { return -(k.on * 10 + k.x); });
        if (x.on > 0) odul.push({ tip: 'odul', ikon: '💥', soru: 'EN ÇOK 10 VURAN KİM?', kisi: x, alt: x.on + ' tane 10' + (x.x ? ' (' + x.x + ' tanesi X!)' : '') });
        let fl = K.filter(function (k) { return k.seriler.length >= 3; }), f = fl.length ? enAz(fl, function (k) { return -(k.son.p - k.ort); }) : null;
        if (f && f.son.p - f.ort >= 1) odul.push({ tip: 'odul', ikon: '📈', soru: 'FORMU EN ÇOK YÜKSELEN KİM?', kisi: f, alt: 'Son serisi kendi ortalamasından +' + Math.round(f.son.p - f.ort) + ' puan' });
    }
    let kisi = K.map(function (k) { return { tip: 'kisi', kisi: k }; }), sl = [];
    if (v.tum.length >= 6) sl.push({ tip: 'sinif' });
    odul.forEach(function (o) { sl.push(o); sl = sl.concat(kisi.splice(0, 2)); });
    return sl.concat(kisi);
}
function yzsMolaCiz(el, o, tick) {
    let sahne = el.querySelector('#yzs-sahne'); if (!sahne) return;
    let M = _yzs.mola, simdi = Date.now();
    if (!M || M.id !== o.mola.basla) M = _yzs.mola = { id: o.mola.basla, i: -1, t: 0, s: null, n: 0 };
    let yeni = M.i < 0 || (tick && simdi - M.t >= (M.s && M.s.tip === 'odul' ? YZS_ODUL_SN : YZS_MOLA_SN));
    if (!yeni && sahne.getAttribute('data-mola') === M.id + '/' + M.i) return;
    let v = yzsMolaVeri(o);
    if (yeni) {
        let sl = yzsMolaSlaytlar(v);
        if (!sl.length) { sahne.classList.remove('yzs-analizli'); M.i = 0; M.t = simdi; sahne.innerHTML = '<div class="yzs-kim yzs-mola"><div class="yzs-ad">☕ MOLA</div><div class="yzs-not">İlk skorlar girilince burada analiz döner</div></div>'; return; }
        M.i = (M.i + 1) % sl.length; M.n = sl.length; M.s = sl[M.i]; M.t = simdi;
    }
    let s = M.s; if (!s) return;
    sahne.setAttribute('data-mola', M.id + '/' + M.i);
    // v481 (kullanıcı: "mola kısmında da bu animasyonlar her sporcu için devam etsin"): kişi slaytı = sahnedeki gibi oklar uçar + SERİ SERİ
    if (s.tip === 'kisi') {
        let kk = s.kisi.k, skr = yzSkor(o, kk), si = -1; for (let i = skr.length - 1; i >= 0; i--) if (skr[i]) { si = i; break; }
        yzsSpotCiz(sahne, o, kk, si, true, { r: s.kisi.r, ust: '☕ MOLA · ', dongu: true, sure: YZS_MOLA_SN });
        let bk = el.querySelector('#yzs-bek'); if (bk) { let d0 = o.durum, f0 = yzFormat(d0); bk.innerHTML = '<em>☕ Mola · sonra ' + (Math.min(d0.seri, f0.seri - 1) + 1) + '. seri · analiz ' + (M.i + 1) + '/' + M.n + '</em>'; }
        return;
    }
    if (s.kisi) s.kisi = v.kisiler.find(function (k) { return k.k === s.kisi.k; }) || s.kisi;
    let yuz = v.yuz, R = yuz.R || 24, pts, bas, govde, gizem = s.tip === 'odul';
    let nokta = '<div class="yzs-m-nokta">' + Array.from({ length: Math.min(M.n, 24) }, function (_, i) { return '<i' + (i === M.i % 24 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>';
    if (s.tip === 'sinif') {
        pts = v.tum; let gr = yzGrup(pts), yon = yzsYon(gr, R), on = 0, x = 0, iska = 0, ok = 0;
        v.kisiler.forEach(function (k) { on += k.on; x += k.x; iska += k.iska; ok += k.ok; });
        bas = '🔥 SINIFIN ISI HARİTASI';
        govde = '<div class="yzs-m-buyuk">' + ok + '<small> OK</small></div><div class="yzs-m-alt">' + v.kisiler.length + ' sporcu · ' + pts.length + ' ok hedefte işaretli</div>'
            + (yon ? '<div class="yzs-m-yon"><span>' + yon.ok + '</span><div><small>EN SICAK BÖLGE</small><b>' + yon.ad + '</b></div></div>' : '')
            + '<div class="yzs-m-cip"><i class="s">10 · ' + on + '</i><i class="x">X · ' + x + '</i><i class="m">ISKA · ' + iska + '</i></div>'
            + '<div class="yzs-m-merak">🥁 Sırada ödüller… kim kazandı?</div>';
    } else {
        let k = s.kisi; pts = k.kon; let yon = yzsYon(k.gr, R), mxP = Math.max(30, Math.max.apply(null, k.seriler.map(function (x) { return x.p; })));
        let bar = '<div class="yzs-m-bar">' + k.seriler.map(function (x) { return '<i class="' + (x === k.enIyi ? 'en' : '') + '" style="height:' + Math.max(6, Math.round(x.p / mxP * 100)) + '%"><b>' + x.p + '</b></i>'; }).join('') + '</div>';
        let sayi = '<div class="yzs-m-sayi"><div><small>TOPLAM</small><b>' + k.r.toplam + '</b></div><div class="sira"><small>SIRA</small><b>' + k.r.sira + '.</b></div></div>';
        if (s.tip === 'odul') {
            bas = s.ikon + ' ' + s.soru;
            govde = '<div class="yzs-m-gizem"><div class="yzs-m-ad" style="font-size:' + Math.min(96, yzsAdBoy(k.ad)) + 'px">' + esc(k.ad) + '</div><div class="yzs-m-davul">🥁</div></div>'
                + '<div class="yzs-m-odul">' + esc(s.alt) + '</div>'
                + (s.oklar ? '<div class="yzs-oklar">' + s.oklar.map(function (q) { let a = yzsRenkAnahtar(String(q)); return '<i class="dur" style="background:' + YZS_RENK[a] + ';color:' + YZS_YAZI[a] + '">' + esc(q) + '</i>'; }).join('') + '</div>' : '')
                + sayi;
        } else {
            bas = '🔍 KİŞİSEL ANALİZ' + ((o.durum.hedefler || {})[k.k] ? ' · ' + esc(o.durum.hedefler[k.k]) : '');
            govde = '<div class="yzs-m-ad" style="font-size:' + Math.min(96, yzsAdBoy(k.ad)) + 'px">' + esc(k.ad) + '</div>'
                + (yon ? '<div class="yzs-m-yon"><span>' + yon.ok + '</span><div><small>OKLAR EN ÇOK</small><b>' + yon.ad + '</b></div></div>' : '<div class="yzs-m-alt">' + (pts.length ? pts.length + ' ok işaretli' : 'Okları hedefte işaretlenmedi, sadece puan') + '</div>')
                + (k.gr && k.kon.length >= 6 ? '<div class="yzs-m-alt">Grup: <b>' + (k.gr.yay < 0.22 ? 'sıkı 🤏' : k.gr.yay < 0.4 ? 'orta' : 'dağınık') + '</b> · en iyi seri <b>' + k.enIyi.p + '</b></div>' : '<div class="yzs-m-alt">En iyi seri <b>' + k.enIyi.p + '</b> · ' + k.on + ' tane 10</div>')
                + bar + sayi;
        }
    }
    sahne.classList.remove('gir', 'yzs-analizli'); void sahne.offsetWidth; sahne.classList.add('gir');
    sahne.innerHTML = '<div class="yzs-mola-h' + (gizem ? ' gizem' : '') + '">' + yzsHedefSVG(yuz.halka, [], pts.length <= 160 ? pts : [], false) + '<canvas class="yzs-m-isi"></canvas>' + (pts.length ? '' : '<div class="yzs-m-bos">yalnız puan<br>(konum yok)</div>') + '</div>'
        + '<div class="yzs-kim yzs-mola' + (gizem ? ' gizem' : '') + '"><small class="yzs-m-bas">☕ MOLA ANALİZİ</small><div class="yzs-m-baslik">' + bas + '</div>' + govde + nokta + '</div>';
    let cv = sahne.querySelector('.yzs-m-isi'); if (cv && pts.length) yzsIsiCiz(cv, pts, 600, s.tip === 'sinif' ? (pts.length > 60 ? 0.07 : 0.09) : 0.12);
    let bek = el.querySelector('#yzs-bek'); if (bek) { let d = o.durum, f = yzFormat(d); bek.innerHTML = '<em>☕ Mola · sonra ' + (Math.min(d.seri, f.seri - 1) + 1) + '. seri · analiz ' + (M.i + 1) + '/' + M.n + '</em>'; }
}
(function () {
    if (document.getElementById('yzs-mola-css')) return;
    let st = document.createElement('style'); st.id = 'yzs-mola-css';
    st.textContent = [
        '.yzs-mola-h{position:relative;width:600px;height:600px}.yzs-mola-h .yzs-hedef{position:absolute;inset:0}',
        '.yzs-m-isi{position:absolute;inset:0;width:600px;height:600px;animation:yzsIsi 1.6s ease-out both}@keyframes yzsIsi{from{opacity:0;transform:scale(.6)}}',
        '.yzs-m-bos{position:absolute;inset:0;display:grid;place-items:center;text-align:center;font:800 30px system-ui,sans-serif;color:#0009}',
        '.yzs-mola .yzs-m-bas{color:#7cc7ff}.yzs-m-baslik{font-size:54px;font-weight:900;line-height:1;margin:6px 0 18px;color:#ffd27a}',
        '.yzs-m-buyuk{font-size:150px;font-weight:900;line-height:.85}.yzs-m-buyuk small{font-size:54px;opacity:.7}',
        '.yzs-m-alt{font:700 26px system-ui,sans-serif;opacity:.85;margin:10px 0}.yzs-m-alt b{color:#ffd27a}',
        '.yzs-m-yon{display:flex;align-items:center;gap:18px;margin:18px 0}.yzs-m-yon span{width:96px;height:96px;border-radius:50%;background:#ff6a1a;display:grid;place-items:center;font-size:62px;line-height:1;box-shadow:0 0 40px #ff6a1a88;animation:yzsNabiz 1.4s ease-in-out infinite alternate}',
        '.yzs-m-yon small{display:block;font:800 20px system-ui,sans-serif;letter-spacing:.25em;opacity:.7}.yzs-m-yon b{font-size:64px;font-weight:900;line-height:1}',
        '@keyframes yzsNabiz{to{transform:scale(1.08);box-shadow:0 0 70px #ff6a1acc}}',
        '.yzs-m-cip{display:flex;gap:10px;flex-wrap:wrap}.yzs-m-cip i{font:900 30px system-ui,sans-serif;font-style:normal;padding:8px 18px;border-radius:999px;background:#ffffff18}.yzs-m-cip i.s{background:#f7d23e;color:#2a2200}.yzs-m-cip i.x{background:#fff;color:#111}.yzs-m-cip i.m{background:#4a4f5a}',
        '.yzs-m-merak{margin-top:26px;font:800 28px system-ui,sans-serif;color:#ffd27a;animation:yzsNabiz2 1.2s ease-in-out infinite alternate}@keyframes yzsNabiz2{to{opacity:.55}}',
        '.yzs-m-gizem{position:relative}.yzs-m-ad{font-weight:900;line-height:.95;text-transform:uppercase;margin:4px 0 8px}',
        '.yzs-mola.gizem .yzs-m-ad{animation:yzsAc 1s 2.4s both}@keyframes yzsAc{from{filter:blur(26px);opacity:.35;transform:scale(.92)}to{filter:none;opacity:1;transform:none}}',
        '.yzs-m-davul{position:absolute;left:0;top:50%;transform:translateY(-50%);font-size:110px;display:none;pointer-events:none}.yzs-mola.gizem .yzs-m-davul{display:block;animation:yzsDavul 2.5s both}',
        '@keyframes yzsDavul{0%,20%,40%,60%,80%{transform:translateY(-50%) rotate(-12deg)}10%,30%,50%,70%{transform:translateY(-50%) rotate(12deg)}90%{opacity:1}100%{opacity:0;transform:translateY(-50%) scale(2)}}',
        '.yzs-mola-h.gizem .yzs-m-isi,.yzs-mola-h.gizem .yzs-hedef{animation:yzsAc 1s 2.4s both}',
        '.yzs-m-odul{font:800 34px system-ui,sans-serif;color:#9be0ff;margin:6px 0 10px;animation:yzsGir .6s 3s both}',
        '.yzs-mola.gizem .yzs-oklar,.yzs-mola.gizem .yzs-m-sayi{animation:yzsGir .6s 3.3s both}',
        '.yzs-m-bar{display:flex;align-items:flex-end;gap:6px;height:120px;margin:40px 0 18px}.yzs-m-bar i{flex:1;max-width:44px;background:linear-gradient(#ff8a3d,#ff6a1a55);border-radius:8px 8px 3px 3px;position:relative;transform-origin:bottom;animation:yzsBar .9s cubic-bezier(.2,1.4,.4,1) both}.yzs-m-bar i.en{background:linear-gradient(#ffd23f,#ffb000)}',
        '.yzs-m-bar i b{position:absolute;top:-30px;left:50%;transform:translateX(-50%);font:800 20px system-ui,sans-serif}@keyframes yzsBar{from{transform:scaleY(0)}}',
        '.yzs-m-sayi{display:flex;gap:44px;align-items:flex-end}.yzs-m-sayi small{display:block;font:700 22px system-ui,sans-serif;opacity:.7}.yzs-m-sayi b{font-size:100px;font-weight:900;line-height:.85;font-variant-numeric:tabular-nums}.yzs-m-sayi .sira b{color:#ff8a3d}',
        '.yzs-m-nokta{display:flex;gap:8px;margin-top:22px}.yzs-m-nokta i{width:12px;height:12px;border-radius:50%;background:#ffffff30}.yzs-m-nokta i.on{background:#7cc7ff;box-shadow:0 0 10px #7cc7ff}',
        '#yz-tv.yzs-acik .yz-sayac.mola{background:#0f4c75;color:#fff}',
        '@media (prefers-reduced-motion:reduce){.yzs-mola *,.yzs-mola-h *{animation:none!important;filter:none!important;opacity:1!important}}'
    ].join('\n');
    document.head.appendChild(st);
})();
