/* ================================================================================================
   🎤 BİL BAKALIM! — Karışık Sınıf › Oyunlar teması 'gizlikelime' (v607, 2026-12-22; eski Gizli Kelime, Faz 16).
   Kullanıcı: "gizli kelime oyununu da geliştirelim" → 3 taslaktan "A · Bil Bakalım şovu"; kelimeler: "hepsi kalsın,
   çocuk kelimeleri eklensin" (tests/e2e/_cikti/fikir/kelime-A-sov.png).
   OYUN: televizyon yarışması sahnesi. Ampullü tabelada gizli kelimenin harfleri ters dönük panolar. Eşiği geçen her ok bir
   panoyu çevirir (10/X iki pano). Sunucu (kulübün tilki karakteri) konuşur, seyirci alkışlar. Sınıf tahmin eder, koç şıkka
   dokunur (🔔 BİLDİM! zili isteğe bağlı heyecan). Doğru → bütün panolar döner, konfeti, kelimenin bilgisi. Yanlış → şık çizilir.
   ZORLUK (v646): Kolay (eski oyun) · Normal · Zor (varsayılan) · Usta → ZORLUK tablosu; ipucu ve tahmin harf açıldıkça gelir.
   KELİME SETİ: 🧠 Zor (40, bilmece ipuçlu) · 🧒 Çocuk (hayvan, yiyecek, uzay, spor, taşıt, doğa, kolay okçuluk) · 🏹 Okçuluk (eski 74 terim, bilgileriyle)
   · 🔀 Karışık. Set ve eşik kalıcı ('dag_km_gk_ayar_<konum>').
   KABUK: gkSahneKur · gkGuncelle · gkSeri · gkAnlik · gkGeriYukle · gkSporcu
   DURUM 'dag_km_gizlikelime_<konum>' günlük (tarih değişince sıfır).
   ================================================================================================ */
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const W = 1280, H = 720;
    const K = window.kmKit;
    const sec = (a) => a[Math.floor(Math.random() * a.length)];
    const karistir = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    function bugun() { return typeof bugunISO === 'function' ? bugunISO() : new Date().toISOString().slice(0, 10); }
    function konum() { return (typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) ? _kmAktifKonum : 'varsayilan'; }
    function okDeger(v) { v = String(v); return v === 'X' ? 10 : v === 'M' ? 0 : (+v || 0); }
    const harf = (w) => Array.from(w);

    /* ---------- SES ---------- */
    let AC = null;
    function sesAcik() { try { return localStorage.getItem('dag_km_oyun_sessiz') !== '1' && localStorage.getItem('dag_gk_ses') !== '0'; } catch (e) { return true; } }
    function ses(t) {
        if (!sesAcik()) return;
        try {
            AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const n = AC.currentTime;
            const ton = (f, d, tip, v, f2, g0) => { const o = AC.createOscillator(), g = AC.createGain(), b = n + (g0 || 0); o.type = tip || 'sine'; o.frequency.setValueAtTime(f, b); if (f2) o.frequency.exponentialRampToValueAtTime(f2, b + d); g.gain.setValueAtTime(v || .15, b); g.gain.exponentialRampToValueAtTime(.001, b + d); o.connect(g).connect(AC.destination); o.start(b); o.stop(b + d + .02); };
            const alkis = (sure, v) => { const len = Math.floor(AC.sampleRate * sure), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) { const t = i / len; d[i] = (Math.random() * 2 - 1) * (Math.random() < .3 ? 1 : .25) * (1 - t) * Math.min(1, t * 12); } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = buf; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = .6; g.gain.value = v || .25; s.connect(f).connect(g).connect(AC.destination); s.start(n); };
            ({
                cevir: () => { ton(700, .06, 'square', .05); ton(1180, .22, 'triangle', .1, null, .05); },
                zil: () => { ton(1320, .5, 'sine', .14); ton(1760, .45, 'sine', .1, null, .12); ton(1320, .4, 'sine', .1, null, .26); },
                iska: () => ton(300, .25, 'sine', .07, 150),
                yanlis: () => { ton(180, .55, 'sawtooth', .09); ton(150, .55, 'square', .05); },
                dogru: () => { [523, 659, 784, 1046].forEach((f, i) => ton(f, .3, 'triangle', .13, null, i * .11)); ton(1318, .7, 'triangle', .12, null, .44); alkis(2.2, .28); },
                sec: () => ton(880, .07, 'square', .05)
            })[t]();
        } catch (e) { }
    }

    /* ---------- KELİMELER ---------- */
    // 🧠 Zor kelimeler (v646): ipuçları bilmece gibi, doğrudan söylemez
    const ZORLAR = [
        ["PUSULA","esya","🧭","Yolunu kaybeden ona bakar, o hep aynı yönü gösterir.","Pusulanın iğnesi küçük bir mıknatıstır; Dünya da kocaman bir mıknatıs gibi onu çeker."],
        ["MIKNATIS","esya","🧲","Eli yok ama demiri tutar, bırakmaz.","Mıknatısın aynı uçları birbirini iter, farklı uçları birbirini çeker."],
        ["TELESKOP","esya","🔭","Uzaktakini burnunun dibine getirir.","Galileo, Jüpiter'in dört büyük uydusunu 1610'da teleskopla gördü."],
        ["MİKROSKOP","esya","🔬","Gözün göremediğini kocaman yapar.","Mikroskopla bir damla göl suyunda yüzen minicik canlılar görülebilir."],
        ["PARAŞÜT","esya","🪂","Gökten inerken açılmazsa işin zor.","Paraşüt havayı içine doldurup düşüşü yavaşlatır."],
        ["TERAZİ","esya","⚖️","İki kolu var, hangisi ağırsa o taraf aşağı iner.","Terazi adaletin de simgesidir."],
        ["KUMBARA","esya","🐷","Karnı doldukça sevinirsin, ağzı hep açıktır.","Kumbaraya her gün 1 lira atan, bir yılda 365 lira biriktirir."],
        ["TAKVİM","esya","📅","Her gün biraz eskir, yılbaşında yenisi gelir.","Dört yılda bir şubat 29 gün çeker; buna artık yıl denir."],
        ["HARİTA","esya","🗺️","Dağları var tırmanılmaz, denizleri var yüzülmez.","Haritalarda mavi çoğunlukla suyu gösterir."],
        ["KÖPRÜ","esya","🌉","Üstünden geçersin, altından su geçer.","Çanakkale'deki 1915 Çanakkale Köprüsü dünyanın en uzun asma köprülerindendir."],
        ["DEĞİRMEN","esya","🌾","Rüzgâr ya da su onu döndürür, o da un yapar.","Yel değirmenlerinin kanatları rüzgârla döner."],
        ["PİRAMİT","esya","🔺","Çölde duran, binlerce yıllık üçgen dev.","Mısır'daki Büyük Piramit yaklaşık 4500 yıl önce yapıldı."],
        ["KEMAN","esya","🎻","Çeneyle tutulur, yayla çalınır; ama ok atmaz!","Kemanın da bir yayı vardır; telleri çoğunlukla at kılındandır."],
        ["MERDİVEN","esya","🪜","Hem yukarı çıkar hem aşağı iner, yerinden kıpırdamaz.","Asansörle değil onunla çıkmak kalbi güçlendirir."],
        ["ŞEMSİYE","esya","☂️","Yağmurda açar ama çiçek değildir.","Şemsiye ilk zamanlarda güneşten korunmak için kullanılırdı."],
        ["BUKALEMUN","zorhayvan","🦎","Rengini değiştirir, gözleri ayrı yönlere bakar.","Bukalemunun dili, vücudundan uzun olabilir."],
        ["FLAMİNGO","zorhayvan","🦩","Tek ayak üstünde uyur, yediği yüzünden pembedir.","Flamingolar gri doğar; yedikleri küçük canlılar onları pembeleştirir."],
        ["KARINCA","zorhayvan","🐜","Kendinden kat kat ağırını taşır, hep sıraya girer.","Karıncalar birbirine koku bırakarak yol gösterir."],
        ["AKREP","zorhayvan","🦂","Kuyruğundan korkulur, saatte de bir tane vardır.","Akrepler mor ötesi ışıkta parlar."],
        ["YARASA","zorhayvan","🦇","Baş aşağı uyur, karanlıkta sesiyle görür.","Yarasa uçabilen tek memelidir."],
        ["SALYANGOZ","zorhayvan","🐌","Evini hiç terk etmez, geçtiği yerde iz bırakır.","Salyangozun binlerce minicik dişi vardır."],
        ["KÖSTEBEK","zorhayvan","🕳️","Yerin altında tünel kazar, gözleri pek görmez.","Köstebek bir gecede metrelerce tünel kazabilir."],
        ["DENİZATI","zorhayvan","🌊","Adında at var ama nal takmaz; yavruyu babası taşır.","Denizatında yavruları babanın karnındaki kese büyütür."],
        ["ÇEKİRGE","zorhayvan","🦗","Küçücüktür ama boyunun kat kat uzağına sıçrar.","Bazı çekirge türlerinin kulağı karnındadır."],
        ["LEYLEK","zorhayvan","🐦","Bacada oturur, kışın sıcak ülkeye taşınır.","Leylekler gagalarını tıkırdatarak anlaşır."],
        ["ÖRÜMCEK","zorhayvan","🕷️","Evini kendi örer, sekiz ayağı var ama çorap giymez.","Örümcek ipi aynı kalınlıktaki çelik kadar güçlü olabilir."],
        ["KASIRGA","zordoga","🌪️","Döne döne gelir, gözü vardır ama görmez.","Kasırganın tam ortası, yani gözü, sakindir."],
        ["DEPREM","zordoga","🏚️","Yerin altından gelir, avizeyi sallar.","Depremde kural: çök, kapan, tutun!"],
        ["BUZDAĞI","zordoga","🧊","Asıl büyüğü suyun altında saklıdır.","Buzdağının yaklaşık onda dokuzu suyun altındadır."],
        ["GÖLGE","zordoga","👤","Güneşte peşinden gelir, karanlıkta kaybolur.","Gölgen öğlen en kısa, sabah ve akşam uzundur."],
        ["YANKI","zordoga","🗣️","Dağa bağırırsan sana aynı sözü söyler.","Yankı, sesin bir yere çarpıp geri dönmesidir."],
        ["ŞİMŞEK","zordoga","⚡","Önce o görünür, gürültüsü sonra gelir.","Işık sesten çok daha hızlıdır; o yüzden önce görür, sonra duyarız."],
        ["MEVSİM","zordoga","🍂","Yılda dört kez değişir, kıyafetini de değiştirir.","Mevsimler Dünya'nın ekseni eğik olduğu için oluşur."],
        ["LABİRENT","hayal","🌀","İçine giren çıkışı arar, her köşe birbirine benzer.","Bazı labirentlerden, elini hep aynı duvarda tutarak çıkabilirsin."],
        ["HAZİNE","hayal","💰","Korsanlar gömer, haritada X işaretiyle gösterilir.","Batık gemilerde hâlâ bulunmamış altınlar olduğu düşünülüyor."],
        ["DEDEKTİF","hayal","🕵️","İzleri takip eder, büyüteci elinden düşmez.","Herkesin parmak izi farklıdır; suçlular böyle bulunabilir."],
        ["SİHİRBAZ","hayal","🎩","Şapkasından tavşan çıkarır, sırrını söylemez.","Sihirbazlar bir numarayı aylarca çalışır."],
        ["PALYAÇO","hayal","🤡","Burnu kırmızı, işi güldürmek.","Palyaçoların yüz boyası her birinde farklıdır."],
        ["ŞİFRE","hayal","🔐","Bilen girer, bilmeyen kapıda kalır.","Uzun ve kimsenin tahmin edemeyeceği şifre en iyisidir."],
        ["TİYATRO","hayal","🎭","Perde açılır, herkes susar, sonunda alkış kopar.","Antik tiyatrolarda en arkadaki bile sahnedeki sesi duyabilirdi."]
    ];
    // Yalnız çeldirici olan kelimeler (yanlış şıklar cevapla aynı uzunlukta olsun diye)
    const BANKA = 'ARABA AYNA BALIK BAHÇE BALON BARDAK BAYRAK BİBER BİSİKLET BÖCEK BULMACA CEKET CEVİZ ÇANTA ÇATAL ÇORAP ÇORBA ÇİKOLATA DALGA DAĞCI DEFTER DOLAP DOMATES DOKTOR DÜDÜK EJDERHA EKMEK ELDİVEN FINDIK FIRIN FIRÇA FIRTINA FİLİKA GARSON GAZETE GECELİK GİTAR GÖMLEK GÖZLÜK HALAY HAMSTER HAMBURGER HOROZ IHLAMUR ISPANAK İĞNE İNCİR İSKELE KAKTÜS KALEM KAMYON KANEPE KAPTAN KARAVAN KARTAL KASTANYE KAŞIK KAYISI KEMER KESTANE KILIÇ KİRAZ KİRPİ KİTAP KOLTUK KOVBOY KÖPEK KÖPÜK KUMSAL KURABİYE KURBAĞA KUTUP KUZGUN KÜREK LAMBA LASTİK LAVABO MAKARNA MANDALİNA MARTI MASAL MAYMUN MISIR MOTOSİKLET MUTFAK NEHİR OKYANUS ORKESTRA OYUNCAK ÖĞRETMEN PAPATYA PAPAĞAN PASTA PATATES PATİKA PENCERE PERDE PEYNİR PİLOT PLANÖR RADYO RESSAM ROBOT RÜZGAR SABUN SALATA SALINCAK SANDALET SANDALYE SANDIK SARIMSAK SAKSAĞAN SERÇE SİNEMA SOĞAN SÜPÜRGE ŞAPKA ŞEFTALİ TABAK TAVUK TELEFON TELEVİZYON TEPSİ TRAKTÖR TRAMVAY VAGON VAPUR YASTIK YAPRAK YELKEN YORGAN YUMURTA ZEYTİN AYAKKABI BİLGİSAYAR BUZDOLABI KARPUZCU KARTOPU KIRLANGIÇ MÜHENDİS KERTENKELE HAVLU KAZAK KUŞAK MASA KAPI KEDİ KOYUN İNEK EŞEK ÖRDEK TİLKİ KURT AYI KUŞ TOP KAR BAL ÇAY SÜT AĞAÇ DENİZ GÖL ADA KUM'.split(' ');
    // Çocuk seti: [KELİME, kategori, emoji, ipucu, bilgi]
    const COCUK = [
        ['ZÜRAFA', 'hayvan', '🦒', 'Uzun boynuyla ağaç tepesindeki yaprakları yer.', 'Zürafa dünyanın en uzun boylu hayvanıdır. Dili bile yarım metre kadar!'],
        ['PENGUEN', 'hayvan', '🐧', 'Uçamaz ama çok iyi yüzer; siyah beyaz giyinmiş gibidir.', 'Penguenler buzlu denizlerde yaşar, suyun altında kuş gibi "uçar".'],
        ['AHTAPOT', 'hayvan', '🐙', 'Sekiz kolu var, kaçarken mürekkep püskürtür.', 'Ahtapotun üç kalbi vardır ve rengini saniyeler içinde değiştirebilir.'],
        ['KAPLAN', 'hayvan', '🐯', 'Turuncu, siyah çizgili, kocaman bir kedi.', 'Her kaplanın çizgileri farklıdır; tıpkı bizim parmak izimiz gibi.'],
        ['FİL', 'hayvan', '🐘', 'Hortumu ve kocaman kulakları var.', 'Fil karada yaşayan en büyük hayvandır; hortumuyla su içer, selam verir.'],
        ['TAVŞAN', 'hayvan', '🐰', 'Uzun kulaklı, havuç seven, zıplayan hayvan.', 'Tavşanın dişleri hiç durmadan uzar, bu yüzden hep bir şeyler kemirir.'],
        ['KAPLUMBAĞA', 'hayvan', '🐢', 'Evini sırtında taşır, çok yavaş yürür.', 'Bazı kaplumbağalar 100 yıldan uzun yaşar!'],
        ['YUNUS', 'hayvan', '🐬', 'Denizde yaşayan, çok akıllı ve oyuncu bir memeli.', 'Yunuslar birbirine ıslıkla isim takar ve öyle seslenir.'],
        ['ASLAN', 'hayvan', '🦁', '"Ormanlar kralı" denir, gür bir yelesi var.', 'Aslanın kükremesi 8 kilometre öteden duyulabilir.'],
        ['BAYKUŞ', 'hayvan', '🦉', 'Geceleri uyanık, başını arkasına kadar çevirebilen kuş.', 'Baykuşlar o kadar sessiz uçar ki av onları hiç duymaz.'],
        ['KELEBEK', 'hayvan', '🦋', 'Önce tırtıldı, sonra rengârenk kanatları çıktı.', 'Kelebekler tadı ayaklarıyla alır!'],
        ['TİMSAH', 'hayvan', '🐊', 'Kocaman ağzı, sivri dişleri var; nehirde pusuya yatar.', 'Timsahlar dinozorlar zamanından beri yaşıyor.'],
        ['KANGURU', 'hayvan', '🦘', 'Yavrusunu karnındaki cepte taşır, zıplayarak gider.', 'Kanguru bir zıplayışta otobüs boyu kadar yol alabilir.'],
        ['ZEBRA', 'hayvan', '🦓', 'Siyah beyaz çizgili, ata benzeyen hayvan.', 'Zebranın çizgileri sinekleri şaşırtır, sürüyü kalabalık gösterir.'],
        ['SİNCAP', 'hayvan', '🐿️', 'Kabarık kuyruklu, ağaçta yaşayan fındık meraklısı.', 'Sincaplar kış için fındık saklar ama bazılarının yerini unutur; oradan yeni ağaçlar çıkar!'],
        ['ARI', 'hayvan', '🐝', 'Çiçekten çiçeğe uçar, bal yapar.', 'Bir kavanoz bal için arılar milyonlarca çiçeği dolaşır.'],
        ['ÇİLEK', 'yiyecek', '🍓', 'Kırmızı, küçük, üstünde minik çekirdekleri var.', 'Çileğin çekirdekleri dışında olan tek meyvedir.'],
        ['KARPUZ', 'yiyecek', '🍉', 'Yazın yenen, dışı yeşil içi kırmızı kocaman meyve.', 'Karpuzun neredeyse tamamı sudur; serinletmesi bundan.'],
        ['MUZ', 'yiyecek', '🍌', 'Sarı kabuklu, maymunların sevdiği meyve.', 'Muzlar ağaçta değil, kocaman bir otun üstünde büyür.'],
        ['PİZZA', 'yiyecek', '🍕', 'Dilim dilim kesilen, peynirli fırın yemeği.', 'Pizza İtalya\'dan bütün dünyaya yayıldı.'],
        ['DONDURMA', 'yiyecek', '🍦', 'Soğuk bir tatlı; külahta da yenir.', 'Maraş dondurması o kadar sıkıdır ki bıçakla kesilir!'],
        ['ELMA', 'yiyecek', '🍎', 'Kırmızı ya da yeşil olur, ısırınca kıtır kıtır.', 'Elma suda batmaz, yüzer; içinde hava vardır.'],
        ['PORTAKAL', 'yiyecek', '🍊', 'Turuncu, C vitamini dolu, kışın çok yenir.', 'Portakal rengi adını bu meyveden alır.'],
        ['ÜZÜM', 'yiyecek', '🍇', 'Salkım salkım büyür, kurusuna kuru üzüm denir.', 'Bir salkımda 100\'den fazla üzüm tanesi olabilir.'],
        ['HAVUÇ', 'yiyecek', '🥕', 'Turuncu bir sebze; tavşanlar bayılır.', 'Havuç göz sağlığına iyi gelir.'],
        ['LİMON', 'yiyecek', '🍋', 'Sarı ve çok ekşi; limonata yapılır.', 'Limonun içindeki asitle küçük bir ampul bile yakılabilir!'],
        ['ROKET', 'uzay', '🚀', 'Ateş püskürterek uzaya fırlayan araç.', 'Roketler saatte 40 bin kilometre hıza çıkabilir.'],
        ['GEZEGEN', 'uzay', '🪐', 'Dünya da bunlardan biri; Güneş\'in etrafında döner.', 'Güneş sisteminde 8 gezegen var; en büyüğü Jüpiter.'],
        ['YILDIZ', 'uzay', '⭐', 'Geceleri gökyüzünde pırıl pırıl parlar.', 'Güneş de aslında bir yıldızdır; bize en yakın olanı.'],
        ['ASTRONOT', 'uzay', '🧑‍🚀', 'Uzay giysisiyle uzaya giden kişi.', 'Uzayda yerçekimi olmadığı için astronotlar uyurken bile yüzer.'],
        ['GÜNEŞ', 'uzay', '☀️', 'Bize ışık ve sıcaklık veren dev yıldız.', 'Güneş\'in ışığı Dünya\'ya 8 dakikada ulaşır.'],
        ['UZAYLI', 'uzay', '👽', 'Başka bir gezegenden gelen hayali canlı.', 'Bilim insanları uzayda yaşam izleri arıyor ama henüz bir uzaylı bulunmadı.'],
        ['METEOR', 'uzay', '☄️', 'Gökten düşen taş; "kayan yıldız" da denir.', 'Kayan yıldızlar aslında atmosferde yanan küçük taşlardır.'],
        ['FUTBOL', 'spor', '⚽', 'On birer kişilik takımlar topu kaleye sokmaya çalışır.', 'Futbol dünyada en çok oynanan spordur.'],
        ['BASKETBOL', 'spor', '🏀', 'Top zıplatılarak potaya atılır.', 'Basketbolu bir öğretmen, öğrencileri kışın içeride oynasın diye buldu.'],
        ['YÜZME', 'spor', '🏊', 'Havuzda ya da denizde kulaç atarak yapılır.', 'Yüzme vücudun neredeyse bütün kaslarını çalıştırır.'],
        ['MADALYA', 'spor', '🥇', 'Yarışmada derece alanların boynuna takılır.', 'Olimpiyat altın madalyası aslında çoğunlukla gümüştür, üstü altın kaplanır!'],
        ['KUPA', 'spor', '🏆', 'Şampiyonlar onu havaya kaldırır.', 'Bazı kupalar o kadar ağırdır ki iki kişi taşır.'],
        ['KAYKAY', 'spor', '🛹', 'Dört tekerlekli tahtanın üstünde kayılır.', 'Kaykay 2020\'de olimpiyat sporu oldu.'],
        ['TENİS', 'spor', '🎾', 'Raketle sarı top filenin üstünden karşıya atılır.', 'Tenis topu tüylüdür, havada daha iyi dönsün diye.'],
        ['TREN', 'tasit', '🚂', 'Raylar üstünde giden, vagonları olan taşıt.', 'En hızlı trenler saatte 600 kilometreye yaklaşır.'],
        ['UÇAK', 'tasit', '✈️', 'Kanatlarıyla gökyüzünde uçan büyük taşıt.', 'Uçaklar bulutların üstünde, yaklaşık 10 kilometre yükseklikte uçar.'],
        ['GEMİ', 'tasit', '🚢', 'Denizde giden kocaman taşıt.', 'Bazı yolcu gemileri bir şehir kadar büyüktür; içinde havuz bile var.'],
        ['HELİKOPTER', 'tasit', '🚁', 'Tepesindeki pervaneyle havada asılı durabilir.', 'Helikopter geri geri ve yan yan da uçabilir.'],
        ['İTFAİYE', 'tasit', '🚒', 'Kırmızı, merdivenli; yangını söndürmeye koşar.', 'İtfaiyecinin telefon numarası 112.'],
        ['OTOBÜS', 'tasit', '🚌', 'Bir sürü yolcuyu birden taşıyan uzun araç.', 'İki katlı otobüsler Londra\'nın simgesidir.'],
        ['DENİZALTI', 'tasit', '🛳️', 'Suyun altında giden gemi.', 'Denizaltılar suya dalmak için tanklarına su doldurur.'],
        ['GÖKKUŞAĞI', 'doga', '🌈', 'Yağmurdan sonra gökte çıkan rengârenk kuşak.', 'Gökkuşağında 7 renk vardır: kırmızı, turuncu, sarı, yeşil, mavi, lacivert, mor.'],
        ['YANARDAĞ', 'doga', '🌋', 'Tepesinden ateş gibi lav fışkıran dağ.', 'Türkiye\'deki Ağrı Dağı aslında sönmüş bir yanardağdır.'],
        ['ŞELALE', 'doga', '💦', 'Yüksek bir yerden şırıl şırıl dökülen su.', 'Dünyanın en yüksek şelalesi bir kilometreye yakın yükseklikten dökülür.'],
        ['ORMAN', 'doga', '🌲', 'Ağaçların sık sık bir arada olduğu yer.', 'Ormanlar soluduğumuz oksijenin önemli bir kısmını üretir.'],
        ['BULUT', 'doga', '☁️', 'Gökyüzünde pamuk gibi duran su damlacıkları.', 'Bir bulut, içindeki su yüzünden birkaç fil kadar ağır olabilir!'],
        ['ÇİÇEK', 'doga', '🌸', 'Bahçede açan, güzel kokulu ve renkli.', 'Arılar ve kelebekler çiçeklerin tozunu taşıyarak yeni çiçekler açtırır.'],
        ['YAY', 'okcu', '🏹', 'Oku fırlatan araç; iki ucu arasında kirişi var.', 'İlk yaylar binlerce yıl önce avlanmak için yapıldı.'],
        ['HEDEF', 'okcu', '🎯', 'Okların atıldığı renkli halkalı tahta.', 'Hedefin ortasındaki sarı alana vurmak 10 puandır.'],
        ['OKÇU', 'okcu', '🧑‍🎯', 'Yay ile ok atan sporcu.', 'Okçuluk, odaklanmayı ve sabrı geliştiren bir spordur.'],
        ['SARI', 'okcu', '🟡', 'Hedefin tam ortasındaki renk.', 'Sarının içindeki küçük halkaya "X" denir; eşitlikte kazandırır.'],
        ['ATIŞ', 'okcu', '💨', 'Okun yaydan bırakılıp hedefe gönderilmesi.', 'Bir okçu bir antrenmanda yüzlerce atış yapabilir.']
    ];
    // Okçuluk seti: v?? Gizli Kelime'nin 74 terimi (kaynak notları DEVIR.md §28d), bilgileriyle olduğu gibi
    const OKCULUK = [
        { kelime: 'GÖVDE', kategori: 'klasik', ipucu: `Yayın okçunun elinin dokunduğu, en sağlam ana parçası.`, bilgi: `Gövde, yayın orta ve en sağlam parçasıdır — okçu yayı buradan tutar. Kanatlar (yayın esneyen kolları) gövdeye takılır. Bazı antrenörler buna "kabza" da der, ikisi aynı şeydir.`, ikonSvg: `<rect x="9" y="3" width="6" height="18" rx="3"/>` },
        { kelime: 'KANAT', kategori: 'klasik', ipucu: `Yayın gövdeye takılan, esneyen iki kolu.`, bilgi: `Kanatlar, yayın gövdesinin altına ve üstüne takılan esnek kollardır. Kiriş çekilince kanatlar bükülür ve enerji depolar. Ok bırakılınca bu enerji oka aktarılır.`, ikonSvg: `<path d="M3 19c5-11 13-15 18-16"/><path d="M3 19c3-7 8-11 13-13"/>` },
        { kelime: 'NİŞANGAH', kategori: 'klasik', ipucu: `Yaya takılan, hedefe nişan almaya yarayan ayarlanabilir parça.`, bilgi: `Nişangah, mesafeye göre ayarlanabilen bir nişan alma cihazıdır. Okçu hedefe göre nişangahı yukarı ya da aşağı kaydırır. Nişangahsız atan okçulara "barebow" (yalın yay) denir.`, ikonSvg: `<circle cx="12" cy="12" r="7"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>` },
        { kelime: 'STABİLİZATÖR', kategori: 'klasik', ipucu: `Yaya takılan, titremeyi azaltan uzun çubuk(lar).`, bilgi: `Stabilizatör, atış sonrası titreşimi ve istenmeyen sarsıntıyı azaltan çubuk ve ağırlıklardan oluşur. Yayı daha dengeli tutmaya yardım eder. Uzun, kısa ve yana açılan çeşitleri vardır.`, ikonSvg: `<path d="M2 12h14"/><circle cx="19" cy="12" r="3"/>` },
        { kelime: 'KLİKER', kategori: 'klasik', ipucu: `Ok tam istenen uzunlukta çekilince ses çıkaran ince metal parça.`, bilgi: `Kliker (İngilizcesiyle "clicker"), klasik yaya takılan ince bir çubuktur. Ok doğru uzunlukta çekilince "klik" sesi çıkarır, okçu o sesi duyunca bırakır. Böylece her atış aynı uzunlukta olur, isabet artar.`, ikonSvg: `<path d="M6 3v14h13"/><circle cx="6" cy="3" r="1.6"/>` },
        { kelime: 'BUTON', kategori: 'klasik', ipucu: `Ok çıkarken yana sapmasını önleyen küçük yaylı parça.`, bilgi: `Buton (tam adıyla "berger buton" ya da "basınç düğmesi"), okun fırlarken sağa sola sapmasını dengeleyen küçük, yaylı bir parçadır. Ok yatağının hemen yanına takılır. Sıkılığı ayarlanarak okun uçuşu inceltilebilir.`, ikonSvg: `<circle cx="9" cy="12" r="4.5"/><path d="M13.5 12h2l1.5-3 2 6 1.5-3h2"/>` },
        { kelime: 'TAB', kategori: 'klasik', ipucu: `Parmakları kirişin baskısından koruyan, elde takılan koruyucu.`, bilgi: `Tab (Türkçesi "parmaklık"), kirişi çeken parmakları korur ve daha düzgün bir bırakış sağlar. Deri ya da sentetik malzemeden yapılır. Tab olmadan kiriş parmaklara zamanla zarar verebilir.`, ikonSvg: `<path d="M5 20c-3-7-1-15 7-17 5-1 9 2 10 6"/>` },
        { kelime: 'GÖĞÜSLÜK', kategori: 'klasik', ipucu: `Kirişin kıyafete takılmasını önleyen göğüs koruyucusu.`, bilgi: `Göğüslük, kirişin fırlarken kıyafete takılıp okçuyu yaralamasını ya da atışı bozmasını önleyen bir koruyucudur. Özellikle bol kıyafetle atış yapanlar için önemlidir. Bir tarafı vücuda oturacak şekilde tasarlanır.`, ikonSvg: `<path d="M6 5l6 4 6-4"/><path d="M6 5v15h12V5"/>` },
        { kelime: 'KAM', kategori: 'makarali', ipucu: `Makaralı yayın uçlarındaki, dönerek gücü ayarlayan gerçek parça.`, bilgi: `Kam, günlük dilde "makara" denen parçanın gerçek adıdır. Yayın uçlarında döner ve çekiş gücünün sonlara doğru azalmasını sağlar. Bu sayede okçu, tam çekilmiş yayı daha az güçle tutabilir.`, ikonSvg: `<ellipse cx="12" cy="13" rx="7" ry="6"/><circle cx="11" cy="9" r="1.4"/>` },
        { kelime: 'KABLO', kategori: 'makarali', ipucu: `Kamları birbirine bağlayıp aynı anda döndüren ipler.`, bilgi: `Kablolar, makaralı yayda kamları senkronize (aynı anda hareket eder) tutan yardımcı iplerdir. Kiriş kadar göze çarpmasalar da makaralı yayın çalışması için gereklidirler. Zamanla gerilip ayarlarının kontrol edilmesi gerekir.`, ikonSvg: `<path d="M3 9c4.5 0 4.5 5 9 5s4.5-5 9-5"/><path d="M3 17c4.5 0 4.5-3 9-3s4.5 3 9 3"/>` },
        { kelime: 'DUDAKLIK', kategori: 'makarali', ipucu: `Kiriş tam çekilince dudağa denk gelen küçük plastik parça.`, bilgi: `Dudaklık, makaralı yayın kirişine takılan küçük bir plastik parçadır. Yay tam çekilince tam dudağa denk gelir, böylece okçu her seferinde aynı noktadan çeker. Sahada bazen İngilizcesiyle "peep" olarak da anılır.`, ikonSvg: `<path d="M2 12h6M16 12h6"/><circle cx="12" cy="12" r="3.2"/>` },
        { kelime: 'TETİK', kategori: 'makarali', ipucu: `Bileğe ya da ele takılan, kirişi bırakmaya yarayan araç.`, bilgi: `Tetik (İngilizcesiyle "release"), makaralı yayda kirişi çekmek ve bırakmak için kullanılan, bileğe takılan ya da elde tutulan bir araçtır. Parmaklarla değil, bu araçla kiriş bırakılır. Bu, her atışın daha tutarlı olmasını sağlar.`, ikonSvg: `<path d="M8 3v9a4 4 0 0 0 8 0"/><path d="M16 3v6"/>` },
        { kelime: 'MERCEK', kategori: 'makarali', ipucu: `Nişangaha takılan, hedefi yakınlaştıran büyüteç.`, bilgi: `Mercek, makaralı yayın nişangahına takılan bir büyüteçtir, hedefi daha yakın ve net gösterir. Üzerinde küçük bir su terazisi de bulunur, bu da yayın sağa sola yatmasını önler. Klasik yaylarda mercek yerine küçük bir arpacık kullanılır.`, ikonSvg: `<circle cx="10" cy="10" r="6.2"/><path d="M14.6 14.6L21 21"/>` },
        { kelime: 'DURUŞ', kategori: 'ortak', ipucu: `Atıştan önce ayakların ve vücudun aldığı pozisyon.`, bilgi: `Duruş, bir okçunun atıştan önce ayaklarını ve vücudunu nasıl yerleştirdiğidir. Sağlam bir duruş, dengeli ve tutarlı atışın ilk adımıdır. Çoğu okçu hedefe yan dönerek durur.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'ÇEKİŞ', kategori: 'ortak', ipucu: `Kirişin geriye doğru çekilmesi.`, bilgi: `Çekiş, kirişin çene ya da yanağa kadar geriye çekilmesidir (bazı antrenörler buna "germe" de der). Her okçunun kendine göre bir çekiş boyu vardır. Çekiş ne kadar tutarlıysa atış da o kadar tutarlı olur.`, ikonSvg: `<path d="M7 3a15 15 0 0 0 0 18"/><path d="M7 6.5l12 5.5-12 5.5"/>` },
        { kelime: 'KİRİŞ', kategori: 'ortak', ipucu: `Yayın iki ucu arasına gerilen, okun takıldığı ip.`, bilgi: `Kiriş, yayın iki ucu arasına gerilen esnek bağdır. Ok kirişe takılıp geriye çekilerek fırlatılır. Kirişi olmayan bir yay, sadece eğilmiş bir parçadır.`, ikonSvg: `<path d="M8 3a14 14 0 0 0 0 18"/><path d="M8 3v18"/>` },
        { kelime: 'GEZ', kategori: 'ortak', ipucu: `Okun kirişe takıldığı ucundaki küçük çentik.`, bilgi: `Gez, okun arka ucundaki, kirişe tam oturan küçük bir çentiktir. Modern oklarda bu parçaya küçük plastik bir parça (arkalık) takılır. Gez sağlam olmazsa ok kirişten kayabilir.`, ikonSvg: `<path d="M3 12h13"/><path d="M16 9l4 3-4 3"/>` },
        { kelime: 'TEMREN', kategori: 'ortak', ipucu: `Okun en ucundaki, hedefe ilk çarpan sivri parça.`, bilgi: `Temren, okun ucuna takılan sivri metal parçadır (bazı antrenörler buna kısaca "ok ucu" da der). Hedefe ilk çarpan kısım burasıdır. Farklı ağırlıkta temrenler okun uçuşunu değiştirir.`, ikonSvg: `<path d="M3 12h11"/><path d="M14 6l7 6-7 6z"/>` },
        { kelime: 'YELEK', kategori: 'ortak', ipucu: `Okun havada düz gitmesini sağlayan tüyler.`, bilgi: `Yelek, okun arka ucuna takılan tüylerdir (plastikten yapılanlara "vane" da denir). Bu tüyler ok havadayken onu dengede tutar. Yeleksiz bir ok havada yalpalar, hedefi bulamaz.`, ikonSvg: `<path d="M12 3v18"/><path d="M12 6l-6 4 6 2z"/><path d="M12 6l6 4-6 2z"/>` },
        { kelime: 'SADAK', kategori: 'ortak', ipucu: `Okların ve bazı aksesuarların taşındığı çanta.`, bilgi: `Sadak, okların, tetiğin ya da tab'ın taşındığı bir çanta gibi kullanılır. Okçular sadaklarını bellerine takarak taşırlar. Hem klasik hem makaralı yay okçuları sadak kullanır.`, ikonSvg: `<path d="M7 21V7a5 5 0 0 1 10 0v14"/><path d="M9 7V4M12 7V2M15 7V4"/>` },
        { kelime: 'DENGE', kategori: 'ortak', ipucu: `Yayın ve okçunun duruşunda sağlanması gereken şey.`, bilgi: `Denge, hem yayın iki kanadı arasında hem de okçunun duruşunda sağlanması gereken şeydir. Dengesiz bir yay ya da dengesiz bir duruş, okun sapmasına yol açar. Stabilizatörler de dengeye yardımcı olur.`, ikonSvg: `<path d="M12 3v16"/><path d="M4 9h16"/><path d="M4 9l-2 5h6z"/><path d="M20 9l-2 5h6z"/>` },
        { kelime: 'BIRAKIŞ', kategori: 'ortak', ipucu: `Kirişin parmaklardan ya da tetikten ayrıldığı an.`, bilgi: `Bırakış, kirişin parmaklardan (ya da tetikten) ayrılıp okun fırladığı andır (bazı antrenörler "salma" da der). İyi bir bırakış yumuşak ve ani olmalıdır. Çoğu hatalı atış, bozuk bir bırakıştan kaynaklanır.`, ikonSvg: `<path d="M5 12h10"/><path d="M13 8l6 4-6 4"/>` },
        { kelime: 'AYAKLIK', kategori: 'ortak', ipucu: `Yayın yere değmeden dinlendiği küçük stand.`, bilgi: `Ayaklık, yayın atışlar arasında yere ya da toza değmeden dinlenmesini sağlayan küçük bir stanttır. Yayın kirlenmesini ve çizilmesini önler. Her iki yay türü için de kullanılır.`, ikonSvg: `<path d="M12 3v12"/><path d="M12 15l-6 6M12 15l6 6M12 15v6"/>` },
        // ---- Arşiv genişletme (2026-09-20, "kelime olarak arşivi büyüt"): +47 terim, 3 yeni kategori
        // (teknik / yarisma / tarih). Aynı yapı, aynı şık/harf mantığı; kategori adları KM_GK_KATEGORI_AD'da.
        { kelime: 'ANKRAJ', kategori: 'teknik', ipucu: `Çekişin bittiği yerde elin yüzde sabitlendiği nokta.`, bilgi: `Ankraj (çapa noktası), çeken elin her atışta yüzde aynı yere — klasik yayda genellikle çene altına — oturmasıdır. Bu nokta değişirse ok da farklı yere gider. Tutarlı ankraj, tutarlı isabetin temelidir.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'TAKİP', kategori: 'teknik', ipucu: `Ok gittikten sonra bile vücudun bozulmadan kalması.`, bilgi: `Takip (İngilizcesiyle "follow-through"), bırakıştan sonra vücudun ve kolların bir an daha aynı pozisyonda kalmasıdır. Ok kirişten çıkarken yapılan en küçük hareket bile onu saptırır. İyi okçular ok hedefe varana kadar "donmuş" gibi durur.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'KAVRAMA', kategori: 'teknik', ipucu: `Yay elinin kabzayı tutuş biçimi.`, bilgi: `Kavrama, yay elinin kabzaya nasıl oturduğudur. Yay sıkılmaz; avuç içinin baş parmak tarafına gevşekçe yaslanır. Sıkı kavrama yayı burar ve oku sağa sola savurur.`, ikonSvg: `<path d="M5 20c-3-7-1-15 7-17 5-1 9 2 10 6"/>` },
        { kelime: 'TORK', kategori: 'teknik', ipucu: `Yay elinin kabzayı istemeden burması.`, bilgi: `Tork, yay elinin kabzayı çevirmesiyle yaya binen burulma kuvvetidir. Çoğunlukla sıkı kavramadan kaynaklanır ve oku yana saptırır. Gevşek kavrama ve parmak askısı torku azaltır.`, ikonSvg: `<path d="M5 20c-3-7-1-15 7-17 5-1 9 2 10 6"/>` },
        { kelime: 'SIRT', kategori: 'teknik', ipucu: `Çekişi parmaklar değil buradaki kaslar bitirmeli.`, bilgi: `İyi bir çekiş kolla değil sırt kaslarıyla (kürek kemiklerini birbirine yaklaştırarak) tamamlanır. Antrenörlerin "sırt gerilimi" dediği şey budur. Sırt kasları koldan çok daha güçlü ve dayanıklı olduğu için atış da daha tutarlı olur.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'HİZALAMA', kategori: 'teknik', ipucu: `Omuz, dirsek ve okun aynı çizgiye gelmesi.`, bilgi: `Hizalama, tam çekişte yay omzu, çeken kolun dirseği ve okun neredeyse tek bir çizgide olmasıdır. Bu çizgi bozulursa kuvvet dağılır ve bırakış temiz olmaz. Antrenörler çoğu zaman sporcuyu arkadan izleyerek hizalamayı kontrol eder.`, ikonSvg: `<path d="M3 17L17 3l4 4L7 21z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>` },
        { kelime: 'NEFES', kategori: 'teknik', ipucu: `Atış boyunca kontrol edilmesi gereken, herkesin yaptığı şey.`, bilgi: `Nefes kontrolü, atışın sakin ve tutarlı olmasını sağlar. Çoğu okçu çekişte nefes alır, nişan sırasında nefesini yarım tutar, bırakıştan sonra verir. Nişan alırken derin nefes almak göğsü hareket ettirip ankrajı bozar.`, ikonSvg: `<path d="M12 21V9"/><path d="M12 9c-4 0-7-3-7-6 4 0 7 2 7 6z"/><path d="M12 9c4 0 7-3 7-6-4 0-7 2-7 6z"/>` },
        { kelime: 'GRUPMAN', kategori: 'teknik', ipucu: `Okların hedefte birbirine yakın toplanması.`, bilgi: `Grupman, bir serideki okların hedefte ne kadar bir arada durduğudur. Sıkı bir grupman, sarıda olmasa bile tekniğin tutarlı olduğunu gösterir. Tutarlı grupman yapan okçu, nişangah ayarıyla gruptaki tüm okları sarıya taşıyabilir.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'RİTİM', kategori: 'teknik', ipucu: `Her atışın aynı sürede, aynı akışla yapılması.`, bilgi: `Ritim, atışın adımlarının her seferinde aynı tempoda akmasıdır. Çok uzun nişan alan okçu yorulur ve titrer; çok hızlı atan ise kontrolü kaybeder. İyi bir ritim, baskı altında bile atışın bozulmamasını sağlar.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>` },
        { kelime: 'DİRSEK', kategori: 'teknik', ipucu: `Çeken kolda okla aynı hizada olması gereken eklem.`, bilgi: `Çeken kolun dirseği tam çekişte okun uzantısında olmalıdır. Dirsek düşük ya da dışarıda kalırsa kuvvet sırta değil kola biner. Yay kolunun dirseği ise kirişin çarpmaması için hafif dışa döndürülür.`, ikonSvg: `<path d="M4 14c3 0 5-4 9-4h7"/><path d="M4 18c3 0 5-2 9-2h7"/>` },
        { kelime: 'NİŞAN', kategori: 'teknik', ipucu: `Nişangahı hedefin ortasına getirme anı.`, bilgi: `Nişan, tam çekişte nişangah (ya da ok ucu) ile hedefin sarısını üst üste getirmektir. Nişangah asla tam sabit durmaz, hafifçe salınır; okçu bunu kabullenip bırakışa odaklanır. Uzun süre nişan almak isabeti artırmaz, yorgunluğu artırır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'SET', kategori: 'yarisma', ipucu: `Bireysel eleme maçlarında 3 oklu her bölümün adı.`, bilgi: `Klasik yayda eleme maçları set sistemiyle oynanır: her sette iki okçu 3'er ok atar. Seti kazanan 2, berabere kalanlar 1'er set puanı alır. 6 set puanına ilk ulaşan maçı kazanır.`, ikonSvg: `<path d="M5 21V4"/><path d="M5 4h12l-3 4 3 4H5"/>` },
        { kelime: 'BARAJ', kategori: 'yarisma', ipucu: `Maç berabere bitince tek okla yapılan ek atış.`, bilgi: `Set puanları 5-5 olursa maç tek oklu baraj atışıyla (İngilizcesi "shoot-off") çözülür. Her iki okçu birer ok atar; oku merkeze daha yakın olan kazanır. Bu yüzden barajda 10 atmak bile yetmeyebilir, mesafe ölçülür.`, ikonSvg: `<path d="M3 12h13"/><path d="M14 6l7 6-7 6"/>` },
        { kelime: 'SIRALAMA', kategori: 'yarisma', ipucu: `Eleme maçlarından önce herkesin 72 ok attığı tur.`, bilgi: `Sıralama turunda tüm sporcular 72 ok (12 seri × 6 ok) atar ve toplam puana göre sıralanır. Bu sıralama eleme tablosundaki eşleşmeleri belirler: 1. ile 64., 2. ile 63. eşleşir. İyi bir sıralama, ilk turlarda daha kolay rakip demektir.`, ikonSvg: `<path d="M5 21V4"/><path d="M5 4h12l-3 4 3 4H5"/>` },
        { kelime: 'ELEME', kategori: 'yarisma', ipucu: `Sıralamadan sonra kaybedenin evine gittiği maçlar.`, bilgi: `Eleme turlarında sporcular ikili maçlar yapar, kaybeden turnuvadan çıkar. Tablo 1/32, 1/16, 1/8, çeyrek, yarı final ve final şeklinde ilerler. Sıralamada ilk sıralarda olmak, ilk turda güçlü rakiplerden kaçınmayı sağlar.`, ikonSvg: `<path d="M5 21V4"/><path d="M5 4h12l-3 4 3 4H5"/>` },
        { kelime: 'FİNAL', kategori: 'yarisma', ipucu: `Altın madalyanın belirlendiği son maç.`, bilgi: `Final, turnuvanın en son maçıdır; kazanan altın, kaybeden gümüş madalya alır. Bronz madalya ise yarı finalde kaybeden iki sporcu arasındaki ayrı bir maçla belirlenir. Büyük yarışmalarda finaller tek hedefte, seyirci önünde atılır.`, ikonSvg: `<path d="M5 21V4"/><path d="M5 4h12l-3 4 3 4H5"/>` },
        { kelime: 'MESAFE', kategori: 'yarisma', ipucu: `Klasik yayda 70, makaralı yayda 50 metre.`, bilgi: `Olimpik klasik yay yarışmalarında hedef 70 metrede, makaralı yayda 50 metrededir. Küçük yaş kategorilerinde mesafeler kısalır (örneğin 60, 40 ya da 30 m). Salon (indoor) yarışmaları ise 18 metrede yapılır.`, ikonSvg: `<path d="M3 17L17 3l4 4L7 21z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>` },
        { kelime: 'HALKA', kategori: 'yarisma', ipucu: `Hedef yüzündeki iç içe geçmiş 10 puan bölgesi.`, bilgi: `Hedef yüzü 10 halkadan oluşur: en dışta beyaz (1-2), sonra siyah (3-4), mavi (5-6), kırmızı (7-8) ve ortada sarı (9-10). 70 metrede 122 cm'lik, makaralı yayda 50 metrede 80 cm'lik hedef kullanılır. Merkezdeki en küçük halka "X" olarak sayılır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'ÇİZGİ', kategori: 'yarisma', ipucu: `Ok buna değiyorsa yüksek puan sayılır.`, bilgi: `Ok iki halkayı ayıran çizgiye değiyorsa (çizgiyi kesiyorsa) yüksek olan puan yazılır. Bu yüzden oklar hedeften çekilmeden önce puanlar okunur; oka dokunmak yasaktır. Tartışmalı durumlarda hakem büyüteçle bakar.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'HAKEM', kategori: 'yarisma', ipucu: `Yarışmada kuralları uygulayan, tartışmalı okları değerlendiren görevli.`, bilgi: `Hakem, yarışmada süreyi, güvenliği ve puanlamayı denetler. Tartışmalı bir okun değeri sadece hakem tarafından belirlenir. Ekipman kontrolü de hakemlerin görevidir; kurala uymayan ekipmanla yarışılamaz.`, ikonSvg: `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>` },
        { kelime: 'DÜDÜK', kategori: 'yarisma', ipucu: `İki kere çalınca çizgiye gidilir, bir kere çalınca atış başlar.`, bilgi: `Yarışmada komutlar düdükle verilir: 2 düdük "atış çizgisine gel", 1 düdük "atışa başla", 3 düdük "okları toplamaya git". Çok sayıda kesintisiz düdük ise acil durum demektir; herkes atışı hemen bırakır.`, ikonSvg: `<circle cx="9" cy="14" r="5"/><path d="M13 12l8-4v6l-8-2"/>` },
        { kelime: 'IŞIK', kategori: 'yarisma', ipucu: `Yeşil, sarı ve kırmızıyla atış süresini gösterir.`, bilgi: `Atış çizgisinin yanındaki ışıklar süreyi bildirir: yeşil "atış serbest", sarı "son 30 saniye", kırmızı "süre bitti, atış yasak". Kırmızıda atılan ok, o serideki en yüksek okun puanının silinmesine yol açar.`, ikonSvg: `<rect x="9" y="2" width="6" height="20" rx="3"/><circle cx="12" cy="6" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="12" cy="18" r="1.4"/>` },
        { kelime: 'SÜRE', kategori: 'yarisma', ipucu: `3 ok için 2 dakika, 6 ok için 4 dakika.`, bilgi: `Sıralama turunda 3 oklu seride 2 dakika, 6 oklu seride 4 dakika süre vardır. Eleme maçlarında ise dönüşümlü atışta her ok için 20 saniye verilir. Süre bittikten sonra atılan ok cezalıdır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>` },
        { kelime: 'TAKIM', kategori: 'yarisma', ipucu: `Üç sporcunun birlikte yarıştığı, her sette 6 ok atılan format.`, bilgi: `Takım yarışmasında 3 sporcu birlikte yarışır; her sette takım toplam 6 ok (her sporcu 2 ok) atar. Setler 4'er ok yerine 6 okla oynandığı için süre de 2 dakikadır. Sporcular sırayla çizgiye çıkar, aynı anda sadece bir kişi atar.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'KARIŞIK', kategori: 'yarisma', ipucu: `Bir kadın ve bir erkek sporcunun oluşturduğu takım.`, bilgi: `Karışık takım, bir kadın ve bir erkek sporcudan oluşur; her sette toplam 4 ok atarlar. Bu format 2020 Tokyo'dan itibaren Olimpiyat programındadır. Türkiye bu formatta dünya ve Avrupa madalyaları kazanmıştır.`, ikonSvg: `<circle cx="12" cy="4.2" r="2.2"/><path d="M12 6.4v7.6M8 11l4-1 4 1M9 21l3-7 3 7"/>` },
        { kelime: 'BEKLEME', kategori: 'yarisma', ipucu: `Atış sırası gelmeyen sporcunun arkasında durduğu çizgi.`, bilgi: `Bekleme çizgisi, atış çizgisinin birkaç metre gerisindedir. Sırası gelmeyen sporcular ve antrenörler bu çizginin arkasında durur. Böylece atan sporcunun dikkati dağılmaz ve güvenlik sağlanır.`, ikonSvg: `<path d="M3 17L17 3l4 4L7 21z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>` },
        { kelime: 'YALIN', kategori: 'yarisma', ipucu: `Nişangahsız ve stabilizatörsüz atılan yay sınıfı.`, bilgi: `Yalın yay (İngilizcesiyle "barebow"), nişangah, kliker ve stabilizatör olmadan atılan klasik yay sınıfıdır. Okçu ok ucunu ya da kirişi referans alarak nişan alır. Dünya Okçuluk'ta ayrı bir kategori olarak yarışılır.`, ikonSvg: `<path d="M7 3a15 15 0 0 0 0 18"/><path d="M7 3v18"/>` },
        { kelime: 'LİBRE', kategori: 'yarisma', ipucu: `Yayın çekiş gücünün ölçüldüğü birim.`, bilgi: `Yay gücü libre (pound, kısaltması "lb") ile ölçülür; 1 libre yaklaşık 0,45 kilogramdır. Çocuk yayları 10-18 libre, yetişkin yarışma yayları 35-50 libre civarındadır. Gücü fazla olan yay teknik hatalara yol açar, azı ise uzun mesafede yetersiz kalır.`, ikonSvg: `<path d="M12 3v16"/><path d="M4 9h16"/><path d="M4 9l-2 5h6z"/><path d="M20 9l-2 5h6z"/>` },
        { kelime: 'KEMANKEŞ', kategori: 'tarih', ipucu: `Osmanlı'da usta okçuya verilen unvan.`, bilgi: `Kemankeş, "yay çeken" anlamına gelir; Osmanlı'da ustalığını kanıtlamış okçulara verilen unvandı. Kemankeş olmak için Okçular Tekkesi'nde uzun bir eğitimden geçmek ve belirli bir menzili aşmak gerekirdi. Kemankeş Mustafa Paşa gibi devlet adamları da bu unvanı taşımıştır.`, ikonSvg: `<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-7a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h8z"/>` },
        { kelime: 'ZİHGİR', kategori: 'tarih', ipucu: `Türk usulü çekişte baş parmağa takılan yüzük.`, bilgi: `Zihgir, kirişi baş parmakla çekerken parmağı koruyan yüzüktür; kemik, fildişi ya da metalden yapılırdı. Türk okçuluğunda kiriş üç parmakla değil baş parmakla çekilir. Bugün geleneksel okçuluk yarışmalarında hâlâ kullanılır.`, ikonSvg: `<circle cx="12" cy="13" r="6"/><circle cx="12" cy="13" r="2.5"/>` },
        { kelime: 'TİRKEŞ', kategori: 'tarih', ipucu: `Osmanlı okçusunun oklarını taşıdığı kılıf.`, bilgi: `Tirkeş, okların taşındığı deri ya da kumaş kılıftır; bugünkü sadağın atasıdır. Bele takılır ve oklar temrenleri aşağı gelecek şekilde konurdu. Süslü tirkeşler Osmanlı sanatının önemli örneklerindendir.`, ikonSvg: `<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M12 3v4"/>` },
        { kelime: 'MENZİL', kategori: 'tarih', ipucu: `Osmanlı'da en uzağa ok atma yarışı.`, bilgi: `Menzil atışı, oku mümkün olan en uzağa atma yarışıdır; hedef değil mesafe önemlidir. Rekor kıranların adına Okmeydanı'na "menzil taşı" dikilirdi. Bazı rekorlar 800 metreyi aşmıştır ve günümüz yaylarıyla bile ulaşılması zordur.`, ikonSvg: `<path d="M8 21V6l4-3 4 3v15"/><path d="M8 21h8"/>` },
        { kelime: 'PUTA', kategori: 'tarih', ipucu: `Osmanlı okçularının içi doldurulmuş deri hedefi.`, bilgi: `Puta, içi pamuk ya da talaşla doldurulmuş, armut biçimli deri hedeftir. Osmanlı okçuları hedef atışı talimini putaya yapardı. Günümüzde geleneksel Türk okçuluğu yarışmalarında puta atışı ayrı bir daldır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'OKMEYDANI', kategori: 'tarih', ipucu: `İstanbul'da yüzyıllarca ok atılan tarihi alan.`, bilgi: `Okmeydanı, Fatih Sultan Mehmet döneminden itibaren okçuların talim ve yarışma yaptığı İstanbul'daki geniş alandır. Menzil rekorlarının taşları burada dikilirdi. Bugün aynı yerde Okçular Tekkesi yeniden açılmış ve geleneksel okçuluk yaşatılmaktadır.`, ikonSvg: `<path d="M3 20h18"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-6h4v6"/>` },
        { kelime: 'TEKKE', kategori: 'tarih', ipucu: `Okçuların eğitim aldığı, kabul töreni yaptığı ocak.`, bilgi: `Okçular Tekkesi, Osmanlı'da okçuluğun öğretildiği ve yönetildiği kurumdu. Okçu adayları burada yıllarca eğitim görür, yeterli olunca törenle "kabza alır" yani ustalığa kabul edilirdi. Sadece bir spor okulu değil, ahlak ve edep de öğreten bir ocaktı.`, ikonSvg: `<path d="M3 20h18"/><path d="M6 20V9l6-5 6 5v11"/><path d="M10 20v-6h4v6"/>` },
        { kelime: 'KEPAZE', kategori: 'tarih', ipucu: `Yeni başlayanların çalıştığı zayıf yay — bugün başka anlamda kullanılır.`, bilgi: `Kepaze, Osmanlı'da acemilerin kol kaslarını alıştırmak için kullandığı çok zayıf yaydı. Kolay çekildiği için zamanla "değersiz, ciddiye alınmayan" anlamı kazandı. Bugün günlük dilde kullandığımız "kepaze" sözü işte bu yaydan gelir.`, ikonSvg: `<path d="M7 3a15 15 0 0 0 0 18"/><path d="M7 3v18"/>` },
        { kelime: 'SİPER', kategori: 'tarih', ipucu: `Menzil okçusunun kısa oku kabzanın gerisine çekmesini sağlayan alet.`, bilgi: `Siper, yay eline takılan oluklu bir parçadır; menzil atışında kullanılan kısa okların kabzanın gerisine kadar çekilmesini sağlar. Böylece ok daha uzun çekilir ve daha uzağa gider. Sipersiz böyle bir çekiş okçunun elini yaralar.`, ikonSvg: `<path d="M5 20c-3-7-1-15 7-17 5-1 9 2 10 6"/>` },
        { kelime: 'ÇİLE', kategori: 'tarih', ipucu: `Osmanlı okçusunun kirişe verdiği ad.`, bilgi: `Çile, geleneksel Türk okçuluğunda yay kirişinin adıdır; ipek ya da bağırsaktan yapılırdı. "Çile çekmek" deyiminin bu kirişi çekmenin zorluğundan geldiği söylenir. Yayı kurmaya da "çileye koymak" denirdi.`, ikonSvg: `<path d="M7 3a15 15 0 0 0 0 18"/><path d="M7 3v18"/>` },
        { kelime: 'TOZKOPARAN', kategori: 'tarih', ipucu: `Okmeydanı'nın en ünlü menzil rekortmeninin lakabı.`, bilgi: `Tozkoparan İskender, 16. yüzyılda Okmeydanı'nda birçok menzil rekoru kıran efsanevi okçudur. Attığı okun yerden toz kopardığı için bu lakabı aldığı anlatılır. Adına dikilen menzil taşları hâlâ ayaktadır.`, ikonSvg: `<path d="M8 21V6l4-3 4 3v15"/><path d="M8 21h8"/>` },
        { kelime: 'KOLLUK', kategori: 'ortak', ipucu: `Kirişin yay koluna çarpmasını önleyen koruyucu.`, bilgi: `Kolluk, yay kolunun iç tarafına takılır ve kirişin kola çarpıp morartmasını önler. Ayrıca bol kıyafetin kirişe takılmasını engeller. Yeni başlayanların en sık ihtiyaç duyduğu koruyucudur.`, ikonSvg: `<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>` },
        { kelime: 'ASKI', kategori: 'ortak', ipucu: `Gevşek tutulan yayın yere düşmesini önleyen ip.`, bilgi: `Askı (parmak ya da bilek askısı), yay elinin parmaklarına ya da bileğe takılır. Sayesinde okçu yayı sıkmadan, avucunda serbest bırakabilir; bırakıştan sonra yay öne düşer ama askı onu tutar. Tork'u azaltmanın en etkili yollarından biridir.`, ikonSvg: `<path d="M5 20c-3-7-1-15 7-17 5-1 9 2 10 6"/>` },
        { kelime: 'YATAK', kategori: 'ortak', ipucu: `Okun yay üzerinde durduğu küçük parça.`, bilgi: `Ok yatağı, okun çekiş sırasında üzerinde durduğu küçük parçadır. Klasik yayda ince bir plastik ya da metal kol, makaralı yayda düşen ("drop-away") yataklar kullanılır. Yatak bozuksa okun uçuşu düzelmez.`, ikonSvg: `<path d="M3 12h13"/><path d="M14 6l7 6-7 6"/>` },
        { kelime: 'ŞAFT', kategori: 'ortak', ipucu: `Okun temren ile gez arasındaki boru gövdesi.`, bilgi: `Şaft, okun ana gövdesidir; karbon, alüminyum ya da ikisinin karışımından yapılır. Şaftın sertliğine "spine", uzunluğuna ise "ok boyu" denir. Çatlamış bir şaft asla atılmaz, kırılıp ele saplanabilir.`, ikonSvg: `<path d="M3 12h13"/><path d="M14 6l7 6-7 6"/>` },
        { kelime: 'KARBON', kategori: 'ortak', ipucu: `Modern okların çoğunun yapıldığı hafif ve sert malzeme.`, bilgi: `Karbon fiber, modern yarışma oklarının en yaygın malzemesidir; hafif, sert ve rüzgârdan az etkilenir. Alüminyum oklar daha ucuz ve dayanıklıdır, bu yüzden başlangıçta tercih edilir. En üst seviye oklar karbon-alüminyum karışımıdır.`, ikonSvg: `<path d="M3 12h13"/><path d="M14 6l7 6-7 6"/>` },
        { kelime: 'ARPACIK', kategori: 'ortak', ipucu: `Nişangahın hedefe tutulan küçük ucu.`, bilgi: `Arpacık, klasik yay nişangahının üzerindeki küçük pim ya da halkadır; okçu bunu hedefin sarısına tutar. Adını eski tüfeklerdeki arpa tanesi biçimli nişan parçasından alır. Makaralı yayda arpacığın yerini mercek ve içindeki nokta alır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'SARGI', kategori: 'ortak', ipucu: `Kirişin gezin oturduğu bölgesindeki koruyucu iplik sarımı.`, bilgi: `Sargı (İngilizcesiyle "serving"), kirişin ortasına ve uçlarına sarılan koruyucu ipliktir. Gez tam bu sargının üzerine takılır; sargı olmazsa kiriş kısa sürede aşınır. Gezin kiriş üzerindeki yeri de sargı üzerine takılan küçük "gez noktası" ile işaretlenir.`, ikonSvg: `<path d="M3 12c3-6 6 6 9 0s6-6 9 0"/>` },
        { kelime: 'MİNDER', kategori: 'ortak', ipucu: `Hedef kâğıdının takıldığı, okları tutan yastık.`, bilgi: `Minder (hedef yastığı), ok atılan hedefin arkasındaki kalın, okları durduran gövdedir. Sıkıştırılmış saman, köpük ya da sentetik malzemeden yapılır. Hedef kâğıdı bunun üzerine iğnelenir; eskiyen minder oku tutmaz, ok arkaya geçer.`, ikonSvg: `<rect x="3" y="7" width="18" height="12" rx="3"/><path d="M12 3v4"/>` },
        { kelime: 'DÜRBÜN', kategori: 'ortak', ipucu: `Uzaktaki okların hedefte nereye gittiğini görmeye yarar.`, bilgi: `Dürbün (ya da tripod üstünde "spotting scope"), 70 metredeki okların yerini görmek için kullanılır. Okçu her okun nereye gittiğini görüp nişangahını ayarlar. Yarışmada dürbün bekleme çizgisinin önünde, atış çizgisinde durabilir.`, ikonSvg: `<circle cx="7" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M9 6h6l2 6H7z"/>` },
        { kelime: 'İNÇ', kategori: 'ortak', ipucu: `Ok boyu ve çekiş boyunun ölçüldüğü küçük birim.`, bilgi: `Okçulukta uzunluklar inç ile ölçülür; 1 inç 2,54 santimetredir. Çekiş boyu, ok boyu ve kiriş yüksekliği hep inçle söylenir (örneğin "28 inç çekiş"). Yay boyu da inçtir: 66, 68 ve 70 inçlik yaylar en yaygın olanlardır.`, ikonSvg: `<path d="M3 17L17 3l4 4L7 21z"/><path d="M8 12l2 2M11 9l2 2M14 6l2 2"/>` },
        { kelime: 'HEDEF', kategori: 'ortak', ipucu: `Okun ulaşması istenen renkli yüz.`, bilgi: `Hedef, okçunun oklarını gönderdiği renkli halkalı yüzdür. Sarıya "merkez", en içteki küçük halkaya "X" denir. Bir hedefte genellikle 3 ya da 4 sporcu birlikte atar ve oklar hedefte kimin olduğu bilinsin diye numaralandırılır.`, ikonSvg: `<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>` },
        { kelime: 'SPİNE', kategori: 'ortak', ipucu: `Bir okun ne kadar eğilebilir olduğunu gösteren sayı.`, bilgi: `Spine, bir okun ne kadar esnek ya da sert olduğunu gösteren bir sayıdır. Her yaya göre doğru spine'da ok seçilmelidir. Yanlış spine'lı bir ok düzgün uçamaz.`, ikonSvg: `<path d="M3 12c3-6 6 6 9 0s6-6 9 0"/>` },
    ];
    const KAT_AD = { hayvan: 'Hayvanlar', yiyecek: 'Yiyecekler', uzay: 'Uzay', spor: 'Spor', tasit: 'Taşıtlar', doga: 'Doğa', okcu: 'Okçuluk', klasik: 'Klasik Yay', makarali: 'Makaralı Yay', ortak: 'Okçuluk', teknik: 'Atış Tekniği', yarisma: 'Yarışma Kuralları', tarih: 'Türk Okçuluğu', esya: 'Eşya ve yapı', zorhayvan: 'Hayvanlar', zordoga: 'Doğa', hayal: 'Hikâye ve sahne' };
    const LISTE = COCUK.map((x) => ({ kelime: x[0], kategori: x[1], emoji: x[2], ipucu: x[3], bilgi: x[4], set: 'cocuk' })).concat(OKCULUK.map((x) => Object.assign({ set: 'okculuk' }, x)), ZORLAR.map((x) => ({ kelime: x[0], kategori: x[1], emoji: x[2], ipucu: x[3], bilgi: x[4], set: 'zor' })));
    const SETLER = { cocuk: { ad: '🧒 Çocuk kelimeleri', d: 'Hayvan, yiyecek, uzay, spor, taşıt, doğa, kolay okçuluk' }, zor: { ad: '🧠 Zor kelimeler', d: 'İpuçları bilmece gibi' }, okculuk: { ad: '🏹 Okçuluk terimleri', d: 'Yayın parçaları, teknik, yarışma, Türk okçuluğu' }, karisik: { ad: '🔀 Karışık', d: 'Hepsi bir arada' } };
    // v646 (kullanıcı: "çok kolay, Poyraz hemen biliyor"): ipucu ve şıklar baştan açıktı, ok atmadan biliniyordu.
    // ip / sik = ipucunun ve tahminin açılması için gereken harf oranı (ip 2 = hiç) · ceza = yanlış tahminde kapanan harf · zil = şıklar BİLDİM'le açılır
    // cift = 10/X iki harf · son = baş harf en son açılır · enAz = kelime uzunluğu · konu = konu baştan yazar
    const ZORLUK = {
        kolay: { ad: '🐣 Kolay', d: 'İpucu ve şıklar baştan açık', ip: 0, sik: 0, ceza: 0, esik: 6, cift: true, enAz: 1, konu: true },
        normal: { ad: '🦊 Normal', d: 'İpucu ve şıklar harf açıldıkça gelir', ip: .3, sik: .3, ceza: 0, esik: 7, cift: true, enAz: 4, konu: true, benzer: true },
        zor: { ad: '🔥 Zor', d: 'İpucu geç açılır, yanlış tahmin bir harf kapatır', ip: .6, sik: .45, ceza: 1, esik: 8, zil: true, son: true, enAz: 5, konu: true, benzer: true },
        usta: { ad: '👑 Usta', d: 'İpucu ve konu yok, yanlış tahmin iki harf kapatır', ip: 2, sik: .45, ceza: 2, esik: 9, zil: true, son: true, enAz: 6, konu: false, benzer: true }
    };
    function setteMi(i, set) { return set === 'karisik' || LISTE[i].set === set; }

    /* ---------- AYAR (kalıcı) ---------- */
    function ayarAnahtar() { return 'dag_km_gk_ayar_' + konum(); }
    function ayar() { let a = null; try { a = JSON.parse(localStorage.getItem(ayarAnahtar()) || 'null'); } catch (e) { } a = a || {}; if (!SETLER[a.set]) a.set = 'cocuk'; if (!ZORLUK[a.zorluk]) { a.zorluk = 'zor'; a.esik = ZORLUK.zor.esik; } if (!(a.esik >= 5 && a.esik <= 9)) a.esik = ZORLUK[a.zorluk].esik; return a; }
    const zorluk = () => ZORLUK[ayar().zorluk];
    function ayarYaz(a) { try { localStorage.setItem(ayarAnahtar(), JSON.stringify(a)); } catch (e) { } }

    /* ---------- DURUM ---------- */
    let _st = null, _stHam = null, _stKonum = null;
    function anahtar() { return 'dag_km_gizlikelime_' + konum(); }
    function bosDurum() { const st = { tarih: bugun(), sov: 2, faz: 'basla', cozulen: 0, kullanilan: [], no: 0, katki: {}, toplamOk: 0, son: [] }; kelimeKur(st); return st; }
    function kelimeKur(st) {
        const A = ayar(), Z = ZORLUK[A.zorluk], uyar = (i) => setteMi(i, A.set) && harf(LISTE[i].kelime).length >= Z.enAz;
        let havuz = LISTE.map((_, i) => i).filter((i) => uyar(i) && st.kullanilan.indexOf(i) === -1 && i !== st.ki);
        if (!havuz.length) { st.kullanilan = []; havuz = LISTE.map((_, i) => i).filter((i) => uyar(i) && i !== st.ki); }
        const ki = sec(havuz);
        st.ki = ki; st.no = (st.no || 0) + 1; st.acik = harf(LISTE[ki].kelime).map(() => false); st.elenen = []; st.acilanSeri = 0; st.zil = false; st.secenek = [];
        if (!Z.zil && tahminAcik(st)) sikKur(st);
    }
    const acikSay = (st) => st.acik.filter(Boolean).length;
    const gerekir = (st, oran) => (oran <= 0 ? 0 : Math.max(1, Math.ceil(st.acik.length * oran)));
    const ipucuAcik = (st) => { const o = zorluk().ip; return o <= 1 && acikSay(st) >= gerekir(st, o); };
    const tahminAcik = (st) => acikSay(st) >= gerekir(st, zorluk().sik);
    // yanlış şıklar: önce aynı uzunlukta ve AÇIK HARFLERE UYANLAR (çocuk harfleri tek tek karşılaştırsın), sonra aynı konu
    function sikKur(st) {
        const g = LISTE[st.ki], h = harf(g.kelime), Z = zorluk(), A = ayar();
        const lis = LISTE.filter((x, i) => i !== st.ki && setteMi(i, A.set)).map((x) => ({ k: x.kelime, kat: x.kategori === g.kategori }));
        const ek = Z.benzer && g.set !== 'okculuk' ? LISTE.filter((x) => x.set !== 'okculuk').map((x) => ({ k: x.kelime, kat: x.kategori === g.kategori })).concat(BANKA.map((k) => ({ k, kat: false }))) : [];
        const gor = {}, l = karistir(lis.concat(ek)).filter((x) => { if (x.k === g.kelime || st.elenen.indexOf(x.k) !== -1 || gor[x.k]) return false; gor[x.k] = 1; return true; });
        const puanla = (x) => { const w = harf(x.k), fark = Math.abs(w.length - h.length); let p = fark * 6 - (x.kat ? 1 : 0); if (Z.benzer && !fark) h.forEach((c, i) => { if (st.acik[i]) p += w[i] === c ? -2 : 1; else if (w[i] === c) p -= .4; }); return p; };
        l.forEach((x) => { x.p = puanla(x); }); l.sort((a, b) => a.p - b.p);
        st.secenek = karistir([g.kelime].concat(l.slice(0, 3).map((x) => x.k)));
    }
    function durum() {
        if (_stKonum !== konum()) { _st = null; _stHam = null; _stKonum = konum(); }
        let ham = null; try { ham = localStorage.getItem(anahtar()); } catch (e) { }
        if (ham !== _stHam) { _stHam = ham; try { _st = ham ? JSON.parse(ham) : null; } catch (e) { _st = null; } }
        if (!_st || _st.tarih !== bugun() || _st.sov !== 2 || !LISTE[_st.ki] || !_st.acik || _st.acik.length !== harf(LISTE[_st.ki].kelime).length) { _st = bosDurum(); kaydet(); }
        return _st;
    }
    function kaydet() { try { _stHam = JSON.stringify(_st); localStorage.setItem(anahtar(), _stHam); } catch (e) { } }
    const kapaliSay = (st) => st.acik.filter((v) => !v).length;

    /* ---------- SAHNE ---------- */
    let _olcek = 1, _perdeFaz = null, _zaman = [], _ro = null, _cizilenKi = null;
    function panel() { return $('km-oyun-panel-gizlikelime'); }
    function sonra(fn, ms) { const t = setTimeout(() => { _zaman = _zaman.filter((x) => x !== t); fn(); }, ms); _zaman.push(t); return t; }
    const bekle = (ms) => new Promise((r) => sonra(r, ms));
    function gkSahneKur(p) {
        p = p || panel(); if (!p) return; css(); K.css(); _zaman.forEach(clearTimeout); _zaman = []; _perdeFaz = null; _cizilenKi = null;
        p.innerHTML = `<div class="gk-kap" id="gk-kap"><div class="gk-sahne" id="gk-sahne">
            <div class="gk-isinlar"><i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i></div>
            <div class="gk-bas" id="gk-bas"></div>
            <div class="gk-hud"><button class="gk-btn" id="gk-ayar-btn" title="Kelime seti ve eşik">⚙️</button><button class="gk-btn" id="gk-ses-btn" title="Ses">🔊</button><button class="gk-btn" id="gk-nasil-btn" title="Nasıl oynanır?">❓</button><button class="gk-btn" id="gk-atla-btn" title="Bu kelimeyi atla">⏭</button></div>
            <div class="gk-tabela" id="gk-tabela"><div class="gk-ampul"></div><div class="gk-panolar" id="gk-panolar"></div><div class="gk-dogru" id="gk-dogru" hidden>DOĞRU CEVAP!</div></div>
            <div class="gk-ipucu-kap"><div class="gk-ipucu" id="gk-ipucu"></div></div>
            <div class="gk-kim" id="gk-kim" hidden></div>
            <div class="gk-sunucu"><img src="/hayvankarakter/yeni2/sinemaci-tilki.webp" alt="" id="gk-sunucu-img"><div class="gk-balon" id="gk-balon"></div></div>
            <button type="button" class="gk-zil" id="gk-zil" title="Biri biliyor!"><b>BİLDİM!</b><span>🔔</span></button>
            <div class="gk-sik" id="gk-sik"></div>
            <div class="gk-seyirci"></div>
            <div class="gk-konf" id="gk-konf"></div>
          </div><div class="gk-perde" id="gk-perde" hidden></div></div>`;
        try { if (_ro) _ro.disconnect(); _ro = new ResizeObserver(boyutla); _ro.observe($('gk-kap')); } catch (e) { window.addEventListener('resize', boyutla); }
        boyutla();
        $('gk-ayar-btn').onclick = ayarAc; $('gk-nasil-btn').onclick = nasil; $('gk-atla-btn').onclick = atlaSor; $('gk-zil').onclick = zil;
        $('gk-ses-btn').onclick = () => { try { localStorage.setItem('dag_gk_ses', sesAcik() ? '0' : '1'); } catch (e) { } ses('sec'); ciz(); };
        clearInterval(gkSahneKur._iv); gkSahneKur._iv = setInterval(() => { if (!$('gk-sahne')) { clearInterval(gkSahneKur._iv); return; } kimCiz(); }, 400);
        gkGuncelle(true);
    }
    function boyutla() {
        const k = $('gk-kap'), s = $('gk-sahne'); if (!k || !s) return; const r = k.getBoundingClientRect(); if (!r.width) return;
        _olcek = Math.min(r.width / W, r.height / H);
        s.style.width = (W * _olcek) + 'px'; s.style.height = (H * _olcek) + 'px'; s.style.fontSize = (10 * _olcek) + 'px';
        s.style.left = ((r.width - W * _olcek) / 2) + 'px'; s.style.top = ((r.height - H * _olcek) / 2) + 'px';
    }
    function gkGuncelle(zorla) { if (!panel() || !$('gk-sahne')) return; const st = durum(); ciz(zorla); if (st.faz !== _perdeFaz || zorla) perdeCiz(st); }
    function kimCiz(zorla) {
        const st = _st || durum(), dok = typeof _kmOyunDokAcikMi !== 'undefined' && _kmOyunDokAcikMi; $('gk-sahne').classList.toggle('dok', dok);
        K.kim($('gk-kim'), { goster: st.faz === 'oyun' && !dok, zorla, tema: 'gizlikelime', alt: (s) => { const n = (st.katki || {})[s.g + '|' + s.ad] || 0; return n ? '🔤 ' + n + ' harf' : ayar().esik + '+ = harf'; }, secAc: secAc, sonra: () => ciz() });
    }
    function balon(metin) { const b = $('gk-balon'); if (!b) return; b.innerHTML = metin; b.classList.remove('oyna'); void b.offsetWidth; b.classList.add('oyna'); }
    function panoGen(n) { return Math.min(12, (104 - (n - 1) * 1.2) / n); }
    function ciz(zorla) {
        const st = durum(), g = LISTE[st.ki], h = harf(g.kelime), bildi = st.faz === 'bildi', A = ayar();
        $('gk-bas').innerHTML = '<b>🎤 Bil Bakalım!</b><small>' + (zorluk().konu || bildi ? K.kacis(KAT_AD[g.kategori] || '') + ' · ' : '') + h.length + ' harf · ' + ZORLUK[A.zorluk].ad + ' · ' + st.no + '. kelime' + (st.cozulen ? ' · ✅ ' + st.cozulen : '') + '</small>';
        $('gk-ses-btn').textContent = sesAcik() ? '🔊' : '🔇';
        // panolar
        const pn = $('gk-panolar'), gen = panoGen(h.length);
        if (_cizilenKi !== st.ki || pn.children.length !== h.length || zorla) {
            _cizilenKi = st.ki;
            pn.innerHTML = h.map((c, i) => '<div class="gk-pano" style="font-size:' + (gen / 10).toFixed(3) + 'em"><div class="on"><span>?</span></div><div class="arka">' + K.kacis(c) + '</div></div>').join('');
        }
        [...pn.children].forEach((d, i) => d.classList.toggle('acik', !!st.acik[i] || bildi));
        $('gk-tabela').classList.toggle('bildi', bildi); $('gk-dogru').hidden = !bildi;
        // ipucu ya da bilgi
        $('gk-ipucu').innerHTML = bildi ? '<span>' + (g.emoji || (g.ikonSvg ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + g.ikonSvg + '</svg>' : '✨')) + '</span><b>' + K.kacis(g.kelime) + '</b>' : ipucuAcik(st) ? '<span>💡</span>' + K.kacis(g.ipucu) : zorluk().ip > 1 ? '<span>👑</span>Ustalara ipucu yok, harflere bakın!' : '<span>🔒</span>İpucu ' + (gerekir(st, zorluk().ip) - acikSay(st)) + ' harf sonra açılır';
        $('gk-ipucu').classList.toggle('bildi', bildi); $('gk-ipucu').classList.toggle('kilit', !bildi && !ipucuAcik(st));
        // şıklar ya da sıradaki
        const sk = $('gk-sik');
        if (bildi) {
            sk.innerHTML = '<button type="button" class="gk-sonraki" id="gk-dev">▶ Sıradaki kelime</button>';
            $('gk-dev').onclick = () => { const s = durum(); ileri(s); kaydet(); ses('sec'); gkGuncelle(true); balon('Yeni kelime geldi! 🎬'); };
        } else {
            const Z = zorluk(), ta = tahminAcik(st), eksik = gerekir(st, Z.sik) - acikSay(st);
            if (!ta) sk.innerHTML = '<div class="gk-kilit"><i>🔒</i><b>' + eksik + ' harf daha</b><span>açılınca tahmin edebilirsiniz</span></div>';
            else if (!st.secenek.length) sk.innerHTML = '<div class="gk-kilit hazir"><i>🔔</i><b>Bilen var mı?</b><span>Önce cevabı söylesin, sonra zile bas.' + (Z.ceza ? ' Yanlışsa ' + (Z.ceza === 1 ? 'bir' : 'iki') + ' harf kapanır!' : '') + '</span></div>';
            else sk.innerHTML = '<div class="gk-sik-bas">Cevap ne?</div>' + st.secenek.map((w, k) => { const el = st.elenen.indexOf(w) !== -1; return '<button type="button" data-s="' + k + '" class="' + (el ? 'elendi' : '') + (st.zil && !el ? ' parla' : '') + '"' + (el || st.faz !== 'oyun' ? ' disabled' : '') + '>' + (el ? '✗ ' : '') + K.kacis(w) + '</button>'; }).join('');
            sk.querySelectorAll('[data-s]').forEach((b) => b.onclick = () => tahmin(st.secenek[+b.dataset.s]));
        }
        $('gk-zil').disabled = !bildi && !tahminAcik(st);
        $('gk-zil').hidden = bildi;
        if (zorla && st.faz === 'oyun' && !bildi && !$('gk-balon').innerHTML) balon(kapaliSay(st) === h.length ? 'Tabela kapalı! İlk harfi kim çevirecek? 🎯' : 'Bil bakalım, kelime ne? 🤔');
        if (bildi) balon('<b>Biliyor muydunuz?</b> ' + K.kacis(g.bilgi || ''));
        kimCiz(zorla);
    }
    function konfeti() {
        const f = $('gk-konf'); if (!f) return; f.innerHTML = ''; const R = ['#ffd23f', '#7dd3fc', '#ff9ec7', '#a8e6a1', '#c9a6ff', '#ffb36b'];
        for (let j = 0; j < 56; j++) { const d = document.createElement('i'); d.style.left = (5 + Math.random() * 90) + '%'; d.style.background = R[j % 6]; d.style.animationDelay = (Math.random() * .6) + 's'; d.style.setProperty('--dx', ((Math.random() - .5) * 30) + 'em'); d.style.setProperty('--rt', (Math.random() * 720 - 360) + 'deg'); f.appendChild(d); }
        sonra(() => { if ($('gk-konf')) $('gk-konf').innerHTML = ''; }, 3400);
    }
    function panoCevir(i, yeni) { const d = $('gk-panolar') && $('gk-panolar').children[i]; if (!d) return; d.classList.add('acik'); if (yeni) { d.classList.remove('yeni'); void d.offsetWidth; d.classList.add('yeni'); sonra(() => d.classList.remove('yeni'), 900); } }

    /* ---------- PERDELER ---------- */
    function perde(html, bag) { const p = $('gk-perde'); if (!p) return; p.innerHTML = '<div class="gk-kart">' + html + '</div>'; p.hidden = false; if (bag) bag(p); }
    function perdeKapat() { const p = $('gk-perde'); if (p) { p.hidden = true; p.innerHTML = ''; } }
    function zorSecHTML(akt) { return '<div class="gk-setsec dort">' + Object.keys(ZORLUK).map((k) => '<button type="button" data-zor="' + k + '" class="' + (k === akt ? 'on' : '') + '"><span class="n">' + ZORLUK[k].ad + '</span><span class="d">' + ZORLUK[k].d + '</span></button>').join('') + '</div>'; }
    function zorDegis(z, faz) { const a = ayar(); a.zorluk = z; a.esik = ZORLUK[z].esik; ayarYaz(a); const st = durum(); st.no = (st.no || 1) - 1; kelimeKur(st); st.faz = faz || st.faz; kaydet(); ses('sec'); _perdeFaz = null; gkGuncelle(true); }
    function setSecHTML(akt) { return '<div class="gk-setsec dort">' + Object.keys(SETLER).map((k) => '<button type="button" data-set="' + k + '" class="' + (k === akt ? 'on' : '') + '"><span class="n">' + SETLER[k].ad + '</span><span class="d">' + SETLER[k].d + '</span></button>').join('') + '</div>'; }
    function perdeCiz(st) {
        _perdeFaz = st.faz;
        if (st.faz !== 'basla') { perdeKapat(); return; }
        perde('<div class="gk-kart-tilki"><img src="/hayvankarakter/yeni2/sinemaci-tilki.webp" alt=""></div><h2>Bil Bakalım şovuna hoş geldiniz!' + '</h2><p>Tabelada gizli bir kelime var. İyi atılan her ok bir harf çevirir. Bilen parmak kaldırsın!</p><p><b>Ne kadar zor olsun?</b>' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet('2027-01-31', 'son') : '') + '</p>' + zorSecHTML(ayar().zorluk) + '<p><b>Hangi kelimeler?</b></p>'
            + setSecHTML(ayar().set) + '<div class="gk-butonlar"><button class="gk-b" id="gk-bas-btn">🎬 Şov başlasın!</button></div><p class="gk-not">İlk seri girilince kendiliğinden başlar.</p>', (p) => {
                p.querySelector('#gk-bas-btn').onclick = () => { const s = durum(); s.faz = 'oyun'; kaydet(); ses('zil'); gkGuncelle(true); };
                p.querySelectorAll('[data-set]').forEach((b) => b.onclick = () => setDegis(b.dataset.set, 'basla'));
                p.querySelectorAll('[data-zor]').forEach((b) => b.onclick = () => zorDegis(b.dataset.zor, 'basla'));
            });
    }
    function setDegis(set, faz) { const a = ayar(); a.set = set; ayarYaz(a); const st = durum(); st.no = (st.no || 1) - 1; kelimeKur(st); st.faz = faz || st.faz; kaydet(); ses('sec'); _perdeFaz = null; gkGuncelle(true); }
    function ileri(st) { if (st.kullanilan.indexOf(st.ki) === -1) st.kullanilan.push(st.ki); kelimeKur(st); st.faz = 'oyun'; const b = $('gk-balon'); if (b) b.innerHTML = ''; }
    function ayarAc() {
        const A = ayar();
        perde('<h2>⚙️ Şov ayarları</h2><p><b>Zorluk</b> (değiştirirsen yeni kelime gelir):</p>' + zorSecHTML(A.zorluk) + '<p><b>Kelime seti</b> (değiştirirsen yeni kelime gelir):</p>' + setSecHTML(A.set) + '<p><b>Pano çevirmek için gereken puan:</b></p><div class="gk-esik">' + [5, 6, 7, 8, 9].map((v) => '<button type="button" data-e="' + v + '" class="' + (v === A.esik ? 'on' : '') + '">' + v + '+</button>').join('') + '</div><div class="gk-butonlar"><button class="gk-b ikincil" id="gk-kapat">Kapat</button></div>', (p) => {
            p.querySelectorAll('[data-set]').forEach((b) => b.onclick = () => { setDegis(b.dataset.set, 'oyun'); ayarAc(); });
            p.querySelectorAll('[data-zor]').forEach((b) => b.onclick = () => { zorDegis(b.dataset.zor, 'oyun'); ayarAc(); });
            p.querySelectorAll('[data-e]').forEach((b) => b.onclick = () => { const a = ayar(); a.esik = +b.dataset.e; ayarYaz(a); ses('sec'); ayarAc(); ciz(); });
            p.querySelector('#gk-kapat').onclick = () => { _perdeFaz = null; gkGuncelle(); };
        });
        _perdeFaz = 'ayar';
    }
    function nasil() {
        const Z = zorluk();
        perde('<h2>🎤 Nasıl oynanır?</h2><p class="gk-sol">📣 <b>Koç söyler:</b> "Tabelada gizli bir kelime var. Her iyi ok bir harf çevirir. Bilen parmak kaldırsın!"<br>🏹 ' + ayar().esik + ' ve üstü bir harf çevirir' + (Z.cift ? '; <b>10/X</b> iki harf' : '') + '.' + (Z.son ? ' Baş harf en son açılır.' : '') + '<br>'
            + (Z.ip > 1 ? '👑 Bu seviyede ipucu yok.' : Z.ip > 0 ? '💡 İpucu harfler açıldıkça gelir.' : '💡 İpucu baştan açık.') + '<br>'
            + (Z.zil ? '🔔 Yeterince harf açılınca bilen çocuk <b>önce cevabı söyler</b>, koç <b>BİLDİM!</b> ziline basar, şıklar açılır.' : '🤔 Bilen söyler, koç sağdaki şıkka dokunur.') + (Z.ceza ? '<br>🙈 Yanlış tahminde ' + (Z.ceza === 1 ? 'bir harf' : 'iki harf') + ' geri kapanır.' : ' Yanlış şık çizilir.') + '<br>⚙️ Zorluk ve kelime seti ayarlardan değişir.</p><div class="gk-butonlar"><button class="gk-b" id="gk-tamam">Tamam</button></div>', (p) => { p.querySelector('#gk-tamam').onclick = () => { _perdeFaz = null; gkGuncelle(); }; });
        _perdeFaz = 'nasil';
    }
    function atlaSor() {
        perde('<h2>⏭ Bu kelime atlansın mı?</h2><p>Cevap gösterilmez, yeni bir kelime gelir.</p><div class="gk-butonlar"><button class="gk-b kirmizi" id="gk-evet">Evet, atla</button><button class="gk-b ikincil" id="gk-hayir">Vazgeç</button></div>', (p) => {
            p.querySelector('#gk-evet').onclick = () => { const s = durum(); ileri(s); kaydet(); _perdeFaz = null; gkGuncelle(true); };
            p.querySelector('#gk-hayir').onclick = () => { _perdeFaz = null; gkGuncelle(); };
        });
        _perdeFaz = 'atla';
    }
    function secAc() {
        const st = durum();
        perde(K.secHTML(() => false, (s) => { const n = (st.katki || {})[s.g + '|' + s.ad] || 0; return n ? '🔤' + n : ''; }, 'gizlikelime') + '<div class="gk-butonlar"><button class="gk-b ikincil" id="gk-kapat">Kapat</button></div>', (p) => {
            K.secBagla(p, () => { ses('sec'); _perdeFaz = null; gkGuncelle(); kimCiz(true); });
            p.querySelector('#gk-kapat').onclick = () => { _perdeFaz = null; gkGuncelle(); };
        });
        _perdeFaz = 'sec';
    }

    /* ---------- ZİL + TAHMİN ---------- */
    function zil() {
        const st = durum(); if (st.faz !== 'oyun' || !tahminAcik(st)) return; st.zil = true; if (!st.secenek.length) sikKur(st); kaydet(); ses('zil');
        const z = $('gk-zil'); if (z) { z.classList.remove('bas'); void z.offsetWidth; z.classList.add('bas'); }
        const t = $('gk-tabela'); if (t) { t.classList.remove('flas'); void t.offsetWidth; t.classList.add('flas'); }
        balon('Söyle bakalım! 🎤'); ciz();
    }
    function tahmin(i) { // i = şıktaki kelime
        const st = durum(); if (st.faz !== 'oyun') return; st.zil = false;
        if (i === LISTE[st.ki].kelime) {
            const kapali = kapaliSay(st), N = st.acik.length;
            st.faz = 'bildi'; st.cozulen++; st.kapaliIken = kapali; if (st.kullanilan.indexOf(st.ki) === -1) st.kullanilan.push(st.ki);
            kaydet(); ses('dogru');
            [...($('gk-panolar') || { children: [] }).children].forEach((d, k) => { if (!st.acik[k]) sonra(() => panoCevir(k, true), k * 120); });
            konfeti(); ciz(true);
            const z = $('gk-ipucu'); if (z) { z.classList.remove('oyna'); void z.offsetWidth; z.classList.add('oyna'); }
            const kac = N - kapali;
            sonra(() => { const b = $('gk-balon'); if (b && durum().faz === 'bildi') { b.insertAdjacentHTML('afterbegin', '<em>' + (kac <= 1 ? 'Tek harfle! İNANILMAZ! 🤯' : kapali >= N / 2 ? kac + ' harfle bildiniz — SÜPER ŞOV! ⚡' : 'Bravo, doğru cevap! 👏') + '</em>'); } }, 60);
        } else {
            const Z = zorluk(); st.elenen.push(i); let kap = [];
            if (Z.ceza) { kap = karistir(st.acik.map((v, j) => (v ? j : -1)).filter((j) => j >= 0)).slice(0, Z.ceza); kap.forEach((j) => { st.acik[j] = false; }); }
            if (Z.zil) st.secenek = []; // yeni zilde yeni şıklar
            kaydet(); ses('yanlis');
            const t = $('gk-tabela'); if (t) { t.classList.remove('salla'); void t.offsetWidth; t.classList.add('salla'); }
            if (kap.length) balon('Iıııh! ' + (kap.length > 1 ? 'İki harf' : 'Bir harf') + ' geri kapandı 🙈'); else balon(sec(['Iıııh! Yanlış cevap 🙈', 'Maalesef değil! Bir ok daha? 🏹', 'Hayır hayır, o değil! 😄'])); ciz();
        }
    }

    /* ---------- SERİ ---------- */
    function gkSeri(s, i, kaydedilecek, done) {
        let bitti = false; const bitirD = () => { if (!bitti) { bitti = true; try { done(); } catch (e) { } } };
        const S = durum();
        if (S.faz === 'bildi') ileri(S);
        S.faz = 'oyun'; _perdeFaz = null; perdeKapat();
        const key = s.g + '|' + s.ad, esik = ayar().esik, oklar = (kaydedilecek || []).map((k) => okDeger(k.puan));
        S.toplamOk += oklar.length; kaydet(); ciz();
        const gorsel = !!($('gk-sahne') && $('gk-sahne').offsetParent !== null), ad = K.kacis(K.ilkAd(s.ad));
        (async () => {
            let say = 0;
            for (const p of oklar) {
                if (S.faz !== 'oyun') break;
                const Z = zorluk(), ipO = ipucuAcik(S), taO = tahminAcik(S), kac = p >= esik ? (p === 10 && Z.cift ? 2 : 1) : 0;
                const kapali = S.acik.map((v, j) => v ? -1 : j).filter((j) => j >= 0), ac = (Z.son ? karistir(kapali.filter((j) => j > 0)).concat(kapali.filter((j) => j === 0)) : karistir(kapali)).slice(0, kac);
                ac.forEach((j) => { S.acik[j] = true; }); say += ac.length; S.katki[key] = (S.katki[key] || 0) + ac.length;
                if (!Z.zil && !S.secenek.length && tahminAcik(S)) sikKur(S);
                kaydet();
                if (gorsel) {
                    if (ac.length) { ac.forEach((j, k) => sonra(() => { panoCevir(j, true); ses('cevir'); }, k * 260)); balon(!ipO && ipucuAcik(S) ? '💡 ' + ad + ' ipucunu açtı!' : !taO && tahminAcik(S) ? '🔔 ' + ad + ' tahmin kilidini açtı!' : ac.length > 1 ? '🎯 ' + ad + ' tam ortadan vurdu: İKİ HARF!' : '✨ ' + ad + ' bir harf çevirdi!'); }
                    else if (kac && !kapali.length) balon('Bütün harfler açık! Okuyun! 📣');
                    else { ses('iska'); balon(p === 0 ? 'Iska! Seyirci nefesini tuttu… 😮' : p + ' — harf için ' + esik + '+ lazım!'); }
                    if (ac.length) ciz();
                    await bekle(ac.length > 1 ? 780 : 560);
                }
            }
            S.acilanSeri = say;
            if (gorsel && S.faz === 'oyun' && kapaliSay(S) === 0) balon('Tabela tamamen açıldı! Kelime ne? 📣');
            kaydet(); ciz(); bitirD();
        })().catch(() => bitirD());
        setTimeout(bitirD, 7000);
    }
    function gkAnlik() { return JSON.parse(JSON.stringify(durum())); }
    function gkGeriYukle(k) { if (!k) return; _zaman.forEach(clearTimeout); _zaman = []; _st = JSON.parse(JSON.stringify(k)); _stKonum = konum(); kaydet(); _perdeFaz = null; _cizilenKi = null; if (panel()) gkGuncelle(true); }
    function gkSporcu(g, ad) { const n = durum().katki[g + '|' + ad] || 0; return n ? '🔤' + n : '-'; }

    /* ---------- STİL ---------- */
    function css() {
        if ($('gk-css')) return;
        if (!$('ddk-font')) { const l = document.createElement('link'); l.id = 'ddk-font'; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lilita+One&family=Special+Elite&display=swap'; document.head.appendChild(l); }
        const st = document.createElement('style'); st.id = 'gk-css';
        const F = '"Lilita One","Baloo 2",system-ui,sans-serif';
        st.textContent = `
.km-oyun-panel-gizlikelime{padding:0;background:#07031a;overflow:hidden}
.gk-kap{position:absolute;inset:0;overflow:hidden;background:radial-gradient(ellipse at 50% 120%,#3a0f6a 0,#170833 55%,#07031a 100%)}
.gk-sahne{position:absolute;color:#fff;font-family:Nunito,system-ui,sans-serif;overflow:hidden}
.gk-isinlar i{position:absolute;top:-6em;width:24em;height:84em;background:linear-gradient(180deg,rgba(120,200,255,0),rgba(120,200,255,.16));clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);transform-origin:50% 0;animation:gkSal 6s ease-in-out infinite}
.gk-isinlar .b1{left:6em;transform:rotate(-18deg)}.gk-isinlar .b2{left:98em;transform:rotate(18deg);animation-delay:-2s}
.gk-isinlar .b3{left:40em;background:linear-gradient(180deg,rgba(255,120,220,0),rgba(255,120,220,.12));animation-duration:8s}.gk-isinlar .b4{left:66em;background:linear-gradient(180deg,rgba(255,220,120,0),rgba(255,220,120,.12));animation-duration:7s;animation-delay:-4s}
@keyframes gkSal{0%,100%{rotate:-7deg}50%{rotate:7deg}}
.gk-bas{position:absolute;left:2.4em;top:1.6em;z-index:4}
.gk-bas b{display:block;font-family:${F};font-weight:400;font-size:3.6em;line-height:1;text-shadow:0 .08em 0 rgba(0,0,0,.4)}
.gk-bas small{font-size:1.7em;font-weight:800;opacity:.85}
.gk-hud{position:absolute;right:2em;top:1.6em;display:flex;gap:.6em;z-index:4}
.gk-btn{background:rgba(10,4,24,.75);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:99px;min-width:4em;height:4em;font-size:1.6em;cursor:pointer;display:grid;place-items:center;padding:0}
.gk-tabela{position:absolute;left:8em;right:8em;top:10em;height:23em;border-radius:3em;background:linear-gradient(180deg,#1b2b8a,#0e1650);box-shadow:0 0 0 .9em #ffb020,0 0 5em rgba(255,176,32,.45);z-index:2;display:flex;align-items:center;justify-content:center}
.gk-ampul{position:absolute;inset:-.9em;border-radius:3.6em;padding:.9em;background:radial-gradient(circle,#fff6b0 0 .42em,transparent .5em) 0 0/2.8em 2.8em;-webkit-mask:linear-gradient(#000,#000) content-box,linear-gradient(#000,#000);-webkit-mask-composite:xor;mask-composite:exclude;animation:gkAmpul 1.2s steps(2) infinite;pointer-events:none}
@keyframes gkAmpul{0%{background-position:0 0}100%{background-position:2.8em 0}}
.gk-tabela.bildi{box-shadow:0 0 0 .9em #ffe27a,0 0 9em rgba(255,226,122,.8)}.gk-tabela.bildi .gk-ampul{animation-duration:.35s}
.gk-tabela.flas{animation:gkFlas .9s}
@keyframes gkFlas{0%,40%,80%{box-shadow:0 0 0 .9em #ff3b5c,0 0 8em rgba(255,59,92,.8)}20%,60%,100%{box-shadow:0 0 0 .9em #ffb020,0 0 5em rgba(255,176,32,.45)}}
.gk-tabela.salla{animation:gkSalla .5s}
@keyframes gkSalla{20%{transform:translateX(-1.4em)}40%{transform:translateX(1.4em)}60%{transform:translateX(-.8em)}80%{transform:translateX(.5em)}}
.gk-panolar{display:flex;gap:1.2em;justify-content:center;align-items:center;perspective:60em}
.gk-pano{position:relative;width:10em;height:13.4em;transform-style:preserve-3d;transition:transform .55s cubic-bezier(.3,1.4,.5,1)}
.gk-pano > div{position:absolute;inset:0;border-radius:.14em;display:grid;place-items:center;backface-visibility:hidden;font-family:${F};font-size:8.4em;line-height:1}
.gk-pano .on{background:linear-gradient(180deg,#2ad0ff,#0a8ad8);box-shadow:inset 0 -.09em 0 rgba(0,0,0,.25)}
.gk-pano .on span{font-size:.55em;color:rgba(255,255,255,.55)}
.gk-pano .arka{background:linear-gradient(180deg,#fff,#e6eefc);color:#0b1650;transform:rotateY(180deg);box-shadow:inset 0 -.09em 0 rgba(0,0,0,.12)}
.gk-pano.acik{transform:rotateY(180deg)}
.gk-pano.yeni .arka{animation:gkYeni .9s}
@keyframes gkYeni{0%{box-shadow:0 0 0 0 #fff}30%{box-shadow:0 0 .4em .15em #fff,0 0 1em .3em #ffe27a}100%{box-shadow:0 0 0 0 transparent}}
.gk-tabela.bildi .gk-pano .arka{background:linear-gradient(180deg,#fff6c8,#ffd23f)}
.gk-dogru{position:absolute;left:50%;top:-.75em;transform:translateX(-50%) rotate(-3deg);font-family:${F};font-size:3.8em;color:#fff;background:#e0245e;padding:.1em .7em;border-radius:.4em;box-shadow:0 .1em 0 #8a0f36;white-space:nowrap;animation:gkPop .5s cubic-bezier(.2,1.6,.4,1)}
.gk-dogru[hidden]{display:none}
@keyframes gkPop{0%{transform:translateX(-50%) rotate(-3deg) scale(.3);opacity:0}100%{transform:translateX(-50%) rotate(-3deg) scale(1);opacity:1}}
.gk-ipucu-kap{position:absolute;left:4em;right:4em;top:35.2em;display:flex;justify-content:center;z-index:3;pointer-events:none}
.gk-ipucu{max-width:100%;display:flex;align-items:center;gap:.6em;background:rgba(255,255,255,.93);color:#3a1d00;border-radius:1em;padding:.4em 1em;font-size:2.3em;font-weight:900;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.gk-ipucu span{font-size:1.4em;line-height:1;display:grid;place-items:center}.gk-ipucu span svg{width:1.3em;height:1.3em;color:#7a3a00}
.gk-ipucu.bildi{background:#ffd23f;font-family:${F};font-weight:400;font-size:3.4em;padding:.25em 1em}
.gk-ipucu.oyna{animation:gkPopX .6s cubic-bezier(.2,1.6,.4,1)}
@keyframes gkPopX{0%{transform:scale(.4)}100%{transform:scale(1)}}
.gk-kim{position:absolute;left:1.2em;top:41.5em;width:36em;z-index:5}.gk-kim[hidden]{display:none}
.gk-sunucu{position:absolute;left:40em;top:42em;width:52em;height:24em;z-index:3}
.gk-sunucu img{position:absolute;left:0;bottom:0;height:22em;filter:drop-shadow(0 .6em 1em rgba(0,0,0,.5));animation:gkSunucu 2.6s ease-in-out infinite;transform-origin:50% 100%}
@keyframes gkSunucu{0%,100%{transform:rotate(-2deg)}50%{transform:rotate(2deg) translateY(-.4em)}}
.gk-balon{position:absolute;left:8.3em;top:.3em;width:13em;background:#fff;color:#2a1060;font-family:${F};font-size:2.3em;line-height:1.15;padding:.5em .7em;border-radius:.8em;box-shadow:0 .2em 0 rgba(0,0,0,.25)}
.gk-balon:empty{display:none}
.gk-balon:before{content:'';position:absolute;left:-.5em;top:1.2em;border:.3em solid transparent;border-right-color:#fff}
.gk-balon b{color:#e0245e;font-weight:400}.gk-balon em{display:block;font-style:normal;color:#e0245e;margin-bottom:.2em}
.gk-balon.oyna{animation:gkBalon .35s cubic-bezier(.2,1.6,.4,1)}
@keyframes gkBalon{0%{transform:scale(.5);opacity:0}100%{transform:scale(1);opacity:1}}
.gk-zil{font-size:inherit;padding:0;position:absolute;left:84em;top:57em;width:11.5em;height:11.5em;border-radius:50%;border:0;cursor:pointer;background:radial-gradient(circle at 40% 35%,#ff7a7a,#d8152e 70%);box-shadow:0 1.1em 0 #7a0a18,0 0 3em rgba(255,60,80,.55);color:#fff;font-family:${F};z-index:4;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1}
.gk-zil b{font-weight:400;font-size:2.3em}.gk-zil span{font-size:2.6em}.gk-zil[hidden]{display:none}
.gk-zil:disabled{filter:grayscale(1) brightness(.6);cursor:default}
.gk-kilit{background:rgba(10,4,40,.72);border:.25em dashed rgba(255,255,255,.35);border-radius:2em;padding:2.4em 1.6em;display:flex;flex-direction:column;align-items:center;gap:.6em;text-align:center}.gk-kilit i{font-style:normal;font-size:4.4em;line-height:1}.gk-kilit b{font-family:${F};font-weight:400;font-size:3em;line-height:1.05;color:#ffe27a}.gk-kilit span{font-weight:800;font-size:1.75em;line-height:1.25}.gk-kilit.hazir{border:.3em solid #ff5a6a}
.gk-sahne.dok .gk-ipucu-kap{left:50em}.gk-sahne.dok .gk-ipucu{white-space:normal;font-size:2.1em;line-height:1.15}
.gk-ipucu.kilit{background:rgba(10,4,40,.8);color:#ffe27a}
.gk-zil.bas{animation:gkZil .5s}
@keyframes gkZil{0%{transform:translateY(.8em);box-shadow:0 .3em 0 #7a0a18}60%{transform:translateY(0) scale(1.08)}100%{transform:none}}
.gk-sik{position:absolute;right:2em;top:40.5em;width:28em;display:flex;flex-direction:column;gap:1em;z-index:5}
.gk-sik-bas{font-family:${F};font-size:2.2em;color:#ffe27a;text-align:center}
.gk-sik button{cursor:pointer;font-family:${F};font-size:2.5em;line-height:1;border:0;border-radius:.6em;padding:.45em .5em;color:#2a1600;box-shadow:0 .2em 0 rgba(0,0,0,.35);letter-spacing:.03em}
.gk-sik button:nth-of-type(1){background:#ffd23f}.gk-sik button:nth-of-type(2){background:#7dd3fc}.gk-sik button:nth-of-type(3){background:#ff9ec7}.gk-sik button:nth-of-type(4){background:#a8e6a1}
.gk-sik button:hover:not(:disabled){filter:brightness(1.08)}.gk-sik button:disabled{cursor:default}
.gk-sik button.elendi{background:#3a2a3a;color:#b89ab8;box-shadow:none;text-decoration:line-through;opacity:.7}
.gk-sik button.parla{animation:gkParla .8s ease-in-out infinite}
@keyframes gkParla{0%,100%{box-shadow:0 .2em 0 rgba(0,0,0,.35)}50%{box-shadow:0 .2em 0 rgba(0,0,0,.35),0 0 1.4em .2em #fff}}
.gk-sik .gk-sonraki{background:#ffd23f;font-size:3em;padding:.8em .5em;margin-top:2em}
.gk-seyirci{position:absolute;left:0;right:0;bottom:0;height:11em;z-index:1;background:radial-gradient(circle at 3em 9.5em,#2b1450 0 3.4em,transparent 3.5em) 0 0/7.5em 11em repeat-x,radial-gradient(circle at 6.8em 10.6em,#221040 0 3.8em,transparent 3.9em) 0 0/7.5em 11em repeat-x}
.gk-konf{position:absolute;inset:0;pointer-events:none;z-index:8;overflow:hidden}
.gk-konf i{position:absolute;top:-3em;width:1.2em;height:.7em;border-radius:.15em;animation:gkKonf 2.8s ease-in forwards}
@keyframes gkKonf{0%{transform:translate(0,0) rotate(0)}100%{transform:translate(var(--dx),80em) rotate(var(--rt))}}
.gk-perde{position:absolute;inset:0;z-index:12;display:flex;align-items:center;justify-content:center;padding:2%;background:rgba(7,3,26,.68);backdrop-filter:blur(2px)}
.gk-perde[hidden]{display:none}
.gk-kart{max-width:860px;width:100%;max-height:100%;overflow:auto;background:linear-gradient(160deg,#1b2b8a,#0e1650);color:#eef3ff;border:3px solid #ffb020;border-radius:22px;padding:clamp(12px,2.6vw,26px);display:flex;flex-direction:column;gap:clamp(6px,1.2vw,12px);text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.gk-kart h2{margin:0;font-family:${F};font-weight:400;font-size:clamp(24px,3.6vw,42px);line-height:1.1;color:#ffe27a}
.gk-kart p{margin:0 auto;max-width:64ch;font-size:clamp(15px,1.9vw,20px);line-height:1.4;color:#dfe6ff}.gk-kart .gk-sol{text-align:left}
.gk-kart-tilki{height:clamp(50px,6.5vw,96px);display:flex;justify-content:center}.gk-kart-tilki img{height:100%}
.gk-not{font-size:13px!important;opacity:.7}
.gk-butonlar{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.gk-kart .gk-butonlar{position:sticky;bottom:calc(-1*clamp(12px,2.6vw,26px));background:#0e1650;padding:10px 0;margin-bottom:calc(-1*clamp(12px,2.6vw,26px))}
.gk-b{border:0;cursor:pointer;font-family:${F};font-size:clamp(18px,2.3vw,24px);padding:10px 24px;border-radius:14px;background:#ffd23f;color:#2a1600}
.gk-b.kirmizi{background:#d93a3a;color:#fff}.gk-b.ikincil{background:#2a3a9a;color:#fff}
.gk-setsec{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
.gk-setsec button{cursor:pointer;border-radius:16px;padding:10px;background:#101a60;border:3px solid #2a3a9a;color:#fff;display:flex;flex-direction:column;gap:3px;align-items:center}
.gk-setsec button.on{border-color:#ffd23f;box-shadow:0 0 0 3px rgba(255,210,63,.3)}
.gk-setsec .n{font-family:${F};font-size:clamp(16px,2.2vw,22px)}.gk-setsec .d{font-weight:700;font-size:12px;opacity:.8}
.gk-esik{display:flex;gap:8px;justify-content:center}.gk-esik button{cursor:pointer;border-radius:12px;padding:8px 16px;font-weight:900;font-size:18px;background:#101a60;color:#fff;border:2px solid #2a3a9a}.gk-esik button.on{border-color:#ffd23f;background:#4a3a10}
.gk-setsec.dort{grid-template-columns:repeat(4,1fr)}
#km-oyun-wrap #km-oyun-govde .gk-kart .dag-yeni{display:inline-block !important}
@media (max-height:820px){.gk-kart-tilki{display:none}}
@media (max-width:600px){.gk-setsec,.gk-setsec.dort{grid-template-columns:1fr}.gk-setsec .d{display:none}}
@media (prefers-reduced-motion:reduce){.gk-isinlar i,.gk-ampul,.gk-sunucu img,.gk-konf i,.gk-sik button.parla{animation:none}.gk-pano{transition:none}}`;
        document.head.appendChild(st);
    }

    window.gkSahneKur = gkSahneKur;
    window.gkGuncelle = gkGuncelle;
    window.gkSeri = gkSeri;
    // ⚡ toplu giriş: bütün harfler açılınca dur, kalan oklar boşa gitmesin
    (window.kmTopluDur = window.kmTopluDur || {}).gizlikelime = () => { const st = durum(); return st.faz === 'oyun' && kapaliSay(st) === 0 ? 'Bütün harfler açık! Kelime ne?' : ''; };
    window.gkAnlik = gkAnlik;
    window.gkGeriYukle = gkGeriYukle;
    window.gkSporcu = gkSporcu;
    window.gkCevapTest = () => LISTE[durum().ki].kelime; // e2e
    window.gkListeTest = () => LISTE.map((x) => ({ kelime: x.kelime, set: x.set, ipucu: x.ipucu })); // e2e
})();
