/* ================================================================================================
   ⏱️ KOŞU KRONOMETRESİ (v631, 2026-12-24) — özel ders (Furkan'ın hedefi sprint). Antrenör telefonla bitişte durur.
   • Başlatma: "Sesli start" (hazır, dikkat, rastgele 1–2,5 sn sonra düdük; süre düdükten başlar, refleks de içinde) ya da "Elle" (iki dokunuş).
   • Her koşu kendiliğinden kaydolur, yanlışsa ✕. Kayıt: ozel_ders 'kos|g|ad|tarih' { g, ad, tarih, d:[{id,m,s,e}], t } (e: 1 elle başlatma).
     20 m'nin günlük en iyisi fiziksel teste de yazılır (t-sprint20). Veli mesajında ve aylık karnede (veliRapor.ts) görünür.
   • Süre pointerdown'ın kendi zaman damgasından ölçülür. Mesafeye göre olamayacak kadar kısa süre (m/11 sn altı) kaydedilmez.
   ================================================================================================ */
const KRO_M = [10, 20, 30, 40];
let _kro = null, _kroRaf = 0, _kroZ = [], _kroKilit = null, _kroGm = null;
function kroSn(s) { return s == null ? '—' : s.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
function kroKayitlar(k) { const d = ozdDepo(), on = 'kos|' + k + '|'; return Object.keys(d).filter((x) => x.indexOf(on) === 0 && d[x] && (d[x].d || []).length).map((x) => d[x]).sort((a, b) => a.tarih < b.tarih ? -1 : 1); }
function kroGunler(k, m) { return kroKayitlar(k).map((r) => ({ tarih: r.tarih, l: r.d.filter((x) => x.m === m).map((x) => x.s) })).filter((r) => r.l.length).map((r) => ({ tarih: r.tarih, s: Math.min(...r.l), n: r.l.length })); }
function kroEnIyi(k, m) { const g = kroGunler(k, m); return g.length ? Math.min(...g.map((x) => x.s)) : null; }
function kroMesafe() { let m = 20; try { m = +localStorage.getItem('dag_kro_m') || 20; } catch (e) { } return KRO_M.indexOf(m) >= 0 ? m : 20; }
function kroElleMi() { try { return localStorage.getItem('dag_kro_elle') === '1'; } catch (e) { return false; } }
function kroYaz(k, fn) {
    const [g, ad] = ozdAyir(k), t = ozdBugun(), an = 'kos|' + k + '|' + t, r = JSON.parse(JSON.stringify(ozdDepo()[an] || { g, ad, tarih: t, d: [] })), once20 = Math.min(...r.d.filter((x) => x.m === 20).map((x) => x.s)); fn(r); ozdYaz(an, r);
    // 20 m: günün en iyisi fiziksel teste (elle yazılmış farklı bir değer varsa ona dokunma)
    const b = Math.min(...r.d.filter((x) => x.m === 20).map((x) => x.s)), ta = 'test|' + k + '|' + t, q = JSON.parse(JSON.stringify(ozdDepo()[ta] || { g, ad, tarih: t, olcum: {} })), v = q.olcum['t-sprint20'];
    if (b !== once20 && (v == null || Math.abs(v - once20) < 0.006)) { if (isFinite(b)) q.olcum['t-sprint20'] = b; else delete q.olcum['t-sprint20']; ozdYaz(ta, q); }
}
/* ---------------- grafik: gün gün en iyi süre (tek seri) ---------------- */
function kroGrafik(k, m) {
    const l = kroGunler(k, m).slice(-10); if (l.length < 2) return ''; const W = 340, H = 150, v = l.map((x) => x.s), a = Math.min(...v), b = Math.max(...v), p = Math.max(.1, (b - a) * .25), y0 = a - p, y1 = b + p, x = (i) => 44 + i * (W - 74) / (l.length - 1), y = (s) => 14 + (y1 - s) / (y1 - y0) * (H - 44), en = v.indexOf(a), gun = (t) => new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
    return `<svg class="kro-gr" viewBox="0 0 ${W} ${H}" role="img" aria-label="${m} metre, gün gün en iyi süre: ${l.map((q) => gun(q.tarih) + ' ' + kroSn(q.s)).join(', ')}">${[b, a].filter((q, i) => !i || b - a > .01).map((q) => `<line x1="44" x2="${W - 30}" y1="${y(q)}" y2="${y(q)}" class="iz"/><text x="38" y="${y(q) + 4}" text-anchor="end">${kroSn(q)}</text>`).join('')}<polyline points="${l.map((q, i) => x(i) + ',' + y(q.s)).join(' ')}"/>${l.map((q, i) => `<g><title>${gun(q.tarih)}: ${kroSn(q.s)} sn, ${q.n} koşu</title><circle cx="${x(i)}" cy="${y(q.s)}" r="16" fill="transparent"/><circle cx="${x(i)}" cy="${y(q.s)}" r="${i === en ? 6 : 4.5}" class="nk"/></g>${i === 0 || i === l.length - 1 ? `<text x="${x(i)}" y="${H - 6}" text-anchor="middle">${gun(q.tarih)}</text>` : ''}`).join('')}</svg>`;
}
function kroPanelHTML(k) {
    kroCss(); const ke = ozdEsc(k).replace(/'/g, "\\'"), var1 = KRO_M.filter((m) => kroGunler(k, m).length), m = var1.indexOf(_kroGm) >= 0 ? _kroGm : var1.indexOf(20) >= 0 ? 20 : var1[0], g = m ? kroGunler(k, m) : [], ilk = g[0], en = m && kroEnIyi(k, m);
    return `<section class="ozd-panel kro-panel"><div class="ozd-p-bas"><h3>⏱️ Koşu süreleri ${typeof yeniRozet === 'function' ? yeniRozet('2027-01-24') : ''}</h3><button class="ozd-btn ozd-ana" onclick="kroAc('${ke}')">⏱️ Kronometreyi aç</button></div>
      ${!m ? '<p class="ozd-not">Bitiş çizgisinde dur, telefonla süre tut. Her koşu kaydolur, gelişimi burada çizilir.</p>' : `<div class="kro-sec">${var1.map((x) => `<button class="${x === m ? 'aktif' : ''}" aria-pressed="${x === m}" onclick="_kroGm=${x};ozdCiz()">${x} m<b>${kroSn(kroEnIyi(k, x))}</b></button>`).join('')}</div>${kroGrafik(k, m)}
      <p class="ozd-not">${m} metre: en iyi ${kroSn(en)} sn${g.length > 1 ? en < ilk.s - .004 ? `, ilk güne göre ${kroSn(ilk.s - en)} sn daha hızlı. Çizgi aşağı indikçe hızlanıyor.` : '. Çizgi aşağı indikçe hızlanıyor.' : '. İkinci ölçüm gününde grafik çizilir.'}</p>`}</section>`;
}
/* ---------------- tam ekran kronometre ---------------- */
function kroBip(f, s, gec) { if (typeof ozdDinBip === 'function') ozdDinBip(f, s, gec); }
function kroAc(k) {
    kroKapat(); kroCss(); _kro = { k, m: kroMesafe(), elle: kroElleMi(), faz: 'hazir', bas: 0, sonuc: null, bitti: 0 };
    const e = document.createElement('div'); e.id = 'kro'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-label', 'Koşu kronometresi'); (document.fullscreenElement || document.body).appendChild(e);
    e.addEventListener('pointerdown', (ev) => { const b = ev.target.closest('[data-buyuk]'); if (b && !(ev.button > 0)) { ev.preventDefault(); kroDokun(ev.timeStamp); } });
    try { navigator.wakeLock && navigator.wakeLock.request('screen').then((w) => { if (_kro) _kroKilit = w; else w.release(); }).catch(() => { }); } catch (x) { } kroCiz();
}
function kroTemizle() { _kroZ.forEach(clearTimeout); _kroZ = []; cancelAnimationFrame(_kroRaf); }
function kroKapat() { kroTemizle(); const e = document.getElementById('kro'); if (e) e.remove(); try { if (_kroKilit) _kroKilit.release(); } catch (x) { } _kroKilit = null; const v = _kro; _kro = null; if (v) try { ozdCiz(); } catch (x) { } }
function kroDokun(t) {
    const a = _kro; if (!a) return; const z = t > 0 && Math.abs(performance.now() - t) < 1000 ? t : performance.now();
    if (a.faz === 'kosu') {
        const s = Math.round((z - a.bas) / 10) / 100; if (s < a.m / 11) { a.uyari = 'Çok erken dokundun, süre devam ediyor.'; const u = document.getElementById('kro-uyari'); if (u) u.textContent = a.uyari; return; }
        kroTemizle(); const once = kroEnIyi(a.k, a.m), id = Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36); kroYaz(a.k, (r) => { r.d.push(Object.assign({ id, m: a.m, s }, a.elle ? { e: 1 } : {})); });
        a.faz = 'son'; a.sonuc = { s, once, id }; a.bitti = Date.now(); kroBip(once == null || s < once ? 1320 : 880, .25); if (once != null && s < once) kroBip(1760, .35, .2); return kroCiz();
    }
    if (a.faz === 'bekle') { kroTemizle(); a.faz = 'hazir'; return kroCiz(); }
    a.sonuc = null; a.uyari = '';
    if (a.elle) { a.faz = 'kosu'; a.bas = z; kroBip(1100, .12); return kroCiz(); }
    a.faz = 'bekle'; a.soz = 'Yerine geç'; kroCiz(); kroBip(520, .15);
    _kroZ.push(setTimeout(() => { if (!_kro) return; a.soz = 'Hazır'; kroBip(520, .15); kroCiz(); }, 1800), setTimeout(() => { if (!_kro) return; a.faz = 'kosu'; a.bas = performance.now(); kroBip(1400, .5); kroCiz(); }, 3300 + Math.random() * 1500));
}
function kroSil(id) { kroYaz(_kro.k, (r) => { r.d = r.d.filter((x) => x.id !== id); }); if (_kro.sonuc && _kro.sonuc.id === id) { _kro.sonuc = null; _kro.faz = 'hazir'; } kroCiz(); }
function kroSec(m) { if (_kro.faz === 'kosu' || _kro.faz === 'bekle') return; _kro.m = m; _kro.faz = 'hazir'; _kro.sonuc = null; try { localStorage.setItem('dag_kro_m', m); } catch (e) { } kroCiz(); }
function kroTur(e) { if (_kro.faz === 'kosu' || _kro.faz === 'bekle') return; _kro.elle = !!e; try { localStorage.setItem('dag_kro_elle', e ? '1' : '0'); } catch (x) { } kroCiz(); }
function kroCiz() {
    const e = document.getElementById('kro'), a = _kro; if (!e || !a) return; cancelAnimationFrame(_kroRaf); const mesgul = a.faz === 'kosu' || a.faz === 'bekle', bug = ((ozdDepo()['kos|' + a.k + '|' + ozdBugun()] || {}).d || []).filter((x) => x.m === a.m), en = kroEnIyi(a.k, a.m), r = a.sonuc, rekor = r && (r.once == null || r.s < r.once);
    const ic = a.faz === 'kosu' ? '<b class="kro-say" id="kro-say">0,0</b><span>Bitişte dokun</span><small id="kro-uyari" role="alert"></small>' : a.faz === 'bekle' ? `<b class="kro-soz">${a.soz}</b><span>Düdükle çık! Vazgeçmek için dokun</span>` : a.faz === 'son' && r ? `<b class="kro-say">${kroSn(r.s)}</b><span>${r.once == null ? 'İlk süre kaydedildi' : rekor ? '🏆 Yeni rekor! ' + kroSn(r.once - r.s) + ' sn daha hızlı' : 'En iyisine ' + kroSn(r.s - r.once) + ' sn uzakta'}</span><small>Yeni koşu için dokun · <i id="kro-din"></i></small>` : `<b class="kro-soz">${a.elle ? 'Başlat' : 'Sesli start'}</b><span>${a.elle ? 'Koşu başlarken dokun, bitişte bir daha dokun' : 'Dokun: hazırlan, hazır, düdük. Bitişte bir daha dokun'}</span>`;
    e.className = a.faz + (rekor && a.faz === 'son' && r.once != null ? ' rekor' : '');
    e.innerHTML = `<div class="kro-ust"><b>⏱️ ${ozdEsc(ozdIlkAd(ozdAyir(a.k)[1]))}</b><span>${en != null ? 'En iyi ' + kroSn(en) : ''}</span><button onclick="kroKapat()">✕ Kapat</button></div>
      <div class="kro-ayar"><div role="group" aria-label="Mesafe">${KRO_M.map((m) => `<button ${mesgul ? 'disabled' : ''} aria-pressed="${m === a.m}" onclick="kroSec(${m})">${m} m</button>`).join('')}</div><div role="group" aria-label="Başlatma"><button ${mesgul ? 'disabled' : ''} aria-pressed="${!a.elle}" onclick="kroTur(0)">📢 Sesli start</button><button ${mesgul ? 'disabled' : ''} aria-pressed="${a.elle}" onclick="kroTur(1)">👆 Elle</button></div></div>
      <button class="kro-buyuk" data-buyuk aria-live="polite">${ic}</button>
      <div class="kro-alt">${bug.length ? bug.map((x, i) => `<span class="${x.s === en ? 'en' : ''}">${i + 1}. <b>${kroSn(x.s)}</b><button ${mesgul ? 'disabled' : ''} onclick="kroSil('${x.id}')" aria-label="${i + 1}. koşuyu sil">✕</button></span>`).join('') : '<small>Telefonla tutulan süre 0,1–0,2 sn oynayabilir. Hep aynı kişi tutsun, aynı start seçilsin.</small>'}</div>`;
    if (a.faz === 'kosu') { const s = document.getElementById('kro-say'), dn = () => { if (!s.isConnected) return; s.textContent = Math.max(0, (performance.now() - a.bas) / 1000).toLocaleString('tr-TR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }); _kroRaf = requestAnimationFrame(dn); }; dn(); }
    else if (a.faz === 'son') { const s = document.getElementById('kro-din'); let o = ''; const dn = () => { if (!s || !s.isConnected) return; const n = Math.floor((Date.now() - a.bitti) / 1000), y = 'dinlenme ' + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0'); if (y !== o) s.textContent = o = y; _kroRaf = requestAnimationFrame(dn); }; dn(); }
}
document.addEventListener('keydown', (ev) => { if (!_kro) return; if (ev.key === ' ' || ev.key === 'Enter') { if (ev.repeat) return ev.preventDefault(); const h = ev.target && ev.target.closest && ev.target.closest('#kro button:not([data-buyuk])'); if (h) return; ev.preventDefault(); ev.stopImmediatePropagation(); kroDokun(ev.timeStamp); } else if (ev.key === 'Escape') { ev.stopImmediatePropagation(); kroKapat(); } }, true);
function kroVeliSatir(k, tarih) { const r = ozdDepo()['kos|' + k + '|' + tarih]; if (!r || !(r.d || []).length) return []; return ['', '⏱️ *Koşu süreleri:*'].concat(KRO_M.filter((m) => r.d.some((x) => x.m === m)).map((m) => { const b = Math.min(...r.d.filter((x) => x.m === m).map((x) => x.s)), o = kroGunler(k, m).filter((x) => x.tarih < tarih).map((x) => x.s), e = o.length ? Math.min(...o) : null; return '• ' + m + ' metre: ' + kroSn(b) + ' sn' + (e != null && b < e ? ' 🏆 yeni rekor (önceki ' + kroSn(e) + ')' : e != null ? ' (rekoru ' + kroSn(e) + ')' : ''); })); }
function kroCss() {
    if (document.getElementById('kro-css')) return; const s = document.createElement('style'); s.id = 'kro-css'; s.textContent = `
.kro-sec{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.kro-sec button{min-height:48px;padding:6px 14px;border-radius:12px;border:1.5px solid var(--border-color);background:transparent;color:var(--text-primary);font:inherit;font-size:12.5px;font-weight:700;cursor:pointer}.kro-sec b{display:block;font-size:18px;font-variant-numeric:tabular-nums}.kro-sec button.aktif{border-color:var(--accent-orange)}
.kro-gr{display:block;width:100%;max-width:460px;margin:8px 0 0}.kro-gr text{fill:var(--text-muted);font-size:12px;font-family:inherit}.kro-gr .iz{stroke:var(--border-color);stroke-width:1}.kro-gr polyline{fill:none;stroke:var(--accent-orange);stroke-width:2;stroke-linejoin:round}.kro-gr .nk{fill:var(--accent-orange);stroke:var(--bg-panel);stroke-width:2}
#kro{position:fixed;inset:0;z-index:100600;display:flex;flex-direction:column;gap:10px;padding:max(12px,env(safe-area-inset-top)) 14px max(14px,env(safe-area-inset-bottom));background:#101418;color:#fff;font-family:inherit;user-select:none;-webkit-user-select:none}#kro button{font-family:inherit;color:#fff;cursor:pointer;transform:none!important}#kro button:disabled{opacity:.4}
.kro-ust{display:flex;align-items:center;gap:12px;font-size:19px}.kro-ust span{flex:1;text-align:right;font-weight:700;font-variant-numeric:tabular-nums;color:#ffd23f}.kro-ust button{min-height:44px;padding:0 14px;border:0;border-radius:12px;background:rgba(255,255,255,.14);font-size:15px;font-weight:800}
.kro-ayar{display:flex;gap:10px;flex-wrap:wrap}.kro-ayar>div{display:flex;gap:4px;flex:1 1 auto;padding:4px;border-radius:14px;background:rgba(255,255,255,.08)}.kro-ayar button{flex:1;min-height:44px;padding:0 10px;border:0;border-radius:11px;background:none;font-size:15px;font-weight:800;white-space:nowrap}#kro .kro-ayar button[aria-pressed=true]{background:#fff;color:#101418}
#kro .kro-buyuk{flex:1;min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;padding:16px;border:0;border-radius:26px;background:#ff6a1a;color:#1d0d02;touch-action:none;text-align:center}.kro-buyuk span{font-size:clamp(17px,4.6vw,28px);font-weight:800}.kro-buyuk small{min-height:1.3em;font-size:16px;font-weight:700}.kro-buyuk i{font-style:normal;font-variant-numeric:tabular-nums}
.kro-say{font-size:clamp(84px,27vw,240px);line-height:1;font-weight:900;font-variant-numeric:tabular-nums;letter-spacing:-.03em}.kro-soz{font-size:clamp(44px,13vw,110px);line-height:1.05;font-weight:900}#kro.bekle .kro-buyuk{background:#ffd23f}#kro.kosu .kro-buyuk{background:#1fae5b;color:#02190b}#kro.son .kro-buyuk{background:#27323c;color:#fff}#kro.rekor .kro-buyuk{background:#ffd23f;color:#241a00}
.kro-alt{display:flex;gap:8px;flex-wrap:wrap;min-height:46px;max-height:24vh;overflow:auto;align-items:center}.kro-alt small{font-size:13.5px;opacity:.8}.kro-alt span{display:flex;align-items:center;gap:6px;padding-left:12px;border-radius:12px;background:rgba(255,255,255,.1);font-size:14px;font-variant-numeric:tabular-nums}.kro-alt b{font-size:18px}.kro-alt span.en b{color:#ffd23f}.kro-alt button{width:44px;height:44px;border:0;background:none;font-size:15px;opacity:.75}
@media (max-height:480px){.kro-say{font-size:34vh}.kro-soz{font-size:20vh}#kro .kro-buyuk{min-height:0;gap:4px}}`; document.head.appendChild(s);
}
