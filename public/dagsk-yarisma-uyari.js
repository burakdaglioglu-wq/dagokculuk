/* ================================================================================================
   🔴 DÜŞÜŞ UYARISI (v634, 2026-12-24) — kullanıcı: "sporcu rutin atışları dışına çıktıysa ismini büyük ve kırmızı göster; devam ediyorsa
   (eğitmeninden yardım al), hâlâ kötüyse kesin al". Sıralama turunda her sporcu KENDİ ortalamasıyla karşılaştırılır.
   Ölçü: ok başı seri ortalaması. Taban = aynı mesafedeki geçmiş turlarının son 30 serisi + bu turun normal serileri (en az 6).
   Düşük seri: taban − 0,75 × sapma (sapma en az 0,5). Üst üste 2 / 3 / 4 düşük seri = 1 / 2 / 3. basamak; normal seri gelince "Toparladı".
   Arşivdeki 226 sporcu-turda denendi: 1. basamak %25, 2. %15, 3. %8. Tek seride uyarmak %43'e çıkarıyordu.
   TV'de varsayılan yalnız Performans Takımı (küçük çocuğun adı salonda kırmızı yanmasın); eğitmen ekranında herkes. Ayar: km_kalici 'yzuyari|tv'.
   ================================================================================================ */
(function () {
    'use strict';
    const YAZI = ['', 'Dikkat, ritmine dön', 'Dikkat et (eğitmeninden yardım al)', 'Eğitmeninden kesin yardım al', 'Toparladı, böyle devam'];
    const KISA = ['', 'ritmine dön', '(eğitmeninden yardım al)', 'kesin yardım al', 'toparladı'];
    const AYAR = { takim: 'Performans Takımı', herkes: 'Herkes', kapali: 'Kapalı' };
    const K = 0.75, EN_AZ_SAPMA = 0.5, EN_AZ_SERI = 6, GECMIS = 30;
    const ort = (a) => a.reduce((x, y) => x + y, 0) / a.length;

    // gecmis: eski serilerin ok başı ortalamaları · bu: bu turun serileri (sırayla, girilenler). Saf işlev, testte doğrudan çağrılır.
    function hesap(gecmis, bu) {
        const g = gecmis.slice(-GECMIS), normal = []; let ard = 0, sev = 0, taban = null; const dusuk = [];
        bu.forEach((v, i) => {
            const b = g.concat(normal), once = sev; sev = 0;
            if (b.length < EN_AZ_SERI) { normal.push(v); return; }
            const m = ort(b), s = Math.max(EN_AZ_SAPMA, Math.sqrt(ort(b.map((x) => (x - m) * (x - m))))); taban = m;
            if (v < m - K * s) { ard++; dusuk.push(i); sev = ard >= 4 ? 3 : ard - 1; }
            else { ard = 0; normal.push(v); if (once >= 1 && once <= 3) sev = 4; }
        });
        return { sev, ard, taban, dusuk, son: bu.length ? bu[bu.length - 1] : null };
    }
    let bel = { im: null, v: {} };
    function gecmisler(d) { // arşiv her çizimde yeniden çözülmesin: tur başına 20 sn bellekte
        const im = d.id + '|' + d.ayar.mesafe + '|' + Math.floor(Date.now() / 20000); if (bel.im === im) return bel.v;
        const v = {}, yuz = d.ayar.yuz || '6';
        yzArsivOku().forEach((r) => {
            if (!r || r.id === d.id || r.mesafe !== d.ayar.mesafe || (r.yuz && r.yuz !== yuz)) return;
            const n = yzFormatBul(r.format).ok; (r.sporcular || []).forEach((s) => { const l = v[s.k] = v[s.k] || []; (s.seriT || []).forEach((t) => { if (t != null) l.push(t / n); }); });
        });
        bel = { im, v }; return v;
    }
    function durumlar(o) {
        const d = o && o.durum, r = {}; if (!d || d.asama !== 'tur') return r;
        const g = gecmisler(d);
        d.katilimci.forEach((k) => { const no = [], bu = []; yzSkor(o, k).forEach((e, i) => { if (e && e.length) { no.push(i); bu.push(yzTop(e) / e.length); } }); const h = hesap(g[k] || [], bu); h.seri = h.ard ? h.dusuk.slice(-h.ard).map((i) => no[i]) : []; if (h.sev) r[k] = h; });
        return r;
    }
    const ayar = () => { const a = window.kmKalici && kmKalici.al('yzuyari', 'tv'); return a && AYAR[a.v] ? a.v : 'takim'; };
    const takimda = (k) => { const o = kyDepoOku('performans_takimi')[k]; return !!(o && o.aktif && !o.sil); };
    const tvde = (k) => { const a = ayar(); return a === 'herkes' || (a === 'takim' && takimda(k)); };

    // ---------------- boyama: satır/kart kimin → data-k, yoksa skor girişi düğmesinin anahtarı
    const KUTU = 'tr[data-k],.yzs-tsat[data-k],.yzik-c[data-k],.yzik-k,.yzh-s:not(.bos),.yzp-kart';
    function kim(e) { const k = e.getAttribute('data-k'); if (k) return k; const m = /yzGirisAc\('([^']+)'/.exec(e.getAttribute('onclick') || ''); try { return m ? decodeURIComponent(m[1]) : null; } catch (x) { return null; } }
    function boya(kok, D, izin, kisa) {
        kok.querySelectorAll(KUTU).forEach((e) => {
            const k = kim(e), u = k && D[k] && izin(k) ? D[k].sev : 0, eski = +(e.dataset.yzu || 0);
            const ad = e.querySelector('td.ad,.ad,.n,.ust b'), y = ad && ad.querySelector('.yzu-y'), yazi = u ? (kisa && !e.classList.contains('yzp-kart') ? KISA : YAZI)[u] : '';
            if (u === eski && (u ? y && y.textContent === yazi : !y)) return;
            if (u) e.dataset.yzu = u; else delete e.dataset.yzu;
            if (y) y.remove();
            if (u && ad && kok.id === 'yz-tv') { const s = document.createElement('small'); s.className = 'yzu-y'; s.textContent = yazi; ad.appendChild(s); }
        });
    }
    function tv() {
        const el = document.getElementById('yz-tv'); if (!el) return; css();
        const o = yzOku(), tablo = el.classList.contains('yzb'); boya(el, durumlar(o), tvde, !tablo);
        if (tablo && el.querySelector('[data-yzu]') && typeof yzTvSigdir === 'function') yzTvSigdir(el);
    }
    // ---------------- 💬 ipucu (v635): düşük serilerdeki okların yeri → eğitmenin söyleyeceği tek cümle (KC_HATALAR, yaşa göre). Teşhis değil, ilk bakılacak yer.
    let acik = null;
    function noktalar(o, k, seriler) { // düşük serilerin okları, halka cinsinden (x sağ, y aşağı)
        const d = o.durum, h = YZ_YUZ[d.ayar.yuz || '6'].halka, pa = o[yzPKey(d.id, k)] || [], sk = yzSkor(o, k), l = []; let ok = 0;
        seriler.forEach((s) => { ok += sk[s].length; (pa[s] || []).forEach((c) => { if (c && c.x != null && Math.hypot(c.x, c.y) <= 1.1) l.push({ x: c.x * h, y: c.y * h }); }); });
        return { l, ok, halka: h };
    }
    function teshis(l, ok, makarali) { // saf işlev, testte doğrudan çağrılır
        if (l.length < 4 || l.length < ok / 2) return { tur: 'yok' };
        const x = ort(l.map((p) => p.x)), y = ort(l.map((p) => p.y)), yay = ort(l.map((p) => Math.hypot(p.x - x, p.y - y))), of = Math.hypot(x, y), r = { x, y, yay };
        if (of < 1 || of < yay * 0.6) return Object.assign(r, { tur: 'daginik' });
        if (Math.abs(y) >= Math.abs(x)) return Object.assign(r, { tur: y > 0 ? 'asagi' : 'yukari', hata: y > 0 ? 'kol-dusme' : 'omuz' });
        r.tur = x < 0 ? 'sol' : 'sag';
        return Object.assign(r, yay < 1.5 ? { dar: true } : { hata: x < 0 && !makarali ? 'parmak' : 'sikma' });
    }
    const YER = { asagi: 'aşağıda', yukari: 'yukarıda', sol: 'solda', sag: 'sağda' };
    const BAK = { asagi: 'Kolu düzgünse omzuna bakın: yorulunca çekiş gevşer.', yukari: 'Omzu düzgünse çekiş elinin çenedeki yerine bakın.', sol: 'Bu yorum sağ elle atanlar içindir, sol elle atanda tersine bakın.', sag: 'Bu yorum sağ elle atanlar içindir, sol elle atanda tersine bakın.' };
    function ipucuHTML(o, k, h) {
        const n = noktalar(o, k, h.seri), t = teshis(n.l, n.ok, yzMakaraliMi(k)), v1 = (a) => Math.abs(a).toFixed(1).replace('.', ','), g = k.slice(0, k.indexOf('|'));
        const an = '<button type="button" class="yzu-an" onclick="yzAnalizAc(\'' + encodeURIComponent(k).replace(/'/g, '%27') + '\')">Bütün analizi aç</button>';
        const kutu = (bas, soz, alt) => '<div class="yzu-ip">' + (n.l.length ? svg(n, t) : '') + '<div>' + (bas ? '<b class="yzu-yer">' + bas + '</b>' : '') + (soz ? '<div class="yzu-soz"><small>Şunu söyleyin</small><p>“' + esc(soz) + '”</p></div>' : '') + '<p>' + alt + '</p>' + an + '</div></div>';
        if (t.tur === 'yok') return kutu('Okların yeri bilinmiyor', '', 'Skoru girerken okun yönünü de seçin ya da hedefe dokunun, ipucu o zaman çıkar. Yalnız puana bakarak tahmin yürütmüyoruz.');
        if (t.tur === 'daginik') return kutu('Dağınık, belli bir yön yok', 'Bir oku indir, nefes al, baştan başla.', 'Tek bir hata aramayın. Acele ediyor olabilir, süresine bakın.');
        const bas = v1(YER[t.tur] === 'aşağıda' || t.tur === 'yukari' ? t.y : t.x) + ' halka ' + YER[t.tur] + (t.dar ? ', grup dar' : '');
        if (t.dar) return kutu(bas, 'Atışın aynı, ayarı kontrol ediyoruz.', 'Oklar birbirine yakın. Teknikten önce nişangâha bakın.');
        const hata = typeof KC_HATALAR !== 'undefined' && KC_HATALAR.find((x) => x.id === t.hata); if (!hata) return kutu(bas, '', 'Cümle yüklenemedi, bağlantıyı kontrol edin.');
        return kutu(bas, hata.cumle[kcYasGrubu(g)], BAK[t.tur]);
    }
    function svg(n, t) {
        const H = n.halka, R = ['#fbd23c', '#e2453b', '#38a3dd', '#22201e', '#f4f1ea'], c = []; for (let r = H; r >= 1; r--) c.push('<circle r="' + r + '" fill="' + R[Math.min(4, Math.floor((r - 1) / 2))] + '" stroke="#777" stroke-width=".05"/>');
        const b = H * 1.12, m = H / 20;
        return '<svg viewBox="' + [-b, -b, 2 * b, 2 * b].join(' ') + '" role="img" aria-label="Düşük serilerin okları">' + c.join('') + n.l.map((p) => '<circle cx="' + p.x.toFixed(2) + '" cy="' + p.y.toFixed(2) + '" r="' + m + '" fill="#141210" stroke="#fff" stroke-width="' + m * 0.35 + '"/>').join('')
            + (YER[t.tur] ? '<path d="M0 0L' + t.x.toFixed(2) + ' ' + t.y.toFixed(2) + '" stroke="#fff" stroke-width="' + m * 1.6 + '"/><path d="M0 0L' + t.x.toFixed(2) + ' ' + t.y.toFixed(2) + '" stroke="#141210" stroke-width="' + m * 0.7 + '"/>' : '') + '</svg>';
    }
    window.yzUyariAc = (kk) => { const k = decodeURIComponent(kk); acik = acik === k ? null : k; guvenli(masa); const b = document.querySelector('#yzu-masa [aria-expanded=true]'); if (b) b.focus({ preventScroll: true }); };
    // eğitmen ekranı: herkes, en ağırı üstte; karta dokununca ipucu
    function masa() {
        const q = (s) => document.querySelector('#km-icerik ' + s), ymS = q('.ym-sag'), hat = q('.ya-hat-liste'), sag = ymS || q('.yz-a-sag') || hat; if (!sag) return; css(); // Sıradaki · Ayrıntılı · telefon
        const o = yzOku(), D = durumlar(o), l = Object.keys(D).filter((k) => D[k].sev < 4).sort((a, b) => D[b].sev - D[a].sev);
        const eski = document.getElementById('yzu-masa'); if (eski) eski.remove();
        boya(document.getElementById('km-icerik'), D, () => true, true);
        if (!l.length) return;
        const v1 = (n) => n.toFixed(1).replace('.', ',');
        sag.insertAdjacentHTML(hat && sag === hat ? 'afterend' : 'afterbegin', '<section id="yzu-masa" class="yz-kart' + (ymS ? ' dar' : '') + '" aria-label="Yardım bekleyen sporcular"><div class="yzu-bas"><b>Serileri düşenler</b><small>Ada dokunun: ne söyleyeceğiniz çıksın</small></div>' + l.map((k) =>
            '<button type="button" class="yzu-sat s' + D[k].sev + '" aria-expanded="' + (acik === k) + '" onclick="yzUyariAc(\'' + encodeURIComponent(k).replace(/'/g, '%27') + '\')"><b>' + esc(yzKAd(k)) + '</b><span>' + (D[k].sev === 3 ? 'Yanına git: ' : D[k].sev === 2 ? 'Yardım iste: ' : '') + 'üst üste ' + D[k].ard + ' düşük seri</span><em>ok başı ' + v1(D[k].son) + ', normalde ' + v1(D[k].taban) + '</em></button>' + (acik === k ? ipucuHTML(o, k, D[k]) : '')).join('') + '</section>');
    }
    function css() {
        if (document.getElementById('yzu-css')) return; const s = document.createElement('style'); s.id = 'yzu-css';
        s.textContent = [
            '.yzu-y{display:block;font-weight:800;line-height:1.2;white-space:normal;letter-spacing:0;text-transform:none}',
            '#yz-tv [data-yzu="1"],#yz-tv [data-yzu="2"]{background:#2c0d0b!important}#yz-tv [data-yzu="3"]{background:#a3170f!important}',
            '#yz-tv#yz-tv .yz-tablo tr[data-yzu]:not([data-yzu="4"]) td{background:transparent!important}#yz-tv tr[data-yzu] td.ad{padding-top:5px;padding-bottom:5px}',
            '#yz-tv [data-yzu="1"] :is(td.ad,.ad,.n,.ust b),#yz-tv [data-yzu="2"] :is(td.ad,.ad,.n,.ust b),#yz-tv [data-yzu="1"]>td.ad,#yz-tv [data-yzu="2"]>td.ad{color:#ff5a4f!important}#yz-tv [data-yzu="3"] :is(td.ad,.ad,.n,.ust b){color:#fff!important}#yz-tv [data-yzu="4"] :is(td.ad,.ad,.n,.ust b){color:#4fc27d!important}',
            '#yz-tv tr[data-yzu="1"] td:not(.ad),#yz-tv tr[data-yzu="2"] td:not(.ad),#yz-tv tr[data-yzu="3"] td:not(.ad){color:#fff!important}',
            '#yz-tv tr[data-yzu="1"] td.ad{font-size:1.2em}#yz-tv tr[data-yzu="2"] td.ad{font-size:1.32em}#yz-tv tr[data-yzu="3"] td.ad{font-size:1.45em}',
            '#yz-tv tr[data-yzu] .yzu-y{font-size:max(15px,.5em);color:#fff}#yz-tv tr[data-yzu="4"] .yzu-y{color:#4fc27d}',
            '#yz-tv :is(.yzs-tsat,.yzik-c,.yzik-k,.yzh-s,.yzp-kart) .yzu-y{font-size:max(12px,.62em);color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '#yz-tv .yzp-kart[data-yzu]{container-type:inline-size}#yz-tv#yz-tv .yzp-kart[data-yzu] .ust b{font-size:min(2.4vw,8.5cqw);line-height:1.1;overflow:visible;white-space:normal}#yz-tv#yz-tv .yzp-kart[data-yzu="3"] .ust b{font-size:min(3.2vw,11cqw)}#yz-tv#yz-tv .yzp-kart .yzu-y{font-size:max(12px,.55em);white-space:normal}#yz-tv .yzik-c[data-yzu] .alt{display:none}#yz-tv .yzp-kart[data-yzu]:not([data-yzu="4"]) *{color:#fff}#yz-tv .yzh-s[data-yzu] .sira{display:none}',
            '#km-icerik [data-yzu="1"] td.ad,#km-icerik [data-yzu="2"] td.ad,#km-icerik [data-yzu="3"] td.ad{color:var(--neon-red,#ff5a4f)!important}',
            '#yzu-masa{border:2px solid #c9271c;display:flex;flex-direction:column;gap:8px;margin-bottom:12px}.yzu-bas{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:baseline}.yzu-bas b{font-size:17px}.yzu-bas small{font-size:13px;opacity:.75}',
            '.yzu-sat{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1.4fr) auto;gap:4px 12px;align-items:center;text-align:left;min-height:48px;padding:8px 12px;border-radius:10px;border:1px solid #c9271c;background:transparent;color:inherit;font:inherit;font-size:14px;cursor:pointer}.yzu-sat b{font-size:17px}.yzu-sat em{font-style:normal;opacity:.8}.yzu-sat.s3{background:#a3170f;color:#fff}',
            '#yzu-masa.dar{padding:12px}#yzu-masa.dar .yzu-sat{grid-template-columns:minmax(0,1fr)}',
            '.yzu-ip{display:grid;grid-template-columns:minmax(0,170px) minmax(0,1fr);gap:16px;align-items:center;padding:4px 2px 8px}#yzu-masa.dar .yzu-ip{grid-template-columns:minmax(0,1fr)}.yzu-ip svg{display:block;width:100%;max-width:170px;margin:auto}.yzu-ip:not(:has(svg)){grid-template-columns:minmax(0,1fr)}.yzu-ip p{margin:8px 0;font-size:14px;line-height:1.45}.yzu-yer{font-size:18px}.yzu-soz{background:#fc5b01;color:#141210;border-radius:10px;padding:10px 14px;margin-top:8px}.yzu-soz small{font-size:13px;font-weight:700}.yzu-ip .yzu-soz p{margin:2px 0 0;font-size:20px;font-weight:800;line-height:1.25}.yzu-an{min-height:44px;border:1px solid currentColor;border-radius:10px;background:transparent;color:inherit;font:inherit;font-size:14px;font-weight:700;padding:6px 14px;cursor:pointer}.yzu-sat:focus-visible,.yzu-an:focus-visible{outline:3px solid currentColor;outline-offset:2px}',
            '@media(max-width:700px){.yzu-sat,.yzu-ip{grid-template-columns:minmax(0,1fr)}}'
        ].join(''); document.head.appendChild(s);
    }
    const guvenli = (f) => { try { f(); } catch (e) { console.warn('düşüş uyarısı', e); } };
    window.yzUyariTv = () => guvenli(tv); window.yzUyariMasa = () => guvenli(masa);
    window.yzUyariAyar = function () {
        const s = Object.keys(AYAR), y = s[(s.indexOf(ayar()) + 1) % s.length]; if (!window.kmKalici) return showToast('Ayar yüklenemedi, bağlantıyı kontrol et.', 'error');
        kmKalici.yaz('yzuyari', { tv: { v: y } }); showToast('TV\'de düşüş uyarısı: ' + AYAR[y], 'success'); if (_yz.tv) yzTvCiz();
    };
    window.yzUyariAyarYazi = () => AYAR[ayar()];
    window.yzUyariDurum = (o, hepsi) => { const r = {}; try { const D = durumlar(o); Object.keys(D).forEach((k) => { if (hepsi || tvde(k)) r[k] = D[k].sev; }); } catch (e) { } return r; }; // yayın görünümü (v641)
    window.yzUyariTest = { hesap, durumlar, ayar, teshis };
    // bazı TV görünümleri kendi kendine yeniden çizilir (perde, sahne): saniyede bir eksik boyayı tamamla
    setInterval(() => { if (typeof _yz !== 'undefined' && _yz.tv && !document.hidden && !document.getElementById('yz-tv')?.classList.contains('yzb')) guvenli(tv); }, 1000);
    dagskEkYukle('dagsk-km-kalici.js?v=1').then(() => { kmKalici.dinle(() => { if (_yz.tv) yzTvCiz(); }); }).catch(() => { });
    dagskEkYukle('dagsk-km-kocluk.js').catch(() => { });
    kyDepoSenkron('performans_takimi', () => kyDepoOku('performans_takimi'), false).then(() => { if (_yz.tv) yzTvCiz(); }).catch(() => { });
    guvenli(tv); guvenli(masa);
})();
