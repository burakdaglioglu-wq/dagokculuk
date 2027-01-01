/* ================================================================================================
   👥 ÜYE LİSTESİ — Milo v499 (2026-12-01). Kullanıcı (ekran görüntüsüyle): "buradaki görüntü çok kötü, sporcu mu değil mi
   anlaşılmıyor, numaralandır, detaylı bir tema olsun; diğerlerininki böyle mi?"
   Diğer uygulamalar (Jackrabbit öğrenci listesi, iClassPro öğrenciler, Glofox/TeamUp üyeler): numaralı/sütunlu tablo,
   her satırda fotoğraf ya da baş harf, yaş, sınıf/grup, veli + telefon, DURUM ROZETİ (aktif / dondurulmuş), son geliş;
   üstte durum süzgeci ve sayılar; tek tıkla profil. Burada ayrıca: grup süzgeci, sıralama, ara veriyor (yoklama dönemi),
   aidattan muaf, 14+ gündür gelmeyen uyarısı; telefonda numaralı kart.
   app.js'teki miloUyelerCiz'in yerine geçer (milo-araclar.js ve milo-uye-form.js sarmalayıcıları bunu sarar —
   arama kutusu #milo-icerik'in doğrudan çocuğu input.milo-input, form alanı #milo-uye-form-alani olarak kalmalı).
   ================================================================================================ */
const MUL = (function () { let v = {}; try { v = JSON.parse(localStorage.getItem('milo_uye_liste') || '{}'); } catch (e) {} return Object.assign({ durum: 'tumu', grup: '', sira: 'ad' }, v); })();
let _mulGelisYukleniyor = false, _mulEklenen = []; // v687: bu oturumda eklenenler ('grup|ad'), yenisi önde
const mulKatla = s => String(s || '').toLocaleLowerCase('tr').replace(/ı/g, 'i').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/\s+/g, ' ').trim();
function mulKaydet() { try { localStorage.setItem('milo_uye_liste', JSON.stringify({ durum: MUL.durum, grup: MUL.grup, sira: MUL.sira })); } catch (e) {} }
function mulAyar(k, v) { MUL[k] = v; mulKaydet(); miloUyelerCiz(); }
function mulSonGelis() {
    let s = {}; (miloAttendanceTum || []).forEach(a => { if (!a.geldi) return; let t = String(a.tarih).slice(0, 10); if (!s[a.ad] || t > s[a.ad]) s[a.ad] = t; });
    return s;
}
function mulGunFark(iso) { let a = new Date(iso + 'T12:00:00'), b = new Date(); b.setHours(12, 0, 0, 0); return Math.round((b - a) / 864e5); }
function mulBasHarf(ad) { return String(ad || '').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toLocaleUpperCase('tr-TR'); }
function mulDurum(u) {
    if (u.pasif) return { k: 'pasif', ad: 'Dondurulmuş', cls: 'pasif' };
    if (typeof mdnArada === 'function' && mdnArada(u)) return { k: 'ara', ad: 'Ara veriyor', cls: 'ara' };
    return { k: 'aktif', ad: 'Aktif sporcu', cls: 'aktif' };
}
function mulTel(t) { let d = String(t || '').replace(/\D/g, ''); if (d.length === 10) d = '0' + d; return d.length === 11 ? d.slice(0, 4) + ' ' + d.slice(4, 7) + ' ' + d.slice(7, 9) + ' ' + d.slice(9) : String(t || ''); }
function mulSonYazi(iso) {
    if (!iso) return { t: 'Hiç gelmedi', alt: '', cls: 'yok' };
    let g = mulGunFark(iso), t = g <= 0 ? 'Bugün' : g === 1 ? 'Dün' : g + ' gün önce';
    return { t: t, alt: iso.split('-').reverse().join('.'), cls: g >= 14 ? 'uzun' : g <= 7 ? 'yakin' : '' };
}

miloUyelerCiz = function () {
    mulCss();
    let alan = document.getElementById('milo-icerik'); if (!alan) return;
    if (!(miloAttendanceTum || []).length && !_mulGelisYukleniyor) { // son geliş sütunu için bir kez yoklama çek
        _mulGelisYukleniyor = true;
        miloApi('/attendance/auto').then(r => { miloAttendanceTum = r.attendance || []; if (miloAktifSekme === 'uyeler') miloUyelerCiz(); }).catch(() => {});
    }
    if (typeof mdnYukle === 'function' && !MDN.yuklendi) mdnYukle().then(() => { if (miloAktifSekme === 'uyeler') miloUyelerCiz(); });
    let q = mulKatla(miloUyeAramaFiltre);
    let son = mulSonGelis(), gruplar = [...new Set(miloUyeler.map(u => u.grup))].sort((a, b) => a.localeCompare(b, 'tr', { numeric: true }));
    if (MUL.grup && gruplar.indexOf(MUL.grup) === -1) MUL.grup = '';
    let say = { tumu: miloUyeler.length, aktif: 0, ara: 0, pasif: 0, muaf: 0 };
    miloUyeler.forEach(u => { say[mulDurum(u).k]++; if (u.aidatMuaf) say.muaf++; });
    let liste = miloUyeler.filter(u => (!q || mulKatla(u.ad).includes(q) || mulKatla(u.acilKisi).includes(q) || (u.acilTelefon || '').replace(/\D/g, '').includes(q.replace(/\D/g, '') || '§'))
        && (!MUL.grup || u.grup === MUL.grup) && (MUL.durum === 'tumu' || mulDurum(u).k === MUL.durum));
    let sira = { aktif: 0, ara: 1, pasif: 2 }, yasGun = u => u.dogumTarihi ? -new Date(u.dogumTarihi).getTime() : 1e15;
    liste.sort((a, b) => (sira[mulDurum(a).k] - sira[mulDurum(b).k])
        || (MUL.sira === 'grup' ? a.grup.localeCompare(b.grup, 'tr', { numeric: true }) : 0)
        || (MUL.sira === 'yas' ? yasGun(b) - yasGun(a) : 0)
        || (MUL.sira === 'son' ? String(son[b.ad] || '').localeCompare(String(son[a.ad] || '')) : 0)
        || a.ad.localeCompare(b.ad, 'tr'));
    let cip = (k, ad, n) => `<button class="mul-cip${MUL.durum === k ? ' secili' : ''} ${k}" onclick="mulAyar('durum','${k}')">${ad} <b>${n}</b></button>`;
    let onceki = null, no = 0;
    let satirYap = (u, tek) => {
        let d = mulDurum(u), ayrac = '';
        if (!tek && d.k !== onceki && MUL.durum === 'tumu' && onceki !== null) ayrac = `<div class="mul-ayrac">${d.k === 'pasif' ? '❄️ Dondurulmuş üyeler' : '⏸ Ara verenler'}</div>`;
        if (!tek) { onceki = d.k; no++; }
        let yas = u.dogumTarihi && typeof miloYasMetin === 'function' ? miloYasMetin(u.dogumTarihi) : '', s = mulSonYazi(son[u.ad]), g = miloJsEsc(u.grup), a = miloJsEsc(u.ad);
        let cins = u.cinsiyet === 'K' ? 'k' : u.cinsiyet === 'E' ? 'e' : '';
        return ayrac + `<div class="mul-sat ${d.cls}">
            <div class="mul-no">${tek ? '＋' : no}</div>
            <div class="mul-kim"><span class="mul-av ${cins}">${miloEsc(mulBasHarf(u.ad))}</span><div class="mul-ad-kap">
                <b class="yn-isim mul-ad" data-sporcu="${miloEsc(u.grup + '|' + u.ad)}">${miloEsc(u.ad)}</b>
                <small>${u.acilKisi ? '👤 ' + miloEsc(u.acilKisi) : '<i class="mul-eksik">veli yok</i>'}${u.acilTelefon ? ' · ' + miloEsc(mulTel(u.acilTelefon)) : ''}</small></div></div>
            <div class="mul-grup" data-yas="${miloEsc(yas)}"><span>${miloEsc(u.grup)}</span></div>
            <div class="mul-yas">${yas ? miloEsc(yas) : u.dogumTarihi ? '<i class="mul-eksik" title="Kayıtlı: ' + miloEsc(u.dogumTarihi) + '">⚠ doğum hatalı</i>' : '<i class="mul-eksik">doğum yok</i>'}</div>
            <div class="mul-son ${s.cls}"><b>${s.t}</b>${s.alt ? `<small>${s.alt}</small>` : ''}</div>
            <div class="mul-durum"><span class="mul-rozet ${d.cls}">${d.ad}</span>${u.aidatMuaf ? '<span class="mul-rozet muaf">🎗️ Muaf</span>' : ''}</div>
            <div class="mul-is">
                <button onclick="miloProfilAc('${g}','${a}')" class="ana">Profil</button>
                <button onclick="miloKartAc('${g}','${a}')">Kart</button>
                <button onclick="miloSporcuProgramAc('${g}','${a}')">Program</button>
                <button onclick="miloUyeFormAc('${g}','${a}')" aria-label="Düzenle">✏️</button>
                <button onclick="miloUyeSil('${g}','${a}')" class="sil" aria-label="Sil">🗑</button>
            </div></div>`;
    };
    let satirlar = liste.map(u => satirYap(u)).join(''), eklenen = q ? [] : _mulEklenen.map(k => miloUyeler.find(u => u.grup + '|' + u.ad === k)).filter(Boolean).slice(0, 5);
    let suzgec = MUL.grup || MUL.durum !== 'tumu';
    // v687: ararken sonuçlar, aramıyorken yeni eklenen üye arama kutusunun hemen altında
    let listeHTML = `<div class="mul-liste">
            <div class="mul-bas"><div>#</div><div>Sporcu · veli</div><div>Grup</div><div>Yaş</div><div>Son geliş</div><div>Durum</div><div></div></div>
            ${satirlar || `<div class="mul-bos">${miloUyeler.length ? (q ? '“' + miloEsc(miloUyeAramaFiltre.trim()) + '” için sonuç yok.' : 'Bu süzgeçte üye yok.') + (q && suzgec ? '<br><button class="milo-toggle" style="margin-top:10px" onclick="MUL.grup=\'\'; mulAyar(\'durum\',\'tumu\')">Süzgeci kaldır, herkeste ara</button>' : '') : 'Henüz üye yok.'}</div>`}
        </div>
        <div class="mul-alt">${liste.length} / ${miloUyeler.length} üye gösteriliyor</div>`;
    alan.innerHTML = `<input class="milo-input mul-ara" placeholder="🔍 Sporcu, veli ya da telefon ara…" value="${miloEsc(miloUyeAramaFiltre)}" oninput="miloUyeAramaFiltre=this.value; miloUyelerCiz();">
        ${q ? '<div id="mul-sonuc" style="margin-bottom:16px">' + listeHTML + '</div>' : eklenen.length ? '<div id="mul-yeni" style="margin-bottom:12px"><div class="mul-ayrac" style="display:flex;justify-content:space-between;align-items:center">Yeni eklenen<button class="milo-toggle" onclick="_mulEklenen=[]; miloUyelerCiz()">Gizle</button></div><div class="mul-liste">' + eklenen.map(u => satirYap(u, true)).join('') + '</div></div>' : ''}
        <button class="milo-btn-full" style="margin-bottom:10px;" onclick="miloUyeFormAc()">➕ Yeni Üye Ekle</button>
        <div id="milo-uye-form-alani"></div>
        <div class="mul-ust">
            <div class="mul-ozet"><div><b>${say.aktif}</b><small>aktif sporcu</small></div><div><b>${say.pasif}</b><small>dondurulmuş</small></div>${say.ara ? `<div><b>${say.ara}</b><small>ara veriyor</small></div>` : ''}<div><b>${gruplar.length}</b><small>grup</small></div>${say.muaf ? `<div><b>${say.muaf}</b><small>aidattan muaf</small></div>` : ''}</div>
            <div class="mul-suz">${cip('tumu', 'Tümü', say.tumu)}${cip('aktif', 'Aktif', say.aktif)}${say.ara ? cip('ara', 'Ara veriyor', say.ara) : ''}${cip('pasif', 'Dondurulmuş', say.pasif)}
                <select onchange="mulAyar('grup', this.value)" aria-label="Grup"><option value="">Bütün gruplar</option>${gruplar.map(x => `<option value="${miloEsc(x)}"${x === MUL.grup ? ' selected' : ''}>${miloEsc(x)}</option>`).join('')}</select>
                <select onchange="mulAyar('sira', this.value)" aria-label="Sıralama">${[['ad', 'Ada göre'], ['grup', 'Gruba göre'], ['yas', 'Yaşa göre (küçükten)'], ['son', 'Son gelişe göre']].map(o => `<option value="${o[0]}"${o[0] === MUL.sira ? ' selected' : ''}>${o[1]}</option>`).join('')}</select></div>
        </div>
        ${q ? '' : listeHTML}
        <datalist id="milo-grup-list">${gruplar.map(x => `<option value="${miloEsc(x)}">`).join('')}</datalist>`;
};
function mulCss() {
    if (document.getElementById('mul-css')) return;
    let s = document.createElement('style'); s.id = 'mul-css';
    s.textContent = `
.mul-ust{display:grid;gap:10px;margin:4px 0 12px}
.mul-ozet{display:flex;gap:8px;flex-wrap:wrap}.mul-ozet>div{flex:1;min-width:92px;background:var(--milo-card);border:1px solid var(--milo-line);border-radius:14px;padding:10px 14px}
.mul-ozet b{display:block;font-size:24px;font-weight:900;color:var(--milo-ink);font-variant-numeric:tabular-nums;line-height:1.1}.mul-ozet small{font-size:11.5px;color:var(--milo-ink-dim);font-weight:700}
.mul-ozet>div:first-child b{color:var(--milo-teal)}
.mul-suz{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.mul-cip{min-height:38px;padding:0 14px;border-radius:999px;border:1px solid var(--milo-line);background:var(--milo-card);color:var(--milo-ink);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.mul-cip b{margin-left:4px;color:var(--milo-ink-dim)}.mul-cip.secili{background:var(--milo-teal);border-color:var(--milo-teal);color:#fff}.mul-cip.secili b{color:#fff}
.mul-suz select{min-height:38px;border-radius:12px;border:1px solid var(--milo-line);background:var(--milo-card);color:var(--milo-ink);font:inherit;font-size:13px;font-weight:600;padding:0 10px}
.mul-liste{background:var(--milo-card);border:1px solid var(--milo-line);border-radius:16px;overflow:hidden}
.mul-bas,.mul-sat{display:grid;grid-template-columns:44px minmax(220px,2.2fr) minmax(110px,1fr) minmax(90px,.8fr) minmax(100px,.9fr) minmax(120px,1fr) auto;gap:12px;align-items:center;padding:10px 14px}
.mul-bas{font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--milo-ink-dim);border-bottom:1px solid var(--milo-line);background:var(--milo-card-raised)}
.mul-sat{border-bottom:1px solid var(--milo-line);min-height:64px}.mul-sat:last-child{border-bottom:0}.mul-sat:hover{background:var(--milo-card-raised)}
.mul-sat.pasif{opacity:.62}.mul-sat.pasif .mul-av{filter:grayscale(1)}
.mul-no{width:32px;height:32px;border-radius:10px;background:var(--milo-card-raised);border:1px solid var(--milo-line);display:flex;align-items:center;justify-content:center;font-weight:900;font-size:13px;color:var(--milo-ink-dim);font-variant-numeric:tabular-nums}
.mul-kim{display:flex;gap:10px;align-items:center;min-width:0}.mul-ad-kap{display:grid;gap:2px;min-width:0}
.mul-av{flex:none;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:14px;color:#fff;background:#64748b}
.mul-av.k{background:linear-gradient(135deg,#EC4899,#F472B6)}.mul-av.e{background:linear-gradient(135deg,#2563EB,#38BDF8)}
.mul-ad{font-size:14.5px;font-weight:800;color:var(--milo-ink);cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none!important;border:0!important}
.mul-ad-kap small{font-size:12px;color:var(--milo-ink-dim);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mul-eksik{font-style:normal;color:var(--milo-sun);font-weight:700;font-size:11.5px}
.mul-grup span{display:inline-block;padding:4px 10px;border-radius:8px;background:color-mix(in srgb,var(--milo-teal) 16%,transparent);color:var(--milo-ink);font-size:12px;font-weight:800;white-space:nowrap}
.mul-yas{font-size:13px;font-weight:700;color:var(--milo-ink)}
.mul-son b{display:block;font-size:13px;font-weight:800;color:var(--milo-ink)}.mul-son small{font-size:11px;color:var(--milo-ink-dim)}
.mul-son.yakin b{color:#22c55e}.mul-son.uzun b{color:var(--milo-coral,#FF6B5E)}.mul-son.yok b{color:var(--milo-ink-dim);font-weight:700}
.mul-durum{display:flex;gap:4px;flex-wrap:wrap}
.mul-rozet{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;font-size:11.5px;font-weight:800;white-space:nowrap}
.mul-rozet.aktif{background:rgba(34,197,94,.15);color:#22c55e}.mul-rozet.aktif::before{content:'';width:7px;height:7px;border-radius:50%;background:#22c55e}
.mul-rozet.pasif{background:rgba(148,163,184,.16);color:#94a3b8}.mul-rozet.pasif::before{content:'❄';font-size:10px}
.mul-rozet.ara{background:rgba(139,92,246,.18);color:#a78bfa}.mul-rozet.muaf{background:rgba(139,92,246,.14);color:#c4b5fd}
.mul-is{display:flex;gap:6px;justify-content:flex-end}
.mul-is button{min-height:34px;padding:0 10px;border-radius:9px;border:1px solid var(--milo-line);background:var(--milo-card-raised);color:var(--milo-ink);font:inherit;font-size:12px;font-weight:800;cursor:pointer;white-space:nowrap}
.mul-is button.ana{background:var(--milo-teal);border-color:var(--milo-teal);color:#fff}.mul-is button.sil{color:var(--milo-coral,#FF6B5E)}
.mul-ayrac{padding:8px 14px;font-size:12px;font-weight:800;color:var(--milo-ink-dim);background:var(--milo-card-raised);border-bottom:1px solid var(--milo-line);letter-spacing:.03em}
.mul-bos{padding:22px;text-align:center;color:var(--milo-ink-dim);font-weight:600}.mul-alt{font-size:12px;color:var(--milo-ink-dim);margin:8px 2px}
@media (max-width:1100px){.mul-bas{display:none}
 .mul-sat{grid-template-columns:36px 1fr auto;grid-template-areas:"no kim durum" "no grup son" "no is is";gap:6px 10px;padding:12px}
 .mul-no{grid-area:no;align-self:start}.mul-kim{grid-area:kim}.mul-durum{grid-area:durum;justify-content:flex-end}
 .mul-grup{grid-area:grup;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.mul-yas{display:none}.mul-son{grid-area:son;text-align:right}
 .mul-is{grid-area:is;justify-content:flex-start;flex-wrap:wrap}.mul-is button{flex:1;min-height:38px}.mul-is button[aria-label]{flex:none;min-width:44px}
 .mul-grup::after{content:attr(data-yas);font-size:12px;font-weight:700;color:var(--milo-ink-dim)}}
@media (max-width:420px){.mul-sat{grid-template-columns:30px 1fr;grid-template-areas:"no kim" "no durum" "no grup" "no son" "no is"}.mul-durum{justify-content:flex-start}.mul-son{text-align:left}.mul-son b,.mul-son small{display:inline;margin-right:6px}}
`;
    document.head.appendChild(s);
}
