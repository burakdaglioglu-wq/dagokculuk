/* ================================================================================================
   🗺️⚔️🏯 MACERA 3B — üç yeni Oyunlar teması (2026-12-05, v504). Kullanıcı: "bu yaptığın oyunları geliştirelim" → sorunlar
   "hep aynı, tekrar ediyor · sıradakiler sıkılıyor" + "gemini sesleri ekle, çocukları farklı farklı öv ya da tavsiye ver".
   İlk taslak "kötü olmuş bayağı" (görüntü çok basit) → ikinci taslak (https://claude.ai/artifact/AtQ8JCqNKiwCwGEZWig7p1) "TAMAM YAYINLA BUNU".
   Eski Hazine Adası 3B (filo/kacis/topsavasi) ve Gölge Yolu (catikosu/ejderkule) aynen kalır, bunlar yanına gelir.
     · 'hazineharita' 🗺️ Hazine Haritası — iyi ok tayfayı 1 taş, sarı 2 taş ilerletir. Yol ayrımında bekleyenler el kaldırır, koç
                       yola dokunur (dokunmazsa sol). Bulutların altında 💰 altın, 🦜 papağan (sonraki seride iyi ok +1), 🐍 yılan
                       (bir iyi ok kovar), 🕳️ tuzak (bekleyenler 5 zıplar), 🗺️ harita (sonraki yol ayrımı açılır). Hazine → yeni ada.
     · 'abordaj'      ⚔️ Abordaj — bekleyenler korsanın hangi parçasını vuracağımızı seçer (direk / toplar / dümen). Toplar kırılırsa
                       ateş edemez, direk kırılırsa kaçamaz, dümen kırılırsa oklar 2 kat. Üçü kırılınca teslim → sıradaki korsan.
                       Korsan birkaç seride bir ateş eder; 3 kalp biterse ve direği sağlamsa kaçar. Her derste başka kaptan.
     · 'bekcigozu'    🏯 Bekçinin Gözü — iyi ok ninjaları 1 taş, sarı 2 taş ilerletir. Kuledeki bekçinin feneri salona dönünce
                       sıradakiler HEYKEL olur; koç "kıpırdayan oldu" derse alarm; 3 alarm = 3 taş geri. 🎋 gizli geçit +2,
                       🐕 köpek (bir iyi ok susturur), 🔔 çan (alarm −1). Parşömen → sıradaki kale. Her gece başka bekçi.
   ORTAK: "iyi ok" çocuğun kendi seviyesine göre (Zombi ile aynı). Oyun 2 tur (10 kişiden azsa 3, tek kişi 5); sonuç YALNIZ herkes son
     turu atınca. Seri başına en çok bir karar dokunuşu; dokunulmazsa oyun kendisi seçer. Kazanılan hazine / korsan / parşömen sayısı.
   KABUK: m3SahneKur · m3Guncelle · m3Seri(tid, s, i, kaydedilecek, done) · m3Anlik · m3GeriYukle · m3Sporcu (Zombi 3B ile aynı).
   Durum 'dag_km_m3_<tid>_<konum>' (12 saat kuralı: KM_OYUN_SIFIR_ONEK 'dag_km_m3_'). WebGL yoksa / yavaşsa sade 2B (dag_h3_2b ortak).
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
    const sesAcik = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1'; } catch (e) { return true; } };
    const anahtar = (tid) => 'dag_km_m3_' + tid + '_' + konum();
    const panel = (tid) => $('km-oyun-panel-' + tid);
    const aktifTema = () => (typeof _kmOyunAktifTema !== 'undefined' ? _kmOyunAktifTema : '');
    let rng = Math.random;
    const tohum = () => Math.floor(rng() * 1e9);
    // tohumlu üreteç (ada şekli ve yolu tohumdan; aynı tohum = aynı ada, geri al / yenile sonrası da)
    const rndOf = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

    const OYUN = {
        hazineharita: { ad: 'Hazine Haritası', ikon: '🗺️', kural: 'İyi ok tayfayı 1 taş, sarı ok 2 taş ilerletir. Yol ayrımında bekleyenler el kaldırıp yolu seçer. Bulutların altında altın, papağan, yılan ya da tuzak var. Hazineyi bulunca yeni ada!' },
        abordaj: { ad: 'Abordaj', ikon: '⚔️', kural: 'Bekleyenler korsanın hangi parçasını vuracağımızı seçer. Topları kırarsak ateş edemez, direği kırarsak kaçamaz, dümeni kırarsak oklar 2 kat vurur. Üçü kırılınca korsan teslim olur!' },
        bekcigozu: { ad: 'Bekçinin Gözü', ikon: '🏯', kural: 'İyi ok ninjaları 1 taş, sarı ok 2 taş ilerletir. Bekçinin feneri salona dönünce sıradakiler HEYKEL olur; kıpırdayan olursa alarm çalar, 3 alarmda ninjalar geri kaçar.' }
    };
    const TIDLER = Object.keys(OYUN);

    /* ================================================================ kurallar (saf) */
    function esikOf(ort) { return ort >= 7 ? 9 : ort >= 5 ? 7 : 5; }
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    const esikYazi = (e) => e >= 9 ? 'sarıya vur' : e >= 7 ? 'kırmızıya ya da sarıya vur' : 'maviye ya da içine vur';
    function sinifla(p, esik) { return p >= esik ? 'iyi' : p > 0 ? 'orta' : 'iska'; }
    function turSayOf(n) { return n <= 1 ? 5 : n < 10 ? 3 : 2; }
    const adimOf = (sinif, p) => sinif === 'iyi' ? (p >= 9 ? 2 : 1) : 0;

    // ---- A: Hazine Haritası — ada + yol tohumdan
    const IKON = { altin: '💰', papagan: '🦜', yilan: '🐍', tuzak: '🕳️', harita: '🗺️', hazine: '🏆', bos: '' };
    function haritaUret(seed) {
        const r = rndOf(seed), a1 = r() * 6, a2 = r() * 6, a3 = r() * 6;
        const h = (x, z) => { const a = Math.atan2(z, x / 1.5), rr = Math.hypot(x / 1.5, z); const RR = 15 + Math.sin(a * 3 + a1) * 1.8 + Math.sin(a * 5 + a2) * 1.1; let v = 1 - rr / RR; v = v > 0 ? Math.pow(v, 0.55) * 4.6 : v * 7; v += (Math.sin(x * 0.32 + a3) * Math.cos(z * 0.28 - a1) * 0.7 + Math.sin(x * 0.8 + z * 0.6) * 0.18) * (v > 0 ? 1 : 0) + Math.max(0, 1 - Math.hypot(x - 15, z + 1) / 7) * 3; return v - 0.45; };
        const N = [], ekle = (x, z, tip) => { N.push({ x: x, z: z, tip: tip || 'bos', next: [] }); return N.length - 1; };
        const ofs = r() * 6, zz = (x) => Math.sin(x * 0.18 + ofs) * 2.5;
        let a = ekle(-19, zz(-19) + 1);
        [-15, -11.5, -8].forEach((x) => { const b = ekle(x, zz(x)); N[a].next.push(b); a = b; });
        const catal = (xs, xe) => {
            const fork = a, ends = [], solKisa = r() < 0.5; N[fork].catal = true; N[fork].etk = [];
            [[-1, solKisa], [1, !solKisa]].forEach(([s, kisa], bi) => {
                let p = fork; const tip = kisa ? ['bos', r() < 0.5 ? 'yilan' : 'tuzak'] : ['altin', 'bos', r() < 0.5 ? 'papagan' : 'harita', 'altin'];
                for (let i = 0; i < tip.length; i++) { const x = xs + (xe - xs) * (i + 1) / (tip.length + 1), z = zz(x) + s * (kisa ? 3.2 : 4.6) * Math.sin(Math.PI * (i + 1) / (tip.length + 1)); const b = ekle(x, z, tip[i]); N[b].dal = bi; N[p].next.push(b); p = b; }
                ends.push(p); N[fork].etk[bi] = kisa ? 'Kısa ama tehlikeli' : 'Uzun ama altınlı';
            });
            const j = ekle(xe, zz(xe)); ends.forEach((e) => N[e].next.push(j)); a = j;
        };
        catal(-8, 2); let b = ekle(5, zz(5), r() < 0.5 ? 'papagan' : 'altin'); N[a].next.push(b); a = b; catal(5, 13);
        b = ekle(15.5, -1.2, 'hazine'); N[a].next.push(b);
        return { N: N, son: b, h: h, seed: seed };
    }
    const _hmemo = {}; function harita(seed) { if (!_hmemo[seed]) { const k = Object.keys(_hmemo); if (k.length > 6) delete _hmemo[k[0]]; _hmemo[seed] = haritaUret(seed); } return _hmemo[seed]; }
    function hhYeniAda(st) { st.seed = tohum(); st.konum = 0; st.acik = [0]; st.kul = [0]; st.bank = 0; st.karar = null; st.catal = false; st.yilan = false; st.tuzak = false; st.papagan = false; st.ada = (st.ada || 0) + 1; }
    function hhOnceki(H, k) { const p = H.N.findIndex((n) => n.next.indexOf(k) !== -1); return p; }
    function hhYuru(st) {
        const H = harita(st.seed), ev = [];
        while (st.bank > 0 && !st.tuzak && !st.yilan) {
            const n = H.N[st.konum];
            if (n.next.length > 1 && st.karar == null) break;
            const j = n.next.length > 1 ? n.next[st.karar] : n.next[0]; if (n.next.length > 1) st.karar = null;
            st.konum = j; st.bank--; const m = H.N[j]; ev.push({ git: j });
            if (st.acik.indexOf(j) === -1) st.acik.push(j);
            if (st.kul.indexOf(j) !== -1) continue; st.kul.push(j);
            if (m.tip === 'altin') { st.altin += 2; ev.push({ altin: j }); }
            else if (m.tip === 'papagan') { st.papagan = true; ev.push({ papagan: j }); }
            else if (m.tip === 'yilan') { st.yilan = true; st.bank = 0; ev.push({ yilan: j }); }
            else if (m.tip === 'tuzak') { st.tuzak = true; st.bank = 0; ev.push({ tuzak: j }); }
            else if (m.tip === 'harita') { const ac = []; let k = j, g = 0; while (g++ < 14) { const q = H.N[k]; if (q.catal && k !== j) { const yay = (x) => { if (ac.indexOf(x) !== -1) return; ac.push(x); const w = H.N[x]; if (w.dal != null && w.next.length === 1 && H.N[w.next[0]].dal != null) yay(w.next[0]); }; q.next.forEach(yay); break; } if (!q.next.length) break; k = q.next[0]; } ac.forEach((x) => { if (st.acik.indexOf(x) === -1) st.acik.push(x); }); ev.push({ harita: j, ac: ac }); }
            else if (m.tip === 'hazine') { st.hazine++; ev.push({ hazine: j, altin: st.altin }); hhYeniAda(st); ev.push({ yeniAda: st.seed }); break; }
        }
        st.catal = !st.tuzak && !st.yilan && H.N[st.konum].next.length > 1 && st.karar == null;
        return ev;
    }
    function hhSeriBasi(st) {
        const r = { not: null, ev: [] };
        if (st.tuzak) { st.tuzak = false; r.not = '🕳️ Tayfa tuzaktan çıktı'; }
        if (st.catal) { st.karar = 0; st.catal = false; r.not = '⬅️ Yol seçilmedi: ' + harita(st.seed).N[st.konum].etk[0]; r.ev = hhYuru(st); }
        st.papaganBu = st.papagan; st.papagan = false; st.tahminSeri = false; return r;
    }
    function hhOk(st, sinif, p) {
        if (st.yilan) { if (sinif === 'iyi') { st.yilan = false; return { sonuc: 'yilanKacti', ev: [] }; } return { sonuc: sinif === 'iska' ? 'iska' : 'bos', ev: [] }; }
        let n = adimOf(sinif, p); if (n && st.papaganBu) n++;
        if (!n) return { sonuc: sinif === 'iska' ? 'iska' : 'bos', ev: [] };
        st.bank += n; return { sonuc: 'adim', n: n, ev: hhYuru(st) };
    }
    function hhSeriSonu(st) { st.papaganBu = false; return {}; }
    function hhKalan(st) { const H = harita(st.seed); let k = st.konum, s = 0; while (k !== H.son && s < 40) { const n = H.N[k]; if (!n.next.length) break; k = n.next.length > 1 ? n.next[st.karar != null ? st.karar : 0] : n.next[0]; s++; } return s; }
    function hhSonuc(st) { return { kazandi: st.hazine > 0, yildiz: yildizOf(st.hazine, st.S) }; }

    // ---- B: Abordaj
    const KAPTAN = [{ ad: 'Kızıl Kaptan', ikon: '🔴', huy: 'Ateş edince bir parçasını tamir eder.', tamir: true }, { ad: 'Kara Sakal', ikon: '🏴‍☠️', huy: 'Topları sağlamsa İKİ kez ateş eder.', cift: true }, { ad: 'Hayalet Kaptan', ikon: '👻', huy: 'Her seride bir parçası sise saklanır, o parça vurulmaz.', sis: true }];
    const PARCA = { direk: { ad: 'Direk', ik: '⛵', etk: 'kırılırsa korsan kaçamaz', kir: 'korsan artık kaçamaz!' }, toplar: { ad: 'Toplar', ik: '💣', etk: 'kırılırsa korsan ateş edemez', kir: 'korsan artık ateş edemez!' }, dumen: { ad: 'Dümen', ik: '☸️', etk: 'kırılırsa korsan sürüklenir: oklar 2 kat', kir: 'korsan sürükleniyor: oklar 2 kat!' } };
    const PK = ['direk', 'toplar', 'dumen'];
    const AYAR = { ab: 0.2, abAtes: 0.5, hedef: 0.095 }; // simülasyonla: %42 iyi okla ~ortalama 2 yıldız (S = sporcu × tur)
    // yıldız: sınıf büyüklüğüne göre hedef (T); T'ye ulaşan 2★, T'nin 1,3 katı 3★, en az bir tane 1★
    const yildizEsik = (S) => { const T = Math.max(1, Math.round(S * AYAR.hedef)); return [1, T, Math.max(T + 1, Math.ceil(T * 1.3))]; };
    const yildizOf = (say, S) => { const T = Math.max(1, Math.round(S * AYAR.hedef)); return say >= Math.ceil(T * 1.3) && say > T ? 3 : say >= T ? 2 : say >= 1 ? 1 : 0; };
    function abKorsanKur(st) { const m = Math.max(3, Math.round(st.S * AYAR.ab * (1 + st.korsanNo * 0.15))); st.max = m; st.hp = { direk: m, toplar: m, dumen: m }; st.kalp = 3; st.sayac = 0; st.sis = null; st.hedef = 'toplar'; st.korsanNo++; }
    const abSag = (st) => PK.filter((k) => st.hp[k] > 0);
    function abSisSec(st) { if (!KAPTAN[st.kaptan].sis) { st.sis = null; return; } const l = abSag(st); st.sis = l.length > 1 ? l[Math.floor(rng() * l.length)] : null; }
    function abHedefDuzelt(st) { if (st.hp[st.hedef] > 0 && st.sis !== st.hedef) return; const l = abSag(st).filter((k) => k !== st.sis); if (l.length) st.hedef = l.indexOf('toplar') !== -1 ? 'toplar' : l[0]; }
    function abSeriBasi(st) { abHedefDuzelt(st); return {}; }
    function abOk(st, sinif, p) {
        abHedefDuzelt(st);
        let d = adimOf(sinif, p); if (!d) return { sonuc: sinif === 'iska' ? 'iska' : 'bos', hedef: st.hedef };
        if (st.hp.dumen <= 0) d *= 2;
        const h = st.hedef; st.hp[h] = Math.max(0, st.hp[h] - d); const r = { sonuc: 'vur', hedef: h, d: d };
        if (st.hp[h] <= 0) { r.kirildi = h; if (!abSag(st).length) { st.esir++; r.teslim = st.korsanNo; abKorsanKur(st); abSisSec(st); } else abHedefDuzelt(st); }
        return r;
    }
    function abSeriSonu(st, n) {
        const r = { ates: 0, tamir: null, kacti: false }; st.sayac++;
        if (st.sayac >= st.F) {
            st.sayac = 0; const K = KAPTAN[st.kaptan];
            if (st.hp.toplar > 0 && st.kalp > 0) { r.ates = K.cift ? 2 : 1; st.kalp = Math.max(0, st.kalp - r.ates); }
            if (K.tamir) { const k = PK.find((x) => st.hp[x] > 0 && st.hp[x] < st.max); if (k) { st.hp[k]++; r.tamir = k; } }
            if (st.kalp <= 0 && st.hp.direk > 0) { st.kacan++; r.kacti = true; abKorsanKur(st); }
        }
        abSisSec(st); abHedefDuzelt(st); void n; return r;
    }
    function abSonuc(st) { return { kazandi: st.esir > 0, yildiz: Math.min(3, st.esir) }; }

    // ---- C: Bekçinin Gözü
    const BEKCI = [{ ad: 'Uykucu Bekçi', ikon: '😴', min: 28, max: 42, hile: 0 }, { ad: 'Baykuş Gözlü', ikon: '🦉', min: 12, max: 20, hile: 0 }, { ad: 'Hileci Bekçi', ikon: '🦊', min: 15, max: 24, hile: 0.4 }];
    const YOL_L = 16, OZEL_IK = { gecit: '🎋', kopek: '🐕', can: '🔔' };
    function bkKaleKur(st) { st.konum = 0; st.kale = (st.kale || 0) + 1; st.kopek = false; st.ozel = {}; const t = ['gecit', 'kopek', 'can', 'gecit'], yer = [3, 6, 9, 12].sort(() => rng() - 0.5); t.forEach((x, i) => { st.ozel[yer[i] + (rng() < 0.5 ? 0 : 1)] = x; }); st.kul = []; }
    function bkYuru(st, n) {
        const ev = [];
        while (n > 0 && !st.kopek) {
            n--; st.konum++; ev.push({ git: st.konum });
            const o = st.ozel[st.konum];
            if (o && st.kul.indexOf(st.konum) === -1) { st.kul.push(st.konum); if (o === 'gecit') { n += 2; ev.push({ gecit: st.konum }); } else if (o === 'kopek') { st.kopek = true; ev.push({ kopek: st.konum }); } else if (o === 'can') { st.alarm = Math.max(0, st.alarm - 1); ev.push({ can: st.konum }); } }
            if (st.konum >= YOL_L) { st.parsomen++; ev.push({ parsomen: st.parsomen }); bkKaleKur(st); ev.push({ yeniKale: st.kale }); break; }
        }
        return ev;
    }
    function bkSeriBasi() { return {}; }
    function bkOk(st, sinif, p) {
        if (st.kopek) { if (sinif === 'iyi') { st.kopek = false; return { sonuc: 'kopekSustu', ev: [] }; } return { sonuc: sinif === 'iska' ? 'iska' : 'bos', ev: [] }; }
        const n = adimOf(sinif, p); if (!n) return { sonuc: sinif === 'iska' ? 'iska' : 'bos', ev: [] };
        return { sonuc: 'adim', n: n, ev: bkYuru(st, n) };
    }
    function bkSeriSonu() { return {}; }
    function bkAlarm(st) { st.alarm++; if (st.alarm >= 3) { st.alarm = 0; const g = Math.min(3, st.konum); st.konum -= g; return { geri: g }; } return { geri: 0 }; }
    function bkSonuc(st) { return { kazandi: st.parsomen > 0, yildiz: yildizOf(st.parsomen, st.S) }; }

    // ---- ortak durum
    function yeniOyun(tid) { return { tid: tid, tarih: bugun(), tur: 1, turSay: 2, atan: {}, katki: {}, faz: 'oyun', kuruldu: false, okTop: 0, iyiTop: 0, seri: 0, finalAdlar: null, sonuc: null }; }
    function kur(st, n) {
        st.turSay = turSayOf(n); st.kuruldu = true; st.S = n * st.turSay;
        if (st.tid === 'hazineharita') { Object.assign(st, { altin: 0, hazine: 0, ada: 0 }); hhYeniAda(st); }
        else if (st.tid === 'abordaj') { Object.assign(st, { kaptan: Math.floor(rng() * KAPTAN.length), esir: 0, kacan: 0, korsanNo: 0, F: Math.max(3, Math.min(6, Math.round(n * AYAR.abAtes))) }); abKorsanKur(st); abSisSec(st); abHedefDuzelt(st); }
        else { Object.assign(st, { bekci: Math.floor(rng() * BEKCI.length), alarm: 0, parsomen: 0, kale: 0 }); bkKaleKur(st); }
    }
    const _onbellek = {};
    function durum(tid) {
        let ham = null; try { ham = localStorage.getItem(anahtar(tid)); } catch (e) { }
        const o = _onbellek[tid];
        if (!o || o.ham !== ham || o.kn !== konum()) { let st = null; try { st = JSON.parse(ham || 'null'); } catch (e) { st = null; } _onbellek[tid] = { ham: ham, kn: konum(), st: st }; }
        let st = _onbellek[tid].st;
        if (!st || st.tarih !== bugun() || st.tid !== tid) { st = yeniOyun(tid); _onbellek[tid].st = st; kaydet(tid); }
        if (!st.kuruldu && atabilenler().length) { kur(st, atabilenler().length); kaydet(tid); }
        return st;
    }
    function kaydet(tid) { const st = _onbellek[tid] && _onbellek[tid].st; if (!st) return; try { const h = JSON.stringify(st); localStorage.setItem(anahtar(tid), h); _onbellek[tid].ham = h; } catch (e) { } }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((s) => (st.atan[kimlik(s)] || 0) >= st.tur); };
    const buTurAtan = (st) => atabilenler().filter((s) => (st.atan[kimlik(s)] || 0) >= st.tur).length;

    /* ================================================================ ses */
    let AC = null;
    function ac() { if (!sesAcik()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function gurultuSes(sure, gur, f, gec) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), n = Math.floor(a.sampleRate * sure), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2); const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = gur; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(t); } catch (e) { } }
    function ton(f, sure, gur, gec, tip) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gur, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + sure + 0.05); } catch (e) { } }
    const SES = {
        top: (gec) => gurultuSes(0.7, 0.45, 500, gec || 0), pat: (gec) => gurultuSes(0.5, 0.32, 1600, gec || 0), adim: (gec) => ton(520, 0.12, 0.07, gec || 0),
        iyi: () => { ton(660, 0.15, 0.09); ton(990, 0.2, 0.09, 0.1); }, gong: () => { ton(110, 1.6, 0.22, 0, 'sine'); ton(220, 1.2, 0.09, 0, 'sine'); },
        alarm: () => { for (let i = 0; i < 4; i++) ton(880, 0.18, 0.1, i * 0.25, 'square'); }, altin: () => [784, 988, 1319].forEach((f, i) => ton(f, 0.25, 0.09, i * 0.08)),
        zil: () => [523, 659, 784, 1047].forEach((f, i) => ton(f, 0.5, 0.08, i * 0.12)), su: () => gurultuSes(0.6, 0.25, 900)
    };

    /* ================================================================ 3B temel */
    function webglVar() {
        try { if (localStorage.getItem('dag_h3_2b') === '1') return false; if (window.__h3Zorla3B) return true; } catch (e) { }
        try { const c = document.createElement('canvas'), gl = window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl')); if (!gl) return false; const d = gl.getExtension('WEBGL_debug_renderer_info'), ad = d ? String(gl.getParameter(d.UNMASKED_RENDERER_WEBGL)) : ''; const x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(ad); } catch (e) { return false; }
    }
    function threeHazir() { return typeof THREE !== 'undefined' ? Promise.resolve() : (typeof dagskEkYukle === 'function' ? dagskEkYukle('vendor/three-r128.min.js') : Promise.reject()); }
    let G3 = null, PARLA = null;
    function sahne3Kapat() {
        if (!G3) return; try { cancelAnimationFrame(G3.raf); } catch (e) { } try { G3.ro && G3.ro.disconnect(); } catch (e) { }
        try { temizle(G3.S); } catch (e) { }
        try { G3.R.dispose(); G3.R.forceContextLoss && G3.R.forceContextLoss(); } catch (e) { } try { G3.R.domElement.remove(); } catch (e) { } G3 = null;
    }
    function temizle(o) { o.traverse((n) => { if (n.geometry) n.geometry.dispose(); if (n.material) (Array.isArray(n.material) ? n.material : [n.material]).forEach((m) => { if (m.map && m.map !== PARLA) m.map.dispose(); m.dispose(); }); }); }
    function parlaDoku() { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); }
    function sahne3Kur(tid, kap) {
        const T = THREE, R = new T.WebGLRenderer({ antialias: true });
        R.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); R.domElement.className = 'm3-tuval';
        R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
        kap.insertBefore(R.domElement, kap.firstChild);
        const S = new T.Scene(), cam = new T.PerspectiveCamera(42, 16 / 9, 0.1, 1500);
        if (!PARLA) PARLA = parlaDoku();
        G3 = { tid: tid, R: R, S: S, cam: cam, kap: kap, an: [], kalici: [], parts: [], t: 0, kareSure: [], olcuBitti: false, camP: new T.Vector3(0, 20, 30), camH: new T.Vector3(0, 20, 30), odak: new T.Vector3(0, 0, 0), bak: new T.Vector3(0, 0, 0), dunya: null };
        boyut();
        if (window.ResizeObserver) { G3.ro = new ResizeObserver(boyut); G3.ro.observe(kap); }
        return G3;
    }
    function boyut() { if (!G3) return; const w = G3.kap.clientWidth || 800, h = G3.kap.clientHeight || 450; G3.R.setSize(w, h, false); G3.cam.aspect = w / h; G3.cam.fov = w / h < 1 ? 62 : 42; G3.cam.updateProjectionMatrix(); }
    const dik = () => !!(G3 && G3.cam.aspect < 1.1);
    const kolay = (p) => p * p * (3 - 2 * p);
    function an(sure, fn, bit, gec) { if (G3) G3.an.push({ t: -(gec || 0), sure: sure, fn: fn, bit: bit }); else { fn(1); if (bit) bit(); } }
    const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, flatShading: true, roughness: 0.85, metalness: 0 }, o || {}));
    function mk(geo, mat, x, y, z, p, sh) { const k = new THREE.Mesh(geo, mat); k.position.set(x || 0, y || 0, z || 0); k.castShadow = sh !== false; k.receiveShadow = true; (p || G3.dunya).add(k); return k; }
    function glow(col, size, p, x, y, z, op) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PARLA, color: col, transparent: true, opacity: op == null ? 1 : op, blending: THREE.AdditiveBlending, depthWrite: false })); s.scale.set(size, size, 1); s.position.set(x, y, z); (p || G3.dunya).add(s); return s; }
    function emojiDoku(e) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.font = '86px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70); return new THREE.CanvasTexture(c); }
    function etiket(metin, rk, boy) {
        const c = document.createElement('canvas'); c.width = 512; c.height = 64; const x = c.getContext('2d');
        x.font = '900 34px Nunito, Inter, system-ui, sans-serif'; const w = Math.min(506, x.measureText(metin).width + 28);
        x.fillStyle = 'rgba(5,8,18,.78)'; x.beginPath(); if (x.roundRect) x.roundRect((512 - w) / 2, 8, w, 48, 24); else x.rect((512 - w) / 2, 8, w, 48); x.fill();
        x.fillStyle = rk || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(metin, 256, 33);
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
        s.scale.set((boy || 2) * 2, (boy || 2) / 4, 1); s.renderOrder = 20; return s;
    }
    // sıradaki sporcunun adı: hazine → tayfanın, abordaj → bizim geminin, bekçi → ninjaların üstünde
    function aticiEtiket(tid) {
        if (!G3 || !G3.dunya) return; const s = aktifSporcu(), st = durum(tid), ad = s && st.faz === 'oyun' ? ilkAd(s.ad) : '';
        if (G3.aticiAd === ad && G3.aticiEt && G3.aticiEt.parent) return; G3.aticiAd = ad;
        if (G3.aticiEt) { if (G3.aticiEt.parent) G3.aticiEt.parent.remove(G3.aticiEt); G3.aticiEt.material.map.dispose(); G3.aticiEt.material.dispose(); G3.aticiEt = null; }
        if (!ad) return;
        const e = etiket('🏹 ' + ad, renk(tid, liste().indexOf(s)), tid === 'abordaj' ? 2.8 : tid === 'bekcigozu' ? 3.4 : 2.3);
        if (tid === 'hazineharita' && G3.tayfa) { e.position.set(0, 2.5, 0); G3.tayfa.add(e); }
        else if (tid === 'abordaj' && G3.biz) { e.position.set(0, 9.5, 0); G3.biz.add(e); }
        else if (G3.nj) { e.position.set(0, 3.9, 0); G3.nj.add(e); }
        else return;
        G3.aticiEt = e;
    }
    function ikon(e, size, p, x, y, z) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: emojiDoku(e), transparent: true, depthWrite: false })); s.scale.set(size, size, 1); s.position.set(x, y, z); (p || G3.dunya).add(s); return s; }
    function parcacik(pos, n, col, hiz, omur, boy, yer, add) {
        if (!G3 || !G3.dunya) return;
        for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: PARLA, color: col, transparent: true, depthWrite: false, blending: add === false ? THREE.NormalBlending : THREE.AdditiveBlending })); s.position.copy(pos); const a = Math.random() * Math.PI * 2, u = Math.random(); s.scale.setScalar(boy); G3.dunya.add(s);
            G3.parts.push({ s: s, v: new THREE.Vector3(Math.cos(a) * hiz * u, (yer == null ? 0.5 : yer) * hiz * (0.5 + Math.random()), Math.sin(a) * hiz * u), l: omur * (0.6 + Math.random() * 0.6), L: omur, b: boy }); }
    }
    function gok(top, hor, sd, sc, ss) {
        const mt = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { top: { value: new THREE.Color(top) }, hor: { value: new THREE.Color(hor) }, sd: { value: sd.clone().normalize() }, sc: { value: new THREE.Color(sc) }, ss: { value: ss } },
            vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
            fragmentShader: 'uniform vec3 top,hor,sc,sd;uniform float ss;varying vec3 vD;void main(){float h=clamp(vD.y,0.,1.);vec3 c=mix(hor,top,pow(h,.5));float s=max(dot(vD,sd),0.);c+=sc*(pow(s,ss)*1.4+pow(s,6.)*.3);gl_FragColor=vec4(c,1.);}' });
        const k = new THREE.Mesh(new THREE.SphereGeometry(600, 32, 16), mt); k.renderOrder = -1; G3.dunya.add(k);
    }
    const DALGA = (x, z, t, a) => (Math.sin(x * 0.16 + t * 1.1) * 0.5 + Math.sin(z * 0.21 + t * 0.8) * 0.4 + Math.sin((x + z) * 0.09 + t * 0.55) * 0.45) * a;
    function deniz(o) {
        const g = new THREE.PlaneGeometry(700, 700, dik() ? 140 : 200, dik() ? 140 : 200); g.rotateX(-Math.PI / 2);
        const u = { t: { value: 0 }, amp: { value: o.amp }, deep: { value: new THREE.Color(o.deep) }, sh: { value: new THREE.Color(o.sh) }, skyc: { value: new THREE.Color(o.sky) }, sd: { value: o.sd.clone().normalize() }, sc: { value: new THREE.Color(o.sc) }, fogC: { value: new THREE.Color(o.fog) }, fn: { value: o.fn }, ff: { value: o.ff } };
        const mt = new THREE.ShaderMaterial({ extensions: { derivatives: true }, uniforms: u,
            vertexShader: 'uniform float t,amp;varying vec3 vW;varying float vH;varying vec3 vN;float w(vec2 p){return (sin(p.x*.16+t*1.1)*.5+sin(p.y*.21+t*.8)*.4+sin((p.x+p.y)*.09+t*.55)*.45+sin(p.x*.6-p.y*.45+t*2.2)*.12)*amp;}void main(){vec4 wp=modelMatrix*vec4(position,1.);vec2 p=wp.xz;float h=w(p);float c3=cos((p.x+p.y)*.09+t*.55)*.0405,c4=cos(p.x*.6-p.y*.45+t*2.2);float dx=(cos(p.x*.16+t*1.1)*.08+c3+c4*.072)*amp,dz=(cos(p.y*.21+t*.8)*.084+c3-c4*.054)*amp;vN=normalize(vec3(-dx,1.,-dz));wp.y+=h;vH=h/max(amp,.01);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
            fragmentShader: 'uniform vec3 deep,sh,skyc,sc,fogC,sd;uniform float fn,ff,t;varying vec3 vW;varying float vH;varying vec3 vN;void main(){vec2 q=vW.xz;vec3 n=normalize(vN+vec3(sin(q.x*1.7+q.y*.6+t*2.)*.05+sin(q.x*3.1-q.y*2.3+t*3.)*.025,0.,cos(q.y*1.9-q.x*.7+t*1.7)*.05+cos(q.y*2.9+q.x*2.1-t*2.6)*.025));vec3 v=normalize(cameraPosition-vW);float fr=pow(1.-max(dot(n,v),0.),4.);vec3 c=mix(deep,sh,clamp(vH*.45+.45,0.,1.));c=mix(c,skyc,clamp(fr,0.,1.)*.75);vec3 r=reflect(-sd,n);c+=sc*min(pow(max(dot(r,v),0.),90.)*1.3,.9);c=mix(c,vec3(.96),smoothstep(.9,1.3,vH)*.6);float d=length(cameraPosition-vW);c=mix(c,fogC,smoothstep(fn,ff,d));gl_FragColor=vec4(c,1.);}' });
        G3.dunya.add(new THREE.Mesh(g, mt)); G3.kalici.push(() => { u.t.value = G3.t; });
    }
    function isiklar(o) { G3.dunya.add(new THREE.HemisphereLight(o.gok, o.yer, o.hi)); const d = new THREE.DirectionalLight(o.gun, o.gi); d.position.copy(o.yon).normalize().multiplyScalar(60); d.castShadow = true; d.shadow.mapSize.set(dik() ? 1024 : 2048, dik() ? 1024 : 2048); Object.assign(d.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 200 }); d.shadow.bias = -0.0006; G3.dunya.add(d); return d; }

    /* ---- kalyon ---- */
    function yelkenDoku(korsan) {
        const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
        if (korsan) { x.fillStyle = '#1d1b20'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#ece6d8'; x.beginPath(); x.arc(128, 110, 46, 0, 7); x.fill(); x.fillRect(100, 140, 56, 30); x.fillStyle = '#1d1b20'; x.beginPath(); x.arc(110, 108, 13, 0, 7); x.arc(146, 108, 13, 0, 7); x.fill(); x.fillRect(112, 148, 6, 22); x.fillRect(126, 148, 6, 22); x.fillRect(140, 148, 6, 22); x.strokeStyle = '#ece6d8'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(60, 190); x.lineTo(196, 236); x.moveTo(196, 190); x.lineTo(60, 236); x.stroke(); }
        else { x.fillStyle = '#f6eedb'; x.fillRect(0, 0, 256, 256); x.fillStyle = '#c9372c'; x.fillRect(0, 96, 256, 44); x.fillStyle = '#e9dcc0'; for (let i = 0; i < 256; i += 32) x.fillRect(i, 0, 2, 256); }
        return new THREE.CanvasTexture(c);
    }
    function gemi(o) {
        const g = new THREE.Group(), L = 10, H = 2.4, W = 3.6, ud = { direk: [], toplar: [], tumToplar: [], dumen: null, bayrak: null }; g.userData = ud;
        const hg = new THREE.BoxGeometry(L, H, W, 26, 6, 10), p = hg.attributes.position, nm = hg.attributes.normal, col = [];
        const cT = new THREE.Color(o.trim), cM = new THREE.Color(o.hull), cB = new THREE.Color(o.bottom), cD = new THREE.Color(o.deck);
        for (let i = 0; i < p.count; i++) {
            let x = p.getX(i), y = p.getY(i), z = p.getZ(i); const u = x / (L / 2), yb = Math.min(1, Math.max(0, (y + H / 2) / H)), top = nm.getY(i) > 0.9;
            let w = 1 - Math.pow(Math.max(0, u), 2.3) * 0.96 - Math.pow(Math.max(0, -u), 7) * 0.15; w *= 0.42 + 0.58 * Math.pow(yb, 0.55); z *= w; y += Math.pow(Math.abs(u), 2.2) * 0.9 * (0.25 + yb * 0.75); if (top) y -= 0.32;
            p.setXYZ(i, x, y, z); const c = top ? cD : yb > 0.88 ? cT : yb > 0.62 ? cM : yb > 0.55 ? cT : yb > 0.2 ? cM : cB; col.push(c.r, c.g, c.b);
        }
        hg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); hg.computeVertexNormals();
        mk(hg, M(0xffffff, { vertexColors: true, side: THREE.DoubleSide }), 0, 0, 0, g);
        const ahs = M(o.hull), trim = M(o.trim, { metalness: 0.3, roughness: 0.5 });
        mk(new THREE.BoxGeometry(2.8, 1.5, 3.1), ahs, -3.7, 2.0, 0, g); mk(new THREE.BoxGeometry(3, 0.18, 3.3), trim, -3.7, 2.8, 0, g);
        for (let i = -1; i <= 1; i++) mk(new THREE.BoxGeometry(0.06, 0.5, 0.5), new THREE.MeshBasicMaterial({ color: 0xffd27a }), -5.12, 2.0, i * 0.9, g, false);
        mk(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a }), -5.3, 3.2, 0, g, false); glow(0xffb347, 1.6, g, -5.3, 3.2, 0, 0.8);
        mk(new THREE.CylinderGeometry(0.08, 0.13, 4.2, 8), M(0x5b3a1e), 6, 2.2, 0, g).rotation.z = -1.15;
        for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = -1.8 + i * 1.6, u = x / 5, w = (1 - Math.pow(Math.max(0, u), 2.3) * 0.96) * W / 2; const c = mk(new THREE.CylinderGeometry(0.13, 0.17, 0.9, 10), M(0x2b2b2b, { metalness: 0.6, roughness: 0.4 }), x, 1.15, s * (w + 0.15), g); c.rotation.x = Math.PI / 2; ud.tumToplar.push(c); if (s === o.yan) ud.toplar.push(c); }
        for (const s of [-1, 1]) mk(new THREE.BoxGeometry(7.6, 0.12, 0.1), trim, -0.2, 1.62, s * 1.55, g);
        const ymat = new THREE.MeshStandardMaterial({ map: yelkenDoku(o.korsan), side: THREE.DoubleSide, roughness: 0.95 }), ymat2 = new THREE.MeshStandardMaterial({ color: o.korsan ? 0x2a272c : 0xf3ead6, side: THREE.DoubleSide, roughness: 0.95, flatShading: true });
        const yelken = (w, h, mat) => { const sg = new THREE.PlaneGeometry(w, h, 10, 8), sp = sg.attributes.position; for (let i = 0; i < sp.count; i++) { const u = sp.getX(i) / w + 0.5, v = sp.getY(i) / h + 0.5; sp.setZ(i, Math.sin(u * Math.PI) * Math.sin(v * Math.PI * 0.85 + 0.15) * w * 0.2); } sg.computeVertexNormals(); sg.rotateY(Math.PI / 2); const k = new THREE.Mesh(sg, mat); k.castShadow = true; return k; };
        [[2.6, 7, 0.75], [-0.2, 9.2, 1], [-2.9, 6.2, 0.7]].forEach(([x, h, s], i) => {
            const d = new THREE.Group(); d.position.set(x, 1.1, 0); g.add(d); mk(new THREE.CylinderGeometry(0.1, 0.16, h, 8), M(0x5b3a1e), 0, h / 2, 0, d);
            [[0.42, 3.6 * s, 2.4 * s], [0.78, 3.0 * s, 1.9 * s]].forEach(([f, w, hh], j) => { const yy = h * f; mk(new THREE.CylinderGeometry(0.06, 0.06, w + 0.6, 6), M(0x5b3a1e), 0, yy + hh / 2, 0, d).rotation.x = Math.PI / 2; const sl = yelken(w, hh, i === 1 && j === 0 ? ymat : ymat2); sl.position.set(0.05, yy, 0); d.add(sl); });
            mk(new THREE.CylinderGeometry(0.5, 0.4, 0.3, 10), M(0x6b4524), 0, h * 0.86, 0, d); ud.direk.push(d);
            if (i === 1) { const fg = new THREE.PlaneGeometry(1.6, 0.9, 8, 1); const f = mk(fg, new THREE.MeshStandardMaterial({ color: o.bayrak, side: THREE.DoubleSide }), -0.85, h + 0.4, 0, d, false); ud.bayrak = f; G3.kalici.push(() => { const a = fg.attributes.position; for (let k = 0; k < a.count; k++) { const xx = a.getX(k); a.setZ(k, Math.sin(xx * 3 + G3.t * 6) * 0.12 * (xx + 0.8)); } a.needsUpdate = true; }); }
        });
        const dum = new THREE.Group(); dum.position.set(-4.6, 3.3, 0); g.add(dum); mk(new THREE.TorusGeometry(0.42, 0.06, 6, 16), M(0x7a4a22), 0, 0, 0, dum).rotation.y = Math.PI / 2; for (let i = 0; i < 4; i++) mk(new THREE.CylinderGeometry(0.03, 0.03, 1.1, 5), M(0x7a4a22), 0, 0, 0, dum).rotation.x = i * Math.PI / 4; ud.dumen = dum;
        for (let i = 0; i < (o.tayfa || 0); i++) kisi(g, -2 + i * 1.3, 1.15, (i % 2 ? 0.6 : -0.6), o.korsan ? 0x2a2a2a : 0x2f6fb0, o.korsan ? 0xb3261e : 0xe9c46a);
        return g;
    }
    function kisi(p, x, y, z, govde, sapka, ninja) {
        const k = new THREE.Group(); k.position.set(x, y, z); p.add(k); mk(new THREE.CylinderGeometry(0.22, 0.3, 0.8, 8), M(govde), 0, 0.4, 0, k); mk(new THREE.SphereGeometry(0.22, 10, 8), M(ninja ? 0x16161a : 0xe8b48a), 0, 1.0, 0, k);
        if (ninja) { mk(new THREE.TorusGeometry(0.2, 0.05, 6, 12), M(sapka), 0, 1.05, 0, k).rotation.x = Math.PI / 2; const sc = mk(new THREE.PlaneGeometry(0.12, 0.6), new THREE.MeshStandardMaterial({ color: sapka, side: THREE.DoubleSide }), -0.2, 0.95, 0, k); sc.rotation.z = 1.1; k.userData.sc = sc; }
        else mk(new THREE.ConeGeometry(0.3, 0.35, 8), M(sapka), 0, 1.25, 0, k);
        return k;
    }
    function palmiye(x, y, z, s, r) {
        const g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = r * 6; G3.dunya.add(g); const egim = 0.25 + r * 0.2; let px = 0, py = 0;
        for (let i = 0; i < 7; i++) { const k = mk(new THREE.CylinderGeometry(0.16 - i * 0.012, 0.2 - i * 0.012, 0.75, 7), M(i % 2 ? 0x8a6a43 : 0x9c7a4f), px, py + 0.37, 0, g); k.rotation.z = -egim * (i / 7); px += Math.sin(egim * (i / 7)) * 0.75; py += Math.cos(egim * (i / 7)) * 0.72; }
        for (let i = 0; i < 8; i++) { const lg = new THREE.PlaneGeometry(0.7, 3.2, 1, 6), lp = lg.attributes.position; for (let k = 0; k < lp.count; k++) { const v = lp.getY(k) / 3.2 + 0.5; lp.setZ(k, -v * v * 1.3); lp.setX(k, lp.getX(k) * (1 - Math.abs(v - 0.4))); } lg.translate(0, 1.6, 0); lg.computeVertexNormals(); const l = mk(lg, M(i % 2 ? 0x2f8f3a : 0x3fa548, { side: THREE.DoubleSide }), px, py, 0, g); l.rotation.order = 'YXZ'; l.rotation.y = i / 8 * Math.PI * 2; l.rotation.x = 1.15; }
    }

    /* ---- sahneler ---- */
    function sahneOyunKur(tid) {
        if (!G3) return; const g = G3;
        if (g.dunya) { g.S.remove(g.dunya); temizle(g.dunya); }
        g.dunya = new THREE.Group(); g.S.add(g.dunya); g.kalici = []; g.an = []; g.parts = []; g.S.fog = null;
        const st = durum(tid);
        if (tid === 'hazineharita') adaKur(st); else if (tid === 'abordaj') abordajKur(st); else kaleKur(st);
        g.imza = imzaOf(tid, st); g.aticiAd = null; g.aticiEt = null; aticiEtiket(tid); kameraYerlestir(tid, true);
    }
    const imzaOf = (tid, st) => tid === 'hazineharita' ? 'h' + st.seed : tid === 'abordaj' ? 'a' + st.korsanNo + '-' + PK.map((k) => st.hp[k] > 0 ? 1 : 0).join('') : 'b' + st.kale;
    function adaKur(st) {
        const g = G3, sd = new THREE.Vector3(0.6, 0.55, -0.4);
        gok(0x3f8fd8, 0xbfe6f2, sd, 0xfff3c4, 600); g.S.fog = new THREE.Fog(0xbfe6f2, 70, 260);
        deniz({ amp: 0.35, deep: 0x0b5f7a, sh: 0x23a8b5, sky: 0xbfe6f2, sd: sd, sc: 0xfff6d8, fog: 0xbfe6f2, fn: 70, ff: 260 });
        isiklar({ gok: 0xcfefff, yer: 0x3a6b4a, hi: 0.75, gun: 0xfff1d6, gi: 1.05, yon: sd });
        const H = harita(st.seed), h = H.h, r = rndOf(st.seed + 7);
        const gg = new THREE.PlaneGeometry(90, 60, dik() ? 100 : 150, dik() ? 70 : 100); gg.rotateX(-Math.PI / 2); const p = gg.attributes.position, col = [];
        const kum = new THREE.Color(0xeed9a0), cim = new THREE.Color(0x58a845), cim2 = new THREE.Color(0x3f8a3a), kaya = new THREE.Color(0x8d8a78), isl = new THREE.Color(0xc8b07a);
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = h(x, z); p.setY(i, y); const c = y < -0.2 ? isl : y < 0.45 ? kum : y < 3.4 ? (Math.sin(x * 1.3 + z * 0.9) > 0.3 ? cim2 : cim) : kaya; col.push(c.r, c.g, c.b); }
        gg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); gg.computeVertexNormals(); mk(gg, M(0xffffff, { vertexColors: true }), 0, 0, 0, null, false);
        g.dugum = H.N.map((n) => ({ x: n.x, z: n.z, y: Math.max(0.25, h(n.x, n.z)) + 0.12 }));
        g.bulut = {}; g.ikonlar = {};
        H.N.forEach((n, i) => {
            const d = g.dugum[i]; mk(new THREE.CylinderGeometry(0.85, 0.95, 0.3, 10), M(n.tip === 'hazine' ? 0xc99a2e : 0xd8cdb2), d.x, d.y - 0.08, d.z);
            const acik = st.acik.indexOf(i) !== -1;
            if (!acik && n.tip !== 'hazine') { const bl = new THREE.Group(); bl.position.set(d.x, d.y + 0.9, d.z); g.dunya.add(bl); for (let k = 0; k < 5; k++) mk(new THREE.SphereGeometry(0.6 + r() * 0.4, 10, 8), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.96, roughness: 1 }), (r() - 0.5) * 1.4, (r() - 0.3) * 0.5, (r() - 0.5) * 1.4, bl, false); g.bulut[i] = bl; }
            else if (acik && n.tip !== 'bos' && n.tip !== 'hazine' && st.kul.indexOf(i) === -1) g.ikonlar[i] = ikon(IKON[n.tip], 1.3, null, d.x, d.y + 1.2, d.z);
            if (n.tip === 'hazine') { const sg = new THREE.Group(); sg.position.set(d.x, d.y + 0.1, d.z); g.dunya.add(sg); mk(new THREE.BoxGeometry(1.4, 0.8, 0.9), M(0x8b5a2b), 0, 0.4, 0, sg); mk(new THREE.BoxGeometry(1.5, 0.12, 1), M(0xd4a52c, { metalness: 0.6, roughness: 0.3 }), 0, 0.5, 0, sg); const kp = new THREE.Group(); kp.position.set(0, 0.8, -0.45); sg.add(kp); mk(new THREE.CylinderGeometry(0.45, 0.45, 1.4, 10, 1, false, 0, Math.PI), M(0x7a4d22), 0, 0, 0.45, kp).rotation.z = Math.PI / 2; g.kapak = kp; g.sglow = glow(0xffd56a, 4, sg, 0, 1, 0, 0.15); const isik = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 1.1, 22, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd56a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); isik.position.y = 11; sg.add(isik); g.kalici.push(() => { isik.material.opacity = 0.16 + Math.sin(G3.t * 2.2) * 0.07; }); }
        });
        H.N.forEach((n, i) => n.next.forEach((j) => { const a = g.dugum[i], b = g.dugum[j]; for (let k = 1; k < 4; k++) { const x = a.x + (b.x - a.x) * k / 4, z = a.z + (b.z - a.z) * k / 4; mk(new THREE.CylinderGeometry(0.16, 0.16, 0.08, 6), M(0xb08d57), x, Math.max(0.2, h(x, z)) + 0.06, z, null, false); } }));
        for (let i = 0, k = 0; i < 300 && k < (dik() ? 12 : 20); i++) { const x = (r() - 0.5) * 46, z = (r() - 0.5) * 30, y = h(x, z); if (y < 0.4 || y > 3.2) continue; if (g.dugum.some((d) => Math.hypot(d.x - x, d.z - z) < 3.2)) continue; palmiye(x, y - 0.1, z, 0.5 + r() * 0.3, r()); k++; }
        for (let i = 0; i < 14; i++) { const x = (r() - 0.5) * 44, z = (r() - 0.5) * 26, y = h(x, z); if (y < 0.1 || g.dugum.some((d) => Math.hypot(d.x - x, d.z - z) < 1.8)) continue; mk(new THREE.DodecahedronGeometry(0.5 + r() * 0.7, 0), M(0x8f8c80), x, y + 0.2, z).rotation.set(r(), r(), r()); }
        const gm = gemi({ hull: 0x7a4a26, trim: 0xd9a441, bottom: 0x3b2a1e, deck: 0xb98b58, bayrak: 0xc9372c, korsan: false, yan: 1, tayfa: 0 }); gm.position.set(-34, 0, 9); gm.rotation.y = 0.6; gm.scale.setScalar(0.9); g.dunya.add(gm);
        g.kalici.push(() => { gm.position.y = DALGA(-34, 9, G3.t, 0.35) - 0.1; gm.rotation.z = Math.sin(G3.t * 1.1) * 0.04; });
        const tf = new THREE.Group(); g.dunya.add(tf); for (let i = 0; i < 3; i++) kisi(tf, (i - 1) * 0.55, 0, (i % 2) * 0.4 - 0.2, [0x2f6fb0, 0xb3261e, 0x3a8f4a][i], 0xe9c46a);
        mk(new THREE.CylinderGeometry(0.04, 0.04, 2, 5), M(0x5b3a1e), 0.6, 1, 0, tf); mk(new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshStandardMaterial({ color: 0xffd23f, side: THREE.DoubleSide }), 1, 1.75, 0, tf, false);
        tf.scale.setScalar(1.75); const hal = new THREE.Mesh(new THREE.RingGeometry(0.75, 1.0, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false })); hal.rotation.x = -Math.PI / 2; hal.position.y = 0.06; tf.add(hal);
        const d0 = g.dugum[st.konum]; tf.position.set(d0.x, d0.y, d0.z); g.tayfa = tf;
        g.kalici.push(() => { hal.scale.setScalar(1 + Math.sin(G3.t * 4) * 0.12); hal.material.opacity = 0.6 + Math.sin(G3.t * 4) * 0.25; });
        if (st.yilan) g.yilanIk = ikon('🐍', 2, null, d0.x + 1, d0.y + 1.4, d0.z);
        g.kalici.push(() => { Object.keys(g.bulut).forEach((k) => { const b = g.bulut[k]; if (b.visible) b.position.y = g.dugum[k].y + 0.9 + Math.sin(G3.t * 1.5 + +k) * 0.12; }); });
    }
    function abordajKur(st) {
        const g = G3, sd = new THREE.Vector3(-0.2, 0.12, -1);
        gok(0x30407a, 0xff9a5a, sd, 0xffd08a, 180); g.S.fog = new THREE.Fog(0xf3a874, 60, 230);
        deniz({ amp: 0.6, deep: 0x16365a, sh: 0x3d6f8f, sky: 0xf2a271, sd: sd, sc: 0xffc37a, fog: 0xf3a874, fn: 60, ff: 230 });
        isiklar({ gok: 0xffd2b0, yer: 0x23344a, hi: 0.65, gun: 0xffc590, gi: 1.15, yon: new THREE.Vector3(-0.4, 0.5, -0.8) });
        const biz = gemi({ hull: 0x7a4a26, trim: 0xd9a441, bottom: 0x3b2a1e, deck: 0xb98b58, bayrak: 0x2f6fb0, korsan: false, yan: -1, tayfa: 4 }); biz.position.set(-7, 0, 9); g.dunya.add(biz); g.biz = biz;
        const ko = gemi({ hull: 0x2a2326, trim: 0xa8322a, bottom: 0x151214, deck: 0x5a4636, bayrak: 0x111111, korsan: true, yan: 1, tayfa: 4 }); ko.position.set(7, 0, -6); ko.rotation.y = Math.PI; ko.scale.setScalar(1.08); g.dunya.add(ko); g.ko = ko;
        const hh = new THREE.Mesh(new THREE.TorusGeometry(1.6, 0.12, 8, 32), new THREE.MeshBasicMaterial({ color: 0xffd23f, transparent: true, opacity: 0.95, depthTest: false })); hh.renderOrder = 9; g.dunya.add(hh); g.halka = hh; g.hglow = glow(0xffd23f, 5, null, 0, 0, 0, 0.5);
        g.sisBulut = glow(0xdde6ff, 7, null, 0, 0, 0, 0.0); g.sisBulut.material.blending = THREE.NormalBlending;
        PK.forEach((k) => { if (st.hp[k] <= 0) parcaKirGorsel(k, true); });
        for (let i = 0; i < 5; i++) mk(new THREE.ConeGeometry(6 + i * 2, 10 + i * 3, 6), M(0x3a3550), -80 + i * 38, 0, -150 - i * 10, null, false).rotation.y = i;
        g.kalici.push(() => {
            [[biz, -7, 9, 0], [ko, 7, -6, 1]].forEach(([s, x, z, f]) => { s.position.y = DALGA(x, z, G3.t, 0.6) - 0.15; s.rotation.z = Math.sin(G3.t * 0.9 + f * 2) * 0.05; s.rotation.x = Math.sin(G3.t * 0.7 + f) * 0.03; });
            const s2 = (_onbellek.abordaj && _onbellek.abordaj.st) || st, hp = parcaYer(s2.hedef), gor = s2.faz === 'oyun' && s2.hp[s2.hedef] > 0; hh.position.copy(hp); hh.lookAt(G3.cam.position); hh.scale.setScalar(1 + Math.sin(G3.t * 5) * 0.08); g.hglow.position.copy(hp); hh.visible = g.hglow.visible = gor;
            if (s2.sis && s2.hp[s2.sis] > 0) { g.sisBulut.position.copy(parcaYer(s2.sis)); g.sisBulut.material.opacity = 0.75 + Math.sin(G3.t * 2) * 0.1; } else g.sisBulut.material.opacity = 0;
        });
    }
    function parcaYer(k) { const ud = G3.ko.userData, v = new THREE.Vector3(); if (k === 'direk') ud.direk[1].localToWorld(v.set(0, 5.5, 0)); else if (k === 'toplar') ud.toplar[1].localToWorld(v.set(0, 0, 0)); else ud.dumen.localToWorld(v.set(0, 0, 0)); return v; }
    function parcaKirGorsel(k, aninda) {
        if (!G3 || !G3.ko) return; const ud = G3.ko.userData;
        if (k === 'direk') { const d = ud.direk[1]; if (aninda) { d.rotation.x = 1.35; return; } an(1.4, (q) => { d.rotation.x = q * q * 1.35; }, () => { const p = parcaYer('direk'); parcacik(new THREE.Vector3(p.x, 0.5, p.z + 4), 60, 0xffffff, 8, 1.3, 0.9, 1, false); SES.su(); }); SES.top(); }
        else if (k === 'toplar') ud.toplar.forEach((c, i) => { if (aninda) { c.visible = false; return; } const p0 = c.position.clone(); an(0.9, (q) => { c.position.set(p0.x, p0.y - q * 3, p0.z + q * 1.5 * Math.sign(p0.z || 1)); c.rotation.z = q * 2; }, () => { c.visible = false; }, i * 0.15); });
        else { const d = ud.dumen; if (aninda) { d.visible = false; return; } const p0 = d.position.clone(); an(1.2, (q) => { d.position.set(p0.x - q * 2, p0.y + Math.sin(q * Math.PI) * 3, p0.z + q * 3); d.rotation.x = q * 12; }, () => { d.visible = false; }); }
    }
    function kaleKur(st) {
        const g = G3, sd = new THREE.Vector3(0.5, 0.45, -1);
        gok(0x050a1e, 0x1d2a55, sd, 0xcfe0ff, 900); g.S.fog = new THREE.Fog(0x141c3c, 40, 160);
        g.dunya.add(new THREE.HemisphereLight(0x5b6fb0, 0x0a0f1c, 0.55)); const ay = new THREE.DirectionalLight(0x9fb4ff, 0.55); ay.position.set(30, 40, -50); ay.castShadow = true; ay.shadow.mapSize.set(dik() ? 1024 : 2048, dik() ? 1024 : 2048); Object.assign(ay.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, far: 200 }); g.dunya.add(ay);
        mk(new THREE.SphereGeometry(6, 24, 16), new THREE.MeshBasicMaterial({ color: 0xf3f0dc, fog: false }), 110, 95, -260, null, false); glow(0xcfe0ff, 90, null, 110, 95, -255, 0.55);
        const yg = new THREE.BufferGeometry(), yp = []; for (let i = 0; i < 900; i++) { const a = Math.random() * Math.PI * 2, e = 0.15 + Math.random() * 1.2, r = 500; yp.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); } yg.setAttribute('position', new THREE.Float32BufferAttribute(yp, 3)); g.dunya.add(new THREE.Points(yg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.6, sizeAttenuation: false, fog: false })));
        mk(new THREE.PlaneGeometry(200, 200), M(0x1f3a2a), 0, 0, 0, null, false).rotation.x = -Math.PI / 2;
        const k = new THREE.Group(); k.position.set(0, 0, -20); g.dunya.add(k); const tas = M(0x5d5f6b), duv = M(0xe9e4d6), cat = M(0x2a3142), alt = M(0xd4a52c, { metalness: 0.6, roughness: 0.35 }), kir = M(0x9e2b25);
        const taban = mk(new THREE.CylinderGeometry(9, 11.5, 4, 4), tas, 0, 2, 0, k); taban.rotation.y = Math.PI / 4; taban.scale.set(1.25, 1, 0.8);
        [[7.6, 3.2, 6], [6, 2.7, 4.8], [4.4, 2.4, 3.6], [3, 2.1, 2.4]].forEach(([w, h, d], i) => { const y0 = 4 + i * 3.3; mk(new THREE.BoxGeometry(w, h, d), duv, 0, y0 + h / 2, 0, k); for (let j = -2; j <= 2; j++) mk(new THREE.BoxGeometry(0.5, 0.7, 0.05), new THREE.MeshBasicMaterial({ color: 0xffc56a }), j * w / 6, y0 + h * 0.55, d / 2 + 0.03, k, false); const r = mk(new THREE.CylinderGeometry(w * 0.42, w * 0.92, 1.3, 4), cat, 0, y0 + h + 0.6, 0, k); r.rotation.y = Math.PI / 4; r.scale.set(1, 1, d / w * 1.15); for (const s of [-1, 1]) mk(new THREE.ConeGeometry(0.25, 0.9, 4), alt, s * w * 0.62, y0 + h + 0.15, d * 0.62, k).rotation.z = s * -0.9; });
        mk(new THREE.ConeGeometry(0.35, 1.4, 6), alt, 0, 4 + 4 * 3.3 + 0.5, 0, k);
        g.pars = glow(0xffe08a, 3.2, k, 0, 4 + 3 * 3.3 + 1.2, 1.4, 0.9);
        for (const s of [-1, 1]) { mk(new THREE.BoxGeometry(1.2, 2.4, 26), tas, s * 26, 1.2, -12); mk(new THREE.BoxGeometry(2, 0.5, 26.5), cat, s * 26, 2.6, -12); }
        const to = new THREE.Group(); to.position.set(0, 0, 17); g.dunya.add(to); for (const s of [-1, 1]) mk(new THREE.CylinderGeometry(0.35, 0.4, 6, 10), kir, s * 3, 3, 0, to); mk(new THREE.BoxGeometry(8.6, 0.5, 0.7), kir, 0, 6.1, 0, to); mk(new THREE.BoxGeometry(9.6, 0.35, 0.9), M(0x1d1d22), 0, 6.55, 0, to); mk(new THREE.BoxGeometry(7, 0.35, 0.5), kir, 0, 5.1, 0, to);
        mk(new THREE.CircleGeometry(6, 32), new THREE.MeshStandardMaterial({ color: 0x0c1a33, roughness: 0.1, metalness: 0.6 }), 3, 0.05, 4, null, false).rotation.x = -Math.PI / 2;
        for (let i = 0; i < 6; i++) mk(new THREE.CircleGeometry(0.5, 10), M(0x2f7a3a), -2 + Math.random() * 10, 0.08, 1 + Math.random() * 6, null, false).rotation.x = -Math.PI / 2;
        const kp = new THREE.Group(); kp.position.set(0, 0, 4); g.dunya.add(kp); for (let i = 0; i < 9; i++) { const a = (i / 8 - 0.5) * Math.PI * 0.8; mk(new THREE.BoxGeometry(2.4, 0.2, 0.9), M(0x8a2f22), 0, Math.cos(a) * 1.4 - 0.6, Math.sin(a) * 4.2, kp); }
        [[-12, 10], [12, 12], [-15, -6], [14, -4], [-8, -12], [9, -13]].forEach(([x, z]) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.dunya.add(t); mk(new THREE.CylinderGeometry(0.25, 0.45, 3.4, 7), M(0x4a3428), 0, 1.7, 0, t); for (let i = 0; i < 7; i++) mk(new THREE.IcosahedronGeometry(1.2 + Math.random() * 0.8, 0), M([0xf6a8c8, 0xf7c1d9, 0xe98ab3][i % 3]), (Math.random() - 0.5) * 3, 3.6 + Math.random() * 1.8, (Math.random() - 0.5) * 3, t); });
        const pg = new THREE.BufferGeometry(), pp = []; for (let i = 0; i < 500; i++) pp.push((Math.random() - 0.5) * 50, Math.random() * 14, (Math.random() - 0.5) * 40); pg.setAttribute('position', new THREE.Float32BufferAttribute(pp, 3)); const pet = new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffb6d3, size: 0.1 })); g.dunya.add(pet);
        [[-8, 12], [8.5, 13], [-5, -8], [5, -8]].forEach(([x, z], i) => { const t = new THREE.Group(); t.position.set(x, 0, z); g.dunya.add(t); mk(new THREE.BoxGeometry(0.8, 1.4, 0.8), tas, 0, 0.7, 0, t); mk(new THREE.BoxGeometry(1, 0.8, 1), M(0x6a6c78), 0, 1.8, 0, t); mk(new THREE.BoxGeometry(0.6, 0.5, 0.62), new THREE.MeshBasicMaterial({ color: 0xffc56a }), 0, 1.8, 0, t, false); mk(new THREE.ConeGeometry(0.9, 0.7, 4), tas, 0, 2.55, 0, t).rotation.y = Math.PI / 4; glow(0xffa94d, 3.5, t, 0, 1.8, 0, 0.7); if (i < 2) { const l = new THREE.PointLight(0xffa94d, 1.2, 12, 2); l.position.set(0, 2, 0); t.add(l); } });
        const ku = new THREE.Group(); ku.position.set(-15, 0, 2); g.dunya.add(ku); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) mk(new THREE.CylinderGeometry(0.18, 0.22, 8, 6), M(0x5a3a26), a * 1.2, 4, b * 1.2, ku);
        mk(new THREE.BoxGeometry(3.4, 0.3, 3.4), M(0x5a3a26), 0, 8, 0, ku); mk(new THREE.ConeGeometry(2.8, 1.6, 4), cat, 0, 10.4, 0, ku).rotation.y = Math.PI / 4;
        kisi(ku, 0, 8.15, 0, 0x3a4a7a, 0x3a4a7a).scale.setScalar(1.3);
        const fe = new THREE.Group(); fe.position.set(0, 9.6, 0); ku.add(fe); mk(new THREE.SphereGeometry(0.35, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0b0 }), 0, 0, 0, fe, false); glow(0xffe7a0, 3, fe, 0, 0, 0, 0.9);
        const sp = new THREE.SpotLight(0xfff0c0, 6, 60, 0.28, 0.5, 1.2); fe.add(sp); const hedef = new THREE.Object3D(); g.dunya.add(hedef); sp.target = hedef;
        const kg = new THREE.ConeGeometry(4.5, 26, 24, 1, true); kg.translate(0, -13, 0); kg.rotateX(-Math.PI / 2); const kon = new THREE.Mesh(kg, new THREE.MeshBasicMaterial({ color: 0xfff0c0, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); fe.add(kon);
        const P = []; for (let i = 0; i <= YOL_L; i++) { const t = i / YOL_L, z = 15 - t * 30, x = Math.sin(t * 5) * 3.5 * (1 - t); let y = 0.12; if (z < 7 && z > 1) y = 0.12 + Math.cos(((z - 4) / 4.2) * Math.PI * 0.4) * 1.3 - 0.4; P.push(new THREE.Vector3(z < 7 && z > 1 ? 0 : x, Math.max(0.12, y), z)); }
        P[YOL_L].set(0, 4.4, -14.6); P[YOL_L - 1].set(0, 3.0, -13.1); P[YOL_L - 2].set(0, 1.6, -11.6); g.P = P; to.position.set(1, 0, 8.6); to.scale.setScalar(0.8);
        g.ozelIk = {}; P.forEach((p, i) => { if (i === YOL_L) return; mk(new THREE.CylinderGeometry(0.9, 1, 0.25, 8), M(0x77787f), p.x, p.y - 0.1, p.z, null, false); const o = st.ozel[i]; if (o && st.kul.indexOf(i) === -1) g.ozelIk[i] = ikon(OZEL_IK[o], 1.4, null, p.x, p.y + 1.3, p.z); });
        const nj = new THREE.Group(); g.dunya.add(nj); for (let i = 0; i < 3; i++) kisi(nj, (i - 1) * 0.9, 0, (i % 2) * 0.7 - 0.35, 0x16161a, [0xe63946, 0x2a9d8f, 0xf4a261][i], true).scale.setScalar(1.6); const nh = new THREE.Mesh(new THREE.RingGeometry(1.5, 1.95, 32), new THREE.MeshBasicMaterial({ color: 0xc4b5fd, transparent: true, opacity: 0.8, side: THREE.DoubleSide, depthWrite: false })); nh.rotation.x = -Math.PI / 2; nh.position.y = 0.08; nj.add(nh); glow(0x9b7bff, 5, nj, 0, 1.2, 0, 0.35); g.kalici.push(() => { nh.scale.setScalar(1 + Math.sin(G3.t * 4) * 0.1); nh.material.opacity = 0.55 + Math.sin(G3.t * 4) * 0.25; });
        nj.position.copy(P[st.konum]); g.nj = nj;
        g.hedefYer = new THREE.Vector3(-5, 0, 6);
        g.kalici.push(() => {
            const a = Math.sin(G3.t * 0.5) * 0.9, tp = G3.bakis ? new THREE.Vector3(G3.cam.position.x * 0.6, 1, G3.cam.position.z) : new THREE.Vector3(-5 + Math.cos(a) * 14, 0, 2 + Math.sin(a) * 12);
            g.hedefYer.lerp(tp, G3.bakis ? 0.12 : 0.05); hedef.position.copy(g.hedefYer); fe.lookAt(g.hedefYer); kon.material.opacity = G3.bakis ? 0.22 : 0.09; sp.intensity = G3.bakis ? 10 : 6;
            const pa = pet.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { let y = pa.getY(i) - 0.02; if (y < 0) y = 14; pa.setY(i, y); pa.setX(i, pa.getX(i) + Math.sin(G3.t + i) * 0.01); } pa.needsUpdate = true;
            nj.children.forEach((n, i) => { if (n.userData.sc) n.userData.sc.rotation.z = 1.1 + Math.sin(G3.t * 8 + i) * 0.25; }); g.pars.material.opacity = 0.6 + Math.sin(G3.t * 3) * 0.3;
        });
    }
    function kameraYerlestir(tid, aninda) {
        if (!G3) return; const g = G3;
        if (tid === 'hazineharita' && g.tayfa) { const t = g.tayfa.position, bx = t.x * 0.62, bz = t.z * 0.45 + 1; g.odak.set(bx, 0, bz); g.camH.set(bx - 2, dik() ? 40 : 24, bz + (dik() ? 34 : 27)); }
        else if (tid === 'abordaj') { g.odak.set(1, 3, 0); g.camH.set((dik() ? -8 : -6) + Math.sin(g.t * 0.15) * 1.5, dik() ? 19 : 13, dik() ? 46 : 30); }
        else if (g.nj) { const b = g.nj.position; g.odak.set(b.x * 0.5, 2 + b.y * 0.6, b.z - 6); g.camH.set(b.x + 7, (dik() ? 18 : 12) + Math.max(0, b.y), b.z + (dik() ? 28 : 21)); }
        // skor paneli sağda (KM_OYUN_DOK_VARSAYILAN 'sag'): geniş ekranda sahne sola kaysın, gemi/kale panelin altında kalmasın
        if (!dik()) { const sx = tid === 'abordaj' ? 6 : 5; g.odak.x += sx; g.camH.x += sx; }
        if (aninda) { g.camP.copy(g.camH); g.bak.copy(g.odak); }
    }
    function dongu() {
        if (!G3) return;
        const g = G3, kap = g.kap;
        if (!kap.isConnected || aktifTema() !== g.tid) { sahne3Kapat(); return; }
        g.raf = requestAnimationFrame(dongu);
        if (document.hidden) return;
        const simdi = performance.now(), dt = Math.min(0.05, g.son ? (simdi - g.son) / 1000 : 0.016); g.son = simdi; g.t += dt;
        if (!g.olcuBitti) { g.kareSure.push(dt); if (g.t > 3) { g.olcuBitti = true; const ort = g.kareSure.slice(5).reduce((a, b) => a + b, 0) / Math.max(1, g.kareSure.length - 5); if (ort > 0.07 && !window.__h3Zorla3B) { try { localStorage.setItem('dag_h3_2b', '1'); } catch (e) { } const tid = g.tid; sahne3Kapat(); m3SahneKur(tid); return; } } }
        for (let i = g.an.length - 1; i >= 0; i--) { const a = g.an[i]; a.t += dt; if (a.t < 0) continue; const q = Math.min(1, a.t / a.sure); try { a.fn(q); } catch (e) { } if (q >= 1) { g.an.splice(i, 1); if (a.bit) try { a.bit(); } catch (e) { } } }
        g.kalici.forEach((f) => { try { f(dt); } catch (e) { } });
        g.parts = g.parts.filter((p) => { p.l -= dt; if (p.l <= 0) { if (g.dunya) g.dunya.remove(p.s); p.s.material.dispose(); return false; } p.v.y -= dt * 6; p.s.position.addScaledVector(p.v, dt); const k = p.l / p.L; p.s.material.opacity = k; p.s.scale.setScalar(p.b * (1.4 - k * 0.4)); return true; });
        if (g.tid === 'bekcigozu') bekciZaman();
        kameraYerlestir(g.tid);
        const k = 1 - Math.pow(0.04, dt); g.camP.lerp(g.camH, k); g.bak.lerp(g.odak, k);
        g.cam.position.copy(g.camP); g.cam.lookAt(g.bak);
        g.R.render(g.S, g.cam);
    }

    /* ================================================================ bekçinin bakışı (gerçek zamanlı, durum dışı) */
    let _bakis = { sonraki: 0, soru: false, aktif: false };
    function bekciPlanla() { const st = durum('bekcigozu'), b = BEKCI[st.bekci || 0]; _bakis.sonraki = performance.now() + (b.min + Math.random() * (b.max - b.min)) * 1000; }
    function bekciZaman() { if (_bakis.aktif || _bakis.soru || _kilit) return; const st = (_onbellek.bekcigozu && _onbellek.bekcigozu.st) || durum('bekcigozu'); if (st.faz !== 'oyun') return; if (!_bakis.sonraki) return bekciPlanla(); if (performance.now() > _bakis.sonraki) bekciBak(); }
    function bekciBak() {
        const st = durum('bekcigozu'); if (_bakis.aktif || st.faz !== 'oyun') return;
        const hile = Math.random() < BEKCI[st.bekci || 0].hile; _bakis.aktif = true; if (G3) G3.bakis = true; SES.gong();
        const v = $('m3-vin'); if (v) v.classList.add('acik');
        afis('👁 BEKÇİ BAKIYOR!\nHEYKEL OL! Kimse kıpırdamasın', '#ff8a7a');
        if (hile) { sonra2(() => { bakisBitir(); afis('🦊 KANDIRDIM!\nbekçi geri döndü… ama dikkat!', '#ffd23f'); bekciPlanla(); }, 1700); return; }
        sonra2(() => { bakisBitir(); _bakis.soru = true; hud('bekcigozu'); }, 3800);
    }
    function bakisBitir() { _bakis.aktif = false; if (G3) G3.bakis = false; const v = $('m3-vin'); if (v) v.classList.remove('acik'); }
    let _z2 = []; const sonra2 = (fn, ms) => { _z2.push(setTimeout(fn, ms)); };

    /* ================================================================ HUD */
    function yuzen(tid, yazi, pos3, renkCss) {
        const kap = panel(tid) && panel(tid).querySelector('.m3-sahne'); if (!kap) return;
        let x = kap.clientWidth / 2, y = kap.clientHeight * 0.45;
        if (G3 && pos3) { const v = pos3.clone().project(G3.cam); x = (v.x + 1) / 2 * kap.clientWidth; y = (1 - v.y) / 2 * kap.clientHeight; }
        const el = document.createElement('div'); el.className = 'm3-yuzen'; el.textContent = yazi; el.style.color = renkCss || '#fff'; el.style.left = x + 'px'; el.style.top = y + 'px'; kap.appendChild(el); setTimeout(() => el.remove(), 1500);
    }
    function afis(yazi, renkCss) { const a = $('m3-afis'); if (!a) return; a.textContent = yazi; a.style.color = renkCss || '#fff'; a.classList.remove('gor'); void a.offsetWidth; a.classList.add('gor'); }
    function avatar(s, px) {
        const st = 'width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * 0.38) + 'px;';
        if (typeof fotoAvatarHTML === 'function') return fotoAvatarHTML('s:' + kimlik(s), s.ad, 'm3-av', false, st);
        return '<span class="m3-av" style="' + st + '">' + esc(String(s.ad).slice(0, 2).toLocaleUpperCase('tr-TR')) + '</span>';
    }
    function aktifSporcu() { const i = typeof _kmOyunAktifIndex !== 'undefined' ? _kmOyunAktifIndex : -1, s = liste()[i]; return s && atabilenler().indexOf(s) !== -1 ? s : null; }
    const kalpHTML = (n) => '❤️'.repeat(Math.max(0, n)) + '<span style="opacity:.25;filter:grayscale(1)">' + '❤️'.repeat(Math.max(0, 3 - n)) + '</span>';
    function durumHTML(tid, st) {
        const sat = (a, b, c) => '<div class="m3-sat' + (c ? ' ' + c : '') + '"><span>' + a + '</span><span>' + b + '</span></div>';
        const cub = (v, mx, rk) => '<div class="m3-cub"><i style="width:' + Math.max(0, Math.min(100, v / Math.max(1, mx) * 100)).toFixed(1) + '%;background:' + rk + '"></i></div>';
        let d = '';
        if (tid === 'hazineharita') {
            d += sat('🏝️ ' + st.ada + '. ada', '🏆 ' + st.hazine + ' hazine · 💰 ' + st.altin + ' altın');
            d += sat('Hazineye', '<b>' + hhKalan(st) + '</b> taş' + (st.papaganBu || st.papagan ? ' · 🦜 iyi ok +1' : ''));
            if (st.yilan) d += sat('🐍 Yılan yolda', '<b style="color:#ffb0a0">bir iyi ok kovar</b>');
        } else if (tid === 'abordaj') {
            const K = KAPTAN[st.kaptan];
            d += sat(K.ikon + ' ' + K.ad + ' · ' + st.korsanNo + '. korsan', '🏴‍☠️ ' + st.esir + ' esir' + (st.kacan ? ' · ' + st.kacan + ' kaçtı' : ''));
            PK.forEach((k) => { d += sat(PARCA[k].ik + ' ' + PARCA[k].ad + (st.sis === k ? ' 👻 siste' : ''), st.hp[k] > 0 ? st.hp[k] + ' / ' + st.max : '<b style="color:#a3e635">KIRILDI</b>') + cub(st.hp[k], st.max, st.hedef === k ? 'linear-gradient(90deg,#ffd23f,#ff9a3d)' : 'linear-gradient(90deg,#ff6a4d,#ff9a7a)'); });
            d += sat('Gemimiz', kalpHTML(st.kalp) + ' · korsan ' + Math.max(1, st.F - st.sayac) + ' seri sonra ateş eder');
        } else {
            const B = BEKCI[st.bekci || 0];
            d += sat(B.ikon + ' ' + B.ad + ' · ' + st.kale + '. kale', '📜 ' + st.parsomen + ' parşömen');
            d += sat('Parşömene', '<b>' + (YOL_L - st.konum) + '</b> taş') + cub(st.konum, YOL_L, 'linear-gradient(90deg,#7c5cff,#ff5a8a)');
            d += sat('Alarm', '🔔'.repeat(st.alarm) + '<span style="opacity:.3">' + '🔔'.repeat(3 - st.alarm) + '</span>' + (st.kopek ? ' · 🐕 köpek: bir iyi ok susturur' : ''));
        }
        { const say = tid === 'hazineharita' ? st.hazine : tid === 'abordaj' ? st.esir : st.parsomen, E = tid === 'abordaj' ? [1, 2, 3] : yildizEsik(st.S || atabilenler().length), y = tid === 'abordaj' ? Math.min(3, say) : yildizOf(say, st.S || atabilenler().length), ne = tid === 'hazineharita' ? 'hazine' : tid === 'abordaj' ? 'esir' : 'parşömen';
            d += sat('<span class="m3-yil">' + '⭐'.repeat(y) + '<i>' + '⭐'.repeat(3 - y) + '</i></span>', y >= 3 ? '<b style="color:#ffd23f">üç yıldız!</b>' : (y + 1) + '. yıldız: <b>' + E[y] + ' ' + ne + '</b>'); }
        d += sat('Tur ' + Math.min(st.tur, st.turSay) + ' / ' + st.turSay, buTurAtan(st) + ' / ' + atabilenler().length + ' attı', 'ince');
        return d;
    }
    function kararHTML(tid, st) {
        if (st.faz !== 'oyun') return '';
        const kb = (b, ne, cls, alt, kapali) => '<button type="button" data-m3="' + ne + '" class="' + (cls || '') + '"' + (kapali ? ' disabled' : '') + '><em>' + b + '</em>' + (alt ? '<small>' + alt + '</small>' : '') + '</button>';
        if (tid === 'hazineharita') {
            const H = harita(st.seed), n = H.N[st.konum];
            if (st.tuzak) return '<div class="m3-karar"><b>🕳️ TUZAK! Sıradakiler 5 kez zıplasın, tayfayı çekip çıkarsın!</b><div class="m3-kb">' + kb('✔ Yaptılar', 'tuzak-ok', 'sag', 'tayfa yola devam') + kb('Yapmadılar', 'tuzak-yok', 'sol', '2 taş geri') + '</div><span class="m3-not">Dokunulmazsa "yaptılar" sayılır.</span></div>';
            if (st.catal) return '<div class="m3-karar"><b>🛑 YOL AYRIMI! Sol için sol el, sağ için sağ el yukarı!</b><div class="m3-kb">' + kb('⬅️ ' + n.etk[0], 'yol-0', 'sol', IKON_ACIK(st, H, n.next[0])) + kb(n.etk[1] + ' ➡️', 'yol-1', 'sag', IKON_ACIK(st, H, n.next[1])) + '</div><span class="m3-not">Dokunulmazsa sol yol seçilir.</span></div>';
            const s = aktifSporcu(); if (!s) return '';
            return '<div class="m3-karar ince"><b>✋ Sıradakiler tahmin: ' + esc(ilkAd(s.ad)) + ' kaç taş ilerletir? 0, 1, 2… parmakla göster!</b>' + (st.tahminSeri ? '<span class="m3-not">💰 Bu seride altın verildi.</span>' : '<div class="m3-kb">' + kb('Çoğunluk bildi', 'tahmin', 'sag', '+1 altın') + '</div>') + '</div>';
        }
        if (tid === 'abordaj') {
            return '<div class="m3-karar ince"><b>🎯 Nişancı şefleri sıradakiler: parmakla gösterip bağırın, nereye nişan alalım?</b><div class="m3-kb uc">' + PK.map((k) => kb(PARCA[k].ik + ' ' + PARCA[k].ad, 'hedef-' + k, st.hedef === k ? 'on' : '', st.hp[k] <= 0 ? 'kırıldı' : st.sis === k ? '👻 siste' : PARCA[k].etk, st.hp[k] <= 0 || st.sis === k)).join('') + '</div></div>';
        }
        if (_bakis.soru) return '<div class="m3-karar"><b>👁 Bekçi baktı! Herkes heykel kaldı mı?</b><div class="m3-kb">' + kb('✔ Herkes heykeldi', 'heykel-ok', 'sag', 'gölgeler sessiz') + kb('✋ Kıpırdayan oldu', 'heykel-kipir', 'sol', 'alarm +1') + '</div></div>';
        return '<div class="m3-karar ince"><b>🥷 Sıradakiler: gözünüz bekçide! Fener salona dönerse HEYKEL olun.' + (BEKCI[st.bekci || 0].hile ? ' 🦊 Bu bekçi bazen bakar gibi yapar!' : '') + '</b><div class="m3-kb">' + kb('👁 Bekçi şimdi baksın', 'bak', '', 'koç istediği an') + '</div></div>';
    }
    function IKON_ACIK(st, H, j) { const l = []; let k = j, g = 0; while (k != null && H.N[k] && H.N[k].dal != null && g++ < 6) { if (st.acik.indexOf(k) !== -1 && H.N[k].tip !== 'bos') l.push(IKON[H.N[k].tip]); k = H.N[k].next[0]; } return l.length ? 'haritada: ' + l.join(' ') : '? ? ?'; }
    function hud(tid) {
        const p = panel(tid); if (!p || !$('m3-hud')) return;
        const st = durum(tid), l = atabilenler(), s = aktifSporcu();
        const esik = s ? esikOf(ortalama(s)) : 7;
        const hedefSvg = '<svg viewBox="0 0 40 40" class="m3-hedef" data-esik="' + esik + '" aria-hidden="true"><circle class="m" cx="20" cy="20" r="19"/><circle class="k" cx="20" cy="20" r="13"/><circle class="s" cx="20" cy="20" r="6.5"/></svg>';
        $('m3-sira').innerHTML = st.faz === 'son' ? '<div class="m3-sira-yazi"><small>OYUN BİTTİ</small><b>' + OYUN[tid].ikon + ' ' + esc(OYUN[tid].ad) + '</b></div>'
            : s ? avatar(s, 52) + '<div class="m3-sira-yazi"><small>SIRADA · ' + st.tur + '. TUR</small><b>' + esc(ilkAd(s.ad)) + '</b><em>İyi ok: ' + esikYazi(esik) + ' · sarı = 2</em></div>' + hedefSvg
                : '<div class="m3-sira-yazi"><small>' + st.tur + '. TUR</small><b>Sporcuya dokun</b></div>';
        $('m3-durum').innerHTML = durumHTML(tid, st);
        $('m3-serit').innerHTML = l.map((k) => { const key = kimlik(k), atti = (st.atan[key] || 0) >= st.tur, su = s === k && st.faz !== 'son'; return '<span class="m3-k' + (su ? ' su' : atti ? ' atti' : '') + '" style="--r:' + renk(tid, liste().indexOf(k)) + '" title="' + esc(k.ad) + '">' + avatar(k, 34) + '</span>'; }).join('');
        $('m3-kural').textContent = OYUN[tid].kural; $('m3-kural').style.display = (st.tur === 1 && buTurAtan(st) < 3) ? '' : 'none';
        $('m3-kararlar').innerHTML = kararHTML(tid, st);
        if (st.faz === 'son' && !$('m3-son')) sonKart(tid);
        if (st.faz !== 'son') { const sk = $('m3-son'); if (sk) sk.remove(); }
        if (!G3) duz2B(tid); else aticiEtiket(tid);
    }
    function sonKart(tid) {
        const st = durum(tid), kap = panel(tid).querySelector('.m3-sahne'); if (!kap) return;
        const r = st.sonuc || { kazandi: false, yildiz: 0 }, adlar = st.finalAdlar || atabilenler().map((s) => ilkAd(s.ad));
        const yild = '<div class="m3-yildiz">' + '⭐'.repeat(r.yildiz) + '<span>' + '⭐'.repeat(3 - r.yildiz) + '</span></div>';
        let h = '', p = '';
        if (tid === 'hazineharita') { h = r.kazandi ? '🏆 ' + st.hazine + ' HAZİNE BULUNDU!' : '🗺️ HAZİNE BU SEFER SAKLI KALDI'; p = r.kazandi ? 'Tayfa ' + st.hazine + ' adanın hazinesini buldu, ' + st.altin + ' altın topladı.' : 'Herkes attı. Hazineye ' + hhKalan(st) + ' taş kalmıştı. Yeniden oynayınca ada başka olacak.'; }
        else if (tid === 'abordaj') { h = r.kazandi ? '🏳️ ' + st.esir + ' KORSAN TESLİM OLDU!' : '⛵ KORSANLAR KAÇTI'; p = r.kazandi ? 'Kaptan ' + KAPTAN[st.kaptan].ad + ' ve tayfası esir.' + (st.kacan ? ' ' + st.kacan + ' korsan kaçtı.' : '') : 'Herkes attı. Bir dahaki derste önce topları kırmayı deneyin!'; }
        else { h = r.kazandi ? '📜 ' + st.parsomen + ' PARŞÖMEN BİZİM!' : '🏯 PARŞÖMEN KALEDE KALDI'; p = r.kazandi ? 'Gölge Klanı ' + st.parsomen + ' kaleden parşömeni aldı.' : 'Herkes attı. Ninjalar parşömene ' + (YOL_L - st.konum) + ' taş kala durdu.'; }
        const d = document.createElement('div'); d.id = 'm3-son'; d.className = 'm3-son' + (r.kazandi ? ' kazan' : ' kayip');
        d.innerHTML = '<div class="m3-son-ic"><h2>' + h + '</h2>' + yild + '<p>' + esc(p) + '</p><p class="m3-hep">Hep birlikte:</p><div class="m3-son-adlar">' + adlar.map((a) => '<span>' + esc(a) + '</span>').join('') + '</div><div class="m3-son-btn"><button type="button" data-m3="yeniden">↺ Yeniden oyna</button></div></div>';
        kap.appendChild(d);
    }
    function duz2B(tid) {
        const z = $('m3-2b'); if (!z) return; const st = durum(tid);
        if (tid === 'hazineharita') { const k = hhKalan(st); z.innerHTML = '<div class="m3-2b-yol"><span>🏴‍☠️</span>' + Array.from({ length: k }, () => '<i>⚪</i>').join('') + '<span>🏆</span></div><div class="m3-2b-alt">🏝️ ' + st.ada + '. ada · 🏆 ' + st.hazine + ' · 💰 ' + st.altin + '</div>'; }
        else if (tid === 'abordaj') z.innerHTML = '<div class="m3-2b-yol"><span>⛵</span><span>⚔️</span><span>🏴‍☠️</span></div><div class="m3-2b-alt">' + PK.map((k) => PARCA[k].ik + ' ' + (st.hp[k] > 0 ? st.hp[k] + '/' + st.max : '✖')).join(' · ') + ' · ' + kalpHTML(st.kalp) + '</div>';
        else z.innerHTML = '<div class="m3-2b-yol">' + Array.from({ length: YOL_L + 1 }, (_, i) => i === st.konum ? '<span>🥷</span>' : i === YOL_L ? '<span>📜</span>' : '<i>' + (st.ozel[i] && st.kul.indexOf(i) === -1 ? OZEL_IK[st.ozel[i]] : '⚪') + '</i>').join('') + '</div><div class="m3-2b-alt">🔔 ' + st.alarm + '/3 · 📜 ' + st.parsomen + '</div>';
    }

    /* ================================================================ seri */
    let _kilit = false, _z = [], _bekleyenTur = null;
    const sonra = (fn, ms) => { const t = setTimeout(fn, ms); _z.push(t); };
    const zTemizle = () => { _z.forEach(clearTimeout); _z = []; };
    function m3Seri(tid, s, i, kaydedilecek, done) {
        if (_bekleyenTur) { const f = _bekleyenTur; _bekleyenTur = null; try { f(); } catch (e) { } }
        zTemizle();
        const st = durum(tid), bit = () => { _kilit = false; try { done(); } catch (e) { } hud(tid); };
        if (st.faz !== 'oyun') { try { done(); } catch (e) { } return; }
        _kilit = true; if (tid === 'bekcigozu' && _bakis.soru) { _bakis.soru = false; bekciPlanla(); }
        const n = Math.max(1, atabilenler().length), key = kimlik(s), esik = esikOf(ortalama(s));
        const pl = (kaydedilecek || []).map((k) => puan(k.puan)), sn = pl.map((p) => sinifla(p, esik));
        let basNot = null, basEv = [];
        if (tid === 'hazineharita') { const r0 = hhSeriBasi(st); basNot = r0.not; basEv = r0.ev; }
        else if (tid === 'abordaj') abSeriBasi(st);
        const once = JSON.parse(JSON.stringify(st));
        const okFn = tid === 'hazineharita' ? hhOk : tid === 'abordaj' ? abOk : bkOk;
        const evler = sn.map((c, j) => okFn(st, c, pl[j]));
        st.okTop += pl.length; st.iyiTop += sn.filter((c) => c === 'iyi').length; st.seri++;
        st.atan[key] = st.tur; st.katki[key] = (st.katki[key] || 0) + sn.filter((c) => c === 'iyi').length;
        const son = tid === 'hazineharita' ? hhSeriSonu(st) : tid === 'abordaj' ? abSeriSonu(st, n) : bkSeriSonu(st);
        const turBitti = herkesAtti(st), sonTur = turBitti && st.tur >= st.turSay;
        if (sonTur) bitirHesapla(tid, st);
        kaydet(tid);
        if (!panel(tid)) { if (turBitti && !sonTur) { st.tur++; kaydet(tid); } return bit(); }
        if (basNot) afis(basNot, '#ffd23f');
        if (basEv.length) evGorsel(tid, basEv, once);
        const g0 = (basNot || basEv.length) ? 1.2 + okEkSure(tid, { ev: basEv }) : 0;
        let tsure = 0; const ARA = 0.55;
        evler.forEach((ev, j) => { const t = g0 + tsure; sonra(() => okGorsel(tid, s, sn[j], pl[j], ev, once), t * 1000); tsure += ARA + okEkSure(tid, ev); });
        const okBitti = g0 + tsure + 0.4;
        sonra(() => { seriSonuGorsel(tid, son, st); hud(tid); }, okBitti * 1000);
        const bek = (okBitti + (son.ates || son.kacti ? 2.2 : 0.6)) * 1000;
        if (turBitti) _bekleyenTur = () => turSonu(tid, null, sonTur);
        sonra(() => { if (turBitti) { if (!_bekleyenTur) return bit(); _bekleyenTur = null; turSonu(tid, bit, sonTur); } else bit(); }, bek);
    }
    function okEkSure(tid, ev) { if (!ev || !ev.ev) return ev && ev.teslim ? 1.6 : ev && ev.kirildi ? 0.9 : 0; let t = 0; ev.ev.forEach((e) => { t += e.git != null ? 0.42 : (e.hazine != null || e.parsomen != null) ? 2.2 : (e.yeniAda != null || e.yeniKale != null) ? 1.0 : 0.5; }); return t; }
    function okGorsel(tid, s, sinif, p, ev, once) {
        const css = sinif === 'iyi' ? '#ffd23f' : sinif === 'orta' ? '#7cc4ff' : '#aab';
        if (tid === 'abordaj') { topAtes(ev, p, sinif); return; }
        if (ev.sonuc === 'yilanKacti') { afis('🐍 KAÇTI!\niyi ok yılanı kovaladı', '#a3e635'); if (G3 && G3.yilanIk) { const y = G3.yilanIk; an(0.6, (q) => { y.material.opacity = 1 - q; y.position.y += 0.05; }); } SES.iyi(); hud(tid); return; }
        if (ev.sonuc === 'kopekSustu') { afis('🐕 SUSTU!\niyi ok köpeği uyuttu', '#a3e635'); SES.iyi(); hud(tid); return; }
        if (ev.sonuc === 'adim') { yuzen(tid, (p >= 9 ? '⭐ ' : '') + '+' + ev.n + ' taş', null, css); evGorsel(tid, ev.ev, once); }
        else yuzen(tid, ev.sonuc === 'iska' ? 'ıska' : 'bu ok yürütmedi', null, ev.sonuc === 'iska' ? '#9aa' : '#cfd8ff');
        hud(tid); void s;
    }
    // olay listesini sırayla oynat (taş taş yürüme + bulut kalkar + ikon uçar)
    function evGorsel(tid, ev, once) {
        let t = 0; void once;
        ev.forEach((e) => {
            const gec = t;
            if (e.git != null) { t += 0.42; sonra(() => { yuruGorsel(tid, e.git); SES.adim(); }, gec * 1000); }
            else { t += (e.hazine != null || e.parsomen != null) ? 2.2 : 0.5; sonra(() => olayGorsel(tid, e), gec * 1000); }
        });
    }
    function dugumYer(tid, k) { if (!G3) return null; if (tid === 'hazineharita' && G3.dugum) { const d = G3.dugum[k]; return d ? new THREE.Vector3(d.x, d.y, d.z) : null; } if (tid === 'bekcigozu' && G3.P) return G3.P[Math.min(k, YOL_L)].clone(); return null; }
    function yuruGorsel(tid, k) {
        if (!G3) return; const tok = tid === 'hazineharita' ? G3.tayfa : G3.nj, p1 = dugumYer(tid, k); if (!tok || !p1) return;
        const p0 = tok.position.clone(); an(0.38, (q) => { tok.position.lerpVectors(p0, p1, q); tok.position.y += Math.sin(q * Math.PI) * 0.9; if (tid === 'hazineharita') tok.rotation.y = Math.atan2(-(p1.z - p0.z), p1.x - p0.x); });
        if (tid === 'hazineharita' && G3.bulut && G3.bulut[k] && G3.bulut[k].visible) { const b = G3.bulut[k]; sonra(() => { an(0.5, (q) => b.scale.setScalar(Math.max(0.01, 1 - q)), () => { b.visible = false; }); parcacik(p1.clone().add(new THREE.Vector3(0, 1, 0)), 14, 0xffffff, 3, 0.8, 0.9, 0.6, false); }, 300); }
    }
    function ikonUc(e, p) { if (!G3 || !p) return; const s = ikon(e, 1.8, null, p.x, p.y + 0.6, p.z); an(1.4, (q) => { s.position.y = p.y + 0.6 + q * 2.4; s.material.opacity = 1 - q * q; }, () => { if (G3 && G3.dunya) G3.dunya.remove(s); }); }
    function olayGorsel(tid, e) {
        const k = e.altin != null && e.hazine == null ? e.altin : e.papagan != null ? e.papagan : e.yilan != null ? e.yilan : e.tuzak != null ? e.tuzak : e.harita != null ? e.harita : e.hazine != null ? e.hazine : e.gecit != null ? e.gecit : e.kopek != null ? e.kopek : e.can != null ? e.can : null;
        const p = k != null ? dugumYer(tid, k) : null;
        if (G3 && G3.ikonlar && k != null && G3.ikonlar[k]) { G3.dunya.remove(G3.ikonlar[k]); delete G3.ikonlar[k]; }
        if (G3 && G3.ozelIk && k != null && G3.ozelIk[k]) { const s = G3.ozelIk[k]; delete G3.ozelIk[k]; an(0.5, (q) => { s.material.opacity = 1 - q; }, () => { if (G3 && G3.dunya) G3.dunya.remove(s); }); }
        if (tid === 'hazineharita') {
            if (e.hazine != null) { SES.altin(); if (G3 && G3.kapak) { an(1.2, (q) => { G3.kapak.rotation.x = -q * 1.9; G3.sglow.material.opacity = 0.15 + q * 0.85; }); for (let i = 0; i < 5; i++) sonra(() => p && parcacik(p.clone().add(new THREE.Vector3(0, 1.5, 0)), 50, 0xffd23f, 7, 1.8, 0.6, 1), i * 280); } afis('🏆 HAZİNE BULUNDU!\nyelkenler açılıyor: yeni ada!', '#ffd23f'); }
            else if (e.yeniAda != null) sonra(() => { if (G3) { sahneOyunKur(tid); afis('⛵ YENİ ADA!\nbulutların altında yeni sırlar', '#7fe0c9'); } hud(tid); }, 1200);
            else if (e.altin != null) { SES.altin(); ikonUc('💰', p); if (p) parcacik(p.clone().add(new THREE.Vector3(0, 0.6, 0)), 30, 0xffd23f, 4, 1, 0.5); yuzen(tid, '💰 +2 altın', p, '#ffd23f'); }
            else if (e.papagan != null) { ikonUc('🦜', p); afis('🦜 PAPAĞAN!\nsonraki seride iyi ok +1 taş', '#7fe0c9'); SES.iyi(); }
            else if (e.yilan != null) { if (G3 && p) G3.yilanIk = ikon('🐍', 2, null, p.x + 1, p.y + 1.4, p.z); afis('🐍 YILAN!\nkovmak için bir iyi ok', '#ff8a7a'); SES.alarm(); }
            else if (e.tuzak != null) { ikonUc('🕳️', p); afis('🕳️ TUZAK!\nsıradakiler zıplayarak kurtarsın', '#ff8a7a'); SES.alarm(); }
            else if (e.harita != null) { ikonUc('🗺️', p); afis('🗺️ HARİTA PARÇASI\nsıradaki yol ayrımı aydınlandı', '#ffd23f'); const st = durum(tid), H = harita(st.seed); (e.ac || []).forEach((j) => { if (!G3 || !G3.bulut) return; const b = G3.bulut[j]; if (b) b.visible = false; const n = H.N[j], d = G3.dugum[j]; if (n.tip !== 'bos' && !G3.ikonlar[j]) G3.ikonlar[j] = ikon(IKON[n.tip], 1.3, null, d.x, d.y + 1.2, d.z); }); }
        } else {
            if (e.parsomen != null) { SES.zil(); afis('📜 PARŞÖMEN BİZİM!\nsıradaki kaleye!', '#ffd23f'); for (let i = 0; i < 5; i++) sonra(() => parcacik(new THREE.Vector3(0, 22, -20), 50, [0xffd23f, 0xff5a8a, 0x7fe0c9][i % 3], 9, 1.8, 0.7, 0.3), i * 300); }
            else if (e.yeniKale != null) sonra(() => { if (G3) { sahneOyunKur(tid); afis('🏯 YENİ KALE!\nbekçi aynı, yol başka', '#c4b5fd'); } hud(tid); }, 1200);
            else if (e.gecit != null) { afis('🎋 GİZLİ GEÇİT!\n+2 taş', '#a3e635'); SES.iyi(); }
            else if (e.kopek != null) { afis('🐕 KÖPEK UYANDI!\nsusturmak için bir iyi ok', '#ff8a7a'); SES.alarm(); }
            else if (e.can != null) { afis('🔔 ÇAN!\nsıradakiler fısıldasın: şşşt! · alarm −1', '#7cc4ff'); }
        }
        hud(tid);
    }
    function topAtes(ev, p, sinif) {
        const tid = 'abordaj';
        if (!G3 || !G3.biz) { if (ev.kirildi) afis(PARCA[ev.kirildi].ik + ' ' + buyuk(PARCA[ev.kirildi].ad) + ' KIRILDI!', '#a3e635'); hud(tid); return; }
        const ud = G3.biz.userData, c = ud.toplar[Math.floor(Math.random() * ud.toplar.length)], bas = new THREE.Vector3(); c.localToWorld(bas.set(0, 0, 0));
        const vur = ev.sonuc === 'vur', hed0 = parcaYer(ev.hedef), hed = vur ? hed0 : hed0.clone().add(new THREE.Vector3((Math.random() - 0.5) * 8, -3, 5 + Math.random() * 3));
        parcacik(bas, 18, 0xfff0b0, 3, 0.35, 1.2, 0.3); parcacik(bas, 10, 0x888888, 2, 1.4, 1.4, 0.6, false); SES.top();
        const top = mk(new THREE.SphereGeometry(0.28, 10, 8), M(0x1a1a1a, { metalness: 0.5 }), bas.x, bas.y, bas.z); const ust = Math.max(bas.y, hed.y) + 4;
        an(0.9, (q) => { top.position.lerpVectors(bas, hed, q); top.position.y = bas.y + (hed.y - bas.y) * q + Math.sin(q * Math.PI) * (ust - Math.max(bas.y, hed.y)); }, () => {
            if (G3 && G3.dunya) G3.dunya.remove(top);
            if (vur) { parcacik(hed, 40, 0xff9a3c, 6, 0.9, 1.1, 0.6); parcacik(hed, 14, 0x6b4a2b, 5, 1.2, 0.4, 0.8, false); SES.pat(); yuzen(tid, (p >= 9 ? '⭐ ' : '') + '−' + ev.d + ' ' + PARCA[ev.hedef].ad, hed, sinif === 'iyi' ? '#ffd23f' : '#fff'); }
            else { parcacik(new THREE.Vector3(hed.x, 0.3, hed.z), 40, 0xffffff, 5, 1, 0.7, 1.2, false); SES.su(); yuzen(tid, ev.sonuc === 'iska' ? 'suya düştü' : 'sıyırdı', hed, '#9fb2c4'); }
            if (ev.kirildi) { parcaKirGorsel(ev.kirildi); afis(PARCA[ev.kirildi].ik + ' ' + buyuk(PARCA[ev.kirildi].ad) + ' KIRILDI!\n' + PARCA[ev.kirildi].kir, '#a3e635'); }
            if (ev.teslim) sonra(() => { SES.zil(); if (G3 && G3.ko && G3.ko.userData.bayrak) G3.ko.userData.bayrak.material.color.setHex(0xffffff); afis('🏳️ KORSAN TESLİM!\nsıradaki korsan ufukta…', '#ffd23f'); for (let i = 0; i < 4; i++) sonra(() => G3 && G3.ko && parcacik(G3.ko.position.clone().add(new THREE.Vector3(0, 6, 0)), 40, [0xffd23f, 0xff5a5a, 0x4aa8ff][i % 3], 7, 1.6, 0.6, 1), i * 300); sonra(() => { if (G3) sahneOyunKur(tid); hud(tid); }, 1500); }, 900);
            hud(tid);
        });
    }
    function seriSonuGorsel(tid, son, st) {
        if (tid !== 'abordaj') return;
        if (son.ates && G3 && G3.ko) { G3.ko.userData.toplar.forEach((c, i) => sonra(() => { if (!G3 || !c.visible) return; const p = new THREE.Vector3(); c.localToWorld(p.set(0, 0, 0)); parcacik(p, 16, 0xfff0b0, 3, 0.35, 1.2, 0.3); SES.top(); sonra(() => { if (G3 && G3.biz) { parcacik(G3.biz.position.clone().add(new THREE.Vector3((Math.random() - 0.5) * 6, 1.5, 0)), 26, 0xff8a3c, 5, 0.8, 1, 0.6); SES.pat(); } }, 600); }, i * 220)); }
        if (son.ates) afis('💥 KORSAN ATEŞ ETTİ! −' + son.ates + ' ❤️\nbekleyenler eğilsin! topları kırarsak ateş edemez', '#ff8a7a');
        if (son.tamir) sonra(() => afis('🔧 TAMİR!\nKızıl Kaptan ' + PARCA[son.tamir].ad.toLocaleLowerCase('tr-TR') + ' onardı', '#ffb0a0'), son.ates ? 1600 : 0);
        if (son.kacti) sonra(() => { afis('⛵ KORSAN KAÇTI!\ndireği sağlamdı · sıradaki korsan geliyor', '#ff8a7a'); if (G3) sahneOyunKur(tid); hud(tid); }, 1700);
        else if (G3 && G3.imza !== imzaOf(tid, st) && !son.ates) { /* teslim görseli kendi yeniler */ }
    }
    function bitirHesapla(tid, st) {
        st.sonuc = tid === 'hazineharita' ? hhSonuc(st) : tid === 'abordaj' ? abSonuc(st) : bkSonuc(st);
        st.faz = 'son'; st.finalAdlar = atabilenler().map((s) => ilkAd(s.ad)); st.catal = false; st.tuzak = false;
        atabilenler().forEach((s) => { const sp = typeof turnuvaDB !== 'undefined' && turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]; if (!sp) return; const o = typeof rfxOyunStat === 'function' ? rfxOyunStat(sp) : (sp.oyun = sp.oyun || {}); o.macera3b = o.macera3b || {}; o.macera3b[tid] = (o.macera3b[tid] || 0) + 1; });
        try { if (typeof oyVeriKaydet === 'function') oyVeriKaydet(); } catch (e) { }
    }
    function turSonu(tid, sonraFn, sonTur) {
        const st = durum(tid), cizili = !!panel(tid) && !!sonraFn, son = () => { if (sonraFn) sonraFn(); };
        if (sonTur) {
            if (!cizili) return son();
            const r = st.sonuc || {};
            SES.zil(); afis('HERKES ATTI!\n' + (r.kazandi ? 'kazandık!' : 'bu sefer olmadı'), r.kazandi ? '#ffd23f' : '#ff8a7a');
            sonra(() => { hud(tid); son(); }, 2600); return;
        }
        const biten = st.tur; st.tur++; kaydet(tid);
        if (!cizili) return son();
        afis(biten + '. TUR BİTTİ\n' + (st.turSay - biten === 1 ? 'son tur başlıyor!' : 'herkes bir kez daha atacak'), '#fff');
        sonra(son, 1900);
    }

    /* ================================================================ kabuk */
    function yeniBaslat(tid) { zTemizle(); _kilit = false; _bekleyenTur = null; _bakis = { sonraki: 0, soru: false, aktif: false }; const st = yeniOyun(tid); if (atabilenler().length) kur(st, atabilenler().length); _onbellek[tid] = { ham: null, kn: konum(), st: st }; kaydet(tid); m3SahneKur(tid); }
    function yeniOyunSor(tid) {
        const st = durum(tid);
        if (st.faz !== 'oyun' || !Object.keys(st.atan).length) return yeniBaslat(tid);
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Oyun baştan başlasın mı? (yeni ada / yeni korsan / yeni bekçi)', () => yeniBaslat(tid), 'Baştan başla', 'Vazgeç'); else yeniBaslat(tid);
    }
    function tikla(tid, ne) {
        const st = durum(tid);
        if (ne === 'yeniden') return yeniBaslat(tid);
        if (st.faz !== 'oyun') return;
        if (ne === 'bak') { if (!_kilit) bekciBak(); return; }
        if (ne === 'heykel-ok' || ne === 'heykel-kipir') {
            if (!_bakis.soru) return; _bakis.soru = false; bekciPlanla();
            if (ne === 'heykel-ok') { afis('🥷 GÖRÜNMEDİK!\ngölgeler sessiz', '#a3e635'); SES.iyi(); }
            else { const r = bkAlarm(st); kaydet(tid); SES.alarm(); if (r.geri) { afis('🚨 BEKÇİLER UYANDI!\nninjalar ' + r.geri + ' taş geri kaçtı', '#ff8a7a'); if (G3 && G3.nj && G3.P) { const p0 = G3.nj.position.clone(), p1 = G3.P[st.konum]; an(0.6, (q) => { G3.nj.position.lerpVectors(p0, p1, q); G3.nj.position.y += Math.sin(q * Math.PI) * 1.4; }); } } else afis('🔔 ALARM ' + st.alarm + '/3\n3 olursa ninjalar geri kaçar', '#ffb0a0'); }
            return hud(tid);
        }
        if (_kilit) return;
        if (ne === 'yol-0' || ne === 'yol-1') {
            if (!st.catal) return; st.karar = +ne.slice(-1); st.catal = false; const H = harita(st.seed), etk = H.N[st.konum].etk[st.karar];
            const ev = hhYuru(st); kaydet(tid); SES.iyi(); afis((st.karar === 0 ? '⬅️ ' : '➡️ ') + etk + '\nsınıf seçti!', '#ffd23f'); evGorsel(tid, ev);
        }
        else if (ne === 'tuzak-ok' || ne === 'tuzak-yok') {
            if (!st.tuzak) return; st.tuzak = false;
            if (ne === 'tuzak-yok') { const H = harita(st.seed); for (let i = 0; i < 2; i++) { const pk = hhOnceki(H, st.konum); if (pk < 0) break; st.konum = pk; } st.karar = null; st.catal = H.N[st.konum].next.length > 1; afis('⬅️ 2 TAŞ GERİ\nbir dahakine hep birlikte zıplayın!', '#ff8a7a'); if (G3) yuruGorsel(tid, st.konum); }
            else { afis('💪 KURTULDULAR!\ntayfa yola devam', '#a3e635'); SES.iyi(); }
            kaydet(tid);
        }
        else if (ne === 'tahmin') { if (st.tahminSeri) return; st.tahminSeri = true; st.altin++; kaydet(tid); SES.altin(); afis('✋ BİLDİNİZ!\n💰 +1 altın', '#ffd23f'); }
        else if (ne.indexOf('hedef-') === 0) { const k = ne.slice(6); if (st.hp[k] > 0 && st.sis !== k) { st.hedef = k; kaydet(tid); SES.adim(); } }
        hud(tid);
    }
    function m3SahneKur(tid) {
        const p = panel(tid); if (!p) return;
        css(); zTemizle(); _kilit = false; sahne3Kapat();
        TIDLER.forEach((t) => { const d = panel(t); if (d && t !== tid) { d.innerHTML = ''; d.onclick = null; } });
        const O = OYUN[tid];
        p.innerHTML = '<div class="m3-sahne" data-oyun="' + tid + '"><div class="m3-2b" id="m3-2b"></div><div class="m3-vin" id="m3-vin"></div>'
            + '<div class="m3-hud" id="m3-hud"><div class="m3-ust"><div class="m3-kutu m3-sira" id="m3-sira"></div><div class="m3-kutu m3-durum" id="m3-durum"></div></div>'
            + '<div class="m3-alt"><div id="m3-kararlar"></div><div class="m3-serit" id="m3-serit"></div><div class="m3-araclar"><span class="m3-baslik">' + O.ikon + ' ' + O.ad + (typeof yeniRozet === 'function' ? ' ' + yeniRozet() : '') + '</span><button type="button" id="m3-nasil">❓ Nasıl oynanır</button><button type="button" id="m3-yeni-btn">↺ Baştan</button></div><div class="m3-kural" id="m3-kural"></div></div></div>'
            + '<div class="m3-afis" id="m3-afis"></div></div>';
        p.onclick = (e) => {
            const t = e.target.closest ? e.target.closest('button') : null; if (!t) return;
            if (t.dataset.m3) tikla(tid, t.dataset.m3);
            else if (t.id === 'm3-yeni-btn') yeniOyunSor(tid);
            else if (t.id === 'm3-nasil' && typeof onayIste === 'function' && !document.fullscreenElement) onayIste('<b>' + O.ikon + ' ' + O.ad + '</b><br>' + O.kural + '<br><small>İyi ok çocuğun kendi seviyesine göre: yeni başlayana mavi, ortaya kırmızı, iyiye sarı. Sarı ok 2 sayılır. Oyun ' + durum(tid).turSay + ' tur; sonuç herkes son turu atınca belli olur.</small>', () => { }, 'Tamam', 'Kapat');
        };
        const kap = p.querySelector('.m3-sahne');
        if (tid === 'bekcigozu') bekciPlanla();
        hud(tid);
        if (!webglVar()) { kap.classList.add('duz'); duz2B(tid); return; }
        threeHazir().then(() => {
            if (!kap.isConnected || aktifTema() !== tid) return;
            try { sahne3Kur(tid, kap); sahneOyunKur(tid); kap.classList.remove('duz'); hud(tid); G3.son = 0; G3.raf = requestAnimationFrame(dongu); }
            catch (e) { console.warn('macera3b', e); sahne3Kapat(); kap.classList.add('duz'); duz2B(tid); }
        }).catch(() => { kap.classList.add('duz'); duz2B(tid); });
    }
    function m3Guncelle(tid) {
        const p = panel(tid); if (!p) return;
        if (!$('m3-hud') || !p.querySelector('.m3-sahne[data-oyun="' + tid + '"]')) return m3SahneKur(tid);
        if (_kilit) return;
        if (G3 && G3.tid === tid) { const st = durum(tid); if (G3.imza !== imzaOf(tid, st)) sahneOyunKur(tid); }
        hud(tid);
    }
    function m3GeriYukle(tid, snap) {
        if (!snap) return; zTemizle(); _kilit = false; _bekleyenTur = null;
        _onbellek[tid] = { ham: null, kn: konum(), st: snap }; kaydet(tid);
        const sk = $('m3-son'); if (sk) sk.remove();
        if (G3 && G3.tid === tid) sahneOyunKur(tid);
        hud(tid);
    }
    function css() {
        if ($('m3-css')) return; const st = document.createElement('style'); st.id = 'm3-css';
        st.textContent = [
            '.km-oyun-panel-hazineharita,.km-oyun-panel-abordaj,.km-oyun-panel-bekcigozu{flex-direction:column;right:0}',
            '.m3-sahne{position:relative;flex:1;min-height:420px;width:100%;height:100%;overflow:hidden;border-radius:inherit;background:radial-gradient(ellipse at 30% 10%,#1d4a5a,#071a1f 70%);font-family:Nunito,Inter,system-ui,sans-serif;color:#eef6f4}',
            '.m3-sahne[data-oyun="bekcigozu"]{background:radial-gradient(ellipse at 30% 10%,#1d2a55,#050a1e 70%)}',
            '.m3-tuval{position:absolute;inset:0;width:100%;height:100%;display:block}',
            '.m3-vin{position:absolute;inset:0;pointer-events:none;box-shadow:inset 0 0 160px 40px #ff1e1e;opacity:0;transition:opacity .3s;z-index:2}.m3-vin.acik{opacity:.85}',
            '.m3-hud{position:absolute;inset:0;pointer-events:none;display:flex;flex-direction:column;justify-content:space-between;padding:12px;z-index:3}',
            '.m3-hud button,.m3-hud .m3-k{pointer-events:auto}',
            '.m3-ust{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap;max-width:calc(100% - var(--km-dok-genislik,0px))}',
            '.m3-kutu{background:rgba(5,14,20,.8);border:1px solid rgba(255,210,63,.22);border-radius:16px;padding:10px 14px;backdrop-filter:blur(6px)}',
            '.m3-sira{display:flex;align-items:center;gap:12px;min-width:220px}',
            '.m3-av{flex:none;border-radius:50%;display:grid;place-items:center;background:#173a44;background-size:cover;background-position:center;color:#cfe8ee;font-weight:800}',
            '.m3-sira .m3-av{box-shadow:0 0 0 3px #ffd23f}',
            '.m3-sira-yazi small{display:block;font-size:10.5px;font-weight:900;letter-spacing:.16em;color:#7fe0c9}.m3-sira-yazi b{display:block;font-size:22px;line-height:1.1}.m3-sira-yazi em{display:block;font-style:normal;font-size:12px;font-weight:800;color:#ffd23f}',
            '.m3-hedef{width:44px;height:44px;flex:none}.m3-hedef .m{fill:#2F7FD6}.m3-hedef .k{fill:#E23B2E}.m3-hedef .s{fill:#F5D32A}.m3-hedef[data-esik="7"] .m,.m3-hedef[data-esik="9"] .m,.m3-hedef[data-esik="9"] .k{fill:#2A3430}',
            '.m3-durum{flex:1 1 300px;min-width:0;max-width:560px;margin-left:auto;display:flex;flex-direction:column;gap:5px}',
            '.m3-sat{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;font-weight:800;align-items:center}.m3-sat span:last-child{color:#e2f2ef;text-align:right}.m3-sat.ince{font-size:11.5px;opacity:.8}',
            '.m3-yil{font-size:17px;letter-spacing:1px}.m3-yil i{font-style:normal;filter:grayscale(1);opacity:.3}',
            '.m3-cub{height:9px;border-radius:999px;background:rgba(255,255,255,.12);overflow:hidden}.m3-cub i{display:block;height:100%;border-radius:inherit;transition:width .35s}',
            '.m3-alt{display:flex;flex-direction:column;gap:8px;align-items:flex-start;max-width:calc(100% - var(--km-dok-genislik,0px))}',
            '.m3-karar{pointer-events:auto;background:rgba(5,14,20,.9);border:2px solid #ffd23f;border-radius:18px;padding:10px 12px;display:flex;flex-direction:column;gap:8px;max-width:720px;box-shadow:0 10px 30px rgba(0,0,0,.5)}.m3-karar.ince{border-color:rgba(127,224,201,.55)}',
            '.m3-karar > b{font-size:16px;font-weight:900}.m3-not{font-size:11.5px;color:#a3bcc0;font-weight:700}',
            '.m3-kb{display:grid;grid-template-columns:1fr 1fr;gap:8px}.m3-kb.uc{grid-template-columns:repeat(3,1fr)}',
            '.m3-kb button{border:2px solid #2f5560;background:#0f262d;color:#eef6f4;border-radius:14px;padding:10px 12px;font:inherit;text-align:left;cursor:pointer;display:flex;flex-direction:column;gap:3px;min-height:56px}.m3-kb button:disabled{opacity:.4;cursor:default}',
            '.m3-kb button em{font-style:normal;font-weight:900;font-size:17px}.m3-kb button small{font-weight:700;font-size:12px;color:#a3bcc0}',
            '.m3-kb button.sol{border-color:#5ab8ff}.m3-kb button.sag{border-color:#7fe0c9}.m3-kb button.on{border-color:#ffd23f;background:#3a2f10}',
            '.m3-serit{display:flex;gap:4px;flex-wrap:wrap;max-width:min(720px,100%);background:rgba(5,14,20,.55);border-radius:14px;padding:6px}',
            '.m3-k{position:relative;border-radius:50%;opacity:.5}.m3-k .m3-av{box-shadow:0 0 0 2px var(--r)}.m3-k.atti,.m3-k.su{opacity:1}.m3-k.su .m3-av{box-shadow:0 0 0 3px #fff,0 0 12px #fff}',
            '.m3-k.atti::after{content:"✓";position:absolute;right:-3px;bottom:-3px;width:15px;height:15px;border-radius:50%;background:#5be38a;color:#062214;font-size:10px;font-weight:900;display:grid;place-items:center}',
            '.m3-araclar{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.m3-baslik{font-weight:900;font-size:14px;background:rgba(5,14,20,.75);border-radius:999px;padding:6px 12px}',
            '.m3-araclar button{border:1px solid rgba(255,210,63,.3);background:rgba(5,14,20,.78);color:#eef6f4;border-radius:999px;padding:6px 12px;font:inherit;font-weight:800;font-size:12.5px;cursor:pointer;min-height:36px}',
            '.m3-kural{font-size:12.5px;font-weight:700;background:rgba(5,14,20,.65);border-radius:10px;padding:5px 10px;max-width:640px}',
            '.m3-afis{position:absolute;left:50%;top:40%;transform:translate(-50%,-50%);font-family:"Baloo 2",Bungee,"Barlow Condensed",Impact,sans-serif;font-weight:800;font-size:clamp(26px,5vw,64px);line-height:1.08;text-align:center;color:#fff;-webkit-text-stroke:7px rgba(0,0,0,.88);paint-order:stroke fill;text-shadow:0 5px 0 #000,0 0 34px rgba(0,0,0,.85);pointer-events:none;opacity:0;white-space:pre-line;width:92%;z-index:5}',
            '.m3-afis.gor{animation:m3Afis 2.2s ease-out}@keyframes m3Afis{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}12%{opacity:1;transform:translate(-50%,-50%) scale(1.08)}22%{transform:translate(-50%,-50%) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-60%) scale(1)}}',
            '.m3-yuzen{position:absolute;font-weight:900;font-size:clamp(24px,2.4vw,40px);-webkit-text-stroke:5px rgba(0,0,0,.85);paint-order:stroke fill;pointer-events:none;text-shadow:0 2px 0 #000,0 0 10px #000;animation:m3Yuz 1.5s ease-out forwards;transform:translate(-50%,-50%);z-index:4;white-space:nowrap}',
            '@keyframes m3Yuz{0%{opacity:0;margin-top:10px}12%{opacity:1}75%{opacity:1}100%{opacity:0;margin-top:-60px}}',
            '.m3-son{position:absolute;inset:0;display:grid;place-items:center;background:rgba(2,6,10,.5);z-index:6;padding:16px;pointer-events:auto}',
            '.m3-son-ic{max-width:760px;width:100%;max-height:100%;overflow:auto;text-align:center;background:rgba(6,16,22,.94);border:2px solid #ffd23f;border-radius:22px;padding:20px 18px;display:flex;flex-direction:column;gap:10px;align-items:center}.m3-son.kayip .m3-son-ic{border-color:#ff8a7a}',
            '.m3-son-ic h2{margin:0;font-family:"Baloo 2",Bungee,Impact,sans-serif;font-weight:800;font-size:clamp(24px,4vw,44px);color:#ffd23f;line-height:1.05}.m3-son.kayip h2{color:#ff8a80}.m3-son-ic p{margin:0;font-weight:800;color:#cfe3e6}.m3-hep{color:#7fe0c9!important}',
            '.m3-yildiz{font-size:40px;letter-spacing:4px}.m3-yildiz span{filter:grayscale(1);opacity:.3}',
            '.m3-son-adlar{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}.m3-son-adlar span{background:rgba(255,255,255,.1);border-radius:999px;padding:4px 12px;font-weight:800;font-size:15px}',
            '.m3-son-btn button{border:0;background:#ffd23f;color:#2a1d00;border-radius:999px;padding:12px 24px;font:inherit;font-weight:900;font-size:17px;cursor:pointer;min-height:48px}',
            '.m3-2b{position:absolute;inset:0;display:none;padding:170px 16px 220px;overflow:auto}.m3-sahne.duz .m3-2b{display:block}',
            '.m3-2b-yol{display:flex;flex-wrap:wrap;gap:6px;font-size:34px;align-items:center}.m3-2b-yol i{font-style:normal;font-size:22px}.m3-2b-alt{font-size:20px;font-weight:900;margin-top:12px}',
            '@media (max-width:860px){.m3-hud{padding:8px}.m3-ust{gap:6px}.m3-kutu{padding:7px 10px;border-radius:12px}.m3-sira{min-width:0;flex:1 1 100%;gap:8px}.m3-sira .m3-av{width:38px!important;height:38px!important}.m3-sira-yazi b{font-size:16px}.m3-sira-yazi em{font-size:11px}.m3-hedef{width:32px;height:32px;margin-left:auto}.m3-durum{margin-left:0;max-width:none;flex:1 1 100%;gap:3px}.m3-durum .m3-sat{font-size:12px}.m3-durum .m3-sat.ince{display:none}.m3-cub{height:6px}.m3-sahne{min-height:560px}.m3-kural{display:none}.m3-karar{padding:8px;gap:6px}.m3-karar > b{font-size:13px}.m3-not{display:none}.m3-kb button{min-height:42px;padding:7px 8px}.m3-kb button em{font-size:14px}.m3-kb button small{font-size:10.5px}.m3-kb.uc button small{display:none}.m3-kb.uc button em{font-size:12.5px}.m3-serit .m3-av{width:26px!important;height:26px!important;font-size:10px!important}.m3-araclar button{min-height:32px;padding:4px 10px}}',
            '@media (prefers-reduced-motion:reduce){.m3-afis.gor,.m3-yuzen{animation-duration:.01s}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    window.m3SahneKur = m3SahneKur;
    window.m3Guncelle = m3Guncelle;
    window.m3Seri = m3Seri;
    window.m3Anlik = (tid) => JSON.parse(JSON.stringify(durum(tid)));
    window.m3GeriYukle = m3GeriYukle;
    window.m3Sporcu = (tid, g, ad) => (durum(tid).katki[g + '|' + ad] || 0);
    window.m3Durum = durum;
    window.m3Tikla = tikla;
    window.m3BekciBak = bekciBak;
    window.m3Oyunlar = TIDLER;
    window._m3Ic = { esikOf, sinifla, turSayOf, haritaUret, harita, hhYeniAda, hhYuru, hhSeriBasi, hhOk, hhKalan, hhSonuc, abKorsanKur, abOk, abSeriSonu, abSonuc, bkKaleKur, bkOk, bkAlarm, bkSonuc, kur, yeniOyun, KAPTAN, BEKCI, YOL_L, AYAR, rngAyarla: (f) => { rng = f || Math.random; } };
})();
