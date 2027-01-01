/* 💰 Para bölümü + yeni Bugün ekranı (v652, 2026-12-28) — pr* önekli. Kullanıcı: "yönetici paneli kötü ve verimsiz… gelir gider kısmına
   daha fazla önem vermek istiyorum" → tıklanabilir taslak onaylandı: "bunu uygulayalım; giderde eğitmene tıklayınca para o eğitmenin
   kendi sayfasına işlensin, şu ana kadar kaç para vermişim orada göster, yalnız ben göreyim".
   Sekmeler (app.js egitmenRenderAidat, 'aidat' PIN kilidinin arkasında): Özet · Aidat (yonetim-panel.js, aynen) · Hareketler · Düzenli.
   Veri: aidatDB (ödeme günü) + /api/gelir + /api/gider (yontem, personel = eğitmen id, duzenli = "<id>|YYYY-MM").
   Ayar: meta para_ayar { 'd:<id>': düzenli ödeme, acilis: { nakit, banka, gun, z } } — yalnız yönetici; cihazda saklanmaz.
   v689: kayıtta Kulüp / Kişisel (sütun kisisel). Kişisel para kasaya, grafiğe, bütçeye ve kulüp raporlarına GİRMEZ; /api/gider ve /api/gelir
   yalnız ?kisisel=1 ile kişiselleri de verir. "Her ay sabit gider" tiki kaydı Düzenli'deki kurala bağlar (d:<id>, gider.duzenli).
   Bütün tutarlar paranın GERÇEKTEN girip çıktığı güne göredir (aidatın ait olduğu aya göre değil). */
// v692: Milo da bu dosyayı kullanır. Kulübe özgü her şey PRK'da; buradaki değerler DAĞ'ın, Milo'nunki /milo/milo-para.js (window.PR_KULUP).
const PRK = Object.assign({
    alan: 'yonetici-liste', pdf: true, ayrAnahtar: 'dag_yon_ayrinti',
    gelir: ['Aidat', 'Özel ders', 'Kayıt ücreti', 'Forma / kıyafet', 'Ekipman satışı', 'Ok / malzeme', 'Yarışma ücreti', 'Diğer'],
    acikMi: () => document.body.classList.contains('yon-acik'),
    al: (yol, o) => fetch('/api' + yol, Object.assign({ headers: { 'content-type': 'application/json' } }, o)).then(r => { if (!r.ok) throw new Error(yol + ' ' + r.status); return r.json(); }),
    ayarlar: () => { let coz = d => { try { return JSON.parse((d && d.value) || '{}') || {}; } catch (e) { return {}; } }; return Promise.all([prAl('/api/meta/para_ayar'), prAl('/api/meta/gider_butce')]).then(r => ({ ayar: coz(r[0]), butce: coz(r[1]) })); },
    ayarYaz: (k, v) => prAl('/api/meta/para_ayar', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify({ [k]: v }) }) }), // sunucu kayıt kayıt birleştirir (meta.ts KAYIT_BIRLESTIR), başka cihazın eklediği silinmez
    butceYaz: y => prAl('/api/meta/gider_butce', { method: 'PUT', body: JSON.stringify({ value: JSON.stringify(y) }) }),
    isler: sat => prDagIsler(sat), dersDugme: (x, i) => x.kisi ? ['Başlat', 'YN.Y.dersBaslat(' + i + ')'] : null,
    cipler: [['Yoklama', "yoneticiSekme('yoklama')"], ['Karışık Sınıf', 'yoneticiKarisikSinifaGit()'], ['Velilere gönder', "yoneticiSekme('velilink')"], ['Yoklama çıktısı', 'yoklamaCiktiAc()']]
}, window.PR_KULUP || {});
const PR = { gider: null, gelir: null, ayar: {}, butce: {}, z: 0, hata: false, p: null, q: '', f: 'hepsi', kat: null, kf: '', ay: null, hd: false, form: null, mesgul: false, tz: 0 };
const PR_AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const PR_YON = [['nakit', 'Nakit'], ['iban', 'Banka'], ['kart', 'Kart']], PR_GELIR = PRK.gelir;
const PR_KIS = { 0: ['Market', 'Yemek', 'Kira', 'Fatura', 'Ulaşım', 'Sağlık', 'Giyim', 'Eğlence', 'Diğer'], 1: ['Özel ders', 'Maaş', 'Diğer'] };
const prKatlar = f => { let l = f.kis ? PR_KIS[+f.g] : f.g ? (f.id ? PR_GELIR.slice(1) : PR_GELIR) : GIDER_KATEGORILERI; return (f.id || f.rid) && !l.includes(f.k) ? l.concat(f.k) : l; }; // eski kaydın kategorisi kaybolmasın
const prVars = f => f.kis ? PR_KIS[+f.g][0] : f.g ? 'Kayıt ücreti' : 'Fatura', prKim = k => k ? 'Kişisel' : 'Kulüp';
const prE = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const prTl = n => (Math.round((+n || 0) * 100) / 100).toLocaleString('tr-TR') + ' ₺', prTam = n => Math.round(+n || 0).toLocaleString('tr-TR') + ' ₺';
const prKatla = s => String(s || '').toLocaleLowerCase('tr').replace(/i̇/g, 'i').replace(/[ıîşçğöüûâ]/g, c => ({ ı: 'i', î: 'i', ş: 's', ç: 'c', ğ: 'g', ö: 'o', ü: 'u', û: 'u', â: 'a' }[c]));
const prD = s => new Date(s + 'T12:00:00'), prIso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const prBugunIso = () => prIso(new Date()), prBuAy = () => prBugunIso().slice(0, 7);
const prEkle = (s, n) => { let d = prD(s); d.setDate(d.getDate() + n); return prIso(d); }, prFark = (a, b) => Math.round((prD(b) - prD(a)) / 864e5);
const prAyE = (a, n) => prIso(new Date(+a.slice(0, 4), +a.slice(5) - 1 + n, 1, 12)).slice(0, 7), prAyAd = a => PR_AY[+a.slice(5) - 1];
const prGunAd = s => +s.slice(8, 10) + ' ' + PR_AY[+s.slice(5, 7) - 1], prGunKisa = s => +s.slice(8, 10) + ' ' + PR_AY[+s.slice(5, 7) - 1].slice(0, 3);
const prAyGun = (a, g) => a + '-' + String(Math.min(g, new Date(+a.slice(0, 4), +a.slice(5), 0).getDate())).padStart(2, '0');
const prTop = (l, f) => l.reduce((a, x) => a + (+(f ? f(x) : x.t) || 0), 0), prYonAd = m => (PR_YON.find(x => x[0] === m) || [0, 'Yöntem yazılmamış'])[1];
const PR_IK = { gir: 'M12 5v14M6 13l6 6 6-6', cik: 'M12 19V5M6 11l6-6 6 6', saat: 'M12 21a9 9 0 100-18 9 9 0 000 18zM12 7v5l3 2', arti: 'M12 5v14M5 12h14', para: 'M4 7h15a1 1 0 011 1v10a1 1 0 01-1 1H5a2 2 0 01-2-2V7a2 2 0 012-2h11M16 13h.01', tel: 'M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2', kisi: 'M12 12a4 4 0 100-8 4 4 0 000 8zM4.500 20c.7-3.700 3.600-5.500 7.500-5.500s6.800 1.800 7.500 5.500', not: 'M4 5h16v11H11l-4 4v-4H4z' };
const prIk = k => '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PR_IK[k] + '"/></svg>';
const prAcik = () => _aidatKilitAcikMi && !paraGizliMi();

// ---------------------------------------------------------------- veri
function prSayi(s) { s = String(s == null ? '' : s).replace(/[₺\s]/g, ''); s = /,\d{1,2}$/.test(s) ? s.replace(/\./g, '').replace(',', '.') : s.replace(/[.,](?=\d{3}(\D|$))/g, ''); return /^\d+(\.\d+)?$/.test(s) ? parseFloat(s) : NaN; }
function prAl(yol, o) { return PRK.al(yol.replace(/^\/api/, ''), o); }
function prYukle(zorla) {
    if (PR.p) return zorla ? PR.p.then(() => prYukle(true), () => prYukle(true)) : PR.p;
    if (!zorla && PR.gider && Date.now() - PR.z < 60000) return Promise.resolve();
    PR.p = Promise.all([prAl('/api/gider?kisisel=1'), prAl('/api/gelir?kisisel=1'), PRK.ayarlar(), psKadroCek()]).then(r => {
        PR.gider = r[0].giderler || []; PR.gelir = r[1].gelirler || []; PR.ayar = r[2].ayar; PR.butce = r[2].butce; PR.z = Date.now(); PR.hata = false;
    }, e => { PR.hata = true; throw e; }).finally(() => { PR.p = null; });
    return PR.p;
}
function prAyarYaz(anahtar, deger) {
    let k = Object.assign({}, deger, { t: Math.max(Date.now(), ((PR.ayar[anahtar] || {}).t || 0) + 1) });
    return PRK.ayarYaz(anahtar, k).then(() => { PR.ayar[anahtar] = k; });
}
// bütün para hareketleri: { d gün, g 1/0, k kategori, t tutar, m yöntem, a açıklama, tur, id, z kayıt anı }
function prHareketler() {
    let l = [], z = id => +String(id).split('_')[1] || 0;
    Object.keys(aidatDB || {}).forEach(ad => Object.keys(aidatDB[ad] || {}).forEach(ay => {
        let r = aidatDB[ad][ay]; if (!r || !r.odendi || !(+r.tutar > 0) || !/^\d{4}-\d{2}$/.test(ay)) return;
        let d = apOdemeGunu(r); if (d) l.push({ d, g: 1, k: 'Aidat', t: +r.tutar, m: r.yontem, a: ad, ay, tur: 'aidat', id: ad + '|' + ay, z: Date.parse(r.tarih) || 0 });
    }));
    (PR.gelir || []).forEach(x => l.push({ d: String(x.tarih).slice(0, 10), g: 1, k: x.kategori, t: +x.tutar, m: x.yontem, a: x.aciklama || x.sporcu || '', per: x.personel, kis: +x.kisisel ? 1 : 0, tur: 'gelir', id: x.id, z: z(x.id) }));
    (PR.gider || []).forEach(x => l.push({ d: String(x.tarih).slice(0, 10), g: 0, k: x.kategori, t: +x.tutar, m: x.yontem, a: x.aciklama || '', per: x.personel, kis: +x.kisisel ? 1 : 0, duz: x.duzenli, tur: 'gider', id: x.id, z: z(x.id) }));
    return l;
}
// kasa: yönetici bir kez "şu an kasada / bankada bu kadar var" der; ondan sonraki hareketler eklenir, çıkar.
// Aynı gün yazılanlar kayıt anına göre ayrılır (sayımdan önce yazılan zaten sayılan paranın içindedir).
function prKasa(H) {
    let a = PR.ayar.acilis; if (!a || a.sil) return null;
    let o = { nakit: +a.nakit || 0, banka: +a.banka || 0, belirsiz: 0 };
    H.forEach(x => { if (x.kis || x.d < a.gun || (x.d === a.gun && x.z <= a.z) || x.d > prBugunIso()) return; o[x.m === 'nakit' ? 'nakit' : x.m ? 'banka' : 'belirsiz'] += x.g ? x.t : -x.t; });
    o.toplam = o.nakit + o.banka + o.belirsiz; return o;
}
function prDuzenliler() { return Object.keys(PR.ayar).filter(k => k.startsWith('d:') && !PR.ayar[k].sil).map(k => Object.assign({ id: k.slice(2) }, PR.ayar[k])).sort((a, b) => a.gun - b.gun); }
function prEgitmenler() { return typeof psListe === 'function' ? psListe().filter(p => psB(p.id).durum !== 'ayrildi').sort((a, b) => a.ad.localeCompare(b.ad, 'tr')) : []; }
// nottaki isimden eğitmeni bul ("melek ödeme" → Melek Porsuk); yalnız tek kişi uyuyorsa
function prNottanBul(not) { let k = prKatla(not).split(/[^a-z0-9]+/), l = psListe().filter(p => k.includes(prKatla(p.ad).split(/\s+/)[0])); return l.length === 1 ? l[0].id : null; }
function prEgitmenAd(pid) { let p = typeof psBul === 'function' && psBul(pid); return p ? p.ad : 'Eğitmen'; }
function prVade(gun) {
    let l = [], b = prBugunIso(), son = prEkle(b, gun), ay = prBuAy();
    prDuzenliler().forEach(r => [-1, 0, 1].forEach(n => {
        let a = prAyE(ay, n), d = prAyGun(a, r.gun); if (a < r.bas || d > son) return;
        if (!PR.gider.some(x => x.duzenli === r.id + '|' + a)) l.push({ r, ay: a, d, t: +r.tutar, a: r.ad, kis: +r.kisisel ? 1 : 0 });
    }));
    try { let kalan = prTop(prEgitmenler(), p => Math.max(0, psHakedis(p, ay).kalan)), d = prAyGun(ay, 31); if (kalan > 0 && d <= son) l.push({ eg: 1, d, t: kalan, a: 'Eğitmen hak edişleri' }); } catch (e) {}
    return l.sort((x, y) => x.d.localeCompare(y.d));
}
// 30 günlük tahmin: kasadan bekleyen ödemeler düşer, aidat son 3 tam ayda ayın hangi günü ne kadar geldiyse öyle eklenir
function prTahmin(H, kasa) {
    let b = prBugunIso(), bas = prAyE(prBuAy(), -3) + '-01', bit = prBuAy() + '-01', gun = {}, v = prVade(30).filter(x => !x.kis), k = kasa, l = [];
    H.forEach(x => { if (x.k === 'Aidat' && x.d >= bas && x.d < bit) { let g = +x.d.slice(8); gun[g] = (gun[g] || 0) + x.t / 3; } });
    for (let i = 0; i <= 30; i++) { let d = prEkle(b, i); k -= prTop(v.filter(x => x.d === d || (!i && x.d < b))); if (i) k += gun[+d.slice(8)] || 0; l.push([d, k]); }
    return l;
}

// ---------------------------------------------------------------- çizim: Para sekmeleri
function prNe(d) { let f = prFark(prBugunIso(), d); return f < 0 ? '<span class="k">' + -f + ' gün gecikti</span>' : f === 0 ? '<span class="u">bugün</span>' : f === 1 ? '<span class="u">yarın</span>' : f + ' gün sonra, ' + prGunKisa(d); }
function prVadeHTML(v) { return '<div class="sat"><span class="ik c">' + prIk('saat') + '</span><span class="o"><b>' + prE(v.a) + '</b><small>' + prNe(v.d) + (v.kis ? ' · Kişisel' : '') + '</small></span><span class="m n">' + prTl(v.t) + '</span>' + (v.eg ? '<button class="btn" data-pr="ekip">Aç</button>' : '<button class="btn" data-pr="ode" data-id="' + prE(v.r.id) + '" data-ay="' + v.ay + '">Ödendi</button>') + '</div>'; }
function prSatirHTML(x) {
    let kim = x.per ? prEgitmenAd(x.per) : '', ad = kim || x.a || x.k, alt = [x.k === 'Aidat' ? prAyAd(x.ay) + ' aidatı' : x.k, kim && x.a ? x.a : '', prYonAd(x.m), x.kis ? 'Kişisel' : '', prSabitMi(x.duz) ? 'her ay sabit' : ''].filter(Boolean).join(' · ');
    return '<button type="button" class="sat" data-pr="duz" data-tur="' + x.tur + '" data-id="' + prE(x.id) + '"><span class="ik ' + (x.g ? 'g' : 'c') + '">' + prIk(x.g ? 'gir' : 'cik') + '</span><span class="o"><b>' + prE(ad) + '</b><small>' + prE(alt) + '</small></span><span class="m n ' + (x.g ? 'g' : 'c') + '">' + prTl(x.t) + '</span></button>';
}
const prSabitMi = duz => { let r = duz && PR.ayar['d:' + duz.split('|')[0]]; return !!r && !r.sil; };
// kulüp ile kişisel para yan yana, altta ikisinin toplamı. l = bir ayın hareketleri
function prAyrim(l) {
    let T = (k, g, kat) => prTop(l.filter(x => (k == null || !!x.kis === !!k) && x.g === g && (!kat || kat(x)))), eksi = n => (n < 0 ? '− ' : '') + prTam(Math.abs(n));
    let sat = (ad, k, c) => { let g = T(k, 1), ck = T(k, 0); return '<tr class="n ' + c + '"><td>' + ad + '</td><td>' + prTam(g) + '</td><td>' + prTam(ck) + '</td><td class="' + (g < ck ? 'k' : 'v') + '">' + eksi(g - ck) + '</td></tr>'; }, alt = (ad, n) => '<tr class="n alt"><td>' + ad + '</td><td>' + prTam(n) + '</td><td></td><td></td></tr>';
    let oz = x => x.k === 'Özel ders', kd = T(1, 1, oz);
    return '<table class="ayr"><tr><th></th><th>Gelen</th><th>Giden</th><th>Kalan</th></tr>' + sat('Kulüp', 0, 'ana') + alt('Aidat', T(0, 1, x => x.k === 'Aidat')) + alt('Özel ders', T(0, 1, oz)) + alt('Diğer', T(0, 1, x => x.k !== 'Aidat' && !oz(x))) + sat('Kişisel', 1, 'ana') + (kd ? alt('Özel ders', kd) : '') + sat('Toplam', null, 'ana top') + '</table>';
}
const PR_S = {
    ozet() {
        let hepsi = prHareketler(), H = hepsi.filter(x => !x.kis), ay = prBuAy(), T = (g, a) => prTop(H.filter(x => x.g === g && x.d.slice(0, 7) === a)), g = T(1, ay), c = T(0, ay), k = prKasa(H), v = prVade(30);
        let ust = '<section class="kart kasa"><div>' + (k ? '<small>Kulüp kasasında şu an</small><b class="dev n">' + prTam(k.toplam) + '</b><div class="cep"><span><small>Nakit</small> <b class="n">' + prTam(k.nakit) + '</b></span><span><small>Banka</small> <b class="n">' + prTam(k.banka) + '</b></span>' + (Math.abs(k.belirsiz) >= 1 ? '<span><small>Yöntemi yazılmamış</small> <b class="n">' + prTam(k.belirsiz) + '</b></span>' : '') + '</div><button class="lnk" data-pr="kasa">Kasayı yeniden say</button>'
            : '<small>Kulüpte bu ay kalan</small><b class="dev n ' + (g >= c ? 'v' : 'k') + '">' + (g < c ? '− ' : '') + prTam(Math.abs(g - c)) + '</b><p class="not">Kasadaki toplam parayı da görmek için şu an nakitte ve bankada ne kadar olduğunu bir kez yaz.</p><button class="btn" data-pr="kasa">Kasadaki parayı yaz</button>') + '</div>'
            + '<div><small>' + prAyAd(ay) + ' ' + ay.slice(0, 4) + prRoz() + '</small>' + prAyrim(hepsi.filter(x => x.d.slice(0, 7) === ay)) + '</div></section>';
        let sira = '<section class="kart"><div class="bas"><h3>Sıradaki ödemeler</h3>' + (v.length ? '<small class="n">30 günde ' + prTam(prTop(v)) + '</small>' : '') + '</div>' + (v.slice(0, 4).map(prVadeHTML).join('') || '<p class="bos">' + (prDuzenliler().length ? '30 gün içinde bekleyen ödeme yok.' : 'Kira, elektrik, internet gibi her ay ödediklerini bir kez yaz; günü gelince burada çıkar.') + '</p>')
            + (v.length > 4 ? '<button class="btn tam" data-pr="git" data-s="duzenli">Hepsini gör (' + v.length + ')</button>' : prDuzenliler().length ? '' : '<button class="btn tam" data-pr="yeni" data-g="0" data-r="1">Düzenli ödeme ekle</button>') + '</section>';
        let ay6 = [5, 4, 3, 2, 1, 0].map(i => prAyE(ay, -i)); PR.g6 = ay6.map(a => [a, T(1, a), T(0, a)]);
        let grafik = '<section class="kart"><div class="bas"><h3>Kulübe giren ve çıkan, son 6 ay</h3><div class="lj"><span><i style="background:var(--gir)"></i>Giren</span><span><i style="background:var(--cik)"></i>Çıkan</span></div></div><div class="gr"><svg id="pr-g1" height="210" role="img" aria-label="Son altı ayın giren ve çıkan parası, sayılar tabloda"></svg></div><details><summary>Tablo olarak gör</summary><table><tr><th>Ay</th><th>Giren</th><th>Çıkan</th><th>Kalan</th></tr>' + PR.g6.map(x => '<tr class="n"><td>' + prAyAd(x[0]) + '</td><td>' + prTam(x[1]) + '</td><td>' + prTam(x[2]) + '</td><td>' + prTam(x[1] - x[2]) + '</td></tr>').join('') + '</table></details></section>';
        PR.th = k ? prTahmin(H, k.toplam) : null;
        let tahmin = k ? '<section class="kart"><div class="bas"><h3>Önümüzdeki 30 günde kasa</h3></div><div class="gr"><svg id="pr-g2" height="200" role="img" aria-label="Kasanın 30 günlük tahmini"></svg></div><p class="not" id="pr-g2n"></p></section>' : '';
        // para nereye gitti + bütçe; Eğitmen satırı kişi kişi açılır
        let bu = H.filter(x => !x.g && x.d.slice(0, 7) === ay), kt = GIDER_KATEGORILERI.map(a => [a, prTop(bu.filter(x => (GIDER_KATEGORILERI.includes(x.k) ? x.k : 'Diğer') === a))]).filter(x => x[1] || PR.hd || +PR.butce[x[0]]).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...kt.map(x => Math.max(x[1], +PR.butce[x[0]] || 0)));
        let kisi = () => { let m = {}; bu.filter(x => x.k === 'Eğitmen').forEach(x => { let p = x.per || ''; m[p] = (m[p] || 0) + x.t; }); return '<div class="kisi">' + Object.keys(m).sort((a, b) => m[b] - m[a]).map(p => p ? '<button type="button" data-pr="egitmen" data-id="' + prE(p) + '"><span>' + prE(prEgitmenAd(p)) + '</span><b class="n">' + prTam(m[p]) + '</b></button>' : '<button type="button" data-pr="kat" data-k="Eğitmen"><span>Kime verildiği seçilmemiş</span><b class="n">' + prTam(m[p]) + '</b></button>').join('') + '</div>'; };
        let nereye = '<section class="kart"><div class="bas"><h3>Kulübün parası nereye gitti?</h3><button class="btn" data-pr="butce">' + (PR.hd ? 'Bitti' : 'Bütçe koy') + '</button></div>' + (kt.map(([a, t]) => { let h = +PR.butce[a] || 0, as = h && t > h; return '<div class="kat"><button type="button" class="kb" data-pr="kat" data-k="' + prE(a) + '"><span>' + prE(a) + '</span><span class="n">' + prTam(t) + '</span></button><div class="bar"><i style="width:' + t / mx * 100 + '%"></i></div>' + (PR.hd ? '<label class="a">Aylık bütçe<input inputmode="numeric" data-butce="' + prE(a) + '" value="' + (h || '') + '" placeholder="Yok"></label>' : '<small class="n ' + (as ? 'k' : '') + '">' + (h ? as ? 'Bütçeyi ' + prTam(t - h) + ' aştı' : 'Bütçe ' + prTam(h) : 'Bütçe konmadı') + '</small>') + (a === 'Eğitmen' && t ? kisi() : '') + '</div>'; }).join('') || '<p class="bos">Bu ay gider yazılmadı.</p>') + '</section>';
        // kişisel harcamalar: yalnız bu ay yazılmışsa görünür
        let kh = hepsi.filter(x => x.kis && !x.g && x.d.slice(0, 7) === ay), kg = {}; kh.forEach(x => { kg[x.k] = (kg[x.k] || 0) + x.t; }); let kl = Object.keys(kg).sort((a, b) => kg[b] - kg[a]);
        let kisisel = kl.length ? '<section class="kart"><div class="bas"><h3>Kişisel harcamaların, bu ay</h3><small class="n">' + prTam(prTop(kh)) + '</small></div>' + kl.map(a => '<div class="kat"><button type="button" class="kb" data-pr="kat" data-k="' + prE(a) + '" data-kis="1"><span>' + prE(a) + '</span><span class="n">' + prTam(kg[a]) + '</span></button><div class="bar"><i style="width:' + kg[a] / kg[kl[0]] * 100 + '%"></i></div></div>').join('') + '</section>' : '';
        // sabit gider kaç aidatla karşılanıyor
        let kd = prDuzenliler().filter(r => !+r.kisisel), sabit = prTop(kd, r => r.tutar) + prTop(H.filter(x => !x.g && x.k === 'Eğitmen' && x.d >= prAyE(ay, -3) + '-01' && x.d < ay + '-01')) / 3, ai = H.filter(x => x.k === 'Aidat' && x.d.slice(0, 7) === ay), sonAi = H.filter(x => x.k === 'Aidat' && x.d >= prAyE(ay, -3) + '-01'), basabas = '';
        if (kd.length && sonAi.length) { let or = prTop(sonAi) / sonAi.length, ger = Math.ceil(sabit / or), n = ai.length; basabas = '<section class="kart"><h3>Kulübün her ayki sabit giderini ' + ger + ' aidat karşılıyor</h3><p class="not">Düzenli ödemeler ve eğitmenler ayda yaklaşık ' + prTam(sabit) + '. Bu ay ' + n + ' aidat geldi' + (n >= ger ? ', sabit gider çıktı.' : ', ' + (ger - n) + ' aidat daha gerekiyor.') + '</p><div class="bar buyuk"><i style="width:' + Math.min(100, n / ger * 100) + '%;background:var(--' + (n >= ger ? 'iyi' : 'uy') + ')"></i></div></section>'; }
        return ust + '<div class="iki"><div class="ys">' + sira + tahmin + basabas + '</div><div class="ys">' + grafik + nereye + kisisel + '</div></div>';
    },
    hareket() {
        if (!PR.ay) PR.ay = prBuAy();
        // telefonda ekle düğmeleri burada; geniş ekranda aynı düğmeler sekme satırında (app.js pr-sek)
        return '<div class="telb"><button class="btn" data-pr="yeni" data-g="1">' + prIk('gir') + 'Gelir ekle</button><button class="btn a" data-pr="yeni" data-g="0">' + prIk('cik') + 'Gider ekle</button></div><div class="ust"><div class="sag"><button class="btn kare" data-pr="ay" data-n="-1" aria-label="Önceki ay">‹</button><b class="ayad">' + prAyAd(PR.ay) + ' ' + PR.ay.slice(0, 4) + '</b><button class="btn kare" data-pr="ay" data-n="1" aria-label="Sonraki ay"' + (PR.ay >= prBuAy() ? ' disabled' : '') + '>›</button></div><div class="cip">' + [['hepsi', 'Hepsi'], ['gir', 'Giren'], ['cik', 'Çıkan']].map(x => '<button type="button" class="' + (PR.f === x[0] && !PR.kat ? 'on' : '') + '" data-pr="f" data-f="' + x[0] + '">' + x[1] + '</button>').join('') + (PR.kat ? '<button type="button" class="on" data-pr="kat" data-k="" aria-label="' + prE(PR.kat) + ' süzgecini kaldır">' + prE(PR.kat) + ' ✕</button>' : '') + [['k', 'Kulüp'], ['s', 'Kişisel']].map(x => '<button type="button" class="' + (PR.kf === x[0] ? 'on' : '') + '" aria-pressed="' + (PR.kf === x[0]) + '" data-pr="kf" data-k="' + x[0] + '">' + x[1] + '</button>').join('') + '</div></div><details class="kart ayd"' + (PR.ad ? ' open' : '') + '><summary data-pr="ayrac">' + prAyAd(PR.ay) + ' sonucu: kulüp, kişisel, toplam</summary>' + prAyrim(prHareketler().filter(x => x.d.slice(0, 7) === PR.ay)) + '</details>'
            + '<input class="ara" id="pr-ara" type="search" autocomplete="off" placeholder="İsim, kira, fatura… ara (bütün aylarda)" aria-label="Hareketlerde ara" value="' + prE(PR.q) + '"><section class="kart" id="pr-hl">' + prHareketListe() + '</section>'
            + '<div class="cip"><button type="button" data-pr="csv">Excel indir</button>' + (PRK.pdf ? '<button type="button" data-pr="pdf">Kâr zarar PDF (6 ay)</button>' : '') + '</div>';
    },
    duzenli() {
        let v = prVade(30), l = prDuzenliler();
        return '<div class="iki"><section class="kart"><div class="bas"><h3>Bekleyen ödemeler</h3><small class="n">' + (v.length ? prTam(prTop(v)) : '') + '</small></div>' + (v.map(prVadeHTML).join('') || '<p class="bos">30 gün içinde bekleyen ödeme yok.</p>') + '</section><section class="kart"><div class="bas"><h3>Her ay tekrar edenler</h3><small class="n">' + (l.length ? 'ayda ' + prTam(prTop(l, r => r.tutar)) : '') + '</small></div>'
            + ([0, 1].map(k => { let a = l.filter(r => (+r.kisisel ? 1 : 0) === k); return !a.length ? '' : (l.some(r => +r.kisisel) ? '<div class="gun">' + prKim(k) + ', ayda ' + prTam(prTop(a, r => r.tutar)) + '</div>' : '') + a.map(r => '<div class="sat"><button type="button" class="o duz" data-pr="rduz" data-id="' + prE(r.id) + '"><b>' + prE(r.ad) + '</b><small>Her ayın ' + r.gun + '. günü · ' + prE(r.kategori) + '</small></button><span class="m n">' + prTl(r.tutar) + '</span><button class="btn sil" data-pr="rsil" data-id="' + prE(r.id) + '">Kaldır</button></div>').join(''); }).join('') || '<p class="bos">Henüz yok. Kira, elektrik, su, internet gibi ödemeleri bir kez yaz.</p>') + '<button class="btn tam" data-pr="yeni" data-g="0" data-r="1">Yeni düzenli ödeme</button></section></div>';
    }
};
function prSuz() {
    let q = prKatla(PR.q.trim());
    return prHareketler().filter(x => (q || x.d.slice(0, 7) === PR.ay) && (PR.f === 'hepsi' || (PR.f === 'gir') === !!x.g) && (!PR.kf || (PR.kf === 's') === !!x.kis) && (!PR.kat || (!x.g && (x.kis || GIDER_KATEGORILERI.includes(x.k) ? x.k : 'Diğer') === PR.kat)) && (!q || prKatla(x.a + ' ' + x.k + ' ' + (x.per ? prEgitmenAd(x.per) : '') + ' ' + prKim(x.kis)).includes(q))).sort((a, b) => b.d.localeCompare(a.d) || b.z - a.z);
}
function prHareketListe() {
    let l = prSuz(), son = '', yilli = !!PR.q.trim();
    return '<div class="bas"><small>' + l.length + ' kayıt, dokununca düzelt</small><small class="n">Giren ' + prTam(prTop(l.filter(x => x.g))) + ' · Çıkan ' + prTam(prTop(l.filter(x => !x.g))) + '</small></div>'
        + (l.slice(0, 200).map(x => { let b = x.d !== son ? '<div class="gun">' + prGunAd(x.d) + (yilli ? ' ' + x.d.slice(0, 4) : '') + '</div>' : ''; son = x.d; return b + prSatirHTML(x); }).join('') || '<p class="bos">Kayıt yok.</p>') + (l.length > 200 ? '<p class="bos">İlk 200 kayıt gösteriliyor, aramayı daralt.</p>' : '');
}
function prCiz() {
    let kap = document.getElementById('pr-kok'), s = _aidatAltSekme; if (!kap || !PR_S[s]) return;
    prCss();
    if (!PR.gider) {
        kap.innerHTML = PR.hata ? '<section class="kart"><h3>Gelir ve gider alınamadı</h3><p class="not">İnternet bağlantısını kontrol et.</p><button class="btn" data-pr="yenile">Tekrar dene</button></section>' : '<p class="bos">Yükleniyor…</p>';
        if (!PR.hata) prYukle().then(prCiz, prCiz); return;
    }
    let od = document.activeElement, ic = od && kap.contains(od) && od.id === 'pr-ara' ? od.selectionStart : -1;
    if (od && kap.contains(od) && od.dataset.butce) return; // bütçe yazılırken arka plan yenilemesi silmesin
    kap.innerHTML = PR_S[s](); prGrafik();
    if (ic >= 0) { let a = document.getElementById('pr-ara'); if (a) { a.focus(); try { a.setSelectionRange(ic, ic); } catch (e) {} } }
    if (Date.now() - PR.z > 60000 && !PR.p) prYukle().then(prCiz, () => {});
}
function prGrafik() {
    let s = document.getElementById('pr-g1'); if (s && PR.g6) {
        let w = s.clientWidth, h = 210, mx = Math.max(1, ...PR.g6.flatMap(x => [x[1], x[2]])), b = w / 6, g = Math.max(9, Math.min(22, b / 3)), y = v => (h - 30) * v / mx;
        let br = (x, v, c) => { let t = Math.min(h - 28, h - 24 - y(v)); return v > 0 ? '<path fill="var(--' + c + ')" d="M' + x + ' ' + (h - 24) + 'V' + (t + 4) + 'q0-4 4-4h' + (g - 8) + 'q4 0 4 4V' + (h - 24) + 'z"/>' : ''; };
        s.innerHTML = '<line x1="0" x2="' + w + '" y1="' + (h - 24) + '" y2="' + (h - 24) + '" stroke="var(--c)"/>' + PR.g6.map((x, i) => { let o = b * i + b / 2; return br(o - g - 1, x[1], 'gir') + br(o + 1, x[2], 'cik') + '<text x="' + o + '" y="' + (h - 5) + '" text-anchor="middle">' + prAyAd(x[0]).slice(0, 3) + '</text><rect data-ip="' + prAyAd(x[0]) + '|Giren ' + prTam(x[1]) + '|Çıkan ' + prTam(x[2]) + '|Kalan ' + prTam(x[1] - x[2]) + '" x="' + b * i + '" y="0" width="' + b + '" height="' + h + '" fill="transparent"/>'; }).join('');
    }
    let z = document.getElementById('pr-g2'); if (z && PR.th) {
        let l = PR.th, w = z.clientWidth, H = 200, mi = Math.min(0, ...l.map(x => x[1])), ma = Math.max(1, ...l.map(x => x[1])) * 1.12, X = i => 6 + i * (w - 12) / 30, Y = v => H - 26 - (H - 44) * (v - mi) / (ma - mi), en = l.reduce((p, x, i) => x[1] < l[p][1] ? i : p, 0), yol = l.map((x, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(x[1]).toFixed(1)).join(''), ty = Y(l[en][1]) + 24 > H - 30 ? Y(l[en][1]) - 14 : Y(l[en][1]) + 24;
        z.innerHTML = '<line x1="0" x2="' + w + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="var(--c)"/><path d="' + yol + 'V' + Y(0) + 'H' + X(0) + 'Z" fill="var(--gir)" opacity=".13"/><path d="' + yol + '" fill="none" stroke="var(--gir)" stroke-width="2" stroke-linejoin="round"/><circle cx="' + X(en) + '" cy="' + Y(l[en][1]) + '" r="5" fill="var(--uy)" stroke="var(--k)" stroke-width="2"/><text x="' + Math.min(w - 62, Math.max(62, X(en))) + '" y="' + ty + '" text-anchor="middle" style="fill:var(--y)">en az ' + prTam(l[en][1]) + '</text><text x="0" y="' + (H - 5) + '">Bugün</text><text x="' + w + '" y="' + (H - 5) + '" text-anchor="end">' + prGunAd(l[30][0]) + '</text>'
            + l.map((x, i) => '<rect data-ip="' + prGunAd(x[0]) + '|Tahmini kasa ' + prTam(x[1]) + '" x="' + (X(i) - w / 60) + '" y="0" width="' + w / 30 + '" height="' + H + '" fill="transparent"/>').join('');
        document.getElementById('pr-g2n').textContent = (l[en][1] < 0 ? 'Dikkat: ' + prGunAd(l[en][0]) + ' günü kasa eksiye düşebilir.' : 'En dar gün ' + (en ? prGunAd(l[en][0]) : 'bugün') + ', kasa eksiye düşmüyor.') + ' Aidat, son 3 ayda geldiği gibi geleceği varsayılarak hesaplandı.';
    }
}
function prGit(s) { _aidatAltSekme = s; PR.q = ''; if (s !== 'hareket') { PR.kat = null; PR.kf = ''; PR.f = 'hepsi'; } if (yoneticiSekmeAktif !== 'aidat') yoneticiSekme('aidat'); else egitmenRenderAidat(); let e = document.getElementById(PRK.alan); if (e) e.scrollTop = 0; }
// yazma sonrası: önbellekleri boşalt, açık olan her ekranı tazele
function prTazele() {
    _aidatGiderOnbellek = null; _aidatGelirOnbellek = null; if (typeof AP !== 'undefined') { AP.gider = null; AP.gelirHepsi = null; }
    return prYukle(true).catch(() => {}).then(prEkranYenile);
}
function prEkranYenile() {
    try { let od = document.activeElement, yaziyor = od && od.closest && od.closest('#ps-profil') && /INPUT|TEXTAREA|SELECT/.test(od.tagName); if (typeof PS !== 'undefined' && PS.profil && !PS.duzen && !yaziyor) psProfilCiz(); } catch (e) {}
    if (!PRK.acikMi()) return;
    if (yoneticiSekmeAktif === 'aidat') egitmenRenderAidat(); else if (yoneticiSekmeAktif === 'panel') yoneticiOzetCiz(); else if (yoneticiSekmeAktif === 'egitmenler') degEgitmenlerCiz(); else if (yoneticiSekmeAktif === 'kisiler' && typeof psCiz === 'function') psCiz();
}

// ---------------------------------------------------------------- eğitmenin para özeti (dagsk-egitmen.js kartı + dagsk-personel.js profili)
// Bağlı giderler + eski ödeme defteri. null = henüz yüklenmedi (yanlış toplam gösterme).
function prEgitmenOzet(pid) {
    if (!PR.gider || typeof psOdemeler !== 'function') return null;
    let l = psOdemeler(pid).filter(o => o.tur !== 'alinan'), ay = prBuAy();
    return { toplam: prTop(l, o => o.tutar), ay: prTop(l.filter(o => String(o.tarih).slice(0, 7) === ay), o => o.tutar), yil: prTop(l.filter(o => String(o.tarih).slice(0, 4) === ay.slice(0, 4)), o => o.tutar), n: l.length, son: l[0] || null };
}
// Eskiden serbest yazılmış giderlerde eğitmenin adı geçiyorsa öner (kendiliğinden bağlanmaz). Yalnız adı tekse ilk ad yeter.
function prAdiGecen(pid) {
    let p = psBul(pid); if (!p || !PR.gider) return [];
    let bol = s => prKatla(s).split(/[^a-z0-9]+/).filter(Boolean), ad = bol(p.ad), tek = !psListe().some(x => x.id !== pid && bol(x.ad)[0] === ad[0]);
    return PR.gider.filter(g => { if (g.personel || +g.kisisel) return false; let k = bol(g.aciklama || ''); return ad.every(x => k.includes(x)) || (tek && k.includes(ad[0])); });
}
async function prBagla(pid, idler) {
    if (PR.mesgul) return; PR.mesgul = true; let n = 0;
    try { for (const id of idler) { let g = PR.gider.find(x => x.id === id); if (!g) continue; let r = await prAl('/api/gider/' + encodeURIComponent(id), { method: 'PUT', body: JSON.stringify({ tarih: g.tarih, kategori: 'Eğitmen', aciklama: g.aciklama, tutar: g.tutar, yontem: g.yontem, personel: pid }) }); if (r.applied) n++; } } catch (e) {}
    PR.mesgul = false; prTost(n === idler.length ? n + ' kayıt ' + prEgitmenAd(pid) + ' sayfasına bağlandı' : n + ' / ' + idler.length + ' bağlandı, bağlantıyı kontrol et'); prTazele();
}
// eski defterdeki ödemeyi gidere taşı: gider yazılınca defter kaydı kapanır (toplam değişmez)
async function prDefterTasi(oid) {
    let o = _psOdeme[oid]; if (!o || o.sil || PR.mesgul) return; PR.mesgul = true;
    try { await prAl('/api/gider', { method: 'POST', body: JSON.stringify({ tarih: o.tarih, kategori: 'Eğitmen', aciklama: o.aciklama || null, tutar: +o.tutar, personel: o.pid }) }); psOdemeYaz(oid, Object.assign({}, o, { sil: true, tasindi: true })); prTost('Gidere de yazıldı'); } catch (e) { prTost('Yazılamadı, bağlantıyı kontrol et'); }
    PR.mesgul = false; prTazele();
}

// ---------------------------------------------------------------- kayıt formu
function prYeni(g, ek) {
    if (!_aidatKilitAcikMi || aidatKilitSureBak()) { if (PS.profil) psProfilKapat(); _aidatAltSekme = 'ozet'; yoneticiSekme('aidat'); window._prBekleyen = [g, ek]; return; } // PIN girilince form açılır (app.js)
    if (paraGizliMi()) paraGoster(true);
    let ac = () => { PR.form = Object.assign({ g: +g ? 1 : 0, t: '', k: +g ? 'Kayıt ücreti' : 'Fatura', m: 'iban', d: prBugunIso(), a: '', per: null, r: false, kis: 0 }, ek || {}); prForm(); let e = document.getElementById('pr-t'); if (e) e.focus(); };
    if (PR.gider) ac(); else prYukle().then(ac, () => prTost('Bağlantı yok, kayıt açılamadı'));
}
function prForm() {
    let o = document.getElementById('pr-ort'), f = PR.form;
    if (!f) { if (o) o.remove(); return; }
    prCss(); { let t = document.getElementById('pr-tost'); if (t) t.remove(); } if (!o) { o = document.createElement('div'); o.id = 'pr-ort'; o.className = 'pr'; document.body.appendChild(o); }
    let cip = (l, sec, ne) => '<div class="cip" role="group">' + l.map(x => '<button type="button" class="' + (sec === x[0] ? 'on' : '') + '" aria-pressed="' + (sec === x[0]) + '" data-pr="' + ne + '" data-k="' + prE(x[0]) + '">' + prE(x[1]) + '</button>').join('') + '</div>';
    let kim = '';
    if (!f.g && f.k === 'Eğitmen') {
        let ayr = p => psB(p.id).durum === 'ayrildi', l = prEgitmenler().concat(psListe().filter(ayr).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'))); // ayrılanlar sonda: eski ödemeleri de bağlanabilsin
        kim = '<div class="alan"><b>Kime verdin?</b>' + (l.length ? '<div class="kimler">' + l.map(p => { let z = prEgitmenOzet(p.id); return '<button type="button" class="' + (f.per === p.id ? 'on' : '') + '" aria-pressed="' + (f.per === p.id) + '" data-pr="fper" data-k="' + prE(p.id) + '"><b>' + prE(p.ad) + '</b><small class="n">' + (ayr(p) ? 'ayrıldı, ' : '') + (z && z.n ? 'bugüne kadar ' + prTam(z.toplam) : 'henüz ödeme yok') + '</small></button>'; }).join('') + '</div>' : '<p class="not">Kadroda eğitmen yok. Eğitmenler bölümünden ekle.</p>') + '</div>';
    }
    if (f.g && f.k === 'Aidat') {
        let ayl = [-3, -2, -1, 0, 1].map(n => prAyE(prBuAy(), n));
        kim = '<div class="alan"><b>Kim ödedi?</b>' + (f.sp ? '<div class="secili"><span><b>' + prE(f.sp.ad) + '</b><small>' + prE(f.sp.grupAd || '') + '</small></span><button type="button" class="btn" data-pr="fsp" data-k="">Değiştir</button></div>' : '<input class="ara" id="pr-fara" autocomplete="off" placeholder="Çocuğun adını yaz" aria-label="Aidat ödeyen sporcu"><div id="pr-fl" class="kimler"></div>') + '<label class="a">Hangi ayın aidatı<select id="pr-fay">' + ayl.map(a => '<option value="' + a + '"' + (a === (f.ay || prBuAy()) ? ' selected' : '') + '>' + prAyAd(a) + ' ' + a.slice(0, 4) + '</option>').join('') + '</select></label></div>';
    }
    if (f.g && f.per) kim = '<p class="not">' + prE(prEgitmenAd(f.per)) + ' kişisinden alınan para, eğitmenin sayfasına da işlenir.</p>';
    o.innerHTML = '<form role="dialog" aria-modal="true" aria-label="Para kaydı" autocomplete="off"><div class="bas ort"><h3>' + (f.rid ? 'Düzenli ödemeyi düzelt' : f.duz ? prE(f.a) + ' ödendi' : f.id ? 'Kaydı düzelt' : 'Yeni kayıt') + '</h3><button type="button" class="btn" data-pr="kapat">Vazgeç</button></div>'
        + (f.id || f.duz || f.rid ? '' : '<div class="yon"><button type="button" class="g ' + (f.g ? 'on' : '') + '" aria-pressed="' + !!f.g + '" data-pr="fg" data-g="1">Para girdi</button><button type="button" class="c ' + (f.g ? '' : 'on') + '" aria-pressed="' + !f.g + '" data-pr="fg" data-g="0">Para çıktı</button></div>')
        + '<div class="tut"><input id="pr-t" inputmode="decimal" placeholder="0" aria-label="Tutar" value="' + prE(f.t) + '"><span>₺</span></div>'
        + (f.duz || (f.g && f.per) ? '' : '<div class="alan"><b>Kimin parası?' + prRoz() + '</b>' + cip([['0', 'Kulüp'], ['1', 'Kişisel']], f.kis ? '1' : '0', 'fkis') + '</div>') + (f.duz ? '' : cip(prKatlar(f).map(k => [k, k]), f.k, 'fk')) + kim + cip(PR_YON, f.m, 'fm')
        + '<div class="alt2"><label class="a">' + (f.r && !f.id ? 'İlk ödeme günü' : 'Tarih') + '<input id="pr-d" type="date"' + (f.r && !f.id ? '' : ' max="' + prBugunIso() + '"') + ' value="' + f.d + '"></label><label class="a">' + (f.r || f.rid ? 'Adı' : 'Not') + '<input id="pr-a" maxlength="120" placeholder="' + (f.r || f.rid ? 'Örneğin salon kirası' : 'İsteğe bağlı') + '" value="' + prE(f.a) + '"></label></div>'
        + (f.g || f.duz || f.rid ? '' : '<label class="tek"><input id="pr-r" type="checkbox"' + (f.r ? ' checked' : '') + '><span>Her ay sabit gider' + prRoz() + '<small>' + (f.r0 && !f.r ? 'Hatırlatma biter, yazılmış kayıtlar kalır' : 'Düzenli’de görünür, günü gelince hatırlatılır') + '</small></span></label>')
        + '<p class="not k" id="pr-h" role="alert" hidden></p><button class="btn a tam">Kaydet</button>' + (f.id ? '<button type="button" class="btn sil" data-pr="sil">Bu kaydı sil</button>' : '') + '</form>';
}
const prRoz = () => typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-02-01') : '';
function prOku() { let f = PR.form, v = id => document.getElementById(id); if (!f || !v('pr-t')) return; f.t = v('pr-t').value; f.d = v('pr-d').value; f.a = v('pr-a').value; if (v('pr-r')) f.r = v('pr-r').checked; if (v('pr-fay')) f.ay = v('pr-fay').value; }
function prFormAra(q) {
    let e = document.getElementById('pr-fl'); if (!e) return; q = prKatla(q.trim());
    let l = q.length < 2 ? [] : aidatPanelAdaptor().kisiler().filter(k => prKatla(k.ad).includes(q)).slice(0, 6);
    e.innerHTML = l.map(k => '<button type="button" data-pr="fsp" data-k="' + prE(k.id) + '"><b>' + prE(k.ad) + '</b><small>' + prE(k.grupAd) + '</small></button>').join('') || (q.length > 1 ? '<p class="not">Bu isimde aktif sporcu yok.</p>' : '');
}
async function prKaydet() {
    prOku(); let f = PR.form, t = prSayi(f.t), hata = !(t > 0) ? 'Tutarı yaz.' : !/^\d{4}-\d{2}-\d{2}$/.test(f.d) ? 'Tarih seç.' : (!f.r || f.id) && f.d > prBugunIso() ? 'İleri bir tarihe kayıt yazılmaz.' : !f.g && f.k === 'Eğitmen' && !f.per ? 'Hangi eğitmene verdiğini seç.' : f.g && f.k === 'Aidat' && !f.sp ? 'Aidatı ödeyen sporcuyu seç.' : (f.r || f.rid) && !f.a.trim() ? 'Ödemenin adını yaz.' : '';
    let h = document.getElementById('pr-h'), de = m => { if (h) { h.hidden = !m; h.textContent = m; } }; de(hata); if (hata || PR.mesgul) return;
    PR.mesgul = true; let dug = document.querySelector('#pr-ort form>.btn.a'); if (dug) dug.disabled = true;
    let bugun = prBugunIso(), g = { tarih: f.d, kategori: f.k, aciklama: f.a.trim() || null, tutar: t, yontem: f.m || null, kisisel: !!f.kis }, mesaj, geri = null, kural = null, kyaz = null;
    if (f.id && !f.g) { // düzeltirken sabit gider tiki: Düzenli'deki kuralı aç, kapat ya da bağla
        let per = /^Eğitmen/.test(f.k) ? f.per : null, eId = f.duzenli ? f.duzenli.split('|')[0] : null, e = eId && PR.ayar['d:' + eId], ayK = f.d.slice(0, 7);
        let yeni = { ad: f.a.trim(), kategori: f.k, tutar: t, gun: +f.d.slice(8), yontem: f.m, personel: per, kisisel: f.kis ? 1 : 0 }, bas = prBuAy() > ayK ? prBuAy() : ayK;
        if (f.r && !f.r0) {
            let var_ = e ? null : prDuzenliler().find(r => prKatla(r.ad) === prKatla(yeni.ad) && r.kategori === f.k && (r.personel || null) === per && !+r.kisisel === !f.kis); // aynı ödemenin kuralı varsa ikincisi açılmaz
            kural = e ? eId : var_ ? var_.id : 'r' + Date.now().toString(36); if (!e) g.duzenli = kural + '|' + ayK;
            if (g.duzenli && PR.gider.some(x => x.id !== f.id && x.duzenli === g.duzenli)) { PR.mesgul = false; if (dug) dug.disabled = false; de(yeni.ad + ', ' + prAyAd(ayK) + ' için zaten sabit gider olarak yazılmış.'); return; }
            if (!var_) kyaz = Object.assign({}, e, yeni, { bas, sil: false }); mesaj = 'Sabit gider oldu, her ayın ' + yeni.gun + '. günü hatırlatılacak';
        } else if (!f.r && f.r0) { kural = eId; kyaz = Object.assign({}, e, { sil: true }); mesaj = 'Artık her ay hatırlatılmayacak'; }
        else if (f.r && e && !+e.kisisel !== !f.kis) { kural = eId; kyaz = Object.assign({}, e, { kisisel: f.kis ? 1 : 0 }); }
    }
    try {
        if (kyaz) await prAyarYaz('d:' + kural, kyaz);
        if (f.g && f.k === 'Aidat') {
            let ay = f.ay || prBuAy(), sp = f.sp, eski = (aidatDB[sp.ad] || {})[ay];
            if (eski && eski.odendi) { PR.mesgul = false; if (dug) dug.disabled = false; de(sp.ad + ', ' + prAyAd(ay) + ' aidatını zaten ödemiş görünüyor.'); return; }
            await aidatPanelAdaptor().kaydet([{ kisi: sp, ay, tutar: t, odemeTarihi: f.d, yontem: f.m, notMetin: f.a.trim() || null }]);
            mesaj = sp.ad + ' ödedi, ' + prTl(t); geri = () => { _aidatAyTemizleCekirdek(sp.ad, ay); };
        } else if (f.rid) {
            await prAyarYaz('d:' + f.rid, Object.assign({}, PR.ayar['d:' + f.rid], { ad: f.a.trim(), kategori: f.k, tutar: t, gun: +f.d.slice(8), yontem: f.m, kisisel: f.kis ? 1 : 0, personel: f.k === 'Eğitmen' ? f.per : null })); mesaj = 'Düzenli ödeme güncellendi';
        } else if (f.g) {
            if (!f.id) g.personel = f.per || null; // eğitmenden alınan para
            let r = await prAl('/api/gelir' + (f.id ? '/' + encodeURIComponent(f.id) : ''), { method: f.id ? 'PUT' : 'POST', body: JSON.stringify(g) }); if (!r.applied) throw new Error('gelir');
            mesaj = (f.id ? 'Düzeltildi: ' : 'Gelire yazıldı: ') + prTl(t); if (!f.id) geri = () => prAl('/api/gelir/' + r.id, { method: 'DELETE' });
        } else {
            g.personel = /^Eğitmen/.test(f.k) ? f.per : null;
            if (f.r && !f.id) { kural = 'r' + Date.now().toString(36); await prAyarYaz('d:' + kural, { ad: f.a.trim(), kategori: f.k, tutar: t, gun: +f.d.slice(8), yontem: f.m, personel: g.personel, kisisel: f.kis ? 1 : 0, bas: f.d.slice(0, 7) }); mesaj = 'Her ayın ' + +f.d.slice(8) + '. günü hatırlatılacak'; }
            if (f.id || !kural || f.d <= bugun) {
                if (!f.id) g.duzenli = f.duz || (kural ? kural + '|' + f.d.slice(0, 7) : null);
                let r = await prAl('/api/gider' + (f.id ? '/' + encodeURIComponent(f.id) : ''), { method: f.id ? 'PUT' : 'POST', body: JSON.stringify(g) });
                if (r.zatenVar) mesaj = 'Bu ödeme bu ay zaten yazılmış'; else if (!r.applied) throw new Error('gider');
                else if (!f.id && !kural) geri = () => prAl('/api/gider/' + r.id, { method: 'DELETE' });
            }
            if (!mesaj) mesaj = f.id ? 'Düzeltildi: ' + prTl(t) : g.personel ? prTl(t) + ', ' + prEgitmenAd(g.personel) + ' sayfasına da işlendi' : 'Gidere yazıldı: ' + prTl(t);
        }
    } catch (e) { PR.mesgul = false; if (dug) dug.disabled = false; de('Kaydedilemedi. İnternet bağlantısını kontrol edip tekrar dene.'); return; }
    PR.mesgul = false; PR.form = null; prForm(); prTost(mesaj, geri); prTazele();
}
function prTost(m, geri) {
    prCss(); let e = document.getElementById('pr-tost'); if (!e) { e = document.createElement('div'); e.id = 'pr-tost'; e.setAttribute('role', 'status'); document.body.appendChild(e); }
    e.innerHTML = '<span>' + prE(m) + '</span>' + (geri ? '<button type="button">Geri al</button>' : ''); e.classList.toggle('duz', !geri); clearTimeout(PR.tz); PR.tz = setTimeout(() => e.remove(), 7000);
    if (geri) e.querySelector('button').onclick = () => { e.remove(); Promise.resolve().then(geri).then(() => prTost('Geri alındı'), () => prTost('Geri alınamadı, bağlantıyı kontrol et')).then(prTazele); };
}
function prDuzAc(tur, id) { PR_A.duz({ tur, id }); }
// kasa sayımı
function prKasaForm() {
    let k = prKasa(prHareketler()) || { nakit: '', banka: '' }, o = document.getElementById('pr-ort'); if (!o) { o = document.createElement('div'); o.id = 'pr-ort'; o.className = 'pr'; document.body.appendChild(o); }
    o.innerHTML = '<form role="dialog" aria-modal="true" aria-label="Kasa sayımı" data-kasa="1"><div class="bas ort"><h3>Kulübün şu an ne kadar parası var?</h3><button type="button" class="btn" data-pr="kapat">Vazgeç</button></div><p class="not">Bundan sonra yazdığın kulüp gelirleri eklenir, kulüp giderleri düşülür. Kişisel kayıtlar karışmaz.</p><label class="a">Nakit<input id="pr-kn" inputmode="decimal" placeholder="0" value="' + (k.nakit === '' ? '' : Math.round(k.nakit).toLocaleString('tr-TR')) + '"></label><label class="a">Banka<input id="pr-kb" inputmode="decimal" placeholder="0" value="' + (k.banka === '' ? '' : Math.round(k.banka).toLocaleString('tr-TR')) + '"></label><p class="not k" id="pr-h" role="alert" hidden></p><button class="btn a tam">Kaydet</button></form>';
    document.getElementById('pr-kn').focus();
}
function prKasaKaydet() {
    let oku = id => { let s = document.getElementById(id).value.trim(); if (!s) return 0; let eksi = /^[-−]/.test(s); let n = prSayi(s.replace(/^[-−]\s*/, '')); return eksi ? -n : n; }, n = oku('pr-kn'), b = oku('pr-kb'), h = document.getElementById('pr-h');
    if (isNaN(n) || isNaN(b)) { h.hidden = false; h.textContent = 'Tutarı rakamla yaz.'; return; }
    prAyarYaz('acilis', { nakit: n, banka: b, gun: prBugunIso(), z: Date.now() }).then(() => { document.getElementById('pr-ort').remove(); prTost('Kasa kaydedildi: ' + prTl(n + b)); prTazele(); }, () => { h.hidden = false; h.textContent = 'Kaydedilemedi. İnternet bağlantısını kontrol et.'; });
}
function prCsv() {
    let q = s => { s = String(s == null ? '' : s); if (/^[=+\-@]/.test(s)) s = "'" + s; return '"' + s.replace(/"/g, '""') + '"'; }, l = prSuz().reverse();
    let m = '\ufeff' + [['Tarih', 'Tür', 'Kategori', 'Açıklama', 'Eğitmen', 'Yöntem', 'Giren', 'Çıkan', 'Kimin parası'].join(';')].concat(l.map(x => [x.d.split('-').reverse().join('.'), x.g ? 'Gelir' : 'Gider', q(x.k), q(x.a), q(x.per ? prEgitmenAd(x.per) : ''), prYonAd(x.m), x.g ? String(x.t).replace('.', ',') : '', x.g ? '' : String(x.t).replace('.', ','), prKim(x.kis)].join(';'))).join('\r\n');
    let a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([m], { type: 'text/csv;charset=utf-8' })); a.download = 'gelir-gider-' + PR.ay + '.csv'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

// 📄 Kâr zarar PDF'i (6 ay, yalnız kulüp kayıtları). v693: iki kulüpte ortak; o = { ay, gruplar: [{ ad, uyeler }], tahmin(), pdf(), T, baslik, alt, dosya }
async function prKarZararPdf(o) {
    showToast('Kâr-zarar raporu hazırlanıyor…', 'warning');
    let giderler, gelirler; // kişisel para rapora girmez
    try { giderler = (await prAl('/api/gider')).giderler || []; gelirler = (await prAl('/api/gelir')).gelirler || []; } catch (e) { return showToast('Giderler alınamadı, bağlantını kontrol et.', 'error'); }
    let ay = o.ay, kisa = a => prAyAd(a).slice(0, 3) + (a.slice(0, 4) !== String(new Date().getFullYear()) ? ' ' + a.slice(0, 4) : ''), TL = n => Math.round(n).toLocaleString('tr-TR') + ' TL', aylar = [-5, -4, -3, -2, -1, 0].map(n => prAyE(ay, n));
    let odenen = (l, a) => l.reduce((s, ad) => { let r = aidatDB[ad] && aidatDB[ad][a]; if (r && r.odendi) { s.n++; s.t += +r.tutar || 0; } return s; }, { n: 0, t: 0 }), tum = [].concat(...o.gruplar.map(g => g.uyeler));
    let satir = aylar.map(a => { let od = odenen(tum, a), gl = giderler.filter(x => (x.tarih || '').slice(0, 7) === a), gelir = od.t + gelirler.reduce((s, x) => s + ((x.tarih || '').slice(0, 7) === a ? +x.tutar || 0 : 0), 0), gider = gl.reduce((s, x) => s + (x.tutar || 0), 0); return { ay: a, gelir, gider, net: gelir - gider, odeyen: od.n, gl }; });
    let top = k => satir.reduce((a, x) => a + x[k], 0), kat = {}; satir.forEach(x => x.gl.forEach(g => { kat[g.kategori] = (kat[g.kategori] || 0) + (g.tutar || 0); }));
    let son = satir[5], tahmin = o.tahmin(); o.gruplar.forEach(g => Object.assign(g, odenen(g.uyeler, ay)));
    try {
        let pdf = await o.pdf();
        let W = 210, H = 297, mx = 16, uw = W - mx * 2, T = o.T;
        let y = o.baslik(pdf, mx, uw, 14, 'KÂR-ZARAR', 'Gelir · Gider · Net — ' + kisa(aylar[0]) + ' – ' + kisa(aylar[5]));
        let kutu = (x, et, deger, renk) => { pdf.setFillColor(248, 250, 252); pdf.setDrawColor(226, 232, 240); pdf.roundedRect(x, y, (uw - 9) / 4, 18, 2, 2, 'FD'); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(100, 116, 139); pdf.text(T(et), x + 3, y + 6); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(12); pdf.setTextColor(renk[0], renk[1], renk[2]); pdf.text(T(deger), x + 3, y + 14); };
        let kw = (uw - 9) / 4;
        kutu(mx, '6 ay gelir', TL(top('gelir')), [22, 163, 74]); kutu(mx + kw + 3, '6 ay gider', TL(top('gider')), [220, 38, 38]);
        kutu(mx + 2 * (kw + 3), '6 ay net', (top('net') >= 0 ? '+' : '') + TL(top('net')), top('net') >= 0 ? [22, 163, 74] : [220, 38, 38]); kutu(mx + 3 * (kw + 3), 'Aylık ortalama net', TL(top('net') / 6), [15, 23, 42]);
        y += 26;
        // tablo
        let kol = [mx, mx + 40, mx + 76, mx + 112, mx + 148], bas = ['Ay', 'Gelir', 'Gider', 'Net', 'Ödeyen'];
        pdf.setFillColor(9, 22, 43); pdf.rect(mx, y, uw, 8, 'F'); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(8.5); pdf.setTextColor(255, 255, 255);
        bas.forEach((b, i) => pdf.text(T(b), i ? kol[i] + 30 : kol[i] + 3, y + 5.5, i ? { align: 'right' } : undefined)); y += 8;
        satir.concat([{ ay: 'TOPLAM', gelir: top('gelir'), gider: top('gider'), net: top('net'), odeyen: null }]).forEach((x, i, l) => {
            let toplamMi = i === l.length - 1; if(i % 2 && !toplamMi) { pdf.setFillColor(248, 250, 252); pdf.rect(mx, y, uw, 7, 'F'); } if(toplamMi) { pdf.setFillColor(241, 245, 249); pdf.rect(mx, y, uw, 7.5, 'F'); }
            pdf.setFont('helvetica', toplamMi ? 'bold' : 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(15, 23, 42);
            pdf.text(T(toplamMi ? 'TOPLAM' : prAyAd(x.ay) + ' ' + x.ay.slice(0, 4)), kol[0] + 3, y + 5);
            pdf.setTextColor(22, 163, 74); pdf.text(T(TL(x.gelir)), kol[1] + 30, y + 5, { align: 'right' });
            pdf.setTextColor(220, 38, 38); pdf.text(T(TL(x.gider)), kol[2] + 30, y + 5, { align: 'right' });
            pdf.setTextColor(x.net >= 0 ? 22 : 220, x.net >= 0 ? 163 : 38, x.net >= 0 ? 74 : 38); pdf.text(T((x.net >= 0 ? '+' : '') + TL(x.net)), kol[3] + 30, y + 5, { align: 'right' });
            pdf.setTextColor(100, 116, 139); pdf.text(x.odeyen == null ? '' : String(x.odeyen), kol[4] + 30, y + 5, { align: 'right' });
            y += toplamMi ? 7.5 : 7;
        });
        y += 8;
        // grafik: gelir / gider çubukları
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42); pdf.text(T('Aylık gelir ve gider'), mx, y); y += 4;
        let gh = 42, maks = Math.max(1, ...satir.map(x => Math.max(x.gelir, x.gider))), bw = uw / 6;
        pdf.setDrawColor(226, 232, 240); pdf.line(mx, y + gh, mx + uw, y + gh);
        satir.forEach((x, i) => {
            let x0 = mx + i * bw + bw * 0.18, w = bw * 0.3, h1 = x.gelir / maks * gh, h2 = x.gider / maks * gh;
            pdf.setFillColor(34, 197, 94); pdf.rect(x0, y + gh - h1, w, h1, 'F'); pdf.setFillColor(239, 68, 68); pdf.rect(x0 + w + 1, y + gh - h2, w, h2, 'F');
            pdf.setFont('helvetica', 'normal'); pdf.setFontSize(7.5); pdf.setTextColor(100, 116, 139); pdf.text(T(kisa(x.ay)), mx + i * bw + bw / 2, y + gh + 4.5, { align: 'center' });
        });
        pdf.setFillColor(34, 197, 94); pdf.rect(mx + uw - 52, y - 3, 3, 3, 'F'); pdf.setFillColor(239, 68, 68); pdf.rect(mx + uw - 28, y - 3, 3, 3, 'F');
        pdf.setFontSize(7.5); pdf.setTextColor(100, 116, 139); pdf.text(T('Gelir'), mx + uw - 47.5, y - 0.6); pdf.text(T('Gider'), mx + uw - 23.5, y - 0.6);
        y += gh + 12;
        // gider kategorileri + seçili ay grup geliri yan yana
        let yarim = (uw - 6) / 2, ky = y;
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42); pdf.text(T('Gider kategorileri (6 ay)'), mx, ky); ky += 5;
        let katL = Object.keys(kat).sort((a, b) => kat[b] - kat[a]), katTop = top('gider') || 1;
        if(!katL.length) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(100, 116, 139); pdf.text(T('Gider kaydı yok.'), mx, ky + 4); ky += 8; }
        katL.forEach(k => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(15, 23, 42); pdf.text(T(k), mx, ky + 4); pdf.text(T(TL(kat[k]) + '  (%' + Math.round(kat[k] / katTop * 100) + ')'), mx + yarim, ky + 4, { align: 'right' }); pdf.setFillColor(254, 226, 226); pdf.rect(mx, ky + 5.5, yarim, 1.6, 'F'); pdf.setFillColor(239, 68, 68); pdf.rect(mx, ky + 5.5, yarim * kat[k] / katTop, 1.6, 'F'); ky += 9; });
        let gy = y, gx = mx + yarim + 6;
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42); pdf.text(T(prAyAd(ay) + ' geliri (gruplara göre)'), gx, gy); gy += 5;
        o.gruplar.filter(x => x.n).forEach(x => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(15, 23, 42); pdf.text(T(x.ad + ' · ' + x.n + ' ödeyen'), gx, gy + 4); pdf.text(T(TL(x.t)), gx + yarim, gy + 4, { align: 'right' }); gy += 7; });
        gy += 3; pdf.setFont('helvetica', 'bold'); pdf.setFontSize(9); pdf.setTextColor(15, 23, 42);
        pdf.text(T(prAyAd(tahmin.ay) + ' tahmini: ~' + TL(tahmin.beklenen + tahmin.odenmisTutar)), gx, gy + 4); gy += 6;
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8); pdf.setTextColor(100, 116, 139);
        pdf.splitTextToSize(T(tahmin.duzenli + ' düzenli ödeyen' + (tahmin.paketli ? ', ' + tahmin.paketli + ' kişi paketle ödedi' : '') + (tahmin.riskKisi ? '. Risk: ' + TL(tahmin.risk) + ' (' + tahmin.riskKisi + ' kişi son 3 ayın en az ikisinde ödememiş).' : '.')), yarim).forEach(l => { pdf.text(l, gx, gy + 4); gy += 4.2; });
        y = Math.max(ky, gy) + 8;
        // seçili ayın giderleri
        if(son.gl.length) {
            if(y > H - 50) { pdf.addPage(); y = 20; }
            pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42); pdf.text(T(prAyAd(ay) + ' giderleri'), mx, y); y += 5;
            son.gl.slice().sort((a, b) => (a.tarih || '').localeCompare(b.tarih || '')).forEach(g => {
                if(y > H - 20) { pdf.addPage(); y = 20; }
                pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(15, 23, 42);
                pdf.text(T((g.tarih || '').split('-').reverse().join('.') + '  ' + g.kategori + (g.aciklama ? ' · ' + g.aciklama : '')).slice(0, 95), mx, y + 4);
                pdf.setTextColor(220, 38, 38); pdf.text(T(TL(g.tutar || 0)), mx + uw, y + 4, { align: 'right' }); y += 6;
            });
        }
        o.alt(pdf, W, H);
        pdf.save(o.dosya + ay + '.pdf'); showToast('Kâr-zarar raporu indirildi', 'success');
    } catch (e) { console.error(e); showToast('Rapor oluşturulamadı.', 'error'); }
}

// ---------------------------------------------------------------- olaylar
const PR_A = {
    git: e => prGit(e.s), yeni: e => prYeni(+e.g, e.r ? { r: true, k: 'Kira' } : null), kasa: () => prKasaForm(), ekip: () => yoneticiSekme('egitmenler'), yenile: () => { PR.hata = false; prCiz(); },
    ay: e => { PR.ay = prAyE(PR.ay, +e.n); PR.q = ''; prCiz(); }, f: e => { PR.f = e.f; PR.kat = null; prCiz(); }, kf: e => { PR.kf = PR.kf === e.k ? '' : e.k; PR.kat = null; prCiz(); }, ayrac: () => { PR.ad = !PR.ad; }, kat: e => { PR.kat = e.k || null; PR.kf = e.k ? (e.kis ? 's' : 'k') : ''; PR.f = e.k ? 'cik' : 'hepsi'; if (_aidatAltSekme === 'hareket') prCiz(); else { PR.ay = prBuAy(); prGit('hareket'); } }, csv: prCsv, pdf: () => aidatKarZararPdf(PR.ay),
    egitmen: e => psProfilAc(e.id), butce: () => { PR.hd = !PR.hd; prCiz(); },
    kapat: () => { PR.form = null; let o = document.getElementById('pr-ort'); if (o) o.remove(); },
    fg: e => { prOku(); let f = PR.form; f.g = +e.g; f.k = prVars(f); f.r = false; f.per = null; f.sp = null; prForm(); },
    fkis: e => { prOku(); let f = PR.form; f.kis = +e.k; if (f.kis && /^Eğitmen/.test(f.k)) { f.k = 'Diğer'; f.per = null; } else if (!prKatlar(f).includes(f.k)) f.k = prVars(f); if (f.k !== 'Aidat') f.sp = null; prForm(); },
    fk: e => { prOku(); PR.form.k = e.k; if (!PR.form.g && e.k === 'Eğitmen' && !PR.form.per) PR.form.per = prNottanBul(PR.form.a); prForm(); let a = document.getElementById('pr-fara'); if (a) a.focus(); }, fm: e => { prOku(); PR.form.m = e.k; prForm(); }, fper: e => { prOku(); PR.form.per = e.k; prForm(); },
    fsp: e => { prOku(); let A = aidatPanelAdaptor(), k = e.k ? A.kisiler().find(x => x.id === e.k) : null; PR.form.sp = k; if (k && !(prSayi(PR.form.t) > 0)) PR.form.t = A.aylik(k) ? A.aylik(k).toLocaleString('tr-TR') : ''; prForm(); },
    duz: e => {
        if (e.tur === 'aidat') { let i = e.id.lastIndexOf('|'), ad = e.id.slice(0, i), k = dagYonetimAdaptor().kisiler().find(x => x.ad === ad); if (k) { ynKulup(dagYonetimAdaptor()); ynKartAc(k.id, e.id.slice(i + 1)); } else prTost('Bu sporcunun kaydı artık listede yok'); return; }
        let x = prHareketler().find(y => y.tur === e.tur && y.id === e.id); if (!x) return;
        PR.form = { id: x.id, g: x.g, t: x.t.toLocaleString('tr-TR'), k: x.k, m: x.m || null, d: x.d, a: x.a, per: x.per || null, kis: x.kis, duzenli: x.duz || null, r: prSabitMi(x.duz), r0: prSabitMi(x.duz) }; prForm();
    },
    sil: async () => {
        let f = PR.form, yol = f.g ? '/api/gelir' : '/api/gider', eski = (f.g ? PR.gelir : PR.gider).find(x => x.id === f.id); if (!eski || PR.mesgul) return; PR.mesgul = true;
        try { await prAl(yol + '/' + encodeURIComponent(f.id), { method: 'DELETE' }); } catch (e) { PR.mesgul = false; let h = document.getElementById('pr-h'); if (h) { h.hidden = false; h.textContent = 'Silinemedi. İnternet bağlantısını kontrol et.'; } return; }
        PR.mesgul = false; PR_A.kapat(); prTost('Kayıt silindi', () => prAl(yol, { method: 'POST', body: JSON.stringify({ tarih: eski.tarih, kategori: eski.kategori, aciklama: eski.aciklama, tutar: eski.tutar, yontem: eski.yontem, personel: eski.personel, duzenli: eski.duzenli, sporcu: eski.sporcu, kisisel: !!+eski.kisisel }) })); prTazele();
    },
    // Fatura tutarı her ay değişir → dolu form; kira gibi sabitler tek dokunuşla yazılır
    ode: async e => {
        let r = prDuzenliler().find(x => x.id === e.id); if (!r || PR.mesgul) return; let duz = r.id + '|' + e.ay;
        if (r.kategori === 'Fatura') return prYeni(0, { t: (+r.tutar).toLocaleString('tr-TR'), k: r.kategori, m: r.yontem, a: r.ad, kis: +r.kisisel ? 1 : 0, duz });
        PR.mesgul = true;
        try { let y = await prAl('/api/gider', { method: 'POST', body: JSON.stringify({ tarih: prBugunIso(), kategori: r.kategori, aciklama: r.ad, tutar: +r.tutar, yontem: r.yontem, personel: r.personel || null, kisisel: !!+r.kisisel, duzenli: duz }) }); prTost(y.zatenVar ? 'Bu ödeme bu ay zaten yazılmış' : r.ad + ' gidere yazıldı', y.id ? () => prAl('/api/gider/' + y.id, { method: 'DELETE' }) : null); } catch (x) { prTost('Yazılamadı, bağlantıyı kontrol et'); }
        PR.mesgul = false; prTazele();
    },
    rduz: e => { let r = prDuzenliler().find(x => x.id === e.id); if (!r) return; PR.form = { rid: r.id, g: 0, t: (+r.tutar).toLocaleString('tr-TR'), k: r.kategori, m: r.yontem, d: prAyGun(prBuAy(), r.gun), a: r.ad, per: r.personel || null, kis: +r.kisisel ? 1 : 0, r: true }; prForm(); },
    rsil: e => { let a = 'd:' + e.id, eski = PR.ayar[a]; prAyarYaz(a, Object.assign({}, eski, { sil: true })).then(() => { prTost(eski.ad + ' artık hatırlatılmayacak', () => prAyarYaz(a, Object.assign({}, eski, { sil: false }))); prEkranYenile(); }, () => prTost('Kaldırılamadı, bağlantıyı kontrol et')); }
};
document.addEventListener('click', e => { if (e.target.id === 'pr-ort') return; let b = e.target.closest && e.target.closest('.pr [data-pr]'); if (b && !b.disabled && PR_A[b.dataset.pr]) PR_A[b.dataset.pr](b.dataset); });
document.addEventListener('submit', e => { if (!e.target.closest('#pr-ort')) return; e.preventDefault(); e.target.dataset.kasa ? prKasaKaydet() : prKaydet(); });
document.addEventListener('input', e => { if (e.target.id === 'pr-ara') { PR.q = e.target.value; let l = document.getElementById('pr-hl'); if (l) l.innerHTML = prHareketListe(); } else if (e.target.id === 'pr-fara') prFormAra(e.target.value); });
document.addEventListener('change', e => {
    if (e.target.id === 'pr-r') { prOku(); let f = PR.form; if (f.r && !f.a.trim() && f.k !== 'Diğer') f.a = f.per ? prEgitmenAd(f.per) : f.k; prForm(); return; }
    let k = e.target.dataset && e.target.dataset.butce; if (!k) return; let t = prSayi(e.target.value), y = Object.assign({}, PR.butce); if (t > 0) y[k] = t; else delete y[k];
    PRK.butceYaz(y, k, t > 0 ? t : 0).then(() => { PR.butce = y; prTost(k + ' bütçesi kaydedildi'); }, () => prTost('Bütçe kaydedilemedi, bağlantıyı kontrol et'));
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('pr-ort')) { e.stopImmediatePropagation(); PR_A.kapat(); } }, true);
['pointermove', 'pointerdown'].forEach(t => document.addEventListener(t, e => {
    let r = e.target.closest && e.target.closest('.pr [data-ip]'), i = document.getElementById('pr-ip'); if (!r) { if (i) i.remove(); return; }
    if (!i) { i = document.createElement('div'); i.id = 'pr-ip'; document.body.appendChild(i); } i.innerHTML = r.dataset.ip.split('|').map((x, n) => n ? prE(x) : '<b>' + prE(x) + '</b>').join('<br>');
    i.style.left = Math.min(innerWidth - i.offsetWidth - 8, Math.max(8, e.clientX + 12)) + 'px'; i.style.top = Math.max(8, e.clientY - i.offsetHeight - 14) + 'px';
}, { passive: true }));
{ let z; addEventListener('resize', () => { clearTimeout(z); z = setTimeout(() => { if (document.getElementById('pr-kok')) prGrafik(); }, 150); }); }

// ---------------------------------------------------------------- 🏠 Bugün
// Yapılacaklar'ın DAĞ'a özgü satırları: bas = en üstte, orta = aidat ve gelmeyenlerden sonra
function prDagIsler(sat) {
    let bas = '', orta = '', iz = typeof megBekleyenIzin === 'function' ? megBekleyenIzin().length : 0, bv = typeof MEG !== 'undefined' && MEG.basvuru ? MEG.basvuru.length : 0;
    if (iz || bv) orta += sat('kisi', [iz ? iz + ' izin isteği' : '', bv ? bv + ' eğitmen başvurusu' : ''].filter(Boolean).join(', '), 'Onayını bekliyor', 'Aç', "yoneticiSekme('egitmenler')", 'u');
    ucretPlanYukle(); if (_ucretPlan && _oturum && _oturum.rol === 'yonetici') { // ✅ v668: yeni ücretler onay bekliyor
        if (typeof upBekleyen !== 'function') dagskEkYukle(UP_DOSYA).then(() => { if (yoneticiSekmeAktif === 'panel' && document.getElementById('pr-bugun')) yoneticiOzetCiz(); }, () => {});
        else { let n = upBekleyen(ucretPlaniAdaptor(), _ucretPlan); if (n) bas = sat('para', n + ' kişinin yeni ücreti onay bekliyor ' + yeniRozet('2027-01-30'), 'Tümünü birden ya da tek tek onayla', 'Aç', 'ucretOnayAc()', 'u') + bas; let h = upHaberBekleyen(ucretPlaniAdaptor(), _ucretPlan); if (h) bas = sat('not', h + ' aileye yeni ücret yazılacak ' + yeniRozet('2027-01-30'), 'Mesaj hazır, WhatsApp’tan sen gönderirsin', 'Aç', "ucretOnayAc('haber')", 'u') + bas; }
    }
    if (_oturum && _oturum.rol === 'yonetici' && yeniRozet('2027-01-30')) bas = sat('para', 'Şirket yönetimi hazır ' + yeniRozet('2027-01-30'), 'Q1–Q4 hedefleri, eğitmen primi, gelir gider, kılavuz', 'Aç', 'sirketAc()', 'u') + bas;
    let vo = typeof vgOzet === 'function' ? vgOzet() : null; if (vo && vo.kalan) orta += sat('not', vo.kalan + ' veliye link gitmedi', 'Aidat ve devam linki', 'Gönder', "yoneticiSekme('velilink')");
    let dn = denemeDikkatSayisi(); if (dn) orta += sat('kisi', dn + ' deneme dersi adayı bekliyor', 'Dönüş yap', 'Aç', "yoneticiSekme('deneme')");
    return { bas, orta };
}
function prBugun(alan) {
    prCss(); ynKulup(dagYonetimAdaptor());
    let od = document.activeElement; if (od && alan.contains(od) && od.value && /INPUT|SELECT/.test(od.tagName)) return; // yazarken arka plan yenilemesi silmesin
    let V = ynVeri(), giz = paraGizliMi(), acik = prAcik(), H = acik && PR.gider ? prHareketler() : null, ay = prBuAy(), saat = new Date().getHours(), ad = _oturum && _oturum.ad ? String(_oturum.ad).split(' ')[0] : '', para;
    if (acik && !PR.hata && (!PR.gider || Date.now() - PR.z > 60000)) prYukle().then(() => { if (yoneticiSekmeAktif === 'panel' && document.getElementById('pr-bugun')) yoneticiOzetCiz(); }, () => {});
    if (H) { let k = prKasa(H), T = g => prTop(H.filter(x => !x.kis && x.g === g && x.d.slice(0, 7) === ay)), g = T(1), c = T(0); para = '<button type="button" class="kart kasa" data-pr="git" data-s="ozet"><span><small>' + (k ? 'Kulüp kasasında şu an' : 'Kulüpte bu ay kalan') + '</small><b class="dev n">' + (!k && g < c ? '− ' : '') + prTam(k ? k.toplam : Math.abs(g - c)) + '</b><small>Para bölümünü aç</small></span><span class="uc"><span class="r"><small>Kulübe bu ay giren</small><b class="n">' + prTam(g) + '</b></span><span class="r"><small>Kulüpten bu ay çıkan</small><b class="n">' + prTam(c) + '</b></span></span></button>'; }
    else para = PRK.parasiz && PRK.parasiz() ? '' : '<button type="button" class="kart kilit" onclick="' + (giz && _aidatKilitAcikMi ? 'paraGoster(true)' : 'yonParaAc()') + '"><span class="ik">' + prIk('para') + '</span><span class="o"><b>' + (acik ? 'Para bilgisi alınamadı' : 'Gelir ve gider gizli') + '</b><small>' + (acik ? 'Tekrar denemek için dokun' : 'Görmek için dokun') + '</small></span></button>';
    let sat = (ik, b, alt, dug, fn, cls) => '<div class="sat"><span class="ik">' + prIk(ik) + '</span><span class="o"><b>' + b + '</b><small class="' + (cls || '') + '">' + alt + '</small></span>' + (dug ? '<button class="btn" onclick="' + prE(fn) + '">' + dug + '</button>' : '') + '</div>', is = H ? prVade(3).map(prVadeHTML).join('') : '', js = s => JSON.stringify(String(s));
    if (V.v && V.v.bek.length) is += sat('para', V.v.bek.length + ' sporcu bu ay ödemedi', acik ? prTam(V.v.bekTL) + ' bekliyor' : 'Listeyi aç, ödeyeni işaretle', 'Aç', "ynGit('aidat',{liste:'bekleyen'})");
    if (V.gelmeyen.length) is += sat('tel', V.gelmeyen.length + ' sporcu 2 haftadır gelmiyor', V.gelmeyen.slice(0, 2).map(x => prE(x.k.ad)).join(', ') + (V.gelmeyen.length > 2 ? ' ve ' + (V.gelmeyen.length - 2) + ' kişi' : ''), 'Aç', 'prAyrintiAc()');
    { let k = PRK.isler(sat, !!H); is = k.bas + is + k.orta; }
    V.dogum.slice(0, 2).forEach(x => { is += sat('kisi', prE(x.k.ad), (x.kalan === 0 ? 'Bugün' : x.kalan === 1 ? 'Yarın' : x.kalan + ' gün sonra') + ' doğum günü, ' + x.yas + ' yaşına giriyor', x.k.tel ? 'Kutla' : '', 'ynWa(' + js(x.k.id) + ",'dogum')"); });
    if (V.eksikTel.length) is += sat('tel', V.eksikTel.length + ' sporcunun veli telefonu yok', V.eksikTel.slice(0, 3).map(k => prE(k.ad.split(' ')[0])).join(', ') + (V.eksikTel.length > 3 ? '…' : ''), 'İlkini aç', 'ynKartAc(' + js(V.eksikTel[0].id) + ')');
    let ayr = false; try { ayr = localStorage.getItem(PRK.ayrAnahtar) === '1'; } catch (e) {}
    let kay = alan.scrollTop, ayni = !!document.getElementById('pr-bugun');
    alan.innerHTML = '<div class="pr" id="pr-bugun"><div class="ust"><div><h2>' + (saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar') + (ad ? ', ' + prE(ad) : '') + '</h2><small>' + new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' }) + ' · bugün ' + V.bugunGelen.length + ' sporcu geldi</small></div>' + (PRK.parasiz && PRK.parasiz() ? '' : '<div class="sag pcb"><button class="btn" data-pr="yeni" data-g="1">' + prIk('gir') + 'Para girdi</button><button class="btn a" data-pr="yeni" data-g="0">' + prIk('cik') + 'Para çıktı</button></div>') + '</div>' + (PRK.ust ? PRK.ust() : '') + para
        + '<div class="iki"><section class="kart"><div class="bas"><h3>Yapılacaklar</h3></div>' + (is || '<p class="bos">Bekleyen iş yok.</p>') + '</section><section class="kart"><div class="bas"><h3>Bugünün dersleri</h3></div><div id="pr-dersler"><p class="bos">Yükleniyor…</p></div><div class="cip" style="margin-top:12px">' + PRK.cipler.map(x => '<button type="button" onclick="' + prE(x[1]) + '">' + x[0] + '</button>').join('') + '</div></section></div>'
        + '<details class="kart ayr" id="pr-ayr"' + (ayr ? ' open' : '') + '><summary>Ayrıntılı bakış: katılım, gelmeyenler, gruplar, mesajlar</summary><div id="pr-yn"></div></details></div>';
    if (ayni) alan.scrollTop = kay;
    let d = document.getElementById('pr-ayr'); if (ayr) ynCiz(document.getElementById('pr-yn'));
    d.addEventListener('toggle', () => { try { localStorage.setItem(PRK.ayrAnahtar, d.open ? '1' : '0'); } catch (e) {} let y = document.getElementById('pr-yn'); if (d.open && y && !y.firstChild) ynCiz(y); });
    YN.Y.dersler().then(l => { let e = document.getElementById('pr-dersler'); if (e) e.innerHTML = (l || []).slice(0, 7).map((x, i) => '<div class="sat"><b class="n sa">' + prE(x.saat) + '</b><span class="o"><b>' + prE(x.ad) + '</b><small class="' + (x.simdi ? 'v' : '') + '">' + (x.kisi ? x.kisi + ' kayıtlı' : 'kayıtlı sporcu yok') + (x.simdi ? ', şimdi' : '') + '</small></span>' + (b => b ? '<button class="btn' + (x.simdi ? ' a' : '') + '" onclick="' + prE(b[1]) + '">' + b[0] + '</button>' : '')(PRK.dersDugme(x, i)) + '</div>').join('') || '<p class="bos">Bugün kalan ders yok.</p>'; }).catch(() => { let e = document.getElementById('pr-dersler'); if (e) e.innerHTML = '<p class="bos">Ders programı alınamadı.</p>'; });
}
function prAyrintiAc() { let d = document.getElementById('pr-ayr'); if (!d) return; d.open = true; let y = document.getElementById('pr-yn'); if (y && !y.firstChild) ynCiz(y); setTimeout(() => { let e = document.getElementById('yn-gelmeyen') || d; e.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); }

function prCss() {
    if (document.getElementById('pr-css')) return;
    let s = document.createElement('style'); s.id = 'pr-css';
    s.textContent = `
.pr,#pr-tost,#pr-ip{--k:#191c21;--k2:#252a32;--c:#2f343d;--y:#f1f3f6;--s:#a4acb9;--t:#ff6b1a;--ty:#1a0b02;--gir:#3b8fd9;--cik:#e07a3f;--iyi:#4cc38a;--kotu:#ff7b78;--uy:#f0b04a;--z:#0f1114}
body.light-theme .pr{--k:#fff;--k2:#eef0f3;--c:#d9dde3;--y:#15181d;--s:#5a6472;--ty:#1a0b02;--gir:#2a78c0;--cik:#c65f22;--iyi:#14794a;--kotu:#c22f2c;--uy:#8f5a00;--z:#fff}
.pr{color:var(--y);font-size:15px;line-height:1.45;font-weight:500;text-align:left;display:flex;flex-direction:column;gap:14px;max-width:1240px}
.pr *{box-sizing:border-box;min-width:0}.pr button{font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-align:left;transform:none!important;touch-action:manipulation;margin:0}
.pr :focus-visible{outline:2px solid var(--t);outline-offset:2px}.pr h2{font-size:23px;margin:0;font-weight:800;line-height:1.2}.pr h3{font-size:16px;margin:0;font-weight:700;color:var(--y)}.pr p{margin:0}
.pr small{font-size:13px;color:var(--s);font-weight:500}.pr .n{font-variant-numeric:tabular-nums}
.pr svg.i{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.pr .ust{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center;justify-content:space-between}.pr .sag{display:flex;gap:8px;align-items:center}.pr .ayad{min-width:118px;text-align:center}
.pr .btn{min-height:44px;padding:0 15px;border-radius:12px;background:var(--k2);font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:8px;white-space:nowrap}
.pr .btn:hover{filter:brightness(1.12)}.pr .btn.a{background:var(--t);color:var(--ty)}.pr .btn.kare{width:44px;padding:0;font-size:18px}.pr .btn.sil{color:var(--kotu)}.pr .btn.tam{width:100%;margin-top:10px}.pr .btn:disabled{opacity:.4;cursor:default}
.pr .lnk{color:var(--s);font-size:13px;text-decoration:underline;padding:10px 0 0;min-height:36px}
.pr .kart{background:var(--k);border-radius:18px;padding:18px;width:100%}body.light-theme .pr .kart{border:1px solid var(--c)}
.pr .bas{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:10px;flex-wrap:wrap}.pr .bas.ort{align-items:center;margin:0;flex-wrap:nowrap}
.pr .iki{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;align-items:start}.pr .ys{display:grid;gap:14px;align-content:start}
.pr .kasa{display:grid;grid-template-columns:1.25fr 1fr;gap:22px;align-items:center;padding:22px}.pr .kasa .dev{font-size:clamp(36px,5.5vw,54px);font-weight:800;line-height:1.08;letter-spacing:-.02em;display:block;margin:4px 0 8px;white-space:nowrap}
.pr .kasa .not{margin-bottom:12px;max-width:44ch}.pr .cep{display:flex;flex-wrap:wrap;gap:4px 20px}
.pr .uc{display:grid;gap:12px}.pr .uc>div,.pr .uc .r{display:grid;grid-template-columns:1fr auto;gap:0 12px;align-items:baseline}.pr .uc b{font-size:20px}.pr .uc .f{grid-column:1/-1}.pr .uc .top{border-top:1px solid var(--c);padding-top:12px}
.pr .kilit{display:flex;gap:14px;align-items:center}
.pr .sat{display:flex;gap:12px;align-items:center;min-height:60px;padding:8px 0;border-top:1px solid var(--c);width:100%}.pr .bas+.sat,.pr #pr-dersler>.sat:first-child,.pr .gun+.sat{border-top:0}
.pr .o{flex:1}.pr .o b{display:block;font-weight:650;overflow-wrap:anywhere}.pr .o small{display:block}.pr .sa{width:48px;flex:none}.pr button.duz{min-height:44px;padding:0}
.pr .m{font-weight:700;white-space:nowrap}.pr .m.g::before{content:"+ "}.pr .m.c::before{content:"− "}
.pr .ik{width:40px;height:40px;border-radius:12px;background:var(--k2);display:grid;place-items:center;flex:none;color:var(--s)}.pr .ik.g{color:var(--gir)}.pr .ik.c{color:var(--cik)}
.pr .k{color:var(--kotu)!important}.pr .u{color:var(--uy)!important}.pr .v{color:var(--iyi)!important}
.pr .bar{height:8px;border-radius:4px;background:var(--k2);overflow:hidden;margin:4px 0}.pr .bar i{display:block;height:100%;border-radius:4px;background:var(--cik)}.pr .bar.buyuk{height:12px;border-radius:6px;margin-top:10px}
.pr .kat{padding:7px 0}.pr .kb{padding:0;display:flex;justify-content:space-between;gap:10px;font-weight:600;width:100%;min-height:32px;align-items:center}.pr .kb:hover span:first-child{text-decoration:underline}
.pr .kisi{margin-top:6px;border-left:2px solid var(--c);padding-left:12px}.pr .kisi button{display:flex;justify-content:space-between;gap:10px;width:100%;min-height:40px;align-items:center;font-size:14px}.pr .kisi button:hover span{text-decoration:underline}
.pr .lj{display:flex;gap:16px;font-size:13px;color:var(--s)}.pr .lj i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.pr .gr svg{display:block;width:100%;overflow:visible}.pr .gr text{font-size:13px;font-weight:600;fill:var(--s)}
.pr .ara{width:100%;min-height:48px;border-radius:14px;background:var(--k);border:1px solid var(--c);padding:0 16px;font:inherit;font-size:16px;color:var(--y);margin:0}
.pr .cip{display:flex;gap:8px;flex-wrap:wrap}.pr .cip button{min-height:44px;padding:0 14px;border-radius:12px;background:var(--k2);font-weight:600;border:1.5px solid transparent}.pr .cip .on{border-color:var(--t);color:var(--t)}
.pr .gun{font-size:13px;font-weight:700;color:var(--s);padding:14px 0 2px}.pr .bos{color:var(--s);padding:12px 0}.pr .not{font-size:13.5px;color:var(--s)}
.pr table{width:100%;border-collapse:collapse;font-size:14px;margin-top:6px}.pr td,.pr th{padding:8px 4px;text-align:right;border-top:1px solid var(--c)}.pr td:first-child,.pr th:first-child{text-align:left}
.pr summary{cursor:pointer;min-height:44px;display:flex;align-items:center;color:var(--s);font-weight:600;font-size:14px}.pr .ayr>summary{min-height:24px;font-size:15px;color:var(--y)}.pr #pr-yn:not(:empty){margin-top:14px}
#pr-ort{position:fixed;inset:0;z-index:31000;background:rgba(0,0,0,.65);display:flex;flex-direction:row;align-items:center;justify-content:center;padding:16px;max-width:none}
#pr-ort form{background:var(--k);border:1px solid var(--c);border-radius:22px;padding:20px;width:100%;max-width:500px;max-height:94vh;max-height:94dvh;overflow:auto;display:flex;flex-direction:column;gap:14px;margin:0}#pr-ort form>*{flex:none}
.pr .yon{display:grid;grid-template-columns:1fr 1fr;gap:6px;background:var(--z);border-radius:14px;padding:5px}.pr .yon button{min-height:46px;border-radius:11px;text-align:center;font-weight:700;color:var(--s)}.pr .yon .on.g{background:#3b8fd9;color:#04121f}.pr .yon .on.c{background:#e07a3f;color:#1c0a02}
.pr .tut{display:flex;align-items:baseline;gap:8px;border-bottom:2px solid var(--c)}.pr .tut input{border:0!important;background:none!important;box-shadow:none!important;font:inherit;font-size:40px;font-weight:800;width:100%;outline:0;padding:4px 0;margin:0;color:var(--y)}.pr .tut:focus-within{border-color:var(--t)}.pr .tut span{font-size:26px;color:var(--s)}
.pr label.a{display:grid;gap:6px;font-size:13px;color:var(--s);font-weight:600}.pr label.a input,.pr label.a select{min-height:46px;border-radius:12px;border:1px solid var(--c);background:var(--z);padding:0 12px;font:inherit;font-size:16px;color:var(--y);width:100%;margin:0;color-scheme:dark}body.light-theme .pr label.a input,body.light-theme .pr label.a select{color-scheme:light}
.pr .tek{display:flex;gap:12px;align-items:center;min-height:44px;font-weight:600}.pr .tek small{display:block;font-weight:400}.pr .ayr td,.pr .ayr th{white-space:nowrap}.pr .ayr .ana td{font-weight:700;border-top:1px solid var(--c)}.pr .ayr .alt td{border-top:0;padding-top:0;color:var(--s);font-size:13px}.pr .ayr .alt td:first-child{padding-left:14px}.pr .ayr .top td{border-top:2px solid var(--s);font-size:15px}.pr .ayd summary{min-height:28px;cursor:pointer;font-weight:600}.pr .tek input{-webkit-appearance:auto!important;appearance:auto!important;width:22px;height:22px;accent-color:var(--t);flex:none;margin:0}.pr .alt2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pr .alan{display:grid;gap:8px}.pr .kimler{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pr .kimler:empty{display:none}.pr .kimler button{border:1.5px solid transparent;background:var(--k2);border-radius:12px;padding:9px 12px;min-height:54px}.pr .kimler button.on{border-color:var(--t)}.pr .kimler b{display:block;font-size:14px;overflow-wrap:anywhere}.pr .kimler small{font-size:12.5px}.pr .kimler p{grid-column:1/-1}
.pr .secili{display:flex;justify-content:space-between;align-items:center;gap:10px;background:var(--k2);border-radius:12px;padding:8px 8px 8px 14px}.pr .secili small{display:block}
#pr-tost{position:fixed;left:50%;bottom:calc(92px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);background:#f1f3f6;color:#111;border-radius:14px;padding:8px 8px 8px 16px;display:flex;gap:12px;align-items:center;z-index:32000;font-size:14.5px;font-weight:650;width:max-content;max-width:calc(100vw - 24px)}#pr-tost.duz{padding:14px 16px}#pr-tost button{min-height:44px;padding:0 12px;font:inherit;font-weight:800;color:#a53800;background:none;border:0;cursor:pointer;white-space:nowrap}
#pr-ip{position:fixed;z-index:33000;background:#000;color:#f1f3f6;border:1px solid #2f343d;border-radius:10px;padding:8px 11px;font-size:13px;line-height:1.5;pointer-events:none}
.pr .telb{display:none;grid-template-columns:1fr 1fr;gap:8px}.pr .telb .btn{min-height:50px}
@media(max-width:900px){.pr .iki{grid-template-columns:minmax(0,1fr)}}
@media(max-width:699px){.pr .telb{display:grid}.pr .pcb{display:none}.pr .kasa{grid-template-columns:minmax(0,1fr);padding:18px;gap:16px}.pr .kart{padding:16px}.pr .sat:has(.btn) .ik{display:none}
#pr-ort{align-items:flex-end;padding:0}#pr-ort form{border-radius:22px 22px 0 0;max-width:none;padding-bottom:calc(20px + env(safe-area-inset-bottom,0px))}}`;
    document.head.appendChild(s);
}
