/* 🔒 Aidat kilidini kolay açma (v681, 2027-01-01). Kullanıcı: "Face ID ya da parmak izi olsun, yanına 9 noktalı desen; PIN yedek kalsın."
 * DAĞ ve Milo ortak. Kulüp kendi PIN kutusunu verir (akSar), bu dosya önüne Face ID + deseni koyar. Denetim sunucuda: src/routes/aidatKilit.ts.
 * Adaptör akKur({ kulup, ad, uid(), api(yol, govde, metod), hata(r), bildir(m, tur), acildi() }); acildi = kilidi aç ve ekranı çiz. */
const AK = { Y: null, izin: null, izinZ: 0, yon: null, yonU: null, mod: null, soru: null, soruZ: 0, mesgul: false, iste: false, cizim: '', oto: false, pencere: null };
const akDestek = () => !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext);
const akAnahtar = () => 'ak_' + AK.Y.kulup + '_' + AK.Y.uid();
function akYerel(d) { let k = akAnahtar(), e = {}; try { e = JSON.parse(localStorage.getItem(k) || '{}') || {}; if (d) { Object.assign(e, d); localStorage.setItem(k, JSON.stringify(e)); } } catch (x) {} return e; }
function akKur(Y) { AK.Y = Y; }
const akBuf = s => { let b = s.replace(/-/g, '+').replace(/_/g, '/'); b = atob(b + '==='.slice((b.length + 3) % 4)); return Uint8Array.from(b, c => c.charCodeAt(0)).buffer; };
const akB64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const akApi = (y, g, m) => AK.Y.api(y, g, m).catch(() => ({ ok: false, status: 0, data: {} }));
const akBildir = (m, t) => AK.Y.bildir(m, t || 'success');
// Sunucudan gelen son bilgi cihazda durur: kilit ekranı beklemeden doğru haliyle açılır.
function akYontem() { let u = AK.Y.uid(); if (!AK.yon || AK.yonU !== akAnahtar()) { AK.yon = Object.assign({ desen: false, desenKapali: false, pk: [] }, akYerel().yon); AK.yonU = akAnahtar(); AK.soru = null; AK.mod = null; } return u ? AK.yon : { desen: false, pk: [] }; }
const akPkVar = () => akDestek() && akYontem().pk.length > 0;
const akDesenVar = () => akYontem().desen && !akYontem().desenKapali;
function akYontemYukle() {
    return akApi('/aidat-yontem').then(r => {
        if (!r.ok) return; let eski = JSON.stringify(AK.yon); AK.yon = { desen: !!r.data.desen, desenKapali: !!r.data.desenKapali, pk: r.data.pk || [] }; AK.yonU = akAnahtar(); akYerel({ yon: AK.yon });
        if (JSON.stringify(AK.yon) !== eski) akTazele();
    });
}
function akSoruAl() { if (AK.soru && Date.now() - AK.soruZ < 4 * 60000) return Promise.resolve(AK.soru); return akApi('/aidat-pk/baslat', {}).then(r => { if (!r.ok) return null; AK.soru = r.data; AK.soruZ = Date.now(); return r.data; }); }

// ---------------------------------------------------------------- kilit ekranı
const akKilitIk = '<svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3M12 14.5v2"/></svg>';
const akYuzIk = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M9 9.500v1M15 9.500v1M12 9.500v3h-1M9 15c1.800 1.300 4.200 1.300 6 0"/></svg>';
const akYeni = () => new Date().toLocaleDateString('sv') <= '2027-01-30' ? ' <i class="dag-yeni">YENİ</i>' : '';
const akDesenHTML = () => '<div class="ak-desen" data-ak-desen role="img" aria-label="Desen alanı. Ekran okuyucuyla PIN kullan.">' + '<i></i>'.repeat(9) + '<svg viewBox="0 0 300 300" aria-hidden="true"><polyline points=""/></svg></div>';
function akHizliHTML() {
    let pk = akPkVar(), de = akDesenVar();
    return '<span class="ak-ik">' + akKilitIk + '</span><h3>Aidat kilitli</h3><p data-ak-m aria-live="polite">' + (pk && de ? 'Yüzünle, parmağınla ya da deseninle aç.' : pk ? 'Yüzünle ya da parmağınla aç.' : 'Desenini çiz.') + '</p>'
        + (pk ? '<button type="button" class="ak-ana" data-ak="yuz">' + akYuzIk + 'Face ID / parmak izi</button>' : '') + (de ? akDesenHTML() : '');
}
function akSar(pinHTML) {
    akCss(); akYontem(); if (AK.iste) AK.mod = 'pin';
    let hizli = akPkVar() || akDesenVar(), mod = hizli && AK.mod !== 'pin' ? 'hizli' : 'pin';
    setTimeout(() => { if (!AK.Y.uid()) return; akYontemYukle(); akOto(); }, 0);
    return '<div class="ak" id="ak" data-mod="' + mod + '"><div class="ak-h">' + (hizli ? akHizliHTML() : '') + '</div><div class="ak-p">' + pinHTML + '</div>' + akAltHTML() + '</div>';
}
function akAltHTML() {
    return '<div class="ak-alt"><button type="button" class="ak-gec ak-pinle" data-ak="mod" data-m="pin">PIN ile aç</button><button type="button" class="ak-gec ak-hizla" data-ak="mod" data-m="hizli"' + (akPkVar() || akDesenVar() ? '' : ' hidden') + '>' + (akDesenVar() ? 'Face ID / desenle aç' : 'Face ID ile aç') + '</button>'
        + (AK.iste ? '<p class="ak-not">PIN\'ini gir, kolay açma ayarı hemen gelir.</p>' : '<button type="button" class="ak-gec" data-ak="iste">Face ID / desen ayarla' + akYeni() + '</button>') + '</div>';
}
function akTazele() { // ekran açıkken bilgi değişti: PIN kutusuna dokunmadan yenile
    let k = document.getElementById('ak'); if (!k || AK.cizim || AK.mesgul) return; let hizli = akPkVar() || akDesenVar(), pinDolu = [...k.querySelectorAll('.ak-p input')].some(i => i.value) || k.querySelector('.ak-p .dolu');
    k.querySelector('.ak-h').innerHTML = hizli ? akHizliHTML() : ''; k.dataset.mod = hizli && AK.mod !== 'pin' && !pinDolu ? 'hizli' : 'pin'; k.querySelector('.ak-alt').outerHTML = akAltHTML(); akOto();
}
function akMesaj(m, hata) { (AK.pencere || document).querySelectorAll('[data-ak-m]').forEach(e => { e.textContent = m; e.classList.toggle('hata', !!hata); }); }
// Bu cihaz tanıtılmışsa Face ID kilit ekranıyla birlikte kendiliğinden sorulur (ekran başına bir kez; kapatılırsa düğme durur)
function akOto() {
    let k = document.getElementById('ak'); if (!k || k.dataset.oto || k.dataset.mod !== 'hizli' || !akPkVar()) return; k.dataset.oto = '1';
    akSoruAl().then(s => { let a = navigator.userActivation; if (s && akYontem().pk.includes(akYerel().id) && document.getElementById('ak') === k && k.dataset.mod === 'hizli' && !document.hidden && !AK.cizim && (!a || a.isActive)) akYuz(true); });
}
async function akYuz(sessiz) {
    if (AK.mesgul) return; AK.mesgul = true;
    try {
        let r = await akImza(); if (!r) return akMesaj('Bağlantı yok. Tekrar dene ya da PIN ile aç.', true);
        if (r.ok) return akAc(); if (r.status === 401 || r.status === 403) akYontemYukle();
        akMesaj(r.status === 429 ? AK.Y.hata(r) : 'Açılamadı. Tekrar dene ya da PIN ile aç.', true);
    } catch (e) { if (!sessiz) akMesaj('Face ID / parmak izi tamamlanmadı. Tekrar dene ya da PIN ile aç.', true); }
    finally { AK.mesgul = false; }
}
async function akImza(izin) {
    let s = izin ? await akApi('/aidat-pk/baslat', { izin }).then(r => r.ok ? r.data : null) : await akSoruAl(); if (!s) return null; AK.soru = null;
    let c = await navigator.credentials.get({ publicKey: { challenge: akBuf(s.challenge), rpId: s.rpId, userVerification: 'required', timeout: 60000, allowCredentials: s.idler.map(id => ({ type: 'public-key', id: akBuf(id) })) } });
    let r = await akApi('/aidat-pk/bitir', { id: c.id, clientDataJSON: akB64(c.response.clientDataJSON), authenticatorData: akB64(c.response.authenticatorData), signature: akB64(c.response.signature), izin });
    if (r.ok) akYerel({ id: c.id }); return r;
}
function akAc() { let f = AK.pencere && AK.pencere.akSonra; akKapat(); AK.mod = null; AK.iste = false; AK.Y.acildi(f); }
// Kulübün PIN kutusu doğru PIN'i sunucudan geçirince çağırır: 10 dk'lık izinle Face ID / desen kurulabilir.
function akPinOldu(d) {
    AK.izin = d && d.izin || null; AK.izinZ = Date.now(); AK.mod = null; if (AK.yon) AK.yon.desenKapali = false;
    let iste = AK.iste; AK.iste = false; if (!AK.izin || !AK.Y.uid()) return;
    akYontemYukle().then(() => { let y = akYontem(); if (iste || (!y.desen && !y.pk.length && !akYerel().sonra)) akAyar(); });
}

// ---------------------------------------------------------------- pencere (profil kartı gibi yerlerden açma + ayar)
function akPencere(ic, ad) {
    akCss(); akKapat(); let p = document.createElement('div'); p.className = 'ak-pen'; p.innerHTML = '<div class="ak-kutu" role="dialog" aria-modal="true" aria-label="' + ad + '">' + ic + '</div>';
    p.akDon = document.activeElement; document.body.appendChild(p); AK.pencere = p; let b = p.querySelector('button'); if (b) b.focus({ preventScroll: true }); return p;
}
function akKapat() { let p = AK.pencere; AK.pencere = null; AK.cizim = ''; AK.ilk = null; if (p) { p.remove(); try { if (p.akDon && p.akDon.isConnected) p.akDon.focus({ preventScroll: true }); } catch (e) {} } }
const akHizliVar = () => !!AK.Y && !!AK.Y.uid() && (akPkVar() || akDesenVar());
const akDugme = f => akHizliVar() ? '<button type="button" class="ap-btn ana" data-ak="pencere" data-f="' + f + '">' + (akPkVar() ? 'Face ID' : '') + (akPkVar() && akDesenVar() ? ' / ' : '') + (akDesenVar() ? (akPkVar() ? 'desen' : 'Desen') : '') + ' ile aç</button>' : '';
function akAyar() {
    let y = akYontem(), bu = y.pk.includes(akYerel().id);
    akPencere('<h3>Aidatı kolay aç' + akYeni() + '</h3><p data-ak-m aria-live="polite">PIN her zaman yedek olarak çalışır.</p>'
        + (akDestek() ? '<div class="ak-s"><span><b>Face ID / parmak izi</b><small>' + (bu ? 'Bu cihazda açık' : 'Bu cihaz için kapalı') + '</small></span>' + (bu ? '<b class="ak-ok">✓</b>' : '<button type="button" data-ak="yuzekle">Ekle</button>') + '</div>' : '')
        + '<div class="ak-s"><span><b>9 noktalı desen</b><small>' + (y.desen ? 'Açık, bütün cihazlarında geçerli' : 'Kapalı') + '</small></span><span class="ak-sb">' + (y.desen ? '<button type="button" data-ak="desensil">Kaldır</button>' : '') + '<button type="button" data-ak="desenkur">' + (y.desen ? 'Değiştir' : 'Belirle') + '</button></span></div>'
        + '<button type="button" class="ak-ana" data-ak="bitti">' + (y.desen || y.pk.length ? 'Bitti' : 'Şimdi değil') + '</button>', 'Aidatı kolay aç');
}
async function akYuzEkle() {
    if (AK.mesgul) return; AK.mesgul = true; let izin = AK.izin;
    try {
        if (AK.varOlan) { let r = await akImza(izin); AK.varOlan = false; if (!r || !r.ok) return akMesaj(r ? AK.Y.hata(r) : 'Bağlantı yok, tekrar dene.', true); }
        else {
            let b = await akApi('/passkey/kayit-baslat', { izin }); if (!b.ok) return akMesaj(b.status === 403 ? 'Süre doldu. Kilidi yeniden PIN ile açıp tekrar dene.' : AK.Y.hata(b), true);
            let c = await navigator.credentials.create({ publicKey: { challenge: akBuf(b.data.challenge), rp: { id: b.data.rpId, name: AK.Y.ad }, user: { id: akBuf(b.data.kullaniciId), name: b.data.ad + ' · ' + AK.Y.ad, displayName: b.data.ad + ' · ' + AK.Y.ad }, pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'required', requireResidentKey: true, userVerification: 'required' }, excludeCredentials: (b.data.mevcut || []).map(id => ({ type: 'public-key', id: akBuf(id) })), attestation: 'none', timeout: 60000 } });
            let pk = c.response.getPublicKey && c.response.getPublicKey(); if (!pk) return akMesaj('Bu tarayıcı eski, güncellemen gerekiyor.', true);
            let r = await akApi('/passkey/kayit-bitir', { id: c.id, clientDataJSON: akB64(c.response.clientDataJSON), publicKey: akB64(pk), alg: c.response.getPublicKeyAlgorithm(), izin }); if (!r.ok) return akMesaj(AK.Y.hata(r), true);
            akYerel({ id: c.id });
        }
        await akYontemYukle(); akBildir('Face ID / parmak izi bu cihazda açıldı'); akAyar();
    } catch (e) {
        if (e && e.name === 'InvalidStateError') { AK.varOlan = true; let d = AK.pencere && AK.pencere.querySelector('[data-ak="yuzekle"]'); if (d) d.textContent = 'Onayla'; akMesaj('Bu cihaz giriş için zaten kayıtlı. Aidatta da kullanmak için Onayla\'ya dokun.'); }
        else akMesaj('Tamamlanmadı. Tekrar deneyebilirsin.', true);
    } finally { AK.mesgul = false; }
}
function akDesenKur() { akPencere('<h3>Desenini çiz</h3><p data-ak-m aria-live="polite">Parmağını kaldırmadan en az 6 noktayı birleştir.</p><div class="ak-kur">' + akDesenHTML() + '</div><button type="button" class="ak-gec" data-ak="ayar">Vazgeç</button>', 'Desen belirle'); AK.ilk = null; }
async function akDesenYaz(d) {
    let r = await akApi('/aidat-desen', { desen: d, izin: AK.izin }, 'PUT');
    if (!r.ok) { AK.ilk = null; return akMesaj(r.status === 403 ? 'Süre doldu. Kilidi yeniden PIN ile açıp tekrar dene.' : AK.Y.hata(r), true); }
    await akYontemYukle(); akBildir(d ? 'Desen kaydedildi' : 'Desen kaldırıldı'); akAyar();
}
async function akDesenBitti(d, kur) {
    if (AK.mesgul || !d) return;
    if (d.length < 6) return d.length > 1 ? akMesaj(kur ? 'Çok kısa. En az 6 noktayı birleştir.' : 'Desen en az 6 noktadan geçer, yeniden çiz.', true) : null;
    AK.mesgul = true;
    try {
        if (kur) { if (!AK.ilk) { AK.ilk = d; return akMesaj('Onaylamak için aynı deseni bir daha çiz.'); } if (AK.ilk !== d) { AK.ilk = null; return akMesaj('İkisi aynı değil. Baştan çiz.', true); } return await akDesenYaz(d); }
        let r = await akApi('/aidat-desen', { desen: d }); if (r.ok) return akAc();
        if (r.status === 423 || r.status === 404) { AK.yon.desenKapali = r.status === 423; AK.yon.desen = r.status === 423; akYerel({ yon: AK.yon }); let pk = akPkVar(); if (AK.pencere) akKapat(); AK.mesgul = false; AK.mod = pk ? null : 'pin'; akTazele(); return akBildir(r.status === 423 ? '5 yanlış desen: desen kapandı. PIN ile açınca yeniden çalışır.' : 'Desen kaldırılmış, PIN ile aç.', 'error'); }
        if (r.status === 401 && r.data.error === 'yanlis-desen') { let k = (AK.pencere || document).querySelector('[data-ak-desen]'); if (k) { k.classList.remove('salla'); void k.offsetWidth; k.classList.add('salla'); } return akMesaj('Desen yanlış. ' + r.data.kalan + ' hakkın kaldı.', true); }
        akMesaj(r.status ? AK.Y.hata(r) : 'Bağlantı yok, tekrar dene.', true);
    } finally { AK.mesgul = false; }
}

// ---------------------------------------------------------------- desen çizimi: kilit ekranında çizgi GÖSTERİLMEZ, kurarken görünür
let akA = null; // { k: alan, r: kutu, d: desen, x, y }
function akNokta(x, y) { let s = akA.r.width / 3, c = Math.floor((x - akA.r.left) / s), q = Math.floor((y - akA.r.top) / s); if (c < 0 || c > 2 || q < 0 || q > 2) return 0; return Math.hypot(x - akA.r.left - (c + .5) * s, y - akA.r.top - (q + .5) * s) < s * .33 ? q * 3 + c + 1 : 0; }
function akEkle(n) {
    if (!n || akA.d.includes(n)) return; let o = +akA.d.slice(-1);
    if (o) { let a = [(o - 1) % 3, Math.floor((o - 1) / 3)], b = [(n - 1) % 3, Math.floor((n - 1) / 3)], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (m[0] % 1 === 0 && m[1] % 1 === 0) { let t = m[1] * 3 + m[0] + 1; if (!akA.d.includes(t)) akA.d += t; } } // aradan geçilen nokta da sayılır
    akA.d += n; AK.cizim = akA.d; let i = akA.k.children[n - 1]; i.classList.remove('bas'); void i.offsetWidth; i.classList.add('bas'); if (navigator.vibrate) navigator.vibrate(8);
    if (akA.kur) { [...akA.d].forEach(t => akA.k.children[t - 1].classList.add('dolu')); akA.k.querySelector('polyline').setAttribute('points', [...akA.d].map(t => ((t - 1) % 3 * 100 + 50) + ',' + (Math.floor((t - 1) / 3) * 100 + 50)).join(' ')); }
}
function akGez(x, y) { let n = Math.max(1, Math.ceil(Math.hypot(x - akA.x, y - akA.y) / 8)); for (let i = 1; i <= n; i++) akEkle(akNokta(akA.x + (x - akA.x) * i / n, akA.y + (y - akA.y) * i / n)); akA.x = x; akA.y = y; } // hızlı çizimde nokta atlanmasın
document.addEventListener('pointerdown', e => {
    let k = e.target.closest && e.target.closest('[data-ak-desen]'); if (!k || akA || AK.mesgul || e.button > 0) return; e.preventDefault();
    k.querySelectorAll('.dolu').forEach(i => i.classList.remove('dolu')); k.querySelector('polyline').setAttribute('points', '');
    akA = { k, id: e.pointerId, r: k.getBoundingClientRect(), d: '', x: e.clientX, y: e.clientY, kur: !!k.closest('.ak-kur') }; try { k.setPointerCapture(e.pointerId); } catch (x) {} akGez(e.clientX, e.clientY);
});
document.addEventListener('pointermove', e => { if (akA && e.pointerId === akA.id) (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(o => akGez(o.clientX, o.clientY)); });
['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, e => { if (!akA || e.pointerId !== akA.id) return; let a = akA; akA = null; AK.cizim = ''; if (t === 'pointerup') akDesenBitti(a.d, a.kur); }));
document.addEventListener('keydown', e => { if (e.key === 'Escape' && AK.pencere) { e.stopPropagation(); akKapat(); } }, true);
document.addEventListener('click', e => {
    if (AK.pencere && e.target === AK.pencere && !AK.ilk) return akKapat();
    let b = e.target.closest && e.target.closest('[data-ak]'); if (!b) return; let a = b.dataset.ak, k = document.getElementById('ak');
    if (a === 'yuz') akYuz(); else if (a === 'yuzekle') akYuzEkle(); else if (a === 'desenkur') akDesenKur(); else if (a === 'ayar') akAyar(); else if (a === 'kapat') akKapat();
    else if (a === 'bitti') { akYerel({ sonra: 1 }); akKapat(); }
    else if (a === 'desensil') { if (confirm('Desen kaldırılsın mı?')) akDesenYaz(null); }
    else if (a === 'pencere') { let p = akPencere(akHizliHTML() + '<button type="button" class="ak-gec" data-ak="kapat">PIN ile aç</button>', 'Aidat kilidi'); p.akSonra = b.dataset.f; if (akPkVar()) akSoruAl(); }
    else if (k && (a === 'mod' || a === 'iste')) { if (a === 'iste') AK.iste = true; AK.mod = a === 'iste' ? 'pin' : b.dataset.m; k.dataset.mod = AK.mod; k.querySelector('.ak-alt').outerHTML = akAltHTML(); if (AK.mod === 'pin') { let i = k.querySelector('.ak-p input'); if (i) i.focus({ preventScroll: true }); } else if (akPkVar()) akSoruAl(); }
});
function akCss() {
    if (document.getElementById('ak-css')) return; let s = document.createElement('style'); s.id = 'ak-css';
    s.textContent = `
.ak{--akv:#d4a73a;max-width:420px;margin:0 auto}.ak-h,.ak-kutu{display:flex;flex-direction:column;align-items:center;text-align:center;color:var(--text-main)}.ak[data-mod=pin] .ak-h,.ak[data-mod=hizli] .ak-p,.ak[data-mod=pin] .ak-pinle,.ak[data-mod=hizli] .ak-hizla,.ak [hidden]{display:none!important}
.ak-h{padding-top:18px}.ak-ik{width:60px;height:60px;border-radius:18px;display:grid;place-items:center;background:rgba(212,167,58,.15);color:#c9992b}
.ak h3,.ak-kutu h3{margin:12px 0 4px;font-size:20px;font-weight:800;color:var(--text-main)}.ak-h p,.ak-kutu p{margin:0 0 14px;font-size:14px;line-height:1.45;color:var(--text-muted);min-height:20px;max-width:290px;text-wrap:balance}.ak-h p.hata,.ak-kutu p.hata{color:#e5605d;font-weight:700}
.ak button,.ak-pen button{font-family:inherit;touch-action:manipulation;cursor:pointer;transform:none!important}
.ak .ak-ana,.ak-pen .ak-ana{display:flex;align-items:center;justify-content:center;gap:10px;width:min(100%,284px);min-height:54px;border:0;border-radius:16px;background:#d4a73a;color:#17130a;font-size:17px;font-weight:800;margin:0}
.ak-alt{display:flex;flex-direction:column;align-items:center}.ak .ak-gec,.ak-pen .ak-gec{min-height:44px;border:0;background:none;color:var(--text-muted);font-size:14.5px;font-weight:700;padding:0 14px;margin:0}.ak .ak-pinle,.ak .ak-hizla{color:var(--text-main)}.ak-not{margin:6px 0;font-size:14px;color:var(--text-muted);text-align:center}
.ak-kur{width:100%}.ak-desen{position:relative;display:grid;grid-template-columns:repeat(3,1fr);width:min(100%,264px);aspect-ratio:1;margin:10px auto 4px;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer}.ak-desen i{display:grid;place-items:center}.ak-desen i::before{content:'';width:18px;height:18px;border-radius:50%;background:var(--text-muted)}.ak-desen i.dolu::before{background:#d4a73a}.ak-desen i.bas::before{animation:akBas .22s}.ak-desen svg{position:absolute;inset:0;pointer-events:none}.ak-desen polyline{fill:none;stroke:#d4a73a;stroke-width:7;stroke-linecap:round;stroke-linejoin:round;opacity:.8}.ak-desen.salla{animation:akSalla .35s}
@keyframes akBas{50%{transform:scale(1.5)}}@keyframes akSalla{25%{transform:translateX(-8px)}50%{transform:translateX(7px)}75%{transform:translateX(-4px)}}
.ak-pen{position:fixed;inset:0;z-index:90000;background:rgba(0,0,0,.62);display:grid;place-items:center;padding:16px;overflow:auto}.ak-kutu{width:min(100%,380px);box-sizing:border-box;background:var(--milo-opak,var(--bg-panel-solid,var(--ak-zemin,#1c1b19)));border:1px solid var(--border-color);border-radius:22px;padding:18px}body.light-theme .ak-kutu{--ak-zemin:#fff}
.ak-s{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:10px 0;border-top:1px solid var(--border-color);text-align:left}.ak-s b,.ak-s small{display:block}.ak-s small{font-size:13px;color:var(--text-muted)}.ak-s button{min-height:44px;padding:0 14px;border-radius:12px;border:1.5px solid #d4a73a;background:none;color:var(--text-main);font-size:14.5px;font-weight:700;margin:0}.ak-sb{display:flex;gap:6px}.ak-sb button:first-child:not(:last-child){border-color:var(--border-color)}.ak-ok{color:#3fae72;font-size:22px;padding:0 12px}.ak-s+.ak-ana{margin-top:12px}
.ak :focus-visible,.ak-pen :focus-visible{outline:2px solid #d4a73a;outline-offset:2px}
@media(max-height:760px) and (max-width:699px){.ak-h{padding-top:4px}.ak-ik{width:44px;height:44px}.ak h3{margin-top:6px}.ak-h p{margin-bottom:8px}.ak-desen{width:216px;margin-top:4px}}
@media(prefers-reduced-motion:reduce){.ak-desen.salla,.ak-desen i.bas::before{animation:none}}`;
    document.head.appendChild(s);
}

// 👉 Para sekmeleri arasında parmakla kaydırma (v684, DAĞ + Milo): sola = sonraki, sağa = önceki. Uçlarda bir şey olmaz.
// a: { satir: sekme satırının id'si, sira: [anahtar], simdi(), git(anahtar) }. Satır ekranda yoksa (kilitli, başka ekran) çalışmaz.
// Karışmaz: yana kayan tablo, yazı alanı, Velilere haber kartı (kendi kaydırması var), ekran kenarı (telefonun geri hareketi), iki parmak.
function sekmeKaydirKur(a) {
    let st = document.createElement('style'), b = null, kap = () => { let s = document.getElementById(a.satir); return s && s.parentElement; };
    st.textContent = ':has(> #' + a.satir + '){touch-action:pan-y pinch-zoom}'; document.head.appendChild(st);
    let uygun = (h, k) => {
        if (!k || !h.closest || !(k.contains(h) || h.contains(k)) || /* kısa içeriğin altındaki boş alan da sayılır */ h.closest('input,textarea,select,[contenteditable="true"],canvas,#uh-kart')) return false;
        let o = document.activeElement; if (o && k.contains(o) && /^(INPUT|TEXTAREA)$/.test(o.tagName) && o.type !== 'search') return false; // yazılan kaybolmasın
        if (k.contains(h)) for (let e = h; e && e !== k; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return false;
        return true;
    };
    document.addEventListener('touchstart', e => {
        let t = e.touches[0]; b = null;
        if (e.touches.length === 1 && t.clientX > 24 && t.clientX < innerWidth - 24 && uygun(e.target, kap())) b = { x: t.clientX, y: t.clientY, z: Date.now() };
    }, { passive: true });
    document.addEventListener('touchcancel', () => { b = null; }, { passive: true });
    document.addEventListener('touchend', e => {
        let s = b, t = e.changedTouches[0]; b = null; if (!s || e.touches.length) return;
        let dx = t.clientX - s.x, dy = t.clientY - s.y; if (Math.abs(dx) < 60 || Math.abs(dx) < Math.abs(dy) * 1.7 || Date.now() - s.z > 900 || String(getSelection())) return;
        let i = a.sira.indexOf(a.simdi()), y = a.sira[i + (dx < 0 ? 1 : -1)]; if (i < 0 || !y) return;
        a.git(y); let k = kap(); if (!k) return;
        for (let p = k; p; p = p.parentElement) if (p.scrollTop) p.scrollTop = 0; // yeni sekme baştan görünsün
        if (k.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) k.animate([{ transform: 'translateX(' + (dx < 0 ? 28 : -28) + 'px)', opacity: .35 }, { transform: 'none', opacity: 1 }], { duration: 170, easing: 'ease-out' });
    }, { passive: true });
}
