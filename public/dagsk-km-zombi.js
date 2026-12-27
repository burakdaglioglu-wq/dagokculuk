/* ================================================================================================
   🧟 ZOMBİ SALGINI — Karışık Sınıf › Oyunlar teması 'zombi' (2026-11-06, v381). Son Üs'ün yerine. Kullanıcı Son Üs için "çok kötü, yeni oyun yap" dedi,
   dört farklı oyundan bunu seçti. Teşhis: bütün oyunlar "ok at, can düşsün"; burada can barı yok, ekrandaki kalabalık değişir.
   OYUN: herkes ekranda kendi karakteriyle. Birkaç çocuk zombi başlar. Ok "panzehir" ise (çocuğun KENDİ seviyesine göre) bir zombi iyileşir; zombi çocuk
     önce kendini iyileştirir. Belirli aralıkla zombiler ısırır. Herkes atınca sağlam çoğunluktaysa salgın durur.
   KURALLAR (STANDING): sonuç herkes atmadan belli olmaz (zombi kalmazsa yeni dalga gelir); suç çocuğa yüklenmez: ısırık atan çocuğa değil, sırası gelen kalabalığa;
     tur sırasında puan sıralaması yok; finalde herkesin adı, son atan kahraman değil; koçta "Hep birlikte bitir".
   GÖRÜNÜM (2026-11-07, v383; kullanıcı: "zombi görünümünü daha iyi yapmalıyız", iki canlı taslaktan B "Son barikat"ı seçti): gece sokağı; zombiler barikatın arkasında, sağlamlar önünde.
     Isırılan çocuk barikatı geçer, kurtulan geri koşar. Karakterler piksel, sağlamın elinde yay; tişört rengi zombi olunca solgun kalır. Kurallar değişmedi. Kişiler DOM'da (data-km-sporcu), konum left/top ile: button:active transform'u bozmasın.
   ANLAR (v384): ısırıkta sokaktan ADSIZ bir zombi atlar (STANDING: ısıran hiçbir çocuk değil), panzehir parlayan ok + patlama, sentez zombi sesleri, final sahnesi (kazanınca güneş doğar, son zombiler de iyileşir; kaybedince barikat yıkılır, kızıl gök).
   v405 (2026-11-12; kullanıcı: "görünümünü değiştirelim, sesini güzelleştir özelleştir, bazen tek başına sporcu olabilir, bazen özel atışlar olsun: gözleri kapalı maviye at,
     ekranda kocaman"). İki canlı taslaktan B "Çatıda Kurtarma" seçildi. KURALLAR AYNI. Eklenenler:
     · GÖRÜNÜM: gece çatısı; zombiler çatı kenarından (merdivenler) tırmanır, sağlamlar çatıda helipadın üstünde; helikopter ışığı tarar; kazanınca helikopter iner.
     · ÖZEL ATIŞ: her 5. atış sıradaki çocuğa (oyunda bir kez) ekranı kaplayan kart: "ELA, gözlerin kapalı atmalısın!"; o atışta panzehir için MAVİ yeter. Koç dokununca kapanır.
       Türler ayrı ayrı kapatılabilir (KM_OYUN_ICERIK 'ozel_<tip>'), hepsi 'ozel'.
     · AZ KİŞİ: atan <6 ise ekrana adsız KASABALILAR eklenir (kalabalık 8); onlar atmaz ama ısırılır/kurtarılır, sonuçta sayılır. Tek sporcu 3 tur atar.
     · SES: katmanlı homurtu, ağır ısırık, parlayan panzehir, helikopter/rüzgâr arka planı (oyun açıkken), özel atışta ad söylenir (speechSynthesis tr-TR).
   v648 (2026-12-27; kullanıcı: "zombiyi de yeni nesil ve ilgi çekici olsun"): 3B sahne (dagsk-km-zombi-sahne.js). Çocuklar kendi karakterleriyle; ısırılan aynı karakterin zombi hâline döner.
     Temel kural AYNI. Eklenenler: 🗺️ 6 gece (kazanınca sıradaki yer, kalıcı) + her yerin baş zombisi; 💡 Işık Bombası (sınıfın bütün panzehir okları doldurur);
     özel zombiler (koşucu / şişko / zırhlı: birkaç çocuk birlikte durdurur). WebGL yoksa eski 2B görünüm aynı kurallarla açılır. Robot sesli okuma kalktı, kayıtlı ses geldi.
   KABUK: skor girişi Oyunlar'ın dock'u. zbSahneKur · zbGuncelle · zbSeri(s, i, kaydedilecek, done) · zbAnlik · zbGeriYukle · zbSporcu · zbAyarUygula · zbFinalZorla.
   Durum 'dag_km_zombi_<konum>' km-ortak ile cihazlara gider, 12 saat kuralıyla sıfırlanır (KM_OYUN_SIFIR_ONEK).
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const ic = (k) => { try { return typeof kmOyunIcerik !== 'function' || kmOyunIcerik('zombi', k); } catch (e) { return true; } };
    const renk = (i) => (typeof kmOyunRenk === 'function' ? kmOyunRenk('zombi', i) : '#5FD4FF');
    const azHareket = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
    const puan = (v) => { v = String(v); return v === 'X' ? 10 : (v === 'M' ? 0 : (+v || 0)); };
    const anahtar = () => 'dag_km_zombi_' + konum();
    const kimlik = (s) => s.g + '|' + s.ad;
    const buyuk = (x) => String(x).toLocaleUpperCase('tr-TR');

    /* ---- kurallar (saf) ---- */
    const ISIRIK_ARALIK = 1; // simülasyon: her atışta 1 ısırık, 8-24 çocukta aynı dengeyi veriyor (ok başı %40 iyi atış: ~%80 kazanma, kalabalığın ~%40'ı zombi; kötü gün ~%20)
    function esikOf(ort) { return ort >= 7 ? 9 : ort >= 5 ? 7 : 5; } // yeni başlayan maviye, orta kırmızıya, iyi sarıya vurunca panzehir
    function panzehirSay(puanlar, esik) { return puanlar.filter((p) => p >= esik).length; }
    /* v411 MODLAR (2026-11-12; kullanıcı: "zombi oyunu kolay bitiyor, modları olsun, birkaç eğlence modu da olsun korkutucu ya da dostane"). Kural = başlangıç zombi oranı,
       ısırık sıklığı, çift ısırık şansı, süper panzehir (3 iyi ok = 2 kişi). Simülasyon (ok başı %40 iyi, 6 ok): normal ~%100, zor ~%95, kâbus ~%85; 3 ok: normal ~%80, zor ~%20, kâbus ~%3.
       Eğlence modları kuralları ödünç alır: Korkutucu = Zor kuralı + karanlık/kızıl sis/çığlık; Dostane = Kolay kuralı + sevimli zombiler (ısırmaz, sarılır). */
    const MODLAR = {
        kolay: { ik: '🙂', ad: 'Kolay', grup: 'zorluk', bas: 1 / 8, her: 2, ek: 0, ikili: 0, kisa: 'Az zombi, 2 atışta bir ısırık' },
        normal: { ik: '🧟', ad: 'Normal', grup: 'zorluk', bas: 1 / 6, her: 1, ek: 0, ikili: 0, kisa: 'Her atıştan sonra bir ısırık' },
        zor: { ik: '😈', ad: 'Zor', grup: 'zorluk', bas: 1 / 4, her: 1, ek: .4, ikili: 3, adim: 2.6, bomba: 1, kacan: 2, kisa: 'Çok zombi, bazen ÇİFT ısırık · 3 iyi ok = 2 kişi kurtulur' },
        kabus: { ik: '💀', ad: 'Kâbus', grup: 'zorluk', bas: 1 / 3, her: 1, ek: .6, ikili: 3, adim: 3.2, bomba: 1, kacan: 2, kisa: 'Kalabalığın üçte biri zombi başlar · sık çift ısırık' },
        korku: { ik: '👻', ad: 'Korkutucu', grup: 'eglence', kural: 'zor', kisa: 'Karanlık gece, kızıl sis, ani çığlıklar · Zor kuralı' },
        dost: { ik: '🧸', ad: 'Dostane', grup: 'eglence', kural: 'kolay', kisa: 'Sevimli zombiler ısırmaz, sarılır · Kolay kuralı' }
    };
    const modOf = (st) => (st && MODLAR[st.mod]) ? st.mod : 'normal';
    const kuralOf = (st) => { const m = MODLAR[modOf(st)]; return m.kural ? MODLAR[m.kural] : m; };
    const dostMu = (st) => modOf(st) === 'dost';
    function baslangicSay(n, st) { return Math.max(1, Math.round(n * (st ? kuralOf(st).bas : 1 / 6))); }
    function isirikSay() { return 1; }
    function kazandi(z, n) { return z < n - z; }
    /* v425 ZOMBİ KRALI (2026-11-18; kullanıcı 3 tarayıcı taslağından 2.yi seçti: "zombiler biraz daha korkutucu olsun ama komik korkutucu").
       Kral köprüden yürür: her seri KRAL_ADIM gelir, çocuğun her panzehir oku (kendi seviyesine göre) onu 1 adım geri iter. Yolun sonuna (çatıya)
       varırsa en az ısırılanlardan 2 kişiyi ısırır (Kolay 1, Zor/Kâbus/Korkutucu 3), sonra köprünün başına döner. Isıran yine hiçbir çocuk değil.
       Simülasyon (ok başı %40 iyi, 3 ok, 16 kişi): Normal kazanma ~%75 → ~%55, Kral oyunda ~0.5–0.8 kez çatıya varır; %50 iyi atan sınıf ~%90 kazanır. */
    const KRAL_ADIM = 2;
    function kralYol(n) { return Math.max(6, Math.min(16, Math.round(n * 0.9))); }
    function kralIsirik(st) { const m = modOf(st); return m === 'kolay' ? 1 : (m === 'zor' || m === 'kabus' || m === 'korku') ? 3 : 2; }
    // v648: 6 oklu seride adım ve ısırık şansı da büyür (yoksa oyun kolaylaşıyordu); Zor/Kâbus'ta baş zombi hızlıdır. Kesirli adım birikir (st.kral.k).
    function kralHiz(st, ok) { const a = (kuralOf(st).adim || KRAL_ADIM) * Math.max(1, (ok || 3) / 3 * .9) + ((st.kral && st.kral.k) || 0), t = Math.floor(a + 1e-9); if (st.kral) st.kral.k = +(a - t).toFixed(3); return t; }
    function kralAdim(st, pz, herkes, haric, secici, adim) {
        st.kral = st.kral || { d: 0, gel: 0 }; const yol = kralYol(herkes.length), once = Math.min(st.kral.d || 0, yol);
        st.kral.d = Math.max(0, Math.min(yol, once + (adim || KRAL_ADIM) - pz));
        const r = { once: once, d: st.kral.d, yol: yol, vardi: false, isirilan: [] };
        if (st.kral.d >= yol) {
            r.vardi = true; st.kral.d = 0; st.kral.gel = (st.kral.gel || 0) + 1;
            let bos = herkes.filter((k) => !st.zombi[k] && !haric.includes(k));
            for (let i = kralIsirik(st); i > 0 && bos.length; i--) { const en = Math.min(...bos.map((k) => st.isirik[k] || 0)), k = secici(bos.filter((x) => (st.isirik[x] || 0) === en)); st.zombi[k] = 1; st.zamani[k] = st.seri; st.isirik[k] = (st.isirik[k] || 0) + 1; r.isirilan.push(k); bos = bos.filter((x) => x !== k); }
        }
        return r;
    }
    // Seri sonucu: { iyilesen: [...], isirilan: [...], dalga: bool }. secici(dizi) rastgele seçim (test sabitler).
    function adimHesapla(st, key, puanlar, esik, herkes, secici, dalgaAcik, zar) {
        const kr = kuralOf(st), ek = Math.min(.95, (kr.ek || 0) + (st.ekIsirik || 0)); zar = zar || Math.random;
        const r = { iyilesen: [], isirilan: [], dalga: false, panzehir: panzehirSay(puanlar, esik) };
        let hak = r.panzehir > 0 ? 1 : 0; // bir seride en çok bir kişi: oyunu tek çocuk bitiremesin (v411 Zor/Kâbus: 3 iyi ok = süper panzehir, 2 kişi)
        if (hak && kr.ikili && r.panzehir >= kr.ikili) { hak = 2; r.super = true; }
        if (hak && st.zombi[key]) { r.iyilesen.push(key); hak--; }
        if (hak) { const adaylar = herkes.filter((k) => st.zombi[k] && !r.iyilesen.includes(k)).sort((a, b) => (st.zamani[a] || 0) - (st.zamani[b] || 0)); r.iyilesen.push(...adaylar.slice(0, hak)); }
        r.iyilesen.forEach((k) => { delete st.zombi[k]; delete st.zamani[k]; });
        st.seri = (st.seri || 0) + 1;
        if (st.seri % (ISIRIK_ARALIK * (kr.her || 1)) === 0) {
            const z = herkes.filter((k) => st.zombi[k]).length;
            if (z === 0) { if (dalgaAcik && herkes.length > 1) { r.dalga = true; const a = herkes.filter((k) => !r.iyilesen.includes(k)); const k = secici(a.length ? a : herkes); if (k) { r.isirilan.push(k); st.zombi[k] = 1; st.zamani[k] = st.seri; st.isirik[k] = (st.isirik[k] || 0) + 1; } } }
            else {
                let bos = herkes.filter((k) => !st.zombi[k] && !r.iyilesen.includes(k));
                const sayi = isirikSay(z) + (ek && zar() < ek ? 1 : 0); if (sayi > 1) r.cift = true;
                for (let i = sayi; i > 0 && bos.length; i--) { // en az ısırılan öncelikli: hep aynı çocuk zombi olmasın
                    const en = Math.min(...bos.map((k) => st.isirik[k] || 0)), k = secici(bos.filter((x) => (st.isirik[x] || 0) === en));
                    st.zombi[k] = 1; st.zamani[k] = st.seri; st.isirik[k] = (st.isirik[k] || 0) + 1; r.isirilan.push(k); bos = bos.filter((x) => x !== k);
                }
            }
        }
        return r;
    }
    /* v434 İKİLİ KURTARMA (fikir 3; kullanıcı fikir sayfasından seçti): art arda atan iki farklı çocuğun seri toplamı ok başına 5,5 ortalamayı
       geçerse (3+3 ok → 33) en eski zombi kurtulur; ekranda İKİ AD birden. Zayıf atan da kurtarıcı olur (toplam ortak). Başarıdan sonra çift sıfırlanır.
       Kasabalılar atmaz. Saf: st.ikili = { k, top, n } son atan. */
    const IKILI_ORT = 5.5;
    function ikiliEsik(n) { return Math.round(n * IKILI_ORT); }
    function ikiliHesapla(st, key, puanlar, herkes, haric) {
        const top = puanlar.reduce((a, b) => a + b, 0), n = puanlar.length, once = st.ikili, r = { ikili: null, kurtulan: null, top: top };
        if (once && once.k !== key && n) {
            const esik = ikiliEsik(once.n + n), toplam = once.top + top; r.toplam = toplam; r.esik = esik;
            const adaylar = herkes.filter((k) => st.zombi[k] && !(haric || []).includes(k)).sort((a, b) => (st.zamani[a] || 0) - (st.zamani[b] || 0));
            if (toplam >= esik && adaylar.length) { r.ikili = [once.k, key]; r.kurtulan = adaylar[0]; delete st.zombi[r.kurtulan]; delete st.zamani[r.kurtulan]; st.ikili = null; return r; }
        }
        st.ikili = n ? { k: key, top: top, n: n } : null; return r;
    }
    /* v648 — yerler (kazanınca sıradakine geçilir), ışık bombası, özel zombiler. Hepsi saf; haric = bu seride zaten durumu değişen çocuklar. */
    const YERLER = [
        { ad: 'Köprü', de: 'Köprüde', ik: '🌉', boss: 'Tamirci Zombi', bi: '👷', son: 'Köprü geçildi!' },
        { ad: 'Lunapark', de: 'Lunaparkta', ik: '🎡', boss: 'Dondurmacı Zombi', bi: '🍦', son: 'Lunapark kurtuldu!' },
        { ad: 'Okul Bahçesi', de: 'Okulda', ik: '🏫', boss: 'Aşçı Zombi', bi: '👨‍🍳', son: 'Okul kurtuldu!' },
        { ad: 'Karanlık Orman', de: 'Ormanda', ik: '🌲', boss: 'Oduncu Zombi', bi: '🪓', son: 'Ormandan çıktınız!' },
        { ad: 'Liman', de: 'Limanda', ik: '⚓', boss: 'Kaptan Zombi', bi: '🏴‍☠️', son: 'Liman kurtuldu!' },
        { ad: 'Kralın Şatosu', de: 'Şatoda', ik: '🏰', boss: 'Zombi Kralı', bi: '👑', son: 'Zombi Kralı yenildi!' }
    ];
    const bombaSinir = (n, ok) => Math.max(5, Math.round(n * 0.85 * ((ok || 3) / 3)));
    const eskiZombiler = (st, herkes, haric) => herkes.filter((k) => st.zombi[k] && !haric.includes(k)).sort((a, b) => (st.zamani[a] || 0) - (st.zamani[b] || 0));
    const iyilestir = (st, l) => { l.forEach((k) => { delete st.zombi[k]; delete st.zamani[k]; }); return l; };
    function bombaAdim(st, pz, herkes, haric, ok) {
        const sinir = bombaSinir(herkes.length, ok); st.sarj = (st.sarj || 0) + pz; if (st.sarj < sinir) return null;
        st.sarj = Math.min(sinir - 1, st.sarj - sinir); const l = iyilestir(st, eskiZombiler(st, herkes, haric).slice(0, herkes.length < 12 ? 1 : (kuralOf(st).bomba || 2))), yol = kralYol(herkes.length);
        if (st.kral) st.kral.d = Math.max(0, (st.kral.d || 0) - Math.ceil(yol / 2)); st.bombaSay = (st.bombaSay || 0) + 1; return { iyilesen: l, d: st.kral ? st.kral.d : 0, yol };
    }
    // koşucu ve zırhlı durdurulamazsa BİR kişi ısırılır; şişko yalnız fırsattır (patlarsa 2 kişi kurtulur). Can, seri başına ok sayısıyla ölçeklenir.
    const OLAYLAR = { kosucu: { ad: '🏃 KOŞUCU', can: 2, sure: 3, kur: 1 }, sisko: { ad: '🎈 ŞİŞKO', can: 3, sure: 3, kur: 2 }, zirhli: { ad: '🛡️ ZIRHLI', can: 4, sure: 4, kur: 1 } }, OLAY_SIRA = ['kosucu', 'sisko', 'zirhli'], OLAY_ARALIK = 6;
    function olayAdim(st, pz, herkes, haric, secici, kalanSeri, ok) {
        const r = { sonuc: null, iyilesen: [], isirilan: [], tip: null, yeni: null }; let o = st.olay;
        if (o) {
            r.tip = o.tip; o.can -= pz; o.kalan--; const q = OLAYLAR[o.tip];
            if (o.can <= 0) { r.sonuc = 'yenildi'; r.iyilesen = iyilestir(st, eskiZombiler(st, herkes, haric).slice(0, q.kur)); st.olay = null; }
            else if (o.kalan <= 0) { r.sonuc = 'kacti'; st.olay = null; if (o.tip !== 'sisko') { let bos = herkes.filter((k) => !st.zombi[k] && !haric.includes(k)); for (let i = kuralOf(st).kacan || 1; i > 0 && bos.length; i--) { const en = Math.min(...bos.map((k) => st.isirik[k] || 0)), k = secici(bos.filter((x) => (st.isirik[x] || 0) === en)); st.zombi[k] = 1; st.zamani[k] = st.seri; st.isirik[k] = (st.isirik[k] || 0) + 1; r.isirilan.push(k); bos = bos.filter((x) => x !== k); } } }
        } else if (st.seri % OLAY_ARALIK === 2) { const t = OLAY_SIRA[(st.olayNo || 0) % 3], q = OLAYLAR[t]; if (kalanSeri >= q.sure) { st.olayNo = (st.olayNo || 0) + 1; st.olay = { tip: t, can: Math.max(1, Math.round(q.can * (ok || 3) / 3)), kalan: q.sure, sure: q.sure, no: st.olayNo }; r.yeni = t; } }
        return r;
    }
    const rastgele = (l) => l[Math.floor(Math.random() * l.length)];

    /* ---- durum ---- */
    let _st = null, _ham = null, _kn = null, _z = [], _kilit = false, _kur = '';
    const modAnahtar = () => 'dag_km_zombimod_' + konum();
    function sonMod() { try { const m = localStorage.getItem(modAnahtar()); return MODLAR[m] ? m : 'normal'; } catch (e) { return 'normal'; } }
    const yerAnahtar = () => 'dag_km_zombiyer_' + konum();
    function yerOku() { let y = null; try { const k = window.kmKalici && kmKalici.al('zombiyer', konum()); y = k || JSON.parse(localStorage.getItem(yerAnahtar()) || 'null'); } catch (e) { } return { no: y && y.no >= 0 ? y.no % YERLER.length : 0, tur: (y && y.tur) || 1 }; }
    function yerYaz(no, tur) { const y = { no: no, tur: tur }; try { localStorage.setItem(yerAnahtar(), JSON.stringify(y)); } catch (e) { } try { if (window.kmKalici) kmKalici.yaz('zombiyer', { [konum()]: y }); } catch (e) { } }
    const yerOf = (st) => YERLER[(st && st.yer) || 0] || YERLER[0];
    function yeniOyun(mod) { const y = yerOku(); return { yer: y.no, yt: y.tur, sarj: 0, olay: null, olayNo: 0, tarih: bugun(), mod: MODLAR[mod] ? mod : sonMod(), zombi: {}, zamani: {}, isirik: {}, atan: {}, kurtardi: {}, seri: 0, kral: { d: 0, gel: 0 }, faz: 'oyun', basladi: false, finalAdlar: null, kazandi: null }; }
    function durum() {
        let ham = null; try { ham = localStorage.getItem(anahtar()); } catch (e) { }
        if (_kn !== konum() || ham !== _ham || !_st) { try { _st = JSON.parse(ham || 'null'); } catch (e) { _st = null; } _kn = konum(); _ham = ham; }
        if (!_st || _st.tarih !== bugun()) { _st = yeniOyun(); kaydet(); }
        return _st;
    }
    function kaydet() { try { _ham = JSON.stringify(_st); localStorage.setItem(anahtar(), _ham); } catch (e) { } }
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    // v405 az kişi: adsız kasabalılar (atmaz, ısırılır/kurtarılır, sonuçta sayılır). Anahtar 'kasaba|N'.
    const KASABA_ESIK = 6, KASABA_HEDEF = 8, kasabaliMi = (k) => /^kasaba\|/.test(String(k));
    function kasabalilar() { const n = atabilenler().length; if (!n || n >= KASABA_ESIK || !ic('kasaba')) return []; const a = []; for (let i = 1; i <= KASABA_HEDEF - n; i++) a.push('kasaba|' + i); return a; }
    const kalabalik = () => atabilenler().map(kimlik).concat(kasabalilar());
    const turSay = () => { let t = 1; try { const a = typeof kmOyunAyar === 'function' ? kmOyunAyar() : null; t = (a && a.zombiTur > 0) ? a.zombiTur : 1; } catch (e) { } return atabilenler().length === 1 ? Math.max(3, t) : t; };
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((s) => (st.atan[kimlik(s)] || 0) >= turSay()); };
    const atanSay = (st) => atabilenler().filter((s) => (st.atan[kimlik(s)] || 0) >= turSay()).length;
    const zombiSay = (st) => kalabalik().filter((k) => st.zombi[k]).length;
    function salginBaslat(st) {
        const l = kalabalik(); if (!l.length) return [];
        const z = [], kalan = l.slice();
        for (let i = Math.min(Math.max(1, Math.floor((l.length - 1) / 2)), Math.max(kasabalilar().length ? 2 : 1, baslangicSay(l.length, st) + (l.length > 9 ? Math.floor((st.yer || 0) / 3) : 0))); i > 0 && kalan.length; i--) { const k = rastgele(kalan); z.push(k); st.zombi[k] = 1; st.zamani[k] = 0; kalan.splice(kalan.indexOf(k), 1); }
        st.basladi = true; return z;
    }
    function bitir(st) {
        const l = atabilenler();
        st.finalAdlar = l.map((s) => ilkAd(s.ad)); st.kazandi = kazandi(zombiSay(st), kalabalik().length); st.faz = 'son'; st.olay = null;
        if (st.kazandi) { const y = (st.yer || 0) + 1; if (y >= YERLER.length) yerYaz(0, (st.yt || 1) + 1); else yerYaz(y, st.yt || 1); }
        l.forEach((s) => { const sp = typeof turnuvaDB !== 'undefined' && turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; if (!sp) return; const o = typeof rfxOyunStat === 'function' ? rfxOyunStat(sp) : (sp.oyun = sp.oyun || {}); o.zombi = o.zombi || {}; o.zombi.oyun = (o.zombi.oyun || 0) + 1; if (st.kazandi) o.zombi.kurtulus = (o.zombi.kurtulus || 0) + 1; sp.lastModified = Date.now(); });
        try { if (typeof oyVeriKaydet === 'function') oyVeriKaydet(); } catch (e) { }
    }

    /* ---- ses ---- */
    let AC = null;
    const sesAcik = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1'; } catch (e) { return true; } };
    function ton(f, sure, gec, tip, gur) { if (!sesAcik()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + (gec || 0); o.type = tip || 'square'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(gur || 0.07, t); g.gain.exponentialRampToValueAtTime(0.001, t + sure); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + sure); } catch (e) { } }
    function gurultu(sure, gur, gec, f, tip) { if (!sesAcik()) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const n = Math.floor(AC.sampleRate * sure), b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const k = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); k.buffer = b; fl.type = tip || 'lowpass'; fl.frequency.value = f || 800; g.gain.value = gur || .2; k.connect(fl); fl.connect(g); g.connect(AC.destination); k.start(AC.currentTime + (gec || 0)); } catch (e) { } }
    // v405 sesler: katmanlı (iki testere + formant süzgeci + titreşim), zarf ile yumuşak. Hepsi sesAcik() ve try/catch altında.
    function ac() { if (!sesAcik()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function zarf(g, t, atak, tut, birak, gur) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gur, t + atak); g.gain.setValueAtTime(gur, t + atak + tut); g.gain.exponentialRampToValueAtTime(0.0001, t + atak + tut + birak); }
    function gurBuf(a, sure) { const n = Math.floor(a.sampleRate * sure), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = a.createBufferSource(); s.buffer = b; return s; }
    // Hırıltı: alçak iki testere, titreşim, iki formant; her seferinde biraz farklı
    function hirilti(gur, gec) {
        const a = ac(); if (!a) return; try {
            const t = a.currentTime + (gec || 0), b = 66 + Math.random() * 30, sure = .9 + Math.random() * .5, o = a.createOscillator(), o2 = a.createOscillator(), f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain(), mx = a.createGain();
            o.type = 'sawtooth'; o2.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * .7, t + sure); o2.frequency.setValueAtTime(b * 1.51, t); o2.frequency.linearRampToValueAtTime(b * 1.02, t + sure);
            lfo.frequency.value = 10 + Math.random() * 7; lg.gain.value = b * .18; lfo.connect(lg); lg.connect(o.frequency); lg.connect(o2.frequency);
            f1.type = 'bandpass'; f1.frequency.setValueAtTime(620, t); f1.frequency.linearRampToValueAtTime(380, t + sure); f1.Q.value = 4; f2.type = 'bandpass'; f2.frequency.value = 1100; f2.Q.value = 6; mx.gain.value = .6;
            o.connect(f1); o2.connect(f1); o.connect(f2); f1.connect(g); f2.connect(mx); mx.connect(g);
            const n = gurBuf(a, sure + .2), nf = a.createBiquadFilter(), ng = a.createGain(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 1.2; ng.gain.value = .25; n.connect(nf); nf.connect(ng); ng.connect(g);
            g.connect(a.destination); zarf(g, t, .08, sure * .6, sure * .4, gur || .3); [o, o2, lfo].forEach((x) => { x.start(t); x.stop(t + sure + .2); }); n.start(t); n.stop(t + sure + .2);
        } catch (e) { }
    }
    function cinlama(notalar, gec, gur) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0); notalar.forEach((f, i) => { const o = a.createOscillator(), o2 = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o2.type = 'sine'; o.frequency.value = f; o2.frequency.value = f * 2.01; o.connect(g); o2.connect(g); g.connect(a.destination); zarf(g, t + i * .07, .005, .05, .9, gur || .15); o.start(t + i * .07); o2.start(t + i * .07); o.stop(t + i * .07 + 1.1); o2.stop(t + i * .07 + 1.1); }); const n = gurBuf(a, .8), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = 'highpass'; fl.frequency.value = 6000; n.connect(fl); fl.connect(g); g.connect(a.destination); zarf(g, t, .02, .2, .5, .1); n.start(t); } catch (e) { } }
    function davul(gec, gur) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(40, t + .3); o.connect(g); g.connect(a.destination); zarf(g, t, .004, .04, .35, gur || .8); o.start(t); o.stop(t + .45); } catch (e) { } }
    function akor(liste, gec, uzun) { const a = ac(); if (!a) return; try { const t0 = a.currentTime + (gec || 0); liste.forEach(([f, d], j) => { [1, 1.5, 2].forEach((m) => { const o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = m === 1 ? 'sawtooth' : 'triangle'; o.frequency.value = f * m; fl.type = 'lowpass'; fl.frequency.value = 2400; o.connect(fl); fl.connect(g); g.connect(a.destination); const son = j === liste.length - 1; zarf(g, t0 + d, .02, son ? (uzun || .9) : .12, .5, m === 1 ? .08 : .045); o.start(t0 + d); o.stop(t0 + d + 2.2); }); }); } catch (e) { } }
    // Kayıtlı sesler (Gemini "Fenrir", scripts/hareket-ses-gemini.mjs zombi): /ses/zombi/<anahtar>.mp3
    const SES_V = 1, SOZ_SES = /*SOZ*/{
        "kural": "Zombi salgını! Bazı arkadaşlarımız zombi oldu. İyi atış panzehirdir, bir arkadaşını kurtarır. Hadi, hep birlikte şehri kurtaralım!",
        "basla": "Zombiler geliyor! Yaylar hazır!",
        "ozel": "Özel atış! Hazır mısın?",
        "bomba": "Işık bombası geliyor!",
        "kosucu": "Dikkat, koşucu zombi! Hep birlikte durdurun!",
        "sisko": "Şişko zombi geldi! Patlatın onu!",
        "zirhli": "Zırhlı zombi! Panzehir okları zırhı kırar!",
        "bas": "Baş zombi barikata vardı!",
        "kazandi": "Başardınız! Güneş doğuyor, herkes kurtuldu!",
        "kaybetti": "Barikat yıkıldı! Ama bu iş bitmedi. Rövanşa hazır mısınız?",
        "sehir": "İnanılmaz! Zombi Kralı yenildi, bütün şehir kurtuldu!"
    }/*SOZ_SON*/;
    let _sesEl = null;
    function soyle(k) { if (!sesAcik() || !SOZ_SES[k] || !ic('sesAd')) return; try { if (_sesEl) _sesEl.pause(); _sesEl = new Audio('/ses/zombi/' + k + '.mp3?v=' + SES_V); const p = _sesEl.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }
    function sesKes() { try { if (_sesEl) _sesEl.pause(); } catch (e) { } }
    const SES = {
        ok: () => { gurultu(.22, .1, 0, 2400, 'bandpass'); ton(660, .12, 0, 'sine', .04); },
        kurtar: () => cinlama([784, 988, 1175, 1568, 1976]),
        atla: () => { hirilti(.28); gurultu(.16, .14, .1, 900); },
        isir: () => { davul(0, .9); gurultu(.22, .3, 0, 2200, 'highpass'); hirilti(.3, .12); },
        kacti: () => ton(220, .14, 0, 'triangle', .05),
        boom: () => { gurultu(1.2, .5, 0, 500); davul(0, 1); davul(.25, .7); },
        ozel: () => { const a = ac(); if (!a) return; try { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'square'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(880, t + .5); o.connect(g); g.connect(a.destination); zarf(g, t, .01, .4, .2, .08); o.start(t); o.stop(t + .7); } catch (e) { } [.7, .88, 1.06].forEach((d) => davul(d, .9)); },
        ciglik: () => { const a = ac(); if (!a) return; try { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(), fl = a.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(480, t); o.frequency.exponentialRampToValueAtTime(1500, t + .22); o.frequency.exponentialRampToValueAtTime(850, t + .75); fl.type = 'bandpass'; fl.frequency.value = 1500; fl.Q.value = 2.5; o.connect(fl); fl.connect(g); g.connect(a.destination); zarf(g, t, .02, .4, .4, .1); o.start(t); o.stop(t + .95); } catch (e) { } gurultu(.5, .1, 0, 3200, 'bandpass'); },
        saril: () => { ton(392, .12, 0, 'triangle', .06); ton(523, .14, .1, 'triangle', .06); ton(784, .22, .22, 'sine', .05); },
        zafer: () => { akor([[523, 0], [659, .18], [784, .36], [1047, .6]]); cinlama([1568, 2093, 2637], 1.2, .08); },
        kral: () => { hirilti(.45); hirilti(.35, .25); davul(.1, .9); ton(70, .9, .05, 'sawtooth', .07); },
        ay: () => { ton(520, .12, 0, 'square', .05); ton(1040, .3, .1, 'sine', .06); ton(300, .25, .3, 'triangle', .05); },
        yenilgi: () => { SES.boom(); [220, 185, 147, 110].forEach((f, i) => ton(f, .34, .3 + i * .2, 'sawtooth', .07)); hirilti(.35, .7); hirilti(.3, 1.3); }
    };
    // Arka plan: rüzgâr + uzaktan helikopter pervanesi. Yalnızca oyun ekranı açıkken (dongu) çalar, çıkınca/gizlenince durur.
    let _ortamSes = null;
    function ortamBaslat() {
        if (_ortamSes || !ic('ortam')) return; const a = ac(); if (!a || a.state !== 'running') return;
        try {
            const t = a.currentTime, ana = a.createGain(); ana.gain.setValueAtTime(0.0001, t); ana.gain.exponentialRampToValueAtTime(1, t + 2); ana.connect(a.destination);
            const n = gurBuf(a, 4); n.loop = true; const nf = a.createBiquadFilter(), ng = a.createGain(), lfo = a.createOscillator(), lg = a.createGain(); nf.type = 'bandpass'; nf.frequency.value = 450; nf.Q.value = .8; lfo.frequency.value = .13; lg.gain.value = 260; lfo.connect(lg); lg.connect(nf.frequency); ng.gain.value = .035; n.connect(nf); nf.connect(ng); ng.connect(ana);
            const p = gurBuf(a, 4); p.loop = true; const pf = a.createBiquadFilter(), pg = a.createGain(), pl = a.createOscillator(), plg = a.createGain(); pf.type = 'lowpass'; pf.frequency.value = 180; pg.gain.value = 0; pl.type = 'square'; pl.frequency.value = 7.5; plg.gain.value = .045; pl.connect(plg); plg.connect(pg.gain); p.connect(pf); pf.connect(pg); pg.connect(ana);
            [n, lfo, p, pl].forEach((x) => x.start(t)); _ortamSes = { ana, kaynak: [n, lfo, p, pl] };
        } catch (e) { _ortamSes = null; }
    }
    function ortamDur() { const o = _ortamSes; if (!o) return; _ortamSes = null; try { const t = AC.currentTime; o.ana.gain.cancelScheduledValues(t); o.ana.gain.setValueAtTime(o.ana.gain.value || .5, t); o.ana.gain.exponentialRampToValueAtTime(0.0001, t + .6); o.kaynak.forEach((x) => { try { x.stop(t + .7); } catch (e) { } }); } catch (e) { } }
    // gizli sekmede requestAnimationFrame durur, dongu çalışmaz: arka plan sesi burada kesilir
    document.addEventListener('visibilitychange', () => { if (document.hidden) { ortamDur(); sesKes(); } });

    /* ---- çizim: kalabalık bir kez kurulur, sınıflar ve konumlar değişir (animasyon ve performans için) ---- */
    const panel = () => $('km-oyun-panel-zombi');
    /* piksel karakter (26x36, iki kare). Sağlam çocuğun elinde yay; zombi olunca tişört rengi solgun kalır, çocuk kim olduğunu kaybetmez. */
    const SAC = ['#2B1B12', '#5A3417', '#8A5A2B', '#C99A4B', '#1C1C24', '#6E2F1E'], TEN = ['#F2C79A', '#E6B98C', '#D9A578', '#F5D0A9'];
    const karma = (k) => { let h = 0; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0; return h; };
    const hexMi = (h) => /^#[0-9a-f]{6}$/i.test(String(h));
    const koyu = (h, k) => { const n = parseInt(h.slice(1), 16); return 'rgb(' + Math.min(255, ((n >> 16) & 255) * k | 0) + ',' + Math.min(255, ((n >> 8) & 255) * k | 0) + ',' + Math.min(255, (n & 255) * k | 0) + ')'; };
    const solgun = (h) => { const n = parseInt(h.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, o = (r + g + b) / 3; return 'rgb(' + ((r * .55 + o * .45) * .72 | 0) + ',' + ((g * .55 + o * .45) * .72 | 0) + ',' + ((b * .55 + o * .45) * .72 | 0) + ')'; };
    function kareSaglam(c, ox, a, o) {
        const p = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(ox + x, y, w, h); }, y0 = a ? 0 : 1, g = o.g, g2 = koyu(g, .72), ten = o.ten, t2 = koyu(ten, .82), s = o.sac;
        p(8, 25, 4, 8, '#26324A'); p(14, 25, 4, 8, '#26324A'); p(16, 25, 2, 8, '#1B2438'); p(7, 33, 5, 2, '#14141C'); p(14, 33, 5, 2, '#14141C');
        p(7, 14 + y0, 12, 11, g); p(16, 14 + y0, 3, 11, g2); p(7, 22 + y0, 12, 1, '#3A2A18'); p(19, 15 + y0, 3, 8, g); p(19, 23 + y0, 3, 2, ten); p(4, 15 + y0, 3, 8, g); p(4, 23 + y0, 3, 2, ten);
        for (let i = 0; i < 6; i++) p(8 + i, 15 + y0 + i, 1, 1, '#7A5230'); // sadak kayışı
        p(22, 5 + y0, 1, 2, '#8A5A2B'); p(23, 7 + y0, 1, 4, '#8A5A2B'); p(24, 11 + y0, 1, 10, '#7A5230'); p(23, 21 + y0, 1, 4, '#8A5A2B'); p(22, 25 + y0, 1, 2, '#8A5A2B'); p(22, 7 + y0, 1, 18, '#DFE6EA'); // yay
        p(8, 3 + y0, 10, 11, ten); p(16, 3 + y0, 2, 11, t2); p(10, 8 + y0, 2, 2, '#141018'); p(14, 8 + y0, 2, 2, '#141018'); p(11, 11 + y0, 4, 1, '#6B3B2A');
        if (o.stil === 0) { p(7, 1 + y0, 12, 4, s); p(7, 5 + y0, 2, 3, s); }
        else if (o.stil === 1) { p(7, 1 + y0, 12, 4, s); p(6, 4 + y0, 3, 12, s); p(17, 4 + y0, 3, 12, s); }
        else if (o.stil === 2) { p(7, 2 + y0, 12, 3, s); p(8, y0, 2, 2, s); p(12, y0, 2, 2, s); p(16, y0, 2, 2, s); }
        else if (o.stil === 3) { p(7, 1 + y0, 12, 4, s); p(18, 3 + y0, 3, 3, s); p(20, 5 + y0, 2, 8, s); }
        else if (o.stil === 4) { p(6, y0, 14, 5, s); p(5, 3 + y0, 3, 5, s); p(18, 3 + y0, 3, 5, s); }
        else { p(7, 1 + y0, 12, 3, s); p(17, 3 + y0, 2, 4, s); }
    }
    function kareZombi(c, ox, a, o) {
        const p = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(ox + x, y, w, h); }, sil = (x, y, w, h) => c.clearRect(ox + x, y, w, h), t = '#7FBF4A', t2 = '#5D9436', hx = 7 + a;
        p(8, 26, 4, 7, '#2A332E'); p(15, 27, 4, 6, '#2A332E'); p(7, 33, 5, 2, '#101410'); p(15, 33, 5, 2, '#101410'); sil(9, 30, 2, 2);
        p(7, 15, 12, 12, o.solgun); p(16, 15, 3, 12, 'rgba(0,0,0,.35)'); p(9, 18, 3, 3, t2); sil(7, 25, 3, 2); sil(14, 24, 3, 3); p(11, 26, 2, 1, '#2A332E');
        p(0, 15 + a, 8, 3, t); p(0, 15 + a, 2, 3, t2); p(0, 20 - a, 8, 3, t2); p(0, 20 - a, 2, 3, '#47752A');
        p(hx, 3, 11, 11, t); p(hx + 8, 3, 3, 11, t2); p(hx + 1, 6, 2, 3, t2);
        p(hx, 1, 11, 3, '#3D5A22'); p(hx, 4, 2, 3, '#3D5A22'); p(hx + 4, 0, 2, 1, '#3D5A22'); p(hx + 8, 0, 2, 1, '#3D5A22');
        // v425 komik-korkunç: biri kocaman biri küçük şaşı göz, çatık kaş, bandaj, sivri dişli ağız, uzun salya
        p(hx, 2, 11, 1, '#EDE6C8'); p(hx + 2, 1, 1, 1, '#EDE6C8'); p(hx + 7, 3, 1, 1, '#C9A0A0');
        p(hx, 5, 6, 6, '#FFF6C8'); p(hx + 1, 4, 4, 1, '#FFF6C8'); p(hx + 1 + a, 7, 3, 3, '#141018'); p(hx + 2 + a, 8, 1, 1, '#FF3B30');
        p(hx + 7, 6, 3, 3, '#FFF6C8'); p(hx + 8, 7 - a, 1, 1, '#141018'); p(hx + 6, 5, 4, 1, '#2F4A1A');
        p(hx + 2, 11, 8, 3, '#1A0A0A'); p(hx + 2, 11, 1, 2, '#EDE6C8'); p(hx + 4, 11, 1, 1, '#EDE6C8'); p(hx + 6, 11, 1, 2, '#EDE6C8'); p(hx + 8, 11, 1, 1, '#EDE6C8'); p(hx + 3, 13, 1, 1, '#EDE6C8'); p(hx + 7, 13, 1, 1, '#EDE6C8'); p(hx + 5, 12, 1, 1, '#E86A8A');
        p(hx + 6, 14, 1, 2 + a, '#9BEA5A'); p(hx + 6, 16 + a, 1, 1, '#C8FF8E');
    }
    // Zombi Kralı (2 kare, 32x40): yamuk taç, kırmızı pelerin, göbek, kocaman şaşı göz, sivri diş, salya
    function kareKral(c, ox, a) {
        const p = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(ox + x, y, w, h); }, t = '#7FBF4A', t2 = '#5D9436';
        p(4, 14, 24, 20, '#8A1020'); p(4, 14, 3, 22, '#5E0A15'); p(25, 14, 3, 22, '#5E0A15'); // pelerin
        p(9, 32, 5, 6 - a, '#2A332E'); p(18, 32 + a, 5, 6 - a, '#2A332E'); p(8, 37, 7, 3, '#101410'); p(17, 37, 7, 3, '#101410');
        p(8, 16, 16, 17, '#5B2A6B'); p(10, 20, 12, 11, '#6E3A80'); p(12, 23, 8, 6, '#7F4C92'); p(8, 28, 16, 2, '#F5C542'); // göbekli kaftan + kemer
        p(1, 17 + a, 7, 4, t); p(24, 18 - a, 7, 4, t2); p(0, 17 + a, 2, 4, t2); p(30, 18 - a, 2, 4, '#47752A');
        p(9, 3, 14, 13, t); p(19, 3, 4, 13, t2); p(10, 15, 12, 2, t2);
        p(10, 0, 12, 3, '#F5C542'); p(10, -1 + 1, 2, 1, '#F5C542'); p(14, 0, 2, 1, '#FFE27A'); p(19, 1, 3, 1, '#C99A1E'); p(13, 1, 2, 1, '#E8433B'); p(21, 0, 2, 2, '#F5C542'); // yamuk taç
        p(10, 5, 7, 6, '#FFF6C8'); p(12 + a, 7, 3, 3, '#141018'); p(13 + a, 8, 1, 1, '#FF3B30'); p(18, 6, 4, 4, '#FFF6C8'); p(19, 7 + a, 2, 2, '#141018'); p(9, 4, 6, 1, '#2F4A1A'); p(18, 5, 5, 1, '#2F4A1A');
        p(11, 12, 10, 3, '#1A0A0A'); p(11, 12, 1, 2, '#EDE6C8'); p(14, 12, 1, 2, '#EDE6C8'); p(17, 12, 1, 2, '#EDE6C8'); p(20, 12, 1, 2, '#EDE6C8'); p(15, 15, 1, 3 + a, '#9BEA5A');
    }
    let _kralSpr = null;
    function kralSpr() { if (_kralSpr) return _kralSpr; const cv = document.createElement('canvas'); cv.width = 64; cv.height = 40; const c = cv.getContext('2d'); kareKral(c, 0, 0); kareKral(c, 32, 1); _kralSpr = cv.toDataURL('image/png'); return _kralSpr; }
    const _spr = new Map();
    function spriteOf(k, r) {
        const an = k + '|' + r; if (_spr.has(an)) return _spr.get(an);
        const h = karma(k), g = hexMi(r) ? r : '#3B82F6', o = { g, solgun: solgun(g), ten: TEN[h % TEN.length], sac: SAC[(h >> 3) % SAC.length], stil: (h >> 6) % 6 };
        { const i = k.indexOf('|'), c = i > 0 ? dagCins(k.slice(0, i), k.slice(i + 1)) : 'x'; if (c !== 'x') { const l = c === 'K' ? [1, 3] : [0, 2, 4, 5]; o.stil = l[(h >> 6) % l.length]; } } // v641: örgü ve at kuyruğu yalnız kızlarda
        const yap = (f) => { const cv = document.createElement('canvas'); cv.width = 52; cv.height = 36; const c = cv.getContext('2d'); f(c, 0, 0, o); f(c, 26, 1, o); return cv.toDataURL('image/png'); };
        const s = { n: yap(kareSaglam), z: yap(kareZombi) }; _spr.set(an, s); return s;
    }
    function kisiHtml(k, r) { const s = spriteOf(k, r); return '<span class="zb-svg" aria-hidden="true"><i class="zb-spr n" style="background-image:url(' + s.n + ')"></i><i class="zb-spr z" style="background-image:url(' + s.z + ')"></i></span>'; }

    /* sahne: gece sokağı. Zemin barikat çizgisine göre bir kez çizilir; ateş, ışık, sis ayrı tuvalde. */
    function tohum(n) { let a = n >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    let _sah = { w: 0, h: 0, bar: 0, ufuk: 0, anahtar: '' }, _raf = 0, _son = 0, _gok = null, _finalOynuyor = false, _fx = [], _okEf = [], _ortam = 0, _npc = [];
    function tuvalBoyut(cv, w, h) { const d = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(w * d); cv.height = Math.round(h * d); const c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return c; }
    /* v405 "Çatıda Kurtarma": gece göğü + şehir silüeti (antenlerde kırmızı ışık), çatı kenarı (bar) ve merdiven uçları, aşağıda beton çatı + helipad. */
    function zeminCiz(w, h, bar) {
        const cv = $('zb-zemin'); if (!cv) return; const c = tuvalBoyut(cv, w, h), o = Math.max(.55, h / 620), t = bar;
        _sah.ufuk = t; _sah.anten = [];
        const g = c.createLinearGradient(0, 0, 0, t); g.addColorStop(0, '#050A18'); g.addColorStop(.55, '#0F1D3D'); g.addColorStop(1, '#22305A'); c.fillStyle = g; c.fillRect(0, 0, w, t + 2);
        let r = tohum(4); for (let i = 0; i < 110; i++) { c.fillStyle = 'rgba(255,255,255,' + (.2 + r() * .6) + ')'; c.fillRect(r() * w, r() * t * .55, 2, 2); }
        // ince ay
        const ax = w * .12, ay = Math.max(22, t * .2), ar = Math.max(12, 20 * o); c.fillStyle = 'rgba(220,230,255,.08)'; c.beginPath(); c.arc(ax, ay, ar * 2.4, 0, 7); c.fill(); c.fillStyle = '#E8EEFF'; c.beginPath(); c.arc(ax, ay, ar, 0, 7); c.fill(); c.fillStyle = '#0B1530'; c.beginPath(); c.arc(ax + ar * .45, ay - ar * .2, ar * .92, 0, 7); c.fill();
        // uzak bloklar
        r = tohum(11); for (let x = -20; x < w;) { const gn = (60 + r() * 70) * o, y = Math.min(t * .62, (50 + r() * 90) * o); c.fillStyle = '#111C36'; c.fillRect(x, t - y, gn, y + 2); x += gn + r() * 10; }
        // yakın bloklar, pencereler, antenler
        r = tohum(23); for (let x = -30; x < w;) {
            const gn = (70 + r() * 90) * o, y = Math.min(t * .5, (30 + r() * 70) * o); c.fillStyle = '#0A1226'; c.fillRect(x, t - y, gn, y + 2);
            for (let wy = t - y + 7 * o; wy < t - 8 * o; wy += 14 * o) for (let a = x + 6 * o; a < x + gn - 9 * o; a += 13 * o) { const q = r(); c.fillStyle = q > .88 ? (q > .97 ? '#FFC870' : '#E8D9A0') : 'rgba(0,0,0,.3)'; c.fillRect(a, wy, 5 * o, 7 * o); }
            if (r() > .55) { const axn = x + gn * (.3 + r() * .4), ah = (14 + r() * 22) * o; c.fillStyle = '#26314F'; c.fillRect(axn - 1, t - y - ah, 2, ah); _sah.anten.push([axn, t - y - ah, r() * 6]); }
            x += gn + r() * 8;
        }
        // merdiven uçları: zombiler buradan tırmanır
        [.06, .3, .7, .94].forEach((f) => { const lx = w * f, lw = 26 * o, lh = Math.min(t * .32, 64 * o); c.fillStyle = '#6F7684'; c.fillRect(lx - lw / 2, t - lh, 4 * o, lh); c.fillRect(lx + lw / 2 - 4 * o, t - lh, 4 * o, lh); for (let yy = t - lh + 6 * o; yy < t; yy += 12 * o) c.fillRect(lx - lw / 2, yy, lw, 3 * o); c.beginPath(); c.strokeStyle = '#6F7684'; c.lineWidth = 4 * o; c.arc(lx - lw / 2 + 2 * o, t - lh, 9 * o, Math.PI, 0); c.stroke(); });
        // çatı
        const cat = c.createLinearGradient(0, bar, 0, h); cat.addColorStop(0, '#3D434F'); cat.addColorStop(1, '#1E222A'); c.fillStyle = cat; c.fillRect(0, bar, w, h - bar);
        c.strokeStyle = 'rgba(0,0,0,.22)'; c.lineWidth = 1; for (let x = 0; x < w; x += 60 * o) { c.beginPath(); c.moveTo(x, bar); c.lineTo(x, h); c.stroke(); } for (let y = bar + 40 * o; y < h; y += 46 * o) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
        // havalandırma kutuları
        [[.04, .3], [.9, .55]].forEach(([fx, fy]) => { const bx = w * fx, by = bar + (h - bar) * fy, bw = 46 * o, bh = 30 * o; c.fillStyle = '#4C5260'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#2B303A'; for (let i = 0; i < 4; i++) c.fillRect(bx + 5 * o, by + 5 * o + i * 6 * o, bw - 10 * o, 2 * o); });
        // helipad
        const hx = w * .5, hy = bar + (h - bar) * .58, hr = Math.min((h - bar) * .4, w * .17); _sah.pad = [hx, hy, hr];
        c.strokeStyle = 'rgba(255,210,58,.75)'; c.lineWidth = Math.max(4, hr * .07); c.beginPath(); c.ellipse(hx, hy, hr, hr * .62, 0, 0, 7); c.stroke();
        c.fillStyle = 'rgba(255,210,58,.7)'; const hw = hr * .5, hh = hr * .6, kal = Math.max(5, hr * .13); c.fillRect(hx - hw / 2, hy - hh / 2 * .62 * 1.6, kal, hh); c.fillRect(hx + hw / 2 - kal, hy - hh / 2 * .62 * 1.6, kal, hh); c.fillRect(hx - hw / 2, hy - kal / 2 - hh * .02, hw, kal);
    }
    function barikatCiz(w, y, yuk) {
        // Çatı kenarı (korkuluk): beton kenar + sarı-siyah uyarı şeridi. id 'zb-barikat' (testler ve yıkılma animasyonu) korunur.
        const cv = $('zb-barikat'); if (!cv) return; const kp = $('zb-kalabalik'), sa = document.querySelector('.zb-sahne'); if (!kp || !sa) return; const rk = kp.getBoundingClientRect(), rs = sa.getBoundingClientRect();
        cv.style.left = (rs.left - rk.left) + 'px'; cv.style.top = y + 'px'; cv.style.width = w + 'px'; cv.style.height = (yuk + 4) + 'px';
        const c = tuvalBoyut(cv, w, yuk + 4), s = yuk * .38;
        c.clearRect(0, 0, w, yuk + 4);
        c.fillStyle = '#6A707C'; c.fillRect(0, 0, w, yuk); c.fillStyle = '#878D99'; c.fillRect(0, 0, w, Math.max(3, yuk * .14));
        c.save(); c.beginPath(); c.rect(0, yuk * .3, w, s); c.clip(); for (let x = -s * 2; x < w + s * 2; x += s * 2) { c.fillStyle = '#FFD23A'; c.beginPath(); c.moveTo(x, yuk * .3 + s); c.lineTo(x + s, yuk * .3); c.lineTo(x + s * 2, yuk * .3); c.lineTo(x + s, yuk * .3 + s); c.fill(); } c.restore();
        c.fillStyle = 'rgba(0,0,0,.25)'; for (let x = 0; x < w; x += 90) c.fillRect(x, 0, 2, yuk);
        c.fillStyle = 'rgba(0,0,0,.5)'; c.fillRect(0, yuk, w, 4);
    }
    // Helikopter (piksel). x,y gövde merkezi; ölçek o; pervane açısı t
    function heliCiz(c, x, y, o, t) {
        const p = (dx, dy, ww, hh, f) => { c.fillStyle = f; c.fillRect(x + dx * o, y + dy * o, ww * o, hh * o); };
        p(-30, -10, 44, 22, '#2E3A4E'); p(-26, -8, 18, 12, '#9FD8FF'); p(-24, -6, 6, 4, '#E6F6FF'); p(14, -4, 40, 6, '#2E3A4E'); p(50, -12, 6, 14, '#2E3A4E'); p(-24, 14, 40, 3, '#1C2433'); p(-20, 12, 3, 4, '#1C2433'); p(8, 12, 3, 4, '#1C2433'); p(-2, -15, 6, 5, '#1C2433');
        const pw = 54 * Math.abs(Math.cos(t * 22)) + 8; c.fillStyle = 'rgba(200,215,235,.75)'; c.fillRect(x + (1 - pw / 2) * o, y - 17 * o, pw * o, 2.5 * o);
        const kw = 10 * Math.abs(Math.sin(t * 25)) + 2; c.fillRect(x + (53 - kw / 2) * o, y - 6 * o, kw * o, 2 * o);
        if (Math.floor(t * 2) % 2) { c.fillStyle = '#FF3B3B'; c.fillRect(x + 54 * o, y - 14 * o, 3 * o, 3 * o); } else { c.fillStyle = '#7CFF8A'; c.fillRect(x - 31 * o, y - 2 * o, 3 * o, 3 * o); }
    }
    function canliCiz(ms) {
        const cv = $('zb-canli'); if (!cv || !_sah.w) return; const { w, h, bar, ufuk } = _sah, c = cv.getContext('2d'), t = ms / 1000, o = Math.max(.55, h / 620);
        c.clearRect(0, 0, w, h);
        if (_gok) {
            const p = azHareket() || !_gok.t0 ? 1 : Math.min(1, (ms - _gok.t0) / 1900);
            c.save(); c.beginPath(); c.rect(0, 0, w, ufuk); c.clip();
            const g = c.createLinearGradient(0, 0, 0, ufuk);
            if (_gok.tip === 'safak') {
                g.addColorStop(0, 'rgba(120,170,220,' + (.75 * p) + ')'); g.addColorStop(.6, 'rgba(255,170,90,' + (.8 * p) + ')'); g.addColorStop(1, 'rgba(255,214,140,' + (.9 * p) + ')'); c.fillStyle = g; c.fillRect(0, 0, w, ufuk);
                const r = 44 * o, sx = w * .8, sy = ufuk + r - p * (ufuk * .62 + r), ps = Math.max(3, r / 7); for (let i = 3; i > 0; i--) { c.fillStyle = 'rgba(255,226,140,' + (.12 * i) + ')'; c.beginPath(); c.arc(sx, sy, r + i * 18 * o, 0, 7); c.fill(); }
                c.fillStyle = '#FFE08A'; for (let x = -7; x <= 7; x++) for (let y = -7; y <= 7; y++) if (x * x + y * y <= 50) c.fillRect(sx + x * ps, sy + y * ps, ps + .5, ps + .5);
            } else {
                g.addColorStop(0, 'rgba(60,8,12,' + (.8 * p) + ')'); g.addColorStop(1, 'rgba(190,40,24,' + (.7 * p) + ')'); c.fillStyle = g; c.fillRect(0, 0, w, ufuk);
                for (let i = 0; i < 16; i++) { const u = (t * .12 + i * .13) % 1, sz = (18 + u * 40) * o; c.fillStyle = 'rgba(14,10,12,' + (.55 * (1 - u) * p) + ')'; c.fillRect(w * (.1 + (i % 8) * .12) + Math.sin(t + i) * 12 - sz / 2, ufuk - u * ufuk - sz / 2, sz, sz); }
            }
            c.restore();
        }
        // anten ışıkları
        (_sah.anten || []).forEach(([x, y, f]) => { if (Math.sin(t * 2.2 + f) > .2) { c.fillStyle = 'rgba(255,60,60,.25)'; c.beginPath(); c.arc(x, y, 7 * o, 0, 7); c.fill(); c.fillStyle = '#FF4D4D'; c.fillRect(x - 2, y - 2, 4, 4); } });
        // helikopter: gökte süzülür, ışığı çatıyı tarar; kazanınca helipada iner
        const pad = _sah.pad || [w * .5, bar + (h - bar) * .58, 60], ho = Math.max(.7, Math.min(1.6, w / 700));
        // sağ üstte "SIRADA" paneli, sol üstte sayaç var: helikopter ortanın solunda, ikisinin altında süzülür
        let hx = w * .3 + Math.sin(t * .35) * w * .08, hy = Math.max(110, ufuk * .42) + Math.sin(t * 1.3) * 5;
        if (_gok && _gok.tip === 'safak') { const p = azHareket() || !_gok.t0 ? 1 : Math.min(1, (ms - _gok.t0) / 2600), e = 1 - Math.pow(1 - p, 3); hx = hx + (pad[0] - hx) * e; hy = hy + (pad[1] - pad[2] * .5 - hy) * e; }
        if (!_gok) {
            const lx = w * .5 + Math.sin(t * .5) * w * .32, ly = bar + (h - bar) * .5, gen = 90 * o;
            const gr = c.createLinearGradient(hx, hy, lx, ly); gr.addColorStop(0, 'rgba(255,248,200,.22)'); gr.addColorStop(1, 'rgba(255,248,200,.05)'); c.fillStyle = gr;
            c.beginPath(); c.moveTo(hx - 4, hy + 10); c.lineTo(lx - gen, ly); c.lineTo(lx + gen, ly); c.lineTo(hx + 4, hy + 10); c.closePath(); c.fill();
            c.fillStyle = 'rgba(255,248,200,.07)'; c.beginPath(); c.ellipse(lx, ly, gen, gen * .35, 0, 0, 7); c.fill();
        }
        if (!_gok || _gok.tip === 'safak') heliCiz(c, hx, hy, ho, t);
        if (_gok && _gok.tip === 'safak') return;
        // kenarda sis
        for (let i = 0; i < 4; i++) { c.fillStyle = 'rgba(150,170,210,.05)'; c.fillRect(((i * 330 + t * (12 + i * 3)) % (w + 420)) - 420, bar - (30 + i * 14) * o, 420, Math.max(14, 24 * o)); }
    }
    // Efekt katmanı (kişilerin üstünde): parlayan ok, patlama parçacıkları
    function efektCiz(ms) {
        const cv = $('zb-efekt'); if (!cv) return; if (!_fx.length && !_okEf.length) { if (cv._dolu) { cv.getContext('2d').clearRect(0, 0, _sah.w, _sah.h); cv._dolu = false; } return; }
        const c = cv.getContext('2d'); c.clearRect(0, 0, _sah.w, _sah.h); cv._dolu = true;
        _okEf = _okEf.filter((a) => ms - a.t0 < a.sure + 120);
        _okEf.forEach((a) => {
            const p = Math.min(1, (ms - a.t0) / a.sure), x = a.x0 + (a.x1 - a.x0) * p, y = a.y0 + (a.y1 - a.y0) * p, b = Math.max(0, p - .45), xk = a.x0 + (a.x1 - a.x0) * b, yk = a.y0 + (a.y1 - a.y0) * b, aci = Math.atan2(a.y1 - a.y0, a.x1 - a.x0);
            c.lineCap = 'round'; c.strokeStyle = 'rgba(155,234,90,.35)'; c.lineWidth = 14; c.beginPath(); c.moveTo(xk, yk); c.lineTo(x, y); c.stroke(); c.strokeStyle = '#D8FFB0'; c.lineWidth = 5; c.stroke();
            c.save(); c.translate(x, y); c.rotate(aci); c.fillStyle = '#FFF6C0'; c.beginPath(); c.moveTo(14, 0); c.lineTo(-6, -8); c.lineTo(-6, 8); c.closePath(); c.fill(); c.restore();
        });
        _fx = _fx.filter((q) => ms - q.t0 < q.om);
        _fx.forEach((q) => { const u = (ms - q.t0) / q.om; q.x += q.vx; q.y += q.vy; q.vy += .32; c.globalAlpha = 1 - u; c.fillStyle = q.r; c.fillRect(q.x - q.s / 2, q.y - q.s / 2, q.s, q.s); }); c.globalAlpha = 1;
    }
    function patla(x, y, renkler, n) { if (azHareket()) return; const t0 = performance.now(); for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, h = 2 + Math.random() * 6; _fx.push({ x, y, vx: Math.cos(a) * h, vy: Math.sin(a) * h - 2, s: 4 + Math.random() * 8, r: renkler[i % renkler.length], t0, om: 450 + Math.random() * 450 }); } }
    function kisiMerkez(k) { const e = kisiEl(k), sa = document.querySelector('.zb-sahne'); if (!e || !sa) return null; const r = e.getBoundingClientRect(), rs = sa.getBoundingClientRect(); return { x: r.left - rs.left + r.width / 2, y: r.top - rs.top + r.height * .4 }; }
    function dongu(ms) {
        _raf = 0; const p = panel(); if (!p || !p.isConnected || !$('zb-canli') || (typeof _kmOyunAktifTema !== 'undefined' && _kmOyunAktifTema !== 'zombi')) { ortamDur(); return; }
        if (document.hidden || _gok || !$('zb-oyun') || !sesAcik() || !ic('ortam')) ortamDur(); else if (AC && AC.state === 'running') ortamBaslat();
        if (!document.hidden && ms - _son >= 33) {
            _son = ms; try { canliCiz(ms); efektCiz(ms); sakalak(ms); } catch (e) { }
            // zombiler ara sıra hırıldar (ses açıksa, kısık)
            if (ms > _ortam) { _ortam = ms + 8000 + Math.random() * 7000; try { if (AC && AC.state === 'running' && !_kilit && !_gok && $('zb-oyun') && zombiSay(durum()) > 0) hirilti(.1); } catch (e) { } }
        }
        _raf = requestAnimationFrame(dongu);
    }
    // Sahne ölçüsü değişince (ya da ilk açılışta) zemin yeniden çizilir
    function sahneOlc() {
        const sa = document.querySelector('.zb-sahne'); if (!sa) return null; const rs = sa.getBoundingClientRect(); if (!rs.width || !rs.height) return null;
        const kp = $('zb-kalabalik'), rk = kp ? kp.getBoundingClientRect() : null, bar = rk && rk.height ? Math.round(rk.top - rs.top + rk.height * BAR_ORAN) : Math.round(rs.height * .55), w = Math.round(rs.width), h = Math.round(rs.height), an = w + '|' + h + '|' + bar;
        if (_sah.anahtar !== an) { _sah = { w, h, bar, ufuk: 0, anahtar: an }; zeminCiz(w, h, bar); const cv = $('zb-canli'); if (cv) tuvalBoyut(cv, w, h); const ef = $('zb-efekt'); if (ef) tuvalBoyut(ef, w, h); if (azHareket()) canliCiz(performance.now()); }
        return _sah;
    }
    /* kalabalık: zombiler barikatın arkasında (sokakta), sağlamlar önünde. Çocuk ısırılınca barikatı geçer, kurtulunca geri koşar. */
    const BAR_ORAN = .5, AD_YUK = 19;
    // Verilen alana en büyük karakteri sığdıran sütun sayısı; karakterler azsa az satır
    function izgara(n, W, H, enFazla) {
        let en = { boy: 0, k: 1, s: 1 };
        for (let k = n; k >= 1; k--) { const s = Math.ceil(n / k), boy = Math.min(enFazla, W / k / .8, H / s - AD_YUK); if (boy > en.boy) en = { boy, k, s }; }
        return en;
    }
    function diz(el, W, y0, H, enFazla, zTaban) {
        if (!el.length) return; const g = izgara(el.length, W, Math.max(40, H), enFazla), sat = H / g.s, boy = Math.max(24, g.boy);
        el.forEach((b, i) => {
            const row = Math.floor(i / g.k), say = row < g.s - 1 ? g.k : el.length - g.k * (g.s - 1), o = i - row * g.k, cw = W / say, kw = Math.min(cw, boy * 1.25), y = y0 + sat * (row + 1) - boy - AD_YUK;
            b.style.left = Math.round(cw * (o + .5) - kw / 2) + 'px'; b.style.top = Math.round(y) + 'px'; b.style.width = Math.round(kw) + 'px'; b.style.height = Math.round(boy + AD_YUK) + 'px'; b.style.zIndex = zTaban + row; b.style.setProperty('--ad', Math.max(11, Math.min(15, boy * .2)) + 'px');
        });
    }
    function yerlesim(zombiler) {
        const kp = $('zb-kalabalik'); if (!kp) return; const r = kp.getBoundingClientRect(); if (!r.width || !r.height) return; const z = zombiler || durum().zombi, sa = sahneOlc();
        const bar = Math.round(r.height * BAR_ORAN), yuk = Math.max(24, Math.min(50, r.height * .1)), hepsi = Array.from(kp.querySelectorAll('.zb-kisi')), zo = hepsi.filter((b) => z[b.getAttribute('data-k')]), sg = hepsi.filter((b) => !z[b.getAttribute('data-k')]);
        diz(zo, r.width, 0, bar - 1, 112, 10);
        diz(sg, r.width, bar + yuk * .3, r.height - bar - yuk * .3, 140, 60);
        if (sa) barikatCiz(sa.w, bar, yuk);
    }
    const KASABA_RENK = ['#8A9BB0', '#A08C7A', '#7E9C8A', '#9A8AA8', '#B0A07A', '#7A8EA8', '#A87E7E'];
    const kurAnahtar = (st) => liste().map(kimlik).join('\u0001') + '|' + kasabalilar().length + '|' + st.tarih;
    function kalabalikKur() {
        const l = liste(), st = durum(), kp = $('zb-kalabalik'); if (!kp) return;
        kp.classList.remove('gecis');
        kp.innerHTML = '<canvas id="zb-barikat" aria-hidden="true"></canvas>' + l.map((s, i) => { const k = kimlik(s); return '<button type="button" class="zb-kisi" data-km-sporcu="' + i + '" data-k="' + esc(k) + '"><span class="zb-kafa">' + kisiHtml(k, renk(i)) + '<i class="zb-sira">SIRA</i></span><span class="zb-ad"><b class="zb-tik" aria-hidden="true"></b>' + esc(ilkAd(s.ad)) + '</span></button>'; }).join('')
            + kasabalilar().map((k, j) => '<button type="button" class="zb-kisi kasabali" tabindex="-1" data-k="' + k + '"><span class="zb-kafa">' + kisiHtml(k, KASABA_RENK[j % KASABA_RENK.length]) + '</span><span class="zb-ad">kasabalı</span></button>').join('');
        _kur = kurAnahtar(st);
        _sah.anahtar = '';
        requestAnimationFrame(() => requestAnimationFrame(() => { if (kp.isConnected && !azHareket()) kp.classList.add('gecis'); }));
    }
    function aktifIndeks() { return typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : -1; }
    function guncelle() {
        const kok = $('zb-icerik') || $('zb-uc'); if (!kok) return; const st = durum();
        if (st.faz === 'son' && (_finalOynuyor || _kilit)) return; // final sahnesi oynuyor, kabuk erken çağırsa da kesilmesin
        modSahne(st);
        if (D3 || $('zb-uc')) return guncelle3(st);
        if (st.faz === 'son') { if (!_gok) _gok = { tip: st.kazandi ? 'safak' : 'kizil', t0: 0 }; if (azHareket()) canliCiz(performance.now()); return sonCiz(st); }
        _gok = null;
        if (!$('zb-oyun')) oyunIskelet();
        if (kurAnahtar(st) !== _kur) kalabalikKur();
        if (!st.basladi && atabilenler().length) { const z = salginBaslat(st); kaydet(); if (z.length && !_kilit) acilis(z); }
        const ai = aktifIndeks(), n = atabilenler().length, nK = kalabalik().length;
        document.querySelectorAll('#zb-kalabalik .zb-kisi').forEach((b, i) => {
            const k = b.getAttribute('data-k'), z = !!st.zombi[k], at = (st.atan[k] || 0) >= turSay(), akt = i === ai;
            b.classList.toggle('zombi', z); b.classList.toggle('atti', at); b.classList.toggle('aktif', akt);
            const ad = b.querySelector('.zb-ad').textContent; b.setAttribute('aria-label', ad + (z ? ', zombi' : ', sağlam') + (at ? ', attı' : ''));
        });
        yerlesim();
        const zs = zombiSay(st), saglam = nK - zs, a = atanSay(st), akt = liste()[ai], tek = n === 1;
        const yaz = (id, v) => { const e = $(id); if (e && e.textContent !== String(v)) e.textContent = v; };
        yaz('zb-z', zs); yaz('zb-s', saglam); yaz('zb-at', tek ? 'Tur ' + Math.min(turSay(), ((st.atan[kimlik(atabilenler()[0])] || 0) + 1)) + ' / ' + turSay() : a + ' / ' + n + ' attı'); yaz('zb-kim', akt ? buyuk(ilkAd(akt.ad)) : '');
        const b = $('zb-bar'); if (b) b.style.width = (nK ? zs / nK * 100 : 0) + '%';
        const kb = $('zb-kral'); if (kb) { kb.hidden = !ic('kral'); if (ic('kral') && !_kilit) kralCiz((st.kral && st.kral.d) || 0, kralYol(nK)); }
        const mo = MODLAR[modOf(st)]; yaz('zb-kl', mo.ik + ' ' + buyuk(mo.ad) + ' · ' + modKural(st)); const mb = $('zb-mod-btn'); if (mb && mb.getAttribute('data-m') !== modOf(st)) { mb.setAttribute('data-m', modOf(st)); mb.innerHTML = mo.ik + ' Mod: ' + esc(mo.ad) + ' ▾' + (typeof yeniRozet === 'function' ? yeniRozet() : ''); }
        if (!_kilit) ozelKarar(st);
        const ozelSen = akt && ozelBu(st, kimlik(akt));
        if (akt) { const es = ozelSen ? 5 : esikOf(ortalama(akt)), h = $('zb-yan-hedef'); if (h) h.setAttribute('data-esik', es); yaz('zb-yan-ad', buyuk(ilkAd(akt.ad))); yaz('zb-yan-esik', ozelSen ? '⚡ Özel atış: maviye vursan yeter' : (st.zombi[kimlik(akt)] ? 'Kendini kurtar: ' : 'Panzehir: ') + (es >= 9 ? 'sarıya vur' : es >= 7 ? 'kırmızıya ya da sarıya vur' : 'maviye ya da içine vur')); }
        const bit = $('zb-bitir'); if (bit) bit.hidden = !(a > 0 && a < n && a >= Math.ceil(n / 2));
    }
    /* ---- v405 özel atış ---- */
    const OZEL = [['goz', '🙈', 'Şu an gözlerin kapalı atmalısın!'], ['uc', '⏱️', '3 saniyede bırak, nişan yok!'], ['heykel', '🗿', 'Heykel ol: 5 saniye tut, sonra bırak!'], ['sessiz', '🤫', 'Sessiz atış: herkes nefesini tutsun!'], ['sayar', '🎤', 'Sınıf geri sayar: 3, 2, 1, BIRAK!']];
    const OZEL_ARALIK = 5;
    let _ozelGosterilen = '';
    const ozelBu = (st, key) => !!(st.ozel && st.ozel.seri === st.seri && st.ozel.key === key);
    function ozelKarar(st) {
        if (st.faz !== 'oyun' || !st.basladi) return;
        const akt = liste()[aktifIndeks()]; if (!akt || !atabilenler().includes(akt)) return;
        const key = kimlik(akt); st.ozelOlan = st.ozelOlan || {};
        if (st.ozel && st.ozel.seri === st.seri) {
            if (st.ozel.key !== key && !st.ozelOlan[key]) { st.ozel.key = key; kaydet(); }
            if (st.ozel.key === key) ozelGoster(st, akt); return;
        }
        if (st.ozel) { st.ozel = null; kaydet(); }
        if (st.ozelKarar === st.seri) return;
        st.ozelKarar = st.seri;
        const acik = ic('ozel') ? OZEL.filter((o) => ic('ozel_' + o[0])) : [];
        if (st.seri % OZEL_ARALIK === OZEL_ARALIK - 1 && !st.ozelOlan[key] && acik.length) { st.ozel = { key, tip: rastgele(acik)[0], seri: st.seri }; kaydet(); ozelGoster(st, akt); }
        else kaydet();
    }
    function ozelGoster(st, akt) {
        const im = st.ozel.key + '|' + st.ozel.seri; if (_ozelGosterilen === im) return; _ozelGosterilen = im;
        const o = OZEL.find((x) => x[0] === st.ozel.tip) || OZEL[0], sa = document.querySelector('.zb-sahne'); if (!sa) return;
        ozelKapa(); const d = document.createElement('div'); d.id = 'zb-ozel'; if (D3) d.classList.add('uc'); d.className = 'zb-ozel'; d.setAttribute('role', 'alert');
        d.innerHTML = '<div class="zb-oz-ust">⚡ ÖZEL ATIŞ ⚡</div><div class="zb-oz-ik">' + o[1] + '</div><div class="zb-oz-ad">' + esc(buyuk(ilkAd(akt.ad))) + '</div><div class="zb-oz-gorev">' + esc(o[2]) + '</div><div class="zb-oz-kolay"><i></i>Maviye vursan panzehir!</div><div class="zb-oz-alt">Dokun, kapanır</div>';
        d.onclick = () => ozelKapa(); sa.appendChild(d);
        SES.ozel(); setTimeout(() => soyle('ozel'), 1200);
        sonra(() => ozelKapa(), 8000);
    }
    function ozelKapa() { const d = $('zb-ozel'); if (d) d.remove(); }
    /* ---- v411 modlar: seçici, sahne görünümü, rövanş ---- */
    function modKural(st) { const k = kuralOf(st), sar = dostMu(st) ? 'sarılma' : 'ısırık'; return (k.her > 1 ? '2 atışta bir ' + sar : 'Her atıştan sonra ' + sar) + (k.ek ? ', bazen ÇİFT' : ''); }
    function modSahne(st) { const sa = document.querySelector('.zb-sahne'); if (sa && sa.getAttribute('data-mod') !== modOf(st)) sa.setAttribute('data-mod', modOf(st)); }
    const MOD_SIRA = ['kolay', 'normal', 'zor', 'kabus'];
    function modOner(st) { const m = modOf(st); if (!st.kazandi) return m; if (m === 'korku') return 'kabus'; if (m === 'dost') return 'normal'; const i = MOD_SIRA.indexOf(m); return MOD_SIRA[Math.min(MOD_SIRA.length - 1, i + 1)]; }
    const modKart = (m, secili, ek) => { const o = MODLAR[m]; return '<button type="button" class="zb-ms-kart' + (secili ? ' secili' : '') + '" data-zbmod="' + m + '" data-g="' + m + '"><b><i>' + o.ik + '</i>' + esc(o.ad) + (ek || '') + '</b><span>' + esc(o.kisa) + '</span></button>'; };
    function modSec() {
        modKapa(); const kok = $('zb-oyun') || $('zb-uc'); if (!kok) return; const m = modOf(durum()), d = document.createElement('div'); d.id = 'zb-modsec'; d.className = 'zb-modsec'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Mod seç');
        const grup = (g) => Object.keys(MODLAR).filter((k) => MODLAR[k].grup === g).map((k) => modKart(k, k === m)).join('');
        d.innerHTML = '<div class="zb-ms-kutu"><div class="zb-ms-bas"><h3>Mod seç</h3><button type="button" class="zb-kucuk" id="zb-ms-kapa" aria-label="Kapat">✕</button></div><small>ZORLUK</small><div class="zb-ms-izgara">' + grup('zorluk') + '</div><small>EĞLENCE</small><div class="zb-ms-izgara">' + grup('eglence') + '</div><p class="zb-ms-not">Seçince yeni salgın başlar. Sporcu serileri silinmez.</p></div>';
        kok.appendChild(d);
    }
    function modKapa() { const d = $('zb-modsec'); if (d) d.remove(); }
    function modUygula(m) {
        if (!MODLAR[m]) return; modKapa(); try { localStorage.setItem(modAnahtar(), m); } catch (e) { }
        const st = durum(), f = () => { zamanTemizle(); duyuruKapa(); ozelKapa(); _ozelGosterilen = ''; _kilit = false; _gok = null; _st = yeniOyun(m); kaydet(); _kur = ''; if ($('zb-uc')) return kur3(); $('zb-icerik').innerHTML = ''; guncelle(); };
        if (st.faz === 'oyun' && st.seri > 0 && typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Yeni salgın <b>' + MODLAR[m].ik + ' ' + esc(MODLAR[m].ad) + '</b> modunda başlasın mı?<br><small>Bu salgın biter. Sporcu serileri silinmez.</small>', f, 'Başlat', 'Vazgeç'); else f();
    }
    function oyunIskelet() {
        $('zb-icerik').innerHTML = '<div class="zb-oyun" id="zb-oyun"><div class="zb-ust"><div class="zb-say z"><b id="zb-z">0</b><span>ZOMBİ</span></div><div class="zb-orta"><div class="zb-cubuk" role="img" aria-label="Zombi ve sağlam oranı"><i id="zb-bar"></i></div><div class="zb-bilgi"><span class="zb-sira-hud">Sıra: <b id="zb-kim"></b></span><span id="zb-at"></span><span class="zb-kl" id="zb-kl">Her atıştan sonra ısırık</span></div></div><div class="zb-say s"><b id="zb-s">0</b><span>SAĞLAM</span></div></div>'
            + '<div class="zb-kral" id="zb-kral" hidden><div class="zb-kr-yol" id="zb-kr-yol"><span class="zb-kr-bas">🌉</span><span class="zb-kr-cati">🏢 ÇATI</span><span class="zb-kr-k" id="zb-kr-k"><i style="background-image:url(' + kralSpr() + ')"></i></span></div><div class="zb-kr-yazi"><small>👑 ZOMBİ KRALI</small><b id="zb-kr-yazi"></b></div></div>'
            + '<div class="zb-duyuru" id="zb-duyuru" aria-live="polite"></div><div class="zb-kalabalik" id="zb-kalabalik"></div>'
            + '<div class="zb-yan" id="zb-yan"><div class="zb-yan-hedef" id="zb-yan-hedef" data-esik="7"><svg viewBox="0 0 120 120" role="img" aria-label="Hedefte panzehir bölgesi"><circle class="m" cx="60" cy="60" r="58"/><circle class="k" cx="60" cy="60" r="39"/><circle class="s" cx="60" cy="60" r="20"/></svg></div><div class="zb-yan-yazi"><small>SIRADA</small><b id="zb-yan-ad"></b><span id="zb-yan-esik"></span></div>'
            + '<div class="zb-arac"><button type="button" class="zb-kucuk" id="zb-nasil" aria-label="Nasıl oynanır">?</button><button type="button" class="zb-kucuk" id="zb-yeni-btn" aria-label="Yeni salgın">↻</button><button type="button" class="zb-kucuk genis zb-mod-btn" id="zb-mod-btn"></button><button type="button" class="zb-kucuk genis" id="zb-bitir" hidden>Hep birlikte bitir</button></div></div></div>';
        kalabalikKur();
    }
    function sonCiz(st) {
        if ($('zb-uc')) return son3(st);
        const k = st.kazandi, l = st.finalAdlar || [], n = l.length, z = st.sonZ != null ? st.sonZ : zombiSay(st);
        const sinif = liste().map((s, i) => '<span class="zb-son-kisi' + (k ? '' : ' zombi') + '" style="--g:' + (i % 7) + '">' + kisiHtml(kimlik(s), renk(i)) + '</span>').join('');
        $('zb-icerik').innerHTML = '<div class="zb-son ' + (k ? 'kazandi' : 'kaybetti') + '" id="zb-son"><span class="zb-et">Herkes attı</span><h2>' + (k ? 'SALGIN DURDU!' : dostMu(st) ? 'ÇATI DÜŞTÜ! ZOMBİ PARTİSİ!' : 'ÇATI DÜŞTÜ!') + '</h2><p class="zb-sonuc"><b>' + (n - z) + '</b> sağlam · <b>' + z + '</b> zombi</p><p class="zb-cumle">' + (k ? 'Helikopter geldi, hep birlikte kurtuldunuz. Panzehir son zombilere de yetti.' : dostMu(st) ? 'Zombiler herkese sarıldı, çatıda dans var! Rövanş?' : 'Bir dahaki sefere hep birlikte. Rövanş?') + '</p><div class="zb-adlar"><small>Bu salgında savaşanlar</small><span>' + l.map(esc).join(' · ') + '</span></div><button type="button" class="zb-buyuk" id="zb-yeni-son">Yeni salgın</button>' + (function () { const on = modOner(st), m = modOf(st); return '<div class="zb-son-mod"><small>' + MODLAR[m].ik + ' Bu salgın: ' + esc(MODLAR[m].ad) + ' · Rövanş hangi modda?' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</small><div class="zb-ms-izgara">' + Object.keys(MODLAR).map((x) => modKart(x, x === on, x === on && on !== m ? ' <em>↑ daha zor</em>' : '')).join('') + '</div></div>'; })() + '<div class="zb-son-kal" aria-hidden="true">' + sinif + '</div></div>';
        _kur = ''; _sah.anahtar = ''; modSahne(st); sahneOlc();
    }
    function duyur(metin, sinif) { const d = $('zb-duyuru'); if (!d) return; const u = document.querySelector('.zb-ust'); if (u) d.style.top = (u.offsetHeight + 4) + 'px'; d.className = 'zb-duyuru ac ' + (sinif || ''); d.textContent = metin; }
    function duyuruKapa() { const d = $('zb-duyuru'); if (d) d.className = 'zb-duyuru'; }
    function zamanTemizle() { _z.forEach(clearTimeout); _z = []; _finalOynuyor = false; npcTemizle(); }
    function sonra(fn, ms) { const t = setTimeout(fn, ms); _z.push(t); }
    function kisiEl(k) { return document.querySelector('#zb-kalabalik .zb-kisi[data-k="' + (window.CSS && CSS.escape ? CSS.escape(k) : k) + '"]'); }
    /* v425 komik-korkunç: zombiler ara sıra öne atılıp saçma bir söz söyler; Kral itilince "AYYY!" der */
    const SOZ = {
        komik: ['Beyiiin… yok yok, bisküvi!', 'Grrr… sarıya atma!', 'Panzehir acı mı?', 'Uuuuuu!', 'Ayakkabın güzelmiş…', 'Bıııırrr!', 'Okun bana değmesin!', 'Hıçk! Pardon.', 'Beni de oyuna alın!', 'Grrr… annem kızar.', 'Mmmm… dondurma?', 'Dişimi fırçalamadım!'],
        korku: ['Seni görüyorum…', 'Gece bizim!', 'Grrr… geliyoruz!', 'Kaçamazsınız…', 'Hıhıhı…', 'Işıklar sönüyor…'],
        dost: ['Sarılalım mı?', 'Bende kurabiye var!', 'Dost olalım!', 'Kucaklaşma zamanı!', 'Hiç ısırmam, söz!'],
        iyi: ['Ohh… neredeydim?', 'Yaşasın, döndüm!', 'Bir daha ısırılmam!', 'Bu salya kimin?'],
        kral: ['BEN KRAL! GRRAAA!', 'Tacım yamuk mu?', 'Çatıya geliyoruuum!', 'Kimse sarıya atamaz!', 'Pelerinim nerede?'],
        kralAy: ['AYYY! Sarı ok acıtıyor!', 'Hey! Pelerinim!', 'Of! Geri gidiyorum…', 'Haksızlık! GRR!', 'Annem beni bekler…'],
        kralSaril: ['KRAL SARILMAYA GELİYOR!', 'Kucak var, kucak!']
    };
    const sozSec = (l) => l[Math.floor(Math.random() * l.length)];
    function balon(k, metin, sinif) {
        if (!ic('konus')) return; const kp = $('zb-kalabalik'), e = k ? kisiEl(k) : null; if (!kp || !e) return;
        const b = document.createElement('span'); b.className = 'zb-balon' + (sinif ? ' ' + sinif : ''); b.textContent = metin;
        b.style.left = ((parseFloat(e.style.left) || 0) + (parseFloat(e.style.width) || 0) / 2) + 'px'; b.style.top = Math.max(0, (parseFloat(e.style.top) || 0) - 4) + 'px';
        kp.appendChild(b); setTimeout(() => b.remove(), 2600);
    }
    function kralBalon(metin) {
        if (!ic('konus')) return; const y = $('zb-kr-yol'), k = $('zb-kr-k'); if (!y || !k) return;
        const b = document.createElement('span'); b.className = 'zb-balon kral'; b.textContent = metin; b.style.left = k.style.left || '0%'; b.style.top = '0px'; y.appendChild(b); setTimeout(() => b.remove(), 2600);
    }
    function sakalak(ms) { // ara sıra bir zombi öne atılır ve konuşur (seri oynanırken değil)
        if (ms < (_sakalakZ || 0)) return; _sakalakZ = ms + 5200 + Math.random() * 3800;
        const st = durum(); if (_kilit || _gok || st.faz !== 'oyun' || !$('zb-oyun')) return;
        const z = Array.from(document.querySelectorAll('#zb-kalabalik .zb-kisi.zombi')); if (!z.length) return;
        const e = z[Math.floor(Math.random() * z.length)], m = modOf(st); e.classList.remove('boo'); void e.offsetWidth; e.classList.add('boo'); setTimeout(() => e.classList.remove('boo'), 900);
        balon(e.getAttribute('data-k'), sozSec(m === 'dost' ? SOZ.dost : m === 'korku' || m === 'kabus' ? SOZ.korku : SOZ.komik), m === 'dost' ? 'dost' : '');
        if (Math.random() < .5 && AC && AC.state === 'running') hirilti(.12);
    }
    let _sakalakZ = 0;
    function kralCiz(d, yol, vurgu) {
        const k = $('zb-kr-k'), y = $('zb-kr-yazi'); if (!k) return; const o = Math.max(0, Math.min(1, d / Math.max(1, yol)));
        k.style.left = (o * 86) + '%'; k.classList.toggle('yakin', yol - d <= 2);
        if (y) y.textContent = d >= yol ? 'ÇATIDA!' : (yol - d) + ' adım';
        const kb = $('zb-kral'); if (kb) { kb.style.setProperty('--dolu', (o * 100).toFixed(1) + '%'); kb.classList.toggle('yakin', yol - d <= 2); }
        if (vurgu) { k.classList.remove(vurgu); void k.offsetWidth; k.classList.add(vurgu); }
    }
    function isaretle(k, sinif, ms) { const e = kisiEl(k); if (!e) return; e.classList.remove(sinif); void e.offsetWidth; e.classList.add(sinif); sonra(() => { const x = kisiEl(k); if (x) x.classList.remove(sinif); }, ms || 900); }
    // Panzehir oku: atan çocuktan iyileşene uçar; kendini iyileştirirse yukarıdan iner
    function okUcur(kaynak, hedef) {
        if (azHareket()) return; const a = kisiMerkez(kaynak), b = kisiMerkez(hedef); if (!a || !b) return;
        const ayni = kaynak === hedef; _okEf.push({ x0: ayni ? b.x + 40 : a.x, y0: ayni ? b.y - 130 : a.y, x1: b.x, y1: b.y, t0: performance.now(), sure: 300 });
    }
    // Isırık: sokaktan adsız bir zombi barikatı aşıp çocuğa atlar (hiçbir çocuk ısıran olmaz), sonra çocukla birlikte geri çekilir
    function npcGonder(k) {
        const kp = $('zb-kalabalik'), e = kisiEl(k); if (azHareket() || !kp || !e) return null;
        const r = kp.getBoundingClientRect(), bar = r.height * BAR_ORAN, g = parseFloat(e.style.width) || 60, y = parseFloat(e.style.height) || 90, x = parseFloat(e.style.left) || 0, ust = parseFloat(e.style.top) || 0, n = document.createElement('span');
        n.className = 'zb-npc zombi'; n.innerHTML = kisiHtml('sokak zombisi', '#6B7280'); n.style.cssText = 'left:' + x + 'px;top:' + (bar - y * .9) + 'px;width:' + g + 'px;height:' + y + 'px;opacity:0;z-index:45'; kp.appendChild(n); _npc.push(n);
        void n.offsetWidth; n.style.opacity = '1'; n.style.zIndex = '66'; n.style.left = (x - g * .18) + 'px'; n.style.top = (ust - y * .12) + 'px';
        return n;
    }
    function kralAtla() {
        const kp = $('zb-kalabalik'); if (!kp || azHareket()) return; const r = kp.getBoundingClientRect(), n = document.createElement('span');
        n.className = 'zb-kral-buyuk'; n.innerHTML = '<i style="background-image:url(' + kralSpr() + ')"></i>'; n.style.left = (r.width * .5) + 'px'; n.style.top = (r.height * BAR_ORAN) + 'px'; kp.appendChild(n); _npc.push(n); setTimeout(() => n.remove(), 2700);
    }
    function npcTemizle() { _npc.forEach((n) => n.remove()); _npc = []; }
    // Final sahnesi: kazanınca güneş doğar, son zombiler de iyileşir; kaybedince barikat yıkılır, herkes zombi. Sonra sonuç ekranı.
    function finalSahne(st, sonrasi) {
        ozelKapa(); if (D3) { _finalOynuyor = true; const f0 = () => { _finalOynuyor = false; sonrasi(); }, no = _kurNo; (st.kazandi ? SES.zafer : SES.yenilgi)(); soyle(st.kazandi ? (st.yer === YERLER.length - 1 ? 'sehir' : 'kazandi') : 'kaybetti'); yazi3(st.kazandi ? 'GÜNEŞ DOĞUYOR!' : dostMu(st) ? 'HERKESE SARILDILAR!' : 'BARİKAT YIKILDI!', st.kazandi ? 'Panzehir herkese yetti' : 'Zombi dansı başladı', st.kazandi ? 'iyi' : 'kotu', 2600); D3.final(st.kazandi).then(() => { if (no === _kurNo) f0(); }); return; }
        const k = st.kazandi, kp = $('zb-kalabalik'); _gok = { tip: k ? 'safak' : 'kizil', t0: performance.now() }; (k ? SES.zafer : SES.yenilgi)();
        if (!kp || azHareket()) { _finalOynuyor = false; return sonrasi(); }
        _finalOynuyor = true;
        const el = Array.from(kp.querySelectorAll('.zb-kisi')), bitti = () => { _finalOynuyor = false; npcTemizle(); sonrasi(); };
        duyur(k ? 'SALGIN DURDU! HELİKOPTER GELİYOR!' : dostMu(st) ? 'ZOMBİLER HERKESE SARILDI!' : 'ZOMBİLER ÇATIYA ÇIKTI!', k ? 'iyi' : 'kotu');
        if (k) {
            const z = el.filter((b) => b.classList.contains('zombi'));
            z.forEach((b, i) => sonra(() => { b.classList.remove('zombi'); isaretle(b.getAttribute('data-k'), 'kurtuldu', 900); const m = kisiMerkez(b.getAttribute('data-k')); if (m) patla(m.x, m.y, ['#9BEA5A', '#FFD86B', '#FFFFFF'], 14); if (i % 2 === 0) ton(880 + i * 40, .12, 0, 'triangle', .05); }, 500 + i * 120));
            sonra(() => { yerlesim({}); }, 700 + z.length * 120);
        } else {
            const b = $('zb-barikat'); if (b) b.classList.add('yikil'); kp.classList.remove('sars'); void kp.offsetWidth; kp.classList.add('sars');
            const hepsi = {}; el.forEach((x) => { hepsi[x.getAttribute('data-k')] = 1; });
            el.filter((x) => !x.classList.contains('zombi')).forEach((x, i) => sonra(() => { x.classList.add('zombi'); isaretle(x.getAttribute('data-k'), 'isirildi', 800); }, 400 + i * 90));
            void hepsi;
        }
        sonra(() => { duyuruKapa(); bitti(); }, 2800);
    }
    function acilis(z) {
        _kilit = true; const adlar = z.map((k) => kasabaliMi(k) ? 'BİR KASABALI' : buyuk(ilkAd(k.slice(k.indexOf('|') + 1)))).join(', ');
        const st = durum(), m = modOf(st), mo = MODLAR[m];
        duyur((m === 'dost' ? '🧸 SEVİMLİ ZOMBİLER GELDİ! ' : m === 'korku' ? '👻 KARANLIK ÇÖKTÜ... ' : m === 'normal' ? '' : mo.ik + ' ' + buyuk(mo.ad) + ' MOD! ') + 'SALGIN BAŞLADI! ' + adlar + ' ZOMBİ OLDU!', 'kotu'); if (m === 'dost') SES.saril(); else { SES.isir(); if (m === 'korku') { SES.ciglik(); flas(); } } z.forEach((k) => isaretle(k, 'isirildi', 900));
        sonra(() => { duyuruKapa(); _kilit = false; }, 2200);
    }

    function flas() { const t = $('zb-tema'); if (!t || azHareket()) return; t.classList.remove('flas'); void t.offsetWidth; t.classList.add('flas'); }

    /* ---- seri ---- */
    function zbSeri(s, i, kaydedilecek, done) {
        zamanTemizle(); duyuruKapa(); _kilit = true;
        const bit = () => { _kilit = false; try { done(); } catch (e) { } if (panel()) guncelle(); };
        const st = durum();
        if (st.faz !== 'oyun') { _kilit = false; kaydet(); try { done(); } catch (e) { } return; } // sonuç ekranında girilen seri kayda geçer, oyunu etkilemez
        if (!st.basladi) salginBaslat(st);
        const key = kimlik(s), puanlar = (kaydedilecek || []).map((k) => puan(k.puan)), ozel = ozelBu(st, key), esik = ozel ? 5 : esikOf(ortalama(s)), herkes = kalabalik();
        ozelKapa();
        const bas = Object.assign({}, st.zombi), okN = Math.max(1, puanlar.length), kalanSeri = atabilenler().reduce((t, x) => t + Math.max(0, turSay() - (st.atan[kimlik(x)] || 0)), 0) - 1;
        st.ekIsirik = okN >= 5 && kuralOf(st).her === 1 ? .35 : 0;
        const r = adimHesapla(st, key, puanlar, esik, herkes, rastgele, ic('dalga')), dost = dostMu(st), korku = modOf(st) === 'korku';
        const ik = ic('ikili') ? ikiliHesapla(st, key, puanlar, herkes, r.isirilan) : null;
        if (ik && ik.ikili) { ik.ikili.forEach((x) => { st.kurtardi[x] = (st.kurtardi[x] || 0) + 1; }); }
        const dokunulan = r.iyilesen.concat(r.isirilan).concat(ik && ik.kurtulan ? [ik.kurtulan] : []);
        const ol = ic('olay') ? olayAdim(st, r.panzehir, herkes, dokunulan, rastgele, kalanSeri, okN) : null; if (ol) dokunulan.push(...ol.iyilesen, ...ol.isirilan);
        const bm = ic('bomba') ? bombaAdim(st, r.panzehir, herkes, dokunulan, okN) : null; if (bm) dokunulan.push(...bm.iyilesen);
        const kr = ic('kral') ? kralAdim(st, r.panzehir, herkes, dokunulan, rastgele, kralHiz(st, okN)) : null;
        if (ozel) { st.ozelOlan = st.ozelOlan || {}; st.ozelOlan[key] = 1; st.ozel = null; }
        st.atan[key] = (st.atan[key] || 0) + 1;
        if (r.iyilesen.length) st.kurtardi[key] = (st.kurtardi[key] || 0) + 1;
        const final = herkesAtti(st);
        if (final) { st.sonZ = herkes.filter((k) => st.zombi[k]).length; bitir(st); }
        kaydet();
        if (!panel()) return bit();
        const adi = (ozel ? '⚡ ' : '') + buyuk(ilkAd(s.ad)), adOf = (k) => kasabaliMi(k) ? 'BİR KASABALI' : buyuk(ilkAd(k.slice(k.indexOf('|') + 1)));
        if (D3) return seri3({ st, s, key, puanlar, esik, bas, r, ik, ol, bm, kr, final, ozel, herkes }, bit, done);
        if (!$('zb-oyun')) oyunIskelet();
        // kalabalık önce iyileşeni gösterir, ısırık sonra gelir
        const goster = (zombiler) => { document.querySelectorAll('#zb-kalabalik .zb-kisi').forEach((b) => b.classList.toggle('zombi', !!zombiler[b.getAttribute('data-k')])); yerlesim(zombiler); const zs = herkes.filter((k) => zombiler[k]).length, bar = $('zb-bar'); if ($('zb-z')) $('zb-z').textContent = zs; if ($('zb-s')) $('zb-s').textContent = herkes.length - zs; if (bar) bar.style.width = (herkes.length ? zs / herkes.length * 100 : 0) + '%'; };
        const ara = Object.assign({}, st.zombi); r.isirilan.forEach((k) => delete ara[k]); if (kr) kr.isirilan.forEach((k) => delete ara[k]); if (!r.iyilesen.length) goster(ara);
        if (ol) ol.isirilan.forEach((k) => delete ara[k]); const araKral = Object.assign({}, st.zombi); if (kr) kr.isirilan.forEach((k) => delete araKral[k]);
        let bek = 0;
        if (r.iyilesen.length) {
            const h = r.iyilesen[0]; r.iyilesen.forEach((x) => okUcur(key, x)); SES.ok();
            sonra(() => { goster(ara); r.iyilesen.forEach((x) => { isaretle(x, 'kurtuldu', 1000); const m = kisiMerkez(x); if (m) patla(m.x, m.y, ['#9BEA5A', '#D8FFB0', '#FFD86B', '#FFFFFF'], 30); }); sonra(() => balon(r.iyilesen[0], sozSec(SOZ.iyi), 'iyi'), 500); SES.kurtar(); if (r.super) cinlama([1568, 1976, 2349], .35, .1); }, 300);
            if (r.super && r.iyilesen.length > 1) { duyur('⚡ SÜPER PANZEHİR! ' + adi + ': ' + r.iyilesen.map((x) => x === key ? 'KENDİSİ' : adOf(x)).join(' VE ') + ' KURTULDU!', 'iyi'); bek = 1700; }
            else { duyur(h === key ? adi + ' PANZEHİRİ VURDU, İYİLEŞTİ!' : adi + ' PANZEHİR ATTI, ' + adOf(h) + ' KURTULDU!', 'iyi'); bek = 1300; }
        } else if (r.panzehir) { duyur(adi + ' PANZEHİR ATTI! ZOMBİ KALMADI!', 'iyi'); SES.kurtar(); bek = 1100; }
        else { duyur(adi + ': AZ KALDI!', ''); SES.kacti(); bek = 900; }
        if (r.isirilan.length) {
            sonra(() => { if (dost) ton(523, .1, 0, 'triangle', .05); else SES.atla(); r.isirilan.forEach(npcGonder); }, bek); bek += 420;
            sonra(() => { goster(araKral); if (dost) SES.saril(); else { SES.isir(); if (korku) { SES.ciglik(); flas(); } } r.isirilan.forEach((k) => { isaretle(k, 'isirildi', 1000); const m = kisiMerkez(k); if (m) patla(m.x, m.y, dost ? ['#FF9BCF', '#FFD1E8', '#FFFFFF'] : ['#9BEA5A', '#5D9436', '#EDE6C8'], 18); }); _npc.forEach((n) => { n.style.top = '0px'; n.style.opacity = '0'; }); sonra(npcTemizle, 1100); const sah = $('zb-kalabalik'); if (sah && !azHareket()) { sah.classList.remove('sars'); void sah.offsetWidth; sah.classList.add('sars'); } duyur((r.dalga ? 'YENİ DALGA! ' : r.cift ? (dost ? 'ÇİFT SARILMA! ' : 'ÇİFT ISIRIK! ') : dost ? 'SARILMA SALDIRISI! ' : korku ? 'AAAH! ' : 'ZOMBİLER SALDIRDI! ') + r.isirilan.map(adOf).join(', ') + (dost ? ' SARILDI!' : ' ISIRILDI!'), 'kotu'); }, bek); bek += r.cift ? 1600 : 1300;
        }
        if (ik && ik.ikili) { // 🤝 iki ad birden, iki ok kurtulana uçar
            const a0 = ik.ikili[0], a1 = ik.ikili[1], ka = Object.assign({}, st.zombi); if (kr) kr.isirilan.forEach((k) => delete ka[k]);
            sonra(() => { okUcur(a0, ik.kurtulan); okUcur(a1, ik.kurtulan); SES.ok(); isaretle(a0, 'ikili', 1400); isaretle(a1, 'ikili', 1400); }, bek);
            sonra(() => { goster(ka); isaretle(ik.kurtulan, 'kurtuldu', 1000); const m = kisiMerkez(ik.kurtulan); if (m) patla(m.x, m.y, ['#FFD86B', '#9BEA5A', '#FFFFFF', '#7FD3FF'], 36); SES.kurtar(); cinlama([1047, 1319, 1568], .1, .09);
                duyur('🤝 İKİLİ PANZEHİR! ' + adOf(a0) + ' + ' + adOf(a1) + ' (' + ik.toplam + ' puan) → ' + adOf(ik.kurtulan) + ' KURTULDU!', 'iyi'); }, bek + 350);
            bek += 2000;
        }
        if (ol && (ol.sonuc || ol.yeni)) { sonra(() => { goster(st.zombi); if (ol.sonuc === 'yenildi') { SES.kurtar(); duyur(OLAYLAR[ol.tip].ad + ' DURDURULDU!' + (ol.iyilesen.length ? ' ' + ol.iyilesen.map(adOf).join(', ') + ' KURTULDU!' : ''), 'iyi'); } else if (ol.isirilan.length) { SES.isir(); duyur(OLAYLAR[ol.tip].ad + ' GEÇTİ! ' + ol.isirilan.map(adOf).join(', ') + ' ISIRILDI!', 'kotu'); } else if (ol.yeni) duyur(OLAYLAR[ol.yeni].ad + ' GELİYOR! ' + st.olay.can + ' panzehir oku durdurur', 'kotu'); }, bek); bek += 1500; }
        if (bm) { sonra(() => { goster(st.zombi); SES.boom(); SES.kurtar(); duyur('💡 IŞIK BOMBASI! ' + (bm.iyilesen.length ? bm.iyilesen.map(adOf).join(', ') + ' KURTULDU!' : 'BAŞ ZOMBİ GERİ KAÇTI!'), 'iyi'); }, bek); bek += 1700; }
        if (kr) { // Kral: önce şeritte adım (itildiyse AYYY), vardıysa çatıya atlar ve ısırır
            const geri = kr.d < kr.once && !kr.vardi;
            sonra(() => { kralCiz(kr.vardi ? kr.yol : kr.d, kr.yol, geri ? 'geri' : 'adim'); if (geri) { SES.ay(); kralBalon(sozSec(SOZ.kralAy)); } else if (kr.vardi || kr.yol - kr.d <= 3) { SES.kral(); kralBalon(dost ? sozSec(SOZ.kralSaril) : sozSec(SOZ.kral)); } else hirilti(.15); }, bek); bek += 800;
            if (kr.vardi) {
                sonra(() => { kralAtla(); duyur(dost ? 'ZOMBİ KRALI ÇATIDA! HERKESE SARILIYOR!' : 'ZOMBİ KRALI ÇATIDA!', 'kotu'); SES.kral(); if (korku) { SES.ciglik(); flas(); } }, bek); bek += 1300;
                sonra(() => { goster(st.zombi); kr.isirilan.forEach((k) => { isaretle(k, 'isirildi', 1000); const m = kisiMerkez(k); if (m) patla(m.x, m.y, dost ? ['#FF9BCF', '#FFFFFF'] : ['#9BEA5A', '#F5C542', '#8A1020'], 22); }); SES.isir(); const sah = $('zb-kalabalik'); if (sah && !azHareket()) { sah.classList.remove('sars'); void sah.offsetWidth; sah.classList.add('sars'); } if (kr.isirilan.length) duyur('KRAL ' + kr.isirilan.map(adOf).join(', ') + (dost ? ' SARILDI!' : ' ISIRDI!') + ' · KÖPRÜYE DÖNDÜ', 'kotu'); }, bek); bek += 1700;
                sonra(() => kralCiz(0, kr.yol), bek - 200);
            }
        }
        sonra(() => {
            duyuruKapa();
            if (final) { finalSahne(st, () => { sonCiz(st); _kilit = false; try { done(); } catch (e) { } }); return; }
            bit();
        }, bek);
    }
    function zbFinalZorla() {
        const st = durum(); if (st.faz !== 'oyun') return;
        const f = () => { const s = durum(); if (s.faz !== 'oyun') return; s.sonZ = zombiSay(s); bitir(s); kaydet(); zamanTemizle(); finalSahne(s, () => guncelle()); };
        const kalan = atabilenler().length - atanSay(st);
        if (kalan > 0 && typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Salgın şimdi bitsin mi?<br><small>' + kalan + ' çocuk henüz atmadı. Sonuçta herkesin adı görünür.</small>', f, 'Hep birlikte bitir', 'Bekle'); else f();
    }
    function nasil() {
        if (D3) return nasil3(); const m = 'Ekrandakiler bu sınıf. Birkaç kişi zombi başlar.<br>Atış iyiyse panzehir olur: bir zombi kurtulur, zombi çocuk önce kendini kurtarır. "İyi atış" çocuğun kendi seviyesine göre: yeni başlayana mavi, ortaya kırmızı, iyiye sarı.<br>Her atıştan sonra zombiler bir kişiyi ısırır.<br>Herkes atınca sağlam çoğunluktaysa salgın durur.<br><br><b>👑 Zombi Kralı</b>: köprüden yürür, her seride 2 adım gelir; her panzehir oku onu 1 adım geri iter. Çatıya varırsa ' + kralIsirik(durum()) + ' kişiyi ısırır ve köprüye döner.<br><br><b>Modlar</b> (alttaki Mod düğmesi):<br>' + Object.keys(MODLAR).map((k) => MODLAR[k].ik + ' <b>' + MODLAR[k].ad + '</b>: ' + MODLAR[k].kisa).join('<br>');
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste(m, () => { }, 'Tamam', 'Kapat');
    }
    function yeniSor() {
        const f = () => { zamanTemizle(); _kilit = false; _gok = null; _st = yeniOyun(); kaydet(); _kur = ''; if ($('zb-uc')) return kur3(); $('zb-icerik').innerHTML = ''; guncelle(); };
        if (durum().faz !== 'oyun' || !durum().seri) return f();
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Yeni salgın başlasın mı?<br><small>Sporcu serileri silinmez.</small>', f, 'Yeni salgın', 'Vazgeç'); else f();
    }
    /* ================================================================ v648 3B görünüm: sahne dagsk-km-zombi-sahne.js, burada üst şerit + kartlar */
    let D3 = null, _kurNo = 0, _olc3 = 0, _bitti3 = false, _yz3 = 0, _c3 = null;
    const webgl3 = () => { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl') || c.getContext('experimental-webgl')); } catch (e) { return false; } };
    function ucMu() { try { if (navigator.webdriver && !window.__zb3) return false; if (localStorage.getItem('dag_zb_2b') === '1' || azHareket()) return false; } catch (e) { } return !!(window.s3 && window.zbS3 && window.kmKit) && webgl3(); }
    function kapat3() { _kurNo++; clearInterval(_olc3); if (D3) { try { D3.kapat(); } catch (e) { } } D3 = null; _bitti3 = false; }
    const resim3 = (s, i) => { try { return window.s3.resim(s, i); } catch (e) { return '/hayvankarakter/yeni2/kaplan.webp'; } };
    const KASABA_RESIM = ['parcalar/hayvan-3.png', 'parcalar/hayvan-2.png', 'parcalar/hayvan-5.png', 'parcalar/hayvan-9.png', 'parcalar/hayvan-4.png', 'parcalar/hayvan-1.png', 'yeni/kedi.webp'];
    function kisiler3() { const l = atabilenler(), say = {}; l.forEach((s) => { const a = ilkAd(s.ad); say[a] = (say[a] || 0) + 1; }); return l.map((s, i) => ({ k: kimlik(s), ad: ilkAd(s.ad), src: resim3(s, i) })).concat(kasabalilar().map((k, i) => ({ k, ad: 'Kasabalı', src: '/hayvankarakter/' + KASABA_RESIM[i % 7] }))); }
    const olay3 = (o) => (o ? { tip: o.tip, can: o.can, kalan: o.kalan, sure: o.sure, no: o.no, ad: OLAYLAR[o.tip].ad } : null);
    const boss3 = (st) => (ic('kral') ? { d: (st.kral && st.kral.d) || 0, yol: kralYol(kalabalik().length) } : null);
    let _sus3 = false; function esitle3(st) { if (!D3 || _sus3) return; const a = liste()[aktifIndeks()]; D3.esitle({ kisiler: kisiler3(), zombi: Object.assign({}, st.zombi), aktif: a && st.faz === 'oyun' && atabilenler().includes(a) ? kimlik(a) : null, boss: st.faz === 'oyun' ? boss3(st) : null, olay: st.faz === 'oyun' ? olay3(st.olay) : null }); }
    function yazi3(b, k, sinif, ms) { const e = $('zb3-yazi'); if (!e) return; e.innerHTML = '<b>' + esc(b) + '</b>' + (k ? '<span>' + esc(k) + '</span>' : ''); e.className = 'zb3-yazi ' + (sinif || ''); void e.offsetWidth; e.classList.add('ac'); clearTimeout(_yz3); _yz3 = setTimeout(() => { e.classList.remove('ac'); }, ms || 1700); }
    const HEDEF3 = { 9: ['#ffd23f', 'sarıya vur'], 7: ['#ef4444', 'kırmızı ya da sarı'], 5: ['#38a3e8', 'mavi ya da içi'] };
    // sayaçlar: seri oynarken ara değerler gelsin diye ayrı (z: zombi eşlemi, b: baş zombi, sarj)
    function sayac3(z, d, sarj) { const h = kalabalik(), n = h.length, zs = h.filter((k) => z[k]).length, yol = kralYol(n), yaz = (id, v) => { const e = $(id); if (e && e.textContent !== String(v)) { e.textContent = v; e.classList.remove('zip'); void e.offsetWidth; e.classList.add('zip'); } }; yaz('zb-z', zs); yaz('zb-s', n - zs); const b = $('zb-bar'); if (b) b.style.width = (n ? zs / n * 100 : 0) + '%'; const u = $('zb3-ust'); if (u) u.classList.toggle('tehlike', n > 0 && zs >= n - zs);
        if (d != null) { const y = $('zb3-byol'); if (y) { y.style.setProperty('--q', Math.min(100, d / yol * 100) + '%'); y.parentNode.classList.toggle('yakin', yol - d <= 3); } const t = $('zb3-badim'); if (t) t.textContent = d >= yol ? 'Barikatta!' : (yol - d) + ' adım'; }
        if (sarj != null) { const s = bombaSinir(n, okSayi3()), e = $('zb3-sarj'); if (e) { e.style.setProperty('--q', Math.min(1, sarj / s)); e.querySelector('b').textContent = Math.max(0, s - sarj); } } }
    const okSayi3 = () => { try { return _kmOyunOkSayisi || 3; } catch (e) { return 3; } };
    function guncelle3(st) {
        const kok = $('zb-uc'); if (!kok) return; kok.classList.toggle('oynuyor', _kilit); const ul = $('zb3-ust'); if (!ul) return;
        if (st.faz === 'son') { if (_finalOynuyor || _kilit) return; esitle3(st); if (D3 && !_bitti3) { _bitti3 = true; D3.final(st.kazandi, true); } if (!$('zb-son')) son3(st); return; }
        if (!st.basladi && atabilenler().length) { const z = salginBaslat(st); kaydet(); if (z.length && !_kilit) { yazi3('SALGIN BAŞLADI!', z.map((k) => kasabaliMi(k) ? 'bir kasabalı' : ilkAd(k.slice(k.indexOf('|') + 1))).join(', ') + ' zombi oldu', 'kotu', 3200); if (dostMu(st)) SES.saril(); else SES.isir(); soyle('basla'); } }
        const Y = yerOf(st), n = atabilenler().length, a = atanSay(st), mo = MODLAR[modOf(st)], akt = liste()[aktifIndeks()]; esitle3(st);
        const im = [st.yer, modOf(st), a, n, _kilit, ic('kral')].join(); if (ul._im !== im) { ul._im = im;
            ul.innerHTML = '<button type="button" class="yer" id="zb3-harita"><b>' + Y.ik + ' ' + esc(Y.ad) + '</b><small>Gece ' + ((st.yer || 0) + 1) + ' / ' + YERLER.length + ' · <span id="zb3-at"></span></small></button>'
                + '<div class="zb3-say"><div class="zb3-sat"><span class="z"><b id="zb-z"></b> zombi</span><div class="zb3-cubuk"><i id="zb-bar"></i><u></u></div><span class="s"><b id="zb-s"></b> sağlam</span></div>'
                + (ic('kral') ? '<div class="zb3-bas"><span>' + Y.bi + ' ' + esc(Y.boss) + '</span><div class="zb3-byol" id="zb3-byol"><i></i></div><b id="zb3-badim"></b></div>' : '') + '</div>'
                + (_kilit ? '<button type="button" class="ana" id="zb3-gec">⏭ Geç</button>' : '<button type="button" id="zb-mod-btn">' + mo.ik + ' ' + esc(mo.ad) + '</button><button type="button" id="zb-nasil" aria-label="Nasıl oynanır">❓</button><button type="button" id="zb3-menu" aria-label="Diğer">⋯</button>'); }
        if (!_kilit) sayac3(st.zombi, (st.kral && st.kral.d) || 0, st.sarj || 0);
        const sj = $('zb3-sarj'); if (sj) sj.hidden = !ic('bomba'); const at = $('zb3-at'); if (at) at.textContent = n === 1 ? 'Tur ' + Math.min(turSay(), (st.atan[kimlik(atabilenler()[0])] || 0) + 1) + ' / ' + turSay() : a + ' / ' + n + ' attı';
        if (!_kilit) ozelKarar(st);
        const esik = (s) => (ozelBu(st, kimlik(s)) ? 5 : esikOf(ortalama(s)));
        kmKit.kim($('zb3-kim'), { goster: !!akt && !_kilit, tema: 'zombi', alt: (s) => { const h = HEDEF3[esik(s)]; return '<i class="zb3-nok" style="background:' + h[0] + '"></i>' + (st.zombi[kimlik(s)] ? '🧟 ' : '') + h[1]; }, secAc: sec3, sonra: () => guncelle() });
    }
    function pen3(h, sinif) { penKapa3(); const u = $('zb-uc'); if (!u) return null; const d = document.createElement('div'); d.className = 'zb3-pen ' + (sinif || ''); d.id = 'zb3-pen'; d.innerHTML = '<div>' + h + '<button type="button" class="zb3-tamam" data-kapa="1">Tamam</button></div>'; u.appendChild(d); return d; }
    function penKapa3() { const d = $('zb3-pen'); if (d) d.remove(); }
    function sec3() { const st = durum(), d = pen3(kmKit.secHTML((s) => (st.atan[kimlik(s)] || 0) >= turSay(), (s) => (st.zombi[kimlik(s)] ? '🧟' : ''), 'zombi')); if (d) kmKit.secBagla(d, () => { penKapa3(); guncelle(); }); }
    function harita3() { const st = durum(), y = st.yer || 0; pen3('<h2>🗺️ Şehir haritası</h2><p>Bir geceyi kazanınca sıradaki yere geçersiniz. Sınıf bir sonraki derste kaldığı yerden sürer.' + ((st.yt || 1) > 1 ? ' Bu ' + st.yt + '. sefer.' : '') + '</p><div class="zb3-har">' + YERLER.map((q, i) => '<button type="button" data-yer="' + i + '" class="' + (i < y ? 'gecti' : i === y ? 'simdi' : '') + '"><i>' + q.ik + '</i><b>' + esc(q.ad) + '</b><small>' + q.bi + ' ' + esc(q.boss) + '</small><em>' + (i < y ? '✓ kurtuldu' : i === y ? 'buradasınız' : '') + '</em></button>').join('') + '</div><p class="ince">Eğitmen: başka bir geceye dokununca orada yeni salgın başlar.</p>'); }
    function yerSec3(i) { const st = durum(); penKapa3(); if (i === st.yer) return; const f = () => { yerYaz(i, st.yt || 1); zamanTemizle(); ozelKapa(); _kilit = false; _st = yeniOyun(modOf(st)); kaydet(); kur3(); }; if (st.faz === 'oyun' && st.seri > 0 && typeof onayIste === 'function' && !document.fullscreenElement) onayIste('<b>' + YERLER[i].ik + ' ' + esc(YERLER[i].ad) + '</b> gecesi başlasın mı?<br><small>Bu salgın biter. Sporcu serileri silinmez.</small>', f, 'Başlat', 'Vazgeç'); else f(); }
    function menu3() { const st = durum(), a = atanSay(st), n = atabilenler().length; pen3('<h2>Zombi Salgını</h2><div class="zb3-men"><button type="button" id="zb3-m-har">🗺️ Şehir haritası</button><button type="button" id="zb-yeni-btn">↻ Baştan başla</button>' + (a > 0 && a < n ? '<button type="button" id="zb-bitir">🏁 Hep birlikte bitir<small>' + (n - a) + ' çocuk atmadan sonuç görünür</small></button>' : '') + '<button type="button" id="zb3-m-2b">🖼️ Sade görünüm<small>Bilgisayar zorlanıyorsa eski iki boyutlu ekran</small></button></div>'); }
    function nasil3() { soyle('kural'); const Y = yerOf(durum()); pen3('<h2>🧟 Zombi Salgını</h2><p class="zb3-koc">📣 “İyi atış panzehirdir: bir arkadaşını kurtarır!”</p><ol><li><b>Panzehir:</b> Hedef herkese göre. Yeni başlayana mavi, ortaya kırmızı, iyiye sarı. Kartta yazar.</li><li><b>Kurtar:</b> Panzehir vuran bir zombiyi iyileştirir. Zombi olan çocuk önce kendini kurtarır.</li><li><b>Dikkat:</b> Her atıştan sonra zombiler birini ' + (dostMu(durum()) ? 'sarar' : 'ısırır') + '. Isırılan oyundan çıkmaz, sırası gelince atar.</li><li><b>💡 Işık Bombası:</b> Sınıfın bütün panzehir okları doldurur. Dolunca helikopter atar.</li><li><b>' + Y.bi + ' ' + esc(Y.boss) + ':</b> Her seride yaklaşır, panzehir oku onu geri iter. Barikata varırsa ' + kralIsirik(durum()) + ' kişiyi ısırır.</li><li><b>Özel zombiler:</b> Üstünde kalp yazar. Birkaç çocuk birlikte durdurur.</li></ol><p>Herkes atınca <b>sağlamlar çoğunluktaysa</b> güneş doğar, sıradaki geceye geçersiniz.</p>'); }
    function son3(st) {
        const u = $('zb-uc'); if (!u || $('zb-son')) return; penKapa3(); const k = st.kazandi, l = st.finalAdlar || [], n = kalabalik().length, z = st.sonZ != null ? st.sonZ : zombiSay(st), Y = yerOf(st), sy = yerOku(), S = YERLER[sy.no], m = modOf(st), on = modOner(st), d = document.createElement('div'), bit = k && (st.yer || 0) === YERLER.length - 1;
        _bitti3 = true; d.id = 'zb-son'; d.className = 'zb3-son ' + (k ? 'kazandi' : 'kaybetti');
        d.innerHTML = '<div><small>' + Y.ik + ' ' + esc(Y.ad) + ' · herkes attı</small><h2>' + (bit ? 'ŞEHİR KURTULDU!' : k ? esc(Y.son) : dostMu(st) ? 'Zombi partisi!' : 'Barikat yıkıldı!') + '</h2><p><b class="s">' + (n - z) + '</b> sağlam · <b class="z">' + z + '</b> zombi' + (st.bombaSay ? ' · 💡 ' + st.bombaSay + ' ışık bombası' : '') + '</p>'
            + (k ? '<div class="zb3-yol">' + YERLER.map((q, i) => '<span class="' + (i <= (st.yer || 0) ? 'ok' : i === (st.yer || 0) + 1 ? 'sira' : '') + '">' + q.ik + '</span>').join('<i></i>') + '</div>' : '') + '<p class="ad">' + esc(l.join(' · ')) + '</p>'
            + '<div class="zb3-dug"><button type="button" class="ana" id="zb-yeni-son">' + (k ? '▶ Sıradaki gece: ' + S.ik + ' ' + esc(S.ad) : '⚔️ Rövanş: ' + Y.ik + ' ' + esc(Y.ad)) + '</button><button type="button" id="zb-mod-btn">' + MODLAR[m].ik + ' ' + esc(MODLAR[m].ad) + (on !== m ? ' · daha zoru var' : '') + '</button></div></div>';
        const yz = $('zb3-yazi'); if (yz) { clearTimeout(_yz3); yz.className = 'zb3-yazi'; yz.innerHTML = ''; }
        u.appendChild(d); const ul = $('zb3-ust'); if (ul) { ul.innerHTML = ''; ul._im = ''; } kmKit.kim($('zb3-kim'), { goster: false }); const sj = $('zb3-sarj'); if (sj) sj.hidden = true; const at = $('zb3-at'); if (at) at.textContent = '';
    }
    function alan3() {
        const k = $('zb-uc'); if (!k) { clearInterval(_olc3); ortamDur(); if (D3) { const d = D3; D3 = null; try { d.kapat(); } catch (e) { } } return; } const r = k.getBoundingClientRect(); if (!r.width) { ortamDur(); return; } const d = document.querySelector('#km-oyun-wrap .km-oyun-dok'), q = d && d.offsetParent ? d.getBoundingClientRect() : null; let sag = 0, alt = 0;
        if (q && q.width > 20 && q.height > 20) { if (q.width < r.width * .6) { if (q.left > r.left + r.width * .35) sag = Math.max(0, r.right - q.left); } else alt = Math.max(0, Math.min(r.height * .7, r.bottom - q.top)); } k.style.setProperty('--sag', sag + 'px'); k.style.setProperty('--alt', alt + 'px'); if (D3) D3.kenar(sag, alt);
        if (document.hidden || _bitti3 || !sesAcik() || !ic('ortam')) ortamDur(); else if (AC && AC.state === 'running') ortamBaslat();
    }
    function kur3(sus) {
        const p = panel(); if (!p) return; kapat3(); zamanTemizle(); duyuruKapa(); _ozelGosterilen = ''; _kilit = false; css3(); kmKit.css(); const st = durum(), no = _kurNo;
        p.innerHTML = '<div class="zb-sahne uc" data-mod="' + modOf(st) + '"><div class="zb3" id="zb-uc"><div class="zb3-tema"></div><div class="zb3-ust" id="zb3-ust"></div><div class="zb3-sol"><div class="zb3-kim" id="zb3-kim"></div><div class="zb3-alt2"><div class="zb3-sarj" id="zb3-sarj" title="Işık Bombası"><i>💡</i><span><b></b> panzehir oku<br>ışık bombasına</span></div></div></div><div class="zb3-yazi" id="zb3-yazi" aria-live="polite"></div><div class="zb3-yuk" id="zb3-yuk"><span>' + yerOf(st).ik + '</span>' + esc(yerOf(st).ad) + ' hazırlanıyor…</div></div></div>';
        const k = $('zb-uc'); p.onclick = tik3; guncelle(); clearInterval(_olc3); _olc3 = setInterval(alan3, 600);
        window.s3.hazir().then(() => new Promise((r) => setTimeout(r, 40))).then(() => { if (no !== _kurNo || !k.isConnected) return; D3 = window.zbS3.kur(k, { yer: durum().yer || 0, mod: modOf(durum()), kopunca: () => { if ($('zb-uc')) kur3(1); }, ses: { vur: () => { gurultu(.12, .16, 0, 1800, 'bandpass'); ton(880, .1, 0, 'triangle', .06); }, bos: () => gurultu(.1, .1, 0, 500), gum: () => SES.boom(), bomba: () => { SES.boom(); cinlama([1047, 1319, 1568, 2093], .15, .12); } } }); alan3(); guncelle(); })
            .catch((e) => { try { console.warn('zombi 3B', e); } catch (x) { } if (no === _kurNo) { try { localStorage.setItem('dag_zb_2b', '1'); } catch (x) { } zbSahneKur(); try { localStorage.removeItem('dag_zb_2b'); } catch (x) { } } }).then(() => { const y = $('zb3-yuk'); if (y && no === _kurNo) y.remove(); });
        try { const an = 'dag_km_kural_zombi3'; if (sus !== 1 && localStorage.getItem(an) !== bugun() && (!navigator.webdriver || window.__zb3 === 'kural')) { localStorage.setItem(an, bugun()); nasil3(); } } catch (e) { }
    }
    function tik3(e) {
        const b = e.target.closest ? e.target.closest('button') : null;
        if (!b) { if (e.target.id === 'zb3-pen') { sesKes(); return penKapa3(); } if (D3 && e.target.tagName === 'CANVAS') { if (_kilit) return; const r = $('zb-uc').getBoundingClientRect(), k = D3.kimVar(e.clientX - r.left, e.clientY - r.top), j = k ? liste().findIndex((s) => kimlik(s) === k) : -1; if (j >= 0) { D3.zipla(k); if (j !== aktifIndeks() && durum().faz === 'oyun') { kmKit.sec(j); guncelle(); } } } return; }
        if (b.dataset.zbmod) return modUygula(b.dataset.zbmod); if (b.dataset.yer) return yerSec3(+b.dataset.yer); if (b.dataset.kapa) { sesKes(); return penKapa3(); }
        const m = { 'zb3-harita': harita3, 'zb3-m-har': harita3, 'zb-mod-btn': modSec, 'zb-ms-kapa': modKapa, 'zb-nasil': nasil3, 'zb3-menu': menu3, 'zb-yeni-btn': () => { penKapa3(); yeniSor(); }, 'zb-yeni-son': yeniSor, 'zb-bitir': () => { penKapa3(); zbFinalZorla(); }, 'zb3-gec': () => { if (D3) D3.atla(); }, 'zb3-m-2b': () => { try { localStorage.setItem('dag_zb_2b', '1'); } catch (x) { } zbSahneKur(); } }[b.id]; if (m) m();
    }
    // bir serinin 3B oynatılması: hesap zbSeri'de bitti, burada ara durumlar sahneye verilir
    function seri3(X, bit, done) {
        const { st, s, key, puanlar, esik, bas, r, ik, ol, bm, kr, final, ozel } = X, dost = dostMu(st), ad = ilkAd(s.ad), adOf = (k) => (kasabaliMi(k) ? 'Bir kasabalı' : ilkAd(k.slice(k.indexOf('|') + 1))), cik = (z, l) => { const o = Object.assign({}, z); l.forEach((k) => delete o[k]); return o; }, gir = (z, l) => { const o = Object.assign({}, z); l.forEach((k) => { o[k] = 1; }); return o; };
        penKapa3(); _sus3 = true; try { guncelle3(Object.assign({}, st, { faz: 'oyun' })); } finally { _sus3 = false; } const z1 = cik(bas, r.iyilesen), z2 = ik && ik.kurtulan ? cik(z1, [ik.kurtulan]) : z1, z3a = ol ? cik(z2, ol.iyilesen) : z2, z3 = ol ? gir(z3a, ol.isirilan) : z3a, z4 = bm ? cik(z3, bm.iyilesen) : z3, z5 = gir(z4, r.isirilan), son = Object.assign({}, st.zombi), yol = kralYol(X.herkes.length), sinir = bombaSinir(X.herkes.length, puanlar.length);
        const hedefler = r.iyilesen.slice(); if (st.olay || (ol && ol.tip)) hedefler.push('olay'); hedefler.push('boss');
        const P = { key, bas, z1, z2, z3, z4, z5, son, oklar: puanlar.map((p) => ({ p, iyi: p >= esik })), hedefler, iyilesen: r.iyilesen, isirilan: r.isirilan, ikili: ik && ik.ikili ? { a: ik.ikili[0], b: ik.ikili[1], kurtulan: ik.kurtulan } : null, olay: ol && ol.tip ? ol : ol && ol.yeni ? { sonuc: null, isirilan: [], iyilesen: [] } : null, olayYeni: olay3(st.olay), bomba: bm ? { iyilesen: bm.iyilesen, boss: bm.d / yol } : null, boss: kr ? { h: kr.vardi ? 1 : kr.d / yol, geri: kr.d < kr.once && !kr.vardi, vardi: kr.vardi, isirilan: kr.isirilan } : null };
        let sj = bm ? null : (st.sarj || 0) - r.panzehir, dolu = bm ? sinir - r.panzehir : sj; sayac3(bas, kr ? kr.once : 0, Math.max(0, dolu)); const iyi3 = (l) => l.map(adOf).join(' ve ');
        const geri = (t, x) => {
            if (t === 'ok') { SES.ok(); if (x.iyi) { dolu++; sayac3(bas, null, Math.min(sinir, dolu)); } }
            else if (t === 'iyilesti') { SES.kurtar(); sayac3(z1); const h = r.iyilesen; yazi3(h[0] === key && h.length === 1 ? ad + ' iyileşti!' : iyi3(h.filter((k) => k !== key).length ? h.filter((k) => k !== key) : h) + ' kurtuldu!', h[0] === key && h.length === 1 ? 'Kendi panzehirini vurdu' : ad + (ozel ? ' özel atışla' : '') + ' kurtardı', 'iyi'); }
            else if (t === 'ikili') { SES.kurtar(); sayac3(z2); yazi3(adOf(ik.kurtulan) + ' kurtuldu!', '🤝 ' + adOf(P.ikili.a) + ' + ' + adOf(P.ikili.b) + ' birlikte: ' + ik.toplam + ' puan', 'iyi'); }
            else if (t === 'olay') { if (ol.sonuc === 'yenildi') { SES.boom(); SES.kurtar(); sayac3(z3a); yazi3(OLAYLAR[ol.tip].ad.replace(/^\S+ /, '') + ' durduruldu!', ol.iyilesen.length ? iyi3(ol.iyilesen) + ' kurtuldu' : 'Hep birlikte!', 'iyi'); } else if (ol.yeni) { SES.kral(); yazi3(OLAYLAR[ol.yeni].ad + ' GELİYOR!', st.olay.can + ' panzehir oku · ' + st.olay.sure + ' atıcı', 'kotu', 2300); soyle(ol.yeni); } }
            else if (t === 'olayisir') { if (dost) SES.saril(); else SES.isir(); sayac3(z3); yazi3(OLAYLAR[ol.tip].ad.replace(/^\S+ /, '') + ' barikatı geçti!', iyi3(ol.isirilan) + ' zombi oldu', 'kotu'); }
            else if (t === 'bombaGel') { yazi3('💡 IŞIK BOMBASI!', 'Bütün sınıf doldurdu', 'iyi', 2100); soyle('bomba'); sayac3(z3, null, sinir); }
            else if (t === 'bomba') { sayac3(z4, bm.d, st.sarj || 0); if (bm.iyilesen.length) yazi3(iyi3(bm.iyilesen) + ' kurtuldu!', 'Baş zombi geri kaçtı', 'iyi'); }
            else if (t === 'saldiri') { if (!dost) SES.atla(); }
            else if (t === 'isirdi') { if (dost) SES.saril(); else { SES.isir(); if (modOf(st) === 'korku') SES.ciglik(); } const o = $('zb-uc'); if (o) { o.classList.remove('isirik'); void o.offsetWidth; o.classList.add('isirik'); } sayac3(z5); yazi3(adOf(x) + (dost ? ' sarıldı!' : ' ısırıldı!'), r.dalga ? 'Yeni dalga geldi' : '', 'kotu', 1300); }
            else if (t === 'boss') { sayac3(z5, kr.vardi ? yol : kr.d); if (P.boss.geri) SES.ay(); else if (kr.vardi) { SES.kral(); yazi3(yerOf(st).bi + ' ' + buyuk(yerOf(st).boss), 'barikata vardı!', 'kotu', 2000); soyle('bas'); } else if (yol - kr.d <= 3) SES.kral(); }
            else if (t === 'bossIsir') { SES.isir(); sayac3(son); if (kr.isirilan.length) yazi3(kr.isirilan.map(adOf).join(', '), dost ? 'baş zombi sarıldı' : 'zombi oldu, baş zombi geri döndü', 'kotu', 1900); }
        };
        const no = _kurNo; D3.oynat(P, geri).catch((e) => { try { console.warn('zombi 3B seri', e); } catch (x) { } }).then(() => { if (no !== _kurNo) return bit(); if (final) { esitle3(Object.assign({}, st, { faz: 'oyun' })); return finalSahne(st, () => { _kilit = false; sonCiz(st); try { done(); } catch (e) { } if (panel()) guncelle(); }); } bit(); });
    }
    function css3() {
        if ($('zb3-css')) return; const s = document.createElement('style'); s.id = 'zb3-css'; const F = '"Lilita One","Baloo 2",system-ui,sans-serif'; if (!$('ddk-font')) { const l = document.createElement('link'); l.id = 'ddk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Special+Elite&display=swap'; document.head.appendChild(l); }
        s.textContent = `.zb3{position:absolute;inset:0;overflow:hidden;color:#fff;font-family:Nunito,system-ui,sans-serif;--sag:0px;--alt:0px;--z:rgba(12,16,34,.86)}.zb3 button{font:inherit;cursor:pointer}.zb3 button:focus-visible{outline:3px solid #fff;outline-offset:2px}
.zb3-tema{position:absolute;inset:0;z-index:1;pointer-events:none;box-shadow:inset 0 0 170px 30px rgba(4,4,20,.62)}.zb3.isirik .zb3-tema{animation:zb3I .6s ease-out}@keyframes zb3I{0%{box-shadow:inset 0 0 130px 24px rgba(140,255,60,.7)}}[data-mod=korku] .zb3-tema{box-shadow:inset 0 0 230px 80px rgba(60,0,4,.9)}[data-mod=dost] .zb3-tema{box-shadow:inset 0 0 150px 20px rgba(255,120,200,.4)}[data-mod=dost] .zb3.isirik .zb3-tema{animation:none}
.zb3-ust{position:absolute;z-index:4;left:12px;right:12px;top:10px;display:flex;gap:8px;align-items:stretch}.zb3-ust>button{min-height:52px;border:0;border-radius:16px;background:var(--z);color:#fff;font-weight:900;font-size:16px;padding:0 14px;white-space:nowrap}.zb3-ust .yer{text-align:left;line-height:1.1}.zb3-ust .yer b{display:block;font:400 clamp(17px,1.6vw,26px)/1.1 ${F}}.zb3-ust .yer small{font-size:13px;color:#c9d2f0}.zb3-ust>button.ana{background:#ffd23f;color:#231a00}
.zb3-say{flex:1;min-width:0;background:var(--z);border-radius:16px;padding:6px 16px;display:flex;flex-direction:column;gap:5px;justify-content:center}.zb3-sat{display:flex;align-items:center;gap:12px;font-weight:900;font-size:clamp(14px,1.15vw,19px)}.zb3-sat span{white-space:nowrap}.zb3-sat b{font:400 clamp(28px,2.9vw,50px)/.9 ${F};display:inline-block}.zb3-sat .z{color:#a8f05a}.zb3-sat .s{color:#8fd6ff}[data-mod=dost] .zb3-sat .z{color:#ffaad8}.zb3-sat b.zip{animation:zb3Z .45s cubic-bezier(.2,1.8,.4,1)}@keyframes zb3Z{0%{transform:scale(1.9)}}
.zb3-cubuk{position:relative;flex:1;height:clamp(14px,1.5vw,24px);border-radius:99px;background:#3a8fd0;overflow:hidden}.zb3-cubuk i{display:block;height:100%;background:#8edb3f;transition:width .5s}[data-mod=dost] .zb3-cubuk i{background:#ff8cc6}.zb3-cubuk u{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1px;background:#fff}.tehlike .zb3-say{box-shadow:0 0 0 3px #ff4d5e}
.zb3-bas{display:flex;align-items:center;gap:10px;font-weight:900;font-size:clamp(13px,1vw,17px);color:#ffb3ba;white-space:nowrap}.zb3-byol{flex:1;height:8px;border-radius:9px;background:rgba(255,255,255,.16)}.zb3-byol i{display:block;height:100%;border-radius:9px;width:var(--q,0%);background:#ff4d5e;transition:width .6s}.zb3-bas.yakin b{color:#fff;background:#e0253a;border-radius:8px;padding:0 8px}
.zb3-sol{position:absolute;z-index:3;left:12px;top:104px;display:flex;flex-direction:column;gap:8px;align-items:flex-start;pointer-events:none}.zb3-sol>*{pointer-events:auto}.zb3-kim{font-size:clamp(5.4px,.6vw,9.4px);width:41em}.zb3-kim[hidden]{display:none}.zb3-nok{display:inline-block;width:.85em;height:.85em;border-radius:50%;margin-right:.35em;vertical-align:-.06em;border:2px solid #fff}.zb3-alt2{display:flex;gap:8px;align-items:center}
.zb3-sarj{display:flex;align-items:center;gap:9px;background:var(--z);border-radius:99px;padding:5px 16px 5px 5px;font-weight:800;font-size:13.5px;line-height:1.15;--q:0}.zb3-sarj[hidden]{display:none}.zb3-sarj i{font-style:normal;font-size:23px;width:48px;height:48px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle,#1a2340 58%,transparent 60%),conic-gradient(#ffe14a calc(var(--q)*360deg),rgba(255,255,255,.2) 0);transition:background .3s}.zb3-sarj b{font:400 20px/1 ${F};color:#ffe14a}
.zb3-yazi{position:absolute;z-index:5;left:0;right:var(--sag);top:17%;text-align:center;pointer-events:none;opacity:0;transition:opacity .25s}.zb3-yazi.ac{opacity:1;animation:zb3Y .38s cubic-bezier(.2,1.5,.4,1)}@keyframes zb3Y{0%{transform:scale(.55)}}.zb3-yazi b{display:block;font:400 clamp(32px,4.9vw,92px)/1 ${F};text-shadow:0 .05em 0 #0c1022,0 0 .35em rgba(6,8,24,.95)}.zb3-yazi span{display:inline-block;margin-top:.35em;font-weight:900;font-size:clamp(16px,1.7vw,30px);background:var(--z);border-radius:99px;padding:.18em .9em}.zb3-yazi.iyi b{color:#d6ff7a}.zb3-yazi.kotu b{color:#ff8f7a}
.zb3-yuk{position:absolute;inset:0;z-index:6;display:grid;place-content:center;text-align:center;font-weight:900;font-size:20px;background:#0c1022}.zb3-yuk span{font-size:64px}
.zb3-pen{position:absolute;inset:0;z-index:8;display:grid;place-items:center;background:rgba(5,8,22,.66);padding:12px calc(var(--sag) + 12px) calc(var(--alt) + 12px) 12px}.zb3-pen>div{max-height:100%;overflow:auto;background:#fff8e6;color:#2a2014;border-radius:22px;padding:18px 22px;max-width:780px;width:100%;box-sizing:border-box}.zb3-pen h2{margin:0 0 8px;font:400 30px/1.1 ${F}}.zb3-pen p,.zb3-pen li{font-size:16px;font-weight:700;line-height:1.4;margin:0 0 6px}.zb3-pen ol{padding-left:1.2em;margin:8px 0}.zb3-koc{color:#8a3a00}.zb3-pen .ince{font-size:14px;color:#6b5a40}.zb3-tamam{position:sticky;bottom:0;display:block;width:100%;min-height:52px;margin-top:12px;border:0;border-radius:14px;background:#ff7a1a;color:#231000;font-weight:900!important;font-size:18px!important}
.zb3-har{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:10px 0}.zb3-har button{border:4px solid transparent;border-radius:16px;background:#e3d8bd;color:#2a2014;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:2px}.zb3-har i{font-style:normal;font-size:38px;line-height:1}.zb3-har b{font:400 19px/1.1 ${F}}.zb3-har small{font-weight:800;font-size:13px}.zb3-har em{font-style:normal;font-weight:900;font-size:13px;min-height:1.2em}.zb3-har .gecti{background:#bfe8a0}.zb3-har .simdi{border-color:#ff7a1a;background:#ffe2a8}
.zb3-men{display:grid;gap:8px}.zb3-men button{min-height:54px;border:0;border-radius:14px;background:#e9dcbc;color:#2a2014;font-weight:900;font-size:17px;text-align:left;padding:8px 16px}.zb3-men small{display:block;font-size:13px;font-weight:700}
.zb3-son{position:absolute;z-index:7;left:0;right:var(--sag);top:14px;display:flex;justify-content:center;padding:0 14px;pointer-events:none}.zb3-son>div{pointer-events:auto;text-align:center;background:var(--z);border-radius:24px;padding:12px 26px 16px;max-width:900px}.zb3-son small{font-weight:900;font-size:15px;color:#c9d2f0}.zb3-son h2{margin:0;font:400 clamp(30px,3.7vw,66px)/1 ${F};color:#ffe14a}.zb3-son.kaybetti h2{color:#a8f05a}.zb3-son p{margin:6px 0;font-weight:900;font-size:clamp(16px,1.5vw,24px)}.zb3-son p b{font:400 1.5em/1 ${F}}.zb3-son .s{color:#8fd6ff}.zb3-son .z{color:#a8f05a}.zb3-son .ad{max-height:2.6em;overflow:hidden;line-height:1.3;font-size:clamp(12.5px,.95vw,16px);font-weight:800;color:#dfe5fa}
.zb3-yol{display:flex;align-items:center;justify-content:center;margin:6px 0}.zb3-yol span{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;font-size:23px;background:rgba(255,255,255,.12);filter:grayscale(1);opacity:.6}.zb3-yol span.ok{background:#3f9e4a;filter:none;opacity:1}.zb3-yol span.sira{background:#ff7a1a;filter:none;opacity:1;animation:zb3N 1s infinite alternate}.zb3-yol i{width:20px;height:5px;background:rgba(255,255,255,.25)}@keyframes zb3N{to{transform:scale(1.16)}}
.zb3-dug{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.zb3-dug button{min-height:56px;border:0;border-radius:16px;padding:0 20px;font-weight:900;font-size:17px;background:rgba(255,255,255,.16);color:#fff}.zb3-dug .ana{background:#ff7a1a;color:#231000;font-size:clamp(18px,1.6vw,24px)}
.zb3 .zb-modsec{padding-right:calc(var(--sag) + 8px);padding-bottom:calc(var(--alt) + 8px)}
@media (max-width:860px){.zb3-ust{flex-wrap:wrap;gap:6px;left:8px;right:8px;top:8px}.zb3-ust>button{min-height:44px;font-size:14px;padding:0 11px}.zb3-ust .yer{flex:1}.zb3-say{order:9;flex:0 0 100%;box-sizing:border-box;padding:5px 12px}.zb3-sol{top:150px;left:8px}.zb3-kim{font-size:5px}.zb3-kim .kk-sonra{display:none}.zb3-kim{width:auto}.zb3-sarj span{font-size:0}.zb3-sarj b{font-size:18px}.zb3-sarj{padding-right:12px}.zb3-sarj i{width:40px;height:40px}.zb3-yazi{top:33%}.zb3-pen>div{padding:14px}.zb3-son .ad{display:none}.zb3-son>div{padding:10px 14px}.zb3-yol span{width:36px;height:36px;font-size:18px}.zb3-yol i{width:10px}}`;
        document.head.appendChild(s);
    }
    function zbSahneKur() {
        const p = panel(); if (!p) return; css(); zamanTemizle(); _kilit = false; _kur = ''; if (ucMu()) return kur3(); kapat3();
        p.innerHTML = '<div class="zb-sahne"><canvas id="zb-zemin" aria-hidden="true"></canvas><canvas id="zb-canli" aria-hidden="true"></canvas><div class="zb-tema" id="zb-tema" aria-hidden="true"></div><div id="zb-icerik"></div><canvas id="zb-efekt" aria-hidden="true"></canvas></div>'; _fx = []; _okEf = []; _npc = []; _sah = { w: 0, h: 0, bar: 0, ufuk: 0, anahtar: '' };
        p.onclick = (e) => {
            const t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
            if (t.getAttribute('data-zbmod')) modUygula(t.getAttribute('data-zbmod')); else if (t.id === 'zb-mod-btn') modSec(); else if (t.id === 'zb-ms-kapa') modKapa(); else if (t.id === 'zb-nasil') nasil(); else if (t.id === 'zb-yeni-btn' || t.id === 'zb-yeni-son') yeniSor(); else if (t.id === 'zb-bitir') zbFinalZorla();
        };
        guncelle(); sahneOlc();
        if (window.ResizeObserver) { if (p._zbRo) p._zbRo.disconnect(); p._zbRo = new ResizeObserver(() => { const kp = $('zb-kalabalik'); if (!kp) return void sahneOlc(); kp.classList.remove('gecis'); yerlesim(); requestAnimationFrame(() => requestAnimationFrame(() => { if (kp.isConnected && !azHareket()) kp.classList.add('gecis'); })); }); p._zbRo.observe(p); }
        if (!_raf && !azHareket()) _raf = requestAnimationFrame(dongu); else if (azHareket()) canliCiz(performance.now());
    }
    function css() {
        if ($('zb-css')) return; const st = document.createElement('style'); st.id = 'zb-css';
        st.textContent = '.km-oyun-panel-zombi{padding:0;background:#0A1226;overflow:hidden;font-family:"Manrope",system-ui,sans-serif}'
            + '.zb-sahne{position:absolute;inset:0;color:#F2F6EE;overflow:hidden;background:#0A1226}#zb-zemin,#zb-canli,#zb-efekt{position:absolute;left:0;top:0;width:100%;height:100%;display:block;max-width:none}#zb-efekt{z-index:2;pointer-events:none}'
            + '#zb-icerik{position:absolute;inset:0;z-index:1;box-sizing:border-box;padding:10px min(440px,41%) 10px 14px}'
            + '.zb-oyun{position:relative;height:100%;display:flex;flex-direction:column;gap:6px;min-height:0}'
            + '.zb-ust{flex:none;position:relative;z-index:70;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:4px 10px;border-radius:12px;background:rgba(5,9,8,.72)}'
            + '.zb-say{display:flex;flex-direction:column;align-items:center;min-width:76px;line-height:1}.zb-say b{font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(44px,6vw,68px);font-weight:800;font-variant-numeric:tabular-nums}.zb-say span{font-size:13px;font-weight:800;letter-spacing:.08em}.zb-say.z b,.zb-say.z span{color:#9BEA5A}.zb-say.s b,.zb-say.s span{color:#7CCBFF}'
            + '.zb-cubuk{height:18px;border-radius:9px;background:#3A7FB8;overflow:hidden}.zb-cubuk i{display:block;height:100%;background:#7FD63F;transition:width .5s}'
            + '.zb-bilgi{display:flex;flex-wrap:wrap;gap:2px 14px;margin-top:6px;font-size:clamp(13px,1.45vw,17px);font-weight:700;color:#DCE6D6;align-items:baseline}.zb-bilgi b{font-family:"Barlow Condensed",sans-serif;font-size:clamp(22px,2.6vw,32px);font-weight:800;color:#FFC24B}.zb-kl{color:#FFB199}'
            + '.zb-kalabalik{flex:1;min-height:0;position:relative}#zb-barikat{position:absolute;z-index:50;pointer-events:none;display:block;max-width:none}.zb-npc{position:absolute;display:block;pointer-events:none;transition:left .36s ease-in,top .36s ease-in,opacity .2s}.zb-npc .zb-svg{height:100%}.zb-npc .zb-spr.z{display:block}.zb-npc .zb-spr.n{display:none}#zb-barikat.yikil{transition:transform 1.4s cubic-bezier(.5,0,.9,.5),opacity 1.4s;transform:translateY(60%) rotate(2deg);opacity:0}.zb-kalabalik.sars{animation:zb-sars .4s}.zb-kalabalik.gecis .zb-kisi{transition:left 1s ease-in-out,top 1s ease-in-out,width .5s,height .5s}'
            + '.zb-kisi{position:absolute;min-width:0;min-height:44px;padding:0;border:0;background:transparent;color:#F2F6EE;font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:1px}'
            + '.zb-kafa{position:relative;flex:1;min-height:0;width:100%;display:flex;align-items:flex-end;justify-content:center}.zb-svg{position:relative;display:block;height:100%;aspect-ratio:26/36;max-width:100%;filter:drop-shadow(0 3px 0 rgba(0,0,0,.45))}.zb-spr{position:absolute;inset:0;display:block;background-size:200% 100%;background-repeat:no-repeat;image-rendering:pixelated}.zb-spr.z{display:none}.zombi>.zb-svg .zb-spr.z,.zombi .zb-kafa .zb-spr.z{display:block}.zombi>.zb-svg .zb-spr.n,.zombi .zb-kafa .zb-spr.n{display:none}'
            + '.zb-ad{flex:none;max-width:100%;font-size:var(--ad,13px);font-weight:800;line-height:1.15;padding:1px 6px;border-radius:7px;background:rgba(8,12,12,.78);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zb-kisi.zombi .zb-ad{color:#BDF58C}'
            + '.zb-tik:empty{display:none}.zb-kisi.atti .zb-ad:before{content:"✓ ";color:#FFC24B}'
            + '.zb-sira{display:none;position:absolute;top:-2px;left:50%;transform:translateX(-50%);padding:1px 8px;border-radius:6px;background:#FFC24B;color:#1A1000;font-style:normal;font-size:12px;font-weight:800;z-index:2}.zb-kisi.aktif .zb-sira{display:block}.zb-kisi.aktif .zb-ad{background:#FFC24B;color:#1A1000}.zb-kisi.aktif .zb-svg{filter:drop-shadow(0 0 7px #FFC24B)}'
            + '.zb-duyuru{position:absolute;left:0;right:0;z-index:95;text-align:center;font-family:"Barlow Condensed",Impact,sans-serif;font-weight:800;font-size:clamp(22px,3vw,38px);line-height:1.05;padding:6px 12px;border-radius:10px;background:rgba(6,10,10,.88);color:#fff;opacity:0;pointer-events:none;transform:scale(.94);transition:opacity .12s,transform .12s}.zb-duyuru.ac{opacity:1;transform:none}.zb-duyuru.iyi{color:#FFD86B}.zb-duyuru.kotu{color:#9BEA5A}'
            + '.zb-ok{position:absolute;z-index:90;width:44px;height:5px;margin:-2px 0 0 -22px;background:#FFE9B0;border-radius:2px;transform-origin:center;pointer-events:none}'
            + '.zb-yan{position:absolute;z-index:70;left:100%;top:0;margin-left:16px;width:min(390px,56vw);box-sizing:border-box;padding:8px 10px;border-radius:12px;background:rgba(5,9,8,.72);display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center}.zb-yan-hedef{flex:none;width:112px}.zb-yan-hedef svg{display:block;width:100%}.zb-yan-hedef .m{fill:#2F7FD6}.zb-yan-hedef .k{fill:#E23B2E}.zb-yan-hedef .s{fill:#F5D32A}.zb-yan-hedef[data-esik="7"] .m,.zb-yan-hedef[data-esik="9"] .m,.zb-yan-hedef[data-esik="9"] .k{fill:#2A3430}'
            + '.zb-yan-yazi{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.zb-yan-yazi small{font-size:13px;font-weight:800;letter-spacing:.1em;color:#C9D4C4}.zb-yan-yazi b{font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(34px,4.4vw,56px);font-weight:800;line-height:1;color:#FFC24B;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.zb-yan-yazi span{font-size:clamp(15px,1.5vw,19px);font-weight:800;line-height:1.25}.zb-sira-hud{display:none}'
            + '.zb-arac{display:flex;flex-wrap:wrap;gap:6px;width:100%}.zb-kucuk{min-width:44px;height:44px;border-radius:22px;border:1px solid #3B4A44;background:#17211E;color:#F2F6EE;font:inherit;font-weight:800;cursor:pointer}.zb-kucuk[hidden]{display:none}.zb-kucuk.genis{padding:0 14px;font-size:13px}'
            + '.zb-son{height:100%;overflow-y:auto;display:flex;flex-direction:column;justify-content:flex-start;gap:8px;box-sizing:border-box;padding:10px 14px;border-radius:14px;background:rgba(5,9,8,.68)}.zb-son-kal{flex:none;display:flex;flex-wrap:wrap;gap:2px 6px;padding-top:4px}.zb-son-kisi{display:block;height:58px}.zb-son-kisi .zb-svg{height:100%}.zb-son-kisi.zombi .zb-spr.z{display:block}.zb-son-kisi.zombi .zb-spr.n{display:none}.zb-et{font-size:clamp(13px,1.5vw,17px);font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#DCE6D6}.zb-son h2{margin:0;font-family:"Barlow Condensed",Impact,sans-serif;font-weight:800;font-size:clamp(44px,6vw,80px);line-height:.92}.zb-son.kazandi h2{color:#FFD86B}.zb-son.kaybetti h2{color:#9BEA5A}.zb-sonuc{margin:0;font-size:clamp(20px,2.6vw,32px);font-weight:700}.zb-sonuc b{font-family:"Barlow Condensed",sans-serif;font-size:1.3em}.zb-cumle{margin:0;font-size:clamp(17px,2vw,24px);font-weight:700;color:#DCE6D6}'
            + '.zb-adlar{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:rgba(8,12,12,.72)}.zb-adlar small{font-size:12.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#B9C6B3}.zb-adlar span{font-size:clamp(14px,1.45vw,18px);font-weight:700;line-height:1.4}.zb-buyuk{flex:none;align-self:flex-start;min-height:60px;padding:0 30px;border-radius:30px;border:0;background:#FFC24B;color:#1A1000;font:inherit;font-size:18px;font-weight:800;cursor:pointer}'
            + '.zb-ozel{position:absolute;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:clamp(4px,1.4vh,14px);padding:12px;background:radial-gradient(circle,rgba(42,15,58,.88),rgba(5,3,10,.9) 70%);cursor:pointer;animation:zb-oz-gel .45s ease}'
            + '.zb-oz-ust{font-size:clamp(14px,2vw,24px);font-weight:900;letter-spacing:.3em;color:#E3B6FF}.zb-oz-ik{font-size:clamp(64px,13vw,150px);line-height:1}.zb-oz-ad{font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(48px,9vw,120px);font-weight:800;line-height:.95;color:#fff;text-shadow:0 0 24px #B26BFF}'
            + '.zb-oz-gorev{font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(26px,4.6vw,60px);font-weight:800;line-height:1.05;color:#FFE066;max-width:95%}.zb-oz-kolay{display:flex;align-items:center;gap:10px;font-size:clamp(17px,2.4vw,30px);font-weight:800;padding:6px 18px;border-radius:30px;background:rgba(255,255,255,.1)}.zb-oz-kolay i{width:1.3em;height:1.3em;border-radius:50%;background:#2F7FD6;box-shadow:0 0 0 4px rgba(255,255,255,.2)}.zb-oz-alt{font-size:13px;color:#B9B2C9}'
            + '@keyframes zb-oz-gel{from{opacity:0;transform:scale(1.12)}}@media(prefers-reduced-motion:no-preference){.zb-oz-ik{animation:zb-zipla 1s ease-in-out infinite}}'
            + '.zb-mod-btn{border-color:#6B5A2A;background:#2A2410;color:#FFE08A}.zb-mod-btn .dag-yeni{margin-left:6px}'
            + '.zb-modsec{position:absolute;inset:0;z-index:210;display:flex;align-items:center;justify-content:center;padding:8px;background:rgba(3,6,8,.72)}.zb-ms-kutu{width:min(760px,100%);max-height:100%;overflow-y:auto;box-sizing:border-box;padding:12px 14px;border-radius:16px;background:#101A17;border:1px solid #2E3D37;display:flex;flex-direction:column;gap:8px}'
            + '.zb-ms-bas{display:flex;align-items:center;justify-content:space-between}.zb-ms-bas h3{margin:0;font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(26px,3vw,36px);font-weight:800}.zb-ms-kutu>small,.zb-son-mod small{font-size:12.5px;font-weight:800;letter-spacing:.1em;color:#B9C6B3}.zb-ms-not{margin:0;font-size:13px;color:#B9C6B3}'
            + '.zb-ms-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:8px}.zb-ms-kart{min-height:64px;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;padding:8px 12px;border-radius:12px;border:2px solid #2E3D37;background:#17211E;color:#F2F6EE;font:inherit;cursor:pointer}.zb-ms-kart b{display:flex;align-items:center;flex-wrap:wrap;gap:6px;font-size:clamp(17px,1.9vw,22px);font-weight:800}.zb-ms-kart b i{font-style:normal;font-size:1.3em}.zb-ms-kart em{font-style:normal;font-size:12px;padding:1px 7px;border-radius:8px;background:#FFC24B;color:#1A1000}.zb-ms-kart span{font-size:13px;line-height:1.3;color:#C9D4C4}.zb-ms-kart.secili{border-color:#FFC24B;background:#2A2410}'
            + '.zb-ms-kart[data-g="korku"]{background:#220B0E;border-color:#5A1A20}.zb-ms-kart[data-g="dost"]{background:#2A1626;border-color:#6B3A5E}.zb-ms-kart[data-g="kabus"]{background:#1F0F14}.zb-ms-kart.secili[data-g]{border-color:#FFC24B}.zb-son-mod{flex:none;display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:12px;background:rgba(8,12,12,.72)}'
            + '.zb-tema{position:absolute;inset:0;pointer-events:none;display:none}.zb-tema.flas{display:block}'
            + '.zb-sahne[data-mod="korku"] #zb-zemin,.zb-sahne[data-mod="korku"] #zb-canli{filter:brightness(.5) saturate(.45) hue-rotate(-35deg)}.zb-sahne[data-mod="korku"] .zb-tema{display:block;background:radial-gradient(ellipse at 50% 42%,transparent 22%,rgba(80,0,0,.5) 68%,rgba(0,0,0,.88)),linear-gradient(to top,rgba(150,12,12,.4),transparent 45%)}'
            + '.zb-sahne[data-mod="korku"] .zb-kisi.zombi .zb-svg{filter:drop-shadow(0 0 9px rgba(255,30,30,.9))}.zb-sahne[data-mod="korku"] .zb-say.z b,.zb-sahne[data-mod="korku"] .zb-say.z span,.zb-sahne[data-mod="korku"] .zb-duyuru.kotu{color:#FF5A5A}'
            + '.zb-sahne[data-mod="kabus"] #zb-zemin{filter:hue-rotate(-55deg) saturate(1.5) brightness(.8)}.zb-sahne[data-mod="kabus"] .zb-tema{display:block;background:linear-gradient(rgba(150,0,30,.28),transparent 55%)}'
            + '.zb-sahne[data-mod="dost"] #zb-zemin,.zb-sahne[data-mod="dost"] #zb-canli{filter:sepia(.3) saturate(1.5) hue-rotate(-30deg) brightness(1.4)}.zb-sahne[data-mod="dost"] .zb-tema{display:block;background:linear-gradient(rgba(255,150,205,.24),rgba(255,214,140,.14))}'
            + '.zb-sahne[data-mod="dost"] .zombi .zb-svg,.zb-sahne[data-mod="dost"] .zb-npc .zb-svg{filter:hue-rotate(185deg) saturate(1.2) drop-shadow(0 0 7px #FF9BCF)}.zb-sahne[data-mod="dost"] .zb-kisi.zombi .zb-kafa:after{content:"💗";position:absolute;top:-4px;right:6%;font-size:clamp(12px,1.6vw,20px);z-index:3}'
            + '.zb-sahne[data-mod="dost"] .zb-say.z b,.zb-sahne[data-mod="dost"] .zb-say.z span,.zb-sahne[data-mod="dost"] .zb-duyuru.kotu,.zb-sahne[data-mod="dost"] .zb-kisi.zombi .zb-ad{color:#FFB3DA}.zb-sahne[data-mod="dost"] .zb-cubuk i{background:#FF8CC6}'
            + '@media(prefers-reduced-motion:no-preference){.zb-sahne[data-mod="korku"] .zb-tema{animation:zb-simsek 11s infinite}.zb-tema.flas{animation:zb-flas .7s ease-out!important}.zb-sahne[data-mod="dost"] .zb-kisi.zombi .zb-kafa:after{animation:zb-zipla 1.4s ease-in-out infinite}}'
            + '@keyframes zb-simsek{0%,88%,100%{opacity:1}89%{opacity:.35}90%{opacity:1}91.5%{opacity:.5}93%{opacity:1}}@keyframes zb-flas{0%{background:rgba(255,0,0,.55)}100%{background:transparent}}'
            + '.zb-kral{flex:none;position:relative;z-index:69;display:flex;align-items:center;gap:10px;padding:4px 10px;border-radius:12px;background:rgba(20,5,8,.72);border:1px solid rgba(255,77,94,.35);--dolu:0%}.zb-kral[hidden]{display:none}.zb-kral.yakin{border-color:#FF4D5E;box-shadow:0 0 18px rgba(255,77,94,.45)}'
            + '.zb-kr-yol{position:relative;flex:1;min-width:0;height:clamp(44px,6.5vh,64px);border-radius:10px;background:repeating-linear-gradient(90deg,#5A4330 0 18px,#46331F 18px 21px);box-shadow:inset 0 -6px 0 rgba(0,0,0,.35)}.zb-kr-yol:before{content:"";position:absolute;left:0;top:0;bottom:0;width:var(--dolu);background:linear-gradient(90deg,rgba(255,77,94,.05),rgba(255,77,94,.45));border-radius:10px;transition:width .6s}'
            + '.zb-kr-bas{position:absolute;left:4px;top:50%;transform:translateY(-50%);font-size:18px;opacity:.7}.zb-kr-cati{position:absolute;right:6px;top:50%;transform:translateY(-50%);font-weight:900;font-size:clamp(12px,1.3vw,15px);color:#FFD86B;background:rgba(0,0,0,.5);border-radius:8px;padding:2px 8px}'
            + '.zb-kr-k{position:absolute;bottom:2px;height:118%;aspect-ratio:32/40;transition:left .7s cubic-bezier(.4,1.4,.6,1)}.zb-kr-k i,.zb-kral-buyuk i{position:absolute;inset:0;display:block;background-size:200% 100%;image-rendering:pixelated;filter:drop-shadow(0 3px 0 rgba(0,0,0,.5))}.zb-kr-k.yakin i{filter:drop-shadow(0 0 10px #FF4D5E)}'
            + '.zb-kr-yazi{flex:none;display:flex;flex-direction:column;align-items:flex-end;line-height:1}.zb-kr-yazi small{font-size:11px;font-weight:900;letter-spacing:.1em;color:#FF9AA5}.zb-kr-yazi b{font-family:"Barlow Condensed",Impact,sans-serif;font-size:clamp(24px,3vw,36px);font-weight:800;color:#FF6B78}'
            + '.zb-kral-buyuk{position:absolute;z-index:96;width:clamp(120px,22vh,230px);aspect-ratio:32/40;transform:translate(-50%,-60%);pointer-events:none;animation:zb-kral-gel 2.6s ease-in-out forwards}'
            + '@keyframes zb-kral-gel{0%{transform:translate(-50%,-160%) scale(.4);opacity:0}25%{transform:translate(-50%,-60%) scale(1.15);opacity:1}35%{transform:translate(-50%,-55%) scale(1) rotate(-6deg)}50%{transform:translate(-50%,-58%) rotate(6deg)}75%{transform:translate(-50%,-58%) rotate(-4deg);opacity:1}100%{transform:translate(-50%,-180%) scale(.5);opacity:0}}'
            + '.zb-balon{position:absolute;z-index:97;transform:translate(-50%,-100%);max-width:240px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#F4FFE9;color:#173A10;border:2px solid #2E6B1F;border-radius:14px;padding:4px 10px;font-weight:900;font-size:clamp(12px,1.35vw,17px);pointer-events:none;animation:zb-balon 2.6s ease-out forwards}'
            + '.zb-balon:after{content:"";position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);border:6px solid transparent;border-top-color:#2E6B1F}.zb-balon.iyi{background:#FFF7D6;color:#4A3200;border-color:#FFC24B}.zb-balon.iyi:after{border-top-color:#FFC24B}.zb-balon.dost{background:#FFE6F3;color:#6B1446;border-color:#FF8CC6}.zb-balon.dost:after{border-top-color:#FF8CC6}'
            + '.zb-balon.kral{background:#FFE7EA;color:#5B0D18;border-color:#FF4D5E;font-size:clamp(13px,1.5vw,19px);transform:translate(-20%,-100%)}.zb-balon.kral:after{border-top-color:#FF4D5E;left:20%}'
            + '@keyframes zb-balon{0%{opacity:0;margin-top:8px}10%{opacity:1;margin-top:0}82%{opacity:1}100%{opacity:0;margin-top:-12px}}'
            + '@media(prefers-reduced-motion:no-preference){.zb-kr-k i,.zb-kral-buyuk i{animation:zb-kare .6s steps(2,jump-end) infinite}.zb-kr-k.geri{animation:zb-kr-geri .7s}.zb-kr-k.adim{animation:zb-kr-adim .5s}.zb-kisi.zombi.boo .zb-svg{animation:zb-boo .9s ease-out}}'
            + '@keyframes zb-kr-geri{0%{transform:none}30%{transform:rotate(-18deg) translateX(-8%)}60%{transform:rotate(10deg)}100%{transform:none}}@keyframes zb-kr-adim{50%{transform:translateY(-12%)}}@keyframes zb-boo{0%{transform:none}35%{transform:scale(1.3) translateY(8%) rotate(-6deg)}60%{transform:scale(1.2) rotate(5deg)}100%{transform:none}}'
            + '.zb-kisi.kasabali{cursor:default}.zb-kisi.kasabali .zb-ad{opacity:.6;font-weight:700}'
            + '.zb-sahne button:focus-visible{outline:3px solid #FFC24B;outline-offset:2px}'
            + '@media(prefers-reduced-motion:no-preference){.zb-spr{animation:zb-kare 1.3s steps(2,jump-end) infinite}.zombi .zb-spr{animation-duration:.7s}.zb-son.kazandi .zb-son-kisi:not(.zombi) .zb-svg{animation:zb-zipla .8s ease-in-out infinite;animation-delay:calc(var(--g) * -.11s)}@keyframes zb-kare{from{background-position:0 0}to{background-position:200% 0}}.zb-kisi.zombi .zb-svg{animation:zb-sal 1.5s ease-in-out infinite;transform-origin:50% 100%}.zb-kisi.isirildi .zb-svg{animation:zb-isir .9s}.zb-kisi.kurtuldu .zb-svg{animation:zb-kurtul .9s}.zb-kisi.aktif:not(.zombi) .zb-svg{animation:zb-zipla .9s ease-in-out infinite}@keyframes zb-sal{0%,100%{transform:rotate(-6deg) translateY(0)}25%{transform:rotate(1deg) translateY(-3%)}50%{transform:rotate(6deg) translateY(0)}75%{transform:rotate(-1deg) translateY(-2%)}}@keyframes zb-zipla{0%,100%{transform:none}50%{transform:translateY(-6%)}}@keyframes zb-isir{0%{transform:scale(1)}20%{transform:scale(1.28) rotate(-8deg)}40%{transform:scale(1.1) rotate(8deg)}60%{transform:scale(1.22) rotate(-5deg)}100%{transform:none}}@keyframes zb-kurtul{0%{transform:scale(.8)}35%{transform:scale(1.35) translateY(-12%)}100%{transform:none}}@keyframes zb-sars{20%{transform:translateX(9px)}45%{transform:translateX(-8px)}70%{transform:translateX(5px)}}}'
            + '.zb-kisi.ikili .zb-svg{filter:drop-shadow(0 0 16px #7FD3FF) drop-shadow(0 0 6px #fff)}.zb-kisi.ikili .zb-ad{background:#7FD3FF;color:#06223a}.zb-kisi.kurtuldu .zb-svg{filter:drop-shadow(0 0 14px #FFD86B)}.zb-kisi.isirildi .zb-svg{filter:drop-shadow(0 0 14px #9BEA5A)}'
            + '@media(max-width:860px){#zb-icerik{padding:8px 8px 8px}.zb-say{min-width:58px}.zb-sira-hud{display:inline}.zb-yan{position:relative;left:auto;margin:0;width:100%;flex:none;gap:6px 10px;padding:4px 8px}.zb-yan-hedef{width:52px}.zb-yan-yazi small,.zb-yan-yazi b{display:none}.zb-yan-yazi span{font-size:14px}.zb-arac{width:auto}}';
        document.head.appendChild(st);
    }
    window.zbSahneKur = zbSahneKur;
    window.zbGuncelle = guncelle;
    window.zbSeri = zbSeri;
    window.zbAnlik = () => JSON.parse(JSON.stringify(durum()));
    window.zbGeriYukle = (k) => { if (!k) return; zamanTemizle(); duyuruKapa(); ozelKapa(); _ozelGosterilen = ''; _kilit = false; _st = k; _kn = konum(); kaydet(); { const y = yerOku(); if (k.yer != null && k.faz === 'oyun' && (y.no !== k.yer || y.tur !== (k.yt || 1))) yerYaz(k.yer, k.yt || 1); } if ($('zb-uc')) { if (D3) D3.atla(); if (k.faz === 'oyun' && ($('zb-son') || _bitti3)) kur3(1); else guncelle(); } else if ($('zb-icerik')) { if (k.faz === 'oyun' && !$('zb-oyun')) $('zb-icerik').innerHTML = ''; guncelle(); } };
    window.zbSporcu = (g, ad) => (durum().kurtardi || {})[g + '|' + ad] || 0;
    window.zbAyarUygula = () => { if ($('zb-icerik')) guncelle(); };
    window.zbFinalZorla = zbFinalZorla;
    window.zbDurum = durum;
    window._zbIc = { kralHiz, YERLER, OLAYLAR, bombaAdim, bombaSinir, olayAdim, salginBaslat, yerOku, yerYaz, D: () => D3, kilit: () => _kilit, ikiliHesapla, ikiliEsik, esikOf, panzehirSay, baslangicSay, isirikSay, kazandi, adimHesapla, ISIRIK_ARALIK, MODLAR, kuralOf, kralAdim, kralYol, kralIsirik, KRAL_ADIM };
    window.zbModSec = modUygula;
})();
