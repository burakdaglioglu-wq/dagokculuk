/* ================================================================================================
   💪 ÖZEL DERS — YENİ ARAYÜZ (v632, 2026-12-24; kullanıcı: "özel ders arayüzünü tamamıyla değiştirmeliyiz" → taslaklardan C, "Sporcu kartı")
   • Liste sayfası yok: sekme doğrudan bir öğrencinin kartıyla açılır (önce bugün dersi olan, sonra ilgilenilmesi gereken). Birden çok
     öğrenci varsa üstte şerit. Bölümler: Kart · Bugün · Program · Ölçüm · Bilgiler (_ozaB). Eski paneller bölümlerin içinde yaşar.
   • Ders saati artık gün gün seçilir; kayıt yine 'saatler' metni ("Pazartesi 16.30 · Çarşamba 17.00"). ozaSaatler kısaltmaları da okur
     ("Pzt 16.30") — eskiden yalnız tam gün adı tanınıyordu, yoklama o günü kaçırıyordu.
   • Kalıcı sakatlık: ogr.sakat ('diz,bel') + ogr.sakatNot. ozpAna o bölgeyi yoran hareketi programa koymaz, ders başında seçili gelir.
   Veri yine meta 'ozel_ders'. Hesap ve kayıt: dagsk-ozel-ders.js (ozd*), dagsk-ozel-program.js (ozp*), dagsk-kronometre.js (kro*).
   ================================================================================================ */
const OZA_BOLUM = [['kart', 'Kart'], ['bugun', 'Bugün'], ['program', 'Program'], ['olcum', 'Ölçüm'], ['bilgi', 'Bilgiler']];
const OZA_GUN = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const OZA_KISA = { pzt: 1, pts: 1, ptesi: 1, sal: 2, 'çar': 3, 'çrş': 3, per: 4, 'prş': 4, cum: 5, cmt: 6, cts: 6, ctesi: 6, paz: 0, pzr: 0 };
let _ozaB = 'kart';

function ozaKe(k) { return ozdEsc(k).replace(/'/g, "\\'"); }
function ozaIk(n) {
    const y = { play: '<path d="M7 4l13 8-13 8z" fill="currentColor"/>', arti: '<path d="M12 5v14M5 12h14"/>', tik: '<path d="M5 12l5 5 9-10"/>', msg: '<path d="M4 5h16v11H9l-5 4z"/>', uyari: '<path d="M12 4l9 16H3zM12 10v4M12 17v.5"/>' }[n];
    return `<svg class="oza-ik" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${y}</svg>`;
}
/* ---------------- ders günleri ---------------- */
// "Pzt 16.30 · Çarşamba 17:00" → [{g:1,s:'16.30'},{g:3,s:'17.00'}]
function ozaSaatler(m) {
    const l = [], re = /([a-zçğıöşü]+)|(\d{1,2})[.:](\d{2})/g, s = String(m || '').toLocaleLowerCase('tr-TR').replace(/([pc])\.\s?tesi/g, '$1tesi'); let x, bek = [];
    while ((x = re.exec(s))) {
        if (x[1]) { const i = OZA_GUN.findIndex((g) => g.toLocaleLowerCase('tr-TR') === x[1]), g = i >= 0 ? i : OZA_KISA[x[1]]; if (g == null) continue; if (bek.length && bek[0].s) bek = []; const y = { g, s: '' }; l.push(y); bek.push(y); }
        else if (+x[2] < 24 && +x[3] < 60) { const sa = x[2].padStart(2, '0') + '.' + x[3]; bek.forEach((y) => { y.s = sa; }); }
    }
    return l.filter((a, i) => l.findIndex((b) => b.g === a.g) === i);
}
function ozaSaatYaz(k, l) { ozdAlanKaydet(k, 'saatler', l.sort((a, b) => (a.g || 7) - (b.g || 7)).map((x) => OZA_GUN[x.g] + (x.s ? ' ' + x.s : '')).join(' · ')); ozdCiz(); }
function ozaGunDegis(k, g) { const l = ozaSaatler((ozdOgr(k) || {}).saatler), i = l.findIndex((x) => x.g === g); if (i >= 0) l.splice(i, 1); else l.push({ g, s: (l[0] && l[0].s) || '17.00' }); ozaSaatYaz(k, l); }
function ozaSaatDegis(k, g, v) { const l = ozaSaatler((ozdOgr(k) || {}).saatler), x = l.find((y) => y.g === g); if (x) { x.s = String(v || '').replace(':', '.'); ozaSaatYaz(k, l); } }
// sıradaki ders: bugünkü bitmediyse / işaretlenmediyse bugün, yoksa sonraki ders günü
function ozaSiradaki(k) {
    const l = ozaSaatler((ozdOgr(k) || {}).saatler), b = ozdBugun(); if (!l.length) return null;
    for (let i = 0; i < 8; i++) {
        const t = ozdTarihEkle(b, i), x = l.find((y) => y.g === new Date(t + 'T12:00:00').getDay()); if (!x) continue;
        if (!i) { const d = ozdDers(k), y = ozdYokDurum(k, t); if ((d && d.akis && d.akis.bitti) || (y.durum && !y.oto && y.durum !== 'geldi')) continue; }
        return { tarih: t, s: x.s, gun: i, yazi: (i === 0 ? 'bugün' : i === 1 ? 'yarın' : i === 7 ? 'haftaya ' + OZA_GUN[x.g].toLocaleLowerCase('tr-TR') : OZA_GUN[x.g].toLocaleLowerCase('tr-TR')) + (x.s ? ' ' + x.s : '') };
    }
    return null;
}
/* ---------------- sakatlık ---------------- */
function ozaSakat(k) { return String((ozdOgr(k) || {}).sakat || '').split(',').filter((b) => typeof OZP_BOLGE !== 'undefined' && OZP_BOLGE[b]); }
function ozaSakatDegis(k, b) { const l = ozaSakat(k), i = l.indexOf(b); if (i >= 0) l.splice(i, 1); else l.push(b); ozdAlanKaydet(k, 'sakat', l.join(',')); ozdCiz(); }
/* ---------------- ilgilenilmesi gerekenler ---------------- */
function ozaDikkat(k) {
    const o = ozdOgr(k) || {}, l = [], p = ozdPaket(k), g = Object.entries(ozdYokGunler(k, '0000-00-00', ozdBugun())).filter((x) => x[1].durum === 'geldi' || x[1].durum === 'telafi').map((x) => x[0]).sort().pop();
    if (p && p.kalan <= 1) l.push(p.kalan === 1 ? 'Pakette 1 ders kaldı' : p.kalan === 0 ? 'Paket bitti' : 'Paket ' + -p.kalan + ' ders aşıldı');
    if (g && g < ozdTarihEkle(ozdBugun(), -14)) l.push('2 haftadan uzun süredir gelmedi');
    if (ozaSakat(k).length || o.sakatNot) l.push('Sakatlık: ' + [ozaSakat(k).map((b) => OZP_BOLGE[b]).join(', '), o.sakatNot].filter(Boolean).join('. '));
    return l;
}
function ozaSirali() {
    const t = ozdBugun(), n = (o) => { const k = o.g + '|' + o.ad; return ozdGunDersVar(o, t) ? 0 : ozaDikkat(k).length ? 1 : 2; };
    return ozdOgrenciler().map((o) => [n(o), o]).sort((a, b) => a[0] - b[0] || a[1].ad.localeCompare(b[1].ad, 'tr')).map((x) => x[1]);
}
/* ---------------- iskelet ---------------- */
function ozaBolum(b) { _ozaB = b; _ozdYoklama = false; ozdCiz(); const e = document.getElementById('icerik-ozelders'); if (e) e.scrollTop = 0; }
function ozaSayfaHTML() {
    ozaCss(); const l = ozaSirali(), t = ozdBugun(), bek = l.filter((o) => ozdGunDersVar(o, t) && !ozdYokDurum(o.g + '|' + o.ad, t).durum).length;
    if (!_ozdSecili && l.length) _ozdSecili = l[0].g + '|' + l[0].ad;
    const k = _ozdSecili, sekme = k ? `<nav class="oza-sekme" aria-label="Öğrenci bölümleri">${OZA_BOLUM.map((b) => `<button class="${b[0] === _ozaB ? 'aktif' : ''}" ${b[0] === _ozaB ? 'aria-current="page"' : ''} onclick="ozaBolum('${b[0]}')">${b[1]}</button>`).join('')}</nav>` : '', tek = l.length < 2 && !_ozdYoklama;
    const ust = `<header class="oza-ust"><strong>Özel ders ${typeof yeniRozet === 'function' ? yeniRozet('2027-01-24') : ''}</strong>${tek ? sekme : ''}<div class="ozd-bas-btn"><button class="oza-btn" onclick="ozdYoklamaAc()">${ozaIk('tik')}Yoklama${bek ? `<b class="oza-say" title="Bugün işaretlenmemiş ders">${bek}</b>` : ''}</button><button class="oza-btn" onclick="ozdOgrenciEkleAc()">${ozaIk('arti')}Öğrenci ekle</button></div></header><div id="ozd-ekle"></div>`;
    if (_ozdYoklama) return ust + ozdYoklamaHTML();
    if (!k) return ust + '<div class="ozd-bos">Henüz özel ders öğrencisi yok.<br>“Öğrenci ekle” ile sporculardan birini seç.</div>';
    const serit = l.length < 2 ? '' : `<nav class="oza-serit" aria-label="Öğrenciler">${l.map((o) => { const q = o.g + '|' + o.ad, d = ozaDikkat(q)[0], s = ozaSiradaki(q); return `<button class="${q === k ? 'aktif' : ''}" ${q === k ? 'aria-current="true"' : ''} onclick="ozdAc('${ozaKe(q)}')"><b>${ozdEsc(ozaAd(o.ad))}</b><small class="${d ? 'dikkat' : ''}">${ozdEsc(d || (s ? s.yazi : 'ders günü seçilmedi'))}</small></button>`; }).join('')}</nav>`;
    const bas = _ozaB === 'kart' ? '' : `<h1 class="oza-ad kucuk">${ozdEsc(ozdIlkAd(ozdAyir(k)[1]))}</h1>`;
    return ust + serit + (bas || !tek ? `<div class="oza-orta">${bas}${tek ? '' : sekme}</div>` : '') + ({ kart: ozaKartHTML, bugun: ozaBugunHTML, program: (q) => ozpPanelHTML(q), olcum: (q) => kroPanelHTML(q) + ozdTestHTML(q) + ozdGelisimHTML(q), bilgi: ozaBilgiHTML }[_ozaB])(k);
}
// "AD SOYAD (ÖZEL DERS)" → "Ad Soyad"
function ozaAd(ad) { return String(ad || '').replace(/\([^)]*\)/g, ' ').trim().split(/\s+/).map((x) => x.charAt(0).toLocaleUpperCase('tr-TR') + x.slice(1).toLocaleLowerCase('tr-TR')).join(' ') || String(ad || ''); }
/* ---------------- kart ---------------- */
function ozaRadar(k) {
    const G = ozdGelisimVeri(k), X = Object.keys(OZD_KAT), sira = ['guc', 'cevik', 'denge', 'koord', 'esnek', 'dayan'].filter((x) => X.indexOf(x) >= 0), v = sira.map((x) => { const s = G.kat[x]; return s.length ? { son: s[s.length - 1].v, ilk: s[0].v, n: s.length } : null; });
    const pt = (i, r) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [(200 + Math.cos(a) * r).toFixed(1), (158 + Math.sin(a) * r).toFixed(1)]; }, dolu = v.filter(Boolean).length, cok = (f) => v.map((q, i) => q ? pt(i, Math.max(4, f(q) * 11)).join() : null).filter(Boolean).join(' '), eski = dolu >= 3 && v.some((q) => q && q.n > 1);
    return `<svg class="oza-radar" viewBox="0 0 400 320" role="img" aria-label="Altı alanda gelişim, 10 üzerinden: ${sira.map((x, i) => OZD_KAT[x].ad + ' ' + (v[i] ? ozdSayi(v[i].son) : 'henüz yok')).join(', ')}">
      ${[37, 73, 110].map((r) => `<polygon class="ag" points="${sira.map((_, i) => pt(i, r).join()).join(' ')}"/>`).join('')}
      ${eski ? `<polygon class="ilk" points="${cok((q) => q.ilk)}"/>` : ''}${dolu >= 3 ? `<polygon class="son" points="${cok((q) => q.son)}"/>` : ''}${v.map((q, i) => { if (!q) return ''; const c = pt(i, Math.max(4, q.son * 11)); return `<circle cx="${c[0]}" cy="${c[1]}" r="4.5"/>`; }).join('')}
      ${sira.map((x, i) => { const c = pt(i, 126), yan = i === 0 || i === 3 ? 'middle' : i < 3 ? 'start' : 'end', y = +c[1] + (i === 0 ? -14 : i === 3 ? 6 : -4); return `<text x="${c[0]}" y="${y}" text-anchor="${yan}">${OZD_KAT[x].ad}</text><text class="s${v[i] ? '' : ' yok'}" x="${c[0]}" y="${y + 17}" text-anchor="${yan}">${v[i] ? ozdSayi(v[i].son) : 'henüz yok'}</text>`; }).join('')}</svg>
      <p class="oza-not orta">${!dolu ? 'İlk dersin kayıtlarıyla dolmaya başlar.' : eski ? 'Turuncu bugünkü durumu, kesik çizgi ilk dersi.' : 'Derslerdeki ortalaması, 10 üzerinden.'}</p>`;
}
function ozaSeviyeHTML(k) {
    const p = ozpPlan(k); if (!p) return ''; const s = ozpSeviye(k, p), y = OZP_SEVIYE[s + 1];
    return `<div class="oza-sv" role="img" aria-label="Seviye ${s + 1} / 5: ${OZP_SEVIYE[s].ad}">${OZP_SEVIYE.map((x, i) => `<div class="${i < s ? 'dolu' : i === s ? 'simdi' : ''}"><i style="height:${26 + i * 15}px"></i><span>${x.ad}</span></div>`).join('')}</div><p class="oza-sonra">${y ? `<b>${y.ad} seviyesi için:</b> ${y.olcu.replace(/ · /g, ', ')}` : 'En üst seviyede.'}</p>`;
}
// en çok ölçülen üç testin rekoru + ilk ölçüme göre fark
function ozaRekorlar(k) {
    return OZD_TESTLER.map((t) => { const g = ozdTestGecmis(k, t.id); if (!g.length) return null; const v = g.map((x) => x.v), en = t.az ? Math.min(...v) : Math.max(...v); return { t, n: g.length, en, fark: Math.abs(en - g[0].v) }; }).filter(Boolean).sort((a, b) => b.n - a.n).slice(0, 3);
}
function ozaDersler(k) {
    const m = {}; ozdDersler(k).forEach((d) => { m[d.tarih] = { t: d.tarih, d }; }); Object.entries(ozdYokGunler(k, '0000-00-00', '9999-12-31')).forEach((x) => { (m[x[0]] = m[x[0]] || { t: x[0] }).y = x[1].durum; });
    return Object.values(m).filter((x) => x.y || (x.d && ((x.d.kayitlar || []).length || x.d.akis || x.t < ozdBugun()))).sort((a, b) => a.t < b.t ? 1 : -1);
}
function ozaDersSatir(k, x) {
    const d = x.d, n = d ? (d.kayitlar || []).length : 0, h = d ? (n ? Object.keys(ozdDersOzet(d).h) : d.hareketler || []) : [], ad = h.slice(0, 3).map((i) => ozdHareket(i).ad).join(', ') + (h.length > 3 ? ' +' + (h.length - 3) : ''), kisa = new Date(x.t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }), yk = x.y && x.y !== 'geldi' ? OZD_YOK[x.y].ad : '';
    return `<div class="oza-ders"><b class="t">${kisa}</b><span class="h">${ozdEsc(x.y === 'gelmedi' || x.y === 'iptal' ? yk : (yk ? yk + ': ' : '') + (ad || 'Geldi'))}</span><span class="n">${n ? n + ' kayıt' : 'kayıt yok'}</span>${n ? d.gonderildi ? `<button class="oza-link gitti" onclick="ozdVeliOnizle('${ozaKe(k)}','${x.t}')" title="Mesajı yeniden aç">Veliye gitti</button>` : `<button class="oza-link" onclick="ozdVeliOnizle('${ozaKe(k)}','${x.t}')">Veliye gönder</button>` : '<span></span>'}</div>`;
}
function ozaKartHTML(k) {
    const o = ozdOgr(k), p = ozpPlan(k), ke = ozaKe(k), yas = typeof kmSporcuYasi === 'function' ? kmSporcuYasi(o.g, o.ad) : null, s = ozaSiradaki(k), d = ozdDers(k), yarim = p && ozpYarim(k), bitti = d && d.akis && d.akis.bitti, pk = ozdPaket(k), dk = ozaDikkat(k), rek = ozaRekorlar(k), ds = ozaDersler(k), on = ozpOneriler(k);
    const H = (d && d.akis && d.akis.seans) || ozpSiradakiSeans(k), ana = p ? ozpAna(k, p, H) : [], hedef = p ? p.amac.map((a) => OZP_AMAC[a].ad.toLocaleLowerCase('tr-TR')).join(' + ') : o.hedef, say = (n, t) => n.toLocaleString('tr-TR', { minimumFractionDigits: t.ondalik || 0, maximumFractionDigits: t.ondalik || 0 });
    return `<div class="oza-kart"><div class="oza-sol"><h1 class="oza-ad">${ozdEsc(ozdIlkAd(o.ad))}</h1><p class="oza-alt">${ozdEsc([ozaAd(o.ad), yas ? yas + ' yaş' : '', hedef ? 'hedef: ' + hedef : ''].filter(Boolean).join(', '))}</p>${ozaRadar(k)}${ozaSeviyeHTML(k)}</div>
      <div class="oza-sag"><section class="oza-sira"><div><b>${bitti ? 'Bugünkü ders bitti' : yarim ? 'Ders yarım kaldı' : s ? 'Sıradaki ders ' + s.yazi : 'Ders günü seçilmedi'}</b><p>${[p ? H + ' dersi, ' + ana.length + ' hareket, yaklaşık ' + ozpDakika(ana) + ' dakika.' : 'Önce hedefini seç, 6 haftalık program hazırlansın.', pk && pk.kalan > 1 ? 'Pakette ' + pk.kalan + ' ders kaldı.' : '', bitti && s ? 'Sonraki ders ' + s.yazi + '.' : ''].filter(Boolean).join(' ')}${s ? '' : ` <button class="oza-link" onclick="ozaBolum('bilgi')">Gün seç</button>`}</p></div>
          ${p ? `<button class="ozp-basla oza-basla" onclick="ozpBaslat('${ke}')">${ozaIk('play')}${yarim ? 'Derse devam et' : bitti ? 'Tekrar aç' : 'Dersi başlat'}</button>` : `<button class="oza-basla" onclick="ozaBolum('program')">Program hazırla</button>`}</section>
        ${dk.length ? `<ul class="oza-dikkat">${dk.map((x) => `<li>${ozaIk('uyari')}${ozdEsc(x)}</li>`).join('')}</ul>` : ''}
        ${on.length ? `<button class="oza-oneri" onclick="ozaBolum('program')"><b>${on.length} hareket için basamak önerisi var</b><span>${ozdEsc(ozpOneriYazi(p, on[0]))}</span></button>` : ''}
        <section><div class="oza-h"><h2>Rekorları</h2><button class="oza-link" onclick="ozaBolum('olcum')">Ölçüm gir</button></div>${rek.length ? `<div class="oza-rek">${rek.map((r) => `<div><span>${ozdEsc(r.t.ad)}</span><p><b>${say(r.en, r.t)}</b> ${r.t.birim}</p><em>${r.fark > 1e-9 ? say(r.fark, r.t) + ' ' + r.t.birim + (r.t.az ? ' hızlandı' : ' arttı') : r.n > 1 ? 'ilk ölçümle aynı' : 'ilk ölçüm'}</em></div>`).join('')}</div>` : '<p class="oza-not">Henüz ölçüm yok. 20 m sprint, plank ya da uzun atlamayla başla.</p>'}</section>
        <section><div class="oza-h"><h2>Dersleri</h2>${ds.length > 4 ? `<button class="oza-link" onclick="ozdYoklamaAc()">Aylık çizelge</button>` : ''}</div>${ds.slice(0, 4).map((x) => ozaDersSatir(k, x)).join('') || '<p class="oza-not">Henüz ders yok.</p>'}</section></div></div>`;
}
/* ---------------- bugün: hareket puanı, oyun, not, veli ---------------- */
function ozaBugunHTML(k) {
    const d = ozdBugunDers(k), oz = ozdDersOzet(d), s = ozdSeciliHareket(k), ke = ozaKe(k), oyunda = ozdHareketModu() && ozdKonumKisi() === k;
    const satir = (id) => {
        const h = ozdHareket(id), kt = OZD_KAT[h.kat] || OZD_KAT.koord, p = [].concat(...(d.kayitlar || []).filter((r) => r.h === id).map((r) => r.p));
        const kg = h.kg ? `<select class="ozd-kg" title="Ağırlık" aria-label="${ozdEsc(h.ad)} ağırlığı" onclick="event.stopPropagation()" onchange="ozdKgSec('${ke}','${id}',this.value)"><option value="">kg seç</option>${[...new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 14, 16, 18, 20, 24, 28, 32].concat(ozdKg(d, id) || []))].sort((a, b) => a - b).map((n) => `<option value="${n}"${ozdKg(d, id) === n ? ' selected' : ''}>${n} kg</option>`).join('')}</select>` : '';
        return `<div class="ozd-hs${id === s ? ' aktif' : ''}" onclick="ozdHareketSec('${ke}','${id}')"><span class="ozd-hs-ad">${ozdEsc(h.ad)}<small>${kt.ad}</small></span>${kg}<span class="ozd-hs-p">${p.map((v) => `<i class="${ozdDeger(v) >= 9 ? 'iyi' : ozdDeger(v) <= 4 ? 'zor' : ''}">${v}</i>`).join('') || '<em>puan yok</em>'}</span><b>${oz.h[id] != null ? ozdSayi(oz.h[id]) : ''}</b></div>`;
    };
    return `<div class="oza-iki"><section class="ozd-panel"><div class="ozd-p-bas"><h3>Bugünün dersi <small>${ozdTarihYazi(d.tarih)}</small></h3><button class="oza-btn" onclick="ozdOyunaGec('${ke}')">${oyunda ? 'Oyunlara dön' : 'Oyunla çalış (TV)'}</button></div>
        <p class="ozd-not">Hareketi seç, puanını ver. Oyunda verdiğin puanlar da buraya yazılır.</p>
        <div class="ozd-hl">${d.hareketler.map(satir).join('') || '<div class="ozd-bos-k">Hareket seçilmedi, aşağıdan ekle.</div>'}</div>
        ${s ? `<div class="ozd-pad"><span>${ozdEsc(ozdHareket(s).ad)}</span>${OZD_PUAN.map((v) => `<button onclick="ozdHizliPuan('${ke}','${v}')" title="${OZD_PUAN_AD[v]}" class="${v === 'X' ? 'x' : v === 'M' ? 'm' : ''}">${v}</button>`).join('')}<button class="geri" onclick="ozdSonPuanSil('${ke}')" title="Son puanı sil" aria-label="Son puanı sil">↶</button></div>` : ''}
        <details class="ozd-kutup"><summary>Hareket ekle / çıkar</summary>${ozdKutuphaneHTML(k, d)}</details></section>
      <section class="ozd-panel"><h3>Ders notu</h3><textarea class="ozd-input ozd-ta" aria-label="Ders notu" placeholder="Bugün neye dikkat ettik, nasıl hissetti…" onchange="ozdNotKaydet('${ke}',this.value)">${ozdEsc(d.not || '')}</textarea>
        <button class="oza-btn ana ozd-gonder" onclick="ozdVeliOnizle('${ke}')">${ozaIk('msg')}Veliye “Bugün ne yaptık?” gönder</button>${d.gonderildi ? '<p class="ozd-not">Bugünkü mesaj gönderildi.</p>' : ''}</section></div>`;
}
/* ---------------- bilgiler ---------------- */
function ozaBilgiHTML(k) {
    const o = ozdOgr(k), ke = ozaKe(k), l = ozaSaatler(o.saatler), sp = ozdSp(k), sk = ozaSakat(k);
    return `<div class="oza-iki sutun"><section class="ozd-panel"><h3>Ders günleri</h3><div class="oza-gun">${[1, 2, 3, 4, 5, 6, 0].map((g) => { const x = l.find((y) => y.g === g); return `<div class="${x ? 'aktif' : ''}"><button aria-pressed="${!!x}" onclick="ozaGunDegis('${ke}',${g})">${OZA_GUN[g]}</button>${x ? `<input type="time" aria-label="${OZA_GUN[g]} saati" value="${x.s.replace('.', ':')}" onchange="ozaSaatDegis('${ke}',${g},this.value)">` : ''}</div>`; }).join('')}</div>${o.saatler && !l.length ? `<p class="ozd-not">Eski not: ${ozdEsc(o.saatler)}. Günü yukarıdan seç.</p>` : ''}</section>
      <section class="ozd-panel"><h3>Sakatlık ve dikkat</h3><p class="ozd-not">Seçtiğin bölgeyi yoran hareketler programa girmez.</p><div class="oza-sec">${Object.keys(OZP_BOLGE).map((b) => `<button class="${sk.indexOf(b) >= 0 ? 'aktif' : ''}" aria-pressed="${sk.indexOf(b) >= 0}" onclick="ozaSakatDegis('${ke}','${b}')">${OZP_BOLGE[b]}</button>`).join('')}</div><label class="oza-alan">Not<input class="ozd-input" value="${ozdEsc(o.sakatNot || '')}" placeholder="ör. sol ayak bileği burkuldu, zıplama yok" onchange="ozdAlanKaydet('${ke}','sakatNot',this.value)"></label></section>
      <section class="ozd-panel"><h3>Paket</h3><div class="ozd-iki"><label>Kaç derslik<input class="ozd-input" type="number" min="0" max="99" inputmode="numeric" value="${ozdEsc(o.paket || '')}" placeholder="boşsa takip yok" onchange="ozdAlanKaydet('${ke}','paket',this.value);ozdCiz()"></label><label>Başlangıç<input class="ozd-input" type="date" value="${ozdEsc(o.paketBas || '')}" onchange="ozdAlanKaydet('${ke}','paketBas',this.value);ozdCiz()"></label></div>${ozdPaketHTML(k)}</section>
      <section class="ozd-panel"><h3>Hedef ve veli</h3><label class="oza-alan">Veliye yazılan hedef<input class="ozd-input" value="${ozdEsc(o.hedef || '')}" placeholder="ör. koordinasyon ve denge" onchange="ozdAlanKaydet('${ke}','hedef',this.value)"></label><p class="ozd-not">${sp && sp.acilTelefon ? 'Veli telefonu kayıtlı.' : 'Veli telefonu yok, mesajda kişiyi sen seçersin.'}</p><button class="oza-btn" onclick="ozdOgrenciCikar('${ke}')">Özel dersten çıkar</button></section></div>`;
}
/* ---------------- stil ---------------- */
function ozaCss() {
    if (document.getElementById('oza-css')) return; const st = document.createElement('style'); st.id = 'oza-css'; st.textContent = `
body:not(.light-theme) #icerik-ozelders,body:not(.light-theme) #ozd-modal{--bg-main:#0e0e10;--bg-panel:#18181b;--bg-dark:#0e0e10;--border-color:#2c2c31;--text-primary:#f5f5f6;--text-main:#f5f5f6;--text-muted:#a8a8b0;--accent-orange:#ff6a1a}
#icerik-ozelders{max-width:none;padding-left:0;padding-right:0;--iyi:#5bd68a;--dik:#ffc247;--ust:#1a0900;--sec:color-mix(in srgb,var(--accent-orange) 16%,transparent)}body.light-theme #icerik-ozelders{--iyi:#0f7a43;--dik:#8a5a00;--ust:#fff}
body:not(.light-theme) #icerik-ozelders{background:#0e0e10}body:not(.light-theme):has(#icerik-ozelders.aktif) #ust-bar{background:#0e0e10;border-color:#2c2c31;box-shadow:none}
.ozd.oza{max-width:1320px;width:100%;box-sizing:border-box;padding:6px 28px 90px;font-size:15px;line-height:1.45}.oza *{box-sizing:border-box}.oza button{font-family:inherit}.oza button:focus-visible,.oza input:focus-visible,.oza summary:focus-visible{outline:3px solid var(--accent-orange);outline-offset:2px}
.oza-ik{width:19px;height:19px;flex:none}.oza-ust{display:flex;flex-wrap:wrap;align-items:center;gap:10px 24px;margin-bottom:20px}.oza-ust .ozd-bas-btn{margin-left:auto}.oza-ust strong{flex:0 0 auto;font-size:19px;font-weight:800}
.oza-btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:46px;padding:0 17px;border-radius:12px;border:1px solid var(--border-color);background:transparent;color:var(--text-primary);font-size:14.5px;font-weight:700;cursor:pointer}.oza-btn:hover{border-color:var(--accent-orange)}.oza-btn.ana{background:var(--accent-orange);border-color:var(--accent-orange);color:var(--ust)}.oza-say{background:var(--accent-orange);color:var(--ust);border-radius:99px;min-width:22px;padding:1px 7px;font-size:13px;text-align:center}
.oza-serit{display:flex;gap:8px;overflow-x:auto;padding:3px;margin:0 -3px 16px}.oza-serit button{flex:0 0 auto;min-height:58px;max-width:240px;text-align:left;padding:9px 16px;border-radius:14px;border:1px solid var(--border-color);background:transparent;color:var(--text-primary);cursor:pointer}.oza-serit b,.oza-serit small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.oza-serit small{font-size:13px;color:var(--text-muted)}.oza-serit small.dikkat{color:var(--dik)}.oza-serit button.aktif{border-color:var(--accent-orange);background:var(--sec)}
.oza-orta{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px}.oza-sekme{display:flex;gap:4px;padding:4px;border-radius:14px;background:var(--bg-panel);max-width:100%;overflow-x:auto}.oza-sekme button{min-height:44px;padding:0 17px;border:0;border-radius:10px;background:transparent;color:var(--text-muted);font-size:14px;font-weight:700;cursor:pointer;flex:1 0 auto}.oza-sekme button.aktif{background:var(--border-color);color:var(--text-primary)}
.oza-ad{margin:0;font-family:'Barlow Condensed',sans-serif;font-weight:700;font-size:clamp(64px,8vw,112px);line-height:.95;overflow-wrap:anywhere}.oza-ad.kucuk{font-size:46px}.oza-alt{margin:10px 0 18px;font-size:17px;color:var(--text-muted)}
.oza-kart{display:flex;flex-wrap:wrap;gap:36px}.oza-sol{flex:5 1 400px;min-width:0}.oza-sag{flex:6 1 460px;min-width:0;display:flex;flex-direction:column;gap:24px}
.oza-radar{display:block;width:100%;max-width:470px;margin:0 auto}.oza-radar .ag{fill:none;stroke:var(--border-color);stroke-width:1.2}.oza-radar .ilk{fill:none;stroke:var(--text-muted);stroke-width:1.5;stroke-dasharray:5 4}.oza-radar .son{fill:var(--accent-orange);fill-opacity:.26;stroke:var(--accent-orange);stroke-width:3;stroke-linejoin:round}.oza-radar circle{fill:var(--accent-orange)}.oza-radar text{fill:var(--text-primary);font-size:14px;font-weight:600}.oza-radar text.s{font-weight:700;fill:var(--accent-orange)}.oza-radar text.yok{fill:var(--text-muted);font-weight:500;font-size:12.5px}
.oza-not{margin:6px 0;color:var(--text-muted);font-size:14px}.oza-not.orta{text-align:center;margin-bottom:22px}
.oza-sv{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:8px;align-items:end}.oza-sv i{display:block;border-radius:8px;background:var(--border-color)}.oza-sv .dolu i{background:var(--accent-orange)}.oza-sv .simdi i{background:var(--dik)}.oza-sv span{display:block;margin-top:7px;font-size:12px;color:var(--text-muted)}.oza-sv .simdi span{color:var(--text-primary);font-weight:700}.oza-sonra{margin:12px 0 0}
.oza-sira{display:flex;flex-wrap:wrap;gap:14px;align-items:center;padding:20px;border-radius:20px;background:var(--bg-panel);border:1px solid var(--border-color)}.oza-sira>div{flex:1 1 230px}.oza-sira b{font-size:19px;line-height:1.25}.oza-sira p{margin:4px 0 0;color:var(--text-muted)}
.oza .oza-basla{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:62px;padding:0 26px;border:0;border-radius:16px;background:var(--accent-orange);color:var(--ust);font-size:18px;font-weight:800;cursor:pointer}
.oza-dikkat{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;color:var(--dik);font-weight:600}.oza-dikkat li{display:flex;gap:9px;align-items:flex-start}
.oza-oneri{text-align:left;padding:14px 18px;border-radius:14px;border:1px solid var(--iyi);background:transparent;color:var(--text-primary);cursor:pointer;font-size:15px}.oza-oneri span{display:block;color:var(--text-muted);font-size:14px}
.oza-h{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:8px}.oza .oza-h h2{margin:0;font-size:20px}.oza-link{min-height:44px;padding:0 2px;border:0;background:none;color:var(--accent-orange);font-size:14.5px;font-weight:700;cursor:pointer;text-decoration:underline;text-underline-offset:4px}.oza-link.gitti{color:var(--iyi);text-decoration:none}
.oza-rek{display:flex;flex-wrap:wrap;gap:18px}.oza-rek>div{flex:1 1 130px;border-top:3px solid var(--accent-orange);padding-top:14px}.oza-rek span{color:var(--text-muted)}.oza-rek p{margin:2px 0;color:var(--text-muted)}.oza-rek b{font-family:'Barlow Condensed',sans-serif;font-size:52px;line-height:1;color:var(--text-primary);font-variant-numeric:tabular-nums}.oza-rek em{font-style:normal;font-size:14px;font-weight:600;color:var(--iyi)}
.oza-ders{display:grid;grid-template-columns:104px minmax(0,1fr) auto 108px;gap:14px;align-items:center;min-height:60px;padding:6px 0;border-top:1px solid var(--border-color)}.oza-ders .t{font-family:'Barlow Condensed',sans-serif;font-size:23px;line-height:1.05}.oza-ders .h{font-weight:600}.oza-ders .n{color:var(--text-muted);font-size:14px}.oza-ders .oza-link{text-align:right}
.oza-iki{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;align-items:start}.oza .ozd-panel{border-radius:18px;padding:20px;margin:0 0 16px}.oza-iki .ozd-panel{margin:0}.oza-iki.sutun{display:block;columns:2;column-gap:16px}.oza-iki.sutun .ozd-panel{break-inside:avoid;margin-bottom:16px}.oza .ozd-panel h3{font-size:17px}.oza .ozd-not{font-size:14px}.oza .ozp-panel{border-left:1px solid var(--border-color)}.oza .ozd-ana,.oza .ozp-basla{background:var(--accent-orange);color:var(--ust)}.oza .ozp-basla small{color:inherit}.oza .ozd-btn{min-height:44px}
.oza .ozd-hs{border-left-width:1px;min-height:54px}.oza .ozd-hs.aktif{border-color:var(--accent-orange);background:var(--sec);box-shadow:none}.oza .ozd-hs-ad small,.oza .ozd-hs-p em{font-size:13px}.oza .ozd-pad{background:var(--bg-main)}.oza .ozd-pad span{font-size:15px;color:var(--text-primary)}.oza .ozd-pad button{min-width:42px;height:48px}.oza .ozd-kg{min-height:40px;border-radius:9px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-primary);padding:0 6px}.oza .ozd-kutup summary{min-height:44px;display:flex;align-items:center}.oza .ozd-cip{min-height:38px}
.oza-alan,.oza .ozd-iki label{display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600;color:var(--text-muted);margin-top:12px}.oza .ozd-input{min-height:46px;font-size:16px}
.oza-gun{display:flex;flex-direction:column;gap:6px}.oza-gun>div{display:flex;gap:8px}.oza-gun button{flex:1;min-height:46px;text-align:left;padding:0 15px;border-radius:12px;border:1px solid var(--border-color);background:transparent;color:var(--text-muted);font-size:15px;font-weight:600;cursor:pointer}.oza-gun .aktif button{border-color:var(--accent-orange);background:var(--sec);color:var(--text-primary);font-weight:700}.oza-gun input{width:128px;border-radius:12px;border:1px solid var(--border-color);background:var(--bg-main);color:var(--text-primary);font:inherit;font-weight:700;padding:0 10px;color-scheme:dark}body.light-theme .oza-gun input{color-scheme:light}
body:not(.light-theme) .oza input[type=date]{color-scheme:dark}.oza-sec{display:flex;flex-wrap:wrap;gap:8px}.oza-sec button{min-height:46px;padding:0 16px;border-radius:12px;border:1px solid var(--border-color);background:transparent;color:var(--text-primary);font-size:14.5px;font-weight:600;cursor:pointer}.oza-sec button.aktif{border-color:var(--dik);background:color-mix(in srgb,var(--dik) 18%,transparent)}
@media (max-width:820px){.ozd.oza{padding:4px 14px 90px}.oza-iki{grid-template-columns:minmax(0,1fr)}.oza-iki.sutun{columns:1}.oza-kart{gap:26px;flex-direction:column}.oza-sol,.oza-sag{display:contents}.oza-sol>*,.oza-sag>*{order:3}.oza-sol>.oza-ad{order:0}.oza-sol>.oza-alt{order:1;margin:-18px 0 0}.oza-sag>.oza-sira,.oza-sag>.oza-dikkat{order:2}.oza-sol>.oza-not{margin:-20px 0 0}.oza-sonra{margin:-14px 0 0!important}.oza-basla{width:100%}.oza-sekme{width:100%;order:3}.oza-sekme button{padding:0 10px}.oza-orta{margin-bottom:16px}.oza-ad.kucuk{font-size:38px}}
@media (max-width:560px){.oza-ust{gap:10px 6px}.oza-ust strong{font-size:17px}.oza-ust .dag-yeni{display:none}.oza-ust .ozd-bas-btn{gap:6px;flex-wrap:nowrap}.oza-ust .oza-btn{padding:0 10px;gap:5px;font-size:14px;white-space:nowrap}.oza-ders{grid-template-columns:78px minmax(0,1fr) auto;gap:2px 12px;padding:10px 0}.oza-ders .n{grid-column:2;grid-row:2}.oza-ders .t{grid-row:1/3;font-size:20px}.oza-ders .oza-link{grid-column:3;grid-row:1/3}.oza-rek>div{flex-basis:90px}.oza-rek b{font-size:40px}}
`; document.head.appendChild(st);
}
