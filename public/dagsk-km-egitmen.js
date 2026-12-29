/* ⏱ Karışık Sınıf ana ekranı · eğitmen giriş / çıkış şeridi (v601, 2026-12-22). kme* önekli.
   Kullanıcı: "eğitmen giriş saatlerini de ayarlayabileceğim bir şey yap, Karışık Sınıf'ta ana ekranda" → seçtiği: "derste giriş/çıkış bas"
   + "ana ekranda küçük şerit" (KM ana ekranına yeni düğme kuralının bilinçli istisnası).
   · Şerit: bugün kim içeride (🟢 Ali 16:02), kim çıktı; dokun → pencere.
   · Pencere: her eğitmen için ▶ Girdim / ■ Çıktım (saat cihazdan, şimdi), ✏️ saat düzelt (giriş / çıkış), 🗑 sil.
     Yönetici herkes için basar (sunucu: elle ekle + PUT), eğitmen yalnız kendi için (giris / cikis). Saatler ⏱ Eğitmen Saatleri puantajına yazılır.
   · Sunucu: src/routes/milo/egitmen.ts (/api/egitmen-saat). Ortak saat kodu: egitmen-saat.js (megApi, megBen). */
const KME = { v: null, t: 0, yuk: false, duz: null, mesgul: false, z: null };
function kmeEsc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
function kmeSimdi() { const d = new Date(); return { tarih: d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'), saat: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') }; }
function kmeYon() { return typeof megYon === 'function' && megYon(); }
function kmeHesap() { return typeof megHesapVar === 'function' && megHesapVar(); }
function kmeIlk(ad) { return String(ad || '').split(/\s+/)[0]; }
async function kmeYukle() {
    if (KME.yuk || !kmeHesap() || typeof megApi !== 'function') return; KME.yuk = true;
    try { KME.v = await megApi('/egitmen-saat'); KME.t = Date.now(); } catch (e) { KME.v = KME.v || null; } finally { KME.yuk = false; }
    kmeSeritCiz(); if (document.getElementById('kme-pen')) kmePenCiz();
}
// bugünün kayıtları kişi kişi: yönetici bütün aktif eğitmenleri görür, eğitmen yalnız kendini
function kmeKisiler() {
    const v = KME.v; if (!v) return [];
    const bugun = v.bugun || kmeSimdi().tarih, kay = (v.kayitlar || []).filter(r => r.tarih === bugun), ben = v.ben || {};
    const l = kmeYon() ? (v.egitmenler || []).map(e => ({ id: e.id, ad: e.ad, rol: e.rol })) : [{ id: ben.id, ad: ben.ad, rol: ben.rol }];
    kay.forEach(r => { if (!l.some(x => x.id === r.kullanici_id)) l.push({ id: r.kullanici_id, ad: r.ad }); });
    return l.map(x => { const r = kay.filter(k => k.kullanici_id === x.id).sort((a, b) => a.giris.localeCompare(b.giris)); return Object.assign(x, { kay: r, acik: r.find(k => !k.cikis) || null }); })
        .sort((a, b) => (!!b.acik - !!a.acik) || (b.kay.length - a.kay.length) || String(a.ad).localeCompare(String(b.ad), 'tr'));
}
function kmeSeritCiz() {
    const p = document.getElementById('karisik-platform'); if (!p) return;
    let s = document.getElementById('kme-serit');
    if (!kmeHesap()) { if (s) s.remove(); return; }
    const l = kmeKisiler(), ic = l.filter(x => x.acik), cik = l.filter(x => !x.acik && x.kay.length);
    const parca = ic.map(x => '<span class="kme-c ic">🟢 ' + kmeEsc(kmeIlk(x.ad)) + ' <b>' + x.acik.giris + '</b></span>').concat(cik.slice(0, 4).map(x => { const r = x.kay[x.kay.length - 1]; return '<span class="kme-c">' + kmeEsc(kmeIlk(x.ad)) + ' ' + r.giris + '–' + r.cikis + '</span>'; }));
    const top = KME.v && KME.v.toplanti && KME.v.toplanti.gunler ? ['c', 'a', 'h'].find(x => megTopSonraki(KME.v.toplanti.gunler, x, KME.v.bugun) === KME.v.bugun) : null; // 🗓 toplantı günü: şeritte tek parça
    if (top) parca.unshift('<span class="kme-c">🗓 Toplantı <b>' + kmeEsc(KME.v.toplanti.gunler[top].saat) + '</b></span>');
    const html = '<button type="button" id="kme-serit" class="kme-serit" onclick="kmeAc()" aria-label="Eğitmen giriş çıkış saatleri"><span class="kme-b">⏱ Eğitmenler</span>'
        + (KME.v ? (parca.length ? parca.join('') : '<span class="kme-bos">bugün giriş yok · dokun, Girdim de</span>') : '<span class="kme-bos">yükleniyor…</span>') + '<span class="kme-ok">›</span></button>';
    if (s) s.outerHTML = html; else { const k = document.getElementById('km-sinif-karti'); if (k) k.insertAdjacentHTML('beforebegin', html); else p.insertAdjacentHTML('afterbegin', html); }
    kmeCss();
}
function kmeSerit() { kmeSeritCiz(); if (!KME.v || Date.now() - KME.t > 30000) kmeYukle(); clearInterval(KME.z); KME.z = setInterval(() => { const p = document.getElementById('karisik-platform'); if (!p || p.style.display === 'none') { clearInterval(KME.z); return; } kmeYukle(); }, 60000); }
function kmeAc() {
    if (document.getElementById('kme-pen')) return; const d = document.createElement('div'); d.id = 'kme-pen'; d.className = 'kme-pen'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Eğitmen giriş çıkış');
    d.onclick = (e) => { if (e.target === d) kmeKapat(); }; document.body.appendChild(d); KME.duz = null; kmePenCiz(); kmeYukle();
}
function kmeKapat() { const d = document.getElementById('kme-pen'); if (d) d.remove(); KME.duz = null; }
function kmePenCiz() {
    const d = document.getElementById('kme-pen'); if (!d) return; const l = kmeKisiler(), yon = kmeYon(), ben = (KME.v && KME.v.ben) || {}, s = kmeSimdi();
    const satir = (x) => {
        const kendi = x.id === ben.id, yetki = yon || kendi, kay = x.kay.map(r => KME.duz === r.id
            ? '<div class="kme-duz"><label>Giriş<input type="time" id="kme-g" value="' + r.giris + '"></label><label>Çıkış<input type="time" id="kme-c" value="' + (r.cikis || '') + '"></label><button class="kme-btn ana" onclick="kmeKaydet(' + r.id + ')">💾 Kaydet</button><button class="kme-btn" onclick="KME.duz=null; kmePenCiz()">Vazgeç</button><button class="kme-btn sil" onclick="kmeSil(' + r.id + ')" aria-label="Kaydı sil">🗑</button></div>'
            : '<span class="kme-k' + (r.cikis ? '' : ' ic') + '">' + r.giris + ' → ' + (r.cikis || 'içeride') + (yetki ? ' <button class="kme-ufak" onclick="KME.duz=' + r.id + '; kmePenCiz()" aria-label="Saati düzelt">✏️</button>' : '') + '</span>').join('');
        const btn = !yetki ? '' : x.acik ? '<button class="kme-btn cik" onclick="kmeCikis(' + x.id + ')" ' + (KME.mesgul ? 'disabled' : '') + '>■ Çıktım</button>' : '<button class="kme-btn gir" onclick="kmeGiris(' + x.id + ')" ' + (KME.mesgul ? 'disabled' : '') + '>▶ Girdim</button>';
        return '<div class="kme-sat' + (x.acik ? ' ic' : '') + '"><div class="kme-ad"><b>' + kmeEsc(x.ad) + (kendi ? ' <small>(sen)</small>' : '') + '</b><div class="kme-kl">' + (kay || '<span class="kme-k bos">bugün kayıt yok</span>') + '</div></div>' + btn + '</div>';
    };
    d.innerHTML = '<div class="kme-kutu"><div class="kme-ust"><h3>⏱ Eğitmen giriş / çıkış</h3><button class="kme-x" onclick="kmeKapat()" aria-label="Kapat">✕</button></div>'
        + '<p class="kme-alt">Bugün ' + s.tarih.split('-').reverse().join('.') + ' · saat şimdi <b>' + s.saat + '</b>. Girdim / Çıktım o anki saati yazar; ✏️ ile düzelt. Saatler ⏱ Eğitmen Saatleri puantajına gider.' + (yon ? '' : ' Yalnız kendi saatini girebilirsin.') + '</p>'
        + (KME.v ? (l.length ? l.map(satir).join('') : '<div class="kme-k bos">Eğitmen hesabı yok.</div>') : '<div class="kme-k bos">Yükleniyor…</div>') + '</div>';
}
async function kmeIs(f, ok) { if (KME.mesgul) return; KME.mesgul = true; kmePenCiz(); try { await f(); if (ok && typeof showToast === 'function') showToast(ok, 'success'); KME.duz = null; } catch (e) { if (typeof showToast === 'function') showToast(typeof megHata === 'function' ? megHata(e) : 'Kaydedilemedi', 'error'); } finally { KME.mesgul = false; } await kmeYukle(); }
function kmeKisi(id) { return kmeKisiler().find(x => x.id === id); }
function kmeGiris(id) {
    const x = kmeKisi(id), ben = (KME.v && KME.v.ben) || {}, s = kmeSimdi(); if (!x) return;
    kmeIs(() => (id === ben.id ? megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'giris' }) }) : megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'elle', kullaniciId: id, tarih: s.tarih, giris: s.saat, cikis: null }) })), '▶ ' + kmeIlk(x.ad) + ' girdi · ' + s.saat);
}
function kmeCikis(id) {
    const x = kmeKisi(id), ben = (KME.v && KME.v.ben) || {}, s = kmeSimdi(); if (!x || !x.acik) return; const r = x.acik, c = s.saat <= r.giris ? null : s.saat;
    if (!c) { if (typeof showToast === 'function') showToast('Çıkış saati girişten sonra olmalı — ✏️ ile düzelt', 'warning'); return; }
    kmeIs(() => (id === ben.id ? megApi('/egitmen-saat', { method: 'POST', body: JSON.stringify({ islem: 'cikis' }) }) : megApi('/egitmen-saat/' + r.id, { method: 'PUT', body: JSON.stringify({ tarih: r.tarih, giris: r.giris, cikis: c, not: r.not_metin || '' }) })), '■ ' + kmeIlk(x.ad) + ' çıktı · ' + c);
}
function kmeKaydet(rid) {
    const r = ((KME.v && KME.v.kayitlar) || []).find(k => k.id === rid); if (!r) return; const g = (document.getElementById('kme-g') || {}).value, c = (document.getElementById('kme-c') || {}).value || null;
    if (!g) { if (typeof showToast === 'function') showToast('Giriş saati boş olamaz', 'warning'); return; }
    if (c && c <= g) { if (typeof showToast === 'function') showToast('Çıkış saati girişten sonra olmalı', 'warning'); return; }
    kmeIs(() => megApi('/egitmen-saat/' + rid, { method: 'PUT', body: JSON.stringify({ tarih: r.tarih, giris: g, cikis: c, not: r.not_metin || '' }) }), '✏️ Saat düzeltildi · ' + g + (c ? '–' + c : ''));
}
function kmeSil(rid) {
    const r = ((KME.v && KME.v.kayitlar) || []).find(k => k.id === rid); if (!r) return; const sil = () => kmeIs(() => megApi('/egitmen-saat/' + rid, { method: 'DELETE' }), '🗑 Kayıt silindi');
    if (typeof onayIste === 'function') onayIste('<b>' + kmeEsc(r.ad) + '</b> · ' + r.giris + (r.cikis ? '–' + r.cikis : '') + ' kaydı silinsin mi?', sil, 'Sil'); else if (confirm('Kayıt silinsin mi?')) sil();
}
function kmeCss() {
    if (document.getElementById('kme-css')) return; const s = document.createElement('style'); s.id = 'kme-css';
    s.textContent = '#karisik-platform:not(.ks-ana-acik) .kme-serit{display:none}.kme-serit{display:flex;align-items:center;gap:6px;flex-wrap:nowrap;overflow:hidden;margin:8px 10px 0;padding:6px 10px;min-height:40px;border-radius:12px;border:1px solid var(--border-color,rgba(255,255,255,.12));background:rgba(255,255,255,.04);color:inherit;font:inherit;cursor:pointer;text-align:left;flex-shrink:0}'
        + '.kme-b{font-weight:800;font-size:13px;white-space:nowrap}.kme-c{font-size:12.5px;white-space:nowrap;padding:3px 8px;border-radius:999px;background:rgba(255,255,255,.07)}.kme-c.ic{background:rgba(63,191,95,.16);color:#7ee29a}.kme-bos{font-size:12.5px;opacity:.65;white-space:nowrap}.kme-ok{margin-left:auto;opacity:.6;font-size:18px}'
        + '.kme-pen{position:fixed;inset:0;z-index:30010;background:rgba(6,8,10,.72);display:grid;place-items:center;padding:14px}.kme-kutu{width:100%;max-width:560px;max-height:88vh;overflow:auto;background:var(--card-bg,#1d2024);border-radius:16px;padding:16px 18px;display:grid;gap:8px;color:var(--text-main,#f4f5f7)}'
        + '.kme-ust{display:flex;justify-content:space-between;align-items:center}.kme-ust h3{margin:0;font-size:19px}.kme-x{min-width:44px;min-height:44px;border-radius:10px;border:1px solid rgba(255,255,255,.15);background:transparent;color:inherit;font-size:16px;cursor:pointer}.kme-alt{margin:0;font-size:12.5px;opacity:.75}'
        + '.kme-sat{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:12px;background:rgba(255,255,255,.04)}.kme-sat.ic{box-shadow:inset 0 0 0 1.5px rgba(63,191,95,.55)}.kme-ad{flex:1;min-width:0}.kme-ad b{font-size:15px}.kme-ad small{opacity:.6;font-weight:600}.kme-kl{display:flex;flex-wrap:wrap;gap:6px;margin-top:4px}'
        + '.kme-k{font-size:12.5px;padding:2px 8px;border-radius:8px;background:rgba(255,255,255,.07);display:inline-flex;align-items:center;gap:4px}.kme-k.ic{background:rgba(63,191,95,.16)}.kme-k.bos{background:none;opacity:.6;padding:0}.kme-ufak{border:0;background:none;cursor:pointer;font-size:13px;padding:2px 4px;min-width:28px;min-height:28px}'
        + '.kme-btn{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid rgba(255,255,255,.18);background:transparent;color:inherit;font-weight:800;font-size:14px;cursor:pointer;white-space:nowrap}.kme-btn.gir{background:#3fbf5f;border-color:#3fbf5f;color:#08130b}.kme-btn.cik{background:#e8483f;border-color:#e8483f;color:#fff}.kme-btn.ana{background:#ff7a1a;border-color:#ff7a1a;color:#1b1206}.kme-btn.sil{min-width:44px}.kme-btn:disabled{opacity:.5;cursor:wait}'
        + '.kme-duz{display:flex;flex-wrap:wrap;gap:6px;align-items:end;width:100%}.kme-duz label{display:grid;font-size:11.5px;gap:2px}.kme-duz input{min-height:40px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.25);color:inherit;padding:0 8px;font:inherit}';
    document.head.appendChild(s);
}
window.kmeSerit = kmeSerit; window.kmeAc = kmeAc; window._kmeIc = { KME, kmeKisiler, kmeYukle };
