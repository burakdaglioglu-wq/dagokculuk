// 🎬 Ok anı + ŞİMDİ cümlesi + anlatıcı (2026-11-16, v423). Kullanıcı: "oyun içerikleri çok kötü, çocuklar sıkılıyor" —
// sebep: okun etkisi görünmüyor, ne olduğu anlaşılmıyor. Top Savaşı taslağı onaylandı ("YAP"), aynı katman son haftalardaki
// bütün oyunlara:
//   • ŞİMDİ cümlesi: oyunun üstünde tek büyük cümle + renk lejantı (9-10 / 7-8 / 5-6 / altı ne yapar), #an-simdi.
//   • Ok anı: her seride oyun alanı kararır, çocuğun adı büyük, 3 ok tek tek oyunun kendi diliyle ("+6 SN!", "PANZEHİR OKU!")
//     ve sesle düşer; sonra anlatıcı tek cümle söyler, ardından oyunun kendi animasyonu başlar. Gerçek skora dokunmaz.
//   • Kapatılabilir: ŞİMDİ şeridindeki "🎬 An" düğmesi (cihazda hatırlanır: dag_km_an_kapali). Ses, oyunların sessiz ayarına uyar.
// Takım/çoklu modda an gösterilmez (app.js kancası). Kanca: kmOyunIlerlet → anSeriGoster(tema, s, kaydedilecek, devam);
// kmOyunKabukGuncelle → anTazele(tema).
(function () {
    'use strict';
    const $ = (id) => document.getElementById(id);
    const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const ilkAd = (ad) => String(ad || '').trim().split(/\s+/)[0] || '';
    const buyukTR = (t) => String(t || '').toLocaleUpperCase('tr-TR');
    function kademe(v) {
        const p = String(v == null ? '' : (typeof v === 'object' ? v.puan : v)).toUpperCase();
        if (p === 'X' || p === '10' || p === '9') return 'sari';
        if (p === '8' || p === '7') return 'kirmizi';
        if (p === '6' || p === '5') return 'mavi';
        if (p === '4' || p === '3') return 'siyah';
        if (p === '2' || p === '1') return 'beyaz';
        return 'iska';
    }
    const RENK = { sari: '#ffd23f', kirmizi: '#ff5a5a', mavi: '#4aa8ff', siyah: '#d5dbe4', beyaz: '#f4f4f4', iska: '#9fb2c4' };
    const IYI = { sari: 1, kirmizi: 1 };
    // v475 — seri sonu spiker (kullanıcı: "oyun içi ses hâlâ eski, her sporcu için farklı cümleler kursun"):
    // ad ayrı kayıt (/ses/ad/<adSlug>.mp3, "Burak!") + oyunun 3 kademesinden (iyi/orta/zayıf) rastgele cümle (/ses/an/<tema>-<k>-<j>.mp3).
    // Sesler Gemini "Fenrir" (scripts/an-ses-gemini.mjs bu bloğu okur — JSON kalmalı). Zayıf seri cümleleri yüreklendirir, utandırmaz.
    /*AN_CUMLE*/const AN_CUMLE = {
"topsavasi": [["Korsan gemisine tam isabet!", "Toplar patlıyor, korsan sarsıldı!", "Ne atış! Korsanın direği yıkıldı!", "Gemi su alıyor, harika seri!", "Korsan kaptan şaşkın, müthiş vuruş!", "Top üstüne top, korsan batıyor!"],["Topu gemiye ulaştırdı!", "Güzel isabet, korsan hissetti!", "Korsan gemisinde bir delik daha!", "Sağlam bir atış!", "Korsana bir top daha!", "İyi gidiyor, devam!"],["Bu sefer olmadı, korsan barut topluyor!", "Korsan gülüyor, sıradaki gösterecek!", "Toplar suya düştü, dikkat!", "Korsan yaklaşıyor, hep birlikte toparlanalım!", "Ucu ucuna kaçtı, bir dahakine!", "Barut fıçısı doluyor, acele edelim!"]],
"kacis": [["Fırtına gibi esti, gemi uçuyor!", "Yelkenler patladı, ne hız!", "Korsanlar toz yuttu!", "Rüzgârın kralı geldi!", "Gemi dalgaların üstünden uçuyor!", "Müthiş seri, korsanlar geride kaldı!"],["Yelkenleri doldurdu!", "Gemi ilerliyor, güzel!", "Rüzgâr arkamızda!", "Bir adım daha uzaklaştık!", "Sağlam bir seri!", "Rotada ilerliyoruz!"],["Rüzgâr zayıf, korsanlar yaklaşıyor!", "Yelkenler sarktı, dikkat!", "Korsan dürbünle bakıyor, hızlanalım!", "Bu sefer rüzgâr küstü, sıradaki üflesin!", "Korsanlar kürek çekiyor, acele!", "Az kaldı yakalanıyorduk!"]],
"filo": [["Arkadan rüzgâr aldı, uçuyor!", "Gemisi roket gibi!", "Rakip gemiler şaşkın!", "Adaya doğru dev bir sıçrama!", "Muhteşem seri, yelkenler dolu!", "Dalgaları yararak geçiyor!"],["İlerliyor!", "Gemisi yol aldı!", "Güzel bir rüzgâr!", "Adaya biraz daha yaklaştı!", "Sakin ama emin adımlarla!", "Rotayı koruyor!"],["Yavaşladı, rüzgâr bekliyor!", "Yelkenler biraz boş kaldı!", "Bir sonraki seride rüzgâr onun!", "Dalgalar zorladı ama pes yok!", "Gemi demir attı, kısa bir mola!", "Sabır, rüzgâr geri gelecek!"]],
"catikosu": [["Çatıların üstünden uçuyor!", "Ninja gibi sessiz, ninja gibi hızlı!", "Ne sıçrayış! Çatı arası geçildi!", "Gölge gibi kayıp gitti!", "Kiremitler bile duymadı!", "Muhteşem ninja koşusu!"],["Koşuyor!", "Çatıdan çatıya ilerliyor!", "Güzel bir adım!", "Ninja yolda!", "Sağlam ilerleme!", "Kapıya biraz daha yaklaştı!"],["Yavaşladı, çatı arası tehlikeli!", "Ayağı kaydı ama düşmedi!", "Kiremitler tıngırdadı, dikkat!", "Bekçiler duymasın, toparlan!", "Bu sefer tökezledi, sıradaki atlasın!", "Derin nefes, ninja geri döner!"]],
"ejderkule": [["Muhafızı sarstı!", "Shurikenler yağmur gibi!", "Muhafızın kalkanı titriyor!", "Ne atış! Muhafız sendeledi!", "Kuleye giden yol açılıyor!", "Ejder bile duydu bu vuruşu!"],["İsabet ettirdi!", "Shuriken hedefte!", "Muhafız bir adım geriledi!", "Güzel vuruş!", "Kalkana bir çizik daha!", "Devam, muhafız yoruluyor!"],["Muhafız gülüyor, daha sert vurun!", "Shurikenler kalkana çarptı!", "Muhafız esniyor, hadi uyandıralım!", "Bu sefer olmadı, sıradaki göstersin!", "Kule hâlâ uzak, hep birlikte!", "Muhafız rahatladı, hemen toparlanalım!"]],
"zombi": [["Panzehir yerine ulaştı! Soğukkanlı kaldın, aferin.", "Zombiler geri geri gidiyor! Çok sağlam attın.", "Arkadaşların sana sarılacak, hem de zombi gibi değil!", "İşte cesaret böyle bir şey. Eline sağlık!", "Şehir biraz daha aydınlandı! Aynı sakinlikle devam."],["Zombi durdu, başını kaşıdı. İyi iş!", "Barikat sağlam, sen de sağlamsın.", "Güzel, biraz zaman kazandık. Sıradaki hazır olsun!", "Panzehir işe yarıyor. Biraz daha!"],["Zombiler yavaş, biz de telaşsızız. Bir nefes al.", "Kimseyi arkada bırakmıyoruz! Sıradaki arkadaşın destek olacak.", "Zombi sana dil çıkardı galiba! Gül geç, yeniden nişan al.", "Olur böyle. Barikatın arkasında bütün sınıf var!", "Panzehir bitmedi. Hedefin ortasına bak, tekrar dene."]],
"tahta": [["Takımını ileri fırlattı!", "Dev adımlar atıldı!", "Takım uçuyor!", "Kareler birer birer geçiliyor!", "Ne seri! Takım şaha kalktı!", "Dev taşa bir adım daha!"],["Adım attırdı!", "Takım ilerliyor!", "Güzel bir ilerleme!", "Bir kare daha!", "Sağlam seri!", "Yol devam ediyor!"],["Bu sefer yerinde saydı!", "Takım bekliyor, sıradaki koştursun!", "Bu sefer tutmadı ama oyun bitmedi!", "Kısa bir mola, sonra hücum!", "Dikkat, kötü sürpriz kapıda!", "Takım sana güveniyor, bir dahakine!"]],
"timsah": [["Kovayı balıkla doldurdu!", "Balıklar uçuşuyor!", "Dev mışıl mışıl, taşlar yerinde!", "Nehre taş üstüne taş!", "Sessiz ve kusursuz!", "Karşıya yaklaştık, harika!"],["Balık topladı!", "Kovaya bir balık daha!", "Bir taş daha nehirde!", "Sessizce ilerliyor!", "Güzel, dev hâlâ uyuyor!", "Yavaş ama emin!"],["Şşşt! Çok gürültü, dev uyanıyor!", "Dev bir gözünü açtı!", "Horlama durdu, dikkat!", "Balıklar kaçtı, sessiz olalım!", "Dev kıpırdandı, parmak uçlarında!", "Az kaldı uyanıyordu!"]],
"bomba": [["Fitili uzattı, bomba sakin!", "Süre kazandık, harika!", "İmha ekibinin yıldızı!", "Fitil söndü sanki, müthiş!", "Ne soğukkanlılık!", "Kablo kesildi, bravo!"],["Biraz zaman kazandı!", "Fitil yavaşladı!", "Güzel seri, saniyeler bizde!", "Bir nefes aldık!", "Bomba biraz sakinledi!", "Devam, süre lehimize!"],["Fitil kısalıyor, acele edin!", "Tik tak, tik tak!", "Kıvılcımlar yaklaşıyor!", "Sıradaki kurtarsın bizi!", "Bomba ısınıyor, dikkat!", "Saniyeler azalıyor, odaklanalım!"]],
"blok": [["Canavara güçlü vurdu!", "Canavar sendeledi!", "Bloklar uçuşuyor!", "Ne darbe! Canavar sallanıyor!", "Kritik vuruş geliyor!", "Canavarın zırhı çatladı!"],["İsabet ettirdi!", "Canavara bir darbe daha!", "Güzel vuruş!", "Canavar hissetti!", "Bir blok daha düştü!", "Devam, canavar yoruluyor!"],["Canavar kükrüyor, daha güçlü vurun!", "Canavar güldü, intikam zamanı!", "Bu sefer olmadı, sıradaki vursun!", "Canavar dişlerini gösteriyor!", "Bloklar sağlam, hep birlikte kıralım!", "Canavar sinirlendi, dikkat!"]],
"canavar": [["Canavarı sarstı!", "Arena sallanıyor!", "Zayıf noktaya tam isabet!", "Ne vuruş! Canavar dizlerinin üstünde!", "Seyirciler ayakta!", "Canavarın canı eriyor!"],["İsabet ettirdi!", "Canavara bir darbe!", "Güzel atış!", "Canavar geriledi!", "Arena alkışlıyor!", "Devam, az kaldı!"],["Canavar kükrüyor, daha güçlü vurun!", "Canavar kalkanını kaldırdı!", "Arena sessiz, sıradaki coştursun!", "Canavar sırıtıyor, gösterelim ona!", "Bu sefer kaçtı, bir dahakine!", "Parlayan renge nişan alalım!"]],
"hapsirik": [["Kahkahayı duydunuz mu? Tam gıdıklanan yeri buldun!", "Burnu kıpır kıpır! Tüy gibi yumuşak bıraktın.", "Yaratık gülmekten yuvarlanacak! Çok güzel attın.", "Hapşırık yolda galiba! Mendiller hazır mı?", "Bu nasıl bir gıdıklama! Bana bile gülme geldi."],["Hı hı, kıkırdadı! Biraz daha gıdıklayalım.", "Burnunu kaşıdı, demek ki işe yarıyor.", "Güzel, uykusunda gülümsedi bile!", "Tüy yerine kondu. Sıradaki de aynı yere!"],["Horlamaya devam ediyor! Tüyleri tazeleyelim.", "Hiç oralı olmadı! Uykusu ağırmış, yine deneriz.", "Tüy rüzgâra kapıldı. Oku bırakırken elin yumuşak olsun.", "Bu yaratık zor gıdıklanıyor. Hep birlikte buluruz yerini!", "Rüyasında oyun oynuyor galiba. Haydi, uyandıralım!"]],
"hayalet": [["Fener pırıl pırıl! Hayaletler saklanacak yer arıyor.", "Hiç korkmadın, dümdüz attın! Tam bir hayalet avcısı.", "Konakta ses kesildi! Çünkü sen geldin.", "Işığı çok iyi tuttun. Bu sakinliği aklında tut.", "Hayalet böyle bir okçu görmemiş! Çok güzeldi."],["Fener iyi yandı. Hayaletler birbirine bakıyor!", "Güzel, bir perde kıpırdadı galiba. İz üstündeyiz.", "İyi, konakta bir adım daha ilerledik.", "Hayalet hop etti! Biraz daha yaklaş."],["Bu hayalet saklambacı seviyor. Biz de aramayı severiz!", "Bö dedi ve kaçtı! Gülelim, sonra peşine düşelim.", "Fener titrediyse elin yorulmuştur. Bir dinlen, yeniden tut.", "Karanlıkta en iyi fener sakin olmaktır.", "Kaçtı ama uzağa gidemez. Bütün sınıf kapıda!"]],
"k_rekor": [["Bugünün en iyi serisi! Kendi rekorunu kırdı!", "Bugün attığı en iyi seri bu, harika!", "Kendi rekoru! Bugün daha iyisini atmamıştı!", "Yeni rekor! Bugünkü en yüksek puanı geldi!", "İşte bugünün zirvesi, rekor seri!", "Kendini geçti! Bugünün en iyi serisi!"],[],[]],
"k_ortalama": [["Kendi ortalamasının üstüne çıktı, işte gelişim bu!", "Her zamankinden iyi attı, gelişiyor!", "Ortalamasını geçti, çalışmanın karşılığı!", "Kendi seviyesinin üstünde bir seri, bravo!", "Normalde attığından daha iyi, süper!", "Bu seri ortalamasının çok üstünde!"],[],[]],
"k_toparlanma": [["Geçen seri olmamıştı, ama bak nasıl geri döndü!", "İşte toparlanma! Az önceki seriyi unutturdu!", "Pes etmedi, güçlü bir dönüş yaptı!", "Zor bir seriden sonra harika bir cevap!", "Geri döndü! Bu sefer oklar hedefte!", "Az önce zorlandı, şimdi parladı!"],[],[]],
"k_istikrar": [["Üç ok da aynı renkte! Ne istikrar!", "Okların hepsi aynı yerde, makine gibi!", "Aynı renge üç ok, tam bir okçu!", "Her ok aynı halkada, harika istikrar!", "Üç ok yan yana, ne düzenli atış!", "Hep aynı yer, işte istikrar budur!"],[],[]],
"k_ates": [["Üst üste üçüncü iyi seri, alev aldı!", "Seri üstüne seri, durdurulamıyor!", "Yine iyi bir seri, ateş gibi!", "Arka arkaya iyi seriler, form zirvede!", "Bugün çok sıcak, bir iyi seri daha!", "Hiç durmuyor, iyi seriler devam ediyor!"],[],[]],
"k_ilksari": [["Bugünün ilk sarısı geldi, tam ortadan!", "İlk sarı! Hedefin tam kalbine!", "Bugün ilk kez sarıya vurdu, harika!", "Sarı geldi! Bugünün ilk altın oku!", "İşte ilk sarı, tam merkezden!", "Bugünün ilk sarısı, alkışlar onun için!"],[],[]],
"k_dagnik": [["Oklar biraz dağıldı. Her atışta aynı yere çek, aynı noktaya bak.", "Oklar farklı yerlere gitti. Her seferinde aynı duruş, aynı çekiş.", "Dağınık bir seri. Çenene aynı noktaya çek, hep aynı yere bak.", "Oklar dağıldı ama sorun değil. Ayaklarını sabit tut, aynı şekilde çek.", "Her ok başka yerde. Acele etme, her oku aynı şekilde at.", "Biraz dağıldı. Gözün hep sarının ortasında kalsın."],[],[]],
"k_sonok": [["İlk iki ok çok iyiydi! Son okta acele etme, derin bir nefes al.", "Başı harikaydı! Son okta da aynı sakinlikle at.", "İki ok çok iyi! Son okta yorulma, omzunu gevşet.", "Güzel başladı! Son ok kaçtı, bir dahakine nefes alıp bırak.", "İlk oklar süper! Sonuncuda da sabırla nişan al.", "Çok iyi gidiyordu! Son okta da acele etmeden at."],[],[]],
"k_ilkok": [["İlk ok ısınmaydı, sonrası süper! Bir dahakine ilk oktan önce bir nefes.", "İlk ok kaçtı ama sonra harika toparladı!", "Isınınca çok iyi attı! İlk oka da aynı dikkatle başla.", "Sonraki oklar süperdi! İlk oktan önce hedefe iyice bak.", "İlk ok zorladı, gerisi mükemmel! Başlamadan derin nefes.", "Yavaş başladı, güçlü bitirdi! İlk okta da sakin ol."],[],[]],
"k_yumusak": [["Yayı çekince bir saniye bekle, sonra yumuşacık bırak. Sıradaki seri senin!", "Sakin ol, nefes al, sonra bırak. Bir dahakine oklar hedefte!", "Dik dur, omuzlarını gevşet. Sıradaki seride göstereceksin!", "Hedefe iyice bak, sonra yavaşça bırak. Her ok bir ders!", "Acele yok! Çek, bekle, bırak. Bir sonraki seri daha iyi olacak!", "Ayaklarını sabitle, nişanı tut. Pes etmek yok, devam!"],[],[]],
"genel": [["Çok güzeldi! Acele etmedin, oklar da seni dinledi.", "Bak işte, sakin kalınca böyle oluyor. Harika!", "Eline sağlık, tertemiz bir seri! Bu duruşu unutma.", "Oklar yan yana gelmeye bayılıyor bugün! Devam.", "Bunu çalışarak başardın, ben gördüm. Aferin!", "Ne güzel attın! Sıradaki arkadaşına da şans getirsin."],["Güzel gidiyor. Bir sonrakinde nişanı biraz daha uzun tut.", "İyi oklar var burada! Elin ısınıyor.", "Doğru yoldasın. Her seferinde aynı duruş, unutma.", "Fena değil, hiç fena değil! Biraz daha sabır.", "Bir tanesi çok iyiydi. Onu nasıl attığını hatırla!", "Yaklaşıyorsun, hissediyorum. Devam et."],["Oldu bitti, geçti. Şimdi sıradaki oka bakıyoruz.", "Moral bozmak yok! Çek, nefesini tut, yumuşacık bırak.", "Bugün oklar biraz utangaç. Sen onlara yolu göster!", "Denedin ya, benim için en güzeli o. Yine deneriz.", "Önce ayakların, sonra omuzların, sonra ok. Sırayla gidelim.", "Bir seri kötü geçti diye iyi okçuluk gitmez. Buradayız!"]],
"s_ovgu": [["Bak, işte buna iyi seri derim ben! Acele etmedin, gerisi kendiliğinden geldi.", "Vallahi güzeldi! Oku bırakırken sakin kalmak var ya, işin sırrı tam orada.", "Ooo, kim öğretti sana bunu? Tamam tamam, çok çalıştın, biliyorum.", "Çok hoşuma gitti bu seri. Hadi aynısını bir daha yap, şans demesinler!", "Gördün mü, sabredince nasıl oluyor? Bu hissi aklında tut.", "Harika! Ama hemen havaya girme, sıradaki ok da aynı dikkati istiyor.", "Hedef bile şaşırdı buna! Eline sağlık, tertemiz atıştı.", "İşte emek böyle bir şey. Çalışınca karşılığını alıyorsun.", "Güzel, çok güzel! Şimdi arkadaşına da anlat bakalım, nasıl yaptın?", "Bu seriyi akşam evde mutlaka anlat. Hak ettin!", "Sessiz sakin geldin, işini yaptın. Ben buna bayılırım!", "Süper! Yayı zorlamadın, yay da seni sevdi sanki."],[],[]],
"s_tavsiye": [["Sana küçük bir sır vereyim mi? Oku bıraktıktan sonra yayı hemen indirme. Bir saniye öyle kal.", "Yayı sıkı sıkı tutma, minik bir kuş tutar gibi tut. Elin yumuşasın, ok yolunu bulur.", "Omzun kulağına doğru kalkıyorsa yorulmuşsun demektir. Omzunu indir, bir nefes al, öyle başla.", "Atmadan önce şuna bir bak: ayakların yere sağlam basıyor mu? Önce ayaklar, sonra ok.", "Oka değil, hedefin tam ortasına bak. Gözün neredeyse aklın da orada olsun.", "Kirişi her seferinde aynı yere çek, çenenin altına. Ok düzeni sever.", "Acelemiz yok ki! Çek, çeneni bul, içinden bir iki say, sonra bırak.", "Kötü giden oku kafanda taşıma. O ok gitti, sen elindeki oka bak.", "Yorulduysan biraz dinlen, suyunu iç. Dinlenen kol daha iyi atar.", "Bırakırken parmaklarını açmaya uğraşma, sadece gevşet. Kiriş kendiliğinden gider.", "Koçuna sor, duruşuna bir baksın. Şampiyonlar da hâlâ sorarak öğreniyor.", "Bir sonraki seride tek bir şeye dikkat et: nefesine. Bak nasıl değişecek."],[],[]],
"s_moral": [["Olur böyle seriler, inan bana. En iyi okçular bile bazen ıskalar.", "Canın sıkılmasın! Burası sınav değil, burada deneye deneye öğreniyoruz.", "Biliyor musun, zor bir seriden sonra yayı yeniden eline almak var ya… Asıl cesaret o.", "Hedef bir yere kaçmıyor, merak etme. Birazdan tekrar konuşuruz onunla!", "Puanı boş ver şimdi. Geldin, denedin, vazgeçmedin. Ben onu görüyorum.", "Hadi omuzları bir silkele, bir de gülümse. Tamam, şimdi yeniden başlayabiliriz!", "Her okçunun böyle bir günü olur. Önemli olan yine gelmek, yine denemek.", "Az önceki seri mi? Ben unuttum bile! Sen de unut, önümüze bakalım.", "İlk geldiğin günü hatırla. O günden bugüne ne kadar yol aldın, bir düşün.", "Oklar bugün biraz yaramaz galiba. Olsun, sen sakin kal, onlar da yola gelir.", "Kimse bir günde usta olmadı. Sen de oluyorsun işte, yavaş yavaş.", "Ben sana güveniyorum. Şimdi sıra sende, sen de kendine güven."],[],[]],
"s_dost": [["Yanındaki arkadaşına bir çak bakalım! Birlikte atınca her şey daha güzel.", "Bu salonun en güzel yanı ne, biliyor musun? Biri iyi atınca hepimizin sevinmesi.", "Arkadaşın atarken sessizce bekle, bitirince de alkışla. İyi takım böyle olur.", "Kazanmak güzel ama yanında sevinecek bir arkadaşın varsa çok daha güzel.", "Bir arkadaşın zorlanıyorsa yanına git, olur böyle de. Bazen tek bir söz yeter.", "Bugün bir arkadaşına güzel bir şey söyle. Bak, ikinizin de yüzü gülecek!", "Rakip dediğin oyunda olur. Oyun bitince hepimiz arkadaşız.", "Okları birlikte toplamak, birlikte gülmek… İnan, yıllar sonra bunları hatırlayacaksın.", "Arkadaşının iyi atışına sevinmek var ya, işte gerçek şampiyonluk o.", "Aramıza yeni katılan biri varsa ona yardım edelim. Hepimiz bir gün yeniydik.", "Birimiz zorlanınca öbürü destek olur. Biz böyle bir takımız!", "Haydi, sıradaki arkadaşımıza kocaman bir moral verelim!"],[],[]],
"g_saldiri": [["Eyvah, saldırdı! Toparlanın, bu işi birlikte çözeriz.", "Ah, bu acıttı! Ama buradayız, vazgeçmek yok."],[],[]],
"g_son": [["Kalbimiz kalmadı! Son şansımız bu. Sakin olun, dikkatli atın."],[],[]],
"g_uyari": [["Dikkat, saldırmaya hazırlanıyor! Ekrandaki görevi hep birlikte yapalım.", "Şşşt, bir şeyler dönüyor! Sıradakiler, ekrandaki görev sizin."],[],[]],
"g_aferin": [["Aferin size! Bakın, hemen sakinleşti.", "İşte bu! Hep birlikte yaptınız."],[],[]],
"g_kart": [["Sürpriz kart geldi! Bakalım ekranda ne yazıyor.", "Hop, bir sürpriz daha! Hadi kartı okuyalım."],[],[]],
"g_kazandi": [["Turu kazandınız! Hepinizin emeği var bunda, kocaman bir alkış!"],[],[]],
"g_kayip": [["Bu tur olmadı. Üzülmek yok, rövanş bizim olsun!"],[],[]],
"canavarlar": [["Dev bunu hissetti! Büyü çözülüyor, böyle sakin sakin devam.", "Kristaller titredi! Hedefe uzun baktın, belli oldu.", "İşte bu! Devin gözleri biraz daha iyi bakıyor artık.", "Çok temiz attın. Dev kurtulunca ilk sana sarılacak!", "Büyü senden korkmaya başladı! Aynı duruşla bir daha."],["Büyü biraz daha zayıfladı. Her ok işe yarıyor!", "Güzel, dev sana teşekkür ediyor. Sıradaki arkadaşın devam etsin.", "Az az çözülüyor bu büyü. Sen payını koydun.", "Kristale yaklaştın! Bırakırken elini yumuşat, tamamdır."],["Dev hâlâ büyünün içinde ama biz buradayız. Kimse vazgeçmiyor!", "Büyü inatçı çıktı. Sen ondan daha inatçısın, biliyorum!", "Olsun. Bu devi tek başına değil, hep birlikte kurtaracağız.", "Bir nefes al. Kristalin tam ortasına bak, sonra bırak.", "Dev bekler, acelemiz yok. Önce ayaklar, sonra ok."]],
"dojo": [["Gölgen bile alkışladı! Sakin ve güçlü, tam bir dojo ustası.", "Ne hamleydi ama! Acele etmedin, doğru anı bekledin.", "Gerçek usta bağırmaz, böyle sessizce atar. Bravo!", "Gölge hayvanın kabardı! Bu duruşu hiç bozma.", "Tertemiz bir hamle! Rakibin de beğendi, bak."],["Hamle yerini buldu. Şimdi duruşunu koru.", "Güzel, gölgen ısınıyor. Bir sonrakinde daha uzun nişan al.", "İyi bir hamle geldi. Dojoda sabreden kazanır.", "Gölgen bir adım öne çıktı. Devam et!"],["Ustalar da ıskalar. Farkları şu: hemen yeniden hazırlanırlar.", "Gölgen seni bekliyor. Omuzları indir, yeniden başla.", "Bu hamle boşa gitti ama ders cebinde kaldı.", "Selam ver, nefes al, tekrar dene. Dojonun kuralı budur.", "Rakibine değil, hedefine bak. Gerisi gelir."]],
"firtina": [["Yelken doldu, tekne uçuyor! Kaptan dediğin böyle sakin olur.", "Dalgaların üstünden kayıp gittin! Aynı rotada devam.", "Rüzgâr bile sana uydu! Çok güzel attın.", "Vay kaptan! Fırtınaya bakmadın, hedefe baktın.", "Teknen köpük köpük gidiyor! Bu hızı sevdim."],["Tekne yol alıyor kaptan. Dümeni sıkı tut!", "Güzel, limana biraz daha yaklaştın.", "Rüzgârı buldun. Şimdi yelkeni biraz daha doldur.", "Ağır ağır ama doğru yolda. Denizde sabır iyidir."],["Dalga sert geldi ama tekne sapasağlam. Devam kaptan!", "Rüzgâr biraz küstü. Bir nefes al, geri gelir.", "Fırtına her kaptana uğrar. İyi kaptan dümeni bırakmaz!", "Yarış daha bitmedi. Gözünü fenere değil, hedefe dik.", "Deniz bu, bir yükselir bir alçalır. Sıradaki dalga senin!"]],
"kup": [["Küpler havada uçuştu! Nişanı uzun tuttun, işe yaradı.", "Oda sallandı resmen! Kafestekiler seni duydu.", "Pat, pat, pat! Tertemiz iş çıkardın.", "Küpler kaçacak yer arıyor! Böyle devam.", "Ekip sana güveniyordu, haklıymış! Çok iyi."],["Küpler azalıyor. Ekibe güzel yardım ettin.", "İyi, yolu biraz daha açtın. Arkası gelecek.", "Kafestekilere yaklaşıyoruz. Bir sonraki okta acele etme.", "Güzel! Her patlayan küp hepimizin işine yarıyor."],["Küpler sırıtıyor. Aldırma, sen hedefe bak!", "Bu küpler sert çıktı. Ekip arkanda, rahat ol.", "Olmadı diye üzülmek yok. Zindanda tek başına değilsin!", "Çek, çeneni bul, bırak. Küpler sırasını beklesin.", "Kafesteki arkadaşlar bize inanıyor. Biz de sana!"]],
"parkur": [["Engelin üstünden kuş gibi geçtin! Ayakların yere sağlam bastı.", "Vay ninja! Zıplaman da atışın gibi tertemiz.", "Hiç tereddüt etmedin. Ninja dediğin böyle olur!", "Gökyüzünde yürüdün resmen! Çok güzeldi.", "Yol sana açıldı! Bu sakinliği sakın kaybetme."],["Güzel, engel arkada kaldı. Gözün hep ileride olsun.", "Dengeni korudun, aferin. Ninjanın sırrı dengedir.", "Adım adım gidiyoruz. Sıradaki engel seni bekliyor!", "Biraz sallandın ama yoldasın. Çok iyi!"],["Kaymak serbest, vazgeçmek yok! Kalkıp devam ediyoruz.", "Merak etme, düşmek yolu geri götürmez. Yeni ok, yeni deneme!", "Her ninja bu engelde bir kere takıldı. Şimdi sıra geçmekte.", "Önce denge, sonra atış. Ayaklarına bir bak.", "Engel yüksekmiş! Derin bir nefes, tekrar deneriz."]],
"gizlikelime": [["Tabela ışıl ışıl! Harfleri açtın, şimdi hep birlikte düşünelim.", "Çok güzel attın! Bakalım kelimeyi kim bulacak?", "Harfler sana dayanamadı! Gözün de keskin, elin de.", "Seyirci ayakta! Şimdi tabelaya iyi bakın.", "Harika! Bir ipucu yakaladık galiba, ne dersiniz?"],["Tabela kıpırdadı. Aklına bir kelime geldi mi?", "Güzel, kelimeye yaklaşıyoruz. Açık harflere bak.", "Bir adım daha attık. Bilen varsa parmak kaldırsın!", "İyi gidiyor. Bence kelime dilinin ucunda!"],["Harfler naz yapıyor. Olsun, sıradaki ok açar!", "Tabela kapalı ama aklımız açık! Düşünmeye devam.", "Bu sefer harf gelmediyse üzülme, tahmin hâlâ serbest.", "Kelime saklanıyor. Sen sakin ol, hedefin ortasına bak.", "Zor kelimeler sabır ister. Bir nefes, sonra yeniden."]],
"resimavi": [["Sahne aydınlandı! Bakın bakalım, o gölge kim?", "Işık tam yerine düştü! Çok sakin attın.", "Gölge artık saklanamıyor! Harika bir seri.", "Ne güzel ışıktı o! Gördüğünü arkadaşlarına anlat.", "Perdenin arkası göründü! Tahmini olan var mı?"],["Bir köşe aydınlandı. Kulak mı o, kuyruk mu?", "Güzel, gölge biraz daha belli oldu.", "Işık yaklaştı. Dikkatli bakan bulur!", "İyi, parça parça tamamlıyoruz. Sıradaki ışık nereye?"],["Sahne biraz karanlık kaldı. Sorun değil, sıradaki aydınlatır!", "Gölge kıkırdıyor. Birazdan yakalarız onu!", "Karanlıktan korkmayız! Hedefin ortasına bak, yeniden dene.", "Işık bu sefer yanmadı. Yayı biraz daha rahat tut.", "Bulmaca hemen çözülseydi eğlencesi kalmazdı, değil mi?"]],
"baskin": [["Yumurtalar sıcacık oldu! Yavrular sana teşekkür edecek.", "Çok güzel ısıttın! Kabuktan tık tık sesi geliyor sanki.", "Yuva sayende ısındı. Ne kadar yumuşak bıraktın!", "Yavrular kıpır kıpır! Biraz daha böyle, geliyorlar.", "Bekçi bile hayran kaldı! Harika bir seri."],["Yumurta ısınıyor. Az kaldı, sabır!", "Güzel, yuvaya bir sıcaklık da senden geldi.", "Kabuk tatlı tatlı ısınıyor. Sıradaki devam etsin.", "İyi, yavrular sesini duydu bile!"],["Yumurta biraz üşüdü. Hemen sarılıp ısıtırız!", "Bu sefer az ısındı, olsun. Yuvada hepimize yer var.", "Yavru acele etmiyor, sen de etme. Çek, bekle, bırak.", "Yuvayı birlikte koruyoruz. Birimiz yorulunca öbürü ısıtır.", "Üzülme, yumurta seni bekler. Bir daha dene!"]],
"kale": [["Goblinler neye uğradığını şaşırdı! Kale seninle güvende.", "Surlardan böyle atılır işte! Sakin, sağlam, doğru.", "Düşman geri bakıyor! Aynı nişanla bir daha.", "Kalenin en keskin gözü bu olmalı! Çok iyiydi.", "Kapıdakiler rahat bir nefes aldı! Eline sağlık."],["Düşman yavaşladı. Surda sağlam duruyorsun!", "İyi vuruş. Kale bir seri daha kazandı.", "Güzel, kapı hâlâ bizim. Sıradaki okçu hazır olsun.", "Goblin homurdandı, demek ki değmiş!"],["Goblinler gülüyor. Son gülen biz olalım!", "Kale tek okla düşmez, tek okla da kazanılmaz. Devam!", "Surların arkasında bütün sınıf var. Rahat at.", "En öndekine bak, nefesini ver, sonra bırak.", "Yaklaşıyorlar ama telaş yok. Telaş eden ıskalar!"]],
"ninjakale": [["Sessiz ve tertemiz! Bekçinin ruhu duymadı.", "Yıldızın uçtu, fener titredi! Tam bir gölge ninjası.", "Karanlık bizim dostumuz oldu. Harika attın!", "Bu kadar sakin atınca kale bile uyur!", "Ay Taşı'na yaklaşıyoruz. Böyle sessiz sedasız devam."],["Fener cızırdadı. Biraz daha, sönecek.", "Güzel, gölgeye doğru bir adım daha.", "İyi atıştı. Şimdi parmak ucunda bekle.", "Bekçi bir ses duydu sandı. Sen hiç bozma!"],["Şşşt, biraz ses çıktı! Olsun, gölgede toparlanırız.", "Fener inatçı çıktı. Ninja nefesi al, yeniden dene.", "Ninja kaybolur ama vazgeçmez. Sıradaki yıldız hazır mı?", "Acele eden ninja gürültü yapar. Yavaşça çek, yavaşça bırak.", "Gölge takımı arkanda. Bu feneri birlikte söndürürüz."]],
"dedektif": [["Kilit dayanamadı! Keskin göz, sağlam el, tam dedektif işi.", "Hırsız terlemeye başladı! Şimdi ipuçlarına iyi bakın.", "Bunu iyi araştırdın! Acele etmedin, doğru yere attın.", "Harika iş, dedektif! Kimden şüpheleniyorsun?", "Büyütece gerek yok, sende kartal gözü var!"],["Kilit gevşedi. Biraz daha uğraşalım.", "Güzel, izin üstündeyiz. Şüphelilere bir daha bak.", "Bir adım yaklaştık. İyi dedektif sabırlı olur.", "İyi atış. Aklında bir isim oluştu mu?"],["Hırsız kurnaz çıktı. Biz daha dikkatliyiz!", "Her dedektif bazen yanlış ize gider. Geri dönüp yeniden bakar.", "Kilit sağlammış. Sen omuzlarını gevşet, bir daha dene.", "İpucu kaçmaz, merak etme. Arkadaşların da peşinde!", "Dosya kapanmadı! Nefes al, hedefin ortasına odaklan."]],
"b_rekor": [["Yeni rekor geldi! Bugün kendini geçtin, gurur duyduk.", "Rekor kırıldı! Hep birlikte kocaman bir alkış!", "Bak bu bir ilk! Kendi rekorun artık daha yukarıda."],[],[]],
"b_harika": [["Bu seri alkışı hak etti! Haydi duyalım!", "Gördünüz mü? Sabır işte böyle güzel bir şey.", "Vay vay vay! Bunu bir daha izlemek isterdim."],[],[]],
"b_bitis": [["Ve başardık! Atan herkesin payı var bunda.", "İşte bu kadar! Yan yana durunca oluyor, gördünüz mü?", "Tamamdır! Şimdi birbirinize bir çak yapın bakalım."],[],[]]
}/*AN_CUMLE_SON*/;
    const AN_SES_V = 9, AD_SES_V = 1; // v520: + hayalet (kısmi); v508: + tahta, timsah, bomba, canavar (kısmi) cümle sesleri; v478: genel + 7 oyun (Fenrir; 3.1 + 2.5)
    // ad → dosya adı (Türkçe harfler sadeleşir). v476 (kullanıcı: "soy isimlerini de söyle"): spiker AD SOYAD söyler →
    // "Çağrı Şükrü Yılmaz" → "cagri-sukru-yilmaz". Ad-soyad kaydı yoksa eski ilk ad kaydına ("cagri") düşer. scripts/an-ses-gemini.mjs aynısını kullanır.
    const sadele = (w) => w.toLocaleLowerCase('tr-TR').replace(/[çğıöşüâîû]/g, (c) => ({ 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' }[c])).replace(/[^a-z0-9]/g, '');
    const adSlug = (ad) => String(ad || '').trim().split(/\s+/).map(sadele).filter(Boolean).join('-');
    const ilkAdSlug = (ad) => sadele(String(ad || '').trim().split(/\s+/)[0] || '');
    const tamAdTR = (ad) => String(ad || '').trim().split(/\s+/).filter(Boolean).map((w) => w.toLocaleLowerCase('tr-TR').replace(/^./, (c) => c.toLocaleUpperCase('tr-TR'))).join(' ');
    // Hangi cümlelerin sesi hazır: /ses/an/var.json (üretim betiği yazar). Hazır olan varsa yalnız onlardan seçilir;
    // o oyunun sesi henüz yoksa yine 6 farklı cümleden seçilir, tarayıcı sesiyle okunur.
    let AN_VAR = {};
    let _varHazir = false, _varSoz = Promise.resolve(); // v655: liste gelmeden biten ilk seriyi robot ses okuyordu → liste beklenir (en çok 2,5 sn)
    try { _varSoz = fetch('/ses/an/var.json?v=' + AN_SES_V).then((r) => (r.ok ? r.json() : {})).then((j) => { AN_VAR = j || {}; }).catch(() => { }); } catch (e) { }
    _varSoz = Promise.race([_varSoz, new Promise((c) => setTimeout(c, 2500))]).then(() => { _varHazir = true; });
    const sesVarMi = (tema, k, j) => !!(AN_VAR[tema] && AN_VAR[tema][k] && AN_VAR[tema][k].indexOf(j) >= 0);
    const _sonCumle = {}; // tema-kademe → son seçilen cümle sıraları (aynısı üst üste gelmesin)
    function cumleSec(tema, k) {
        const h = AN_CUMLE[tema] && AN_CUMLE[tema][k]; if (!h || !h.length) return -1;
        const sesli = (AN_VAR[tema] && AN_VAR[tema][k] || []).filter((i) => i < h.length);
        const havuz = sesli.length ? sesli : h.map((_, i) => i);
        const a = tema + '-' + k, son = _sonCumle[a] || [], uygun = havuz.filter((i) => son.indexOf(i) < 0);
        const l = uygun.length ? uygun : havuz, j = l[Math.floor(Math.random() * l.length)];
        son.push(j); if (son.length > Math.max(Math.min(3, havuz.length - 1), havuz.length > 8 ? Math.floor(havuz.length * 0.6) : 0)) son.shift(); _sonCumle[a] = son; return j;
    }
    // 🎙️ v504 (kullanıcı: "çocukları farklı farklı öv ya da tavsiye ver, çok hoşlarına gitti"): spiker çocuğun BUGÜNKÜ serilerine ve kendi
    // ortalamasına bakar: rekor, ilk sarı, üst üste iyi seri, toparlanma, istikrar, ortalamasını geçti → övgü; son ok düştü, ilk ok
    // kaçtı, dağınık, zayıf → tavsiye (hep yüreklendirerek). Cümleler AN_CUMLE.k_* (yalnız 0. kademe), sesleri /ses/an/k_<kat>-0-<j>.mp3.
    // Kategorinin sesi yoksa oyunun kendi cümlesine düşer (robot ses yok). Geçmiş günlük: dag_km_an_kisi.
    const KISI_GUCLU = { rekor: 1, ilksari: 1, ates: 1, toparlanma: 1, sonok: 1, ilkok: 1 };
    function kisiGecmis() { let o = null; try { o = JSON.parse(localStorage.getItem('dag_km_an_kisi') || 'null'); } catch (e) { } const g = new Date().toLocaleDateString('sv-SE'); if (!o || o.g !== g) o = { g: g, k: {} }; return o; }
    function kisiKategori(c, p, ort) {
        const n = p.length, top = p.reduce((a, b) => a + b, 0), iyi = p.filter((x) => x >= 7).length, on = c.s[c.s.length - 1], en = c.s.length ? Math.max.apply(null, c.s) : -1;
        const ilk = p[0], son = p[n - 1], ara = p.slice(1, n - 1), oA = ort > 0 ? ort * n : 6 * n;
        if (n >= 3 && ilk >= 7 && ara.every((x) => x >= 7) && son <= 5) return 'sonok';
        if (n >= 3 && ilk <= 5 && p.slice(1).every((x) => x >= 7)) return 'ilkok';
        if (c.s.length && top > en && iyi >= Math.ceil(n * 0.6)) return 'rekor';
        if (!c.sari && p.some((x) => x >= 9)) return 'ilksari';
        if (iyi >= Math.ceil(n * 0.6) && c.iyi >= 2) return 'ates';
        if (on != null && on < oA - 3 && top >= oA) return 'toparlanma';
        if (n >= 3 && iyi === n && new Set(p.map((x) => (x >= 9 ? 's' : 'k'))).size === 1) return 'istikrar';
        if (top >= oA + 2) return 'ortalama';
        if (Math.max.apply(null, p) - Math.min.apply(null, p) >= 5) return 'dagnik';
        if (top < oA) return 'yumusak';
        return null;
    }
    function kisiSec(s, liste, tema) {
        if (!s || window.__anKisiKapali) return null; // testler eski oyun cümlesini denetlerken kapatır
        const p = liste.map((v) => { const x = String(v).toUpperCase(); return x === 'X' ? 10 : x === 'M' ? 0 : (+x || 0); }); if (!p.length) return null;
        const G = kisiGecmis(), key = s.g + '|' + s.ad, c = G.k[key] || { s: [], iyi: 0, sari: false };
        let ort = 0; try { if (typeof kmCanavarSporcuOrtalama === 'function') ort = kmCanavarSporcuOrtalama(s.g, s.ad) || 0; } catch (e) { }
        const kat = kisiKategori(c, p, ort), top = p.reduce((a, b) => a + b, 0);
        c.s.push(top); if (c.s.length > 30) c.s.shift(); c.iyi = p.filter((x) => x >= 7).length >= Math.ceil(p.length * 0.6) ? c.iyi + 1 : 0; if (p.some((x) => x >= 9)) c.sari = true; c.son = kat;
        G.k[key] = c; try { localStorage.setItem('dag_km_an_kisi', JSON.stringify(G)); } catch (e) { }
        const sh = sohbetSec(kat, p, tema); if (sh) return sh;
        if (!kat) return null;
        const t = 'k_' + kat; if (!(AN_VAR[t] && AN_VAR[t][0] && AN_VAR[t][0].length)) return null; // sesi yoksa oyunun cümlesi
        if (kat !== 'rekor' && kat !== 'ilksari' && kendiSozu(tema) && Math.random() < 0.6) return null; // v655: oyunun kendi sözü öne geçer, rekor ve ilk sarı kendi cümlesini korur
        if (!KISI_GUCLU[kat] && Math.random() < 0.5) return null; // zayıf kategoriler yarı yarıya: oyunun kendi dili de duyulsun
        const j = cumleSec(t, 0); return j < 0 ? null : { t: t, sk: 0, j: j, kat: kat };
    }
    // 💬 v617 (kullanıcı: "konuşmaları geliştir, tavsiye versin, moral versin, bazen dostluğu övsün; gerçekçi ses tonu, eğlenceli ama gerçek"):
    // spiker ünlemi yerine antrenör sohbeti. İyi seri → övgü ya da dostluk; zayıf seri → tavsiye, moral ya da dostluk. Kaydı olmayan söylenmez.
    // Rekor, ilk sarı gibi özel anlar çoğunlukla kendi cümlesini korur. Bütün oyunlarda geçerli (kisiSec ortak).
    let _sonSohbet = '';
    function sohbetTur(kat, p, z) { // z: 0…1 rastgele
        const iyi = p.filter((x) => x >= 7).length >= Math.ceil(p.length * 0.6), top = p.reduce((a, b) => a + b, 0) / Math.max(1, p.length);
        if (iyi || kat === 'ortalama' || kat === 'toparlanma') return z < 0.68 ? 's_ovgu' : 's_dost';
        return top < 3.5 ? (z < 0.5 ? 's_moral' : z < 0.8 ? 's_tavsiye' : 's_dost') : (z < 0.48 ? 's_tavsiye' : z < 0.78 ? 's_moral' : 's_dost');
    }
    // v655: oyunun kendi sözleri de antrenör tonunda; onlar da duyulsun diye genel sohbetin payı o oyunlarda azalır.
    const kendiSozu = (t) => t !== 'genel' && !!(AN_VAR[t] && AN_VAR[t].every((k) => k && k.length >= 3));
    function sohbetSec(kat, p, tema) {
        if (window.__anSohbetKapali || Math.random() > (KISI_GUCLU[kat] ? 0.3 : kendiSozu(tema) ? 0.4 : 0.75)) return null;
        let t = sohbetTur(kat, p, Math.random()); if (t === 's_dost' && _sonSohbet === 's_dost') t = sohbetTur(kat, p, 0); // dostluk üst üste gelmesin
        if (!(AN_VAR[t] && AN_VAR[t][0] && AN_VAR[t][0].length)) return null;
        const j = cumleSec(t, 0); if (j < 0) return null; _sonSohbet = t; return { t: t, sk: 0, j: j, kat: t };
    }
    // Oyun içi hazır cümle (saldırı, sürpriz kart, tur sonu…): kayıt varsa onu çalar, yoksa yedek metni tarayıcı okur. Spiker konuşuyorsa bekler.
    function anSoyle(kat, yedek, _d) {
        if (sessiz()) return; if (_spiker.some((a) => a && !a.paused && !a.ended) && (_d || 0) < 14) { setTimeout(() => anSoyle(kat, yedek, (_d || 0) + 1), 500); return; }
        const j = AN_VAR[kat] && AN_VAR[kat][0] && AN_VAR[kat][0].length ? cumleSec(kat, 0) : -1; if (j < 0) { soyle(yedek); return; }
        spikerHazirla(kat, 0, j, '', yedek)();
    }
    window.anSoyle = anSoyle;
    const motivCalsin = (ks) => !window.dagSes || !dagSes.motivSirasi || dagSes.motivSirasi(!!ks && (ks.kat === 'rekor' || ks.kat === 'ilksari')); // v657: 🔊 Ses paneli › Motivasyon
    window._anKisi = { kisiKategori, kisiSec, kisiGecmis, sohbetTur, sohbetSec };
    let _spiker = [];
    function spikerDur() { _spiker.forEach((a) => { try { a.onended = a.onerror = null; a.pause(); } catch (e) { } }); _spiker = []; }
    // Önceden yükle; cal() çağrılınca önce ad, bitince cümle. Ad dosyası yoksa yalnız cümle; cümle de yoksa yedek (tarayıcı sesi).
    function spikerHazirla(tema, k, j, ad, yedekMetin) {
        let adA = null, cA = null;
        try { if (ad) { // önce ad-soyad kaydı, yoksa ilk ad kaydı
                const tam = adSlug(ad), ilk = ilkAdSlug(ad);
                adA = new Audio('/ses/ad/' + tam + '.mp3?v=' + AD_SES_V); adA.preload = 'auto';
                adA.onerror = () => { if (!adA._ilk && ilk && ilk !== tam) { adA._ilk = true; adA.src = '/ses/ad/' + ilk + '.mp3?v=' + AD_SES_V; adA.load(); } else adA._yok = true; }; }
            cA = new Audio('/ses/an/' + tema + '-' + k + '-' + j + '.mp3?v=' + AN_SES_V); cA.preload = 'auto'; cA.onerror = () => { cA._yok = true; }; } catch (e) { }
        return function cal() {
            if (sessiz()) return;
            spikerDur(); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
            if (!cA || cA._yok) { soyle(yedekMetin, true); return; }
            _spiker = [adA, cA].filter(Boolean);
            const cumleCal = () => { cA.onerror = () => { soyle(yedekMetin, true); }; const p = cA.play(); if (p && p.catch) p.catch(() => soyle(yedekMetin, true)); };
            if (!adA || adA._yok) return cumleCal();
            adA.onended = () => setTimeout(cumleCal, 60); adA.onerror = cumleCal;
            const p = adA.play(); if (p && p.catch) p.catch(cumleCal);
        };
    }
    window.anAdSlug = adSlug; window.AN_CUMLE = AN_CUMLE;
    // ok: kademe → büyük yazı; ozet: [iyi seri, orta, zayıf] — {ad} çocuğun ilk adı; simdi: tek cümle
    const AN = {
        topsavasi: { simdi: () => { const st = typeof h3Durum === 'function' ? h3Durum('topsavasi') : null, k = st && st.kalan != null ? st.kalan : 4;
                const sf = typeof h3Sefer === 'function' ? h3Sefer('topsavasi') : null, ad = sf ? sf.ad : 'Korsan gemisi';
                if (st && st.faz === 'son') return st.kayip ? 'Bu sefer <b class="kirmizi">' + ad + ' kazandı.</b> Rövanş kaldığınız yerden!' : '<b>Korsan filosu yok edildi!</b> Hazine bütün sınıfın.';
                return 'ŞİMDİ: Hedef <b>' + ad + '</b> — batır! ' + (sf ? '(' + (sf.adim + 1) + '/' + sf.toplam + ') ' : '') + (k <= 1 ? '<b class="kirmizi">SON TUR</b> — batmazsa çarpar!' : k + ' tur sonra bize çarpar.'); },
            ok: { sari: 'TAM İSABET!', kirmizi: 'GÖVDEYE!', mavi: 'SIYIRDI', siyah: 'SUYA DÜŞTÜ', beyaz: 'SUYA DÜŞTÜ', iska: 'ISKA' },
            ozet: ['{ad} korsanı fena vurdu!', '{ad} isabet ettirdi.', '{ad} az vurdu. Korsan barut topluyor!'] },
        kacis: { simdi: () => { const sf = typeof h3Sefer === 'function' ? h3Sefer('kacis') : null; return 'ŞİMDİ: Yelkenleri doldur, <b>korsana yakalanmadan</b> ' + (sf ? 'adaya kaç! Rota: <b>' + sf.ad + '</b> (' + (sf.adim + 1) + '/' + sf.toplam + ')' : 'adaya kaç!'); },
            ok: { sari: 'FIRTINA RÜZGÂRI!', kirmizi: 'GÜÇLÜ RÜZGÂR', mavi: 'ESİNTİ', siyah: 'HAFİF ESİNTİ', beyaz: 'HAFİF ESİNTİ', iska: 'RÜZGÂR YOK!' },
            ozet: ['{ad} fırtına gibi esti, gemi uçuyor!', '{ad} yelkenleri doldurdu.', 'Rüzgâr zayıf, korsanlar yaklaşıyor!'] },
        filo: { okOzel: (v) => { const st = typeof h3Durum === 'function' ? h3Durum('filo') : null; return st && st.baskin && st.baskin.n > 0 && (kademe(v) === 'sari' || kademe(v) === 'kirmizi') ? 'KORSAN DENİZE!' : null; },
            simdi: () => { const st = typeof h3Durum === 'function' ? h3Durum('filo') : null; if (st && st.kayip === 'soyuldu') return 'Bu sefer <b class="kirmizi">korsanlar sandığı boşalttı.</b> Rövanş!'; if (st && st.baskin && st.baskin.n > 0) return 'ŞİMDİ: <b class="kirmizi">☠️ ' + st.baskin.n + ' KORSAN</b> sandığa yürüyor! <b>7 ve üstü</b> her ok birini denize atar.'; const sf = typeof h3Sefer === 'function' ? h3Sefer('filo') : null; return 'ŞİMDİ: Gemini <b>' + (sf ? sf.ad : 'adaya') + '</b> sür! ' + (sf ? '(' + (sf.adim + 1) + '/' + sf.toplam + ') ' : '') + '9-10 atan arkadan rüzgâr alır.'; },
            ok: { sari: 'ARKADAN RÜZGÂR!', kirmizi: 'TAM YELKEN', mavi: 'İLERİ', siyah: 'AZ İLERİ', beyaz: 'AZ İLERİ', iska: 'YELKEN BOŞ' },
            ozet: ['{ad} arkadan rüzgâr aldı, uçuyor!', '{ad} ilerliyor.', '{ad} yavaşladı, rüzgâr bekliyor.'] },
        catikosu: { okOzel: (v) => { const st = typeof n3Durum === 'function' ? n3Durum('catikosu') : null; return st && st.klan && st.klan.n > 0 && (kademe(v) === 'sari' || kademe(v) === 'kirmizi') ? 'KIZIL NİNJA DÜŞTÜ!' : null; },
            simdi: () => { const st = typeof n3Durum === 'function' ? n3Durum('catikosu') : null; if (st && st.kayip) return 'Bu sefer <b class="kirmizi">Kızıl Klan kazandı.</b> Rövanş!'; if (st && st.klan && st.klan.n > 0) return 'ŞİMDİ: <b class="kirmizi">🥷 ' + st.klan.n + ' KIZIL NİNJA</b> tapınağa tırmanıyor! <b>7 ve üstü</b> her ok birini düşürür.'; return 'ŞİMDİ: Ninjanı <b>kapıya</b> koştur! Çatı arasını atlamak için seride yarı puan gerek.'; },
            ok: { sari: 'UÇUŞ!', kirmizi: 'HIZLI KOŞU', mavi: 'KOŞU', siyah: 'YAVAŞ', beyaz: 'YAVAŞ', iska: 'TÖKEZLEDİ!' },
            ozet: ['{ad} çatıların üstünden uçuyor!', '{ad} koşuyor.', '{ad} yavaşladı, çatı arası tehlikeli!'] },
        ejderkule: { simdi: () => 'ŞİMDİ: Hep birlikte <b>muhafızı düşür</b>, kuleye tırman!',
            ok: { sari: 'KRİTİK SHURIKEN!', kirmizi: 'İSABET!', mavi: 'SIYIRDI', siyah: 'ZAYIF', beyaz: 'ZAYIF', iska: 'ISKA' },
            ozet: ['{ad} muhafızı sarstı!', '{ad} isabet ettirdi.', 'Muhafız gülüyor, daha sert vurun!'] },
        zombi: { simdi: () => 'ŞİMDİ: Zombilere karşı <b>dayan!</b> Kırmızı ve sarı ok panzehir taşır.',
            ok: { sari: 'PANZEHİR OKU!', kirmizi: 'PANZEHİR OKU!', mavi: 'İSABET', siyah: 'İSABET', beyaz: 'SIYIRDI', iska: 'ISKA!' },
            ozet: ['{ad} zombileri geri püskürttü!', '{ad} dayandı.', 'Dikkat! Zombiler yaklaşıyor!'] },
        tahta: { simdi: () => { let d = null; try { const st = JSON.parse(localStorage.getItem('dag_km_tahta_' + ((typeof _kmAktifKonum !== 'undefined' && _kmAktifKonum) || 'varsayilan')) || 'null'); d = st && st.dev; } catch (e) { } if (d && d.yikildi) return '<b>🗿💥 Dev Taş yıkıldı!</b> Herkes atınca kazanan takım belli olur.'; if (d) return 'ŞİMDİ: <b class="kirmizi">🗿 DEV TAŞ UYANDI</b> (' + d.can + ' can) — her takımın her adımı devi vurur, hep birlikte yıkın!'; return 'ŞİMDİ: Takımını <b>bitişe</b> taşı! İyi ok adım attırır. Bitişte <b>Dev Taş</b> bekliyor.'; },
            ok: { sari: 'SÜPER OK!', kirmizi: 'İSABET', mavi: 'İSABET', siyah: 'İSABET', beyaz: 'İSABET', iska: 'ISKA' },
            ozet: ['{ad} takımını ileri fırlattı!', '{ad} adım attırdı.', '{ad} bu sefer yerinde saydı.'] },
        timsah: { simdi: () => 'ŞİMDİ: Devi <b>uyandırmadan</b> taş yolu <b>karşıya</b> ulaştır! İyi ok taş koyar.',
            ok: { sari: '🐟🐟 İKİ BALIK!', kirmizi: '🐟🐟 İKİ BALIK!', mavi: '🐟 BALIK', siyah: '🐟 BALIK', beyaz: '🔊 GÜRÜLTÜ', iska: '🔊🔊 ÇOK GÜRÜLTÜ!' },
            ozet: ['{ad} kovayı balıkla doldurdu!', '{ad} balık topladı.', 'Şşşt! Çok gürültü, dev uyanıyor!'] },
        bomba: { simdi: () => 'ŞİMDİ: Fitili <b>uzat</b>! <b>✂️ Sarı · kırmızı · mavi</b>: renge atan o kabloyu keser, 3 kablo = bomba söner.',
            ok: { sari: '+6 SN!', kirmizi: '+6 SN!', mavi: '+2 SN', siyah: '+2 SN', beyaz: '−2 SN', iska: '−5 SN!' },
            ozet: ['{ad} fitili uzattı, bomba sakin!', '{ad} biraz zaman kazandı.', 'Fitil kısalıyor, acele edin!'] },
        blok: { simdi: () => 'ŞİMDİ: Hep birlikte <b>canavarı yık!</b>',
            ok: { sari: 'KRİTİK!', kirmizi: 'GÜÇLÜ VURUŞ', mavi: 'VURUŞ', siyah: 'SIYIRDI', beyaz: 'SIYIRDI', iska: 'ISKA' },
            ozet: ['{ad} canavara güçlü vurdu!', '{ad} isabet ettirdi.', 'Canavar kükrüyor, daha güçlü vurun!'] },
        canavar: { simdi: () => { const z = zayif(); return z ? 'ŞİMDİ: Zayıf nokta <b style="color:' + z.renk + '">' + z.ikon + ' ' + buyukTR(z.ad) + '</b> (' + z.okl + ') — o renge giren ok <b>2 KAT</b> vurur!' : 'ŞİMDİ: Hep birlikte <b>canavarı devir!</b>'; },
            okOzel: (v) => { const z = zayif(); return z && typeof KM_OYUN_PAD_RENK !== 'undefined' && KM_OYUN_PAD_RENK[String(v).toUpperCase()] === z.id ? 'ZAYIF NOKTA ×2!' : null; },
            ok: { sari: 'KRİTİK!', kirmizi: 'GÜÇLÜ VURUŞ', mavi: 'VURUŞ', siyah: 'SIYIRDI', beyaz: 'SIYIRDI', iska: 'ISKA' },
            ozet: ['{ad} canavarı sarstı!', '{ad} isabet ettirdi.', 'Canavar kükrüyor, daha güçlü vurun!'] },
        hapsirik: { simdi: () => 'ŞİMDİ: Yaratığı <b>gıdıkla</b>, hapşırt!',
            ok: { sari: 'SÜPER GIDIK!', kirmizi: 'GIDIK!', mavi: 'GIDIK', siyah: 'HAFİF GIDIK', beyaz: 'HAFİF GIDIK', iska: 'ISKA' },
            ozet: ['{ad} süper gıdıkladı!', '{ad} gıdıkladı.', 'Yaratık kıkırdamadı bile!'] }
    };
    // Ortak Canavar zayıf nokta rengi (app.js) — v434
    function zayif() { try { return typeof _kmCanavar !== 'undefined' && _kmCanavar && _kmCanavar.aktif && typeof kmCanavarZayifRenk === 'function' ? kmCanavarZayifRenk(_kmCanavar.aktif) : null; } catch (e) { return null; } }
    const kapali = () => { try { return localStorage.getItem('dag_km_an_kapali') === '1'; } catch (e) { return false; } };
    const sessiz = () => (typeof kmOyunSessiz === 'function' ? kmOyunSessiz() : false);

    /* ---------------------------------------------------------------- ses */
    let AC = null;
    function ac() { if (sessiz()) return null; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } }
    function ton(f, sure, gur, gec, tip) { const a = ac(); if (!a) return; try { const t = a.currentTime + (gec || 0), o = a.createOscillator(), g = a.createGain(); o.type = tip || 'triangle'; o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gur, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + sure); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + sure + 0.05); } catch (e) { } }
    function gurultu(sure, gur, f, tip) { const a = ac(); if (!a) return; try { const n = Math.floor(a.sampleRate * sure), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.2); const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; fl.type = tip || 'lowpass'; fl.frequency.value = f; g.gain.value = gur; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start(); } catch (e) { } }
    const SES = {
        sari: () => { gurultu(0.7, 0.55, 600); ton(90, 0.4, 0.35, 0, 'sine'); ton(880, 0.25, 0.08, 0.05); ton(1320, 0.35, 0.07, 0.12); },
        kirmizi: () => { gurultu(0.5, 0.45, 700); ton(80, 0.3, 0.28, 0, 'sine'); },
        mavi: () => { gurultu(0.35, 0.3, 1200); ton(330, 0.15, 0.06); },
        siyah: () => gurultu(0.3, 0.22, 1600, 'bandpass'),
        beyaz: () => gurultu(0.3, 0.2, 2200, 'bandpass'),
        iska: () => { gurultu(0.5, 0.25, 2600, 'highpass'); ton(220, 0.3, 0.05, 0.05, 'sawtooth'); },
        ad: () => { ton(523, 0.12, 0.07, 0); ton(784, 0.18, 0.07, 0.09); }
    };
    function soyle(metin, sp) { // sp=true: seri sonu spikeri (başka konuşma onu kesmez, v477)
        if (sessiz() || !metin) return;
        if (typeof kmOyunSesliSoyle === 'function') { kmOyunSesliSoyle(metin, !!sp); return; }
        try { if (!window.speechSynthesis) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(metin); u.lang = 'tr-TR'; u.rate = 0.95; speechSynthesis.speak(u); } catch (e) { }
    }

    /* ---------------------------------------------------------------- CSS */
    function css() {
        if ($('an-css')) return;
        const st = document.createElement('style'); st.id = 'an-css';
        st.textContent = [
            '#an-simdi{display:none;align-items:center;gap:10px 14px;flex-wrap:wrap;margin:0 0 8px;padding:9px 14px;border-radius:14px;background:linear-gradient(90deg,rgba(8,16,30,.92),rgba(14,26,46,.92));border:1px solid rgba(160,200,240,.22);color:#f4f8ff}',
            '#an-simdi.ac{display:flex}',
            '#an-simdi .an-cumle{flex:1 1 320px;min-width:0;font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-size:clamp(15px,1.9vw,24px);line-height:1.2;letter-spacing:.01em}',
            '#an-simdi .an-cumle b{color:#ffd23f;font-weight:400}#an-simdi .an-cumle b.kirmizi{color:#ff6b6b}',
            '#an-simdi .an-lej{display:flex;gap:5px;flex-wrap:wrap}',
            '#an-simdi .an-lej span{font:800 12px/1 Nunito,Inter,system-ui,sans-serif;padding:5px 8px;border-radius:99px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);white-space:nowrap}',
            '#an-simdi .an-lej i{font-style:normal;font-weight:900;margin-right:4px}',
            '#an-simdi .an-dug{font:800 12px Nunito,Inter,system-ui,sans-serif;padding:5px 10px;border-radius:99px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#f4f8ff;cursor:pointer}',
            '#km-oyun-wrap:fullscreen #an-simdi .an-cumle{font-size:clamp(18px,2.2vw,32px)}',
            '.an-perde{position:absolute;inset:0;z-index:60;pointer-events:none;display:grid;place-items:center;opacity:0;transition:opacity .2s}',
            '.an-perde.ac{opacity:1}',
            // v437 (kullanıcı: "bunu isteğe göre kapatayım") — büyük anın köşesinde kalıcı kapatma; tam ekranda da ulaşılır
            '.an-perde .an-kapat{position:absolute;right:12px;top:12px;z-index:3;pointer-events:auto;font:800 14px Nunito,Inter,system-ui,sans-serif;padding:10px 14px;min-height:44px;border-radius:99px;border:1px solid rgba(255,255,255,.35);background:rgba(0,6,16,.7);color:#f4f8ff;cursor:pointer}',
            '.an-perde .an-kapat:hover{background:rgba(0,6,16,.9)}',
            '.an-perde::before{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at center,rgba(0,6,16,.25) 20%,rgba(0,6,16,.78) 78%)}',
            '.an-ic{position:relative;text-align:center;color:#fff;transform:translateY(-6%)}',
            '.an-ad{font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-size:clamp(30px,6.5vw,84px);line-height:1;text-shadow:0 5px 0 #000,0 0 28px rgba(0,0,0,.6);animation:anGir .35s ease-out}',
            '.an-okl{display:flex;gap:12px;justify-content:center;margin-top:14px}',
            '.an-okl span{width:clamp(48px,6vw,70px);height:clamp(48px,6vw,70px);border-radius:50%;display:grid;place-items:center;font-family:"Bungee",Impact,system-ui,sans-serif;font-size:clamp(18px,2.4vw,28px);background:rgba(0,0,0,.55);border:4px solid rgba(255,255,255,.2);opacity:.25;transform:scale(.6);transition:all .2s;color:#111}',
            '.an-okl span.on{opacity:1;transform:scale(1)}',
            '.an-etiket{min-height:1.3em;margin-top:12px;font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-size:clamp(24px,4.6vw,60px);line-height:1.05;text-shadow:0 5px 0 #000,0 0 24px rgba(0,0,0,.7)}',
            '.an-etiket.pat{animation:anPat .45s ease-out}',
            '.an-alt{margin-top:8px;font:900 clamp(14px,1.8vw,22px) Nunito,Inter,system-ui,sans-serif;color:#dbe7f5;text-shadow:0 2px 0 #000}',
            '@keyframes anGir{from{transform:scale(1.4);opacity:0}to{transform:scale(1);opacity:1}}',
            '@keyframes anPat{0%{transform:scale(.4);opacity:0}55%{transform:scale(1.15);opacity:1}100%{transform:scale(1)}}',
            '@media (prefers-reduced-motion:reduce){.an-ad,.an-etiket.pat{animation:none}}',
            '@media (max-width:600px){#an-simdi .an-lej span{font-size:10.5px;padding:4px 6px}#an-simdi{padding:7px 10px}}'
        ].join('\n');
        document.head.appendChild(st);
    }

    /* ---------------------------------------------------------------- ŞİMDİ şeridi */
    function lejant(T) {
        const o = T.ok, alt = o.iska === o.beyaz ? o.beyaz : o.beyaz.replace(/!$/, '') + ' / ' + o.iska;
        return [['#ffd23f', '9-10', o.sari], ['#ff6b6b', '7-8', o.kirmizi], ['#4aa8ff', '5-6', o.mavi], ['#c7d2de', 'altı', alt]]
            .map((x) => '<span><i style="color:' + x[0] + '">' + x[1] + '</i>' + esc(x[2].replace(/!$/, '')) + '</span>').join('');
    }
    function anTazele(tema) {
        css();
        const el = $('an-simdi'); if (!el) return;
        const T = AN[tema];
        if (!T) { el.classList.remove('ac'); el.innerHTML = ''; return; }
        let cumle = ''; try { cumle = T.simdi(); } catch (e) { cumle = ''; }
        el.innerHTML = '<div class="an-cumle">' + cumle + '</div><div class="an-lej">' + lejant(T) + '</div>'
            + '<button type="button" class="an-dug" id="an-dug" title="Her seriden sonraki büyük anı aç/kapat">' + (kapali() ? '🎬 An: kapalı' : '🎬 An: açık') + '</button>' + (typeof yeniRozet === 'function' ? yeniRozet() : '');
        el.classList.add('ac');
        const d = $('an-dug'); if (d) d.onclick = () => { try { localStorage.setItem('dag_km_an_kapali', kapali() ? '0' : '1'); } catch (e) { } anTazele(tema); };
    }

    /* ---------------------------------------------------------------- ok anı */
    let _calisan = null;
    function anSeriGoster(tema, s, oklar, devam) {
        const T = AN[tema], bitti = () => { try { devam(); } catch (e) { } };
        if (!T || kapali() || window._kmToplu) return bitti(); // ⚡ toplu girişte büyük an atlanır
        const sahne = document.querySelector('#km-oyun-wrap .km-oyun-scene');
        if (!sahne) return bitti();
        css();
        if (_calisan) { try { _calisan(); } catch (e) { } }
        const liste = (oklar || []).map((k) => (k && typeof k === 'object' ? k.puan : k));
        const ad = ilkAd(s && s.ad);
        let p = sahne.querySelector('.an-perde'); if (p) p.remove();
        p = document.createElement('div'); p.className = 'an-perde';
        const ik = s ? dolapIkon(s.g, s.ad) : '';
        p.innerHTML = '<div class="an-ic"><div class="an-ad">' + (ik ? '<span class="an-ik">' + ik + '</span> ' : '') + esc(buyukTR(ad)) + '</div><div class="an-okl">' + liste.map(() => '<span></span>').join('') + '</div><div class="an-etiket"></div><div class="an-alt"></div></div><button type="button" class="an-kapat" title="Seri sonrası büyük anı kapat (cihaz hatırlar; şeritteki 🎬 An ile geri açılır)">🎬 Bu ekranı kapat' + (typeof yeniRozet === 'function' ? ' ' + yeniRozet() : '') + '</button>';
        sahne.appendChild(p);
        requestAnimationFrame(() => p.classList.add('ac'));
        SES.ad();
        const zl = []; let bitirildi = false;
        const sonla = () => { if (bitirildi) return; bitirildi = true; zl.forEach(clearTimeout); _calisan = null; p.classList.remove('ac'); setTimeout(() => p.remove(), 250); bitti(); };
        _calisan = sonla;
        p.querySelector('.an-kapat').onclick = (ev) => { ev.stopPropagation(); try { localStorage.setItem('dag_km_an_kapali', '1'); } catch (e) { } sonla(); try { anTazele(tema); } catch (e) { } if (typeof showToast === 'function') showToast('🎬 Büyük an kapatıldı. Geri açmak için şeritteki 🎬 An düğmesi.', 'info'); };
        const adim = 640, bas = 420;
        const daireler = p.querySelectorAll('.an-okl span'), et = p.querySelector('.an-etiket'), alt = p.querySelector('.an-alt');
        // seri kademesi baştan bilinir → spiker sesi oklar düşerken önceden yüklenir
        let iyi = 0, orta = 0;
        liste.forEach((v) => { const k = kademe(v); if (IYI[k]) iyi++; else if (k === 'mavi') orta++; });
        const sk = iyi / Math.max(1, liste.length) >= 0.6 ? 0 : (iyi >= 1 || orta >= 2) ? 1 : 2;
        const ks = kisiSec(s, liste, tema), st = ks ? ks.t : tema, ssk = ks ? 0 : sk; // v504: kişiye göre övgü / tavsiye
        const cj = ks ? ks.j : cumleSec(tema, sk), spikerCumle = cj >= 0 ? AN_CUMLE[st][ssk][cj] : '';
        const tamAd = tamAdTR(s && s.ad) || ad; // spiker ad soyad söyler (v476)
        const ekranCumle = spikerCumle ? (tamAd ? tamAd + '! ' : '') + spikerCumle : T.ozet[sk].replace('{ad}', ad);
        const sesli = motivCalsin(ks), spikerCal = sesli && cj >= 0 && sesVarMi(st, ssk, cj) ? spikerHazirla(st, ssk, cj, s && s.ad, ekranCumle) : null;
        liste.forEach((v, j) => zl.push(setTimeout(() => {
            const k = kademe(v);
            const d = daireler[j]; d.textContent = String(v).toUpperCase(); d.style.background = RENK[k]; d.style.borderColor = '#fff'; if (k === 'siyah') { d.style.background = '#1d222b'; d.style.color = '#fff'; } if (k === 'iska') { d.style.background = '#2b3a48'; d.style.color = '#fff'; } d.classList.add('on');
            const oz = T.okOzel ? T.okOzel(v) : null; et.textContent = oz || T.ok[k]; et.style.color = oz ? '#ffd23f' : k === 'siyah' || k === 'beyaz' ? '#e9eef5' : RENK[k]; et.classList.remove('pat'); void et.offsetWidth; et.classList.add('pat');
            try { SES[k](); } catch (e) { }
        }, bas + j * adim)));
        zl.push(setTimeout(() => {
            const ye = _yeniEsya; alt.textContent = ekranCumle + (ye ? '  ' + ye[1] + ' YENİ: ' + ye[2] + '!' : '');
            if (spikerCal) spikerCal(); else if (sesli) soyle(ekranCumle + (ye ? ' ' + ad + ' derse ' + ye[0] + '. kez geldi, ' + ye[2] + ' kazandı!' : ''), true);
        }, bas + liste.length * adim + 80));
        zl.push(setTimeout(sonla, bas + liste.length * adim + 1050));
    }

    /* ---------------------------------------------------------------- 📜 20 saniyede kural (v434, fikir 12) */
    // Kullanıcı (11 Kasım): "kuralları anlamadılar". Her oyun cihazda o gün ilk açılışta 3 resimli kart + anlatıcı; ŞİMDİ şeridinde 📜 ile tekrar.
    const KURAL = {
        topsavasi: { s: 'Her iyi ok korsan gemisine top atar. Gemiyi batırın, sıradaki korsan gelir. Zayıf seri korsana barut verir, dört turda bize çarpar!',
            k: [['🏹', 'Ok at', 'İyi ok gemiye top atar'], ['🚢', 'Gemiyi batır', '5 korsan gemisi sırayla gelir'], ['🧨', 'Dikkat!', 'Zayıf seri korsana barut verir']] },
        kacis: { s: 'Her ok yelkenleri doldurur. Zayıf seride korsan yaklaşır. Yakalanmadan adaya kaçın!',
            k: [['💨', 'Rüzgâr ol', 'Her ok yelkeni doldurur'], ['🏴‍☠️', 'Korsan peşimizde', 'Zayıf seride yaklaşır'], ['🏝️', 'Adaya kaç', '5 ada, her biri daha zor']] },
        filo: { s: 'Herkesin kendi gemisi var. Dokuz ve on atan arkadan rüzgâr alır. Hadi, adaya yelken açın!',
            k: [['⛵', 'Senin gemin', 'Her çocuğun gemisi var'], ['💨', '9-10 = rüzgâr', 'Arkadan rüzgârla uçarsın'], ['🏝️', 'Adaya var', 'Varanın adı ekranda']] },
        catikosu: { s: 'Her ok ninjanı koşturur. Çatı arasını atlamak için yarı puan gerek. Kapıya varın!',
            k: [['🥷', 'Ninjanı koştur', 'Her ok ileri götürür'], ['🕳️', 'Çatı arası', 'Yarı puan yoksa tökezlersin'], ['🚪', 'Kapıya var', 'Bölüm bölüm ilerle']] },
        ejderkule: { s: 'Her ok muhafıza shuriken atar. Hep birlikte muhafızı düşürün, kuleye tırmanın!',
            k: [['⭐', 'Shuriken at', 'Her ok muhafıza vurur'], ['🛡️', 'Hep birlikte', 'Muhafızın canı ortak'], ['🐉', 'Kuleye tırman', 'Tepede ejder bekliyor']] },
        zombi: { s: 'Zayıf seri zombiye yem olur. Kırmızı ve sarı ok panzehirdir. İki arkadaş birlikte ısırılanı kurtarabilir!',
            k: [['🧟', 'Zombiler geliyor', 'Zayıf seri ısırılır'], ['💉', 'Kırmızı + sarı', 'Panzehir oku, zombiyi iter'], ['🤝', 'İkili kurtarma', 'İki arkadaş birlikte kurtarır']] },
        tahta: { s: 'İyi ok takımını ileri götürür. Sonunda dev taş bekliyor, onu bütün takımlar birlikte yıkar!',
            k: [['🗺️', 'Takımın ilerler', 'İyi ok adım attırır'], ['🃏', 'Sürpriz kare', 'Bazı kareler kart açar'], ['🗿', 'Son karede dev', 'Hep birlikte yıkılır']] },
        timsah: { s: 'İyi ok kovaya balık atar ve nehre taş koyar. Kötü ok gürültü yapar, dev uyanır. Dev uyanmadan karşıya geçin!',
            k: [['🐟', 'Balık topla', 'İyi ok kovaya balık'], ['🪨', 'Taş yol', 'Her taş seni karşıya yaklaştırır'], ['😴', 'Şşşt!', 'Kötü ok devi uyandırır']] },
        bomba: { s: 'Fitil yanıyor. İyi ok süre kazandırır. İmha ekibi renge atar, o renkteki kablo kesilir. Bütün kablolar kesilince bomba söner!',
            k: [['🧨', 'Fitil yanıyor', 'İyi ok süre kazandırır'], ['✂️', 'İmha ekibi', 'Hangi renge atarsan o kablo kesilir'], ['✅', 'Bomba söner', 'Bütün kablolar kesilince']] },
        blok: { s: 'Hep birlikte canavara vurun. Sarı ok kritik vuruştur. Herkes atınca canavar yıkılır!',
            k: [['👹', 'Canavar', 'Canı hepimizin ortak düşmanı'], ['🏹', 'Herkes vurur', 'Sarı ok kritik vuruş'], ['🏆', 'Birlikte yıkarız', 'Herkes atınca biter']] },
        canavar: { s: 'Hep birlikte canavarı devirin. Canavarın göğsünde parlayan renge giren ok iki kat vurur!',
            k: [['👹', 'Canavar', 'Canı ortak'], ['🎯', 'Zayıf nokta', 'Parlayan renk iki kat vurur'], ['🏆', 'Birlikte devir', 'Herkes atınca biter']] },
        hapsirik: { s: 'Her ok yaratığı gıdıklar. Çubuk dolunca hapşırır ve masal kitabına yeni sayfa eklenir!',
            k: [['🪶', 'Gıdıkla', 'Her ok gıdıklar'], ['🤧', 'Hapşırık', 'Çubuk dolunca hapşırır'], ['📖', 'Sınıfın kitabı', 'Her ders bir sayfa']] }
    };
    const bugunAnahtar = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
    const testMi = () => { try { return !!navigator.webdriver && !window.__anTest; } catch (e) { return false; } };
    function kuralCss() {
        if ($('an-kural-css')) return;
        const st = document.createElement('style'); st.id = 'an-kural-css';
        st.textContent = [
            '.an-kural{position:fixed;inset:0;z-index:2147483000;display:flex;overflow:auto;background:rgba(3,8,18,.86);padding:16px;animation:anGir .25s ease-out}',
            '.an-kural-ic{margin:auto;width:min(1000px,100%);display:grid;gap:clamp(10px,2vh,22px);text-align:center;color:#fff}',
            '.an-kural-bas{font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-size:clamp(22px,3.6vw,48px);line-height:1.05;text-shadow:0 4px 0 #000}',
            '.an-kartlar{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:clamp(8px,1.6vw,22px)}',
            '.an-kart{background:linear-gradient(180deg,#1b2a48,#111a2e);border:3px solid rgba(255,255,255,.14);border-radius:22px;padding:clamp(10px,2vw,24px) clamp(8px,1.4vw,18px);opacity:.25;transform:translateY(14px) scale(.94);transition:all .35s}',
            '.an-kart.on{opacity:1;transform:none;border-color:#ffd23f}',
            '.an-kart i{display:block;font-style:normal;font-size:clamp(40px,7vw,96px);line-height:1.1}',
            '.an-kart b{display:block;margin-top:6px;font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-weight:400;font-size:clamp(15px,2.2vw,30px);color:#ffd23f;line-height:1.1}',
            '.an-kart span{display:block;margin-top:6px;font:800 clamp(12px,1.5vw,20px)/1.25 Nunito,Inter,system-ui,sans-serif;color:#dbe7f5}',
            '.an-kart em{display:inline-grid;place-items:center;width:1.6em;height:1.6em;border-radius:50%;background:#ffd23f;color:#1a1200;font:900 clamp(13px,1.4vw,18px) Nunito,system-ui,sans-serif;font-style:normal;margin-bottom:4px}',
            '.an-kural-alt{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}',
            '.an-kural-alt button{font:900 clamp(15px,1.6vw,20px) Nunito,Inter,system-ui,sans-serif;min-height:52px;padding:0 26px;border-radius:16px;border:0;cursor:pointer;background:#ffd23f;color:#1a1200}',
            '.an-kural-alt button.ikinci{background:rgba(255,255,255,.12);color:#fff}',
            '.an-sure{height:6px;border-radius:6px;background:rgba(255,255,255,.12);overflow:hidden}.an-sure i{display:block;height:100%;background:#ffd23f;width:100%;transition:width linear}',
            '@media (max-width:600px){.an-kartlar{grid-template-columns:1fr}.an-kart{display:grid;grid-template-columns:auto 1fr;align-items:center;text-align:left;gap:4px 12px;padding:10px 14px}.an-kart i{grid-row:span 3;font-size:44px}.an-kart b,.an-kart span{margin:0}}',
            '.an-anlar .an-kartlar{grid-template-columns:repeat(5,minmax(0,1fr))}',
            '.an-anlar .an-kart i{font-size:clamp(30px,4.6vw,60px)}.an-anlar .an-kart b{font-size:clamp(13px,1.6vw,22px)}',
            '.an-anlar .an-kart{min-width:0}.an-anlar .an-kart .ad{overflow-wrap:anywhere;display:block;margin-top:8px;font-family:"Bungee","Barlow Condensed",Impact,system-ui,sans-serif;font-size:clamp(16px,2.4vw,34px);color:#fff;line-height:1}',
            '.an-dolap-acik{margin:0;font:800 clamp(12px,1.4vw,17px) Nunito,system-ui,sans-serif;color:#cfe0f5}',
            '.an-dolap-liste{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:8px;max-height:56vh;overflow:auto;text-align:left}',
            '.an-dolap-k{background:#16223b;border:2px solid rgba(255,255,255,.1);border-radius:14px;padding:8px 12px;display:grid;gap:2px}.an-dolap-k{min-width:0}.an-dolap-k b{font:900 16px Nunito,system-ui,sans-serif;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.an-dolap-k .es{font-size:24px;letter-spacing:2px}.an-dolap-k .es i{font-style:normal}.an-dolap-k .es .bos{opacity:.35}.an-dolap-k small{font:800 12px Nunito,system-ui,sans-serif;color:#9fb2c4}',
            '.an-ad .an-ik{font-size:.8em;vertical-align:.05em}',
            '@media (max-width:900px){.an-anlar .an-kartlar{grid-template-columns:repeat(2,minmax(0,1fr))}}@media (max-width:600px){.an-anlar .an-kartlar{grid-template-columns:1fr}}'
        ].join('\n');
        document.head.appendChild(st);
    }
    const kok = () => document.fullscreenElement || document.getElementById('karisik-platform') || document.body; // sahnenin atalarında transform var: pencere sayfanın kökünde
    let _kuralZ = [];
    // v473: kullanıcı "seslendirme çok kötü, heceleyerek söylüyor, ses gerçek değil" → kural cümleleri sabit olduğu için
    // önceden kaydedildi: /ses/kural/<tema>.mp3. v474: kullanıcı "daha iyi spiker" → Gemini TTS "Fenrir" (scripts/kural-ses-gemini.mjs). Her cihazda aynı ses.
    // Dosya yüklenemezse (çevrimdışı vb.) eski tarayıcı sesine düşer. Yeniden üretmek: DEVIR.md §188.
    const KURAL_SES_V = 4; // v520: blok, catikosu, ejderkule, kacis, topsavasi, filo, motor kayıtlarının başındaki okunmuş talimat kırpıldı
    let _kuralSes = null;
    function kuralSesDur() { try { if (_kuralSes) { _kuralSes.pause(); _kuralSes = null; } } catch (e) { } }
    function kuralSoyle(tema, metin) {
        if (sessiz() || !metin) return;
        kuralSesDur(); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { }
        let dustu = false; const yedek = () => { if (dustu) return; dustu = true; _kuralSes = null; soyle(metin); };
        try {
            const a = new Audio('/ses/kural/' + tema + '.mp3?v=' + KURAL_SES_V); _kuralSes = a;
            a.onerror = yedek; const p = a.play(); if (p && p.catch) p.catch(yedek);
        } catch (e) { yedek(); }
    }
    function kuralKapat() { _kuralZ.forEach(clearTimeout); _kuralZ = []; document.querySelectorAll('.an-kural').forEach((x) => x.remove()); kuralSesDur(); try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) { } }
    function anKural(tema, zorla) {
        const K = KURAL[tema]; if (!K) return false;
        const sahne = document.querySelector('#km-oyun-wrap .km-oyun-scene'); if (!sahne) return false;
        const an = 'dag_km_kural_' + tema;
        if (!zorla) { if (testMi()) return false; try { if (localStorage.getItem(an) === bugunAnahtar()) return false; } catch (e) { } }
        try { localStorage.setItem(an, bugunAnahtar()); } catch (e) { }
        css(); kuralCss(); kuralKapat();
        const p = document.createElement('div'); p.className = 'an-kural'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Oyunun kuralı');
        p.innerHTML = '<div class="an-kural-ic"><div class="an-kural-bas">NASIL OYNANIR?</div><div class="an-kartlar">' + K.k.map((x, i) => '<div class="an-kart"><i>' + x[0] + '</i><b><em>' + (i + 1) + '</em><br>' + esc(x[1]) + '</b><span>' + esc(x[2]) + '</span></div>').join('') + '</div>'
            + '<div class="an-sure"><i></i></div><div class="an-kural-alt"><button type="button" class="an-k-basla">▶ Başlayalım</button><button type="button" class="ikinci an-k-tekrar">🔊 Tekrar dinle' + (typeof window.yeniRozet === 'function' ? ' ' + window.yeniRozet('2026-12-12') : '') + '</button></div></div>';
        kok().appendChild(p);
        const kartlar = p.querySelectorAll('.an-kart'), sure = 20000;
        kartlar.forEach((k, i) => _kuralZ.push(setTimeout(() => { k.classList.add('on'); SES.ad(); }, 300 + i * 1500)));
        _kuralZ.push(setTimeout(() => kuralSoyle(tema, K.s), 500));
        const bar = p.querySelector('.an-sure i'); requestAnimationFrame(() => { bar.style.transitionDuration = sure + 'ms'; bar.style.width = '0%'; });
        _kuralZ.push(setTimeout(kuralKapat, sure));
        p.querySelector('.an-k-basla').onclick = kuralKapat;
        p.querySelector('.an-k-tekrar').onclick = () => kuralSoyle(tema, K.s);
        return true;
    }

    /* ---------------------------------------------------------------- 🎬 Günün 5 anı (v434, fikir 11) */
    // Her seri (an kapalı olsa da) cihazda o günün listesine yazılır; "Günün anları" 5 ayrı çocuğu 5 farklı başarıyla gösterir.
    const ANLAR_A = () => 'dag_km_anlar_' + bugunAnahtar();
    const puanSay = (v) => { const p = String(v == null ? '' : v).toUpperCase(); return p === 'X' ? 10 : p === 'M' || p === '' ? 0 : (parseInt(p, 10) || 0); };
    function anKaydet(tema, s, liste) {
        if (!s || !s.ad || !liste || !liste.length) return;
        try { const a = ANLAR_A(), l = JSON.parse(localStorage.getItem(a) || '[]'); l.push({ t: tema, k: (s.g || '') + '|' + s.ad, ad: s.ad, o: liste.map((v) => String(v).toUpperCase()), z: Date.now() }); while (l.length > 400) l.shift(); localStorage.setItem(a, JSON.stringify(l));
            Object.keys(localStorage).forEach((x) => { if (x.indexOf('dag_km_anlar_') === 0 && x !== a) localStorage.removeItem(x); }); } catch (e) { }
    }
    const OYUN_AD = { topsavasi: 'Top Savaşı', kacis: 'Korsandan Kaçış', filo: 'Filo', catikosu: 'Çatı Koşusu', ejderkule: 'Ejder Kulesi', zombi: 'Zombi', tahta: 'Dev Tahta', timsah: 'Uyuyan Dev', bomba: 'Fitil Hattı', blok: 'Blok', canavar: 'Epik Arena', hapsirik: 'Hapşırık' };
    function anGununSec(l) {
        const kisi = {};
        (l || []).forEach((r) => { const x = kisi[r.k] = kisi[r.k] || { k: r.k, ad: r.ad, seriler: [], sari: 0, x: 0, temiz: 0 }; const top = r.o.reduce((a, v) => a + puanSay(v), 0); x.seriler.push({ top, o: r.o, t: r.t }); r.o.forEach((v) => { const k = kademe(v); if (k === 'sari') x.sari++; if (v === 'X') x.x++; }); if (r.o.every((v) => v !== 'M' && puanSay(v) > 0)) x.temiz++; });
        const L = Object.keys(kisi).map((k) => kisi[k]), kul = {}, sonuc = [];
        const sec = (ikon, baslik, puan, yazi, esik) => { let en = null, ep = -Infinity; L.forEach((x) => { if (kul[x.k]) return; const p = puan(x); if (p != null && p > ep && p >= (esik || 0)) { ep = p; en = x; } }); if (en) { kul[en.k] = 1; sonuc.push({ ikon, baslik, ad: en.ad, yazi: yazi(en) }); } };
        const enIyi = (x) => x.seriler.reduce((a, b) => (b.top > a.top ? b : a), x.seriler[0]);
        sec('💪', 'En güçlü seri', (x) => enIyi(x).top, (x) => { const b = enIyi(x); return b.o.join(' · ') + ' — ' + (OYUN_AD[b.t] || ''); }, 1);
        sec('🟡', 'Sarı ustası', (x) => x.sari, (x) => x.sari + ' sarı ok', 2);
        sec('📈', 'En büyük gelişme', (x) => (x.seriler.length >= 2 ? x.seriler[x.seriler.length - 1].top - x.seriler[0].top : null), (x) => x.seriler[0].top + ' → ' + x.seriler[x.seriler.length - 1].top, 1);
        sec('🎯', 'Hiç ıskalamadı', (x) => (x.temiz >= 2 && x.temiz === x.seriler.length ? x.temiz : null), (x) => x.temiz + ' seri, hepsi hedefte', 2);
        sec('❌', 'X avcısı', (x) => x.x, (x) => x.x + ' kez tam merkez', 1);
        // eksik kalırsa: en çok seri atan (emek) ve en yüksek ortalama
        sec('🔥', 'Durmadı', (x) => x.seriler.length, (x) => x.seriler.length + ' seri attı', 2);
        sec('⭐', 'İstikrar', (x) => x.seriler.reduce((a, b) => a + b.top, 0) / x.seriler.length, (x) => 'seri ortalaması ' + Math.round(x.seriler.reduce((a, b) => a + b.top, 0) / x.seriler.length), 1);
        // aynı ilk ada sahip iki çocuk: soyadın ilk harfi eklenir
        const ilkler = {}; L.forEach((x) => { const a = ilkAd(x.ad); ilkler[a] = (ilkler[a] || 0) + 1; });
        sonuc.forEach((x) => { const a = ilkAd(x.ad), p = String(x.ad).trim().split(/s+/); x.kisa = ilkler[a] > 1 && p.length > 1 ? a + ' ' + p[p.length - 1].charAt(0) + '.' : a; });
        return sonuc.slice(0, 5);
    }
    function anGununAnlari() {
        let l = []; try { l = JSON.parse(localStorage.getItem(ANLAR_A()) || '[]'); } catch (e) { }
        const sec = anGununSec(l);
        const sahne = document.querySelector('#km-oyun-wrap .km-oyun-scene');
        if (!sahne) return sec;
        css(); kuralCss(); kuralKapat();
        const p = document.createElement('div'); p.className = 'an-kural an-anlar'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Günün anları');
        p.innerHTML = '<div class="an-kural-ic"><div class="an-kural-bas">🎬 GÜNÜN ' + (sec.length || '') + ' ANI</div>'
            + (sec.length ? '<div class="an-kartlar">' + sec.map((x) => '<div class="an-kart"><i>' + x.ikon + '</i><b>' + esc(x.baslik) + '</b><span class="ad">' + esc(buyukTR(x.kisa || ilkAd(x.ad))) + '</span><span>' + esc(x.yazi) + '</span></div>').join('') + '</div>' : '<div class="an-kart on"><span>Bugün henüz seri atılmadı.</span></div>')
            + '<div class="an-kural-alt"><button type="button" class="an-k-basla">Kapat</button></div></div>';
        kok().appendChild(p);
        const kartlar = p.querySelectorAll('.an-kartlar .an-kart');
        kartlar.forEach((k, i) => _kuralZ.push(setTimeout(() => { k.classList.add('on'); try { SES.sari(); } catch (e) { } }, 400 + i * 1600)));
        if (sec.length) _kuralZ.push(setTimeout(() => soyle('Günün anları! ' + sec.map((x) => x.baslik + ': ' + ilkAd(x.ad)).join('. ') + '. Hepinizi alkışlıyoruz!'), 500));
        p.querySelector('.an-k-basla').onclick = kuralKapat;
        return sec;
    }

    /* ---------------------------------------------------------------- 👕 Karakter dolabı (v434, fikir 10) */
    // Puana değil KATILIMA göre: çocuğun oyunlarda seri attığı her gün sp.oyun.dolap.gun +1 (sporcu kaydında → sunucuya gider, her cihazda aynı).
    const DOLAP = [[3, '🧢', 'Şapka'], [6, '🦸', 'Pelerin'], [10, '🏹', 'Altın ok kılıfı'], [15, '🎖️', 'Madalya'], [20, '👑', 'Taç'], [30, '🐉', 'Ejder pelerini']];
    function sporcuKayit(g, ad) { try { return typeof turnuvaDB !== 'undefined' && turnuvaDB[g] && turnuvaDB[g][ad] || null; } catch (e) { return null; } }
    function dolapGun(g, ad) { const sp = sporcuKayit(g, ad); return (sp && sp.oyun && sp.oyun.dolap && sp.oyun.dolap.gun) || 0; }
    function dolapEsyalar(gun) { return DOLAP.filter((x) => gun >= x[0]); }
    function dolapIkon(g, ad) { const e = dolapEsyalar(dolapGun(g, ad)); return e.length ? e[e.length - 1][1] : ''; }
    function dolapSay(g, ad) { // bugün ilk seri → +1 gün; yeni eşya açıldıysa döner
        const sp = sporcuKayit(g, ad); if (!sp) return null;
        const o = typeof rfxOyunStat === 'function' ? rfxOyunStat(sp) : (sp.oyun = sp.oyun || {}); o.dolap = o.dolap || { gun: 0, son: '' };
        const t = bugunAnahtar(); if (o.dolap.son === t) return null;
        const once = dolapEsyalar(o.dolap.gun).length; o.dolap.gun++; o.dolap.son = t; sp.lastModified = Date.now();
        try { if (typeof oyVeriKaydet === 'function') oyVeriKaydet(); } catch (e) { }
        const sonra = dolapEsyalar(o.dolap.gun); return sonra.length > once ? sonra[sonra.length - 1] : null;
    }
    function dolapAc() {
        const sahne = document.querySelector('#km-oyun-wrap .km-oyun-scene'); if (!sahne) return;
        css(); kuralCss(); kuralKapat();
        const l = (typeof _kmOyunRosterCache !== 'undefined' && _kmOyunRosterCache || []).filter((x) => sporcuKayit(x.g, x.ad));
        const p = document.createElement('div'); p.className = 'an-kural an-dolap'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-label', 'Karakter dolabı');
        p.innerHTML = '<div class="an-kural-ic"><div class="an-kural-bas">👕 KARAKTER DOLABI</div><p class="an-dolap-acik">Derse geldikçe açılır, puana bakmaz: ' + DOLAP.map((x) => x[1] + ' ' + x[0] + '. gün').join(' · ') + '</p><div class="an-dolap-liste">'
            + l.map((x) => { const gun = dolapGun(x.g, x.ad), e = dolapEsyalar(gun), sonraki = DOLAP.find((d) => gun < d[0]); return '<div class="an-dolap-k"><b>' + esc(ilkAd(x.ad)) + '</b><span class="es">' + (e.length ? e.map((d) => '<i title="' + esc(d[2]) + '">' + d[1] + '</i>').join('') : '<i class="bos">—</i>') + '</span><small>' + gun + ' gün' + (sonraki ? ' · ' + (sonraki[0] - gun) + ' gün sonra ' + sonraki[1] : ' · hepsi açık!') + '</small></div>'; }).join('')
            + '</div><div class="an-kural-alt"><button type="button" class="an-k-basla">Kapat</button></div></div>';
        kok().appendChild(p); p.querySelector('.an-k-basla').onclick = kuralKapat;
    }
    window.kmDolapIkon = dolapIkon;

    // ŞİMDİ şeridine 📜 Kural + 🎬 Günün anları düğmeleri; kural ilk açılışta kendiliğinden
    const _anTazeleEski = anTazele;
    anTazele = function (tema) {
        _anTazeleEski(tema);
        const el = $('an-simdi'); if (!el || !AN[tema]) return;
        let say = 0; try { const l = JSON.parse(localStorage.getItem(ANLAR_A()) || '[]'), k = {}; l.forEach((r) => { k[r.k] = 1; }); say = Object.keys(k).length; } catch (e) { }
        const d = $('an-dug');
        if (d && !$('an-kural-dug')) {
            const b = document.createElement('button'); b.type = 'button'; b.className = 'an-dug'; b.id = 'an-kural-dug'; b.textContent = '📜 Kural'; b.title = 'Kuralı 3 kartla göster ve sesli anlat'; b.onclick = () => anKural(tema, true); d.parentNode.insertBefore(b, d);
            { const db = document.createElement('button'); db.type = 'button'; db.className = 'an-dug'; db.id = 'an-dolap-dug'; db.textContent = '👕 Dolap'; db.title = 'Derse geldikçe açılan kıyafetler'; db.onclick = dolapAc; d.parentNode.insertBefore(db, d); }
            if (say >= 3) { const g = document.createElement('button'); g.type = 'button'; g.className = 'an-dug'; g.id = 'an-gun-dug'; g.textContent = '🎬 Günün anları'; g.title = 'Bugünün 5 anı: 5 farklı çocuk'; g.onclick = anGununAnlari; d.parentNode.insertBefore(g, d); }
        }
        if (!document.querySelector('.an-kural')) anKural(tema, false);
    };
    const _anSeriEski = anSeriGoster;
    let _yeniEsya = null;
    anSeriGoster = function (tema, s, oklar, devam) {
        try { anKaydet(tema, s, (oklar || []).map((k) => (k && typeof k === 'object' ? k.puan : k))); } catch (e) { }
        _yeniEsya = null; try { const y = s ? dolapSay(s.g, s.ad) : null; if (y) { _yeniEsya = y; if (kapali() && typeof showToast === 'function') showToast(y[1] + ' ' + ilkAd(s.ad) + ' derse ' + y[0] + '. kez geldi: ' + y[2] + ' kazandı!', 'success'); } } catch (e) { }
        return _anSeriEski(tema, s, oklar, devam);
    };

    window.anTazele = anTazele;
    window.anSeriGoster = anSeriGoster;
    // v476 (kullanıcı: "bütün oyunlarda ses geçerli olsun"): büyük an gösterilmeyen her durumda (diğer oyunlar, takım/çoklu mod,
    // "An: kapalı") yalnız spiker sesi: ad soyad + oyunun kendi cümlesi, oyunun cümlesi yoksa "genel" havuz. app.js kmOyunIlerlet çağırır.
    function anSpikerSoyle(tema, s, oklar) {
        if (sessiz() || !s || window._kmToplu) return false;
        if (!_varHazir) { _varSoz.then(() => anSpikerSoyle(tema, s, oklar)); return true; }
        const liste = (oklar || []).map((k) => (k && typeof k === 'object' ? k.puan : k)); if (!liste.length) return false;
        let iyi = 0, orta = 0; liste.forEach((v) => { const k = kademe(v); if (IYI[k]) iyi++; else if (k === 'mavi') orta++; });
        const ks = kisiSec(s, liste, tema); // v504: kişiye göre övgü / tavsiye
        const sk = ks ? 0 : iyi / liste.length >= 0.6 ? 0 : (iyi >= 1 || orta >= 2) ? 1 : 2;
        let t = ks ? ks.t : AN_CUMLE[tema] ? tema : 'genel';
        // v508: o oyunun bu kademede Gemini kaydı yoksa robot sese düşme, sesi tam 'genel' havuzdan konuş
        const sesliSay = (x) => (AN_VAR[x] && AN_VAR[x][sk] || []).length;
        if (!ks && t !== 'genel' && !sesliSay(t) && sesliSay('genel')) t = 'genel';
        const j = ks ? ks.j : cumleSec(t, sk); if (j < 0) return false;
        const tamAd = tamAdTR(s.ad), metin = (tamAd ? tamAd + '! ' : '') + AN_CUMLE[t][sk][j];
        if (!motivCalsin(ks)) return;
        if (sesVarMi(t, sk, j)) { const cal = spikerHazirla(t, sk, j, s.ad, metin); setTimeout(cal, 350); } else soyle(metin, true);
        return true;
    }
    window.anSpikerSoyle = anSpikerSoyle;
    window.anSpikerMesgul = () => _spiker.some((a) => a && !a.paused && !a.ended);
    window.anKural = anKural;
    window.anGununAnlari = anGununAnlari;
    window.anKuralKapat = kuralKapat;
    window.AN_TEMALAR = Object.keys(AN);
    window._anIc = { DOLAP: DOLAP, dolapSay: dolapSay, dolapGun: dolapGun, dolapIkon: dolapIkon, kademe: kademe, AN: AN, KURAL: KURAL, anGununSec: anGununSec, anKaydet: anKaydet };
})();
