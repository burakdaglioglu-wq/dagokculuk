// 🏠 Yönetim paneli (yonetim-panel.js) — DAĞ (app.js) ve Milo (milo/app.js) ortak: 📊 aidat paneli (AP) + Genel Bakış, sporcu kartı,
// ekran PDF'i (YN, dosyanın sonunda). Tasarım tek yerde: koyu grafit "Gece Kontrol" (.ap belirteçleri).
// 📊 Aidat paneli (2026-10-21). Kullanıcı: "bir sürü sporcu ismi düşünce kasıyor,
// basit bir site dashboard'u olsun: tahminler, istatistikler, kaçan / ödenmemiş ödemeler; belki ödendi ben girmedim, tıklayıp
// donmadan halledeyim" → tema B · Gece Kontrol (koyu grafit). Liste sayfalı (20 satır), arama yalnız tabloyu yeniden çizer.
// Adaptör (kulüp tarafı verir):
//   hazirla(ay)            — her çizimden önce bir kez (indeks kurmak için)
//   kisiler()              — [{ id, ad, grup, grupAd, muaf, tel, katilma }] aktif sporcular
//   kayit(ad, ay)          — { odendi, tutar, odemeTarihi, tarih, notMetin } | null
//   aylik(kisi, ay)        — o ayın beklenen tutarı (₺); ay yoksa bu ay. Onaylanan yeni ücret (ucret-plani.js) kendi ayından başlar
//   devam(kisi, ay)        — o ay geldiği gün sayısı | null (bilinmiyor)
//   kaydet([{ kisi, ay, tutar, odemeTarihi, notMetin }]) — Promise
//   hatirlat(kisi, ay)     — WhatsApp hatırlatma
//   pdf(ay, grup)          — liste PDF'i
//   araclar                — [[etiket, 'onclick kodu']] alt araç düğmeleri
//   (isteğe bağlı) sonGelis(kisi) → 'YYYY-MM-DD' | null · gelir() → Promise<[{ id, tarih, kategori, aciklama, tutar, yontem, sporcu, giren }]>
//   gelirEkle(x) / gelirSil(id) → Promise · kayıtta rec.yontem ('nakit'|'iban'|'kart') ve rec.giren (tahsil eden) olabilir
(function () {
    const AP = window.AP = { ay: null, grup: 'tumu', arama: '', liste: 'bekleyen', sayfa: 0, acik: null, sec: {}, el: null, a: null, v: null, z: null };
    const SAYFA = 20;
    const AY_UZUN = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    const AY_KISA = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const tl = n => Math.round(n || 0).toLocaleString('tr-TR') + '₺';
    const ayEkle = (ay, n) => { let p = ay.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    const buAy = () => { let d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    const bugun = () => { let d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const ayAd = ay => AY_UZUN[+ay.slice(5, 7) - 1] + ' ' + ay.slice(0, 4);
    const ayKisa = ay => AY_KISA[+ay.slice(5, 7) - 1];
    const aySonu = ay => { let p = ay.split('-').map(Number), d = new Date(p[0], p[1], 0); return ay + '-' + String(d.getDate()).padStart(2, '0'); };
    // ödeme günü: odemeTarihi (gerçek gün) yoksa tarih (kayıt anı, bazen saatli damga) → yerel gün
    function odemeGunu(r) {
        if (!r) return '';
        if (r.odemeTarihi) return String(r.odemeTarihi).slice(0, 10);
        let t = String(r.tarih || ''); if (!t) return '';
        if (t.length > 10 && t.indexOf('T') === 10) { let d = new Date(t); if (!isNaN(d)) return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
        return t.slice(0, 10);
    }
    const gunGoster = iso => iso ? iso.split('-').reverse().join('.') : '—';
    // ❄️ Dondurulmuş ay (2026-10-23, kullanıcı: "pasife almayı unutmuşuz, o aylar dondurulmuş olarak işaretlenebilir"): ödenmemiş kayıt +
    // notMetin "❄️ Dondurulmuş" (tabloda ayrı alan yok). Borç / beklenen sayılmaz; para girilirse normal ödeme olur (ciroya yazılır).
    const DONDU_NOT = '❄️ Dondurulmuş', dondu = r => !!(r && !r.odendi && /^❄️/.test(r.notMetin || ''));
    window.apDondu = dondu; window.AP_DONDU_NOT = DONDU_NOT;
    const borclu = s => s.d === 'bekliyor' || s.d === 'takipsiz'; // bu ay ödenebilir (takipsiz: ödeme kaydı/katılma tarihi yok)
    // arama: isimler büyük harf + düz I ile kayıtlı ("KARADENIZ"); tr küçültme I→ı yapıp "karadeniz" aramasını kaçırıyordu → harfleri katla
    const katla = s => String(s || '').toLocaleLowerCase('tr').replace(/[ıiî]/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/[üû]/g, 'u').replace(/â/g, 'a').replace(/\s+/g, ' ');
    window.apOdemeGunu = odemeGunu;
    const gunFark = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
    // 💵 ödeme yöntemi (2026-10-30): kasa "çekmecede olması gereken nakit" ile "bankaya gelen"i ayırır; son seçilen hatırlanır
    const YONTEM = [['nakit', '💵 Nakit'], ['iban', '🏦 IBAN'], ['kart', '💳 Kart']], YON_AD = { nakit: 'Nakit', iban: 'IBAN', kart: 'Kart' };
    const yonAd = y => YON_AD[y] || 'Belirtilmedi';
    try { AP.sonYontem = localStorage.getItem('ap_son_yontem') || 'nakit'; } catch (e) { AP.sonYontem = 'nakit'; }
    function yontemHTML(sec) {
        return `<div class="ap-yon" role="radiogroup" aria-label="Nasıl ödedi?"><small>Nasıl ödedi?</small><span>${YONTEM.map(y => `<label><input type="radio" name="ap-f-yon" value="${y[0]}"${sec === y[0] ? ' checked' : ''}><b>${y[1]}</b></label>`).join('')}</span></div>`;
    }
    const GELMIYOR_GUN = 21; // ödüyor ama gelmiyor: son derse gelişten bu yana gün
    const GELIR_KAT = ['Kayıt ücreti', 'Forma / kıyafet', 'Ekipman satışı', 'Ok / malzeme', 'Yarışma ücreti', 'Özel ders', 'Diğer'];

    function css() {
        if (document.getElementById('ap-css')) return;
        let s = document.createElement('style'); s.id = 'ap-css';
        s.textContent = `
.ap{--ap-zemin:#14171c;--ap-kart:#1c2027;--ap-kart2:#222833;--ap-yazi:#e8ebf0;--ap-soluk:#8f98a7;--ap-cizgi:#2b313b;--ap-vurgu:#d4a73a;--ap-vurgu-yazi:#17130a;--ap-bek:#2e3540;--ap-iyi:#3fbf7f;--ap-iyi-z:rgba(63,191,127,.13);--ap-kotu:#ef6461;--ap-kotu-z:rgba(239,100,97,.13);--ap-uyari:#e8a33d;--ap-uyari-z:rgba(232,163,61,.13);--ap-mor:#a78bfa;--ap-mor-z:rgba(167,139,250,.13);
 background:var(--ap-zemin);color:var(--ap-yazi);border:1px solid var(--ap-cizgi);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:12px;font-size:14px;text-align:left}
.ap *{box-sizing:border-box}
.ap .ap-num{font-variant-numeric:tabular-nums}
.ap .ap-bas{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between}
.ap .ap-bas h2{margin:0;font-size:18px;font-weight:800;color:var(--ap-yazi)}
.ap .ap-bas small{display:block;color:var(--ap-soluk);font-size:12.5px;font-weight:500;margin-top:2px}
.ap .ap-arac{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.ap .ap-btn{font:inherit;font-weight:700;font-size:13px;padding:8px 12px;border-radius:8px;border:1px solid var(--ap-cizgi);background:var(--ap-kart);color:var(--ap-yazi);cursor:pointer;line-height:1.2;transform:none!important}
.ap .ap-btn:hover{border-color:var(--ap-soluk)}
.ap .ap-btn:disabled{opacity:.45;cursor:default}
.ap .ap-btn.ana{background:var(--ap-vurgu);border-color:var(--ap-vurgu);color:var(--ap-vurgu-yazi)}
.ap .ap-btn.iyi{background:var(--ap-iyi);border-color:var(--ap-iyi);color:#06140c}
.ap .ap-btn:focus-visible,.ap input:focus-visible,.ap select:focus-visible{outline:2px solid var(--ap-vurgu);outline-offset:2px}
.ap select,.ap input[type=text],.ap input[type=date],.ap input[type=number],.ap input[type=search]{font:inherit;font-size:13px;padding:8px 10px;border-radius:8px;border:1px solid var(--ap-cizgi);background:var(--ap-kart);color:var(--ap-yazi);min-height:36px}
.ap .ap-kpi{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.ap .ap-kpi>div{background:var(--ap-kart);border:1px solid var(--ap-cizgi);border-radius:10px;padding:11px 13px;display:flex;flex-direction:column;gap:2px;min-width:0}
.ap .ap-kpi small{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ap-soluk)}
.ap .ap-kpi b{font-size:21px;font-weight:700;color:var(--ap-yazi)}
.ap .ap-kpi span{font-size:12px;color:var(--ap-soluk)}
.ap#yn-genel .ap-kpi>button svg{display:block;margin:3px 0}@media (max-width:600px){.ap#yn-genel .ap-kpi>:last-child:nth-child(odd){grid-column:1/-1}}
.ap .ap-kpi .iyi b{color:var(--ap-iyi)}.ap .ap-kpi .kotu b{color:var(--ap-kotu)}.ap .ap-kpi .uyari b{color:var(--ap-uyari)}
.ap .ap-cubuk{height:6px;border-radius:9px;background:var(--ap-cizgi);overflow:hidden;margin-top:5px}
.ap .ap-cubuk i{display:block;height:100%;background:var(--ap-iyi)}
.ap .ap-iki{display:grid;grid-template-columns:1.35fr 1fr;gap:10px}
@media (max-width:820px){.ap .ap-iki{grid-template-columns:1fr}}
.ap .ap-panel{background:var(--ap-kart);border:1px solid var(--ap-cizgi);border-radius:10px;padding:12px 14px;min-width:0}
.ap .ap-panel h3{margin:0 0 10px;font-size:13.5px;font-weight:800;color:var(--ap-yazi);display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.ap .ap-panel h3 span{font-weight:500;color:var(--ap-soluk);font-size:12px}
.ap .ap-grafik{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;align-items:end;height:150px}
.ap .ap-grafik>div{display:flex;flex-direction:column;align-items:center;gap:4px;height:100%;justify-content:flex-end;min-width:0}
.ap .ap-grafik .s{width:100%;max-width:42px;position:relative;height:108px}
.ap .ap-grafik .s em{position:absolute;left:0;right:0;bottom:0;border-radius:4px 4px 0 0;background:var(--ap-bek)}
.ap .ap-grafik .s i{position:absolute;left:0;right:0;bottom:0;border-radius:4px 4px 0 0;background:var(--ap-vurgu)}
.ap .ap-grafik .s i.t{background:repeating-linear-gradient(45deg,rgba(212,167,58,.55) 0 4px,transparent 4px 8px);border:1px solid var(--ap-vurgu)}
.ap .ap-grafik small{font-size:11.5px;color:var(--ap-soluk);white-space:nowrap}
.ap .ap-grafik b{font-size:11px;font-weight:700;color:var(--ap-yazi)}
.ap .ap-grafik .on small{color:var(--ap-vurgu);font-weight:800}
.ap .ap-leje{display:flex;gap:14px;font-size:12px;color:var(--ap-soluk);margin-top:8px;flex-wrap:wrap}
.ap .ap-leje i{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:5px;vertical-align:-1px}
.ap .ap-yas{display:flex;flex-direction:column;gap:9px}
.ap .ap-yas>div{display:grid;grid-template-columns:96px 1fr 92px;gap:8px;align-items:center;font-size:13px}
.ap .ap-yas .bar{height:10px;border-radius:9px;background:var(--ap-cizgi);overflow:hidden}
.ap .ap-yas .bar i{display:block;height:100%}
.ap .ap-yas .sag{text-align:right}
.ap .ap-ipucu{margin-top:12px;padding:10px 12px;border-radius:8px;background:var(--ap-uyari-z);color:var(--ap-yazi);font-size:13px;line-height:1.45}
.ap .ap-ipucu+.ap-ipucu{margin-top:6px}
.ap .ap-vt{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.ap .ap-vt input{width:130px;padding:7px 10px;border-radius:8px;border:1px solid var(--ap-cizgi,rgba(127,127,127,.35));background:var(--ap-kart,transparent);color:inherit;font:inherit;font-weight:700}
.ap .ap-ipucu.mavi{background:var(--ap-iyi-z)}
.ap .ap-ipucu button{margin-left:6px;padding:4px 9px;font-size:12px}
.ap .ap-sekmeler{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.ap .ap-sekmeler button{font:inherit;font-size:12.5px;font-weight:700;padding:7px 11px;border-radius:99px;border:1px solid var(--ap-cizgi);background:transparent;color:var(--ap-soluk);cursor:pointer;transform:none!important}
.ap .ap-sekmeler button[aria-pressed=true]{background:var(--ap-kart2);border-color:var(--ap-vurgu);color:var(--ap-yazi)}
.ap .ap-sekmeler b{font-variant-numeric:tabular-nums;margin-left:4px}
.ap .ap-filtre{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px}
.ap .ap-filtre input[type=search]{flex:1 1 200px}
.ap .ap-filtre label{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--ap-soluk);cursor:pointer}
.ap .ap-satirlar{display:flex;flex-direction:column}
.ap .ap-sat{display:grid;grid-template-columns:26px minmax(0,1.6fr) 130px 90px 96px 70px minmax(190px,auto);gap:8px;align-items:center;padding:9px 4px;border-top:1px solid var(--ap-cizgi);font-size:13.5px}
.ap .ap-sat.bas{border-top:0;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ap-soluk);padding-top:2px}
.ap .ap-sat.od{grid-template-columns:minmax(0,1.4fr) 100px 90px minmax(0,1.6fr) 90px}
.ap .ap-sat .ad{min-width:0}
.ap .ap-sat .ad b{display:block;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap .ap-sat .ad small{display:block;color:var(--ap-soluk);font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ap .ap-sat .sag{text-align:right}
.ap .ap-sat .not{color:var(--ap-soluk);font-size:12.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
.ap .ap-sat .isl{display:flex;gap:5px;justify-content:flex-end;flex-wrap:wrap}
.ap .ap-sat .isl .ap-btn{padding:6px 9px;font-size:12px}
.ap .ap-sat input[type=checkbox]{width:17px;height:17px;accent-color:var(--ap-vurgu);appearance:auto;-webkit-appearance:checkbox;margin:0}
.ap .ap-etk{font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:99px;white-space:nowrap;display:inline-block}
.ap .ap-etk.k{background:var(--ap-kotu-z);color:var(--ap-kotu)}.ap .ap-etk.u{background:var(--ap-uyari-z);color:var(--ap-uyari)}.ap .ap-etk.i{background:var(--ap-iyi-z);color:var(--ap-iyi)}.ap .ap-etk.m{background:var(--ap-mor-z);color:var(--ap-mor)}
.ap .ap-form{grid-column:1/-1;background:var(--ap-kart2);border-radius:8px;padding:10px;display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}
.ap .ap-form label{font-size:12px;color:var(--ap-soluk);display:flex;flex-direction:column;gap:3px}
.ap .ap-form label.yan{flex-direction:row;align-items:center;gap:6px;color:var(--ap-yazi);font-size:12.5px;padding-bottom:8px}
.ap .ap-form input[type=checkbox]{width:17px;height:17px;accent-color:var(--ap-vurgu);appearance:auto;-webkit-appearance:checkbox;margin:0}
.ap .ap-form .genis{min-width:220px;flex:1}
.ap .ap-alt{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-top:10px;font-size:12.5px;color:var(--ap-soluk);flex-wrap:wrap}
.ap .ap-bos{padding:18px 4px;color:var(--ap-soluk);font-size:13px}
.ap .ap-araclar{display:flex;gap:6px;flex-wrap:wrap}
.ap .ap-gir{border-color:var(--ap-vurgu);padding:14px 16px}
.ap .ap-gir-bas{margin:0 0 10px;font-size:16px;font-weight:800;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;align-items:baseline}
.ap .ap-gir-bas span{font-weight:500;color:var(--ap-soluk);font-size:12.5px}
.ap input.ap-gir-ara{width:100%;font-size:17px;padding:12px 14px;min-height:48px;border:2px solid var(--ap-cizgi);border-radius:10px}
.ap input.ap-gir-ara:focus{border-color:var(--ap-vurgu);outline:none}
.ap .ap-gir-ipucu{margin:7px 2px 12px;font-size:12.5px;color:var(--ap-soluk);line-height:1.5}
.ap .ap-gir-ipucu b{color:var(--ap-yazi)}
.ap .ap-link{font:inherit;font-size:12.5px;font-weight:700;background:none;border:0;padding:0;color:var(--ap-vurgu);cursor:pointer;text-decoration:underline}
.ap .ap-sekmeler.sonuk{opacity:.55}
.ap .ap-acil>summary{cursor:pointer;font-size:13px;font-weight:700;color:var(--ap-soluk);padding:8px 2px;list-style-position:inside}
.ap .ap-acil>summary b{color:var(--ap-iyi)}
.ap .ap-acil[open]>summary{margin-bottom:8px}
.ap .ap-kpi>button{font:inherit;text-align:left;cursor:pointer;background:var(--ap-kart);border:1px solid var(--ap-cizgi);border-radius:10px;padding:11px 13px;display:flex;flex-direction:column;gap:2px;min-width:0;color:var(--ap-yazi);position:relative;transform:none!important}
.ap .ap-kpi>button:hover{border-color:var(--ap-soluk)}
.ap .ap-kpi>button small{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ap-soluk)}
.ap .ap-kpi>button b{font-size:21px;font-weight:700;color:var(--ap-yazi)}.ap .ap-kpi>button span{font-size:12px;color:var(--ap-soluk)}
.ap .ap-kpi>button.iyi b{color:var(--ap-iyi)}.ap .ap-kpi>button.kotu b{color:var(--ap-kotu)}.ap .ap-kpi>button.uyari b{color:var(--ap-uyari)}
.ap .ap-kpi-ac>button::after{content:'Detay ▾';display:block;margin-top:5px;font-size:11.5px;font-weight:700;color:var(--ap-vurgu);opacity:.8}
.ap .ap-kpi-ac>button[aria-pressed=true]{border-color:var(--ap-vurgu);background:var(--ap-kart2)}
.ap .ap-kpi-ac>button[aria-pressed=true]::after{content:'Kapat ▴';color:var(--ap-vurgu)}
.ap .ap-kd{border-color:var(--ap-vurgu)}
.ap .ap-kd>h3{align-items:center;font-size:15px}
.ap .ap-kd-not{margin:0 0 10px;font-size:13px;color:var(--ap-soluk);line-height:1.5}.ap .ap-kd-not b{color:var(--ap-yazi)}
.ap .ap-kd-grup{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}
.ap .ap-kd-grup span{font-size:12px;padding:4px 9px;border-radius:99px;background:var(--ap-kart2);color:var(--ap-soluk)}.ap .ap-kd-grup b{color:var(--ap-yazi)}
.ap .ap-kd-oran>div{grid-template-columns:110px 1fr 110px}
.ap .ap-kpi.ap-kpi-ac{grid-template-columns:repeat(4,minmax(0,1fr))}
@media (max-width:760px){.ap .ap-kpi.ap-kpi-ac{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ap .ap-serit{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:10px 12px;border-radius:10px;background:var(--ap-uyari-z);border:1px solid var(--ap-uyari);font-size:13px}.ap .ap-serit span{flex:1 1 220px}
.ap .ap-pesin{flex-basis:100%;font-size:12.5px;color:var(--ap-soluk);padding:6px 2px}.ap .ap-pesin b{color:var(--ap-iyi);font-size:14px}.ap .ap-pesin[hidden],.ap .ap-form label[hidden]{display:none}
.ap .ap-tablo-kap{overflow-x:auto}
.ap .ap-tablo{width:100%;border-collapse:collapse;font-size:13px}.ap .ap-tablo th{font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--ap-soluk);text-align:left;padding:6px 8px;border-bottom:1px solid var(--ap-cizgi)}
.ap .ap-tablo td{padding:7px 8px;border-bottom:1px solid var(--ap-cizgi)}.ap .ap-tablo .sag{text-align:right}.ap .ap-tablo tr.on td{background:var(--ap-kart2);font-weight:700}
.ap .ap-bl select{min-width:150px}
.ap .ap-yon{display:flex;flex-direction:column;gap:3px}.ap .ap-yon small{font-size:12px;color:var(--ap-soluk)}
.ap .ap-yon>span{display:flex;gap:4px;flex-wrap:wrap}
.ap .ap-yon label{position:relative;cursor:pointer}.ap .ap-yon input{position:absolute;opacity:0;width:1px;height:1px}
.ap .ap-yon label b{display:block;font-size:13px;font-weight:700;padding:8px 11px;border-radius:8px;border:1px solid var(--ap-cizgi);background:var(--ap-kart);color:var(--ap-soluk);min-height:36px}
.ap .ap-yon input:checked+b{border-color:var(--ap-vurgu);color:var(--ap-yazi);background:var(--ap-kart2);box-shadow:inset 0 0 0 1px var(--ap-vurgu)}
.ap .ap-yon input:focus-visible+b{outline:2px solid var(--ap-vurgu);outline-offset:2px}
.ap .ap-serit.mor{background:var(--ap-mor-z);border-color:var(--ap-mor)}
.ap .ap-kasa-yon{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin-bottom:12px}
.ap .ap-kasa-yon>div{background:var(--ap-kart2);border-radius:8px;padding:9px 11px;display:flex;flex-direction:column;gap:1px}
.ap .ap-kasa-yon small{font-size:11.5px;color:var(--ap-soluk);font-weight:700}.ap .ap-kasa-yon b{font-size:18px}.ap .ap-kasa-yon span{font-size:11.5px;color:var(--ap-soluk)}
.ap .ap-kd h4{margin:14px 0 6px;font-size:13px;font-weight:800;color:var(--ap-yazi)}
.ap .ap-gelir-form{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end;background:var(--ap-kart2);border-radius:8px;padding:10px;margin-bottom:10px}
.ap .ap-gelir-form label{font-size:12px;color:var(--ap-soluk);display:flex;flex-direction:column;gap:3px}
.ap .ap-sil{color:var(--ap-kotu)!important}
.ap .ap-gelir-form .genis{min-width:200px;flex:1}
@media (max-width:760px){
 .ap{padding:12px}
 .ap .ap-sat{grid-template-columns:24px minmax(0,1fr) auto;grid-template-areas:"c ad borc" "c durum durum" "c isl isl";row-gap:5px}
 .ap .ap-sat>.c{grid-area:c;align-self:start;margin-top:3px}.ap .ap-sat>.ad{grid-area:ad}.ap .ap-sat>.borc{grid-area:borc}.ap .ap-sat>.durum{grid-area:durum;display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:12px;color:var(--ap-soluk)}
 .ap .ap-sat>.son,.ap .ap-sat>.ders{display:none}.ap .ap-sat>.isl{grid-area:isl;justify-content:flex-start}
 .ap .ap-sat.bas{display:none}
 .ap .ap-sat.od{grid-template-columns:minmax(0,1fr) auto;grid-template-areas:"ad tut" "tar tar" "not not" "isl isl"}
 .ap .ap-sat.od>.ad{grid-area:ad}.ap .ap-sat.od>.tut{grid-area:tut}.ap .ap-sat.od>.tar{grid-area:tar;font-size:12px;color:var(--ap-soluk)}.ap .ap-sat.od>.not{grid-area:not}.ap .ap-sat.od>.isl{grid-area:isl;justify-content:flex-start}
 .ap .ap-yas>div{grid-template-columns:84px 1fr 84px}
}
@media (prefers-reduced-motion:reduce){.ap *{transition:none!important}}`;
        document.head.appendChild(s);
    }
    window.apCss = css;

    // ---- hesap ----
    // Aidat başlangıç ayı (2026-10-23, kullanıcı: "yeni kayıtlı sporcular 6 ay hiç ödemedi diyor, yanlış"). Sporcuların çoğunda katılma
    // tarihi yok → bu ay ilk kez ödeyen yeni sporcunun önceki 6 ayı borç sayılıyordu. Katılma tarihi varsa o; yoksa ilk ödeme (36 ay geriye)
    // ile ilk derse gelişin (adaptör ilkGelis(k) → 'YYYY-MM-DD') erkeni. Öncesi borç sayılmaz. Hiçbiri yoksa null.
    function baslangic(a, k, ilkGelis) {
        if (k.katilma) return { ay: k.katilma.slice(0, 7), kaynak: 'katilma' };
        let ilk = null, simdi = buAy();
        for (let i = 0; i <= 36; i++) { let m = ayEkle(simdi, -i), r = a.kayit(k.ad, m); if (r && r.odendi) ilk = m; }
        let g = ilkGelis !== undefined ? ilkGelis : (a.ilkGelis ? a.ilkGelis(k) : null), gAy = g ? String(g).slice(0, 7) : null;
        if (gAy && (!ilk || gAy < ilk)) return { ay: gAy, kaynak: 'gelis' };
        return ilk ? { ay: ilk, kaynak: 'odeme' } : null;
    }
    window.apBaslangic = baslangic;
    // Alışılmadık gecikme (2026-10-30): son 6 ayda kendi ayı içinde yaptığı ödemelerin gün ortancası = "genelde ayın N'inde öder".
    // En az 3 böyle ödeme gerekir; bu ay ödemedi ve bugün N + 7'yi geçtiyse düzeni bozulmuş demektir (yeni sporcu sayılmaz).
    const GECIKME_PAY = 7;
    function normalGun(a, k, ay) {
        let gunler = [];
        for (let i = 1; i <= 6; i++) { let m = ayEkle(ay, -i), r = a.kayit(k.ad, m); if (!r || !r.odendi) continue; let g = odemeGunu(r); if (g && g.slice(0, 7) === m) gunler.push(+g.slice(8, 10)); }
        if (gunler.length < 3) return null;
        gunler.sort((x, y) => x - y);
        return { gun: gunler[Math.floor((gunler.length - 1) / 2)], n: gunler.length };
    }
    window.apNormalGun = (a, k, ay) => normalGun(a, k, ay || buAy());
    function hesapla(a, ay, grupSec) {
        if (a.hazirla) a.hazirla(ay);
        let hepsi = a.kisiler(), gruplar = [];
        hepsi.forEach(k => { if (!gruplar.some(g => g[0] === k.grup)) gruplar.push([k.grup, k.grupAd || k.grup]); });
        let kisiler = grupSec === 'tumu' ? hepsi : hepsi.filter(k => k.grup === grupSec);
        let simdi = buAy(), gecmisAy = ay < simdi, gelecekAy = ay > simdi;
        let basMemo = {}, bas = k => { if (!(k.id in basMemo)) { let b = baslangic(a, k); basMemo[k.id] = b ? b.ay : null; } return basMemo[k.id]; };
        let uygun = (k, m) => !k.muaf && !(bas(k) && bas(k) > m) && !dondu(a.kayit(k.ad, m));
        let satirlar = kisiler.map(k => {
            let rec = a.kayit(k.ad, ay), aylik = (rec && !rec.odendi && rec.tutar > 0 ? rec.tutar : a.aylik(k, ay)) || 0, d, ayT = m => a.aylik(k, m) !== a.aylik(k, ay) ? a.aylik(k, m) || 0 : aylik; // ayT: zam öncesi ayın borcu eski tutardan; ödenmemiş kayda yazılan tutar = o ay beklenen
            if (rec && rec.odendi) d = 'odedi'; else if (k.muaf) d = 'muaf'; else if (dondu(rec)) d = 'dondu'; else if (bas(k) && bas(k) > ay) d = 'yeni'; else d = 'bekliyor';
            let gec = 0, gecAylar = [];
            for (let i = 1; i <= 6; i++) { let m = ayEkle(ay, -i), r = a.kayit(k.ad, m); if (dondu(r)) continue; if (!uygun(k, m)) break; if (r && r.odendi) break; gec++; gecAylar.push(m); }
            let son = null; for (let i = 0; i <= 12 && !son; i++) { let m = ayEkle(ay, -i), r = a.kayit(k.ad, m); if (r && r.odendi) son = { ay: m, gun: odemeGunu(r) }; }
            // katılma tarihi yok + son 12 ayda hiç ödemesi yok = aidatı takip edilmiyor (eski kayıt) → eski borç sayılmaz
            if (!k.katilma && !son) { gec = 0; gecAylar = []; if (d === 'bekliyor') d = 'takipsiz'; } // ödemeyen sayılmaz, "Muaf / takipsiz" listesinde
            let son3 = 0, son3Uygun = 0; for (let i = 1; i <= 3; i++) { let m = ayEkle(ay, -i); if (!uygun(k, m)) continue; son3Uygun++; let r = a.kayit(k.ad, m); if (r && r.odendi) son3++; }
            return { k, rec, aylik, ayT, gecTL: gecAylar.reduce((t, m) => t + ayT(m), 0), d, gec, gecAylar, son, son3, son3Uygun, devam: null };
        });
        let bek = satirlar.filter(s => s.d === 'bekliyor');
        let bugunGun = new Date().getDate();
        if (ay === simdi) bek.forEach(s => { let n = normalGun(a, s.k, ay); s.normal = n; if (n && bugunGun > n.gun + GECIKME_PAY) s.alisilmadik = bugunGun - n.gun; });
        bek.forEach(s => { s.devam = a.devam ? a.devam(s.k, ay) : null; s.olabilir =!gelecekAy && s.son3Uygun >= 2 && s.son3 >= s.son3Uygun - (s.son3Uygun >= 3 ? 1 : 0) && (s.devam == null ? s.son3 === s.son3Uygun : s.devam > 0); });
        let od = satirlar.filter(s => s.d === 'odedi'), toplanan = od.reduce((t, s) => t + (s.rec.tutar || 0), 0);
        let bekTL = bek.reduce((t, s) => t + s.aylik, 0);
        let kacan = satirlar.filter(s => s.d !== 'muaf').reduce((t, s) => t + s.gecTL, 0), kacanKisi = satirlar.filter(s => s.d !== 'muaf' && s.gec > 0).length;
        let tahmin = toplanan + (gecmisAy ? 0 : bek.reduce((t, s) => t + s.aylik * (s.son3Uygun ? s.son3 / s.son3Uygun : 0.5), 0));
        let oran = (od.length + bek.length) ? Math.round(od.length / (od.length + bek.length) * 100) : 0;
        // geçen ay bugünkü güne kadarki tahsilat (yalnız içinde bulunulan ay için karşılaştırma)
        let gecenOran = null;
        if (ay === simdi) {
            let gm = ayEkle(ay, -1), gun = String(new Date().getDate()).padStart(2, '0'), sinir = gm + '-' + gun, say = 0, top = 0;
            kisiler.forEach(k => { if (!uygun(k, gm)) return; top++; let r = a.kayit(k.ad, gm); if (r && r.odendi) { let g = odemeGunu(r); if (!g || g <= sinir || g.slice(0, 7) < gm) say++; } });
            if (top) gecenOran = Math.round(say / top * 100);
        }
        let takipsiz = {}; satirlar.forEach(s => { if (s.d === 'takipsiz') takipsiz[s.k.id] = 1; });
        let grafik = [-5, -4, -3, -2, -1, 0].map(n => {
            let m = ayEkle(ay, n), t = 0, b = 0;
            kisiler.forEach(k => { if (takipsiz[k.id]) return; let r = a.kayit(k.ad, m); if (r && r.odendi) { t += r.tutar || 0; b += r.tutar || 0; } else if (uygun(k, m)) b += a.aylik(k, m) || 0; });
            return { m, t, b };
        });
        if (!gecmisAy && !gelecekAy) grafik[5].tahmin = tahmin;
        let yok = bek.filter(s => s.devam === 0);
        // ödüyor ama gelmiyor (2026-10-30): bu ay ya da geçen ay ödemiş, son derse gelişi 3 haftayı geçmiş → ayrılmak üzere olabilir
        let gelmiyor = [];
        if (ay === simdi && a.sonGelis) {
            let gm = ayEkle(ay, -1), bg = bugun();
            satirlar.forEach(s => {
                if (s.d === 'muaf' || s.d === 'dondu') return;
                let r0 = a.kayit(s.k.ad, gm); if (!(s.d === 'odedi' || (r0 && r0.odendi))) return;
                let g = a.sonGelis(s.k); if (!g) return;
                let n = gunFark(g, bg); if (n >= GELMIYOR_GUN) { s.sonGelis = g; s.gelmiyor = n; gelmiyor.push(s); }
            });
            gelmiyor.sort((x, y) => y.gelmiyor - x.gelmiyor);
        }
        // 🆕 yeni eklenenler (v599): bu ay ya da geçen ay başlayanlar (katılma tarihi → ilk geliş → ilk ödeme), en yeni önde
        satirlar.forEach(s => { s.basAy = bas(s.k); }); const yeniEk = satirlar.filter(s => s.basAy && s.basAy >= ayEkle(simdi, -1));
        return { yeniEk, gelmiyor, ay, kisiler, gruplar, satirlar, bek, od, muaf: satirlar.filter(s => s.d === 'muaf'), takipsiz: satirlar.filter(s => s.d === 'takipsiz'), yeni: satirlar.filter(s => s.d === 'yeni'), dondu: satirlar.filter(s => s.d === 'dondu'), toplanan, bekTL, kacan, kacanKisi, tahmin, oran, gecenOran, grafik, yok, gecmisAy, gelecekAy,
            olabilir: bek.filter(s => s.olabilir), geciken: satirlar.filter(s => s.d !== 'muaf' && s.gec > 0), alisilmadik: bek.filter(s => s.alisilmadik) };
    }

    // Ekran çizmeden aynı hesap — Genel Bakış, kenar rozeti ve yapılacaklar listesi bunu kullanır (sayılar her yerde aynı)
    window.apOzet = (a, ay, grup) => hesapla(a, ay || buAy(), grup || 'tumu');

    // Bütün ödenmiş kayıtlar (pasife alınmış / ayrılmış sporcular dahil) — geçen yıl kıyası ve günün kasası için.
    // Adaptör tumOdemeler() → [{ ad, ay, rec }] verirse o; yoksa bugünkü sporcuların son 24 ayı.
    function tumOdemeler(a) {
        if (a.tumOdemeler) return a.tumOdemeler().filter(x => x && x.rec && x.rec.odendi);
        let l = [], simdi = buAy();
        a.kisiler().forEach(k => { for (let i = -2; i <= 24; i++) { let m = ayEkle(simdi, -i), r = a.kayit(k.ad, m); if (r && r.odendi) l.push({ ad: k.ad, ay: m, rec: r }); } });
        return l;
    }
    function sezon(tum, ay) {
        let say = m => { let x = tum.filter(o => o.ay === m); return { n: new Set(x.map(o => o.ad)).size, t: x.reduce((t, o) => t + (o.rec.tutar || 0), 0) }; };
        return { bu: say(ay), gecen: say(ayEkle(ay, -12)), say };
    }
    // kasa: ödeme günü 'YYYY-MM-DD' (gün) ya da 'YYYY-MM' (ay) ile başlayan bütün aidat ödemeleri + aidat dışı gelirler (o.gelir = 1)
    function kasa(tum, onEk) {
        let gel = (AP.gelirHepsi || []).filter(x => String(x.tarih || '').startsWith(onEk)).map(x => ({ ad: x.sporcu || x.kategori, ay: null, gelir: x, rec: { tutar: +x.tutar || 0, yontem: x.yontem, giren: x.giren, odemeTarihi: x.tarih, tarih: String(x.t || ''), notMetin: x.kategori + (x.aciklama ? ' · ' + x.aciklama : '') } }));
        let liste = tum.filter(o => odemeGunu(o.rec).startsWith(onEk)).concat(gel).sort((x, y) => (odemeGunu(y.rec) || '').localeCompare(odemeGunu(x.rec) || '') || String(y.rec.tarih || '').localeCompare(String(x.rec.tarih || '')));
        let yon = { nakit: 0, iban: 0, kart: 0, '': 0 }, kim = {};
        liste.forEach(o => { let t = o.rec.tutar || 0, y = YON_AD[o.rec.yontem] ? o.rec.yontem : ''; yon[y] += t; let g = o.rec.giren || '—'; (kim[g] = kim[g] || { nakit: 0, iban: 0, kart: 0, '': 0, top: 0, n: 0 }); kim[g][y] += t; kim[g].top += t; kim[g].n++; });
        return { liste, toplam: liste.reduce((t, o) => t + (o.rec.tutar || 0), 0), yon, kim };
    }
    function kasaIc() {
        let ks = kasa(AP.tum || [], bugun());
        return `<small>Bugün kasa</small><b class="ap-num">${tl(ks.toplam)}</b><span>${ks.liste.length ? ks.liste.length + ' ödeme' + (ks.yon.nakit ? ' · nakit ' + tl(ks.yon.nakit) : '') : 'Bugün ödeme girilmedi'}</span>`;
    }
    // gider (adaptör gider() → Promise<[{ tarih, kategori, aciklama, tutar }]>) + aidat dışı gelir (gelir()) — bir kez yüklenir, kutular yerinde güncellenir
    const gelirAy = ay => (AP.gelirHepsi || []).filter(x => String(x.tarih || '').slice(0, 7) === ay);
    function netIc(v) {
        let g = AP.gider && AP.gider.ay === v.ay ? AP.gider : null;
        if (!g || g.yukleniyor) return `<b class="ap-num">…</b><span>Giderler yükleniyor</span>`;
        if (g.hata) return `<b class="ap-num">—</b><span>Giderler alınamadı</span>`;
        let dg = gelirAy(v.ay).reduce((t, x) => t + (+x.tutar || 0), 0), net = v.toplanan + dg - g.toplam;
        return `<b class="ap-num" style="color:${net >= 0 ? 'var(--ap-iyi)' : 'var(--ap-kotu)'}">${net < 0 ? '−' : ''}${tl(Math.abs(net))}</b><span>Aidat ${tl(v.toplanan)}${dg ? ' + diğer ' + tl(dg) : ''} − gider ${tl(g.toplam)}</span>`;
    }
    window.apGiderYukle = function (ay) {
        AP.gider = { ay, yukleniyor: true, toplam: 0, liste: [], hepsi: [] };
        Promise.all([Promise.resolve(AP.a.gider(ay)), AP.a.gelir ? Promise.resolve(AP.a.gelir()).catch(() => null) : null])
            .then(r => { let h = r[0] || [], l = h.filter(x => String(x.tarih || '').slice(0, 7) === ay); AP.gider = { ay, toplam: l.reduce((t, x) => t + (+x.tutar || 0), 0), liste: l, hepsi: h }; if (r[1]) AP.gelirHepsi = r[1]; })
            .catch(() => { AP.gider = { ay, hata: true, toplam: 0, liste: [], hepsi: [] }; })
            .then(() => {
                if (!AP.v || AP.v.ay !== ay) return;
                let b = document.querySelector('#ap-kok .ap-kpi>button[data-k="net"]'); if (b) b.innerHTML = `<small>Net · ${ayKisa(ay)} (gelir − gider)</small>` + netIc(AP.v);
                let k = document.querySelector('#ap-kok .ap-kpi>button[data-k="kasa"]'); if (k) k.innerHTML = kasaIc();
                if (['net', 'kasa'].includes(AP.kpi)) apKpiDetayCiz();
            });
    };

    // ---- çizim ----
    function sadeCss() {
        if (document.getElementById('ap-sade-css')) return; let st = document.createElement('style'); st.id = 'ap-sade-css';
        st.textContent = ['.ap.sade .ap-bas{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.ap.sade .ap-bas-sol{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.ap.sade .ap-bas h2{margin:0}.ap.sade .ap-ay{display:flex;align-items:center;gap:6px}.ap.sade .ap-ay b{font-size:16px;min-width:110px;text-align:center}.ap.sade .ap-ok{min-width:40px;font-size:18px}',
            '.ap.sade .ap-arac{display:flex;gap:8px;align-items:center}.ap-daha{position:relative}.ap-daha>summary{list-style:none;cursor:pointer}.ap-daha>summary::-webkit-details-marker{display:none}.ap-daha-ic{position:absolute;right:0;top:calc(100% + 6px);z-index:20;max-height:70vh;overflow:auto;display:flex;flex-direction:column;gap:6px;min-width:250px;padding:10px;border-radius:14px;background:var(--bg-panel,#1c2027);border:1px solid var(--border-color,#2f3541);box-shadow:0 12px 30px rgba(0,0,0,.35)}.ap-daha-ic .ap-btn,.ap-daha-ic select{width:100%;text-align:left;justify-content:flex-start}',
            '.ap.sade .ap-kpi.uc>button:nth-child(2),.ap.sade .ap-kpi.uc>button:nth-child(n+5){display:none}.ap.sade .ap-kpi.uc{grid-template-columns:repeat(3,minmax(0,1fr))}.ap-kpi-tum{align-self:flex-start;margin:-4px 0 0}',
            '.ap.sade .ap-sat .ders,.ap.sade .ap-sat.bas span:nth-child(6){display:none}@media (min-width:701px){.ap.sade .ap-sat:not(.od){grid-template-columns:26px minmax(0,1.6fr) 130px 90px 96px auto}}.ap.sade .ap-sat .isl{flex-wrap:nowrap;align-items:center}.ap.sade .ap-sat .isl .ap-btn{white-space:nowrap}',
            '.ap-sek-diger{display:inline-flex;align-items:center;gap:6px}.ap-sek-diger>summary{cursor:pointer;list-style:none;padding:6px 12px;border-radius:99px;border:1px solid var(--border-color,#2f3541);font-weight:700;font-size:13px}.ap-sek-diger>summary::-webkit-details-marker{display:none}.ap-sek-diger[open]{display:inline-flex}',
            '.ap-mini{position:relative;display:inline-block}.ap-mini>summary{list-style:none;cursor:pointer;min-width:40px;text-align:center}.ap-mini>summary::-webkit-details-marker{display:none}.ap-mini>div{position:absolute;right:0;top:calc(100% + 4px);z-index:15;display:flex;flex-direction:column;gap:6px;min-width:190px;padding:8px;border-radius:12px;background:var(--bg-panel,#1c2027);border:1px solid var(--border-color,#2f3541);box-shadow:0 10px 24px rgba(0,0,0,.35)}',
            '@media (max-width:700px){.ap.sade .ap-kpi.uc{grid-template-columns:repeat(2,minmax(0,1fr))}.ap.sade .ap-kpi.uc>button:nth-child(4){display:none}.ap-daha-ic{right:-8px}}'].join('\n');
        document.head.appendChild(st);
    }
    window.apCiz = function (el, adaptor) {
        css(); AP.el = el; AP.a = adaptor; if (!AP.ay) AP.ay = buAy();
        // arka plan yenilemesi açık formu / yazılan aramayı silmesin
        let odak = document.activeElement, formAcik = (AP.acik && el.querySelector('.ap-form')) || (AP.gelirForm && el.querySelector('.ap-gelir-form'));
        if (formAcik && odak && formAcik.contains(odak)) { AP.bekleyen = true; return; }
        let aramaOdak = odak && odak.id === 'ap-ara', imlec = aramaOdak ? odak.selectionStart : 0;
        let v = AP.v = hesapla(AP.a, AP.ay, AP.grup);
        if (AP.grup !== 'tumu' && !v.gruplar.some(g => g[0] === AP.grup)) { AP.grup = 'tumu'; v = AP.v = hesapla(AP.a, AP.ay, AP.grup); }
        let ms = v.gruplar.length > 1 ? `<select id="ap-grup" aria-label="Grup" onchange="AP.grup=this.value; AP.sayfa=0; AP.sec={}; apYenile()"><option value="tumu">Tüm gruplar</option>${v.gruplar.map(g => `<option value="${esc(g[0])}"${AP.grup === g[0] ? ' selected' : ''}>${esc(g[1])}</option>`).join('')}</select>` : '';
        let aktifSay = v.kisiler.length, ortAylik = v.satirlar.length ? Math.round(v.satirlar.reduce((t, s) => t + s.aylik, 0) / v.satirlar.length) : 0;
        let grupAd = AP.grup === 'tumu' ? 'Tüm gruplar' : ((v.gruplar.find(g => g[0] === AP.grup) || [])[1] || AP.grup);
        let kb = (k, sinif) => `<button type="button" class="${sinif}" data-k="${k}" aria-pressed="${AP.kpi === k}" aria-controls="ap-kpi-detay" onclick="apKpiAc('${k}')">`;
        let kpi = `
            ${kb('toplanan', 'iyi')}<small>Toplanan</small><b class="ap-num">${tl(v.toplanan)}</b><span>${v.od.length} ödeme · beklenen ${tl(v.toplanan + v.bekTL)}</span><div class="ap-cubuk"><i style="width:${Math.min(100, v.oran)}%"></i></div></button>
            ${kb('oran', '')}<small>Tahsilat oranı</small><b class="ap-num">%${v.oran}</b><span>${v.gecenOran != null ? 'Geçen ay bu tarihte %' + v.gecenOran : v.od.length + ' / ' + (v.od.length + v.bek.length) + ' sporcu'}</span></button>
            ${kb('bekleyen', 'uyari')}<small>Bu ay bekleyen</small><b class="ap-num">${tl(v.bekTL)}</b><span>${v.bek.length} sporcu ödemedi${v.alisilmadik.length ? ` · <b style="font-size:12px;color:var(--ap-kotu)">⚠ ${v.alisilmadik.length} alışılmadık gecikme</b>` : ''}</span></button>
            ${kb('kacan', 'kotu')}<small>Kaçan (eski aylar)</small><b class="ap-num">${tl(v.kacan)}</b><span>${v.kacanKisi ? v.kacanKisi + ' sporcunun önceki ay borcu' : 'Eski aydan borç yok'}</span></button>
            ${kb('tahmin', '')}<small>${v.gecmisAy ? 'Ay kapandı' : 'Ay sonu tahmini'}</small><b class="ap-num">${tl(Math.round(v.tahmin / 50) * 50)}</b><span>${v.gecmisAy ? 'Bu ay toplanan' : 'Son 3 ayın ödeme alışkanlığına göre'}</span></button>`;
        // 2026-10-30 ek kutular: net (gelir − gider, adaptör gider verirse), geçen yılın aynı ayı, bugünün kasası
        let tum = AP.tum = tumOdemeler(AP.a), sz = sezon(tum, v.ay);
        if (AP.a.gider) kpi += `${kb('net', '')}<small>Net · ${ayKisa(v.ay)} (gelir − gider)</small>${netIc(v)}</button>`;
        kpi += `${kb('sezon', '')}<small>Geçen yıl ${ayKisa(v.ay)}</small><b class="ap-num">${sz.gecen.n ? (sz.bu.n - sz.gecen.n > 0 ? '+' : '') + (sz.bu.n - sz.gecen.n) + ' ödeyen' : '—'}</b><span>${sz.gecen.n ? `Bu yıl ${sz.bu.n}, geçen yıl ${sz.gecen.n} ödeyen` : 'Geçen yıl bu ay kayıt yok'}</span></button>
            ${kb('kasa', 'iyi')}${kasaIc()}</button>`;
        let kopanSerit = v.yok.length ? `<div class="ap-serit" role="status">⚠ <span><b>${v.yok.length} kişi</b> ${ayKisa(v.ay)} aidatını ödemedi ve bu ay hiç derse gelmedi: bırakmış olabilir.</span><button class="ap-btn" onclick="apKpiAc('kopan')">Ara / pasife al</button></div>` : '';
        if (v.gelmiyor.length) kopanSerit += `<div class="ap-serit mor" role="status">💜 <span><b>${v.gelmiyor.length} kişi</b> aidatını ödüyor ama ${Math.floor(GELMIYOR_GUN / 7)} haftadır derse gelmiyor. Ayrılmak üzere olabilir; aranıp ilgi görürse kalır.</span><button class="ap-btn" onclick="apKpiAc('gelmiyor')">Kimler?</button></div>`;
        if (AP.a.gider && (!AP.gider || AP.gider.ay !== v.ay)) apGiderYukle(v.ay);
        let mx = Math.max(1, ...v.grafik.map(g => Math.max(g.b, g.t, g.tahmin || 0)));
        let grafik = v.grafik.map(g => `<div class="${g.m === v.ay ? 'on' : ''}" title="${ayAd(g.m)}: toplanan ${tl(g.t)} / beklenen ${tl(g.b)}${g.tahmin ? ' · tahmin ' + tl(g.tahmin) : ''}"><b class="ap-num">${g.t >= 1000 ? (Math.round(g.t / 100) / 10).toLocaleString('tr-TR') + 'B' : g.t}</b><div class="s"><em style="height:${g.b / mx * 100}%"></em>${g.tahmin ? `<i class="t" style="height:${g.tahmin / mx * 100}%"></i>` : ''}<i style="height:${g.t / mx * 100}%"></i></div><small>${ayKisa(g.m)}</small></div>`).join('');
        let g0 = v.bek.filter(s => s.gec === 0), g1 = v.geciken.filter(s => s.gec === 1), g2 = v.geciken.filter(s => s.gec >= 2), gm = Math.max(1, g0.length, g1.length, g2.length);
        let yas = [['Bu ay', g0.length, 'var(--ap-uyari)', g0.reduce((t, s) => t + s.aylik, 0)], ['1 ay gecikme', g1.length, 'var(--ap-kotu)', g1.reduce((t, s) => t + s.aylik, 0)], ['2+ ay gecikme', g2.length, 'var(--ap-kotu)', g2.reduce((t, s) => t + s.aylik * s.gec, 0)]]
            .map(r => `<div><span>${r[0]}</span><span class="bar"><i style="width:${r[1] / gm * 100}%;background:${r[2]}"></i></span><span class="sag ap-num">${r[1]} · ${tl(r[3])}</span></div>`).join('');
        let ipucu = '';
        if (v.olabilir.length) ipucu += `<div class="ap-ipucu mavi"><b>${v.olabilir.length} kişi ödemiş olabilir:</b> derse geliyor ve son aylarda hep ödemiş. Girmeyi unuttuysan listeden tek tıkla işaretle.<button class="ap-btn" onclick="AP.liste='olabilir'; AP.sayfa=0; apTabloCiz(); apTabloGit()">Göster</button></div>`;
        let tutarsiz = v.bek.filter(s => !s.aylik).length;
        if (tutarsiz) ipucu += AP.a.varsayilanTutarYaz
            ? `<div class="ap-ipucu"><b>${tutarsiz} sporcunun aylık tutarı belli değil</b> (hiç ödemesi yok). Varsayılan aylık tutarı gir; bütün cihazlarda geçerli olur, bekleyen tutar hemen hesaplanır.<span class="ap-vt"><input type="number" id="ap-vt" inputmode="numeric" min="0" placeholder="₺ aylık" value="${AP.a.varsayilanTutar() || ''}" aria-label="Varsayılan aylık tutar" onkeydown="if(event.key==='Enter') apVarsayilanKaydet()"><button class="ap-btn" onclick="apVarsayilanKaydet()">Kaydet</button></span></div>`
            : `<div class="ap-ipucu"><b>${tutarsiz} sporcunun aylık tutarı belli değil</b> (hiç ödemesi yok, varsayılan tutar boş); bekleyen ve tahmin eksik görünür. Aşağıda Diğer araçlar › ⚙️ Varsayılan tutar.</div>`;
        if (v.yok.length) ipucu +=`<div class="ap-ipucu"><b>${v.yok.length} kişi</b> ödemedi ve bu ay hiç derse gelmedi; ayrılmış olabilir, arayın.<button class="ap-btn" onclick="apKpiAc('kopan')">Göster</button></div>`;
        if (v.alisilmadik.length) ipucu += `<div class="ap-ipucu"><b>⚠ ${v.alisilmadik.length} kişi</b> her zamanki ödeme gününü ${GECIKME_PAY} günden fazla geçti (düzenli öderdi): ${v.alisilmadik.slice(0, 3).map(s => esc(s.k.ad)).join(', ')}${v.alisilmadik.length > 3 ? '…' : ''}<button class="ap-btn" onclick="apKpiAc('bekleyen')">Göster</button></div>`;
        if (!ipucu) ipucu = `<div class="ap-ipucu mavi">${v.bek.length ? 'Ödemiş olabilecek kimse görünmüyor.' : 'Bu ay herkes ödedi.'}</div>`;
        let araclar = (AP.a.gider ? `<button class="ap-btn" onclick="apKpiAc('net', true)">📒 Aylık muhasebe raporu</button>` : '') + `<button class="ap-btn" onclick="AP.kasaMod='ay'; apKpiAc('kasa', true)">🤝 Kim tahsil etti (teslim listesi)</button><button class="ap-btn" onclick="apKpiAc('yil', true)">📅 Yıl sonu özeti (veliye)</button>`
            + (AP.a.araclar || []).map(x => `<button class="ap-btn" onclick="${x[1]}">${x[0]}</button>`).join('');
        // v573 SADE (kullanıcı: "yönetim kısmını sadeleştirelim, kolay kullanıma getirelim, özellikle aidat" → taslak → "yap"):
        // üstte ay oku + Giderler + Daha ▾; 3 özet kutusu (diğerleri "Tüm özet"); Aidat gir listesi; grafik / hatırlatma / araçlar tek "Daha fazla"da.
        if (AP.a.sade) {
            sadeCss(); let kpiTum = AP.kpiHepsi;
            let daha = `<details class="ap-daha"><summary class="ap-btn">Daha ▾</summary><div class="ap-daha-ic">${ms}${AP.a.kartlarGit ? '<button class="ap-btn" onclick="AP.a.kartlarGit()">👥 Sporcu kartları</button>' : ''}${AP.a.pdf ? '<button class="ap-btn" onclick="AP.a.pdf(AP.ay, AP.grup)">📄 Liste PDF</button>' : ''}<button class="ap-btn" onclick="let d=document.getElementById(\'ap-ist\'); if(d) d.open=true; ynPdf(document.getElementById(\'ap-kok\'), \'aidat\')">📄 Ekran PDF</button><button class="ap-btn" onclick="AP.toplu=!AP.toplu; AP.liste='bekleyen'; apYenile()">${AP.toplu ? '✓ Toplu işaretlemeyi kapat' : '☑ Toplu işaretle (çok kişiyi birden ödendi yap)'}</button><button class="ap-btn" onclick="apOdemeyenIndir('csv')">⬇ Ödemeyenler (Excel)</button><button class="ap-btn" onclick="apOdemeyenIndir('pdf')">🖨 Ödemeyenler (PDF)</button>${araclar}</div></details>`;
            el.innerHTML = `<div class="ap sade" id="ap-kok" role="region" aria-label="Aidat paneli">
            <div class="ap-bas"><div class="ap-bas-sol"><h2>Aidat</h2><span class="ap-ay"><button class="ap-btn ap-ok" onclick="apAyKaydir(-1)" aria-label="Önceki ay">‹</button><b>${ayAd(v.ay)}</b><button class="ap-btn ap-ok" onclick="apAyKaydir(1)" aria-label="Sonraki ay">›</button>${v.ay !== buAy() ? '<button class="ap-btn" onclick="AP.ay=null; AP.sayfa=0; apYenile()">Bu ay</button>' : ''}</span>${AP.grup !== 'tumu' ? '<small>' + esc(grupAd) + '</small>' : ''}</div>
                <div class="ap-arac">${AP.a.giderGit ? '<button class="ap-btn" onclick="AP.a.giderGit()">Giderler</button>' : ''}${daha}</div></div>
            <div class="ap-kpi ap-kpi-ac${kpiTum ? '' : ' uc'}">${kpi}</div>
            <button class="ap-link ap-kpi-tum" onclick="AP.kpiHepsi=!AP.kpiHepsi; apYenile()">${kpiTum ? 'Özeti kısalt' : 'Tüm özet (oran, tahmin, kasa…)'}</button>
            <div id="ap-kpi-detay"></div>
            ${kopanSerit}
            <div class="ap-panel ap-gir" id="ap-tablo-panel"><div id="ap-tablo"></div></div>
            <details class="ap-acil" id="ap-ist"${AP.istAcik ? ' open' : ''} ontoggle="AP.istAcik=this.open"><summary>Daha fazla: grafikler, ipuçları, aylık hatırlatma${v.olabilir.length ? ` · <b>${v.olabilir.length} kişi ödemiş olabilir</b>` : ''}</summary>
            <div class="ap-iki">
                <div class="ap-panel"><h3>Son 6 ay · toplanan / beklenen</h3><div class="ap-grafik">${grafik}</div>
                    <div class="ap-leje"><span><i style="background:var(--ap-vurgu)"></i>Toplanan</span><span><i style="background:var(--ap-bek)"></i>Beklenen</span></div></div>
                <div class="ap-panel"><h3>Ödemeyenler · gecikme süresi <span>${v.bek.length} kişi</span></h3><div class="ap-yas">${yas}</div>${ipucu}</div>
            </div>
            ${AP.a.bildirim ? bildirimHTML() : ''}</details>
        </div>`;
            apListeCiz();
            if (aramaOdak) { let e = document.getElementById('ap-ara'); if (e) { e.focus(); try { e.setSelectionRange(imlec, imlec); } catch (x) {} } }
            return;
        }
        el.innerHTML = `<div class="ap" id="ap-kok" role="region" aria-label="Aidat paneli">
            <div class="ap-bas">
                <div><h2>Aidat · ${ayAd(v.ay)}</h2><small>${esc(grupAd)} · ${aktifSay} aktif sporcu${ortAylik ? ' · ort. aylık ' + tl(ortAylik) : ''}</small></div>
                <div class="ap-arac"><button class="ap-btn" onclick="apAyKaydir(-1)" aria-label="Önceki ay">◀ ${ayKisa(ayEkle(v.ay, -1))}</button>${v.ay !== buAy() ? `<button class="ap-btn" onclick="AP.ay=null; AP.sayfa=0; apYenile()">Bu ay</button>` : ''}<button class="ap-btn" onclick="apAyKaydir(1)" aria-label="Sonraki ay">${ayKisa(ayEkle(v.ay, 1))} ▶</button>${ms}${AP.a.pdf ? `<button class="ap-btn" onclick="AP.a.pdf(AP.ay, AP.grup)">📄 Liste PDF</button>` : ''}<button class="ap-btn" onclick="let d=document.getElementById('ap-ist'); if(d) d.open=true; ynPdf(document.getElementById('ap-kok'), 'aidat')">📄 Ekran PDF</button></div>
            </div>
            <div class="ap-panel ap-gir" id="ap-tablo-panel"><div id="ap-tablo"></div></div>
            <div class="ap-kpi ap-kpi-ac">${kpi}</div>
            ${kopanSerit}
            <div id="ap-kpi-detay"></div>
            <details class="ap-acil" id="ap-ist"${AP.istAcik ? ' open' : ''} ontoggle="AP.istAcik=this.open"><summary>📊 Grafikler ve ipuçları${v.olabilir.length ? ` · <b>${v.olabilir.length} kişi ödemiş olabilir</b>` : ''}</summary>
            <div class="ap-iki">
                <div class="ap-panel"><h3>Son 6 ay · toplanan / beklenen <span>${v.grafik[5].tahmin ? ayKisa(v.ay) + ' = tahminli' : ''}</span></h3><div class="ap-grafik">${grafik}</div>
                    <div class="ap-leje"><span><i style="background:var(--ap-vurgu)"></i>Toplanan</span><span><i style="background:var(--ap-bek)"></i>Beklenen</span>${v.grafik[5].tahmin ? '<span><i style="border:1px solid var(--ap-vurgu)"></i>Ay sonu tahmini</span>' : ''}</div></div>
                <div class="ap-panel"><h3>Ödemeyenler · gecikme süresi <span>${v.bek.length} kişi</span></h3><div class="ap-yas">${yas}</div>${ipucu}</div>
            </div></details>
            ${AP.a.bildirim ? bildirimHTML() : ''}
            ${araclar ? `<div class="ap-panel"><h3>Diğer araçlar</h3><div class="ap-araclar">${araclar}</div></div>` : ''}
        </div>`;
        apListeCiz();
        if (aramaOdak) { let e = document.getElementById('ap-ara'); if (e) { e.focus(); try { e.setSelectionRange(imlec, imlec); } catch (x) {} } }
    };
    // 🔔 aylık yönetici hatırlatması (2026-10-30): seçilen gün 10:00'da sunucu ödemeyenleri abone telefonlara bildirim olarak yollar
    function bildirimHTML() {
        let B = AP.a.bildirim, g = B.gun();
        let sec = `<select id="ap-bl-gun" onchange="apBildirimGun(this.value)" aria-label="Hatırlatma günü"><option value="0"${!g ? ' selected' : ''}>Kapalı</option>${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}"${g === i + 1 ? ' selected' : ''}>Her ayın ${i + 1}'i</option>`).join('')}</select>`;
        return `<div class="ap-panel ap-bl"><h3>🔔 Aylık aidat hatırlatması <span>${g ? 'açık · saat 10:00' : 'kapalı'}</span></h3>
            <p class="ap-kd-not">Seçtiğin gün saat 10:00'da ödemeyenlerin listesi (ve düzeni bozulan, alışılmadık geciken veliler) <b>bu telefona bildirim</b> olarak gelir. Hatırlamak zorunda kalmazsın.</p>
            <div class="ap-filtre">${sec}<button class="ap-btn ana" onclick="apBildirimAbone()">📲 Bu telefona gelsin</button><button class="ap-btn" onclick="apBildirimDeneme()">Deneme bildirimi</button></div>
            <p class="ap-kd-not" style="margin:4px 0 0;font-size:12px">iPhone: önce Safari › Paylaş › <b>Ana Ekrana Ekle</b> ile uygulamayı kur, oradan açıp "Bu telefona gelsin"e bas.</p></div>`;
    }
    window.apBildirimGun = function (g) { Promise.resolve(AP.a.bildirim.gunYaz(+g || 0)).then(() => { apTost(+g ? `Her ayın ${g}'i saat 10:00'da bildirim gelecek` : 'Aylık hatırlatma kapatıldı', 'success'); apYenile(); }, () => apTost('Kaydedilemedi: bağlantıyı kontrol et.', 'error')); };
    window.apBildirimAbone = function () {
        Promise.resolve(AP.a.bildirim.aboneOl()).then(r => {
            if (r && r.ok) { apTost('✓ Bu telefon aidat bildirimlerini alacak', 'success'); if (!AP.a.bildirim.gun()) apBildirimGun(5); }
            else apTost(r && r.reason === 'denied' ? 'Bildirim izni verilmedi: telefon ayarlarından bu siteye bildirim izni ver.' : 'Bu tarayıcı bildirim desteklemiyor (iPhone\'da önce Ana Ekrana Ekle).', 'warning');
        }, () => apTost('Abone olunamadı: bağlantıyı kontrol et.', 'error'));
    };
    window.apBildirimDeneme = function () { Promise.resolve(AP.a.bildirim.deneme()).then(r => apTost(r && r.cihaz ? `Deneme gönderildi (${r.cihaz} telefon)` : 'Abone telefon yok: önce "Bu telefona gelsin"e bas.', r && r.cihaz ? 'success' : 'warning'), () => apTost('Gönderilemedi.', 'error')); };
    window.apVarsayilanKaydet = async function () {
        let e = document.getElementById('ap-vt'), v = e ? parseInt(e.value, 10) : NaN;
        if (!(v > 0)) { if (typeof showToast === 'function') showToast('Aylık tutarı yaz (₺).', 'warning'); return; }
        await AP.a.varsayilanTutarYaz(v); apYenile();
        if (typeof showToast === 'function') showToast('Varsayılan aylık tutar ' + tl(v) + ' — bütün cihazlarda geçerli', 'success');
    };
    window.apYenile = function () { if (AP.el && AP.a) { AP.acik = null; apCiz(AP.el, AP.a); } };
    window.apAyKaydir = function (n) { AP.ay = ayEkle(AP.ay || buAy(), n); AP.sayfa = 0; AP.sec = {}; AP.acik = null; apYenile(); };
    window.apTabloGit = function () { let e = document.getElementById('ap-tablo-panel'); if (e) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

    function liste(v) {
        let q = katla(AP.arama.trim());
        // arama yazılınca seçili sekme değil BÜTÜN sporcular (2026-10-30, kullanıcı: "arama tuşu çalışmıyor" — çocuk başka sekmedeydi)
        if (q) return v.satirlar.filter(s => katla(s.k.ad + ' ' + (s.k.grupAd || '')).includes(q)).sort((x, y) => (borclu(y) - borclu(x)) || x.k.ad.localeCompare(y.k.ad, 'tr'));
        let L = { bekleyen: v.bek, olabilir: v.olabilir, geciken: v.geciken, odedi: v.od, yeniek: v.yeniEk || [], muaf: v.muaf.concat(v.dondu, v.takipsiz, v.yeni) }[AP.liste] || v.bek;
        let sira = AP.liste === 'yeniek' ? (x, y) => (y.basAy || '').localeCompare(x.basAy || '') || x.k.ad.localeCompare(y.k.ad, 'tr') : AP.liste === 'odedi' ? (x, y) => (odemeGunu(y.rec) || '').localeCompare(odemeGunu(x.rec) || '') : (x, y) => (y.gec - x.gec) || (y.olabilir - x.olabilir) || x.k.ad.localeCompare(y.k.ad, 'tr');
        return L.slice().sort(sira);
    }
    // ---- satırlar: ana liste ('tablo') ve özet kutusu detayı ('kpi') aynı satırı kullanır; ödeme formu yalnız açıldığı yerde çizilir (id'ler tekrarlanmasın) ----
    const SAT_BAS = `<div class="ap-sat bas"><span></span><span>Sporcu</span><span>Durum</span><span class="sag">Borç</span><span>Son ödeme</span><span>Ders</span><span class="sag">İşlem</span></div>`;
    const OD_BAS = `<div class="ap-sat od bas"><span>Sporcu</span><span>Ödeme günü</span><span class="sag">Tutar</span><span>Not</span><span></span></div>`;
    const formBurada = (s, yer) => AP.acik === s.k.id && (AP.acikYer || 'tablo') === yer;
    function satirHTML(s, yer, o) {
        o = o || {};
        let id = esc(s.k.id), borc = o.muaf ? 0 : (borclu(s) ? s.aylik : 0) + s.gecTL;
        let durum = s.d === 'muaf' ? '<span class="ap-etk m">Muaf</span>' : s.d === 'dondu' ? '<span class="ap-etk m">❄️ Dondurulmuş</span>' : s.d === 'takipsiz' ? '<span class="ap-etk m">Aidat takibi yok</span>' : s.d === 'yeni' ? '<span class="ap-etk m">Henüz kayıtlı değildi</span>' : s.d === 'odedi' ? `<span class="ap-etk i">Bu ay ödedi</span>${s.gec ? ` <span class="ap-etk k">${s.gec} ay eski borç</span>` : ''}` : s.olabilir ? '<span class="ap-etk i">Ödemiş olabilir</span>' : s.gec >= 1 ? `<span class="ap-etk k">${s.gec + 1} aydır yok</span>` : s.devam === 0 ? '<span class="ap-etk u">Derse gelmiyor</span>' : '<span class="ap-etk u">Bu ay</span>';
        if (AP.liste === 'yeniek' && s.basAy) o = Object.assign({}, o, { ek: (o.ek ? o.ek + ' · ' : '') + '🆕 ' + AY_UZUN[+s.basAy.slice(5, 7) - 1] + ' ' + s.basAy.slice(0, 4) + ' başladı' });
        if (s.alisilmadik) { durum += ` <span class="ap-etk k" title="Genelde ayın ${s.normal.gun}'inde öder">⚠ Alışılmadık gecikme</span>`; o = Object.assign({}, o, { ek: (o.ek ? o.ek + ' · ' : '') + `genelde ayın ${s.normal.gun}'inde öder, ${s.alisilmadik} gün geçti` }); }
        let odenebilir = borclu(s) || (s.d === 'odedi' && s.gec > 0);
        let r = `<div class="ap-sat"><span class="c">${o.sec && odenebilir && (!AP.a.sade || AP.toplu) ? `<input type="checkbox" ${AP.sec[s.k.id] ? 'checked' : ''} onchange="AP.sec['${id}']=this.checked; apSecimYaz()" aria-label="${esc(s.k.ad)} seç">` : ''}</span>
            <div class="ad"><b title="${esc(s.k.ad)}" style="cursor:pointer" onclick="apDetay('${id}')">${esc(s.k.ad)}</b><small>${esc(s.k.grupAd || '')}${s.k.tel ? '' : ' · tel yok'}${o.ek ? ' · ' + o.ek : ''}</small></div>
            <span class="durum">${durum}</span><span class="borc sag ap-num">${borc ? tl(borc) : '—'}</span>
            <span class="son ap-num">${s.son ? gunGoster(s.son.gun) : 'hiç'}</span><span class="ders ap-num">${s.devam == null ? '—' : s.devam + ' gün'}</span>
            <span class="isl">${odenebilir ? `<button class="ap-btn iyi" onclick="apFormAc('${id}','${yer}')">✓ Ödendi</button>` : ''}${AP.a.sade ? `<details class="ap-mini"><summary class="ap-btn" aria-label="${esc(s.k.ad)}: diğer">⋯</summary><div>${odenebilir && AP.a.hatirlat && s.k.tel ? `<button class="ap-btn" onclick="apHatirlat('${id}')">Hatırlat (WhatsApp)</button>` : ''}<button class="ap-btn" onclick="apDetay('${id}')">Aidat kartı</button></div></details></span>` : ''}${AP.a.sade ? '' : `${odenebilir && AP.a.hatirlat ? `<button class="ap-btn" onclick="apHatirlat('${id}')"${s.k.tel ? '' : ' disabled title="Veli telefonu yok"'}>Hatırlat</button>` : ''}<button class="ap-btn" onclick="apDetay('${id}')" aria-label="${esc(s.k.ad)} sporcu kartı">Kart</button>`}</span></div>`;
        if (formBurada(s, yer)) r += apFormHTML(s);
        return r;
    }
    function odSatirHTML(s, yer) {
        let id = esc(s.k.id);
        let r = `<div class="ap-sat od"><div class="ad"><b title="${esc(s.k.ad)}">${esc(s.k.ad)}</b><small>${esc(s.k.grupAd || '')}${s.rec.yontem ? ' · ' + yonAd(s.rec.yontem) : ''}${s.rec.giren ? ' · ' + esc(s.rec.giren) + ' aldı' : ''}</small></div><span class="tar ap-num">${gunGoster(odemeGunu(s.rec))}</span><span class="tut sag ap-num">${s.rec.tutar ? tl(s.rec.tutar) : 'paket'}</span><span class="not" title="${esc(s.rec.notMetin || '')}">${esc(s.rec.notMetin || '—')}</span><span class="isl"><button class="ap-btn" onclick="apFormAc('${id}','${yer}','duzelt')">✎ Düzelt</button><button class="ap-btn" onclick="apDetay('${id}')">Kart</button></span></div>`;
        if (formBurada(s, yer)) r += apFormHTML(s);
        return r;
    }
    window.apListeCiz = function () { apTabloCiz(); apKpiDetayCiz(); };
    const telNo = t => { let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d[0] === '0') d = d.slice(1); if (d.length === 10) d = '90' + d; return d; };
    // ödemedi + gelmedi: ara / WhatsApp / pasife al (2026-10-30)
    function kopanSatirHTML(s) {
        let id = esc(s.k.id), tel = telNo(s.k.tel), ilk = esc(String(s.k.ad).split(' ')[0]);
        let msj = encodeURIComponent(`Merhaba, ${String(s.k.ad).split(' ')[0]} bu ay derslere gelemedi. Her şey yolunda mı? Devam etmek isterse onu bekliyoruz 🙂`);
        let r = `<div class="ap-sat"><span class="c"></span>
            <div class="ad"><b title="${esc(s.k.ad)}" style="cursor:pointer" onclick="apDetay('${id}')">${esc(s.k.ad)}</b><small>${esc(s.k.grupAd || '')} · son ödeme ${s.son ? gunGoster(s.son.gun) : 'hiç'}${tel ? '' : ' · tel yok'}</small></div>
            <span class="durum"><span class="ap-etk u">Bu ay hiç gelmedi</span></span><span class="borc sag ap-num">${s.aylik ? tl(s.aylik + s.gecTL) : '—'}</span><span class="son"></span><span class="ders"></span>
            <span class="isl">${tel ? `<a class="ap-btn" href="tel:+${tel}" style="text-decoration:none">📞 Ara</a><button class="ap-btn" onclick="window.open('https://api.whatsapp.com/send?phone=${tel}&text=${msj}','_blank')" aria-label="${ilk} velisine WhatsApp">💬 Yaz</button>` : ''}<button class="ap-btn iyi" onclick="apFormAc('${id}','kpi')">✓ Ödendi</button><button class="ap-btn" onclick="apPasifYap('${id}')">Pasife al</button></span></div>`;
        if (formBurada(s, 'kpi')) r += apFormHTML(s);
        return r;
    }
    window.apPasifYap = function (id) {
        let s = bul(id), Y = window.YN && YN.Y; if (!s) return;
        if (!Y || !Y.pasifYap) return apTost('Pasife almak için sporcu kartını aç.', 'warning');
        if (!confirm(s.k.ad + ' pasife alınsın mı?\n\nAidat listelerinden çıkar; kayıtları silinmez, istediğin zaman sporcu kartından geri alınır.')) return;
        let k = (Y.kisiBul && Y.kisiBul(id)) || s.k;
        Promise.resolve(Y.pasifYap(k, true)).then(() => { apTost(s.k.ad + ' pasife alındı', 'success'); apYenile(); }, () => apTost('Pasife alınamadı.', 'error'));
    };
    window.apKasaGun = function (n) { let d = new Date((AP.kasaGun || bugun()) + 'T12:00:00'); d.setDate(d.getDate() + n); let g = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); AP.kasaGun = g >= bugun() ? null : g; apKpiDetayCiz(); };
    window.apKasaAy = function (n) { let m = ayEkle(AP.kasaAy || AP.v.ay, n); AP.kasaAy = m > buAy() ? buAy() : m; apKpiDetayCiz(); };
    // ödüyor ama gelmiyor (2026-10-30): ara / "özledik" mesajı
    function gelmiyorSatirHTML(s) {
        let id = esc(s.k.id), tel = telNo(s.k.tel), ilk = String(s.k.ad).split(' ')[0];
        let msj = encodeURIComponent(`Merhaba, ${ilk} son ${s.gelmiyor} gündür derslere gelemedi, onu özledik! Her şey yolunda mı? Saatler uymuyorsa birlikte uygun bir ders bulalım 🙂`);
        return `<div class="ap-sat"><span class="c"></span>
            <div class="ad"><b title="${esc(s.k.ad)}" style="cursor:pointer" onclick="apDetay('${id}')">${esc(s.k.ad)}</b><small>${esc(s.k.grupAd || '')} · son ders ${gunGoster(s.sonGelis)}${tel ? '' : ' · tel yok'}</small></div>
            <span class="durum"><span class="ap-etk m">${s.gelmiyor} gündür yok</span> <span class="ap-etk i">${s.d === 'odedi' ? 'Bu ay ödedi' : 'Geçen ay ödedi'}</span></span><span class="borc"></span><span class="son"></span><span class="ders"></span>
            <span class="isl">${tel ? `<a class="ap-btn" href="tel:+${tel}" style="text-decoration:none">📞 Ara</a><button class="ap-btn" onclick="window.open('https://api.whatsapp.com/send?phone=${tel}&text=${msj}','_blank')" aria-label="${esc(ilk)} velisine WhatsApp">💬 Yaz</button>` : ''}<button class="ap-btn" onclick="apDetay('${id}')">Kart</button></span></div>`;
    }
    // 💵 aidat dışı gelir (2026-10-30): kayıt ücreti, forma, ekipman satışı… Net'e ve kasaya eklenir
    function gelirFormHTML() {
        return `<div class="ap-gelir-form" role="group" aria-label="Diğer gelir ekle">
            <label>Ne?<select id="ap-g-kat">${GELIR_KAT.map(c => `<option>${c}</option>`).join('')}</select></label>
            <label>Tutar (₺)<input type="number" id="ap-g-tutar" inputmode="numeric" min="1" style="width:110px"></label>
            ${yontemHTML(AP.sonYontem).replace(/ap-f-yon/g, 'ap-g-yon')}
            <label>Gün<input type="date" id="ap-g-gun" value="${bugun()}" max="${bugun()}"></label>
            <label>Sporcu (isteğe bağlı)<input type="text" id="ap-g-sporcu" list="ap-g-liste" maxlength="120" autocomplete="off"></label>
            <datalist id="ap-g-liste">${AP.a.kisiler().map(k => `<option value="${esc(k.ad)}">`).join('')}</datalist>
            <label class="genis">Açıklama<input type="text" id="ap-g-acik" maxlength="200" placeholder="ör. 2 forma, M beden"></label>
            <button class="ap-btn ana" onclick="apGelirKaydet()">Kaydet</button><button class="ap-btn" onclick="AP.gelirForm=false; apKpiDetayCiz()">Vazgeç</button></div>`;
    }
    const gelirYenile = () => { AP.gider = null; if (AP.v) apGiderYukle(AP.v.ay); };
    window.apGelirKaydet = function () {
        let d = id => (document.getElementById(id) || {}).value || '', tutar = parseInt(d('ap-g-tutar'), 10) || 0, tarih = d('ap-g-gun') || bugun();
        if (!(tutar > 0)) return apTost('Tutarı yaz.', 'warning');
        if (tarih > bugun()) return apTost('Gün gelecekte olamaz.', 'error');
        let yontem = ((document.querySelector('#ap-kok input[name="ap-g-yon"]:checked')) || {}).value || null;
        let x = { tarih, kategori: d('ap-g-kat') || 'Diğer', tutar, yontem, sporcu: d('ap-g-sporcu').trim() || null, aciklama: d('ap-g-acik').trim() || null };
        document.querySelectorAll('.ap-gelir-form .ap-btn').forEach(b => b.disabled = true);
        Promise.resolve(AP.a.gelirEkle(x)).then(() => { AP.gelirForm = false; apTost('✓ ' + x.kategori + ' · ' + tl(tutar) + ' gelir olarak kaydedildi', 'success'); gelirYenile(); },
            () => { apTost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); document.querySelectorAll('.ap-gelir-form .ap-btn').forEach(b => b.disabled = false); });
    };
    window.apGelirSil = function (id) {
        let x = (AP.gelirHepsi || []).find(g => g.id === id); if (!x) return;
        if (!confirm(x.kategori + ' · ' + tl(x.tutar) + ' (' + gunGoster(x.tarih) + ') silinsin mi?')) return;
        Promise.resolve(AP.a.gelirSil(id)).then(() => { apTost('Gelir silindi', 'success'); gelirYenile(); }, () => apTost('Silinemedi.', 'error'));
    };
    // ⬇ Ödemeyenler listesi (2026-12-05, kullanıcı: "ödemeyenlerin listesini çıkartmak istiyorum, en son ne zaman ödemiş, ne kadar
    // ödemiş, aidat kısmından indirebileyim"). Seçili ayın ödemeyenleri (Ödemeyenler sekmesiyle aynı hesap), en uzun gecikme üstte.
    // Son ödeme: 36 ay geriye bakılır; paketin "dahil" ayında tutar 0 ise paketin ödendiği aydaki tutar yazılır.
    function sonOdeme(ad, ay) {
        for (let i = 0; i <= 36; i++) {
            let m = ayEkle(ay, -i), r = AP.a.kayit(ad, m); if (!r || !r.odendi) continue;
            let tut = +r.tutar || 0, not = r.notMetin || '';
            if (!tut) for (let j = 1; j <= 12; j++) { let m2 = ayEkle(m, -j), r2 = AP.a.kayit(ad, m2); if (r2 && r2.odendi && +r2.tutar > 0) { tut = +r2.tutar; not = not || r2.notMetin || ''; break; } }
            return { ay: m, gun: odemeGunu(r), tutar: tut, paket: !(+r.tutar) && tut > 0, not };
        }
        return null;
    }
    function odemeyenSatirlari(v) {
        return v.bek.slice().sort((x, y) => (y.gec - x.gec) || x.k.ad.localeCompare(y.k.ad, 'tr')).map(s => {
            let so = sonOdeme(s.k.ad, v.ay), aylar = [v.ay].concat(s.gecAylar).sort();
            return { ad: s.k.ad, grup: s.k.grupAd || s.k.grup || '', tel: s.k.tel || '', kacAy: aylar.length, aylar: aylar.map(m => ayKisa(m) + ' ' + m.slice(2, 4)).join(', '),
                borc: s.aylik + s.gecTL, so, not: (s.rec && s.rec.notMetin) || '', ders: s.devam == null ? '' : s.devam };
        });
    }
    window.apOdemeyenIndir = function (tur) {
        let v = AP.v; if (!v || !AP.a) return;
        let L = odemeyenSatirlari(v), ay = v.ay, kulup = (window.YN && YN.Y && YN.Y.ad) || '', baslik = (kulup ? kulup + ' · ' : '') + 'Ödemeyenler · ' + ayAd(ay);
        if (!L.length) return apTost(ayAd(ay) + ' için ödemeyen yok.', 'info');
        let topBorc = L.reduce((t, x) => t + x.borc, 0);
        if (tur === 'csv') {
            let q = x => { x = String(x == null ? '' : x); return /[;"\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }, n = x => String(Math.round((+x || 0) * 100) / 100).replace('.', ',');
            let R = [[baslik], ['Hazırlanma', gunGoster(bugun())], ['Kişi', L.length], ['Toplam borç (TL)', n(topBorc)], [],
                ['Sporcu', 'Grup', 'Veli telefonu', 'Kaç aydır ödemedi', 'Ödenmeyen aylar', 'Borç (TL)', 'Son ödeme ayı', 'Son ödeme tarihi', 'Son ödenen tutar (TL)', 'Son ödeme notu', 'Bu ay ders günü', 'Not']];
            L.forEach(x => R.push([x.ad, x.grup, x.tel, x.kacAy, x.aylar, n(x.borc), x.so ? ayAd(x.so.ay) : 'Son 3 yılda yok', x.so ? gunGoster(x.so.gun) : '', x.so ? n(x.so.tutar) : '', x.so ? (x.so.paket ? 'Paket: ' : '') + x.so.not : '', x.ders, x.not]));
            let blob = new Blob(['﻿' + R.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'odemeyenler-' + ay + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
            return apTost('Excel dosyası indirildi: odemeyenler-' + ay + '.csv', 'success');
        }
        let w = window.open('', '_blank'); if (!w) return apTost('Açılır pencere engellendi.', 'warning');
        let sat = L.map((x, i) => `<tr><td>${i + 1}</td><td><b>${esc(x.ad)}</b><br><small>${esc(x.grup)}</small></td><td class="tel">${x.tel ? esc(x.tel) : '<small>yok</small>'}</td><td>${x.kacAy} ay<br><small>${esc(x.aylar)}</small></td><td class="r">${tl(x.borc)}</td><td>${x.so ? ayAd(x.so.ay) + '<br><small>' + gunGoster(x.so.gun) + '</small>' : '<small>Son 3 yılda yok</small>'}</td><td class="r">${x.so ? tl(x.so.tutar) + (x.so.paket ? '<br><small>paket</small>' : '') : '—'}</td><td>${esc(x.not || (x.so && x.so.not) || '')}</td></tr>`).join('');
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(baslik)}</title><style>body{font-family:system-ui,sans-serif;color:#111;margin:24px;font-size:12px}td.tel{font-weight:700;white-space:nowrap;font-size:13px}h1{font-size:18px;margin:0}p{color:#555;margin:4px 0 12px}table{width:100%;border-collapse:collapse}th{background:#0f172a;color:#fff;text-align:left;padding:5px 6px;font-size:11px}td{padding:5px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top}small{color:#666}.r{text-align:right;white-space:nowrap}tr{break-inside:avoid}</style></head><body>
            <h1>${esc(baslik)}</h1><p>${L.length} sporcu ödemedi · toplam borç <b>${tl(topBorc)}</b> · en uzun gecikme üstte · Hazırlanma ${gunGoster(bugun())}</p>
            <table><thead><tr><th>#</th><th>Sporcu</th><th>Veli telefonu</th><th>Kaç aydır</th><th class="r">Borç</th><th>Son ödeme</th><th class="r">Son ödenen</th><th>Not</th></tr></thead><tbody>${sat}</tbody></table>
            <script>setTimeout(function(){print()},300)<\/script></body></html>`);
        w.document.close();
    };
    window._apIc = Object.assign(window._apIc || {}, { odemeyenSatirlari: v => odemeyenSatirlari(v || AP.v) });
    // 📒 aylık muhasebe raporu (2026-10-30): NAKİT ESASI — o ay içinde eline geçen bütün aidat ödemeleri (hangi ayın aidatı olursa olsun)
    // + aidat dışı gelir − o ayın giderleri. Yazdır/PDF ya da Excel (CSV: Türkçe Excel için ; ayraç, virgüllü ondalık, BOM).
    window.apMuhasebe = function (tur) {
        let v = AP.v, g = AP.gider; if (!v || !g || g.ay !== v.ay || g.yukleniyor) return apTost('Giderler yükleniyor, birazdan tekrar dene.', 'warning');
        if (g.hata) return apTost('Giderler alınamadı; rapor eksik olur. Bağlantıyı kontrol et.', 'error');
        let ay = v.ay, ks = kasa(AP.tum || [], ay), artan = (x, y) => (odemeGunu(x.rec) || '').localeCompare(odemeGunu(y.rec) || '') || x.ad.localeCompare(y.ad, 'tr');
        let aidatL = ks.liste.filter(o => !o.gelir).sort(artan), digerL = ks.liste.filter(o => o.gelir).sort(artan), giderL = g.liste.slice().sort((x, y) => String(x.tarih).localeCompare(String(y.tarih)));
        let aT = aidatL.reduce((t, o) => t + (o.rec.tutar || 0), 0), dT = digerL.reduce((t, o) => t + (o.rec.tutar || 0), 0), gT = g.toplam, net = aT + dT - gT;
        let dk = {}, gk = {}; digerL.forEach(o => { dk[o.gelir.kategori] = (dk[o.gelir.kategori] || 0) + o.rec.tutar; }); giderL.forEach(x => { let c = x.kategori || 'Diğer'; gk[c] = (gk[c] || 0) + (+x.tutar || 0); });
        let kulup = (window.YN && YN.Y && YN.Y.ad) || '', baslik = (kulup ? kulup + ' · ' : '') + 'Muhasebe raporu · ' + ayAd(ay);
        if (tur === 'csv') {
            let q = x => { x = String(x == null ? '' : x); return /[;"\r\n]/.test(x) ? '"' + x.replace(/"/g, '""') + '"' : x; }, n = x => String(Math.round((+x || 0) * 100) / 100).replace('.', ',');
            let R = [[baslik], ['Hazırlanma', gunGoster(bugun())], [], ['ÖZET', 'Tutar (TL)'], ['Aidat tahsilatı', n(aT)]];
            Object.keys(dk).forEach(c => R.push(['Diğer gelir: ' + c, n(dk[c])]));
            R.push(['TOPLAM GELİR', n(aT + dT)]); Object.keys(gk).forEach(c => R.push(['Gider: ' + c, n(gk[c])])); R.push(['TOPLAM GİDER', n(gT)], ['NET', n(net)], []);
            R.push(['YÖNTEME GÖRE GELİR', 'Tutar (TL)'], ['Nakit', n(ks.yon.nakit)], ['IBAN', n(ks.yon.iban)], ['Kart', n(ks.yon.kart)], ['Belirtilmedi', n(ks.yon[''])], []);
            R.push(['TAHSİL EDENE GÖRE', 'Ödeme', 'Nakit', 'IBAN', 'Kart', 'Belirtilmedi', 'Toplam']); Object.keys(ks.kim).forEach(k => { let x = ks.kim[k]; R.push([k === '—' ? 'Bilinmiyor' : k, x.n, n(x.nakit), n(x.iban), n(x.kart), n(x['']), n(x.top)]); }); R.push([]);
            R.push(['AİDAT TAHSİLATLARI'], ['Tarih', 'Sporcu', 'Hangi ayın aidatı', 'Yöntem', 'Tahsil eden', 'Tutar (TL)', 'Not']);
            aidatL.forEach(o => R.push([gunGoster(odemeGunu(o.rec)), o.ad, ayAd(o.ay), yonAd(o.rec.yontem), o.rec.giren || '', n(o.rec.tutar), o.rec.notMetin || ''])); R.push([]);
            R.push(['DİĞER GELİRLER'], ['Tarih', 'Kalem', 'Sporcu', 'Yöntem', 'Giren', 'Tutar (TL)', 'Açıklama']);
            digerL.forEach(o => R.push([gunGoster(odemeGunu(o.rec)), o.gelir.kategori, o.gelir.sporcu || '', yonAd(o.gelir.yontem), o.gelir.giren || '', n(o.gelir.tutar), o.gelir.aciklama || ''])); R.push([]);
            R.push(['GİDERLER'], ['Tarih', 'Kategori', 'Açıklama', 'Giren', 'Tutar (TL)']);
            giderL.forEach(x => R.push([gunGoster(String(x.tarih || '').slice(0, 10)), x.kategori || '', x.aciklama || '', x.giren || '', n(x.tutar)]));
            let blob = new Blob(['﻿' + R.map(r => r.map(q).join(';')).join('\r\n')], { type: 'text/csv;charset=utf-8' }), a = document.createElement('a');
            a.href = URL.createObjectURL(blob); a.download = 'muhasebe-' + ay + '.csv'; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
            return apTost('Excel dosyası indirildi: muhasebe-' + ay + '.csv', 'success');
        }
        let w = window.open('', '_blank'); if (!w) return apTost('Açılır pencere engellendi.', 'warning');
        let satir = (et, t, k) => `<tr${k ? ' class="' + k + '"' : ''}><td>${esc(et)}</td><td class="r">${tl(t)}</td></tr>`;
        let tablo = (bas, L) => `<table><thead><tr>${bas.map((b, i) => `<th${i === bas.length - 1 || /Tutar/.test(b) ? ' class="r"' : ''}>${b}</th>`).join('')}</tr></thead><tbody>${L.length ? L.join('') : `<tr><td colspan="${bas.length}" style="color:#777">Kayıt yok</td></tr>`}</tbody></table>`;
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(baslik)}</title><style>body{font-family:system-ui,sans-serif;color:#111;margin:24px;font-size:12px}h1{font-size:18px;margin:0}h2{font-size:14px;margin:22px 0 6px;border-bottom:2px solid #0f172a;padding-bottom:3px}p{color:#555;margin:4px 0 12px}table{width:100%;border-collapse:collapse;margin-bottom:6px}th{background:#0f172a;color:#fff;text-align:left;padding:5px 6px;font-size:11px}td{padding:5px 6px;border-bottom:1px solid #e2e8f0;vertical-align:top}.r{text-align:right;white-space:nowrap}.t td{font-weight:800;border-top:2px solid #0f172a}.n td{font-weight:800;font-size:14px;background:#f1f5f9}.ozet{max-width:420px}@media print{h2{break-after:avoid}}</style></head><body>
            <h1>${esc(baslik)}</h1><p>Nakit esası: ${ayAd(ay)} içinde alınan ödemeler (hangi ayın aidatı olursa olsun) ve bu ayın giderleri · Hazırlanma ${gunGoster(bugun())}</p>
            <h2>Özet</h2><table class="ozet"><tbody>${satir('Aidat tahsilatı', aT)}${Object.keys(dk).map(c => satir('Diğer gelir: ' + c, dk[c])).join('')}${satir('Toplam gelir', aT + dT, 't')}${Object.keys(gk).sort((a, b) => gk[b] - gk[a]).map(c => satir('Gider: ' + c, gk[c])).join('')}${satir('Toplam gider', gT, 't')}<tr class="n"><td>NET</td><td class="r">${net < 0 ? '−' : ''}${tl(Math.abs(net))}</td></tr></tbody></table>
            <h2>Yönteme göre gelir</h2><table class="ozet"><tbody>${satir('Nakit', ks.yon.nakit)}${satir('IBAN / havale', ks.yon.iban)}${satir('Kart', ks.yon.kart)}${ks.yon[''] ? satir('Belirtilmedi', ks.yon['']) : ''}</tbody></table>
            <h2>Tahsil edene göre</h2>${tablo(['Kişi', 'Ödeme', 'Nakit', 'IBAN', 'Kart', 'Toplam'], Object.keys(ks.kim).map(k => { let x = ks.kim[k]; return `<tr><td>${esc(k === '—' ? 'Bilinmiyor (eski kayıt)' : k)}</td><td>${x.n}</td><td class="r">${tl(x.nakit)}</td><td class="r">${tl(x.iban)}</td><td class="r">${tl(x.kart)}</td><td class="r">${tl(x.top)}</td></tr>`; }))}
            <h2>Aidat tahsilatları (${aidatL.length})</h2>${tablo(['Tarih', 'Sporcu', 'Hangi ay', 'Yöntem', 'Tahsil eden', 'Not', 'Tutar'], aidatL.map(o => `<tr><td>${gunGoster(odemeGunu(o.rec))}</td><td>${esc(o.ad)}</td><td>${ayKisa(o.ay)} ${o.ay.slice(0, 4)}</td><td>${yonAd(o.rec.yontem)}</td><td>${esc(o.rec.giren || '')}</td><td>${esc(o.rec.notMetin || '')}</td><td class="r">${tl(o.rec.tutar)}</td></tr>`))}
            <h2>Diğer gelirler (${digerL.length})</h2>${tablo(['Tarih', 'Kalem', 'Sporcu', 'Yöntem', 'Açıklama', 'Tutar'], digerL.map(o => `<tr><td>${gunGoster(odemeGunu(o.rec))}</td><td>${esc(o.gelir.kategori)}</td><td>${esc(o.gelir.sporcu || '')}</td><td>${yonAd(o.gelir.yontem)}</td><td>${esc(o.gelir.aciklama || '')}</td><td class="r">${tl(o.gelir.tutar)}</td></tr>`))}
            <h2>Giderler (${giderL.length})</h2>${tablo(['Tarih', 'Kategori', 'Açıklama', 'Giren', 'Tutar'], giderL.map(x => `<tr><td>${gunGoster(String(x.tarih || '').slice(0, 10))}</td><td>${esc(x.kategori || '')}</td><td>${esc(x.aciklama || '')}</td><td>${esc(x.giren || '')}</td><td class="r">${tl(x.tutar)}</td></tr>`))}
            <script>setTimeout(function(){print()},300)<\/script></body></html>`);
        w.document.close();
    };
    // 📅 yıl sonu özeti (2026-10-30): her veliye o yıl ödediği aylar + toplam (tutarlar velinin kendi ödemeleri)
    window.apYilAra = function (q) { AP.yilAra = q; clearTimeout(AP.yz); AP.yz = setTimeout(function () { apKpiDetayCiz(); let e = document.getElementById('ap-yil-ara'); if (e) { e.focus(); try { e.setSelectionRange(q.length, q.length); } catch (x) {} } }, 160); };
    const yilVarsayilan = () => { let d = new Date(); return d.getMonth() === 0 ? d.getFullYear() - 1 : d.getFullYear(); };
    const yilSatirlar = x => x.l.map(o => ({ ay: AY_UZUN[+o.ay.slice(5, 7) - 1], tutar: o.rec.tutar, gun: gunGoster(odemeGunu(o.rec)), yon: o.rec.yontem ? yonAd(o.rec.yontem) : '' }));
    window.apYilGonder = function (i) {
        let x = (AP.yilListe || [])[i], tel = x && x.k && telNo(x.k.tel); if (!tel) return;
        let kulup = (window.YN && YN.Y && YN.Y.ad) || '', yil = AP.yilSecili;
        let metin = `*${kulup ? kulup + ' · ' : ''}${yil} aidat özeti*\nSporcu: ${x.ad}\n\n` + yilSatirlar(x).map(r => `✓ ${r.ay}: ${r.tutar ? tl(r.tutar) : 'paket'} (${r.gun}${r.yon ? ', ' + r.yon : ''})`).join('\n') + `\n\n*Toplam: ${x.l.length} ay · ${tl(x.top)}*\nBu yıl da bizimle olduğunuz için teşekkür ederiz 🙏`;
        window.open('https://api.whatsapp.com/send?phone=' + tel + '&text=' + encodeURIComponent(metin), '_blank');
    };
    window.apYilYazdir = function (i) {
        let L = i < 0 ? (AP.yilListe || []) : [(AP.yilListe || [])[i]].filter(Boolean); if (!L.length) return;
        let kulup = (window.YN && YN.Y && YN.Y.ad) || '', yil = AP.yilSecili, w = window.open('', '_blank'); if (!w) return apTost('Açılır pencere engellendi.', 'warning');
        let sayfa = x => `<section><h1>${esc(kulup ? kulup + ' · ' : '')}${yil} yılı aidat özeti</h1><p>Sporcu: <b>${esc(x.ad)}</b>${x.k && x.k.grupAd ? ' · ' + esc(x.k.grupAd) : ''}</p>
            <table><thead><tr><th>Ay</th><th>Ödeme günü</th><th>Yöntem</th><th class="r">Tutar</th></tr></thead><tbody>${yilSatirlar(x).map(r => `<tr><td>${r.ay}</td><td>${r.gun}</td><td>${r.yon || '—'}</td><td class="r">${r.tutar ? tl(r.tutar) : 'paket'}</td></tr>`).join('')}<tr class="t"><td>Toplam</td><td colspan="2">${x.l.length} ay</td><td class="r">${tl(x.top)}</td></tr></tbody></table>
            <p class="alt">Hazırlanma ${gunGoster(bugun())} · Bu yıl da bizimle olduğunuz için teşekkür ederiz.</p></section>`;
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${yil} aidat özeti</title><style>body{font-family:system-ui,sans-serif;color:#111;margin:24px;font-size:13px}section{break-after:page;max-width:620px}section:last-child{break-after:auto}h1{font-size:18px;margin:0 0 6px}p{margin:4px 0 12px}.alt{color:#555;font-size:12px;margin-top:14px}table{width:100%;border-collapse:collapse}th{background:#0f172a;color:#fff;text-align:left;padding:6px}td{padding:6px;border-bottom:1px solid #e2e8f0}.r{text-align:right}.t td{font-weight:800;border-top:2px solid #0f172a}</style></head><body>${L.map(sayfa).join('')}<script>setTimeout(function(){print()},300)<\/script></body></html>`);
        w.document.close();
    };

    // ---- özet kutusu detayı (2026-10-30, kullanıcı: "bu bölgeleri detaylandır, tıkladığım zaman o içerisinde girebileyim") ----
    const KPI_SINIR = 60;
    function grupDokum(L, deger) {
        let m = {}; L.forEach(s => { let g = s.k.grupAd || s.k.grup || '—'; (m[g] = m[g] || [0, 0]); m[g][0]++; m[g][1] += deger(s); });
        let G = Object.keys(m); if (G.length < 2) return '';
        return `<div class="ap-kd-grup">${G.sort((a, b) => m[b][1] - m[a][1]).map(g => `<span><b>${esc(g)}</b> ${m[g][0]} kişi · ${tl(m[g][1])}</span>`).join('')}</div>`;
    }
    window.apKpiAc = function (k, zorla) {
        AP.kpi = AP.kpi === k && !zorla ? null : k; if (AP.acikYer === 'kpi') AP.acik = null;
        apKpiDetayCiz();
        let e = document.getElementById('ap-kpi-detay'); if (AP.kpi && e) e.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    };
    window.apKpiDetayCiz = function () {
        let kap = document.getElementById('ap-kpi-detay'), v = AP.v; if (!kap || !v) return;
        document.querySelectorAll('#ap-kok .ap-kpi>button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === AP.kpi)));
        if (!AP.kpi) { kap.innerHTML = ''; kap.className = ''; return; }
        let k = AP.kpi === 'tahmin' && v.gecmisAy ? 'toplanan' : AP.kpi, ay = ayAd(v.ay), bas, ust = '', L, sat, bos;
        const sira = (x, y) => (y.gec - x.gec) || (y.olabilir - x.olabilir) || x.k.ad.localeCompare(y.k.ad, 'tr');
        const ihtimal = s => s.son3Uygun ? s.son3 / s.son3Uygun : 0.5;
        if (k === 'toplanan') {
            L = v.od.slice().sort((x, y) => (odemeGunu(y.rec) || '').localeCompare(odemeGunu(x.rec) || ''));
            bas = `Toplanan · ${ay}`; ust = `<p class="ap-kd-not">${v.od.length} ödeme, toplam <b>${tl(v.toplanan)}</b>. Yanlış girilen ödemeyi <b>✎ Düzelt</b> ile değiştir.</p>` + grupDokum(L, s => s.rec.tutar || 0);
            sat = OD_BAS + L.slice(0, KPI_SINIR).map(s => odSatirHTML(s, 'kpi')).join(''); bos = 'Bu ay henüz ödeme yok.';
        } else if (k === 'oran') {
            let G = {}; v.od.concat(v.bek).forEach(s => { let g = s.k.grupAd || s.k.grup || '—'; (G[g] = G[g] || { od: 0, bek: 0 }); G[g][s.d === 'odedi' ? 'od' : 'bek']++; });
            let tablo = Object.keys(G).sort((a, b) => a.localeCompare(b, 'tr')).map(g => { let x = G[g], p = Math.round(x.od / Math.max(1, x.od + x.bek) * 100); return `<div><span>${esc(g)}</span><span class="bar"><i style="width:${p}%;background:var(--ap-iyi)"></i></span><span class="sag ap-num">%${p} · ${x.od}/${x.od + x.bek}</span></div>`; }).join('');
            L = v.bek.slice().sort(sira);
            bas = `Tahsilat oranı · ${ay}`; ust = `<p class="ap-kd-not">${v.od.length} sporcu ödedi, ${v.bek.length} sporcu ödemedi${v.gecenOran != null ? ` · geçen ay bu tarihte %${v.gecenOran}` : ''}. Gruplara göre:</p><div class="ap-yas ap-kd-oran">${tablo}</div><p class="ap-kd-not" style="margin-top:12px">Oranı yükseltmek için ödemeyenler:</p>`;
            sat = SAT_BAS + L.slice(0, KPI_SINIR).map(s => satirHTML(s, 'kpi')).join(''); bos = 'Bu ay herkes ödedi.';
        } else if (k === 'bekleyen') {
            L = v.bek.slice().sort((x, y) => (!!y.alisilmadik - !!x.alisilmadik) || sira(x, y));
            bas = `Bu ay bekleyen · ${ay}`; ust = `<p class="ap-kd-not">${v.bek.length} sporcu, toplam <b>${tl(v.bekTL)}</b>. Para geldiyse <b>✓ Ödendi</b>'ye bas.${v.alisilmadik.length ? ` <b style="color:var(--ap-kotu)">⚠ ${v.alisilmadik.length} kişi</b> her zamanki ödeme gününü ${GECIKME_PAY} günden fazla geçti; onlar üstte.` : ''}</p>` + grupDokum(L, s => s.aylik);
            sat = SAT_BAS + L.slice(0, KPI_SINIR).map(s => satirHTML(s, 'kpi')).join(''); bos = 'Bu ay ödemeyen yok.';
        } else if (k === 'kacan') {
            L = v.geciken.slice().sort(sira);
            bas = `Kaçan (eski aylar) · ${ay} öncesi`; ust = `<p class="ap-kd-not">${v.kacanKisi} sporcunun önceki aylardan toplam <b>${tl(v.kacan)}</b> borcu var. <b>✓ Ödendi</b>'de "Eski borç da ödendi" kutusu işaretli gelir.</p>` + grupDokum(L, s => s.gecTL);
            sat = SAT_BAS + L.slice(0, KPI_SINIR).map(s => satirHTML(s, 'kpi', { ek: 'borç ayları: ' + s.gecAylar.slice().reverse().map(ayKisa).join(', ') })).join(''); bos = 'Eski aylardan borç yok.';
        } else if (k === 'kopan') {
            L = v.yok.slice().sort(sira);
            bas = `Ödemedi ve gelmedi · ${ay}`; ust = `<p class="ap-kd-not">Bu ay aidatı yok ve hiç derse gelmedi. Bırakmış olabilir: ara ya da yaz; bıraktıysa <b>Pasife al</b> (aidat listesinden çıkar, kayıtları silinmez).</p>`;
            sat = L.map(s => kopanSatirHTML(s)).join(''); bos = 'Böyle kimse yok.';
        } else if (k === 'kasa') {
            let ayMod = AP.kasaMod === 'ay', gun = AP.kasaGun || bugun(), kAy = AP.kasaAy || v.ay, ks = kasa(AP.tum || [], ayMod ? kAy : gun);
            L = ks.liste;
            bas = ayMod ? `Kasa · ${ayAd(kAy)}` : `Kasa · ${gunGoster(gun)}${gun === bugun() ? ' (bugün)' : ''}`;
            let mod = `<div class="ap-sekmeler" role="group" aria-label="Kasa dönemi"><button aria-pressed="${!ayMod}" onclick="AP.kasaMod='gun'; apKpiDetayCiz()">Gün</button><button aria-pressed="${ayMod}" onclick="AP.kasaMod='ay'; apKpiDetayCiz()">Ay · teslim listesi</button></div>`;
            let secici = ayMod ? `<div class="ap-filtre"><button class="ap-btn" onclick="apKasaAy(-1)" aria-label="Önceki ay">◀</button><b style="min-width:110px;text-align:center">${ayAd(kAy)}</b><button class="ap-btn" onclick="apKasaAy(1)" aria-label="Sonraki ay" ${kAy >= buAy() ? 'disabled' : ''}>▶</button></div>`
                : `<div class="ap-filtre"><button class="ap-btn" onclick="apKasaGun(-1)" aria-label="Önceki gün">◀</button><input type="date" value="${gun}" max="${bugun()}" onchange="AP.kasaGun=this.value||null; apKpiDetayCiz()" aria-label="Gün"><button class="ap-btn" onclick="apKasaGun(1)" aria-label="Sonraki gün" ${gun >= bugun() ? 'disabled' : ''}>▶</button>${gun !== bugun() ? `<button class="ap-btn" onclick="AP.kasaGun=null; apKpiDetayCiz()">Bugün</button>` : ''}</div>`;
            let yk = (y, et, alt) => `<div><small>${et}</small><b class="ap-num">${tl(ks.yon[y])}</b><span>${alt}</span></div>`;
            let yonKutu = `<div class="ap-kasa-yon">${yk('nakit', '💵 Nakit', 'çekmecede olmalı')}${yk('iban', '🏦 IBAN', 'bankaya gelen')}${yk('kart', '💳 Kart', 'POS / kart')}${ks.yon[''] ? yk('', '❔ Belirtilmedi', 'yöntem seçilmemiş') : ''}</div>`;
            let kimler = Object.keys(ks.kim).sort((a, b) => ks.kim[b].top - ks.kim[a].top);
            let kimTablo = kimler.length ? `<h4>🤝 Kim tahsil etti</h4><div class="ap-tablo-kap"><table class="ap-tablo"><thead><tr><th>Kişi</th><th class="sag">Ödeme</th><th class="sag">Nakit</th><th class="sag">IBAN</th><th class="sag">Kart</th><th class="sag">Belirsiz</th><th class="sag">Toplam</th></tr></thead><tbody>${kimler.map(g => { let x = ks.kim[g]; return `<tr><td>${g === '—' ? '<span style="color:var(--ap-soluk)">Bilinmiyor (eski kayıt)</span>' : esc(g)}</td><td class="sag ap-num">${x.n}</td><td class="sag ap-num"><b>${tl(x.nakit)}</b></td><td class="sag ap-num">${tl(x.iban)}</td><td class="sag ap-num">${tl(x.kart)}</td><td class="sag ap-num">${x[''] ? tl(x['']) : '—'}</td><td class="sag ap-num">${tl(x.top)}</td></tr>`; }).join('')}</tbody></table></div><p class="ap-kd-not" style="margin-top:6px"><b>Nakit</b> sütunu = o kişinin kasaya teslim etmesi gereken para.</p>` : '';
            ust = mod + secici + `<p class="ap-kd-not">${L.length} ödeme, toplam <b style="color:var(--ap-iyi);font-size:17px">${tl(ks.toplam)}</b>. Ödeme günü bu ${ayMod ? 'ay' : 'gün'} olan bütün kayıtlar (hangi ayın aidatı olursa olsun; peşinler ve aidat dışı gelirler dahil).</p>` + (L.length ? yonKutu + kimTablo + '<h4>Ödemeler</h4>' : '');
            sat = `<div class="ap-sat od bas"><span>Sporcu</span><span>Hangi ay</span><span class="sag">Tutar</span><span>Not</span><span></span></div>` + L.slice(0, KPI_SINIR).map(o => `<div class="ap-sat od"><div class="ad"><b>${esc(o.ad)}</b><small>${yonAd(o.rec.yontem)}${o.rec.giren ? ' · ' + esc(o.rec.giren) : ''}</small></div><span class="tar">${o.gelir ? 'Diğer gelir' : ayKisa(o.ay) + ' ' + o.ay.slice(0, 4)}${ayMod ? ' · ' + gunGoster(odemeGunu(o.rec)).slice(0, 5) : ''}</span><span class="tut sag ap-num">${o.rec.tutar ? tl(o.rec.tutar) : 'paket'}</span><span class="not">${esc(o.rec.notMetin || '—')}</span><span></span></div>`).join('');
            bos = ayMod ? 'Bu ay girilmiş ödeme yok.' : 'Bu gün girilmiş ödeme yok.';
        } else if (k === 'sezon') {
            let sz = sezon(AP.tum || [], v.ay), sat12 = [];
            for (let i = 11; i >= 0; i--) { let m = ayEkle(v.ay, -i), b = sz.say(m), g = sz.say(ayEkle(m, -12)); sat12.push({ m, b, g }); }
            L = sat12;
            bas = `Geçen yılla kıyas · ${ay}`;
            ust = `<p class="ap-kd-not">Her ay kaç farklı sporcunun o ayın aidatını ödediği (ayrılanlar dahil) ve toplanan tutar. Yeşil: geçen yıldan fazla.</p>`;
            sat = `<div class="ap-tablo-kap"><table class="ap-tablo"><thead><tr><th>Ay</th><th class="sag">Bu yıl</th><th class="sag">Geçen yıl</th><th class="sag">Fark</th><th class="sag">Bu yıl ₺</th><th class="sag">Geçen yıl ₺</th></tr></thead><tbody>${sat12.slice().reverse().map(x => { let f = x.b.n - x.g.n; return `<tr${x.m === v.ay ? ' class="on"' : ''}><td>${ayKisa(x.m)} ${x.m.slice(0, 4)}</td><td class="sag ap-num">${x.b.n}</td><td class="sag ap-num">${x.g.n || '—'}</td><td class="sag ap-num" style="color:${!x.g.n ? 'var(--ap-soluk)' : f >= 0 ? 'var(--ap-iyi)' : 'var(--ap-kotu)'}">${x.g.n ? (f > 0 ? '+' : '') + f : '—'}</td><td class="sag ap-num">${tl(x.b.t)}</td><td class="sag ap-num">${x.g.t ? tl(x.g.t) : '—'}</td></tr>`; }).join('')}</tbody></table></div>`;
            bos = '';
        } else if (k === 'net') {
            let g = AP.gider && AP.gider.ay === v.ay ? AP.gider : null, hazir = g && !g.yukleniyor && !g.hata;
            L = hazir ? g.liste.slice().sort((x, y) => String(y.tarih).localeCompare(String(x.tarih))) : [];
            let kat = {}; L.forEach(x => { kat[x.kategori || 'Diğer'] = (kat[x.kategori || 'Diğer'] || 0) + (+x.tutar || 0); });
            let km = Math.max(1, ...Object.values(kat)), dg = gelirAy(v.ay), dgT = dg.reduce((t, x) => t + (+x.tutar || 0), 0), net = v.toplanan + dgT - (hazir ? g.toplam : 0);
            bas = `Net · ${ay}`;
            let dugme = `<div class="ap-filtre">${AP.a.giderGit ? `<button class="ap-btn ana" onclick="AP.a.giderGit()">➕ Gider ekle</button>` : ''}${AP.a.gelirEkle ? `<button class="ap-btn" onclick="AP.gelirForm=!AP.gelirForm; apKpiDetayCiz()" aria-expanded="${!!AP.gelirForm}">➕ Diğer gelir (kayıt, forma, ekipman)</button>` : ''}<button class="ap-btn" onclick="apMuhasebe('pdf')">📒 Muhasebe raporu (PDF)</button><button class="ap-btn" onclick="apMuhasebe('csv')">⬇ Excel</button></div>`;
            let dgListe = dg.length ? `<h4>Diğer gelirler · ${tl(dgT)}</h4><div class="ap-satirlar">${dg.slice().sort((x, y) => String(y.tarih).localeCompare(String(x.tarih))).map(x => `<div class="ap-sat od"><div class="ad"><b>${esc(x.kategori)}</b><small>${x.sporcu ? esc(x.sporcu) + ' · ' : ''}${yonAd(x.yontem)}${x.giren ? ' · ' + esc(x.giren) : ''}</small></div><span class="tar ap-num">${gunGoster(String(x.tarih || '').slice(0, 10))}</span><span class="tut sag ap-num">${tl(x.tutar)}</span><span class="not">${esc(x.aciklama || '—')}</span><span class="isl">${AP.a.gelirSil ? `<button class="ap-btn ap-sil" onclick="apGelirSil('${esc(x.id)}')" aria-label="${esc(x.kategori)} gelirini sil">Sil</button>` : ''}</span></div>`).join('')}</div>` : '';
            ust = !g || g.yukleniyor ? `<p class="ap-kd-not">Giderler yükleniyor…</p>` : g.hata ? `<p class="ap-kd-not">Giderler alınamadı; bağlantıyı kontrol et.</p>`
                : `<p class="ap-kd-not">Aidat geliri <b style="color:var(--ap-iyi)">${tl(v.toplanan)}</b>${dgT ? ` + diğer gelir <b style="color:var(--ap-iyi)">${tl(dgT)}</b>` : ''} − gider <b style="color:var(--ap-kotu)">${tl(g.toplam)}</b> = <b>${net < 0 ? '−' : ''}${tl(Math.abs(net))}</b></p>${Object.keys(kat).length ? `<div class="ap-yas ap-kd-oran" style="margin-bottom:12px">${Object.keys(kat).sort((a, b) => kat[b] - kat[a]).map(c => `<div><span>${esc(c)}</span><span class="bar"><i style="width:${kat[c] / km * 100}%;background:var(--ap-kotu)"></i></span><span class="sag ap-num">${tl(kat[c])}</span></div>`).join('')}</div>` : ''}${dugme}${AP.gelirForm ? gelirFormHTML() : ''}${dgListe}<h4>Giderler</h4>`;
            sat = `<div class="ap-sat od bas"><span>Gider</span><span>Tarih</span><span class="sag">Tutar</span><span>Açıklama</span><span></span></div>` + L.map(x => `<div class="ap-sat od"><div class="ad"><b>${esc(x.kategori || 'Diğer')}</b></div><span class="tar ap-num">${gunGoster(String(x.tarih || '').slice(0, 10))}</span><span class="tut sag ap-num">${tl(x.tutar)}</span><span class="not">${esc(x.aciklama || '—')}</span><span></span></div>`).join('');
            bos = hazir ? 'Bu ay gider girilmemiş.' : '';
        } else if (k === 'gelmiyor') {
            L = v.gelmiyor;
            bas = `Ödüyor ama gelmiyor · ${ay}`;
            ust = `<p class="ap-kd-not">Aidatını ödüyor ama son ${GELMIYOR_GUN} günden fazladır derse gelmedi. Ödeyip gelmeyen aile çoğu zaman bir sonraki ay bırakır; bir telefon ya da "özledik" mesajı çoğu zaman geri getirir.</p>`;
            sat = L.map(gelmiyorSatirHTML).join(''); bos = 'Böyle kimse yok.';
        } else if (k === 'yil') {
            let yil = AP.yil || yilVarsayilan(), m = {}, kim = {};
            AP.a.kisiler().forEach(x => { kim[x.ad] = x; });
            (AP.tum || []).forEach(o => { if (o.ay.slice(0, 4) === String(yil)) (m[o.ad] = m[o.ad] || []).push(o); });
            let yq = katla((AP.yilAra || '').trim());
            L = AP.yilListe = Object.keys(m).filter(ad => !yq || katla(ad).includes(yq)).sort((a, b) => a.localeCompare(b, 'tr')).map(ad => ({ ad, k: kim[ad] || null, l: m[ad].sort((x, y) => x.ay.localeCompare(y.ay)), top: m[ad].reduce((t, o) => t + (o.rec.tutar || 0), 0) }));
            AP.yilSecili = yil;
            bas = `Yıl sonu özeti · ${yil}`;
            ust = `<div class="ap-filtre"><button class="ap-btn" onclick="AP.yil=${yil - 1}; apKpiDetayCiz()" aria-label="Önceki yıl">◀ ${yil - 1}</button><b>${yil}</b><button class="ap-btn" onclick="AP.yil=${yil + 1}; apKpiDetayCiz()" aria-label="Sonraki yıl" ${yil >= new Date().getFullYear() ? 'disabled' : ''}>${yil + 1} ▶</button>${L.length ? `<button class="ap-btn" onclick="apYilYazdir(-1)">🖨 ${yq ? 'Bulunanları' : 'Hepsini'} yazdır (her veliye bir sayfa)</button>` : ''}</div>
                <div class="ap-filtre"><input type="search" id="ap-yil-ara" placeholder="Sporcu ara…" value="${esc(AP.yilAra || '')}" oninput="apYilAra(this.value)" aria-label="Yıl özetinde sporcu ara" autocomplete="off"></div>
                <p class="ap-kd-not">${L.length} sporcunun ${yil} yılında ödediği aylar ve toplamı (ayrılanlar dahil), toplam <b>${tl(L.reduce((t, x) => t + x.top, 0))}</b>. <b>💬 Gönder</b> özeti veliye WhatsApp'ta hazır açar; <b>🖨</b> yazdırır ya da PDF yapar.</p>`;
            sat = `<div class="ap-sat od bas"><span>Sporcu</span><span>Ay</span><span class="sag">Toplam</span><span>Ödenen aylar</span><span></span></div>` + L.slice(0, KPI_SINIR).map((x, i) => `<div class="ap-sat od"><div class="ad"><b>${esc(x.ad)}</b><small>${x.k ? esc(x.k.grupAd || '') : 'ayrıldı / pasif'}</small></div><span class="tar ap-num">${x.l.length} ay</span><span class="tut sag ap-num">${tl(x.top)}</span><span class="not">${x.l.map(o => ayKisa(o.ay)).join(', ')}</span><span class="isl">${x.k && telNo(x.k.tel) ? `<button class="ap-btn" onclick="apYilGonder(${i})" aria-label="${esc(x.ad)} velisine gönder">💬 Gönder</button>` : ''}<button class="ap-btn" onclick="apYilYazdir(${i})" aria-label="${esc(x.ad)} özetini yazdır">🖨</button></span></div>`).join('');
            bos = yq ? 'Bu isimde ödeme kaydı yok.' : yil + ' yılında ödeme kaydı yok.';
        } else {
            L = v.bek.slice().sort((x, y) => ihtimal(y) - ihtimal(x) || x.k.ad.localeCompare(y.k.ad, 'tr'));
            let bekBek = Math.max(0, v.tahmin - v.toplanan);
            bas = `Ay sonu tahmini · ${ay}`; ust = `<p class="ap-kd-not">Toplanan ${tl(v.toplanan)} + ödemeyenlerden beklenen ${tl(bekBek)} = <b>${tl(Math.round(v.tahmin / 50) * 50)}</b>. Her sporcunun son 3 aydaki ödeme alışkanlığına göre, en olası ödeyenler üstte.</p>`;
            sat = SAT_BAS + L.slice(0, KPI_SINIR).map(s => satirHTML(s, 'kpi', { ek: `ödeme ihtimali %${Math.round(ihtimal(s) * 100)}` })).join(''); bos = 'Bekleyen ödeme yok.';
        }
        kap.className = 'ap-panel ap-kd';
        kap.innerHTML = `<h3>${bas}<button class="ap-btn" onclick="apKpiAc(null)">✕ Kapat</button></h3>${ust}
            <div class="ap-satirlar">${L.length ? sat : `<div class="ap-bos">${bos}</div>`}</div>${L.length > KPI_SINIR && ['toplanan', 'oran', 'bekleyen', 'kacan', 'tahmin', 'kasa', 'yil'].includes(k) ? `<div class="ap-alt"><span>İlk ${KPI_SINIR} / ${L.length} gösteriliyor · ${k === 'yil' ? 'isimle ara' : k === 'kasa' ? 'tamamı muhasebe raporunda' : 'gerisi yukarıdaki listede'}</span></div>` : ''}`;
    };

    window.apTabloCiz = function () {
        let kap = document.getElementById('ap-tablo'), v = AP.v; if (!kap || !v) return;
        let L = liste(v), sayfaSay = Math.max(1, Math.ceil(L.length / SAYFA)); if (AP.sayfa >= sayfaSay) AP.sayfa = sayfaSay - 1;
        let parca = L.slice(AP.sayfa * SAYFA, AP.sayfa * SAYFA + SAYFA);
        let aramaVar = !!AP.arama.trim();
        let sek = (k, et, n) => `<button aria-pressed="${!aramaVar && AP.liste === k}" onclick="AP.liste='${k}'; AP.arama=''; AP.sayfa=0; AP.acik=null; apTabloCiz()">${et}<b>${n}</b></button>`;
        let odediMi = !aramaVar && AP.liste === 'odedi', muafMi = !aramaVar && AP.liste === 'muaf';
        let secSay = Object.keys(AP.sec).filter(id => AP.sec[id]).length;
        let satir = odediMi ? OD_BAS + parca.map(s => odSatirHTML(s, 'tablo')).join('') : SAT_BAS + parca.map(s => satirHTML(s, 'tablo', { muaf: muafMi, sec: true })).join('');
        kap.innerHTML = `<h3 class="ap-gir-bas">💳 Aidat gir <span>${ayAd(v.ay)}</span></h3>
            <input type="search" id="ap-ara" class="ap-gir-ara" placeholder="Çocuğun adını yaz…" value="${esc(AP.arama)}" oninput="apAra(this.value)" onkeydown="apAraTus(event)" aria-label="Sporcu ara" autocomplete="off">
            <p class="ap-gir-ipucu">${aramaVar ? `<b>${L.length}</b> sonuç · bütün sporcularda arandı. <button class="ap-link" onclick="apAra(''); setTimeout(function(){let e=document.getElementById('ap-ara'); if(e) e.focus();},200)">Aramayı temizle</button>` : `İsmi yaz → yeşil <b>✓ Ödendi</b>'ye bas → tutarı kontrol et → <b>Kaydet</b>. Ya da aşağıdaki listeden seç.`}</p>
            ${AP.a.sade ? `<div class="ap-sekmeler${aramaVar ? ' sonuk' : ''}" role="group" aria-label="Liste">${sek('bekleyen', 'Ödemeyenler', v.bek.length)}${v.olabilir.length ? sek('olabilir', 'Ödemiş olabilir', v.olabilir.length) : ''}${sek('odedi', 'Ödeyenler', v.od.length)}${(v.yeniEk || []).length ? sek('yeniek', '🆕 Yeni eklenenler' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-05') : ''), v.yeniEk.length) : ''}<details class="ap-sek-diger"${AP.liste === 'geciken' || AP.liste === 'muaf' ? ' open' : ''}><summary>Diğer ▾</summary>${sek('geciken', 'Eski borçlu', v.geciken.length)}${sek('muaf', 'Muaf / takipsiz', v.muaf.length + v.dondu.length + v.takipsiz.length + v.yeni.length)}</details></div>` : `<div class="ap-sekmeler${aramaVar ? ' sonuk' : ''}" role="group" aria-label="Liste">${sek('bekleyen', 'Ödemeyenler', v.bek.length)}${sek('olabilir', 'Ödemiş olabilir', v.olabilir.length)}${sek('geciken', 'Eski borçlu', v.geciken.length)}${sek('odedi', 'Ödeyenler', v.od.length)}${(v.yeniEk || []).length ? sek('yeniek', '🆕 Yeni eklenenler' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-05') : ''), v.yeniEk.length) : ''}${sek('muaf', 'Muaf / takipsiz', v.muaf.length + v.dondu.length + v.takipsiz.length + v.yeni.length)}</div>`}
            ${odediMi || muafMi || aramaVar || (AP.a.sade && !AP.toplu) ? '' : `<div class="ap-filtre"><label><input type="checkbox" onchange="apHepsiniSec(this.checked)" ${parca.length && parca.every(s => AP.sec[s.k.id]) ? 'checked' : ''}> Sayfadakileri seç</label><button class="ap-btn" id="ap-toplu" onclick="apToplu()" ${secSay ? '' : 'disabled'}>✓ Seçilenler ödendi${secSay ? ' (' + secSay + ')' : ''}</button></div>`}
            ${!aramaVar && !AP.a.sade && AP.liste === 'bekleyen' && v.bek.length ? `<div class="ap-filtre" id="ap-odemeyen-indir"><span style="font-weight:800">Ödemeyenler listesini indir ${typeof yeniRozet === 'function' ? yeniRozet('2026-12-19') : ''} <small style="font-weight:600;opacity:.75">(son ödeme tarihi + tutarı, kaç aydır, borç)</small></span><button class="ap-btn ana" onclick="apOdemeyenIndir('csv')">⬇ Excel</button><button class="ap-btn" onclick="apOdemeyenIndir('pdf')">🖨 PDF / yazdır</button></div>` : ''}
            <div class="ap-satirlar">${parca.length ? satir : `<div class="ap-bos">${aramaVar ? 'Bu isimde sporcu yok. Pasif ya da dondurulmuş olabilir: ana menüdeki sporcu listesinden kontrol et.' : AP.liste === 'bekleyen' ? 'Bu ay ödemeyen yok.' : 'Bu listede kimse yok.'}</div>`}</div>
            <div class="ap-alt"><span>${L.length ? (AP.sayfa * SAYFA + 1) + '–' + Math.min(L.length, AP.sayfa * SAYFA + SAYFA) + ' / ' + L.length : ''}</span>${sayfaSay > 1 ? `<span style="display:flex;gap:6px;align-items:center"><button class="ap-btn" onclick="AP.sayfa--; AP.acik=null; apTabloCiz()" ${AP.sayfa ? '' : 'disabled'}>‹ Önceki</button><span class="ap-num">${AP.sayfa + 1} / ${sayfaSay}</span><button class="ap-btn" onclick="AP.sayfa++; AP.acik=null; apTabloCiz()" ${AP.sayfa < sayfaSay - 1 ? '' : 'disabled'}>Sonraki ›</button></span>` : ''}</div>`;
    };
    window.apAra = function (q) { AP.arama = q; AP.sayfa = 0; clearTimeout(AP.z); AP.z = setTimeout(function () { let e = document.getElementById('ap-ara'), p = e ? e.selectionStart : 0; apTabloCiz(); let n = document.getElementById('ap-ara'); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (x) {} } }, 160); };
    // Enter: tek ödenebilir sonuç varsa formu doğrudan aç
    window.apAraTus = function (e) {
        if (e.key === 'Escape') { e.target.value = ''; apAra(''); return; }
        if (e.key !== 'Enter' || !AP.v) return;
        clearTimeout(AP.z); AP.arama = e.target.value; AP.sayfa = 0;
        let L = liste(AP.v).filter(s => borclu(s) || (s.d === 'odedi' && s.gec > 0));
        if (L.length === 1) apFormAc(L[0].k.id); else apTabloCiz();
    };
    window.apSecimYaz = function () { let n = Object.keys(AP.sec).filter(id => AP.sec[id]).length, b = document.getElementById('ap-toplu'); if (b) { b.disabled = !n; b.textContent = '✓ Seçilenler ödendi' + (n ? ' (' + n + ')' : ''); } };
    window.apHepsiniSec = function (on) { let L = liste(AP.v).slice(AP.sayfa * SAYFA, AP.sayfa * SAYFA + SAYFA); L.forEach(s => { if (borclu(s) || (s.d === 'odedi' && s.gec > 0)) AP.sec[s.k.id] = on; }); apTabloCiz(); };
    const bul = id => AP.v && AP.v.satirlar.find(s => s.k.id === id);
    function apFormHTML(s) {
        let vaz = `<button class="ap-btn" onclick="AP.acik=null; apListeCiz()">Vazgeç</button>`;
        if (AP.acikMod === 'duzelt' && s.rec && s.rec.odendi) return `<div class="ap-form" role="group" aria-label="${esc(s.k.ad)} ödemeyi düzelt">
            <label>Ödeme günü<input type="date" id="ap-f-gun" value="${odemeGunu(s.rec) || bugun()}" max="${bugun()}"></label>
            <label>${ayKisa(AP.ay)} tutarı<input type="number" id="ap-f-tutar" value="${s.rec.tutar || ''}" inputmode="numeric" style="width:110px"></label>
            ${yontemHTML(s.rec.yontem || '')}
            <label class="genis">İç not <small style="font-weight:400;opacity:.75">(yalnız yönetim görür)</small><input type="text" id="ap-f-not" value="${esc(s.rec.notMetin || '')}" placeholder="ör. dekont alındı" maxlength="200"></label>
            <label class="genis">💬 Veliye not${typeof yeniRozet === 'function' ? yeniRozet() : ''} <small style="font-weight:400;opacity:.75">(veli ödeme ekranında görür)</small><input type="text" id="ap-f-veli" value="${esc(s.rec.veliNot || '')}" placeholder="ör. Kasım ve Aralık için teşekkürler" maxlength="300"></label>
            ${s.rec.giren ? `<span class="ap-pesin">Tahsil eden: <b style="color:var(--ap-yazi);font-size:13px">${esc(s.rec.giren)}</b></span>` : ''}
            <button class="ap-btn ana" onclick="apFormKaydet('${esc(s.k.id)}')">Kaydet</button>${vaz}</div>`;
        let eskiAylar = s.gecAylar.slice().reverse(), buAyBorc = borclu(s), eskiIsaret = !buAyBorc || (AP.acikYer === 'kpi' && AP.kpi === 'kacan');
        return `<div class="ap-form" role="group" aria-label="${esc(s.k.ad)} ödeme">
            <label>Ödeme günü<input type="date" id="ap-f-gun" value="${bugun()}" max="${bugun()}"></label>
            ${buAyBorc ? `<label>Kaç ay?<select id="ap-f-sure" onchange="apPesinYaz()"><option value="1">1 ay (${ayKisa(AP.ay)})</option><option value="3">3 ay peşin</option><option value="6">6 ay peşin</option><option value="12">12 ay (yıllık)</option></select></label>
            <label>Aylık tutar<input type="number" id="ap-f-tutar" value="${s.aylik || ''}" inputmode="numeric" style="width:110px" oninput="apPesinYaz()"></label>
            <label id="ap-f-ind-l" hidden>İndirim %<input type="number" id="ap-f-ind" value="0" min="0" max="90" inputmode="numeric" style="width:80px" oninput="apPesinYaz()"></label>` : ''}
            ${yontemHTML(AP.sonYontem)}
            <label class="genis">İç not <small style="font-weight:400;opacity:.75">(yalnız yönetim görür)</small><input type="text" id="ap-f-not" placeholder="ör. dekont alındı" maxlength="200"></label>
            <label class="genis">💬 Veliye not${typeof yeniRozet === 'function' ? yeniRozet() : ''} <small style="font-weight:400;opacity:.75">(veli ödeme ekranında görür)</small><input type="text" id="ap-f-veli" placeholder="ör. Teşekkürler, Kasım ödemesi alındı" maxlength="300"></label>
            ${buAyBorc ? `<div class="ap-pesin" id="ap-f-pesin" hidden></div>` : ''}
            ${eskiAylar.length ? `<label class="yan"><input type="checkbox" id="ap-f-eski" ${eskiIsaret ? 'checked' : ''}> Eski borç da ödendi: ${eskiAylar.map(ayKisa).join(', ')} (${tl(s.gecTL)})</label>` : ''}
            <button class="ap-btn ana" onclick="apFormKaydet('${esc(s.k.id)}')">Kaydet</button>${vaz}</div>`;
    }
    // peşin ödeme (2026-10-30): formdaki "Kaç ay?" + indirim → her aya düşen tutar
    function pesinHesap() {
        let se = document.getElementById('ap-f-sure'); if (!se) return null;
        let sure = +se.value || 1, ay = parseInt((document.getElementById('ap-f-tutar') || {}).value, 10) || 0, ind = Math.min(90, Math.max(0, parseInt((document.getElementById('ap-f-ind') || {}).value, 10) || 0));
        if (sure === 1) ind = 0;
        let aylik = Math.round(ay * (100 - ind) / 100);
        return { sure, ind, aylik, toplam: aylik * sure, normal: ay * sure };
    }
    function pesinAylar(s, n) { let l = [], m = AP.ay; while (l.length < n && l.length < 24) { let r = AP.a.kayit(s.k.ad, m); if (!(r && r.odendi)) l.push(m); m = ayEkle(m, 1); } return l; }
    window.apPesinYaz = function () {
        let p = pesinHesap(), kut = document.getElementById('ap-f-pesin'), il = document.getElementById('ap-f-ind-l'); if (!p || !kut) return;
        kut.hidden = il.hidden = p.sure === 1;
        if (p.sure === 1) return;
        let s = bul(AP.acik), aylar = s ? pesinAylar(s, p.sure) : [];
        kut.innerHTML = `Toplam alınacak: <b>${tl(p.toplam)}</b>${p.ind ? ` <s>${tl(p.normal)}</s> · ${tl(p.normal - p.toplam)} indirim` : ''} · ${aylar.length} ay: ${aylar.map(ayKisa).join(', ')} (her aya ${tl(p.aylik)} yazılır)`;
    };
    window.apFormAc = function (id, yer, mod) { AP.acik = id; AP.acikYer = yer || 'tablo'; AP.acikMod = mod || ''; apListeCiz(); setTimeout(function () { let e = document.getElementById(mod === 'duzelt' ? 'ap-f-tutar' : 'ap-f-not'); if (e) e.focus(); }, 30); };
    window.apFormKaydet = async function (id) {
        let s = bul(id); if (!s) return;
        let gun = (document.getElementById('ap-f-gun') || {}).value || bugun(), notMetin = ((document.getElementById('ap-f-not') || {}).value || '').trim() || null, veliNot = ((document.getElementById('ap-f-veli') || {}).value || '').trim();
        if (gun > bugun()) return apTost('Ödeme günü gelecekte olamaz.', 'error');
        let tEl = document.getElementById('ap-f-tutar'), tutar = tEl ? (parseInt(tEl.value, 10) || 0) : 0, eski = (document.getElementById('ap-f-eski') || {}).checked;
        let yontem = ((AP.el && AP.el.querySelector('input[name="ap-f-yon"]:checked')) || {}).value || null;
        if (yontem) { AP.sonYontem = yontem; try { localStorage.setItem('ap_son_yontem', yontem); } catch (e) {} }
        if (AP.acikMod === 'duzelt' && s.d === 'odedi') {
            if (!tutar) return apTost('Tutarı yaz.', 'warning');
            return apKaydet([{ kisi: s.k, ay: AP.ay, tutar, odemeTarihi: gun, notMetin, yontem, veliNot }], s.k.ad + ' · ' + ayAd(AP.ay) + ' ödemesi düzeltildi');
        }
        let isler = [];
        let p = pesinHesap();
        if (borclu(s) && p && p.sure > 1) {
            // peşin: seçilen aydan başlayıp N ay; zaten ödenmiş aylar atlanır, her aya indirimli aylık tutar yazılır
            if (!tutar) return apTost('Tutarı yaz.', 'warning');
            let aylar = pesinAylar(s, p.sure), pn = `Peşin ${p.sure} ay (${ayKisa(aylar[0])}–${ayKisa(aylar[aylar.length - 1])})${p.ind ? ' · %' + p.ind + ' indirim' : ''}`;
            aylar.forEach(m => isler.push({ kisi: s.k, ay: m, tutar: p.aylik, odemeTarihi: gun, notMetin: pn + (notMetin ? ' · ' + notMetin : '') }));
        } else if (borclu(s)) { if (!tutar) return apTost('Tutarı yaz.', 'warning'); isler.push({ kisi: s.k, ay: AP.ay, tutar, odemeTarihi: gun, notMetin }); }
        if (eski) s.gecAylar.forEach(m => isler.push({ kisi: s.k, ay: m, tutar: s.ayT(m), odemeTarihi: gun, notMetin: notMetin || ('Geç ödeme · ' + gunGoster(gun)) }));
        if (!isler.length) return apTost('Kaydedilecek ay seçilmedi.', 'warning');
        isler.forEach((x, i) => { x.yontem = yontem; if (i === 0 && veliNot) x.veliNot = veliNot; }); // 💬 veliye not ilk aya (peşinde tekrarlanmasın)
        await apKaydet(isler, s.k.ad + ' · ' + isler.length + ' ay ödendi olarak kaydedildi');
    };
    window.apToplu = async function () {
        let L = AP.v.satirlar.filter(s => AP.sec[s.k.id] && (borclu(s) || (s.d === 'odedi' && s.gec > 0))); if (!L.length) return;
        let isler = [], gun = bugun();
        L.forEach(s => { if (borclu(s)) isler.push({ kisi: s.k, ay: AP.ay, tutar: s.aylik, odemeTarihi: gun, notMetin: null }); });
        let eskiSay = L.filter(s => s.gec > 0).length, eskiDahil = false;
        if (eskiSay) eskiDahil = confirm(L.length + ' sporcu bu ay için ödendi işaretlenecek.\n\n' + eskiSay + ' kişinin eski aylardan da borcu var. Eski borçlar da ödendi sayılsın mı?\n\nTamam = eski borçlar da · İptal = yalnız ' + ayAd(AP.ay));
        else if (!confirm(L.length + ' sporcu ' + ayAd(AP.ay) + ' için ödendi işaretlensin mi? (tutar: her birinin aylık tutarı, ödeme günü bugün)')) return;
        if (eskiDahil) L.forEach(s => s.gecAylar.forEach(m => isler.push({ kisi: s.k, ay: m, tutar: s.ayT(m), odemeTarihi: gun, notMetin: 'Geç ödeme · ' + gunGoster(gun) })));
        if (!isler.length) return apTost('Kaydedilecek ödeme yok.', 'warning');
        await apKaydet(isler, isler.length + ' ödeme kaydedildi');
    };
    async function apKaydet(isler, mesaj) {
        let b = AP.el && AP.el.querySelectorAll('.ap-form .ap-btn, #ap-toplu'); if (b) b.forEach(x => x.disabled = true);
        try { await AP.a.kaydet(isler); AP.sec = {}; AP.acik = null; apTost('✓ ' + mesaj, 'success'); }
        catch (e) { apTost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        apYenile();
    }
    window.apHatirlat = function (id) { let s = bul(id); if (s && AP.a.hatirlat) AP.a.hatirlat(s.k, AP.ay); };
    window.apDetay = function (id) { if (typeof ynKartAc === 'function') ynKartAc(id, AP.ay); };
    function apTost(m, t) { if (typeof showToast === 'function') showToast(m, t || 'info'); else alert(m); }
    // PDF'i olmayan kulüp için: yazdırılabilir liste (tarayıcıda "PDF olarak kaydet")
    window.apYazdir = function (baslik) {
        let v = AP.v; if (!v) return;
        let sat = [].concat(v.bek.map(s => [s, 'ÖDEMEDİ']), v.od.slice().sort((x, y) => (odemeGunu(x.rec) || '').localeCompare(odemeGunu(y.rec) || '')).map(s => [s, 'ÖDEDİ']), v.muaf.map(s => [s, 'MUAF']), v.dondu.map(s => [s, 'DONDURULMUŞ']));
        let w = window.open('', '_blank'); if (!w) return apTost('Açılır pencere engellendi.', 'warning');
        w.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${esc(baslik)} · ${ayAd(v.ay)}</title><style>body{font-family:system-ui,sans-serif;color:#111;margin:24px}h1{font-size:18px;margin:0}p{color:#555;font-size:12px;margin:4px 0 14px}table{width:100%;border-collapse:collapse;font-size:12px}th{background:#0f172a;color:#fff;text-align:left;padding:6px}td{padding:6px;border-bottom:1px solid #e2e8f0;vertical-align:top}.k{color:#c62828;font-weight:700}.i{color:#15803d;font-weight:700}.m{color:#7c3aed;font-weight:700}.r{text-align:right}</style></head><body>
            <h1>${esc(baslik)} · Aidat ${ayAd(v.ay)}</h1><p>Ödedi ${v.od.length} · Ödemedi ${v.bek.length} · Tahsilat %${v.oran} · Toplanan ${tl(v.toplanan)} · Hazırlanma ${gunGoster(bugun())}</p>
            <table><thead><tr><th>#</th><th>Sporcu</th><th>Grup</th><th>Durum</th><th>Ödeme günü</th><th class="r">Tutar</th><th>Not</th></tr></thead><tbody>${sat.map((x, i) => `<tr><td>${i + 1}</td><td>${esc(x[0].k.ad)}</td><td>${esc(x[0].k.grupAd || '')}</td><td class="${x[1] === 'ÖDEDİ' ? 'i' : x[1] === 'MUAF' || x[1] === 'DONDURULMUŞ' ? 'm' : 'k'}">${x[1]}${x[0].gec ? ' · ' + x[0].gec + ' ay eski borç' : ''}</td><td>${x[1] === 'ÖDEDİ' ? gunGoster(odemeGunu(x[0].rec)) : ''}</td><td class="r">${x[1] === 'ÖDEDİ' ? tl(x[0].rec.tutar) : ''}</td><td>${esc((x[0].rec && x[0].rec.notMetin) || '')}</td></tr>`).join('')}</tbody></table>
            <script>setTimeout(function(){print()},300)<\/script></body></html>`);
        w.document.close();
    };
})();

// =====================================================================================================================
// 🏠 YÖNETİM — Genel Bakış + Sporcu kartı + ekran PDF'i (2026-10-21, kullanıcı: "aidattaki panel gibi bütün yönetici panelini
// düzelt; bir yöneticinin istediği her şey olsun · sporcu kartına tıklayınca halledeyim (ör. pasife aldığım sporcunun geldiği
// aylardaki ödemesini düzelteyim) · raporlar ekranda nasıl görünüyorsa PDF'i de öyle · hem Milo hem DAĞ").
// Aidat sayıları TEK kaynaktan: apOzet() — aidat paneliyle aynı hesap. Kulüp adaptörü (ynKulup ile kaydedilir):
//   ad, aidat (aidat paneli adaptörü), aidatAcik() → bool, aidatKilitAc(pin) → Promise<bool>
//   kisiler()   — TÜM sporcular (pasif dahil): { id, ad, grup, grupAd, pasif, muaf, tel, katilma, dogum, not }
//   gelisler()  — { ad: ['YYYY-MM-DD', …] } derse geldiği günler (sıralı)
//   dersler()   — Promise<[{ saat, bitis, ad, kisi, simdi }]> bugünün kalan dersleri (isteğe bağlı)
//   git(hedef, ops) — 'aidat' (ops.liste) · 'yoklama' · 'uyeler' · 'program'
//   pasifYap(kisi, pasif) → Promise · duzenle(kisi) · aidatTemizle(kisi, ay) → Promise · dersBaslat(i) (isteğe bağlı)
//   ekDikkat() — [{ renk, baslik, alt, dugme: [etiket, 'onclick'] }] kulübe özel yapılacaklar (isteğe bağlı)
(function () {
    const YN = window.YN = { Y: null, el: null, kart: null, kartYil: null, kartAy: null, gelmeyenTum: false, z: null };
    const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const js = s => esc(String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'"));
    const tl = n => Math.round(n || 0).toLocaleString('tr-TR') + '₺';
    const iso = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    const bugun = () => iso(new Date());
    const gunFark = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
    const ayEkle = (ay, n) => { let p = ay.split('-').map(Number), d = new Date(p[0], p[1] - 1 + n, 1); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); };
    const AY_K = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
    const ayKisa = ay => AY_K[+ay.slice(5, 7) - 1];
    // kartta ödeme düzeni: "genelde ayın 3'ünde öder" + bu ay alışılmadık gecikme uyarısı (aidat panelindeki hesapla aynı)
    function kartOdemeDuzeni(A, k) {
        let ay = bugun().slice(0, 7), n = window.apNormalGun ? apNormalGun(A, k, ay) : null; if (!n) return '';
        let r = A.kayit(k.ad, ay), gecti = new Date().getDate() - n.gun, gec = !(r && r.odendi) && !k.muaf && !(window.apDondu && apDondu(r)) && gecti > 7;
        return `<span>Ödeme düzeni: <b${gec ? ' style="color:var(--ap-kotu)"' : ''}>${gec ? '⚠ Alışılmadık gecikme' : 'genelde ayın ' + n.gun + "'inde öder"}</b><small>${gec ? `Genelde ayın ${n.gun}'inde öder; bu ay ${gecti} gün geçti` : `Son ${n.n} ödemesine göre`}</small></span>`;
    }
    const gunYaz = g => g === 0 ? 'bugün' : g === 1 ? 'dün' : g + ' gün önce';
    const telNo = t => { let d = String(t || '').replace(/\D/g, ''); if (d.startsWith('0')) d = '9' + d; else if (d.length === 10) d = '90' + d; return d; };
    window.ynKulup = function (Y) { YN.Y = Y; css(); };
    function css() {
        if (typeof apCss === 'function') apCss();
        if (document.getElementById('yn-css')) return;
        let s = document.createElement('style'); s.id = 'yn-css';
        s.textContent = `
.ap .yn-ara{position:relative;flex:1 1 240px;max-width:360px}.ap .yn-ara input{width:100%}
.ap .yn-ara-liste{position:absolute;left:0;right:0;top:calc(100% + 4px);z-index:5;background:var(--ap-kart2);border:1px solid var(--ap-cizgi);border-radius:10px;overflow:hidden;box-shadow:0 12px 30px rgba(0,0,0,.45)}
.ap .yn-ara-liste button{display:flex;width:100%;justify-content:space-between;gap:8px;padding:9px 12px;border:0;border-top:1px solid var(--ap-cizgi);background:transparent;color:var(--ap-yazi);font:inherit;font-size:13px;text-align:left;cursor:pointer}
.ap .yn-ara-liste button:first-child{border-top:0}.ap .yn-ara-liste button:hover,.ap .yn-ara-liste button:focus-visible{background:var(--ap-kart)}
.ap .yn-ara-liste small{color:var(--ap-soluk);white-space:nowrap}
.ap .ap-kpi>button{font:inherit;text-align:left;cursor:pointer;background:var(--ap-kart);border:1px solid var(--ap-cizgi);border-radius:10px;padding:11px 13px;display:flex;flex-direction:column;gap:2px;min-width:0;color:var(--ap-yazi);transform:none!important}
.ap .ap-kpi>button:hover{border-color:var(--ap-soluk)}
.ap .ap-kpi>button small{font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ap-soluk)}
.ap .ap-kpi>button b{font-size:21px;font-weight:700}.ap .ap-kpi>button span{font-size:12px;color:var(--ap-soluk)}
.ap .ap-kpi>button.iyi b{color:var(--ap-iyi)}.ap .ap-kpi>button.kotu b{color:var(--ap-kotu)}.ap .ap-kpi>button.uyari b{color:var(--ap-uyari)}.ap .ap-kpi>button.kilit b{color:var(--ap-soluk)}
.ap .yn-is{display:grid;grid-template-columns:10px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--ap-cizgi)}
.ap .yn-is:first-of-type{border-top:0}.ap .yn-is>i{width:8px;height:8px;border-radius:50%;display:block}
.ap .yn-is b{display:block;font-size:13.5px}.ap .yn-is small{display:block;color:var(--ap-soluk);font-size:12px;line-height:1.35}
.ap .yn-is .isl{display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end}.ap .yn-is .ap-btn{padding:6px 9px;font-size:12px}
.ap .yn-ad{background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:700;cursor:pointer;text-align:left;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
.ap .yn-ad:hover{text-decoration:underline}
.ap .yn-ders{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-top:1px solid var(--ap-cizgi)}
.ap .yn-ders:first-of-type{border-top:0}.ap .yn-ders .s{font-weight:800;font-variant-numeric:tabular-nums}.ap .yn-ders .s small{display:block;color:var(--ap-soluk);font-weight:500;font-size:11.5px}
.ap .yn-ders.simdi .s{color:var(--ap-vurgu)}.ap .yn-ders b{display:block}.ap .yn-ders small{color:var(--ap-soluk);font-size:12px}
.ap .yn-tablo{width:100%;border-collapse:collapse;font-size:13px}.ap .yn-tablo-kap{overflow-x:auto}
.ap .yn-tablo th{text-align:left;font-size:11px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--ap-soluk);padding:6px 8px;border-bottom:1px solid var(--ap-cizgi);white-space:nowrap}
.ap .yn-tablo td{padding:8px;border-bottom:1px solid var(--ap-cizgi);white-space:nowrap}.ap .yn-tablo tr:last-child td{border-bottom:0}
.ap .yn-tablo .sag{text-align:right}.ap .yn-tablo tbody tr{cursor:pointer}.ap .yn-tablo tbody tr:hover td{background:var(--ap-kart2)}
.ap .yn-mini{display:inline-block;width:56px;height:6px;border-radius:9px;background:var(--ap-cizgi);overflow:hidden;vertical-align:middle;margin-left:6px}.ap .yn-mini i{display:block;height:100%}
.ap .yn-bos{color:var(--ap-soluk);font-size:13px;padding:10px 0}
.yn-profil-arka{position:fixed;inset:0;z-index:26000;background:#0f1216;overflow-y:auto;-webkit-overflow-scrolling:touch}
.yn-profil-arka>.ap.yn-profil{border:0;border-radius:0;min-height:100%;padding:0 0 40px;gap:0}
.ap .yn-p-yol{flex:1 1 140px;min-width:0;color:var(--ap-soluk);font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ap .yn-p-yol b{color:var(--ap-yazi)}
.ap .yn-p-sag{display:flex;gap:6px}
.ap .yn-p-izgara{display:grid;grid-template-columns:290px minmax(0,1fr);gap:16px;padding:16px;max-width:1240px;margin:0 auto;width:100%;align-items:start}
@media (max-width:860px){.ap .yn-p-izgara{grid-template-columns:1fr;padding:12px}}
.ap .yn-p-kimlik{display:flex;flex-direction:column;gap:12px;position:sticky;top:64px}
@media (max-width:860px){.ap .yn-p-kimlik{position:static}}
.ap .yn-p-kart{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:20px 14px}
.ap .yn-av{width:84px;height:84px;border-radius:20px;display:grid;place-items:center;font-weight:700;font-size:30px;background:#3a3020;color:#f0c860;position:relative}
.ap .yn-av-foto{position:absolute;right:-8px;bottom:-8px;width:32px;height:32px;border-radius:50%;border:1px solid var(--ap-cizgi);background:var(--ap-kart2);cursor:pointer;font-size:14px;display:grid;place-items:center;padding:0;transform:none!important}
.ap .yn-p-kart h2{margin:4px 0 0;font-size:19px;line-height:1.25;overflow-wrap:anywhere}
.ap .yn-p-alt{color:var(--ap-soluk);font-size:13px}
.ap .yn-dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:8px 10px;font-size:13px}.ap .yn-dl dt{color:var(--ap-soluk)}.ap .yn-dl dd{margin:0;text-align:right;overflow-wrap:anywhere}
.ap .yn-p-hizli{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.ap .yn-p-icerik{display:flex;flex-direction:column;gap:12px;min-width:0}
.ap .yn-p-bant{padding:10px 14px;border-radius:10px;background:rgba(212,167,58,.12);border:1px solid rgba(212,167,58,.4);font-size:13px;line-height:1.45}
.ap .yn-alanlar{display:grid;grid-template-columns:1fr 1fr;gap:10px 16px}
@media (max-width:600px){.ap .yn-alanlar{grid-template-columns:1fr}}
.ap .yn-ders-gun{display:grid;grid-template-columns:44px 1fr;gap:8px;align-items:start;padding:7px 0;border-top:1px solid var(--ap-cizgi,rgba(255,255,255,.08))}.ap .yn-ders-gun>small{font-weight:800;color:var(--ap-soluk,#9aa0a8);padding-top:10px}.ap .yn-ders-gun>div{display:flex;flex-wrap:wrap;gap:6px}
.ap .yn-ders{min-height:44px;padding:5px 12px;border-radius:10px;border:1.5px solid var(--ap-cizgi,rgba(255,255,255,.14));background:transparent;color:inherit;display:grid;text-align:left;cursor:pointer;font:inherit}.ap .yn-ders b{font-size:14px}.ap .yn-ders span{font-size:11.5px;opacity:.7}.ap .yn-ders.on{border-color:#3fbf5f;background:rgba(63,191,95,.16)}.ap .yn-ders.on b{color:#3fbf5f}.ap .yn-ders:disabled{opacity:.5;cursor:wait}
.ap .yn-alan{display:flex;flex-direction:column;gap:4px;min-width:0}.ap .yn-alan.tam{grid-column:1/-1}
.ap .yn-alan label{font-size:11.5px;color:var(--ap-soluk);font-weight:600}
.ap .yn-alan .deger{font-size:14px;padding:7px 0;border-bottom:1px dashed var(--ap-cizgi);min-height:34px;overflow-wrap:anywhere;white-space:pre-wrap}
.ap .yn-alan input,.ap .yn-alan select,.ap .yn-alan textarea{font:inherit;font-size:14px;padding:8px 10px;border-radius:8px;border:1px solid var(--ap-cizgi);background:var(--ap-zemin);color:var(--ap-yazi);width:100%;min-height:38px;color-scheme:dark}
.ap .yn-alan textarea{min-height:70px;resize:vertical}
.ap .yn-alan small{color:var(--ap-soluk);font-size:11.5px}
.ap .seg{display:flex;gap:4px;flex-wrap:wrap}
.ap .seg button{font:inherit;font-size:13px;padding:7px 11px;border-radius:8px;border:1px solid var(--ap-cizgi);background:var(--ap-zemin);color:var(--ap-yazi);cursor:pointer;transform:none!important}
.ap .seg button[aria-pressed=true]{border-color:var(--ap-vurgu);background:rgba(212,167,58,.14);color:#f0c860}
.ap .yn-gecmis{display:flex;flex-direction:column}
.ap .yn-olay{display:grid;grid-template-columns:82px 1fr;gap:10px;padding:7px 0;border-top:1px solid var(--ap-cizgi);font-size:12.5px}.ap .yn-olay:first-child{border-top:0}.ap .yn-olay time{color:var(--ap-soluk)}
.ap .yn-tehlike{border:1px solid var(--ap-cizgi);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:10px}
.ap .yn-tehlike h4{margin:0;font-size:13px;color:var(--ap-yazi)}
.ap .yn-tehlike .satir{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
.ap .yn-tehlike small{display:block;color:var(--ap-soluk);font-size:12px}
.ap .ynk{border:1px solid var(--ap-cizgi);border-radius:14px;padding:12px;display:flex;flex-direction:column;gap:10px}
.ap .ynk>h4{margin:0 2px;font-size:13px;color:var(--ap-yazi)}
.ap .ynk-izgara{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.ap .ynk-gb{grid-column:1/-1;font-size:10.5px;font-weight:800;letter-spacing:.1em;color:var(--ap-soluk);margin:2px 2px -4px}
.ap .ynk-k{background:var(--ap-kart2);border:1px solid var(--ap-cizgi);border-radius:12px;padding:11px 12px;display:flex;flex-direction:column;gap:7px;min-width:0}
.ap .ynk-k h5{margin:0;font-size:13.5px;display:flex;align-items:center;gap:8px;color:var(--ap-yazi)}
.ap .ynk-ik{width:28px;height:28px;border-radius:8px;display:grid;place-items:center;font-size:15px;flex-shrink:0}
.ap .ynk-ik.tr{background:rgba(249,115,22,.16)}.ap .ynk-ik.sr{background:rgba(234,179,8,.16)}.ap .ynk-ik.mv{background:rgba(96,165,250,.16)}.ap .ynk-ik.ys{background:rgba(34,197,94,.16)}
.ap .ynk-buyuk{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.ap .ynk-buyuk b{font-size:22px;font-weight:800;letter-spacing:.05em;font-variant-numeric:tabular-nums;line-height:1.1}
.ap .ynk-s{display:flex;justify-content:space-between;align-items:center;gap:8px;color:var(--ap-soluk);font-size:12.5px;min-width:0}.ap .ynk-s b{color:var(--ap-yazi);text-align:right;overflow:hidden;text-overflow:ellipsis}
.ap .ynk-s b.k{color:var(--ap-kotu)}.ap .ynk-s b.i{color:var(--ap-iyi)}
.ap .ynk-d{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto}.ap .ynk-d .ap-btn{padding:6px 10px;font-size:12.5px}
.ap .ynk-yar{display:flex;gap:10px;align-items:center;min-width:0}.ap .ynk-yar>b{font-size:22px;font-weight:800;font-variant-numeric:tabular-nums}.ap .ynk-yar span{min-width:0}.ap .ynk-yar span b{display:block;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ap .ynk-yar small{color:var(--ap-soluk);font-size:12px}
.ap .ynk-serit{display:flex;gap:2px;margin-top:3px;flex-wrap:wrap}.ap .ynk-serit i{width:8px;height:14px;border-radius:2px}
.ap .ynk-foto{display:flex;gap:10px;align-items:center}.ap .ynk-foto .f{width:48px;height:48px;border-radius:50%;background:var(--ap-zemin);display:grid;place-items:center;font-weight:800;font-size:15px;flex-shrink:0;color:var(--ap-soluk)}
.ap .ynk-anahtar{display:inline-flex;align-items:center;gap:7px;font-weight:800;font-size:12px;cursor:pointer;user-select:none;color:var(--ap-yazi)}
.ap .ynk-anahtar input{width:36px;height:20px;appearance:none;-webkit-appearance:none;border-radius:999px;background:var(--ap-kotu);position:relative;cursor:pointer;margin:0;flex-shrink:0}
.ap .ynk-anahtar input::after{content:"";position:absolute;top:3px;left:3px;width:14px;height:14px;border-radius:50%;background:#fff;transition:left .15s}
.ap .ynk-anahtar input:checked{background:var(--ap-iyi)}.ap .ynk-anahtar input:checked::after{left:19px}
.ap .ynk-alt{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 2px 0;border-top:1px dashed var(--ap-cizgi);color:var(--ap-soluk);font-size:12px}.ap .ynk-alt div{display:flex;gap:6px}.ap .ynk-alt .ap-btn{padding:6px 10px;font-size:12px}
@media (max-width:700px){.ap .ynk-izgara{grid-template-columns:1fr}}
.ap .ap-btn.tehlike{color:var(--ap-kotu);border-color:rgba(239,100,97,.45)}
.yn-mav{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:7px;background:#3a3020;color:#f0c860;font-size:10px;font-weight:700;vertical-align:middle;margin-right:7px}
.yn-isim{cursor:pointer;text-decoration:underline dotted rgba(240,200,96,.55);text-underline-offset:3px}
.yn-profil-ikon{border:0;background:none;padding:0 4px;cursor:pointer;font-size:14px;vertical-align:middle}
.ap .yn-aidat-ayar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:0 0 10px;padding:9px 10px;border:1px solid var(--ap-cizgi);border-radius:10px;background:var(--ap-kart2)}
.ap .yn-aidat-ayar span{display:grid;gap:1px;font-size:12.5px;min-width:0}.ap .yn-aidat-ayar small{font-size:11px;color:var(--ap-soluk)}
.ap .yn-aylar{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:6px}
@media (max-width:480px){.ap .yn-aylar{grid-template-columns:repeat(4,minmax(0,1fr))}}
.ap .yn-aylar button{font:inherit;cursor:pointer;border-radius:9px;border:1px solid var(--ap-cizgi);background:var(--ap-kart2);color:var(--ap-yazi);padding:7px 4px;display:grid;gap:1px;justify-items:center;min-height:62px;transform:none!important}
.ap .yn-aylar button small{font-size:11px;color:var(--ap-soluk);font-weight:700}.ap .yn-aylar button b{font-size:12.5px;font-variant-numeric:tabular-nums}
.ap .yn-aylar button em{font-style:normal;font-size:10.5px;color:var(--ap-soluk)}
.ap .yn-aylar .od{background:var(--ap-iyi-z);border-color:rgba(63,191,127,.45)}.ap .yn-aylar .od b{color:var(--ap-iyi)}
.ap .yn-aylar .bor{background:var(--ap-kotu-z);border-color:rgba(239,100,97,.45)}.ap .yn-aylar .bor b{color:var(--ap-kotu)}
.ap .yn-aylar .muaf b{color:var(--ap-mor)}.ap .yn-aylar .dondu b{color:#7dd3fc}.ap .yn-aylar .bos{opacity:.55}
.ap .yn-aylar .sec{outline:2px solid var(--ap-vurgu);outline-offset:1px}
.ap .yn-devam{display:grid;grid-template-columns:repeat(6,1fr);gap:8px;align-items:end;height:86px}
.ap .yn-devam div{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%}
.ap .yn-devam i{display:block;width:100%;max-width:34px;border-radius:4px 4px 0 0;background:var(--ap-iyi);min-height:2px}
.ap .yn-devam small{font-size:11px;color:var(--ap-soluk)}.ap .yn-devam b{font-size:11px}
.ap.yn-pdf-cekim .yn-pdf-gizle{display:none!important}
.ap #yn-ek-yuva .adm-card{background:transparent;border:0;box-shadow:none;padding:0;margin:8px 0 0}
.ap .yn-p-ust{position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px 10px;padding:10px 16px;background:#0f1216;border-bottom:1px solid var(--ap-cizgi);flex-wrap:wrap}
.ap .yn-p-atla{flex:1 0 100%;width:100%;display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch}.ap .yn-p-atla::-webkit-scrollbar{display:none}
.ap .yn-p-atla button{flex:0 0 auto;font:inherit;font-size:12.5px;font-weight:700;min-height:36px;padding:6px 12px;border-radius:99px;border:1px solid var(--ap-cizgi);background:transparent;color:var(--ap-soluk);cursor:pointer;transform:none!important}
.ap .yn-p-atla button:hover{color:var(--ap-yazi);border-color:var(--ap-soluk)}
.ap .yn-p-yol button{font:inherit;color:inherit;background:none;border:0;padding:6px 0;cursor:pointer;text-decoration:underline dotted;text-underline-offset:3px;transform:none!important}
@media (max-width:600px){.ap .yn-p-ust{padding:8px 12px}.ap .yn-p-ust .yn-uz{display:none}.ap .yn-p-ust .yn-p-yol{flex:1 1 60px}.ap .yn-p-ust .ap-btn{min-height:40px;min-width:42px}}
.ap [id^="yn-b-"],.ap #yn-gd{scroll-margin-top:118px}
.ap .yn-kutu>button{min-height:88px}.ap .yn-kutu>button::after{content:'›';position:absolute;right:11px;top:7px;font-size:18px;color:var(--ap-soluk);line-height:1}
.ap .ap-kpi.yn-kutu{grid-template-columns:repeat(3,minmax(0,1fr))}
@media (max-width:600px){.ap .ap-kpi.yn-kutu{grid-template-columns:1fr 1fr}.ap .yn-alan input,.ap .yn-alan select,.ap .yn-alan textarea,.ap #yn-kart-pin{font-size:16px!important}}
.ap .yn-parla{animation:ynParla 1.3s ease-out}@keyframes ynParla{0%,40%{box-shadow:0 0 0 2px var(--ap-vurgu)}100%{box-shadow:0 0 0 2px transparent}}
.ap .yn-dl button{font:inherit;color:inherit;background:none;border:0;padding:4px 0;margin:-4px 0;cursor:pointer;text-align:right;max-width:100%;overflow-wrap:anywhere;transform:none!important}.ap .yn-dl button::after{content:' ›';color:var(--ap-soluk)}
.ap .yn-g-ozet{margin:0 0 10px;font-size:14px;line-height:1.5}.ap .yn-g-ozet b{color:#f0c860}
.ap .yn-g-seg{display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px}
.ap .yn-g-seg button,.ap .yn-g-cip button{font:inherit;font-size:12.5px;font-weight:700;min-height:38px;padding:6px 11px;border-radius:8px;border:1px solid var(--ap-cizgi);background:transparent;color:var(--ap-soluk);cursor:pointer;transform:none!important}
.ap .yn-g-seg button[aria-pressed=true]{background:var(--ap-kart2);border-color:var(--ap-vurgu);color:var(--ap-yazi)}
.ap .yn-g-say{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:6px;margin-bottom:10px}
@media (max-width:600px){.ap .yn-g-say{grid-template-columns:1fr 1fr}}
.ap .yn-g-say button{font:inherit;text-align:left;cursor:pointer;border:1px solid transparent;border-radius:9px;background:var(--ap-kart2);color:var(--ap-yazi);padding:9px 11px;display:grid;gap:1px;min-height:58px;transform:none!important}
.ap .yn-g-say button[aria-pressed=true]{border-color:var(--ap-vurgu)}.ap .yn-g-say b{font-size:18px;font-variant-numeric:tabular-nums}.ap .yn-g-say small{font-size:12px;color:var(--ap-soluk)}
.ap .yn-g-liste{border:1px solid var(--ap-cizgi);border-radius:10px;padding:10px;margin-bottom:12px}.ap .yn-g-liste>div:first-child{font-size:12.5px;color:var(--ap-soluk);margin-bottom:7px}
.ap .yn-g-cip{display:flex;flex-wrap:wrap;gap:6px}.ap .yn-g-cip button{color:var(--ap-yazi);background:var(--ap-kart2)}.ap .yn-g-cip button.k{color:var(--ap-kotu)}.ap .yn-g-cip small{color:var(--ap-soluk);font-weight:600}
.ap .yn-g-iki{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start}
@media (max-width:1000px){.ap .yn-g-iki{grid-template-columns:minmax(0,1fr)}}
.ap .yn-g-iki h4{margin:0 0 7px;font-size:13px;font-weight:800;color:var(--ap-yazi)}.ap .yn-g-iki h4 span{font-weight:500;color:var(--ap-soluk);font-size:12px;margin-left:6px}
.ap .yn-t-ust{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px;text-align:center}.ap .yn-t-ust b{font-size:14.5px}.ap .yn-t-ust small{display:block;color:var(--ap-soluk);font-size:12px}.ap .yn-t-ust .ap-btn{min-width:44px;min-height:40px}
.ap .yn-t{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;border-radius:9px}
.ap .yn-t>span{font-size:11px;font-weight:700;color:var(--ap-soluk);text-align:center;padding-bottom:2px}
.ap .yn-t button{font:inherit;cursor:pointer;min-height:48px;padding:3px 0;border-radius:9px;border:1px solid transparent;background:var(--ap-kart2);color:var(--ap-soluk);display:grid;align-content:center;justify-items:center;gap:0;transform:none!important;min-width:0}
.ap .yn-t button b{font-size:13.5px;font-variant-numeric:tabular-nums;font-weight:700}.ap .yn-t button em{font-style:normal;font-size:10.5px;font-variant-numeric:tabular-nums;line-height:1.1}
.ap .yn-t button.g{background:var(--ap-iyi);color:#06140c}.ap .yn-t button.y{background:var(--ap-kotu-z);border-color:rgba(239,100,97,.5);color:var(--ap-kotu)}.ap .yn-t button.f{background:transparent}.ap .yn-t button.d{border:1px dashed var(--ap-soluk)}
.ap .yn-t button.bg b{text-decoration:underline;text-underline-offset:3px}.ap .yn-t button.sec{outline:2px solid var(--ap-vurgu);outline-offset:1px}
.ap .yn-t-lej{display:flex;gap:4px 12px;flex-wrap:wrap;font-size:11.5px;color:var(--ap-soluk);margin-top:7px;line-height:1.4}.ap .yn-t-lej i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:4px;vertical-align:-1px}
.ap .yn-isi{width:calc(100% + 8px);border-collapse:separate;border-spacing:4px;table-layout:fixed;margin:-4px}.ap .yn-isi th{font-size:11.5px;font-weight:700;color:var(--ap-soluk);padding:2px}.ap .yn-isi th:first-child{width:52px;text-align:left;font-variant-numeric:tabular-nums}
.ap .yn-isi td{padding:0;background:var(--ap-kart2);border-radius:8px;height:42px}.ap .yn-isi td button{font:inherit;font-weight:800;font-size:14px;width:100%;height:42px;border:1px solid transparent;border-radius:8px;cursor:pointer;color:var(--ap-yazi);padding:0;transform:none!important}
.ap .yn-isi td button[aria-pressed=true]{border-color:var(--ap-vurgu);box-shadow:inset 0 0 0 1px var(--ap-vurgu)}
.ap .yn-gd{margin-top:10px;border:1px solid var(--ap-vurgu);border-radius:10px;padding:11px 12px;background:var(--ap-kart2)}
.ap .yn-gd-b{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap}.ap .yn-gd-b b{font-size:14.5px}
.ap .yn-gd p{margin:6px 0 0;font-size:13px;line-height:1.5;color:var(--ap-soluk)}.ap .yn-gd p b{color:var(--ap-yazi)}
.ap .yn-gd-s{display:grid;gap:5px;margin-top:8px}.ap .yn-gd-s>div{display:flex;align-items:center;gap:8px;font-size:12.5px}.ap .yn-gd-s>div>small{width:40px;flex:none;color:var(--ap-soluk);font-variant-numeric:tabular-nums}.ap .yn-gd-s>div>b{margin-left:auto;font-variant-numeric:tabular-nums}
.ap .yn-ok{display:flex;gap:3px;flex-wrap:wrap;min-width:0}.ap .yn-ok i{font-style:normal;min-width:22px;height:22px;padding:0 3px;border-radius:6px;display:grid;place-items:center;font-size:12px;font-weight:800;background:#3a4150;color:#fff}
.ap .yn-ok i.s{background:#f2c230;color:#221a00}.ap .yn-ok i.k{background:#c93c34}.ap .yn-ok i.m{background:#2b6cb0}.ap .yn-ok i.z{background:#0d1014;box-shadow:inset 0 0 0 1px var(--ap-soluk)}.ap .yn-ok i.b{background:#e8ebf0;color:#14171c}
.ap .yn-gd-d{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.ap .yn-gd-d .ap-btn{min-height:40px}
.ap .yn-sk{display:flex;gap:6px;align-items:flex-end;height:118px;margin-bottom:10px}
.ap .yn-sk button{flex:1 1 0;min-width:0;max-width:64px;height:100%;font:inherit;background:none;border:0;padding:0;cursor:pointer;color:var(--ap-yazi);display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:3px;transform:none!important}
.ap .yn-sk i{display:block;width:100%;border-radius:4px 4px 0 0;background:var(--ap-vurgu);min-height:3px}.ap .yn-sk b{font-size:11.5px;font-variant-numeric:tabular-nums}.ap .yn-sk small{font-size:10.5px;color:var(--ap-soluk);white-space:nowrap}.ap .yn-sk button:hover i{filter:brightness(1.15)}
.ap button.yn-sat{font:inherit;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--ap-cizgi);color:var(--ap-yazi);cursor:pointer;display:grid;grid-template-columns:92px minmax(0,1fr) auto;gap:8px;align-items:center;padding:9px 2px;min-height:44px;font-size:13px;transform:none!important}
.ap button.yn-sat:hover{background:var(--ap-kart2)}.ap button.yn-sat span{color:var(--ap-soluk);min-width:0}.ap button.yn-sat>b:last-child{font-variant-numeric:tabular-nums}
.ap button.yn-olay{font:inherit;font-size:12.5px;width:100%;text-align:left;background:none;border:0;border-top:1px solid var(--ap-cizgi);color:var(--ap-yazi);cursor:pointer;min-height:40px;align-items:center;transform:none!important}.ap button.yn-olay:first-child{border-top:0}.ap button.yn-olay:hover{background:var(--ap-kart2)}
.ap .yn-devam button{font:inherit;background:none;border:0;padding:0;color:var(--ap-yazi);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:3px;height:100%;transform:none!important}
.ap button.deger{font:inherit;font-size:14px;text-align:left;width:100%;background:none;border:0;border-bottom:1px dashed var(--ap-cizgi);border-radius:0;color:var(--ap-yazi);padding:9px 24px 9px 0;min-height:42px;cursor:pointer;position:relative;white-space:pre-wrap;overflow-wrap:anywhere;transform:none!important}.ap button.deger::after{content:'✎';position:absolute;right:2px;top:9px;color:var(--ap-soluk)}.ap button.deger:hover{border-bottom-color:var(--ap-vurgu)}
.ap .yn-alan-d{display:flex;gap:6px;margin-top:4px}.ap .yn-alan-d .ap-btn{min-height:40px}
.ap button.ynk-s{font:inherit;font-size:12.5px;background:none;border:0;padding:4px 0;width:100%;cursor:pointer;min-height:34px;text-align:left;transform:none!important}.ap button.ynk-s b::after{content:' ›';color:var(--ap-soluk)}
@media (prefers-reduced-motion:reduce){.ap .yn-parla{animation:none}}
@media print{.yn-profil-arka{position:static}}`;
        document.head.appendChild(s);
    }
    // 👁 maddi bilgiler gözü: DAĞ'da app.js'teki; Milo'da buradaki (her açılışta gizli)
    if (typeof window.paraGizliMi !== 'function') { let acik = !!window.__testParaAcik, z = null; window.paraGizliMi = () => !acik; window.paraGozSVG = a => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (a ? '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>' : '<path d="M4 4l16 16M9.9 5.8A9 9 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a16 16 0 0 1-2.8 3.5M6.3 7.6A16 16 0 0 0 2.5 12s3.5 6.5 9.5 6.5a9 9 0 0 0 4-.9"/>') + '</svg>'; window.paraGoster = (a, cizme) => { acik = !!a; clearTimeout(z); if (acik) z = setTimeout(() => window.paraGoster(false), 180000); if (cizme) return; try { if (YN.el && document.body.contains(YN.el)) ynCiz(YN.el); } catch (e) {} try { ynKartYenile(); } catch (e) {} }; document.addEventListener('visibilitychange', () => { if (document.hidden && acik && !window.__testParaAcik) window.paraGoster(false); }); }
    const gizliMi = () => window.paraGizliMi();
    const tost = (m, t) => { if (typeof showToast === 'function') showToast(m, t || 'info'); };

    // ---- veri ----
    function veri() {
        let Y = YN.Y, b = bugun(), ay = b.slice(0, 7), kis = Y.kisiler(), G = Y.gelisler() || {};
        let aktif = kis.filter(k => !k.pasif), son = k => { let l = G[k.ad]; return l && l.length ? l[l.length - 1] : null; };
        let bugunGelen = kis.filter(k => (G[k.ad] || []).indexOf(b) !== -1);
        let yedi = iso(new Date(Date.now() - 6 * 864e5)), son7 = aktif.filter(k => (G[k.ad] || []).some(t => t >= yedi && t <= b)).length;
        // son 8 hafta (pazartesi başlangıç): farklı sporcu sayısı
        let pzt = new Date(); pzt.setHours(12, 0, 0, 0); pzt.setDate(pzt.getDate() - ((pzt.getDay() + 6) % 7));
        let haftalar = []; for (let i = 7; i >= 0; i--) { let a = new Date(pzt); a.setDate(a.getDate() - i * 7); let z = new Date(a); z.setDate(z.getDate() + 6); haftalar.push({ a: iso(a), z: iso(z), n: 0 }); }
        kis.forEach(k => { let l = G[k.ad] || []; haftalar.forEach(h => { if (l.some(t => t >= h.a && t <= h.z)) h.n++; }); });
        let gelmeyen = aktif.filter(k => !k.arada).map(k => { let s = son(k), ref = [s, k.yoklamaBas].filter(Boolean).sort().pop() || k.katilma || null; /* Milo v498: ara verenler yok; dönen öğrenci yoklama başlangıcından sayılır */ return { k, son: s, gun: ref ? gunFark(ref, b) : null }; })
            .filter(x => x.gun != null && x.gun >= 14).sort((x, y) => x.gun - y.gun);
        let g28 = iso(new Date(Date.now() - 28 * 864e5)), g56 = iso(new Date(Date.now() - 56 * 864e5)), kopan = {};
        gelmeyen.forEach(x => { kopan[x.k.id] = 1; });
        let dusen = aktif.filter(k => !kopan[k.id]).map(k => { let l = G[k.ad] || []; return { k, son: l.filter(t => t > g28).length, once: l.filter(t => t > g56 && t <= g28).length }; })
            .filter(x => x.once >= 4 && x.son <= x.once / 2).sort((x, y) => x.son / x.once - y.son / y.once);
        let dogum = aktif.filter(k => k.dogum).map(k => { let d = new Date(k.dogum + 'T12:00:00'), s = new Date(); s.setHours(12, 0, 0, 0); let bu = new Date(s.getFullYear(), d.getMonth(), d.getDate(), 12); if (bu < s) bu.setFullYear(bu.getFullYear() + 1); return { k, kalan: Math.round((bu - s) / 864e5), yas: bu.getFullYear() - d.getFullYear() }; })
            .filter(x => x.kalan <= 7).sort((x, y) => x.kalan - y.kalan);
        let aidatAcik = Y.aidatAcik ? Y.aidatAcik() : true, v = null;
        if (!gizliMi() && Y.aidat && typeof apOzet === 'function' && (!Y.aidatHazir || Y.aidatHazir())) { try { v = apOzet(Y.aidat, ay); } catch (e) { v = null; } }
        let gruplar = [];
        kis.forEach(k => { if (!gruplar.some(g => g.id === k.grup)) gruplar.push({ id: k.grup, ad: k.grupAd || k.grup, aktif: 0, gelen: 0, od: 0, bek: 0 }); });
        aktif.forEach(k => { let g = gruplar.find(x => x.id === k.grup); g.aktif++; if ((G[k.ad] || []).some(t => t.slice(0, 7) === ay)) g.gelen++; });
        if (v) { v.od.forEach(s => { let g = gruplar.find(x => x.id === s.k.grup); if (g) g.od++; }); v.bek.forEach(s => { let g = gruplar.find(x => x.id === s.k.grup); if (g) g.bek++; }); }
        return { b, ay, kis, aktif, pasif: kis.length - aktif.length, yeni: aktif.filter(k => k.katilma && k.katilma.slice(0, 7) === ay).length, bugunGelen, son7, haftalar, gelmeyen, dusen, dogum, eksikTel: aktif.filter(k => !k.tel), v, aidatAcik, gruplar: gruplar.filter(g => g.aktif) };
    }

    window.ynVeri = veri; // dagsk-para.js Bugün ekranı aynı hesabı kullanır
    // ---- Genel Bakış ----
    window.ynCiz = function (el) {
        css(); if (!YN.Y || !el) return;
        let od = document.activeElement; if (od && el.contains(od) && od.id === 'yn-ara-girdi' && od.value) return; // aramada yazarken yenileme silmesin
        YN.el = el;
        let d = YN.d = veri(), Y = YN.Y, v = d.v, saat = new Date().getHours();
        let selam = saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
        let tarih = new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' });
        let kpi = (cls, et, deger, alt, fn) => `<button class="${cls}" onclick="${fn}"><small>${et}</small><b class="ap-num">${deger}</b><span>${alt}</span></button>`;
        let kilit = !d.aidatAcik, aidatGit = l => `ynGit('aidat',{liste:'${l}'})`;
        let kpiler = kpi('', 'Aktif sporcu', d.aktif.length, (d.yeni ? '+' + d.yeni + ' bu ay katıldı · ' : '') + d.pasif + ' pasif', "ynGit('uyeler')")
            + kpi('iyi', 'Bugün gelen', d.bugunGelen.length, 'Son 7 günde ' + d.son7 + ' farklı sporcu', "ynGit('yoklama')")
            + (gizliMi() ? kpi('kilit', 'Maddi bilgiler', window.paraGozSVG(false), 'gizli · dokun, göster', 'paraGoster(true)') : !v ? kpi('kilit', 'Aidat', '–', 'Aidat bilgisi henüz yüklenmedi', "ynGit('aidat')")
                : kilit ? kpi('uyari', 'Ödemeyen · ' + ayKisa(d.ay), v.bek.length, '🔒 tutarlar kilitli · dokun, PIN ile aç', aidatGit('bekleyen')) + kpi('', 'Tahsilat · ' + ayKisa(d.ay), '%' + v.oran, v.od.length + ' / ' + (v.od.length + v.bek.length) + ' sporcu ödedi', aidatGit('odedi'))
                : kpi('', 'Tahsilat · ' + ayKisa(d.ay), '%' + v.oran, tl(v.toplanan) + ' / ' + tl(v.toplanan + v.bekTL), aidatGit('odedi'))
                    + kpi('uyari', 'Ödemeyen', v.bek.length, tl(v.bekTL) + ' bekliyor' + (v.olabilir.length ? ' · ' + v.olabilir.length + ' ödemiş olabilir' : ''), aidatGit('bekleyen'))
                    + kpi('kotu', 'Kaçan (eski aylar)', tl(v.kacan), v.kacanKisi + ' sporcunun eski borcu', aidatGit('geciken')))
            + kpi(d.gelmeyen.length ? 'kotu' : '', '14+ gün gelmeyen', d.gelmeyen.length, d.gelmeyen.length ? 'Geri kazanmak için ara' : 'Uzun süredir gelmeyen yok', "document.getElementById('yn-gelmeyen').scrollIntoView({behavior:'smooth',block:'start'})");
        // grafikler
        let hm = Math.max(1, ...d.haftalar.map(h => h.n));
        let katilim = d.haftalar.map((h, i) => `<div class="${i === d.haftalar.length - 1 ? 'on' : ''}" title="${h.a.split('-').reverse().join('.')} haftası: ${h.n} sporcu"><b class="ap-num">${h.n}</b><div class="s"><i style="height:${h.n / hm * 100}%;background:var(--ap-iyi)"></i></div><small>${+h.a.slice(8)}.${h.a.slice(5, 7)}</small></div>`).join('');
        let aidatGrafik = '';
        if (v && !kilit) { let mx = Math.max(1, ...v.grafik.map(g => Math.max(g.b, g.t, g.tahmin || 0))); aidatGrafik = v.grafik.map(g => `<div class="${g.m === d.ay ? 'on' : ''}" title="${ayKisa(g.m)}: ${tl(g.t)} / ${tl(g.b)}"><b class="ap-num">${g.t >= 1000 ? (Math.round(g.t / 100) / 10).toLocaleString('tr-TR') + 'B' : g.t}</b><div class="s"><em style="height:${g.b / mx * 100}%"></em>${g.tahmin ? `<i class="t" style="height:${g.tahmin / mx * 100}%"></i>` : ''}<i style="height:${g.t / mx * 100}%"></i></div><small>${ayKisa(g.m)}</small></div>`).join(''); }
        // yapılacaklar
        let is = (renk, baslik, alt, dugmeler) => `<div class="yn-is"><i style="background:${renk}"></i><div style="min-width:0"><b>${baslik}</b><small>${alt}</small></div><div class="isl">${(dugmeler || []).map(x => `<button class="ap-btn" onclick="${x[1]}">${x[0]}</button>`).join('')}</div></div>`;
        let isler = '';
        if (v && v.olabilir.length) isler += is('var(--ap-iyi)', v.olabilir.length + ' sporcu ödemiş olabilir', 'Derse geliyor, son aylarda hep ödemiş — girmeyi unutmuş olabilirsin', [['Kontrol et', aidatGit('olabilir')]]);
        if (v && v.bek.length) isler += is('var(--ap-uyari)', v.bek.length + ' sporcu bu ay ödemedi', (kilit ? '' : tl(v.bekTL) + ' bekliyor · ') + 'tek tıkla ödendi ya da WhatsApp hatırlatma', [['Listeyi aç', aidatGit('bekleyen')]]);
        if (v && v.kacanKisi) isler += is('var(--ap-kotu)', v.kacanKisi + ' sporcunun eski aylardan borcu var', kilit ? 'önceki aylardan ödenmemiş' : tl(v.kacan) + ' kaçan para', [['Gör', aidatGit('geciken')]]);
        if (!Y.ekYuva) d.dogum.slice(0, 3).forEach(x => { isler += is('var(--ap-mor)', esc(x.k.ad) + ' · ' + (x.kalan === 0 ? 'bugün' : x.kalan === 1 ? 'yarın' : x.kalan + ' gün sonra') + ' doğum günü', x.yas + ' yaşına giriyor', x.k.tel ? [['🎉 Kutla', `ynWa('${js(x.k.id)}','dogum')`]] : []); });
        if (d.eksikTel.length) isler += is('var(--ap-uyari)', d.eksikTel.length + ' sporcunun veli telefonu yok', d.eksikTel.slice(0, 4).map(k => esc(k.ad.split(' ')[0])).join(', ') + (d.eksikTel.length > 4 ? '…' : '') + ' · hatırlatma gönderilemez', [['İlkini aç', `ynKartAc('${js(d.eksikTel[0].id)}')`]]);
        (Y.ekDikkat ? Y.ekDikkat() : []).forEach(x => { isler += is(x.renk, x.baslik, x.alt, x.dugme ? [x.dugme] : []); });
        if (!isler) isler = '<div class="yn-bos">✓ Bekleyen iş yok.</div>';
        // gelmeyenler
        let gl = YN.gelmeyenTum ? d.gelmeyen : d.gelmeyen.slice(0, 8);
        let gelmeyen = d.gelmeyen.length ? `<div class="yn-tablo-kap"><table class="yn-tablo"><thead><tr><th>Sporcu</th><th>Grup</th><th>Son geliş</th><th class="sag">Gün</th><th class="sag yn-pdf-gizle">İşlem</th></tr></thead><tbody>${gl.map(x => `<tr onclick="ynKartAc('${js(x.k.id)}')"><td style="max-width:220px;overflow:hidden;text-overflow:ellipsis">${Y.avatar ? Y.avatar(x.k) : ''}<b class="yn-isim">${esc(x.k.ad)}</b></td><td>${esc(x.k.grupAd || '')}</td><td class="ap-num">${x.son ? x.son.split('-').reverse().join('.') : 'hiç gelmedi'}</td><td class="sag ap-num" style="color:${x.gun >= 45 ? 'var(--ap-kotu)' : 'var(--ap-uyari)'}">${x.gun}</td><td class="sag yn-pdf-gizle" onclick="event.stopPropagation()">${x.k.tel ? `<button class="ap-btn" onclick="ynWa('${js(x.k.id)}','ozledik')">💬 Yaz</button> ` : ''}<button class="ap-btn" onclick="ynKartAc('${js(x.k.id)}')">Kart</button></td></tr>`).join('')}</tbody></table></div>${d.gelmeyen.length > 8 ? `<div class="ap-alt yn-pdf-gizle"><span>${gl.length} / ${d.gelmeyen.length}</span><button class="ap-btn" onclick="YN.gelmeyenTum=!YN.gelmeyenTum; ynCiz(YN.el)">${YN.gelmeyenTum ? 'Daha az göster' : 'Tümünü göster'}</button></div>` : ''}<div class="yn-bos">45+ gündür gelmeyeni kartından pasife alabilirsin${gizliMi() ? "" : "; ödemeyenler listesinden düşer"}.</div>` : '<div class="yn-bos">✓ 14 günden uzun süredir gelmeyen aktif sporcu yok.</div>';
        // gruplar
        let mini = (o, r) => `<span class="yn-mini"><i style="width:${o}%;background:${r}"></i></span>`;
        let gruplar = `<div class="yn-tablo-kap"><table class="yn-tablo"><thead><tr><th>Grup</th><th class="sag">Aktif</th><th>Bu ay gelen</th>${v ? '<th>Tahsilat</th><th class="sag">Ödemeyen</th>' : ''}</tr></thead><tbody>${d.gruplar.map(g => { let go = Math.round(g.gelen / g.aktif * 100), to = g.od + g.bek ? Math.round(g.od / (g.od + g.bek) * 100) : 0; return `<tr onclick="${gizliMi() ? "ynGit('uyeler')" : `ynGit('aidat',{liste:'bekleyen',grup:'${js(g.id)}'})`}"><td><b>${esc(g.ad)}</b></td><td class="sag ap-num">${g.aktif}</td><td class="ap-num">%${go}${mini(go, 'var(--ap-iyi)')}</td>${v ? `<td class="ap-num">%${to}${mini(to, 'var(--ap-vurgu)')}</td><td class="sag ap-num">${g.bek}</td>` : ''}</tr>`; }).join('')}</tbody></table></div>`;
        el.innerHTML = `<div class="ap" id="yn-genel" role="region" aria-label="Genel bakış">
            <div class="ap-bas"><div><h2>${selam}${Y.kullanici ? ', ' + esc(Y.kullanici) : ''}</h2><small>${tarih} · ${esc(Y.ad || '')}</small></div>
                <div class="ap-arac yn-pdf-gizle"><div class="yn-ara"><input type="search" id="yn-ara-girdi" placeholder="Sporcu ara (pasifler dahil)" aria-label="Sporcu ara" autocomplete="off" oninput="ynAra(this.value)" onkeydown="if(event.key==='Enter'){let b=document.querySelector('.yn-ara-liste button'); if(b) b.click();} if(event.key==='Escape'){this.value=''; ynAra('');}"><div id="yn-ara-liste"></div></div>
                ${document.getElementById('yon-para-btn') ? '' : `<button class="ap-btn" aria-pressed="${!gizliMi()}" aria-label="${gizliMi() ? 'Maddi bilgileri göster' : 'Maddi bilgileri gizle'}" onclick="paraGoster(paraGizliMi())" style="min-width:44px">${window.paraGozSVG(!gizliMi())}</button>`}${(Y.araclar || []).map(x => `<button class="ap-btn" onclick="${x[1]}">${x[0]}</button>`).join('')}<button class="ap-btn ana" onclick="ynPdf(document.getElementById('yn-genel'), 'genel-bakis')">📄 PDF</button></div></div>
            ${Y.ustBant ? Y.ustBant() : ''}
            <div class="ap-kpi">${kpiler}</div>
            <div class="ap-iki">
                <div class="ap-panel"><h3>Katılım · son 8 hafta <span>haftada derse gelen farklı sporcu</span></h3><div class="ap-grafik" style="grid-template-columns:repeat(${d.haftalar.length},minmax(0,1fr))">${katilim}</div></div>
                ${gizliMi() ? '' : `<div class="ap-panel"><h3>Aidat · son 6 ay <span>toplanan / beklenen</span></h3>${v && !kilit ? `<div class="ap-grafik">${aidatGrafik}</div><div class="ap-leje"><span><i style="background:var(--ap-vurgu)"></i>Toplanan</span><span><i style="background:var(--ap-bek)"></i>Beklenen</span></div>` : `<div class="yn-bos">${kilit ? '🔒 Aidat kilitli. Görmek için aidatı PIN ile aç.' : 'Aidat bilgisi yükleniyor…'}</div>`}</div>`}
            </div>
            <div class="ap-iki">
                <div class="ap-panel"><h3>Yapılacaklar <span>öncelik sırasıyla</span></h3>${isler}<div id="yn-ek-yuva"></div></div>
                <div class="ap-panel"><h3>Bugünün dersleri</h3><div id="yn-dersler"><div class="yn-bos">Yükleniyor…</div></div></div>
            </div>
            <div class="ap-panel" id="yn-gelmeyen"><h3>14+ gündür gelmeyenler <span>${d.gelmeyen.length} sporcu · en yeni kopanlar üstte</span></h3>${gelmeyen}</div>
            ${d.dusen.length ? `<div class="ap-panel"><h3>Katılımı düşenler <span>${d.dusen.length} sporcu · son 4 hafta, önceki 4 haftanın yarısı ya da altı — kopmadan önce ara</span></h3><div class="yn-tablo-kap"><table class="yn-tablo"><thead><tr><th>Sporcu</th><th>Grup</th><th class="sag">Önceki 4 hafta</th><th class="sag">Son 4 hafta</th><th class="sag yn-pdf-gizle">İşlem</th></tr></thead><tbody>${d.dusen.slice(0, 10).map(x => `<tr onclick="ynKartAc('${js(x.k.id)}')"><td>${Y.avatar ? Y.avatar(x.k) : ''}<b class="yn-isim">${esc(x.k.ad)}</b></td><td>${esc(x.k.grupAd || '')}</td><td class="sag ap-num">${x.once} ders</td><td class="sag ap-num" style="color:var(--ap-uyari)">${x.son} ders</td><td class="sag yn-pdf-gizle" onclick="event.stopPropagation()">${x.k.tel ? `<button class="ap-btn" onclick="ynWa('${js(x.k.id)}','ozledik')">💬 Yaz</button> ` : ''}<button class="ap-btn" onclick="ynKartAc('${js(x.k.id)}')">Kart</button></td></tr>`).join('')}</tbody></table></div></div>` : ''}
            <div class="ap-panel"><h3>Gruplar <span>${esc(ayKisa(d.ay))} · ${gizliMi() ? '' : 'satıra dokun → o grubun ödemeyenleri'}</span></h3>${gruplar}</div>
        </div>`;
        if (Y.dersler) Y.dersler().then(l => {
            let e = document.getElementById('yn-dersler'); if (!e) return;
            YN.dersler = l || [];
            e.innerHTML = YN.dersler.length ? YN.dersler.slice(0, 6).map((x, i) => `<div class="yn-ders${x.simdi ? ' simdi' : ''}"><span class="s">${esc(x.saat)}<small>${esc(x.bitis || '')}</small></span><span style="min-width:0"><b>${esc(x.ad)}</b><small>${x.kisi ? x.kisi + ' kayıtlı sporcu' : 'kayıtlı sporcu yok'}${x.simdi ? ' · şimdi' : ''}</small></span>${Y.dersBaslat && x.kisi ? `<button class="ap-btn${x.simdi ? ' ana' : ''} yn-pdf-gizle" onclick="YN.Y.dersBaslat(${i})">▶ Başlat</button>` : '<span></span>'}</div>`).join('') : '<div class="yn-bos">Bugün için kalan ders yok.</div>';
        }).catch(() => { let e = document.getElementById('yn-dersler'); if (e) e.innerHTML = '<div class="yn-bos">Ders programı alınamadı.</div>'; });
        else { let e = document.getElementById('yn-dersler'); if (e) e.innerHTML = '<div class="yn-bos">Ders programı yok.</div>'; }
        if (Y.ekYuva) try { Y.ekYuva(document.getElementById('yn-ek-yuva')); } catch (e) {}
    };
    window.ynGit = function (h, o) { if (YN.Y && YN.Y.git) YN.Y.git(h, o || {}); };
    window.ynAra = function (q) {
        clearTimeout(YN.z); YN.z = setTimeout(function () {
            let kap = document.getElementById('yn-ara-liste'); if (!kap) return;
            q = String(q || '').trim().toLocaleLowerCase('tr'); if (!q) { kap.innerHTML = ''; kap.className = ''; return; }
            let l = YN.Y.kisiler().filter(k => k.ad.toLocaleLowerCase('tr').includes(q)).sort((a, b) => (a.pasif - b.pasif) || a.ad.localeCompare(b.ad, 'tr')).slice(0, 8);
            kap.className = 'yn-ara-liste';
            kap.innerHTML = l.length ? l.map(k => `<button onclick="ynKartAc('${js(k.id)}')"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k.ad)}</span><small>${esc(k.grupAd || '')}${k.pasif ? ' · pasif' : ''}</small></button>`).join('') : '<button disabled><span>Sonuç yok</span></button>';
        }, 120);
    };
    window.ynWa = function (id, tip) {
        let k = YN.Y.kisiler().find(x => x.id === id); if (k && tip === 'dogum' && YN.Y.dogumKarti) return YN.Y.dogumKarti(k); // fotoğraflı kart (DAĞ)
        if (!k || !k.tel) return tost('Veli telefonu yok.', 'warning');
        let ilk = k.ad.split(' ')[0]; ilk = ilk.charAt(0) + ilk.slice(1).toLocaleLowerCase('tr');
        let m = tip === 'dogum' ? `Merhaba 🎉 ${YN.Y.ad || ''} ailesi olarak ${ilk}'in doğum gününü kutlarız! Nice mutlu, sağlıklı yıllara 🎂`
            : `Merhaba 🌟 ${YN.Y.ad || ''}'nden yazıyoruz. ${ilk}'i bir süredir derslerde göremedik, onu özledik! Her şey yolunda mı? Uygun olduğunuzda tekrar bekliyoruz 🧡`;
        window.open('https://api.whatsapp.com/send?phone=' + telNo(k.tel) + '&text=' + encodeURIComponent(m), '_blank');
    };

    // ---- Sporcu profili (B · tam sayfa; 2026-10-21, kullanıcı: "nerede bir sporcu adı yazıyorsa üstüne tıklayınca bilgilerini,
    // kategorisini, yaşını, her şeyini düzeltebileyim ve kim bu diye bakabileyim — her yerde"). Solda kimlik, sağda özet · bilgiler
    // (✏️ Düzenle → tüm alanlar) · aidat (aidat PIN'i ile) · devam + geçmiş · kayıt işlemleri. Alanlar/kaydetme kulüp adaptöründen:
    //   kisiBul(id) · alanlar(k) → [{ id, et, tip: metin|tarih|tel|sayi|secim|not, deger, secenekler:[[değer, etiket]], ipucu }]
    //   kaydet(k, degisen) → Promise<yeni id> · ozet(k) → [[etiket, değer]] · kpiEk(k) → [{ et, deger, alt }] · islemler(k) → [{ et, alt, btn, fn, tehlike }]
    window.ynKartAc = function (id, ay) {
        css(); if (!YN.Y) return;
        let l = document.getElementById('yn-ara-liste'); if (l) { l.innerHTML = ''; l.className = ''; }
        if (YN.kart !== id) YN.takAy = YN.takGun = YN.gl = null;
        YN.kart = id; YN.kartAy = ay || null; YN.kartYil = (ay || bugun()).slice(0, 4); YN.duzen = false; YN.alanDuz = null; YN.aidatDurum = null;
        let a = document.getElementById('yn-kart'); if (!a) { a = document.createElement('div'); a.id = 'yn-kart'; a.className = 'yn-profil-arka'; document.body.appendChild(a); }
        document.addEventListener('keydown', ynKartEsc);
        ynKartCiz(); a.scrollTop = 0;
        // modüller (giriş kodu, gelişim, ok haritası…): profil nereden açılırsa açılsın yüklenir — eskiden Genel Bakış'tan açılınca yüklenmiyor, düğmeler soluk kalıyordu
        if (YN.Y.kartHazirla) { let kim = id; YN.Y.kartHazirla().then(() => { if (YN.kart === kim) ynKartYenile(); }).catch(() => {}); }
    };
    function ynKartEsc(e) { if (e.key === 'Escape' && !YN.duzen) ynKartKapat(); }
    window.ynKartKapat = function () { let a = document.getElementById('yn-kart'); if (a) a.remove(); YN.kart = null; YN.duzen = false; YN.alanDuz = null; YN.takAy = YN.takGun = YN.gl = null; document.removeEventListener('keydown', ynKartEsc); };
    window.ynKartYenile = function () { if (YN.kart && document.getElementById('yn-kart') && !YN.duzen && !YN.alanDuz) ynKartCiz(); };
    // yalnız "Kayıt işlemleri" kartları (Y.islemPanel → #ynk-panel): sunucudan gelen giriş/yarışma/program bilgisi kartın geri
    // kalanını (yazılmakta olan plan, aidat formu) silmeden yerine konur
    window.ynKartIslemYenile = function () { let k = YN.kart && ynKisi(), el = document.getElementById('ynk-panel'); if (k && el && YN.Y.islemPanel) el.outerHTML = YN.Y.islemPanel(k); };
    const ynKisi = () => YN.Y.kisiBul ? YN.Y.kisiBul(YN.kart) : YN.Y.kisiler().find(x => x.id === YN.kart);
    window.ynKisi = ynKisi; // profil düğmeleri (📷 fotoğraf) açık kişiyi alır
    function alanDeger(a) { if (a.tip === 'secim') { let s = (a.secenekler || []).find(x => String(x[0]) === String(a.deger)); return s ? s[1] : (a.deger || '—'); } if (a.tip === 'tarih') return a.deger ? String(a.deger).split('-').reverse().join('.') : '—'; return a.deger === '' || a.deger == null ? '—' : esc(a.deger); }
    function alanGirdi(a) {
        let d = a.deger == null ? '' : String(a.deger);
        if (a.tip === 'secim' && (a.secenekler || []).length <= 5) return `<div class="seg" data-alan="${a.id}" data-tip="seg">${a.secenekler.map(x => `<button type="button" data-v="${esc(x[0])}" aria-pressed="${String(x[0]) === d}" onclick="this.parentNode.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===this))">${esc(x[1])}</button>`).join('')}</div>`;
        if (a.tip === 'secim') return `<select data-alan="${a.id}">${a.secenekler.map(x => `<option value="${esc(x[0])}"${String(x[0]) === d ? ' selected' : ''}>${esc(x[1])}</option>`).join('')}</select>`;
        if (a.tip === 'not') return `<textarea data-alan="${a.id}" maxlength="500">${esc(d)}</textarea>`;
        return `<input data-alan="${a.id}" type="${a.tip === 'tarih' ? 'date' : a.tip === 'sayi' ? 'number' : a.tip === 'tel' ? 'tel' : 'text'}" value="${esc(d)}"${a.tip === 'tarih' ? ` max="${bugun()}"` : ''}>`;
    }
    // ---- 📅 Geliş + 🎯 Skor (v448, 2026-11-23, kullanıcı: "geldiği günlerin özeti, saat dilimleri; buradaki her şeye tıklayabilme, oraya gitmesi gerek") ----
    //   gelisDetay(k) → { gunler: { iso: { geldi, saat, kaynak: 'skor'|'yoklama', seri: [{ oklar, puan, saat }] } },
    //                     dersler: [{ id, ad, gunler: [0-6], bas, bit, iptal: [iso], kayitli, yapildi(iso) }] }
    //   gelisYaz(k, iso, 'g'|'y'|null, saat) → Promise · aidatYukle() → Promise<'ok'|'oturum'|'hata'> · girisIste() · gitYer(k, yer, ek)
    // Saat dilimi = o günün program dersi (kayıtlı olduğu ders önce; yoksa saati en yakın ders), ders yoksa kayıt saatinin saat başı.
    // Kaçırdı: 'gelmedi' işaretli, ya da kayıtlı dersi o gün YAPILMIŞ (başkası gelmiş) ve kendisi yok. Ders yapılmadıysa sayılmaz;
    // derse ilk geldiği günden önceki haftalar da sayılmaz (programa sonradan eklenmiş olabilir).
    const GUN_K = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'], GUN_U = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'], GUN_SIRA = [1, 2, 3, 4, 5, 6, 0];
    const YN_OZET_ALAN = { Kategori: 'grup', Grup: 'grup', 'Doğum': 'dogum', 'Katılma': 'katilma', Veli: 'veli', Telefon: 'tel', '2. veli': 'veli2', 'Sporcu kodu': '*' };
    const gunNo = t => new Date(t + 'T12:00:00').getDay(), dkS = s => { let p = String(s || '0:0').split(':'); return +p[0] * 60 + (+p[1] || 0); };
    const gunEkle = (t, n) => { let d = new Date(t + 'T12:00:00'); d.setDate(d.getDate() + n); return iso(d); };
    const tarihTR = t => +t.slice(8) + ' ' + AY_K[+t.slice(5, 7) - 1];
    const okPuan = o => { let v = String(o).toUpperCase(); return v === 'X' ? 10 : v === 'M' ? 0 : +v || 0; };
    const okOrt = l => { let n = 0, p = 0; l.forEach(x => (x.oklar || []).forEach(o => { n++; p += okPuan(o); })); return { n, p, ort: n ? p / n : null }; };
    const yz1 = v => v == null ? '—' : v.toFixed(1).replace('.', ',');
    function gelisVeri(k) {
        let Y = YN.Y, D = Y.gelisDetay ? Y.gelisDetay(k) : null, b = bugun();
        if (!D) { D = { gunler: {}, dersler: [] }; ((Y.gelisler() || {})[k.ad] || []).forEach(t => { D.gunler[t] = { geldi: true, saat: '', seri: [] }; }); }
        let gd = t => D.dersler.filter(s => s.gunler.indexOf(gunNo(t)) >= 0 && (s.iptal || []).indexOf(t) < 0);
        let bul = (l, dk) => l.filter(s => dk >= dkS(s.bas) - 45 && dk <= dkS(s.bit) + 30).sort((x, y) => Math.abs(dkS(x.bas) - dk) - Math.abs(dkS(y.bas) - dk))[0] || null;
        let gel = [], ilkDers = {};
        Object.keys(D.gunler).sort().forEach(t => {
            let r = D.gunler[t]; r.seri = r.seri || []; if (!r.geldi) return; gel.push(t);
            let l = gd(t), kay = l.filter(s => s.kayitli), dk = r.saat ? dkS(r.saat) : null;
            r.ders = (dk != null && (bul(kay, dk) || bul(l, dk))) || (kay.length === 1 && (dk == null || r.kaynak !== 'skor') ? kay[0] : null);
            r.dilim = r.ders ? r.ders.bas : r.saat ? r.saat.slice(0, 2) + ':00' : '';
            r.ek = D.dersler.some(s => s.kayitli) && !kay.length; // kayıtlı ders günü değildi
            if (r.ders && r.ders.kayitli && !ilkDers[r.ders.id]) ilkDers[r.ders.id] = t;
        });
        let kac = {}; // iso → kaçırdığı ders (programda dersi yoksa null)
        Object.keys(D.gunler).forEach(t => { if (!D.gunler[t].geldi && t <= b) kac[t] = gd(t).filter(s => s.kayitli)[0] || null; });
        D.dersler.filter(s => s.kayitli && ilkDers[s.id]).forEach(s => { for (let t = ilkDers[s.id]; t < b; t = gunEkle(t, 1)) if (s.gunler.indexOf(gunNo(t)) >= 0 && !D.gunler[t] && (s.iptal || []).indexOf(t) < 0 && s.yapildi && s.yapildi(t)) kac[t] = s; });
        let donem = n => {
            let bas = n ? gunEkle(b, -n + 1) : '0000', g = gel.filter(t => t >= bas), kc = Object.keys(kac).filter(t => t >= bas).sort(), ilk = gel[0] && gel[0] > bas ? gel[0] : n ? bas : b, ara = null;
            g.concat(g.length ? [b] : []).forEach((t, i, l) => { if (i) { let f = gunFark(l[i - 1], t); if (!ara || f > ara.f) ara = { f, a: l[i - 1], z: t, simdi: i === l.length - 1 }; } });
            return { gel: g, kac: kc, ek: g.filter(t => D.gunler[t].ek), ara, hafta: Math.max(1, (gunFark(ilk, b) + 1) / 7), oran: D.dersler.some(s => s.kayitli) && g.length + kc.length >= 3 ? Math.round(g.length / (g.length + kc.length) * 100) : null };
        };
        let cift = l => { let h = {}; l.forEach(t => { let a = gunNo(t) + '|' + D.gunler[t].dilim; (h[a] = h[a] || { g: gunNo(t), d: D.gunler[t].dilim, n: 0 }).n++; }); return Object.keys(h).map(a => h[a]).sort((x, y) => y.n - x.n || !x.d - !y.d); };
        return { D, gel, kac, donem, cift, gd, skorVar: gel.some(t => D.gunler[t].seri.length) };
    }
    const YN_DONEM = [[30, '1 ay'], [90, '3 ay'], [180, '6 ay'], [365, '1 yıl'], [0, 'Tümü']];
    function gelisHTML(k, V) {
        V = V || gelisVeri(k); let n = YN.donem == null ? 90 : YN.donem, d = V.donem(n), D = V.D, gl = YN.gl, b = bugun(), kayitli = D.dersler.some(s => s.kayitli);
        let cift = V.cift(d.gel), sik = cift.filter(c => c.n >= 2).slice(0, 3), gunAd = c => `<b>${GUN_U[c.g]}${c.d ? ' ' + c.d : ''}</b> (${c.n})`;
        let ozet = !d.gel.length ? 'Bu dönemde geldiği gün yok.' : (sik.length ? 'En çok ' + sik.map(gunAd).join(', ') + ' geliyor. ' : '') + `Haftada ortalama <b>${yz1(d.gel.length / d.hafta)}</b> gün.`;
        let say = (tip, deger, alt) => `<button type="button" aria-pressed="${!!gl && gl.tip === tip}" onclick="ynGl('${tip}')"><b>${deger}</b><small>${alt}</small></button>`;
        let sayilar = say('gel', d.gel.length, 'gün geldi') + say('kac', d.kac.length, 'ders kaçırdı') + (kayitli ? say('ek', d.ek.length, 'kendi günü dışında') : '') + say('ara', d.ara ? d.ara.f + ' gün' : '—', 'en uzun ara');
        let liste = '';
        if (gl) {
            let l = gl.tip === 'kac' ? d.kac : gl.tip === 'ek' ? d.ek : gl.tip === 'dilim' ? d.gel.filter(t => gunNo(t) === gl.g && D.gunler[t].dilim === gl.d) : d.gel;
            let bas = gl.tip === 'ara' ? (d.ara ? `${tarihTR(d.ara.a)} → ${d.ara.simdi ? 'bugün' : tarihTR(d.ara.z)} arası ${d.ara.f} gün gelmedi` : 'Yeterli kayıt yok') : gl.tip === 'kac' ? 'Kaçırdığı dersler' : gl.tip === 'ek' ? 'Kendi ders günü dışında geldiği günler' : gl.tip === 'dilim' ? `${GUN_U[gl.g]} ${gl.d || 'saati belli olmayan'} gelişleri` : 'Geldiği günler';
            if (gl.tip === 'ara') l = d.ara ? [d.ara.a].concat(d.ara.simdi ? [] : [d.ara.z]) : [];
            liste = `<div class="yn-g-liste"><div>${bas}${gl.tip === 'ara' ? '' : ' · ' + l.length}</div><div class="yn-g-cip">${l.slice().reverse().slice(0, 80).map(t => `<button type="button" class="${gl.tip === 'kac' ? 'k' : ''}" onclick="ynGunAc('${t}')">${tarihTR(t)} <small>${GUN_K[gunNo(t)]}${gl.tip === 'kac' ? (V.kac[t] ? ' ' + V.kac[t].bas : '') : D.gunler[t].dilim ? ' ' + D.gunler[t].dilim : ''}</small></button>`).join('')}</div></div>`;
        }
        // gün × saat
        let gunler = GUN_SIRA.filter(g => cift.some(c => c.g === g)), dilimler = [...new Set(cift.map(c => c.d))].sort((x, y) => (x || '99').localeCompare(y || '99')), mx = Math.max(1, ...cift.map(c => c.n));
        let isi = cift.length ? `<table class="yn-isi"><thead><tr><th></th>${gunler.map(g => `<th>${GUN_K[g]}</th>`).join('')}</tr></thead><tbody>${dilimler.map(s => `<tr><th>${s || 'saat ?'}</th>${gunler.map(g => { let c = cift.find(x => x.g === g && x.d === s); return `<td>${c ? `<button type="button" aria-pressed="${!!gl && gl.tip === 'dilim' && gl.g === g && gl.d === s}" aria-label="${GUN_U[g]} ${s || 'saati belli değil'}: ${c.n} kez" style="background:rgba(63,191,127,${(0.18 + 0.62 * c.n / mx).toFixed(2)})" onclick="ynDilim(${g},'${s}')">${c.n}</button>` : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table><div class="yn-t-lej"><span>Saat = o günkü dersin başlangıcı; derse denk gelmiyorsa kayıt saati.${dilimler.indexOf('') >= 0 ? ' “saat ?” = saati yazılmamış.' : ''}</span></div>` : '<div class="yn-bos">Kayıt yok.</div>';
        // takvim (bu ay hiç gelmediyse son geldiği ay açılır)
        let m = YN.takAy, sonAy = V.gel.length ? V.gel[V.gel.length - 1].slice(0, 7) : '';
        if (!m) m = sonAy && sonAy < b.slice(0, 7) ? sonAy : b.slice(0, 7);
        let [yy, mm] = m.split('-').map(Number), bos = (new Date(yy, mm - 1, 1).getDay() + 6) % 7, son = new Date(yy, mm, 0).getDate(), hc = '';
        for (let i = 0; i < bos; i++) hc += '<span></span>';
        for (let i = 1; i <= son; i++) {
            let t = m + '-' + String(i).padStart(2, '0'), r = D.gunler[t], kd = V.gd(t).filter(s => s.kayitli)[0], geldi = r && r.geldi, kc = t in V.kac;
            let c = geldi ? 'g' : kc ? 'y' : t > b ? (kd ? 'f d' : 'f') : '', et = geldi ? r.dilim : kd && (t >= b || kc) ? kd.bas : '';
            hc += `<button type="button" class="${c}${t === b ? ' bg' : ''}${YN.takGun === t ? ' sec' : ''}" onclick="ynGunAc('${t}')" aria-label="${i} ${AY_UZUN_TR[mm - 1]}${geldi ? ': geldi ' + r.dilim : kc ? ': gelmedi' : ''}"><b>${i}</b><em>${et}</em></button>`;
        }
        let ayN = V.gel.filter(t => t.slice(0, 7) === m).length, ayK = Object.keys(V.kac).filter(t => t.slice(0, 7) === m).length;
        let takvim = `<div class="yn-t-ust"><button class="ap-btn" onclick="ynAyAc('${ayEkle(m, -1)}',1)" aria-label="Önceki ay">‹</button><span><b>${AY_UZUN_TR[mm - 1]} ${yy}</b><small>${ayN} gün geldi${ayK ? ' · ' + ayK + ' kaçırdı' : ''}</small></span><button class="ap-btn" onclick="ynAyAc('${ayEkle(m, 1)}',1)" aria-label="Sonraki ay">›</button></div><div class="yn-t">${GUN_SIRA.map(g => `<span>${GUN_K[g]}</span>`).join('')}${hc}</div><div class="yn-t-lej"><span><i style="background:var(--ap-iyi)"></i>geldi</span><span><i style="background:var(--ap-kotu-z);border:1px solid var(--ap-kotu)"></i>gelmedi</span>${kayitli ? '<span><i style="border:1px dashed var(--ap-soluk)"></i>gelecek dersi</span>' : ''}</div>`;
        return `<div class="ap-panel" id="yn-b-gelis"><h3><b>📅 Geldiği günler ve saatler${typeof yeniRozet === 'function' ? ' ' + yeniRozet() : ''}</b><span>güne, sayıya, saate dokun</span></h3>
            <div class="yn-g-seg yn-pdf-gizle" role="group" aria-label="Dönem">${YN_DONEM.map(x => `<button type="button" aria-pressed="${x[0] === n}" onclick="YN.donem=${x[0]}; ynGelisCiz()">${x[1]}</button>`).join('')}</div>
            <p class="yn-g-ozet">${ozet}</p><div class="yn-g-say">${sayilar}</div>${liste}
            <div class="yn-g-iki"><div>${takvim}${YN.takGun ? gunHTML(k, V, YN.takGun) : ''}</div><div><h4>Hangi gün, hangi saatte<span>${(YN_DONEM.find(x => x[0] === n) || ['', ''])[1]}</span></h4>${isi}</div></div></div>`;
    }
    const okSinif = o => { let v = okPuan(o); return String(o).toUpperCase() === 'M' ? '' : v >= 9 ? 's' : v >= 7 ? 'k' : v >= 5 ? 'm' : v >= 3 ? 'z' : 'b'; };
    function gunHTML(k, V, t) {
        let Y = YN.Y, D = V.D, r = D.gunler[t], b = bugun(), kd = V.gd(t).filter(s => s.kayitli), p = t.split('-'), bas = `${+p[2]} ${AY_UZUN_TR[+p[1] - 1]} ${p[0]} ${GUN_U[gunNo(t)]}`, kc = t in V.kac;
        let etk = r && r.geldi ? '<span class="ap-etk i">✓ Geldi</span>' : kc ? '<span class="ap-etk k">✗ Gelmedi</span>' : t > b ? '<span class="ap-etk m">gelecek</span>' : '<span class="ap-etk">kayıt yok</span>';
        let ic = '';
        if (r && r.geldi) ic += `<p>${r.saat ? `⏰ <b>${esc(r.saat)}</b> ${r.kaynak === 'skor' ? 'ilk skoru' : 'yoklama kaydı'} · ` : ''}${r.ders ? `Ders: <b>${esc(r.ders.ad)} ${r.ders.bas}–${r.ders.bit}</b>${r.ders.kayitli ? '' : ' (kayıtlı olmadığı ders)'}` : 'Programdaki bir derse denk gelmiyor'}</p>`;
        else if (kd.length) ic += `<p>Dersi: <b>${kd.map(s => esc(s.ad) + ' ' + s.bas + '–' + s.bit).join(', ')}</b>${!r && kc ? ' · ders yapıldı, bu sporcunun kaydı yok' : ''}</p>`;
        else if (!r) ic += '<p>Bu gün kayıtlı dersi yok.</p>';
        if (r && r.seri.length) {
            let o = okOrt(r.seri), en = Math.max(...r.seri.map(x => okOrt([x]).p)), tum = YN.seriTum === t;
            ic += `<p>🎯 <b>${r.seri.length} seri</b> · ${o.n} ok · ok başı <b>${yz1(o.ort)}</b> · en iyi seri <b>${en}</b></p><div class="yn-gd-s">${r.seri.slice(0, tum ? 99 : 6).map(x => `<div><small>${x.saat || ''}</small><span class="yn-ok">${(x.oklar || []).map(v => `<i class="${okSinif(v)}">${esc(v)}</i>`).join('')}</span><b>${okOrt([x]).p}</b></div>`).join('')}</div>${r.seri.length > 6 && !tum ? `<button class="ap-link" style="margin-top:8px;min-height:32px" onclick="YN.seriTum='${t}'; ynGelisCiz()">${r.seri.length - 6} seri daha</button>` : ''}`;
        }
        let yaz = Y.gelisYaz && t <= b && !(r && r.seri.length) ? `${r && r.geldi ? '' : `<button class="ap-btn iyi" onclick="ynGunYaz('${t}','g')">✓ Geldi yap</button>`}${r && !r.geldi ? '' : `<button class="ap-btn" onclick="ynGunYaz('${t}','y')">✗ Gelmedi yap</button>`}${r ? `<button class="ap-btn" onclick="ynGunYaz('${t}',null)">Kaydı kaldır</button>` : ''}` : '';
        return `<div class="yn-gd" id="yn-gd"><div class="yn-gd-b"><b>${bas}</b>${etk}</div>${ic}<div class="yn-gd-d yn-pdf-gizle">${yaz}${Y.gitYer && t <= b ? `<button class="ap-btn" onclick="ynYer('yoklama','${t}')">📋 O günün yoklaması</button>` : ''}${Y.gitYer && r && r.seri.length ? '<button class="ap-btn" onclick="ynYer(\'skor\')">🎯 Skorları düzelt</button>' : ''}<button class="ap-btn" onclick="YN.takGun=null; ynGelisCiz()">Kapat</button></div></div>`;
    }
    function skorHTML(k, V) {
        if (!V.skorVar) return '';
        let gun = V.gel.map(t => ({ t, l: V.D.gunler[t].seri, o: okOrt(V.D.gunler[t].seri) })).filter(x => x.o.n); if (!gun.length) return '';
        let hepsi = l => okOrt([].concat(...l.map(x => x.l))), son = gun.slice(-10), mx = Math.max(...son.map(x => x.o.ort), 0.1), tum = hepsi(gun), s3 = hepsi(gun.slice(-3)), o3 = hepsi(gun.slice(-6, -3)), f = gun.length >= 6 ? s3.ort - o3.ort : null;
        let enS = null; gun.forEach(x => x.l.forEach(y => { let p = okOrt([y]).p; if (!enS || p > enS.p) enS = { p, t: x.t }; }));
        return `<div class="ap-panel" id="yn-b-skor"><h3>🎯 Skor <span>güne dokun → o günün serileri</span></h3>
            <p class="yn-g-ozet">Ok başı ortalama <b>${yz1(tum.ort)}</b> · ${tum.n} ok, ${gun.length} atış günü.${f == null ? '' : ` Son 3 atış günü <b>${yz1(s3.ort)}</b>, önceki 3 gün ${yz1(o3.ort)} ${Math.abs(f) < 0.1 ? '(benzer)' : f > 0 ? '↑' : '↓'}.`}</p>
            <div class="yn-sk">${son.map(x => `<button type="button" onclick="ynGunAc('${x.t}')" aria-label="${tarihTR(x.t)}: ok başı ${yz1(x.o.ort)}"><b>${yz1(x.o.ort)}</b><i style="height:${Math.round(x.o.ort / mx * 76)}px"></i><small>${+x.t.slice(8)}.${x.t.slice(5, 7)}</small></button>`).join('')}</div>
            ${gun.slice(-4).reverse().map(x => `<button type="button" class="yn-sat" onclick="ynGunAc('${x.t}')"><b>${tarihTR(x.t)} ${GUN_K[gunNo(x.t)]}</b><span>${x.l.length} seri · ${x.o.n} ok</span><b>${yz1(x.o.ort)} ›</b></button>`).join('')}
            <div class="ap-alt yn-pdf-gizle"><button class="ap-link" style="min-height:36px" onclick="ynGunAc('${enS.t}')">En iyi seri ${enS.p} · ${tarihTR(enS.t)}</button>${YN.Y.gitYer ? '<button class="ap-btn" onclick="ynYer(\'skor\')">Skorları düzelt</button>' : ''}</div></div>`;
    }
    // ---- dokunma / gitme ----
    window.ynGelisCiz = function () { let el = document.getElementById('yn-b-gelis'), k = YN.kart && ynKisi(); if (el && k) el.outerHTML = gelisHTML(k); };
    window.ynBolum = function (ad, sec) { let e = document.querySelector(sec || '#yn-b-' + ad); if (!e) return; e.scrollIntoView({ behavior: 'smooth', block: sec ? 'center' : 'start' }); e.classList.remove('yn-parla'); void e.offsetWidth; e.classList.add('yn-parla'); };
    window.ynGunAc = function (t) { YN.takGun = t; YN.takAy = t.slice(0, 7); ynGelisCiz(); ynBolum('', '#yn-gd'); };
    window.ynAyAc = function (m, yerinde) { YN.takAy = m; YN.takGun = null; ynGelisCiz(); if (!yerinde) ynBolum('', '#yn-b-gelis .yn-t'); };
    window.ynGl = function (tip, donem) { if (donem != null) YN.donem = donem; YN.gl = donem == null && YN.gl && YN.gl.tip === tip ? null : { tip }; ynGelisCiz(); if (donem != null) ynBolum('gelis'); };
    window.ynDilim = function (g, d, donem) { if (donem != null) YN.donem = donem; let x = YN.gl; YN.gl = donem == null && x && x.tip === 'dilim' && x.g === g && x.d === d ? null : { tip: 'dilim', g, d }; ynGelisCiz(); ynBolum('gelis'); };
    window.ynYer = function (yer, ek) { let k = ynKisi(); if (k && YN.Y.gitYer) YN.Y.gitYer(k, yer, ek); };
    window.ynOdemeAc = function (m) { YN.kartYil = m.slice(0, 4); YN.kartAy = m; ynKartCiz(); ynBolum('aidat'); };
    window.ynAlanAc = function (id) {
        let k = ynKisi(); if (!k || !YN.Y.kaydet || !(YN.Y.alanlar(k) || []).some(x => x.id === id)) return ynBolum('bilgi');
        YN.alanDuz = id; ynKartCiz(); ynBolum('', '#yn-a-' + id);
        let e = document.querySelector('#yn-a-' + id + ' input,#yn-a-' + id + ' select,#yn-a-' + id + ' textarea'); if (e) e.focus({ preventScroll: true });
    };
    window.ynAidatGit = function () {
        if (gizliMi()) window.paraGoster(true);
        ynBolum('aidat'); if (YN.aidatDurum === 'oturum' && YN.Y.girisIste) return YN.Y.girisIste(); if (YN.aidatDurum === 'hata') return ynAidatYukle();
        let e = document.getElementById('yn-kart-pin'); if (e) e.focus({ preventScroll: true });
    };
    // Aidat verisi gelmemişse profil kendisi ister (eskiden sonsuza dek "yükleniyor" yazıyordu: oturum düşmüş ya da senkron bitmemiş)
    window.ynAidatYukle = function () {
        if (!YN.Y.aidatYukle || YN.aidatDurum === 'yukleniyor') return; YN.aidatDurum = 'yukleniyor'; let kim = YN.kart;
        YN.Y.aidatYukle().catch(() => 'hata').then(r => { if (YN.kart !== kim) return; YN.aidatDurum = r; ynKartYenile(); });
    };
    window.ynGunYaz = async function (t, s) {
        let k = ynKisi(); if (!k || !YN.Y.gelisYaz) return; let V = gelisVeri(k), kd = V.gd(t).filter(x => x.kayitli)[0], r = V.D.gunler[t];
        try { await YN.Y.gelisYaz(k, t, s, (r && r.saat) || (kd && kd.bas) || '12:00'); tost(s === 'g' ? '✓ ' + tarihTR(t) + ' geldi' : s === 'y' ? tarihTR(t) + ' gelmedi' : tarihTR(t) + ' kaydı kaldırıldı', s === 'g' ? 'success' : 'warning'); }
        catch (e) { tost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        sonra();
    };
    function ynKartCiz() {
        let a = document.getElementById('yn-kart'), Y = YN.Y; if (!a) return;
        let k = ynKisi();
        if (!k) { a.innerHTML = '<div class="ap yn-profil"><div class="yn-p-ust"><button class="ap-btn" onclick="ynKartKapat()">← Geri</button></div><div class="yn-bos">Sporcu bulunamadı (silinmiş ya da adı değişmiş olabilir).</div></div>'; return; }
        let V = gelisVeri(k), G = V.gel, b = bugun(), ay = b.slice(0, 7), sonG = G.length ? G[G.length - 1] : null;
        let ayGelis = m => G.filter(t => t.slice(0, 7) === m).length, son3 = [0, -1, -2].reduce((t, n) => t + ayGelis(ayEkle(ay, n)), 0);
        let aidatHazir = !Y.aidatHazir || Y.aidatHazir() || YN.aidatDurum === 'ok', gizli = gizliMi(), aidatAcik = (Y.aidatAcik ? Y.aidatAcik() : true) && aidatHazir && !gizli, A = Y.aidat;
        if (aidatAcik && A && A.hazirla) A.hazirla(ay);
        if (!aidatHazir && Y.aidatYukle && !YN.aidatDurum) ynAidatYukle();
        let yas = k.yas != null ? k.yas : k.dogum ? Math.floor((Date.now() - new Date(k.dogum + 'T12:00:00')) / (365.25 * 864e5)) : null;
        let durum = (k.pasif ? '<span class="ap-etk k">Pasif</span>' : '<span class="ap-etk i">Aktif</span>') + (k.turAd ? ` <span class="ap-etk m">${esc(k.turAd)}</span>` : '') + (k.muaf && !gizli ? ' <span class="ap-etk m">Aidattan muaf</span>' : '');
        // aidat: bu yıl ödenmemiş (borç sayılan) aylar
        let acikAy = 0, hucre = '', yil = YN.kartYil;
        let basl = aidatAcik && typeof apBaslangic === 'function' ? apBaslangic(A, k, G[0] || null) : null, basAy = basl ? basl.ay : null;
        let ayDurum = m => { let r = A.kayit(k.ad, m), n = ayGelis(m); if (r && r.odendi) return ['od', r.tutar ? tl(r.tutar) : 'paket']; if (apDondu(r)) return ['dondu', '❄️ donmuş']; if (k.muaf) return ['muaf', 'muaf']; if ((basAy && basAy > m) || m > ay) return ['bos', '—']; if (k.pasif && !n) return ['bos', 'pasif']; if (!k.katilma && !n) return ['bos', '—']; return ['bor', 'yok']; };
        if (aidatAcik) [0, -1, -2, -3, -4, -5].forEach(n => { if (ayDurum(ayEkle(ay, n))[0] === 'bor') acikAy++; });
        let borAylar = []; if (aidatAcik) for (let n = 0; n < 12; n++) { let m = ayEkle(ay, -n); if (ayDurum(m)[0] === 'bor') borAylar.unshift(m); }
        if (aidatAcik) for (let i = 1; i <= 12; i++) { let m = yil + '-' + String(i).padStart(2, '0'), d = ayDurum(m), n = ayGelis(m); hucre += `<button class="${d[0]}${YN.kartAy === m ? ' sec' : ''}" onclick="ynKartAySec('${m}')" aria-label="${ayKisa(m)} ${yil}: ${d[1]}${n ? ', ' + n + ' ders' : ''}"><small>${ayKisa(m)}</small><b>${d[1]}</b><em>${n ? n + ' ders' : '·'}</em></button>`; }
        let tile = (cls, et, deger, alt, fn) => `<button type="button" class="${cls}" onclick="${fn}"><small>${et}</small><b class="ap-num">${deger}</b><span>${alt}</span></button>`;
        let dn = V.donem(90), enC = V.cift(dn.gel).filter(c => c.d)[0], gecN = ayGelis(ayEkle(ay, -1)), aDur = YN.aidatDurum;
        let tiles = tile('', 'Son geliş', sonG ? gunYaz(gunFark(sonG, b)) : '—', sonG ? GUN_U[gunNo(sonG)] + ' · ' + sonG.split('-').reverse().join('.') : 'yoklama kaydı yok', sonG ? `ynGunAc('${sonG}')` : "ynBolum('gelis')")
            + tile('iyi', 'Bu ay', ayGelis(ay) + ' ders', 'geçen ay ' + gecN + ' · son 3 ayda ' + son3, `ynAyAc('${ay}')`)
            + (enC ? tile('', 'Genelde geldiği', GUN_K[enC.g] + ' ' + enC.d, 'son 3 ayda ' + enC.n + ' kez', `ynDilim(${enC.g},'${enC.d}',90)`) : '')
            + (dn.oran != null ? tile(dn.oran >= 75 ? 'iyi' : dn.oran >= 50 ? 'uyari' : 'kotu', 'Derse katılım', '%' + dn.oran, dn.kac.length ? 'son 3 ayda ' + dn.kac.length + ' ders kaçırdı' : 'son 3 ayda hiç kaçırmadı', "ynGl('kac',90)") : '')
            + (gizli ? tile('', 'Aidat', window.paraGozSVG(false), 'gizli · dokun, göster', 'ynAidatGit()') : !aidatAcik ? tile('', 'Aidat', aidatHazir ? '🔒' : aDur === 'oturum' ? '🔑' : aDur === 'hata' ? '⚠️' : '…', aidatHazir ? 'dokun, aidat PIN\'ini gir' : aDur === 'oturum' ? 'dokun, giriş yap' : aDur === 'hata' ? 'alınamadı · dokun, yeniden dene' : 'yükleniyor', 'ynAidatGit()') : k.muaf ? tile('', 'Aidat', 'Muaf', 'ödeme beklenmiyor', 'ynAidatGit()') : acikAy ? tile('kotu', 'Aidat · açık', tl(acikAy * A.aylik(k)), acikAy + ' ay ödenmemiş (son 6 ay)', 'ynAidatGit()') : tile('iyi', 'Aidat', 'Güncel', 'son 6 ayda açık yok', 'ynAidatGit()'))
            + (Y.kpiEk ? Y.kpiEk(k) : []).map(x => tile('', x.et, x.deger, x.alt, x.alan ? `ynAlanAc('${x.alan}')` : "ynBolum('skor')")).join('');
        // aidat paneli
        let aidat;
        if (gizli) aidat = '<div class="yn-bos">Maddi bilgiler gizli.</div><button class="ap-btn ana" onclick="paraGoster(true)">Göster</button>';
        else if (!aidatHazir) aidat = YN.aidatDurum === 'oturum' ? `<div class="yn-bos">🔑 Bu cihazda oturum kapanmış; aidat bilgisi girişten sonra gelir.</div>${Y.girisIste ? '<button class="ap-btn ana" onclick="YN.Y.girisIste()">Giriş yap</button> ' : ''}<button class="ap-btn" onclick="ynAidatYukle()">↻ Yeniden dene</button>` : YN.aidatDurum === 'hata' ? '<div class="yn-bos">Aidat bilgisi alınamadı. Bağlantını kontrol et.</div><button class="ap-btn ana" onclick="ynAidatYukle()">↻ Yeniden dene</button>' : '<div class="yn-bos">Aidat bilgisi yükleniyor…</div>';
        else if (!aidatAcik) aidat = `<div class="yn-bos">🔒 Aidat bilgileri aidat PIN'i ile görünür.</div><div class="ap-filtre yn-pdf-gizle"><input type="password" id="yn-kart-pin" placeholder="Aidat PIN'i" autocomplete="off" style="max-width:180px" onkeydown="if(event.key==='Enter') ynKartPin()"><button class="ap-btn ana" onclick="ynKartPin()">🔓 Göster</button>${typeof akDugme === 'function' ? akDugme('kart') : ''}</div>`;
        else {
            let form = '';
            if (YN.kartAy && YN.kartAy.slice(0, 4) === yil) {
                let m = YN.kartAy, r = A.kayit(k.ad, m) || {}, gun = apOdemeGunu(r) || (m === ay ? b : m + '-' + String(Math.min(28, new Date().getDate())).padStart(2, '0'));
                if (gun > b) gun = b;
                form = `<div class="ap-form" style="margin-top:10px" role="group" aria-label="${ayKisa(m)} ödeme">
                    <label>${ayKisa(m)} ${yil} · ödeme günü<input type="date" id="yn-k-gun" value="${gun}" max="${b}"></label>
                    <label>Tutar<input type="number" id="yn-k-tutar" value="${r.tutar || A.aylik(k, m) || ''}" inputmode="numeric" style="width:110px"></label>
                    <label class="genis">Not<input type="text" id="yn-k-not" value="${esc(apDondu(r) ? '' : r.notMetin || '')}" maxlength="200" placeholder="ör. geç ödedi, elden"></label>
                    <button class="ap-btn iyi" onclick="ynKartKaydet()">✓ Ödendi kaydet</button>${apDondu(r) ? `<button class="ap-btn" onclick="ynKartTemizle()">Dondurmayı kaldır</button>` : r.odendi || r.notMetin ? `<button class="ap-btn" onclick="ynKartTemizle()">Ödenmedi yap</button>` : ''}${!r.odendi && !apDondu(r) && Y.aidatDondur ? `<button class="ap-btn" onclick="ynKartDondur(['${m}'])" title="Bu ay ödeme beklenmez, borç sayılmaz">❄️ Dondurulmuş</button>` : ''}${Y.kaydet && m !== basAy ? `<button class="ap-btn" onclick="ynKartBaslangic('${m}')" title="Katılma tarihi ${ayKisa(m)} ${m.slice(0, 4)} olur; öncesi borç sayılmaz">📌 Bu aydan başladı</button>` : ''}<button class="ap-btn" onclick="YN.kartAy=null; ynKartCiz()">Vazgeç</button></div>`;
            }
            // muaf + aidat başlangıcı (2026-10-23, kullanıcı: "sporcu kartının aidat bölümünde muaf olarak da işaretleyebileyim")
            let basMetin = !basl ? 'henüz ödeme / ders yok' : basl.kaynak === 'katilma' && k.katilma && k.katilma.slice(8, 10) !== '01' ? (+k.katilma.slice(8, 10)) + ' ' + ayKisa(basl.ay) + ' ' + basl.ay.slice(0, 4) + ' dersinden' : ayKisa(basl.ay) + ' ' + basl.ay.slice(0, 4) + (basl.kaynak === 'katilma' ? ' · katılma tarihi' : basl.kaynak === 'odeme' ? ' · ilk ödemeden' : ' · ilk dersten');
            let ayar = Y.kaydet ? `<div class="yn-aidat-ayar yn-pdf-gizle"><button class="ap-btn${k.muaf ? ' ana' : ''}" aria-pressed="${!!k.muaf}" onclick="ynKartMuaf(${k.muaf ? 'false' : 'true'})">🎗️ ${k.muaf ? 'Muaf ✓ (kaldır)' : 'Muaf yap'}</button><button class="ap-btn" onclick="ynKartDeneme()" title="Deneme ya da başlangıç dersi ücretsiz; aidat bir sonraki dersten başlar">🎟️ Deneme / başlangıç dersi</button>${borAylar.length && Y.aidatDondur ? `<button class="ap-btn" onclick="ynKartDondur(${esc(JSON.stringify(borAylar))})" title="Gelmediği / pasife almayı unuttuğun aylar: borç sayılmaz">❄️ Ödenmemiş ${borAylar.length} ayı dondur</button>` : ''}<span>Aidat başlangıcı: <b>${basMetin}</b><small>Yanlışsa başladığı aya dokun → 📌 Bu aydan başladı</small></span>${kartOdemeDuzeni(A, k)}</div>` : '';
            aidat = ayar + `<div class="ap-alt yn-pdf-gizle" style="margin:0 0 8px"><span>Bir aya dokun → ödendi / ödenmedi / ❄️ dondurulmuş</span><span style="display:flex;gap:6px;align-items:center"><button class="ap-btn" onclick="YN.kartYil=String(+YN.kartYil-1); YN.kartAy=null; ynKartCiz()" aria-label="Önceki yıl">‹</button><b class="ap-num">${yil}</b><button class="ap-btn" onclick="YN.kartYil=String(+YN.kartYil+1); YN.kartAy=null; ynKartCiz()" aria-label="Sonraki yıl">›</button></span></div><div class="yn-aylar">${hucre}</div>${form}${Y.gitYer ? `<div class="ap-alt yn-pdf-gizle"><span></span><button class="ap-btn" onclick="ynYer('aidat')">💳 Aidat ekranında aç</button></div>` : ''}`;
        }
        // devam + geçmiş (yoklama, ödemeler, katılma — en yeni üstte)
        let aylar6 = [-5, -4, -3, -2, -1, 0].map(n => ayEkle(ay, n)), dm = Math.max(1, ...aylar6.map(ayGelis));
        let devam = aylar6.map(m => `<button type="button" onclick="ynAyAc('${m}')" aria-label="${ayKisa(m)}: ${ayGelis(m)} gün, takvimi aç"><b class="ap-num">${ayGelis(m)}</b><i style="height:${Math.round(ayGelis(m) / dm * 48)}px"></i><small>${ayKisa(m)}</small></button>`).join('');
        let olay = G.slice(-6).map(t => ({ t, m: 'Derse geldi' + (V.D.gunler[t] && V.D.gunler[t].dilim ? ' · ' + V.D.gunler[t].dilim : ''), fn: `ynGunAc('${t}')` }));
        if (aidatAcik) for (let n = 0; n < 12; n++) { let m = ayEkle(ay, -n), r = A.kayit(k.ad, m); if (r && r.odendi) olay.push({ t: apOdemeGunu(r) || m + '-01', m: AY_UZUN_TR[+m.slice(5, 7) - 1] + ' aidatı ödendi' + (r.tutar ? ' · ' + tl(r.tutar) : '') + (r.notMetin ? ' · ' + r.notMetin : ''), fn: `ynOdemeAc('${m}')` }); }
        if (k.katilma) olay.push({ t: k.katilma, m: 'Kulübe katıldı', fn: "ynAlanAc('katilma')" });
        olay.sort((x, y) => y.t.localeCompare(x.t));
        let gecmis = olay.length ? olay.slice(0, 10).map(o => `<button type="button" class="yn-olay" onclick="${o.fn}"><time class="ap-num">${o.t.split('-').reverse().join('.')}</time><span>${esc(o.m)}</span></button>`).join('') : '<div class="yn-bos">Kayıt yok.</div>';
        // bilgiler
        let alanlar = (Y.alanlar ? Y.alanlar(k) : []).filter(x => !(gizli && !YN.duzen && x.id === 'muaf'));
        let bilgi = `<div class="yn-alanlar">${alanlar.map(x => `<div class="yn-alan${x.tip === 'not' ? ' tam' : ''}" id="yn-a-${x.id}"><label>${esc(x.et)}</label>${YN.duzen || YN.alanDuz === x.id ? alanGirdi(x) : Y.kaydet ? `<button type="button" class="deger" onclick="ynAlanAc('${x.id}')" aria-label="${esc(x.et)}: düzelt">${alanDeger(x)}</button>` : `<div class="deger">${alanDeger(x)}</div>`}${(YN.duzen || YN.alanDuz === x.id) && x.ipucu ? `<small>${esc(x.ipucu)}</small>` : ''}${!YN.duzen && YN.alanDuz === x.id ? '<div class="yn-alan-d"><button class="ap-btn ana" onclick="ynKartBilgiKaydet()">Kaydet</button><button class="ap-btn" onclick="YN.alanDuz=null; ynKartCiz()">Vazgeç</button></div>' : ''}</div>`).join('')}</div>`;
        let oklar = !YN.duzen && Y.okPanel ? Y.okPanel(k) : '';
        let bilgiPanel = `<div class="ap-panel" id="yn-b-bilgi"><h3>Bilgiler <span>${YN.duzen ? 'değiştir → Kaydet' : 'düzeltmek için satıra dokun'}</span></h3>${bilgi}</div>`;
        let islemler = (Y.islemler ? Y.islemler(k) : []).map(x => `<div class="satir"><span><b>${esc(x.et)}</b><small>${esc(x.alt || '')}</small></span><button class="ap-btn${x.tehlike ? ' tehlike' : ''}" onclick="${x.fn}">${x.btn}</button></div>`).join('');
        let tel = k.tel ? telNo(k.tel) : '', bas = k.ad.split(/\s+/).filter(Boolean).slice(0, 2).map(s => s[0]).join('');
        let ozet = (Y.ozet ? Y.ozet(k) : []).filter(x => x[1] !== '' && x[1] != null);
        let alt = [k.grupAd, yas != null ? yas + ' yaş' : '', k.cinsiyetAd, k.yay].filter(Boolean).map(esc).join(' · ');
        a.innerHTML = `<div class="ap yn-profil" id="yn-kart-ic" role="dialog" aria-modal="true" aria-label="${esc(k.ad)} profili">
            <div class="yn-p-ust yn-pdf-gizle"><button class="ap-btn" onclick="ynKartKapat()" aria-label="Geri">← <span class="yn-uz">Geri</span></button><span class="yn-p-yol">${Y.gitYer ? `<button type="button" onclick="ynYer('grup')">${esc(k.grupAd || '')}</button>` : esc(k.grupAd || '')} › <b>${esc(k.ad)}</b></span>
                <span class="yn-p-sag">${YN.duzen ? `<button class="ap-btn" onclick="YN.duzen=false; ynKartCiz()">Vazgeç</button><button class="ap-btn ana" onclick="ynKartBilgiKaydet()">💾 Kaydet</button>` : `${Y.kaydet ? '<button class="ap-btn ana" aria-label="Düzenle" onclick="YN.duzen=true; YN.alanDuz=null; ynKartCiz(); ynBolum(\'bilgi\')">✏️ <span class="yn-uz">Düzenle</span></button>' : ''}<button class="ap-btn" onclick="ynPdf(document.getElementById('yn-kart-ic'), 'sporcu-' + ${JSON.stringify(k.ad).replace(/"/g, '&quot;')})" aria-label="PDF">📄 <span class="yn-uz">PDF</span></button>`}</span>
                ${YN.duzen ? '' : `<nav class="yn-p-atla" aria-label="Bölümler">${[['ozet', 'Özet'], ['aidat', '💳 Aidat'], ['gelis', '📅 Geliş'], ...(V.skorVar ? [['skor', '🎯 Skor']] : []), ...(oklar ? [['oklar', '🏹 Oklar']] : []), ['bilgi', '📝 Bilgiler'], ...(Y.ekPanel ? [['gelisim', '📈 Gelişim']] : []), ['islem', '⚙️ İşlemler']].map(x => `<button type="button" onclick="ynBolum('${x[0]}')">${x[1]}</button>`).join('')}</nav>`}</div>
            <div class="yn-p-izgara">
                <aside class="yn-p-kimlik">
                    <div class="ap-panel yn-p-kart"><div class="yn-av"${k.fotoK ? ` data-foto-k="${esc(k.fotoK)}" data-foto-y="1"` : ""}${k.foto ? ` style="background:url('${esc(k.foto)}') center/cover;color:transparent"` : ""}>${esc(bas)}${Y.fotoDegistir ? `<button class="yn-av-foto yn-pdf-gizle" onclick="YN.Y.fotoDegistir(ynKisi())" aria-label="Fotoğrafı değiştir">📷</button>` : ""}</div><h2>${esc(k.ad)}</h2><div class="yn-p-alt">${alt}</div><div>${durum}</div></div>
                    ${ozet.length ? `<div class="ap-panel"><dl class="yn-dl">${ozet.map(x => `<dt>${esc(x[0])}</dt><dd>${Y.kaydet && !YN.duzen && YN_OZET_ALAN[x[0]] ? `<button type="button" onclick="${YN_OZET_ALAN[x[0]] === '*' ? "ynBolum('islem')" : `ynAlanAc('${YN_OZET_ALAN[x[0]]}')`}">${esc(x[1])}</button>` : esc(x[1])}</dd>`).join('')}</dl></div>` : ''}
                    <div class="yn-p-hizli yn-pdf-gizle">${tel ? `<a class="ap-btn" href="tel:+${tel}" style="text-decoration:none;text-align:center">📞 Ara</a><button class="ap-btn" onclick="window.open('https://api.whatsapp.com/send?phone=${tel}','_blank')">💬 WhatsApp</button>` : '<span class="ap-etk u" style="grid-column:1/-1;text-align:center">Veli telefonu yok</span>'}
                        ${Y.veliLink ? `<button class="ap-btn ana yn-veli-link" style="grid-column:1/-1;min-height:48px" onclick="YN.Y.veliLink(ynKisi())">🔗 Veliye link gönder</button>` : ''}
                        ${Y.pasifYap ? `<button class="ap-btn${k.pasif ? ' iyi' : ''}" style="grid-column:1/-1" onclick="ynKartPasif(${k.pasif ? 'false' : 'true'})">${k.pasif ? '▶ Aktif et' : '⏸ Pasife al'}</button>` : ''}</div>
                </aside>
                <main class="yn-p-icerik">
                    ${YN.duzen ? '<div class="yn-p-bant">✏️ Düzenleme modu — alanları değiştir, sonra üstten <b>💾 Kaydet</b>. İsim ya da kategori değişirse tüm geçmişi (skor, yoklama, aidat) taşınır.</div>' : ''}
                    ${YN.duzen ? bilgiPanel + (Y.dersPanel ? Y.dersPanel(k) : '') : `<div class="ap-kpi yn-kutu" id="yn-b-ozet">${tiles}</div>`}
                    <div class="ap-iki">
                        <div class="ap-panel" id="yn-b-aidat"><h3>Aidat · ${yil} <span>yeşil ödendi · kırmızı ödenmedi</span></h3>${aidat}</div>
                        <div class="ap-panel"><h3>Devam · son 6 ay <span>aya dokun → takvim</span></h3><div class="yn-devam">${devam}</div><h3 style="margin-top:14px">Geçmiş <span>satıra dokun → oraya git</span></h3><div class="yn-gecmis">${gecmis}</div></div>
                    </div>
                    ${YN.duzen ? '' : gelisHTML(k, V) + skorHTML(k, V) + oklar}
                    ${YN.duzen ? '' : bilgiPanel + (Y.ekPanel ? `<div id="yn-b-gelisim" style="display:flex;flex-direction:column;gap:12px">${Y.ekPanel(k)}</div>` : '')}
                    <div id="yn-b-islem">${Y.islemPanel ? Y.islemPanel(k) : islemler ? `<div class="yn-tehlike yn-pdf-gizle"><h4>Kayıt işlemleri</h4>${islemler}</div>` : ''}</div>
                </main>
            </div>
        </div>`;
    }
    window.ynKartCiz = ynKartCiz; // profil düğmeleri (Düzenle, yıl, Vazgeç) çağırır
    const AY_UZUN_TR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    window.ynKartAySec = function (m) { YN.kartAy = YN.kartAy === m ? null : m; ynKartCiz(); setTimeout(() => { let e = document.getElementById('yn-k-not'); if (e) e.focus(); }, 30); };
    async function sonra() { try { if (typeof apYenile === 'function' && AP.el && document.body.contains(AP.el)) apYenile(); } catch (e) {} try { if (YN.el && document.body.contains(YN.el)) ynCiz(YN.el); } catch (e) {} try { if (YN.Y.sonra) YN.Y.sonra(); } catch (e) {} ynKartCiz(); }
    window.ynKartBilgiKaydet = async function () {
        let k = ynKisi(), Y = YN.Y; if (!k || !Y.kaydet) return;
        let eski = {}; (Y.alanlar(k) || []).forEach(x => { eski[x.id] = x.deger == null ? '' : String(x.deger); });
        let yeni = {}, kap = document.getElementById('yn-kart-ic');
        kap.querySelectorAll('[data-alan]').forEach(e => { let v = e.dataset.tip === 'seg' ? ((e.querySelector('[aria-pressed="true"]') || {}).dataset || {}).v : e.value; if (v == null) v = ''; v = String(v).trim(); if (v !== eski[e.dataset.alan]) yeni[e.dataset.alan] = v; });
        if (!Object.keys(yeni).length) { YN.duzen = false; YN.alanDuz = null; return ynKartCiz(); }
        if (yeni.dogum && yeni.dogum > bugun()) return tost('Doğum tarihi gelecekte olamaz.', 'error');
        let btn = kap.querySelector(YN.alanDuz ? '.yn-alan-d .ana' : '.yn-p-sag .ana'); if (btn) { btn.disabled = true; btn.textContent = 'Kaydediliyor…'; }
        try { let id = await Y.kaydet(k, yeni); if (id) YN.kart = id; YN.duzen = false; YN.alanDuz = null; tost('✓ Bilgiler kaydedildi', 'success'); }
        catch (e) { tost('Kaydedilemedi: ' + (e && e.message ? e.message : 'bağlantıyı kontrol et') + ' — hiçbir şey değişmedi.', 'error'); if (btn) { btn.disabled = false; btn.textContent = '💾 Kaydet'; } return; }
        sonra();
    };
    window.ynKartKaydet = async function () {
        let k = ynKisi(); if (!k || !YN.kartAy) return;
        let gun = (document.getElementById('yn-k-gun') || {}).value || bugun(), tutar = parseInt((document.getElementById('yn-k-tutar') || {}).value, 10) || 0, notMetin = ((document.getElementById('yn-k-not') || {}).value || '').trim() || null;
        if (gun > bugun()) return tost('Ödeme günü gelecekte olamaz.', 'error');
        if (!tutar) return tost('Tutarı yaz.', 'warning');
        try { await YN.Y.aidat.kaydet([{ kisi: k, ay: YN.kartAy, tutar, odemeTarihi: gun, notMetin }]); tost('✓ ' + ayKisa(YN.kartAy) + ' ödendi olarak kaydedildi', 'success'); YN.kartAy = null; }
        catch (e) { tost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        sonra();
    };
    window.ynKartMuaf = async function (muaf) {
        let k = ynKisi(); if (!k || !YN.Y.kaydet) return;
        if (!confirm(muaf ? k.ad + ' aidattan muaf yapılsın mı?\n\nÖdeme beklenmez, ödemeyenler / eski borç listelerinden ve tahsilat oranından düşer.' : k.ad + ' için muaf kaldırılsın mı? Tekrar ödeme beklenir.')) return;
        try { let id = await YN.Y.kaydet(k, { muaf: muaf ? '1' : '0' }); if (id) YN.kart = id; tost(muaf ? '🎗️ ' + k.ad + ' aidattan muaf' : k.ad + ' artık muaf değil', 'success'); }
        catch (e) { tost('Kaydedilemedi: ' + (e && e.message ? e.message : 'bağlantıyı kontrol et'), 'error'); }
        sonra();
    };
    window.ynKartBaslangic = async function (m) {
        let k = ynKisi(); if (!k || !YN.Y.kaydet) return;
        if (!confirm(k.ad + ' kulübe ' + ayKisa(m) + ' ' + m.slice(0, 4) + ' ayında başladı olarak kaydedilsin mi?\n\nKatılma tarihi 01.' + m.slice(5) + '.' + m.slice(0, 4) + ' olur; daha önceki aylar borç sayılmaz.')) return;
        try { let id = await YN.Y.kaydet(k, { katilma: m + '-01' }); if (id) YN.kart = id; YN.kartAy = null; tost('📌 Aidat ' + ayKisa(m) + ' ' + m.slice(0, 4) + ' ayından başlıyor', 'success'); }
        catch (e) { tost('Kaydedilemedi: ' + (e && e.message ? e.message : 'bağlantıyı kontrol et'), 'error'); }
        sonra();
    };
    // 🎟️ v580 Deneme / başlangıç dersi (kullanıcı: "bir ders başlangıç ya da deneme dersi ise aidata ekle, bir sonraki dersi başlangıç olarak görmek gerekiyor").
    // Seçilen gün ücretsiz; aidat başlangıcı (katılma tarihi) = o günden sonraki ilk geliş, yoksa ertesi gün. Öncesi borç sayılmaz.
    window.ynKartDeneme = function () {
        let k = ynKisi(); if (!k || !YN.Y.kaydet) return;
        let G = (gelisVeri(k).gel || []).slice().sort(), b = bugun(), vars = G.find(g => g <= b) || b; // v581: deneme = İLK yazılı ders (kullanıcı: "deneme dersi tek ders, ilk geldiği ilk yazılı ders")
        let eski = document.getElementById('yn-deneme'); if (eski) eski.remove();
        let d = document.createElement('div'); d.id = 'yn-deneme';
        d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:16px';
        d.innerHTML = '<div style="background:var(--ap-kart,#fff);color:var(--ap-yazi,#111);border-radius:16px;padding:18px;max-width:380px;width:100%;font-family:inherit">'
            + '<b style="font-size:17px">🎟️ ' + esc(k.ad) + ' · deneme / başlangıç dersi</b>'
            + '<div style="font-size:13px;opacity:.8;margin:6px 0 10px">Bu ders ücretsiz sayılır. Aidat <b>bir sonraki dersten</b> başlar; öncesi borç sayılmaz.</div>'
            + '<label style="font-size:13px;font-weight:700">Deneme dersi (tek ders) · ' + (G.length ? 'ilk yazılı dersi seçili' : 'yazılı dersi yok') + '</label>'
            + '<input type="date" id="yn-deneme-t" max="' + b + '" value="' + vars + '" style="width:100%;font-size:16px;padding:10px;border-radius:10px;border:1.5px solid #ccc;margin-top:4px">'
            + '<div id="yn-deneme-s" style="font-size:13px;margin-top:8px"></div>'
            + '<div style="display:flex;gap:8px;margin-top:14px"><button class="ap-btn" style="flex:1;min-height:44px" id="yn-deneme-v">Vazgeç</button><button class="ap-btn ana" style="flex:1;min-height:44px" id="yn-deneme-k">🎟️ Kaydet</button></div></div>';
        document.body.appendChild(d);
        let inp = d.querySelector('#yn-deneme-t'), sonraki = t => { let n = G.find(g => g > t); if (n) return n; let x = new Date(t + 'T12:00:00'); x.setDate(x.getDate() + 1); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
        let tr = t => { let p = t.split('-'); return (+p[2]) + ' ' + ayKisa(p[0] + '-' + p[1]) + ' ' + p[0]; };
        let goster = () => { let t = inp.value; d.querySelector('#yn-deneme-s').innerHTML = t ? 'Aidat başlangıcı: <b>' + tr(sonraki(t)) + '</b>' + (G.some(g => g > t) ? ' (sonraki dersi)' : ' (sonraki ders)') : ''; };
        inp.addEventListener('input', goster); goster();
        d.querySelector('#yn-deneme-v').onclick = () => d.remove();
        d.addEventListener('click', e => { if (e.target === d) d.remove(); });
        d.querySelector('#yn-deneme-k').onclick = async () => {
            let t = inp.value; if (!t) return; let bas = sonraki(t); d.remove();
            try { let id = await YN.Y.kaydet(k, { katilma: bas }); if (id) YN.kart = id; YN.kartAy = null; tost('🎟️ Deneme dersi ' + tr(t) + ' · aidat ' + tr(bas) + ' dersinden başlıyor', 'success'); }
            catch (e) { tost('Kaydedilemedi: ' + (e && e.message ? e.message : 'bağlantıyı kontrol et'), 'error'); }
            sonra();
        };
    };
    window.ynKartDondur = async function (aylar) {
        let k = ynKisi(); if (!k || !YN.Y.aidatDondur || !aylar || !aylar.length) return;
        let ad = aylar.map(m => ayKisa(m) + ' ' + m.slice(0, 4)).join(', ');
        if (!confirm(k.ad + ' · ' + ad + ' dondurulmuş olarak işaretlensin mi?\n\nBu aylarda ödeme beklenmez, borç sayılmaz. Sonradan para girersen normal ödeme olarak ciroya yazılır.')) return;
        try { for (const m of aylar) await YN.Y.aidatDondur(k, m); tost('❄️ ' + aylar.length + ' ay dondurulmuş', 'success'); YN.kartAy = null; }
        catch (e) { tost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        sonra();
    };
    window.ynKartTemizle = async function () {
        let k = ynKisi(); if (!k || !YN.kartAy || !YN.Y.aidatTemizle) return;
        let don = apDondu(YN.Y.aidat.kayit(k.ad, YN.kartAy));
        if (!confirm(k.ad + ' · ' + ayKisa(YN.kartAy) + ' ' + YN.kartAy.slice(0, 4) + (don ? ' dondurması kaldırılsın mı (tekrar ödeme beklenir)?' : ' ödemesi silinsin mi (ödenmedi olur)?'))) return;
        try { await YN.Y.aidatTemizle(k, YN.kartAy); tost(ayKisa(YN.kartAy) + (don ? ' dondurma kaldırıldı' : ' ödenmedi yapıldı'), 'warning'); YN.kartAy = null; }
        catch (e) { tost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        sonra();
    };
    window.ynKartPasif = async function (pasif) {
        let k = ynKisi(); if (!k) return;
        if (!confirm(pasif ? k.ad + ' pasife alınsın mı?\n\nDerslere eklenmez, ödemeyenler listesinden düşer. Aidat geçmişi ve kayıtları silinmez; istediğin zaman "Aktif et" ile geri alırsın.' : k.ad + ' tekrar aktif edilsin mi?')) return;
        try { await YN.Y.pasifYap(k, pasif); tost(pasif ? k.ad + ' pasife alındı' : k.ad + ' tekrar aktif', pasif ? 'warning' : 'success'); }
        catch (e) { tost('Kaydedilemedi: bağlantıyı kontrol et.', 'error'); }
        sonra();
    };
    window.ynKartPin = async function () {
        let e = document.getElementById('yn-kart-pin'), pin = e ? e.value.trim() : ''; if (!pin) return tost('PIN gir.', 'warning');
        let ok = await YN.Y.aidatKilitAc(pin).catch(() => false);
        if (!ok) { if (e) { e.value = ''; e.focus(); } return; }
        sonra();
    };
    // Her yerden: sporcu adı taşıyan öğe data-sporcu="grup|ad" → dokununca profil (satırın kendi tıklamasından önce yakalanır)
    document.addEventListener('click', function (e) {
        if (window.ynDisDelege) return; // DAĞ: app.js kendi yakalar (modül geç yüklenir)
        let el = e.target && e.target.closest ? e.target.closest('[data-sporcu]') : null; if (!el || !YN.Y) return;
        e.preventDefault(); e.stopPropagation(); ynKartAc(el.getAttribute('data-sporcu'));
    }, true);

    // ---- ekran PDF'i: ekranda nasıl görünüyorsa öyle (html2canvas → jsPDF, A4 sayfalara bölünür) ----
    const yukle = src => new Promise((ok, hata) => { let s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = hata; document.head.appendChild(s); });
    window.ynPdf = async function (el, dosya) {
        if (!el) return;
        tost('PDF hazırlanıyor…', 'info');
        try {
            if (typeof html2canvas !== 'function') await yukle('https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js');
            let J = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
            if (!J) { await yukle('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'); J = window.jspdf.jsPDF; }
            el.classList.add('yn-pdf-cekim'); el.setAttribute('data-yn-pdf', '1');
            let gen = Math.max(el.scrollWidth, 360), zemin = getComputedStyle(el).backgroundColor || '#14171c';
            let c = await html2canvas(el, { scale: 2, backgroundColor: zemin, useCORS: true, logging: false, windowWidth: Math.max(gen + 40, document.documentElement.clientWidth),
                onclone: function (doc) { let e = doc.querySelector('[data-yn-pdf="1"]'), p = e; while (p && p !== doc.body) { p.style.overflow = 'visible'; p.style.maxHeight = 'none'; if (p !== e) p.style.height = 'auto'; p = p.parentElement; } } });
            el.classList.remove('yn-pdf-cekim'); el.removeAttribute('data-yn-pdf');
            let pdf = new J({ orientation: 'p', unit: 'mm', format: 'a4' }), W = 210, H = 297, k = c.width / W, sayfaPx = Math.floor(H * k);
            for (let y = 0, i = 0; y < c.height; y += sayfaPx, i++) {
                let h = Math.min(sayfaPx, c.height - y), p = document.createElement('canvas'); p.width = c.width; p.height = h;
                let g = p.getContext('2d'); g.fillStyle = zemin; g.fillRect(0, 0, p.width, h); g.drawImage(c, 0, y, c.width, h, 0, 0, c.width, h);
                if (i) pdf.addPage();
                pdf.setFillColor(20, 23, 28); pdf.rect(0, 0, W, H, 'F');
                pdf.addImage(p.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, W, h / k);
            }
            let ad = (YN.Y && YN.Y.ad ? YN.Y.ad.replace(/[^\wğüşöçıİĞÜŞÖÇ]+/g, '-') + '-' : '') + dosya + '-' + bugun() + '.pdf';
            pdf.save(ad);
            tost('PDF indirildi', 'success');
        } catch (e) { el.classList.remove('yn-pdf-cekim'); el.removeAttribute('data-yn-pdf'); tost('PDF oluşturulamadı.', 'error'); }
    };
})();
