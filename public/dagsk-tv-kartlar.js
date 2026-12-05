// ✨ Işıklı Kartlar — Sıralama Turu TV görünümü (v439, 2026-11-20).
// Kullanıcı minik/küçükler için 3 taslaktan "Işıklı Kartlar"ı seçti (https://claude.ai/artifact/4yGLDJK4mwNapVN49STis7):
//   üstte kürsü (ilk 4), altta herkes bir kart; kartta son serinin okları, hedefteki yerleri, toplam; skor girilince kart
//   yeşil yanar ve üstünde övgü balonu çıkar (asla olumsuz değil). Sıralama modu (yzSiraModu) burada da geçerli:
//   normal = kartlar gerçek sırada, numaralı · ilk4 = kürsü + diğerleri 5 sn'de bir yer değiştirir · karisik = kürsü yok, herkes döner.
// Kartlar kalıcı DOM: yeniden çizimde yeni yerlerine kayar (transform geçişi). Karta dokununca o sporcunun skoru girilir.
(function () {
    const YZK_RENK = { X: '#ffd23f', 10: '#ffd23f', 9: '#ffd23f', 8: '#ff4d5e', 7: '#ff4d5e', 6: '#3fa7ff', 5: '#3fa7ff', 4: '#20242e', 3: '#20242e', 2: '#f4f6fb', 1: '#f4f6fb', M: '#4a5878' };
    const YZK_YAZI = { 4: '#fff', 3: '#fff', M: '#fff' };
    const AV_RENK = ['#ff8a5c', '#7cc6ff', '#ffd23f', '#7cf2b4', '#c79bff', '#ff7ab0', '#5fe0d0', '#ffb84d'];
    const KURSU_R = ['#ffcc33', '#cfd8e6', '#e0915a', '#7fc8ff'];
    let _yzk = { son: {}, balon: {}, ilk: true };

    function css() {
        if (document.getElementById('yzik-css')) return;
        const s = document.createElement('style'); s.id = 'yzik-css';
        s.textContent = [
            '#yz-tv.yzk-acik{background:#0c1426;color:#eef3ff;padding:0;overflow:hidden}',
            '#yzk{position:absolute;inset:0;display:flex;flex-direction:column;gap:1.2vh;padding:1.6vh 1.6vw 1.2vh;font-family:Nunito,Inter,system-ui,sans-serif}',
            '.yzik-bas{display:flex;align-items:center;gap:1.4vw;flex-wrap:wrap}',
            '.yzik-kim{display:flex;flex-direction:column;line-height:1.05;min-width:0;flex:1}',
            '.yzik-kim small{font-weight:800;letter-spacing:.16em;color:#ffcc33;font-size:1.25vh}',
            '.yzik-kim b{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:3.6vh;letter-spacing:.02em}',
            '.yzik-kim span{font-size:1.5vh;color:#93a3c7;font-weight:700}',
            '.yzik-seri{text-align:center;line-height:1}.yzik-seri small{display:block;font-size:1.2vh;font-weight:800;color:#93a3c7;letter-spacing:.12em}.yzik-seri b{font-family:"Barlow Condensed",sans-serif;font-size:5vh}.yzik-seri i{font-style:normal;font-size:2.4vh;color:#93a3c7}',
            '.yzik-kursu{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:1vw;flex:none}',
            // v445 kürsü kartı dikey (yan yana 4 kart dar kalınca ad hiç görünmüyordu): üstte fotoğraf + hedef, altta ad, oklar + toplam
            '.yzik-k{border-radius:1.6vh;border:.35vh solid var(--r);background:linear-gradient(180deg,color-mix(in srgb,var(--r) 22%,#0f1830),#0f1830 60%);display:flex;flex-direction:column;align-items:center;gap:.5vh;padding:1vh .7vw .9vh;min-width:0;cursor:pointer;color:inherit;font:inherit;text-align:center;position:relative}',
            '.yzik-k .ust{display:flex;align-items:center;justify-content:center;gap:.8vw;position:relative}',
            '.yzik-k .md{position:absolute;left:-.4vw;top:-.4vh;font-family:"Barlow Condensed",sans-serif;font-weight:800;font-size:2.3vh;background:var(--r);color:#10131c;border-radius:99px;padding:.05vh .6vw;z-index:1;box-shadow:0 .3vh .8vh rgba(0,0,0,.4)}',
            '.yzik-k .ad{font-weight:900;font-size:2.3vh;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}',
            '.yzik-k .satir{display:flex;align-items:center;justify-content:center;gap:.7vw;font-size:2.2vh;max-width:100%}',
            '.yzik-k .top{font-family:"Barlow Condensed",sans-serif;font-weight:800;font-size:3.6vh;line-height:1;flex:none;font-variant-numeric:tabular-nums;color:var(--r)}',
            '.yzik-alan{position:relative;flex:1;min-height:0}',
            '.yzik-c{position:absolute;left:0;top:0;border-radius:1.4vh;background:#17244a;border:1px solid #24345a;display:flex;align-items:center;gap:.8vw;padding:0 .9vw;transition:transform .9s cubic-bezier(.5,0,.2,1),box-shadow .4s;cursor:pointer;color:inherit;font:inherit;text-align:left;min-width:0}',
            '.yzik-c.parla{box-shadow:0 0 0 .35vh #7cf2b4,0 0 3vh rgba(124,242,180,.45)}',
            '.yzik-c .no{font-family:"Barlow Condensed",sans-serif;font-weight:800;color:#93a3c7;flex:none;width:2.2em;text-align:center}',
            '.yzik-c .bil{min-width:0;flex:1;display:flex;flex-direction:column;gap:.3em}',
            '.yzik-c .ad{font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
            '.yzik-c .alt{color:#93a3c7;font-weight:700;font-size:.72em}',
            '.yzik-c .top{font-family:"Barlow Condensed",sans-serif;font-weight:800;flex:none;font-size:1.7em;font-variant-numeric:tabular-nums}',
            '.yzik-av{flex:none;border-radius:50%;display:grid;place-items:center;font-weight:900;color:#10131c;overflow:hidden;border:.25vh solid rgba(255,255,255,.7)}',
            '.yzik-av img{width:100%;height:100%;object-fit:cover}',
            '.yzik-oklar{display:flex;gap:.25em;flex-wrap:wrap}',
            '.yzik-ok{width:1.45em;height:1.45em;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:.7em;border:.15em solid rgba(255,255,255,.7)}',
            '.yzik-hedef{flex:none;overflow:visible}',
            // 🎉 eğlence (v445): kart zıplar, oklar hedefe tek tek konar, sarıya girince yıldız saçılır
            '.yzik-c.zipla,.yzik-k.zipla{animation:yzikZipla .7s}',
            '@keyframes yzikZipla{0%{scale:1}25%{scale:1.07}55%{scale:.97}100%{scale:1}}',
            '.yzik-hedef .yzk-n{transform-box:fill-box;transform-origin:center}',
            '.yzik-hedef.yeni .yzk-n{animation:yzikKon .55s cubic-bezier(.3,1.6,.5,1) backwards}',
            '@keyframes yzikKon{0%{opacity:0;transform:scale(3.2)}100%{opacity:1;transform:scale(1)}}',
            '.yzik-yildiz{position:absolute;left:50%;top:50%;font-size:2.6vh;pointer-events:none;z-index:4;animation:yzikYildiz 1.3s ease-out forwards}',
            '@keyframes yzikYildiz{0%{opacity:0;transform:translate(-50%,-50%) scale(.4)}20%{opacity:1}100%{opacity:0;transform:translate(calc(-50% + var(--dx)),calc(-50% + var(--dy))) scale(1.3) rotate(160deg)}}',
            // 🎉 Çok eğlenceli: büyük sahne — fotoğraf, ad, kocaman hedef, oklar uçarak konar, konfeti
            '.yzik-spot{position:fixed;z-index:32200;pointer-events:none;display:flex;align-items:center;justify-content:center;font-family:Nunito,Inter,system-ui,sans-serif;color:#eef3ff;animation:yzikSpot 3.6s forwards}',
            '.yzik-spot-ic{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.2vh;background:radial-gradient(circle at 50% 35%,#24407a,#0c1426 72%);border:.4vh solid #ffcc33;border-radius:3vh;box-shadow:0 0 0 1vh rgba(255,204,51,.15),0 3vh 8vh rgba(0,0,0,.6);overflow:hidden;padding:2vh 1.5vw}',
            '.yzik-spot .yzik-av{border-width:.6vh;box-shadow:0 0 2.2vh rgba(255,204,51,.45)}',
            '.yzik-spot-ad{font-family:"Barlow Condensed","Arial Narrow",sans-serif;font-weight:800;font-size:5.4vh;letter-spacing:.02em;line-height:1;text-align:center;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
            '.yzik-spot-ovgu{background:#7cf2b4;color:#0b2a1c;font-weight:900;font-size:3vh;padding:.6vh 1.6vw;border-radius:99px;animation:yzikKon .5s 1.4s backwards}',
            '.yzik-spot-puan{font-family:"Barlow Condensed",sans-serif;font-weight:800;font-size:7vh;line-height:1;color:#ffcc33;animation:yzikKon .5s 1.2s backwards}',
            '.yzik-spot svg .yzk-n{transform-box:fill-box;transform-origin:center;animation:yzikUc .45s cubic-bezier(.2,.8,.3,1.2) backwards}',
            '@keyframes yzikUc{0%{opacity:0;transform:translate(0,-60px) scale(4)}70%{opacity:1}100%{opacity:1;transform:none}}',
            '@keyframes yzikSpot{0%{opacity:0;transform:scale(.6)}8%{opacity:1;transform:scale(1.03)}12%{transform:scale(1)}88%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(.9)}}',
            '.yzik-konfeti{position:absolute;top:-3vh;width:1.2vh;height:2vh;border-radius:.3vh;animation:yzikKonfeti linear forwards}',
            '@keyframes yzikKonfeti{0%{transform:translateY(0) rotate(0)}100%{transform:translateY(110vh) rotate(720deg)}}',
            '.yzik-balon{position:absolute;left:50%;top:-.6vh;transform:translate(-50%,-100%);background:#7cf2b4;color:#0b2a1c;font-weight:900;font-size:2vh;padding:.5vh 1vw;border-radius:1.2vh;white-space:nowrap;z-index:5;pointer-events:none;animation:yzikBalon 4s forwards}',
            // v445: kart balonu kartın KENDİ alt kenarında (eskiden üstteki kartın skorunu kapatıyordu)
            '.yzik-c .yzik-balon,.yzik-k .yzik-balon{top:auto;bottom:-.9vh;left:auto;right:.6vw;transform:none;font-size:1.8vh;padding:.35vh .8vw;animation-name:yzikBalon2;box-shadow:0 .4vh 1.2vh rgba(0,0,0,.45)}',
            '.yzik-c .yzik-balon::after,.yzik-k .yzik-balon::after{display:none}',
            '@keyframes yzikBalon2{0%{opacity:0;transform:scale(.6)}10%{opacity:1;transform:scale(1.08)}16%{transform:scale(1)}85%{opacity:1}100%{opacity:0}}',
            '.yzik-balon::after{content:"";position:absolute;left:50%;bottom:-.7vh;margin-left:-.7vh;border:.7vh solid transparent;border-top-color:#7cf2b4;border-bottom:0}',
            '@keyframes yzikBalon{0%{opacity:0;transform:translate(-50%,-80%) scale(.7)}10%{opacity:1;transform:translate(-50%,-100%) scale(1)}85%{opacity:1}100%{opacity:0;transform:translate(-50%,-130%)}}',
            '.yzik-alt{display:flex;align-items:center;gap:.8vw;flex-wrap:wrap}',
            '.yzik-alt .yz-tv-kontrol{margin:0}',
            '.yzik-not{font-weight:800;font-size:1.6vh;color:#93a3c7}',
            // v443 düzen: üst bar + [ana (kürsü, kartlar, tablo örtüsü) | analiz paneli] + alt bar
            '.yzik-govde{flex:1;min-height:0;display:flex;gap:1.2vw}',
            '.yzik-ana{flex:1;min-width:0;display:flex;flex-direction:column;gap:1.2vh;position:relative}',
            '.yzik-alan{flex:1;min-height:0}',
            '.yzik-analiz{flex:none;display:flex;flex-direction:column;gap:1vh;background:rgba(255,255,255,.04);border:1px solid #24345a;border-radius:1.6vh;padding:1.2vh 1vw;overflow:hidden}',
            '#yzk[data-analiz="buyuk"] .yzik-analiz{width:34vw}#yzk[data-analiz="kucuk"] .yzik-analiz{width:19vw}',
            '.yzik-an-bas{display:flex;align-items:center;justify-content:space-between;gap:.6vw;font-size:2.1vh}',
            '.yzik-an-kim{display:flex;align-items:center;gap:.7vw;font-size:2vh}.yzik-an-kim .yzik-an-ad{display:flex;flex-direction:column;min-width:0;flex:1}.yzik-an-kim .yzik-oklar{flex:none}.yzik-an-kim b{font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.yzik-an-kim small{color:#93a3c7;font-weight:700;font-size:1.5vh}',
            '.yzik-an-hedef{width:100%;flex:1;min-height:0;max-height:52vh}',
            '#yzk[data-analiz="kucuk"] .yzik-an-cubuk, #yzk[data-analiz="kucuk"] .yzik-an-not{display:none}',
            '.yzik-an-not{font-size:1.45vh;color:#93a3c7;font-weight:700;display:flex;align-items:center;gap:.4vw;flex-wrap:wrap}.yzik-an-not i{display:inline-block;width:1.3vh;height:1.3vh;border-radius:50%}.yzik-an-not i.yesil{background:#7cf2b4}.yzik-an-not i.beyaz{background:#fff;opacity:.6}',
            '.yzik-an-cubuk{display:flex;flex-direction:column;gap:.45vh}.yzik-an-c{display:grid;grid-template-columns:5.5em 1fr 2.2em;align-items:center;gap:.5vw;font-size:1.55vh;font-weight:800}.yzik-an-c i{height:1.3vh;border-radius:99px;background:rgba(255,255,255,.08);overflow:hidden}.yzik-an-c i b{display:block;height:100%;border-radius:99px}.yzik-an-c em{font-style:normal;text-align:right;font-variant-numeric:tabular-nums}',
            '.yzik-an-ozet{font-size:1.6vh;color:#93a3c7;font-weight:700}.yzik-an-ozet b{color:#eef3ff}',
            // büyük, şeffaf düğmeler
            '.yzik-arac{display:flex;gap:.7vw;flex-wrap:wrap}',
            '.yzik-seffaf{font:800 2vh Nunito,Inter,system-ui,sans-serif;color:#eef3ff;background:rgba(255,255,255,.07);border:.2vh solid rgba(255,255,255,.28);border-radius:1.4vh;padding:1.1vh 1.2vw;min-height:5.4vh;cursor:pointer;backdrop-filter:blur(6px);white-space:nowrap}',
            '.yzik-seffaf b{font-weight:900;color:#ffcc33}.yzik-seffaf.on{border-color:#7cf2b4;background:rgba(124,242,180,.14)}.yzik-seffaf:hover{background:rgba(255,255,255,.14)}.yzik-seffaf.kucuk{min-height:0;padding:.5vh .8vw;font-size:1.6vh}',
            '.yzik-seffaf:focus-visible{outline:.3vh solid #ffcc33;outline-offset:.2vh}',
            // tablo örtüsü
            '.yzik-tablo{position:absolute;inset:0;z-index:6;background:rgba(12,20,38,.97);border:1px solid #24345a;border-radius:1.6vh;padding:1.2vh 1vw;overflow:auto;display:flex;flex-direction:column;gap:1vh}',
            '.yzik-tablo[hidden]{display:none}.yzik-tablo-bas{display:flex;align-items:center;justify-content:space-between;font-size:2.2vh}',
            // sayaç boyu (yzSayacHTML'in TV ölçüsü 5,6vw geniş ekranda üstten taşıyordu)
            '#yzk .yz-sayac{min-width:0;padding:.6vh 1.4vw;border-radius:1.4vh;line-height:1}',
            '#yzk[data-sayac="buyuk"] .yz-sayac-sure{font-size:min(8vw,12vh)}#yzk[data-sayac="buyuk"] .yz-sayac-alt{font-size:1.6vh}',
            '#yzk[data-sayac="kucuk"] .yz-sayac-sure{font-size:min(3vw,5vh)}#yzk[data-sayac="kucuk"] .yz-sayac-alt{font-size:1.2vh}',
            '@media (prefers-reduced-motion:reduce){.yzik-c{transition:none}.yzik-balon,.yzik-c.zipla,.yzik-k.zipla,.yzik-hedef.yeni .yzk-n,.yzik-spot svg .yzk-n,.yzik-konfeti,.yzik-yildiz{animation:none}}'
        ].join('\n');
        document.head.appendChild(s);
    }
    function sonSeri(sk) { for (let i = sk.length - 1; i >= 0; i--) if (sk[i] && sk[i].length) return i; return -1; }
    // v445 düzeltme: eskiden yzFotoYuz()'un çıktısında src="…" aranıyordu, o ise background-image döndürür → fotoğraf HİÇ çıkmıyordu.
    // Adres doğrudan yzFotoSrc'den (veli izni olan fotoğraf; izinsiz fotoğraf TV'de bilerek gösterilmez). data-foto-k: fotoğraf
    // listesi sonradan gelirse fotoDegisti() yerinde günceller.
    function karma(s) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
    function avatar(k, ad, px) {
        let src = typeof yzFotoSrc === 'function' ? yzFotoSrc(k) : '';
        return '<span class="yzik-av" data-foto-k="s:' + esc(k) + '" style="width:' + px + 'px;height:' + px + 'px;font-size:' + Math.round(px * 0.42) + 'px;background-color:' + AV_RENK[karma(k) % AV_RENK.length] + (src ? ";background-image:url('" + src + "');background-size:cover;background-position:center;color:transparent" : '') + '">' + esc((ad || '?').charAt(0).toLocaleUpperCase('tr-TR')) + '</span>';
    }
    // Bir serinin ok yerleri. Hedefe dokunarak / yönle girildiyse gerçek yer; yalnız puan girildiyse (⚡ yön basılmadan, 🔢 tuşlar)
    // ok o puanın halkasına, her ok için sabit bir açıyla konur (v445, kullanıcı: "attığı yerler gözükmüyor").
    function noktalar(o, k, seri) {
        let ser = (yzSkor(o, k)[seri] || []), kon = [];
        try { kon = (typeof yzKonumlar === 'function' ? yzKonumlar(o, k) : []).filter(function (p) { return p.seri === seri; }); } catch (e) {}
        if (kon.length) return kon.map(function (p, i) { return { x: p.x, y: p.y, v: String(ser[i] || '').toUpperCase() }; });
        return ser.map(function (v, i) {
            let u = String(v).toUpperCase(), r = u === 'M' ? 1.04 : u === 'X' ? 0.03 : Math.min(0.97, Math.max(0.03, (10.5 - (parseInt(u, 10) || 0)) / 10)), a = (karma(k + '|' + seri + '|' + i) % 360) * Math.PI / 180;
            return { x: Math.cos(a) * r, y: Math.sin(a) * r, v: u, yaklasik: true };
        });
    }
    function oklarHTML(oklar) { return '<span class="yzik-oklar">' + (oklar || []).map(function (v) { let u = String(v).toUpperCase(); return '<i class="yzik-ok" style="background:' + (YZK_RENK[u] || '#4a5878') + ';color:' + (YZK_YAZI[u] || '#10131c') + '">' + esc(u) + '</i>'; }).join('') + '</span>'; }
    const HALKALAR = [[100, '#f4f6fb'], [80, '#20242e'], [60, '#3fa7ff'], [40, '#ff4d5e'], [20, '#ffd23f']];
    function hedefSvg(nk, px, cls, gecikme, r, numara) {
        let h = HALKALAR.map(function (x) { return '<circle r="' + x[0] + '" fill="' + x[1] + '" stroke="#0006" stroke-width="1"/>'; }).join('') + '<circle r="4" fill="none" stroke="#0008" stroke-width="1.5"/>';
        return '<svg class="yzik-hedef' + (cls ? ' ' + cls : '') + '" viewBox="-114 -114 228 228" width="' + px + '" height="' + px + '" aria-hidden="true">' + h + nk.map(function (p, i) {
            return '<circle class="yzk-n" style="animation-delay:' + ((gecikme || 0.3) * i + (gecikme ? 0.15 : 0)).toFixed(2) + 's" cx="' + (p.x * 100).toFixed(1) + '" cy="' + (p.y * 100).toFixed(1) + '" r="' + (r || 14) + '" fill="#7cf2b4" stroke="#0b2a1c" stroke-width="4"/>'
                + (numara ? '<text class="yzk-n" style="animation-delay:' + ((gecikme || 0.3) * i + (gecikme ? 0.15 : 0)).toFixed(2) + 's" x="' + (p.x * 100).toFixed(1) + '" y="' + (p.y * 100 + r * 0.42).toFixed(1) + '" text-anchor="middle" font-size="' + Math.round(r * 1.2) + '" font-weight="900" fill="#0b2a1c">' + (i + 1) + '</text>' : '');
        }).join('') + '</svg>';
    }
    function miniHedef(o, k, seri, px, yeni) { let nk = noktalar(o, k, seri); return nk.length ? hedefSvg(nk, px, yeni ? 'yeni' : '', yeni ? 0.35 : 0) : ''; }
    function yildizlar(ser) {
        let sari = (ser || []).filter(function (v) { let u = String(v).toUpperCase(); return u === 'X' || u === '10' || u === '9'; }).length; if (!sari) return '';
        let s = ''; for (let i = 0; i < 4 + sari * 2; i++) { let a = i / (4 + sari * 2) * 6.283; s += '<span class="yzik-yildiz" style="--dx:' + Math.round(Math.cos(a) * 9) + 'vh;--dy:' + Math.round(Math.sin(a) * 6) + 'vh;animation-delay:' + (i * 0.04).toFixed(2) + 's">⭐</span>'; }
        return s;
    }
    // ---- 🎉 Çok eğlenceli: ses + büyük sahne (sıra ile; en çok 3 bekler)
    function ses(fr, t0, sure, tip, guc) {
        try { if (typeof _yz === 'undefined' || !_yz.ses || typeof yzSesHazirla !== 'function') return; yzSesHazirla(); let c = _yz.ac; if (!c) return;
            let os = c.createOscillator(), g = c.createGain(), t = c.currentTime + t0; os.type = tip || 'triangle'; os.frequency.value = fr;
            g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(guc || 0.18, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
            os.connect(g); g.connect(c.destination); os.start(t); os.stop(t + sure + 0.05); } catch (e) {}
    }
    function spotSira(k, seri, yazi) { _yzk.kuyruk = (_yzk.kuyruk || []).filter(function (x) { return x.k !== k; }).concat([{ k: k, seri: seri, yazi: yazi }]).slice(-3); if (!_yzk.spotZ) spotOynat(); }
    function spotOynat() {
        let x = (_yzk.kuyruk || []).shift(), o = yzOku(), el = document.getElementById('yz-tv');
        if (!x || !o.durum || o.durum.asama !== 'tur' || !el || !el.classList.contains('yzk-acik')) { _yzk.spotZ = null; return; }
        let ser = yzSkor(o, x.k)[x.seri] || [], nk = noktalar(o, x.k, x.seri), giris = document.getElementById('yz-giris'), W = innerWidth, H = innerHeight;
        // skor penceresi açıksa (koç TV'nin kendisinden giriyor) sahne pencerenin SOLUNA oturur, girişi kapatmaz; dar ekranda o an atlanır
        let yan = !!giris, gen = yan ? Math.min(W * 0.5 - 300, H * 0.62) : Math.min(W * 0.46, H * 0.8);
        if (yan && gen < 300) { _yzk.spotZ = setTimeout(spotOynat, 50); return; }
        let hp = Math.round(Math.min(gen * 0.62, H * 0.36)), sp = document.createElement('div'); sp.className = 'yzik-spot';
        sp.style.cssText = 'width:' + Math.round(gen) + 'px;height:' + Math.round(Math.min(H * 0.9, gen * 1.45)) + 'px;top:50%;margin-top:' + (-Math.round(Math.min(H * 0.9, gen * 1.45) / 2)) + 'px;' + (yan ? 'left:' + Math.round(W * 0.02) + 'px' : 'left:50%;margin-left:' + (-Math.round(gen / 2)) + 'px');
        let sari = ser.filter(function (v) { let u = String(v).toUpperCase(); return u === 'X' || u === '10' || u === '9'; }).length, konfeti = '';
        let renk = ['#ffd23f', '#ff4d5e', '#3fa7ff', '#7cf2b4', '#c79bff', '#ff8a5c'];
        for (let i = 0; i < (sari ? 46 : 22); i++) konfeti += '<i class="yzik-konfeti" style="left:' + (karma(x.k + i) % 100) + '%;background:' + renk[i % renk.length] + ';animation-duration:' + (1.6 + (i % 7) * 0.25).toFixed(2) + 's;animation-delay:' + (1.1 + (i % 9) * 0.08).toFixed(2) + 's"></i>';
        sp.innerHTML = '<div class="yzik-spot-ic">' + konfeti + avatar(x.k, yzKAd(x.k), Math.round(Math.min(gen * 0.3, H * 0.16))) + '<div class="yzik-spot-ad">' + esc(yzKisaAd(yzKAd(x.k))) + '</div>'
            + hedefSvg(nk, hp, '', 0.35, 11, true) + '<div class="yzik-spot-puan">+' + yzTop(ser) + '</div><div class="yzik-spot-ovgu">' + esc(x.yazi || '') + '</div></div>';
        (document.fullscreenElement && document.fullscreenElement !== document.documentElement ? document.fullscreenElement : document.body).appendChild(sp);
        nk.forEach(function (p, i) { ses(p.v === 'M' ? 140 : 210, 0.15 + 0.35 * i + 0.3, 0.12, 'square', 0.08); });
        if (sari) [660, 880, 1100, 1320].forEach(function (fr, i) { ses(fr, 1.25 + i * 0.09, 0.25, 'triangle', 0.14); }); else [520, 700].forEach(function (fr, i) { ses(fr, 1.25 + i * 0.12, 0.22, 'sine', 0.12); });
        _yzk.spotZ = setTimeout(function () { sp.remove(); spotOynat(); }, 3650);
    }
    // 🎙️ v508 SESLİ YORUM (kullanıcı: "minikler için yapacağımız yarışmada da yorum olarak sesli komutlar ekle, yine Gemini"):
    // skor girilince TV'de "Ad Soyad!" (mevcut /ses/ad kaydı) + övgünün türüne göre Gemini cümlesi (/ses/yarisma/<kat>-<j>.mp3).
    // Kayıt yoksa SESSİZ (robot ses yok). Eğlence 'sade' iken konuşmaz; TV'deki 🔇 düğmesi dag_yz_k_ses = '0'.
    /*YZ_YORUM*/const YZ_YORUM = {
        "ilk": ["İlk serin, hoş geldin yarışmaya!", "Yarışma başladı, ilk oklar yolda!", "İşte ilk seri, harika bir başlangıç!", "Sahneye hoş geldin, ilk okların çok güzel!"],
        "rekor": ["Kişisel rekor! Bugünün en iyi serisi!", "Rekor kırıldı! Muhteşem!", "Bu senin en yüksek serin! Bravo!", "Yeni rekor! Alkışlar senin için!"],
        "sari2": ["İki ok birden sarıda! Müthiş!", "Sarı, sarı! Nişan harika!", "Ortaya iki ok! Şampiyon gibi!", "Sarının içine ok yağdı!"],
        "sari1": ["Sarıya girdi! Tam ortaya!", "Bir ok sarının içinde! Süper!", "İşte sarı! Böyle devam!", "Altın halkayı buldun!"],
        "hepsi": ["Bütün oklar hedefte! Çok güzel!", "Hiç ıska yok! Tebrikler!", "Oklar hep hedefte! Harika kontrol!", "Hepsi isabet! Bravo!"],
        "artis": ["Bir öncekinden daha iyi! Yükseliyorsun!", "Puanın arttı! Gelişiyorsun!", "Her seride daha iyi! Süper!", "Yukarı doğru gidiyorsun! Aferin!"],
        "genel": ["Güzel duruş, devam et!", "Her ok seni geliştiriyor!", "Derin bir nefes, sıradaki seri senin!", "Cesur atış! Alkışlar!"]
    };/*YZ_YORUM_SON*/
    const YZ_SES_V = 1;
    let _yzSesVar = null, _yzSesCalan = [], _yzSesSon = {};
    function yzSesVarYukle() { if (_yzSesVar) return; _yzSesVar = []; try { fetch('/ses/yarisma/var.json?v=' + YZ_SES_V).then(function (r) { return r.ok ? r.json() : []; }).then(function (j) { _yzSesVar = Array.isArray(j) ? j : []; }).catch(function () {}); } catch (e) {} }
    function yzSlug(ad, ilk) { let k = String(ad || '').trim().split(/\s+/).filter(Boolean); if (ilk) k = k.slice(0, 1); return k.map(function (w) { return w.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, function (c) { return { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c]; }).replace(/[^a-z0-9]/g, ''); }).filter(Boolean).join('-'); }
    function yzSesAcik() { try { return localStorage.getItem('dag_yz_k_ses') !== '0' && localStorage.getItem('dag_km_oyun_sessiz') !== '1'; } catch (e) { return true; } }
    function yzSesliYorum(k, kat) {
        yzSesVarYukle(); if (!yzSesAcik()) return;
        let l = (_yzSesVar || []).filter(function (x) { return x.indexOf(kat + '-') === 0; }); if (!l.length) return;
        let son = _yzSesSon[kat], uygun = l.filter(function (x) { return x !== son; }), dosya = (uygun.length ? uygun : l)[Math.floor(Math.random() * (uygun.length ? uygun : l).length)]; _yzSesSon[kat] = dosya;
        _yzSesCalan.forEach(function (a) { try { a.onended = a.onerror = null; a.pause(); } catch (e) {} }); _yzSesCalan = [];
        let cumle = new Audio('/ses/yarisma/' + dosya + '.mp3?v=' + YZ_SES_V), ad = new Audio('/ses/ad/' + yzSlug(yzKAd(k)) + '.mp3'), ilkAd = null, bitti = false;
        _yzSesCalan = [ad, cumle];
        let cumleCal = function () { if (bitti) return; bitti = true; cumle.play().catch(function () {}); };
        ad.onended = cumleCal;
        ad.onerror = function () { ilkAd = new Audio('/ses/ad/' + yzSlug(yzKAd(k), true) + '.mp3'); _yzSesCalan.push(ilkAd); ilkAd.onended = cumleCal; ilkAd.onerror = cumleCal; ilkAd.play().catch(cumleCal); };
        setTimeout(function () { ad.play().catch(function () { if (ad.onerror) ad.onerror(); }); }, 900);
    }
    window.yzSesliYorum = yzSesliYorum;
    window.yzKartSes = function () { try { localStorage.setItem('dag_yz_k_ses', yzSesAcik() ? '0' : '1'); } catch (e) {} let el = document.getElementById('yz-tv'), o = yzOku(); if (el && o.durum && o.durum.asama === 'tur') window.yzKartlarCiz(el, o); };
    function ovguKat(o, k, sk, i) {
        let ser = sk[i] || [], t = yzTop(ser), onceki = [];
        for (let j = 0; j < i; j++) if (sk[j] && sk[j].length) onceki.push(yzTop(sk[j]));
        let u = ser.map(function (v) { return String(v).toUpperCase(); }), sari = u.filter(function (v) { return v === 'X' || v === '10' || v === '9'; }).length, isabet = u.filter(function (v) { return v !== 'M'; }).length;
        if (!onceki.length) return 'ilk'; if (t > Math.max.apply(null, onceki)) return 'rekor'; if (sari >= 2) return 'sari2'; if (sari === 1) return 'sari1';
        if (isabet === u.length && u.length) return 'hepsi'; if (t > onceki[onceki.length - 1]) return 'artis'; return 'genel';
    }
    // Övgü — her zaman olumlu (kullanıcı: "arada övgüler versin, moral yazısı çıksın")
    function ovgu(o, k, sk, i) {
        let ser = sk[i] || [], t = typeof yzTop === 'function' ? yzTop(ser) : 0, onceki = [];
        for (let j = 0; j < i; j++) if (sk[j] && sk[j].length) onceki.push(yzTop(sk[j]));
        let u = ser.map(function (v) { return String(v).toUpperCase(); }), sari = u.filter(function (v) { return v === 'X' || v === '10' || v === '9'; }).length, isabet = u.filter(function (v) { return v !== 'M'; }).length;
        if (!onceki.length) return 'İlk serin, hoş geldin! 🎉';
        if (t > Math.max.apply(null, onceki)) return 'Kişisel rekor: ' + t + '! 🚀';
        if (sari >= 2) return sari + ' ok sarıda! ⭐';
        if (sari === 1) return 'Sarıya girdi! ⭐';
        if (isabet === u.length && u.length) return 'Hepsi isabet! 🎯';
        if (t > onceki[onceki.length - 1]) return 'Bir öncekinden +' + (t - onceki[onceki.length - 1]) + '! 📈';
        let h = 0; for (let j = 0; j < k.length; j++) h += k.charCodeAt(j);
        return ['Güzel duruş, devam! 💪', 'Her ok seni geliştiriyor 🌱', 'Nefes al, sıradaki senin! 🌟', 'Cesur atış! 🏹'][(h + i) % 4];
    }

    // v443 (kullanıcı: "attığı yerlerin analizlerini göster ama büyük olsun, küçültebilelim de; yanına tabloyu göster butonu,
    // büyük, şeffaf; saniyenin de büyük küçük alternatifi"): 🎯 analiz paneli (büyük / küçük / kapalı), 📋 tablo örtüsü, ⏱ sayaç boyu.
    function ayar(a, v) { try { if (v !== undefined) localStorage.setItem('dag_yz_k_' + a, v); return localStorage.getItem('dag_yz_k_' + a); } catch (e) { return null; } }
    function analizBoy() { let v = ayar('analiz'); return ['buyuk', 'kucuk', 'kapali'].indexOf(v) !== -1 ? v : 'buyuk'; }
    function sayacBoy() { return ayar('sayac') === 'kucuk' ? 'kucuk' : 'buyuk'; }
    function yeniden() { let el = document.getElementById('yz-tv'), o = yzOku(); if (el && o.durum && o.durum.asama === 'tur') window.yzKartlarCiz(el, o); }
    window.yzKartAnaliz = function () { let s = analizBoy(); ayar('analiz', s === 'buyuk' ? 'kucuk' : s === 'kucuk' ? 'kapali' : 'buyuk'); yeniden(); };
    window.yzKartSayac = function () { ayar('sayac', sayacBoy() === 'buyuk' ? 'kucuk' : 'buyuk'); yeniden(); };
    window.yzKartTablo = function () { _yzk.tablo = !_yzk.tablo; yeniden(); };
    const HALKA = [['sari', 'Sarı', '#ffd23f', ['X', '10', '9']], ['kirmizi', 'Kırmızı', '#ff4d5e', ['8', '7']], ['mavi', 'Mavi', '#3fa7ff', ['6', '5']], ['siyah', 'Siyah', '#20242e', ['4', '3']], ['beyaz', 'Beyaz', '#f4f6fb', ['2', '1']], ['iska', 'Iska', '#4a5878', ['M']]];
    function analizHTML(o, seri, boy) {
        let d = o.durum, k = _yzk.sonK && d.katilimci.indexOf(_yzk.sonK) !== -1 ? _yzk.sonK : null;
        if (!k) d.katilimci.forEach(function (x) { if (yzSkor(o, x)[seri]) k = x; });
        let tum = [], say = {}, okN = 0, top = 0; HALKA.forEach(function (h) { say[h[0]] = 0; });
        d.katilimci.forEach(function (x) {
            let e = yzSkor(o, x)[seri] || []; e.forEach(function (v) { let u = String(v).toUpperCase(); HALKA.forEach(function (h) { if (h[3].indexOf(u) !== -1) say[h[0]]++; }); okN++; top += YZ_DEGER[u] || 0; });
            try { yzKonumlar(o, x).filter(function (p) { return p.seri === seri; }).forEach(function (p) { tum.push({ x: p.x, y: p.y, k: x, n: p.n }); }); } catch (e2) {}
        });
        let benim = tum.filter(function (p) { return p.k === k; }), ser = k ? (yzSkor(o, k)[seri] || []) : [];
        let r = [[100, '#f4f6fb'], [80, '#20242e'], [60, '#3fa7ff'], [40, '#ff4d5e'], [20, '#ffd23f']].map(function (x) { return '<circle r="' + x[0] + '" fill="' + x[1] + '" stroke="#0006" stroke-width="1"/>'; }).join('') + '<circle r="4" fill="none" stroke="#0008" stroke-width="1.5"/>';
        let digerleri = tum.filter(function (p) { return p.k !== k; }).map(function (p) { return '<circle cx="' + (p.x * 100).toFixed(1) + '" cy="' + (p.y * 100).toFixed(1) + '" r="4.5" fill="#fff" fill-opacity=".55" stroke="#10131c" stroke-opacity=".6" stroke-width="1.2"/>'; }).join('');
        let benimSvg = benim.map(function (p, i) { return '<g><circle cx="' + (p.x * 100).toFixed(1) + '" cy="' + (p.y * 100).toFixed(1) + '" r="10" fill="#7cf2b4" stroke="#0b2a1c" stroke-width="3"/><text x="' + (p.x * 100).toFixed(1) + '" y="' + (p.y * 100 + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#0b2a1c">' + (p.n || i + 1) + '</text></g>'; }).join('');
        let enCok = Math.max.apply(null, HALKA.map(function (h) { return say[h[0]]; }).concat([1]));
        let cubuk = HALKA.map(function (h) { return '<div class="yzik-an-c"><span>' + h[1] + '</span><i><b style="width:' + (say[h[0]] / enCok * 100).toFixed(0) + '%;background:' + h[2] + '"></b></i><em>' + say[h[0]] + '</em></div>'; }).join('');
        return '<div class="yzik-an-bas"><b>🎯 Atış analizi · ' + (seri + 1) + '. seri</b><button type="button" class="yzik-seffaf kucuk" onclick="yzKartAnaliz()" title="Analizi büyüt / küçült / kapat">' + (boy === 'buyuk' ? '⤡ Küçült' : '✕ Kapat') + '</button></div>'
            + (k ? '<div class="yzik-an-kim">' + avatar(k, yzKAd(k), Math.round(innerHeight * (boy === 'buyuk' ? 0.05 : 0.035))) + '<span class="yzik-an-ad"><b>' + esc(yzKisaAd(yzKAd(k))) + '</b><small>son giren · ' + (ser.length ? 'bu seri ' + yzTop(ser) + ' puan' : 'bekliyor') + '</small></span>' + oklarHTML(ser) + '</div>' : '<div class="yzik-an-kim"><small>Bu serinin ilk skoru girilince burada</small></div>')
            + '<svg class="yzik-an-hedef" viewBox="-110 -110 220 220" aria-label="Hedefte okların yeri">' + r + digerleri + benimSvg + '</svg>'
            + (tum.length ? '<div class="yzik-an-not"><i class="yesil"></i> ' + esc(k ? yzKisaAd(yzKAd(k)) : '') + ' · <i class="beyaz"></i> sınıfın diğer okları (' + (tum.length - benim.length) + ')</div>' : '<div class="yzik-an-not">Ok yerleri, skor girerken hedefe dokunulursa burada görünür.</div>')
            + '<div class="yzik-an-cubuk">' + cubuk + '</div>'
            + '<div class="yzik-an-ozet">Sınıf bu seride <b>' + okN + '</b> ok · ok başı <b>' + (okN ? (top / okN).toFixed(1).replace('.', ',') : '–') + '</b></div>';
    }

    window.yzKartlarCiz = function (el, o) {
        css();
        let d = o.durum, f = yzFormat(d), seri = Math.min(d.seri, f.seri - 1), mod = yzSiraModu(d), gercek = yzSiralama(o), simdi = Date.now(), eg = typeof yzEglence === 'function' ? yzEglence(d) : 'biraz';
        if (!el.classList.contains('yzk-acik') || !el.querySelector('#yzk')) {
            el.classList.add('yzk-acik'); el.classList.remove('yzs-acik', 'yzh-acik', 'kagit');
            el.innerHTML = '<div id="yzk"><div class="yzik-bas"></div><div class="yzik-govde"><div class="yzik-ana"><div class="yzik-kursu"></div><div class="yzik-alan"></div><div class="yzik-tablo" hidden></div></div><div class="yzik-analiz"></div></div><div class="yzik-alt"></div></div>';
            _yzk = { son: {}, balon: {}, ilk: true, tablo: false, sonK: null };
        }
        let kok = el.querySelector('#yzk'), aBoy = analizBoy(), sBoy = sayacBoy();
        kok.setAttribute('data-analiz', aBoy); kok.setAttribute('data-sayac', sBoy);
        // yeni giriş: imza değişti → parla + balon
        let yeni = {};
        gercek.forEach(function (r) {
            let sk = yzSkor(o, r.k), imza = sk.map(function (e) { return (e || []).join(''); }).join('|');
            if (!_yzk.ilk && _yzk.son[r.k] != null && _yzk.son[r.k] !== imza) { let i = sonSeri(sk); if (i >= 0) { _yzk.balon[r.k] = { t: simdi, yazi: ovgu(o, r.k, sk, i), seri: i, ilk: true }; if (eg === 'cok') spotSira(r.k, i, _yzk.balon[r.k].yazi); if (eg !== 'sade') { try { yzSesliYorum(r.k, ovguKat(o, r.k, sk, i)); } catch (e) {} } } _yzk.sonK = r.k; }
            _yzk.son[r.k] = imza;
            if (eg !== 'sade' && _yzk.balon[r.k] && simdi - _yzk.balon[r.k].t < 4000) yeni[r.k] = _yzk.balon[r.k];
        });
        _yzk.ilk = false;
        let bek = yzBekleyenler(o, seri).length;
        kok.querySelector('.yzik-bas').innerHTML = '<div class="yzik-kim"><small>DAĞ S.K. · SIRALAMA TURU</small><b>✨ IŞIKLI KARTLAR</b><span>' + esc(yzKatEtiket(d)) + esc(d.ayar.mesafe) + ' · ' + esc(f.ad) + ' · ' + d.katilimci.length + ' sporcu · ' + (bek ? (d.katilimci.length - bek) + '/' + d.katilimci.length + ' bu seriyi girdi' : '✓ herkes girdi') + '</span></div>'
            + '<div class="yzik-arac"><button type="button" class="yzik-seffaf' + (aBoy !== 'kapali' ? ' on' : '') + '" onclick="yzKartAnaliz()" title="Atış analizi: büyük → küçük → kapalı">🎯 Analiz <b>' + { buyuk: 'Büyük', kucuk: 'Küçük', kapali: 'Kapalı' }[aBoy] + '</b></button>'
            + '<button type="button" class="yzik-seffaf' + (_yzk.tablo ? ' on' : '') + '" onclick="yzKartTablo()">📋 ' + (_yzk.tablo ? 'Kartlara dön' : 'Tabloyu göster') + '</button>'
            + '<button type="button" class="yzik-seffaf" onclick="yzKartSayac()" title="Sayaç boyu">⏱ Sayaç <b>' + (sBoy === 'buyuk' ? 'Büyük' : 'Küçük') + '</b></button>'
            + '<button type="button" class="yzik-seffaf" onclick="yzKartSes()" title="Gemini sesli yorum">' + (yzSesAcik() ? '🔊 Yorum' : '🔇 Yorum') + (typeof yeniRozet === 'function' ? ' ' + yeniRozet() : '') + '</button>'
            + '<button type="button" class="yzik-seffaf' + (eg !== 'sade' ? ' on' : '') + '" onclick="yzEglenceSec(\'' + (eg === 'sade' ? 'biraz' : eg === 'biraz' ? 'cok' : 'sade') + '\')" title="Eğlence: Sade → Biraz → Çok">' + (eg === 'cok' ? '🎉' : eg === 'biraz' ? '🎈' : '🙂') + ' Eğlence <b>' + { sade: 'Sade', biraz: 'Biraz', cok: 'Çok' }[eg] + '</b>' + (typeof yeniRozet === 'function' ? yeniRozet() : '') + '</button></div>'
            + '<div class="yzik-seri"><small>SERİ</small><b>' + (seri + 1) + '<i>/' + f.seri + '</i></b></div>' + yzSayacHTML(o, 'yz-tv-sayac');
        // 🎯 analiz paneli + 📋 tablo örtüsü (kartların ölçüsü panel genişliğine göre alınsın diye önce bunlar)
        let an = kok.querySelector('.yzik-analiz'); an.hidden = aBoy === 'kapali'; if (aBoy !== 'kapali') an.innerHTML = analizHTML(o, seri, aBoy);
        let tb = kok.querySelector('.yzik-tablo'); tb.hidden = !_yzk.tablo;
        if (_yzk.tablo) tb.innerHTML = '<div class="yzik-tablo-bas"><b>📋 Sıralama tablosu</b><button type="button" class="yzik-seffaf" onclick="yzKartTablo()">✨ Kartlara dön</button></div><div class="yz-tv-tablo">' + yzGorunumHTML(o, yzSiralama(o), { tvGiris: true, duzenle: false }) + '</div>';
        // kürsü
        let kursu = mod === 'karisik' ? [] : gercek.filter(function (r) { return r.toplam > 0; }).slice(0, 4);
        let kEl = kok.querySelector('.yzik-kursu'); kEl.hidden = !kursu.length;
        kEl.innerHTML = kursu.map(function (r, i) {
            let sk = yzSkor(o, r.k), si = sonSeri(sk);
            let ky = yeni[r.k] && yeni[r.k].ilk, kp = Math.round(innerHeight * 0.075);
            return '<button type="button" class="yzik-k' + (ky ? ' zipla' : '') + '" style="--r:' + KURSU_R[i] + '" onclick="yzGirisAc(\'' + yzEnc(r.k) + '\',' + seri + ')"><span class="ust"><span class="md">' + r.sira + '.</span>' + avatar(r.k, r.ad, kp) + (si >= 0 ? miniHedef(o, r.k, si, kp, ky) : '') + '</span><span class="ad">' + esc(yzKisaAd(r.ad)) + '</span><span class="satir">' + oklarHTML(si >= 0 ? sk[si] : []) + '<span class="top">' + r.toplam + '</span></span>' + (yeni[r.k] ? '<span class="yzik-balon">' + esc(yeni[r.k].yazi) + '</span>' + (ky ? yildizlar(sk[si]) : '') : '') + '</button>';
        }).join('');
        // kartlar
        let ust = {}; kursu.forEach(function (r) { ust[r.k] = 1; });
        let liste = gercek.filter(function (r) { return !ust[r.k]; });
        if (mod !== 'normal') liste = yzKarisikSira(d, liste).map(function (r) { return Object.assign({}, r, { gizli: true }); });
        let alan = kok.querySelector('.yzik-alan'), W = alan.clientWidth || innerWidth * 0.96, H = alan.clientHeight || innerHeight * 0.5, n = Math.max(1, liste.length);
        let sut = Math.max(1, Math.min(n, W > 1500 ? 4 : W > 1000 ? 3 : W > 640 ? 2 : 1)); while (sut < 6 && Math.ceil(n / sut) * 64 > H) sut++;
        let sat = Math.ceil(n / sut), gap = Math.round(H * 0.018), kh = Math.max(46, Math.min(130, Math.floor((H - gap * (sat - 1)) / sat))), kw = (W - gap * (sut - 1)) / sut, fs = Math.round(kh * 0.24);
        alan.querySelectorAll('.yzik-c').forEach(function (c) { if (!liste.some(function (r) { return r.k === c.getAttribute('data-k'); })) c.remove(); });
        liste.forEach(function (r, i) {
            let c = null; alan.querySelectorAll('.yzik-c').forEach(function (x) { if (x.getAttribute('data-k') === r.k) c = x; });
            if (!c) { c = document.createElement('button'); c.type = 'button'; c.className = 'yzik-c'; c.setAttribute('data-k', r.k); c.style.transform = 'translate(' + ((i % sut) * (kw + gap)) + 'px,' + (Math.floor(i / sut) * (kh + gap)) + 'px)'; alan.appendChild(c); }
            c.onclick = function () { yzGirisAc(yzEnc(r.k), seri); };
            let sk = yzSkor(o, r.k), si = sonSeri(sk);
            c.style.width = kw + 'px'; c.style.height = kh + 'px'; c.style.fontSize = fs + 'px';
            c.innerHTML = (mod === 'normal' ? '<span class="no">' + r.sira + '.</span>' : '') + avatar(r.k, r.ad, Math.round(kh * 0.62)) + '<span class="bil"><span class="ad">' + esc(yzKisaAd(r.ad)) + '</span>' + oklarHTML(si >= 0 ? sk[si] : []) + '<span class="alt">' + (si >= 0 ? (si + 1) + '. seri: ' + yzTop(sk[si]) : 'ilk skoru bekliyor') + '</span></span>' + (si >= 0 ? miniHedef(o, r.k, si, Math.round(kh * 0.9), yeni[r.k] && yeni[r.k].ilk) : '') + '<span class="top">' + r.toplam + '</span>' + (yeni[r.k] ? '<span class="yzik-balon">' + esc(yeni[r.k].yazi) + '</span>' + (yeni[r.k].ilk ? yildizlar(sk[si]) : '') : '');
            c.classList.toggle('parla', !!yeni[r.k]);
            if (yeni[r.k] && yeni[r.k].ilk) { c.classList.remove('zipla'); void c.offsetWidth; c.classList.add('zipla'); } else c.classList.remove('zipla');
            c.style.transform = 'translate(' + ((i % sut) * (kw + gap)) + 'px,' + (Math.floor(i / sut) * (kh + gap)) + 'px)';
        });
        kok.querySelector('.yzik-alt').innerHTML = '<button class="yz-tv-k" onclick="yzTvKapat()">✕ Kapat</button>' + yzTvKontrolHTML(o) + yzSiraModuHTML(d, true)
            + '<span class="yz-tv-kontrol"><button class="yz-tv-k" onclick="yzTvGorunumSec(\'hatlar\')">🎯 Hatlar</button><button class="yz-tv-k" onclick="yzTvGorunumSec(\'sahne\')">🎭 Sahne</button><button class="yz-tv-k" onclick="yzTvGorunumSec(\'tablo\')">📋 Tablo</button></span>'
            + '<span class="yzik-not">' + (mod === 'ilk4' ? '🏅 İlk 4 kürsüde · diğerleri sürekli yer değiştirir' : mod === 'karisik' ? '🔀 Herkes sürekli yer değiştirir' : '📊 Gerçek sıralama') + '</span>';
        Object.keys(yeni).forEach(function (k) { yeni[k].ilk = false; });
        // balonlar bitince parlamayı söndür
        clearTimeout(_yzk.z); if (Object.keys(yeni).length) _yzk.z = setTimeout(function () { let o2 = yzOku(); if (o2.durum && o2.durum.asama === 'tur' && el.classList.contains('yzk-acik')) window.yzKartlarCiz(el, o2); }, 4100);
    };
})();
