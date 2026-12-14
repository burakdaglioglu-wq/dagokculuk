/* ================================================================================================
   🏅 MADALYA ONUR KÖŞESİ (v554, 2026-12-15). Kullanıcı: "madalya alanları onurlandırma vakti yapalım; molalarda sporcuların
   isimleri ve attığı skor kartları dolansın; karışık sınıfa böyle bir köşe".
   Tam ekran (TV'ye yansıt) slayt gösterisi: bitmiş yarışma turları (meta yz_arsiv) gün gün → her grup için açılış kartı,
   sporcular tek tek (fotoğraf/baş harf, madalya, ad, toplam, seri seri skor kartı, ok dağılımı, olumlu söz), sonra 🥉 🥈 🥇 ve
   podyum. Altta günün bütün sporcuları sürekli kayan şeritte döner.
   - Madalya: elemesi olan turda eleme sonucu (Şampiyon / Finalist / Bronz), yoksa sıralama 1-2-3. Diğer herkes "Katılım
     madalyası" (kulüp kuralı: katılan herkese madalya — v534). İlk 3 dışındakilerin sırası YAZILMAZ, sözler yalnız olumlu.
   - Grup adı: arşivdeki pg (program + grup) → meta yarisma_programlari'ndaki grup adı; yoksa mesafe + saat.
   - Aynı program grubu yeniden koşulduysa (↻) yalnız son tur sayılır. Oku/puanı olmayan (gelmedi) sporcu gösterilmez.
   - Fotoğraf yalnız veli izni olanlar (fotoSrc(.., false)); yoksa baş harfler.
   YENİ VERİ YOK — yalnız okur. Ayarlar cihazda: dag_onk_ayar { sure, kim }.
   Dışa açık: onurKosesiAc(), onurKosesiKapat(); test için onkSlaytlar(tarih, kim), onkGunler().
   ================================================================================================ */
(function () {
    'use strict';
    if (window.onkSlaytlar) return;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const SURELER = [6, 9, 12];
    const MADALYA = {
        1: { ad: 'ALTIN MADALYA', kisa: 'Altın', ikon: '🥇', renk: '#f5c542', koyu: '#a0700a' },
        2: { ad: 'GÜMÜŞ MADALYA', kisa: 'Gümüş', ikon: '🥈', renk: '#d9dee6', koyu: '#7b8594' },
        3: { ad: 'BRONZ MADALYA', kisa: 'Bronz', ikon: '🥉', renk: '#e09a5f', koyu: '#8a4f1f' },
        0: { ad: 'KATILIM MADALYASI', kisa: 'Madalya', ikon: '🏅', renk: '#7dd3fc', koyu: '#1e6fa0' }
    };
    let O = null; // { tarih, kim, sure, grup, i, liste, zam, durdu, gizleZam, kilit }

    // ---------------------------------------------------------------- 📚 veri
    function arsivYerel() { try { return JSON.parse(localStorage.getItem('dag_yz_arsiv') || '[]') || []; } catch (e) { return []; } }
    function birlestir(a, b) {
        const m = {}; (a || []).concat(b || []).forEach((r) => { if (r && r.id && (!m[r.id] || (r.g || 0) >= (m[r.id].g || 0))) m[r.id] = r; });
        return Object.values(m).sort((x, y) => (x.t || 0) - (y.t || 0));
    }
    // yerel kopya her okumada taze (Yarışma sekmesi yeni tur yazmış olabilir) + sunucudan son çekilen
    let _uzak = [];
    function arsiv() { return birlestir(arsivYerel(), _uzak); }
    function arsivCek() {
        return fetch('/api/meta/yz_arsiv').then((r) => r.json()).then((d) => {
            let uzak = []; try { uzak = d && d.value ? JSON.parse(d.value) : []; } catch (e) { }
            const once = JSON.stringify(arsiv().map((r) => r.id + ':' + (r.g || 0)));
            _uzak = uzak;
            return once !== JSON.stringify(arsiv().map((r) => r.id + ':' + (r.g || 0)));
        }).catch(() => false);
    }
    function programlar() {
        let o = {}; try { o = (typeof kyDepoOku === 'function' ? kyDepoOku('yarisma_programlari') : null) || {}; } catch (e) { }
        return o;
    }
    function oynadi(s) { return s && (s.ok > 0 || s.toplam > 0); }
    // Günün turları → gruplar (saat sırasıyla)
    function gunTurlari(tarih) {
        const pr = programlar(), son = {};
        arsiv().filter((r) => r.tarih === tarih && (r.sporcular || []).some(oynadi)).forEach((r) => {
            const anahtar = r.pg ? r.pg.program + '|' + r.pg.grup : r.id;
            if (!son[anahtar] || (r.t || 0) >= (son[anahtar].t || 0)) son[anahtar] = r;
        });
        return Object.values(son).map((r) => {
            const p = r.pg && pr[r.pg.program], g = p && !p.sil && (p.gruplar || []).find((x) => x.id === r.pg.grup);
            const saat = new Date(r.t || 0), hhmm = String(saat.getHours()).padStart(2, '0') + ':' + String(saat.getMinutes()).padStart(2, '0');
            return { id: r.id, r, ad: g ? g.ad : r.pg && r.pg.ad ? r.pg.ad : (r.mesafe ? r.mesafe + ' · ' : '') + 'Tur ' + hhmm, program: p && !p.sil ? p.ad : '', mesafe: r.mesafe || (g && g.mesafe) || '', saat: (g && g.saat) || hhmm };
        }).sort((a, b) => dk(a.saat) - dk(b.saat) || (a.r.t || 0) - (b.r.t || 0));
    }
    function dk(s) { const m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); return m ? +m[1] * 60 + +m[2] : 9999; }
    function onkGunler() {
        const m = {};
        arsiv().forEach((r) => { if (!r.tarih || !(r.sporcular || []).some(oynadi)) return; (m[r.tarih] = m[r.tarih] || { tarih: r.tarih, tur: 0, sp: 0 }); m[r.tarih].tur++; m[r.tarih].sp += r.sporcular.filter(oynadi).length; });
        return Object.values(m).sort((a, b) => b.tarih.localeCompare(a.tarih));
    }
    // Madalya derecesi: elemeli turda eleme sonucu, değilse sıralama
    function derece(tur, s) {
        const el = (tur.r.sporcular || []).some((x) => x.eleme && /ampiyon/i.test(x.eleme) && !/Elenenler/i.test(x.eleme));
        if (el) {
            const e = s.eleme || '';
            if (/Elenenler/i.test(e)) return 0;
            if (/ampiyon/i.test(e)) return 1;
            if (/inalist/i.test(e)) return 2;
            if (/Bronz/i.test(e)) return 3;
            return 0;
        }
        return s.sira >= 1 && s.sira <= 3 ? s.sira : 0;
    }
    function adGoster(ad) { return String(ad || '').trim().toLocaleLowerCase('tr-TR').replace(/(^|[\s'-])(\S)/g, (m, a, b) => a + b.toLocaleUpperCase('tr-TR')); }
    function basHarf(ad) { return String(ad || '?').trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join('').toLocaleUpperCase('tr-TR'); }
    function foto(k) { try { return k && typeof fotoSrc === 'function' ? fotoSrc('s:' + k, false) : ''; } catch (e) { return ''; } }
    function tarihTR(iso) {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || ''); if (!m) return '';
        const AY = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
        return (+m[3]) + ' ' + AY[+m[2] - 1] + ' ' + m[1];
    }
    // Yalnız olumlu sözler (TV herkesin önünde, veliler izliyor)
    function sozler(s, der) {
        const seri = (s.seriT || []).filter((v) => v != null), l = [];
        if (der === 1) l.push('Şampiyon! Tebrikler 👏');
        if (s.hp && s.toplam >= s.hp) l.push('Hedefini geçti! 🎯');
        if (s.x > 0) l.push(s.x + ' kez X — tam merkez!');
        else if (s.on > 0) l.push(s.on + ' kez 10 vurdu!');
        if (seri.length >= 2) {
            const en = Math.max.apply(null, seri), ilkY = seri.slice(0, Math.ceil(seri.length / 2)), sonY = seri.slice(Math.ceil(seri.length / 2));
            const ort = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
            if (sonY.length && ort(sonY) > ort(ilkY) + 0.5) l.push('Yükselerek bitirdi 📈');
            else if (Math.max.apply(null, seri) - Math.min.apply(null, seri) <= 3) l.push('Çok istikrarlı seriler');
            l.push('En iyi serisi: ' + en);
        }
        if (l.length < 2) l.push('Cesaretle yarıştı, tebrikler!');
        return l.slice(0, 2);
    }
    // Gösteri sırası: her grup → açılış · katılımcılar (A→Z) · 🥉 · 🥈 · 🥇 · podyum
    function onkSlaytlar(tarih, kim, grupId) {
        const out = [], hepsi = [];
        gunTurlari(tarih).filter((t) => !grupId || t.id === grupId).forEach((tur) => {
            const sp = (tur.r.sporcular || []).filter(oynadi).map((s) => ({ s, der: derece(tur, s) }));
            const pod = [3, 2, 1].map((d) => sp.filter((x) => x.der === d)).reduce((a, b) => a.concat(b), []);
            const diger = sp.filter((x) => !x.der).sort((a, b) => String(a.s.ad).localeCompare(String(b.s.ad), 'tr'));
            const goster = (kim === 'ilk3' ? [] : diger).concat(pod);
            if (!goster.length) return;
            out.push({ tip: 'grup', tur, sayi: sp.length });
            goster.forEach((x) => out.push({ tip: 'sporcu', tur, s: x.s, der: x.der, toplamSeri: (tur.r.sporcular || []).length }));
            if (pod.length) out.push({ tip: 'podyum', tur, pod: [1, 2, 3].map((d) => pod.filter((x) => x.der === d)) });
            sp.forEach((x) => hepsi.push({ ad: x.s.ad, toplam: x.s.toplam, der: x.der, grup: tur.ad }));
        });
        return { slaytlar: out, hepsi };
    }

    // ---------------------------------------------------------------- 🎬 çizim
    function ayarOku() { try { return JSON.parse(localStorage.getItem('dag_onk_ayar') || '{}') || {}; } catch (e) { return {}; } }
    function ayarYaz() { try { localStorage.setItem('dag_onk_ayar', JSON.stringify({ sure: O.sure, kim: O.kim })); } catch (e) { } }
    function seriKarti(s) {
        const seri = (s.seriT || []).filter((v) => v != null), en = seri.length ? Math.max.apply(null, seri) : null;
        const kol = seri.length > 12 ? Math.ceil(seri.length / 2) : seri.length;
        return '<div class="onk-kagit"><div class="onk-kagit-bas"><span>SKOR KARTI</span><span>' + (s.ok || 0) + ' ok</span></div>'
            + '<div class="onk-seriler" style="--kol:' + Math.max(1, kol) + '">' + seri.map((v, i) => '<div class="onk-seri' + (v === en ? ' en' : '') + '" style="--g:' + (i * 0.07).toFixed(2) + 's"><small>' + (i + 1) + '</small><b>' + v + '</b></div>').join('') + '</div>'
            + '<div class="onk-kagit-alt"><div><small>10 + X</small><b>' + (s.on || 0) + '</b></div><div><small>X</small><b>' + (s.x || 0) + '</b></div><div class="toplam"><small>TOPLAM</small><b>' + (s.toplam || 0) + '</b></div></div>'
            + dagilim(s.dag) + '</div>';
    }
    function dagilim(d) {
        if (!d) return '';
        const R = [['X', 'sari'], ['10', 'sari'], ['9', 'sari'], ['8', 'kirmizi'], ['7', 'kirmizi'], ['6', 'mavi'], ['5', 'mavi'], ['4', 'siyah'], ['3', 'siyah'], ['2', 'beyaz'], ['1', 'beyaz'], ['M', 'kacan']];
        const top = R.reduce((a, r) => a + (d[r[0]] || 0), 0); if (!top) return '';
        return '<div class="onk-dag" title="Okların halkalara dağılımı">' + R.filter((r) => d[r[0]]).map((r) => '<i class="' + r[1] + '" style="flex:' + d[r[0]] + '"></i>').join('') + '</div>';
    }
    function yuz(k, ad, cls) { const src = foto(k); return '<div class="' + cls + (src ? '' : ' bos') + '"' + (src ? ' style="background-image:url(\'' + src + '\')"' : '') + '>' + (src ? '' : esc(basHarf(ad))) + '</div>'; }
    function slaytHTML(sl) {
        const t = sl.tur;
        if (sl.tip === 'grup') {
            return '<div class="onk-grup"><div class="onk-ust-yazi">SIRADAKİ GRUP</div><div class="onk-grup-ad">' + esc(t.ad) + '</div>'
                + '<div class="onk-grup-alt">' + [t.mesafe, sl.sayi + ' sporcu'].filter(Boolean).map(esc).join(' · ') + '</div>'
                + '<div class="onk-grup-madalya">🏅</div><div class="onk-grup-not">Her biri madalyasını hak etti — alkışlarla!</div></div>';
        }
        if (sl.tip === 'podyum') {
            const sut = (d) => { const l = sl.pod[d - 1]; const m = MADALYA[d]; return '<div class="onk-pod-sut d' + d + '" style="--m:' + m.renk + '">' + l.map((x) => yuz(x.s.k, x.s.ad, 'onk-pod-yuz') + '<div class="onk-pod-ad">' + esc(adGoster(x.s.ad)) + '</div>').join('') + '<div class="onk-pod-blok"><span>' + m.ikon + '</span><b>' + d + '</b></div></div>'; };
            return '<div class="onk-podyum"><div class="onk-ust-yazi">' + esc(t.ad) + ' · KÜRSÜ</div><div class="onk-pod">' + sut(2) + sut(1) + sut(3) + '</div></div>';
        }
        const s = sl.s, m = MADALYA[sl.der] || MADALYA[0];
        return '<div class="onk-kart d' + sl.der + '" style="--m:' + m.renk + ';--mk:' + m.koyu + '">'
            + '<div class="onk-sol">' + yuz(s.k, s.ad, 'onk-foto') + '<div class="onk-madalya"><div class="onk-kurdele"></div><div class="onk-disk"><span>' + (sl.der ? sl.der : '★') + '</span></div></div></div>'
            + '<div class="onk-sag"><div class="onk-madalya-ad">' + m.ikon + ' ' + m.ad + '</div>'
            + '<div class="onk-ad">' + esc(adGoster(s.ad)) + '</div>'
            + '<div class="onk-grup-satir">' + [t.ad, t.mesafe].filter(Boolean).map(esc).join(' · ') + '</div>'
            + seriKarti(s)
            + '<div class="onk-soz">' + sozler(s, sl.der).map((x) => '<span>' + esc(x) + '</span>').join('') + '</div></div></div>';
    }
    function seritHTML(hepsi) {
        if (!hepsi.length) return '';
        const parca = hepsi.map((x) => '<span class="onk-s-oge"><i>' + (MADALYA[x.der] || MADALYA[0]).ikon + '</i>' + esc(adGoster(x.ad)) + ' <b>' + (x.toplam || 0) + '</b></span>').join('<span class="onk-s-ayir">◆</span>');
        const sure = Math.max(30, hepsi.length * 4);
        return '<div class="onk-serit-ic" style="animation-duration:' + sure + 's">' + parca + '<span class="onk-s-ayir">◆</span>' + parca + '<span class="onk-s-ayir">◆</span></div>';
    }
    // Her ayarın üstünde ne olduğu yazar + simge (kullanıcı: "menüler karışıyor, ikon ekle, her birine ne olduğu anlaşılsın")
    const IK = {
        takvim: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
        grup: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c0-3 2.5-5 5.5-5s5.5 2 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.3c2.8-.4 5 1.3 5 4.2"/>',
        madalya: '<circle cx="12" cy="15" r="5.5"/><path d="M8.5 10.5 6 3h4l2 5 2-5h4l-2.5 7.5"/>',
        herkes: '<circle cx="7" cy="9" r="2.5"/><circle cx="12" cy="7" r="2.5"/><circle cx="17" cy="9" r="2.5"/><path d="M3 18c0-2.5 2-4 4-4M21 18c0-2.5-2-4-4-4M7.5 19c0-3 2-5 4.5-5s4.5 2 4.5 5"/>',
        kupa: '<path d="M7 4h10v4a5 5 0 0 1-10 0z"/><path d="M7 5H4v1a3 3 0 0 0 3 3M17 5h3v1a3 3 0 0 1-3 3M12 13v4M8 21h8M9 17h6"/>',
        saat: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
        oynat: '<path d="M7 4l13 8-13 8z"/>', dur: '<path d="M8 5v14M16 5v14"/>',
        geri: '<path d="M15 6l-6 6 6 6"/>', ileri: '<path d="M9 6l6 6-6 6"/>',
        ekran: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
        tam: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', kapat: '<path d="M6 6l12 12M18 6 6 18"/>'
    };
    function ik(ad) { return '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IK[ad] + '</svg>'; }
    function kutu(ikon, baslik, ic) { return '<div class="onk-kutu"><span class="onk-kutu-bas">' + ik(ikon) + esc(baslik) + '</span>' + ic + '</div>'; }
    function oynatIc() { return O.durdu ? ik('oynat') + 'Devam et' : ik('dur') + 'Durdur'; }
    function kabukHTML() {
        const gunler = onkGunler(), turlar = O.tarih ? gunTurlari(O.tarih) : [];
        const ilkProgram = turlar.find((t) => t.program);
        return '<div class="onk-arka"></div><div class="onk-isik"></div>'
            + '<header class="onk-bas"><div class="onk-logo">🏅</div><div><div class="onk-baslik">MADALYA ONUR KÖŞESİ</div><div class="onk-alt">' + esc([ilkProgram ? ilkProgram.program : 'Kulüp içi yarışma', tarihTR(O.tarih)].filter(Boolean).join(' · ')) + '</div></div></header>'
            + '<div class="onk-kontrol" role="toolbar" aria-label="Onur köşesi ayarları">'
            + kutu('takvim', 'Hangi gün', '<select class="onk-sec" aria-label="Hangi günün yarışması" onchange="onkGun(this.value)">' + (gunler.length ? gunler.map((g) => '<option value="' + g.tarih + '"' + (g.tarih === O.tarih ? ' selected' : '') + '>' + esc(tarihTR(g.tarih)) + ' · ' + g.sp + ' sporcu</option>').join('') : '<option>Yarışma yok</option>') + '</select>')
            + (turlar.length > 1 ? kutu('grup', 'Hangi grup', '<select class="onk-sec" aria-label="Hangi grup" onchange="onkGrup(this.value)"><option value="">Bütün gruplar</option>' + turlar.map((t) => '<option value="' + esc(t.id) + '"' + (t.id === O.grup ? ' selected' : '') + '>' + esc(t.ad) + '</option>').join('') + '</select>') : '')
            + kutu('madalya', 'Kimler görünsün', '<div class="onk-cipler"><button type="button" class="' + (O.kim !== 'ilk3' ? 'aktif' : '') + '" onclick="onkKim(\'herkes\')" title="Katılan herkes madalyasıyla">' + ik('herkes') + 'Herkes</button><button type="button" class="' + (O.kim === 'ilk3' ? 'aktif' : '') + '" onclick="onkKim(\'ilk3\')" title="Yalnız altın, gümüş, bronz">' + ik('kupa') + 'İlk 3</button></div>')
            + kutu('saat', 'Her kart kaç saniye', '<div class="onk-cipler">' + SURELER.map((x) => '<button type="button" class="' + (O.sure === x ? 'aktif' : '') + '" onclick="onkSure(' + x + ')">' + x + ' sn</button>').join('') + '</div>')
            + kutu('oynat', 'Gösteri', '<div class="onk-dgler"><button type="button" class="onk-dg" onclick="onkAdim(-1)" title="Önceki kart (←)">' + ik('geri') + 'Önceki</button><button type="button" class="onk-dg onk-oynat" onclick="onkDurdur()" title="Durdur / devam (boşluk)">' + oynatIc() + '</button><button type="button" class="onk-dg" onclick="onkAdim(1)" title="Sonraki kart (→)">Sonraki' + ik('ileri') + '</button></div>')
            + kutu('ekran', 'Ekran', '<div class="onk-dgler"><button type="button" class="onk-dg" onclick="onkTamEkran()" title="TV için tam ekran">' + ik('tam') + 'Tam ekran</button><button type="button" class="onk-dg onk-x" onclick="onurKosesiKapat()" title="Onur Köşesini kapat (Esc)">' + ik('kapat') + 'Kapat</button></div>') + '</div>'
            + '<main class="onk-sahne" aria-live="polite"></main>'
            + '<div class="onk-ilerle"><i></i></div><div class="onk-sayac"></div>'
            + '<footer class="onk-serit">' + seritHTML(O.hepsi || []) + '</footer>';
    }
    function hazirla() {
        if (!O.tarih) { const g = onkGunler(); O.tarih = g.length ? g[0].tarih : null; }
        if (O.grup && !gunTurlari(O.tarih).some((t) => t.id === O.grup)) O.grup = '';
        const r = O.tarih ? onkSlaytlar(O.tarih, O.kim, O.grup) : { slaytlar: [], hepsi: [] };
        O.liste = r.slaytlar; O.hepsi = r.hepsi; if (O.i >= O.liste.length) O.i = 0;
    }
    function ciz() {
        const k = document.getElementById('onk-kok'); if (!k) return;
        k.innerHTML = kabukHTML(); goster(false);
    }
    function goster(gecis) {
        const k = document.getElementById('onk-kok'); if (!k) return;
        const sahne = k.querySelector('.onk-sahne');
        if (!O.liste.length) {
            sahne.innerHTML = '<div class="onk-bos"><div style="font-size:64px">🏅</div><b>Henüz bitmiş yarışma turu yok</b><span>Yarışma sekmesinde bir tur bitince sporcular burada madalyalarıyla döner.</span></div>';
            k.querySelector('.onk-sayac').textContent = ''; return;
        }
        const sl = O.liste[O.i], yeni = document.createElement('div');
        yeni.className = 'onk-slayt ' + sl.tip + (sl.der ? ' d' + sl.der : '') + (gecis ? ' giris' : ''); yeni.innerHTML = slaytHTML(sl);
        sahne.querySelectorAll('.onk-slayt').forEach((e) => { if (gecis) { e.classList.add('cikis'); setTimeout(() => e.remove(), 650); } else e.remove(); });
        sahne.appendChild(yeni);
        if (sl.tip === 'sporcu' && sl.der === 1 || sl.tip === 'podyum') konfeti(yeni);
        k.querySelector('.onk-sayac').textContent = (O.i + 1) + ' / ' + O.liste.length;
        const il = k.querySelector('.onk-ilerle i'); if (il) { il.style.animation = 'none'; void il.offsetWidth; il.style.animation = O.durdu ? 'none' : 'onkIlerle ' + slaytSure(sl) + 's linear forwards'; }
        zamanla();
    }
    function slaytSure(sl) { return sl.tip === 'grup' ? Math.max(4, O.sure - 3) : sl.tip === 'podyum' ? O.sure + 3 : O.sure; }
    function zamanla() {
        clearTimeout(O.zam); if (O.durdu || !O.liste.length) return;
        O.zam = setTimeout(() => { O.i = (O.i + 1) % O.liste.length; if (O.i === 0) yenile(); else goster(true); }, slaytSure(O.liste[O.i]) * 1000);
    }
    // Döngü başa dönünce sunucudan taze arşiv (yeni biten grup gösteriye katılsın)
    function yenile() { arsivCek().then((d) => { if (!O) return; if (d) { hazirla(); ciz(); } else goster(true); }); }
    function konfeti(el) {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const R = ['#f5c542', '#fde68a', '#fb923c', '#7dd3fc', '#f472b6', '#ffffff'];
        let h = ''; for (let i = 0; i < 46; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;background:' + R[i % R.length] + ';animation-delay:' + (Math.random() * 1.6).toFixed(2) + 's;animation-duration:' + (2.6 + Math.random() * 2).toFixed(2) + 's;--r:' + Math.round(Math.random() * 720 - 360) + 'deg"></i>';
        const k = document.createElement('div'); k.className = 'onk-konfeti'; k.innerHTML = h; el.appendChild(k);
    }

    // ---------------------------------------------------------------- 🎛 kontroller
    function onkGun(t) { O.tarih = t; O.grup = ''; O.i = 0; hazirla(); ciz(); }
    function onkGrup(g) { O.grup = g; O.i = 0; hazirla(); ciz(); }
    function onkKim(k) { O.kim = k; O.i = 0; ayarYaz(); hazirla(); ciz(); }
    function onkSure(s) { O.sure = s; ayarYaz(); ciz(); }
    function onkAdim(n) { if (!O.liste.length) return; O.i = (O.i + n + O.liste.length) % O.liste.length; goster(true); }
    function onkDurdur() { O.durdu = !O.durdu; const b = document.querySelector('#onk-kok .onk-oynat'); if (b) b.innerHTML = oynatIc(); if (O.durdu) clearTimeout(O.zam); goster(false); }
    function onkTamEkran() {
        const k = document.getElementById('onk-kok'); if (!k) return;
        if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else (k.requestFullscreen || k.webkitRequestFullscreen || function () { }).call(k);
    }
    function tus(e) {
        if (!O) return;
        if (e.key === 'Escape' && !(document.fullscreenElement || document.webkitFullscreenElement)) onurKosesiKapat();
        else if (e.key === 'ArrowRight') onkAdim(1); else if (e.key === 'ArrowLeft') onkAdim(-1);
        else if (e.key === ' ' && !(e.target && /SELECT|BUTTON/.test(e.target.tagName))) { e.preventDefault(); onkDurdur(); }
        else return; uyandir();
    }
    // fare/dokunuş yokken kontroller kaybolur (TV'de temiz görüntü)
    function uyandir() {
        const k = document.getElementById('onk-kok'); if (!k) return;
        k.classList.add('uyanik'); clearTimeout(O.gizleZam); O.gizleZam = setTimeout(() => { const kk = document.getElementById('onk-kok'); if (kk && !kk.querySelector('.onk-kontrol:hover, .onk-kontrol :focus')) kk.classList.remove('uyanik'); }, 3500);
    }
    function onurKosesiAc(sec) {
        sec = sec || {};
        onurKosesiKapat();
        const a = ayarOku();
        O = { tarih: sec.tarih || null, kim: sec.kim || (a.kim === 'ilk3' ? 'ilk3' : 'herkes'), sure: SURELER.indexOf(a.sure) >= 0 ? a.sure : 9, grup: '', i: 0, liste: [], hepsi: [], zam: null, durdu: false };
        css();
        const k = document.createElement('div'); k.id = 'onk-kok'; k.setAttribute('role', 'dialog'); k.setAttribute('aria-label', 'Madalya Onur Köşesi');
        // TV (ya da başka bir öğe) tam ekrandaysa yalnız onun içi görünür → köşe onun içine açılır
        const tam = document.fullscreenElement || document.webkitFullscreenElement;
        (tam && tam !== document.documentElement && tam.appendChild ? tam : document.body).appendChild(k);
        hazirla(); ciz(); uyandir();
        k.addEventListener('pointermove', uyandir); k.addEventListener('pointerdown', uyandir);
        document.addEventListener('keydown', tus);
        try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then((l) => { if (O) O.kilit = l; else l.release(); }).catch(() => { }); } catch (e) { }
        arsivCek().then((d) => { if (!O || !d) return; const once = O.tarih; if (!sec.tarih) O.tarih = null; hazirla(); if (O.tarih !== once) O.i = 0; ciz(); });
    }
    function onurKosesiKapat() {
        const k = document.getElementById('onk-kok');
        if (k) { if (document.fullscreenElement === k) { try { document.exitFullscreen(); } catch (e) { } } k.remove(); }
        if (O) { clearTimeout(O.zam); clearTimeout(O.gizleZam); try { if (O.kilit) O.kilit.release(); } catch (e) { } }
        O = null; document.removeEventListener('keydown', tus);
    }

    // ---------------------------------------------------------------- 🎨 görünüm (TV: koyu lacivert + altın; her temada aynı)
    function css() {
        if (document.getElementById('onk-css')) return;
        const st = document.createElement('style'); st.id = 'onk-css';
        st.textContent = [
            '#onk-kok{position:fixed;inset:0;z-index:33000;color:#fff;font-family:"Barlow Condensed","Archivo",system-ui,sans-serif;overflow:hidden;background:#070b18;display:flex;flex-direction:column;user-select:none}',
            '#onk-kok .onk-arka{position:absolute;inset:0;background:radial-gradient(1200px 700px at 50% 38%,#1b2a55 0%,#0b1230 45%,#05070f 100%)}',
            '#onk-kok .onk-isik{position:absolute;inset:-20%;background:conic-gradient(from 0deg at 50% 40%,transparent 0 8%,rgba(245,197,66,.07) 10% 13%,transparent 15% 33%,rgba(245,197,66,.06) 35% 38%,transparent 40% 58%,rgba(125,211,252,.05) 60% 63%,transparent 65% 83%,rgba(245,197,66,.06) 85% 88%,transparent 90%);animation:onkDon 60s linear infinite;pointer-events:none}',
            '@keyframes onkDon{to{transform:rotate(360deg)}}',
            '#onk-kok .onk-bas{position:relative;display:flex;align-items:center;gap:max(12px,1vw);padding:max(14px,2vh) max(18px,2.4vw) 0}',
            '#onk-kok .onk-logo{font-size:max(34px,3.4vw);filter:drop-shadow(0 4px 14px rgba(245,197,66,.5))}',
            '#onk-kok .onk-baslik{font-weight:800;letter-spacing:.06em;font-size:max(22px,2.3vw);line-height:1;background:linear-gradient(180deg,#fff3c4,#f5c542 55%,#c98a12);-webkit-background-clip:text;background-clip:text;color:transparent}',
            '#onk-kok .onk-alt{font-family:"Archivo",system-ui,sans-serif;font-weight:600;font-size:max(13px,1vw);opacity:.75;margin-top:4px}',
            '#onk-kok .onk-kontrol{position:absolute;top:calc(max(14px,2vh) + max(48px,4.6vw));right:max(12px,1.2vw);z-index:5;display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px;align-items:flex-end;max-width:78vw;opacity:0;transform:translateY(-8px);transition:opacity .3s,transform .3s;font-family:"Archivo",system-ui,sans-serif}',
            '#onk-kok.uyanik .onk-kontrol,#onk-kok .onk-kontrol:focus-within{opacity:1;transform:none}',
            '#onk-kok .onk-sec,#onk-kok .onk-dg,#onk-kok .onk-cipler button{font:inherit;font-weight:700;font-size:14px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);border-radius:99px;min-height:40px;padding:0 14px;cursor:pointer;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}',
            '#onk-kok .onk-sec option{color:#111}',
            '#onk-kok .onk-kutu{display:flex;flex-direction:column;gap:4px;padding:6px 8px 8px;border-radius:16px;background:rgba(7,11,24,.72);border:1px solid rgba(255,255,255,.12)}',
            '#onk-kok .onk-kutu-bas{display:inline-flex;align-items:center;gap:5px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#f5c542;padding-left:4px}',
            '#onk-kok .onk-kutu-bas svg{width:14px;height:14px}',
            '#onk-kok .onk-dgler{display:flex;gap:4px}',
            '#onk-kok .onk-dg,#onk-kok .onk-cipler button{display:inline-flex;align-items:center;gap:6px}',
            '#onk-kok .onk-cipler{display:flex;background:rgba(255,255,255,.08);border-radius:99px;padding:2px;gap:2px}',
            '#onk-kok .onk-cipler button{border:0;background:transparent;min-height:36px}#onk-kok .onk-cipler button.aktif{background:#f5c542;color:#1a1300}',
            '#onk-kok .onk-dg{min-width:42px;padding:0 10px}#onk-kok .onk-x{background:rgba(239,68,68,.25)}',
            '#onk-kok button:focus-visible,#onk-kok select:focus-visible{outline:3px solid #f5c542;outline-offset:2px}',
            '#onk-kok .onk-sahne{position:relative;flex:1;min-height:0}',
            '#onk-kok .onk-slayt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:max(10px,1.5vh) max(16px,3vw)}',
            '#onk-kok .onk-slayt.giris{animation:onkGir .75s cubic-bezier(.2,.9,.25,1.15) both}',
            '#onk-kok .onk-slayt.cikis{animation:onkCik .6s ease-in both;pointer-events:none}',
            '@keyframes onkGir{from{opacity:0;transform:translateX(9vw) scale(.94)}}@keyframes onkCik{to{opacity:0;transform:translateX(-9vw) scale(.96)}}',
            // sporcu kartı
            '#onk-kok .onk-kart{display:grid;grid-template-columns:minmax(0,.8fr) minmax(0,1.25fr);gap:max(18px,3vw);align-items:center;width:min(1500px,100%);max-height:100%}',
            '#onk-kok .onk-sol{position:relative;display:flex;justify-content:center}',
            '#onk-kok .onk-foto{width:min(34vw,52vh);aspect-ratio:1;border-radius:50%;background:#1e2a4f center/cover no-repeat;border:max(5px,.45vw) solid var(--m);box-shadow:0 0 0 max(6px,.5vw) rgba(255,255,255,.06),0 20px 80px color-mix(in srgb,var(--m) 45%,transparent);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:min(13vw,20vh);color:var(--m)}',
            '#onk-kok .onk-madalya{position:absolute;right:max(0px,2vw);bottom:-2vh;width:min(11vw,17vh);animation:onkSalla 3.2s ease-in-out infinite;transform-origin:50% 0}',
            '@keyframes onkSalla{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}}',
            '#onk-kok .onk-kurdele{height:min(5vw,8vh);width:56%;margin:0 auto;background:linear-gradient(90deg,#c81e1e 0 33%,#fff 33% 66%,#c81e1e 66%);clip-path:polygon(0 0,100% 0,82% 100%,18% 100%)}',
            '#onk-kok .onk-disk{aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0%,var(--m) 30%,var(--mk) 100%);border:max(3px,.3vw) solid var(--mk);display:flex;align-items:center;justify-content:center;box-shadow:0 10px 30px rgba(0,0,0,.5);position:relative;overflow:hidden}',
            '#onk-kok .onk-disk::after{content:"";position:absolute;inset:-40%;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%);animation:onkParla 2.8s ease-in-out infinite}',
            '@keyframes onkParla{from{transform:translateX(-60%)}to{transform:translateX(60%)}}',
            '#onk-kok .onk-disk span{font-weight:800;font-size:min(5.6vw,9vh);color:var(--mk);text-shadow:0 1px 0 rgba(255,255,255,.6)}',
            '#onk-kok .onk-madalya-ad{display:inline-block;font-weight:800;letter-spacing:.08em;font-size:max(18px,1.7vw);padding:6px 16px;border-radius:99px;background:color-mix(in srgb,var(--m) 22%,transparent);color:var(--m);border:1px solid color-mix(in srgb,var(--m) 55%,transparent)}',
            '#onk-kok .onk-ad{font-weight:800;font-size:min(6vw,10vh);line-height:.95;margin:.12em 0 .05em;text-shadow:0 4px 30px rgba(0,0,0,.5)}',
            '#onk-kok .onk-grup-satir{font-family:"Archivo",system-ui,sans-serif;font-weight:600;font-size:max(15px,1.3vw);opacity:.75;margin-bottom:max(10px,1.6vh)}',
            '#onk-kok .onk-kagit{background:#fbf7ec;color:#1b1b1b;border-radius:14px;padding:max(10px,1.4vh) max(12px,1.2vw);box-shadow:0 18px 50px rgba(0,0,0,.45);transform:rotate(-1deg);font-family:"Archivo",system-ui,sans-serif;max-width:min(860px,100%)}',
            '#onk-kok .onk-kagit-bas{display:flex;justify-content:space-between;font-weight:800;font-size:max(12px,.85vw);letter-spacing:.14em;color:#8a6d1a;border-bottom:2px dashed #d9cba3;padding-bottom:6px;margin-bottom:8px}',
            '#onk-kok .onk-seriler{display:grid;grid-template-columns:repeat(var(--kol),minmax(0,1fr));gap:max(4px,.4vw)}',
            '#onk-kok .onk-seri{border:2px solid #d9cba3;border-radius:9px;text-align:center;padding:max(3px,.4vh) 2px;background:#fff;animation:onkSeri .5s both;animation-delay:calc(.35s + var(--g))}',
            '@keyframes onkSeri{from{opacity:0;transform:translateY(10px) scale(.8)}}',
            '#onk-kok .onk-seri small{display:block;font-size:max(10px,.7vw);color:#8b8b8b;font-weight:700}',
            '#onk-kok .onk-seri b{font-family:"Barlow Condensed",sans-serif;font-size:max(22px,2.1vw);line-height:1}',
            '#onk-kok .onk-seri.en{border-color:#e0a80f;background:#fff4cf}',
            '#onk-kok .onk-kagit-alt{display:flex;gap:max(10px,1.2vw);align-items:flex-end;margin-top:max(8px,1vh)}',
            '#onk-kok .onk-kagit-alt div{display:flex;flex-direction:column}#onk-kok .onk-kagit-alt small{font-size:max(10px,.72vw);font-weight:800;letter-spacing:.1em;color:#8b8b8b}',
            '#onk-kok .onk-kagit-alt b{font-family:"Barlow Condensed",sans-serif;font-size:max(24px,2.2vw);line-height:1}',
            '#onk-kok .onk-kagit-alt .toplam{margin-left:auto;align-items:flex-end}#onk-kok .onk-kagit-alt .toplam b{font-size:max(40px,4.2vw);color:#b07a00}',
            '#onk-kok .onk-dag{display:flex;height:max(8px,.8vh);border-radius:99px;overflow:hidden;margin-top:max(8px,1vh);border:1px solid #d9cba3}',
            '#onk-kok .onk-dag i.sari{background:#facc15}#onk-kok .onk-dag i.kirmizi{background:#ef4444}#onk-kok .onk-dag i.mavi{background:#3b82f6}#onk-kok .onk-dag i.siyah{background:#222}#onk-kok .onk-dag i.beyaz{background:#e5e5e5}#onk-kok .onk-dag i.kacan{background:#9ca3af}',
            '#onk-kok .onk-soz{display:flex;flex-wrap:wrap;gap:8px;margin-top:max(12px,1.8vh)}',
            '#onk-kok .onk-soz span{font-family:"Archivo",system-ui,sans-serif;font-weight:700;font-size:max(15px,1.35vw);padding:8px 16px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);animation:onkSeri .5s both;animation-delay:.9s}',
            '#onk-kok .onk-soz span+span{animation-delay:1.1s}',
            // grup + podyum
            '#onk-kok .onk-grup{text-align:center}',
            '#onk-kok .onk-ust-yazi{text-transform:uppercase;font-family:"Archivo",system-ui,sans-serif;font-weight:800;letter-spacing:.3em;font-size:max(14px,1.15vw);color:#f5c542;opacity:.9}',
            '#onk-kok .onk-grup-ad{font-weight:800;font-size:min(11vw,17vh);line-height:.95;margin:.08em 0;background:linear-gradient(180deg,#fff,#cfe3ff);-webkit-background-clip:text;background-clip:text;color:transparent}',
            '#onk-kok .onk-grup-alt{font-family:"Archivo",system-ui,sans-serif;font-weight:600;font-size:max(18px,1.8vw);opacity:.8}',
            '#onk-kok .onk-grup-madalya{font-size:min(9vw,14vh);margin-top:2vh;animation:onkSalla 3s ease-in-out infinite}',
            '#onk-kok .onk-grup-not{font-family:"Archivo",system-ui,sans-serif;font-weight:700;font-size:max(16px,1.5vw);opacity:.85}',
            '#onk-kok .onk-podyum{width:100%;text-align:center}',
            '#onk-kok .onk-pod{display:flex;align-items:flex-end;justify-content:center;gap:max(10px,2vw);margin-top:2vh}',
            '#onk-kok .onk-pod-sut{width:min(24vw,330px);display:flex;flex-direction:column;align-items:center}',
            '#onk-kok .onk-pod-yuz{width:min(11vw,17vh);aspect-ratio:1;border-radius:50%;background:#1e2a4f center/cover;border:5px solid var(--m);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:min(4.5vw,7vh);color:var(--m);animation:onkSeri .6s both}',
            '#onk-kok .onk-pod-sut.d1 .onk-pod-yuz{width:min(14vw,21vh);animation-delay:1.2s}#onk-kok .onk-pod-sut.d2 .onk-pod-yuz{animation-delay:.7s}#onk-kok .onk-pod-sut.d3 .onk-pod-yuz{animation-delay:.2s}',
            '#onk-kok .onk-pod-ad{font-weight:800;font-size:max(18px,1.9vw);margin:6px 0 8px;line-height:1}',
            '#onk-kok .onk-pod-blok{width:100%;border-radius:14px 14px 0 0;background:linear-gradient(180deg,var(--m),color-mix(in srgb,var(--m) 45%,#000));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#1a1300;box-shadow:inset 0 2px 0 rgba(255,255,255,.5)}',
            '#onk-kok .onk-pod-blok span{font-size:max(26px,2.6vw)}#onk-kok .onk-pod-blok b{font-size:max(44px,4.6vw);line-height:1}',
            '#onk-kok .d1 .onk-pod-blok{height:min(30vh,300px)}#onk-kok .d2 .onk-pod-blok{height:min(22vh,220px)}#onk-kok .d3 .onk-pod-blok{height:min(16vh,160px)}',
            // konfeti
            '#onk-kok .onk-konfeti{position:absolute;inset:0;pointer-events:none;overflow:hidden}',
            '#onk-kok .onk-konfeti i{position:absolute;top:-4vh;width:10px;height:16px;border-radius:2px;animation:onkDus linear forwards}',
            '@keyframes onkDus{to{transform:translateY(112vh) rotate(var(--r));opacity:.9}}',
            // alt şerit + ilerleme
            '#onk-kok .onk-ilerle{position:relative;height:4px;background:rgba(255,255,255,.08)}#onk-kok .onk-ilerle i{display:block;height:100%;width:0;background:linear-gradient(90deg,#f5c542,#fb923c)}',
            '@keyframes onkIlerle{to{width:100%}}',
            '#onk-kok .onk-sayac{position:absolute;right:max(14px,1.4vw);bottom:calc(max(52px,6.2vh) + 10px);font-family:"Archivo",system-ui,sans-serif;font-weight:700;font-size:13px;opacity:.5}',
            '#onk-kok .onk-serit{position:relative;height:max(52px,6.2vh);overflow:hidden;background:linear-gradient(90deg,#f5c542,#f0b429);color:#1a1300;display:flex;align-items:center;-webkit-mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent);mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}',
            '#onk-kok .onk-serit-ic{display:flex;align-items:center;white-space:nowrap;animation:onkKay linear infinite;will-change:transform}',
            '@keyframes onkKay{to{transform:translateX(-50%)}}',
            '#onk-kok .onk-s-oge{font-weight:800;font-size:max(20px,2vw);padding:0 .5em;display:inline-flex;align-items:center;gap:.3em}#onk-kok .onk-s-oge i{font-style:normal}#onk-kok .onk-s-oge b{background:#1a1300;color:#f5c542;border-radius:8px;padding:0 .35em}',
            '#onk-kok .onk-s-ayir{opacity:.45;padding:0 .4em}',
            '#onk-kok .onk-bos{text-align:center;display:flex;flex-direction:column;gap:10px;align-items:center;justify-content:center;height:100%;font-family:"Archivo",system-ui,sans-serif}#onk-kok .onk-bos b{font-size:26px}#onk-kok .onk-bos span{opacity:.75;max-width:480px}',
            // dikey ekran / telefon
            '@media (max-aspect-ratio:1/1){#onk-kok .onk-kart{grid-template-columns:1fr;gap:2vh;text-align:center;justify-items:center}#onk-kok .onk-foto{width:min(46vw,30vh)}#onk-kok .onk-madalya{width:min(18vw,11vh);right:6vw}#onk-kok .onk-ad{font-size:min(10vw,7vh)}#onk-kok .onk-kagit{text-align:left;width:100%}#onk-kok .onk-soz{justify-content:center}#onk-kok .onk-kontrol{max-width:calc(100vw - 24px);top:auto;bottom:calc(max(52px,6.2vh) + 30px)}}',
            '@media (prefers-reduced-motion:reduce){#onk-kok *{animation:none!important}#onk-kok .onk-serit-ic{animation:onkKay 120s linear infinite!important}}'
        ].join('\n');
        document.head.appendChild(st);
    }

    Object.assign(window, { onurKosesiAc, onurKosesiKapat, onkGun, onkGrup, onkKim, onkSure, onkAdim, onkDurdur, onkTamEkran, onkSlaytlar, onkGunler });
})();
