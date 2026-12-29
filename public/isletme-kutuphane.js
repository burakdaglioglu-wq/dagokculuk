/* 📚 Şirket yönetimi hazır sunumları (v669). ISL_HAZIR(kulup, ad) → [{ id, ad, kim: 'yonetici' | 'egitmen', slayt: [{ b başlık, m maddeler, n konuşma notu, r büyük sayı, k kaynak }] }]
   Yönetici ekrandan düzeltebilir; düzeltilen hali sunucuda durur (isletme 's:<id>'), buradaki asıl hali bozulmaz. Kulübe özel tutar ve isim YAZILMAZ. */
function ISL_HAZIR(kulup, ad) {
    let milo = kulup === 'milo', spor = milo ? 'hareket dersi' : 'okçuluk', K = 'yonetici', E = 'egitmen';
    return [
        { id: 'kilavuz', ad: 'Kılavuz: bu sistem nasıl kullanılır', kim: K, slayt: [
            { b: 'Şirket yönetimi kılavuzu', m: [ad, 'Hedef koy, ölç, primi öde, sıradaki hamleyi seç'], n: 'Bu sunum yöneticiler için. 5 dakika sürer.' },
            { b: 'Yıl dört parçaya bölünür', m: ['Q1: Ocak, Şubat, Mart', 'Q2: Nisan, Mayıs, Haziran', 'Q3: Temmuz, Ağustos, Eylül', 'Q4: Ekim, Kasım, Aralık'], n: 'Şirketlerde Q, çeyrek demek. Üç aylık hedef hem yakın hem de bir kötü haftayı telafi edecek kadar uzun.' },
            { b: '“Yeni kayıt” kendiliğinden sayılır', m: ['Çocuğun ilk aidatı ödendi olarak işaretlenince sayılır', 'Denemeye gelip ödemeyen sayılmaz', 'Önceden beri gelen eski öğrenci sayılmaz'], n: 'Bu yüzden aidatı gününde işaretlemek önemli. Geç işaretlenen kayıt, geç sayılır.' },
            { b: 'Hedefi nasıl seçeriz', m: ['Hedefler ekranında çeyreğe dokun', 'Rahat, Dengeli ya da İddialı öneriyi seç', 'İstersen her ayın sayısını kendin yaz'], n: 'Öneri, son aylarda gerçekten gelen kayda ve okul takvimine bakar. Ayların gücü başlangıçta bizim tahminimizdir.' },
            { b: 'Her pazartesi 5 dakika', m: ['Genel durumu aç, “Neredeyiz” tablosuna bak', '“Sıradaki işler”den bir işi seç', 'Yeni ailelerin nereden geldiğini yaz'] },
            { b: 'Her ay başında 15 dakika', m: ['Gelir ve gider: kira, eğitmen, reklam yazıldı mı', 'Prim defteri: ödenecek prim var mı', 'Bütçeyi aşan gider var mı', 'Bir hamle seç, bir ay dene'] },
            { b: 'Neyi değiştirmez', m: ['Velilere ve eğitmenlere mesaj göndermez', 'Aidat kayıtlarını değiştirmez', 'Prim, sen “Öde” demeden gidere yazılmaz'] }] },
        { id: 'prim-arastirma', ad: 'Satış şirketleri primi nasıl kuruyor', kim: K, slayt: [
            { b: 'Satış şirketleri primi nasıl kuruyor', m: ['Araştırmadan çıkan altı ders ve bizim kararımız'] },
            { b: '1. Hedef dönemlidir', m: ['Aylık, üç aylık ve yıllık hedef birlikte kullanılır', 'Biz: ay için prim, çeyrek için ek prim'], k: 'HubSpot, Salesforce satış primi rehberleri' },
            { b: '2. Hedef aşılınca pay artar', m: ['Örnek: hedefe kadar %5, hedefin üstünde %7', 'Biz: hedefin yarısında küçük, tamamında tam, 1,5 katında büyük prim'], k: 'HubSpot, Salesforce' },
            { b: '3. “Ya hep ya hiç” tuzaktır', m: ['Tek bir sınır olursa, tutmayacağını gören bırakır', 'Biz: hedefin yarısında da küçük bir pay var'], k: 'Builtin, satış primi rehberi' },
            { b: '4. Kalan müşteri ödüllendirilir', m: ['Şirketler iptal olan satışın primini geri alır', 'Bizde geri almak doğru değil: ücretten tek taraflı kesinti yasak', 'Biz: primin yarısını, öğrenci ikinci ayı ödeyince veririz'], k: 'Salesforce “clawback”; İş Kanunu 62. madde yorumları (Alomaliye)', n: 'Verilmiş parayı geri istemek hem ilişkiyi bozar hem hukuken sorunludur. Baştan ikiye bölmek daha temiz.' },
            { b: '5. Eşit pay işe yarar mı', m: ['Bir çalışmada eşit paylaşım, takımın toplam işini artırdı', 'Risk: “nasılsa başkası yapar” diyen çıkabilir', 'Biz: eşit pay, ama her ay kısa bir toplantıda sayıya birlikte bakılır'], k: 'Harvard çalışma makalesi; VoxEU özeti (laboratuvar deneyi)' },
            { b: '6. Kural bir sayfaya sığmalı', m: ['En sık yapılan hata: anlaşılmayan prim sistemi', 'Eğitmen kendi primini kafadan hesaplayabilmeli'], k: 'Builtin' },
            { b: 'Unutma', m: ['Prim ücret sayılır, bordrolu çalışanda SGK ve vergiye girer', 'Kuralı yazılı yap, başlamadan mali müşavire danış', 'Üç ay dene, sonra birlikte düzelt'], k: 'Alomaliye, SGK prime esas kazanç rehberi' }] },
        { id: 'reklam', ad: 'Reklam ve içerik planı', kim: K, slayt: [
            { b: 'Doğru aileye, doğru içerik', m: ['Kime, ne gösterelim, parayı nasıl ölçelim'] },
            { b: 'Aileler bizi nasıl bulur', m: ['Araştırmalarda en sık çıkan yollar: tanıdık tavsiyesi ve sosyal medya', 'Google araması da bir yol, payı daha küçük görünüyor', 'Seçerken önce uzaklığa, sonra ücrete ve saate bakıyorlar'], k: 'BeALearningHero 2021 veli araştırması; Hoop anketi; Stagecoach 2026', n: 'Oranlar kaynaktan kaynağa çok değişiyor. O yüzden kendi ailelerimize sorup yazmak en doğrusu.' },
            { b: 'Önce kendi verimiz', m: ['Kimler geliyor ekranında en çok gelen yaşa bak', 'Reklamı o yaştaki çocuğun velisine göster', 'Yakın çevreyi seç: 20 dakikadan uzak olan nadiren kalır'], n: '20 dakika bizim tahminimiz; kendi ailelerinizin nereden geldiğine bakıp düzeltin.' },
            { b: 'Bir haftalık içerik', m: ['Pazartesi: dersten 15 saniyelik an', 'Çarşamba: bir çocuğun gelişimi (yüzü görünmeden, izinle)', 'Cuma: eğitmen bir soruyu cevaplar', 'Pazar: boş yer kalan gün ve saatler'] },
            { b: 'Her videoda üç şey', m: ['İlk 2 saniyede hareket', milo ? 'Tek cümle: çocuk bugün ne kazandı' : 'Tek cümle: veli ne kazanacak', 'Tek çağrı: “Ücretsiz deneme dersi için yaz”'] },
            { b: 'Bütçe kuralı', m: ['Küçük başla, iki hafta izle', 'Bir öğrenci, bir aylık aidattan pahalıya geliyorsa durdur', 'En iyi videoya para koy, yenisini organik dene'], n: 'Bu kural bizim önerimiz. Kimler geliyor ekranı bir öğrencinin reklamdan kaça geldiğini hesaplar.' }] },
        { id: 'para', ad: 'Kulübün parası nasıl okunur', kim: K, slayt: [
            { b: 'Kulübün parası nasıl okunur', m: ['Üç sayı, üç oran'] },
            { b: 'Üç sayı', m: ['Giren: aidat ve diğer gelirler', 'Çıkan: kira, eğitmen, reklam, fatura, malzeme', 'Kalan: gelecek ayın güvencesi'] },
            { b: 'Eğitmen gideri', r: '%32–36', m: ['Yurt dışı spor salonlarında çalışan giderinin gelire oranı', 'Kârlı salonlar alt uçta'], k: 'Health & Fitness Association 2026 verisi, HCM' },
            { b: 'Kira', r: '%15', m: ['Rehberlerin çoğu bunun altını öneriyor', 'Üstündeysen çözüm çoğu zaman boş saatleri doldurmak'], k: 'Spor salonu kârlılık rehberleri' },
            { b: 'Kalan', r: '%10–15', m: ['Klasik salonlarda sık söylenen pay, küçük stüdyolarda %20–40 diyen de var', 'Tatil aylarını karşılayacak iki aylık gider kenarda dursun'], k: 'Spor salonu rehberleri, birbirini tutmuyor; iki aylık yedek bizim önerimiz' },
            { b: 'Yaz ayını kıştan hazırla', m: ['Haziran, temmuz, ağustos düşük geçer', 'Nisan ve mayısta yaz paketini sat', 'Eylül reklamının parasını şimdiden ayır'] }] },
        { id: 'prim-egitmen', ad: 'Prim sistemimiz', kim: E, slayt: [
            { b: 'Hepimiz kazanalım', m: [ad + ' prim sistemi'], n: 'Önce Eğitmen primi ekranındaki güncel kuralı aç, sayıları oradan söyle.' },
            { b: 'Nasıl işliyor', m: ['Her ayın bir yeni kayıt hedefi var', 'Hedef tutunca prim havuzu oluşuyor', 'Havuz, o ay gelen yeni aidatların yarısını geçmiyor', 'Eşit bölünüyor: kim kaydettirdi diye bakılmıyor'] },
            { b: 'Neden yarısı sonra', m: ['Yarısı ay bitince, yarısı çocuk ikinci ayı da ödeyince', 'Amaç çocuk yazmak değil, çocuğun kalması', 'Verilen prim geri istenmez'] },
            { b: 'Çeyrek hedefi', m: ['Üç ayın toplam hedefi de tutarsa üstüne çeyrek primi', 'Bir ay kötü geçse bile toparlama şansı var'] },
            { b: 'Hepimizin işi', m: ['Denemeye gelen aileyi karşılamak', 'Ders sonunda veliye bir gelişme söylemek', '“Bizi nereden duydunuz?” diye sormak', 'Gelmeyen çocuğu haber vermek'] },
            { b: 'Söz verdiğimiz', m: ['Sayılar her ay birlikte görülecek', 'Kural ay ortasında değişmeyecek', 'Çocuğa uygun değilse kayıt için zorlamayacağız'] }] },
        { id: 'karsilama', ad: 'Yeni aileyi karşılama', kim: E, slayt: [
            { b: 'İlk 10 dakika', m: ['Yeni aile kapıdan girince ne yaparız'] },
            { b: '1. dakika: isim', m: ['Ayağa kalk, gülümse, kendini tanıt', milo ? 'Çocuğun göz hizasına in, adıyla seslen' : 'Önce çocuğa selam ver, adını sor ve kullan', '“Hoş geldiniz, sizi bekliyorduk”'], n: 'Aile önceden yazdıysa adını ders öncesi öğren.' },
            { b: '2–4. dakika: dinle', m: ['“Neden ' + spor + ' düşündünüz?”', '“Daha önce ne denediniz, nasıl gitti?”', '“Bilmemiz gereken bir sağlık durumu var mı?”'], n: 'Cevabı aklında tut, ders sonunda aynı cümleyle geri dön.' },
            { b: '5–10. dakika: ilk başarı', m: milo ? ['Çocuğu hemen bırakması için zorlamayın', 'Kolay bir parkurla başla', 'İlk başardığında adıyla kutla'] : ['Güvenlik kuralını kısa ve net anlat', 'Çok yakından, kaçırması zor bir hedefe ilk ok', 'İlk isabette adıyla kutla'] },
            { b: 'Söylemeyeceklerimiz', m: ['“Bugün kaydolursanız…” diye sıkıştırmak', 'Başka kulübü kötülemek', 'Çocuğu başkasıyla karşılaştırmak'] },
            { b: 'Birlikte deneyelim', m: ['İki kişi veli ve çocuk olsun', 'Biri karşılasın, üç dakika', 'Bir iyi şey, bir öneri söyleyin'] }] },
        { id: 'deneme', ad: 'Deneme dersinden kayda', kim: E, slayt: [
            { b: 'Deneme dersinden kayda', m: ['Zorlamadan, net bir teklifle'] },
            { b: '10 denemeden kaçı kaydolur', r: '6', m: ['Çocuk etkinlik merkezlerinin verisi: yaklaşık %60', 'Yarının altındaysak önce dersi ve kapanışı düzeltiriz'], k: 'iClassPro 2025, PushPress (yazılım firmalarının kendi müşteri verisi)' },
            { b: 'Dersin son 5 dakikası', m: ['Çocuğa: “Bugün en çok neyi sevdin?”', 'Veliye tek somut gelişme söyle', milo ? '“İlk başta elimi bırakmadı, sonunda tek başına geçti”' : '“Dirseğini üçüncü okta kendi düzeltti”'] },
            { b: 'Net teklif', m: ['“Yaşına uygun iki saatimiz var: salı ve perşembe. Hangisi size uyar?”', 'Ücreti saklama, sorulmadan söyle', '3 ve 6 ay peşin seçeneğini de anlat'] },
            { b: '“Düşünelim” derlerse', m: ['“Tabii. Aklınıza takılan bir şey var mı?”', 'İki gün sonra kısa bir mesaj', 'Cevap yoksa bir hafta sonra son bir mesaj, sonra bırak'], k: 'Gymdesk: denemeden kaydolanların yarısı ilk 10 günde karar veriyor' },
            { b: 'Sonra yaz', m: ['Soran, gelen ve kaydolan sayısı', 'Nereden duydukları', 'Kaydolmayanın sebebi'] }] },
        { id: 'kalma', ad: 'Çocuk neden bırakır, nasıl kalır', kim: E, slayt: [
            { b: 'Çocuk neden bırakır', m: ['Ve biz ne yaparız'] },
            { b: 'Sporu bırakma yaşı', r: '11', m: ['ABD’de ortalama çocuk sporu bu yaşta bırakıyor', 'Bir sporda ortalama 3 yıldan az kalıyor'], k: 'Aspen Institute Project Play, 2019' },
            { b: 'En sık üç sebep', m: ['Artık eğlenceli gelmiyor', 'Antrenörle kurulan ilişki', 'Ailenin bütçesi'], k: 'Aspen Institute, Axios özeti' },
            { b: 'İlk 60 gün planı', m: ['1. ders: ilk başarı ve veliye bir cümle', '3. ders: arkadaş edindi mi bak', '8. ders: gelişimi göster, yeni hedef ver', 'Bir hafta gelmezse aynı hafta ara'], n: 'Bu plan bizim önerimiz. Üç ay deneyip ikinci ayını ödeyen çocuk oranına bakın.' },
            { b: 'Her derste üç küçük şey', m: ['Her çocuğun adını en az üç kez söyle', 'Her çocuğa bir doğru, bir öneri', 'Dersi eğlenceli bir şeyle bitir'] },
            { b: 'Bırakmak isteyen aile', m: ['Önce dinle, ikna etmeye çalışma', 'Gün, saat ya da grup değişikliği öner', 'Yine de bırakıyorsa kapıyı açık bırak'] }] }
    ];
}
