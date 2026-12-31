/* ================================================================================================
   🧟 ZOMBİ 3B — üç yeni Oyunlar teması (2026-12-04, v503). Kullanıcı: "oyunları geliştirelim, zombi oyunu mesela"; derste sorun
   "hep aynı, tekrar ediyor · çok kolay / çok zor · sıradakiler sıkılıyor". Eski Zombi Salgını aynen kalır, bunlar yanına gelir.
   Oynanabilir 3B taslak (https://claude.ai/artifact/Ga5nCEw8FweuZu1C2UCbzi) → "hepsi çok güzel hepsini yap" + "görselleri daha iyi yap".
     · 'otobus'     🚌 Kaçış Otobüsü  — iyi ok yoldaki en yakın zombiyi düşürür, orta geri iter. Seri sonunda zombiler yaklaşır; otobüse
                                        atlayan kalp götürür (3 kalp; 0'da motor durur, 2 iyi ok tamir eder). Yol temizlenince KAVŞAK: sınıf
                                        el kaldırır, koç iki yoldan birine dokunur (8 yerden 2'si rastgele). 6 durak = güvenli bölge.
     · 'siginak'    🎒 Sığınak Baskını — iyi ok evden bir malzeme alır, ıska gürültü yapar (ışığı yanan evde 2). 5 gürültüde zombiler uyanır.
                                        Her seriden sonra sınıf "DEVAM!" ya da "DÖN!" diye bağırır (dokunulmazsa DEVAM).
                                        Gürültü 3+ iken bekleyenler heykel olursa koç bir kez −1 gürültü verir. (v518: sonda yıldız yok.)
                                        v525 heyecan: gürültü 3+ kalp atışı + kırmızı kenar, 4'te bir zombi doğrulur. Uyanınca çanta hemen
                                        düşmez → KOVALAMACA: o serinin kalan okları + sıradaki seri, her iyi ok kovalayan bir zombiyi devirir
                                        (evdeki zombi sayısı: 1, ışıklı evde 2). Hepsi devrilirse çanta sığınağa kaydedilir, yoksa çanta gider.
                                        Bazı evlerde 💎 altın sandık: çocuğun iyi ok eşiğinin bir halka üstü (mavi→kırmızı, kırmızı→sarı,
                                        sarı→10/X) açar, +3. Simülasyon: kovalamaca ~%50 kurtulur, hedef ×1,18 ile kazanma eskisi kadar.
     · 'kapinobeti' 🏰 Kapı Nöbeti     — her seriden önce bekleyenler en tehlikeli kapıyı gösterir, koç kapıya dokunur (dokunmazsa en
                                        tehlikeli kapı seçilir). İyi ok o kapıdaki öndeki zombiyi düşürür (zırhlı 2 ok). Kapıya varan zombi
                                        kaleden can götürür; dalga temizlenince +2 can ve yeni gece olayı (Dolunay, Dev Gece, Sis, Sürü).
   ORTAK: "iyi ok" çocuğun kendi seviyesine göre (Zombi Salgını ile aynı: yeni başlayan mavi, orta kırmızı, iyi sarı); orta = hedefe değdi;
     ıska = M. Akıllı zorluk: zombi sayısı × (sınıfın iyi ok oranı / 0.42), 0.7–1.4. Oyun 2 tur (10 kişiden azsa 3, tek kişi 5).
   KURALLAR (STANDING): sonuç ancak herkes son turu atınca belli olur; ısıran hiçbir çocuk değil (sokaktan adsız zombiler); finalde herkesin
     adı; tur içinde puan sıralaması yok; seri başına en çok bir karar dokunuşu.
   KABUK: z3SahneKur · z3Guncelle · z3Seri(tid, s, i, kaydedilecek, done) · z3Anlik · z3GeriYukle · z3Sporcu (dagsk-km-ninja3d.js ile aynı).
   Durum 'dag_km_z3_<tid>_<konum>' (12 saat kuralı: KM_OYUN_SIFIR_ONEK 'dag_km_z3_'). WebGL yoksa / yavaşsa sade 2B (dag_h3_2b ortak).
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const renk = (tid, i) => (typeof kmOyunRenk === 'function' ? kmOyunRenk(tid, i) : '#7dd3fc');
    const puan = (v) => { v = String(v); return v === 'X' ? 10 : (v === 'M' ? 0 : (+v || 0)); };
    const kimlik = (s) => s.g + '|' + s.ad;
    const buyuk = (x) => String(x).toLocaleUpperCase('tr-TR');
    const azHareket = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const sesAcik = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1'; } catch (e) { return true; } };
    const anahtar = (tid) => 'dag_km_z3_' + tid + '_' + konum();
    const panel = (tid) => $('km-oyun-panel-' + tid);
    const aktifTema = () => (typeof _kmOyunAktifTema !== 'undefined' ? _kmOyunAktifTema : '');
    let rng = Math.random;
    const sec = (a) => a[Math.floor(rng() * a.length)];

    const HEDEF_DURAK = 6, KALE_MAX = 10, GURULTU_MAX = 5, EV_SAY = 5;
    const AYAR = { oto: 0.145, sig: 1.18, sav: 1.25, kp: 11, kale: 0.35 }; // simülasyonla ayarlandı (S = sporcu × tur = toplam seri)
    const hedefDurak = (st) => st.hedefDurak || HEDEF_DURAK;
    const kaleMax = (st) => st.kaleMax || KALE_MAX;
    const OYUN = {
        otobus: { ad: 'Kaçış Otobüsü', ikon: '🚌', kural: 'İyi ok yoldaki en yakın zombiyi düşürür, orta ok geri iter. Seri bitince zombiler yaklaşır, otobüse atlayan kalp götürür. Yol temizlenince sınıf el kaldırıp yolu seçer. ' + HEDEF_DURAK + ' durak geçilirse güvenli bölge!' },
        siginak: { ad: 'Sığınak Baskını', ikon: '🎒', kural: 'Sınıf bir oda seçer. İyi ok odadan malzeme alır, ıska gürültü yapar: uyuyan zombi çoksa gürültü de çok. 5 gürültüde uyanıp KOVALARLAR, iyi oklar çantayı kurtarır. DÖN deyince malzeme sığınağa gider, çantadaki her 5 malzemeye 1 hediye. Bekleyenler gözcüdür: parlayan gözleri bulurlarsa gürültü azalır. Toplanan malzemeyle sığınağa parça kurulur ve gelecek derse kalır. Beş gece var, her gecenin kuralı başka.' },
        kapinobeti: { ad: 'Kapı Nöbeti', ikon: '🏰', kural: 'Bekleyenler en tehlikeli kapıyı gösterir, sıradaki o kapıya atar. İyi ok öndeki zombiyi düşürür. Zombi kapıya varırsa kale can kaybeder. Herkes atınca kale ayaktaysa sabah olur.' }
    };
    const TIDLER = Object.keys(OYUN);

    /* ================================================================ kurallar (saf) */
    function esikOf(ort) { return ort >= 7 ? 9 : ort >= 5 ? 7 : 5; }
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    const esikYazi = (e) => e >= 9 ? 'sarıya vur' : e >= 7 ? 'kırmızıya ya da sarıya vur' : 'maviye ya da içine vur';
    function sinifla(p, esik) { return p >= esik ? 'iyi' : p > 0 ? 'orta' : 'iska'; }
    function akilli(st) { return (st.okTop || 0) < 6 ? 1 : Math.max(0.7, Math.min(1.4, (st.iyiTop / st.okTop) / 0.42)); }
    function turSayOf(n) { return n <= 1 ? 5 : n < 10 ? 3 : 2; }

    // ---- A: Kaçış Otobüsü
    const YER0 = { ad: 'Şehir Merkezi', ik: '🏙️', z: 1, alt: 'Başlangıç' };
    const YERLER = [
        { ad: 'Pazar Yeri', ik: '🛒', z: 1.3, alt: 'Kalabalık ama yiyecek var: +1 kalp', kalp: 1 },
        { ad: 'Sahil Yolu', ik: '🌊', z: 0.8, alt: 'Sakin yol: zombiler uzaktan başlar', uzak: true },
        { ad: 'Hastane', ik: '🏥', z: 1.2, alt: 'Panzehir: ilk ısırık sayılmaz', panzehir: true },
        { ad: 'Tünel', ik: '🚇', z: 1.0, alt: 'Karanlık: zombiler yakından başlar', yakin: true },
        { ad: 'Köprü', ik: '🌉', z: 0.9, alt: 'Tek sıra: zombiler arka arkaya gelir', kopru: true },
        { ad: 'Stadyum', ik: '🏟️', z: 1.45, alt: 'Çok kalabalık! Geçerseniz 2 durak birden', cift: true },
        { ad: 'Benzinlik', ik: '⛽', z: 1.1, alt: 'Otobüs hızlanır: zombiler daha az yaklaşır', hizli: true },
        { ad: 'Okul', ik: '🏫', z: 1.0, alt: 'Kırmızı bantlı koşucu zombiler var', kosucu: true }
    ];
    const yerOf = (st) => (st.yer >= 0 ? YERLER[st.yer] : YER0);
    function otoDogur(st, n) {
        const y = yerOf(st), say = Math.max(1, Math.round((st.S || n * 2) * AYAR.oto * (1 + (st.durak - 1) * 0.08) * y.z * akilli(st)));
        st.zs = [];
        for (let i = 0; i < say; i++) {
            const bas = y.yakin ? 5.5 : y.uzak ? 13 : 8.5;
            st.zs.push({ id: st.sayac++, x: y.kopru ? (rng() - 0.5) * 0.8 : (rng() - 0.5) * 6.2, z: -(bas + i * (y.kopru ? 2.2 : 1.7) + rng() * 1.4), tip: y.kosucu && rng() < 0.45 ? 'k' : 'n' });
        }
    }
    function otoOk(st, sinif) {
        if (st.vardi) { if (sinif === 'iyi') { st.kurtarilan = (st.kurtarilan || 0) + 1; return { sonuc: 'kurtar' }; } return { sonuc: sinif === 'iska' ? 'iska' : 'bos' }; }
        if (st.ariza) {
            if (sinif !== 'iyi') return { sonuc: sinif === 'iska' ? 'iska' : 'bos' };
            st.tamir = (st.tamir || 0) + 1;
            if (st.tamir >= 2) { st.kalp = 1; st.ariza = false; st.tamir = 0; return { sonuc: 'tamir', bitti: true }; }
            return { sonuc: 'tamir', bitti: false };
        }
        const z = st.zs.slice().sort((a, b) => b.z - a.z)[0];
        if (!z) return { sonuc: sinif === 'iska' ? 'iska' : 'bos' };
        if (sinif === 'iyi') { st.zs = st.zs.filter((q) => q !== z); return { sonuc: 'oldu', id: z.id }; }
        if (sinif === 'orta') { z.z -= 2.5; return { sonuc: 'itildi', id: z.id }; }
        return { sonuc: 'iska', id: z.id };
    }
    function otoSeriSonu(st) {
        const r = { isiran: [], ariza: false, temiz: false, kavsak: false, vardi: false, panzehir: false };
        if (st.vardi) return r;
        const y = yerOf(st), adim = y.hizli ? 1.6 : 2.4;
        st.zs.forEach((z) => { z.z += adim * (z.tip === 'k' ? 1.7 : 1); });
        st.zs.filter((z) => z.z > -0.6).forEach((z) => {
            r.isiran.push(z.id);
            if (st.panzehir) { st.panzehir = false; r.panzehir = true; }
            else if (st.kalp > 0) { st.kalp--; if (st.kalp === 0) { st.ariza = true; st.tamir = 0; r.ariza = true; } }
        });
        st.zs = st.zs.filter((z) => z.z <= -0.6);
        if (!st.zs.length && !st.ariza) {
            st.durak += y.cift ? 2 : 1; r.temiz = true;
            if (st.durak > hedefDurak(st)) { st.vardi = true; r.vardi = true; }
            else { const s = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => rng() - 0.5); st.kavsak = { a: s[0], b: s[1] }; r.kavsak = true; }
        }
        return r;
    }
    function otoKavsakSec(st, hangi, n) {
        if (!st.kavsak) return null;
        st.yer = hangi === 'b' ? st.kavsak.b : st.kavsak.a; st.kavsak = null;
        const y = yerOf(st);
        if (y.kalp) { st.kalp = Math.min(3, st.kalp + 1); st.ariza = false; st.tamir = 0; }
        if (y.panzehir) st.panzehir = true;
        otoDogur(st, n); return y;
    }
    function otoSonuc(st) { const kazandi = !!st.vardi, y = kazandi ? (st.kalp >= 2 ? 3 : 2) : (st.durak - 1 >= hedefDurak(st) / 2 ? 1 : 0); return { kazandi: kazandi, yildiz: y }; }

    // ---- B: Sığınak Baskını (v525 heyecan: kovalamaca + altın sandık + gerilim)
    const ESYA = ['🥫', '💊', '🔋', '💧', '🧃', '🔦'], SANDIK = 3;
    // 🗺️ v535 HARİTALAR (kullanıcı: "Sığınak Baskını'nı geliştir, alternatif şeyler koy, işin içine korku da koy, görselleri geliştir").
    // Oyun başında (kimse atmadan) sınıf haritayı seçer; kurallar aynı, malzemeler + sahne + korku olayları haritaya göre.
    // v675 BEŞ GECE + EVİN İÇİ + BÜYÜYEN SIĞINAK + GÖZCÜ (kullanıcı dört fikri görünce: "hepsi olsun"). Her haritanın kendi kuralı var; sınıf kaldığı geceden devam eder.
    // odalar: [az malzeme / 1 uyuyan, orta / 2 uyuyan, çok malzeme / 3 uyuyan]. Iska = odadaki uyuyan kadar gürültü.
    const HARITA = {
        mahalle: { ad: 'Karanlık Mahalle', ik: '🏘️', alt: 'Tanışma gecesi', esya: ESYA, ev: 'ev', odalar: [['🍳', 'Mutfak'], ['🛏️', 'Yatak odası'], ['🧳', 'Çatı katı']], sis: 0.028, gok: ['#02040c', '#121a34', '#2a2840'], zemin: '#1c2a1e' },
        orman: { ad: 'Sisli Orman', ik: '🌲', alt: 'Sis var: oda ilk okta görünür', esya: ['🍄', '🫐', '🪵', '💧', '🔦', '🧭'], ev: 'kulübe', odalar: [['🧺', 'Kiler'], ['🔥', 'Ocak başı'], ['🦉', 'Çatı katı']], sis: 0.05, gok: ['#020604', '#0c1a12', '#1a2a20'], zemin: '#16261a' },
        hastane: { ad: 'Terk Edilmiş Hastane', ik: '🏥', alt: 'Iska 1 fazla gürültü, iyi ok 2 malzeme', esya: ['💊', '🩹', '🧪', '🔋', '💧', '🩺'], ev: 'koğuş', odalar: [['🛎️', 'Danışma'], ['💊', 'İlaç dolabı'], ['🩻', 'Röntgen odası']], sis: 0.032, gok: ['#03060a', '#101c24', '#1e2e36'], zemin: '#23282c' },
        panayir: { ad: 'Gece Panayırı', ik: '🎡', alt: 'Müzik durunca heykel ol', esya: ['🍬', '🧸', '🎈', '🍿', '🔋', '🎟️'], ev: 'çadır', odalar: [['🎟️', 'Gişe'], ['🧸', 'Oyuncakçı'], ['👻', 'Korku tüneli']], sis: 0.03, gok: ['#06020c', '#1a1030', '#34203a'], zemin: '#241a22' },
        yuva: { ad: 'Sığınak Savunması', ik: '🛡️', alt: 'Son gece: zombiler bize geliyor', esya: ESYA, ev: 'ev', odalar: [['🍳', 'Mutfak'], ['🛏️', 'Yatak odası'], ['🧳', 'Çatı katı']], sis: 0.026, gok: ['#0c0308', '#2a1220', '#5a2a28'], zemin: '#1c2a1e' }
    };
    const haritaOf = (st) => HARITA[st && st.harita] || HARITA.mahalle;
    const ODA_ESYA = [[1, 2], [2, 3], [3, 5]]; // odadaki malzeme: en az, en çok
    function evUret(sandikVar, esya) { const od = ODA_ESYA.map((a) => { const n = a[0] + Math.floor(rng() * (a[1] - a[0] + 1)), c = []; for (let i = 0; i < n; i++) c.push(sec(esya || ESYA)); return { esya: c, gor: false }; }); return { odalar: od, tehlike: od[2].esya.length >= 5, renk: Math.floor(rng() * 4), sandik: !!sandikVar }; }
    const evKalan = (e) => ((e && e.odalar) || []).reduce((a, o) => a + o.esya.length, 0);
    const parcaVar = (st, id) => (st.parca || []).indexOf(id) !== -1;
    const odaDolu = (e, k) => !!(e.odalar[k].esya.length || (k === 2 && e.sandik));
    // Seçilmediyse ya da oda boşaldıysa sıradaki dolu odaya geçilir (kolaydan zora).
    function odaHazirla(st) { const e = st.evler[st.i]; if (st.oda == null || !odaDolu(e, st.oda)) { const k = [0, 1, 2].filter((q) => odaDolu(e, q))[0]; st.oda = k == null ? 0 : k; } return e.odalar[st.oda]; }
    const odaGorunur = (st, o) => st.harita !== 'orman' || o.gor || parcaVar(st, 'kule');
    const iskaGurultu = (st, k) => ((st.karanlik && parcaVar(st, 'lamba')) || st.heykel ? 0 : uyuyan(k) + (st.harita === 'hastane' ? 1 : 0));
    const uyuyan = (k) => k + 1; // odadaki uyuyan zombi = ıskanın gürültüsü
    const hediye = (n) => Math.floor(n / 5);
    function sokakUret(st) { const sk = rng() < 0.75 ? 1 + Math.floor(rng() * (EV_SAY - 1)) : -1, es = haritaOf(st).esya; st.evler = []; for (let i = 0; i < EV_SAY; i++) st.evler.push(evUret(i === sk, es)); st.i = 0; st.oda = null; st.sokak = (st.sokak || 0) + 1; }
    // ⚡ ELEKTRİK KESİLDİ (v535 korku): bazı serilerde ışıklar söner. Karanlıkta iyi ok evden 2 malzeme alır (cesaret ödülü), ıska aynı.
    const KARANLIK_SANS = 0.14;
    function sonrakiEv(st) { st.oda = null; st.i++; if (st.i >= st.evler.length) { sokakUret(st); return 'sokak'; } return 'ev'; }
    // Sandığı açan ok: çocuğun iyi ok eşiğinin bir halka üstü (mavi→kırmızı, kırmızı→sarı, sarı→10/X).
    const ustEsik = (esik) => esik >= 9 ? 10 : esik + 2;
    function sigSeriBasi(st) {
        const r = { ev: null };
        if (st.kacti && !st.kova) { st.kacti = false; r.ev = sonrakiEv(st) === 'sokak' ? 'sokak' : (r.ev || 'ev'); }
        st.kosuyor = !!st.kova; st.karar = false;
        st.karanlik = !st.savun && !st.kova && !st.kacti && rng() < KARANLIK_SANS; r.karanlik = st.karanlik;
        return r;
    }
    function sigOk(st, sinif, ust) {
        if (st.savun) return savOk(st, sinif);
        if (st.kova) {
            if (sinif !== 'iyi') return { sonuc: 'kovaliyor', kalan: st.kova.z };
            st.kova.z--;
            if (st.kova.z > 0) return { sonuc: 'devirdi', kalan: st.kova.z };
            const k = st.canta.length; st.kasa += k; st.canta = []; st.kova = null; return { sonuc: 'kurtuldu', kayit: k };
        }
        if (st.kosuyor) return { sonuc: 'kaciyor' };
        const e = st.evler[st.i], o = odaHazirla(st), k = st.oda; o.gor = true;
        if (sinif === 'iyi') {
            if (ust && k === 2 && e.sandik) { e.sandik = false; for (let q = 0; q < SANDIK; q++) st.canta.push('💎'); return { sonuc: 'sandik', esya: '💎', adet: SANDIK, oda: k }; }
            if (!o.esya.length) return { sonuc: k === 2 && e.sandik ? 'kilitli' : 'bos', oda: k };
            const l = o.esya.splice(-(1 + (st.karanlik ? 1 : 0) + (st.harita === 'hastane' ? 1 : 0))); st.canta.push.apply(st.canta, l);
            return { sonuc: 'al', esya: l[0], l: l, adet: l.length, oda: k };
        }
        if (sinif === 'orta') return { sonuc: 'sessiz', oda: k };
        const g = iskaGurultu(st, k);
        if (!g) return { sonuc: 'duyulmadi', oda: k };
        if (parcaVar(st, 'kopek') && st.kopekTur !== st.tur) { st.kopekTur = st.tur; return { sonuc: 'kopek', oda: k }; }
        st.gurultu += g;
        // v525: uyanınca çanta hemen düşmez → KOVALAMACA. Serinin kalan okları + sıradaki seri (duvar varsa bir seri daha): her iyi ok bir zombiyi devirir.
        if (st.gurultu >= GURULTU_MAX) { const z = k === 2 ? 2 : 1; st.gurultu = 0; st.kacti = true; st.kosuyor = true; st.kova = { z: z, top: z, faz: parcaVar(st, 'duvar') ? -1 : 0 }; return { sonuc: 'uyandi', z: z, canta: st.canta.length, oda: k }; }
        return { sonuc: 'gurultu', g: g, oda: k };
    }
    function sigSeriSonu(st, turNo) {
        const r = { karar: false, kova: null, ev: null, muzik: false };
        st.gozHak = true; st.heykel = false; st.muzik = false;
        if (st.savun) { r.sav = savSeriSonu(st, turNo); return r; }
        if (st.kova) {
            if (st.kova.faz < 1) { st.kova.faz++; r.kova = 'surer'; }
            else { const k = st.canta.length; st.canta = []; r.kova = 'yakalandi'; r.kayip = k; r.z = st.kova.z; st.kova = null; }
        }
        if (!st.kova) {
            if (st.kacti || !evKalan(st.evler[st.i])) { st.kacti = false; st.kosuyor = false; r.ev = sonrakiEv(st); }
            st.karar = st.canta.length > 0;
            if (st.harita === 'panayir' && rng() < 0.4) { st.muzik = true; r.muzik = true; }
        }
        r.karar = st.karar; return r;
    }
    function sigKarar(st, ne) { // yalnız DÖN: çanta sığınağa, her 5 malzemeye 1 hediye, gürültü sıfır
        if (ne !== 'don' || !st.karar || !st.canta.length) return null; const n = st.canta.length, h = hediye(n);
        st.karar = false; st.kasa += n + h; st.canta = []; st.gurultu = 0; return { kayit: n + h, hediye: h };
    }
    function odaSec(st, k) { if (st.savun || st.kova || st.kacti || !odaDolu(st.evler[st.i], k)) return false; st.oda = k; return true; }
    // ---- 👀 GÖZCÜ: seri başına bir hak. Doğru pencere → gürültü −1 (son gece: en yakın zombi bir adım geri). Yanlışta hiçbir şey değişmez.
    const gozVar = (st) => st.faz === 'oyun' && !!st.gozHak && !st.kova && !st.muzik && (st.savun ? st.savun.zs.length > 0 : st.gurultu > 0);
    function gozBitir(st, dogru) { st.gozHak = false; if (!dogru) return; st.gozDogru = (st.gozDogru || 0) + 1; if (st.savun) { const z = savOn(st); if (z) z.d = Math.min(SAV_D, z.d + 1); } else st.gurultu = Math.max(0, st.gurultu - 1); }
    const gozSure = (st) => Math.max(550, 1200 - (st.gozDogru || 0) * 110) * (parcaVar(st, 'kule') ? 1.7 : 1);
    // ---- 🛡️ SON GECE: zombiler adım adım gelir (d = kaç adım kaldı). İyi ok geri yollar (+1 malzeme), orta bir adım iter. Varan zombi bir kalkan götürür;
    // kalkan = 3 + kurulu parça. Kalkan bitince varan zombi bir malzeme kapar. Kurulu parçalar hiç kırılmaz.
    const SAV_D = 4;
    const savOn = (st) => st.savun.zs.slice().sort((a, b) => a.d - b.d || a.id - b.id)[0];
    function savDogur(st, n) { for (let i = 0; i < n; i++) st.savun.zs.push({ id: st.savun.no++, d: SAV_D }); }
    function savKur(st) { const k = 3 + (st.parca || []).length; st.savun = { kalkan: k, top: k, no: 1, zs: [] }; savDogur(st, 2); }
    function savOk(st, sinif) {
        const z = savOn(st); if (!z) return { sonuc: sinif === 'iska' ? 'iska' : 'yolbos' };
        if (sinif === 'iyi') { st.savun.zs = st.savun.zs.filter((q) => q !== z); st.kasa++; return { sonuc: 'geri', id: z.id }; }
        if (sinif === 'orta') { z.d = Math.min(SAV_D, z.d + 1); return { sonuc: 'itildi', id: z.id }; }
        return { sonuc: 'iska', id: z.id };
    }
    function savSeriSonu(st, turNo) {
        const v = st.savun, r = { vuran: [], kapti: 0 }; v.zs.forEach((z) => { z.d--; });
        v.zs.filter((z) => z.d <= 0).forEach((z) => { r.vuran.push(z.id); if (v.kalkan > 0) v.kalkan--; else if (st.kasa > 0) { st.kasa--; r.kapti++; } });
        v.zs = v.zs.filter((z) => z.d > 0);
        const b = AYAR.sav * akilli(st) * (1 + 0.12 * ((turNo || st.tur) - 1)), n = Math.floor(b) + (rng() < b % 1 ? 1 : 0); savDogur(st, Math.max(n, 2 - v.zs.length)); return r;
    }
    const SIG_HEDEF = { mahalle: 1, orman: 1, hastane: 1.45, panayir: 1.08, yuva: 0.95 };
    const sigHedef = (n, tur, h) => Math.max(5, Math.round(n * tur * AYAR.sig * (SIG_HEDEF[h] || 1)));
    function sigSonuc(st) { const t = st.kasa, h = st.hedef, y = t >= h ? 3 : t >= h * 0.75 ? 2 : t >= h * 0.5 ? 1 : 0; return { kazandi: y > 0, yildiz: y }; }
    function sigKur(st, n) {
        const y = yuvaOf(st), h = st.harita || GECELER[(y && y.gece) || 0];
        Object.assign(st, { surum: 2, n: n, harita: h, parca: ((y && y.p) || []).slice(), canta: [], kasa: 0, gurultu: 0, kacti: false, kosuyor: false, kova: null, karar: false, karanlik: false, sokak: 0, savun: null, gozHak: false, muzik: false, heykel: false, hedef: sigHedef(n, st.turSay, h) });
        if (parcaVar(st, 'bahce')) st.kasa = 2; st.yatan = st.kasa; // bahçe hediyesi yeniden yatırılmaz
        sokakUret(st); if (h === 'yuva') savKur(st);
    }

    // ---- 🏠 BÜYÜYEN SIĞINAK: kalıcı kayıt kmKalici 'siginak|<konum>~<no>' { v: { ad, mal, p: [parça], bayrak, gece, yol, ders, olcek, uye: [g|ad] } }.
    // Hangi sınıfın sığınağı: bugün gelenlerin en az yarısının üyesi olduğu kayıt (en çok ortak üye, eşitse son oynanan). Yoksa yeni sığınak. Panelden elle de değişir.
    const GECELER = ['mahalle', 'orman', 'hastane', 'panayir', 'yuva'];
    const PARCA = [
        { id: 'lamba', ik: '💡', ad: 'Lamba direği', f: 0.5, alt: 'Karanlık seride ıska duyulmaz' },
        { id: 'bahce', ik: '🥕', ad: 'Sebze bahçesi', f: 0.7, alt: 'Her baskına 2 malzemeyle başlanır' },
        { id: 'duvar', ik: '🪵', ad: 'Tahta duvar', f: 0.8, alt: 'Kovalamaca bir seri uzar' },
        { id: 'kule', ik: '🔭', ad: 'Gözcü kulesi', f: 0.8, alt: 'Gözler daha uzun parlar, sis dağılır' },
        { id: 'kopek', ik: '🐕', ad: 'Köpek kulübesi', f: 1, alt: 'Her turda bir ıskayı affeder' },
        { id: 'telsiz', ik: '📻', ad: 'Telsiz odası', f: 1.2, alt: 'Sonraki evi önceden söyler' }
    ];
    const YUVA_AD = ['Kartal Yuvası', 'Ay Işığı', 'Kuzey Yıldızı', 'Tilki İni', 'Gizli Vadi', 'Bulut Kalesi', 'Yıldırım Üssü', 'Kurt Kapısı', 'Gümüş Ok', 'Demir Kapı'];
    const _yuvaYerel = {}; // kmKalici yoksa (yüklenemediyse) oyun yine oynanır
    const yuvaAl = (id) => { if (!id) return null; try { if (window.kmKalici) { const x = kmKalici.al('siginak', id); return x && x.v ? JSON.parse(JSON.stringify(x.v)) : null; } } catch (e) { } return _yuvaYerel[id] || null; };
    const yuvaYaz = (id, v) => { _yuvaYerel[id] = v; try { if (window.kmKalici) kmKalici.yaz('siginak', { [id]: { v: v } }); } catch (e) { } };
    function yuvalar() { let h = {}; try { h = window.kmKalici ? kmKalici.hepsi('siginak') : {}; } catch (e) { } const on = konum() + '~'; return Object.keys(h).filter((k) => k.indexOf(on) === 0 && h[k].v).sort().map((k) => ({ id: k, v: h[k].v, t: h[k].t || 0 })); }
    function yuvaEnUygun(kisiler, liste2) { let en = null, c = 0, son = 0; (liste2 || []).forEach((y) => { const u = y.v.uye || [], o = kisiler.filter((k) => u.indexOf(k) !== -1).length; if ((o > c || (o && o === c && (y.t || 0) > son)) && o * 2 >= kisiler.length) { c = o; son = y.t || 0; en = y.id; } }); return en; }
    function yuvaOf(st) { if (!st.yuvaElle && !Object.keys(st.atan || {}).length) st.yuva = yuvaEnUygun(atabilenler().map(kimlik), yuvalar()); return yuvaAl(st.yuva); }
    const yuvaMaliyet = (y, p) => Math.max(3, Math.round(p.f * ((y && y.olcek) || 20)));
    const BAYRAK_F = 0.8;
    // Kasadaki her artış hemen sığınağa yatar (ders yarım kalsa da kaybolmaz); geri al z3GeriYukle'de aynı farkı çeker.
    function yuvaYatir(st) {
        const f = (st.kasa || 0) - (st.yatan || 0); if (!f && (st.faz !== 'son' || st.geceIslendi)) return;
        let y = yuvaAl(st.yuva);
        if (!y) { if (f <= 0) return; const L = yuvalar(); st.yuva = konum() + '~' + Date.now().toString(36); y = { ad: YUVA_AD.filter((a) => !L.some((q) => q.v.ad === a))[0] || YUVA_AD[0] + ' ' + (L.length + 1), mal: 0, p: [], bayrak: 0, gece: 0, yol: 0, ders: 0, olcek: Math.round(st.S * AYAR.sig), uye: [] }; }
        y.mal = Math.max(0, y.mal + f); st.yatan = st.kasa;
        if (!st.dersYazildi) { st.dersYazildi = true; y.ders = (y.ders || 0) + 1; }
        const b = atabilenler().map(kimlik); y.uye = b.concat((y.uye || []).filter((k) => b.indexOf(k) === -1)).slice(0, 40);
        if (st.faz === 'son' && !st.geceIslendi) { st.geceIslendi = true; const g = GECELER.indexOf(st.harita); if (st.sonuc && st.sonuc.kazandi && g === (y.gece || 0)) { y.gece = (g + 1) % GECELER.length; if (!y.gece) y.yol = (y.yol || 0) + 1; st.geceGecti = true; } }
        yuvaYaz(st.yuva, y);
    }
    function yuvaGeriAl(simdi, eski) { // atış geri alındı: o atışın yatırdığı malzeme ve geçtiği gece de geri alınır
        const y = yuvaAl(simdi && simdi.yuva); if (!y) return; const f = (eski.yatan || 0) - (simdi.yatan || 0);
        if (f) y.mal = Math.max(0, y.mal + f); if (simdi.geceGecti && !eski.geceGecti) { if (!y.gece) y.yol = Math.max(0, (y.yol || 0) - 1); y.gece = GECELER.indexOf(simdi.harita); }
        if (simdi.dersYazildi && !eski.dersYazildi) y.ders = Math.max(0, (y.ders || 1) - 1);
        if (!eski.yuva) { eski.yuva = simdi.yuva; } if (f || simdi.geceGecti !== eski.geceGecti || simdi.dersYazildi !== eski.dersYazildi) yuvaYaz(simdi.yuva, y);
    }
    function yuvaParcaKur(id, pid) { const y = yuvaAl(id); if (!y) return null; const p = pid === 'bayrak' ? { f: BAYRAK_F } : PARCA.find((q) => q.id === pid); if (!p || (pid !== 'bayrak' && y.p.indexOf(pid) !== -1) || (pid === 'bayrak' && y.p.length < PARCA.length)) return null; const m = yuvaMaliyet(y, p); if (y.mal < m) return null; y.mal -= m; if (pid === 'bayrak') y.bayrak = (y.bayrak || 0) + 1; else y.p.push(pid); yuvaYaz(id, y); return y; }

    // ---- C: Kapı Nöbeti
    const OLAYLAR = [
        { ad: 'Sakin Gece', ik: '🌙', alt: 'Normal zombiler' },
        { ad: 'Dolunay', ik: '🌕', alt: 'Kırmızı bantlı koşucular çıktı', kosucu: 0.45 },
        { ad: 'Dev Gece', ik: '🦍', alt: 'Zırhlı zombiler: 2 iyi ok ister', tank: 0.35 },
        { ad: 'Sis', ik: '🌫️', alt: 'Zombiler sisten yakında çıkar', sis: true },
        { ad: 'Sürü', ik: '🐜', alt: 'Çok sayıda zombi', suru: true }
    ];
    const SERIT = [-6, 0, 6], SERIT_AD = ['Sol kapı', 'Orta kapı', 'Sağ kapı'], SERIT_OK = ['⬅️', '⬆️', '➡️'];
    function kpDogur(st, n) {
        const o = OLAYLAR[st.olay] || OLAYLAR[0], say = Math.max(3, Math.round(AYAR.kp * (1 + (st.dalga - 1) * 0.12) * (o.suru ? 1.4 : 1) * akilli(st)));
        const w = [0.2 + rng() * 0.8, 0.2 + rng() * 0.8, 0.2 + rng() * 0.8], top = w[0] + w[1] + w[2], sayac = [0, 0, 0];
        st.zs = [];
        for (let i = 0; i < say; i++) {
            let r = rng() * top, s = 0; while (s < 2 && r > w[s]) { r -= w[s]; s++; }
            const tip = o.tank && rng() < o.tank ? 't' : o.kosucu && rng() < o.kosucu ? 'k' : 'n';
            st.zs.push({ id: st.sayac++, s: s, x: SERIT[s] + (rng() - 0.5) * 1.6, z: -((o.sis ? 6 : 9) + sayac[s] * 2.2 + rng() * 1.5), tip: tip, can: tip === 't' ? 2 : 1 });
            sayac[s]++;
        }
    }
    const hizOf = (z) => (z.tip === 'k' ? 1.7 : z.tip === 't' ? 0.7 : 1);
    function kpTehlike(st, s) { return st.zs.filter((z) => z.s === s).reduce((a, z) => a + (z.tip === 't' ? 2 : 1) * hizOf(z) / Math.max(1, -z.z), 0); }
    function kpEnTehlikeli(st) { const t = [0, 1, 2].map((s) => kpTehlike(st, s)); return t.indexOf(Math.max.apply(null, t)); }
    function kpSeriBasi(st) { if (st.sec == null) { st.sec = kpEnTehlikeli(st); return { oto: true }; } return { oto: false }; }
    function kpOk(st, sinif) {
        const z = st.zs.filter((q) => q.s === st.sec).sort((a, b) => b.z - a.z)[0];
        if (!z) return { sonuc: sinif === 'iska' ? 'iska' : 'bos' };
        if (sinif === 'iyi') { z.can--; if (z.can <= 0) { st.zs = st.zs.filter((q) => q !== z); return { sonuc: 'oldu', id: z.id }; } return { sonuc: 'zirh', id: z.id }; }
        if (sinif === 'orta') { z.z -= 2.5; return { sonuc: 'itildi', id: z.id }; }
        return { sonuc: 'iska', id: z.id };
    }
    function kpSeriSonu(st, n) {
        const r = { vuran: [], hasar: 0, dalga: false };
        st.zs.forEach((z) => { z.z += 2.3 * hizOf(z); });
        st.zs.filter((z) => z.z > -1.2).forEach((z) => { r.vuran.push(z.id); r.hasar += z.tip === 't' ? 2 : 1; });
        st.zs = st.zs.filter((z) => z.z <= -1.2); st.kale = Math.max(0, st.kale - r.hasar);
        if (!st.zs.length) { st.dalga++; st.kale = Math.min(kaleMax(st), st.kale + 2); st.olay = 1 + Math.floor(rng() * (OLAYLAR.length - 1)); kpDogur(st, n); r.dalga = true; }
        st.sec = null; return r;
    }
    function kpSonuc(st) { const m = kaleMax(st), y = st.kale >= m * 0.7 ? 3 : st.kale >= m * 0.4 ? 2 : st.kale > 0 ? 1 : 0; return { kazandi: st.kale > 0, yildiz: y }; }

    // ---- ortak durum
    function yeniOyun(tid) { return { tid: tid, tarih: bugun(), tur: 1, turSay: 2, atan: {}, katki: {}, faz: 'oyun', kuruldu: false, okTop: 0, iyiTop: 0, sayac: 1, finalAdlar: null, sonuc: null }; }
    function kur(st, n) {
        st.turSay = turSayOf(n); st.kuruldu = true; st.S = n * st.turSay;
        if (st.tid === 'otobus') { Object.assign(st, { hedefDurak: st.S < 12 ? 4 : HEDEF_DURAK, kalp: 3, durak: 1, yer: -1, panzehir: false, ariza: false, tamir: 0, vardi: false, kavsak: null, kurtarilan: 0 }); otoDogur(st, n); }
        else if (st.tid === 'siginak') sigKur(st, n);
        else { const km = Math.max(6, Math.min(20, Math.round(st.S * AYAR.kale))); Object.assign(st, { kaleMax: km, kale: km, dalga: 1, olay: 0, sec: null }); kpDogur(st, n); }
    }
    const _onbellek = {};
    function durum(tid) {
        let ham = null; try { ham = localStorage.getItem(anahtar(tid)); } catch (e) { }
        const o = _onbellek[tid];
        if (!o || o.ham !== ham || o.kn !== konum()) { let st = null; try { st = JSON.parse(ham || 'null'); } catch (e) { st = null; } _onbellek[tid] = { ham: ham, kn: konum(), st: st }; }
        let st = _onbellek[tid].st;
        if (!st || st.tarih !== bugun() || st.tid !== tid || (tid === 'siginak' && st.kuruldu && st.surum !== 2)) { st = yeniOyun(tid); _onbellek[tid].st = st; kaydet(tid); }
        if (!st.kuruldu && atabilenler().length) { kur(st, atabilenler().length); kaydet(tid); }
        return st;
    }
    function kaydet(tid) { const st = _onbellek[tid] && _onbellek[tid].st; if (!st) return; try { const h = JSON.stringify(st); localStorage.setItem(anahtar(tid), h); _onbellek[tid].ham = h; } catch (e) { } }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((s) => (st.atan[kimlik(s)] || 0) >= st.tur); };
    const buTurAtan = (st) => atabilenler().filter((s) => (st.atan[kimlik(s)] || 0) >= st.tur).length;

    /* ================================================================ ses */
    let AC = null;
    function ac() { if (!sesAcik()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function gurultuSes(sure, gur, f, gec) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), n = Math.floor(a.sampleRate * sure), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; g.gain.value = gur; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t); } catch (e) { } }
    function ton(f, sure, gur, gec, tip, f2) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'triangle'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sure); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gur, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + sure + 0.05); } catch (e) { } }
    const SES = {
        ok: (gec) => gurultuSes(0.22, 0.22, 2600, gec || 0),
        vurus: (gec) => { gurultuSes(0.16, 0.35, 600, gec || 0); ton(140, 0.18, 0.14, gec || 0, 'sine', 60); },
        hirlama: (gec) => { ton(90, 0.7, 0.12, gec || 0, 'sawtooth', 55); gurultuSes(0.6, 0.12, 250, gec || 0); },
        isirik: () => { gurultuSes(0.12, 0.5, 1200); ton(70, 0.4, 0.2, 0.05, 'square', 40); },
        korna: () => { ton(392, 0.35, 0.09, 0, 'square'); ton(494, 0.35, 0.07, 0, 'square'); ton(392, 0.5, 0.09, 0.45, 'square'); ton(494, 0.5, 0.07, 0.45, 'square'); },
        cin: (gec) => { ton(1320, 0.16, 0.05, gec || 0, 'sine'); ton(1980, 0.12, 0.03, (gec || 0) + 0.05, 'sine'); },
        alarm: () => { for (let i = 0; i < 4; i++) ton(880, 0.18, 0.07, i * 0.25, 'square', 660); },
        zil: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.5, 0.08, i * 0.12)),
        kapi: () => { gurultuSes(0.3, 0.5, 300); ton(60, 0.5, 0.2, 0, 'sine', 35); },
        kalp: (guc) => { ton(62, 0.13, 0.16 + 0.05 * (guc || 0), 0, 'sine', 42); ton(56, 0.16, 0.12 + 0.04 * (guc || 0), 0.17, 'sine', 38); },
        gok: () => { gurultuSes(2.6, 0.5, 90, 0.15); gurultuSes(1.2, 0.35, 220, 0.05); ton(45, 1.8, 0.18, 0.1, 'sine', 28); },
        gicirti: (gec) => { ton(420, 0.55, 0.035, gec || 0, 'sawtooth', 300); ton(610, 0.4, 0.02, (gec || 0) + 0.2, 'sawtooth', 470); },
        adim: (gec) => { [0, 0.42, 0.84].forEach((d) => { gurultuSes(0.09, 0.22, 180, (gec || 0) + d); ton(70, 0.1, 0.08, (gec || 0) + d, 'sine', 45); }); },
        muzikKutusu: () => { [659, 622, 659, 494, 587, 523, 440].forEach((f, i) => ton(f * 0.985, 0.6, 0.045, i * 0.34, 'sine')); },
        ugultu: () => { ton(55, 3.2, 0.06, 0, 'sine', 52); ton(82.5, 3.2, 0.035, 0, 'triangle', 78); },
        fisilti: () => gurultuSes(1.4, 0.07, 3200, 0),
        sigrama: () => { gurultuSes(0.35, 0.55, 900); ton(110, 0.6, 0.2, 0, 'sawtooth', 50); ton(880, 0.25, 0.06, 0, 'square', 440); },
        hazine: () => { [784, 988, 1175, 1568].forEach((f, i) => ton(f, 0.28, 0.07, i * 0.07, 'triangle')); ton(2093, 0.5, 0.04, 0.3, 'sine'); gurultuSes(0.25, 0.12, 5000, 0.28); }
    };

    /* ================================================================ 3B temel */
    function webglVar() {
        try { if (window.__h3Zorla3B) return true; if (sessionStorage.getItem('dag_h3_2b') === '1' || localStorage.getItem('dag_h3_2b_kalici') === '1') return false; } catch (e) { }
        try { const c = document.createElement('canvas'), gl = window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')); if (!gl) return false; const d = gl.getExtension('WEBGL_debug_renderer_info'), ad = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(ad); } catch (e) { return false; }
    }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : (typeof dagskEkYukle === 'function' ? dagskEkYukle('vendor/three-r128.min.js') : Promise.reject()); }
    let G3 = null, PARLA = null, GOLGE = null;
    function sahne3Kapat() {
        if (!G3) return; try { cancelAnimationFrame(G3.raf); } catch (e) { } try { G3.ro && G3.ro.disconnect(); } catch (e) { }
        try { temizle(G3.S); } catch (e) { }
        try { G3.R.dispose(); G3.R.forceContextLoss && G3.R.forceContextLoss(); } catch (e) { } try { G3.R.domElement.remove(); } catch (e) { } G3 = null;
    }
    function temizle(o) { o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => { if (m.map && m.map !== PARLA && m.map !== GOLGE) m.map.dispose(); m.dispose(); }); }); }
    function radyalDoku(ic, dis) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, ic); g.addColorStop(0.4, ic.replace(/[\d.]+\)$/, (m) => (parseFloat(m) * 0.45) + ')')); g.addColorStop(1, dis); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); }
    function sahne3Kur(tid, kap) {
        const T = THREE, R = new T.WebGLRenderer({ antialias: true });
        R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); R.domElement.className = 'z3-tuval';
        R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.15;
        kap.insertBefore(R.domElement, kap.firstChild);
        const S = new T.Scene(), cam = new T.PerspectiveCamera(50, 16 / 9, 0.1, 400);
        const hemi = new T.HemisphereLight(0x7a8cff, 0x1a1410, 0.6); S.add(hemi);
        const ay = new T.DirectionalLight(0xc8d4ff, 0.85); ay.position.set(-20, 30, 12); S.add(ay);
        if (!PARLA) PARLA = radyalDoku('rgba(255,255,255,1)', 'rgba(255,255,255,0)');
        if (!GOLGE) GOLGE = radyalDoku('rgba(0,0,0,0.75)', 'rgba(0,0,0,0)');
        G3 = { hemi: hemi, ayIsik: ay, tid: tid, R: R, S: S, cam: cam, kap: kap, an: [], t: 0, kareSure: [], olcuBitti: false, zm: {}, cocuklar: {}, camP: new T.Vector3(0, 6, 10), camH: new T.Vector3(0, 6, 10), odak: new T.Vector3(0, 1, -8), bak: new T.Vector3(0, 1, -8), alevler: [], isiklar: [], toz: null, dunya: null };
        boyut();
        if (window.ResizeObserver) { G3.ro = new ResizeObserver(boyut); G3.ro.observe(kap); }
        return G3;
    }
    function boyut() { if (!G3) return; const w = G3.kap.clientWidth || 800, h = G3.kap.clientHeight || 450; G3.R.setSize(w, h, false); G3.cam.aspect = w / h; G3.cam.fov = w / h < 1 ? 62 : 50; G3.cam.updateProjectionMatrix(); kameraYerlestir(G3.tid, false); }
    const dik = () => !!(G3 && G3.cam.aspect < 1.1);
    function mat(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85, metalness: 0.03 }, o || {})); }
    const parlak = (c) => new THREE.MeshBasicMaterial({ color: c });
    function kutu(w, h, d, m) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
    function yer(m, x, y, z) { m.position.set(x, y, z); return m; }
    function parlama(rk, boy, op) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PARLA, color: rk, transparent: true, opacity: op == null ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(boy, boy, 1); return s; }
    function golge(boy) { const m = new THREE.Mesh(new THREE.PlaneGeometry(boy, boy), new THREE.MeshBasicMaterial({ map: GOLGE, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.03; return m; }
    function etiket(metin, rk, boy) {
        const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
        x.font = '900 34px Nunito, Inter, system-ui, sans-serif'; const w = Math.min(506, x.measureText(metin).width + 28);
        x.fillStyle = 'rgba(5,8,18,.75)'; x.beginPath(); if (x.roundRect) x.roundRect((512 - w) / 2, 8, w, 48, 24); else x.rect((512 - w) / 2, 8, w, 48); x.fill();
        x.fillStyle = rk || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(metin, 256, 33);
        const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false }));
        s.scale.set((boy || 2) * 2, (boy || 2) / 4, 1); s.renderOrder = 20; return s;
    }
    function emojiSp(t, boy) {
        const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, 64, 72);
        const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding;
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false })); s.scale.set(boy || 1, boy || 1, 1); s.renderOrder = 15; return s;
    }
    function gurultuDoku(w, h, taban, cesit, cizgi) {
        const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
        x.fillStyle = taban; x.fillRect(0, 0, w, h);
        for (let i = 0; i < w * h / 6; i++) { const v = Math.random(); x.fillStyle = 'rgba(' + (v > 0.5 ? '255,255,255' : '0,0,0') + ',' + (Math.random() * cesit) + ')'; x.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2); }
        if (cizgi) cizgi(x, w, h);
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t;
    }
    function an(sure, fn, bit, gec) { if (G3) G3.an.push({ t: -(gec || 0), sure: sure, fn: fn, bit: bit }); else { fn(1); if (bit) bit(); } }
    const kolay = (p) => p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    function kivilcim(pos, rk, adet, hiz) {
        if (!G3 || azHareket() || !G3.dunya) return; const D = G3.dunya, h = hiz || 5;
        for (let k = 0; k < (adet || 10); k++) { const p = parlama(rk, 0.5 + Math.random() * 0.5); p.position.copy(pos); D.add(p); const v = new THREE.Vector3((Math.random() - 0.5) * h, Math.random() * h + 1, (Math.random() - 0.5) * h);
            an(0.7 + Math.random() * 0.3, (q) => { p.position.addScaledVector(v, 0.016); v.y -= 0.14; p.material.opacity = 1 - q; }, () => { D.remove(p); p.material.dispose(); }); }
    }

    // ---- gökyüzü + sis + toz
    function gokKur(D, ust, alt, ufuk) {
        const T = THREE, c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, ust); g.addColorStop(0.62, alt); g.addColorStop(0.8, ufuk); g.addColorStop(1, alt); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
        const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
        const kubbe = new T.Mesh(new T.SphereGeometry(180, 24, 16), new T.MeshBasicMaterial({ map: tx, side: T.BackSide, fog: false, depthWrite: false })); D.add(kubbe);
        const ay = new T.Mesh(new T.SphereGeometry(5, 24, 16), new T.MeshBasicMaterial({ color: 0xfff6dc, fog: false })); ay.position.set(-55, 48, -120); D.add(ay);
        const h1 = parlama(0xfff0c0, 40, 0.55); h1.material.fog = false; h1.position.copy(ay.position); D.add(h1);
        const h2 = parlama(0x8fa8ff, 110, 0.18); h2.material.fog = false; h2.position.copy(ay.position); D.add(h2);
        const yg = new T.BufferGeometry(), p = [];
        for (let k = 0; k < 450; k++) { const t = Math.random() * Math.PI * 2, f = Math.random() * 0.5 + 0.12; p.push(Math.cos(t) * 160 * Math.cos(f), Math.sin(f) * 160, Math.sin(t) * 160 * Math.cos(f)); }
        yg.setAttribute('position', new T.Float32BufferAttribute(p, 3));
        D.add(new T.Points(yg, new T.PointsMaterial({ color: 0xffffff, size: 1.4, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.75 })));
        // alçak sis katmanı
        const sc = document.createElement('canvas'); sc.width = sc.height = 256; const sx = sc.getContext('2d');
        for (let k = 0; k < 60; k++) { const cx = Math.random() * 256, cy = Math.random() * 256, r = 20 + Math.random() * 50, gg = sx.createRadialGradient(cx, cy, 0, cx, cy, r); gg.addColorStop(0, 'rgba(200,215,255,.22)'); gg.addColorStop(1, 'rgba(200,215,255,0)'); sx.fillStyle = gg; sx.fillRect(0, 0, 256, 256); }
        const st = new T.CanvasTexture(sc); st.wrapS = st.wrapT = T.RepeatWrapping; st.repeat.set(3, 3);
        const sis = new T.Mesh(new T.PlaneGeometry(120, 120), new T.MeshBasicMaterial({ map: st, transparent: true, opacity: 0.55, depthWrite: false })); sis.rotation.x = -Math.PI / 2; sis.position.set(0, 0.6, -20); D.add(sis); G3.sis = sis;
        // havada süzülen kül
        const tg = new T.BufferGeometry(), tp = []; for (let k = 0; k < 160; k++) tp.push((Math.random() - 0.5) * 40, Math.random() * 10, -Math.random() * 40 + 6);
        tg.setAttribute('position', new T.Float32BufferAttribute(tp, 3));
        G3.toz = new T.Points(tg, new T.PointsMaterial({ color: 0xffc89a, size: 0.07, transparent: true, opacity: 0.6, depthWrite: false })); D.add(G3.toz);
    }
    function alevYap(D, x, y, z, guc) { // meşale/varil ateşi: titreyen ışık + parlama
        const T = THREE, g = new T.Group(); g.position.set(x, y, z);
        const a1 = parlama(0xff7a1a, 1.4 * (guc || 1)), a2 = parlama(0xffd27a, 0.8 * (guc || 1)); a2.position.y = 0.15; g.add(a1); g.add(a2);
        D.add(g); G3.alevler.push({ g: g, a1: a1, a2: a2, f: Math.random() * 9 });
        if (G3.isiklar.length < 4) { const l = new T.PointLight(0xff8a3a, 1.4 * (guc || 1), 14, 1.6); l.position.set(x, y + 0.4, z); D.add(l); G3.isiklar.push({ l: l, f: Math.random() * 9, taban: 1.4 * (guc || 1) }); }
        return g;
    }

    // ---- zombi
    const TEN = [0x8fae7a, 0x7d9b6a, 0x9bb08a, 0x6f8a63, 0xa3a98a, 0x86a39a];
    const GOMLEK = [0x6b2f2f, 0x2f3f6b, 0x4f3f6b, 0x6b5a2f, 0x2f6b5a, 0x4a4a4a, 0x7a4a2a];
    const PANT = [0x2a2d3a, 0x3a2f25, 0x223344, 0x30302a];
    function zombiYap(tip, tohum) {
        const T = THREE, r = (k) => { const v = Math.sin((tohum + 1) * 9301 + k * 49297) * 233280; return v - Math.floor(v); };
        const ten = TEN[Math.floor(r(1) * TEN.length)], gm = GOMLEK[Math.floor(r(2) * GOMLEK.length)], pm = PANT[Math.floor(r(3) * PANT.length)];
        const g = new T.Group(), piv = new T.Group(); g.add(piv);
        const tenM = mat(ten, { roughness: 0.9 }), gomM = mat(gm), panM = mat(pm), koyu = mat(0x1a1a1f);
        const bacak = [-1, 1].map((y) => { const b = new T.Group(); b.position.set(0.15 * y, 0.78, 0); b.add(yer(kutu(0.21, 0.7, 0.23, panM), 0, -0.36, 0)); b.add(yer(kutu(0.24, 0.12, 0.34, koyu), 0, -0.74, 0.05)); piv.add(b); return b; });
        const govde = new T.Group(); govde.position.y = 0.8; govde.rotation.x = 0.28; piv.add(govde);
        govde.add(yer(kutu(0.64, 0.72, 0.38, gomM), 0, 0.36, 0));
        for (let k = 0; k < 4; k++) { const p = kutu(0.12 + r(10 + k) * 0.1, 0.12 + r(20 + k) * 0.12, 0.05, gomM); p.position.set(-0.25 + k * 0.17, -0.04, 0.17); p.rotation.z = (r(30 + k) - 0.5) * 0.6; govde.add(p); }
        if (r(4) < 0.5) { const yara = kutu(0.18, 0.16, 0.02, mat(0x5a1a1a, { roughness: 0.4 })); yara.position.set(0.12, 0.42, 0.2); govde.add(yara); }
        if (r(5) < 0.3) govde.add(yer(kutu(0.08, 0.4, 0.02, mat(0x8a1a1a)), 0, 0.42, 0.2));
        const bas = new T.Group(); bas.position.set(0, 0.86, 0.06); bas.rotation.z = (r(6) - 0.5) * 0.5; govde.add(bas);
        const kafa = new T.Mesh(new T.SphereGeometry(0.25, 14, 12), tenM); kafa.scale.set(1, 1.12, 1); kafa.position.y = 0.16; bas.add(kafa);
        bas.add(yer(kutu(0.3, 0.1, 0.18, tenM), 0, -0.04, 0.1));
        bas.add(yer(kutu(0.18, 0.04, 0.02, mat(0x2a0a0a)), 0, 0.0, 0.2));
        const gozRenk = tip === 't' ? 0xff4030 : tip === 'k' ? 0xffa020 : 0xd8ff5a;
        [-0.09, 0.09].forEach((x) => { const e = new T.Mesh(new T.SphereGeometry(0.045, 8, 6), parlak(gozRenk)); e.position.set(x, 0.18, 0.22); bas.add(e); const p = parlama(gozRenk, 0.32, 0.8); p.position.set(x, 0.18, 0.25); bas.add(p); });
        const sac = r(7);
        if (sac < 0.35) { const s = kutu(0.46, 0.12, 0.46, mat(0x1e1a16)); s.position.y = 0.38; bas.add(s); [0, 1, 2].forEach((k) => bas.add(yer(kutu(0.07, 0.14, 0.07, mat(0x1e1a16)), -0.15 + k * 0.15, 0.46, -0.08))); }
        else if (sac < 0.55) { const sp = new T.Mesh(new T.CylinderGeometry(0.27, 0.27, 0.14, 14), mat(0x3a5a8a)); sp.position.y = 0.38; bas.add(sp); bas.add(yer(kutu(0.34, 0.03, 0.2, mat(0x3a5a8a)), 0, 0.32, 0.22)); }
        const kollar = [-1, 1].map((y) => { const k = new T.Group(); k.position.set(0.39 * y, 0.62, 0.02); k.add(yer(kutu(0.15, 0.15, 0.62, gomM), 0, 0, 0.26)); k.add(yer(kutu(0.13, 0.13, 0.2, tenM), 0, -0.02, 0.62)); k.rotation.x = -0.2 + r(8 + y) * 0.25; piv.add(k); govde.add(k); return k; });
        if (tip === 't') {
            const zm = mat(0x6a6f78, { metalness: 0.6, roughness: 0.4 });
            govde.add(yer(kutu(0.74, 0.5, 0.46, zm), 0, 0.42, 0)); [-1, 1].forEach((y) => govde.add(yer(kutu(0.3, 0.16, 0.42, zm), 0.42 * y, 0.74, 0)));
            const kask = new T.Mesh(new T.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), zm); kask.position.y = 0.2; bas.add(kask);
        }
        if (tip === 'k') { const b = new T.Mesh(new T.CylinderGeometry(0.262, 0.262, 0.07, 14), mat(0xff3b30, { emissive: 0xff2010, emissiveIntensity: 0.6 })); b.position.y = 0.26; bas.add(b); govde.rotation.x = 0.45; }
        const gl = golge(1.3); g.add(gl);
        const s = (tip === 't' ? 1.35 : tip === 'k' ? 0.95 : 1) * 1.12;
        g.scale.setScalar(s);
        g.userData = { piv: piv, bacak: bacak, kollar: kollar, bas: bas, govde: govde, faz: r(9) * 9, s: s, yurUntil: 0, olu: false, tip: tip };
        return g;
    }
    function zombiAnim(z, t) {
        const u = z.userData; if (u.olu || u.uyku) return;
        const yur = t < u.yurUntil, h = yur ? 7 : 1.6, a = yur ? 0.55 : 0.06;
        u.bacak[0].rotation.x = Math.sin(t * h + u.faz) * a; u.bacak[1].rotation.x = -Math.sin(t * h + u.faz) * a;
        u.kollar[0].rotation.x = -0.15 + Math.sin(t * 2.2 + u.faz) * 0.18; u.kollar[1].rotation.x = -0.15 - Math.sin(t * 2.4 + u.faz) * 0.18;
        u.bas.rotation.y = Math.sin(t * 0.9 + u.faz) * 0.35; u.piv.rotation.z = Math.sin(t * (yur ? 3.5 : 1.1) + u.faz) * (yur ? 0.12 : 0.05);
        u.piv.position.y = yur ? Math.abs(Math.sin(t * h + u.faz)) * 0.06 : 0;
    }
    function zombiOl(z, renkHex) {
        if (!z || z.userData.olu) return; z.userData.olu = true; const D = G3 && G3.dunya; if (!D) return;
        const u = z.userData, y0 = z.position.y;
        kivilcim(z.position.clone().setY(1.2 * u.s), renkHex || 0x9be15d, 14, 5);
        an(0.45, (p) => { u.piv.rotation.x = -kolay(p) * Math.PI / 2; z.position.y = y0 - p * 0.1; }, () => {
            an(0.7, (p) => { z.scale.setScalar(u.s * (1 - p) + 0.001); }, () => { if (G3 && G3.dunya) G3.dunya.remove(z); temizle(z); });
        });
    }
    function zombiItil(z) { if (!z) return; const u = z.userData; an(0.35, (p) => { u.piv.rotation.x = -Math.sin(Math.PI * p) * 0.6; }, () => { u.piv.rotation.x = 0; }); }

    // ---- çocuk (okçu)
    function cocukYap(rkCss, ad, etiketli) {
        const T = THREE, rk = new T.Color(rkCss).getHex(), g = new T.Group(), piv = new T.Group(); g.add(piv);
        const gv = mat(rk, { emissive: rk, emissiveIntensity: 0.25 }), koyu = mat(0x22263a), ten = mat(0xf0c9a0);
        [-1, 1].forEach((y) => piv.add(yer(kutu(0.16, 0.44, 0.17, koyu), 0.09 * y, 0.22, 0)));
        piv.add(yer(kutu(0.42, 0.48, 0.26, gv), 0, 0.68, 0));
        const bas = new T.Mesh(new T.SphereGeometry(0.19, 12, 10), ten); bas.position.y = 1.08; piv.add(bas);
        const sac = new T.Mesh(new T.SphereGeometry(0.2, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2a1d14)); sac.position.y = 1.1; piv.add(sac);
        const yay = new T.Mesh(new T.TorusGeometry(0.42, 0.025, 6, 18, Math.PI), mat(0x8a5a2a)); yay.rotation.z = -Math.PI / 2; yay.position.set(-0.3, 0.8, 0.15); piv.add(yay);
        const ip = kutu(0.01, 0.84, 0.01, parlak(0xeeeeee)); ip.position.set(-0.3, 0.8, 0.15); piv.add(ip);
        g.add(golge(0.8));
        if (etiketli) { const e = etiket(ad, rkCss, 1.4); e.position.y = 1.75; g.add(e); g.userData.et = e; }
        g.userData = Object.assign(g.userData || {}, { piv: piv, yay: yay, faz: Math.random() * 6 });
        return g;
    }
    function okYap() {
        const T = THREE, a = new T.Group();
        const govde = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 1.2, 6), mat(0xd9c29a)); govde.geometry.rotateX(Math.PI / 2); a.add(govde);
        const uc = new T.Mesh(new T.ConeGeometry(0.07, 0.22, 6), mat(0xe8eef5, { metalness: 0.8, roughness: 0.3 })); uc.geometry.rotateX(Math.PI / 2); uc.position.z = 0.7; a.add(uc);
        [0, 1, 2].forEach((k) => { const t = kutu(0.02, 0.12, 0.22, parlak(k ? 0xffd23f : 0xff4d4d)); t.position.z = -0.55; t.rotation.z = k * Math.PI / 3; a.add(t); });
        const iz = parlama(0xffe7a0, 0.6, 0.7); iz.position.z = -0.4; a.add(iz);
        return a;
    }
    function okAt(bas, hed, renkHex, gec, bit) {
        if (!G3 || !G3.dunya) { if (bit) bit(); return; }
        const a = okYap(); a.visible = false; G3.dunya.add(a);
        SES.ok(gec);
        an(0.38, (p) => { a.visible = true; a.position.lerpVectors(bas, hed, p); a.position.y += Math.sin(Math.PI * p) * 0.9; const s = a.position.clone().add(new THREE.Vector3(hed.x - bas.x, (hed.y - bas.y) + Math.cos(Math.PI * p) * 2.4, hed.z - bas.z)); a.lookAt(s); }, () => {
            if (G3 && G3.dunya) G3.dunya.remove(a); temizle(a); if (renkHex) kivilcim(hed, renkHex, 8, 3); if (bit) bit();
        }, gec);
    }

    /* ================================================================ sahneler */
    function sahneOyunKur(tid) {
        if (!G3) return; const T = THREE, st = durum(tid);
        if (G3.dunya) { G3.S.remove(G3.dunya); temizle(G3.dunya); }
        G3.dunya = new T.Group(); G3.S.add(G3.dunya); G3.zm = {}; G3.cocuklar = {}; G3.an = []; G3.alevler = []; G3.isiklar = []; G3.ev3 = null; G3.ekip = null; G3.atici = null;
        G3.imza = imzaOf(tid, st);
        if (tid === 'otobus') otobusKur(st); else if (tid === 'siginak') siginakKur(st); else kaleKur(st);
        zombileriEsitle(tid, true);
        kameraYerlestir(tid, true);
    }
    const imzaOf = (tid, st) => atabilenler().map(kimlik).join(',') + '#' + (tid === 'siginak' ? st.sokak + '|' + (st.harita || 'mahalle') + '|' + ((yuvaOf(st) || {}).p || []).join('.') + '|' + ((yuvaOf(st) || {}).bayrak || 0) : '');

    // ---- A sahnesi
    function otobusKur(st) {
        const T = THREE, D = G3.dunya;
        G3.S.background = new T.Color(0x0a1024); G3.S.fog = new T.FogExp2(0x0c1430, 0.03);
        gokKur(D, '#03050f', '#141c3e', '#3a2a4a');
        const asfalt = gurultuDoku(256, 256, '#24283a', 0.12, (x, w, h) => { x.fillStyle = 'rgba(0,0,0,.25)'; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(Math.random() * w, Math.random() * h); for (let q = 0; q < 5; q++) x.lineTo(Math.random() * w, Math.random() * h); x.lineWidth = 1; x.strokeStyle = 'rgba(0,0,0,.35)'; x.stroke(); } });
        asfalt.repeat.set(2, 30);
        const yol = new T.Mesh(new T.PlaneGeometry(9, 240), mat(0xffffff, { map: asfalt, roughness: 0.95 })); yol.rotation.x = -Math.PI / 2; yol.position.set(0, 0.01, -60); D.add(yol); G3.asfalt = asfalt;
        const kaldirim = gurultuDoku(128, 128, '#3a3f4e', 0.15, (x) => { x.strokeStyle = 'rgba(0,0,0,.4)'; for (let k = 0; k <= 128; k += 32) { x.beginPath(); x.moveTo(0, k); x.lineTo(128, k); x.stroke(); x.beginPath(); x.moveTo(k, 0); x.lineTo(k, 128); x.stroke(); } });
        kaldirim.repeat.set(2, 60);
        [-1, 1].forEach((y) => { const k = new T.Mesh(new T.BoxGeometry(3.2, 0.25, 240), mat(0xffffff, { map: kaldirim })); k.position.set(6.1 * y, 0.12, -60); D.add(k); });
        G3.dekor = [];
        const serit = mat(0xf0e6b8, { emissive: 0x403a20 });
        for (let z = 12; z > -100; z -= 5) { const c = kutu(0.16, 0.02, 2.2, serit); c.position.set(0, 0.03, z); D.add(c); G3.dekor.push(c); }
        const pencereler = [];
        for (let z = 8; z > -100; z -= 9) [-1, 1].forEach((y) => {
            const w = 5 + Math.random() * 2, h = 6 + Math.random() * 12, d = 7 + Math.random() * 1.5, x = (10.5 + w / 2) * y;
            const b = new T.Group(); b.position.set(x, 0, z);
            b.add(yer(kutu(w, h, d, mat(sec([0x262f45, 0x2c2a3d, 0x23303a, 0x302a2a, 0x2a2f2f]))), 0, h / 2, 0));
            b.add(yer(kutu(w + 0.3, 0.3, d + 0.3, mat(0x15171f)), 0, h, 0));
            for (let yy = 1.6; yy < h - 0.8; yy += 1.7) for (let zz = -d / 2 + 0.9; zz < d / 2 - 0.5; zz += 1.4) if (Math.random() < 0.6) pencereler.push({ b: b, p: [-y * (w / 2 + 0.02), yy, zz], yan: Math.random() < 0.22 });
            if (Math.random() < 0.35) { const tb = yer(kutu(w * 0.6, 0.9, 0.12, mat(0x111111, { emissive: sec([0xff3060, 0x30d0ff, 0xffb020]), emissiveIntensity: 0.9 })), -y * (w / 2 + 0.08), 3.2, 0); tb.rotation.y = Math.PI / 2; b.add(tb); }
            D.add(b); G3.dekor.push(b);
        });
        const pm = new T.MeshBasicMaterial({ color: 0xffd27a }), pk = new T.MeshBasicMaterial({ color: 0x2a3350 });
        pencereler.forEach((w) => { const m = new T.Mesh(new T.PlaneGeometry(0.75, 0.95), w.yan ? pm : pk); m.position.set(w.p[0], w.p[1], w.p[2]); m.rotation.y = w.p[0] > 0 ? Math.PI / 2 : -Math.PI / 2; w.b.add(m); });
        for (let z = 4; z > -100; z -= 18) [-1, 1].forEach((y) => {
            const g = new T.Group(); g.position.set(5.4 * y, 0, z);
            g.add(yer(new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 4.2, 8), mat(0x3a4050, { metalness: 0.5 })), 0, 2.1, 0));
            g.add(yer(kutu(1.1, 0.08, 0.08, mat(0x3a4050)), -0.5 * y, 4.15, 0));
            g.add(yer(kutu(0.4, 0.12, 0.3, parlak(0xffe7a8)), -0.95 * y, 4.05, 0));
            const p = parlama(0xffd890, 3.2, 0.55); p.position.set(-0.95 * y, 4, 0); g.add(p);
            D.add(g); G3.dekor.push(g);
        });
        // terk edilmiş arabalar + yanan varil
        for (let k = 0; k < 7; k++) { const y = k % 2 ? 1 : -1, z = -6 - k * 13 - Math.random() * 5, a = new T.Group(); a.position.set(3.4 * y, 0, z); a.rotation.y = (Math.random() - 0.5) * 0.7;
            const rk = sec([0x7a2a2a, 0x2a4a7a, 0x5a5a5a, 0x2a5a3a]); a.add(yer(kutu(1.7, 0.6, 3.4, mat(rk, { metalness: 0.4, roughness: 0.5 })), 0, 0.55, 0)); a.add(yer(kutu(1.5, 0.5, 1.8, mat(0x1a2030, { metalness: 0.6, roughness: 0.2 })), 0, 1.05, -0.2));
            [[-0.85, 1.1], [0.85, 1.1], [-0.85, -1.1], [0.85, -1.1]].forEach(([x, zz]) => { const t = new T.Mesh(new T.CylinderGeometry(0.32, 0.32, 0.25, 12), mat(0x111111)); t.rotation.z = Math.PI / 2; t.position.set(x, 0.32, zz); a.add(t); });
            a.add(golge(4)); D.add(a); G3.dekor.push(a); }
        [-8, -30].forEach((z, k) => { const v = new T.Group(); v.position.set(k ? 4.6 : -4.6, 0, z); v.add(yer(new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.9, 12), mat(0x5a3a2a, { metalness: 0.5 })), 0, 0.45, 0)); D.add(v); G3.dekor.push(v); alevYap(v, 0, 1.15, 0, 1); });
        // otobüs
        const bus = new T.Group(), sari = mat(0xf2b100, { roughness: 0.55, metalness: 0.15 }), siyah = mat(0x15161c), cam = mat(0x0d1828, { metalness: 0.6, roughness: 0.15, emissive: 0x0a1426 });
        bus.add(yer(kutu(2.5, 1.9, 5.6, sari), 0, 1.35, 0));
        bus.add(yer(kutu(2.4, 0.3, 5.4, mat(0xe0a000)), 0, 2.42, 0));
        [-1, 1].forEach((y) => { bus.add(yer(kutu(0.04, 0.12, 5.6, siyah), 1.26 * y, 0.95, 0)); bus.add(yer(kutu(0.04, 0.12, 5.6, siyah), 1.26 * y, 1.25, 0)); bus.add(yer(kutu(0.05, 0.62, 4.5, cam), 1.26 * y, 1.9, 0.25)); });
        bus.add(yer(kutu(2.1, 0.75, 0.05, cam), 0, 1.85, -2.82)); bus.add(yer(kutu(2.6, 0.35, 0.3, siyah), 0, 0.55, -2.85));
        bus.add(yer(kutu(2.0, 0.6, 0.05, cam), 0, 1.9, 2.82));
        const yazi = etiket('DAĞ S.K. · KAÇIŞ', '#1a1a1a', 2.2); yazi.material.depthTest = true; yazi.position.set(0, 2.62, -2.9); bus.add(yazi);
        [[-1.15, -1.8], [1.15, -1.8], [-1.15, 1.9], [1.15, 1.9]].forEach(([x, z]) => { const w = new T.Mesh(new T.CylinderGeometry(0.46, 0.46, 0.32, 16), siyah); w.rotation.z = Math.PI / 2; w.position.set(x, 0.46, z); bus.add(w); const jt = yer(new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 0.34, 10), mat(0x9aa0aa, { metalness: 0.8 })), x, 0.46, z); jt.rotation.z = Math.PI / 2; bus.add(jt); });
        [-0.85, 0.85].forEach((x) => { bus.add(yer(kutu(0.38, 0.24, 0.06, parlak(0xffffdd)), x, 0.95, -2.86)); const p = parlama(0xfff2c0, 2.4, 0.9); p.position.set(x, 0.95, -3); bus.add(p); });
        [-0.9, 0.9].forEach((x) => { bus.add(yer(kutu(0.25, 0.2, 0.06, parlak(0xff2a2a)), x, 0.9, 2.86)); });
        const far = new T.SpotLight(0xfff0c8, 3.2, 40, 0.5, 0.6, 1.2); far.position.set(0, 1.2, -2.8); far.target.position.set(0, 0, -16); bus.add(far); bus.add(far.target);
        const huzme = new T.Mesh(new T.ConeGeometry(3.2, 14, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0.07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
        huzme.rotation.x = -Math.PI / 2 - 0.08; huzme.position.set(0, 0.9, -9.8); bus.add(huzme);
        // pencerelerde sınıf
        const l = atabilenler(), yolcu = [];
        l.slice(0, 24).forEach((s, i) => { const y = i % 2 ? 1 : -1, j = Math.floor(i / 2), z = -1.7 + (j % 6) * 0.75, kat = j >= 6 ? 0.18 : 0;
            const rk = new T.Color(renk('otobus', liste().indexOf(s))).getHex(), h = new T.Mesh(new T.SphereGeometry(0.15, 10, 8), mat(0xf0c9a0)); h.position.set(1.08 * y, 1.95 + kat, z); bus.add(h);
            bus.add(yer(kutu(0.18, 0.26, 0.28, mat(rk, { emissive: rk, emissiveIntensity: 0.3 })), 1.08 * y, 1.68 + kat, z)); yolcu.push(h); });
        G3.yolcu = yolcu;
        const atici = cocukYap('#ffd23f', '', false); atici.position.set(-0.75, 2.57, -1.9); atici.rotation.y = Math.PI; atici.scale.setScalar(0.85); bus.add(atici); G3.atici = atici;
        const atEt = etiket('', '#ffd23f', 1.3); atEt.position.set(-0.75, 4.1, -1.9); bus.add(atEt); G3.aticiEt = atEt; G3.aticiAd = null;
        bus.add(golge(7)); bus.position.set(0, 0, 2.4); D.add(bus); G3.bus = bus;
    }
    function aticiGuncelle(tid) {
        if (!G3 || !G3.atici) return; const s = aktifSporcu();
        const ad = s ? ilkAd(s.ad) : ''; if (G3.aticiAd === ad) return; G3.aticiAd = ad;
        const rk = s ? renk(tid, liste().indexOf(s)) : '#ffd23f';
        const yeni = etiket(ad ? '🏹 ' + ad : '', rk, 1.5); const eski = G3.aticiEt; yeni.position.copy(eski.position); eski.parent.add(yeni); eski.parent.remove(eski); temizle(eski); G3.aticiEt = yeni;
        G3.atici.children[0].children.forEach((m) => { if (m.material && m.material.emissive && m.geometry && m.geometry.parameters && m.geometry.parameters.width === 0.42) { m.material.color.set(rk); m.material.emissive.set(rk); } });
    }
    // ---- B sahnesi
    const EKIP_Z = -3.9, SAV_EKIP = -10.6, evOnu = (i) => (EV_X[i] || 0) - 3.75; // ekip evin solunda durur, odalar açıkta kalır
    const EV_X = [-7.5, -3, 1.5, 6, 10.5], EV_RENK = [0x5a4a48, 0x4a5568, 0x5b5140, 0x46504a];
    function siginakKur(st) {
        const T = THREE, D = G3.dunya, H = haritaOf(st), hk = !st.harita || st.harita === 'yuva' ? 'mahalle' : st.harita; G3.harita = hk; G3.ic = null; G3.savZ = {};
        G3.S.background = new T.Color(0x0a1020); G3.S.fog = new T.FogExp2(hk === 'orman' ? 0x0a160e : hk === 'panayir' ? 0x140c1c : 0x0d1426, H.sis);
        gokKur(D, H.gok[0], H.gok[1], H.gok[2]);
        const cim = gurultuDoku(256, 256, H.zemin, 0.18); cim.repeat.set(20, 20);
        const zem = new T.Mesh(new T.PlaneGeometry(120, 120), mat(0xffffff, { map: cim })); zem.rotation.x = -Math.PI / 2; zem.position.z = -20; D.add(zem);
        const asfalt = gurultuDoku(256, 256, '#25293a', 0.12); asfalt.repeat.set(16, 1);
        const yol = new T.Mesh(new T.PlaneGeometry(80, 4.2), mat(0xffffff, { map: asfalt })); yol.rotation.x = -Math.PI / 2; yol.position.set(0, 0.02, -1.2); D.add(yol);
        const kald = new T.Mesh(new T.PlaneGeometry(80, 1.2), mat(0x3e4352)); kald.rotation.x = -Math.PI / 2; kald.position.set(0, 0.025, -3.9); D.add(kald);
        korkuKur(st, hk);
        // arka sıradaki silüet evler + ağaçlar
        if (hk !== 'orman') for (let x = -30; x < 34; x += 6.5) { const h = 3 + Math.random() * 3; D.add(yer(kutu(5, h, 4, mat(0x161a28)), x, h / 2, -24)); const c = new T.Mesh(new T.ConeGeometry(3.8, 2.2, 4), mat(0x10121c)); c.rotation.y = Math.PI / 4; c.position.set(x, h + 1.1, -24); D.add(c); if (Math.random() < 0.4) D.add(yer(new T.Mesh(new T.PlaneGeometry(0.8, 0.9), parlak(0xffc870)), x + 1, h * 0.6, -21.95)); }
        for (let k = 0; k < 14; k++) { const x = -26 + k * 4.3 + Math.random(), z = -13 - Math.random() * 6, a = new T.Group(); a.position.set(x, 0, z);
            a.add(yer(new T.Mesh(new T.CylinderGeometry(0.12, 0.2, 3, 6), mat(0x2a2018)), 0, 1.5, 0));
            [[0.6, 2.6, 0.3], [-0.5, 2.2, -0.4], [0.1, 3.1, 0]].forEach(([dx, dy, rz]) => { const d = kutu(0.08, 1.4, 0.08, mat(0x2a2018)); d.position.set(dx * 0.5, dy, 0); d.rotation.z = rz * 2; a.add(d); });
            D.add(a); }
        // sığınak
        const sig = new T.Group(); sig.position.set(-13, 0, -6);
        sig.add(yer(kutu(3.6, 2.2, 3.2, mat(0x3c4a3a, { roughness: 1 })), 0, 1.1, 0));
        sig.add(yer(kutu(3.9, 0.3, 3.5, mat(0x2a3428)), 0, 2.3, 0));
        sig.add(yer(kutu(1.1, 1.5, 0.12, mat(0x2a3a2a, { emissive: 0x3aff6a, emissiveIntensity: 0.4 })), 0, 0.75, 1.62));
        for (let k = 0; k < 7; k++) sig.add(yer(kutu(0.7, 0.32, 0.45, mat(0x8a7a52)), -2 + k * 0.62 + (k > 3 ? 0.7 : 0), 0.16 + (k % 2) * 0.32, 2.2));
        const isaret = parlama(0x6aff8a, 3, 0.9); isaret.position.set(0, 2.9, 0.4); sig.add(isaret);
        const yl = new T.PointLight(0x6aff8a, 1.5, 10, 1.6); yl.position.set(0, 2.5, 2.5); sig.add(yl);
        const ik = emojiSp('🛡️', 1.4); ik.position.set(0, 3.7, 0); sig.add(ik); G3.sigIk = ik;
        D.add(sig); G3.sig3 = sig; G3.parca3 = {}; const yv = yuvaOf(st); if (yv) { yv.p.forEach((id) => parcaYap(id)); bayrakYap(yv.bayrak || 0); }
        const icI = new T.PointLight(0xffd9a0, 0, 9, 1.2); D.add(icI); G3.icIsik = icI; // tek ışık, hep sahnede: sayısı değişirse bütün malzemeler yeniden derlenir
        // evler
        G3.ev3 = st.evler.map((e, k) => (hk === 'mahalle' ? evYap : evYapAlt)(e, EV_X[k], hk));
        // ekip: sıradaki + sonraki iki
        G3.ekip = new THREE.Group(); D.add(G3.ekip);
        const fener = new T.SpotLight(0xfff2c8, 2.2, 14, 0.45, 0.6, 1.4); fener.position.set(0, 1.4, 0.2); fener.target.position.set(0, 0.5, -4); G3.ekip.add(fener); G3.ekip.add(fener.target); G3.fener = fener;
        // fener huzmesi (görünür ışık konisi)
        const huz = new T.Mesh(new T.ConeGeometry(1.6, 5, 20, 1, true), new T.MeshBasicMaterial({ color: 0xfff2c8, transparent: true, opacity: 0.07, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }));
        huz.geometry.translate(0, -2.5, 0); huz.rotation.x = Math.PI / 2 - 0.2; huz.position.set(0, 1.4, 0.2); G3.ekip.add(huz); G3.huzme = huz;
        G3.ekipUyeler = [];
        ekipKur('siginak');
        const ex = st.savun ? SAV_EKIP : st.kacti ? -13 : evOnu(st.i); G3.ekip.position.set(ex, 0, st.savun ? -1.9 : EKIP_Z);
        G3.kovaZ = []; icEsitle(st); kovaEsitle(st); savEsitle(st, true);
    }
    // ---- 👻 v535 KORKU KATMANI: yağmur, şimşek, pencerelerde/ağaçlarda gözler, titreyen sokak lambası, uzaktan geçen gölge,
    // karanlık seri (elektrik kesildi), uğultu. Çocuk yaşına uygun: kan yok, ani korku kısa (kırmızı kenar + sarsıntı + çığlık sesi).
    function gozEkle(par, x, y, z, rk) {
        const T = THREE, g = new T.Group(); g.position.set(x, y, z);
        [-0.09, 0.09].forEach((dx) => { const e = new T.Mesh(new T.SphereGeometry(0.04, 8, 6), parlak(rk || 0xffe040)); e.position.x = dx; g.add(e); const p = parlama(rk || 0xffe040, 0.3, 0.9); p.position.set(dx, 0, 0.03); g.add(p); });
        g.visible = false; par.add(g); (G3.gozler = G3.gozler || []).push({ g: g, t: Math.random() * 6, acik: false }); return g;
    }
    function korkuKur(st, hk) {
        const T = THREE, D = G3.dunya; G3.gozler = []; G3.lambalar = []; G3.karanlik = 0; G3.karanlikHedef = st.karanlik ? 1 : 0; G3.simsekT = 4 + Math.random() * 6; G3.sars = 0; G3.gozAc = 0; G3.golgeT = 6 + Math.random() * 6; G3.ugultuT = 8;
        G3.hemiTaban = 0.42; G3.ayTaban = 0.6; if (G3.R) G3.R.toneMappingExposure = 1.05;
        // DOM üst katmanlar (tuvalin hemen üstü, HUD'un altı)
        const tv = G3.R.domElement; (tv.parentNode ? tv.parentNode.querySelectorAll('.z3-vinyet,.z3-simsek') : []).forEach((e) => e.remove());
        tv.insertAdjacentHTML('afterend', '<div class="z3-vinyet"></div><div class="z3-simsek"></div>'); G3.simsekEl = tv.parentNode.querySelector('.z3-simsek');
        // yağmur
        const yg = new T.BufferGeometry(), yp = []; for (let k = 0; k < 900; k++) yp.push((Math.random() - 0.5) * 50, Math.random() * 16, -Math.random() * 30 + 8);
        yg.setAttribute('position', new T.Float32BufferAttribute(yp, 3));
        G3.yagmur = new T.Points(yg, new T.PointsMaterial({ color: 0x9fb4ff, size: 0.06, transparent: true, opacity: hk === 'orman' ? 0.35 : 0.55, depthWrite: false })); D.add(G3.yagmur);
        // uzaktan geçen gölge (siluet zombi)
        const gz = zombiYap('n', 999); gz.scale.setScalar(1.6); gz.position.set(-30, 0, -16); gz.visible = false; gz.traverse((n) => { if (n.material && n.material.color && !n.material.blending) { n.material = n.material.clone(); n.material.color.setHex(0x05060a); if (n.material.emissive) n.material.emissive.setHex(0); } }); D.add(gz); G3.golge = gz; gz.userData.yurUntil = 1e9;
        // haritaya göre ortam
        if (hk === 'mahalle' || hk === 'hastane') {
            [-10, -0.8, 8.2].forEach((x, k) => { // sokak lambası: biri bozuk, titrer
                const l = new T.Group(); l.position.set(x, 0, -4.6);
                l.add(yer(new T.Mesh(new T.CylinderGeometry(0.07, 0.1, 4, 8), mat(0x2a2e38, { metalness: 0.5 })), 0, 2, 0));
                l.add(yer(kutu(0.9, 0.08, 0.08, mat(0x2a2e38)), 0.4, 3.95, 0));
                const b = yer(kutu(0.34, 0.14, 0.24, parlak(0xfff0c0)), 0.8, 3.85, 0); l.add(b);
                const p = parlama(0xffe6a8, 2.6, 0.55); p.position.set(0.8, 3.7, 0); l.add(p);
                const pl = new T.PointLight(0xffe0a0, 0.9, 9, 1.8); pl.position.set(0.8, 3.5, 0.4); l.add(pl);
                D.add(l); G3.lambalar.push({ b: b, p: p, pl: pl, bozuk: k === 1, f: Math.random() * 9 });
            });
            // terk edilmiş araba
            const ar = new T.Group(); ar.position.set(12.5, 0, -1.4); ar.rotation.y = 0.25;
            ar.add(yer(kutu(3.2, 0.7, 1.5, mat(hk === 'hastane' ? 0xe8e8e8 : 0x5a2a28, { roughness: 0.6 })), 0, 0.6, 0));
            ar.add(yer(kutu(1.8, 0.6, 1.4, mat(hk === 'hastane' ? 0xe8e8e8 : 0x4a2422)), -0.2, 1.2, 0));
            ar.add(yer(kutu(1.7, 0.45, 1.42, mat(0x0a0c12, { roughness: 0.2, metalness: 0.6 })), -0.2, 1.22, 0));
            [-1.1, 1.1].forEach((dx) => [-0.75, 0.75].forEach((dz) => { const t = new T.Mesh(new T.CylinderGeometry(0.33, 0.33, 0.22, 12), mat(0x111111)); t.rotation.x = Math.PI / 2; t.position.set(dx, 0.33, dz); ar.add(t); }));
            if (hk === 'hastane') { const r1 = yer(kutu(0.25, 0.14, 0.25, mat(0xff2020, { emissive: 0xff1010, emissiveIntensity: 1 })), -0.2, 1.6, 0); ar.add(r1); const rp = parlama(0xff2020, 2.4, 0.8); rp.position.set(-0.2, 1.65, 0); ar.add(rp); G3.siren = rp; }
            else { const kp = parlama(0xffb040, 1.2, 0.5); kp.position.set(1.65, 0.65, 0.5); ar.add(kp); G3.dortlu = kp; }
            D.add(ar);
        }
        if (hk === 'orman') {
            for (let k = 0; k < 46; k++) { // çam ağaçları, arkada sık
                const x = -32 + Math.random() * 64, z = -10 - Math.random() * 26, h = 4 + Math.random() * 4, a = new T.Group(); a.position.set(x, 0, z);
                a.add(yer(new T.Mesh(new T.CylinderGeometry(0.15, 0.25, h * 0.4, 6), mat(0x22180f)), 0, h * 0.2, 0));
                [0, 1, 2].forEach((j) => a.add(yer(new T.Mesh(new T.ConeGeometry(1.5 - j * 0.35, h * 0.42, 7), mat(0x0e2016 + j * 0x010201, { roughness: 1 })), 0, h * 0.35 + j * h * 0.22, 0)));
                D.add(a); if (k % 4 === 0) gozEkle(D, x + 0.6, 1.4 + Math.random(), z + 1.2, k % 8 ? 0xffe040 : 0xff3020);
            }
            // ateş böcekleri
            const fg = new T.BufferGeometry(), fp = []; for (let k = 0; k < 70; k++) fp.push((Math.random() - 0.5) * 36, 0.5 + Math.random() * 3, -4 - Math.random() * 16);
            fg.setAttribute('position', new T.Float32BufferAttribute(fp, 3)); G3.bocek = new T.Points(fg, new T.PointsMaterial({ color: 0xc8ff6a, size: 0.12, transparent: true, opacity: 0.8, depthWrite: false, blending: T.AdditiveBlending })); D.add(G3.bocek);
        }
        if (hk === 'hastane') { // arkada büyük hastane binası, yanıp sönen pencereler
            const hb = new T.Group(); hb.position.set(2, 0, -26);
            hb.add(yer(kutu(40, 12, 6, mat(0x2e3438, { roughness: 0.95 })), 0, 6, 0));
            G3.floresan = [];
            for (let r = 0; r < 4; r++) for (let c = 0; c < 14; c++) { const on = Math.random() < 0.3, w = yer(new T.Mesh(new T.PlaneGeometry(1.6, 1.3), new T.MeshBasicMaterial({ color: on ? 0xcfe8ff : 0x0b0e12 })), -17.5 + c * 2.7, 2 + r * 2.7, 3.02); hb.add(w); if (on) G3.floresan.push({ m: w, f: Math.random() * 9 }); }
            const hc = new T.Group(); hc.position.set(0, 13.5, 3.1); hc.add(kutu(2.4, 0.7, 0.2, mat(0xff2020, { emissive: 0xff1010, emissiveIntensity: 1.2 }))); hc.add(kutu(0.7, 2.4, 0.2, mat(0xff2020, { emissive: 0xff1010, emissiveIntensity: 1.2 }))); hb.add(hc);
            const hp = parlama(0xff3030, 7, 0.45); hp.position.set(0, 13.5, 3.4); hb.add(hp);
            D.add(hb);
        }
        if (hk === 'panayir') { // dönme dolap + ip ampuller
            const dd = new T.Group(); dd.position.set(4, 9, -24);
            const tek = new T.Group(); dd.add(tek); G3.dolap = tek;
            tek.add(new T.Mesh(new T.TorusGeometry(7, 0.16, 6, 40), mat(0x6a5a7a, { metalness: 0.5 })));
            for (let k = 0; k < 12; k++) { const a = k / 12 * Math.PI * 2, sp = kutu(0.1, 7, 0.1, mat(0x5a4a6a)); sp.position.set(Math.cos(a) * 3.5, Math.sin(a) * 3.5, 0); sp.rotation.z = a - Math.PI / 2; tek.add(sp); const kb = kutu(0.9, 0.8, 0.8, mat([0xb04050, 0x4060b0, 0xc0a030][k % 3])); kb.position.set(Math.cos(a) * 7, Math.sin(a) * 7 - 0.5, 0); tek.add(kb); const am = parlama([0xff6080, 0x60a0ff, 0xffd040][k % 3], 1.2, 0.8); am.position.set(Math.cos(a) * 7, Math.sin(a) * 7, 0.3); tek.add(am); }
            [-1, 1].forEach((y) => { const ay = kutu(0.3, 10, 0.3, mat(0x4a3a5a)); ay.position.set(y * 2.5, -4.5, 0); ay.rotation.z = -y * 0.25; dd.add(ay); });
            D.add(dd);
            G3.ampuller = [];
            for (let k = 0; k < 34; k++) { const x = -16 + k * 1, y = 4.4 - Math.sin((k % 9) / 8 * Math.PI) * 0.6, p = parlama([0xff5050, 0xffd040, 0x50d0ff, 0x70ff70][k % 4], 0.55, 0.9); p.position.set(x, y, -4.6); D.add(p); G3.ampuller.push({ p: p, f: k }); }
        }
        // klasik mahallede arka evlerin pencerelerinde de gözler
        if (hk === 'mahalle') for (let k = 0; k < 5; k++) gozEkle(D, -24 + k * 11 + Math.random() * 3, 2 + Math.random() * 2, -21.8, 0xffe040);
    }
    // alternatif binalar: hastane koğuşu · orman kulübesi · panayır çadırı (malzeme/zombi/sandık düzeni klasik evle aynı)
    function evYapAlt(e, x, hk) {
        const T = THREE, D = G3.dunya, g = new T.Group(); g.position.set(x, 0, -7.2);
        if (hk === 'hastane') {
            g.add(yer(kutu(3.4, 3.3, 3.1, mat(0xc8ccc8, { roughness: 0.9 })), 0, 1.65, 0));
            g.add(yer(kutu(3.6, 0.25, 3.3, mat(0x6a7070)), 0, 3.4, 0));
            g.add(yer(kutu(1.2, 1.7, 0.08, mat(0x40586a, { roughness: 0.3, metalness: 0.4 })), -0.6, 0.85, 1.56));
            const ar = new T.Group(); ar.position.set(0.9, 2.8, 1.58); ar.add(kutu(0.6, 0.18, 0.05, mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0.9 }))); ar.add(kutu(0.18, 0.6, 0.05, mat(0xff2020, { emissive: 0xff0000, emissiveIntensity: 0.9 }))); g.add(ar);
            const pen = new T.Mesh(new T.PlaneGeometry(0.9, 0.7), new T.MeshBasicMaterial({ color: e.tehlike ? 0xff4a3a : 0xcfe8ff })); pen.position.set(0.9, 1.6, 1.57); g.add(pen);
            if (e.tehlike) { const p = parlama(0xff4a3a, 2.2, 0.6); p.position.set(0.9, 1.6, 1.7); g.add(p); g.userData.pen = pen; g.userData.penP = p; } else (G3.floresan = G3.floresan || []).push({ m: pen, f: Math.random() * 9, kucuk: true });
            g.add(yer(kutu(0.7, 0.6, 0.05, mat(0x07080c)), -0.6, 2.4, 1.57)); gozEkle(g, -0.6, 2.4, 1.62, 0xffe040);
            const sedye = new T.Group(); sedye.position.set(1.3, 0, 2.3); sedye.rotation.y = -0.6; sedye.add(yer(kutu(0.6, 0.08, 1.6, mat(0xdddddd)), 0, 0.7, 0)); [-0.25, 0.25].forEach((dx) => [-0.7, 0.7].forEach((dz) => sedye.add(yer(kutu(0.04, 0.7, 0.04, mat(0x888888, { metalness: 0.6 })), dx, 0.35, dz)))); g.add(sedye);
        } else if (hk === 'orman') {
            const ah = mat(0x5a3a22, { roughness: 1 });
            for (let k = 0; k < 7; k++) { const kt = new T.Mesh(new T.CylinderGeometry(0.2, 0.2, 3.3, 8), ah); kt.rotation.z = Math.PI / 2; kt.position.set(0, 0.2 + k * 0.38, 1.45); g.add(kt); }
            g.add(yer(kutu(3.1, 2.6, 2.9, mat(0x4a3020)), 0, 1.3, -0.05));
            const cati = new T.Mesh(new T.ConeGeometry(2.7, 2, 4), mat(0x2a3a22, { roughness: 1 })); cati.rotation.y = Math.PI / 4; cati.position.y = 3.6; g.add(cati);
            g.add(yer(kutu(0.85, 1.5, 0.08, mat(0x2a1a10)), -0.6, 0.75, 1.68));
            const pen = new T.Mesh(new T.PlaneGeometry(0.7, 0.6), new T.MeshBasicMaterial({ color: e.tehlike ? 0xff4a3a : 0xffb050 })); pen.position.set(0.85, 1.6, 1.69); g.add(pen);
            if (e.tehlike) { const p = parlama(0xff4a3a, 2.2, 0.6); p.position.set(0.85, 1.6, 1.8); g.add(p); g.userData.pen = pen; g.userData.penP = p; }
            const fn = parlama(0xffb050, 1.4, 0.7); fn.position.set(-0.6, 1.8, 1.9); g.add(fn);
            gozEkle(g, 1.9, 1.1, 1.2, 0xff3020);
        } else { // panayır çadırı
            const renk = [[0xb02a3a, 0xeee0c8], [0x2a4ab0, 0xeee0c8], [0x7a2ab0, 0xf0d040], [0x2a8a5a, 0xeee0c8]][e.renk || 0];
            for (let k = 0; k < 12; k++) { const p = new T.Mesh(new T.CylinderGeometry(1.75, 1.75, 2.4, 12, 1, true, k / 12 * Math.PI * 2, Math.PI * 2 / 12), mat(renk[k % 2], { side: T.DoubleSide })); p.position.y = 1.2; g.add(p); }
            for (let k = 0; k < 12; k++) { const p = new T.Mesh(new T.ConeGeometry(2.05, 1.6, 12, 1, true, k / 12 * Math.PI * 2, Math.PI * 2 / 12), mat(renk[k % 2], { side: T.DoubleSide })); p.position.y = 3.2; g.add(p); }
            g.add(yer(new T.Mesh(new T.ConeGeometry(0.12, 0.5, 6), mat(0xf0d040, { emissive: 0x806000 })), 0, 4.2, 0));
            g.add(yer(kutu(0.9, 1.6, 0.06, mat(0x0a0608)), 0, 0.8, 1.74));
            const pen = new T.Mesh(new T.PlaneGeometry(0.5, 0.5), new T.MeshBasicMaterial({ color: e.tehlike ? 0xff4a3a : 0xffd27a })); pen.position.set(0, 2.1, 1.76); g.add(pen);
            if (e.tehlike) { const p = parlama(0xff4a3a, 2.2, 0.6); p.position.set(0, 2.1, 1.85); g.add(p); g.userData.pen = pen; g.userData.penP = p; }
            gozEkle(g, 0, 1.1, 1.8, 0xffe040);
        }
        const r = emojiSp(evKalan(e) ? '📦' : '✓', 0.8); r.position.set(0, 4.8, 0); g.add(r); g.userData.rozet = r;
        const zs = [];
        for (let j = 0; j < (e.tehlike ? 2 : 1); j++) { const z = zombiYap('n', Math.floor(x * 10) + j); z.position.set((j ? 1 : -1) * 0.9 + 0.3, 0.12, 2.3 + j * 0.25); z.userData.uyku = true; z.userData.piv.rotation.x = -Math.PI / 2; z.userData.piv.position.y = 0.15; z.rotation.y = 0.6 - j * 1.2; g.add(z); zs.push(z);
            const zz = emojiSp('💤', 0.6); zz.position.set(z.position.x, 0.9, z.position.z); g.add(zz); z.userData.zz = zz; }
        if (e.sandik) g.userData.sandik = sandikYap(g, -1.35, 0, 2.4);
        g.userData.zs = zs; D.add(g); return g;
    }
    function korkuDongu(g, dt, ger) {
        // karanlık seri: ışıklar yumuşakça söner / geri gelir
        g.karanlik += ((g.karanlikHedef || 0) - g.karanlik) * Math.min(1, dt * 2.5);
        const kr = g.karanlik;
        // şimşek
        g.simsekT -= dt; let fl = 0;
        if (g.simsekT <= 0) { g.simsekAn = 0.55; g.simsekT = 14 + Math.random() * 16 - ger * 3; setTimeout(() => SES.gok(), 250 + Math.random() * 500); }
        if (g.simsekAn > 0) { g.simsekAn -= dt; const q = g.simsekAn; fl = q > 0.4 ? 1 : q > 0.3 ? 0.2 : q > 0.2 ? 0.8 : Math.max(0, q * 2); }
        if (g.simsekEl) g.simsekEl.style.opacity = (fl * 0.55).toFixed(3);
        if (g.hemi) g.hemi.intensity = g.hemiTaban * (1 - kr * 0.75) + fl * 2.2;
        if (g.ayIsik) g.ayIsik.intensity = g.ayTaban * (1 - kr * 0.8) + fl * 1.5;
        // fener: gerilimde ve karanlıkta titrer
        if (g.fener) { const tit = (ger >= 1 || kr > 0.5) && Math.random() < 0.06 ? 0.15 : 1; g.fener.intensity = (2.2 + kr * 1.6) * tit; if (g.huzme) g.huzme.material.opacity = (0.06 + kr * 0.08) * tit; }
        // sokak lambaları (bozuk olan sürekli titrer; karanlıkta hepsi söner)
        (g.lambalar || []).forEach((l) => { let v = 1 - kr; if (l.bozuk) v *= (Math.sin(g.t * 17 + l.f) > 0.3 || Math.random() < 0.08) ? 0.1 : 1; l.pl.intensity = 0.9 * v; l.p.material.opacity = 0.55 * v; l.b.material.color.setScalar(0.15 + 0.85 * v); });
        (g.floresan || []).forEach((f) => { const v = (Math.sin(g.t * (f.kucuk ? 9 : 5) + f.f * 3) > -0.6 && Math.random() > 0.04 ? 1 : 0.1) * (1 - kr * 0.9); f.m.material.color.setRGB(0.81 * v + 0.04, 0.9 * v + 0.05, v + 0.07); });
        (g.ampuller || []).forEach((a) => { a.p.material.opacity = (0.5 + 0.4 * Math.sin(g.t * 3 + a.f * 0.7)) * (1 - kr * 0.85); });
        if (g.dolap) g.dolap.rotation.z += dt * 0.08;
        if (g.siren) g.siren.material.opacity = 0.3 + 0.6 * Math.abs(Math.sin(g.t * 5));
        if (g.dortlu) g.dortlu.material.opacity = Math.sin(g.t * 6) > 0 ? 0.7 : 0.05;
        if (g.bocek) { g.bocek.material.opacity = 0.5 + 0.35 * Math.sin(g.t * 2.3); const p = g.bocek.geometry.attributes.position; for (let k = 0; k < p.count; k++) { p.setY(k, p.getY(k) + Math.sin(g.t * 1.7 + k) * dt * 0.3); p.setX(k, p.getX(k) + Math.cos(g.t + k * 1.3) * dt * 0.25); } p.needsUpdate = true; }
        // yağmur
        if (g.yagmur) { const p = g.yagmur.geometry.attributes.position; for (let k = 0; k < p.count; k++) { let y = p.getY(k) - dt * 14; if (y < 0) y += 16; p.setY(k, y); } p.needsUpdate = true; }
        // gözler: karanlıkta, gerilimde ve gürültüden sonra daha sık açılır
        g.gozAc = Math.max(0, (g.gozAc || 0) - dt);
        const sik = 0.004 + ger * 0.01 + kr * 0.02 + (g.gozAc > 0 ? 0.05 : 0);
        (g.gozler || []).forEach((o) => { o.t -= dt; if (o.acik) { if (o.t <= 0) { o.acik = false; o.g.visible = false; } else o.g.scale.y = Math.sin(g.t * 0.7 + o.t) > 0.97 ? 0.1 : 1; } else if (Math.random() < sik * dt * 60 * 0.2) { o.acik = true; o.g.visible = true; o.t = 1.2 + Math.random() * 2.4; } });
        // uzaktan geçen gölge
        if (g.golge) { g.golgeT -= dt; if (g.golgeT <= 0 && !g.golge.visible) { g.golge.visible = true; g.golge.position.x = Math.random() < 0.5 ? -30 : 30; g.golgeYon = g.golge.position.x < 0 ? 1 : -1; g.golge.rotation.y = g.golgeYon * Math.PI / 2; } if (g.golge.visible) { g.golge.position.x += g.golgeYon * dt * 2.2; zombiAnim(g.golge, g.t); if (Math.abs(g.golge.position.x) > 31) { g.golge.visible = false; g.golgeT = 18 + Math.random() * 20; } } }
        // uğultu / fısıltı / müzik kutusu
        g.ugultuT -= dt; if (g.ugultuT <= 0) { g.ugultuT = 16 + Math.random() * 14; if (g.harita === 'panayir' && Math.random() < 0.6) SES.muzikKutusu(); else if (ger >= 1 || kr > 0.5) SES.fisilti(); else SES.ugultu(); if (Math.random() < 0.35) SES.gicirti(1.2); }
    }
    // v525 kovalamaca: kovalayan zombiler sığınakla evler arasında, yolda (durumdaki st.kova.z kadar)
    const KOVA_X = (k) => -9.6 + k * 1.5;
    function kovaEsitle(st, nereden, adet) {
        if (!G3 || !G3.dunya || G3.tid !== 'siginak') return;
        const ist = adet != null ? adet : st.kova ? st.kova.z : 0, L = G3.kovaZ || (G3.kovaZ = []);
        while (L.length > ist) { const z = L.pop(); zombiOl(z, 0x9be15d); }
        while (L.length < ist) {
            const k = L.length, z = zombiYap(k ? 'k' : 'n', 700 + (st.sokak || 0) * 10 + st.i * 3 + k); z.rotation.y = -Math.PI / 2; G3.dunya.add(z); L.push(z);
            const hx = KOVA_X(k), hz = -4.6 - k * 0.3; z.scale.setScalar(1.3); z.userData.s = 1.3;
            if (nereden) { z.position.copy(nereden); z.position.x += k * 0.8; z.userData.yurUntil = G3.t + 2.2; const b = z.position.clone(); an(1.9, (q) => { z.position.x = b.x + (hx - b.x) * q; z.position.z = b.z + (hz - b.z) * q; }, null, 0.4 + k * 0.15); }
            else z.position.set(hx, 0, hz);
        }
        const e3 = G3.ev3 && G3.ev3[st.i]; if (e3) (e3.userData.zs || []).forEach((z) => { z.visible = !ist; if (z.userData.zz) z.userData.zz.visible = !ist; });
    }
    function sandikYap(g, x, y, z) { // v525 altın sandık
        const sd = new THREE.Group(); sd.position.set(x, y, z); sd.rotation.y = 0.35;
        const altin = mat(0xd9a520, { metalness: 0.75, roughness: 0.3, emissive: 0x5a3a00, emissiveIntensity: 0.6 }), tah = mat(0x6a3a1a);
        sd.add(yer(kutu(0.7, 0.38, 0.45, tah), 0, 0.19, 0)); [-0.3, 0.3].forEach((dx) => sd.add(yer(kutu(0.07, 0.4, 0.47, altin), dx, 0.2, 0)));
        const kapak = new THREE.Group(); kapak.position.set(0, 0.38, -0.22); kapak.add(yer(kutu(0.72, 0.16, 0.47, tah), 0, 0.08, 0.22)); kapak.add(yer(kutu(0.74, 0.05, 0.08, altin), 0, 0.17, 0.22)); kapak.add(yer(kutu(0.12, 0.14, 0.04, altin), 0, 0.0, 0.46)); sd.add(kapak);
        const pr = parlama(0xffd23f, 1.8, 0.75); pr.position.set(0, 0.45, 0); sd.add(pr); const el = emojiSp('💎', 0.55); el.position.set(0, 1.15, 0); sd.add(el);
        g.add(sd); sd.userData = { kapak: kapak, pr: pr, el: el }; return sd;
    }
    // ---- 🏠 EVİN İÇİ (v675): sıradaki evin ön duvarı kalkar, üç oda görünür. Altta iki oda, üstte çatı katı.
    const IC_ODA = [{ x: -1.32, y: 0.12, g: 2.56, h: 1.85 }, { x: 1.32, y: 0.12, g: 2.56, h: 1.85 }, { x: 0, y: 2.1, g: 4.3, h: 1.75 }];
    const IC_DUVAR = { mahalle: [0xb98a5a, 0x6f74b8, 0x9a5a5a], orman: [0x8a6a44, 0xa85a34, 0x5a7a4a], hastane: [0x9ac4c0, 0x86a8c8, 0x5a7086], panayir: [0xc0405a, 0x4a68c0, 0x5a3a86] };
    function icKaldir() {
        if (!G3 || !G3.ic) return; const c = G3.ic, ev = G3.ev3 && G3.ev3[c.i];
        if (ev) { ev.visible = true; ev.userData.zs = c.disZs; ev.userData.sandik = c.disSandik; }
        G3.dunya.remove(c.g); temizle(c.g); G3.ic = null; if (G3.icIsik) G3.icIsik.intensity = 0;
    }
    function icEsitle(st) {
        if (!G3 || !G3.dunya || G3.tid !== 'siginak') return;
        const ac = !st.savun && !st.kova && !st.kacti && st.faz === 'oyun', e = st.evler && st.evler[st.i];
        if (!ac || !e || !e.odalar) return icKaldir();
        odaHazirla(st); const imza = st.sokak + '|' + st.i + '|' + e.odalar.map((o) => o.esya.join('') + (odaGorunur(st, o) ? 1 : 0)).join('/') + '|' + e.sandik;
        if (!G3.ic || G3.ic.imza !== imza) { const yeni = !G3.ic || G3.ic.i !== st.i; icKaldir(); icYap(st, e, st.i, imza); if (yeni && !azHareket()) { const g = G3.ic.g; an(0.5, (p) => { g.scale.set(1, 0.05 + 0.95 * kolay(p), 1); }); } }
        icSecGoster(st);
    }
    function icSecGoster(st) {
        if (!G3 || !G3.ic) return; const o = IC_ODA[st.oda || 0];
        G3.ic.cerceve.forEach((c, k) => { c.visible = k === st.oda; });
        G3.ic.golge.forEach((m, k) => { m.material.opacity = k === st.oda ? 0 : 0.42; });
        if (G3.icIsik) { G3.icIsik.position.set(EV_X[st.i] + o.x, o.y + 1.3, -5.3); G3.icIsik.intensity = 1.5; }
    }
    function icYap(st, e, i, imza) {
        const T = THREE, g = new T.Group(), hk = st.harita === 'yuva' ? 'mahalle' : st.harita || 'mahalle', H = haritaOf(st), rk = IC_DUVAR[hk], ahsap = mat(0x4a3324), ev = G3.ev3[i];
        g.position.set(EV_X[i], 0, -7.2);
        g.add(yer(kutu(5.5, 0.14, 2.7, ahsap), 0, 0.06, 0)); g.add(yer(kutu(5.5, 0.14, 2.7, ahsap), 0, 2.04, 0)); g.add(yer(kutu(0.12, 1.9, 2.6, ahsap), 0, 1.06, 0));
        [-1, 1].forEach((y) => { g.add(yer(kutu(0.14, 2.1, 2.7, ahsap), 2.7 * y, 1.05, 0)); g.add(yer(kutu(0.12, 1.1, 2.6, ahsap), 2.2 * y, 2.6, 0));
            const c = kutu(3.3, 0.16, 3, mat(hk === 'hastane' ? 0x7a8688 : hk === 'orman' ? 0x2f4a2c : hk === 'panayir' ? (y > 0 ? 0xd8c060 : 0xb02a3a) : 0x6a3430)); c.position.set(1.42 * y, 3.75, 0); c.rotation.z = -0.44 * y; g.add(c); });
        const cz = { g: g, i: i, imza: imza, cerceve: [], golge: [], esya: [[], [], []], disZs: ev.userData.zs, disSandik: ev.userData.sandik, zs: [] };
        IC_ODA.forEach((o, k) => {
            const od = e.odalar[k], gor = odaGorunur(st, od), arka = new T.Mesh(new T.PlaneGeometry(o.g, o.h), mat(rk[k], { emissive: rk[k], emissiveIntensity: 0.22 })); arka.position.set(o.x, o.y + o.h / 2, -1.25); g.add(arka);
            const zem = kutu(o.g, 0.04, 2.4, mat(0x7a5a3c, { emissive: 0x2a1c10, emissiveIntensity: 0.5 })); zem.position.set(o.x, o.y + 0.03, 0); g.add(zem);
            // eşya: oda ne ise onu anlatan birkaç parça
            if (k === 0) { g.add(yer(kutu(1, 0.7, 0.5, mat(0xd8d0c0)), o.x - 0.7, o.y + 0.38, -0.95)); g.add(yer(kutu(1.04, 0.07, 0.54, mat(0x6a4a30)), o.x - 0.7, o.y + 0.76, -0.95)); }
            else if (k === 1) { g.add(yer(kutu(1.1, 0.3, 0.8, mat(0xe8e0f0)), o.x + 0.65, o.y + 0.2, -0.8)); g.add(yer(kutu(0.12, 0.75, 0.84, mat(0x6a4a30)), o.x + 1.2, o.y + 0.38, -0.8)); }
            else { g.add(yer(kutu(0.7, 0.5, 0.5, mat(0x8a6a44)), o.x - 1.6, o.y + 0.28, -0.8)); g.add(yer(kutu(0.5, 0.4, 0.45, mat(0x9a7a50)), o.x - 1.55, o.y + 0.74, -0.8)); }
            const lp = parlama(0xffe0a0, 1.1, 0.5); lp.position.set(o.x, o.y + o.h - 0.25, -1); g.add(lp);
            if (gor) {
                const n = uyuyan(k); for (let q = 0; q < n; q++) { const z = zombiYap('n', 300 + i * 20 + k * 5 + q); z.userData.uyku = true; z.userData.piv.rotation.x = -Math.PI / 2; z.userData.piv.position.y = 0.12; z.scale.setScalar(0.72); z.userData.s = 0.72; z.rotation.y = q % 2 ? Math.PI / 2 : -Math.PI / 2; z.position.set(o.x + (k === 2 ? (q - 1) * 1.15 : n === 1 ? 0.35 : (q ? 0.55 : -0.5)), o.y + 0.02, 0.35 + (q % 2) * 0.4); g.add(z); cz.zs.push(z);
                    const zz = emojiSp('💤', 0.4); zz.position.set(z.position.x, 0.9, z.position.z); g.add(zz); z.userData.zz = zz; z.userData.zzY = o.y + 0.45; }
                od.esya.forEach((x, q) => { const m = emojiSp(x, 0.56), t = od.esya.length; m.position.set(o.x + (q - (t - 1) / 2) * 0.52, o.y + o.h * 0.6, -0.9); g.add(m); cz.esya[k].push(m); });
            } else { const m = emojiSp('❓', 0.9); m.position.set(o.x, o.y + o.h * 0.5, 0.6); g.add(m); }
            const gl = new T.Mesh(new T.PlaneGeometry(o.g, o.h), new T.MeshBasicMaterial({ color: 0x04060e, transparent: true, opacity: 0, depthWrite: false })); gl.position.set(o.x, o.y + o.h / 2, 1.3); g.add(gl); cz.golge.push(gl);
            const cr = new T.Group(), sm = parlak(0xffd23f); [[0, 0, o.g, 0.07], [0, o.h, o.g, 0.07]].forEach((c) => cr.add(yer(kutu(c[2], c[3], 0.07, sm), c[0], c[1], 0))); [-1, 1].forEach((y) => cr.add(yer(kutu(0.07, o.h, 0.07, sm), y * o.g / 2, o.h / 2, 0))); cr.position.set(o.x, o.y + 0.02, 1.32); g.add(cr); cz.cerceve.push(cr);
            const et = etiket(H.odalar[k][1], '#fff', 1.1); et.position.set(o.x, o.y + o.h - 0.2, 1.34); g.add(et);
        });
        const sd = e.sandik && odaGorunur(st, e.odalar[2]) ? sandikYap(g, 1.45, IC_ODA[2].y + 0.04, 0.1) : null;
        ev.visible = false; ev.userData.zs = cz.zs; ev.userData.sandik = sd; G3.dunya.add(g); G3.ic = cz;
    }
    const icHedef = (k) => { const o = IC_ODA[k || 0], c = G3 && G3.ic; if (!c) return null; const m = c.esya[k || 0][c.esya[k || 0].length - 1]; return c.g.position.clone().add(m ? m.position : new THREE.Vector3(o.x, o.y + 1, 0)); };
    // ---- 🏠 SIĞINAĞIN PARÇALARI (kalıcı)
    function parcaYap(id, pop) {
        if (!G3 || !G3.sig3 || G3.parca3[id]) return; const T = THREE, g = new T.Group(), t = mat(0x7a5232), koyu = mat(0x4a3324), sil = (r, h, m, n) => new T.Mesh(new T.CylinderGeometry(r, r, h, n || 8), m);
        if (id === 'duvar') { for (let k = 0; k < 15; k++) { const x = -3.6 + k * 0.52; if (Math.abs(x) < 0.7) continue; const h = 1.2 + (k % 3) * 0.12; g.add(yer(sil(0.2, h, k % 2 ? t : mat(0x8a6040)), x, h / 2, 0)); g.add(yer(new T.Mesh(new T.ConeGeometry(0.2, 0.3, 8), t), x, h + 0.15, 0)); } g.position.set(0, 0, 3.3); }
        else if (id === 'kule') { [-0.6, 0.6].forEach((x) => [-0.6, 0.6].forEach((z) => g.add(yer(kutu(0.14, 3.4, 0.14, t), x, 1.7, z)))); g.add(yer(kutu(1.7, 0.14, 1.7, koyu), 0, 3.4, 0)); [-0.78, 0.78].forEach((x) => g.add(yer(kutu(0.08, 0.5, 1.6, t), x, 3.7, 0))); g.add(yer(kutu(1.6, 0.5, 0.08, t), 0, 3.7, 0.78)); [-0.7, 0.7].forEach((x) => g.add(yer(kutu(0.1, 1.3, 0.1, t), x, 4.1, -0.7))); const c = new T.Mesh(new T.ConeGeometry(1.4, 0.8, 4), mat(0x9a3a30)); c.rotation.y = Math.PI / 4; c.position.y = 5.1; g.add(c); for (let k = 0; k < 6; k++) g.add(yer(kutu(0.7, 0.07, 0.07, koyu), 0, 0.4 + k * 0.5, 0.68)); const p = parlama(0xfff0b0, 1.8, 0.8); p.position.set(0, 4.2, 0.6); g.add(p); g.position.set(-3.1, 0, 0.2); }
        else if (id === 'kopek') { g.add(yer(kutu(1.2, 0.8, 1, mat(0xb8743a)), 0, 0.4, 0)); const c = new T.Mesh(new T.ConeGeometry(1.05, 0.6, 4), mat(0x9a3a30)); c.rotation.y = Math.PI / 4; c.position.y = 1.1; g.add(c); g.add(yer(kutu(0.46, 0.52, 0.05, mat(0x120c08)), 0, 0.28, 0.5));
            const d = new T.Group(), k = mat(0xc88a4a), b = mat(0xf0e0c8); d.add(yer(kutu(0.3, 0.32, 0.62, k), 0, 0.42, 0)); [-0.1, 0.1].forEach((x) => [-0.2, 0.22].forEach((z) => d.add(yer(kutu(0.09, 0.3, 0.09, k), x, 0.15, z)))); d.add(yer(kutu(0.34, 0.32, 0.32, k), 0, 0.74, 0.36)); d.add(yer(kutu(0.18, 0.15, 0.2, b), 0, 0.68, 0.58)); d.add(yer(kutu(0.08, 0.07, 0.05, mat(0x111111)), 0, 0.74, 0.69)); [-0.17, 0.17].forEach((x) => { d.add(yer(kutu(0.08, 0.24, 0.16, mat(0x8a5a2a)), x * 1.15, 0.8, 0.34)); d.add(yer(kutu(0.05, 0.06, 0.03, mat(0x111111)), x * 0.5, 0.82, 0.53)); }); const ky = kutu(0.07, 0.07, 0.34, k); ky.position.set(0, 0.62, -0.4); ky.rotation.x = 0.7; d.add(ky); d.position.set(-0.95, 0, 0.75); d.rotation.y = 0.5; g.add(d); g.userData.kuyruk = ky; g.position.set(3.1, 0, 1.5); }
        else if (id === 'bahce') { g.add(yer(kutu(2.1, 0.16, 1.5, mat(0x4a2e1c)), 0, 0.08, 0)); for (let k = 0; k < 9; k++) { const x = -0.7 + (k % 3) * 0.7, z = -0.45 + Math.floor(k / 3) * 0.45; g.add(yer(new T.Mesh(new T.ConeGeometry(0.09, 0.2, 6), mat(k % 2 ? 0xff8a2a : 0xe04a3a)), x, 0.24, z)); const y = new T.Mesh(new T.SphereGeometry(0.15, 7, 6), mat(0x4aa04a, { emissive: 0x0c300c })); y.position.set(x, 0.42, z); g.add(y); } g.position.set(3.4, 0, -0.9); }
        else if (id === 'lamba') { g.add(yer(sil(0.07, 3, mat(0x3a4050, { metalness: 0.5 })), 0, 1.5, 0)); g.add(yer(kutu(0.6, 0.07, 0.07, mat(0x3a4050)), 0.26, 2.95, 0)); g.add(yer(kutu(0.3, 0.2, 0.3, parlak(0xfff0b0)), 0.5, 2.8, 0)); const p = parlama(0xffe6a0, 2.8, 0.85); p.position.set(0.5, 2.8, 0.1); g.add(p); g.position.set(1.55, 0, 2.7); }
        else if (id === 'telsiz') { g.add(yer(kutu(1.1, 0.8, 1, mat(0x5a6a78)), 0, 0.4, 0)); g.add(yer(kutu(0.5, 0.34, 0.05, parlak(0x8fe0ff)), 0, 0.45, 0.52)); g.add(yer(sil(0.04, 2, mat(0xb0b8c4, { metalness: 0.7 })), 0.3, 1.7, 0)); [0.8, 1.1, 1.4].forEach((y, k) => g.add(yer(kutu(0.7 - k * 0.16, 0.04, 0.04, mat(0xb0b8c4)), 0.3, y + 0.7, 0))); const p = parlama(0xff4a3a, 0.9, 0.9); p.position.set(0.3, 2.75, 0); g.add(p); g.userData.isik = p; g.position.set(-0.9, 2.45, -0.4); }
        G3.sig3.add(g); G3.parca3[id] = g; if (pop) an(0.7, (q) => { const v = q < 0.7 ? kolay(q / 0.7) * 1.15 : 1.15 - 0.15 * (q - 0.7) / 0.3; g.scale.setScalar(Math.max(0.01, v)); });
    }
    function bayrakYap(n) {
        if (!G3 || !G3.sig3) return; if (G3.parca3.bayrak) { G3.sig3.remove(G3.parca3.bayrak); temizle(G3.parca3.bayrak); delete G3.parca3.bayrak; } if (!n) return; const g = new THREE.Group(), RK = [0xff5a4e, 0xffd23f, 0x5ab8ff, 0x9be15d, 0xff8ad0, 0xb08aff];
        for (let k = 0; k < Math.min(12, n); k++) { const x = -1.8 + k * 0.33; g.add(yer(kutu(0.03, 0.7, 0.03, mat(0xdddddd)), x, 0.35, 0)); g.add(yer(kutu(0.26, 0.18, 0.02, mat(RK[k % 6], { emissive: RK[k % 6], emissiveIntensity: 0.35 })), x + 0.14, 0.6, 0)); } g.position.set(0, 2.45, 1.6); G3.sig3.add(g); G3.parca3.bayrak = g;
    }
    // ---- 🛡️ SON GECE: zombiler soldaki sığınağa adım adım yürür
    const savYer = (z) => new THREE.Vector3(-8.3 + (z.d - 1) * 1.6, 0, -4.2 + (z.id % 3) * 0.85);
    function savEsitle(st, aninda) {
        if (!G3 || !G3.dunya || G3.tid !== 'siginak' || !st.savun) return; const L = G3.savZ, var1 = {};
        st.savun.zs.forEach((z) => { var1[z.id] = 1; const h = savYer(z); let m = L[z.id];
            if (!m) { m = zombiYap(z.id % 4 === 0 ? 'k' : 'n', 900 + z.id); m.rotation.y = -Math.PI / 2; m.position.copy(h); G3.dunya.add(m); L[z.id] = m; if (!aninda) { const s0 = m.userData.s, x0 = h.x + 3; m.userData.yurUntil = G3.t + 1; an(0.9, (p) => { m.position.x = x0 + (h.x - x0) * p; m.scale.setScalar(s0 * Math.min(1, p * 3) + 0.001); }); } }
            else if (Math.abs(m.position.x - h.x) > 0.05) { const x0 = m.position.x; if (aninda) m.position.x = h.x; else { m.userData.yurUntil = G3.t + 0.9; an(0.85, (p) => { m.position.x = x0 + (h.x - x0) * kolay(p); }); } } });
        Object.keys(L).forEach((id) => { if (!var1[id]) { const m = L[id]; delete L[id]; if (aninda) { G3.dunya.remove(m); temizle(m); } else zombiOl(m, 0x9be15d); } });
    }
    function evYap(e, x) {
        const T = THREE, D = G3.dunya, g = new T.Group(); g.position.set(x, 0, -7.2);
        const rk = [0x8a6a5a, 0x6a7a92, 0x8a7a5a, 0x6a8270][e.renk || 0];
        g.add(yer(kutu(3.3, 2.7, 3.1, mat(rk)), 0, 1.35, 0));
        g.add(yer(kutu(3.5, 0.18, 3.3, mat(0x2a2428)), 0, 0.09, 0));
        const cati = new T.Mesh(new T.ConeGeometry(2.55, 1.3, 4), mat(0x5a2e2a, { roughness: 0.7 })); cati.rotation.y = Math.PI / 4; cati.position.y = 3.35; g.add(cati);
        g.add(yer(kutu(0.4, 0.9, 0.4, mat(0x4a3a36)), 0.9, 3.6, -0.4));
        g.add(yer(kutu(0.85, 1.45, 0.08, mat(0x5a3a22)), -0.6, 0.73, 1.56));
        g.add(yer(kutu(0.22, 0.22, 0.12, parlak(0xffd890)), -0.6, 1.7, 1.62)); const kl = parlama(0xffc870, 1.6, 0.7); kl.position.set(-0.6, 1.7, 1.75); g.add(kl);
        g.add(yer(kutu(3.5, 0.12, 0.6, mat(0x3a2a20)), 0, 2.72, 1.75));
        [-1.68, 1.68].forEach((dx) => g.add(yer(kutu(0.12, 2.7, 0.12, mat(0xd8d0c0)), dx, 1.35, 1.56)));
        // v535 korku: karanlık ikinci kat penceresi (gözler burada belirir) + çapraz çakılmış tahtalar
        g.add(yer(kutu(0.7, 0.6, 0.05, mat(0x07080c)), -0.6, 2.25, 1.57)); gozEkle(g, -0.6, 2.25, 1.62, 0xff3020);
        [0.5, -0.5].forEach((a) => { const t = kutu(0.85, 0.09, 0.04, mat(0x6a4a2a)); t.position.set(-0.6, 2.25, 1.63); t.rotation.z = a; g.add(t); });
        const pRenk = e.tehlike ? 0xff4a3a : 0xffd27a;
        const pen = new T.Mesh(new T.PlaneGeometry(0.8, 0.7), new T.MeshBasicMaterial({ color: pRenk })); pen.position.set(0.8, 1.75, 1.57); g.add(pen);
        if (e.tehlike) { const p = parlama(0xff4a3a, 2.2, 0.6); p.position.set(0.8, 1.75, 1.7); g.add(p); g.userData.pen = pen; g.userData.penP = p; }
        // çit
        for (let k = -6; k <= 6; k++) if (Math.abs(k) > 1) g.add(yer(kutu(0.08, 0.6, 0.08, mat(0xd8d0c0)), k * 0.27, 0.3, 2.6));
        g.add(yer(kutu(3.4, 0.06, 0.05, mat(0xd8d0c0)), 0, 0.45, 2.6));
        // eşya sayısı rozeti
        const r = emojiSp(evKalan(e) ? '📦' : '✓', 0.8); r.position.set(0, 4.6, 0); g.add(r); g.userData.rozet = r;
        // çimde uyuyan zombiler
        const zs = [];
        for (let j = 0; j < (e.tehlike ? 2 : 1); j++) { const z = zombiYap('n', Math.floor(x * 10) + j); z.position.set((j ? 1 : -1) * 0.9 + 0.3, 0.12, 2.0 + j * 0.25); z.userData.uyku = true; z.userData.piv.rotation.x = -Math.PI / 2; z.userData.piv.position.y = 0.15; z.rotation.y = 0.6 - j * 1.2; g.add(z); zs.push(z);
            const zz = emojiSp('💤', 0.6); zz.position.set(z.position.x, 0.9, z.position.z); g.add(zz); z.userData.zz = zz; }
        if (e.sandik) g.userData.sandik = sandikYap(g, -1.35, 0, 2.2);
        g.userData.zs = zs; D.add(g); return g;
    }
    function ekipKur(tid) {
        if (!G3 || !G3.ekip) return;
        (G3.ekipUyeler || []).forEach((c) => { G3.ekip.remove(c); temizle(c); });
        G3.ekipUyeler = [];
        const l = atabilenler(), s = aktifSporcu(), i0 = s ? l.indexOf(s) : 0, uye = [];
        for (let k = 0; k < Math.min(3, l.length); k++) uye.push(l[(Math.max(0, i0) + k) % l.length]);
        uye.forEach((u, k) => { const c = cocukYap(renk(tid, liste().indexOf(u)), (k ? '' : '🏹 ') + ilkAd(u.ad), k === 0); c.position.set((k - 1) * 0.65 + (k ? 0 : 0), 0, k ? 0.35 : -0.1); if (k) c.scale.setScalar(0.85); G3.ekip.add(c); G3.ekipUyeler.push(c); });
        G3.ekipImza = uye.map(kimlik).join(',');
    }
    // ---- C sahnesi
    function kaleKur(st) {
        const T = THREE, D = G3.dunya;
        G3.S.background = new T.Color(0x0b0f22); G3.S.fog = new T.FogExp2(0x101530, 0.026);
        gokKur(D, '#03040c', '#151a3a', '#3e2a40');
        const toprak = gurultuDoku(256, 256, '#1d2418', 0.2); toprak.repeat.set(16, 16);
        const zem = new T.Mesh(new T.PlaneGeometry(120, 120), mat(0xffffff, { map: toprak })); zem.rotation.x = -Math.PI / 2; zem.position.z = -30; D.add(zem);
        const yolD = gurultuDoku(128, 256, '#3a3024', 0.25); yolD.repeat.set(1, 6);
        SERIT.forEach((x) => { const p = new T.Mesh(new T.PlaneGeometry(2.8, 36), mat(0xffffff, { map: yolD })); p.rotation.x = -Math.PI / 2; p.position.set(x, 0.02, -18); D.add(p); });
        // mezarlık + ölü ağaçlar
        for (let k = 0; k < 22; k++) { const x = (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 12), z = -6 - Math.random() * 28; if (Math.random() < 0.55) { const m = new T.Group(); m.position.set(x, 0, z); m.add(yer(kutu(0.7, 0.9, 0.18, mat(0x5a5e66)), 0, 0.45, 0)); const ust = yer(new T.Mesh(new T.CylinderGeometry(0.35, 0.35, 0.18, 12, 1, false, 0, Math.PI), mat(0x5a5e66)), 0, 0.9, 0); ust.rotation.set(Math.PI / 2, 0, Math.PI / 2); m.add(ust); m.rotation.set(0, Math.random() - 0.5, (Math.random() - 0.5) * 0.3); D.add(m); }
            else { const a = new T.Group(); a.position.set(x, 0, z); a.add(yer(new T.Mesh(new T.CylinderGeometry(0.12, 0.22, 3.4, 6), mat(0x241c16)), 0, 1.7, 0)); [[0.5, 2.6, 0.8], [-0.6, 2.2, -0.9], [0.2, 3.2, 0.3]].forEach(([dx, dy, rz]) => { const d = kutu(0.07, 1.3, 0.07, mat(0x241c16)); d.position.set(dx * 0.6, dy, 0); d.rotation.z = rz; a.add(d); }); D.add(a); } }
        // sur
        const tas = gurultuDoku(128, 128, '#5a5e6c', 0.25, (x) => { x.strokeStyle = 'rgba(0,0,0,.45)'; x.lineWidth = 2; for (let y = 0; y <= 128; y += 32) { x.beginPath(); x.moveTo(0, y); x.lineTo(128, y); x.stroke(); for (let k = (y / 32) % 2 ? 0 : 32; k < 128; k += 64) { x.beginPath(); x.moveTo(k, y); x.lineTo(k, y + 32); x.stroke(); } } });
        tas.repeat.set(1, 1);
        const tasM = mat(0xffffff, { map: tas, roughness: 0.95 });
        for (let x = -14; x <= 14; x += 1) {
            if (SERIT.some((s) => Math.abs(x - s) < 1.6)) continue;
            D.add(yer(kutu(1.02, 2.6, 1.4, tasM), x, 1.3, 0));
            if (x % 2 === 0) D.add(yer(kutu(0.7, 0.6, 1.4, tasM), x, 2.9, 0));
        }
        G3.kapilar = SERIT.map((x, i) => {
            const g = new T.Group(); g.position.set(x, 0, 0);
            const kp = kutu(2.4, 2.4, 0.3, mat(0x6b4a2b, { roughness: 0.9 })); kp.position.y = 1.2; g.add(kp);
            for (let k = -1; k <= 1; k++) g.add(yer(kutu(0.12, 2.4, 0.34, mat(0x2a2a2e, { metalness: 0.6 })), k * 0.8, 1.2, 0));
            [-1.5, 1.5].forEach((dx) => { g.add(yer(kutu(0.95, 4.2, 1.6, tasM), dx, 2.1, 0)); g.add(yer(kutu(1.2, 0.5, 1.8, tasM), dx, 4.4, 0)); });
            g.add(yer(kutu(4, 0.5, 1.6, tasM), 0, 3.2, 0));
            const bayrak = kutu(0.7, 0.45, 0.03, mat(0xd23a3a, { emissive: 0x3a0505 })); bayrak.position.set(0.4, 5.6, 0); g.add(bayrak); g.add(yer(kutu(0.05, 1.4, 0.05, mat(0x3a3a3a)), 0, 5.2, 0));
            const isaret = emojiSp(SERIT_OK[i], 1.1); isaret.position.set(0, 6.6, 0); g.add(isaret);
            const halka = new T.Mesh(new T.RingGeometry(1.5, 1.75, 32), new T.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide })); halka.rotation.x = -Math.PI / 2; halka.position.set(0, 0.06, -3); g.add(halka);
            D.add(g); alevYap(D, x - 1.5, 4.9, 0.6, 0.9); alevYap(D, x + 1.5, 4.9, 0.6, 0.9);
            return { g: g, kp: kp, halka: halka };
        });
        // surun üstünde sınıf
        const l = atabilenler(), n = l.length, yer2 = [];
        for (let x = -13.5; x <= 13.5; x += 0.25) if (!SERIT.some((s) => Math.abs(x - s) < 2.1)) yer2.push(x);
        l.forEach((s, i) => { const x = yer2[Math.round((i + 0.5) / Math.max(1, n) * (yer2.length - 1))] || 0, c = cocukYap(renk('kapinobeti', liste().indexOf(s)), ilkAd(s.ad), false);
            c.position.set(x, 2.6, 0.2); c.rotation.y = Math.PI; c.scale.setScalar(0.9); D.add(c); G3.cocuklar[kimlik(s)] = c; c.userData.ev = c.position.clone(); });
        const atEt = etiket('', '#ffd23f', 1.6); atEt.visible = false; D.add(atEt); G3.aticiEt = atEt; G3.aticiAd = null;
    }
    function kaleSecGoster(st) {
        if (!G3 || !G3.kapilar) return;
        G3.kapilar.forEach((k, i) => { k.halka.material.opacity = st.sec === i ? 0.85 : 0; k.kp.material.color.setHex(st.sec === i ? 0xa8743a : 0x6b4a2b); });
    }
    function kaleAticiGuncelle() {
        if (!G3 || !G3.cocuklar) return; const s = aktifSporcu(), key = s ? kimlik(s) : null;
        Object.keys(G3.cocuklar).forEach((k) => { const c = G3.cocuklar[k], hedefY = k === key ? 3.05 : 2.6; c.position.y = hedefY; c.scale.setScalar(k === key ? 1.25 : 0.9); });
        const ad = s ? ilkAd(s.ad) : ''; if (G3.aticiAd !== ad) { G3.aticiAd = ad; const eski = G3.aticiEt, yeni = etiket(ad ? '🏹 ' + ad : '', s ? renk('kapinobeti', liste().indexOf(s)) : '#ffd23f', 1.6); G3.dunya.add(yeni); G3.dunya.remove(eski); temizle(eski); G3.aticiEt = yeni; }
        const c = key && G3.cocuklar[key]; G3.aticiEt.visible = !!c; if (c) G3.aticiEt.position.set(c.position.x, 5, 0.2);
    }

    // ---- zombileri duruma eşitle (otobüs + kale)
    function zombileriEsitle(tid, aninda) {
        if (!G3 || !G3.dunya || tid === 'siginak') return;
        const st = durum(tid), var1 = {};
        (st.zs || []).forEach((z, k) => {
            var1[z.id] = true; let m = G3.zm[z.id];
            if (!m) {
                m = zombiYap(z.tip, z.id); G3.zm[z.id] = m; G3.dunya.add(m);
                m.position.set(z.x, 0, z.z);
                if (!aninda) { const u = m.userData; m.scale.setScalar(0.001); an(0.6, (p) => m.scale.setScalar(u.s * kolay(p) + 0.001), null, (k % 8) * 0.06); }
            } else if (Math.abs(m.position.z - z.z) > 0.01) {
                const z0 = m.position.z, z1 = z.z, x0 = m.position.x, u = m.userData; u.yurUntil = G3.t + 0.9;
                if (aninda) m.position.z = z1; else an(0.85, (p) => { m.position.z = z0 + (z1 - z0) * kolay(p); m.position.x = x0 + (z.x - x0) * p; });
            }
        });
        Object.keys(G3.zm).forEach((id) => { if (!var1[id]) { const m = G3.zm[id]; delete G3.zm[id]; if (aninda) { G3.dunya.remove(m); temizle(m); } else if (!m.userData.olu) zombiOl(m); } });
    }

    function kameraYerlestir(tid, aninda) {
        if (!G3) return; const g = G3;
        if (tid === 'otobus') { if (dik()) { g.camH.set(0, 7.5, 11); g.odak.set(0, 0.6, -8); } else { g.camH.set(0, 4.6, 7.8); g.odak.set(0, 1.5, -10); } }
        else if (tid === 'siginak' && g.yuvaBak) { if (dik()) { g.camH.set(-13, 6.5, 9); g.odak.set(-13, -0.6, -6); } else { g.camH.set(-10.6, 4.4, 5.6); g.odak.set(-10.6, 1.2, -6); } }
        else if (tid === 'siginak' && g.ic && g.ekip && Math.abs(g.ekip.position.x - evOnu(g.ic.i)) < 1.2) { const x = EV_X[g.ic.i]; if (dik()) { g.camH.set(x, 5.6, 9.6); g.odak.set(x, -0.9, -6); } else { g.camH.set(x, 3.1, 4.6); g.odak.set(x + 0.1, 0.35, -6); } }
        else if (tid === 'siginak') { const x = g.ekip ? g.ekip.position.x : 0, cx = Math.max(-8, Math.min(10, x * 0.92)); if (dik()) { g.camH.set(cx, 8, 12); g.odak.set(cx, 0.4, -4); } else { g.camH.set(cx - 0.5, 4.8, 8.5); g.odak.set(cx + 0.3, 0.9, -4.5); } }
        else { if (dik()) { g.camH.set(0, 15, 15); g.odak.set(0, 0, -9); } else { g.camH.set(0, 8.2, 8.6); g.odak.set(0, 0.6, -11); } }
        if (aninda) { g.camP.copy(g.camH); g.bak.copy(g.odak); }
    }
    function dongu() {
        if (!G3) return;
        const g = G3, kap = g.kap;
        if (!kap.isConnected || aktifTema() !== g.tid) { sahne3Kapat(); return; }
        g.raf = requestAnimationFrame(dongu);
        if (document.hidden) return;
        const simdi = performance.now(), dt = Math.min(0.05, g.son ? (simdi - g.son) / 1000 : 0.016); g.son = simdi; g.t += dt;
        if (!g.olcuBitti) { if (!document.hidden && dt < 1) g.kareSure.push(dt); const ks = g.kareSure.slice(30), top = ks.reduce((a, b) => a + b, 0); if (ks.length >= 90 || top > 6) { g.olcuBitti = true; const ort = top / Math.max(1, ks.length); if (ort > 0.1 && !window.__h3Zorla3B) { if (!g.dusukDenendi) { g.dusukDenendi = true; g.olcuBitti = false; g.kareSure = []; try { g.R.setPixelRatio(1); const r0 = g.kap.getBoundingClientRect(); g.R.setSize(Math.max(1, r0.width), Math.max(1, r0.height), false); } catch (e) { } } else { try { sessionStorage.setItem('dag_h3_2b', '1'); } catch (e) { } const tid = g.tid; sahne3Kapat(); z3SahneKur(tid); return; } } } }
        for (let i = g.an.length - 1; i >= 0; i--) { const a = g.an[i]; a.t += dt; if (a.t < 0) continue; const q = Math.min(1, a.t / a.sure); try { a.fn(q); } catch (e) { } if (q >= 1) { g.an.splice(i, 1); if (a.bit) try { a.bit(); } catch (e) { } } }
        Object.keys(g.zm).forEach((k) => zombiAnim(g.zm[k], g.t));
        g.alevler.forEach((a) => { const f = 0.8 + Math.sin(g.t * 13 + a.f) * 0.12 + Math.sin(g.t * 23 + a.f) * 0.08; a.a1.scale.setScalar(1.4 * f); a.a2.position.y = 0.15 + Math.sin(g.t * 9 + a.f) * 0.05; });
        g.isiklar.forEach((l) => { l.l.intensity = l.taban * (0.8 + Math.sin(g.t * 11 + l.f) * 0.12 + Math.sin(g.t * 27 + l.f) * 0.08); });
        if (g.sis) { g.sis.material.map.offset.x += dt * 0.008; g.sis.material.map.offset.y += dt * 0.004; }
        if (g.toz) { const p = g.toz.geometry.attributes.position; for (let k = 0; k < p.count; k++) { let y = p.getY(k) + dt * 0.25; if (y > 10) y = 0; p.setY(k, y); p.setX(k, p.getX(k) + Math.sin(g.t + k) * dt * 0.1); } p.needsUpdate = true; }
        if (g.tid === 'otobus') {
            if (g.surus > 0) { g.surus -= dt; const h = dt * 18; g.dekor.forEach((d) => { d.position.z += h; if (d.position.z > 14) d.position.z -= 112; }); if (g.asfalt) g.asfalt.offset.y += h / 8; if (g.bus) g.bus.position.y = Math.abs(Math.sin(g.t * 20)) * 0.04; }
            else if (g.bus) g.bus.position.y = Math.sin(g.t * 1.5) * 0.015;
            if (g.yolcu) g.yolcu.forEach((h, i) => { h.position.y = (h.userData.y0 == null ? (h.userData.y0 = h.position.y) : h.userData.y0) + Math.abs(Math.sin(g.t * 4 + i)) * 0.03; });
            if (g.atici) g.atici.userData.piv.rotation.z = Math.sin(g.t * 1.4) * 0.03;
        }
        if (g.tid === 'siginak') {
            const ger = g.ger || 0;
            (g.ev3 || []).forEach((e, i) => { const bu = i === g.evI && ger > 0 && ger < 3; (e.userData.zs || []).forEach((z, j) => { const u = z.userData; if (u.uyku) { u.piv.position.y = 0.15 + Math.sin(g.t * 1.8 + u.faz) * 0.02; if (bu) { const kalk = ger >= 2 && j === 0; u.piv.rotation.x += ((kalk ? -Math.PI / 2 * 0.42 : -Math.PI / 2) - u.piv.rotation.x) * 0.08; u.piv.rotation.z = Math.sin(g.t * (ger >= 2 ? 14 : 8) + u.faz) * (ger >= 2 ? 0.09 : 0.05); if (u.zz) u.zz.visible = !kalk; } else if (u.piv.rotation.x > -Math.PI / 2 + 0.01) { u.piv.rotation.x = -Math.PI / 2; u.piv.rotation.z = 0; if (u.zz && z.visible) u.zz.visible = true; } if (u.zz) { u.zz.position.y = (u.zzY || 0.9) + ((g.t * 0.4 + u.faz) % 1) * 0.6; u.zz.material.opacity = 1 - ((g.t * 0.4 + u.faz) % 1); } } else zombiAnim(z, g.t); }); if (e.userData.pen) { const f = 0.6 + Math.sin(g.t * 7 + i) * 0.2 + (Math.random() < 0.03 ? -0.4 : 0); e.userData.penP.material.opacity = f; } const sd = e.userData.sandik; if (sd && sd.userData.el) { sd.userData.el.position.y = 1.15 + Math.sin(g.t * 2.6 + i) * 0.1; sd.userData.pr.material.opacity = 0.55 + Math.sin(g.t * 4 + i) * 0.2; } });
            (g.kovaZ || []).forEach((z) => zombiAnim(z, g.t)); Object.keys(g.savZ || {}).forEach((k) => zombiAnim(g.savZ[k], g.t));
            if (g.parca3) { if (g.parca3.kopek) g.parca3.kopek.userData.kuyruk.rotation.y = Math.sin(g.t * 9) * 0.5; if (g.parca3.telsiz) g.parca3.telsiz.userData.isik.material.opacity = Math.sin(g.t * 4) > 0 ? 0.9 : 0.15; }
            if (ger > 0) { g.kalpT = (g.kalpT || 0) - dt; if (g.kalpT <= 0) { g.kalpT = [0, 1.15, 0.8, 0.62][ger]; SES.kalp(ger); } } else g.kalpT = 0;
            if (g.sigIk) g.sigIk.position.y = 3.7 + Math.sin(g.t * 2) * 0.12;
            korkuDongu(g, dt, ger);
            (g.ekipUyeler || []).forEach((c, i) => { if (g.ekipYurur) c.position.y = Math.abs(Math.sin(g.t * 12 + i)) * 0.08; else c.position.y = 0; });
        }
        if (g.tid === 'kapinobeti') { const sis = g.sisVar; Object.keys(g.zm).forEach((k) => { const m = g.zm[k]; m.visible = !sis || m.position.z > -10 || m.userData.olu; }); }
        if (g.tid === 'siginak') kameraYerlestir(g.tid);
        const k = 1 - Math.pow(0.03, dt); g.camP.lerp(g.camH, k); g.bak.lerp(g.odak, k);
        g.cam.position.copy(g.camP);
        if (g.sars > 0) { g.sars = Math.max(0, g.sars - dt); const a = g.sars * 0.35; g.cam.position.x += (Math.random() - 0.5) * a; g.cam.position.y += (Math.random() - 0.5) * a; }
        g.cam.lookAt(g.bak);
        g.R.render(g.S, g.cam);
    }

    /* ================================================================ HUD */
    function yuzen(tid, yazi, pos3, renkCss) {
        const kap = panel(tid) && panel(tid).querySelector('.z3-sahne'); if (!kap) return;
        let x = kap.clientWidth / 2, y = kap.clientHeight * 0.45;
        if (G3 && pos3) { const v = pos3.clone().project(G3.cam); x = (v.x + 1) / 2 * kap.clientWidth; y = (1 - v.y) / 2 * kap.clientHeight; }
        const el = document.createElement('div'); el.className = 'z3-yuzen'; el.textContent = yazi; el.style.color = renkCss || '#fff'; el.style.left = x + 'px'; el.style.top = y + 'px'; kap.appendChild(el); setTimeout(() => el.remove(), 1500);
    }
    function afis(yazi, renkCss) { const a = $('z3-afis'); if (!a) return; a.textContent = yazi; a.style.color = renkCss || '#fff'; a.classList.remove('gor'); void a.offsetWidth; a.classList.add('gor'); }
    function avatar(s, px) {
        const st = 'width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * 0.38) + 'px;';
        const kr = typeof kmOyunKarakterYuz === 'function' ? kmOyunKarakterYuz(s) : ''; if (kr) return '<span class="z3-av" style="' + st + 'background:#fff url(' + kr + ') center/82% no-repeat"></span>';
        if (typeof fotoAvatarHTML === 'function') return fotoAvatarHTML('s:' + kimlik(s), s.ad, 'z3-av', false, st);
        return '<span class="z3-av" style="' + st + '">' + esc(String(s.ad).slice(0, 2).toLocaleUpperCase('tr-TR')) + '</span>';
    }
    function aktifSporcu() { const i = typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : -1, s = liste()[i]; return s && atabilenler().indexOf(s) !== -1 ? s : null; }
    const kalpHTML = (n) => '❤️'.repeat(Math.max(0, n)) + '<span style="opacity:.25;filter:grayscale(1)">' + '❤️'.repeat(Math.max(0, 3 - n)) + '</span>';
    function durumHTML(tid, st) {
        const sat = (a, b, c) => '<div class="z3-sat' + (c ? ' ' + c : '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
        const cub = (v, mx, rk) => '<div class="z3-cub"><i style="width:' + Math.max(0, Math.min(100, v / Math.max(1, mx) * 100)).toFixed(1) + '%;background:' + rk + '"></i></div>';
        let d = '';
        if (tid === 'otobus') {
            const y = yerOf(st);
            d += '<div class="z3-duraklar">' + Array.from({ length: hedefDurak(st) }, (_, k) => '<span class="' + (k + 1 < st.durak ? 'gecti' : k + 1 === st.durak && !st.vardi ? 'simdi' : '') + '">' + (k + 1 < st.durak ? '✅' : '🚏') + '</span>').join('<i></i>') + '<i></i><span class="' + (st.vardi ? 'gecti' : '') + '">🚁</span></div>';
            d += sat('Otobüs', st.ariza ? '<b style="color:#ff6b6b">🔧 MOTOR DURDU · ' + (st.tamir || 0) + '/2 tamir</b>' : kalpHTML(st.kalp) + (st.panzehir ? ' 💉' : ''));
            d += sat(st.vardi ? '🚁 Güvenli bölge' : y.ik + ' ' + y.ad, st.vardi ? (st.kurtarilan || 0) + ' kasabalı kurtarıldı' : '🧟 ' + (st.zs || []).length + ' zombi yolda');
        } else if (tid === 'siginak') {
            const e = st.evler[st.i], v = st.savun, H = haritaOf(st), noktalar = (n, top, sn) => '<span class="z3-gur">' + Array.from({ length: top }, (_, k) => '<i class="' + (k < n ? sn : '') + '"></i>').join('') + '</span>';
            d += sat(H.ik + ' ' + (GECELER.indexOf(st.harita) + 1) + '. gece · ' + H.ad + (st.karanlik ? ' · <b style="color:#ffd23f">⚡ karanlık</b>' : ''), '', 'ince');
            d += sat('🛡️ Sığınağa giden', '<b>' + st.kasa + '</b> / ' + st.hedef + ' malzeme') + cub(st.kasa, st.hedef, 'linear-gradient(90deg,#3ddc84,#a3e635)');
            if (v) {
                const z = savOn(st); d += sat('🪵 Kalkan', noktalar(v.kalkan, v.top, 'y'));
                d += sat('🧟 Gelen zombi', v.zs.length + (z ? ' · en yakın ' + z.d + ' adım' : ''));
            } else {
                d += sat('🎒 Çanta', (st.canta.length ? st.canta.join('') : 'boş') + (st.kova ? ' <b style="color:#ff6b6b">· 🧟 kovalıyor!</b>' : ''));
                d += sat('🔊 Gürültü', noktalar(st.gurultu, GURULTU_MAX, st.gurultu >= 3 ? 'k' : 'a'));
                if (st.kova) d += sat('🧟 Kovalamaca', '🧟'.repeat(st.kova.z) + ' kaldı', 'ince'); else if (parcaVar(st, 'telsiz') && st.evler[st.i + 1]) d += sat('📻 Sonraki ' + H.ev, evKalan(st.evler[st.i + 1]) + ' malzeme' + (st.evler[st.i + 1].sandik ? ' · 💎 sandık' : ''), 'ince');
                void e;
            }
        } else {
            const o = OLAYLAR[st.olay] || OLAYLAR[0];
            d += sat('🏰 Kale', '<b>' + st.kale + '</b> / ' + kaleMax(st)) + cub(st.kale, kaleMax(st), st.kale <= kaleMax(st) * 0.3 ? 'linear-gradient(90deg,#ff4d4d,#ff9a3d)' : 'linear-gradient(90deg,#5be38a,#a3e635)');
            d += sat('🌙 ' + st.dalga + '. dalga', o.ik + ' ' + o.ad + ' · 🧟 ' + (st.zs || []).length);
        }
        d += sat('Tur ' + Math.min(st.tur, st.turSay) + ' / ' + st.turSay, buTurAtan(st) + ' / ' + atabilenler().length + ' attı', 'ince');
        return d;
    }
    function kararHTML(tid, st) {
        if (st.faz !== 'oyun') return '';
        if (tid === 'otobus' && st.kavsak) {
            const a = YERLER[st.kavsak.a], b = YERLER[st.kavsak.b], z = (y) => y.z > 1.05 ? 'zor' : y.z < 0.95 ? 'kolay' : 'orta';
            return '<div class="z3-karar"><b>🛑 KAVŞAK! Bekleyenler el kaldırsın: sol mu, sağ mı?</b><div class="z3-kb"><button type="button" data-z3="kavsak-a" class="sol"><em>⬅️ ' + a.ik + ' ' + esc(a.ad) + '</em><small>' + esc(a.alt) + ' · ' + z(a) + '</small></button><button type="button" data-z3="kavsak-b" class="sag"><em>➡️ ' + b.ik + ' ' + esc(b.ad) + '</em><small>' + esc(b.alt) + ' · ' + z(b) + '</small></button></div><span class="z3-not">Dokunulmazsa sol yol seçilir.</span></div>';
        }
        if (tid === 'siginak' && !st.haritaSecildi && !st.kova && !Object.keys(st.atan || {}).length) {
            const y = yuvaOf(st);
            return '<div class="z3-karar z3-harita"><b>' + (y ? '🏠 ' + esc(y.ad) + ' · ' : '') + 'Bu gece nereye gidiyoruz?' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-31') : '') + '</b><div class="z3-kb bes">' + GECELER.map((k, j) => { const h = HARITA[k]; return '<button type="button" data-z3="harita-' + k + '" class="' + (st.harita === k ? 'on' : '') + '"><em>' + h.ik + ' ' + (j + 1) + '.&nbsp;gece' + (y && j < (y.gece || 0) ? ' ✓' : '') + '</em><strong>' + esc(h.ad) + '</strong><small>' + esc(h.alt) + '</small></button>'; }).join('') + '</div>' + (y ? '<button type="button" class="z3-yuva-ac" data-z3="yuva">🏠 Sığınağımıza bak · ' + y.p.length + '/' + PARCA.length + ' parça · elde ' + y.mal + ' malzeme</button>' : '') + '<span class="z3-not">Seçilmezse sarı çerçeveli gece oynanır.</span></div>';
        }
        if (tid === 'siginak' && st.kova) {
            const z = st.kova.z;
            return '<div class="z3-karar z3-kova"><b>🧟 KOVALAMACA! ' + '🧟'.repeat(z) + '</b><span class="z3-kova-yazi">Her iyi ok bir zombiyi devirir. ' + (z > 1 ? 'Hepsi' : 'O') + ' devrilirse çantadaki <b>' + st.canta.length + '</b> malzeme kurtulur' + (st.kova.faz >= 1 ? ', yoksa çanta gider.' : '.') + ' Bekleyenler yerinde KOŞSUN! 🏃</span></div>';
        }
        if (tid === 'siginak') {
            if (st.savun || st.kacti || _kilit) return '';
            const e = st.evler[st.i], H = haritaOf(st), n = st.canta.length; odaHazirla(st);
            return '<div class="z3-karar"><b>👉 Bekleyenler göstersin: hangi oda?</b><div class="z3-kb dort">' + [0, 1, 2].map((k) => { const o = e.odalar[k], gor = odaGorunur(st, o), dolu = odaDolu(e, k), g = iskaGurultu(st, k); return '<button type="button" data-z3="oda-' + k + '"' + (dolu ? '' : ' disabled') + ' class="' + (st.oda === k ? 'on' : '') + '"><em>' + H.odalar[k][0] + ' ' + H.odalar[k][1] + '</em><small>' + (!dolu ? 'boş' : gor ? '📦 ' + o.esya.length + (k === 2 && e.sandik ? ' + 💎' : '') + ' · 😴 ' + uyuyan(k) + ' · ıska +' + g : '❓ sisli · ıska +' + g) + '</small></button>'; }).join('')
                + '<button type="button" data-z3="don" class="don"' + (st.karar && n ? '' : ' disabled') + '><em>🛡️ DÖN!</em><small>' + (n ? n + ' malzeme' + (hediye(n) ? ' + ' + hediye(n) + ' hediye' : '') + ', gürültü sıfır' : 'çanta boş') + '</small></button></div></div>';
        }
        if (tid === 'kapinobeti') {
            return '<div class="z3-karar ince"><b>' + (st.sec == null ? '👉 Bekleyenler en tehlikeli kapıyı GÖSTERSİN!' : SERIT_OK[st.sec] + ' ' + SERIT_AD[st.sec] + ' seçildi') + '</b><div class="z3-kb uc">' + [0, 1, 2].map((s) => { const zs = st.zs.filter((z) => z.s === s), en = zs.length ? Math.max(0, Math.round(-Math.max.apply(null, zs.map((z) => z.z)))) : null; return '<button type="button" data-z3="kapi-' + s + '" class="' + (st.sec === s ? 'on' : '') + (kpEnTehlikeli(st) === s && zs.length ? ' tehlike' : '') + '"><em>' + SERIT_OK[s] + ' ' + SERIT_AD[s] + '</em><small>🧟 ' + zs.length + (en != null ? ' · en yakın ' + en + ' m' : '') + '</small></button>'; }).join('') + '</div></div>';
        }
        return '';
    }
    function gerilimOf(st) { if (st.faz !== 'oyun') return 0; if (st.savun) { const z = savOn(st), y = st.savun.kalkan <= 1; return z && z.d <= 1 ? (y ? 2 : 1) : 0; } return st.kova ? 3 : st.gurultu >= 4 ? 2 : st.gurultu >= 3 ? 1 : 0; }
    // alttaki kartlar puan panelinin (dok) altına girmesin: sağdaki panelin kapladığı genişlik ölçülür; gözcü / sığınak açıkken panel gizlenir
    function dokOlc(tid) { const k = panel(tid) && panel(tid).querySelector('.z3-sahne'), d = $('km-oyun-dok'), w = $('km-oyun-wrap'); if (!k) return; if (w) w.classList.toggle('z3-ortu', !!($('z3-goz') || $('z3-yuva'))); let g = 0, alt = 0; if (d) { const a = k.getBoundingClientRect(), b = d.getBoundingClientRect(); if (b.width && b.top < a.bottom) { if (innerWidth > 860 && b.left > a.left + 260) g = Math.max(0, a.right - b.left); else if (innerWidth <= 860 && b.width > a.width * 0.8) alt = Math.max(0, a.bottom - b.top); } } k.style.setProperty('--z3-dok', Math.round(g) + 'px'); k.style.setProperty('--z3-altbos', Math.round(alt) + 'px'); }
    function hud(tid) {
        const p = panel(tid); if (!p || !$('z3-hud')) return;
        const st = durum(tid), l = atabilenler(), s = aktifSporcu();
        const esik = s ? esikOf(ortalama(s)) : 7;
        const hedefSvg = '<svg viewBox="0 0 40 40" class="z3-hedef" data-esik="' + esik + '" aria-hidden="true"><circle class="m" cx="20" cy="20" r="19"/><circle class="k" cx="20" cy="20" r="13"/><circle class="s" cx="20" cy="20" r="6.5"/></svg>';
        $('z3-sira').innerHTML = st.faz === 'son' ? '<div class="z3-sira-yazi"><small>OYUN BİTTİ</small><b>' + OYUN[tid].ikon + ' ' + esc(OYUN[tid].ad) + '</b></div>'
            : s ? avatar(s, 52) + '<div class="z3-sira-yazi"><small>SIRADA · ' + st.tur + '. TUR</small><b>' + esc(ilkAd(s.ad)) + '</b><em>İyi ok: ' + esikYazi(esik) + (tid === 'siginak' && st.kova ? ' → 🧟 devirir' : tid === 'siginak' && st.savun ? ' → 🧟 geri gider' : '') + '</em>' + (tid === 'siginak' && !st.kova && !st.kacti && !st.savun && st.evler && st.evler[st.i] && st.evler[st.i].sandik && st.oda === 2 ? '<em class="z3-sandik-yazi">💎 Sandık: ' + ustYazi(ustEsik(esik)) + '</em>' : '') + '</div>' + hedefSvg
                : '<div class="z3-sira-yazi"><small>' + st.tur + '. TUR</small><b>Sporcuya dokun</b></div>';
        $('z3-durum').innerHTML = durumHTML(tid, st);
        $('z3-serit').innerHTML = l.map((k) => { const key = kimlik(k), atti = (st.atan[key] || 0) >= st.tur, su = s === k && st.faz !== 'son'; return '<span class="z3-k' + (su ? ' su' : atti ? ' atti' : '') + '" data-km-sec="' + liste().indexOf(k) + '" style="--r:' + renk(tid, liste().indexOf(k)) + '" title="' + esc(k.ad) + '">' + avatar(k, 34) + '</span>'; }).join('');
        $('z3-kural').textContent = tid === 'siginak' ? haritaOf(st).ik + ' ' + haritaOf(st).alt : OYUN[tid].kural;
        $('z3-kararlar').innerHTML = kararHTML(tid, st);
        if (tid === 'siginak') { const sh = p.querySelector('.z3-sahne'), ger = gerilimOf(st); if (sh) { sh.classList.toggle('ger1', ger === 1); sh.classList.toggle('ger2', ger === 2); sh.classList.toggle('kova', ger === 3); } }
        const sb = $('z3-sessiz'); if (sb) { const he = tid === 'siginak' && st.faz === 'oyun' && st.muzik && !st.heykel, go = tid === 'siginak' && !he && gozVar(st); sb.hidden = _kilit || !(he || go); if (he) { sb.dataset.z3 = 'heykel'; sb.textContent = '🗿 Müzik durdu! Hepsi heykel olunca dokun'; } else if (go) { sb.dataset.z3 = 'goz'; sb.textContent = '👀 Gözcüler hazır mı?'; } }
        dokOlc(tid);
        if (st.faz === 'son' && !$('z3-son')) sonKart(tid);
        if (st.faz !== 'son') { const sk = $('z3-son'); if (sk) sk.remove(); }
        if (G3 && G3.tid === tid) {
            if (tid === 'otobus') aticiGuncelle(tid);
            if (tid === 'kapinobeti') { kaleSecGoster(st); kaleAticiGuncelle(); G3.sisVar = !!(OLAYLAR[st.olay] || {}).sis; }
            if (tid === 'siginak') { G3.ger = gerilimOf(st); G3.evI = st.i; if (!_kilit) { icEsitle(st); kovaEsitle(st); savEsitle(st, false); } }
            if (tid === 'siginak' && G3.ekip) { const l2 = atabilenler(), s2 = aktifSporcu(), i0 = s2 ? l2.indexOf(s2) : 0, imza = [0, 1, 2].slice(0, Math.min(3, l2.length)).map((k) => kimlik(l2[(Math.max(0, i0) + k) % l2.length])).join(','); if (imza !== G3.ekipImza) ekipKur(tid); }
        }
        if (!G3) duz2B(tid);
    }
    function sonKart(tid) {
        const st = durum(tid), kap = panel(tid).querySelector('.z3-sahne'); if (!kap) return;
        const r = st.sonuc || { kazandi: false, yildiz: 0 }, adlar = st.finalAdlar || atabilenler().map((s) => ilkAd(s.ad));
        const yild = ''; // v518: yıldız yok
        let h = '', p = '';
        if (tid === 'otobus') { h = r.kazandi ? '🚁 GÜVENLİ BÖLGEYE VARDIK!' : '🚌 YOLDA KALDIK'; p = r.kazandi ? 'Otobüs ' + hedefDurak(st) + ' durağı geçti, kalan kalp: ' + st.kalp + (st.kurtarilan ? ' · ' + st.kurtarilan + ' kasabalı da kurtarıldı' : '') + '.' : 'Herkes attı. Otobüs ' + (st.durak - 1) + '. durağa kadar geldi. Yeniden oynayınca yollar başka olacak.'; }
        else if (tid === 'siginak') { const sg = GECELER[(GECELER.indexOf(st.harita) + 1) % GECELER.length]; h = r.kazandi ? (st.savun ? '🌅 SIĞINAK AYAKTA!' : '🌅 SABAH OLDU!') : '🌅 SABAH OLDU, MALZEME AZ'; p = 'Bu gece sığınağa ' + st.kasa + ' malzeme geldi (hedef ' + st.hedef + ').' + (r.kazandi ? ' Sıradaki gece: ' + HARITA[sg].ad + '.' : ' Aynı geceyi yeniden deneyebilirsiniz.'); }
        else { h = r.kazandi ? '🌅 SABAH OLDU, KALE AYAKTA!' : '🏚️ KALE DÜŞTÜ'; p = r.kazandi ? st.dalga + '. dalgaya kadar dayandınız, kalenin canı ' + st.kale + '/' + kaleMax(st) + '.' : 'Zombiler içeri girdi. Yeniden oynayınca dalgalar başka gelecek.'; }
        const d = document.createElement('div'); d.id = 'z3-son'; d.className = 'z3-son' + (r.kazandi ? ' kazan' : ' kayip');
        d.innerHTML = '<div class="z3-son-ic"><h2>' + h + '</h2>' + yild + '<p>' + esc(p) + '</p><p class="z3-hep">Hep birlikte:</p><div class="z3-son-adlar">' + adlar.map((a) => '<span>' + esc(a) + '</span>').join('') + '</div><div class="z3-son-btn">' + (tid === 'siginak' && yuvaAl(st.yuva) ? '<button type="button" class="yuva" data-z3="yuva">🏠 Sığınağa ne kuralım?</button>' : '') + '<button type="button" data-z3="yeniden">↺ Yeniden oyna</button></div></div>';
        kap.appendChild(d);
    }
    function duz2B(tid) {
        const z = $('z3-2b'); if (!z) return; const st = durum(tid);
        if (tid === 'otobus') { const zs = (st.zs || []).slice().sort((a, b) => b.z - a.z); z.innerHTML = '<div class="z3-2b-yol"><span class="bus">🚌</span>' + zs.map((q) => '<span style="opacity:' + Math.max(0.35, 1 + q.z / 20).toFixed(2) + '">' + (q.tip === 'k' ? '🏃' : '🧟') + '</span>').join('') + '</div>'; }
        else if (tid === 'siginak') {
            const eik = { mahalle: '🏠', hastane: '🏥', orman: '🛖', panayir: '🎪', yuva: '🏠' }[st.harita || 'mahalle'], y = yuvaOf(st), H = haritaOf(st), e = st.evler[st.i], sg = '<span class="sig">🛡️' + (y ? y.p.map((q) => PARCA.find((x) => x.id === q).ik).join('') : '') + '<b>' + st.kasa + '</b></span>';
            if (st.savun) { z.innerHTML = '<div class="z3-2b-sokak">' + sg + Array.from({ length: SAV_D }, (_, k) => '<span class="ev su">' + (st.savun.zs.filter((q) => q.d === k + 1).map(() => '🧟').join('') || '·') + '<b>' + (k + 1) + '</b></span>').join('') + '</div>'; return; }
            z.innerHTML = '<div class="z3-2b-sokak">' + sg + st.evler.map((q, k) => '<span class="ev' + (k === st.i && !st.kacti ? ' su' : '') + '">' + eik + '<b>' + (st.harita === 'orman' && !parcaVar(st, 'kule') ? '?' : evKalan(q)) + (q.sandik ? '💎' : '') + '</b></span>').join('') + '</div>' + (st.kova ? '<div class="z3-2b-kova">🛡️🏃🏃 ' + '🧟'.repeat(st.kova.z) + '</div>' : '<div class="z3-2b-ic">' + [2, 0, 1].map((k) => '<div class="' + (k === 2 ? 'ust ' : '') + (st.oda === k ? 'on' : '') + '">' + H.odalar[k][0] + ' ' + (odaGorunur(st, e.odalar[k]) ? e.odalar[k].esya.join('') + (k === 2 && e.sandik ? '💎' : '') + ' ' + '😴'.repeat(uyuyan(k)) : '❓') + '</div>').join('') + '</div>');
        }
        else { z.innerHTML = '<div class="z3-2b-kale">' + [0, 1, 2].map((s) => '<div class="ser' + (st.sec === s ? ' on' : '') + '">' + st.zs.filter((q) => q.s === s).sort((a, b) => a.z - b.z).map((q) => '<span>' + (q.tip === 't' ? '🦍' : q.tip === 'k' ? '🏃' : '🧟') + '</span>').join('') + '<b>' + SERIT_OK[s] + ' 🚪</b></div>').join('') + '</div><div class="z3-2b-sur">🏰 ' + st.kale + '/' + kaleMax(st) + '</div>'; }
    }

    /* ================================================================ seri */
    let _kilit = false, _z = [], _bekleyenTur = null;
    const sonra = (fn, ms) => { const t = setTimeout(fn, ms); _z.push(t); };
    const zTemizle = () => { _z.forEach(clearTimeout); _z = []; };
    const SINIF_RENK = { iyi: 0xffd23f, orta: 0x6ab8ff, iska: 0x9aa0aa };
    function z3Seri(tid, s, i, kaydedilecek, done) {
        if (_bekleyenTur) { const f = _bekleyenTur; _bekleyenTur = null; try { f(); } catch (e) { } }
        zTemizle();
        const st = durum(tid), bit = () => { _kilit = false; try { done(); } catch (e) { } hud(tid); };
        if (st.faz !== 'oyun') { try { done(); } catch (e) { } return; }
        _kilit = true;
        const n = Math.max(1, atabilenler().length), key = kimlik(s), esik = esikOf(ortalama(s));
        const pl = (kaydedilecek || []).map((k) => puan(k.puan)), sn = pl.map((p) => sinifla(p, esik)), adi = ilkAd(s.ad);
        // seri başı
        let basNot = null;
        if (tid === 'otobus' && st.kavsak) { const y = otoKavsakSec(st, 'a', n); basNot = '⬅️ Yol seçilmedi: ' + y.ik + ' ' + y.ad; }
        if (tid === 'siginak') { gozKapat(); yuvaKapat(tid); if (!st.haritaSecildi) { yuvaOf(st); st.haritaSecildi = true; } const r0 = sigSeriBasi(st); if (r0.karanlik) { basNot = '⚡ ELEKTRİK KESİLDİ!\nkaranlıkta iyi ok 1 fazla malzeme alır'; if (G3) { G3.karanlikHedef = 1; G3.simsekT = 0.3; } SES.gicirti(); } else if (G3) G3.karanlikHedef = 0; }
        if (tid === 'kapinobeti') { const r0 = kpSeriBasi(st); if (r0.oto) basNot = SERIT_OK[st.sec] + ' En tehlikeli kapı: ' + SERIT_AD[st.sec]; }
        if (G3 && G3.tid === tid && tid !== 'siginak') zombileriEsitle(tid, false); // kavşak kendiliğinden seçildiyse yeni zombiler oklardan önce sahneye
        const okFn = tid === 'otobus' ? otoOk : tid === 'siginak' ? sigOk : kpOk;
        const once = JSON.parse(JSON.stringify(st));
        const evler = sn.map((c, j) => tid === 'siginak' ? sigOk(st, c, pl[j] >= ustEsik(esik)) : okFn(st, c));
        st.okTop += pl.length; st.iyiTop += sn.filter((c) => c === 'iyi').length;
        st.atan[key] = st.tur; st.katki[key] = (st.katki[key] || 0) + sn.filter((c) => c === 'iyi').length;
        const son = tid === 'otobus' ? otoSeriSonu(st) : tid === 'siginak' ? sigSeriSonu(st, st.tur) : kpSeriSonu(st, n);
        const turBitti = herkesAtti(st), sonTur = turBitti && st.tur >= st.turSay;
        if (sonTur) bitirHesapla(tid, st);
        if (tid === 'siginak') yuvaYatir(st);
        kaydet(tid);
        const cizili = !!panel(tid);
        if (!cizili) { if (turBitti && !sonTur) { st.tur++; kaydet(tid); } return bit(); }
        if (basNot) afis(basNot, '#ffd23f');
        const g0 = basNot ? 1.1 : 0, ARA = 0.45;
        // oklar
        evler.forEach((ev, j) => sonra(() => okGorsel(tid, s, sn[j], ev, once, st), (g0 + j * ARA) * 1000));
        const okBitti = g0 + evler.length * ARA + 0.4;
        sonra(() => { seriSonuGorsel(tid, son, st); hud(tid); }, okBitti * 1000);
        const bek = (okBitti + seriSonuSure(tid, son)) * 1000;
        if (turBitti) _bekleyenTur = () => turSonu(tid, null, sonTur);
        sonra(() => { if (turBitti) { if (!_bekleyenTur) return bit(); _bekleyenTur = null; turSonu(tid, bit, sonTur); } else bit(); }, bek);
        void adi;
    }
    function okBas(tid) {
        const T = THREE;
        if (tid === 'otobus') return new T.Vector3(-0.75, 3.5, 0.5);
        if (tid === 'siginak') return G3 && G3.ekip ? G3.ekip.position.clone().add(new T.Vector3(0, 1.2, 0)) : new T.Vector3(0, 1.2, -3);
        const s = aktifSporcu(), c = s && G3 && G3.cocuklar[kimlik(s)]; return c ? c.position.clone().add(new T.Vector3(0, 1, -0.3)) : new T.Vector3(0, 3.5, 0);
    }
    function okGorsel(tid, s, sinif, ev, once, st) {
        if (!G3 || !G3.dunya || typeof THREE === 'undefined') { hud(tid); return; }
        const T = THREE, rk = SINIF_RENK[sinif], css = sinif === 'iyi' ? '#ffd23f' : sinif === 'orta' ? '#7cc4ff' : '#aab';
        const bas = okBas(tid);
        if (tid === 'siginak') {
            if (once.savun) return savGorsel(tid, ev, bas, rk, sinif);
            if (ev.sonuc === 'kaciyor') return; // sığınakta güvende: ek yazı yok (sade ekran)
            if (ev.sonuc === 'kovaliyor' || ev.sonuc === 'devirdi' || ev.sonuc === 'kurtuldu') { kovaOk(tid, ev, bas, rk, sinif); return; }
            const e3 = G3.ev3 && G3.ev3[once.i]; let hed = icHedef(ev.oda) || (e3 ? e3.position.clone().add(new T.Vector3(0.8, 1.7, 1.6)) : new T.Vector3(0, 1.5, -6));
            icSecGoster(Object.assign({}, once, { oda: ev.oda }));
            if (ev.sonuc === 'sandik' && e3 && e3.userData.sandik) hed = e3.userData.sandik.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, 0.4, 0));
            const isk = sinif === 'iska';
            okAt(bas, isk ? hed.clone().add(new T.Vector3((Math.random() - 0.5) * 1.4, 0.5, 0)) : hed, rk, 0, () => {
                if (ev.sonuc === 'al') { SES.cin(); ev.l.forEach((x, k) => sonra(() => { const m = G3 && G3.ic && G3.ic.esya[ev.oda].pop(); if (m) m.visible = false; esyaUcur(tid, x, hed); }, k * 220)); yuzen(tid, ev.l.join('') + ' +' + ev.adet, hed.clone().setY(hed.y + 1), '#a3e635'); }
                else if (ev.sonuc === 'sandik') sandikAc(tid, once.i, hed);
                else if (ev.sonuc === 'kilitli') yuzen(tid, '🔒 sandık kilitli', hed, '#ffd23f');
                else if (ev.sonuc === 'bos') yuzen(tid, '📭 oda boş', hed, '#cfd8ff');
                else if (ev.sonuc === 'sessiz') yuzen(tid, '🤫 sessiz', hed, '#7cc4ff');
                else if (ev.sonuc === 'duyulmadi') yuzen(tid, once.heykel ? '🗿 duyulmadı' : '💡 duyulmadı', hed, '#7cc4ff');
                else if (ev.sonuc === 'kopek') { ton(520, 0.1, 0.08, 0, 'square', 300); ton(480, 0.12, 0.08, 0.16, 'square', 260); yuzen(tid, '🐕 köpek zombiyi oyaladı', hed, '#ffd23f'); }
                else if (ev.sonuc === 'gurultu') { SES.vurus(); yuzen(tid, '🔊 +' + ev.g + ' gürültü', hed, '#ff9a7a'); uyananlariSars(once.i); if (G3) G3.gozAc = 2.2; if (st.gurultu >= 3) SES.adim(0.3); }
                else if (ev.sonuc === 'uyandi') uyandiGorsel(tid, once.i, ev);
                hud(tid);
            });
            return;
        }
        let m = ev.id != null ? G3.zm[ev.id] : null;
        const hed = m ? m.position.clone().add(new T.Vector3(0, 1.3 * m.userData.s, 0)) : (tid === 'kapinobeti' ? new T.Vector3(SERIT[once.sec != null ? once.sec : 1], 0.3, -8) : new T.Vector3((Math.random() - 0.5) * 4, 0.3, -10));
        const iskaHed = hed.clone().add(new T.Vector3((Math.random() - 0.5) * 5, 1.5 + Math.random(), -5));
        okAt(bas, ev.sonuc === 'iska' ? iskaHed : hed, rk, 0, () => {
            if (ev.sonuc === 'oldu' && m) { delete G3.zm[ev.id]; SES.vurus(); zombiOl(m, tid === 'kapinobeti' ? 0xffd23f : 0x9be15d); yuzen(tid, '💥', hed, css); }
            else if (ev.sonuc === 'itildi' && m) { SES.vurus(); zombiItil(m); const z0 = m.position.z; an(0.4, (p) => { m.position.z = z0 - 2.5 * kolay(p); }); yuzen(tid, '↩ geri', hed, css); }
            else if (ev.sonuc === 'zirh' && m) { SES.vurus(); zombiItil(m); kivilcim(hed, 0xcfd6e2, 14, 4); yuzen(tid, '🛡️ zırh kırıldı!', hed, '#ffd23f'); }
            else if (ev.sonuc === 'tamir') { SES.cin(); yuzen(tid, ev.bitti ? '🔧 MOTOR ÇALIŞTI!' : '🔧 tamir 1/2', new T.Vector3(0, 3, 0), '#a3e635'); if (ev.bitti) SES.korna(); }
            else if (ev.sonuc === 'kurtar') { SES.cin(); yuzen(tid, '🙋 kasabalı kurtarıldı', hed, '#a3e635'); }
            else if (ev.sonuc === 'bos') yuzen(tid, tid === 'kapinobeti' ? 'bu kapı boş!' : 'yol boş', hed, '#cfd8ff');
            else yuzen(tid, 'ıska', iskaHed, '#9aa');
            hud(tid);
        });
        void st;
    }
    function savGorsel(tid, ev, bas, rk, sinif) {
        const T = THREE, m = ev.id != null ? G3.savZ[ev.id] : null, hed = m ? m.position.clone().add(new T.Vector3(0, 1.3, 0)) : new T.Vector3(-3, 0.4, -4);
        okAt(bas, sinif === 'iska' ? hed.clone().add(new T.Vector3(2, 1.6, -2)) : hed, rk, 0, () => {
            if (ev.sonuc === 'geri' && m) { delete G3.savZ[ev.id]; SES.vurus(); SES.cin(0.15); kivilcim(hed, 0xffd23f, 12, 4); const x0 = m.position.x; m.rotation.y = Math.PI / 2; m.userData.yurUntil = G3.t + 2; an(1.3, (q) => { m.position.x = x0 + 11 * q; m.scale.setScalar(m.userData.s * (1 - q * q) + 0.001); }, () => { if (G3 && G3.dunya) G3.dunya.remove(m); temizle(m); }); esyaUcur(tid, sec(ESYA), hed); yuzen(tid, '🏃 kaçtı! +1', hed, '#a3e635'); }
            else if (ev.sonuc === 'itildi' && m) { SES.vurus(); zombiItil(m); const x0 = m.position.x; an(0.4, (q) => { m.position.x = x0 + 1.6 * kolay(q); }); yuzen(tid, '↩ geri', hed, '#7cc4ff'); }
            else yuzen(tid, ev.sonuc === 'yolbos' ? 'yol boş' : 'ıska', hed, '#cfd8ff');
            hud(tid);
        });
    }
    function esyaUcur(tid, esya, nereden) {
        if (!G3 || !G3.ekip) return; const sp = emojiSp(esya, 0.9); sp.position.copy(nereden); G3.dunya.add(sp);
        const hed = G3.ekip.position.clone().add(new THREE.Vector3(0, 1.6, 0)), b = nereden.clone();
        an(0.7, (p) => { sp.position.lerpVectors(b, hed, p); sp.position.y += Math.sin(Math.PI * p) * 1.6; }, () => { if (G3 && G3.dunya) G3.dunya.remove(sp); temizle(sp); });
    }
    function uyananlariSars(i) { const e = G3 && G3.ev3 && G3.ev3[i]; if (!e) return; e.userData.zs.forEach((z) => { const u = z.userData; an(0.5, (p) => { u.piv.rotation.z = Math.sin(p * Math.PI * 5) * 0.25 * (1 - p); }); }); }
    function uyandiGorsel(tid, i, ev) {
        SES.sigrama(); SES.alarm(); SES.hirlama(0.2);
        if (G3) { G3.sars = 0.9; G3.simsekT = 0.05; }
        const sh = panel(tid) && panel(tid).querySelector('.z3-sahne'); if (sh) { sh.classList.remove('z3-irkil'); void sh.offsetWidth; sh.classList.add('z3-irkil'); }
        afis('🧟 ZOMBİLER UYANDI!\nKOVALAMACA: iyi ok zombiyi devirir!', '#ff6b6b');
        icKaldir(); const e = G3 && G3.ev3 && G3.ev3[i]; if (!e) return;
        const cik = e.position.clone().add(new THREE.Vector3(0, 0, 2.6));
        e.userData.zs.forEach((z) => { z.visible = false; if (z.userData.zz) z.userData.zz.visible = false; });
        G3.kovaZ = G3.kovaZ || []; kovaEsitle(durum(tid), cik, ev.z);
        ekipYuru(-13, 1.6);
    }
    const ustYazi = (u) => u >= 10 ? 'tam ortaya (10 ya da X)' : esikYazi(u);
    function sandikAc(tid, i, hed) {
        SES.hazine(); kivilcim(hed, 0xffd23f, 34, 6); kivilcim(hed, 0xffffff, 12, 4);
        afis('💎 ALTIN SANDIK!\n+' + SANDIK + ' malzeme çantaya', '#ffd23f');
        const e = G3 && G3.ev3 && G3.ev3[i], sd = e && e.userData.sandik;
        if (sd) { e.userData.sandik = null; const k = sd.userData.kapak; an(0.5, (q) => { k.rotation.x = -kolay(q) * 1.9; }, () => { an(0.9, (q) => { sd.scale.setScalar(1 - q * 0.999); }, () => { if (sd.parent) sd.parent.remove(sd); temizle(sd); }, 0.8); }); }
        for (let k = 0; k < SANDIK; k++) sonra(() => esyaUcur(tid, '💎', hed), 180 * k);
    }
    function kovaOk(tid, ev, bas, rk, sinif) {
        const T = THREE, L = G3.kovaZ || [], z = L[L.length - 1];
        const hed = z ? z.position.clone().add(new T.Vector3(0, 1.7, 0)) : bas.clone().add(new T.Vector3(3, 0.3, 0));
        const iska = sinif !== 'iyi', ah = iska ? hed.clone().add(new T.Vector3(1.5 + Math.random() * 2, 1.2 + Math.random(), -1.5)) : hed;
        okAt(bas, ah, rk, 0, () => {
            if (iska) { SES.hirlama(); if (z) { const x0 = z.position.x; z.userData.yurUntil = G3.t + 0.6; an(0.5, (q) => { z.position.x = x0 - 0.35 * q; }); } yuzen(tid, sinif === 'orta' ? '🧟 yaklaşıyor!' : 'ıska', ah, '#ff9a7a'); }
            else { SES.vurus(); if (z) { L.pop(); zombiOl(z, 0xffd23f); } yuzen(tid, '💥 devrildi!', hed, '#ffd23f'); if (ev.sonuc === 'kurtuldu') kurtulduGorsel(tid, ev.kayit); }
            hud(tid);
        });
    }
    function kurtulduGorsel(tid, kayit) {
        sonra(() => {
            SES.zil(); afis('🛡️ KURTULDUK!\n' + (kayit ? '+' + kayit + ' malzeme sığınağa' : 'herkes sığınakta'), '#a3e635');
            if (G3 && G3.sigIk) { const ik = G3.sigIk; kivilcim(ik.position.clone().add(G3.sigIk.parent.position), 0x6aff8a, 26, 5); an(0.6, (q) => { const s = 1.4 * (1 + Math.sin(Math.PI * q) * 0.5); ik.scale.set(s, s, 1); }); }
        }, 450);
    }
    function sigDonusGorsel(tid, kayit) {
        if (!G3 || !G3.sigIk || !G3.ekip) return; const ik = G3.sigIk, sp = G3.sigIk.parent.position;
        const hed = sp.clone().add(new THREE.Vector3(0, 1.6, 1.8)), bas = G3.ekip.position.clone().add(new THREE.Vector3(0, 1.6, 0));
        for (let k = 0; k < Math.min(8, kayit); k++) { const e = emojiSp(sec(ESYA), 0.7); e.position.copy(bas); G3.dunya.add(e); an(0.6, (q) => { e.position.lerpVectors(bas, hed, q); e.position.y += Math.sin(Math.PI * q) * 1.4; }, () => { if (G3 && G3.dunya) G3.dunya.remove(e); temizle(e); if (k === 0) SES.cin(); }, k * 0.12); }
        sonra(() => { if (!G3) return; kivilcim(hed, 0x6aff8a, 22, 4); an(0.6, (q) => { const s = 1.4 * (1 + Math.sin(Math.PI * q) * 0.45); ik.scale.set(s, s, 1); }); }, 600 + Math.min(8, kayit) * 120);
    }
    function ekipYuru(x, sure, bit) {
        if (!G3 || !G3.ekip) { if (bit) bit(); return; } const e = G3.ekip, x0 = e.position.x; G3.ekipYurur = true;
        e.rotation.y = x < x0 ? -Math.PI / 2 : Math.PI / 2;
        an(sure, (p) => { e.position.x = x0 + (x - x0) * kolay(p); }, () => { G3.ekipYurur = false; e.rotation.y = 0; if (bit) bit(); });
    }
    function seriSonuSure(tid, son) {
        if (tid === 'otobus') return son.temiz ? (son.vardi ? 3.2 : 2.6) : son.isiran.length ? 1.8 : 1.2;
        if (tid === 'kapinobeti') return son.dalga ? 2.4 : son.vuran.length ? 1.7 : 1.1;
        return (son.kova === 'yakalandi' ? 2.2 : son.sav && son.sav.vuran.length ? 1.7 : 0.6) + (son.ev ? 1.4 : 0) + (son.muzik ? 0.8 : 0);
    }
    function seriSonuGorsel(tid, son, st) {
        if (!G3 || !G3.dunya) return;
        if (tid === 'otobus') {
            if (son.isiran.length) {
                son.isiran.forEach((id) => { const m = G3.zm[id]; if (m) { delete G3.zm[id]; const z0 = m.position.z; m.userData.yurUntil = G3.t + 1; an(0.5, (p) => { m.position.z = z0 + (1.2 - z0) * p; m.position.y = Math.sin(Math.PI * p) * 1.6; }, () => zombiOl(m, 0xff4d4d)); } });
                sonra(() => { SES.isirik(); afis(son.ariza ? '🔧 MOTOR DURDU!\n2 iyi ok tamir eder · bekleyenler ÇÖMELSİN!' : son.panzehir ? '💉 PANZEHİR KORUDU!\nısırık sayılmadı' : '🧟 OTOBÜSE ATLADI!\nbekleyenler hemen ÇÖMELSİN! ⬇️', son.panzehir ? '#a3e635' : '#ff6b6b'); if (G3 && G3.bus) { const b = G3.bus; an(0.8, (p) => { b.rotation.z = Math.sin(p * Math.PI * 6) * 0.04 * (1 - p); }); } }, 450);
            }
            zombileriEsitle(tid, false);
            if (son.temiz) sonra(() => { SES.korna(); afis(son.vardi ? '🚁 GÜVENLİ BÖLGE!\nkalanlar kasabalıları kurtarsın' : '🚌 YOL TEMİZ!\nkavşağa gidiyoruz', '#a3e635'); if (G3) G3.surus = 2.2; }, son.isiran.length ? 1200 : 300);
            else if (!son.isiran.length && st.zs.length) SES.hirlama();
        } else if (tid === 'kapinobeti') {
            son.vuran.forEach((id) => { const m = G3.zm[id]; if (m) { delete G3.zm[id]; zombiOl(m, 0xff4d4d); } });
            zombileriEsitle(tid, false);
            if (son.hasar) sonra(() => { SES.kapi(); afis('💥 KAPIYA VURDU! Kale −' + son.hasar + '\nbekleyenler kalkan olsun: kollar yukarı! 🙌', '#ff6b6b'); (G3 && G3.kapilar || []).forEach((k) => { const g = k.g; an(0.6, (p) => { g.position.z = Math.sin(p * Math.PI * 5) * 0.1 * (1 - p); }); }); }, 700);
            if (son.dalga) sonra(() => { const o = OLAYLAR[st.olay]; SES.hirlama(); afis('🌙 ' + st.dalga + '. DALGA\n' + o.ik + ' ' + o.ad + ': ' + o.alt + ' · kale +2', '#ffd23f'); }, son.hasar ? 1700 : 500);
            else if (!son.hasar) SES.hirlama();
        } else {
            if (son.kova === 'yakalandi') {
                const L = G3.kovaZ || []; G3.kovaZ = [];
                L.forEach((z, k) => { const x0 = z.position.x, ex = (G3.ekip ? G3.ekip.position.x : -13) + 1 + k * 0.6; z.userData.yurUntil = G3.t + 1; an(0.5, (q) => { z.position.x = x0 + (ex - x0) * q; z.position.y = Math.sin(Math.PI * q) * 0.8; }, () => sonra(() => zombiOl(z, 0xff4d4d), 900)); });
                sonra(() => { SES.isirik(); afis('🧟 YAKALADILAR!\n' + (son.kayip ? 'çantadaki ' + son.kayip + ' malzeme gitti' : 'neyse ki çanta boştu'), '#ff6b6b'); if (G3 && G3.ekip) { const e = G3.ekip; an(0.7, (q) => { e.rotation.z = Math.sin(q * Math.PI * 6) * 0.08 * (1 - q); }); } }, 450);
            } else if (son.karar) SES.cin();
            if (son.sav) {
                son.sav.vuran.forEach((id) => { const m = G3.savZ[id]; if (!m) return; delete G3.savZ[id]; const x0 = m.position.x; m.userData.yurUntil = G3.t + 1; an(0.6, (q) => { m.position.x = x0 + (-11.6 - x0) * q; }, () => zombiOl(m, 0xffd23f)); });
                savEsitle(st, false);
                if (son.sav.vuran.length) sonra(() => { SES.kapi(); if (G3) G3.sars = 0.5; afis('🪵 SIĞINAĞA VURDULAR!\n' + (son.sav.kapti ? son.sav.kapti + ' malzeme kaptılar' : 'kalkan ' + st.savun.kalkan + ' kaldı') + ' · bekleyenler: kollar yukarı! 🙌', '#ff6b6b'); }, 550); else SES.hirlama();
            }
            if (son.ev) sonra(() => { if (!G3 || G3.tid !== tid) return; icKaldir(); if (son.ev === 'sokak') { sahneOyunKur(tid); afis('🏘️ Yeni sokak!', '#ffd23f'); } else ekipYuru(evOnu(st.i), 1.1, () => icEsitle(durum(tid))); }, son.kova === 'yakalandi' ? 1900 : 350);
            if (son.muzik) sonra(() => { SES.gicirti(); afis('🎵 MÜZİK DURDU!\nbekleyenler HEYKEL olsun', '#ffd23f'); }, 700 + (son.ev ? 1200 : 0));
        }
    }
    function bitirHesapla(tid, st) {
        if (tid === 'siginak') { st.kasa += st.canta.length; st.canta = []; st.karar = false; }
        st.sonuc = tid === 'otobus' ? otoSonuc(st) : tid === 'siginak' ? sigSonuc(st) : kpSonuc(st);
        st.faz = 'son'; st.finalAdlar = atabilenler().map((s) => ilkAd(s.ad)); st.kavsak = null;
        atabilenler().forEach((s) => { const sp = typeof turnuvaDB !== 'undefined' && turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; if (!sp) return; const o = typeof rfxOyunStat === 'function' ? rfxOyunStat(sp) : (sp.oyun = sp.oyun || {}); o.zombi3b = o.zombi3b || {}; o.zombi3b[tid] = (o.zombi3b[tid] || 0) + 1; });
        try { if (typeof oyVeriKaydet === 'function') oyVeriKaydet(); } catch (e) { }
    }
    // Tur sonu: durum HEMEN hesaplanır (z3Seri içinde); burada yalnız tur sayacı + görsel.
    function turSonu(tid, sonraFn, sonTur) {
        const st = durum(tid), cizili = !!panel(tid) && !!sonraFn, son = () => { if (sonraFn) sonraFn(); };
        if (sonTur) {
            if (!cizili) return son();
            const r = st.sonuc || {};
            SES.zil(); afis((r.kazandi ? '🌅 ' : '🧟 ') + 'HERKES ATTI!\n' + (r.kazandi ? 'kazandık' : 'bu sefer zombiler'), r.kazandi ? '#ffd23f' : '#ff6b6b');
            if (r.kazandi && G3) kivilcim(new THREE.Vector3(0, 4, -4), 0xffd23f, 30, 7);
            sonra(() => { hud(tid); son(); }, 2600); return;
        }
        const biten = st.tur; st.tur++; kaydet(tid);
        if (!cizili) return son();
        afis(biten + '. TUR BİTTİ\n' + (st.turSay - biten === 1 ? 'son tur başlıyor!' : 'herkes bir kez daha atacak'), '#fff');
        sonra(son, 1900);
    }

    /* ================================================================ kabuk */
    function yeniBaslat(tid) { zTemizle(); _kilit = false; _bekleyenTur = null; const es = tid === 'siginak' && _onbellek[tid] && _onbellek[tid].st, st = yeniOyun(tid); if (es && es.yuvaElle) { st.yuva = es.yuva; st.yuvaElle = true; } gozKapat(); if (atabilenler().length) kur(st, atabilenler().length); _onbellek[tid] = { ham: null, kn: konum(), st: st }; kaydet(tid); z3SahneKur(tid); }
    function yeniOyunSor(tid) {
        const st = durum(tid);
        if (st.faz !== 'oyun' || !Object.keys(st.atan).length) return yeniBaslat(tid);
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Oyun baştan başlasın mı?', () => yeniBaslat(tid), 'Baştan başla', 'Vazgeç'); else yeniBaslat(tid);
    }
    function tikla(tid, ne) {
        const st = durum(tid), n = Math.max(1, atabilenler().length);
        if (ne === 'yeniden') return yeniBaslat(tid);
        if (tid === 'siginak' && !_kilit && yuvaTikla(tid, st, ne)) return;
        if (_kilit || st.faz !== 'oyun') return;
        if (ne === 'kavsak-a' || ne === 'kavsak-b') { const y = otoKavsakSec(st, ne.slice(-1), n); if (!y) return; kaydet(tid); SES.korna(); afis(y.ik + ' ' + buyuk(y.ad) + '\n' + y.alt, '#ffd23f'); zombileriEsitle(tid, false); }
        else if (ne === 'don') {
            const r = sigKarar(st, ne); if (!r) return; yuvaYatir(st); kaydet(tid);
            afis('🛡️ +' + r.kayit + ' SIĞINAĞA!' + (r.hediye ? '\n🎁 dolu çanta hediyesi +' + r.hediye : ''), '#a3e635'); SES.cin();
            evGecis(tid, st, true, 'ev', r.kayit);
        }
        else if (ne.indexOf('oda-') === 0) { if (!odaSec(st, +ne.slice(4))) return; kaydet(tid); SES.gicirti(); }
        else if (ne === 'heykel') { if (!st.muzik) return; st.heykel = true; kaydet(tid); afis('🗿 HEYKELLER!\nbu seride ıska duyulmaz', '#7cc4ff'); }
        else if (ne === 'goz') { if (gozVar(st)) gozAc(tid); return; }
        else if (ne.indexOf('kapi-') === 0) { st.sec = +ne.slice(5); kaydet(tid); }
        else if (ne.indexOf('harita-') === 0 && tid === 'siginak') {
            const h = ne.slice(7); if (!HARITA[h] || Object.keys(st.atan || {}).length) return;
            st.harita = h; sigKur(st, n); st.haritaSecildi = true; kaydet(tid);
            if (G3 && G3.tid === tid) sahneOyunKur(tid);
            afis(HARITA[h].ik + ' ' + buyuk(HARITA[h].ad) + '\n' + HARITA[h].alt, '#ffd23f'); SES.gicirti(); if (h === 'panayir') SES.muzikKutusu(); else SES.ugultu();
        }
        hud(tid);
    }
    // ---- 👀 gözcü penceresi: altı karanlık pencere, birinde kısa süre gözler parlar; bekleyenler gösterir, antrenör dokunur
    let GOZ = null;
    function gozKapat() { if (!GOZ) return; GOZ.z.forEach(clearTimeout); const e = $('z3-goz'); if (e) e.remove(); GOZ = null; dokOlc('siginak'); }
    function gozAc(tid) {
        gozKapat(); const kap = panel(tid) && panel(tid).querySelector('.z3-sahne'), st = durum(tid); if (!kap) return;
        GOZ = { k: Math.floor(rng() * 6), faz: 'bekle', z: [] }; const d = document.createElement('div'); d.id = 'z3-goz'; d.className = 'z3-goz';
        d.innerHTML = '<b id="z3-goz-yazi">👀 Gözcüler, pencerelere bakın!</b><div class="z3-pencereler">' + [0, 1, 2, 3, 4, 5].map((k) => '<button type="button" data-z3="gozp-' + k + '" aria-label="' + (k + 1) + '. pencere"><i></i><i></i><small>' + (k + 1) + '</small></button>').join('') + '</div><button type="button" class="z3-goz-kapat" data-z3="goz-kapat">Vazgeç</button>'; kap.appendChild(d); dokOlc(tid);
        const pen = () => d.querySelectorAll('.z3-pencereler button')[GOZ.k], sonraG = (f, ms) => GOZ.z.push(setTimeout(f, ms));
        sonraG(() => { SES.fisilti(); pen().classList.add('parla'); }, 1100);
        sonraG(() => { pen().classList.remove('parla'); GOZ.faz = 'sor'; $('z3-goz-yazi').textContent = '👉 Hangi penceredeydi? Hep birlikte gösterin!'; }, 1100 + gozSure(st));
    }
    function gozSec(tid, st, k) {
        if (!GOZ || GOZ.faz !== 'sor') return; GOZ.faz = 'bitti'; const dogru = k === GOZ.k, p = document.querySelectorAll('#z3-goz .z3-pencereler button');
        p[GOZ.k].classList.add('parla', 'dogru'); if (!dogru) p[k].classList.add('yanlis'); $('z3-goz-yazi').textContent = dogru ? (st.savun ? '🎉 Buldunuz! Zombi bir adım geri gitti' : '🎉 Buldunuz! Gürültü 1 azaldı') : 'Şuradaymış! Bir dahaki sefere';
        gozBitir(st, dogru); kaydet(tid); if (dogru) SES.zil(); GOZ.z.push(setTimeout(() => { gozKapat(); hud(tid); }, 1700));
    }
    // ---- 🏠 sığınak paneli: parça kur, hangi sınıfın sığınağı
    function yuvaKapat(tid) { const e = $('z3-yuva'); if (!e) return; e.remove(); const k = panel(tid) && panel(tid).querySelector('.z3-sahne'); if (k) k.classList.remove('yuvaAcik'); dokOlc(tid); if (G3) { G3.yuvaBak = false; if (G3.tid === tid) kameraYerlestir(tid); } }
    function yuvaPanel(tid, liste1) {
        const kap = panel(tid) && panel(tid).querySelector('.z3-sahne'), st = durum(tid); if (!kap) return; let d = $('z3-yuva');
        if (!d) { d = document.createElement('div'); d.id = 'z3-yuva'; d.className = 'z3-yuva'; kap.appendChild(d); kap.classList.add('yuvaAcik'); dokOlc(tid); if (G3) { G3.yuvaBak = true; kameraYerlestir(tid); } }
        const y = yuvaAl(st.yuva), L = yuvalar();
        if (liste1 || !y) { d.innerHTML = '<h3>Hangisi bizim sığınağımız?</h3><div class="z3-yuva-l">' + L.map((q, k) => '<button type="button" data-z3="yuvasec-' + k + '" class="' + (q.id === st.yuva ? 'on' : '') + '"><b>' + esc(q.v.ad) + '</b><small>' + (q.v.p || []).length + ' parça · ' + (q.v.ders || 0) + ' baskın · ' + (q.v.uye || []).slice(0, 4).map((u) => esc(ilkAd(u.split('|')[1] || ''))).join(', ') + '</small></button>').join('') + '<button type="button" data-z3="yuvasec-yeni"><b>➕ Yeni sığınak</b><small>Boş başlar, ilk malzemeyle kurulur</small></button></div><div class="z3-yuva-alt"><button type="button" class="ana" data-z3="yuva-kapat">Kapat</button></div>'; return; }
        const satir = (id, ik, ad, alt, m, var1) => '<button type="button" data-z3="parca-' + id + '" class="' + (var1 ? 'var' : y.mal >= m ? 'olur' : '') + '"' + (var1 || y.mal < m ? ' disabled' : '') + '><i>' + ik + '</i><span><b>' + ad + '</b><small>' + alt + '</small></span><em>' + (var1 ? '✓' : y.mal >= m ? m + ' 📦' : (m - y.mal) + ' eksik') + '</em></button>';
        d.innerHTML = '<h3>🏠 ' + esc(y.ad) + '</h3><p>Elde <b>' + y.mal + '</b> malzeme · ' + (y.ders || 0) + ' baskın' + (y.yol ? ' · ' + y.yol + ' kez beş gece bitti' : '') + '</p><div class="z3-yuva-l">' + PARCA.map((q) => satir(q.id, q.ik, q.ad, q.alt, yuvaMaliyet(y, q), y.p.indexOf(q.id) !== -1)).join('') + (y.p.length >= PARCA.length ? satir('bayrak', '🚩', 'Yeni bayrak' + (y.bayrak ? ' (' + y.bayrak + ')' : ''), 'Sığınak tamam! Çatıya bayrak dikin', yuvaMaliyet(y, { f: BAYRAK_F }), false) : '') + '</div><div class="z3-yuva-alt">' + (Object.keys(st.atan || {}).length ? '' : '<button type="button" data-z3="yuva-degis">Bu bizim değil</button>') + '<button type="button" class="ana" data-z3="yuva-kapat">Tamam</button></div>';
    }
    function yuvaTikla(tid, st, ne) {
        if (ne === 'yuva') { yuvaPanel(tid); return true; }
        if (ne === 'yuva-degis') { yuvaPanel(tid, true); return true; }
        if (ne === 'yuva-kapat') { yuvaKapat(tid); hud(tid); return true; }
        if (ne === 'goz-kapat') { gozKapat(); return true; }
        if (ne.indexOf('gozp-') === 0) { gozSec(tid, st, +ne.slice(5)); return true; }
        if (ne.indexOf('parca-') === 0) {
            const id = ne.slice(6), y = yuvaParcaKur(st.yuva, id); if (!y) return true; const p = PARCA.find((q) => q.id === id);
            if (!Object.keys(st.atan || {}).length && st.faz === 'oyun' && p) { st.parca = y.p.slice(); if (id === 'bahce') { st.kasa += 2; st.yatan = st.kasa; } if (st.savun) { st.savun.kalkan++; st.savun.top++; } kaydet(tid); }
            if (G3 && G3.tid === tid) { if (p) parcaYap(id, true); else bayrakYap(y.bayrak); G3.imza = imzaOf(tid, st); const g = G3.parca3[id]; if (g) kivilcim(g.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 1, 0.5)), 0xffd23f, 26, 5); }
            SES.hazine(); afis((p ? p.ik + ' ' + buyuk(p.ad) : '🚩 YENİ BAYRAK') + '\n' + (p ? p.alt : 'hep birlikte diktik'), '#ffd23f'); yuvaPanel(tid); hud(tid); return true;
        }
        if (ne.indexOf('yuvasec-') === 0) {
            if (Object.keys(st.atan || {}).length) return true; const L = yuvalar(), x = ne.slice(8), yeni = x === 'yeni' ? null : (L[+x] || {}).id || null, eski = st.yuva && st.yuva !== yeni && yuvaAl(st.yuva);
            if (eski) { const b = atabilenler().map(kimlik); eski.uye = (eski.uye || []).filter((k) => b.indexOf(k) === -1); yuvaYaz(st.yuva, eski); }
            st.yuva = yeni; st.yuvaElle = true; st.harita = null; st.haritaSecildi = false; sigKur(st, Math.max(1, atabilenler().length)); kaydet(tid);
            if (G3 && G3.tid === tid) sahneOyunKur(tid); if (yeni) yuvaPanel(tid); else yuvaKapat(tid); hud(tid); return true;
        }
        return false;
    }
    function evGecis(tid, st, donus, evSonuc, kayit) {
        if (!G3 || !G3.ekip) return;
        const git = () => { if (evSonuc === 'sokak') { sahneOyunKur(tid); return; } ekipYuru(evOnu(st.i), 1.1); };
        if (donus) ekipYuru(-13, 1.1, () => { if (kayit) { sigDonusGorsel(tid, kayit); setTimeout(git, 900 + Math.min(8, kayit) * 120); } else git(); }); else if (evSonuc) git();
    }
    function z3SahneKur(tid) {
        const p = panel(tid); if (!p) return;
        css(); zTemizle(); _kilit = false; sahne3Kapat();
        TIDLER.forEach((t) => { const d = panel(t); if (d && t !== tid) { d.innerHTML = ''; d.onclick = null; } });
        const O = OYUN[tid];
        p.innerHTML = '<div class="z3-sahne" data-oyun="' + tid + '"><div class="z3-2b" id="z3-2b"></div>'
            + '<div class="z3-hud" id="z3-hud"><div class="z3-ust"><div class="z3-kutu z3-sira" id="z3-sira" data-km-secici title="Dokun: kim atacak?"></div><div class="z3-kutu z3-durum" id="z3-durum"></div></div>'
            + '<div class="z3-alt"><div id="z3-kararlar"></div><button type="button" class="z3-sessiz" id="z3-sessiz" data-z3="goz" hidden></button><div class="z3-serit" id="z3-serit"></div><div class="z3-araclar"><span class="z3-baslik">' + O.ikon + ' ' + O.ad + (typeof yeniRozet === 'function' ? ' ' + yeniRozet() : '') + '</span><button type="button" id="z3-nasil">❓ Nasıl oynanır</button><button type="button" id="z3-yeni-btn">↺ Baştan</button></div><div class="z3-kural" id="z3-kural"></div></div></div>'
            + '<div class="z3-afis" id="z3-afis"></div></div>';
        p.onclick = (e) => {
            const t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
            if (t.dataset.z3) tikla(tid, t.dataset.z3);
            else if (t.id === 'z3-yeni-btn') yeniOyunSor(tid);
            else if (t.id === 'z3-nasil' && typeof onayIste === 'function' && !document.fullscreenElement) onayIste('<b>' + O.ikon + ' ' + O.ad + '</b><br>' + O.kural + '<br><small>İyi ok çocuğun kendi seviyesine göre: yeni başlayana mavi, ortaya kırmızı, iyiye sarı. Oyun ' + durum(tid).turSay + ' tur; sonuç herkes son turu atınca belli olur.</small>', () => { }, 'Tamam', 'Kapat');
        };
        const kap = p.querySelector('.z3-sahne');
        hud(tid);
        if (!webglVar()) { kap.classList.add('duz'); duz2B(tid); if (!kap.querySelector('.dag3b-dene')) kap.insertAdjacentHTML('beforeend', '<button type="button" class="dag3b-dene" onclick="dagsk3BDene()" style="position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:5;min-height:44px;padding:0 16px;border-radius:12px;border:2px solid #7dd3fc;background:rgba(10,20,40,.9);color:#e0f2fe;font-weight:800;font-size:15px;cursor:pointer">🎮 3B görünümü dene</button>'); return; }
        threeHazir().then(() => {
            if (!kap.isConnected || aktifTema() !== tid) return;
            try { sahne3Kur(tid, kap); sahneOyunKur(tid); kap.classList.remove('duz'); hud(tid); G3.son = 0; G3.raf = requestAnimationFrame(dongu); }
            catch (e) { console.warn('zombi3b', e); sahne3Kapat(); kap.classList.add('duz'); duz2B(tid); }
        }).catch(() => { kap.classList.add('duz'); duz2B(tid); });
    }
    function z3Guncelle(tid) {
        const p = panel(tid); if (!p) return;
        if (!$('z3-hud') || !p.querySelector('.z3-sahne[data-oyun="' + tid + '"]')) return z3SahneKur(tid);
        if (_kilit) return;
        if (G3 && G3.tid === tid) { const st = durum(tid); if (G3.imza !== imzaOf(tid, st)) sahneOyunKur(tid); else { zombileriEsitle(tid, false); kameraYerlestir(tid); } }
        hud(tid);
    }
    function z3GeriYukle(tid, snap) {
        if (!snap) return; zTemizle(); _kilit = false; _bekleyenTur = null; if (tid === 'siginak') { gozKapat(); yuvaKapat(tid); yuvaGeriAl(durum(tid), snap); }
        _onbellek[tid] = { ham: null, kn: konum(), st: snap }; kaydet(tid);
        const sk = $('z3-son'); if (sk) sk.remove();
        if (G3 && G3.tid === tid) sahneOyunKur(tid);
        hud(tid);
    }
    function css() {
        if ($('z3-css')) return; const st = document.createElement('style'); st.id = 'z3-css';
        st.textContent = [
            '.km-oyun-panel-otobus,.km-oyun-panel-siginak,.km-oyun-panel-kapinobeti{flex-direction:column;right:0}',
            '.z3-sahne{position:relative;flex:1;min-height:420px;width:100%;height:100%;overflow:hidden;border-radius:inherit;background:radial-gradient(ellipse at 30% 10%,#1a2350,#060912 70%);font-family:Nunito,Inter,system-ui,sans-serif;color:#eef1ff}',
            '.z3-tuval{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.z3-vinyet{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 42%,rgba(0,0,0,.6) 100%)}',
            '.z3-simsek{position:absolute;inset:0;pointer-events:none;background:#dfe8ff;opacity:0;mix-blend-mode:screen}',
            '.z3-irkil::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;animation:z3Irkil 1.1s ease-out;box-shadow:inset 0 0 160px 60px rgba(200,0,0,.75)}@keyframes z3Irkil{0%{opacity:0}8%{opacity:1}100%{opacity:0}}',
            '.z3-kb.dort{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}.z3-kb.dort button.on{box-shadow:0 0 0 3px #ffd23f inset}@media (max-width:820px){.z3-kb.dort{grid-template-columns:1fr 1fr}}',
            '.z3-kb.bes{grid-template-columns:repeat(5,minmax(0,1fr))}.z3-harita{max-width:980px}.z3-kb.bes button.on{box-shadow:0 0 0 3px #ffd23f inset}.z3-kb button strong{font-size:14px;line-height:1.15}.z3-kb button:disabled{opacity:.42;cursor:default}.z3-kb button.don:not(:disabled){border-color:#9be15d;background:#16301c}@media (max-width:860px){.z3-kb.bes{grid-template-columns:1fr 1fr;gap:6px}.z3-kb.bes button:last-child{grid-column:1/-1}.z3-kb.bes button small{display:none}.z3-kb button strong{font-size:12.5px}}',
            '.z3-yuva-ac{font:inherit;font-weight:900;font-size:15px;min-height:46px;border-radius:14px;border:2px solid #ffd23f;background:#3a2f10;color:#ffe9a8;cursor:pointer;padding:8px 14px}',
            '.z3-goz{position:absolute;inset:0;z-index:7;background:rgba(3,5,14,.93);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(12px,2.4vh,26px);padding:16px}.z3-goz>b{font-size:clamp(20px,3vw,40px);font-weight:900;text-align:center}',
            '.z3-pencereler{display:grid;grid-template-columns:repeat(3,1fr);gap:clamp(10px,2vw,26px);width:min(860px,100%,85vh)}.z3-pencereler button{position:relative;aspect-ratio:4/3;width:100%;border:clamp(6px,1vw,12px) solid #5a4030;border-radius:10px;background:linear-gradient(90deg,transparent 48.5%,#5a4030 48.5% 51.5%,transparent 51.5%),#0a1020;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:16%}',
            '.z3-pencereler i{width:15%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle,#1a1000 0 22%,#ffe23a 26% 60%,#ff9a1a);box-shadow:0 0 26px #ffcf30;opacity:0;transition:opacity .12s}.z3-pencereler .parla i{opacity:1}.z3-pencereler small{position:absolute;left:8px;bottom:4px;font-size:clamp(15px,2vw,24px);font-weight:900;color:#8fa0c8}.z3-pencereler .dogru{border-color:#9be15d}.z3-pencereler .yanlis{border-color:#7a8096;opacity:.6}',
            '.z3-goz-kapat{font:inherit;font-weight:800;font-size:14px;min-height:44px;padding:8px 20px;border-radius:999px;border:1px solid #4a5878;background:transparent;color:#cfd8ff;cursor:pointer}',
            '.z3-sahne.yuvaAcik .z3-son,.z3-sahne.yuvaAcik .z3-hud{display:none}.z3-yuva{position:absolute;z-index:7;right:14px;top:14px;bottom:14px;width:min(430px,calc(100% - 28px));background:rgba(8,12,24,.93);border:2px solid #ffd23f;border-radius:20px;padding:14px;display:flex;flex-direction:column;gap:9px}.z3-yuva h3{margin:0;font-size:22px;font-weight:900}.z3-yuva p{margin:0;font-weight:700;color:#cfd8ff}.z3-yuva p b{color:#ffd23f;font-size:20px}',
            '.z3-yuva-l{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:7px}.z3-yuva-l button{flex:none;font:inherit;color:#eef1ff;text-align:left;border:2px solid #2c3854;background:#121a2e;border-radius:14px;padding:8px 10px;min-height:56px;display:flex;align-items:center;gap:10px;cursor:pointer}.z3-yuva-l>button:not(:has(i)){flex-direction:column;align-items:flex-start;gap:2px}.z3-yuva-l i{font-style:normal;font-size:28px;flex:none}.z3-yuva-l span{flex:1;min-width:0}.z3-yuva-l b{display:block;font-size:16px;font-weight:900}.z3-yuva-l small{display:block;font-size:12.5px;font-weight:700;color:#b4bedb}.z3-yuva-l em{font-style:normal;font-weight:900;font-size:14px;color:#a3acc8;white-space:nowrap}.z3-yuva-l .olur,.z3-yuva-l .on{border-color:#ffd23f}.z3-yuva-l .olur em{color:#ffd23f}.z3-yuva-l .var{border-color:#3f7a48}.z3-yuva-l .var em{color:#9be15d;font-size:20px}.z3-yuva-l button:disabled{cursor:default}',
            '.z3-yuva-alt{display:flex;gap:8px;justify-content:flex-end}.z3-yuva-alt button{font:inherit;font-weight:900;min-height:46px;border-radius:999px;padding:8px 20px;border:1px solid #4a5878;background:transparent;color:#cfd8ff;cursor:pointer}.z3-yuva-alt .ana{background:#9be15d;border:0;color:#0b1408}@media (max-width:860px){.z3-yuva{left:8px;right:8px;width:auto;top:38%;bottom:8px;padding:10px}}',
            '.z3-sahne[data-oyun="siginak"] .z3-durum{flex:0 1 350px}@media (min-width:861px){.z3-sahne[data-oyun="siginak"] .z3-sira{max-width:400px}.z3-sahne[data-oyun="siginak"] .z3-alt{gap:6px}.z3-sahne[data-oyun="siginak"] .z3-kural{position:absolute;left:12px;bottom:14px;margin-left:225px}.z3-sahne[data-oyun="siginak"] .z3-baslik{display:none}.z3-sahne[data-oyun="siginak"] .z3-kb button{min-height:48px;padding:6px 10px}.z3-sahne[data-oyun="siginak"] .z3-karar{padding:8px 10px;gap:6px}}@media (max-width:860px){.z3-sahne[data-oyun="siginak"] .z3-durum{flex:1 1 100%}.z3-sahne[data-oyun="siginak"] .z3-hud{padding-bottom:calc(8px + var(--z3-altbos,0px))}.z3-sahne[data-oyun="siginak"] .z3-serit,.z3-sahne[data-oyun="siginak"] .z3-araclar,.z3-sahne[data-oyun="siginak"] .z3-karar:not(.z3-harita):not(.z3-kova)>b{display:none}.z3-sahne[data-oyun="siginak"] .z3-sessiz{order:-1}.z3-sahne[data-oyun="siginak"] #z3-kararlar{width:100%}.z3-sahne[data-oyun="siginak"] .z3-kb.dort{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}.z3-sahne[data-oyun="siginak"] .z3-kb.dort button{padding:5px 6px}.z3-sahne[data-oyun="siginak"] .z3-kb.dort em{font-size:12px}.z3-sahne[data-oyun="siginak"] .z3-sira-yazi small{display:none}.z3-yuva-ac{min-height:40px;font-size:12.5px;padding:4px 8px}}',
            '.z3-son-btn{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.z3-son-btn button.yuva{background:#ffd23f}.z3-gur i.y{background:#c98a4a}.z3-2b-ic{margin-top:14px;display:grid;grid-template-columns:1fr 1fr;gap:6px;max-width:520px;font-size:24px}.z3-2b-ic div{border:2px solid #4a3324;border-radius:8px;padding:8px;background:#2a2030}.z3-2b-ic .ust{grid-column:1/-1}.z3-2b-ic .on{border-color:#ffd23f}',
            '.z3-hud{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:12px}',
            '.z3-hud button,.z3-hud .z3-k{pointer-events:auto}',
            '.z3-ust{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;max-width:calc(100% - var(--km-dok-genislik,0px))}',
            '.z3-kutu{background:rgba(6,10,20,.8);border:1px solid rgba(155,225,93,.2);border-radius:16px;padding:10px 14px;backdrop-filter:blur(6px)}',
            '.z3-sira{display:flex;align-items:center;gap:12px;min-width:220px}',
            '.z3-av{flex:none;border-radius:50%;display:grid;place-items:center;background:#1a2340;background-size:cover;background-position:center;color:#cfd8ff;font-weight:800}',
            '.z3-sira .z3-av{box-shadow:0 0 0 3px #9be15d}',
            '.z3-sira-yazi small{display:block;font-size:10.5px;font-weight:900;letter-spacing:.16em;color:#9be15d}.z3-sira-yazi b{display:block;font-size:22px;line-height:1.1}.z3-sira-yazi em{display:block;font-style:normal;font-size:12px;font-weight:800;color:#ffd23f}',
            '.z3-hedef{width:44px;height:44px;flex:none}.z3-hedef .m{fill:#2F7FD6}.z3-hedef .k{fill:#E23B2E}.z3-hedef .s{fill:#F5D32A}.z3-hedef[data-esik="7"] .m,.z3-hedef[data-esik="9"] .m,.z3-hedef[data-esik="9"] .k{fill:#2A3430}',
            '.z3-durum{flex:1 1 300px;min-width:0;max-width:560px;margin-left:auto;display:flex;flex-direction:column;gap:6px}',
            '.z3-sat{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;font-weight:800;align-items:center}.z3-sat span:last-child{color:#dfe6ff;text-align:right}.z3-sat.ince{font-size:11.5px;opacity:.8}',
            '.z3-cub{height:12px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}.z3-cub i{display:block;height:100%;border-radius:inherit;transition:width .35s}',
            '.z3-duraklar{display:flex;align-items:center;gap:3px;font-size:17px}.z3-duraklar span{filter:grayscale(1) brightness(.6)}.z3-duraklar span.gecti,.z3-duraklar span.simdi{filter:none}.z3-duraklar span.simdi{animation:z3Nab 1.2s infinite}.z3-duraklar i{flex:1;max-width:18px;height:2px;background:rgba(255,255,255,.2)}',
            '@keyframes z3Nab{50%{transform:scale(1.25)}}',
            '.z3-gur{display:inline-flex;gap:3px}.z3-gur i{width:14px;height:14px;border-radius:4px;background:rgba(255,255,255,.14)}.z3-gur i.a{background:#ffb020}.z3-gur i.k{background:#ff4d4d;box-shadow:0 0 8px #ff4d4d}',
            '.z3-alt{display:flex;flex-direction:column;gap:8px;align-items:flex-start;max-width:calc(100% - var(--z3-dok,0px))}#km-oyun-wrap[data-tema="siginak"].z3-ortu #km-oyun-dok{display:none!important}',
            '.z3-karar{pointer-events:auto;background:rgba(6,10,20,.9);border:2px solid #ffd23f;border-radius:18px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;max-width:720px;box-shadow:0 10px 30px rgba(0,0,0,.5)}.z3-karar.ince{border-color:rgba(155,225,93,.5)}',
            '.z3-karar > b{font-size:16px;font-weight:900}.z3-not{font-size:11.5px;color:#a3acc8;font-weight:700}',
            '.z3-kb{display:grid;grid-template-columns:1fr 1fr;gap:8px}.z3-kb.uc{grid-template-columns:repeat(3,1fr)}',
            '.z3-kb button{border:2px solid #3a4766;background:#121a2e;color:#eef1ff;border-radius:14px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;min-height:56px}',
            '.z3-kb button em{font-style:normal;font-weight:900;font-size:17px}.z3-kb button small{font-weight:700;font-size:12px;color:#a3acc8}',
            '.z3-kb button.sol{border-color:#5ab8ff}.z3-kb button.sag{border-color:#9be15d}.z3-kb button.on{border-color:#ffd23f;background:#3a2f10}.z3-kb button.tehlike:not(.on){border-color:#ff5a4e}',
            '.z3-sessiz{border:2px dashed #7cc4ff;background:rgba(10,30,60,.85);color:#dff0ff;border-radius:14px;padding:8px 14px;font:inherit;font-weight:900;font-size:14px;cursor:pointer}',
            '.z3-serit{display:flex;gap:4px;flex-wrap:wrap;max-width:min(720px,100%);background:rgba(6,10,20,.55);border-radius:14px;padding:6px}',
            '.z3-k{position:relative;border-radius:50%;opacity:.5}.z3-k .z3-av{box-shadow:0 0 0 2px var(--r)}.z3-k.atti,.z3-k.su{opacity:1}.z3-k.su .z3-av{box-shadow:0 0 0 3px #fff,0 0 12px #fff}',
            '.z3-k.atti::after{content:"✓";position:absolute;right:-3px;bottom:-3px;width:15px;height:15px;border-radius:50%;background:#5be38a;color:#062214;font-size:10px;font-weight:900;display:grid;place-items:center}',
            '.z3-araclar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.z3-baslik{font-weight:900;font-size:14px;background:rgba(6,10,20,.75);border-radius:999px;padding:6px 12px}',
            '.z3-araclar button{border:1px solid rgba(155,225,93,.25);background:rgba(6,10,20,.78);color:#eef1ff;border-radius:999px;padding:6px 12px;font:inherit;font-weight:800;font-size:12.5px;cursor:pointer;min-height:36px}',
            '.z3-kural{font-size:12.5px;font-weight:700;background:rgba(6,10,20,.65);border-radius:10px;padding:5px 10px;max-width:640px}',
            '.z3-afis{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-family:Bungee,"Barlow Condensed",Impact,sans-serif;font-size:clamp(26px,5vw,68px);line-height:1.08;text-align:center;color:#fff;text-shadow:0 4px 0 #000,0 0 30px rgba(0,0,0,.7);pointer-events:none;opacity:0;white-space:pre-line;width:92%;z-index:5}',
            '.z3-afis.gor{animation:z3Afis 2.2s ease-out}@keyframes z3Afis{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}22%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}',
            '.z3-yuzen{position:absolute;font-weight:900;font-size:24px;pointer-events:none;text-shadow:0 2px 0 #000,0 0 10px #000;animation:z3Yuz 1.5s ease-out forwards;transform:translate(-50%,-50%);z-index:3;white-space:nowrap}',
            '@keyframes z3Yuz{0%{opacity:0;margin-top:10px}12%{opacity:1}75%{opacity:1}100%{opacity:0;margin-top:-60px}}',
            '.z3-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,3,10,.5);z-index:6;padding:16px;pointer-events:auto}',
            '.z3-son-ic{max-width:760px;width:100%;max-height:100%;overflow:auto;text-align:center;background:rgba(8,12,24,.94);border:2px solid #ffd23f;border-radius:22px;padding:20px 18px;display:flex;flex-direction:column;gap:10px;align-items:center}.z3-son.kayip .z3-son-ic{border-color:#ff6b6b}',
            '.z3-son-ic h2{margin:0;font-family:Bungee,"Barlow Condensed",Impact,sans-serif;font-weight:400;font-size:clamp(24px,4vw,44px);color:#ffd23f;line-height:1.05}.z3-son.kayip h2{color:#ff8a80}.z3-son-ic p{margin:0;font-weight:800;color:#cfd8ff}.z3-hep{color:#9be15d!important}',
            '.z3-yildiz{font-size:40px;letter-spacing:4px}.z3-yildiz span{filter:grayscale(1);opacity:.3}',
            '.z3-son-adlar{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.z3-son-adlar span{background:rgba(255,255,255,.1);border-radius:999px;padding:4px 12px;font-weight:800;font-size:15px}',
            '.z3-son-btn button{border:0;background:#9be15d;color:#0b1408;border-radius:999px;padding:12px 24px;font:inherit;font-weight:900;font-size:17px;cursor:pointer;min-height:48px}',
            '.z3-2b{position:absolute;inset:0;display:none;padding:170px 16px 200px;overflow:auto}.z3-sahne.duz .z3-2b{display:block}',
            '.z3-2b-yol{display:flex;flex-direction:row-reverse;justify-content:flex-end;gap:6px;flex-wrap:wrap;font-size:34px;align-items:center}.z3-2b-yol .bus{font-size:56px}',
            '.z3-2b-sokak{display:flex;gap:10px;flex-wrap:wrap;font-size:44px;align-items:flex-end}.z3-2b-sokak span{position:relative;display:flex;flex-direction:column;align-items:center;opacity:.6}.z3-2b-sokak span.su,.z3-2b-sokak .sig{opacity:1}.z3-2b-sokak b{font-size:16px}.z3-2b-sokak i{font-style:normal;font-size:20px}.z3-2b-sokak .teh b{color:#ff6b6b}',
            '.z3-2b-kale{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;max-width:760px}.z3-2b-kale .ser{display:flex;flex-direction:column;align-items:center;gap:2px;font-size:26px;background:rgba(255,255,255,.06);border-radius:12px;padding:8px;border:2px solid transparent}.z3-2b-kale .ser.on{border-color:#ffd23f}.z3-2b-kale b{font-size:18px;margin-top:6px}.z3-2b-sur{font-size:28px;font-weight:900;margin-top:8px}',
            '@media (max-width:860px){.z3-hud{padding:8px}.z3-ust{gap:6px}.z3-kutu{padding:7px 10px;border-radius:12px}.z3-sira{min-width:0;flex:1 1 100%;gap:8px}.z3-sira .z3-av{width:38px!important;height:38px!important}.z3-sira-yazi b{font-size:16px}.z3-sira-yazi em{font-size:11px}.z3-hedef{width:32px;height:32px;margin-left:auto}.z3-durum{margin-left:0;max-width:none;flex:1 1 100%;gap:3px}.z3-durum .z3-sat{font-size:12px}.z3-durum .z3-sat.ince{display:none}.z3-cub{height:8px}.z3-sahne{min-height:560px}.z3-kural{display:none}.z3-karar{padding:8px;gap:6px}.z3-karar > b{font-size:13px}.z3-not{display:none}.z3-kb button{min-height:42px;padding:7px 8px}.z3-kb button em{font-size:14px}.z3-kb button small{font-size:10.5px}.z3-kb.uc button small{display:none}.z3-kb.uc button em{font-size:12.5px}.z3-serit .z3-av{width:26px!important;height:26px!important;font-size:10px!important}.z3-araclar button{min-height:32px;padding:4px 10px}}',
            '.z3-sahne::after{content:"";position:absolute;inset:0;pointer-events:none;z-index:2;border-radius:inherit;opacity:0;transition:opacity .6s}',
            '.z3-sahne.ger1::after{opacity:1;box-shadow:inset 0 0 90px rgba(255,40,40,.35);animation:z3Kalp 1.15s ease-in-out infinite}',
            '.z3-sahne.ger2::after{opacity:1;box-shadow:inset 0 0 130px rgba(255,30,30,.55);animation:z3Kalp .8s ease-in-out infinite}',
            '.z3-sahne.kova::after{opacity:1;box-shadow:inset 0 0 170px rgba(255,20,20,.7);animation:z3Kalp .62s ease-in-out infinite}',
            '@keyframes z3Kalp{0%,100%{filter:brightness(.7)}12%{filter:brightness(1.35)}24%{filter:brightness(.85)}36%{filter:brightness(1.2)}}',
            '.z3-karar.z3-kova{border-color:#ff5050;background:linear-gradient(180deg,rgba(90,10,10,.92),rgba(40,6,10,.92));animation:z3KovaNabiz .62s ease-in-out infinite}',
            '.z3-karar.z3-kova > b{font-family:Bungee,"Barlow Condensed",Impact,sans-serif;font-size:clamp(20px,2.6vw,30px);color:#ff6b6b;letter-spacing:.5px}',
            '.z3-kova-yazi{font-size:15px;font-weight:700;color:#ffe1e1;line-height:1.35}.z3-kova-yazi b{color:#ffd23f}',
            '@keyframes z3KovaNabiz{0%,100%{box-shadow:0 0 0 0 rgba(255,60,60,.0)}30%{box-shadow:0 0 0 6px rgba(255,60,60,.35)}}',
            '.z3-sandik-yazi{display:block;color:#ffd23f!important;font-weight:800}',
            '.z3-2b-kova{margin-top:14px;font-size:34px;text-align:center;animation:z3KovaNabiz .62s infinite}',
            '@media (max-width:860px){.z3-kova-yazi{font-size:12.5px}}',
            '@media (prefers-reduced-motion:reduce){.z3-afis.gor,.z3-yuzen,.z3-duraklar span.simdi{animation-duration:.01s}.z3-sahne::after,.z3-karar.z3-kova{animation:none!important}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    // başka cihazda sığınak değişince: kimse atmadıysa gece ve parçalar yeniden okunur
    try { if (window.kmKalici) kmKalici.dinle(() => { const p = panel('siginak'); if (!p || !p.offsetParent || !$('z3-hud') || _kilit) return; const st = durum('siginak'); if (!st.kuruldu || st.haritaSecildi || Object.keys(st.atan || {}).length) return; const y = yuvaOf(st); if (y && ((y.p || []).join() !== (st.parca || []).join() || GECELER[y.gece || 0] !== st.harita)) { st.harita = null; sigKur(st, Math.max(1, atabilenler().length)); kaydet('siginak'); } z3Guncelle('siginak'); }); } catch (e) { }
    let _olcZ = 0; window.addEventListener('resize', () => { clearTimeout(_olcZ); _olcZ = setTimeout(() => { if (TIDLER.indexOf(aktifTema()) !== -1) dokOlc(aktifTema()); }, 250); });
    window.z3SahneKur = z3SahneKur;
    window.z3Guncelle = z3Guncelle;
    window.z3Seri = z3Seri;
    window.z3Anlik = (tid) => JSON.parse(JSON.stringify(durum(tid)));
    window.z3GeriYukle = z3GeriYukle;
    window.z3Sporcu = (tid, g, ad) => (durum(tid).katki[g + '|' + ad] || 0);
    window.z3Durum = durum;
    window.z3Tikla = tikla;
    window.z3Oyunlar = TIDLER;
    window._z3Ic = { GECELER, PARCA, evKalan, odaSec, gozVar, gozBitir, gozSure, savKur, yuvaEnUygun, yuvaAl, yuvalar, yuvaParcaKur, yuvaMaliyet, yuvaYatir, HARITA, haritaOf, esikOf, sinifla, akilli, turSayOf, otoDogur, otoOk, otoSeriSonu, otoKavsakSec, otoSonuc, sokakUret, sigSeriBasi, sigOk, sigSeriSonu, ustEsik, sigKarar, sigHedef, sigSonuc, kpDogur, kpSeriBasi, kpOk, kpSeriSonu, kpSonuc, kpEnTehlikeli, kur, yeniOyun, YERLER, OLAYLAR, HEDEF_DURAK, KALE_MAX, AYAR, rngAyarla: (f) => { rng = f || Math.random; } };
})();
