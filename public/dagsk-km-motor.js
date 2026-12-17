/* ================================================================================================
   🏍️ PİKSEL MOTOR GÖSTERİSİ — Oyunlar teması 'motor' (2026-12-07, v519). Kullanıcı: "8 bit bir oyun" → iki taslak
   beğenilmedi → kendi fikri: "motosiklet oynuyorsun, iyi atıyorsa takla atarak ya da alevlerin üstünden geçsin, kötü atıyorsa
   ona göre geçsin, puanlara göre hareketler yapsın" → taslak (claude.ai/artifact/LtzGQyWhG7nLrV7roXEZo1) "sevdim, daha da
   geliştir, sonra yayınla, skor girmeyi daha düzgün yap".
   OYUN: her ok bir atlayış (3 istasyon: rampa → engel → iniş rampası). Puan hareketi seçer:
     X çifte takla + havai fişek · 10 takla · 9 süpermen · 8 eller havada · 7 şaha kalkış · 6–5 temiz · 4 zor geçer · 3 arka teker
     takılır · 2–1 kısa düşer, çukurdaki mindere · M rampadan önce komik kaza, kalkar 👍.
   KOLAYLIK (varsayılan açık): ortalaması 5–7 arası olana zayıf oklarda +1, 5'in altına +2 hareket (9 ve üstü, M değişmez).
   SKOR: uygulamanın kendi Skor Gir paneli (düzeltmesi kolay); Kaydet'ten SONRA üç atlayış sırayla oynar. Geri al çalışır.
   SINIF: her okun puanı tribün coşkusunu doldurur; dolunca YENİ ARENA (Çöl → Gece Şehri → Volkan → Buzul → Ay). Arena + coşku
     kalıcı ('dag_km_mtk_<konum>', 12 saatte silinmez); günün turu 'dag_km_motor_<konum>' (12 saat kuralı). Kazanan/sıralama YOK.
   v528: "hepsi birbirini tekrarlıyor" → her puana 3–4 hareket (VARYANT), eklemli sürücü (POZ), 7+ okta patlama/efekt, X/10 ağır çekim. DEVIR v528.
   v540 MOTOR 4.0 (kullanıcı: "motor oyunu çok güzel onu geliştir" → seçtikleri): 🚲 araçlar (ARAC, garajda 🔧 ile) · 4 yeni mekân
     (Gökdelen Çatıları, Orman, Dinozor Vadisi, Lunapark + YENI_ENGEL) · 🎓 dublör kariyeri (IMZA, her ders bir imza hareketi). DEVIR v540.
   v520: sesler ?v=2 — v519 kayıtlarının başında Gemini yönetmen talimatı da okunmuştu (~15 sn), kırpıldı.
   SES: Gemini "Fenrir" hareket sesleri /ses/motor/<id>.mp3, kural sesi /ses/kural/motor.mp3 (scripts/kural-ses-gemini.mjs motor).
   v555 MOTOR 5.0 (kullanıcı seçti): 🎤 ŞOV İSTEĞİ (seri öncesi risk seçimi) · 🦖 KANYON KAÇIŞI (her ders bir bölüm, kovalayan canavar). DEVIR v555.
   v570 (kullanıcı: "motor oyunu çok uzun sürüyor, tekrarlar gereksiz, hızlandırma seçeneği olsun"): 📺 anın tekrarı varsayılan KAPALI
     (⚙️'den açılır; eski cihazlarda bir kez kapatılır, tkv=570). ⏩ Hız Normal/Hızlı/Turbo (cihazda, 12+ sporcuda Hızlı başlar) sahnenin
     sol altında hep görünür: sanal saat, bekleme (sonra) ve yazı süreleri hızla bölünür; Turbo'da hareket sesleri çalmaz. ⏭ Geç: seri
     zaten kayıtlı, animasyonu bırakıp sonucu hemen gösterir (final/mega/tekrar dahil).
   KABUK: mtSahneKur · mtGuncelle · mtSeri(s, i, kaydedilecek, done) · mtAnlik · mtGeriYukle · mtSporcu.
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const bugun = () => (typeof bugunISO === 'function' ? bugunISO() : new Date().toLocaleDateString('sv-SE'));
    const konum = () => ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan');
    const ilkAd = (ad) => (typeof kmOyunIlkAd === 'function' ? kmOyunIlkAd(ad) : String(ad).split(' ')[0]);
    const buyuk = (x) => String(x).toLocaleUpperCase('tr-TR');
    const liste = () => (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache) || [];
    const atabilenler = () => liste().filter((s) => typeof turnuvaDB === 'undefined' || (turnuvaDB[s.g] && turnuvaDB[s.g][s.ad]));
    const kimlik = (s) => s.g + '|' + s.ad;
    const puanOf = (v) => { v = String(v == null ? '' : v).toUpperCase(); return v === 'X' ? 10 : (v === 'M' ? 0 : (+v || 0)); };
    const panel = () => $('km-oyun-panel-motor');
    const aktifMi = () => (typeof _kmOyunAktifTema !== 'undefined' && _kmOyunAktifTema === 'motor');
    const sessiz = () => { try { return localStorage.getItem('dag_km_oyun_sessiz') === '1'; } catch (e) { return false; } };
    const renkOf = (s) => { const l = liste(), i = Math.max(0, l.findIndex((x) => x.g === s.g && x.ad === s.ad)); return typeof kmOyunRenk === 'function' ? kmOyunRenk('motor', i) : ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'][i % 8]; };
    function ortalama(s) { try { if (typeof kmCanavarSporcuOrtalama === 'function') return kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { } return 0; }
    function siradaki() { try { const l = liste(); return l[_kmOyunAktifIndex] || l[0] || null; } catch (e) { return null; } }

    /* ================================================================ kurallar (saf) */
    const HAREKET = {
        x: { ad: 'ÇİFTE TAKLA!', takla: 2, boy: 70, mesafe: 1.5, poz: 'normal', havai: true, renk: '#f8d81c', ses: 'x' },
        10: { ad: 'TAKLA!', takla: 1, boy: 60, mesafe: 1.42, poz: 'normal', havai: true, renk: '#f8d81c', ses: 'on' },
        9: { ad: 'SÜPERMEN!', takla: 0, boy: 52, mesafe: 1.35, poz: 'super', renk: '#f8d81c', ses: 'dokuz' },
        8: { ad: 'ELLER HAVADA!', takla: 0, boy: 46, mesafe: 1.3, poz: 'eller', renk: '#ff6a5a', ses: 'sekiz' },
        7: { ad: 'ŞAHA KALKIŞ!', takla: 0, boy: 40, mesafe: 1.25, poz: 'normal', egim: -0.55, renk: '#ff6a5a', ses: 'yedi' },
        6: { ad: 'GÜZEL ATLAYIŞ', takla: 0, boy: 32, mesafe: 1.18, poz: 'normal', renk: '#7cc4ff', ses: 'alti' },
        5: { ad: 'TEMİZ GEÇTİ', takla: 0, boy: 26, mesafe: 1.12, poz: 'normal', renk: '#7cc4ff', ses: 'bes' },
        4: { ad: 'ZOR GEÇTİ!', takla: 0, boy: 20, mesafe: 1.03, poz: 'normal', sallan: true, renk: '#d8dae8', ses: 'dort' },
        3: { ad: 'ARKA TEKER TAKILDI!', takla: 0, boy: 16, mesafe: 0.99, poz: 'normal', sallan: true, renk: '#d8dae8', ses: 'uc' },
        2: { ad: 'MİNDERE DÜŞTÜ!', takla: 0, boy: 12, mesafe: 0.55, poz: 'normal', minder: true, renk: '#f0eee4', ses: 'minder' },
        1: { ad: 'MİNDERE DÜŞTÜ!', takla: 0, boy: 9, mesafe: 0.45, poz: 'normal', minder: true, renk: '#f0eee4', ses: 'minder' },
        0: { ad: 'KAZA! AMA AYAKTA 👍', kaza: true, renk: '#7de0f8', ses: 'kaza' },
        // v531 KOMBO: bir seride art arda iki sarı (9/10/X) = KOMBO, üç sarı = SÜPER KOMBO (spiker yok: tribün + fanfar)
        kombo: { ad: 'KOMBO!', takla: 1, boy: 76, mesafe: 1.55, poz: 'top', havai: true, renk: '#ff6ad8', ses: null },
        super: { ad: 'SÜPER KOMBO!', takla: 3, boy: 88, mesafe: 1.65, poz: 'top', havai: true, renk: '#7cff6b', ses: null }
    };
    // v528 ÇEŞİT: kullanıcı "her şey güzel fakat hepsi birbirini tekrarlıyor" → her puanın 3–4 hareketi var; aynı çocuk/puan bir
    // önceki hareketi art arda görmez, bir seride aynı hareket iki kez çıkmaz. poz = sürücünün eklemli duruşu (POZ).
    const VARYANT = {
        x: [{ id: 'x1', ad: 'ÇİFTE TAKLA!', takla: 2, poz: 'top', ses: 'x' }, { id: 'x2', ad: 'SÜPERMEN TAKLA!', takla: 1, poz: 'super', boy: 66, ses: 'x2' },
            { id: 'x3', ad: 'BURGULU TAKLA!', takla: 1, burgu: 1, poz: 'top', ses: 'x3' }, { id: 'x4', ad: 'MUM DURUŞLU TAKLA!', takla: 1, poz: 'mum', boy: 66, ses: 'x4' }],
        10: [{ id: 'o1', ad: 'TAKLA!', takla: 1, poz: 'top', ses: 'on' }, { id: 'o2', ad: 'ÖNE TAKLA!', takla: -1, poz: 'top', ses: 'on2' },
            { id: 'o3', ad: '360 BURGU!', takla: 0, burgu: 1, poz: 'eller', ses: 'on3' }, { id: 'o4', ad: 'UÇAN TAKLA!', takla: 1, poz: 'ucan', ses: 'on4' }],
        9: [{ id: 'd1', ad: 'SÜPERMEN!', poz: 'super', ses: 'dokuz' }, { id: 'd2', ad: 'MUM DURUŞU!', poz: 'mum', ses: 'dokuz2' }, { id: 'd3', ad: 'UÇAN ADAM!', poz: 'ucan', ses: 'dokuz3' }],
        8: [{ id: 's1', ad: 'ELLER HAVADA!', poz: 'eller', ses: 'sekiz' }, { id: 's2', ad: 'BACAK SAVURDU!', poz: 'nac', ses: 'sekiz2' },
            { id: 's3', ad: 'KANKAN!', poz: 'kankan', ses: 'sekiz3' }, { id: 's4', ad: 'TEMBEL ADAM!', poz: 'tembel', ses: 'sekiz4' }],
        7: [{ id: 'y1', ad: 'ŞAHA KALKIŞ!', poz: 'hucum', ses: 'yedi' }, { id: 'y2', ad: 'TEK AYAK!', poz: 'tekayak', egim: 0, ses: 'yedi2' }, { id: 'y3', ad: 'YAN YATIŞ!', poz: 'hucum', egim: 0, yanyat: true, ses: 'yedi3' }],
        6: [{ id: 'a1', ad: 'GÜZEL ATLAYIŞ', poz: 'ayakta', ses: 'alti' }, { id: 'a2', ad: 'TOPUK VURUŞU!', poz: 'topuk', ses: 'alti2' }, { id: 'a3', ad: 'EL SALLADI!', poz: 'selam', ses: 'alti3' }],
        5: [{ id: 'b1', ad: 'TEMİZ GEÇTİ', poz: 'ayakta', ses: 'bes' }, { id: 'b2', ad: 'SAKİN İNİŞ', poz: 'sur', ses: 'bes2' }, { id: 'b3', ad: 'SELAM VERDİ', poz: 'selam', ses: 'bes3' }],
        4: [{ id: 'z1', ad: 'ZOR GEÇTİ!', poz: 'tutun', ses: 'dort' }, { id: 'z2', ad: 'AYAĞI KAYDI!', poz: 'kaydi', ses: 'dort2' }, { id: 'z3', ad: 'SERT İNİŞ!', poz: 'hucum', sert: true, sallan: false, ses: 'dort3' }],
        3: [{ id: 'u1', ad: 'ARKA TEKER TAKILDI!', poz: 'tutun', takil: true, ses: 'uc' }, { id: 'u2', ad: 'KIL PAYI!', poz: 'kaydi', ses: 'uc2' }, { id: 'u3', ad: 'SEKE SEKE GEÇTİ!', poz: 'hucum', sert: true, sallan: false, ses: 'uc3' }],
        2: [{ id: 'm1', ad: 'MİNDERE DÜŞTÜ!', ses: 'minder' }, { id: 'm2', ad: 'SÜRÜCÜ MİNDERE UÇTU!', ayril: true, ses: 'minder2' }, { id: 'm3', ad: 'MİNDERDE ZIPLADI!', trambolin: true, ses: 'minder3' }],
        0: [{ id: 'k1', ad: 'KAZA! AMA AYAKTA 👍', kaza: 'saman', ses: 'kaza' }, { id: 'k2', ad: 'MOTOR STOP ETTİ! 💨', kaza: 'stop', ses: 'kaza2' }, { id: 'k3', ad: 'MOTOR KAÇTI! 😄', kaza: 'kacti', ses: 'kaza3' }]
    };
    VARYANT[1] = VARYANT[2];
    VARYANT.kombo = [{ id: 'kc1', ad: 'KOMBO! TAKLA + BURGU', takla: 1, burgu: 1, poz: 'top' }, { id: 'kc2', ad: 'KOMBO! KANATLI SÜZÜLÜŞ', takla: 0, poz: 'ucan', kanat: true },
        { id: 'kc3', ad: 'KOMBO! ÇİFTE SÜPERMEN', takla: 2, poz: 'super' }];
    VARYANT.super = [{ id: 'sc1', ad: 'SÜPER KOMBO! ÜÇLÜ TAKLA', takla: 3, poz: 'top' }, { id: 'sc2', ad: 'SÜPER KOMBO! MOTORUN ÜSTÜNDE', takla: 0, burgu: 2, poz: 'ustte', kanat: true },
        { id: 'sc3', ad: 'SÜPER KOMBO! ÇİFTE TAKLA + BURGU', takla: 2, burgu: 1, poz: 'top' }];
    // seviye: art arda sarı sayısı 2 → 1 (kombo), 3 → 2 (süper). Ham puana bakar (kolaylık 9'u etkilemez).
    function komboSeviye(oklar) { let s = 0; return oklar.map((v) => { const p = String(v).toUpperCase() === 'X' ? 11 : puanOf(v); s = p >= 9 ? s + 1 : 0; return s >= 3 ? 2 : s === 2 ? 1 : 0; }); }
    // 💥 iyi okta engel patlar / alev sütunu / buz kırılır (1 küçük, 2 büyük zincir); X ve 10 ağır çekim + yakınlaşma
    const PATLA = { x: 2, 10: 2, 9: 1, 8: 1, 7: 1, kombo: 2, super: 2 };
    const _sonVar = {}; let _seriVar = new Set(), _zorla = null; // _zorla: test/deneme için { anahtar: id }
    function hareketSec(anah) {
        const taban = HAREKET[anah] || HAREKET[0], l = VARYANT[anah] || [Object.assign({ id: String(anah) }, taban)];
        const z = _zorla && _zorla[anah] && l.find((v) => v.id === _zorla[anah]);
        let aday = z ? [z] : l.filter((v) => v.id !== _sonVar[anah] && !_seriVar.has(v.id)); if (!aday.length) aday = l.filter((v) => v.id !== _sonVar[anah]); if (!aday.length) aday = l;
        const v = aday[Math.floor(Math.random() * aday.length)]; _sonVar[anah] = v.id; _seriVar.add(v.id);
        return Object.assign({}, taban, v, { patla: PATLA[anah] || 0, yavas: anah === 'x' || anah === 10 || anah === 'kombo' || anah === 'super', alevIz: anah === 'x' || anah === 'kombo' || anah === 'super', kombo: anah === 'super' ? 2 : anah === 'kombo' ? 1 : 0 });
    }
    // kolaylık: 9 ve üstü, M değişmez; zayıf oka seviyesine göre +1 / +2 (en çok 8)
    function bonusOf(ort) { return ort >= 7 || !ort ? 0 : ort >= 5 ? 1 : 2; }
    function hareketAnahtar(v, ort, kolay) { const s = String(v).toUpperCase(); if (s === 'X') return 'x'; const p = puanOf(s); if (p === 0) return 0; if (p >= 9) return p; return kolay ? Math.min(8, p + bonusOf(ort)) : p; }
    const ARENA = [
        { id: 'col', ad: 'Çöl Arenası', ik: '🏜️', gok: ['#f8b860', '#f8d090', '#fbe6b8'], tepe: '#d89a50', zemin: '#c88a48', kum: '#e8b070', tribun: '#7a4a2a', engel: ['ates', 'varil', 'cember', 'tnt', 'araba'], gunes: '#fff3a0' },
        { id: 'gece', ad: 'Gece Şehri', ik: '🌃', gok: ['#0b0a24', '#14123a', '#1f1c46'], tepe: '#2a2650', zemin: '#3a3a4a', kum: '#4a4a5a', tribun: '#2a2836', engel: ['otobus', 'cember', 'ates', 'araba', 'tnt'], gece: true },
        { id: 'volkan', ad: 'Volkan', ik: '🌋', gok: ['#3a0f1a', '#6a1a1a', '#a83a1a'], tepe: '#4a1a1a', zemin: '#4a3a3a', kum: '#5a4a4a', tribun: '#2a1010', engel: ['lav', 'cember', 'varil', 'tnt', 'yanardag'], lav: true, gunes: '#f8783a' },
        { id: 'buzul', ad: 'Buzul', ik: '🧊', gok: ['#7cc0f0', '#a8d8f8', '#d8f0fc'], tepe: '#e8f4fc', zemin: '#c8e0f0', kum: '#e0eef8', tribun: '#5a7a9a', engel: ['buz', 'penguen', 'cember', 'kardan'], kar: true, gunes: '#ffffff' },
        { id: 'ay', ad: 'Ay Pisti', ik: '🌙', gok: ['#05050f', '#0a0a1c', '#141428'], tepe: '#3a3a4a', zemin: '#7a7a88', kum: '#9a9aa8', tribun: '#2a2a3a', engel: ['krater', 'cember', 'ufo', 'tnt'], gece: true, ay: true },
        { id: 'koy', ad: 'Köpekbalığı Koyu', ik: '🦈', gok: ['#3aa0e8', '#7cc8f8', '#c8ecfc'], tepe: '#2f8f5f', zemin: '#c8a868', kum: '#ecd49c', tribun: '#2a5a7a', engel: ['kopekbaligi', 'cember', 'varil', 'yanardag', 'ates'], deniz: true, gunes: '#fff3a0' },
        // v540 YENİ MEKÂNLAR (kullanıcı seçti): her birinin kendi engelleri var
        { id: 'cati', ad: 'Gökdelen Çatıları', ik: '🏙️', gok: ['#f06a4a', '#f8a060', '#fcd890'], tepe: '#5a3a5a', zemin: '#4a4a58', kum: '#6a6a78', tribun: '#3a2a40', engel: ['heli', 'vinc', 'cember', 'otobus'], cati: true, gunes: '#fff3a0' },
        { id: 'orman', ad: 'Orman Pisti', ik: '🌲', gok: ['#6cc0e8', '#a0d8f0', '#d8f0e0'], tepe: '#2f7a3f', zemin: '#5a4028', kum: '#7a5a38', tribun: '#4a3018', engel: ['kutuk', 'ayi', 'nehir', 'cember'], orman: true, gunes: '#fff3a0' },
        { id: 'dino', ad: 'Dinozor Vadisi', ik: '🦖', gok: ['#e8a060', '#f0c888', '#f8e0b0'], tepe: '#5a7a3a', zemin: '#7a5a3a', kum: '#9a7a4a', tribun: '#4a3a20', engel: ['dinozor', 'yumurta', 'lav', 'cember'], dino: true, gunes: '#ffd870' },
        { id: 'luna', ad: 'Lunapark', ik: '🎡', gok: ['#1e1450', '#3a2470', '#6a3a90'], tepe: '#3a2a5a', zemin: '#4a3a5a', kum: '#6a5a7a', tribun: '#2a1a3a', engel: ['balon', 'palyaco', 'cember', 'tnt'], luna: true, gece: true }
    ];
    // v531 GARAJ (kullanıcı seçti: "kendi motorum"): her çocuğun motor rengi + parçalar. 🔧 puan: her seri +1, her takla +1
    // (kombo taklaları dahil) — takla atamayan çocuk da serileriyle ilerler. Kalıcı, konumdan bağımsız: 'dag_km_mtg'.
    const PARCA = [{ id: 'alev', ad: 'Alev boya', ik: '🔥', p: 2 }, { id: 'egzoz', ad: 'Ateş egzoz', ik: '💨', p: 5 }, { id: 'kask', ad: 'Altın kask', ik: '👑', p: 9 },
        { id: 'pelerin', ad: 'Pelerin', ik: '🦸', p: 14 }, { id: 'kanat', ad: 'Kanatlar', ik: '🪽', p: 20 }, { id: 'gokkusagi', ad: 'Gökkuşağı iz', ik: '🌈', p: 28 }];
    const GRENK = ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c', '#f4f1de', '#3a3a4a'];
    /* ================================================================ v540 MOTOR 4.0 (kullanıcı seçti: yeni araçlar, yeni mekânlar, dublör kariyeri)
       🚲 ARAÇLAR: garajdaki 🔧 puanla açılır, çocuk kendi seçer (motor · BMX · ATV · jet-ski · uzay motoru). Jet-ski pisti su kanalına
          çevirir, uzay motoru süzülür (alçak yer çekimi), BMX'in motoru yok (zil), ATV daha çok toz kaldırır. Hareketler aynı: puan seçer.
       🎓 DUBLÖR KARİYERİ: her ders (gün) ilk serisinde yeni bir İMZA HAREKETİ öğrenir (sırayla IMZA). İmza, serinin en iyi okunda
          (4 ve üstü) oynar; yükseklik / uzunluk yine puandan gelir, imza yalnız hareketi ve izi verir. Unvan ders sayısıyla; kasta çıkartma.
          Sıralama yok, herkes kendi yolunda ('dag_km_mtg' içinde gk.kar). */
    const ARAC = [{ id: 'motor', ad: 'Motosiklet', ik: '🏍️', p: 0 }, { id: 'bmx', ad: 'BMX bisiklet', ik: '🚲', p: 3 }, { id: 'atv', ad: 'ATV', ik: '🛞', p: 7 },
        { id: 'jetski', ad: 'Jet-ski', ik: '🌊', p: 12 }, { id: 'uzay', ad: 'Uzay motoru', ik: '🚀', p: 18 }];
    const IMZA = [{ id: 'i1', ad: 'KASIRGA', ik: '🌪️', poz: 'eller', burgu: 2 }, { id: 'i2', ad: 'KALP İZİ', ik: '💖', poz: 'selam', iz: 'kalp' },
        { id: 'i3', ad: 'OKÇU POZU', ik: '🏹', poz: 'okcu' }, { id: 'i4', ad: 'ŞİMŞEK', ik: '⚡', poz: 'super', iz: 'simsek' },
        { id: 'i5', ad: 'KANGURU', ik: '🦘', poz: 'nac', zipla: true }, { id: 'i6', ad: 'EJDERHA', ik: '🐉', poz: 'ucan', kanat: true, alevIz: true },
        { id: 'i7', ad: 'GÖKKUŞAĞI KÖPRÜSÜ', ik: '🌈', poz: 'eller', iz: 'gokkusagi' }, { id: 'i8', ad: 'HELİKOPTER', ik: '🚁', poz: 'ustte', burgu: 3 },
        { id: 'i9', ad: 'EFSANE ÇİFTE BURGU', ik: '👑', poz: 'mum', burgu: 2, iz: 'kalp' }];
    const UNVAN = (n) => (n >= 7 ? 'Efsane Dublör' : n >= 5 ? 'Şampiyon Dublör' : n >= 3 ? 'Usta Dublör' : n >= 1 ? 'Dublör' : 'Çaylak');
    // v531 BEKLEYENLER SEÇSİN: ortadaki engel iki seçenekten (en az biri yeni: köpekbalığı / yanardağ)
    const OZEL = { kopekbaligi: ['🦈', 'Köpekbalığı havuzu'], yanardag: ['🌋', 'Mini yanardağ'], otobus: ['🚌', 'Otobüsler'], tnt: ['🧨', 'TNT sandıkları'], cember: ['⭕', 'Ateş çemberi'], ufo: ['🛸', 'UFO'], penguen: ['🐧', 'Penguenler'], ates: ['🔥', 'Ateş çukuru'],
        dinozor: ['🦖', 'Dinozor'], balon: ['🎈', 'Balonlar'], ayi: ['🐻', 'Dans eden ayı'], heli: ['🚁', 'Helikopter'], yumurta: ['🥚', 'Dev yumurtalar'], palyaco: ['🤡', 'Palyaço kutusu'] };
    function coskuHedef(n) { return Math.max(60, Math.round(Math.max(4, n) * 3 * 6.5)); } // ≈ bir tur
    function coskuPuan(v) { const p = puanOf(v); return String(v).toUpperCase() === 'X' ? 12 : p; }

    /* ================================================================ durum */
    const A_GUN = () => 'dag_km_motor_' + konum(), A_KAL = () => 'dag_km_mtk_' + konum(), A_AYAR = 'dag_km_mt_ayar';
    const oku = (a, v) => { try { const x = JSON.parse(localStorage.getItem(a) || 'null'); return x == null ? v : x; } catch (e) { return v; } };
    const yaz = (a, x) => { try { localStorage.setItem(a, JSON.stringify(x)); } catch (e) { } };
    function ayar() { const a = oku(A_AYAR, {}); if (a.kolay == null) a.kolay = true; if (a.oy == null) a.oy = true; if (a.tekrar == null || a.tkv !== 570) { a.tekrar = false; a.tkv = 570; yaz(A_AYAR, a); } if (a.gorev == null) a.gorev = true; if (a.istek == null) a.istek = true; if (a.kac == null) a.kac = true; return a; }
    function gun() { let st = oku(A_GUN(), null); if (!st || st.tarih !== bugun()) { st = { tarih: bugun(), tur: 1, atan: {}, takla: {}, seri: 0, ok: 0 }; yaz(A_GUN(), st); } return st; }
    function kal() { const k = oku(A_KAL(), null) || { arena: 0, acik: 1, cosku: 0, takla: 0 }; k.arena = Math.min(k.arena || 0, ARENA.length - 1); return k; }
    const A_GAR = 'dag_km_mtg';
    const garaj = () => oku(A_GAR, {});
    const garajP = (s) => ((garaj()[kimlik(s)] || {}).p || 0);
    function susOf(s) { if (!s) return null; const g = garaj()[kimlik(s)] || {}, p = g.p || 0, o = { renk: g.renk || renkOf(s), p }; PARCA.forEach((x) => { o[x.id] = p >= x.p; });
        const ar = ARAC.find((x) => x.id === g.arac); o.arac = ar && p >= ar.p ? ar.id : 'motor'; o.kariyer = (g.kar && g.kar.n) || 0; return o; }
    let _oy = null;
    function oyYeni() { const yeni = ['dinozor', 'balon', 'ayi', 'heli', 'yumurta', 'palyaco'], a = yeni[Math.floor(Math.random() * yeni.length)], diger = Object.keys(OZEL).filter((k) => k !== a); const b = diger[Math.floor(Math.random() * diger.length)]; _oy = Math.random() < 0.5 ? { a, b, sec: null } : { a: b, b: a, sec: null }; }
    function oyUygula() { if (!G || _kilit || !_oy || !ayar().oy) return; if (!G.engeller || G.engeller.a !== G.arena) G.engeller = engelSec(G.arena); G.engeller[1] = _oy.sec || _oy.a; G.durum = []; }
    const herkesAtti = (st) => { const l = atabilenler(); return l.length > 0 && l.every((s) => (st.atan[kimlik(s)] || 0) >= st.tur); };

    /* ================================================================ v538 MOTOR 3.0 (kullanıcı seçti)
       🛝 MEGA RAMPA: sınıf ortak — 5 ve üstü her ok rampaya 1 parça (sarı 2) ekler, parçalar atanın kask renginde. Dolunca
          dolduran çocuk seri sonunda dev rampadan uçar (ağır çekim, havai fişek, adı gökyüzünde). Sıralama yok.
       📺 ANIN TEKRARI: seride X/10/kombo varsa seri sonunda en iyi atlayış karşı açıdan, yakın planda, ağır çekimde yeniden.
       🖼️ GÜNÜN KARESİ: her çocuğun en iyi anı fotoğraf karesi olur (sessionStorage); 🖼️ düğmesi / finalde kolaj. Sıralama yok.
       🎯 SINIF GÖREVİ + HAVA: her tur bir ortak görev (takla / sarı / patlama / toplam puan / herkes 5+); olunca sürpriz hava
          (gece gösterisi, yağmur, kar, rüzgâr) o tur ve sonraki tur sürer + mega rampaya 3 parça. Olmazsa suçlama yok, yeni tur yeni görev;
          zorluk sınıfa göre kendini ayarlar (gorevZ). */
    const MEGA_P = (v) => { const s = String(v).toUpperCase(), p = puanOf(s); return s === 'X' || p >= 9 ? 2 : p >= 5 ? 1 : 0; };
    function megaHedef(n) { return Math.max(12, Math.min(36, Math.round(Math.max(4, n) * 3))); }
    const GOREV = {
        takla: { ik: '🔄', ad: (h) => 'hep birlikte ' + h + ' takla', hedef: (n, z) => Math.max(1, Math.round(n * 0.3 * z)) },
        sari: { ik: '🟡', ad: (h) => h + ' sarı ok (9 · 10 · X)', hedef: (n, z) => Math.max(2, Math.round(n * 0.6 * z)) },
        patla: { ik: '💥', ad: (h) => h + ' engel patlasın (7 ve üstü)', hedef: (n, z) => Math.max(3, Math.round(n * 1.0 * z)) },
        toplam: { ik: '➕', ad: (h) => 'hep birlikte ' + h + ' puan', hedef: (n, z) => Math.max(20, Math.round(n * 13 * z / 5) * 5) },
        herkes: { ik: '🤝', ad: () => 'herkes en az bir 5+ atsın', hedef: (n) => n }
    };
    const HAVA = { gece: ['🔦', 'GECE GÖSTERİSİ'], yagmur: ['🌧️', 'YAĞMURLU GÖSTERİ'], kar: ['❄️', 'KARLI GÖSTERİ'], ruzgar: ['🌬️', 'RÜZGÂRLI GÖSTERİ'] };
    let _gorevZorla = null, _havaZorla = null; // test
    function gorevAl(st) {
        if (!st.gorev || st.gorev.tur !== st.tur) {
            const n = Math.max(1, atabilenler().length), z = st.gorevZ || 1, son = st.gorev && st.gorev.tip, l = Object.keys(GOREV).filter((k) => k !== son);
            const tip = _gorevZorla || l[Math.floor(Math.random() * l.length)];
            st.gorev = { tur: st.tur, tip, hedef: GOREV[tip].hedef(n, z), say: 0, kim: {}, tamam: false, bitti: false };
        }
        return st.gorev;
    }
    const gorevYazi = (g) => GOREV[g.tip].ik + ' ' + GOREV[g.tip].ad(g.hedef);
    const havaOf = (st) => (st && st.hava && st.tur <= st.hava.bitis ? st.hava.tip : null);
    // seviye: tekrar ve kare seçimi için atlayışın "güzelliği"
    const RANK = { super: 9, kombo: 8, x: 7, 10: 6, 9: 5, 8: 4, 7: 3, 6: 2, 5: 2, 4: 1, 3: 1, 2: 0, 1: 0, 0: 0 };
    const A_KARE = 'dag_km_mt_kare';
    function kareler() { try { const x = JSON.parse(sessionStorage.getItem(A_KARE) || 'null'); if (x && x.tarih === bugun()) return x; } catch (e) { } return { tarih: bugun(), l: {} }; }
    function kareKaydet(b) {
        const k = kareler(), eski = k.l[b.key]; if (eski && eski.r > b.r) return;
        k.l[b.key] = b; try { sessionStorage.setItem(A_KARE, JSON.stringify(k)); } catch (e) { const ks = Object.keys(k.l); if (ks.length > 1) { delete k.l[ks[0] === b.key ? ks[1] : ks[0]]; try { sessionStorage.setItem(A_KARE, JSON.stringify(k)); } catch (e2) { } } }
    }
    function kareAl(b) { try { const c = document.createElement('canvas'); c.width = G.W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(G.cv, 0, 0, G.W, H); b.img = c.toDataURL('image/png'); kareKaydet(b); } catch (e) { } }

    /* ================================================================ v555 MOTOR 5.0 (kullanıcı seçti: "Şov isteği" + "Kanyon kaçışı")
       🎤 ŞOV İSTEĞİ: seriden önce sporcu ya da sıradakiler bir istek seçer (isteğe bağlı, seri başına tek dokunuş). Şart çocuğun KENDİ
          ortalamasına göre (yeni başlayan da tutturabilsin): 🙂 Kolay = bir ok ortalama+, 😎 Cesur = seri toplamı, 🤯 Çılgın = bir ok
          ortalama+3 (en çok 10/X). Tutarsa: 🔧 +1/+2/+3, tribün coşkusu, havai fişek; tutmazsa yalnız alkış (ceza yok).
       🦖 KANYON KAÇIŞI: kalıcı hikâye (konum başına, K.kac). Sınıfın her oku motoru öne taşır, canavar her seride sınıfın kendi
          temposunun %85'i kadar yaklaşır (E = sınıf ortalaması × 3). Tur bitince (herkes attıktan sonra) sınıf yol seçer: ⚡ kısa yol
          (bitiş yakın, canavar bu tur hızlı) / 🛣️ uzun yol (bitiş uzak, canavar yavaş). Canavar yetişirse kimse kaybetmez: sınıf hep
          birlikte "KAÇ!" diye bağırır, koç 📣 düğmesine basar, motor kaçar. Bitişe varınca bölüm biter; sonraki bölüm sonraki derste
          (ya da ▶ ile hemen). Bölüm bitmezse ders sonunda "devamı gelecek derste". Zorluk kendini ayarlar (z). */
    const ISTEK = { kolay: { ik: '🙂', ad: 'KOLAY', p: 1, c: 6 }, cesur: { ik: '😎', ad: 'CESUR', p: 2, c: 12 }, cilgin: { ik: '🤯', ad: 'ÇILGIN', p: 3, c: 20 } };
    function istekSart(tip, ort) {
        const r = Math.max(3, Math.min(9, Math.round(ort || 5)));
        if (tip === 'kolay') return { tur: 'ok', v: r, yazi: 'bir ok ' + r + ' ve üstü' };
        if (tip === 'cesur') { const b = Math.min(29, 3 * r + 2); return { tur: 'top', v: b, yazi: 'seri toplamı ' + b + ' ve üstü' }; }
        const c = Math.min(10, r + 3); return { tur: 'ok', v: c, yazi: c >= 10 ? 'bir ok 10 ya da X' : 'bir ok ' + c + ' ve üstü' };
    }
    function istekTuttu(sart, oklar) { return sart.tur === 'top' ? oklar.reduce((a, v) => a + puanOf(v), 0) >= sart.v : oklar.some((v) => puanOf(v) >= sart.v); }
    let _istek = null; // { key, tip } — sıradaki çocuk değişince düşer
    const BOLUM = [
        { id: 'trex', ik: '🦖', ad: 'T-Rex Kaçışı', kim: 'T-REX', giris: 'Motorların sesi dev bir T-Rex\'i uyandırdı!' },
        { id: 'tir', ik: '🚚', ad: 'Kaçak Dev Tır', kim: 'DEV TIR', giris: 'Freni patlayan dev bir tır yokuştan iniyor!' },
        { id: 'lav', ik: '🌋', ad: 'Lav Seli', kim: 'LAV SELİ', giris: 'Yanardağ patladı, lav arkadan akıyor!' },
        { id: 'cig', ik: '❄️', ad: 'Çığ Geliyor', kim: 'ÇIĞ', giris: 'Dağdan dev bir çığ kopup geliyor!' },
        { id: 'ufo', ik: '🛸', ad: 'UFO Takibi', kim: 'UFO', giris: 'Meraklı bir UFO motorları almak istiyor!' }
    ];
    const bolumOf = (kc) => BOLUM[(kc ? kc.no : 0) % BOLUM.length];
    function kacE() { const o = atabilenler().map(ortalama).filter((x) => x > 0); const m = o.length ? o.reduce((a, b) => a + b, 0) / o.length : 6; return Math.max(9, Math.min(29, Math.round(m * 3))); }
    function kacYeni(no, z) {
        const n = Math.max(1, atabilenler().length), E = kacE(), g0 = Math.round(E * n * 0.35 + E);
        return { no, B: 0, C: -g0, g0, L: Math.round(E * n * 2.6), E, z: z || 1, yol: null, yolTur: 0, yolSor: 0, yak: false, bitti: false, gun: bugun(), selam: null };
    }
    // K (kal) üzerinde çalışır; gerekirse yeni bölüm açar ve yazar
    function kac(K) {
        if (!ayar().kac) return null;
        if (!K.kac) { K.kac = kacYeni(0); yaz(A_KAL(), K); }
        else if (K.kac.bitti && K.kac.gun !== bugun()) { K.kac = kacYeni(K.kac.no + 1, K.kac.z); yaz(A_KAL(), K); }
        return K.kac;
    }
    function kacQ(kc) { if (!kc || kc.bitti) return 0; if (kc.yak) return 1; return Math.max(0, Math.min(1, 1 - (kc.B - kc.C) / (kc.g0 * 1.5))); }

    /* ================================================================ ses */
    let AC = null;
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function ton(f, s, gec, tip, v) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'square'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(v || 0.045, t); g.gain.exponentialRampToValueAtTime(0.001, t + s); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + s + 0.02); } catch (e) { } }
    function gurultu(s, v, f, gec) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), n = Math.floor(a.sampleRate * s), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 1.5); const src = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); src.buffer = b; fl.type = 'lowpass'; fl.frequency.value = f; g.gain.value = v; src.connect(fl); fl.connect(g); g.connect(a.destination); src.start(t); } catch (e) { } }
    function motorSes(s) { const a = ac(); if (!a) return; try { const t = a.currentTime, o = a.createOscillator(), g = a.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(60, t); o.frequency.linearRampToValueAtTime(170, t + s); g.gain.setValueAtTime(0.03, t); g.gain.linearRampToValueAtTime(0.001, t + s + 0.1); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + s + 0.12); } catch (e) { } }
    const SES = { tezahurat: () => gurultu(1.1, 0.18, 2200), kaza: () => { gurultu(0.5, 0.35, 700); ton(90, 0.3, 0, 'sawtooth', 0.06); }, inis: () => { gurultu(0.15, 0.3, 400); ton(80, 0.1, 0, 'square', 0.06); },
        fisek: (gec) => { gurultu(0.4, 0.25, 3000, gec); ton(1200 + Math.random() * 600, 0.15, gec); },
        patla: (b) => { gurultu(0.8 + b * 0.3, 0.5, 520); gurultu(0.3, 0.28, 3200); ton(48, 0.8, 0, 'sine', 0.28); ton(72, 0.45, 0.02, 'triangle', 0.12); }, vus: () => { gurultu(0.7, 0.3, 1400); ton(110, 0.5, 0, 'sawtooth', 0.04); }, cin: () => [1568, 2093, 1760].forEach((f, i) => ton(f, 0.18, i * 0.05, 'triangle', 0.05)), ding: () => [659, 880, 1046].forEach((f, i) => ton(f, 0.12, i * 0.08)) };
    let _klip = null;
    // v528: yalnız üretilmiş kayıtlar çalınır (eksik çeşit sesleri Gemini kotası açılınca: scripts/kural-ses-gemini.mjs motor Fenrir <id…>)
    const KLIP_VAR = new Set(['alti','arena','bes','dokuz','dokuz2','dokuz3','dort','kaza','minder','on','on2','on3','on4','sekiz','sekiz2','sekiz3','sekiz4','tur','uc','x','x2','x3','x4','yedi','yedi2']);
    function klip(id) { if (sessiz() || _hz >= 4 || !id || !KLIP_VAR.has(id)) return; try { if (_klip) _klip.pause(); _klip = new Audio('/ses/motor/' + id + '.mp3?v=2'); _klip.volume = 0.9; const p = _klip.play(); if (p && p.catch) p.catch(() => { }); } catch (e) { } }

    /* ================================================================ sprite'lar + EKLEMLİ SÜRÜCÜ (v528)
       Kullanıcı: "motorcu hareketleri çok daha iyi olsun, patlamalar efektler". Sürücü artık sabit resim değil: kalça, omuz, kafa,
       iki kol, iki bacak eklemleri (POZ) — duruşlar arası yumuşak geçiş, havada kol/bacak oynar. Motor resmi yalnız motor. */
    const MOTOR = ['...............hh.......', '..............hhhg......', '...........mmmmmmmh.....', '..ssss....mmmmmmmmmm....', '.sssssmmmmmmmmmmmeemm...', '...ttbbbbbbbbbbbbbbbtt..', '..tttt.bb.....bb..tttt..', '.tt..tt..........tt..tt.', '.t.oo.t..........t.oo.t.', '.tt..tt..........tt..tt.', '..tttt............tttt..'];
    function spr(c, m, pal, x, y, k) { k = k || 1; for (let j = 0; j < m.length; j++) for (let i = 0; i < m[j].length; i++) { const ch = m[j][i]; if (ch === '.' || !pal[ch]) continue; c.fillStyle = pal[ch]; c.fillRect(x + i * k, y + j * k, k, k); } }
    const _resim = {};
    function motorResmi(renk, alev) {
        const ak = renk + (alev ? '+a' : '');
        if (_resim[ak]) return _resim[ak];
        const c = document.createElement('canvas'); c.width = 24; c.height = 30; const x = c.getContext('2d');
        spr(x, MOTOR, { m: renk, h: '#d8dce8', g: '#7de0f8', s: '#8a8ca0', e: '#f8d81c', b: '#3a3a4a', t: '#1b1b2a', o: '#8a8ca0' }, 0, 19);
        x.fillStyle = '#fff'; x.fillRect(11, 22, 5, 1);
        if (alev) { // 🔥 garaj: gövdede geriye savrulan alev
            [[7, 23, 7, '#e84a3a'], [9, 23, 5, '#f89a2a'], [10, 22, 6, '#f89a2a'], [12, 22, 3, '#f8d81c'], [12, 21, 3, '#f8d81c'], [13, 23, 2, '#fff3a0']].forEach((r) => { x.fillStyle = r[3]; x.fillRect(r[0], r[1], r[2], 1); });
        }
        return (_resim[ak] = c);
    }
    // v540 araçlar: aynı 24×30 kalıp (sürücü pozları oturur: sele ~11,21 · gidon ~16.5,19)
    const _aracR = {};
    function aracResmi(arac, renk, alev) {
        if (!arac || arac === 'motor') return motorResmi(renk, alev);
        const ak = arac + renk + (alev ? '+a' : ''); if (_aracR[ak]) return _aracR[ak];
        const c = document.createElement('canvas'); c.width = 24; c.height = 30; const x = c.getContext('2d');
        const f = (a, b, w, h, k) => { x.fillStyle = k; x.fillRect(Math.round(a), Math.round(b), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))); };
        const daire = (cx, cy, r, k) => { for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1) f(cx + i, cy + j, 1, 1, k); };
        const halka = (cx, cy, r, k) => { for (let a = 0; a < 32; a++) { const q = a / 32 * Math.PI * 2; f(cx + Math.cos(q) * r, cy + Math.sin(q) * r, 1, 1, k); } };
        if (arac === 'bmx') {
            halka(4, 26.5, 3.2, '#1b1b2a'); halka(20, 26.5, 3.2, '#1b1b2a'); f(4, 26.5, 1, 1, '#8a8ca0'); f(20, 26.5, 1, 1, '#8a8ca0');
            cizgi(x, 11, 21.5, 12, 25.5, 1.2, renk); cizgi(x, 12, 25.5, 16, 21.5, 1.2, renk); cizgi(x, 11, 21.5, 16, 21.5, 1.2, renk);
            cizgi(x, 12, 25.5, 4, 26.5, 1, renk); cizgi(x, 11, 21.5, 4, 26.5, 1, renk); cizgi(x, 16, 21, 20, 26.5, 1, '#c8ccd8');
            cizgi(x, 16, 21, 16.5, 19, 1, '#c8ccd8'); f(15.5, 18.5, 3, 1, '#1b1b2a'); f(9, 20.5, 4, 1, '#1b1b2a'); f(11.5, 25, 2, 2, '#8a8ca0');
        } else if (arac === 'atv') {
            daire(4.5, 26, 3, '#1b1b2a'); daire(19.5, 26, 3, '#1b1b2a'); daire(4.5, 26, 1, '#8a8ca0'); daire(19.5, 26, 1, '#8a8ca0');
            f(9, 23.5, 7, 3, '#3a3a4a'); f(3, 21, 19, 3, renk); f(0, 22, 8, 1, renk); f(16, 22, 8, 1, renk); f(3, 21, 19, 1, 'rgba(255,255,255,.35)');
            f(1, 20, 6, 1, '#3a3a4a'); f(17, 20, 6, 1, '#3a3a4a'); f(8, 20, 6, 1, '#1b1b2a'); cizgi(x, 15.5, 21, 16.5, 19, 1, '#3a3a4a'); f(15.5, 18.5, 3, 1, '#1b1b2a'); f(21, 21, 2, 1, '#fff3a0');
        } else if (arac === 'jetski') {
            f(2, 24, 19, 3, renk); f(20, 23, 3, 3, renk); f(23, 24, 1, 1, renk); f(3, 27, 18, 1, '#f4f1de'); f(5, 28, 14, 1, '#1b1b2a');
            f(6, 22, 11, 2, renk); f(6, 22, 11, 1, 'rgba(255,255,255,.35)'); f(8, 21, 6, 1, '#1b1b2a'); cizgi(x, 15, 22, 16.3, 19.3, 1.2, '#3a3a4a'); f(15.5, 18.5, 3, 1, '#1b1b2a'); f(17, 20, 2, 2, '#7de0f8');
        } else if (arac === 'uzay') {
            f(4, 25, 5, 2, '#3a3a4a'); f(15, 25, 5, 2, '#3a3a4a'); f(3, 22, 18, 3, renk); f(20, 23, 4, 1, renk); f(3, 22, 18, 1, 'rgba(255,255,255,.4)'); f(1, 20, 3, 2, renk);
            f(8, 21, 6, 1, '#1b1b2a'); f(15, 20, 4, 2, '#7de0f8'); f(15, 20, 1, 1, '#fff'); cizgi(x, 15, 21.5, 16.3, 19.2, 1, '#8a8ca0'); f(15.5, 18.5, 3, 1, '#1b1b2a'); f(10, 23, 4, 1, '#7de0f8');
        }
        if (alev && arac !== 'bmx') [[5, 23, 5, '#e84a3a'], [7, 23, 4, '#f89a2a'], [9, 23, 3, '#f8d81c']].forEach((r) => f(r[0], r[1], r[2], 1, r[3]));
        return (_aracR[ak] = c);
    }
    const TEKER = { motor: [[4, 27.5], [20, 27.5]], bmx: [[4, 26.5], [20, 26.5]], atv: [[4.5, 26], [19.5, 26]] };
    // Pozlar motor resminin 24×30 koordinatında: [kalça, omuz, kafa, yakın dirsek, yakın el, uzak dirsek, uzak el, yakın diz, yakın ayak, uzak diz, uzak ayak] (x,y)
    const POZ = {
        sur: [11, 20, 14, 14, 15.5, 10.5, 16, 17, 16.5, 19.2, 15, 17, 15.5, 19.2, 15, 21, 13, 24, 14, 21, 12, 24],
        hucum: [12, 17, 15, 12, 16.5, 8.8, 17, 15, 16.5, 19.2, 16, 15, 15.5, 19.2, 15, 20, 12.5, 24, 14, 20, 11.5, 24],
        cok: [11, 20.5, 15, 15.5, 17, 12.5, 17.5, 17.5, 16.5, 19.2, 16.5, 17.5, 15.5, 19.2, 16, 20.5, 12.5, 24, 15, 20.5, 11.5, 24],
        top: [12, 19, 15, 15, 16.8, 12, 17, 17, 16.5, 19.2, 16, 17, 15.5, 19.2, 16, 17.5, 13.5, 21.5, 15, 17.5, 12.5, 21.5],
        ayakta: [12, 15, 13.2, 9, 13.8, 5.6, 15, 13, 16.5, 19.2, 14, 13, 15.5, 19.2, 13, 19.5, 12.5, 24, 12, 19.5, 11.5, 24],
        super: [7, 15, 14, 17, 16.2, 14.8, 15.5, 18.5, 16.5, 19.2, 15, 18.5, 15.5, 19.2, 2, 14, -3, 13.6, 2.5, 16, -2.5, 16.4],
        eller: [11, 20, 12, 14, 12.5, 10.5, 14, 10, 15.5, 6, 10.5, 10, 9, 6, 15, 21, 13, 24, 14, 21, 12, 24],
        mum: [15, 9, 16, 15, 16.8, 17.2, 16.6, 17, 16.5, 19.2, 15.6, 17, 15.5, 19.2, 14.6, 4, 14, -1, 15.6, 4, 16.2, -1],
        ucan: [14, 8, 13, 2.5, 13, -0.8, 16, 1.5, 19, -0.5, 10, 1.5, 7, -0.5, 15, 13, 16.5, 18.5, 14, 13, 15.5, 18.5],
        nac: [12, 18, 14, 13, 15.5, 9.6, 16.5, 16, 16.5, 19.2, 15.5, 16, 15.5, 19.2, 15, 21, 12.5, 24, 8, 15, 3, 13],
        kankan: [11, 20, 12, 14, 13, 10.5, 15, 17, 16.5, 19.2, 14, 17, 15.5, 19.2, 16, 18, 19.5, 21, 16.5, 17, 21, 19],
        tembel: [10, 20, 5, 18, 2.2, 16.2, 4, 14.5, 2.5, 13.5, 3, 14, 1.5, 14, 14, 17, 17.5, 18, 14, 16, 18, 17],
        tekayak: [11.5, 19, 14, 13.5, 15.5, 10, 16, 17, 16.5, 19.2, 15, 17, 15.5, 19.2, 9.5, 23.5, 6, 27.5, 14, 21, 12, 24],
        selam: [11, 20, 13, 14, 14, 10.5, 15, 10, 16.5, 6.5, 15, 17, 15.5, 19.2, 15, 21, 13, 24, 14, 21, 12, 24],
        topuk: [11, 19.5, 11.5, 13.5, 12, 10, 14, 16, 16.5, 19.2, 13.5, 16.5, 15.5, 19.2, 16, 16.5, 20, 15, 16, 17.5, 20.5, 15.6],
        tutun: [9, 18, 11, 13, 11.2, 9.5, 14, 16, 16.5, 19.2, 13.5, 16, 15.5, 19.2, 7, 22, 5, 25, 8, 21, 6, 23.5],
        kaydi: [11.5, 19.5, 14, 14, 15.5, 10.5, 16, 17, 16.5, 19.2, 15, 17, 15.5, 19.2, 13, 24.5, 13.5, 29, 14, 21, 12, 24],
        havada: [12, 18, 12, 12, 12, 8.6, 15, 10, 17.5, 7, 9, 10, 6.5, 7, 14, 22, 16, 25.5, 10, 22, 8, 25.5],
        ustte: [12, 11, 12.5, 5, 13, 1.5, 15.5, 2, 17.5, -1, 10, 2, 8, -1, 12.8, 15.5, 13.5, 20.5, 11.5, 15.5, 11, 20.5],
        dur: [12, 23.5, 12, 17.5, 12, 14, 14, 15.5, 15, 12.5, 10.5, 20.5, 10.5, 23.5, 11.6, 27, 11.2, 30, 12.6, 27, 13.2, 30],
        okcu: [12, 15, 13.2, 9, 13.8, 5.6, 16.5, 9, 20, 9, 10.5, 8.6, 14, 7, 13, 19.5, 12.5, 24, 12, 19.5, 11.5, 24] // v540 🏹 imza: motorun üstünde yay çeker
    };
    const pozKar = (A, B, q) => A.map((v, i) => v + (B[i] - v) * q);
    const yumus = (q) => (q <= 0 ? 0 : q >= 1 ? 1 : q * q * (3 - 2 * q));
    // canlı pozlar: havada kol sallanır, bacak savrulur (indeks: e1 6,7 · l1 8,9 · e2 10,11 · l2 12,13 · k1 14,15 · f1 16,17 · k2 18,19 · f2 20,21)
    function pozCanli(ad, t) {
        const P = (POZ[ad] || POZ.sur).slice(), w = Math.sin(t * 14);
        if (ad === 'eller') { P[9] += w * 0.8; P[13] -= w * 0.8; P[8] += w * 0.5; }
        else if (ad === 'selam') { P[8] += Math.sin(t * 16) * 1.6; P[6] += Math.sin(t * 16) * 0.6; }
        else if (ad === 'nac') { P[21] += Math.sin(t * 10) * 1.6; P[20] += Math.sin(t * 10) * 0.8; }
        else if (ad === 'kankan') { P[17] += Math.sin(t * 18) * 1.6; P[21] -= Math.sin(t * 18) * 1.6; }
        else if (ad === 'ustte') { P[9] += Math.sin(t * 15) * 1.2; P[13] -= Math.sin(t * 15) * 1.2; P[8] += Math.sin(t * 15) * 0.6; }
        else if (ad === 'super') { P[17] += Math.sin(t * 12) * 0.6; P[21] -= Math.sin(t * 12) * 0.6; }
        else if (ad === 'topuk') { const v = Math.abs(Math.sin(t * 9)) * 1.4; P[17] -= v; P[21] += v; }
        else if (ad === 'tutun' || ad === 'havada' || ad === 'kaydi') { const v = Math.sin(t * 22); P[16] += v; P[17] += v * 0.8; P[20] -= v; P[21] -= v * 0.8; if (ad === 'havada') { P[8] += v; P[9] -= v; P[12] -= v; P[13] += v; } }
        else if (ad === 'dur') { const v = Math.abs(Math.sin(t * 6)) * 0.8; P[9] -= v; P[7] -= v * 0.5; } // başparmak yukarı, sallanır
        return P;
    }
    function kosuPoz(t) { const P = POZ.dur.slice(), w = Math.sin(t * 16); P[2] = 13; P[4] = 13.8; P[14] = 12 + w * 2.5; P[15] = 26.5; P[16] = 12 + w * 4.5; P[17] = 30; P[18] = 12 - w * 2.5; P[19] = 26.5; P[20] = 12 - w * 4.5; P[21] = 30; P[6] = 12 - w * 2.5; P[7] = 20; P[8] = 13 - w * 3; P[9] = 22; P[10] = 12 + w * 2.5; P[11] = 20; P[12] = 13 + w * 3; P[13] = 22; return P; }
    const RS = { ceket: '#2a2836', ceketU: '#18161f', pant: '#2b3a7a', pantU: '#1a2452', eldiven: '#111118', bot: '#0b0b12' };
    function cizgi(X, x1, y1, x2, y2, w, c) { X.fillStyle = c; const n = Math.max(1, Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 2)); for (let i = 0; i <= n; i++) { const q = i / n; X.fillRect(x1 + (x2 - x1) * q - w / 2, y1 + (y2 - y1) * q - w / 2, w, w); } }
    function surucuUzak(X, P) {
        cizgi(X, P[0], P[1], P[18], P[19], 2, RS.pantU); cizgi(X, P[18], P[19], P[20], P[21], 1.8, RS.pantU); X.fillStyle = RS.bot; X.fillRect(P[20] - 1, P[21] - 0.8, 2.2, 1.6);
        cizgi(X, P[2], P[3], P[10], P[11], 1.6, RS.ceketU); cizgi(X, P[10], P[11], P[12], P[13], 1.5, RS.ceketU); X.fillStyle = RS.eldiven; X.fillRect(P[12] - 0.8, P[13] - 0.8, 1.6, 1.6);
    }
    function surucuYakin(X, P, renk, altin, kar) {
        cizgi(X, P[0], P[1], P[14], P[15], 2.2, RS.pant); cizgi(X, P[14], P[15], P[16], P[17], 2, RS.pant); X.fillStyle = RS.bot; X.fillRect(P[16] - 1.1, P[17] - 0.9, 2.6, 1.8);
        cizgi(X, P[0], P[1], P[2], P[3], 3.2, RS.ceket); cizgi(X, P[0] + 0.4, P[1], P[2] + 0.4, P[3], 0.9, renk); // ceket şeridi kask renginde
        const hx = P[4], hy = P[5];
        X.fillStyle = altin ? '#f8d81c' : renk; X.fillRect(hx - 2.5, hy - 2.5, 5, 5); X.fillStyle = 'rgba(255,255,255,.55)'; X.fillRect(hx - 1.8, hy - 2.5, 2, 0.8);
        if (altin) { X.fillStyle = '#f8d81c'; X.fillRect(hx - 2.5, hy - 3.6, 1, 1.2); X.fillRect(hx - 0.5, hy - 4, 1, 1.6); X.fillRect(hx + 1.5, hy - 3.6, 1, 1.2); X.fillStyle = '#e84a3a'; X.fillRect(hx - 0.4, hy - 3.4, 0.8, 0.8); }
        if (kar >= 1) { X.fillStyle = '#fff'; X.fillRect(hx - 0.7, hy - 2.5, 1, 3.2); } // 🎓 kariyer çıkartmaları: şerit · şimşek · dama · gökkuşağı
        if (kar >= 3) { X.fillStyle = '#f8d81c'; X.fillRect(hx - 2.4, hy - 1.7, 1.2, 0.8); X.fillRect(hx - 1.7, hy - 1, 1.2, 0.8); X.fillRect(hx - 2.4, hy - 0.3, 1.2, 0.8); }
        if (kar >= 5) { X.fillStyle = '#111'; X.fillRect(hx + 0.5, hy - 2.5, 0.9, 0.9); X.fillRect(hx + 1.4, hy - 1.6, 0.9, 0.9); X.fillStyle = '#fff'; X.fillRect(hx + 1.4, hy - 2.5, 0.9, 0.9); X.fillRect(hx + 0.5, hy - 1.6, 0.9, 0.9); }
        if (kar >= 7) GOKKUSAGI.forEach((c, j) => { X.fillStyle = c; X.fillRect(hx - 2.5 + j * 0.84, hy - 3.3, 0.84, 0.8); });
        X.fillStyle = '#7de0f8'; X.fillRect(hx + 0.3, hy - 1, 2.4, 1.8); X.fillStyle = 'rgba(0,0,0,.35)'; X.fillRect(hx - 2.5, hy + 1.6, 5, 0.9);
        cizgi(X, P[2], P[3], P[6], P[7], 1.8, RS.ceket); cizgi(X, P[6], P[7], P[8], P[9], 1.6, RS.ceket); X.fillStyle = RS.eldiven; X.fillRect(P[8] - 0.9, P[9] - 0.9, 1.8, 1.8);
    }
    // motor (+ üstünde sürücü). sx: burgu/yan yatış için yatay ölçek; P null = sürücü motorda değil
    // 🦸 pelerin omuzdan geriye dalgalanır; 🪽 kanatlar uçuşta çırpar (garaj ya da kanatlı kombo)
    function pelerinCiz(X, P, t) { const w = Math.sin(t * 12), a = [P[2] - 6, P[3] + 1.5 + w * 1.2], b = [P[2] - 11, P[3] + 3.5 + w * 2.2]; cizgi(X, P[2], P[3], a[0], a[1], 3, '#a81c2e'); cizgi(X, a[0], a[1], b[0], b[1], 2.6, '#e84a3a'); cizgi(X, P[2] - 1, P[3] - 0.6, a[0], a[1] - 1, 0.8, '#ff8a8a'); }
    function kanatCiz(X, t) { const f = Math.sin(t * 18); cizgi(X, 11, 20, 3, 12 - f * 4, 2.6, '#ffffff'); cizgi(X, 10, 21, 0, 17 - f * 3, 2.2, '#e8ecf4'); cizgi(X, 3, 12 - f * 4, 0.5, 11 - f * 5, 1.6, '#f8d81c'); cizgi(X, 9, 21.5, 2, 20 - f * 2, 1.6, '#cfd8ff'); }
    function motorCiz(X, mx, my, aci, sx, P, renk, alfa, teker, sus) {
        X.save(); if (alfa != null) X.globalAlpha = alfa;
        X.translate(Math.round(mx + 12), Math.round(my - 11)); X.rotate(aci || 0); if (sx != null && sx !== 1) X.scale(Math.abs(sx) < 0.08 ? (sx < 0 ? -0.08 : 0.08) : sx, 1);
        X.translate(-24, -48); X.scale(2, 2);
        if (P && sus && sus.pelerin) pelerinCiz(X, P, sus.t || 0);
        if (P) surucuUzak(X, P);
        if (sus && sus.kanat && sus.ucus) kanatCiz(X, sus.t || 0);
        const ar = (sus && sus.arac) || 'motor';
        X.drawImage(aracResmi(ar, renk, sus && sus.alev), 0, 0);
        if (teker != null && TEKER[ar]) { X.fillStyle = '#e8ecf4'; TEKER[ar].forEach((c) => { const cs = Math.cos(teker) * 1.7, sn = Math.sin(teker) * 1.7; X.fillRect(c[0] + cs - 0.5, c[1] + sn - 0.5, 1, 1); X.fillRect(c[0] - cs - 0.5, c[1] - sn - 0.5, 1, 1); }); }
        if (ar === 'uzay') { const fl = Math.floor(((sus && sus.t) || 0) * 20) % 2; X.fillStyle = '#7de0f8'; X.fillRect(5, 27, 3, 1 + fl); X.fillRect(16, 27, 3, 1 + fl); X.fillStyle = 'rgba(125,224,248,.35)'; X.fillRect(4, 28 + fl, 5, 2); X.fillRect(15, 28 + fl, 5, 2); }
        if (P) surucuYakin(X, P, renk, sus && sus.kask, sus && sus.kariyer);
        if (P && sus && sus.okcu) { const hx = P[8], hy = P[9]; for (let j = -5; j <= 5; j++) { X.fillStyle = Math.abs(j) < 2 ? '#3a2010' : '#a0682b'; X.fillRect(hx + 0.6 - (j * j) / 25 * 1.8, hy + j - 0.5, 1, 1); } cizgi(X, hx - 1, hy - 5, P[12], P[13], 0.5, '#f4f1de'); cizgi(X, P[12], P[13], hx - 1, hy + 5, 0.5, '#f4f1de'); }
        X.restore();
    }
    // motordan ayrı sürücü (kaza, mindere uçuş, koşu). wy = ayak hizası
    function surucuTek(X, wx, wy, P, renk, aci, sus) { X.save(); X.translate(Math.round(wx), Math.round(wy - 20)); if (aci) X.rotate(aci); X.translate(-24, -40); X.scale(2, 2); if (sus && sus.pelerin) pelerinCiz(X, P, sus.t || 0); surucuUzak(X, P); surucuYakin(X, P, renk, sus && sus.kask, sus && sus.kariyer); X.restore(); }

    /* ================================================================ sahne */
    const H = 180, ZEMIN = 150, RAMPA = 34, BOSLUK = 72;
    const IST = (k) => 150 + k * 240;
    let G = null; // { cv, x, W, raf, ... }
    let _kilit = false, _z = [], _bekleyen = null;
    // v531: animasyonda üst şerit sadeleşir (seçim/final/düğmeler gizli, hareket yazısı görünsün); büyük atlayışta tamamen gizli + skor paneli gizli
    function kilitle(v) { _kilit = !!v; const u = $('mt-ust'); if (u) u.classList.toggle('kilit', _kilit); const h = $('mt-hiz'); if (h) h.classList.toggle('kilit', _kilit); }
    function finalSinif(v) { document.documentElement.classList.toggle('mt-final-oyn', !!v); }
    // ⏩ v570 hız: 1 / 2 / 4 (cihazda saklanır)
    const HIZ = [[1, 'Normal'], [2, 'Hızlı'], [4, 'Turbo']]; let _hz = 1, _bitir = null;
    function hzOku() { try { const v = +localStorage.getItem('dag_km_mt_hiz'); if (HIZ.some((h) => h[0] === v)) return v; } catch (e) { } return atabilenler().length >= 12 ? 2 : 1; }
    function hizCiz() { _hz = hzOku(); const e = $('mt-hiz'); if (!e) return; e.classList.toggle('kilit', _kilit); e.innerHTML = '<small>⏩ Hız</small>' + HIZ.map((h) => '<button type="button" data-mt="hiz" data-h="' + h[0] + '" aria-pressed="' + (h[0] === _hz) + '">' + h[1] + '</button>').join('') + '<button type="button" class="mt-gec" data-mt="gec" title="Hareketi atla, sonucu göster">⏭ Geç</button>'; }
    function hizSec(v) { try { localStorage.setItem('dag_km_mt_hiz', String(v)); } catch (e) { } hizCiz(); }
    function gec() { if (!_kilit || !_bitir) return; const b = _bitir; zTemizle(); finalSinif(false); if (G) { G.ak = null; G.final = null; G.mega = null; G.tekrar = null; G.bant = null; G.yazi = null; G.kutlama = null; G.kb = null; G.mx = 30; G.kam = 0; G.sonuc = null; G.durum = []; G.iz = []; G.P = POZ.sur; G.aci = 0; G.sx = 1; G.hiz = 1; G.zoom = 1; G.hedefHiz = 1; G.hedefZoom = 1; G.bekle = true; } b(); }
    const sonra = (f, ms) => { const t = setTimeout(f, ms / _hz); _z.push(t); };
    const zTemizle = () => { _z.forEach(clearTimeout); _z = []; };
    function fr(x, y, w, h, c) { const X = G.x; X.fillStyle = c; X.fillRect(Math.round(x), Math.round(y), w, h); }
    function yazi(t, x, y, boy, renk, hiza) { const X = G.x; X.font = '700 ' + boy + 'px "Pixelify Sans","Press Start 2P",monospace'; X.textAlign = hiza || 'center'; X.textBaseline = 'middle'; X.fillStyle = '#000'; X.fillText(t, Math.round(x) + 1, Math.round(y) + 1); X.fillText(t, Math.round(x) + 1, Math.round(y)); X.fillStyle = renk; X.fillText(t, Math.round(x), Math.round(y)); }
    function boyutla() {
        if (!G) return; const r = G.cv.parentNode.getBoundingClientRect(); if (!r.width || !r.height) return;
        G.W = Math.max(260, Math.min(520, Math.round(H * r.width / r.height)));
        const k = 2; G.cv.width = G.W * k; G.cv.height = H * k; G.x.setTransform(k, 0, 0, k, 0, 0); G.x.imageSmoothingEnabled = false;
        // oranı koru: dar/uzun ekranda tuval tam genişlik, alta yaslı (üstte HUD'a yer kalır)
        const olc = Math.min(r.width / G.W, r.height / H); G.cv.style.width = Math.floor(G.W * olc) + 'px'; G.cv.style.height = Math.floor(H * olc) + 'px'; G.cv.style.left = Math.floor((r.width - G.W * olc) / 2) + 'px'; G.cv.style.top = Math.floor(r.height - H * olc) + 'px';
    }
    // her seri engeller arenanın havuzundan karışık gelir (hep aynı üç engel olmasın)
    let _engelZorla = null;
    function engelSec(ai) { if (_engelZorla) { const z = _engelZorla.slice(0, 3); z.a = ai; return z; } const h = ARENA[ai].engel.slice(); for (let i = h.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [h[i], h[j]] = [h[j], h[i]]; } const s = h.slice(0, 3); s.a = ai; return s; }
    function engelTip(k) { const A = ARENA[G.arena]; return G.engeller && G.engeller.a === G.arena ? G.engeller[k] : A.engel[k % A.engel.length]; }
    function arka(t) {
        const A = ARENA[G.arena], kam = G.kam, W = G.W;
        [[0, 50], [50, 40], [90, 40]].forEach((b, i) => fr(0, b[0], W, b[1], A.gok[i]));
        if (A.gece) for (let i = 0; i < 60; i++) fr((i * 67) % W, (i * 31) % 90, 1, 1, i % 4 ? '#c8c8f0' : '#fff');
        if (A.ay) { const X = G.x; X.fillStyle = '#3b82e8'; X.beginPath(); X.arc(W - 50, 34, 14, 0, 7); X.fill(); fr(W - 58, 28, 8, 5, '#5ac54f'); fr(W - 46, 36, 6, 4, '#5ac54f'); }
        if (A.gece && !A.ay && !A.luna) [[20, 40], [60, 52], [100, 36], [150, 58], [200, 44], [250, 50], [300, 38], [350, 54], [400, 42]].forEach((b, i) => { const x = ((b[0] - kam * 0.15) % 460 + 460) % 460 - 30; fr(x, 112 - b[1], 30, b[1], '#1f1c46'); for (let y = 116 - b[1]; y < 110; y += 5) for (let xx = x + 3; xx < x + 27; xx += 5) if ((xx + y + i) % 3) fr(xx, y, 2, 2, (xx * y + i) % 7 ? '#f8d81c' : '#ff6ad8'); });
        if (A.gunes) { fr(W - 64, 16, 18, 18, A.gunes); }
        if ((!A.gece || A.ay) && !A.cati && !A.orman) for (let x = 0; x < W; x += 2) { const wx = x + kam * 0.15, h = 18 + Math.round(10 * Math.sin(wx / 37) + 6 * Math.sin(wx / 15)); fr(x, 112 - h, 2, h, A.tepe); if (A.kar && h > 24) fr(x, 112 - h, 2, 3, '#fff'); }
        if (A.deniz) { fr(0, 96, W, 16, '#1a7ad0'); for (let x = 0; x < W; x += 6) { const wx = ((x + kam * 0.2 + t * 12) % W + W) % W; fr(wx, 97 + (Math.floor(x / 6 + t * 3) % 3), 4, 1, '#bfe8ff'); } const ux = ((W * 0.7 - kam * 0.18 + t * 6) % (W + 60) + W + 60) % (W + 60) - 30; fr(ux, 92, 10, 4, '#f4f1de'); fr(ux + 4, 85, 1, 7, '#8a5a3a'); fr(ux + 5, 85, 5, 5, '#e84a3a'); }
        if (A.lav) for (let i = 0; i < 3; i++) { const vx = ((60 + i * 150 - kam * 0.15) % 480 + 480) % 480 - 40; for (let k = 0; k < 30; k++) fr(vx - k, 82 + k, k * 2, 1, '#2a0a0a'); fr(vx - 2, 79, 4, 4 + (Math.floor(t * 6 + i) % 3), '#f8783a'); }
        if (A.kar) for (let i = 0; i < 40; i++) fr(((i * 53 + t * 8 * (1 + i % 3)) % (W + 10)) - 5, (i * 29 + t * 20 * (1 + i % 2)) % 136, 1, 1, '#fff');
        if (A.cati || A.orman || A.dino || A.luna) mekanArka(A, t, kam, W);
        // tribün + seyirci (coşunca zıplar, kollar havada, fotoğraf flaşları)
        fr(0, 112, W, 26, A.tribun); for (let y = 114; y < 136; y += 6) fr(0, y, W, 1, 'rgba(0,0,0,.25)');
        const cos = G.cosku, ten = ['#f2c29a', '#c88a5a', '#8a5a3a'], cl = ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'];
        for (let i = 0; i < 110; i++) { const x = ((i * 9 - kam * 0.5) % 990 + 990) % 990 - 10; if (x > W) continue; const sira = i % 3, y = 116 + sira * 7, zip = cos > 0.2 && (i + Math.floor(t * 10)) % 2 ? Math.round(cos * 3) : 0; fr(x, y - zip, 4, 4, ten[i % 3]); fr(x, y + 4 - zip, 4, 3, cl[i % 8]); if (cos > 0.55 && i % 2) { fr(x - 1, y - 3 - zip, 1, 3, ten[i % 3]); fr(x + 4, y - 3 - zip, 1, 3, ten[i % 3]); } }
        if (cos > 0.45) for (let i = 0; i < 3; i++) if (Math.random() < 0.3 * cos) { const fx = Math.random() * W, fy = 114 + Math.random() * 20; fr(fx - 1, fy - 1, 3, 3, '#fff'); fr(fx - 3, fy, 7, 1, 'rgba(255,255,255,.6)'); }
        fr(0, 136, W, 2, '#fff'); for (let x = -16; x < W + 16; x += 16) fr(x - ((kam % 16) + 16) % 16, 136, 8, 2, '#e84a3a');
        fr(0, ZEMIN + 8, W, H - ZEMIN - 8, A.zemin); fr(0, 138, W, ZEMIN + 8 - 138, A.kum); for (let i = 0; i < 50; i++) { const x = ((i * 37 - kam) % (W + 20) + W + 20) % (W + 20); fr(x, ZEMIN + 12 + (i * 7) % 18, 2, 1, 'rgba(0,0,0,.18)'); }
        // 🌊 jet-ski: pist su kanalına döner
        if (G.sus && G.sus.arac === 'jetski' && !G.final && !G.mega) { fr(0, 139, W, ZEMIN + 8 - 139, '#1a7ad0'); fr(0, 139, W, 2, '#7cc8f8'); for (let i = 0; i < 40; i++) { const x = ((i * 41 - kam + t * 20) % (W + 20) + W + 20) % (W + 20) - 10; fr(x, 143 + (i * 5) % 13, 5, 1, '#bfe8ff'); } }
    }
    // v540 yeni mekânların arka planı (tepeler yerine / üstüne)
    function mekanArka(A, t, kam, W) {
        const sar = (x, m) => ((x % m) + m) % m;
        if (A.cati) { // gün batımında gökdelen silüeti + su kuleleri + vinç
            [[0, 62], [34, 80], [70, 54], [96, 92], [136, 70], [168, 58], [200, 86], [236, 64], [270, 96], [310, 60], [340, 76], [380, 88], [420, 66]].forEach((b, i) => {
                const x = sar(b[0] - kam * 0.12, 460) - 30, h = b[1], w = 28 + (i % 3) * 4; fr(x, 112 - h, w, h, i % 2 ? '#4a2a4a' : '#5a3456');
                for (let y = 116 - h; y < 108; y += 6) for (let xx = x + 3; xx < x + w - 3; xx += 5) if ((xx * 3 + y + i) % 5 === 0) fr(xx, y, 2, 2, '#fcd890');
                if (i % 4 === 1) { fr(x + 8, 112 - h - 10, 10, 7, '#3a2040'); fr(x + 10, 112 - h - 3, 1, 3, '#3a2040'); fr(x + 16, 112 - h - 3, 1, 3, '#3a2040'); }
            });
            const vx = sar(W * 0.6 - kam * 0.1, W + 80) - 40; fr(vx, 30, 2, 82, '#2a1a30'); fr(vx - 30, 30, 60, 2, '#2a1a30'); for (let k = 0; k < 12; k++) fr(vx - 28 + k * 5, 32, 2, 1, '#4a3050'); fr(vx + 24, 32, 1, 14, '#2a1a30'); fr(vx + 21, 46, 7, 5, '#e84a3a');
        }
        if (A.orman) { // çam ağaçları (iki kat) + uçan kuşlar
            for (let i = 0; i < 26; i++) { const x = sar(i * 23 - kam * 0.2, 600) - 30, h = 26 + (i * 7) % 18; fr(x + 5, 107, 2, 5, '#5a3a20'); for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((h - j) / h * 12)); fr(x + 6 - w / 2, 107 - j, w, 1, (j >> 2) % 2 ? '#2f7a3f' : '#256a35'); } }
            for (let i = 0; i < 12; i++) { const x = sar(i * 61 - kam * 0.35, 720) - 30, h = 16 + (i * 5) % 10; for (let j = 0; j < h; j++) { const w = Math.max(1, Math.round((h - j) / h * 9)); fr(x + 5 - w / 2, 111 - j, w, 1, (j >> 1) % 2 ? '#3f8a4f' : '#357f45'); } }
            for (let i = 0; i < 3; i++) { const bx = sar(i * 140 + t * 18, W + 40) - 20, by = 30 + i * 12 + Math.sin(t * 3 + i) * 3, k = Math.floor(t * 6 + i) % 2; fr(bx, by, 2, 1, '#1b1b2a'); fr(bx + 2, by + k, 1, 1, '#1b1b2a'); fr(bx + 3, by, 2, 1, '#1b1b2a'); }
        }
        if (A.dino) { // uzakta duman tüten yanardağ, palmiyeler, uçan pterodaktil
            const vx = sar(W * 0.75 - kam * 0.08, W + 120) - 60; for (let k = 0; k < 40; k++) fr(vx - k, 72 + k, k * 2, 1, '#6a4a3a'); fr(vx - 3, 69, 6, 4, '#f8783a'); for (let k = 0; k < 4; k++) fr(vx - 4 + Math.sin(t + k) * 3 + k * 2, 62 - k * 6 - (t * 6 % 6), 5, 4, 'rgba(90,80,80,.45)');
            for (let i = 0; i < 6; i++) { const x = sar(i * 97 - kam * 0.3, 580) - 30; fr(x, 84, 2, 28, '#7a5a3a'); fr(x - 7, 82, 8, 2, '#3a8a3a'); fr(x + 1, 82, 8, 2, '#3a8a3a'); fr(x - 4, 80, 10, 2, '#4a9a4a'); fr(x - 9, 84, 3, 2, '#3a8a3a'); fr(x + 8, 84, 3, 2, '#3a8a3a'); }
            const px = sar(t * 25, W + 60) - 30, py = 28 + Math.sin(t * 2) * 6, k = Math.floor(t * 5) % 2; fr(px, py, 6, 2, '#6a4a5a'); fr(px + 5, py - 1, 3, 2, '#6a4a5a'); fr(px + 8, py, 2, 1, '#f8b83a'); fr(px - 5, py - (k ? 4 : -1), 6, 2, '#7a5a6a'); fr(px + 1, py - (k ? 4 : -1), 6, 2, '#7a5a6a');
        }
        if (A.luna) { // dönme dolap, çadır, ip ışıkları
            const cl = ['#e84a3a', '#3b82e8', '#5ac54f', '#f89a2a', '#b45ae8', '#2ac8c8', '#e85ab4', '#f8d81c'];
            const tx = sar(W * 0.22 - kam * 0.12, W + 100) - 50; for (let j = 0; j < 30; j++) for (let i = 0; i < j * 2; i += 4) fr(tx - j + i, 82 + j, 4, 1, (i >> 2) % 2 ? '#e84a3a' : '#f4f1de'); fr(tx - 1, 76, 2, 6, '#f8d81c');
            const cx = sar(W * 0.72 - kam * 0.1, W + 140) - 70, cy = 60, R = 38; fr(cx - 12, cy, 2, 112 - cy, '#8a8ca0'); fr(cx + 10, cy, 2, 112 - cy, '#8a8ca0');
            for (let a = 0; a < 64; a++) { const r = a / 64 * Math.PI * 2; fr(cx + Math.cos(r) * R, cy + Math.sin(r) * R, 1, 1, '#c8a8f0'); }
            for (let k = 0; k < 8; k++) { const r = k / 8 * Math.PI * 2 + t * 0.4; for (let s = 0; s < R; s += 3) fr(cx + Math.cos(r) * s, cy + Math.sin(r) * s, 1, 1, '#8a7ab0'); const kx = cx + Math.cos(r) * R, ky = cy + Math.sin(r) * R; fr(kx - 1, ky - 2, 1, 2, '#c8a8f0'); fr(kx - 3, ky, 6, 5, cl[k]); fr(kx - 2, ky + 1, 4, 2, '#fff3a0'); }
            for (let x = 0; x < W; x += 8) { const y = 100 + Math.round(Math.sin((x + kam * 0.3) / 40) * 3); fr(x, y, 2, 2, (Math.floor(t * 4) + x / 8) % 3 === 0 ? '#f8d81c' : ((x / 8) % 3 === 1 ? '#ff6ad8' : '#7de0f8')); }
        }
    }
    const ATESLI = { varil: 1, tnt: 1, araba: 1, otobus: 1 };
    const PARCA_RENK = { varil: ['#e84a3a', '#3b82e8', '#1b1b2a'], tnt: ['#b06a2a', '#6a3a14', '#e84a3a'], araba: ['#3b82e8', '#e84a3a', '#7de0f8', '#1b1b2a'], otobus: ['#f8b83a', '#7de0f8', '#1b1b2a'] };
    function engel(k, t) {
        const W = G.W, x0 = IST(k) - G.kam, A = ARENA[G.arena]; if (x0 > W + 10 || x0 + RAMPA * 2 + BOSLUK < -20) return; const tip = engelTip(k), son = G.sonuc && G.sonuc[k], du = G.durum && G.durum[k], ds = du ? (G.saat - du.t) / 1000 : 0;
        const rampa = (bx, ters) => { for (let i = 0; i < RAMPA; i++) { const h = Math.round(16 * (ters ? 1 - i / RAMPA : i / RAMPA)); fr(bx + i, ZEMIN + 8 - h, 1, h, i % 6 ? (A.kar ? '#a8c8e0' : '#a0682b') : (A.kar ? '#88a8c8' : '#7a4a20')); fr(bx + i, ZEMIN + 8 - h, 1, 1, A.kar ? '#fff' : '#d8a060'); } };
        rampa(x0, false);
        const bx = x0 + RAMPA; fr(bx, ZEMIN + 8, BOSLUK, 30, '#1b1020');
        // çukurda minder (yumuşak düşüş — kimse yanmaz)
        for (let i = 0; i < 4; i++) { fr(bx + 3 + i * 17, ZEMIN + 10, 15, 8, i % 2 ? '#3b82e8' : '#e84a3a'); fr(bx + 3 + i * 17, ZEMIN + 10, 15, 1, 'rgba(255,255,255,.5)'); }
        if (tip === 'kopekbaligi') { // 🦈 havuz: su, şişme sal (düşen sala düşer), yüzgeç dolaşır; geçerken zıplar
            fr(bx, ZEMIN + 1, BOSLUK, 37, '#1a6ab8'); fr(bx, ZEMIN + 12, BOSLUK, 26, '#14569a');
            for (let x = 0; x < BOSLUK; x += 4) fr(bx + x, ZEMIN + 1 + ((x / 4 + Math.floor(t * 4)) % 2), 3, 1, '#7cc8f8');
            fr(bx + 40, ZEMIN + 7, 24, 5, '#f8d81c'); fr(bx + 40, ZEMIN + 7, 24, 1, '#fff3a0'); fr(bx + 46, ZEMIN + 8, 1, 3, '#e8b81c'); fr(bx + 52, ZEMIN + 8, 1, 3, '#e8b81c'); fr(bx + 58, ZEMIN + 8, 1, 3, '#e8b81c');
            const kb = G.kb && G.kb.k === k ? G.kb : null, kd = kb ? (G.saat - kb.t) / 1000 : 9;
            if (kd < 1.5) { const q = kd / 1.5, sx = bx + 8 + q * 46, sy = ZEMIN + 6 - Math.sin(Math.PI * q) * (kb.iyi ? 58 : 44); kopekbaligiCiz(sx, sy, kb.iyi && q > 0.5, q, t); if (q > 0.92 && !kb.sp) { kb.sp = 1; for (let i = 0; i < 18; i++) parca({ x: IST(k) + RAMPA + 50, y: ZEMIN, vx: (Math.random() - 0.5) * 90, vy: -40 - Math.random() * 70, l: 0.8, s: 2, g: 220, tip: 'parca', renk: i % 2 ? '#bfe8ff' : '#fff' }); } }
            else { const fx = bx + 6 + ((t * 18) % 30) + (Math.floor(t * 18 / 30) % 2 ? 0 : 0); fr(fx, ZEMIN - 4, 2, 5, '#5a6478'); fr(fx + 2, ZEMIN - 2, 2, 3, '#5a6478'); fr(fx + 4, ZEMIN, 2, 1, '#5a6478'); fr(fx - 3, ZEMIN + 1, 12, 1, '#bfe8ff'); }
        } else if (tip === 'yanardag') { // 🌋 çukurda mini yanardağ: iyi okta püskürür
            const yd = (i) => Math.max(0, 36 - Math.abs(i - BOSLUK / 2) * 0.95);
            for (let i = 0; i < BOSLUK; i++) { const hh = Math.round(yd(i)); if (hh) { fr(bx + i, ZEMIN + 8 - hh, 1, hh, i % 7 ? '#6a3a2a' : '#4a2418'); if (i % 9 === 3 && hh > 10) fr(bx + i, ZEMIN + 8 - hh + 4, 1, hh - 6, '#f8783a'); } }
            const kx = bx + BOSLUK / 2, puskur = du && ds < 2.2; fr(kx - 6, ZEMIN - 28, 12, 3, puskur ? '#fff3a0' : '#f8783a'); fr(kx - 4, ZEMIN - 29, 8, 1, '#f8d81c');
            if (Math.random() < (puskur ? 0.9 : 0.08)) parca({ x: IST(k) + RAMPA + BOSLUK / 2 + (Math.random() - 0.5) * 6, y: ZEMIN - 30, vx: (Math.random() - 0.5) * (puskur ? 70 : 10), vy: puskur ? -80 - Math.random() * 90 : -10, l: puskur ? 1 : 1.6, s: puskur ? 3 : 4, buyu: puskur ? 0 : 8, g: puskur ? 120 : -6, tip: puskur ? 'ates' : 'duman', renk: '#4a4040' });
        } else if (du && ATESLI[tip]) { // patladı: kararmış enkaz + küçük alevler + duman
            for (let i = 0; i < 6; i++) { fr(bx + 6 + i * 11, ZEMIN + 2 - (i % 3) * 2, 9, 6 + (i % 3) * 2, '#241c1c'); fr(bx + 7 + i * 11, ZEMIN + 2 - (i % 3) * 2, 3, 2, '#3a2a2a'); }
            for (let i = 0; i < 6; i++) { const f = Math.floor(t * 12 + i * 5) % 3; fr(bx + 8 + i * 11, ZEMIN - 3 - f * 2, 4, 4 + f * 2, i % 2 ? '#f89a2a' : '#e84a3a'); fr(bx + 9 + i * 11, ZEMIN - 1 - f, 2, 2 + f, '#f8d81c'); }
            if (Math.random() < 0.12) parca({ x: IST(k) + RAMPA + 10 + Math.random() * 52, y: ZEMIN - 6, vx: (Math.random() - 0.5) * 8, vy: -14, l: 1.6, s: 3, buyu: 7, g: -4, tip: 'duman', renk: '#3a3640' });
        } else {
            const sondu = G.sonen === k, alevBoy = du && (tip === 'ates' || tip === 'lav') && ds < 1.3 ? 3.2 * (1 - ds / 1.3) + 1 : 1; // iyi okta alev sütunu
            if ((tip === 'ates' || tip === 'lav') && !sondu) for (let i = 0; i < 10; i++) { const f = Math.floor(t * 10 + i * 3) % 4, hb = (8 + f * 2) * alevBoy; const a = tip === 'lav' ? ['#f8783a', '#f8d81c'] : ['#e84a3a', '#f8b83a']; fr(bx + 3 + i * 7, ZEMIN + 10 - hb, 6, hb, a[0]); fr(bx + 4 + i * 7, ZEMIN + 10 - hb * 0.6, 4, hb * 0.6, a[1]); fr(bx + 5 + i * 7, ZEMIN + 6, 2, 3, '#fff3a0'); }
            if (tip === 'varil') for (let i = 0; i < 4; i++) { fr(bx + 9 + i * 15, ZEMIN - 6, 11, 16, i % 2 ? '#3b82e8' : '#e84a3a'); fr(bx + 9 + i * 15, ZEMIN - 2, 11, 2, '#1b1b2a'); fr(bx + 9 + i * 15, ZEMIN + 4, 11, 2, '#1b1b2a'); fr(bx + 10 + i * 15, ZEMIN - 6, 2, 16, 'rgba(255,255,255,.3)'); }
            if (tip === 'tnt') { const sandik = (x, y) => { fr(x, y, 14, 11, '#b06a2a'); fr(x, y, 14, 1, '#d89a5a'); fr(x, y + 10, 14, 1, '#6a3a14'); fr(x, y, 1, 11, '#6a3a14'); fr(x + 13, y, 1, 11, '#6a3a14'); fr(x + 2, y + 4, 10, 3, '#e84a3a'); fr(x + 3, y + 5, 1, 1, '#fff'); fr(x + 6, y + 5, 1, 1, '#fff'); fr(x + 9, y + 5, 1, 1, '#fff'); };
                [8, 26, 44].forEach((ox) => sandik(bx + ox, ZEMIN - 3)); [17, 35].forEach((ox) => sandik(bx + ox, ZEMIN - 14)); [24, 42].forEach((ox, i) => { fr(bx + ox, ZEMIN - 18, 1, 4, '#ddd'); if ((Math.floor(t * 14) + i) % 2) fr(bx + ox - 1, ZEMIN - 20, 3, 2, '#f8d81c'); }); }
            if (tip === 'araba') [[4, '#3b82e8'], [38, '#e84a3a']].forEach((c) => { const ox = bx + c[0]; fr(ox, ZEMIN - 2, 30, 9, c[1]); fr(ox + 7, ZEMIN - 8, 15, 6, c[1]); fr(ox + 9, ZEMIN - 7, 5, 4, '#7de0f8'); fr(ox + 15, ZEMIN - 7, 5, 4, '#7de0f8'); fr(ox, ZEMIN - 2, 30, 1, 'rgba(255,255,255,.35)'); fr(ox + 3, ZEMIN + 6, 6, 4, '#1b1b2a'); fr(ox + 21, ZEMIN + 6, 6, 4, '#1b1b2a'); fr(ox + 28, ZEMIN, 2, 2, '#f8d81c'); });
            if (tip === 'otobus') for (let i = 0; i < 2; i++) { const ox = bx + 6 + i * 32; fr(ox, ZEMIN - 12, 30, 20, '#f8b83a'); fr(ox, ZEMIN - 12, 30, 2, '#ffd870'); for (let w = 0; w < 4; w++) fr(ox + 3 + w * 7, ZEMIN - 8, 5, 5, '#7de0f8'); fr(ox + 4, ZEMIN + 6, 5, 4, '#1b1b2a'); fr(ox + 21, ZEMIN + 6, 5, 4, '#1b1b2a'); }
            if (tip === 'buz') { if (!du) for (let i = 0; i < 5; i++) { fr(bx + 6 + i * 13, ZEMIN - 4 - (i % 2) * 6, 9, 12 + (i % 2) * 6, '#bfe8ff'); fr(bx + 6 + i * 13, ZEMIN - 4 - (i % 2) * 6, 2, 12, '#fff'); } else for (let i = 0; i < 9; i++) fr(bx + 5 + i * 7, ZEMIN + 4 - (i % 3), 5, 3 + (i % 2), i % 2 ? '#bfe8ff' : '#fff'); }
            if (tip === 'kardan') for (let i = 0; i < 3; i++) { const sx = bx + 10 + i * 22; if (du) { fr(sx - 2, ZEMIN + 3, 14, 4, '#fff'); fr(sx + 2, ZEMIN + 1, 6, 3, '#e8f4fc'); continue; } fr(sx, ZEMIN - 1, 11, 9, '#fff'); fr(sx + 1, ZEMIN - 8, 9, 7, '#f4f8fc'); fr(sx + 2, ZEMIN - 14, 7, 6, '#fff'); fr(sx + 4, ZEMIN - 12, 1, 1, '#1b1b2a'); fr(sx + 6, ZEMIN - 12, 1, 1, '#1b1b2a'); fr(sx + 8, ZEMIN - 11, 3, 1, '#f89a2a'); fr(sx + 1, ZEMIN - 16, 9, 2, '#1b1b2a'); fr(sx + 3, ZEMIN - 19, 5, 3, '#1b1b2a'); }
            if (tip === 'penguen') for (let i = 0; i < 4; i++) { const px = bx + 8 + i * 16, z = (Math.floor(t * 4) + i) % 2 + (du && ds < 2 ? Math.round(Math.abs(Math.sin(ds * 9 + i)) * 12) : 0); fr(px, ZEMIN - 4 - z, 8, 12, '#1b1b2a'); fr(px + 2, ZEMIN - 1 - z, 4, 8, '#fff'); fr(px + 3, ZEMIN - 2 - z, 2, 1, '#f8b83a'); fr(px + 2, ZEMIN - 3 - z, 1, 1, '#fff'); fr(px + 5, ZEMIN - 3 - z, 1, 1, '#fff'); if (du && ds < 2) { fr(px - 2, ZEMIN - 6 - z, 2, 1, '#1b1b2a'); fr(px + 8, ZEMIN - 6 - z, 2, 1, '#1b1b2a'); } }
            if (tip === 'krater') { fr(bx, ZEMIN + 4, BOSLUK, 4, '#5a5a68'); for (let i = 0; i < 6; i++) fr(bx + 6 + i * 11, ZEMIN - 2 - (i % 3) * 2, 6, 2, '#b8b8c8'); }
            if (tip === 'ufo' && !(du && ds > 0.7)) { const kac = du ? ds * ds * 260 : 0, ux = bx + BOSLUK / 2 + Math.sin(t * 2) * 8 + kac * 0.4, uy = ZEMIN - 40 + Math.sin(t * 3) * 3 - kac; fr(ux - 14, uy, 28, 5, '#8a8ca0'); fr(ux - 7, uy - 5, 14, 5, '#7de0f8'); fr(ux - 2, uy - 3, 2, 2, '#5ac54f'); fr(ux + 1, uy - 3, 2, 2, '#5ac54f'); for (let i = 0; i < 4; i++) fr(ux - 11 + i * 7, uy + 2, 2, 1, Math.floor(t * 8 + i) % 2 ? '#f8d81c' : '#e84a3a'); }
            if (YENI_ENGEL[tip]) YENI_ENGEL[tip](bx, t, du, ds);
            if (tip === 'cember') { const cx = bx + BOSLUK / 2, cy = ZEMIN - 36, parla = du && ds < 1.5, a2 = parla ? ['#fff3a0', '#fff'] : A.id === 'gece' ? ['#ff6ad8', '#7de0f8'] : A.id === 'buzul' ? ['#bfe8ff', '#fff'] : ['#f8b83a', '#e84a3a'], kal = parla ? 4 : 3; for (let a = 0; a < 44; a++) { const r = a / 44 * Math.PI * 2, f = Math.floor(t * 12 + a) % 3; fr(cx + Math.cos(r) * 16 - 1, cy + Math.sin(r) * 21 - 1, kal, kal, f ? a2[0] : a2[1]); } fr(cx - 1, cy + 21, 2, ZEMIN + 8 - cy - 21, '#5a5c70'); }
        }
        rampa(bx + BOSLUK, true);
        // istasyon bayrağı + o okun puanı
        fr(x0 - 6, ZEMIN - 24, 1, 32, '#ddd'); fr(x0 - 5, ZEMIN - 24, 12, 9, son ? son.renk : '#f8d81c'); if (!G.tekrar) yazi(son ? son.v : String(k + 1), x0 + 1, ZEMIN - 19, 7, '#1d1940');
    }
    // v540 yeni engeller: bx = çukurun solu, du = iyi okla tepki verdi mi, ds = tepkiden beri saniye
    const RB = ['#e84a3a', '#3b82e8', '#5ac54f', '#f8d81c', '#ff6ad8', '#b45ae8', '#f89a2a'];
    const YENI_ENGEL = {
        heli(bx, t, du, ds) { // 🚁 çukurun üstünde helikopter; iyi okta konfeti atıp uçup gider
            if (du && ds > 1.6) return; const kac = du ? ds * ds * 120 : 0, hx = bx + BOSLUK / 2 + Math.sin(t * 1.6) * 6 + kac * 0.8, hy = ZEMIN - 46 + Math.sin(t * 2.4) * 3 - kac;
            fr(hx - 12, hy, 20, 8, '#e84a3a'); fr(hx - 12, hy, 20, 2, '#ff8a7a'); fr(hx + 2, hy + 1, 6, 4, '#7de0f8'); fr(hx - 26, hy + 2, 15, 2, '#e84a3a'); fr(hx - 28, hy - 1, 3, 6, '#e84a3a');
            fr(hx - 10, hy + 10, 18, 1, '#3a3a4a'); fr(hx - 7, hy + 8, 1, 2, '#3a3a4a'); fr(hx + 4, hy + 8, 1, 2, '#3a3a4a'); fr(hx - 3, hy - 2, 2, 2, '#3a3a4a');
            const rw = Math.abs(Math.cos(t * 30)) * 18 + 4; fr(hx - 2 - rw, hy - 3, rw * 2, 1, '#1b1b2a'); fr(hx - 28, hy - 1 + (Math.floor(t * 30) % 2) * 4, 3, 1, '#1b1b2a');
        },
        vinc(bx, t, du, ds) { // 🏗️ vinçte sallanan konteyner; iyi okta açılıp konfeti saçar
            const cx = bx + BOSLUK / 2, sal = Math.sin(t * 1.5) * 5; fr(cx - 40, 18, 90, 3, '#f8b83a'); for (let i = 0; i < 18; i++) fr(cx - 40 + i * 5, 21, 2, 2, '#c88a2a');
            if (!du) { fr(cx + sal * 0.5, 21, 1, ZEMIN - 51, '#3a3a4a'); const kx = cx - 13 + sal, ky = ZEMIN - 30; fr(kx, ky, 26, 14, '#3b82e8'); for (let i = 0; i < 6; i++) fr(kx + 2 + i * 4, ky + 1, 1, 12, '#2a62b8'); fr(kx, ky, 26, 1, '#7cb4f8'); }
            else { fr(cx, 21, 1, 14, '#3a3a4a'); fr(cx - 3, 35, 7, 3, '#8a8ca0'); fr(cx - 13, ZEMIN + 2, 26, 6, '#3b82e8'); fr(cx - 19, ZEMIN + 4, 6, 4, '#2a62b8'); fr(cx + 13, ZEMIN + 4, 6, 4, '#2a62b8'); }
        },
        kutuk(bx, t, du, ds) { // 🪵 kütük yığını; iyi okta yuvarlanıp dağılır
            const kut = (x, y) => { fr(x, y, 16, 7, '#7a4a20'); fr(x, y, 16, 1, '#9a6a30'); fr(x + 13, y, 3, 7, '#c8945a'); fr(x + 14, y + 2, 1, 3, '#8a5a2a'); };
            const L = [[6, 0], [22, 0], [38, 0], [54, 0], [14, -7], [30, -7], [46, -7], [22, -14], [38, -14]], r = du ? Math.min(1, ds / 0.9) : 0;
            L.forEach((p, i) => kut(bx + p[0] - 2 + (i % 2 ? 1 : -1) * r * (6 + i * 2), ZEMIN + 1 + p[1] * (1 - r) - Math.sin(r * Math.PI) * (10 + i)));
        },
        ayi(bx, t, du, ds) { // 🐻 çukurda el sallayan ayı; iyi okta parti şapkasıyla dans eder
            const dans = du && ds < 3, zip = dans ? Math.abs(Math.sin(ds * 10)) * 6 : 0, ax = bx + BOSLUK / 2 - 8, ay = ZEMIN - 14 - zip, kol = dans ? Math.sin(ds * 14) * 4 : Math.sin(t * 3) * 2;
            fr(ax, ay, 16, 18, '#7a4a2a'); fr(ax + 4, ay + 6, 8, 10, '#b07a4a'); fr(ax + 2, ay - 10, 12, 11, '#7a4a2a'); fr(ax + 1, ay - 12, 4, 4, '#7a4a2a'); fr(ax + 11, ay - 12, 4, 4, '#7a4a2a');
            fr(ax + 2, ay - 11, 2, 2, '#b07a4a'); fr(ax + 12, ay - 11, 2, 2, '#b07a4a'); fr(ax + 5, ay - 4, 6, 4, '#c8945a'); fr(ax + 7, ay - 4, 2, 1, '#1b1b2a'); fr(ax + 4, ay - 7, 2, 2, '#1b1b2a'); fr(ax + 10, ay - 7, 2, 2, '#1b1b2a');
            fr(ax - 4, ay + 2 - kol - (dans ? 6 : 0), 4, 9, '#7a4a2a'); fr(ax + 16, ay + 2 + kol - (dans ? 6 : 0), 4, 9, '#7a4a2a');
            if (dans) { fr(ax + 6, ay - 2, 4, 1, '#e84a3a'); fr(ax + 5, ay - 17, 6, 5, '#f8d81c'); fr(ax + 6, ay - 19, 4, 2, '#f8d81c'); fr(ax + 7, ay - 21, 2, 2, '#e84a3a'); }
        },
        nehir(bx, t, du, ds) { // 🐟 çukurda nehir, taşlar; balık zıplar (iyi okta yüksekten)
            fr(bx, ZEMIN + 2, BOSLUK, 36, '#1a7ab8'); for (let x = 0; x < BOSLUK; x += 5) fr(bx + x, ZEMIN + 2 + ((x / 5 + Math.floor(t * 6)) % 2), 3, 1, '#9ad8f8');
            [[10, '#8a8ca0'], [36, '#7a7c90'], [58, '#8a8ca0']].forEach((r) => { fr(bx + r[0], ZEMIN, 9, 5, r[1]); fr(bx + r[0] + 1, ZEMIN, 7, 1, '#b8bac8'); });
            const bq = du ? Math.min(1, ds / 1.2) : ((t * 0.5) % 1); if (du ? bq < 1 : bq < 0.25) { const q = du ? bq : bq / 0.25, fx = bx + 14 + q * 40, fy = ZEMIN + 2 - Math.sin(q * Math.PI) * (du ? 50 : 16); fr(fx, fy, 8, 4, '#f89a2a'); fr(fx - 3, fy - 1, 3, 6, '#f8b83a'); fr(fx + 6, fy + 1, 1, 1, '#1b1b2a'); }
        },
        dinozor(bx, t, du, ds) { // 🦖 çukurdan bakan T-rex; iyi okta şaşırıp zıplar
            const sas = du && ds < 2.2, zip = sas ? Math.abs(Math.sin(ds * 6)) * 10 : 0, dx = bx + BOSLUK / 2 - 14, dy = ZEMIN - 18 - zip, ag = sas ? 5 : Math.max(0, Math.sin(t * 2.2)) * 4;
            fr(dx + 6, dy + 8, 12, 22, '#5ac54f'); fr(dx + 9, dy + 12, 6, 16, '#a8e078'); fr(dx, dy - 2, 26, 9, '#5ac54f'); fr(dx + 16, dy + 7 + ag, 11, 4, '#5ac54f');
            for (let i = 0; i < 4; i++) { fr(dx + 18 + i * 2, dy + 7, 1, 2, '#fff'); fr(dx + 18 + i * 2, dy + 5 + ag, 1, 2, '#fff'); }
            fr(dx + 7, dy, 4, 3, '#fff'); fr(dx + 8 + (sas ? 0 : 1), dy + 1, 2, 2, '#1b1b2a'); fr(dx + 2, dy - 3, 20, 1, '#3a9a3a'); for (let i = 0; i < 4; i++) fr(dx + 3 + i * 5, dy - 5, 3, 2, '#3a9a3a'); fr(dx + 17, dy + 13, 4, 2, '#5ac54f');
            if (sas) { fr(dx + 4, dy - 18, 3, 8, '#f8d81c'); fr(dx + 4, dy - 8, 3, 3, '#f8d81c'); }
        },
        yumurta(bx, t, du, ds) { // 🥚 yuvada dev yumurtalar; iyi okta çatlar, yavrular çıkar
            fr(bx + 4, ZEMIN + 4, BOSLUK - 8, 5, '#c89a4a'); for (let i = 0; i < 14; i++) fr(bx + 5 + i * 4.6, ZEMIN + 3 + (i % 2), 4, 1, '#a07a3a');
            [[12, '#f4f1de'], [30, '#e8f0d0'], [48, '#f4e8d0']].forEach((e, i) => { const ex = bx + e[0];
                if (!du) { const sal = Math.round(Math.sin(t * 3 + i)); fr(ex + sal, ZEMIN - 12, 12, 16, e[1]); fr(ex + 2 + sal, ZEMIN - 15, 8, 3, e[1]); fr(ex + 3 + sal, ZEMIN - 9, 3, 3, '#5ac54f'); fr(ex + 7 + sal, ZEMIN - 3, 3, 2, '#5ac54f'); }
                else { fr(ex, ZEMIN - 2, 12, 6, e[1]); for (let k = 0; k < 4; k++) fr(ex + k * 3, ZEMIN - 3 - (k % 2) * 2, 2, 2, e[1]); const z = Math.abs(Math.sin(ds * 8 + i)) * 3; fr(ex + 3, ZEMIN - 10 - z, 7, 7, '#7cd86a'); fr(ex + 7, ZEMIN - 8 - z, 4, 3, '#7cd86a'); fr(ex + 5, ZEMIN - 9 - z, 1, 1, '#1b1b2a'); fr(ex + 9, ZEMIN - 6 - z, 2, 1, '#e84a3a'); }
            });
        },
        balon(bx, t, du, ds) { // 🎈 çukurun üstünde balon demeti; iyi okta patlar, birkaçı göğe kaçar
            for (let i = 0; i < 7; i++) { const lx = bx + 8 + i * 9, by0 = ZEMIN - 34 - (i % 3) * 8 + Math.sin(t * 2 + i) * 2;
                if (du) { if (i % 3) continue; const u = ds * 40; fr(lx, by0 - u, 7, 9, RB[i]); fr(lx + 1, by0 + 1 - u, 2, 2, 'rgba(255,255,255,.5)'); fr(lx + 3, by0 + 9 - u, 1, 6, '#ddd'); continue; }
                fr(lx + 3, by0 + 9, 1, ZEMIN - 3 - by0, 'rgba(230,230,240,.7)'); fr(lx, by0, 7, 9, RB[i]); fr(lx + 1, by0 + 1, 2, 2, 'rgba(255,255,255,.5)'); fr(lx + 3, by0 + 9, 1, 1, RB[i]); }
        },
        palyaco(bx, t, du, ds) { // 🤡 kutudan fırlayan palyaço (iyi okta), yayda sallanır
            const kx = bx + BOSLUK / 2 - 9; fr(kx, ZEMIN - 6, 18, 14, '#b45ae8'); fr(kx, ZEMIN - 6, 18, 2, '#d88af8'); fr(kx + 7, ZEMIN - 1, 4, 4, '#f8d81c');
            if (du && ds < 3.5) { const y2 = Math.min(1, ds / 0.25), sal = Math.sin(ds * 12) * 4 * Math.max(0, 1 - ds / 2.5), top = ZEMIN - 6 - 30 * y2;
                for (let y = top + 10; y < ZEMIN - 6; y += 3) fr(kx + 6 + Math.sin(y) * 2 + sal * ((ZEMIN - 6 - y) / 30), y, 6, 1, '#c8ccd8');
                const hx = kx + 3 + sal; fr(hx, top - 2, 12, 12, '#f4e0d0'); fr(hx - 2, top - 3, 4, 6, '#e84a3a'); fr(hx + 10, top - 3, 4, 6, '#3b82e8'); fr(hx + 5, top + 4, 3, 3, '#e84a3a'); fr(hx + 3, top + 1, 2, 2, '#1b1b2a'); fr(hx + 8, top + 1, 2, 2, '#1b1b2a'); fr(hx + 3, top + 8, 7, 1, '#e84a3a'); fr(hx + 2, top - 8, 9, 6, '#f8d81c'); fr(hx + 5, top - 11, 3, 3, '#e84a3a'); fr(kx - 6, ZEMIN - 10, 7, 2, '#9a3ac8');
            } else { fr(kx - 1, ZEMIN - 8, 20, 3, '#9a3ac8'); if (Math.floor(t * 6) % 7 === 0) fr(kx, ZEMIN - 10, 18, 2, '#9a3ac8'); }
        }
    };
    function kopekbaligiCiz(x, y, ters, q, t) { // 18×9 piksel; ters = suyla ıslanıp ters döndü (iyi ok)
        const X = G.x; X.save(); X.translate(Math.round(x + 9), Math.round(y)); X.rotate((ters ? Math.PI : 0) + (q - 0.5) * 1.1);
        const f = (a, b, w, h, c) => { X.fillStyle = c; X.fillRect(a - 9, b - 4, w, h); };
        f(2, 2, 15, 6, '#6a7890'); f(3, 6, 12, 2, '#e8ecf4'); f(8, -1, 3, 3, '#6a7890'); f(9, -3, 2, 2, '#6a7890'); f(-2, 0, 4, 3, '#6a7890'); f(-3, 5, 4, 3, '#6a7890');
        f(13, 3, 1, 1, ters ? '#1b1b2a' : '#fff'); if (!ters) { f(15, 6, 3, 2, '#c8283a'); for (let i = 0; i < 3; i++) f(14 + i, 5, 1, 1, '#fff'); } else { f(12, 2, 3, 1, '#1b1b2a'); }
        X.restore();
    }
    /* ---------------- parçacık + patlama */
    function parca(o) { const l = o.l || 0.6; G.parc.push(Object.assign({ s: 2, g: 120, tip: 'n' }, o, { l, l0: l })); if (G.parc.length > 700) G.parc.splice(0, G.parc.length - 700); }
    const kivilcim = (x, y, n, renk, hiz) => { for (let i = 0; i < n; i++) parca({ x, y, vx: (Math.random() - 0.5) * hiz, vy: -Math.random() * hiz, l: 0.6 + Math.random() * 0.5, renk: renk[i % renk.length] }); };
    const ATES_R = ['#ffffff', '#fff3a0', '#f8d81c', '#f89a2a', '#e84a3a', '#8a2a1a', '#3a2020'];
    function parcaCiz(dts) {
        const X = G.x;
        G.parc = G.parc.filter((p) => {
            p.l -= dts; if (p.l <= 0) return false; p.vy += p.g * dts; p.x += p.vx * dts; p.y += p.vy * dts;
            if (p.tip === 'parca' && p.y > ZEMIN + 6 && p.vy > 0) { p.y = ZEMIN + 6; p.vy *= -0.35; p.vx *= 0.6; }
            const f = 1 - p.l / p.l0, sx = p.x - G.kam;
            if (p.tip === 'ates') { const s = Math.max(1, p.s * (1 - f * 0.5)); fr(sx - s / 2, p.y - s / 2, s, s, ATES_R[Math.min(ATES_R.length - 1, Math.floor(f * ATES_R.length))]); }
            else if (p.tip === 'duman') { const s = p.s + (p.buyu || 0) * f; X.globalAlpha = (1 - f) * 0.55; fr(sx - s / 2, p.y - s / 2, s, s, p.renk); X.globalAlpha = 1; }
            else if (p.tip === 'kalp') { X.globalAlpha = Math.min(1, (1 - f) * 1.6); [[0, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2], [1, 2], [2, 2], [1, 3]].forEach((q) => fr(sx + q[0], p.y + q[1], 1, 1, p.renk)); X.globalAlpha = 1; }
            else fr(sx, p.y, p.s, p.s, p.renk);
            return true;
        });
    }
    function patlat(x, y, b, parcaRenk) {
        G.flas = Math.max(G.flas || 0, b > 1 ? 0.8 : 0.5); G.sars = Math.max(G.sars, 4 + b * 3); G.halka.push({ x, y, r: b > 1 ? 62 : 40, yas: 0 }); G.patlama = (G.patlama || 0) + 1;
        for (let i = 0; i < 22 * b; i++) { const a = Math.random() * Math.PI * 2, v = 25 + Math.random() * 70 * b; parca({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7 - 25, l: 0.45 + Math.random() * 0.5, s: 3 + Math.random() * 3, g: -30, tip: 'ates' }); }
        for (let i = 0; i < 8 * b; i++) parca({ x: x + (Math.random() - 0.5) * 22, y: y - 4, vx: (Math.random() - 0.5) * 30, vy: -12 - Math.random() * 24, l: 1.4 + Math.random(), s: 4, buyu: 11, g: -6, tip: 'duman', renk: '#3a3640' });
        (parcaRenk || []).forEach((r) => { for (let i = 0; i < 3 * b; i++) parca({ x, y: y - 4, vx: (Math.random() - 0.5) * 180, vy: -60 - Math.random() * 110, l: 1.2 + Math.random() * 0.6, s: 2 + Math.floor(Math.random() * 2), g: 260, tip: 'parca', renk: r }); });
        SES.patla(b);
    }
    // iyi okta engelin tepkisi (sürücü üstünden geçerken arkasında olur)
    function engelTepki(k, b) {
        const tip = engelTip(k), cx = IST(k) + RAMPA + BOSLUK / 2; G.durum[k] = { tip, t: G.saat };
        if (ATESLI[tip]) { patlat(cx, ZEMIN - 4, b, PARCA_RENK[tip]); if (b > 1) { sonra(() => { if (G) patlat(cx - 22, ZEMIN, 1, PARCA_RENK[tip]); }, 170); sonra(() => { if (G) patlat(cx + 24, ZEMIN - 2, 1, PARCA_RENK[tip]); }, 330); } }
        else if (tip === 'ates' || tip === 'lav') { for (let i = 0; i < 26 * b; i++) parca({ x: cx - 34 + Math.random() * 68, y: ZEMIN, vx: (Math.random() - 0.5) * 30, vy: -90 - Math.random() * 90 * b, l: 0.5 + Math.random() * 0.5, s: 3 + Math.random() * 2, g: 40, tip: 'ates' }); G.flas = Math.max(G.flas, 0.35); G.sars = Math.max(G.sars, 3 * b); SES.vus(); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'cember') { kivilcim(cx, ZEMIN - 36, 30 * b, ['#fff3a0', '#f8d81c', '#f89a2a', '#fff'], 170); G.flas = Math.max(G.flas, 0.3); SES.cin(); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'buz' || tip === 'kardan') { for (let i = 0; i < 28 * b; i++) parca({ x: cx - 30 + Math.random() * 60, y: ZEMIN - 6, vx: (Math.random() - 0.5) * 160, vy: -50 - Math.random() * 120, l: 1 + Math.random() * 0.6, s: 2 + Math.floor(Math.random() * 2), g: 240, tip: 'parca', renk: i % 2 ? '#bfe8ff' : '#fff' }); G.sars = Math.max(G.sars, 3); SES.cin(); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'penguen') { kivilcim(cx, ZEMIN - 20, 40, ['#e84a3a', '#3b82e8', '#5ac54f', '#f8d81c', '#fff'], 140); [880, 990].forEach((f, i) => ton(f, 0.08, i * 0.1, 'square', 0.04)); }
        else if (tip === 'yanardag') { patlat(cx, ZEMIN - 30, b, null); for (let i = 0; i < 40 * b; i++) parca({ x: cx + (Math.random() - 0.5) * 10, y: ZEMIN - 30, vx: (Math.random() - 0.5) * 120, vy: -120 - Math.random() * 120 * b, l: 0.8 + Math.random() * 0.6, s: 3 + Math.random() * 2, g: 160, tip: 'ates' }); }
        else if (tip === 'kopekbaligi') { for (let i = 0; i < 30 * b; i++) parca({ x: cx + (Math.random() - 0.5) * 40, y: ZEMIN, vx: (Math.random() - 0.5) * 140, vy: -70 - Math.random() * 110, l: 1 + Math.random() * 0.5, s: 2 + Math.floor(Math.random() * 2), g: 240, tip: 'parca', renk: i % 3 ? '#bfe8ff' : '#fff' }); G.sars = Math.max(G.sars, 3); gurultu(0.6, 0.3, 1800); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'krater') { patlat(cx, ZEMIN, 1, ['#9a9aa8', '#b8b8c8']); }
        else if (tip === 'heli') { kivilcim(cx, ZEMIN - 46, 34, RB.concat(['#fff']), 150); [523, 659, 784].forEach((f, i) => ton(f, 0.1, i * 0.08, 'square', 0.04)); gurultu(0.8, 0.12, 400); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'vinc') { patlat(cx, ZEMIN - 24, b, ['#3b82e8', '#e84a3a', '#f8d81c', '#5ac54f']); kivilcim(cx, ZEMIN - 24, 30, ['#ff6ad8', '#f8d81c', '#7de0f8', '#fff'], 160); }
        else if (tip === 'kutuk') { for (let i = 0; i < 20 * b; i++) parca({ x: cx + (Math.random() - 0.5) * 50, y: ZEMIN - 6, vx: (Math.random() - 0.5) * 140, vy: -50 - Math.random() * 90, l: 1 + Math.random() * 0.5, s: 2, g: 240, tip: 'parca', renk: i % 2 ? '#9a6a30' : '#c8945a' }); toz(cx, 10); G.sars = Math.max(G.sars, 4); ton(110, 0.2, 0, 'square', 0.08); ton(90, 0.2, 0.12, 'square', 0.08); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'ayi') { kivilcim(cx, ZEMIN - 30, 36, RB.concat(['#fff']), 150); [392, 494, 587, 784].forEach((f, i) => ton(f, 0.12, i * 0.12, 'square', 0.04)); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'nehir') { for (let i = 0; i < 30 * b; i++) parca({ x: cx + (Math.random() - 0.5) * 40, y: ZEMIN, vx: (Math.random() - 0.5) * 140, vy: -70 - Math.random() * 110, l: 1 + Math.random() * 0.5, s: 2 + Math.floor(Math.random() * 2), g: 240, tip: 'parca', renk: i % 3 ? '#9ad8f8' : '#fff' }); gurultu(0.6, 0.3, 1800); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'dinozor') { gurultu(0.9, 0.3, 220); ton(80, 0.6, 0, 'sawtooth', 0.08); G.sars = Math.max(G.sars, 6); kivilcim(cx, ZEMIN - 20, 20, ['#5ac54f', '#a8e078', '#f8d81c'], 120); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'yumurta') { for (let i = 0; i < 24 * b; i++) parca({ x: cx + (Math.random() - 0.5) * 40, y: ZEMIN - 8, vx: (Math.random() - 0.5) * 120, vy: -40 - Math.random() * 80, l: 1 + Math.random() * 0.4, s: 2, g: 240, tip: 'parca', renk: i % 2 ? '#f4f1de' : '#e8f0d0' }); [1318, 1568, 1760].forEach((f, i) => ton(f, 0.06, 0.25 + i * 0.1, 'square', 0.04)); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'balon') { for (let i = 0; i < 6; i++) sonra(() => { if (!G) return; ton(1100 + i * 90, 0.04, 0, 'square', 0.06); gurultu(0.08, 0.2, 3000); kivilcim(cx - 26 + i * 9, ZEMIN - 34 - (i % 3) * 8, 12, [RB[i], '#fff'], 100); }, i * 70); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'palyaco') { ton(200, 0.3, 0, 'sine', 0.08); ton(400, 0.25, 0.08, 'sine', 0.06); kivilcim(cx, ZEMIN - 40, 30, RB.concat(['#fff']), 140); G.patlama = (G.patlama || 0) + 1; }
        else if (tip === 'ufo') { ton(400, 0.6, 0, 'sine', 0.06); sonra(() => { if (!G) return; patlat(cx + 60, ZEMIN - 140, b, ['#8a8ca0', '#7de0f8', '#5ac54f']); kivilcim(cx + 60, ZEMIN - 140, 30, ['#f8d81c', '#5ac54f', '#7de0f8'], 150); }, 650); }
    }
    function havaiFisek(n, gec) { for (let i = 0; i < n; i++) sonra(() => { if (!G) return; const x = G.kam + 40 + Math.random() * (G.W - 80), y = 25 + Math.random() * 45; kivilcim(x, y, 22, [['#f8d81c', '#fff'], ['#e84a3a', '#f8b83a'], ['#7de0f8', '#fff'], ['#5ac54f', '#f8d81c'], ['#e85ab4', '#fff']][i % 5], 110); SES.fisek(); }, (gec || 0) + i * 200); }
    // dünya koordinatı: motor resmindeki bir noktanın (ix, iy) sahnedeki yeri
    function dunya(ix, iy) { const lx = (-24 + ix * 2) * (G.sx || 1), ly = -48 + iy * 2, c = Math.cos(G.aci), s = Math.sin(G.aci); return [G.mx + 12 + lx * c - ly * s, G.my - 11 + lx * s + ly * c]; }
    // 🦖 v555 kovalayan: ekranın solundan, yaklaştıkça içeri girer (q 0 → 1)
    const TREX = ['...........ggggggg..', '..........ggggggggg.', '..........ggkgggggg.', '..........ggggggggg.', '..........gggggrrrr.', '..........ggggw.w.w.', '.........ggggg......', 'g.......gggggg......', 'gg....gggggggg.g....', '.ggggggggggddggg....', '..gggggggggddg......', '...ggggggggddg......', '....gggg..ggg.......'];
    const TREX_AC = ['...........ggggggg..', '..........ggggggggg.', '..........ggkgggggg.', '..........ggggggggg.', '..........ggggw.w.w.', '..........ggggrrrrr.', '..........gggggw.w..', 'g.......gggggg......', 'gg....gggggggg.g....', '.ggggggggggddggg....', '..gggggggggddg......', '...ggggggggddg......', '....gggg..ggg.......'];
    function kacCiz(t, now) {
        const k = G.kacG; if (!k) return; k.q += (k.h - k.q) * 0.05; if (k.q < 0.02 && k.h < 0.02) return;
        const X = G.x, q = k.q, sal = Math.sin(t * 10), yak = q > 0.75;
        const x0 = Math.round(-70 + q * 92), yer = ZEMIN + 8;
        if (k.tip === 'trex') {
            const ac = yak && Math.floor(t * 4) % 2 === 0, m = ac ? TREX_AC : TREX, kx = 3;
            spr(X, m, { g: '#3f9a3a', k: '#111', r: '#c0303a', w: '#fff', d: '#8fd46a' }, x0, yer - 13 * kx - 12 + Math.round(Math.abs(sal) * 2), kx);
            const ad = Math.floor(t * 8) % 2; fr(x0 + 13 * kx - 6 + ad * 6, yer - 12, 6, 12, '#3f9a3a'); fr(x0 + 22 * kx / 2 + 6 - ad * 6, yer - 12, 6, 12, '#2f7a2a');
        } else if (k.tip === 'tir') {
            const y = yer - 40 + Math.round(Math.abs(sal)); fr(x0 - 20, y, 62, 30, '#d8dae8'); fr(x0 - 20, y, 62, 3, '#fff'); fr(x0 - 14, y + 8, 50, 6, '#e84a3a');
            fr(x0 + 44, y + 6, 26, 24, '#e84a3a'); fr(x0 + 56, y + 9, 11, 9, '#7de0f8'); fr(x0 + 66, y + 22, 5, 5, Math.floor(t * 6) % 2 ? '#fff3a0' : '#f8d81c');
            [x0 - 12, x0 + 20, x0 + 54].forEach((wx) => { fr(wx, yer - 10, 12, 10, '#1b1b2a'); fr(wx + 4, yer - 7, 4, 4, '#8a8ca0'); });
            if (Math.random() < 0.4) parca({ x: G.kam + x0 + 48, y: y - 2, vx: -10, vy: -26, l: 0.6, s: 3, buyu: 5, g: -10, tip: 'duman', renk: '#6a6878' });
        } else if (k.tip === 'lav' || k.tip === 'cig') {
            const lav = k.tip === 'lav', uc = x0 + 66;
            for (let x = 0; x < uc; x += 3) { const h = 34 + Math.sin(x * 0.12 + t * 5) * 6 + (uc - x < 24 ? -(24 - (uc - x)) * 1.2 : 0); fr(x, yer - h, 3, h, lav ? (x % 9 ? '#e8561c' : '#f8a02a') : (x % 9 ? '#eef6fc' : '#cfe4f4')); fr(x, yer - h, 3, 2, lav ? '#f8d81c' : '#fff'); }
            if (Math.random() < 0.5) parca(lav ? { x: G.kam + uc - 6, y: yer - 36, vx: 20 + Math.random() * 30, vy: -60, l: 0.6, s: 2, g: 200, tip: 'ates' } : { x: G.kam + uc - 4, y: yer - 30, vx: 30, vy: -40, l: 0.7, s: 3, g: 160, renk: '#fff' });
        } else if (k.tip === 'ufo') {
            const ux = x0 + 30, uy = 52 + Math.round(sal * 4); X.globalAlpha = 0.25; for (let j = 0; j < yer - uy - 8; j += 2) fr(ux - 8 - j * 0.35, uy + 8 + j, 16 + j * 0.7, 2, '#7cff6b'); X.globalAlpha = 1;
            fr(ux - 22, uy, 44, 7, '#8a8ca0'); fr(ux - 26, uy + 3, 52, 4, '#6a6c80'); fr(ux - 10, uy - 8, 20, 9, '#7de0f8'); for (let i = 0; i < 5; i++) fr(ux - 20 + i * 10, uy + 4, 3, 2, Math.floor(t * 6 + i) % 2 ? '#f8d81c' : '#e84a3a');
        }
        if (yak && Math.floor(now / 300) % 2) yazi(k.tip === 'trex' ? 'ROAAAR!' : k.tip === 'tir' ? 'DIIIT!' : k.tip === 'ufo' ? 'BİİİP!' : 'VUUUŞ!', Math.max(40, x0 + 40), 34, 12, '#ff6a5a');
    }
    function cizim(now) {
        if (!G || !G.cv.isConnected) { if (G) cancelAnimationFrame(G.raf); G = null; return; }
        G.raf = requestAnimationFrame(cizim);
        if (document.hidden) { G.son = now; return; }
        // sanal saat: X ve 10'da havada ağır çekim (G.hiz < 1) + yakınlaşma
        const dtR = Math.min(50, now - (G.son || now)); G.son = now;
        G.hiz += ((G.hedefHiz || 1) - G.hiz) * 0.14; G.zoom += ((G.hedefZoom || 1) - G.zoom) * 0.1; G.saat += dtR * G.hiz * _hz;
        const t = now / 1000, dts = dtR * G.hiz * _hz / 1000; adim(G.saat, now);
        if (G.final) { finalCiz(t, dts, now); return; }
        if (G.mega) { megaCiz(t, dts, now); return; }
        const ucus = !!(G.ak && G.ak.faz === 'ucus'), sus = G.sus ? Object.assign({}, G.sus, { t, ucus }) : { t, ucus }; if (ucus && G.ak.h.kanat) sus.kanat = true; if (ucus && G.ak.h.poz === 'okcu') sus.okcu = true;
        const W = G.W; G.kam += (Math.max(0, G.mx - W * 0.3) - G.kam) * 0.12; G.cosku = Math.max(0, G.cosku - 0.005);
        const X = G.x; X.save(); if (G.sars > 0) { X.translate(Math.round((Math.random() - 0.5) * G.sars), Math.round((Math.random() - 0.5) * G.sars)); G.sars *= 0.86; if (G.sars < 0.5) G.sars = 0; }
        if (G.tekrar) { X.translate(W, 0); X.scale(-1, 1); } // 📺 karşı açı
        if (G.zoom > 1.01) { const cx = Math.max(0, Math.min(W, G.mx + 12 - G.kam)), cy = Math.max(0, Math.min(H, G.my - 45)); X.translate(cx, cy); X.scale(G.zoom, G.zoom); X.translate(-cx, -cy); }
        arka(t); for (let k = 0; k < 3; k++) engel(k, t);
        { const bx = IST(2) + RAMPA * 2 + BOSLUK + 70 - G.kam; for (let y = 138; y < ZEMIN + 8; y += 4) for (let x = 0; x < 8; x += 4) fr(bx + x + ((y / 4) % 2) * 4 - 4, y, 4, 4, ((x + y) / 4) % 2 ? '#fff' : '#111'); }
        if (G.megaR && !G.tekrar && MEGA_X - G.kam < W + 10) megaRampaCiz(MEGA_X - G.kam, G.megaR, G.megaH || 12, t);
        if (G.hava) havaArka(t);
        // şok halkaları
        G.halka = G.halka.filter((h) => { h.yas += dts; const q = h.yas / 0.45; if (q >= 1) return false; const r = h.r * yumus(q); X.globalAlpha = 1 - q; for (let a = 0; a < 36; a++) { const ra = a / 36 * Math.PI * 2; fr(h.x - G.kam + Math.cos(ra) * r - 1, h.y + Math.sin(ra) * r * 0.55 - 1, 2, 2, q < 0.4 ? '#fff3a0' : '#f89a2a'); } X.globalAlpha = 1; return true; });
        // hayalet iz (takla, burgu, yüksek atlayış)
        if (!(G.ak && G.ak.faz === 'ucus') && G.iz.length) G.iz.pop();
        for (let i = G.iz.length - 1; i >= 2; i -= 2) { const z = G.iz[i]; motorCiz(X, z.mx - G.kam, z.my, z.aci, z.sx, z.P, G.renk, 0.1 + 0.25 * (1 - i / 10), null, sus); }
        const mx = G.mx - G.kam, my = G.my + (G.bekle ? Math.round(Math.sin(t * 18)) * 0.5 : 0) + (G.yay || 0) * 2; G.yay = (G.yay || 0) * 0.85;
        fr(mx - 10, ZEMIN + 7, 44, 2, 'rgba(0,0,0,.3)');
        // hız çizgileri: yüksek puanda yaklaşırken
        if (G.ak && G.ak.faz === 'yaklas' && G.ak.h.boy >= 46) for (let i = 0; i < 7; i++) { const ly = my - 34 + ((i * 13 + Math.floor(t * 60)) % 40), lx = mx - 30 - ((i * 37 + Math.floor(t * 900)) % 60); fr(lx, ly, 14 + (i % 3) * 6, 1, 'rgba(255,255,255,.55)'); }
        motorCiz(X, mx, my, G.aci, G.sx, G.P, G.renk, null, G.mx / 3, sus);
        if (G.ad && !G.yazi && G.zoom < 1.05 && !G.tekrar) { const w = Math.max(30, G.ad.length * 6 + 10); X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(Math.round(mx + 12 - w / 2), Math.round(my - 66), w, 11); yazi(G.ad, mx + 12, my - 60, 8, G.renk); }
        // motordan ayrı sürücü (kaza / mindere uçtu / motor kaçtı)
        const a = G.ak;
        if (a && a.sx != null) {
            if (a.h.kaza === 'saman') { fr(a.rx + 30 - G.kam, ZEMIN - 4, 22, 12, '#e0c060'); fr(a.rx + 30 - G.kam, ZEMIN - 4, 22, 2, '#f8e8a0'); for (let i = 0; i < 4; i++) fr(a.rx + 32 + i * 5 - G.kam, ZEMIN - 2, 1, 9, '#c8a040'); }
            const P = a.sPoz === 'kosu' ? kosuPoz(t) : pozCanli(a.sPoz || 'havada', t);
            surucuTek(X, a.sx - G.kam, a.sy, P, G.renk, a.sAci || 0, sus);
            if (a.isli) { fr(a.sx - G.kam - 1, a.sy - 33, 2, 1, '#1b1b2a'); fr(a.sx - G.kam + 2, a.sy - 31, 2, 1, '#1b1b2a'); } // kaskta is
            if (a.sPoz === 'dur') for (let i = 0; i < 3; i++) fr(a.sx - G.kam + 6 + Math.cos(t * 8 + i * 2) * 8, a.sy - 46 + Math.sin(t * 8 + i * 2) * 2, 2, 2, '#fff');
        }
        if (G.ak && G.ak.faz === 'yaklas' && Math.random() < 0.6) parca({ x: G.mx - 4, y: ZEMIN + 4, vx: -24, vy: -8, l: 0.4, renk: ARENA[G.arena].kar ? '#fff' : (G.sus && G.sus.arac === 'jetski') ? '#bfe8ff' : '#d8c8a8' });
        parcaCiz(dts);
        if (G.hava) havaOn(t);
        X.restore();
        if (!G.tekrar) kacCiz(t, now);
        if (G.flas > 0.02) { X.fillStyle = 'rgba(255,244,214,' + G.flas.toFixed(3) + ')'; X.fillRect(0, 0, W, H); G.flas *= 0.86; } else G.flas = 0;
        if (G.hiz < 0.8 || G.tekrar) { X.fillStyle = 'rgba(0,0,0,.35)'; X.fillRect(0, 0, W, 10); X.fillRect(0, H - 10, W, 10); }
        if (G.tekrar) { // TV tekrar görünümü: tarama çizgileri + köşede kırmızı nokta
            X.fillStyle = 'rgba(0,0,0,.10)'; for (let y = 10; y < H - 10; y += 3) X.fillRect(0, y, W, 1);
            X.fillStyle = 'rgba(10,8,22,.75)'; X.fillRect(6, H - 32, 74, 15); if (Math.floor(now / 400) % 2) { X.fillStyle = '#e84a3a'; X.fillRect(11, H - 28, 7, 7); }
            yazi('TEKRAR', 50, H - 24, 9, '#fff');
        }
        if (G.yazi) { const q = (now - G.yazi.t) * _hz / 1500; if (q < 1) { const s = q < 0.12 ? 1.3 - q * 2.5 : 1; yazi(G.yazi.m, W / 2, 40, Math.round(17 * s), G.yazi.renk); if (G.yazi.alt) yazi(G.yazi.alt, W / 2, 58, 9, '#fff'); } else G.yazi = null; }
        if (G.tribun) { const q = (now - G.tribun) / 1600; if (q < 1 && Math.floor(q * 8) % 2 === 0) { X.fillStyle = 'rgba(10,8,22,.7)'; X.fillRect(W / 2 - 96, 66, 192, 18); yazi(G.tribunYazi || '🙌 SIRADAKİLER: OOOO!', W / 2, 75, 10, '#7cff6b'); } }
        if (G.bant) { const q = (now - G.bant.t) * _hz / G.bant.sure; if (q < 1) { X.fillStyle = 'rgba(10,8,22,.82)'; X.fillRect(W / 2 - 120, 60, 240, 40); yazi(G.bant.m, W / 2, 74, 12, G.bant.renk || '#f8d81c'); if (G.bant.alt) yazi(G.bant.alt, W / 2, 90, 8, '#c6e4f8'); } else G.bant = null; }
        if (G.kareIste) { const b = G.kareIste; G.kareIste = null; kareAl(b); }
    }
    // ---------------- atlayış durum makinesi (sn = sanal saat ms, gercek = performance.now())
    function egzoz(renk, n) { const ar = G.sus && G.sus.arac; if (!renk && ar === 'bmx') return; // 🚲 motoru yok
        if (!renk && (ar === 'jetski' || ar === 'uzay')) { for (let i = 0; i < (n || 1); i++) { const e = dunya(ar === 'uzay' ? 6 : 2, 27); parca(ar === 'uzay' ? { x: e[0], y: e[1], vx: -20, vy: 10 + Math.random() * 10, l: 0.3, s: 2, g: 0, renk: Math.random() < 0.5 ? '#7de0f8' : '#7cff6b' } : { x: e[0], y: e[1], vx: -40 - Math.random() * 30, vy: -20 - Math.random() * 30, l: 0.5, s: 2, g: 200, renk: Math.random() < 0.5 ? '#bfe8ff' : '#fff' }); } return; }
        for (let i = 0; i < (n || 1); i++) { const e = dunya(1, 22.5); parca({ x: e[0], y: e[1], vx: -30 - Math.random() * 20, vy: -6 - Math.random() * 8, l: 0.5 + Math.random() * 0.3, s: 2, buyu: 5, g: -10, tip: 'duman', renk: renk || '#8a8698' }); if (G.sus && G.sus.egzoz && !renk) parca({ x: e[0], y: e[1], vx: -40 - Math.random() * 20, vy: (Math.random() - 0.5) * 10, l: 0.25 + Math.random() * 0.15, s: 3, g: -20, tip: 'ates' }); } }
    const GOKKUSAGI = ['#e84a3a', '#f89a2a', '#f8d81c', '#5ac54f', '#3b82e8', '#b45ae8'];
    function toz(x, n) { for (let i = 0; i < n; i++) parca({ x: x + (Math.random() - 0.5) * 20, y: ZEMIN + 4, vx: (Math.random() - 0.5) * 70, vy: -10 - Math.random() * 20, l: 0.6 + Math.random() * 0.4, s: 3, buyu: 6, g: 20, tip: 'duman', renk: ARENA[G.arena].kar ? '#ffffff' : '#c8b088' }); }
    function adim(sn, gercek) {
        const a = G.ak, tt = gercek / 1000;
        if (!a) { kutlamaAdim(sn, tt); return; }
        const dt = (sn - a.t) / 1000, h = a.h, ay = ARENA[G.arena].ay;
        G.sx = 1;
        if (a.faz === 'yaklas') {
            const sure = 0.5, q = Math.min(1, dt / sure), hedef = h.kaza === 'saman' ? a.rx - 6 : h.kaza ? a.rx - 26 : a.rx;
            G.mx = a.xBas + (hedef - a.xBas) * q; G.my = ZEMIN; G.aci = h.boy >= 46 ? -0.08 * Math.sin(q * Math.PI) : 0; G.P = pozKar(POZ.sur, POZ.hucum, yumus(q * 1.5));
            if (Math.random() < 0.5) egzoz();
            if (q >= 1) { a.t = sn; if (h.kaza) { a.faz = 'kaza'; if (h.kaza === 'saman') { SES.kaza(); G.sars = 8; } } else a.faz = 'rampa'; }
            return;
        }
        if (a.faz === 'rampa') {
            const q = Math.min(1, dt / 0.22); G.mx = a.rx + RAMPA * q; G.my = ZEMIN - 16 * q; G.aci = -0.45 * q; G.P = pozKar(POZ.hucum, POZ.cok, yumus(q));
            if (q >= 1) { const dusuk = ay || (G.sus && G.sus.arac === 'uzay'); a.t = sn; a.faz = 'ucus'; a.ux = G.mx; a.uy = G.my; a.D = BOSLUK * h.mesafe + (h.mesafe >= 1 ? 6 : 0); a.T = (0.8 + h.boy / 120) * (dusuk ? 1.35 : 1); a.boy = h.boy * (dusuk ? 1.25 : 1); ton(220, 0.15, 0, 'triangle'); if (!(G.sus && G.sus.arac === 'bmx')) egzoz('#5a5668', 4); }
            return;
        }
        if (a.faz === 'ucus') {
            const q = Math.min(1, dt / a.T); G.mx = a.ux + a.D * q; G.my = a.uy - a.boy * 4 * q * (1 - q) + (h.minder ? 30 * q * q : 0);
            const tr = h.poz || 'ayakta', Pt = pozCanli(tr, tt);
            G.P = (h.ayril && q > 0.42) ? null : q < 0.2 ? pozKar(POZ.cok, Pt, yumus(q / 0.2)) : q < 0.78 ? Pt : pozKar(Pt, POZ.cok, yumus((q - 0.78) / 0.22));
            const p0 = Math.min(1, Math.max(0, (q - 0.08) / 0.8));
            G.aci = h.takla ? -Math.PI * 2 * h.takla * yumus(p0) : (h.egim || 0) * Math.sin(q * Math.PI) - 0.45 * (1 - q) + 0.22 * q * (h.sallan || h.takil ? 2 : 1) + (h.sert ? 0.3 * q : 0);
            if (h.burgu) G.sx = Math.cos(Math.PI * 2 * h.burgu * yumus(Math.min(1, Math.max(0, (q - 0.12) / 0.7))));
            if (h.yanyat) { G.sx = 1 - 0.6 * Math.sin(Math.PI * q); G.aci += 0.35 * Math.sin(Math.PI * q); }
            if (G.hava === 'ruzgar') { G.aci += Math.sin(dt * 9) * 0.08; G.my += Math.sin(dt * 7) * 2.5; } // 🌬️ rüzgârda sallanır
            if (G.tekrar) { G.hedefHiz = 0.42; G.hedefZoom = 1.75; } // 📺 tekrar: baştan sona ağır çekim, yakın plan
            else if (h.yavas) { const orta = q > 0.3 && q < 0.66; G.hedefHiz = orta ? 0.3 : 1; G.hedefZoom = orta ? 1.4 : 1; }
            if (a.kare && !a.cekildi && q > (h.takla ? 0.5 : 0.42)) { a.cekildi = true; G.kareIste = a.kare; } // 🖼️ günün karesi
            if (h.takla || h.burgu || h.boy >= 46) { G.iz.unshift({ mx: G.mx, my: G.my, aci: G.aci, sx: G.sx, P: G.P }); if (G.iz.length > 10) G.iz.length = 10; }
            if ((G.sus && G.sus.gokkusagi) || h.iz === 'gokkusagi') GOKKUSAGI.forEach((c, j) => { const e = dunya(2, 21 + j * 0.9); parca({ x: e[0], y: e[1], vx: -6, vy: 0, l: 0.55, s: 2, g: 0, renk: c }); });
            // 🎓 imza izleri: kalp, şimşek
            if (h.iz === 'kalp' && Math.random() < 0.35) { const e = dunya(2, 21); parca({ x: e[0], y: e[1], vx: -12 + (Math.random() - 0.5) * 10, vy: -10, l: 0.9, s: 3, g: -10, tip: 'kalp', renk: Math.random() < 0.5 ? '#ff6ad8' : '#e84a3a' }); }
            if (h.iz === 'simsek') { if (Math.random() < 0.6) { const e = dunya(2, 21); parca({ x: e[0], y: e[1], vx: -30, vy: (Math.random() - 0.5) * 40, l: 0.35, s: 2, g: 0, renk: Math.random() < 0.5 ? '#f8d81c' : '#fff' }); } if (q > 0.5 && !a.sim) { a.sim = 1; G.flas = Math.max(G.flas, 0.45); gurultu(0.5, 0.18, 300); } }
            if (!a.kbt && engelTip(a.k) === 'kopekbaligi' && q > 0.28 && !h.minder) { a.kbt = 1; G.kb = { k: a.k, t: G.saat, iyi: !!h.patla }; if (!h.patla) { ton(170, 0.07, 0.25, 'square', 0.08); ton(150, 0.07, 0.38, 'square', 0.08); } }
            if (h.alevIz) { const e = dunya(1, 22.5); parca({ x: e[0], y: e[1], vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 0.5) * 20, l: 0.35 + Math.random() * 0.2, s: 3, g: -20, tip: 'ates' }); }
            if (h.ayril && q > 0.42) {
                if (!a.rs) { a.rs = { x0: G.mx + 12, y0: G.my + 4, q0: q }; ton(320, 0.12, 0, 'triangle'); }
                const r = (q - a.rs.q0) / (1 - a.rs.q0), hx = IST(a.k) + RAMPA + BOSLUK * 0.74; a.sx = a.rs.x0 + (hx - a.rs.x0) * r; a.sy = a.rs.y0 + (ZEMIN + 10 - a.rs.y0) * r - 34 * r * (1 - r); a.sPoz = 'havada'; a.sAci = r * 5;
            }
            if (q > (h.takla ? 0.45 : 0.35) && !a.yazildi) { a.yazildi = true; G.yazi = { m: h.ad, renk: h.renk, t: gercek, alt: G.tekrar ? '📺 TEKRAR' : a.ekYazi }; if (!G.tekrar) klip(h.ses); if (h.imza) [659, 880, 1175].forEach((f, j) => ton(f, 0.1, j * 0.07, 'square', 0.05)); if (h.boy >= 40) { G.cosku = 1; SES.tezahurat(); } if (h.kombo) { G.tribun = gercek; G.tribunYazi = h.kombo > 1 ? '🙌 HEP BİRLİKTE: SÜPER KOMBOOO!' : '🙌 SIRADAKİLER: KOMBOOO!'; SES.tezahurat(); [523, 659, 784, 1046, 1318].forEach((f, j) => ton(f, 0.14, j * 0.07, 'square', 0.05)); } else if (h.takla && !G.tribunVerildi) { G.tribunVerildi = true; G.tribun = gercek; G.tribunYazi = null; } }
            if (h.patla && !a.tepki && q > 0.55) { a.tepki = true; engelTepki(a.k, h.patla); }
            if (h.havai && Math.random() < 0.3) kivilcim(G.mx + 12, G.my - 14, 2, ['#f8d81c', '#e84a3a', '#fff'], 60);
            if (q >= 1) {
                a.t = sn; a.faz = h.minder ? 'minder' : 'inis'; G.hedefHiz = 1; G.hedefZoom = 1;
                if (h.minder) { G.sonen = a.k; ton(140, 0.2, 0, 'triangle'); kivilcim(G.mx + 12, ZEMIN + 8, 14, ['#3b82e8', '#e84a3a', '#fff'], 50); }
                else { SES.inis(); G.yay = 1; toz(G.mx + 4, h.boy >= 40 ? 10 : 5); if (G.sus && G.sus.arac === 'jetski') kivilcim(G.mx + 8, ZEMIN + 2, 22, ['#bfe8ff', '#fff', '#7cc8f8'], 110); if (G.sus && G.sus.arac === 'atv') toz(G.mx + 4, 8); if (G.hava === 'yagmur') kivilcim(G.mx + 8, ZEMIN + 2, 18, ['#bfe8ff', '#fff', '#7cc8f8'], 90); kivilcim(G.mx + 4, ZEMIN, 8, ['#d8c8a8', '#fff'], 40); if (h.kombo) havaiFisek(h.kombo > 1 ? 14 : 9); else if (h.takla) havaiFisek(h.takla === 2 || h.patla > 1 ? 5 : 3); }
            }
            return;
        }
        if (a.faz === 'inis') {
            const sure = h.sert || h.takil ? 0.75 : h.zipla ? 0.95 : 0.45, q = Math.min(1, dt / sure); G.my = ZEMIN - 16 * (1 - Math.min(1, q * 3)); G.mx += G.hava === 'kar' ? 2.8 : 1.2;
            G.P = pozKar(POZ.cok, POZ.sur, yumus(q * 1.4));
            if (h.zipla) { G.my -= Math.abs(Math.sin(q * Math.PI * 2)) * 12 * (1 - q * 0.6); G.P = pozCanli(q < 0.85 ? 'eller' : 'sur', tt); if (!a.zp1 && q > 0.12) { a.zp1 = 1; ton(330, 0.1, 0, 'sine', 0.06); } if (!a.zp2 && q > 0.6) { a.zp2 = 1; ton(494, 0.1, 0, 'sine', 0.06); } } // 🦘 kanguru: iki mutlu sekme
            if (h.sert) { G.my -= Math.abs(Math.sin(q * Math.PI * 3)) * 7 * (1 - q); G.aci = Math.sin(q * Math.PI * 3) * 0.22 * (1 - q) + 0.18 * (1 - q); if (!a.kv) { a.kv = 1; const f = dunya(20, 29); kivilcim(f[0], f[1], 12, ['#f8d81c', '#fff', '#f89a2a'], 80); G.sars = 3; ton(90, 0.15, 0, 'square', 0.07); } }
            else if (h.takil) { G.aci = q < 0.25 ? -0.5 + q * 2.4 : Math.sin((q - 0.25) * 18) * 0.18 * (1 - q); if (q > 0.25 && !a.kv) { a.kv = 1; SES.inis(); G.sars = 3; toz(G.mx, 6); } }
            else G.aci = h.sallan ? Math.sin(q * 20) * 0.25 * (1 - q) : (h.egim ? -0.4 * (1 - q) : 0);
            if (G.hava === 'kar') { G.aci += Math.sin(q * 16) * 0.08 * (1 - q); if (Math.random() < 0.5) parca({ x: G.mx + 4, y: ZEMIN + 4, vx: -40, vy: -16, l: 0.4, s: 2, g: 60, renk: '#fff' }); } // ❄️ karda kayar
            if (q >= 1) okBitti();
            return;
        }
        if (a.faz === 'minder') {
            const sure = h.trambolin ? 1.6 : 1.1, q = Math.min(1, dt / sure);
            if (h.trambolin) { const z = Math.abs(Math.sin(q * Math.PI * 2.5)) * 36 * (1 - q); G.my = ZEMIN + 8 - z; G.aci = Math.sin(q * 9) * 0.3 * (1 - q); G.P = z > 10 ? pozCanli('eller', tt) : pozCanli('tutun', tt); if (z > 30 && !a.boing) { a.boing = 1; ton(260, 0.25, 0, 'sine', 0.08); ton(520, 0.2, 0.05, 'sine', 0.05); } if (z < 4) a.boing = 0; }
            else { G.my = ZEMIN + 8 - Math.abs(Math.sin(q * 9)) * 10 * (1 - q); G.aci = Math.sin(q * 12) * 0.3 * (1 - q); G.P = h.ayril ? null : pozCanli('tutun', tt); }
            if (h.ayril && a.rs) { a.sy = ZEMIN + 10 - Math.abs(Math.sin(q * 8)) * 12 * (1 - q); a.sAci = q < 0.55 ? (1 - q) * 4 : 0; a.sPoz = q < 0.55 ? 'havada' : 'dur'; }
            if (q >= 1) { G.my = ZEMIN; G.sonen = null; okBitti(); }
            return;
        }
        if (a.faz === 'kaza') {
            if (a.kare && !a.cekildi && dt > 1.0) { a.cekildi = true; G.kareIste = a.kare; }
            if (h.kaza === 'stop') { // motor stop eder: pıt pıt, duman, POF — sürücü atlar, başparmak yukarı
                const q = Math.min(1, dt / 2.0);
                if (q < 0.4) { G.P = POZ.sur; G.aci = Math.sin(sn / 30) * 0.03; G.my = ZEMIN + Math.round(Math.sin(sn / 25)) * 0.5; if (Math.random() < 0.35) egzoz('#2a2830'); if (!a.pit || sn - a.pit > 260) { a.pit = sn; ton(70 + Math.random() * 20, 0.06, 0, 'square', 0.07); } }
                else {
                    if (!a.pop) { a.pop = 1; const e = dunya(12, 23); for (let i = 0; i < 16; i++) parca({ x: e[0], y: e[1], vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, l: 1 + Math.random() * 0.6, s: 4, buyu: 9, g: -8, tip: 'duman', renk: i % 3 ? '#4a4652' : '#1b1b22' }); kivilcim(e[0], e[1], 8, ['#f8d81c', '#f89a2a'], 60); gurultu(0.35, 0.3, 900); ton(55, 0.25, 0, 'sine', 0.2); G.sars = 4; }
                    const r = Math.min(1, (q - 0.4) / 0.25); G.P = null; G.aci = 0; G.my = ZEMIN; a.sx = G.mx + 30 + r * 14; a.sy = ZEMIN + 1 - (r < 1 ? Math.sin(r * Math.PI) * 18 : 0); a.sPoz = r < 1 ? 'havada' : 'dur'; a.sAci = 0; a.isli = true;
                }
                if (q > 0.7 && !a.ayak) { a.ayak = true; G.yazi = { m: h.ad, renk: h.renk, t: gercek }; klip(h.ses); }
                if (q >= 1) okBitti();
                return;
            }
            if (h.kaza === 'kacti') { // sürücü düşer, motor tek başına rampadan uçup mindere düşer, sürücü peşinden koşar
                const q = Math.min(1, dt / 2.3); G.P = null;
                if (!a.dus) { a.dus = 1; a.sx0 = G.mx + 6; ton(200, 0.1, 0, 'triangle'); toz(G.mx, 6); }
                const bq = Math.min(1, q / 0.55);
                if (bq < 0.35) { G.mx = a.rx - 26 + (26 + RAMPA) * (bq / 0.35); const u = Math.max(0, G.mx - a.rx); G.my = ZEMIN - 16 * Math.min(1, u / RAMPA); G.aci = u > 0 ? -0.45 : 0; if (Math.random() < 0.5) egzoz(); }
                else if (bq < 1) { const r = (bq - 0.35) / 0.65; G.mx = a.rx + RAMPA + 30 * r; G.my = (ZEMIN - 16) + 24 * r - 30 * r * (1 - r); G.aci = -0.45 + r * 1.3; }
                else { const r = (q - 0.55) / 0.45; if (!a.dustu) { a.dustu = 1; G.sonen = a.k; ton(140, 0.2, 0, 'triangle'); kivilcim(G.mx + 12, ZEMIN + 8, 12, ['#3b82e8', '#e84a3a', '#fff'], 40); } G.my = ZEMIN + 8 - Math.abs(Math.sin(r * 10)) * 7 * (1 - r); G.aci = 0.85 * (1 - r) + Math.sin(r * 12) * 0.15 * (1 - r); }
                if (q < 0.18) { a.sx = a.sx0; a.sy = ZEMIN + 1; a.sPoz = 'havada'; a.sAci = 1.3 * Math.min(1, q / 0.1); }
                else if (q < 0.8) { const r = (q - 0.18) / 0.62; a.sx = a.sx0 + (a.rx + 6 - a.sx0) * r; a.sy = ZEMIN + 1 - Math.abs(Math.sin(r * 14)) * 2; a.sPoz = 'kosu'; a.sAci = 0; }
                else { a.sPoz = 'dur'; a.sAci = 0; a.sy = ZEMIN + 1; }
                if (q > 0.6 && !a.ayak) { a.ayak = true; G.yazi = { m: h.ad, renk: h.renk, t: gercek }; klip(h.ses); }
                if (q >= 1) { G.sonen = null; okBitti(); }
                return;
            }
            // saman: motor şaha kalkıp devrilir, sürücü uçup saman balyasına düşer, kalkar 👍
            const q = Math.min(1, dt / 1.6); G.P = null; G.aci = -q * 1.6; G.mx = a.rx - 6 + q * 12;
            a.sx = a.rx + 10 + q * 52; a.sy = q > 0.7 ? ZEMIN + 1 : ZEMIN + 1 - Math.sin(Math.min(1, q * 1.4) * Math.PI) * 38; a.sPoz = q > 0.72 ? 'dur' : 'havada'; a.sAci = q > 0.72 ? 0 : q * 8;
            if (!a.yazildi && q > 0.3) { a.yazildi = true; ton(200, 0.1, 0, 'triangle'); kivilcim(a.sx, ZEMIN - 6, 16, ['#f0d070', '#d8b050'], 50); }
            if (q > 0.72 && !a.ayak) { a.ayak = true; G.yazi = { m: h.ad, renk: h.renk, t: gercek }; klip(h.ses); toz(a.sx, 6); }
            if (q >= 1) { G.aci = 0; okBitti(); }
        }
    }
    // seri sonu kutlaması: toplam puana göre şaha kalkış / eller havada / el sallama, büyük toplamda havai fişek
    function kutlamaAdim(sn, tt) {
        const k = G.kutlama; if (!k) return; const q = Math.min(1, (sn - k.t) / 1500);
        G.mx = k.x0 + 70 * yumus(q); G.my = ZEMIN; G.sx = 1;
        G.aci = k.tip === 'selam' ? 0 : -0.42 * Math.sin(Math.min(1, q * 1.15) * Math.PI);
        G.P = pozCanli(k.tip === 'buyuk' ? 'eller' : k.tip === 'sahla' ? 'hucum' : 'selam', tt);
        if (Math.random() < 0.6) egzoz();
        if (q >= 1) { G.kutlama = null; G.aci = 0; G.P = POZ.sur; }
    }
    function okBitti() { const a = G.ak; G.ak = null; G.mx = Math.max(G.mx, a.rx + RAMPA * 2 + BOSLUK); G.my = ZEMIN; G.aci = 0; G.sx = 1; G.P = POZ.sur; G.hedefHiz = 1; G.hedefZoom = 1; const f = a.bitti; if (f) f(); }
    function atla(k, h, ekYazi, bitti, kare) { G.bekle = false; G.kutlama = null; G.ak = { k, h, faz: 'yaklas', t: G.saat, xBas: G.mx, rx: IST(k), bitti, ekYazi, kare };
        const ar = G.sus && G.sus.arac; if (ar === 'bmx') { ton(1760, 0.07, 0, 'sine', 0.05); ton(1760, 0.07, 0.13, 'sine', 0.05); } else if (ar === 'uzay') { ton(300, 0.45, 0, 'sine', 0.05); ton(600, 0.3, 0.1, 'sine', 0.03); } else motorSes(0.5); }
    // 📺 ANIN TEKRARI: en iyi atlayış karşı açıdan (ayna), yakın plan, ağır çekim; engel yeniden kurulur, yeniden patlar
    function tekrarOyna(k, h, ek, done) {
        if (!G) return done();
        G.tekrar = { t: performance.now() }; finalSinif(true); G.durum = []; G.kb = null; G.iz = []; G.kutlama = null; G.yazi = null; G.bant = null;
        G.mx = IST(k) - 80; G.kam = Math.max(0, G.mx - G.W * 0.3); G.P = POZ.sur; G.aci = 0;
        [880, 0, 880].forEach((f, j) => { if (f) ton(f, 0.09, j * 0.12, 'square', 0.05); });
        sonra(() => { if (!G) return done(); atla(k, h, ek, () => { if (G) { G.tekrar = null; G.hedefHiz = 1; G.hedefZoom = 1; } finalSinif(false); sonra(done, 350); }); }, 700);
    }

    /* ---------------- 🛝 MEGA RAMPA: arka planda dolan rampa (bitiş bayrağının ardında) + dev uçuş */
    const MEGA_X = IST(2) + RAMPA * 2 + BOSLUK + 110;
    function megaRampaCiz(x0, renkler, hed, t) { // basamaklı üçgen: sütun c'de c+1 blok (7×6); boşlar silik çerçeve
        let m = 1; while (m * (m + 1) / 2 < hed) m++;
        let i = 0;
        for (let c = 0; c < m; c++) for (let r = 0; r <= c && i < hed; r++, i++) {
            const x = x0 + c * 7, y = ZEMIN + 2 - (r + 1) * 6;
            if (i < renkler.length) { fr(x, y, 7, 6, renkler[i]); fr(x, y, 7, 1, 'rgba(255,255,255,.45)'); fr(x + 6, y, 1, 6, 'rgba(0,0,0,.3)'); }
            else { fr(x, y, 7, 1, 'rgba(255,255,255,.28)'); fr(x, y, 1, 6, 'rgba(255,255,255,.28)'); }
        }
        const tx = x0 + m * 7; fr(tx, ZEMIN + 2 - m * 6 - 14, 1, 14, '#ddd'); fr(tx + 1, ZEMIN + 2 - m * 6 - 14, 10, 6, Math.floor(t * 3) % 2 ? '#f8d81c' : '#ff6ad8');
        yazi('MEGA RAMPA ' + Math.min(renkler.length, hed) + '/' + hed, x0 + m * 3.5, ZEMIN + 2 - m * 6 - 22, 7, '#f8d81c');
    }
    const MEGA_V = [{ ad: 'MEGA ÇİFTE TAKLA!', takla: 2, poz: 'top' }, { ad: 'MEGA SÜPERMEN!', takla: 0, poz: 'super' }, { ad: 'MEGA KANATLI UÇUŞ!', takla: 0, poz: 'ucan', kanat: true }, { ad: 'MEGA BURGULU TAKLA!', takla: 1, burgu: 1, poz: 'top' }];
    function megaBasla(s, renkler, done) {
        if (!G) return done(); const sus = susOf(s), v = MEGA_V[Math.floor(Math.random() * MEGA_V.length)];
        G.ak = null; G.kutlama = null; G.bant = null; G.yazi = null; G.parc = []; G.halka = []; G.iz = []; G.hiz = 1; G.hedefHiz = 1; G.zoom = 1; G.hedefZoom = 1; G.tekrar = null;
        finalSinif(true); G.mega = { t0: G.saat, ad: buyuk(ilkAd(s.ad)), sus, renk: sus.renk, v, renkler: renkler.slice(), olay: {}, iz: [], done, kare: { key: kimlik(s), ad: buyuk(ilkAd(s.ad)), renk: sus.renk, m: v.ad, r: 10 }, RX: 220, RL: 84, RH: 48, D: 400, Tf: 2.7 };
    }
    function megaCiz(t, dts, now) {
        const M = G.mega, T = (G.saat - M.t0) / 1000, W = G.W, X = G.x, LX = M.RX + M.RL + M.D, bir = (k, f) => { if (!M.olay[k]) { M.olay[k] = 1; f(); } };
        let x, y, aci = 0, sx = 1, P = POZ.sur, uc = false;
        const T1 = 1.1, T2 = T1 + 0.45, T3 = T2 + M.Tf, Tson = T3 + 3.6;
        if (T < T1) { const q = T / T1; x = M.RX - 190 + 190 * q * q; y = ZEMIN; P = pozKar(POZ.sur, POZ.hucum, Math.min(1, q * 2)); bir('m', () => { motorSes(1.1); G.bant = { m: '🛝 MEGA RAMPA!', alt: 'hep birlikte yaptınız · ' + M.ad + ' uçuyor!', t: performance.now(), sure: 1600, renk: '#ff6ad8' }; }); if (Math.random() < 0.6) parca({ x: x + 2, y: ZEMIN - 2, vx: -40, vy: -8, l: 0.5, s: 2, buyu: 5, g: -10, tip: 'duman', renk: '#8a8698' }); }
        else if (T < T2) { const q = (T - T1) / (T2 - T1); x = M.RX + M.RL * q; y = ZEMIN - M.RH * q; aci = -0.62 * q; P = POZ.cok; }
        else if (T < T3) {
            const q = (T - T2) / M.Tf, p0 = Math.min(1, Math.max(0, (q - 0.08) / 0.8)); uc = true;
            x = M.RX + M.RL + M.D * q; y = (ZEMIN - M.RH) - 86 * 4 * q * (1 - q) + (M.RH - 26) * q;
            const Pt = pozCanli(M.v.poz, t); P = q < 0.12 ? pozKar(POZ.cok, Pt, q / 0.12) : q < 0.86 ? Pt : pozKar(Pt, POZ.cok, (q - 0.86) / 0.14);
            aci = M.v.takla ? -Math.PI * 2 * M.v.takla * yumus(p0) : -0.6 * (1 - q) + 0.3 * q; if (M.v.burgu) sx = Math.cos(Math.PI * 2 * yumus(Math.min(1, Math.max(0, (q - 0.15) / 0.7))));
            G.hedefHiz = q > 0.28 && q < 0.7 ? 0.32 : 1;
            bir('u', () => { ton(220, 0.15, 0, 'triangle'); SES.tezahurat(); });
            if (q > 0.4) bir('y', () => { G.yazi = { m: M.v.ad, renk: '#ff6ad8', t: now, alt: M.ad }; G.tribun = now; G.tribunYazi = '🙌 HEP BİRLİKTE: MEGAAA!'; havaiFisek(6); });
            if (Math.random() < 0.5) kivilcim(x + 12, y - 14, 2, ['#ff6ad8', '#f8d81c', '#fff'], 60);
            if (M.sus.gokkusagi) GOKKUSAGI.forEach((c, j) => parca({ x: x + 2, y: y - 24 + j * 2, vx: -6, vy: 0, l: 0.5, s: 2, g: 0, renk: c }));
            M.iz.unshift({ x, y, aci, sx, P }); if (M.iz.length > 10) M.iz.length = 10;
            if (q > 0.5) bir('k', () => { G.kareIste = M.kare; });
        } else {
            const q = Math.min(1, (T - T3) / 1.6); x = LX + 12 + 200 * yumus(q); y = ZEMIN - 26 * Math.max(0, 1 - q * 3); P = pozCanli(q < 0.7 ? 'eller' : 'selam', t); G.hedefHiz = 1;
            bir('i', () => { SES.inis(); G.sars = 7; G.flas = 0.6; toz(LX + 20, 14); kivilcim(LX + 20, ZEMIN - 4, 20, ['#ff6ad8', '#f8d81c', '#fff'], 120); havaiFisek(10, 150); M.isimT = T; [523, 659, 784, 1046, 1318].forEach((f, j) => ton(f, 0.16, j * 0.09, 'square', 0.06)); });
        }
        if (!uc && M.iz.length) M.iz.pop();
        G.kam = Math.max(0, x - W * 0.38); G.cosku = Math.min(1, 0.3 + T * 0.15);
        X.save(); if (G.sars > 0) { X.translate(Math.round((Math.random() - 0.5) * G.sars), Math.round((Math.random() - 0.5) * G.sars)); G.sars *= 0.86; if (G.sars < 0.5) G.sars = 0; }
        arka(t);
        const k = G.kam;
        // dev rampa: çocukların renginde bloklar
        for (let i = 0; i < M.RL; i += 6) { const hh = Math.round(M.RH * (i + 6) / M.RL); for (let j = 0; j < hh; j += 6) { const ci = (i / 6) * 9 + j / 6; fr(M.RX + i - k, ZEMIN + 8 - hh + j, 6, Math.min(6, hh - j), M.renkler[ci % Math.max(1, M.renkler.length)] || '#a0682b'); } fr(M.RX + i - k, ZEMIN + 8 - hh, 6, 1, 'rgba(255,255,255,.5)'); }
        // ateş çukuru + otobüsler + ateş çemberleri
        fr(M.RX + M.RL - k, ZEMIN + 8, M.D, 30, '#1b1020');
        for (let i = 0; i < M.D; i += 7) { const f = Math.floor(t * 10 + i) % 4; fr(M.RX + M.RL + i - k, ZEMIN - 2 - f * 2, 5, 10 + f * 2, i % 14 ? '#e84a3a' : '#f8b83a'); fr(M.RX + M.RL + i + 1 - k, ZEMIN + 2 - f, 3, 4 + f, '#f8d81c'); }
        for (let i = 0; i < 5; i++) { const ox = M.RX + M.RL + 70 + i * 52 - k; fr(ox, ZEMIN - 14, 40, 22, '#f8b83a'); fr(ox, ZEMIN - 14, 40, 2, '#ffd870'); for (let w = 0; w < 5; w++) fr(ox + 3 + w * 7, ZEMIN - 10, 5, 5, '#7de0f8'); }
        [0.33, 0.66].forEach((p) => { const cx = M.RX + M.RL + M.D * p - k, cy = (ZEMIN - M.RH) - 86 * 4 * p * (1 - p) + (M.RH - 26) * p - 14; for (let a = 0; a < 40; a++) { const r = a / 40 * Math.PI * 2, f = Math.floor(t * 12 + a) % 3; fr(cx + Math.cos(r) * 15 - 1, cy + Math.sin(r) * 24 - 1, 3, 3, f ? '#ff6ad8' : '#f8d81c'); } });
        for (let i = 0; i < 60; i++) { const hh = Math.round(26 * (1 - i / 60)); fr(LX + i - k, ZEMIN + 8 - hh, 1, hh, i % 6 ? '#a0682b' : '#7a4a20'); fr(LX + i - k, ZEMIN + 8 - hh, 1, 1, '#d8a060'); }
        for (let i = M.iz.length - 1; i >= 2; i -= 2) { const z = M.iz[i]; motorCiz(X, z.x - k, z.y, z.aci, z.sx, z.P, M.renk, 0.1 + 0.25 * (1 - i / 10), null, Object.assign({}, M.sus, { t, ucus: true })); }
        fr(x - k - 10, ZEMIN + 7, 44, 2, 'rgba(0,0,0,.3)');
        motorCiz(X, x - k, y, aci, sx, P, M.renk, null, x / 3, Object.assign({}, M.sus, { t, ucus: uc, kanat: M.sus.kanat || (uc && M.v.kanat) }));
        if (!uc && T < T2) { const w = M.ad.length * 6 + 10; X.fillStyle = 'rgba(0,0,0,.6)'; X.fillRect(Math.round(x - k + 12 - w / 2), Math.round(y - 66), w, 11); yazi(M.ad, x - k + 12, y - 60, 8, M.renk); }
        parcaCiz(dts);
        X.restore();
        if (G.hiz < 0.8) { X.fillStyle = 'rgba(0,0,0,.35)'; X.fillRect(0, 0, W, 10); X.fillRect(0, H - 10, W, 10); }
        if (M.isimT != null) { const q = (T - M.isimT) / 3.2; if (q < 1) { X.globalAlpha = q > 0.8 ? (1 - q) / 0.2 : 1; yazi('🛝 ' + M.ad + ' 🛝', W / 2, 44 - q * 6, q < 0.08 ? 10 + q * 150 : 22, M.renk); X.globalAlpha = 1; } }
        if (G.flas > 0.02) { X.fillStyle = 'rgba(255,244,214,' + G.flas.toFixed(3) + ')'; X.fillRect(0, 0, W, H); G.flas *= 0.86; } else G.flas = 0;
        if (G.yazi) { const q = (now - G.yazi.t) * _hz / 1500; if (q < 1) { yazi(G.yazi.m, W / 2, 40, 17, G.yazi.renk); if (G.yazi.alt) yazi(G.yazi.alt, W / 2, 58, 9, '#fff'); } else G.yazi = null; }
        if (G.bant) { const q = (now - G.bant.t) * _hz / G.bant.sure; if (q < 1) { X.fillStyle = 'rgba(10,8,22,.82)'; X.fillRect(W / 2 - 120, 60, 240, 40); yazi(G.bant.m, W / 2, 74, 12, G.bant.renk || '#f8d81c'); if (G.bant.alt) yazi(G.bant.alt, W / 2, 90, 8, '#c6e4f8'); } else G.bant = null; }
        if (G.kareIste) { const b = G.kareIste; G.kareIste = null; if (b) kareAl(b); }
        if (T > Tson) { const f = M.done; G.mega = null; G.parc = []; G.mx = IST(2) + RAMPA * 2 + BOSLUK + 40; G.kam = Math.max(0, G.mx - W * 0.3); G.my = ZEMIN; G.aci = 0; G.sx = 1; G.P = POZ.sur; G.hedefHiz = 1; finalSinif(false); if (f) try { f(); } catch (e) { } }
    }

    /* ---------------- 🎯 hava olayları (görev ödülü) */
    function havaArka(t) { // sahne ile sürücü arası: gece karartması + projektörler, yağmurda koyu gök
        const W = G.W, X = G.x, hv = G.hava;
        if (hv === 'gece') {
            X.fillStyle = 'rgba(4,4,22,.62)'; X.fillRect(0, 0, W, H);
            const mx = G.mx - G.kam + 12, my = G.my - 20;
            [[-10, 0], [W + 10, 0]].forEach((o, i) => { const sw = Math.sin(t * 0.9 + i * 2) * 30; X.fillStyle = 'rgba(255,250,220,.11)'; X.beginPath(); X.moveTo(o[0], o[1]); X.lineTo(mx - 26 + sw, ZEMIN + 10); X.lineTo(mx + 26 + sw, ZEMIN + 10); X.closePath(); X.fill(); });
            X.fillStyle = 'rgba(255,240,170,.16)'; X.beginPath(); X.arc(mx, my + 6, 34, 0, 7); X.fill();
            for (let i = 0; i < 14; i++) if ((i + Math.floor(t * 6)) % 5 === 0) fr(((i * 71) % W), 114 + (i * 13) % 20, 2, 2, '#fff'); // tribünde fener/telefon ışığı
        } else if (hv === 'yagmur') { X.fillStyle = 'rgba(20,28,60,.32)'; X.fillRect(0, 0, W, H); }
        else if (hv === 'kar') { fr(0, 136, W, 3, '#ffffff'); X.fillStyle = 'rgba(200,225,255,.12)'; X.fillRect(0, 0, W, H); }
    }
    function havaOn(t) { // sürücünün önünde: yağmur çizgileri + şimşek, kar taneleri, rüzgâr çizgileri + yapraklar, gece farı
        const W = G.W, X = G.x, hv = G.hava;
        if (hv === 'yagmur') {
            for (let i = 0; i < 90; i++) { const x = ((i * 47 + t * 260) % (W + 40)) - 20, y = ((i * 83 + t * 420 * (1 + (i % 3) * 0.2)) % (H + 20)) - 10; fr(x, y, 1, 5, 'rgba(190,215,255,.55)'); }
            if (Math.random() < 0.004) { G.flas = 0.7; gurultu(1.4, 0.22, 260, 0.25); }
        } else if (hv === 'kar') {
            for (let i = 0; i < 70; i++) { const x = ((i * 59 + Math.sin(t * 1.5 + i) * 12 + t * 14) % (W + 10) + W + 10) % (W + 10) - 5, y = ((i * 37 + t * 26 * (1 + (i % 3) * 0.4)) % (H + 6)) - 3; fr(x, y, i % 4 ? 1 : 2, i % 4 ? 1 : 2, '#fff'); }
        } else if (hv === 'ruzgar') {
            for (let i = 0; i < 22; i++) { const x = W - ((i * 67 + t * 340) % (W + 60)), y = 20 + (i * 29) % 140; fr(x, y, 12 + (i % 3) * 8, 1, 'rgba(255,255,255,.35)'); }
            for (let i = 0; i < 12; i++) { const x = W - ((i * 97 + t * 200) % (W + 20)), y = 40 + (i * 41 + Math.sin(t * 5 + i) * 10) % 110; fr(x, y, 2, 1, i % 2 ? '#f89a2a' : '#5ac54f'); }
        } else if (hv === 'gece') {
            const f = dunya(23, 21); X.fillStyle = 'rgba(255,245,190,.22)'; X.beginPath(); X.moveTo(f[0] - G.kam, f[1]); X.lineTo(f[0] - G.kam + 70, f[1] - 18); X.lineTo(f[0] - G.kam + 70, f[1] + 22); X.closePath(); X.fill();
        }
    }

    /* ================================================================ HUD (HTML) */
    function css() {
        if ($('mt-css')) return;
        if (!document.querySelector('link[href*="Pixelify+Sans"]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Pixelify+Sans:wght@500;700&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'mt-css';
        st.textContent = [
            '.mt-hiz{position:absolute;left:8px;bottom:8px;z-index:6;display:flex;align-items:center;gap:4px;background:rgba(10,8,22,.85);border:2px solid #3b3577;padding:4px 6px;pointer-events:auto}.mt-hiz small{font:700 12px "Pixelify Sans",monospace;color:#cfc8ff;margin-right:2px}.mt-hiz button{font:700 14px "Pixelify Sans",monospace;min-height:38px;padding:0 10px;border:2px solid #3b3577;background:#1a1640;color:#f4f1de;cursor:pointer}.mt-hiz button[aria-pressed=true]{background:#f8d81c;color:#1d1940;border-color:#f8d81c}.mt-hiz .mt-gec{display:none;background:#2fa84f;border-color:#2fa84f;font-size:16px;padding:0 14px}.mt-hiz.kilit .mt-gec{display:block}.mt-hiz button:focus-visible{outline:3px solid #7dd3fc}',
            '.mt-sahne{position:relative;width:100%;height:100%;min-height:300px;overflow:hidden;background:#0b0a24;font-family:"Pixelify Sans",monospace;color:#f4f1de}',
            '.mt-sahne canvas{position:absolute;left:0;top:0;image-rendering:pixelated;image-rendering:crisp-edges}',
            '.mt-ust{position:absolute;left:8px;right:8px;top:8px;display:flex;gap:8px;align-items:center;flex-wrap:wrap;z-index:2;pointer-events:none}',
            '.mt-kutu{background:rgba(10,8,22,.82);border:2px solid #3b3577;padding:5px 10px;font-weight:700;font-size:clamp(13px,1.5vw,18px);display:flex;gap:8px;align-items:center;pointer-events:auto}',
            '.mt-arena b{color:#f8d81c;white-space:nowrap}.mt-cos{flex:1 1 160px;min-width:120px}.mt-cos small{display:block;font-size:12px;color:#a9a4d8;font-weight:500}',
            '.mt-bar{height:9px;background:#2a2650;margin-top:3px}.mt-bar i{display:block;height:100%;background:linear-gradient(90deg,#f89a2a,#f8d81c);transition:width .5s}',
            '.mt-sira{gap:10px}.mt-sira .mt-kask{width:30px;height:30px;border:2px solid #000;box-shadow:inset -3px -3px 0 rgba(0,0,0,.3)}.mt-sira small{display:block;font-size:11px;color:#a9a4d8;font-weight:500}.mt-sira b{font-size:clamp(16px,2vw,24px);line-height:1}',
            '.mt-sonra{font-size:12px;color:#a9a4d8;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:260px}.mt-sonra-k{color:#f4f1de;text-decoration:underline dotted;text-underline-offset:3px;padding:4px 2px}.mt-sonra-k:hover{color:#f8d81c}',
            '.mt-dug{display:flex;gap:6px;margin-left:auto;pointer-events:auto}.mt-dug button{font:700 14px "Pixelify Sans",monospace;min-height:40px;min-width:40px;padding:0 10px;border:2px solid #3b3577;background:rgba(10,8,22,.85);color:#f4f1de;cursor:pointer}',
            '.mt-dug button:focus-visible{outline:3px solid #7dd3fc}',
            '.mt-ust.kilit .mt-kac-sec,.mt-ust.kilit .mt-kac-dug,.mt-ust.kilit .mt-kac button,.mt-ust.kilit .mt-istek-b button:not(.on),.mt-ust.kilit .mt-oy,.mt-ust.kilit .mt-son,.mt-ust.kilit .mt-final,.mt-ust.kilit .mt-dug{display:none}.mt-final-oyn .mt-ust{display:none}.mt-final-oyn #km-oyun-dok{display:none!important}',
            '.mt-garaj canvas{position:static!important}',
            '.mt-gp{display:block;font-size:11px!important;color:#f8d81c!important;margin-top:2px}',
            '.mt-oy{flex-direction:column;align-items:stretch;gap:4px}.mt-oy small{font-size:11px;color:#7cff6b;font-weight:700}.mt-oy-b{display:flex;gap:6px}.mt-oy-b button,.mt-final button{font:700 14px "Pixelify Sans",monospace;min-height:40px;padding:0 10px;border:2px solid #3b3577;background:#120f24;color:#f4f1de;cursor:pointer}.mt-oy-b button.on{border-color:#7cff6b;background:#1f3a1a;box-shadow:0 0 0 2px #7cff6b inset}',
            'button.mt-son{font:700 16px "Pixelify Sans",monospace;min-height:46px;color:#1d1940;background:#f8d81c;border-color:#a88a00;cursor:pointer;box-shadow:0 4px 0 #a88a00}button.mt-son.izle{background:#b45ae8;color:#fff;border-color:#6a2a9a;box-shadow:0 4px 0 #6a2a9a}',
            '.mt-final{border-color:#f8d81c}.mt-final small{display:block;font-size:11px;color:#f8d81c;font-weight:500}.mt-final b{font-size:18px}.mt-final button[data-mt="final-git"]{background:#f8d81c;color:#1d1940;border-color:#a88a00}',
            '.mt-garaj{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}.mt-garaj canvas{width:200px;height:200px;image-rendering:pixelated;background:#120f24;border:2px solid #3b3577}',
            '.mt-renk{display:flex;flex-wrap:wrap;gap:6px}.mt-renk button{width:40px;height:40px;min-height:40px!important;padding:0!important;border:3px solid #120f24!important;box-shadow:none!important}.mt-renk button.on{border-color:#fff!important;outline:2px solid #f8d81c}',
            '.mt-parca{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.mt-parca div{background:#120f24;padding:6px 8px;font-size:14px;display:flex;gap:6px;align-items:center}.mt-parca div.kilit{opacity:.45}.mt-parca small{margin-left:auto;color:#a9a4d8;font-size:12px}',
            '@media (max-width:700px){.mt-garaj{grid-template-columns:1fr;justify-items:center}.mt-oy small{display:none}}',
            '.mt-kart{position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:rgba(6,4,16,.82);padding:12px}',
            '.mt-kart-ic{background:#1d1940;border:3px solid #f8d81c;padding:14px 16px;max-width:620px;width:100%;display:grid;gap:10px}',
            '.mt-kart h3{margin:0;color:#f8d81c;font-size:22px;text-align:center}.mt-kart p{margin:0;font-size:15px;color:#dcd8f0;text-align:center}',
            '.mt-tablo{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px}.mt-tablo div{display:flex;gap:8px;align-items:center;background:#120f24;padding:5px 8px;font-size:14px}',
            '.mt-tablo b{min-width:40px;text-align:center;padding:2px 4px;font-size:14px}.s{background:#f8d81c;color:#1d1940}.k{background:#e84a3a;color:#fff}.m{background:#3b82e8;color:#fff}.y{background:#2a2836;color:#fff;box-shadow:inset 0 0 0 1px #666}.b{background:#e9e6d8;color:#1d1940}.x{background:#3b3577;color:#fff}',
            '.mt-kart .mt-btn{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.mt-kart button{font:700 16px "Pixelify Sans",monospace;min-height:46px;padding:0 16px;border:0;background:#f8d81c;color:#1d1940;cursor:pointer;box-shadow:0 4px 0 #a88a00}',
            '.mt-kart button.ikinci{background:#3b3577;color:#f4f1de;box-shadow:0 4px 0 #23204a}.mt-kart button.on{outline:3px solid #7cff6b}',
            '@media (max-width:700px){.mt-tablo{grid-template-columns:1fr}.mt-sonra{display:none}}',
            // v538: mega rampa çubuğu, tur görevi, hava, günün kareleri
            '.mt-bar.mega{margin-top:4px}.mt-bar.mega i{background:linear-gradient(90deg,#ff6ad8,#f8d81c)}',
            '.mt-gorev{flex-direction:column;align-items:flex-start;gap:1px;max-width:300px}.mt-gorev small{font-size:11px;color:#a9a4d8;font-weight:500}.mt-gorev b{font-size:clamp(13px,1.4vw,16px);line-height:1.15}.mt-gorev .ok{color:#7cff6b}.mt-gorev .hv{color:#7de0f8;font-weight:700}',
            '.mt-kart-ic.genis{max-width:1100px;max-height:calc(100% - 8px);overflow:auto}',
            '.mt-kareler{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}',
            '.mt-kareler figure{margin:0;background:#f4f1de;padding:7px 7px 6px;box-shadow:0 4px 0 #0006;transform:rotate(var(--r,0deg))}.mt-kareler img{display:block;width:100%;aspect-ratio:var(--o,2.2);object-fit:cover;image-rendering:pixelated;background:#0b0a24}',
            '.mt-kareler figcaption{display:flex;flex-direction:column;align-items:center;padding-top:5px;color:#1d1940}.mt-kareler figcaption b{font-size:17px}.mt-kareler figcaption small{font-size:12px;color:#5a5680}',
            '@media (max-width:700px){.mt-gorev small:first-child{display:none}.mt-kareler{grid-template-columns:repeat(2,minmax(0,1fr))}}',
            // v540: araç seçimi + dublör kariyeri
            '.mt-arac{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.mt-arac>b{width:100%;font-size:13px;color:#a9a4d8}.mt-kart .mt-arac button{font:700 14px "Pixelify Sans",monospace;min-height:44px;padding:0 10px;background:#120f24;color:#f4f1de;border:2px solid #3b3577;box-shadow:none;display:flex;gap:6px;align-items:center}',
            '.mt-kart .mt-arac button.on{border-color:#7cff6b;background:#1f3a1a;outline:0}.mt-kart .mt-arac button.kilit{opacity:.5;cursor:not-allowed}.mt-arac small{font-size:11px;color:#a9a4d8}',
            '.mt-kar{display:grid;gap:4px;background:#120f24;padding:8px 10px;border-left:4px solid #ff6ad8}.mt-kar b{color:#ff9ae8;font-size:15px}.mt-kar small{font-size:12px;color:#a9a4d8}',
            '.mt-kar-l{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px;margin-top:2px}.mt-kar-l span{background:#1d1940;padding:5px 6px;font-size:13px;color:#6a6690}.mt-kar-l span.on{color:#f4f1de;box-shadow:inset 0 -2px 0 #ff6ad8}',
            '@media (max-width:700px){.mt-kar-l{grid-template-columns:repeat(2,minmax(0,1fr))}}',
            // v555
            '.mt-istek,.mt-kac{flex-direction:column;align-items:stretch;gap:4px}.mt-istek>small,.mt-kac>small{font-size:11px;font-weight:700;color:#ff9a5a}.mt-istek>small{color:#ff6ad8}',
            '.mt-istek-b{display:flex;gap:6px}.mt-istek-b button,.mt-kac button{font:700 14px "Pixelify Sans",monospace;min-height:40px;padding:2px 10px;border:2px solid #3b3577;background:#120f24;color:#f4f1de;cursor:pointer;display:flex;flex-direction:column;align-items:center;line-height:1.1}',
            '.mt-istek-b button small,.mt-kac button small{font-size:10px;color:#a9a4d8;font-weight:700}.mt-istek-b button.on{background:#ff6ad8;border-color:#fff;color:#1a0a1a}.mt-istek-b button.on small{color:#3a0a2a}',
            '.mt-kac-bas{color:#ff9a5a!important}.mt-kac-yol{position:relative;height:20px;min-width:200px;margin-top:2px;background:linear-gradient(90deg,#3a2a1a,#5a4028);border:2px solid #3b3577}.mt-kac-yol i{position:absolute;top:0;font-style:normal;font-size:16px;line-height:18px;transform:translateX(-50%);transition:left .8s}.mt-kac-yol i.f{right:-4px;transform:none}',
            '.mt-kac.yak,.mt-kac-yol.yak{border-color:#ff6a5a;animation:mtYak .5s steps(2) infinite}@keyframes mtYak{50%{border-color:#f8d81c}}',
            '.mt-kac-dug{background:#e84a3a!important;color:#fff!important;font-size:16px!important;min-height:48px!important}',
            '.mt-kac-sec{display:flex;gap:6px;align-items:stretch;flex-wrap:wrap}.mt-kac-sec>small{width:100%;font-size:11px;color:#7cff6b;font-weight:700}',
            '@media (max-width:700px){.mt-istek>small,.mt-istek-b button small,.mt-kac-yol,.mt-kac-bas{display:none}.mt-kac,.mt-istek{padding:3px 6px}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    function hud() {
        const p = panel(); if (!p || !$('mt-ust')) return;
        const K = kal(), st = gun(), A = ARENA[K.arena], n = Math.max(1, atabilenler().length), hed = coskuHedef(n), s = siradaki(), l = liste();
        const sonraki = []; if (s) { const i0 = l.indexOf(s); for (let k = 1; k <= 3 && k < l.length; k++) { const j = (i0 + k) % l.length; sonraki.push('<span class="mt-sonra-k" data-km-sec="' + j + '" title="' + esc(l[j].ad) + ' — şimdi seç">' + esc(ilkAd(l[j].ad)) + '</span>'); } }
        const attiIdx = l.map((x, j) => ((st.atan[kimlik(x)] || 0) >= st.tur ? j : -1)).filter((j) => j >= 0).join(',');
        const tamam = atabilenler().filter((x) => (st.atan[kimlik(x)] || 0) >= st.tur).length;
        const yr = typeof yeniRozet === 'function' ? yeniRozet('2027-01-08') : '';
        const sus = s ? susOf(s) : null, sonrakiParca = sus ? PARCA.find((x) => sus.p < x.p) : null;
        if (!_oy) oyYeni();
        const oyHtml = ayar().oy ? '<div class="mt-kutu mt-oy"><small>🙋 BEKLEYENLER SEÇSİN · ortadaki engel ' + yr + '</small><div class="mt-oy-b">' + ['a', 'b'].map((k) => { const id = _oy[k], o = OZEL[id] || ['❔', id]; return '<button type="button" data-mt="oy-' + k + '" class="' + ((_oy.sec || _oy.a) === id ? 'on' : '') + '">' + o[0] + ' ' + esc(o[1]) + '</button>'; }).join('') + '</div></div>' : '';
        const f = st.final, fAtan = f ? atabilenler().filter((x) => f.atan[kimlik(x)]).length : 0;
        const finalHtml = !f ? '<button type="button" class="mt-kutu mt-son" data-mt="final">🏁 GÜNÜN SON SERİSİ ' + yr + '</button>'
            : !f.bitti ? '<div class="mt-kutu mt-final"><span><small>🏁 SON SERİ · sonunda hep birlikte BÜYÜK ATLAYIŞ</small><b>' + fAtan + '/' + n + ' attı</b></span><button type="button" data-mt="final-git">🚀 ' + (fAtan >= n ? 'BÜYÜK ATLAYIŞ!' : 'Şimdi atla') + '</button><button type="button" data-mt="final-iptal" title="Son seriyi iptal et">✕</button></div>'
            : '<button type="button" class="mt-kutu mt-son izle" data-mt="final-izle">🎆 Finali tekrar izle</button>';
        // v538: tur görevi (gerekirse yeni görev çekilir) + mega rampa
        const yr2 = typeof yeniRozet === 'function' ? yeniRozet('2027-01-09') : '';
        let gv = null; if (ayar().gorev) { const once = st.gorev && st.gorev.tur === st.tur; gv = gorevAl(st); if (!once) yaz(A_GUN(), st); }
        const hv = havaOf(st), mg = st.mega || { p: 0, r: [] }, mh = megaHedef(n);
        const gorevHtml = gv ? '<div class="mt-kutu mt-gorev" title="Sınıfın ortak görevi: olunca sürpriz hava + mega rampaya 3 parça"><small>🎯 ' + st.tur + '. TUR GÖREVİ ' + yr2 + '</small><b>' + esc(gorevYazi(gv)) + '</b><small' + (gv.tamam ? ' class="ok">✅ TAMAM!' : '>' + Math.min(gv.say, gv.hedef) + ' / ' + gv.hedef) + '</small>' + (hv ? '<small class="hv">' + HAVA[hv][0] + ' ' + HAVA[hv][1] + '</small>' : '') + '</div>' : (hv ? '<div class="mt-kutu mt-gorev"><small class="hv">' + HAVA[hv][0] + ' ' + HAVA[hv][1] + '</small></div>' : '');
        // v555 🎤 şov isteği + 🦖 kanyon kaçışı
        const yr3 = typeof yeniRozet === 'function' ? yeniRozet('2027-01-15') : '';
        if (_istek && (!s || _istek.key !== kimlik(s))) _istek = null;
        const istekHtml = s && ayar().istek ? '<div class="mt-kutu mt-istek" title="Seriden önce bir istek seç: tutarsa havai fişek, 🔧 ve tribün coşkusu"><small>🎤 ŞOV İSTEĞİ · ' + esc(buyuk(ilkAd(s.ad))) + ' ne yapsın? ' + yr3 + '</small><div class="mt-istek-b">'
            + Object.keys(ISTEK).map((k) => { const x = ISTEK[k], sa = istekSart(k, ortalama(s)); return '<button type="button" data-mt="istek-' + k + '" class="' + (_istek && _istek.tip === k ? 'on' : '') + '" title="Tutarsa 🔧 +' + x.p + '">' + x.ik + ' ' + x.ad + '<small>' + esc(sa.yazi) + '</small></button>'; }).join('') + '</div></div>' : '';
        const kc = kac(K), bl = bolumOf(kc);
        let kacHtml = '', kacBar = '';
        if (kc) {
            const yuz = (v) => Math.max(2, Math.min(94, Math.round((v + kc.g0) / Math.max(1, kc.L + kc.g0) * 92) + 2));
            // harita tribün kutusunun içinde üçüncü çubuk (HUD Skor Gir panelinin altına taşmasın); ayrı kutu yalnız iş varken
            kacBar = '<small style="margin-top:4px" class="mt-kac-bas">' + bl.ik + ' KANYON KAÇIŞI · BÖLÜM ' + (kc.no + 1) + ': ' + esc(buyuk(bl.ad)) + ' · ' + (kc.bitti ? '✅ kaçtınız!' : kc.yak ? '😱 ' + esc(bl.kim) + ' YETİŞTİ!' : Math.max(0, Math.round(kc.B - kc.C)) + ' m geride · 🏁 ' + Math.max(0, Math.round(kc.L - kc.B)) + ' m' + (kc.yolTur === st.tur && kc.yol ? ' · ' + (kc.yol === 'kisa' ? '⚡ kısa yol' : '🛣️ uzun yol') : '')) + ' ' + yr3 + '</small>'
                + '<div class="mt-kac-yol' + (kc.yak ? ' yak' : '') + '" aria-label="Kaçış haritası"><i class="c" style="left:' + (kc.bitti ? 2 : yuz(kc.C)) + '%">' + bl.ik + '</i><i class="b" style="left:' + (kc.bitti ? 94 : yuz(kc.B)) + '%">🏍️</i><i class="f">🏁</i></div>';
            const yolSor = !kc.bitti && kc.yolSor === st.tur && kc.yolTur !== st.tur;
            if (kc.bitti) kacHtml = '<div class="mt-kutu mt-kac"><small>' + bl.ik + ' BÖLÜM ' + (kc.no + 1) + ' TAMAM · devamı gelecek derste: ' + bolumOf({ no: kc.no + 1 }).ik + ' ' + esc(bolumOf({ no: kc.no + 1 }).ad) + '</small><button type="button" data-mt="kac-sonraki">▶ Sonraki bölümü şimdi başlat</button></div>';
            else if (kc.yak) kacHtml = '<div class="mt-kutu mt-kac yak"><button type="button" class="mt-kac-dug" data-mt="kac-kac">📣 ' + esc(bl.kim) + ' YETİŞTİ! HEP BİRLİKTE: KAÇ!!!</button></div>';
            else if (yolSor) kacHtml = '<div class="mt-kutu mt-kac"><div class="mt-kac-sec"><small>🛤️ YOL AYRIMI · sınıf seçsin ' + yr3 + '</small><button type="button" data-mt="kac-kisa">⚡ Kısa yol<small>bitiş yakın · ' + esc(bl.kim.toLocaleLowerCase('tr-TR')) + ' bu tur hızlı</small></button><button type="button" data-mt="kac-uzun">🛣️ Uzun yol<small>bitiş uzak · ' + esc(bl.kim.toLocaleLowerCase('tr-TR')) + ' bu tur yavaş</small></button></div></div>';
            if (G && !_kilit && !G.final && kc.selam !== bugun()) {
                const ilk = kc.B === 0; kc.selam = bugun(); yaz(A_KAL(), K);
                G.bant = { m: bl.ik + ' BÖLÜM ' + (kc.no + 1) + ': ' + buyuk(bl.ad), alt: ilk ? bl.giris : 'Kaldığımız yerden: ' + bl.kim.toLocaleLowerCase('tr-TR') + ' ' + Math.max(0, Math.round(kc.B - kc.C)) + ' m geride!', t: performance.now(), sure: 3400, renk: '#ff9a5a' };
            }
        }
        if (G && !_kilit && !G.final) { const h = kacQ(kc); if (!G.kacG) G.kacG = { q: 0, h: 0, tip: bl.id }; G.kacG.h = kc ? h : 0; G.kacG.tip = bl.id; }
        $('mt-ust').innerHTML = '<div class="mt-kutu mt-arena"><b>' + A.ik + ' ' + esc(buyuk(A.ad)) + '</b></div>'
            + '<div class="mt-kutu mt-cos"><div style="flex:1"><small>TRİBÜN COŞKUSU → ' + (K.arena + 1 < ARENA.length ? 'yeni arena: ' + ARENA[K.arena + 1].ik + ' ' + esc(ARENA[K.arena + 1].ad) : 'büyük final arenası') + '</small><div class="mt-bar"><i style="width:' + Math.min(100, Math.round(K.cosku / hed * 100)) + '%"></i></div>'
            + '<small style="margin-top:4px">🛝 MEGA RAMPA ' + mg.p + '/' + mh + ' · dolunca dev rampadan uçuş ' + yr2 + '</small><div class="mt-bar mega"><i style="width:' + Math.min(100, Math.round(mg.p / mh * 100)) + '%"></i></div>' + kacBar + '</div></div>'
            + gorevHtml
            + (s ? '<div class="mt-kutu mt-sira" data-km-secici data-km-atti="' + attiIdx + '" title="Dokun: kim atacak?"><span class="mt-kask" style="background:' + (sus.kask ? '#f8d81c' : sus.renk) + '"></span><span><small>SIRADA · ' + st.tur + '. TUR · ' + tamam + '/' + n + '</small><b>' + esc(buyuk(ilkAd(s.ad))) + '</b><small class="mt-gp">' + ((ARAC.find((x) => x.id === sus.arac) || ARAC[0]).ik) + ' 🎓 ' + esc(UNVAN(sus.kariyer)) + ' · 🔧 ' + sus.p + (sonrakiParca ? ' · ' + sonrakiParca.ik + ' ' + esc(sonrakiParca.ad) + ' ' + (sonrakiParca.p - sus.p) + ' kaldı' : ' · garaj tamam') + '</small></span>' + (sonraki.length ? '<span class="mt-sonra">sonra: ' + sonraki.join(' · ') + '</span>' : '') + '</div>' : '<div class="mt-kutu mt-sira" data-km-secici data-km-atti="' + attiIdx + '"><span><small>' + st.tur + '. TUR</small><b>SPORCU SEÇ</b></span></div>')
            + kacHtml + istekHtml + oyHtml + finalHtml
            + '<div class="mt-dug"><button type="button" data-mt="garaj" title="Kendi motorum">🏍️ Garaj ' + yr + '</button><button type="button" data-mt="kareler" title="Günün kareleri">🖼️</button><button type="button" data-mt="nasil" title="Hareketler">📜</button><button type="button" data-mt="ayar" title="Ayarlar">⚙️</button><button type="button" id="mt-yeni-btn" data-mt="yeni" title="Turu baştan başlat">↺</button></div>';
        if (G && !_kilit && !G.final && !G.mega) { G.hava = hv; G.megaR = mg.r || []; G.megaH = mh; }
        if (G && !_kilit && !G.final) { G.arena = K.arena; G.sus = sus; G.renk = sus ? sus.renk : '#e84a3a'; G.ad = s ? buyuk(ilkAd(s.ad)) : ''; if (ayar().oy && G.engeller && G.engeller[1] !== (_oy.sec || _oy.a)) oyUygula(); }
    }
    const TABLO = [['X', 's', 'Çifte takla · burgulu takla · süpermen takla 💥💥'], ['10', 's', 'Takla · öne takla · 360 burgu 💥💥'], ['9', 's', 'Süpermen · mum duruşu · uçan adam 💥'], ['8', 'k', 'Eller havada · bacak savurma · kankan 💥'], ['7', 'k', 'Şaha kalkış · tek ayak · yan yatış 💥'], ['6 · 5', 'm', 'Temiz atlayış · topuk vuruşu · el sallama'], ['4 · 3', 'y', 'Zor geçer · ayağı kayar · seke seke'], ['2 · 1', 'b', 'Mindere düşer · zıplar · sürücü uçar'], ['M', 'x', 'Kaza · motor stop eder · motor kaçar 👍']];
    function kartAc(icHtml, sesli) {
        const p = panel(); if (!p) return; const sh = p.querySelector('.mt-sahne'); if (!sh) return; kartKapat();
        const d = document.createElement('div'); d.className = 'mt-kart'; d.id = 'mt-kart'; d.innerHTML = '<div class="mt-kart-ic">' + icHtml + '</div>'; sh.appendChild(d);
        d.addEventListener('click', (e) => { if (e.target === d) kartKapat(); });
        if (sesli && !sessiz()) { try { if (_klip) _klip.pause(); _klip = new Audio('/ses/kural/motor.mp3?v=2'); const pr = _klip.play(); if (pr && pr.catch) pr.catch(() => { }); } catch (e) { } }
        return d;
    }
    let _nasilAcik = false;
    function kartKapat() { const k = $('mt-kart'); if (k) k.remove(); _nasilAcik = false; if (!(G && G.final)) finalSinif(false); }
    function nasilAc(sesli) {
        const d = kartAc('<h3>🏍️ PİKSEL MOTOR GÖSTERİSİ</h3><p>Her ok bir atlayış! Puan ne kadar yüksekse hareket o kadar çılgın; her puanın birkaç hareketi var, 7 ve üstünde engel PATLAR. Herkesin okları tribünü coşturur; coşku dolunca yeni arena açılır.</p><p>💥 <b>KOMBO:</b> art arda iki sarı (9·10·X) = KOMBO, üç sarı = SÜPER KOMBO! 🙋 Bekleyenler ortadaki engeli seçer. 🏍️ Her seri ve takla garaja 🔧 puan verir: alev boya, altın kask, pelerin, kanatlar… 🏁 Günün son serisinde herkes atınca hep birlikte BÜYÜK ATLAYIŞ!</p><p>🚲 <b>YENİ ARAÇLAR:</b> garajın 🔧 puanıyla BMX, ATV, jet-ski ve uzay motoru açılır, herkes kendi aracını seçer. 🎓 <b>DUBLÖR KARİYERİ:</b> her derste yeni bir imza hareketi öğrenirsin (kasırga, kalp izi, okçu pozu…); serinin en iyi okunda yaparsın. 🏙️🌲🦖🎡 Yeni mekânlar: çatılar, orman, dinozor vadisi, lunapark.</p><p>🛝 <b>MEGA RAMPA:</b> 5 ve üstü her ok rampaya bir parça ekler (sarı iki). Dolunca son parçayı koyan dev rampadan uçar! 🎯 Her turun bir sınıf görevi var; olursa sürpriz hava: gece, yağmur, kar ya da rüzgâr. 📺 Güzel atlayışlar seri sonunda TEKRAR gösterilir, 🖼️ herkesin en güzel anı günün karesi olur.</p><p>🎤 <b>ŞOV İSTEĞİ:</b> atmadan önce bir istek seç (Kolay, Cesur, Çılgın; şart herkesin kendi seviyesine göre). Tutarsa havai fişek ve 🔧, tutmazsa yine alkış! 🦖 <b>KANYON KAÇIŞI:</b> oklarınız motoru öne taşır, arkadan bir canavar gelir. Tur bitince sınıf yol seçer: ⚡ kısa ya da 🛣️ uzun. Canavar yetişirse hep birlikte <b>KAÇ!</b> diye bağırın. Bölüm bitmezse devamı gelecek derste!</p><div class="mt-tablo">'
            + TABLO.map((r) => '<div><b class="' + r[1] + '">' + r[0] + '</b>' + r[2] + '</div>').join('') + '</div>' + (ayar().kolay ? '<p style="font-size:13px;color:#a9a4d8">Kolaylık açık: yeni başlayanların zayıf okları bir-iki hareket yukarı sayılır.</p>' : '')
            + '<div class="mt-btn"><button type="button" data-k="kapat">▶ Başlayalım</button><button type="button" class="ikinci" data-k="dinle">🔊 Dinle</button></div>', sesli);
        if (!d) return; _nasilAcik = true; d.querySelector('[data-k="kapat"]').onclick = () => { kartKapat(); if (_klip) try { _klip.pause(); } catch (e) { } }; d.querySelector('[data-k="dinle"]').onclick = () => { try { if (_klip) _klip.pause(); _klip = new Audio('/ses/kural/motor.mp3?v=2'); _klip.play().catch(() => { }); } catch (e) { } };
    }
    function ayarAc() {
        const a = ayar(), K = kal();
        const d = kartAc('<h3>⚙️ Motor Gösterisi ayarları</h3><p>Kolaylık: ortalaması düşük çocuğun zayıf okları bir-iki hareket yukarı sayılır (9, 10, X ve M değişmez).</p><div class="mt-btn"><button type="button" data-k="kolay" class="' + (a.kolay ? 'on' : 'ikinci') + '">' + (a.kolay ? '✓ Kolaylık açık' : 'Kolaylık kapalı') + '</button><button type="button" data-k="oy" class="' + (a.oy ? 'on' : 'ikinci') + '">' + (a.oy ? '✓ Bekleyenler engel seçer' : 'Engel seçimi kapalı') + '</button><button type="button" data-k="tekrar" class="' + (a.tekrar ? 'on' : 'ikinci') + '">' + (a.tekrar ? '✓ 📺 Anın tekrarı' : 'Tekrar kapalı') + '</button><button type="button" data-k="gorev" class="' + (a.gorev ? 'on' : 'ikinci') + '">' + (a.gorev ? '✓ 🎯 Tur görevi' : 'Görev kapalı') + '</button><button type="button" data-k="istek" class="' + (a.istek ? 'on' : 'ikinci') + '">' + (a.istek ? '✓ 🎤 Şov isteği' : 'Şov isteği kapalı') + '</button><button type="button" data-k="kac" class="' + (a.kac ? 'on' : 'ikinci') + '">' + (a.kac ? '✓ 🦖 Kanyon kaçışı' : 'Kanyon kaçışı kapalı') + '</button></div>'
            + '<p>Arena (açılanlar + yeni mekânlar):</p><div class="mt-btn">' + ARENA.map((A, i) => (i < Math.max(1, K.acik) || i >= 6) ? '<button type="button" data-ar="' + i + '" class="' + (i === K.arena ? 'on' : 'ikinci') + '">' + A.ik + ' ' + esc(A.ad) + (i >= 6 && i >= Math.max(1, K.acik) ? ' ✨' : '') + '</button>' : '').join('') + '</div><div class="mt-btn"><button type="button" data-k="kapat">Tamam</button></div>');
        if (!d) return;
        d.querySelector('[data-k="kolay"]').onclick = () => { const x = ayar(); x.kolay = !x.kolay; yaz(A_AYAR, x); ayarAc(); };
        d.querySelector('[data-k="oy"]').onclick = () => { const x = ayar(); x.oy = !x.oy; yaz(A_AYAR, x); if (G && !_kilit) { G.engeller = engelSec(G.arena); oyUygula(); } hud(); ayarAc(); };
        ['tekrar', 'gorev', 'istek', 'kac'].forEach((k) => { d.querySelector('[data-k="' + k + '"]').onclick = () => { const x = ayar(); x[k] = !x[k]; yaz(A_AYAR, x); hud(); ayarAc(); }; });
        d.querySelectorAll('[data-ar]').forEach((b) => b.onclick = () => { const k = kal(); k.arena = +b.dataset.ar; yaz(A_KAL(), k); if (G) { G.arena = k.arena; G.engeller = engelSec(k.arena); if (ayar().oy && _oy) G.engeller[1] = _oy.sec || _oy.a; G.durum = []; } hud(); ayarAc(); });
        d.querySelector('[data-k="kapat"]').onclick = kartKapat;
    }
    function yeniSor() {
        const f = () => { const st = gun(); st.tur = 1; st.atan = {}; st.takla = {}; yaz(A_GUN(), st); hud(); };
        if (typeof onayIste === 'function' && !document.fullscreenElement) onayIste('Motor Gösterisi turu baştan başlasın mı?<br><small>Açılan arenalar ve tribün coşkusu silinmez.</small>', f, 'Baştan başla', 'Vazgeç'); else f();
    }

    /* ================================================================ v538 🖼️ GÜNÜN KARELERİ (kolaj; liste sırası, sıralama yok) */
    function karelerAc() {
        const K = kareler().l, l = liste(), oran = G ? (G.W / H).toFixed(3) : '2.2';
        const sira = l.map((s) => K[kimlik(s)]).filter(Boolean).concat(Object.keys(K).filter((k) => !l.some((s) => kimlik(s) === k)).map((k) => K[k]));
        const ic = sira.length ? '<div class="mt-kareler">' + sira.map((b, i) => '<figure style="--r:' + ((i % 3) - 1) * 1.2 + 'deg;--o:' + oran + '"><img alt="' + esc(b.ad) + '" src="' + b.img + '"><figcaption><b style="border-bottom:3px solid ' + esc(b.renk) + '">' + esc(b.ad) + '</b><small>' + esc(b.m || '') + '</small></figcaption></figure>').join('') + '</div>'
            : '<p>Henüz kare yok. İlk atlayışlardan sonra herkesin en güzel anı burada olacak!</p>';
        const d = kartAc('<h3>🖼️ GÜNÜN KARELERİ</h3><p>Herkesin bugünkü en güzel anı.</p>' + ic + '<div class="mt-btn"><button type="button" data-k="kapat">Tamam</button></div>');
        if (!d) return; d.querySelector('.mt-kart-ic').classList.add('genis'); d.querySelector('[data-k="kapat"]').onclick = kartKapat;
    }

    /* ================================================================ v531 GARAJ kartı */
    let _garajRaf = 0;
    function garajAc(sp) {
        const s = sp || siradaki(); if (!s) { if (typeof kmOyunSporcuSeciciAc === 'function') kmOyunSporcuSeciciAc(); return; }
        const sus = susOf(s), sonrakiP = PARCA.find((x) => sus.p < x.p), kar = (garaj()[kimlik(s)] || {}).kar || { n: 0, gs: 0 }, yr = typeof yeniRozet === 'function' ? yeniRozet('2027-01-10') : '';
        const d = kartAc('<h3>🏍️ GARAJ · ' + esc(buyuk(ilkAd(s.ad))) + '</h3><div class="mt-garaj"><canvas width="80" height="80" aria-label="Araç"></canvas><div style="display:grid;gap:8px"><p style="text-align:left">🔧 <b>' + sus.p + '</b> puan' + (sonrakiP ? ' · sonraki parça ' + sonrakiP.ik + ' ' + esc(sonrakiP.ad) + ': <b>' + (sonrakiP.p - sus.p) + '</b> kaldı' : ' · bütün parçalar açık!') + '</p><p style="text-align:left;font-size:13px;color:#a9a4d8">Her seri +1, her takla +1. Kombolar daha çok takla sayılır.</p><div class="mt-renk">'
            + GRENK.map((r) => '<button type="button" data-renk="' + r + '" class="' + (r === sus.renk ? 'on' : '') + '" style="background:' + r + '" aria-label="Renk"></button>').join('') + '</div></div></div>'
            + '<div class="mt-arac" role="group" aria-label="Araç seç"><b>ARACIM ' + yr + '</b>' + ARAC.map((x) => { const acik = sus.p >= x.p; return '<button type="button" data-arac="' + x.id + '" class="' + (x.id === sus.arac ? 'on' : acik ? '' : 'kilit') + '"' + (acik ? '' : ' aria-disabled="true"') + '>' + (acik ? x.ik : '🔒') + ' ' + esc(x.ad) + (acik ? '' : '<small>' + x.p + ' 🔧</small>') + '</button>'; }).join('') + '</div>'
            + '<div class="mt-parca">' + PARCA.map((x) => '<div class="' + (sus[x.id] ? '' : 'kilit') + '">' + (sus[x.id] ? x.ik : '🔒') + ' ' + esc(x.ad) + '<small>' + (sus[x.id] ? 'açık' : x.p + ' 🔧') + '</small></div>').join('') + '</div>'
            + '<div class="mt-kar"><b>🎓 DUBLÖR KARİYERİ · ' + esc(buyuk(UNVAN(kar.n))) + ' ' + yr + '</b><small>' + (kar.gs || 0) + ' ders · her derste yeni bir imza hareketi öğrenir, serinin en iyi okunda yapar</small><div class="mt-kar-l">'
            + IMZA.map((m, i) => '<span class="' + (i < kar.n ? 'on' : '') + '">' + (i < kar.n ? m.ik + ' ' + esc(m.ad) : i === kar.n ? '🔒 sonraki derste' : '🔒 ???') + '</span>').join('') + '</div></div>'
            + '<div class="mt-btn"><button type="button" data-k="kapat">Tamam</button></div>');
        if (!d) return;
        finalSinif(true); const ic = d.querySelector('.mt-kart-ic'); ic.style.maxHeight = 'calc(100% - 8px)'; ic.style.overflow = 'auto';
        d.querySelectorAll('[data-arac]').forEach((b) => b.onclick = () => { const x = ARAC.find((a) => a.id === b.dataset.arac); if (!x || susOf(s).p < x.p) { ton(150, 0.1, 0, 'square', 0.05); return; } const g = garaj(), k = kimlik(s); g[k] = g[k] || {}; g[k].arac = x.id; yaz(A_GAR, g); [660, 880].forEach((f, j) => ton(f, 0.08, j * 0.07, 'square', 0.05)); hud(); garajAc(s); });
        const cv = d.querySelector('canvas'), X = cv.getContext('2d'); X.imageSmoothingEnabled = false;
        const ciz = (now) => { if (!cv.isConnected) return; _garajRaf = requestAnimationFrame(ciz); const t = now / 1000, z = susOf(s); X.clearRect(0, 0, 80, 80); X.fillStyle = '#2a2650'; X.fillRect(0, 70, 80, 10); motorCiz(X, 22, 70 - Math.abs(Math.sin(t * 2)) * 4, Math.sin(t * 2) * 0.06, 1, pozCanli('eller', t), z.renk, null, t * 6, Object.assign({}, z, { t, ucus: true })); if (z.egzoz && Math.floor(t * 12) % 2) { X.fillStyle = '#f89a2a'; X.fillRect(8, 56, 5, 3); X.fillStyle = '#f8d81c'; X.fillRect(5, 57, 3, 2); } };
        cancelAnimationFrame(_garajRaf); _garajRaf = requestAnimationFrame(ciz);
        d.querySelectorAll('[data-renk]').forEach((b) => b.onclick = () => { const g = garaj(), k = kimlik(s); g[k] = g[k] || {}; g[k].renk = b.dataset.renk; yaz(A_GAR, g); ton(660, 0.08, 0, 'square', 0.05); hud(); garajAc(s); });
        d.querySelector('[data-k="kapat"]').onclick = kartKapat;
    }

    /* ================================================================ v531 GÜNÜN SON SERİSİ + BÜYÜK ATLAYIŞ
       Kullanıcı: "günün son serisi atışı diye bir seçenek ekle, finali mükemmel yapalım, buton olarak gözüksün". Düğmeye basılınca
       herkes son serisini atar; son çocuk da atınca (STANDING: karar herkes attıktan sonra) hep birlikte BÜYÜK ATLAYIŞ: bütün motorlar
       sırayla otobüs dizisinin üstünden uçar (otobüs sayısı = günün taklası), sonra havai fişeklerle her çocuğun adı gökyüzüne yazılır. */
    function finalBaslat() {
        if (_kilit) return; const st = gun(); st.final = { atan: {}, bitti: false }; yaz(A_GUN(), st);
        if (G) G.bant = { m: '🏁 GÜNÜN SON SERİSİ!', alt: 'herkes son kez atıyor · sonunda hep birlikte BÜYÜK ATLAYIŞ', t: performance.now(), sure: 2600, renk: '#f8d81c' };
        [392, 523, 659, 784].forEach((f, j) => ton(f, 0.16, j * 0.1, 'square', 0.05)); hud();
    }
    function finalGit() {
        if (_kilit) return; const st = gun(); if (!st.final) return;
        const bekleyen = atabilenler().filter((x) => !st.final.atan[kimlik(x)]).length;
        const git = () => { const s2 = gun(); s2.final = s2.final || { atan: {} }; s2.final.bitti = true; yaz(A_GUN(), s2); kilitle(true); buyukAtlayis(() => { kilitle(false); hud(); }); };
        if (bekleyen && typeof onayIste === 'function' && !document.fullscreenElement) onayIste(bekleyen + ' çocuk son serisini henüz atmadı.<br>Büyük atlayış yine de başlasın mı?', git, 'Başlasın', 'Bekle'); else git();
    }
    function buyukAtlayis(done) {
        if (!G) { if (done) done(); return; }
        const st = gun(), l = atabilenler(), POZL = ['super', 'eller', 'ucan', 'kankan', 'selam', 'mum', 'nac', 'topuk'];
        const rid = l.map((s, i) => { const sus = susOf(s), tk = st.takla[kimlik(s)] || 0; return { ad: buyuk(ilkAd(s.ad)), renk: sus.renk, sus, takla: Math.min(3, tk), poz: POZL[i % POZL.length] }; });
        const topT = l.reduce((a, s) => a + (st.takla[kimlik(s)] || 0), 0), N = Math.max(3, Math.min(12, 3 + Math.floor(topT / 2))), n = Math.max(1, rid.length);
        const RX = 150, BX = RX + 62, LX = BX + N * 34 + 8;
        zTemizle(); kartKapat(); G.mega = null; G.tekrar = null; G.ak = null; G.kutlama = null; G.bant = null; G.yazi = null; G.kam = 0; G.parc = []; G.halka = []; G.iz = []; G.hedefHiz = 1; G.hedefZoom = 1; G.hiz = 1; G.zoom = 1;
        finalSinif(true);
        G.final = { t0: G.saat, rid, N, topT, kombo: st.kombo || 0, gap: Math.max(0.24, Math.min(0.55, 5.5 / n)), RX, BX, LX, D: LX + 12 - (RX + 50), boy: 52 + N * 4, Tf: 1.25 + N * 0.06, say: -1, isim: [], olay: {}, done };
        G.final.Tin = 3.2 + (n - 1) * G.final.gap + 0.35 + 0.22 + G.final.Tf; G.final.Tad = G.final.Tin + 2.6; G.final.Tson = G.final.Tad + n * 0.5 + 3.4;
    }
    function finalCiz(t, dts, now) {
        const F = G.final, T = (G.saat - F.t0) / 1000, W = G.W, X = G.x, n = F.rid.length, kursu = F.LX + 120, kz = Math.min(1, W / kursu), yer = ZEMIN + 8;
        const ekran = (wx, wy) => [wx * kz, yer + (wy - yer) * kz];
        // olaylar (bir kez)
        const bir = (k, f) => { if (!F.olay[k]) { F.olay[k] = 1; f(); } };
        const s = T < 0.8 ? 0 : T < 1.6 ? 1 : T < 2.4 ? 2 : T < 3.2 ? 3 : 4; if (s !== F.say) { F.say = s; if (s < 3) ton(440, 0.18, 0, 'square', 0.07); else if (s === 3) { ton(880, 0.4, 0, 'square', 0.08); motorSes(1.2); SES.tezahurat(); } }
        if (T > F.Tin + 0.4) bir('bas', () => { G.bant = { m: '🎆 BÜYÜK ATLAYIŞ BAŞARILDI!', alt: F.N + ' otobüs · ' + F.topT + ' takla' + (F.kombo ? ' · ' + F.kombo + ' kombo' : '') + ' · hep birlikte', t: performance.now(), sure: 2600, renk: '#7cff6b' }; SES.tezahurat(); [523, 659, 784, 1046, 1318].forEach((f, j) => ton(f, 0.16, j * 0.09, 'square', 0.06)); });
        G.kam = 0; G.cosku = Math.min(1, 0.4 + T * 0.1); arka(t);
        const gece = Math.max(0, Math.min(0.55, (T - F.Tad + 1.2) * 0.4)); if (gece > 0) { X.fillStyle = 'rgba(5,4,20,' + gece.toFixed(3) + ')'; X.fillRect(0, 0, W, H); }
        X.save(); if (G.sars > 0) { X.translate(Math.round((Math.random() - 0.5) * G.sars), Math.round((Math.random() - 0.5) * G.sars)); G.sars *= 0.86; if (G.sars < 0.5) G.sars = 0; }
        X.translate(0, yer * (1 - kz)); X.scale(kz, kz);
        // pist: büyük rampa, otobüs dizisi, ateş çemberleri, iniş rampası, bitiş
        for (let i = 0; i < 50; i++) { const h = Math.round(30 * i / 50); fr(F.RX + i, yer - h, 1, h, i % 6 ? '#a0682b' : '#7a4a20'); fr(F.RX + i, yer - h, 1, 1, '#d8a060'); }
        for (let i = 0; i < F.N; i++) { const ox = F.BX + i * 34; fr(ox, ZEMIN - 12, 30, 20, '#f8b83a'); fr(ox, ZEMIN - 12, 30, 2, '#ffd870'); for (let w = 0; w < 4; w++) fr(ox + 3 + w * 7, ZEMIN - 8, 5, 5, '#7de0f8'); fr(ox + 4, ZEMIN + 6, 5, 4, '#1b1b2a'); fr(ox + 21, ZEMIN + 6, 5, 4, '#1b1b2a'); }
        const yay = (x) => { const q = (x - (F.RX + 50)) / F.D; return (yer - 30) - F.boy * 4 * q * (1 - q) + 6 * q - 18; };
        [0.25, 0.5, 0.75].forEach((p, j) => { const cx = F.RX + 50 + F.D * p, cy = yay(cx); for (let a = 0; a < 40; a++) { const r = a / 40 * Math.PI * 2, f = Math.floor(t * 12 + a) % 3; fr(cx + Math.cos(r) * 15 - 1, cy + Math.sin(r) * 22 - 1, 3, 3, f ? '#f8b83a' : '#e84a3a'); } if (Math.random() < 0.3) parca({ x: cx + (Math.random() - 0.5) * 30, y: cy + 20, vx: 0, vy: -20, l: 0.4, s: 2, g: -10, tip: 'ates' }); });
        for (let i = 0; i < 50; i++) { const h = Math.round(30 * (1 - i / 50)); fr(F.LX + i, yer - h, 1, h, i % 6 ? '#a0682b' : '#7a4a20'); fr(F.LX + i, yer - h, 1, 1, '#d8a060'); }
        for (let y = 138; y < yer; y += 4) for (let x = 0; x < 8; x += 4) fr(F.LX + 90 + x + ((y / 4) % 2) * 4, y, 4, 4, ((x + y) / 4) % 2 ? '#fff' : '#111');
        // motorlar
        let basladi = 0; F.rid.forEach((r, i) => { if (T >= 3.2 + i * F.gap) basladi++; });
        const adlar = [];
        for (let i = n - 1; i >= 0; i--) {
            const r = F.rid[i], Ti = T - (3.2 + i * F.gap);
            let x, y, aci = 0, P = POZ.sur, uc = false;
            if (Ti < 0) { const j = i - basladi; x = 110 - j * 30; if (x < -40) continue; y = ZEMIN; P = POZ.sur; if (T > 2.4 && Math.random() < 0.3) parca({ x: x + 2, y: ZEMIN - 2, vx: -20, vy: -6, l: 0.4, s: 2, buyu: 4, g: -8, tip: 'duman', renk: '#8a8698' }); }
            else if (Ti < 0.35) { const q = Ti / 0.35; x = 110 + (F.RX - 110) * q; y = ZEMIN; P = pozKar(POZ.sur, POZ.hucum, q); }
            else if (Ti < 0.57) { const q = (Ti - 0.35) / 0.22; x = F.RX + 50 * q; y = ZEMIN - 30 * q; aci = -0.5 * q; P = POZ.cok; }
            else if (Ti < 0.57 + F.Tf) {
                const q = (Ti - 0.57) / F.Tf; x = F.RX + 50 + F.D * q; y = yay(x) + 18; uc = true;
                const p0 = Math.min(1, Math.max(0, (q - 0.08) / 0.8));
                if (r.takla) { aci = -Math.PI * 2 * r.takla * yumus(p0); P = pozCanli('top', t); } else { aci = -0.45 * (1 - q) + 0.25 * q; const Pt = pozCanli(r.poz, t); P = q < 0.15 ? pozKar(POZ.cok, Pt, q / 0.15) : q < 0.85 ? Pt : pozKar(Pt, POZ.cok, (q - 0.85) / 0.15); }
                bir('u' + i, () => { if (i < 6 || i % 3 === 0) ton(220 + (i % 5) * 30, 0.12, 0, 'triangle', 0.04); });
                if (r.sus.gokkusagi) GOKKUSAGI.forEach((c, j) => parca({ x: x + 2, y: y - 24 + j * 2, vx: -6, vy: 0, l: 0.5, s: 2, g: 0, renk: c }));
                if (r.sus.egzoz && Math.random() < 0.7) parca({ x: x + 2, y: y - 8, vx: -40, vy: 0, l: 0.25, s: 3, g: -20, tip: 'ates' });
                if (q > 0.45 && q < 0.55) bir('o' + i, () => kivilcim(x + 12, y - 30, 10, ['#f8d81c', '#fff', r.renk], 90));
            } else { const q = Math.min(1, (Ti - 0.57 - F.Tf) / 1.4); x = F.LX + 12 + 230 * q; y = ZEMIN - 24 * Math.max(0, 1 - q * 3); P = pozCanli(q < 0.6 ? 'eller' : 'selam', t);
                bir('i' + i, () => { SES.inis(); kivilcim(x + 4, yer - 24, 8, ['#d8c8a8', '#fff'], 40); if (r.takla) havaiFisek(1); }); if (x > kursu + 40) continue; }
            fr(x - 10, ZEMIN + 7, 44, 2, 'rgba(0,0,0,.3)');
            motorCiz(X, x, y, aci, 1, P, r.renk, null, x / 3, Object.assign({}, r.sus, { t, ucus: uc }));
            if (uc || (Ti >= 0 && Ti < 0.57)) adlar.push([r, ekran(x + 12, y - 62)]);
        }
        // isim havai fişekleri: gökyüzüne her çocuğun adı
        if (T > F.Tad) F.rid.forEach((r, i) => { if (T > F.Tad + i * 0.5) bir('a' + i, () => { const sl = i % 6, sx = W * (0.2 + 0.3 * (sl % 3)) + (Math.random() - 0.5) * 30, sy = 34 + Math.floor(sl / 3) * 42 + (Math.random() - 0.5) * 10, wx = sx / kz, wy = yer + (sy - yer) / kz; for (let j = 0; j < 44; j++) { const a = j / 44 * Math.PI * 2, v = (70 + Math.random() * 50) / kz; parca({ x: wx, y: wy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 0.9 + Math.random() * 0.5, s: 3 / kz, g: 40 / kz, renk: [r.renk, '#fff', '#f8d81c'][j % 3] }); } SES.fisek(); F.isim.push({ m: r.ad, renk: r.renk, x: sx, y: sy, t: T }); }); });
        parcaCiz(dts);
        X.restore();
        adlar.forEach((a) => { const w = a[0].ad.length * 5 + 8; X.fillStyle = 'rgba(0,0,0,.55)'; X.fillRect(Math.round(a[1][0] - w / 2), Math.round(a[1][1] - 5), w, 10); yazi(a[0].ad, a[1][0], a[1][1], 7, a[0].renk); });
        F.isim.forEach((m) => { const q = (T - m.t) / 3.6; if (q < 1) { X.globalAlpha = q > 0.75 ? (1 - q) / 0.25 : 1; yazi(m.m, m.x, m.y - q * 8, q < 0.08 ? 8 + q * 100 : 16, m.renk); X.globalAlpha = 1; } });
        if (T < 3.2) { const m = ['3', '2', '1', 'GAAAZ!'][Math.min(3, Math.floor(T / 0.8))], q = (T % 0.8) / 0.8; X.fillStyle = 'rgba(10,8,22,.55)'; X.fillRect(0, 16, W, 58); yazi('🏁 BÜYÜK ATLAYIŞ · ' + F.N + ' OTOBÜS · ' + F.topT + ' TAKLA', W / 2, 28, 10, '#f8d81c'); yazi(m === 'GAAAZ!' ? 'HEP BİRLİKTE: GAAAZ!' : m, W / 2, 52, Math.round((m.length > 1 ? 18 : 30) * (1.25 - q * 0.25)), m === 'GAAAZ!' ? '#7cff6b' : '#fff'); }
        if (G.flas > 0.02) { X.fillStyle = 'rgba(255,244,214,' + G.flas.toFixed(3) + ')'; X.fillRect(0, 0, W, H); G.flas *= 0.86; } else G.flas = 0;
        if (G.bant) { const q = (now - G.bant.t) * _hz / G.bant.sure; if (q < 1) { X.fillStyle = 'rgba(10,8,22,.82)'; X.fillRect(W / 2 - 130, 60, 260, 40); yazi(G.bant.m, W / 2, 74, 12, G.bant.renk || '#f8d81c'); if (G.bant.alt) yazi(G.bant.alt, W / 2, 90, 8, '#c6e4f8'); } else G.bant = null; }
        if (T > F.Tson) {
            const f = F.done; G.final = null; G.parc = []; G.mx = 30; G.kam = 0; G.bekle = true; G.P = POZ.sur; G.aci = 0;
            const d = kartAc('<h3>🎆 BÜYÜK FİNAL!</h3><p>Bugün hep birlikte <b>' + F.topT + ' takla</b> attınız' + (F.kombo ? ', <b>' + F.kombo + ' kombo</b> yaptınız' : '') + '. ' + n + ' motor <b>' + F.N + ' otobüsün</b> üstünden uçtu!</p><p>Harika bir gösteriydi. 👏</p>' + (function () { const kc = ayar().kac ? kal().kac : null; if (!kc) return ''; const b = bolumOf(kc); return kc.bitti ? '<p>🏁 ' + b.ik + ' ' + esc(b.ad) + ' bölümünden kaçtınız! Devamı gelecek derste: ' + bolumOf({ no: kc.no + 1 }).ik + ' ' + esc(bolumOf({ no: kc.no + 1 }).ad) + '</p>' : '<p>📖 <b>Devamı gelecek derste…</b> ' + b.ik + ' ' + esc(b.kim.toLocaleLowerCase('tr-TR')) + ' hâlâ peşinizde, 🏁 ' + Math.max(0, Math.round(kc.L - kc.B)) + ' m kaldı!</p>'; })() + '<div class="mt-btn"><button type="button" data-k="kapat">👏 Alkışlar!</button><button type="button" class="ikinci" data-k="kareler">🖼️ Günün kareleri</button></div>');
            if (d) { finalSinif(true); d.querySelector('[data-k="kapat"]').onclick = kartKapat; d.querySelector('[data-k="kareler"]').onclick = () => { karelerAc(); finalSinif(false); }; }
            if (f) try { f(); } catch (e) { }
        }
    }

    /* ================================================================ kabuk */
    function mtSahneKur() {
        const p = panel(); if (!p) return;
        css(); zTemizle(); _kilit = false; finalSinif(false); if (G) { cancelAnimationFrame(G.raf); G = null; }
        p.innerHTML = '<div class="mt-sahne"><canvas aria-label="Motor gösterisi arenası"></canvas><div class="mt-ust" id="mt-ust"></div><div class="mt-hiz" id="mt-hiz"></div></div>';
        const cv = p.querySelector('canvas'), K = kal(), s = siradaki();
        G = { cv, x: cv.getContext('2d'), W: 400, kam: 0, mx: 30, my: ZEMIN, aci: 0, sx: 1, P: POZ.sur, saat: 0, hiz: 1, zoom: 1, hedefHiz: 1, hedefZoom: 1, iz: [], halka: [], flas: 0, yay: 0, durum: [], engeller: engelSec(K.arena), kutlama: null, patlama: 0, renk: s ? renkOf(s) : '#e84a3a', ad: s ? buyuk(ilkAd(s.ad)) : '', arena: K.arena, cosku: 0, parc: [], sars: 0, ak: null, yazi: null, bant: null, bekle: true, sonuc: null };
        boyutla(); try { const ro = new ResizeObserver(boyutla); ro.observe(p.querySelector('.mt-sahne')); G.ro = ro; } catch (e) { }
        p.onclick = (e) => { const b = e.target.closest ? e.target.closest('button[data-mt]') : null; if (!b) return; const m = b.dataset.mt;
            if (m === 'hiz') return hizSec(+b.dataset.h); if (m === 'gec') return gec();
            if (m === 'nasil') nasilAc(true); else if (m === 'kareler') karelerAc(); else if (m === 'ayar') ayarAc(); else if (m === 'yeni') yeniSor(); else if (m === 'garaj') garajAc();
            else if (m === 'oy-a' || m === 'oy-b') { if (_kilit || !_oy) return; _oy.sec = _oy[m.slice(3)]; oyUygula(); ton(880, 0.08, 0, 'square', 0.05); hud(); }
            else if (m === 'final') finalBaslat(); else if (m === 'final-git') finalGit(); else if (m === 'final-izle') { if (!_kilit) { kilitle(true); buyukAtlayis(() => { kilitle(false); hud(); }); } }
            else if (m === 'final-iptal') { const st = gun(); delete st.final; yaz(A_GUN(), st); hud(); }
            else if (m.indexOf('istek-') === 0) { if (_kilit) return; const sp = siradaki(), tip = m.slice(6); if (!sp || !ISTEK[tip]) return; _istek = _istek && _istek.tip === tip ? null : { key: kimlik(sp), tip }; if (_istek) { [523, 659, 784].forEach((f, j) => ton(f, 0.08, j * 0.06, 'square', 0.05)); if (G) G.tribun = performance.now(), G.tribunYazi = '🎤 İSTEK: ' + ISTEK[tip].ik + ' ' + ISTEK[tip].ad + '!'; } hud(); }
            else if (m === 'kac-kisa' || m === 'kac-uzun') { if (_kilit) return; const K = kal(), kc = kac(K), st = gun(); if (!kc || kc.yolTur === st.tur) return; kc.yol = m === 'kac-kisa' ? 'kisa' : 'uzun'; kc.yolTur = st.tur; kc.L = Math.round(kc.B + (kc.L - kc.B) * (kc.yol === 'kisa' ? 0.8 : 1.1)); yaz(A_KAL(), K); if (G) G.bant = { m: kc.yol === 'kisa' ? '⚡ KISA YOL: KANYONUN ÜSTÜNDEN!' : '🛣️ UZUN YOL: KÖPRÜDEN!', alt: kc.yol === 'kisa' ? 'bitiş yaklaştı · ama ' + bolumOf(kc).kim.toLocaleLowerCase('tr-TR') + ' bu tur hızlı' : 'bitiş uzadı · ' + bolumOf(kc).kim.toLocaleLowerCase('tr-TR') + ' bu tur yavaş', t: performance.now(), sure: 2200, renk: '#7cff6b' }; [392, 523, 659].forEach((f, j) => ton(f, 0.1, j * 0.08, 'square', 0.05)); hud(); }
            else if (m === 'kac-kac') { const K = kal(), kc = kac(K); if (!kc || !kc.yak) return; kc.yak = false; kc.C = kc.B - Math.round(kc.g0 * 0.7); kc.z = Math.max(0.6, (kc.z || 1) * 0.92); yaz(A_KAL(), K); if (G) { G.flas = 0.6; G.sars = 6; G.bant = { m: '📣 KAÇ!!! NİTRO!', alt: 'sınıfın sesiyle motor fırladı · ' + bolumOf(kc).kim.toLocaleLowerCase('tr-TR') + ' geride kaldı!', t: performance.now(), sure: 2400, renk: '#7cff6b' }; egzoz('#f89a2a', 14); motorSes(1.2); } SES.tezahurat(); hud(); }
            else if (m === 'kac-sonraki') { if (_kilit) return; const K = kal(); if (!K.kac || !K.kac.bitti) return; K.kac = kacYeni(K.kac.no + 1, K.kac.z); yaz(A_KAL(), K); hud(); } };
        hizCiz(); hud(); G.raf = requestAnimationFrame(cizim);
        if (_nasilAcik) nasilAc(false); else try { const an = 'dag_km_kural_motor', b = bugun(), test = !!navigator.webdriver && !window.__mtTest; if (localStorage.getItem(an) !== b && !test) { localStorage.setItem(an, b); nasilAc(true); } } catch (e) { }
    }
    function mtGuncelle() { const p = panel(); if (!p) return; if (!G || !p.querySelector('.mt-sahne canvas') || G.cv !== p.querySelector('.mt-sahne canvas')) return mtSahneKur(); if (_kilit) return; hud(); }
    function mtSeri(s, i, kaydedilecek, done) {
        if (_bekleyen) { const f = _bekleyen; _bekleyen = null; try { f(); } catch (e) { } }
        zTemizle(); kartKapat();
        let bitti = false; const bit = () => { if (bitti) return; bitti = true; if (_bitir === bit) _bitir = null; kilitle(false); try { done(); } catch (e) { } hud(); };
        _bitir = bit; hizCiz();
        const st = gun(), K = kal(), A = ayar(), key = kimlik(s), ort = ortalama(s), n = Math.max(1, atabilenler().length);
        const oklar = (kaydedilecek || []).map((k) => String(k && typeof k === 'object' ? k.puan : k).toUpperCase()).slice(0, 3);
        const anahtarlar = oklar.map((v) => hareketAnahtar(v, ort, A.kolay));
        // v531 kombo: art arda sarılar → kombo/süper kombo hareketi; takla hakkı normal X/10 = 1, kombo = 2, süper = 3
        const ks = komboSeviye(oklar), hAnah = anahtarlar.map((a, k) => (ks[k] === 2 ? 'super' : ks[k] === 1 ? 'kombo' : a));
        // durum HEMEN hesaplanır (animasyon yarıda kalsa da doğru)
        st.atan[key] = st.tur; st.seri++; st.ok += oklar.length; const tk = hAnah.reduce((a, k) => a + (k === 'super' ? 3 : k === 'kombo' ? 2 : (k === 'x' || k === 10) ? 1 : 0), 0); if (tk) st.takla[key] = (st.takla[key] || 0) + tk;
        st.kombo = (st.kombo || 0) + ks.filter(Boolean).length;
        // v555 🎤 şov isteği (bu çocuk için seçildiyse)
        const istek = A.istek && _istek && _istek.key === key ? _istek : null; _istek = null;
        const isSart = istek ? istekSart(istek.tip, ort) : null, isTuttu = istek ? istekTuttu(isSart, oklar) : false, isX = istek ? ISTEK[istek.tip] : null;
        // garaj: 🔧 her seri +1, her takla +1; yeni açılan parçalar seri sonunda kutlanır
        const susOnce = susOf(s), gar = garaj(), gk = gar[key] || {}, p0 = gk.p || 0; gk.p = p0 + 1 + tk + (isTuttu ? isX.p : 0);
        // 🎓 v540 dublör kariyeri: günün ilk serisinde yeni imza hareketi; imza her seri sırayla değişir
        const kar = gk.kar || { n: 0, gun: null, gs: 0, i: 0 }; let ogrendi = null;
        if (kar.gun !== bugun()) { kar.gun = bugun(); kar.gs = (kar.gs || 0) + 1; if (kar.n < IMZA.length) { kar.n++; ogrendi = IMZA[kar.n - 1]; } }
        let imza = null; if (kar.n > 0) { imza = ogrendi || IMZA[(kar.i || 0) % kar.n]; kar.i = (kar.i || 0) + 1; }
        gk.kar = kar; gar[key] = gk; yaz(A_GAR, gar); susOnce.kariyer = kar.n;
        const acilan = PARCA.filter((x) => p0 < x.p && gk.p >= x.p);
        // 🏁 günün son serisi: herkes atınca BÜYÜK ATLAYIŞ
        let finalHazir = false;
        if (st.final && !st.final.bitti) { st.final.atan[key] = 1; finalHazir = atabilenler().every((x) => st.final.atan[kimlik(x)]); if (finalHazir) st.final.bitti = true; }
        const coskuEk = oklar.reduce((a, v) => a + coskuPuan(v), 0) + (isTuttu ? isX.c : 0); K.cosku = (K.cosku || 0) + coskuEk; K.takla = (K.takla || 0) + tk;
        let yeniArena = null, ilerledi = false; const hed = coskuHedef(n), eskiArena = K.arena;
        if (K.cosku >= hed) { K.cosku -= hed; if (K.arena + 1 < ARENA.length) { K.arena++; K.acik = Math.max(K.acik || 1, K.arena + 1); yeniArena = ARENA[K.arena]; ilerledi = true; } else { K.cosku = 0; yeniArena = ARENA[K.arena]; } }
        // v538 🎯 tur görevi (sınıf ortak; olmazsa kimse suçlanmaz, zorluk kendini ayarlar)
        const havaOnce = havaOf(st); let gorevOldu = false, gorevKacti = false; const gv = A.gorev ? gorevAl(st) : null;
        if (gv && !gv.bitti) {
            const sari = oklar.filter((v) => v === 'X' || puanOf(v) >= 9).length, yedi = oklar.filter((v) => v === 'X' || puanOf(v) >= 7).length;
            if (gv.tip === 'takla') gv.say += tk; else if (gv.tip === 'sari') gv.say += sari; else if (gv.tip === 'patla') gv.say += yedi;
            else if (gv.tip === 'toplam') gv.say += oklar.reduce((a, v) => a + puanOf(v), 0);
            else if (gv.tip === 'herkes') { if (oklar.some((v) => v === 'X' || puanOf(v) >= 5)) gv.kim[key] = 1; gv.hedef = n; gv.say = Object.keys(gv.kim).length; }
            if (gv.say >= gv.hedef) { gv.bitti = gv.tamam = true; gorevOldu = true; st.gorevZ = Math.min(2, (st.gorevZ || 1) * 1.2); const hl = Object.keys(HAVA).filter((h) => h !== havaOnce); st.hava = { tip: _havaZorla || hl[Math.floor(Math.random() * hl.length)], bitis: gv.tur + 1 }; }
        }
        // 🛝 mega rampa: 5+ ok 1 parça, sarı 2, görev ödülü 3; parçalar atanın renginde
        const megaEk = oklar.reduce((a, v) => a + MEGA_P(v), 0) + (gorevOldu ? 3 : 0), mh = megaHedef(n);
        st.mega = st.mega || { p: 0, r: [] }; for (let j = 0; j < megaEk; j++) st.mega.r.push(susOnce.renk); st.mega.p += megaEk;
        let megaRenk = null; if (st.mega.p >= mh) { megaRenk = st.mega.r.slice(0, mh); st.mega = { p: st.mega.p - mh, r: st.mega.r.slice(mh) }; st.megaSay = (st.megaSay || 0) + 1; }
        const turBitti = herkesAtti(st);
        // 🦖 v555 kanyon kaçışı: sınıfın okları motoru taşır, kovalayan sınıfın temposunun %85'iyle gelir
        const kc = A.kac ? kac(K) : null, kacQ0 = kacQ(kc); let kacOlay = null;
        if (kc && !kc.bitti) {
            const hiz = kc.yolTur === st.tur ? (kc.yol === 'kisa' ? 1.25 : kc.yol === 'uzun' ? 0.8 : 1) : 1;
            kc.B += coskuEk; kc.C += Math.round(kc.E * 0.85 * (kc.z || 1) * hiz);
            if (kc.B >= kc.L) { kc.bitti = true; kc.yak = false; kc.gun = bugun(); kc.z = Math.min(1.4, (kc.z || 1) * 1.08); kacOlay = 'bitti'; }
            else if (kc.C >= kc.B) { kc.C = kc.B; if (!kc.yak) kacOlay = 'yak'; kc.yak = true; }
            else if (kc.B - kc.C < kc.E * 1.5) kacOlay = 'yakin';
            if (turBitti && !kc.bitti) kc.yolSor = st.tur + 1;
        }
        if (turBitti && gv && !gv.bitti) { gv.bitti = true; gorevKacti = true; st.gorevZ = Math.max(0.5, (st.gorevZ || 1) * 0.8); }
        if (turBitti) st.tur++;
        yaz(A_GUN(), st); yaz(A_KAL(), K);
        if (!panel() || !G) return bit();
        kilitle(true); G.final = null; G.sus = susOnce; G.renk = susOnce.renk; G.ad = buyuk(ilkAd(s.ad)); G.mx = 30; G.my = ZEMIN; G.kam = 0; G.sonuc = []; G.tribunVerildi = false; G.arena = ilerledi ? eskiArena : K.arena; G.engeller = engelSec(G.arena); if (A.oy && _oy) G.engeller[1] = _oy.sec || _oy.a; G.durum = []; G.iz = []; G.kutlama = null; G.kb = null; _seriVar = new Set();
        G.hava = havaOnce; G.megaR = megaRenk || st.mega.r; G.megaH = mh; G.tekrar = null; G.mega = null;
        // 📺 tekrar + 🖼️ kare: serinin en güzel atlayışı
        const rk = hAnah.map((a) => (RANK[a] != null ? RANK[a] : 0)); let bestK = 0; rk.forEach((r, k) => { if (r > rk[bestK]) bestK = k; });
        const tekrarK = A.tekrar && oklar.length && rk[bestK] >= 6 ? bestK : null, hler = [];
        const ha = hAnah[bestK], imzaK = imza && oklar.length && (typeof ha === 'string' || ha >= (ogrendi ? 3 : 4)) ? bestK : null;
        const PUAN_RENK = (v) => { const p = puanOf(v); return v === 'X' || p >= 9 ? '#f8d81c' : p >= 7 ? '#e84a3a' : p >= 5 ? '#3b82e8' : p >= 3 ? '#8a8ca0' : p > 0 ? '#e9e6d8' : '#7de0f8'; };
        const sirayla = (k) => {
            if (k >= anahtarlar.length) return sonra(seriSonu, 500);
            const v = oklar[k], h = k === imzaK ? imzaUygula(hareketSec(hAnah[k]), imza) : hareketSec(hAnah[k]), ek = k === imzaK ? '🎓 ' + G.ad + ' · ÖZEL HAREKET' : ks[k] ? (ks[k] > 1 ? 'üç sarı art arda!' : 'iki sarı art arda!') : (A.kolay && anahtarlar[k] !== 'x' && anahtarlar[k] !== 0 && puanOf(v) < 9 && anahtarlar[k] !== puanOf(v)) ? '(' + v + ' attı, kolaylık +' + (anahtarlar[k] - puanOf(v)) + ')' : '';
            G.sonuc[k] = { v, renk: PUAN_RENK(v) };
            hler[k] = { h, ek };
            atla(k, h, ek, () => sonra(() => sirayla(k + 1), 250), k === bestK ? { key, ad: G.ad, renk: susOnce.renk, m: h.ad, r: rk[k] } : null);
        };
        const seriSonu = () => { if (tekrarK != null && hler[tekrarK] && G) return tekrarOyna(tekrarK, hler[tekrarK].h, hler[tekrarK].ek, seriSonu2); seriSonu2(); };
        const seriSonu2 = () => {
            if (!G) return bit();
            const topla = oklar.reduce((a, v) => a + puanOf(v), 0);
            G.bant = { m: G.ad + ' GÖSTERİYİ BİTİRDİ!', alt: oklar.join(' · ') + '  =  ' + topla, t: performance.now(), sure: 1500, renk: G.renk }; SES.ding(); G.cosku = Math.max(G.cosku, 0.6);
            // kutlama: toplam yüksekse eller havada + havai fişek, ortaysa şaha kalkış, değilse seyirciye el sallar
            G.kutlama = { t: G.saat, x0: G.mx, tip: topla >= 27 ? 'buyuk' : topla >= 20 ? 'sahla' : 'selam' }; if (topla >= 27) havaiFisek(6, 200);
            let gec = 1500;
            if (istek) { sonra(() => { if (!G) return; if (isTuttu) { G.flas = 0.45; G.bant = { m: '🎤 İSTEK YERİNE GELDİ! ' + isX.ik, alt: isX.ad + ': ' + isSart.yazi + ' · 🔧 +' + isX.p + ' · tribün coştu', t: performance.now(), sure: 2400, renk: '#ff6ad8' }; SES.tezahurat(); havaiFisek(istek.tip === 'cilgin' ? 10 : istek.tip === 'cesur' ? 6 : 3); G.kutlama = { t: G.saat, x0: G.mx, tip: 'buyuk' }; [523, 659, 784, 1046, 1318].forEach((f, j) => ton(f, 0.12, j * 0.08, 'square', 0.05)); } else { G.bant = { m: '🎤 İSTEK DENENDİ! 😄', alt: 'cesaretine alkış 👏 bir dahaki seride yine dene!', t: performance.now(), sure: 2000, renk: '#7de0f8' }; G.kutlama = { t: G.saat, x0: G.mx, tip: 'selam' }; ton(330, 0.12, 0, 'triangle', 0.05); ton(262, 0.18, 0.12, 'triangle', 0.05); } }, gec); gec += isTuttu ? 2400 : 2000; }
            if (kc && kacOlay) { sonra(() => { if (!G) return; const b = bolumOf(kc); if (G.kacG) G.kacG.h = kacQ(kc);
                if (kacOlay === 'bitti') { G.bant = { m: '🏁 BÖLÜM ' + (kc.no + 1) + ' TAMAM: KAÇTINIZ!', alt: b.kim.toLocaleLowerCase('tr-TR') + ' geride kaldı · devamı gelecek derste: ' + bolumOf({ no: kc.no + 1 }).ik + ' ' + bolumOf({ no: kc.no + 1 }).ad, t: performance.now(), sure: 3000, renk: '#7cff6b' }; SES.tezahurat(); havaiFisek(8); G.kutlama = { t: G.saat, x0: G.mx, tip: 'buyuk' }; }
                else if (kacOlay === 'yak') { G.sars = 8; G.bant = { m: '😱 ' + b.kim + ' YETİŞTİ!', alt: 'HEP BİRLİKTE BAĞIRIN: KAÇ!!! (📣 düğmesi)', t: performance.now(), sure: 3000, renk: '#ff6a5a' }; gurultu(0.9, 0.3, 300); ton(80, 0.5, 0, 'sawtooth', 0.07); }
                else { G.bant = { m: b.ik + ' ' + b.kim + ' YAKLAŞIYOR!', alt: 'sadece ' + Math.max(0, Math.round(kc.B - kc.C)) + ' m geride · sıradaki hızlı olsun!', t: performance.now(), sure: 1800, renk: '#ff9a5a' }; ton(110, 0.3, 0, 'sawtooth', 0.05); }
            }, gec); gec += kacOlay === 'yakin' ? 1800 : 3000; } else if (kc && G.kacG) sonra(() => { if (G && G.kacG) G.kacG.h = kacQ(kc); }, gec);
            acilan.forEach((x) => { sonra(() => { if (!G) return; G.sus = susOf(s); G.renk = G.sus.renk; G.bant = { m: '🔓 YENİ PARÇA: ' + x.ik + ' ' + buyuk(x.ad) + '!', alt: G.ad + ' garajına eklendi', t: performance.now(), sure: 2000, renk: '#7cff6b' }; havaiFisek(5); [784, 988, 1175, 1568].forEach((f, j) => ton(f, 0.12, j * 0.08, 'square', 0.05)); G.kutlama = { t: G.saat, x0: G.mx, tip: 'buyuk' }; }, gec); gec += 2000; });
            if (gorevOldu) { sonra(() => { if (!G) return; const hv = st.hava && st.hava.tip; G.hava = hv; G.flas = 0.5; G.bant = { m: '✅ GÖREV TAMAM: ' + buyuk(GOREV[gv.tip].ad(gv.hedef)) + '!', alt: 'sürpriz: ' + (hv ? HAVA[hv][0] + ' ' + HAVA[hv][1] : '') + ' · mega rampaya +3', t: performance.now(), sure: 2600, renk: '#7cff6b' }; SES.tezahurat(); havaiFisek(6); [523, 659, 784, 1046, 1318].forEach((f, j) => ton(f, 0.14, j * 0.08, 'square', 0.05)); if (hv === 'yagmur') gurultu(1.4, 0.22, 260, 0.3); }, gec); gec += 2600; }
            if (yeniArena) { sonra(() => { if (!G) return; G.arena = K.arena; G.engeller = engelSec(K.arena); G.durum = []; G.bant = { m: yeniArena.ik + (ilerledi ? ' YENİ ARENA: ' : ' BÜYÜK FİNAL: ') + buyuk(yeniArena.ad) + '!', alt: ilerledi ? 'Tribün coştu, gösteri yeni arenada sürüyor' : 'Tribün yine coştu, bravo!', t: performance.now(), sure: 2200, renk: '#7cff6b' }; klip('arena'); [523, 659, 784, 1046].forEach((f, j) => ton(f, 0.12, j * 0.08)); }, gec); gec += 2200; }
            if (turBitti) { sonra(() => { if (!G) return; G.bant = { m: 'HERKES ATLADI! ' + (st.tur - 1) + '. TUR TAMAM', alt: kc && !kc.bitti && kc.yolSor === st.tur ? '🛤️ yol ayrımı: sınıf yol seçsin!' : gorevKacti ? 'görev bu tur olmadı · yeni turda yeni görev!' : 'hep birlikte harika bir gösteri', t: performance.now(), sure: 2000, renk: '#f8d81c' }; klip('tur'); SES.tezahurat(); }, gec); gec += 2000; }
            const sifirla = () => { G.mx = 30; G.kam = 0; G.sonuc = null; G.durum = []; G.kutlama = null; G.kb = null; G.engeller = engelSec(G.arena); oyYeni(); if (A.oy) G.engeller[1] = _oy.a; G.bekle = true; };
            const kapanis = (g) => {
                if (finalHazir) { sonra(() => { if (!G) return bit(); G.bant = { m: '🏁 HERKES SON SERİSİNİ ATTI!', alt: 'şimdi hep birlikte… BÜYÜK ATLAYIŞ!', t: performance.now(), sure: 2200, renk: '#f8d81c' }; SES.tezahurat(); }, g); g += 2200; sonra(() => { if (!G) return bit(); sifirla(); buyukAtlayis(bit); }, g); return; }
                sonra(() => { if (!G) return bit(); sifirla(); bit(); }, g);
            };
            // 🛝 mega rampa doldu: son parçayı koyan dev rampadan uçar (seri sonunda, büyük atlayıştan önce)
            if (megaRenk) { sonra(() => { if (!G) return bit(); G.bant = { m: '🛝 MEGA RAMPA DOLDU!', alt: 'hep birlikte yaptınız!', t: performance.now(), sure: 1800, renk: '#ff6ad8' }; SES.tezahurat(); }, gec); sonra(() => { if (!G) return bit(); megaBasla(s, megaRenk, () => kapanis(500)); }, gec + 1900); return; }
            kapanis(gec);
        };
        G.bekle = false;
        if (G.kacG) G.kacG.h = kacQ0;
        if (istek) { G.bant = { m: '🎤 ŞOV İSTEĞİ: ' + isX.ik + ' ' + isX.ad + '!', alt: G.ad + ' · ' + isSart.yazi, t: performance.now(), sure: 1900, renk: '#ff6ad8' }; [523, 659, 784].forEach((f, j) => ton(f, 0.1, j * 0.08, 'square', 0.05)); }
        const basla = () => {
        if (ogrendi) { if (!G) return bit(); G.bant = { m: '🎓 YENİ HAREKET: ' + ogrendi.ik + ' ' + ogrendi.ad + '!', alt: G.ad + ' bugün öğrendi · ' + UNVAN(kar.n) + ' · ' + kar.n + '/' + IMZA.length, t: performance.now(), sure: 2200, renk: '#ff6ad8' }; [523, 784, 1046, 1318].forEach((f, j) => ton(f, 0.12, j * 0.09, 'square', 0.05)); sonra(() => { if (G) sirayla(0); else bit(); }, 2300); }
        else sirayla(0);
        };
        if (istek) sonra(() => { if (G) basla(); else bit(); }, 2000); else basla();
    }
    // imza: yükseklik / uzunluk / takla puandan gelir; imza yalnız duruşu, burguyu, izi verir (zor iniş efektleri kalkar)
    function imzaUygula(h, im) {
        return Object.assign({}, h, { ad: im.ik + ' ' + im.ad + '!', poz: im.poz, burgu: im.burgu || h.burgu || 0, iz: im.iz || null, zipla: !!im.zipla, kanat: !!(im.kanat || h.kanat), alevIz: !!(im.alevIz || h.alevIz),
            sallan: false, takil: false, sert: false, yanyat: false, egim: 0, imza: im.id, ses: null, renk: '#ff6ad8' });
    }
    function mtAnlik() { return { gun: JSON.parse(JSON.stringify(gun())), kal: JSON.parse(JSON.stringify(kal())), gar: JSON.parse(JSON.stringify(garaj())) }; }
    function mtGeriYukle(x) { if (!x) return; zTemizle(); kilitle(false); finalSinif(false); if (G) { G.ak = null; G.bant = null; G.yazi = null; G.mx = 30; G.kam = 0; G.sonuc = null; G.durum = []; G.kutlama = null; G.iz = []; G.P = POZ.sur; G.aci = 0; G.sx = 1; G.hedefHiz = 1; G.hedefZoom = 1; G.bekle = true; } if (G) { G.final = null; G.kb = null; G.mega = null; G.tekrar = null; G.hiz = 1; G.zoom = 1; } if (x.gun) yaz(A_GUN(), x.gun); if (x.kal) yaz(A_KAL(), x.kal); if (x.gar) yaz(A_GAR, x.gar); if (G && x.kal) G.arena = x.kal.arena || 0; hud(); }

    window.mtSahneKur = mtSahneKur;
    window.mtGuncelle = mtGuncelle;
    window.mtSeri = mtSeri;
    window.mtAnlik = mtAnlik;
    window.mtGeriYukle = mtGeriYukle;
    window.mtSporcu = (g, ad) => (gun().takla[g + '|' + ad] || 0);
    window._mtIc = { hizSec, hzOku, gec, kilit: () => _kilit, ISTEK, istekSart, istekTuttu, BOLUM, kacE, kacYeni, kacQ, istek: () => _istek, kacDurum: () => kal().kac || null, kacG: () => (G && G.kacG ? Object.assign({}, G.kacG) : null), ARAC, IMZA, UNVAN, aracResmi, imzaUygula, YENI_ENGEL, gorevZorla: (x) => { _gorevZorla = x || null; }, havaZorla: (x) => { _havaZorla = x || null; }, megaHedef, GOREV, HAVA, kareler, karelerAc, v538: () => (G ? { mega: !!G.mega, tekrar: !!G.tekrar, hava: G.hava || null, megaR: (G.megaR || []).length } : null),
        zorla: (x) => { _zorla = x || null; }, engelZorla: (l) => { _engelZorla = l || null; }, HAREKET, VARYANT, POZ, hareketSec, motorCiz, surucuTek, pozCanli, ARENA, hareketAnahtar, bonusOf, coskuHedef, coskuPuan, gun, kal, ayar, komboSeviye, susOf, garaj, PARCA, OZEL, oy: () => _oy, buyukAtlayis, finalBaslat, final: () => (G && G.final ? { N: G.final.N, topT: G.final.topT, n: G.final.rid.length, Tson: G.final.Tson } : null), durum: () => ({ G: G ? { ak: !!(G.ak), arena: G.arena, W: G.W, patlama: G.patlama || 0, engeller: (G.engeller || []).slice(), bant: G.bant && G.bant.m, yazi: G.yazi && G.yazi.m } : null, kilit: _kilit }) };
})();
