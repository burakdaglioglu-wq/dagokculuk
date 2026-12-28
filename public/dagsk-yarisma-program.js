// 📋 YARIŞMA PROGRAMI (v492, 2026-12-01). Kullanıcı: "hafta sonu kulüp içi yarışma; uygulamada yer değiştirebileyim, yeni grup
// oluşturabileyim, saatleri ayarlayabileyim, seriler, kaç metre, hangi hedef yüzü — her şeyi düzeltebilmeliyim; Karışık Sınıf ya da
// Yarışma sekmesinde olsun". Program = gruplar (ad, saat, mesafe, hedef yüzü, seri × ok, süre, not) + her grubun sporcuları.
// Sporcu kulüp kaydına bağlıysa k = 'grup|ad'; kayıtta yoksa yalnız ad (⚠ işaretli). "▶ Başlat" grubu Yarışma kurulumuna aktarır.
// Kayıt: meta 'yarisma_programlari' { id: { ..., t } } — kyDepoSenkron ile sunucuda kayıt bazlı birleşir; silme sil:true.
// Dışa açık: ypAc() · ypKapat()
(function () {
    'use strict';
    if (window.ypAc) return;
    const ANAHTAR = 'yarisma_programlari';
    const MESAFE = ['5m', '10m', '12m', '15m', '18m', '20m', '25m', '30m', '50m', '70m'];
    const YUZ = { '6': '6 halka · 80 cm', '10': '10 halka · 122 cm', '10k': '10 halka · 80 cm', '3lu': "3'lü dikey" };
    const SURE = [60, 90, 120, 150, 180, 240];
    const RENK = ['#38bdf8', '#a78bfa', '#f97316', '#22c55e', '#f472b6', '#facc15', '#ef4444', '#14b8a6'];
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const kod = (s) => encodeURIComponent(s).replace(/'/g, '%27');
    const yeniId = (on) => on + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    let P = null; // { id, ac: {gid: true}, tasi: {gid,i}|null, ekle: gid|null, ara: '' }

    // ---------------------------------------------------------------- 🌱 bu hafta sonunun listesi (koçun kâğıdından, 2026-12-01)
    // Eşleştirme kulüp kayıtlarıyla yapıldı; ⚠ olanlar koça soruldu (kayıtta yok / doğum yılı farklı / pasif).
    const TOHUM_ID = 'yp_2026_12_hafta_sonu';
    // Hazır liste (koçun kâğıdından, 2026-12-01) çocukların adı ve doğum yılını içerdiği için BU DOSYADA DEĞİL: herkese açık JS'e
    // gömülmez, git'e girmez. /ders-havuzu/ yalnız antrenör oturumuyla verilir (src/index.ts); ilk açılışta bir kez çekilir.
    async function tohumGetir() {
        let tok = ''; try { tok = localStorage.getItem('dag_oturum') || sessionStorage.getItem('dag_oturum') || ''; } catch (e) { }
        if (!tok) return null;
        try { const r = await fetch('/ders-havuzu/yarisma-program-tohum.json', { headers: { 'x-dagsk-oturum': tok }, cache: 'no-store' }); if (!r.ok) return null; const j = await r.json(); return j && j.id === TOHUM_ID && j.gruplar ? j : null; } catch (e) { return null; }
    }

    // ---------------------------------------------------------------- 💾 kayıt
    // Telefonun yerel deposu (5 MB) doluysa localStorage yazımı sessizce düşer → program bellekte de tutulur (asıl kopya sunucuda)
    let _bellek = null;
    const oku = () => { const y = typeof kyDepoOku === 'function' ? kyDepoOku(ANAHTAR) : {}; return _bellek ? (typeof kyDepoBirlestir === 'function' ? kyDepoBirlestir(y, _bellek) : _bellek) : y; };
    const yazYerel = (v) => { _bellek = JSON.parse(JSON.stringify(v)); if (typeof kyDepoYazYerel === 'function') kyDepoYazYerel(ANAHTAR, v); };
    function senkron(yaz) { if (typeof kyDepoSenkron !== 'function') return Promise.resolve(oku()); return kyDepoSenkron(ANAHTAR, oku, !!yaz).then((t) => { if (t) _bellek = kyDepoBirlestir(_bellek || {}, t); return t; }).catch(() => oku()); }
    function programlar() { const o = oku(); return Object.keys(o).map((k) => o[k]).filter((x) => x && !x.sil && x.gruplar).sort((a, b) => (a.tarih || '').localeCompare(b.tarih || '') || (a.t || 0) - (b.t || 0)); }
    function aktif() { const o = oku(); return P && o[P.id] && !o[P.id].sil ? o[P.id] : null; }
    // her değişiklik: taze oku → değiştir → t → yerel → sunucu
    function degistir(fn, ciz) {
        const o = oku(), p = o[P.id]; if (!p) return; fn(p); p.t = Date.now(); o[P.id] = p; yazYerel(o);
        clearTimeout(P.zam); P.zam = setTimeout(() => senkron(true), 600);
        if (ciz !== false) ypCiz();
    }
    const grupBul = (p, gid) => p.gruplar.find((g) => g.id === gid);

    // ---------------------------------------------------------------- 🧮 yardımcılar
    function kayit(sp) { if (!sp.k || typeof turnuvaDB === 'undefined') return null; const i = sp.k.indexOf('|'), g = sp.k.slice(0, i), ad = sp.k.slice(i + 1); return turnuvaDB[g] && turnuvaDB[g][ad] ? turnuvaDB[g][ad] : null; }
    function sporcuSatirUyari(sp) {
        const r = kayit(sp), u = [];
        if (!sp.k) u.push('kayıtta yok');
        else if (!r) u.push('kayıt bulunamadı');
        else if (r.pasif) u.push('pasif');
        return u;
    }
    function dakika(s) { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : null; }
    function yilAraligi(g) { const y = g.sporcular.map((s) => s.yil).filter((x) => x > 1900); return y.length ? (Math.min(...y) === Math.max(...y) ? String(y[0]) : Math.min(...y) + '–' + Math.max(...y)) : ''; }
    function cakisma(p) { // saat çakışması olan grup çiftleri
        const l = p.gruplar.map((g) => ({ g, a: dakika(g.saat), b: dakika(g.bitis) })).filter((x) => x.a != null && x.b != null), c = {};
        l.forEach((x, i) => l.forEach((y, j) => { if (j > i && x.a < y.b && y.a < x.b) { c[x.g.id] = 1; c[y.g.id] = 1; } }));
        return c;
    }

    // ---------------------------------------------------------------- 🎨 stil
    function css() {
        if (document.getElementById('yp-css')) return;
        const st = document.createElement('style'); st.id = 'yp-css';
        st.textContent = [
            '#yp-kok{position:fixed;inset:0;z-index:33500;background:#0b1020;color:#e5e7eb;font:500 15px system-ui,-apple-system,sans-serif;overflow:auto;-webkit-overflow-scrolling:touch}',
            '#yp-kok *{box-sizing:border-box}#yp-kok button{font:inherit;cursor:pointer}#yp-kok input,#yp-kok select,#yp-kok textarea{font:inherit;color:#fff;background:#0f172a;border:1px solid #334155;border-radius:10px;padding:8px 10px;min-height:40px}',
            '.yp-ust{position:sticky;top:0;z-index:5;background:#0b1020f2;backdrop-filter:blur(8px);border-bottom:1px solid #1e293b;padding:10px 16px;display:flex;align-items:center;gap:8px}.yp-ust .yp-b{flex:none}',
            '.yp-ust h2{margin:0;font-size:20px;font-weight:800;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.yp-ust h2 small{display:block;font-size:11px;letter-spacing:.2em;color:#7dd3fc;font-weight:800}',
            '.yp-b{border:1px solid #334155;background:#1e293b;color:#fff;border-radius:10px;padding:8px 13px;min-height:40px;font-weight:700!important}.yp-b:hover{background:#273449}.yp-b.ana{background:#f97316;border-color:#f97316;color:#1a0a00}.yp-b.yesil{background:#16a34a;border-color:#16a34a}.yp-b.kucuk{min-height:32px;padding:4px 9px;font-size:13px}.yp-b.tehlike{color:#fca5a5;border-color:#7f1d1d;background:#2a0f12}',
            '.yp-govde{padding:14px 16px 90px;max-width:1500px;margin:0 auto}',
            '.yp-bilgi{display:grid;grid-template-columns:2fr 1fr 1.4fr;gap:10px;margin-bottom:12px}.yp-bilgi label{display:flex;flex-direction:column;gap:4px;font-size:12px;color:#94a3b8;font-weight:700}',
            '.yp-akis{display:flex;gap:8px;overflow-x:auto;padding:4px 0 12px}.yp-akis button{flex:none;border:0;border-left:4px solid var(--r);background:#111a2e;color:#fff;border-radius:10px;padding:8px 12px;text-align:left;font-size:13px}.yp-akis b{display:block;font-size:15px}.yp-akis .cak{color:#fca5a5}',
            '.yp-izgara{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:14px;align-items:start}',
            '.yp-grup{background:#111a2e;border:1px solid #1e293b;border-top:5px solid var(--r);border-radius:16px;overflow:hidden}.yp-grup.cak{box-shadow:0 0 0 2px #ef4444}',
            '.yp-gbas{padding:10px 12px;display:flex;align-items:center;gap:8px}.yp-gbas input.ad{flex:1;min-width:0;font-weight:800;font-size:17px;background:transparent;border:1px dashed #475569}.yp-gbas input.ad:hover{border-style:solid}.yp-gbas input.ad:focus{border:1px solid var(--r);background:#0f172a}.yp-adkalem{flex:none;font-size:15px;color:#94a3b8;margin-right:-2px}',
            '.yp-say{font-size:12px;font-weight:800;color:#0b1020;background:var(--r);border-radius:999px;padding:3px 9px;white-space:nowrap}',
            '.yp-ayar{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;padding:0 12px 10px}.yp-ayar label{min-width:0}.yp-ayar input,.yp-ayar select{width:100%;min-width:0}.yp-ayar label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#94a3b8;font-weight:800;letter-spacing:.04em}.yp-ayar .tam{grid-column:1/-1}.yp-ayar .ikili{display:flex;gap:6px;align-items:center}.yp-ayar .ikili>*{flex:1;min-width:0}',
            '.yp-ozet{padding:0 12px 10px;font-size:13px;color:#cbd5e1}',
            '.yp-liste{border-top:1px solid #1e293b}.yp-sp{display:flex;align-items:center;gap:8px;padding:7px 12px;border-bottom:1px solid #16213a}.yp-sp:last-child{border-bottom:0}.yp-sp .no{width:22px;text-align:right;color:#64748b;font-size:12px;font-weight:800;flex:none}',
            '.yp-sp .ad{flex:1;min-width:0}.yp-sp .ad b{display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yp-sp .ad small{color:#94a3b8;font-size:12px}.yp-sp .ad .uy{color:#fbbf24}',
            '.yp-sp .ad{cursor:pointer}.yp-sp .ad .yy{color:#e2e8f0}.yp-sp.acik{background:#0f172a}.yp-sp .ik{display:flex;gap:6px;flex:none}.yp-sp .ik button{width:38px;height:38px;border-radius:10px;border:1px solid #334155;background:#1e293b;color:#fff;padding:0;font-size:16px}.yp-sp .ik button.on{background:#f97316;border-color:#f97316;color:#1a0a00}',
            '.yp-duz label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:#94a3b8;font-weight:800;width:110px}.yp-duz label.genis{flex:1;min-width:160px;width:auto}.yp-duz input{min-height:36px!important;padding:5px 8px!important}',
            '.yp-tasi{padding:8px 12px 10px;background:#0f172a;display:flex;flex-wrap:wrap;gap:6px;align-items:center;border-bottom:1px solid #16213a}.yp-tasi span{font-size:12px;color:#94a3b8;font-weight:700;margin-right:4px}.yp-tasi button{border:0;border-left:4px solid var(--r);background:#1e293b;color:#fff;border-radius:9px;padding:7px 11px;font-weight:700}',
            '.yp-ekle{padding:10px 12px;border-top:1px solid #1e293b;display:flex;flex-direction:column;gap:8px}.yp-ekle .sonuc{display:flex;flex-direction:column;gap:4px;max-height:240px;overflow:auto}.yp-ekle .sonuc button{text-align:left;border:1px solid #1e293b;background:#0f172a;color:#fff;border-radius:9px;padding:8px 10px}.yp-ekle .sonuc small{color:#94a3b8}',
            '.yp-galt{display:flex;gap:6px;flex-wrap:wrap;padding:10px 12px;border-top:1px solid #1e293b}',
            '.yp-yeni{border:2px dashed #334155;border-radius:16px;min-height:120px;display:grid;place-items:center;color:#94a3b8;background:transparent;font-weight:800!important;font-size:16px!important}',
            '.yp-liste-sec{display:flex;flex-direction:column;gap:8px;max-width:640px;margin:20px auto}.yp-liste-sec button{text-align:left}',
            '.yp-yeni-r{display:inline-block;margin-left:6px;padding:1px 6px;border-radius:6px;background:#f97316;color:#140800;font:900 10px system-ui;vertical-align:middle}',
            '@media (max-width:700px){.yp-bilgi{grid-template-columns:1fr 1fr}.yp-bilgi label:first-child{grid-column:1/-1}.yp-izgara{grid-template-columns:1fr}.yp-ust{padding:8px 10px}.yp-ust .yz{display:none}.yp-ust h2{font-size:16px}.yp-ust .yp-b{padding:6px 10px}.yp-govde{padding:10px 10px 90px}}',
            // 🖨 PDF penceresi
            '#yp-pdf{position:fixed;inset:0;z-index:10;background:#000a;display:grid;place-items:center;padding:16px}.yp-pdf-ic{width:min(460px,100%);background:#111a2e;border:1px solid #334155;border-radius:18px;padding:18px;display:flex;flex-direction:column;gap:10px}',
            '.yp-pdf-ic h3{margin:0;font-size:19px}.yp-pdf-ic>small{color:#94a3b8;margin-top:-6px}.yp-pdf-et{font-size:11px;font-weight:800;letter-spacing:.08em;color:#94a3b8;margin-top:4px}',
            '.yp-cip{display:flex;flex-wrap:wrap;gap:6px}.yp-cip button{border:1px solid #334155;background:#0f172a;color:#cbd5e1;border-radius:999px;padding:7px 12px;font-weight:700!important;font-size:13px!important}.yp-cip button.on{background:#38bdf8;border-color:#38bdf8;color:#04131f}',
            '.yp-veli-l{display:flex;flex-direction:column;gap:6px}.yp-veli-g{display:flex;align-items:center;gap:6px;border:1px solid #334155;border-left:5px solid var(--r);border-radius:12px;padding:8px 10px;flex-wrap:wrap}.yp-veli-g span{flex:1;min-width:140px}.yp-veli-g small{display:block;color:#94a3b8;font-size:12px}#yp-kok.acik .yp-veli-g{border-color:#cbd5e1;border-left-color:var(--r)}.yp-bas{max-height:calc(100vh - 40px);overflow:auto;width:min(560px,100%)!important}.yp-bas-tur{display:grid;gap:8px}.yp-bas-tur button{text-align:left;border:1px solid #334155;background:#0f172a;color:inherit;border-radius:12px;padding:10px 12px}.yp-bas-tur button.on{border-color:#f97316;box-shadow:0 0 0 2px #f97316 inset;background:#f9731618}.yp-bas-tur small{display:block;color:#94a3b8;font-size:12px;margin-top:2px}.yp-bas-uy{background:#f59e0b22;color:#fbbf24;border-radius:10px;padding:8px 10px;font-size:13px}.yp-bas-not{color:#94a3b8;font-size:12px}.yp-bas-asama{display:grid;grid-template-columns:auto 1fr;gap:6px 10px;align-items:center;font-size:13px;font-weight:700}.yp-bas-asama .yp-cip button{min-width:40px}.yp-bas-onay{display:flex;gap:8px;align-items:center;font-size:13.5px;font-weight:600}.yp-bas-onay input{width:18px;height:18px;min-height:0!important;padding:0!important;accent-color:#f97316}#yp-kok.acik .yp-bas-tur button{background:#f8fafc;border-color:#cbd5e1}',
            '.yp-pdf-b{text-align:left;padding:12px 14px!important;display:block!important;white-space:normal!important;width:100%}.yp-pdf-b small{display:block;font-weight:500;font-size:12px;opacity:.8;margin-top:2px}',
            '.yp-sp .ad .ders{color:#7dd3fc}',
            // ☀️ açık tema
            '#yp-kok.acik{background:#f1f5f9;color:#0f172a}#yp-kok.acik .yp-ust{background:#f8fafcf2;border-color:#e2e8f0}#yp-kok.acik .yp-grup,#yp-kok.acik .yp-akis button,#yp-kok.acik .yp-pdf-ic{background:#fff;border-color:#e2e8f0;color:#0f172a}#yp-kok.acik .yp-grup{border-top-color:var(--r);box-shadow:0 1px 3px #0f172a14}#yp-kok.acik .yp-grup.cak{box-shadow:0 0 0 2px #ef4444}#yp-kok.acik .yp-akis button{border-left-color:var(--r)}',
            '#yp-kok.acik input,#yp-kok.acik select{background:#fff;color:#0f172a;border-color:#cbd5e1}#yp-kok.acik .yp-gbas input.ad{background:transparent}#yp-kok.acik .yp-b{background:#f1f5f9;border-color:#cbd5e1;color:#0f172a}#yp-kok.acik .yp-b.ana{background:#f97316;color:#1a0a00;border-color:#f97316}#yp-kok.acik .yp-b.yesil{background:#16a34a;color:#fff}#yp-kok.acik .yp-b.tehlike{background:#fef2f2;color:#b91c1c;border-color:#fecaca}',
            '#yp-kok.acik .yp-sp{border-color:#eef2f7}#yp-kok.acik .yp-sp.acik,#yp-kok.acik .yp-tasi,#yp-kok.acik .yp-ekle .sonuc button{background:#f8fafc;color:#0f172a;border-color:#e2e8f0}#yp-kok.acik .yp-sp .ik button{background:#f1f5f9;border-color:#cbd5e1;color:#0f172a}#yp-kok.acik .yp-tasi button{background:#fff;color:#0f172a;border:1px solid #e2e8f0;border-left:4px solid var(--r)}',
            '#yp-kok.acik .yp-sp .ad small,#yp-kok.acik .yp-ayar label,#yp-kok.acik .yp-bilgi label,#yp-kok.acik .yp-ozet{color:#475569}#yp-kok.acik .yp-sp .ad .yy{color:#0f172a}#yp-kok.acik .yp-sp .ad .ders{color:#0369a1}#yp-kok.acik .yp-sp .ad .uy{color:#b45309}#yp-kok.acik .yp-liste,#yp-kok.acik .yp-galt,#yp-kok.acik .yp-ekle{border-color:#e2e8f0}#yp-kok.acik .yp-cip button{background:#f8fafc;color:#334155;border-color:#cbd5e1}#yp-kok.acik .yp-cip button.on{background:#0284c7;color:#fff;border-color:#0284c7}#yp-kok.acik .yp-yeni{border-color:#cbd5e1;color:#64748b}',
            '@media print{#yp-kok{position:static;background:#fff;color:#000;overflow:visible}.yp-ust,.yp-galt,.yp-ekle,.yp-sp .ik,.yp-akis,.yp-yeni,.yp-bilgi{display:none!important}.yp-grup{break-inside:avoid;border-color:#999;background:#fff}.yp-izgara{display:block}.yp-grup{margin-bottom:12px}#yp-kok input,#yp-kok select{border:0;background:#fff;color:#000}}'
        ].join('\n') + '\n' + panoCss() + '\n' + yeniCss();
        document.head.appendChild(st);
    }

    // ---------------------------------------------------------------- 🖼 çizim
    function ypAc(id) {
        css(); let kok = document.getElementById('yp-kok'); if (!kok) { kok = document.createElement('div'); kok.id = 'yp-kok'; document.body.appendChild(kok); }
        kok.classList.toggle('acik', temaAcik());
        dersleriYukle().then(() => ypCizArka());
        P = P || { ac: {}, tasi: null, ekle: null, ara: '' };
        // bu hafta sonunun listesi bir kez kendiliğinden gelir (silinmediyse); sonra sunucuyla birleşir
        let o = oku();
        const l = programlar();
        P.id = id || P.id || (l.length === 1 ? l[0].id : null) || (o[TOHUM_ID] && !o[TOHUM_ID].sil ? TOHUM_ID : null);
        ypCiz();
        senkron(false).then(async () => {
            const o2 = oku();
            if (!o2[TOHUM_ID] && Date.now() < new Date(2026, 11, 8).getTime()) { const t = await tohumGetir(); if (t && !oku()[TOHUM_ID]) { t.t = Date.now(); const o3 = oku(); o3[TOHUM_ID] = t; yazYerel(o3); senkron(true); if (!P.id) P.id = TOHUM_ID; } }
            if (!P.id) { const l = programlar(); if (l.length === 1) P.id = l[0].id; }
            ypCizArka();
        });
    }
    // v501: arka plandan gelen yeniden çizim (ders saatleri, sunucu senkronu) kutuya yazarken ekranı silmesin — odak çıkınca çizilir
    function ypCizArka() {
        const kok = document.getElementById('yp-kok'); if (!kok) return;
        const a = document.activeElement;
        if (a && kok.contains(a) && /^(INPUT|SELECT|TEXTAREA)$/.test(a.tagName)) { if (!P.bekleyenCiz) { P.bekleyenCiz = true; a.addEventListener('blur', () => setTimeout(() => { P.bekleyenCiz = false; ypCizArka(); }, 0), { once: true }); } return; }
        ypCiz();
    }
    function ypKapat() { const k = document.getElementById('yp-kok'); if (k) k.remove(); if (P) clearTimeout(P.zam); senkron(true); }
    function listeHTML() {
        const l = programlar();
        return '<div class="yp-ust"><h2><small>DAĞ S.K.</small>📋 Yarışma programları</h2><button class="yp-b ana" onclick="ypYeniProgram()">＋ Yeni program</button><button class="yp-b" onclick="ypKapat()">✕</button></div>'
            + '<div class="yp-govde"><div class="yp-liste-sec">' + (l.length ? l.map((p) => '<button class="yp-b" style="padding:14px" onclick="ypAc(\'' + p.id + '\')"><b style="font-size:17px">' + esc(p.ad) + '</b><br><small style="color:#94a3b8">' + esc(tarihYazi(p.tarih)) + ' · ' + p.gruplar.length + ' grup · ' + p.gruplar.reduce((a, g) => a + g.sporcular.length, 0) + ' sporcu</small></button>').join('') : '<p style="color:#94a3b8">Henüz program yok.</p>') + '</div>' + (() => { const o = oku(), sl = Object.keys(o).map((k) => o[k]).filter((x) => x && x.sil && x.gruplar); return sl.length ? '<h3 style="margin:18px 0 8px;font-size:13px;color:#94a3b8">🗑 Silinen programlar</h3><div class="yp-liste-sec">' + sl.map((p) => '<button class="yp-b" style="padding:12px;opacity:.85" onclick="ypProgramGeriAl(\'' + p.id + '\')"><b>↩ Geri al: ' + esc(p.ad) + '</b><br><small style="color:#94a3b8">' + esc(tarihYazi(p.tarih)) + ' · ' + p.gruplar.length + ' grup</small></button>').join('') + '</div>' : ''; })() + '</div>';
    }
    function ypMenu(v) { P.menu = v == null ? !P.menu : !!v; ypCiz(); if (P.menu) setTimeout(() => document.addEventListener('click', () => { if (P && P.menu) { P.menu = false; ypCiz(); } }, { once: true }), 0); }
    function tarihYazi(t) { if (!t) return 'tarih yok'; const d = new Date(t + 'T12:00:00'); return isNaN(d) ? t : d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }); }
    function ypCiz() {
        const kok = document.getElementById('yp-kok'); if (!kok) return;
        const p = aktif(); if (!p) { kok.innerHTML = listeHTML(); return; }
        const cak = cakisma(p), top = p.gruplar.reduce((a, g) => a + g.sporcular.length, 0), sc = kok.scrollTop;
        const mn = P.menu ? '<div class="yp-menu" onclick="event.stopPropagation()">'
            + '<button onclick="ypMenu(0);ypProgramlar()">' + ik('klasor') + '<span>Programlar<small>diğer yarışmalar, yeni program</small></span></button>'
            + '<button onclick="ypMenu(0);ypMetin()">' + ik('kopya') + '<span>Metni kopyala<small>WhatsApp grubuna yapıştırmak için</small></span></button>'
            + '<button onclick="ypMenu(0);ypKopya()">' + ik('kopya') + '<span>Programı kopyala<small>gelecek yarışma için aynı gruplar</small></span></button>'
            + (gorunum() === 'pano' ? '<button onclick="ypMenu(0);ypGorunum(\'kart\')">' + ik('izgara') + '<span>Kart görünümü<small>gruplar yan yana kartlarda</small></span></button>' : '<button onclick="ypMenu(0);ypGorunum(\'pano\')">' + ik('liste') + '<span>Pano görünümü<small>özet, saat çizelgesi, kontrol</small></span></button>')
            + '<button onclick="ypMenu(0);ypTema()">' + ik(temaAcik() ? 'ay' : 'gunes') + '<span>' + (temaAcik() ? 'Koyu tema' : 'Açık tema') + '<small>ekranın rengi</small></span></button>'
            + '<button class="tehlike" onclick="ypMenu(0);ypProgramSil()">' + ik('cop') + '<span>Bütün programı sil<small>silinenlerden geri alınabilir</small></span></button></div>' : '';
        kok.innerHTML = '<div class="yp-ust"><h2><small>Yarışma programı' + (p.tarih ? ' · ' + esc(tarihYazi(p.tarih)) : '') + '</small>' + esc(p.ad) + '</h2>'
            + '<div class="yp-ust-dug"><button class="yp-b yesil yp-gun-b" onclick="ypGunBaslat()" title="Grupları saat sırasıyla Yarışma sekmesinde başlat">' + ik('bayrak') + '<span class="yz uzun">Yarışma gününü başlat</span><span class="kisa">Yarışma günü</span>' + (typeof yeniRozet === 'function' ? yeniRozet('2027-01-08') : '') + '</button>'
            + '<button class="yp-b" onclick="ypPdfMenu(null)" title="Yarışma listesi ve kişi skor kartları (PDF)">' + ik('pdf') + '<span class="yz">PDF</span></button>'
            + '<button class="yp-b" onclick="ypVeli()" title="Velilere: soyadı gizli PDF + WhatsApp mesajı">' + ik('mesaj') + '<span class="yz">Velilere</span></button>'
            + '<span class="yp-menu-k"><button class="yp-b' + (P.menu ? ' on' : '') + '" onclick="event.stopPropagation();ypMenu()" title="Diğer işler" aria-label="Diğer işler">' + ik('daha') + '</button>' + mn + '</span>'
            + '<button class="yp-b yp-kapat" onclick="ypKapat()" title="Kapat" aria-label="Kapat">' + ik('kapat') + '</button></div></div>'
            + (gorunum() === 'pano' ? panoHTML(p) : '<div class="yp-govde">'
            + '<div class="yp-bilgi"><label>Yarışmanın adı<input value="' + esc(p.ad) + '" onchange="ypAlan(\'ad\',this.value)"></label><label>Tarih<input type="date" value="' + esc(p.tarih || '') + '" onchange="ypAlan(\'tarih\',this.value)"></label><label>Yer<input value="' + esc(p.yer || '') + '" onchange="ypAlan(\'yer\',this.value)"></label></div>'
            + '<div class="yp-akis">' + p.gruplar.map((g) => '<button style="--r:' + g.renk + '" onclick="ypGit(\'' + g.id + '\')"><b>' + esc(g.saat || '--:--') + (g.bitis ? '–' + esc(g.bitis) : '') + '</b>' + esc(g.ad) + ' · ' + g.sporcular.length + (cak[g.id] ? ' <span class="cak">⚠ saat çakışıyor</span>' : '') + '</button>').join('') + '<button style="--r:#64748b" disabled><b>' + top + '</b>sporcu · ' + p.gruplar.length + ' grup</button></div>'
            + '<div class="yp-izgara">' + p.gruplar.map((g, gi) => grupHTML(p, g, gi, cak)).join('') + '<button class="yp-yeni" onclick="ypYeniGrup()">＋ Yeni grup</button></div>'
            + '<div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap"><button class="yp-b tehlike" onclick="ypProgramSil()">🗑 BÜTÜN programı sil</button><button class="yp-b" onclick="ypKopya()">⧉ Programı kopyala (gelecek yarışma için)</button></div>'
            + '</div>');
        kok.scrollTop = sc;
    }
    function grupHTML(p, g, gi, cak) {
        const opt = (l, v, ad) => l.map((x) => '<option value="' + esc(x) + '"' + (String(x) === String(v) ? ' selected' : '') + '>' + esc(ad ? ad(x) : x) + '</option>').join('');
        const mesafeOpt = MESAFE.indexOf(g.mesafe) === -1 ? MESAFE.concat([g.mesafe]) : MESAFE;
        const top = (g.seri || 0) * (g.ok || 0), gidQ = '\'' + g.id + '\'';
        return '<section class="yp-grup' + (cak[g.id] ? ' cak' : '') + '" id="yp-g-' + g.id + '" style="--r:' + g.renk + '">'
            + '<div class="yp-gbas"><span class="yp-adkalem" aria-hidden="true">✎</span>' + adKutu(g, gidQ) + '<span class="yp-say">' + g.sporcular.length + ' sporcu</span></div>'
            + '<div class="yp-ayar">'
            + '<label class="tam">Saat<div class="ikili"><input type="time" value="' + esc(g.saat || '') + '" onchange="ypG(' + gidQ + ',\'saat\',this.value)"><span style="flex:none">–</span><input type="time" value="' + esc(g.bitis || '') + '" onchange="ypG(' + gidQ + ',\'bitis\',this.value)"></div></label>'
            + '<label>Mesafe<select onchange="ypG(' + gidQ + ',\'mesafe\',this.value)">' + opt(mesafeOpt, g.mesafe) + '</select></label>'
            + '<label>Hedef yüzü<select onchange="ypG(' + gidQ + ',\'yuz\',this.value)">' + opt(Object.keys(YUZ), g.yuz, (k) => YUZ[k]) + '</select></label>'
            + '<label>Seri × ok<div class="ikili"><input type="number" min="1" max="40" value="' + (g.seri || 10) + '" onchange="ypG(' + gidQ + ',\'seri\',+this.value)" aria-label="Seri sayısı"><span style="flex:none">×</span><select onchange="ypG(' + gidQ + ',\'ok\',+this.value)" aria-label="Seri başına ok">' + opt([3, 6], g.ok) + '</select></div></label>'
            + '<label>Seri süresi<select onchange="ypG(' + gidQ + ',\'sure\',+this.value)">' + opt(SURE, g.sure, (s) => s + ' sn') + '</select></label>'
            + '<label class="tam">Renk<div class="ikili" style="gap:6px;justify-content:flex-start">' + RENK.map((r) => '<button type="button" aria-label="renk" onclick="ypG(' + gidQ + ',\'renk\',\'' + r + '\')" style="flex:none;width:26px;height:26px;border-radius:50%;border:' + (r === g.renk ? '3px solid #fff' : '0') + ';background:' + r + '"></button>').join('') + '</div></label>'
            + '<label class="tam">Not<input value="' + esc(g.not || '') + '" placeholder="ör. hedef 4\'te 3 kişi, ısınma 10 dk" onchange="ypG(' + gidQ + ',\'not\',this.value)"></label>'
            + '</div>'
            + '<div class="yp-ozet">🎯 ' + esc(g.mesafe) + ' · ' + esc(YUZ[g.yuz] || g.yuz) + ' · ' + (g.seri || 0) + ' seri × ' + (g.ok || 0) + ' ok = <b>' + top + ' ok</b> · ' + (g.sure || 120) + ' sn' + (yilAraligi(g) ? ' · doğum ' + yilAraligi(g) : '') + '</div>'
            + '<div class="yp-liste">' + g.sporcular.map((s, i) => sporcuHTML(p, g, s, i)).join('') + (g.sporcular.length ? '' : '<div style="padding:12px;color:#64748b">Bu grupta sporcu yok.</div>') + '</div>'
            + (P.ekle === g.id ? ekleHTML(p, g) : '')
            + '<div class="yp-galt"><button class="yp-b kucuk" onclick="ypEkleAc(' + gidQ + ')">＋ Sporcu ekle</button><button class="yp-b kucuk" onclick="ypPdfMenu(' + gidQ + ')" title="Bu grubun listesi ve skor kartları">🖨 PDF</button><button class="yp-b kucuk yesil" onclick="ypBaslat(' + gidQ + ')" title="Bu grubu Yarışma kurulumuna aktar">▶ Yarışmayı başlat</button>'
            + '<button class="yp-b kucuk" onclick="ypGrupTasi(' + gidQ + ',-1)" ' + (gi ? '' : 'disabled') + ' title="Grubu sola/yukarı al">◀</button><button class="yp-b kucuk" onclick="ypGrupTasi(' + gidQ + ',1)" ' + (gi < p.gruplar.length - 1 ? '' : 'disabled') + ' title="Grubu sağa/aşağı al">▶</button>'
            + '<button class="yp-b kucuk" onclick="ypYasaGore(' + gidQ + ')" title="Sporcuları doğum yılına göre sırala">↕ Yaşa göre</button><button class="yp-b kucuk tehlike" onclick="ypGrupSil(' + gidQ + ')">🗑</button></div>'
            + '</section>';
    }
    // v501: grup adı kutusu — çerçeveli + ✎ (eskiden saydamdı, yazı sanılıyordu), Enter = kaydet, boş bırakılırsa "Grup"
    function adKutu(g, gq) {
        return '<input class="ad" value="' + esc(g.ad) + '" placeholder="Grup adı" title="Grup adını değiştirmek için yaz, Enter\'a bas" onkeydown="if(event.key===\'Enter\')this.blur()" onchange="ypG(' + gq + ',\'ad\',this.value.trim()||\'Grup\')" aria-label="Grup adı">';
    }
    function sporcuHTML(p, g, s, i) {
        const uy = sporcuSatirUyari(s), gidQ = '\'' + g.id + '\'', tasi = P.tasi && P.tasi.g === g.id && P.tasi.i === i, duz = P.duz && P.duz.g === g.id && P.duz.i === i;
        const r = kayit(s), kat = r ? ((typeof LIG_ETIKET_KISA_AIDAT !== 'undefined' && LIG_ETIKET_KISA_AIDAT[s.k.split('|')[0]]) || s.k.split('|')[0]) + (r.yay ? ' · ' + r.yay : '') : '';
        const dy = dersYazi(s);
        const alt = [s.yil || dogumTarihi(s) ? '<b class="yy">' + esc(dogumYazi(s)) + '</b>' : '<span class="uy">yıl yok</span>', esc(kat), dy ? '<span class="ders">📅 ' + esc(dy) + '</span>' : '', esc(s.not || '')].filter(Boolean).join(' · ');
        return '<div class="yp-sp' + (duz || tasi ? ' acik' : '') + '"><span class="no">' + (i + 1) + '</span><div class="ad" onclick="ypDuzAc(' + gidQ + ',' + i + ')"><b>' + esc(adGoster(s.ad)) + '</b><small>' + alt + (uy.length ? ' <span class="uy">⚠ ' + esc(uy.join(', ')) + '</span>' : '') + '</small></div>'
            + '<div class="ik"><button onclick="ypTasiAc(' + gidQ + ',' + i + ')" title="Başka gruba taşı" class="' + (tasi ? 'on' : '') + '">⇄</button><button onclick="ypDuzAc(' + gidQ + ',' + i + ')" title="Düzenle: yıl, not, sıra, çıkar" class="' + (duz ? 'on' : '') + '">✎</button></div></div>'
            + (tasi ? '<div class="yp-tasi"><span>' + esc(adGoster(s.ad)) + ' →</span>' + p.gruplar.filter((x) => x.id !== g.id).map((x) => '<button style="--r:' + x.renk + '" onclick="ypTasi(' + gidQ + ',' + i + ',\'' + x.id + '\')">' + esc(x.ad) + '</button>').join('') + '<button style="--r:#64748b" onclick="ypTasiYeni(' + gidQ + ',' + i + ')">＋ Yeni grup</button></div>' : '')
            + (duz ? '<div class="yp-tasi yp-duz"><label>Doğum yılı<input type="number" min="1940" max="2030" value="' + (s.yil || '') + '" onchange="ypSp(' + gidQ + ',' + i + ',\'yil\',+this.value||null)"></label><label class="genis">Not<input value="' + esc(s.not || '') + '" placeholder="ör. yeni, geç gelecek" onchange="ypSp(' + gidQ + ',' + i + ',\'not\',this.value.trim())"></label>'
                + '<button style="--r:#64748b" onclick="ypSpYukari(' + gidQ + ',' + i + ')" ' + (i ? '' : 'disabled') + '>↑ Yukarı</button><button style="--r:#64748b" onclick="ypSpAsagi(' + gidQ + ',' + i + ')" ' + (i < g.sporcular.length - 1 ? '' : 'disabled') + '>↓ Aşağı</button><button style="--r:#ef4444" onclick="ypSpSil(' + gidQ + ',' + i + ')">✕ Gruptan çıkar</button></div>' : '');
    }
    // v533: kulüp kaydına bağlıysa kayıttaki ad (kayıt nasıl yazılmışsa); değilse listedeki gibi
    function spAd(s) { const r = kayit(s); return adGoster(r && s.k ? s.k.slice(s.k.indexOf('|') + 1) : s.ad); }
    // 🎨 v533 çizgi ikonlar (emoji yerine; kullanıcı: "hâlâ çok kötü, yazılar falan")
    const IK = {
        bayrak: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>', pdf: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>',
        mesaj: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>', daha: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
        kapat: '<path d="M6 6l12 12M18 6L6 18"/>', oynat: '<path d="M7 5l12 7-12 7z"/>', arti: '<path d="M12 5v14M5 12h14"/>',
        sirala: '<path d="M4 7h11M4 12h8M4 17h5"/><path d="M18 5v14M15 16l3 3 3-3"/>', sol: '<path d="M15 6l-6 6 6 6"/>', sag: '<path d="M9 6l6 6-6 6"/>',
        cop: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>', yukari: '<path d="M12 19V5M6 11l6-6 6 6"/>', asagi: '<path d="M12 5v14M6 13l6 6 6-6"/>',
        ara: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4-4"/>', saat: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
        kisi: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c.6-3.4 3-5.4 6-5.4s5.4 2 6 5.4"/><path d="M16 4.6a3.2 3.2 0 0 1 0 6.3M18.5 14.8c1.4.8 2.3 2.6 2.5 5.2"/>',
        kontrol: '<path d="M4 12.5l5 5L20 6.5"/>', uyari: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.5"/>', takvim: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
        hedef: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>', kopya: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
        liste: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.5M4 12h.5M4 18h.5"/>', izgara: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
        gunes: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
        ay: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>', klasor: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        tasi: '<path d="M7 7h11l-3-3M17 17H6l3 3"/>', madalya: '<path d="M8 3l2.5 6M16 3l-2.5 6"/><circle cx="12" cy="15" r="5.5"/><path d="M12 12.3l.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2L9.1 14.4l2-.3z"/>', kalem: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>'
    };
    const ik = (ad, b) => '<svg class="yp-ik" viewBox="0 0 24 24" width="' + (b || 18) + '" height="' + (b || 18) + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (IK[ad] || '') + '</svg>';
    function adGoster(ad) { return String(ad || '').replace(/\s+/g, ' ').trim(); } // kayıttaki gibi (büyük harf; "ALI" küçültülünce "Alı" oluyordu)
    function ekleHTML(p, g) {
        const ara = (P.ara || '').trim().toLocaleLowerCase('tr-TR'), var_ = {}; p.gruplar.forEach((x) => x.sporcular.forEach((s) => { if (s.k) var_[s.k] = x.ad; }));
        let sonuc = [];
        if (ara.length >= 2 && typeof turnuvaDB !== 'undefined') ['minikler', 'kucukler', 'yildizlar', 'buyukler'].forEach((gr) => Object.keys(turnuvaDB[gr] || {}).forEach((ad) => { if (ad.toLocaleLowerCase('tr-TR').indexOf(ara) !== -1) sonuc.push({ k: gr + '|' + ad, ad, r: turnuvaDB[gr][ad] }); }));
        sonuc = sonuc.slice(0, 12);
        return '<div class="yp-ekle"><input id="yp-ara" placeholder="Ad yaz (en az 2 harf)…" value="' + esc(P.ara || '') + '" oninput="ypAra(this.value)" autocomplete="off">'
            + '<div class="sonuc">' + sonuc.map((x) => '<button onclick="ypEkle(\'' + g.id + '\',\'' + kod(x.k) + '\')"><b>' + esc(adGoster(x.ad)) + '</b> <small>' + esc(x.r.dogumYili || '') + ' · ' + esc(x.k.split('|')[0]) + (x.r.pasif ? ' · pasif' : '') + (var_[x.k] ? ' · zaten ' + esc(var_[x.k]) + ' grubunda' : '') + '</small></button>').join('')
            + (ara.length >= 2 ? '<button onclick="ypEkleSerbest(\'' + g.id + '\')" style="border-style:dashed">＋ "' + esc(P.ara) + '" kayıtta yok, yine de ekle</button>' : '') + '</div>'
            + '<button class="yp-b kucuk" onclick="ypEkleAc(null)">Kapat</button></div>';
    }

    // ---------------------------------------------------------------- ✏️ işlemler
    function ypAlan(a, v) { degistir((p) => { p[a] = v; }); }
    function ypG(gid, a, v) { degistir((p) => { const g = grupBul(p, gid); if (g) g[a] = a === 'seri' ? Math.max(1, Math.min(40, v || 1)) : v; }); }
    function ypSp(gid, i, a, v) { degistir((p) => { const g = grupBul(p, gid); if (g && g.sporcular[i]) g.sporcular[i][a] = v; }); }
    function ypSpYukari(gid, i) { degistir((p) => { const l = grupBul(p, gid).sporcular; if (i > 0) { const z = l[i - 1]; l[i - 1] = l[i]; l[i] = z; if (P.duz) P.duz.i = i - 1; } }); }
    function ypSpSil(gid, i) { const p = aktif(), s = p && grupBul(p, gid).sporcular[i]; if (!s || !confirm(adGoster(s.ad) + ' bu gruptan çıkarılsın mı?')) return; P.tasi = null; P.duz = null; degistir((p) => { grupBul(p, gid).sporcular.splice(i, 1); }); }
    function ypSpNot(gid, i) { const p = aktif(), s = p && grupBul(p, gid).sporcular[i]; if (!s) return; const n = prompt(adGoster(s.ad) + ' için not (ör. yeni, sol elli, geç gelecek):', s.not || ''); if (n == null) return; ypSp(gid, i, 'not', n.trim()); }
    function ypTasiAc(gid, i) { P.duz = null; P.tasi = P.tasi && P.tasi.g === gid && P.tasi.i === i ? null : { g: gid, i }; ypCiz(); }
    function ypDuzAc(gid, i) { P.tasi = null; P.duz = P.duz && P.duz.g === gid && P.duz.i === i ? null : { g: gid, i }; ypCiz(); }
    function ypSpAsagi(gid, i) { degistir((p) => { const l = grupBul(p, gid).sporcular; if (i < l.length - 1) { const z = l[i + 1]; l[i + 1] = l[i]; l[i] = z; if (P.duz) P.duz.i = i + 1; } }); }
    function ypTasi(gid, i, hedef) { P.tasi = null; degistir((p) => { const a = grupBul(p, gid), b = grupBul(p, hedef); if (!a || !b) return; const s = a.sporcular.splice(i, 1)[0]; if (s) b.sporcular.push(s); }); showToastGuvenli('Taşındı'); }
    function ypTasiYeni(gid, i) { const ad = prompt('Yeni grubun adı:', 'Yeni grup'); if (!ad) return; P.tasi = null; degistir((p) => { const a = grupBul(p, gid), g = yeniGrup(p, ad.trim(), a); const s = a.sporcular.splice(i, 1)[0]; if (s) g.sporcular.push(s); }); }
    function yeniGrup(p, ad, ornek) {
        const son = p.gruplar[p.gruplar.length - 1], b = son && dakika(son.bitis), saat = b != null ? String(Math.floor((b + 15) / 60) % 24).padStart(2, '0') + ':' + String((b + 15) % 60).padStart(2, '0') : '';
        const g = { id: yeniId('g'), ad, renk: RENK[p.gruplar.length % RENK.length], saat, bitis: '', mesafe: (ornek || son || {}).mesafe || '18m', yuz: (ornek || son || {}).yuz || '6', seri: (ornek || son || {}).seri || 10, ok: (ornek || son || {}).ok || 3, sure: (ornek || son || {}).sure || 120, not: '', sporcular: [] };
        p.gruplar.push(g); return g;
    }
    function ypYeniGrup() { const ad = prompt('Yeni grubun adı (ör. Minikler, Kızlar 10 m):', 'Yeni grup'); if (!ad) return; let gid; degistir((p) => { gid = yeniGrup(p, ad.trim()).id; }); P.sec = gid; ypCiz(); setTimeout(() => ypGit(gid), 50); }
    function ypGrupAdDegis(gid) { const p = aktif(), g = p && grupBul(p, gid); if (!g) return; const ad = prompt('Grubun yeni adı:', g.ad); if (ad == null || !ad.trim()) return; ypG(gid, 'ad', ad.trim()); showToastGuvenli('Grup adı: ' + ad.trim()); }
    function ypGrupSil(gid) { const p = aktif(), g = p && grupBul(p, gid); if (!g) return; if (!confirm('"' + g.ad + '" grubu silinsin mi?' + (g.sporcular.length ? '\n' + g.sporcular.length + ' sporcu da listeden çıkar.' : ''))) return; degistir((p) => { p.gruplar = p.gruplar.filter((x) => x.id !== gid); }); }
    function ypGrupTasi(gid, yon) { degistir((p) => { const i = p.gruplar.findIndex((x) => x.id === gid), j = i + yon; if (i < 0 || j < 0 || j >= p.gruplar.length) return; const z = p.gruplar[i]; p.gruplar[i] = p.gruplar[j]; p.gruplar[j] = z; }); }
    // v534 (kullanıcı: "buradaki sırayı da düzeltmek istiyorum, istediğim gibi sıraya almak; hızlı"): sol listede grup sürükle-bırak,
    // ↑↓ okları, "Saate göre diz". Sıra programın sırasıdır (PDF, metin, Velilere, kart görünümü bu sırayı kullanır).
    let _gsur = null;
    function ypGlBasla(e, gid) { _gsur = gid; try { e.dataTransfer.setData('text/plain', 'grup|' + gid); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } }
    function ypGlUst(e) { if (!_gsur && !_spSurVar()) return; e.preventDefault(); e.currentTarget.classList.add('ust'); }
    function ypGlBirak(e, gid) {
        if (!_gsur) return ypSurBirak(e, gid, null);
        e.preventDefault(); e.currentTarget.classList.remove('ust'); const kim = _gsur; _gsur = null; if (kim === gid) return;
        degistir((p) => { const i = p.gruplar.findIndex((x) => x.id === kim), j = p.gruplar.findIndex((x) => x.id === gid); if (i < 0 || j < 0) return; const g = p.gruplar.splice(i, 1)[0]; p.gruplar.splice(j, 0, g); });
    }
    function ypSaateGore() {
        degistir((p) => { const l = p.gruplar.map((g, i) => ({ g, i })); l.sort((a, b) => (dakika(a.g.saat) == null ? 9999 : dakika(a.g.saat)) - (dakika(b.g.saat) == null ? 9999 : dakika(b.g.saat)) || a.i - b.i); p.gruplar = l.map((x) => x.g); });
        showToastGuvenli('Gruplar saate göre dizildi');
    }
    function ypYasaGore(gid) { degistir((p) => { grupBul(p, gid).sporcular.sort((a, b) => (b.yil || 0) - (a.yil || 0) || a.ad.localeCompare(b.ad, 'tr')); }); }
    function ypEkleAc(gid) { P.ekle = gid; P.ara = ''; ypCiz(); if (gid) setTimeout(() => { const i = document.getElementById('yp-ara'); if (i) i.focus(); }, 30); }
    function ypAra(v) { P.ara = v; const p = aktif(), g = p && grupBul(p, P.ekle); if (!g) return; const el = document.querySelector('#yp-g-' + g.id + ' .yp-ekle'); if (!el) return; const tmp = document.createElement('div'); tmp.innerHTML = ekleHTML(p, g); el.querySelector('.sonuc').replaceWith(tmp.querySelector('.sonuc')); }
    function ypEkle(gid, kEnc) {
        const k = decodeURIComponent(kEnc), i = k.indexOf('|'), r = typeof turnuvaDB !== 'undefined' && turnuvaDB[k.slice(0, i)] && turnuvaDB[k.slice(0, i)][k.slice(i + 1)];
        const p = aktif(), zaten = p && p.gruplar.find((x) => x.sporcular.some((s) => s.k === k));
        if (zaten && !confirm(adGoster(k.slice(i + 1)) + ' zaten "' + zaten.ad + '" grubunda. Bu gruba da eklensin mi?')) return;
        P.ara = ''; degistir((p) => { grupBul(p, gid).sporcular.push({ k, ad: k.slice(i + 1), yil: r && r.dogumYili > 1900 ? r.dogumYili : null, not: '' }); });
        setTimeout(() => { const el = document.getElementById('yp-ara'); if (el) el.focus(); }, 30);
    }
    function ypEkleSerbest(gid) { const ad = (P.ara || '').trim(); if (!ad) return; P.ara = ''; degistir((p) => { grupBul(p, gid).sporcular.push({ k: null, ad: ad.toLocaleUpperCase('tr-TR'), yil: null, not: 'kayıtta yok' }); }); }
    function ypGit(gid) { const el = document.getElementById('yp-g-' + gid); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function ypProgramlar() { P.id = null; ypCiz(); }
    function ypYeniProgram() {
        const ad = prompt('Yarışmanın adı:', 'Kulüp İçi Yarışma'); if (!ad) return;
        const o = oku(), id = yeniId('yp_'), d = new Date(); d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7 || 7));
        o[id] = { id, ad: ad.trim(), tarih: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), yer: 'DAĞ Salonu', not: '', t: Date.now(), gruplar: [] };
        yeniGrup(o[id], 'Grup 1'); o[id].gruplar[0].saat = '10:00'; yazYerel(o); senkron(true); P.id = id; ypCiz();
    }
    function ypKopya() {
        const p = aktif(); if (!p) return; const ad = prompt('Kopyanın adı:', p.ad + ' (kopya)'); if (!ad) return;
        const o = oku(), id = yeniId('yp_'), c = JSON.parse(JSON.stringify(p)); c.id = id; c.ad = ad.trim(); c.t = Date.now(); c.gruplar.forEach((g) => { g.id = yeniId('g'); });
        o[id] = c; yazYerel(o); senkron(true); P.id = id; ypCiz(); showToastGuvenli('Kopyalandı — tarih ve sporcuları düzenleyebilirsin');
    }
    function ypProgramSil() { const p = aktif(); if (!p || !confirm('BÜTÜN PROGRAM silinsin mi?\n\n"' + p.ad + '" · ' + p.gruplar.length + ' grup\n\n(Yalnız bir grubu silmek için soldaki grubu seçip grubun 🗑 düğmesini kullan.)')) return; const o = oku(); o[p.id] = Object.assign({}, p, { sil: true, t: Date.now() }); yazYerel(o); senkron(true); P.id = null; ypCiz(); showToastGuvenli('Program silindi — listedeki ↩ Geri al ile geri getirebilirsin'); }
    // v502 (kullanıcı programı grup yerine yanlışlıkla sildi): silinen program içeriğiyle kalır, listede ↩ Geri al
    function ypProgramGeriAl(id) { const o = oku(), p = o[id]; if (!p || !p.gruplar) return; o[id] = Object.assign({}, p, { t: Date.now() }); delete o[id].sil; yazYerel(o); senkron(true); P.id = id; ypCiz(); showToastGuvenli('↩ ' + p.ad + ' geri geldi'); }
    function showToastGuvenli(m) { try { showToast(m, 'success'); } catch (e) { } }

    // ---------------------------------------------------------------- 🖨 yazdır · 📋 metin
    function metin(p) {
        return '🏹 ' + p.ad + '\n' + tarihYazi(p.tarih) + (p.yer ? ' · ' + p.yer : '') + '\n\n' + p.gruplar.map((g) => '▪️ ' + g.ad.toLocaleUpperCase('tr-TR') + (g.saat ? '  ' + g.saat + (g.bitis ? '–' + g.bitis : '') : '') + '\n' + g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok\n'
            + g.sporcular.map((s, i) => (i + 1) + ') ' + adGoster(s.ad) + (s.yil ? ' (' + s.yil + ')' : '')).join('\n')).join('\n\n');
    }
    // 📨 v502 Velilere liste (2026-12-03, kullanıcı: "velilere gruplara mesaj atacağım; soy isimleri belli olmasın, soyadının tek harfi
    // ve nokta ya da 3 yıldız; listeleri ayrı ayrı indireyim, WhatsApp mesajı da olsun; katılım ücreti 50 TL gibi"). PDF'te ad + soyadı
    // baş harfi, doğum/ders bilgisi YOK; mesaj grup başına (api.whatsapp.com — wa.me değil).
    function gizliAd(ad, bicim) {
        const l = adGoster(ad).split(' ').filter(Boolean); if (l.length < 2) return l.join(' ');
        const son = l.pop(); return l.join(' ') + ' ' + son.charAt(0) + (bicim === 'yildiz' ? '***' : '.');
    }
    function veliBicim() { try { return localStorage.getItem('dag_yp_veli_ad') === 'yildiz' ? 'yildiz' : 'nokta'; } catch (e) { return 'nokta'; } }
    function ucretYazi(p) { const u = String(p.ucret == null ? '50' : p.ucret).trim(); return u ? (/^\d+([.,]\d+)?$/.test(u) ? u + ' TL' : u) : ''; }
    // v534 (kullanıcı: "velilere katılım sağlayan herkese madalya verilecektir ibaresini de yaz, ikon koy, kalın punto olsun")
    const MADALYA = 'Katılım sağlayan herkese madalya verilecektir!';
    function madalyaCiz(pdf, x, y, r) { // PDF'te emoji yok → çizilmiş madalya: kurdele + altın daire + yıldız
        pdf.setFillColor(215, 50, 4); pdf.triangle(x - r * .9, y - r * 2.2, x - r * .1, y - r * 2.2, x - r * .25, y - r * .5, 'F');
        pdf.setFillColor(252, 91, 1); pdf.triangle(x + r * .1, y - r * 2.2, x + r * .9, y - r * 2.2, x + r * .25, y - r * .5, 'F');
        pdf.setFillColor(253, 186, 30); pdf.circle(x, y, r, 'F'); pdf.setDrawColor(180, 110, 0); pdf.setLineWidth(0.4); pdf.circle(x, y, r * .72, 'S');
        const n = 5, d = []; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r * .25 : r * .55; d.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
        pdf.setFillColor(180, 110, 0); for (let i = 1; i < d.length - 1; i++) pdf.triangle(d[0][0], d[0][1], d[i][0], d[i][1], d[i + 1][0], d[i + 1][1], 'F');
    }
    function veliMetin(p, g) {
        const b = veliBicim(), u = ucretYazi(p);
        return 'Merhaba değerli velilerimiz 🏹\n\n' + 'DAĞ S.K. ' + p.ad + '\n📅 ' + tarihYazi(p.tarih) + (p.yer ? '\n📍 ' + p.yer : '') + '\n\n'
            + '▪️ ' + g.ad.toLocaleUpperCase('tr-TR') + (g.saat ? '\n⏰ ' + g.saat + (g.bitis ? '–' + g.bitis : '') : '') + '\n🎯 ' + g.mesafe + ' · ' + g.seri + ' seri × ' + g.ok + ' ok\n\n'
            + 'Yarışan sporcularımız:\n' + g.sporcular.map((s, i) => (i + 1) + ') ' + gizliAd(s.ad, b)).join('\n')
            + (u ? '\n\n💳 Katılım ücreti: ' + u : '') + '\n\n🏅 *' + MADALYA + '* 🏅'
            + '\n\nYarışma listesi PDF olarak ektedir. Sporcularımıza başarılar! 🎯';
    }
    function ypVeli() {
        const p = aktif(); if (!p) return; const b = veliBicim();
        let m = document.getElementById('yp-pdf'); if (!m) { m = document.createElement('div'); m.id = 'yp-pdf'; m.onclick = (e) => { if (e.target === m) ypPdfKapat(); }; document.getElementById('yp-kok').appendChild(m); }
        const ornek = (p.gruplar.find((g) => g.sporcular.length) || { sporcular: [{ ad: 'AHMET YILMAZ' }] }).sporcular[0].ad;
        m.innerHTML = '<div class="yp-pdf-ic yp-bas"><h3>📨 Velilere liste</h3><small>Soyadı gizli PDF + WhatsApp mesajı · her grup ayrı</small>'
            + '<div class="yp-pdf-et">SOYADI NASIL GÖRÜNSÜN?</div><div class="yp-cip"><button class="' + (b === 'nokta' ? 'on' : '') + '" onclick="ypVeliBicim(\'nokta\')">' + esc(gizliAd(ornek, 'nokta')) + '</button><button class="' + (b === 'yildiz' ? 'on' : '') + '" onclick="ypVeliBicim(\'yildiz\')">' + esc(gizliAd(ornek, 'yildiz')) + '</button></div>'
            + '<div class="yp-pdf-et">KATILIM ÜCRETİ</div><div style="display:flex;gap:8px;align-items:center"><input id="yp-ucret" value="' + esc(p.ucret == null ? '50' : p.ucret) + '" style="width:120px" onchange="ypUcret(this.value)" placeholder="ör. 50"><small class="yp-bas-not">TL · boş bırakırsan mesajda yazmaz</small></div>'
            + '<div class="yp-madalya">' + ik('madalya', 22) + '<b>' + MADALYA + '</b><small>mesajda ve PDF’te kalın yazılır</small></div>'
            + '<div class="yp-veli-l">' + p.gruplar.map((g) => '<div class="yp-veli-g" style="--r:' + g.renk + '"><span><b>' + esc(g.ad) + '</b><small>' + esc((g.saat || '') + (g.bitis ? '–' + g.bitis : '')) + ' · ' + g.sporcular.length + ' sporcu</small></span>'
                + '<button class="yp-b kucuk ana" onclick="ypVeliPdf(\'' + g.id + '\')">📄 PDF</button><button class="yp-b kucuk" onclick="ypVeliKopya(\'' + g.id + '\')">📋 Mesaj</button><button class="yp-b kucuk yesil" onclick="ypVeliWp(\'' + g.id + '\')">💬 WhatsApp</button></div>').join('') + '</div>'
            + '<button class="yp-b" onclick="ypVeliPdf(null)">📄 Bütün gruplar tek PDF</button><button class="yp-b" onclick="ypPdfKapat()">Kapat</button></div>';
    }
    function ypVeliBicim(v) { try { localStorage.setItem('dag_yp_veli_ad', v); } catch (e) { } ypVeli(); }
    function ypUcret(v) { degistir((p) => { p.ucret = String(v || '').trim(); }, false); }
    function ypVeliKopya(gid) { const p = aktif(), g = p && grupBul(p, gid); if (!g) return; const t = veliMetin(p, g); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => showToastGuvenli(g.ad + ' mesajı kopyalandı — WhatsApp grubuna yapıştır'), () => prompt('Metni kopyala:', t)); }
    function ypVeliWp(gid) { const p = aktif(), g = p && grupBul(p, gid); if (!g) return; window.open('https://api.whatsapp.com/send?text=' + encodeURIComponent(veliMetin(p, g)), '_blank'); }
    function ypVeliPdf(gid) {
        const p = aktif(); if (!p) return; const gl = gid ? [grupBul(p, gid)].filter(Boolean) : p.gruplar, b = veliBicim(), u = ucretYazi(p);
        pdfHazir((pdf) => {
            const W = 210, H = 297, mx = 14, uw = W - 2 * mx, rh = 7.6;
            gl.forEach((g, gi) => {
                if (gi) pdf.addPage();
                let y = _kurumsalBaslikCiz(pdf, mx, uw, 12, 'YARIŞMA LİSTESİ', p.ad + '  |  ' + tarihYazi(p.tarih) + (p.yer ? '  |  ' + p.yer : ''));
                y = grupBand(pdf, g, y, mx, uw);
                const sut = [{ a: '#', w: 10, orta: 1 }, { a: 'SPORCU', w: uw - 10 }]; y = tabloBas(pdf, sut, y, mx);
                g.sporcular.forEach((s, i) => {
                    if (y + rh > H - 40) { pdf.addPage(); y = 14; y = grupBand(pdf, g, y, mx, uw, true); y = tabloBas(pdf, sut, y, mx); }
                    if (i % 2) { pdf.setFillColor(246, 248, 251); pdf.rect(mx, y, uw, rh, 'F'); }
                    pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(100, 116, 139); pdf.text(String(i + 1), mx + 5, y + rh / 2 + 1.3, { align: 'center' });
                    pdf.setFont('helvetica', 'bold'); pdf.setFontSize(10); pdf.setTextColor(15, 23, 42); pdf.text(T(gizliAd(s.ad, b)), mx + 11.5, y + rh / 2 + 1.4);
                    pdf.setDrawColor(226, 232, 240); pdf.setLineWidth(0.15); pdf.line(mx, y + rh, mx + uw, y + rh); y += rh;
                });
                y += 6; const satir = [['Tarih', tarihYazi(p.tarih)], ['Saat', (g.saat || '—') + (g.bitis ? ' – ' + g.bitis : '')], p.yer ? ['Yer', p.yer] : null, ['Atış', g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok'], u ? ['Katılım ücreti', u] : null].filter(Boolean);
                const kh = 6 + satir.length * 6; if (y + kh > H - 18) { pdf.addPage(); y = 14; }
                pdf.setFillColor(241, 245, 249); pdf.roundedRect(mx, y, uw, kh, 2, 2, 'F');
                satir.forEach((r, i) => { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(9); pdf.setTextColor(71, 85, 105); pdf.text(T(r[0]), mx + 5, y + 7 + i * 6); pdf.setFont('helvetica', 'bold'); pdf.setTextColor(15, 23, 42); pdf.text(T(r[1]), mx + 40, y + 7 + i * 6); });
                y += kh + 5; if (y + 18 > H - 18) { pdf.addPage(); y = 14; }
                pdf.setFillColor(255, 243, 224); pdf.setDrawColor(252, 91, 1); pdf.setLineWidth(0.6); pdf.roundedRect(mx, y, uw, 16, 3, 3, 'FD');
                madalyaCiz(pdf, mx + 11, y + 10, 3.6); madalyaCiz(pdf, mx + uw - 11, y + 10, 3.6);
                pdf.setFont('helvetica', 'bold'); pdf.setFontSize(13); pdf.setTextColor(134, 28, 2); pdf.text(T(MADALYA.toLocaleUpperCase('tr-TR')), mx + uw / 2, y + 10, { align: 'center' });
            });
            _kurumsalAltBilgiCiz(pdf, W, H);
            pdf.save(dosyaAdi(p, 'veli_listesi', gid ? gl[0] : null));
        });
    }
    function ypMetin() { const p = aktif(); if (!p) return; const t = metin(p); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => showToastGuvenli('Program metni kopyalandı — WhatsApp\'a yapıştırabilirsin'), () => prompt('Metni kopyala:', t)); }
    function ypYazdir() {
        const p = aktif(); if (!p) return;
        const html = '<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>' + esc(p.ad) + '</title><style>body{font:13px system-ui,sans-serif;margin:16mm;color:#111}h1{margin:0;font-size:22px}p.alt{margin:2px 0 14px;color:#555}.g{break-inside:avoid;margin:0 0 12px;border:1px solid #bbb;border-top:6px solid var(--r);border-radius:6px;padding:8px 10px}.g h2{margin:0;font-size:16px;display:flex;justify-content:space-between}.g .ay{color:#444;margin:2px 0 6px}table{width:100%;border-collapse:collapse}td{padding:3px 4px;border-bottom:1px solid #eee}td.n{width:24px;color:#888}td.y{width:50px;text-align:right}td.k{width:90px}</style></head><body>'
            + '<h1>🏹 ' + esc(p.ad) + '</h1><p class="alt">' + esc(tarihYazi(p.tarih)) + (p.yer ? ' · ' + esc(p.yer) : '') + ' · ' + p.gruplar.reduce((a, g) => a + g.sporcular.length, 0) + ' sporcu</p>'
            + p.gruplar.map((g) => '<div class="g" style="--r:' + g.renk + '"><h2><span>' + esc(g.ad) + '</span><span>' + esc(g.saat || '') + (g.bitis ? '–' + esc(g.bitis) : '') + '</span></h2><div class="ay">' + esc(g.mesafe) + ' · ' + esc(YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok = ' + g.seri * g.ok + ' ok · ' + g.sure + ' sn' + (g.not ? ' · ' + esc(g.not) : '') + '</div><table>'
                + g.sporcular.map((s, i) => '<tr><td class="n">' + (i + 1) + '</td><td>' + esc(adGoster(s.ad)) + '</td><td class="y">' + (s.yil || '') + '</td><td class="k"></td></tr>').join('') + '</table></div>').join('') + '</body></html>';
        const f = document.createElement('iframe'); f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0'; document.body.appendChild(f);
        f.contentDocument.open(); f.contentDocument.write(html); f.contentDocument.close();
        setTimeout(() => { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) { } setTimeout(() => f.remove(), 60000); }, 300);
    }

    // ---------------------------------------------------------------- ▶ grubu Yarışma kurulumuna aktar
    // ▶ v502 (2026-12-03, kullanıcı: "isteğe göre eşleşmeli olsun, bütün sporcular ya da ilk 8 ilk 4 gibi seçenekler; yarı finale
    // kadar 4 puanda biten diğerleri 6 puan gibi seçenekler; her eleme başı sorabilir"). Başlatmadan önce biçim seçilir, grupta saklanır
    // (g.bicim), yarışma kurulumuna taşınır (t.tur, t.eleme.boyut/kura/sistem/hedefler/turSor/bronz) — orada da değiştirilebilir.
    const ASAMA = [['erken', 'İlk turlar'], ['ceyrek', 'Çeyrek final'], ['yari', 'Yarı final'], ['final', 'Final + bronz']];
    const HAZIR = [['wa', 'Hepsi 6 (WA)', [6, 6, 6, 6]], ['yari4', 'Yarı finale kadar 4, sonra 6', [4, 4, 6, 6]], ['son6', 'Finale kadar 4, final 6', [4, 4, 4, 6]], ['hizli', 'Hepsi 4 (hızlı)', [4, 4, 4, 4]]];
    const BICIM = { siralama: ['🏹 Sıralama turu', 'Herkes aynı serileri atar, puan sıralaması çıkar'], siralama_eleme: ['🏹 → ⚔️ Sıralama + eleme', 'Önce sıralama turu, sonra ilk N eşleşmeli eleme'], eleme: ['⚔️ Doğrudan eleme', 'Sıralama yok, hemen eşleşmeli maçlar'] };
    function bicimVarsayilan(g) { const mak = /makaral/i.test(g.ad || ''); return { tur: 'siralama', boyut: 8, kura: 'ort', sistem: mak ? 'toplam' : 'set', hedefler: { erken: 4, ceyrek: 4, yari: 6, final: 6 }, turSor: false, bronz: true }; }
    function ypBaslat(gid) {
        const p = aktif(), g = p && grupBul(p, gid); if (!g) return;
        const kayitli = g.sporcular.filter((s) => kayit(s)).map((s) => s.k);
        if (!kayitli.length) return alert('Bu grupta kulüp kaydı olan sporcu yok.');
        P.bas = { gid, b: Object.assign(bicimVarsayilan(g), JSON.parse(JSON.stringify(g.bicim || {}))) };
        ypBasCiz();
    }
    function ypBasCiz() {
        const p = aktif(), g = p && P.bas && grupBul(p, P.bas.gid); if (!g) return; const b = P.bas.b;
        const kayitli = g.sporcular.filter((s) => kayit(s)), disari = g.sporcular.filter((s) => !kayit(s)).map((s) => adGoster(s.ad)), n = kayitli.length;
        let m = document.getElementById('yp-pdf'); if (!m) { m = document.createElement('div'); m.id = 'yp-pdf'; m.onclick = (e) => { if (e.target === m) ypPdfKapat(); }; document.getElementById('yp-kok').appendChild(m); }
        const cip = (ad, on, fn) => '<button type="button" class="' + (on ? 'on' : '') + '" onclick="' + fn + '">' + ad + '</button>';
        const eleme = b.tur !== 'siralama', boyutlar = [16, 8, 4].filter((x) => x < n);
        if (b.boyut && b.boyut >= n) b.boyut = 0;
        const hz = HAZIR.find((h) => ASAMA.every((a, i) => (+b.hedefler[a[0]] || 6) === h[2][i]));
        const tablo = (() => { let k = 1, gi = b.boyut || n; while (k < gi) k *= 2; return k; })();
        m.innerHTML = '<div class="yp-pdf-ic yp-bas"><h3>▶ ' + esc(g.ad) + ' · nasıl yarışsın?</h3><small>' + n + ' sporcu · ' + esc(g.mesafe) + ' · ' + esc(YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok · ' + g.sure + ' sn</small>'
            + (disari.length ? '<div class="yp-bas-uy">⚠ Kayıtta olmadığı için aktarılmayacak: ' + esc(disari.join(', ')) + '</div>' : '')
            + '<div class="yp-bas-tur">' + Object.keys(BICIM).map((k) => '<button type="button" class="' + (b.tur === k ? 'on' : '') + '" onclick="ypBasAyar(\'tur\',\'' + k + '\')"><b>' + BICIM[k][0] + '</b><small>' + BICIM[k][1] + '</small></button>').join('') + '</div>'
            + (eleme ? '<div class="yp-pdf-et">ELEMEYE KAÇ SPORCU?</div><div class="yp-cip">' + cip('Tümü (' + n + ')', !b.boyut, "ypBasAyar('boyut',0)") + boyutlar.map((x) => cip('İlk ' + x, b.boyut === x, "ypBasAyar('boyut'," + x + ")")).join('') + '</div>'
                + '<small class="yp-bas-not">' + tablo + '\'li tablo · ' + (b.boyut || n) + ' sporcu' + (tablo > (b.boyut || n) ? ' · ' + (tablo - (b.boyut || n)) + ' bay (en üst sıradakiler ilk turu geçer)' : '') + (b.tur === 'siralama_eleme' ? ' · eşleşme sıralama turuna göre (1–son, 2–sondan bir…)' : '') + '</small>'
                + (b.tur === 'eleme' ? '<div class="yp-pdf-et">EŞLEŞME</div><div class="yp-cip">' + cip('📊 Ortalamaya göre', b.kura !== 'kura', "ypBasAyar('kura','ort')") + cip('🔀 Kura', b.kura === 'kura', "ypBasAyar('kura','kura')") + '</div>' : '')
                + '<div class="yp-pdf-et">MAÇ SİSTEMİ</div><div class="yp-cip">' + cip('🎯 Set (klasik)', b.sistem !== 'toplam', "ypBasAyar('sistem','set')") + cip('➕ Toplam puan (makaralı)', b.sistem === 'toplam', "ypBasAyar('sistem','toplam')") + '</div>'
                + (b.sistem !== 'toplam' ? '<div class="yp-pdf-et">MAÇ KAÇ PUANDA BİTSİN?</div><div class="yp-cip">' + HAZIR.map((h) => cip(h[1], hz && hz[0] === h[0], "ypBasHazir('" + h[0] + "')")).join('') + '</div>'
                    + '<div class="yp-bas-asama">' + ASAMA.map((a) => '<span>' + a[1] + '</span><div class="yp-cip">' + [3, 4, 5, 6].map((h) => cip(h + '', (+b.hedefler[a[0]] || 6) === h, "ypBasHedef('" + a[0] + "'," + h + ")")).join('') + '</div>').join('') + '</div>'
                    + '<small class="yp-bas-not">Seti alan 2, berabere 1 puan · 4 puan = en çok 3 set · 6 puan = en çok 5 set · eşitlikte tek ok</small>'
                    + '<label class="yp-bas-onay"><input type="checkbox"' + (b.turSor ? ' checked' : '') + ' onchange="P_bas_sor(this.checked)"> 🗣 Her tur başında bana sor (ilk maçı açınca o turun puanını seçerim)</label>'
                    : '<small class="yp-bas-not">Makaralı: 5 seri × 3 ok, toplamı yüksek kazanır · eşitlikte tek ok</small>')
                + '<label class="yp-bas-onay"><input type="checkbox"' + (b.bronz !== false ? ' checked' : '') + ' onchange="ypBasAyar(\'bronz\',this.checked,1)"> 🥉 Bronz madalya maçı</label>' : '')
            + '<button class="yp-b ana yp-pdf-b" onclick="ypBasOnay()">▶ Yarışma kurulumuna geç<small>' + esc(BICIM[b.tur][0]) + (eleme ? ' · ' + (b.boyut ? 'ilk ' + b.boyut : 'tümü') + (b.sistem !== 'toplam' ? ' · ' + ASAMA.map((a) => +b.hedefler[a[0]] || 6).join('/') + ' puan' + (b.turSor ? ' · her tur sorulur' : '') : ' · toplam puan') : '') + ' — kurulumda sporcuları kontrol edip başlatırsın</small></button>'
            + '<button class="yp-b" onclick="ypPdfKapat()">Vazgeç</button></div>';
    }
    function ypBasAyar(a, v, ciz) { if (!P.bas) return; P.bas.b[a] = v; if (ciz !== 1) ypBasCiz(); }
    function ypBasHazir(id) { const h = HAZIR.find((x) => x[0] === id); if (!h || !P.bas) return; ASAMA.forEach((a, i) => { P.bas.b.hedefler[a[0]] = h[2][i]; }); ypBasCiz(); }
    function ypBasHedef(a, h) { if (!P.bas) return; P.bas.b.hedefler[a] = h; ypBasCiz(); }
    function P_bas_sor(v) { if (P.bas) P.bas.b.turSor = !!v; }
    function ypBasOnay() {
        const p = aktif(), g = p && P.bas && grupBul(p, P.bas.gid); if (!g) return; const b = JSON.parse(JSON.stringify(P.bas.b)), gid = g.id;
        const kayitli = g.sporcular.filter((s) => kayit(s)).map((s) => s.k);
        ypPdfKapat(); P.bas = null;
        degistir((x) => { const gg = grupBul(x, gid); if (gg) gg.bicim = b; }, false);
        const uygula = () => {
            const t = yzKurulumTaslak();
            t.katilimci = kayitli.slice(); t.bilinen = t.bilinen || {}; kayitli.forEach((k) => { t.bilinen[k] = 1; });
            t.mesafe = g.mesafe; t.yuz = g.yuz; t.format = yzFormatAnahtar(g.seri, g.ok); t.sure = g.sure; t.kategori = 'serbest';
            t.tur = b.tur === 'eleme' ? 'eleme' : 'siralama';
            t.eleme = Object.assign({}, t.eleme || {}, { sistem: b.sistem === 'toplam' ? 'toplam' : 'set', boyut: b.tur === 'siralama' ? 0 : (b.boyut || 0), kura: b.kura === 'kura' ? 'kura' : 'ort', bronz: b.bronz !== false, hedefler: Object.assign({}, b.hedefler), turSor: !!b.turSor });
            t.programGrup = { program: p.id, grup: g.id, ad: g.ad, bicim: b.tur };
            _yz.yeniKur = true; yzModAyarla('siralama'); yzCiz(); showToastGuvenli('▶ ' + g.ad + ' kuruldu (' + BICIM[b.tur][0] + ') — sporcuları kontrol edip başlat');
        };
        if (typeof kmAracSec !== 'function') return alert('Yarışma, Karışık Sınıf içinden açılır. Önce Karışık Sınıf\'a gir.');
        ypKapat(); try { kmAracSec('yarisma'); } catch (e) { }
        let n = 0; const bekle = setInterval(() => {
            if (typeof yzKurulumTaslak === 'function' && typeof yzCiz === 'function' && typeof yzOku === 'function') {
                clearInterval(bekle);
                if (yzSuren(yzOku().durum)) { alert('Şu an devam eden bir yarışma turu var. Önce onu bitir (⋯ › Bitir), sonra "' + g.ad + '" grubunu başlat.'); return; }
                uygula();
            } else if (++n > 60) { clearInterval(bekle); alert('Yarışma ekranı açılamadı — Karışık Sınıf › Yarışma\'dan tekrar dene.'); }
        }, 250);
    }

    // 🏁 v532 (2026-12-09, kullanıcı: "hafta sonu yarışma için grupların yarışmalarını başlat gibi bir seçenek; yarışma sekmesine aktarabilir"):
    // program Yarışma sekmesine "yarışma günü" olarak bağlanır (dag_yz_gun) → orada gruplar saat sırasıyla: ✓ bitti · ● sürüyor · ▶ sıradaki.
    // Başlatma, kart ve durum takibi dagsk-km-yarisma-pro.js (yzGun*) içinde.
    function ypGunBaslat() {
        const p = aktif(); if (!p) return;
        if (!p.gruplar.some((g) => g.sporcular.some((s) => kayit(s)))) return alert('Bu programda kulüp kaydı olan sporcu yok.');
        try { localStorage.setItem('dag_yz_gun', JSON.stringify({ id: p.id, t: Date.now() })); } catch (e) { }
        if (typeof kmAracSec !== 'function') return alert('Yarışma, Karışık Sınıf içinden açılır. Önce Karışık Sınıf’a gir.');
        ypKapat(); try { kmAracSec('yarisma'); } catch (e) { }
        let n = 0; const bekle = setInterval(() => {
            if (typeof yzGunAc === 'function' && typeof yzOku === 'function') { clearInterval(bekle); yzGunAc(p.id); }
            else if (++n > 60) { clearInterval(bekle); alert('Yarışma ekranı açılamadı — Karışık Sınıf › Yarışma’dan tekrar dene.'); }
        }, 250);
    }

    // ---------------------------------------------------------------- 📅 ders günü / saati (Ders Programı katılımcıları) · doğum tarihi
    // v493 (kullanıcı: "doğum tarihine göre sıralanabilir, yanında hangi gün ve saat geldiği yazsın")
    const GUNK = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
    let _ders = null; // { 'grup|ad': ['Cmt 15:40', ...] }
    function dersleriYukle() {
        if (_ders) return Promise.resolve(_ders);
        const al = typeof kmProgramSlotlariGetir === 'function' ? kmProgramSlotlariGetir() : fetch('/api/antrenman-programi').then((r) => r.json()).then((d) => d.slots || []);
        return Promise.resolve(al).then((sl) => {
            const m = {};
            (sl || []).slice().sort((a, b) => String(a.baslangicSaat).localeCompare(String(b.baslangicSaat))).forEach((s) => {
                const g = (s.gunler && s.gunler.length ? s.gunler : [s.gun]).map(Number).sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
                const et = g.map((x) => GUNK[x]).join('+') + ' ' + (s.baslangicSaat || '');
                (s.katilimcilar || []).forEach((k) => { const key = k.grup + '|' + k.ad; (m[key] = m[key] || []); if (m[key].indexOf(et) === -1) m[key].push(et); });
            });
            return (_ders = m);
        }).catch(() => (_ders = {}));
    }
    function dersYazi(s) { return s.k && _ders && _ders[s.k] ? _ders[s.k].join(' · ') : ''; }
    function dogumTarihi(s) { const r = kayit(s); const d = r && r.dogumTarihi; return d && (!s.yil || +d.slice(0, 4) === s.yil) ? d : null; }
    function dogumYazi(s) { const d = dogumTarihi(s); return d ? d.split('-').reverse().join('.') : (s.yil ? String(s.yil) : ''); }
    function dogumAnahtar(s) { const d = dogumTarihi(s); return d || (s.yil ? s.yil + '-07-01' : ''); }
    function sirala(l, sira) {
        const c = l.slice();
        if (sira === 'buyuk') c.sort((a, b) => (dogumAnahtar(a) || '9999').localeCompare(dogumAnahtar(b) || '9999') || a.ad.localeCompare(b.ad, 'tr'));
        else if (sira === 'kucuk') c.sort((a, b) => (dogumAnahtar(b) || '0000').localeCompare(dogumAnahtar(a) || '0000') || a.ad.localeCompare(b.ad, 'tr'));
        else if (sira === 'ad') c.sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
        return c;
    }

    // ---------------------------------------------------------------- ☀️ tema (koyu varsayılan; açık seçilirse bu cihazda hatırlanır)
    function temaAcik() { try { return localStorage.getItem('dag_yp_tema') === 'acik'; } catch (e) { return false; } }
    function ypTema() { const a = !temaAcik(); try { localStorage.setItem('dag_yp_tema', a ? 'acik' : 'koyu'); } catch (e) { } const k = document.getElementById('yp-kok'); if (k) k.classList.toggle('acik', a); ypCiz(); }

    // ---------------------------------------------------------------- 🖨 PDF: yarışma listesi · kişi skor kartları (v493)
    const SIRALAR = [['buyuk', 'Doğum: büyükten küçüğe'], ['kucuk', 'Doğum: küçükten büyüğe'], ['ad', 'Ada göre'], ['liste', 'Listedeki sıra']];
    function ypPdfMenu(gid) {
        const p = aktif(); if (!p) return; const g = gid ? grupBul(p, gid) : null;
        P.pdf = { gid: gid || null }; if (!P.pdfSira) P.pdfSira = 'buyuk';
        let m = document.getElementById('yp-pdf'); if (!m) { m = document.createElement('div'); m.id = 'yp-pdf'; m.onclick = (e) => { if (e.target === m) ypPdfKapat(); }; document.getElementById('yp-kok').appendChild(m); }
        const n = g ? g.sporcular.length : p.gruplar.reduce((a, x) => a + x.sporcular.length, 0);
        m.innerHTML = '<div class="yp-pdf-ic"><h3>🖨 PDF · ' + esc(g ? g.ad : 'Bütün gruplar') + '</h3><small>' + n + ' sporcu' + (g ? '' : ' · ' + p.gruplar.length + ' grup') + '</small>'
            + '<div class="yp-pdf-et">Sıralama (her grubun içinde)</div><div class="yp-cip">' + SIRALAR.map((x) => '<button class="' + (x[0] === P.pdfSira ? 'on' : '') + '" onclick="ypPdfSira(\'' + x[0] + '\')">' + x[1] + '</button>').join('') + '</div>'
            + '<button class="yp-b ana yp-pdf-b" onclick="ypPdfListe()">📄 Yarışma listesi<small>doğum tarihi · ders günü ve saati · geldi kutusu · hedef no</small></button>'
            + '<button class="yp-b yp-pdf-b" onclick="ypPdfKart()">🎯 Kişi skor kartları<small>bir A4 sayfada 4 kart · seri × ok kutuları · toplam · 10 / X · imza</small></button>'
            + '<button class="yp-b" onclick="ypPdfKapat()">Kapat</button></div>';
    }
    function ypPdfSira(s) { P.pdfSira = s; ypPdfMenu(P.pdf && P.pdf.gid); }
    function ypPdfKapat() { const m = document.getElementById('yp-pdf'); if (m) m.remove(); }
    const T = (s) => (typeof _trTranslit === 'function' ? _trTranslit(s) : String(s || ''));
    const hex = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''), n = m ? parseInt(m[1], 16) : 0x38bdf8; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
    const ayarYazi = (g) => g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok = ' + g.seri * g.ok + ' ok · ' + g.sure + ' sn';
    function pdfGruplar(p) { return P.pdf && P.pdf.gid ? [grupBul(p, P.pdf.gid)].filter(Boolean) : p.gruplar; }
    function dosyaAdi(p, ek, g) { return ('DAG_' + (g ? g.ad : p.ad) + '_' + (p.tarih || '') + '_' + ek).replace(/[^A-Za-z0-9ÇĞİÖŞÜçğıöşü.\-]+/g, '_') + '.pdf'; }
    function pdfHazir(fn) {
        if (typeof _yeniPdfAl !== 'function') { alert('PDF aracı yüklenmedi — sayfayı yenileyip tekrar dene.'); return; }
        showToastGuvenli('PDF hazırlanıyor…');
        Promise.all([_yeniPdfAl('portrait'), dersleriYukle()]).then((r) => fn(r[0])).catch((e) => { console.error(e); alert('PDF hazırlanamadı: ' + (e && e.message || e)); });
    }
    function grupBand(pdf, g, y, mx, uw, devam) {
        const c = hex(g.renk);
        pdf.setFillColor(c[0], c[1], c[2]); pdf.roundedRect(mx, y, 2.5, 12.5, 1, 1, 'F');
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(14); pdf.setTextColor(15, 23, 42);
        pdf.text(T(g.ad + (devam ? '  (devam)' : '')), mx + 6, y + 5.5);
        if (g.saat) { pdf.setFontSize(12); pdf.text(T(g.saat + (g.bitis ? ' – ' + g.bitis : '')), mx + uw, y + 5.5, { align: 'right' }); }
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(8.5); pdf.setTextColor(71, 85, 105);
        pdf.text(T(ayarYazi(g) + '  ·  ' + g.sporcular.length + ' sporcu' + (g.not ? '  ·  ' + g.not : '')).slice(0, 150), mx + 6, y + 11);
        return y + 16;
    }
    function tabloBas(pdf, sut, y, mx) {
        const uw = sut.reduce((a, c) => a + c.w, 0); pdf.setFillColor(15, 23, 42); pdf.rect(mx, y, uw, 6.5, 'F');
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.2); pdf.setTextColor(255, 255, 255);
        let x = mx; sut.forEach((c) => { pdf.text(T(c.a), c.orta ? x + c.w / 2 : x + 1.5, y + 4.4, c.orta ? { align: 'center' } : undefined); x += c.w; });
        return y + 6.5;
    }
    function ypPdfListe() {
        const p = aktif(); if (!p) return; const gl = pdfGruplar(p), sira = P.pdfSira || 'buyuk';
        pdfHazir((pdf) => {
            const W = 210, H = 297, mx = 14, uw = W - 2 * mx, rh = 7.2;
            let y = _kurumsalBaslikCiz(pdf, mx, uw, 12, 'YARIŞMA LİSTESİ', p.ad + '  |  ' + tarihYazi(p.tarih) + (p.yer ? '  |  ' + p.yer : ''));
            const sut = [{ a: '#', w: 8, orta: 1 }, { a: 'AD SOYAD', w: 64 }, { a: 'DOĞUM', w: 21 }, { a: 'DERS GÜNÜ / SAATİ', w: 49 }, { a: 'GELDİ', w: 13, orta: 1 }, { a: 'HEDEF', w: uw - 155, orta: 1 }];
            gl.forEach((g, gi) => {
                const l = sirala(g.sporcular, sira);
                if (gi && y + 16 + 6.5 + rh * Math.min(4, l.length) > H - 18) { pdf.addPage(); y = 14; } else if (gi) y += 4;
                y = grupBand(pdf, g, y, mx, uw); y = tabloBas(pdf, sut, y, mx);
                l.forEach((s, i) => {
                    if (y + rh > H - 16) { pdf.addPage(); y = 14; y = grupBand(pdf, g, y, mx, uw, true); y = tabloBas(pdf, sut, y, mx); }
                    if (i % 2) { pdf.setFillColor(246, 248, 251); pdf.rect(mx, y, uw, rh, 'F'); }
                    let x = mx;
                    const deg = [String(i + 1), adGoster(s.ad), dogumYazi(s), dersYazi(s) || '—', '', ''];
                    sut.forEach((c, j) => {
                        if (j === 4) { pdf.setDrawColor(100, 116, 139); pdf.setLineWidth(0.3); pdf.rect(x + c.w / 2 - 2.2, y + rh / 2 - 2.2, 4.4, 4.4); }
                        else if (j === 5) { pdf.setDrawColor(203, 213, 225); pdf.setLineWidth(0.2); pdf.line(x + 3, y + rh - 1.6, x + c.w - 3, y + rh - 1.6); }
                        else if (deg[j]) {
                            pdf.setFont('helvetica', j === 1 ? 'bold' : 'normal'); pdf.setFontSize(j === 3 ? 7.8 : j === 0 ? 8 : 9.2); pdf.setTextColor(j === 3 || j === 0 ? 100 : 15, j === 3 || j === 0 ? 116 : 23, j === 3 || j === 0 ? 139 : 42);
                            const t = pdf.splitTextToSize(T(deg[j]), c.w - 2.5)[0]; pdf.text(t, c.orta ? x + c.w / 2 : x + 1.5, y + rh / 2 + 1.3, c.orta ? { align: 'center' } : undefined);
                        }
                        x += c.w;
                    });
                    if (!s.k) { pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.5); pdf.setTextColor(180, 83, 9); pdf.text(T('kayıtta yok'), mx + sut[0].w + sut[1].w - 1.5, y + rh / 2 + 1.2, { align: 'right' }); }
                    pdf.setDrawColor(226, 232, 240); pdf.setLineWidth(0.15); pdf.line(mx, y + rh, mx + uw, y + rh);
                    y += rh;
                });
            });
            _kurumsalAltBilgiCiz(pdf, W, H);
            pdf.save(dosyaAdi(p, 'liste', P.pdf && P.pdf.gid ? gl[0] : null));
            ypPdfKapat();
        });
    }
    // Kişi skor kartı (v494, kullanıcı: "yazıcıdan çıktı alsam zarara girerim, bir A4'e 4 sporcu gelsin"): A4'e 2 × 2 dört kart,
    // arada kesim çizgisi. Kartta: ad, grup + saat + ayarlar, doğum + ders günü, hedef / sıra kutusu, seri × ok tablosu (seri toplam,
    // kümülatif, 10, X), toplam puan, sporcu ve hakem imzası. Satır yüksekliği seriye göre (10 seride 8 mm — elle yazılır).
    function ypPdfKart() {
        const p = aktif(); if (!p) return; const gl = pdfGruplar(p), sira = P.pdfSira || 'buyuk';
        const liste = []; gl.forEach((g) => sirala(g.sporcular, sira).forEach((s) => liste.push({ g, s })));
        if (!liste.length) return alert('Sporcu yok.');
        pdfHazir((pdf) => {
            const W = 210, H = 297, kenar = 6, ara = 6, kW = (W - 2 * kenar - ara) / 2, kH = (H - 2 * kenar - ara) / 2;
            const kesim = () => { pdf.setDrawColor(180, 190, 205); pdf.setLineWidth(0.2); pdf.setLineDashPattern([1.6, 1.6], 0); pdf.line(W / 2, 3, W / 2, H - 3); pdf.line(3, H / 2, W - 3, H / 2); pdf.setLineDashPattern([], 0); };
            liste.forEach((x, n) => {
                const yer = n % 4; if (n && !yer) pdf.addPage(); if (!yer) kesim();
                kart(pdf, p, x.g, x.s, kenar + (yer % 2) * (kW + ara), kenar + Math.floor(yer / 2) * (kH + ara), kW, kH);
            });
            pdf.save(dosyaAdi(p, 'skor-kartlari', P.pdf && P.pdf.gid ? gl[0] : null));
            ypPdfKapat();
        });
    }
    function kart(pdf, p, g, s, x0, y0, w, h) {
        const c = hex(g.renk), koyu = [c[0] * 0.55, c[1] * 0.55, c[2] * 0.55], ic = x0 + 3, iw = w - 6;
        pdf.setDrawColor(203, 213, 225); pdf.setLineWidth(0.3); pdf.roundedRect(x0, y0, w, h, 2, 2, 'S');
        pdf.setFillColor(c[0], c[1], c[2]); pdf.roundedRect(x0, y0, w, 2.6, 1.3, 1.3, 'F'); pdf.rect(x0, y0 + 1.3, w, 1.3, 'F');
        // ad + grup
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(11.5); pdf.setTextColor(15, 23, 42);
        pdf.text(pdf.splitTextToSize(T(adGoster(s.ad)), iw)[0], ic, y0 + 8.6);
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7.4); pdf.setTextColor(koyu[0], koyu[1], koyu[2]);
        pdf.text(pdf.splitTextToSize(T(g.ad.toLocaleUpperCase('tr-TR') + (g.saat ? '  ' + g.saat : '') + '   ' + g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + '×' + g.ok), iw)[0], ic, y0 + 13);
        pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.6); pdf.setTextColor(100, 116, 139);
        pdf.text(pdf.splitTextToSize(T([dogumYazi(s) ? 'Doğum ' + dogumYazi(s) : '', dersYazi(s) ? 'Ders ' + dersYazi(s) : '', s.k ? '' : 'kayıtta yok'].filter(Boolean).join('  ·  ') || ' '), iw - 34)[0], ic, y0 + 17.3);
        // hedef / sıra
        pdf.setDrawColor(148, 163, 184); pdf.setLineWidth(0.25); pdf.setFontSize(6.4); pdf.setTextColor(71, 85, 105);
        pdf.text(T('Hedef'), x0 + w - 33.5, y0 + 18.4); pdf.rect(x0 + w - 26, y0 + 14.6, 10, 5);
        pdf.text(T('Sıra'), x0 + w - 14.5, y0 + 18.4); pdf.rect(x0 + w - 9, y0 + 14.6, 6, 5);
        // tablo
        const altH = 21, ty = y0 + 22, bh = 5, rh = Math.min(8, (h - (ty - y0) - bh - altH) / g.seri);
        const sabit = 8 + 13 + 14 + 8 + 8, okW = (iw - sabit) / g.ok;
        const sut = [{ a: 'S', w: 8 }].concat(Array.from({ length: g.ok }, (_, i) => ({ a: String(i + 1), w: okW })), [{ a: 'TOPLAM', w: 13 }, { a: 'KÜM.', w: 14 }, { a: '10', w: 8 }, { a: 'X', w: 8 }]);
        pdf.setFillColor(15, 23, 42); pdf.rect(ic, ty, iw, bh, 'F'); pdf.setFont('helvetica', 'bold'); pdf.setFontSize(5.8); pdf.setTextColor(255, 255, 255);
        let xx = ic; sut.forEach((cc) => { pdf.text(T(cc.a), xx + cc.w / 2, ty + 3.4, { align: 'center' }); xx += cc.w; });
        let y = ty + bh;
        for (let r = 0; r < g.seri; r++) {
            if (r % 2) { pdf.setFillColor(247, 249, 252); pdf.rect(ic, y, iw, rh, 'F'); }
            xx = ic; pdf.setDrawColor(203, 213, 225); pdf.setLineWidth(0.18);
            sut.forEach((cc, j) => { pdf.rect(xx, y, cc.w, rh); if (!j) { pdf.setFont('helvetica', 'bold'); pdf.setFontSize(Math.min(8, rh * 1.1)); pdf.setTextColor(100, 116, 139); pdf.text(String(r + 1), xx + cc.w / 2, y + rh / 2 + 1.1, { align: 'center' }); } xx += cc.w; });
            if (g.seri >= 8 && g.seri % 2 === 0 && r === g.seri / 2 - 1) { pdf.setDrawColor(c[0], c[1], c[2]); pdf.setLineWidth(0.6); pdf.line(ic, y + rh, ic + iw, y + rh); } // yarı (mola)
            y += rh;
        }
        // toplam + 10 / X + imzalar
        y += 2.5; pdf.setFillColor(15, 23, 42); pdf.roundedRect(ic, y, 46, 9, 1.2, 1.2, 'F');
        pdf.setFont('helvetica', 'bold'); pdf.setFontSize(7); pdf.setTextColor(255, 255, 255); pdf.text(T('TOPLAM'), ic + 3, y + 5.8);
        pdf.setFillColor(255, 255, 255); pdf.roundedRect(ic + 18, y + 1.5, 26, 6, 0.8, 0.8, 'F');
        pdf.setDrawColor(148, 163, 184); pdf.setLineWidth(0.25); pdf.setFont('helvetica', 'normal'); pdf.setFontSize(6.6); pdf.setTextColor(71, 85, 105);
        pdf.text(T('10'), ic + 50, y + 5.8); pdf.rect(ic + 54, y + 1.5, 11, 6);
        pdf.text(T('X'), ic + 68, y + 5.8); pdf.rect(ic + 72, y + 1.5, iw - 72, 6);
        y += 15; pdf.setDrawColor(148, 163, 184); pdf.line(ic, y, ic + iw / 2 - 3, y); pdf.line(ic + iw / 2 + 3, y, ic + iw, y);
        pdf.setFontSize(5.8); pdf.text(T('Sporcu imza'), ic, y + 2.8); pdf.text(T('Hakem imza'), ic + iw / 2 + 3, y + 2.8);
    }


    // ---------------------------------------------------------------- 📊 PANO (v495, 2026-12-01). Kullanıcı: "kulüp içi yarışma yerini dashboard gibi yap,
    // kontrolü daha iyi olsun". Üstte özet kutucuklar + saat çizelgesi; solda gruplar (sürükle-bırak hedefi), ortada seçili grubun
    // ayarları + sporcu tablosu (satırda yıl/grup/not düzenlenir, çoklu seçip toplu taşı/çıkar, ara, sırala); sağda 🔎 Kontrol: çakışan
    // saatler, iki kez yazılan sporcu, kayıtta olmayan/pasif, kayıttakinden farklı doğum yılı, boş grup... tek dokunuşla düzelt.
    // Eski kart görünümü "☰ Kartlar" ile açılır (dag_yp_gorunum).
    function gorunum() { try { return localStorage.getItem('dag_yp_gorunum') === 'kart' ? 'kart' : 'pano'; } catch (e) { return 'pano'; } }
    function ypGorunum(v) { try { localStorage.setItem('dag_yp_gorunum', v); } catch (e) { } P.isaret = {}; ypCiz(); }
    const saatYaz = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
    const kimlik = (s) => s.k || ('ad:' + adGoster(s.ad).toLocaleLowerCase('tr-TR'));
    const kayitYili = (r) => (r && (r.dogumYili > 1900 ? +r.dogumYili : (r.dogumTarihi ? +String(r.dogumTarihi).slice(0, 4) : 0))) || 0;
    function secSifirla() { if (P) { P.isaret = {}; P.duz = null; P.tasi = null; } }
    function secGrup(p) { if (P.sec === '*') return null; return grupBul(p, P.sec) || p.gruplar[0] || null; }

    function kontrol(p) {
        const l = [], ek = (tip, metin, gid, i, d, tur) => l.push({ tip, metin, gid, i: i == null ? null : i, d, tur });
        const z = p.gruplar.map((g) => ({ g, a: dakika(g.saat), b: dakika(g.bitis) }));
        z.forEach((x, i) => z.forEach((y, j) => {
            if (j <= i || x.a == null || x.b == null || y.a == null || y.b == null || !(x.a < y.b && y.a < x.b)) return;
            const [o, s] = x.a <= y.a ? [x, y] : [y, x];
            ek('hata', 'Saat çakışıyor: ' + o.g.ad + ' (' + o.g.saat + '–' + o.g.bitis + ') ile ' + s.g.ad + ' (' + s.g.saat + '–' + s.g.bitis + ')', s.g.id, null, ['⏩ ' + s.g.ad + ' ' + saatYaz(bosSaat(p, s.g, o.b).t) + ' boş saatine kaysın', "ypKaydir('" + s.g.id + "','" + o.g.id + "')"]);
        }));
        p.gruplar.forEach((g) => {
            if (!g.saat) ek('uyari', g.ad + ': başlama saati yok', g.id);
            else if (!g.bitis) ek('bilgi', g.ad + ': bitiş saati yok (çakışma kontrol edilemez)', g.id);
            if (!g.sporcular.length) ek('uyari', g.ad + ': grupta sporcu yok', g.id);
            const y = g.sporcular.map((s) => s.yil).filter((x) => x > 1900);
            if (y.length > 1 && Math.max(...y) - Math.min(...y) >= 5) ek('bilgi', g.ad + ': doğum yılları ' + Math.min(...y) + '–' + Math.max(...y) + ' (' + (Math.max(...y) - Math.min(...y)) + ' yıl fark)', g.id);
        });
        const gor = {};
        p.gruplar.forEach((g) => g.sporcular.forEach((s, i) => {
            const id = kimlik(s), ad = adGoster(s.ad), gq = "'" + g.id + "'";
            if (gor[id]) ek('hata', ad + ' iki kez yazılmış: ' + gor[id].g.ad + (gor[id].g === g ? ' (aynı grupta)' : ' ve ' + g.ad), g.id, i, ['✕ Buradakini çıkar', 'ypSpSil(' + gq + ',' + i + ')'], 'iki kez');
            else gor[id] = { g, i };
            const r = kayit(s);
            if (!s.k) ek('uyari', ad + ' (' + g.ad + ') kulüp kaydında yok, ▶ başlatınca yarışmaya aktarılmaz', g.id, i, null, 'kayıtta yok');
            else if (!r) ek('uyari', ad + ' (' + g.ad + '): kayıt bulunamadı (silinmiş ya da adı değişmiş olabilir)', g.id, i, null, 'kayıt bulunamadı');
            else if (r.pasif) ek('uyari', ad + ' (' + g.ad + ') pasif sporcu', g.id, i, null, 'pasif');
            const ky = kayitYili(r);
            if (s.yil && ky && s.yil !== ky) ek('uyari', ad + ': listede ' + s.yil + ', kayıtta ' + ky, g.id, i, ['Kayıttaki yılı yaz (' + ky + ')', 'ypSp(' + gq + ',' + i + ",'yil'," + ky + ')'], 'yıl farklı');
            else if (!s.yil && !ky) ek('bilgi', ad + ' (' + g.ad + '): doğum yılı yok', g.id, i, null, 'yıl yok');
        }));
        const sira = { hata: 0, uyari: 1, bilgi: 2 };
        return l.sort((a, b) => sira[a.tip] - sira[b.tip]);
    }
    // çakışan grubu ilk boş saate kaydır (öncekinin bitişinden sonra, başka grupla da çakışmayan; süresi korunur)
    function bosSaat(p, g, ob) {
        const a = dakika(g.saat), b = dakika(g.bitis), sure = a != null && b != null && b > a ? b - a : 0;
        const dig = p.gruplar.filter((x) => x !== g).map((x) => ({ a: dakika(x.saat), b: dakika(x.bitis) })).filter((x) => x.a != null && x.b != null);
        let t = ob; for (let n = 0; n < 50; n++) { const c = dig.find((x) => t < x.b && x.a < t + Math.max(sure, 1)); if (!c) break; t = c.b; }
        return { t, sure };
    }
    function ypKaydir(gid, oid) {
        degistir((p) => { const g = grupBul(p, gid), o = grupBul(p, oid), ob = dakika(o && o.bitis); if (!g || ob == null) return; const { t, sure } = bosSaat(p, g, ob); g.saat = saatYaz(t); if (sure) g.bitis = saatYaz(t + sure); });
        showToastGuvenli('Saat kaydırıldı');
    }

    function kpiHTML(p, kl) {
        const top = p.gruplar.reduce((a, g) => a + g.sporcular.length, 0), kayitsiz = p.gruplar.reduce((a, g) => a + g.sporcular.filter((s) => !kayit(s)).length, 0);
        const ok = p.gruplar.reduce((a, g) => a + g.sporcular.length * (g.seri || 0) * (g.ok || 0), 0);
        const ms = [...new Set(p.gruplar.map((g) => g.mesafe).filter(Boolean))];
        const ba = p.gruplar.map((g) => dakika(g.saat)).filter((x) => x != null), bi = p.gruplar.map((g) => dakika(g.bitis)).filter((x) => x != null);
        const a = ba.length ? Math.min(...ba) : null, b = bi.length ? Math.max(...bi) : null, sure = a != null && b != null && b > a ? b - a : null;
        const h = kl.filter((x) => x.tip === 'hata').length, u = kl.filter((x) => x.tip === 'uyari').length;
        return '<div class="yp-kpi">'
            + '<div><small>Sporcu</small><b>' + top + '</b><span>' + (kayitsiz ? (top - kayitsiz) + ' kayıtlı · ' + kayitsiz + ' kayıtsız' : 'hepsi kulüp kaydında') + '</span></div>'
            + '<div><small>Grup</small><b>' + p.gruplar.length + '</b><span>' + (ms.length ? esc(ms.join(' · ')) : 'mesafe yok') + '</span></div>'
            + '<div><small>Atılacak ok</small><b>' + ok.toLocaleString('tr-TR') + '</b><span>bütün gün, herkes</span></div>'
            + '<div><small>Zaman</small><b>' + (a != null ? saatYaz(a) + (b != null ? '–' + saatYaz(b) : '') : '--:--') + '</b><span>' + (sure ? (Math.floor(sure / 60) ? Math.floor(sure / 60) + ' sa ' : '') + (sure % 60 ? sure % 60 + ' dk' : '') : 'saat girilmemiş') + '</span></div>'
            + '<button class="kt ' + (h ? 'kirmizi' : u ? 'sari' : 'yesil') + '" onclick="ypKontrolGoster()"><small>Kontrol</small><b>' + (h + u ? h + u : '✓') + '</b><span>' + (h + u ? (h ? h + ' hata' : '') + (h && u ? ' · ' : '') + (u ? u + ' uyarı' : '') : 'her şey hazır') + '</span></button>'
            + '</div>';
    }
    function cizelgeHTML(p, cak) {
        const z = p.gruplar.map((g) => { const a = dakika(g.saat), b = dakika(g.bitis); return { g, a, b: b != null && a != null && b > a ? b : (a != null ? a + 60 : null), tahmin: a != null && !(b != null && b > a) }; });
        const v = z.filter((x) => x.a != null);
        if (!v.length) return '<div class="yp-cz"><h3>' + ik('saat', 15) + ' Zaman çizelgesi</h3><div class="yp-bos">Gruplara saat girince çizelge burada görünür.</div></div>';
        const bas = Math.floor(Math.min(...v.map((x) => x.a)) / 60) * 60, son = Math.max(bas + 60, Math.ceil(Math.max(...v.map((x) => x.b)) / 60) * 60), w = son - bas, yuzde = (m) => ((m - bas) / w * 100).toFixed(2) + '%';
        const tik = []; for (let m = bas; m <= son; m += w > 360 ? 120 : 60) tik.push(m);
        const sec = secGrup(p);
        return '<div class="yp-cz"><h3>' + ik('saat', 15) + ' Zaman çizelgesi</h3><div class="yp-cz-olcek">' + tik.map((m) => '<span style="left:' + yuzde(m) + '">' + saatYaz(m) + '</span>').join('') + '</div>'
            + z.map((x) => '<div class="yp-cz-s"><button class="et" onclick="ypPanoSec(\'' + x.g.id + '\')" style="--r:' + x.g.renk + '"><i></i>' + esc(x.g.ad) + '</button><div class="yp-cz-ray">' + tik.map((m) => '<i class="t" style="left:' + yuzde(m) + '"></i>').join('')
                + (x.a != null ? '<button class="bar' + (x.tahmin ? ' tahmin' : '') + (cak[x.g.id] ? ' cak' : '') + (sec && sec.id === x.g.id && P.sec !== '*' ? ' sec' : '') + '" style="--r:' + x.g.renk + ';left:' + yuzde(x.a) + ';width:' + ((x.b - x.a) / w * 100).toFixed(2) + '%" onclick="ypPanoSec(\'' + x.g.id + '\')" title="' + esc(x.g.ad + ' · ' + x.g.saat + (x.tahmin ? ' (bitiş yok)' : '–' + x.g.bitis)) + '">' + esc(x.g.saat) + (x.tahmin ? '' : '–' + esc(x.g.bitis)) + ' · ' + x.g.sporcular.length + '</button>' : '<span class="yok">saat yok</span>')
                + '</div></div>').join('') + '</div>';
    }
    function yanHTML(p, kl) {
        const sayac = {}; kl.forEach((x) => { if (x.tip !== 'bilgi' && x.gid) { const s = sayac[x.gid] = sayac[x.gid] || { h: 0, u: 0 }; s[x.tip === 'hata' ? 'h' : 'u']++; } });
        const sec = secGrup(p), top = p.gruplar.reduce((a, g) => a + g.sporcular.length, 0);
        return '<nav class="yp-yan"><button class="yp-gl hepsi' + (P.sec === '*' ? ' sec' : '') + '" style="--r:#64748b" onclick="ypPanoSec(\'*\')"><span><b>Tüm sporcular</b><small>bütün gruplar tek listede</small></span><em>' + top + '</em></button>'
            + p.gruplar.map((g, gi) => { const s = sayac[g.id]; return '<button class="yp-gl' + (P.sec !== '*' && sec && sec.id === g.id ? ' sec' : '') + '" data-g="' + g.id + '" style="--r:' + g.renk + '" onclick="ypPanoSec(\'' + g.id + '\')" draggable="true" ondragstart="ypGlBasla(event,\'' + g.id + '\')" ondragover="ypGlUst(event)" ondragleave="ypSurCik(event)" ondrop="ypGlBirak(event,\'' + g.id + '\')" title="Grubu sürükle = sırasını değiştir · sporcuyu buraya bırak = bu gruba taşı">'
                + '<span><b>' + esc(g.ad) + '</b><small>' + esc((g.saat || '--:--') + (g.bitis ? '–' + g.bitis : '')) + '</small><small>' + esc(g.mesafe) + ' · ' + (g.seri || 0) + ' seri × ' + (g.ok || 0) + '</small></span>' + (s ? '<i class="nokta' + (s.h ? ' h' : '') + '" title="' + (s.h + s.u) + ' sorun"></i>' : '') + '<span class="yp-gl-ok"><i role="button" tabindex="0" title="Yukarı al" aria-label="Yukarı al"' + (gi ? '' : ' class="kapali"') + ' onclick="event.stopPropagation();ypGrupTasi(\'' + g.id + '\',-1)">' + ik('yukari', 15) + '</i><i role="button" tabindex="0" title="Aşağı al" aria-label="Aşağı al"' + (gi < p.gruplar.length - 1 ? '' : ' class="kapali"') + ' onclick="event.stopPropagation();ypGrupTasi(\'' + g.id + '\',1)">' + ik('asagi', 15) + '</i></span>'
                + '<i class="kalem" role="button" tabindex="0" title="Grubun adını değiştir" onclick="event.stopPropagation();ypGrupAdDegis(\'' + g.id + '\')">' + ik('kalem', 15) + '</i><em>' + g.sporcular.length + '</em></button>'; }).join('')
            + '<button class="yp-gl yeni" onclick="ypYeniGrup()">' + ik('arti') + '<span><b>Yeni grup</b></span></button>'
            + (p.gruplar.length > 1 ? '<button class="yp-gl yeni yp-saat-diz" onclick="ypSaateGore()" title="Grupları başlama saatine göre sırala">' + ik('saat') + '<span><b>Saate göre diz</b></span></button>' : '') + '</nav>';
    }
    function satirlar(p) {
        const g = secGrup(p), l = [];
        (g ? [g] : p.gruplar).forEach((x) => x.sporcular.forEach((s, i) => l.push({ g: x, s, i })));
        const f = (P.filtre || '').trim().toLocaleLowerCase('tr-TR');
        const yMin = +P.yilMin || 0, yMax = +P.yilMax || 9999;
        const s = l.filter((x) => (!f || (adGoster(x.s.ad) + ' ' + (x.s.not || '') + ' ' + (x.s.yil || '')).toLocaleLowerCase('tr-TR').indexOf(f) !== -1) && (!(yMin || yMax < 9999) || ((y) => y >= yMin && y <= yMax)(spYil(x.s))));
        const sr = P.sira || 'liste';
        if (sr === 'ad') s.sort((a, b) => adGoster(a.s.ad).localeCompare(adGoster(b.s.ad), 'tr'));
        else if (sr === 'dogum') s.sort((a, b) => (dogumAnahtar(a.s) || '9999').localeCompare(dogumAnahtar(b.s) || '9999') || adGoster(a.s.ad).localeCompare(adGoster(b.s.ad), 'tr'));
        return s;
    }
    function satirHTML(p, x, kl, sirali) {
        const { g, s, i } = x, gq = "'" + g.id + "'", a = g.id + '|' + i, r = kayit(s);
        const kat = r ? ((typeof LIG_ETIKET_KISA_AIDAT !== 'undefined' && LIG_ETIKET_KISA_AIDAT[s.k.split('|')[0]]) || s.k.split('|')[0]) + (r.yay ? ' · ' + r.yay : '') : '';
        const dy = dersYazi(s), d = dogumTarihi(s), sor = kl.filter((k) => k.gid === g.id && k.i === i && k.tip !== 'bilgi');
        const alt = [d ? d.split('-').reverse().join('.') : '', esc(kat), dy ? '<span class="ders">' + esc(dy) + '</span>' : ''].filter(Boolean).join(' · ');
        const ky = kayitYili(r);
        return '<div class="yp-tr' + (P.isaret && P.isaret[a] ? ' isaret' : '') + (P.vurgu === a ? ' vurgu' : '') + '" data-a="' + esc(a) + '" draggable="true" ondragstart="ypSurBasla(event,' + gq + ',' + i + ')" ondragover="ypSurUst(event)" ondragleave="ypSurCik(event)" ondrop="ypSurBirak(event,' + gq + ',' + i + ')">'
            + '<label class="c"><input type="checkbox" aria-label="Seç"' + (P.isaret && P.isaret[a] ? ' checked' : '') + ' onchange="ypIsaret(' + gq + ',' + i + ',this.checked)"></label>'
            + '<span class="no">' + (i + 1) + '</span>'
            + '<div class="ad"><b><span class="n">' + esc(spAd(s)) + '</span></b><small>' + sor.map((k) => '<span class="yp-uy' + (k.tip === 'hata' ? ' h' : '') + '" title="' + esc(k.metin) + '">' + esc(ROZET[k.tur] || k.tur || '') + '</span>').join('') + (alt || (sor.length ? '' : '&nbsp;')) + '</small></div>'
            + '<div class="alan"><input class="yil" type="number" min="1940" max="2030" value="' + (s.yil || '') + '" placeholder="' + (ky || 'yıl') + '" aria-label="Doğum yılı" title="Doğum yılı" onchange="ypSp(' + gq + ',' + i + ',\'yil\',+this.value||null)">'
            + '<select class="gr" aria-label="Grup" title="Başka gruba taşı" onchange="ypTasi(' + gq + ',' + i + ',this.value)">' + p.gruplar.map((y) => '<option value="' + y.id + '"' + (y.id === g.id ? ' selected' : '') + '>' + esc(y.ad) + '</option>').join('') + '</select>'
            + '<input class="not" value="' + esc(s.not || '') + '" placeholder="not" aria-label="Not" onchange="ypSp(' + gq + ',' + i + ',\'not\',this.value.trim())"></div>'
            + '<div class="ik">' + (sirali ? '' : '<button onclick="ypSpYukari(' + gq + ',' + i + ')" title="Yukarı" aria-label="Yukarı"' + (i ? '' : ' disabled') + '>' + ik('yukari', 16) + '</button><button onclick="ypSpAsagi(' + gq + ',' + i + ')" title="Aşağı" aria-label="Aşağı"' + (i < g.sporcular.length - 1 ? '' : ' disabled') + '>' + ik('asagi', 16) + '</button>') + '<button class="sil" onclick="ypSpSil(' + gq + ',' + i + ')" title="Gruptan çıkar" aria-label="Gruptan çıkar">' + ik('kapat', 16) + '</button></div>'
            + '</div>';
    }
    function tabloGovde(p, kl) {
        const l = satirlar(p), sirali = P.sec === '*' || (P.sira || 'liste') !== 'liste';
        if (!l.length) return '<div class="yp-bos">' + (P.filtre ? '"' + esc(P.filtre) + '" bulunamadı.' : 'Bu grupta sporcu yok — "＋ Sporcu ekle" ya da başka gruptan sürükle.') + '</div>';
        let son = null;
        return l.map((x) => { let b = ''; if (P.sec === '*' && (P.sira || 'liste') === 'liste' && son !== x.g) { son = x.g; b = '<div class="yp-ara-bas" style="--r:' + x.g.renk + '">' + esc(x.g.ad) + ' <small>' + esc((x.g.saat || '') + (x.g.bitis ? '–' + x.g.bitis : '')) + ' · ' + x.g.sporcular.length + ' sporcu</small></div>'; } return b + satirHTML(p, x, kl, sirali); }).join('');
    }
    function topluHTML(p) {
        const n = Object.keys(P.isaret || {}).length; if (!n) return '';
        return '<div class="yp-toplu"><b>' + n + ' seçili</b><span>Taşı →</span>' + p.gruplar.map((x) => '<button style="--r:' + x.renk + '" onclick="ypTopluTasi(\'' + x.id + '\')">' + esc(x.ad) + '</button>').join('')
            + '<button style="--r:#64748b" onclick="ypTopluYeni()">＋ Yeni grup</button><button class="tehlike" style="--r:#ef4444" onclick="ypTopluSil()">✕ Çıkar</button><button style="--r:#64748b" onclick="ypIsaretTemizle()">Seçimi bırak</button></div>';
    }
    function ortaHTML(p, kl) {
        const g = secGrup(p), sr = P.sira || 'liste', sb = (k, ad) => '<button class="' + (sr === k ? 'on' : '') + '" onclick="ypSira(\'' + k + '\')">' + ad + (sr === k && k !== 'liste' ? ' ▾' : '') + '</button>';
        const bas = '<div class="yp-tr bas"><span></span>' + sb('liste', '#') + '<span>' + sb('ad', 'Sporcu') + ' · ' + sb('dogum', 'Doğum') + '</span><span class="alan"><span>Doğum yılı</span><span>Grubu</span><span>Not</span></span><span></span></div>';
        const arac = '<div class="yp-arac"><label class="hepsi"><input type="checkbox" onchange="ypHepsiSec(this.checked)" aria-label="Tümünü seç"> Tümü</label><span class="filtre-k">' + ik('ara', 16) + '<input class="filtre" id="yp-filtre" placeholder="Listede ara: ad, yıl, not" value="' + esc(P.filtre || '') + '" oninput="ypFiltre(this.value)" autocomplete="off"></span>'
            + (g ? '<button class="yp-b ana" onclick="ypEkleAc(\'' + g.id + '\')">' + ik('arti') + 'Sporcu ekle</button>' : '') + yilSuzgecHTML(p) + '</div>';
        const govde = topluHTML(p) + bas + '<div id="yp-tb">' + tabloGovde(p, kl) + '</div>';
        if (!g) return '<section class="yp-pg" style="--r:#8a5a44"><div class="yp-pg-bas"><h3>Tüm sporcular</h3><span class="yp-say">' + p.gruplar.reduce((a, x) => a + x.sporcular.length, 0) + ' sporcu</span><small class="ipucu">Satırdaki <b>Grup</b> kutusundan ya da soldaki gruba sürükleyerek taşı.</small></div>' + arac + govde + '</section>';
        const opt = (l, v, ad) => l.map((x) => '<option value="' + esc(x) + '"' + (String(x) === String(v) ? ' selected' : '') + '>' + esc(ad ? ad(x) : x) + '</option>').join('');
        const mesafeOpt = MESAFE.indexOf(g.mesafe) === -1 ? MESAFE.concat([g.mesafe]) : MESAFE, gq = "'" + g.id + "'", gi = p.gruplar.indexOf(g);
        return '<section class="yp-pg" id="yp-g-' + g.id + '" style="--r:' + g.renk + '">'
            + '<div class="yp-pg-bas"><span class="yp-adkalem" aria-hidden="true">' + ik('kalem', 16) + '</span>' + adKutu(g, gq) + '<span class="yp-say">' + g.sporcular.length + ' sporcu</span></div>'
            + '<div class="yp-pg-dug"><button class="yp-b yesil" onclick="ypBaslat(' + gq + ')" title="Bu grubu Yarışma kurulumuna aktar">' + ik('oynat', 16) + 'Yarışmayı başlat</button><button class="yp-b" onclick="ypPdfMenu(' + gq + ')">' + ik('pdf', 16) + 'PDF</button>'
            + '<button class="yp-b" onclick="ypYasaGore(' + gq + ')" title="Doğum yılına göre sırala (kalıcı)">' + ik('sirala', 16) + 'Yaşa göre sırala</button><span class="bosluk"></span>'
            + '<button class="yp-b ikon" onclick="ypGrupTasi(' + gq + ',-1)"' + (gi ? '' : ' disabled') + ' title="Grubu öne al" aria-label="Grubu öne al">' + ik('sol', 16) + '</button><button class="yp-b ikon" onclick="ypGrupTasi(' + gq + ',1)"' + (gi < p.gruplar.length - 1 ? '' : ' disabled') + ' title="Grubu arkaya al" aria-label="Grubu arkaya al">' + ik('sag', 16) + '</button>'
            + '<button class="yp-b ikon tehlike" onclick="ypGrupSil(' + gq + ')" title="Grubu sil" aria-label="Grubu sil">' + ik('cop', 16) + '</button></div>'
            + '<div class="yp-pg-ayar">'
            + '<label>Saat<div class="ikili"><input type="time" value="' + esc(g.saat || '') + '" onchange="ypG(' + gq + ',\'saat\',this.value)"><span style="flex:none">–</span><input type="time" value="' + esc(g.bitis || '') + '" onchange="ypG(' + gq + ',\'bitis\',this.value)"></div></label>'
            + '<label>Mesafe<select onchange="ypG(' + gq + ',\'mesafe\',this.value)">' + opt(mesafeOpt, g.mesafe) + '</select></label>'
            + '<label>Hedef yüzü<select onchange="ypG(' + gq + ',\'yuz\',this.value)">' + opt(Object.keys(YUZ), g.yuz, (k) => YUZ[k]) + '</select></label>'
            + '<label>Seri × ok<div class="ikili"><input type="number" min="1" max="40" value="' + (g.seri || 10) + '" onchange="ypG(' + gq + ',\'seri\',+this.value)" aria-label="Seri sayısı"><span style="flex:none">×</span><select onchange="ypG(' + gq + ',\'ok\',+this.value)" aria-label="Seri başına ok">' + opt([3, 6], g.ok) + '</select></div></label>'
            + '<label>Seri süresi<select onchange="ypG(' + gq + ',\'sure\',+this.value)">' + opt(SURE, g.sure, (s) => s + ' sn') + '</select></label>'
            + '<label class="genis">Not<input value="' + esc(g.not || '') + '" placeholder="ör. hedef 4\'te 3 kişi, ısınma 10 dk" onchange="ypG(' + gq + ',\'not\',this.value)"></label>'
            + '<label class="renk">Renk<div class="ikili renkler">' + RENK.map((r) => '<button type="button" aria-label="renk" onclick="ypG(' + gq + ',\'renk\',\'' + r + '\')" style="background:' + r + (r === g.renk ? ';box-shadow:0 0 0 3px var(--y)' : '') + '"></button>').join('') + '</div></label>'
            + '</div>'
            + '<div class="yp-ozet">' + ik('hedef', 16) + '<span>' + esc(g.mesafe) + ' · ' + esc(YUZ[g.yuz] || g.yuz) + ' · ' + (g.seri || 0) + ' seri × ' + (g.ok || 0) + ' ok = <b>' + (g.seri || 0) * (g.ok || 0) + ' ok</b> · ' + (g.sure || 120) + ' sn' + (yilAraligi(g) ? ' · doğum ' + yilAraligi(g) : '') + '</span></div>'
            + (P.ekle === g.id ? ekleHTML(p, g) : '') + arac + govde + '</section>';
    }
    const ROZET = { 'kayıt bulunamadı': 'kayıt yok', 'kayıtta yok': 'kayıtsız', 'yıl farklı': 'yıl farklı', 'iki kez': 'iki kez', pasif: 'pasif' };
    const TUR_AD = { 'iki kez': 'iki kez yazılmış', 'kayıtta yok': 'kulüp kaydında yok (▶ başlatınca aktarılmaz)', 'kayıt bulunamadı': 'kayıt bulunamadı (silinmiş ya da adı değişmiş)', pasif: 'pasif sporcu', 'yıl farklı': 'listedeki yıl kayıttakinden farklı', 'yıl yok': 'doğum yılı yok' };
    const ikon = () => '';
    function kontrolHTML(kl) {
        const h = kl.filter((x) => x.tip !== 'bilgi').length, say = {}, p = aktif();
        kl.forEach((x) => { if (x.tur) say[x.tip + x.tur] = (say[x.tip + x.tur] || 0) + 1; });
        const tek = (x) => '<div class="yp-ki ' + x.tip + '"><button class="m" onclick="ypKontrolGit(\'' + x.gid + '\',' + (x.i == null ? 'null' : x.i) + ')">' + ikon(x.tip) + esc(x.metin) + '</button>' + (x.d ? '<button class="d" onclick="' + esc(x.d[1]) + '">' + esc(x.d[0]) + '</button>' : '') + '</div>';
        const adi = (x) => { const g = p && grupBul(p, x.gid), sp = g && g.sporcular[x.i]; return sp ? adGoster(sp.ad) : ''; };
        const yapildi = {}, parca = [];
        kl.forEach((x) => { // aynı türden 4+ sorun → tek açılır satır (51 satırlık liste olmasın)
            const k = x.tip + x.tur;
            if (!x.tur || say[k] < 4) return parca.push(tek(x));
            if (yapildi[k]) return; yapildi[k] = 1;
            const l = kl.filter((y) => y.tip + y.tur === k);
            parca.push('<details class="yp-ki ' + x.tip + ' grup"' + (P.acKt && P.acKt[k] ? ' open' : '') + ' ontoggle="ypKtAc(\'' + esc(k) + '\',this.open)"><summary>' + ikon(x.tip) + '<b>' + l.length + ' sporcu</b> · ' + esc(TUR_AD[x.tur] || x.tur) + '<small>' + esc(l.slice(0, 4).map(adi).join(', ')) + (l.length > 4 ? '…' : '') + '</small></summary>' + l.map(tek).join('') + '</details>');
        });
        return '<aside class="yp-kt" id="yp-kt"><h3>' + ik('kontrol', 15) + ' Kontrol <span class="' + (h ? 'var' : 'yok') + '">' + (h || '✓') + '</span></h3>' + parca.join('')
            + (h ? '' : '<div class="tamam">✓ Her şey hazır<br><small>saat çakışması yok · iki kez yazılan yok · herkes kayıtlı</small></div>')
            + '</aside>';
    }
    function ypKtAc(k, v) { P.acKt = P.acKt || {}; P.acKt[k] = v; }
    function panoHTML(p) {
        const kl = kontrol(p), cak = cakisma(p);
        return '<div class="yp-govde yp-pano">'
            + '<div class="yp-bilgi"><label>Yarışmanın adı<input value="' + esc(p.ad) + '" onchange="ypAlan(\'ad\',this.value)"></label><label>Tarih<input type="date" value="' + esc(p.tarih || '') + '" onchange="ypAlan(\'tarih\',this.value)"></label><label>Yer<input value="' + esc(p.yer || '') + '" placeholder="ör. DAĞ Salonu" onchange="ypAlan(\'yer\',this.value)"></label></div>'
            + kpiHTML(p, kl) + cizelgeHTML(p, cak)
            + '<div class="yp-ana">' + yanHTML(p, kl) + '<div class="yp-orta">' + ortaHTML(p, kl) + '</div>' + kontrolHTML(kl) + '</div>'
            + '</div>';
    }

    // seçim · süzgeç · sıralama
    function ypPanoSec(gid) { P.sec = gid; P.filtre = ''; P.yilMin = ''; P.yilMax = ''; P.isaret = {}; P.ekle = null; ypCiz(); const el = document.querySelector('#yp-kok .yp-orta'); if (el && window.innerWidth < 760) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    // 🎂 v497 doğum yılına göre süz (kullanıcı: "doğum tarihlerine göre filtrele"): yıl aralığı + listedeki yıllar çip olarak
    function spYil(sp) { return sp.yil || kayitYili(kayit(sp)) || 0; }
    function yilSuzgecHTML(p) {
        const g = secGrup(p), y = [...new Set((g ? [g] : p.gruplar).flatMap((x) => x.sporcular.map(spYil)).filter(Boolean))].sort();
        if (!y.length) return '';
        const opt = (v, bos) => '<option value="">' + bos + '</option>' + y.map((k) => '<option value="' + k + '"' + (String(k) === String(v || '') ? ' selected' : '') + '>' + k + '</option>').join('');
        const aktifY = (k) => +P.yilMin === k && +P.yilMax === k;
        return '<div class="yp-yil"><span>Doğum yılı</span><select aria-label="Doğum yılından" onchange="ypYilSuz(this.value,null)">' + opt(P.yilMin, 'en eski') + '</select><span>–</span><select aria-label="Doğum yılına" onchange="ypYilSuz(null,this.value)">' + opt(P.yilMax, 'en yeni') + '</select>'
            + '<div class="yp-yil-cip">' + y.map((k) => '<button type="button" class="' + (aktifY(k) ? 'on' : '') + '" onclick="ypYilTek(' + k + ')">' + k + '</button>').join('') + '</div>'
            + (P.yilMin || P.yilMax ? '<button type="button" class="temizle" onclick="ypYilTemizle()">✕ Temizle</button>' : '') + '</div>';
    }
    function ypYilSuz(a, b) { if (a !== null) P.yilMin = a; if (b !== null) P.yilMax = b; if (P.yilMin && P.yilMax && +P.yilMin > +P.yilMax) { const z = P.yilMin; P.yilMin = P.yilMax; P.yilMax = z; } P.isaret = {}; ypCiz(); }
    function ypYilTemizle() { ypYilSuz('', ''); }
    function ypYilTek(k) { if (+P.yilMin === k && +P.yilMax === k) { P.yilMin = ''; P.yilMax = ''; } else { P.yilMin = String(k); P.yilMax = String(k); } P.isaret = {}; ypCiz(); }
    function ypFiltre(v) { P.filtre = v; const p = aktif(), tb = document.getElementById('yp-tb'); if (p && tb) tb.innerHTML = tabloGovde(p, kontrol(p)); }
    function ypSira(k) { P.sira = k; ypCiz(); }
    function ypIsaret(gid, i, v) { P.isaret = P.isaret || {}; if (v) P.isaret[gid + '|' + i] = 1; else delete P.isaret[gid + '|' + i]; ypCiz(); }
    function ypHepsiSec(v) { const p = aktif(); if (!p) return; P.isaret = {}; if (v) satirlar(p).forEach((x) => { P.isaret[x.g.id + '|' + x.i] = 1; }); ypCiz(); }
    function ypIsaretTemizle() { P.isaret = {}; ypCiz(); }
    function secilenler(p) { return Object.keys(P.isaret || {}).map((a) => { const j = a.lastIndexOf('|'), g = grupBul(p, a.slice(0, j)); return g && g.sporcular[+a.slice(j + 1)] ? { g, i: +a.slice(j + 1) } : null; }).filter(Boolean); }
    function topluCikar(p, l) { // seçilenleri (gruptaki sırasıyla) çıkarıp döndürür
        const s = l.slice().sort((a, b) => p.gruplar.indexOf(a.g) - p.gruplar.indexOf(b.g) || a.i - b.i), out = s.map((x) => x.g.sporcular[x.i]);
        s.slice().sort((a, b) => b.i - a.i).forEach((x) => x.g.sporcular.splice(x.i, 1)); return out;
    }
    function ypTopluTasi(hedef) {
        let n = 0; degistir((p) => { const b = grupBul(p, hedef); if (!b) return; const l = secilenler(p).filter((x) => x.g !== b); n = l.length; topluCikar(p, l).forEach((s) => b.sporcular.push(s)); }, false);
        secSifirla(); ypCiz(); showToastGuvenli(n + ' sporcu taşındı');
    }
    function ypTopluYeni() {
        const ad = prompt('Yeni grubun adı:', 'Yeni grup'); if (!ad) return; let gid;
        degistir((p) => { const l = secilenler(p), g = yeniGrup(p, ad.trim(), l[0] && l[0].g); gid = g.id; topluCikar(p, l).forEach((s) => g.sporcular.push(s)); }, false);
        secSifirla(); P.sec = gid; ypCiz();
    }
    function ypTopluSil() {
        const p = aktif(), l = p && secilenler(p); if (!l || !l.length || !confirm(l.length + ' sporcu gruplarından çıkarılsın mı?')) return;
        degistir((p) => { topluCikar(p, secilenler(p)); }, false); secSifirla(); ypCiz();
    }
    // 🖐 sürükle-bırak (bilgisayarda): satırı soldaki gruba bırak = taşı; başka satırın üstüne bırak = oraya yerleştir
    let _sur = null;
    function _spSurVar() { return !!_sur; }
    function ypSurBasla(e, gid, i) { _gsur = null; _sur = { g: gid, i }; try { e.dataTransfer.setData('text/plain', gid + '|' + i); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } }
    function ypSurUst(e) { if (!_sur) return; e.preventDefault(); e.currentTarget.classList.add('ust'); }
    function ypSurCik(e) { e.currentTarget.classList.remove('ust'); }
    function ypSurBirak(e, gid, i) {
        e.preventDefault(); e.currentTarget.classList.remove('ust'); const s = _sur; _sur = null; if (!s || (s.g === gid && s.i === i)) return;
        secSifirla(); degistir((p) => { const a = grupBul(p, s.g), b = grupBul(p, gid); if (!a || !b) return; const sp = a.sporcular.splice(s.i, 1)[0]; if (!sp) return; b.sporcular.splice(i == null ? b.sporcular.length : Math.min(i, b.sporcular.length), 0, sp); });
        if (s.g !== gid) showToastGuvenli('Taşındı');
    }
    function ypKontrolGoster() { const el = document.getElementById('yp-kt'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    function ypKontrolGit(gid, i) {
        const p = aktif(); if (!p || !grupBul(p, gid)) return;
        if (P.sec !== '*' || i == null) P.sec = gid; P.filtre = ''; P.vurgu = i == null ? null : gid + '|' + i; ypCiz();
        const el = i == null ? document.querySelector('#yp-kok .yp-pg') : document.querySelector('#yp-kok .yp-tr[data-a="' + gid + '|' + i + '"]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        setTimeout(() => { P.vurgu = null; }, 2500);
    }

    // 🎨 v533 YENİ GÖRÜNÜM (2026-12-09, kullanıcı: "yarışmayı düzenlediğim alanı çok daha iyi yap, hâlâ çok kötü, yazılar falan").
    // Eskisi: lacivert (kulüp rengi değil), adlar tabloda "ARA…" diye kesiliyordu, saat kutuları "10:0", sol listede bilgi kesik, üstte 9 emoji
    // düğme (telefonda taşıyordu), her yerde YENİ rozeti ve küçük kalın yazılar. Şimdi: kulüp paleti (koyu), uygulamanın yazı tipi, okunur
    // boyutlar, adlar tam (gerekirse iki satır), uyarılar adın altında küçük etiket, üstte 3 iş + ⋯ menü, çizgi ikonlar.
    function yeniCss() {
        return [
            '#yp-kok{--bg:#0b1020;--k:#141b2d;--k2:#10172a;--k3:#1b2438;--ke:rgba(148,163,184,.14);--ke2:rgba(148,163,184,.30);--y:#f1f5f9;--s:#a5b4c8;--s2:#7586a0;--vurgu:#FC5B01;--vurgu2:#FD8E01;--ust:#0b1020;--yesil:#22c55e;--yesil-k:#15803d}',
            '#yp-kok.acik{--bg:#FBF2EA;--k:#fff;--k2:#FFF8F2;--k3:#F6E7DA;--ke:#EEDCCB;--ke2:#E2C6AE;--y:#2B1208;--s:#7A5340;--s2:#9a7461;--vurgu:#D73204;--vurgu2:#FC5B01;--ust:#fff}',
            '#yp-kok{background:var(--bg);color:var(--y);font:500 15px/1.4 var(--font-sans,"Plus Jakarta Sans",system-ui,-apple-system,sans-serif);letter-spacing:0}',
            '#yp-kok input,#yp-kok select,#yp-kok textarea{font-family:inherit;font-size:15px;font-weight:600;line-height:1.3;color:var(--y);background:var(--k2);border:1px solid var(--ke2);border-radius:10px;padding:8px 11px;min-height:42px}',
            '#yp-kok input:focus,#yp-kok select:focus{outline:none;border-color:var(--vurgu2);box-shadow:0 0 0 3px rgba(253,142,1,.2)}#yp-kok input::placeholder{color:var(--s2);font-weight:500}',
            '#yp-kok input[type=time]{min-width:104px;font-variant-numeric:tabular-nums}#yp-kok input[type=number]{font-variant-numeric:tabular-nums}',
            '#yp-kok .yp-ik{flex:none;display:inline-block;vertical-align:-3px}#yp-kok input[type=checkbox],#yp-kok .yp-tr .c input[type=checkbox]{width:20px!important;height:20px!important;min-height:0!important;padding:0!important;border-radius:5px;accent-color:var(--vurgu)}'
            + '#yp-kok input[type=checkbox]{-webkit-appearance:none!important;appearance:none!important;flex:none;cursor:pointer;background:var(--k2) no-repeat center/14px 14px!important;border:2px solid var(--s2)!important;display:inline-grid;vertical-align:middle;margin:0 8px 0 0}#yp-kok input[type=checkbox]:checked{background-color:var(--vurgu)!important;border-color:var(--vurgu)!important;background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M3 8.5l3.2 3L13 4.5%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272.6%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E")!important}#yp-kok input[type=checkbox]:focus-visible{outline:2px solid var(--vurgu2);outline-offset:2px}#yp-kok .yp-bas-onay{cursor:pointer}',
            // üst çubuk
            '#yp-kok .yp-ust{background:color-mix(in srgb,var(--bg) 92%,transparent);border-bottom:1px solid var(--ke);padding:10px 18px;gap:12px}',
            '#yp-kok .yp-ust h2{font-size:21px;font-weight:800;line-height:1.2}#yp-kok .yp-ust h2 small{font-size:12.5px;letter-spacing:0;color:var(--s);font-weight:600;margin-bottom:1px}',
            '.yp-ust-dug{display:flex;gap:8px;align-items:center;flex:none}',
            '#yp-kok .yp-b{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:1px solid var(--ke2);background:var(--k3);color:var(--y);border-radius:11px;padding:8px 14px;min-height:42px;font-weight:700!important;font-size:14.5px;white-space:nowrap}',
            '#yp-kok .yp-b:hover{filter:brightness(1.12)}#yp-kok .yp-b:disabled{opacity:.35;cursor:default;filter:none}#yp-kok .yp-b.on{border-color:var(--vurgu2)}',
            '#yp-kok .yp-b.ana{background:var(--vurgu);border-color:var(--vurgu);color:var(--ust)}#yp-kok .yp-b.yesil{background:var(--yesil-k);border-color:var(--yesil-k);color:#fff}#yp-kok .yp-b.tehlike{background:transparent;color:#f87171;border-color:rgba(248,113,113,.35)}',
            '#yp-kok .yp-b.ikon{width:42px;padding:0}#yp-kok .yp-b.kucuk{min-height:36px;padding:5px 11px;font-size:13.5px}',
            '#yp-kok .dag-yeni{transform:scale(.85)}',
            '.yp-menu-k{position:relative}.yp-menu{position:absolute;right:0;top:calc(100% + 8px);z-index:20;width:290px;background:var(--k);border:1px solid var(--ke2);border-radius:14px;padding:6px;box-shadow:0 18px 50px rgba(0,0,0,.45);display:flex;flex-direction:column}',
            '.yp-menu button{display:flex;align-items:center;gap:12px;border:0;background:none;color:var(--y);text-align:left;padding:10px 10px;border-radius:10px;font-weight:700}.yp-menu button:hover{background:var(--k3)}.yp-menu button span{display:flex;flex-direction:column}.yp-menu small{font-size:12.5px;color:var(--s);font-weight:500}.yp-menu .tehlike{color:#f87171;border-top:1px solid var(--ke);border-radius:0 0 10px 10px;margin-top:4px}',
            // gövde
            '#yp-kok .yp-govde{padding:16px 18px 90px;max-width:1560px}',
            '#yp-kok .yp-bilgi label,#yp-kok .yp-pg-ayar label,#yp-kok .yp-ayar label{font-size:12.5px;color:var(--s);font-weight:700;letter-spacing:0;text-transform:none;gap:5px}',
            '#yp-kok .yp-pano h3{font-size:13px;letter-spacing:0;text-transform:none;color:var(--s);font-weight:700;display:flex;align-items:center;gap:6px}',
            // özet kutuları
            '#yp-kok .yp-kpi>*{background:var(--k);border:1px solid var(--ke);border-radius:16px;padding:13px 16px}#yp-kok .yp-kpi small{font-size:12.5px;letter-spacing:0;text-transform:none;font-weight:700;color:var(--s)}',
            '#yp-kok .yp-kpi b{font-size:28px;font-weight:800;margin:2px 0}#yp-kok .yp-kpi span{font-size:13px;color:var(--s);white-space:normal}',
            '#yp-kok .yp-kpi .kt{cursor:pointer}#yp-kok .yp-kpi .kt.sari{border-color:rgba(253,142,1,.55)}#yp-kok .yp-kpi .kt.sari b{color:var(--vurgu2)}',
            // çizelge
            '#yp-kok .yp-cz{background:var(--k);border:1px solid var(--ke);border-radius:16px;padding:12px 16px 14px}#yp-kok .yp-cz-olcek{font-size:11.5px;color:var(--s);margin-left:160px}#yp-kok .yp-cz-s{grid-template-columns:150px 1fr;min-height:34px}',
            '#yp-kok .yp-cz-s .et{font-size:14px;color:var(--y)}#yp-kok .yp-cz-ray{background:var(--k2);height:30px}#yp-kok .yp-cz-ray .t{background:var(--ke)}#yp-kok .yp-cz-ray .bar{color:#1A0700;font:700 12px/24px var(--font-sans,system-ui);text-overflow:ellipsis}',
            // sol liste
            '#yp-kok .yp-ana{grid-template-columns:230px minmax(0,1fr) 290px;gap:14px}',
            '#yp-kok .yp-gl{background:var(--k);border:1px solid var(--ke);border-left:5px solid var(--r);border-radius:12px;padding:10px 10px 10px 12px;color:var(--y)}#yp-kok .yp-gl:hover,#yp-kok .yp-gl.sec{background:var(--k3)}#yp-kok .yp-gl.sec{box-shadow:0 0 0 2px var(--r)}',
            '#yp-kok .yp-gl b{font-size:15.5px;font-weight:800;white-space:normal;line-height:1.25}#yp-kok .yp-gl small{font-size:12.5px;color:var(--s);white-space:normal;font-variant-numeric:tabular-nums}',
            '#yp-kok .yp-gl em{color:#1A0700;font-weight:800;font-size:13px;padding:2px 9px}#yp-kok .yp-gl .kalem{color:var(--s)}#yp-kok .yp-gl.yeni{border:2px dashed var(--ke2);border-left-width:2px;color:var(--s);gap:6px}#yp-kok .yp-gl.yeni span{flex:none}',
            // orta panel
            '#yp-kok .yp-pg{background:var(--k);border:1px solid var(--ke);border-top:5px solid var(--r);border-radius:18px}',
            '#yp-kok .yp-pg-bas{padding:14px 16px 6px;gap:10px;flex-wrap:nowrap}#yp-kok .yp-pg-bas h3{font-size:20px;font-weight:800;color:var(--y)}#yp-kok .yp-adkalem{color:var(--s);display:flex}',
            '#yp-kok .yp-pg-bas input.ad{font-size:22px!important;font-weight:800;min-height:48px;padding:6px 12px;border:1px dashed var(--ke2)!important;background:transparent!important}#yp-kok .yp-pg-bas input.ad:hover{border-style:solid!important}#yp-kok .yp-pg-bas input.ad:focus{border:1px solid var(--vurgu2)!important}',
            '#yp-kok .yp-say{background:var(--r);color:#1A0700;font-size:13px;font-weight:800;padding:4px 11px}',
            '.yp-pg-dug{display:flex;flex-wrap:wrap;gap:8px;padding:6px 16px 12px;align-items:center}.yp-pg-dug .bosluk{flex:1}',
            '#yp-kok .yp-pg-ayar{grid-template-columns:minmax(230px,1.6fr) 1fr 1.4fr minmax(150px,1.1fr) 1fr;gap:10px 12px;padding:12px 16px;border-top:1px solid var(--ke)}',
            '#yp-kok .yp-pg-ayar .renkler button{width:28px;height:28px}#yp-kok .yp-pg-ayar .ikili span{color:var(--s);font-weight:700}',
            '#yp-kok .yp-ozet{display:flex;align-items:center;gap:8px;margin:0 16px 12px;padding:10px 12px;border-radius:12px;background:var(--k2);color:var(--y);font-size:14px}#yp-kok .yp-ozet .yp-ik{color:var(--vurgu2)}#yp-kok .yp-ozet b{color:var(--vurgu2)}',
            '#yp-kok .yp-arac{padding:12px 16px;border-top:1px solid var(--ke);gap:10px}#yp-kok .yp-arac .hepsi{font-size:14px;color:var(--s)}',
            '.yp-arac .filtre-k{flex:1;min-width:180px;position:relative;display:flex;align-items:center}.yp-arac .filtre-k .yp-ik{position:absolute;left:11px;color:var(--s);pointer-events:none}#yp-kok .yp-arac .filtre-k input{width:100%;padding-left:36px}',
            '#yp-kok .yp-yil{font-size:13.5px;color:var(--s)}#yp-kok .yp-yil-cip button,#yp-kok .yp-yil .temizle{background:var(--k2);border-color:var(--ke2);color:var(--y);font-size:13.5px!important;padding:6px 12px}#yp-kok .yp-yil-cip button.on{background:var(--vurgu);border-color:var(--vurgu);color:var(--ust)}',
            '#yp-kok .yp-toplu{background:rgba(252,91,1,.12);border-top:1px solid var(--vurgu)}#yp-kok .yp-toplu button{background:var(--k);color:var(--y);border-color:var(--ke2)}',
            // tablo
            '#yp-kok .yp-tr{grid-template-columns:24px 28px minmax(190px,1.7fr) 92px minmax(120px,1fr) minmax(110px,1fr) auto;gap:10px;padding:9px 16px;border-top:1px solid var(--ke)}',
            '#yp-kok .yp-tr.bas{font-size:12.5px;letter-spacing:0;text-transform:none;color:var(--s);background:var(--k2);font-weight:700}#yp-kok .yp-tr.bas button.on{color:var(--vurgu2)}',
            '#yp-kok .yp-tr:not(.bas):hover{background:rgba(253,142,1,.04)}#yp-kok .yp-tr .no{font-size:13px;color:var(--s2);font-variant-numeric:tabular-nums}',
            '#yp-kok .yp-tr .ad b{font-size:15.5px;font-weight:700;line-height:1.3}#yp-kok .yp-tr .ad b .n{white-space:normal;overflow:visible;overflow-wrap:anywhere}',
            '#yp-kok .yp-tr .ad small{font-size:12.5px;color:var(--s);white-space:normal;margin-top:2px;line-height:1.35}#yp-kok .yp-tr .ad .ders{color:var(--vurgu2)}',
            '#yp-kok .yp-uy{margin:0 6px 0 0;font-size:11.5px;font-weight:700;padding:1px 8px;background:rgba(253,142,1,.16);color:var(--vurgu2);vertical-align:0}#yp-kok .yp-uy.h{background:rgba(239,68,68,.18);color:#fca5a5}',
            '#yp-kok .yp-tr input,#yp-kok .yp-tr select{min-height:38px!important;font-size:14.5px!important;padding:5px 9px!important}',
            '#yp-kok .yp-tr .ik{gap:4px}#yp-kok .yp-tr .ik button{width:34px;height:34px;display:grid;place-items:center;border-color:transparent;background:transparent;color:var(--s)}#yp-kok .yp-tr .ik button:hover:not(:disabled){background:var(--k3);color:var(--y)}#yp-kok .yp-tr .ik .sil:hover{background:rgba(239,68,68,.2);color:#fca5a5}',
            '#yp-kok .yp-tr.isaret{background:rgba(252,91,1,.1)}#yp-kok .yp-ara-bas{background:var(--k2);font-size:15px;padding:10px 16px}#yp-kok .yp-ara-bas small{color:var(--s)}',
            '#yp-kok .yp-tr .c input,#yp-kok .yp-arac .hepsi input{accent-color:var(--vurgu)}',
            // kontrol
            '#yp-kok .yp-kt{background:var(--k);border:1px solid var(--ke);border-radius:18px;padding:14px}#yp-kok .yp-kt h3 .var{background:var(--vurgu);color:var(--ust)}',
            '#yp-kok .yp-ki{background:var(--k2);border-left-color:var(--vurgu2);font-size:13.5px;line-height:1.4}#yp-kok .yp-ki.hata{border-left-color:#ef4444}#yp-kok .yp-ki.bilgi{border-left-color:var(--s2)}#yp-kok .yp-ki .m{color:var(--y)}#yp-kok .yp-ki .d{background:var(--k3);border-color:var(--ke2);color:var(--y)}',
            '#yp-kok .yp-ki.grup summary small{white-space:normal;color:var(--s)}#yp-kok .yp-ki.grup .yp-ki{background:var(--k)}',
            // ekle / taşı / pencereler
            '#yp-kok .yp-ekle{border-color:var(--ke)}#yp-kok .yp-ekle .sonuc button,#yp-kok .yp-tasi{background:var(--k2);border-color:var(--ke);color:var(--y)}#yp-kok .yp-ekle small,#yp-kok .yp-tasi span{color:var(--s)}#yp-kok .yp-tasi button{background:var(--k3);color:var(--y)}',
            '#yp-kok .yp-pdf-ic{background:var(--k);border-color:var(--ke2)}#yp-kok .yp-pdf-ic>small,#yp-kok .yp-pdf-et,#yp-kok .yp-bas-not,#yp-kok .yp-bas-tur small{color:var(--s)}#yp-kok .yp-cip button,#yp-kok .yp-bas-tur button{background:var(--k2);border-color:var(--ke2);color:var(--y)}#yp-kok .yp-cip button.on{background:var(--vurgu);border-color:var(--vurgu);color:var(--ust)}#yp-kok .yp-veli-g{border-color:var(--ke2)}',
            // kart görünümü de aynı renklerde
            '#yp-kok .yp-grup,#yp-kok .yp-akis button{background:var(--k);border-color:var(--ke);color:var(--y)}#yp-kok .yp-grup{border-top-color:var(--r)}#yp-kok .yp-akis button{border-left-color:var(--r)}#yp-kok .yp-sp{border-color:var(--ke)}#yp-kok .yp-sp .ad small,#yp-kok .yp-ozet{color:var(--s)}#yp-kok .yp-sp .ik button{background:var(--k3);border-color:var(--ke2);color:var(--y)}#yp-kok .yp-liste,#yp-kok .yp-galt{border-color:var(--ke)}#yp-kok .yp-yeni{border-color:var(--ke2);color:var(--s)}#yp-kok .yp-sp .ad b{white-space:normal}',
            '#yp-kok .yp-liste-sec .yp-b{display:block;white-space:normal}',
            // dar ekranlar
            '@media (max-width:1440px){#yp-kok .yp-ana{grid-template-columns:250px minmax(0,1fr)}#yp-kok .yp-kt{grid-column:1/-1;position:static;max-height:none}#yp-kok .yp-pg-ayar{grid-template-columns:minmax(230px,1.5fr) 1fr 1.3fr}#yp-kok .yp-pg-ayar .genis{grid-column:span 2}#yp-kok .yp-pg-ayar .renk{grid-column:1/-1}}',
            '@media (max-width:1180px){#yp-kok .yp-kpi{grid-template-columns:repeat(3,minmax(0,1fr))}#yp-kok .yp-tr{grid-template-columns:24px 26px minmax(170px,1.6fr) 84px minmax(110px,1fr) auto}#yp-kok .yp-tr .alan .not,#yp-kok .yp-tr.bas .alan span:last-child{display:none}}',
            '#yp-kok.acik{background:var(--bg);color:var(--y)}#yp-kok.acik .yp-ust{background:rgba(251,242,234,.94);border-color:var(--ke)}#yp-kok.acik input,#yp-kok.acik select{background:#fff;color:var(--y);border-color:var(--ke2)}#yp-kok.acik .yp-b{background:var(--k3);border-color:var(--ke2);color:var(--y)}#yp-kok.acik .yp-b.ana{background:var(--vurgu);border-color:var(--vurgu);color:#fff}#yp-kok.acik .yp-b.yesil{background:var(--yesil-k);border-color:var(--yesil-k);color:#fff}#yp-kok.acik .yp-b.tehlike{background:#fff;color:#b91c1c;border-color:#fecaca}#yp-kok.acik .yp-uy{background:#FCE7D6;color:#A3330A}#yp-kok.acik .yp-tr .ad .ders{color:#A3330A}',
            '@media (min-width:1441px){#yp-kok .yp-ana{grid-template-columns:262px minmax(0,1fr) 290px}}.yp-madalya{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:rgba(253,142,1,.14);border:1.5px solid var(--vurgu2,#FD8E01);border-radius:12px;padding:10px 12px;color:var(--vurgu2,#FD8E01)}.yp-madalya b{font-size:16px;font-weight:900;color:var(--y)}.yp-madalya small{flex-basis:100%;color:var(--s);font-size:12px;margin-left:32px}',
            '#yp-kok .yp-gl .yp-gl-ok{flex:none;min-width:0}#yp-kok .yp-gl>span:first-child{flex:1;min-width:0}#yp-kok .yp-gl b{overflow-wrap:break-word}@media (min-width:1025px){#yp-kok .yp-yan{max-height:calc(100vh - 84px);overflow-y:auto;padding:2px 4px 2px 2px}}',
            '.yp-gl-ok{display:flex;flex-direction:column;gap:2px;flex:none}.yp-gl-ok i{display:grid;place-items:center;width:26px;height:20px;border-radius:6px;color:var(--s);font-style:normal}.yp-gl-ok i:hover{background:var(--k2);color:var(--y)}.yp-gl-ok i.kapali{opacity:.25;pointer-events:none}#yp-kok .yp-gl[draggable=true]{cursor:grab}#yp-kok .yp-gl.ust{outline:2px dashed var(--vurgu2);outline-offset:2px}',
            '@media (max-width:1024px){.yp-gl-ok{flex-direction:row}.yp-gl-ok i{width:30px;height:30px}}',
            '@media (max-width:1024px){#yp-kok .yp-ana{grid-template-columns:minmax(0,1fr)}#yp-kok .yp-yan{position:static;flex-direction:row;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch}#yp-kok .yp-gl{flex:none;width:auto;min-width:220px;max-width:270px}}',
            '.yp-ust .kisa{display:none}@media (max-width:760px){#yp-kok .yp-ust{flex-wrap:wrap;padding:8px 12px;gap:8px}#yp-kok .yp-ust h2{flex:1 1 calc(100% - 60px);font-size:18px;order:0}.yp-ust-dug{display:contents}#yp-kok .yp-ust .yp-kapat{order:1;width:42px;padding:0}#yp-kok .yp-ust .yp-gun-b{order:2;flex:1;min-width:0}#yp-kok .yp-ust-dug>.yp-b:not(.yp-gun-b):not(.yp-kapat),#yp-kok .yp-ust-dug>.yp-menu-k{order:3}#yp-kok .yp-ust-dug>.yp-b:not(.yp-gun-b):not(.yp-kapat),#yp-kok .yp-menu-k>.yp-b{width:42px;padding:0}#yp-kok .yp-ust .yz{display:none}#yp-kok .yp-ust .kisa{display:inline}#yp-kok .yp-ust .dag-yeni,#yp-kok .yp-ust .yp-yeni-r{display:none}',
            '#yp-kok .yp-govde{padding:12px 12px 90px}#yp-kok .yp-ana{grid-template-columns:minmax(0,1fr)}#yp-kok .yp-gl{min-width:220px;max-width:270px}#yp-kok .yp-kpi b{font-size:23px}',
            '#yp-kok .yp-pg-bas{padding:12px 12px 4px}#yp-kok .yp-pg-bas input.ad{font-size:19px!important;min-width:0}.yp-pg-dug{padding:6px 12px 10px}.yp-pg-dug .bosluk{display:none}#yp-kok .yp-pg-ayar{grid-template-columns:1fr 1fr;padding:12px}#yp-kok .yp-pg-ayar label:first-child,#yp-kok .yp-pg-ayar .genis,#yp-kok .yp-pg-ayar .renk{grid-column:1/-1}',
            '#yp-kok .yp-ozet{margin:0 12px 12px}#yp-kok .yp-arac{padding:10px 12px}#yp-kok .yp-cz-s{grid-template-columns:96px 1fr}#yp-kok .yp-cz-olcek{margin-left:102px}#yp-kok .yp-cz-s .et{font-size:13px}#yp-kok .yp-cz-ray .bar{font-size:11px;padding:0 5px}',
            '#yp-kok .yp-tr{grid-template-columns:22px 22px minmax(0,1fr) auto;grid-template-areas:"c no ad ik" ". . alt alt";padding:10px 12px;row-gap:8px}#yp-kok .yp-tr .alan{display:grid;grid-template-columns:84px minmax(0,1fr)}#yp-kok .yp-tr .alan .not{display:block;grid-column:1/-1}#yp-kok .yp-tr .ik button{width:36px;height:36px}.yp-menu{width:min(290px,calc(100vw - 24px))}}',
            '@media (max-width:420px){#yp-kok .yp-ust-dug .yp-b:not(.yp-gun-b){width:42px;padding:0}#yp-kok .yp-kpi{grid-template-columns:1fr 1fr}#yp-kok .yp-kpi>*{padding:10px 12px}}'
        ].join('\n');
    }
    function panoCss() {
        return [
            '#yp-kok{--k:#111a2e;--k2:#0f172a;--ke:#1e293b;--ke2:#334155;--y:#e5e7eb;--s:#94a3b8}#yp-kok.acik{--k:#fff;--k2:#f8fafc;--ke:#e2e8f0;--ke2:#cbd5e1;--y:#0f172a;--s:#475569}',
            '.yp-pano h3{margin:0 0 8px;font-size:12px;letter-spacing:.1em;color:var(--s);font-weight:800;text-transform:uppercase}.yp-bos{padding:14px;color:var(--s);font-size:14px}',
            '.yp-kpi{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin-bottom:12px}.yp-kpi>*{background:var(--k);border:1px solid var(--ke);border-radius:14px;padding:12px 14px;text-align:left;color:var(--y);min-width:0}',
            '.yp-kpi small{display:block;font-size:11px;letter-spacing:.08em;font-weight:800;color:var(--s);text-transform:uppercase}.yp-kpi b{display:block;font-size:26px;font-weight:900;line-height:1.2;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yp-kpi span{font-size:12px;color:var(--s);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.yp-kpi .kt.kirmizi{border-color:#ef4444;box-shadow:inset 0 0 0 1px #ef4444}.yp-kpi .kt.kirmizi b{color:#f87171}.yp-kpi .kt.sari{border-color:#f59e0b}.yp-kpi .kt.sari b{color:#fbbf24}.yp-kpi .kt.yesil{border-color:#16a34a}.yp-kpi .kt.yesil b{color:#22c55e}',
            '.yp-cz{background:var(--k);border:1px solid var(--ke);border-radius:14px;padding:10px 14px 12px;margin-bottom:12px}.yp-cz-olcek{position:relative;height:16px;margin-left:150px;font-size:10px;color:var(--s);font-weight:700}.yp-cz-olcek span{position:absolute;transform:translateX(-50%)}',
            '.yp-cz-s{display:grid;grid-template-columns:140px 1fr;gap:10px;align-items:center;min-height:32px}.yp-cz-s .et{border:0;background:none;color:var(--y);font-weight:700;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;padding:0;display:flex;align-items:center;gap:6px}.yp-cz-s .et i{flex:none;width:10px;height:10px;border-radius:3px;background:var(--r)}',
            '.yp-cz-ray{position:relative;height:28px;background:var(--k2);border-radius:8px}.yp-cz-ray .t{position:absolute;top:0;bottom:0;width:1px;background:var(--ke)}.yp-cz-ray .yok{position:absolute;left:8px;top:6px;font-size:12px;color:#fbbf24}',
            '.yp-cz-ray .bar{position:absolute;top:3px;bottom:3px;border:0;border-radius:6px;background:var(--r);color:#0b1020;font:800 11px system-ui,sans-serif;padding:0 7px;overflow:hidden;white-space:nowrap;text-align:left;min-width:8px}.yp-cz-ray .bar.tahmin{opacity:.55;-webkit-mask:linear-gradient(90deg,#000 60%,transparent);mask:linear-gradient(90deg,#000 60%,transparent)}.yp-cz-ray .bar.cak{outline:2px solid #ef4444;outline-offset:1px}.yp-cz-ray .bar.sec{box-shadow:0 0 0 2px var(--y)}',
            '.yp-ana{display:grid;grid-template-columns:240px minmax(0,1fr) 300px;gap:12px;align-items:start}.yp-orta{min-width:0}',
            '.yp-yan{display:flex;flex-direction:column;gap:6px;position:sticky;top:70px}.yp-gl{display:flex;align-items:center;gap:8px;border:1px solid var(--ke);border-left:5px solid var(--r);background:var(--k);color:var(--y);border-radius:12px;padding:9px 10px;text-align:left;width:100%}',
            '.yp-gl:hover{background:var(--k2)}.yp-gl.sec{background:var(--k2);box-shadow:0 0 0 2px var(--r)}.yp-gl.ust{outline:2px dashed var(--r);outline-offset:2px;background:var(--k2)}.yp-gl span{flex:1;min-width:0}.yp-gl b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yp-gl small{display:block;font-size:12px;color:var(--s);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.yp-gl em{font-style:normal;font-weight:900;background:var(--r);color:#0b1020;border-radius:999px;padding:2px 9px;font-size:12px}.yp-gl .kalem{flex:none;font-style:normal;width:26px;height:26px;display:grid;place-items:center;border-radius:7px;color:var(--s);border:1px solid transparent}.yp-gl .kalem:hover{border-color:var(--ke2);color:var(--y);background:var(--k)}.yp-gl .nokta{flex:none;width:9px;height:9px;border-radius:50%;background:#f59e0b}.yp-gl .nokta.h{background:#ef4444}.yp-gl.yeni{border:2px dashed var(--ke2);color:var(--s);justify-content:center}',
            '.yp-pg{background:var(--k);border:1px solid var(--ke);border-top:5px solid var(--r);border-radius:16px;overflow:hidden}.yp-pg-bas{display:flex;align-items:center;gap:6px;padding:10px 12px;flex-wrap:wrap}.yp-pg-bas h3{margin:0;font-size:18px;letter-spacing:0;text-transform:none;color:var(--y)}.yp-pg-bas .ipucu{flex-basis:100%;color:var(--s);font-size:12px}',
            '.yp-pg-bas input.ad{flex:1;min-width:150px;font-weight:800;font-size:19px!important;background:transparent!important;border:1px dashed var(--ke2)!important}.yp-pg-bas input.ad:hover{border-style:solid!important}.yp-pg-bas input.ad:focus{border:1px solid var(--r)!important}',
            '.yp-pg-ayar{display:grid;grid-template-columns:1.5fr 1fr 1.3fr 1.1fr 1fr;gap:8px;padding:0 12px 10px}.yp-pg-ayar label{display:flex;flex-direction:column;gap:3px;font-size:11px;color:var(--s);font-weight:800;letter-spacing:.04em;min-width:0}.yp-pg-ayar input,.yp-pg-ayar select{width:100%;min-width:0}.yp-pg-ayar .genis{grid-column:span 3}.yp-pg-ayar .renk{grid-column:span 2}',
            '.yp-pg-ayar .ikili{display:flex;gap:6px;align-items:center}.yp-pg-ayar .ikili>*{flex:1;min-width:0}.yp-pg-ayar .renkler{flex-wrap:wrap;min-height:40px}.yp-pg-ayar .renkler button{flex:none;width:24px;height:24px;border-radius:50%;border:0;padding:0}',
            '.yp-yil{flex-basis:100%;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:13px;font-weight:700;color:var(--s)}.yp-yil select{min-height:36px!important;padding:4px 8px!important}.yp-yil-cip{display:flex;flex-wrap:wrap;gap:5px}.yp-yil-cip button,.yp-yil .temizle{border:1px solid var(--ke2);background:var(--k2);color:var(--y);border-radius:999px;padding:5px 11px;font-weight:800!important;font-size:12.5px!important}.yp-yil-cip button.on{background:#f97316;border-color:#f97316;color:#1a0a00}.yp-yil .temizle{color:#f87171}',
            '.yp-arac{display:flex;gap:8px;align-items:center;padding:8px 12px;border-top:1px solid var(--ke);flex-wrap:wrap}.yp-arac .filtre{flex:1;min-width:150px}.yp-arac .hepsi{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:700;color:var(--s)}.yp-arac .hepsi input,.yp-tr .c input{width:18px;height:18px;min-height:0!important;padding:0!important;accent-color:#f97316}',
            '.yp-toplu{display:flex;gap:6px;flex-wrap:wrap;align-items:center;padding:8px 12px;background:#f9731620;border-top:1px solid #f97316}.yp-toplu span{font-size:12px;color:var(--s);font-weight:700}.yp-toplu button{border:1px solid var(--ke2);border-left:4px solid var(--r);background:var(--k);color:var(--y);border-radius:9px;padding:6px 10px;font-weight:700}.yp-toplu .tehlike{color:#f87171}',
            '.yp-tr{display:grid;grid-template-columns:24px 26px minmax(0,1fr) 74px 150px minmax(0,.8fr) auto;gap:8px;align-items:center;padding:6px 12px;border-top:1px solid var(--ke)}.yp-tr .alan{display:contents}.yp-tr[draggable=true]{cursor:grab}',
            '.yp-tr.bas{font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--s);text-transform:uppercase;background:var(--k2);padding-top:7px;padding-bottom:7px}.yp-tr.bas button{border:0;background:none;color:inherit;padding:0;font:inherit;letter-spacing:inherit;text-transform:inherit}.yp-tr.bas button.on{color:#f97316}',
            '.yp-tr .no{text-align:right;color:var(--s);font-size:12px;font-weight:800}.yp-tr .ad{min-width:0}.yp-tr .ad b{display:flex;align-items:center;min-width:0;font-weight:700}.yp-tr .ad b .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}.yp-tr .ad b .yp-uy{flex:none}.yp-tr .ad small{display:block;color:var(--s);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yp-tr .ad .ders{color:#7dd3fc}',
            '.yp-tr input,.yp-tr select{min-height:34px!important;padding:4px 8px!important;width:100%;min-width:0;font-size:14px!important}.yp-tr .ik{display:flex;gap:4px}.yp-tr .ik button{width:32px;height:32px;border-radius:8px;border:1px solid var(--ke2);background:var(--k2);color:var(--y);padding:0}.yp-tr .ik button:disabled{opacity:.3}.yp-tr .ik .sil:hover{background:#7f1d1d;color:#fff}',
            '.yp-tr.isaret{background:#f9731618}.yp-tr.ust{box-shadow:inset 0 3px 0 #f97316}.yp-tr.vurgu{animation:ypVurgu 2.6s ease-out}@keyframes ypVurgu{0%,45%{background:#facc1550}100%{background:transparent}}',
            '.yp-uy{display:inline-block;font-size:10.5px;font-weight:800;padding:1px 7px;border-radius:999px;background:#f59e0b26;color:#fbbf24;margin-left:6px;vertical-align:2px}.yp-uy.h{background:#ef444426;color:#fca5a5}',
            '.yp-ara-bas{padding:8px 12px 6px;border-top:1px solid var(--ke);border-left:5px solid var(--r);font-weight:800;background:var(--k2)}.yp-ara-bas small{color:var(--s);font-weight:600}',
            '.yp-kt{background:var(--k);border:1px solid var(--ke);border-radius:16px;padding:12px;position:sticky;top:70px;max-height:calc(100vh - 86px);overflow:auto}.yp-kt h3 span{display:inline-block;margin-left:6px;padding:1px 8px;border-radius:999px;font-size:12px;letter-spacing:0}.yp-kt h3 .var{background:#ef4444;color:#fff}.yp-kt h3 .yok{background:#16a34a;color:#fff}',
            '.yp-ki{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border-radius:10px;background:var(--k2);border-left:4px solid #f59e0b;margin-bottom:6px;font-size:13px}.yp-ki.hata{border-left-color:#ef4444}.yp-ki.bilgi{border-left-color:#38bdf8;opacity:.85}',
            '.yp-ki.grup{display:block;padding:0}.yp-ki.grup summary{cursor:pointer;padding:9px 10px;list-style:none;line-height:1.35}.yp-ki.grup summary::-webkit-details-marker{display:none}.yp-ki.grup summary::after{content:" ▾";color:var(--s)}.yp-ki.grup[open] summary::after{content:" ▴"}.yp-ki.grup summary small{display:block;color:var(--s);font-size:12px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yp-ki.grup .yp-ki{margin:0 6px 6px;background:var(--k)}',
            '.yp-ki .m{border:0;background:none;color:var(--y);text-align:left;padding:0;line-height:1.35}.yp-ki .m:hover{text-decoration:underline}.yp-ki .d{align-self:flex-start;border:1px solid var(--ke2);background:var(--k);color:var(--y);border-radius:8px;padding:5px 10px;font-weight:700!important;font-size:12px!important}.yp-kt .tamam{padding:18px 8px;text-align:center;color:#22c55e;font-weight:800;font-size:16px}.yp-kt .tamam small{color:var(--s);font-weight:600;font-size:12px}',
            '#yp-kok.acik .yp-uy{background:#fef3c7;color:#92400e}#yp-kok.acik .yp-uy.h{background:#fee2e2;color:#b91c1c}#yp-kok.acik .yp-tr .ad .ders{color:#0369a1}#yp-kok.acik .yp-kpi .kt.kirmizi b{color:#dc2626}#yp-kok.acik .yp-kpi .kt.sari b{color:#b45309}#yp-kok.acik .yp-kpi .kt.yesil b{color:#15803d}#yp-kok.acik .yp-cz-ray .yok{color:#b45309}',
            '@media (max-width:1180px){.yp-ana{grid-template-columns:210px minmax(0,1fr)}.yp-kt{grid-column:1/-1;position:static;max-height:none}.yp-kpi{grid-template-columns:repeat(3,minmax(0,1fr))}.yp-pg-ayar{grid-template-columns:1.4fr 1fr 1.3fr}.yp-pg-ayar .genis{grid-column:span 2}.yp-pg-ayar .renk{grid-column:1/-1}}',
            '@media (max-width:760px){.yp-ana{grid-template-columns:minmax(0,1fr)}.yp-yan{position:static;flex-direction:row;overflow-x:auto;padding-bottom:4px;-webkit-overflow-scrolling:touch}.yp-gl{flex:none;width:auto;min-width:150px;max-width:210px}.yp-kpi{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.yp-kpi .kt{grid-column:1/-1}.yp-kpi b{font-size:22px}',
            '.yp-pg-ayar{grid-template-columns:1fr 1fr}.yp-pg-ayar label:first-child,.yp-pg-ayar .genis,.yp-pg-ayar .renk{grid-column:1/-1}.yp-cz-s{grid-template-columns:86px 1fr;gap:6px}.yp-cz-olcek{margin-left:92px}',
            '.yp-tr.bas{display:none}.yp-tr{grid-template-columns:22px 20px minmax(0,1fr) auto;grid-template-areas:"c no ad ik" ". . alt alt";row-gap:6px;padding:8px 10px}.yp-tr .c{grid-area:c}.yp-tr .no{grid-area:no}.yp-tr .ad{grid-area:ad}.yp-tr .ik{grid-area:ik}.yp-tr .alan{display:grid;grid-area:alt;grid-template-columns:72px minmax(0,1fr);gap:6px}.yp-tr .alan .not{grid-column:1/-1}.yp-tr .ik button{width:36px;height:36px}.yp-tr .ad b{flex-wrap:wrap;row-gap:2px}.yp-tr .ad b .n{white-space:normal}.yp-tr .ad small{white-space:normal}.yp-pg-bas input.ad{flex-basis:100%}}'
        ].join('\n');
    }

    Object.assign(window, { ypProgramGeriAl, ypVeli, ypVeliBicim, ypUcret, ypVeliKopya, ypVeliWp, ypVeliPdf, ypBasAyar, ypBasHazir, ypBasHedef, P_bas_sor, ypBasOnay, ypPdfMenu, ypPdfSira, ypPdfKapat, ypPdfListe, ypPdfKart, ypTema });
    Object.assign(window, { ypGorunum, ypPanoSec, ypFiltre, ypSira, ypIsaret, ypHepsiSec, ypIsaretTemizle, ypTopluTasi, ypTopluYeni, ypTopluSil, ypSurBasla, ypSurUst, ypSurCik, ypSurBirak, ypKontrolGoster, ypKontrolGit, ypKaydir, ypKtAc, ypYilSuz, ypYilTek, ypYilTemizle });
    Object.assign(window, { ypGlBasla, ypGlUst, ypGlBirak, ypSaateGore, ypMenu, ypGunBaslat, ypAc, ypKapat, ypProgramCiz: ypCiz, ypAlan, ypG, ypSp, ypSpYukari, ypSpAsagi, ypDuzAc, ypSpSil, ypSpNot, ypTasiAc, ypTasi, ypTasiYeni, ypYeniGrup, ypGrupAdDegis, ypGrupSil,ypGrupTasi, ypYasaGore, ypEkleAc, ypAra, ypEkle, ypEkleSerbest, ypGit, ypProgramlar, ypYeniProgram, ypKopya, ypProgramSil, ypMetin, ypYazdir, ypBaslat });
})();
