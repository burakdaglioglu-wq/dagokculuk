/* Milo · Ders penceresi — "Liste" tasarımı (2026-10-08, kullanıcı: "ders programı düzelt kısmı çok eski kafa, düzenleyesi
   gelmiyor; modern, basit, güzel olsun" → 3 öneriden "1 · Liste" seçildi).
   Takvimde derse dokununca alttan açılan sade pencere: üstte yaş rozeti + ders adı (dokun → değiştir), altında iPhone
   Ayarlar gibi satırlar (Günler · Saat · Kapasite · Yaş aralığı · Plan · İptaller) — satıra dokununca altında açılır,
   her değişiklik anında kaydolur. Sonra öğrenci listesi (veli adı, devam noktası, ✕) ve "+ Öğrenci ekle" (ortak seçici).
   Eski pencerenin işlevleri (iptal, plan, PDF, sil, çoklu ekleme, yaş aralığı) korunur. mdp* önekli.
   Not: miloDersRosterCiz burada TAMAMEN yeniden yazılır (eski sarmalayıcılar milo-ders-sihirbaz/milo-duzen'de kalır ama
   bu dosya en son yüklendiği için devre dışı); ekleme/çıkarma/iptal fonksiyonları onu çağırmaya devam eder. */
let _mdp = { acik: null, adDuzen: false };
const MDP_GUN = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], MDP_SIRA = [1, 2, 3, 4, 5, 6, 0];
function mdpDk(t) { let [h, m] = String(t || '0:0').split(':').map(Number); return h * 60 + (m || 0); }
function mdpSaat(d) { d = ((d % 1440) + 1440) % 1440; return String(Math.floor(d / 60)).padStart(2, '0') + ':' + String(d % 60).padStart(2, '0'); }
function mdpISO(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function mdpGunler(s) { return (s.gunler && s.gunler.length ? s.gunler : [s.gun]).map(Number); }
function mdpGunYazi(s) { let g = mdpGunler(s); return MDP_SIRA.filter(x => g.includes(x)).map(x => MDP_GUN[x]).join(', '); }
function mdpYaklasan(s, n) {
    let g = mdpGunler(s), l = [], d = new Date(), simdi = d.getHours() * 60 + d.getMinutes();
    for (let i = 0; i < 60 && l.length < n; i++) {
        let t = new Date(d.getFullYear(), d.getMonth(), d.getDate() + i);
        if (!g.includes(t.getDay())) continue;
        if (i === 0 && mdpDk(s.bitisSaat) < simdi) continue;
        let iso = mdpISO(t); l.push({ iso, t, iptal: (s.istisnalar || []).find(x => x.tarih === iso) });
    }
    return l;
}
function mdpAvatar(ad) {
    let h = 0; for (let c of ad) h = (h * 31 + c.charCodeAt(0)) % 360;
    let ini = ad.split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('');
    return `<span class="mdp-av" style="--h:${h}">${miloEsc(ini)}</span>`;
}

function mdpKap() {
    let m = document.getElementById('milo-ders-roster-modal'); if (!m) return null;
    let k = document.getElementById('mdp-ic');
    if (!k) {
        m.innerHTML = '<div class="mdp" role="dialog" aria-modal="true" aria-label="Ders"><div class="mdp-tut"></div><div id="mdp-ic"></div></div>';
        m.classList.add('mdp-arka');
        m.addEventListener('click', e => { if (e.target === m) miloDersRosterKapat(); });
        k = document.getElementById('mdp-ic');
    }
    return k;
}
miloDersRosterAc = function (slotId) {
    _miloDrmAcikSlotId = slotId; _mdp = { acik: null, adDuzen: false };
    try { _mspDersSec = {}; } catch (e) {}
    mdpKap(); miloDersRosterCiz();
    let m = document.getElementById('milo-ders-roster-modal'); m.style.display = 'flex';
    let ic = m.querySelector('.mdp'); if (ic) ic.scrollTop = 0;
};
function mdpSatir(id, etiket, deger, ic) {
    let a = _mdp.acik === id;
    return `<button type="button" class="mdp-row${a ? ' acik' : ''}" aria-expanded="${a}" onclick="mdpAc('${id}')"><span>${etiket}</span><b>${deger}<i class="mdp-chev">›</i></b></button>${a ? `<div class="mdp-duz">${ic}</div>` : ''}`;
}
function mdpAc(id) { _mdp.acik = _mdp.acik === id ? null : id; miloDersRosterCiz(); }

miloDersRosterCiz = function () {
    let s = _miloDrmSlot(), k = mdpKap(); if (!s || !k) return;
    let bugun = mdpISO(new Date()), tumKat = mdpTum(s).sort((a, b) => a.ad.localeCompare(b.ad, 'tr'));
    let kat = tumKat.filter(k => mdpAktif(k, bugun)), yakinda = tumKat.filter(k => k.bas && k.bas > bugun), ayrilan = tumKat.filter(k => k.bit && k.bit <= bugun);
    let y = typeof mdsSlotYas === 'function' ? mdsSlotYas(s.id) : null, yasYazi = y ? mdsAralikEtiket(y.minAy, y.maxAy) : '';
    let sure = mdpDk(s.bitisSaat) - mdpDk(s.baslangicSaat);
    let yak = mdpYaklasan(s, 6), iptalSay = yak.filter(x => x.iptal).length;
    let gun = mdpGunler(s);
    let presetler = typeof mdsPresetler === 'function' ? mdsPresetler() : [];

    let satirlar = mdpSatir('gun', 'Günler', miloEsc(mdpGunYazi(s)),
            `<div class="mdp-gunler">${MDP_SIRA.map(g => `<button type="button" class="${gun.includes(g) ? 'on' : ''}" onclick="mdpGunDegis(${g})">${MDP_GUN[g]}</button>`).join('')}</div>`)
        + mdpSatir('saat', 'Saat', s.baslangicSaat + ' – ' + s.bitisSaat,
            `<div class="mdp-saat"><input type="time" value="${s.baslangicSaat}" onchange="mdpSaatDegis(this.value, null)" aria-label="Başlangıç"><span>–</span><input type="time" value="${s.bitisSaat}" onchange="mdpSaatDegis(null, this.value)" aria-label="Bitiş"></div>
             <div class="mdp-cipler">${[30, 40, 45, 50, 60, 90].map(d => `<button type="button" class="${sure === d ? 'on' : ''}" onclick="mdpSaatDegis(null, '${mdpSaat(mdpDk(s.baslangicSaat) + d)}')">${d} dk</button>`).join('')}</div>`
             + (gun.length > 1 ? `<div class="mdp-gunsaat"><div class="mdp-gunsaat-not">Bir gün başka saatte mi? O günün saatini değiştir — o gün ayrı derse ayrılır (öğrenciler, kapasite, plan aynen kopyalanır).</div>${MDP_SIRA.filter(g => gun.includes(g)).map(g => `<label><span>${MDP_GUN[g]}</span><input type="time" value="${s.baslangicSaat}" onchange="mdpGunAyir(${g}, this.value)"></label>`).join('')}</div>` : ''))
        + mdpSatir('kap', 'Kapasite', s.kapasite ? s.kapasite + ' kişi' : 'Sınırsız',
            `<div class="mdp-cipler">${[4, 6, 8, 10, 12, 15, 0].map(n => `<button type="button" class="${(s.kapasite || 0) === n ? 'on' : ''}" onclick="mdpKapasite(${n})">${n || 'Sınırsız'}</button>`).join('')}</div>`)
        + mdpSatir('yas', 'Yaş aralığı', yasYazi ? miloEsc(yasYazi) : '<em>yok</em>',
            `<div class="mdp-cipler">${presetler.map(p => `<button type="button" class="${y && y.minAy === p.min && y.maxAy === p.max ? 'on' : ''}" onclick="mdsSlotYasAyarla(${s.id}, ${p.min}, ${p.max})">${miloEsc(p.ikon || '')} ${miloEsc(mdsAralikEtiket(p.min, p.max))}</button>`).join('')}${y ? `<button type="button" onclick="mdsSlotYasAyarla(${s.id}, null, null)">Kaldır</button>` : ''}</div>`)
        + mdpSatir('plan', 'Plan', s.dersPlani ? `<span class="mdp-kisa">${miloEsc(s.dersPlani)}</span>` : '<em>ekle</em>',
            `<textarea id="mdp-plan" class="mdp-plan" placeholder="Bugün ne çalışılacak?">${miloEsc(s.dersPlani || '')}</textarea><div class="mdp-sag"><button type="button" class="mdp-kucuk" onclick="mdpPlanKaydet()">Kaydet</button></div>`)
        + mdpSatir('iptal', 'İptaller', iptalSay ? `<span class="mdp-kirmizi">${iptalSay} iptal</span>` : '<em>yok</em>',
            `<div class="mdp-tarihler">${yak.map(x => `<button type="button" class="${x.iptal ? 'off' : ''}" onclick="mdpIptal('${x.iso}')" title="${x.iptal ? 'İptali geri al' : 'Bu tarihi iptal et'}"><small>${MDP_GUN[x.t.getDay()]}</small><b>${x.t.getDate()}</b><small>${x.t.toLocaleDateString('tr-TR', { month: 'short' })}</small></button>`).join('')}</div><div class="mdp-ipucu">Tarihe dokun: o günün dersi iptal olur, tekrar dokun: geri gelir.</div>`);

    let kisiSatir = kk => {
        let u = (miloUyeler || []).find(x => x.grup === kk.grup && x.ad === kk.ad), oran = null;
        try { oran = _miloDersDevamOraniHesapla(s, kk.grup, kk.ad, 6); } catch (e) {}
        let renk = oran === null ? 'transparent' : oran >= 80 ? 'var(--milo-ok, #3DD68C)' : oran >= 50 ? 'var(--milo-sun)' : 'var(--milo-kirmizi, #FF6369)';
        let alt = [u && u.acilKisi ? u.acilKisi : '', u && u.dogumTarihi && typeof miloYasMetin === 'function' ? miloYasMetin(u.dogumTarihi) : ''].filter(Boolean).join(' · ');
        let anahtar = kk.grup + '|' + kk.ad, acik = _mdp.acik === 'k:' + anahtar, rozet = mdpKatRozet(s, kk, u, bugun);
        return `<div class="mdp-kisi${acik ? ' acik' : ''}"><button type="button" class="mdp-kisi-ac" data-k="${miloEsc(anahtar)}" onclick="mdpKisiAc(this.dataset.k)" aria-expanded="${acik}" title="Dokun: taşı, tarih ver, grubunu düzelt">${mdpAvatar(kk.ad)}<div><b>${miloEsc(kk.ad)}</b>${alt ? `<small>${miloEsc(alt)}</small>` : ''}${rozet}</div></button>${oran !== null ? `<span class="mdp-nokta" style="background:${renk}" title="Son 6 derste devam %${oran}"></span>` : ''}<button type="button" class="mdp-x mdp-yon" aria-label="${miloEsc(kk.ad)} için işlemler" data-k="${miloEsc(anahtar)}" onclick="mdpKisiAc(this.dataset.k)">${acik ? '▴' : '⋯'}</button></div>${acik ? mdpKisiPanelHTML(s, kk, u) : ''}`;
    };
    let ogr = kat.map(kisiSatir).join('')
        + (yakinda.length ? `<div class="mdp-ara-bas">Yakında başlayacak · ${yakinda.length}</div>` + yakinda.map(kisiSatir).join('') : '')
        + (ayrilan.length ? `<button type="button" class="mdp-ara-bas mdp-ara-ac" onclick="_mdp.ayrilanAcik=!_mdp.ayrilanAcik; miloDersRosterCiz()">Ayrılanlar · ${ayrilan.length} ${_mdp.ayrilanAcik ? '▴' : '▾'}</button>` + (_mdp.ayrilanAcik ? ayrilan.map(kisiSatir).join('') : '') : '');
    let ekle = _mdp.acik === 'ekle'
        ? `<div class="mdp-ekle-ic">${mdpEkleHTML(s, y)}</div>`
        : `<button type="button" class="mdp-ekle" onclick="mdpAc('ekle')"><i>+</i>Öğrenci ekle</button>`;

    k.innerHTML = `<div class="mdp-hd">
            ${yasYazi ? `<button type="button" class="mdp-pill" onclick="mdpAc('yas')">${miloEsc(yasYazi)}</button>` : ''}
            ${_mdp.adDuzen
                ? `<input id="mdp-ad" class="mdp-ad-in" value="${miloEsc(s.grup)}" onkeydown="if(event.key==='Enter'){this.blur()} if(event.key==='Escape'){_mdp.adDuzen=false; miloDersRosterCiz()}" onblur="mdpAdKaydet(this.value)" aria-label="Ders adı">`
                : `<h3 class="mdp-h" onclick="_mdp.adDuzen=true; miloDersRosterCiz(); setTimeout(()=>{let e=document.getElementById('mdp-ad'); if(e){e.focus(); e.select();}},20)" title="Dokun: adını değiştir">${miloEsc(s.grup)}</h3>`}
            <div class="mdp-sub">${kat.length}${s.kapasite ? ' / ' + s.kapasite : ''} kişi${yakinda.length ? ' (+' + yakinda.length + ' yakında)' : ''} · ${miloEsc(mdpGunYazi(s))} · ${s.baslangicSaat}</div>
        </div>
        <div class="mdp-grp">${satirlar}</div>
        <div class="mdp-lbl">Öğrenciler</div>
        <div class="mdp-grp">${ogr || '<div class="mdp-bos">Henüz öğrenci yok.</div>'}${ekle}</div>
        <div class="mdp-ft"><button type="button" class="mdp-bitti" onclick="miloDersRosterKapat()">Bitti</button>
            <div class="mdp-ft2"><button type="button" onclick="miloDersRosterPdfIndir()">Yoklama PDF</button><button type="button" class="mdp-sil" onclick="miloDersRosterSil()">Dersi sil</button></div></div>`;
};
function mdpEkleHTML(s, y) {
    if (typeof mspKur !== 'function') return '';
    let mevcut = {}; (s.katilimcilar || []).forEach(k => { mevcut[k.grup + '|' + k.ad] = 1; });
    return mspKur('ders', {
        adaylar: () => miloUyeler.filter(u => !u.pasif && !mevcut[u.grup + '|' + u.ad]), secili: () => _mspDersSec,
        yas: y ? { min: y.minAy, max: y.maxAy } : null,
        uyari: u => { try { let c = _miloDersCakismaBul(u.grup, u.ad, s); return c.length ? 'aynı saatte ' + c.map(x => x.grup).join(', ') : ''; } catch (e) { return ''; } },
        degisti: () => { let b = document.getElementById('msp-ders-btn'), n = mspSecilenler('ders').length; if (b) { b.disabled = !n; b.textContent = n ? n + ' öğrenciyi ekle' : 'Öğrenci seç'; } },
        bos: 'Tüm aktif üyeler bu derste.'
    }) + `<div class="mdp-ekle-alt"><button type="button" class="mdp-kucuk2" onclick="_mspDersSec={}; mdpAc('ekle')">Vazgeç</button><button type="button" id="msp-ders-btn" class="mdp-kucuk" disabled onclick="mspDerseEkle()">Öğrenci seç</button></div>`;
}

// ---- v500 ÖĞRENCİ YÖNETİMİ (2026-12-01, kullanıcı: "buradan bile sporcuları yönetebilmeliyim, oradan oraya gönderebilmeliyim
// ya da bu tarihe kadar burada / bu tarihten sonra burada demeliyim"). Ders kaydının bas/bit tarihleri (migrations_milo/0012):
// bas = bu tarihten itibaren derste, bit = bu tarihten itibaren derste DEĞİL (ekranda "son ders günü" = bit'ten bir önceki gün).
// Taşıma: POST /antrenman-programi-tasi (eski kayıt o gün biter, tarihçe kalır). Üye kaydındaki grup ders adından farklıysa
// (ör. Hira: kayıt "2 YAŞ GRUP 1", ders "2 YAŞ GRUP 4" → Defter yanlış grubu gösterir) tek dokunuşla düzeltilir (rename: kayıtlar taşınır).
function mdpAktif(k, iso) { return (!k.bas || k.bas <= iso) && (!k.bit || iso < k.bit); }
function mdpGunEkle(iso, n) { let d = new Date(iso + 'T12:00:00'); d.setDate(d.getDate() + n); return mdpISO(d); }
function mdpTR(iso) { return iso ? new Date(iso + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : ''; }
// katilimciTum (tarihli, sunucudan) + bu oturumda eklenip/çıkarılanlar (eski kod yalnız katilimcilar'ı günceller)
function mdpTum(s) {
    let akt = s.katilimcilar || [], key = k => k.grup + '|' + k.ad, aktSet = new Set(akt.map(key)), bugun = mdpISO(new Date());
    if (!s.katilimciTum) return akt.map(k => ({ grup: k.grup, ad: k.ad, bas: null, bit: null }));
    let gor = new Set(), out = [];
    s.katilimciTum.forEach(k => { let a = mdpAktif(k, bugun); if (aktSet.has(key(k)) || !a) { out.push(aktSet.has(key(k)) && !a ? { grup: k.grup, ad: k.ad, bas: null, bit: null } : k); gor.add(key(k)); } });
    akt.forEach(k => { if (!gor.has(key(k))) out.push({ grup: k.grup, ad: k.ad, bas: null, bit: null }); });
    return out;
}
function mdpKatRozet(s, k, u, bugun) {
    let r = [];
    if (k.bas && k.bas > bugun) r.push(`<i class="mdp-rz yeni">▶ ${mdpTR(k.bas)}’den itibaren</i>`);
    if (k.bit && k.bit > bugun) r.push(`<i class="mdp-rz son">⏹ son ders ${mdpTR(mdpGunEkle(k.bit, -1))}</i>`);
    if (k.bit && k.bit <= bugun) {
        let yeni = (miloProgram || []).find(x => x.id !== s.id && (x.katilimciTum || []).some(z => z.grup === k.grup && z.ad === k.ad && z.bas === k.bit));
        r.push(`<i class="mdp-rz bitti">ayrıldı · son ders ${mdpTR(mdpGunEkle(k.bit, -1))}${yeni ? ' → ' + miloEsc(yeni.grup) : ''}</i>`);
    }
    if (u && u.grup !== s.grup) r.push(`<i class="mdp-rz grup" title="Üye kaydındaki grup — Defter ve listeler bunu gösterir">kayıt grubu: ${miloEsc(u.grup)}</i>`);
    if (!u) r.push('<i class="mdp-rz bitti">üye kaydı yok</i>');
    return r.length ? `<span class="mdp-rzler">${r.join('')}</span>` : '';
}
function mdpKisiAc(anahtar) { let a = 'k:' + anahtar; _mdp.acik = _mdp.acik === a ? null : a; _mdp.kmod = null; _mdp.hedef = null; _mdp.tarih = null; miloDersRosterCiz(); }
function mdpKmod(m) { _mdp.kmod = _mdp.kmod === m ? null : m; miloDersRosterCiz(); }
function mdpTarihCipler(id, secili, cipler) {
    return `<div class="mdp-cipler">${cipler.map(c => `<button type="button" class="${secili === c[1] ? 'on' : ''}" onclick="document.getElementById('${id}').value='${c[1]}'; _mdp.tarih='${c[1]}'; this.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on', b===this))">${c[0]}</button>`).join('')}</div><input type="date" id="${id}" class="mdp-tarih-in" value="${secili || ''}" oninput="_mdp.tarih=this.value">`;
}
function mdpKisiPanelHTML(s, k, u) {
    let bugun = mdpISO(new Date()), yarin = mdpGunEkle(bugun, 1), pzt = (() => { let d = new Date(); d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7)); return mdpISO(d); })();
    let ayBas = (() => { let d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + 1); return mdpISO(d); })(), K = miloJsEsc(k.grup + '|' + k.ad);
    let h = '<div class="mdp-panel">';
    if (_mdp.kmod === 'tasi') {
        let digerleri = (miloProgram || []).filter(x => x.id !== s.id).sort((a, b) => a.grup.localeCompare(b.grup, 'tr', { numeric: true }) || a.baslangicSaat.localeCompare(b.baslangicSaat));
        let hedef = digerleri.find(x => x.id === _mdp.hedef), t = _mdp.tarih || bugun;
        h += `<div class="mdp-panel-bas">↪ ${miloEsc(k.ad)} hangi derse geçsin?</div>
            <div class="mdp-hedefler">${digerleri.map(x => { let n = (x.katilimcilar || []).length, dolu = x.kapasite && n >= x.kapasite; return `<button type="button" class="${_mdp.hedef === x.id ? 'on' : ''}${dolu ? ' dolu' : ''}" onclick="_mdp.hedef=${x.id}; miloDersRosterCiz()"><b>${miloEsc(x.grup)}</b><small>${miloEsc(mdpGunYazi(x))} · ${x.baslangicSaat} · ${n}${x.kapasite ? '/' + x.kapasite : ''} kişi${dolu ? ' · dolu' : ''}</small></button>`; }).join('') || '<div class="mdp-bos">Başka ders yok.</div>'}</div>
            <div class="mdp-panel-bas">Yeni derse hangi günden itibaren?</div>
            ${mdpTarihCipler('mdp-tasi-t', t, [['Bugün', bugun], ['Yarın', yarin], ['Gelecek Pzt', pzt], ['Gelecek ay başı', ayBas]])}
            ${hedef && u && u.grup !== hedef.grup ? `<label class="mdp-onay"><input type="checkbox" id="mdp-tasi-grup" checked> Üye kaydındaki grubu da “${miloEsc(hedef.grup)}” yap <small>(Defter ve listeler bu adı gösterir; şu an: ${miloEsc(u.grup)})</small></label>` : ''}
            <div class="mdp-ipucu">Eski dersteki kaydı o günden itibaren biter, geçmiş yoklamaları yerinde kalır. Gelecek bir gün seçersen o güne kadar burada kalır.</div>
            <div class="mdp-panel-alt"><button type="button" class="mdp-kucuk2" onclick="mdpKmod(null)">Vazgeç</button><button type="button" class="mdp-kucuk" ${hedef ? '' : 'disabled'} onclick="mdpTasi('${K}')">${hedef ? 'Taşı → ' + miloEsc(hedef.grup) : 'Önce ders seç'}</button></div>`;
    } else if (_mdp.kmod === 'tarih') {
        let son = k.bit ? mdpGunEkle(k.bit, -1) : '';
        h += `<div class="mdp-panel-bas">📅 ${miloEsc(k.ad)} bu derste hangi tarihler arasında?</div>
            <label class="mdp-alan"><span>İlk ders günü <small>(boş = baştan beri)</small></span>${mdpTarihCipler('mdp-t-bas', k.bas || '', [['Bugün', bugun], ['Yarın', yarin], ['Gelecek Pzt', pzt]])}</label>
            <label class="mdp-alan"><span>Son ders günü <small>(boş = devam ediyor)</small></span>${mdpTarihCipler('mdp-t-son', son, [['Bugün', bugun], ['Bu ay sonu', mdpGunEkle(ayBas, -1)]])}</label>
            <div class="mdp-panel-alt"><button type="button" class="mdp-kucuk2" onclick="mdpKmod(null)">Vazgeç</button>${k.bas || k.bit ? `<button type="button" class="mdp-kucuk2" onclick="mdpTarihKaydet('${K}', true)">Tarihleri kaldır</button>` : ''}<button type="button" class="mdp-kucuk" onclick="mdpTarihKaydet('${K}')">Kaydet</button></div>`;
    } else {
        h += `<div class="mdp-islemler">
            <button type="button" onclick="mdpKmod('tasi')"><b>↪ Başka derse taşı</b><small>bugünden ya da seçtiğin günden itibaren</small></button>
            <button type="button" onclick="mdpKmod('tarih')"><b>📅 Bu derste tarih ver</b><small>şu tarihten itibaren / şu tarihe kadar</small></button>
            ${u && u.grup !== s.grup ? `<button type="button" onclick="mdpGrupDuzelt('${K}')"><b>👤 Kayıt grubunu “${miloEsc(s.grup)}” yap</b><small>şu an “${miloEsc(u.grup)}” — Defter bunu gösteriyor</small></button>` : ''}
            ${u ? `<button type="button" onclick="miloDersRosterKapat(); miloDefterAc('${miloJsEsc(u.grup)}','${miloJsEsc(u.ad)}')"><b>📒 Öğrenci defteri</b><small>yoklama, paket, yoklama dönemi</small></button>` : ''}
            <button type="button" class="tehlike" data-g="${miloEsc(k.grup)}" data-a="${miloEsc(k.ad)}" onclick="mdpCikar(this.dataset.g, this.dataset.a)"><b>✕ Dersten çıkar</b><small>kayıt tamamen silinir</small></button></div>`;
    }
    return h + '</div>';
}
async function mdpProgramYenile() {
    miloProgram = (await miloApi('/antrenman-programi')).slots || [];
    try { MA.yuklendi = false; } catch (e) {} try { MD.yuklendi = false; } catch (e) {}
    try { miloProgramIzgaraCiz(); } catch (e) {}
    miloDersRosterCiz();
}
function mdpKatBul(K) { let p = K.indexOf('|'); return { grup: K.slice(0, p), ad: K.slice(p + 1) }; }
async function mdpTasi(K) {
    let s = _miloDrmSlot(), k = mdpKatBul(K), hedef = (miloProgram || []).find(x => x.id === _mdp.hedef), t = (document.getElementById('mdp-tasi-t') || {}).value;
    if (!s || !hedef) return showToast('Önce hedef dersi seç.', 'warning');
    if (!t) return showToast('Tarih seç.', 'warning');
    let grupDegis = !!(document.getElementById('mdp-tasi-grup') || {}).checked;
    try { await miloApi('/antrenman-programi-tasi', { method: 'POST', body: JSON.stringify({ grup: k.grup, ad: k.ad, kaynak: s.id, hedef: hedef.id, tarih: t }) }); }
    catch (e) { return showToast('Taşınamadı — bağlantını kontrol et.', 'error'); }
    if (grupDegis) await mdpGrupYeniden(k, hedef.grup);
    _mdp.acik = null; _mdp.kmod = null; await mdpProgramYenile();
    showToast('↪ ' + k.ad + ' → ' + hedef.grup + (t > mdpISO(new Date()) ? ' (' + mdpTR(t) + '’den itibaren)' : ''), 'success');
}
async function mdpTarihKaydet(K, temizle) {
    let s = _miloDrmSlot(), k = mdpKatBul(K); if (!s) return;
    let bas = temizle ? null : (document.getElementById('mdp-t-bas') || {}).value || null, son = temizle ? null : (document.getElementById('mdp-t-son') || {}).value || null;
    let bit = son ? mdpGunEkle(son, 1) : null;
    if (bas && bit && bit <= bas) return showToast('Son ders günü ilk günden önce olamaz.', 'warning');
    try { let r = await miloApi('/antrenman-programi/' + s.id + '/katilimci', { method: 'PATCH', body: JSON.stringify({ grup: k.grup, ad: k.ad, bas, bit }) }); if (r && r.error) throw new Error(r.error); }
    catch (e) { return showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); }
    _mdp.kmod = null; await mdpProgramYenile();
    showToast('📅 ' + k.ad + ': ' + (bas || son ? (bas ? mdpTR(bas) + '’den' : 'baştan') + ' ' + (son ? mdpTR(son) + '’e kadar' : 'devam ediyor') : 'tarihler kaldırıldı'), 'success');
}
// Üye kaydındaki grubu değiştir (rename: aidat, yoklama, ders kayıtları birlikte taşınır)
async function mdpGrupYeniden(k, yeniGrup) {
    if (k.grup === yeniGrup) return true;
    let r = await fetch('/api/milo/members/' + encodeURIComponent(k.grup) + '/' + encodeURIComponent(k.ad) + '/rename', { method: 'POST', headers: { 'content-type': 'application/json', 'X-Dagsk-Oturum': miloOturumToken || '' }, body: JSON.stringify({ yeniAd: k.ad, yeniGrup }) });
    if (!r.ok) { let t = ''; try { t = (await r.json()).error || ''; } catch (e) {} showToast('Kayıt grubu değişmedi: ' + (t === 'target-exists' ? 'bu isim “' + yeniGrup + '” grubunda zaten var — Çift Kayıt’tan birleştir' : t || 'HTTP ' + r.status), 'error'); return false; }
    try { if (typeof maTurTasi === 'function') maTurTasi(k.grup, k.ad, yeniGrup, k.ad); } catch (e) {}
    miloUyeler = (await miloApi('/members')).members || miloUyeler;
    return true;
}
async function mdpGrupDuzelt(K) {
    let s = _miloDrmSlot(), k = mdpKatBul(K); if (!s) return;
    if (await mdpGrupYeniden(k, s.grup)) { _mdp.acik = 'k:' + s.grup + '|' + k.ad; await mdpProgramYenile(); showToast('👤 ' + k.ad + ': kayıt grubu “' + s.grup + '”', 'success'); }
}

// ---- anında kaydetme
async function mdpPut(alan, mesaj) {
    let s = _miloDrmSlot(); if (!s) return false;
    try { await miloApi('/antrenman-programi/' + s.id, { method: 'PUT', body: JSON.stringify(alan) }); }
    catch (e) { showToast('Kaydedilemedi — bağlantını kontrol et.', 'error'); return false; }
    Object.assign(s, alan); if (alan.gunler) s.gun = Math.min.apply(null, alan.gunler);
    miloDersRosterCiz(); try { miloProgramIzgaraCiz(); } catch (e) {}
    if (mesaj) showToast('✓ ' + mesaj, 'success');
    return true;
}
function mdpGunDegis(g) {
    let s = _miloDrmSlot(); if (!s) return;
    let l = mdpGunler(s); l = l.includes(g) ? l.filter(x => x !== g) : l.concat(g);
    if (!l.length) return showToast('En az bir gün kalmalı.', 'warning');
    mdpPut({ gunler: l.sort((a, b) => a - b) }, 'Günler: ' + MDP_SIRA.filter(x => l.includes(x)).map(x => MDP_GUN[x]).join(', '));
}
function mdpSaatDegis(bas, bit) {
    let s = _miloDrmSlot(); if (!s) return;
    let sure = mdpDk(s.bitisSaat) - mdpDk(s.baslangicSaat);
    if (bas && !bit) bit = mdpSaat(mdpDk(bas) + (sure > 0 ? sure : 45)); // başlangıç kayınca süre korunur
    bas = bas || s.baslangicSaat; bit = bit || s.bitisSaat;
    if (mdpDk(bit) <= mdpDk(bas)) return showToast('Bitiş başlangıçtan sonra olmalı.', 'warning');
    mdpPut({ baslangicSaat: bas, bitisSaat: bit }, bas + ' – ' + bit);
}
// Çok günlü derste bir günü başka saate ayır (2026-10-16): yeni ders = aynı ad/süre/kapasite/plan/yaş + aynı öğrenciler, o gün eski dersten çıkar
async function mdpGunAyir(g, bas) {
    let s = _miloDrmSlot(); if (!s || !bas || bas === s.baslangicSaat) return;
    let gun = mdpGunler(s); if (!gun.includes(g) || gun.length < 2) return;
    if (mdpGunAyir.calisiyor) return; mdpGunAyir.calisiyor = true; // çift dokunuş / çift change olayı iki kopya açmasın
    try { await mdpGunAyirIc(s, g, bas, gun); } finally { mdpGunAyir.calisiyor = false; }
}
async function mdpGunAyirIc(s, g, bas, gun) {
    let sure = mdpDk(s.bitisSaat) - mdpDk(s.baslangicSaat), bit = mdpSaat(mdpDk(bas) + (sure > 0 ? sure : 45));
    try {
        let r = await miloApi('/antrenman-programi', { method: 'POST', body: JSON.stringify({ grup: s.grup, gunler: [g], baslangicSaat: bas, bitisSaat: bit, kapasite: s.kapasite || null }) });
        let id = r && r.id; if (!id) throw new Error('id yok');
        if (s.dersPlani) await miloApi('/antrenman-programi/' + id, { method: 'PUT', body: JSON.stringify({ dersPlani: s.dersPlani }) });
        try { let y = typeof mdsSlotYas === 'function' ? mdsSlotYas(s.id) : null; if (y) await mdsYasMetaYaz(id, y.minAy, y.maxAy); } catch (e) {}
        for (let k of (s.katilimcilar || [])) await miloApi('/antrenman-programi/' + id + '/katilimci', { method: 'POST', body: JSON.stringify({ grup: k.grup, ad: k.ad }) });
        await miloApi('/antrenman-programi/' + s.id, { method: 'PUT', body: JSON.stringify({ gunler: gun.filter(x => x !== g) }) });
        miloProgram = (await miloApi('/antrenman-programi')).slots;
    } catch (e) { showToast('Ayrılamadı — bağlantını kontrol et.', 'error'); return; }
    miloDersRosterCiz(); try { miloProgramIzgaraCiz(); } catch (e) {} try { miloProgramCiz(); } catch (e) {}
    showToast('✓ ' + MDP_GUN[g] + ' ' + bas + '–' + bit + ' ayrı ders oldu', 'success');
}
function mdpKapasite(n) { mdpPut({ kapasite: n || null }, n ? 'Kapasite ' + n : 'Kapasite sınırsız'); }
function mdpPlanKaydet() { let e = document.getElementById('mdp-plan'); if (!e) return; _mdp.acik = null; mdpPut({ dersPlani: e.value.trim() || null }, 'Plan kaydedildi'); }
function mdpAdKaydet(v) {
    let s = _miloDrmSlot(); v = String(v || '').replace(/\s+/g, ' ').trim(); _mdp.adDuzen = false;
    if (!s || !v || v === s.grup) return miloDersRosterCiz();
    mdpPut({ grup: v }, 'Ders adı: ' + v);
}
async function mdpIptal(iso) {
    let s = _miloDrmSlot(); if (!s) return;
    let var_ = (s.istisnalar || []).some(x => x.tarih === iso);
    try {
        if (var_) await miloApi('/antrenman-programi/' + s.id + '/istisna?tarih=' + encodeURIComponent(iso), { method: 'DELETE' });
        else await miloApi('/antrenman-programi/' + s.id + '/istisna', { method: 'POST', body: JSON.stringify({ tarih: iso, sebep: null }) });
    } catch (e) { return showToast('Kaydedilemedi.', 'error'); }
    s.istisnalar = (s.istisnalar || []).filter(x => x.tarih !== iso); if (!var_) s.istisnalar.push({ tarih: iso, sebep: null });
    miloDersRosterCiz(); try { miloProgramIzgaraCiz(); } catch (e) {}
    let t = new Date(iso + 'T12:00'); showToast(var_ ? '✓ ' + t.getDate() + ' ' + t.toLocaleDateString('tr-TR', { month: 'long' }) + ' dersi geri geldi' : t.getDate() + ' ' + t.toLocaleDateString('tr-TR', { month: 'long' }) + ' dersi iptal', var_ ? 'success' : 'warning');
}
function mdpCikar(g, a) { if (confirm(a + ' bu dersten çıkarılsın mı?')) miloDersRosterKatilimciSil(g, a); }

(function () {
    let st = document.createElement('style'); st.id = 'mdp-css';
    st.textContent = `
#milo-ders-roster-modal.mdp-arka{background:rgba(0,0,0,.6)!important;align-items:flex-end!important;padding:0!important}
@media (min-width:640px){#milo-ders-roster-modal.mdp-arka{align-items:center!important;padding:20px!important}}
.mdp{width:100%;max-width:460px;max-height:92vh;overflow-y:auto;background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);border-radius:28px 28px 0 0;border:1px solid var(--milo-line);border-bottom:0;padding-bottom:max(12px,env(safe-area-inset-bottom));animation:mdpGir .22s ease-out;overscroll-behavior:contain}
@media (min-width:640px){.mdp{border-radius:28px;border-bottom:1px solid var(--milo-line)}}
@keyframes mdpGir{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}
.mdp-tut{width:38px;height:4px;border-radius:2px;background:var(--milo-line);margin:10px auto 0}
.mdp-hd{padding:16px 22px 4px;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.mdp-pill{border:0;background:color-mix(in srgb,var(--milo-teal) 16%,transparent);color:var(--milo-teal);font:inherit;font-weight:700;font-size:12px;padding:4px 10px;border-radius:999px;cursor:pointer;margin-bottom:4px}
.mdp-h{margin:0;font-size:24px;font-weight:800;letter-spacing:-.025em;line-height:1.15;cursor:text}
.mdp-ad-in{width:100%;font:inherit;font-size:22px;font-weight:800;letter-spacing:-.02em;background:var(--milo-card-raised);border:1px solid var(--milo-teal);border-radius:12px;color:var(--milo-ink);padding:6px 10px}
.mdp-sub{color:var(--milo-ink-dim);font-size:13.5px}
.mdp-grp{margin:14px 16px;background:var(--milo-card-raised);border-radius:18px;overflow:hidden}
.mdp-row{width:100%;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;font:inherit;font-size:14.5px;color:var(--milo-ink);background:none;border:0;cursor:pointer;text-align:left;min-height:50px}
.mdp-grp>*+*{border-top:1px solid var(--milo-line)}
.mdp-row>span{color:var(--milo-ink-dim);flex-shrink:0}.mdp-row>b{font-weight:700;display:flex;align-items:center;gap:8px;min-width:0;justify-content:flex-end}
.mdp-row em{font-style:normal;font-weight:600;color:var(--milo-ink-dim)}
.mdp-chev{font-style:normal;color:var(--milo-ink-dim);font-size:18px;line-height:1;transition:transform .15s}.mdp-row.acik .mdp-chev{transform:rotate(90deg)}
.mdp-kisa{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:180px}
.mdp-kirmizi{color:var(--milo-kirmizi,#FF6369)}
.mdp-duz{padding:4px 16px 16px;border-top:0!important;display:flex;flex-direction:column;gap:10px}
.mdp-gunler{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}
.mdp-gunsaat{margin-top:10px;display:flex;flex-wrap:wrap;gap:8px}.mdp-gunsaat-not{flex-basis:100%;font-size:12px;color:var(--milo-ink-dim)}.mdp-gunsaat label{display:flex;align-items:center;gap:6px;padding:4px 6px 4px 10px;border:1px solid var(--milo-line);border-radius:12px;font-weight:800;font-size:13px}.mdp-gunsaat input{border:0;background:transparent;color:var(--milo-ink);font:inherit;font-weight:700}
.mdp-gunler button,.mdp-cipler button{border:0;font:inherit;cursor:pointer;font-weight:700;color:var(--milo-ink-dim);background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));transition:background .15s,color .15s}
.mdp-gunler button{height:40px;border-radius:12px;font-size:13px}
.mdp-gunler button.on{background:var(--milo-ink);color:var(--milo-bg)}
.mdp-cipler{display:flex;flex-wrap:wrap;gap:6px}.mdp-cipler button{height:36px;padding:0 13px;border-radius:999px;font-size:13px}
.mdp-cipler button.on{background:var(--milo-teal);color:#fff}
.mdp-saat{display:flex;align-items:center;gap:10px}.mdp-saat span{color:var(--milo-ink-dim)}
.mdp-saat input{flex:1;min-width:0;height:46px;border-radius:12px;border:0;background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);font:inherit;font-size:17px;font-weight:800;padding:0 12px;font-variant-numeric:tabular-nums;color-scheme:dark}
.mdp-plan{width:100%;min-height:90px;border:0;border-radius:14px;background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);padding:12px 14px;font:inherit;font-size:14px;resize:vertical;box-sizing:border-box}
.mdp-sag{display:flex;justify-content:flex-end}
.mdp-kucuk,.mdp-kucuk2{height:38px;padding:0 16px;border-radius:12px;border:0;font:inherit;font-weight:800;font-size:13px;cursor:pointer;background:var(--milo-teal);color:#fff}
.mdp-kucuk:disabled{opacity:.45;cursor:default}.mdp-kucuk2{background:transparent;color:var(--milo-ink-dim)}
.mdp-tarihler{display:flex;gap:8px;overflow-x:auto;padding-bottom:2px}
.mdp-tarihler button{flex:0 0 58px;height:66px;border-radius:14px;border:1.5px solid transparent;background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);font:inherit;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px}
.mdp-tarihler b{font-size:18px;font-weight:800}.mdp-tarihler small{font-size:10.5px;color:var(--milo-ink-dim);font-weight:700}
.mdp-tarihler button.off{background:transparent;border:1.5px dashed var(--milo-kirmizi,#FF6369)}.mdp-tarihler button.off b{color:var(--milo-kirmizi,#FF6369);text-decoration:line-through}
.mdp-ipucu{font-size:12px;color:var(--milo-ink-dim)}
.mdp-lbl{padding:6px 22px 0;font-size:12px;font-weight:700;color:var(--milo-ink-dim);text-transform:uppercase;letter-spacing:.06em}
.mdp-kisi{display:flex;align-items:center;gap:12px;padding:6px 8px 6px 6px}.mdp-kisi.acik{background:color-mix(in srgb,var(--milo-teal) 10%,transparent)}
.mdp-kisi-ac{flex:1;min-width:0;display:flex;align-items:center;gap:12px;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer;padding:4px 4px 4px 10px;border-radius:12px}
.mdp-kisi-ac>div{flex:1;min-width:0}.mdp-yon{font-size:18px;font-weight:800}
.mdp-rzler{display:flex;flex-wrap:wrap;gap:4px;margin-top:3px}.mdp-rz{font-style:normal;font-size:11px;font-weight:800;padding:2px 8px;border-radius:999px;background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink-dim)}
.mdp-rz.yeni{color:var(--milo-teal)}.mdp-rz.son{color:var(--milo-sun)}.mdp-rz.bitti{color:var(--milo-ink-dim);opacity:.85}.mdp-rz.grup{color:var(--milo-kirmizi,#FF6369)}
.mdp-ara-bas{display:block;width:100%;text-align:left;border:0;background:none;font:inherit;padding:10px 16px 6px;font-size:11.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--milo-ink-dim)}.mdp-ara-ac{cursor:pointer}
.mdp-panel{padding:6px 14px 14px;display:flex;flex-direction:column;gap:10px;border-top:0!important;background:color-mix(in srgb,var(--milo-teal) 6%,transparent)}
.mdp-panel-bas{font-weight:800;font-size:13.5px}.mdp-panel-alt{display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap}
.mdp-islemler{display:grid;gap:6px}.mdp-islemler button,.mdp-hedefler button{display:grid;gap:2px;text-align:left;border:1px solid var(--milo-line);background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);font:inherit;border-radius:14px;padding:10px 12px;cursor:pointer;min-height:48px}
.mdp-islemler b,.mdp-hedefler b{font-size:14px;font-weight:800}.mdp-islemler small,.mdp-hedefler small{font-size:12px;color:var(--milo-ink-dim)}.mdp-islemler .tehlike b{color:var(--milo-kirmizi,#FF6369)}
.mdp-hedefler{display:grid;gap:6px;max-height:240px;overflow:auto}.mdp-hedefler button.on{border-color:var(--milo-teal);box-shadow:inset 0 0 0 1px var(--milo-teal)}.mdp-hedefler button.dolu small{color:var(--milo-sun)}
.mdp-tarih-in{height:42px;border-radius:12px;border:1px solid var(--milo-line);background:var(--milo-card-solid,var(--milo-opak,var(--milo-card)));color:var(--milo-ink);font:inherit;font-size:15px;padding:0 10px;color-scheme:dark;margin-top:6px}
.mdp-alan{display:grid;gap:6px}.mdp-alan>span{font-size:13px;font-weight:700}.mdp-alan small,.mdp-onay small{color:var(--milo-ink-dim);font-weight:600}
.mdp-onay{display:flex;gap:8px;align-items:flex-start;font-size:13px;font-weight:700}.mdp-onay input{width:18px;height:18px;margin-top:1px;accent-color:var(--milo-teal)}
.mdp-kisi>div{flex:1;min-width:0}.mdp-kisi b{display:block;font-size:14px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mdp-kisi small{display:block;color:var(--milo-ink-dim);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mdp-av{width:36px;height:36px;flex:0 0 36px;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;font-size:12.5px;font-weight:800;background:hsl(var(--h) 45% 22%);color:hsl(var(--h) 80% 82%)}
.mdp-nokta{width:8px;height:8px;border-radius:50%;flex-shrink:0}
.mdp-x{width:34px;height:34px;border-radius:50%;border:0;background:none;color:var(--milo-ink-dim);font-size:15px;cursor:pointer;flex-shrink:0}.mdp-x:hover{background:var(--milo-card-solid,var(--milo-opak))}
.mdp-ekle{width:100%;display:flex;align-items:center;gap:12px;padding:12px 16px;border:0;background:none;color:var(--milo-teal);font:inherit;font-weight:700;font-size:14.5px;cursor:pointer;text-align:left}
.mdp-ekle i{width:36px;height:36px;border-radius:50%;background:color-mix(in srgb,var(--milo-teal) 15%,transparent);display:inline-flex;align-items:center;justify-content:center;font-style:normal;font-size:20px}
.mdp-ekle-ic{padding:12px}.mdp-ekle-ic .msp-liste{grid-template-columns:minmax(0,1fr);max-height:280px}
.mdp-ekle-alt{display:flex;justify-content:flex-end;gap:6px;margin-top:10px}
.mdp-bos{padding:16px;color:var(--milo-ink-dim);font-size:13.5px}
.mdp-ft{padding:6px 16px 14px;display:flex;flex-direction:column;gap:6px;align-items:stretch}
.mdp-bitti{height:52px;border-radius:16px;border:0;background:var(--milo-teal);color:#fff;font:inherit;font-weight:800;font-size:15px;cursor:pointer}
.mdp-ft2{display:flex;justify-content:space-between}.mdp-ft2 button{border:0;background:none;font:inherit;font-weight:700;font-size:14px;color:var(--milo-ink-dim);padding:10px 6px;cursor:pointer}
.mdp-ft2 .mdp-sil{color:var(--milo-kirmizi,#FF6369)}
.mdp button:focus-visible,.mdp input:focus-visible,.mdp textarea:focus-visible{outline:2px solid var(--milo-teal);outline-offset:2px}
@media (prefers-reduced-motion:reduce){.mdp{animation:none}.mdp-chev{transition:none}}`;
    document.head.appendChild(st);
})();
