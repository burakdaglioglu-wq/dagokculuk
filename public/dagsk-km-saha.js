/* ================================================================================================
   🏹 YARIŞMA SAHASI — Oyunlar teması 'saha' (2026-12-19, v582). Kullanıcı: "bir yarışma oyunu yapsak… gerçek 3D'li sporcular, 3D'li oyun
   alanı çim, kapalı alan, metrelerde belirlensin, çocukların attığı oklar animasyonla ilerlesin, hızı belirleyelim" → taslak → "kasmasın ama yap".
   KURAL: gerçek yarışma. Seri girilince sporcunun okları girilen puanın halkasına uçar; puanlar toplanır (X = 10, M = 0).
     Yarış 1/2/3/5 tur. Kazanan YALNIZ herkes bütün turlarını attıktan sonra açıklanır (v523 adil bitiş kuralı) ya da koç 🏁 Bitir der.
     Eşit toplam = aynı sıra. Turunu bitiren fazladan atarsa oku uçar, toplama eklenmez.
   SAHA AYARI (kalıcı 'dag_km_sh_ayar'): çim / salon, 10–70 m, ok hızı m/sn, tur sayısı. Yalnız tur sayısı sonucu etkiler.
   DURUM: 'dag_km_saha_<konum>' {tarih, tur, seri:{kimlik:[[puan…]…]}, bitti} (12 saat kuralı). Seri animasyondan ÖNCE yazılır.
   AKICILIK: ekranda en çok 5 hat (sıradakinin grubu); gövdeler birleşik ağ, saplı oklar tek InstancedMesh; boşta ~30 kare;
     kare hızı düşerse kalite kendiliğinden iner (çözünürlük → gölge → çimen).
   v586 (kullanıcı: "attığı oklar doğru gitmiyor… sanki gerçek yarışmadaymış gibi… gerçek saniye olsun saha içerisinde"):
     OK YERİ: okun UCU (arkası değil) girilen halkaya saplanır, eğim hesaba katılır (sapEk); puan hedefe dokunarak girildiyse tam o yere.
     SAAT: ⏱ gerçek yarışma saati (10 sn hazırlık, sonra 60–180 sn; 2 / 1 / 3 düdük). Salondaki panolarda da yazar. Puanı etkilemez.
     AKIŞ: açılış çekimi, 1. ok gerçek sürede, son ok ağır çekim; "liderlik için 8", yeni lider, hepsi sarı, son tur, kürsü; seyirci + spiker (/ses/saha).
   v589 (kullanıcı seçti: eleme maçı + rüzgâr/hava/gece + kişisel/kulüp rekoru):
     ELEME (⚙ Saha › Yarışma türü): olimpik set usulü, maçlar AYNI ANDA oynanır; her çocuğun serisi kendi maçının setine yazılır.
       Set kazanan 2, berabere 1–1, 6'ya ilk ulaşan turu geçer; 5–5'te ALTIN OK (tek ok, X > 10, eşitse merkeze yakın, o da yoksa yeniden).
       Set, İKİ taraf da atınca kapanır (v523 adil bitiş). Bugün puan yarışı varsa ona göre tohumlanır (1–8, 4–5…), yoksa kura. Yarı finalden sonra bronz maçı.
     HAVA + RÜZGÂR: güneşli / akşam / gece (projektör) / yağmur; rüzgâr bayrakları dalgalandırır, çimeni yatırır, oku yolda kaydırır. Ok yine girilen yere iner.
     REKOR ('dag_km_sh_rekor', kalıcı): mesafe + ok sayısı başına kişisel en iyi seri ve kulüp rekoru (bu cihazda). İlk seri sessizce rekor olur.
   v590 (kullanıcı: "takım oyunu da ekleyelim 2'şer 3'er" → takım ELEMESİ, takımlar ELLE):
     ⚙ Saha › Yarışma türü › Takım eleme; 👥 Takımlar penceresi (önce çocuk, sonra takım). Takım seti = üyelerin serilerinin toplamı (boy kadar seri),
       set 2 / 1–1, 5'e ilk ulaşan geçer, 4–4 → her üye tek ok (toplam; eşitse en yakın ok). Eksik takımda bir üye iki kez atabilir.
       3'er takımda sahada 6 hat (NH). Durum st.tk {boy, uye, E}; eşleşme kura.
   v591 (kullanıcı: "oyun içinde oyun olsun… takımca, kuralı ben koyayım… hedefe ulaşılamazsa hedefler sallanıp düşsün / rüzgâr götürsün…
     karakterleri özelleştirelim: şapka, kolluk, parmaklık… yaylar klasik yay, çekişler gerçeğe yakın"):
     SAHA OYUNU (⚙ Saha › Yarışma türü › Saha oyunu → 🎲 Oyun): hedef sayı / renk avı / tam sayı (geçen patlar) / zincir (eşik altı ok can götürür) / kural kartı.
       Hep birlikte ya da 2–4 takım (dengeli dağılır, çocuğa dokununca takım değişir). Herkes aynı sayıda seri; durum yalnız st.oy.log'dan. Takım hedefi kişi sayısına göre.
       Bitince başaranın hedefi zıplar, başaramayanınki sallanıp devrilir (rüzgârlı çimde uçup gider). Zincirde can biterse hemen devrilir; eşik altı ok hedefi sallar.
     HEDEF GÖSTERİSİ: ayaklar tek ağ; oynayan hat o an ayrı gruba alınır, saplı oklar hedefle birlikte gider (çizim yalnız gösteride artar).
     OKÇU GÖRÜNÜMÜ (⚙ Saha › 🧢): şapka, saç + renk, ten, forma, kolluk, parmaklık, göğüslük ('dag_km_sh_gorunum', bu cihazda). Bileşim önbellekte, yine tek ağ.
     v594 ("kişiselleştirmeler berbat, çizdiğin karakterler kötü"): ÇİZGİ FİLM okçu (3 taslaktan A seçildi) — büyük baş, iri gözler, toon gölge + kalın kenar çizgisi (ters yüz), yuvarlak gölge; yüz gövdeyle tek ağda (çizgi drawRange ile yalnız gövdede).
     Görünüm paneli resimli: forma (8 iki renkli takım), şapka/saç/gözlük ikonlu kutular, saç rengi + ten daireleri, 🎲 Karışık. Bütçe: test 236 üçgen < 160 bin, çizim < 130.
     v595 ("içerik özelliklerini daha iyi yapalım"): sekmeli panel (Giysi/Yüz/Yay/Ödüller), aksesuar + alt + desen + ayakkabı, göz/ağız/yüz boyası, atış sonrası ifade, yay süsü + tüy + ok izi, kazanılan ödüller (dag_km_sh_odul, geri al uyumlu). Test 242.
     v596: yeni alanlar (TEMA / ZEMIN / DAG / AGAC / temaEk: karlı dağ + yağan kar, çöl, kale avlusu, uzay) ve özel hedefler (ozelKur / ozelVur / ozelKare: balon, dönen, canavar, elma, karışık; yalnız görsel). Test 243.
     v597: sevinç hareketleri (sevEl: kollar havada / yayı kaldır / alkış / dans / zıpla), maskot (petG / petPoz: kedi, köpek, tavşan, kartal; X-10 zıplar, ıskada siner), çizgi film seyirci (G_SEY / G_SEY_K), kürsüde görünüm (kutlaAc gr). Test 244.
     v598: rozet duvarı (ROZET 12, rozAcikL; sayaçlar x3 / temiz / rek / gkaz) + turnuva yolu (YOL 6 durak, galibiyetle; yolDurak), 🏆 sekmesinde; yeni rozet / durak bildirimi. Test 245.
     KLASİK YAY: olimpik gövde (sporcu renginde), yassı karbon kollar uçta kıvrık (recurve), ip kıvrımın karnından geçer; kabza, ok rafı, klikır, nişangâh,
       uzun + yan stabilizeler. Atış: kaldır → çek (dirsek yükselir) → çeneye otur, nişan, klikır → bırak: el ense boyunca geri, yay ileri devrilir, kollar + ip titrer.
   v592 (kullanıcı: "son ok puanı üçle çarpılacak, iki ile çarpılacak gibi… ikonlarla olsun… bireysel yarışmalarda da"):
     ⚡ GÜÇLER (⚙ Saha › ⚡ Güçler, 🎲 Oyun penceresinde de): 🔥 son ok ×3, ⚡ son ok ×2, 🚀 ilk ok ×2, 🎁 sürpriz ok ×3, 💎 X ×3, ⭐ sarıya +5,
       🛡️ ıska kalkanı (ilk ıska 5), 🌟 ateş serisi +10 (hepsi kırmızı+), 🏁 son seri ×2. "Hepsi her seride" ya da "her seriye bir güç (çekiliş)".
       Toplam puan yarışında ve saha oyunlarında (hedef / kart / tam) sayılır; eleme + takım elemesinde yok, rekor güçsüz puandır.
       Yarış başlayınca güçler dondurulur (st.gc / O.cfg.gc). Kutucuklarda ikon; büyüyen ok "30 · 10 ×3 🔥" diye çıkar.
   KABUK (Küp Baskını ile aynı): shSahneKur · shGuncelle · shSeri(s, i, kaydedilecek, done) · shAnlik · shGeriYukle · shSporcu.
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
    const panel = () => el('km-oyun-panel-saha');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const i = Math.max(0, liste().findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('saha', i) : ['#ff7a1a', '#39c2e8', '#f4d03a', '#7ddc3a', '#ff5d8f'][i % 5]; };
    function siradaki() { try { const s = liste()[_kmOyunAktifIndex]; return s && atabilenler().indexOf(s) !== -1 ? s : null; } catch (e) { return null; } }
    const kopya = (x) => JSON.parse(JSON.stringify(x));

    /* ================================================================ kurallar (saf) */
    const YUZ = { 10: 40, 18: 60, 20: 60, 30: 80, 50: 122, 70: 122 }, HIZLAR = [30, 45, 60, 90], TURLAR = [1, 2, 3, 5], GRUP = 5;
    const norm = (v) => { v = String(v == null ? '' : v).trim().toUpperCase(); if (v === 'X') return 'X'; const n = Math.round(+v); return v === 'M' || !(n > 0) ? 'M' : String(Math.min(10, n)); };
    const degerOf = (v) => (v === 'X' ? 10 : v === 'M' ? 0 : +v || 0);
    const serileri = (st, k) => (st.seri[k] || []).slice(0, st.tur);
    const toplamOf = (st, k) => serileri(st, k).reduce((a, s, i) => a + seriPuan(st, k, i, s), 0);
    const atanTur = (st, k) => serileri(st, k).length;
    // sıra: toplam puan; eşitler aynı sırada
    function siralama(st, kim) { const l = kim.map((k) => ({ k: k, top: toplamOf(st, k), tur: atanTur(st, k) })); l.forEach((x) => { x.yer = 1 + l.filter((y) => y.top > x.top).length; }); return l.map((x, i) => [x, i]).sort((a, b) => b[0].top - a[0].top || b[0].tur - a[0].tur || a[1] - b[1]).map((a) => a[0]); }
    // adil karşılaştırma: herkesin ilk t turu (t = bu sporcunun turu). Liderliği tek başına almak için gereken puan; rakip yoksa null
    function liderlikGerek(st, key, kim) { const t = atanTur(st, key), top = (k) => serileri(st, k).slice(0, t).reduce((a, s, i) => a + seriPuan(st, k, i, s), 0), d = kim.filter((k) => k !== key && atanTur(st, k)); return d.length ? Math.max.apply(null, d.map(top)) - top(key) + 1 : null; }
    const SURELER = [60, 90, 120, 180], HAZIRLIK = 10, saatYazi = (n) => Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
    // saatin durumu yalnız gerçek zamandan hesaplanır (kare hızı, sekme gecikmesi etkilemez)
    function saatDurum(s, simdi) { if (!s) return { f: 'bos' }; const g = (simdi - s.bas) / 1000; return g < HAZIRLIK ? { f: 'hazir', n: Math.ceil(HAZIRLIK - g) } : g < HAZIRLIK + s.sn ? { f: s.sn - (g - HAZIRLIK) <= 30 ? 'son' : 'at', n: Math.ceil(HAZIRLIK + s.sn - g) } : { f: 'bitti', n: 0 }; }
    const enAzTur = (st, kim) => (kim.length ? Math.min.apply(null, kim.map((k) => atanTur(st, k))) : 0);
    /* ---- 🥊 eleme (v589): olimpik set usulü */
    const setTop = (l) => (l || []).reduce((b, v) => b + degerOf(v), 0), altinDeg = (v) => (v === 'X' ? 10.5 : degerOf(v));
    // maçın durumu yalnız kayıtlı serilerden hesaplanır. m: {a, b, sa:[[ok…]…], sb, ua:[merkeze uzaklık], ub, ver:'a'|'b' (gelmedi)}
    function macDurum(m, H) {
        H = H || 6; const r = { pa: 0, pb: 0, sets: [], so: false, kaz: null, kay: null, n: 0 }; if (!m.a || !m.b) { r.kaz = m.a || m.b || null; r.bay = true; return r; }
        if (m.ver) { r.kaz = m.ver === 'a' ? m.b : m.a; r.kay = m[m.ver]; r.verdi = true; return r; }
        const A = m.sa || [], B = m.sb || [];
        for (let i = 0; i < Math.min(A.length, B.length); i++) {
            r.n = i + 1;
            if (!r.so) { const ta = setTop(A[i]), tb = setTop(B[i]); r.sets.push([ta, tb]); if (ta > tb) r.pa += 2; else if (tb > ta) r.pb += 2; else { r.pa++; r.pb++; } if (r.pa >= H || r.pb >= H) { r.kaz = r.pa > r.pb ? m.a : m.b; break; } if (r.pa === H - 1 && r.pb === H - 1) r.so = true; }
            else { const va = A[i].reduce((q, v) => q + altinDeg(v), 0), vb = B[i].reduce((q, v) => q + altinDeg(v), 0); r.sets.push([setTop(A[i]), setTop(B[i]), 1]); let k = va > vb ? 'a' : vb > va ? 'b' : null; if (!k) { const da = (m.ua || [])[i], db = (m.ub || [])[i]; if (da != null && db != null && Math.abs(da - db) > 0.01) k = da < db ? 'a' : 'b'; } if (k) { r.kaz = m[k]; r.altin = k; if (k === 'a') r.pa++; else r.pb++; break; } }
        }
        if (r.kaz) r.kay = r.kaz === m.a ? m.b : m.a; return r;
    }
    // tohum sırası: 1–8, 4–5, 2–7, 3–6 … (en iyiler finalden önce karşılaşmaz; boş tohum = bay)
    function tohumSira(P) { let l = [1]; while (l.length < P) { const n = l.length * 2 + 1; l = l.reduce((a, x) => a.concat([x, n - x]), []); } return l; }
    function elemeKur(kisi) { let P = 2; while (P < kisi.length) P *= 2; const s = tohumSira(P), t = []; for (let i = 0; i < P; i += 2) t.push({ a: kisi[s[i] - 1] || null, b: kisi[s[i + 1] - 1] || null, sa: [], sb: [] }); return [t]; }
    // tur bitince kazananlar eşleşir; yarı finalden sonra final + bronz maçı. Final bitince bitti.
    function elemeIlerle(E, dur) {
        dur = dur || macDurum;
        for (let g = 0; g < 8 && !E.bitti; g++) {
            const t = E.tur[E.tur.length - 1]; if (t.some((m) => !dur(m).kaz)) return E; const ana = t.filter((m) => !m.bronz);
            if (ana.length <= 1) { E.bitti = true; return E; }
            const y = []; for (let i = 0; i < ana.length; i += 2) y.push({ a: dur(ana[i]).kaz, b: ana[i + 1] ? dur(ana[i + 1]).kaz : null, sa: [], sb: [] });
            if (ana.length === 2) { const l1 = dur(ana[0]).kay, l2 = dur(ana[1]).kay; if (l1 || l2) y.push({ a: l1 || l2, b: l1 && l2 ? l2 : null, sa: [], sb: [], bronz: true }); }
            E.tur.push(y);
        }
        return E;
    }
    const macOf = (E, k) => (E.tur[E.tur.length - 1] || []).find((m) => m.a === k || m.b === k) || null;
    const turAd = (t) => { const c = t.filter((m) => !m.bronz).length; return c === 1 ? 'FİNAL' : c === 2 ? 'YARI FİNAL' : c === 4 ? 'ÇEYREK FİNAL' : 'SON ' + c * 2; };
    const macAd = (E, m) => (m.bronz ? 'BRONZ MAÇI' : turAd(E.tur[E.tur.length - 1]));
    // kürsü: 1 final kazananı, 2 finalist, 3 bronz kazananı
    function elemeKursu(E, dur) { dur = dur || macDurum; const t = E.tur[E.tur.length - 1] || [], f = t.find((m) => !m.bronz), b = t.find((m) => m.bronz), l = []; if (f) { const d = dur(f); if (d.kaz) l.push({ k: d.kaz, yer: 1 }); if (d.kay) l.push({ k: d.kay, yer: 2 }); } if (b) { const d = dur(b); if (d.kaz) l.push({ k: d.kaz, yer: 3 }); } return l; }
    /* ---- 👥 takım elemesi (v590): 2'şer / 3'er, takımlar elle. Takım seti = üyelerin serileri (boy kadar seri); set 2 / 1–1, 5'e ilk ulaşan; 4–4 → her üye tek ok */
    const TK_AD = ['Kartallar', 'Kurtlar', 'Aslanlar', 'Şahinler', 'Kaplanlar', 'Panterler', 'Ayılar', 'Tilkiler', 'Atmacalar', 'Boğalar', 'Yunuslar', 'Ejderler'], TK_RENK = ['#ff7a1a', '#39c2e8', '#f4d03a', '#7ddc3a', '#ff5d8f', '#a78bfa', '#f87171', '#2dd4bf', '#e5e7eb', '#fb923c', '#60a5fa', '#facc15'], TK_H = 5;
    // m.ta / m.tb: setler, her set [{k: sporcu, o: oklar, u: altın okta merkeze uzaklık}]. Yalnız TAMAMLANAN setler (boy kadar seri) sayılır.
    function takimSanal(m, boy) {
        const tam = (l) => (l || []).filter((q) => q.length >= boy), A = tam(m.ta), B = tam(m.tb), v = { a: m.a, b: m.b, sa: [], sb: [], ua: [], ub: [], ver: m.ver };
        for (let i = 0; i < Math.max(A.length, B.length); i++) { const so = macDurum(v, TK_H).so, cv = (q) => (so ? q.map((e) => e.o[0]) : [].concat.apply([], q.map((e) => e.o))), dz = (q) => { const l = q.map((e) => e.u).filter((x) => x != null); return so && l.length === q.length ? Math.min.apply(null, l) : null; };
            if (A[i]) { v.sa.push(cv(A[i])); v.ua[i] = dz(A[i]); } if (B[i]) { v.sb.push(cv(B[i])); v.ub[i] = dz(B[i]); } }
        return v;
    }
    const takimDur = (boy) => (m) => macDurum(takimSanal(m, boy), TK_H), tkOf = (key) => { const n = +String(key).slice(1); return { no: n, ad: TK_AD[n - 1] || 'Takım', r: TK_RENK[n - 1] || '#fff' }; };
    /* ---- 🎲 saha oyunları (v591): kuralı koç koyar; takımca (ya da hep birlikte) kendi hedefine. Durum yalnız kayıttan (O.log) hesaplanır. */
    const OYUNLAR = [
        { id: 'hedef', ad: 'Hedef sayı', ik: '🎯', kisa: 'Takımın toplamı hedef sayıya ulaşsın.' },
        { id: 'renk', ad: 'Renk avı', ik: '🎨', kisa: 'Yalnız seçilen renge giren oklar sayılır.' },
        { id: 'tam', ad: 'Tam sayı', ik: '💥', kisa: 'Toplam hedefi TAM tutmalı; geçen seri patlar.' },
        { id: 'zincir', ad: 'Zincir', ik: '⛓️', kisa: 'Eşiğin altındaki her ok bir can götürür.' },
        { id: 'kart', ad: 'Kural kartı', ik: '🃏', kisa: 'Her seriden önce kart çekilir, puanı kart belirler.' }
    ];
    const RENKLER = [['sari', 'Sarı', '#ffd91f'], ['kirmizi', 'Kırmızı', '#e8392f'], ['mavi', 'Mavi', '#2fa4dd'], ['siyah', 'Siyah', '#3a3d42'], ['beyaz', 'Beyaz', '#f4f4f4']], ESIKLER = [[1, 'Iska yok'], [5, 'Mavi ve üstü'], [7, 'Kırmızı ve üstü']], CANLAR = [3, 5, 7];
    const renkVar = (v) => { if (v === 'M') return ''; const d = degerOf(v); return d >= 9 ? 'sari' : d >= 7 ? 'kirmizi' : d >= 5 ? 'mavi' : d >= 3 ? 'siyah' : 'beyaz'; }, renkAd = (r) => (RENKLER.find((x) => x[0] === r) || ['', r])[1];
    const topOf = (o) => o.reduce((a, v) => a + degerOf(v), 0);
    const KARTLAR = [
        { ad: 'Normal seri', f: topOf },
        { ad: 'Sarılar iki kat', f: (o) => o.reduce((a, v) => a + degerOf(v) * (degerOf(v) >= 9 ? 2 : 1), 0) },
        { ad: 'Yalnız kırmızı ve sarı sayılır', f: (o) => o.reduce((a, v) => a + (degerOf(v) >= 7 ? degerOf(v) : 0), 0) },
        { ad: 'Iska eksi 5', f: (o) => o.reduce((a, v) => a + (v === 'M' ? -5 : degerOf(v)), 0) },
        { ad: 'En düşük ok üç kat', f: (o) => topOf(o) + (o.length ? 2 * Math.min.apply(null, o.map(degerOf)) : 0) },
        { ad: 'X 20 sayılır', f: (o) => o.reduce((a, v) => a + (v === 'X' ? 20 : degerOf(v)), 0) },
        { ad: 'Hepsi aynı renk: +15', f: (o) => topOf(o) + (o.length > 1 && renkVar(o[0]) && o.every((v) => renkVar(v) === renkVar(o[0])) ? 15 : 0) },
        { ad: 'Tek sayılar iki kat', f: (o) => o.reduce((a, v) => a + degerOf(v) * (v !== 'X' && degerOf(v) % 2 ? 2 : 1), 0) },
        { ad: 'Mavi şanslı: mavi ok 15', f: (o) => o.reduce((a, v) => a + (renkVar(v) === 'mavi' ? 15 : degerOf(v)), 0) }
    ];
    // tohumdan sayı: takımın i. serisinin kartı / rengi önceden bellidir (sıradaki çocuğa atmadan söylenir)
    const tohum = (sd, t, i, n) => { let h = ((sd >>> 0) ^ Math.imul(t, 7919) ^ Math.imul(i + 1, 104729)) >>> 0; h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; h = Math.imul(h ^ (h >>> 13), 3266489909) >>> 0; return ((h ^ (h >>> 16)) >>> 0) % n; };
    /* ---- ⚡ güçler (v592): her seride puanı büyüten ikonlu kurallar. G: {l:[id], m:'hep'|'kura', sd} */
    const GUCLER = [
        { id: 'son3', ik: '🔥', ad: 'Son ok ×3', kisa: 'Serinin son oku üç kat sayılır.' },
        { id: 'son2', ik: '⚡', ad: 'Son ok ×2', kisa: 'Serinin son oku iki kat sayılır.' },
        { id: 'ilk2', ik: '🚀', ad: 'İlk ok ×2', kisa: 'Serinin ilk oku iki kat sayılır.' },
        { id: 'sans', ik: '🎁', ad: 'Sürpriz ok ×3', kisa: 'Bir ok gizlice üç kat; hangisi, ok saplanınca belli olur.' },
        { id: 'x3', ik: '💎', ad: 'X ×3', kisa: 'Tam ortaya (X) giren ok 30 sayılır.' },
        { id: 'sari', ik: '⭐', ad: 'Sarıya +5', kisa: 'Sarıya (9–10) giren her oka 5 ekstra.' },
        { id: 'kalkan', ik: '🛡️', ad: 'Iska kalkanı', kisa: 'Serinin ilk ıskası 5 sayılır.' },
        { id: 'ates', ik: '🌟', ad: 'Ateş serisi +10', kisa: 'Serinin bütün okları kırmızı ve üstüyse 10 ekstra.' },
        { id: 'final', ik: '🏁', ad: 'Son seri ×2', kisa: 'Son serinin bütün puanı iki kat.' }
    ];
    const gucIdOk = (l) => (Array.isArray(l) ? l : []).filter((x, i, a) => GUCLER.some((g) => g.id === x) && a.indexOf(x) === i), gucOf = (id) => GUCLER.find((g) => g.id === id);
    const kHash = (k) => { let h = 2166136261; k = String(k); for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619); return (h >>> 0) % 100003; };
    // x: {k: kimlik, i: kaçıncı seri (0'dan), son: son seri mi}. Çekilişte 🏁 çekilmez, son seride hep geçerli.
    function gucAktif(G, x) { if (!G || !G.l || !G.l.length) return []; const ana = G.l.filter((id) => id !== 'final'), l = G.m === 'kura' && ana.length > 1 ? [ana[tohum(G.sd, kHash(x.k), x.i, ana.length)]] : ana; return x.son && G.l.indexOf('final') >= 0 ? l.concat(['final']) : l; }
    // o: gelen oklar (yarım olabilir), n: serinin TAM ok sayısı. p: okların güçlü puanı, m: çarpan, e: ok ikonları, ik: boş kutu ikonları (sürpriz gizli)
    function gucSeri(o, G, x, n) {
        n = Math.max(n || 0, o.length); const a = gucAktif(G, x), v = (id) => a.indexOf(id) >= 0, ik = [], r = { a, p: [], m: [], e: [], ik, ek: 0, fin: v('final') ? 2 : 1, sans: -1, top: 0 };
        for (let i = 0; i < n; i++) ik[i] = (i === 0 && v('ilk2') ? '🚀' : '') + (i === n - 1 && v('son2') ? '⚡' : '') + (i === n - 1 && v('son3') ? '🔥' : '');
        if (v('sans') && n) r.sans = tohum(G.sd + 7, kHash(x.k), x.i, n); let kal = v('kalkan'), ham = 0;
        o.forEach((t, i) => { let d = degerOf(t), m = 1, e = ''; if (kal && t === 'M') { d = 5; kal = false; e += '🛡️'; }
            if (i === 0 && v('ilk2')) { m *= 2; e += '🚀'; } if (i === n - 1 && v('son2')) { m *= 2; e += '⚡'; } if (i === n - 1 && v('son3')) { m *= 3; e += '🔥'; }
            if (t === 'X' && v('x3')) { m *= 3; e += '💎'; } if (i === r.sans) { m *= 3; e += '🎁'; }
            const p = d * m + (v('sari') && degerOf(t) >= 9 ? 5 : 0); if (v('sari') && degerOf(t) >= 9) e += '⭐'; r.p.push(p); r.m.push(m); r.e.push(e); ham += p; });
        if (v('ates') && o.length === n && n > 1 && o.every((t) => degerOf(t) >= 7)) r.ek = 10;
        r.top = (ham + r.ek) * r.fin; return r;
    }
    function oyunKart(O, t, i) { const c = O.cfg; if (c.id === 'kart') { let p = -1; for (let q = 0; q <= i; q++) { let k = tohum(O.sd, t, q, KARTLAR.length); if (k === p) k = (k + 1) % KARTLAR.length; p = k; } return p; } /* art arda aynı kart gelmez */ if (c.id === 'renk') return c.renk === 'karisik' ? RENKLER[tohum(O.sd + 1, t, i, 4)][0] : c.renk; return null; }
    // önerilen hedef: seri başı 3 ok varsayılır (ortalama takım boyu × seri sayısı)
    function oyunOneri(c, ort) { const ok = 3 * c.tur * Math.max(1, ort) * (c.gc && c.gc.l.length && c.id !== 'renk' && c.id !== 'zincir' ? 1.3 : 1), r = (x, b) => Math.max(b, Math.round(x / b) * b);
        return c.id === 'renk' ? Math.max(1, Math.round(ok * ({ sari: 0.25, kirmizi: 0.3, mavi: 0.25, siyah: 0.12, beyaz: 0.08, karisik: 0.2 }[c.renk] || 0.2))) : c.id === 'tam' ? r(5.5 * ok, 5) : c.id === 'kart' ? r(7 * ok, 10) : r(6.5 * ok, 10); }
    // O: {cfg:{id, H, tk, tur, renk, esik, can}, uye:{kimlik: takımNo}, log:[{k, t, o, c}], sd, bitti}. at: bugün atabilenler (kimlik)
    function oyunDurum(O, at) {
        const c = O.cfg, ks = {}, l = []; for (let i = 1; i <= c.tk; i++) { const uy = at.filter((k) => O.uye[k] === i); l.push({ no: i, ad: c.tk === 1 ? 'Sınıf' : TK_AD[i - 1], r: c.tk === 1 ? '#ff7a1a' : TK_RENK[i - 1], uye: uy, top: 0, sayi: 0, can: c.can, seri: 0, patla: 0, tamam: false, dustu: false }); }
        const dolu = l.filter((T) => T.uye.length), ort = dolu.length ? dolu.reduce((a, T) => a + T.uye.length, 0) / dolu.length : 1, H = c.H != null ? c.H : oyunOneri(c, ort);
        l.forEach((T) => { T.H = c.tk === 1 || c.id === 'zincir' ? H : Math.max(1, Math.round(H * T.uye.length / ort)); });
        (O.log || []).forEach((e) => { const T = l[e.t - 1]; if (!T) return; T.seri++; const si = ks[e.k] || 0; ks[e.k] = si + 1; const o = e.o || [], dl = oyunGucEk(O, e, si);
            if (c.id === 'hedef') T.top += topOf(o) + dl;
            else if (c.id === 'kart') T.top = Math.max(0, T.top + (KARTLAR[e.c] || KARTLAR[0]).f(o) + dl);
            else if (c.id === 'renk') { T.sayi += o.filter((v) => renkVar(v) === e.c).length; T.top += topOf(o); }
            else if (c.id === 'tam') { const n = T.top + topOf(o) + dl; if (n > T.H) T.patla++; else T.top = n; if (T.top === T.H) T.tamam = true; }
            else if (c.id === 'zincir') { o.forEach((v) => { if (degerOf(v) < c.esik && T.can > 0) T.can--; }); T.top += topOf(o); if (!T.can) T.dustu = true; } });
        l.forEach((T) => { T.deger = c.id === 'renk' ? T.sayi : T.top; if (c.id !== 'tam' && c.id !== 'zincir') T.tamam = T.deger >= T.H; T.erken = (c.id === 'tam' && T.tamam) || T.dustu; T.bitti = T.erken || T.uye.every((k) => (ks[k] || 0) >= c.tur); T.basari = c.id === 'zincir' ? !T.dustu : T.tamam; });
        const tk = l.filter((T) => T.uye.length); return { H, ort, takimlar: tk, ks, bitti: !!O.bitti || (tk.length > 0 && tk.every((T) => T.bitti)) };
    }
    // oyunda güç: yalnız hedef / kart / tam (renk avı ve zincirde puan değil sayı / can sayılır)
    const oyunGucG = (O) => { const c = O.cfg; return c.gc && c.gc.l.length && (c.id === 'hedef' || c.id === 'kart' || c.id === 'tam') ? { l: c.gc.l, m: c.gc.m, sd: O.sd } : null; };
    function oyunGucEk(O, e, si) { const G = oyunGucG(O); if (!G) return 0; const o = e.o || []; return gucSeri(o, G, { k: e.k, i: si, son: si === O.cfg.tur - 1 }, e.n || o.length).top - topOf(o); }
    // sporcunun oyundaki durumu: at / tamam (serileri bitti) / erken (takımı bitirdi ya da düştü) / bitti / yok
    function oyunBilgi(O, D, k) { const T = D.takimlar.find((x) => x.no === O.uye[k]); if (!T) return { f: 'yok' }; if (D.bitti) return { f: 'bitti', T }; if (T.erken) return { f: 'erken', T }; const n = D.ks[k] || 0; if (n >= O.cfg.tur) return { f: 'tamam', T }; return { f: 'at', T, seri: n + 1, c: oyunKart(O, T.no, T.seri) }; }
    /* ---- 🏅 rekor (v589): mesafe + ok sayısı başına en iyi seri */
    const rekAn = (m, n) => m + '|' + n;
    function rekorBak(R, key, m, oklar) { if (oklar.length < 3) return null; const a = rekAn(m, oklar.length), p = setTop(oklar), ki = ((R.k || {})[key] || {})[a], ku = (R.u || {})[a]; return { a, p, kisisel: ki != null && p > ki, kulup: ku != null && p > ku.p, eski: ki, ku: ku ? ku.p : null }; }
    function rekorYaz(R, key, ad, m, oklar) { const r = rekorBak(R, key, m, oklar); if (!r) return null; R.k = R.k || {}; R.u = R.u || {}; const k = (R.k[key] = R.k[key] || {}); if (k[r.a] == null || r.p > k[r.a]) k[r.a] = r.p; const u = R.u[r.a]; if (!u || r.p > u.p) R.u[r.a] = { p: r.p, k: key, ad: ad, t: bugun() }; return r; }

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_saha_' + konum(), A_AYAR = 'dag_km_sh_ayar';
    const oku = (a) => { try { return JSON.parse(localStorage.getItem(a) || 'null'); } catch (e) { return null; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    const HAVA = [['gunes', 'Güneşli'], ['aksam', 'Akşam'], ['gece', 'Gece'], ['yagmur', 'Yağmurlu']], RUZ = [[0, 'Yok'], [1, 'Hafif'], [2, 'Sert']];
    // v596: yeni alanlar (açık hava teması) + özel hedefler (yalnız görsel; puan hep girilen halka)
    const ALANLAR = [['cim', '🌳 Çim saha'], ['salon', '🏠 Kapalı salon'], ['kar', '❄️ Karlı dağ'], ['col', '🌅 Çöl'], ['kale', '🏰 Kale avlusu'], ['uzay', '🚀 Uzay istasyonu']], HEDEFLER = [['klasik', '🎯 Klasik'], ['balon', '🎈 Balonlu'], ['donen', '🌀 Dönen çerçeve'], ['canavar', '👾 Canavar'], ['elma', '🍎 Elmalı'], ['karisik', '🎲 Karışık']];
    const ruzVar = (y) => y !== 'salon' && y !== 'uzay';
    function ayar() { const a = oku(A_AYAR) || {}; return { yer: ALANLAR.some((q) => q[0] === a.yer) ? a.yer : 'cim', hd: HEDEFLER.some((q) => q[0] === a.hd) ? a.hd : 'klasik', m: YUZ[a.m] ? +a.m : 18, hiz: HIZLAR.indexOf(a.hiz) !== -1 ? a.hiz : 45, tur: TURLAR.indexOf(a.tur) !== -1 ? a.tur : 2, sure: SURELER.indexOf(a.sure) !== -1 ? a.sure : 120, tip: a.tip === 'eleme' || a.tip === 'takim' || a.tip === 'oyun' ? a.tip : 'puan', oy: OYUNLAR.some((o) => o.id === a.oy) ? a.oy : 'hedef', oyTk: [1, 2, 3, 4].indexOf(a.oyTk) !== -1 ? a.oyTk : 2, oyR: a.oyR === 'karisik' || RENKLER.some((r) => r[0] === a.oyR) ? a.oyR : 'sari', oyE: ESIKLER.some((x) => x[0] === a.oyE) ? a.oyE : 5, oyC: CANLAR.indexOf(a.oyC) !== -1 ? a.oyC : 3, oyH: a.oyH && typeof a.oyH === 'object' ? a.oyH : {}, gc: gucIdOk(a.gc), gcM: a.gcM === 'kura' ? 'kura' : 'hep', tk: a.tk === 3 ? 3 : 2, hava: HAVA.some((h) => h[0] === a.hava) ? a.hava : 'gunes', ruz: a.ruz === 0 || a.ruz === 2 ? a.ruz : 1 }; }
    const takimMi = () => ayar().tip === 'takim', hatSay = () => (takimMi() && ayar().tk === 3 ? 6 : 5);
    const elemeMi = () => ayar().tip === 'eleme', A_REK = 'dag_km_sh_rekor', rekor = () => oku(A_REK) || {};
    // bugünün eşleşme tablosu: başlamadıysa gelenlere göre yeniden kurulur (puan yarışı varsa ona göre tohum, yoksa kura)
    function elemeAl(st) {
        const kim = atabilenler().map(kimlik), sr = siralama(st, kim).filter((x) => x.tur), imza = kim.slice().sort().join('·') + '#' + sr.map((x) => x.k).join('·'); let E = st.el; const bas = E && E.tur.some((t) => t.some((m) => (m.sa || []).length || (m.sb || []).length || m.ver));
        if (E && (bas || E.imza === imza)) return E;
        let kisi = kim.slice(), tohum = 'kura';
        if (sr.length >= 2) { tohum = 'sira'; const ust = sr.map((x) => x.k); kisi = ust.concat(kim.filter((k) => ust.indexOf(k) < 0)); } else for (let i = kisi.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = kisi[i]; kisi[i] = kisi[j]; kisi[j] = x; }
        E = st.el = { imza, tohum, kisi: kisi.slice(0, 32), tur: kisi.length >= 2 ? elemeKur(kisi.slice(0, 32)) : [], bitti: false }; yaz(A_GUN(), st); return E;
    }
    function gun() { let st = oku(A_GUN()); if (!st || st.tarih !== bugun() || !st.seri || typeof st.seri !== 'object') { st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false }; yaz(A_GUN(), st); } if (!(st.tur > 0)) st.tur = 2; if (!st.gsd) { st.gsd = rasgele(); yaz(A_GUN(), st); } return st; }
    const rasgele = () => 1 + Math.floor(Math.random() * 1e9), G0 = { l: [], m: 'hep', sd: 0 };
    // puan yarışının güçleri: başladıysa dondurulmuş (st.gc), başlamadıysa ayardan
    function gcOf(st) { if (basladi(st)) return st.gc || G0; const a = ayar(); return { l: a.gc, m: a.gcM, sd: st.gsd || 1 }; }
    // st._n: oynayan serinin tam ok sayısı (seri yarımken son ok / sürpriz ok doğru bilinsin)
    function seriPuan(st, k, i, s) { const G = gcOf(st); if (!G.l.length) return setTop(s); const n = st._n && st._n[k] && i === (st.seri[k] || []).length - 1 ? st._n[k] : s.length; return gucSeri(s, G, { k, i, son: i === st.tur - 1 }, n).top; }
    const basladi = (st) => Object.keys(st.seri).some((k) => st.seri[k].length);
    // 👥 st.tk = {boy, uye:{kimlik: takımNo}, E: eleme (anahtarlar 'T1'…)}. Başlamadıysa takımlar değişince eşleşme yeniden kurulur (kura).
    function takimlar(T) { const at = atabilenler().map(kimlik), nl = Object.keys(T.uye).map((k) => T.uye[k]), n = Math.min(TK_AD.length, Math.max(2, Math.ceil(at.length / T.boy), nl.length ? Math.max.apply(null, nl) : 0)), l = [];
        for (let i = 1; i <= n; i++) l.push({ no: i, ad: TK_AD[i - 1], r: TK_RENK[i - 1], uye: Object.keys(T.uye).filter((k) => T.uye[k] === i).sort((x, y) => at.indexOf(x) - at.indexOf(y)) }); return l; }
    function takimAl(st) {
        const a = ayar(); let T = st.tk; if (!T || typeof T.uye !== 'object') T = st.tk = { boy: a.tk, uye: {}, E: null }; const bas = elemeBasladi(T.E);
        if (!bas && T.boy !== a.tk) { T.boy = a.tk; T.uye = {}; T.E = null; }
        const dolu = takimlar(T).filter((t) => t.uye.length), imza = JSON.stringify(dolu.map((t) => [t.no, t.uye]));
        if (!bas && (!T.E || T.E.imza !== imza)) { const k = dolu.map((t) => 'T' + t.no); for (let i = k.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)), x = k[i]; k[i] = k[j]; k[j] = x; } T.E = { imza, tohum: 'kura', kisi: k, tur: k.length >= 2 ? elemeKur(k) : [], bitti: false }; yaz(A_GUN(), st); }
        return T;
    }

    /* ================================================================ ses */
    let AC = null;
    function ses(v) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const n = Math.floor(AC.sampleRate * 0.13), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / n * (v ? 9 : 4)); const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.frequency.value = v ? 420 : 1900; g.gain.value = v ? 0.9 : 0.15; s.buffer = b; s.connect(f); f.connect(g); g.connect(AC.destination); s.start(); } catch (e) { } }
    function tik() { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'square'; o.frequency.value = 2600; g.gain.setValueAtTime(0.05, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.025); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.03); } catch (e) { } } // klikır
    function nota(l) { if (sessiz()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); l.forEach((f, j) => { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + j * 0.11; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.3); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.32); }); } catch (e) { } }

    function acik() { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; }
    function duduk(n) { if (sessiz()) return; try { acik(); for (let j = 0; j < n; j++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + j * 0.75; o.type = 'square'; o.frequency.value = 940; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.07, t + 0.02); g.gain.setValueAtTime(0.07, t + 0.45); g.gain.linearRampToValueAtTime(0.0001, t + 0.5); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.52); } } catch (e) { } }
    function kalp(n) { if (sessiz()) return; try { acik(); for (let j = 0; j < n * 2; j++) { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (j >> 1) * 0.7 + (j % 2) * 0.17; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.18); } } catch (e) { } }
    let _tmp = {}; // seyirci: alkış + uğultu ya da "ah"; tampon bir kez üretilir
    function seyirci(tip, guc) {
        if (sessiz()) return; try { acik(); const sr = AC.sampleRate; let b = _tmp[tip];
            if (!b) { const n = Math.floor(sr * (tip === 'alkis' ? 2.8 : 1.1)); b = _tmp[tip] = AC.createBuffer(1, n, sr); const d = b.getChannelData(0); let a = 0, c = 0;
                for (let i = 0; i < n; i++) { const u = i / n, z = tip === 'alkis' ? Math.min(1, u * 9) * Math.pow(1 - u, 1.3) : Math.sin(Math.PI * Math.min(1, u * 1.1)) * (1 - u); a += ((Math.random() * 2 - 1) - a) * (tip === 'alkis' ? 0.16 : 0.07 - 0.04 * u); c += (a - c) * 0.02; d[i] = (a - c) * z * (tip === 'alkis' ? 1.1 : 2.6); }
                if (tip === 'alkis') for (let k = 0; k < 330; k++) { const s = Math.floor(n * 0.85 * Math.pow(Math.random(), 1.35)), m = Math.floor(sr * 0.016), v = 0.15 + Math.random() * 0.3; for (let i = 0; i < m && s + i < n; i++) d[s + i] += (Math.random() * 2 - 1) * Math.exp(-i / m * 5) * v * (1 - s / n); } }
            const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; g.gain.value = 0.42 * guc; s.connect(g); g.connect(AC.destination); s.start(); } catch (e) { }
    }
    // 🎙️ spiker: Gemini "Fenrir" kayıtları (scripts/an-ses-gemini.mjs saha → /ses/saha/<kat>-<j>.mp3). Kayıt yoksa sessiz (robot ses yok).
    /*SH_SPIKER*/const SH_SPIKER = {
        "basla": ["Sporcular sahada, yarışma başlıyor! Herkese başarılar!", "Hoş geldiniz! Büyük yarışma şimdi başlıyor!"],
        "cizgi": ["Sporcular, atış çizgisine!", "Sıradaki sporcular, atış çizgisine lütfen!"],
        "dur": ["Süre doldu! Yaylar aşağı!"],
        "sontur": ["Ve son tur! Şampiyon bu turda belli olacak!"],
        "gerilim": ["Çok önemli bir ok geliyor... Herkes nefesini tuttu...", "Bu ok, liderliği getirebilir..."],
        "lider": ["Ve yeni bir liderimiz var! Sıralama değişti!", "İnanılmaz! Zirve el değiştirdi!"],
        "sari": ["Bütün oklar sarıda! Muhteşem bir seri!", "Sarı, sarı, sarı! Böyle atış az görülür!"],
        "bitti": ["Yarışma sona erdi! İşte kürsümüz! Kocaman bir alkış!", "Ve yarışma bitti! Bütün sporcuları tebrik ediyoruz!"],
        "eleme": ["Eleme maçları başlıyor! Kazanan yoluna devam ediyor!", "Bire bir eleme başlıyor! Herkese başarılar!"],
        "altin": ["Beşe beş! Altın ok atışı! Tek ok, merkeze en yakın kazanır!"],
        "tur": ["Tur tamamlandı! Kazananlar bir sonraki tura geçiyor!"],
        "final": ["Ve büyük final! İki sporcu, tek şampiyon!"],
        "sampiyon": ["İşte şampiyonumuz! Kocaman bir alkış!", "Ve kupa sahibini buldu! Tebrikler şampiyon!"],
        "rekor": ["Kişisel rekor! Bugüne kadarki en iyi seri!", "Rekor geldi! Kendi rekorunu kırdı!"],
        "kulup": ["İnanılmaz! Kulüp rekoru kırıldı!"],
        "takim": ["Takım elemesi başlıyor! Takım arkadaşlarınıza güvenin!", "Takımlar sahada! Birlikte atıyor, birlikte kazanıyoruz!"],
        "oyun": ["Saha oyunu başlıyor! Kuralı koç koydu, haydi bakalım!", "Oyun zamanı! Hedefe birlikte ulaşalım!"],
        "hedef": ["Hedef tamam! Harika bir takım işi!", "Başardınız! Hedef sayıya ulaştınız!"],
        "devrildi": ["Eyvah! Hedefler sallandı ve devrildi!", "Olamaz! Hedefler yere yığıldı!"],
        "ruzgar": ["Olamaz! Rüzgâr hedefleri alıp götürdü!", "Hedefler uçuyor! Rüzgâr hepsini savurdu!"],
        "patladi": ["Patladı! Sayıyı geçtiniz, geri dönüyoruz!"],
        "tam": ["Tam isabet! Sayıyı tam tutturdunuz!"]
    };/*SH_SPIKER_SON*/
    let _spk = null; function spiker(k) { if (sessiz()) return; try { const l = SH_SPIKER[k]; if (_spk) _spk.pause(); _spk = new Audio('/ses/saha/' + k + '-' + Math.floor(Math.random() * l.length) + '.mp3?v=1'); const q = _spk.play(); if (q && q.catch) q.catch(() => { }); } catch (e) { } }

    /* ================================================================ 3B dünya */
    function dunyaKur(kap) {
        const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI, mix = (a, b, t) => a + (b - a) * t, ez = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));
        let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
        const C = (h) => new T.Color(h).convertSRGBToLinear(), UP = V(0, 1, 0), ARA = 1.9, HY = 1.3, xOf = (j) => (j - (NH - 1) / 2) * ARA; let NH = GRUP;
        const rn = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); rn.outputEncoding = T.sRGBEncoding; rn.shadowMap.enabled = true; rn.shadowMap.type = T.PCFShadowMap; kap.insertBefore(rn.domElement, kap.firstChild);
        const S = new T.Scene(), cam = new T.PerspectiveCamera(44, 1, 0.1, 900);
        const hemi = new T.HemisphereLight(0xffffff, 0x556644, 0.7), gun3 = new T.DirectionalLight(0xffffff, 0.9); gun3.castShadow = true; gun3.shadow.mapSize.set(1024, 1024); Object.assign(gun3.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 50 }); gun3.shadow.bias = -0.001; gun3.shadow.normalBias = 0.03; S.add(hemi, gun3, gun3.target);
        const L = (h, o) => new T.MeshLambertMaterial(Object.assign({ color: C(h) }, o || {})), BM = (o) => new T.MeshBasicMaterial(o);
        const vMat = new T.MeshLambertMaterial({ vertexColors: true });
        // parçaları tek ağda birleştir: [geometri, renk, matris]
        function birles(l) {
            const P = [], N = [], K = [], nm = new T.Matrix3(), v = V(0, 0, 0);
            l.forEach((q) => { const g = q[0].index ? q[0].toNonIndexed() : q[0], p = g.attributes.position, n = g.attributes.normal, c = C(q[1] || '#ffffff'), m = q[2] || new T.Matrix4(); nm.getNormalMatrix(m); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); const f = q[3] ? q[3](p.getX(i), p.getY(i), p.getZ(i)) : 1; if (typeof f === 'number') K.push(c.r * f, c.g * f, c.b * f); else K.push(f.r, f.g, f.b); } });
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); return g;
        }
        const mt = (x, y, z, sx, sy, sz, rx, ry, rz) => new T.Matrix4().compose(V(x || 0, y || 0, z || 0), new T.Quaternion().setFromEuler(new T.Euler(rx || 0, ry || 0, rz || 0)), V(sx == null ? 1 : sx, sy == null ? (sx == null ? 1 : sx) : sy, sz == null ? (sx == null ? 1 : sx) : sz));
        const kut = (w, h, d) => new T.BoxGeometry(w, h, d), sil = (a, b, h, n) => new T.CylinderGeometry(a, b, h, n || 12), kure = new T.SphereGeometry(1, 16, 12);
        const ekle = (p, g, m, x, y, z, golge) => { const k = new T.Mesh(g, m); k.position.set(x || 0, y || 0, z || 0); k.castShadow = golge === 1; k.receiveShadow = golge === 2; p.add(k); return k; };
        function tuval(w, h, f, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = Math.min(8, rn.capabilities.getMaxAnisotropy()); if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(rep[0], rep[1]); } return t; }
        const yaziT = (m, w, h, fg, bg) => tuval(w, h, (g) => { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; let b = h * 0.68; g.font = '700 ' + b + 'px "Barlow Condensed","Arial Narrow",Arial'; const gw = g.measureText(m).width; if (gw > w * 0.92) { b *= w * 0.92 / gw; g.font = '700 ' + b + 'px "Barlow Condensed","Arial Narrow",Arial'; } g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(m, w / 2, h * 0.54); });
        const at2 = (o) => { o.traverse((q) => { if (q.geometry) q.geometry.dispose(); if (q.material && q.material !== vMat && !q.material.userData.ortak) { if (q.material.map && q.material.map !== hedefT) q.material.map.dispose(); q.material.dispose(); } }); if (o.parent) o.parent.remove(o); };
        // 🎯 hedef kâğıdı (v618): yarışma ölçüsünde halkalar, ince çizgiler, X halkası + artı, halka sayıları, kâğıt dokusu, köşe iğneleri. Kâğıt dairenin KG katıdır.
        const KG = 1.12, hedefT = tuval(2048, 2048, (g, W) => {
            const m = W / 2, R = W / 2 / KG; g.fillStyle = '#fbf9f2'; g.fillRect(0, 0, W, W);
            ['#fdfdfb', '#fdfdfb', '#1b1c1f', '#1b1c1f', '#1f9fdf', '#1f9fdf', '#e5322d', '#e5322d', '#ffd91c', '#ffd91c'].forEach((c, i) => { g.beginPath(); g.arc(m, m, R * (10 - i) / 10, 0, 7); g.fillStyle = c; g.fill(); g.lineWidth = i ? 4 : 5; g.strokeStyle = i === 3 || i === 2 ? '#f4f4f2' : '#1b1c1f'; if (i !== 2) g.stroke(); });
            g.strokeStyle = '#1b1c1f'; g.lineWidth = 3.5; g.beginPath(); g.arc(m, m, R * 0.05, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(m - 13, m); g.lineTo(m + 13, m); g.moveTo(m, m - 13); g.lineTo(m, m + 13); g.stroke();
            g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '600 34px Arial'; for (let n = 1; n <= 9; n++) { const q = R * (10.5 - n) / 10; g.fillStyle = n === 3 || n === 4 ? '#f4f4f2' : '#1b1c1f'; [[q, 0], [-q, 0], [0, q], [0, -q]].forEach((k) => g.fillText(String(n), m + k[0], m + k[1])); }
            g.fillStyle = '#5b5f66'; g.font = '700 40px "Barlow Condensed","Arial Narrow",Arial'; g.textAlign = 'left'; g.fillText('DAĞ OKÇULUK', 46, W - 52); g.textAlign = 'right'; g.fillText('YARIŞMA HEDEFİ', W - 46, W - 52);
            let n = 5; const q = () => (n = (n * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 26000; i++) { g.fillStyle = q() < 0.5 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.06)'; g.fillRect(q() * W, q() * W, 2 + q() * 7, 1.5); }
            for (let i = 0; i < 34; i++) { const a = q() * 6.3, d = Math.pow(q(), 0.8) * R * 0.72, x = m + Math.cos(a) * d, y = m + Math.sin(a) * d; g.fillStyle = 'rgba(20,14,8,.75)'; g.beginPath(); g.arc(x, y, 5.5, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2.5; g.beginPath(); g.arc(x, y, 8, 0.6, 3.4); g.stroke(); } // eski ok delikleri
            const l = g.createLinearGradient(0, 0, W, W); l.addColorStop(0, 'rgba(255,255,255,.10)'); l.addColorStop(0.5, 'rgba(255,255,255,0)'); l.addColorStop(1, 'rgba(0,0,0,.10)'); g.fillStyle = l; g.fillRect(0, 0, W, W);
            [[48, 48], [W - 48, 48], [48, W - 48 - 60], [W - 48, W - 48 - 60]].forEach((k) => { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.arc(k[0] + 5, k[1] + 7, 19, 0, 7); g.fill(); g.fillStyle = '#ff7a1a'; g.beginPath(); g.arc(k[0], k[1], 18, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(k[0] - 6, k[1] - 6, 5, 0, 7); g.fill(); }); });

        /* ---------- saha ---------- */
        let saha = null, cimen = null, yer = '', M = 18, isimler = [], seyG = [], cosk = 0, hava = '', ruzS = 0, ruzY = 1, ruzV = 0, bay = [], yag = null, gunP = [7, 13, 8];
        let hp = [], hb = [], yuz = [], hAg = null, hBay = null, dv = {}, gos = 0, vit = -1; // v591: hedef ayakları hat hat (devrilen hat ayrı gruba alınır)
        // 🌦️ hava (v589): gök dokusu, ışık, sis. gp = güneş (projektör) yönü
        const HV = {
            gunes: { gok: ['#2c78c4', '#86bfe8', '#dcebf1'], bulut: 'rgba(255,255,255,.5)', bn: 26, sis: ['#cfe3ee', 80, 480], hk: '#e4f0ff', hy: '#7f9a52', hi: 0.72, gk: '#fff0d4', gi: 0.85, gp: [7, 13, 8] },
            aksam: { gok: ['#2b2f6e', '#c4607c', '#ffb46a'], bulut: 'rgba(255,186,150,.45)', bn: 18, gunes: 1, sis: ['#e7ae8a', 70, 420], hk: '#ffd3b4', hy: '#6b5a3a', hi: 0.56, gk: '#ffaa62', gi: 1.05, gp: [13, 4.2, -4] },
            gece: { gok: ['#02040b', '#0a1330', '#1d2c4e'], bulut: 'rgba(80,100,140,.16)', bn: 8, yildiz: 1, sis: ['#0c1324', 60, 380], hk: '#7284b8', hy: '#1d2a1a', hi: 0.4, gk: '#eef4ff', gi: 1, gp: [2, 15, 7] },
            yagmur: { gok: ['#4f5864', '#7f8893', '#a6aeb6'], bulut: 'rgba(66,74,86,.55)', bn: 44, sis: ['#9199a2', 28, 210], hk: '#c8d0da', hy: '#55663f', hi: 0.7, gk: '#dfe6ee', gi: 0.3, gp: [7, 13, 8] }
        };
        // v596 açık hava temaları (gökyüzü, ışık, sis); hava ayarı yalnız çimde
        const TEMA = { kar: { gok: ['#4f86c0', '#b4d3ec', '#eef5fa'], bulut: 'rgba(255,255,255,.6)', bn: 30, sis: ['#e4edf5', 60, 380], hk: '#f2f7ff', hy: '#c4d4e4', hi: 0.82, gk: '#ffffff', gi: 0.75, gp: [7, 13, 8] },
            col: { gok: ['#3a2a6b', '#c4607c', '#ffc37a'], bulut: 'rgba(255,190,150,.4)', bn: 8, gunes: 1, sis: ['#f0b98a', 70, 420], hk: '#ffd8b0', hy: '#b07a42', hi: 0.62, gk: '#ffb070', gi: 1.05, gp: [13, 4.2, -4] },
            kale: Object.assign({}, HV.gunes, { sis: ['#d9e6ee', 80, 480] }),
            uzay: { gok: ['#010208', '#070b22', '#1a1f45'], bulut: 'rgba(90,70,160,.18)', bn: 10, yildiz: 1, sis: ['#0a0d22', 90, 520], hk: '#9fb4ff', hy: '#262a44', hi: 0.6, gk: '#e0e6ff', gi: 0.9, gp: [2, 15, 7] } };
        // 🚩 rüzgâr (v589): bayraklar + çimen aynı değerleri okur (gölgelendiricide, ek çizim yok). uW 0 = sakin, 1 = sert; uS yön
        const BU = { uT: { value: 0 }, uW: { value: 0.5 }, uS: { value: 1 } }, BUD = 'uniform float uT;\nuniform float uW;\nuniform float uS;\n';
        function bayrakAg(l) { // l: [direk x, üst y, z, boy, en, renk] — bayrak direkten +x'e açılır, yönü gölgelendirici çevirir
            const P = [], N = [], K = [], X = []; l.forEach((b) => { const g = new T.PlaneGeometry(b[3], b[4], 8, 1).toNonIndexed(); g.translate(b[3] / 2, -b[4] / 2, 0); const p = g.attributes.position, c = C(b[5]); for (let i = 0; i < p.count; i++) { P.push(p.getX(i) + b[0], p.getY(i) + b[1], b[2]); N.push(0, 0, 1); K.push(c.r, c.g, c.b); X.push(b[0]); } g.dispose(); });
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(K, 3)); g.setAttribute('aX', new T.Float32BufferAttribute(X, 1));
            const m = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }); m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, BU); sh.vertexShader = 'attribute float aX;\n' + BUD + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat d = transformed.x - aX, f = mix(0.3, 1.0, uW);\ntransformed.x = aX + uS * d * f;\ntransformed.y -= d * (1.0 - f) * 1.25;\ntransformed.z += sin(uT * (3.0 + 7.0 * uW) - d * 7.0 + aX) * d * (0.05 + 0.1 * uW);'); };
            const k = new T.Mesh(g, m); k.frustumCulled = false; return k;
        }
        function cimenSallan(m) { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, BU); sh.vertexShader = BUD + sh.vertexShader.replace('#include <project_vertex>', 'vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);\nvec4 ip = instanceMatrix[3];\nmvPosition.x += position.y * (uS * uW * 0.9 + sin(uT * 2.6 + ip.x * 1.9 + ip.z * 1.3) * (0.15 + 0.45 * uW));\nmvPosition = modelViewMatrix * mvPosition;\ngl_Position = projectionMatrix * mvPosition;'); }; return m; }
        function gokDoku(h0) { return tuval(1024, 512, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h * 0.52); q.addColorStop(0, h0.gok[0]); q.addColorStop(0.7, h0.gok[1]); q.addColorStop(1, h0.gok[2]); g.fillStyle = q; g.fillRect(0, 0, w, h);
            if (h0.yildiz) { for (let i = 0; i < 700; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.25 + rnd() * 0.75) + ')'; const s = rnd() < 0.08 ? 2 : 1; g.fillRect(rnd() * w, rnd() * h * 0.46, s, s); } const z = g.createRadialGradient(w * 0.71, h * 0.2, 0, w * 0.71, h * 0.2, 34); z.addColorStop(0, '#fffbe8'); z.addColorStop(0.35, '#f4efd8'); z.addColorStop(0.42, 'rgba(244,239,216,.25)'); z.addColorStop(1, 'rgba(244,239,216,0)'); g.fillStyle = z; g.fillRect(w * 0.71 - 34, h * 0.2 - 34, 68, 68); }
            if (h0.gunes) { const z = g.createRadialGradient(w * 0.6, h * 0.47, 0, w * 0.6, h * 0.47, 90); z.addColorStop(0, '#fff6d0'); z.addColorStop(0.16, '#ffd27a'); z.addColorStop(1, 'rgba(255,170,90,0)'); g.fillStyle = z; g.fillRect(w * 0.6 - 90, h * 0.47 - 90, 180, 180); }
            for (let i = 0; i < h0.bn; i++) { const cx = rnd() * w, cy = h * (0.27 + rnd() * 0.16); for (let j = 0; j < 14; j++) { const r = 5 + rnd() * 13, X = cx + (rnd() - 0.5) * 70, Y = cy + (rnd() - 0.5) * 9, z = g.createRadialGradient(X, Y, 0, X, Y, r); z.addColorStop(0, h0.bulut); z.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = z; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } } }); }
        // 🖥️ skor panosu + saat panosu: yazı değişince yeniden çizilir
        const pano = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return { c, t, k: '' }; }, P1 = pano(1024, 336), P2 = pano(256, 144), YAZ = '"Barlow Condensed","Arial Narrow",Arial', SRENK = { bos: '#8d939b', hazir: '#ff4b3e', at: '#3ddc6c', son: '#ffd93b', bitti: '#ff4b3e' };
        let sonP = { s: { f: 'bos', t: '' }, b: '', l: [] };
        function panoCiz(y) {
            sonP = Object.assign(sonP, y || {}); const s = sonP.s, r = SRENK[s.f], k2 = s.f + s.t, k1 = k2 + sonP.b + JSON.stringify(sonP.l);
            if (P2.k !== k2) { P2.k = k2; const g = P2.c.getContext('2d'); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 256, 144); g.strokeStyle = r; g.lineWidth = 10; g.strokeRect(5, 5, 246, 134); g.fillStyle = r; g.font = '700 108px ' + YAZ; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s.t, 128, 80); P2.t.needsUpdate = true; }
            if (P1.k !== k1) { P1.k = k1; const g = P1.c.getContext('2d'); g.fillStyle = '#0c0d0f'; g.fillRect(0, 0, 1024, 336); g.fillStyle = '#e2600a'; g.fillRect(0, 0, 1024, 62); g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.font = '700 46px ' + YAZ; g.textAlign = 'left'; g.fillText('DAĞ OKÇULUK', 24, 34); g.textAlign = 'right'; g.fillText(sonP.b, 1000, 34, 680);
                g.textAlign = 'center'; g.fillStyle = r; g.font = '700 190px ' + YAZ; g.fillText(s.t, 225, 208); g.fillStyle = '#33363b'; g.fillRect(448, 82, 4, 234);
                sonP.l.slice(0, 3).forEach((x, i) => { const yy = 118 + i * 82; g.textAlign = 'left'; g.font = '700 66px ' + YAZ; g.fillStyle = x.r; g.fillText((x.y ? x.y + '. ' : '') + x.ad, 480, yy, 390); g.textAlign = 'right'; g.fillStyle = '#fff'; g.fillText(x.p, 1000, yy); }); P1.t.needsUpdate = true; }
        }
        // v597 çizgi film seyirci: iri baş, siyah nokta gözler, gülümseme; her üçüncüsü kollar havada (beyaz = forma rengi, ten / saç sırayla değişir)
        const SEY_T = '#e8b48e', SEY_S = '#3a2416', G_SEY = [birles([[sil(0.13, 0.19, 0.46, 6), '#ffffff', mt(0, 0.3)]]), birles([[new T.SphereGeometry(0.16, 7, 5), SEY_T, mt(0, 0.72, 0)], [new T.SphereGeometry(0.168, 7, 3, 0, 6.2832, 0, 1.35), SEY_S, mt(0, 0.735, -0.02, 1, 1, 1, -0.3)], [new T.SphereGeometry(0.028, 3, 2), '#141414', mt(-0.055, 0.73, 0.147)], [new T.SphereGeometry(0.028, 3, 2), '#141414', mt(0.055, 0.73, 0.147)]])],
            G_SEY_K = birles([[sil(0.045, 0.04, 0.34, 4), '#ffffff', mt(-0.2, 0.62, 0.03, 1, 1, 1, 0, 0, 0.25)], [sil(0.045, 0.04, 0.34, 4), '#ffffff', mt(0.2, 0.62, 0.03, 1, 1, 1, 0, 0, -0.25)]]);
        const SEY_TL = ['#f0c4a0', '#e8b48e', '#c68c62', '#8d5b3b', '#f4d2b6'].map(C), SEY_SL = ['#1d1410', '#3a2416', '#c9933a', '#5a3520', '#a8441f', '#1a120d'].map(C), SEY_TC = C(SEY_T), SEY_SC = C(SEY_S);
        function tribun(tb, cim) {
            const yr = [], R0 = cim ? 7.2 : 5.95, AR = cim ? 0.72 : 0.6, SI = cim ? 4 : 3, parca = M > 30 ? [[-1.5, -14], [-M + 7, -M - 2]] : [[-1.5, -M - 1]];
            parca.forEach((q) => { const L0 = q[0] - q[1]; [-1, 1].forEach((s) => { for (let r = 0; r < SI; r++) { tb.push([kut(AR, 0.3 + r * 0.4, L0), r % 2 ? '#8d939b' : '#767c85', mt(s * (R0 + r * AR), (0.3 + r * 0.4) / 2, (q[0] + q[1]) / 2)]); for (let z = q[0] - 0.4; z > q[1] + 0.3; z -= 0.66) if (rnd() < 0.8) yr.push([s * (R0 + r * AR), 0.3 + r * 0.4, z + (rnd() - 0.5) * 0.16, s < 0 ? PI / 2 : -PI / 2]); } tb.push([kut(0.07, 0.62, L0), '#e2600a', mt(s * (R0 - AR * 0.62), 0.31, (q[0] + q[1]) / 2)]); }); });
            const Z0 = cim ? 8 : 5; for (let r = 0; r < SI; r++) { tb.push([kut(12.4, 0.3 + r * 0.4, AR), r % 2 ? '#8d939b' : '#767c85', mt(0, (0.3 + r * 0.4) / 2, Z0 + r * AR)]); for (let x = -5.8; x < 5.9; x += 0.66) if (rnd() < 0.85) yr.push([x + (rnd() - 0.5) * 0.14, 0.3 + r * 0.4, Z0 + r * AR, PI]); }
            if (cim) for (let i = 0; i < 12; i++) { const x = (i % 2 ? 1 : -1) * 10.6, z = 4 - (i >> 1) * (M + 4) / 5; tb.push([kut(0.06, 4.6, 0.06), '#d9dce0', mt(x, 2.3, z)]); bay.push([x, 4.58, z, 1.15, 0.7, ['#ff7a1a', '#ffffff', '#39c2e8'][i % 3]]); }
            // seyirciler sol / sağ / arka diye üç birleşik ağ: ekranda olmayan taraf hiç çizilmez (InstancedMesh renkleri r128'de kalite değişince kayboluyordu)
            const RN = ['#ff7a1a', '#ff7a1a', '#39c2e8', '#f4d03a', '#e8483f', '#f2f2f2', '#5b8cff', '#7ddc3a'].map(C); seyG = [];
            [yr.filter((a) => a[3] === PI / 2), yr.filter((a) => a[3] === -PI / 2), yr.filter((a) => a[3] === PI)].forEach((l, q) => {
                const kolu = (i) => i % 4 === 0, nc = (g) => g.attributes.position.count, n0 = G_SEY.reduce((a, g) => a + nc(g), 0), nT = l.reduce((a, x, i) => a + n0 + (kolu(i) ? nc(G_SEY_K) : 0), 0), A = new Float32Array(nT * 3), B = new Float32Array(nT * 3), K = new Float32Array(nT * 3); let w = 0;
                const es = (u, v) => Math.abs(u.r - v[0]) + Math.abs(u.g - v[1]) + Math.abs(u.b - v[2]) < 0.02;
                l.forEach((a, i) => { const c = Math.cos(a[3]), s = Math.sin(a[3]), o = 0.92 + ((i * 7) % 5) * 0.04, rk = RN[(i * 5 + q * 3 + (i >> 2)) % RN.length], tn = SEY_TL[(i * 3 + q) % 5], sc = SEY_SL[(i * 7 + q * 2) % 6]; (kolu(i) ? G_SEY.concat([G_SEY_K]) : G_SEY).forEach((g, b) => { const p = g.attributes.position.array, n = g.attributes.normal.array, r = g.attributes.color.array; for (let j = 0; j < p.length; j += 3, w += 3) { A[w] = a[0] + (p[j] * c + p[j + 2] * s) * o; A[w + 1] = a[1] + p[j + 1] * o; A[w + 2] = a[2] + (p[j + 2] * c - p[j] * s) * o; B[w] = n[j] * c + n[j + 2] * s; B[w + 1] = n[j + 1]; B[w + 2] = n[j + 2] * c - n[j] * s; const v = [r[j], r[j + 1], r[j + 2]], x = b !== 1 && v[0] > 0.99 && v[1] > 0.99, y = x ? rk : b === 1 && es(SEY_TC, v) ? tn : b === 1 && es(SEY_SC, v) ? sc : null; K[w] = y ? y.r : v[0]; K[w + 1] = y ? y.g : v[1]; K[w + 2] = y ? y.b : v[2]; } }); });
                const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(A, 3)); g.setAttribute('normal', new T.BufferAttribute(B, 3)); g.setAttribute('color', new T.BufferAttribute(K, 3)); seyG.push(ekle(saha, g, vMat, 0, 0, 0));
            });
            const k = cim ? Math.max(1, M / 22) : Math.max(1, Math.min(1.5, M / 22)), bw = 7.2 * k, bh = bw * 336 / 1024, by = cim ? 2.7 + bh / 2 : Math.min(5.5 - bh / 2, 3.2 + bh / 2); if (cim) [-1, 1].forEach((s) => tb.push([kut(0.16, by, 0.16), '#3a3d42', mt(s * bw * 0.38, by / 2, -M - 4.75)])); tb.push([kut(bw + 0.2, bh + 0.2, 0.16), '#1d1f22', mt(0, by, -M - 4.7)]);
            ekle(saha, new T.PlaneGeometry(bw, bh), BM({ map: P1.t, fog: false }), 0, by, -M - 4.6); [-1, 1].forEach((s) => { const X = s * 4.95; tb.push([kut(0.08, 1.5, 0.08), '#26282b', mt(X, 0.75, -6.3)], [kut(1.3, 0.76, 0.1), '#1d1f22', mt(X, 1.7, -6.3)]); ekle(saha, new T.PlaneGeometry(1.22, 0.686), BM({ map: P2.t, fog: false }), X, 1.7, -6.24); });
        }
        // vurulan halka bir an parlar
        const hfM = BM({ transparent: true, opacity: 0, depthWrite: false, color: 0xffffff }), hf = new T.Mesh(new T.RingGeometry(0.1, 0.2, 48), hfM); hf.visible = false; S.add(hf);
        function halkaParla(j, v) { if (v === 'M') { hf.visible = false; return; } const w = YUZ[M] / 2000, n = v === 'X' ? 10 : +v; hf.geometry.dispose(); hf.geometry = new T.RingGeometry(v === 'X' ? 0.001 : (10 - n) * w, v === 'X' ? w * 0.5 : (11 - n) * w, 56); hf.position.set(xOf(j), HY, -M + 0.004); hfM.opacity = 0.75; hf.visible = true; }
        /* 🎯 hedef gösterisi (v591): hedef ayakları tek ağdır; oynayacak hat ayrı gruba alınır (çizim yalnız o an artar).
           salla (can gitti / patladı), dus (sallanır, arkaya devrilir), ucur (rüzgâr alır götürür), zipla (hedef tamam). Saplı oklar hedefle gider. */
        function hedefAgKur() { if (hAg) at2(hAg); if (hBay) at2(hBay); hAg = hBay = null; const l = [], bl = []; for (let j = 0; j < NH; j++) if (!dv[j] && hp[j]) { l.push(...hp[j]); if (hb[j]) bl.push(hb[j]); } if (l.length) hAg = ekle(saha, birles(l), vMat, 0, 0, 0, 1); if (bl.length) { hBay = bayrakAg(bl); saha.add(hBay); } }
        function ayir(j) {
            if (dv[j] || !hp[j] || !saha) return dv[j] || null; const px = xOf(j), pz = -M - 0.45, G = new T.Group(), I = new T.Group(); G.position.set(px, 0, pz); I.position.set(-px, 0, -pz); G.add(I); saha.add(G);
            ekle(I, birles(hp[j]), vMat, 0, 0, 0, 1); I.add(yuz[j]); if (hb[j]) I.add(bayrakAg([hb[j]])); if (isimler[j]) I.add(isimler[j]);
            dv[j] = { G, I, px, pz, t: 0, tip: '' }; hedefAgKur(); return dv[j];
        }
        function hedefOyna(j, tip) { const d = ayir(j); if (!d) return; if (d.tip === 'dus' || d.tip === 'ucur') return; d.tip = tip; d.t = 0; d.yer = 0; d.s = ruzY; saplilar.forEach((o) => { if (o.j === j && !o.m0) o.m0 = o.m.clone(); }); }
        function hedefSifirla() { Object.keys(dv).forEach((j) => { const d = dv[j]; saha.add(yuz[j]); if (isimler[j]) saha.add(isimler[j]); at2(d.G); }); dv = {}; gos = 0; saplilar.forEach((o) => { if (o.m0) { o.m.copy(o.m0); delete o.m0; } }); hedefAgKur(); sapliYaz(); }
        function hedefAdim(h) {
            let oy = false; Object.keys(dv).forEach((j) => { const d = dv[j], G = d.G; if (!d.tip) return; d.t += h; const t = d.t; oy = true;
                if (d.tip === 'salla') { const a = Math.exp(-t * 2.4); G.rotation.set(Math.sin(t * 15) * 0.05 * a, 0, Math.sin(t * 11) * 0.1 * a); if (t > 2.4) { G.rotation.set(0, 0, 0); d.tip = ''; } }
                else if (d.tip === 'zipla') { const a = Math.exp(-t * 1.1); G.position.y = Math.max(0, Math.sin(t * 7.5)) * 0.32 * a; G.rotation.set(0, 0, Math.sin(t * 7.5) * 0.04 * a); if (t > 3.6) { G.position.y = 0; G.rotation.set(0, 0, 0); d.tip = ''; } }
                else if (d.tip === 'dus') { if (t < 1.2) { const a = Math.min(1, t / 0.9); G.rotation.set(Math.sin(t * 16) * 0.07 * a, 0, Math.sin(t * 12) * 0.13 * a); } else { const q = t - 1.2, th = Math.min(1.5, 3.6 * q * q); let b = 0; if (th >= 1.5) { if (!d.yer) { d.yer = 1; d.tq = q; ses(1); cosk = Math.max(cosk, 0.8); } const r = q - d.tq; b = Math.abs(Math.sin(r * 10)) * 0.14 * Math.exp(-r * 4); } G.rotation.set(-(th - b), 0, 0.1 * Math.exp(-q * 3) * Math.sin(q * 12)); } }
                else if (d.tip === 'ucur') { if (t < 1.1) { const a = Math.min(1, t / 0.8); G.rotation.set(Math.sin(t * 17) * 0.06 * a, 0, -d.s * (0.05 + Math.sin(t * 13) * 0.09) * a); } else { const q = t - 1.1; G.position.set(d.px + d.s * (1.8 * q * q + 1.2 * q), Math.min(14, 1.6 * q * q + 0.9 * q), d.pz - 0.9 * q); G.rotation.set(-q * 1.4, d.s * q * 1.9, -d.s * q * 2.6); if (q > 4.5) { G.visible = false; d.tip = ''; } } }
                G.updateMatrixWorld(true); saplilar.forEach((o) => { if (o.j === +j && o.m0) o.m.multiplyMatrices(d.I.matrixWorld, o.m0); }); });
            if (oy) sapliYaz(); return oy;
        }
        let hdT = 'klasik', karP = null, ozel = [];
        const ZEMIN = {
            cim: (g, w, h) => { g.fillStyle = '#54903a'; g.fillRect(0, 0, w, h); g.fillStyle = '#66a344'; g.fillRect(0, 0, w, h / 2); for (let i = 0; i < 60; i++) { const x = rnd() * w, yy = rnd() * h, q = 30 + rnd() * 60, z = g.createRadialGradient(x, yy, 0, x, yy, q); z.addColorStop(0, rnd() < 0.5 ? 'rgba(150,175,70,.13)' : 'rgba(25,70,25,.15)'); z.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = z; g.fillRect(x - q, yy - q, q * 2, q * 2); } for (let i = 0; i < 26000; i++) { const x = rnd() * w, yy = rnd() * h; g.strokeStyle = 'hsla(' + (78 + rnd() * 34) + ',' + (40 + rnd() * 24) + '%,' + (20 + rnd() * 34) + '%,.42)'; g.lineWidth = 0.7 + rnd(); g.beginPath(); g.moveTo(x, yy); g.lineTo(x + (rnd() - 0.5) * 4, yy - 2 - rnd() * 6); g.stroke(); } },
            kar: (g, w, h) => { g.fillStyle = '#e8eff6'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4f8fb'; g.fillRect(0, 0, w, h / 2); for (let i = 0; i < 5000; i++) { g.fillStyle = 'hsla(' + (200 + rnd() * 20) + ',40%,' + (78 + rnd() * 18) + '%,.5)'; g.fillRect(rnd() * w, rnd() * h, 2, 2); } },
            col: (g, w, h) => { g.fillStyle = '#e2ab5f'; g.fillRect(0, 0, w, h); g.fillStyle = '#e9b66d'; g.fillRect(0, 0, w, h / 2); g.strokeStyle = 'rgba(150,95,40,.25)'; g.lineWidth = 2; for (let i = 0; i < 40; i++) { const y0 = rnd() * h; g.beginPath(); g.moveTo(0, y0); g.bezierCurveTo(w * 0.3, y0 + (rnd() - 0.5) * 30, w * 0.6, y0 + (rnd() - 0.5) * 30, w, y0); g.stroke(); } },
            kale: (g, w, h) => { for (let yy = 0; yy < 8; yy++) for (let x = 0; x < 8; x++) { g.fillStyle = 'hsl(30,' + (8 + rnd() * 8) + '%,' + (50 + rnd() * 14) + '%)'; g.fillRect(x * 64 + (yy % 2) * 32, yy * 64, 62, 62); g.fillRect(x * 64 + (yy % 2) * 32 - 512, yy * 64, 62, 62); } },
            uzay: (g, w, h) => { g.fillStyle = '#1b2035'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2c3456'; g.lineWidth = 4; for (let i = 0; i <= 4; i++) { g.strokeRect(i * 128, 0, 128, h); g.strokeRect(0, i * 128, w, 128); } g.strokeStyle = '#3ff0ff'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 256); g.lineTo(w, 256); g.stroke(); g.strokeStyle = '#ff3fd8'; g.beginPath(); g.moveTo(256, 0); g.lineTo(256, h); g.stroke(); } };
        const DAG = { cim: ['#f4f7fa', '#8b95a0', '#6a8573', '#587a4e'], kar: ['#ffffff', '#e6eef6', '#b8c8d8', '#9fb3c6'], col: ['#f0c27a', '#e3a85c', '#d49450', '#c4843f'], kale: ['#f4f7fa', '#8b95a0', '#6a8573', '#587a4e'], uzay: ['#5b4a8a', '#3d3566', '#2a2648', '#1d1b33'] };
        const AGAC = (y) => birles(y === 'col' ? [[sil(0.32, 0.38, 3, 8), '#3f8f4f', mt(0, 1.5)], [new T.SphereGeometry(0.32, 8, 5), '#3f8f4f', mt(0, 3)], [sil(0.2, 0.2, 1.1, 8), '#3f8f4f', mt(0.75, 2.1)], [sil(0.2, 0.2, 0.6, 8), '#3f8f4f', mt(0.45, 1.6, 0, 1, 1, 1, 0, 0, PI / 2)], [sil(0.2, 0.2, 0.9, 8), '#3f8f4f', mt(-0.7, 1.9)], [sil(0.2, 0.2, 0.55, 8), '#3f8f4f', mt(-0.42, 1.45, 0, 1, 1, 1, 0, 0, PI / 2)], [new T.SphereGeometry(0.16, 8, 5), '#ff5aa0', mt(0, 3.3)]]
            : y === 'uzay' ? [[sil(0.25, 0.45, 6, 8), '#3a4466', mt(0, 3)], [new T.SphereGeometry(0.45, 10, 8), '#ff3fd8', mt(0, 6.3)], [sil(0.5, 0.5, 0.15, 10), '#3ff0ff', mt(0, 4.4)]]
            : [[sil(0.12, 0.24, 2.6, 6), '#5d4128', mt(0, 1.2)]].concat([0, 1, 2, 3, 4].map((i) => { // çam (v618): kat kat dal etekleri — uçlar aşağı sarkar, dip koyu, uç açık
                const R = 2.05 - i * 0.38, H = 1.9 - i * 0.12, y0 = 1.35 + i * 1.12, n = 9, O = [], a0 = i * 0.7; for (let j = 0; j < n; j++) { const a = a0 + j / n * PI * 2, b = a0 + (j + 1) / n * PI * 2, m = (a + b) / 2, q = 0.86 + ((j * 7 + i * 3) % 5) * 0.06, d = -0.22 - ((j * 3 + i) % 4) * 0.07; const t = [0, H, 0], A = [Math.cos(a) * R * 0.62, 0.24, Math.sin(a) * R * 0.62], B = [Math.cos(b) * R * 0.62, 0.24, Math.sin(b) * R * 0.62], M1 = [Math.cos(m) * R * q, d, Math.sin(m) * R * q]; [t, M1, A, t, B, M1].forEach((v) => O.push(v[0], v[1], v[2])); }
                const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(O, 3)); g.computeVertexNormals(); const kr = y === 'kar', r0 = C(kr ? '#dfe9f2' : '#1f4a26'), r1 = C(kr ? '#ffffff' : '#5c9440'), rk = new T.Color(); return [g, '#fff', mt(0, y0), (x, yy, z) => rk.copy(r0).lerp(r1, kr ? (yy > 0.6 ? 0.2 : 1) : Math.min(1, Math.hypot(x, z) / R * 0.85 + i * 0.04)).clone()]; })));
        function temaEk(y, tb) { // temaya özel süsler (tek birleşik ağ + gerekirse bir parçacık bulutu)
            if (y === 'kar') { // ❄️ yağan kar: 18 m yüksekliğe yayılmış tek nokta bulutu, karede aşağı kayar (9 m'de bir sarar)
                const n = 1400, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([(rnd() - 0.5) * 26, rnd() * 18, 6 - rnd() * (M + 14)], i * 3); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3));
                karP = new T.Points(g, new T.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, depthWrite: false, map: tuval(32, 32, (c) => { const z = c.createRadialGradient(16, 16, 0, 16, 16, 16); z.addColorStop(0, '#fff'); z.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = z; c.fillRect(0, 0, 32, 32); }) })); karP.frustumCulled = false; karP.visible = kal0 < 3; saha.add(karP);
                const q = []; [[9.5, 2.5], [-9.5, -6]].forEach((p) => { q.push([new T.SphereGeometry(0.55, 12, 8), '#ffffff', mt(p[0], 0.45, p[1])], [new T.SphereGeometry(0.4, 12, 8), '#ffffff', mt(p[0], 1.15, p[1])], [new T.SphereGeometry(0.28, 12, 8), '#ffffff', mt(p[0], 1.65, p[1])], [new T.ConeGeometry(0.06, 0.3, 8), '#ff7a1a', mt(p[0] + (p[0] > 0 ? -0.3 : 0.3), 1.65, p[1], 1, 1, 1, 0, 0, p[0] > 0 ? PI / 2 : -PI / 2)], [sil(0.2, 0.24, 0.24, 12), '#e8483f', mt(p[0], 1.95, p[1])], [new T.SphereGeometry(0.04, 6, 4), '#111', mt(p[0] + (p[0] > 0 ? -0.24 : 0.24), 1.72, p[1] - 0.1)], [new T.SphereGeometry(0.04, 6, 4), '#111', mt(p[0] + (p[0] > 0 ? -0.24 : 0.24), 1.72, p[1] + 0.1)]); });
                ekle(saha, birles(q), vMat, 0, 0, 0, 1);
            } else if (y === 'kale') { // 🏰 surlar + kuleler + sancaklar hedeflerin arkasında
                const Z = -M - 13, fl = [], q = [[kut(70, 7, 2), '#a89b88', mt(0, 3.5, Z)]]; for (let x = -34; x < 35; x += 1.8) q.push([kut(1, 1, 2), '#a89b88', mt(x, 7.5, Z)]);
                [-24, -11, 11, 24].forEach((x) => { q.push([sil(2.2, 2.5, 11, 14), '#9c8f7c', mt(x, 5.5, Z - 0.6)], [new T.ConeGeometry(2.9, 4, 14), '#b8432f', mt(x, 13, Z - 0.6)]); fl.push([x, 17.2, Z - 0.6, 1.6, 0.9, '#ffd23a']); q.push([kut(0.1, 2.4, 0.1), '#333', mt(x, 16, Z - 0.6)]); });
                [-17, -5, 5, 17].forEach((x, i) => q.push([kut(2.2, 4.2, 0.08), ['#2f6bd8', '#c8332b', '#2d7444', '#ff7a1a'][i], mt(x, 4, Z + 1.05)], [kut(2.5, 0.2, 0.2), '#5a3a22', mt(x, 6.15, Z + 1.05)]));
                [-1, 1].forEach((s) => [2, -M / 2, -M + 1].forEach((z) => q.push([sil(0.07, 0.09, 2, 8), '#5a3a22', mt(s * 9.6, 1, z)], [new T.ConeGeometry(0.16, 0.45, 8), '#ffb21a', mt(s * 9.6, 2.25, z)])));
                ekle(saha, birles(q), vMat, 0, 0, 0, 1); saha.add(bayrakAg(fl));
            } else if (y === 'uzay') { // 🪐 halkalı gezegen + neon hedef halkaları
                const pl = ekle(saha, new T.SphereGeometry(60, 32, 24), BM({ fog: false, map: tuval(256, 128, (g, w, h) => { for (let yy = 0; yy < h; yy += 8) { g.fillStyle = 'hsl(' + (255 + Math.sin(yy) * 25) + ',55%,' + (40 + (yy % 24)) + '%)'; g.fillRect(0, yy, w, 8); } }) }), -110, 95, -M - 320);
                const hl = ekle(saha, new T.RingGeometry(78, 112, 64), BM({ color: C('#ffc98a'), side: T.DoubleSide, transparent: true, opacity: 0.55, fog: false }), pl.position.x, pl.position.y, pl.position.z); hl.rotation.set(1.2, 0.2, 0.3);
                const nm = BM({ color: C('#3ff0ff'), fog: false }), w = YUZ[M] / 100; for (let j = 0; j < NH; j++) ekle(saha, new T.TorusGeometry(w * 0.6, 0.025, 6, 48), nm, xOf(j), HY, -M + 0.02);
            }
        }
        // 🎈 özel hedefler (v596): yalnız görünüş. Balon: her ok bir balon patlatır (seri başında dolar). Dönen: renkli çerçeve döner. Canavar: hedef canavarın karnı, vurulunca "AH!". Elma: X/10 elmayı ikiye ayırır.
        const ozTip = (hd, j) => (hd === 'karisik' ? ['balon', 'donen', 'canavar', 'elma'][j % 4] : hd);
        function ozelKur(hd) {
            if (hd === 'klasik') return; const w = YUZ[M] / 100;
            for (let j = 0; j < NH; j++) {
                const t = ozTip(hd, j), x = xOf(j), o = { t, j }; ozel[j] = o;
                if (t === 'balon') { const R0 = w * 0.62 + 0.09, im = new T.InstancedMesh(new T.SphereGeometry(0.075, 12, 9), toon({ color: 0xffffff }), 8); im.position.set(x, HY, -M + 0.05); im.frustumCulled = false; saha.add(im); o.im = im; o.b = []; ['#e8483f', '#ffd23a', '#2fa4dd', '#3fbf5f', '#ff7ac0', '#8b5cf6', '#ff7a1a', '#14b8a6'].forEach((c, i) => { const a = i / 8 * PI * 2 + 0.2; o.b.push({ x: Math.cos(a) * R0, y: Math.sin(a) * R0, p: 0, v: true, id: i }); im.setColorAt(i, C(c)); }); balonYaz(o); }
                else if (t === 'donen') { const l = []; for (let i = 0; i < 12; i++) l.push([new T.RingGeometry(w * 0.56 + 0.02, w * 0.56 + 0.13, 6, 1, i / 12 * PI * 2, PI * 2 / 12 * 0.86), ['#e8483f', '#ffd23a', '#2fa4dd', '#3fbf5f'][i % 4], null]); const m = ekle(saha, birles(l), BM({ vertexColors: true, side: T.DoubleSide }), x, HY, -M + 0.03); o.g = m; }
                else if (t === 'canavar') { const b = w * 0.56, G = '#6fd04a', q = hp[j]; [-1, 1].forEach((s) => { q.push([new T.SphereGeometry(b * 0.32, 12, 9), '#ffffff', mt(x + s * b * 0.42, HY + b * 1.05, -M + 0.02)], [new T.SphereGeometry(b * 0.15, 10, 8), '#111111', mt(x + s * b * 0.38, HY + b * 1.02, -M + 0.2)], [new T.ConeGeometry(b * 0.16, b * 0.5, 8), G, mt(x + s * b * 0.62, HY + b * 1.42, -M + 0.02, 1, 1, 1, 0, 0, -s * 0.5)], [sil(b * 0.1, b * 0.12, b * 0.9, 8), G, mt(x + s * b * 1.3, HY - b * 0.15, -M + 0.06, 1, 1, 1, 0, 0, s * 0.9)], [new T.SphereGeometry(b * 0.16, 8, 6), G, mt(x + s * b * 1.62, HY - b * 0.48, -M + 0.06)]); });
                    q.push([new T.RingGeometry(w * 0.53, b * 1.22, 40, 1), G, mt(x, HY, -M + 0.004)], [new T.RingGeometry(b * 1.18, b * 1.26, 40, 1), '#3f8f2a', mt(x, HY, -M + 0.005)]); for (let i = 0; i < 7; i++) q.push([new T.ConeGeometry(b * 0.08, b * 0.2, 4), '#ffffff', mt(x - b * 0.55 + i * b * 0.18, HY - b * 1.02, -M + 0.02, 1, 1, 1, PI)]); o.bal = null; }
                else if (t === 'elma') { const g = new T.Group(); g.position.set(x + w * 0.56 + 0.2, HY + w * 0.18, -M + 0.16); saha.add(g); o.y = []; [-1, 1].forEach((sg) => { const l = [[new T.SphereGeometry(0.2, 14, 10, sg > 0 ? 0 : PI, PI), '#d63a2f'], [new T.CircleGeometry(0.19, 16), '#fff4d8', mt(0, 0, 0, 1, 1, 1, 0, sg > 0 ? -PI / 2 : PI / 2)]]; if (sg > 0) l.push([sil(0.015, 0.015, 0.12, 6), '#5a3a22', mt(0.01, 0.24, 0)], [new T.SphereGeometry(0.05, 8, 5), '#3fbf5f', mt(0.06, 0.27, 0, 1.4, 0.5, 0.8)]); o.y.push(ekle(g, birles(l), tMat)); }); hp[j].push([kut(0.05, 0.05, 0.2), '#7a5a32', mt(x + w * 0.56 + 0.2, HY + w * 0.18 - 0.22, -M + 0.06)]); o.g = g; o.d = 0; }
            }
        }
        function balonYaz(o) { const q = new T.Object3D(); o.b.forEach((b) => { const t = b.p ? zmn - b.p : 0, k = !b.v ? 0 : b.p ? 1 + t * 3 : 1; q.position.set(b.x, b.y + (b.p ? 0 : Math.sin(zmn * 2 + b.id) * 0.02), 0.06); q.scale.set(k, k * 1.2, k); q.updateMatrix(); o.im.setMatrixAt(b.id, q.matrix); }); o.im.instanceMatrix.needsUpdate = true; if (o.im.instanceColor) o.im.instanceColor.needsUpdate = true; }
        function ozelSifirla(j) { const o = ozel[j]; if (!o) return; if (o.b) { o.b.forEach((b) => { b.v = true; b.p = 0; }); balonYaz(o); } if (o.y) { o.d = 0; o.y.forEach((h) => { h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); }); } }
        function ozelVur(j, v) {
            const o = ozel[j]; if (!o || v === 'M') return;
            if (o.b) { const m = o.b.find((q) => q.v && !q.p); if (m) { m.p = zmn; ses(1); } }
            else if (o.t === 'donen') o.hz = 6;
            else if (o.t === 'canavar') o.bal = zmn;
            else if (o.y && (v === 'X' || v === '10') && !o.d) o.d = zmn;
        }
        function ozelKare(dt) {
            ozel.forEach((o) => { if (!o) return;
                if (o.b) { o.b.forEach((b) => { if (b.p && zmn - b.p >= 0.15) b.v = false; }); balonYaz(o); }
                else if (o.t === 'donen') { o.hz = Math.max(0.6, (o.hz || 0.6) - dt * 3); o.g.rotation.z += dt * o.hz; }
                else if (o.t === 'canavar') { const t = o.bal == null ? 9 : zmn - o.bal; if (t < 1.2 && !o.sp) { o.sp = new T.Sprite(new T.SpriteMaterial({ map: yaziT('AH!', 256, 128, '#111', '#ffd23a'), fog: false })); o.sp.scale.set(0.9, 0.45, 1); o.sp.position.set(xOf(o.j) + 0.9, HY + 1.2, -M + 0.3); saha.add(o.sp); } if (o.sp) { o.sp.visible = t < 1.2; o.sp.position.y = HY + 1.2 + Math.min(t, 0.3) * 0.5; } }
                else if (o.y && o.d) { const t = Math.min(1.2, zmn - o.d); o.y.forEach((h, i) => { const s = i ? 1 : -1; h.position.set(s * t * 0.5, Math.max(0.14 - o.g.position.y, t * 1.1 - t * t * 2.6), 0.05 * t); h.rotation.z = s * Math.min(t, 0.8) * 2; }); } });
        }
        function sahaKur(y, m, hv, rz, nh, hd) {
            hd = hd || 'klasik';
            nh = nh === 6 ? 6 : GRUP;
            hv = HV[hv] ? hv : 'gunes'; rz = rz === 0 || rz === 2 ? rz : 1; const rzD = rz !== ruzS; ruzS = rz; if (rzD || !ruzV) { ruzY = Math.random() < 0.5 ? -1 : 1; ruzV = [0, 2 + Math.floor(Math.random() * 3), 6 + Math.floor(Math.random() * 3)][rz]; }
            if (saha && y === yer && m === M && hv === hava && nh === NH && hd === hdT) return; if (saha) at2(saha); hdT = hd; karP = null; ozel = []; dv = {}; hp = []; hb = []; yuz = []; gos = 0; yer = y; M = m; hava = hv; NH = nh; hatlar.forEach((h, j) => { h.g.position.x = xOf(j); if (j >= NH) kisiKoy(j, null); }); const TX = Math.min(-5.4, xOf(0) - 0.95); saha = new T.Group(); S.add(saha); cimen = null; yag = null; bay = []; sd = 7; const cim = y !== 'salon', W = 15.5, H0 = TEMA[y] || HV[hv]; gunP = cim ? H0.gp : [2, 16, 8];
            const cz = [], tb = [], adim = M > 20 ? 10 : 5, tabela = (n, yy) => { tb.push([kut(0.76, 0.4, 0.04), '#26282b', mt(TX, yy, -n)], [kut(0.05, yy, 0.05), '#26282b', mt(TX, yy / 2, -n)]); ekle(saha, new T.PlaneGeometry(0.72, 0.36), BM({ map: yaziT(n + ' m', 256, 128, '#fff', '#e2600a') }), TX, yy, -n + 0.03); };
            for (let n = 0; n <= M; n += adim) { cz.push([new T.PlaneGeometry(11, n ? 0.05 : 0.1), '#ffffff', mt(0, 0.008, -n, 1, 1, 1, -PI / 2)]); if (n) tabela(n, 0.55); }
            if (M % adim) { cz.push([new T.PlaneGeometry(11, 0.06), '#ff7a1a', mt(0, 0.009, -M, 1, 1, 1, -PI / 2)]); tabela(M, 1.05); }
            for (let j = 0; j < NH; j++) { // hedef ayakları
                const x = xOf(j), w = YUZ[M] / 100, b = w > 1 ? 1.4 : 1.2, th = '#a8733f';
                hp[j] = []; { const n = 15, d = b / n, L0 = cim ? ['#d9b368', '#cfa558', '#e2c07c'] : ['#3a3f47', '#31353c', '#434953']; for (let q = 0; q < n; q++) hp[j].push([kut(b - (q % 2) * 0.008, d * 0.94, 0.2 - (q * 7 % 3) * 0.006), L0[q * 5 % 3], mt(x, HY - b / 2 + (q + 0.5) * d, -M - 0.112)]); hp[j].push([kut(b - 0.03, b - 0.02, 0.16), cim ? '#8d6a30' : '#1d2025', mt(x, HY, -M - 0.115)]); [-1, 1].forEach((q) => hp[j].push([kut(0.05, b + 0.1, 0.25), th, mt(x + q * (b / 2 + 0.02), HY, -M - 0.125)], [kut(b + 0.09, 0.05, 0.25), th, mt(x, HY + q * (b / 2 + 0.02), -M - 0.125)])); } /* preslenmiş kat kat tabla + ahşap çerçeve */ hp[j].push([kut(0.07, 2.05, 0.07), th, mt(x - 0.5, 1, -M - 0.3, 1, 1, 1, 0.13)], [kut(0.07, 2.05, 0.07), th, mt(x + 0.5, 1, -M - 0.3, 1, 1, 1, 0.13)], [kut(0.07, 2, 0.07), th, mt(x, 0.95, -M - 0.75, 1, 1, 1, -0.33)], [kut(1.15, 0.07, 0.1), th, mt(x, HY - b / 2 - 0.07, -M - 0.12)]);
                const c = ekle(saha, new T.PlaneGeometry(w * KG, w * KG), hedefM, x, HY, -M, 2); c.userData.h = 1; yuz[j] = c;
                if (cim) { const ty = HY + b / 2 + 0.95; hp[j].push([kut(0.025, 0.95, 0.025), '#26282b', mt(x + b / 2 - 0.05, ty - 0.475, -M - 0.14)]); hb[j] = [x + b / 2 - 0.05, ty, -M - 0.14, 0.36, 0.22, '#ffd91f']; } // hedef bayrağı: rüzgârı gösterir
            }
            ozelKur(hd);
            tribun(tb, cim); ekle(saha, birles(cz), vMat, 0, 0, 0, 2);
            if (y === 'cim' && hv === 'gece') { // 💡 projektör kuleleri: direkler ortak ağda, lambalar parlak tek ağ, ışık halesi tek nokta bulutu
                const lm = [], hz = [], zs = M > 20 ? [4, -M / 2, -M - 3] : [4, -M - 3]; [-1, 1].forEach((s) => zs.forEach((z) => { const x = s * 12.2; tb.push([kut(0.28, 10.4, 0.28), '#4a4f57', mt(x, 5.2, z)], [kut(0.4, 1.25, 2.5), '#24272c', mt(x, 10.6, z)]); for (let r = 0; r < 2; r++) for (let q = 0; q < 3; q++) { lm.push([new T.PlaneGeometry(0.62, 0.42), '#fffbe6', mt(x - s * 0.21, 10.3 + r * 0.55, z - 0.75 + q * 0.75, 1, 1, 1, 0, -s * PI / 2)]); } hz.push(x - s * 0.5, 10.6, z); }));
                ekle(saha, birles(lm), BM({ vertexColors: true, fog: false, side: T.DoubleSide }));
                const hg = new T.BufferGeometry(); hg.setAttribute('position', new T.Float32BufferAttribute(hz, 3)); const ha = new T.Points(hg, new T.PointsMaterial({ size: 7, sizeAttenuation: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, map: tuval(128, 128, (g) => { const z = g.createRadialGradient(64, 64, 0, 64, 64, 64); z.addColorStop(0, 'rgba(255,250,225,1)'); z.addColorStop(0.2, 'rgba(255,240,200,.55)'); z.addColorStop(1, 'rgba(255,230,180,0)'); g.fillStyle = z; g.fillRect(0, 0, 128, 128); }) })); ha.frustumCulled = false; saha.add(ha);
            }
            ekle(saha, birles(tb), vMat, 0, 0, 0, 1); if (bay.length) saha.add(bayrakAg(bay)); hAg = hBay = null; hedefAgKur();
            if (cim) {
                S.background = C(H0.gok[1]); S.fog = new T.Fog(0xffffff, H0.sis[1], H0.sis[2]); S.fog.color.copy(C(H0.sis[0])); hemi.color = C(H0.hk); hemi.groundColor = C(H0.hy); hemi.intensity = H0.hi; gun3.color = C(H0.gk); gun3.intensity = H0.gi;
                ekle(saha, new T.SphereGeometry(700, 24, 16), BM({ side: T.BackSide, fog: false, map: gokDoku(H0) }));
                if (y === 'cim' && hv === 'yagmur') { const n = 900, a = new Float32Array(n * 6); for (let i = 0; i < n; i++) { const x = (rnd() - 0.5) * 16, yy = rnd() * 9, z = (rnd() - 0.5) * 22; a.set([x, yy, z, x + 0.03, yy - 0.42, z], i * 6); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(a, 3)); yag = new T.LineSegments(g, new T.LineBasicMaterial({ color: C('#d8e0ea'), transparent: true, opacity: 0.42, depthWrite: false })); yag.frustumCulled = false; yag.visible = kal0 < 3; saha.add(yag); }
                const z = ekle(saha, new T.PlaneGeometry(1200, 1200), new T.MeshLambertMaterial({ color: y === 'cim' && hv === 'yagmur' ? C('#b4bcb4') : 0xffffff, map: tuval(512, 512, ZEMIN[y] || ZEMIN.cim, [200, 200]) }), 0, 0, 0, 2); z.rotation.x = -PI / 2;
                const o = new T.Object3D(), tg = new T.BufferGeometry(); tg.setAttribute('position', new T.Float32BufferAttribute([-0.008, 0, 0, 0.008, 0, 0, 0.006, 0.07, 0.012], 3));
                if (y === 'cim') { cimen = new T.InstancedMesh(tg, cimenSallan(BM({ color: C({ gunes: '#6fa83f', aksam: '#6f8a36', gece: '#1f301c', yagmur: '#58773b' }[hv]), side: T.DoubleSide })), 4500); for (let i = 0; i < 4500; i++) { o.position.set((rnd() - 0.5) * 15, 0, 4 - rnd() * rnd() * 18); o.rotation.y = rnd() * 6.3; o.scale.setScalar(0.5 + rnd() * 0.8); o.updateMatrix(); cimen.setMatrixAt(i, o.matrix); } cimen.frustumCulled = false; cimen.visible = kal0 < 2; saha.add(cimen); }
                const ag = AGAC(y), n = y === 'uzay' ? 40 : y === 'col' ? 70 : 120, or = new T.InstancedMesh(ag, vMat, n);
                for (let i = 0; i < n; i++) { const yan = i < 72, s = 0.75 + rnd() * 0.8; o.position.set(yan ? (i % 2 ? 1 : -1) * (13 + rnd() * 30) : (rnd() - 0.5) * 110, 0, yan ? 14 - rnd() * (M + 45) : -M - 20 - rnd() * 35); o.rotation.y = rnd() * 6; o.scale.setScalar(s); o.updateMatrix(); or.setMatrixAt(i, o.matrix); } or.frustumCulled = false; saha.add(or);
                const dg = new T.PlaneGeometry(1000, 170, 70, 12), p = dg.attributes.position, rk = [], dk = y === 'col' ? 0.45 : y === 'uzay' ? 0.6 : 1; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = p.getY(i) / 85, h = (1 - Math.abs(v)) * (62 + 34 * Math.sin(x * 0.013 + 1) + 22 * Math.sin(x * 0.037) + 10 * Math.sin(x * 0.09 + v * 5)) + (rnd() - 0.5) * 9; p.setXYZ(i, x + (rnd() - 0.5) * 6, Math.max(-2, h * dk), -p.getY(i)); const DR = DAG[y] || DAG.cim, c = C(h > 74 ? DR[0] : h > 48 ? DR[1] : h > 20 ? DR[2] : DR[3]); rk.push(c.r, c.g, c.b); }
                dg.setAttribute('color', new T.Float32BufferAttribute(rk, 3)); const d2 = dg.toNonIndexed(); dg.dispose(); d2.computeVertexNormals(); ekle(saha, d2, new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), 0, 0, -M - 300);
                temaEk(y, tb);
            } else {
                S.background = C('#d9d6cf'); S.fog = null; hemi.color = C('#ffffff'); hemi.groundColor = C('#c9b79c'); hemi.intensity = 0.82; gun3.color = C('#fff8ee'); gun3.intensity = 0.42;
                const LL = M + 16, H = 6, z0 = -M / 2 - 1;
                const z = ekle(saha, new T.PlaneGeometry(W, LL), new T.MeshLambertMaterial({ map: tuval(512, 512, (g, w, h) => { for (let x = 0; x < 8; x++) for (let yy = -1; yy < 3; yy++) { g.fillStyle = 'hsl(' + (29 + rnd() * 5) + ',' + (46 + rnd() * 10) + '%,' + (54 + rnd() * 9) + '%)'; g.fillRect(x * 64, yy * 200 + (x % 3) * 70, 63, 199); } g.globalAlpha = 0.12; g.fillStyle = '#5a3210'; for (let i = 0; i < 400; i++) g.fillRect(rnd() * w, rnd() * h, 1, 20 + rnd() * 60); }, [W / 1.4, LL / 1.4]) }), 0, 0, z0, 2); z.rotation.x = -PI / 2;
                const b = [[kut(W, H, 0.2), '#e9e6df', mt(0, H / 2, -M - 9)], [kut(W, H, 0.2), '#e9e6df', mt(0, H / 2, 7)], [kut(W, 3.4, 0.05), '#41644f', mt(0, 1.7, -M - 5)], [new T.PlaneGeometry(W, LL), '#c9c8c4', mt(0, H, z0, 1, 1, 1, PI / 2)]], is = [];
                [-1, 1].forEach((s) => { b.push([kut(0.2, H, LL), '#e9e6df', mt(s * W / 2, H / 2, z0)], [kut(0.24, 1.3, LL), '#2b2d31', mt(s * W / 2, 0.65, z0)], [kut(0.25, 0.14, LL), '#e2600a', mt(s * W / 2, 1.37, z0)]); for (let q = 4; q > -M - 6; q -= 4) is.push([kut(0.32, 1.2, 2.6), '#cfe6f5', mt(s * W / 2, 4.4, q)]); });
                for (let q = 4; q > -M - 8; q -= 4) { b.push([kut(W, 0.35, 0.18), '#8d9198', mt(0, H - 0.2, q - 2)]); [-4, 0, 4].forEach((x) => is.push([kut(1.6, 0.06, 0.32), '#ffffff', mt(x, H - 0.12, q)])); }
                ekle(saha, birles(b), vMat); ekle(saha, birles(is), BM({ vertexColors: true }));
            }
            isimler = []; for (let j = 0; j < NH; j++) { const k = ekle(saha, new T.PlaneGeometry(0.72, 0.25), BM({ color: 0xffffff }), xOf(j), HY + (YUZ[M] > 100 ? 0.7 : 0.6) + 0.17, -M - 0.02); k.visible = false; isimler.push(k); }
            saplilar = []; sapliYaz(); hatlar.forEach((h) => { h.ad2 = null; });
        }
        const hedefM = new T.MeshLambertMaterial({ map: hedefT }); hedefM.userData.ortak = 1;

        /* ---------- sporcu (ortak geometriler bir kez kurulur) ---------- */
        const lathe = (p, sx) => { const g = new T.LatheGeometry(new T.SplineCurve(p.map((a) => new T.Vector2(a[0], a[1]))).getPoints(18), 20); g.scale(sx, 1, 1); g.computeVertexNormals(); return g; };
        const arasi = (a, b, r1, r2, c) => { const d = b.clone().sub(a), l = d.length(), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); return [[sil(r2, r1, l, 12), c, new T.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1))], [kure, c, mt(a.x, a.y, a.z, r1)], [kure, c, mt(b.x, b.y, b.z, r2)]]; };
        const PAN = '#363a42', BEY = '#ffffff';
        // 🧢 görünüm (v594): ÇİZGİ FİLM okçu — büyük baş, iri gözler, toon gölge (3 basamak) + kalın kenar çizgisi. Her bileşim bir kez kurulur (önbellek).
        // Parçalar taslak ölçüsünde (baş yarıçapı 0.235) kurulur, sonra SB ile büyütülür; kollar son ölçüde.
        const GC = {}, gcAl = (k, f) => GC[k] || (GC[k] = f());
        const TENL = { acik: '#f3cfae', orta: '#e6b48e', bugday: '#c98f62', esmer: '#8d5b3b' }, SACL = { siyah: '#1d1410', kahve: '#5a3520', sari: '#d9a948', kizil: '#a8441f', mavi: '#3b6fd8', pembe: '#e46aa8' };
        const FORMA = { turuncu: ['#ff7a1a', '#1e2026'], siyah: ['#24262a', '#ff7a1a'], beyaz: ['#eceef1', '#1f2f5c'], lacivert: ['#1f2f5c', '#e9ebee'], kirmizi: ['#c8332b', '#ffffff'], yesil: ['#2d7444', '#f2f2f2'], mavi: ['#2f8fd8', '#ffffff'], mor: ['#6b3fd1', '#ffd23a'] }, fOf = (f) => FORMA[f] || FORMA.turuncu;
        const AYK = { beyaz: '#f4f4f2', siyah: '#2a2c31', kirmizi: '#d63a2f', neon: '#b6f23a', pembe: '#ff8fc8', mavi: '#3d8fe6' }, TUY = { beyaz: '#f4f4f2', altin: '#ffd23a', pembe: '#ff7ac0', neon: '#b6f23a', mor: '#8b5cf6' };
        const koyu = (h, k) => { const c = new T.Color(h); c.multiplyScalar(k); return '#' + c.getHexString(); };
        // v618 (kullanıcı: "karakterler gerçek okçu gibi"): basamaklı gölge ve kalın çizgi kalktı; yumuşak ışık, hafif parlama ve gökten gelen kenar ışığı
        const toon = (o) => { const m = new T.MeshPhongMaterial(Object.assign({ shininess: 22, specular: 0x2a2a2a }, o)); m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', 'float kn = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 3.0);\noutgoingLight += kn * 0.34 * (diffuseColor.rgb + 0.12);'); }; return m; }, tMat = toon({ vertexColors: true }); tMat.userData.ortak = 1;
        const cizgi = (m) => { m.castShadow = m.receiveShadow = true; return m; }; // eski kenar çizgisi yerine gerçek gölge
        // v618 oranları: baş boyun ~1/5'i, uzun bacak (gövde GY kadar yukarıda durur, bacak aşağı uzar), geniş omuz, ince bel
        const SB = 1.25, GY = 0.25, LEG = GY / SB, B0 = 0.122, BY0 = 0.925, OMZ0 = 0.74, KAL0 = 0.4, OW0 = 0.17, AZ0 = OW0 * 0.92, KB = new T.SphereGeometry(1, 14, 10), KF = new T.SphereGeometry(1, 10, 7);
        const yum = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, gs = (x, c, w) => Math.exp(-((x - c) * (x - c)) / (w * w));
        // baş yontusu: birim yön (x yan, y yukarı, −z yüz) → yüzey noktası. Şakak, elmacık, göz çukuru, burun, dudak, çene burada.
        const bas0 = (x, y, z) => { const f = -z, ax = Math.abs(x), on = yum(0.1, 0.75, f), ge = yum(0.1, 0.8, -f); let X = x * 0.82, Y = y * 1.12, Z = z * 0.98;
            X *= 1 - 0.36 * yum(0.05, 0.95, -y); if (y < 0) { Z *= 1 - ge * 0.42 * yum(0, 0.8, -y); Z -= on * 0.1 * gs(y, -0.82, 0.25) * gs(x, 0, 0.35); }
            const o = on * (-0.075 * gs(ax, 0.36, 0.17) * gs(y, 0.09, 0.15) + 0.035 * gs(y, 0.3, 0.12) + 0.2 * gs(x, 0, 0.1) * gs(y, -0.17, 0.12) + 0.1 * gs(x, 0, 0.085) * gs(y, 0.03, 0.17) + 0.04 * gs(ax, 0.17, 0.08) * gs(y, -0.21, 0.07) + 0.045 * gs(ax, 0.46, 0.2) * gs(y, -0.16, 0.2) + 0.05 * gs(x, 0, 0.26) * gs(y, -0.46, 0.13)); return V(X, Y, Z - o); };
        // uzuv: nokta + yarıçap dizisinden yumuşak tüp (uçları kapalı)
        const uzuv = (p, r0, c, n, f) => { n = n || 12; const G = new T.BufferGeometry(), O = [], I = [], cu = p.length > 2 ? new T.CatmullRomCurve3(p) : new T.LineCurve3(p[0], p[1]), S = p.length > 2 ? (p.length - 1) * (n < 8 ? 2 : 3) : 2; const N0 = V(1, 0, 0.001);
            for (let i = 0; i <= S; i++) { const u = i / S, q = cu.getPoint(u), t = cu.getTangent(u), a = V(0, 0, 0).crossVectors(t, N0).normalize(), b = V(0, 0, 0).crossVectors(a, t).normalize(), e = u * (r0.length - 1), k = Math.min(r0.length - 2, Math.floor(e)), w = e - k, R = mix(r0[k], r0[k + 1], w * w * (3 - 2 * w)); for (let j = 0; j < n; j++) { const h = j / n * PI * 2; O.push(q.x + (a.x * Math.cos(h) + b.x * Math.sin(h)) * R, q.y + (a.y * Math.cos(h) + b.y * Math.sin(h)) * R, q.z + (a.z * Math.cos(h) + b.z * Math.sin(h)) * R); } }
            for (let i = 0; i < S; i++) for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; I.push(a, a + n, b, b, a + n, b + n); }
            const s0 = O.length / 3, q0 = cu.getPoint(0), q1 = cu.getPoint(1); O.push(q0.x, q0.y, q0.z, q1.x, q1.y, q1.z); for (let j = 0; j < n; j++) { I.push(s0, j, (j + 1) % n, s0 + 1, S * n + (j + 1) % n, S * n + j); }
            G.setAttribute('position', new T.Float32BufferAttribute(O, 3)); G.setIndex(I); G.computeVertexNormals(); return [G, c, null, f]; };
        const HM = new T.Matrix4().makeTranslation(0, BY0, 0).multiply(new T.Matrix4().makeRotationY(-0.16)), bm = (m) => HM.clone().multiply(m), HMS = HM.clone().multiply(new T.Matrix4().makeScale(0.93, 1.1, 1.08)), bh = (m) => HMS.clone().multiply(m), bv = (x, y, z) => V(x, y, z).applyMatrix4(HM);
        const yz = (az, el, d) => bas0(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(B0 * (d == null ? 1 : d)); // baş yüzeyinde nokta (yüz −z'ye, hafif kameraya dönük)
        const yon = (p, sx, sy, sz, rz) => new T.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new T.Matrix4().lookAt(p.clone().multiplyScalar(2), p, UP)).multiply(new T.Matrix4().makeRotationZ(rz || 0)).multiply(new T.Matrix4().makeScale(sx, sy, sz));
        const olc = (g) => { g.scale(SB, SB, SB); return g; };
        const kapsul = (a, b, r1, r2, c) => { const d = b.clone().sub(a), l = d.length(), q = new T.Quaternion().setFromUnitVectors(UP, d.clone().normalize()); return [[sil(r2, r1, l, 10), c, new T.Matrix4().compose(a.clone().addScaledVector(d, 0.5), q, V(1, 1, 1))], [KB, c, mt(a.x, a.y, a.z, r1)], [KB, c, mt(b.x, b.y, b.z, r2)]]; };
        const SAPKASIZ = { yok: 1, bant: 1, vizor: 1 };
        // baş ve saç ağları (bir kez): saç kabuğu alın çizgisinde deriye iner, tel tel ton farkı
        const kafaG = (() => { const g = new T.SphereGeometry(1, 28, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = bas0(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); return g; })();
        const kafaRenk = (TN) => { const a = C(TN), k = new T.Color(); return (x, y, z) => { const f = z < 0 ? 1 : 0; k.copy(a); const e = f * (gs(Math.abs(x), 0.42, 0.17) * gs(y, -0.27, 0.16) * 0.3 + gs(x, 0, 0.1) * gs(y, -0.2, 0.1) * 0.16); k.r = mix(k.r, 0.86, e * 0.6); k.g *= 1 - e * 0.42; k.b *= 1 - e * 0.4; const go = 1 - f * 0.2 * gs(Math.abs(x), 0.3, 0.14) * gs(y, 0.12, 0.09) - 0.22 * yum(-0.6, -1.05, y); k.multiplyScalar(go); return k; }; };
        const sacG = (() => { const q = new T.SphereGeometry(1, 34, 20).toNonIndexed(), p = q.attributes.position, O = [];
            const cz = (x, y, z) => { const f = -z; return y - (f > 0 ? mix(0.02, 0.56, yum(0.1, 0.72, f)) - 0.32 * gs(Math.abs(x), 0.8, 0.16) * yum(0.75, 0.2, f) : mix(0.02, -0.62, yum(0, 0.6, -f))); };
            const n = (x, y, z) => { const d = cz(x, y, z), a = Math.atan2(x, z), k = 1.0 + 0.105 * yum(-0.02, 0.3, d) + 0.014 * Math.sin(a * 23 + y * 7) * yum(0, 0.2, d); return bas0(x, y, z).multiplyScalar(k); };
            for (let i = 0; i < p.count; i += 3) { const v = [0, 1, 2].map((j) => [p.getX(i + j), p.getY(i + j), p.getZ(i + j)]); if (v.every((u) => cz(u[0], u[1], u[2]) < -0.06)) continue; v.forEach((u) => { const w = n(u[0], u[1], u[2]); O.push(w.x, w.y, w.z); }); }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(O, 3)); g.computeVertexNormals(); // yüzler arası yumuşat
            const N = g.attributes.normal, m = {}; for (let i = 0; i < O.length / 3; i++) { const k = [0, 1, 2].map((j) => Math.round(O[i * 3 + j] * 500)).join(); (m[k] = m[k] || []).push(i); } Object.values(m).forEach((l) => { const a = V(0, 0, 0); l.forEach((i) => a.add(V(N.getX(i), N.getY(i), N.getZ(i)))); a.normalize(); l.forEach((i) => N.setXYZ(i, a.x, a.y, a.z)); }); return g; })();
        const sacTel = (x, y, z) => 0.82 + 0.34 * Math.abs(Math.sin(Math.atan2(x, z) * 17 + y * 5)) + 0.2 * yum(0.3, 1, y);
        // gövde: bacaklar, ayakkabı, kemer, boyun, baş, kulaklar, saç
        function govG(g) { return gcAl('g' + [g.ten, g.sac, g.stil, g.sapka, g.goz, g.gozs, g.agiz, g.boya, g.alt, g.ayk, g.tak, g.alt === 'etek' ? g.forma : '', g.ifade].join(), () => {
            const TN = TENL[g.ten] || TENL.orta, SC = SACL[g.sac] || SACL.siyah, PN = '#2b2f37', B = B0, l = [], Y0 = -LEG;
            const ALT = g.alt || 'pantolon', pan = ALT === 'pantolon', kiv = (x, y, z) => 0.86 + 0.2 * Math.abs(Math.sin(y * 46 + z * 9)) * (y < 0.12 ? 1 : 0.35); // kumaş kıvrımı
            [-1, 1].forEach((s) => { const z0 = s * OW0 * 0.46, z1 = s * AZ0 * 0.86, z2 = s * AZ0, k = V(0, KAL0 + 0.01, z0), t = V(0.012, KAL0 - 0.12, mix(z0, z1, 0.45)), d = V(0.022, 0.115, z1), b = V(0.0, -0.02, mix(z1, z2, 0.6)), a = V(-0.004, Y0 + 0.075, z2);
                l.push(uzuv([k, t, d, b, a], pan ? [0.085, 0.083, 0.063, 0.062, 0.05] : [0.078, 0.074, 0.053, 0.055, 0.034], pan ? PN : TN, 12, pan ? kiv : null));
                if (ALT === 'sort') l.push(uzuv([k, t, V(0.017, KAL0 - 0.2, mix(z0, z1, 0.75))], [0.09, 0.09, 0.088], PN, 12)); if (!pan) l.push([sil(0.04, 0.038, 0.07, 12), '#f4f4f2', mt(-0.004, Y0 + 0.085, z2)]);
                // koşu ayakkabısı: topuk, burun, bilek, taban çizgisi, bağcık
                const AY = AYK[g.ayk] || AYK.beyaz; l.push([KB, AY, mt(0.03, Y0 + 0.036, z2, 0.105, 0.036, 0.044)], [KB, AY, mt(-0.02, Y0 + 0.052, z2, 0.052, 0.046, 0.04)], [sil(0.041, 0.043, 0.04, 12), koyu(AY, 0.8), mt(-0.006, Y0 + 0.082, z2)], [KB, koyu(AY, 0.72), mt(0.105, Y0 + 0.028, z2, 0.034, 0.024, 0.037)]); for (let i = 0; i < 3; i++) l.push([kut(0.007, 0.006, 0.046), i === 1 && g.ayk === 'beyaz' ? '#ff7a1a' : '#e9ecef', mt(0.03 + i * 0.022, Y0 + 0.077 - i * 0.0075, z2, 1, 1, 1, 0, 0, -0.35)]); });
            if (ALT === 'etek') l.push([lathe([[0.122, KAL0 + 0.03], [0.165, KAL0 - 0.07], [0.215, KAL0 - 0.17], [0.0001, KAL0 - 0.17]], 0.85), fOf(g.forma)[1], null, (x, y, z) => 0.8 + 0.28 * Math.abs(Math.sin(Math.atan2(x, z) * 9))]);
            l.push([sil(1, 1, 0.032, 28), '#17191d', mt(0, KAL0 + 0.012, 0, 0.1, 1, 0.137)], [kut(0.012, 0.03, 0.04), '#c9ced6', mt(0.1, KAL0 + 0.012, 0)], uzuv([V(0, OMZ0 - 0.03, 0), V(0.002, OMZ0 + 0.03, -0.002), V(0.006, OMZ0 + 0.1, -0.008)], [0.066, 0.046, 0.047], TN, 14, (x, y) => 0.84 + 0.1 * yum(OMZ0, OMZ0 + 0.03, y)), [kafaG, TN, bm(mt(0, 0, 0, B)), kafaRenk(TN)]);
            [-1, 1].forEach((s) => { const p = yz(s * 1.62, -0.02, 1.0); l.push([KB, TN, bm(mt(p.x, p.y, p.z, B * 0.07, B * 0.2, B * 0.12, 0.2, -s * 0.35)), (x) => 0.92], [KF, koyu(TN, 0.74), bm(mt(p.x + s * B * 0.045, p.y, p.z - B * 0.02, B * 0.03, B * 0.11, B * 0.06, 0.2, -s * 0.35))]); });
            l.push([sacG, SC, bm(mt(0, 0, 0, B)), sacTel]);
            if (SAPKASIZ[g.sapka] && g.stil !== 'at') for (let i = -3; i <= 3; i++) { const p = yz(i * 0.2, 0.6 - Math.abs(i) * 0.03, 1.07); l.push([KB, SC, bm(mt(p.x, p.y, p.z, B * 0.13, B * 0.17, B * 0.075, 0.55, 0, i * 0.14 - 0.25)), (x, y) => 0.85 + 0.2 * y]); } // perçem
            if (g.stil === 'at') { l.push(uzuv([bv(0, B * 0.5, B * 0.92), bv(0, B * 0.42, B * 1.38), bv(0, -B * 0.35, B * 1.55), bv(0, -B * 1.25, B * 1.35)], [B * 0.13, B * 0.24, B * 0.25, B * 0.05], SC, 10, (x, y, z) => 0.8 + 0.35 * Math.abs(Math.sin(x * 160)))); }
            else if (g.stil === 'topuz') l.push([KB, SC, bm(mt(0, B * 0.98, B * 0.62, B * 0.36)), (x, y, z) => 0.8 + 0.3 * Math.abs(Math.sin(Math.atan2(x, y) * 7))]);
            else if (g.stil === 'uzun') l.push([KB, SC, bm(mt(0, -B * 0.55, B * 0.62, B * 0.78, B * 1.15, B * 0.42)), (x, y) => 0.78 + 0.35 * Math.abs(Math.sin(x * 14))], ...[-1, 1].map((s) => uzuv([bv(s * B * 0.74, B * 0.2, B * 0.12), bv(s * B * 0.82, -B * 0.6, B * 0.2), bv(s * B * 0.7, -B * 1.35, B * 0.2)], [B * 0.16, B * 0.2, B * 0.08], SC, 8)));
            else if (g.stil === 'kivircik') for (let i = 0; i < 16; i++) { const a = i * 2.4, e = 0.15 + (i % 4) * 0.33, p = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(B * 1.0); if (p.z < -B * 0.45 && p.y < B * 0.55) continue; l.push([KB, SC, bm(mt(p.x, p.y + B * 0.05, p.z + B * 0.04, B * 0.24))]); }
            else if (g.stil === 'iki') [-1, 1].forEach((s) => { for (let i = 0; i < 6; i++) l.push([KB, SC, bm(mt(s * B * (0.84 + i * 0.03), -B * (0.05 + i * 0.26), B * 0.28, B * (0.2 - i * 0.012), B * 0.17, B * (0.19 - i * 0.012), 0, 0, i % 2 ? 0.35 : -0.35)), (x, y) => 0.85 + 0.2 * y]); });
            if (g.tak === 'tac') { l.push([sil(B * 0.62, B * 0.55, B * 0.22, 14), '#f3c43c', bm(mt(0, B * 0.98, B * 0.05))]); for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2; l.push([new T.ConeGeometry(B * 0.11, B * 0.26, 5), '#f3c43c', bm(mt(Math.sin(a) * B * 0.58, B * 1.2, B * 0.05 + Math.cos(a) * B * 0.58))], [KF, i % 2 ? '#e8483f' : '#3d8fe6', bm(mt(Math.sin(a) * B * 0.63, B * 0.98, B * 0.05 + Math.cos(a) * B * 0.63, B * 0.06))]); } }
            else if (g.tak === 'kedi' || g.tak === 'tavsan') [-1, 1].forEach((s) => { const kd = g.tak === 'kedi', c = kd ? SC : '#f4f4f2', p = bv(s * B * 0.55, B * (kd ? 1.04 : 1.05), B * 0.05); if (kd) l.push([new T.ConeGeometry(B * 0.26, B * 0.42, 4), c, new T.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new T.Matrix4().makeRotationZ(-s * 0.35))], [new T.ConeGeometry(B * 0.14, B * 0.26, 4), '#ff9cc0', new T.Matrix4().makeTranslation(p.x - 0.01, p.y - B * 0.03, p.z - B * 0.06).multiply(new T.Matrix4().makeRotationZ(-s * 0.35))]); else l.push([KB, c, new T.Matrix4().makeTranslation(p.x, p.y + B * 0.35, p.z).multiply(new T.Matrix4().makeRotationZ(-s * 0.2)).multiply(new T.Matrix4().makeScale(B * 0.17, B * 0.55, B * 0.12))], [KF, '#ff9cc0', new T.Matrix4().makeTranslation(p.x - 0.012, p.y + B * 0.35, p.z - B * 0.07).multiply(new T.Matrix4().makeRotationZ(-s * 0.2)).multiply(new T.Matrix4().makeScale(B * 0.09, B * 0.42, B * 0.06))]); });
            else if (g.tak === 'boynuz') { const p = yz(0.42, 0.62, 0.98); l.push([new T.ConeGeometry(B * 0.11, B * 0.55, 8), '#fff1c4', bm(new T.Matrix4().makeTranslation(p.x, p.y + B * 0.15, p.z).multiply(new T.Matrix4().makeRotationX(-0.55)))], [new T.TorusGeometry(B * 0.09, B * 0.02, 4, 10), '#f3c43c', bm(new T.Matrix4().makeTranslation(p.x, p.y + B * 0.08, p.z - B * 0.03).multiply(new T.Matrix4().makeRotationX(PI / 2 - 0.55)))]); }
            const a = birles(l), b = yuzL(g), P = [], N = [], K = []; [a, b].forEach((q, i) => { [[P, 'position'], [N, 'normal'], [K, 'color']].forEach((z) => { const r = q.attributes[z[1]].array; for (let n = 0; n < r.length; n++) z[0].push(r[n]); }); });
            const m = new T.BufferGeometry(); m.setAttribute('position', new T.Float32BufferAttribute(P, 3)); m.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); m.setAttribute('color', new T.Float32BufferAttribute(K, 3)); olc(m);
            return m;
        }); }
        // yüz (çizgisiz, küçük parçalar): gözler, parıltı, kaş, yanak, burun, ağız, gözlük
        function yuzL(g) {
            const TN = TENL[g.ten] || TENL.orta, SC = SACL[g.sac] || SACL.siyah, B = B0, l = [], K0 = '#0d0907';
            const GZ = g.ifade === 'mutlu' ? 'mutlu' : g.ifade === 'saskin' ? 'saskin' : g.gozs || 'normal', AG = g.ifade === 'mutlu' ? 'kocaman' : g.ifade === 'saskin' ? 'o' : g.agiz || 'gul';
            [-1, 1].forEach((s) => { const az = s * 0.37; let p;
                if (GZ === 'mutlu') { p = yz(az, 0.05, 1.0); l.push([new T.TorusGeometry(1, 0.2, 5, 14, PI), K0, bm(yon(p, B * 0.13, B * 0.1, B * 0.1))]); }
                else { const b = GZ === 'iri' ? 1.18 : GZ === 'saskin' ? 1.28 : 1, ib = GZ === 'saskin' ? 0.82 : GZ === 'iri' ? 1.15 : 1; p = yz(az, 0.075, 0.965); l.push([KB, '#f7f5f0', bm(mt(p.x, p.y, p.z, B * 0.145 * b, B * 0.092 * b, B * 0.075))]);
                    p = yz(az, 0.08, 1.012); l.push([KF, '#5b3a1e', bm(mt(p.x, p.y, p.z, B * 0.072 * ib, B * 0.076 * ib, B * 0.04))]); p = yz(az, 0.08, 1.036); l.push([KF, K0, bm(mt(p.x, p.y, p.z, B * 0.036 * ib, B * 0.04 * ib, B * 0.024))]);
                    p = yz(az - 0.03, 0.105, 1.062); l.push([KF, '#ffffff', bm(mt(p.x, p.y, p.z, B * 0.016))]);
                    p = yz(az, 0.09, 1.0); l.push([new T.TorusGeometry(1, 0.13, 5, 14, PI), '#2a1a12', bm(yon(p, B * 0.15 * b, B * 0.1 * b, B * 0.12))]); } // üst kirpik çizgisi
                p = yz(az * 1.04, GZ === 'saskin' ? 0.38 : 0.3, 1.0); l.push([KF, koyu(SC, 0.85), bm(mt(p.x, p.y, p.z, B * 0.165, B * 0.028, B * 0.045, 0, s * -0.35, -s * (GZ === 'saskin' ? -0.12 : 0.1)))]);
                if (g.boya === 'cil') [[-0.06, -0.2], [0.04, -0.23], [-0.01, -0.27], [0.08, -0.19]].forEach((q) => { const c = yz(az + s * 0.06 + q[0] * 1.6, q[1], 1.0); l.push([KF, '#a0603a', bm(mt(c.x, c.y, c.z, B * 0.02))]); });
                else if (g.boya === 'cizgi') { const c = yz(az + s * 0.02, -0.2, 1.0); l.push([kut(1, 1, 1), '#ff7a1a', bm(yon(c, B * 0.16, B * 0.035, B * 0.02))]); }
                if (g.goz === 'gozluk' || g.goz === 'gunes') { const q = yz(az, 0.06, 1.1); if (g.goz === 'gunes') l.push([KF, '#15171b', bm(yon(q, B * 0.19, B * 0.16, B * 0.035))]); l.push([new T.TorusGeometry(1, 0.11, 6, 20), g.goz === 'gunes' ? '#15171b' : '#c0392b', bm(yon(q, B * 0.19, B * 0.17, B * 0.19))]); } });
            if (g.goz === 'gozluk' || g.goz === 'gunes') { const q = yz(0, 0.1, 1.06); l.push([kut(1, 1, 1), g.goz === 'gunes' ? '#15171b' : '#c0392b', bm(yon(q, B * 0.14, B * 0.03, B * 0.03))]); }
            if (g.boya === 'kalp') { [-1, 1].forEach((s) => { const q = yz(0.6 + s * 0.06, -0.25, 1.01); l.push([KF, '#ff4f8b', bm(yon(q, B * 0.045, B * 0.045, B * 0.03))]); }); const q = yz(0.6, -0.31, 1.01); l.push([kut(1, 1, 1), '#ff4f8b', bm(yon(q, B * 0.065, B * 0.065, B * 0.02, PI / 4))]); }
            let p; const DU = '#b4574c'; [-1, 1].forEach((s) => { p = yz(s * 0.07, -0.235, 1.02); l.push([KF, koyu(TN, 0.55), bm(mt(p.x, p.y, p.z, B * 0.022, B * 0.012, B * 0.02))]); }); // burun delikleri
            if (AG === 'kocaman') { p = yz(0, -0.44, 0.985); l.push([KF, '#5a1a14', bm(yon(p, B * 0.19, B * 0.085, B * 0.045))]); p = yz(0, -0.41, 1.01); l.push([KB, '#ffffff', bm(yon(p, B * 0.16, B * 0.032, B * 0.028))]); p = yz(0, -0.45, 1.0); l.push([new T.TorusGeometry(1, 0.1, 6, 18), DU, bm(yon(p, B * 0.19, B * 0.09, B * 0.15))]); }
            else if (AG === 'o') { p = yz(0, -0.47, 0.99); l.push([KF, '#5a1a14', bm(yon(p, B * 0.07, B * 0.085, B * 0.04))], [new T.TorusGeometry(1, 0.2, 6, 16), DU, bm(yon(p, B * 0.075, B * 0.09, B * 0.12))]); }
            else if (AG === 'sirit') { p = yz(0.05, -0.4, 1.0); l.push([new T.TorusGeometry(1, 0.16, 6, 16, PI * 0.7), DU, bm(yon(p, B * 0.17, B * 0.1, B * 0.12, PI + 0.5))]); }
            else { p = yz(0, -0.4, 1.0); l.push([new T.TorusGeometry(1, 0.15, 6, 18, PI * 0.84), DU, bm(yon(p, B * 0.2, B * 0.085, B * 0.12, PI + 0.25))]); }
            return birles(l);
        }
        // sporcunun renginde (rk): şapka, ayakkabı tabanı, sadak, saç tokası
        function aksG(g) { return gcAl('a' + g.sapka + g.stil + g.tak, () => {
            const B = B0, l = [], sp = g.sapka, W = '#fff', siper = (y, z) => l.push([new T.CylinderGeometry(1, 1, 1, 24, 1, false, PI / 2, PI), W, bh(mt(0, y, z, B * 0.72, B * 0.05, B * 0.66, -0.2))]);
            [-1, 1].forEach((s) => l.push([sil(1, 1, 1, 24), W, mt(0.026, -LEG + 0.007, s * AZ0, 0.115, 0.014, 0.047)]));
            { const a = V(0.045, KAL0 - 0.25, 0.158), b = V(-0.03, KAL0 + 0.05, 0.172), d = b.clone().sub(a).normalize(); l.push(uzuv([a, b], [0.034, 0.047], W, 12, (x, y) => 0.8 + 0.25 * yum(0.1, 0.45, y)), [sil(0.05, 0.05, 0.02, 14), W, new T.Matrix4().compose(b, new T.Quaternion().setFromUnitVectors(UP, d), V(1, 1, 1))]); [[0, 0], [0.022, 0.014], [-0.022, 0.012], [0.006, -0.024], [-0.012, -0.016]].forEach((q, i) => { const e = b.clone().add(V(q[0], 0, q[1])), h = e.clone().addScaledVector(d, 0.115 + i * 0.012); l.push([sil(0.0038, 0.0038, e.distanceTo(h), 5), '#8a8a8a', new T.Matrix4().compose(e.clone().add(h).multiplyScalar(0.5), new T.Quaternion().setFromUnitVectors(UP, d), V(1, 1, 1))]); for (let k = 0; k < 3; k++) l.push([kut(0.002, 0.042, 0.016), W, new T.Matrix4().compose(h.clone().addScaledVector(d, -0.032), new T.Quaternion().setFromUnitVectors(UP, d).multiply(new T.Quaternion().setFromAxisAngle(UP, k * 2.09)), V(1, 1, 1)).multiply(new T.Matrix4().makeTranslation(0, 0, 0.01))]); }); } // sadak + oklar
            if (sp === 'kep') { l.push([new T.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI * 0.5), W, bh(mt(0, B * 0.3, B * 0.03, B * 1.05, B * 0.84, B * 1.05, 0.1)), (x, y) => 0.86 + 0.16 * yum(0, 1, y)], [KB, W, bh(mt(0, B * 1.13, B * 0.1, B * 0.09, B * 0.04, B * 0.09))]); siper(B * 0.37, -B * 0.78); }
            else if (sp === 'balikci') l.push([sil(B * 0.92, B * 1.04, B * 0.55, 24), W, bh(mt(0, B * 0.55, 0))], [sil(B * 1.05, B * 1.55, B * 0.14, 24), W, bh(mt(0, B * 0.25, 0))]);
            else if (sp === 'vizor') { l.push([sil(B * 1.03, B * 1.03, B * 0.2, 24), W, bh(mt(0, B * 0.34, 0.01, 1, 1, 1, -0.12))]); siper(B * 0.3, -B * 0.74); }
            else if (sp === 'bere') l.push([new T.SphereGeometry(1, 24, 12, 0, PI * 2, 0, PI * 0.5), W, bh(mt(0, B * 0.26, B * 0.04, B * 1.06, B * 0.92, B * 1.06, 0.16))], [sil(B * 1.08, B * 1.08, B * 0.22, 24), W, bh(mt(0, B * 0.36, B * 0.03, 1, 1, 1, 0.16)), (x, y, z) => 0.8 + 0.3 * Math.abs(Math.sin(Math.atan2(x, z) * 14))], [KB, W, bh(mt(0, B * 1.24, B * 0.16, B * 0.2))]);
            else if (sp === 'bant') l.push([sil(B * 1.03, B * 1.03, B * 0.2, 24), W, bh(mt(0, B * 0.35, 0.02, 1, 1, 1, 0.2))]);
            if (g.tak === 'pelerin') l.push([new T.CylinderGeometry(0.15, 0.27, 0.62, 20, 1, true, PI + 0.55, PI - 1.1), W, mt(-0.02, OMZ0 - 0.32, 0, 0.9, 1, 1.05), (x) => 0.85 + 0.2 * Math.abs(Math.sin(x * 60))], [sil(0.07, 0.07, 0.03, 10), W, mt(0.1, OMZ0 + 0.01, 0, 1, 1, 1, 0, 0, PI / 2)]);
            if (g.stil === 'at') l.push([KB, W, bm(mt(0, B * 0.45, B * 0.86, B * 0.13))]); else if (g.stil === 'iki') [-1, 1].forEach((s) => l.push([KB, W, bm(mt(s * B * 0.84, B * 0.12, B * 0.3, B * 0.12))]));
            return olc(birles(l));
        }); }
        // forma: lathe gövde + doku (u = 0.25 göğüs). Her forma bir kez.
        const G_TOR = olc(lathe([[0.139, 0.355], [0.136, 0.4], [0.14, 0.48], [0.158, 0.59], [0.168, 0.665], [0.152, 0.722], [0.1, 0.752], [0.057, 0.768], [0.05, 0.775]], 0.66));
        const yildiz = (g, x, y, r) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * PI / 5 - PI / 2, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); };
        const fMat = (f, ds) => gcAl('m' + f + (ds || ''), () => { const c = fOf(f), m = toon({ map: tuval(1024, 512, (g, W2, H2) => { g.scale(2, 2); const w = W2 / 2, h = H2 / 2;
            g.fillStyle = c[0]; g.fillRect(0, 0, w, h); g.fillStyle = c[1]; [0, 0.5, 1].forEach((u) => g.fillRect(u * w - 26, 0, 52, h));
            if (ds === 'cizgi') for (let y = 20; y < h - 20; y += 44) g.fillRect(0, y, w, 16);
            else if (ds === 'yildiz') { yildiz(g, 0.25 * w, h * 0.45, 50); for (let i = 0; i < 26; i++) yildiz(g, (i * 97) % w, 20 + (i * 53) % (h - 40), 9); }
            else if (ds === 'simsek') { g.fillStyle = '#ffd23a'; const x = 0.25 * w; g.beginPath(); [[x + 18, h * 0.12], [x - 40, h * 0.52], [x - 2, h * 0.52], [x - 22, h * 0.9], [x + 44, h * 0.4], [x + 6, h * 0.4], [x + 30, h * 0.12]].forEach((q) => g.lineTo(q[0], q[1])); g.fill(); g.fillStyle = c[1]; }
            else { g.beginPath(); g.moveTo(0.25 * w - 90, h * 0.3); g.lineTo(0.25 * w, h * 0.48); g.lineTo(0.25 * w + 90, h * 0.3); g.lineTo(0.25 * w + 90, h * 0.4); g.lineTo(0.25 * w, h * 0.58); g.lineTo(0.25 * w - 90, h * 0.4); g.fill(); }
            g.fillRect(0, h - 14, w, 14);
            g.save(); g.translate(0.75 * w, h * 0.42); g.textAlign = 'center'; g.fillStyle = c[1]; g.font = '800 40px "Barlow Condensed","Arial Narrow",Arial'; g.fillText('DAĞ', 0, 0); g.font = '700 22px "Barlow Condensed","Arial Narrow",Arial'; g.fillText('OKÇULUK', 0, 24); g.restore(); // sırt yazısı
            g.save(); g.translate(0.25 * w, h * 0.4); g.fillStyle = 'rgba(16,17,20,.92)'; g.beginPath(); g.moveTo(-58, -44); g.quadraticCurveTo(4, -40, 8, 6); g.quadraticCurveTo(6, 40, -46, 44); g.closePath(); g.fill(); g.strokeStyle = 'rgba(16,17,20,.92)'; g.lineWidth = 6; g.beginPath(); g.moveTo(-40, -40); g.lineTo(60, -96); g.moveTo(-30, 40); g.lineTo(120, 52); g.stroke(); g.restore(); // göğüslük + askısı
            for (let i = 0; i < 26; i++) { const x = (i * 71) % w, y = h * 0.45 + (i * 37) % (h * 0.5), k = g.createLinearGradient(x, 0, x + 16, 0); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(0.5, i % 2 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.1)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.save(); g.translate(x, y); g.rotate((i % 5 - 2) * 0.13); g.translate(-x, -y); g.fillRect(x, y - 26, 16, 60); g.restore(); } }) }); m.userData.ortak = 1; return m; });
        const UK = 0.25, OK = 0.225, ustG = (f, ten) => gcAl('u' + f + ten, () => { const c = fOf(f), TN = TENL[ten] || TENL.orta, kv = (x, y) => 0.88 + 0.16 * Math.abs(Math.sin(y * 70)); // üst kol: omuz + yarım kol + dirsek
            return birles([uzuv([V(0, -0.03, 0), V(0, UK * 0.3, 0), V(0, UK * 0.62, 0)], [0.05, 0.062, 0.057], c[0], 14, kv), [KB, c[0], mt(0, 0.002, 0, 0.058)], [sil(0.0605, 0.0605, 0.016, 14), c[1], mt(0, UK * 0.62, 0)], uzuv([V(0, UK * 0.5, 0), V(0, UK * 0.75, 0), V(0, UK, 0)], [0.048, 0.05, 0.041], TN, 12), [KB, TN, mt(0, UK, 0, 0.041)]]); });
        // önkol + el (v618): kaslı önkol, bilek, avuç, başparmak, tutan dört parmak. Yay kolunda kolluk, çeken elde parmaklık (deri). Yerel z = yukarı.
        const onkG = (ten, ek) => gcAl('o' + ten + ek, () => { const TN = TENL[ten] || TENL.orta, l = [uzuv([V(0, 0, 0), V(0, OK * 0.3, 0), V(0, OK * 0.7, 0), V(0, OK, 0)], [0.041, 0.046, 0.034, 0.026], TN, 12)], E = OK;
            l.push([KB, TN, mt(0, E + 0.03, 0, 0.021, 0.041, 0.035)]); for (let i = 0; i < 4; i++) { const z = 0.025 - i * 0.0165, k = 1 - Math.abs(i - 1.3) * 0.08; l.push(uzuv([V(0.004, E + 0.052, z), V(0.012, E + 0.08 * k, z), V(0.034, E + 0.076 * k, z), V(0.036, E + 0.054, z)], [0.0095, 0.0095, 0.009, 0.0075], TN, 7, () => (i % 2 ? 0.95 : 1))); } l.push(uzuv([V(0.006, E + 0.012, 0.03), V(0.024, E + 0.034, 0.036), V(0.034, E + 0.056, 0.03)], [0.012, 0.0115, 0.0085], TN, 7));
            if (ek === 'k') { l.push(uzuv([V(0, OK * 0.22, 0), V(0, OK * 0.5, 0), V(0, OK * 0.84, 0)], [0.0495, 0.0455, 0.0365], '#1c1f24', 12)); [0.3, 0.55, 0.78].forEach((u) => l.push([sil(0.0505 - u * 0.012, 0.0515 - u * 0.012, 0.011, 12), '#ff7a1a', mt(0, OK * u, 0)])); l.push([sil(0.0275, 0.0285, 0.014, 12), '#1c1f24', mt(0, OK - 0.005, 0)]); }
            if (ek === 't') l.push([kut(0.012, 0.045, 0.062), '#5a3a24', mt(0.03, E + 0.068, 0.0)], [kut(0.006, 0.03, 0.02), '#c9ced6', mt(0.018, E + 0.03, 0.036)]);
            return birles(l); });
        const boru = (p, r) => new T.TubeGeometry(new T.CatmullRomCurve3(p.map((a) => V(a[0], a[1], a[2]))), 16, r, 6);
        // 🏹 klasik (olimpik) yay (v591): gövde sporcunun renginde; karbon kollar uçta hedefe doğru kıvrılır (recurve); kabza, ok rafı, klikır, nişangâh, uzun + yan stabilizeler
        const YK = [[0, 0, 0], [0, 0.1, 0.034], [0, 0.2, 0.082], [0, 0.29, 0.135], [0, 0.36, 0.172], [0, 0.41, 0.19], [0, 0.445, 0.186], [0, 0.468, 0.166], [0, 0.48, 0.142]], YCEP = 0.27;
        const G_YKOL = (() => { // üst kol: cepten uca, kesiti yassı ve incelen; alt kol bunun z çevresinde 180° döndürülmüşü (sarım bozulmaz)
            const cu = new T.CatmullRomCurve3(YK.map((a) => V(a[0], a[1], a[2]))), N = 30, X = V(1, 0, 0), rg = [], P = [];
            for (let i = 0; i <= N; i++) { const u = i / N, p = cu.getPoint(u), t = cu.getTangent(u), n = V(0, 0, 0).crossVectors(X, t).normalize(), w = mix(0.021, 0.008, u), th = mix(0.0058, 0.0036, u); rg.push([[w, th], [-w, th], [-w, -th], [w, -th]].map((q) => p.clone().addScaledVector(X, q[0]).addScaledVector(n, q[1]))); }
            for (let i = 0; i < N; i++) for (let s = 0; s < 4; s++) { const a = rg[i][s], b = rg[i][(s + 1) % 4], c = rg[i + 1][(s + 1) % 4], d = rg[i + 1][s]; [a, c, b, a, d, c].forEach((v) => P.push(v.x, v.y, v.z)); }
            const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const u = YK[8];
            return [1, -1].map((s) => { const l = [[g, '#1c1e22'], [kure, '#e9ecef', mt(u[0], u[1], u[2], 0.011)], [kut(0.044, 0.05, 0.016), '#2a2c30', mt(0, 0.012, 0.006)], [sil(0.009, 0.009, 0.02, 10), '#d5d9de', mt(0, 0.012, -0.004, 1, 1, 1, PI / 2)]]; [0.3, 0.38, 0.72].forEach((q, i) => { const c0 = cu.getPoint(q), t0 = cu.getTangent(q); l.push([kut(0.036 - i * 0.004, i === 2 ? 0.012 : 0.02, 0.0135), i === 1 ? '#ff7a1a' : '#e9ecef', new T.Matrix4().compose(c0, new T.Quaternion().setFromUnitVectors(UP, t0), V(1, 1, 1))]); }); const b = birles(l); if (s < 0) b.rotateZ(PI); return b; });
        })();
        const G_GOVDE = (() => { // gövde profili (z, y): arka kenar okçuya bakar, kabza arkada şişkin; şekil x = −z, kalınlık x yönünde
            const p = [[0.012, 0.28], [0.02, 0.2], [0.017, 0.08], [0.03, 0.035], [0.058, 0.005], [0.062, -0.045], [0.042, -0.1], [0.022, -0.19], [0.012, -0.28], [-0.026, -0.28], [-0.03, -0.17], [-0.036, -0.1], [-0.022, -0.03], [-0.022, 0.1], [-0.03, 0.2], [-0.026, 0.28]], s = new T.Shape();
            s.moveTo(-p[0][0], p[0][1]); p.slice(1).forEach((q) => s.lineTo(-q[0], q[1])); s.closePath();
            [[0.235, 0.03, -0.004], [0.15, 0.04, -0.008], [-0.145, 0.03, -0.006], [-0.215, 0.034, -0.008]].forEach((q) => { const h = new T.Path(); h.absellipse(-q[2], q[0], 0.0095, q[1] * 0.62, 0, PI * 2, true); s.holes.push(h); }); // CNC boşlukları
            const g = new T.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 1, curveSegments: 4 }); g.translate(0, 0, -0.011); g.rotateY(PI / 2); return birles([[g, '#ffffff']]);
        })();
        const G_YAKS = (() => { const l = [[kure, '#1b1c1f', mt(0, -0.02, 0.042, 0.017, 0.052, 0.026)], [kut(0.014, 0.003, 0.009), '#d0d4da', mt(0.017, 0.03, -0.004)], [kut(0.002, 0.05, 0.003), '#e8eaec', mt(0.017, 0.058, -0.034, 1, 1, 1, -0.15)],
            [kut(0.008, 0.01, 0.2), '#c3c8cf', mt(0.024, 0.16, -0.1)], [kut(0.01, 0.06, 0.016), '#c3c8cf', mt(0.024, 0.145, -0.2)], [new T.TorusGeometry(0.011, 0.0028, 6, 14), '#ffd23a', mt(0.028, 0.128, -0.205)], [kure, '#ff3b3b', mt(0.028, 0.128, -0.205, 0.003)],
            [sil(0.0085, 0.0085, 0.66, 10), '#16171a', mt(0, -0.075, -0.035 - 0.33, 1, 1, 1, PI / 2)], [sil(0.012, 0.012, 0.03, 12), '#c3c8cf', mt(0, -0.075, -0.05, 1, 1, 1, PI / 2)], [sil(0.0105, 0.0105, 0.07, 12), '#ff7a1a', mt(0, -0.075, -0.2, 1, 1, 1, PI / 2)], [sil(0.014, 0.011, 0.03, 12), '#2a2c30', mt(0, -0.075, -0.655, 1, 1, 1, PI / 2)], [sil(0.019, 0.019, 0.022, 14), '#d5d9de', mt(0, -0.075, -0.69, 1, 1, 1, PI / 2)], [sil(0.019, 0.019, 0.022, 14), '#8d939b', mt(0, -0.075, -0.715, 1, 1, 1, PI / 2)], [sil(0.019, 0.016, 0.02, 14), '#d5d9de', mt(0, -0.075, -0.738, 1, 1, 1, PI / 2)]];
            [-1, 1].forEach((s) => { const b = V(s * 0.15, -0.115, 0.2); l.push(...arasi(V(0, -0.075, -0.03), b, 0.006, 0.006, '#16171a'), [kure, '#a0a6ae', mt(b.x, b.y, b.z, 0.016)]); }); return birles(l); })();
        // ok: nok orijinde, uç −z yönünde
        const G_OKG = birles([[sil(0.0062, 0.0062, 0.7, 8), '#1b1e23', mt(0, 0, -0.35, 1, 1, 1, PI / 2)], [sil(0.0067, 0.0067, 0.05, 8), '#c9ced6', mt(0, 0, -0.665, 1, 1, 1, PI / 2)], [new T.ConeGeometry(0.0082, 0.042, 8), '#eef1f4', mt(0, 0, -0.71, 1, 1, 1, -PI / 2)], [sil(0.0067, 0.0067, 0.012, 8), '#ffffff', mt(0, 0, -0.17, 1, 1, 1, PI / 2)], [sil(0.0067, 0.0067, 0.006, 8), '#ffffff', mt(0, 0, -0.19, 1, 1, 1, PI / 2)]]);
        const G_OKT = (() => { // gez + sarma + üç kıvrık tüy (hafif sarmal: ok dönerek gider)
            const l = [[sil(0.0078, 0.0066, 0.022, 8), '#fff', mt(0, 0, -0.004, 1, 1, 1, PI / 2)], [sil(0.0069, 0.0069, 0.115, 8), '#cfcfcf', mt(0, 0, -0.078, 1, 1, 1, PI / 2)]];
            for (let i = 0; i < 3; i++) { const O = [], N = 6, q = (u) => { const h = 0.03 * Math.pow(Math.sin(Math.min(1, (1 - u) * 1.25) * PI * 0.5), 0.8) * yum(0, 0.16, u) + 0.0065, a = i * 2.094 + u * 0.42; return [[Math.sin(a) * 0.006, Math.cos(a) * 0.006, -0.03 - u * 0.1], [Math.sin(a + 0.16) * h, Math.cos(a + 0.16) * h, -0.022 - u * 0.1]]; };
                for (let k = 0; k < N; k++) { const a = q(k / N), b = q((k + 1) / N); [a[0], a[1], b[1], a[0], b[1], b[0], a[0], b[1], a[1], a[0], b[0], b[1]].forEach((v) => O.push(v[0], v[1], v[2])); } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(O, 3)); g.computeVertexNormals(); l.push([g, '#fff', null, (x, y) => 0.72 + 0.4 * Math.min(1, Math.hypot(x, y) / 0.03)]); } return birles(l); })();
        const yonelt = (o, p, y) => o.lookAt(p.x - y.x, p.y - y.y, p.z - y.z);
        function dirsek(a, h, pole) { const d = h.clone().sub(a); let l = d.length(); const en = UK + OK - 0.004; if (l > en) { l = en; h.copy(a).addScaledVector(d.normalize(), l); } else d.normalize(); const x = (UK * UK - OK * OK + l * l) / (2 * l), y = Math.sqrt(Math.max(0, UK * UK - x * x)), q = pole.clone().addScaledVector(d, -pole.dot(d)).normalize(); return a.clone().addScaledVector(d, x).addScaledVector(q, y); }
        const kemikKoy = (m, a, b, L) => { m.position.copy(a); m.quaternion.setFromUnitVectors(UP, b.clone().sub(a).normalize()); m.scale.y = L ? a.distanceTo(b) / L : 1; };
        const ipM = new T.LineBasicMaterial({ color: 0xffffff }), GR0 = { sapka: 'kep', sac: 'siyah', stil: 'kisa', ten: 'orta', forma: 'turuncu', goz: 'yok', kolluk: 1 };
        // 🏹 yay süsü (v595): gövde / kollar köşe renkleriyle boyanır (aynı çizim sayısı); t = kabzadan uca
        const YAYR = { siyah: () => '#1c1e22', altin: (t) => new T.Color('#b8862b').lerp(new T.Color('#ffe08a'), 0.5 + 0.5 * Math.sin(t * 14)), alev: (t) => t < 0.5 ? new T.Color('#c4200f').lerp(new T.Color('#ff7a1a'), t * 2) : new T.Color('#ff7a1a').lerp(new T.Color('#ffd23a'), t * 2 - 1), gokkusagi: (t) => new T.Color().setHSL(t * 0.82, 0.85, 0.55), buz: (t) => new T.Color('#e8f8ff').lerp(new T.Color('#4fb3e8'), t) };
        const YAY_KOL = { altin: 1, alev: 1, gokkusagi: 1, buz: 1 };
        const yayG = (k, tip) => gcAl('yb' + k + tip, () => { const g = (k === 'r' ? G_GOVDE : G_YKOL[k]).clone(), p = g.attributes.position, c = g.attributes.color, f = YAYR[tip] || YAYR.siyah; g.computeBoundingBox(); const b = g.boundingBox, H = b.max.y - b.min.y || 1, q = new T.Color();
            for (let i = 0; i < p.count; i++) { const y = (p.getY(i) - b.min.y) / H, t = k === 'r' ? y : k === 0 ? y : 1 - y; q.set(f(t)); q.convertSRGBToLinear(); c.setXYZ(i, q.r, q.g, q.b); } c.needsUpdate = true; return g; });
        // ip: üst uç → kıvrımın karnı → nok → alt kıvrım → alt uç. Çekişte ip uçtan ayrılır (karın noktaları uca kayar). Yay çocuk boyunda (YS).
        const SPN = [V(0, 0.48, 0.142), V(0, 0.468, 0.166), V(0, 0.445, 0.186), V(0, 0.41, 0.19)], SPA = SPN.map((v) => V(-v.x, -v.y, v.z)), ANK = V(0.075, 1.035, -0.135), YS = 0.98;
        const G_GOL = new T.CircleGeometry(0.42, 20), golM = BM({ color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false }); golM.userData.ortak = 1;
        // 🎉 sevinç (v597): kazanan kürsüde seçtiği hareketi yapar. i = 0 yay eli, 1 öbür el
        function sevEl(tip, t, i) {
            const b = Math.sin(t * 9 + i) * 0.05;
            if (tip === 'yay') return i ? V(0.16, 0.62, 0.26) : V(0.05, 1.82 + b, -0.06);
            if (tip === 'dans') { const f = Math.sin(t * 6 + i * PI); return V(0.16, 1.15 + f * 0.32, i ? 0.36 : -0.36); }
            if (tip === 'alkis') { const f = Math.abs(Math.sin(t * 7)); return V(0.3, 1.02, (i ? 1 : -1) * (0.03 + f * 0.13)); }
            return V(0.05, (i ? 1.64 : 1.62) + b, i ? 0.3 : -0.3); // kol + zıpla: kollar havada
        }
        // 🐾 maskot (v597): sporcunun yanında kedi / köpek / kartal / tavşan; X-10'da zıplar, ıskada sinir, kazanınca hep zıplar
        const PETR = { turuncu: '#f0a040', gri: '#7d838d', beyaz: '#f2f0ea', kahve: '#9a6a44', siyah: '#2b2d33' };
        const petG = (tip, rk) => gcAl('p' + tip + rk, () => {
            const c = PETR[rk] || PETR.turuncu, k = koyu(c, 0.72), l = [];
            if (tip === 'kartal') {
                l.push([KB, '#6b4423', mt(0, 0.2, 0, 0.1, 0.15, 0.09)], [KB, '#f4f1ea', mt(0.02, 0.38, 0, 0.085)], [new T.ConeGeometry(0.028, 0.08, 6), '#ffc21a', mt(0.11, 0.37, 0, 1, 1, 1, 0, 0, -PI / 2)]);
                [-1, 1].forEach((s) => l.push([kut(0.06, 0.025, 0.3), '#5a381c', mt(-0.02, 0.27, s * 0.18, 1, 1, 1, s * 0.55)], [KF, '#111', mt(0.075, 0.4, s * 0.037, 0.017)]));
            } else {
                const kd = tip === 'kedi', tv = tip === 'tavsan';
                l.push([KB, c, mt(0, 0.15, 0, 0.19, 0.13, 0.12)], [KB, c, mt(0.13, 0.31, 0, 0.13)]);
                [-1, 1].forEach((s) => { l.push([KB, c, mt(0.1, 0.05, s * 0.07, 0.04, 0.06, 0.04)], [KB, c, mt(-0.09, 0.05, s * 0.07, 0.04, 0.06, 0.04)], [KF, '#111', mt(0.24, 0.33, s * 0.048, 0.02, 0.028, 0.02)], [KF, '#ffffff', mt(0.255, 0.34, s * 0.043, 0.007)]);
                    if (kd) l.push([new T.ConeGeometry(0.05, 0.1, 4), c, mt(0.12, 0.44, s * 0.07, 1, 1, 1, s * 0.25)]); else if (tv) l.push([KB, c, mt(0.1, 0.5, s * 0.05, 0.035, 0.13, 0.03, s * 0.15)], [KF, '#ff9cc0', mt(0.115, 0.5, s * 0.05, 0.018, 0.1, 0.02, s * 0.15)]); else l.push([KB, k, mt(0.12, 0.29, s * 0.13, 0.032, 0.085, 0.045, s * 0.3)]); });
                l.push([KF, kd || tv ? '#ff8fb0' : '#222', mt(0.255, 0.3, 0, 0.02, 0.015, 0.018)]); if (!kd && !tv) l.push([KB, c, mt(0.22, 0.28, 0, 0.065, 0.05, 0.055)]);
                if (tv) l.push([KB, '#ffffff', mt(-0.19, 0.18, 0, 0.055)]); else { const q = new T.CatmullRomCurve3([V(-0.17, 0.16, 0), V(-0.28, 0.27, 0.02), V(-0.26, 0.4, 0.05)]); l.push([new T.TubeGeometry(q, 10, 0.026, 6), c]); }
            }
            return birles(l);
        });
        function petPoz(A, t) {
            const p = A.pet; if (!p) return; p.visible = !!(A.gr.pet && A.gr.pet !== 'yok') && A.dolu; if (!p.visible) return;
            const ks = A.gr.pet === 'kartal', z = A.kazan || A.ifW === 'mutlu' ? Math.abs(Math.sin(t * 7)) * (ks ? 0.12 : 0.2) : 0, ug = A.ifW === 'saskin';
            p.position.set(ks ? -0.05 : 0.38, ks ? 1.12 + Math.sin(t * 3) * 0.04 + z : z - GY, ks ? 0.48 : 0.5); p.scale.set(1.25, ug ? 1.0 : 1.25, 1.25); p.rotation.y = ks ? 0.3 : 0.55;
        }
        function sporcu(j) {
            const g = new T.Group(); g.position.set(xOf(j), GY, 0); g.visible = false; S.add(g); const rk = toon({ color: C('#ff7a1a') });
            const gol = ekle(g, G_GOL, golM, 0, 0.012 - GY, 0.0); gol.rotation.x = -PI / 2; gol.scale.set(0.55, 1.0, 1); gol.renderOrder = -1;
            const gov = cizgi(ekle(g, govG(GR0), tMat)), tor = cizgi(ekle(g, G_TOR, fMat(GR0.forma))), aks = cizgi(ekle(g, aksG(GR0), rk));
            const y = new T.Group(); y.scale.setScalar(YS); g.add(y); const yr = ekle(y, G_GOVDE, rk); ekle(y, G_YAKS, tMat); const kol = G_YKOL.map((k, i) => ekle(y, k, tMat, 0, (i ? -1 : 1) * YCEP, 0.004));
            const kg = new T.BufferGeometry(); kg.setAttribute('position', new T.Float32BufferAttribute(new Float32Array(27), 3)); const ip = new T.Line(kg, ipM); ip.frustumCulled = false; g.add(ip);
            const ok = new T.Group(); g.add(ok); ekle(ok, G_OKG, vMat); const okTM = toon({ color: C('#ff7a1a') }); ekle(ok, G_OKT, okTM);
            const uL = cizgi(ekle(g, ustG(GR0.forma, GR0.ten), tMat)), fL = cizgi(ekle(g, onkG(GR0.ten, 'k'), tMat)), uR = cizgi(ekle(g, ustG(GR0.forma, GR0.ten), tMat)), fR = cizgi(ekle(g, onkG(GR0.ten, 't'), tMat));
            const isim = new T.Sprite(new T.SpriteMaterial({ fog: false })); isim.scale.set(0.38, 0.107, 1); isim.position.y = 1.5; g.add(isim);
            const pet = cizgi(ekle(g, petG('kedi', 'turuncu'), tMat)); pet.visible = false;
            const sL = V(0, 0.872, -0.198), sR = V(0, 0.872, 0.198), A = { g, isim, rk, ad2: null, dolu: false, kalk: 0, cek: 0, var: true, aci: 0, sev: 0, kazan: false, nk: V(0, 0, 0), f: j * 2, rt: -9, grK: '', gr: GR0, ifT: '', ifS: -9, ifW: '', tuyC: null, iz: 'normal', pet };
            A.yuzYap = () => { gov.geometry = govG(A.ifW ? Object.assign({}, A.gr, { ifade: A.ifW }) : A.gr);  };
            A.tuyYap = () => { okTM.color.copy(A.tuyC || A.rk.color); };
            A.gorun = (gr) => { gr = Object.assign({}, GR0, gr || {}); const k = JSON.stringify(gr); if (A.grK === k) return; A.grK = k; A.gr = gr; A.yuzYap(); aks.geometry = aksG(gr); tor.material = fMat(gr.forma, gr.desen);
                const yt = gr.yay || 'renk'; if (yt === 'renk') { yr.geometry = G_GOVDE; yr.material = rk; } else { yr.geometry = yayG('r', yt); yr.material = tMat; } kol.forEach((m, i) => { m.geometry = YAY_KOL[yt] ? yayG(i, yt) : G_YKOL[i]; });
                A.tuyC = TUY[gr.tuy] ? C(TUY[gr.tuy]) : null; A.tuyYap(); A.iz = gr.iz || 'normal'; if (gr.pet && gr.pet !== 'yok') { pet.geometry = petG(gr.pet, gr.petR);  } uL.geometry = uR.geometry = ustG(gr.forma, gr.ten); fL.geometry = onkG(gr.ten, gr.kolluk ? 'k' : ''); fR.geometry = onkG(gr.ten, 't'); };
            A.poz = (t) => {
                // gerçek atış: kaldır → ipi çek (dirsek okun hizasında geride) → çene yanına otur, nişan → bırak: el ense boyunca geri kayar, yay ileri devrilir, kollar ve ip titrer
                const iw = A.kazan ? 'mutlu' : A.ifT && t - A.ifS < 1.8 ? A.ifT : ''; if (iw !== A.ifW) { A.ifW = iw; A.yuzYap(); }
                const k1 = ez(A.kalk), c = A.cek, tt = t - A.rt, yd = A.var ? 0 : ez(Math.min(1, tt / 0.32)) * k1, ti = tt < 1.4 ? Math.exp(-tt * 7) : 0, ca = Math.cos(A.aci * k1), sa = Math.sin(A.aci * k1), uz = mix(0.42, 0.468, c);
                const e = V(mix(0.17, 0.035, k1), mix(0.62, 0.97 + sa * uz, k1) + Math.sin(t * 1.7 + A.f) * 0.004, mix(-0.26, sL.z - ca * uz, k1) - 0.03 * yd); if (c > 0.97) { e.y += Math.sin(t * 5.3 + A.f) * 0.0016; e.x += Math.sin(t * 4.1 + A.f) * 0.0012; }
                const SV = A.gr.sev || 'kol'; if (A.sev) { const q = sevEl(SV, t, 0); e.set(mix(e.x, q.x, A.sev), mix(e.y, q.y, A.sev), mix(e.z, q.z, A.sev)); }
                g.rotation.z = A.sev && SV === 'dans' ? Math.sin(t * 6) * 0.13 * A.sev : 0;
                const dL = dirsek(sL, e, V(0.5, -1, 0)); kemikKoy(uL, sL, dL); kemikKoy(fL, dL, e);
                const tit = Math.sin(tt * 52) * 0.07 * ti; y.position.copy(e); y.rotation.set(mix(-0.75, A.aci, k1) - 0.62 * yd, 0, mix(-0.35, 0, k1)); kol[0].rotation.x = c * 0.16 + tit; kol[1].rotation.x = -(c * 0.16 + tit); y.updateMatrix(); kol.forEach((q) => q.updateMatrix());
                const su = SPN.map((v) => v.clone().lerp(SPN[0], c).applyMatrix4(kol[0].matrix).applyMatrix4(y.matrix)), sl = SPA.map((v) => v.clone().lerp(SPA[0], c).applyMatrix4(kol[1].matrix).applyMatrix4(y.matrix)), nk = su[3].clone().add(sl[3]).multiplyScalar(0.5);
                if (A.var) nk.lerp(ANK, c); else if (ti) nk.z += Math.sin(tt * 74) * 0.014 * ti;
                const er = V(0.1, 0.5, 0.25); if (A.var) er.lerp(nk.clone().add(V(0.012, -0.012, 0.014)), k1); else er.lerp(V(0.15, 1.0, 0.12), k1);
                if (A.sev) { const q = sevEl(SV, t, 1); er.set(mix(er.x, q.x, A.sev), mix(er.y, q.y, A.sev), mix(er.z, q.z, A.sev)); }
                petPoz(A, t);
                const dR = dirsek(sR, er, V(0.15, A.var ? mix(mix(-0.6, -0.42, k1), 0.22, c) : 0.05, 1)); if (A.var && !A.sev) dR.lerp(er.clone().add(V(-0.05, 0.02, OK * 0.97)), Math.min(1, c * 1.3) * k1); kemikKoy(uR, sR, dR, UK); kemikKoy(fR, dR, er, OK);
                const p = kg.attributes.position; [su[0], su[1], su[2], su[3], nk, sl[3], sl[2], sl[1], sl[0]].forEach((v, i) => p.setXYZ(i, v.x, v.y, v.z)); p.needsUpdate = true;
                ok.visible = A.var && k1 > 0.05 && !A.sev; ok.position.copy(nk); if (ok.visible) yonelt(ok, V(g.position.x + nk.x, g.position.y + nk.y, nk.z), e.clone().add(V(0.02, 0.03, 0)).sub(nk)); A.nk.copy(nk);
            };
            return A;
        }
        const kursu = new T.Group(); kursu.visible = false; S.add(kursu); const KY = { 1: 0.52, 2: 0.34, 3: 0.2 }, MAD = { 1: '#ffc928', 2: '#d5dbe4', 3: '#c9803f' };
        function kursuKur(l) { while (kursu.children.length) at2(kursu.children[0]); const q = []; l.forEach((x) => { const h = KY[x.yer] || 0.12; q.push([kut(1.5, h, 1.1), x.yer === 1 ? '#ff7a1a' : '#e9e6df', mt(x.x, h / 2, 0)], [sil(0.075, 0.075, 0.02, 20), MAD[x.yer] || '#aab', mt(x.x + 0.13, h + 0.98, -0.02, 1, 1, 1, 0, 0, PI / 2)], [kut(0.03, 0.2, 0.01), '#d0342c', mt(x.x + 0.115, h + 1.07, -0.02, 0.3, 1, 1)]); }); ekle(kursu, birles(q), vMat, 0, 0, 0, 1); l.forEach((x) => { const h = KY[x.yer] || 0.12; if (h > 0.15) { const p = ekle(kursu, new T.PlaneGeometry(0.5, h * 0.86), BM({ map: yaziT(String(x.yer), 128, 96, '#17181a', x.yer === 1 ? '#ff7a1a' : '#e9e6df') }), x.x, h / 2, -0.56); p.rotation.y = PI; } }); }
        const hatlar = []; for (let j = 0; j < 6; j++) hatlar.push(sporcu(j));
        function kisiKoy(j, k) { // k: {ad, r} ya da null
            const A = hatlar[j], im = k ? k.ad + k.r : ''; A.dolu = !!k; A.g.visible = !!k; if (k) A.gorun(k.gr); const b = isimler[j]; if (A.ad2 === im) return; A.ad2 = im; if (b) b.visible = !!k; if (!k) return;
            A.rk.color.copy(C(k.r)); A.tuyYap(); if (A.isim.material.map) A.isim.material.map.dispose(); A.isim.material.map = yaziT(k.ad, 256, 72, '#111', k.r); A.isim.material.needsUpdate = true; if (b) { b.material.map = A.isim.material.map; b.material.needsUpdate = true; }
        }

        /* ---------- oklar: saplı oklar + uçan ok tek çizimde ---------- */
        const ON = 64, okG = new T.InstancedMesh(G_OKG, vMat, ON), okT = new T.InstancedMesh(G_OKT, BM({ color: 0xffffff, vertexColors: true }), ON); okG.frustumCulled = okT.frustumCulled = false; for (let i = 0; i < ON; i++) okT.setColorAt(i, C('#fff')); okG.count = okT.count = 0; /* r128: renk dizisi o anki count kadar açılır, sıra önemli */ S.add(okG, okT);
        let saplilar = [], ucan = null; const yo = new T.Object3D(); yo.scale.setScalar(1.15);
        function sapliYaz() { const l = ucan ? saplilar.concat([ucan]) : saplilar, b = l.slice(-ON); b.forEach((o, i) => { okG.setMatrixAt(i, o.m); okT.setMatrixAt(i, o.m); okT.setColorAt(i, o.c); }); okG.count = okT.count = b.length; okG.instanceMatrix.needsUpdate = okT.instanceMatrix.needsUpdate = true; okT.instanceColor.needsUpdate = true; }
        const izM = BM({ transparent: true, opacity: 0.55, depthWrite: false }), izV = BM({ transparent: true, opacity: 0.85, depthWrite: false, vertexColors: true }), IZN = 40; let iz = null;
        const izSil = () => { if (iz) { S.remove(iz); iz.geometry.dispose(); iz = null; } };
        // okun ucunun hedef yüzünü deldiği nokta. k: {x, y} Skor Gir hedefinden (halka 10 birim, y aşağı)
        let acS = 0; function vur(j, v, k) { const x = xOf(j), a = (acS += 2.1 + Math.random() * 0.6); if (v === 'M') return yer === 'salon' ? V(x + 0.95, 0.9, -M - 4.95) : V(x + 0.95, 0.02, -M - 2.4); if (k) { const b = YUZ[M] / 20000, r = Math.hypot(k.x, k.y); if (r < 100) return V(x + k.x * b, HY - k.y * b, -M); } const w = YUZ[M] / 2000, r = v === 'X' ? Math.random() * 0.4 * w : ((10 - v) + (v === '10' ? 0.55 + Math.random() * 0.35 : 0.15 + Math.random() * 0.7)) * w; return V(x + Math.cos(a) * r, HY + Math.sin(a) * r, -M); }
        // konfeti
        const KN = 180, kf = new T.InstancedMesh(new T.PlaneGeometry(0.06, 0.09), BM({ side: T.DoubleSide }), KN), kp = []; kf.visible = false; kf.frustumCulled = false; S.add(kf); for (let i = 0; i < KN; i++) { kp.push([(Math.random() - 0.5) * 9, 2 + Math.random() * 5, (Math.random() - 0.5) * 4, Math.random() * 6]); kf.setColorAt(i, C(['#ff7a1a', '#39c2e8', '#f4d03a', '#ffffff'][i % 4])); }

        /* 🔥 v618: ok yolda tutuşur (kullanıcı: "okun gidişi ilgi çeksin, arkasından bir şeyler çıkarsın, iyi atarsa"). Tek nokta bulutu (1 çizim).
           Kademe: 1 = 7–8 mavi rüzgâr, 2 = 9 alev, 3 = 10 altın alev, 4 = X yıldızlı kuyruklu yıldız (çift sarmal). Zayıf okta yalnız ince iz. */
        const kademe = (v) => (v === 'X' ? 4 : v === '10' ? 3 : v === '9' ? 2 : v === '8' || v === '7' ? 1 : 0), TN0 = 520, tz = { p: new Float32Array(TN0 * 3), c: new Float32Array(TN0 * 3), b: new Float32Array(TN0), l: [], n: 0 }; for (let i = 0; i < TN0; i++) tz.l.push(null);
        const tzG = new T.BufferGeometry(); tzG.setAttribute('position', new T.BufferAttribute(tz.p, 3)); tzG.setAttribute('color', new T.BufferAttribute(tz.c, 3)); tzG.setAttribute('boy', new T.BufferAttribute(tz.b, 1));
        const tzM = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor, uniforms: { h: { value: 700 } }, vertexShader: 'attribute float boy; attribute vec3 color; varying vec3 vC; uniform float h; void main(){ vC = color; vec4 m = modelViewMatrix * vec4(position, 1.0); gl_PointSize = min(130.0, boy * h / max(0.15, -m.z)); gl_Position = projectionMatrix * m; }', fragmentShader: 'varying vec3 vC; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 1.7); gl_FragColor = vec4(vC * a + vec3(pow(max(0.0, 1.0 - d * 1.9), 3.0)) * dot(vC, vec3(0.33)) * 0.55, a * 0.62 * min(1.0, dot(vC, vec3(0.6)))); }' });
        const tzO = new T.Points(tzG, tzM); tzO.frustumCulled = false; tzO.visible = false; S.add(tzO); const TZR = { 1: ['#bfefff', '#3fb8ff', '#1550c8'], 2: ['#ffe9a0', '#ff7a1a', '#a01808'], 3: ['#fff6c8', '#ffc21a', '#d85a08'], 4: ['#ffffff', '#ffd93b', '#ff5ad0'] };
        Object.keys(TZR).forEach((k) => { TZR[k] = TZR[k].map((x) => new T.Color(x)); });
        const tzAt = (x, y, z, vx, vy, vz, om, boy, k, g) => { tz.l[tz.n = (tz.n + 1) % TN0] = { x, y, z, vx, vy, vz, om, t: 0, boy, k, g: g || 0 }; tzO.visible = true; }, rs = () => Math.random() - 0.5;
        const halka = [0, 1].map(() => { const m = new T.Mesh(new T.RingGeometry(0.945, 1, 64), BM({ transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide })); m.visible = false; S.add(m); return m; }); let hT = 9, hK = 1, sars = 0;
        function tutus(a, b, u, dt) { // okun a → b arasında geçtiği yola tane saç
            const k = kademe(String(is.l[is.n])), yk = yum(0.16, 0.42, u); if (!k || yk <= 0) return; const n = Math.max(1, Math.round((k === 1 ? 90 : k === 2 ? 190 : 230) * dt * yk));
            for (let i = 0; i < n; i++) { const q = Math.random(), x = mix(a.x, b.x, q), y = mix(a.y, b.y, q), z = mix(a.z, b.z, q) + 0.02; if (k === 1) { const f = (z * 3.1 + i) * 2.2; tzAt(x + Math.cos(f) * 0.05, y + Math.sin(f) * 0.05, z, Math.cos(f) * 0.12, Math.sin(f) * 0.12, 0.2, 0.42, 0.045, k); } else tzAt(x + rs() * 0.02, y + rs() * 0.02, z, rs() * 0.22, 0.12 + Math.random() * 0.3, 0.35 + Math.random() * 0.5, 0.35 + Math.random() * 0.35, (k === 2 ? 0.1 : 0.115) * (0.6 + Math.random() * 0.7), k); }
            if (k >= 3) for (let i = 0; i < (k === 4 ? 4 : 2); i++) { const f = zmn * 22 + i * PI * (k === 4 ? 0.5 : 1), q = i / 4; tzAt(mix(a.x, b.x, q) + Math.cos(f) * 0.085, mix(a.y, b.y, q) + Math.sin(f) * 0.085, mix(a.z, b.z, q), Math.cos(f) * 0.1, Math.sin(f) * 0.1, 0.1, 0.75, 0.05, k === 4 && i % 2 ? 1 : k); }
        }
        function patla(p, k) { // vuruş: kıvılcım + şok halkası + sarsıntı
            sars = [0.15, 0.4, 0.7, 0.9, 1.2][k]; if (!k) return; const n = [0, 26, 60, 85, 120][k]; for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, v = (0.5 + Math.random() * 1.9) * (0.6 + k * 0.16); tzAt(p.x, p.y, p.z + 0.03, Math.cos(a) * v, Math.sin(a) * v + 0.5, 0.25 + Math.random() * 1.3, 0.5 + Math.random() * 0.7, 0.035 + Math.random() * 0.05, k === 4 && i % 3 === 0 ? 1 + i % 4 : k, 2.6); }
            hT = 0; hK = k; halka.forEach((h) => { h.position.set(p.x, p.y, p.z + 0.02); h.material.color.copy(TZR[k][1]); });
        }
        function tzAdim(dt) {
            if (hT < 1) { hT += dt * 1.5; halka.forEach((h, i) => { const t = hT - i * 0.16; h.visible = t > 0 && t < 1 && (i === 0 || hK > 1); if (h.visible) { h.scale.setScalar(0.05 + (1 - Math.pow(1 - t, 3)) * (0.35 + hK * 0.16)); h.material.opacity = (1 - t) * 0.8; } }); } else halka.forEach((h) => { h.visible = false; });
            if (!tzO.visible) return; let v = 0; for (let i = 0; i < TN0; i++) { const q = tz.l[i]; if (!q) { tz.b[i] = 0; continue; } q.t += dt; const t = q.t / q.om; if (t >= 1) { tz.l[i] = null; tz.b[i] = 0; continue; } v = 1; q.vy -= q.g * dt; const f = Math.exp(-dt * 2); q.vx *= f; q.vz *= f; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; tz.p.set([q.x, q.y, q.z], i * 3); const R = TZR[q.k], a = t < 0.4 ? R[0] : R[1], b = t < 0.4 ? R[1] : R[2], w = t < 0.4 ? t / 0.4 : (t - 0.4) / 0.6, g = (1 - t) * (1 - t * 0.3); tz.c.set([mix(a.r, b.r, w) * g, mix(a.g, b.g, w) * g, mix(a.b, b.b, w) * g], i * 3); tz.b[i] = q.boy * (0.55 + 0.75 * Math.sin(Math.min(1, t * 1.6 + 0.2) * PI)); }
            tzO.visible = !!v; tzM.uniforms.h.value = rn.domElement.height * 0.5 / Math.tan(cam.fov * PI / 360) * cam.zoom; ['position', 'color', 'boy'].forEach((x) => { tzG.attributes[x].needsUpdate = true; });
        }

        /* ---------- atış akışı ---------- */
        let kesG = false, is = null, odak = 2, kutla = false, TH = 1, kapali = false, raf = 0, son = 0, zmn = 0;
        const SAP = 0.68; // ok arkasının hedef yüzüne uzaklığı: uç saplanır, arka geride ve (iniş açısı kadar) yukarıda kalır
        const inis = () => { const T1 = M / ayar().hiz; return V(0, -9.81 * T1 / 2 / ayar().hiz, -1).normalize(); };
        // rüzgâr (v589): okçu rüzgârın geldiği yana nişan alır, ok yolda geri sürüklenir → yan sapma 4·dr·u·(1−u), uç yine girilen yere
        const yerOf = (u) => { const p = is.bas.clone().lerp(is.uc, u); p.y += 0.5 * 9.81 * is.T * is.T * u * (1 - u); p.x += 4 * (is.dr || 0) * u * (1 - u); return p; };
        const surukle = () => (yer !== 'salon' && yer !== 'uzay' ? -ruzY * [0, 0.22, 0.55][ruzS] * Math.min(1.4, Math.max(0.5, M / 25)) : 0);
        function okKoy(u) { const p = yerOf(u), q = yerOf(u + 0.0005).sub(p); yo.position.copy(p); yonelt(yo, p, q); yo.rotateZ(u * is.T * 40); yo.updateMatrix(); ucan.m.copy(yo.matrix); sapliYaz(); is.p = p; }
        function firlat() {
            const A = hatlar[is.j]; A.kalk = A.cek = 1; A.var = true; A.poz(zmn); is.bas = A.nk.clone().add(A.g.position); is.son = vur(is.j, is.l[is.n], is.k[is.n]); is.dr = surukle(); is.uc = is.son.clone(); for (let i = 0; i < 6; i++) { const d = is.uc.clone().sub(is.bas); d.y -= 0.5 * 9.81 * is.T * is.T; d.x -= 4 * is.dr; is.uc.copy(is.son).addScaledVector(d.normalize(), -SAP); } ucan = { m: new T.Matrix4(), c: A.tuyC || is.c, j: is.j, v: is.l[is.n] }; A.var = false; A.cek = 0; A.rt = zmn; is.f = 'uc'; is.t = 0; is.u = 0; is.p = is.bas.clone(); is.pn = is.n; ses(0);
            is.sn = is.n === is.l.length - 1; is.kd = kademe(String(is.l[is.n])); is.yan = is.n % 2 ? -1 : 1; is.agir = is.sn || is.kd >= 2; if (is.agir) is.kes = 1; izSil(); const izT = A.iz && A.iz !== 'normal' && YAYR[A.iz]; { const p = []; for (let i = 0; i <= 30; i++) p.push(yerOf(i / 30)); const tg = new T.TubeGeometry(new T.CatmullRomCurve3(p), IZN, izT ? 0.02 : [0.008, 0.012, 0.014, 0.016, 0.018][is.kd], 5); let mm = izM; if (izT) { mm = izV; const q = new T.Color(), cc = new Float32Array(tg.attributes.position.count * 3); for (let i = 0; i < tg.attributes.position.count; i++) { q.set(YAYR[A.iz]((Math.floor(i / 6) / IZN * 3) % 1)); q.convertSRGBToLinear(); cc.set([q.r, q.g, q.b], i * 3); } tg.setAttribute('color', new T.Float32BufferAttribute(cc, 3)); } else izM.color.copy(is.kd ? TZR[is.kd][1] : is.c); mm.opacity = izT ? 0.85 : 0.55; iz = new T.Mesh(tg, mm); iz.geometry.setDrawRange(0, 0); iz.frustumCulled = false; S.add(iz); }
        }
        function sapla() { const v = String(is.l[is.n]), H = hatlar[is.j]; ozelVur(is.j, v); H.ifT = v === 'X' || v === '10' ? 'mutlu' : v === 'M' || +v <= 3 ? 'saskin' : ''; H.ifS = zmn; okKoy(1); saplilar.push(ucan); ucan = null; sapliYaz(); is.f = 'bek'; is.t = 0; ses(1); if (v !== 'M') patla(is.son, kademe(v)); halkaParla(is.j, is.l[is.n]); is.cb(is.n); }
        function bitirIs() { if (!is) return; const a = is; is = null; const A = hatlar[a.j]; A.kalk = 0; A.cek = 0; A.var = true; izSil(); ucan = null; kesG = true; a.r(); }
        // oklar: puan dizisi; cb(n) her ok saplanınca. Geç → atla(): kalanlar hemen saplanır.
        // ek: {k: konumlar, once(n): ok gerilirken, giris: açılış çekimi}
        function gerBasla() { is.f = 'ger'; is.t = 0; const A = hatlar[is.j], s = is.n === is.l.length - 1; if (!is.n || s) { is.kes = 1; A.kalk = A.cek = 0; A.var = true; } is.once && is.once(is.n, s); }
        function oyna(j, oklar, renk, hiz, cb, ek) {
            return new Promise((r) => { kutlaKapat(); odak = j; saplilar = saplilar.filter((o) => o.j !== j); sapliYaz(); if (!oklar.length) return r(); ek = ek || {}; canliYap(false); ozelSifirla(j); is = { j, l: oklar, k: ek.k || [], n: 0, f: 'giris', t: 0, T: M / hiz, c: C(renk), cb, r, once: ek.once, kes: 1 }; if (!ek.giris) gerBasla(); hatlar[j].aci = Math.min(0.35, Math.atan(9.81 * is.T / 2 / hiz)); son = 0; });
        }
        function atla() { if (!is) return; while (is && is.n < is.l.length) { if (is.f === 'bek') { is.n++; if (is.n >= is.l.length) break; } if (is.f !== 'uc') firlat(); sapla(); is.f = 'bek'; } bitirIs(); }
        function esitle(j, kisiler, sapli) { // sapli: hat → puanlar (yeniden açılışta / grup değişince son seri görünsün)
            if (is) return; odak = j < 0 ? (NH - 1) / 2 : j; for (let i = 0; i < hatlar.length; i++) kisiKoy(i, i < NH ? kisiler[i] || null : null);
            if (sapli) { saplilar = []; const d = inis(); sapli.forEach((x) => x.l.forEach((v, n) => { const p = vur(x.j, v, (x.k || [])[n]).addScaledVector(d, -SAP); yo.position.copy(p); yonelt(yo, p, d); yo.updateMatrix(); saplilar.push({ m: yo.matrix.clone(), c: (hatlar[x.j] && hatlar[x.j].tuyC) || C(x.r), j: x.j, v }); })); sapliYaz(); }
        }
        // test: saplı okların hedef düzlemini deldiği halka (0 = hedef dışı)
        function okHalka() { const b = V(0, 0, 0), d = V(0, 0, 0), w = YUZ[M] / 2000; return saplilar.map((o) => { b.setFromMatrixPosition(o.m); d.setFromMatrixColumn(o.m, 2).normalize(); const t = (-M - b.z) / d.z, X = b.x + d.x * t - xOf(o.j), Y = b.y + d.y * t - HY, r = Math.hypot(X, Y) / w; return { v: o.v, h: r < 0.5 ? 'X' : r > 10 ? 'M' : String(10 - Math.floor(r)), x: X / w * 10, y: -Y / w * 10 }; }); }
        let canli = false; function canliYap(v) { if (canli === !!v) return; canli = !!v; if (!canli) hatlar.forEach((h) => { h.kalk = h.cek = 0; h.var = true; }); else hatlar.forEach((h) => { h.aci = Math.min(0.35, Math.atan(9.81 * M / 2 / ayar().hiz / ayar().hiz)); }); }
        function kutlaAc(l) { canliYap(false); hf.visible = false; kursuKur(l.map((x, i) => ({ yer: x.yer, x: xOf([2, 1, 3][i]) }))); kursu.visible = true; cosk = 3; const yr = [2, 1, 3]; for (let i = 0; i < GRUP; i++) { const n = yr.indexOf(i); const k = n >= 0 ? l[n] : null; kisiKoy(i, k); hatlar[i].kazan = !!(k && k.yer === 1); hatlar[i].tab = k ? KY[k.yer] || 0.12 : 0; } saplilar = []; sapliYaz(); kutla = true; kf.visible = true; }
        function kutlaKapat() { kutla = false; kf.visible = false; kursu.visible = false; hatlar.forEach((h) => { h.kazan = false; h.tab = 0; h.sev = 0; h.g.position.y = GY; }); }

        /* ---------- kalite + kare ---------- */
        const BUT = [1.6e6, 1e6, 0.65e6, 0.4e6]; let zoom = 1, kal0 = 0, ort = 0, say = 0, yavas = 0, sagP = 0, altP = 0, solP = 0, dik = false;
        function boyut() { const w = kap.clientWidth, h = kap.clientHeight; if (!w || !h) return; rn.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(BUT[kal0] / (w * h)))); rn.setSize(w, h, false); const a = (w - sagP - solP) / Math.max(80, h - altP); dik = a < 0.9; cam.aspect = w / h; cam.fov = a < 0.75 ? 62 : a < 1.2 ? 52 : 44; if (altP) cam.fov = Math.min(80, cam.fov * 1.15); if (sagP || altP || solP) cam.setViewOffset(w, h, (sagP - solP) / 2, altP / 2, w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix(); }
        function alan(s, a, l) { if (Math.abs(s - sagP) < 2 && Math.abs(a - altP) < 2 && Math.abs(l - solP) < 2) return; sagP = s; altP = a; solP = l; boyut(); }
        function hizOlc(h) { if (h > 0.25) return; ort += h; if (++say < 28) return; const o = ort / say; ort = say = 0; if (o < 0.024 || kal0 >= BUT.length - 1) { yavas = 0; return; } if (++yavas < 2) return; yavas = 0; kal0++; if (kal0 === 2) { gun3.castShadow = false; if (cimen) cimen.visible = false; } if (kal0 === 3 && yag) yag.visible = false; boyut(); }
        const kP = V(4, 3, 6), kB = V(0, 1, -5), hP = V(0, 0, 0), hB = V(0, 0, 0), kO = new T.Object3D();
        function kare(z) {
            if (kapali) return; raf = requestAnimationFrame(kare); if (!is && !kutla && !gos && !tzO.visible && z - son < 30) return; const ham0 = son ? (z - son) / 1000 : 0.016, ham = Math.min(0.1, ham0); son = z; if (!saha || kap.offsetParent === null) return; if (is && document.visibilityState === 'visible') hizOlc(ham0);
            const dt = ham * TH; zmn += ham; let yum = 4, zH = 1;
            if (is) {
                is.t += dt; const A = hatlar[is.j];
                const bas = !is.n, sn1 = is.n === is.l.length - 1; if (is.f === 'giris') { if (is.t > 2.8) gerBasla(); }
                else if (is.f === 'ger') { if (bas || sn1) { A.kalk = is.t / 0.5; A.cek = ez((is.t - 0.45) / (sn1 ? 0.95 : 0.7)); } const fz = sn1 ? 2.05 : bas ? 1.55 : 0.3; if ((bas || sn1) && !is.tik && is.t > fz - 0.12) { is.tik = 1; tik(); } if (is.t > fz) { is.tik = 0; firlat(); } } /* v591: çeneye oturup nişan alır, klikır tıklar, sonra bırakır */
                else if (is.f === 'uc') { const sure = is.sn ? Math.max(1.5, Math.min(2.4, is.T * 2.6)) : is.agir ? Math.max(1.05, Math.min(1.6, is.T * 1.9)) : is.T, u = is.t / sure; /* son ok ve sarı oklar ağır çekim, ötekiler gerçek sürede */ if (u >= 1) sapla(); else { const p0 = is.p && is.pn === is.n ? is.p.clone() : null; okKoy(u); is.pn = is.n; is.u = u; if (p0) tutus(p0, is.p, u, dt); if (iz) { const w = Math.floor(u * IZN), b = Math.max(0, w - (is.agir ? 13 : 40)); iz.geometry.setDrawRange(b * 30, (w - b) * 30); } } }
                else { A.kalk = Math.max(0, 1 - Math.max(0, is.t - 0.25) / 0.5); hfM.opacity = Math.max(0, 0.75 * (0.5 + 0.5 * Math.cos(is.t * 14)) * (1 - is.t)); if (iz) iz.material.opacity = Math.max(0, (iz.material === izV ? 0.85 : 0.55) - is.t * 0.7); const sonuncu = is.n >= is.l.length - 1; if (is.t > (sonuncu ? 1.5 : 0.8)) { if (sonuncu) bitirIs(); else { is.n++; gerBasla(); } } }
            } else if (canli) hatlar.forEach((h) => { if (!h.dolu) return; const p = (zmn * 0.13 + h.f * 0.31) % 1; h.kalk = p < 0.75 ? Math.min(1, p * 7) : Math.max(0, 1 - (p - 0.75) * 7); h.var = p < 0.62; h.cek = h.var ? ez((p - 0.14) / 0.16) : 0; });
            if (karP) karP.position.y = -((zmn * 0.7) % 9); if (ozel.length) ozelKare(ham);
            if (cosk > 0) { cosk = Math.max(0, cosk - ham * 0.9); const c = Math.min(1, cosk); seyG.forEach((g, i) => { g.position.y = Math.abs(Math.sin(zmn * 8 + i * 1.1)) * 0.2 * c; }); } else if (kutla) cosk = 0.6;
            hatlar.forEach((h) => { if (!h.dolu) return; h.sev += ((h.kazan ? 1 : 0) - h.sev) * Math.min(1, ham * 4); if (h.sev < 0.001) h.sev = 0; h.g.position.y = GY + (h.tab || 0) + (h.sev > 0.5 ? Math.abs(Math.sin(zmn * 5)) * (h.gr && h.gr.sev === 'zipla' ? 0.38 : 0.1) : 0); h.poz(zmn); h.isim.visible = !is || is.f === 'giris'; });
            const x = xOf(odak), uz = dik ? 0.8 : 0, sonO = is && is.n === is.l.length - 1, ilkU = is && !is.n && !sonO && is.f === 'uc' && is.t < is.T * 0.5; if (is && !is.n && !sonO && is.f === 'uc' && !ilkU && !is.k1) { is.k1 = 1; is.kes = 1; } /* 1. ok: çizgiden izle, yarı yolda hedefe geç */
            const hOy = hedefAdim(ham);
            if (vit >= 0 && !is) { const x = xOf(vit); if (kap.clientWidth < 700) { hP.set(x + 1.5, 1.4, -1.75 - uz * 0.6); hB.set(x + 0.05, 0.98, 0.3); } else { hP.set(x + 1.2, 1.42, -1.5 - uz * 0.6); hB.set(x + 0.52, 1.08, 0.62); } yum = 4; /* geniş ekranda okçu panelin sağında, yüzü yakın */ }
            else if (gos > 0 && !is) { if (!hOy) gos = Math.max(0, gos - ham); hP.set(0, 2.5, -M + 10.5 + uz * 4); hB.set(0, 1.0, -M - 0.6); yum = 2.4; }
            else if (kutla) { hP.set(Math.sin(zmn * 0.3) * 1.4, 1.75, dik ? -7.5 : -5.6); hB.set(0, dik ? 1.2 : 1.35, 0); yum = 2.5; }
            else if (is && is.f === 'giris') { const q = ez(is.t / 2.8); hP.set(mix(-4.4, x + 1.5, q), mix(yer !== 'salon' ? 5 : 4.2, 1.6, q), mix(-Math.min(13, M * 0.7), -3.1 - uz, q)); hB.set(mix(0, x, q), mix(1.6, 1.15, q), 0.5); yum = 9; }
            else if (is && sonO && is.n && is.f === 'ger') { const q = ez(is.t / 1.9); hP.set(x + mix(1.5, 0.95, q), mix(1.62, 1.52, q), mix(-1.75, -1.2, q) - uz); hB.set(x + 0.02, mix(1.3, 1.36, q), -0.2); zH = 1 + 0.18 * q; yum = 8; } /* gözüne doğru yavaş yakınlaşma */
            else if (is && is.f === 'uc' && is.agir && is.p) { const u = is.u || 0, a = mix(0.25, 2.5, ez((u - 0.12) / 0.7)), R = mix(0.62, 0.34, ez(u * 1.6)) * (dik ? 1.25 : 1); hP.set(is.p.x + Math.cos(a) * R * is.yan, is.p.y + 0.06 + Math.sin(a) * R * 0.75, is.p.z + mix(1.7, 0.75, ez(u * 1.5)) + uz * 0.5); hB.set(is.p.x, is.p.y, is.p.z - mix(2.6, 1.1, u)); yum = 16; zH = 1 + 0.22 * ez((u - 0.6) / 0.4); }
            else if (is && !ilkU && is.f !== 'ger' || is && is.n) { if (is.l[is.n] === 'M' && is.f !== 'ger') { hP.set(x + 1.4, 1.7, -M + 2.2 + uz); hB.set(x + 0.5, 0.8, -M - 1.5); } else { const w = YUZ[M] / 100; const zy = is.f === 'bek' && is.kd >= 2 ? mix(1, 0.7, ez(is.t / 0.9)) : sonO && is.f === 'bek' ? 0.82 : 1; hP.set(x + 0.45 * zy, HY + 0.16, -M + (0.95 + w * 1.35) * zy + uz); hB.set(x, HY, -M); } yum = 7; }
            else { const y = is ? ez(is.t / 1.3) : 0; hP.set(x + mix(1.75, 1.05, y), mix(1.95, 1.72, y), mix(3.5, 1.75, y) + uz); hB.set(x + 0.15, mix(1.05, 1.3, y), -3); zH = 1 + 0.12 * y; }
            if (kesG || (is && is.kes)) { kesG = false; if (is) is.kes = 0; kP.copy(hP); kB.copy(hB); } const q = 1 - Math.exp(-yum * ham * (TH > 1 ? 1.5 : 1)); kP.lerp(hP, q); kB.lerp(hB, q); cam.position.copy(kP); if (sars > 0.002) { sars *= Math.exp(-ham * 7); cam.position.x += Math.sin(zmn * 71) * 0.022 * sars; cam.position.y += Math.sin(zmn * 83 + 1) * 0.022 * sars; if (is && is.f === 'bek') zH += sars * 0.1; } cam.lookAt(kB); zoom += (zH - zoom) * Math.min(1, ham * 9); if (Math.abs(cam.zoom - zoom) > 0.0015) { cam.zoom = zoom; cam.updateProjectionMatrix(); } tzAdim(ham * Math.min(2, TH)); if (window.__shKam) { const k = window.__shKam; cam.position.set(k[0], k[1], k[2]); cam.lookAt(k[3], k[4], k[5]); }
            const fz = is && is.f !== 'ger' ? Math.max(-M, kP.z - 3) : 0; gun3.target.position.set(x, 0, fz); gun3.position.set(x + gunP[0], gunP[1], fz + (kutla ? -gunP[2] : gunP[2]));
            BU.uT.value = zmn; BU.uS.value = ruzY; BU.uW.value = ruzS ? Math.min(1, [0, 0.45, 0.85][ruzS] + 0.15 * Math.sin(zmn * 0.6) * Math.sin(zmn * 1.7 + 1)) : 0.04;
            if (yag && yag.visible) { const a = yag.geometry.attributes.position.array, v = 15 * ham; for (let i = 1; i < a.length; i += 6) { a[i] -= v; a[i + 3] -= v; if (a[i + 3] < 0) { a[i] += 9; a[i + 3] += 9; } } yag.geometry.attributes.position.needsUpdate = true; yag.position.set(kP.x, 0, kP.z - 6); }
            if (kf.visible) { kp.forEach((p, i) => { p[1] -= ham * 0.9; if (p[1] < 0) p[1] = 5 + Math.random(); kO.position.set(p[0] + Math.sin(zmn + p[3]) * 0.2, p[1], p[2]); kO.rotation.set(zmn * 3 + p[3], zmn * 2 + p[3], 0); kO.updateMatrix(); kf.setMatrixAt(i, kO.matrix); }); kf.instanceMatrix.needsUpdate = true; }
            rn.render(S, cam);
        }
        boyut(); raf = requestAnimationFrame(kare);
        panoCiz();
        function kapat() { kapali = true; P1.t.dispose(); P2.t.dispose(); cancelAnimationFrame(raf); if (is) { const r = is.r; is = null; r(); } izSil(); S.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); } }); izM.dispose(); rn.dispose(); try { rn.forceContextLoss(); } catch (e) { } if (rn.domElement.parentNode) rn.domElement.parentNode.removeChild(rn.domElement); }
        return { okHalka, pano: panoCiz, canli: (v) => canliYap(v || vit >= 0), vitrin: (j) => { vit = j; canliYap(j >= 0); kesG = true; }, cos: (n) => { cosk = Math.max(cosk, n); }, sahaKur, oyna, atla, esitle, kutlaAc, kutlaKapat, boyut, alan, kapat, hedef: hedefOyna, hedefSifirla, gosteri: (sn) => { gos = sn; }, konfeti: (v) => { kf.visible = !!v; }, gorunum: (j, gr) => { if (hatlar[j]) hatlar[j].gorun(gr); }, hizlandir: (h) => { TH = h; }, ruzgar: () => ({ s: ruzY, v: ruzS && yer === 'cim' ? ruzV : 0 }), durum: () => ({ dv: Object.keys(dv).map((j) => j + ':' + (dv[j].tip || (!dv[j].G.visible ? 'gitti' : dv[j].G.rotation.x < -1.2 ? 'yerde' : 'ayakta'))).join(), grk: hatlar.map((h) => (h.dolu ? h.grK : '')), hd: hdT, ozel: ozel.map((o) => (o ? o.t + (o.b ? ':' + o.b.filter((b) => b.v && !b.p).length : o.d ? ':kesik' : o.bal != null ? ':ah' : '') : '')).join(), kar: !!karP, ifade: hatlar.map((h) => h.ifW || ''), pet: hatlar.map((h) => (h.pet && h.pet.visible ? h.gr.pet : '')), sevT: hatlar.map((h) => (h.sev > 0.5 ? h.gr.sev || 'kol' : '')), tuy: hatlar.map((h) => (h.tuyC ? '#' + h.tuyC.getHexString() : '')), yer, m: M, nh: NH, hava, ruz: ruzS, bayrak: bay.length + hb.filter(Boolean).length, yagmur: !!yag, canli, kursu: kursu.visible, mesgul: !!is, faz: is ? is.f : '', odak, kutla, sapli: saplilar.length, kisi: hatlar.filter((h) => h.dolu).length, kalite: kal0, cagri: rn.info.render.calls, ucgen: rn.info.render.triangles }) };
    }

    /* ================================================================ arayüz */
    let D = null, _kilit = false, _bitir = null, _kurNo = 0, _sade = false, _webgl = null, _goster = null, _grupNo = -1;
    function webglVar() { if (_webgl != null) return _webgl; try { const c = document.createElement('canvas'), g = c.getContext('webgl'); _webgl = !!g && !(window.__shSade); const x = g && g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } catch (e) { _webgl = false; } return _webgl; }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : dagskEkYukle('vendor/three-r128.min.js'); }
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']];
    function hizOku() { try { const v = +localStorage.getItem('dag_km_sh_hiz'); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return atabilenler().length >= 12 ? 2 : 1; }
    function hizUygula() { const v = hizOku(); if (D) D.hizlandir(v); document.querySelectorAll('#sh-ust [data-sh="hiz"]').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.h === v))); }
    function hizSec(v) { try { localStorage.setItem('dag_km_sh_hiz', String(v)); } catch (e) { } hizUygula(); }
    function gec() { if (!_kilit || !_bitir) return; const b = _bitir; if (D) D.atla(); b(); }
    function css() {
        if (el('sh-css')) return;
        if (!document.querySelector('link[href*="Barlow+Condensed"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@600;700&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'sh-css';
        st.textContent = [
            '.sh-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#17181a;font:600 18px/1.25 "Barlow Condensed","Arial Narrow",system-ui,sans-serif;color:#fff;--sh-sag:0px;--sh-alt:0px;--sh-us:0px}',
            '.sh-sahne>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.sh-ust{position:absolute;left:10px;right:calc(var(--sh-us) + 10px);top:10px;display:flex;gap:8px;flex-wrap:wrap;align-items:stretch;z-index:2;pointer-events:none}',
            '.sh-kutu{background:rgba(20,21,23,.86);border-radius:10px;padding:5px 12px;pointer-events:auto;display:flex;align-items:center;gap:10px}.sh-kutu small{display:block;font-size:15px;color:#cfd2d7}.sh-kutu b{font-size:24px;line-height:1.05}',
            '.sh-sira{cursor:pointer}.sh-sonra{font-size:15px;color:#cfd2d7;white-space:nowrap}.sh-sonra span{text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px;color:#fff}',
            '.sh-sahne button{font:inherit;color:#fff;background:#3a3d42;border:0;border-radius:8px;min-height:40px;padding:2px 12px;cursor:pointer}.sh-sahne button:hover{background:#4a4e54}.sh-sahne button[aria-pressed=true]{background:#ff7a1a;color:#1b0e03}.sh-sahne button:focus-visible{outline:3px solid #fff;outline-offset:2px}',
            '.sh-hiz{gap:4px}.sh-hiz small{margin-right:4px}.sh-hiz .sh-gec{display:none;background:#24b35c;font-size:20px}.sh-ust.kilit .sh-gec{display:block}.sh-ust.kilit .sh-dug,.sh-ust.kilit .sh-sonra{display:none}',
            '.sh-saat b{min-width:2.1em;text-align:center;font-size:30px}.sh-saat.hazir b,.sh-saat.bitti b{color:#ff6a5e}.sh-saat.at b{color:#4be37a}.sh-saat.son b{color:#ffd93b}',
            '.sh-bant{position:absolute;left:0;right:var(--sh-sag);top:15%;z-index:4;text-align:center;pointer-events:none;opacity:0}.sh-bant b{display:inline-block;background:#ff7a1a;color:#1b0e03;padding:4px 34px;font-size:clamp(34px,5.6vw,92px);line-height:1.1;clip-path:polygon(18px 0,100% 0,calc(100% - 18px) 100%,0 100%)}.sh-bant.ac{animation:shbant var(--d,2s) both}@keyframes shbant{0%{opacity:0;transform:translateX(-30%)}12%,84%{opacity:1;transform:none}100%{opacity:0;transform:translateX(20%)}}',
            '.sh-simdi em{font-style:normal;color:#ffd93b;margin-left:14px}.sh-simdi i{font-style:normal;display:inline-grid;place-items:center;min-width:1.7em;height:1.5em;margin:0 2px;border-radius:6px;background:#3a3d42;color:#111;font-weight:700;vertical-align:middle}.sh-simdi i:empty{border:2px solid #6a6e75}.sh-simdi b{margin:0 12px 0 0}.sh-simdi u{text-decoration:none;margin-left:12px;font-weight:700}.sh-puan small{display:block;font-size:.2em;line-height:1.3;color:#fff}',
            '@media (prefers-reduced-motion:reduce){.sh-bant.ac{animation:shbant2 var(--d,2s) both}@keyframes shbant2{0%,100%{opacity:0}10%,90%{opacity:1}}}',
            '.sh-dug{display:flex;gap:6px;pointer-events:auto;flex-wrap:wrap}.sh-dug button{background:rgba(20,21,23,.86)}',
            '.sh-tablo{position:absolute;left:10px;top:var(--sh-tt,74px);width:236px;background:rgba(20,21,23,.86);border-radius:10px;overflow:hidden;z-index:1;pointer-events:none}.sh-tablo header{display:flex;justify-content:space-between;padding:6px 12px;font-size:15px;color:#cfd2d7}',
            '.sh-tablo.gizli{display:none!important}.sh-s{display:grid;grid-template-columns:26px minmax(0,1fr) auto auto;gap:8px;align-items:center;padding:4px 12px;border-top:1px solid #3c3f44;font-size:20px}.sh-s.on{background:#4c311c}.sh-s i{font-style:normal;width:24px;height:24px;border-radius:6px;display:grid;place-items:center;color:#111;font-size:17px}.sh-s span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sh-s em{font-style:normal;font-size:14px;color:#bfc3c9}.sh-s b{font-size:25px;min-width:28px;text-align:right}',
            '.sh-puan{position:absolute;right:calc(var(--sh-sag) + 20px);bottom:calc(var(--sh-alt) + 74px);text-align:right;pointer-events:none;z-index:2;font-weight:700;font-size:clamp(70px,13vw,190px);line-height:.85;opacity:0;text-shadow:0 4px 22px rgba(0,0,0,.75)}.sh-puan.ac{animation:shpat 1.5s both}@keyframes shpat{0%{opacity:0;transform:scale(.5)}12%{opacity:1;transform:scale(1.1)}20%,80%{opacity:1;transform:none}100%{opacity:0}}',
            '.sh-simdi{position:absolute;left:10px;right:calc(var(--sh-sag) + 10px);bottom:calc(var(--sh-alt) + 10px);text-align:center;pointer-events:none;z-index:2}.sh-simdi span{display:inline-block;background:rgba(20,21,23,.86);border-radius:10px;padding:6px 16px;font-size:clamp(17px,1.7vw,26px)}.sh-simdi span:empty{display:none}',
            '.sh-son{position:absolute;left:10px;right:calc(var(--sh-sag) + 10px);bottom:calc(var(--sh-alt) + 12px);z-index:3;display:grid;place-items:center;pointer-events:none}.sh-son>div{background:rgba(20,21,23,.92);border-radius:14px;padding:12px 20px 14px;text-align:center;pointer-events:auto;max-width:100%;display:grid;gap:6px}.sh-son h3{margin:0;font-size:clamp(26px,3vw,50px);line-height:1}.sh-son p{margin:0;font-size:19px;max-height:74px;overflow:auto}.sh-son button{background:#ff7a1a;color:#1b0e03;font-size:21px;min-height:46px}',
            '.sh-pen{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(10,11,12,.78);padding:12px;padding-right:calc(var(--sh-sag) + 12px)}.sh-pen>div{background:#222428;border-radius:14px;padding:16px 18px;max-width:640px;width:100%;display:grid;gap:9px;max-height:calc(100% - 8px);overflow:auto}.sh-pen h3{margin:0;font-size:28px}.sh-pen p{margin:0;font-size:19px;color:#e6e7ea}.sh-pen .sec{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.sh-pen .sec small{width:132px;line-height:1.1;font-size:17px;color:#cfd2d7}.sh-pen .sec button{min-width:52px;min-height:44px}.sh-pen .kapa{position:sticky;bottom:0;background:#24b35c;font-size:21px;min-height:48px}',
            '.sh-m{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:6px;align-items:center;padding:4px 10px;border-top:1px solid #3c3f44;font-size:19px}.sh-m.on{background:#4c311c}.sh-m.br{box-shadow:inset 4px 0 #c9803f}.sh-m span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block;min-width:0}.sh-m span:last-child{text-align:right}.sh-m span.el{color:#8d939b;text-decoration:line-through}.sh-m span.kz{color:#ffd93b}.sh-m i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:1px}.sh-m b{font-size:22px;min-width:46px;text-align:center}',
            '.sh-tkl{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:8px}.sh-tk{background:#2d3035;border-radius:10px;padding:6px;display:grid;gap:6px;box-shadow:inset 4px 0 var(--tk,#6a6e75)}.sh-tk.bos{grid-column:1/-1}.sh-tk>button{background:transparent;text-align:left;font-size:20px;color:var(--tk,#fff);min-height:40px}.sh-tk>button small{color:#cfd2d7;font-size:15px;margin-left:4px}.sh-tk>span{display:flex;flex-wrap:wrap;gap:5px}.sh-pen .tkc{min-width:0;min-height:38px;font-size:17px;padding:0 10px}.sh-pen .uy{color:#ff8a7a}',
            '.sh-o{display:grid;grid-template-columns:12px minmax(0,1fr) auto;gap:3px 8px;align-items:center;padding:5px 12px;border-top:1px solid #3c3f44;font-size:20px}.sh-o.on{background:#4c311c}.sh-o i{width:12px;height:12px;border-radius:3px}.sh-o span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sh-o b{font-size:21px}.sh-o s{grid-column:1/-1;display:block;height:6px;border-radius:3px;background:#3a3d42;overflow:hidden}.sh-o u{display:block;height:100%;transition:width .4s}',
            '.sh-gc{border:0;color:#fff;font:inherit;cursor:pointer;text-align:left;box-shadow:inset 0 0 0 2px #ffd93b}.sh-gc small{color:#ffd93b}.sh-gc span{display:flex;gap:6px;flex-wrap:wrap}.sh-gc i{font-style:normal;font-size:19px;font-weight:700;white-space:nowrap}' +
            '.sh-simdi i{position:relative}.sh-simdi i sup{position:absolute;top:-1.05em;right:-.55em;font-size:.62em;line-height:1.3;background:#ffd93b;color:#111;border-radius:6px;padding:0 3px;white-space:nowrap}.sh-simdi i.g{background:transparent;border:2px dashed #ffd93b;color:#fff;font-size:.8em}' +
            '.sh-oyl{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:6px}.sh-pen .sh-oyl button{display:grid;text-align:left;padding:6px 10px;min-height:58px}.sh-oyl b{font-size:20px}.sh-oyl small{font-size:15px;color:#cfd2d7}.sh-oyl button[aria-pressed=true] small{color:#3b1d05}.sh-pen .oyh{min-width:60px;text-align:center;font-size:28px}.sh-pen i.rk{display:inline-block;width:12px;height:12px;border-radius:50%;margin-right:6px;vertical-align:-1px;border:1px solid #0006}',
            '.sh-pen.yan{background:linear-gradient(90deg,rgba(10,11,12,.72),rgba(10,11,12,.2) 62%,transparent);place-items:start start;pointer-events:none}.sh-pen.yan>div{pointer-events:auto;max-width:440px;background:rgba(34,36,40,.94)}.sh-grk{gap:5px}.sh-pen .sh-grk button{min-height:36px}.sh-pen .sh-gr{gap:5px}.sh-pen .sh-gr small{width:100%;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#9aa0a8}.sh-pen .sh-gr button{min-width:0;min-height:0;width:60px;padding:6px 2px 4px;display:grid;justify-items:center;gap:3px;border-radius:12px}.sh-gr button span{font-size:11.5px;line-height:1.05;white-space:nowrap;overflow:hidden;max-width:58px}.sh-gr .sw i{display:block;width:32px;height:32px;border-radius:50%;background:linear-gradient(135deg,var(--a) 50%,var(--b,var(--a)) 50%);box-shadow:inset 0 0 0 2px rgba(255,255,255,.28),0 1px 3px rgba(0,0,0,.4)}.sh-gr .ik b{font-size:25px;line-height:32px;height:32px}.sh-gr .gd i{background:var(--g)}.sh-pen .sh-gr button.kl{opacity:.5;position:relative}.sh-gr button.kl::after{content:"🔒";position:absolute;top:-5px;right:-3px;font-size:15px}.sh-pen .sh-grt{gap:4px;flex-wrap:nowrap}.sh-pen .sh-grt button{flex:1;min-width:0;min-height:38px;padding:4px 3px;font-size:13.5px;white-space:nowrap}.sh-ods{margin:0;font-size:14px;color:#cfd2d7}.sh-odl{display:grid;gap:6px}.sh-od{display:grid;grid-template-columns:34px 1fr auto;align-items:center;gap:8px;background:rgba(255,255,255,.05);border-radius:10px;padding:6px 10px;opacity:.75}.sh-od.ac{opacity:1;background:rgba(255,190,40,.16);box-shadow:inset 0 0 0 1.5px rgba(255,200,60,.55)}.sh-od>b{font-size:24px;text-align:center}.sh-od span{display:grid;gap:2px}.sh-od strong{font-size:15px}.sh-od small{font-size:12.5px;color:#9aa0a8}.sh-od i{display:block;height:5px;border-radius:3px;background:linear-gradient(90deg,#ffd23a var(--p),rgba(255,255,255,.12) var(--p))}.sh-od em{font-style:normal;font-weight:800;font-size:15px;color:#ffd23a}.sh-rzh{display:flex;align-items:baseline;justify-content:space-between;margin-top:4px}.sh-rzh b{font-size:17px}.sh-rzh small{font-size:12.5px;color:#ffd23a;font-weight:700}.sh-rz{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 4px}.sh-rz>div{display:grid;justify-items:center;text-align:center;gap:2px;opacity:.55}.sh-rz>div.ac{opacity:1}.sh-rz i{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:25px;background:#2c3038;filter:grayscale(1);box-shadow:inset 0 0 0 2px rgba(255,255,255,.12)}.sh-rz .ac i{background:var(--c);filter:none;box-shadow:inset 0 -4px 0 rgba(0,0,0,.22),0 3px 8px rgba(0,0,0,.35),0 0 0 3px rgba(255,255,255,.85)}.sh-rz span{font-size:11.5px;font-weight:700;line-height:1.1}.sh-rz small{font-size:10.5px;color:#9aa0a8}.sh-yol{position:relative;height:230px;border-radius:14px;overflow:hidden;background:linear-gradient(180deg,#8fd0f0 0%,#bfe6f5 34%,#7cc35a 34%,#5aa83f 100%)}.sh-yol svg{position:absolute;inset:0;width:100%;height:100%}.sh-yol .d{position:absolute;transform:translate(-50%,-50%);display:grid;justify-items:center;gap:2px}.sh-yol .d i{width:38px;height:38px;border-radius:50%;display:grid;place-items:center;font-style:normal;font-size:20px;background:#fff;box-shadow:0 3px 0 rgba(0,0,0,.25),0 0 0 3px #3fbf5f}.sh-yol .d.kl i{background:#e9ecef;filter:grayscale(.7);box-shadow:0 3px 0 rgba(0,0,0,.2),0 0 0 3px #9aa0a8}.sh-yol .d.su i{transform:scale(1.15);box-shadow:0 3px 0 rgba(0,0,0,.25),0 0 0 4px #ffd23a,0 0 16px 5px rgba(255,210,58,.7)}.sh-yol .d span{background:rgba(20,22,26,.85);color:#fff;padding:1px 6px;border-radius:7px;font-size:10.5px;white-space:nowrap}.sh-yol em{position:absolute;transform:translate(-50%,-190%);background:#ff7a1a;color:#111;font-style:normal;font-weight:900;font-size:11.5px;padding:2px 7px;border-radius:9px;white-space:nowrap}.sh-odul{position:absolute;left:50%;top:74px;transform:translateX(-50%);z-index:9;max-width:86%;text-align:center;background:linear-gradient(135deg,#ffd23a,#ff7a1a);color:#1b1206;font:800 21px/1.2 "Barlow Condensed","Arial Narrow",sans-serif;padding:10px 20px;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.45);animation:shOd 4.8s forwards;pointer-events:none}@keyframes shOd{0%{opacity:0;transform:translate(-50%,-14px) scale(.9)}8%{opacity:1;transform:translate(-50%,0) scale(1)}85%{opacity:1}100%{opacity:0}}',
            '.sh-agac{display:flex;gap:10px;overflow-x:auto;padding-bottom:4px}.sh-agac>div{display:grid;gap:8px;align-content:start;min-width:158px}.sh-agac>div>small{font-size:16px;color:#ffb27a}.sh-mac{background:#2d3035;border-radius:8px;padding:5px 8px;display:grid;gap:2px}.sh-mac.br{box-shadow:inset 4px 0 #c9803f}.sh-pen .sh-mac p{display:flex;justify-content:space-between;gap:8px;font-size:18px}.sh-pen .sh-mac p.kz{color:#ffd93b}.sh-pen .sh-mac p.el{color:#8d939b;text-decoration:line-through}.sh-mac em{font-style:normal;font-size:13px;color:#bfc3c9}.sh-mac span{display:flex;gap:4px;flex-wrap:wrap}.sh-pen .sh-mac span button{min-height:32px;min-width:0;font-size:14px;padding:0 7px}.sh-pen .rek{font-size:17px;color:#cfd2d7}',
            '@media (max-width:700px){.sh-pen.yan{place-items:end stretch;background:linear-gradient(0deg,rgba(10,11,12,.75),transparent 70%)}.sh-pen.yan>div{max-width:none;max-height:58%}.sh-o{padding:2px 8px;font-size:16px}.sh-o b{font-size:17px}.sh-m{padding:2px 6px;font-size:15px;gap:3px}.sh-m b{font-size:17px;min-width:34px}.sh-m i{display:none}.sh-pen .sec small{width:100%}.sh-hiz small,.sh-dug [data-sh=nasil]{display:none}.sh-ust{gap:5px}.sh-sahne .sh-ust button{min-height:36px}.sh-kutu{padding:3px 8px;gap:6px}.sh-kutu b{font-size:19px}.sh-kutu small{font-size:13px}.sh-sonra{display:none}.sh-sahne button{padding:2px 8px;font-size:16px}.sh-tablo{width:158px}.sh-s{padding:2px 8px;font-size:16px;gap:5px}.sh-s em{display:none}.sh-s b{font-size:19px}.sh-tablo header{padding:3px 8px;font-size:13px}}'
        ].join('\n'); document.head.appendChild(st);
    }
    const RK = (v) => (v === 'M' ? '#d3d6db' : v === 'X' || +v > 8 ? '#ffd93b' : +v > 6 ? '#ff7a6c' : +v > 4 ? '#6fc3ff' : '#ffffff');
    function puanGoster(v, c, g) { const y = el('sh-puan'); if (!y) return; y.innerHTML = (g ? g.p : v === 'M' ? 'ISKA' : v) + '<small>' + (g ? esc(g.t) : (ayar().m / ayar().hiz).toFixed(2).replace('.', ',') + ' sn') + '</small>'; y.style.color = c || RK(v); y.classList.remove('ac'); void y.offsetWidth; y.classList.add('ac'); }
    let _bz = 0; function bant(m, sn) { const p = panel() && panel().querySelector('.sh-sahne'); if (!p) return; let y = el('sh-bant'); if (y) y.remove(); y = document.createElement('div'); y.id = 'sh-bant'; y.className = 'sh-bant ac'; y.setAttribute('role', 'status'); y.style.setProperty('--d', (sn || 2) + 's'); y.innerHTML = '<b>' + esc(m) + '</b>'; p.appendChild(y); clearTimeout(_bz); _bz = setTimeout(() => y.remove(), (sn || 2) * 1000); }
    // yayın bandı: ad · ok kutuları · toplam · liderlik için gereken
    function altBant(ad, renk, adet, l, top, ek, gs) { const y = el('sh-simdi'); if (!y) return; let k = ''; for (let i = 0; i < adet; i++) { const gi = gs && gs.e[i] ? '<sup>' + gs.e[i] + (gs.m[i] > 1 ? '×' + gs.m[i] : '') + '</sup>' : ''; k += l[i] ? '<i style="background:' + RK(l[i]) + '">' + (l[i] === 'M' ? '–' : l[i]) + gi + '</i>' : gs && gs.ik[i] ? '<i class="g">' + gs.ik[i] + '</i>' : '<i></i>'; } y.innerHTML = '<b style="color:' + renk + '">' + esc(ad) + '</b>' + k + '<u>' + (top == null ? '' : esc(top)) + '</u>' + (ek ? '<em>' + esc(ek) + '</em>' : '') + (gs && gs.ek ? '<em>🌟 +10</em>' : '') + (gs && gs.fin > 1 ? '<em>🏁 ×2</em>' : ''); }
    /* ---- ⏱ yarışma saati (gerçek saniye) */
    let _saat = null, _saatZ = null, _saatSon = '';
    function saatHTML() { const d = saatDurum(_saat, Date.now()), c = d.f !== 'bos' && d.f !== 'bitti'; return '<div class="sh-kutu sh-saat ' + d.f + '" id="sh-saatk"><b id="sh-saat">' + (d.f === 'bos' ? saatYazi(ayar().sure) : d.f === 'hazir' ? d.n : saatYazi(d.n)) + '</b><button type="button" data-sh="saat">' + (c ? '■ Durdur' : '▶ Süre') + '</button></div>'; }
    function saatCiz() {
        const d = saatDurum(_saat, Date.now()), t = d.f === 'bos' ? saatYazi(ayar().sure) : d.f === 'hazir' ? String(d.n) : saatYazi(d.n), k = d.f + t; if (D) { D.pano({ s: { f: d.f, t: t } }); if (!_kilit) D.canli(d.f === 'at' || d.f === 'son'); } if (k === _saatSon) return d; _saatSon = k;
        const y = el('sh-saatk'); if (y) { y.className = 'sh-kutu sh-saat ' + d.f; el('sh-saat').textContent = t; y.querySelector('button').textContent = d.f === 'bos' || d.f === 'bitti' ? '▶ Süre' : '■ Durdur'; } return d;
    }
    function saatTik() {
        const p = panel(); if (!_saat || !p || p.offsetParent === null) { saatKapat(); return; } const e = _saat.f, d = saatCiz(); if (d.f === e) return; _saat.f = d.f;
        if (d.f === 'at' || (e === 'hazir' && d.f === 'son')) { duduk(1); bant('ATIŞ SERBEST', 1.5); } else if (d.f === 'bitti') { duduk(3); bant('SÜRE DOLDU', 2); setTimeout(() => spiker('dur'), 2300); clearInterval(_saatZ); _saatZ = null; setTimeout(() => { if (_saat && _saat.f === 'bitti') saatKapat(); }, 5000); }
    }
    function saatKapat() { clearInterval(_saatZ); _saatZ = null; _saat = null; saatCiz(); }
    function saatDokun() { const d = saatDurum(_saat, Date.now()); if (d.f !== 'bos' && d.f !== 'bitti') { if (d.f !== 'hazir') duduk(3); saatKapat(); return; } _saat = { bas: Date.now(), sn: ayar().sure, f: 'hazir' }; duduk(2); setTimeout(() => { if (_saat) spiker('cizgi'); }, 1500); clearInterval(_saatZ); _saatZ = setInterval(saatTik, 100); saatCiz(); }
    function simdiYaz(m) { const y = el('sh-simdi'); if (y) y.textContent = m; }
    function kilitle(v) { _kilit = !!v; const u = el('sh-ust'); if (u) u.classList.toggle('kilit', _kilit); const t = el('sh-tablo'); if (t) t.classList.toggle('gizli', _kilit); alanOlc(); }
    const kisi = (k) => liste().find((s) => kimlik(s) === k);
    function alanOlc() {
        const p = panel(), sh = p && p.querySelector('.sh-sahne'); if (!sh) return; const r = sh.getBoundingClientRect(); if (!r.width) return;
        const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * 0.6) { if (q.left > r.left + r.width * 0.35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * 0.7, r.bottom - q.top)); }
        sh.style.setProperty('--sh-sag', Math.round(sag) + 'px'); sh.style.setProperty('--sh-us', (sag && q.top < r.top + 170 ? Math.round(sag) : 0) + 'px'); sh.style.setProperty('--sh-alt', Math.round(alt) + 'px');
        const u = el('sh-ust'), t = el('sh-tablo'); if (u) sh.style.setProperty('--sh-tt', (u.offsetHeight + 18) + 'px');
        if (t && u && !_kilit) { const bos = r.height - alt - u.offsetHeight - 18 - 60 - 30; let n = Math.max(0, Math.min(8, Math.floor(bos / (r.width < 700 ? 29 : 37)))); if (r.width < 700 && r.height - alt < 420) n = 0; if (+t.dataset.n !== n) { t.dataset.n = n; tabloCiz(); } } if (D) D.alan(sag, alt, t && !_kilit && t.offsetParent && r.width > 700 ? t.offsetWidth + 16 : 0);
    }
    // canlı sıralama; seri oynarken o ana kadar saplanan oklar sayılır (_goster)
    const adK = (k) => { const x = k && kisi(k); return x ? ilkAd(x.ad) : k ? String(k).split('|')[1] : 'bay'; };
    function panoUst(m) { const r = D ? D.ruzgar() : { v: 0 }, ku = (rekor().u || {})[rekAn(m, 3)]; return (r.v ? (r.s > 0 ? '→ ' : '← ') + r.v + ' m/sn · ' : '') + (ku ? 'REKOR ' + ku.p + ' · ' : ''); }
    // 🥊 eleme: kim ne durumda (at / bekle / gecti / elendi / yok / bitti)
    function elemeBilgi(E, k) {
        const m = E && macOf(E, k); if (!m) return { f: E && E.tur.length && E.kisi.indexOf(k) >= 0 ? 'elendi' : 'yok' }; const d = macDurum(m), t = m.a === k ? 'a' : 'b', o = t === 'a' ? 'b' : 'a';
        if (d.kaz) return { m, d, t, o, f: E.bitti ? 'bitti' : d.kaz === k ? 'gecti' : 'elendi' };
        const ben = (m['s' + t] || []).length, rak = (m['s' + o] || []).length, q = (m['s' + o] || [])[ben];
        return { m, d, t, o, f: ben > rak ? 'bekle' : 'at', set: ben + 1, so: d.so, puan: t === 'a' ? d.pa : d.pb, rpuan: t === 'a' ? d.pb : d.pa, rakTop: q ? (d.so ? degerOf(q[0]) : setTop(q)) : null };
    }
    const elemeBasladi = (E) => !!E && E.tur.some((t) => t.some((m) => (m.sa || []).length || (m.sb || []).length || (m.ta || []).length || (m.tb || []).length || m.ver));
    const tkUyeler = (T, no) => Object.keys(T.uye).filter((k) => T.uye[k] === no).sort((x, y) => atabilenler().map(kimlik).indexOf(x) - atabilenler().map(kimlik).indexOf(y));
    const tamSay = (l, boy) => (l || []).filter((q) => q.length >= boy).length, setToplam = (q) => (q || []).reduce((a, e) => a + setTop(e.o), 0);
    // 👥 sporcunun takım elemesindeki durumu: at / bekle (takım rakibi bekliyor) / arkadas (önce takım arkadaşları) / gecti / elendi / yok / bitti
    function takimBilgi(T, k) {
        const no = T.uye[k]; if (!no) return { f: 'yok' }; const key = 'T' + no, E = T.E; if (!E || !E.tur.length) return { f: 'kur', key };
        const m = macOf(E, key); if (!m) return { f: 'elendi', key }; const d = takimDur(T.boy)(m), t = m.a === key ? 'a' : 'b', o = t === 'a' ? 'b' : 'a', b = { m, d, t, o, key, rk: m[o] };
        if (d.kaz) return Object.assign(b, { f: E.bitti ? 'bitti' : d.kaz === key ? 'gecti' : 'elendi' });
        const L = m['t' + t] || [], Rr = m['t' + o] || [], ca = tamSay(L, T.boy), cb = tamSay(Rr, T.boy), cur = L[ca] || [];
        if (ca > cb) return Object.assign(b, { f: 'bekle' });
        const at = atabilenler().map(kimlik), uy = tkUyeler(T, no).filter((x) => at.indexOf(x) >= 0), herkes = uy.every((x) => cur.some((e) => e.k === x));
        if (cur.some((e) => e.k === k) && !herkes) return Object.assign(b, { f: 'arkadas' });
        const rs = Rr[ca] && Rr[ca].length >= T.boy ? Rr[ca] : null;
        return Object.assign(b, { f: 'at', set: ca + 1, so: d.so, puan: t === 'a' ? d.pa : d.pb, rpuan: t === 'a' ? d.pb : d.pa, cur, eksik: T.boy - cur.length, rakTop: rs ? (d.so ? rs.reduce((a, e) => a + degerOf(e.o[0]), 0) : setToplam(rs)) : null });
    }
    function takimYazi(T, s, b) {
        if (!T.E || !T.E.tur.length) return 'Takımları kur: 👥 Takımlar'; if (!s) return 'Sırada kim var? Sporcu seç'; const ad = ilkAd(s.ad), tk = b.key ? tkOf(b.key).ad : '', r = b.rk ? tkOf(b.rk).ad : '';
        return b.f === 'at' ? 'Sıradaki: ' + ad + ' (' + tk + ') · ' + (b.so ? 'ALTIN OK (tek ok)' : 'Set ' + b.set + ' · ' + b.puan + '–' + b.rpuan) + ' · takım seti ' + setToplam(b.cur) + (b.rakTop != null ? ' · ' + r + ' ' + b.rakTop : '')
            : b.f === 'arkadas' ? ad + ' bu seti attı · sıra takım arkadaşlarında' : b.f === 'bekle' ? tk + ' seti tamam · şimdi ' + r : b.f === 'gecti' ? tk + ' turu geçti · öteki maçlar bitince ' + (b.m.bronz ? 'sıralama' : 'sonraki tur') : b.f === 'elendi' ? tk + ' elendi · maçı süren takımdan birini seç' : b.f === 'yok' ? ad + ' bir takımda değil · 👥 Takımlar' : '';
    }
    function tabloTakim(t) {
        const st = gun(), T = takimAl(st), E = T.E || { tur: [] }, dur = takimDur(T.boy), tl = E.tur[E.tur.length - 1] || [], s = siradaki(), ak = s && T.uye[kimlik(s)] ? 'T' + T.uye[kimlik(s)] : '', n = +(t.dataset.n || 6);
        if (D) { const m = tl.find((x) => x.a === ak || x.b === ak) || tl.find((x) => !dur(x).kaz) || tl[0], d = m && dur(m); D.pano({ b: panoUst(ayar().m) + (m ? macAd(E, m) + (d.kaz ? '' : d.so ? ' · ALTIN OK' : ' · SET ' + (Math.min(tamSay(m.ta, T.boy), tamSay(m.tb, T.boy)) + 1)) : 'TAKIM'), l: m ? [[m.a, d.pa], [m.b, d.pb]].filter((q) => q[0]).map((q) => ({ y: '', ad: tkOf(q[0]).ad, p: q[1], r: tkOf(q[0]).r })) : [] }); }
        t.style.display = n && tl.length ? '' : 'none'; let l = tl.slice(); const ai = l.findIndex((m) => m.a === ak || m.b === ak); if (n && ai >= n) l = [l[ai]].concat(l.filter((x, i) => i !== ai));
        const yan = (m, d, x) => '<span class="' + (d.kaz ? (d.kaz === m[x] ? 'kz' : 'el') : '') + '">' + (m[x] ? '<i style="background:' + tkOf(m[x]).r + '"></i>' + esc(tkOf(m[x]).ad) : 'bay') + '</span>';
        t.innerHTML = '<header><span>' + (tl.length ? turAd(tl) : 'Takım') + '</span><span>' + T.boy + '\'' + (T.boy === 2 ? 'şer' : 'er') + ' kişi</span></header>' + l.slice(0, n).map((m) => { const d = dur(m); return '<div class="sh-m' + (m.a === ak || m.b === ak ? ' on' : '') + (m.bronz ? ' br' : '') + '">' + yan(m, d, 'a') + '<b>' + (d.bay || d.verdi ? '✓' : d.pa + '–' + d.pb) + '</b>' + yan(m, d, 'b') + '</div>'; }).join('');
    }
    // sahnede: A takımı soldaki hatlarda, B sağdakilerde; her üyenin bu setteki okları
    function takimHat(T, m, side, k) { const uy = tkUyeler(T, tkOf(m[side]).no), i = uy.indexOf(k), nh = hatSay(); return i < 0 ? -1 : side === 'a' ? i : nh - T.boy + i; }
    function takimSahneYer(T, m) { const yer = [], sap = []; ['a', 'b'].forEach((x) => { if (!m[x]) return; const tk = tkOf(m[x]), L = m['t' + x] || [], son = L.length ? L[L.length - 1] : []; tkUyeler(T, tk.no).forEach((k) => { const j = takimHat(T, m, x, k), sp = kisi(k); if (j < 0 || !sp) return; yer[j] = { ad: ilkAd(sp.ad), r: tk.r, gr: grOf(k) }; const e = son.filter((q) => q.k === k).pop(); sap.push({ j, r: tk.r, l: e ? e.o : [], k: e ? e.y : null }); }); }); return { yer, sap }; }
    function sahneTakim(zorla) {
        const st = gun(), T = takimAl(st), E = T.E, s = siradaki(), k = s ? kimlik(s) : '', no = T.uye[k], key = no ? 'T' + no : '', tl = E ? E.tur[E.tur.length - 1] || [] : [], dur = takimDur(T.boy);
        const m = (key && E && macOf(E, key)) || tl.find((x) => !dur(x).kaz) || null, id = m ? 't' + macNo(E, m) : 'tx', yeni = zorla || _grupNo !== id; _grupNo = id;
        if (!m) { D.esitle(-1, [], yeni ? [] : null); return; } const y = takimSahneYer(T, m), side = m.a === key ? 'a' : m.b === key ? 'b' : ''; D.esitle(side ? takimHat(T, m, side, k) : -1, y.yer, yeni ? y.sap : null);
    }
    function sonucTakim(st) {
        const T = takimAl(st), l = T.E ? elemeKursu(T.E, takimDur(T.boy)) : [], p = panel() && panel().querySelector('.sh-sahne'); if (!l.length || !p) return; const uyeAd = (key) => tkUyeler(T, tkOf(key).no).map(adK).join(', ');
        if (!el('sh-son')) { const d = document.createElement('div'); d.className = 'sh-son'; d.id = 'sh-son'; d.innerHTML = '<div><h3>🏆 ' + esc(tkOf(l[0].k).ad) + ' şampiyon</h3><p>' + esc(uyeAd(l[0].k)) + (l.length > 1 ? '<br>' + l.slice(1).map((x) => (x.yer === 2 ? '🥈 ' : '🥉 ') + esc(tkOf(x.k).ad)).join(' · ') : '') + '</p><button type="button" data-sh="yenile">Yeni takım elemesi</button></div>'; p.appendChild(d); }
        if (D && !D.durum().kutla) D.kutlaAc(l.map((x) => ({ ad: x.yer + '. ' + tkOf(x.k).ad, r: tkOf(x.k).r, yer: x.yer })));
    }
    // 👥 takım kurma penceresi: önce çocuğa, sonra takımına dokun
    let _tkSec = '', _tkUyari = '';
    function takimAc() {
        const st = gun(), T = takimAl(st), bas = elemeBasladi(T.E), tl = takimlar(T), bos = atabilenler().filter((x) => !T.uye[kimlik(x)]), dis = bas ? ' disabled' : '';
        const chip = (k, ad) => '<button type="button" class="tkc" data-sh="tkc" data-k="' + esc(k) + '" aria-pressed="' + (_tkSec === k) + '"' + dis + '>' + esc(ad) + '</button>';
        pen('<h3>👥 Takımlar</h3>' + (bas ? '<p>Takım elemesi başladı. Takımları değiştirmek için ↺ Baştan.</p>' : '<div class="sec"><small>Takım kaç kişi?</small>' + [2, 3].map((n) => '<button type="button" data-sh="sec" data-a="tk" data-v="' + n + '" aria-pressed="' + (T.boy === n) + '">' + n + (n === 2 ? '\'şer' : '\'er') + '</button>').join('') + '</div><p>' + (_tkUyari ? '<b class="uy">' + esc(_tkUyari) + '</b> ' : '') + (_tkSec ? '<b>' + esc(adK(_tkSec)) + '</b> seçildi: şimdi takımına dokun.' : 'Önce çocuğa, sonra takımına dokun.') + '</p>')
            + '<div class="sh-tkl">' + tl.map((t) => '<div class="sh-tk" style="--tk:' + t.r + '"><button type="button" data-sh="tk" data-n="' + t.no + '"' + dis + '>' + t.ad + ' <small>' + t.uye.length + '/' + T.boy + '</small></button><span>' + t.uye.map((k) => chip(k, adK(k))).join('') + '</span></div>').join('')
            + (bos.length || _tkSec ? '<div class="sh-tk bos"><button type="button" data-sh="tk" data-n="0"' + dis + '>Takımsız <small>' + bos.length + '</small></button><span>' + bos.map((x) => chip(kimlik(x), ilkAd(x.ad))).join('') + '</span></div>' : '') + '</div>'
            + '<div class="sec">' + (bas ? '' : '<button type="button" data-sh="tkdag">Kalanları dağıt</button><button type="button" data-sh="tkbos">Hepsini boşalt</button>') + (T.E && T.E.tur.length ? '<button type="button" data-sh="tablo">🗂 Eşleşmeler</button>' : '') + '</div>');
        _tkUyari = '';
    }
    function tkKaydet(st) { yaz(A_GUN(), st); takimAl(st); _grupNo = -1; if (!_kilit) hud(); takimAc(); }
    function tkTik(k) { _tkSec = _tkSec === k ? '' : k; takimAc(); }
    function tkKoy(no) { if (!_tkSec || _kilit) { takimAc(); return; } const st = gun(), T = takimAl(st); if (elemeBasladi(T.E)) return takimAc(); if (no) { if (tkUyeler(T, no).length >= T.boy && T.uye[_tkSec] !== no) { _tkUyari = TK_AD[no - 1] + ' dolu.'; return takimAc(); } T.uye[_tkSec] = no; } else delete T.uye[_tkSec]; _tkSec = ''; tkKaydet(st); }
    function tkDagit() { const st = gun(), T = takimAl(st); if (elemeBasladi(T.E) || _kilit) return; const tl = takimlar(T); atabilenler().forEach((x) => { const k = kimlik(x); if (T.uye[k]) return; const t = tl.filter((q) => q.uye.length < T.boy).sort((p1, p2) => p1.uye.length - p2.uye.length || p1.no - p2.no)[0]; if (t) { T.uye[k] = t.no; t.uye.push(k); } }); _tkSec = ''; tkKaydet(st); }
    function tkBosalt() { const st = gun(), T = takimAl(st); if (elemeBasladi(T.E) || _kilit) return; T.uye = {}; _tkSec = ''; tkKaydet(st); }
    function tabloEleme(t) {
        const st = gun(), E = elemeAl(st), tl = E.tur[E.tur.length - 1] || [], s = siradaki(), ak = s ? kimlik(s) : '', n = +(t.dataset.n || 6);
        if (D) { const b = ak ? elemeBilgi(E, ak) : {}, m = b.m || tl.find((x) => !macDurum(x).kaz) || tl[0], d = m && macDurum(m); D.pano({ b: panoUst(ayar().m) + (m ? macAd(E, m) + (d.kaz ? '' : d.so ? ' · ALTIN OK' : ' · SET ' + (Math.min((m.sa || []).length, (m.sb || []).length) + 1)) : 'ELEME'), l: m ? [[m.a, d.pa], [m.b, d.pb]].filter((q) => q[0]).map((q) => ({ y: '', ad: adK(q[0]), p: q[1], r: kisi(q[0]) ? renkOf(kisi(q[0])) : '#fff' })) : [] }); }
        t.style.display = n && tl.length ? '' : 'none'; let l = tl.slice(); const ai = l.findIndex((m) => m.a === ak || m.b === ak); if (n && ai >= n) l = [l[ai]].concat(l.filter((x, i) => i !== ai));
        const yan = (m, d, x) => '<span class="' + (d.kaz ? (d.kaz === m[x] ? 'kz' : 'el') : '') + '">' + (m[x] && kisi(m[x]) ? '<i style="background:' + renkOf(kisi(m[x])) + '"></i>' : '') + esc(adK(m[x])) + '</span>';
        t.innerHTML = '<header><span>' + (tl.length ? turAd(tl) : 'Eleme') + '</span><span>' + (E.tohum === 'sira' ? 'sıralamaya göre' : 'kura') + '</span></header>' + l.slice(0, n).map((m) => { const d = macDurum(m); return '<div class="sh-m' + (m.a === ak || m.b === ak ? ' on' : '') + (m.bronz ? ' br' : '') + '">' + yan(m, d, 'a') + '<b>' + (d.bay || d.verdi ? '✓' : d.pa + '–' + d.pb) + '</b>' + yan(m, d, 'b') + '</div>'; }).join('');
    }
    function tabloCiz() {
        const t = el('sh-tablo'); if (!t) return; if (oyunMi()) return tabloOyun(t); if (takimMi()) return tabloTakim(t); if (elemeMi()) return tabloEleme(t); if (D) { const s0 = _goster || gun(), l0 = siralama(s0, atabilenler().map(kimlik)).filter((x) => x.tur); D.pano({ b: panoUst(ayar().m) + ayar().m + ' m · TUR ' + Math.min(s0.tur, enAzTur(s0, atabilenler().map(kimlik)) + 1) + '/' + s0.tur, l: l0.slice(0, 3).map((x) => { const k = kisi(x.k); return { y: x.yer, ad: k ? ilkAd(k.ad) : '', p: x.top, r: k ? renkOf(k) : '#fff' }; }) }); } const st = _goster || gun(), l = siralama(st, atabilenler().map(kimlik)), s = siradaki(), ak = s ? kimlik(s) : '', n = +(t.dataset.n || 6); t.style.display = n && l.length ? '' : 'none';
        let g = l.slice(0, n); if (ak && n && !g.some((x) => x.k === ak)) { const b = l.find((x) => x.k === ak); if (b) g = g.slice(0, n - 1).concat([b]); }
        const tb = Math.min(st.tur, enAzTur(st, l.map((x) => x.k)) + 1);
        t.innerHTML = '<header><span>Sıralama</span><span>Tur ' + tb + '/' + st.tur + '</span></header>' + g.map((x) => { const k = kisi(x.k); return k ? '<div class="sh-s' + (x.k === ak ? ' on' : '') + '"><i style="background:' + renkOf(k) + '">' + (x.tur ? x.yer : '–') + '</i><span>' + esc(ilkAd(k.ad)) + '</span><em>' + x.tur + '/' + st.tur + '</em><b>' + x.top + '</b></div>' : ''; }).join('');
    }
    function hat(s) { const i = atabilenler().indexOf(s); return i < 0 ? { g: 0, j: -1 } : { g: Math.floor(i / GRUP), j: i % GRUP }; }
    const macNo = (E, m) => { for (let i = 0; i < E.tur.length; i++) { const j = E.tur[i].indexOf(m); if (j >= 0) return 'e' + (i + 1) + '-' + j; } return 'x'; };
    function macYer(m, ek) { const yer = []; [[1, m && m.a], [3, m && m.b]].forEach((q) => { const x = q[1] && kisi(q[1]); if (x) yer[q[0]] = { ad: ilkAd(x.ad), r: renkOf(x), gr: grOf(kimlik(x)) }; }); if (!m && ek) yer[2] = ek; return yer; }
    function sahneEleme(zorla) {
        const st = gun(), E = elemeAl(st), s = siradaki(), k = s ? kimlik(s) : '', m = (k && macOf(E, k)) || (E.tur[E.tur.length - 1] || []).find((x) => !macDurum(x).kaz) || null, id = m ? macNo(E, m) : 'x', yeni = zorla || _grupNo !== id; _grupNo = id;
        D.esitle(m ? (k === m.b ? 3 : k === m.a ? 1 : -1) : -1, macYer(m), yeni && m ? [[1, m.a, m.sa, m.ya], [3, m.b, m.sb, m.yb]].filter((q) => q[1] && kisi(q[1])).map((q) => ({ j: q[0], r: renkOf(kisi(q[1])), l: (q[2] || []).length ? q[2][q[2].length - 1] : [], k: (q[3] || [])[(q[2] || []).length - 1] })) : yeni ? [] : null);
    }
    function sahneEsitle(zorla) { // sıradakinin grubu hatlara
        if (!D) return; if (oyunMi()) return sahneOyun(zorla); if (takimMi()) return sahneTakim(zorla); if (elemeMi()) return sahneEleme(zorla); const st = gun(), l = atabilenler(), s = siradaki(), h = hat(s), grup = l.slice(h.g * GRUP, h.g * GRUP + GRUP), yeni = zorla || _grupNo !== h.g, kay = Math.floor((GRUP - grup.length) / 2);
        _grupNo = h.g; const yer = []; grup.forEach((x, i) => { yer[i + kay] = { ad: ilkAd(x.ad), r: renkOf(x), gr: grOf(kimlik(x)) }; });
        D.esitle(h.j < 0 ? -1 : h.j + kay, yer, yeni ? grup.map((x, i) => { const q = st.seri[kimlik(x)] || []; return { j: i + kay, r: renkOf(x), l: q.length ? q[q.length - 1] : [], k: (st.yer || {})[kimlik(x)] }; }) : null); return h.j + kay;
    }
    function hud() {
        const u = el('sh-ust'); if (!u) return; const st = gun(), l = liste(), s = siradaki(), at = atabilenler(), kim = at.map(kimlik), tb = enAzTur(st, kim), tamam = kim.filter((k) => atanTur(st, k) > tb).length;
        const tm = takimMi(), em = elemeMi(), om = oyunMi(), E = em ? elemeAl(st) : null, T = tm ? takimAl(st) : null, O = om ? oyunAl(st) : null, OD = om ? oyD(O) : null, bs = (x) => (om ? oyunBilgi(O, OD, kimlik(x)) : tm ? takimBilgi(T, kimlik(x)) : elemeBilgi(E, kimlik(x))), sb = s && (em || tm || om) ? bs(s) : null, bitti = om ? OD.bitti && O.log.length > 0 : tm ? !!(T.E && T.E.bitti) : em ? E.bitti : st.bitti;
        const attiIdx = l.map((x, j) => ((em || tm || om ? bs(x).f !== 'at' : atanTur(st, kimlik(x)) > tb) ? j : -1)).filter((j) => j >= 0).join(','), sonra = [];
        if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonra.push('<span data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
        u.innerHTML = '<div class="sh-kutu sh-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim atacak?"><span><small>Sırada · ' + (om ? oyunAd(O) + (sb && sb.f === 'at' ? ' · ' + sb.seri + '/' + O.cfg.tur + '. seri' : '') : tm ? (sb && sb.key ? tkOf(sb.key).ad + (sb.m ? ' · ' + macAd(T.E, sb.m) : '') + (sb.f === 'at' ? (sb.so ? ' · altın ok' : ' · set ' + sb.set) : '') : 'takımsız') : em ? (sb && sb.m ? macAd(E, sb.m) + (sb.f === 'at' ? (sb.so ? ' · altın ok' : ' · set ' + sb.set) : '') : 'Eleme') : Math.min(st.tur, tb + 1) + '. tur · ' + tamam + '/' + at.length + ' attı') + '</small><b' + (s ? ' style="color:' + renkOf(s) + '"' : '') + '>' + (s ? esc(ilkAd(s.ad)) : 'Sporcu seç') + '</b></span>' + (sonra.length ? '<span class="sh-sonra">sonra: ' + sonra.join(' · ') + '</span>' : '') + '</div>'
            + '<div class="sh-kutu sh-hiz"><small>⏩ Hız</small>' + HIZ.map((h) => '<button type="button" data-sh="hiz" data-h="' + h[0] + '" aria-pressed="' + (h[0] === hizOku()) + '">' + h[1] + '</button>').join('') + '<button type="button" class="sh-gec" data-sh="gec" title="Hareketi atla, sonucu göster">⏭ Geç</button></div>'
            + gucKutu(st, s, om ? O : null, sb) + saatHTML() + '<div class="sh-dug"><button type="button" data-sh="ayar">⚙ Saha · ' + ayar().m + ' m</button>' + (om ? '<button type="button" data-sh="oyun">🎲 Oyun</button>' : tm ? '<button type="button" data-sh="takim">👥 Takımlar</button>' : em ? '<button type="button" data-sh="tablo">🗂 Tablo</button>' : basladi(st) && !st.bitti ? '<button type="button" data-sh="bitir">🏁 Bitir</button>' : '') + '<button type="button" id="sh-yeni-btn" data-sh="yeni">↺ Baştan</button></div>';
        tabloCiz(); saatCiz(); const kart = el('sh-son'); if (kart && !bitti) kart.remove();
        if (om) simdiYaz(bitti ? '' : oyunYazi(O, OD, s, sb)); else if (tm) simdiYaz(bitti ? '' : takimYazi(T, s, sb)); else if (em) simdiYaz(bitti ? '' : !E.tur.length ? 'Eleme için en az 2 sporcu gerekli' : s ? elemeYazi(E, s, sb) : 'Sırada kim var? Sporcu seç'); else simdiYaz(st.bitti ? '' : s ? (atanTur(st, kimlik(s)) >= st.tur ? ilkAd(s.ad) + ' turlarını tamamladı · sıradaki sporcuyu seç' : 'Sıradaki: ' + ilkAd(s.ad) + ' · ' + (atanTur(st, kimlik(s)) + 1) + '. tur') : 'Sırada kim var? Sporcu seç');
        if (!_kilit) { if (bitti) sonucAc(st); else { if (D && D.durum().kutla) { D.kutlaKapat(); _grupNo = -1; } sahneEsitle(); } }
    }
    // ⚡ üst şeritte: sıradakinin bu serideki güçleri (dokununca güç penceresi)
    function gucKutu(st, s, O, sb) {
        let G = null, a = []; if (O) { G = oyunGucG(O) || (!O.log.length ? oyunGucG({ cfg: oyunCfg(ayar()), sd: O.sd }) : null); if (G) a = s && sb && sb.f === 'at' ? gucAktif(G, { k: kimlik(s), i: sb.seri - 1, son: sb.seri === O.cfg.tur }) : G.l; }
        else if (!takimMi() && !elemeMi()) { G = gcOf(st); if (G.l.length) { const i = s ? atanTur(st, kimlik(s)) : 0; a = s && i < st.tur ? gucAktif(G, { k: kimlik(s), i, son: i === st.tur - 1 }) : G.l; } }
        if (!G || !G.l.length) return ''; const l = a.map(gucOf).filter(Boolean);
        return '<button type="button" class="sh-kutu sh-gc" data-sh="gucler" title="' + esc(l.map((g) => g.ad).join(', ')) + '"><small>⚡ Güç' + (G.m === 'kura' ? ' · çekiliş' : '') + '</small><span>' + (l.length ? l.map((g) => '<i>' + g.ik + (l.length <= 2 ? ' ' + esc(g.ad) : '') + '</i>').join('') : '—') + '</span></button>';
    }
    function gucAc() {
        if (_kilit) return; const a = ayar(), st = gun(), om = oyunMi(), O = om ? oyunAl(st) : null, kil = om ? O.log.length > 0 && !oyD(O).bitti : basladi(st) && !st.bitti, tip = takimMi() || elemeMi(), c = om ? oyunCfg(a) : null;
        pen('<h3>⚡ Güçler</h3><p>Dokun, seç: seçilen güçler her seride puanı büyütür. Kutucuklarda ikonu görünür.' + (kil ? ' <b>Yarış sürüyor; değişiklik yeni yarışta geçerli.</b>' : '') + '</p>'
            + '<div class="sh-oyl sh-gcl">' + GUCLER.map((g) => '<button type="button" data-sh="gc" data-v="' + g.id + '" aria-pressed="' + (a.gc.indexOf(g.id) >= 0) + '"><b>' + g.ik + ' ' + g.ad + '</b><small>' + g.kisa + '</small></button>').join('') + '</div>'
            + '<div class="sec"><small>Nasıl?</small>' + [['hep', 'Hepsi her seride'], ['kura', 'Her seriye bir güç (çekiliş)']].map((x) => '<button type="button" data-sh="sec" data-a="gcM" data-v="' + x[0] + '" aria-pressed="' + (a.gcM === x[0]) + '">' + x[1] + '</button>').join('') + '<button type="button" data-sh="gcbos">Hiçbiri</button></div>'
            + '<p class="rek">' + (tip ? 'Eleme ve takım elemesinde güç sayılmaz; toplam puan yarışında ve saha oyunlarında sayılır. ' : '') + (c && (c.id === 'renk' || c.id === 'zincir') ? 'Renk avında ve zincirde güç sayılmaz (ok sayısı / can sayılır). ' : '') + '🏅 Rekorlar güçsüz puanla tutulur.</p>');
    }
    function gcTik(id) { if (_kilit || !gucOf(id)) return; const a = ayar(), l = a.gc.slice(), i = l.indexOf(id); if (i >= 0) l.splice(i, 1); else { l.push(id); const z = { son2: 'son3', son3: 'son2' }[id]; if (z && l.indexOf(z) >= 0) l.splice(l.indexOf(z), 1); } a.gc = l; yaz(A_AYAR, a); _grupNo = -1; hud(); gucAc(); }
    function gcBos() { if (_kilit) return; const a = ayar(); a.gc = []; yaz(A_AYAR, a); hud(); gucAc(); }
    const gucKural = (G) => (G && G.l.length ? '<p>⚡ <b>Güçler</b>' + (G.m === 'kura' ? ' (her seriye biri çekilir)' : '') + ': ' + G.l.map(gucOf).filter(Boolean).map((g) => g.ik + ' ' + g.ad).join(' · ') + '. Rekor güçsüz puandır.</p>' : '');
    function elemeYazi(E, s, b) { const ad = ilkAd(s.ad), r = b.m && b.o ? adK(b.m[b.o]) : '';
        return b.f === 'at' ? 'Sıradaki: ' + ad + ' · ' + (b.so ? 'ALTIN OK (tek ok)' : 'Set ' + b.set + ' · ' + b.puan + '–' + b.rpuan) + (r ? ' · rakip ' + r + (b.rakTop != null ? ' (' + b.rakTop + ' attı)' : '') : '')
            : b.f === 'bekle' ? ad + ' bu seti attı · şimdi ' + r : b.f === 'gecti' ? ad + ' turu geçti · öteki maçlar bitince ' + (b.m.bronz ? 'sıralama' : 'sonraki tur') : b.f === 'elendi' ? ad + ' elendi · maçı süren sporcuyu seç' : b.f === 'yok' ? ad + ' bu elemede yok (eleme başladıktan sonra geldi)' : ''; }
    function sonucEleme(st) {
        const E = elemeAl(st), l = elemeKursu(E), p = panel() && panel().querySelector('.sh-sahne'); if (!l.length || !p) return;
        if (!el('sh-son')) { const d = document.createElement('div'); d.className = 'sh-son'; d.id = 'sh-son'; d.innerHTML = '<div><h3>🏆 ' + esc(adK(l[0].k)) + ' şampiyon</h3>' + (l.length > 1 ? '<p>' + l.slice(1).map((x) => (x.yer === 2 ? '🥈 ' : '🥉 ') + esc(adK(x.k))).join(' · ') + '</p>' : '') + '<button type="button" data-sh="yenile">Yeni eleme</button></div>'; p.appendChild(d); }
        if (D && !D.durum().kutla) D.kutlaAc(l.map((x) => ({ ad: x.yer + '. ' + adK(x.k), r: kisi(x.k) ? renkOf(kisi(x.k)) : '#ff7a1a', yer: x.yer, gr: grOf(x.k) })));
        if (l[0] && l[0].yer === 1) odulKaz(l[0].k, 'e' + bugun());
    }
    function sonucAc(st) {
        if (oyunMi()) return sonucOyun(st); if (takimMi()) return sonucTakim(st); if (elemeMi()) return sonucEleme(st);
        const l = siralama(st, atabilenler().map(kimlik)).filter((x) => x.tur), p = panel() && panel().querySelector('.sh-sahne'); if (!l.length || !p) return; const b = l.filter((x) => x.yer === 1), adOf = (x) => { const k = kisi(x.k); return k ? ilkAd(k.ad) : x.k.split('|')[1]; };
        if (!el('sh-son')) { const d = document.createElement('div'); d.className = 'sh-son'; d.id = 'sh-son'; d.innerHTML = '<div><h3>🏆 ' + esc(b.map(adOf).join(' ve ')) + (b.length > 1 ? ' birinci (eşit)' : ' kazandı') + '</h3>' + (l.length > 7 ? '<p>' + l.map((x) => x.yer + '. ' + esc(adOf(x)) + ' ' + x.top).join(' · ') + '</p>' : '') + '<button type="button" data-sh="yenile">Yeni yarış</button></div>'; p.appendChild(d); }
        if (D && !D.durum().kutla) D.kutlaAc(l.slice(0, 3).map((x) => { const k = kisi(x.k); return { ad: x.yer + '. ' + adOf(x), r: k ? renkOf(k) : '#ff7a1a', yer: x.yer, gr: grOf(x.k) }; }));
        if (l.length > 1) b.forEach((x) => odulKaz(x.k, 'y' + (st.gsd || st.tarih)));
    }
    function yarisSifirla() { const g0 = gun(); let st; if (oyunMi()) { st = g0; const O = oyunAl(st); O.log = []; O.bitti = false; O.sd = Math.floor(Math.random() * 1e9); _oyGos = null; if (D) { D.hedefSifirla(); D.konfeti(false); } } else if (takimMi()) { st = g0; if (st.tk) st.tk.E = null; } else if (elemeMi()) { st = g0; delete st.el; } else st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false, el: g0.el, tk: g0.tk, gsd: rasgele() }; yaz(A_GUN(), st); _grupNo = -1; if (D) D.kutlaKapat(); const k = el('sh-son'); if (k) k.remove(); hud(); }
    function sor(m, f, e) { if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste(m, f, e, 'Vazgeç'); else f(); }
    const yeniSor = () => sor((oyunMi() ? 'Oyun baştan başlasın mı?<br><small>Takımlar ve kurallar kalır. ' : takimMi() ? 'Takım elemesi baştan başlasın mı?<br><small>Takımlar kalır, eşleşmeler yeniden çekilir. ' : elemeMi() ? 'Eleme baştan başlasın mı?<br><small>Eşleşmeler yeniden kurulur. ' : 'Yarışma baştan başlasın mı?<br><small>') + 'Sporcuların kayıtlı serileri silinmez, yalnız bu yarışın puanları sıfırlanır.</small>', yarisSifirla, 'Baştan başla');
    const bitirSor = () => sor('Yarışma şimdi bitsin mi?<br><small>Turu eksik olanlar, attıkları kadar puanla sıralanır.</small>', () => { if (_kilit) return; const st = gun(); st.bitti = true; yaz(A_GUN(), st); hud(); sonSes(); }, 'Bitir');
    function sonSes() { nota([523, 659, 784, 1047]); seyirci('alkis', 1.2); setTimeout(() => spiker('bitti'), 500); }
    function penKapat() { const k = el('sh-pen'); if (k) k.remove(); if (_vit && !_vitTut) { _vit = false; if (D) D.vitrin(-1); _grupNo = -1; if (!_kilit) hud(); } }
    function pen(ic, cls) { const sh = panel() && panel().querySelector('.sh-sahne'); if (!sh) return; penKapat(); const d = document.createElement('div'); d.className = 'sh-pen' + (cls ? ' ' + cls : ''); d.id = 'sh-pen'; d.innerHTML = '<div>' + ic + '<button type="button" class="kapa" data-sh="kapat">Tamam</button></div>'; sh.appendChild(d); d.addEventListener('click', (e) => { if (e.target === d) penKapat(); }); }
    function tabloAc() {
        const st = gun(), tm = takimMi(), T = tm ? takimAl(st) : null, E = tm ? T.E || { tur: [] } : elemeAl(st), dur = tm ? takimDur(T.boy) : macDurum, adX = (k) => (tm ? (k ? tkOf(k).ad : 'bay') : adK(k)); if (!E.tur.length) { pen('<h3>🥊 Eleme</h3><p>Eleme için en az 2 sporcu gerekli.</p>'); return; } const son = E.tur.length - 1;
        pen('<h3>🗂 Eleme tablosu</h3><p>' + (tm ? 'Takımlar kura ile eşleşti.' : E.tohum === 'sira' ? 'Bugünkü puan yarışına göre eşleşti: 1. sıradaki sonuncuyla.' : 'Kura ile eşleşti.') + ' Set kazanan 2, berabere 1; ' + (tm ? 5 : 6) + ' olan geçer.</p><div class="sh-agac">' + E.tur.map((t, ti) => '<div><small>' + turAd(t) + (t.some((m) => m.bronz) ? ' + bronz' : '') + '</small>' + t.map((m, mi) => { const d = dur(m);
            return '<div class="sh-mac' + (m.bronz ? ' br' : '') + '">' + [['a', d.pa], ['b', d.pb]].map((q) => '<p class="' + (d.kaz && m[q[0]] ? (d.kaz === m[q[0]] ? 'kz' : 'el') : '') + '">' + esc(adX(m[q[0]])) + '<b>' + (m.a && m.b && !d.verdi ? q[1] : '') + '</b></p>').join('') + (d.sets.length ? '<em>' + d.sets.map((q) => (q[2] ? 'altın ' : '') + q[0] + '–' + q[1]).join(' · ') + '</em>' : d.verdi ? '<em>rakip gelmedi</em>' : '')
                + (!tm && !d.kaz && ti === son && m.a && m.b ? '<span>' + ['a', 'b'].map((x) => '<button type="button" data-sh="ver" data-m="' + mi + '" data-t="' + x + '">' + esc(adK(m[x])) + ' gelmedi</button>').join('') + '</span>' : '') + '</div>'; }).join('') + '</div>').join('') + '</div>');
    }
    function verSor(mi, t) { const st = gun(), E = elemeAl(st), m = (E.tur[E.tur.length - 1] || [])[mi]; if (!m || !m[t] || macDurum(m).kaz) return; const o = t === 'a' ? 'b' : 'a';
        sor(esc(adK(m[t])) + ' gelmedi mi?<br><small>' + esc(adK(m[o])) + ' maçı kazanmış sayılır.</small>', () => { if (_kilit) return; const st2 = gun(), E2 = elemeAl(st2), m2 = (E2.tur[E2.tur.length - 1] || [])[mi]; if (!m2 || macDurum(m2).kaz) return; m2.ver = t; elemeIlerle(E2); yaz(A_GUN(), st2); _grupNo = -1; hud(); tabloAc(); if (E2.bitti) sonSes(); }, 'Evet'); }
    function nasilAc() {
        if (oyunMi()) return nasilOyun();
        if (takimMi()) { pen('<h3>👥 Takım elemesi</h3><p>Takımlar ' + ayar().tk + '\'' + (ayar().tk === 2 ? 'şer' : 'er') + ' kişi, koç <b>👥 Takımlar</b> penceresinden kurar: önce çocuğa, sonra takımına dokun.</p><p>Her üye bir seri atar; takımın seti bu serilerin <b>toplamı</b>dır. Seti kazanan takım <b>2</b>, berabere kalanlar <b>1</b> set puanı alır. <b>5</b> set puanına ilk ulaşan takım turu geçer.</p><p>Set, iki takımın bütün üyeleri atınca kapanır. 4–4 olursa <b>altın ok</b>: her üye tek ok atar, toplamı yüksek olan kazanır. Takımda eksik varsa bir üye iki kez atabilir.</p><p>Maçlar aynı anda oynanır; final, bronz maçı ve kürsü vardır.</p>' + kuralOrtak()); return; }
        if (elemeMi()) { pen('<h3>🥊 Eleme (1\'e 1)</h3><p>İki sporcu karşı karşıya. Her seri bir <b>set</b>tir: seti kazanan <b>2</b>, berabere kalan ikisi de <b>1</b> set puanı alır. <b>6</b> set puanına ilk ulaşan turu geçer.</p><p>Set, <b>iki sporcu da atınca</b> kapanır. 5–5 olursa <b>altın ok</b>: tek ok, yüksek olan kazanır (X 10\'u geçer; eşitse hedefe dokunarak girilenlerde merkeze yakın olan, yoksa yeniden).</p><p>Bütün maçlar aynı anda oynanır; herkes kendi maçının setini atar. Bugün puan yarışı yapıldıysa 1. sıradaki sonuncuyla eşleşir, yapılmadıysa kura. Yarı finali kaybedenler <b>bronz maçı</b> atar.</p>' + kuralOrtak()); return; }
        nasilAc0(); }
    const kuralOrtak = () => '<p>🏅 Her seri sporcunun bu mesafedeki <b>kişisel rekoruyla</b> ve <b>kulüp rekoruyla</b> karşılaştırılır (bu cihazda tutulur).</p><p>🌦️ Hava ve rüzgâr yalnız görüntüdür: ok rüzgârda kayar ama yine girilen puana iner.</p>';
    function nasilAc0() { const a = ayar(); pen('<h3>🏹 Yarışma Sahası</h3><p>Okunu at, puanını söyle: 3B sporcun aynı puanı hedefe atar. <b>X 10 sayılır, ıska 0.</b></p><p>Puanı hedefe dokunarak girersen ok <b>tam o yere</b> saplanır.</p><p>⏱ <b>Süre</b> gerçek yarışma saatidir: 2 düdük çizgiye geç, 1 düdük at, 3 düdük dur. Puanı değiştirmez.</p><p>Puanlar toplanır. Kazanan, <b>herkes ' + gun().tur + ' turunu attıktan sonra</b> açıklanır. Eşit puan aynı sıradır.</p><p>Saha, mesafe, ok hızı ve tur sayısı <b>⚙ Saha</b> düğmesinde. Şimdi: ' + (a.yer === 'cim' ? 'çim saha' : 'salon') + ', ' + a.m + ' m, ' + a.hiz + ' m/sn.</p>' + gucKural(gcOf(gun())) + kuralOrtak()); }
    function ayarAc() {
        const a = ayar(), st = gun(), sec = (b, ad, l, v) => '<div class="sec"><small>' + b + '</small>' + l.map((x) => '<button type="button" data-sh="sec" data-a="' + ad + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '">' + x[1] + '</button>').join('') + '</div>';
        const ru = rekor().u || {}, rl = Object.keys(ru).sort((x, y) => parseFloat(x) - parseFloat(y) || x.localeCompare(y)).map((k) => k.split('|')[0] + ' m · ' + k.split('|')[1] + ' ok: <b>' + ru[k].p + '</b> ' + esc(ru[k].ad));
        pen('<h3>⚙ Saha</h3>' + sec('Yarışma türü', 'tip', [['puan', 'Toplam puan'], ['eleme', 'Eleme (1\'e 1)'], ['takim', 'Takım eleme'], ['oyun', 'Saha oyunu']], a.tip) + (a.tip === 'oyun' ? '<div class="sec"><small></small><button type="button" data-sh="oyun">🎲 Oyunu ve kuralı seç</button></div>' : '') + (a.tip === 'takim' ? sec('Takım kaç kişi?', 'tk', [[2, '2\'şer'], [3, '3\'er']], a.tk) : '') + sec('Alan', 'yer', ALANLAR, a.yer) + (a.yer === 'cim' ? sec('Hava', 'hava', HAVA, a.hava) : '') + (ruzVar(a.yer) ? sec('Rüzgâr', 'ruz', RUZ, a.ruz) : '') + sec('Hedef', 'hd', HEDEFLER, a.hd) + sec('Mesafe (metre)', 'm', Object.keys(YUZ).map((m) => [+m, m]), a.m) + sec('Ok hızı (m/sn)', 'hiz', HIZLAR.map((h, i) => [h, h + ' · ' + ['yavaş', 'orta', 'hızlı', 'çok hızlı'][i]]), a.hiz) + sec((a.tip === 'eleme' ? 'Puan yarışı kaç tur?' : 'Yarışma kaç tur?') + (basladi(st) ? ' (bu yarış ' + st.tur + ' tur; değişirse sonraki yarışta geçerli)' : ''), 'tur', TURLAR.map((t) => [t, t + ' tur']), a.tur) + sec('⏱ Atış süresi (saniye)', 'sure', SURELER.map((t) => [t, String(t)]), a.sure) + (rl.length ? '<p class="rek">🏅 Kulüp rekorları: ' + rl.join(' · ') + '</p>' : '') + '<div class="sec">' + (a.tip === 'puan' || a.tip === 'oyun' ? '<button type="button" data-sh="gucler">⚡ Güçler' + (a.gc.length ? ' (' + a.gc.map((id) => gucOf(id).ik).join('') + ')' : '') + '</button>' : '') + '<button type="button" data-sh="gor">🧢 Okçu görünümü</button><button type="button" data-sh="nasil">📜 Kurallar</button></div>');
    }
    function ayarSec(ad, v) { if (_kilit) return; const a = ayar(); if (ad === 'gcM') { a.gcM = v; yaz(A_AYAR, a); hud(); gucAc(); return; } a[ad] = ad === 'yer' || ad === 'tip' || ad === 'hava' || ad === 'oy' || ad === 'oyR' || ad === 'hd' ? v : +v; yaz(A_AYAR, a); const tkP = !!el('sh-pen') && !!document.querySelector('#sh-pen .sh-tkl') && !document.querySelector('#sh-pen .sh-oyl'), oyP = !!document.querySelector('#sh-pen .sh-oyl'); const st = gun(); if (ad === 'tur' && !basladi(st)) { st.tur = a.tur; yaz(A_GUN(), st); } if (D) { D.sahaKur(a.yer, a.m, a.hava, a.ruz, hatSay(), a.hd); D.kutlaKapat(); _grupNo = -1; } hud(); if ((ad === 'tk' && tkP) || (ad === 'tip' && v === 'takim')) takimAc(); else if (/^oy/.test(ad) || (ad === 'tip' && v === 'oyun') || oyP) oyunAc(); else ayarAc(); }

    /* ================================================================ kabuk */
    let _ro = null, _olcZ = null;
    function shSahneKur() {
        const p = panel(); if (!p) return; css(); if (_bitir) { const b = _bitir; _bitir = null; b(); }
        if (D) { D.kapat(); D = null; } if (_ro) { _ro.disconnect(); _ro = null; } clearInterval(_olcZ); _kilit = false; _goster = null; _grupNo = -1; const no = ++_kurNo;
        p.innerHTML = '<div class="sh-sahne"><div class="sh-ust" id="sh-ust"></div><div class="sh-tablo" id="sh-tablo"></div><div class="sh-puan" id="sh-puan" aria-live="polite"></div><div class="sh-simdi"><span id="sh-simdi"></span></div></div>';
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-sh]') : null; if (!b) return; const m = b.dataset.sh; if (m === 'hiz') hizSec(+b.dataset.h); else if (m === 'gec') gec(); else if (m === 'saat') saatDokun(); else if (m === 'ayar') ayarAc(); else if (m === 'sec') ayarSec(b.dataset.a, b.dataset.v); else if (m === 'nasil') nasilAc(); else if (m === 'kapat') penKapat(); else if (m === 'yeni') yeniSor(); else if (m === 'yenile') yarisSifirla(); else if (m === 'bitir') bitirSor(); else if (m === 'tablo') tabloAc(); else if (m === 'takim') takimAc(); else if (m === 'tkc') tkTik(b.dataset.k); else if (m === 'tk') tkKoy(+b.dataset.n); else if (m === 'tkdag') tkDagit(); else if (m === 'tkbos') tkBosalt(); else if (m === 'ver') verSor(+b.dataset.m, b.dataset.t); else if (m === 'oyun') oyunAc(); else if (m === 'oyh') oyHSec(+b.dataset.d); else if (m === 'oyuy') oyUye(b.dataset.k); else if (m === 'oybit') oyBitir(); else if (m === 'gor') gorunumAc(); else if (m === 'gucler') gucAc(); else if (m === 'gc') gcTik(b.dataset.v); else if (m === 'gcbos') gcBos(); else if (m === 'grk') { _grSec = b.dataset.k; gorunumAc(); } else if (m === 'grs') grSec(b.dataset.a, b.dataset.v); else if (m === 'grz') grRast(); else if (m === 'grt') { _grTab = b.dataset.t; gorunumAc(); } else if (m === 'grh') grHepsi(); };
        hud(); const sh = p.querySelector('.sh-sahne'); try { _ro = new ResizeObserver(() => { if (D) D.boyut(); alanOlc(); }); _ro.observe(sh); } catch (e) { } _olcZ = setInterval(alanOlc, 700); alanOlc();
        _sade = !webglVar();
        if (!_sade) threeHazir().then(() => { if (no !== _kurNo || !sh.isConnected) return; try { D = dunyaKur(sh); const a = ayar(); D.sahaKur(a.yer, a.m, a.hava, a.ruz, hatSay(), a.hd); } catch (e) { try { console.warn('saha 3B', e); } catch (x) { } if (D) { try { D.kapat(); } catch (x) { } } D = null; _sade = true; return; } hizUygula(); alanOlc(); if (!_kilit) hud(); }).catch(() => { _sade = true; });
        try { const an = 'dag_km_kural_saha', b = bugun(), test = !!navigator.webdriver && !window.__shTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(); } } catch (e) { }
    }
    function shGuncelle() { const p = panel(); if (!p) return; if (!p.querySelector('.sh-sahne')) return shSahneKur(); if (_kilit) return; hud(); }
    /* ================================================================ 🎲 saha oyunları — arayüz (v591) */
    const oyunMi = () => ayar().tip === 'oyun', OY_HAT = { 2: [1, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4] };
    function oyunCfg(a) { const h = (a.oyH || {})[a.oy]; return { id: a.oy, H: h > 0 ? h : null, tk: a.oyTk, tur: a.tur > 3 ? 3 : a.tur, renk: a.oyR, esik: a.oyE, can: a.oyC, gc: { l: a.gc.slice(), m: a.gcM } }; }
    // bugünün oyunu: başlamadıysa ayarlar canlı okunur; gelen çocuk en az kişili takıma girer (sonra koç elle taşıyabilir)
    function oyunAl(st) {
        let O = st.oy; if (!O || !Array.isArray(O.log) || typeof O.uye !== 'object' || !O.uye) O = st.oy = { uye: {}, log: [], sd: Math.floor(Math.random() * 1e9), bitti: false };
        if (!O.log.length && !O.bitti) { const c = oyunCfg(ayar()); if (!O.cfg || O.cfg.tk !== c.tk) O.uye = {}; O.cfg = c; }
        const at = atabilenler().map(kimlik), tk = O.cfg.tk; let deg = false;
        at.forEach((k) => { if (O.uye[k] >= 1 && O.uye[k] <= tk) return; const say = []; for (let i = 1; i <= tk; i++) say.push(at.filter((x) => O.uye[x] === i).length); O.uye[k] = 1 + say.indexOf(Math.min.apply(null, say)); deg = true; });
        if (deg) yaz(A_GUN(), st); return O;
    }
    const oyD = (O) => oyunDurum(O, atabilenler().map(kimlik)), oyunAd = (O) => { const o = OYUNLAR.find((x) => x.id === O.cfg.id) || OYUNLAR[0]; return o.ik + ' ' + o.ad; };
    const oyunHat = (O, no) => (O.cfg.tk === 1 ? -1 : (OY_HAT[O.cfg.tk] || [2])[no - 1]), sonSeriT = (O, no) => O.log.filter((e) => e.t === no).pop(), sonSeriK = (O, k) => O.log.filter((e) => e.k === k).pop();
    const oyunDeger = (O, T) => (O.cfg.id === 'zincir' ? T.can + '/' + O.cfg.can + ' can' : T.deger + '/' + T.H), esikAd = (n) => (ESIKLER.find((x) => x[0] === n) || [0, ''])[1];
    const kisiYer = (x, r) => ({ ad: ilkAd(x.ad), r: r || renkOf(x), gr: grOf(kimlik(x)) });
    function oyunYazi(O, D1, s, b) {
        if (!s) return 'Sırada kim var? Sporcu seç'; const c = O.cfg, ad = ilkAd(s.ad), T = b.T, tk = T && c.tk > 1 ? ' (' + T.ad + ')' : '';
        if (b.f === 'at') return 'Sıradaki: ' + ad + tk + ' · ' + b.seri + '. seri · ' + (c.id === 'kart' ? 'Kart: ' + KARTLAR[b.c].ad + ' · ' + T.top + '/' + T.H : c.id === 'renk' ? 'Renk: ' + renkAd(b.c) + ' · ' + T.sayi + '/' + T.H : c.id === 'tam' ? T.top + '/' + T.H + ' · ' + (T.H - T.top) + ' kaldı, geçen patlar' : c.id === 'zincir' ? esikAd(c.esik) + ' · ' + T.can + ' can' : T.top + '/' + T.H);
        return b.f === 'tamam' ? ad + ' serilerini attı · sıradakini seç' : b.f === 'erken' ? (T.dustu ? T.ad + ' canlarını bitirdi' : T.ad + ' tam tutturdu!') + ' · başka takımdan seç' : b.f === 'yok' ? ad + ' oyunda değil' : '';
    }
    function tabloOyun(t) {
        const st = gun(), O = oyunAl(st), D1 = oyD(O), c = O.cfg, s = siradaki(), my = s ? O.uye[kimlik(s)] : 0, n = +(t.dataset.n || 6), up = (x) => String(x).toLocaleUpperCase('tr-TR'), oy = OYUNLAR.find((x) => x.id === c.id) || OYUNLAR[0];
        if (D) D.pano({ b: panoUst(ayar().m) + up(oy.ad) + (c.id === 'renk' && c.renk !== 'karisik' ? ' · ' + up(renkAd(c.renk)) : ''), l: D1.takimlar.slice(0, 3).map((T) => ({ y: '', ad: T.ad, p: c.id === 'zincir' ? T.can + ' can' : T.deger + '/' + T.H, r: T.r })) });
        t.style.display = n && D1.takimlar.length ? '' : 'none';
        t.innerHTML = '<header><span>' + oy.ik + ' ' + esc(oy.ad) + '</span><span>' + (c.id === 'zincir' ? esc(esikAd(c.esik)) : c.tur + ' seri') + '</span></header>' + D1.takimlar.slice(0, Math.max(1, n)).map((T) => { const y = c.id === 'zincir' ? T.can / c.can : Math.min(1, T.deger / T.H);
            return '<div class="sh-o' + (T.no === my ? ' on' : '') + '"><i style="background:' + T.r + '"></i><span>' + esc(T.ad) + '</span><b>' + esc(oyunDeger(O, T)) + '</b><s><u style="width:' + Math.round(y * 100) + '%;background:' + (T.basari && c.id !== 'zincir' ? '#3ddc6c' : T.r) + '"></u></s></div>'; }).join('');
    }
    // sahnede: hep birlikte → puan yarışı gibi 5'li grup; takımlar → her takım kendi hattında (son atan üyesiyle)
    function sahneOyun(zorla) {
        const st = gun(), O = oyunAl(st), s = siradaki(), k = s ? kimlik(s) : '';
        if (O.cfg.tk === 1) { const l = atabilenler(), h = hat(s), grup = l.slice(h.g * GRUP, h.g * GRUP + GRUP), yeni = zorla || _grupNo !== 'o' + h.g, kay = Math.floor((GRUP - grup.length) / 2); _grupNo = 'o' + h.g; const yer = []; grup.forEach((x, i) => { yer[i + kay] = kisiYer(x); });
            D.esitle(h.j < 0 ? -1 : h.j + kay, yer, yeni ? grup.map((x, i) => { const e = sonSeriK(O, kimlik(x)); return { j: i + kay, r: renkOf(x), l: e ? e.o : [], k: e ? e.y : null }; }) : null); return; }
        const D1 = oyD(O), yer = [], sap = [], yeni = zorla || _grupNo !== 'ot'; _grupNo = 'ot';
        D1.takimlar.forEach((T) => { const j = oyunHat(O, T.no), e = sonSeriT(O, T.no), kk = O.uye[k] === T.no ? k : e ? e.k : T.uye[0], x = kisi(kk); if (!x) return; yer[j] = kisiYer(x, T.r); sap.push({ j, r: T.r, l: e ? e.o : [], k: e ? e.y : null }); });
        D.esitle(O.uye[k] ? oyunHat(O, O.uye[k]) : -1, yer, yeni ? sap : null);
    }
    function oyunSahneAt(O, s, key) { // atanı sahneye koyar, hattını döndürür
        if (O.cfg.tk === 1) { const l = atabilenler(), ix = Math.max(0, l.indexOf(s) >= 0 ? l.indexOf(s) : l.findIndex((x) => kimlik(x) === key)), g = Math.floor(ix / GRUP), grup = l.slice(g * GRUP, g * GRUP + GRUP), kay = Math.floor((GRUP - grup.length) / 2), yer = []; grup.forEach((x, n) => { yer[n + kay] = kisiYer(x); }); const j = (ix % GRUP) + kay; D.esitle(j, yer, _grupNo !== 'o' + g ? [] : null); _grupNo = 'o' + g; return j; }
        const D1 = oyD(O), yer = [], no = O.uye[key]; D1.takimlar.forEach((T) => { const e = sonSeriT(O, T.no), kk = T.no === no ? key : e ? e.k : T.uye[0], x = kisi(kk); if (x) yer[oyunHat(O, T.no)] = kisiYer(x, T.r); });
        const j = no ? oyunHat(O, no) : 2; if (!no) yer[2] = kisiYer(s); D.esitle(j, yer, _grupNo !== 'ot' ? [] : null); _grupNo = 'ot'; return j;
    }
    const oyunHatlari = (O, T) => (O.cfg.tk === 1 ? [0, 1, 2, 3, 4] : [oyunHat(O, T.no)]);
    const oyunUcur = (O) => { const a = ayar(); return ruzVar(a.yer) && (a.ruz === 2 || (a.ruz === 1 && O.sd % 2 === 1)); };
    let _oyGos = null;
    function sonucOyun(st) {
        const O = oyunAl(st), D1 = oyD(O), c = O.cfg, p = panel() && panel().querySelector('.sh-sahne'); if (!p || !O.log.length) return; const ok = D1.takimlar.filter((T) => T.basari);
        if (!el('sh-son')) { const d = document.createElement('div'); d.className = 'sh-son'; d.id = 'sh-son'; d.innerHTML = '<div><h3>' + (c.tk === 1 ? (ok.length ? '🎯 Sınıf başardı!' : '💨 Bu sefer olmadı') : ok.length ? '🏆 ' + esc(ok.map((T) => T.ad).join(' ve ')) + ' başardı' : '💨 Kimse başaramadı') + '</h3><p>' + D1.takimlar.map((T) => (T.basari ? '✓ ' : '✗ ') + esc(T.ad) + ' ' + esc(oyunDeger(O, T))).join(' · ') + '</p><button type="button" data-sh="yenile">Yeni oyun</button></div>'; p.appendChild(d); }
        if (D && _oyGos !== O.sd) { _oyGos = O.sd; oyunGoster(O, D1); }
    }
    // oyun bitince: başaranların hedefi zıplar, başaramayanlarınki sallanıp devrilir ya da rüzgâr alıp götürür
    function oyunGoster(O, D1) {
        if (!D) return; const uc = oyunUcur(O); let iyi = 0, kotu = 0; D1.takimlar.forEach((T) => oyunHatlari(O, T).forEach((j) => { if (T.basari) { D.hedef(j, 'zipla'); iyi++; } else { D.hedef(j, uc ? 'ucur' : 'dus'); kotu++; } }));
        D.gosteri(7); if (iyi) { D.konfeti(true); D.cos(3); seyirci('alkis', 1.2); nota([523, 659, 784, 1047]); } if (kotu) setTimeout(() => { seyirci('ah', 1); spiker(uc ? 'ruzgar' : 'devrildi'); }, iyi ? 1500 : 400); else setTimeout(() => spiker('hedef'), 600);
    }
    function oyunSiraAyarla(key) {
        try { const O = oyunAl(gun()), D1 = oyD(O), l = liste(), ok = (x) => atabilenler().indexOf(x) >= 0 && oyunBilgi(O, D1, kimlik(x)).f === 'at', t0 = O.uye[key] || 1, tk = O.cfg.tk; let j = -1;
            if (tk > 1) for (let d = 1; d <= tk && j < 0; d++) { const T = D1.takimlar.find((x) => x.no === ((t0 - 1 + d) % tk) + 1); if (!T) continue; const ad = T.uye.filter((k) => { const x = kisi(k); return x && ok(x); }).sort((p1, p2) => (D1.ks[p1] || 0) - (D1.ks[p2] || 0)); if (ad.length) j = l.findIndex((x) => kimlik(x) === ad[0]); }
            if (j < 0) { const i0 = Math.max(0, l.findIndex((x) => kimlik(x) === key)); for (let n = 1; n <= l.length && j < 0; n++) { const q = (i0 + n) % l.length; if (ok(l[q])) j = q; } }
            if (j >= 0 && j !== _kmOyunAktifIndex) { if (typeof kmOyunSporcuSec === 'function') kmOyunSporcuSec(j); else _kmOyunAktifIndex = j; } } catch (e) { }
    }
    const oyFazla = (b) => ({ tamam: 'serilerini attı · sayılmaz', erken: 'takımı bitirdi · sayılmaz', bitti: 'oyun bitti · sayılmaz', yok: 'oyunda değil · sayılmaz' }[b.f] || 'sayılmaz');
    function shSeriOyun(s, kaydedilecek, done) {
        let st = gun(), O = oyunAl(st); if (O.bitti || (O.log.length && oyD(O).bitti)) { O.log = []; O.bitti = false; O.sd = Math.floor(Math.random() * 1e9); O = oyunAl(st); yaz(A_GUN(), st); _grupNo = -1; _oyGos = null; const k = el('sh-son'); if (k) k.remove(); if (D) { D.hedefSifirla(); D.konfeti(false); } } // biten oyundan sonra gelen seri yenisini başlatır
        const key = kimlik(s), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), yerler = (kaydedilecek || []).map((k) => (k && typeof k === 'object' && k.x != null && k.y != null ? { x: +k.x, y: +k.y - ((k.spot == null ? 1 : k.spot) - 1) * 140 } : null));
        const c = O.cfg, D0 = oyD(O), b = oyunBilgi(O, D0, key), fazla = b.f !== 'at', acilis = !O.log.length && !fazla;
        if (!fazla) { if (acilis) c.H = D0.H; O.log.push({ k: key, t: b.T.no, o: oklar, y: yerler, c: b.c }); }
        const OG = fazla ? null : oyunGucG(O), gx = { k: key, i: (D0.ks[key] || 0), son: (D0.ks[key] || 0) === c.tur - 1 }, gs = () => (OG ? gucSeri(gelen, OG, gx, oklar.length) : null);
        yaz(A_GUN(), st); const RK = rekor(), rk = rekorYaz(RK, key, ilkAd(s.ad), ayar().m, oklar); if (rk) odulRek(key); if (rk) yaz(A_REK, RK);
        if (!panel()) { done(); return; }
        const D1 = oyD(O), no = b.T ? b.T.no : 0, T0 = no ? D0.takimlar.find((x) => x.no === no) : null, T1 = no ? D1.takimlar.find((x) => x.no === no) : null, bittiMi = D1.bitti, ad = ilkAd(s.ad), renk = c.tk > 1 && T1 ? T1.r : renkOf(s), hz = hizOku(), k2 = Math.min(2, hz), up = (x) => String(x).toLocaleUpperCase('tr-TR');
        let kapandi = false, zs = [], j = 2;
        const bit = () => { if (kapandi) return; kapandi = true; zs.forEach(clearTimeout); if (_bitir === bit) _bitir = null; kilitle(false); try { done(); } catch (e) { } if (!bittiMi) oyunSiraAyarla(key); hud(); };
        _bitir = bit; kilitle(true); hizUygula(); const gelen = [];
        const anlik = () => { if (fazla || !T0) return null; const O2 = { cfg: c, uye: O.uye, log: O.log.slice(0, -1).concat([{ k: key, t: no, o: gelen.slice(), c: b.c, n: oklar.length }]), sd: O.sd }; return oyD(O2).takimlar.find((x) => x.no === no); };
        const kural = () => (fazla ? '' : c.id === 'kart' ? 'Kart: ' + KARTLAR[b.c].ad : c.id === 'zincir' ? 'eşik: ' + esikAd(c.esik).toLocaleLowerCase('tr-TR') : c.id === 'tam' ? 'tam ' + T0.H + ' olmalı' : c.id === 'renk' ? 'Renk: ' + renkAd(b.c) : 'hedef ' + T0.H);
        const bantYaz = () => { const T = anlik(); altBant(ad + (c.tk > 1 && T1 ? ' · ' + T1.ad : ''), renk, oklar.length, gelen, T ? (c.id === 'zincir' ? T.can + ' can' : c.id === 'renk' ? T.sayi + '/' + T.H : T.deger + '/' + T.H) : null, fazla ? oyFazla(b) : kural(), gs()); };
        bantYaz();
        if (acilis) { bant(up(OYUNLAR.find((x) => x.id === c.id).ad) + ' BAŞLIYOR', 2.6 / k2); spiker('oyun'); seyirci('alkis', 0.8); if (D) D.cos(2.5); }
        if (OG) gucBant(OG, gx, oklar.length, acilis ? (c.id === 'kart' ? 4900 : 2700) / k2 : c.id === 'kart' ? 2200 / k2 : 50, k2, zs, () => kapandi);
        if (!fazla && (c.id === 'kart' || (c.id === 'renk' && c.renk === 'karisik'))) zs.push(setTimeout(() => { if (!kapandi) bant(c.id === 'kart' ? '🃏 ' + up(KARTLAR[b.c].ad) : 'RENK: ' + up(renkAd(b.c)), 2 / k2); }, acilis ? 2700 / k2 : 50));
        const vurdu = (n) => { if (kapandi) return; const v = oklar[n], d = degerOf(v); gelen.push(v); bantYaz();
            if (!fazla && c.id === 'zincir' && d < c.esik) { puanGoster(v, '#ff5a4e'); if (D) D.hedef(j, 'salla'); seyirci('ah', 0.9); }
            else if (!fazla && c.id === 'renk') { const r = renkVar(v) === b.c; puanGoster(v, r ? (RENKLER.find((x) => x[0] === b.c) || [0, 0, '#fff'])[2] : '#8d939b'); if (r) { seyirci('alkis', 0.7); if (D) D.cos(1); } else if (!d) seyirci('ah', 0.6); }
            else if (OG && gucOk(gs(), n, v, hz)) { }
            else { puanGoster(v); if (d >= 7) { seyirci('alkis', d >= 9 ? 0.8 : 0.4); if (D) D.cos(d === 10 ? 1.6 : 1); } else if (!d) seyirci('ah', 0.8); } };
        const kapanis = () => {
            if (kapandi) return; const q = [], ek = (m0, sn, f) => q.push([m0, sn, f]), rt = rekorKutla(rk, hz), tad = c.tk > 1 && T1 ? up(T1.ad) : 'SINIF', uc = oyunUcur(O), hl = T1 ? oyunHatlari(O, T1) : [];
            if (OG) { const r = gs(); if (r.ek) ek('🌟 ATEŞ SERİSİ +10', 1.8); if (r.fin > 1) ek('🏁 SON SERİ ×2 · ' + r.top, 2); }
            if (!fazla && T0 && T1) {
                if (c.id === 'zincir' && T1.dustu && !T0.dustu) ek(tad + ': CAN KALMADI!', 2.4, () => { hl.forEach((h) => { if (D) D.hedef(h, uc ? 'ucur' : 'dus'); }); seyirci('ah', 1); if (hz < 4) spiker(uc ? 'ruzgar' : 'devrildi'); if (D) D.gosteri(5); });
                else if (c.id === 'zincir' && T1.can < T0.can) simdiYaz(T1.ad + ': ' + (T0.can - T1.can) + ' can gitti · ' + T1.can + ' can kaldı');
                else if (c.id === 'tam' && T1.patla > T0.patla) ek('PATLADI! SAYI ' + T1.top, 2.2, () => { if (D) D.hedef(j, 'salla'); seyirci('ah', 1); if (hz < 4) spiker('patladi'); });
                else if (c.id === 'tam' && T1.tamam && !T0.tamam) ek('TAM İSABET! ' + T1.H, 2.4, () => { hl.forEach((h) => { if (D) D.hedef(h, 'zipla'); }); seyirci('alkis', 1.2); nota([523, 659, 784, 1047]); if (D) D.cos(3); if (hz < 4) spiker('tam'); });
                else if (c.id !== 'tam' && c.id !== 'zincir' && T1.tamam && !T0.tamam) ek(tad + ': HEDEF TAMAM!', 2.4, () => { hl.forEach((h) => { if (D) D.hedef(h, 'zipla'); }); seyirci('alkis', 1.2); nota([523, 659, 784, 1047]); if (D) D.cos(3); if (hz < 4) spiker('hedef'); });
                else simdiYaz((c.tk > 1 ? T1.ad + ': ' : 'Sınıf: ') + oyunDeger(O, T1));
            }
            if (bittiMi) ek('OYUN BİTTİ', 2, () => nota([523, 659, 784]));
            let t0 = rt; q.forEach((x) => { zs.push(setTimeout(() => { if (kapandi) return; bant(x[0], x[1] / k2); if (x[2]) x[2](); }, t0)); t0 += (x[1] * 1000 + 150) / k2; }); zs.push(setTimeout(bit, Math.max(t0, 500 / k2)));
        };
        if (!D) { oklar.forEach((v, n) => zs.push(setTimeout(() => vurdu(n), n * 800 / hz))); zs.push(setTimeout(kapanis, (oklar.length * 800 + 500) / hz)); return; }
        j = oyunSahneAt(O, s, key);
        D.oyna(j, oklar, renk, ayar().hiz, vurdu, { k: yerler, once: () => { if (!kapandi) bantYaz(); }, giris: acilis }).then(kapanis).catch((e) => { try { console.warn('saha', e); } catch (x) { } bit(); });
    }
    // 🎲 oyun penceresi: kuralı koç koyar
    function oyunAc() {
        const st = gun(), O = oyunAl(st), D1 = oyD(O), a = ayar(), bas = O.log.length > 0 && !D1.bitti, c = bas ? O.cfg : oyunCfg(a), dis = bas ? ' disabled' : '', H = c.H != null ? c.H : oyunOneri(c, D1.ort), adm = c.id === 'renk' ? 1 : c.id === 'tam' ? 5 : 10;
        const sec = (b, ad, l, v) => '<div class="sec"><small>' + b + '</small>' + l.map((x) => '<button type="button" data-sh="sec" data-a="' + ad + '" data-v="' + x[0] + '" aria-pressed="' + (x[0] === v) + '"' + dis + '>' + x[1] + '</button>').join('') + '</div>';
        const kur = c.id === 'zincir' ? sec('Eşik: altı can götürür', 'oyE', ESIKLER, c.esik) + sec('Takım başı can', 'oyC', CANLAR.map((n) => [n, n + ' can']), c.can)
            : (c.id === 'renk' ? sec('Renk', 'oyR', RENKLER.map((r) => [r[0], '<i class="rk" style="background:' + r[2] + '"></i>' + r[1]]).concat([['karisik', 'Her seri başka']]), c.renk) : '')
              + '<div class="sec"><small>' + (c.id === 'renk' ? 'Kaç ok o renge girsin?' : c.id === 'tam' ? 'Tam tutulacak sayı' : 'Hedef sayı') + (c.tk > 1 ? ' (takım başı)' : '') + '</small><button type="button" data-sh="oyh" data-d="-' + adm + '"' + dis + '>−</button><b class="oyh">' + H + '</b><button type="button" data-sh="oyh" data-d="' + adm + '"' + dis + '>+</button><button type="button" data-sh="oyh" data-d="0" aria-pressed="' + (c.H == null) + '"' + dis + '>Öneri</button></div>';
        const tl = c.tk > 1 ? '<div class="sh-tkl">' + D1.takimlar.map((T) => '<div class="sh-tk" style="--tk:' + T.r + '"><button type="button" disabled>' + T.ad + ' <small>' + T.uye.length + ' kişi' + (c.id !== 'zincir' ? ' · hedef ' + T.H : '') + '</small></button><span>' + T.uye.map((k) => '<button type="button" class="tkc" data-sh="oyuy" data-k="' + esc(k) + '"' + dis + '>' + esc(adK(k)) + '</button>').join('') + '</span></div>').join('') + '</div>' + (bas ? '' : '<p class="rek">Çocuğa dokun: sonraki takıma geçer.</p>') : '';
        pen('<h3>🎲 Saha oyunu</h3><p>' + (bas ? 'Oyun sürüyor (' + O.log.length + ' seri). Kural değişikliği yeni oyunda geçerli.' : 'Kuralı sen koy: oyunu, hedefi, takımları seç. Herkes atınca hedefine ulaşamayan takımın hedefleri sallanıp devrilir; rüzgâr varsa uçup gider.') + '</p>'
            + '<div class="sh-oyl">' + OYUNLAR.map((o) => '<button type="button" data-sh="sec" data-a="oy" data-v="' + o.id + '" aria-pressed="' + (c.id === o.id) + '"' + dis + '><b>' + o.ik + ' ' + o.ad + '</b><small>' + o.kisa + '</small></button>').join('') + '</div>'
            + kur + sec('Herkes kaç seri atsın?', 'tur', [[1, '1 seri'], [2, '2 seri'], [3, '3 seri']], c.tur) + sec('Takımlar', 'oyTk', [[1, 'Hep birlikte'], [2, '2 takım'], [3, '3 takım'], [4, '4 takım']], c.tk) + tl
            + '<div class="sec">' + (bas ? '<button type="button" data-sh="oybit">🏁 Oyunu bitir</button>' : '') + '<button type="button" data-sh="gucler">⚡ Güçler' + (c.gc && c.gc.l.length ? ' (' + c.gc.l.map((id) => gucOf(id).ik).join('') + ')' : '') + '</button><button type="button" data-sh="nasil">📜 Kurallar</button></div>');
    }
    function oyHSec(d) { if (_kilit) return; const st = gun(), O = oyunAl(st); if (O.log.length && !oyD(O).bitti) return; const a = ayar(), c = oyunCfg(a), cur = c.H != null ? c.H : oyunOneri(c, oyD(O).ort); a.oyH = Object.assign({}, a.oyH); if (!d) delete a.oyH[a.oy]; else a.oyH[a.oy] = Math.max(1, Math.min(3000, cur + d)); yaz(A_AYAR, a); _grupNo = -1; hud(); oyunAc(); }
    function oyUye(k) { if (_kilit) return; const st = gun(), O = oyunAl(st); if (O.log.length && !oyD(O).bitti) return; if (O.log.length) { O.log = []; O.bitti = false; } O.uye[k] = ((O.uye[k] || 1) % O.cfg.tk) + 1; yaz(A_GUN(), st); _grupNo = -1; hud(); oyunAc(); }
    const oyBitir = () => sor('Oyun şimdi bitsin mi?<br><small>Atmayanlar beklenmez; hedefine ulaşamayan takımın hedefleri devrilir.</small>', () => { if (_kilit) return; const st = gun(), O = oyunAl(st); if (!O.log.length) return; O.bitti = true; yaz(A_GUN(), st); penKapat(); hud(); }, 'Bitir');
    const nasilOyun = () => { const c = oyunAl(gun()).cfg; pen('<h3>🎲 Saha oyunu</h3><p>Kuralı koç koyar (🎲 Oyun). Herkes aynı sayıda seri atar; takımlar kendi hedefine çalışır. Hedefine ulaşan takımın hedefi zıplar; ulaşamayanınki sallanıp devrilir, rüzgârlı havada uçup gider.</p>'
        + OYUNLAR.map((o) => '<p' + (o.id === c.id ? ' style="color:#ffd93b"' : '') + '><b>' + o.ik + ' ' + o.ad + ':</b> ' + { hedef: 'Bütün okların toplamı hedef sayıya ulaşmalı.', renk: 'Yalnız seçilen renge (sarı 9–10, kırmızı 7–8, mavi 5–6, siyah 3–4, beyaz 1–2) giren oklar sayılır. "Her seri başka"da renk her seriden önce söylenir.', tam: 'Toplam hedef sayıyı TAM tutmalı. Seri sayıyı geçirirse patlar, sayı seriden önceki yerine döner. Tam tutan takım biter.', zincir: 'Eşiğin altında kalan her ok takımdan bir can götürür. Can biterse hedef hemen devrilir.', kart: 'Her seriden önce bir kural kartı çekilir (sarılar iki kat, ıska eksi 5, X 20…). Puanı kart belirler, toplam hedefe ulaşmalı.' }[o.id] + '</p>').join('')
        + gucKural(oyunGucG(oyunAl(gun()))) + '<p>Takımlar farklı büyüklükteyse hedef kişi sayısına göre ayarlanır. Takımı az kişili olan bir çocuk iki kez atamaz; herkes kendi serilerini atar.</p>'); };
    /* ---- 🧢 okçu görünümü (v594 çizgi film, v595 süsler + ödüller): sekmeli panel (👕 Giysi · 🙂 Yüz · 🏹 Yay · 🏆 Ödüller), resimli seçim, 🎲 karışık.
       Her çocuk için, bu cihazda. Bazı süsler kilitli: atılan ok / X / 10 / seri / kazanılan yarış sayısıyla açılır ('dag_km_sh_odul'; geri al bunu da geri alır). */
    const A_GOR = 'dag_km_sh_gorunum', A_ODL = 'dag_km_sh_odul', GR_V = { sapka: 'kep', sac: 'siyah', stil: 'kisa', ten: 'orta', forma: 'turuncu', goz: 'yok', kolluk: 1, desen: 'duz', alt: 'pantolon', ayk: 'beyaz', tak: 'yok', gozs: 'normal', agiz: 'gul', boya: 'yok', yay: 'renk', tuy: 'renk', iz: 'normal', sev: 'kol', pet: 'yok', petR: 'turuncu' };
    const grOf = (k) => Object.assign({}, GR_V, ((oku(A_GOR) || {})[k]) || {});
    const BENIM = 'conic-gradient(#ff7a1a,#ffd23a,#2fa4dd,#8b5cf6,#ff7a1a)';
    // [anahtar, başlık, tür (f forma / c renk / g degrade / i ikon), seçenekler, sekme]
    const GR_SEC = [
        ['forma', 'Forma', 'f', [['turuncu', 'DAĞ', '#ff7a1a', '#1e2026'], ['siyah', 'Siyah', '#24262a', '#ff7a1a'], ['beyaz', 'Beyaz', '#eceef1', '#1f2f5c'], ['lacivert', 'Lacivert', '#1f2f5c', '#e9ebee'], ['kirmizi', 'Kırmızı', '#c8332b', '#ffffff'], ['yesil', 'Yeşil', '#2d7444', '#f2f2f2'], ['mavi', 'Mavi', '#2f8fd8', '#ffffff'], ['mor', 'Mor', '#6b3fd1', '#ffd23a']], 'giysi'],
        ['desen', 'Desen', 'i', [['duz', 'Klasik', '🔻'], ['cizgi', 'Çizgili', '🦓'], ['yildiz', 'Yıldızlı', '⭐'], ['simsek', 'Şimşek', '⚡']], 'giysi'],
        ['alt', 'Alt', 'i', [['pantolon', 'Pantolon', '👖'], ['sort', 'Şort', '🩳'], ['etek', 'Etek', '👗']], 'giysi'],
        ['ayk', 'Ayakkabı', 'c', [['beyaz', 'Beyaz', '#f4f4f2'], ['siyah', 'Siyah', '#2a2c31'], ['kirmizi', 'Kırmızı', '#d63a2f'], ['neon', 'Neon', '#b6f23a'], ['pembe', 'Pembe', '#ff8fc8'], ['mavi', 'Mavi', '#3d8fe6']], 'giysi'],
        ['sapka', 'Şapka', 'i', [['kep', 'Kep', '🧢'], ['balikci', 'Balıkçı', '👒'], ['vizor', 'Vizör', '🎾'], ['bere', 'Bere', '🧶'], ['bant', 'Bant', '🎀'], ['yok', 'Yok', '➖']], 'giysi'],
        ['tak', 'Aksesuar', 'i', [['yok', 'Yok', '➖'], ['kedi', 'Kedi kulağı', '🐱'], ['tavsan', 'Tavşan', '🐰'], ['tac', 'Taç', '👑'], ['pelerin', 'Pelerin', '🦸'], ['boynuz', 'Tek boynuz', '🦄']], 'giysi'],
        ['kolluk', 'Kolluk', 'i', [[1, 'Var', '🛡️'], [0, 'Yok', '➖']], 'giysi'],
        ['stil', 'Saç', 'i', [['kisa', 'Kısa', '✂️'], ['at', 'At kuyruğu', '🐴'], ['topuz', 'Topuz', '🍩'], ['uzun', 'Uzun', '💇'], ['kivircik', 'Kıvırcık', '🌀'], ['iki', 'İki örgü', '👧']], 'yuz'],
        ['sac', 'Saç rengi', 'c', [['siyah', 'Siyah', '#1d1410'], ['kahve', 'Kahve', '#5a3520'], ['sari', 'Sarı', '#d9a948'], ['kizil', 'Kızıl', '#a8441f'], ['mavi', 'Mavi', '#3b6fd8'], ['pembe', 'Pembe', '#e46aa8']], 'yuz'],
        ['ten', 'Ten', 'c', [['acik', 'Açık', '#f3cfae'], ['orta', 'Orta', '#e6b48e'], ['bugday', 'Buğday', '#c98f62'], ['esmer', 'Esmer', '#8d5b3b']], 'yuz'],
        ['gozs', 'Gözler', 'i', [['normal', 'Normal', '👀'], ['iri', 'Parlak', '🥺'], ['mutlu', 'Gülen', '😊']], 'yuz'],
        ['agiz', 'Ağız', 'i', [['gul', 'Gülümseme', '🙂'], ['kocaman', 'Kocaman', '😁'], ['sirit', 'Sırıtma', '😏']], 'yuz'],
        ['boya', 'Yüz boyası', 'i', [['yok', 'Yok', '➖'], ['cil', 'Çil', '🍪'], ['cizgi', 'Şerit', '🏈'], ['kalp', 'Kalp', '💗']], 'yuz'],
        ['goz', 'Gözlük', 'i', [['yok', 'Yok', '➖'], ['gozluk', 'Gözlük', '👓'], ['gunes', 'Güneş', '🕶️']], 'yuz'],
        ['yay', 'Yay', 'g', [['renk', 'Benim rengim', BENIM], ['siyah', 'Karbon', '#1c1e22'], ['buz', 'Buz', 'linear-gradient(#e8f8ff,#4fb3e8)'], ['altin', 'Altın', 'linear-gradient(135deg,#b8862b,#ffe08a,#b8862b)'], ['alev', 'Alev', 'linear-gradient(#ffd23a,#ff7a1a,#c4200f)'], ['gokkusagi', 'Gökkuşağı', 'linear-gradient(#e8483f,#ffd23a,#3fbf5f,#2fa4dd,#8b5cf6)']], 'yay'],
        ['tuy', 'Ok tüyü', 'g', [['renk', 'Benim rengim', BENIM], ['beyaz', 'Beyaz', '#f4f4f2'], ['pembe', 'Pembe', '#ff7ac0'], ['neon', 'Neon', '#b6f23a'], ['mor', 'Mor', '#8b5cf6'], ['altin', 'Altın', 'linear-gradient(135deg,#b8862b,#ffe08a,#b8862b)']], 'yay'],
        ['sev', 'Kazanınca', 'i', [['kol', 'Kollar havada', '🙌'], ['yay', 'Yayı kaldır', '🏹'], ['alkis', 'Alkış', '👏'], ['dans', 'Dans', '💃'], ['zipla', 'Zıpla', '🦘']], 'sevinc'],
        ['pet', 'Maskot', 'i', [['yok', 'Yok', '➖'], ['kedi', 'Kedi', '🐱'], ['kopek', 'Köpek', '🐶'], ['tavsan', 'Tavşan', '🐰'], ['kartal', 'Kartal', '🦅']], 'sevinc'],
        ['petR', 'Maskot rengi', 'c', [['turuncu', 'Turuncu', '#f0a040'], ['gri', 'Gri', '#7d838d'], ['beyaz', 'Beyaz', '#f2f0ea'], ['kahve', 'Kahve', '#9a6a44'], ['siyah', 'Siyah', '#2b2d33']], 'sevinc'],
        ['iz', 'Ok izi', 'g', [['normal', 'Sade', 'rgba(255,255,255,.35)'], ['altin', 'Altın', 'linear-gradient(90deg,#b8862b,#ffe08a,#b8862b)'], ['alev', 'Alev', 'linear-gradient(90deg,#c4200f,#ff7a1a,#ffd23a)'], ['gokkusagi', 'Gökkuşağı', 'linear-gradient(90deg,#e8483f,#ffd23a,#3fbf5f,#2fa4dd,#8b5cf6)']], 'yay']];
    const GR_TAB = [['giysi', '👕 Giysi'], ['yuz', '🙂 Yüz'], ['yay', '🏹 Yay'], ['sevinc', '🎉 Sevinç'], ['odul', '🏆 Ödül']];
    // 🏆 ödüller: [anahtar:değer, ad, ikon, ölçü, kaç]
    const ODUL = [['tuy:altin', 'Altın tüy', '🪶', 'x', 5], ['yay:altin', 'Altın yay', '🏹', 'x', 10], ['tak:tac', 'Taç', '👑', 'kaz', 1], ['iz:altin', 'Altın iz', '✨', 'kaz', 1], ['iz:alev', 'Alev izi', '🔥', 'seri', 20],
        ['tak:pelerin', 'Pelerin', '🦸', 'seri', 50], ['yay:alev', 'Alev yay', '🔥', 'on', 30], ['iz:gokkusagi', 'Gökkuşağı izi', '🌈', 'x', 25], ['tak:boynuz', 'Tek boynuz', '🦄', 'ok', 150], ['yay:gokkusagi', 'Gökkuşağı yay', '🌈', 'kaz', 3], ['sev:dans', 'Dans', '💃', 'seri', 10], ['sev:zipla', 'Zıplama', '🦘', 'x', 3], ['pet:kartal', 'Kartal maskot', '🦅', 'on', 20]];
    const OLCU = { x: 'X vur', on: 'kez 10 ya da X vur', ok: 'ok at', seri: 'seri at', kaz: 'yarış kazan' };
    const odSt = (k) => { const m = oku(A_ODL) || {}, x = m[k] || {}; return { ok: x.ok || 0, x: x.x || 0, on: x.on || 0, seri: x.seri || 0, kaz: Object.keys(x.kaz || {}).length, x3: x.x3 || 0, temiz: x.temiz || 0, rek: x.rek || 0, gkaz: Object.keys(x.gkaz || {}).length, hepsi: !!x.hepsi }; };
    // 🏅 rozetler (v598): [id, ad, ikon, renk, ölçü, kaç, açıklama] — hep sayaçlardan hesaplanır (koç kilidi rozetleri açmaz)
    const ROZET = [['ilkx', 'İlk X', '🎯', '#ffd23a', 'x', 1, 'ilk kez X'], ['ates', 'Ateş serisi', '🔥', '#ff7a1a', 'x3', 1, 'bir seride 3 X'], ['yuz', 'Yüzlük', '💯', '#3fbf5f', 'ok', 100, '100 ok'], ['sampiyon', 'Şampiyon', '🏆', '#e8483f', 'kaz', 1, 'yarış kazan'],
        ['rekor', 'Rekor kıran', '📈', '#8b5cf6', 'rek', 3, '3 kişisel rekor'], ['temiz', 'Iskasız', '🛡️', '#14b8a6', 'temiz', 10, '10 ıskasız seri'], ['simsek', 'Şimşek', '⚡', '#2fa4dd', 'on', 50, '50 kez 10 / X'], ['seri', 'Seri ustası', '📋', '#ff7ac0', 'seri', 50, '50 seri'],
        ['gece', 'Gece okçusu', '🌙', '#3b4a8f', 'gkaz', 1, 'gece maçı kazan'], ['kral', 'Kral / Kraliçe', '👑', '#d9a20b', 'kaz', 5, '5 galibiyet'], ['maraton', 'Maratoncu', '🏃', '#e46a2a', 'ok', 500, '500 ok'], ['dunya', 'Dünya kupası', '🌍', '#2d7444', 'kaz', 15, 'turnuva yolunun sonu']];
    // 🗺️ turnuva yolu: galibiyetle ilerlenir; her durak bir saha
    const YOL = [[0, 'Köy kupası', '🏡'], [1, 'İlçe kupası', '🌾'], [3, 'Şehir kupası', '🏙️'], [6, 'Bölge (karlı dağ)', '⛰️'], [10, 'Türkiye (kale)', '🏰'], [15, 'Dünya kupası (uzay)', '🚀']];
    const rozAcikL = (k) => { const t = odSt(k); return ROZET.filter((r) => t[r[4]] >= r[5]).map((r) => r[0]); };
    const yolDurak = (k) => { const n = odSt(k).kaz; let i = 0; YOL.forEach((y, j) => { if (n >= y[0]) i = j; }); return i; };
    const odAcik = (k, o) => { const t = odSt(k); return t.hepsi || t[o[3]] >= o[4]; };
    const odAcikL = (k) => ODUL.filter((o) => odAcik(k, o)).map((o) => o[0]);
    const kilitli = (k, a, v) => { const o = ODUL.find((q) => q[0] === a + ':' + v); return !!o && !odAcik(k, o); };
    function odYaz(k, f) { const m = oku(A_ODL) || {}, x = m[k] = m[k] || {}, once = odAcikL(k), r0 = rozAcikL(k), y0 = yolDurak(k); f(x); yaz(A_ODL, m); const yeni = odAcikL(k).filter((q) => once.indexOf(q) < 0), yr = rozAcikL(k).filter((q) => r0.indexOf(q) < 0), y1 = yolDurak(k); if (yeni.length || yr.length || y1 > y0) odulToast(k, yeni, yr, y1 > y0 ? y1 : -1); }
    function odulSay(k, oklar) { if (!k || !oklar || !oklar.length) return; odYaz(k, (x) => { x.ok = (x.ok || 0) + oklar.length; x.x = (x.x || 0) + oklar.filter((v) => v === 'X').length; x.on = (x.on || 0) + oklar.filter((v) => v === 'X' || v === '10').length; x.seri = (x.seri || 0) + 1; if (oklar.join(',').indexOf('X,X,X') >= 0) x.x3 = (x.x3 || 0) + 1; if (oklar.length >= 3 && oklar.indexOf('M') < 0) x.temiz = (x.temiz || 0) + 1; }); }
    function odulRek(k) { if (k) odYaz(k, (x) => { x.rek = (x.rek || 0) + 1; }); }
    function odulKaz(k, id) { if (!k) return; const m = oku(A_ODL) || {}; if (m[k] && m[k].kaz && m[k].kaz[id]) return; const a = ayar(), gc = a.yer === 'cim' && a.hava === 'gece'; odYaz(k, (x) => { (x.kaz = x.kaz || {})[id] = 1; if (gc) (x.gkaz = x.gkaz || {})[id] = 1; }); }
    function odulToast(k, l, rz, yd) {
        const x = kisi(k), ad = x ? ilkAd(x.ad) : k.split('|')[1] || ''; setTimeout(() => {
            const p = panel() && panel().querySelector('.sh-sahne'); if (!p) return; const d = document.createElement('div'); d.className = 'sh-odul'; d.setAttribute('role', 'status');
            const p1 = l.map((q) => { const o = ODUL.find((z) => z[0] === q); return o[2] + ' ' + o[1]; }).concat((rz || []).map((q) => { const o = ROZET.find((z) => z[0] === q); return '🏅 ' + o[2] + ' ' + o[1]; })).concat(yd >= 0 ? ['🗺️ ' + YOL[yd][2] + ' ' + YOL[yd][1] + ' açıldı'] : []);
            d.innerHTML = (l.length ? '🎁 YENİ ÖDÜL! ' : (rz || []).length ? '🏅 YENİ ROZET! ' : '🗺️ TURNUVA YOLU! ') + '<b>' + esc(ad) + '</b>: ' + p1.join(' · '); p.appendChild(d); try { nota([784, 988, 1175, 1568]); } catch (e) { } setTimeout(() => d.remove(), 4800);
        }, 2600);
    }
    let _grSec = '', _grTab = 'giysi', _vit = false, _vitTut = false;
    function grDug(q, v, g) {
        const kl = kilitli(_grSec, q[0], v[0]), on = String(g[q[0]]) === String(v[0]), a = ' data-sh="grs" data-a="' + q[0] + '" data-v="' + v[0] + '" aria-pressed="' + on + '" title="' + v[1] + (kl ? ' (kilitli)' : '') + '" aria-label="' + q[1] + ': ' + v[1] + (kl ? ', kilitli' : '') + '"' + (kl ? ' class="kl ' : ' class="');
        if (q[2] === 'f') return '<button type="button"' + a + 'sw" style="--a:' + v[2] + ';--b:' + v[3] + '"><i></i><span>' + v[1] + '</span></button>';
        if (q[2] === 'c') return '<button type="button"' + a + 'sw" style="--a:' + v[2] + '"><i></i><span>' + v[1] + '</span></button>';
        if (q[2] === 'g') return '<button type="button"' + a + 'sw gd" style="--g:' + v[2] + '"><i></i><span>' + v[1] + '</span></button>';
        return '<button type="button"' + a + 'ik"><b>' + v[2] + '</b><span>' + v[1] + '</span></button>';
    }
    function rozetDuvar(k) { const t = odSt(k), ac = rozAcikL(k); return '<div class="sh-rzh"><b>🏅 Rozetler</b><small>' + ac.length + ' / ' + ROZET.length + '</small></div><div class="sh-rz">' + ROZET.map((r) => { const a = ac.indexOf(r[0]) >= 0; return '<div class="' + (a ? 'ac' : '') + '" title="' + r[1] + ': ' + r[6] + '"><i style="--c:' + r[3] + '">' + r[2] + '</i><span>' + r[1] + '</span><small>' + (a ? r[6] : Math.min(t[r[4]], r[5]) + '/' + r[5]) + '</small></div>'; }).join('') + '</div>'; }
    function turnuvaYolu(k) {
        const n = odSt(k).kaz, i = yolDurak(k), P = [[9, 88], [42, 72], [80, 60], [42, 42], [24, 22], [84, 14]], x = kisi(k), ad = x ? ilkAd(x.ad) : '', sn = YOL[i + 1];
        return '<div class="sh-rzh"><b>🗺️ Turnuva yolu</b><small>' + n + ' galibiyet' + (sn ? ' · ' + sn[1] + ' için ' + (sn[0] - n) + ' daha' : ' · yolun sonu!') + '</small></div><div class="sh-yol"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M9 88 C 30 88 30 72 42 72 S 80 70 80 60 S 50 46 42 42 S 15 30 24 22 S 70 16 84 14" fill="none" stroke="#f4e2b8" stroke-width="5" stroke-linecap="round"/><path d="M9 88 C 30 88 30 72 42 72 S 80 70 80 60 S 50 46 42 42 S 15 30 24 22 S 70 16 84 14" fill="none" stroke="#c9a56a" stroke-width=".8" stroke-dasharray="2 2.4"/></svg>'
            + YOL.map((y, j) => '<div class="d' + (j < i ? ' ok' : j === i ? ' su' : ' kl') + '" style="left:' + P[j][0] + '%;top:' + P[j][1] + '%"><i>' + y[2] + '</i><span>' + y[1] + '</span></div>').join('') + '<em style="left:' + P[i][0] + '%;top:' + P[i][1] + '%">' + esc(ad) + ' burada</em></div>';
    }
    function odulSekme() {
        const t = odSt(_grSec);
        return rozetDuvar(_grSec) + turnuvaYolu(_grSec) + '<div class="sh-rzh"><b>🎁 Süs ödülleri</b></div><p class="sh-ods">🏹 ' + t.ok + ' ok · 🎯 ' + t.x + ' X · 🔟 ' + t.on + ' on · 📋 ' + t.seri + ' seri · 🏆 ' + t.kaz + ' galibiyet</p><div class="sh-odl">' + ODUL.map((o) => { const n = t[o[3]], ac = odAcik(_grSec, o); return '<div class="sh-od' + (ac ? ' ac' : '') + '"><b>' + o[2] + '</b><span><strong>' + o[1] + '</strong><small>' + o[4] + ' ' + OLCU[o[3]] + '</small><i style="--p:' + Math.min(100, Math.round(n / o[4] * 100)) + '%"></i></span><em>' + (ac ? '✓' : Math.min(n, o[4]) + '/' + o[4]) + '</em></div>'; }).join('') + '</div>'
            + '<div class="sec"><button type="button" data-sh="grh">' + (t.hepsi ? '🔒 Kilitleri geri koy' : '🔓 Koç: bu çocuğa hepsini aç') + '</button></div>';
    }
    function gorunumAc() {
        if (_kilit) return; const at = atabilenler(); if (!at.length) { pen('<h3>🧢 Okçu görünümü</h3><p>Önce sporcu ekle.</p>'); return; }
        if (!at.some((x) => kimlik(x) === _grSec)) _grSec = kimlik(siradaki() || at[0]); const g = grOf(_grSec), sc = (el('sh-pen') && el('sh-pen').firstChild) ? el('sh-pen').firstChild.scrollTop : 0;
        _vitTut = true; pen('<h3>🧢 Okçu görünümü</h3><div class="sec sh-grk">' + at.map((y) => '<button type="button" class="tkc" data-sh="grk" data-k="' + esc(kimlik(y)) + '" aria-pressed="' + (kimlik(y) === _grSec) + '">' + esc(ilkAd(y.ad)) + '</button>').join('') + '</div>'
            + '<div class="sec sh-grt" role="tablist">' + GR_TAB.map((t) => '<button type="button" role="tab" data-sh="grt" data-t="' + t[0] + '" aria-pressed="' + (t[0] === _grTab) + '">' + t[1] + '</button>').join('') + '</div>'
            + (_grTab === 'odul' ? odulSekme() : GR_SEC.filter((q) => q[4] === _grTab).map((q) => '<div class="sec sh-gr"><small>' + q[1] + '</small>' + q[3].filter((v) => grUy(q[0], v[0])).map((v) => grDug(q, v, g)).join('') + '</div>').join('')
                + '<div class="sec"><button type="button" data-sh="grz">🎲 Karışık</button></div><p class="rek">🔒 olanlar ödülle açılır (🏆 Ödüller). Görünüm bu cihazda saklanır.</p>'), 'yan'); _vitTut = false;
        const k = el('sh-pen'); if (k && k.firstChild && sc) k.firstChild.scrollTop = sc;
        if (D) { _vit = true; D.esitle(2, [null, null, kisiYer(kisi(_grSec))], []); D.vitrin(2); }
    }
    function grYaz(g) { const m = oku(A_GOR) || {}; m[_grSec] = g; yaz(A_GOR, m); gorunumAc(); }
    function grSec(a, v) {
        if (!_grSec) return; if (kilitli(_grSec, a, v)) { const o = ODUL.find((q) => q[0] === a + ':' + v), n = odSt(_grSec)[o[3]]; bant('🔒 ' + o[1] + ': ' + o[4] + ' ' + OLCU[o[3]] + ' (şimdi ' + Math.min(n, o[4]) + ')', 2.4); return; }
        const g = grOf(_grSec); g[a] = a === 'kolluk' ? +v : v; grYaz(g);
    }
    // v641: erkek çocuğa kız saçı / etek ne sunulur ne rastgele gelir
    const grUy = (a, v) => { const i = _grSec.indexOf('|'); return !((a === 'stil' && ['at', 'topuz', 'uzun', 'iki'].indexOf(v) >= 0) || (a === 'alt' && v === 'etek')) || dagCins(_grSec.slice(0, i), _grSec.slice(i + 1)) !== 'E'; };
    function grRast() { if (!_grSec) return; const g = grOf(_grSec); GR_SEC.forEach((q) => { const l = q[3].filter((v) => !kilitli(_grSec, q[0], v[0]) && grUy(q[0], v[0])); g[q[0]] = l[Math.floor(Math.random() * l.length)][0]; }); if (Math.random() < 0.7) g.goz = 'yok'; if (Math.random() < 0.5) g.boya = 'yok'; grYaz(g); }
    function grHepsi() { if (!_grSec) return; const m = oku(A_ODL) || {}, x = m[_grSec] = m[_grSec] || {}; x.hepsi = !x.hepsi; yaz(A_ODL, m); gorunumAc(); }
    function shSeri(s, i, kaydedilecek, done) {
        penKapat(); if (!s) { done(); return; } if (_bitir) { const b = _bitir; if (D) D.atla(); b(); }
        try { odulSay(kimlik(s), (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k))); } catch (e) { }
        if (oyunMi()) return shSeriOyun(s, kaydedilecek, done); if (takimMi()) return shSeriTakim(s, kaydedilecek, done); if (elemeMi()) return shSeriEleme(s, kaydedilecek, done);
        let st = gun(); if (st.bitti) { st = { tarih: bugun(), tur: ayar().tur, seri: {}, bitti: false, el: st.el, tk: st.tk, gsd: rasgele() }; _grupNo = -1; const k = el('sh-son'); if (k) k.remove(); if (D) D.kutlaKapat(); } // biten yarıştan sonra gelen seri yeni yarışı başlatır
        const key = kimlik(s), oklar = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), kim = () => atabilenler().map(kimlik), once = kopya(st), tb0 = enAzTur(st, kim()), acilis = !basladi(st), yerler = (kaydedilecek || []).map((k) => (k && typeof k === 'object' && k.x != null && k.y != null ? { x: +k.x, y: +k.y - ((k.spot == null ? 1 : k.spot) - 1) * 140 } : null)), yer1 = (x) => siralama(x, kim()).filter((q) => q.tur && q.yer === 1).map((q) => q.k), lid0 = yer1(st), fazla = atanTur(st, key) >= st.tur;
        if (!fazla && acilis) { const G = gcOf(st); st.gc = { l: G.l.slice(), m: G.m, sd: G.sd }; once.gc = st.gc; } // yarış başlayınca güçler dondurulur
        const PG = fazla ? G0 : gcOf(acilis ? once : st), gx = { k: key, i: atanTur(st, key), son: atanTur(st, key) === st.tur - 1 }, guclu = PG.l.length > 0, gs = () => (guclu ? gucSeri(gelen, PG, gx, oklar.length) : null);
        if (!fazla) { (st.seri[key] = st.seri[key] || []).push(oklar); } (st.yer = st.yer || {})[key] = yerler; const tb1 = enAzTur(st, kim()), bittiMi = tb1 >= st.tur && kim().length > 0; if (bittiMi) st.bitti = true; yaz(A_GUN(), st);
        const RK = rekor(), rk = rekorYaz(RK, key, ilkAd(s.ad), ayar().m, oklar); if (rk) odulRek(key); if (rk) yaz(A_REK, RK);
        if (!panel()) { done(); return; }
        const ad = ilkAd(s.ad), renk = renkOf(s), hz = hizOku(); let kapandi = false, zs = [];
        const bit = () => { if (kapandi) return; kapandi = true; zs.forEach(clearTimeout); if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } hud(); if (bittiMi) sonSes(); };
        _bitir = bit; _goster = once; if (!fazla) { (once.seri[key] = once.seri[key] || []).push([]); once._n = { [key]: oklar.length }; } kilitle(true); hizUygula(); tabloCiz(); const gelen = [], hepsiSari = oklar.length > 2 && oklar.every((v) => degerOf(v) >= 9), bantYaz = (ek) => altBant(ad, renk, oklar.length, gelen, fazla ? null : 'Toplam ' + toplamOf(once, key), fazla ? 'yarış dışı seri' : ek, gs());
        // sıradaki ok için liderlik hesabı: yalnız kalan oklarla mümkünse söylenir
        const gerek0 = (n) => { if (fazla || guclu) return ''; const g = liderlikGerek(once, key, kim()), kalan = oklar.length - n; return g == null || !kalan ? '' : g <= 0 ? 'şu an önde' : g <= kalan * 10 ? (kalan === 1 ? 'Bu okla ' : '') + 'liderlik için ' + g : ''; }, gerek = (n) => [gerek0(n), rekGerek(rk, oklar, n)].filter(Boolean).join(' · ');
        const hazir = (n, sonOk) => { if (kapandi) return; const g = gerek(n); bantYaz(g); if (sonOk && n && /^Bu okla/.test(g)) { if (hz < 4) kalp(3); if (hz === 1) spiker('gerilim'); } }; bantYaz('');
        if (acilis) { bant('YARIŞMA BAŞLIYOR', 2.6 / Math.min(2, hz)); spiker('basla'); seyirci('alkis', 0.8); if (D) D.cos(2.5); }
        if (guclu) gucBant(PG, gx, oklar.length, acilis ? 2700 / Math.min(2, hz) : 50, Math.min(2, hz), zs, () => kapandi);
        const vurdu = (n) => { if (kapandi) return; const v = oklar[n]; if (!fazla) { const q = once.seri[key]; q[q.length - 1].push(v); } gelen.push(v); tabloCiz(); bantYaz(gerek(n + 1)); const d = degerOf(v), sn1 = n === oklar.length - 1; if (guclu && gucOk(gs(), n, v, hz)) { } else if ((puanGoster(v), d >= 7)) { const c = d === 10 ? 1 : d === 9 ? 0.7 : 0.35; seyirci('alkis', c * (sn1 ? 1 : 0.7)); if (D) D.cos(c * 1.6); } else if (!d) seyirci('ah', 0.8);
            if (sn1 && hepsiSari) { bant('HEPSİ SARI!', 1.8); if (hz < 4) spiker('sari'); if (D) D.cos(2.5); } };
        const kapanis = () => { if (kapandi) return; const t = gucSon(guclu ? gs() : null, hz, zs, () => kapandi, rekorKutla(rk, hz)); if (t) zs.push(setTimeout(kapanis0, t)); else kapanis0(); }; // önce rekor, sonra liderlik / tur
        const kapanis0 = () => { // tur bitince önde olan söylenir; yarış bitince sonuç kartı açılır
            if (kapandi) return; const lid1 = yer1(st), yeniL = !bittiMi && !fazla && lid1.length === 1 && lid1[0] === key && lid0.length && lid0.indexOf(key) < 0;
            if (yeniL) { bant('YENİ LİDER: ' + ad.toLocaleUpperCase('tr-TR'), 2.2 / Math.min(2, hz)); if (!hepsiSari) spiker('lider'); seyirci('alkis', 1); nota([523, 659, 784, 1047]); if (D) D.cos(2.5); if (tb1 === tb0) { zs.push(setTimeout(bit, 2300 / Math.min(2, hz))); return; } }
            if (!bittiMi && tb1 === st.tur - 1 && tb1 > tb0) zs.push(setTimeout(() => { bant('SON TUR', 2 / Math.min(2, hz)); spiker('sontur'); }, yeniL ? 2300 / Math.min(2, hz) : 0));
            if (!bittiMi && tb1 > tb0) { const l = siralama(st, kim()), o = l.filter((x) => x.yer === 1).map((x) => { const k = kisi(x.k); return k ? ilkAd(k.ad) : ''; }); simdiYaz(tb1 + '. tur bitti · önde ' + (o.length > 3 ? o.length + ' kişi eşit' : o.join(' ve '))); nota([659, 784]); zs.push(setTimeout(bit, (yeniL ? 4300 : 2100) / Math.min(2, hz))); } else bit();
        };
        if (!D) { oklar.forEach((v, n) => zs.push(setTimeout(() => vurdu(n), n * 800 / hz))); zs.push(setTimeout(kapanis, (oklar.length * 800 + 500) / hz)); return; }
        // sahne atan sporcuyu göstersin (sıradaki kayması beklenmez)
        const l = atabilenler(), ix = l.indexOf(s) >= 0 ? l.indexOf(s) : l.findIndex((x) => kimlik(x) === key), g = Math.max(0, Math.floor(ix / GRUP)), grup = l.slice(g * GRUP, g * GRUP + GRUP), kay = Math.floor((GRUP - grup.length) / 2), yer = []; grup.forEach((x, n) => { yer[n + kay] = { ad: ilkAd(x.ad), r: renkOf(x), gr: grOf(kimlik(x)) }; });
        const j = Math.max(0, ix % GRUP) + kay; D.esitle(j, yer, _grupNo !== g ? [] : null); _grupNo = g;
        D.oyna(j, oklar, renk, ayar().hiz, vurdu, { k: yerler, once: hazir, giris: acilis }).then(kapanis).catch((e) => { try { console.warn('saha', e); } catch (x) { } bit(); });
    }
    // ⚡ seri başında güç bandı (çekilişte ya da ilk seride); son seride 🏁
    function gucBant(G, x, n, t, k2, zs, kap) { const a = gucAktif(G, x).map(gucOf).filter((g) => g && (G.m === 'kura' || x.i === 0 || g.id === 'final')); if (!a.length) return; const up = (q) => String(q).toLocaleUpperCase('tr-TR');
        zs.push(setTimeout(() => { if (kap()) return; bant((G.m === 'kura' ? '⚡ GÜÇ: ' : '⚡ ') + a.map((g) => g.ik + ' ' + up(g.ad)).join(' · '), 2.2 / k2); nota([784, 988]); }, t)); }
    // güçlü ok saplanınca: büyük puan "30 · 10 ×3 🔥"; güç yoksa false
    function gucOk(r, n, v, hz) { if (!r || !r.e[n]) return false; const m = r.m[n], p = r.p[n], d = degerOf(v), sur = r.e[n].indexOf('🎁') >= 0;
        puanGoster(v, '#ffd93b', { p, t: (v === 'M' ? 'ıska' : v) + (m > 1 ? ' ×' + m : '') + ' ' + r.e[n] }); if (sur) bant('🎁 SÜRPRİZ OK ×3!', 1.6 / Math.min(2, hz)); else if (r.e[n].indexOf('🛡️') >= 0) bant('🛡️ KALKAN: ISKA 5 SAYILDI', 1.6 / Math.min(2, hz));
        if (p > d) { seyirci('alkis', Math.min(1, 0.4 + p / 40)); nota(m >= 3 ? [659, 988, 1319] : [659, 988]); if (D) D.cos(m >= 3 ? 2 : 1.3); } return true; }
    // seri sonu: 🌟 ateş serisi / 🏁 son seri; süresini (ms) döndürür
    function gucSon(r, hz, zs, kap, bas) { bas = bas || 0; if (!r || !(r.ek || r.fin > 1)) return bas; const k = Math.min(2, hz), l = []; if (r.ek) l.push(['🌟 ATEŞ SERİSİ +10', 1.8]); if (r.fin > 1) l.push(['🏁 SON SERİ ×2 · ' + r.top, 2]); let t = bas;
        l.forEach((q) => { zs.push(setTimeout(() => { if (kap()) return; bant(q[0], q[1] / k); seyirci('alkis', 1); nota([523, 784, 1047]); if (D) D.cos(2); }, t)); t += (q[1] * 1000 + 150) / k; }); return t; }
    function rekGerek(rk, oklar, n) { if (!rk || rk.eski == null) return ''; const kalan = oklar.length - n, g = rk.eski - setTop(oklar.slice(0, n)) + 1; return kalan === 1 && g > 0 && g <= 10 ? 'rekor için ' + g : ''; }
    // 🏅 rekor bandı; süresini (ms) döndürür, rekor yoksa 0
    function rekorKutla(rk, hz) { if (!rk || !(rk.kulup || rk.kisisel)) return 0; const k = Math.min(2, hz);
        if (rk.kulup) { bant('KULÜP REKORU! ' + rk.p, 2.4 / k); if (hz < 4) spiker('kulup'); seyirci('alkis', 1.3); nota([523, 659, 784, 1047, 1319]); if (D) D.cos(3); return 2550 / k; }
        bant('KİŞİSEL REKOR! ' + rk.p, 2.2 / k); if (hz < 4) spiker('rekor'); seyirci('alkis', 1); nota([659, 784, 1047]); if (D) D.cos(2); return 2350 / k; }
    // eleme: seriyi atanın rakibi henüz atmadıysa sıra ona; yoksa listede sıradaki atabilecek sporcu
    function elemeSiraAyarla(key) {
        try { const E = elemeAl(gun()), l = liste(), ok = (x) => atabilenler().indexOf(x) >= 0 && elemeBilgi(E, kimlik(x)).f === 'at', b = elemeBilgi(E, key), r = b.m && b.o && b.m[b.o];
            let j = r ? l.findIndex((x) => kimlik(x) === r && ok(x)) : -1; if (j < 0) { const i0 = Math.max(0, l.findIndex((x) => kimlik(x) === key)); for (let n = 1; n <= l.length && j < 0; n++) { const q = (i0 + n) % l.length; if (ok(l[q])) j = q; } }
            if (j >= 0 && j !== _kmOyunAktifIndex) { if (typeof kmOyunSporcuSec === 'function') kmOyunSporcuSec(j); else _kmOyunAktifIndex = j; } } catch (e) { }
    }
    const fazlaYazi = (b) => ({ bekle: 'rakibini bekliyor · sayılmaz', elendi: 'elendi · yarış dışı seri', gecti: 'turu geçti · yarış dışı seri', yok: 'elemede değil · yarış dışı seri', bitti: 'yarış dışı seri' }[b.f] || 'yarış dışı seri');
    function shSeriEleme(s, kaydedilecek, done) {
        let st = gun(), E = elemeAl(st); if (E.bitti) { delete st.el; E = elemeAl(st); _grupNo = -1; const k = el('sh-son'); if (k) k.remove(); if (D) D.kutlaKapat(); } // biten elemeden sonra gelen seri yeni eleme başlatır
        const key = kimlik(s), ham = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), yer0 = (kaydedilecek || []).map((k) => (k && typeof k === 'object' && k.x != null && k.y != null ? { x: +k.x, y: +k.y - ((k.spot == null ? 1 : k.spot) - 1) * 140 } : null));
        const acilis = !elemeBasladi(E), b = elemeBilgi(E, key), fazla = b.f !== 'at', so = !fazla && b.so, oklar = so ? ham.slice(0, 1) : ham, yerler = so ? yer0.slice(0, 1) : yer0, m = b.m, t = b.t, tur0 = E.tur.length, d0 = m ? macDurum(m) : null, mid = m ? macNo(E, m) : 'x' + key;
        if (!fazla) { (m['s' + t] = m['s' + t] || []).push(oklar); (m['y' + t] = m['y' + t] || []).push(yerler); if (so) { const q = yerler[0]; (m['u' + t] = m['u' + t] || [])[m['s' + t].length - 1] = q ? Math.round(Math.hypot(q.x, q.y) * 100) / 100 : null; } elemeIlerle(E); }
        yaz(A_GUN(), st); const RK = rekor(), rk = rekorYaz(RK, key, ilkAd(s.ad), ayar().m, oklar); if (rk) odulRek(key); if (rk) yaz(A_REK, RK);
        if (!panel()) { done(); return; }
        const d1 = m ? macDurum(m) : null, setBitti = !fazla && (m['s' + b.o] || []).length >= m['s' + t].length, turGecti = E.tur.length > tur0, bittiMi = !!E.bitti;
        const ad = ilkAd(s.ad), renk = renkOf(s), hz = hizOku(), k2 = Math.min(2, hz), up = (x) => String(x).toLocaleUpperCase('tr-TR'), rAd = m && b.o && m[b.o] ? adK(m[b.o]) : ''; let kapandi = false, zs = [];
        const bit = () => { if (kapandi) return; kapandi = true; zs.forEach(clearTimeout); if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } if (!bittiMi) elemeSiraAyarla(key); hud(); if (bittiMi) { nota([523, 659, 784, 1047]); seyirci('alkis', 1.3); setTimeout(() => spiker('sampiyon'), 500); } };
        _bitir = bit; kilitle(true); hizUygula(); const gelen = [];
        const bantYaz = (ek) => altBant(ad, renk, oklar.length, gelen, fazla ? null : so ? 'Altın ok' : 'Set ' + b.set + ': ' + setTop(gelen), fazla ? fazlaYazi(b) : ek);
        // set için gereken: rakip bu seti attıysa söylenir
        const gerek = (n) => { if (fazla) return ''; const kalan = oklar.length - n, top = setTop(gelen.slice(0, n)), rg = rekGerek(rk, oklar, n);
            if (so) return b.rakTop != null ? rAd + ' ' + b.rakTop + ' attı' : 'tek ok · merkeze yakın kazanır';
            if (b.rakTop == null) return ['rakip ' + rAd + ' · ' + b.puan + '–' + b.rpuan, rg].filter(Boolean).join(' · ');
            const g = b.rakTop - top + 1; let y = '';
            if (!kalan) y = ''; else if (g <= 0) y = 'set garanti'; else if (g <= kalan * 10) y = (kalan === 1 ? 'Bu okla ' : '') + 'set için ' + g; else if (g - 1 <= kalan * 10) y = (kalan === 1 ? 'Bu okla ' : '') + 'beraberlik için ' + (g - 1); else y = rAd + ' ' + b.rakTop + ' attı';
            return [y, rg].filter(Boolean).join(' · '); };
        const hazir = (n, sonOk) => { if (kapandi) return; const g = gerek(n); bantYaz(g); if ((sonOk && n && /^Bu okla/.test(g)) || (so && b.rakTop != null)) { if (hz < 4) kalp(3); if (hz === 1 && !so) spiker('gerilim'); } }; bantYaz('');
        if (acilis && !fazla) { bant('ELEME BAŞLIYOR', 2.6 / k2); spiker('eleme'); seyirci('alkis', 0.8); if (D) D.cos(2.5); }
        const vurdu = (n) => { if (kapandi) return; const v = oklar[n]; gelen.push(v); puanGoster(v); bantYaz(gerek(n + 1)); const d = degerOf(v), sn1 = n === oklar.length - 1; if (d >= 7) { const c = d === 10 ? 1 : d === 9 ? 0.7 : 0.35; seyirci('alkis', c * (sn1 ? 1 : 0.7)); if (D) D.cos(c * 1.6); } else if (!d) seyirci('ah', 0.8); };
        const kapanis = () => { // set ancak iki taraf da atınca kapanır; önce rekor, sonra set / maç / tur
            if (kapandi) return; const q = [], ek = (m0, sn, f) => q.push([m0, sn, f]), rt = rekorKutla(rk, hz);
            if (setBitti) {
                const sl = d1.sets[d1.sets.length - 1] || [0, 0], kz = d1.kaz;
                simdiYaz((sl[2] ? 'Altın ok: ' : 'Set ' + d1.sets.length + ': ') + adK(m.a) + ' ' + sl[0] + ' – ' + sl[1] + ' ' + adK(m.b) + ' · ' + d1.pa + '–' + d1.pb);
                if (kz) { const z = up(adK(kz)); if (bittiMi) ek('ŞAMPİYON: ' + z, 2.8, () => { if (D) D.cos(3); }); else if (m.bronz) ek('BRONZ MADALYA: ' + z, 2.3, () => { seyirci('alkis', 1.1); nota([659, 784, 1047]); }); else ek((d1.altin ? 'ALTIN OKLA ' : '') + z + ' TURU GEÇTİ', 2.3, () => { seyirci('alkis', 1.1); nota([523, 659, 784, 1047]); if (D) D.cos(2.5); }); }
                else if (d1.so && !d0.so) ek('5–5 · ALTIN OK!', 2.5, () => { if (hz < 4) { spiker('altin'); kalp(2); } });
                else if (d1.so) ek('ALTIN OK YİNE EŞİT!', 2, () => kalp(2));
                else { const w = sl[0] > sl[1] ? m.a : sl[1] > sl[0] ? m.b : null; ek((w ? 'SET ' + up(adK(w)) : 'BERABERE SET') + ' · ' + d1.pa + '–' + d1.pb, 1.9, () => { nota([659, 784]); if (w) seyirci('alkis', 0.6); }); }
                if (turGecti && !bittiMi) { const t2 = E.tur[E.tur.length - 1], ta = turAd(t2); ek(ta, 2.4, () => { if (hz < 4) spiker(ta === 'FİNAL' ? 'final' : 'tur'); }); }
            } else if (!fazla) simdiYaz(rAd + ' atınca set belli olacak');
            let t0 = rt; q.forEach((x) => { zs.push(setTimeout(() => { if (kapandi) return; bant(x[0], x[1] / k2); if (x[2]) x[2](); }, t0)); t0 += (x[1] * 1000 + 150) / k2; }); zs.push(setTimeout(bit, Math.max(t0, 500 / k2)));
        };
        if (!D) { oklar.forEach((v, n) => zs.push(setTimeout(() => vurdu(n), n * 800 / hz))); zs.push(setTimeout(kapanis, (oklar.length * 800 + 500) / hz)); return; }
        const j = m ? (t === 'b' ? 3 : 1) : 2; D.esitle(j, macYer(m, { ad, r: renk }), _grupNo !== mid ? [] : null); _grupNo = mid;
        D.oyna(j, oklar, renk, ayar().hiz, vurdu, { k: yerler, once: hazir, giris: acilis && !fazla }).then(kapanis).catch((e) => { try { console.warn('saha', e); } catch (x) { } bit(); });
    }
    // takımda sıra: önce rakip takımdan atabilecek, sonra kendi takımından, sonra listede sıradaki
    function takimSiraAyarla(key) {
        try { const T = takimAl(gun()), l = liste(), ok = (x) => atabilenler().indexOf(x) >= 0 && takimBilgi(T, kimlik(x)).f === 'at', b = takimBilgi(T, key), grup = (tk) => (tk ? tkUyeler(T, tkOf(tk).no) : []);
            const aday = grup(b.rk).concat(grup(b.key)); let j = -1; for (const k of aday) { const q = l.findIndex((x) => kimlik(x) === k); if (q >= 0 && ok(l[q])) { j = q; break; } }
            if (j < 0) { const i0 = Math.max(0, l.findIndex((x) => kimlik(x) === key)); for (let n = 1; n <= l.length && j < 0; n++) { const q = (i0 + n) % l.length; if (ok(l[q])) j = q; } }
            if (j >= 0 && j !== _kmOyunAktifIndex) { if (typeof kmOyunSporcuSec === 'function') kmOyunSporcuSec(j); else _kmOyunAktifIndex = j; } } catch (e) { }
    }
    const tkFazla = (b) => ({ arkadas: 'önce takım arkadaşları · sayılmaz', bekle: 'takım rakibi bekliyor · sayılmaz', elendi: 'takımı elendi · yarış dışı seri', gecti: 'takımı turu geçti · yarış dışı seri', yok: 'takımı yok · yarış dışı seri', kur: 'takımlar kurulmadı · yarış dışı seri', bitti: 'yarış dışı seri' }[b.f] || 'yarış dışı seri');
    function shSeriTakim(s, kaydedilecek, done) {
        let st = gun(), T = takimAl(st); if (T.E && T.E.bitti) { T.E = null; T = takimAl(st); _grupNo = -1; const k = el('sh-son'); if (k) k.remove(); if (D) D.kutlaKapat(); } // biten takım elemesinden sonra gelen seri yenisini başlatır
        const key = kimlik(s), ham = (kaydedilecek || []).map((k) => norm(k && typeof k === 'object' ? k.puan : k)), yer0 = (kaydedilecek || []).map((k) => (k && typeof k === 'object' && k.x != null && k.y != null ? { x: +k.x, y: +k.y - ((k.spot == null ? 1 : k.spot) - 1) * 140 } : null));
        const E = T.E, dur = takimDur(T.boy), acilis = !elemeBasladi(E), b = takimBilgi(T, key), fazla = b.f !== 'at', so = !fazla && b.so, oklar = so ? ham.slice(0, 1) : ham, yerler = so ? yer0.slice(0, 1) : yer0, m = b.m, t = b.t, tur0 = E ? E.tur.length : 0, d0 = m ? dur(m) : null, mid = m ? 't' + macNo(E, m) : 'tx';
        let setTamam = false, onceTop = b.cur ? setToplam(b.cur) : 0;
        if (!fazla) { const L = (m['t' + t] = m['t' + t] || []), ca = tamSay(L, T.boy); (L[ca] = L[ca] || []).push({ k: key, o: oklar, y: yerler, u: so && yerler[0] ? Math.round(Math.hypot(yerler[0].x, yerler[0].y) * 100) / 100 : null }); setTamam = L[ca].length >= T.boy; elemeIlerle(E, dur); }
        yaz(A_GUN(), st); const RK = rekor(), rk = rekorYaz(RK, key, ilkAd(s.ad), ayar().m, oklar); if (rk) odulRek(key); if (rk) yaz(A_REK, RK);
        if (!panel()) { done(); return; }
        const d1 = m ? dur(m) : null, setBitti = setTamam && tamSay(m['t' + b.o], T.boy) >= tamSay(m['t' + t], T.boy), turGecti = E && E.tur.length > tur0, bittiMi = !!(E && E.bitti);
        const ad = ilkAd(s.ad), tk = b.key ? tkOf(b.key) : { ad: '', r: renkOf(s) }, renk = tk.r, hz = hizOku(), k2 = Math.min(2, hz), up = (x) => String(x).toLocaleUpperCase('tr-TR'), rAd = b.rk ? tkOf(b.rk).ad : ''; let kapandi = false, zs = [];
        const bit = () => { if (kapandi) return; kapandi = true; zs.forEach(clearTimeout); if (_bitir === bit) _bitir = null; _goster = null; kilitle(false); try { done(); } catch (e) { } if (!bittiMi) takimSiraAyarla(key); hud(); if (bittiMi) { nota([523, 659, 784, 1047]); seyirci('alkis', 1.3); setTimeout(() => spiker('sampiyon'), 500); } };
        _bitir = bit; kilitle(true); hizUygula(); const gelen = [];
        const bantYaz = (ek) => altBant(ad + (tk.ad ? ' · ' + tk.ad : ''), renk, oklar.length, gelen, fazla ? null : so ? 'Altın ok · takım ' + (onceTop + setTop(gelen)) : 'Takım seti ' + (onceTop + setTop(gelen)), fazla ? tkFazla(b) : ek);
        // set için gereken: yalnız takımın son serisinde ve rakip takım setini bitirdiyse
        const gerek = (n) => { if (fazla) return ''; const kalan = oklar.length - n, top = onceTop + setTop(gelen.slice(0, n)), rg = rekGerek(rk, oklar, n);
            if (b.rakTop == null) return [b.eksik > 1 ? 'takımdan ' + (b.eksik - 1) + ' seri daha' : 'rakip ' + rAd + ' · ' + b.puan + '–' + b.rpuan, rg].filter(Boolean).join(' · ');
            if (b.eksik > 1) return [rAd + ' ' + b.rakTop + ' attı', rg].filter(Boolean).join(' · ');
            const g = b.rakTop - top + 1; let y = ''; if (!kalan) y = ''; else if (g <= 0) y = 'set garanti'; else if (g <= kalan * 10) y = (kalan === 1 ? 'Bu okla ' : '') + 'set için ' + g; else if (g - 1 <= kalan * 10) y = (kalan === 1 ? 'Bu okla ' : '') + 'beraberlik için ' + (g - 1); else y = rAd + ' ' + b.rakTop + ' attı';
            return [y, rg].filter(Boolean).join(' · '); };
        const hazir = (n, sonOk) => { if (kapandi) return; const g = gerek(n); bantYaz(g); if (sonOk && n && /^Bu okla/.test(g)) { if (hz < 4) kalp(3); if (hz === 1) spiker('gerilim'); } }; bantYaz('');
        if (acilis && !fazla) { bant('TAKIM ELEMESİ BAŞLIYOR', 2.6 / k2); spiker('takim'); seyirci('alkis', 0.8); if (D) D.cos(2.5); }
        const vurdu = (n) => { if (kapandi) return; const v = oklar[n]; gelen.push(v); puanGoster(v); bantYaz(gerek(n + 1)); const d = degerOf(v), sn1 = n === oklar.length - 1; if (d >= 7) { const c = d === 10 ? 1 : d === 9 ? 0.7 : 0.35; seyirci('alkis', c * (sn1 ? 1 : 0.7)); if (D) D.cos(c * 1.6); } else if (!d) seyirci('ah', 0.8); };
        const kapanis = () => {
            if (kapandi) return; const q = [], ek = (m0, sn, f) => q.push([m0, sn, f]), rt = rekorKutla(rk, hz);
            if (setBitti) {
                const sl = d1.sets[d1.sets.length - 1] || [0, 0], kz = d1.kaz, A = tkOf(m.a).ad, B = m.b ? tkOf(m.b).ad : '';
                simdiYaz((sl[2] ? 'Altın ok: ' : 'Set ' + d1.sets.length + ': ') + A + ' ' + sl[0] + ' – ' + sl[1] + ' ' + B + ' · ' + d1.pa + '–' + d1.pb);
                if (kz) { const z = up(tkOf(kz).ad); if (bittiMi) ek('ŞAMPİYON: ' + z, 2.8, () => { if (D) D.cos(3); }); else if (m.bronz) ek('BRONZ MADALYA: ' + z, 2.3, () => { seyirci('alkis', 1.1); nota([659, 784, 1047]); }); else ek((d1.altin ? 'ALTIN OKLA ' : '') + z + ' TURU GEÇTİ', 2.3, () => { seyirci('alkis', 1.1); nota([523, 659, 784, 1047]); if (D) D.cos(2.5); }); }
                else if (d1.so && !d0.so) ek('4–4 · ALTIN OK!', 2.5, () => { if (hz < 4) { spiker('altin'); kalp(2); } });
                else if (d1.so) ek('ALTIN OK YİNE EŞİT!', 2, () => kalp(2));
                else { const w = sl[0] > sl[1] ? m.a : sl[1] > sl[0] ? m.b : null; ek((w ? 'SET ' + up(tkOf(w).ad) : 'BERABERE SET') + ' · ' + d1.pa + '–' + d1.pb, 1.9, () => { nota([659, 784]); if (w) seyirci('alkis', 0.6); }); }
                if (turGecti && !bittiMi) { const ta = turAd(E.tur[E.tur.length - 1]); ek(ta, 2.4, () => { if (hz < 4) spiker(ta === 'FİNAL' ? 'final' : 'tur'); }); }
            } else if (setTamam) simdiYaz(tk.ad + ' seti tamam: ' + (onceTop + setTop(oklar)) + ' · ' + rAd + ' atınca belli olacak');
            else if (!fazla) simdiYaz(tk.ad + ' seti: ' + (onceTop + setTop(oklar)) + ' · sıra takım arkadaşında');
            let t0 = rt; q.forEach((x) => { zs.push(setTimeout(() => { if (kapandi) return; bant(x[0], x[1] / k2); if (x[2]) x[2](); }, t0)); t0 += (x[1] * 1000 + 150) / k2; }); zs.push(setTimeout(bit, Math.max(t0, 500 / k2)));
        };
        if (!D) { oklar.forEach((v, n) => zs.push(setTimeout(() => vurdu(n), n * 800 / hz))); zs.push(setTimeout(kapanis, (oklar.length * 800 + 500) / hz)); return; }
        let j = (NH_ORTA()), yer = []; if (m) { const y = takimSahneYer(T, m); yer = y.yer; const h = takimHat(T, m, t, key); if (h >= 0) j = h; else yer[j] = { ad, r: renk, gr: grOf(key) }; } else yer[j] = { ad, r: renk, gr: grOf(key) };
        D.esitle(j, yer, _grupNo !== mid ? (m ? takimSahneYer(T, m).sap.filter((x) => x.j !== j) : []) : null); _grupNo = mid;
        D.oyna(j, oklar, renk, ayar().hiz, vurdu, { k: yerler, once: hazir, giris: acilis && !fazla }).then(kapanis).catch((e) => { try { console.warn('saha', e); } catch (x) { } bit(); });
    }
    const NH_ORTA = () => Math.floor(hatSay() / 2);
    function shAnlik() { return { gun: kopya(gun()), rek: kopya(rekor()), odul: kopya(oku(A_ODL) || {}) }; }
    function shGeriYukle(x) { if (!x) return; if (_bitir) { const b = _bitir; if (D) D.atla(); b(); } if (x.gun) yaz(A_GUN(), x.gun); if (x.rek) yaz(A_REK, x.rek); if (x.odul) yaz(A_ODL, x.odul); kilitle(false); const k = el('sh-son'); if (k) k.remove(); if (D) { D.kutlaKapat(); D.hedefSifirla(); D.konfeti(false); } _oyGos = null; _grupNo = -1; hud(); }

    window.shSahneKur = shSahneKur; window.shGuncelle = shGuncelle; window.shSeri = shSeri; window.shAnlik = shAnlik; window.shGeriYukle = shGeriYukle;
    window.shSporcu = (g, ad) => { if (oyunMi()) { const O = oyunAl(gun()), T = oyD(O).takimlar.find((x) => x.no === O.uye[g + '|' + ad]); return T ? (O.cfg.id === 'zincir' ? T.can : T.deger) : 0; } if (takimMi()) { const b = takimBilgi(takimAl(gun()), g + '|' + ad); return b.d ? (b.t === 'a' ? b.d.pa : b.d.pb) : 0; } if (!elemeMi()) return toplamOf(gun(), g + '|' + ad); const b = elemeBilgi(elemeAl(gun()), g + '|' + ad); return b.d ? (b.t === 'a' ? b.d.pa : b.d.pb) : 0; };
    window._shIc = { liderlikGerek, saatDurum, saatDokun, saatKapat, bant, okHalka: () => (D ? D.okHalka() : []), norm, degerOf, siralama, toplamOf, enAzTur, gun, ayar, ayarSec, hizSec, hizOku, gec, yarisSifirla, macDurum, tohumSira, elemeKur, elemeIlerle, elemeKursu, elemeAl, elemeBilgi, rekorBak, rekorYaz, rekor, tabloAc, takimSanal, takimDur, takimAl, takimBilgi, takimlar, takimAc, tkKoy, tkTik, tkDagit, oyunDurum, oyunAl, oyunBilgi, oyunKart, oyunOneri, KARTLAR, oyunAc, oyHSec, oyUye, GUCLER, ODUL, odulSay, odulKaz, odSt, odAcikL, kilitli, grOf, ROZET, YOL, rozAcikL, yolDurak, odulRek, gucSeri, gucAktif, gcOf, gucAc, gcTik, seriPuan, gorunumAc, grSec, grOf, oyD, D3: () => D, durum: () => ({ kilit: _kilit, uc: !!D, sade: _sade, d: D ? D.durum() : null }) };
})();
