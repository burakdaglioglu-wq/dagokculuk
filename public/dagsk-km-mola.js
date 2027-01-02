// ☕ MOLA EKRANI — ml* (v566, 2026-12-17). Kullanıcı: "şu ana kadar kulüpte kaç ok atılmış, kaç kişi sarı vurmuş, kaç seri atılmış
// bunları Karışık Sınıf içerisinde bekleme alanında göreyim; büyük yazıyla buton; en iyi atış yapanların ya da sınıf sınıf tüm
// sporcuların atış skalasını gösteren bekleme/mola kısmı; mola saniyesi; videoları döndürme seçeneği; skorları göster; bugün / şu ana
// kadar gibi filtreler; antrenman videoları, teknik videolar".
// Açılış: Karışık Sınıf ana ekranı › MOLA (kmMolaAc, app.js). Tam ekran, TV'ye uygun büyük yazı. Slaytlar kendiliğinden döner:
// Kulüp sayıları → En iyiler → Bu ders / lig lig bütün sporcular (ok ortalaması çubuğu). Mola sayacı (3/5/10 dk, +1 dk) üstte; video
// açıkken (Video Ders, molaDongu + gruplar) sayaç videonun üstünde küçük şerit olarak kalır. Veri: istSeriler/istOzet (dagsk-istatistik.js),
// (v643: şerit kalktı; saat Video Ders'in içinde büyük durur, video açılınca kendiliğinden işler, bitince "Mola bitti" ekranı — bkz. dagsk-mola-ders.js)
// iptal seriler hariç; sarı = X, 10, 9. Hiçbir şey kaydetmez (yalnız bu cihazda son süre ve dönem seçimi).
(function () {
    'use strict';
    if (window.mlAc) return;
    const DONEM = [['bugun', 'Bugün'], ['hafta', 'Bu hafta'], ['ay', 'Bu ay'], ['hepsi', 'Şu ana kadar']];
    const LIG = [['buyukler', 'Büyükler'], ['yildizlar', 'Yıldızlar'], ['kucukler', 'Küçükler'], ['minikler', 'Minikler']];
    const ESIK = { bugun: 6, hafta: 12, ay: 24, hepsi: 60 }; // "en iyiler" için en az ok
    const SLAYT_SN = 10;
    // bir slayta sığan satır: telefonda ~6, 720 px ekranda 6, TV'de 9 (satır yüksekliği genişlikle büyür)
    const sayfa = () => { const tel = innerWidth < 640; return Math.max(4, Math.min(10, Math.floor((innerHeight - (tel ? 420 : 328)) / (tel ? 66 : Math.max(58, 23 + innerWidth * .0295))))); };
    const VID = { hata1: ['En Sık 12 Hata'], hata2: ['12 Hata Daha'], hatam: ['Makaralı 12 Hata'], teknik: ['Klasik Teknik', 'Şampiyonlardan Teknik', 'Profesyoneller', 'Eğitim Animasyonları'], makarali: ['Makaralı Teknik', 'Makaralı Yay'], agir: ['Bırakış ve Sırt'], oklar: ['Oklarım Nereye?'], antrenman: ['DAĞ Sporcuları', 'DAĞ Kondisyon', 'Antrenman Bilgisi'] }; // v577: + DAĞ Kondisyon (k01–k13) // v576: Antrenman Bilgisi b01–b12 (ısınma, düdük, ok toplama, puan, duruş, tutuş, ok takma, lastik, rutin, bakım, esneme)
    let M = null;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const sayi = (n) => Number(n || 0).toLocaleString('tr-TR');
    const ort = (v) => v == null ? '—' : v.toFixed(1).replace('.', ',');
    const oku = (k, v) => { try { return localStorage.getItem(k) || v; } catch (e) { return v; } };
    const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
    const adKisa = (ad) => { const p = String(ad).trim().split(/\s+/); const s = p.length > 1 ? p[0] + ' ' + p[p.length - 1].charAt(0) + '.' : p[0]; return s === s.toLocaleUpperCase('tr-TR') ? s.toLocaleLowerCase('tr-TR').replace(/(^|\s)(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('tr-TR')) : s; };

    function basTarih(d) {
        const b = bugunISO(); if (d === 'bugun') return b;
        if (d === 'hafta') { const t = new Date(); t.setDate(t.getDate() - (t.getDay() + 6) % 7); return bugunISO(t); }
        if (d === 'ay') return b.slice(0, 8) + '01';
        return '0000-00-00';
    }
    // bütün kulüp (pasifler de: şu ana kadar atılanlar sayılır) — sporcu başına ok, ort, sarı, seri
    function veri(donem) {
        const bas = basTarih(donem), sp = []; const T = { ok: 0, sari: 0, x: 0, seri: 0, kisi: 0, sariKisi: 0 };
        LIG.forEach(([g]) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => {
            const s = turnuvaDB[g][ad]; if (!s) return;
            const l = istSeriler(s).filter((z) => z.tarih >= bas); if (!l.length) return;
            const o = istOzet(l), sy = (o.dag.X || 0) + (o.dag['10'] || 0) + (o.dag['9'] || 0);
            T.ok += o.ok; T.sari += sy; T.x += o.dag.X || 0; T.seri += o.seri; T.kisi++; if (sy) T.sariKisi++;
            sp.push({ g, ad, ok: o.ok, ort: o.okOrt, sari: sy, seri: o.seri });
        }));
        T.sp = sp; return T;
    }
    function slaytlar() {
        const V = M.V, l = [{ tur: 'sayi' }];
        const iyi = V.sp.filter((s) => s.ok >= ESIK[M.donem]).sort((a, b) => b.ort - a.ort).slice(0, sayfa());
        if (iyi.length) l.push({ tur: 'iyi', liste: iyi });
        const gruplar = [];
        const ders = (typeof _kmListe !== 'undefined' ? _kmListe : []).map((k) => V.sp.find((s) => s.g === k.g && s.ad === k.ad)).filter(Boolean);
        if (ders.length) gruplar.push(['Bu ders', ders]);
        LIG.forEach(([g, ad]) => { const x = V.sp.filter((s) => s.g === g); if (x.length) gruplar.push([ad, x]); });
        gruplar.forEach(([ad, x]) => {
            x = x.slice().sort((a, b) => b.ort - a.ort);
            for (let i = 0; i < x.length; i += sayfa()) l.push({ tur: 'sinif', ad, liste: x.slice(i, i + sayfa()), bas: i, n: x.length });
        });
        return l;
    }

    function css() {
        if (document.getElementById('ml-css')) return;
        const s = document.createElement('style'); s.id = 'ml-css';
        s.textContent = `
#ml{position:fixed;inset:0;z-index:31500;background:var(--ks-zemin,#0A0A0A);color:var(--ks-yazi,#F5F2EF);font-family:Archivo,system-ui,sans-serif;display:flex;flex-direction:column;overflow:hidden}
#ml *{box-sizing:border-box;min-width:0}
#ml button{font:inherit;cursor:pointer;transform:none!important}
.ml-ust{display:flex;align-items:center;gap:10px;padding:12px max(14px,2vw);flex-wrap:wrap}
.ml-ad{font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-weight:800;font-size:clamp(26px,3.4vw,44px);line-height:1;margin-right:auto}
.ml-sure{border:0;border-radius:18px;background:var(--ks-kart2,#1C1C1C);color:var(--ks-yazi);padding:6px 16px;display:flex;flex-direction:column;align-items:center;min-width:132px}
.ml-sure b{font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-size:clamp(34px,4.6vw,64px);line-height:1;font-variant-numeric:tabular-nums}
.ml-sure small{font-size:12px;font-weight:800;color:var(--ks-soluk,#A8A29E);letter-spacing:.06em}
.ml-sure.calisiyor b{color:var(--ks-vurgu,#FC5B01)}.ml-sure.bitti{background:var(--ks-vurgu,#FC5B01);color:var(--ks-vurgu-yazi,#160600)}.ml-sure.bitti small{color:inherit}
.ml-cip{display:flex;gap:6px;flex-wrap:wrap}
.ml-cip button,.ml-k{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--ks-cizgi,#262626);background:transparent;color:var(--ks-yazi);font-weight:800;font-size:15px}
.ml-cip button[aria-pressed=true]{background:var(--ks-vurgu,#FC5B01);border-color:transparent;color:var(--ks-vurgu-yazi,#160600)}
.ml-kapat{width:48px;height:48px;border-radius:14px;border:1px solid var(--ks-cizgi);background:var(--ks-kart,#151515);color:var(--ks-yazi);font-size:22px;font-weight:900}
.ml-sahne{flex:1;padding:4px max(14px,2vw) 8px;display:flex;flex-direction:column;overflow:hidden}
.ml-sb{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin:2px 0 12px}
.ml-sb h2{margin:0;font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-weight:800;font-size:clamp(28px,3.6vw,52px);line-height:1}
.ml-sb span{font-size:clamp(14px,1.4vw,19px);color:var(--ks-soluk);font-weight:700}
.ml-kpi{flex:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-content:center}
.ml-kpi div{background:var(--ks-kart,#151515);border-radius:22px;padding:clamp(14px,2vw,28px);display:flex;flex-direction:column;justify-content:center;gap:6px}
.ml-kpi b{font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-weight:800;font-size:clamp(44px,7vw,120px);line-height:.95;font-variant-numeric:tabular-nums}
.ml-kpi small{font-size:clamp(14px,1.5vw,22px);font-weight:800;color:var(--ks-soluk)}
.ml-kpi .buyuk{grid-column:span 2}.ml-kpi .sari b{color:#FACC15}.ml-kpi .vurgu b{color:var(--ks-vurgu,#FC5B01)}
.ml-lst{flex:1;display:flex;flex-direction:column;gap:clamp(4px,.8vh,10px);overflow:hidden}
.ml-sat{display:grid;grid-template-columns:clamp(30px,3vw,52px) minmax(0,1.1fr) minmax(0,2fr) auto;align-items:center;gap:12px;background:var(--ks-kart,#151515);border-radius:14px;padding:clamp(6px,1vh,12px) 14px}
.ml-sat .no{font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-weight:800;font-size:clamp(20px,2.2vw,34px);color:var(--ks-soluk);text-align:center}
.ml-sat .no.m1{color:#FACC15}.ml-sat .no.m2{color:#D4D4D8}.ml-sat .no.m3{color:#F59E0B}
.ml-sat .ad{font-weight:800;font-size:clamp(16px,1.8vw,28px);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ml-sat .ad small{display:block;font-size:clamp(11px,1vw,15px);color:var(--ks-soluk);font-weight:700}
.ml-cub{height:clamp(14px,1.8vh,24px);border-radius:99px;background:var(--ks-kart2,#1C1C1C);overflow:hidden}
.ml-cub i{display:block;height:100%;border-radius:99px}
.ml-sat .pu{font-family:var(--ks-baslik-font,'Barlow Condensed',sans-serif);font-weight:800;font-size:clamp(22px,2.6vw,40px);font-variant-numeric:tabular-nums;text-align:right;min-width:2.6em}
.ml-bos{flex:1;display:grid;place-items:center;text-align:center;color:var(--ks-soluk);font-size:clamp(18px,2vw,28px);font-weight:700}
.ml-alt{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:10px max(14px,2vw) calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--ks-cizgi)}
.ml-nok{display:flex;gap:6px;margin-right:auto;align-items:center}.ml-nok b{font-size:15px;color:var(--ks-soluk);font-variant-numeric:tabular-nums}.ml-nok i{width:9px;height:9px;border-radius:50%;background:var(--ks-cizgi)}.ml-nok i.a{background:var(--ks-vurgu,#FC5B01);width:22px;border-radius:9px}
.ml-vid{min-height:52px;padding:0 18px;border-radius:14px;border:0;background:var(--ks-acik,#F5F2EF);color:var(--ks-acik-yazi,#0A0A0A);font-weight:800;font-size:16px}
.ml-nav,.ml-vids{display:flex;align-items:center;gap:8px}.ml-nav{flex:1}.ml-tel,.ml-ayrac{display:none}.ml-cip button{white-space:nowrap;flex:none}
@media (max-width:1500px){.ml-uzun{display:none}}
.ml-soru{white-space:nowrap;flex:none}.ml-soru[aria-checked=true]{background:var(--ks-vurgu,#FC5B01);border-color:transparent;color:var(--ks-vurgu-yazi,#160600)}
@media (max-width:640px){.ml-genis,.ml-soru .dag-yeni{display:none}.ml-soru{padding:0 10px;font-size:14px}#ml .ml-vids.sec{display:grid;grid-template-columns:1fr 1fr}#ml .ml-vids.sec button{width:100%;white-space:nowrap;grid-column:auto!important}#ml .ml-vids.sec .dag-yeni{display:inline-block!important}.ml-ust{flex-wrap:nowrap;padding-bottom:6px}.ml-ust .ml-cip{flex-wrap:nowrap;overflow-x:auto;flex:1;scrollbar-width:none}.ml-ust:first-child .ml-cip{display:none}.ml-tel{display:inline-block}.ml-ayrac{display:inline-block;width:1px;flex:none;align-self:stretch;background:var(--ks-cizgi);margin:4px 2px}.ml-alt{flex-direction:column;align-items:stretch;gap:8px}.ml-nav [data-tam]{display:none}.ml-vids{display:grid;grid-template-columns:repeat(6,1fr)}#ml .ml-vid{grid-column:span 2}#ml .ml-vid:nth-child(n+4){grid-column:span 3}#ml .ml-vid:nth-child(-n+3) .dag-yeni{display:none}.ml-vids .ml-vid{min-height:46px;padding:0 4px;font-size:14px;white-space:nowrap}.ml-uzun{display:none}.ml-kpi{grid-template-columns:repeat(2,minmax(0,1fr))}.ml-kpi .buyuk{grid-column:span 2}.ml-sat{grid-template-columns:28px minmax(0,1fr) auto;gap:8px}.ml-sat .ml-cub{grid-column:2/4;order:5}}
@media (prefers-reduced-motion:reduce){#ml *{transition:none!important}}`;
        document.head.appendChild(s);
    }

    // ---- sayaç
    function sureYazi(sn) { sn = Math.max(0, Math.ceil(sn)); return Math.floor(sn / 60) + ':' + String(sn % 60).padStart(2, '0'); }
    function kalan() { return M.calisiyor ? (M.bitis - Date.now()) / 1000 : M.kalan; }
    function sureSec(dk) { M.sure = dk * 60; M.kalan = M.sure; M.calisiyor = false; M.bittiGoster = false; yaz('dag_km_mola_dk', String(dk)); ciz(); }
    function basDur() {
        if (M.calisiyor) { M.kalan = kalan(); M.calisiyor = false; }
        else { if (M.kalan <= 0) M.kalan = M.sure; M.bitis = Date.now() + M.kalan * 1000; M.calisiyor = true; M.bittiGoster = false; }
        ciz();
    }
    function ekle(sn) { if (M.calisiyor) M.bitis += sn * 1000; else M.kalan = Math.max(0, M.kalan) + sn; M.bittiGoster = false; ciz(); }
    function bip() { try { const a = new (window.AudioContext || window.webkitAudioContext)(); [0, .35, .7].forEach((t) => { const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 880; g.gain.value = .15; o.connect(g); g.connect(a.destination); o.start(a.currentTime + t); o.stop(a.currentTime + t + .22); }); } catch (e) { } try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { } }
    function tik() {
        if (!M) return;
        if (M.calisiyor && kalan() <= 0) { M.calisiyor = false; M.kalan = 0; M.bittiGoster = true; bip(); }
        const k = kalan(), y = M.bittiGoster ? 'BİTTİ' : sureYazi(k);
        const b = document.querySelector('#ml .ml-sure'); if (b) { b.querySelector('b').textContent = y; b.className = 'ml-sure' + (M.bittiGoster ? ' bitti' : M.calisiyor ? ' calisiyor' : ''); b.querySelector('small').textContent = M.bittiGoster ? 'MOLA BİTTİ · DOKUN' : M.calisiyor ? 'MOLA · DOKUN: DURDUR' : 'DOKUN: BAŞLAT'; }
        // slayt dönüşü (video açıkken durur)
        if (M.oto && !document.getElementById('vd-kok') && Date.now() - M.slaytT > SLAYT_SN * 1000) { M.slayt = (M.slayt + 1) % M.S.length; M.slaytT = Date.now(); sahneCiz(); }
        if (Date.now() - M.veriT > 60000) { M.V = veri(M.donem); M.S = slaytlar(); M.veriT = Date.now(); if (M.slayt >= M.S.length) M.slayt = 0; sahneCiz(); }
    }

    // ---- çizim
    function renk(v) { return v == null ? '#71717a' : v >= 9 ? '#FACC15' : v >= 7 ? '#EF4444' : v >= 5 ? '#3B82F6' : v >= 3 ? '#E5E7EB' : '#71717a'; }
    function satir(s, i, enIyiMi) {
        const n = i + 1, yuz = s.ort == null ? 0 : Math.max(2, s.ort / 10 * 100);
        return '<div class="ml-sat"><span class="no' + (enIyiMi && n <= 3 ? ' m' + n : '') + '">' + n + '</span>'
            + '<span class="ad">' + esc(adKisa(s.ad)) + '<small>' + sayi(s.ok) + ' ok · ' + sayi(s.sari) + ' sarı</small></span>'
            + '<span class="ml-cub" aria-hidden="true"><i style="width:' + yuz.toFixed(1) + '%;background:' + renk(s.ort) + '"></i></span>'
            + '<span class="pu">' + ort(s.ort) + '</span></div>';
    }
    function sahneCiz() {
        const el = document.querySelector('#ml .ml-sahne'); if (!el) return;
        const V = M.V, sl = M.S[M.slayt] || M.S[0], dAd = DONEM.find((d) => d[0] === M.donem)[1];
        let h = '';
        if (sl.tur === 'sayi') {
            h = '<div class="ml-sb"><h2>Kulübümüz · ' + esc(dAd) + '</h2><span>' + sayi(V.kisi) + ' sporcu atış yaptı</span></div>'
                + (V.ok ? '<div class="ml-kpi"><div class="buyuk vurgu"><b>' + sayi(V.ok) + '</b><small>ok atıldı</small></div>'
                    + '<div class="sari"><b>' + sayi(V.sari) + '</b><small>ok sarıya · %' + Math.round(V.sari / V.ok * 100) + '</small></div>'
                    + '<div><b>' + sayi(V.seri) + '</b><small>seri</small></div>'
                    + '<div class="sari"><b>' + sayi(V.sariKisi) + '</b><small>sporcu sarıyı vurdu</small></div>'
                    + '<div><b>' + sayi(V.x) + '</b><small>tam merkez (X)</small></div></div>'
                    : '<div class="ml-bos">' + esc(dAd) + ' henüz skor girilmedi.<br>Başka bir dönem seç.</div>');
        } else if (sl.tur === 'iyi') {
            h = '<div class="ml-sb"><h2>En iyiler · ' + esc(dAd) + '</h2><span>ok ortalaması · en az ' + ESIK[M.donem] + ' ok</span></div><div class="ml-lst">' + sl.liste.map((s, i) => satir(s, i, true)).join('') + '</div>';
        } else {
            h = '<div class="ml-sb"><h2>' + esc(sl.ad) + '</h2><span>' + esc(dAd) + ' · ok ortalaması' + (sl.n > sayfa() ? ' · ' + (sl.bas + 1) + '–' + Math.min(sl.n, sl.bas + sayfa()) + ' / ' + sl.n : '') + '</span></div>'
                + '<div class="ml-lst">' + sl.liste.map((s, i) => satir(s, sl.bas + i, false)).join('') + '</div>';
        }
        el.innerHTML = h;
        const n = document.querySelector('#ml .ml-nok'); if (n) n.innerHTML = M.S.length > 12 ? '<b>' + (M.slayt + 1) + ' / ' + M.S.length + '</b>' : M.S.map((x, i) => '<i class="' + (i === M.slayt ? 'a' : '') + '"></i>').join('');
    }
    function ciz() {
        const k = document.getElementById('ml'); if (!k) return;
        const dk = M.sure / 60;
        k.innerHTML = '<div class="ml-ust"><span class="ml-ad">☕ MOLA</span>'
            + '<div class="ml-cip" role="group" aria-label="Mola süresi">' + [3, 5, 10].map((d) => '<button type="button" data-dk="' + d + '" aria-pressed="' + (dk === d) + '">' + d + ' dk</button>').join('') + '<button type="button" data-ek="60">+1 dk</button></div>'
            + '<button type="button" class="ml-sure"><b></b><small></small></button>'
            + '<button type="button" class="ml-kapat" aria-label="Moladan çık" title="Moladan çık">✕</button></div>'
            + '<div class="ml-ust ml-ikinci"><div class="ml-cip" role="group" aria-label="Dönem">' + DONEM.map(([id, ad]) => '<button type="button" data-donem="' + id + '" aria-pressed="' + (M.donem === id) + '">' + ad + '</button>').join('')
            + '<span class="ml-ayrac"></span>' + [3, 5, 10].map((d) => '<button type="button" class="ml-tel" data-dk="' + d + '" aria-pressed="' + (dk === d) + '">' + d + ' dk</button>').join('') + '<button type="button" class="ml-tel" data-ek="60">+1 dk</button></div>' + soruHTML() + '</div>'
            + '<div class="ml-sahne"></div>'
            + '<div class="ml-alt"><div class="ml-nav"><div class="ml-nok" aria-hidden="true"></div>'
            + '<button type="button" class="ml-k" data-git="-1" aria-label="Önceki">◀</button><button type="button" class="ml-k" data-oto>' + (M.oto ? '⏸ Dur' : '▶ Döndür') + '</button><button type="button" class="ml-k" data-git="1" aria-label="Sonraki">▶</button>'
            + '<button type="button" class="ml-k" data-tam>⛶ Tam ekran</button></div>'
            + '<div class="ml-vids' + (M.sec ? ' sec' : '') + '">' + (M.sec === 'teknik' ? teknikSecHTML() : M.sec ? hataSecHTML() : '<button type="button" class="ml-vid" data-hata="teknik">🏹 Teknik<span class="ml-uzun"> videolar</span>' + yeni696() + '</button><button type="button" class="ml-vid" data-vid="antrenman">▶ Antrenman<span class="ml-uzun"> videoları</span></button><button type="button" class="ml-vid" data-vid="makarali">▶ Makaralı<span class="ml-uzun"> yay</span>' + (typeof yeniRozet === 'function' && bugunISO() <= '2027-01-28' ? ' ' + yeniRozet('2027-01-28', 'son') : '') + '</button><button type="button" class="ml-vid" data-hata="1">🔍 Hatayı Bul' + yeni671() + '</button><button type="button" class="ml-vid" data-vid="hepsi">▶ Hepsi</button>') + '</div></div>';
        sahneCiz(); tik();
    }
    // v698 ❓ videolar arasındaki soru / "sen dene" araları (bu cihazda saklanır; varsayılan kapalı, bkz. dagsk-video-ders.js molaSoru)
    const soruAcik = () => oku('dag_mola_soru', '0') === '1';
    const soruHTML = () => '<button type="button" class="ml-k ml-soru" data-soru role="switch" aria-checked="' + soruAcik() + '" title="Açıkken her videodan sonra bir soru ya da 20 saniyelik deneme çıkar">❓ Soru<span class="ml-genis"> ve deneme</span>: <b>' + (soruAcik() ? 'AÇIK' : 'kapalı') + '</b>' + yeni698() + '</button>';
    const yeni698 = () => typeof yeniRozet === 'function' && bugunISO() <= '2027-02-11' ? ' ' + yeniRozet('2027-02-11', 'son') : '';
    // v671: Hatayı Bul üç desteden biri: en sık 12 (klasik), 12 daha (klasik), makaralı 12
    const yeni671 = () => typeof yeniRozet === 'function' && bugunISO() <= '2027-01-31' ? ' ' + yeniRozet('2027-01-31', 'son') : '';
    // v696: Teknik üç desteden biri: genel teknik, ağır çekim bırakış ve sırt (a13–a22), oklar nereye toplanıyor (a23–a28)
    const yeni696 = () => typeof yeniRozet === 'function' && bugunISO() <= '2027-02-10' ? ' ' + yeniRozet('2027-02-10', 'son') : '';
    const teknikSecHTML = () => '<button type="button" class="ml-k" data-hata="0" aria-label="Video düğmelerine dön" style="white-space:nowrap;flex:none">‹ Geri</button><button type="button" class="ml-vid" data-vid="teknik">▶ Teknik</button><button type="button" class="ml-vid" data-vid="agir">🐢 Ağır çekim' + yeni696() + '</button><button type="button" class="ml-vid" data-vid="oklar">🎯 Oklarım' + yeni696() + '</button>';
    const hataSecHTML = () => '<button type="button" class="ml-k" data-hata="0" aria-label="Video düğmelerine dön" style="white-space:nowrap;flex:none">‹ Geri</button><button type="button" class="ml-vid" data-vid="hata1">▶ En sık 12</button><button type="button" class="ml-vid" data-vid="hata2">▶ 12 daha' + yeni671() + '</button><button type="button" class="ml-vid" data-vid="hatam">▶ Makaralı 12' + yeni671() + '</button>';
    function tikla(e) {
        const b = e.target.closest('button'); if (!b || !M) return;
        if (b.classList.contains('ml-kapat')) return mlKapat();
        if (b.classList.contains('ml-sure')) { if (M.bittiGoster) { M.bittiGoster = false; M.kalan = M.sure; ciz(); return; } return basDur(); }
        if (b.hasAttribute('data-soru')) { yaz('dag_mola_soru', soruAcik() ? '0' : '1'); showToast(soruAcik() ? 'Her videodan sonra soru ya da deneme çıkar' : 'Videolar beklemeden arka arkaya döner', 'success'); return ciz(); }
        if (b.dataset.dk) return sureSec(+b.dataset.dk);
        if (b.dataset.ek) return ekle(+b.dataset.ek);
        if (b.dataset.donem) { M.donem = b.dataset.donem; yaz('dag_km_mola_donem', M.donem); M.V = veri(M.donem); M.S = slaytlar(); M.veriT = Date.now(); M.slayt = 0; M.slaytT = Date.now(); return ciz(); }
        if (b.dataset.git) { M.slayt = (M.slayt + +b.dataset.git + M.S.length) % M.S.length; M.slaytT = Date.now(); return sahneCiz(); }
        if (b.hasAttribute('data-oto')) { M.oto = !M.oto; M.slaytT = Date.now(); b.textContent = M.oto ? '⏸ Dur' : '▶ Döndür'; return; }
        if (b.hasAttribute('data-tam')) { try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (x) { } return; }
        if (b.dataset.hata) { M.sec = b.dataset.hata === '0' ? '' : b.dataset.hata; return ciz(); }
        if (b.dataset.vid) return videoAc(b.dataset.vid);
    }
    function videoAc(tur) {
        if (typeof videoDersAc !== 'function') return showToast('Video Ders açılamadı.', 'error');
        // videoyu açmak molayı başlatır: saat 3:00'da beklemesin (v643)
        if (!M.calisiyor) { M.bittiGoster = false; basDur(); }
        const ac = () => { if (M) videoDersAc({ ust: 'DAĞ S.K. · MOLA · ' + (tur === 'teknik' ? 'TEKNİK VİDEOLAR' : tur === 'agir' ? 'AĞIR ÇEKİM' : tur === 'oklar' ? 'OKLARIM NEREYE?' : tur === 'antrenman' ? 'ANTRENMAN VİDEOLARI' : tur === 'makarali' ? 'MAKARALI YAY' : tur === 'hata1' ? 'EN SIK 12 HATA' : tur === 'hata2' ? '12 HATA DAHA' : tur === 'hatam' ? 'MAKARALI 12 HATA' : 'VİDEOLAR'), molaDongu: true, gruplar: VID[tur] || null, sabit: tur === 'makarali', // v661: her açılışta sabitlenen (ilk) videodan başlar
           
            mola: { kalan: () => (M ? kalan() : 0), calisiyor: () => !!(M && M.calisiyor), bitti: () => !!(M && M.bittiGoster), sure: () => (M ? M.sure : 1), basDur: () => { if (!M) return; if (M.bittiGoster) { M.bittiGoster = false; M.kalan = M.sure; } basDur(); }, ekle: (sn) => { if (!M) return; ekle(sn); if (!M.calisiyor) basDur(); }, derseDon: () => { try { vdKapat(); } catch (e) { } mlKapat(); } } }); };
        dagskEkYukle('dagsk-mola-ders.js?v=6').then(ac, ac); // içerik gelmezse yalnız videolar döner
    }

    function mlAc() {
        css(); mlKapat();
        const dk = parseInt(oku('dag_km_mola_dk', '5'), 10) || 5;
        M = { donem: oku('dag_km_mola_donem', 'bugun'), sure: dk * 60, kalan: dk * 60, calisiyor: false, bitis: 0, bittiGoster: false, slayt: 0, slaytT: Date.now(), oto: true, veriT: Date.now() };
        if (!DONEM.some((d) => d[0] === M.donem)) M.donem = 'bugun';
        M.V = veri(M.donem); M.S = slaytlar();
        // bugün hiç skor yoksa "Şu ana kadar"dan başla (boş ekran görünmesin)
        if (!M.V.ok && M.donem === 'bugun') { M.donem = 'hepsi'; M.V = veri(M.donem); M.S = slaytlar(); }
        const k = document.createElement('div'); k.id = 'ml'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Mola');
        k.addEventListener('click', tikla); document.body.appendChild(k);
        ciz(); M.zam = setInterval(tik, 500);
        M.boy = () => { if (!M) return; M.S = slaytlar(); if (M.slayt >= M.S.length) M.slayt = 0; sahneCiz(); }; addEventListener('resize', M.boy);
        M.tus = (e) => { if (!M || document.getElementById('vd-kok')) return; if (e.key === 'Escape') mlKapat(); else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { M.slayt = (M.slayt + (e.key === 'ArrowRight' ? 1 : -1) + M.S.length) % M.S.length; M.slaytT = Date.now(); sahneCiz(); } };
        document.addEventListener('keydown', M.tus);
    }
    function mlKapat() {
        const k = document.getElementById('ml'); if (k) k.remove();
        if (M) { clearInterval(M.zam); document.removeEventListener('keydown', M.tus); removeEventListener('resize', M.boy); }
        try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) { }
        M = null;
    }
    window.mlAc = mlAc; window.mlKapat = mlKapat; window.mlVeri = veri;
})();
