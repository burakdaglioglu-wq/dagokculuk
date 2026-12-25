# Uçtan uca testler

Yayından önce uygulamanın gerçekten çalıştığını tarayıcıda (Playwright) ve API üzerinden kontrol eder.

## Çalıştırma

1. Yerel sunucuyu başlat: `npm run dev`
2. Yerel test hesabının PIN'ini ortam değişkenine ver ve testleri çalıştır:

```bash
DAGSK_TEST_PIN=xxxxxx npm run test:e2e            # hepsi
DAGSK_TEST_PIN=xxxxxx npm run test:e2e -- yoklama # adında "yoklama" geçenler
```

PowerShell: `$env:DAGSK_TEST_PIN='xxxxxx'; npm run test:e2e`

| Değişken | Varsayılan | Anlamı |
|---|---|---|
| `DAGSK_TEST_PIN` | — (zorunlu) | Yerel test hesabının PIN'i. Koda yazılmaz. |
| `DAGSK_TEST_KULLANICI` | `Burak` | Yerel test hesabının adı. |
| `DAGSK_TEST_URL` | `http://localhost:8787` | Test edilen adres. |
| `DAGSK_TEST_CANLI` | — | Testler veri oluşturup siler; yerel olmayan adrese karşı ancak `1` verilirse çalışır. |

Her test kendi verisini benzersiz isimlerle oluşturur ve sonunda siler. Başarısız test olursa çıkış kodu 1'dir.

## Testler

| Dosya | Ne kontrol eder |
|---|---|
| `01-guvenlik` | Girişli okumalar 401, silme/isim değiştirme girişsiz yapılamaz, KVKK alan gizleme, `null` koruması |
| `02-kvkk-senkron` | Girişsiz açılıp sonra giriş yapan cihaz gerçek kişisel veriyi silmez |
| `03-isim-birlestir` | İsim düzeltme, grup değişimi, birleştirme ve eski taşıma onarımında veri kaybı yok |
| `04-yoklama` | Karışık Sınıf › Yoklama: geç yükleme, sekmeler, geldi/gelmedi, ay takvimi, iki PDF, telefon genişliği |
| `05-kisi-yonetimi` | Çift Kayıt hata toleranslı arama + birleştirme, misafir takibi |
| `06-veli-rapor` | Veli rapor kodu, rapor verisi (kişisel veri yok), rapor sayfası |
| `07-oyunlar` | Oyunlar'daki her tema bireysel + takım modunda açılır; Kelime Hedefi ayrı dosyadan yüklenir |
| `08-milo` | Milo: veri kaybısız isim/grup düzeltme + birleştirme, girişli meta, veli raporu, Analiz / Çift Kayıt / Misafir ekranları |
| `66-hapsirik` | Oyunlar › Hapşırık: gerçek seri, gizli nokta, geri al, hapşırık → sıradaki yaratık, 4 yaratık; adil başlangıç (hiç ilk başlamamış başlar) |
| `67-gunluk-seri-limiti` | Günlük seri limiti yalnız bugünün serilerini sayar (eski kart serileri limiti doldurmaz) |
| `68-vitrin` | Yönetici › Tanıtım Ekranı: ilk oyun + alt bant, görüntüler sunucudan gelir, ara kart, 390 px taşma yok, Esc kapatır |
| `170-gerilim` | Oyunlar › Gerilim katmanı (v472: + Yanardağ, Kale, Ninja gerçek seri): 3 kalp, öfke, saldırı, görev, sürpriz kart, tahmin, son şans, tur sonu + yol oyu, geri al, telefon |
| `171-kural-ses` | Oyunlar › "Nasıl oynanır?" doğal ses (v473): 12 mp3 sunucuda, kayıt çalar (robot ses yok), Tekrar dinle / Başlayalım durdurur, çalınamazsa tarayıcı sesine düşer, sessizde sessiz |
| `172-seri-spiker` | Oyunlar › seri sonu spiker (v475): ad kaydı + kademe cümlesi, adı kayıtsızda yalnız cümle, art arda farklı cümle, sesi olmayan oyunda yeni cümle tarayıcı sesiyle |
| `173-tum-oyun-spiker` | Oyunlar › gerçek seriyle BÜTÜN oyunlarda (KM_OYUN_TEMALAR, 38 oyun) spiker konuşur ve gerilim katmanı onu kesmez (v477) |
| `69-akvaryum` | Oyunlar › Sınıf Akvaryumu: gerçek seri, her isabet bir canlı (iska yok), X nadir + rozet, geri al, dolunca tören → sıradaki akvaryum, 5 akvaryum, çocuğa dokununca sıra, Akvaryum seviyesi |
| `70-kale` | Oyunlar › Kale Savunması: gerçek seri, ok en öndeki düşmana hasar (ıska vermez), düşmanlar yaklaşır, geri al, dalga temiz → 2. dalga + rozet, kapıya varan can alır, kale düşerse aynı dalga baştan, 5 düşman tipi (domuz yok), çocuğa dokununca sıra, Kale seviyesi |
| `71-fener` | Oyunlar › Fener Alayı (29 Ekim): hedef = Cumhuriyet'in yaşı, halka → fener sayısı (ıska 0, X 5), 1923 bilgi kartı, geri al, hepsi yanınca tören → 2. tur + rozet, çocuğa dokununca sıra |
| `72-halat` | Oyunlar › Dev Halat Çekme: dengeli AL/AK, raunt HERKES atmadan bitmez (önce atan avantajı yok), herkes atınca önde olan alır, geri al, ⏭️ atanlarla bitirme, 2 raunt → maç + rozet, çocuğa dokununca sıra |
| `73-il` | Oyunlar › 81 İl: 81 petek (yalnız il yok), eşik/kaçtı, bayrak, savundu (eşitlik yetmez), ÇALDI + X komşu il, Ankara ×5, geri al, 🏁 adil bitiş (herkes eşit atınca) |
| `74-dogrudan-eleme` | Yarışma › Doğrudan eleme: tür seçimi, 8'li tablo + 3 bay (en üst tohumlara), İlk 4, elle ▲▼ tohum, toplam puan (5×3) + eşitlikte shoot-off, bronz, sonuç ekranı + TV; sıralama sonrası eleme sistemi/bronz ayarı, set sistemi 6-0 |
| `75-formlab-dondur` | Form Lab › Döndür: sahte kamera akışı 0°/90°/180°/270° (boyut + kırmızı köşe pikseli yer değiştirir), telefon noktaları flDonNokta ile çevrilir, seçim cihazda kalır, düzken katman kapanır |
| `76-analiz-pdf` | Yarışma › Sporcu analiz PDF: konumlu oklarla tur bitirilir, sonuç ekranındaki düğme sporcu başına 1 sayfa indirir; Sporcu raporları penceresinden tek sporcu 1 sayfa; Sporcu Analizi başlığında düğme |
| `77-km-vitrin` | Karışık Sınıf › Tanıtım Ekranı (ızgara kutusu + Oyunlar hızlı düğmesi) gerçek tıklamayla tam ekran açılır, KM sekmesi değişmez; aramada "reklam" bulur |
| `78-kale-heyecan` | Kale Savunması › heyecan: ayar satırı; ⚔️ zırhlı goblin sarısız oku sektirir + konuşur, sarı işler; ejderha öfkesi ateş (-1 can); düşerse 1 dalga geri; 😈 gece, 2 can, 2 dalga geri; 🙂 Tatlı temiz |
| `79-yol-heyecan` | Oyunlar › Hazine Adası heyecanı: 🙂 deniz görünümü; ⚔️ geçit 9+ ister + papağan, herkes atınca korsan gemisi yürür, önünden geçtiğini geri iter, geri al geri yükler; 😈 gece, 3 geçit |
| `80-yol-heyecan-hepsi` | Oyunlar › yol heyecanı diğer 6 oyun: her birinde kovalayan + HUD, kapı sayısı (Zirve/Ninja kapısız, Pist her turda 2); Pist bariyeri 9+ ister; Balon fırtına bandı yakalar; 😈 gece; 🙂 Pist/Balon yeni sahne |
| `81-kale-birlikte` | Kale Savunması › hep birlikte: son anda durdurulan düşmana vuran herkes anılır; ❄️ buz 2 adım, ⚡ 10-10-10 yıldırım, 🎯 8-8-8 zırh deler; 🔨 atölye mancınık/hendek/sur; dalga temiz → o dalgada vuran herkese rozet, taç yok; 📜 defter; Ortak Canavar birlikte vuranlar; 390 px |
| `82-ozel-ders` | Eğitmen › Özel Ders (Sporla Gelişiyorum): sekme yalnız eğitmende; öğrenci ekle, hareket + hızlı puan, gelişim ▲; 🎮 oyunlarla devam → özel konum + şerit + dock hareket seçimi, seri okçuluk kaydına YAZILMAZ, geri al; dönüşte eski konum; veli mesajı + WhatsApp; 390 px |
| `83-hedef-foto` | Skor Gir › 📷 Fotoğrafla puanla (Hedef Haritası): yapay açılı 3'lü spot fotoğrafında spot merkezi/ölçeği; büyük ekranda dokunarak ok (X/9/8), kısa dokunuş sil + geri al; SERİYE YAZ → seri + detayliOklar (x,y,t,spot); 2. fotoğrafta fark → öneri (9/8/7); M; grup analizi + veli metni; 390 px |
| `106-zombi` | Oyunlar › Zombi Salgını: gerçek seri, seviyeye göre panzehir, zombi önce kendini kurtarır, ısırık, herkes atmadan bitmez, geri al, 12 saat, 24 çocuk ve 390 px taşma yok |
| `107-puan-sonra-yon` | Yarışma › Puan + yön (v385): puana basınca halka parlar ve 8 yön kılavuzu açılır, hedefin her yeri yön sayılır, sıradaki puan ya da 2 sn yalnız puan, 3x3 ped yok, ok uçuşu, 390 px taşma yok |
| `108-veli-link` | Sporcu kartında 🔗 Veliye link gönder: tek WhatsApp mesajında ödeme ekranı + gelişim raporu, tutar yok; telefonsuz numarasız ve yalnız rapor; Aidat araçlarında sıradaki veli |
| `109-tv-sahne` | Yarışma TV ilk açılışta Sahne: 24 sporcu sığar, son skoru giren sahnede (6 ok numarasıyla, seri puanı sayarak), satıra dokun → skor girişi, Tablo ⇄ Sahne, Tema penceresinde TV görünümü |
| `105-yarisma-sade-olcer` | Yarışma paneli: büyük Sporcular + Seri ekle, az araç; seri ekle (panel, son seri, Sonuçlar); yeni sporcu penceresi 1280/390 px; Atış Ölçer: süre seriye yazılır, telefonda skor, masa ezilmez, puan eşleşmesi |
| `103-fiziksel-form` | Fiziksel dosya: oturumsuz görsel yok, duruş fotoğrafı veli onayı ister, ad değişince taşınır; karşılaştırma; kayıt formu PDF; form okuma kontrol ekranı (sahte yanıt), onaysız kayıt yok |
| `102-veli-odeme` | Veli ödeme ekranı: link + son 4 hane, kilit, sızıntı yok, numara değişince oturum biter, rapor linkinde hâlâ tutar yok, 390/360 |
| `101-km-yeniler` | Karışık Sınıf › Yeni özellikler: YENİ rozetleri, anlatım ekranı, Atış Ölçer ve Skor Gir geçişi, bitiş tarihi, 1280/390/360 taşma yok |

Yeni bir özellik eklerken `testler/` altına aynı biçimde (varsayılan dışa aktarılan `async function ({ log })`) bir dosya ekle.
| `272-ozel-ders-arayuz` | Özel ders yeni arayüzü (v632): sporcu kartı boş/dolu, "Pzt 16.30" okunur, gün/saat seçimi, sakatlık programı etkiler, geçmiş dersin veli mesajı, ders ekranında geçen dersin setleri + hareketi değiştir, 390 px |
| `273-canavar-seviye` | Canavar v633: 5 seviye (güç, saldırı sıklığı, yarım kalan dev, kalıcı), sahnedeki çocuğa dokununca sıra ona geçer, atış sürerken değişmez, 390 px |
| `280-sakin-goz` | Sakin Göz v638: ~10 dk akış, sorular, ritim, iki serinin yerleri, karne ve geçmiş, telefon, sporcu kaydı değişmez |
| `279-hareketli-oyunlar` | Hareketli Oyunlar v638: 13 oyun açılır ve akar, kart resimleri, seçim ekranıyla aynı adlar, telefon, sporcu kaydı değişmez |
| `278-yumurta-baskini` | Yumurta Baskını v638: kurallar (eşik, ısınma, çatlama, baskın, kalp, yeni ada), seri + geri al, Geç, koleksiyon ertesi gün durur, 5 ada, çizim bütçesi, yavaş işlemci, telefon |
| `277-firtina-akici` | Fırtına Kupası v637: oyun gösterisi sürerken bütün veri hazırlanmaz / sıkıştırılmaz, yerel kayıt kayıpsız ve sayfa kapanırken hemen yazılır, tekneye ve ada dokununca sıra geçer |
| `276-siradaki-yon` | Sıradaki ekranı: puan + yön kaydı, yönü atlama, ok kutusundan düzeltme, geri al, klavye, düşüş ipucuna yansır, 700 px taşma yok |
| `275-dusus-ipucu` | Serileri düşenler › ada dokun: ok yerine göre teşhis (aşağı, yukarı, sağ/sol, dar grup, dağınık, yer yok), yaşa göre cümle, TV'de görünmez, 390 px |
| `274-dusus-uyarisi-performans` | Yarışma düşüş uyarısı: 2/3/4 düşük seri basamakları, 5 TV görünümü (yalnız takım / herkes / kapalı), eğitmen listesi (3 ekran); Performans Takımı: program, haftalık ok, ders işareti, beş sayı, takımdan çıkar, 390 px |
