/* 🧰 MILO bakım (v693, 2027-01-01, kullanıcı: "Önerdiklerin olsun"): DAĞ'daki Silinenler, Yedek, aylık aidat bildirimi ve kâr zarar PDF'inin
   Milo karşılığı. Sunucu: src/routes/milo/bakim.ts (hepsi yalnız yönetici). PDF çizimi ortak: /dagsk-para.js prKarZararPdf. */
const MBK = { sil: null, yedek: null, is: false };
const mbkZaman = t => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
const mbkAlan = k => miloAktifSekme === k ? document.getElementById('milo-icerik') : null;
const mbkYol = x => encodeURIComponent(x.grup) + '/' + encodeURIComponent(x.ad);

// ---------------- Silinenler
async function mbkSilinenAc() { MBK.sil = (await miloApi('/silinen')).silinenler; mbkSilinenCiz(); }
function mbkSilinenCiz() {
    let a = mbkAlan('silinenler'); if (!a) return; let l = MBK.sil || [];
    a.innerHTML = '<div class="mbk"><p>Sildiğin üye burada durur. Geri alınca kartı, yoklaması ve ödemeleriyle birlikte yerine döner.</p>'
        + (l.length ? '<div class="mbk-kart">' + l.map((x, i) => '<div class="mbk-sat"><div><b>' + miloEsc(x.ad) + '</b><small>' + miloEsc(x.grup) + ' · ' + mbkZaman(x.t) + (x.kim ? ' · ' + miloEsc(x.kim) + ' sildi' : '') + '</small></div><span><button class="ana" onclick="mbkGeriAl(' + i + ')">Geri al</button><button onclick="mbkKaldir(' + i + ')">Kaldır</button></span></div>').join('') + '</div>'
            : '<div class="mbk-bos">Silinen üye yok.</div>') + '<small class="mbk-not">1 Ocak 2027\'den önce silinenler burada görünmez.</small></div>';
}
async function mbkGeriAl(i) {
    let x = MBK.sil[i]; if (!x || MBK.is) return; MBK.is = true;
    try { await miloApi('/silinen/' + mbkYol(x) + '/restore', { method: 'POST' }); showToast(x.ad + ' geri alındı.', 'success'); miloUyeler = (await miloApi('/members')).members; miloKomutaYenile(); }
    catch (e) { showToast(/409/.test(e.message) ? 'Bu grupta aynı isimde bir üye var.' : 'Geri alınamadı, bağlantını kontrol et.', 'error'); }
    MBK.is = false; mbkSilinenAc().catch(() => {});
}
function mbkKaldir(i) {
    let x = MBK.sil[i]; if (!x) return;
    onayIste('<b>' + miloEsc(x.ad) + '</b> Silinenler\'den de kaldırılsın mı? Kartı artık geri alınamaz.', async () => {
        try { await miloApi('/silinen/' + mbkYol(x), { method: 'DELETE' }); await mbkSilinenAc(); } catch (e) { showToast('Kaldırılamadı, bağlantını kontrol et.', 'error'); }
    }, 'Kaldır');
}

// ---------------- Yedek
const mbkGunAd = g => new Date(g.slice(0, 10) + 'T12:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });
async function mbkYedekAc() { MBK.yedek = (await miloApi('/yedek')).yedekler; mbkYedekCiz(); }
function mbkYedekCiz() {
    let a = mbkAlan('yedek'); if (!a) return; let l = MBK.yedek || [];
    a.innerHTML = '<div class="mbk"><p>Her gece kendiliğinden yedek alınır, son 14 gün durur. Bir şey ters giderse o güne dönebilirsin.</p>'
        + '<div class="mbk-dug"><button class="ana" onclick="mbkYedekAl()">Şimdi yedek al</button><button onclick="document.getElementById(\'mbk-dosya\').click()">Dosyadan geri yükle</button><input type="file" id="mbk-dosya" accept=".json,application/json" hidden onchange="mbkDosya(this)"></div>'
        + (l.length ? '<div class="mbk-kart">' + l.map((x, i) => '<div class="mbk-sat"><div><b>' + (x.gun.endsWith('o') ? 'Son geri yüklemeden önceki hal' : mbkGunAd(x.gun)) + '</b><small>' + mbkZaman(x.t) + ' · ' + x.uye + ' üye</small></div><span><button onclick="mbkIndir(' + i + ')">İndir</button><button class="tehlike" onclick="mbkYukle(' + i + ')">Geri yükle</button></span></div>').join('') + '</div>' : '<div class="mbk-bos">Henüz yedek yok.</div>')
        + '<small class="mbk-not">Yedekte üyeler, yoklama, aidat, gelir ve gider, program, dersler ve eğitmen saatleri var. Giriş hesapları, PIN\'ler ve fotoğraflar yok; geri yükleme onlara dokunmaz. İndirdiğin dosyada ailelerin telefonları ve ödemeler yazar, kimseyle paylaşma.</small></div>';
}
async function mbkYedekAl() {
    if (MBK.is) return; MBK.is = true; showToast('Yedek alınıyor…', 'info');
    try { MBK.yedek = (await miloApi('/yedek', { method: 'POST' })).yedekler; mbkYedekCiz(); showToast('Yedek alındı.', 'success'); } catch (e) { showToast('Yedek alınamadı, bağlantını kontrol et.', 'error'); }
    MBK.is = false;
}
async function mbkIndir(i) {
    let x = MBK.yedek[i]; if (!x) return;
    try {
        let b = new Blob([JSON.stringify(await miloApi('/yedek/' + x.gun))], { type: 'application/json' }), a = document.createElement('a');
        a.href = URL.createObjectURL(b); a.download = 'milo-yedek-' + x.gun + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    } catch (e) { showToast('İndirilemedi, bağlantını kontrol et.', 'error'); }
}
function mbkSor(ad, yol, govde) {
    onayIste('<b>' + miloEsc(ad) + '</b> geri yüklensin mi?<br><small>O yedekten sonra girilen her şey (yoklama, ödeme, üye) silinir. Şimdiki hal önce saklanır; listeden geri dönebilirsin.</small>', async () => {
        if (MBK.is) return; MBK.is = true; showToast('Geri yükleniyor…', 'info');
        try { await miloApi('/yedek/' + yol + '/restore', { method: 'POST', body: govde || '{}' }); showToast('Geri yüklendi, sayfa yenileniyor.', 'success'); setTimeout(() => location.reload(), 1200); }
        catch (e) { showToast(/400/.test(e.message) ? 'Bu dosya bir Milo yedeği değil.' : 'Geri yüklenemedi, hiçbir şey değişmedi.', 'error'); }
        MBK.is = false;
    }, 'Geri yükle');
}
function mbkYukle(i) { let x = MBK.yedek[i]; if (x) mbkSor(x.gun.endsWith('o') ? 'Son geri yüklemeden önceki hal' : mbkGunAd(x.gun) + ' yedeği', x.gun); }
async function mbkDosya(el) { let f = el.files[0]; el.value = ''; if (!f) return; let m = await f.text(); if (!/"MILO_FITT_KIDS"/.test(m.slice(0, 200))) return showToast('Bu dosya bir Milo yedeği değil.', 'error'); mbkSor(f.name, 'dosya', m); }

// ---------------- 🔔 aylık aidat bildirimi (panel: yonetim-panel.js bildirimHTML)
let _mbkBil = null, _mbkBilIs = null;
MP_PANEL.bildirim = {
    gun() { if (!_mbkBil && !_mbkBilIs && mpYon()) _mbkBilIs = miloApi('/bildirim').then(d => { _mbkBil = d; if (d.gun && document.getElementById('ap-bl-gun')) apYenile(); }).catch(() => {}).then(() => { _mbkBilIs = null; }); return _mbkBil ? _mbkBil.gun : 0; },
    async gunYaz(g) { let d = await miloApi('/bildirim', { method: 'PUT', body: JSON.stringify({ gun: g }) }); _mbkBil = Object.assign(_mbkBil || {}, { gun: d.gun }); },
    async aboneOl() {
        if (!('serviceWorker' in navigator) || !('PushManager' in window)) return { ok: false, reason: 'unsupported' };
        if (await Notification.requestPermission() !== 'granted') return { ok: false, reason: 'denied' };
        let reg = await navigator.serviceWorker.register('/milo/sw.js', { scope: '/milo/' }), w = reg.installing || reg.waiting;
        if (!reg.active && w) await new Promise(r => w.addEventListener('statechange', () => { if (w.state === 'activated') r(); }));
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
            let k = (await miloApi('/bildirim')).anahtar, s = k.replace(/-/g, '+').replace(/_/g, '/'); s += '='.repeat((4 - s.length % 4) % 4);
            sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: Uint8Array.from(atob(s), c => c.charCodeAt(0)) });
        }
        await miloApi('/bildirim/abone', { method: 'POST', body: JSON.stringify({ subscription: sub.toJSON() }) });
        return { ok: true };
    },
    deneme: () => miloApi('/bildirim/deneme', { method: 'POST' })
};
// Bildirime dokununca: ödemeyenler listesi (kilit varsa önce PIN)
function mbkBildirimGit() { let n = 0, z = setInterval(() => { if (miloOturumAcik && miloUyeler.length) { clearInterval(z); if (mpYon()) miloYonetimAdaptor().git('aidat', { liste: 'bekleyen' }); } else if (++n > 600) clearInterval(z); }, 300); }
if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', e => { if (e.data && e.data.source === 'milo-push') mbkBildirimGit(); });
if (/[?&]git=aidat\b/.test(location.search)) { history.replaceState(null, '', location.pathname); mbkBildirimGit(); }

// ---------------- 📄 kâr zarar PDF'i
function aidatKarZararPdf(ay) {
    return prKarZararPdf({
        ay: ay || prBuAy(), T: _miloTrTranslit, baslik: _miloKurumsalBaslikCiz, alt: _miloKurumsalAltBilgiCiz, pdf: _miloYeniPdfAl, dosya: 'Milo-kar-zarar-', tahmin: mbkTahmin,
        gruplar: [...new Set(miloUyeler.map(u => u.grup))].sort((a, b) => a.localeCompare(b, 'tr')).map(g => ({ ad: g, uyeler: miloUyeler.filter(u => u.grup === g).map(u => u.ad) }))
    });
}
function mbkTahmin() { // DAĞ aidatTahmin ile aynı kural: son 3 ayın en az ikisini ödeyen = düzenli
    let bu = prBuAy(), s = prAyE(bu, 1), son3 = [0, -1, -2].map(n => prAyE(bu, n)), A = miloAidatPanelAdaptor(), t = { ay: s, beklenen: 0, duzenli: 0, risk: 0, riskKisi: 0, paketli: 0, odenmisTutar: 0 }; A.hazirla(bu);
    A.kisiler().forEach(k => {
        let d = aidatDB[k.ad]; if (k.muaf || !d) return; if (d[s] && d[s].odendi) { t.odenmisTutar += +d[s].tutar || 0; return; }
        let tutar = +A.aylik(k, s) || 0; if (son3.filter(a => d[a] && d[a].odendi).length >= 2) { t.duzenli++; t.beklenen += tutar; } else { t.riskKisi++; t.risk += tutar; }
    });
    return t;
}

(function () {
    let st = document.createElement('style');
    st.textContent = '.mbk{max-width:760px;margin:0 auto;color:var(--milo-ink)}.mbk p{margin:0 0 14px;font-size:14px;line-height:1.5;color:var(--milo-ink-dim)}'
        + '.mbk-kart{background:var(--milo-card);border:1px solid var(--milo-line);border-radius:16px;overflow:hidden}.mbk-sat{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 14px}.mbk-sat+.mbk-sat{border-top:1px solid var(--milo-line)}'
        + '.mbk-sat>div{flex:1 1 200px;min-width:0}.mbk-sat>span{display:flex;gap:8px}.mbk-sat b{display:block;font-size:15px;overflow-wrap:anywhere}.mbk-sat small{font-size:12.5px;color:var(--milo-ink-dim)}'
        + '.mbk button{min-height:44px;padding:0 14px;border-radius:12px;border:1px solid var(--milo-line);background:transparent;color:var(--milo-ink);font:inherit;font-size:14px;font-weight:700;cursor:pointer}.mbk button.ana{border-color:var(--milo-teal);color:var(--milo-teal)}.mbk button.tehlike{color:#f87171}html.milo-tema-sade .mbk button.tehlike{color:#b91c1c}'
        + '.mbk-dug{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}.mbk-bos{padding:28px;text-align:center;color:var(--milo-ink-dim);background:var(--milo-card);border-radius:16px}.mbk-not{display:block;margin-top:14px;font-size:12.5px;line-height:1.5;color:var(--milo-ink-dim)}';
    document.head.appendChild(st);
})();
