// ☕🎓 MOLA DERSİ içerikleri (v643, 2026-12-27). Kullanıcı (mola videosu fotoğrafı): "burası daha geniş ve eğitici olsun, mola süresi
// burada gözükmüyor onu da çöz". Video Ders (dagsk-video-ders.js) sec.mola ile açılınca her videodan sonra sırayla bir SORU ya da bir
// ŞİMDİ SEN DENE (yaysız hareket) gelir. Buradaki metinler hem klasik hem makaralı yayda yanlış olmayacak kadar genel tutuldu.
// Soru: s soru, c şıklar (İLK şık doğru, ekranda karışır), n neden. Dene: b başlık, m üç adım, sn süre.
(function () {
    'use strict';
    if (window.MOLA_DERS) return;
    const SORU = {
        durus: [
            { s: 'Atış çizgisinde ayaklar nasıl durur?', c: ['Omuz genişliğinde açık', 'Yan yana bitişik', 'Olabildiğince açık'], n: 'Omuz genişliği dengeyi sağlar, gövde sallanmaz.' },
            { s: 'Ağırlığın nerede olmalı?', c: ['İki ayağa eşit', 'Yalnız ön ayakta', 'Yalnız topuklarda'], n: 'Eşit ağırlık, her okta aynı duruş demek.' },
            { s: 'Çekerken omuzların nerede olmalı?', c: ['Aşağıda, rahat', 'Kulaklara yakın', 'Öne kapanmış'], n: 'Omuz kalkarsa yay kolu titrer, sırtını kullanamazsın.' },
            { s: 'Çekerken gövden geriye yatıyorsa ne yaparsın?', c: ['Dururum, dik dururum, baştan başlarım', 'Daha hızlı çekerim', 'Öyle bırakırım'], n: 'Bozuk duruşla atma. İndir, düzelt, yeniden başla.' }
        ],
        tutus: [
            { s: 'Yayı elinde nasıl tutarsın?', c: ['Gevşek, avucuma yaslanır', 'Yumruk gibi sıkarım', 'Yalnız parmak ucuyla'], n: 'Yayı sıkarsan bırakırken yana döner, ok da yana gider.' },
            { s: 'Oku takarken ok ucu nereye bakar?', c: ['Yere ya da hedefe', 'Arkadaşıma', 'Tavana'], n: 'Güvenlik kuralı: ok ucu hiçbir zaman bir insana dönmez.' },
            { s: 'Ok ipe doğru takılınca ne duyarsın?', c: ['Küçük bir "tık"', 'Hiçbir şey', 'Uzun bir ıslık'], n: '"Tık" sesi okun ipe oturduğunu söyler.' },
            { s: 'Yay elinin parmakları nasıl olmalı?', c: ['Rahat ve gevşek', 'Kaskatı', 'Okun üstünde'], n: 'Gevşek parmak yayı itmez, yay kendi yolunda kalır.' }
        ],
        cekis: [
            { s: 'Yayı en çok neresiyle çekeriz?', c: ['Sırt kaslarıyla', 'Bilekle', 'Boyunla'], n: 'Sırt büyük ve güçlüdür, kol gibi çabuk yorulmaz.' },
            { s: 'Yay kolun nasıl olmalı?', c: ['Hedefe uzanmış, sabit', 'Aşağı sarkmış', 'Sallanıyor'], n: 'Yay kolu oynarsa ok da oynar.' },
            { s: 'Çeken dirseğin nereye gider?', c: ['Geriye', 'Yere', 'Öne'], n: 'Dirsek geriye gidince sırtın çalışır.' },
            { s: 'Çektin ama atmaktan vazgeçtin. Ne yaparsın?', c: ['Yavaşça, kontrollü indiririm', 'İpi birden bırakırım', 'Yayı atarım'], n: 'Yay boşa bırakılmaz. Hem yaya hem sana zarar verebilir.' }
        ],
        capa: [
            { s: 'Çapa ne demek?', c: ['Çeken elin yüzde hep aynı yere gelmesi', 'Yayı yere koymak', 'Oku hızlı atmak'], n: 'Aynı yer, aynı atış demek.' },
            { s: 'Çapaya gelince ne yaparsın?', c: ['Biraz bekler, nişan alırım', 'Hemen bırakırım', 'Başımı oynatırım'], n: 'Kısa ve sakin bir bekleyiş nişanı oturtur.' },
            { s: 'Baş ipe mi gider, ip yüze mi gelir?', c: ['İp yüze gelir', 'Baş ipe gider', 'İkisi de oynar'], n: 'Baş sabit kalırsa gözün hep aynı yerden bakar.' },
            { s: 'Nişan alırken çok titriyorsan?', c: ['İndirir, dinlenir, baştan alırım', 'Gözümü kapatırım', 'Aceleyle bırakırım'], n: 'İndirmek hata değil. Şampiyonlar da indirir.' }
        ],
        birakis: [
            { s: 'Ok gidince yay kolun ne yapar?', c: ['Hedefte kalır', 'Hemen iner', 'Yana kaçar'], n: 'Ok yaydan çıkarken kol inerse ok da iner.' },
            { s: 'Bırakışta başın ne yapar?', c: ['Kıpırdamaz', 'Oka bakmak için kalkar', 'Yana döner'], n: 'Okun nereye gittiğine sonra bakarsın, önce atışı bitir.' },
            { s: 'İyi bir bırakış nasıldır?', c: ['Yumuşak ve sakin', 'Sert ve ani', 'Sıçrayarak'], n: 'Vurup çekersen ok yana kaçar.' },
            { s: 'Bıraktıktan sonra çeken el nereye gider?', c: ['Geriye', 'Öne', 'Yere'], n: 'Sırtın çekmeyi sürdürür, el kendiliğinden geriye kayar.' }
        ],
        takip: [
            { s: 'Atış ne zaman biter?', c: ['Ok hedefe varınca', 'İpi bırakınca', 'Yayı kaldırınca'], n: 'Ok hedefe varana kadar duruşunu koru.' },
            { s: 'Ok giderken ne yaparsın?', c: ['Kıpırdamadan beklerim', 'Hemen yürürüm', 'Arkadaşıma dönerim'], n: 'Bu beklemeye takip denir. Atışın son adımıdır.' }
        ],
        bilgi: [
            { s: 'Ok çizgiye değerse hangi puan sayılır?', c: ['Yüksek olan', 'Düşük olan', 'Hiçbiri'], n: 'Çizgiye değmesi yeter, yüksek puan yazılır.' },
            { s: 'Oklar ne zaman toplanır?', c: ['Üç düdükten sonra', 'Kendi oklarım bitince', 'İstediğim zaman'], n: 'Üç düdük: atış bitti, herkes güvende demek.' },
            { s: 'Hedefe nasıl gidilir?', c: ['Yürüyerek', 'Koşarak', 'Zıplayarak'], n: 'Yerde ok olabilir, koşan düşebilir.' },
            { s: 'Ok çekerken arkada kim durmalı?', c: ['Hiç kimse', 'En yakın arkadaşım', 'Sıradaki sporcu'], n: 'Ok birden çıkınca arkadakine çarpabilir.' },
            { s: 'Çatlak bir ok bulursan?', c: ['Atmam, hocama veririm', 'Bir kez daha atarım', 'Sadağıma geri koyarım'], n: 'Çatlak ok atarken kırılabilir.' }
        ],
        kondisyon: [
            { s: 'Okçu neden karın ve sırt çalışır?', c: ['Gövde sallanmasın diye', 'Daha hızlı koşmak için', 'Gerek yoktur'], n: 'Güçlü gövde, sakin nişan demek.' },
            { s: 'Hareket yaparken nefes nasıl olmalı?', c: ['Düzenli alıp veririm', 'Hep tutarım', 'Çok hızlı alırım'], n: 'Nefesini tutarsan çabuk yorulursun.' },
            { s: 'Hangisi daha değerli?', c: ['Az ama doğru tekrar', 'Çok ama bozuk tekrar', 'En ağır olanı kaldırmak'], n: 'Vücut neyi tekrar edersen onu öğrenir.' }
        ],
        makarali: [
            { s: 'Nişanın hep oynuyor. Ağırlığı nereye eklersin?', c: ['Ön rodun ucuna', 'Kabzaya', 'Oka'], n: 'Elinden uzaktaki ağırlık titremeye daha çok direnir.' },
            { s: 'Nişanın sakin ama hep aşağıda. İlk ne denersin?', c: ['Ön uçtan biraz ağırlık azaltırım', 'Ön uca ağırlık eklerim', 'Kabzayı sıkarım'], n: 'Ön taraf ağırsa yay öne eğilir, nişan aşağı iner.' },
            { s: 'Nişanın sakin ama hep sağda ya da solda. Neye bakarsın?', c: ['Kabza tutuşuma', 'Ön ağırlığa', 'Okun rengine'], n: 'Ağırlık yalnız aşağı çeker, yayı yana itemez.' },
            { s: 'Bir seferde kaç şeyi değiştirirsin?', c: ['Yalnız birini', 'Hepsini', 'İkisini birden'], n: 'İki şeyi birden değiştirirsen hangisi işe yaradı bilemezsin.' },
            { s: 'Başta iyi, sonra nişan düşüyor. Neden?', c: ['Kolum yoruluyor, yay ağır geliyor', 'Hedef hareket ediyor', 'Ok çok hafif'], n: 'O zaman ağırlığı biraz azaltırız.' },
            { s: 'Duvar ne demek?', c: ['Yayın artık daha fazla gelmediği yer', 'Hedefin arkası', 'Yayın sapı'], n: 'Duvara gelince sırtınla yaslanırsın.' },
            { s: 'Makaralı yayda en ağır yer neresi?', c: ['Çekişin ortası', 'Çekişin sonu', 'Hep aynı'], n: 'Sonra makaralar döner ve yük azalır.' },
            { s: 'Çekerken başparmağın nerede durur?', c: ['Tetikten uzakta', 'Tetiğin düğmesinde', 'Kirişte'], n: 'Tetik erken açılmasın diye. Bu bir güvenlik kuralıdır.' },
            { s: 'Tetiği ne açmalı?', c: ['Sırtımın çalışması', 'Başparmağımın birden basması', 'Yay kolum'], n: 'Birden basınca nişan kaçar.' },
            { s: 'Nişangâhın yuvarlağı nerede durmalı?', c: ['Bakış deliğinin tam ortasında', 'Bakış deliğinin altında', 'Fark etmez'], n: 'İki yuvarlak iç içe durursa her okta aynı yere bakarsın.' },
            { s: 'Kabarcık yana kaçtı. Ne olmuş?', c: ['Yay yana yatmış', 'Ok bitmiş', 'Hedef oynamış'], n: 'Kabarcık ortadaysa yay diktir.' },
            { s: 'Makaralı yay boşa (oksuz) bırakılır mı?', c: ['Asla', 'Isınırken bırakılır', 'Yavaşça bırakılır'], n: 'Oksuz bırakmak yayı kırabilir, seni de yaralayabilir.' }
        ],
        moti: [
            { s: 'Kötü bir oktan sonra ne yaparsın?', c: ['Nefes alır, sıradaki oka bakarım', 'Çok kızarım', 'Atmayı bırakırım'], n: 'Giden ok geri gelmez. Sıradaki ok yepyeni.' },
            { s: 'Şampiyonları şampiyon yapan ne?', c: ['Çok ve düzenli çalışma', 'Yalnız şans', 'Pahalı yay'], n: 'Her gün biraz çalışmak, bir gün çok çalışmaktan iyidir.' },
            { s: 'Arkadaşın yarışmayı kazanırsa?', c: ['Tebrik ederim', 'Konuşmam', 'Bahane bulurum'], n: 'İyi sporcu rakibine de saygı duyar.' },
            { s: 'Yarışmada heyecanlanırsan?', c: ['Yavaş nefes alır, aynı sırayla atarım', 'Hızlı hızlı atarım', 'Her şeyi değiştiririm'], n: 'Her okta aynı sıra, heyecanı sakinleştirir.' }
        ]
    };
    SORU.isinma = SORU.kondisyon;
    const DENE = {
        durus: [{ b: 'Duruşunu kur', m: ['Ayaklarını omuz genişliğinde aç', 'Omuzlarını indir, dik dur', 'Gözünü kapat, kıpırdamadan dur'], sn: 20 }, { b: 'Ağaç ol', m: ['İki ayağınla yere kök sal', 'Kollarını yana aç, omuzlar aşağıda', 'Hiç sallanmadan bekle'], sn: 20 }],
        tutus: [{ b: 'Yay elini kur', m: ['Kolunu yana uzat, elini dik tut', 'Yumruğunu sık, sonra gevşet', 'Parmakların gevşek kalsın'], sn: 18 }],
        cekis: [{ b: 'Yaysız çek', m: ['Bir kolunu hedefe uzat', 'Öbür elini yavaşça çenene getir', 'Kürek kemiklerini yaklaştır, bekle'], sn: 22 }, { b: 'Sırtını bul', m: ['Dirseklerini omuz hizasına kaldır', 'İkisini birden geriye götür', 'Sırtının sıkıştığını hisset, bırak'], sn: 20 }],
        capa: [{ b: 'Çapanı bul', m: ['Elini çenenin altına getir', 'Başını oynatmadan indir', 'Üç kez aynı yere getir'], sn: 20 }, { b: 'Sakin nişan', m: ['Parmağını uzakta bir noktaya tut', 'Yavaş nefes al, yavaş ver', 'Parmağın titremeden bekle'], sn: 20 }],
        birakis: [{ b: 'Yumuşak bırak', m: ['Yaysız çek, çapaya gel', 'Parmaklarını gevşet, elin geriye kaysın', 'Yay kolun hedefte kalsın'], sn: 20 }],
        takip: [{ b: 'Bitir ve bekle', m: ['Yaysız çek ve bırak', 'Yay kolun havada kalsın', 'İçinden üçe kadar say, sonra indir'], sn: 20 }],
        bilgi: [{ b: 'Omuzlarını dinlendir', m: ['Omuzlarını geriye beş kez çevir', 'Kolunu göğsünün önünden çapraz esnet', 'Öbür kolla da yap'], sn: 25 }],
        kondisyon: [{ b: 'Tek ayak dengesi', m: ['Tek ayağının üstünde dur', 'Kollarını yana aç', 'Yarısında ayak değiştir'], sn: 24 }],
        makarali: [{ b: 'Gevşek kabza', m: ['Yay kolunu uzat, yumruğunu sık', 'Parmaklarını gevşet, bilek düz kalsın', 'Elini oynatmadan bekle'], sn: 20 }, { b: 'Sakin nişan', m: ['Kolunu uzat, uzakta bir nokta seç', 'Parmağın kendiliğinden dolaşsın, zorlama', 'Yavaş nefes ver, noktada kal'], sn: 22 }],
        moti: [{ b: 'Şampiyon nefesi', m: ['Burnundan dörde kadar say, nefes al', 'Ağzından altıya kadar say, ver', 'Gözünü kapat, güzel bir ok düşün'], sn: 24 }]
    };
    DENE.isinma = DENE.bilgi;
    // v667: En Sık 12 Hata (h01–h12) — her videonun kendi sorusu; dene hareketi videonun evresinden. [evre, soru, doğru, yanlış, yanlış, neden]
    const HATA = [
        ['durus', 'Ayakların bitişikse ne olur?', 'Gövdem sallanır', 'Ok hızlanır', 'Hiçbir şey olmaz', 'Omuz genişliği seni yere sabitler.'],
        ['durus', 'Çekerken gövden geriye yatıyorsa oklar nasıl dağılır?', 'Yukarı ve aşağı', 'Hepsi ortaya gider', 'Hiç dağılmaz', 'Her okta başka kadar yatarsın, ok da başka yere gider.'],
        ['tutus', 'Yayı yumruk gibi sıkarsan ne olur?', 'Yay döner, ok yana kaçar', 'Ok daha düz gider', 'Yay hafifler', 'Yay avucuna yaslanır, parmakların gevşek kalır.'],
        ['durus', 'Yay omzunu ne zaman indirirsin?', 'Çekmeden önce', 'Tam çekişte', 'Ok gidince', 'Yay çekiliyken omzu indirmek çok zordur.'],
        ['durus', 'Kiriş koluna çarpıyorsa neyi döndürürsün?', 'Dirseğimi', 'Başımı', 'Ayaklarımı', 'Elin sabit kalır, dirsek döner, kirişin yolu açılır.'],
        ['tutus', 'Çeken elinin bileği nasıl olmalı?', 'Düz', 'Dışarı bükük', 'İçeri bükük', 'Elin yalnızca bir kancadır, işi sırtın yapar.'],
        ['capa', 'Kim kime gelir?', 'Kiriş yüzüme gelir', 'Başım kirişe gider', 'İkisi de öne gider', 'Baş sabit kalırsa gözün hep aynı yerden bakar.'],
        ['capa', 'Kısa çekersen ok nereye gider?', 'Aşağı', 'Yukarı', 'Hep ortaya', 'Az çekilen yay oku yavaş gönderir, ok aşağı düşer.'],
        ['cekis', 'Çeken dirseğin nerede durmalı?', 'Okun biraz üstünde', 'Belimin yanında', 'Yere yakın', 'Dirsek düşünce sırtın çalışamaz, kolun yorulur.'],
        ['capa', 'Çok bekledin, elin titriyor. Ne yaparsın?', 'Yayı indirir, baştan başlarım', 'Hemen bırakırım', 'Daha çok beklerim', 'İndirmek hata değil, cesur bir karardır.'],
        ['birakis', 'Bırakırken parmakların ne yapar?', 'Gevşer', 'Sonuna kadar açılır', 'Kirişi iter', 'Açılan el kirişi yana iter, ok sağa sola kaçar.'],
        ['takip', 'Ok gidince yay kolun ne yapar?', 'Hedefi göstermeye devam eder', 'Hemen iner', 'Yana açılır', 'Kol erken inerse ok da aşağı gider.'],
        // v671: 12 Hata Daha (h13–h24)
        ['durus', 'Ayak uçların nereye bakmalı?', 'Yana', 'Hedefe', 'Birbirine', 'Ayaklar hedefe dönerse gövde de döner.'],
        ['durus', 'Çekerken kalçan nerede kalmalı?', 'Ayaklarımın ortasında', 'Hedefe doğru', 'Geride', 'Ağırlığın iki ayağına eşit binsin.'],
        ['tutus', 'Kiriş parmağının neresinde durur?', 'İlk boğumda', 'En uçta', 'Avucumda', 'Derin kanca sıkmadan tutar.'],
        ['cekis', 'Çeken omzun kulağına kalkarsa ne yorulur?', 'Boynum', 'Bacağım', 'Hiçbir şey', 'Omuz aşağıda kalırsa işi sırtın yapar.'],
        ['tutus', 'Yayın sağa yatarsa ok nereye gider?', 'Sağa ve biraz aşağı', 'Hep ortaya', 'Yukarı', 'Ok, yayın yattığı yana gider.'],
        ['cekis', 'Çekerken okun ucu nereye bakar?', 'Hedefe', 'Gökyüzüne', 'Yere', 'Ok kaçarsa bile hedefe gitsin. Bu bir güvenlik kuralıdır.'],
        ['cekis', 'Nişan alırken sırtın ne yapar?', 'Çekmeye devam eder', 'Dinlenir', 'Öne eğilir', 'Sırt durursa el öne kaçar, ok aşağı düşer.'],
        ['capa', 'Nefesini ne kadar verip atarsın?', 'Yarısını', 'Hiç vermem', 'Hepsini', 'Dolu göğüs omuzları kaldırır, seni titretir.'],
        ['tutus', 'Yayın yükünü ne taşımalı?', 'Kemiklerim', 'Parmaklarım', 'Boynum', 'Bilek düzse yük kemiğe biner, kemik yorulmaz.'],
        ['birakis', 'Bırakınca çeken elin ne yapar?', 'Kendiliğinden geriye kayar', 'Yerinde kalır', 'Öne gider', 'Sırt çekmeye devam ederse el geriye gider.'],
        ['cekis', 'Yukarıdan bakınca dirseğin nerede?', 'Okla aynı çizgide', 'Yüzümün önünde', 'Göğsümün altında', 'Dirsek önde kalırsa kiriş yana çekilir.'],
        ['capa', 'Bırakmadan önce ne olmalı?', 'Elim çeneme oturmalı', 'Hemen bırakmalıyım', 'Gözümü kapatmalıyım', 'Önce el yerine gelir, sonra nişan, sonra atış.']
    ];
    // v671: Makaralı 12 Hata (mh01–mh12)
    const MHATA = [
        ['birakis', 'Atışı ne başlatır?', 'Sırtımın sıkılması', 'Başparmağımın vurması', 'Yay kolum', 'Birden basınca yay sarsılır.'],
        ['cekis', 'Çekerken başparmağın nerede?', 'Düğmeden uzakta', 'Düğmenin üstünde', 'Kirişte', 'Tetik erken açılırsa elin yüzüne çarpar.'],
        ['tutus', 'Tetiği nasıl tutarsın?', 'Parmaklarım gevşek bir kanca', 'Yumruk gibi sıkarım', 'İki parmak ucumla', 'Sıkılan el atışta sıçrar.'],
        ['tutus', 'Tetik elinin bileği nasıl olmalı?', 'Düz', 'Dışa bükük', 'İçe bükük', 'Güç dirsekten oka düz bir yoldan gider.'],
        ['capa', 'Elini çenene nasıl koyarsın?', 'Hafifçe değdiririm', 'Sıkıca bastırırım', 'Hiç değdirmem', 'Bastırırsan kiriş yana gider, oklar sağa sola kaçar.'],
        ['cekis', 'Duvarda ne zamana kadar kalırsın?', 'Ok gidene kadar', 'Nişan alana kadar', 'Bir saniye', 'Duvardan ayrılırsan her ok başka güçle çıkar.'],
        ['tutus', 'Kabzayı sıkarsan ne olur?', 'Yay döner, ok yana kaçar', 'Ok hızlanır', 'Yay hafifler', 'Yay avucuna yaslanır, parmakların gevşek kalır.'],
        ['capa', 'Bakış deliği gözüne gelmiyor. Ne yaparsın?', 'Antrenörüme söylerim', 'Başımı eğerim', 'Gözümü kısarım', 'Baş yerinde kalır, deliğin yeri ayarlanır.'],
        ['cekis', 'Tetik dirseğin nerede durmalı?', 'Okun biraz üstünde', 'Belimin yanında', 'Göğsümün önünde', 'Dirsek düşünce sırtın çalışamaz.'],
        ['durus', 'Yay sana uzun geliyorsa ne olur?', 'Geriye yatarım', 'Daha iyi atarım', 'Hiçbir şey olmaz', 'Çekiş boyunu antrenörün ayarlar.'],
        ['capa', 'Vazgeçtin, yayı indireceksin. İlk ne yaparsın?', 'Başparmağımı düğmeden uzaklaştırırım', 'Gözümü kapatırım', 'Kirişi bırakırım', 'Sonra yayı iki kolunla yavaşça geri bırakırsın.'],
        ['takip', 'Tetik açıldı. Atış bitti mi?', 'Hayır, ok varana kadar beklerim', 'Evet, kolumu indiririm', 'Evet, arkamı dönerim', 'Yay erken kayarsa ok da kayar.']
    ];
    [['hata', HATA], ['mhata', MHATA]].forEach(([a, L]) => L.forEach((h, i) => { SORU[a + (i + 1)] = [{ s: h[1], c: [h[2], h[3], h[4]], n: h[5] }]; DENE[a + (i + 1)] = DENE[h[0]]; }));
    // Kabza tutuşu A mı B mi (a10): videonun kendi sorusu; dene hareketi tutuş evresinden.
    SORU.kabza10 = [{ s: 'Baskı elinin neresinde olmalı?', c: ['Başparmağımın altındaki etli yerde', 'Avucumun tam ortasında', 'Parmak uçlarımda'], n: 'Orası yayı düz iter. Parmakların gevşek kalır, yay elinde dönmez.' }];
    DENE.kabza10 = DENE.tutus;
    // v696: a11–a28 (ip, çapa, bırakış ve sırt ağır çekim, oklar nereye) her videonun kendi sorusu. [evre, soru, doğru, yanlış, yanlış, neden]
    const YENI = {
        11: ['tutus', 'İpi parmağının neresiyle tutarsın?', 'İlk boğumuyla', 'Tırnağının ucuyla', 'Avucumun içiyle', 'İlk boğum sıkmadan tutar, ip parmaktan kaymaz.'],
        12: ['capa', 'Çapa yerini nasıl seçersin?', 'Okların en sıkı toplandığı yeri', 'Her okta başka yeri', 'En hızlı geleni', 'Her atışta aynı yere gelen el, aynı yere giden ok demek.'],
        13: ['birakis', 'Bırakırken parmaklarına ne yaparsın?', 'Yalnız gevşetirim', 'Hızla açarım', 'Daha çok sıkarım', 'Yolu ip kendisi açar. Sen yalnız bırakmayı unut.'],
        14: ['birakis', 'Parmaklarını hızla açarsan ip nereye gider?', 'Yana', 'Dümdüz ileri', 'Hiçbir yere', 'Yana giden ip oku sallandırır.'],
        15: ['takip', 'Ok gidince çeken elin nerede biter?', 'Boynumun yanında', 'Hedefin önünde', 'Belimde', 'Sırtın çekmeye devam ederse el kendiliğinden oraya kayar.'],
        16: ['cekis', 'Çenedeyken yayın yükünü ne taşımalı?', 'Sırtım', 'Parmaklarım', 'Boynum', 'Dirsek arkaya dönünce yük koldan sırta geçer.'],
        17: ['cekis', 'Sırtının çalıştığını nerede hissedersin?', 'Kürek kemiklerimin arasında', 'Boynumda', 'Bileğimde', 'Boynun yoruluyorsa omzun kalkmış demektir, indir.'],
        18: ['takip', 'Yay kolun ne zaman iner?', 'Ok hedefe varınca', 'İpi bırakır bırakmaz', 'Ok çıkmadan önce', 'Ok yaydan çıkarken kol inerse ok aşağı gider.'],
        19: ['tutus', 'Ok çıkınca yay öne atlıyor. Bu doğru mu?', 'Evet, parmak bağı onu yakalar', 'Hayır, sıkı tutmalıyım', 'Hayır, iki elle tutmalıyım', 'Sıkan el yayı döndürür, ok yana kaçar.'],
        20: ['cekis', 'Yukarıdan bakınca ok, el ve dirsek nasıl durur?', 'Tek çizgide', 'Üçgen gibi', 'Çember gibi', 'Dirsek önde kalırsa ip yana çekilir.'],
        21: ['birakis', 'Bırakış anında sırtın ne yapar?', 'Çekmeye devam eder', 'Durur', 'Öne eğilir', 'Sırt durursa el öne kaçar, ok aşağı düşer.'],
        22: ['takip', 'Bir atış ne zaman biter?', 'Ok hedefe varınca', 'Yayı kaldırınca', 'İpi bırakınca', 'Sonuna kadar kıpırdamayan, her okta aynı atışı yapar.'],
        23: ['bilgi', 'Okların dağınık. İlk ne yaparsın?', 'Tekniğimi düzeltirim', 'Nişangâhı çeviririm', 'Yayımı değiştiririm', 'Nişangâh yalnız sıkı bir grup olunca çevrilir.'],
        24: ['bilgi', 'Tekniğin doğru, oklar hep solda. Nişangâhı ne yana çevirirsin?', 'Sola', 'Sağa', 'Yukarı', 'Nişangâh, okların gittiği yöne çevrilir.'],
        25: ['bilgi', 'Yayın sağa yatarsa ok nereye gider?', 'Sağa', 'Sola', 'Hep ortaya', 'Ok, yayın yattığı yana gider. Yayını dik tut.'],
        26: ['bilgi', 'Elin çenenden aşağıda kalırsa ok nereye gider?', 'Yukarı', 'Aşağı', 'Hep ortaya', 'El aşağıdaysa okun ucu yukarı bakar.'],
        27: ['bilgi', 'Elin çenene gelmeden bırakırsan ok nereye gider?', 'Aşağı', 'Yukarı', 'Hep ortaya', 'Az çekilen yay oku yavaş gönderir.'],
        28: ['capa', 'Nişana nereden girersin?', 'Sarının biraz üstünden', 'Yerden', 'Yandan', 'Yukarıdan inerken omzun aşağıda kalır.']
    };
    Object.keys(YENI).forEach((i) => { const h = YENI[i]; SORU['yeni' + i] = [{ s: h[1], c: [h[2], h[3], h[4]], n: h[5] }]; DENE['yeni' + i] = DENE[h[0]]; });
    const ozelNo = (m) => { const f = (m && m.dosya) || '', e = /^a(1[1-9]|2[0-8])-.*-sesli/.exec(f); return /^a10-kabza-/.test(f) ? 'kabza10' : e ? 'yeni' + e[1] : ''; };
    const hataNo = (m) => { const e = /^(m?)h(\d\d)-hata-/.exec((m && m.dosya) || ''); return e ? e[1] + 'hata' + (+e[2]) : ''; };
    const son = {}; // aynı soru, havuz bitmeden yeniden gelmez (sayfa açık kaldıkça)
    function sec(tablo, ad, konu) {
        const l = tablo[konu] || tablo.bilgi, a = ad + (tablo[konu] ? konu : 'bilgi'); let k = son[a]; if (!k || !k.length) { k = l.map((x, i) => i).sort(() => Math.random() - .5); if (k.length > 1 && l[k[0]] === son[a + '_']) k.push(k.shift()); }
        const x = l[k.shift()]; son[a] = k; son[a + '_'] = x; return x;
    }
    // havuz kaydının konusu: evre; DAĞ Kondisyon klipleri "bilgi" yazıyor ama soruları kondisyon
    const konu = (m) => ozelNo(m) ? ozelNo(m) : hataNo(m) ? hataNo(m) : /^Makaralı/.test((m && m.grup) || '') ? 'makarali' : /kondisyon/i.test((m && m.grup) || '') ? 'kondisyon' : (m && m.faz) || (m && m.tur === 'analiz' ? 'birakis' : 'bilgi');
    window.MOLA_DERS = { SORU, DENE, konu, soru: (k) => { const x = sec(SORU, 's', k); return { s: x.s, n: x.n, dogru: x.c[0], c: x.c.slice().sort(() => Math.random() - .5) }; }, dene: (k) => sec(DENE, 'd', k) };
})();
