/* 🎯 Yerler ve fiyat (v658, 2026-12-28) — up* önekli, DAĞ (Para › Yerler ve fiyat) ve Milo (Aidat › Yerler ve fiyat) ORTAK.
   Kullanıcı: "sınıf kapasitelerini düşün" → "bunu da yönetici aidat kısmına ekleyelim, biz görelim, iki taraf için de".
   Yalnız yönetici: veri /api/ucret-plani (sunucuda mali kapı). FİYAT ve İSİM bu dosyaya yazılmaz (dosya herkese açık).
   upCiz(kap, Y): Y = { kulup, url, istek(yol, opt) → json, kisiler(), odemeler(), gelisler(), dersler() → Promise<slot[]>, sinirYaz(id, n), bildir(m, tur) }
   Bir derste birden çok gün olabilir (s.gunler) → her gün ayrı "yer" sayılır. */
const UP = { plan: null, ders: null, Y: null, s: 'yer', q: '', acik: null, hata: false, p: null, z: 0, sor: null, yalniz: false, mesgul: false };
const UP_YENI = '2027-01-30', UP_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const UP_GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const UP_PAKET = { dag: ['Haftada 1 gün', 'Haftada 2 gün', 'Haftada 3 gün'], milo: ['4 ders (haftada 1)', '8 ders (haftada 2)', '12 ders (haftada 3)'] };
const upE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), upTl = n => Math.round(+n || 0).toLocaleString('tr-TR') + ' ₺';
const upIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const upOnce = n => { let d = new Date(); d.setDate(d.getDate() - n); return upIso(d); };
const upR = (x, k) => Math.round(x / k) * k, upNorm = s => String(s || '').toLocaleLowerCase('tr').replace(/i̇|ı/g, 'i').replace(/\s+/g, ' ').trim();
const upSayi = s => { s = String(s || '').replace(/[^\d]/g, ''); return s ? +s : NaN; };

function upYukle(zorla) {
    if (UP.p) return UP.p;
    if (!zorla && UP.plan && UP.ders && Date.now() - UP.z < 60000) return Promise.resolve();
    UP.p = Promise.all([UP.Y.istek(UP.Y.url), UP.Y.dersler()]).then(r => { UP.plan = r[0].plan || {}; UP.ders = r[1] || []; UP.z = Date.now(); UP.hata = false; upPlanBildir(); }, () => { UP.hata = true; }).finally(() => { UP.p = null; });
    return UP.p;
}
function upPlanBildir() { if (UP.Y && UP.Y.planAl) UP.Y.planAl(UP.plan); } // aidat paneli onaylı ücretleri buradan öğrenir
const upYaz = (k, v) => upYazCok({ [k]: v }, 'Kaydedildi');
function upYazCok(l, mesaj) { // hepsi tek istekte gider: ya hepsi yazılır ya hiçbiri
    let y = {}; Object.keys(l).forEach(k => { y[k] = Object.assign({}, UP.plan[k], l[k], { t: Math.max(Date.now(), ((UP.plan[k] || {}).t || 0) + 1) }); });
    return UP.Y.istek(UP.Y.url, { method: 'PUT', keepalive: true, body: JSON.stringify({ kayitlar: y }) }).then(() => { Object.assign(UP.plan, y); upPlanBildir(); UP.Y.bildir(mesaj, 'success'); }, () => UP.Y.bildir('Kaydedilemedi, bağlantıyı kontrol et.', 'error')).then(upTazele);
}

// ---------------------------------------------------------------- hesap
// Haftada n gün gelecek en çok kaç yeni kişi sığar: bir kişi aynı grubun n AYRI dersinde birer yer kullanır.
function upSigan(bos, n) { let k = 0; while (bos.reduce((t, b) => t + Math.min(b, k + 1), 0) >= n * (k + 1)) k++; return k; }
function upDersler() {
    let ak = new Set(UP.Y.kisiler().map(k => upNorm(k.ad))), l = [];
    (UP.ders || []).forEach(s => {
        let kis = [...new Set((s.katilimcilar || []).map(k => k.ad))].filter(a => ak.has(upNorm(a))), gun = (s.gunler && s.gunler.length ? s.gunler : [s.gun]).map(Number);
        gun.forEach(g => l.push({ id: s.id, g, bas: s.baslangicSaat, bit: s.bitisSaat, ad: s.grup || 'Ders', n: kis.length, kis, sinir: +s.kapasite || 0, ozel: /özel|ozel/i.test(s.grup || ''), kenar: g >= 1 && g <= 5 && (s.baslangicSaat < '17:00' || s.baslangicSaat >= '19:00') }));
    });
    return l.sort((a, b) => ((a.g + 6) % 7) - ((b.g + 6) % 7) || a.bas.localeCompare(b.bas));
}
const upBos = x => x.sinir ? Math.max(0, x.sinir - x.n) : 0;
function upGruplar(L) { let m = {}; L.forEach(x => (m[x.ad] = m[x.ad] || []).push(x)); return Object.keys(m).map(ad => { let d = m[ad], b = d.map(upBos); return { ad, d, dolu: d.reduce((t, x) => t + x.n, 0), top: d.reduce((t, x) => t + x.sinir, 0), s1: upSigan(b, 1), s2: upSigan(b, 2), s3: upSigan(b, 3) }; }); }
const upAyEkle = (a, n) => upIso(new Date(+a.slice(0, 4), +a.slice(5) - 1 + n, 1, 12)).slice(0, 7), upAyAd = a => UP_AY[+a.slice(5) - 1];
// Yönetim ana ekranındaki hatırlatma: şimdiki ücreti belli, zammı hesaplı, onayı bekleyen kaç kişi var
function upBekleyen(Y, plan) {
    let s = [UP.Y, UP.plan, UP.ders]; if (!plan || ![1, 2, 3].every(g => +(plan['f:' + g] || {}).eski)) return 0;
    UP.Y = Y; UP.plan = plan; UP.ders = []; try { return upKisiler().filter(x => x.simdi && x.onaylanir).length; } finally { [UP.Y, UP.plan, UP.ders] = s; }
}
function upKisiler() {
    let G = UP.Y.gelisler() || {}, a = UP.plan.ayar, O = {}, L = upDersler(), dag = UP.Y.kulup === 'dag', soy = {}, bugun = upIso(new Date());
    UP.Y.odemeler().forEach(o => { if (o.rec && o.rec.odendi && +o.rec.tutar >= 1000) (O[o.ad] = O[o.ad] || []).push([o.ay, +o.rec.tutar]); });
    let kis = UP.Y.kisiler().filter(k => !k.muaf); kis.forEach(k => { let s = upNorm(k.ad).split(' ').pop(); soy[s] = (soy[s] || 0) + 1; });
    let enBuyuk = Math.max(...[1, 2, 3].map(g => +(UP.plan['f:' + g] || {}).yeni || 0)) || Infinity;
    return kis.map(k => {
        let e = UP.plan['k:' + k.ad] || {}, basAy = a.bas.slice(0, 7), gecerli = e.onay != null && e.onayAy >= basAy; // eski yılın onayı yeni zamda sayılmaz
        // onaydan sonra gelen zamlı ödeme “şimdi” sayılmasın, yoksa aynı kişiye ikinci zam çıkar
        let od = (O[k.ad] || []).filter(o => !gecerli || o[0] < e.onayAy).sort((x, y) => y[0].localeCompare(x[0]))[0], gel = G[k.ad] || [];
        // son ödeme en pahalı aylık paketi aşıyorsa toplu ödemedir → aylık sayılmaz, elle yazılır
        let toplu = !!od && od[1] > enBuyuk * 1.25, simdi = e.simdi != null ? e.simdi : od && !toplu ? od[1] : 0;
        let bas = [gel[0], upOnce(88)].sort().pop() || upOnce(88), hafta = Math.max(2, (Date.parse(bugun) - Date.parse(bas) + 864e5) / 6048e5), haft = gel.filter(t => t >= bas).length / hafta;
        let gun = e.gun || (dag ? haft < 1.4 ? 1 : haft < 2.5 ? 2 : 3 : 2), f = UP.plan['f:' + gun] || {}, hedef = upR((+f.eski || 0) * (e.kardes ? 1 - a.kardes / 100 : 1), 100);
        let yeni = !simdi ? hedef : !hedef ? simdi : simdi >= hedef ? simdi : a.sinir ? Math.min(hedef, upR(simdi * (1 + a.sinir / 100), 100)) : hedef;
        // ✍️ elle yazılan tutar (v678) hesabın yerine geçer; geçen yılın elle tutarı yeni zamda sayılmaz
        let hesap = yeni, elle = e.elle > 0 && e.elleAy >= upAyEkle(basAy, -6); if (elle) yeni = e.elle;
        let ilk = k.katilma || gel[0] || '', ay = new Date(a.bas + 'T12:00:00'); ay.setMonth(ay.getMonth() - 2); let taze = ilk >= upIso(ay), zamAy = taze && basAy !== '2027-01' ? upAyEkle(basAy, 1) : basAy; // v685 kullanıcı kararı: 1 Ocak 2027 yeni başlayanlar dahil herkese, ek ay yok
        let onayli = gecerli && e.onay === yeni && e.onayAy === zamAy, onaylanir = !onayli && yeni > 0 && (yeni > simdi || gecerli || (elle && yeni !== simdi)); // ücreti değişmeyene onay gerekmez
        let yazili = L.filter(x => x.kis.some(n => upNorm(n) === upNorm(k.ad))).length;
        return { k, e, simdi, gun, yeni, hesap, elle, zamAy, gecerli, onayli, onaylanir, taze, toplu, yazili, son: gel[gel.length - 1] || '', ay3: upR(yeni * 3 * (1 - a.ind3 / 100), 100), ay6: upR(yeni * 6 * (1 - a.ind6 / 100), 100), soyad: soy[upNorm(k.ad).split(' ').pop()] > 1 };
    }).filter(x => x.son >= upOnce(45) || x.e.gun || x.e.simdi != null || x.elle || (O[x.k.ad] || []).some(o => o[0] >= upOnce(45).slice(0, 7))) // 45 gündür ne gelen ne ödeyen listede durmasın
        .sort((x, y) => x.k.ad.localeCompare(y.k.ad, 'tr'));
}

// ---------------------------------------------------------------- çizim
const UP_S = {
    yer() {
        let L = upDersler(), D = L.filter(x => !x.ozel), dag = UP.Y.kulup === 'dag', eksik = D.filter(x => !x.sinir), g = upGruplar(D), top = D.reduce((t, x) => t + x.sinir, 0), dolu = D.reduce((t, x) => t + x.n, 0);
        if (!D.length) return '<section class="up-k"><p class="up-n">Ders programı boş. Önce ders ekle.</p></section>';
        let bosT = f => D.filter(f).reduce((t, x) => t + upBos(x), 0), s2 = g.reduce((t, x) => t + x.s2, 0), s3 = g.reduce((t, x) => t + x.s3, 0), f = UP.plan['f:' + (dag ? 1 : 2)] || {}, sig = dag ? bosT(x => !x.kenar) : s2;
        let ust = '<section class="up-k">' + (top ? '<div class="up-uc"><div><b>' + sig + '</b><span>' + (dag ? 'yoğun saatte boş yer' : 'yeni çocuk sığar (8 ders)') + '</span></div><div><b>' + (dag ? bosT(x => x.kenar) : s3) + '</b><span>' + (dag ? 'kenar saatte boş yer' : 'çocuğa 12 ders satılabilir') + '</span></div><div><b>' + (+f.yeni ? upTl(sig * f.yeni) : '–') + '</b><span>' + (dag ? 'yoğun yerler dolarsa ayda (haftada 1 gün)' : 'hepsi dolarsa ayda') + '</span></div></div>' : '') + '<p class="up-n">Haftada ' + D.length + ' ders' + (top ? ', ' + top + ' yer' : '') + ', ' + dolu + ' yazılı.' + (dag ? ' Kenar saat: hafta içi 17.00’den önce ve 19.00’dan sonra başlayan dersler.' : ' 8 ders alan çocuk iki ayrı derste yer kullanır; iki günü de boş olan gruplar sayıldı.') + '</p></section>';
        let sor = eksik.length ? '<section class="up-k up-uy"><h3>' + eksik.length + ' derste kişi sınırı yazılmamış</h3><p class="up-n">Bir derse en fazla kaç kişi alıyorsun? Yazınca boş yerler hesaplanır. Sonra ders ders değiştirebilirsin.</p><div class="up-sr"><input id="up-hep" inputmode="numeric" placeholder="Kaç kişi" aria-label="Bir derse en fazla kaç kişi"><button type="button" class="up-b a" data-up="hep">Bu derslere yaz</button></div></section>' : '';
        let gun = [1, 2, 3, 4, 5, 6, 0].map(d => { let l = L.filter(x => x.g === d); return l.length ? '<section class="up-k"><h3>' + UP_GUN[d] + '</h3>' + l.map(x => { let b = x.sinir - x.n, dr = !x.sinir ? 'sınır yok' : b < 0 ? -b + ' fazla' : b === 0 ? 'dolu' : b + ' boş', o = x.sinir ? Math.min(100, x.n / x.sinir * 100) : 0; return '<div class="up-d"><div class="up-ds"><b>' + upE(x.bas) + '</b><small>' + upE(x.ad) + '</small></div><div class="up-dc"><i class="' + (b <= 0 && x.sinir ? 'dl' : '') + '" style="width:' + o + '%"></i></div><span class="up-dr' + (x.sinir && b <= 0 ? ' dl' : '') + '">' + x.n + (x.sinir ? '/' + x.sinir : '') + ' · ' + dr + '</span><label class="up-ln">Sınır<input inputmode="numeric" data-sinir="' + x.id + '" value="' + (x.sinir || '') + '" placeholder="–" aria-label="' + upE(UP_GUN[d] + ' ' + x.bas + ' ' + x.ad) + ' kişi sınırı"></label></div>'; }).join('') + '</section>' : ''; }).join('');
        let grp = dag ? '' : '<section class="up-k"><h3>Gruplara göre kaç yeni çocuk alınır</h3><div class="up-kay"><table><tr><th>Grup</th><th>Dolu yer</th><th>8 ders</th><th>12 ders</th></tr>' + g.sort((a, b) => b.s2 - a.s2 || a.ad.localeCompare(b.ad, 'tr')).map(x => '<tr><td>' + upE(x.ad) + '</td><td>' + x.dolu + '/' + x.top + '</td><td><b>' + (x.s2 || (x.d.length < 2 ? '–' : 'dolu')) + '</b></td><td>' + (x.d.length < 3 ? '–' : x.s3 || 'dolu') + '</td></tr>').join('') + '</table></div></section>';
        let G = UP.Y.gelisler() || {}, sn = upOnce(30), yok = {}; D.forEach(x => x.kis.forEach(a => { let s = (G[a] || []).slice(-1)[0]; if (!s || s < sn) yok[a] = s || ''; })); let ya = Object.keys(yok).sort((a, b) => a.localeCompare(b, 'tr'));
        let gel = ya.length ? '<section class="up-k"><h3>Yer tutuyor ama 30 gündür gelmiyor (' + ya.length + ')</h3><p class="up-n">Bırakanları dersten çıkarırsan yerleri boşalır.</p><div class="up-ad">' + ya.map(a => '<span>' + upE(a) + '<small>' + (yok[a] ? 'son ' + yok[a].split('-').reverse().slice(0, 2).join('.') : 'hiç gelmedi') + '</small></span>').join('') + '</div></section>' : '';
        return sor + ust + grp + '<div class="up-gn">' + gun + '</div>' + gel;
    },
    fiyat() {
        let a = UP.plan.ayar, P = UP_PAKET[UP.Y.kulup], inp = (k, al, v, et) => '<input inputmode="numeric" data-plan="' + k + '" data-alan="' + al + '" placeholder="Yaz" value="' + (v == null || (!+v && al !== 'ind3' && al !== 'ind6' && al !== 'sinir' && al !== 'kardes') ? '' : (+v).toLocaleString('tr-TR')) + '" aria-label="' + upE(et) + '">';
        let tab = (al, bas, alt) => '<section class="up-k"><h3>' + bas + '</h3><p class="up-n">' + alt + '</p><div class="up-kay"><table><tr><th>Ders</th><th>Aylık</th><th>3 ay peşin</th><th>6 ay peşin</th></tr>' + P.map((ad, i) => { let v = +(UP.plan['f:' + (i + 1)] || {})[al] || 0; return '<tr><td>' + ad + '</td><td>' + inp('f:' + (i + 1), al, v, bas + ' ' + ad) + '</td><td>' + upTl(upR(v * 3 * (1 - a.ind3 / 100), 100)) + '</td><td>' + upTl(upR(v * 6 * (1 - a.ind6 / 100), 100)) + '</td></tr>'; }).join('') + '</table></div></section>';
        let ay = (al, et) => '<label class="up-a">' + et + inp('ayar', al, a[al], et) + '</label>';
        return tab('yeni', 'Yeni gelenler', 'Yeni kayıtta söylenecek fiyat. Kutuya yazınca kaydolur.') + tab('eski', 'Eski veliler', 'Zam gününden sonra varılacak fiyat. Kişi kişi tutarlar “Kime ne kadar”da.')
            + '<section class="up-k"><h3>Kurallar</h3><div class="up-ay">' + ay('ind3', '3 ay peşin indirimi (%)') + ay('ind6', '6 ay peşin indirimi (%)') + ay('sinir', 'Eski veliye en çok zam (%), 0 = sınır yok') + ay('kardes', 'Kardeş indirimi (%)') + '<label class="up-a">Zam günü<input type="date" data-plan="ayar" data-alan="bas" value="' + upE(a.bas) + '"></label></div></section><p class="up-n">Fiyat yazmak tek başına kimsenin aidatını değiştirmez. Yeni ücret, “Kime ne kadar”da onayladığın kişide başlar. Velilere mesaj gitmez.</p>';
    },
    kim() {
        let T = upKisiler(), b = T.filter(x => x.simdi), c = b.reduce((t, x) => t + x.simdi, 0), y = b.reduce((t, x) => t + x.yeni, 0), dag = UP.Y.kulup === 'dag', gt = s => s.split('-').reverse().join('.'), sonra = new Date(UP.plan.ayar.bas + 'T12:00:00'); sonra.setMonth(sonra.getMonth() + 1);
        return ([1, 2, 3].some(g => !+(UP.plan['f:' + g] || {}).eski) ? '<section class="up-k up-uy"><h3>Eski veli fiyatları eksik</h3><p class="up-n">Zamlı ücretlerin hesaplanması için önce fiyatları yaz.</p><button type="button" class="up-b a" data-up="sek" data-s="fiyat" style="margin-top:10px">Fiyatları yaz</button></section>' : '') + '<section class="up-k"><div class="up-uc"><div><b>' + upTl(c) + '</b><span>şimdi, ' + b.length + ' kişi</span></div><div><b>' + upTl(y) + '</b><span>zamdan sonra, kimse ayrılmazsa</span></div><div><b>+ ' + upTl(y - c) + '</b><span>ayda fark</span></div></div><p class="up-n">“Şimdi” son ödemedir; ' + (dag ? 'gün sayısı son üç ayın gelişinden tahmin edilir.' : 'herkes 8 derslik pakette sayılır.') + ' Yanlışsa isme dokunup düzelt; yeni tutarı ya da zam farkını elle de yazabilirsin. Yeni başlayanlara zam ' + gt(upIso(sonra)) + '’te.</p></section>' + upOnayKart(T)
            + '<input class="up-ara" id="up-ara" type="search" autocomplete="off" placeholder="İsim ara" aria-label="İsim ara" value="' + upE(UP.q) + '"><section class="up-k" id="up-kl">' + upKimListe(T) + '</section>';
    }
};
function upOnayKart(T) {
    let on = T.filter(x => x.onayli), kal = T.filter(x => x.simdi && x.onaylanir), bel = T.filter(x => !x.simdi && !x.onayli), dag = UP.Y.kulup === 'dag', ay = UP.plan.ayar.bas.slice(0, 7), ger = T.filter(x => x.gecerli), yeni = upIso(new Date()) <= UP_YENI ? ' <i class="dag-yeni">YENİ</i>' : '';
    if (!on.length && !kal.length && !ger.length && !bel.length) return '';
    let fark = kal.reduce((t, x) => t + x.yeni - x.simdi, 0), b = (d, y, c) => '<button type="button" class="up-b' + (c || '') + '" data-up="' + d + '"' + (UP.mesgul ? ' disabled' : '') + '>' + y + '</button>', alt;
    if (UP.sor === 'hep' && kal.length) alt = '<div class="up-sor" role="alert"><p><b>' + kal.length + ' kişinin yeni ücreti onaylansın mı?</b><br>Beklenen aidat ayda ' + upTl(fark) + ' artar. ' + (dag ? 'Haftada kaç gün geldikleri tahmindir; önce listeye göz at.' : 'Herkes 8 derslik pakette sayıldı; farklı olan varsa önce düzelt.') + '</p><div class="up-c">' + b('hepsi', 'Evet, hepsini onayla', ' a') + b('vazgec', 'Vazgeç') + '</div></div>';
    else if (UP.sor === 'geri' && ger.length) alt = '<div class="up-sor" role="alert"><p><b>' + ger.length + ' kişinin onayı geri alınsın mı?</b><br>Beklenen aidatları yine son ödedikleri tutar olur.</p><div class="up-c">' + b('gerihep', 'Evet, geri al', ' a') + b('vazgec', 'Vazgeç') + '</div></div>';
    else alt = '<div class="up-c">' + (kal.length ? b('sorhep', (on.length ? 'Kalan ' + kal.length + ' kişiyi onayla' : 'Tümünü onayla (' + kal.length + ' kişi)'), ' a') : '') + (kal.length + bel.length && T.length > 8 ? '<button type="button" class="up-b' + (UP.yalniz ? ' on' : '') + '" aria-pressed="' + UP.yalniz + '" data-up="yalniz">Yalnız onay bekleyenler</button>' : '') + (ger.length ? b('sorgeri', 'Tüm onayları geri al') : '') + '</div>';
    return '<section class="up-k" id="up-onay"><h3>Yeni ücretleri onayla' + yeni + '</h3><p><b>' + on.length + ' kişi onaylandı</b>, ' + (kal.length ? kal.length + ' kişi bekliyor.' : 'zam bekleyen yok.') + '</p>'
        + '<ol class="up-nasil"><li>Aşağıdaki listeye bak. Yanlış olan varsa ismine dokunup düzelt ya da yeni tutarı elle yaz.</li><li>Tek kişi için satırındaki <b>Onayla</b>’ya, herkes için buradaki düğmeye bas.</li><li>Onayladığın kişinin beklenen aidatı ' + upAyAd(ay) + ' ayından itibaren yeni ücret olur; yeni başlayanlarda ' + upAyAd(upAyEkle(ay, 1)) + '.</li></ol>'
        + '<p class="up-n">Alınmış ödemeler ve önceki ayların borcu değişmez. Velilere mesaj gitmez; haberi onaydan sonra “Velilere haber” bölümünden sen verirsin. Onayı istediğin zaman geri alabilirsin.' + (bel.length ? ' ' + bel.length + ' kişinin şimdiki ücreti belli değil; toplu onaya girmez, tek tek bak.' : '') + '</p>' + alt + '</section>';
}
const upFark = x => { let f = x.yeni - x.simdi; return (f > 0 ? '+' : '') + f.toLocaleString('tr-TR'); };
function upKimListe(T) {
    let q = upNorm(UP.q), dag = UP.Y.kulup === 'dag', P = dag ? ['1 gün', '2 gün', '3 gün'] : ['4 ders', '8 ders', '12 ders']; T = (T || upKisiler()).filter(x => (!q || upNorm(x.k.ad).includes(q)) && (q || !UP.yalniz || x.onaylanir || x.k.ad === UP.acik));
    return T.map(x => { let ac = UP.acik === x.k.ad, n = [P[x.gun - 1], x.e.kardes ? 'kardeş' : '', x.taze ? 'yeni başladı' : '', x.elle ? 'elle yazıldı' : '', x.toplu && x.e.simdi == null ? 'toplu ödemiş, aylığını yaz' : !x.simdi ? 'ödeme yok' : '', dag && x.yazili > x.gun ? x.yazili + ' derse yazılı' : '', x.gecerli && !x.onayli ? 'onaylı ' + upTl(x.e.onay) + ', hesap değişti' : ''].filter(Boolean).join(' · ');
        return '<div class="up-p' + (ac ? ' ac' : '') + '"><div class="up-st"><button type="button" class="up-ps" data-up="kisi" data-ad="' + upE(x.k.ad) + '" aria-expanded="' + ac + '"><span><b>' + upE(x.k.ad) + '</b><small>' + upE(n) + '</small></span><span class="up-pt"><b>' + upTl(x.yeni) + '</b><small>' + (x.simdi ? x.yeni !== x.simdi ? 'şimdi ' + upTl(x.simdi) + '</small><small>fark ' + upFark(x) + ' ₺' : 'değişmiyor' : 'şimdi ?') + '</small></span></button>' + (x.onayli ? '<span class="up-ok">✓ Onaylı</span>' : x.onaylanir ? '<button type="button" class="up-b up-on" data-up="onayla" data-ad="' + upE(x.k.ad) + '" aria-label="' + upE(x.k.ad) + ' için ' + upTl(x.yeni) + ' onayla"' + (UP.mesgul ? ' disabled' : '') + '>Onayla</button>' : '<span class="up-ok bos"></span>') + '</div>'
            + (ac ? '<div class="up-pa"><div class="up-c" role="group" aria-label="' + (dag ? 'Haftada kaç gün' : 'Paket') + '">' + P.map((p, i) => '<button type="button" class="' + (x.gun === i + 1 ? 'on' : '') + '" aria-pressed="' + (x.gun === i + 1) + '" data-up="gun" data-n="' + (i + 1) + '">' + p + '</button>').join('') + '<button type="button" class="' + (x.e.kardes ? 'on' : '') + '" aria-pressed="' + !!x.e.kardes + '" data-up="kardes">Kardeş indirimi</button></div><div class="up-el"><label class="up-a">Şimdi ödediği aylık<input inputmode="numeric" data-simdi="1" value="' + (x.simdi ? x.simdi.toLocaleString('tr-TR') : '') + '" placeholder="Yaz"></label><label class="up-a"><span>Yeni aylık' + (upIso(new Date()) <= UP_YENI ? ' <i class="dag-yeni">YENİ</i>' : '') + '</span><input inputmode="numeric" data-elle="yeni" data-esk="' + x.simdi + '" value="' + (x.yeni ? x.yeni.toLocaleString('tr-TR') : '') + '" placeholder="Yaz"></label><label class="up-a">Zam farkı<input inputmode="numeric" data-elle="fark" data-esk="' + x.simdi + '" value="' + (x.simdi ? upFark(x) : '') + '" placeholder="' + (x.simdi ? 'Yaz' : 'Önce şimdikini yaz') + '"' + (x.simdi ? '' : ' disabled') + '></label></div>' + (x.elle ? '<p class="up-n">Yeni tutarı elle yazdın' + (x.hesap && x.hesap !== x.yeni ? '; otomatik hesap ' + upTl(x.hesap) : '') + '.</p><div><button type="button" class="up-b" data-up="elsil">Otomatik hesaba dön</button></div>' : '') + '<p class="up-n">3 ay peşin <b>' + upTl(x.ay3) + '</b> · 6 ay peşin <b>' + upTl(x.ay6) + '</b>' + (x.soyad && !x.e.kardes ? '<br>Aynı soyadlı biri daha var; kardeşse yukarıdan işaretle.' : '') + (x.gecerli ? '<br>' + upAyAd(x.e.onayAy) + ' ayından itibaren <b>' + upTl(x.e.onay) + '</b> onaylandı.' : '') + '</p>' + (x.gecerli ? '<div><button type="button" class="up-b" data-up="geri">Onayı geri al</button></div>' : '') + '</div>' : '') + '</div>'; }).join('') || '<p class="up-n">' + (q ? 'Bu isimde kimse yok.' : 'Onay bekleyen kalmadı.') + '</p>';
}
function upCiz(kap, Y) {
    if (UP.Y && UP.Y.url !== Y.url) { UP.plan = UP.ders = UP.sor = UP.acik = null; UP.yalniz = false; Object.assign(UH, { s: null, id: null, v: 'kart', ozel: {}, duz: false, tel: false, q: '', geri: null, taslak: null }); } UP.Y = Y; upCss();
    kap.classList.add('up'); kap.id = 'up-kok';
    if (kap.contains(document.activeElement) && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'checkbox') return; // yazarken arka plan yenilemesi silmesin
    if (!UP.plan || !UP.ders) {
        kap.innerHTML = UP.hata ? '<section class="up-k"><h3>Bilgiler alınamadı</h3><p class="up-n">İnternet bağlantısını kontrol et.</p><button type="button" class="up-b" data-up="yenile">Tekrar dene</button></section>' : '<p class="up-n">Yükleniyor…</p>';
        if (!UP.hata) upYukle().then(upTazele); return;
    }
    kap.innerHTML = '<div class="up-c up-sek" role="group" aria-label="Yerler ve fiyat bölümleri">' + [['yer', 'Boş yerler'], ['fiyat', 'Fiyatlar'], ['kim', 'Kime ne kadar'], ['haber', 'Velilere haber' + (upIso(new Date()) <= UP_YENI ? ' <i class="dag-yeni">YENİ</i>' : '')]].map(x => '<button type="button" class="' + (UP.s === x[0] ? 'on' : '') + '" aria-pressed="' + (UP.s === x[0]) + '" data-up="sek" data-s="' + x[0] + '">' + x[1] + '</button>').join('') + '</div>' + UP_S[UP.s]();
    if (Date.now() - UP.z > 60000 && !UP.p) upYukle().then(() => { if (!UP.hata) upTazele(); });
}
function upTazele() {
    if (UP.basili) return void setTimeout(upTazele, 60); // parmak düğmenin üstündeyken yeniden çizilirse dokunuş kaybolur
    let k = document.getElementById('up-kok'); if (k && UP.Y) upCiz(k, UP.Y); }
function upSinirYaz(ids, n) {
    return Promise.all(ids.map(id => UP.Y.sinirYaz(id, n).then(() => { let s = UP.ders.find(x => x.id === id); if (s) s.kapasite = n; }))).then(() => UP.Y.bildir('Kişi sınırı kaydedildi', 'success'), () => UP.Y.bildir('Kaydedilemedi, bağlantıyı kontrol et.', 'error')).then(upTazele);
}
const upOnayla = l => { let y = {}, g = upIso(new Date()); l.forEach(x => { y['k:' + x.k.ad] = { onay: x.yeni, onayAy: x.zamAy, onayT: g }; }); return y; };
const UP_BOS = { onay: null, onayAy: null, onayT: null };
function upOnayYaz(l, mesaj) { if (UP.mesgul || !Object.keys(l).length) return; UP.mesgul = true; UP.sor = null; let bit = () => { UP.mesgul = false; upTazele(); }; upTazele(); return upYazCok(l, mesaj).then(bit, bit); }
// Tutar kutusundan çıkıp hemen Onayla'ya basınca önce o tutar kaydedilir; kaydedilemezse onay verilmez
const upKayit = (k, v) => { let s = UP.son = upYaz(k, v).then(() => { if (UP.son === s) UP.son = null; return Object.keys(v).every(a => (UP.plan[k] || {})[a] === v[a]); }); return s; };
const upSonra = f => UP.son ? UP.son.then(ok => { if (ok) f(); }) : f();
const upTutar = s => { s = String(s).trim().replace(/,\d{1,2}(?=\D*$)/, ''); return upSayi(s) * (/^[-−]/.test(s) ? -1 : 1); };
const UP_A = {
    elsil() { upYaz('k:' + UP.acik, { elle: null, elleAy: null }); },
    onayla(d) { if (UP.son) return upSonra(() => UP_A.onayla(d)); let x = upKisiler().find(x => x.k.ad === d.ad); if (x && x.onaylanir) upOnayYaz(upOnayla([x]), upTl(x.yeni) + ' onaylandı'); },
    geri() { upOnayYaz({ ['k:' + UP.acik]: UP_BOS }, 'Onay geri alındı'); },
    sorhep() { UP.sor = 'hep'; upTazele(); }, sorgeri() { UP.sor = 'geri'; upTazele(); }, vazgec() { UP.sor = null; upTazele(); },
    hepsi() { if (UP.son) return upSonra(UP_A.hepsi); let l = upKisiler().filter(x => x.simdi && x.onaylanir); upOnayYaz(upOnayla(l), l.length + ' kişi onaylandı'); },
    gerihep() { let l = upKisiler().filter(x => x.gecerli), y = {}; l.forEach(x => { y['k:' + x.k.ad] = UP_BOS; }); upOnayYaz(y, l.length + ' onay geri alındı'); },
    yalniz() { UP.yalniz = !UP.yalniz; upTazele(); },
    sek(d) { UP.s = d.s; UH.taslak = null; UP.acik = UP.sor = null; upTazele(); },
    yenile() { UP.hata = false; upTazele(); },
    kisi(d) { UP.acik = UP.acik === d.ad ? null : d.ad; document.getElementById('up-kl').innerHTML = upKimListe(); },
    gun(d) { upYaz('k:' + UP.acik, { gun: +d.n }); },
    kardes() { upYaz('k:' + UP.acik, { kardes: !(UP.plan['k:' + UP.acik] || {}).kardes }); },
    hep() { let n = upSayi(document.getElementById('up-hep').value); if (!(n >= 1 && n <= 99)) return UP.Y.bildir('1 ile 99 arasında bir sayı yaz.', 'warning'); upSinirYaz([...new Set(upDersler().filter(x => !x.sinir && !x.ozel).map(x => x.id))], n); }
};
document.addEventListener('click', e => { let b = e.target.closest && e.target.closest('#up-kok [data-up]'); if (b && UP_A[b.dataset.up]) UP_A[b.dataset.up](b.dataset); });
document.addEventListener('input', e => { if (e.target.id === 'up-ara') { UP.q = e.target.value; document.getElementById('up-kl').innerHTML = upKimListe(); } });
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest && e.target.closest('#up-kok input') && e.target.id !== 'up-ara') { if (e.target.id === 'up-hep') UP_A.hep(); else e.target.blur(); } });
document.addEventListener('change', e => {
    let i = e.target, d = i.dataset || {}; if (!i.closest || !i.closest('#up-kok')) return;
    let kotu = m => { UP.Y.bildir(m, 'warning'); i.blur(); upTazele(); };
    if (d.sinir) { let n = i.value.trim() ? upSayi(i.value) : null; if (n !== null && !(n >= 1 && n <= 99)) return kotu('1 ile 99 arasında bir sayı yaz.'); i.blur(); upSinirYaz([+d.sinir], n); }
    else if (d.plan) {
        if (d.alan === 'bas') { if (i.value) { i.blur(); upYaz('ayar', { bas: i.value }); } return; }
        let n = upSayi(i.value), ust = d.plan !== 'ayar' ? 1e6 : d.alan === 'sinir' ? 200 : 60; if (!(n >= 0 && n <= ust)) return kotu(d.plan === 'ayar' ? 'Yüzde 0 ile ' + ust + ' arasında olmalı.' : 'Tutarı rakamla yaz.'); i.blur(); upYaz(d.plan, { [d.alan]: n });
    } else if (d.simdi) { let n = i.value.trim() ? upSayi(i.value) : null; if (n !== null && !(n >= 0 && n <= 1e6)) return kotu('Tutarı rakamla yaz.'); i.blur(); upKayit('k:' + UP.acik, { simdi: n }); }
    else if (d.elle) {
        let bos = !i.value.trim(), n = bos ? null : upTutar(i.value) + (d.elle === 'fark' ? +d.esk : 0); if (!bos && !(n > 0 && n <= 1e6)) return kotu('Tutarı rakamla yaz.');
        i.blur(); upKayit('k:' + UP.acik, { elle: n, elleAy: bos ? null : UP.plan.ayar.bas.slice(0, 7) });
    }
});
document.addEventListener('input', e => { // yeni tutar ve fark birbirini anında günceller
    let i = e.target, d = i.dataset || {}; if (!d.elle || !i.closest('#up-kok')) return;
    let ok = i.closest('.up-p').querySelector('.up-st .up-ok'); if (ok) ok.outerHTML = '<button type="button" class="up-b up-on" data-up="onayla" data-ad="' + upE(UP.acik) + '">Onayla</button>'; // yazarken Onayla hemen hazır olsun
    if (!+d.esk) return;
    let o = i.closest('.up-el').querySelector('[data-elle="' + (d.elle === 'yeni' ? 'fark' : 'yeni') + '"]'), n = upTutar(i.value), y = d.elle === 'yeni' ? n - d.esk : n + +d.esk;
    o.value = isNaN(n) ? '' : (d.elle === 'yeni' && y > 0 ? '+' : '') + y.toLocaleString('tr-TR');
});
document.addEventListener('focusout', e => { if (e.target.closest && e.target.closest('#up-kok .up-el')) setTimeout(() => { if (!UP.son) upTazele(); }, 0); });
document.addEventListener('pointerdown', () => { UP.basili = true; }, true);
['pointerup', 'pointercancel'].forEach(t => window.addEventListener(t, () => { UP.basili = false; }, true));
function upCss() {
    if (document.getElementById('up-css')) return; let s = document.createElement('style'); s.id = 'up-css';
    s.textContent = `
.up{--v:#3b8fd9;--dl:#e07a3f;color:var(--text-main);font-size:15px;line-height:1.45;display:flex;flex-direction:column;gap:14px;max-width:1240px;text-align:left}.up *{box-sizing:border-box;min-width:0}
.up h3{font-size:16px;margin:0 0 6px;font-weight:700}.up p{margin:0}.up small{font-size:13px;color:var(--text-muted);font-weight:500}.up .up-n{font-size:13.5px;color:var(--text-muted)}
.up button{font:inherit;color:inherit;border:0;cursor:pointer;margin:0;transform:none!important}.up :focus-visible{outline:2px solid var(--v);outline-offset:2px}
.up-k{background:var(--bg-panel);border:1px solid var(--border-color);border-radius:16px;padding:16px}.up-uy{border-color:var(--dl)}
.up-c{display:flex;flex-wrap:wrap;gap:8px}.up .up-c button,.up .up-b{min-height:44px;padding:0 15px;border-radius:12px;background:var(--bg-main);border:1.5px solid var(--border-color);font-weight:700}.up .up-c .on{border-color:var(--v);background:color-mix(in srgb,var(--v) 18%,transparent)}.up .up-b.a{background:var(--v);border-color:var(--v);color:#04121f}
.up-uc{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:10px}.up-uc b{display:block;font-size:clamp(19px,3.4vw,30px);font-weight:800;line-height:1.15;font-variant-numeric:tabular-nums}.up-uc span{font-size:13px;color:var(--text-muted)}
.up input{min-height:44px;border-radius:10px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-size:16px;padding:0 10px;margin:0;width:100%}
.up-sr{display:flex;gap:8px;margin-top:10px}.up-sr input{max-width:130px}.up-gn{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,430px),1fr));gap:14px;align-items:start}
.up-d{display:grid;grid-template-columns:118px 1fr 92px 58px;gap:10px;align-items:center;padding:8px 0;border-top:1px solid var(--border-color)}.up h3+.up-d{border-top:0}.up-ds b,.up-ds small{display:block}.up-ds small{overflow-wrap:anywhere;line-height:1.25}
.up-dc{height:12px;border-radius:4px;background:color-mix(in srgb,var(--v) 20%,transparent);overflow:hidden}.up-dc i{display:block;height:100%;background:var(--v)}.up-dc i.dl{background:var(--dl)}.up-dr{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums}
.up-ln{font-size:11px;color:var(--text-muted);display:grid;text-align:center}.up .up-ln input{text-align:center;padding:0 4px}
.up-kay{overflow-x:auto}.up table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}.up th,.up td{padding:8px 5px;text-align:right;border-top:1px solid var(--border-color)}.up th{color:var(--text-muted);font-weight:600;font-size:13px;border-top:0}.up th:first-child,.up td:first-child{text-align:left}.up td input{width:88px;text-align:right;font-weight:700}
.up-ad{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.up-ad span{background:var(--bg-main);border-radius:10px;padding:7px 11px;font-weight:600;font-size:14px}.up-ad small{display:block}
.up-ay{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;align-items:end}.up-a{display:grid;gap:5px;font-size:13px;color:var(--text-muted);font-weight:600}
.up-p{border-top:1px solid var(--border-color)}.up-p:first-child{border-top:0}.up .up-ps{display:flex;justify-content:space-between;gap:12px;width:100%;min-height:58px;align-items:center;background:none;text-align:left;padding:8px 0}.up-ps b,.up-ps small{display:block}.up-pt{flex:none;text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}.up-pa{display:grid;gap:12px;padding:4px 0 16px}.up-el{display:grid;grid-template-columns:repeat(3,minmax(0,200px));gap:10px;align-items:end}.up-el input:disabled{opacity:.5}
.up-st{display:flex;align-items:center;gap:12px}.up-st .up-ps{flex:1;width:auto}.up .up-on{flex:none;border-color:var(--v);width:92px;padding:0 6px}.up-ok{flex:none;width:92px;text-align:center;font-size:14px;font-weight:700;color:var(--up-iy,#3fae72)}.up button:disabled{opacity:.5}.up .up-b.on{border-color:var(--v);background:color-mix(in srgb,var(--v) 18%,transparent)}
.uh-k{width:100%;max-width:720px;display:flex;flex-direction:column;gap:12px}.up .uh-k h3{margin:0}.uh-b{display:flex;align-items:center;gap:10px;text-align:center}.uh-b>div{flex:1}.up .uh-b h3{font-size:19px;line-height:1.25;overflow-wrap:anywhere}.up .uh-b .up-b{width:48px;padding:0;font-size:22px;flex:none}
.uh-m{white-space:pre-wrap;overflow-wrap:anywhere;background:color-mix(in srgb,#25a566 20%,var(--bg-main));border-radius:4px 14px 14px 14px;padding:12px 14px}.up textarea{width:100%;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-main);font:inherit;font-size:16px;padding:12px;margin:0;resize:vertical}
.up a.uh-w,.up .up-b.uh-w{display:flex;align-items:center;justify-content:center;min-height:54px;font-size:17px;text-decoration:none;background:#45bd80;border-color:#45bd80;color:#04160d}.uh-c{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}.uh-t,.uh-o,.uh-g{display:flex;justify-content:space-between;align-items:center;gap:10px}.uh-o small,.uh-o b{display:block}.uh-o span:last-child{text-align:right}.uh-g{background:var(--bg-panel);border:1px solid var(--border-color);border-radius:12px;padding:6px 6px 6px 14px}
.uh-u{border:1px solid var(--dl);border-radius:12px;padding:10px 12px}.uh-cub{height:10px;border-radius:5px;overflow:hidden;display:flex;margin:10px 0 14px;background:color-mix(in srgb,var(--v) 20%,transparent)}.uh-cub i{background:#45bd80}.uh-cub i+i{background:var(--v)}.uh-s{display:flex;align-items:center;gap:10px;min-height:44px}.up .uh-s input{width:22px;min-height:22px;height:22px;flex:none}
.up-nasil{margin:10px 0;padding-left:22px;display:grid;gap:5px;font-size:14.5px}.up-nasil li{padding-left:3px}#up-onay .up-c{margin-top:12px}.up-sor{margin-top:12px;border-top:1px solid var(--border-color);padding-top:12px}
@media(max-width:699px){.up-el{grid-template-columns:1fr 1fr}.up-el label:first-child{grid-column:1/-1}.up .up-sek button{flex:1 1 40%}.up-st{gap:8px}.up .up-on,.up-ok{width:80px;font-size:13.5px}.up-k{padding:14px}.up-d{grid-template-columns:104px 1fr 54px;gap:6px 10px}.up-dc{grid-column:2;grid-row:1}.up-dr{grid-column:2;grid-row:2}.up-ds{grid-row:1/3}.up-ln{grid-column:3;grid-row:1/3}.up td input{width:74px;padding:0 6px}.up th,.up td{padding:8px 3px;font-size:13.5px}.up-sek button{flex:1;padding:0 6px!important;font-size:14px}}`;
    document.head.appendChild(s);
}

// ================================================================ 💬 Velilere haber (v677, 2027-01-01)
// Kullanıcı: "yeni fiyatlandırmaları ailelere göndermem gerekiyor, checklist yapalım". Kart = bir aile (aynı numaradaki kardeşler tek mesaj).
// Mesajı uygulama GÖNDERMEZ: WhatsApp açılır, gönderen yönetici. Yalnız ONAYLI ücret yazılır. Onay ya da ay değişirse aile yeniden “Sırada” olur.
// Kayıt: plan["h:<ad>"] { gon, tut, ay, dur: bekle|konus|tamam, cev: aylik|3ay|6ay|ayril, notu, hat } (onaydan ayrı kayıt: iki cihaz birbirinin onayını ezmesin),
// metin: plan.mesaj { metin, pesin }. Aidat kaydına dokunmaz. Adaptörden: veli(kisi) → {tel, ad}, telYaz(kisiler, tel).
const UH = { s: null, id: null, v: 'kart', ozel: {}, duz: false, tel: false, q: '', geri: null, taslak: null };
const UH_BOS = { gon: null, tut: null, ay: null, dur: null, cev: null, notu: null, hat: null };
const UH_CEV = { aylik: 'Aylık devam', '3ay': '3 ay peşin', '6ay': '6 ay peşin', ayril: 'Ayrılıyor' }, UH_KULUP = { dag: 'DAĞ Spor Kulübü', milo: 'MILO FITT KIDS' };
const uhMetin0 = () => 'Merhaba,\n\n{tarih} tarihinden itibaren geçerli aylık ders ücretimiz:\n{ucretler}\n\n{pesin}\n\nSorunuz olursa buradan yazabilirsiniz.\n\nTeşekkür ederiz,\n' + UH_KULUP[UP.Y.kulup];
const uhNo = t => { let r = String(t || '').replace(/\D/g, '').replace(/^00/, ''); r = r.startsWith('90') ? r : r.startsWith('0') ? '90' + r.slice(1) : '90' + r; return /^905\d{9}$/.test(r) ? r : ''; };
const uhTelYazi = n => '0' + n.slice(2, 5) + ' ' + n.slice(5, 8) + ' ' + n.slice(8, 10) + ' ' + n.slice(10), uhTl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
const uhIlk = ad => { let a = String(ad).trim().split(/\s+/)[0]; return a.charAt(0) + a.slice(1).toLocaleLowerCase('tr'); };
const uhTarih = ay => +UP.plan.ayar.bas.slice(8) + ' ' + upAyAd(ay) + ' ' + ay.slice(0, 4);
const uhGun = t => { let d = new Date(t); return d.getDate() + ' ' + UP_AY[d.getMonth()]; };
function uhAileler() {
    let m = {}, l = [];
    upKisiler().filter(x => x.gecerli || x.onaylanir).forEach(x => { // ücreti değişmeyene haber gerekmez
        let v = UP.Y.veli(x.k) || {}, tel = uhNo(v.tel), a = tel ? 't' + tel : 'y' + x.k.id;
        if (!m[a]) { m[a] = { id: x.k.ad, tel, veli: v.ad || '', c: [] }; l.push(m[a]); }
        m[a].c.push(x); if (!m[a].veli) m[a].veli = v.ad || '';
    });
    l.forEach(f => {
        let h = f.c.map(x => UP.plan['h:' + x.k.ad] || {}), ayni = f.c.every((x, i) => h[i].gon && h[i].tut === x.yeni && h[i].ay === x.zamAy);
        f.h = h.find(x => x.gon) || {}; f.onaysiz = f.c.filter(x => !x.onayli); f.degisti = !ayni && h.some(x => x.gon);
        f.d = f.onaysiz.length || !f.tel ? 'eksik' : !ayni ? 'sira' : f.h.dur || 'bekle';
        f.ad = f.c.length > 1 ? f.c.map(x => uhIlk(x.k.ad)).join(' ve ') : f.c[0].k.ad;
    });
    return l;
}
// Ana ekran hatırlatması: ücreti onaylı, numarası var, haber verilmemiş aile sayısı
function upHaberBekleyen(Y, plan) {
    if (!plan || !Object.keys(plan).some(k => k.startsWith('k:') && plan[k].onay)) return 0;
    let s = [UP.Y, UP.plan, UP.ders]; UP.Y = Y; UP.plan = plan; UP.ders = []; try { return uhAileler().filter(f => f.d === 'sira').length; } finally { [UP.Y, UP.plan, UP.ders] = s; }
}
// Yeni yıl kutlaması (v683): yalnız Ocak 2027. Kaydedilmiş özel metinde de "Merhaba," yerine geçer; metinde kutlama varsa ikinci kez eklenmez.
const UH_YIL = 'Merhabalar, yeni yılınız kutlu olsun. 2027’nin size ve ailenize sağlık ve mutluluk getirmesini diliyoruz. Yeni yılda da çocuklarımızla birlikte hedeflerimize doğru ilerlemeye devam ediyoruz.';
const uhYilAcik = () => upIso(new Date()).startsWith('2027-01');
const uhYil = m => !uhYilAcik() || /yeni yıl/i.test(m) ? m : UH_YIL + '\n\n' + m.replace(/^\s*Merhaba(lar)?\s*[,.!]?\s*/i, '');
function uhMesaj(f, metin, pesin) {
    let bas = f.c[0].zamAy, a = UP.plan.ayar, k = UP.plan.mesaj || {}, dag = UP.Y.kulup === 'dag', top = al => f.c.reduce((t, x) => t + x[al], 0);
    if (f.d === 'bekle') return 'Merhaba,\n\n' + uhTarih(bas) + ' tarihinde ' + (bas <= upIso(new Date()).slice(0, 7) ? 'başlayan' : 'başlayacak') + ' yeni ders ücretimizi size yazmıştık. Nasıl devam etmek istediğinizi bize yazabilir misiniz?\n\nTeşekkür ederiz,\n' + UH_KULUP[UP.Y.kulup];
    if (pesin == null) pesin = k.pesin !== false;
    let pe = [a.ind3 && '• 3 ay: ' + uhTl(top('ay3')), a.ind6 && '• 6 ay: ' + uhTl(top('ay6'))].filter(Boolean);
    let o = { tarih: uhTarih(bas), ucretler: f.c.map(x => '• ' + uhIlk(x.k.ad) + ' (' + (dag ? 'haftada ' + x.gun + ' gün' : x.gun * 4 + ' ders') + '): ' + uhTl(x.yeni) + (x.zamAy !== bas ? ', başlangıcı ' + uhTarih(x.zamAy) : '')).join('\n'), pesin: pesin && pe.length ? 'Peşin ödemede indirim var:\n' + pe.join('\n') : '' };
    return uhYil(metin || k.metin || uhMetin0()).replace(/\{(tarih|ucretler|pesin)\}/g, (_, n) => o[n]).replace(/\n{3,}/g, '\n\n').trim();
}
const UH_S = { sira: 'Sırada', bekle: 'Cevap bekleyen', konus: 'Konuşulacak', tamam: 'Tamam', eksik: 'Eksik' };
const uhDurum = f => f.d === 'eksik' ? (f.onaysiz.length ? 'onay yok' : 'numara yok') : f.d === 'sira' ? (f.degisti ? 'ücreti değişti, yeniden yaz' : 'sırada') : f.d === 'tamam' ? UH_CEV[f.h.cev] || 'tamam' : f.d === 'konus' ? 'konuşulacak' : 'cevap bekliyor';
const uhSimdi = A => { let l = A.filter(f => f.d === UH.s), i = l.findIndex(f => f.id === UH.id); return { l, i: i < 0 ? Math.min(UH.i || 0, Math.max(0, l.length - 1)) : i }; };
const uhB = (d, y, c, ek) => '<button type="button" class="up-b' + (c ? ' ' + c : '') + '" data-up="' + d + '"' + (ek || '') + (UP.mesgul ? ' disabled' : '') + '>' + y + '</button>';
const uhLink = (f, m) => 'https://api.whatsapp.com/send?phone=' + f.tel + '&text=' + encodeURIComponent(m);
function uhKart(A) {
    let { l, i } = uhSimdi(A), f = l[i];
    if (!f) return '<section class="up-k"><h3>' + (UH.s === 'sira' ? 'Sırada aile yok' : '“' + UH_S[UH.s] + '” listesinde kimse yok') + '</h3><p class="up-n">' + (UH.s === 'sira' ? 'Yukarıdaki listelerden devam et.' : 'Yukarıdan başka bir liste seç.') + '</p></section>';
    UH.i = i; UH.id = f.id; let dag = UP.Y.kulup === 'dag', top = f.c.some(x => x.toplu);
    let h = '<section class="up-k uh-k" id="uh-kart"><div class="uh-b">' + uhB('uhgit', '‹', '', ' data-n="-1" aria-label="Önceki aile"') + '<div><h3>' + upE(f.ad) + '</h3><small>' + (i + 1) + ' / ' + l.length + ' · ' + upE(uhDurum(f)) + '</small></div>' + uhB('uhgit', '›', '', ' data-n="1" aria-label="Sonraki aile"') + '</div>';
    if (f.onaysiz.length) return h + '<p><b>Ücreti onaylanmamış.</b> Kontrol edip onayla, sonra mesaj hazırlanır.' + (l.length > 1 ? ' Herkesi birden onaylamak için “Kime ne kadar” bölümüne geç.' : '') + '</p>' + f.onaysiz.map(x => '<div class="uh-o"><span><b>' + upE(x.k.ad) + '</b><small>' + (dag ? 'haftada ' + x.gun + ' gün' : x.gun * 4 + ' ders') + (x.toplu ? ' · toplu ödemiş' : '') + '</small></span><span><b>' + upTl(x.yeni) + '</b><small>şimdi ' + (x.simdi ? upTl(x.simdi) : '?') + '</small></span></div>').join('')
        + (f.onaysiz.every(x => x.onaylanir) ? uhB('uhonay', 'Onayla', 'a uh-w') : '') + uhB('uhkim', 'Ücreti düzelt') + '</section>';
    let telF = '<label class="up-a">Veli telefonu<span class="up-sr"><input id="uh-tel" type="tel" inputmode="tel" autocomplete="off" placeholder="05xx xxx xx xx" value="' + (f.tel ? uhTelYazi(f.tel) : '') + '">' + uhB('uhtel', 'Kaydet') + '</span></label>';
    if (!f.tel) return h + '<p><b>Veli numarası yok.</b> Yaz, kaydet; aile sıraya girsin.</p>' + telF + '</section>';
    let ks = '<div class="uh-t"><span>' + upE(f.veli || 'Veli') + ' · ' + uhTelYazi(f.tel) + '</span>' + uhB('uhteldz', UH.tel ? 'Kapat' : 'Düzelt') + '</div>' + (UH.tel ? telF : '') + (f.d !== 'sira' ? '<p class="up-n">' + uhGun(f.h.gon) + ' tarihinde yazıldı' + (f.h.hat ? ', ' + uhGun(f.h.hat) + ' tarihinde hatırlatıldı' : '') + '.</p>' : '');
    let cev = f.d === 'sira' ? '' : '<p class="up-n">Ne cevap verdi?</p><div class="uh-c">' + Object.keys(UH_CEV).map(c => uhB('uhcev', UH_CEV[c], f.d === 'tamam' && f.h.cev === c ? 'on' : '', ' data-c="' + c + '" aria-pressed="' + (f.d === 'tamam' && f.h.cev === c) + '"')).join('') + uhB('uhcev', 'Konuşulacak', f.d === 'konus' ? 'on' : '', ' data-c="konus" aria-pressed="' + (f.d === 'konus') + '"') + '</div><label class="up-a">Not (isteğe bağlı)<input id="uh-not" maxlength="300" value="' + upE(f.h.notu || '') + '"></label>';
    if (f.d === 'konus' || f.d === 'tamam') return h + ks + cev + uhB('uhbasa', 'Haber verilmedi say') + '</section>';
    let an = f.id + '|' + f.d + '|' + f.c.map(x => x.yeni + x.zamAy).join(), m = UH.ozel[an] || uhMesaj(f); UH.an = an;
    return h + ks + (top && f.d === 'sira' ? '<p class="uh-u"><b>Toplu ödemiş görünüyor.</b> Peşin süresi zam gününden sonra bitiyorsa mesajı ona göre düzelt.</p>' : '')
        + (UH.duz ? '<textarea id="uh-ozel" rows="14" aria-label="Bu ailenin mesajı">' + upE(m) + '</textarea>' : '<div class="uh-m">' + upE(m) + '</div>')
        + '<a class="up-b uh-w" id="uh-wa" target="_blank" rel="noopener" href="' + upE(uhLink(f, m)) + '">' + (f.d === 'sira' ? 'WhatsApp’ta aç' : 'Hatırlatmayı WhatsApp’ta aç') + '</a>' + uhB('uhduz', UH.duz ? 'Düzeltmeyi kapat' : 'Yalnız bu mesajı düzelt') + cev + (f.d === 'bekle' ? uhB('uhbasa', 'Haber verilmedi say') : '') + '</section>';
}
function uhMetinHTML(A) {
    let k = UP.plan.mesaj || {}, t = UH.taslak || { metin: k.metin || uhMetin0(), pesin: k.pesin !== false }; UH.taslak = t;
    return '<section class="up-k uh-k"><h3>Mesaj metni</h3><p class="up-n">{tarih}, {ucretler} ve {pesin} her ailede kendiliğinden dolar; bu sözleri silme.' + (uhYilAcik() ? ' Ocak ayı boyunca “Merhaba” yerine yeni yıl kutlaması yazılır, aşağıdaki örnekte görünür.' : '') + '</p><textarea id="uh-metin" rows="14" maxlength="1500" aria-label="Mesaj metni">' + upE(t.metin) + '</textarea><label class="uh-s"><input type="checkbox" id="uh-pesin"' + (t.pesin ? ' checked' : '') + '>Peşin ödeme seçenekleri yazsın</label><p class="up-n">Örnek</p><div class="uh-m" id="uh-on">' + upE(uhOrnek(A)) + '</div><div class="up-c">' + uhB('uhmkay', 'Kaydet', 'a') + uhB('uhmilk', 'İlk haline döndür') + uhB('uhv', 'Vazgeç', '', ' data-v="kart"') + '</div></section>';
}
function uhOrnek(A) { let f = (A || uhAileler()).find(f => !f.onaysiz.length) || (A || uhAileler())[0]; return f ? uhMesaj(Object.assign({}, f, { d: 'sira' }), UH.taslak.metin, UH.taslak.pesin) : 'Listede aile olunca örnek burada görünür.'; }
function uhListe(A) { let q = upNorm(UH.q); return A.filter(f => !q || f.c.some(x => upNorm(x.k.ad).includes(q)) || upNorm(f.veli).includes(q)).map(f => '<div class="up-p"><button type="button" class="up-ps" data-up="uhac" data-ad="' + upE(f.id) + '"><span><b>' + upE(f.c.map(x => x.k.ad).join(', ')) + '</b><small>' + upE([f.veli, f.h.notu].filter(Boolean).join(' · ')) + '</small></span><span class="up-pt"><small>' + upE(uhDurum(f)) + '</small></span></button></div>').join('') || '<p class="up-n">Bu isimde aile yok.</p>'; }
UP_S.haber = function () {
    let A = uhAileler(), say = k => A.filter(f => f.d === k).length, n = A.length, t = say('tamam'), y = say('bekle') + say('konus');
    if (!UH.s) UH.s = ['sira', 'eksik', 'bekle', 'konus', 'tamam'].find(say) || 'sira'; // ilk açılışta iş olan liste
    if (!n) return '<section class="up-k"><h3>Haber verilecek aile yok</h3><p class="up-n">Önce “Fiyatlar”ı yaz, sonra “Kime ne kadar”da ücretleri onayla.</p></section>';
    return '<section class="up-k"><p><b>' + n + ' aileden ' + (t + y) + ' tanesine yazıldı</b>, ' + t + ' tanesi tamam.</p><div class="uh-cub"><i style="width:' + t / n * 100 + '%"></i><i style="width:' + y / n * 100 + '%"></i></div><div class="up-c">' + Object.keys(UH_S).map(k => uhB('uhsuz', UH_S[k] + ' ' + say(k), UH.v === 'kart' && UH.s === k ? 'on' : '', ' data-k="' + k + '" aria-pressed="' + (UH.v === 'kart' && UH.s === k) + '"')).join('') + '</div></section>'
        + (UH.geri ? '<div class="uh-g" role="status"><span>' + upE(UH.geri.y) + '</span>' + uhB('uhgeri', 'Geri al') + '</div>' : '')
        + (UH.v === 'metin' ? uhMetinHTML(A) : UH.v === 'liste' ? '<input class="up-ara" id="uh-ara" type="search" autocomplete="off" placeholder="Çocuk ya da veli ara" aria-label="Çocuk ya da veli ara" value="' + upE(UH.q) + '"><section class="up-k" id="uh-l">' + uhListe(A) + '</section><p class="up-n">Ücreti değişmeyenler ve 45 gündür ne gelen ne ödeyenler bu listede yok.</p>' : uhKart(A))
        + '<div class="up-c">' + uhB('uhv', UH.v === 'liste' ? 'Kartlar' : 'Tüm aileler', '', ' data-v="' + (UH.v === 'liste' ? 'kart' : 'liste') + '"') + (UH.v === 'metin' ? '' : uhB('uhv', 'Mesaj metni', '', ' data-v="metin"')) + '</div><p class="up-n">Mesajı sen gönderirsin. Uygulama WhatsApp’ı açar ve işaretler; mesajın ulaştığını bilemez. Aidat kayıtları değişmez.</p>';
};
const uhF = () => { let s = uhSimdi(uhAileler()); return s.l[s.i]; };
// Kayıt başarılı olunca “Geri al” çıkar. keepalive: WhatsApp öne gelince istek yarıda kalmasın.
function uhYaz(f, v, yazi, mesaj) {
    if (UP.mesgul) return; UP.mesgul = true; let l = {}, once = {}, ilk = {};
    f.c.forEach(x => { let k = 'h:' + x.k.ad, e = UP.plan[k] || {}; once[k] = Object.assign({}, UH_BOS); Object.keys(UH_BOS).forEach(a => { if (e[a] != null) once[k][a] = e[a]; }); ilk[k] = e.t || 0; l[k] = typeof v === 'function' ? v(x) : v; });
    return upYazCok(l, mesaj || yazi).then(() => { UP.mesgul = false; if (Object.keys(l).some(k => (UP.plan[k] || {}).t > ilk[k])) { UH.geri = { y: yazi, l: once, s: UH.s, id: f.id }; UH.duz = UH.tel = false; } upTazele(); });
}
const uhTemiz = () => { UH.duz = UH.tel = false; UH.taslak = null; };
Object.assign(UP_A, {
    uhsuz(d) { uhTemiz(); UH.s = d.k; UH.v = 'kart'; UH.id = null; UH.i = 0; UH.geri = null; upTazele(); },
    uhv(d) { uhTemiz(); UH.v = d.v; upTazele(); },
    uhgit(d) { let { l, i } = uhSimdi(uhAileler()); if (!l.length) return; uhTemiz(); UH.id = l[(i + +d.n + l.length) % l.length].id; upTazele(); },
    uhac(d) { let f = uhAileler().find(f => f.id === d.ad); if (!f) return; UH.s = f.d; UH.id = f.id; UH.v = 'kart'; uhTemiz(); upTazele(); },
    uhkim() { let f = uhF(); if (!f) return; UP.s = 'kim'; UP.q = ''; UP.acik = f.onaysiz[0].k.ad; upTazele(); let e = document.querySelector('#up-kl .up-p.ac'); if (e) e.scrollIntoView({ block: 'center' }); },
    uhonay() { let f = uhF(), id = f && f.id; if (!f) return; let r = upOnayYaz(upOnayla(f.onaysiz), f.ad + ' onaylandı'); if (r) r.then(() => { let y = uhAileler().find(x => x.id === id); if (y && y.d === 'sira') { UH.s = 'sira'; UH.id = id; } upTazele(); }); },
    uhteldz() { UH.tel = !UH.tel; upTazele(); },
    uhtel() {
        let f = uhF(), n = uhNo((document.getElementById('uh-tel') || {}).value); if (!f || UP.mesgul) return; if (!n) return UP.Y.bildir('Numarayı 05 ile başlayan 11 rakam olarak yaz.', 'warning');
        UP.mesgul = true; let id = f.id; UP.Y.telYaz(f.c.map(x => x.k), '+90 ' + uhTelYazi(n).slice(1)).then(() => UP.Y.bildir('Numara kaydedildi', 'success'), () => UP.Y.bildir('Numara kaydedilemedi, bağlantıyı kontrol et.', 'error')).then(() => { UP.mesgul = false; UH.tel = false; let y = uhAileler().find(x => x.c.some(c => c.k.ad === id)); if (y) { UH.s = y.d; UH.id = y.id; } upTazele(); });
    },
    uhduz() { UH.duz = !UH.duz; upTazele(); },
    uhcev(d) { let f = uhF(); if (!f) return; let k = d.c === 'konus'; uhYaz(f, { dur: k ? 'konus' : 'tamam', cev: k ? null : d.c }, f.ad + ': ' + (k ? 'Konuşulacak' : UH_CEV[d.c])); },
    uhbasa() { let f = uhF(); if (f) uhYaz(f, UH_BOS, f.ad + ' yeniden sırada'); },
    uhgeri() { let g = UH.geri; if (!g || UP.mesgul) return; UP.mesgul = true; let t = (UP.plan[Object.keys(g.l)[0]] || {}).t; upYazCok(g.l, 'Geri alındı').then(() => { UP.mesgul = false; if ((UP.plan[Object.keys(g.l)[0]] || {}).t !== t) { UH.geri = null; UH.s = g.s; UH.id = g.id; UH.v = 'kart'; } upTazele(); }); },
    uhmilk() { UH.taslak = { metin: uhMetin0(), pesin: true }; upTazele(); },
    uhmkay() {
        let t = UH.taslak, m = t.metin.trim(), yan = (m.match(/\{[^}]*\}/g) || []).find(x => !/^\{(tarih|ucretler|pesin)\}$/.test(x));
        if (yan) return UP.Y.bildir(yan + ' tanınmıyor. Yalnız {tarih}, {ucretler} ve {pesin} kullanılır.', 'warning');
        if (!m.includes('{tarih}') || !m.includes('{ucretler}')) return UP.Y.bildir('Metinde {tarih} ve {ucretler} kalmalı, yoksa aile tutarı göremez.', 'warning');
        let once = (UP.plan.mesaj || {}).t; upYazCok({ mesaj: { metin: m === uhMetin0() ? null : m, pesin: t.pesin } }, 'Mesaj metni kaydedildi').then(() => { if ((UP.plan.mesaj || {}).t !== once) { uhTemiz(); UH.ozel = {}; UH.v = 'kart'; } upTazele(); });
    }
});
document.addEventListener('click', e => {
    let a = e.target.closest && e.target.closest('#uh-wa'); if (!a) return; if (UP.mesgul) return e.preventDefault(); let f = uhF(); if (!f) return e.preventDefault();
    let t = Date.now(); uhYaz(f, x => f.d === 'bekle' ? { hat: t } : Object.assign({}, UH_BOS, { gon: t, tut: x.yeni, ay: x.zamAy, dur: 'bekle' }), f.ad + (f.d === 'bekle' ? ' hatırlatıldı' : ' gönderildi işaretlendi'));
});
document.addEventListener('input', e => {
    let i = e.target; if (i.id === 'uh-ara') { UH.q = i.value; document.getElementById('uh-l').innerHTML = uhListe(uhAileler()); }
    else if (i.id === 'uh-ozel') { UH.ozel[UH.an] = i.value; let f = uhF(), a = document.getElementById('uh-wa'); if (f && a) a.href = uhLink(f, i.value); }
    else if (i.id === 'uh-metin') { UH.taslak.metin = i.value; document.getElementById('uh-on').textContent = uhOrnek(); }
});
document.addEventListener('change', e => {
    let i = e.target; if (i.id === 'uh-pesin') { UH.taslak.pesin = i.checked; document.getElementById('uh-on').textContent = uhOrnek(); }
    if (i.id === 'uh-not') { let f = uhF(), l = {}; if (f) { f.c.forEach(x => { l['h:' + x.k.ad] = { notu: i.value.trim() || null }; }); upYazCok(l, 'Not kaydedildi'); } }
});
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'uh-tel') UP_A.uhtel(); });
{ let x0 = null, y0 = 0; // yana kaydır = önceki / sonraki aile
    document.addEventListener('touchstart', e => { let t = e.touches[0]; x0 = e.touches.length === 1 && e.target.closest && e.target.closest('#uh-kart') && !/INPUT|TEXTAREA/.test(e.target.tagName) ? t.clientX : null; y0 = t.clientY; }, { passive: true });
    document.addEventListener('touchend', e => { if (x0 === null) return; let t = e.changedTouches[0], dx = t.clientX - x0; x0 = null; if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(t.clientY - y0) * 1.5) UP_A.uhgit({ n: dx < 0 ? 1 : -1 }); }, { passive: true }); }
