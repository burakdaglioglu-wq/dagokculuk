/* ================================================================================================
   🟥 KÜP BASKINI — Oyunlar teması 'kup' (2026-12-18, v574). Kullanıcı kraloyun "Cubros" bağlantısını attı: "SONRA BU OYUNU yap olur mu"
   → oynanır taslak (2026-12-16, "Küp Baskını taslağı") → 2026-12-18 "yap". Çizim, isim ve kurallar özgün; dış dosya/görsel yok. Silah yerine yay.
   KURAL (tek cümle): her ok kırmızı küp patlatır. X = SÜPER OK 5 küp · 9–10 = 3 küp · çocuğun kendi seviyesi ve üstü = 2 küp ·
     seviyesinin altı = 1 küp · M = duvara gider (ceza yok). Kazanan / sıralama / yıldız YOK; hep birlikte.
   ZİNDAN: 3 oda + Dev Küp. Oda temizlenince kafesteki arkadaşlar (henüz atmamış olanlar) kurtulur, ekibe katılır;
     bekleyenler ekibe bir güç seçer (Üçlü ok / Büyük bomba / Mıknatıs / Buldozer). Dev Küp zıplayınca bekleyenler hep birlikte EĞİLİR.
     Dev Küp yıkılınca sıradaki dünya (Taş → Buz → Çöl → Lav → Uzay), güçler sıfırlanır, altın kalır.
   SEVİYE (v584, kullanıcı: "level atladıkça daha heyecanlı olsun, level atladığı belli olsun"): her temizlenen oda ve yıkılan dev = 1 seviye
     (seviye = zindan × 4 + oda + 1; ayrıca saklanmaz). Atlayınca büyük kart + konfeti (sevGoster). Her seviyenin yeniliği SEV tablosunda:
     altın küp +5 altın · bomba küp 2, lav küpü 3 küp daha patlatır · kalkanlı küp önce kalkanını yer (süper ok ve buldozer deler).
     Küpün cinsi cinsOf(seviye, can, kalan) ile bellidir: kayıt yalnız kalan sayıyı tutar, sahne aynı sırayla (önden arkaya) patlatır.
     Dünya bitince ekibin yayı değişir (yalnız görüntü). Dev yarı canda kızar; her dünyanın kendi "hep birlikte" komutu vardır (KOMUT).
   MEKÂN (v587, kullanıcı: "hep aynı gidiyor… alan değişsin, mekân değişsin, alev alan yerler, daha zorlu gözüken canavarlar"): her seviye ayrı yer
     (MEKAD 15 yer + 5 dev arenası; mekNo), kendi canavarı (halk), dizilişi, kamera açısı. Golem / ejderha zırhlı (ZIRH 2 vuruş), alev canavarı 1 küp daha yakar.
     Yanan (ve karlı / ay) odalarda canavarlar iki seride bir top atar: bekleyenler EĞİLİR. Top ceza vermez.
   CAN: sınıf büyüklüğüne göre (oda ≈ 1,2 × sporcu, Dev Küp ≈ 2,4 × sporcu) → bir turda (herkes bir kez) aşağı yukarı bir zindan.
   DURUM: zindan kalıcı 'dag_km_kbk_<konum>' (gelecek ders kaldığı yerden); günün turu 'dag_km_kup_<konum>' (12 saat kuralı).
     Seri sonucu animasyondan ÖNCE yazılır; animasyon yalnız olayları (ev) oynatır.
   SINIF SINIF (v593, kullanıcı: "aynı ilerliyor… sınıf sınıf ilerlemesi lazım, 11:00 grubu 43. levelde gibi"): her sınıfın kendi zindanı.
     Kayıt 'dag_km_kbs_<konum>' {l:{id:{ad, uye[], slot[], son}}, sec}. Sınıf: programdan açılan dersin saati (kmDersSlot) → o sınıf;
     yoksa bugün gelenlerin yarısı kimin üyesiyse o sınıf; o da yoksa yeni sınıf ("11:00 grubu", 1. seviye). İlk sınıf eski (tek) zindanı devralır.
     Koç haritadan (SEVİYE kutusu) sınıfı değiştirir / yeni sınıf açar; haritada bütün sınıfların seviyesi (sınıflar yarışı).
     Anahtarlar sınıfa göre: 'dag_km_kbk_<konum>_<id>', 'dag_km_kup_<konum>_<id>'.
   HEYECAN (v593, "işleri zorlaştıracak ya da atışları heyecanlı yaptıracak şeyler"): 🎯 ZAYIF NOKTA (2. seviyeden): her seride bir renk (🟡 sarı / 🔴 kırmızı / 🔵 mavi),
     o renge giren ok +2 küp. 🔗 KOMBO: art arda 3 iyi ok (seviyesi ve üstü) → 3. ok +2 küp. ⏳ TAKVİYE (3. seviyeden): oda / dev sayaçlı;
     sayaç biterse canavarlara takviye gelir (+3 küp, devde +4 can) ve sayaç yeniden başlar. Son okta az küp kaldıysa "SON OK: 3 KÜP KALDI!".
   SÜRPRİZ ODALAR (v620, kullanıcı: "çok sevdiler ama hep aynı devam ediyor"): 2. seviyeden sonra her odada (ve devde) bir sürpriz (OLAY, K.olay {t,sv,n}):
     👑 kaptan · 💰 hırsız · 🔦 karanlık oda · ⚡ yıldırım · 🥚 yumurta (çıkan yavru dünya bitene dek yardım eder, K.dost) · 🎳 dev top (v642: dev zar yerine; zar yok) · 🏹 dev yay (yalnız devde).
     Son üç sürpriz tekrar gelmez (K.olSon). Etkileri hep EKSTRA küp / altındır, ceza yok; olay satırı evler'e tip 'olay' olarak girer.
     📜 GÜNÜN GÖREVİ (GOREV, gun().gorev): ilki sandık, sonrakiler 60 altın. Dev artık her seride farklı komut verir. Test tarayıcısında kapalı: window.__kbOlay=1 açar.
   KABUK (Parkur ile aynı): kbSahneKur · kbGuncelle · kbSeri(s, i, kaydedilecek, done) · kbAnlik · kbGeriYukle · kbSporcu.
   ⏩ Hız + ⏭ Geç baştan var (v558 kuralı). 3B: three r128 (vendor). WebGL yoksa sade görünüm, kurallar aynı.
   ================================================================================================ */
(function () {
    'use strict';
    const el = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const panel = () => el('km-oyun-panel-kup');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('kup', i) : ['#ff5d8f', '#2fd3c6', '#ffb020', '#5b8cff', '#b56bff', '#7ddc3a'][i % 6]; };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const TEMAD = ['Taş zindan', 'Buz mağarası', 'Çöl kalesi', 'Lav ocağı', 'Uzay üssü'], ODAS = 3;
    const DEVAD = ['Kral Küp', 'Buz Devi', 'Firavun Küp', 'Lav Devi', 'Uzaylı Küp'], YAYAD = ['Tahta yay', 'Gümüş yay', 'Altın yay', 'Ateş yayı', 'Elmas yay'];
    const buyuk = (m) => String(m).toLocaleUpperCase('tr-TR');
    // seviyeler: y = kartta yazan yenilik; a altın · b bomba · k kalkan · l lav · u uçan: her kaç küpte bir; z zıpzıp, c cüce (görüntü)
    const MEKAD = ['Taş zindan', 'Mantar mağarası', 'Alevli demirhane', 'Buz mağarası', 'Karlı orman', 'Kristal mağara', 'Çöl kalesi', 'Karanlık piramit', 'Akrep vadisi', 'Lav ocağı', 'Yanan orman', 'Ejderha yuvası', 'Uzay üssü', 'Ay yüzeyi', 'Uzaylı bahçesi'];
    // oda → mekân numarası; 20. seviyeden sonra sıra karışır (aynı tur aynı yerden geçmesin), dünyanın ilk odası dünyanın kendi yeri kalır
    const mekNo = (zin, oda) => { const w = zin % 5, t = Math.floor(zin / 5), b = w * 3 + Math.min(oda, 2); return oda === 0 || oda >= 3 || !t ? (oda >= 3 ? w * 3 : b) : ((w + t * (oda === 1 ? 1 : 2)) % 5) * 3 + oda; };
    const mekAdi = (zin, oda) => MEKAD[mekNo(zin, oda)], ZIRH = { kalkan: 1, golem: 2, ejder: 2 };
    const SEV = [{}, { y: '🪙 Altın küp: 5 altın saçar', a: 4 }, { y: '💣 Bomba 2, 🔥 alev canavarı 1 canavar daha patlatır', a: 6, b: 5, v: 4 }, {},
        { y: '🛡️ Kalkanlı küp: önce kalkanını kır', k: 4, b: 6 }, { y: '🪨 Golem: iki kez çatlat, sonra patlar', g: 6, b: 5, a: 7, z: 1 }, { y: '💰 Hazine odası: altın küp dolu', a: 2, b: 5, g: 8 }, {},
        { y: '🐜 Cüce küpler: küçük ve hızlı', k: 4, b: 5, c: 1 }, { y: '🧨 Barut odası: bomba dolu', b: 3, a: 7, v: 5 }, { y: '🛡️ Kalkanlar ve golemler', k: 3, b: 5, g: 6 }, {},
        { y: '🌋 Lav küpü: 3 küp daha patlatır', l: 4, k: 5 }, { y: '🔥 Her yer yanıyor: alev canavarları', v: 2, a: 3, l: 7 }, { y: '🐲 Ejderha: iki vuruş ister, ateş püskürtür', e: 5, l: 4 }, {},
        { y: '🛸 Uçan küpler', u: 2, b: 5, k: 7 }, { y: '🧨 Uzay barutu', b: 3, u: 4, g: 7, z: 1 }, { y: '👾 Son savunma: en zorlular bir arada', k: 4, l: 5, e: 6, g: 7, u: 3 }, {}];
    // 🎁 sandık (v585): dev yenilince 1 sandık; 150 altınla da açılır. Eşya ekibindir, kalıcıdır; her türden en son gelen giyilir, evcil küplerin hepsi gezer. Kurala etkisi yok.
    const SANDIK = 150, ESYA = {
        tac: ['sapka', '👑', 'Kral tacı'], parti: ['sapka', '🥳', 'Parti şapkası'], sihir: ['sapka', '🧙', 'Sihirbaz şapkası'], kovboy: ['sapka', '🤠', 'Kovboy şapkası'], pervane: ['sapka', '🧢', 'Pervaneli şapka'],
        pkirmizi: ['pelerin', '🦸', 'Kahraman pelerini'], pmor: ['pelerin', '💜', 'Mor pelerin'], prenk: ['pelerin', '🎨', 'Rengarenk pelerin'],
        igok: ['iz', '🌈', 'Gökkuşağı oku'], ikar: ['iz', '❄️', 'Kar oku'], iates: ['iz', '🔥', 'Ateş oku'], ikalp: ['iz', '💖', 'Pembe ok'],
        kedi: ['evcil', '🐱', 'Kedi küp'], kopek: ['evcil', '🐶', 'Köpek küp'], ejder: ['evcil', '🐲', 'Ejderha küp'], tavsan: ['evcil', '🐰', 'Tavşan küp'] };
    const eksikEsya = (K) => Object.keys(ESYA).filter((x) => (K.esya || []).indexOf(x) === -1);
    const sandikVar = (K) => eksikEsya(K).length > 0 && ((K.sandik || 0) > 0 || K.altin >= SANDIK);
    function sandikAc(K) {
        if (!sandikVar(K)) return null; if (K.sandik > 0) K.sandik--; else K.altin -= SANDIK;
        const l = eksikEsya(K), tur = {}; l.forEach((x) => { (tur[ESYA[x][0]] = tur[ESYA[x][0]] || []).push(x); }); // önce tür, sonra eşya: arka arkaya hep şapka çıkmasın
        const t = Object.keys(tur), az = Math.min.apply(null, t.map((q) => (K.esya || []).filter((x) => ESYA[x][0] === q).length)), a = t.filter((q) => (K.esya || []).filter((x) => ESYA[x][0] === q).length === az), q = tur[a[Math.random() * a.length | 0]], e = q[Math.random() * q.length | 0];
        K.esya = (K.esya || []).concat(e); return e;
    }
    const seviyeOf = (K) => K.zin * (ODAS + 1) + K.oda + 1;
    const sevBilgi = (sv) => { const j = (sv - 1) % SEV.length; return sv > SEV.length && j === 0 ? { y: '🔥 Yeni tur: bütün küpler karışık', a: 5, b: 4, k: 6, u: 7, g: 8, e: 9 } : SEV[j]; };
    // no = o an kalan küp sayısı (öndeki küp en büyük no)
    function cinsOf(sv, can, no) { const b = sevBilgi(sv), p = can - no, v = (e, q) => e && p % e === q % e; return v(b.l, 1) ? 'lav' : v(b.b, 1) ? 'bomba' : v(b.g, 3) ? 'golem' : v(b.e, 3) ? 'ejder' : v(b.v, 3) ? 'alev' : v(b.k, 0) ? 'kalkan' : v(b.a, 2) ? 'altin' : v(b.u, 1) ? 'ucan' : ''; }
    const KART = { uc: ['Üçlü ok', 'İyi oklar 1 küp fazla vurur'], bomba: ['Büyük bomba', 'X 2 küp fazla patlatır'], mik: ['Mıknatıs', 'Altınlar iki kat'], doz: ['Buldozer', 'Hemen gelir, 3 küp ezer'] };
    const esikOf = (ort) => (ort >= 7 ? 9 : ort >= 5 ? 7 : 5); // Parkur / Zombi / Macera ile aynı seviye kuralı
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    const puanOf = (v) => { v = String(v == null ? '' : v).toUpperCase(); return v === 'X' ? 11 : v === 'M' ? 0 : (+v || 0); };
    const tipOf = (v, esik) => { const p = puanOf(v); return p === 11 ? 'guc' : p === 0 ? 'iska' : p < esik ? 'az' : p >= 9 ? 'cift' : 'iyi'; };
    const hasarOf = (t, k) => { k = k || {}; return t === 'guc' ? 5 + 2 * (k.bomba || 0) : t === 'cift' ? 3 + (k.uc || 0) : t === 'iyi' ? 2 + (k.uc || 0) : t === 'az' ? 1 : 0; };
    const zor = (zin) => 1 + 0.08 * Math.min(4, zin || 0); // her dünya biraz daha kalabalık, 5. dünyadan sonra sabit
    const odaCan = (n, zin) => Math.max(6, Math.min(20, Math.round((n || 1) * 1.2 * zor(zin)))), devCan = (n, zin) => Math.max(12, Math.min(40, Math.round((n || 1) * 2.4 * zor(zin))));
    const yeniZindan = (n, zin, altin) => { n = Math.max(1, n | 0); return { zin: zin || 0, oda: 0, kal: odaCan(n, zin), can: odaCan(n, zin), kir: 0, n: n, altin: altin || 0, kart: { uc: 0, bomba: 0, mik: 0 }, teklif: null }; };
    const teklifUret = (K) => Object.keys(KART).filter((x) => !(x === 'mik' && K.kart.mik)).sort(() => Math.random() - 0.5).slice(0, 2);
    // h küp vur → olay; K (kalıcı zindan) değişir. Odanın fazlası sonraki odaya geçmez.
    function hasarVer(K, h, ev) {
        const sv = seviyeOf(K), dev = K.oda >= ODAS, del = ev.tip === 'guc' || ev.tip === 'doz', once = K.kal; let v = 0, ek = 0, b = 0; ev.l = []; ev.kir = 0;
        // l: sırayla olan her şey {no, c cins, k kalkan kırıldı, z zincirleme (ok değil, patlama vurdu)}
        while ((h > 0 || b > 0) && K.kal > 0) {
            const z = b > 0 ? 1 : 0, c = dev ? '' : cinsOf(sv, K.can, K.kal); if (z) b--; else h--;
            if (ZIRH[c] && !del && (K.kir || 0) < ZIRH[c]) { K.kir = (K.kir || 0) + 1; ev.kir++; ev.l.push({ no: K.kal, c: c, k: K.kir, z: z }); continue; }
            if (!dev) ev.l.push({ no: K.kal, c: c, z: z }); K.kal--; K.kir = 0; v++;
            if (c === 'altin') ek += 5; else if (c === 'bomba') b += 2; else if (c === 'alev') b += 1; else if (c === 'lav') b += 3;
        }
        K.altin += (v + ek) * (K.kart.mik ? 2 : 1); ev.vur = v; ev.mik = !!K.kart.mik; ev.sev = sv;
        if (dev && once > K.can / 2 && K.kal <= K.can / 2 && K.kal > 0) ev.kiz = 1;
        if (K.kal <= 0) {
            if (K.oda >= ODAS) { ev.dev = 1; K.dost = 0; const z = K.zin + 1, a = K.altin + 20; Object.assign(K, yeniZindan(K.n, z, a)); ev.zin = z; if (eksikEsya(K).length) { K.sandik = (K.sandik || 0) + 1; ev.sandik = 1; } }
            else { ev.oda = K.oda; K.oda++; K.can = K.kal = K.oda === ODAS ? devCan(K.n, K.zin) : odaCan(K.n, K.zin); K.kir = 0; K.teklif = teklifUret(K); ev.teklif = K.teklif.slice(); }
        }
        ev.kal = K.kal; ev.can = K.can; ev.altin = K.altin; ev.n = K.n; ev.odaS = K.oda; ev.zinS = K.zin; return ev;
    }
    function okUygula(K, v, esik) { const tip = tipOf(v, esik); return hasarVer(K, hasarOf(tip, K.kart), { v: String(v).toUpperCase(), tip: tip }); }
    /* ---- v593 heyecan: zayıf nokta, kombo, takviye */
    const ZN = [['sari', '🟡', 'SARI', (p) => p >= 9], ['kirmizi', '🔴', 'KIRMIZI', (p) => p === 7 || p === 8], ['mavi', '🔵', 'MAVİ', (p) => p === 5 || p === 6]];
    const znOf = (K) => (seviyeOf(K) >= 2 && K.zn >= 0 && K.zn < ZN.length ? K.zn : -1);
    const sabOf = (K) => Math.max(2, Math.ceil(K.can / 5)) + (seviyeOf(K) < 12 ? 2 : 1); // seri sayısı: orta bir sınıf rahat yetişir, kötü gidişte takviye gelir
    const sabKal = (K) => (seviyeOf(K) < 3 ? null : K.sabSv === seviyeOf(K) && K.sab > 0 ? K.sab : sabOf(K));
    // bir serinin bütün okları; evler.tak = gelen takviye (küp)
    function seriUygula(K, oklar, esik, rnd) {
        const sv0 = seviyeOf(K), zn = znOf(K), evler = []; let ard = 0;
        oklar.forEach((v) => { const tip = tipOf(v, esik), p = puanOf(v); let h = hasarOf(tip, K.kart); const ek = {};
            if (zn >= 0 && ZN[zn][3](p)) { h += 2; ek.zay = zn; }
            ard = tip === 'iyi' || tip === 'cift' || tip === 'guc' ? ard + 1 : 0; if (ard >= 3 && ard % 3 === 0) { h += 2; ek.kombo = ard; }
            const s0 = seviyeOf(K), e = Object.assign(hasarVer(K, h, { v: String(v).toUpperCase(), tip: tip }), ek); evler.push(e); if (seviyeOf(K) === s0) olayOk(K, e, tip, p, evler); });
        if (oklar.length) olaySeri(K, evler);
        const sv1 = seviyeOf(K); evler.tak = 0;
        if (sv1 >= 3) { if (K.sabSv !== sv1 || !(K.sab > 0) || sv1 !== sv0) { K.sab = sabOf(K); K.sabSv = sv1; } if (sv1 === sv0 && oklar.length) { K.sab--; if (K.sab <= 0) { const t = K.oda >= ODAS ? 4 : 3; K.kal += t; K.can = Math.max(K.can, K.kal); K.kir = 0; K.sab = sabOf(K); evler.tak = t; } } }
        const r = rnd == null ? Math.random() : rnd; let z = Math.floor(r * ZN.length) % ZN.length; if (z === K.zn) z = (z + 1) % ZN.length; K.zn = z;
        return evler;
    }
    /* ---- 🎁 sürpriz odalar (v620): i simge, ad, y açıklama, h kaç isabette olur, yer: 1 yalnız oda, 2 yalnız dev, 3 ikisi de */
    const OLAY = {
        kaptan: { i: '👑', ad: 'Kaptan Küp', y: '3 iyi ok kaptanı devirir: 4 küp daha gider!', h: 3, yer: 1 },
        hirsiz: { i: '💰', ad: 'Altın hırsızı', y: '9, 10 ya da X atan çuvalı kapar: +30 altın. Kaçmadan yakala!', yer: 1 },
        karanlik: { i: '🔦', ad: 'Karanlık oda', y: 'Her isabet bir fener yakar. 4 fener yanınca 3 küp korkudan patlar!', h: 4, yer: 1 },
        firtina: { i: '⚡', ad: 'Yıldırım bulutu', y: 'Her serinin sonunda yıldırım düşer!', yer: 3 },
        dost: { i: '🥚', ad: 'Kayıp yumurta', y: '5 isabet yumurtayı ısıtır. İçinden kim çıkacak?', h: 5, yer: 1 },
        zar: { i: '🎳', ad: 'Dev top', y: 'Serinin sonunda dev top yuvarlanır: kaç iyi ok attıysan o kadar küp devirir!', yer: 3 },
        mancinik: { i: '🏹', ad: 'Dev yay', y: '3 iyi ok dev yayı kurar: 5 can birden!', h: 3, yer: 2 } };
    const olayVar = (K) => (K.olay && OLAY[K.olay.t] && K.olay.sv === seviyeOf(K) && !K.olay.bit ? K.olay : null);
    const olayAcik = () => !navigator.webdriver || !!window.__kbOlay;
    function olayKur(K, zorla) {
        const sv = seviyeOf(K); if (!zorla && (!olayAcik() || sv < 2 || (K.olay && K.olay.sv === sv))) return false;
        const dev = K.oda >= ODAS, son = K.olSon || []; let l = Object.keys(OLAY).filter((t) => (OLAY[t].yer & (dev ? 2 : 1)) && !(t === 'dost' && K.dost)); const y = l.filter((t) => son.indexOf(t) === -1); if (y.length) l = y;
        const t = zorla || l[Math.random() * l.length | 0]; K.olay = { t, sv, n: 0 }; K.olSon = son.concat(t).slice(-3); return true;
    }
    const olayEv = (K, h, ol) => hasarVer(K, h, { v: '', tip: 'olay', ol });
    // her oktan sonra: sayaç dolarsa sürprizin ödülü olay satırı olarak eklenir
    function olayOk(K, e, tip, p, evler) {
        const O = olayVar(K); if (!O) return; const iyi = tip === 'iyi' || tip === 'cift' || tip === 'guc', t = O.t, H = OLAY[t].h;
        if (t === 'hirsiz') { if (p >= 9) { O.bit = 1; K.altin += 30; evler.push(olayEv(K, 0, t)); } return; }
        if (!H || !(t === 'karanlik' || t === 'dost' ? tip !== 'iska' : iyi)) return;
        O.n++; e.adim = O.n; if (O.n < H) return; O.bit = 1; if (t === 'dost') K.dost = 1;
        evler.push(olayEv(K, t === 'kaptan' ? 4 : t === 'karanlik' ? 3 : t === 'mancinik' ? 5 : 0, t));
    }
    // serinin sonunda: yıldırım, zar, yavru; hırsız 3 seri yakalanmazsa kaçar
    function olaySeri(K, evler) {
        const sv = seviyeOf(K), O = olayVar(K), dev = K.oda >= ODAS;
        if (O && O.t === 'firtina') evler.push(olayEv(K, dev ? 3 : 2, 'firtina'));
        else if (O && O.t === 'zar') { const z = Math.max(1, Math.min(3, evler.filter((x) => x.tip === 'iyi' || x.tip === 'cift' || x.tip === 'guc').length)), e = olayEv(K, z, 'zar'); e.zar = z; evler.push(e); }
        else if (O && O.t === 'hirsiz' && ++O.n >= 3) { O.bit = 1; evler.push(olayEv(K, 0, 'kacti')); }
        if (K.dost && seviyeOf(K) === sv && !evler.some((e) => e.ol === 'dost')) evler.push(olayEv(K, dev ? 2 : 1, 'yavru'));
    }
    /* ---- 📜 günün görevi */
    const GOREV = { kup: ['Küp patlat', (n) => Math.max(15, n * 6)], zay: ['Zayıf nokta vur', (n) => Math.max(4, Math.round(n * 0.8))], kom: ['Kombo yap', (n) => Math.max(3, Math.round(n * 0.4))], on: ['9, 10 ya da X at', (n) => Math.max(4, Math.round(n * 0.6))], sev: ['Seviye atla', () => 4] };
    function gorevKur(st, n) { if (!olayAcik() || (st.gorev && GOREV[st.gorev.t] && !st.gorev.ok)) return; const once = st.gorev && st.gorev.t, l = Object.keys(GOREV).filter((t) => t !== once), t = l[Math.random() * l.length | 0]; st.gorev = { t, n: GOREV[t][1](n || 1), y: 0, no: (st.gorev ? st.gorev.no : 0) + 1 }; }
    // seri bitince ilerlet; tamamlanırsa ödül K'ye yazılır, metni döner
    function gorevIslet(st, K, evler, svFark) {
        const g = st.gorev; if (!g || g.ok || !GOREV[g.t]) return '';
        g.y += g.t === 'kup' ? evler.reduce((a, e) => a + (e.vur || 0), 0) : g.t === 'zay' ? evler.filter((e) => e.zay != null).length : g.t === 'kom' ? evler.filter((e) => e.kombo).length : g.t === 'on' ? evler.filter((e) => e.v && puanOf(e.v) >= 9).length : Math.max(0, svFark);
        if (g.y < g.n) return ''; g.y = g.n; g.ok = 1; if (g.no === 1 && eksikEsya(K).length) { K.sandik = (K.sandik || 0) + 1; return '🎁 SANDIK KAZANDINIZ!'; } K.altin += 60; return '+60 ALTIN!';
    }
    // bekleyenlerin güç seçimi; Buldozer hemen 3 küp ezer
    function kartUygula(K, k) {
        if (!K.teklif || K.teklif.indexOf(k) === -1 || !KART[k]) return null; K.teklif = null;
        if (k === 'doz') return hasarVer(K, 3, { v: '', tip: 'doz' });
        K.kart[k] = (K.kart[k] || 0) + 1; return { tip: 'kart', k: k };
    }

    /* ================================================================ durum */
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    /* ---- 🏫 sınıflar (v593): her sınıfın kendi zindanı */
    const A_SIN = () => 'dag_km_kbs_' + konum();
    let _sid = null, _sidK = '';
    const sid = () => { if (!_sid || _sidK !== konum()) { _sidK = konum(); _sid = sinifBul(); } return _sid; };
    const A_GUN = () => 'dag_km_kup_' + konum() + '_' + sid(), A_KAL = () => 'dag_km_kbk_' + konum() + '_' + sid();
    function sinifKayit() { const R = oku(A_SIN()) || {}; if (!R.l || typeof R.l !== 'object') R.l = {}; return R; }
    const dersSlot = () => { try { return typeof kmDersSlot === 'function' ? kmDersSlot() : null; } catch (e) { return null; } };
    function sinifYeni(R, slot) {
        let n = 1; while (R.l['s' + n]) n++; const id = 's' + n, saat = slot && slot.bas ? slot.bas : String(new Date().getHours()).padStart(2, '0') + ':00';
        let ad = saat + ' grubu', q = 2; const ad0 = ad; while (Object.keys(R.l).some((k) => R.l[k].ad === ad)) ad = ad0 + ' (' + q++ + ')';
        // ilk sınıf eski tek zindanı devralır (kaldığınız yerden)
        if (!Object.keys(R.l).length) { const k0 = 'dag_km_kbk_' + konum(), g0 = 'dag_km_kup_' + konum(), K0 = oku(k0), G0 = oku(g0); if (K0) yaz(k0 + '_' + id, K0); if (G0) yaz(g0 + '_' + id, G0); }
        R.l[id] = { ad, uye: [], slot: [], son: bugun() }; return id;
    }
    function sinifBul() {
        const R = sinifKayit(), kim = atabilenler().map(kimlik), slot = dersSlot(), imza = kim.slice().sort().join('·'), ids = Object.keys(R.l);
        let id = R.sec && R.sec.tarih === bugun() && R.sec.imza === imza && R.l[R.sec.id] ? R.sec.id : null; // koçun bugünkü seçimi
        if (!id && slot && slot.id) id = ids.find((k) => (R.l[k].slot || []).indexOf(slot.id) !== -1) || null;
        if (!id && kim.length) { let en = 0, b = null; ids.forEach((k) => { const u = R.l[k].uye || [], o = kim.filter((x) => u.indexOf(x) !== -1).length / kim.length; if (o > en) { en = o; b = k; } }); if (en >= 0.5) id = b; }
        if (!id && !kim.length && !slot && ids.length) id = ids.slice().sort((a, b) => String(R.l[b].son).localeCompare(String(R.l[a].son)))[0];
        if (!id) id = sinifYeni(R, slot);
        const c = R.l[id]; if (slot && slot.id && (c.slot || []).indexOf(slot.id) === -1) c.slot = (c.slot || []).concat(slot.id).slice(-6);
        c.uye = (c.uye || []).concat(kim.filter((x) => (c.uye || []).indexOf(x) === -1)).slice(-60); c.son = bugun(); yaz(A_SIN(), R); return id;
    }
    function sinifSec(id) { if (_kilit) return; const R = sinifKayit(); if (id === 'yeni') id = sinifYeni(R, dersSlot()); if (!R.l[id]) return; R.sec = { tarih: bugun(), imza: atabilenler().map(kimlik).sort().join('·'), id }; R.l[id].son = bugun(); yaz(A_SIN(), R); _sid = id; _sidK = konum(); if (D) D.sifirla(); hud(); haritaAc(); }
    const sinifAd = () => { const c = sinifKayit().l[sid()]; return c ? c.ad : ''; };
    // bütün sınıfların seviyesi (haritadaki sınıflar yarışı)
    const siniflar = () => { const R = sinifKayit(); return Object.keys(R.l).map((k) => { const K = oku('dag_km_kbk_' + konum() + '_' + k); return { id: k, ad: R.l[k].ad, sv: K && K.zin >= 0 ? seviyeOf(K) : 1, son: R.l[k].son }; }).sort((a, b) => b.sv - a.sv || String(a.ad).localeCompare(String(b.ad))); };
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.atan) { st = { tarih: bugun(), tur: 1, atan: {}, kup: {}, ozgur: [] }; yaz(A_GUN(), st); } if (!st.kup) st.kup = {}; if (!Array.isArray(st.ozgur)) st.ozgur = []; if (!(st.bas > 0)) { st.bas = seviyeOf(kal()); yaz(A_GUN(), st); } return st; }
    function kal() {
        let K = oku(A_KAL());
        if (!K || !(K.oda >= 0 && K.oda <= ODAS) || !(K.kal > 0) || !(K.can > 0) || !K.kart || typeof K.kart !== 'object' || !(K.zin >= 0)) { K = yeniZindan(atabilenler().length); yaz(A_KAL(), K); }
        if (K.teklif && !(Array.isArray(K.teklif) && K.teklif.every((x) => KART[x]))) K.teklif = null;
        // v585 öncesi kayıt: geçilmiş dünyalar için en çok 3 sandık hediye
        if (!Array.isArray(K.esya)) { K.esya = []; if (!(K.sandik > 0)) K.sandik = Math.min(3, K.zin); } K.esya = K.esya.filter((x) => ESYA[x]);
        return K;
    }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((x) => (st.atan[kimlik(x)] || 0) >= st.tur); };
    // oda temizlenince kafesteki arkadaşlar: sıradakinden sonra gelen, bugün henüz ekibe katılmamış olanlar
    function kafestekiler(st, s, n) {
        const l = atabilenler(), i0 = Math.max(0, l.indexOf(s)), o = [];
        for (let k = 1; k < l.length && o.length < n; k++) { const x = l[(i0 + k) % l.length]; if (st.ozgur.indexOf(kimlik(x)) === -1 && !(st.atan[kimlik(x)] >= st.tur)) o.push(x); }
        return o;
    }
    const kafesSay = () => Math.max(1, Math.min(4, Math.ceil(atabilenler().length / ODAS)));
    function kurtar(st, ev, s) { if (ev.oda == null) return; const l = kafestekiler(st, s, kafesSay()); l.forEach((x) => st.ozgur.push(kimlik(x))); ev.kurtulan = l.map((x) => ({ ad: ilkAd(x.ad), r: renkOf(x) })); }

    /* ================================================================ ses */
    let AC = null;
    function ses(f, d, tip, f2, v) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = tip || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || 0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(AC.destination); o.start(); o.stop(t + d); } catch (e) { } }

    /* ================================================================ 3B dünya (THREE yüklendikten sonra kurulur) */
    function dunyaKur(kap) {
        const yaz=yaziGoster,simdi=simdiYaz,T=THREE,V=(x,y,z)=>new T.Vector3(x,y,z),R=Math.random,PI=Math.PI,sec=l=>l[R()*l.length|0],sakin=matchMedia('(prefers-reduced-motion:reduce)').matches;
        const LAV='#ff5a14',TEMA=[{ad:'Taş zindan',es:'sandik',arka:'#231d3d',yer:'#6f6a96',yer2:'#615c88',duvar:'#8f88bd',ust:'#b3abdf',kaya:'#352d58',isik:'#ffb45c',gi:.8,hi:.62},
        {ad:'Mantar mağarası',arka:'#12302e',yer:'#4f7a6a',yer2:'#456d5f',duvar:'#3f5f58',ust:'#7fd1a8',kaya:'#1f4440',isik:'#7dffcf',gi:.75,hi:.6,es:'mantar',duv:'kaya',hava:'spor',halk:'balcik',diz:'halka'},
        {ad:'Alevli demirhane',arka:'#2b1012',yer:'#5d5763',yer2:'#504a56',duvar:'#6b4a45',ust:'#b96a48',kaya:'#2a1a20',isik:'#ff8a2a',gi:.8,hi:.62,taban:LAV,es:'ors',duv:'sutun',zem:1,ates:1,top:'ates',hava:'kor',halk:'iskelet',diz:'ucgen'},
        {ad:'Buz mağarası',es:'buz',hava:'kar',arka:'#123a5c',yer:'#a9dcf2',yer2:'#93cdea',duvar:'#5fa6d6',ust:'#e9f9ff',kaya:'#23608f',isik:'#8ff0ff',gi:.75,hi:.6},
        {ad:'Karlı orman',arka:'#7fa9c8',yer:'#b9cfde',yer2:'#aac3d4',duvar:'#9db6c8',ust:'#f4fbff',kaya:'#8fb0c6',isik:'#ffd98a',gi:.75,hi:.55,es:'kutuk',duv:'cam',top:'kar',hava:'kar',halk:'yeti',diz:'ucgen'},
        {ad:'Kristal mağara',arka:'#241048',yer:'#5b4a9a',yer2:'#50408c',duvar:'#6a4fc0',ust:'#c79bff',kaya:'#35206b',isik:'#ff8bff',gi:.8,hi:.6,es:'kristal',duv:'kristal',hava:'toz',halk:'orumcek',diz:'halka'},
        {ad:'Çöl kalesi',es:'kaktus',hava:'kum',arka:'#8a4a2c',yer:'#f0c987',yer2:'#e5b971',duvar:'#c98748',ust:'#f7dca6',kaya:'#a8602f',isik:'#ffd67a',gi:.85,hi:.58},
        {ad:'Karanlık piramit',arka:'#1a1206',yer:'#a98248',yer2:'#997440',duvar:'#8a6534',ust:'#e0b860',kaya:'#3a2a14',isik:'#ffb03a',gi:.65,hi:.5,es:'hazine',duv:'sutun',ates:1,top:'ates',halk:'iskelet',diz:'ucgen'},
        {ad:'Akrep vadisi',arka:'#a84a26',yer:'#d08a55',yer2:'#c37d48',duvar:'#a8552f',ust:'#f0a86a',kaya:'#8a3f22',isik:'#ffd67a',gi:.8,hi:.55,es:'kaktus',duv:'kaya',hava:'kum',halk:'orumcek',diz:'halka'},
        {ad:'Lav ocağı',es:'lav',zem:1,ates:1,top:'ates',hava:'kor',arka:'#3a0f12',yer:'#5d4650',yer2:'#503b46',duvar:'#7a4a48',ust:'#b96a4c',kaya:'#2e1a22',isik:'#ff7a2a',gi:.85,hi:.66,taban:LAV},
        {ad:'Yanan orman',arka:'#4a1a0e',yer:'#57443b',yer2:'#4b3a32',duvar:'#5a3a2c',ust:'#c9683a',kaya:'#241512',isik:'#ff7a2a',gi:.8,hi:.6,taban:LAV,es:'kutuk',duv:'yanik',ates:1,top:'ates',hava:'kor',halk:'yarasa',diz:'ucgen'},
        {ad:'Ejderha yuvası',arka:'#1c0a1e',yer:'#64466a',yer2:'#573c5c',duvar:'#4c2d54',ust:'#ff6a3a',kaya:'#27122c',isik:'#ff5a2a',gi:.85,hi:.62,taban:LAV,es:'yumurta',duv:'kemik',zem:1,ates:1,top:'ates',hava:'kor',halk:'iskelet',diz:'halka'},
        {ad:'Uzay üssü',es:'enerji',hava:'toz',arka:'#0b0a2a',yer:'#6a76c9',yer2:'#5a64b5',duvar:'#4a4fa6',ust:'#9fe8ff',kaya:'#3b2a78',isik:'#b98bff',gi:.85,hi:.66,taban:'#141040'},
        {ad:'Ay yüzeyi',arka:'#05060f',yer:'#a9adba',yer2:'#9a9eac',duvar:'#868b9c',ust:'#d4d8e4',kaya:'#555a6c',isik:'#9fd0ff',gi:.85,hi:.5,taban:'#2a2d3a',es:'roket',duv:'kaya',top:'gok',hava:'toz',halk:'balcik',diz:'ucgen'},
        {ad:'Uzaylı bahçesi',arka:'#0e2438',yer:'#3f8f7a',yer2:'#37806d',duvar:'#8a3fb0',ust:'#ff8bf0',kaya:'#2c1d55',isik:'#7dffb0',gi:.8,hi:.6,taban:'#141040',es:'mantar',duv:'kristal',hava:'spor',halk:'orumcek',diz:'halka'}],ND=5;
        // dev arenası: dünyanın yeri, kararmış gök + alev halkası
        const ARENA=['#2a0f1e','#0a2340','#5a2414','#2a0608','#14052e'].map((a,w)=>Object.assign({},TEMA[w*3],{arka:a,ates:1,top:''})),mek=(zin,j)=>j>=ODAS?ARENA[zin%ND]:TEMA[mekNo(zin,j)];
        const DRENK=[['#f0293e','#ff7b85'],['#4aa8ff','#d9fbff'],['#f0b429','#2b5fc0'],['#ff5a14','#ffd23f'],['#9b5cff','#7dffb0']];
        const rn=new T.WebGLRenderer({antialias:true});rn.shadowMap.enabled=true;rn.shadowMap.type=T.PCFShadowMap;rn.outputEncoding=T.sRGBEncoding;kap.insertBefore(rn.domElement,kap.firstChild);
        const S=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.5,160),col=h=>new T.Color(h).convertSRGBToLinear();S.background=col(TEMA[0].arka);S.fog=new T.Fog(TEMA[0].arka,34,70);S.fog.color.copy(S.background);
        const hemi=new T.HemisphereLight('#ffffff','#8f86c8',.62);S.add(hemi);const gun=new T.DirectionalLight('#fff3e0',.8);gun.castShadow=true;gun.shadow.mapSize.set(1024,1024);Object.assign(gun.shadow.camera,{left:-13,right:13,top:13,bottom:-13,far:60});gun.shadow.bias=-.001;gun.shadow.normalBias=.04;S.add(gun,gun.target);
        // parçalar renk taşıyan ağlar olarak kurulur, sonra tek ağda birleşir (az çizim = akıcı; v557 dersi). Hareket eden parça har() ile işaretlenir.
        const bell={},mat=(h,k)=>{k=k||1;return bell[h+k]||(bell[h+k]={renk:col(h).multiplyScalar(k)})},ORT=new T.MeshLambertMaterial({vertexColors:true}),har=o=>{o.userData.har=1;return o};
        const gb={};function kut(w,h,d,r){r=Math.min(r==null?.12:r,w/2.1,h/2.1,d/2.1);const k=[w,h,d,r].join();if(gb[k])return gb[k];if(!r)return gb[k]=new T.BoxGeometry(w,h,d);const s=new T.Shape(),a=w/2-r,b=h/2-r;s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b);s.lineTo(-a,b);s.closePath();const g=new T.ExtrudeGeometry(s,{depth:d-2*r,bevelEnabled:true,bevelSize:r,bevelThickness:r,bevelSegments:2});g.translate(0,0,-d/2+r);return gb[k]=g}
        const sil=(a,b,h,n)=>gb['s'+[a,b,h,n]]||(gb['s'+[a,b,h,n]]=new T.CylinderGeometry(a,b,h,n||12));
        function mk(g,m,x,y,z,p){const k=new T.Mesh(g,m);k.position.set(x,y,z);p.add(k);return k}
        function topla(kok,golge){const ks=[kok];kok.traverse(o=>{if(o!==kok&&o.userData.har)ks.push(o)});for(const r of ks){const l=[];const gez=(o,M)=>{for(const c of o.children){if(c.userData.har)continue;c.updateMatrix();const m=M.clone().multiply(c.matrix);if(c.isMesh&&c.material.renk)l.push([c,m]);gez(c,m)}};gez(r,new T.Matrix4());if(!l.length)continue;let n=0;for(const[c]of l){const g=c.geometry;n+=g.index?g.index.count:g.attributes.position.count}const A=new Float32Array(n*3),B=new Float32Array(n*3),D=new Float32Array(n*3),v=V(0,0,0),nm=new T.Matrix3();let k=0;for(const[c,m]of l){const g=c.geometry,ix=g.index,p=g.attributes.position,q=g.attributes.normal,f=c.material.renk,a=ix?ix.count:p.count;nm.getNormalMatrix(m);for(let i=0;i<a;i++){const j=ix?ix.getX(i):i;v.fromBufferAttribute(p,j).applyMatrix4(m).toArray(A,k);v.fromBufferAttribute(q,j).applyMatrix3(nm).normalize().toArray(B,k);D[k]=f.r;D[k+1]=f.g;D[k+2]=f.b;k+=3}}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(A,3));g.setAttribute('normal',new T.BufferAttribute(B,3));g.setAttribute('color',new T.BufferAttribute(D,3));for(const[c]of l)c.parent&&c.parent.remove(c);const b=new T.Mesh(g,ORT);b.userData.bir=1;b.castShadow=golge!==0;b.receiveShadow=golge!==1;r.add(b)}return kok}
        const sok=g=>{if(!g)return;S.remove(g);g.traverse(o=>{if(o.userData.bir)o.geometry.dispose()})};
        // küçük küp yağmuru + altınlar: tek çizimde
        const PN=560,pm=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),PN);pm.frustumCulled=false;S.add(pm);const PA=Array.from({length:PN},()=>({l:9,L:1,p:V(0,-99,0),v:V(0,0,0),b:0,a:0,g:15}));let pi=0;const dm=new T.Object3D();
        for(let i=0;i<PN;i++)pm.setColorAt(i,new T.Color(1,1,1));
        function sac(p,n,c,hz,b,o){const k=Array.isArray(c)?c.map(col):[col(c)];for(let i=0;i<n;i++){const q=PA[pi],a=R()*6.3;q.p.copy(p).add(V((R()-.5)*.6,(R()-.5)*.6,(R()-.5)*.6));q.v.set(Math.cos(a)*hz*R(),hz*(.5+R()*.8),Math.sin(a)*hz*R());q.l=0;q.L=.6+R()*.5;q.b=b*(.6+R()*.8);q.a=R()*9;q.g=o&&o.g!=null?o.g:15;q.alt=o&&o.alt;if(q.alt)q.L=1.15+R()*.35;if(o&&o.L)q.L=o.L;pm.setColorAt(pi,k[i%k.length]);pi=(pi+1)%PN}pm.instanceColor.needsUpdate=true}
        const pc=document.createElement('canvas');pc.width=pc.height=64;{const x=pc.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)}const PT=new T.CanvasTexture(pc);
        const parla=(c,b,p,x,y,z,o)=>{const s=new T.Sprite(new T.SpriteMaterial({map:PT,color:col(c),transparent:true,opacity:o||.8,depthWrite:false,blending:T.AdditiveBlending}));s.scale.set(b,b,1);s.position.set(x,y,z);p.add(s);return s};
        let tws=[],gecici=[],zmn=0,TH=1,yv=1,sars=0,kosu=false,kapali=false,CB={};const tw=(d,f)=>new Promise(r=>tws.push({t:0,d,f,r})),bek=d=>tw(d,()=>{}),yum=q=>q*q*(3-2*q);
        const gecEkle=o=>{S.add(o);gecici.push(o);return o},gecSil=o=>{S.remove(o);const j=gecici.indexOf(o);if(j>=0)gecici.splice(j,1);o.traverse(q=>{if(q.material&&q.material!==ORT&&!q.material.renk&&q.userData.tek)q.material.dispose()})};
        // küp kahraman (yayıyla)
        const YAYR=[['#8a4f24','#b36a34',1],['#b9c4d8','#eef3ff',1.1],['#e0a800','#ffd23f',1.2],['#e5381b','#ff9a2a',1.4],['#4ad7f5','#d9fbff',1.4]];
        let esya=[];const giyili=t=>{const l=esya.filter(x=>ESYA[x][0]===t);return l[l.length-1]||''},ekKey=()=>giyili('sapka')+'|'+giyili('pelerin');
        const SAPKA={tac:g=>{mk(kut(.96,.2,.96,.05),mat('#ffc21a',1.2),0,1.4,0,g);for(const x of[-1,0,1])for(const z of[-1,1])mk(kut(.18,.34,.18,.04),mat(x?'#ffd23f':'#ff5d8f',1.2),x*.36,1.62,z*.36,g)},
        parti:g=>{mk(sil(.02,.46,1,12),mat('#ff5d8f',1.1),0,1.8,0,g);mk(sil(.29,.36,.16,12),mat('#ffd23f',1.2),0,1.66,0,g);mk(kut(.26,.26,.26,.1),mat('#7df0ff',1.3),0,2.34,0,g)},
        sihir:g=>{mk(sil(.82,.82,.09,18),mat('#5b2fc0'),0,1.36,0,g);mk(sil(.04,.5,1.15,12),mat('#7a45e8'),0,1.95,0,g);mk(sil(.48,.52,.16,12),mat('#ffd23f',1.2),0,1.48,0,g)},
        kovboy:g=>{mk(kut(1.6,.1,1.2,.05),mat('#a5622c'),0,1.36,0,g);for(const x of[-1,1])mk(kut(.1,.26,1.1,.04),mat('#8a4f24'),x*.78,1.48,0,g);mk(kut(.8,.5,.72,.12),mat('#b8733a'),0,1.64,0,g);mk(kut(.84,.14,.76,.04),mat('#e5383b'),0,1.47,0,g)},
        pervane:g=>{mk(sil(.42,.56,.3,14),mat('#2c8be0'),0,1.44,0,g);mk(kut(.5,.08,.4,.03),mat('#ffd23f'),0,1.36,.6,g);mk(kut(.07,.3,.07,.02),mat('#e5383b'),0,1.7,0,g);const p=mk(kut(1.3,.06,.2,.02),mat('#ff5d5d',1.1),0,1.86,0,g);p.rotation.y=.6}};
        const PELERIN={pkirmizi:['#ff3348'],pmor:['#a45bff'],prenk:['#ff4d5e','#ff9a2a','#ffe14d','#4ade80','#4aa8ff']};
        function kahraman(r,kd){kd=kd||0;const shp=giyili('sapka'),pel=PELERIN[giyili('pelerin')];const k=new T.Group(),g=har(new T.Group());k.add(g);const c=mat(r),ko=mat(r,.62),si=mat('#1c1830'),be=mat('#ffffff',1.1);mk(kut(1.1,1.02,1.1,.17),c,0,.78,0,g);mk(kut(1.14,.2,1.14,.07),be,0,1.06,0,g);mk(kut(.5,.06,.5,.02),ko,0,1.31,0,g);
        for(const x of[-1,1]){mk(kut(.22,.3,.06,.03),be,x*.23,.74,.55,g);mk(kut(.11,.17,.05,.02),si,x*.21,.72,.585,g);mk(kut(.34,.28,.44,.08),ko,x*.27,.16,.02,g)}mk(kut(.26,.07,.05,.02),si,0,.48,.56,g);for(const x of[-1,1])mk(kut(.14,.12,.4,.04),be,x*.16,1.02,-.68,g).rotation.y=x*.4;
        const y=har(new T.Group());y.position.set(.66,.75,.34);g.add(y);if(shp)SAPKA[shp](g);if(pel)pel.forEach((c,i)=>{const b=1.04/pel.length;mk(kut(b+.01,.92,.09,.02),mat(c,1.1),-.52+b*(i+.5),.58,-.68,g).rotation.x=.22});else if(kd>0){const q=YAYR[kd];mk(kut(.8,.7,.08,.03),mat(q[0],q[2]),0,.5,-.64,g).rotation.x=.2}if(kd>1&&!shp)mk(kut(.16,.34,.7,.05),mat(YAYR[kd][1],YAYR[kd][2]),0,1.48,-.05,g);if(kd>2)for(const x of[-1,1])mk(kut(.26,.3,.6,.07),mat(YAYR[kd][1],YAYR[kd][2]),x*.6,1.02,0,g);
        const a=mat(YAYR[kd][0],YAYR[kd][2]),a2=mat(YAYR[kd][1],YAYR[kd][2]),ip=mat('#f4f0e2');for(let i=-2;i<=2;i++){const m=mk(kut(.11,.42,.12,.03),i%2?a:a2,0,i*.34,-Math.abs(i)*Math.abs(i)*.06,y);m.rotation.x=i*.28}mk(kut(.03,1.4,.03,0),ip,0,0,-.26,y);y.rotation.z=PI/2*.92;k.userData={g,y,f:R()*6};topla(k,1);S.add(k);return k}
        // canavarlar (yüz −z'ye, ekibe bakar). zp: kırılan zırh parçaları sırayla
        const goz=(g,r,x,y,z,b,hh)=>{for(const s of[-1,1])mk(kut(b||.22,hh||.18,.06,.03),mat(r,1.6),s*x,y,z,g)},dis=(g,y,z,n,b)=>{for(let i=0;i<n;i++)mk(sil(.06,0,.2,4),mat('#fff3d8',1.1),(i-(n-1)/2)*(b||.2),y,z,g)};
        const CANAVAR={
        balcik:(g,r)=>{const a=mat(sec(['#5fd35a','#4cc46a','#86d94a'])),b=mat('#2c7a3c');mk(kut(1.3,.62,1.3,.24),a,0,.32,0,g);mk(kut(1,.6,1,.24),a,0,.78,0,g);mk(kut(.5,.3,.5,.12),a,.1,1.16,.05,g);goz(g,'#ffffff',.24,.84,-.5,.26,.28);goz(g,'#14301a',.22,.82,-.54,.12,.16);mk(kut(.6,.16,.06,.03),b,0,.46,-.66,g);dis(g,.5,-.68,3);for(const x of[-.5,.45])mk(kut(.24,.14,.24,.06),b,x,.66,.2,g)},
        iskelet:g=>{const a=mat('#e9e2cc'),k=mat('#17131f');mk(kut(1.05,.82,.95,.14),a,0,1.12,0,g);mk(kut(.74,.22,.7,.06),a,0,.64,-.06,g);for(const x of[-1,1]){mk(kut(.32,.32,.08,.06),k,x*.25,1.14,-.46,g);mk(kut(.12,.12,.06,.03),mat('#ff3b2e',1.9),x*.24,1.12,-.5,g);mk(kut(.16,.6,.16,.04),a,x*.62,.5,-.1,g);mk(kut(.18,.34,.2,.05),a,x*.22,.16,0,g)}mk(kut(.12,.14,.06,.02),k,0,.92,-.47,g);for(let i=0;i<4;i++)mk(kut(.05,.14,.04,.01),k,-.2+i*.13,.72,-.42,g);for(const y of[.38,.52])mk(kut(.7,.07,.4,.02),a,0,y,0,g);mk(kut(.1,1,.06,.02),mat('#9aa3b8'),.74,.9,-.36,g).rotation.x=-.5;mk(kut(.34,.08,.1,.02),mat('#8a5a2a'),.74,.5,-.16,g)},
        orumcek:g=>{const a=mat('#3a2550'),b=mat('#6a2f8a'),k=mat('#241634');mk(kut(.95,.6,.9,.16),a,0,.72,-.1,g);mk(kut(1.15,.85,1.05,.22),b,0,.86,.82,g);mk(kut(.4,.1,.4,.03),mat('#ff3b5e',1.5),0,1.3,.82,g);for(const x of[-1,1]){for(let i=0;i<4;i++){const z=-.35+i*.3;const p=mk(kut(.75,.1,.1,.03),k,x*.78,.92,z,g);p.rotation.z=x*.55;const q=mk(kut(.1,.95,.1,.03),k,x*1.18,.5,z+(i-1.5)*.12,g);q.rotation.z=x*.22}mk(sil(.08,0,.34,4),mat('#fff3d8'),x*.16,.42,-.56,g)}goz(g,'#ff2e2e',.16,.84,-.56,.16,.16);goz(g,'#ff2e2e',.36,.94,-.54,.11,.11)},
        yeti:g=>{const a=mat('#dfeefa'),b=mat('#5f8fc0'),k=mat('#1a2433');mk(kut(1.35,1.35,1.1,.2),a,0,.8,0,g);mk(kut(.84,.6,.1,.05),b,0,1,-.55,g);goz(g,'#ffffff',.2,1.1,-.6,.2,.16);goz(g,'#c01822',.18,1.09,-.63,.09,.1);mk(kut(.5,.14,.05,.02),k,0,.82,-.61,g);dis(g,.84,-.63,3,.18);for(const x of[-1,1]){mk(sil(0,.15,.5,6),mat('#8a6a4a'),x*.5,1.66,0,g).rotation.z=-x*.5;mk(kut(.4,1,.5,.14),a,x*.86,.7,-.12,g);mk(kut(.36,.26,.44,.08),b,x*.86,.16,-.2,g);mk(kut(.2,.12,.06,.02),k,x*.3,1.28,-.58,g).rotation.z=x*.4}},
        yarasa:(g,r,u)=>{u.uc=1;const a=mat('#4a2436'),b=mat('#a8324a'),k=mat('#1b0f16');mk(kut(.85,.85,.75,.18),a,0,.7,0,g);for(const x of[-1,1]){mk(sil(0,.17,.5,4),a,x*.28,1.3,0,g);mk(kut(.75,.62,.07,.02),b,x*.78,.95,.1,g).rotation.z=x*.35;mk(kut(.6,.46,.07,.02),b,x*1.32,.98,.1,g).rotation.z=-x*.3;mk(kut(.8,.1,.1,.03),k,x*.8,1.26,.1,g).rotation.z=x*.35;mk(sil(.06,0,.26,4),mat('#fff3d8'),x*.14,.34,-.4,g)}goz(g,'#ffd23f',.2,.82,-.4,.22,.2);goz(g,'#1b0f16',.18,.8,-.43,.08,.14);mk(kut(.44,.1,.05,.02),k,0,.5,-.4,g)},
        alev:g=>{const a=mat('#ff5a14',1.4),b=mat('#ffb01f',1.7),c=mat('#fff0a0',1.8),k=mat('#2b0a06');mk(kut(1.1,.3,1.1,.1),mat('#3a1c18'),0,.15,0,g);mk(sil(.3,.66,.9,8),a,0,.7,0,g);mk(sil(0,.46,1.1,8),a,0,1.5,.04,g);mk(sil(.1,.42,.7,8),b,0,.62,-.28,g);mk(sil(0,.24,.7,7),b,0,1.3,-.16,g);mk(sil(0,.16,.4,6),c,0,.6,-.62,g);for(const x of[-1,1]){mk(sil(0,.26,.8,6),a,x*.55,1.05,.05,g).rotation.z=-x*.35;mk(kut(.26,.2,.08,.03),k,x*.22,1,-.56,g).rotation.z=x*.35}mk(kut(.4,.16,.08,.03),k,0,.7,-.66,g)},
        golem:(g,r,u)=>{const a=mat('#7d8294'),b=mat('#5b6074'),s=mat('#ffb01f',1.8),k=mat('#1c1e28');mk(kut(1.5,1.15,1.1,.16),a,0,.95,0,g);mk(kut(.85,.6,.8,.12),b,0,1.75,-.12,g);goz(g,'#ffb01f',.2,1.8,-.54,.24,.12);mk(kut(.5,.1,.05,.02),k,0,1.58,-.54,g);for(const x of[-1,1]){mk(kut(.46,1.15,.56,.12),b,x*1,.78,-.16,g);mk(kut(.56,.46,.62,.12),a,x*1.02,.24,-.24,g);mk(kut(.46,.5,.56,.1),b,x*.4,.24,0,g);mk(kut(.08,.5,.05,.02),s,x*.34,.9,-.56,g).rotation.z=x*.6}mk(kut(.08,.4,.05,.02),s,0,1.16,-.56,g).rotation.z=.3;
        u.zp=[0,1].map(i=>{const p=har(new T.Group());g.add(p);const x=i?1:-1;mk(kut(.72,.95,.24,.08),mat('#9aa0b4'),x*.38,.98,-.68,p);mk(kut(.5,.26,.08,.03),mat('#b9bfd0'),x*.38,1.2,-.82,p);mk(kut(.66,.36,.8,.1),mat('#9aa0b4'),x*.92,1.5,-.05,p);mk(sil(0,.14,.4,5),mat('#d5dae6'),x*.95,1.85,-.05,p);return p})},
        ejder:(g,r,u)=>{u.uc=1;const a=mat('#c22a2a'),b=mat('#ffb54a'),k=mat('#3a0d12');mk(kut(1,.85,1.2,.18),a,0,.7,.2,g);mk(kut(.6,.6,.12,.04),b,0,.6,-.42,g);mk(kut(.75,.62,.7,.12),a,0,1.35,-.3,g);mk(kut(.52,.34,.5,.08),a,0,1.22,-.8,g);for(const x of[-1,1]){mk(kut(.08,.08,.05,.02),k,x*.12,1.3,-1.06,g);mk(sil(0,.11,.5,5),mat('#fff3d8'),x*.28,1.85,-.1,g).rotation.x=.4;mk(kut(.9,.7,.07,.02),mat('#7a1424'),x*.95,1.15,.3,g).rotation.z=x*.5;mk(kut(.7,.5,.07,.02),b,x*1.5,1.36,.3,g).rotation.z=-x*.1;mk(kut(1,.11,.12,.03),k,x*1,1.5,.3,g).rotation.z=x*.5;mk(kut(.3,.2,.4,.06),a,x*.32,.16,-.05,g)}goz(g,'#ffe14d',.24,1.5,-.66,.2,.16);goz(g,'#1b0f16',.23,1.5,-.69,.07,.15);dis(g,1.02,-1,3,.16);for(let i=0;i<3;i++)mk(sil(0,.12,.3,4),b,0,1.22-i*.1,.2+i*.36,g);mk(kut(.3,.3,.8,.08),a,0,.6,1.05,g);
        u.zp=[0,1].map(i=>{const p=har(new T.Group());g.add(p);if(i)mk(kut(.86,.3,.8,.08),mat('#6d7690'),0,1.72,-.3,p);else{mk(kut(1.1,.66,.2,.07),mat('#8a93ad'),0,.62,-.56,p);mk(kut(.26,.26,.1,.04),mat('#ffd23f',1.3),0,.64,-.68,p)}return p})}};
        const HPR={balcik:['#5fd35a','#2c7a3c','#c9ffb0'],iskelet:['#e9e2cc','#ffffff','#8f866c'],orumcek:['#6a2f8a','#3a2550','#ff3b5e'],yeti:['#dfeefa','#5f8fc0','#ffffff'],yarasa:['#a8324a','#4a2436','#ff7b85'],alev:['#ff5a14','#ffd23f','#fff0a0'],golem:['#7d8294','#5b6074','#ffb01f'],ejder:['#c22a2a','#ffb54a','#ffd23f']};
        function canavar(t,cins){const k=new T.Group(),g=har(new T.Group());k.add(g);k.userData={g,f:R()*6,c:cins||'',t,pr:HPR[t]};CANAVAR[t](g,0,k.userData);topla(k,1);S.add(k);return k}
        const CRENK={altin:['#ffc21a','#a86f00'],bomba:['#443b63','#1d1830'],lav:['#ff6a14','#7a1c08'],ucan:['#a45bff','#4a1d9a']},PRENK={altin:['#ffd23f','#fff0a8'],bomba:['#ff9a2a','#443b63','#ffd23f'],lav:['#ff5a14','#ffd23f','#7a1c08'],ucan:['#a45bff','#7dffb0']};
        function kirmizi(dev,cins,dz,halk){if(!dev&&CANAVAR[cins])return canavar(cins,cins);if(!dev&&!cins&&halk)return canavar(halk);const k=new T.Group(),g=har(new T.Group());k.add(g);const dr=dev&&[['#f0293e','#8f1226'],['#4aa8ff','#1d5fa8'],['#f0b429','#2b5fc0'],['#e0401a','#4a1010'],['#9b5cff','#3d1a80']][dz],cr=dr||CRENK[cins],c=mat(cr?cr[0]:sec(['#f0293e','#e0203a','#ff4350']),cins==='lav'||cins==='altin'?1.2:1),ko=mat(cr?cr[1]:'#8f1226'),si=mat('#22060d'),be=mat('#fff3d8',1.1);mk(kut(1.15,1.1,1.15,.12),c,0,.72,0,g);mk(kut(1.2,.18,1.2,.06),ko,0,.2,0,g);for(const x of[-1,1]){mk(kut(.28,.24,.06,.03),be,x*.26,.82,-.58,g);mk(kut(.12,.14,.05,.02),si,x*.22,.8,-.62,g);const b=mk(kut(.4,.1,.08,.03),si,x*.27,1,-.61,g);b.rotation.z=x*.42;if(!dev||dz!==2)mk(sil(0,.14,.4,5),be,x*.38,1.42,0,g).rotation.z=-x*.3}mk(kut(.5,.1,.05,.02),si,0,.5,-.585,g);for(const x of[-1,0,1])mk(kut(.09,.1,.05,.01),be,x*.16,.53,-.61,g);
        if(dev)for(const x of[-1,1]){mk(kut(.42,.42,.46,.1),c,x*.92,.36,-.42,g);for(let j=0;j<3;j++)mk(sil(0,.07,.2,4),be,x*.92-.13+j*.13,.3,-.7,g).rotation.x=-PI/2;mk(kut(.3,.4,.3,.08),ko,x*.78,.72,-.1,g).rotation.z=x*.5;mk(sil(0,.13,.36,5),ko,x*.66,1.1,.3,g).rotation.z=-x*.9}
        if(dev&&dz===1){for(let i=0;i<7;i++)mk(sil(0,.13,.5+(i%3)*.16,5),mat('#d9fbff',1.2),-.48+i*.16,1.5,i%2?-.2:.15,g).rotation.z=(3-i)*.1}
        else if(dev&&dz===2){for(const x of[-1,1]){mk(kut(.22,1.1,.9,.05),mat('#2b5fc0'),x*.68,.72,.05,g);for(let j=0;j<3;j++)mk(kut(.24,.1,.92,.02),mat('#ffd23f',1.15),x*.68,.42+j*.3,.05,g)}mk(kut(1.5,.28,1.24,.07),mat('#2b5fc0'),0,1.36,0,g);mk(kut(1.52,.09,1.26,.03),mat('#ffd23f',1.2),0,1.27,0,g);mk(kut(.14,.4,.14,.04),mat('#ffd23f',1.2),0,1.5,-.6,g)}
        else if(dev&&dz===3){for(const x of[-1,1]){mk(sil(0,.2,.75,6),mat('#3a1512'),x*.5,1.6,0,g).rotation.z=-x*.4;mk(kut(.1,.5,.06,.02),mat('#ffd23f',1.6),x*.45,.45,-.59,g).rotation.z=x*.5}mk(kut(.8,.14,.8,.05),mat('#ffb01f',1.7),0,1.32,0,g)}
        else if(dev&&dz===4){for(const x of[-1,1]){mk(kut(.07,.6,.07,.02),mat('#cfd3e6'),x*.34,1.55,0,g).rotation.z=-x*.3;mk(kut(.2,.2,.2,.06),mat('#7dffb0',1.6),x*.43,1.88,0,g)}mk(sil(.95,1.05,.12,20),mat('#7dffb0',1.3),0,.42,0,g);mk(kut(.3,.3,.07,.04),mat('#7dffb0',1.5),0,1.16,-.6,g)}
        else if(dev){for(let i=0;i<5;i++)mk(kut(.2,i%2?.1:.26,.2,.04),mat('#ffd23f',1.15),-.46+i*.23,1.4,0,g);mk(kut(1.16,.12,.3,.04),mat('#e0a800'),0,1.29,0,g)}
        else if(cins==='bomba'){mk(kut(.12,.4,.12,.03),mat('#c9b28a'),.1,1.45,0,g).rotation.z=-.4;mk(kut(.26,.26,.26,.07),mat('#ffb01f',1.9),.22,1.68,0,g);mk(kut(1.19,.2,1.19,.04),mat('#ff7a1f',1.3),0,.36,0,g)}
        else if(cins==='lav'){mk(kut(.7,.16,.7,.05),mat('#ffd23f',1.7),0,1.32,0,g);for(const x of[-1,1])mk(kut(.09,.5,.05,.02),mat('#ffd23f',1.7),x*.46,.5,-.59,g).rotation.z=x*.4}
        else if(cins==='altin'){for(let i=0;i<3;i++)mk(sil(.3,.3,.1,14),mat(i%2?'#e0a800':'#fff0a8',1.2),0,1.33+i*.11,0,g)}
        else if(cins==='ucan'){mk(sil(.95,1,.12,18),mat('#7dffb0',1.4),0,.36,0,g);mk(kut(.07,.4,.07,.02),mat('#cfd3e6'),0,1.45,0,g);mk(kut(.2,.2,.2,.06),mat('#7dffb0',1.7),0,1.7,0,g)}else if(R()<.5){mk(kut(.8,.2,.8,.08),mat('#5b5f78'),0,1.33,0,g);mk(kut(.12,.3,.5,.04),mat('#5b5f78'),0,1.5,0,g)}
        let kl=null;if(cins==='kalkan'){kl=har(new T.Group());g.add(kl);mk(kut(1.3,1.02,.16,.06),mat('#9fb4d6',1.1),0,.6,-.82,kl);mk(kut(1.06,.78,.06,.03),mat('#4f6fb0'),0,.6,-.91,kl);mk(kut(.34,.34,.1,.04),mat('#ffd23f',1.3),0,.6,-.95,kl)}
        k.userData={g,f:R()*6,c:cins||'',zp:kl?[kl]:null,uc:cins==='ucan'};topla(k,1);S.add(k);return k}
        // evcil küpler: kameraya bakar, ekibin yanında zıplar
        const EVR={kedi:['#ff9a3d','#fff0dc'],kopek:['#f4ead8','#8a5a34'],ejder:['#3fbf62','#ffd23f'],tavsan:['#ffffff','#ff9ac0']};
        function evcil(t){const k=new T.Group(),g=har(new T.Group());k.add(g);const a=mat(EVR[t][0]),b=mat(EVR[t][1]),si=mat('#1c1830');mk(kut(.9,.8,.9,.15),a,0,.56,0,g);mk(kut(.5,.26,.1,.04),t==='ejder'?b:mat('#fff6ea'),0,.42,.46,g);mk(kut(.14,.1,.06,.02),t==='tavsan'?b:si,0,.5,.53,g);for(const x of[-1,1]){mk(kut(.13,.18,.05,.02),si,x*.22,.68,.46,g);mk(kut(.24,.18,.34,.06),b,x*.24,.1,.14,g);
        if(t==='kedi')mk(sil(0,.17,.34,4),b,x*.28,1.1,.1,g);else if(t==='kopek')mk(kut(.14,.46,.32,.05),b,x*.5,.72,.1,g);else if(t==='tavsan'){mk(kut(.18,.7,.14,.06),a,x*.2,1.28,0,g);mk(kut(.09,.5,.05,.02),b,x*.2,1.28,.08,g)}else{mk(sil(0,.1,.3,5),b,x*.24,1.08,.1,g);const m=mk(kut(.7,.44,.07,.03),b,x*.72,.8,-.2,g);m.rotation.z=x*.5}}
        mk(kut(.16,.16,.5,.06),b,0,.5,-.6,g).rotation.x=.7;k.userData={g,f:R()*6};topla(k,1);k.rotation.y=PI;S.add(k);return k}
        const EV={},EVY=[[-3.4,-2.5],[3.4,-2.5],[-4.8,-1.9],[4.8,-1.9]];
        function evcilKur(hemen){const l=esya.filter(x=>ESYA[x][0]==='evcil');for(const t in EV)if(l.indexOf(t)<0){sok(EV[t]);delete EV[t]}l.forEach((t,j)=>{const y=EVY[j%4],p=V(y[0],0,oi*AR+y[1]);let e=EV[t];if(!e){e=EV[t]=evcil(t);e.position.copy(p)}e.userData.hy=p;if(hemen)e.position.copy(p)})}
        // oda: zemin, duvarlar, meşaleler, hedef halısı, kırmızı küpler (en çok 20), kafes, kapı
        const AR=21,ODA=[];let oi=0,sz=-1,tema=TEMA[0],kmr='gen';
        // kapının üstünde sıradaki seviyenin tabelası
        function tabela(m,z){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle='#1b1438';x.strokeStyle='#ffd23f';x.lineWidth=10;x.beginPath();x.moveTo(34,8);x.lineTo(478,8);x.lineTo(504,64);x.lineTo(478,120);x.lineTo(34,120);x.lineTo(8,64);x.closePath();x.fill();x.stroke();x.font='800 74px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ffd23f';x.fillText(m,256,69,430);const s=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(c),transparent:true}));s.scale.set(3.9,.98,1);s.position.set(0,2.2,z);S.add(s);return s}
        // yanan alev: iç içe üç koni, her karede titrer
        function alevKur(x,y,z,b,p){const a=har(new T.Group());a.position.set(x,y,z);a.scale.setScalar(b);p.add(a);mk(sil(0,.5,1.7,7),mat(LAV,1.5),0,.85,0,a);mk(sil(0,.34,1.2,7),mat('#ffb01f',1.8),.04,.6,-.2,a);mk(sil(0,.2,.7,6),mat('#fff3b0',1.9),0,.36,-.34,a);for(const s of[-1,1])mk(sil(0,.24,.9,6),mat(LAV,1.5),s*.42,.45,.05,a).rotation.z=-s*.2;topla(a,1);a.children.forEach(q=>{q.castShadow=false});parla('#ff7a1f',5.2,p,x,y+1,z,.55);a.userData.b=b;a.userData.f=R()*6;return a}
        // dizilişler: karışık ızgara / halka / üçgen (hepsi en az 20 yer)
        const DIZ={izgara:()=>{const y=[];for(let a=0;a<5;a++)for(let b=0;b<4;b++)y.push([-4+a*2,-1+b*1.5]);return y.sort(()=>R()-.5)},halka:()=>{const y=[[0,1.4]];for(let i=0;i<6;i++)y.push([Math.sin(i*PI/3+.5)*1.9,1.4+Math.cos(i*PI/3+.5)*1.5]);for(let i=0;i<13;i++)y.push([Math.sin(i*PI/6.5)*4.1,1.4+Math.cos(i*PI/6.5)*2.8]);return y},ucgen:()=>{const y=[];for(let s=0;s<5;s++)for(let i=0;i<s+2;i++)y.push([(i-(s+1)/2)*1.75,-1.1+s*1.3]);return y}};
        function oda(i,t,tip,hp,can,kir){const g=new T.Group(),z0=i*AR,sv=sz*(ODAS+1)+i+1,bil=sevBilgi(sv),dz=sz%ND;can=Math.max(can||hp,hp);S.add(g);const jit=(h,a)=>mat(h,[.9,.96,1,1.05][R()*4|0]*(a||1));
        for(let x=0;x<10;x++)for(let z=0;z<9;z++){if(t.zem&&tip!=='dev'&&z<6&&(x<2||x>7)&&R()<(x<1||x>8?.75:.4))continue;const m=mk(kut(1.46,.5,1.4,.05),jit((x+z)%2?t.yer:t.yer2),-6.75+x*1.5,-.25-R()*.03,z0-5.8+z*1.45,g);if(R()<.04)m.position.y-=.07}
        for(let z=0;z<6;z++)for(let x=0;x<3;x++)mk(kut(1.46,.5,1.38,.05),jit((x+z)%2?t.yer:t.yer2),-1.5+x*1.5,-.26,z0+7.25+z*1.42,g);
        const tas=(x,z,h,w,d)=>{let y=0;while(y<h-.05){const b=Math.min(.82,h-y);mk(kut(w,b-.03,d,.07),jit(y+b>=h-.05?t.ust:t.duvar),x,y+b/2,z,g);y+=b}};
        const agac=(x,z,yan)=>{const h=1+R()*.5;mk(sil(.16,.26,h*1.3,6),mat(yan?'#1d1210':'#5d4128'),x,h*.6,z,g);if(yan){for(const q of[-1,1]){const m=mk(kut(.13,1.1,.13,.03),mat('#1d1210'),x+q*.3,h*1.35,z,g);m.rotation.z=-q*.7}mk(kut(.2,.3,.2,.06),mat(LAV,1.6),x,h*1.1,z,g)}else for(let q=0;q<3;q++){mk(sil(0,1-q*.24,1.1,8),mat(q%2?'#2f6b4a':'#28603f'),x,h+.5+q*.62,z,g);mk(sil(0,.62-q*.15,.5,8),mat('#f4fbff'),x,h+.86+q*.62,z,g)}};
        for(let z=0;z<9;z++)for(const s of[-1,1]){const X=s*8.1,Z=z0-5.8+z*1.45,d=t.duv;
        if(!d)tas(X,Z,1.64+(z%3===1?.5:0),1.15,1.41);
        else if(d==='kaya'){const h=1+R()*1.7;mk(kut(1.3+R()*.5,h,1.5,.2),jit(R()<.5?t.duvar:t.kaya),X+s*R()*.5,h/2-.1,Z,g).rotation.y=R()*.6;mk(kut(.8,.3,.9,.1),jit(t.ust),X+s*.2,h-.1,Z,g)}
        else if(d==='sutun'){mk(kut(1.1,.5,1.41,.06),jit(t.duvar),X,.25,Z,g);if(z%2===0){mk(sil(.36,.42,3,8),jit(t.duvar),X,1.9,Z,g);mk(kut(1.05,.3,1.05,.06),jit(t.ust),X,3.4,Z,g);mk(kut(1,.26,1,.06),jit(t.ust),X,.6,Z,g)}}
        else if(d==='cam'||d==='yanik')agac(X+s*(z%2)*.7,Z,d==='yanik');
        else if(d==='kristal'){mk(kut(1.2,.5,1.4,.12),jit(t.kaya),X,.2,Z,g);for(let q=0;q<2;q++){const m=mk(sil(0,.3+R()*.2,1.6+R()*1.6,5),mat(q?t.ust:t.duvar,1.15),X+R()*.6-.3,1+q*.2,Z+q*.5-.25,g);m.rotation.set(R()*.5-.25,R()*3,-s*R()*.35)}}
        else if(d==='kemik'){mk(kut(1.2,.8,1.4,.16),jit(t.duvar),X,.35,Z,g);if(z%2===0){mk(sil(.12,.2,2,6),mat('#e9e2cc'),X-s*.1,1.5,Z,g).rotation.z=s*.35;mk(sil(0,.13,1.1,6),mat('#e9e2cc'),X-s*.75,2.75,Z,g).rotation.z=s*.95}}}
        for(let x=0;x<12;x++){const X=-8.1+x*1.473;if(Math.abs(X)>2.2){tas(X,z0+6.95,2.4+(x%3===0?.5:0),1.44,1.1);tas(X,z0-7,.7,1.44,.9)}}
        for(let z=0;z<4;z++)for(const s of[-1,1])tas(s*2.85,z0+8+z*1.5,1.2,1,1.46);
        for(const s of[-1,1]){mk(kut(.9,3.6,1.3,.1),jit(t.duvar),s*2.45,1.8,z0+6.95,g);mk(kut(1.06,.3,1.46,.08),jit(t.ust),s*2.45,3.7,z0+6.95,g)}
        for(let j=0;j<26;j++){const s=j%2?1:-1,h=.6+R()*2.6,w=1.4+R()*2.4;mk(kut(w,h,w,.12),jit(t.kaya),s*(10.4+R()*9),h/2-1.6,z0-9+R()*AR,g)}
        mk(kut(70,.2,AR*3,0),t.taban?mat(t.taban,1.1):mat(t.kaya,.72),0,-1.6-(i%2)*.06,z0+3.5,g);
        for(const s of[-1,1])for(const z of[-2.6,3.6]){mk(kut(.2,.8,.2,.04),mat('#6b3f22'),s*7.3,1.6,z0+z,g).rotation.z=s*.35;mk(kut(.3,.26,.3,.05),mat(t.isik,1.8),s*7.12,2.06,z0+z,g);parla(t.isik,4.6,g,s*7,2.1,z0+z,.5)}
        const es=t.es,n=es==='buz'||es==='kristal'||es==='mantar'?7:t.zem&&tip!=='dev'?0:5;for(let j=0;j<n;j++){const s=j%2?1:-1,x=s*(5.9+R()*.9),z=z0+(R()*6-5);if(es==='mantar'){const b=.7+R()*.9,r=sec(['#ff5d6e','#b56bff','#39d0c0','#ffb01f']);mk(sil(.14*b,.2*b,.9*b,8),mat('#f3e8d2'),x,.45*b,z,g);mk(sil(.2*b,.62*b,.36*b,10),mat(r,1.15),x,1.02*b,z,g);for(const q of[-1,1])mk(kut(.13*b,.07*b,.13*b,.02),mat('#ffffff',1.2),x+q*.26*b,1.16*b,z-.14*b,g)}
        else if(es==='ors'){mk(kut(.5,.5,.5,.08),mat('#5d4128'),x,.25,z,g);mk(kut(1,.34,.5,.08),mat('#3c4050'),x,.66,z,g)}
        else if(es==='kutuk'){mk(sil(.42,.5,.6,9),mat(t.duv==='yanik'?'#1d1210':'#6b4a2e'),x,.3,z,g);mk(sil(.38,.38,.06,9),mat(t.duv==='yanik'?LAV:'#f4fbff',t.duv==='yanik'?1.5:1),x,.62,z,g)}
        else if(es==='kristal'){for(let q=0;q<3;q++){const m=mk(sil(0,.3,1+R()*1.1,5),mat(q%2?'#ff8bff':'#9b6bff',1.25),x+R()*.7-.35,.5,z+R()*.7-.35,g);m.rotation.set(R()*.5-.25,R()*3,R()*.6-.3)}}
        else if(es==='hazine'){mk(kut(.9,.6,.7,.08),mat('#8a5a2a'),x,.3,z,g);for(let q=0;q<5;q++)mk(kut(.22,.14,.22,.04),mat('#ffd23f',1.3),x+R()*.6-.3,.66+R()*.12,z+R()*.4-.2,g)}
        else if(es==='yumurta'){mk(kut(1.1,.24,1.1,.1),mat('#6b4a2e'),x,.12,z,g);mk(sil(.2,.4,.4,9),mat('#e8d9a0'),x,.42,z,g);mk(sil(.06,.3,.5,9),mat('#d24a3a'),x,.82,z,g)}
        else if(es==='roket'&&j===0){mk(sil(.42,.42,1.6,12),mat('#eef1f7'),x,1.2,z,g);mk(sil(0,.42,.8,12),mat('#e5383b'),x,2.4,z,g);for(const q of[-1,1])mk(kut(.4,.6,.1,.03),mat('#e5383b'),x+q*.5,.5,z,g);mk(kut(.3,.3,.1,.05),mat('#4aa8ff',1.3),x,1.5,z-.42,g)}
        else if(es==='roket'){mk(sil(.7,.8,.16,12),mat('#7c8192'),x,.05,z,g);mk(sil(.46,.46,.05,12),mat('#555a6c'),x,.14,z,g)}
        else if(es==='sandik'){mk(kut(1,1,1,.08),mat('#a5693a'),x,.5,z,g);for(const q of[-1,1])mk(kut(1.06,.16,1.06,.04),mat('#6f4222'),x,.5+q*.36,z,g)}else if(es==='buz'){for(let q=0;q<3;q++){const m=mk(sil(0,.34,1.1+R(),5),mat(q%2?'#d9fbff':'#7fd8ff',1.1),x+R()*.7-.35,.5,z+R()*.7-.35,g);m.rotation.set(R()*.5-.25,R()*3,R()*.6-.3)}}else if(es==='lav'){mk(kut(1.2,.8,1.1,.16),mat('#2e1a22'),x,.4,z,g);mk(kut(.8,.5,.8,.12),mat('#ff5a14',1.5),x,.75,z,g);mk(kut(.4,.36,.4,.08),mat('#ffd23f',1.7),x,1.05,z,g)}else if(es==='enerji'){mk(sil(.5,.6,.3,10),mat('#cfd3e6'),x,.15,z,g);mk(sil(.34,.34,1.2,10),mat('#7dffb0',1.3),x,.85,z,g);mk(sil(.5,.5,.2,10),mat('#cfd3e6'),x,1.5,z,g)}else{mk(kut(.5,1.5,.5,.14),mat('#3f9a4e'),x,.75,z,g);mk(kut(.95,.32,.32,.1),mat('#4caf5c'),x+.3,.95,z,g);mk(kut(.3,.6,.3,.1),mat('#4caf5c'),x+.66,1.2,z,g);mk(kut(.3,.16,.3,.05),mat('#ff6fa5'),x,1.56,z,g)}}
        [['#f3f6fb',2.3],['#2b2840',1.9],['#2c8be0',1.5],['#e5383b',1.1],['#ffd23f',.66]].forEach((h,j)=>mk(sil(h[1],h[1],.03,30),mat(h[0],.92),0,.015+j*.012,z0-3.8,g));
        const al=[];if(t.ates){const yr=tip==='dev'?[[-5.4,-2.5],[5.4,-2.5],[-5.9,1],[5.9,1],[-5.2,4.6],[5.2,4.6]]:t.zem?[[-6.4,-2.6],[6.3,-1.4],[-6.2,.8],[6.4,2.2]]:[[-5.7,-3],[5.6,-.6],[-5.5,1.6],[5.7,3.2]];yr.forEach((q,j)=>al.push(alevKur(q[0],t.zem&&tip!=='dev'?-1:0,z0+q[1],.9+(j%3)*.25,g)));
        for(let j=0;j<9;j++)mk(kut(.12,.04,.9+R(),0),mat(LAV,1.7),(R()<.5?-1:1)*(2.2+R()*3.6),.015,z0-4+R()*9,g).rotation.y=R()*3}
        if(tip==='dev')for(const s of[-1,1])for(let j=0;j<7;j++)mk(kut(.5,.16,.5,.05),mat('#ffd23f',1.15),s*(4.2+R()*1.6),.1+R()*.3,z0+3.4+R()*2,g).rotation.set(R(),R()*3,R());
        topla(g,0);const kapi=har(new T.Group());kapi.position.set(0,0,z0+6.95);g.add(kapi);for(let x=-3;x<=3;x++)mk(kut(.22,3,.22,.05),mat('#4a4560'),x*.56,1.5,0,kapi);for(const y of[.7,1.7,2.7])mk(kut(4,.2,.3,.05),mat('#5d5779'),0,y,0,kapi);mk(kut(.8,.8,.34,.1),mat('#ffd23f'),0,1.7,-.1,kapi);topla(kapi,1);
        const o={g,kapi,tip,z0,sv,t,al,d:[],hp:0,can,kafes:null,cubuk:null,tab:tabela('SEVİYE '+(sv+1),z0+6.2)};
        if(tip==='dev'){const b=kirmizi(true,'',dz);o.kiz=hp<=can/2;b.scale.setScalar(o.kiz?3.7:3.3);b.position.set(0,0,z0+2.6);o.dev=b;o.d=[b];o.hp=hp}
        else{const gen=t.diz&&hp<=14?1.32:1,yer=DIZ[t.diz||'izgara']().map(q=>[q[0]*gen,z0+1.4+(q[1]-1.4)*(gen>1?1.15:1)]);yer.length=Math.min(hp,yer.length);yer.sort((a,b)=>a[1]-b[1]);
        for(let j=0;j<yer.length;j++){const no=hp-j,b=kirmizi(false,cinsOf(sv,can,no),dz,t.halk),u=b.userData;b.position.set(yer[j][0]+(R()-.5)*.5,0,yer[j][1]+(R()-.5)*.3);b.scale.setScalar((.92+R()*.16)*(bil.c?.72:1));u.no=no;u.zip=bil.z?3:bil.c?1.4:1;u.hiz=(bil.c?1.7:1)*(1+Math.min(sv,20)*.03);if(!j&&kir&&u.zp)u.zp.forEach((q,i)=>{if(i<kir)q.visible=false});o.d.push(b)}o.hp=hp;
        const kf=new T.Group();kf.position.set((i%2?1:-1)*5.8,0,z0+4.9);S.add(kf);o.kafes=kf;const cu=har(new T.Group());kf.add(cu);for(let x=0;x<6;x++)for(const s of[-1,1])mk(kut(.1,1.9,.1,.02),mat('#cfd3e6'),-1.5+x*.6,1,s*.85,cu);for(let z=0;z<3;z++)for(const s of[-1,1])mk(kut(.1,1.9,.1,.02),mat('#cfd3e6'),s*1.5,1,-.45+z*.45,cu);mk(kut(3.3,.18,2,.05),mat('#6d688c'),0,2,0,cu);mk(kut(3.3,.16,2,.05),mat('#6d688c'),0,.08,0,cu);topla(kf,1);o.cubuk=cu}
        ODA[i]=o;return o}
        function odaSil(i){const o=ODA[i];if(!o)return;S.remove(o.tab);o.tab.material.map.dispose();o.tab.material.dispose();sok(o.g);if(o.kafes)sok(o.kafes);o.d.forEach(sok);ODA[i]=null}
        // zindanı kayıttan kur: yalnız şimdiki ve sonraki odalar
        function dunya(K){olSil();komSon=-1;for(let i=0;i<ODA.length;i++)odaSil(i);ODA.length=0;sz=K.zin;oi=K.oda;tema=mek(sz,oi);for(let j=K.oda;j<=ODAS;j++){const c=j===K.oda?K.can:j===ODAS?devCan(K.n,K.zin):odaCan(K.n,K.zin);oda(j,mek(sz,j),j===ODAS?'dev':'',j===K.oda?K.kal:c,c,j===K.oda&&K.kir)}}
        const kademe=()=>Math.min(YAYR.length-1,Math.max(0,sz));
        // ekip: atan önde, kurtulanlar arkada yay çizer; kafestekiler şimdiki odanın kafesinde
        let H=[],hKey='',at={ad:'',r:'#2fd3c6'},N=null;
        function ekipKur(a,takim,kafes,hemen){const key=JSON.stringify([a,takim,kafes,oi,sz,esya]);if(key===hKey&&H.length)return;hKey=key;const eski=H;H=[];const al=(x,rol)=>{const j=eski.findIndex(h=>h.ad===x.ad&&h.r===x.r);let h;if(j>=0){h=eski.splice(j,1)[0];if(h.kd!==kademe()||h.ek!==ekKey())giydir(h)}else{h={ad:x.ad,r:x.r,kd:kademe(),ek:ekKey(),n:kahraman(x.r,kademe()),yeni:1}}h.rol=rol;H.push(h)};
        al(a,'at');takim.forEach(x=>al(x,'tak'));const o=ODA[oi];if(o&&o.kafes)kafes.forEach(x=>al(x,'kafes'));eski.forEach(h=>sok(h.n));N=H[0].n;at=a;isim();dizil(hemen);H.forEach(h=>{if(h.yeni&&!hemen&&h.rol!=='kafes')sac(h.n.position.clone().add(V(0,1,0)),8,h.r,4,.2);h.yeni=0})}
        // yeni dünyada ekip yeni yayını alır
        function giydir(h){const e=h.n,y=kahraman(h.r,kademe());y.position.copy(e.position);y.rotation.copy(e.rotation);y.scale.copy(e.scale);sok(e);h.n=y;h.kd=kademe();h.ek=ekKey();if(H[0]===h)N=y}
        function dizil(hemen){evcilKur(hemen);const z=oi*AR-4,tak=H.filter(h=>h.rol!=='kafes');tak.forEach((h,j)=>{let p;if(!j)p=V(0,0,z+.2);else{const s=j%2?1:-1,q=((j-1)>>1)+1;p=V(s*Math.min(q,3)*1.35+(q>3?s*.6:0),0,z-.35-q*.28)}h.hy=p;h.n.scale.setScalar(j?.82:1.12);if(hemen||h.yeni)h.n.position.copy(p)});
        const o=ODA[oi],kf=H.filter(h=>h.rol==='kafes');kf.forEach((h,q)=>{h.hy=null;h.n.scale.setScalar(.62);if(o&&o.kafes){h.n.position.copy(o.kafes.position).add(V((q-(kf.length-1)/2)*.8,.15,0));h.n.rotation.y=PI}})}
        const ik=document.createElement('canvas');ik.width=512;ik.height=128;const itx=new T.CanvasTexture(ik),isp=new T.Sprite(new T.SpriteMaterial({map:itx,transparent:true,depthTest:false}));isp.scale.set(3.6,.9,1);isp.renderOrder=9;S.add(isp);
        function isim(){const x=ik.getContext('2d');x.clearRect(0,0,512,128);if(!at.ad){itx.needsUpdate=true;return}x.font='800 84px "Baloo 2",system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=22;x.strokeStyle='#1b1438';x.strokeText(at.ad,256,68,490);x.fillStyle=at.r;x.fillText(at.ad,256,68,490);itx.needsUpdate=true}
        document.fonts&&document.fonts.ready.then(()=>{if(!kapali)isim()});
        // ok uçuşu
        const okG=new T.Group();{mk(kut(.09,.09,1.15,.02),mat('#f4e3c0'),0,0,0,okG);mk(sil(0,.15,.36,4),mat('#dfe6f2',1.2),0,0,.7,okG).rotation.x=PI/2;for(const a of[0,PI/2])mk(kut(.34,.03,.32,0),mat('#ffd23f',1.2),0,0,-.5,okG).rotation.z=a;topla(okG,1)}
        const IZ={igok:['#ff4d5e','#ff9a2a','#ffe14d','#4ade80','#4aa8ff','#a45bff'],ikar:['#ffffff','#9be7ff'],iates:['#ff5a14','#ffd23f'],ikalp:['#ff5d8f','#ffc0dc']};
        function okAt(a,b,d,buy,cR,tak){const o=gecEkle(okG.clone());o.scale.setScalar(buy);const p=parla(cR,buy*1.5,o,0,0,0,.7);p.userData.tek=1;o.lookAt(b);const f=a.clone(),iz=IZ[giyili('iz')];if(tak)tk.copy(a);return tw(d,q=>{o.position.lerpVectors(f,b,q);o.position.y+=Math.sin(q*PI)*.5;if(tak)tk.copy(o.position);if(iz)sac(o.position,1,sec(iz),.7,.2*Math.min(1.6,buy),{g:1});else if(R()<.5)sac(o.position,1,cR,.5,.12,{g:2})}).then(()=>gecSil(o))}
        function patlat(o,b,buyuk,mik){const j=o.d.indexOf(b);if(j<0)return;o.d.splice(j,1);o.hp--;const p=b.position.clone().add(V(0,.8,0));sok(b);const c=b.userData.c;if(b.userData.uc)p.y+=1;sac(p,buyuk?26:17,PRENK[c]||b.userData.pr||['#f0293e','#8f1226','#ff7b85'],buyuk?9:6.5,.3);sac(p,(mik?6:3)+(c==='altin'?14:0),'#ffd23f',5,.26,{alt:1});if(c==='golem'||c==='ejder'){sac(p,30,b.userData.pr,9,.42);dalga(p,'#ffd23f',5);sars=Math.max(sars,.45);ses(60,.5,'sawtooth',30,.2)}if(c==='bomba'||c==='lav'||c==='alev'){sac(p,22,['#ffd23f','#ff7a1f','#ffffff'],10,.28);dalga(p,c==='lav'?'#ff5a14':'#ffb01f',4.2);sars=Math.max(sars,.4);ses(70,.35,'sine',32,.24)}if(c==='altin')[1320,1760].forEach((f,i)=>bek(.01+i*.07).then(()=>ses(f,.16,'triangle',0,.06)));ses(190+R()*90,.16,'square',60,.07);ses(90,.12,'triangle',50,.1);CB.patla&&CB.patla(1)}
        const halkaG=new T.RingGeometry(.82,1,40);halkaG.rotateX(-PI/2);function dalga(p,c,b){const h=gecEkle(new T.Mesh(halkaG,new T.MeshBasicMaterial({color:col(c),transparent:true,depthWrite:false})));h.userData.tek=1;h.position.copy(p);h.position.y=.1;tw(.5,q=>{h.scale.setScalar(.3+b*q);h.material.opacity=1-q}).then(()=>gecSil(h))}
        const orta=b=>b.position.clone().add(V(0,b.userData.uc?1.8:b.userData.c==='golem'?1.1:.8,0));
        function adimVur(o,a,buyuk,mik){const b=o.d.find(q=>q.userData.no===a.no)||o.d[0];if(!b)return;if(a.k){const kl=(b.userData.zp||[])[a.k-1];if(kl)kl.visible=false;sac(orta(b).add(V(0,0,-.8)),16,['#9fb4d6','#4f6fb0','#ffd23f'],6,.24);ses(1250,.16,'square',420,.06);ses(640,.2,'triangle',200,.07);sars=Math.max(sars,.15);b.userData.gul=zmn+.6}else patlat(o,b,buyuk,mik)}
        // okun vurduğu küp + ardından zincirleme gidenler
        const obek=l=>{const g=[];for(const a of l||[])if(a.z&&g.length)g[g.length-1].push(a);else g.push([a]);return g};
        async function zincir(o,g,mik){for(let i=1;i<g.length;i++){if(i===1)yaz('ZİNCİRLEME!','#ffb01f');await bek(.14);adimVur(o,g[i],1,mik)}}
        function devVur(o,h,mik){if(!o.dev||h<=0)return;h=Math.min(h,o.hp);o.hp-=h;const p=o.dev.position.clone().add(V((R()-.5)*2,2+R(),-1.6));sac(p,12+h*3,DRENK[sz%ND],7,.3);sac(p,h*2,'#ffd23f',6,.26,{alt:1});o.dev.userData.vur=zmn+.25;ses(110,.2,'square',60,.1);CB.patla&&CB.patla(h)}
        async function git(x,z,d){const f=N.position.clone(),e=V(x,0,z);H[0].hy=e;N.rotation.y=Math.atan2(e.x-f.x,e.z-f.z);await tw(d,q=>{N.position.lerpVectors(f,e,yum(q));N.position.y=Math.abs(Math.sin(q*PI*2))*.35});N.rotation.y=0}
        const ekipH=()=>H.filter(h=>h.rol==='tak');
        async function atis(ev){const o=ODA[oi];if(!o||!N)return;const t=ev.tip,dev=o.tip==='dev',h=ev.vur;const gr=obek(ev.l),bul=a=>o.d.find(q=>q.userData.no===a.no)||o.d[0],ilkH=dev?o.dev:gr.length?bul(gr[0][0]):null,son1=!dev&&ev.oda!=null;
        await git(Math.max(-4.5,Math.min(4.5,(dev||!ilkH)?(R()*6-3):ilkH.position.x*.8)),o.z0-3.6+R()*.8,.34);if(ilkH)N.rotation.y=Math.atan2(ilkH.position.x-N.position.x,ilkH.position.z-N.position.z);
        const a=()=>N.position.clone().add(V(0,.9,.5));N.userData.ger=1;await bek(t==='guc'?.5:.16);
        if(t==='iska'||!ilkH||h+(ev.kir||0)<=0){const e=V(N.position.x+(R()<.5?-1:1)*3.4,.6,o.z0+6.2);N.userData.ger=0;await okAt(a(),e,.4,1,'#ffffff');sac(e,6,'#cfc9ea',4,.18);ses(900,.1,'square',300,.05);yaz(t==='iska'?sec(['TIN! DUVARA','KAÇTI!','AZ KALDI!']):'BOŞ ODA!','#d6cff2');o.d.forEach(b=>b.userData.gul=zmn+.9);await bek(.7);return}
        // ekip de ateş eder (görsel): hasarı okun puanı belirler
        ekipH().forEach((x,j)=>{if(o.d.length)okAt(x.n.position.clone().add(V(0,.8,.4)),sec(o.d).position.clone().add(V(0,.8,0)),.22+j*.05,.5,x.r)});
        if(t==='guc'){kmr='yakin';yaz('SÜPER OK!','#ffd23f');for(let i=0;i<3;i++){dalga(N.position,'#ffd23f',2.4);ses(240+i*130,.18,'sawtooth',500+i*200,.04);await bek(.16)}yv=.6;N.userData.ger=0;kmr='takip';const e=dev?o.dev.position.clone().add(V(0,2,-1.6)):V(ilkH.position.x*.6,.8,o.z0+1.6);await okAt(a(),e,.5,2.6,'#ffd23f',1);kmr='yakin';punch=8;yv=1;sars=.5;ses(120,.5,'sine',38,.28);dalga(e,'#ffd23f',7);sac(e,40,['#ffd23f','#ff8a3c','#ffffff'],11,.3);if(dev)devVur(o,h,ev.mik);else{gr.forEach(g=>adimVur(o,g[0],1,ev.mik));await Promise.all(gr.map(g=>zincir(o,g,ev.mik)))}await bek(.6);kmr='gen';return}
        N.userData.ger=0;if(ev.kir&&!h){const q=ev.l[ev.l.length-1];yaz(q.c==='kalkan'?'KALKAN KIRILDI!':q.k<2?'ÇATLADI!':'ZIRHI DÜŞTÜ!','#9fd0ff')}else if(t==='cift')yaz(sec(['EFSANE ATIŞ!','BOM BOM BOM!','TAM İSABET!']),'#ffd23f');else if(t==='iyi')yaz(sec(['HARİKA!','İKİSİ BİRDEN!','VURDUN!']),'#8ff5c0');else yaz(sec(['GÜZEL!','BİR TANE!']),'#ffffff');
        if(dev){const l=[];for(let j=0;j<h;j++){l.push(okAt(a(),o.dev.position.clone().add(V((R()-.5)*2.4,1.4+R()*1.6,-1.7)),.22,1,at.r).then(()=>{devVur(o,1,ev.mik);sars=Math.max(sars,.15)}));await bek(.12)}await Promise.all(l);await bek(.3);return}
        const son=[];for(let j=0;j<gr.length;j++){const g=gr[j],b=bul(g[0]);if(!b)break;const sonuncu=son1&&j===gr.length-1;if(sonuncu){await Promise.all(son);kmr='yakin';yv=.5}son.push(okAt(a(),orta(b),sonuncu?.34:.2,sonuncu?1.5:1,at.r).then(()=>{yv=1;adimVur(o,g[0],sonuncu,ev.mik);sars=Math.max(sars,sonuncu?.3:.12);return zincir(o,g,ev.mik)}));await bek(.11)}await Promise.all(son);yv=1;await bek(.28)}
        /* ---- 🎁 sürpriz odaların nesneleri (v620). OL = bu odanınki; p kameranın baktığı yer */
        let OL=null,olNo=0,DOST=null,dk=1,flas=0,punch=0,komSon=-1;const tk=V(0,0,0),kmrP=V(0,0,0);
        const fener=new T.PointLight('#ffd9a0',0,13,1.6);S.add(fener);
        const alt=(p,f)=>{const g=har(new T.Group());f(g);topla(g,1);p.add(g);return g},kure=(b,m,x,y,z,g,sy)=>{const k=mk(gb['k'+b]||(gb['k'+b]=new T.SphereGeometry(b,14,10)),m,x,y,z,g);k.scale.y=sy||1;return k};
        function olSil(){if(OL){OL.par.forEach(sok);OL=null}}
        function dostKur(v){if(!v){if(DOST){sok(DOST);DOST=null}return}if(!DOST){DOST=evcil('ejder');DOST.scale.setScalar(1.15);DOST.position.set(-2.4,0,oi*AR-2.4)}DOST.userData.hy=V(-2.4,0,oi*AR-2.4)}
        function olKur(q){
        const key=q?q.t+q.sv:'';if(OL&&OL.key===key){olAdim(q.n,1);return}olSil();const o=ODA[oi];if(!q||!o)return;const z0=o.z0,t=q.t,k=new T.Group();S.add(k);const O=OL={key,t,n:0,k,par:[k],p:V(0,1.4,z0+5),x:[]};
        if(t==='kaptan'){const b=kirmizi(true,'',(sz+2)%ND);O.b=b;O.par.push(b);b.scale.setScalar(1.75);b.position.set(0,.9,z0+5.1);O.p.y=2.3;alt(k,g=>{mk(kut(3.4,.5,1.9,.1),mat(tema.ust),0,.25,z0+5.2,g);mk(kut(2.8,.44,1.7,.1),mat(tema.duvar),0,.7,z0+5.2,g)});
        alt(b.userData.g,g=>{mk(kut(.8,.2,.8,.05),mat('#ffd23f',1.3),0,1.5,0,g);for(const x of[-1,0,1])mk(kut(.16,.34,.16,.03),mat('#ffd23f',1.4),x*.3,1.72,-.3,g);mk(kut(1.3,1.1,.14,.05),mat('#ff3348'),0,.7,.68,g)});
        for(let i=0;i<3;i++)O.x.push(alt(k,g=>{const m=mk(kut(.42,.42,.42,.08),mat('#ff3b5e',1.7),0,0,0,g);m.rotation.z=PI/4;g.position.set((i-1)*.8,4.6,z0+5)}))}
        else if(t==='hirsiz'){const b=kirmizi(false,'ucan',0);O.b=b;O.par.push(b);O.p.set(0,1.2,z0+5.2);b.scale.setScalar(1.25);alt(b.userData.g,g=>{kure(.62,mat('#a8743c'),0,1.75,.1,g,.9);mk(kut(.36,.26,.36,.06),mat('#7a4f24'),0,2.36,.1,g);mk(kut(.4,.4,.08,.03),mat('#ffd23f',1.5),0,1.8,-.5,g);mk(kut(1.2,.26,.08,.03),mat('#1c1830'),0,.84,-.62,g)});parla('#ffd23f',3.4,b.userData.g,0,1.8,-.2,.6)}
        else if(t==='karanlik'){O.p.set(0,1,z0+1.4);[[-4.9,-1.6],[4.9,-1.6],[-4.9,2.4],[4.9,2.4]].forEach(q=>{const u={};alt(k,g=>{mk(kut(.7,.24,.7,.06),mat('#3c4050'),q[0],.12,z0+q[1],g);mk(kut(.16,2.1,.16,.03),mat('#3c4050'),q[0],1.1,z0+q[1],g);mk(kut(.66,.12,.66,.04),mat('#3c4050'),q[0],2.95,z0+q[1],g)});u.s=alt(k,g=>mk(kut(.5,.66,.5,.1),mat('#2a2c3a'),q[0],2.5,z0+q[1],g));u.y=alt(k,g=>mk(kut(.54,.7,.54,.12),mat('#ffd98a',4),q[0],2.5,z0+q[1],g));u.p=parla('#ffb347',7,k,q[0],2.5,z0+q[1],.85);u.y.visible=u.p.visible=false;O.x.push(u)})}
        else if(t==='firtina'){O.p.set(0,4.4,z0+5.6);O.b=k;alt(k,g=>{[[0,0,0,1.25],[-1.2,-.1,.1,.95],[1.25,-.05,0,1],[-.6,.55,.2,.85],[.65,.5,.1,.9],[2.1,-.2,.1,.6],[-2,-.25,0,.62]].forEach((q,i)=>kure(q[3],mat(i%2?'#5a6190':'#6d75a8'),q[0],q[1],q[2],g,.8));for(const x of[-1,1]){mk(kut(.2,.3,.1,.03),mat('#ffffff',1.6),x*.42,.1,-1.18,g);mk(kut(.46,.12,.1,.03),mat('#2a2c4a'),x*.44,.36,-1.16,g).rotation.z=x*.4}mk(kut(.4,.1,.1,.03),mat('#2a2c4a'),0,-.3,-1.2,g)});k.position.set(0,5,z0+6);parla('#9fb4ff',6,k,0,-.3,-.6,.4)}
        else if(t==='dost'){O.p.set(-5,1.2,z0-.4);alt(k,g=>{for(let i=0;i<9;i++){const a=i/9*6.28;mk(kut(.9,.26,.3,.08),mat(i%2?'#8a5a2a':'#6b4a2e'),-5+Math.cos(a)*.95,.2+(i%2)*.12,z0-.4+Math.sin(a)*.95,g).rotation.y=-a+PI/2}});O.b=alt(k,g=>{kure(.85,mat('#f3ecd2'),0,1.05,0,g,1.28);[[.3,1.5,-.62],[-.36,1.1,-.72],[.1,.7,-.74],[.62,1,-.45],[-.6,1.6,-.3]].forEach(q=>kure(.17,mat('#3fbf62'),q[0],q[1],q[2],g))});O.b.position.set(-5,0,z0-.4);O.par1=parla('#ffb347',4,k,-5,1.1,z0-.4,.1)}
        else if(t==='zar'){O.p.set(4.6,1.2,z0-1.6);O.b=zarKur(k);O.b.position.set(4.6,1,z0-1.6);O.b.rotation.set(0,.5,0)}
        else if(t==='mancinik'){O.p.set(-4.6,1.4,z0-2.2);k.position.set(-4.6,0,z0-2.2);k.rotation.y=.72;alt(k,g=>{mk(kut(1.5,.3,2.2,.08),mat('#6b3f22'),0,.5,0,g);for(const x of[-1,1])for(const z of[-1,1])mk(sil(.42,.42,.2,14),mat('#4a2c18'),x*.85,.42,z*.75,g).rotation.z=PI/2;mk(kut(.5,1,.5,.08),mat('#8a5a2a'),0,1.1,0,g);mk(kut(.4,.26,3,.06),mat('#b36a34'),0,1.7,.1,g);for(const x of[-1,1])mk(kut(1.7,.24,.3,.08),mat('#ffd23f',1.15),x*.85,1.72,1.1,g).rotation.y=x*.42});
        for(const x of[-1,1])O.x.push(alt(k,g=>{mk(kut(.05,.05,1.9,0),mat('#ffffff',1.3),0,0,0,g);g.position.set(x*.8,1.75,0)}));O.ok=alt(k,g=>{mk(kut(.16,.16,2.9,.03),mat('#f4e3c0'),0,0,0,g);mk(sil(0,.32,.7,4),mat('#ff5a14',1.8),0,0,1.75,g).rotation.x=PI/2;for(const a of[0,PI/2])mk(kut(.7,.05,.6,0),mat('#ff3348',1.2),0,0,-1.2,g).rotation.z=a});O.ok.position.set(0,1.95,.3)}
        olAdim(q.n,1)}
        // 🎳 dev top (olay kimliği eski kayıtlar için 'zar' kaldı)
        function zarKur(p){return alt(p,g=>{const G=new T.SphereGeometry(1,32,24);mk(G,mat('#7a3cff',1.1),0,0,0,g);const d=new T.SphereGeometry(.17,14,10);[[-.26,.2],[.26,.2],[0,-.3]].forEach(q=>mk(d,mat('#1b0f3a',.6),q[0],q[1],.93,g));const h=mk(new T.TorusGeometry(1,.07,8,40),mat('#ffd23f',1.1),0,0,0,g);if(h)h.rotation.x=Math.PI/2})}
        // sayaç ilerledi: kalp söner, fener yanar, yumurta büyür, yay gerilir
        function olAdim(n,sus){const O=OL;if(!O)return;O.n=n;const t=O.t;let p=O.p;if(t==='kaptan')O.x.forEach((g,i)=>{g.visible=i<3-n});else if(t==='karanlik')O.x.forEach((u,i)=>{u.y.visible=u.p.visible=i<n;u.s.visible=i>=n;if(i===n-1)p=u.p.position});else if(t==='dost'){O.b.scale.setScalar(.82+n*.07);O.par1.material.opacity=.1+n*.14;O.sal=zmn+.7}else if(t==='mancinik'){O.ok.position.z=.3-n*.35;O.x.forEach((g,i)=>{g.rotation.y=(i?-1:1)*n*.16})}
        if(sus)return;O.vur=zmn+.35;sac(p,14,t==='kaptan'?['#ff3b5e','#ffd23f']:['#ffd23f','#ffffff'],6,.24);dalga(p,'#ffd23f',3);ses(420+n*150,.24,'triangle',700+n*220,.1)}
        // yeni odanın sürprizini tanıt: kamera ona yaklaşır, sonra geri çekilir
        async function olSun(){if(!OL||kosu)return;const no=++olNo;kmr='olay';await bek(2.3);if(no===olNo&&!kosu&&kmr==='olay')kmr='gen'}
        function vurHepsi(o,ev){if(o.tip==='dev'){devVur(o,ev.vur,ev.mik);return Promise.resolve()}const gr=obek(ev.l);gr.forEach(g=>adimVur(o,g[0],1,ev.mik));return Promise.all(gr.map(g=>zincir(o,g,ev.mik)))}
        async function simsekAt(a,b){const g=new T.Group();let p=a.clone();for(let i=1;i<=6;i++){const e=a.clone().lerp(b,i/6);if(i<6)e.add(V((R()-.5)*1.5,(R()-.5)*.5,(R()-.5)*.8));const m=mk(kut(.2,.2,1,0),mat('#fff7c0',4),0,0,0,g);m.position.copy(p).lerp(e,.5);m.scale.z=p.distanceTo(e)*1.08;m.lookAt(e);p=e}topla(g,1);gecEkle(g);const pr=parla('#cfe0ff',7,g,b.x,b.y,b.z,.9);pr.userData.tek=1;flas=1;ses(70,.5,'sawtooth',30,.2);ses(1800,.12,'square',200,.06);sars=Math.max(sars,.4);punch=5;await bek(.16);sok(g);gecSil(g)}
        async function olayOyna(ev){const o=ODA[oi],O=OL,t=ev.ol;if(!o)return;
        if(t==='yavru'){dostKur(1);const d=DOST,f=d.position.clone(),b=o.dev||(ev.l&&ev.l.length&&o.d.find(q=>q.userData.no===ev.l[0].no))||o.d[0];if(!b)return;const e=b.position.clone().add(V(0,o.dev?2.4:.6,-1));yaz('YAVRU YARDIMA GELDİ!','#7dffb0');simdi('Yavru ejder ısırıyor!');ses(700,.18,'square',1100,.05);d.userData.ucar=1;d.rotation.y=Math.atan2(e.x-f.x,e.z-f.z);await tw(.38,q=>{d.position.lerpVectors(f,e,q);d.position.y+=Math.sin(q*PI)*2.2;if(R()<.6)sac(d.position,1,['#ff5a14','#ffd23f'],1,.2,{g:-1})});await vurHepsi(o,ev);sars=Math.max(sars,.2);await tw(.36,q=>{d.position.lerpVectors(e,f,q);d.position.y+=Math.sin(q*PI)*1.8});d.userData.ucar=0;await bek(.15);return}
        if(!O)return vurHepsi(o,ev);kmr='olay';
        if(t==='kaptan'){simdi('Kaptan yenildi!');await bek(.35);const p=O.b.position.clone();yaz('KAPTAN DÜŞTÜ! 4 KÜP DAHA!','#ffd23f');punch=7;yv=.5;await tw(.5,q=>{O.b.rotation.x=-q*1.3;O.b.position.y=.9+Math.sin(q*PI)*1.4});yv=1;olSil();sac(p,60,DRENK[(sz+2)%ND],11,.36);sac(p,26,'#ffd23f',9,.28,{alt:1});dalga(p,'#ffd23f',8);sars=.5;ses(90,.6,'sine',34,.28);kmr='gen';await bek(.25);await vurHepsi(o,ev)}
        else if(t==='hirsiz'){const p=orta(O.b);yaz('ÇUVALI KAPTIN! +30 ALTIN','#ffd23f');simdi('Hırsız yakalandı!');punch=6;await okAt(N.position.clone().add(V(0,.9,.5)),p,.3,1.3,at.r);sac(p,70,'#ffd23f',11,.34,{alt:1});sac(p,20,['#a8743c','#7a4f24'],8,.3);[880,1175,1568,2093].forEach((f,i)=>bek(.01+i*.07).then(()=>ses(f,.2,'triangle',0,.09)));olSil();await bek(.9);kmr='gen'}
        else if(t==='kacti'){const b=O.b;yaz('HIRSIZ KAÇTI!','#d6cff2');simdi('Hırsız kaçtı. Bir dahakine yakalarız!');O.kac=1;const x=b.position.x;ses(900,.5,'sine',200,.06);await tw(.9,q=>{b.position.x=x+(x<0?-1:1)*q*14;b.position.y=Math.abs(Math.sin(q*14))*.8});olSil();kmr='gen'}
        else if(t==='karanlik'){yaz('IŞIKLAR YANDI!','#ffe27a');simdi('Canavarlar ışıktan korktu!');flas=1.4;sars=.3;punch=5;[392,523,659,784].forEach((f,i)=>bek(.01+i*.08).then(()=>ses(f,.4,'triangle',0,.1)));O.bit=1;kmr='gen';await bek(.6);await vurHepsi(o,ev);await bek(.3);olSil()}
        else if(t==='firtina'){simdi('Yıldırım düşüyor: bekleyenler, ALKIŞLAYIN!');yaz('YILDIRIM!','#cfe0ff');kmr='gen';ses(60,.7,'sawtooth',90,.1);await bek(.45);const hd=o.dev?[o.dev.position.clone().add(V(0,3,-.5))]:(ev.l||[]).filter(a=>!a.z).map(a=>o.d.find(q=>q.userData.no===a.no)).filter(Boolean).map(orta);for(const h of hd)await simsekAt(O.k.position.clone().add(V(0,-.6,0)),h);await vurHepsi(o,ev)}
        else if(t==='dost'){simdi('Yumurta çatlıyor!');const p=V(-5,1.2,o.z0-.4);for(let i=0;i<3;i++){ses(500+i*200,.1,'square',300,.06);await tw(.26,q=>{O.b.rotation.z=Math.sin(q*PI*4)*.12*(i+1)});sac(p,5,'#f3ecd2',4,.16)}punch=7;sac(p,50,['#f3ecd2','#3fbf62','#ffd23f'],9,.28);dalga(p,'#7dffb0',5);olSil();dostKur(1);DOST.position.set(-5,0,o.z0-.4);DOST.rotation.y=PI;yaz('YAVRU EJDER ÇIKTI!','#7dffb0');simdi('Artık ekiple geziyor: her seride bir canavar ısırır!');kmrP.copy(p);[659,784,988,1319].forEach((f,i)=>bek(.01+i*.08).then(()=>ses(f,.25,'triangle',0,.1)));DOST.userData.ucar=1;await tw(1.1,q=>{DOST.position.y=Math.abs(Math.sin(q*PI*3))*1.1;DOST.scale.setScalar(.5+.65*Math.min(1,q*2))});DOST.userData.ucar=0;kmr='gen'}
        else if(t==='zar'){simdi('Dev top yuvarlanıyor!');const b=O.b,z0=o.z0,n=ev.zar||1,r1=[0,0,-PI/2,0][n],r3=[0,0,0,PI/2][n];yaz('DEV TOP GELİYOR!','#ffffff');for(let i=0;i<5;i++)bek(.01+i*.2).then(()=>ses(200+i*40,.08,'square',120,.06));await tw(1.15,q=>{const u=1-(1-q)*(1-q);b.position.set(4.6-u*4.2,1+Math.abs(Math.cos(u*PI*2.5))*2.4*(1-u),z0-1.6-Math.sin(u*PI)*1.4);O.p.copy(b.position);const k=(1-u)*13;b.rotation.set(r1+k,(1-u)*4,r3+k*.6)});b.position.y=1;b.rotation.set(r1,0,r3);punch=7;sars=.25;dalga(b.position,'#ffd23f',5);ses(130,.3,'sine',50,.25);yaz(n+(o.dev?' CAN!':' KÜP!'),'#ffd23f');simdi('Dev top '+n+(o.dev?' can':' küp')+' götürüyor!');await bek(.75);kmr='gen';await vurHepsi(o,ev);await bek(.25);if(OL===O)await tw(.35,q=>{b.position.set(.4+q*4.2,1+Math.sin(q*PI),z0-1.6);O.p.copy(b.position)})}
        else if(t==='mancinik'){simdi('Dev yay kuruldu: bekleyenler, 3, 2, 1 sayın!');yaz('DEV YAY HAZIR!','#ffb01f');for(let i=0;i<3;i++){ses(300+i*110,.2,'square',340+i*110,.07);await bek(.3)}O.ok.visible=false;O.x.forEach(g=>{g.rotation.y=0});if(o.dev){const a=V(-4.6,1.95,o.z0-2.2),e=o.dev.position.clone().add(V(0,2.2,-1.4));kmr='takip';yv=.7;await okAt(a,e,.6,3.2,'#ff7a1f',1);yv=1;sac(e,60,['#ff5a14','#ffd23f','#ffffff'],12,.36);dalga(e,'#ff5a14',9);sars=.6;punch=8;ses(80,.7,'sine',30,.3);await vurHepsi(o,ev);kmr='dev'}await bek(.6);olSil();kmr='gen'}
        if(kmr==='olay')kmr='gen'}
        const kapiGec=async o=>{olSil();const y=o.kapi;o.tab.visible=false;ses(160,.4,'sawtooth',90,.05);await tw(.4,q=>y.position.y=-3.6*q)};
        // seviye atlama: kart (DOM) + konfeti + ışık sütunu + ekip zıplar
        const KONF=['#ffd23f','#ff5d8f','#2fd3c6','#7ddc3a','#5b8cff','#ffffff'];
        async function sevToren(sv,yd,sure){CB.sev&&CB.sev(sv,yd,sure/TH);const p=V(0,0,oi*AR-3.6);H.forEach(h=>{if(h.rol!=='kafes')h.n.userData.sevin=zmn+sure});const st=parla('#ffe27a',1,S,p.x,3,p.z,.8);gecici.push(st);st.userData.tek=1;tw(sure,q=>{st.scale.set(7+q*3,13,1);st.material.opacity=.75*(1-q)}).then(()=>gecSil(st));
        const n=yd?[523,659,784,1047,1319,1568]:[523,659,784,1047];n.forEach((f,i)=>bek(.01+i*.09).then(()=>ses(f,i===n.length-1?.5:.2,'triangle',0,.11)));ses(130,.5,'sine',260,.16);
        for(let i=0;i<(yd?4:3);i++){dalga(p,KONF[i],5+i*2);for(const s of[-1,1])sac(p.clone().add(V(s*4.5,1,i*.8)),yd?24:16,KONF,12,.3,{g:13,L:1.5});await bek(sure/(yd?4:3))}}
        // oda temiz: kafes açılır, kurtulanlar ekibe katılır, kapıdan sonraki odaya; sonraki oda Dev Küp ise o düşer
        async function odaBitti(ev){const o=ODA[oi];if(!o)return;sars=.3;kmr='kafes';const ad=(ev.kurtulan||[]).map(x=>x.ad);await bek(.35);
        if(o.kafes){const cu=o.cubuk,k0=o.kafes.position.clone();sac(k0.clone().add(V(0,1,0)),26,['#cfd3e6','#6d688c'],8,.24);ses(520,.2,'square',900,.06);ses(780,.3,'triangle',1200,.08);tw(.6,q=>{cu.position.y=q*q*9;cu.rotation.set(q*3,0,q*2)}).then(()=>{cu.visible=false})}
        yaz(ad.length?ad.join(', ')+' KURTULDU!':'KAFES AÇILDI!','#8ff5c0');simdi(ad.length?'Kurtulanlar ekibe katıldı! Bekleyenler bir güç seçsin.':'Oda temiz! Bekleyenler bir güç seçsin.');
        H.forEach(h=>{if(h.rol==='kafes'&&ad.indexOf(h.ad)!==-1){h.rol='tak';h.n.scale.setScalar(.82);sac(h.n.position.clone().add(V(0,1,0)),8,h.r,4,.2)}});dizil();await bek(.85);
        const sn=ODA[oi+1];if(sn&&sn.hp!==ev.kal){odaSil(oi+1);oda(oi+1,mek(sz,oi+1),oi+1===ODAS?'dev':'',ev.kal,ev.can)} // sınıf mevcudu değiştiyse
        await kapiGec(o);oi++;tema=mek(sz,oi);dizil();kmr='gen';CB.oda&&CB.oda(ev);if(ODA[oi]&&ODA[oi].tip==='dev')ODA[oi].dev.position.y=30;await sevToren(ev.sev+1,0,1.7);
        if(ODA[oi]&&ODA[oi].tip==='dev'){kmr='dev';yaz(buyuk(DEVAD[sz%DEVAD.length])+'!','#ff6b78');const b=ODA[oi].dev;ses(70,.8,'sawtooth',45,.16);await tw(.5,q=>b.position.y=(1-q*q)*7);sars=.6;dalga(b.position,'#ff4d5e',9);b.position.y=0;await bek(.7);kmr='gen'}}
        async function devBitti(ev){const o=ODA[oi];if(!o||!o.dev)return;kmr='dev';yv=.5;const p=o.dev.position.clone();for(let i=0;i<4;i++){sac(p.clone().add(V((R()-.5)*3,1+R()*2,-1)),14,['#ffd23f','#ff8a3c',DRENK[sz%ND][0]],8,.3);ses(140+i*40,.2,'square',50,.12);sars=.4;await bek(.16)}
        sok(o.dev);o.dev=null;o.d=[];sac(p.clone().add(V(0,1.6,0)),120,DRENK[sz%ND],13,.5);sac(p.clone().add(V(0,2,0)),70,'#ffd23f',12,.36,{alt:1});dalga(p,'#ffd23f',12);ses(90,.9,'sine',30,.32);yv=1;yaz(buyuk(DEVAD[sz%DEVAD.length])+' YIKILDI!','#ffd23f');simdi('Bütün ekip başardı! Zindan temiz: +20 altın.');await bek(1.4);CB.dev&&CB.dev(ev);await kapiGec(o);
        dunya({zin:ev.zin,oda:0,kal:ev.kal,can:ev.can,n:ev.n});H.forEach(h=>{if(h.kd!==kademe())giydir(h)});H.forEach(h=>{if(h.rol==='kafes'){h.rol='tak'}});dizil(true);kmr='gen';cp.copy(camH());cb.copy(camB());const t=mek(ev.zin,0);simdi('Yeni dünya: '+t.ad);await sevToren(ev.sev+1,1,2.4)}
        // sandık düşer, sallanır, açılır; ekip eşyayı o an giyer. ac() = kart
        async function sandik(e,ac){kosu=true;kmr='sandik';const k=new T.Group(),z=oi*AR-5.7,a=mat('#b36a34'),b=mat('#ffd23f',1.2);mk(kut(2,.9,1.3,.08),a,0,.5,0,k);for(const x of[-1,0,1])mk(kut(.18,.96,1.36,.04),b,x*.82,.5,0,k);const kp=har(new T.Group());kp.position.set(0,.96,.62);k.add(kp);mk(kut(2.06,.5,1.34,.14),mat('#c47a3e'),0,.22,-.62,kp);for(const x of[-1,0,1])mk(kut(.2,.56,1.4,.06),b,x*.82,.22,-.62,kp);mk(kut(.4,.44,.16,.05),b,0,.02,-1.32,kp);topla(k,1);k.position.set(0,9,z);gecEkle(k);
        await tw(.45,q=>{k.position.y=9*(1-q*q)});sars=.35;dalga(k.position,'#ffd23f',5);ses(90,.25,'sine',40,.2);for(let i=0;i<3;i++){ses(300+i*90,.12,'square',200,.05);await tw(.24,q=>{k.rotation.z=Math.sin(q*PI*4)*.09*(i+1);k.position.y=Math.sin(q*PI)*.25*(i+1)})}k.rotation.z=0;
        const p=V(0,1.4,z),is=parla('#ffe27a',1,S,0,2.2,z,.9);is.userData.tek=1;gecici.push(is);ses(400,.5,'triangle',1600,.1);tw(1.9,q=>{is.scale.setScalar(4+q*6);is.material.opacity=.9*(1-q)}).then(()=>gecSil(is));await tw(.28,q=>{kp.rotation.x=q*1.9});
        sac(p,50,KONF,10,.3,{L:1.5});sac(p,26,'#ffd23f',8,.28,{alt:1});[659,784,988,1319].forEach((f,i)=>bek(.01+i*.09).then(()=>ses(f,.28,'triangle',0,.1)));
        esya=esya.concat(e);hKey='';H.forEach(h=>{if(h.ek!==ekKey())giydir(h);if(h.rol!=='kafes')h.n.userData.sevin=zmn+1.6});evcilKur();await bek(.25);ac();await bek(1);kmr='gen';await bek(.8);await tw(.25,q=>k.scale.setScalar(Math.max(.01,1-q)));gecSil(k);sok(k);kosu=false}
        async function kizdi(){const o=ODA[oi];if(!o||!o.dev||o.kiz)return;o.kiz=true;kmr='dev';const b=o.dev;yaz(buyuk(DEVAD[sz%DEVAD.length])+' KIZDI!','#ff6b3d');simdi('Yarısı bitti! Dev çok kızdı, az kaldı!');ses(60,.9,'sawtooth',120,.16);sars=.5;await tw(.9,q=>{b.scale.setScalar(3.3+.4*q+Math.sin(q*50)*.1*(1-q));if(R()<.5)sac(b.position.clone().add(V((R()-.5)*3,3.6,-.6)),1,['#ff5a14','#ffd23f'],4,.3,{g:-2})});dalga(b.position,'#ff5a14',11);await bek(.3);kmr='gen'}
        async function buldozer(ev){const o=ODA[oi];if(!o)return;const g=new T.Group(),s=mat('#ffb703'),k=mat('#30304a');mk(kut(2.4,1,2.8,.15),s,0,1,0,g);mk(kut(1.6,1,1.3,.12),s,0,1.9,-.5,g);mk(kut(1.3,.6,.1,.03),mat('#9be7ff',1.1),0,1.95,.2,g);mk(kut(4,1.3,.3,.08),mat('#c9cfde'),0,.7,1.9,g);for(const x of[-1,1]){mk(kut(.6,.9,3,.2),k,x*1.3,.45,0,g);mk(sil(.1,.12,.9,8),k,x*.7,1.9,.8,g)}topla(g,1);gecEkle(g);
        const x=o.tip==='dev'||!o.d.length?0:o.d[0].position.x*.5,l=ev.l||[];yaz('BULDOZER GELDİ!','#ffb703');simdi('Bekleyenlerin seçtiği güç: Buldozer!');let n=0;const h=o.tip==='dev'?ev.vur:l.length;
        await tw(1.5,q=>{g.position.set(x,Math.abs(Math.sin(q*40))*.06,o.z0-9+q*15);if(R()<.4)sac(g.position.clone().add(V(0,.3,-1.6)),1,'#b9b2d6',1.5,.3,{g:-1});if(o.tip==='dev'){if(!n&&q>.5){n=h;devVur(o,h,ev.mik);sars=.4}}else while(n<h&&o.d.length&&(o.d[0].position.z<g.position.z+2.4||q>.8)){adimVur(o,l[n],0,ev.mik);sars=.25;n++}});
        if(o.tip!=='dev')while(n<h&&o.d.length){adimVur(o,l[n],0,ev.mik);n++}sac(g.position.clone().add(V(0,1,0)),24,['#ffb703','#ffffff'],6,.3);sok(g);gecSil(g);await bek(.3)}
        // canavarlar top atar (iki seride bir): bekleyenler eğilir. Yalnız görüntü, ceza yok.
        let salS=0;const TOP={ates:['Ateş topu geliyor: bekleyenler, EĞİLİN!',['#ff5a14','#ffd23f'],LAV],kar:['Kartopu geliyor: bekleyenler, EĞİLİN!',['#ffffff','#9be7ff'],'#ffffff'],gok:['Göktaşı geliyor: bekleyenler, EĞİLİN!',['#b98bff','#7df0ff'],'#8a8fa6']};
        async function saldir(o){const tp2=TOP[tema.top];simdi(tp2[0]);yaz('HEP BİRLİKTE: EĞİL!','#ff9aa4');const at=o.d.slice().sort(()=>R()-.5).slice(0,3);at.forEach(b=>{b.userData.gul=zmn+1});ses(140,.5,'sawtooth',70,.1);await bek(.55);H.forEach(h=>{if(h.rol!=='kafes')h.n.userData.egil=zmn+1.1});ses(500,.5,'sawtooth',90,.07);
        await Promise.all(at.map(async(b,i)=>{await bek(i*.12);const k=new T.Group();mk(kut(.75,.75,.75,.2),mat(tp2[2],1.5),0,0,0,k);topla(k,1);const p=parla(tp2[1][0],3.4,k,0,0,0,.9);p.userData.tek=1;gecEkle(k);const a=orta(b),e=V((i-1)*2.6,2.3,o.z0-9.5);await tw(.62,q=>{k.position.lerpVectors(a,e,q);k.position.y+=Math.sin(q*PI)*1.3;k.rotation.set(q*9,q*6,0);if(R()<.7)sac(k.position,1,sec(tp2[1]),1,.26,{g:-1})});sac(k.position,16,tp2[1],7,.3);sok(k);gecSil(k)}));sars=.35;ses(90,.3,'sine',40,.18);await bek(.25)}
        const KOMUT=[['EĞİL!','Dev zıplıyor: bekleyenler, EĞİLİN!','egil'],['DON!','Buz Devi üflüyor: bekleyenler, DONUN!','don'],['EĞİL!','Kum fırtınası: bekleyenler, EĞİLİN!','egil'],['ZIPLA!','Yer lav oldu: bekleyenler, ZIPLAYIN!','sevin'],['SÜZÜL!','Yer çekimi gitti: kollar açık, SÜZÜLÜN!','suz'],['ALKIŞ!','Dev gürültüden korkuyor: bekleyenler, ALKIŞLAYIN!','sevin'],['KÜKRE!','Dev kükredi: bekleyenler, siz de KÜKREYİN!','sevin'],['HEYKEL OL!','Dev etrafa bakıyor: bekleyenler, kıpırdamayın, HEYKEL OLUN!','don']];
        async function oyna(evler,c,cb){CB=cb||{};kosu=true;++olNo;if(kmr==='olay')kmr='gen';if(c&&(c.ad!==at.ad||c.r!==at.r)&&H[0]){H[0].ad=c.ad;H[0].r=c.r;at={ad:c.ad,r:c.r};isim()}
        for(let j=0;j<evler.length;j++){const ev=evler[j];CB.basla&&CB.basla(ev,j);if(ev.tip==='doz')await buldozer(ev);else if(ev.tip==='olay')await olayOyna(ev);else{await atis(ev);if(ev.adim)olAdim(ev.adim)}CB.sonra&&CB.sonra(ev);if(ev.kombo||ev.zay!=null)await bek(.6);if(ev.oda!=null)await odaBitti(ev);else if(ev.dev)await devBitti(ev);else if(ev.kiz)await kizdi()}
        const o=ODA[oi];if(o&&o.tip==='dev'&&o.hp>0&&evler.length&&evler[0].tip!=='doz'){let kn=sz%ND;if(komSon>=0){do kn=R()*KOMUT.length|0;while(kn===komSon)}komSon=kn;const b=o.dev,km=KOMUT[kn],kz=o.kiz?1.35:1;simdi(km[1]);yaz('HEP BİRLİKTE: '+km[0],'#ff9aa4');await tw(.75,q=>b.position.y=Math.sin(q*PI)*3.2*kz);b.position.y=0;sars=.5*kz;dalga(b.position,DRENK[sz%ND][0],13);if(o.kiz)dalga(b.position,'#ffd23f',9);sac(V(0,1,o.z0-1),o.kiz?44:26,DRENK[sz%ND],10,.26);ses(80,.4,'sine',35,.25);const ku=km[2]==='egil';H.forEach(h=>{if(h.rol!=='kafes')h.n.userData[km[2]]=zmn+(ku?.7:1)});await bek(ku?.6:.9)}
        else if(o&&tema.top&&o.hp>0&&evler.length&&evler[0].tip!=='doz'&&TH<4&&++salS%2)await saldir(o);
        kosu=false;kmr='gen';if(H[0])H[0].hy=null;dizil()}
        // sahneyi kayıtla eşitle: aynıysa dokunma; zindan / oda / kalan küp uymuyorsa zindanı yeniden kur
        let zorla=true,ilk=true;
        function esitle(K,a,takim,kafes){if(kosu)return;esya=(K.esya||[]).slice();const o=ODA[K.oda];let yeni=false;if(zorla||sz!==K.zin||oi!==K.oda||!o||o.hp!==K.kal){dunya(K);zorla=false;yeni=true;hKey=''}
        if(yeni){const t=tema;S.background.copy(col(t.arka));S.fog.color.copy(S.background);gun.intensity=t.gi;hemi.intensity=t.hi}
        olKur(K.olay&&K.olay.sv===K.zin*(ODAS+1)+K.oda+1&&!K.olay.bit?K.olay:null);dostKur(K.dost);ekipKur({ad:a.ad,r:a.r},takim,kafes,yeni||ilk);if(ilk||yeni){cp.copy(camH());cb.copy(camB());ilk=false}}
        function sifirla(){tws=[];gecici.slice().forEach(gecSil);PA.forEach(q=>{q.l=q.L});kosu=false;yv=1;zorla=true;hKey='';kmr='gen';punch=flas=0;++olNo;if(DOST)DOST.userData.ucar=0}
        // kamera + döngü
        let dar=1,sagP=0,altP=0;const cp=V(0,20,-20),cb=V(0,0,0),tp=V(0,0,0);const KM={sandik:[0,6.2,-13.6,0,.9,-5.4],gen:[0,15.5,-11.5,0,.6,1.2],yakin:[4.5,8.5,-9.5,0,.8,2],kafes:[0,10,-7,0,1,4],dev:[5,7.5,-9.5,0,2,2]};
        const camH=()=>{if(kmr==='olay'){const p=OL?OL.p:kmrP;if(OL)kmrP.copy(p);return V(p.x*.45,p.y+4.4*dar,p.z-8.6*dar)}if(kmr==='takip')return V(tk.x*.5+2.6,tk.y+2.3,tk.z-5.4*dar);if(kmr==='dev'){const m=KM.dev;return V((m[0]*Math.cos(zmn*.45))*dar,m[1]*dar,oi*AR+m[2]*dar)}const m=KM[kmr]||KM.gen,gx=kmr==='gen'?[0,2.1,-2.1,0][oi%4]:0;return V((m[0]+gx)*dar,m[1]*dar,oi*AR+m[2]*dar)},camB=()=>{if(kmr==='olay'){const p=OL?OL.p:kmrP;return V(p.x*.9,p.y-.9,p.z)}if(kmr==='takip')return V(tk.x*.7,tk.y-.2,tk.z+3.5);const m=KM[kmr]||KM.gen;return V(m[3],m[4],oi*AR+m[5])};
        const BUT=[1.6e6,1e6,.65e6,.4e6];let kal0=0,ort=0,say=0,yavas=0,son=0,raf=0,hava=0;
        function oran(){const w=kap.clientWidth||1,h=kap.clientHeight||1;rn.setPixelRatio(Math.min(devicePixelRatio||1,1.5,Math.sqrt(BUT[kal0]/(w*h))))}
        function boyut(){const w=kap.clientWidth,h=kap.clientHeight;if(!w||!h)return;oran();rn.setSize(w,h,false);const a=(w-sagP)/Math.max(80,h-altP);cam.aspect=w/h;dar=a<1?1.45/Math.max(.72,a):Math.max(1,1.28/a);if(sagP||altP)cam.setViewOffset(w,h,sagP/2,altP/2,w,h);else cam.clearViewOffset();cam.updateProjectionMatrix()}
        function alan(s,a){if(Math.abs(s-sagP)<2&&Math.abs(a-altP)<2)return;sagP=s;altP=a;boyut()}
        function hizOlc(h){if(h>.15)return;ort+=h;if(++say<28)return;const o=ort/say;ort=say=0;if(o<.024||kal0>=BUT.length-1){yavas=0;return}if(++yavas<2)return;yavas=0;kal0++;if(kal0===2)gun.castShadow=false;boyut()}
        function kare(z){if(kapali)return;raf=requestAnimationFrame(kare);if(!kosu&&z-son<28)return;const hamG=(z-son)/1000||.016,ham=Math.min(.2,hamG);son=z;if(!N)return;const gor=kap.offsetParent!==null;if(gor&&kosu&&document.visibilityState==='visible')hizOlc(hamG);
        const dt=ham*TH*yv;zmn+=dt;for(const w of tws.slice()){w.t+=dt;const q=Math.min(1,w.t/w.d);w.f(q);if(q>=1){const j=tws.indexOf(w);if(j>=0)tws.splice(j,1);w.r()}}
        for(let i=0;i<PN;i++){const q=PA[i];if(q.l>=q.L){if(q.b){q.b=0;dm.position.set(0,-99,0);dm.scale.setScalar(.001);dm.updateMatrix();pm.setMatrixAt(i,dm.matrix)}continue}q.l+=dt;const u=q.l/q.L;if(q.alt&&u>.5){tp.copy(N.position);tp.y+=.8;q.p.lerp(tp,Math.min(1,dt*9))}else{q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt);if(q.p.y<.12){q.p.y=.12;q.v.y*=-.45;q.v.x*=.7;q.v.z*=.7}}dm.position.copy(q.p);dm.rotation.set(q.a+q.l*6,q.a*2+q.l*5,0);const b=q.b*(q.alt?1:1-u*u*.9);dm.scale.set(b,q.alt?b*.35:b,b);dm.updateMatrix();pm.setMatrixAt(i,dm.matrix)}pm.instanceMatrix.needsUpdate=true;
        H.forEach((h,i)=>{const n=h.n,u=n.userData,f=zmn+u.f;if(h.rol==='kafes'){n.rotation.y=PI+Math.sin(f*2)*.4;u.g.position.y=Math.abs(Math.sin(f*4))*.35;return}const p=h.hy;if((i||!kosu)&&p){tp.copy(p).sub(n.position);tp.y=0;const d=tp.length();if(d>.08){n.position.addScaledVector(tp,Math.min(1,dt*Math.min(7,Math.max(2.6,9/d))));n.rotation.y=Math.atan2(tp.x,tp.z);u.g.position.y=Math.abs(Math.sin(f*11))*.3}else{const r=kosu?0:PI+Math.sin(f)*.25;n.rotation.y+=(r-n.rotation.y)*Math.min(1,dt*7);u.g.position.y=kosu?Math.abs(Math.sin(f*5))*.1:Math.abs(Math.sin(f*2.4))*.1}n.position.y*=.8}
        if(u.sevin>zmn)u.g.position.y=Math.abs(Math.sin(f*8))*.95;else if(u.suz>zmn)u.g.position.y=Math.sin(Math.min(1,u.suz-zmn)*PI)*1.6;else if(u.don>zmn)u.g.position.y=0;const e=u.egil>zmn?.5:1;u.g.scale.y+=(e-u.g.scale.y)*.3;u.g.scale.x=u.g.scale.z=1+(1-u.g.scale.y)*.4;u.y.position.z=.34+(u.ger?-.25:0);u.y.scale.setScalar(u.ger?1.2:1)});
        for(let j=oi;j<oi+2;j++){const o=ODA[j];if(o)o.d.forEach(b=>{const u=b.userData,f=zmn+u.f;if(b===o.dev){u.g.scale.y=1+Math.sin(f*(o.kiz?7:2))*(o.kiz?.055:.035)-(u.vur>zmn?.16:0);u.g.scale.x=u.g.scale.z=1+(u.vur>zmn?.1:0);u.g.rotation.y=Math.sin(f*.8)*.16}else{const g=u.gul>zmn,q=Math.abs(Math.sin(f*(g?9:3.2*(u.hiz||1))));u.g.position.y=q*(g?.6:.22)*(u.zip||1)+(u.uc?1+Math.sin(f*1.7)*.3:0);if(u.t==='yarasa'||u.t==='ejder')u.g.scale.x=1+Math.sin(f*9)*.12;else if(u.t==='alev'){u.g.scale.y*=1+Math.sin(f*11)*.1;u.g.scale.x=1+Math.sin(f*8)*.07}u.g.scale.y=.94+q*.1;u.g.rotation.y=Math.sin(f*.9)*.3;u.g.rotation.z=g?Math.sin(f*16)*.14:0}})}
        for(let j=oi;j<oi+2;j++){const o=ODA[j];if(o)o.al.forEach(a=>{const b=a.userData.b,f=zmn*9+a.userData.f;a.scale.set(b*(1+Math.sin(f*.7)*.1),b*(1+Math.sin(f)*.16+Math.sin(f*2.3)*.1),b)})}
        // mekânın havası: kar / kum / kıvılcım / yıldız tozu (az parça, aynı tek çizimde)
        const HV={kar:1,kum:2,kor:3,toz:4,spor:5};if(!sakin&&tema.hava&&(hava+=dt)>.16){hava=0;const j=HV[tema.hava],p=V((R()-.5)*18,j===3?.3:5+R()*4,oi*AR-6+R()*16);sac(p,1,j===1?'#ffffff':j===2?'#f7dca6':j===3?sec(['#ff7a1f','#ffd23f']):j===5?sec(['#7dffcf','#d8ff8a']):sec(['#b98bff','#7df0ff']),j===2?3:.6,.15,{g:j===1?1.2:j===3?-1.6:j===2?.8:.15,L:3})}
        isp.visible=!!at.ad&&kmr!=='sandik';isp.position.copy(N.position).add(V(0,giyili('sapka')?3.1:2.5,.9));for(const t in EV){const e=EV[t],u=e.userData,f=zmn+u.f;tp.copy(u.hy).sub(e.position);tp.y=0;const d=tp.length();if(d>.1){e.position.addScaledVector(tp,Math.min(1,dt*4));e.rotation.y=Math.atan2(tp.x,tp.z)}else e.rotation.y+=(PI+Math.sin(f*.7)*.5-e.rotation.y)*Math.min(1,dt*5);u.g.position.y=Math.abs(Math.sin(f*(kosu?6:2.6)))*(kosu?.4:.16)}
        const l=1-Math.exp(-ham*1.6*Math.min(3,TH));S.background.lerp(col(tema.arka),l);S.fog.color.copy(S.background);dk+=((OL&&OL.t==='karanlik'&&!OL.bit?.1+OL.n*.13:1)-dk)*Math.min(1,ham*3*TH);flas=Math.max(0,flas-ham*3);gun.intensity+=(tema.gi*dk*dk-gun.intensity)*Math.min(1,l*2);hemi.intensity+=(tema.hi*dk*.9+tema.hi*.1*(dk>.98?1:0)-hemi.intensity)*Math.min(1,l*2)+flas*.13;if(dk<.98){S.background.lerp(col('#04030a'),(1-dk)*Math.min(1,l*4));S.fog.color.copy(S.background)}
        fener.intensity=(1-dk)*2.6;fener.position.set(N.position.x,3.4,N.position.z+3);
        if(OL){const O=OL,b=O.b,f=zmn;if(O.t==='kaptan'){b.userData.g.scale.y=1+Math.sin(f*2.4)*.04-(O.vur>f?.2:0);b.userData.g.rotation.y=Math.sin(f*.9)*.25;O.x.forEach((g,i)=>{g.position.y=4.6+Math.sin(f*3+i)*.12;g.rotation.y=f*1.5})}else if(O.t==='hirsiz'&&!O.kac){b.position.set(Math.sin(f*.9)*4.6,Math.abs(Math.sin(f*5))*.35,oi*AR+5.4);b.userData.g.rotation.y=Math.cos(f*.9)>0?-.5:.5;O.p.set(b.position.x*.8,1.4,b.position.z)}else if(O.t==='firtina'){b.position.x=Math.sin(f*.5)*3;b.position.y=5+Math.sin(f*1.3)*.2;O.p.set(b.position.x,4.6,b.position.z)}else if(O.t==='dost'){if(O.sal>f)b.rotation.z=Math.sin(f*26)*.14;else if(!kosu)b.rotation.z=Math.sin(f*9)*.05*(Math.sin(f*1.1)>.4?1:0)}else if(O.t==='zar'&&!kosu)b.rotation.y+=ham*.5}
        if(DOST&&!DOST.userData.ucar){const e=DOST,u=e.userData;tp.copy(u.hy).sub(e.position);const d=tp.length();e.position.addScaledVector(tp,Math.min(1,dt*4));e.rotation.y+=((d>.3?Math.atan2(tp.x,tp.z):PI+Math.sin(zmn*.8)*.5)-e.rotation.y)*Math.min(1,dt*6);u.g.position.y=.3+Math.abs(Math.sin((zmn+u.f)*5))*.35}
        punch=Math.max(0,punch-ham*14);{const h=sakin?42:({yakin:34,olay:33,takip:52,sandik:37,kafes:37,dev:39}[kmr]||42)-punch,v=cam.fov+(h-cam.fov)*(1-Math.exp(-ham*(punch>0?16:4)*Math.min(3,TH)));if(Math.abs(v-cam.fov)>.01){cam.fov=v;cam.updateProjectionMatrix()}}
        const e=1-Math.exp(-ham*(kmr==='takip'?7.5:kmr==='olay'?4.4:3.2)*Math.min(3,TH));cp.lerp(camH(),e);tp.copy(camB());if(kmr==='kafes'&&ODA[oi]&&ODA[oi].kafes)tp.x=ODA[oi].kafes.position.x*.5;cb.lerp(tp,e);cam.position.copy(cp);if(sars>0){sars-=ham;if(!sakin){cam.position.x+=(R()-.5)*sars;cam.position.y+=(R()-.5)*sars}}cam.lookAt(cb);
        gun.target.position.set(0,0,oi*AR);gun.position.set(-9,22,oi*AR-9);if(gor)rn.render(S,cam)}
        boyut();raf=requestAnimationFrame(kare);
        function kapat(){kapali=true;cancelAnimationFrame(raf);tws=[];S.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map)o.material.map.dispose();o.material.dispose()}});ORT.dispose();PT.dispose();itx.dispose();rn.dispose();try{rn.forceContextLoss()}catch(e){}if(rn.domElement.parentNode)rn.domElement.parentNode.removeChild(rn.domElement)}
        return{oyna,sandik,olSun,esitle,sifirla,boyut,alan,kapat,hizlandir:h=>{TH=h},durum:()=>({oi,zin:sz,sev:sz*(ODAS+1)+oi+1,kademe:H[0]?H[0].kd:null,ek:H[0]?H[0].ek:'',evcil:Object.keys(EV).join(),iz:giyili('iz'),cins:ODA[oi]?ODA[oi].d.map(b=>b.userData.c||'').join():'',kosu,hp:ODA[oi]?ODA[oi].hp:null,kup:ODA[oi]?ODA[oi].d.length:null,tema:tema.ad,ol:OL?OL.t:'',olN:OL?OL.n:0,dost:!!DOST,kmr,fov:cam.fov,ucgen:rn.info.render.triangles,ekip:H.filter(h=>h.rol!=='kafes').length,kafes:H.filter(h=>h.rol==='kafes').length,ad:at.ad,kalite:kal0,cagri:rn.info.render.calls,ag:(()=>{let n=0;S.traverse(o=>{if(o.isMesh)n++});return n})()})};
    }

    /* ================================================================ arayüz */
    let D = null, _kilit = false, _bitir = null, _kurNo = 0, _sade = false, _goster = null, _webgl = null;
    function webglVar() { if (_webgl != null) return _webgl; try { const c = document.createElement('canvas'), g = c.getContext('webgl'); _webgl = !!g && !(window.__kbSade); const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { _webgl = false; } return _webgl; }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'); }
    /* ---- hız: cihazda kalır; seçilmediyse 12+ sporcuda Hızlı başlar (Parkur ile aynı) */
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']];
    function hizOku() { try { const v = +localStorage.getItem('dag_km_kb_hiz'); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return atabilenler().length >= 12 ? 2 : 1; }
    function hizUygula() { const v = hizOku(); if (D) D.hizlandir(v); document.querySelectorAll('#kb-ust [data-kb="hiz"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.h === v))); }
    function hizSec(v) { try { localStorage.setItem('dag_km_kb_hiz', String(v)); } catch (e) { } hizUygula(); }
    // ⏭ Geç: animasyonu bırak, sonucu hemen göster (seri zaten kayıtlı)
    let evlerGor = '';
    function gec() { if (!_kilit || !_bitir) return; const b = _bitir; if (D) D.sifirla(); sevKapat(); b(); const K = kal(), s = seviyeOf(K); if (evlerGor) { yaziGoster('📜 GÖREV TAMAM! ' + evlerGor, '#7dffb0'); evlerGor = ''; } if (s > _sevGos) sevGoster(s, K.oda === 0, 1.4); }
    function css() {
        if (el('kb-css')) return;
        if (!document.querySelector('link[href*="Baloo+2"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Baloo+2:wght@600;800&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'kb-css';
        st.textContent = [
            '.kb-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#231d3d;font:600 16px/1.3 "Baloo 2",Nunito,system-ui,sans-serif;color:#fff;--kb-sag:0px;--kb-alt:0px;--kb-ust:0px}',
            '.kb-sahne canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.kb-ust{position:absolute;left:10px;right:calc(var(--kb-ust) + 10px);top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:stretch;z-index:2;pointer-events:none}',
            '.kb-kutu{background:rgba(22,17,44,.86);border-radius:14px;padding:6px 12px;pointer-events:auto;display:flex;align-items:center;gap:10px}',
            '.kb-kutu small{display:block;font-size:13px;color:#d6cff2;font-weight:600}.kb-kutu b{font-size:22px;line-height:1.1}',
            '.kb-can{display:block;width:clamp(100px,13vw,200px);height:13px;background:#463d70;border-radius:7px;overflow:hidden;margin-top:3px}.kb-can i{display:block;height:100%;background:#ff4d5e;transition:width .25s}',
            '.kb-oda{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}.kb-oda i{width:13px;height:13px;border-radius:3px;background:#463d70}.kb-oda i.t{background:#4ade80}.kb-oda i.s{background:#ffd23f}.kb-oda i.d{width:19px;background:#8d2436}.kb-oda i.d.s{background:#ff4d5e}',
            '.kb-kutu .kb-rozet{cursor:pointer;display:grid;place-items:center;min-width:74px;background:#ffd23f;color:#1b1438;border-radius:11px;padding:1px 10px 3px;margin:-1px 0 -1px -6px}.kb-rozet small{font-size:12px!important;color:#1b1438!important;font-weight:800!important;line-height:1.1}.kb-kutu .kb-rozet b{font-size:clamp(28px,2.7vw,44px);line-height:.95;font-weight:800}.kb-rozet{transform-origin:0 0}.kb-rozet.yeni{animation:kbroz .9s both}@keyframes kbroz{0%{transform:scale(1)}30%{transform:scale(1.5) rotate(-6deg);background:#fff}100%{transform:none}}',
            '.kb-sev-ic em{display:block;font-style:normal;font-size:clamp(84px,13vw,200px);line-height:1.1;animation:kbyen .5s .1s cubic-bezier(.2,1.7,.4,1) both}',
            '.kb-nasil .kb-hrt{max-width:980px}.kb-hrt button{position:sticky;bottom:0}.kb-dny i{white-space:nowrap}.kb-dny i u{text-decoration:none;font-size:.72em}.kb-hrt h3{font-size:clamp(22px,3vw,38px);line-height:1.1}.kb-hrt p{text-align:center;font-size:clamp(16px,1.8vw,23px)}.kb-hrt p b{color:#ffd23f}',
            '.kb-yol{display:grid;grid-template-columns:repeat(5,1fr);gap:8px}.kb-dny{border-radius:14px;padding:8px 6px;text-align:center;border:4px solid transparent;display:grid;gap:6px;align-content:start}.kb-dny.s{border-color:#ffd23f}.kb-dny.k{opacity:.55}.kb-dny strong{font-size:clamp(15px,1.5vw,20px);line-height:1.1;text-shadow:0 1px 3px #000}',
            '.kb-dny div{display:grid;grid-template-columns:1fr 1fr;gap:5px;justify-items:center}.kb-dny i{font-style:normal;font-weight:800;font-size:clamp(15px,1.6vw,20px);width:100%;max-width:74px;min-height:40px;display:flex;align-items:center;justify-content:center;border-radius:10px;background:rgba(15,10,34,.72);color:#fff}.kb-dny i.t{background:#24b35c}.kb-dny i.s{background:#ffd23f;color:#1b1438;animation:kbnab 1s ease-in-out infinite alternate}@keyframes kbnab{to{transform:scale(1.16)}}',
            '.kb-snf{display:block;font-size:11px!important;color:#ffd23f!important;max-width:92px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.kb-zn{gap:12px}.kb-zn span{display:grid}.kb-zn small{font-size:13px;color:#d6cff2}.kb-zn b{font-size:19px;white-space:nowrap}.kb-zn.acil{box-shadow:inset 0 0 0 2px #ff6b78;animation:kbacil 1s infinite alternate}@keyframes kbacil{to{background:rgba(120,20,40,.9)}}' +
            '.kb-sinif{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin-top:8px}.kb-sinif small{width:100%;text-align:center;font-size:15px;color:#d6cff2}.kb-sinif button{min-height:42px;border-radius:10px;border:1px solid #6a5fa8;background:#2b2450;color:#fff;font:inherit;font-size:16px;padding:4px 12px;cursor:pointer;display:flex;gap:8px;align-items:center}.kb-sinif button i{font-style:normal;color:#ffd23f;font-weight:700}.kb-sinif button[aria-pressed=true]{background:#ffd23f;color:#1b1730;border-color:#ffd23f}.kb-sinif button[aria-pressed=true] i{color:#1b1730}.kb-sinif .yeni{background:transparent;border-style:dashed}' +
            '.kb-esya{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;font-size:24px}.kb-esya small{font-size:15px;color:#d6cff2;width:100%;text-align:center}.kb-esya span{background:#151030;border-radius:9px;min-width:40px;height:40px;display:grid;place-items:center}.kb-esya span.y{color:#6d62a0;font-weight:800}',
            '@media (max-width:700px){.kb-yol{grid-template-columns:1fr;gap:5px}.kb-dny{grid-template-columns:96px 1fr;align-items:center;padding:4px 6px;border-width:3px}.kb-dny div{grid-template-columns:repeat(4,1fr)}.kb-dny i{min-height:32px}.kb-esya span{min-width:30px;height:30px;font-size:18px}}',
            '@media (prefers-reduced-motion:reduce){.kb-dny i.s,.kb-sev-ic em{animation:none}}',
            '.kb-can.dolu i{background:linear-gradient(90deg,#4ade80,#ffd23f)}',
            '.kb-sev{position:absolute;left:0;right:var(--kb-sag);top:0;bottom:var(--kb-alt);z-index:6;display:grid;place-items:center;pointer-events:none;overflow:hidden;animation:kbsevdis var(--d,1.8s) both}',
            '.kb-sev::before{content:"";position:absolute;inset:0;background:repeating-conic-gradient(rgba(255,210,63,.3) 0 9deg,transparent 9deg 24deg);-webkit-mask:radial-gradient(circle farthest-side,#000 0,transparent 100%);mask:radial-gradient(circle farthest-side,#000 0,transparent 100%)}',
            '.kb-sev-ic{position:relative;text-align:center;background:#1b1438;border:5px solid #ffd23f;border-radius:26px;padding:10px clamp(22px,4vw,64px) 14px;max-width:94%;animation:kbsevgir .5s cubic-bezier(.2,1.6,.4,1) both}.kb-sev.buyuk .kb-sev-ic{background:#ffd23f;border-color:#fff;color:#1b1438}',
            '.kb-sev-ic>small{display:block;font-size:clamp(17px,2vw,32px);font-weight:800;color:#ffd23f;line-height:1.15}.kb-sev.buyuk .kb-sev-ic>small,.kb-sev.buyuk .kb-sev-no{color:#1b1438}',
            '.kb-sev-no{position:relative;display:block;height:1em;font-size:clamp(92px,15vw,230px);line-height:1;font-weight:800;color:#fff;overflow:hidden}.kb-sev-no i{position:absolute;inset:0;font-style:normal}.kb-sev-no i:first-child{animation:kbesk .3s .25s ease-in both}.kb-sev-no i:last-child{animation:kbyen .4s .42s cubic-bezier(.2,1.7,.4,1) both}',
            '.kb-sev-ic strong{display:block;font-size:clamp(20px,2.8vw,44px);line-height:1.1}.kb-sev-ic span{display:block;font-size:clamp(16px,1.9vw,30px);line-height:1.2;margin-top:3px}',
            '@keyframes kbsevdis{0%{opacity:0}8%,86%{opacity:1}100%{opacity:0}}@keyframes kbsevgir{from{transform:scale(.3)}to{transform:none}}@keyframes kbesk{to{transform:translateY(-110%)}}@keyframes kbyen{from{transform:translateY(110%)}to{transform:none}}',
            '@media (prefers-reduced-motion:reduce){.kb-sev-ic,.kb-rozet.yeni,.kb-sev-no i:last-child{animation:none}.kb-sev-no i:first-child{display:none}}',
            '.kb-altin b{color:#ffd23f}.kb-guc{font-size:12px;color:#ffe08a;display:block;max-width:170px;line-height:1.15}',
            '.kb-sira{cursor:pointer}.kb-sira b{font-size:clamp(18px,2vw,24px);line-height:1.05}.kb-sonra{font-size:13px;color:#d6cff2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:210px}.kb-sonra span{text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px;color:#fff}',
            '.kb-kutu button,.kb-dug button{font:inherit;color:#fff;background:#3c3366;border:0;border-radius:10px;min-height:40px;min-width:40px;padding:2px 12px;cursor:pointer}',
            '.kb-hiz{gap:4px}.kb-hiz small{margin-right:4px}.kb-hiz button[aria-pressed=true]{background:#ffd23f;color:#1b1730}.kb-hiz .kb-gec{display:none;background:#24b35c;font-weight:800;font-size:18px;padding:2px 18px}.kb-ust.kilit .kb-gec{display:block}',
            '.kb-kart{flex-wrap:wrap;gap:6px;outline:2px solid #ffd23f}.kb-kart small{width:100%;color:#ffe08a}.kb-kart button{text-align:start;line-height:1.15;padding:5px 12px;background:#4a3d8a}.kb-kart button span{display:block;font-size:12.5px;color:#d6cff2}',
            '.kb-dug{display:flex;gap:6px;pointer-events:auto;margin-left:auto}.kb-dug button{background:rgba(22,17,44,.86)}',
            '.kb-sahne button:focus-visible{outline:3px solid #ffd23f;outline-offset:2px}',
            '.kb-ust.kilit .kb-dug,.kb-ust.kilit .kb-kart,.kb-ust.kilit .kb-sonra{display:none}',
            '.kb-yazi{position:absolute;left:0;right:var(--kb-sag);bottom:calc(var(--kb-alt) + 15%);text-align:center;font-weight:800;font-size:clamp(32px,6vw,86px);line-height:1;opacity:0;-webkit-text-stroke:10px #1b1438;paint-order:stroke fill;pointer-events:none;z-index:2;padding:0 10px}',
            '.kb-yazi.ac{animation:kbpat 1.4s both}@keyframes kbpat{0%{opacity:0;transform:scale(.4)}14%{opacity:1;transform:scale(1.12)}24%,78%{opacity:1;transform:none}100%{opacity:0;transform:translateY(-18px)}}',
            '.kb-simdi{position:absolute;left:10px;right:calc(var(--kb-sag) + 10px);bottom:calc(var(--kb-alt) + 10px);text-align:center;pointer-events:none;z-index:2}.kb-simdi span{display:inline-block;background:rgba(22,17,44,.86);border-radius:14px;padding:6px 14px;font-size:clamp(15px,1.5vw,22px)}',
            '.kb-nasil{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(18,12,38,.82);padding:12px}',
            '.kb-nasil-ic{background:#221a44;border-radius:18px;padding:16px 18px;max-width:600px;width:100%;display:grid;gap:10px;max-height:calc(100% - 8px);overflow:auto}.kb-nasil h3{margin:0;font-size:26px;text-align:center}.kb-nasil p{margin:0;font-size:16px;color:#e4defa}',
            '.kb-tablo{display:grid;gap:5px}.kb-tablo div{display:flex;gap:10px;align-items:center;background:#151030;border-radius:10px;padding:6px 10px;font-size:15px}.kb-tablo b{flex:0 0 118px;text-align:center;border-radius:8px;padding:2px 4px}',
            '.kb-nasil button{font:inherit;font-weight:800;font-size:18px;color:#fff;background:#24b35c;border:0;border-radius:12px;min-height:48px;cursor:pointer}',
            '.kb-olay{position:absolute;left:0;right:var(--kb-sag);margin:0 auto;bottom:calc(var(--kb-alt) + 64px);width:min(680px,calc(100% - var(--kb-sag) - 24px));z-index:5;display:flex;gap:18px;align-items:center;background:#1b1438;border:4px solid #ffd23f;border-radius:24px;padding:12px 22px 12px 14px;pointer-events:none;box-shadow:0 14px 50px rgba(0,0,0,.5);animation:kbolg calc(.45s*var(--h)) cubic-bezier(.2,1.6,.4,1) both,kbolc calc(.35s*var(--h)) calc(4.8s*var(--h)) forwards}.kb-olay-m{flex:0 0 auto;width:104px;height:104px;border-radius:18px;background:#0f0a22;overflow:hidden;box-shadow:inset 0 0 0 3px #6a5fa8}.kb-olay-m div{animation:kbolm calc(1s*var(--h)) cubic-bezier(.1,.7,.2,1) both}.kb-olay-m i{display:grid;place-items:center;height:104px;font-style:normal;font-size:68px;line-height:1}',
            '.kb-olay span{display:block;min-width:0;animation:kbolt .4s calc(.95s*var(--h)) both}.kb-olay small{display:block;color:#ffd23f;font-weight:800;font-size:17px}.kb-olay b{display:block;font-size:clamp(26px,3.2vw,42px);line-height:1.05}.kb-olay em{display:block;font-style:normal;font-size:clamp(16px,1.7vw,22px);line-height:1.2;color:#e4defa;margin-top:3px}',
            '@keyframes kbolg{from{transform:translateY(60px) scale(.6);opacity:0}}@keyframes kbolc{to{transform:translateY(30px);opacity:0}}@keyframes kbolm{from{transform:none}to{transform:translateY(calc(var(--n)*-104px))}}@keyframes kbolt{from{opacity:0;transform:translateX(24px)}}@media (prefers-reduced-motion:reduce){.kb-olay-m div{animation-duration:.01s}}@media (max-width:900px){.kb-zn{flex-wrap:wrap;gap:2px 12px}.kb-zn b{font-size:15px;white-space:normal}.kb-olay{gap:10px;padding:8px 12px 8px 8px}}',
            '@media (max-width:700px){.kb-kutu{padding:4px 9px;gap:8px}.kb-kutu b{font-size:18px}.kb-kutu small{font-size:12px}.kb-hiz button{padding:2px 9px;font-size:14px}.kb-sonra{display:none}.kb-guc{display:none}.kb-kart button span{display:none}.kb-tablo b{flex-basis:92px}.kb-simdi span{font-size:14px}.kb-can{width:90px}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    function yaziGoster(m, c) { const y = el('kb-yazi'); if (!y) return; y.textContent = m; y.style.color = c || '#fff'; y.classList.remove('ac'); void y.offsetWidth; y.classList.add('ac'); }
    // ⬆ seviye kartı: sv = yeni seviye, yd = yeni dünya, sn = ekranda kalma süresi
    let _sevGos = 0, _sevZ = null;
    function sevKapat() { clearTimeout(_sevZ); const e = el('kb-sev'); if (e) e.remove(); }
    function sevGoster(sv, yd, sn) {
        const p = panel(), sh = p && p.querySelector('.kb-sahne'); _sevGos = Math.max(_sevGos, sv); if (!sh) return; sevKapat(); sn = Math.max(1.3, sn || 1.7);
        const z = Math.floor((sv - 1) / (ODAS + 1)), dev = (sv - 1) % (ODAS + 1) === ODAS, b = sevBilgi(sv), yay = yd && z < YAYAD.length ? '🏹 Ekibin yeni yayı: ' + YAYAD[z] : '';
        const d = document.createElement('div'); d.id = 'kb-sev'; d.className = 'kb-sev' + (yd ? ' buyuk' : ''); d.style.setProperty('--d', sn + 's'); d.setAttribute('role', 'status');
        d.innerHTML = '<div class="kb-sev-ic"><small>' + (yd ? 'YENİ DÜNYA! SEVİYE' : 'SEVİYE ATLADINIZ!') + '</small><div class="kb-sev-no"><i aria-hidden="true">' + (sv - 1) + '</i><i>' + sv + '</i></div>'
            + '<strong>' + esc(buyuk(dev ? '👑 ' + DEVAD[z % DEVAD.length] + ' geliyor' : mekAdi(z, (sv - 1) % (ODAS + 1)))) + '</strong>' + (b.y && !dev ? '<span>' + esc(b.y) + '</span>' : '') + (yay ? '<span>' + yay + '</span>' : '') + (yd && eksikEsya(kal()).length ? '<span>🎁 Sandık kazandınız!</span>' : '') + '</div>';
        sh.appendChild(d); _sevZ = setTimeout(sevKapat, sn * 1000);
        const r = document.querySelector('#kb-ust .kb-rozet'); if (r) { r.classList.remove('yeni'); void r.offsetWidth; r.classList.add('yeni'); }
    }
    function esyaKart(e, kim) {
        const sh = panel() && panel().querySelector('.kb-sahne'); if (!sh) return; sevKapat(); const x = ESYA[e], d = document.createElement('div'); d.id = 'kb-sev'; d.className = 'kb-sev'; d.style.setProperty('--d', '2.4s'); d.setAttribute('role', 'status');
        d.innerHTML = '<div class="kb-sev-ic"><small>' + (kim ? esc(kim) + ' sandığı açtı!' : 'Sandık açıldı!') + '</small><em>' + x[1] + '</em><strong>' + x[2] + '</strong><span>' + (x[0] === 'evcil' ? 'Artık ekiple geziyor' : x[0] === 'iz' ? 'Oklar artık böyle uçuyor' : 'Bütün ekip takıyor') + '</span></div>';
        sh.appendChild(d); _sevZ = setTimeout(sevKapat, 2400);
    }
    // sandığı sıradaki çocuk açar (eğitmen dokunur); eşya animasyondan önce kaydedilir
    function sandikDokun() {
        if (_kilit) return; const K = kal(), e = sandikAc(K); if (!e) return; yaz(A_KAL(), K); const s = siradaki(), kim = s ? ilkAd(s.ad) : ''; let gos = false, bitti = false; const kart = () => { if (!gos) { gos = true; esyaKart(e, kim); } };
        const bit = () => { if (bitti) return; bitti = true; if (_bitir === bit) _bitir = null; kilitle(false); kart(); hud(); };
        _sevGos = seviyeOf(K); if (!D) { kart(); hud(); return; } _bitir = bit; _goster = null; kilitle(true); sayilar(); hizUygula(); simdiYaz(kim ? kim + ' sandığı açıyor! İçinden ne çıkacak?' : 'Sandık açılıyor!');
        D.sandik(e, kart).then(bit).catch((h) => { try { console.warn('kup sandik', h); } catch (x) { } bit(); });
    }
    // 🗺️ harita: ders başında bir kez kendiliğinden, sonra SEVİYE kutusuna dokununca
    const DRENKH = ['#6f6a96', '#2f86bd', '#c98748', '#b8401f', '#5a48b5'];
    function haritaAc() {
        const sh = panel() && panel().querySelector('.kb-sahne'); if (!sh || _kilit) return; nasilKapat(); const K = kal(), st = gun(), sv = seviyeOf(K), N = TEMAD.length, tb = Math.floor(K.zin / N) * N, v = K.esya || [];
        const d = document.createElement('div'); d.className = 'kb-nasil'; d.id = 'kb-nasil';
        const SL = siniflar(), ben = sid();
        d.innerHTML = '<div class="kb-nasil-ic kb-hrt"><h3>🗺️ ' + esc(sinifAd()) + ': ' + (st.bas === sv && sv > 1 ? 'geçen ders ' + sv + '. seviyede kaldınız' : 'şimdi ' + sv + '. seviyedesiniz') + '</h3><p>Hedef: <b>👑 ' + DEVAD[K.zin % N] + '</b>' + (K.oda === ODAS ? ' karşınızda! Yenin, sandığı kazanın.' : ', ' + (ODAS - K.oda) + ' oda sonra. Yenen ekip sandık kazanır.') + '</p><div class="kb-yol">'
            + TEMAD.map((t, j) => { const z = tb + j; return '<div class="kb-dny ' + (z === K.zin ? 's' : z > K.zin ? 'k' : '') + '" style="background:' + DRENKH[j] + '"><strong>' + t + '</strong><div>' + [0, 1, 2, 3].map((o) => { const n = z * (ODAS + 1) + o + 1; return '<i class="' + (n < sv ? 't' : n === sv ? 's' : '') + '">' + (o === ODAS ? '<u>👑</u>' : '') + n + '</i>'; }).join('') + '</div></div>'; }).join('') + '</div>'
            + '<div class="kb-esya"><small>🎁 Ekibin eşyaları: ' + v.length + ' / ' + Object.keys(ESYA).length + '</small>' + Object.keys(ESYA).map((x) => v.indexOf(x) !== -1 ? '<span title="' + ESYA[x][2] + '">' + ESYA[x][1] + '</span>' : '<span class="y">?</span>').join('') + '</div>'
            + '<div class="kb-sinif"><small>🏫 Sınıflar yarışı · dokun: bu derste o sınıf oynasın</small>' + SL.map((c, j) => '<button type="button" data-kb="sinif" data-s="' + c.id + '" aria-pressed="' + (c.id === ben) + '"><b>' + (j + 1) + '.</b> ' + esc(c.ad) + '<i>' + c.sv + '. seviye</i></button>').join('') + '<button type="button" data-kb="sinif" data-s="yeni" class="yeni">＋ Yeni sınıf (1. seviyeden)</button></div><button type="button" data-k="kapat">▶ Başlayalım</button></div>';
        sh.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-k]')) nasilKapat(); });
    }
    /* ---- 🎁 sürpriz oda kartı: simgeler hızla döner, durur; 3B'de kamera nesneye yaklaşır. Bir oda için bir kez. */
    let _olGos = '', _olZ = null, _olZ2 = null;
    function olayKapat() { clearTimeout(_olZ); const e = el('kb-olay'); if (e) e.remove(); }
    function olayGoster(K) {
        const O = olayVar(K), sh = panel() && panel().querySelector('.kb-sahne'), key = O ? sid() + O.t + O.sv : ''; if (!O || !sh || key === _olGos || el('kb-nasil') || el('kb-sev')) return; if (!D && !_sade) return; _olGos = key; olayKapat();
        const l = Object.keys(OLAY).filter((t) => t !== O.t).map((t) => OLAY[t].i).sort(() => Math.random() - 0.5), d = document.createElement('div'), hz = Math.min(2, hizOku()); d.id = 'kb-olay'; d.className = 'kb-olay'; d.setAttribute('role', 'status'); d.style.setProperty('--h', 1 / hz);
        d.innerHTML = '<div class="kb-olay-m" aria-hidden="true"><div>' + l.concat(l).concat(OLAY[O.t].i).map((x) => '<i>' + x + '</i>').join('') + '</div></div><span><small>' + (K.oda >= ODAS ? 'Devin sürprizi' : 'Bu odanın sürprizi') + '</small><b>' + OLAY[O.t].ad + '</b><em>' + esc(OLAY[O.t].y) + '</em></span>';
        d.querySelector('.kb-olay-m div').style.setProperty('--n', l.length * 2); sh.appendChild(d);
        for (let i = 0; i < 9; i++) setTimeout(() => { if (d.isConnected) ses(500 + i * 40, 0.05, 'square', 0, 0.04); }, i * i * 11 / hz); setTimeout(() => { if (d.isConnected) [784, 1175].forEach((f, j) => setTimeout(() => ses(f, 0.3, 'triangle', 0, 0.1), j * 90)); }, 950 / hz);
        if (D && D.olSun) D.olSun(); _olZ = setTimeout(olayKapat, 5200 / hz);
    }
    function olayBirazdan(ms) { clearTimeout(_olZ2); _olZ2 = setTimeout(() => { if (!_kilit && panel()) olayGoster(kal()); }, ms); }
    function simdiYaz(m) { const y = el('kb-simdi'); if (y) y.textContent = m; }
    function kilitle(v) { _kilit = !!v; const u = el('kb-ust'); if (u) u.classList.toggle('kilit', _kilit); }
    const gucYazi = (k) => Object.keys(k || {}).filter((x) => k[x] > 0).map((x) => KART[x][0] + (k[x] > 1 ? ' ×' + k[x] : '')).join(' · ');
    function sayilar() {
        const g = _goster || kal(), z = el('kb-zad'), c = el('kb-can'), s = el('kb-sayi'), a = el('kb-altin'), u = el('kb-guc'), dev = g.oda === ODAS;
        const sv = seviyeOf(g), sn = el('kb-sev-no'); if (sn) sn.textContent = sv;
        if (z) z.innerHTML = esc(mekAdi(g.zin, g.oda)) + '<span class="kb-oda">' + [0, 1, 2, 3].map((j) => '<i class="' + (j === ODAS ? 'd ' : '') + (j < g.oda ? 't' : j === g.oda ? 's' : '') + '"></i>').join('') + '</span>';
        // odada çubuk sonraki seviyeye doğru dolar, devde canı azalır
        if (c) { const q = Math.max(0, Math.min(100, g.kal / Math.max(1, g.can) * 100)); c.style.width = (dev ? q : 100 - q) + '%'; c.parentNode.classList.toggle('dolu', !dev); }
        if (s) s.textContent = Math.max(0, g.kal); const cad = el('kb-cad'); if (cad) cad.textContent = dev ? '👑 ' + DEVAD[g.zin % DEVAD.length] : 'Seviye ' + (sv + 1) + ' için kalan';
        if (a) a.textContent = g.altin; if (u) u.textContent = gucYazi(g.kart);
    }
    // Skor Gir paneli sahnenin üstünde durur: yazılar ve kamera ortası panelin kapatmadığı alana kayar
    function alanOlc() {
        const p = panel(), sh = p && p.querySelector('.kb-sahne'); if (!sh) return; const r = sh.getBoundingClientRect(); if (!r.width) return;
        const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * 0.6) { if (q.left > r.left + r.width * 0.35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * 0.7, r.bottom - q.top)); }
        sh.style.setProperty('--kb-sag', Math.round(sag) + 'px'); sh.style.setProperty('--kb-ust', (sag && q.top < r.top + 170 ? Math.round(sag) : 0) + 'px'); sh.style.setProperty('--kb-alt', Math.round(alt) + 'px'); if (D) D.alan(sag, alt);
    }
    // sahneye gidecek ekip: atan + bugün ekibe katılanlar (en çok 7) + şimdiki odanın kafesindekiler
    function ekipListesi(st, s) {
        const l = atabilenler(), i0 = Math.max(0, l.indexOf(s)), tak = [];
        for (let k = 1; k < l.length && tak.length < 7; k++) { const x = l[(i0 + k) % l.length]; if (st.ozgur.indexOf(kimlik(x)) !== -1 || (st.atan[kimlik(x)] || 0) >= st.tur) tak.push({ ad: ilkAd(x.ad), r: renkOf(x) }); }
        const kf = s ? kafestekiler(st, s, kafesSay()).map((x) => ({ ad: ilkAd(x.ad), r: renkOf(x) })) : [];
        return { tak, kf };
    }
    function hud() {
        const u = el('kb-ust'); if (!u) return; const K = kal(), st = gun(), l = liste(), s = siradaki(), at = atabilenler();
        const tamam = at.filter((x) => (st.atan[kimlik(x)] || 0) >= st.tur).length, attiIdx = l.map((x, j) => ((st.atan[kimlik(x)] || 0) >= st.tur ? j : -1)).filter((j) => j >= 0).join(',');
        const sonra = []; if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonra.push('<span data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
        u.innerHTML = '<div class="kb-kutu"><button type="button" class="kb-rozet" data-kb="harita" title="Harita ve sınıflar"><small class="kb-snf">' + esc(sinifAd()) + '</small><small>SEVİYE</small><b id="kb-sev-no"></b></button><span><small id="kb-zad"></small><small id="kb-cad" style="margin-top:2px"></small><span class="kb-can"><i id="kb-can"></i></span></span><b id="kb-sayi"></b></div>'
            + '<div class="kb-kutu kb-altin"><span><small>Altın' + (eksikEsya(K).length ? ' / ' + SANDIK + ' 🎁' : '') + '</small><b id="kb-altin"></b><span class="kb-guc" id="kb-guc"></span></span></div>'
            + '<div class="kb-kutu kb-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim atacak?"><span><small>Sırada · ' + st.tur + '. tur · ' + tamam + '/' + at.length + '</small><b' + (s ? ' style="color:' + renkOf(s) + '"' : '') + '>' + (s ? esc(ilkAd(s.ad)) : 'Sporcu seç') + '</b></span>' + (sonra.length ? '<span class="kb-sonra">sonra: ' + sonra.join(' · ') + '</span>' : '') + '</div>'
            + '<div class="kb-kutu kb-hiz"><small>⏩ Hız</small>' + HIZ.map((h) => '<button type="button" data-kb="hiz" data-h="' + h[0] + '" aria-pressed="' + (h[0] === hizOku()) + '">' + h[1] + '</button>').join('') + '<button type="button" class="kb-gec" data-kb="gec" title="Hareketi atla, sonucu göster">⏭ Geç</button></div>'
            + (K.teklif ? '<div class="kb-kutu kb-kart" id="kb-kart"><small>🙋 Bekleyenler seçsin: ekibe hangi güç?</small>' + K.teklif.map((k) => '<button type="button" data-kb="kart" data-k="' + k + '">' + KART[k][0] + '<span>' + KART[k][1] + '</span></button>').join('') + '</div>' : sandikVar(K) ? '<div class="kb-kutu kb-kart" id="kb-sandik"><small>🎁 Ekibin sandığı hazır!' + (s ? ' ' + esc(ilkAd(s.ad)) + ' açsın.' : '') + '</small><button type="button" data-kb="sandik">Sandığı aç<span>' + (K.sandik > 0 ? 'Devden kazanıldı' : SANDIK + ' altınla') + '</span></button></div>' : '')
            + '<div class="kb-dug"><button type="button" data-kb="nasil" title="Nasıl oynanır" aria-label="Nasıl oynanır">📜</button><button type="button" id="kb-yeni-btn" data-kb="yeni" title="Turu baştan başlat" aria-label="Turu baştan başlat">↺</button></div>';
        const zn = znOf(K), sb = sabKal(K), O = olayVar(K), G = st.gorev && !st.gorev.ok && GOREV[st.gorev.t] ? st.gorev : null; sayilar(); simdiYaz(s ? 'Sıradaki: ' + ilkAd(s.ad) + ' · ' + (zn >= 0 ? '🎯 Zayıf nokta ' + ZN[zn][1] + ' ' + ZN[zn][2] + ': +2 küp' : esikOf(ortalama(s)) + ' ve üstü 2 küp, 9–10 üç küp, X süper ok') + (sb != null ? ' · ⏳ ' + (sb <= 1 ? 'bu seri bitmezse takviye!' : sb + ' seri sonra takviye') : '') : 'Sırada kim var? Sporcu seç');
        const hz = el('kb-zn'); if (hz) hz.remove(); if (zn >= 0 || sb != null || O || G) { const q = document.createElement('div'); q.id = 'kb-zn'; q.className = 'kb-kutu kb-zn' + (sb != null && sb <= 1 ? ' acil' : ''); q.innerHTML = (zn >= 0 ? '<span><small>🎯 Zayıf nokta</small><b style="color:' + ['#ffd23f', '#ff5a5f', '#4aa8ff'][zn] + '">' + ZN[zn][1] + ' ' + ZN[zn][2] + '</b></span>' : '') + (sb != null && (sb <= 2 || !(O || G)) ? '<span><small>⏳ Takviye</small><b>' + sb + ' seri</b></span>' : '') + (O ? '<span title="' + esc(OLAY[O.t].y) + '"><small>' + OLAY[O.t].i + ' Sürpriz</small><b>' + OLAY[O.t].ad + (OLAY[O.t].h ? ' <i id="kb-ols" style="font-style:normal">' + O.n + '/' + OLAY[O.t].h + '</i>' : '') + '</b></span>' : '') + (G ? '<span><small>📜 Günün görevi</small><b>' + GOREV[G.t][0] + ' ' + G.y + '/' + G.n + '</b></span>' : ''); u.insertBefore(q, u.children[1] || null); }
        if (D && !_kilit) { const e = ekipListesi(st, s); D.esitle(K, s ? { ad: ilkAd(s.ad), r: renkOf(s) } : { ad: '', r: '#2fd3c6' }, e.tak, e.kf); }
        if (!_kilit) olayBirazdan(el('kb-sev') ? 1500 : 350);
    }
    const TABLO = [['X', '#ffd23f;color:#1b1730', 'SÜPER OK! 5 küp birden patlar'], ['9 – 10', '#ffd23f;color:#1b1730', '3 küp'], ['Senin seviyen +', '#e5383b', '2 küp'], ['Daha düşük', '#2c8be0', '1 küp'], ['M', '#4b4370', 'Duvara gider, ceza yok']];
    let _kuralSes = null;
    function nasilKapat() { const k = el('kb-nasil'); if (k) { k.remove(); olayBirazdan(250); } if (_kuralSes) { try { _kuralSes.pause(); } catch (e) { } _kuralSes = null; } }
    function nasilAc(sesli) {
        const sh = panel() && panel().querySelector('.kb-sahne'); if (!sh) return; nasilKapat();
        const d = document.createElement('div'); d.className = 'kb-nasil'; d.id = 'kb-nasil';
        d.innerHTML = '<div class="kb-nasil-ic"><h3>🟥 Küp Baskını</h3><p><b>Her ok kırmızı küp patlatır!</b> Ekip hep birlikte zindanı temizler.</p><div class="kb-tablo">' + TABLO.map((r) => '<div><b style="background:' + r[1] + '">' + r[0] + '</b>' + r[2] + '</div>').join('') + '</div><p>🔓 Oda temizlenince <b>kafesteki arkadaşlar kurtulur</b> ve ekibe katılır. Bekleyenler ekibe bir <b>güç</b> seçer.</p><p>⬆️ Her oda <b>1 seviye</b>. Seviye atladıkça mekân değişir, yeni canavarlar çıkar. Kalkanlı, golem ve ejderha birkaç vuruş ister; <b>süper ok</b> hepsini deler. Gelecek ders kaldığınız seviyeden sürer.</p><p>🎁 Her odada bir <b>sürpriz</b> var: kaptan, altın hırsızı, karanlık oda, yıldırım, yumurta, dev top. Ne çıkacağını kimse bilmez! Üstte <b>günün görevi</b> yazar, bitiren sınıf sandık kazanır.</p><p>👑 Her 4. seviyede bir <b>dev</b> gelir. Ekranda ne yazarsa bekleyenler hep birlikte yapar: <b>EĞİL, DON, ZIPLA!</b></p><button type="button" data-k="kapat">▶ Başlayalım</button></div>';
        sh.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-k]')) nasilKapat(); });
        if (sesli && !sessiz()) { try { _kuralSes = new Audio('/ses/kural/kup.mp3?v=1'); const q = _kuralSes.play(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }
    }
    function yeniSor() {
        const f = () => { const st = gun(); st.tur = 1; st.atan = {}; st.kup = {}; st.ozgur = []; yaz(A_GUN(), st); hud(); };
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Küp Baskını turu baştan başlasın mı?<br><small>Zindan, altın ve güçler silinmez.</small>', f, 'Baştan başla', 'Vazgeç'); else f();
    }
    // bekleyenlerin güç seçimi (Buldozer hemen gelir, kısa bir hareketle)
    function kartSec(k) {
        if (_kilit) return; const K = kal(), st = gun(), once = kopya(K), ev = kartUygula(K, k); if (!ev) return;
        if (ev.tip === 'kart') { yaz(A_KAL(), K); hud(); yaziGoster(KART[k][0].toLocaleUpperCase('tr-TR') + '!', '#ffd23f'); [660, 990].forEach((f, j) => setTimeout(() => ses(f, 0.25, 'triangle', f * 2), j * 90)); return; }
        const s = siradaki(); kurtar(st, ev, s); olayKur(K); yaz(A_GUN(), st); yaz(A_KAL(), K);
        oynat([ev], s ? ilkAd(s.ad) : '', s ? renkOf(s) : '#ffb703', false, () => { }, once, st);
    }
    function temaAdi(z) { return TEMAD[z % TEMAD.length]; }
    // olay listesini oynat (seri ya da buldozer); bitince kilit açılır
    function oynat(evler, ad, renk, turBitti, done, once, st) {
        let bitti = false; const bit = () => { if (bitti) return; bitti = true; if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } hud(); };
        const turYaz = () => { const K = kal(), sv = seviyeOf(K), f = sv - (st.bas || sv); yaziGoster(f > 0 ? 'BUGÜN ' + f + ' SEVİYE!' : 'HEP BİRLİKTE ' + K.altin + ' ALTIN!', '#ffd23f'); simdiYaz('Herkes attı! ' + (st.tur - 1) + '. tur tamam · Seviye ' + sv + ' · ' + temaAdi(K.zin) + ' · ' + K.altin + ' altın'); [523, 659, 784, 1047].forEach((f, j) => setTimeout(() => ses(f, 0.25, 'triangle', 0, 0.1), j * 110)); };
        if (!panel()) { bit(); return; }
        const heyecan = (e) => { if (e.kombo) { yaziGoster('🔗 KOMBO! +2 KÜP', '#b98cff'); [523, 784, 1047].forEach((f, j) => setTimeout(() => ses(f, 0.16, 'square', 0, 0.05), j * 70)); } else if (e.zay != null) { yaziGoster('🎯 ZAYIF NOKTA! +2 KÜP', ['#ffd23f', '#ff5a5f', '#4aa8ff'][e.zay]); ses(880, 0.25, 'triangle', 1760); } };
        const takviye = (l, k2) => { if (!l.tak) return 0; yaziGoster('⏳ TAKVİYE GELDİ! +' + l.tak + (l[0] && l[l.length - 1].odaS >= ODAS ? ' CAN' : ' KÜP'), '#ff6b78'); simdiYaz('Canavarlara yardım geldi! Odayı daha hızlı temizleyin.'); ses(110, 0.6, 'sawtooth', 55, 0.08); return 1700 / k2; };
        // 📜 görev bittiyse ödülü söyle
        const gorev = (l, k2) => { if (!l.gor) return 0; evlerGor = ''; yaziGoster('📜 GÖREV TAMAM! ' + l.gor, '#7dffb0'); simdiYaz('Günün görevi bitti! ' + l.gor); [523, 659, 784, 1047, 1319].forEach((f, j) => setTimeout(() => ses(f, 0.25, 'triangle', 0, 0.1), j * 90)); return 1800 / k2; };
        evlerGor = evler.gor || ''; olayKapat(); const okN = evler.filter((e) => e.v).length;
        _bitir = bit; _goster = once || null; _sevGos = once ? seviyeOf(once) : 0; sevKapat(); kilitle(true); sayilar(); hizUygula(); const hz = hizOku();
        const sonra = (e, son) => { if (!_goster || (!son && (e.oda != null || e.dev))) return; _goster.kal = e.kal; _goster.can = e.can; _goster.altin = e.altin; _goster.oda = e.odaS; _goster.zin = e.zinS; sayilar(); };
        if (!D) {
            const M = { guc: 'SÜPER OK!', cift: '3 KÜP!', iyi: '2 KÜP!', az: '1 KÜP!', iska: 'TIN! DUVARA', doz: 'BULDOZER!' }, MO = { kaptan: 'KAPTAN DÜŞTÜ!', hirsiz: '+30 ALTIN!', kacti: 'HIRSIZ KAÇTI!', karanlik: 'IŞIKLAR YANDI!', firtina: 'YILDIRIM!', dost: 'YAVRU EJDER ÇIKTI!', yavru: 'YAVRU YARDIM ETTİ!', zar: 'DEV TOP!', mancinik: 'DEV YAY!' };
            evler.forEach((e, j) => setTimeout(() => { if (bitti) return; sonra(e, 1); if (e.kombo || e.zay != null) { heyecan(e); return; } if (e.oda != null || e.dev) sevGoster(seviyeOf({ zin: e.zinS, oda: e.odaS }), !!e.dev, 1.3); yaziGoster(e.dev ? 'DEV KÜP YIKILDI!' : e.oda != null ? ((e.kurtulan || []).map((x) => x.ad).join(', ') || 'KAFES') + ' KURTULDU!' : e.tip === 'olay' ? MO[e.ol] : M[e.tip], '#ffd23f'); simdiYaz((ad && e.v ? ad + ' · ' : '') + (e.v ? (j + 1) + '. ok: ' + e.v + ' · ' : '') + e.vur + ' küp'); }, j * 1300 / hz));
            const g = (evler.length * 1300 + 300) / hz; if (turBitti) setTimeout(() => { if (!bitti) turYaz(); }, g); setTimeout(bit, g + (turBitti ? 1900 / Math.min(2, hz) : 0)); return;
        }
        D.oyna(evler, ad ? { ad: ad, r: renk } : null, {
            basla: (e, j) => { if (e.tip === 'olay') return; simdiYaz(e.tip === 'doz' ? 'Buldozer geliyor!' : ad + ' · ' + (j + 1) + '. ok: ' + e.v); if (e.tip !== 'doz' && j === okN - 1 && j > 0 && e.v && _goster && _goster.kal > 0 && _goster.kal <= 5) { yaziGoster('SON OK: ' + _goster.kal + ' KÜP KALDI!', '#ff9aa4'); [0, 380].forEach((t) => setTimeout(() => ses(70, 0.18, 'sine', 45, 0.22), t)); } },
            patla: (n) => { if (!_goster) return; _goster.kal = Math.max(0, _goster.kal - n); _goster.altin += n * (_goster.kart && _goster.kart.mik ? 2 : 1); sayilar(); },
            sonra: (e) => { const os = e.adim && el('kb-ols'); if (os) os.textContent = os.textContent.replace(/^\d+/, e.adim); sonra(e); heyecan(e); }, oda: (e) => sonra(e, 1), dev: (e) => sonra(e, 1), sev: sevGoster
        }).then(() => { if (bitti) return; const k2 = Math.min(2, hz), g0 = gorev(evler, k2); let tk = g0; if (evler.tak) { if (g0) { setTimeout(() => { if (!bitti) takviye(evler, k2); }, g0); tk = g0 + 1700 / k2; } else tk = takviye(evler, k2); } if (turBitti) { setTimeout(() => { if (!bitti) turYaz(); }, tk); setTimeout(bit, tk + 2100 / k2); } else if (tk) setTimeout(bit, tk); else bit(); }).catch((e) => { try { console.warn('kup', e); } catch (x) { } bit(); });
    }

    /* ================================================================ kabuk */
    let _ro = null, _olcZ = null;
    function kbSahneKur() {
        const p = panel(); if (!p) return; css();
        if (_bitir) { const b = _bitir; _bitir = null; b(); } // yarım kalan seri kilitli kalmasın
        if (D) { D.kapat(); D = null; } if (_ro) { _ro.disconnect(); _ro = null; } clearInterval(_olcZ); _kilit = false; _goster = null; _sid = null; _olGos = ''; olayKapat(); { const K = kal(), st = gun(); if (olayKur(K)) yaz(A_KAL(), K); if (!st.gorev && olayAcik()) { gorevKur(st, atabilenler().length); yaz(A_GUN(), st); } }
        const no = ++_kurNo;
        p.innerHTML = '<div class="kb-sahne"><div class="kb-ust" id="kb-ust"></div><div class="kb-yazi" id="kb-yazi" aria-live="polite"></div><div class="kb-simdi"><span id="kb-simdi"></span></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-kb]') : null; if (!b) return; const m = b.dataset.kb; if (m === 'nasil') nasilAc(true); else if (m === 'yeni') yeniSor(); else if (m === 'kart') kartSec(b.dataset.k); else if (m === 'hiz') hizSec(+b.dataset.h); else if (m === 'gec') gec(); else if (m === 'sandik') sandikDokun(); else if (m === 'harita') haritaAc(); else if (m === 'sinif') sinifSec(b.dataset.s); };
        hud(); const sh = p.querySelector('.kb-sahne');
        try { _ro = new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }); _ro.observe(sh); } catch (e) { }
        _olcZ = setInterval(alanOlc, 700); alanOlc();
        _sade = !webglVar();
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); } catch (e) { try { console.warn('kup 3B', e); } catch (x) { } D = null; _sade = true; return; } hizUygula(); alanOlc(); if (!_kilit) hud(); }).catch(() => { _sade = true; });
        try { const an = 'dag_km_kural_kup', b = bugun(), test = !!navigator.webdriver && !window.__kbTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); if (seviyeOf(kal()) === 1) nasilAc(false); }
            const st = gun(); if (!st.harita && !test) { st.harita = 1; yaz(A_GUN(), st); if (seviyeOf(kal()) > 1) haritaAc(); } } catch (e) { }
    }
    function kbGuncelle() { const p = panel(); if (!p) return; if (!p.querySelector('.kb-sahne')) return kbSahneKur(); if (_kilit) return; hud(); }
    function kbSeri(s, i, kaydedilecek, done) {
        nasilKapat(); if (_bitir) { const b = _bitir; if (D) D.sifirla(); b(); sevKapat(); } if (!s) { done(); return; } // sandık / buldozer sürerken gelen seri
        const st = gun(), K = kal(), key = kimlik(s), esik = esikOf(ortalama(s));
        K.n = Math.max(1, atabilenler().length || K.n || 1);
        const oklar = (kaydedilecek || []).map((k) => String(k && typeof k === 'object' ? k.puan : k).toUpperCase());
        olayKur(K); const once = JSON.parse(JSON.stringify(K)), evler = seriUygula(K, oklar, esik); olayKur(K);
        if (!st.gorev || st.gorev.ok) gorevKur(st, K.n); evler.gor = gorevIslet(st, K, evler, seviyeOf(K) - seviyeOf(once));
        { const R = sinifKayit(), c = R.l[sid()]; if (c && (c.uye || []).indexOf(key) === -1) { c.uye = (c.uye || []).concat(key).slice(-60); yaz(A_SIN(), R); } }
        if (st.ozgur.indexOf(key) === -1) st.ozgur.push(key);
        evler.forEach((e) => kurtar(st, e, s));
        st.atan[key] = st.tur; st.kup[key] = (st.kup[key] || 0) + evler.reduce((a, e) => a + (e.vur || 0), 0);
        const turBitti = herkesAtti(st); if (turBitti) { st.tur++; st.ozgur = []; }
        yaz(A_GUN(), st); yaz(A_KAL(), K);
        oynat(evler, ilkAd(s.ad), renkOf(s), turBitti, done, once, st);
    }
    const kopya = (x) => JSON.parse(JSON.stringify(x));
    function kbAnlik() { return { gun: kopya(gun()), kal: kopya(kal()) }; }
    function kbGeriYukle(x) { if (!x) return; sevKapat(); if (_bitir) { const b = _bitir; _bitir = null; b(); } if (x.gun) yaz(A_GUN(), x.gun); if (x.kal) yaz(A_KAL(), x.kal); kilitle(false); sevKapat(); if (D) D.sifirla(); hud(); }

    window.kbSahneKur = kbSahneKur; window.kbGuncelle = kbGuncelle; window.kbSeri = kbSeri; window.kbAnlik = kbAnlik; window.kbGeriYukle = kbGeriYukle;
    window.kbSporcu = (g, ad) => (gun().kup[g + '|' + ad] || 0);
    window._kbIc = { OLAY, GOREV, olayKur, olayVar, gorevKur, gorevIslet, olayGoster, sinifSifirla: () => { _sid = null; }, ZN, znOf, sabOf, sabKal, seriUygula, sinifBul, sinifSec, sinifKayit, siniflar, sinifAd, A_GUN, A_KAL, A_SIN, sid, TEMAD, DEVAD, SEV, KART, ODAS, MEKAD, mekNo, mekAdi, ZIRH, ESYA, SANDIK, sandikAc, sandikVar, sandikDokun, haritaAc, seviyeOf, sevBilgi, cinsOf, sevGoster, esikOf, tipOf, hasarOf, odaCan, devCan, yeniZindan, okUygula, kartUygula, gun, kal, kartSec, durum: () => ({ kilit: _kilit, uc: !!D, sade: _sade, d: D ? D.durum() : null }), hizSec, hizOku, gec };
})();
