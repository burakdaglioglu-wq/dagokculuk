/* ================================================================================================
   🏹 PERFORMANS TAKIMI (v634, 2026-12-24) — tek ekran: 12 haftalık program (hafta, günün dersi, haftalık ok) + sporcu → beş sayı.
   Kullanıcı "nasıl uygulayacağız, nerede?" → taslak → "Ekle". Üye listesi: meta performans_takimi (dagsk-km-gelisim.js glPerf*).
   Program: km_kalici 'perfplan|plan' {bas (pazartesi), gun 2|3, ok}, biten dersler 'perfders|bas|hafta|sıra'. Hafta/ok hesabı glPerfPlan'da.
   Beş sayı son 28 günden; yeterli kayıt yoksa sayı uydurulmaz, ne eksik olduğu yazar. Zayıf sınırları (ref) kendi seçimimiz, ayarlanabilir.
   ================================================================================================ */
(function () {
    'use strict';
    const EVRE = (h) => h === 1 ? 'Ölçüm' : h <= 5 ? 'Tekrar' : h <= 9 ? 'İsabet' : h <= 11 ? 'Baskı' : 'Yarışma';
    const ARAC = { okanaliz: 'Ok Analizi', kocluk: 'Teknik Koçluk', baski: 'Baskı Görevleri', resmitur: 'Resmi Tur', yarisma: 'Yarışma', durus: 'Video & Duruş' };
    const T = { ac: null, hafta: null, menu: false };
    const e = (s) => glEsc(s), v1 = (n) => n.toFixed(1).replace('.', ',');

    // ---------------- haftanın dersleri: [ad, adımlar, araç]
    function dersler(h, gun) {
        const ok = Math.round(glPerfOk(h) / gun / 6) * 6;
        if (h === 1) return [
            ['Başlangıç testi', ['Isınma', 'Yarışma mesafesinden 60 ok', 'Her oku hedefte yerine dokunarak gir'], 'okanaliz'],
            ['Ekipman ve video', ['Yay, ok ve nişangâh ayarını kontrol et, yaz', 'Önden ve yandan video çek'], 'durus'],
            ['İlk teknik odak', ['Videoya birlikte bak', 'Her sporcuya tek bir odak seç'], 'kocluk']].slice(0, gun);
        if (h === 12) return [
            ['Yarışma haftası', ['Toplam ' + ok + ' ok, yarışma mesafesinden', 'Yeni bir şey deneme, ayar değiştirme'], 'okanaliz'],
            ['Yarışma', ['Aynı ısınma, aynı yedi adım', 'Her okta yalnız sıradaki oku düşün'], 'yarisma']];
        const tek = ['Teknik', ['3–5 metreden ' + ok + ' ok, hedef kâğıdı yok', 'Her sporcunun tek odağı var', 'Son 6 oku videoya çek'], 'kocluk'];
        const isa = ['İsabet', ['Isınma, 12 ok yakından', 'Yarışma mesafesinden puanlı seriler, toplam ' + ok + ' ok', 'Her oku hedefte yerine dokunarak gir'], 'okanaliz'];
        const bas = ['Baskı', ['Süreli seriler, toplam ' + ok + ' ok', 'Son ok 9 olmalı gibi görevler', 'Kısa eleme maçları'], 'baski'];
        const prova = { 7: 'İlk prova', 9: 'İkinci prova', 11: 'Son prova' }[h];
        const son = prova ? [prova, ['Yarışma süresi ve kurallarıyla', h === 11 ? 'Sıralama turu, sonra eleme' : 'Sıralama turu', 'Bitince birebir konuş'], 'yarisma'] : bas;
        return gun === 2 ? [h % 2 && !prova ? isa : tek, son] : [tek, isa, son];
    }

    // ---------------- beş sayı
    const gunOnce = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return bsIsoTarih(d); };
    const ortalama = (a) => a.reduce((x, y) => x + y, 0) / a.length;
    const sapma = (a) => { const m = ortalama(a); return Math.sqrt(ortalama(a.map((x) => (x - m) * (x - m)))); };
    const deger = (p) => { const s = String(p == null ? '' : p).toUpperCase(); return s === 'X' ? 10 : s === 'M' ? 0 : +s || 0; };
    const yarismaMi = (k) => /^yarisma/.test(String(k || ''));
    function besSayi(g, ad, bas, son) {
        const OH = window.okhTest, ic = (t) => t >= bas && t < son, sp = turnuvaDB[g][ad], r = {};
        // 1 grup genişliği: gün gün (o günün ortasına göre), konumu girilmiş oklardan
        const gN = {}; OH.noktalar(g, ad).filter((p) => ic(p.t)).forEach((p) => { (gN[p.t] = gN[p.t] || []).push(p); });
        let n = 0, top = 0; Object.keys(gN).forEach((t) => { const l = gN[t]; if (l.length < 6) return; const x = OH.grup(l); n += l.length; top += l.length * x.yay; });
        r.grup = n >= 12 ? { v: top / n, n } : { eksik: 'Okları hedefte yerine dokunarak girin' };
        // 2 seri farkı: aynı gün, aynı ok sayılı serilerin en iyisi − en kötüsü (ok başı saklanır, 3 okluk seri puanıyla yazılır)
        const S = OH.seriler(g, ad).filter((s) => ic(s.t)), gS = {}; S.forEach((s) => { const a = s.t + '|' + s.o.length; (gS[a] = gS[a] || []).push(ortalama(s.o)); });
        const f = Object.keys(gS).filter((a) => gS[a].length >= 4).map((a) => Math.max(...gS[a]) - Math.min(...gS[a]));
        r.seri = f.length ? { v: ortalama(f) * 3, n: f.length } : { eksik: 'Bir günde en az 4 seri gerekir' };
        // 3 kötü ok
        const O = [].concat(...S.map((s) => s.o)); r.kotu = O.length >= 18 ? { v: O.filter((x) => x <= 7).length / O.length * 100, n: O.length } : { eksik: 'En az 18 ok gerekir' };
        // 4 bekleme farkı: Atış Ölçer (yarışma arşivi + bu telefon)
        const ars = []; try { (JSON.parse(localStorage.getItem('dag_yz_arsiv') || '[]') || []).forEach((x) => { if (ic(x.tarih || '')) { const s = (x.sporcular || []).find((q) => q.k === g + '|' + ad); if (s) ars.push(s); } }); } catch (x) { }
        const sn = []; ars.forEach((s) => (s.tut || []).forEach((q) => { if (q[0] > 0) sn.push(q[0] / 1000); }));
        r.bekle = sn.length >= 6 ? { v: sapma(sn), n: sn.length } : { eksik: 'Yarışmada Atış Ölçer ile ölçün' };
        // 5 yarışma farkı: yarışma ok ort. − antrenman ok ort., 30 okta
        const ant = []; const al = (l, t) => (l || []).forEach((q) => { if (q && q.puan != null && !q.duello && !yarismaMi(q.kaynak) && ic(q.tarih || t)) ant.push(deger(q.puan)); });
        al(sp.detayliOklar, glBugun()); (sp.kartGecmisi || []).forEach((k) => al(k.detayliOklar, String(k.tarih || '').slice(0, 10)));
        const yO = ars.reduce((a, s) => a + (s.ok || 0), 0), yT = ars.reduce((a, s) => a + (s.toplam || 0), 0);
        r.yaris = ant.length >= 18 && yO >= 18 ? { v: (ortalama(ant) - yT / yO) * 30, n: yO } : { eksik: yO < 18 ? 'Bu dönemde yarışma yok' : 'Antrenman oku az' };
        return r;
    }
    const SAYI = [
        ['grup', 'Grup genişliği', (v) => v1(v) + ' halka', 1.8, 'Yakından, hedef kâğıdı olmadan tekrar'],
        ['seri', 'Seri farkı', (v) => Math.round(v) + ' puan', 6, 'Her okta aynı yedi adım'],
        ['kotu', 'Kötü ok (7 ve altı)', (v) => '%' + Math.round(v), 25, 'Bozuk atışta yayı indirip baştan başlamak'],
        ['bekle', 'Bekleme farkı', (v) => v1(v) + ' sn', 0.8, 'Tam çekişte bekleme ve kuvvet'],
        ['yaris', 'Yarışma farkı (30 ok)', (v) => (v > 0 ? '−' : '+') + Math.abs(Math.round(v)) + ' puan', 9, 'Daha çok prova ve eleme']];
    function enZayif(b) { let z = null, m = 1; SAYI.forEach((s) => { const x = b[s[0]]; if (x.v != null && x.v / s[3] > m) { m = x.v / s[3]; z = s[0]; } }); return z; } // yalnız sınırı aşan varsa

    // ---------------- ekran
    function planHTML() {
        const p = glPerfPlan();
        if (!p || T.menu) {
            const g = p ? p.gun : 3, ok = p ? p.ok : 140;
            return `<div class="pt-gun kur"><small>12 haftalık program</small><h3>${p ? 'Program ayarı' : 'Programı başlatın'}</h3><p>Her hafta kaç ok atılacağını ve hangi dersin yapılacağını ekran söyler.</p>
                <label>Haftada kaç ders?<select id="pt-gun">${[2, 3].map((x) => `<option value="${x}"${x === g ? ' selected' : ''}>${x} ders</option>`).join('')}</select></label>
                <label>İlk hafta kaç ok?<input id="pt-ok" type="number" min="30" max="1500" step="10" value="${ok}"></label>
                <label>Başlangıç<select id="pt-bas">${p ? `<option value="${p.bas}">Aynı kalsın</option>` : ''}<option value="${bsIsoTarih(glHaftaBas(0))}">Bu hafta</option><option value="${bsIsoTarih(glHaftaBas(-1))}">Gelecek hafta</option></select></label>
                <button type="button" onclick="ptPlanYaz()">${p ? 'Kaydet' : 'Programı başlat'}</button>${p ? '<button type="button" class="ikinci" onclick="ptMenu(false)">Vazgeç</button>' : ''}</div>`;
        }
        if (p.hafta < 1) return `<div class="pt-gun"><small>12 haftalık program</small><h3>${glTarihYaz(p.bas)} günü başlıyor</h3><p>Haftada ${p.gun} ders, ilk hafta ${p.ok} ok.</p><button type="button" class="ikinci" onclick="ptMenu(true)">Ayarı değiştir</button></div>`;
        if (p.hafta > 12) return `<div class="pt-gun"><small>12 haftalık program</small><h3>Program bitti</h3><p>Yeni program için ilk haftanın ok sayısını sporcuların şimdiki yüküne göre seçin.</p><button type="button" onclick="ptMenu(true)">Yeni program</button></div>`;
        const h = T.hafta || p.hafta, D = dersler(h, p.gun), bitti = D.map((_, i) => { const b = kmKalici.al('perfders', p.bas + '|' + h + '|' + i); return !!(b && b.v); });
        let i = bitti.indexOf(false); const hepsi = i < 0; if (hepsi) i = D.length - 1; const d = D[i];
        return `<div class="pt-gun"><small>${h}. hafta, ${EVRE(h)}${h !== p.hafta ? ' (bu hafta ' + p.hafta + '.)' : ''}</small><h3>${hepsi ? 'Bu haftanın dersleri bitti' : (i + 1) + '. ders: ' + e(d[0])}</h3>
                ${hepsi ? '' : `<ul>${d[1].map((x) => '<li>' + e(x) + '</li>').join('')}</ul><button type="button" onclick="kmAracSec('${d[2]}')">Derse başla: ${ARAC[d[2]]}</button>`}
                <div class="pt-dersler">${D.map((x, j) => `<button type="button" aria-pressed="${bitti[j]}" onclick="ptDers(${h},${j})">${bitti[j] ? '✓ ' : ''}${e(x[0])}</button>`).join('')}</div><small>Dersi bitirince adına dokunun, işaretlenir.</small></div>
            <div class="pt-ev" role="group" aria-label="Haftalar">${GL_PERF_PLAN_ORAN.map((o, j) => `<button type="button" class="${j + 1 === h ? 'sec' : j + 1 < p.hafta ? 'gecti' : ''}" onclick="ptHafta(${j + 1})" aria-label="${j + 1}. hafta, ${glPerfOk(j + 1)} ok" title="${j + 1}. hafta · ${EVRE(j + 1)} · ${glPerfOk(j + 1)} ok"><i style="height:${Math.round(o / 1.96 * 86)}px"></i><span>${j + 1}</span></button>`).join('')}</div>
            <div class="pt-alt"><span>${h}. haftanın hedefi <b>${glPerfOk(h)} ok</b></span><button type="button" onclick="ptMenu(true)">Programı ayarla</button></div>`;
    }
    function kisiHTML(k) {
        const y = glYuk(k), kk = glJs(k.g + '|' + k.ad), acik = T.ac === k.g + '|' + k.ad;
        let h = `<button type="button" class="pt-kisi" aria-expanded="${acik}" onclick="ptAc('${kk}')"><span>${e(k.ad)}</span><small>${y.top} / ${y.hedef} ok</small></button>`;
        if (!acik) return h;
        const b = besSayi(k.g, k.ad, gunOnce(27), gunOnce(-1)), o = besSayi(k.g, k.ad, gunOnce(55), gunOnce(27)), z = enZayif(b), zs = SAYI.find((s) => s[0] === z);
        const t = glSporcuTestleri(k.g, k.ad).pop(), spt = glSpt(k.g, k.ad).pop(), od = kyDepoOku('teknik_odak')[k.g + '|' + k.ad], gunler = y.gunler.filter(Boolean).length;
        const iz = (s) => { const a = b[s[0]].v, c = o[s[0]].v; if (a == null || c == null || s[2](a) === s[2](c)) return ''; return `<em class="${a < c ? 'iyi' : 'kotu'}">önceki 4 hafta ${s[2](c)}</em>`; };
        return h + `<div class="pt-detay"><div class="pt-bes">${SAYI.map((s) => { const x = b[s[0]]; return `<div class="${s[0] === z ? 'zayif' : ''}"><small>${s[1]}</small>${x.v != null ? `<b>${s[2](x.v)}</b>${iz(s)}` : `<b class="yok">Ölçülmedi</b><em>${x.eksik}</em>`}</div>`; }).join('')}</div>
            ${zs ? `<p><b>Bu hafta çalışılacak:</b> ${zs[4]}</p>` : ''}
            <p class="pt-ek">Bu hafta ${gunler} gün attı${t ? ' · Seviye testi ' + glOrt(t).toFixed(2).replace('.', ',') : ''}${spt ? ' · SPT ' + String(spt.sn).replace('.', ',') + ' sn' : ''}${od && od.hata && !od.sil ? ' · Odak: ' + e(od.cumle || od.hataAd) : ''}</p>
            <button type="button" class="gl-btn" onclick="ptCikar('${kk}')">Takımdan çıkar</button></div>`;
    }
    function ciz() {
        const el = document.getElementById('km-icerik'); if (!el || _kmAktifSekme !== 'performans') return;
        glCss(); css();
        const L = glPerfUyeler(), q = (_gl.perfAra || '').toLocaleLowerCase('tr-TR'); let aday = [];
        if (_gl.perfSec) { GL_GRUPLAR.forEach((g) => Object.keys(turnuvaDB[g] || {}).forEach((ad) => { const sp = turnuvaDB[g][ad]; if (sp && !sp.pasif && (!q || ad.toLocaleLowerCase('tr-TR').includes(q))) aday.push({ g, ad }); })); aday.sort((a, b) => glPerfMi(b.g, b.ad) - glPerfMi(a.g, a.ad) || a.ad.localeCompare(b.ad, 'tr')); }
        el.innerHTML = `<div class="gl pt"><div class="pt-iki"><div>${planHTML()}</div><div>
            <div class="pt-bas"><h3>Takım <span>${L.length} sporcu</span></h3><button type="button" class="gl-btn${_gl.perfSec ? ' birincil' : ''}" onclick="_gl.perfSec=!_gl.perfSec; kmPerformansCiz()">${_gl.perfSec ? 'Bitti' : 'Sporcu ekle / çıkar'}</button></div>
            ${_gl.perfSec ? `<div class="gl-kart"><input class="gl-ara" type="search" placeholder="Sporcu ara" value="${e(_gl.perfAra || '')}" oninput="ptAra(this)" aria-label="Sporcu ara"><div class="gl-perf-sec">${aday.slice(0, 60).map((k) => `<button class="${glPerfMi(k.g, k.ad) ? 'aktif' : ''}" onclick="glPerfDegis('${glJs(k.g + '|' + k.ad)}')" aria-pressed="${glPerfMi(k.g, k.ad)}">${glPerfMi(k.g, k.ad) ? '✓ ' : ''}${e(k.ad)} <small>${GL_GRUP_AD[k.g] || k.g}</small></button>`).join('') || 'Bu adla sporcu yok.'}</div>${aday.length > 60 ? '<small>İlk 60 sporcu görünüyor, aradığınız yoksa adını yazın.</small>' : ''}</div>` : ''}
            ${L.map(kisiHTML).join('') || '<div class="gl-bos">Takım boş. “Sporcu ekle / çıkar” ile başlayın.</div>'}
            ${glPerfPlan() ? '' : `<label class="gl-hedef-ayar pt-hedef">Haftalık ok hedefi <input type="number" min="50" max="5000" step="50" value="${glPerfHedef()}" onchange="glHedefYaz('performans', this.value); kmPerformansCiz()"></label>`}
            ${L.length ? '<div class="gl-butonlar pt-rapor"><button class="gl-btn" onclick="glPerfRaporKopyala()">Haftalık raporu kopyala</button><button class="gl-btn" onclick="glPerfRaporWa()">WhatsApp ile gönder</button></div>' : ''}
            </div></div></div>`;
    }
    function css() {
        if (document.getElementById('pt-css')) return; const s = document.createElement('style'); s.id = 'pt-css';
        s.textContent = [
            '.pt h3{margin:0;font-size:22px;line-height:1.2}.pt-iki{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,7fr);gap:18px;align-items:start}.pt-iki>div{display:flex;flex-direction:column;gap:10px;min-width:0}',
            '.pt-gun{background:#fc5b01;color:#141210;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:10px}.pt-gun small{font-size:14px;font-weight:700}.pt-gun h3{font-size:27px}.pt-gun p{margin:0;font-size:15px}.pt-gun ul{margin:0;padding-left:20px;font-size:16px;line-height:1.5;font-weight:600}',
            '.pt-gun button{min-height:48px;border:0;border-radius:10px;background:#141210;color:#fff;font:inherit;font-weight:800;font-size:16px;padding:8px 14px;cursor:pointer}.pt-gun button.ikinci{background:transparent;color:#141210;border:2px solid #141210}',
            '.pt-gun label{display:flex;justify-content:space-between;align-items:center;gap:10px;font-weight:700;font-size:15px}.pt-gun :is(select,input){min-height:44px;width:150px;border-radius:8px;border:0;padding:0 10px;font:inherit;font-size:16px;background:#fff;color:#141210}',
            '.pt-dersler{display:flex;flex-wrap:wrap;gap:6px}.pt-gun .pt-dersler button{min-height:44px;font-size:14px;background:transparent;color:#141210;border:2px solid #141210}.pt-gun .pt-dersler button[aria-pressed=true]{background:#141210;color:#fff}',
            '.pt-ev{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:4px;height:112px}.pt-ev button{border:0;background:none;padding:0;color:var(--text-muted);font:inherit;font-size:12px;display:flex;flex-direction:column;justify-content:flex-end;gap:4px;cursor:pointer}.pt-ev i{display:block;flex:none;border-radius:4px 4px 0 0;background:color-mix(in srgb,var(--text-main) 20%,transparent)}.pt-ev .gecti i{background:color-mix(in srgb,#fc5b01 45%,var(--bg-main))}.pt-ev .sec i{background:#fc5b01}.pt-ev .sec{color:var(--text-main);font-weight:800}',
            '.pt-alt,.pt-bas{display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;font-size:15px}.pt-alt button{min-height:44px;border:0;background:none;color:var(--text-main);text-decoration:underline;font:inherit;cursor:pointer}.pt-bas span{font-size:15px;font-weight:500;color:var(--text-muted)}',
            '.pt-kisi{display:flex;justify-content:space-between;align-items:center;gap:10px;width:100%;min-height:52px;padding:8px 14px;border-radius:10px;border:1px solid var(--border-color);background:color-mix(in srgb,var(--text-main) 5%,var(--bg-main));color:var(--text-main);font:inherit;font-size:16px;font-weight:700;text-align:left;cursor:pointer}.pt-kisi small{font-size:14px;font-weight:500;white-space:nowrap}.pt-kisi[aria-expanded=true]{background:#fc5b01;border-color:#fc5b01;color:#141210}',
            '.pt-detay{display:flex;flex-direction:column;gap:10px;margin-bottom:6px}.pt-detay p{margin:0;font-size:15px}.pt-detay .pt-ek{color:var(--text-muted);font-size:14px}.pt-detay .gl-btn{align-self:flex-start;min-height:44px}',
            '.pt-bes{display:grid;grid-template-columns:repeat(auto-fit,minmax(136px,1fr));gap:8px}.pt-bes>div{border-radius:10px;padding:12px;background:color-mix(in srgb,var(--text-main) 7%,var(--bg-main))}.pt-bes small{display:block;font-size:13px;color:var(--text-muted)}.pt-bes b{display:block;font-size:25px;line-height:1.25}.pt-bes b.yok{font-size:16px;font-weight:600}.pt-bes em{display:block;font-style:normal;font-size:13px;color:var(--text-muted)}.pt-bes .zayif{background:#8f1610;color:#fff}.pt-bes .zayif :is(small,em){color:#fff}',
            '.pt-hedef,.pt-rapor{margin-top:6px}.pt .gl-btn{min-height:44px;font-size:14px}.pt :is(button,select,input):focus-visible{outline:3px solid var(--text-main);outline-offset:2px}',
            '@media(max-width:820px){.pt-iki{grid-template-columns:minmax(0,1fr)}}'
        ].join(''); document.head.appendChild(s);
    }
    window.ptAc = (kk) => { const k = decodeURIComponent(kk); T.ac = T.ac === k ? null : k; ciz(); };
    window.ptHafta = (h) => { T.hafta = h === glPerfPlan().hafta ? null : h; ciz(); };
    window.ptMenu = (a) => { T.menu = a; ciz(); };
    window.ptDers = (h, i) => { const a = glPerfPlan().bas + '|' + h + '|' + i, b = kmKalici.al('perfders', a); kmKalici.yaz('perfders', { [a]: { v: b && b.v ? 0 : 1 } }); ciz(); };
    window.ptPlanYaz = () => {
        const al = (i) => document.getElementById(i).value, ok = Math.max(30, Math.min(1500, parseInt(al('pt-ok'), 10) || 140));
        kmKalici.yaz('perfplan', { plan: { bas: al('pt-bas'), gun: +al('pt-gun') === 2 ? 2 : 3, ok } }); T.menu = false; T.hafta = null; ciz(); showToast('Program kaydedildi', 'success');
    };
    window.ptAra = (i) => { _gl.perfAra = i.value; ciz(); const a = document.querySelector('.gl-ara'); if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length); } };
    window.ptCikar = (kk) => { const ad = glKey(kk).ad; onayIste(e(ad) + ' Performans Takımı\'ndan çıkarılsın mı?<br><small>Skorları ve kaydı silinmez.</small>', () => { T.ac = null; glPerfDegis(kk); }, 'Takımdan çıkar'); };
    window.kmPerformansCiz = ciz;
    window.ptTest = { dersler, besSayi, enZayif, gunOnce };
    let hazir = null;
    window.ptGiris = function () {
        const el = document.getElementById('km-icerik'); if (!hazir && el) el.innerHTML = '<div style="padding:30px;text-align:center;color:var(--text-muted)">Yükleniyor…</div>';
        hazir = hazir || Promise.all(['dagsk-km-gelisim.js', 'dagsk-km-kalici.js?v=1', 'dagsk-km-kocluk.js', 'dagsk-ok-haritasi.js?v=1'].map(dagskEkYukle)).then(() => {
            window.kmPerformansCiz = ciz; kmKalici.dinle(() => { if (!document.querySelector('#pt-ok, .gl-ara')) ciz(); });
            Promise.all(['performans_takimi', 'antrenman_hedef', 'seviye_testi', 'spt_kayit', 'skorsuz_ok', 'teknik_odak'].map((a) => kyDepoSenkron(a, () => kyDepoOku(a), false).catch(() => { }))).then(() => { if (!document.querySelector('#pt-ok, .gl-ara')) ciz(); });
        });
        hazir.then(ciz).catch((x) => { hazir = null; console.warn('performans takımı', x); if (el && _kmAktifSekme === 'performans') el.innerHTML = '<div style="padding:30px;text-align:center;color:var(--neon-red)">Performans Takımı açılamadı. Bağlantıyı kontrol edip tekrar deneyin.</div>'; });
    };
})();
