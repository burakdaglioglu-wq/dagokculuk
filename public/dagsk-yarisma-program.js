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
            '.yp-gbas{padding:10px 12px;display:flex;align-items:center;gap:8px}.yp-gbas input.ad{flex:1;min-width:0;font-weight:800;font-size:17px;background:transparent;border-color:transparent}.yp-gbas input.ad:focus{border-color:#334155;background:#0f172a}',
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
            '@media print{#yp-kok{position:static;background:#fff;color:#000;overflow:visible}.yp-ust,.yp-galt,.yp-ekle,.yp-sp .ik,.yp-akis,.yp-yeni,.yp-bilgi{display:none!important}.yp-grup{break-inside:avoid;border-color:#999;background:#fff}.yp-izgara{display:block}.yp-grup{margin-bottom:12px}#yp-kok input,#yp-kok select{border:0;background:#fff;color:#000}}'
        ].join('\n');
        document.head.appendChild(st);
    }

    // ---------------------------------------------------------------- 🖼 çizim
    function ypAc(id) {
        css(); let kok = document.getElementById('yp-kok'); if (!kok) { kok = document.createElement('div'); kok.id = 'yp-kok'; document.body.appendChild(kok); }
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
            if (document.getElementById('yp-kok')) ypCiz();
        });
    }
    function ypKapat() { const k = document.getElementById('yp-kok'); if (k) k.remove(); if (P) clearTimeout(P.zam); senkron(true); }
    function listeHTML() {
        const l = programlar();
        return '<div class="yp-ust"><h2><small>DAĞ S.K.</small>📋 Yarışma programları</h2><button class="yp-b ana" onclick="ypYeniProgram()">＋ Yeni program</button><button class="yp-b" onclick="ypKapat()">✕</button></div>'
            + '<div class="yp-govde"><div class="yp-liste-sec">' + (l.length ? l.map((p) => '<button class="yp-b" style="padding:14px" onclick="ypAc(\'' + p.id + '\')"><b style="font-size:17px">' + esc(p.ad) + '</b><br><small style="color:#94a3b8">' + esc(tarihYazi(p.tarih)) + ' · ' + p.gruplar.length + ' grup · ' + p.gruplar.reduce((a, g) => a + g.sporcular.length, 0) + ' sporcu</small></button>').join('') : '<p style="color:#94a3b8">Henüz program yok.</p>') + '</div></div>';
    }
    function tarihYazi(t) { if (!t) return 'tarih yok'; const d = new Date(t + 'T12:00:00'); return isNaN(d) ? t : d.toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }); }
    function ypCiz() {
        const kok = document.getElementById('yp-kok'); if (!kok) return;
        const p = aktif(); if (!p) { kok.innerHTML = listeHTML(); return; }
        const cak = cakisma(p), top = p.gruplar.reduce((a, g) => a + g.sporcular.length, 0), sc = kok.scrollTop;
        kok.innerHTML = '<div class="yp-ust"><h2><small>DAĞ S.K. · YARIŞMA PROGRAMI</small>' + esc(p.ad) + '</h2>'
            + '<button class="yp-b" onclick="ypProgramlar()" title="Diğer programlar">📚<span class="yz"> Programlar</span></button>'
            + '<button class="yp-b" onclick="ypYazdir()" title="Yazdır / PDF">🖨<span class="yz"> Yazdır</span></button>'
            + '<button class="yp-b" onclick="ypMetin()" title="WhatsApp için metni kopyala">📋<span class="yz"> Metni kopyala</span></button>'
            + '<button class="yp-b" onclick="ypKapat()">✕</button></div>'
            + '<div class="yp-govde">'
            + '<div class="yp-bilgi"><label>Yarışmanın adı<input value="' + esc(p.ad) + '" onchange="ypAlan(\'ad\',this.value)"></label><label>Tarih<input type="date" value="' + esc(p.tarih || '') + '" onchange="ypAlan(\'tarih\',this.value)"></label><label>Yer<input value="' + esc(p.yer || '') + '" onchange="ypAlan(\'yer\',this.value)"></label></div>'
            + '<div class="yp-akis">' + p.gruplar.map((g) => '<button style="--r:' + g.renk + '" onclick="ypGit(\'' + g.id + '\')"><b>' + esc(g.saat || '--:--') + (g.bitis ? '–' + esc(g.bitis) : '') + '</b>' + esc(g.ad) + ' · ' + g.sporcular.length + (cak[g.id] ? ' <span class="cak">⚠ saat çakışıyor</span>' : '') + '</button>').join('') + '<button style="--r:#64748b" disabled><b>' + top + '</b>sporcu · ' + p.gruplar.length + ' grup</button></div>'
            + '<div class="yp-izgara">' + p.gruplar.map((g, gi) => grupHTML(p, g, gi, cak)).join('') + '<button class="yp-yeni" onclick="ypYeniGrup()">＋ Yeni grup</button></div>'
            + '<div style="margin-top:18px;display:flex;gap:8px;flex-wrap:wrap"><button class="yp-b tehlike" onclick="ypProgramSil()">🗑 Bu programı sil</button><button class="yp-b" onclick="ypKopya()">⧉ Programı kopyala (gelecek yarışma için)</button></div>'
            + '</div>';
        kok.scrollTop = sc;
    }
    function grupHTML(p, g, gi, cak) {
        const opt = (l, v, ad) => l.map((x) => '<option value="' + esc(x) + '"' + (String(x) === String(v) ? ' selected' : '') + '>' + esc(ad ? ad(x) : x) + '</option>').join('');
        const mesafeOpt = MESAFE.indexOf(g.mesafe) === -1 ? MESAFE.concat([g.mesafe]) : MESAFE;
        const top = (g.seri || 0) * (g.ok || 0), gidQ = '\'' + g.id + '\'';
        return '<section class="yp-grup' + (cak[g.id] ? ' cak' : '') + '" id="yp-g-' + g.id + '" style="--r:' + g.renk + '">'
            + '<div class="yp-gbas"><input class="ad" value="' + esc(g.ad) + '" onchange="ypG(' + gidQ + ',\'ad\',this.value)" aria-label="Grup adı"><span class="yp-say">' + g.sporcular.length + ' sporcu</span></div>'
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
            + '<div class="yp-galt"><button class="yp-b kucuk" onclick="ypEkleAc(' + gidQ + ')">＋ Sporcu ekle</button><button class="yp-b kucuk yesil" onclick="ypBaslat(' + gidQ + ')" title="Bu grubu Yarışma kurulumuna aktar">▶ Yarışmayı başlat</button>'
            + '<button class="yp-b kucuk" onclick="ypGrupTasi(' + gidQ + ',-1)" ' + (gi ? '' : 'disabled') + ' title="Grubu sola/yukarı al">◀</button><button class="yp-b kucuk" onclick="ypGrupTasi(' + gidQ + ',1)" ' + (gi < p.gruplar.length - 1 ? '' : 'disabled') + ' title="Grubu sağa/aşağı al">▶</button>'
            + '<button class="yp-b kucuk" onclick="ypYasaGore(' + gidQ + ')" title="Sporcuları doğum yılına göre sırala">↕ Yaşa göre</button><button class="yp-b kucuk tehlike" onclick="ypGrupSil(' + gidQ + ')">🗑</button></div>'
            + '</section>';
    }
    function sporcuHTML(p, g, s, i) {
        const uy = sporcuSatirUyari(s), gidQ = '\'' + g.id + '\'', tasi = P.tasi && P.tasi.g === g.id && P.tasi.i === i, duz = P.duz && P.duz.g === g.id && P.duz.i === i;
        const r = kayit(s), kat = r ? ((typeof LIG_ETIKET_KISA_AIDAT !== 'undefined' && LIG_ETIKET_KISA_AIDAT[s.k.split('|')[0]]) || s.k.split('|')[0]) + (r.yay ? ' · ' + r.yay : '') : '';
        const alt = [s.yil ? '<b class="yy">' + s.yil + '</b>' : '<span class="uy">yıl yok</span>', esc(kat), esc(s.not || '')].filter(Boolean).join(' · ');
        return '<div class="yp-sp' + (duz || tasi ? ' acik' : '') + '"><span class="no">' + (i + 1) + '</span><div class="ad" onclick="ypDuzAc(' + gidQ + ',' + i + ')"><b>' + esc(adGoster(s.ad)) + '</b><small>' + alt + (uy.length ? ' <span class="uy">⚠ ' + esc(uy.join(', ')) + '</span>' : '') + '</small></div>'
            + '<div class="ik"><button onclick="ypTasiAc(' + gidQ + ',' + i + ')" title="Başka gruba taşı" class="' + (tasi ? 'on' : '') + '">⇄</button><button onclick="ypDuzAc(' + gidQ + ',' + i + ')" title="Düzenle: yıl, not, sıra, çıkar" class="' + (duz ? 'on' : '') + '">✎</button></div></div>'
            + (tasi ? '<div class="yp-tasi"><span>' + esc(adGoster(s.ad)) + ' →</span>' + p.gruplar.filter((x) => x.id !== g.id).map((x) => '<button style="--r:' + x.renk + '" onclick="ypTasi(' + gidQ + ',' + i + ',\'' + x.id + '\')">' + esc(x.ad) + '</button>').join('') + '<button style="--r:#64748b" onclick="ypTasiYeni(' + gidQ + ',' + i + ')">＋ Yeni grup</button></div>' : '')
            + (duz ? '<div class="yp-tasi yp-duz"><label>Doğum yılı<input type="number" min="1940" max="2030" value="' + (s.yil || '') + '" onchange="ypSp(' + gidQ + ',' + i + ',\'yil\',+this.value||null)"></label><label class="genis">Not<input value="' + esc(s.not || '') + '" placeholder="ör. yeni, geç gelecek" onchange="ypSp(' + gidQ + ',' + i + ',\'not\',this.value.trim())"></label>'
                + '<button style="--r:#64748b" onclick="ypSpYukari(' + gidQ + ',' + i + ')" ' + (i ? '' : 'disabled') + '>↑ Yukarı</button><button style="--r:#64748b" onclick="ypSpAsagi(' + gidQ + ',' + i + ')" ' + (i < g.sporcular.length - 1 ? '' : 'disabled') + '>↓ Aşağı</button><button style="--r:#ef4444" onclick="ypSpSil(' + gidQ + ',' + i + ')">✕ Gruptan çıkar</button></div>' : '');
    }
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
    function ypYeniGrup() { const ad = prompt('Yeni grubun adı (ör. Minikler, Kızlar 10 m):', 'Yeni grup'); if (!ad) return; let gid; degistir((p) => { gid = yeniGrup(p, ad.trim()).id; }); setTimeout(() => ypGit(gid), 50); }
    function ypGrupSil(gid) { const p = aktif(), g = p && grupBul(p, gid); if (!g) return; if (!confirm('"' + g.ad + '" grubu silinsin mi?' + (g.sporcular.length ? '\n' + g.sporcular.length + ' sporcu da listeden çıkar.' : ''))) return; degistir((p) => { p.gruplar = p.gruplar.filter((x) => x.id !== gid); }); }
    function ypGrupTasi(gid, yon) { degistir((p) => { const i = p.gruplar.findIndex((x) => x.id === gid), j = i + yon; if (i < 0 || j < 0 || j >= p.gruplar.length) return; const z = p.gruplar[i]; p.gruplar[i] = p.gruplar[j]; p.gruplar[j] = z; }); }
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
    function ypProgramSil() { const p = aktif(); if (!p || !confirm('"' + p.ad + '" programı silinsin mi? (bütün cihazlardan kalkar)')) return; const o = oku(); o[p.id] = { id: p.id, sil: true, t: Date.now() }; yazYerel(o); senkron(true); P.id = null; ypCiz(); }
    function showToastGuvenli(m) { try { showToast(m, 'success'); } catch (e) { } }

    // ---------------------------------------------------------------- 🖨 yazdır · 📋 metin
    function metin(p) {
        return '🏹 ' + p.ad + '\n' + tarihYazi(p.tarih) + (p.yer ? ' · ' + p.yer : '') + '\n\n' + p.gruplar.map((g) => '▪️ ' + g.ad.toLocaleUpperCase('tr-TR') + (g.saat ? '  ' + g.saat + (g.bitis ? '–' + g.bitis : '') : '') + '\n' + g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok\n'
            + g.sporcular.map((s, i) => (i + 1) + ') ' + adGoster(s.ad) + (s.yil ? ' (' + s.yil + ')' : '')).join('\n')).join('\n\n');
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
    function ypBaslat(gid) {
        const p = aktif(), g = p && grupBul(p, gid); if (!g) return;
        const kayitli = g.sporcular.filter((s) => kayit(s)).map((s) => s.k), disari = g.sporcular.filter((s) => !kayit(s)).map((s) => adGoster(s.ad));
        if (!kayitli.length) return alert('Bu grupta kulüp kaydı olan sporcu yok.');
        if (!confirm('"' + g.ad + '" yarışma kurulumuna aktarılsın mı?\n\n' + kayitli.length + ' sporcu · ' + g.mesafe + ' · ' + (YUZ[g.yuz] || g.yuz) + ' · ' + g.seri + ' seri × ' + g.ok + ' ok · ' + g.sure + ' sn' + (disari.length ? '\n\n⚠ Kayıtta olmadığı için aktarılmayacak: ' + disari.join(', ') + '\n(önce Yönetim › Kişiler\'den ekleyebilirsin)' : ''))) return;
        const uygula = () => {
            const t = yzKurulumTaslak();
            t.katilimci = kayitli.slice(); t.bilinen = t.bilinen || {}; kayitli.forEach((k) => { t.bilinen[k] = 1; });
            t.mesafe = g.mesafe; t.yuz = g.yuz; t.format = yzFormatAnahtar(g.seri, g.ok); t.sure = g.sure; t.tur = 'siralama'; t.kategori = 'serbest';
            t.programGrup = { program: p.id, grup: g.id, ad: g.ad };
            yzCiz(); showToastGuvenli('▶ ' + g.ad + ' kuruldu — sporcuları ve ayarları kontrol edip başlat');
        };
        if (typeof kmAracSec !== 'function') return alert('Yarışma, Karışık Sınıf içinden açılır. Önce Karışık Sınıf\'a gir.');
        ypKapat(); try { kmAracSec('yarisma'); } catch (e) { }
        let n = 0; const bekle = setInterval(() => {
            if (typeof yzKurulumTaslak === 'function' && typeof yzCiz === 'function' && typeof yzOku === 'function') {
                clearInterval(bekle);
                if (yzOku().durum) { alert('Şu an devam eden bir yarışma turu var. Önce onu bitir (⋯ › Bitir), sonra "' + g.ad + '" grubunu başlat.'); return; }
                uygula();
            } else if (++n > 60) { clearInterval(bekle); alert('Yarışma ekranı açılamadı — Karışık Sınıf › Yarışma\'dan tekrar dene.'); }
        }, 250);
    }

    Object.assign(window, { ypAc, ypKapat, ypCiz, ypAlan, ypG, ypSp, ypSpYukari, ypSpAsagi, ypDuzAc, ypSpSil, ypSpNot, ypTasiAc, ypTasi, ypTasiYeni, ypYeniGrup, ypGrupSil, ypGrupTasi, ypYasaGore, ypEkleAc, ypAra, ypEkle, ypEkleSerbest, ypGit, ypProgramlar, ypYeniProgram, ypKopya, ypProgramSil, ypMetin, ypYazdir, ypBaslat });
})();
